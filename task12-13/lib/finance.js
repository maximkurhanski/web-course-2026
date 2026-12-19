import { getDb } from './db.js';
import { ApiError } from './http.js';

const transactionSelect = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type
  FROM transactions AS t
  JOIN categories AS c ON c.id = t.category_id
`;

export async function getCategories() {
  const db = await getDb();
  return db.all('SELECT id, name, type FROM categories ORDER BY id');
}

export async function createCategory({ name, type }) {
  const db = await getDb();
  const [category] = await db.all(
    'INSERT INTO categories (name, type) VALUES (?, ?) RETURNING id, name, type',
    [name, type],
  );
  return category;
}

export async function getTransactions({ type, categoryId, from, to }) {
  const db = await getDb();
  const conditions = [];
  const args = [];

  for (const [condition, value] of [
    ['c.type = ?', type],
    ['t.category_id = ?', categoryId],
    ['t.date >= ?', from],
    ['t.date <= ?', to],
  ]) {
    if (value) {
      conditions.push(condition);
      args.push(value);
    }
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return db.all(`${transactionSelect} ${where} ORDER BY t.date DESC, t.id DESC`, args);
}

export async function getTransaction(id) {
  const db = await getDb();
  const [transaction] = await db.all(`${transactionSelect} WHERE t.id = ?`, [id]);
  if (!transaction) throw new ApiError(404, 'Операция не найдена.');
  return transaction;
}

export async function getcategoriesbyid(id){
  const db = await getDb();
  const [category] = await db.all('SELECT id, name, type FROM categories WHERE id = ?', [id]);
  return category
}


async function requireCategory(db, categoryId) {
  const [category] = await db.all('SELECT id FROM categories WHERE id = ?', [categoryId]);
  if (!category) throw new ApiError(400, 'Категория не найдена.');
}

export async function createTransaction({ amount, categoryId, date, comment }) {
  const db = await getDb();
  await requireCategory(db, categoryId);
  const [transaction] = await db.all(`
    INSERT INTO transactions (amount, category_id, date, comment)
    VALUES (?, ?, ?, ?) RETURNING id, amount, category_id, date, comment`,
    [amount, categoryId, date, comment],
  );
  return transaction;
}

export async function updateTransaction(id, { amount, categoryId, date, comment }) {
  const db = await getDb();
  await requireCategory(db, categoryId);
  const [transaction] = await db.all(`
    UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ?
    WHERE id = ? RETURNING id, amount, category_id, date, comment`,
    [amount, categoryId, date, comment, id],
  );
  if (!transaction) throw new ApiError(404, 'Операция не найдена.');
  return transaction;
}

export async function deleteTransaction(id) {
  const db = await getDb();
  const [transaction] = await db.all('DELETE FROM transactions WHERE id = ? RETURNING id', [id]);
  if (!transaction) throw new ApiError(404, 'Операция не найдена.');
}
