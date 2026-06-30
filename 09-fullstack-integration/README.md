# 第09章 · 前后端联调（实战：React 连 Express）

> **目标**: 理解前后端架构，能实现前端调用后端 API
> **实战项目**: React 前端 + Express 后端联调
> **前置**: [第07章 React](../07-react-ts/) + [第08章 Express](../08-node-express/)

---

## TL;DR

- **前端发 fetch，后端返 JSON** — 浏览器用 `fetch()` 发 HTTP 请求，Express 返回 JSON 数据
- **共享类型保证一致** — 前后端用同一套 TypeScript 类型，接口不会对不上
- **Vite 代理解决跨域** — 开发时前端 5173 端口代理到后端 3000 端口，避免 CORS 报错
- **如果只记一件事**: 前后端分离 = 两个进程通过 HTTP 通信，TypeScript 类型是它们的"合同"

---

## 1. 前后端架构

### 1.1 客户端 vs 服务端

在前面的章节中，我们分别学习了：
- **第07章**: React 前端（运行在浏览器）
- **第08章**: Express 后端（运行在服务器）

现在要把它们**连起来**，让前端能调用后端的 API。

```
┌─────────────────┐         HTTP 请求          ┌─────────────────┐
│                 │  ──────────────────────→   │                 │
│   React 前端    │   GET /api/todos          │  Express 后端   │
│   (浏览器)      │   POST /api/todos         │  (Node.js)      │
│                 │  ←──────────────────────   │                 │
└─────────────────┘         JSON 响应          └─────────────────┘
```

### 1.2 为什么要分开？

| 原因 | 说明 |
|------|------|
| **职责分离** | 前端管 UI，后端管数据和业务逻辑 |
| **独立部署** | 前端可以放 CDN，后端可以水平扩展 |
| **多端复用** | 同一个 API 可以给 Web、移动端、小程序用 |
| **团队协作** | 前端和后端可以并行开发 |

### 1.3 数据流向

```
用户点击"添加"按钮
       ↓
React 组件调用 addTodo("买菜")
       ↓
api.ts 发送 POST /api/todos { title: "买菜" }
       ↓
Express 收到请求，创建 Todo，返回 JSON
       ↓
api.ts 解析响应，返回 Todo 对象
       ↓
React 更新状态，UI 显示新 Todo
```

### 1.4 API 契约

前后端需要约定好"接口长什么样"，这就是 **API 契约**：

```typescript
// 契约：POST /api/todos
// 请求体: { title: string }
// 响应体: { success: boolean, data: Todo }

// 前端按照这个格式发请求
// 后端按照这个格式返回响应
// 两边都用同一套类型定义
```

---

## 2. 项目结构

### 2.1 Monorepo vs 分仓

| 方案 | 说明 | 适用场景 |
|------|------|----------|
| **Monorepo** | 前后端放在同一个仓库，用 `packages/` 或 `apps/` 分隔 | 小团队、全栈项目 |
| **分仓** | 前端一个仓库，后端一个仓库 | 大团队、独立部署 |

本教程用 **Monorepo**，因为：
- 学习简单，一个目录搞定
- 可以共享类型文件
- 方便同时启动前后端

### 2.2 目录结构

```
fullstack-todo/
├── shared/                 ← 共享代码
│   └── types.ts            ← 前后端共用的类型定义
├── client/                 ← React 前端
│   ├── src/
│   │   ├── api.ts          ← API 封装
│   │   ├── hooks/
│   │   │   └── useTodos.ts ← 自定义 Hook
│   │   ├── App.tsx         ← 根组件
│   │   └── ...
│   ├── vite.config.ts      ← Vite 配置（含代理）
│   └── package.json
├── server/                 ← Express 后端
│   ├── src/
│   │   ├── server.ts       ← 服务器入口
│   │   └── storage.ts      ← 数据存储
│   └── package.json
└── package.json            ← 根 package.json（可选）
```

### 2.3 Vite 代理开发

开发时，前端跑在 `localhost:5173`，后端跑在 `localhost:3000`。

直接请求会遇到 **CORS 错误**（跨域被浏览器拦截）。解决方案：

```
浏览器 → localhost:5173/api/todos → Vite 代理 → localhost:3000/api/todos
```

Vite 把 `/api` 开头的请求转发给后端，浏览器以为请求的是同一个域名，就不会报 CORS 错误。

---

## 3. API 调用基础

### 3.1 fetch 封装

原生 `fetch` 用起来有点繁琐，我们封装一下：

```typescript
// api.ts

const API_BASE = "/api";  // 开发时 Vite 会代理到后端

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "请求失败" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, data: unknown) =>
    request<T>(url, { method: "POST", body: JSON.stringify(data) }),
  put: <T>(url: string, data: unknown) =>
    request<T>(url, { method: "PUT", body: JSON.stringify(data) }),
  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};
```

### 3.2 async/await

API 调用是异步操作，必须用 `async/await`：

```typescript
// ❌ 错误：fetch 返回 Promise，不是数据
const todos = fetch("/api/todos");

// ✅ 正确：await 等待 Promise 完成
const todos = await fetch("/api/todos");
const data = await todos.json();
```

### 3.3 错误处理

网络请求可能失败，必须处理错误：

```typescript
async function loadTodos() {
  try {
    const data = await api.get<Todo[]>("/todos");
    setTodos(data);
  } catch (error) {
    // 网络错误、服务器错误、JSON 解析错误都会到这里
    setError(error instanceof Error ? error.message : "加载失败");
  }
}
```

### 3.4 loading 状态

请求需要时间，要给用户反馈：

```typescript
const [loading, setLoading] = useState(false);

async function loadTodos() {
  setLoading(true);
  try {
    const data = await api.get<Todo[]>("/todos");
    setTodos(data);
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);  // 无论成功失败，都要结束 loading
  }
}
```

---

## 4. 共享 TypeScript 类型

### 4.1 为什么前后端用同一套类型？

**没有共享类型时**：

```typescript
// 前端定义
interface Todo {
  id: number;
  text: string;        // ← 前端叫 text
  done: boolean;
}

// 后端定义
interface Todo {
  id: number;
  title: string;       // ← 后端叫 title
  completed: boolean;
}

// 结果：前端发 { text: "买菜" }，后端期望 { title: "买菜" } → 数据丢失！
```

**有共享类型时**：

```typescript
// shared/types.ts — 前后端都引用这个文件
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

// 前端 import { Todo } from "../../shared/types";
// 后端 import { Todo } from "../../shared/types";
// 两边类型完全一致，编译时就能发现不匹配
```

### 4.2 shared/types.ts

```typescript
// shared/types.ts

/** 单条 Todo */
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

/** 创建 Todo 的请求体 */
export interface CreateTodoDto {
  title: string;
}

/** 更新 Todo 的请求体 */
export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

/** 统一 API 响应格式 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### 4.3 import type

用 `import type` 只导入类型，不导入运行时代码：

```typescript
import type { Todo, ApiResponse } from "../../shared/types";

// 等价于
import { Todo, ApiResponse } from "../../shared/types";
// 但 import type 在编译后会被完全删除，不产生任何 JS 代码
```

**什么时候用 `import type`？**
- 只用于类型注解（`interface`、`type`、泛型参数）
- 不用于运行时值（函数调用、`new`、`typeof`）

---

## 5. Vite 开发代理

### 5.1 vite.config.ts 配置

```typescript
// client/vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // 所有 /api 开头的请求，代理到后端
      "/api": {
        target: "http://localhost:3000",  // 后端地址
        changeOrigin: true,               // 修改 Origin 头为目标地址
      },
    },
  },
});
```

### 5.2 代理工作原理

```
前端请求: fetch("/api/todos")
         ↓
浏览器发到: http://localhost:5173/api/todos
         ↓
Vite 开发服务器拦截 /api 前缀
         ↓
转发到: http://localhost:3000/api/todos
         ↓
Express 处理请求，返回 JSON
         ↓
Vite 把响应返回给浏览器
```

浏览器看到的请求始终是 `localhost:5173`，所以不会触发 CORS 检查。

### 5.3 开发 vs 生产

| 环境 | 代理 | CORS |
|------|------|------|
| **开发** | Vite 代理 `/api` 到后端 | 不需要，同源 |
| **生产** | Nginx 反向代理 / 同域名部署 | 需要配置 CORS 或反向代理 |

生产环境通常用 Nginx 做反向代理：

```nginx
# 生产环境 Nginx 配置
server {
    listen 80;
    server_name myapp.com;

    # 前端静态文件
    location / {
        root /var/www/client/dist;
        try_files $uri /index.html;
    }

    # API 请求代理到后端
    location /api {
        proxy_pass http://localhost:3000;
    }
}
```

---

## 6. 自定义 Hook

### 6.1 什么是自定义 Hook？

自定义 Hook 是把**可复用的状态逻辑**提取到独立函数中。

```typescript
// 原本在组件里
const [todos, setTodos] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

// 提取成 Hook
function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // ... 返回 todos, loading, error, addTodo, toggleTodo, deleteTodo
}
```

### 6.2 useTodos Hook

```typescript
// hooks/useTodos.ts
import { useState, useEffect } from "react";
import type { Todo, CreateTodoDto, UpdateTodoDto } from "../../shared/types";
import { api } from "../api";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 加载数据
  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Todo[]>("/todos");
      setTodos(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }

  async function addTodo(dto: CreateTodoDto) {
    const res = await api.post<Todo>("/todos", dto);
    setTodos((prev) => [...prev, res]);
  }

  async function toggleTodo(id: number) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    const res = await api.put<Todo>(`/todos/${id}`, {
      completed: !todo.completed,
    });
    setTodos((prev) => prev.map((t) => (t.id === id ? res : t)));
  }

  async function deleteTodo(id: number) {
    await api.delete(`/todos/${id}`);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return { todos, loading, error, addTodo, toggleTodo, deleteTodo, reload: loadTodos };
}
```

### 6.3 使用 Hook

```tsx
function App() {
  const { todos, loading, error, addTodo, toggleTodo, deleteTodo } = useTodos();

  if (loading) return <p>加载中...</p>;
  if (error) return <p>错误: {error}</p>;

  return (
    <div>
      <TodoInput onAdd={addTodo} />
      <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </div>
  );
}
```

---

## 7. 实战：联调

现在把第07章的 React 前端和第08章的 Express 后端连接起来。

### Step 1: 项目结构

创建以下目录结构：

```
fullstack-todo/
├── shared/
│   └── types.ts
├── client/
│   ├── src/
│   │   ├── api.ts
│   │   ├── hooks/
│   │   │   └── useTodos.ts
│   │   ├── components/
│   │   │   ├── TodoInput.tsx
│   │   │   ├── TodoItem.tsx
│   │   │   └── TodoList.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── server/
│   ├── src/
│   │   ├── server.ts
│   │   └── storage.ts
│   ├── tsconfig.json
│   └── package.json
└── package.json
```

### Step 2: 创建 shared/types.ts

这是前后端共享的类型定义，保证两边数据结构一致：

```typescript
// shared/types.ts

/** 单条 Todo */
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string; // ISO 8601 格式
}

/** 创建 Todo 的请求体 */
export interface CreateTodoDto {
  title: string;
}

/** 更新 Todo 的请求体 */
export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

/** 统一 API 响应格式 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### Step 3: 后端引用 shared 类型

修改 `server/src/server.ts`，引用共享类型：

```typescript
// server/src/server.ts
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import type { Todo, CreateTodoDto, UpdateTodoDto, ApiResponse } from "../../shared/types.js";
import { getAllTodos, getTodoById, createTodo, updateTodo, deleteTodo } from "./storage.js";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// GET /api/todos
app.get("/api/todos", (_req, res: Response<ApiResponse<Todo[]>>) => {
  const todos = getAllTodos();
  res.json({ success: true, data: todos });
});

// POST /api/todos
app.post("/api/todos", (req: Request<{}, {}, CreateTodoDto>, res: Response<ApiResponse<Todo>>) => {
  const { title } = req.body;
  if (!title || title.trim() === "") {
    res.status(400).json({ success: false, error: "title 不能为空" });
    return;
  }
  const todo = createTodo({ title: title.trim() });
  res.status(201).json({ success: true, data: todo });
});

// PUT /api/todos/:id
app.put("/api/todos/:id", (req: Request<{ id: string }, {}, UpdateTodoDto>, res: Response<ApiResponse<Todo>>) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ success: false, error: "ID 必须是数字" });
    return;
  }
  const todo = updateTodo(id, req.body);
  if (!todo) {
    res.status(404).json({ success: false, error: "Todo 不存在" });
    return;
  }
  res.json({ success: true, data: todo });
});

// DELETE /api/todos/:id
app.delete("/api/todos/:id", (req: Request<{ id: string }>, res: Response<ApiResponse<null>>) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ success: false, error: "ID 必须是数字" });
    return;
  }
  const ok = deleteTodo(id);
  if (!ok) {
    res.status(404).json({ success: false, error: "Todo 不存在" });
    return;
  }
  res.json({ success: true, data: null });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
```

### Step 4: 前端 Vite 配置代理

```typescript
// client/vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
```

### Step 5: 前端创建 api.ts 封装 fetch

```typescript
// client/src/api.ts
import type { ApiResponse } from "../../shared/types";

const API_BASE = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const data: ApiResponse<T> = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || `请求失败: ${response.status}`);
  }

  return data.data as T;
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, body: unknown) =>
    request<T>(url, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(url: string, body: unknown) =>
    request<T>(url, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};
```

### Step 6: 写 useTodos Hook

```typescript
// client/src/hooks/useTodos.ts
import { useState, useEffect } from "react";
import type { Todo, CreateTodoDto } from "../../../shared/types";
import { api } from "../api";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<Todo[]>("/todos");
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }

  async function addTodo(dto: CreateTodoDto) {
    try {
      const newTodo = await api.post<Todo>("/todos", dto);
      setTodos((prev) => [...prev, newTodo]);
      return newTodo;
    } catch (err) {
      setError(err instanceof Error ? err.message : "添加失败");
      throw err;
    }
  }

  async function toggleTodo(id: number) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      const updated = await api.put<Todo>(`/todos/${id}`, {
        completed: !todo.completed,
      });
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失败");
    }
  }

  async function deleteTodo(id: number) {
    try {
      await api.delete(`/todos/${id}`);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    }
  }

  function clearError() {
    setError(null);
  }

  return {
    todos,
    loading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearError,
    reload: loadTodos,
  };
}
```

### Step 7: 改造 App.tsx 用 useTodos

```tsx
// client/src/App.tsx
import { useState } from "react";
import { useTodos } from "./hooks/useTodos";
import { TodoInput } from "./components/TodoInput";
import { TodoList } from "./components/TodoList";

export function App() {
  const { todos, loading, error, addTodo, toggleTodo, deleteTodo, clearError } = useTodos();
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  async function handleAdd(title: string) {
    try {
      await addTodo({ title });
    } catch {
      // 错误已在 Hook 中处理
    }
  }

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  return (
    <div className="app">
      <h1>📝 全栈 Todo</h1>

      {/* 错误提示 */}
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={clearError}>✕</button>
        </div>
      )}

      {/* 输入框 */}
      <TodoInput onAdd={handleAdd} disabled={loading} />

      {/* 筛选按钮 */}
      <div className="filters">
        {(["all", "active", "completed"] as const).map((f) => (
          <button
            key={f}
            className={filter === f ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "全部" : f === "active" ? "未完成" : "已完成"}
          </button>
        ))}
      </div>

      {/* 加载状态 */}
      {loading ? (
        <p className="loading">加载中...</p>
      ) : (
        <TodoList todos={filteredTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
      )}

      {/* 统计 */}
      <p className="stats">
        共 {todos.length} 项，{todos.filter((t) => !t.completed).length} 项未完成
      </p>
    </div>
  );
}
```

### Step 8: 同时启动前后端测试

打开**两个终端**：

```bash
# 终端 1：启动后端
cd fullstack-todo/server
npm install
npm run dev
# 输出: 🚀 Server running at http://localhost:3000

# 终端 2：启动前端
cd fullstack-todo/client
npm install
npm run dev
# 输出: VITE v5.x.x  ready in xxx ms
#       → Local: http://localhost:5173/
```

打开浏览器访问 `http://localhost:5173`，应该能看到：
1. 页面加载时显示"加载中..."
2. 加载完成后显示空列表（后端还没有数据）
3. 输入"买菜"按回车，新 Todo 出现在列表中
4. 点击复选框可以切换完成状态
5. 点击删除按钮可以删除 Todo

**验证数据持久化**：
1. 刷新页面，数据还在（因为存在后端内存中）
2. 重启后端，数据丢失（因为是内存存储，第10章会加数据库）

---

## 8. 错误处理与用户提示

### 8.1 网络错误

```typescript
try {
  const data = await api.get<Todo[]>("/todos");
} catch (error) {
  if (error instanceof TypeError && error.message.includes("fetch")) {
    // 网络不通（后端没启动、断网）
    showToast("网络错误，请检查后端是否启动");
  } else {
    // 服务器返回错误
    showToast(error.message);
  }
}
```

### 8.2 API 错误

后端返回的错误格式：

```json
{
  "success": false,
  "error": "title 不能为空"
}
```

前端解析：

```typescript
const data = await response.json();
if (!data.success) {
  throw new Error(data.error);  // 显示后端返回的错误信息
}
```

### 8.3 超时处理

```typescript
async function fetchWithTimeout(url: string, timeout = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return response;
  } catch (error) {
    clearTimeout(timer);
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("请求超时，请重试");
    }
    throw error;
  }
}
```

### 8.4 重试机制

```typescript
async function fetchWithRetry(url: string, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fetch(url);
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise((r) => setTimeout(r, 1000 * (i + 1))); // 递增延迟
    }
  }
}
```

### 8.5 Toast 通知

```tsx
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return <div className="toast">{message}</div>;
}
```

---

## 9. 加载状态

### 9.1 Skeleton（骨架屏）

加载时显示灰色占位块，比 spinner 体验更好：

```tsx
function TodoSkeleton() {
  return (
    <div className="skeleton">
      <div className="skeleton-item" />
      <div className="skeleton-item" />
      <div className="skeleton-item" />
    </div>
  );
}

// 使用
{loading ? <TodoSkeleton /> : <TodoList todos={todos} />}
```

### 9.2 Spinner（加载动画）

```tsx
function Spinner() {
  return <div className="spinner">⏳ 加载中...</div>;
}
```

### 9.3 Disabled 状态

加载时禁用按钮，防止重复提交：

```tsx
function TodoInput({ onAdd, disabled }: TodoInputProps) {
  return (
    <input
      disabled={disabled}
      placeholder={disabled ? "加载中..." : "输入待办..."}
    />
  );
}
```

### 9.4 乐观更新简介

先更新 UI，再发请求。如果请求失败，回滚 UI：

```typescript
async function toggleTodo(id: number) {
  // 1. 先更新 UI（乐观）
  setTodos((prev) =>
    prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
  );

  try {
    // 2. 发请求
    await api.put(`/todos/${id}`, { completed: !todo.completed });
  } catch (error) {
    // 3. 失败则回滚
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    showToast("更新失败");
  }
}
```

---

## 10. 常见错误

### 10.1 CORS 报错

**现象**：

```
Access to fetch at 'http://localhost:3000/api/todos' from origin
'http://localhost:5173' has been blocked by CORS policy
```

**原因**：前端直接请求后端，浏览器拦截跨域请求。

**解决**：
- 开发环境：用 Vite 代理（推荐）
- 生产环境：后端加 `cors()` 中间件，或用 Nginx 反向代理

### 10.2 代理没生效

**现象**：请求发到了 `localhost:5173/api/todos`，返回 404。

**原因**：Vite 配置错误，或路径不匹配。

**检查**：
```typescript
// vite.config.ts
server: {
  proxy: {
    "/api": {                    // 必须以 / 开头
      target: "http://localhost:3000",
      changeOrigin: true,
    },
  },
},
```

### 10.3 类型不匹配

**现象**：编译报错 `Property 'title' does not exist on type 'Todo'`。

**原因**：前后端类型定义不一致。

**解决**：确保两边都引用 `shared/types.ts`。

### 10.4 端口冲突

**现象**：`Error: listen EADDRINUSE: address already in use :::3000`。

**解决**：
```bash
# 找到占用端口的进程
lsof -i :3000

# 杀掉进程
kill -9 <PID>
```

### 10.5 CORS + Cookie

如果需要携带 Cookie（登录态），代理不够用，需要后端配置：

```typescript
// 后端
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,  // 允许 Cookie
}));

// 前端
fetch("/api/todos", {
  credentials: "include",  // 携带 Cookie
});
```

---

## 11. 练习题

### 基础：加错误 Toast

给应用添加 Toast 通知组件：

1. 创建 `Toast.tsx` 组件
2. 在 `useTodos` Hook 中，错误时显示 Toast
3. Toast 3 秒后自动消失

```tsx
// 提示
const [toast, setToast] = useState<string | null>(null);

function showToast(message: string) {
  setToast(message);
  setTimeout(() => setToast(null), 3000);
}
```

### 进阶：乐观更新

改造 `toggleTodo`，实现乐观更新：

1. 先更新本地状态
2. 再发 API 请求
3. 请求失败则回滚

```typescript
// 提示
async function toggleTodo(id: number) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  // 乐观更新
  setTodos(prev => prev.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  ));

  try {
    await api.put(`/todos/${id}`, { completed: !todo.completed });
  } catch {
    // 回滚
    setTodos(prev => prev.map(t =>
      t.id === id ? { ...t, completed: todo.completed } : t
    ));
  }
}
```

---

## 12. 知识检查清单

学完本章后，你应该能回答以下问题：

- [ ] 前后端为什么要分离？
- [ ] 什么是 API 契约？为什么要共享类型？
- [ ] `fetch` 的基本用法是什么？
- [ ] `async/await` 怎么处理错误？
- [ ] Vite 代理怎么配置？为什么能解决 CORS？
- [ ] 什么是自定义 Hook？什么时候提取 Hook？
- [ ] `useTodos` Hook 封装了哪些逻辑？
- [ ] 乐观更新是什么？有什么优缺点？
- [ ] 开发环境和生产环境的 CORS 处理有什么区别？
- [ ] 前后端同时启动需要几个终端？

---

## 项目文件结构

```
project/
├── shared/
│   └── types.ts              ← 前后端共享类型
├── client/
│   ├── src/
│   │   ├── api.ts            ← API 封装
│   │   ├── hooks/
│   │   │   └── useTodos.ts   ← 自定义 Hook
│   │   ├── App.tsx           ← 根组件
│   │   └── main.tsx          ← 入口
│   ├── vite.config.ts        ← Vite 配置（含代理）
│   └── package.json
└── server/
    ├── src/
    │   ├── server.ts         ← Express 服务器
    │   └── storage.ts        ← 内存存储
    └── package.json
```

**运行方式**:

```bash
# 终端 1：启动后端
cd project/server
npm install
npm run dev

# 终端 2：启动前端
cd project/client
npm install
npm run dev

# 打开 http://localhost:5173
```

---

**下一章**: [第10章 · 毕业项目](../10-graduation/) — 全栈 Todo + 数据库
