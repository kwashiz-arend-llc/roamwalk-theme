#!/bin/bash
# Development Themeへのデプロイスクリプト
# 使用方法: ./scripts/deploy.sh <store-name>.myshopify.com

set -e

STORE="$1"

if [ -z "$STORE" ]; then
  echo "使用方法: ./scripts/deploy.sh <store-name>.myshopify.com"
  exit 1
fi

# mainブランチであることを確認
BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$BRANCH" != "main" ]; then
  echo "警告: 現在のブランチは '$BRANCH' です。mainブランチからデプロイすることを推奨します。"
  read -p "続行しますか？ (y/N): " CONFIRM
  if [ "$CONFIRM" != "y" ] && [ "$CONFIRM" != "Y" ]; then
    echo "中止しました。"
    exit 0
  fi
fi

echo "=== Development Themeにデプロイ中 ==="
echo "ストア: $STORE"
echo ""

shopify theme push --store "$STORE" --unpublished

echo ""
echo "=== デプロイ完了 ==="
echo "Shopify Adminで未公開テーマを確認してください。"
