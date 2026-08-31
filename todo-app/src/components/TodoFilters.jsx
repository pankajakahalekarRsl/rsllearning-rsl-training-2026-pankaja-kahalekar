const filters = ["ALL", "DONE", "TODO"];

function TodoFilters(props) {
  const { filter, setFilter } = props;

  return (
    <div className="todo-app__filters">
      {filters.map((filterOption) => (
        <button
          key={filterOption}
          onClick={() => setFilter(filterOption)}
          className={`todo-app__filter-button ${
            filter === filterOption ? "todo-app__filter-button--active" : ""
          }`}
        >
          {filterOption}
        </button>
      ))}
    </div>
  );
}

export default TodoFilters;
