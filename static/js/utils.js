export function showToast(message, type = 'success', timeout = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.style.display = 'block';

    window.setTimeout(() => {
        toast.style.display = 'none';
    }, timeout);
}

export function formatCurrency(amount) {
    const value = Number.parseFloat(amount);
    if (Number.isNaN(value)) {
        return '$0.00';
    }
    return `$${value.toFixed(2)}`;
}

export function formatDate(dateString) {
    if (!dateString) {
        return '';
    }

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
}

export function isGoodBarcodeRead(result) {
    if (!result || !result.codeResult) {
        return false;
    }

    if (result.codeResult.decodedCodes && result.codeResult.decodedCodes.length < 5) {
        return false;
    }

    if (result.codeResult.decodedCodes) {
        let totalErrors = 0;
        let errorCount = 0;

        result.codeResult.decodedCodes.forEach((code) => {
            if (code.error !== undefined) {
                totalErrors += code.error;
                errorCount += 1;
            }
        });

        if (errorCount > 0) {
            const avgError = totalErrors / errorCount;
            if (avgError > 0.1) {
                return false;
            }
        }
    }

    return true;
}

export function toggleSections({ radioSelector, targets }) {
    const radios = document.querySelectorAll(radioSelector);
    if (!radios.length) {
        return;
    }

    const handleToggle = (value) => {
        Object.entries(targets).forEach(([key, element]) => {
            const target = typeof element === 'string' ? document.querySelector(element) : element;
            if (!target) {
                return;
            }
            target.style.display = key === value ? 'block' : 'none';
        });
    };

    radios.forEach((radio) => {
        radio.addEventListener('change', (event) => handleToggle(event.target.value));
        if (radio.checked) {
            handleToggle(radio.value);
        }
    });
}
