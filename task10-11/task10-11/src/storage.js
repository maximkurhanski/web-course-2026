const storageKey = 'task10-11-todos';

function isTask(value) {
  return value !== null
    && typeof value === 'object'
    && typeof value.id === 'string'
    && typeof value.title === 'string'
    && value.title.trim().length > 0
    && typeof value.completed === 'boolean'
    && typeof value.createdAt === 'number'
    && Number.isFinite(new Date(value.createdAt).getTime());
}

export function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(savedTasks) ? savedTasks.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}
