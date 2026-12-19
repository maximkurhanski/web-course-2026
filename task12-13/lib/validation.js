import { ApiError } from './http.js';

function validType(type) {
  return type === 'income' || type === 'expense';
}

function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export function readId(value, message = 'Некорректный ID операции.') {
  const id = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;

  if (!Number.isSafeInteger(id) || id < 1) throw new ApiError(400, message);
  return id;
}

export function readCategory(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';

  if (!name || name.length > 80) {
    throw new ApiError(400, 'Название категории должно содержать от 1 до 80 символов.');
  }
  if (!validType(body.type)) throw new ApiError(400, 'Тип должен быть income или expense.');

  return { name, type: body.type };
}

export function readTransaction(body) {
  const { amount, date } = body;

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw new ApiError(400, 'Сумма должна быть положительным числом.');
  }
  if (!validDate(date)) throw new ApiError(400, 'Укажите дату в формате ГГГГ-ММ-ДД.');
  if (body.comment != null && typeof body.comment !== 'string') {
    throw new ApiError(400, 'Комментарий должен быть строкой.');
  }

  const comment = body.comment?.trim() || null;
  if (comment && comment.length > 500) {
    throw new ApiError(400, 'Комментарий должен содержать не более 500 символов.');
  }

  const categoryId = readId(body.category_id, 'Некорректный ID категории.');
  return { amount, categoryId, date, comment };
}

export function readFilters(params) {
  const type = params.get('type') || '';
  const from = params.get('from') || '';
  const to = params.get('to') || '';
  const category = params.get('category_id');

  if (type && !validType(type)) throw new ApiError(400, 'Тип должен быть income или expense.');
  if ((from && !validDate(from)) || (to && !validDate(to))) {
    throw new ApiError(400, 'Укажите даты фильтра в формате ГГГГ-ММ-ДД.');
  }
  if (from && to && from > to) throw new ApiError(400, 'Начальная дата позже конечной.');

  const categoryId = category ? readId(category, 'Некорректный ID категории.') : null;
  return { type, from, to, categoryId };
}
