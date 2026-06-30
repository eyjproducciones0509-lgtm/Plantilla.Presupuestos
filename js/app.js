document.addEventListener('DOMContentLoaded', () => {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./service-worker.js').catch(() => {
            console.warn('No se pudo registrar el service worker.');
        });
    }

    // Iniciar la aplicación sin depender de jsPDF inmediato.
    Presupuesto.init();
});
