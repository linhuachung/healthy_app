@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Chua cai Node.js. Tai tai https://nodejs.org & pause & exit /b 1)
call npm install --no-audit --no-fund
if errorlevel 1 (pause & exit /b 1)
call npx expo whoami >nul 2>nul || call npx expo login
call npx expo start
pause
