@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
  py -3 "%~dp0baslat.py"
) else (
  python "%~dp0baslat.py"
)
if errorlevel 1 pause
