"""Gitタグフォーマットの検証ユーティリティ。

リリースタグが v{YYYY.MM.DD}-{連番} フォーマットに一致するか検証する。
"""

import re
from datetime import datetime

GIT_TAG_PATTERN = re.compile(
    r'^v(\d{4})\.(\d{2})\.(\d{2})-(\d+)$'
)


def validate_git_tag(tag: str) -> list[str]:
    """Gitタグ文字列がフォーマット要件を満たすか検証する。

    フォーマット: v{YYYY.MM.DD}-{連番}
    例: v2026.03.15-1

    Returns:
        エラーメッセージのリスト（空なら検証OK）
    """
    errors = []

    match = GIT_TAG_PATTERN.match(tag)
    if not match:
        errors.append(f"タグ '{tag}' が v{{YYYY.MM.DD}}-{{連番}} フォーマットに一致しません")
        return errors

    year, month, day, seq = match.groups()

    # 日付の妥当性チェック
    try:
        datetime(int(year), int(month), int(day))
    except ValueError:
        errors.append(f"タグ '{tag}' の日付が無効です: {year}.{month}.{day}")

    # 連番は1以上
    if int(seq) < 1:
        errors.append(f"タグ '{tag}' の連番は1以上である必要があります")

    return errors
