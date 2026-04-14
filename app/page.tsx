'use client';

import { useState, useEffect } from 'react';
import TodoList from '@/components/TodoList';
import TodoInput from '@/components/TodoInput';
import TodoFilter from '@/components/TodoFilter';
import { Todo, FilterType } from '@/types/index';

const STORAGE_KEY = 'my-todos';

function loadTodos(): Todo[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return parsed.map((todo: Todo) => ({
      ...todo,
      createdAt: new Date(todo.createdAt)
    }));
  } catch {
    return [];
  }
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTodos(loadTodos());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, hydrated]);

  const addTodo = (text: string) => {
    if (text.trim() === '') return;
    const newTodo: Todo = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      createdAt: new Date()
    };
    setTodos((prev) => [newTodo, ...prev]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const editTodo = (id: string, newText: string) => {
    if (newText.trim() === '') return;
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, text: newText.trim() } : todo
      )
    );
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeTodoCount = todos.filter((todo) => !todo.completed).length;
  const completedTodoCount = todos.filter((todo) => todo.completed).length;

  return (
    <main className="min-h-screen bg-gray-950 py-12 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 mb-2">
            My Todos
          </h1>
          <p className="text-gray-500 text-sm">
            {activeTodoCount === 0 && todos.length === 0
              ? 'Start adding tasks below!'
              : `${activeTodoCount} task${activeTodoCount !== 1 ? 's' : ''} remaining`}
          </p>
        </div>

        {/* Card Container */}
        <div className="bg-gray-900 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden border border-gray-800">
          {/* Input */}
          <TodoInput onAdd={addTodo} />

          {/* Filter Tabs */}
          {todos.length > 0 && (
            <TodoFilter
              filter={filter}
              onFilterChange={setFilter}
              activeCount={activeTodoCount}
              completedCount={completedTodoCount}
            />
          )}

          {/* Todo List */}
          <TodoList
            todos={filteredTodos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onEdit={editTodo}
          />

          {/* Footer */}
          {todos.length > 0 && (
            <div className="px-6 py-4 bg-gray-950 border-t border-gray-800 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {completedTodoCount} completed
              </span>
              {completedTodoCount > 0 && (
                <button
                  onClick={clearCompleted}
                  className="text-sm text-red-500 hover:text-red-400 transition-colors font-medium"
                >
                  Clear completed
                </button>
              )}
            </div>
          )}
        </div>

        {/* Empty State */}
        {filteredTodos.length === 0 && todos.length > 0 && (
          <div className="text-center mt-8 text-gray-600">
            <p className="text-4xl mb-2">🎉</p>
            <p className="text-sm">
              {filter === 'completed'
                ? 'No completed tasks yet.'
                : 'All tasks completed!'}
            </p>
          </div>
        )}

        {todos.length === 0 && (
          <div className="text-center mt-8 text-gray-600">
            <p className="text-4xl mb-2">✅</p>
            <p className="text-sm">Your todo list is empty. Add a task!</p>
          </div>
        )}
      </div>
    </main>
  );
}
