import json
import os
from pathlib import Path

from sqlalchemy import (
    Column,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    select,
    text,
)

# ---------------------------------------------------------------------------
# Engine — reads DATABASE_URL from env, falls back to backend/data/shop.db
# ---------------------------------------------------------------------------
_default_url = "sqlite:///" + str(
    Path(__file__).resolve().parents[2] / "backend" / "data" / "shop.db"
)
DATABASE_URL = os.environ.get("DATABASE_URL", _default_url)
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

metadata = MetaData()

# ---------------------------------------------------------------------------
# Tables
# ---------------------------------------------------------------------------
products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", String, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)

# ---------------------------------------------------------------------------
# Init & seed
# ---------------------------------------------------------------------------
_SEED_PATH = Path(__file__).resolve().parents[2] / "seed" / "seed-products.json"


def _load_seed(conn) -> None:
    data = json.loads(_SEED_PATH.read_text(encoding="utf-8"))
    conn.execute(
        products.insert(),
        [
            {
                "id": p["id"],
                "name": p["name"],
                "category": p["category"],
                "grade": p["grade"],
                "battery": p["battery"],
                "price": p["price"],
                "stock": p["stock"],
                "description": p.get("description", ""),
                "image": p.get("image"),
            }
            for p in data["products"]
        ],
    )
    conn.commit()


def _db_file_path() -> Path | None:
    """Return the filesystem path of the SQLite file, or None for in-memory / unknown."""
    # DATABASE_URL looks like sqlite:///./path/to/file.db  or  sqlite:////abs/path
    url = DATABASE_URL
    if not url.startswith("sqlite:///"):
        return None
    raw = url[len("sqlite:///"):]
    if raw in (":memory:", ""):
        return None
    return Path(raw)


def init_db() -> None:
    """Create tables and auto-seed when products table is empty."""
    db_path = _db_file_path()
    if db_path is not None:
        db_path.parent.mkdir(parents=True, exist_ok=True)
    metadata.create_all(engine)
    with engine.begin() as conn:
        row = conn.execute(select(products.c.id).limit(1)).fetchone()
        if row is None:
            _load_seed(conn)


def reset_db() -> None:
    """Drop all tables, recreate, and reload seed data."""
    metadata.drop_all(engine)
    metadata.create_all(engine)
    with engine.begin() as conn:
        _load_seed(conn)
