import { createApi } from './api.js';
import { createUi } from './ui.js';

async function startApp() {
    const api = createApi('http://localhost:3001');
    const ui = createUi(document);
    const settingsKey = 'task8-9-settings';
    const settings = { filters: { category_id: '', type: '', from: '', to: '' }, theme: 'light' };
    let categories = [];
    let transactions = [];
    let editingId = null;
    let latestRequest = 0;

    try {
        const saved = JSON.parse(localStorage.getItem(settingsKey));

        for (const name of Object.keys(settings.filters)) {
            const value = saved?.filters?.[name];
            if (typeof value === 'string') {
                settings.filters[name] = value;
            }
        }

        settings.theme = saved?.theme === 'dark' ? 'dark' : 'light';
    } catch (error) {
        console.warn('Не удалось прочитать настройки интерфейса:', error);
    }

    function saveSettings() {
        try {
            localStorage.setItem(settingsKey, JSON.stringify(settings));
        } catch (error) {
            console.warn('Не удалось сохранить настройки интерфейса:', error);
        }
    }

    async function refreshTransactions() {
        const requestNumber = ++latestRequest;

        try {
            const result = await api.getTransactions(settings.filters);

            if (requestNumber === latestRequest) {
                transactions = result;
                ui.renderTransactions(transactions);
            }
        } catch (error) {
            if (requestNumber === latestRequest) {
                throw error;
            }
        }
    }

    function onAction(element, eventName, action) {
        element.addEventListener(eventName, async (event) => {
            event.preventDefault();
            ui.showError('');

            try {
                await action(event);
            } catch (error) {
                ui.showError(error.message);
            }
        });
    }

    function resetEditor() {
        editingId = null;
        ui.setEditor(null, categories);
    }

    async function applyFilters() {
        const filters = Object.fromEntries(new FormData(ui.filterForm));

        if (filters.from && filters.to && filters.from > filters.to) {
            throw new Error('Начальная дата позже конечной');
        }

        settings.filters = filters;
        saveSettings();
        await refreshTransactions();
    }

    ui.transactionForm.elements.type.addEventListener('change', () => ui.setTransactionCategories(categories));
    ui.cancelButton.addEventListener('click', resetEditor);
    ui.themeButton.addEventListener('click', () => {
        settings.theme = settings.theme === 'dark' ? 'light' : 'dark';
        ui.setTheme(settings.theme);
        saveSettings();
    });

    onAction(ui.filterForm, 'submit', applyFilters);
    onAction(ui.resetFilters, 'click', async () => {
        ui.filterForm.reset();
        await applyFilters();
    });

    onAction(ui.categoryForm, 'submit', async (event) => {
        const { name, type } = Object.fromEntries(new FormData(ui.categoryForm));

        if (!name.trim()) {
            throw new Error('Введите название категории');
        }

        const button = event.submitter ?? ui.categoryForm.querySelector('button[type="submit"]');
        button.disabled = true;

        try {
            const category = await api.createCategory({ name: name.trim(), type });
            categories.push(category);
            ui.setCategories(categories);
            ui.categoryForm.reset();
        } finally {
            button.disabled = false;
        }
    });

    onAction(ui.transactionForm, 'submit', async () => {
        const fields = Object.fromEntries(new FormData(ui.transactionForm));
        const amount = Number(fields.amount);
        const categoryId = Number(fields.category_id);

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error('Сумма должна быть числом больше нуля');
        }

        if (!categoryId || !fields.date) {
            throw new Error('Выберите категорию и дату');
        }

        const data = { amount, category_id: categoryId, date: fields.date, comment: fields.comment.trim() || null };
        const id = editingId;
        ui.transactionSubmit.disabled = true;

        try {
            if (id === null) {
                await api.createTransaction(data);
            } else {
                await api.updateTransaction(id, data);
            }

            if (editingId === id) {
                resetEditor();
            }

            await refreshTransactions();
        } finally {
            ui.transactionSubmit.disabled = false;
        }
    });

    onAction(ui.transactionList, 'click', async (event) => {
        const button = event.target.closest('button[data-action]');

        if (!button) {
            return;
        }

        const id = Number(button.dataset.id);

        if (button.dataset.action === 'edit') {
            const transaction = transactions.find((item) => item.id === id);
            editingId = id;
            ui.setEditor(transaction, categories);
            return;
        }

        button.disabled = true;

        try {
            await api.deleteTransaction(id);

            if (editingId === id) {
                resetEditor();
            }

            await refreshTransactions();
        } finally {
            button.disabled = false;
        }
    });

    ui.setTheme(settings.theme);
    resetEditor();

    try {
        categories = await api.getCategories();
        ui.setCategories(categories);
        ui.setFilters(settings.filters);
        await refreshTransactions();
    } catch (error) {
        ui.renderTransactions([]);
        ui.showError(error.message);
    }
}

startApp();