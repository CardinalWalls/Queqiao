#!/bin/sh
# 我是鹊桥本地运行时启动器。要把 walking skeleton 拉起来时跑我。已经有进程在 8787 上、只想探测时，跑 scripts/probe-queqiao-runtime.sh。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DSH_CLONE="${DSH_CLONE:-/Users/yetian/Desktop/harness-father/deepseek-harness}"
export DSH_HOME="${DSH_HOME:-$ROOT/runtime/dsh-home}"
export QUEQIAO_HTTP_HOST="${QUEQIAO_HTTP_HOST:-127.0.0.1}"
export QUEQIAO_HTTP_PORT="${QUEQIAO_HTTP_PORT:-8787}"
DSH_BIN="$DSH_CLONE/apps/cli/src/bin.ts"
PLUGIN="$ROOT/packages/dsh-overlay"

if [ ! -f "$DSH_BIN" ]; then
  echo "start-queqiao-runtime: missing DSH clone at $DSH_CLONE" >&2
  exit 1
fi

mkdir -p "$DSH_HOME"
PROFILE_MANIFEST="$DSH_HOME/profiles/queqiao/package.json"

dsh() {
  (cd "$DSH_CLONE" && DSH_HOME="$DSH_HOME" QUEQIAO_HTTP_HOST="$QUEQIAO_HTTP_HOST" QUEQIAO_HTTP_PORT="$QUEQIAO_HTTP_PORT" node --import tsx/esm "$DSH_BIN" "$@")
}

if [ ! -f "$PROFILE_MANIFEST" ]; then
  echo "start-queqiao-runtime: initializing profile queqiao under $DSH_HOME" >&2
  dsh plugin --profile queqiao add "file:$PLUGIN"
fi

cd "$DSH_CLONE"
export DSH_HOME QUEQIAO_HTTP_HOST QUEQIAO_HTTP_PORT
exec node --import tsx/esm "$DSH_BIN" --profile queqiao
