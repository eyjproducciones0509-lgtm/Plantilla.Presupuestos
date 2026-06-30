function populateTemplateData(data) {
    document.querySelector('#template-budget-number').textContent = data.budgetNumber || '0000-000001';
    document.querySelector('#template-budget-date').textContent = formatDateForPdf(data.budgetDate);
    document.querySelector('#template-client-company').textContent = data.clientCompany || '---';
    document.querySelector('#template-contact-name').textContent = data.contactName || '---';
    document.querySelector('#template-client-phone').textContent = data.clientPhone || '---';
    document.querySelector('#template-client-email').textContent = data.clientEmail || '---';
    document.querySelector('#template-event-name').textContent = data.eventName || '---';
    document.querySelector('#template-event-date').textContent = formatDateForPdf(data.eventDate);
    document.querySelector('#template-event-location').textContent = data.eventLocation || '---';
    document.querySelector('#template-event-time').textContent = data.eventTime || '---';
    document.querySelector('#template-guest-count').textContent = data.guestCount || '0';
    document.querySelector('#template-services-list').innerHTML = createTemplateServiceRowsHtml(data.services);
    document.querySelector('#template-payment-cash').textContent = data.paymentCash ? '✓' : '';
    document.querySelector('#template-payment-transfer').textContent = data.paymentTransfer ? '✓' : '';
    document.querySelector('#template-payment-mercado').textContent = data.paymentMercado ? '✓' : '';
    document.querySelector('#template-payment-other').textContent = data.paymentOther ? '✓' : '';
    document.querySelector('#template-payment-other-text').textContent = data.paymentOther && data.paymentOtherText ? data.paymentOtherText : '';
    document.querySelector('#template-subtotal-value').textContent = formatCurrency(data.services.reduce((sum, item) => sum + item.price, 0));
    document.querySelector('#template-discount-value').textContent = formatCurrency(data.discount || 0);
    document.querySelector('#template-total-value').textContent = formatCurrency(Math.max(0, data.services.reduce((sum, item) => sum + item.price, 0) - (data.discount || 0)));
    document.querySelector('#template-notes-text').textContent = data.notes || '';
}

function createTemplateServiceRowsHtml(services) {
    if (!services || services.length === 0) {
        return '<div class="template-service-row"><span>Sin servicios cargados</span><strong>$ 0</strong></div>';
    }

    return services.map(service => {
        const description = service.description || '---';
        const price = service.price ? formatCurrency(service.price) : '$ 0';
        return `<div class="template-service-row"><span>${description}</span><strong>${price}</strong></div>`;
    }).join('');
}

function formatDateForPdf(dateString) {
    if (!dateString) return '____ / ____ / ____';
    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

window.populateTemplateData = populateTemplateData;

window.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem('ej-presupuesto-data');
    if (!saved) return;

    try {
        const data = JSON.parse(saved);
        populateTemplateData(data);
    } catch (error) {
        console.warn('No se pudo cargar el presupuesto en la plantilla', error);
    }
});
