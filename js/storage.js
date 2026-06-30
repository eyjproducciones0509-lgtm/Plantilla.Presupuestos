const Storage = {
    key: 'ej-presupuesto-data',

    save(data) {
        localStorage.setItem(this.key, JSON.stringify(data));
    },

    load() {
        const saved = localStorage.getItem(this.key);
        return saved ? JSON.parse(saved) : null;
    },

    clear() {
        localStorage.removeItem(this.key);
    }
};
