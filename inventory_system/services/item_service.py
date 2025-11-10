from __future__ import annotations

import sqlite3
from typing import Any, Dict, Tuple

from .exceptions import ConflictError, NotFoundError, ValidationError
from ..repositories import item_repository


def get_item(barcode_id: str) -> Dict[str, Any]:
    barcode = barcode_id.strip()
    if not barcode:
        raise ValidationError("Barcode ID is required")

    item = item_repository.fetch_by_barcode(barcode)
    if not item:
        raise NotFoundError("Item not found")

    return item


def search_items(query: str) -> Tuple[list[Dict[str, Any]], int]:
    term = (query or "").strip()
    if not term:
        raise ValidationError("Search term required")

    results = item_repository.search(term)
    return results, len(results)


def add_item(payload: Dict[str, Any]) -> Dict[str, Any]:
    barcode = _require_non_empty(payload.get("barcode_id"), "Barcode ID is required")
    name = (payload.get("name") or "").strip()
    price = _parse_price(payload.get("price"))
    stock = _parse_stock(payload.get("stock", 0))

    try:
        item_repository.create_item(barcode, name, price, stock)
    except sqlite3.IntegrityError as exc:
        raise ConflictError("Item with this barcode already exists") from exc

    return {
        "barcode_id": barcode,
        "name": name,
        "price": price,
        "stock": stock,
    }


def update_item(barcode_id: str, payload: Dict[str, Any]) -> None:
    barcode = barcode_id.strip()
    if not barcode:
        raise ValidationError("Barcode ID is required")

    if not payload:
        raise ValidationError("No fields to update")

    fields: Dict[str, Any] = {}

    if "name" in payload:
        fields["name"] = (payload.get("name") or "").strip()

    if "price" in payload:
        fields["price"] = _parse_price(payload.get("price"))

    if "stock" in payload:
        fields["stock"] = _parse_stock(payload.get("stock"))

    if not fields:
        raise ValidationError("No valid fields provided for update")

    updated_rows = item_repository.update_item(barcode, fields)
    if updated_rows == 0:
        raise NotFoundError("Item not found")


def remove_item(barcode_id: str) -> None:
    barcode = barcode_id.strip()
    if not barcode:
        raise ValidationError("Barcode ID is required")

    deleted_rows = item_repository.delete_item(barcode)
    if deleted_rows == 0:
        raise NotFoundError("Item not found")


def list_inventory(limit: int, offset: int) -> Dict[str, Any]:
    safe_limit = max(min(limit or 100, 10000), 1)
    safe_offset = max(offset or 0, 0)
    result = item_repository.list_items(safe_limit, safe_offset)
    return {
        "items": result["items"],
        "total": result["total"],
        "limit": safe_limit,
        "offset": safe_offset,
    }


def adjust_stock(barcode_id: str, change: Any) -> Dict[str, Any]:
    barcode = barcode_id.strip()
    if not barcode:
        raise ValidationError("Barcode ID is required")

    try:
        delta = int(change)
    except (TypeError, ValueError) as exc:
        raise ValidationError("Invalid change value") from exc

    new_stock = item_repository.update_stock(barcode, delta)
    if new_stock is None:
        raise NotFoundError("Item not found")

    if new_stock < 0:
        raise ValidationError("Insufficient stock")

    return {"barcode_id": barcode, "new_stock": new_stock}


def _require_non_empty(value: Any, message: str) -> str:
    text = (value or "").strip()
    if not text:
        raise ValidationError(message)
    return text


def _parse_price(value: Any) -> float:
    try:
        price = float(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError("Invalid price value") from exc

    if price < 0:
        raise ValidationError("Price cannot be negative")

    return round(price, 2)


def _parse_stock(value: Any) -> int:
    if value in (None, ""):
        return 0

    try:
        stock = int(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError("Invalid stock value") from exc

    if stock < 0:
        raise ValidationError("Stock cannot be negative")

    return stock
