function formatCurrency(value) {
    const number = Number(value) || 0;
    return number.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' });
}

function formatCurrencyInput(value) {
    const number = Number(value) || 0;
    return `$ ${number.toLocaleString('es-AR', { maximumFractionDigits: 2 })}`;
}

function parseCurrencyValue(value) {
    const cleaned = String(value || '').replace(/[^0-9.-]/g, '');
    const number = Number(cleaned);
    return Number.isFinite(number) ? number : 0;
}


function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}
