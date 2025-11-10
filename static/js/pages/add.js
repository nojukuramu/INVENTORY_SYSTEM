import { createScanner } from '../scanner.js';
import { showToast } from '../utils.js';

const startButton = document.getElementById('start-scanner');
const stopButton = document.getElementById('stop-scanner');
const barcodeInput = document.getElementById('barcode');
const nameInput = document.getElementById('name');
const priceInput = document.getElementById('price');
const stockInput = document.getElementById('stock');
const form = document.getElementById('add-form');
const resetButton = document.getElementById('reset-btn');

const scanner = createScanner({
    target: '#scanner-video',
    onStart: () => {
        startButton.style.display = 'none';
        stopButton.style.display = 'inline-block';
        showToast('Scanner started - point camera at barcode', 'success');
    },
    onStop: (reason) => {
        startButton.style.display = 'inline-block';
        stopButton.style.display = 'none';
        if (reason === 'user') {
            showToast('Scanner stopped', 'warning');
        }
    },
    onDetected: (code) => {
        barcodeInput.value = code;
        showToast(`Barcode scanned: ${code}`, 'success');
        scanner.stop('auto');
        nameInput.focus();
    },
});

document.querySelectorAll('input[name="barcode-method"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
        const cameraSection = document.getElementById('camera-section');
        if (event.target.value === 'camera') {
            cameraSection.style.display = 'block';
        } else {
            scanner.stop('manual');
            cameraSection.style.display = 'none';
        }
    });

    if (radio.checked && radio.value === 'manual') {
        document.getElementById('camera-section').style.display = 'none';
    }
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

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const payload = {
        barcode_id: barcodeInput.value.trim(),
        name: nameInput.value.trim(),
        price: Number.parseFloat(priceInput.value),
        stock: Number.parseInt(stockInput.value, 10) || 0,
    };

    if (!payload.barcode_id) {
        showToast('Barcode ID is required', 'error');
        return;
    }

    if (Number.isNaN(payload.price) || payload.price < 0) {
        showToast('Please enter a valid price', 'error');
        return;
    }

    if (payload.stock < 0) {
        showToast('Stock cannot be negative', 'error');
        return;
    }

    fetch('/api/add_item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) {
                throw new Error(data.message);
            }

            showToast('Item added successfully!', 'success');
            form.reset();
            stockInput.value = '0';
            barcodeInput.focus();
        })
        .catch((error) => {
            console.error('Add item failed:', error);
            showToast(error.message || 'Failed to add item', 'error');
        });
});

resetButton.addEventListener('click', () => {
    form.reset();
    stockInput.value = '0';
    barcodeInput.focus();
    showToast('Form reset', 'warning');
});

barcodeInput.focus();

window.addEventListener('beforeunload', () => {
    scanner.stop('navigate');
});
