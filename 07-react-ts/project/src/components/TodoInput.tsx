/**
 * TodoInput 组件 — 输入框 + 添加按钮
 *
 * 职责：
 * - 管理输入框的值（受控组件）
 * - 回车或点击按钮时，通知父组件添加新待办
 *
 * 关键概念：
 * - 受控组件：input 的值由 React state 控制
 * - 事件处理：onChange / onKeyDown / onClick
 * - Props 回调：onAdd 通知父组件
 */

import { useState } from "react";

/** 组件的 Props 类型定义 */
interface TodoInputProps {
  onAdd: (text: string) => void;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  // 输入框的值，用 state 管理（受控组件模式）
  const [text, setText] = useState("");

  /** 处理提交：调用 onAdd 并清空输入框 */
  function handleSubmit() {
    const trimmed = text.trim();
    if (trimmed === "") return; // 不允许空内容
    onAdd(trimmed);
    setText(""); // 清空输入框
  }

  /** 键盘事件：按回车提交 */
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleSubmit();
    }
  }

  return (
    <div className="todo-input">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="输入待办事项，按回车添加..."
      />
      <button onClick={handleSubmit}>添加</button>
    </div>
  );
}
