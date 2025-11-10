from __future__ import annotations

from flask import Blueprint, render_template

pages_bp = Blueprint("pages", __name__)


@pages_bp.route("/")
def index():
    return render_template("index.html")


@pages_bp.route("/add")
def add():
    return render_template("add.html")


@pages_bp.route("/edit")
def edit():
    return render_template("edit.html")


@pages_bp.route("/inventory")
def inventory():
    return render_template("inventory.html")
