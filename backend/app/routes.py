"""API routers — products, orders, admin."""

import datetime
from datetime import timezone
import random
import string
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import delete, select, update

from backend.app.db import engine, order_lines, orders, products
from backend.app.rules import calculate_shipping, validate_stock

# ---------------------------------------------------------------------------
# Products router
# ---------------------------------------------------------------------------
products_router = APIRouter(prefix="/api/products", tags=["products"])


def _row_to_product(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "image": row.image,
    }


@products_router.get("")
def list_products(
    category: Optional[str] = None,
    grade: Optional[str] = None,
    q: Optional[str] = None,
):
    stmt = select(products)
    if category:
        stmt = stmt.where(products.c.category == category)
    if grade:
        stmt = stmt.where(products.c.grade == grade)
    if q:
        stmt = stmt.where(products.c.name.ilike(f"%{q}%"))
    with engine.connect() as conn:
        rows = conn.execute(stmt).fetchall()
    return [_row_to_product(r) for r in rows]


@products_router.get("/{product_id}")
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return _row_to_product(row)


class ProductIn(BaseModel):
    id: Optional[str] = None
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: str = ""
    image: Optional[str] = None


@products_router.post("", status_code=201)
def create_product(body: ProductIn):
    pid = body.id or "p" + "".join(random.choices(string.digits, k=6))
    data = body.model_dump()
    data["id"] = pid
    with engine.begin() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == pid)
        ).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Product id already exists")
        conn.execute(products.insert(), data)
    return {**data}


@products_router.put("/{product_id}")
def update_product(product_id: str, body: ProductIn):
    data = body.model_dump(exclude={"id"})
    with engine.begin() as conn:
        result = conn.execute(
            update(products).where(products.c.id == product_id).values(**data)
        )
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
    return {"id": product_id, **data}


@products_router.delete("/{product_id}", status_code=204)
def delete_product(product_id: str):
    with engine.begin() as conn:
        result = conn.execute(
            delete(products).where(products.c.id == product_id)
        )
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")


# ---------------------------------------------------------------------------
# Orders router
# ---------------------------------------------------------------------------
orders_router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: list[OrderLineIn]


def _make_order_code() -> str:
    return "TO-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))


@orders_router.post("", status_code=201)
def place_order(body: OrderIn):
    if not body.customer_name.strip():
        raise HTTPException(status_code=422, detail="customer_name is required")
    if not body.customer_phone.strip():
        raise HTTPException(status_code=422, detail="customer_phone is required")
    if not body.customer_email.strip():
        raise HTTPException(status_code=422, detail="customer_email is required")
    if not body.customer_address.strip():
        raise HTTPException(status_code=422, detail="customer_address is required")
    if not body.lines:
        raise HTTPException(status_code=422, detail="Order must have at least one item")

    with engine.begin() as conn:
        # validate & lock stock
        line_details = []
        for line in body.lines:
            row = conn.execute(
                select(products).where(products.c.id == line.product_id)
            ).fetchone()
            if row is None:
                raise HTTPException(
                    status_code=404, detail=f"Product {line.product_id} not found"
                )
            err = validate_stock(row.stock, line.quantity)
            if err:
                raise HTTPException(status_code=422, detail=err)
            line_details.append(
                {"row": row, "quantity": line.quantity, "product_id": line.product_id}
            )

        # decrement stock
        for ld in line_details:
            conn.execute(
                update(products)
                .where(products.c.id == ld["product_id"])
                .values(stock=ld["row"].stock - ld["quantity"])
            )

        subtotal = sum(
            ld["row"].price * ld["quantity"] for ld in line_details
        )
        shipping_fee = calculate_shipping(subtotal)
        total = subtotal + shipping_fee
        order_code = _make_order_code()
        created_at = datetime.datetime.now(timezone.utc).isoformat()

        result = conn.execute(
            orders.insert().values(
                order_code=order_code,
                customer_name=body.customer_name,
                customer_phone=body.customer_phone,
                customer_email=body.customer_email,
                customer_address=body.customer_address,
                subtotal=subtotal,
                shipping_fee=shipping_fee,
                total=total,
                status="New",
                created_at=created_at,
            )
        )
        order_id = result.inserted_primary_key[0]

        conn.execute(
            order_lines.insert(),
            [
                {
                    "order_id": order_id,
                    "product_id": ld["product_id"],
                    "product_name": ld["row"].name,
                    "quantity": ld["quantity"],
                    "unit_price": ld["row"].price,
                }
                for ld in line_details
            ],
        )

    return {
        "order_code": order_code,
        "subtotal": subtotal,
        "shipping_fee": shipping_fee,
        "total": total,
        "status": "New",
        "created_at": created_at,
    }


@orders_router.get("")
def list_orders():
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders).order_by(orders.c.id.desc())
        ).fetchall()
        result = []
        for o in rows:
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == o.id)
            ).fetchall()
            result.append({
                "id": o.id,
                "order_code": o.order_code,
                "customer_name": o.customer_name,
                "customer_phone": o.customer_phone,
                "customer_email": o.customer_email,
                "customer_address": o.customer_address,
                "subtotal": o.subtotal,
                "shipping_fee": o.shipping_fee,
                "total": o.total,
                "status": o.status,
                "created_at": o.created_at,
                "lines": [
                    {
                        "product_id": l.product_id,
                        "product_name": l.product_name,
                        "quantity": l.quantity,
                        "unit_price": l.unit_price,
                    }
                    for l in lines
                ],
            })
    return result


@orders_router.get("/{order_id}")
def get_order(order_id: int):
    with engine.connect() as conn:
        o = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        if o is None:
            raise HTTPException(status_code=404, detail="Order not found")
        lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()
    return {
        "id": o.id,
        "order_code": o.order_code,
        "customer_name": o.customer_name,
        "customer_phone": o.customer_phone,
        "customer_email": o.customer_email,
        "customer_address": o.customer_address,
        "subtotal": o.subtotal,
        "shipping_fee": o.shipping_fee,
        "total": o.total,
        "status": o.status,
        "created_at": o.created_at,
        "lines": [
            {
                "product_id": l.product_id,
                "product_name": l.product_name,
                "quantity": l.quantity,
                "unit_price": l.unit_price,
            }
            for l in lines
        ],
    }


@orders_router.patch("/{order_id}/status")
def update_order_status(order_id: int, body: dict):
    new_status = body.get("status")
    valid = {"New", "Shipping", "Completed", "Cancelled"}
    if new_status not in valid:
        raise HTTPException(status_code=422, detail=f"status must be one of {valid}")

    with engine.begin() as conn:
        o = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        if o is None:
            raise HTTPException(status_code=404, detail="Order not found")

        # Restore stock if cancelling
        if new_status == "Cancelled" and o.status != "Cancelled":
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == order_id)
            ).fetchall()
            for l in lines:
                conn.execute(
                    update(products)
                    .where(products.c.id == l.product_id)
                    .values(stock=products.c.stock + l.quantity)
                )

        conn.execute(
            update(orders).where(orders.c.id == order_id).values(status=new_status)
        )
    return {"id": order_id, "status": new_status}


# ---------------------------------------------------------------------------
# Admin router (thin wrapper — products + orders already covered above)
# ---------------------------------------------------------------------------
admin_router = APIRouter(prefix="/api/admin", tags=["admin"])


@admin_router.get("/overview")
def admin_overview():
    with engine.connect() as conn:
        all_orders = conn.execute(select(orders)).fetchall()
        revenue = sum(
            o.total for o in all_orders if o.status != "Cancelled"
        )
        order_count = len(all_orders)
        low_stock = conn.execute(
            select(products).where(products.c.stock <= 3)
        ).fetchall()
    return {
        "revenue": revenue,
        "order_count": order_count,
        "low_stock": [_row_to_product(p) for p in low_stock],
    }
