"""API integration tests using TestClient."""

# conftest.py has already set DATABASE_URL before this module is imported.
import pytest
from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)


# ---------------------------------------------------------------------------
# Products
# ---------------------------------------------------------------------------

class TestListProducts:
    def test_list_all(self):
        resp = client.get("/api/products")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) == 10

    def test_filter_category(self):
        resp = client.get("/api/products?category=laptop")
        assert resp.status_code == 200
        data = resp.json()
        assert all(p["category"] == "laptop" for p in data)
        assert len(data) == 3

    def test_filter_grade(self):
        resp = client.get("/api/products?grade=A")
        assert resp.status_code == 200
        data = resp.json()
        assert all(p["grade"] == "A" for p in data)

    def test_search(self):
        resp = client.get("/api/products?q=macbook")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) == 1
        assert "MacBook" in data[0]["name"]

    def test_search_case_insensitive(self):
        resp = client.get("/api/products?q=IPAD")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) >= 1


# ---------------------------------------------------------------------------
# Orders
# ---------------------------------------------------------------------------

def _place_order(product_id="d09", qty=1, **overrides):
    payload = {
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "lines": [{"product_id": product_id, "quantity": qty}],
        **overrides,
    }
    return client.post("/api/orders", json=payload)


class TestOrders:
    def test_place_order_decrements_stock(self):
        # d09 Sạc USB-C, stock=30
        before = client.get("/api/products/d09").json()["stock"]
        resp = _place_order("d09", qty=2)
        assert resp.status_code == 201
        after = client.get("/api/products/d09").json()["stock"]
        assert after == before - 2

    def test_place_order_returns_order_code(self):
        resp = _place_order("d09", qty=1)
        assert resp.status_code == 201
        data = resp.json()
        assert "order_code" in data
        assert data["order_code"].startswith("TO-")

    def test_exceed_stock_rejected(self):
        # d09 stock=30, ask for 999
        resp = _place_order("d09", qty=999)
        assert resp.status_code == 422

    def test_out_of_stock_rejected(self):
        # d03 Dell XPS 13, stock=0
        resp = _place_order("d03", qty=1)
        assert resp.status_code == 422

    def test_missing_customer_name_rejected(self):
        resp = _place_order("d09", qty=1, customer_name="")
        assert resp.status_code == 422

    def test_missing_phone_rejected(self):
        resp = _place_order("d09", qty=1, customer_phone="")
        assert resp.status_code == 422

    def test_missing_email_rejected(self):
        resp = _place_order("d09", qty=1, customer_email="")
        assert resp.status_code == 422

    def test_missing_address_rejected(self):
        resp = _place_order("d09", qty=1, customer_address="")
        assert resp.status_code == 422

    def test_shipping_free_above_threshold(self):
        # d01 MacBook Air M1 price=14_900_000 (well above 500_000)
        resp = _place_order("d01", qty=1)
        assert resp.status_code == 201
        assert resp.json()["shipping_fee"] == 0

    def test_shipping_charged_below_threshold(self):
        # d09 Sạc USB-C price=190_000 < 500_000
        resp = _place_order("d09", qty=1)
        assert resp.status_code == 201
        assert resp.json()["shipping_fee"] == 30_000
