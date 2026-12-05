"""Reset the database to seed data. Run via: uv run python backend/seed.py"""

import sys
from pathlib import Path

# Ensure repo root is on sys.path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend.app.db import init_db, reset_db

if __name__ == "__main__":
    print("Resetting database to seed data...")
    reset_db()
    print("Done.")
