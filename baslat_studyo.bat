@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "PATH=%LOCALAPPDATA%\Programs\Python\Python312;%LOCALAPPDATA%\Programs\Python\Python312\Scripts;%PATH%"
for /d %%G in ("%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*") do (
    for /d %%B in ("%%G\ffmpeg-*\bin") do set "PATH=%%B;%PATH%"
)

echo ================================================================
echo   DARK ARCHIVE // Belgesel Uretim Studyosu Baslatiliyor...
echo   Tarayicinizda acilacak adres: http://127.0.0.1:8080
echo ================================================================

start "" "http://127.0.0.1:8080"
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" studio_server.py
) else (
    python studio_server.py
)
pause
