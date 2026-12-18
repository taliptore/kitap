#!/usr/bin/env python3
"""
Dark Archive — Web Tabanlı Belgesel Üretim Stüdyosu (FastAPI Sunucusu)
======================================================================
`dark_archive_longform_pipeline.py` boru hattını tam kapsamlı bir web stüdyosuna dönüştürür:
- Google ile Giriş (OAuth 2.0 + PKCE) ve Google hesabından otomatik Gemini API anahtarı alma
- Google AI Studio tek tıkla anahtar yakalama & otomatik model keşfi (`gemini-3.8-flash` vb.)
- Konudan tek tıkla 8-10 dk 16:9 Master Belgesel + 9:16 Shorts Hunisi üretimi
- Önce senaryo üretip sahne metni / arşiv damgası / kamera açısı düzenleme imkanı
- Canlı ilerleme çubuğu, gerçek zamanlı üretim günlükleri ve sahne önizleme galerisi
- Yerleşik 16:9 ve 9:16 video oynatıcıları, YouTube zaman damgaları ve mid-roll reklam noktaları
"""

from __future__ import annotations

import html
import json
import os
import shutil
import threading
import time
import traceback
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from audio_assets import ensure_default_audio_pack
from dark_archive_longform_pipeline import (
    DEFAULT_SCHEMA_PATH,
    PRODUCTION_PRESETS,
    DarkArchiveFFmpegAssembler,
    DarkArchiveScriptGenerator,
    RenderConfig,
    _produce_single_scene_assets,
    detect_h264_encoder,
    find_system_font,
    load_local_env,
    prepare_episode_assets,
    run_local_ffmpeg_selftest,
    sanitize_project_id,
)
from google_auth_manager import (
    DEFAULT_FALLBACK_MODEL,
    build_google_authorize_url,
    complete_google_oauth_callback,
    create_genai_client,
    discover_gemini_models,
    get_oauth_client_config,
    load_saved_google_credentials,
    logout_google_auth,
    save_env_var,
    save_oauth_client_config,
    try_load_adc_credentials,
)

BASE_DIR = Path(__file__).parent.resolve()
PROJECTS_DIR = BASE_DIR / "projects"
ASSETS_DIR = BASE_DIR / "assets"
STATIC_DIR = BASE_DIR / "static"

PROJECTS_DIR.mkdir(parents=True, exist_ok=True)
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
STATIC_DIR.mkdir(parents=True, exist_ok=True)

load_local_env()

app = FastAPI(
    title="Dark Archive Longform Documentary Studio",
    version="2.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/projects-media", StaticFiles(directory=str(PROJECTS_DIR)), name="projects_media")
app.mount("/studio-assets", StaticFiles(directory=str(ASSETS_DIR)), name="studio_assets")
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static_files")


# ---------------------------------------------------------------------------
# Bellek İçi İş (Job) Yöneticisi
# ---------------------------------------------------------------------------

JOBS_LOCK = threading.Lock()
JOBS: Dict[str, Dict[str, Any]] = {}


def _create_job(job_type: str, title: str, project_slug: Optional[str] = None) -> Dict[str, Any]:
    job_id = uuid.uuid4().hex[:10]
    now = time.strftime("%H:%M:%S")
    job = {
        "job_id": job_id,
        "job_type": job_type,
        "title": title,
        "project_id": project_slug,
        "status": "running",
        "stage": "starting",
        "percent": 1.0,
        "message": "Üretim hattı başlatılıyor...",
        "created_at": now,
        "updated_at": now,
        "logs": [{"time": now, "stage": "init", "text": f"İşlem başlatıldı: {title}"}],
        "error": None,
        "manifest": None,
    }
    with JOBS_LOCK:
        JOBS[job_id] = job
    return job


def _update_job(
    job_id: str,
    stage: str,
    percent: float,
    message: str,
    extra: Optional[Dict[str, Any]] = None,
    status: Optional[str] = None,
    error: Optional[str] = None,
) -> None:
    now = time.strftime("%H:%M:%S")
    with JOBS_LOCK:
        job = JOBS.get(job_id)
        if not job:
            return
        job["stage"] = stage
        job["percent"] = round(float(percent), 1)
        job["message"] = message
        job["updated_at"] = now
        if status:
            job["status"] = status
        if error:
            job["error"] = error
        if extra and "project_id" in extra:
            job["project_id"] = extra["project_id"]
        if extra and stage == "completed":
            job["manifest"] = extra
        job["logs"].append({"time": now, "stage": stage, "text": message})
        if len(job["logs"]) > 250:
            job["logs"] = job["logs"][-250:]


# ---------------------------------------------------------------------------
# Yardımcı Fonksiyonlar
# ---------------------------------------------------------------------------

def _mask_api_key(key: str) -> str:
    if not key or len(key) < 10:
        return ""
    return f"{key[:6]}...{key[-4:]}"


def _to_media_url(file_path_str: Optional[str]) -> Optional[str]:
    if not file_path_str:
        return None
    p = Path(file_path_str)
    if not p.exists():
        return None
    try:
        rel = p.resolve().relative_to(PROJECTS_DIR.resolve())
        ts = int(p.stat().st_mtime)
        return f"/projects-media/{rel.as_posix()}?v={ts}"
    except ValueError:
        return None


def _serialize_project(project_dir: Path) -> Optional[Dict[str, Any]]:
    script_file = project_dir / "episode_script_payload.json"
    if not script_file.exists():
        return None
    try:
        payload = json.loads(script_file.read_text(encoding="utf-8"))
    except Exception:
        return None

    bp = payload.get("blueprint", {})
    project_id = bp.get("project_id", project_dir.name)
    dist_dir = project_dir / "dist"
    manifest_file = dist_dir / f"{project_id}_publish_manifest.json"
    if not manifest_file.exists():
        manifests = list(dist_dir.glob("*_publish_manifest.json")) if dist_dir.exists() else []
        manifest_file = manifests[0] if manifests else manifest_file

    manifest: Optional[Dict[str, Any]] = None
    if manifest_file.exists():
        try:
            manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
        except Exception:
            manifest = None

    assets_ready_count = 0
    total_scenes = 0
    first_thumb: Optional[str] = None
    for ch in payload.get("chapters", []):
        act_num = ch.get("act_number", 1)
        for sc in ch.get("scenes", []):
            total_scenes += 1
            idx = sc.get("scene_index", 1)
            stem = f"act{act_num:02d}_scene{idx:03d}"
            img_candidate = sc.get("_image_path") or str(project_dir / "assets" / f"{stem}.png")
            aud_candidate = sc.get("_audio_path") or str(project_dir / "assets" / f"{stem}.mp3")
            img_url = _to_media_url(img_candidate)
            aud_url = _to_media_url(aud_candidate)
            sc["image_url"] = img_url
            sc["audio_url"] = aud_url
            if img_url and not first_thumb:
                first_thumb = img_url
            if img_url and aud_url:
                assets_ready_count += 1

    master_url = _to_media_url(manifest.get("master_video_path")) if manifest else None
    shorts_url = _to_media_url(manifest.get("shorts_funnel_video_path")) if manifest else None

    return {
        "project_id": project_dir.name,
        "episode_title_tr": bp.get("episode_title_tr") or bp.get("core_topic") or project_dir.name,
        "core_topic": bp.get("core_topic", ""),
        "youtube_summary_tr": bp.get("youtube_summary_tr", ""),
        "updated_ts": int(script_file.stat().st_mtime),
        "total_scenes": total_scenes,
        "assets_ready_count": assets_ready_count,
        "total_words": sum(
            len(s.get("tts_text", "").split())
            for ch in payload.get("chapters", [])
            for s in ch.get("scenes", [])
        ),
        "thumbnail_url": first_thumb,
        "has_video": bool(master_url),
        "master_video_url": master_url,
        "shorts_video_url": shorts_url,
        "manifest": manifest,
        "payload": payload,
    }


def _render_oauth_popup_html(ok: bool, title: str, detail: str, payload: Optional[Dict[str, Any]] = None) -> str:
    safe_title = html.escape(title)
    safe_detail = html.escape(detail)
    accent = "#3fbf7f" if ok else "#e05858"
    msg_json = json.dumps({"type": "DARK_ARCHIVE_GOOGLE_AUTH", "ok": ok, "data": payload or {}, "error": detail})
    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <title>{safe_title}</title>
  <style>
    body {{
      background: #090c12; color: #e7eaf0; font-family: system-ui, sans-serif;
      display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 24px;
    }}
    .box {{
      background: #121722; border: 1px solid {accent}; border-radius: 12px;
      padding: 28px; max-width: 460px; text-align: center;
    }}
    h2 {{ color: {accent}; margin: 0 0 10px; font-size: 19px; }}
    p {{ color: #9aa3b5; font-size: 14px; line-height: 1.5; }}
    button {{
      margin-top: 16px; background: #c5a467; color: #090c12; border: none;
      padding: 9px 18px; border-radius: 6px; font-weight: 700; cursor: pointer;
    }}
  </style>
</head>
<body>
  <div class="box">
    <h2>{safe_title}</h2>
    <p>{safe_detail}</p>
    <button onclick="window.close()">Pencereyi Kapat</button>
  </div>
  <script>
    try {{
      if (window.opener) {{
        window.opener.postMessage({msg_json}, "*");
      }}
    }} catch (e) {{}}
    if ({'true' if ok else 'false'}) {{
      setTimeout(() => window.close(), 1400);
    }}
  </script>
</body>
</html>"""


# ---------------------------------------------------------------------------
# İstek Modelleri
# ---------------------------------------------------------------------------

class ApiKeyRequest(BaseModel):
    api_key: str = Field(..., min_length=10)
    verify: bool = True


class OAuthClientConfigRequest(BaseModel):
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    client_json_raw: Optional[str] = None


class StartProductionRequest(BaseModel):
    topic: str = Field(..., min_length=3)
    preset_mode: str = Field(default="full")
    mode: str = Field(default="full_pipeline")
    narrator_voice: str = Field(default="tr-TR-AhmetNeural")
    bgm_volume: float = Field(default=0.16, ge=0.0, le=0.6)
    prefer_nvenc: bool = Field(default=True)
    gemini_model: str = Field(default="auto")
    api_key: Optional[str] = None


class SceneUpdateRequest(BaseModel):
    act_number: int
    scene_index: int
    tts_text: str
    archival_stamp_tr: str = ""
    image_prompt_16_9: str
    ffmpeg_camera_preset: str = "zoom_in_slow"
    sfx_cue: str = "none"
    regenerate_audio: bool = False
    regenerate_image: bool = False


class RenderExistingRequest(BaseModel):
    bgm_volume: float = Field(default=0.16, ge=0.0, le=0.6)
    prefer_nvenc: bool = Field(default=True)


# ---------------------------------------------------------------------------
# Arka Plan İş Parçacıkları
# ---------------------------------------------------------------------------

def _worker_start_production(job_id: str, req: StartProductionRequest) -> None:
    try:
        if req.api_key and req.api_key.strip():
            save_env_var("GEMINI_API_KEY", req.api_key.strip())

        ensure_default_audio_pack(BASE_DIR)
        schema_bundle = json.loads(DEFAULT_SCHEMA_PATH.read_text(encoding="utf-8"))

        def cb(stage: str, pct: float, msg: str, extra: Optional[Dict[str, Any]] = None) -> None:
            _update_job(job_id, stage, pct, msg, extra=extra)

        generator = DarkArchiveScriptGenerator(
            schema_bundle=schema_bundle,
            model_name=req.gemini_model,
            api_key=req.api_key or os.environ.get("GEMINI_API_KEY"),
        )
        _update_job(
            job_id,
            "script",
            2.5,
            f"Aktif Gemini Modeli: {generator.model_name} ({generator.auth_mode})",
        )
        episode_payload = generator.generate_full_episode_script(
            topic=req.topic,
            preset_mode=req.preset_mode,
            narrator_voice=req.narrator_voice,
            progress_cb=cb,
        )

        project_slug = sanitize_project_id(episode_payload["blueprint"]["project_id"])
        work_dir = PROJECTS_DIR / project_slug
        if work_dir.exists() and (work_dir / "dist").exists():
            project_slug = f"{project_slug}_{int(time.time()) % 10000}"
            episode_payload["blueprint"]["project_id"] = project_slug
            work_dir = PROJECTS_DIR / project_slug

        work_dir.mkdir(parents=True, exist_ok=True)
        assets_dir = work_dir / "assets"
        assets_dir.mkdir(parents=True, exist_ok=True)

        script_path = work_dir / "episode_script_payload.json"
        script_path.write_text(json.dumps(episode_payload, ensure_ascii=False, indent=2), encoding="utf-8")
        _update_job(
            job_id,
            "script",
            26.0,
            f"Senaryo '{project_slug}' projesine kaydedildi.",
            extra={"project_id": project_slug},
        )

        if req.mode == "script_only":
            _update_job(
                job_id,
                "completed",
                100.0,
                "Senaryo üretimi tamamlandı! Sahneleri inceleyip düzenledikten sonra video üretimini başlatabilirsiniz.",
                extra={"project_id": project_slug},
                status="completed",
            )
            return

        prepare_episode_assets(episode_payload, assets_dir=assets_dir, max_workers=2, progress_cb=cb)
        script_path.write_text(json.dumps(episode_payload, ensure_ascii=False, indent=2), encoding="utf-8")

        bgm_default = ASSETS_DIR / "dark_drone.mp3"
        if not bgm_default.exists():
            wav_alt = ASSETS_DIR / "dark_drone.wav"
            bgm_default = wav_alt if wav_alt.exists() else bgm_default

        cfg = RenderConfig(
            work_dir=work_dir,
            schema_path=DEFAULT_SCHEMA_PATH,
            bgm_path=bgm_default if bgm_default.exists() else None,
            sfx_dir=(ASSETS_DIR / "sfx") if (ASSETS_DIR / "sfx").exists() else None,
            bgm_volume=req.bgm_volume,
            prefer_nvenc=req.prefer_nvenc,
            gemini_model=generator.model_name,
        )
        assembler = DarkArchiveFFmpegAssembler(cfg)
        manifest = assembler.build_full_documentary(episode_payload, progress_cb=cb)
        manifest["project_id"] = project_slug
        _update_job(
            job_id,
            "completed",
            100.0,
            f"Belgesel hazır! Toplam süre: {manifest.get('total_duration_formatted')}",
            extra=manifest,
            status="completed",
        )
    except Exception as exc:
        traceback.print_exc()
        _update_job(
            job_id,
            "failed",
            100.0,
            f"Hata oluştu: {exc}",
            status="failed",
            error=str(exc),
        )


def _worker_render_existing(job_id: str, project_slug: str, req: RenderExistingRequest) -> None:
    try:
        work_dir = PROJECTS_DIR / project_slug
        script_path = work_dir / "episode_script_payload.json"
        if not script_path.exists():
            raise FileNotFoundError(f"Proje bulunamadı: {project_slug}")

        ensure_default_audio_pack(BASE_DIR)
        episode_payload = json.loads(script_path.read_text(encoding="utf-8"))
        assets_dir = work_dir / "assets"
        assets_dir.mkdir(parents=True, exist_ok=True)

        def cb(stage: str, pct: float, msg: str, extra: Optional[Dict[str, Any]] = None) -> None:
            _update_job(job_id, stage, pct, msg, extra=extra)

        prepare_episode_assets(episode_payload, assets_dir=assets_dir, max_workers=2, progress_cb=cb)
        script_path.write_text(json.dumps(episode_payload, ensure_ascii=False, indent=2), encoding="utf-8")

        bgm_default = ASSETS_DIR / "dark_drone.mp3"
        cfg = RenderConfig(
            work_dir=work_dir,
            schema_path=DEFAULT_SCHEMA_PATH,
            bgm_path=bgm_default if bgm_default.exists() else None,
            sfx_dir=(ASSETS_DIR / "sfx") if (ASSETS_DIR / "sfx").exists() else None,
            bgm_volume=req.bgm_volume,
            prefer_nvenc=req.prefer_nvenc,
        )
        assembler = DarkArchiveFFmpegAssembler(cfg)
        manifest = assembler.build_full_documentary(episode_payload, progress_cb=cb)
        manifest["project_id"] = project_slug
        _update_job(
            job_id,
            "completed",
            100.0,
            f"Belgesel render edildi! Toplam süre: {manifest.get('total_duration_formatted')}",
            extra=manifest,
            status="completed",
        )
    except Exception as exc:
        traceback.print_exc()
        _update_job(job_id, "failed", 100.0, f"Render hatası: {exc}", status="failed", error=str(exc))


def _worker_selftest(job_id: str) -> None:
    try:
        target_dir = PROJECTS_DIR / "da_selftest_ep01"
        if target_dir.exists():
            shutil.rmtree(target_dir, ignore_errors=True)

        def cb(stage: str, pct: float, msg: str, extra: Optional[Dict[str, Any]] = None) -> None:
            _update_job(job_id, stage, pct, msg, extra=extra)

        manifest = run_local_ffmpeg_selftest(output_work_dir=target_dir, progress_cb=cb)
        manifest["project_id"] = "da_selftest_ep01"
        _update_job(
            job_id,
            "completed",
            100.0,
            "FFmpeg 3-katmanlı kurgu testi başarıyla tamamlandı!",
            extra=manifest,
            status="completed",
        )
    except Exception as exc:
        traceback.print_exc()
        _update_job(job_id, "failed", 100.0, f"Test hatası: {exc}", status="failed", error=str(exc))


# ---------------------------------------------------------------------------
# HTTP Uç Noktaları
# ---------------------------------------------------------------------------

@app.get("/")
def serve_index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/status")
def get_system_status(request: Request) -> Dict[str, Any]:
    load_local_env()
    ffmpeg_path = shutil.which("ffmpeg")
    ffprobe_path = shutil.which("ffprobe")
    nvenc_active = False
    encoder_label = "Yok (FFmpeg bulunamadı)"
    if ffmpeg_path:
        enc = detect_h264_encoder(prefer_nvenc=True)
        nvenc_active = "h264_nvenc" in enc
        encoder_label = "NVIDIA h264_nvenc (GPU)" if nvenc_active else "libx264 (CPU)"

    if ffmpeg_path and not (ASSETS_DIR / "dark_drone.mp3").exists():
        try:
            ensure_default_audio_pack(BASE_DIR)
        except Exception:
            pass

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    oauth_creds, google_user = load_saved_google_credentials()
    oauth_cfg = get_oauth_client_config()

    auth_mode = "none"
    if api_key:
        auth_mode = "api_key"
    elif oauth_creds:
        auth_mode = "google_oauth"
    elif try_load_adc_credentials():
        auth_mode = "google_adc"

    selected_model = os.environ.get("GEMINI_MODEL", "").strip() or DEFAULT_FALLBACK_MODEL
    available_models: List[str] = [selected_model]

    if auth_mode != "none":
        try:
            client, _ = create_genai_client(api_key=api_key or None)
            best, models = discover_gemini_models(client, force_refresh=False)
            available_models = models
            if not os.environ.get("GEMINI_MODEL") or selected_model == "gemini-2.5-flash":
                selected_model = best
        except Exception:
            pass

    sfx_files = sorted(p.stem for p in (ASSETS_DIR / "sfx").glob("*.wav")) if (ASSETS_DIR / "sfx").exists() else []
    redirect_uri = str(request.base_url).rstrip("/") + "/api/auth/google/callback"

    return {
        "ffmpeg_ready": bool(ffmpeg_path and ffprobe_path),
        "ffmpeg_path": ffmpeg_path,
        "encoder": encoder_label,
        "nvenc_active": nvenc_active,
        "font_path": find_system_font(),
        "has_auth": auth_mode != "none",
        "auth_mode": auth_mode,
        "has_api_key": bool(api_key),
        "masked_api_key": _mask_api_key(api_key),
        "google_user": google_user if oauth_creds else None,
        "oauth_client_configured": bool(oauth_cfg),
        "oauth_redirect_uri": redirect_uri,
        "selected_model": selected_model,
        "available_models": available_models,
        "bgm_ready": (ASSETS_DIR / "dark_drone.mp3").exists() or (ASSETS_DIR / "dark_drone.wav").exists(),
        "bgm_url": "/studio-assets/dark_drone.mp3" if (ASSETS_DIR / "dark_drone.mp3").exists() else None,
        "sfx_list": sfx_files,
        "presets": PRODUCTION_PRESETS,
    }


@app.post("/api/settings/api-key")
def save_and_verify_api_key(req: ApiKeyRequest) -> Dict[str, Any]:
    """
    Kullanıcının girdiği API anahtarını eski sabit model yerine `client.models.list()` ile doğrular,
    hesabın desteklediği en güncel modeli (`gemini-3.8-flash` vb.) otomatik seçer ve kaydeder.
    """
    clean_key = req.api_key.strip()
    best_model = DEFAULT_FALLBACK_MODEL
    models = [DEFAULT_FALLBACK_MODEL]

    if req.verify:
        try:
            from google import genai
            client = genai.Client(api_key=clean_key)
            best_model, models = discover_gemini_models(client, force_refresh=True)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Gemini API anahtarı doğrulanamadı: {exc}") from exc

    save_env_var("GEMINI_API_KEY", clean_key)
    save_env_var("GEMINI_MODEL", best_model)
    return {
        "ok": True,
        "masked_api_key": _mask_api_key(clean_key),
        "selected_model": best_model,
        "available_models": models,
        "message": f"API anahtarı doğrulandı! Otomatik seçilen güncel model: {best_model}",
    }


# ---------------------------------------------------------------------------
# Google ile Giriş (OAuth 2.0 + PKCE) ve Otomatik Anahtar Uç Noktaları
# ---------------------------------------------------------------------------

@app.post("/api/auth/oauth-client")
def configure_google_oauth_client(req: OAuthClientConfigRequest) -> Dict[str, Any]:
    try:
        cfg = save_oauth_client_config(
            client_id=req.client_id,
            client_secret=req.client_secret,
            client_json_raw=req.client_json_raw,
        )
        return {
            "ok": True,
            "client_id_preview": cfg["client_id"][:18] + "...",
            "message": "Google OAuth istemcisi kaydedildi. Şimdi 'Google ile Giriş Yap' penceresi açılıyor.",
        }
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/auth/google/login")
def google_oauth_login(request: Request):
    redirect_uri = str(request.base_url).rstrip("/") + "/api/auth/google/callback"
    try:
        auth_url = build_google_authorize_url(redirect_uri=redirect_uri)
        return RedirectResponse(url=auth_url)
    except ValueError as exc:
        if "OAUTH_CLIENT_MISSING" in str(exc):
            return HTMLResponse(
                _render_oauth_popup_html(
                    ok=False,
                    title="Google OAuth İstemci Kimliği Gerekli",
                    detail=(
                        "Google'ın güvenlik politikası gereği yerel uygulamaların OAuth ekranı açabilmesi için "
                        "Google Cloud Console'dan alınan OAuth Client JSON / Client ID tanımlanmalıdır. "
                        "Alternatif olarak ana ekrandaki 'Google AI Studio ile Tek Tıkla Otomatik Al' düğmesini "
                        "hiçbir kurulum yapmadan hemen kullanabilirsiniz."
                    ),
                ),
                status_code=400,
            )
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/auth/google/callback")
def google_oauth_callback(
    request: Request,
    code: Optional[str] = None,
    state: Optional[str] = None,
    error: Optional[str] = None,
) -> HTMLResponse:
    if error:
        return HTMLResponse(
            _render_oauth_popup_html(
                ok=False,
                title="Google Girişi İptal Edildi",
                detail=f"Google yanıtı: {error}",
            ),
            status_code=400,
        )
    if not code or not state:
        return HTMLResponse(
            _render_oauth_popup_html(
                ok=False,
                title="Eksik Yetkilendirme Parametresi",
                detail="Google'dan yetkilendirme kodu alınamadı.",
            ),
            status_code=400,
        )

    redirect_uri = str(request.base_url).rstrip("/") + "/api/auth/google/callback"
    try:
        result = complete_google_oauth_callback(code=code, state=state, redirect_uri=redirect_uri)
        email = result.get("user", {}).get("email") or "Google Hesabı"
        key_note = (
            "Gemini API anahtarınız otomatik çekildi"
            if result.get("auto_key_provisioned")
            else "Google OAuth oturumu doğrudan bağlandı"
        )
        return HTMLResponse(
            _render_oauth_popup_html(
                ok=True,
                title="Google Girişi Başarılı!",
                detail=f"{email} bağlandı. {key_note} ve '{result.get('best_model')}' modeli otomatik seçildi.",
                payload=result,
            )
        )
    except Exception as exc:
        traceback.print_exc()
        return HTMLResponse(
            _render_oauth_popup_html(
                ok=False,
                title="Google Bağlantı Hatası",
                detail=str(exc),
            ),
            status_code=400,
        )


@app.post("/api/auth/adc-connect")
def connect_via_google_adc() -> Dict[str, Any]:
    creds = try_load_adc_credentials()
    if not creds:
        raise HTTPException(
            status_code=400,
            detail="Sistemde aktif Google Application Default Credentials (gcloud) oturumu bulunamadı.",
        )
    client, mode = create_genai_client()
    best_model, models = discover_gemini_models(client, force_refresh=True)
    save_env_var("GEMINI_MODEL", best_model)
    return {
        "ok": True,
        "auth_mode": mode,
        "selected_model": best_model,
        "available_models": models,
        "message": f"Google yerel oturumu algılandı! Aktif model: {best_model}",
    }


@app.post("/api/auth/logout")
def disconnect_google_account() -> Dict[str, Any]:
    logout_google_auth(clear_api_key=False)
    return {"ok": True, "message": "Google OAuth oturumu kapatıldı."}


# ---------------------------------------------------------------------------
# Üretim ve Proje Uç Noktaları
# ---------------------------------------------------------------------------

@app.post("/api/jobs/start")
def start_production_job(req: StartProductionRequest) -> Dict[str, Any]:
    load_local_env()
    if req.api_key and req.api_key.strip():
        save_env_var("GEMINI_API_KEY", req.api_key.strip())

    try:
        _client, _mode = create_genai_client(api_key=req.api_key)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if not shutil.which("ffmpeg"):
        raise HTTPException(status_code=500, detail="Sistemde FFmpeg bulunamadı.")

    job = _create_job(req.mode, f"Belgesel Üretimi: {req.topic}")
    t = threading.Thread(target=_worker_start_production, args=(job["job_id"], req), daemon=True)
    t.start()
    return job


@app.post("/api/jobs/selftest")
def start_selftest_job() -> Dict[str, Any]:
    if not shutil.which("ffmpeg"):
        raise HTTPException(status_code=500, detail="Sistemde FFmpeg bulunamadı.")
    job = _create_job("selftest", "FFmpeg 3-Katmanlı Kurgu Doğrulama Testi", project_slug="da_selftest_ep01")
    t = threading.Thread(target=_worker_selftest, args=(job["job_id"],), daemon=True)
    t.start()
    return job


@app.get("/api/jobs")
def list_jobs() -> List[Dict[str, Any]]:
    with JOBS_LOCK:
        return list(reversed(list(JOBS.values())))


@app.get("/api/jobs/{job_id}")
def get_job_detail(job_id: str) -> Dict[str, Any]:
    with JOBS_LOCK:
        job = JOBS.get(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="İşlem bulunamadı.")
        return dict(job)


@app.get("/api/projects")
def list_projects() -> List[Dict[str, Any]]:
    items: List[Dict[str, Any]] = []
    for d in PROJECTS_DIR.iterdir():
        if d.is_dir():
            proj = _serialize_project(d)
            if proj:
                light = {k: v for k, v in proj.items() if k != "payload"}
                items.append(light)
    items.sort(key=lambda x: x["updated_ts"], reverse=True)
    return items


@app.get("/api/projects/{project_slug}")
def get_project_detail(project_slug: str) -> Dict[str, Any]:
    proj_dir = PROJECTS_DIR / sanitize_project_id(project_slug)
    if not proj_dir.exists():
        proj_dir = PROJECTS_DIR / project_slug
    proj = _serialize_project(proj_dir)
    if not proj:
        raise HTTPException(status_code=404, detail="Proje bulunamadı.")
    return proj


@app.put("/api/projects/{project_slug}/scene")
def update_project_scene(project_slug: str, req: SceneUpdateRequest) -> Dict[str, Any]:
    proj_dir = PROJECTS_DIR / project_slug
    script_path = proj_dir / "episode_script_payload.json"
    if not script_path.exists():
        raise HTTPException(status_code=404, detail="Proje senaryosu bulunamadı.")

    payload = json.loads(script_path.read_text(encoding="utf-8"))
    anchors = payload.get("blueprint", {}).get("production_anchors", {})
    assets_dir = proj_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    target_scene: Optional[Dict[str, Any]] = None
    for ch in payload.get("chapters", []):
        if ch.get("act_number") == req.act_number:
            for sc in ch.get("scenes", []):
                if sc.get("scene_index") == req.scene_index:
                    target_scene = sc
                    break

    if not target_scene:
        raise HTTPException(status_code=404, detail="Sahne bulunamadı.")

    text_changed = target_scene.get("tts_text") != req.tts_text
    prompt_changed = target_scene.get("image_prompt_16_9") != req.image_prompt_16_9

    target_scene["tts_text"] = req.tts_text
    target_scene["archival_stamp_tr"] = req.archival_stamp_tr
    target_scene["image_prompt_16_9"] = req.image_prompt_16_9
    target_scene["ffmpeg_camera_preset"] = req.ffmpeg_camera_preset
    target_scene["sfx_cue"] = req.sfx_cue

    stem = f"act{req.act_number:02d}_scene{req.scene_index:03d}"
    mp3_path = assets_dir / f"{stem}.mp3"
    img_path = assets_dir / f"{stem}.png"

    if req.regenerate_audio or text_changed:
        mp3_path.unlink(missing_ok=True)
    if req.regenerate_image or prompt_changed:
        img_path.unlink(missing_ok=True)

    if req.regenerate_audio or req.regenerate_image or text_changed or prompt_changed:
        _produce_single_scene_assets(
            task={"act_num": req.act_number, "scene": target_scene, "assets_dir": assets_dir},
            voice=anchors.get("narrator_voice", "tr-TR-AhmetNeural"),
            neg_prompt=anchors.get("negative_prompt", "text, watermark, logo"),
            base_seed=int(anchors.get("seed", 73920481)) + int(time.time()) % 997,
        )

    script_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return _serialize_project(proj_dir) or {"ok": True}


@app.post("/api/projects/{project_slug}/render")
def render_existing_project(project_slug: str, req: RenderExistingRequest) -> Dict[str, Any]:
    proj_dir = PROJECTS_DIR / project_slug
    if not (proj_dir / "episode_script_payload.json").exists():
        raise HTTPException(status_code=404, detail="Proje bulunamadı.")
    job = _create_job("render_existing", f"Video Render: {project_slug}", project_slug=project_slug)
    t = threading.Thread(target=_worker_render_existing, args=(job["job_id"], project_slug, req), daemon=True)
    t.start()
    return job


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8080"))
    print(f"\n[Dark Archive Studio] Web arayüzü hazır: http://127.0.0.1:{port}\n")
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="info")
