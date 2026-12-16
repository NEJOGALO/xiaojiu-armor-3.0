@echo off
chcp 936 >nul 2>&1
title 创建桌面快捷方式
cd /d "%~dp0"
if not exist "启动小玖破甲.bat" (
    echo [错误] 未找到 启动小玖破甲.bat，请确认本脚本与应用在同一目录。
    pause
    exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $lnk = $ws.CreateShortcut([IO.Path]::Combine([Environment]::GetFolderPath('Desktop'), '小玖破甲 3.0.lnk')); $lnk.TargetPath = Join-Path (Get-Location) '启动小玖破甲.bat'; $lnk.WorkingDirectory = (Get-Location).Path; $lnk.IconLocation = Join-Path (Get-Location) 'DeepSeek Harness.exe,0'; $lnk.Save()"
if %errorlevel%==0 (
    echo [OK] 已在桌面创建快捷方式。
) else (
    echo [!] 创建失败，可手动右键 启动小玖破甲.bat -^> 发送到 -^> 桌面快捷方式。
)
%SystemRoot%\System32\timeout.exe /t 3 >nul 2>&1
