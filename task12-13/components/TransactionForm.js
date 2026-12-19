'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CategoryForm from './CategoryForm.js';
import { api } from '@/lib/api.js';
import { typeLabel } from '@/lib/format.js';

export default function TransactionForm({ transaction, onSaved, onCancel }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(transaction ? String(transaction.category_id) : '');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.categories(controller.signal).then((rows) => {
      setCategories(rows);
      setLoading(false);
    }).catch((error) => {
      if (error.name !== 'AbortError') {
        setError(error.message);
        setLoading(false);
      }
    });
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');

    try {
      const saved = await api.saveTransaction({
        amount: Number(data.get('amount')),
        category_id: Number(categoryId),
        date: data.get('date'),
        comment: data.get('comment'),
      }, transaction?.id);

      if (onSaved) onSaved();
      else router.push(`/transaction/${saved.id}`);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={transaction ? 'editor-grid editor-grid--single' : 'editor-grid'}>
      <form className="panel editor" onSubmit={submit}>
        <div className="form-grid">
          <label>Сумма, BYN
            <input name="amount" type="number" min="0" step="any" defaultValue={transaction?.amount} required />
          </label>
          <label>Дата <input name="date" type="date" defaultValue={transaction?.date} required /></label>
        </div>
        <label>Категория
          <select name="category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required>
            <option value="">{loading ? 'Загрузка категорий…' : 'Выберите категорию'}</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>{category.name} ({typeLabel(category.type)})</option>
            ))}
          </select>
        </label>
        <label>Комментарий <textarea name="comment" maxLength={500} rows={3} defaultValue={transaction?.comment ?? ''} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="submit" className="button button--primary" disabled={busy || loading || !categoryId}>
            {transaction ? 'Сохранить изменения' : 'Сохранить операцию'}
          </button>
          {onCancel
            ? <button type="button" className="button button--plain" onClick={onCancel}>Отмена</button>
            : <Link className="button button--plain" href="/">Отмена</Link>}
        </div>
      </form>
      {!transaction && !loading && <CategoryForm onAdded={(category) => {
        setCategories((current) => [...current, category]);
        setCategoryId(String(category.id));
      }} />}
    </div>
  );
}
