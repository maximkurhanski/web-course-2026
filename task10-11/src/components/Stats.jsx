export default function Stats({ total, completed }) {
  return (
    <dl className="stats" aria-label="Статистика задач" aria-live="polite">
      <div><dt>Всего</dt><dd>{total}</dd></div>
      <div><dt>Осталось</dt><dd>{total - completed}</dd></div>
      <div><dt>Выполнено</dt><dd>{completed}</dd></div>
    </dl>
  );
}
