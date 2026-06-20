@echo off
echo Stopping DocuBuddy processes...

taskkill /F /IM DocuBuddy.Api.exe >nul 2>&1

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5086" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo Done. You can now run: dotnet run
