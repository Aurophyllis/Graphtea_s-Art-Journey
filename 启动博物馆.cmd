@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js 20 or newer is required. https://nodejs.org/
  pause
  exit /b 1
)
node scripts\serve.mjs --open
if errorlevel 1 pause
