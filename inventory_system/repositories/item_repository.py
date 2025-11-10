from __future__ import annotations

from typing import Any, Dict, List, Optional

from ..database import get_db


def _row_to_dict(row) -> Dict[str, Any]:
    return {
        "barcode_id": row["barcode_id"],
        "name": row["name"],
        "price": row["price"],
        "stock": row["stock"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def fetch_by_barcode(barcode_id: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM items WHERE barcode_id = ?", (barcode_id,))
        row = cursor.fetchone()
        return _row_to_dict(row) if row else None


def search(term: str) -> List[Dict[str, Any]]:
    like_term = f"%{term}%"
    with get_db() as conn:
        cursor = conn.execute(
            """
            SELECT *
            FROM items
            WHERE barcode_id LIKE ? OR name LIKE ?
            ORDER BY name
            """,
            (like_term, like_term),
        )
        return [_row_to_dict(row) for row in cursor.fetchall()]


def create_item(barcode_id: str, name: str, price: float, stock: int) -> None:
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO items (barcode_id, name, price, stock)
            VALUES (?, ?, ?, ?)
            """,
            (barcode_id, name, price, stock),
        )
        conn.commit()


def update_item(barcode_id: str, fields: Dict[str, Any]) -> int:
    if not fields:
        return 0

    set_clause = ", ".join(f"{column} = ?" for column in fields.keys())
    values = list(fields.values()) + [barcode_id]

    with get_db() as conn:
        cursor = conn.execute(
            f"""
            UPDATE items
            SET {set_clause}, updated_at = CURRENT_TIMESTAMP
            WHERE barcode_id = ?
            """,
            values,
        )
        conn.commit()
        return cursor.rowcount


def delete_item(barcode_id: str) -> int:
    with get_db() as conn:
        cursor = conn.execute("DELETE FROM items WHERE barcode_id = ?", (barcode_id,))
        conn.commit()
        return cursor.rowcount


def list_items(limit: int, offset: int) -> Dict[str, Any]:
    with get_db() as conn:
        cursor = conn.execute(
            """
            SELECT *
            FROM items
            ORDER BY updated_at DESC, name
            LIMIT ? OFFSET ?
            """,
            (limit, offset),
        )
        items = [_row_to_dict(row) for row in cursor.fetchall()]

        total_cursor = conn.execute("SELECT COUNT(*) AS count FROM items")
        total = total_cursor.fetchone()["count"]

        return {"items": items, "total": total}


def update_stock(barcode_id: str, change: int) -> Optional[int]:
    with get_db() as conn:
        cursor = conn.execute(
            "SELECT stock FROM items WHERE barcode_id = ?",
            (barcode_id,),
        )
        row = cursor.fetchone()
        if not row:
            return None

        new_stock = row["stock"] + change
        if new_stock < 0:
            return new_stock

        conn.execute(
            """
            UPDATE items
            SET stock = ?, updated_at = CURRENT_TIMESTAMP
            WHERE barcode_id = ?
            """,
            (new_stock, barcode_id),
        )
        conn.commit()
        return new_stock
