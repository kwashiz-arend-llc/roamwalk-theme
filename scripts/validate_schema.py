"""セクションファイルのschema検証ユーティリティ。

セクションファイル内の {% schema %} ブロックからJSONを抽出し、
Online Store 2.0の構造要件を検証する。
"""

import json
import re
from pathlib import Path
from typing import Optional


def extract_schema_json(liquid_content: str) -> Optional[dict]:
    """Liquidファイルから{% schema %}ブロックのJSONを抽出する。"""
    match = re.search(
        r'\{%[-\s]*schema\s*[-\s]*%\}(.*?)\{%[-\s]*endschema\s*[-\s]*%\}',
        liquid_content,
        re.DOTALL,
    )
    if not match:
        return None
    try:
        return json.loads(match.group(1).strip())
    except json.JSONDecodeError:
        return None


def validate_schema(schema: dict) -> list[str]:
    """セクションschemaがOnline Store 2.0要件を満たすか検証する。

    検証項目:
    - nameフィールドの存在
    - settings配列内の各項目にtypeとidが含まれること

    Returns:
        エラーメッセージのリスト（空なら検証OK）
    """
    errors = []

    if "name" not in schema:
        errors.append("schemaに'name'フィールドがありません")

    settings = schema.get("settings", [])
    if not isinstance(settings, list):
        errors.append("'settings'はリストである必要があります")
        return errors

    for i, setting in enumerate(settings):
        if not isinstance(setting, dict):
            errors.append(f"settings[{i}]: 辞書型である必要があります")
            continue
        if "type" not in setting:
            errors.append(f"settings[{i}]: 'type'フィールドがありません")
        if "id" not in setting:
            errors.append(f"settings[{i}]: 'id'フィールドがありません")

    return errors
