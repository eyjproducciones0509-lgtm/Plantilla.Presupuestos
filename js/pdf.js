function getJsPDFConstructor() {
    if (typeof jsPDF !== 'undefined') {
        return jsPDF;
    }
    if (window.jspdf && typeof window.jspdf.jsPDF !== 'undefined') {
        return window.jspdf.jsPDF;
    }
    return undefined;
}

function ensureTemplateIframe() {
    let iframe = document.querySelector('#pdf-template-iframe');
    if (iframe) {
        return Promise.resolve(iframe);
    }

    iframe = document.createElement('iframe');
    iframe.id = 'pdf-template-iframe';
    iframe.src = 'template.html';
    iframe.style.position = 'absolute';
    iframe.style.left = '-9999px';
    iframe.style.top = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    return new Promise(resolve => {
        iframe.addEventListener('load', () => resolve(iframe), { once: true });
    });
}

function formatDateForPdf(dateString) {
    if (!dateString) return '____ / ____ / ____';
    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

async function fillTemplateIframe(data, iframe) {
    const templateWindow = iframe.contentWindow;
    if (!templateWindow || typeof templateWindow.populateTemplateData !== 'function') {
        throw new Error('No se pudo cargar la plantilla de presupuesto.');
    }

    const payload = {
        ...data,
        budgetDate: formatDateForPdf(data.budgetDate).replace(/ /g, ''),
    };

    templateWindow.populateTemplateData(payload);
}

async function createBudgetPdf() {
    const JsPDFConstructor = getJsPDFConstructor();
    if (!JsPDFConstructor) {
        throw new Error('jsPDF no está cargado. Recarga la página.');
    }

    const data = Presupuesto.getFormData();
    const iframe = await ensureTemplateIframe();
    await fillTemplateIframe(data, iframe);

    const templateDocument = iframe.contentDocument;
    const templateElement = templateDocument.querySelector('.template-page');
    if (!templateElement) {
        throw new Error('No se encontró la plantilla de presupuesto en template.html.');
    }

    const templateWindow = iframe.contentWindow;
    if (!templateWindow || typeof templateWindow.html2canvas === 'undefined') {
        throw new Error('html2canvas no está cargado en la plantilla. Recarga la página.');
    }

    const canvas = await templateWindow.html2canvas(templateElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
    });
    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const pdf = new JsPDFConstructor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pageWidth) / imgProps.width;
    pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pdfHeight);
    return pdf;
}

async function generateBudgetPdfFile() {
    const pdf = await createBudgetPdf();
    return pdf;
}

async function downloadBudgetPdf() {
    const pdf = await generateBudgetPdfFile();
    const filename = `Presupuesto-${document.querySelector('#client-company').value || 'SinNombre'}.pdf`;
    pdf.save(filename);
}
