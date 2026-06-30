const Presupuesto = {
    data: null,
    nodes: {},

    init() {
        this.cacheNodes();
        this.buildServiceRows();
        this.bindEvents();
        this.loadData();
        this.updateTotal();
        if (!this.nodes.budgetDate.value) {
            this.nodes.budgetDate.value = getTodayDate();
        }
    },

    cacheNodes() {
        this.nodes = {
            form: UI.query('#budget-form'),
            budgetDate: UI.query('#budget-date'),
            clientCompany: UI.query('#client-company'),
            contactName: UI.query('#contact-name'),
            clientPhone: UI.query('#client-phone'),
            clientEmail: UI.query('#client-email'),
            eventName: UI.query('#event-name'),
            eventDate: UI.query('#event-date'),
            eventLocation: UI.query('#event-location'),
            eventTime: UI.query('#event-time'),
            guestCount: UI.query('#guest-count'),
            servicesList: UI.query('#services-list'),
            addService: UI.query('#add-service'),
            discountValue: UI.query('#discount-value'),
            subtotalValue: UI.query('#subtotal-value'),
            totalValue: UI.query('#total-value'),
            paymentOther: UI.query('#payment-other'),
            paymentOtherText: UI.query('#payment-other-text'),
            saveButton: UI.query('#save-button'),
            downloadButton: UI.query('#download-button'),
            clearButton: UI.query('#clear-button')
        };
    },

    bindEvents() {
        const allInputs = [
            this.nodes.budgetDate,
            this.nodes.clientCompany,
            this.nodes.contactName,
            this.nodes.clientPhone,
            this.nodes.clientEmail,
            this.nodes.eventName,
            this.nodes.eventDate,
            this.nodes.eventLocation,
            this.nodes.eventTime,
            this.nodes.guestCount,
            this.nodes.discountValue,
            this.nodes.paymentOtherText
        ];

        allInputs.forEach(input => {
            input.addEventListener('input', () => {
                this.updateTotal();
                this.saveData();
            });
        });

        this.nodes.paymentOther.addEventListener('change', () => {
            this.nodes.paymentOtherText.disabled = !this.nodes.paymentOther.checked;
            if (!this.nodes.paymentOther.checked) {
                this.nodes.paymentOtherText.value = '';
            }
            this.saveData();
        });

        this.nodes.addService.addEventListener('click', () => {
            this.addServiceRow();
            this.saveData();
        });

        this.nodes.saveButton.addEventListener('click', () => {
            this.saveData();
            showValidationMessage('Datos guardados localmente.');
        });

        this.nodes.downloadButton.addEventListener('click', () => {
            this.saveData();
            window.open('./Prueba/index.html', '_blank', 'noopener,noreferrer');
            showValidationMessage('Generando PDF desde la plantilla…');
        });



        this.nodes.clearButton.addEventListener('click', () => {
            if (confirm('¿Deseas limpiar todos los datos del presupuesto?')) {
                this.clearForm();
            }
        });
    },

    buildServiceRows() {
        for (let i = 0; i < 1; i += 1) {
            this.addServiceRow();
        }
    },

    addServiceRow(service = {}) {
        const serviceInput = document.createElement('input');
        serviceInput.type = 'text';
        serviceInput.className = 'service-description';
        serviceInput.placeholder = 'Servicio';
        serviceInput.value = service.description || '';

        const priceInput = document.createElement('input');
        priceInput.type = 'text';
        priceInput.className = 'service-price';
        priceInput.placeholder = '$ 0';
        priceInput.value = service.price != null ? formatCurrencyInput(service.price) : '';

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.textContent = 'Eliminar';
        removeButton.className = 'secondary-button';

        const rowContainer = document.createElement('div');
        rowContainer.className = 'service-row';
        rowContainer.appendChild(serviceInput);
        rowContainer.appendChild(priceInput);
        rowContainer.appendChild(removeButton);

        [serviceInput, priceInput].forEach(input => {
            input.addEventListener('input', () => {
                this.updateTotal();
                this.saveData();
            });
        });

        removeButton.addEventListener('click', () => {
            rowContainer.remove();
            this.updateTotal();
            this.saveData();
        });

        this.nodes.servicesList.appendChild(rowContainer);
        this.updateTotal();
    },

    getServiceRows() {
        return Array.from(this.nodes.servicesList.querySelectorAll('.service-row')).map(row => ({
            description: row.querySelector('.service-description').value.trim(),
            price: parseCurrencyValue(row.querySelector('.service-price').value)
        })).filter(item => item.description || item.price > 0);
    },

    updateTotal() {
        const services = this.getServiceRows();
        const subtotal = services.reduce((sum, item) => sum + item.price, 0);
        const discount = Number(this.nodes.discountValue.value) || 0;
        const total = Math.max(0, subtotal - discount);

        this.nodes.subtotalValue.textContent = formatCurrency(subtotal);
        this.nodes.totalValue.textContent = formatCurrency(total);
    },

    getFormData() {
        return {
            budgetNumber: UI.query('#budget-number').value.trim(),
            budgetDate: this.nodes.budgetDate.value,
            clientCompany: this.nodes.clientCompany.value.trim(),
            contactName: this.nodes.contactName.value.trim(),
            clientPhone: this.nodes.clientPhone.value.trim(),
            clientEmail: this.nodes.clientEmail.value.trim(),
            eventName: this.nodes.eventName.value.trim(),
            eventDate: this.nodes.eventDate.value,
            eventLocation: this.nodes.eventLocation.value.trim(),
            eventTime: this.nodes.eventTime.value.trim(),
            guestCount: this.nodes.guestCount.value,
            services: this.getServiceRows(),
            discount: Number(this.nodes.discountValue.value) || 0,
            paymentCash: UI.query('#payment-cash').checked,
            paymentTransfer: UI.query('#payment-transfer').checked,
            paymentMercado: UI.query('#payment-mercado').checked,
            paymentOther: this.nodes.paymentOther.checked,
            paymentOtherText: this.nodes.paymentOtherText.value.trim(),
            notes: UI.query('#notes').value.trim()
        };
    },

    saveData() {
        Storage.save(this.getFormData());
    },

    loadData() {
        const stored = Storage.load();
        if (!stored) return;

        this.nodes.budgetDate.value = stored.budgetDate || this.nodes.budgetDate.value;
        this.nodes.clientCompany.value = stored.clientCompany || '';
        this.nodes.contactName.value = stored.contactName || '';
        this.nodes.clientPhone.value = stored.clientPhone || '';
        this.nodes.clientEmail.value = stored.clientEmail || '';
        this.nodes.eventName.value = stored.eventName || '';
        this.nodes.eventDate.value = stored.eventDate || '';
        this.nodes.eventLocation.value = stored.eventLocation || '';
        this.nodes.eventTime.value = stored.eventTime || '';
        this.nodes.guestCount.value = stored.guestCount || '';
        this.nodes.discountValue.value = stored.discount || 0;
        UI.query('#payment-cash').checked = stored.paymentCash || false;
        UI.query('#payment-transfer').checked = stored.paymentTransfer || false;
        UI.query('#payment-mercado').checked = stored.paymentMercado || false;
        this.nodes.paymentOther.checked = stored.paymentOther || false;
        this.nodes.paymentOtherText.disabled = !this.nodes.paymentOther.checked;
        this.nodes.paymentOtherText.value = stored.paymentOtherText || '';
        UI.query('#notes').value = stored.notes || '';

        if (stored.services && stored.services.length) {
            this.nodes.servicesList.innerHTML = '';
            stored.services.forEach(service => this.addServiceRow(service));
        }
    },

    clearForm() {
        this.nodes.form.reset();
        this.nodes.servicesList.innerHTML = '';
        this.buildServiceRows();
        this.updateTotal();
        Storage.clear();
        showValidationMessage('Formulario limpiado.');
    }
};
