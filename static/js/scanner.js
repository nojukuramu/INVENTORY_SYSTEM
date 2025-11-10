import { isGoodBarcodeRead, showToast } from './utils.js';

export function createScanner({
    target,
    onDetected,
    onStart,
    onStop,
    area = { top: '20%', right: '10%', left: '10%', bottom: '20%' },
    facingMode = 'environment',
} = {}) {
    const targetElement = typeof target === 'string' ? document.querySelector(target) : target;

    if (!targetElement) {
        throw new Error('Scanner target element not found');
    }

    let active = false;

    const start = () => {
        if (active) {
            return;
        }

        if (!window.Quagga) {
            showToast('Scanner library not loaded', 'error');
            return;
        }

        window.Quagga.init(
            {
                inputStream: {
                    name: 'Live',
                    type: 'LiveStream',
                    target: targetElement,
                    constraints: {
                        width: 1280,
                        height: 720,
                        facingMode,
                    },
                    area,
                },
                locator: {
                    patchSize: 'medium',
                    halfSample: true,
                },
                numOfWorkers: navigator.hardwareConcurrency || 4,
                frequency: 10,
                decoder: {
                    readers: [
                        'code_128_reader',
                        'ean_reader',
                        'ean_8_reader',
                        'code_39_reader',
                        'code_39_vin_reader',
                        'codabar_reader',
                        'upc_reader',
                        'upc_e_reader',
                        'i2of5_reader',
                    ],
                    multiple: false,
                },
                locate: true,
            },
            (error) => {
                if (error) {
                    showToast(`Failed to start camera: ${error.message}`, 'error');
                    console.error(error);
                    return;
                }

                window.Quagga.start();
                active = true;
                if (onStart) {
                    onStart();
                }
            },
        );

        window.Quagga.onDetected(handleDetected);
    };

    const stop = (reason) => {
        if (!active || !window.Quagga) {
            return;
        }

        window.Quagga.stop();
        window.Quagga.offDetected(handleDetected);
        active = false;
        if (onStop) {
            onStop(reason);
        }
    };

    const handleDetected = (result) => {
        if (!isGoodBarcodeRead(result)) {
            return;
        }

        const code = result.codeResult?.code;
        if (!code) {
            return;
        }

        if (typeof onDetected === 'function') {
            onDetected(code);
        }
    };

    return {
        start,
        stop,
        isActive: () => active,
    };
}
