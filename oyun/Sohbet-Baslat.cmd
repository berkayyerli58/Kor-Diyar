@echo off
setlocal
cd /d "%~dp0"
title Kor Diyar - Sohbet
where node >nul 2>nul
if errorlevel 1 (
 echo Bu bilgisayarda Node.js 22 veya ustu gerekiyor.
 echo https://nodejs.org/
 pause
 exit /b 1
)
echo Ayni agdaki oyunculara 192.168 veya 10 ile baslayan daveti ver.
echo Oyunda Enter - Oda - Katil. Bu pencereyi acik tut.
node sohbet.js
if errorlevel 1 pause
