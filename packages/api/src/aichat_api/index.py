import uvicorn
from aichat_api.infrastructure.config.environment import config
from aichat_api.app import app


if __name__ == "__main__":
    uvicorn.run(
        "aichat_api.app:app",
        host="0.0.0.0",
        port=int(config["port"] or 3000),
        reload=config["env"] == "development"
    )