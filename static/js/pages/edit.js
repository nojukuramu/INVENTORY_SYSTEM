import { createScanner } from '../scanner.js';
import { formatCurrency, showToast } from '../utils.js';

const searchInput = document.getElementById('search-barcode');
const searchButton = document.getElementById('search-btn');
const resultsSection = document.getElementById('search-results');
const resultsList = document.getElementById('results-list');
const editSection = document.getElementById('edit-section');
const editForm = document.getElementById('edit-form');
const editBarcode = document.getElementById('edit-barcode');
const editName = document.getElementById('edit-name');
const editPrice = document.getElementById('edit-price');
const editStock = document.getElementById('edit-stock');
const cancelButton = document.getElementById('cancel-btn');
const deleteButton = document.getElementById('delete-btn');
const decreaseTen = document.getElementById('decrease-stock');
const decreaseOne = document.getElementById('decrease-stock-1');
const increaseOne = document.getElementById('increase-stock-1');
const increaseTen = document.getElementById('increase-stock');
const startButton = document.getElementById('start-scanner');
const stopButton = document.getElementById('stop-scanner');
let currentBarcode = null;

const scanner = createScanner({
    target: '#scanner-video',
    onStart: () => {
        startButton.style.display = 'none';
        stopButton.style.display = 'inline-block';
        showToast('Scanner started', 'success');
    },
    onStop: (reason) => {
        startButton.style.display = 'inline-block';
        stopButton.style.display = 'none';
        if (reason === 'user') {
            showToast('Scanner stopped', 'warning');
        }
    },
    onDetected: (code) => {
        scanner.stop('auto');
        fetchItemForEdit(code);
    },
});

document.querySelectorAll('input[name="find-method"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
        const cameraSection = document.getElementById('camera-section');
        if (event.target.value === 'camera') {
            cameraSection.style.display = 'block';
        } else {
            scanner.stop('manual');
            cameraSection.style.display = 'none';
        }
    });
});

searchButton.addEventListener('click', () => {
    searchItems();
});

searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        searchItems();
    }
});

resultsList.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-barcode]');
    if (!button) {
        return;
    }

    fetchItemForEdit(button.dataset.barcode);
});

startButton.addEventListener('click', () => {
    try {
        scanner.start();
    } catch (error) {
        console.error('Scanner start failed:', error);
        showToast('Unable to start scanner', 'error');
    }
});

stopButton.addEventListener('click', () => {
    scanner.stop('user');
});

decreaseTen.addEventListener('click', () => adjustStock(-10));
decreaseOne.addEventListener('click', () => adjustStock(-1));
increaseOne.addEventListener('click', () => adjustStock(1));
increaseTen.addEventListener('click', () => adjustStock(10));

editForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const payload = {
        name: editName.value.trim(),
        price: Number.parseFloat(editPrice.value),
        stock: Number.parseInt(editStock.value, 10),
    };

    if (Number.isNaN(payload.price) || payload.price < 0) {
        showToast('Please enter a valid price', 'error');
        return;
    }

    if (Number.isNaN(payload.stock) || payload.stock < 0) {
        showToast('Please enter a valid stock quantity', 'error');
        return;
    }

    fetch(`/api/edit_item/${encodeURIComponent(currentBarcode)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) {
                throw new Error(data.message);
            }
            showToast('Item updated successfully!', 'success');
        })
        .catch((error) => {
            console.error('Update failed:', error);
            showToast(error.message || 'Failed to update item', 'error');
        });
});

cancelButton.addEventListener('click', () => {
    editSection.style.display = 'none';
    currentBarcode = null;
});

deleteButton.addEventListener('click', () => {
    if (!currentBarcode) {
        return;
    }

    if (!window.confirm(`Are you sure you want to delete item ${currentBarcode}? This action cannot be undone.`)) {
        return;
    }

    fetch(`/api/delete_item/${encodeURIComponent(currentBarcode)}`, {
        method: 'DELETE',
    })
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) {
                throw new Error(data.message);
            }
            showToast('Item deleted successfully!', 'success');
            editSection.style.display = 'none';
            resultsSection.style.display = 'none';
            searchInput.value = '';
            currentBarcode = null;
        })
        .catch((error) => {
            console.error('Delete failed:', error);
            showToast(error.message || 'Failed to delete item', 'error');
        });
});

function searchItems() {
    const query = searchInput.value.trim();
    if (!query) {
        showToast('Please enter a search term', 'warning');
        return;
    }

    fetch(`/api/get_item/${encodeURIComponent(query)}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                loadItem(data.item);
                return null;
            }
            return fetch(`/api/search_item?q=${encodeURIComponent(query)}`);
        })
        .then((response) => (response ? response.json() : null))
        .then((data) => {
            if (!data) {
                return;
            }
            if (!data.success) {
                throw new Error(data.message);
            }
            renderSearchResults(data.items);
        })
        .catch((error) => {
            console.error('Search failed:', error);
            showToast('Search failed', 'error');
        });
}

function renderSearchResults(items) {
    if (!items.length) {
        resultsSection.style.display = 'none';
        showToast('No items found', 'warning');
        return;
    }

    const rows = items
        .map(
            (item) => `
            <tr>
                <td>${item.barcode_id}</td>
                <td>${item.name || 'N/A'}</td>
                <td>${formatCurrency(item.price)}</td>
                <td>${item.stock}</td>
                <td><button class="btn btn-small" data-barcode="${item.barcode_id}">Edit</button></td>
            </tr>
        `,
        )
        .join('');

    resultsList.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Barcode</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;

    resultsSection.style.display = 'block';
    editSection.style.display = 'none';
}

function fetchItemForEdit(barcode) {
    fetch(`/api/get_item/${encodeURIComponent(barcode)}`)
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) {
                throw new Error(data.message);
            }
            loadItem(data.item);
        })
        .catch((error) => {
            console.error('Load item failed:', error);
            showToast(error.message || 'Failed to load item', 'error');
        });
}

function loadItem(item) {
    currentBarcode = item.barcode_id;
    editBarcode.value = item.barcode_id;
    editName.value = item.name || '';
    editPrice.value = item.price;
    editStock.value = item.stock;

    resultsSection.style.display = 'none';
    editSection.style.display = 'block';
    editSection.scrollIntoView({ behavior: 'smooth' });
}

function adjustStock(delta) {
    const currentValue = Number.parseInt(editStock.value, 10) || 0;
    const nextValue = Math.max(0, currentValue + delta);
    editStock.value = nextValue;
}

window.addEventListener('beforeunload', () => {
    scanner.stop('navigate');
});
