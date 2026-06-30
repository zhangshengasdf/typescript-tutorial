/**
 * App 组件 — 应用主组件
 *
 * 职责：
 * - 管理全局状态（todos、filter）
 * - 提供增删改查方法
 * - 用 useEffect 同步 localStorage
 * - 组合 TodoInput、TodoList 子组件
 *
 * 关键概念：
 * - useState：管理待办列表和筛选状态
 * - useEffect：副作用（读写 localStorage）
 * - 不可变更新：用展开运算符创建新数组/对象
 * - 状态提升：App 作为"单一数据源"，通过 props 向下传递
 */

import { useState, useEffect } from "react";
import type { Todo, FilterType } from "./types";
import { TodoInput } from "./components/TodoInput";
import { TodoList } from "./components/TodoList";

/** localStorage 的 key */
const STORAGE_KEY = "react-todos";

/** 从 localStorage 读取待办列表 */
function loadTodos(): Todo[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function App() {
  // ---------- 状态 ----------
  const [todos, setTodos] = useState<Todo[]>(loadTodos);
  const [filter, setFilter] = useState<FilterType>("all");

  // ---------- 副作用：保存到 localStorage ----------
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]); // 依赖数组：todos 变化时才执行

  // ---------- 操作方法 ----------

  /** 添加待办 */
  function handleAdd(text: string) {
    const newTodo: Todo = {
      id: Date.now(),
      text,
      completed: false,
    };
    // 不可变更新：展开旧数组，追加新项
    setTodos((prev) => [...prev, newTodo]);
  }

  /** 切换完成状态 */
  function handleToggle(id: number) {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  /** 删除待办 */
  function handleDelete(id: number) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  /** 清除所有已完成 */
  function handleClearCompleted() {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }

  // ---------- 渲染 ----------
  return (
    <div className="app">
      <h1>📝 React Todo</h1>
      <TodoInput onAdd={handleAdd} />
      <TodoList
        todos={todos}
        filter={filter}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onFilterChange={setFilter}
        onClearCompleted={handleClearCompleted}
      />
    </div>
  );
}
