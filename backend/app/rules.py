"""Business rules: shipping and stock validation."""

SHIPPING_FREE_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


def calculate_shipping(subtotal: int) -> int:
    """Return 0 if subtotal >= 500 000, else 30 000."""
    if subtotal < 0:
        return SHIPPING_FEE
    return 0 if subtotal >= SHIPPING_FREE_THRESHOLD else SHIPPING_FEE


def validate_stock(available: int, requested: int) -> str | None:
    """Return an error string or None when stock is sufficient.

    Rules:
    - requested must be >= 1
    - available must be >= 1 (not sold out)
    - requested must not exceed available
    """
    if requested <= 0:
        return "Quantity must be at least 1"
    if available <= 0:
        return "Product is out of stock"
    if requested > available:
        return f"Only {available} in stock"
    return None
