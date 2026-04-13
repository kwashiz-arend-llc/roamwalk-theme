#!/bin/bash

# Shopifyテーマデプロイスクリプト

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

STORE="arend-store-2.myshopify.com"

echo -e "${BLUE}=== Shopifyテーマデプロイ ===${NC}\n"

# 引数チェック
if [ "$1" == "--only" ] && [ -n "$2" ]; then
    # 特定ファイルのみpush
    echo -e "${YELLOW}特定ファイルのみデプロイします:${NC}"
    echo -e "  ファイル: ${GREEN}$2${NC}"
    echo -e "  Store: ${YELLOW}${STORE}${NC}"
    echo ""
    read -p "続行しますか? (y/N): " confirm
    if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
        echo "キャンセルしました"
        exit 0
    fi
    shopify theme push --store "${STORE}" --only "$2"
else
    # 全体をpush
    echo -e "${RED}警告: テーマ全体をデプロイします${NC}"
    echo -e "  Store: ${YELLOW}${STORE}${NC}"
    echo ""
    read -p "本当に続行しますか? (y/N): " confirm
    if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
        echo "キャンセルしました"
        exit 0
    fi
    shopify theme push --store "${STORE}"
fi

echo ""
echo -e "${GREEN}デプロイ完了！${NC}"
