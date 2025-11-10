from __future__ import annotations

from flask import Blueprint, jsonify, request

from ..services import item_service
from ..services.exceptions import ServiceError

api_bp = Blueprint("api", __name__)


@api_bp.errorhandler(ServiceError)
def handle_service_error(error: ServiceError):
    return jsonify({"success": False, "message": error.message}), error.status_code


@api_bp.route("/get_item/<barcode_id>", methods=["GET"])
def get_item(barcode_id: str):
    item = item_service.get_item(barcode_id)
    return jsonify({"success": True, "item": item}), 200


@api_bp.route("/search_item", methods=["GET"])
def search_item():
    items, total = item_service.search_items(request.args.get("q", ""))
    return jsonify({"success": True, "items": items, "total": total}), 200


@api_bp.route("/add_item", methods=["POST"])
def add_item():
    payload = request.get_json() or {}
    item = item_service.add_item(payload)
    return jsonify({"success": True, "message": "Item added successfully", "item": item}), 201


@api_bp.route("/edit_item/<barcode_id>", methods=["PUT"])
def edit_item(barcode_id: str):
    payload = request.get_json() or {}
    item_service.update_item(barcode_id, payload)
    return jsonify({"success": True, "message": "Item updated successfully"}), 200


@api_bp.route("/delete_item/<barcode_id>", methods=["DELETE"])
def delete_item(barcode_id: str):
    item_service.remove_item(barcode_id)
    return jsonify({"success": True, "message": "Item deleted successfully"}), 200


@api_bp.route("/list_items", methods=["GET"])
def list_items():
    limit = request.args.get("limit", default=100, type=int)
    offset = request.args.get("offset", default=0, type=int)
    payload = item_service.list_inventory(limit, offset)
    return jsonify({"success": True, **payload}), 200


@api_bp.route("/update_stock/<barcode_id>", methods=["PATCH"])
def update_stock(barcode_id: str):
    payload = request.get_json() or {}
    result = item_service.adjust_stock(barcode_id, payload.get("change", 0))
    return jsonify({"success": True, "message": "Stock updated successfully", **result}), 200
