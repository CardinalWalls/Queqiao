#!/bin/sh
# 我是鹊桥 walking skeleton 探测。服务器已经启动后跑我，确认 /health 和 /probe/seam。服务器没起来时别跑我。
set -euo pipefail

HOST="${QUEQIAO_HTTP_HOST:-127.0.0.1}"
PORT="${QUEQIAO_HTTP_PORT:-8787}"
BASE="http://${HOST}:${PORT}"

health="$(curl -fsS "$BASE/health")"
echo "HEALTH $health"
echo "$health" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d.get("ok") is True; assert d.get("product")=="queqiao"; assert d.get("surface")=="queqiao-http"'

seam="$(curl -fsS "$BASE/seam" 2>/dev/null || curl -fsS "$BASE/probe/seam")"
echo "SEAM $seam"
echo "$seam" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d.get("ok") is True; assert d.get("hasCreate") is True; assert d.get("hasResume") is True; assert d.get("hasList") is True; assert d.get("liveAgentCount", -1) >= 0; assert d.get("product")=="queqiao"'

echo "PROBE PASS"
