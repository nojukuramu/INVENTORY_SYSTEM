import { formatCurrency, formatDate, showToast } from '../utils.js';

const tableContainer = document.getElementById('inventory-table');
const loadingIndicator = document.getElementById('loading');
const pagination = document.getElementById('pagination');
const prevButton = document.getElementById('prev-btn');
const nextButton = document.getElementById('next-btn');
const pageInfo = document.getElementById('page-info');
const filterInput = document.getElementById('filter-input');
const refreshButton = document.getElementById('refresh-btn');
const exportButton = document.getElementById('export-btn');
const totalItemsLabel = document.getElementById('total-items');
const totalValueLabel = document.getElementById('total-value');
const lowStockLabel = document.getElementById('low-stock');
const outOfStockLabel = document.getElementById('out-of-stock');
const modal = document.getElementById('quick-edit-modal');
const modalBarcode = document.getElementById('modal-barcode');
const modalName = document.getElementById('modal-name');
const modalPrice = document.getElementById('modal-price');
const modalStock = document.getElementById('modal-stock');
const modalSave = document.getElementById('modal-save');
const modalCancel = document.getElementById('modal-cancel');

let allItems = [];
let filteredItems = [];
let currentPage = 0;
const itemsPerPage = 50;
let currentEditBarcode = null;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadInventory);
} else {
    loadInventory();
}

refreshButton.addEventListener('click', () => {
    loadInventory();
});

filterInput.addEventListener('input', (event) => {
    applyFilter(event.target.value);
});

prevButton.addEventListener('click', () => {
    if (currentPage > 0) {
        currentPage -= 1;
        renderTable();
    }
});

nextButton.addEventListener('click', () => {
    const maxPage = Math.ceil(filteredItems.length / itemsPerPage) - 1;
    if (currentPage < maxPage) {
        currentPage += 1;
        renderTable();
    }
});

exportButton.addEventListener('click', () => {
    exportToCsv();
});

tableContainer.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    const { action, barcode } = button.dataset;
    if (action === 'edit') {
        openQuickEdit(barcode);
    } else if (action === 'delete') {
        deleteItem(barcode);
    }
});

modalCancel.addEventListener('click', () => {
    closeModal();
});

modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.style.display === 'flex') {
        closeModal();
    }
});

modalSave.addEventListener('click', () => {
    if (!currentEditBarcode) {
        return;
    }

    const payload = {
        name: modalName.value.trim(),
        price: Number.parseFloat(modalPrice.value),
        stock: Number.parseInt(modalStock.value, 10),
    };

    if (Number.isNaN(payload.price) || payload.price < 0) {
        showToast('Please enter a valid price', 'error');
        return;
    }

    if (Number.isNaN(payload.stock) || payload.stock < 0) {
        showToast('Please enter a valid stock quantity', 'error');
        return;
    }

    fetch(`/api/edit_item/${encodeURIComponent(currentEditBarcode)}`, {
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
            closeModal();
            loadInventory();
        })
        .catch((error) => {
            console.error('Update failed:', error);
            showToast(error.message || 'Failed to update item', 'error');
        });
});

function loadInventory() {
    loadingIndicator.style.display = 'block';
    tableContainer.innerHTML = '';

    fetch('/api/list_items?limit=10000')
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) {
                throw new Error(data.message);
            }

            allItems = data.items;
            filteredItems = [...allItems];
            currentPage = 0;
            updateStats();
            renderTable();
        })
        .catch((error) => {
            console.error('Inventory load failed:', error);
            showToast('Failed to load inventory', 'error');
        })
        .finally(() => {
            loadingIndicator.style.display = 'none';
        });
}

function applyFilter(rawQuery) {
    const query = rawQuery.toLowerCase().trim();
    if (!query) {
        filteredItems = [...allItems];
    } else {
        filteredItems = allItems.filter(
            (item) =>
                item.barcode_id.toLowerCase().includes(query) ||
                (item.name && item.name.toLowerCase().includes(query))
        );
    }

    currentPage = 0;
    renderTable();
}

function renderTable() {
    const start = currentPage * itemsPerPage;
    const end = start + itemsPerPage;
    const pageItems = filteredItems.slice(start, end);

    if (!pageItems.length) {
        tableContainer.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">No items found</p>';
        pagination.style.display = 'none';
        return;
    }

    const rows = pageItems
        .map((item) => {
            const value = item.price * item.stock;
            const stockClass = item.stock === 0 ? 'color: #dc3545;' : item.stock < 10 ? 'color: #ffc107;' : '';

            return `
                <tr>
                    <td>${item.barcode_id}</td>
                    <td>${item.name || '<em>N/A</em>'}</td>
                    <td>${formatCurrency(item.price)}</td>
                    <td style="${stockClass}">${item.stock}</td>
                    <td>${formatCurrency(value)}</td>
                    <td style="font-size: 12px;">${formatDate(item.updated_at)}</td>
                    <td class="action-buttons">
                        <button class="btn btn-small" data-action="edit" data-barcode="${item.barcode_id}">Edit</button>
                        <button class="btn btn-small btn-danger" data-action="delete" data-barcode="${item.barcode_id}">Delete</button>
                    </td>
                </tr>
            `;
        })
        .join('');

    tableContainer.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Barcode</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Value</th>
                    <th>Last Updated</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;

    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    if (totalPages > 1) {
        pagination.style.display = 'block';
        pageInfo.textContent = `Page ${currentPage + 1} of ${totalPages}`;
        prevButton.disabled = currentPage === 0;
        nextButton.disabled = currentPage === totalPages - 1;
    } else {
        pagination.style.display = 'none';
    }
}

function updateStats() {
    const totalItems = allItems.length;
    const totalValue = allItems.reduce((acc, item) => acc + item.price * item.stock, 0);
    const lowStock = allItems.filter((item) => item.stock > 0 && item.stock < 10).length;
    const outOfStock = allItems.filter((item) => item.stock === 0).length;

    totalItemsLabel.textContent = totalItems;
    totalValueLabel.textContent = formatCurrency(totalValue);
    lowStockLabel.textContent = lowStock;
    outOfStockLabel.textContent = outOfStock;
}

function openQuickEdit(barcode) {
    const item = allItems.find((entry) => entry.barcode_id === barcode);
    if (!item) {
        showToast('Item not found', 'error');
        return;
    }

    currentEditBarcode = barcode;
    modalBarcode.value = item.barcode_id;
    modalName.value = item.name || '';
    modalPrice.value = item.price;
    modalStock.value = item.stock;

    modal.style.display = 'flex';
}

function closeModal() {
    modal.style.display = 'none';
    currentEditBarcode = null;
}

function deleteItem(barcode) {
    if (!window.confirm(`Are you sure you want to delete item ${barcode}?`)) {
        return;
    }

    fetch(`/api/delete_item/${encodeURIComponent(barcode)}`, {
        method: 'DELETE',
    })
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) {
                throw new Error(data.message);
            }
            showToast('Item deleted successfully!', 'success');
            loadInventory();
        })
        .catch((error) => {
            console.error('Delete failed:', error);
            showToast(error.message || 'Failed to delete item', 'error');
        });
}

function exportToCsv() {
    if (!allItems.length) {
        showToast('No items to export', 'warning');
        return;
    }

    const header = 'Barcode ID,Name,Price,Stock,Value,Created At,Updated At\n';
    const rows = allItems
        .map((item) => {
            const value = item.price * item.stock;
            const name = (item.name || '').replace(/"/g, '""');
            return `"${item.barcode_id}","${name}",${item.price},${item.stock},${value},"${item.created_at}","${item.updated_at}"`;
        })
        .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inventory_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    showToast('Inventory exported successfully!', 'success');
}
