#!/usr/bin/env bash
# 配置 Azure TTS Secrets 到 Cloudflare Worker 并重新部署
#
# 用法:
#   AZURE_TTS_KEY=你的密钥 AZURE_TTS_REGION=eastasia ./scripts/configure-azure-tts.sh
#   ./scripts/configure-azure-tts.sh   # 交互式输入

set -euo pipefail
cd "$(dirname "$0")/.."

REGION="${AZURE_TTS_REGION:-eastasia}"

if [ -z "${AZURE_TTS_KEY:-}" ]; then
  echo "请输入 Azure Speech 订阅密钥（在 portal.azure.com → Speech 资源 → Keys and Endpoint 获取）:"
  read -rsp "AZURE_TTS_KEY: " AZURE_TTS_KEY
  echo
fi

if [ -z "$AZURE_TTS_KEY" ]; then
  echo "错误: AZURE_TTS_KEY 不能为空"
  exit 1
fi

echo "请输入区域（默认 eastasia，中国东部）:"
read -rp "AZURE_TTS_REGION [$REGION]: " input_region
REGION="${input_region:-$REGION}"

echo "→ 写入 Worker Secrets..."
printf '%s' "$AZURE_TTS_KEY" | yarn wrangler secret put AZURE_TTS_KEY
printf '%s' "$REGION" | yarn wrangler secret put AZURE_TTS_REGION

echo "→ 重新部署..."
yarn deploy

echo ""
echo "✅ Azure TTS 已配置完成"
echo "   区域: $REGION"
echo "   线上: https://audiofactory.375911841.workers.dev"
