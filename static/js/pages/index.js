import { createScanner } from '../scanner.js';
import { formatCurrency, showToast, toggleSections } from '../utils.js';

const startButton = document.getElementById('start-scanner');
const stopButton = document.getElementById('stop-scanner');
const barcodeInput = document.getElementById('barcode-input');
const lookupButton = document.getElementById('lookup-btn');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-btn');
const resultsList = document.getElementById('results-list');
const resultsSection = document.getElementById('search-results');
const itemDisplay = document.getElementById('item-display');
let lastScannedCode = null;
let lastScanTime = 0;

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
        if (reason !== 'manual' && reason !== 'navigate') {
            showToast('Scanner stopped', 'warning');
        }
    },
    onDetected: (code) => {
        const now = Date.now();
        if (code === lastScannedCode && now - lastScanTime <= 2000) {
            return;
        }

        lastScannedCode = code;
        lastScanTime = now;
        playBeep();
        showToast(`Barcode detected: ${code}`, 'success');
        lookupItem(code);
    },
});

toggleSections({
    radioSelector: 'input[name="input-method"]',
    targets: {
        camera: document.getElementById('camera-section'),
        manual: document.getElementById('manual-section'),
    },
});

document.querySelectorAll('input[name="input-method"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
        if (event.target.value === 'manual') {
            scanner.stop('manual');
        }
    });
});

startButton.addEventListener('click', () => {
    try {
        scanner.start();
    } catch (error) {
        console.error(error);
        showToast('Unable to start scanner', 'error');
    }
});

stopButton.addEventListener('click', () => {
    scanner.stop('user');
});

lookupButton.addEventListener('click', () => {
    const barcode = barcodeInput.value.trim();
    if (!barcode) {
        showToast('Please enter a barcode', 'warning');
        return;
    }
    lookupItem(barcode);
});

barcodeInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        lookupButton.click();
    }
});

searchButton.addEventListener('click', () => {
    performSearch();
});

searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        performSearch();
    }
});

resultsList.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-barcode]');
    if (!button) {
        return;
    }

    lookupItem(button.dataset.barcode);
});

function lookupItem(barcode) {
    fetch(`/api/get_item/${encodeURIComponent(barcode)}`)
        .then((response) => response.json())
        .then((data) => {
            if (data.success) {
                renderItem(data.item);
            } else {
                itemDisplay.style.display = 'none';
                showToast(data.message, 'error');
            }
        })
        .catch((error) => {
            console.error('Lookup failed:', error);
            showToast('Failed to lookup item', 'error');
        });
}

function performSearch() {
    const query = searchInput.value.trim();
    if (!query) {
        showToast('Please enter a search term', 'warning');
        return;
    }

    fetch(`/api/search_item?q=${encodeURIComponent(query)}`)
        .then((response) => response.json())
        .then((data) => {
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
                <td><button class="btn btn-small" data-barcode="${item.barcode_id}">View</button></td>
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
}

function renderItem(item) {
    document.getElementById('item-price').textContent = formatCurrency(item.price);
    document.getElementById('item-barcode').textContent = item.barcode_id;
    document.getElementById('item-name').textContent = item.name || 'N/A';
    document.getElementById('item-stock').textContent = item.stock;
    itemDisplay.style.display = 'block';
    itemDisplay.scrollIntoView({ behavior: 'smooth' });
}

function playBeep() {
    const audio = new Audio(
        'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiP1O/QdiwEKHnF8NuQPgoUXrLp7KdWEwtHnt/yvmwhBjmO0+/PdSsFKHnF8NuPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPgoUXrLp7KdWEwtHnt/yv2wiBzmO0+/PdSsFKHnF79uPPg=='
    );
    audio.play().catch(() => {});
}

window.addEventListener('beforeunload', () => {
    scanner.stop('navigate');
});
