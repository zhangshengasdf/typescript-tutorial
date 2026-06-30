# 全栈项目目录结构说明

## 整体结构

```
fullstack-todo/
├── shared/                 ← 共享代码（前后端都用）
│   └── types.ts            ← 类型定义（API 契约）
├── client/                 ← React 前端（Vite 项目）
│   ├── src/
│   │   ├── api.ts          ← HTTP 请求封装
│   │   ├── hooks/
│   │   │   └── useTodos.ts ← 自定义 Hook（状态管理）
│   │   ├── components/     ← UI 组件
│   │   ├── App.tsx         ← 根组件
│   │   └── main.tsx        ← 入口文件
│   ├── index.html          ← HTML 模板
│   ├── vite.config.ts      ← Vite 配置（含代理）
│   ├── tsconfig.json       ← TypeScript 配置
│   └── package.json        ← 依赖和脚本
├── server/                 ← Express 后端（Node 项目）
│   ├── src/
│   │   ├── server.ts       ← 服务器入口（路由 + 中间件）
│   │   └── storage.ts      ← 数据存储（CRUD 操作）
│   ├── tsconfig.json       ← TypeScript 配置
│   └── package.json        ← 依赖和脚本
└── package.json            ← 根 package.json（可选，用于 monorepo 管理）
```

## 为什么这样组织？

### 1. shared/ — 共享类型

**位置**：项目根目录下的 `shared/` 文件夹

**作用**：存放前后端都要用的代码（主要是类型定义）

**为什么单独提出来？**
- 避免类型定义重复（前端定义一次，后端定义一次）
- 修改类型时，两边都会编译报错，强制同步更新
- 是前后端的"合同"，保证数据结构一致

**引用方式**：
```typescript
// 前端
import type { Todo } from "../../shared/types";

// 后端
import type { Todo } from "../../shared/types.js";  // ESM 需要 .js 后缀
```

### 2. client/ — React 前端

**技术栈**：Vite + React + TypeScript

**关键文件**：
- `api.ts`：封装 HTTP 请求，组件不直接用 fetch
- `hooks/useTodos.ts`：封装 Todo 相关的状态和操作
- `vite.config.ts`：配置开发代理，解决 CORS

**开发命令**：
```bash
npm run dev      # 启动开发服务器（localhost:5173）
npm run build    # 构建生产版本
```

### 3. server/ — Express 后端

**技术栈**：Express + TypeScript + tsx

**关键文件**：
- `server.ts`：Express 应用，定义路由和中间件
- `storage.ts`：数据存储，提供 CRUD 函数

**开发命令**：
```bash
npm run dev      # 启动开发服务器（localhost:3000，热重载）
npm run build    # 编译 TypeScript
npm start        # 运行编译后的代码
```

## 数据流

```
用户操作
    ↓
React 组件调用 Hook 方法（如 addTodo）
    ↓
Hook 调用 api.ts 的方法（如 api.post）
    ↓
api.ts 发送 HTTP 请求到 /api/todos
    ↓
Vite 代理转发到 localhost:3000/api/todos
    ↓
Express 路由处理请求
    ↓
storage.ts 执行 CRUD 操作
    ↓
返回 JSON 响应
    ↓
api.ts 解析响应，返回 data
    ↓
Hook 更新状态（setTodos）
    ↓
React 重新渲染 UI
```

## Monorepo 管理

### 方案 1：独立 package.json（本教程采用）

每个子项目（client、server）有自己的 `package.json`，独立安装依赖。

```bash
# 安装前端依赖
cd client && npm install

# 安装后端依赖
cd server && npm install
```

**优点**：简单，依赖隔离
**缺点**：shared 代码没有独立的 package.json

### 方案 2：npm workspaces

在根目录 `package.json` 中配置：

```json
{
  "workspaces": ["client", "server", "shared"]
}
```

```bash
# 根目录执行，自动安装所有子项目依赖
npm install
```

**优点**：统一管理依赖，shared 可以有自己的 package.json
**缺点**：配置复杂，初学者容易混淆

### 方案 3：pnpm workspace

```yaml
# pnpm-workspace.yaml
packages:
  - "client"
  - "server"
  - "shared"
```

**优点**：性能最好，依赖隔离最严格
**缺点**：需要安装 pnpm

## 生产部署

开发时用 Vite 代理，生产环境用 Nginx 反向代理：

```nginx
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

## 常见问题

### Q: shared/types.ts 改了，前后端都要重启吗？

A: 是的。TypeScript 编译时会检查类型，修改类型后：
- 前端：Vite 会自动热更新
- 后端：tsx watch 会自动重启

### Q: 为什么后端 import 要加 .js 后缀？

A: ESM 模式下，import 路径必须写完整扩展名。即使源文件是 `.ts`，编译后是 `.js`，所以要写 `.js`。

### Q: 可以不用 shared/ 目录，前后端各自定义类型吗？

A: 可以，但不推荐。各自定义容易导致类型不一致，调试困难。共享类型是全栈项目的最佳实践。
