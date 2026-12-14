@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 18+ & pause & exit /b 1)
if not exist node_modules\express\package.json (
 call npm ci --ignore-scripts
 if errorlevel 1 (pause & exit /b 1)
)
node check.cjs
if errorlevel 1 (pause & exit /b 1)
start "" /b cmd /c "timeout /t 2 >nul & start http://127.0.0.1:3090/"
node server.cjs
pause
