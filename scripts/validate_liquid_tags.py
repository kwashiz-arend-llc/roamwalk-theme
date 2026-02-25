"""Liquidタグの対応検証ユーティリティ。

Liquidファイル内の開きタグと閉じタグの対応を検証し、
未閉じタグを検出する。
"""

import re

# 対応する開き/閉じタグのペア
BLOCK_TAGS = {
    "if": "endif",
    "unless": "endunless",
    "for": "endfor",
    "case": "endcase",
    "capture": "endcapture",
    "comment": "endcomment",
    "raw": "endraw",
    "schema": "endschema",
    "style": "endstyle",
    "javascript": "endjavascript",
    "form": "endform",
    "paginate": "endpaginate",
    "tablerow": "endtablerow",
    "highlight": "endhighlight",
    "liquid": "endliquid",
}

# 閉じタグ名 → 開きタグ名の逆引き
CLOSE_TO_OPEN = {v: k for k, v in BLOCK_TAGS.items()}


def validate_liquid_tags(liquid_content: str) -> list[str]:
    """Liquidタグの開き/閉じ対応を検証する。

    Returns:
        エラーメッセージのリスト（空なら検証OK）
    """
    errors = []
    stack = []

    # {% tag_name ... %} パターンを抽出
    for m in re.finditer(r'\{%[-\s]*(\w+)\b[^%]*%\}', liquid_content):
        tag_name = m.group(1).lower()
        pos = m.start()
        line_no = liquid_content[:pos].count('\n') + 1

        if tag_name in BLOCK_TAGS:
            stack.append((tag_name, line_no))
        elif tag_name in CLOSE_TO_OPEN:
            expected_open = CLOSE_TO_OPEN[tag_name]
            if not stack:
                errors.append(f"行{line_no}: '{tag_name}'に対応する開きタグがありません")
            elif stack[-1][0] != expected_open:
                errors.append(
                    f"行{line_no}: '{tag_name}'が期待されますが、"
                    f"'{BLOCK_TAGS[stack[-1][0]]}'が先に閉じられるべきです "
                    f"(開きタグ: 行{stack[-1][1]})"
                )
            else:
                stack.pop()

    for tag_name, line_no in stack:
        errors.append(
            f"行{line_no}: '{tag_name}'が閉じられていません "
            f"('{BLOCK_TAGS[tag_name]}'が必要)"
        )

    return errors
