@echo off
cd /d "%~dp0"
set "GH_EXE=gh"
where gh >nul 2>&1
if not errorlevel 1 goto login
if exist "%ProgramFiles%\GitHub CLI\gh.exe" (
  set "GH_EXE=%ProgramFiles%\GitHub CLI\gh.exe"
  goto login
)
echo GitHub CLI gerekiyor. Resmi uygulama bir kez kurulacak.
where winget >nul 2>&1
if errorlevel 1 goto manual
winget install --id GitHub.cli -e --source winget
if exist "%ProgramFiles%\GitHub CLI\gh.exe" (
  set "GH_EXE=%ProgramFiles%\GitHub CLI\gh.exe"
  goto login
)
where gh >nul 2>&1
if errorlevel 1 goto manual
:login
"%GH_EXE%" auth status --hostname github.com >nul 2>&1
if not errorlevel 1 goto start
echo Tarayicida GitHub hesabiniza bir kez giris yapin.
"%GH_EXE%" auth login --hostname github.com --web --git-protocol https
if errorlevel 1 goto fail
:start
call "%~dp0OYUNU_BASLAT.bat"
exit /b
:manual
echo GitHub CLI resmi adresinden kurulmalidir: https://cli.github.com/
start "" "https://cli.github.com/"
echo Kurulumdan sonra bu dosyayi tekrar acin.
pause
exit /b 1
:fail
echo Giris tamamlanamadi. Yeniden deneyin.
pause
exit /b 1
