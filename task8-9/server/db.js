const Database = require('better-sqlite3');
const path = require('node:path');

function initializeDatabase() {
    const databasePath = path.join(__dirname, 'database.sqlite');
    const db = new Database(databasePath);

    db.pragma('foreign_keys = ON');

    db.exec(`
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
        );

        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            amount REAL NOT NULL,
            category_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            comment TEXT,
            FOREIGN KEY (category_id) REFERENCES categories(id)
        );
    `);

    const addStartingCategories = db.transaction(() => {
        const existingCategory = db
            .prepare('SELECT id FROM categories LIMIT 1')
            .get();

        if (existingCategory) {
            return;
        }

        const insertCategory = db.prepare(
            'INSERT INTO categories (name, type) VALUES (?, ?)'
        );

        insertCategory.run('Еда', 'expense');
        insertCategory.run('Транспорт', 'expense');
        insertCategory.run('Зарплата', 'income');
    });

    addStartingCategories.immediate();

    return db;
}

module.exports = initializeDatabase;