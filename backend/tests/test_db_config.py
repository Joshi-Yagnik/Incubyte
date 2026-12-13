"""TDD tests for PostgreSQL-primary database configuration with SQLite fallback."""
from pathlib import Path
from config.db import build_database_config


def test_defaults_to_postgresql_configuration(tmp_path: Path) -> None:
    config = build_database_config({}, base_dir=tmp_path)
    default = config["default"]
    assert default["ENGINE"] == "django.db.backends.postgresql"
    assert default["NAME"] == "stagepass"
    assert default["USER"] == "stagepass"
    assert default["HOST"] == "127.0.0.1"
    assert default["PORT"] == "5432"


def test_parses_database_url_for_postgresql(tmp_path: Path) -> None:
    config = build_database_config(
        {"DATABASE_URL": "postgresql://appuser:secret@db.example.com:5433/tickets"},
        base_dir=tmp_path,
    )
    default = config["default"]
    assert default["ENGINE"] == "django.db.backends.postgresql"
    assert default["NAME"] == "tickets"
    assert default["USER"] == "appuser"
    assert default["PASSWORD"] == "secret"
    assert default["HOST"] == "db.example.com"
    assert default["PORT"] == "5433"


def test_supports_explicit_sqlite_fallback(tmp_path: Path) -> None:
    config = build_database_config({"DB_ENGINE": "sqlite"}, base_dir=tmp_path)
    default = config["default"]
    assert default["ENGINE"] == "django.db.backends.sqlite3"
    assert default["NAME"] == str(tmp_path / "db.sqlite3")
    assert default["TEST"]["NAME"] == str(tmp_path / "test_db.sqlite3")
