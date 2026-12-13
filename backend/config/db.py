"""Database configuration helper defaulting to PostgreSQL with optional SQLite fallback."""
from __future__ import annotations

from pathlib import Path
from typing import Any, Mapping
from urllib.parse import unquote, urlparse


def build_database_config(env: Mapping[str, str], base_dir: Path) -> dict[str, Any]:
    """Build Django DATABASES dictionary from environment variables.

    Defaults to PostgreSQL (configured via DATABASE_URL or POSTGRES_* vars).
    Set DB_ENGINE=sqlite to use a file-backed SQLite database for offline fallback.
    """
    engine_choice = env.get("DB_ENGINE", "postgresql").strip().lower()
    if engine_choice == "sqlite":
        return {
            "default": {
                "ENGINE": "django.db.backends.sqlite3",
                "NAME": env.get("DATABASE_PATH", str(base_dir / "db.sqlite3")),
                "TEST": {
                    "NAME": str(base_dir / "test_db.sqlite3"),
                },
            }
        }

    database_url = env.get("DATABASE_URL", "").strip()
    if database_url:
        parsed = urlparse(database_url)
        return {
            "default": {
                "ENGINE": "django.db.backends.postgresql",
                "NAME": parsed.path.lstrip("/") or "stagepass",
                "USER": unquote(parsed.username or "stagepass"),
                "PASSWORD": unquote(parsed.password or ""),
                "HOST": parsed.hostname or "127.0.0.1",
                "PORT": str(parsed.port or 5432),
                "CONN_MAX_AGE": 60,
            }
        }

    return {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": env.get("POSTGRES_DB", "stagepass"),
            "USER": env.get("POSTGRES_USER", "stagepass"),
            "PASSWORD": env.get("POSTGRES_PASSWORD", "stagepass_dev_password"),
            "HOST": env.get("POSTGRES_HOST", "127.0.0.1"),
            "PORT": str(env.get("POSTGRES_PORT", "5432")),
            "CONN_MAX_AGE": 60,
        }
    }
