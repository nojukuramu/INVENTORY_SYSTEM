# 📦 Inventory Management System

A simple, modern inventory management system built with Flask and SQLite3. Features barcode scanning, CRUD operations, and a responsive web interface.

## ✨ Features

### Core Functionality
- **Barcode Scanning**: Real-time camera-based barcode scanning using QuaggaJS
- **Manual Entry**: Alternative manual input for barcode and search
- **CRUD Operations**: Complete Create, Read, Update, Delete functionality
- **Search**: Search items by barcode ID or name
- **Stock Management**: Easy stock adjustment with increment/decrement buttons

### Pages
1. **Home (Scan Item)** - Scan or search for items to view price and details
2. **Add Item** - Add new items with barcode scanning or manual entry
3. **Edit Item** - Edit or delete existing items
4. **Inventory List** - View all items with statistics and bulk management

### Additional Features
- **Statistics Dashboard**: Total items, total value, low stock alerts, out of stock count
- **Export to CSV**: Download complete inventory as CSV file
- **Filtering**: Real-time filtering of inventory list
- **Pagination**: Handle large inventories efficiently
- **Toast Notifications**: User-friendly feedback for all actions
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## 🗄️ Database Schema

```sql
CREATE TABLE items (
    barcode_id TEXT PRIMARY KEY,
    name TEXT DEFAULT '',
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

## 🚀 Installation

### Prerequisites
- Python 3.7 or higher
- Webcam (for barcode scanning feature)

### Setup

1. Clone or download this repository

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the application:
```bash
python app.py
```

4. Open your browser and navigate to:
```
http://localhost:7891
```

## 🧱 Project Structure

```
INVENTORY_SYSTEM/
├── app.py
├── inventory_system/
│   ├── __init__.py          # Flask application factory
│   ├── config.py            # Configuration classes
│   ├── database.py          # Database connection helpers and schema
│   ├── errors.py            # Shared error handlers
│   ├── repositories/
│   │   └── item_repository.py
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── api.py           # REST API blueprint
│   │   └── pages.py         # Front-end blueprint
│   └── services/
│       ├── exceptions.py
│       └── item_service.py
├── static/
│   ├── css/main.css         # Shared styling
│   └── js/
│       ├── scanner.js       # Barcode scanner helper
│       ├── utils.js         # UI utilities
│       └── pages/           # Page-specific logic (index, add, edit, inventory)
├── templates/               # Jinja templates
└── requirements.txt
```

With this layout the Flask app, HTML templates, and client-side scripts are separated by responsibility, making it easier to maintain or extend individual features.

## 📡 API Endpoints

### GET `/api/get_item/<barcode_id>`
Get item details by barcode ID
- **Response**: Item object with all attributes

### GET `/api/search_item?q=<search_term>`
Search items by name or barcode
- **Parameters**: `q` - Search query
- **Response**: List of matching items

### POST `/api/add_item`
Add a new item
- **Body**: `{ barcode_id, name, price, stock }`
- **Response**: Success/failure message

### PUT `/api/edit_item/<barcode_id>`
Edit an existing item
- **Body**: `{ name?, price?, stock? }` (all fields optional)
- **Response**: Success/failure message

### DELETE `/api/delete_item/<barcode_id>`
Delete an item
- **Response**: Success/failure message

### GET `/api/list_items?limit=<n>&offset=<n>`
Get all items with pagination
- **Parameters**: 
  - `limit` - Items per page (default: 100)
  - `offset` - Starting position (default: 0)
- **Response**: List of items with pagination info

### PATCH `/api/update_stock/<barcode_id>`
Update stock level (increment/decrement)
- **Body**: `{ change: number }`
- **Response**: New stock level

## 🎯 Usage

### Adding Items
1. Go to "Add Item" page
2. Use camera to scan barcode or enter manually
3. Fill in name (optional), price (required), and stock (optional)
4. Click "Add Item"

### Scanning Items
1. Go to home page
2. Click "Start Scanner" to activate camera
3. Point camera at barcode
4. View item details and price

### Editing Items
1. Go to "Edit Item" page
2. Search by barcode or name, or use scanner
3. Modify item details
4. Use +/- buttons for quick stock adjustments
5. Click "Save Changes"

### Managing Inventory
1. Go to "Inventory" page
2. View all items with statistics
3. Use filter to search items
4. Quick edit or delete items directly from table
5. Export to CSV for backup or analysis

## 🛠️ Technology Stack

- **Backend**: Flask (Python)
- **Database**: SQLite3
- **Frontend**: HTML5, CSS3, JavaScript
- **Barcode Scanning**: QuaggaJS
- **Styling**: Custom CSS with responsive design

## 📱 Supported Barcode Formats

- Code 128
- EAN-13 / EAN-8
- UPC-A / UPC-E
- Code 39
- Codabar
- Interleaved 2 of 5

## 🔒 Security Notes

- This is a simple local system for demonstration/personal use
- For production use, add:
  - Authentication/Authorization
  - Input sanitization
  - Rate limiting
  - HTTPS
  - Database backups
  - Error logging

## 📝 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Feel free to fork, modify, and improve this system for your needs!

## 📞 Support

For issues or questions, please create an issue in the repository.

---

Made with ❤️ for simple inventory management
