import json

from aichat_api.openapi import CONTRACT_PATH, build_schema


def test_openapi_contract_matches_api():
    """Regenerate with `uv run python -m aichat_api.openapi` when this fails."""
    assert json.loads(CONTRACT_PATH.read_text(encoding="utf-8")) == build_schema()
