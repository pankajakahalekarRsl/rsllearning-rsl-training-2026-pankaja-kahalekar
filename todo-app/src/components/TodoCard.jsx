import { MdEdit, MdCheck, MdClose } from "react-icons/md";
import { FaRegTrashAlt } from "react-icons/fa";

import "../styles/TodoCard.css";
import { useState } from "react";

function TodoCard({ todo, onComplete, onDeleteTodo, onEditTodo }) {
  const [isEditing, setIsEditing] = useState(false);
  const [updatedTodoText, setUpdatedTodoText] = useState(todo.text);

  const onEdit = () => {
    if (!updatedTodoText.trim()) return;
    onEditTodo(todo.id, updatedTodoText);
    setIsEditing(false);
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${todo.text}"?`,
    );

    if (confirmed) {
      onDeleteTodo(todo);
    }
  };

  return (
    <div
      className={`todo-app__card ${
        todo.completed ? "todo-app__card--completed" : ""
      }`}
    >
      {isEditing ? (
        <>
          <input
            id="edit-todo-input"
            type="text"
            value={updatedTodoText}
            onChange={(event) => setUpdatedTodoText(event.target.value)}
            className="todo-app__edit-input"
          />
          <MdCheck onClick={onEdit} />
          <MdClose
            onClick={() => {
              setIsEditing(false);
            }}
          />
        </>
      ) : (
        <span>{todo.text}</span>
      )}
      <div className="todo-app__actions">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onComplete(todo)}
          disabled={todo.completed}
          className="todo-app__checkbox"
        />
        <MdEdit
          {...(!todo.completed && {
            onClick: () => setIsEditing(true),
          })}
          color="#dec802"
        />
        <FaRegTrashAlt color="#fb3030" onClick={handleDelete} />
      </div>
    </div>
  );
}

export default TodoCard;
