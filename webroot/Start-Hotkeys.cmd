@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0hotkeys.ps1"
exit /b %errorlevel%
