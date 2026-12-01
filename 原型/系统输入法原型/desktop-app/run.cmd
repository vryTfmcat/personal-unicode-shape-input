@echo off
setlocal
call "%~dp0build.cmd" "%~1"
if errorlevel 1 exit /b %errorlevel%
set "cfg=%~1"
if not defined cfg set "cfg=Release"
start "" "%~dp0bin\%cfg%\net9.0-windows\UnicodeImeOverlay.exe"
