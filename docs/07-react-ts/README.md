# 第07章 · React + TypeScript（实战：React 版 Todo）

> **目标**: 理解 React 组件化思想，能用 React+TS 开发前端
> **实战项目**: React+TS 版 Todo 应用
> **前置**: [第05章 TS 入门](../05-typescript-intro/)、[第06章 TS 进阶](../06-ts-advanced/)

---

## TL;DR

- **React 用组件构建 UI** — 每个组件是一个函数，接收 Props、返回 JSX
- **Vite 创建项目** — `npm create vite@latest my-app -- --template react-ts`
- **Props 传数据，useState 管状态** — Props 是父传子，useState 是组件自己的记忆
- **如果只记一件事**: React 组件 = 一个函数，输入 Props，输出 UI — 状态变了，UI 自动更新

---

## 1. React 是什么？

### 1.1 为什么需要 React？

在前面的章节中，我们用原生 JS 操作 DOM：

```javascript
// 原生 JS：手动操作 DOM
const li = document.createElement("li");
li.textContent = "买菜";
list.appendChild(li);
// 要删除？要修改？要排序？每一步都要手动操作 DOM
```

当应用变复杂，手动操作 DOM 会变得**极其痛苦**：状态分散、代码冗长、UI 和数据不同步。

React 的解决方案：**声明式 UI + 组件化**

```
传统方式：  数据 → 手动操作 DOM → UI
React 方式：数据 → 声明 UI 长什么样 → React 自动更新 DOM
```

```tsx
// React：声明"UI 应该长什么样"
function TodoList({ todos }: { todos: Todo[] }) {
  return (
    <ul>
      {todos.map(todo => <li key={todo.id}>{todo.text}</li>)}
    </ul>
  );
}
// 数据变了，UI 自动更新 —— 不用你操心 DOM
```

### 1.2 三个核心概念

| 概念 | 说明 | 类比 |
|------|------|------|
| **组件** | UI 的基本单位，一个函数返回 JSX | 乐高积木 |
| **状态 (State)** | 组件内部的数据，变了就重新渲染 | 组件的记忆 |
| **Props** | 父组件传给子组件的数据 | 函数参数 |

React 在内存中维护"虚拟 DOM"，状态变化时自动对比差异，只更新变化的部分 — 性能好，开发者不用手动操作 DOM。

---

## 2. 环境搭建：Vite

### 2.1 创建项目

```bash
npm create vite@latest my-react-todo -- --template react-ts
cd my-react-todo
npm install
npm run dev
```

浏览器打开 `http://localhost:5173`，看到 React 欢迎页面就成功了。

### 2.2 目录结构

```
my-react-todo/
├── index.html          ← HTML 入口（Vite 特有）
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx        ← JS 入口（挂载 React 到 DOM）
    ├── App.tsx         ← 根组件
    ├── App.css         ← 样式
    └── assets/         ← 静态资源
```

### 2.3 入口文件

**`index.html`**：页面骨架，有一个 `<div id="root">` 挂载点。

**`src/main.tsx`**：把 React 组件渲染到 `#root`

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

### 2.4 开发命令

```bash
npm run dev      # 启动开发服务器（热更新）
npm run build    # 构建生产版本（输出到 dist/）
npm run preview  # 预览构建结果
```

---

## 3. JSX 语法

JSX 是 JavaScript 的语法扩展，让你在 JS 中写 HTML 结构。

### 3.1 基本规则

```tsx
const element = <h1>你好，世界</h1>;

// 多行用 () 包裹
const card = (
  <div className="card">
    <h2>标题</h2>
    <p>内容</p>
  </div>
);
```

### 3.2 表达式 `{}`

用花括号 `{}` 嵌入 JavaScript **表达式**（有返回值的东西）：

```tsx
const name = "小明";
const count = 5;

<h1>你好，{name}</h1>                    {/* 变量 */}
<p>{count > 0 ? "有库存" : "售罄"}</p>    {/* 三元 */}
<p>{count * 2}</p>                        {/* 运算 */}

// ❌ 不能放"语句"
<p>{if (count > 0) "有"}</p>              {/* if 语句不行 */}
```

### 3.3 条件渲染

```tsx
{count > 0 && <span>有库存</span>}              {/* && 运算符 */}
{isLoggedIn ? <span>欢迎</span> : <button>登录</button>}  {/* 三元 */}
```

### 3.4 列表渲染 `map` + `key`

```tsx
const fruits = ["苹果", "香蕉", "橘子"];

<ul>
  {fruits.map((fruit, index) => (
    <li key={index}>{fruit}</li>   // key 用于 React 识别列表项
  ))}
</ul>
```

**key 的选择**：优先用唯一 id，避免用 index（列表增删时会出 bug）。

### 3.5 其他注意

- `className` 代替 `class`（`class` 是 JS 关键字）
- 所有标签必须闭合：`<img />`、`<br />`、`<input />`

---

## 4. 组件

### 4.1 什么是组件？

**一个组件就是一个函数**，接收数据（Props），返回 UI（JSX）。

```tsx
function Greeting() {
  return <h1>你好！</h1>;
}

// 使用：像 HTML 标签一样
<Greeting />
```

### 4.2 组件嵌套

```tsx
function Header() { return <h1>我的应用</h1>; }
function Footer() { return <footer>版权所有</footer>; }

function App() {
  return (
    <div>
      <Header />
      <main>内容</main>
      <Footer />
    </div>
  );
}
```

### 4.3 命名规则

- **首字母必须大写**：`<TodoItem />`，小写会被当 HTML 标签
- **用 PascalCase**：`UserProfile`、`TodoList`

---

## 5. Props 类型定义

### 5.1 基本用法

Props（属性）是父组件传给子组件的数据，像函数参数一样：

```tsx
interface UserCardProps {
  name: string;
  age: number;
}

function UserCard({ name, age }: UserCardProps) {
  return <div><h2>{name}</h2><p>年龄：{age}</p></div>;
}

// 父组件传递
<UserCard name="小明" age={25} />
```

**推荐用 interface 定义 Props**：类型分离、可复用、错误信息友好。

### 5.2 可选 Props 和默认值

```tsx
interface ButtonProps {
  text: string;
  color?: string;                    // 可选
  size?: "sm" | "md" | "lg";
}

function Button({ text, color = "blue", size = "md" }: ButtonProps) {
  //                       默认值 ↑                默认值 ↑
  return <button style={{ color }}>{text}</button>;
}
```

### 5.3 函数 Props（回调）

子组件通过调用父组件传来的函数来"通知"父组件：

```tsx
interface TodoItemProps {
  text: string;
  onDelete: () => void;              // 无参回调
  onToggle: (id: number) => void;    // 带参回调
}

function TodoItem({ text, onDelete, onToggle }: TodoItemProps) {
  return (
    <li>
      <input type="checkbox" onChange={() => onToggle(1)} />
      <span>{text}</span>
      <button onClick={onDelete}>删除</button>
    </li>
  );
}
```

### 5.4 事件处理器类型

| 事件 | 类型 |
|------|------|
| `onClick` | `React.MouseEvent<HTMLElement>` |
| `onChange` (input) | `React.ChangeEvent<HTMLInputElement>` |
| `onSubmit` | `React.FormEvent<HTMLFormElement>` |
| `onKeyDown` | `React.KeyboardEvent<HTMLInputElement>` |

### 5.5 `children` Props

`children` 是特殊 Props，表示组件的"内容"：

```tsx
import type { ReactNode } from "react";

interface CardProps {
  title: string;
  children: ReactNode;
}

function Card({ title, children }: CardProps) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  );
}

// 使用
<Card title="用户信息">
  <p>姓名：小明</p>
  <p>年龄：25</p>
</Card>
```

---

## 6. useState

### 6.1 状态是什么？

**状态 (State)** 是组件内部的数据。状态变化时，React 自动重新渲染组件。

```tsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);
  //    ↑ 当前值     ↑ 更新函数       ↑ 初始值

  return (
    <div>
      <p>点击了 {count} 次</p>
      <button onClick={() => setCount(count + 1)}>点击</button>
    </div>
  );
}
```

**流程**：`useState(0)` 创建 → `count` 读取 → `setCount(新值)` 更新 → 组件重新渲染 → UI 更新。

### 6.2 不可变更新（重点）

**永远不要直接修改状态**，要创建新的值：

```tsx
const [user, setUser] = useState({ name: "小明", age: 25 });

// ❌ 直接修改 — React 不知道变了，不会重新渲染
user.name = "小红";
setUser(user);

// ✅ 展开运算符创建新对象
setUser({ ...user, name: "小红" });

// ✅ 函数式更新（推荐，避免闭包陷阱）
setUser(prev => ({ ...prev, name: "小红" }));
```

### 6.3 对象和数组状态

```tsx
// 对象：展开 + 覆盖
const [user, setUser] = useState<User>({ name: "小明", age: 25 });
setUser(prev => ({ ...prev, age: 26 }));

// 数组：展开添加、filter 删除、map 修改
const [items, setItems] = useState<string[]>([]);
setItems(prev => [...prev, "新项目"]);                // 添加
setItems(prev => prev.filter(item => item !== "删"));  // 删除
setItems(prev => prev.map((item, i) => i === 0 ? "新" : item)); // 修改
```

一个组件可以有多个 `useState`，每个独立管理。

---

## 7. useEffect

### 7.1 副作用是什么？

有些操作不属于"渲染 UI"但又必须做：请求 API、操作 localStorage、设置定时器。这些叫**副作用**，用 `useEffect` 处理。

```tsx
import { useEffect } from "react";

useEffect(() => {
  document.title = `点击了 ${count} 次`;
}, [count]);  // 依赖数组：count 变化时才执行
```

### 7.2 依赖数组

```tsx
useEffect(() => { /* 每次渲染都执行 */ });
useEffect(() => { /* 只在首次渲染执行 */ }, []);           // 空数组
useEffect(() => { /* count 变化时执行 */ }, [count]);       // 指定依赖
useEffect(() => { /* name 或 age 变化时 */ }, [name, age]); // 多个依赖
```

### 7.3 清理函数

有些副作用需要"清理"（定时器、事件监听器）：

```tsx
useEffect(() => {
  const timer = setInterval(() => console.log("tick"), 1000);
  return () => clearInterval(timer); // 组件卸载时清理
}, []);
```

### 7.4 localStorage 示例

```tsx
// 读取初始值
const [todos, setTodos] = useState<Todo[]>(() => {
  const saved = localStorage.getItem("todos");
  return saved ? JSON.parse(saved) : [];
});

// 变化时保存
useEffect(() => {
  localStorage.setItem("todos", JSON.stringify(todos));
}, [todos]);
```

---

## 8. 事件处理

### 8.1 基本事件

```tsx
<button onClick={() => console.log("点击")}>点击</button>

// 用函数
function handleClick() { console.log("点击"); }
<button onClick={handleClick}>点击</button>

// ❌ 不要加括号！
<button onClick={handleClick()}>点击</button>  // 立即执行了！
```

### 8.2 输入框和表单

```tsx
const [text, setText] = useState("");

// 受控组件：value 由 state 控制
<input value={text} onChange={(e) => setText(e.target.value)} />

// 按回车提交
function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
  if (e.key === "Enter") { /* 提交 */ }
}

// 表单提交
function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault(); // 阻止默认行为
}
```

---

## 9. 实战：React+TS 版 Todo

现在用 React + TypeScript 重构 Todo 应用，把功能拆分成独立组件。

完整项目代码在 `project/` 目录下。

### Step 1: 用 Vite 创建项目

```bash
npm create vite@latest react-todo -- --template react-ts
cd react-todo
npm install
npm run dev
```

### Step 2: 定义 Todo 类型（src/types.ts）

```typescript
/** 单个待办事项 */
export interface Todo {
  id: number;          // 唯一标识
  text: string;        // 待办内容
  completed: boolean;  // 是否完成
}

/** 筛选状态 */
export type FilterType = "all" | "active" | "completed";
```

### Step 3: TodoItem 组件（src/components/TodoItem.tsx）

负责**单个待办项**的显示和交互：

```tsx
import type { Todo } from "../types";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />
      <span className="todo-text">{todo.text}</span>
      <button className="delete-btn" onClick={() => onDelete(todo.id)}>✕</button>
    </li>
  );
}
```

### Step 4: TodoInput 组件（src/components/TodoInput.tsx）

负责**输入框**和**添加逻辑**：

```tsx
import { useState } from "react";

interface TodoInputProps {
  onAdd: (text: string) => void;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState("");

  function handleSubmit() {
    const trimmed = text.trim();
    if (trimmed === "") return;
    onAdd(trimmed);
    setText("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleSubmit();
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
```

### Step 5: TodoList 组件（src/components/TodoList.tsx）

负责**列表渲染**和**筛选**：

```tsx
import type { Todo, FilterType } from "../types";
import { TodoItem } from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  filter: FilterType;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onFilterChange: (filter: FilterType) => void;
  onClearCompleted: () => void;
}

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "active", label: "未完成" },
  { value: "completed", label: "已完成" },
];

export function TodoList({
  todos, filter, onToggle, onDelete,
  onFilterChange, onClearCompleted,
}: TodoListProps) {
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="todo-list">
      <div className="filters">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            className={filter === f.value ? "active" : ""}
            onClick={() => onFilterChange(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filteredTodos.length === 0 ? (
        <p className="empty-hint">
          {todos.length === 0 ? "还没有待办事项" : "当前筛选没有待办"}
        </p>
      ) : (
        <ul>
          {filteredTodos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </ul>
      )}

      {todos.length > 0 && (
        <div className="todo-footer">
          <span>{activeCount} 项未完成</span>
          {todos.some((t) => t.completed) && (
            <button className="clear-btn" onClick={onClearCompleted}>清除已完成</button>
          )}
        </div>
      )}
    </div>
  );
}
```

### Step 6: App 组件（src/App.tsx）

负责**状态管理**和**组件组合**：

```tsx
import { useState, useEffect } from "react";
import type { Todo, FilterType } from "./types";
import { TodoInput } from "./components/TodoInput";
import { TodoList } from "./components/TodoList";

const STORAGE_KEY = "react-todos";

function loadTodos(): Todo[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  function handleAdd(text: string) {
    const newTodo: Todo = { id: Date.now(), text, completed: false };
    setTodos((prev) => [...prev, newTodo]);
  }

  function handleToggle(id: number) {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  function handleDelete(id: number) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function handleClearCompleted() {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }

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
```

### Step 7: 运行查看效果

```bash
npm run dev
```

打开 `http://localhost:5173`，功能完整：添加、完成、删除、筛选、清除已完成、localStorage 持久化。

### 组件结构图

```
App（管理所有状态）
├── TodoInput        ← 输入框 + 添加按钮
└── TodoList         ← 列表容器
    ├── 筛选按钮组
    ├── TodoItem ×N  ← 每个待办项
    │   ├── 复选框
    │   ├── 文本
    │   └── 删除按钮
    └── 底部统计
```

**数据流**：App 管理状态 → Props 向下传递 → 子组件通过回调通知 App 更新。

---

## 10. 常用 React 模式

### 受控组件

表单元素的值由 React state 控制：

```tsx
const [value, setValue] = useState("");
<input value={value} onChange={(e) => setValue(e.target.value)} />
```

### 列表 key

```tsx
// ❌ index 做 key（增删时出 bug）
{items.map((item, i) => <li key={i}>{item}</li>)}
// ✅ 唯一 id
{items.map(item => <li key={item.id}>{item.text}</li>)}
```

### 条件渲染注意事项

```tsx
// 注意：0 也会被渲染！
{count && <p>有 {count} 条</p>}     // count=0 时渲染 "0"
{count > 0 && <p>有 {count} 条</p>} // ✅ 正确
```

### 状态提升

多个组件需要共享数据时，把状态提升到最近的公共父组件：

```tsx
function Parent() {
  const [count, setCount] = useState(0); // 共享状态
  return (
    <>
      <ChildA count={count} />
      <ChildB onIncrement={() => setCount(c => c + 1)} />
    </>
  );
}
```

---

## 11. React DevTools

浏览器扩展，帮你调试 React 应用：

- **安装**：[Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) / [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)
- **Components 面板**：查看组件树、Props、State，实时修改
- **Profiler 面板**：录制渲染过程，分析性能瓶颈
- **使用**：F12 → 切换到 "Components" 标签

---

## 12. 常见错误

### key 警告

```
Warning: Each child in a list should have a unique "key" prop.
```

`map` 渲染列表时必须提供 `key`，用唯一 id 而非 index。

### useEffect 无限循环

```tsx
// ❌ 对象作为依赖，每次渲染都是新引用 → 无限循环
useEffect(() => { setUser({ ...user, age: 25 }); }, [user]);
// ✅ 只依赖必要值
useEffect(() => { setUser(prev => ({ ...prev, age: 25 })); }, [user.name]);
```

### 直接修改状态

```tsx
// ❌ 同一个引用，React 不会触发更新
items.push("d");
setItems(items);
// ✅ 创建新数组
setItems(prev => [...prev, "d"]);
```

### 类型不匹配

```tsx
const [count, setCount] = useState(0);
setCount("hello"); // ❌ string 不能赋值给 number
```

---

## 13. 练习题

### 基础

**练习 1**：给 Todo 应用添加"编辑"功能

要求：
- 双击待办文本进入编辑模式
- 按回车保存，按 Esc 取消
- 空内容不允许保存

```tsx
// 在 TodoItem 中添加 editing 状态
const [editing, setEditing] = useState(false);
const [editText, setEditText] = useState("");

<span onDoubleClick={() => {
  setEditing(true);
  setEditText(todo.text);
}}>
  {todo.text}
</span>
```

### 进阶

**练习 2**：用 `useContext` 实现全局状态

当组件层级深时，Props 逐层传递很繁琐。`useContext` 让任意子组件直接访问共享状态：

```tsx
import { createContext, useContext, useState } from "react";

// 1. 创建 Context
const TodoContext = createContext<TodoContextType | null>(null);

// 2. Provider 包裹应用
function TodoProvider({ children }: { children: React.ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  // ... 提供 addTodo, toggleTodo, deleteTodo
  return <TodoContext.Provider value={{ todos, addTodo, toggleTodo, deleteTodo }}>
    {children}
  </TodoContext.Provider>;
}

// 3. 自定义 Hook
function useTodos() {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error("useTodos must be inside TodoProvider");
  return ctx;
}

// 4. 任意子组件直接使用，无需 Props
function TodoItem({ todo }: { todo: Todo }) {
  const { toggleTodo } = useTodos();
  return <li onClick={() => toggleTodo(todo.id)}>{todo.text}</li>;
}
```

---

## 14. 知识检查清单

学完本章后，你应该能回答以下问题：

- [ ] 什么是组件？什么是 JSX？
- [ ] Props 和 State 的区别是什么？
- [ ] 如何给组件的 Props 定义类型？
- [ ] `useState` 的基本用法是什么？
- [ ] 为什么不能直接修改状态？
- [ ] `useEffect` 的依赖数组有什么作用？
- [ ] 什么是受控组件？
- [ ] 列表渲染为什么需要 `key`？
- [ ] 如何在 React 中处理表单提交？
- [ ] 组件之间如何通信（Props 向下，回调向上）？

---

## 15. 扩展阅读

- [React 官方文档（中文）](https://zh-hans.react.dev/)
- [React + TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [Vite 官方文档](https://vitejs.dev/)
- [useHooks](https://usehooks.com/) — 常用自定义 Hooks

---

**下一章**: [第08章 · Node.js + Express](../08-node-express/) — 用 TypeScript 写后端 API
