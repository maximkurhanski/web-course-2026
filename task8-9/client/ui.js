export function createUi(doc) {
    const transactionForm = doc.querySelector('#transaction-form');
    const categoryForm = doc.querySelector('#category-form');
    const filterForm = doc.querySelector('#filter-form');
    const transactionList = doc.querySelector('#transaction-list');
    const themeButton = doc.querySelector('#theme-button');
    const cancelButton = doc.querySelector('#cancel-edit');
    const transactionSubmit = doc.querySelector('#transaction-submit');
    const resetFilters = doc.querySelector('#reset-filters');
    const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

    function replaceOptions(select, categories, placeholder) {
        const previousValue = select.value;
        const options = categories.map(({ id, name }) => new Option(name, String(id)));
        select.replaceChildren(new Option(placeholder, ''), ...options);
        select.value = options.some((option) => option.value === previousValue) ? previousValue : '';
    }

    function setTransactionCategories(categories) {
        const type = transactionForm.elements.type.value;
        replaceOptions(transactionForm.elements.category_id,
            categories.filter((category) => category.type === type), 'Выберите категорию');
    }

    function setCategories(categories) {
        setTransactionCategories(categories);
        replaceOptions(filterForm.elements.category_id, categories, 'Все категории');
    }

    function setFilters(filters) {
        for (const [name, value] of Object.entries(filters)) {
            filterForm.elements[name].value = value;
        }
    }

    function setEditor(transaction, categories) {
        transactionForm.reset();
        cancelButton.hidden = !transaction;
        doc.querySelector('#transaction-heading').textContent = transaction ? 'Редактирование операции' : 'Новая операция';
        transactionSubmit.textContent = transaction ? 'Сохранить изменения' : 'Добавить операцию';

        if (transaction) {
            transactionForm.elements.amount.value = transaction.amount;
            transactionForm.elements.type.value = transaction.type;
            transactionForm.elements.date.value = transaction.date;
            transactionForm.elements.comment.value = transaction.comment ?? '';
        } else {
            const now = new Date();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            transactionForm.elements.date.value = `${now.getFullYear()}-${month}-${day}`;
        }

        setTransactionCategories(categories);
        transactionForm.elements.category_id.value = transaction ? String(transaction.category_id) : '';

        if (transaction) {
            transactionForm.elements.amount.focus();
        }
    }

    function renderSummary(transactions) {
        let income = 0;
        let expense = 0;

        for (const transaction of transactions) {
            if (transaction.type === 'income') {
                income += transaction.amount;
            } else {
                expense += transaction.amount;
            }
        }

        const balance = income - expense;
        doc.querySelector('#total-income').textContent = numberFormat.format(income);
        doc.querySelector('#total-expense').textContent = numberFormat.format(expense);
        doc.querySelector('#balance').textContent = numberFormat.format(balance === 0 ? 0 : balance);
    }

    function renderTransactions(transactions) {
        transactionList.replaceChildren();

        for (const transaction of transactions) {
            const row = transactionList.insertRow();
            row.insertCell().textContent = transaction.date;
            row.insertCell().textContent = transaction.category_name;
            row.insertCell().textContent = transaction.comment || '—';

            const amount = row.insertCell();
            amount.className = transaction.type;
            const sign = transaction.type === 'income' ? '+' : '−';
            amount.textContent = `${sign}${numberFormat.format(transaction.amount)}`;

            const actions = doc.createElement('div');
            actions.className = 'actions';

            for (const [action, label] of [['edit', 'Изменить'], ['delete', 'Удалить']]) {
                const button = doc.createElement('button');
                button.type = 'button';
                button.dataset.action = action;
                button.dataset.id = transaction.id;
                button.textContent = label;
                actions.append(button);
            }

            row.insertCell().append(actions);
        }

        const hasTransactions = transactions.length > 0;
        doc.querySelector('#table-wrap').hidden = !hasTransactions;
        const emptyMessage = doc.querySelector('#empty-message');
        emptyMessage.hidden = hasTransactions;
        emptyMessage.textContent = 'Операций нет';
        renderSummary(transactions);
    }

    function setTheme(theme) {
        const isDark = theme === 'dark';
        doc.documentElement.dataset.theme = theme;
        themeButton.setAttribute('aria-pressed', String(isDark));
        themeButton.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
    }

    function showError(message) {
        const errorMessage = doc.querySelector('#error-message');
        errorMessage.textContent = message;
        errorMessage.hidden = !message;
    }

    return {
        transactionForm, categoryForm, filterForm, transactionList, themeButton, cancelButton,
        transactionSubmit, resetFilters, setTransactionCategories, setCategories, setFilters,
        setEditor, renderTransactions, setTheme, showError
    };
}