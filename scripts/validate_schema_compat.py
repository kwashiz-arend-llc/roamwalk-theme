"""Schema変更の非破壊性検証ユーティリティ。

セクションschemaの変更前後を比較し、変更前に存在していた
settingsフィールド（id, type, label）が変更後も維持されていることを検証する。
"""


def extract_setting_fields(schema: dict) -> list[dict]:
    """schemaからsettingsの各項目のid, type, labelを抽出する。"""
    settings = schema.get("settings", [])
    if not isinstance(settings, list):
        return []

    fields = []
    for setting in settings:
        if not isinstance(setting, dict):
            continue
        fields.append({
            "id": setting.get("id"),
            "type": setting.get("type"),
            "label": setting.get("label"),
        })
    return fields


def validate_schema_compatibility(
    old_schema: dict, new_schema: dict
) -> list[str]:
    """schema変更前後の互換性を検証する。

    変更前に存在していたsettingsフィールド（id, type, label）が
    変更後も維持されていることを確認する。

    Returns:
        エラーメッセージのリスト（空なら検証OK）
    """
    errors = []
    old_fields = extract_setting_fields(old_schema)
    new_fields = extract_setting_fields(new_schema)

    # 新しいschemaのsettingsをidでインデックス化
    new_by_id = {}
    for field in new_fields:
        if field["id"] is not None:
            new_by_id[field["id"]] = field

    for old_field in old_fields:
        old_id = old_field["id"]
        if old_id is None:
            continue

        if old_id not in new_by_id:
            errors.append(f"setting '{old_id}' が新しいschemaから削除されています")
            continue

        new_field = new_by_id[old_id]

        if old_field["type"] != new_field["type"]:
            errors.append(
                f"setting '{old_id}' のtypeが変更されています: "
                f"'{old_field['type']}' → '{new_field['type']}'"
            )

        if old_field["label"] != new_field["label"]:
            errors.append(
                f"setting '{old_id}' のlabelが変更されています: "
                f"'{old_field['label']}' → '{new_field['label']}'"
            )

    return errors
