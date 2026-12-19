'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api.js';
import { dateLabel, money, typeLabel } from '@/lib/format.js';

const emptyFilters = { type: '', category_id: '', from: '', to: '' };

export default function Dashboard() {
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [draft, setDraft] = useState(emptyFilters);
  const [result, setResult] = useState({ loading: true, rows: [], error: '' });

  const [message, setMessage] = useState('');

  async function findCategory(event) {
    event.preventDefault();
    const id = new FormData(event.currentTarget).get('id');
    setMessage(null);

    try {
      const category = await api.category(id);
      setMessage(category.name);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    api.categories(controller.signal).then(setCategories).catch((error) => {
      if (error.name !== 'AbortError') setCategoryError(error.message);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setResult({ loading: true, rows: [], error: '' });

    api.transactions(filters, controller.signal).then((rows) => {
      setResult({ loading: false, rows, error: '' });
    }).catch((error) => {
      if (error.name !== 'AbortError') setResult({ loading: false, rows: [], error: error.message });
    });

    return () => controller.abort();
  }, [filters]);

  function changeFilter(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  }

  const income = result.rows.reduce((sum, row) => sum + (row.type === 'income' ? row.amount : 0), 0);
  const expense = result.rows.reduce((sum, row) => sum + (row.type === 'expense' ? row.amount : 0), 0);

  return (
    <>
      <header className="page-heading">
        <h1>Движение денег</h1>
      </header>

      <dl className="totals" aria-label="Сводка за выбранный период">
        <div className="totals__balance"><dt>Баланс</dt><dd>{money(income - expense)}</dd></div>
        <div><dt>Доходы</dt><dd className="is-income">{money(income)}</dd></div>
        <div><dt>Расходы</dt><dd className="is-expense">{money(expense)}</dd></div>
      </dl>

      <section className="panel ledger" aria-labelledby="transactions-heading">
        <h2 id="transactions-heading">Операции</h2>
        <form onSubmit={findCategory}>
          <label>
            ID категории
            <input name="id" type="number" min="1" required />
          </label>
        <button type="submit" disabled={message === null}>Найти</button>
        </form>

        <p role="status">{message ?? 'Поиск'}</p>
        <form className="filters" onSubmit={(event) => {
          event.preventDefault();
          setFilters({ ...draft });
        }}>
          <label>Тип
            <select name="type" value={draft.type} onChange={changeFilter}>
              <option value="">Все</option><option value="income">Доходы</option><option value="expense">Расходы</option>
            </select>
          </label>
          <label>Категория
            <select name="category_id" value={draft.category_id} onChange={changeFilter}>
              <option value="">Все категории</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label>С даты <input name="from" type="date" value={draft.from} onChange={changeFilter} /></label>
          <label>По дату <input name="to" type="date" value={draft.to} onChange={changeFilter} /></label>
          <div className="actions">
            <button type="submit" className="button button--primary">Фильтровать</button>
            <button type="button" className="button button--plain" onClick={() => {
              setDraft(emptyFilters);
              setFilters(emptyFilters);
            }}>Сбросить</button>
          </div>
        </form>

        {categoryError && categoryError !== result.error && <p className="error" role="alert">{categoryError}</p>}
        {result.loading && <p className="message" role="status">Загрузка операций…</p>}
        {result.error && <p className="error" role="alert">{result.error}</p>}
        {!result.loading && !result.error && result.rows.length === 0 && (
          <p className="message" role="status">По выбранным условиям операций нет.</p>
        )}
        {result.rows.length > 0 && (
          <ul className="transaction-list">
            {result.rows.map((row) => (
              <li key={row.id}>
                <Link href={`/transaction/${row.id}`} className="transaction-row">
                  <span className="operation-type">{typeLabel(row.type)}</span>
                  <span className="operation-copy">
                    <strong>{row.category_name}</strong>
                    {row.comment && <span>{row.comment}</span>}
                  </span>
                  <time dateTime={row.date}>{dateLabel(row.date)}</time>
                  <strong className={`is-${row.type}`}>{money(row.type === 'income' ? row.amount : -row.amount)}</strong>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
