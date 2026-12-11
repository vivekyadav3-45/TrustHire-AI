from sqlalchemy import create_engine, text

from .config import settings

# Use the configured database when present. For local development, fall back to
# a project-local SQLite database so the analyzer and history work out of box.
_database_url = settings.database_url or "sqlite:///./trusthire_local.db"
_connect_args = {"check_same_thread": False} if _database_url.startswith("sqlite") else {}
engine = create_engine(_database_url, pool_pre_ping=True, connect_args=_connect_args)


def database_status() -> str:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return "ok"
    except Exception:  # never leak connection details to clients
        return "unreachable"
