function createCategoriesModel(db) {
    function findAll() {
        return db
            .prepare('SELECT id, name, type FROM categories ORDER BY id')
            .all();
    }

    function create(name, type) {
    const result = db
        .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
        .run(name, type);

        return { id: result.lastInsertRowid, name, type };
    }

    function findById(id) {
        return db
            .prepare('SELECT id, name, type FROM categories WHERE id = ?')
            .get(id);
    }

    return { findAll, findById, create };
}

module.exports = createCategoriesModel;