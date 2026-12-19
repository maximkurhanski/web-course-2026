import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Database from 'better-sqlite3';
import { createClient } from '@libsql/client';
import { ApiError } from './http.js';

const schema = [
  `CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense'))
  )`,
  `CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    date TEXT NOT NULL,
    comment TEXT
  )`,
  `WITH initial_categories(name, type) AS (
    VALUES ('Еда', 'expense'), ('Транспорт', 'expense'), ('Зарплата', 'income')
  )
  INSERT INTO categories (name, type)
  SELECT name, type FROM initial_categories
  WHERE NOT EXISTS (SELECT 1 FROM categories)`,
];

let connection;

async function openDatabase() {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (process.env.VERCEL === '1' && (!url || !authToken)) {
    throw new ApiError(503, 'Для работы на Vercel настройте подключение к Turso.');
  }

  if (url) {
    const client = createClient({ url, authToken: authToken || undefined });

    try {
      await client.batch(schema, 'write');
    } catch (error) {
      client.close();
      throw error;
    }

    return {
      async all(sql, args = []) {
        const { columns, rows } = await client.execute({ sql, args });
        return rows.map((row) => Object.fromEntries(columns.map((name) => [name, row[name]])));
      },
    };
  }

  const path = resolve(/*turbopackIgnore: true*/ process.env.SQLITE_PATH || '.data/zen-money.sqlite');
  mkdirSync(dirname(path), { recursive: true });
  const sqlite = new Database(path);

  try {
    sqlite.pragma('foreign_keys = ON');
    sqlite.transaction(() => {
      for (const statement of schema) sqlite.exec(statement);
    })();
  } catch (error) {
    sqlite.close();
    throw error;
  }

  return {
    async all(sql, args = []) {
      return sqlite.prepare(sql).all(...args);
    },
  };
}

export function getDb() {
  connection ??= openDatabase().catch((error) => {
    connection = undefined;
    throw error;
  });

  return connection;
}
