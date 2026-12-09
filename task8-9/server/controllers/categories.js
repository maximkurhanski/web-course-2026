function createCategoriesController(categoriesModel) {
    function getCategories(req, res) {
        try {
            const categories = categoriesModel.findAll();
            res.status(200).json(categories);
        } catch (error) {
            console.error('Ошибка при чтении категорий:', error);
            res.status(500).json({ error: 'Не удалось получить категории' });
        }
    }

    function createCategory(req, res) {
        try {
            const { name, type } = req.body ?? {};

            if (typeof name !== 'string' || name.trim() === '') {
                return res.status(400).json({ error: 'Введите название категории' });
            }

            if (type !== 'income' && type !== 'expense') {
                return res.status(400).json({ error: 'Тип должен быть income или expense' });
            }

            const category = categoriesModel.create(name.trim(), type);
            return res.status(201).json(category);
        } catch (error) {
            console.error('Ошибка при создании категории:', error);
            return res.status(500).json({ error: 'Не удалось создать категорию' });
        }
    }

    return { getCategories, createCategory };
}

module.exports = createCategoriesController;