const STORAGE_KEY = 'ej-presupuesto-data';

function formatDateForDisplay(dateString) {
    if (!dateString) return '__/__/____';
    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatCurrency(value) {
    const number = Number(value) || 0;
    return number.toLocaleString('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 2
    });
}

function getStoredBudgetData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : null;
    } catch (error) {
        console.warn('No se pudo leer el presupuesto guardado.', error);
        return null;
    }
}

function populateServices(services) {
    const servicesBody = document.querySelector('#servicesBody');
    if (!servicesBody) return;

    const rows = services && services.length ? services : [];
    const templateRows = Array.from(servicesBody.querySelectorAll('tr'));

    templateRows.forEach((row, index) => {
        const descriptionCell = row.querySelector('td:first-child');
        const amountCell = row.querySelector('td.money');

        if (!descriptionCell || !amountCell) return;

        const service = rows[index] || {};
        descriptionCell.textContent = service.description || '';
        amountCell.textContent = service.price ? formatCurrency(service.price) : '';
    });
}

function populateBudgetData(data = {}) {
    const safeData = data || {};
    const services = safeData.services || [];

    const subtotal = services.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const discount = Number(safeData.discount) || 0;
    const total = Math.max(0, subtotal - discount);

    document.querySelector('#direccion').textContent = 'Buenos Aires 3757';
    document.querySelector('#cuil').textContent = '20-26421224-4';
    document.querySelector('#telefonoEmpresa').textContent = '4647-2309';
    document.querySelector('#whatsappEmpresa').textContent = '11 3633-7398';
    document.querySelector('#correoEmpresa').textContent = 'eyj.producciones0509@gmail.com';

    document.querySelector('#numeroPresupuesto').textContent = safeData.budgetNumber || '0000-000001';
    document.querySelector('#fechaActual').textContent = formatDateForDisplay(safeData.budgetDate || '');

    document.querySelector('#cliente').textContent = safeData.clientCompany || '';
    document.querySelector('#contacto').textContent = safeData.contactName || '';
    document.querySelector('#telefono').textContent = safeData.clientPhone || '';
    document.querySelector('#correo').textContent = safeData.clientEmail || '';

    document.querySelector('#evento').textContent = safeData.eventName || '';
    document.querySelector('#fechaEvento').textContent = formatDateForDisplay(safeData.eventDate || '');
    document.querySelector('#lugar').textContent = safeData.eventLocation || '';
    document.querySelector('#horario').textContent = safeData.eventTime || '';
    document.querySelector('#cantidadInvitados').textContent = safeData.guestCount || '';

    populateServices(services);

    document.querySelector('#contado').checked = Boolean(safeData.paymentCash);
    document.querySelector('#transferencia').checked = Boolean(safeData.paymentTransfer);
    document.querySelector('#mercadoPago').checked = Boolean(safeData.paymentMercado);
    document.querySelector('#otroPago').checked = Boolean(safeData.paymentOther);
    document.querySelector('#otroMetodo').textContent = safeData.paymentOther && safeData.paymentOtherText ? safeData.paymentOtherText : '';

    document.querySelector('#subtotal').textContent = formatCurrency(subtotal);
    document.querySelector('#descuento').textContent = formatCurrency(discount);
    document.querySelector('#total').textContent = formatCurrency(total);

    document.querySelector('#observaciones').textContent = safeData.notes || '';
}

async function downloadBudgetPdf() {
    const data = getStoredBudgetData() || {};
    populateBudgetData(data);

    const page = document.querySelector('.page');
    if (!page) return;

    const canvas = await html2canvas(page, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        windowWidth: 1450,
        windowHeight: 2500
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pageHeightMm = pdf.internal.pageSize.getHeight();
    const imgHeightMm = (canvas.height * pdfWidth) / canvas.width;
    let position = 0;

    if (imgHeightMm > pageHeightMm) {
        const pageCount = Math.ceil(imgHeightMm / pageHeightMm);
        for (let i = 0; i < pageCount; i += 1) {
            const sliceHeight = Math.min(pageHeightMm, imgHeightMm - position);
            const pageCanvas = document.createElement('canvas');
            pageCanvas.width = canvas.width;
            pageCanvas.height = Math.round((sliceHeight * canvas.width) / pdfWidth);
            const ctx = pageCanvas.getContext('2d');
            ctx.drawImage(canvas, 0, Math.round((position / pdfWidth) * canvas.width), canvas.width, pageCanvas.height, 0, 0, canvas.width, pageCanvas.height);
            const pageImgData = pageCanvas.toDataURL('image/png');
            if (i > 0) {
                pdf.addPage();
            }
            pdf.addImage(pageImgData, 'PNG', 0, 0, pdfWidth, pageHeightMm);
            position += pageHeightMm;
        }
    } else {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeightMm);
    }

    pdf.save(`Presupuesto-${data.clientCompany || 'SinNombre'}.pdf`);

    localStorage.removeItem(STORAGE_KEY);

    window.setTimeout(() => {
        if (window.opener) {
            window.close();
        }
    }, 1200);
}

document.addEventListener('DOMContentLoaded', () => {
    const data = getStoredBudgetData();
    populateBudgetData(data || {});

    if (data) {
        downloadBudgetPdf();
    }
});
