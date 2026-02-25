#!/bin/bash
# 本番リリーススクリプト
# バックアップ作成 → Development Theme公開 → Gitタグ作成
# 使用方法: ./scripts/release.sh <store-name>.myshopify.com <theme-id>

set -e

STORE="$1"
THEME_ID="$2"

if [ -z "$STORE" ] || [ -z "$THEME_ID" ]; then
  echo "使用方法: ./scripts/release.sh <store-name>.myshopify.com <theme-id>"
  echo "  theme-id: 公開するDevelopment ThemeのID"
  exit 1
fi

# mainブランチであることを確認
BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$BRANCH" != "main" ]; then
  echo "エラー: リリースはmainブランチから実行してください。現在: $BRANCH"
  exit 1
fi

echo "=== 本番リリース ==="
echo "ストア: $STORE"
echo "テーマID: $THEME_ID"
echo ""

# Step 1: バックアップ確認
echo "--- Step 1: Live Themeのバックアップ ---"
echo "Shopify Adminで現在のLive Themeを複製してバックアップを作成してください。"
read -p "バックアップを作成しましたか？ (y/N): " BACKUP_DONE
if [ "$BACKUP_DONE" != "y" ] && [ "$BACKUP_DONE" != "Y" ]; then
  echo "バックアップを作成してから再実行してください。"
  exit 0
fi

# Step 2: テーマ公開
echo ""
echo "--- Step 2: テーマ公開 ---"
echo "テーマID $THEME_ID をLiveに公開します。"
read -p "続行しますか？ (y/N): " PUBLISH_CONFIRM
if [ "$PUBLISH_CONFIRM" != "y" ] && [ "$PUBLISH_CONFIRM" != "Y" ]; then
  echo "中止しました。"
  exit 0
fi

shopify theme publish --store "$STORE" --theme "$THEME_ID"

# Step 3: Gitタグ作成
echo ""
echo "--- Step 3: Gitタグ作成 ---"
TODAY=$(date +%Y.%m.%d)

# 同日の既存タグを確認して連番を決定
SEQ=1
while git tag -l "v${TODAY}-${SEQ}" | grep -q .; do
  SEQ=$((SEQ + 1))
done

TAG="v${TODAY}-${SEQ}"
echo "タグ: $TAG"
read -p "このタグを作成しますか？ (y/N): " TAG_CONFIRM
if [ "$TAG_CONFIRM" != "y" ] && [ "$TAG_CONFIRM" != "Y" ]; then
  echo "タグ作成をスキップしました。"
  exit 0
fi

git tag -a "$TAG" -m "Release $TAG"
git push origin "$TAG"

echo ""
echo "=== リリース完了 ==="
echo "タグ: $TAG"
echo "ロールバックが必要な場合は、Shopify Adminでバックアップテーマを公開してください。"
