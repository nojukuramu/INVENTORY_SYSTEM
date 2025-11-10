import os

BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))


class Config:
    """Default configuration for the inventory system application."""

    DATABASE = os.environ.get("INVENTORY_DB_PATH", os.path.join(BASE_DIR, "inventory.db"))
    JSON_SORT_KEYS = False
    # Extend configuration as needed (e.g. SECRET_KEY, logging).


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False
