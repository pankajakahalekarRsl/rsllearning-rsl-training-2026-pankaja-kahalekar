import "./App.css";
import TodoForm from "./components/TodoForm";
import TodoCard from "./components/TodoCard";
import { useReducer } from "react";
import useTodoFilter from "./hooks/useTodoFilter";
import TodoFilters from "./components/TodoFilters";
import todoReducer from "./reducer/TodoReducer";

const initialTodos = [];

function App() {
  const [todos, dispatch] = useReducer(todoReducer, initialTodos);
  const { filter, setFilter, filteredTodos } = useTodoFilter(todos);

  const onAddTodo = (todo) => {
    dispatch({
      action: "ADD_TODO",
      todo,
    });
  };

  const onCompleteTodo = (todo) => {
    dispatch({
      action: "COMPLETE_TODO",
      todo,
    });
  };

  const onDeleteTodo = (todo) => {
    dispatch({
      action: "DELETE_TODO",
      todo,
    });
  };

  const onEditTodo = (id, updatedText) => {
    dispatch({
      action: "EDIT_TODO",
      todo: { id, text: updatedText },
    });
  };

  return (
    <div className="todo-app__wrapper">
      <h1 className="todo-app__heading">TODO APP</h1>
      <TodoForm onSubmit={onAddTodo} />
      {todos.length > 0 ? (
        <>
          <TodoFilters filter={filter} setFilter={setFilter} />
          <div>
            <ul>
              {filteredTodos.map((todo, index) => (
                <li key={index}>
                  <TodoCard
                    todo={todo}
                    onComplete={onCompleteTodo}
                    onDeleteTodo={onDeleteTodo}
                    onEditTodo={onEditTodo}
                  />
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <h3>No todo is available!</h3>
      )}
    </div>
  );
}

export default App;
