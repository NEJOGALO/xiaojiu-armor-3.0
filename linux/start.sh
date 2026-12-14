#!/usr/bin/env bash
# 小玖破甲 3.0 · Linux 启动器（预注入版，拉下来直接跑，无需再注入）
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
export DSH_HOME="${DSH_HOME:-$ROOT/dsh-home}"
PORT="${PORT:-3091}"
BIND="${BIND:-127.0.0.1}"

command -v node >/dev/null 2>&1 || { echo "[X] 需要 Node.js >= 18： https://nodejs.org"; exit 1; }
MAJ="$(node -v | sed 's/^v\([0-9]*\).*/\1/')"
[ "${MAJ:-0}" -ge 18 ] || { echo "[X] Node 需 >= 18，当前 $(node -v)"; exit 1; }

if ! command -v dsh >/dev/null 2>&1; then
  echo "==> 首次运行：安装 DSH 运行时 @deepseek-ai/dsh@0.2.2-rc.1"
  npm i -g @deepseek-ai/dsh@0.2.2-rc.1
fi

echo "小玖破甲 3.0  |  DSH_HOME=$DSH_HOME  |  http://$BIND:$PORT"
exec dsh --profile web --no-open --host "$BIND" --port "$PORT"
