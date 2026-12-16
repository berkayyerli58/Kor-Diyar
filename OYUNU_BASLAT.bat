@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
set PYTHONUTF8=1
set PYTHONIOENCODING=utf-8
where py >nul 2>&1
if not errorlevel 1 (
  py -3 "%~dp0baslat.py"
) else (
  python "%~dp0baslat.py"
)
if errorlevel 1 (
  echo.
  echo Baslatma tamamlanamadi. GUNCELLEME_RAPORU.txt dosyasini kontrol edin.
  pause
)
