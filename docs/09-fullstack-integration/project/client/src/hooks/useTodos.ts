/**
 * useTodos 自定义 Hook
 *
 * 封装 Todo 相关的所有状态和操作，组件只需一行代码就能使用。
 *
 * 核心设计：
 *   1. 状态集中管理（todos、loading、error）
 *   2. 操作函数（addTodo、toggleTodo、deleteTodo）
 *   3. 错误处理（捕获异常，设置 error 状态）
 *
 * 使用方式：
 *   const { todos, loading, error, addTodo, toggleTodo, deleteTodo } = useTodos();
 *
 * 为什么提取成 Hook？
 *   - 多个组件需要相同的 Todo 数据和操作
 *   - 避免在每个组件里重复写 fetch + useState + useEffect
 *   - 状态逻辑和 UI 逻辑分离，便于测试
 */

import { useState, useEffect } from "react";
import type { Todo, CreateTodoDto } from "../../../shared/types";
import { api } from "../api";

export function useTodos() {
  // ─── 状态 ──────────────────────────────────────────────
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);       // 初始为 true（首次加载）
  const [error, setError] = useState<string | null>(null);

  // ─── 初始化：组件挂载时加载数据 ────────────────────────
  useEffect(() => {
    loadTodos();
  }, []);  // 空依赖数组 = 只在首次渲染执行

  // ─── 加载所有 Todo ─────────────────────────────────────
  async function loadTodos() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<Todo[]>("/todos");
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);  // 无论成功失败，都要结束 loading
    }
  }

  // ─── 添加 Todo ─────────────────────────────────────────
  async function addTodo(dto: CreateTodoDto) {
    try {
      const newTodo = await api.post<Todo>("/todos", dto);
      // 追加到列表末尾
      setTodos((prev) => [...prev, newTodo]);
      return newTodo;
    } catch (err) {
      setError(err instanceof Error ? err.message : "添加失败");
      throw err;  // 重新抛出，让调用者也能处理
    }
  }

  // ─── 切换完成状态 ─────────────────────────────────────
  async function toggleTodo(id: number) {
    // 找到当前 Todo
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      // 发请求：翻转 completed
      const updated = await api.put<Todo>(`/todos/${id}`, {
        completed: !todo.completed,
      });
      // 更新本地状态
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失败");
    }
  }

  // ─── 删除 Todo ─────────────────────────────────────────
  async function deleteTodo(id: number) {
    try {
      await api.delete(`/todos/${id}`);
      // 从列表中移除
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    }
  }

  // ─── 清除错误 ─────────────────────────────────────────
  function clearError() {
    setError(null);
  }

  // ─── 返回值 ─────────────────────────────────────────
  return {
    todos,           // Todo 列表
    loading,         // 是否加载中
    error,           // 错误信息（null 表示无错误）
    addTodo,         // 添加
    toggleTodo,      // 切换完成
    deleteTodo,      // 删除
    clearError,      // 清除错误
    reload: loadTodos, // 重新加载
  };
}
