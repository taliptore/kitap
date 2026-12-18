#!/usr/bin/env python3
"""
Dark Archive — Otomatik Gemini Model Keşfi, Google OAuth 2.0 Girişi ve Otomatik API Anahtarı Yöneticisi
========================================================================================================
1. Otomatik Model Seçimi:
   - Sabit ve kullanımdan kalkmış model isimleri (`gemini-2.5-flash` 404 hatası) yerine `client.models.list()`
     üzerinden hesabın erişebildiği tüm güncel modelleri (`gemini-3.8-flash` vb.) dinamik olarak keşfeder.
2. Google ile Giriş (OAuth 2.0 + PKCE):
   - Resmi Google OAuth 2.0 akışıyla kullanıcıyı Google hesabıyla bağlar.
   - Bağlanan Google hesabının Google Cloud / AI Studio projelerini tarayarak mevcut `AIza...` Gemini API
     anahtarını otomatik çeker; anahtar yoksa `apikeys.googleapis.com` üzerinden yeni bir Gemini API anahtarı
     oluşturur veya doğrudan OAuth kimlik bilgisiyle (`genai.Client(credentials=...)`) çalışır.
3. Google Application Default Credentials (ADC) Desteği:
   - Sistemde `gcloud` veya ADC oturumu varsa tek tıkla otomatik algılar.
"""

from __future__ import annotations

import base64
import hashlib
import json
import logging
import os
import re
import secrets
import time
import urllib.parse
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import requests

logger = logging.getLogger("DarkArchiveAuth")

BASE_DIR = Path(__file__).parent.resolve()
OAUTH_CLIENT_FILE = BASE_DIR / "google_oauth_client.json"
OAUTH_SESSION_FILE = BASE_DIR / ".google_oauth_session.json"
ENV_FILE = BASE_DIR / ".env"

DEFAULT_FALLBACK_MODEL = "gemini-3.8-flash"

GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_ENDPOINT = "https://openidconnect.googleapis.com/v1/userinfo"

GOOGLE_SCOPES = [
    "openid",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "https://www.googleapis.com/auth/cloud-platform",
    "https://www.googleapis.com/auth/generative-language.retriever",
]

# Geçici PKCE state deposu (state -> code_verifier, redirect_uri, created_at)
_PENDING_OAUTH_STATES: Dict[str, Dict[str, Any]] = {}

# Keşfedilen modeller için hafif önbellek
_CACHED_MODELS: List[str] = []
_CACHED_BEST_MODEL: str = DEFAULT_FALLBACK_MODEL


# ---------------------------------------------------------------------------
# Yardımcı .env Okuma / Yazma
# ---------------------------------------------------------------------------

def save_env_var(key_name: str, key_value: str) -> None:
    lines: List[str] = []
    found = False
    if ENV_FILE.exists():
        for raw in ENV_FILE.read_text(encoding="utf-8").splitlines():
            if raw.strip().startswith(f"{key_name}="):
                lines.append(f'{key_name}="{key_value}"')
                found = True
            else:
                lines.append(raw)
    if not found:
        lines.append(f'{key_name}="{key_value}"')
    ENV_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
    os.environ[key_name] = key_value


def remove_env_var(key_name: str) -> None:
    os.environ.pop(key_name, None)
    if not ENV_FILE.exists():
        return
    kept = [
        raw for raw in ENV_FILE.read_text(encoding="utf-8").splitlines()
        if not raw.strip().startswith(f"{key_name}=")
    ]
    ENV_FILE.write_text("\n".join(kept) + ("\n" if kept else ""), encoding="utf-8")


# ---------------------------------------------------------------------------
# Otomatik Gemini Model Keşfi ve Sıralaması
# ---------------------------------------------------------------------------

def _extract_version_tuple(model_id: str) -> Tuple[int, int]:
    m = re.search(r"gemini-(\d+)(?:\.(\d+))?", model_id)
    if not m:
        return (0, 0)
    major = int(m.group(1))
    minor = int(m.group(2) or 0)
    return (major, minor)


def _score_model_for_documentary(model_id: str) -> Tuple[int, int, int, int]:
    """
    Uzun metraj JSON senaryo üretimi için en uygun, hızlı ve güncel modeli puanlar.
    Daha yüksek tuple değeri = daha yüksek öncelik.
    """
    low = model_id.lower()
    major, minor = _extract_version_tuple(low)

    # Özel amaçlı (görsel/ses/embedding) modelleri dışla
    excluded_tokens = ("embedding", "imagen", "veo", "tts", "audio", "aqa", "bisheng", "learnlm", "robotics")
    if any(tok in low for tok in excluded_tokens):
        return (-1, 0, 0, 0)

    # Tam eşleşme önceliği: gemini-3.8-flash veya en yeni kararlı flash modeli
    is_flash = 1 if ("flash" in low and "lite" not in low and "8b" not in low) else 0
    is_stable = 0 if any(x in low for x in ("exp", "preview", "tuning", "001")) else 1
    if low == "gemini-3.8-flash":
        return (100, major, minor, 10)
    if is_flash:
        return (80 + is_stable * 5, major, minor, 5)
    if "pro" in low:
        return (65 + is_stable * 5, major, minor, 4)
    if "flash-lite" in low:
        return (50 + is_stable * 5, major, minor, 3)
    return (20, major, minor, 1)


def discover_gemini_models(client: Any, force_refresh: bool = False) -> Tuple[str, List[str]]:
    """
    Hesabın erişebildiği tüm metin/JSON üretim modellerini listeler ve en güncel modeli seçer.
    """
    global _CACHED_MODELS, _CACHED_BEST_MODEL
    if _CACHED_MODELS and not force_refresh:
        return _CACHED_BEST_MODEL, list(_CACHED_MODELS)

    candidates: List[str] = []
    for m in client.models.list():
        raw_name = getattr(m, "name", "") or ""
        short_name = raw_name.replace("models/", "").strip()
        if not short_name.startswith("gemini-"):
            continue
        actions = getattr(m, "supported_actions", None) or []
        if actions and "generateContent" not in actions:
            continue
        score = _score_model_for_documentary(short_name)
        if score[0] < 0:
            continue
        candidates.append(short_name)

    if not candidates:
        return DEFAULT_FALLBACK_MODEL, [DEFAULT_FALLBACK_MODEL]

    unique_sorted = sorted(set(candidates), key=_score_model_for_documentary, reverse=True)
    best = unique_sorted[0]
    _CACHED_MODELS = unique_sorted[:20]
    _CACHED_BEST_MODEL = best
    logger.info("Otomatik seçilen Gemini modeli: %s (Toplam %d uygun model bulundu)", best, len(unique_sorted))
    return best, list(_CACHED_MODELS)


def extract_suggested_model_from_error(err_text: str) -> Optional[str]:
    """Google 404 hata mesajında önerilen yeni model adını (örn. models/gemini-3.8-flash) yakalar."""
    m = re.search(r"models/(gemini-[a-zA-Z0-9._-]+)", str(err_text or ""))
    if m:
        return m.group(1)
    return None


# ---------------------------------------------------------------------------
# Google OAuth 2.0 Oturum ve İstemci Yapılandırması
# ---------------------------------------------------------------------------

def get_oauth_client_config() -> Optional[Dict[str, str]]:
    """Kayıtlı Google OAuth Client ID ve Secret bilgilerini okur."""
    env_id = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
    env_secret = os.environ.get("GOOGLE_CLIENT_SECRET", "").strip()
    if env_id and env_secret:
        return {"client_id": env_id, "client_secret": env_secret}

    if OAUTH_CLIENT_FILE.exists():
        try:
            data = json.loads(OAUTH_CLIENT_FILE.read_text(encoding="utf-8"))
            block = data.get("web") or data.get("installed") or data
            cid = str(block.get("client_id", "")).strip()
            csec = str(block.get("client_secret", "")).strip()
            if cid:
                return {"client_id": cid, "client_secret": csec}
        except Exception:
            pass
    return None


def save_oauth_client_config(
    client_id: Optional[str] = None,
    client_secret: Optional[str] = None,
    client_json_raw: Optional[str] = None,
) -> Dict[str, str]:
    """Kullanıcının girdiği Client ID/Secret veya Google Cloud JSON dosyasını kaydeder."""
    if client_json_raw and client_json_raw.strip():
        parsed = json.loads(client_json_raw.strip())
        block = parsed.get("web") or parsed.get("installed") or parsed
        cid = str(block.get("client_id", "")).strip()
        csec = str(block.get("client_secret", "")).strip()
    else:
        cid = str(client_id or "").strip()
        csec = str(client_secret or "").strip()

    if not cid or ".apps.googleusercontent.com" not in cid:
        raise ValueError("Geçerli bir Google OAuth Client ID (...apps.googleusercontent.com) girilmelidir.")

    payload = {"client_id": cid, "client_secret": csec}
    OAUTH_CLIENT_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    save_env_var("GOOGLE_CLIENT_ID", cid)
    if csec:
        save_env_var("GOOGLE_CLIENT_SECRET", csec)
    return payload


def load_saved_google_credentials() -> Tuple[Optional[Any], Optional[Dict[str, Any]]]:
    """Kayıtlı Google OAuth oturumunu yükler ve süresi dolmuşsa otomatik yeniler."""
    if not OAUTH_SESSION_FILE.exists():
        return None, None
    try:
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials

        data = json.loads(OAUTH_SESSION_FILE.read_text(encoding="utf-8"))
        creds = Credentials(
            token=data.get("token"),
            refresh_token=data.get("refresh_token"),
            token_uri=data.get("token_uri", GOOGLE_TOKEN_ENDPOINT),
            client_id=data.get("client_id"),
            client_secret=data.get("client_secret"),
            scopes=data.get("scopes", GOOGLE_SCOPES),
        )
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
            data["token"] = creds.token
            OAUTH_SESSION_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        return creds, data.get("user_info", {})
    except Exception as exc:
        logger.warning("Google OAuth oturumu yenilenemedi: %s", exc)
        return None, None


def try_load_adc_credentials() -> Optional[Any]:
    """Sistemde Google Application Default Credentials (ADC / gcloud) varsa yükler."""
    try:
        import google.auth
        from google.auth.transport.requests import Request

        creds, _ = google.auth.default(scopes=GOOGLE_SCOPES)
        if not creds.valid:
            creds.refresh(Request())
        return creds
    except Exception:
        return None


def create_genai_client(api_key: Optional[str] = None) -> Tuple[Any, str]:
    """
    Öncelik sırasına göre resmi `google.genai.Client` nesnesi oluşturur:
    1. Açıkça verilen veya `.env` içindeki `GEMINI_API_KEY`
    2. Google ile Giriş (OAuth 2.0) oturumu
    3. Sistemdeki Google ADC kimlik bilgisi
    Dönüş: (client, auth_mode_label)
    """
    from google import genai

    resolved_key = (api_key or "").strip() or os.environ.get("GEMINI_API_KEY", "").strip()
    if resolved_key:
        return genai.Client(api_key=resolved_key), "api_key"

    oauth_creds, _ = load_saved_google_credentials()
    if oauth_creds:
        return genai.Client(credentials=oauth_creds), "google_oauth"

    adc_creds = try_load_adc_credentials()
    if adc_creds:
        return genai.Client(credentials=adc_creds), "google_adc"

    raise EnvironmentError(
        "Gemini kimlik doğrulaması bulunamadı. Lütfen 'Google ile Giriş Yap / Otomatik Al' "
        "veya 'API Anahtarı' menüsünden bağlantı kurun."
    )


# ---------------------------------------------------------------------------
# Google OAuth 2.0 + PKCE Akışı ve Otomatik API Anahtarı Çekme
# ---------------------------------------------------------------------------

def build_google_authorize_url(redirect_uri: str) -> str:
    cfg = get_oauth_client_config()
    if not cfg:
        raise ValueError("OAUTH_CLIENT_MISSING")

    state = secrets.token_urlsafe(24)
    code_verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(code_verifier.encode("ascii")).digest()
    code_challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")

    _PENDING_OAUTH_STATES[state] = {
        "code_verifier": code_verifier,
        "redirect_uri": redirect_uri,
        "created_at": time.time(),
    }

    params = {
        "client_id": cfg["client_id"],
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": " ".join(GOOGLE_SCOPES),
        "access_type": "offline",
        "prompt": "consent select_account",
        "include_granted_scopes": "true",
        "state": state,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
    }
    return f"{GOOGLE_AUTH_ENDPOINT}?{urllib.parse.urlencode(params)}"


def auto_fetch_or_create_gemini_key(access_token: str) -> Optional[str]:
    """
    Google OAuth erişim belirteci ile kullanıcının aktif Google Cloud / AI Studio projelerini tarar;
    mevcut bir Gemini API anahtarı varsa otomatik alır, yoksa oluşturmayı dener.
    """
    headers = {"Authorization": f"Bearer {access_token}", "Accept": "application/json"}
    try:
        proj_resp = requests.get(
            "https://cloudresourcemanager.googleapis.com/v1/projects",
            params={"filter": "lifecycleState:ACTIVE", "pageSize": 15},
            headers=headers,
            timeout=15,
        )
        if not proj_resp.ok:
            return None
        projects = proj_resp.json().get("projects", [])
    except Exception:
        return None

    # Gemini / Generative Language projelerine öncelik ver
    projects.sort(
        key=lambda p: (
            1 if "gen-lang" in p.get("projectId", "").lower() or "gemini" in p.get("name", "").lower() else 0
        ),
        reverse=True,
    )

    # 1. Mevcut anahtarları tara
    for proj in projects:
        pid = proj.get("projectId")
        if not pid:
            continue
        try:
            keys_resp = requests.get(
                f"https://apikeys.googleapis.com/v2/projects/{pid}/locations/global/keys",
                headers=headers,
                timeout=12,
            )
            if not keys_resp.ok:
                continue
            for key_obj in keys_resp.json().get("keys", []):
                restrictions = key_obj.get("restrictions", {})
                api_targets = restrictions.get("apiTargets", [])
                if api_targets:
                    services = [t.get("service", "") for t in api_targets]
                    if "generativelanguage.googleapis.com" not in services:
                        continue
                key_name = key_obj.get("name")
                if not key_name:
                    continue
                ks_resp = requests.get(
                    f"https://apikeys.googleapis.com/v2/{key_name}/keyString",
                    headers=headers,
                    timeout=10,
                )
                if ks_resp.ok:
                    key_str = ks_resp.json().get("keyString", "").strip()
                    if key_str.startswith("AIza"):
                        return key_str
        except Exception:
            continue

    # 2. Mevcut anahtar bulunamadıysa ilk uygun projede otomatik anahtar üretmeyi dene
    for proj in projects[:3]:
        pid = proj.get("projectId")
        if not pid:
            continue
        try:
            # Generative Language servisini etkinleştirmeyi dene
            requests.post(
                f"https://serviceusage.googleapis.com/v1/projects/{pid}/services/generativelanguage.googleapis.com:enable",
                headers=headers,
                timeout=12,
            )
            create_resp = requests.post(
                f"https://apikeys.googleapis.com/v2/projects/{pid}/locations/global/keys",
                headers=headers,
                json={
                    "displayName": "Dark Archive Studio Auto Key",
                    "restrictions": {
                        "apiTargets": [{"service": "generativelanguage.googleapis.com"}]
                    },
                },
                timeout=15,
            )
            if not create_resp.ok:
                continue
            op = create_resp.json()
            op_name = op.get("name", "")
            for _ in range(8):
                if op.get("done"):
                    break
                time.sleep(1.2)
                poll = requests.get(f"https://apikeys.googleapis.com/v2/{op_name}", headers=headers, timeout=10)
                if poll.ok:
                    op = poll.json()
            created_name = op.get("response", {}).get("name")
            if created_name:
                ks_resp = requests.get(
                    f"https://apikeys.googleapis.com/v2/{created_name}/keyString",
                    headers=headers,
                    timeout=10,
                )
                if ks_resp.ok:
                    key_str = ks_resp.json().get("keyString", "").strip()
                    if key_str.startswith("AIza"):
                        return key_str
        except Exception:
            continue

    return None


def complete_google_oauth_callback(code: str, state: str, redirect_uri: str) -> Dict[str, Any]:
    cfg = get_oauth_client_config()
    if not cfg:
        raise ValueError("Google OAuth istemci yapılandırması bulunamadı.")

    pending = _PENDING_OAUTH_STATES.pop(state, None)
    if not pending:
        raise ValueError("Oturum doğrulama durumu (state) geçersiz veya süresi dolmuş. Lütfen tekrar deneyin.")

    token_data: Dict[str, str] = {
        "client_id": cfg["client_id"],
        "code": code,
        "code_verifier": pending["code_verifier"],
        "grant_type": "authorization_code",
        "redirect_uri": pending["redirect_uri"] or redirect_uri,
    }
    if cfg.get("client_secret"):
        token_data["client_secret"] = cfg["client_secret"]

    tok_resp = requests.post(GOOGLE_TOKEN_ENDPOINT, data=token_data, timeout=20)
    if not tok_resp.ok:
        raise RuntimeError(f"Google OAuth token alınamadı: {tok_resp.text}")
    tok_json = tok_resp.json()
    access_token = tok_json["access_token"]

    user_info: Dict[str, Any] = {}
    try:
        u_resp = requests.get(
            GOOGLE_USERINFO_ENDPOINT,
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=10,
        )
        if u_resp.ok:
            user_info = u_resp.json()
    except Exception:
        pass

    session_payload = {
        "token": access_token,
        "refresh_token": tok_json.get("refresh_token"),
        "token_uri": GOOGLE_TOKEN_ENDPOINT,
        "client_id": cfg["client_id"],
        "client_secret": cfg.get("client_secret", ""),
        "scopes": GOOGLE_SCOPES,
        "user_info": {
            "email": user_info.get("email", ""),
            "name": user_info.get("name", ""),
            "picture": user_info.get("picture", ""),
        },
        "saved_at": int(time.time()),
    }
    OAUTH_SESSION_FILE.write_text(json.dumps(session_payload, ensure_ascii=False, indent=2), encoding="utf-8")

    # Otomatik Gemini API anahtarı çekmeyi veya oluşturmayı dene
    auto_key = auto_fetch_or_create_gemini_key(access_token)
    if auto_key:
        save_env_var("GEMINI_API_KEY", auto_key)

    client, auth_mode = create_genai_client(api_key=auto_key)
    best_model, models = discover_gemini_models(client, force_refresh=True)
    save_env_var("GEMINI_MODEL", best_model)

    return {
        "ok": True,
        "auth_mode": auth_mode,
        "auto_key_provisioned": bool(auto_key),
        "user": session_payload["user_info"],
        "best_model": best_model,
        "available_models": models,
    }


def logout_google_auth(clear_api_key: bool = False) -> None:
    OAUTH_SESSION_FILE.unlink(missing_ok=True)
    if clear_api_key:
        remove_env_var("GEMINI_API_KEY")
