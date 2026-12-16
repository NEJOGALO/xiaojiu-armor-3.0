@echo off
chcp 936 >nul 2>&1
title DeepSeek Harness
cd /d "%~dp0"
if not exist "DeepSeek Harness.exe" (
    echo [错误] 未找到 DeepSeek Harness.exe，请确认文件完整。
    pause
    exit /b 1
)
start "" "DeepSeek Harness.exe"
