#!/usr/bin/env python3
"""
Dark Archive — 8-10 Dakikalık 16:9 Yatay Belgesel & Shorts Huni Otomasyon Boru Hattı
====================================================================================
Mimari Özeti:
1. Aşama (Gemini 2.5 Flash - Chunked Script Engine):
   - Tek seferde kısa metin üretme sorununu aşmak için önce 4 Perdeli (4-Act) Belgesel İskeleti
     (`stage_1_blueprint_response_schema`), ardından her perde için ayrı bağlamla 12-15 sahne
     (`stage_2_chapter_scenes_response_schema`) üretir (toplam 48-60 sahne, ~1.150-1.350 kelime, 8.5-10 dk).
2. Aşama (Asenkron Varlık Üretimi - Edge-TTS & Flux 1920x1080):
   - Her sahne için `tr-TR-AhmetNeural` seslendirmesi üretir, `ffprobe` ile milisaniye hassasiyetinde
     gerçek ses süresini ölçer ve sahne süresini sese kilitler (sıfır ölü boşluk / sıfır kesilme).
   - Pollinations / Flux üzerinden sabit `seed` ve `style_anchor` ile 1920x1080 (16:9) görsel indirir.
3. Aşama (3 Katmanlı Hiyerarşik FFmpeg Render Motoru - 8GB VRAM / RAM Dostu):
   - Katman A (Sahne Render): 60 sahneyi tek `xfade` grafiğine sokup RAM taşırmak yerine her sahneyi
     3840x2160 sarsıntısız `zoompan`, karanlık arşiv renk derecelendirmesi (`eq` + `vignette` + `noise`),
     sol alt arşiv damgası (`drawtext`) ve sahne içi SFX ile bağımsız 1080p 30fps MP4 klibe dönüştürür.
   - Katman B (Bölüm Kartları & Doğal Mid-Roll Noktaları): Her perdenin başına 2 saniyelik sinematik
     bölüm kartı ekler, sahneleri birleştirir ve tam kümülatif saniyeleri YouTube `mid-roll` reklam
     molası ve açıklama zaman damgası (`00:00`, `02:18`...) olarak kaydeder.
   - Katman C (Master Miksaj & Shorts Hunisi): Video akışını yeniden kodlamadan (`-c:v copy`) birleştirir,
     arka plan ambiyans müziğini konuşma başladığında otomatik kısan `sidechaincompress` filtresinden
     geçirir, sesi `-14.0 LUFS` (`loudnorm`) standardına normalize eder ve ilk 52 saniyeden 9:16 Shorts
     keşfet kesiti üretir.

Kullanım:
  # Kurulum (Lokal geliştirme ortamında):
  pip install google-genai edge-tts requests pillow fastapi uvicorn

  # Web Stüdyo Arayüzünü başlatma:
  python studio_server.py

  # Tam üretim çalıştırma (CLI):
  export GEMINI_API_KEY="AIza..."
  python dark_archive_longform_pipeline.py --topic "1954 Ankara Yeraltı Haritası ve Kayıp Arşiv" --bgm ./assets/dark_drone.mp3

  # API anahtarı olmadan yerel FFmpeg kurgu motorunu uçtan uca doğrulama testi:
  python dark_archive_longform_pipeline.py --self-test
"""

from __future__ import annotations

import argparse
import asyncio
import concurrent.futures
import io
import json
import logging
import math
import os
import random
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.parse
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-7s | %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("DarkArchivePipeline")

ProgressCallback = Optional[Callable[[str, float, str, Optional[Dict[str, Any]]], None]]


# ---------------------------------------------------------------------------
# Yapılandırma ve Sabitler
# ---------------------------------------------------------------------------

DEFAULT_SCHEMA_PATH = Path(__file__).with_name("dark_archive_longform_schema.json")
DEFAULT_ENV_PATH = Path(__file__).with_name(".env")
TARGET_WIDTH = 1920
TARGET_HEIGHT = 1080
TARGET_FPS = 30
SCENE_TAIL_PAD_SEC = 0.35
CHAPTER_CARD_DURATION_SEC = 2.2

PRODUCTION_PRESETS: Dict[str, Dict[str, Any]] = {
    "full": {
        "label": "Tam Belgesel (8-10 Dk / 4 Perde / ~52 Sahne)",
        "act_count": 4,
        "scenes_hint": "12 ila 14 sahne",
        "act_duration_sec": 130,
        "act_words": 315,
    },
    "standard": {
        "label": "Standart Belgesel (4-5 Dk / 4 Perde / ~28 Sahne)",
        "act_count": 4,
        "scenes_hint": "6 ila 8 sahne",
        "act_duration_sec": 70,
        "act_words": 175,
    },
    "quick": {
        "label": "Hızlı Pilot Bölüm (1.5-2 Dk / 2 Perde / ~8 Sahne)",
        "act_count": 2,
        "scenes_hint": "4 sahne",
        "act_duration_sec": 48,
        "act_words": 110,
    },
}


@dataclass
class RenderConfig:
    work_dir: Path
    schema_path: Path = DEFAULT_SCHEMA_PATH
    bgm_path: Optional[Path] = None
    sfx_dir: Optional[Path] = None
    bgm_volume: float = 0.16
    prefer_nvenc: bool = True
    gemini_model: str = "auto"


def ensure_ffmpeg_in_path() -> None:
    """Windows WinGet kurulumu sonrası kabuk yeniden başlatılmasa bile ffmpeg/ffprobe yolunu otomatik bulur."""
    if shutil.which("ffmpeg") and shutil.which("ffprobe"):
        return
    local_app = os.environ.get("LOCALAPPDATA", "")
    candidates: List[Path] = []
    if local_app:
        winget_links = Path(local_app) / "Microsoft" / "WinGet" / "Links"
        candidates.append(winget_links)
        winget_pkgs = Path(local_app) / "Microsoft" / "WinGet" / "Packages"
        if winget_pkgs.exists():
            for pkg in winget_pkgs.glob("Gyan.FFmpeg*"):
                candidates.extend(pkg.glob("ffmpeg-*/bin"))
    candidates.append(Path("C:/ffmpeg/bin"))
    for cand in candidates:
        if (cand / "ffmpeg.exe").exists():
            os.environ["PATH"] = f"{cand}{os.pathsep}{os.environ.get('PATH', '')}"
            logger.info("FFmpeg dizini PATH'e eklendi: %s", cand)
            return


ensure_ffmpeg_in_path()


def load_local_env(env_path: Path = DEFAULT_ENV_PATH) -> None:
    """Çalışma dizinindeki .env dosyasından ortam değişkenlerini yükler."""
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and val and not os.environ.get(key):
            os.environ[key] = val


def sanitize_project_id(raw_id: str) -> str:
    """Proje kimliğini Windows/Linux dosya sistemine %100 uyumlu hale getirir."""
    tr_map = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")
    cleaned = raw_id.translate(tr_map)
    cleaned = unicodedata.normalize("NFKD", cleaned).encode("ascii", "ignore").decode("ascii")
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "_", cleaned.lower()).strip("_")
    return cleaned[:48] or f"da_ep_{int(time.time())}"


def normalize_tts_rate(rate: str) -> str:
    """Edge-TTS için hız formatını (+0%, -4% vb.) doğrular."""
    m = re.match(r"^([+-]?)(\d{1,2})%$", str(rate or "").strip())
    if not m:
        return "-4%"
    sign = m.group(1) or "+"
    val = min(40, int(m.group(2)))
    return f"{sign}{val}%"


def normalize_tts_pitch(pitch: str) -> str:
    """Edge-TTS için ses tonu formatını (-3Hz, +0Hz vb.) doğrular."""
    m = re.match(r"^([+-]?)(\d{1,2})\s*hz$", str(pitch or "").strip(), flags=re.IGNORECASE)
    if not m:
        return "-3Hz"
    sign = m.group(1) or "+"
    val = min(25, int(m.group(2)))
    return f"{sign}{val}Hz"


# ---------------------------------------------------------------------------
# Yardımcı Araçlar: FFmpeg / FFprobe / Donanım ve Font Algılama
# ---------------------------------------------------------------------------

def detect_h264_encoder(prefer_nvenc: bool = True) -> List[str]:
    """Nvidia GPU varsa h264_nvenc donanım hızlandırmasını, yoksa libx264 kodlayıcısını seçer."""
    if prefer_nvenc:
        try:
            proc = subprocess.run(
                ["ffmpeg", "-hide_banner", "-encoders"],
                capture_output=True,
                text=True,
                timeout=10,
                check=False,
            )
            if "h264_nvenc" in proc.stdout:
                test = subprocess.run(
                    [
                        "ffmpeg", "-hide_banner", "-loglevel", "error",
                        "-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.1",
                        "-c:v", "h264_nvenc", "-f", "null", "-",
                    ],
                    capture_output=True,
                    timeout=10,
                    check=False,
                )
                if test.returncode == 0:
                    logger.info("Donanım kodlayıcı aktif: Nvidia h264_nvenc")
                    return ["-c:v", "h264_nvenc", "-preset", "p4", "-cq", "21", "-b:v", "0"]
        except Exception:
            pass
    logger.info("Yazılım kodlayıcı aktif: libx264 (veryfast, crf=20)")
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20"]


def find_system_font() -> Optional[str]:
    """Windows, Linux ve macOS üzerinde Türkçe karakter destekli güvenli bir TTF/OTF font bulur."""
    candidates = [
        "C:/Windows/Fonts/consolab.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/segoeui.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return None


def escape_ffmpeg_drawtext(text: str) -> str:
    """FFmpeg drawtext ve filter_complex içinde güvenli metin kaçışlarını uygular."""
    cleaned = text.replace("\r", " ").replace("\n", " ")
    cleaned = cleaned.replace("[", "(").replace("]", ")").replace(";", " // ").replace('"', "")
    cleaned = cleaned.replace("\\", "\\\\")
    cleaned = cleaned.replace(":", "\\:")
    cleaned = cleaned.replace("'", "\u2019")
    cleaned = cleaned.replace("%", "\\%")
    cleaned = cleaned.replace(",", "\\,")
    return cleaned


def escape_ffmpeg_fontpath(font_path: str) -> str:
    """Windows sürücü harfi (C\\:/...) dahil font dosya yolunu FFmpeg filtresi için kaçışlar."""
    return font_path.replace("\\", "/").replace(":", "\\:")


def probe_duration_sec(media_path: Path) -> float:
    """ffprobe ile ses veya video dosyasının tam süresini saniye cinsinden okur."""
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(media_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return max(0.5, float(proc.stdout.strip()))


def format_youtube_timestamp(seconds: float) -> str:
    """Saniye değerini YouTube bölüm zaman damgası (MM:SS) formatına çevirir."""
    total = int(round(seconds))
    mins, secs = divmod(total, 60)
    hrs, mins = divmod(mins, 60)
    if hrs > 0:
        return f"{hrs:02d}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def run_ffmpeg(cmd: List[str], step_label: str) -> None:
    """FFmpeg komutunu çalıştırır; hata durumunda stderr çıktısını anlaşılır biçimde raporlar."""
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", check=False)
    if proc.returncode != 0:
        tail = "\n".join(proc.stderr.splitlines()[-25:])
        raise RuntimeError(f"FFmpeg hatası [{step_label}]:\n{tail}")


# ---------------------------------------------------------------------------
# 1. AŞAMA: Gemini 2.5 Flash Çok Bölümlü (Chunked) Senaryo Üretim Motoru
# ---------------------------------------------------------------------------

class DarkArchiveScriptGenerator:
    """Güncel Gemini Flash/Pro structured output ile 4 perdeli 8-10 dakikalık senaryo üretir."""

    def __init__(
        self,
        schema_bundle: Dict[str, Any],
        model_name: str = "auto",
        api_key: Optional[str] = None,
    ) -> None:
        load_local_env()
        self.schema_bundle = schema_bundle
        try:
            from google import genai
            from google.genai import types
        except ImportError as exc:
            raise ImportError(
                "google-genai paketi kurulu değil. Kurmak için: pip install google-genai"
            ) from exc
        self._genai = genai
        self._types = types

        from google_auth_manager import (
            create_genai_client,
            discover_gemini_models,
            extract_suggested_model_from_error,
        )
        self._discover_models = discover_gemini_models
        self._extract_suggested_model = extract_suggested_model_from_error

        self.client, self.auth_mode = create_genai_client(api_key=api_key)
        requested = (model_name or "").strip()
        if not requested or requested in ("auto", "gemini-2.5-flash"):
            best_model, _ = discover_gemini_models(self.client)
            self.model_name = best_model
        else:
            self.model_name = requested.replace("models/", "")
        logger.info("Senaryo motoru hazır | Model: %s | Kimlik: %s", self.model_name, self.auth_mode)

    def _generate_json_with_retry(
        self,
        contents: str,
        system_instruction: str,
        response_schema: Dict[str, Any],
        temperature: float = 0.7,
        retries: int = 4,
    ) -> Dict[str, Any]:
        for attempt in range(1, retries + 1):
            try:
                resp = self.client.models.generate_content(
                    model=self.model_name,
                    contents=contents,
                    config=self._types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        response_mime_type="application/json",
                        response_schema=response_schema,
                        temperature=temperature,
                    ),
                )
                return json.loads(resp.text)
            except Exception as exc:
                err_str = str(exc)
                if "404" in err_str or "NOT_FOUND" in err_str or "no longer available" in err_str:
                    suggested = self._extract_suggested_model(err_str)
                    if suggested and suggested != self.model_name:
                        logger.warning("Model '%s' kullanımdan kalkmış -> önerilen '%s' modeline geçiliyor.", self.model_name, suggested)
                        self.model_name = suggested
                        continue
                    best, _ = self._discover_models(self.client, force_refresh=True)
                    if best and best != self.model_name:
                        logger.warning("Model '%s' bulunamadı -> otomatik keşfedilen '%s' modeline geçiliyor.", self.model_name, best)
                        self.model_name = best
                        continue
                if attempt == retries:
                    raise
                logger.warning("Gemini API yeniden deneniyor (%d/%d): %s", attempt, retries, exc)
                time.sleep(2.0 * attempt)
        raise RuntimeError("Gemini yanıtı alınamadı.")

    def generate_full_episode_script(
        self,
        topic: str,
        preset_mode: str = "full",
        narrator_voice: Optional[str] = None,
        progress_cb: ProgressCallback = None,
    ) -> Dict[str, Any]:
        """Önce belgesel ana iskeletini, ardından her perde için sahneleri sırayla üretir."""
        preset = PRODUCTION_PRESETS.get(preset_mode, PRODUCTION_PRESETS["full"])
        act_count = preset["act_count"]

        if progress_cb:
            progress_cb("script", 4.0, f"'{topic}' için {act_count} perdeli belgesel iskeleti tasarlanıyor...", None)
        logger.info("Aşama 1/2: '%s' için %d perdeli belgesel iskeleti üretiliyor...", topic, act_count)

        blueprint_sys = self.schema_bundle["ai_studio_system_instructions"]["stage_1_blueprint_instruction"]
        blueprint_schema = self.schema_bundle["stage_1_blueprint_response_schema"]

        bp_prompt = (
            f"Konu: {topic}\n"
            f"Tam olarak {act_count} perdeli (act_number: 1..{act_count}) Dark Archive araştırma belgeseli iskeletini oluştur. "
            f"Her perde yaklaşık {preset['act_duration_sec']} saniye ve {preset['act_words']} kelime hedeflemelidir."
        )
        blueprint = self._generate_json_with_retry(
            contents=bp_prompt,
            system_instruction=blueprint_sys,
            response_schema=blueprint_schema,
            temperature=0.7,
        )
        blueprint["project_id"] = sanitize_project_id(blueprint.get("project_id", topic))
        if narrator_voice:
            blueprint["production_anchors"]["narrator_voice"] = narrator_voice

        acts_to_run = blueprint["acts"][:act_count]
        blueprint["acts"] = acts_to_run

        chapter_sys = self.schema_bundle["ai_studio_system_instructions"]["stage_2_chapter_scenes_instruction"]
        chapter_schema = self.schema_bundle["stage_2_chapter_scenes_response_schema"]
        anchors = blueprint["production_anchors"]

        generated_chapters: List[Dict[str, Any]] = []
        rolling_context = "Belgesel yeni başlıyor; ilk sahnede izleyiciyi doğrudan gizemin ortasına çek."
        total_words = 0

        for idx_act, act in enumerate(acts_to_run, start=1):
            act_num = idx_act
            act["act_number"] = act_num
            pct = 8.0 + (idx_act - 1) * (18.0 / max(1, act_count))
            if progress_cb:
                progress_cb(
                    "script",
                    pct,
                    f"Bölüm {act_num}/{act_count} ('{act['chapter_title_tr']}') sahneleri yazılıyor...",
                    {"act_number": act_num, "chapter_title_tr": act["chapter_title_tr"]},
                )
            logger.info("Aşama 2/2: Bölüm %d ('%s') sahneleri üretiliyor...", act_num, act["chapter_title_tr"])

            prompt = (
                f"Ana Konu: {blueprint['core_topic']}\n"
                f"Bölüm Numarası: {act_num} / {act_count}\n"
                f"Bölüm Başlığı: {act['chapter_title_tr']}\n"
                f"Bu Bölümün Anlatı Hedefi: {act['narrative_goal']}\n"
                f"Bölüm Sonu Merak Kancası: {act['open_loop_cliffhanger']}\n"
                f"Sahne Sayısı Hedefi: Bu bölüm için {preset['scenes_hint']} üret.\n"
                f"Hedef Süre: {preset['act_duration_sec']} saniye | Hedef Kelime: {preset['act_words']} kelime\n"
                f"Önceki Bölümden Bağlam: {rolling_context}\n"
                f"Zorunlu Görsel Stil Çapası (İngilizce): {anchors['style_anchor']}\n"
                f"Zorunlu Dönem ve Konu Çapası (İngilizce): {anchors['era_subject_anchor']}\n"
            )
            chapter_data = self._generate_json_with_retry(
                contents=prompt,
                system_instruction=chapter_sys,
                response_schema=chapter_schema,
                temperature=0.72,
            )
            chapter_data["act_number"] = act_num
            chapter_data["chapter_title_tr"] = act["chapter_title_tr"]
            for s_idx, s in enumerate(chapter_data["scenes"], start=1):
                s["scene_index"] = s_idx
                s["tts_rate"] = normalize_tts_rate(s.get("tts_rate", "-4%"))
                s["tts_pitch"] = normalize_tts_pitch(s.get("tts_pitch", "-3Hz"))

            act_words = sum(len(s["tts_text"].split()) for s in chapter_data["scenes"])
            total_words += act_words
            logger.info(
                "Bölüm %d tamamlandı: %d sahne, %d kelime.",
                act_num, len(chapter_data["scenes"]), act_words,
            )
            rolling_context = chapter_data["chapter_summary_for_next_act"]
            chapter_data["place_mid_roll_after_act"] = act.get("place_mid_roll_after_act", act_num < act_count)
            generated_chapters.append(chapter_data)

        logger.info("Senaryo üretimi bitti: Toplam %d kelime (~%.1f dakika).", total_words, total_words / 130.0)
        payload = {
            "blueprint": blueprint,
            "chapters": generated_chapters,
            "qa_metrics": {
                "preset_mode": preset_mode,
                "total_word_count": total_words,
                "estimated_minutes": round(total_words / 130.0, 2),
                "total_scene_count": sum(len(ch["scenes"]) for ch in generated_chapters),
            },
        }
        if progress_cb:
            progress_cb(
                "script",
                26.0,
                f"Senaryo hazır: {payload['qa_metrics']['total_scene_count']} sahne, {total_words} kelime.",
                {"qa_metrics": payload["qa_metrics"]},
            )
        return payload


# ---------------------------------------------------------------------------
# 2. AŞAMA: Edge-TTS Seslendirme ve Flux 16:9 Görsel Üretim Katmanı
# ---------------------------------------------------------------------------

async def synthesize_edge_tts(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    output_mp3: Path,
) -> None:
    """Edge-TTS ile sahne seslendirmesini MP3 olarak kaydeder."""
    import edge_tts

    safe_rate = normalize_tts_rate(rate)
    safe_pitch = normalize_tts_pitch(pitch)
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=safe_rate, pitch=safe_pitch)
    await communicate.save(str(output_mp3))


def render_fallback_archival_plate(
    output_png: Path,
    seed: int,
    stamp_text: str = "",
    chapter_title: str = "",
) -> None:
    """Harici görsel servisi geçici olarak yanıt vermezse sinematik 16:9 karanlık arşiv plakası üretir."""
    from PIL import Image, ImageDraw

    rng = random.Random(seed)
    img = Image.new("RGB", (TARGET_WIDTH, TARGET_HEIGHT), (13, 16, 22))
    draw = ImageDraw.Draw(img)

    # Mikrofilm ızgara çizgileri ve arşiv çerçevesi
    for x in range(0, TARGET_WIDTH, 120):
        draw.line([(x, 0), (x, TARGET_HEIGHT)], fill=(22, 27, 36), width=1)
    for y in range(0, TARGET_HEIGHT, 120):
        draw.line([(0, y), (TARGET_WIDTH, y)], fill=(22, 27, 36), width=1)

    # Soyut topoğrafik/optik halka katmanları
    cx = TARGET_WIDTH // 2 + rng.randint(-180, 180)
    cy = TARGET_HEIGHT // 2 + rng.randint(-90, 90)
    for radius in range(80, 760, 68):
        tone = max(24, 78 - radius // 14)
        draw.ellipse(
            [cx - radius, cy - int(radius * 0.62), cx + radius, cy + int(radius * 0.62)],
            outline=(tone + 14, tone + 8, tone - 4),
            width=2,
        )

    draw.rectangle([96, 84, TARGET_WIDTH - 96, TARGET_HEIGHT - 84], outline=(138, 115, 72), width=2)
    draw.rectangle([112, 100, TARGET_WIDTH - 112, TARGET_HEIGHT - 100], outline=(52, 48, 42), width=1)
    img.save(output_png, format="PNG")


def _validate_and_save_image_bytes(raw_bytes: bytes, output_png: Path) -> bool:
    """İndirilen baytların gerçek bir görüntü dosyası olduğunu doğrular ve PNG olarak kaydeder."""
    from PIL import Image

    if len(raw_bytes) < 2048:
        return False
    try:
        with Image.open(io.BytesIO(raw_bytes)) as im:
            im.verify()
        with Image.open(io.BytesIO(raw_bytes)) as im2:
            rgb = im2.convert("RGB")
            if rgb.size != (TARGET_WIDTH, TARGET_HEIGHT):
                rgb = rgb.resize((TARGET_WIDTH, TARGET_HEIGHT), Image.Resampling.LANCZOS)
            rgb.save(output_png, format="PNG")
        return True
    except Exception:
        return False


def download_flux_image_16_9(
    image_prompt: str,
    negative_prompt: str,
    seed: int,
    output_png: Path,
    retries: int = 3,
    stamp_hint: str = "",
) -> None:
    """Pollinations Flux uç noktasından 1920x1080 16:9 görsel indirir ve doğrular."""
    import requests

    compact_prompt = image_prompt.strip()[:850]
    full_prompt = f"{compact_prompt}, no text, no watermark, negative: {negative_prompt[:180]}"
    encoded = urllib.parse.quote(full_prompt, safe="")
    headers = {
        "User-Agent": "DarkArchiveDocumentaryStudio/2.0 (+https://localhost)",
        "Accept": "image/png,image/jpeg,image/*;q=0.9,*/*;q=0.5",
    }

    models_to_try = ["flux", "turbo"]
    for attempt in range(1, retries + 1):
        model_choice = models_to_try[0] if attempt < retries else models_to_try[-1]
        url = (
            f"https://image.pollinations.ai/prompt/{encoded}"
            f"?width={TARGET_WIDTH}&height={TARGET_HEIGHT}&seed={seed}&model={model_choice}&nologo=true"
        )
        try:
            resp = requests.get(url, headers=headers, timeout=70)
            resp.raise_for_status()
            if _validate_and_save_image_bytes(resp.content, output_png):
                return
            raise ValueError("Yanıt geçerli bir görüntü verisi içermiyor.")
        except Exception as exc:
            if attempt == retries:
                logger.warning(
                    "Harici görsel servisi yanıt vermedi (%s), prosedürel arşiv plakası kullanılıyor: %s",
                    output_png.name,
                    exc,
                )
                render_fallback_archival_plate(output_png, seed=seed, stamp_text=stamp_hint)
                return
            time.sleep(2.2 * attempt)


def _produce_single_scene_assets(
    task: Dict[str, Any],
    voice: str,
    neg_prompt: str,
    base_seed: int,
) -> Dict[str, Any]:
    act_num = task["act_num"]
    scene = task["scene"]
    assets_dir: Path = task["assets_dir"]
    idx = scene["scene_index"]
    stem = f"act{act_num:02d}_scene{idx:03d}"
    mp3_path = assets_dir / f"{stem}.mp3"
    img_path = assets_dir / f"{stem}.png"

    if not mp3_path.exists() or mp3_path.stat().st_size < 256:
        for tts_try in range(1, 4):
            try:
                asyncio.run(
                    synthesize_edge_tts(
                        text=scene["tts_text"],
                        voice=voice,
                        rate=scene.get("tts_rate", "-4%"),
                        pitch=scene.get("tts_pitch", "-3Hz"),
                        output_mp3=mp3_path,
                    )
                )
                break
            except Exception as exc:
                if tts_try == 3:
                    raise RuntimeError(f"Edge-TTS hatası ({stem}): {exc}") from exc
                time.sleep(1.5 * tts_try)

    if not img_path.exists() or img_path.stat().st_size < 1024:
        scene_seed = base_seed + (act_num * 100) + idx
        download_flux_image_16_9(
            image_prompt=scene["image_prompt_16_9"],
            negative_prompt=neg_prompt,
            seed=scene_seed,
            output_png=img_path,
            stamp_hint=scene.get("archival_stamp_tr", ""),
        )

    scene["_audio_path"] = str(mp3_path)
    scene["_image_path"] = str(img_path)
    scene["_duration_sec"] = round(probe_duration_sec(mp3_path), 2)
    return {
        "act_number": act_num,
        "scene_index": idx,
        "stem": stem,
        "audio_path": str(mp3_path),
        "image_path": str(img_path),
        "duration_sec": scene["_duration_sec"],
    }


def prepare_episode_assets(
    episode_payload: Dict[str, Any],
    assets_dir: Path,
    max_workers: int = 2,
    progress_cb: ProgressCallback = None,
) -> None:
    """Tüm bölüm ve sahneler için ses ve 16:9 görsel dosyalarını paralel iş parçacıklarıyla üretir."""
    anchors = episode_payload["blueprint"]["production_anchors"]
    voice = anchors.get("narrator_voice", "tr-TR-AhmetNeural")
    base_seed = int(anchors.get("seed", 73920481))
    neg_prompt = anchors.get("negative_prompt", "text, watermark, logo, blurry")

    tasks: List[Dict[str, Any]] = []
    for ch in episode_payload["chapters"]:
        act_num = ch["act_number"]
        for scene in ch["scenes"]:
            tasks.append({"act_num": act_num, "scene": scene, "assets_dir": assets_dir})

    total = max(1, len(tasks))
    completed = 0

    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
        future_map = {
            pool.submit(_produce_single_scene_assets, t, voice, neg_prompt, base_seed): t
            for t in tasks
        }
        for fut in concurrent.futures.as_completed(future_map):
            info = fut.result()
            completed += 1
            pct = 26.0 + (completed / total) * 42.0
            msg = (
                f"Varlık üretildi [{completed}/{total}]: "
                f"Bölüm {info['act_number']} Sahne {info['scene_index']} ({info['duration_sec']} sn)"
            )
            logger.info(msg)
            if progress_cb:
                progress_cb("assets", round(pct, 1), msg, info)


# ---------------------------------------------------------------------------
# 3. AŞAMA: 3 Katmanlı Hiyerarşik FFmpeg 16:9 Belgesel Kurgu Motoru
# ---------------------------------------------------------------------------

def build_zoompan_expr(preset: str, total_frames: int) -> str:
    """
    Süreye tam kilitli, kayan nokta birikim hatası yapmayan deterministik 16:9 kamera hareketleri.
    Girdi önce 3840x2160 çözünürlüğe büyütüldüğü için alt-piksel titremesi (jitter) oluşmaz.
    """
    n = max(2, total_frames)
    presets = {
        "zoom_in_slow": (
            f"zoompan=z='min(1.18,1.0+0.18*on/{n})':"
            f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            f"d={n}:s={TARGET_WIDTH}x{TARGET_HEIGHT}:fps={TARGET_FPS}"
        ),
        "zoom_out_reveal": (
            f"zoompan=z='max(1.0,1.18-0.18*on/{n})':"
            f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            f"d={n}:s={TARGET_WIDTH}x{TARGET_HEIGHT}:fps={TARGET_FPS}"
        ),
        "pan_left_to_right": (
            f"zoompan=z='1.14':"
            f"x='(iw-iw/zoom)*on/{n}':y='(ih-ih/zoom)/2':"
            f"d={n}:s={TARGET_WIDTH}x{TARGET_HEIGHT}:fps={TARGET_FPS}"
        ),
        "pan_right_to_left": (
            f"zoompan=z='1.14':"
            f"x='(iw-iw/zoom)*(1-on/{n})':y='(ih-ih/zoom)/2':"
            f"d={n}:s={TARGET_WIDTH}x{TARGET_HEIGHT}:fps={TARGET_FPS}"
        ),
        "zoom_upper_focus": (
            f"zoompan=z='min(1.16,1.0+0.16*on/{n})':"
            f"x='iw/2-(iw/zoom/2)':y='ih/3-(ih/zoom/3)':"
            f"d={n}:s={TARGET_WIDTH}x{TARGET_HEIGHT}:fps={TARGET_FPS}"
        ),
    }
    return presets.get(preset, presets["zoom_in_slow"])


class DarkArchiveFFmpegAssembler:
    """Sahne -> Bölüm -> Master 16:9 belgesel ve 9:16 Shorts huni kurgusunu yürütür."""

    def __init__(self, config: RenderConfig) -> None:
        self.config = config
        self.v_encoder = detect_h264_encoder(config.prefer_nvenc)
        self.font_path = find_system_font()

    def render_scene_clip(
        self,
        image_path: Path,
        audio_path: Path,
        output_clip: Path,
        camera_preset: str,
        archival_stamp: str = "",
        sfx_cue: str = "none",
    ) -> float:
        """Katman A: Tek bir sahneyi ses süresine kilitli 1920x1080 30fps MP4 klibe dönüştürür."""
        vo_dur = probe_duration_sec(audio_path)
        clip_dur = round(vo_dur + SCENE_TAIL_PAD_SEC, 3)
        total_frames = max(15, int(math.ceil(clip_dur * TARGET_FPS)))
        fade_out_start = max(0.1, round(clip_dur - 0.28, 3))

        zp = build_zoompan_expr(camera_preset, total_frames)
        vf_parts = [
            "scale=3840:2160:force_original_aspect_ratio=increase",
            "crop=3840:2160",
            "setsar=1",
            zp,
            "eq=contrast=1.08:saturation=0.80:brightness=-0.02",
            "vignette=PI/5",
            "noise=alls=4:allf=t",
        ]

        if archival_stamp.strip() and self.font_path:
            escaped_text = escape_ffmpeg_drawtext(archival_stamp.strip())
            escaped_font = escape_ffmpeg_fontpath(self.font_path)
            vf_parts.append(
                f"drawtext=fontfile='{escaped_font}':text='{escaped_text}':"
                "x=72:y=h-96:fontsize=26:fontcolor=white@0.88:"
                "box=1:boxcolor=black@0.58:boxborderw=10"
            )

        vf_parts.extend([
            f"fade=t=in:st=0:d=0.25,fade=t=out:st={fade_out_start}:d=0.28",
            "format=yuv420p",
        ])
        vf_chain = ",".join(vf_parts)

        sfx_file: Optional[Path] = None
        if sfx_cue and sfx_cue != "none" and self.config.sfx_dir:
            candidate = self.config.sfx_dir / f"{sfx_cue}.wav"
            if candidate.exists():
                sfx_file = candidate

        cmd: List[str] = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(image_path), "-i", str(audio_path)]
        if sfx_file:
            cmd.extend(["-i", str(sfx_file)])
            af_chain = (
                f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur={clip_dur}[vo];"
                f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.28,apad=whole_dur={clip_dur}[sfx];"
                f"[vo][sfx]amix=inputs=2:duration=first:normalize=0,atrim=0:{clip_dur},asetpts=PTS-STARTPTS[aout]"
            )
            cmd.extend([
                "-filter_complex", f"[0:v]{vf_chain}[vout];{af_chain}",
                "-map", "[vout]", "-map", "[aout]",
            ])
        else:
            af_chain = (
                f"aformat=sample_rates=48000:channel_layouts=stereo,"
                f"apad=whole_dur={clip_dur},atrim=0:{clip_dur},asetpts=PTS-STARTPTS"
            )
            cmd.extend(["-vf", vf_chain, "-af", af_chain, "-map", "0:v", "-map", "1:a"])

        cmd.extend([
            *self.v_encoder,
            "-r", str(TARGET_FPS),
            "-frames:v", str(total_frames),
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(output_clip),
        ])
        run_ffmpeg(cmd, f"Sahne Render ({output_clip.name})")
        return probe_duration_sec(output_clip)

    def render_chapter_title_card(self, act_number: int, title_tr: str, output_clip: Path) -> float:
        """Katman B1: Perde başlangıcında 2.2 saniyelik karanlık arşiv bölüm kartı üretir."""
        dur = CHAPTER_CARD_DURATION_SEC
        total_frames = int(round(dur * TARGET_FPS))
        fade_out = round(dur - 0.45, 2)

        vf_parts = ["noise=alls=5:allf=t", "vignette=PI/4"]
        if self.font_path:
            escaped_font = escape_ffmpeg_fontpath(self.font_path)
            header_txt = escape_ffmpeg_drawtext(f"BÖLÜM {act_number}")
            sub_txt = escape_ffmpeg_drawtext(title_tr.upper())
            vf_parts.append(
                f"drawtext=fontfile='{escaped_font}':text='{header_txt}':"
                "x=(w-text_w)/2:y=(h/2)-62:fontsize=30:fontcolor=0xB89B5E"
            )
            vf_parts.append(
                f"drawtext=fontfile='{escaped_font}':text='{sub_txt}':"
                "x=(w-text_w)/2:y=(h/2)-6:fontsize=46:fontcolor=white"
            )
        vf_parts.append(f"fade=t=in:st=0:d=0.40,fade=t=out:st={fade_out}:d=0.45,format=yuv420p")

        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", f"color=c=0x0B0D10:s={TARGET_WIDTH}x{TARGET_HEIGHT}:r={TARGET_FPS}:d={dur}",
            "-f", "lavfi", "-i", f"anullsrc=channel_layout=stereo:sample_rate=48000:d={dur}",
            "-vf", ",".join(vf_parts),
            *self.v_encoder,
            "-frames:v", str(total_frames),
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(output_clip),
        ]
        run_ffmpeg(cmd, f"Bölüm Kartı {act_number}")
        return probe_duration_sec(output_clip)

    def concat_clips_lossless(self, clip_paths: List[Path], output_path: Path) -> float:
        """Aynı codec/çözünürlükteki klipleri concat demuxer ile RAM tüketmeden birleştirir."""
        list_file = output_path.with_suffix(".concat.txt")
        lines = [f"file '{p.resolve().as_posix()}'" for p in clip_paths]
        list_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "concat", "-safe", "0",
            "-i", str(list_file),
            "-c", "copy",
            str(output_path),
        ]
        run_ffmpeg(cmd, f"Concat ({output_path.name})")
        return probe_duration_sec(output_path)

    def master_audio_and_finalize(
        self,
        concatenated_video: Path,
        final_output_mp4: Path,
    ) -> float:
        """
        Katman C: Tüm belgesel boyunca BGM döngüsü kurar, konuşma anlarında müziği otomatik kısar
        (`sidechaincompress`) ve sesi YouTube `-14.0 LUFS` standardına normalize eder (`loudnorm`).
        Video akışı `-c:v copy` ile korunduğu için 10 dakikalık master saniyeler içinde tamamlanır.
        """
        total_dur = probe_duration_sec(concatenated_video)

        if self.config.bgm_path and self.config.bgm_path.exists():
            filter_complex = (
                "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
                f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                f"volume={self.config.bgm_volume},atrim=0:{total_dur:.3f},asetpts=PTS-STARTPTS[bgm_bed];"
                "[bgm_bed][vo_sc]sidechaincompress=threshold=0.02:ratio=6:attack=80:release=650[bgm_ducked];"
                "[vo_main][bgm_ducked]amix=inputs=2:duration=first:dropout_transition=2:normalize=0,"
                "loudnorm=I=-14:TP=-1.5:LRA=11[a_master]"
            )
            cmd = [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-i", str(concatenated_video),
                "-stream_loop", "-1", "-i", str(self.config.bgm_path),
                "-filter_complex", filter_complex,
                "-map", "0:v", "-map", "[a_master]",
                "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                "-movflags", "+faststart",
                str(final_output_mp4),
            ]
        else:
            cmd = [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-i", str(concatenated_video),
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                "-movflags", "+faststart",
                str(final_output_mp4),
            ]

        run_ffmpeg(cmd, "Master Ducking + Loudnorm")
        return probe_duration_sec(final_output_mp4)

    def export_shorts_funnel_cut(
        self,
        master_mp4: Path,
        shorts_output_mp4: Path,
        max_duration_sec: float = 52.0,
    ) -> float:
        """
        Ana belgeselin ilk kanca bölümünden 1080x1920 (9:16) dikey Shorts keşfet videosu keser.
        YouTube Studio'da 'İlgili video' bağlantısıyla ana belgesele izleyici taşımak için kullanılır.
        """
        master_dur = probe_duration_sec(master_mp4)
        cut_dur = min(max_duration_sec, master_dur)
        fade_out = max(0.1, round(cut_dur - 0.35, 2))

        vf_shorts = (
            "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,"
            "scale=1080:1920,"
            f"fade=t=out:st={fade_out}:d=0.35,"
            "format=yuv420p"
        )
        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-ss", "0", "-t", f"{cut_dur:.2f}",
            "-i", str(master_mp4),
            "-vf", vf_shorts,
            "-af", f"afade=t=out:st={fade_out}:d=0.35",
            *self.v_encoder,
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-movflags", "+faststart",
            str(shorts_output_mp4),
        ]
        run_ffmpeg(cmd, "9:16 Shorts Huni Kesiti")
        return probe_duration_sec(shorts_output_mp4)

    def build_full_documentary(
        self,
        episode_payload: Dict[str, Any],
        progress_cb: ProgressCallback = None,
    ) -> Dict[str, Any]:
        """Tüm bölümleri işler, mid-roll reklam noktalarını hesaplar ve final çıktıları üretir."""
        clips_dir = self.config.work_dir / "clips"
        chapters_dir = self.config.work_dir / "chapters"
        output_dir = self.config.work_dir / "dist"
        for d in (clips_dir, chapters_dir, output_dir):
            d.mkdir(parents=True, exist_ok=True)

        total_scenes = max(1, sum(len(ch["scenes"]) for ch in episode_payload["chapters"]))
        rendered_scenes = 0

        chapter_files: List[Path] = []
        youtube_chapters: List[str] = []
        mid_roll_ad_slots_sec: List[float] = []
        cumulative_sec = 0.0

        for ch in episode_payload["chapters"]:
            act_num = ch["act_number"]
            ch_title = ch["chapter_title_tr"]
            youtube_chapters.append(f"{format_youtube_timestamp(cumulative_sec)} {ch_title}")

            act_clips: List[Path] = []
            if act_num > 1:
                card_clip = clips_dir / f"act{act_num:02d}_card.mp4"
                self.render_chapter_title_card(act_num, ch_title, card_clip)
                act_clips.append(card_clip)

            for scene in ch["scenes"]:
                idx = scene["scene_index"]
                scene_clip = clips_dir / f"act{act_num:02d}_scene{idx:03d}.mp4"
                self.render_scene_clip(
                    image_path=Path(scene["_image_path"]),
                    audio_path=Path(scene["_audio_path"]),
                    output_clip=scene_clip,
                    camera_preset=scene["ffmpeg_camera_preset"],
                    archival_stamp=scene.get("archival_stamp_tr", ""),
                    sfx_cue=scene.get("sfx_cue", "none"),
                )
                act_clips.append(scene_clip)
                rendered_scenes += 1
                pct = 68.0 + (rendered_scenes / total_scenes) * 24.0
                if progress_cb:
                    progress_cb(
                        "render",
                        round(pct, 1),
                        f"FFmpeg Sahne Render [{rendered_scenes}/{total_scenes}]: Bölüm {act_num} Sahne {idx}",
                        {"rendered_scenes": rendered_scenes, "total_scenes": total_scenes},
                    )

            chapter_mp4 = chapters_dir / f"chapter_{act_num:02d}.mp4"
            ch_dur = self.concat_clips_lossless(act_clips, chapter_mp4)
            chapter_files.append(chapter_mp4)
            cumulative_sec += ch_dur

            if ch.get("place_mid_roll_after_act", False) and act_num < len(episode_payload["chapters"]):
                mid_roll_ad_slots_sec.append(round(cumulative_sec, 1))

        if progress_cb:
            progress_cb("mastering", 93.5, "Bölümler birleştiriliyor, Sidechain Ducking ve -14 LUFS Loudnorm uygulanıyor...", None)

        raw_concat_mp4 = chapters_dir / "all_chapters_concat.mp4"
        self.concat_clips_lossless(chapter_files, raw_concat_mp4)

        project_id = sanitize_project_id(episode_payload["blueprint"]["project_id"])
        episode_payload["blueprint"]["project_id"] = project_id
        master_mp4 = output_dir / f"{project_id}_16x9_master.mp4"
        final_dur = self.master_audio_and_finalize(raw_concat_mp4, master_mp4)

        if progress_cb:
            progress_cb("shorts", 97.5, "9:16 dikey YouTube Shorts keşfet hunisi kesiliyor...", None)

        shorts_mp4 = output_dir / f"{project_id}_9x16_shorts_funnel.mp4"
        shorts_dur = self.export_shorts_funnel_cut(master_mp4, shorts_mp4)

        manifest = {
            "project_id": project_id,
            "episode_title_tr": episode_payload["blueprint"].get("episode_title_tr", project_id),
            "youtube_summary_tr": episode_payload["blueprint"].get("youtube_summary_tr", ""),
            "master_video_path": str(master_mp4),
            "shorts_funnel_video_path": str(shorts_mp4),
            "total_duration_sec": round(final_dur, 2),
            "total_duration_formatted": format_youtube_timestamp(final_dur),
            "shorts_duration_sec": round(shorts_dur, 2),
            "mid_roll_eligible_8min_plus": final_dur >= 480.0,
            "recommended_manual_mid_roll_slots": [
                {"seconds": s, "timestamp": format_youtube_timestamp(s)}
                for s in mid_roll_ad_slots_sec
            ],
            "youtube_description_chapters": "\n".join(youtube_chapters),
            "studio_upload_checklist": {
                "self_declared_made_for_kids": False,
                "altered_or_synthetic_content": True,
                "link_shorts_related_video_to_master": True,
            },
        }
        manifest_path = output_dir / f"{project_id}_publish_manifest.json"
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
        logger.info("Üretim tamamlandı! Master: %s (%.1f sn)", master_mp4, final_dur)
        if progress_cb:
            progress_cb("completed", 100.0, f"Üretim tamamlandı! Süre: {format_youtube_timestamp(final_dur)}", manifest)
        return manifest


# ---------------------------------------------------------------------------
# Yerel Doğrulama Testi (--self-test)
# ---------------------------------------------------------------------------

def run_local_ffmpeg_selftest(output_work_dir: Optional[Path] = None, progress_cb: ProgressCallback = None) -> Dict[str, Any]:
    """
    Harici API çağrısı yapmadan tüm 3 katmanlı FFmpeg filtre zincirini (zoompan, drawtext,
    chapter card, concat, sidechaincompress, loudnorm ve 9:16 Shorts kesimi) uçtan uca test eder.
    """
    import tempfile
    from PIL import Image, ImageDraw

    logger.info("FFmpeg 3-katmanlı belgesel kurgu doğrulama testi başlatılıyor...")
    if progress_cb:
        progress_cb("assets", 15.0, "Yerel kurgu testi için sentetik 1080p görsel ve ses sinyalleri hazırlanıyor...", None)

    def _execute_in_dir(base: Path) -> Dict[str, Any]:
        assets = base / "assets"
        sfx_dir = assets / "sfx"
        sfx_dir.mkdir(parents=True, exist_ok=True)

        for i, color in enumerate([(24, 28, 36), (38, 30, 26)], start=1):
            img = Image.new("RGB", (TARGET_WIDTH, TARGET_HEIGHT), color)
            draw = ImageDraw.Draw(img)
            draw.rectangle([160, 140, 1760, 940], outline=(180, 155, 95), width=4)
            img.save(assets / f"img_{i}.png")

        run_ffmpeg([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "sine=frequency=220:duration=1.6",
            "-af", "volume=0.5", str(assets / "vo_1.mp3"),
        ], "Test VO 1")
        run_ffmpeg([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "sine=frequency=196:duration=1.8",
            "-af", "volume=0.5", str(assets / "vo_2.mp3"),
        ], "Test VO 2")
        run_ffmpeg([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "anoisesrc=color=brown:duration=0.4",
            "-af", "volume=0.3", str(sfx_dir / "paper_dossier_slide.wav"),
        ], "Test SFX")
        bgm_file = assets / "dark_bgm.mp3"
        run_ffmpeg([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "sine=frequency=82:duration=4.0",
            "-af", "volume=0.4", str(bgm_file),
        ], "Test BGM")

        mock_payload = {
            "blueprint": {
                "project_id": "da_selftest_ep01",
                "episode_title_tr": "Yerel Kurgu Motoru Doğrulama Testi",
                "youtube_summary_tr": "3 katmanlı FFmpeg belgesel boru hattı doğrulama çıktısı.",
                "core_topic": "FFmpeg Kurgu Motoru Testi",
                "production_anchors": {
                    "style_anchor": "Archival 35mm film",
                    "era_subject_anchor": "1954 Ankara",
                    "narrator_voice": "tr-TR-AhmetNeural",
                    "seed": 195400,
                    "negative_prompt": "none",
                },
            },
            "chapters": [
                {
                    "act_number": 1,
                    "chapter_title_tr": "Mühürlü Seyir Defteri",
                    "place_mid_roll_after_act": True,
                    "scenes": [
                        {
                            "scene_index": 1,
                            "tts_text": "Sentetik doğrulama sahnesi bir.",
                            "image_prompt_16_9": "Test frame 1",
                            "archival_stamp_tr": "ARŞİV KUTUSU: 1954-A",
                            "ffmpeg_camera_preset": "zoom_in_slow",
                            "sfx_cue": "paper_dossier_slide",
                            "_image_path": str(assets / "img_1.png"),
                            "_audio_path": str(assets / "vo_1.mp3"),
                        }
                    ],
                },
                {
                    "act_number": 2,
                    "chapter_title_tr": "Haritadaki Boşluk",
                    "place_mid_roll_after_act": False,
                    "scenes": [
                        {
                            "scene_index": 1,
                            "tts_text": "Sentetik doğrulama sahnesi iki.",
                            "image_prompt_16_9": "Test frame 2",
                            "archival_stamp_tr": "ANKARA // KASIM 1954",
                            "ffmpeg_camera_preset": "pan_left_to_right",
                            "sfx_cue": "none",
                            "_image_path": str(assets / "img_2.png"),
                            "_audio_path": str(assets / "vo_2.mp3"),
                        }
                    ],
                },
            ],
        }

        work_target = base if output_work_dir else (base / "build")
        work_target.mkdir(parents=True, exist_ok=True)
        (work_target / "episode_script_payload.json").write_text(
            json.dumps(mock_payload, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        cfg = RenderConfig(work_dir=work_target, bgm_path=bgm_file, sfx_dir=sfx_dir)
        assembler = DarkArchiveFFmpegAssembler(cfg)
        manifest = assembler.build_full_documentary(mock_payload, progress_cb=progress_cb)

        assert Path(manifest["master_video_path"]).exists(), "Master MP4 üretilemedi!"
        assert Path(manifest["shorts_funnel_video_path"]).exists(), "Shorts MP4 üretilemedi!"
        logger.info("DOĞRULAMA BAŞARILI: %s", json.dumps(manifest, ensure_ascii=False))
        return manifest

    if output_work_dir:
        output_work_dir.mkdir(parents=True, exist_ok=True)
        return _execute_in_dir(output_work_dir)

    with tempfile.TemporaryDirectory(prefix="dark_archive_test_") as tmp:
        return _execute_in_dir(Path(tmp))


# ---------------------------------------------------------------------------
# Komut Satırı Arayüzü (CLI)
# ---------------------------------------------------------------------------

def main() -> int:
    load_local_env()
    parser = argparse.ArgumentParser(
        description="Dark Archive 8-10 Dakikalık 16:9 Belgesel ve FFmpeg Üretim Boru Hattı"
    )
    parser.add_argument("--topic", type=str, help="Belgesel konusu (örn. '1954 Ankara Kayıp Arşiv Dosyası')")
    parser.add_argument("--preset", type=str, choices=list(PRODUCTION_PRESETS.keys()), default="full", help="Üretim ölçeği")
    parser.add_argument("--work-dir", type=Path, default=Path("./dark_archive_build"), help="Çalışma ve çıktı klasörü")
    parser.add_argument("--schema", type=Path, default=DEFAULT_SCHEMA_PATH, help="JSON şema dosyası yolu")
    parser.add_argument("--bgm", type=Path, default=None, help="Arka plan ambiyans MP3 dosyası")
    parser.add_argument("--sfx-dir", type=Path, default=Path("./assets/sfx"), help="SFX WAV klasörü")
    parser.add_argument("--no-nvenc", action="store_true", help="NVENC yerine CPU libx264 zorla")
    parser.add_argument("--self-test", action="store_true", help="FFmpeg kurgu zincirini yerel sentetik verilerle doğrula")
    args = parser.parse_args()

    if args.self_test:
        run_local_ffmpeg_selftest()
        return 0

    if not args.topic:
        parser.error("Üretim başlatmak için --topic belirtin veya test için --self-test kullanın.")

    try:
        from audio_assets import ensure_default_audio_pack
        ensure_default_audio_pack(Path(__file__).parent)
    except Exception as exc:
        logger.warning("Varsayılan ses paketi hazırlanamadı: %s", exc)

    default_bgm = Path(__file__).parent / "assets" / "dark_drone.mp3"
    bgm_to_use = args.bgm if args.bgm else (default_bgm if default_bgm.exists() else None)

    schema_bundle = json.loads(args.schema.read_text(encoding="utf-8"))
    args.work_dir.mkdir(parents=True, exist_ok=True)
    assets_dir = args.work_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    generator = DarkArchiveScriptGenerator(schema_bundle=schema_bundle)
    episode_payload = generator.generate_full_episode_script(args.topic, preset_mode=args.preset)

    script_json_path = args.work_dir / "episode_script_payload.json"
    script_json_path.write_text(json.dumps(episode_payload, ensure_ascii=False, indent=2), encoding="utf-8")

    prepare_episode_assets(episode_payload, assets_dir=assets_dir)
    script_json_path.write_text(json.dumps(episode_payload, ensure_ascii=False, indent=2), encoding="utf-8")

    cfg = RenderConfig(
        work_dir=args.work_dir,
        schema_path=args.schema,
        bgm_path=bgm_to_use,
        sfx_dir=args.sfx_dir if args.sfx_dir.exists() else None,
        prefer_nvenc=not args.no_nvenc,
    )
    assembler = DarkArchiveFFmpegAssembler(cfg)
    manifest = assembler.build_full_documentary(episode_payload)
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
