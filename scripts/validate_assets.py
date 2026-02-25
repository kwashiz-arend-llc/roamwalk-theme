"""アセット読み込みパターンの検証ユーティリティ。

Liquidテンプレート内のCSS/JSアセット読み込みタグを解析し、
defer/async/条件付き読み込みのいずれかが適用されているか検証する。
"""

import re


def find_asset_tags(liquid_content: str) -> list[dict]:
    """Liquidファイル内のCSS/JSアセット読み込みタグを検出する。

    検出対象:
    - <script src="...">
    - <link rel="stylesheet" href="...">
    - {{ 'file.js' | asset_url | script_tag }}
    - {{ 'file.css' | asset_url | stylesheet_tag }}
    """
    tags = []

    # <script> タグ
    for m in re.finditer(r'<script\b[^>]*>', liquid_content):
        tags.append({"tag": m.group(), "pos": m.start(), "type": "script"})

    # <link rel="stylesheet"> タグ
    for m in re.finditer(r'<link\b[^>]*rel=["\']stylesheet["\'][^>]*>', liquid_content):
        tags.append({"tag": m.group(), "pos": m.start(), "type": "stylesheet"})

    # Liquid script_tag / stylesheet_tag フィルタ
    for m in re.finditer(r'\{\{[^}]*\|\s*script_tag\s*\}\}', liquid_content):
        tags.append({"tag": m.group(), "pos": m.start(), "type": "script_tag_filter"})
    for m in re.finditer(r'\{\{[^}]*\|\s*stylesheet_tag\s*\}\}', liquid_content):
        tags.append({"tag": m.group(), "pos": m.start(), "type": "stylesheet_tag_filter"})

    return tags


def is_deferred_or_conditional(tag: dict, liquid_content: str) -> bool:
    """アセットタグがdefer/async/条件付き読み込みのいずれかを使用しているか判定する。"""
    tag_str = tag["tag"]

    # defer または async 属性の確認
    if re.search(r'\b(defer|async)\b', tag_str):
        return True

    # {% if %} ブロック内にあるか確認
    pos = tag["pos"]
    before = liquid_content[:pos]
    # 直近の{% if %}と{% endif %}の対応を簡易チェック
    if_count = len(re.findall(r'\{%[-\s]*if\b', before))
    endif_count = len(re.findall(r'\{%[-\s]*endif\s*[-\s]*%\}', before))
    if if_count > endif_count:
        return True

    return False


def validate_asset_loading(liquid_content: str) -> list[str]:
    """アセット読み込みパターンを検証する。

    Returns:
        エラーメッセージのリスト（空なら検証OK）
    """
    errors = []
    tags = find_asset_tags(liquid_content)

    for tag in tags:
        if not is_deferred_or_conditional(tag, liquid_content):
            errors.append(
                f"アセットタグにdefer/async/条件付き読み込みがありません: {tag['tag'][:80]}"
            )

    return errors
