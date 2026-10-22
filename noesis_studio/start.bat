@echo off
setlocal
rem Noesis Studio: double-click to open the review page with all your videos.
rem   start.bat                  the projects page
rem   start.bat ep04_gold        straight into one project
cd /d "%~dp0"
title Noesis Studio

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org
  echo then double-click start.bat again.
  pause
  exit /b 1
)

rem Install on the first run, and again whenever package-lock.json changes (after a git pull).
fc /b package-lock.json node_modules\.noesis-installed >nul 2>nul
if errorlevel 1 (
  echo Installing Noesis Studio. The first time takes a few minutes.
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo The install failed. The error is above.
    pause
    exit /b 1
  )
  copy /y package-lock.json node_modules\.noesis-installed >nul
)

echo Starting Noesis Studio. The page opens in your browser; keep this window open while you work.
call npm run review -- --open %*
echo.
echo Noesis Studio has stopped.
pause
