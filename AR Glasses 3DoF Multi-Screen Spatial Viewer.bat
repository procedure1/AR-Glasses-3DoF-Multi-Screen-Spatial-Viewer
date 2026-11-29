@echo off
setlocal EnableExtensions DisableDelayedExpansion
title AR Glasses 3DoF Multi-Screen Spatial Viewer

rem Works from the Spidgets root or its webroot folder.
set "SPIDGETS_ROOT=%~dp0"
if exist "%SPIDGETS_ROOT%bin\ar-server.exe" goto root_found
if exist "%SPIDGETS_ROOT%..\bin\ar-server.exe" (
    for %%I in ("%SPIDGETS_ROOT%..") do set "SPIDGETS_ROOT=%%~fI\"
    goto root_found
)
set "REASON=Cannot find bin\ar-server.exe. Put the launcher beside bin and webroot."
echo Put this BAT file in the main Spidgets folder or its webroot folder.
goto failed

:root_found
set "ROKID_URL=http://localhost:8000/control.html"
set "ROKID_HOTKEYS=%SPIDGETS_ROOT%webroot\hotkeys.ps1"
if not exist "%SPIDGETS_ROOT%webroot\control.html" (
    set "REASON=Missing webroot\control.html. Check the extraction folder."
    goto failed
)
if not exist "%ROKID_HOTKEYS%" (
    set "REASON=Missing webroot\hotkeys.ps1. Check the extraction folder."
    goto failed
)
cd /d "%SPIDGETS_ROOT%"
if errorlevel 1 (
    set "REASON=Cannot enter the Spidgets folder."
    goto failed
)

echo Checking local server...
powershell.exe -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing -Uri $env:ROKID_URL -TimeoutSec 2; if($r.StatusCode -eq 200){exit 0} } catch {}; exit 1"
if not errorlevel 1 goto server_ready

rem An existing server might still be calibrating; do not launch a duplicate.
tasklist /FI "IMAGENAME eq ar-server.exe" /NH | find /I "ar-server.exe" >nul
if not errorlevel 1 goto wait_server

echo Starting Spidgets server...
start "Rokid Spidgets Server" /D "%SPIDGETS_ROOT%." "%SPIDGETS_ROOT%bin\ar-server.exe"

:wait_server
echo Waiting for server. Keep glasses still if calibration is running.
powershell.exe -NoProfile -Command "$until=(Get-Date).AddSeconds(120); do { try { $r=Invoke-WebRequest -UseBasicParsing -Uri $env:ROKID_URL -TimeoutSec 2; if($r.StatusCode -eq 200){exit 0} } catch {}; Start-Sleep -Seconds 1 } while ((Get-Date) -lt $until); exit 1"
if errorlevel 1 (
    set "REASON=Server did not return HTTP 200 for http://localhost:8000/control.html. Check the server console."
    goto failed
)

:server_ready
rem Skip the hotkey helper if already running from this installation.
powershell.exe -NoProfile -Command "try { $p=Get-CimInstance Win32_Process -Filter 'Name = ''powershell.exe'''; foreach($proc in $p){if($proc.ProcessId -ne $PID -and $proc.CommandLine -and $proc.CommandLine.IndexOf($env:ROKID_HOTKEYS,[StringComparison]::OrdinalIgnoreCase) -ge 0){exit 0}} } catch {}; exit 1"
if not errorlevel 1 goto open_browser
echo Starting global shortcuts...
start "Rokid Global Hotkeys" /D "%SPIDGETS_ROOT%webroot" powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%ROKID_HOTKEYS%"

:open_browser
echo Opening desktop controls...
start "" "%ROKID_URL%"
if errorlevel 1 (
    echo Open %ROKID_URL% manually in Chrome or Edge.
    rem Browser launch failed; server and helper may still be running.
)
exit /b 0

:failed
echo Startup failed. Check the server and launcher paths.
>"%TEMP%\AR-Glasses-Startup-Error.txt" echo Startup failed.
>>"%TEMP%\AR-Glasses-Startup-Error.txt" echo Reason: %REASON%
>>"%TEMP%\AR-Glasses-Startup-Error.txt" set SPIDGETS_ROOT
start "" notepad.exe "%TEMP%\AR-Glasses-Startup-Error.txt"
exit /b 1
