function createTransactionsModel(db) {
    function findAll({ categoryId, type, from, to }) {
        const conditions = [];
        const params = [];

        if (categoryId !== undefined) {
            conditions.push('t.category_id = ?');
            params.push(categoryId);
        }

        if (type !== undefined) {
            conditions.push('c.type = ?');
            params.push(type);
        }

        if (from !== undefined) {
            conditions.push('t.date >= ?');
            params.push(from);
        }

        if (to !== undefined) {
            conditions.push('t.date <= ?');
            params.push(to);
        }

        const where = conditions.length > 0
            ? `WHERE ${conditions.join(' AND ')}`
            : '';

        return db.prepare(`
            SELECT t.id, t.amount, t.category_id, t.date, t.comment,
                   c.name AS category_name, c.type
            FROM transactions AS t
            JOIN categories AS c ON c.id = t.category_id
            ${where}
            ORDER BY t.date DESC, t.id DESC
        `).all(...params);
    }

    function create({ amount, category_id, date, comment }) {
        const result = db.prepare(`
            INSERT INTO transactions (amount, category_id, date, comment)
            VALUES (?, ?, ?, ?)
        `).run(amount, category_id, date, comment);

        return { id: result.lastInsertRowid, amount, category_id, date, comment };
    }

    function update(id, { amount, category_id, date, comment }) {
        const result = db.prepare(`
            UPDATE transactions
            SET amount = ?, category_id = ?, date = ?, comment = ?
            WHERE id = ?
        `).run(amount, category_id, date, comment, id);

        if (result.changes === 0) {
            return null;
        }

        return { id, amount, category_id, date, comment };
    }

    function remove(id) {
        const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
        return result.changes > 0;
    }

    function getbyid(id){
        return db.prepare('SELECT * FROM transactions WHERE id = ?').get(id)
    }

    return { findAll, create, update, remove, getbyid };
}

module.exports = createTransactionsModel;