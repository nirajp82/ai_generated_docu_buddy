@echo off
echo Stopping any existing DocuBuddy API instance...
taskkill /F /IM DocuBuddy.Api.exe >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5086" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo Starting DocuBuddy API on http://localhost:5086 ...
start "DocuBuddy API" cmd /k "cd /d %~dp0src\DocuBuddy.Api && dotnet run"

timeout /t 3 /nobreak >nul

echo Starting DocuBuddy Web on http://localhost:5173 ...
start "DocuBuddy Web" cmd /k "cd /d %~dp0web && npm run dev"

echo.
echo DocuBuddy is starting up!
echo   Web:  http://localhost:5173
echo   API:  http://localhost:5086
echo.
echo Configure your OpenRouter API key in Settings.
echo To stop the API before rebuilding, run stop.bat
