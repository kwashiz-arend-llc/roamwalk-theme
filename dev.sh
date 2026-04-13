#!/bin/bash

# Shopifyテーマ開発サーバー起動スクリプト

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

STORE="arend-store-2.myshopify.com"

echo -e "${BLUE}=== Shopifyテーマ開発環境 ===${NC}\n"

# Shopify CLIインストール確認
if ! command -v shopify &> /dev/null; then
    echo -e "${YELLOW}Shopify CLIがインストールされていません${NC}"
    echo ""
    echo "インストール方法:"
    echo "  npm: npm install -g @shopify/cli @shopify/theme"
    echo "  brew: brew tap shopify/shopify && brew install shopify-cli"
    echo ""
    exit 1
fi

echo -e "${GREEN}Shopify CLI バージョン:${NC}"
shopify version
echo ""

# 認証確認
echo -e "${GREEN}Shopifyストアに接続中...${NC}"
echo -e "  Store: ${YELLOW}${STORE}${NC}"
echo ""

# 開発サーバー起動
echo -e "${GREEN}開発サーバーを起動します...${NC}"
echo -e "  ブラウザで自動的にプレビューが開きます"
echo -e "  変更は即座に反映されます"
echo -e "  停止: ${YELLOW}Ctrl+C${NC}"
echo ""

shopify theme dev --store "${STORE}"
