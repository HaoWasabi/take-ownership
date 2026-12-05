"""Set DATABASE_URL BEFORE importing any app module, then provide reset_db fixture."""

import os
from pathlib import Path

# Must be set before any backend.app.* import
_TEST_DB = str(Path(__file__).resolve().parents[2] / "backend" / "data" / "test_shop.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB}"

import pytest  # noqa: E402
from sqlalchemy import text  # noqa: E402

from backend.app.db import engine, init_db, metadata, reset_db  # noqa: E402


@pytest.fixture(autouse=True)
def reset_db_fixture():
    """Create tables + seed before each test; drop + dispose after."""
    # Ensure the data dir exists
    Path(_TEST_DB).parent.mkdir(parents=True, exist_ok=True)
    metadata.drop_all(engine)
    metadata.create_all(engine)
    # Load seed data
    from backend.app.db import _load_seed
    with engine.begin() as conn:
        _load_seed(conn)

    yield

    metadata.drop_all(engine)
    engine.dispose()
    try:
        Path(_TEST_DB).unlink()
    except (FileNotFoundError, PermissionError):
        pass
