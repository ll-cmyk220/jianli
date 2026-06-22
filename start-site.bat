@echo off
cd /d "%~dp0"
if exist "D:\node\node.exe" (
  start "Career site server" cmd /k ""D:\node\node.exe" server.js"
) else (
  start "Career site server" cmd /k "node server.js"
)
timeout /t 2 >nul
start "" "http://127.0.0.1:4173"
