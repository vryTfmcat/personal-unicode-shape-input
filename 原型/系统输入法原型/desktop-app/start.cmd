@echo off
setlocal
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -File "%~dp0restart-overlay.ps1"
if errorlevel 1 (
  echo.
  pause
  exit /b 1
)
exit /b 0
