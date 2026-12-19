'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import TransactionForm from './TransactionForm.js';
import { api } from '@/lib/api.js';
import { dateLabel, money, typeLabel } from '@/lib/format.js';

export default function TransactionDetails({ id }) {
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setTransaction(null);

    api.transaction(id, controller.signal).then(setTransaction).catch((error) => {
      if (error.name !== 'AbortError') setError(error.message);
    });

    return () => controller.abort();
  }, [id, version]);

  async function remove() {
    if (!window.confirm('Удалить эту операцию?')) return;
    setDeleting(true);
    setError('');

    try {
      await api.deleteTransaction(id);
      router.push('/');
    } catch (error) {
      setError(error.message);
      setDeleting(false);
    }
  }

  return (
    <>
      <header className="page-heading">
        <Link className="back-link" href="/">← К списку операций</Link>
        <h1>{editing ? 'Правка операции' : `Операция №${id}`}</h1>
      </header>

      {error && <p className="panel error" role="alert">{error}</p>}
      {!transaction && !error && <p className="panel message" role="status">Загрузка операции…</p>}
      {transaction && editing && <TransactionForm
        transaction={transaction}
        onCancel={() => setEditing(false)}
        onSaved={() => {
          setEditing(false);
          setVersion((current) => current + 1);
        }}
      />}
      {transaction && !editing && (
        <section className="panel detail" aria-label="Данные операции">
          <p className="detail__type">{typeLabel(transaction.type)}</p>
          <p className={`detail__amount is-${transaction.type}`}>
            {money(transaction.type === 'income' ? transaction.amount : -transaction.amount)}
          </p>
          <dl className="detail__fields">
            <div><dt>Категория</dt><dd>{transaction.category_name}</dd></div>
            <div><dt>Дата</dt><dd>{dateLabel(transaction.date)}</dd></div>
            {transaction.comment && <div><dt>Комментарий</dt><dd>{transaction.comment}</dd></div>}
          </dl>
          <div className="actions">
            <button type="button" className="button button--primary" disabled={deleting} onClick={() => setEditing(true)}>Редактировать</button>
            <button type="button" className="button button--danger" disabled={deleting} onClick={remove}>Удалить</button>
          </div>
        </section>
      )}
    </>
  );
}
