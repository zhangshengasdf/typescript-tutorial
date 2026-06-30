# 第05章 · TypeScript 入门（实战：TS 版 Todo）

> **目标**: 理解 TS 是什么，能用类型注解重写 JS 代码
> **实战项目**: 把第03章的 Todo 用 TS 重写
> **前置**: [第03章 JS 核心](../03-js-core/)（[第04章异步](../04-async-js/)可选）

---

## TL;DR

- **TypeScript = JavaScript + 类型系统** — 在 JS 基础上添加了静态类型检查
- **编译期发现错误** — 不用运行代码就能在 VSCode 里看到红色波浪线
- **类型注解** — 用 `: type` 给变量、函数参数、返回值标注类型
- **如果只记一件事**: TS 不是新语言，是带类型的 JS — 学会类型注解就能开始用

---

## 1. TypeScript 是什么？

### 1.1 JS 的超集

TypeScript（简称 TS）是 JavaScript 的**超集**（superset）：

```
TypeScript = JavaScript + 类型系统
```

- 所有合法的 JS 代码都是合法的 TS 代码
- TS 在 JS 基础上增加了**类型注解**和**编译时类型检查**
- TS 最终会被**编译（compile）** 成纯 JS 运行

### 1.2 为什么要用 TS？

| 痛点（纯 JS） | TS 如何解决 |
|---------------|-------------|
| 运行时才发现拼错属性名 | 编译时报错：`Property 'naem' does not exist` |
| 函数参数传错类型 | 编译时报错：`Argument of type 'string' is not assignable` |
| IDE 没有智能提示 | 完整的自动补全、跳转定义、重构支持 |
| 重构时提心吊胆 | 类型系统保证改一处，所有相关处都会报错 |
| 团队协作看不懂接口 | 接口定义即文档，一眼看出数据形状 |

### 1.3 真实案例

```javascript
// JS 版 — 运行时才发现错误
function greet(name) {
  return "Hello, " + name.toUpperCase();
}
greet(42); // 💥 运行时崩溃：name.toUpperCase is not a function
```

```typescript
// TS 版 — 编译时就发现错误
function greet(name: string): string {
  return "Hello, " + name.toUpperCase();
}
greet(42); // ❌ 编译错误：Argument of type 'number' is not assignable to parameter of type 'string'
```

---

## 2. 安装与配置

### 2.1 安装 TypeScript

```bash
# 全局安装 TypeScript 编译器
npm install -g typescript

# 验证安装
tsc --version
# 应显示：Version 5.x.x
```

### 2.2 编辑器配置（VSCode）

VSCode 内置了 TypeScript 支持，无需额外安装插件。但推荐安装：

- **TypeScript Importer** — 自动导入类型
- **Error Lens** — 内联显示错误信息

### 2.3 第一个 TS 文件

创建 `hello.ts`：

```typescript
// hello.ts
const message: string = "Hello, TypeScript!";
console.log(message);

// 故意写错类型，看看编译器的反应
const count: number = "不是数字"; // ❌ 编译错误
```

编译并运行：

```bash
# 编译 TS → JS
tsc hello.ts

# 运行生成的 JS
node hello.js
```

---

## 3. tsconfig.json 核心配置

`tsconfig.json` 是 TypeScript 项目的配置文件，告诉编译器如何编译代码。

### 3.1 生成配置文件

```bash
# 生成默认的 tsconfig.json
tsc --init
```

### 3.2 关键配置项

```json
{
  "compilerOptions": {
    // 编译目标：TS 编译成哪个版本的 JS
    "target": "ES2020",        // 现代浏览器都支持 ES2020
    
    // 模块系统
    "module": "ESNext",        // 使用 ES Module（import/export）
    "moduleResolution": "node", // Node.js 风格的模块解析
    
    // 严格模式（推荐开启）
    "strict": true,            // 启用所有严格检查
    
    // 输出目录
    "outDir": "./dist",        // 编译后的 JS 文件放在这里
    
    // 源码目录
    "rootDir": "./src",        // TS 源文件放在这个目录
    
    // 其他常用选项
    "esModuleInterop": true,   // 兼容 CommonJS 模块
    "skipLibCheck": true,      // 跳过 .d.ts 文件检查（加快编译）
    "forceConsistentCasingInFileNames": true // 文件名大小写严格匹配
  },
  "include": ["src/**/*"],     // 只编译 src 目录下的文件
  "exclude": ["node_modules"]  // 排除 node_modules
}
```

### 3.3 strict 模式详解

`"strict": true` 相当于同时开启：

| 选项 | 作用 |
|------|------|
| `strictNullChecks` | null/undefined 不能赋值给其他类型 |
| `strictFunctionTypes` | 函数参数类型严格检查 |
| `strictBindCallApply` | bind/call/apply 参数类型检查 |
| `noImplicitAny` | 禁止隐式 any 类型 |
| `noImplicitThis` | 禁止隐式 this 类型 |

> **初学者建议**：保持 `strict: true`，虽然一开始会多报错，但能帮你养成好习惯。

---

## 4. 基本类型

TypeScript 在 JS 基础上扩展了类型系统。

### 4.1 原始类型

```typescript
// 字符串
const name: string = "小明";

// 数字（不区分整数和浮点数）
const age: number = 25;
const price: number = 9.99;

// 布尔值
const isActive: boolean = true;

// null 和 undefined
const nothing: null = null;
const notDefined: undefined = undefined;
```

### 4.2 数组

```typescript
// 方式一：类型[]
const numbers: number[] = [1, 2, 3];
const names: string[] = ["小明", "小红"];

// 方式二：Array<类型>（泛型写法）
const scores: Array<number> = [85, 92, 78];

// 混合类型数组（联合类型）
const mixed: (string | number)[] = ["hello", 42, "world"];
```

### 4.3 元组（Tuple）

固定长度和类型的数组：

```typescript
// 元组：第一个是 string，第二个是 number
const pair: [string, number] = ["小明", 25];

// 访问
console.log(pair[0]); // "小明" (类型：string)
console.log(pair[1]); // 25 (类型：number)

// 错误示例
const wrong: [string, number] = [25, "小明"]; // ❌ 类型顺序不对
```

### 4.4 特殊类型

```typescript
// any — 任意类型（尽量避免使用）
let anything: any = "hello";
anything = 42;      // OK
anything = true;    // OK

// unknown — 安全的 any（使用前必须检查类型）
let value: unknown = "hello";
// value.toUpperCase(); // ❌ 错误：unknown 上不能调用方法
if (typeof value === "string") {
  value.toUpperCase(); // ✅ 类型收窄后可以使用
}

// void — 函数没有返回值
function log(message: string): void {
  console.log(message);
}

// never — 永远不会返回（抛出异常或死循环）
function throwError(message: string): never {
  throw new Error(message);
}
```

---

## 5. 类型注解

### 5.1 变量注解

```typescript
// 显式注解
const name: string = "小明";
let age: number = 25;

// 类型推断（TS 自动推断类型，可以省略注解）
const city = "北京"; // TS 推断为 string
let count = 0;       // TS 推断为 number
```

### 5.2 为什么 const 可以不写注解？

```typescript
// const 声明后不能重新赋值，TS 能精确推断类型
const name = "小明"; // 类型是 "小明"（字面量类型），不只是 string

// let 声明后可以重新赋值，TS 推断为宽泛类型
let age = 25;        // 类型是 number
age = 30;            // OK
age = "三十";        // ❌ 错误
```

### 5.3 函数参数和返回值

```typescript
// 参数必须注解，返回值通常可以推断
function add(a: number, b: number): number {
  return a + b;
}

// 箭头函数
const multiply = (a: number, b: number): number => a * b;

// 返回值推断
function greet(name: string) {
  return `Hello, ${name}!`; // TS 自动推断返回类型为 string
}
```

### 5.4 可选参数和默认值

```typescript
// 可选参数用 ? 标记
function createUser(name: string, age?: number) {
  return { name, age }; // age 可能是 undefined
}

createUser("小明");      // OK
createUser("小明", 25);  // OK

// 默认值
function createUser2(name: string, role: string = "member") {
  return { name, role };
}

createUser2("小明");          // { name: "小明", role: "member" }
createUser2("管理员", "admin"); // { name: "管理员", role: "admin" }
```

---

## 6. interface 接口

接口（interface）定义对象的"形状"（shape）。

### 6.1 基本用法

```typescript
// 定义接口
interface User {
  id: number;
  name: string;
  email: string;
}

// 使用接口
const user: User = {
  id: 1,
  name: "小明",
  email: "xiaoming@example.com",
};

// 缺少属性会报错
const incomplete: User = {
  id: 1,
  name: "小明",
  // ❌ 缺少 email 属性
};

// 多余属性也会报错
const extra: User = {
  id: 1,
  name: "小明",
  email: "xiaoming@example.com",
  age: 25, // ❌ 接口中没有 age 属性
};
```

### 6.2 可选属性

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;  // 可选属性
}

const user1: User = {
  id: 1,
  name: "小明",
  email: "xiaoming@example.com",
  // avatar 是可选的，可以不写
};

const user2: User = {
  id: 2,
  name: "小红",
  email: "xiaohong@example.com",
  avatar: "https://example.com/avatar.jpg", // 也可以提供
};
```

### 6.3 只读属性

```typescript
interface Config {
  readonly apiUrl: string;
  readonly timeout: number;
}

const config: Config = {
  apiUrl: "https://api.example.com",
  timeout: 5000,
};

config.apiUrl = "https://other.com"; // ❌ 只读属性不能修改
```

### 6.4 接口继承

```typescript
interface Animal {
  name: string;
  age: number;
}

interface Dog extends Animal {
  breed: string;  // 品种
}

const myDog: Dog = {
  name: "旺财",
  age: 3,
  breed: "金毛",
};
```

---

## 7. type 类型别名

`type` 和 `interface` 类似，但更灵活。

### 7.1 基本用法

```typescript
// 给类型起别名
type ID = number;
type Name = string;

const userId: ID = 123;
const userName: Name = "小明";
```

### 7.2 对象类型

```typescript
// 用 type 定义对象形状（和 interface 类似）
type User = {
  id: number;
  name: string;
  email: string;
};

const user: User = {
  id: 1,
  name: "小明",
  email: "xiaoming@example.com",
};
```

### 7.3 联合类型

```typescript
// type 可以定义联合类型（interface 不行）
type Status = "active" | "inactive" | "pending";

let userStatus: Status = "active";
userStatus = "deleted"; // ❌ "deleted" 不在联合类型中

// 实际用途
type Result = { success: true; data: any } | { success: false; error: string };
```

### 7.4 type vs interface

| 场景 | 推荐 | 原因 |
|------|------|------|
| 定义对象形状 | `interface` | 可以继承、合并声明 |
| 联合类型 | `type` | interface 不支持联合 |
| 函数类型 | `type` | 语法更简洁 |
| 原始类型别名 | `type` | interface 不能给原始类型起别名 |
| 需要声明合并 | `interface` | 同名 interface 会自动合并 |

```typescript
// interface 可以声明合并
interface Window {
  myCustomProp: string;
}
// 原有的 Window 接口会自动扩展

// type 不能声明合并
type Window = {
  myCustomProp: string;
};
// ❌ 报错：Duplicate identifier
```

**初学者建议**：先统一用 `interface` 定义对象，需要联合类型时再用 `type`。

---

## 8. 类型推断

TypeScript 会自动推断变量的类型，很多时候不需要显式注解。

### 8.1 自动推断

```typescript
// 变量初始化时推断
const name = "小明";         // 推断为 string
let age = 25;               // 推断为 number
const isActive = true;      // 推断为 boolean

// 函数返回值推断
function add(a: number, b: number) {
  return a + b;             // 推断返回类型为 number
}

// 数组类型推断
const numbers = [1, 2, 3];  // 推断为 number[]
```

### 8.2 何时需要显式注解？

```typescript
// 1. 函数参数必须注解
function greet(name: string) { // ✅ 参数必须写类型
  return `Hello, ${name}!`;
}

// 2. 变量声明但未初始化
let userId: number; // 必须注解，否则推断为 any
userId = 123;

// 3. 对象字面量想精确控制类型
const config: { apiUrl: string; timeout: number } = {
  apiUrl: "https://api.example.com",
  timeout: 5000,
};

// 4. 复杂类型需要可读性
type EventHandler = (event: MouseEvent) => void;
```

### 8.3 类型收窄（Type Narrowing）

```typescript
function process(value: string | number) {
  // 类型收窄：通过 typeof 检查
  if (typeof value === "string") {
    // 这里 value 被收窄为 string 类型
    console.log(value.toUpperCase()); // ✅
  } else {
    // 这里 value 被收窄为 number 类型
    console.log(value.toFixed(2));    // ✅
  }
}
```

---

## 9. 编译与运行

### 9.1 编译单个文件

```bash
# 编译 hello.ts → hello.js
tsc hello.ts

# 编译并运行
tsc hello.ts && node hello.js
```

### 9.2 使用 tsconfig.json 编译

```bash
# 编译整个项目（根据 tsconfig.json 配置）
tsc

# 只检查类型，不生成文件
tsc --noEmit
```

### 9.3 监听模式

```bash
# 文件变化时自动编译
tsc --watch

# 或者
tsc -w
```

### 9.4 直接运行 TS（ts-node）

```bash
# 安装 ts-node
npm install -g ts-node

# 直接运行 TS 文件（不需要先编译）
ts-node hello.ts
```

### 9.5 使用 tsx（推荐）

```bash
# 安装 tsx（更快，支持 ESM）
npm install -g tsx

# 直接运行
tsx hello.ts
```

---

## 10. 实战：TS 版 Todo

现在把第03章的 JS Todo 用 TypeScript 重写，体验类型安全的好处。

### Step 1: 复制第03章 Todo 项目

```bash
# 创建项目目录
mkdir -p ts-todo/src
cd ts-todo

# 复制 HTML 和 CSS（不需要修改）
cp ../03-js-core/project/index.html ./
cp ../03-js-core/project/style.css ./
```

### Step 2: 创建 tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "node",
    "strict": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"]
}
```

### Step 3: 定义 Todo 接口

创建 `src/main.ts`：

```typescript
// ============================================
// Todo 列表应用 - TypeScript 版本
// 对比第03章的 JS 版本，体验类型安全
// ============================================

// ---------- 类型定义 ----------

/**
 * Todo 接口：定义每个待办事项的形状
 * 对比 JS 版：没有这个接口，对象属性全靠记忆
 */
interface Todo {
  id: number;
  text: string;
  done: boolean;
}

/**
 * 筛选类型：只能是这三个值之一
 * 对比 JS 版：currentFilter 是 string，可以赋任何值
 */
type FilterType = "all" | "active" | "completed";
```

### Step 4: 给所有变量加类型注解

```typescript
// ---------- 数据模型 ----------
// TS 版：明确指定类型
let todos: Todo[] = [];
let currentFilter: FilterType = "all";

// ---------- DOM 元素 ----------
// TS 版：getElementById 返回 HTMLElement | null
const todoInput = document.getElementById("todoInput") as HTMLInputElement;
const addBtn = document.getElementById("addBtn") as HTMLButtonElement;
const todoList = document.getElementById("todoList") as HTMLUListElement;
const statsText = document.getElementById("statsText") as HTMLSpanElement;
const clearCompletedBtn = document.getElementById("clearCompletedBtn") as HTMLButtonElement;
const filterBtns = document.querySelectorAll(".filter-btn") as NodeListOf<HTMLButtonElement>;
```

### Step 5: 给函数参数和返回值加类型

```typescript
// ============================================
// 1. localStorage 持久化
// ============================================

/**
 * 保存 todos 到 localStorage
 * TS 版：参数和返回值类型明确
 */
function saveTodos(): void {
  localStorage.setItem("todos", JSON.stringify(todos));
}

/**
 * 从 localStorage 加载 todos
 * TS 版：返回类型是 Todo[]
 */
function loadTodos(): void {
  const stored: string | null = localStorage.getItem("todos");
  if (stored) {
    try {
      todos = JSON.parse(stored) as Todo[];
    } catch (e) {
      console.error("加载数据失败:", e);
      todos = [];
    }
  }
}

// ============================================
// 2. 核心操作：添加 / 删除 / 切换完成
// ============================================

/**
 * 添加一个新的 todo
 * TS 版：函数返回类型是 void
 */
function addTodo(): void {
  const text: string = todoInput.value.trim();
  if (!text) return;

  // TS 版：对象必须符合 Todo 接口
  const newTodo: Todo = {
    id: Date.now(),
    text: text,
    done: false,
  };

  todos.push(newTodo);
  todoInput.value = "";
  saveTodos();
  render();
}

/**
 * 删除指定 ID 的 todo
 * TS 版：参数 id 必须是 number 类型
 */
function deleteTodo(id: number): void {
  // TS 版：filter 回调参数 todo 自动推断为 Todo 类型
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

/**
 * 切换指定 todo 的完成状态
 * TS 版：参数 id 必须是 number 类型
 */
function toggleTodo(id: number): void {
  todos = todos.map((todo) => {
    if (todo.id === id) {
      // TS 版：展开运算符创建的新对象必须符合 Todo 接口
      return { ...todo, done: !todo.done };
    }
    return todo;
  });
  saveTodos();
  render();
}

/**
 * 清除所有已完成的 todo
 */
function clearCompleted(): void {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
}

// ============================================
// 3. 渲染函数
// ============================================

/**
 * 根据当前筛选条件获取要显示的 todos
 * TS 版：返回类型是 Todo[]
 */
function getFilteredTodos(): Todo[] {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.done);
  }
  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.done);
  }
  return todos;
}

/**
 * 渲染 todo 列表
 * TS 版：返回类型是 void
 */
function render(): void {
  const filtered: Todo[] = getFilteredTodos();

  if (filtered.length === 0) {
    todoList.innerHTML = '<li class="empty-state">暂无待办事项</li>';
  } else {
    todoList.innerHTML = filtered
      .map((todo: Todo) => {
        // TS 版：解构时类型自动推断
        const { id, text, done } = todo;
        const doneClass: string = done ? "completed" : "";

        return `
          <li class="todo-item ${doneClass}" data-id="${id}">
            <div class="todo-checkbox" onclick="toggleTodo(${id})"></div>
            <span class="todo-text">${escapeHtml(text)}</span>
            <button class="delete-btn" onclick="deleteTodo(${id})">×</button>
          </li>
        `;
      })
      .join("");
  }

  updateStats();
}

/**
 * 更新统计信息
 */
function updateStats(): void {
  const remaining: number = todos.filter((todo) => !todo.done).length;
  statsText.textContent = `剩余 ${remaining} 项`;
}

/**
 * 转义 HTML 特殊字符，防止 XSS
 * TS 版：参数和返回值类型明确
 */
function escapeHtml(str: string): string {
  const div: HTMLDivElement = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ============================================
// 4. 事件监听
// ============================================

addBtn.addEventListener("click", addTodo);

todoInput.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Enter") {
    addTodo();
  }
});

filterBtns.forEach((btn: HTMLButtonElement) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b: HTMLButtonElement) => b.classList.remove("active"));
    btn.classList.add("active");
    // TS 版：dataset.filter 可能是 undefined，需要断言
    currentFilter = btn.dataset.filter as FilterType;
    render();
  });
});

clearCompletedBtn.addEventListener("click", clearCompleted);

// ============================================
// 5. 初始化
// ============================================

loadTodos();
render();

console.log("Todo 应用已启动！（TypeScript 版）");
console.log("当前 todos:", todos);
```

### Step 6: 编译并查看生成的 JS

```bash
# 编译
tsc

# 查看生成的 JS 文件
cat dist/main.js
```

编译后的 JS 文件会去掉所有类型注解，变成纯 JavaScript。

### Step 7: 浏览器测试

修改 `index.html` 引用编译后的 JS：

```html
<script src="dist/main.js"></script>
```

用 Live Server 打开 `index.html`，功能应该和 JS 版完全一致。

### Step 8: 对比 TS 版和 JS 版

| 对比项 | JS 版（第03章） | TS 版（本章） |
|--------|----------------|---------------|
| 对象形状 | 靠注释和记忆 | `interface Todo` 定义 |
| 函数参数 | 无类型检查 | `id: number` 编译时检查 |
| 筛选类型 | `string`（可赋任何值） | `"all" \| "active" \| "completed"` |
| DOM 元素 | 可能是 `null` | `as HTMLInputElement` 断言 |
| 拼写错误 | 运行时才发现 | 编译时就报错 |

### Step 9: 故意写错，看 TS 报错

```typescript
// 故意拼错属性名
const newTodo: Todo = {
  id: Date.now(),
  text: "测试",
  done: false,
  naem: "拼错了", // ❌ TS 报错：Object literal may only specify known properties
};

// 故意传错类型
deleteTodo("不是数字"); // ❌ TS 报错：Argument of type 'string' is not assignable

// 故意访问不存在的属性
console.log(todos[0].name); // ❌ TS 报错：Property 'name' does not exist on type 'Todo'
```

---

## 11. 什么时候用 TS？

### 11.1 推荐使用 TS 的场景

| 场景 | 原因 |
|------|------|
| 大型项目 | 类型系统帮助管理复杂度 |
| 团队协作 | 接口即文档，减少沟通成本 |
| 库/框架开发 | 用户需要类型提示 |
| 长期维护的项目 | 重构更安全 |
| 需要重构的遗留代码 | 逐步添加类型，降低风险 |

### 11.2 可以不用 TS 的场景

| 场景 | 原因 |
|------|------|
| 小脚本/一次性代码 | 类型注解增加负担 |
| 快速原型开发 | 速度优先 |
| 纯前端小项目 | JS 够用 |
| 团队不熟悉 TS | 学习成本 |

### 11.3 渐进式迁移

```typescript
// 第一步：把 .js 改成 .ts，修复明显错误
// 第二步：给函数参数加类型
// 第三步：定义接口，替换 any
// 第四步：开启 strict 模式
```

---

## 12. 常见错误

### 错误 1：隐式 any

```typescript
// ❌ 错误：参数没有类型，隐式为 any
function greet(name) {
  return `Hello, ${name}`;
}

// ✅ 正确：显式注解
function greet(name: string): string {
  return `Hello, ${name}`;
}
```

### 错误 2：null/undefined 未处理

```typescript
const element = document.getElementById("root");
// element 可能是 null

// ❌ 错误：直接使用
element.innerHTML = "Hello"; // ❌ Object is possibly 'null'

// ✅ 正确：先检查
if (element) {
  element.innerHTML = "Hello";
}

// ✅ 或者用非空断言（确定元素存在时）
element!.innerHTML = "Hello";
```

### 错误 3：数组类型不匹配

```typescript
const numbers: number[] = [1, 2, 3];

// ❌ 错误：push 类型不匹配
numbers.push("hello"); // ❌ Argument of type 'string' is not assignable

// ✅ 正确
numbers.push(4);
```

### 错误 4：对象属性缺失

```typescript
interface User {
  id: number;
  name: string;
}

// ❌ 错误：缺少必需属性
const user: User = { id: 1 }; // ❌ Property 'name' is missing

// ✅ 正确
const user: User = { id: 1, name: "小明" };
```

### 错误 5：类型断言过度使用

```typescript
// ❌ 不好：滥用 as any
const data: any = fetchData();
data.foo.bar.baz; // 失去了类型检查的意义

// ✅ 好：用 unknown + 类型收窄
const data: unknown = fetchData();
if (typeof data === "object" && data !== null && "foo" in data) {
  // 安全访问
}
```

---

## 13. 练习题

### 基础

**练习 1**：给第02章的名片应用添加类型

```typescript
// 定义 Person 接口
interface Person {
  name: string;
  age: number;
  email: string;
  phone?: string; // 可选
}

// 给函数添加类型
function createCard(person: Person): string {
  return `
    <div class="card">
      <h2>${person.name}</h2>
      <p>年龄：${person.age}</p>
      <p>邮箱：${person.email}</p>
    </div>
  `;
}
```

**练习 2**：定义一个函数类型

```typescript
// 定义回调函数类型
type Callback = (result: string) => void;

function fetchData(callback: Callback): void {
  setTimeout(() => {
    callback("数据加载完成");
  }, 1000);
}

fetchData((result) => {
  console.log(result); // 类型自动推断为 string
});
```

### 进阶

**练习 3**：定义联合类型和类型守卫

```typescript
// 定义形状类型
type Shape = 
  | { kind: "circle"; radius: number }
  | { kind: "rectangle"; width: number; height: number };

function calculateArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
  }
}

const circle: Shape = { kind: "circle", radius: 5 };
console.log(calculateArea(circle)); // 78.54
```

**练习 4**：实现一个类型安全的 EventEmitter

```typescript
interface EventMap {
  login: { userId: string; timestamp: number };
  logout: { userId: string };
  error: { message: string; code: number };
}

class TypedEventEmitter {
  private listeners: Map<string, Function[]> = new Map();

  on<K extends keyof EventMap>(event: K, listener: (data: EventMap[K]) => void): void {
    const existing = this.listeners.get(event as string) || [];
    existing.push(listener);
    this.listeners.set(event as string, existing);
  }

  emit<K extends keyof EventMap>(event: K, data: EventMap[K]): void {
    const listeners = this.listeners.get(event as string) || [];
    listeners.forEach((listener) => listener(data));
  }
}

const emitter = new TypedEventEmitter();

// ✅ 类型安全
emitter.on("login", (data) => {
  console.log(data.userId);    // 自动推断为 string
  console.log(data.timestamp); // 自动推断为 number
});

// ❌ 编译错误：事件名拼写错误
emitter.on("logn", (data) => { /* ... */ });

// ❌ 编译错误：数据类型不匹配
emitter.emit("login", { userId: "123" }); // 缺少 timestamp
```

---

## 14. 知识检查清单

学完本章后，你应该能回答以下问题：

- [ ] TypeScript 和 JavaScript 是什么关系？
- [ ] 如何安装 TypeScript 编译器？
- [ ] `tsconfig.json` 的 `strict` 选项有什么作用？
- [ ] `string`、`number`、`boolean` 是什么类型？
- [ ] 如何定义数组类型？两种写法是什么？
- [ ] `interface` 和 `type` 有什么区别？何时用哪个？
- [ ] 什么是类型推断？何时需要显式注解？
- [ ] 如何编译和运行 TypeScript 代码？
- [ ] 如何给函数参数和返回值添加类型？
- [ ] `any` 和 `unknown` 有什么区别？

---

## 15. 扩展阅读

- [TypeScript 官方文档](https://www.typescriptlang.org/docs/)
- [TypeScript Playground](https://www.typescriptlang.org/play) — 在线体验 TS
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/) — 免费电子书
- [Type Challenges](https://github.com/type-challenges/type-challenges) — 类型体操练习

---

**下一章**: [第06章 · TS 类型系统进阶](../06-ts-advanced/) — 泛型、类型守卫、映射类型