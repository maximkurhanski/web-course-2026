'use client';

import { useState } from 'react';
import { api } from '@/lib/api.js';

export default function CategoryForm({ onAdded }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError('');

    try {
      const category = await api.createCategory({
        name: data.get('name'),
        type: data.get('type'),
      });
      onAdded(category);
      form.reset();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel editor" onSubmit={submit}>
      <h2>Новая категория</h2>
      <label>Название <input name="name" maxLength={80} required /></label>
      <label>Тип категории
        <select name="type" defaultValue="expense">
          <option value="expense">Расход</option><option value="income">Доход</option>
        </select>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="button button--secondary" disabled={busy}>Создать категорию</button>
    </form>
  );
}
