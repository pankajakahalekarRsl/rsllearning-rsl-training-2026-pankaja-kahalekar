function todoReducer(todos, data) {
  switch (data.action) {
    case "ADD_TODO":
      return [
        ...todos,
        {
          id: crypto.randomUUID(),
          text: data.todo,
          completed: false,
        },
      ];

    case "COMPLETE_TODO":
      return todos.map((todo) =>
        todo.id === data.todo.id
          ? { ...todo, completed: !todo.completed }
          : todo,
      );

    case "EDIT_TODO":
      return todos.map((todo) =>
        todo.id === data.todo.id ? { ...todo, text: data.todo.text } : todo,
      );

    case "DELETE_TODO":
      return todos.filter((todo) => todo.id !== data.todo.id);
    default:
      return todos;
  }
}

export default todoReducer;
