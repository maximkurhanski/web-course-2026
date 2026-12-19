function isValidId(value) {
    return typeof value === 'string'
        && /^[1-9]\d*$/.test(value)
        && Number.isSafeInteger(Number(value));
}

function isValidDate(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);
    return Number.isFinite(parsedDate.getTime())
        && parsedDate.toISOString().slice(0, 10) === date;
}

function createTransactionsController(transactionsModel, categoriesModel) {
    function validateTransaction(body) {
        const { amount, category_id, date, comment = null } = body ?? {};

        if (!Number.isFinite(amount) || amount <= 0) {
            return { error: 'Сумма должна быть числом больше нуля' };
        }

        if (!Number.isSafeInteger(category_id) || category_id <= 0
            || !categoriesModel.findById(category_id)) {
            return { error: 'Выберите существующую категорию' };
        }

        if (!isValidDate(date)) {
            return { error: 'Введите корректную дату в формате ГГГГ-ММ-ДД' };
        }

        if (comment !== null && typeof comment !== 'string') {
            return { error: 'Комментарий должен быть строкой' };
        }

        return { data: { amount, category_id, date, comment } };
    }

    function getTransactions(req, res) {
        try {
            const { category_id, type, from, to } = req.query;

            if (category_id !== undefined && !isValidId(category_id)) {
                return res.status(400).json({ error: 'Некорректный ID категории' });
            }

            if (type !== undefined && type !== 'income' && type !== 'expense') {
                return res.status(400).json({ error: 'Тип должен быть income или expense' });
            }

            if ((from !== undefined && !isValidDate(from))
                || (to !== undefined && !isValidDate(to))) {
                return res.status(400).json({ error: 'Введите корректные даты в формате ГГГГ-ММ-ДД' });
            }

            if (from !== undefined && to !== undefined && from > to) {
                return res.status(400).json({ error: 'Начальная дата позже конечной' });
            }

            const transactions = transactionsModel.findAll({
                categoryId: category_id === undefined ? undefined : Number(category_id),
                type,
                from,
                to
            });

            return res.status(200).json(transactions);
        } catch (error) {
            console.error('Ошибка при чтении операций:', error);
            return res.status(500).json({ error: 'Не удалось получить операции' });
        }
    }

    function createTransaction(req, res) {
        try {
            const validation = validateTransaction(req.body);

            if (validation.error) {
                return res.status(400).json({ error: validation.error });
            }

            const transaction = transactionsModel.create(validation.data);
            return res.status(201).json(transaction);
        } catch (error) {
            console.error('Ошибка при создании операции:', error);
            return res.status(500).json({ error: 'Не удалось создать операцию' });
        }
    }

    function updateTransaction(req, res) {
        try {
            if (!isValidId(req.params.id)) {
                return res.status(400).json({ error: 'Некорректный ID операции' });
            }

            const validation = validateTransaction(req.body);

            if (validation.error) {
                return res.status(400).json({ error: validation.error });
            }

            const transaction = transactionsModel.update(Number(req.params.id), validation.data);

            if (transaction === null) {
                return res.status(404).json({ error: 'Операция не найдена' });
            }

            return res.status(200).json(transaction);
        } catch (error) {
            console.error('Ошибка при обновлении операции:', error);
            return res.status(500).json({ error: 'Не удалось обновить операцию' });
        }
    }

    function deleteTransaction(req, res) {
        try {
            if (!isValidId(req.params.id)) {
                return res.status(400).json({ error: 'Некорректный ID операции' });
            }

            const removed = transactionsModel.remove(Number(req.params.id));

            if (!removed) {
                return res.status(404).json({ error: 'Операция не найдена' });
            }

            return res.status(204).end();
        } catch (error) {
            console.error('Ошибка при удалении операции:', error);
            return res.status(500).json({ error: 'Не удалось удалить операцию' });
        }
    }
    
    function getTransactionbyid(req, res) {
        try{
            if (!isValidId(req.params.id)) {
                return res.status(400).json({ error: 'Некорректный ID операции' });
            }
            const {id} = req.params;

            const transaction = transactionsModel.getbyid(id);
            return res.status(200).json(transaction)
        }
        catch(error){
            console.error('Ошибка при нахождении операции:', error);
            return res.status(500).json({ error: 'Не удалось найти операцию' });
        }
    }

    
    return { getTransactions, createTransaction, updateTransaction, deleteTransaction, getTransactionbyid };
}

module.exports = createTransactionsController;