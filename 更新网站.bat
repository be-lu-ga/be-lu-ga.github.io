@echo off
chcp 65001 >nul
title 更新个人知识库网站
cd /d "%~dp0"

set "PSCMD=powershell.exe"
where pwsh >nul 2>&1 && set "PSCMD=pwsh.exe"

%PSCMD% -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-site.ps1" %*
set "RC=%ERRORLEVEL%"

echo.
if "%RC%"=="0" (echo   全部完成。) else (echo   出错了，退出码 %RC%。)
echo.
pause
exit /b %RC%
