@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
rem XiaoJiu Armor 3.0 launcher (pre-injected; no re-inject needed)
set "HERE=%~dp0"
set "ROOT=%~dp0.."
set "DSHEXE="
if exist "%HERE%DeepSeek Harness.exe" set "DSHEXE=%HERE%DeepSeek Harness.exe"
if exist "%HERE%DSH\DeepSeek Harness.exe" set "DSHEXE=%HERE%DSH\DeepSeek Harness.exe"
if exist "%ROOT%\DeepSeek Harness.exe" set "DSHEXE=%ROOT%\DeepSeek Harness.exe"
if exist "%ROOT%\DSH\DeepSeek Harness.exe" set "DSHEXE=%ROOT%\DSH\DeepSeek Harness.exe"
if not defined DSHEXE (
  echo [X] DeepSeek Harness not found.
  echo     Place the Windows DSH portable folder as "DSH" next to this repo,
  echo     or download the full Windows bundle from GitHub Releases.
  pause
  exit /b 1
)
set "DSH_HOME=%ROOT%\dsh-home"
if exist "%HERE%dsh-home" set "DSH_HOME=%HERE%dsh-home"
echo Using pre-injected DSH_HOME=%DSH_HOME%
start "" "%DSHEXE%"
