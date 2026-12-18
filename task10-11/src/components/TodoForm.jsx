import { useState } from 'react';

export default function TodoForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Введите название задачи.');
      return;
    }

    onAdd(trimmedTitle);
    setTitle('');
    setError('');
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="todo-title">Новая задача</label>
      <div className="todo-form__row">
        <input
          id="todo-title"
          type="text"
          placeholder="Например, подготовиться к защите"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setError('');
          }}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'todo-title-error' : undefined}
        />
        <button className="primary-button" type="submit">Добавить</button>
      </div>
      {error && <p className="form-error" id="todo-title-error" role="alert">{error}</p>}
    </form>
  );
}
