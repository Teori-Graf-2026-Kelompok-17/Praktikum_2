@echo off
setlocal
cd /d "%~dp0"

echo Starting Knight's Tour from:
echo %CD%
echo.

where py >nul 2>nul
if not errorlevel 1 (
    py -3 "%~dp0start_server.py"
    goto :end
)

where python >nul 2>nul
if not errorlevel 1 (
    python "%~dp0start_server.py"
    goto :end
)

echo Python tidak ditemukan.
echo Instal Python, atau jalankan folder ini melalui VS Code Live Server.
pause

:end
endlocal
