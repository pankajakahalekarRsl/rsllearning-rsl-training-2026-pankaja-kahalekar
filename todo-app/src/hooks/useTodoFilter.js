import { useState } from "react";

function useTodoFilter(todos) {
  const [filter, setFilter] = useState("ALL");

  const filteredTodos = todos.filter((todo) => {
    switch (filter) {
      case "DONE":
        return todo.completed;

      case "TODO":
        return !todo.completed;

      case "ALL":
      default:
        return true;
    }
  });

  if (filter === "ALL") {
    filteredTodos.sort((a, b) => Number(b.completed) - Number(a.completed));
  }

  return {
    filter,
    setFilter,
    filteredTodos,
  };
}

export default useTodoFilter;
