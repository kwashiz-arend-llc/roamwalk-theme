# Shopify Theme

Shopify Online Store 2.0テーマのソースコード管理リポジトリ。
GitHub連携によるバージョン管理とPRベースのレビュー体制で、UI改善を安全に実施する。

## 前提条件

- [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) (v3以上)
- [Node.js](https://nodejs.org/) (v18以上)
- Git

## セットアップ

```bash
# リポジトリをクローン
git clone <repository-url>
cd shopify-theme

# Shopify CLIでストアに認証
shopify auth login --store <your-store>.myshopify.com

# ローカル開発サーバーを起動（Development Themeが自動作成される）
shopify theme dev --store <your-store>.myshopify.com
```

## 開発フロー

1. `main`ブランチから Feature Branch を作成
2. ローカルで実装 + `shopify theme dev` でプレビュー確認
3. `git push` → Pull Request を作成
4. GitHub Actions で Theme Check が自動実行される
5. レビュー・承認・マージ
6. `shopify theme push --unpublished` で Development Theme にデプロイ
7. Development Theme で最終検証
8. Live Theme のバックアップを作成後、公開

## ブランチ命名規則

```
feature/{変更内容の短い説明}
例: feature/header-navigation-redesign
    feature/product-card-layout-update

hotfix/{緊急修正の短い説明}
例: hotfix/cart-button-fix
    hotfix/price-display-error
```

## コミットメッセージ規則

```
{type}: {変更内容の説明}

type:
  feat:     新機能・新セクション追加
  fix:      バグ修正・表示修正
  style:    スタイル変更（CSS）
  refactor: リファクタリング
  docs:     ドキュメント更新
  chore:    設定変更・メンテナンス
```

## Gitタグ命名規則

```
v{YYYY.MM.DD}-{連番}
例: v2026.03.15-1
    v2026.03.15-2（同日2回目のリリース）
```

## Shopify側からの直接変更について

### 常時許容: テーマエディタでの設定変更
- 色・フォント・セクション配置などの設定変更はテーマエディタから自由に行えます
- `config/settings_data.json`はGit管理対象外のため、競合は発生しません

### 緊急時のみ: コードエディタでの直接編集
- Shopify Adminのコードエディタからの直接編集は緊急時のみ許容します
- 編集後は必ず以下の手順でGitHubに同期してください:

```bash
# 1. Live Themeの最新コードを取得
shopify theme pull --store <your-store>.myshopify.com --theme <live_theme_id>

# 2. hotfixブランチを作成
git checkout -b hotfix/<修正内容>

# 3. 変更をコミット・プッシュしてPRを作成
git add .
git commit -m "fix: <緊急修正の説明>"
git push origin hotfix/<修正内容>
```

## 運用スクリプト

```bash
# Development Themeへのデプロイ
./scripts/deploy.sh <your-store>.myshopify.com

# 本番リリース（バックアップ作成 → 公開 → タグ作成）
./scripts/release.sh <your-store>.myshopify.com <theme_id>
```
