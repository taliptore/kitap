#!/usr/bin/env python3
"""
Dark Archive — Prosedürel Arşiv Ses Efektleri (SFX) ve Karanlık Ambiyans (BGM) Üreticisi
========================================================================================
Harici telifli ses dosyalarına ihtiyaç duymadan, belgesel kurgu motorunun kullandığı
karanlık ambiyans müziğini (`dark_drone.mp3`) ve 6 adet arşiv ses efektini (`assets/sfx/*.wav`)
48kHz stereo stüdyo kalitesinde sentezler.
"""

from __future__ import annotations

import math
import os
import random
import shutil
import struct
import subprocess
import wave
from pathlib import Path
from typing import Callable, Dict, List, Tuple

SAMPLE_RATE = 48000


def _ensure_ffmpeg_path() -> None:
    if shutil.which("ffmpeg"):
        return
    local_app = os.environ.get("LOCALAPPDATA", "")
    if local_app:
        links = Path(local_app) / "Microsoft" / "WinGet" / "Links"
        if (links / "ffmpeg.exe").exists():
            os.environ["PATH"] = f"{links}{os.pathsep}{os.environ.get('PATH', '')}"
            return
        pkgs = Path(local_app) / "Microsoft" / "WinGet" / "Packages"
        if pkgs.exists():
            for pkg in pkgs.glob("Gyan.FFmpeg*"):
                for b in pkg.glob("ffmpeg-*/bin"):
                    if (b / "ffmpeg.exe").exists():
                        os.environ["PATH"] = f"{b}{os.pathsep}{os.environ.get('PATH', '')}"
                        return


_ensure_ffmpeg_path()


def _clamp_i16(val: float) -> int:
    return max(-32767, min(32767, int(val * 32767.0)))


def _write_stereo_wav(path: Path, left: List[float], right: List[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    frames = bytearray()
    pack = struct.Struct("<hh").pack
    for l_val, r_val in zip(left, right):
        frames.extend(pack(_clamp_i16(l_val), _clamp_i16(r_val)))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(frames))


def _one_pole_lowpass(samples: List[float], cutoff_hz: float) -> List[float]:
    rc = 1.0 / (2.0 * math.pi * max(10.0, cutoff_hz))
    dt = 1.0 / SAMPLE_RATE
    alpha = dt / (rc + dt)
    out: List[float] = []
    prev = 0.0
    for s in samples:
        prev = prev + alpha * (s - prev)
        out.append(prev)
    return out


def _one_pole_highpass(samples: List[float], cutoff_hz: float) -> List[float]:
    lp = _one_pole_lowpass(samples, cutoff_hz)
    return [s - l for s, l in zip(samples, lp)]


def generate_sfx_paper_dossier_slide(path: Path) -> None:
    rng = random.Random(195401)
    n = int(0.68 * SAMPLE_RATE)
    raw_l = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    raw_r = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    bp_l = _one_pole_lowpass(_one_pole_highpass(raw_l, 900.0), 4200.0)
    bp_r = _one_pole_lowpass(_one_pole_highpass(raw_r, 950.0), 4000.0)
    left, right = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * (i / n)) ** 1.4
        grain = 0.72 + 0.28 * math.sin(2.0 * math.pi * 19.0 * t)
        amp = 0.42 * env * grain
        left.append(bp_l[i] * amp)
        right.append(bp_r[i] * amp * 0.94)
    _write_stereo_wav(path, left, right)


def generate_sfx_typewriter_stamp(path: Path) -> None:
    rng = random.Random(195402)
    n = int(0.45 * SAMPLE_RATE)
    left, right = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        # Ana metal vuruş + ikincil mekanik geri sekme (t = 0.085s)
        hit1 = math.exp(-t * 68.0) * (
            0.65 * math.sin(2.0 * math.pi * 1420.0 * t)
            + 0.45 * math.sin(2.0 * math.pi * 2780.0 * t)
            + 0.55 * rng.uniform(-1.0, 1.0)
        )
        t2 = max(0.0, t - 0.085)
        hit2 = (1.0 if t >= 0.085 else 0.0) * math.exp(-t2 * 90.0) * (
            0.35 * math.sin(2.0 * math.pi * 1950.0 * t2)
            + 0.30 * rng.uniform(-1.0, 1.0)
        )
        thud = math.exp(-t * 28.0) * 0.38 * math.sin(2.0 * math.pi * 135.0 * t)
        s = 0.55 * (hit1 + hit2 + thud)
        left.append(s)
        right.append(s * 0.96)
    _write_stereo_wav(path, left, right)


def generate_sfx_reel_projector_click(path: Path) -> None:
    rng = random.Random(195403)
    n = int(0.82 * SAMPLE_RATE)
    click_times = [0.04, 0.16, 0.29, 0.41, 0.54, 0.67]
    left, right = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        motor = 0.05 * math.sin(2.0 * math.pi * 96.0 * t) + 0.025 * math.sin(2.0 * math.pi * 192.0 * t)
        clicks = 0.0
        for ct in click_times:
            if t >= ct:
                dt = t - ct
                clicks += math.exp(-dt * 140.0) * (
                    0.45 * math.sin(2.0 * math.pi * 1650.0 * dt) + 0.40 * rng.uniform(-1.0, 1.0)
                )
        fade = min(1.0, t / 0.04) * min(1.0, (0.82 - t) / 0.08)
        s = (motor + clicks) * fade * 0.62
        left.append(s)
        right.append(s * 0.95)
    _write_stereo_wav(path, left, right)


def generate_sfx_deep_sub_boom(path: Path) -> None:
    rng = random.Random(195404)
    n = int(1.45 * SAMPLE_RATE)
    noise = _one_pole_lowpass([rng.uniform(-1.0, 1.0) for _ in range(n)], 180.0)
    left, right = [], []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 34.0 + 58.0 * math.exp(-t * 5.5)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        env = min(1.0, t / 0.018) * math.exp(-t * 2.45)
        sub = math.tanh(1.45 * math.sin(phase) + 0.35 * math.sin(phase * 2.0))
        tex = noise[i] * math.exp(-t * 4.2) * 0.35
        left.append((sub * env * 0.68) + tex)
        right.append((sub * env * 0.68) - tex * 0.5)
    _write_stereo_wav(path, left, right)


def generate_sfx_radio_static_burst(path: Path) -> None:
    rng = random.Random(195405)
    n = int(0.75 * SAMPLE_RATE)
    raw = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    band = _one_pole_lowpass(_one_pole_highpass(raw, 550.0), 3100.0)
    left, right = [], []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        sweep_freq = 780.0 + 620.0 * math.sin(2.0 * math.pi * 2.3 * t)
        phase += 2.0 * math.pi * sweep_freq / SAMPLE_RATE
        gate = 0.65 + 0.35 * math.sin(2.0 * math.pi * 13.0 * t)
        env = min(1.0, t / 0.04) * min(1.0, (0.75 - t) / 0.12)
        carrier = 0.14 * math.sin(phase)
        s = (band[i] * 0.45 * gate + carrier) * env
        left.append(s)
        right.append(s * 0.92)
    _write_stereo_wav(path, left, right)


def generate_sfx_camera_shutter_vintage(path: Path) -> None:
    rng = random.Random(195406)
    n = int(0.42 * SAMPLE_RATE)
    left, right = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        slap = math.exp(-t * 95.0) * (
            0.55 * math.sin(2.0 * math.pi * 980.0 * t) + 0.55 * rng.uniform(-1.0, 1.0)
        )
        t_curtain = max(0.0, t - 0.055)
        curtain = (1.0 if t >= 0.055 else 0.0) * math.exp(-t_curtain * 115.0) * (
            0.48 * math.sin(2.0 * math.pi * 2350.0 * t_curtain) + 0.42 * rng.uniform(-1.0, 1.0)
        )
        s = 0.58 * (slap + curtain)
        left.append(s)
        right.append(s)
    _write_stereo_wav(path, left, right)


def generate_dark_drone_bgm(mp3_path: Path, duration_sec: int = 32) -> Path:
    """
    Kesintisiz döngüye (seamless loop) uygun Re minör (D minor) karanlık arşiv ambiyans müziği üretir.
    Tam periyotlu osilatörler kullandığı için -stream_loop -1 geçişlerinde çıtlama yapmaz.
    """
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    wav_tmp = mp3_path.with_suffix(".tmp.wav")
    n = duration_sec * SAMPLE_RATE

    rng = random.Random(195499)
    tape_l = _one_pole_lowpass([rng.uniform(-1.0, 1.0) for _ in range(n)], 260.0)
    tape_r = _one_pole_lowpass([rng.uniform(-1.0, 1.0) for _ in range(n)], 250.0)

    # Döngü süresine tam bölünen frekanslar (sıfır faz atlaması)
    f_sub = round(36.71 * duration_sec) / duration_sec       # D1
    f_fifth = round(55.00 * duration_sec) / duration_sec     # A1
    f_root = round(73.42 * duration_sec) / duration_sec      # D2
    f_detune = round(73.68 * duration_sec) / duration_sec    # Detuned D2
    f_minor = round(87.31 * duration_sec) / duration_sec     # F2
    f_high = round(146.83 * duration_sec) / duration_sec     # D3 hayalet armonik
    lfo_1 = 1.0 / duration_sec
    lfo_2 = 2.0 / duration_sec
    lfo_3 = 3.0 / duration_sec

    left: List[float] = []
    right: List[float] = []
    two_pi = 2.0 * math.pi

    for i in range(n):
        t = i / SAMPLE_RATE
        breath_1 = 0.55 + 0.45 * math.sin(two_pi * lfo_1 * t)
        breath_2 = 0.50 + 0.50 * math.cos(two_pi * lfo_2 * t)
        breath_3 = 0.40 + 0.60 * math.sin(two_pi * lfo_3 * t + 1.1)

        sub = 0.30 * math.sin(two_pi * f_sub * t)
        fifth = 0.20 * math.sin(two_pi * f_fifth * t) * breath_1
        pad_l = 0.18 * math.sin(two_pi * f_root * t) + 0.12 * math.sin(two_pi * f_detune * t + 0.4)
        pad_r = 0.18 * math.sin(two_pi * f_detune * t) + 0.12 * math.sin(two_pi * f_root * t + 0.9)
        minor_swell = 0.11 * math.sin(two_pi * f_minor * t) * breath_2
        ghost = 0.05 * math.sin(two_pi * f_high * t) * breath_3

        # Baş ve sonda yumuşak 0.05sn mikro zarf + kaset dokusu
        l_val = math.tanh((sub + fifth + pad_l + minor_swell + ghost + tape_l[i] * 0.08) * 0.85)
        r_val = math.tanh((sub + fifth + pad_r + minor_swell * 0.9 + ghost * 1.1 + tape_r[i] * 0.08) * 0.85)
        left.append(l_val * 0.62)
        right.append(r_val * 0.62)

    _write_stereo_wav(wav_tmp, left, right)

    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(wav_tmp),
        "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SAMPLE_RATE),
        str(mp3_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        # libmp3lame yoksa WAV yedeğini koru veya AAC/MP4'e sar
        wav_fallback = mp3_path.with_suffix(".wav")
        wav_tmp.replace(wav_fallback)
        return wav_fallback
    wav_tmp.unlink(missing_ok=True)
    return mp3_path


def ensure_default_audio_pack(base_dir: Path, force: bool = False) -> Dict[str, str]:
    """Varsayılan BGM ve 6 adet SFX dosyasını kontrol eder, eksik olanları sentezler."""
    assets_dir = base_dir / "assets"
    sfx_dir = assets_dir / "sfx"
    sfx_dir.mkdir(parents=True, exist_ok=True)

    sfx_generators: List[Tuple[str, Callable[[Path], None]]] = [
        ("paper_dossier_slide", generate_sfx_paper_dossier_slide),
        ("typewriter_stamp", generate_sfx_typewriter_stamp),
        ("reel_projector_click", generate_sfx_reel_projector_click),
        ("deep_sub_boom", generate_sfx_deep_sub_boom),
        ("radio_static_burst", generate_sfx_radio_static_burst),
        ("camera_shutter_vintage", generate_sfx_camera_shutter_vintage),
    ]

    generated: Dict[str, str] = {}
    for name, fn in sfx_generators:
        target = sfx_dir / f"{name}.wav"
        if force or not target.exists():
            fn(target)
        generated[name] = str(target)

    bgm_target = assets_dir / "dark_drone.mp3"
    if force or not bgm_target.exists():
        actual_bgm = generate_dark_drone_bgm(bgm_target)
        generated["bgm"] = str(actual_bgm)
    else:
        generated["bgm"] = str(bgm_target)

    return generated


if __name__ == "__main__":
    pack = ensure_default_audio_pack(Path(__file__).parent, force=True)
    for k, v in pack.items():
        print(f"[OK] {k}: {v}")
