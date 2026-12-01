@echo off
setlocal
set "cfg=%~1"
if not defined cfg set "cfg=Release"
if /i not "%cfg%"=="Release" if /i not "%cfg%"=="Debug" (
  echo Usage: build.cmd [Release^|Debug]
  exit /b 2
)
dotnet build "%~dp0UnicodeImeOverlay.csproj" -c "%cfg%"
exit /b %errorlevel%
