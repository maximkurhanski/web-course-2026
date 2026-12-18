import TodoItem from './TodoItem.jsx';

export default function TodoList({ tasks, emptyMessage, onToggle, onDelete }) {
  if (tasks.length === 0) {
    return <p className="empty-message" role="status">{emptyMessage}</p>;
  }

  return (
    <ul className="todo-list" aria-label="Список задач">
      {tasks.map((task) => (
        <TodoItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}
