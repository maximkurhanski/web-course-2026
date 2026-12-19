import { useEffect, useState } from 'react';
import Filters from './components/Filters.jsx';
import Stats from './components/Stats.jsx';
import TodoForm from './components/TodoForm.jsx';
import TodoList from './components/TodoList.jsx';
import TaskImage from './components/imagear.jsx';
import { getVisibleTasks } from './tasks.js';
import { loadTasks, saveTasks } from './storage.js';

const emptyMessages = {
  all: 'Задач пока нет. Добавьте первую с помощью формы выше.',
  active: 'Активных задач нет.',
  completed: 'Завершённых задач нет.',
};

export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [filter, setFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    setStorageError(!saveTasks(tasks));
  }, [tasks]);

  function addTask(title) {
    const newTask = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((currentTasks) => [...currentTasks, newTask]);
  }

  function toggleTask(id) {
    setTasks((currentTasks) => currentTasks.map((task) => (
      task.id === id ? { ...task, completed: !task.completed } : task
    )));
  }

  function deleteTask(id) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }

  const visibleTasks = getVisibleTasks(tasks, filter, sortOrder);
  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <main className="app">
      <header className="app-header">
        <h1>Список задач</h1>
        <TaskImage />
        <Stats total={tasks.length} completed={completedCount} />
      </header>

      <section className="task-panel" aria-label="Управление задачами">
        <TodoForm onAdd={addTask} />
        {storageError && (
          <p className="form-error storage-error" role="status">
            Браузер не смог сохранить задачи. Они доступны до перезагрузки страницы.
          </p>
        )}
        <Filters
          filter={filter}
          sortOrder={sortOrder}
          onFilterChange={setFilter}
          onSortChange={setSortOrder}
        />
        <TodoList
          tasks={visibleTasks}
          emptyMessage={emptyMessages[filter]}
          onToggle={toggleTask}
          onDelete={deleteTask}
        />
      </section>
    </main>
  );
}
