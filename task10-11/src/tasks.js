export function getVisibleTasks(tasks, filter, sortOrder) {
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  return [...filteredTasks].sort((first, second) => {
    if (sortOrder === 'alphabetical') {
      return first.title.localeCompare(second.title, 'ru', { sensitivity: 'base' });
    }

    if (sortOrder === 'oldest') {
      return first.createdAt - second.createdAt;
    }

    return second.createdAt - first.createdAt;
  });
}
