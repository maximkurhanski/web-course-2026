const dateFormatter = new Intl.DateTimeFormat('ru', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

export default function TodoItem({ task, onToggle, onDelete }) {
  const createdAt = new Date(task.createdAt);

  return (
    <li className="todo-item" data-completed={task.completed}>
      <label className="todo-item__task">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className="todo-item__details">
          <span className="todo-item__title">{task.title}</span>
          <time className="todo-item__date" dateTime={createdAt.toISOString()}>
            {dateFormatter.format(createdAt)}
          </time>
        </span>
      </label>
      <button
        className="delete-button"
        type="button"
        aria-label={`Удалить задачу «${task.title}»`}
        onClick={() => onDelete(task.id)}
      >
        Удалить
      </button>
    </li>
  );
}
