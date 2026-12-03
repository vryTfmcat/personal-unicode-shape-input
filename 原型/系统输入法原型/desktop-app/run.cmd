@echo off
setlocal
rem 先结束旧进程，避免文件被占用导致编译失败或单实例撞锁
taskkill /F /IM UnicodeImeOverlay.exe >nul 2>&1
call "%~dp0build.cmd" "%~1"
if errorlevel 1 exit /b %errorlevel%
set "cfg=%~1"
if not defined cfg set "cfg=Release"
start "" "%~dp0bin\%cfg%\net9.0-windows\UnicodeImeOverlay.exe"
