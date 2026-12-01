@echo off
setlocal
cd /d "%~dp0"
title ASLSK Adaptive Rule Tutor ^& Hex Simulator

echo ============================================================
echo   ASLSK #3 Adaptive Rule Tutor ^& Hex Simulator
echo ============================================================
echo.

powershell -NoProfile -Command "try { $c = New-Object System.Net.Sockets.TcpClient('127.0.0.1', 5173); $c.Close(); exit 0 } catch { exit 1 }"
if %errorlevel%==0 (
  echo Local server is already running at http://127.0.0.1:5173/
  start "" "http://127.0.0.1:5173/"
  exit /b 0
)

if not exist "node_modules" (
  echo Installing dependencies for first launch...
  call npm install
  if errorlevel 1 (
    echo.
    echo Failed to install dependencies.
    pause
    exit /b 1
  )
)

echo Starting local server and opening your browser...
echo Keep this window open while using the app. Press Ctrl+C to stop.
echo.
call npm run dev -- --host 127.0.0.1 --port 5173 --open
if errorlevel 1 (
  echo.
  echo Server exited with an error.
  pause
)
