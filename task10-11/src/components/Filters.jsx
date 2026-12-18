const filters = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Завершённые' },
];

export default function Filters({ filter, sortOrder, onFilterChange, onSortChange }) {
  return (
    <div className="controls">
      <div className="filters" role="group" aria-label="Фильтры задач">
        {filters.map(({ value, label }) => (
          <button
            className="filter-button"
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => onFilterChange(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="sort-control">
        Сортировка
        <select value={sortOrder} onChange={(event) => onSortChange(event.target.value)}>
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала старые</option>
          <option value="alphabetical">По алфавиту</option>
        </select>
      </label>
    </div>
  );
}
