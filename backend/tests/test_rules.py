"""Tests for shipping and stock rules."""

import pytest
from backend.app.rules import calculate_shipping, validate_stock


# ---------------------------------------------------------------------------
# Shipping
# ---------------------------------------------------------------------------

class TestCalculateShipping:
    def test_below_threshold(self):
        assert calculate_shipping(499_999) == 30_000

    def test_at_threshold(self):
        assert calculate_shipping(500_000) == 0

    def test_above_threshold(self):
        assert calculate_shipping(1_000_000) == 0

    def test_zero_subtotal(self):
        assert calculate_shipping(0) == 30_000


# ---------------------------------------------------------------------------
# Stock validation
# ---------------------------------------------------------------------------

class TestValidateStock:
    def test_ok(self):
        assert validate_stock(10, 3) is None

    def test_exact(self):
        assert validate_stock(5, 5) is None

    def test_out_of_stock(self):
        err = validate_stock(0, 1)
        assert err is not None
        assert "stock" in err.lower()

    def test_exceed_stock(self):
        err = validate_stock(3, 5)
        assert err is not None
        assert "3" in err

    def test_zero_quantity(self):
        err = validate_stock(10, 0)
        assert err is not None

    def test_negative_quantity(self):
        err = validate_stock(10, -1)
        assert err is not None
