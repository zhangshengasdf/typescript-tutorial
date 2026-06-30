/**
 * TodoItem 组件 — 单个待办事项
 *
 * 职责：
 * - 显示待办文本
 * - 点击复选框切换完成状态
 * - 点击删除按钮删除该项
 *
 * Props 说明：
 * - todo: 待办数据
 * - onToggle: 切换完成状态的回调
 * - onDelete: 删除待办的回调
 */

import type { Todo } from "../types";

/** 组件的 Props 类型定义 */
interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className={`todo-item ${todo.completed ? "completed" : ""}`}>
      {/* 复选框：点击切换完成状态 */}
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />

      {/* 待办文本：完成后加删除线 */}
      <span className="todo-text">{todo.text}</span>

      {/* 删除按钮 */}
      <button
        className="delete-btn"
        onClick={() => onDelete(todo.id)}
        aria-label={`删除 ${todo.text}`}
      >
        ✕
      </button>
    </li>
  );
}
