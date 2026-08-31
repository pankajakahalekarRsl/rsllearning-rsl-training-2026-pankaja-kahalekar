import { useState } from "react";
import "../styles/TodoForm.css";
import { FaBook } from "react-icons/fa";

function TodoForm({ onSubmit }) {
  const [todo, setTodo] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!todo.trim()) return;
    onSubmit(todo);
    setTodo("");
  };

  return (
    <>
      <h2>TodoInput</h2>
      <form className="todo-app__todo-form" onSubmit={handleSubmit}>
        <div className="todo-app__input-wrapper">
          <FaBook size="2rem" color="#079db0" title="Library Book" />
          <input
            id="todo-input"
            type="text"
            value={todo}
            onChange={(event) => setTodo(event.target.value)}
            placeholder="New todo"
            className="todo-app__input"
          />
        </div>
        <button className="todo-app__submit-button" type="submit">
          Add New Task
        </button>
      </form>
    </>
  );
}

export default TodoForm;
