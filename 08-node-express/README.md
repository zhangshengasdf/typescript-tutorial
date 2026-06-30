# 第08章 · Node.js + Express（实战：Todo API）

> **目标**: 理解 Node.js 运行时，能用 Express + TypeScript 开发完整的 REST API
> **实战项目**: Todo REST API — 支持增删改查（GET / POST / PUT / DELETE）
> **前置知识**: 第06章 TypeScript 类型系统

---

## TL;DR

> **Node.js** = 浏览器外的 JavaScript 运行时，让你用 JS 写后端
> **Express** = 最流行的 Node.js Web 框架，简化 HTTP 服务开发
> **REST API** = 用 HTTP 动词（GET/POST/PUT/DELETE）操作资源（Todo）
> **如果只记一件事**: `app.get("/path", handler)` 就是一个接口，4 个方法 = 完整 CRUD

---

## 1. Node.js 是什么？

### 1.1 浏览器 vs Node.js

| 对比项 | 浏览器 | Node.js |
|--------|--------|---------|
| JS 引擎 | V8（Chrome）、SpiderMonkey（Firefox） | V8（和 Chrome 相同） |
| 全局对象 | `window` / `document` | `global` / `process` |
| 能做的事 | 操作 DOM、发请求 | 读写文件、起服务器、操作数据库 |
| 不能做的事 | 读本地文件（安全限制） | 操作 DOM（没有 DOM） |
| 模块系统 | ES Modules（`import`） | CommonJS（`require`）+ ES Modules |

**一句话**: Node.js 把 Chrome 的 JS 引擎搬到了服务端，让 JavaScript "出了浏览器"。

### 1.2 为什么用 Node.js 做后端？

- **语言统一**: 前后端都用 TypeScript，类型可以共享
- **非阻塞 I/O**: 一个请求在等数据库时，不会卡住其他请求
- **npm 生态**: 200 万+ 个包，几乎什么轮子都有
- **学习曲线低**: 已经会 JS/TS，不需要学新语言

### 1.3 Node.js 能做什么？

```
✅ Web 服务器（Express、Fastify）
✅ REST API / GraphQL API
✅ 命令行工具（CLI）
✅ 构建工具（Vite、Webpack 底层都是 Node）
✅ 桌面应用（Electron）
✅ 微服务、Serverless 函数
❌ 高性能计算（不如 Go / Rust）
❌ 操作系统级编程
```

---

## 2. npm / pnpm 包管理

### 2.1 npm 是什么？

npm = Node Package Manager，Node.js 自带的包管理工具。

```bash
# 检查版本
node -v    # v20.x.x
npm -v     # 10.x.x
```

### 2.2 初始化项目

```bash
mkdir my-api && cd my-api
npm init -y          # 生成 package.json（-y 跳过问答）
```

生成的 `package.json`：

```json
{
  "name": "my-api",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  }
}
```

### 2.3 安装依赖

```bash
# 生产依赖（运行时需要）
npm install express cors dotenv

# 开发依赖（只在开发/编译时需要）
npm install -D typescript @types/express @types/node tsx
```

**区别**:
- `npm install` → 写入 `dependencies` → 生产环境也要装
- `npm install -D` → 写入 `devDependencies` → 只在开发时需要

### 2.4 package.json 里的 scripts

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",   // 开发：热重载
    "build": "tsc",                      // 编译：TS → JS
    "start": "node dist/server.js"       // 生产：运行编译后的 JS
  }
}
```

```bash
npm run dev     # 执行 "dev" 对应的命令
npm run build   # 执行 "build" 对应的命令
```

### 2.5 pnpm（推荐替代 npm）

```bash
# 安装 pnpm
npm install -g pnpm

# 用法和 npm 几乎一样
pnpm init
pnpm install express
pnpm add -D typescript
pnpm dev
```

**pnpm 的优势**:
- 用硬链接共享包，磁盘占用更小
- 严格的依赖隔离，不会访问未声明的包
- 安装速度更快

---

## 3. TypeScript + Node 配置

### 3.1 安装 TypeScript

```bash
npm install -D typescript @types/node tsx
```

- `typescript` — TS 编译器
- `@types/node` — Node.js 内置模块的类型声明（`fs`、`path`、`process` 等）
- `tsx` — 直接运行 TS 文件的工具（不需要手动编译）

### 3.2 tsconfig.json（Node 项目）

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

**关键配置解释**:

| 配置项 | 值 | 为什么 |
|--------|-----|--------|
| `target` | `ES2022` | Node 18+ 完整支持 ES2022 |
| `module` | `ESNext` | 使用 `import/export` 语法 |
| `moduleResolution` | `bundler` | tsx 运行时用这个模式解析模块 |
| `strict` | `true` | 开启所有严格检查，养成好习惯 |
| `esModuleInterop` | `true` | 允许 `import express from 'express'` 这种写法 |

### 3.3 运行方式

```bash
# 方式 1: tsx（开发推荐，直接运行 .ts）
npx tsx src/server.ts

# 方式 2: tsx watch（热重载，文件改动自动重启）
npx tsx watch src/server.ts

# 方式 3: tsc 编译 + node 运行（生产推荐）
npx tsc
node dist/server.js
```

---

## 4. Express 基础

### 4.1 安装

```bash
npm install express
npm install -D @types/express
```

### 4.2 Hello World

```typescript
// src/server.ts
import express from "express";

const app = express();
const PORT = 3000;

// 定义一个 GET 接口
app.get("/", (req, res) => {
  res.send("Hello, Express!");
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
```

```bash
npx tsx src/server.ts
# 输出: 服务器运行在 http://localhost:3000
```

### 4.3 路由（Routing）

```typescript
// GET    /api/users      → 获取所有用户
// GET    /api/users/123  → 获取 ID 为 123 的用户
// POST   /api/users      → 创建用户
// PUT    /api/users/123  → 更新用户
// DELETE /api/users/123  → 删除用户

app.get("/api/users", (req, res) => {
  res.json([{ id: 1, name: "Alice" }]);
});

app.get("/api/users/:id", (req, res) => {
  const { id } = req.params;       // 路由参数
  res.json({ id, name: "Alice" });
});

app.post("/api/users", (req, res) => {
  const body = req.body;            // 请求体（需要 express.json() 中间件）
  res.status(201).json(body);
});
```

### 4.4 req 和 res 对象

```typescript
app.get("/api/search", (req, res) => {
  // req.query — 查询参数 ?keyword=hello&page=2
  const { keyword, page } = req.query;

  // req.params — 路由参数 /api/users/:id
  // req.body  — 请求体（POST/PUT 的 JSON 数据）

  // res.json()   — 返回 JSON
  // res.send()   — 返回文本/HTML
  // res.status() — 设置状态码
  // res.redirect() — 重定向

  res.json({ keyword, page });
});
```

---

## 5. REST API 设计

### 5.1 什么是 REST？

REST = Representational State Transfer，一种 API 设计风格（不是协议）。

**核心思想**: 一切都是**资源**，用 **HTTP 动词** 操作它。

```
资源（Resource）= Todo
动词（Verb）    = GET / POST / PUT / DELETE
```

### 5.2 HTTP 动词映射

| 动词 | 路径 | 含义 | 状态码 |
|------|------|------|--------|
| `GET` | `/api/todos` | 获取所有 Todo | 200 |
| `GET` | `/api/todos/:id` | 获取单个 Todo | 200 / 404 |
| `POST` | `/api/todos` | 创建新 Todo | 201 |
| `PUT` | `/api/todos/:id` | 更新 Todo | 200 / 404 |
| `DELETE` | `/api/todos/:id` | 删除 Todo | 200 / 404 |

### 5.3 状态码速查

```
2xx 成功:
  200 OK              — 请求成功
  201 Created         — 创建成功（POST）
  204 No Content      — 删除成功，无返回体

4xx 客户端错误:
  400 Bad Request     — 参数错误
  401 Unauthorized    — 未登录
  403 Forbidden       — 无权限
  404 Not Found       — 资源不存在
  422 Unprocessable   — 校验失败

5xx 服务端错误:
  500 Internal Error  — 服务器 bug
```

### 5.4 URL 设计最佳实践

```
✅ 好的:
  /api/todos          — 复数名词
  /api/todos/123      — ID 放在路径里
  /api/todos?page=2   — 分页用查询参数

❌ 不好的:
  /api/getTodos       — 不要放动词在 URL 里
  /api/todo           — 用复数
  /api/delete-todo    — DELETE 动词已经表示删除
```

---

## 6. 中间件

### 6.1 什么是中间件？

中间件 = 请求处理管线上的"拦截器"。每个请求都会依次经过它们。

```
请求 → [中间件1] → [中间件2] → [路由处理] → 响应
```

```typescript
// 一个最简单的中间件
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();  // 调用 next() 才会继续往下走
});
```

### 6.2 常用内置中间件

```typescript
// 解析 JSON 请求体（必须！否则 req.body 是 undefined）
app.use(express.json());

// 解析 URL 编码的表单数据
app.use(express.urlencoded({ extended: true }));
```

### 6.3 第三方中间件

```bash
npm install cors morgan
npm install -D @types/cors @types/morgan
```

```typescript
import cors from "cors";
import morgan from "morgan";

app.use(cors());                    // 允许跨域请求
app.use(morgan("dev"));             // 请求日志（GET /api/todos 200 5.123 ms）
```

### 6.4 错误处理中间件

```typescript
// 必须有 4 个参数 (err, req, res, next) 才是错误处理中间件
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.message);
  res.status(500).json({ error: "服务器内部错误" });
});
```

---

## 7. 实战：Todo API

从零开始构建完整的 Todo REST API。

### Step 1: 初始化项目 + 安装依赖

```bash
mkdir todo-api && cd todo-api
npm init -y

# 生产依赖
npm install express cors dotenv

# 开发依赖
npm install -D typescript @types/express @types/cors @types/node tsx
```

修改 `package.json` 的 `type` 和 `scripts`:

```json
{
  "name": "todo-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

> **`"type": "module"`**: 启用 ES Modules（`import/export`），这是现代 Node.js 的推荐方式。

### Step 2: tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

### Step 3: 定义 Todo 类型

```typescript
// src/types.ts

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

> **Dto = Data Transfer Object**: 表示"传输数据的形状"，和数据库实体区分开。

### Step 4: 内存存储模块

```typescript
// src/storage.ts

import { Todo, CreateTodoDto, UpdateTodoDto } from "./types.js";

/** 内存数组（模拟数据库） */
let todos: Todo[] = [];
let nextId = 1;

/** 获取所有 */
export function getAllTodos(): Todo[] {
  return todos;
}

/** 根据 ID 获取 */
export function getTodoById(id: number): Todo | undefined {
  return todos.find((t) => t.id === id);
}

/** 创建 */
export function createTodo(dto: CreateTodoDto): Todo {
  const todo: Todo = {
    id: nextId++,
    title: dto.title,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.push(todo);
  return todo;
}

/** 更新 */
export function updateTodo(id: number, dto: UpdateTodoDto): Todo | undefined {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return undefined;
  if (dto.title !== undefined) todo.title = dto.title;
  if (dto.completed !== undefined) todo.completed = dto.completed;
  return todo;
}

/** 删除 */
export function deleteTodo(id: number): boolean {
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return false;
  todos.splice(index, 1);
  return true;
}
```

> 注意 `.js` 后缀：ESM 模式下 import 路径必须写完整扩展名（即使源文件是 `.ts`）。

### Step 5: GET /api/todos — 获取列表

```typescript
// 在 server.ts 中

import { getAllTodos } from "./storage.js";

app.get("/api/todos", (_req, res) => {
  const todos = getAllTodos();
  res.json({ success: true, data: todos });
});
```

```bash
curl http://localhost:3000/api/todos
# {"success":true,"data":[]}
```

### Step 6: POST /api/todos — 创建

```typescript
app.post("/api/todos", (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    res.status(400).json({ success: false, error: "title 不能为空" });
    return;
  }

  const todo = createTodo({ title: title.trim() });
  res.status(201).json({ success: true, data: todo });
});
```

```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "学 Express"}'
# {"success":true,"data":{"id":1,"title":"学 Express","completed":false,"createdAt":"2025-01-01T00:00:00.000Z"}}
```

### Step 7: PUT /api/todos/:id — 更新

```typescript
app.put("/api/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ success: false, error: "ID 必须是数字" });
    return;
  }

  const { title, completed } = req.body;

  if (title === undefined && completed === undefined) {
    res.status(400).json({ success: false, error: "至少提供 title 或 completed" });
    return;
  }

  const todo = updateTodo(id, { title, completed });
  if (!todo) {
    res.status(404).json({ success: false, error: "Todo 不存在" });
    return;
  }

  res.json({ success: true, data: todo });
});
```

```bash
curl -X PUT http://localhost:3000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
# {"success":true,"data":{"id":1,"title":"学 Express","completed":true,...}}
```

### Step 8: DELETE /api/todos/:id — 删除

```typescript
app.delete("/api/todos/:id", (req, res) => {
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
```

```bash
curl -X DELETE http://localhost:3000/api/todos/1
# {"success":true,"data":null}
```

### Step 9: 错误处理中间件

```typescript
// 404 兜底
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "接口不存在" });
});

// 全局错误处理
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("未捕获的错误:", err.message);
  res.status(500).json({ success: false, error: "服务器内部错误" });
});
```

> 中间件的顺序很重要！404 兜底和错误处理必须放在所有路由**之后**。

### Step 10: 启动和测试

```bash
# 开发模式启动（热重载）
npm run dev
# 输出: 🚀 Server running at http://localhost:3000
```

```bash
# 用 curl 测试完整流程

# 1. 获取列表（空）
curl http://localhost:3000/api/todos

# 2. 创建两条 Todo
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "学 Node.js"}'

curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "学 Express"}'

# 3. 获取列表（两条）
curl http://localhost:3000/api/todos

# 4. 更新第一条
curl -X PUT http://localhost:3000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# 5. 删除第二条
curl -X DELETE http://localhost:3000/api/todos/2

# 6. 验证只剩一条
curl http://localhost:3000/api/todos
```

---

## 8. 测试 API

### 8.1 curl（命令行）

```bash
# GET 请求
curl http://localhost:3000/api/todos

# POST 请求（注意 -H 和 -d）
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "新任务"}'

# 看响应头（-v = verbose）
curl -v http://localhost:3000/api/todos
```

### 8.2 VS Code REST Client 扩展

安装 [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) 扩展，然后创建 `.http` 文件：

```http
### 获取所有 Todo
GET http://localhost:3000/api/todos

### 创建 Todo
POST http://localhost:3000/api/todos
Content-Type: application/json

{
  "title": "通过 REST Client 创建"
}

### 更新 Todo
PUT http://localhost:3000/api/todos/1
Content-Type: application/json

{
  "completed": true
}

### 删除 Todo
DELETE http://localhost:3000/api/todos/1
```

> 点击 `Send Request` 即可发送，响应直接显示在编辑器里。

### 8.3 Postman

1. 下载 [Postman](https://www.postman.com/downloads/)
2. 创建 Collection "Todo API"
3. 添加请求，选择方法（GET/POST/PUT/DELETE）
4. 填写 URL 和 Body
5. 点击 Send

### 8.4 HTTPie（更友好的 curl）

```bash
# 安装
brew install httpie   # macOS
pip install httpie    # Python

# 使用（比 curl 更直观）
http GET localhost:3000/api/todos
http POST localhost:3000/api/todos title="新任务"
http PUT localhost:3000/api/todos/1 completed:=true
http DELETE localhost:3000/api/todos/1
```

> `:=` 表示非字符串值（布尔值、数字），`=` 表示字符串。

---

## 9. CORS

### 9.1 为什么需要 CORS？

浏览器的**同源策略**：前端 `http://localhost:5173` 不能直接请求 `http://localhost:3000`。

```
同源 = 协议 + 域名 + 端口 都相同
http://localhost:5173 → http://localhost:3000 = 跨域！
```

### 9.2 解决方案：cors 中间件

```bash
npm install cors
npm install -D @types/cors
```

```typescript
import cors from "cors";

// 最简单：允许所有来源（开发用）
app.use(cors());

// 生产环境：只允许特定来源
app.use(cors({
  origin: "https://myapp.com",
  methods: ["GET", "POST", "PUT", "DELETE"],
}));
```

### 9.3 CORS 错误的表现

浏览器控制台报错：

```
Access to fetch at 'http://localhost:3000/api/todos'
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**解决**: 后端加上 `app.use(cors())`。

---

## 10. 环境变量

### 10.1 为什么需要环境变量？

- 端口号：开发用 3000，生产用 8080
- 数据库连接字符串：不能硬编码在代码里
- API Key：不能提交到 Git

### 10.2 dotenv

```bash
npm install dotenv
```

创建 `.env` 文件：

```env
PORT=3000
NODE_ENV=development
```

在代码中使用：

```typescript
import dotenv from "dotenv";
dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_DEV = process.env.NODE_ENV === "development";
```

### 10.3 .env 安全规则

```bash
# .env 必须加入 .gitignore！
echo ".env" >> .gitignore
```

```
✅ 提交 .env.example（示例值）
❌ 提交 .env（真实密钥）
```

`.env.example`:

```env
PORT=3000
NODE_ENV=development
# DATABASE_URL=your_database_url_here
```

---

## 11. 常见错误

### 11.1 端口被占用

```
Error: listen EADDRINUSE: address already in use :::3000
```

```bash
# 找到占用端口的进程
lsof -i :3000

# 杀掉进程
kill -9 <PID>

# 或者换个端口
PORT=3001 npm run dev
```

### 11.2 CORS 错误

前端请求后端，浏览器报 CORS 错误。

**解决**: 后端加 `app.use(cors())`。

### 11.3 req.body 是 undefined

```typescript
// ❌ 忘记加这个中间件
app.use(express.json());  // 必须在路由之前！
```

### 11.4 ESM import 路径错误

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find module './storage'
```

**解决**: ESM 模式下必须写完整扩展名：

```typescript
// ❌
import { getAllTodos } from "./storage";

// ✅
import { getAllTodos } from "./storage.js";
```

### 11.5 async 错误没 catch

```typescript
// ❌ async 路由里不 catch 错误，Express 不会自动处理
app.get("/api/data", async (req, res) => {
  const data = await fetchFromDB(); // 如果报错，服务器崩溃
  res.json(data);
});

// ✅ 用 try-catch 包裹
app.get("/api/data", async (req, res) => {
  try {
    const data = await fetchFromDB();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "查询失败" });
  }
});
```

---

## 12. 练习题

### 基础练习：添加分页

给 `GET /api/todos` 添加分页功能：

```
GET /api/todos?page=1&limit=10
```

**要求**:
- 查询参数 `page`（页码，默认 1）和 `limit`（每页条数，默认 10）
- 返回 `meta` 字段包含 `total`、`page`、`limit`
- 响应格式：

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 10
  }
}
```

<details>
<summary>💡 提示</summary>

```typescript
// 在 storage.ts 中
export function getTodos(page: number, limit: number) {
  const start = (page - 1) * limit;
  const end = start + limit;
  return {
    items: todos.slice(start, end),
    total: todos.length,
  };
}

// 在 server.ts 中
app.get("/api/todos", (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const { items, total } = getTodos(page, limit);
  res.json({ success: true, data: items, meta: { total, page, limit } });
});
```

</details>

### 进阶练习：SQLite 持久化

当前数据重启就丢失。尝试用 `better-sqlite3` 把数据存到 SQLite 文件：

```bash
npm install better-sqlite3
npm install -D @types/better-sqlite3
```

**要求**:
- 创建 `todos.db` 数据库文件
- 改写 `storage.ts`，用 SQL 替代内存数组
- 重启后数据不丢失

> 这个练习预告了第 10 章的数据库内容。

---

## 13. 知识检查清单

学完本章后，你应该能回答以下问题：

- [ ] Node.js 和浏览器里的 JavaScript 有什么区别？
- [ ] `npm install` 和 `npm install -D` 的区别是什么？
- [ ] 为什么 TypeScript 文件可以直接用 `tsx` 运行，不需要先编译？
- [ ] Express 的中间件是什么？`next()` 起什么作用？
- [ ] REST API 的 4 个 HTTP 动词分别对应什么操作？
- [ ] 为什么需要 `express.json()` 中间件？
- [ ] 什么是 CORS？为什么前后端分离开发时会遇到 CORS 错误？
- [ ] `.env` 文件为什么不能提交到 Git？
- [ ] 错误处理中间件为什么要放在路由之后？
- [ ] ESM 模式下 import 路径为什么必须写 `.js` 后缀？

---

## 项目文件结构

```
project/
├── package.json          # 依赖和脚本
├── tsconfig.json         # TypeScript 配置
├── .env.example          # 环境变量示例
└── src/
    ├── types.ts          # Todo 类型定义
    ├── storage.ts        # 内存存储（CRUD 函数）
    └── server.ts         # Express 应用 + 路由 + 启动
```

**运行方式**:

```bash
cd project
npm install
npm run dev
# → http://localhost:3000/api/todos
```

---

> **下一章**: [第09章 · 前后端联调](../09-fullstack-integration/) — 用 React 前端调用本章的 Todo API
