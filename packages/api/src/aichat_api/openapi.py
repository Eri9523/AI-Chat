"""Export the API OpenAPI schema to the shared core contracts."""
import json
from pathlib import Path

import aichat_core

CONTRACT_PATH = Path(aichat_core.__file__).parent / "contracts" / "openapi.json"


def build_schema() -> dict:
    from aichat_api.app import app

    return app.openapi()


def main() -> None:
    CONTRACT_PATH.parent.mkdir(exist_ok=True)
    CONTRACT_PATH.write_text(json.dumps(build_schema(), indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {CONTRACT_PATH}")


if __name__ == "__main__":
    main()
