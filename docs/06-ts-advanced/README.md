# 第06章 · TS 类型系统进阶（实战：泛型 API 客户端）

> **目标**: 掌握泛型、工具类型、模块化，能写类型安全的库
> **实战项目**: 泛型化的 httpClient，调用 API 自动类型推断响应
> **前置**: [第05章 TS 入门](../05-typescript-intro/)

---

## TL;DR

- **泛型 = 类型参数** — 让函数/类不写死类型，调用时再决定
- **工具类型 = 类型变换** — `Partial<T>`、`Pick<T,K>` 等，不写新接口就能变换类型
- **模块 = 代码组织** — `export` 导出、`import` 导入，`import type` 只导入类型
- **如果只记一件事**: 泛型让你写一次代码，适配任意类型 — 就像函数参数是"值的占位符"，泛型是"类型的占位符"

---

## 1. 联合类型 Union

联合类型用 `|` 连接，表示一个值可以是多种类型之一。

```typescript
function printId(id: string | number): void {
  console.log(`ID: ${id}`);
}
printId("abc");  // ✅
printId(123);    // ✅
printId(true);   // ❌ 类型错误

// 字面量类型：只能是具体值
type Direction = "up" | "down" | "left" | "right";
type RequestStatus = "idle" | "loading" | "success" | "error";
```

### null 处理

```typescript
let name: string = "小明";
name = null;      // ❌ strict 模式不允许

let nickname: string | null = "明明";
nickname = null;  // ✅ 显式声明可以为 null

// 可选属性 vs | undefined
interface User {
  name: string;
  age?: number;                   // 可选：可以不写
  nickname: string | undefined;   // 必须写，值可以是 undefined
}
```

---

## 2. 交叉类型 Intersection

交叉类型用 `&` 合并多个类型，结果同时具备所有属性。

```typescript
interface HasName { name: string }
interface HasAge { age: number }

type Person = HasName & HasAge;
// Person 必须同时有 name 和 age

// 实用场景：给现有类型添加属性
type UserWithTimestamp = User & {
  createdAt: Date;
  updatedAt: Date;
};
```

**注意**：如果两个类型有同名但不兼容的属性，交叉后该属性变成 `never`。

---

## 3. 泛型 Generics（重点）

泛型是 TS 最强大的特性之一。核心思想：**类型参数化** — 函数/类不写死类型，调用时再确定。

### 3.1 为什么需要泛型？

```typescript
// 方案 1：any — 丢失类型信息
function identity(value: any): any { return value; }
const r1 = identity("hello"); // r1 是 any，不知道是 string

// 方案 2：unknown — 同样丢失类型
function identity2(value: unknown): unknown { return value; }
const r2 = identity2("hello"); // r2 是 unknown

// 方案 3：泛型 — 保留类型信息！
function identity3<T>(value: T): T { return value; }
const r3 = identity3("hello"); // r3 是 string ✅
const r4 = identity3(42);      // r4 是 number ✅
```

**泛型就像函数参数是"值的占位符"，泛型是"类型的占位符"。**

### 3.2 泛型函数

```typescript
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

// TS 自动推断 T
const num = first([1, 2, 3]);      // T = number
const str = first(["a", "b"]);     // T = string

// 也可以手动指定
const val = first<number>([1, 2]); // 显式 T = number
```

### 3.3 多个类型参数

```typescript
function makePair<K, V>(key: K, value: V): [K, V] {
  return [key, value];
}
const pair = makePair("name", 25); // [string, number]
```

### 3.4 泛型接口

```typescript
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

// 使用
const response: ApiResponse<User> = {
  data: { id: 1, name: "小明" },
  status: 200,
  message: "OK",
};
```

### 3.5 泛型类

```typescript
class Stack<T> {
  private items: T[] = [];

  push(item: T): void { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items[this.items.length - 1]; }
  get size(): number { return this.items.length; }
}

const numStack = new Stack<number>();
numStack.push(1);
numStack.push(42); // ❌ number 不能赋值给 string
```

### 3.6 泛型约束 `extends`

用 `extends` 限制泛型必须满足某个条件：

```typescript
// 约束 T 必须有 length 属性
function logLength<T extends { length: number }>(value: T): T {
  console.log(`长度: ${value.length}`);
  return value;
}

logLength("hello");       // ✅ string 有 length
logLength([1, 2, 3]);     // ✅ 数组有 length
logLength(42);             // ❌ number 没有 length

// 约束 K 必须是 T 的键名
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
getProperty(user, "name");  // ✅
getProperty(user, "email"); // ❌ "email" 不是 user 的键
```

---

## 4. 类型守卫

类型守卫让你在运行时检查类型，然后在特定分支中收窄类型。

```typescript
// typeof
function format(value: string | number): string {
  if (typeof value === "string") {
    return value.toUpperCase(); // 收窄为 string
  } else {
    return value.toFixed(2);    // 收窄为 number
  }
}

// instanceof
function handleError(error: Error | string): string {
  if (error instanceof Error) return error.message;
  return error;
}

// in
function move(animal: Bird | Fish): void {
  if ("fly" in animal) animal.fly();
  else animal.swim();
}
```

### 用户自定义类型谓词 `is`

```typescript
interface Cat { meow(): void }
interface Dog { bark(): void }

// 返回类型是 animal is Cat
function isCat(animal: Cat | Dog): animal is Cat {
  return (animal as Cat).meow !== undefined;
}

function handlePet(pet: Cat | Dog): void {
  if (isCat(pet)) pet.meow();  // ✅ 收窄为 Cat
  else pet.bark();             // ✅ 收窄为 Dog
}
```

### 可辨识联合（Discriminated Unions）

用一个共同的字段区分不同类型：

```typescript
interface Circle { kind: "circle"; radius: number }
interface Rectangle { kind: "rectangle"; width: number; height: number }

type Shape = Circle | Rectangle;

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":   return Math.PI * shape.radius ** 2;
    case "rectangle": return shape.width * shape.height;
  }
}
```

---

## 5. 可选链 `?.` 与空值合并 `??`

### 可选链 `?.`

安全地访问可能为 null/undefined 的属性：

```typescript
interface User {
  name: string;
  address?: { city?: string };
}

const user: User = { name: "小明" };
const city = user.address?.city;           // string | undefined
const upper = user.address?.city?.toUpperCase(); // 链式访问
```

### 空值合并 `??`

为 null/undefined 提供默认值（比 `||` 更精确）：

```typescript
const a = null ?? "默认";  // "默认"
const b = "" ?? "默认";    // ""（空字符串不是 null/undefined）
const c = 0 ?? "默认";     // 0（0 不是 null/undefined）

// 对比 ||：空字符串和 0 会被替换
const d = "" || "默认";    // "默认"
const e = 0 || "默认";     // "默认"
```

---

## 6. 枚举 enum

```typescript
// 字符串枚举
enum Status {
  Idle = "idle",
  Loading = "loading",
  Success = "success",
  Error = "error",
}

// const enum — 编译时内联，不生成额外代码
const enum Color { Red = "red", Green = "green", Blue = "blue" }
const c = Color.Red; // 编译后变成 const c = "red";
```

**初学者建议**：大多数场景用字符串联合类型就够了，枚举了解即可。

---

## 7. 工具类型（Utility Types，重点）

工具类型是 TS 内置的类型变换工具，不写新接口就能变换已有类型。

### `Partial<T>` — 所有属性变可选

```typescript
interface User { id: number; name: string; email: string }

function updateUser(id: number, fields: Partial<User>): void { /* ... */ }
updateUser(1, { name: "新名字" }); // ✅ 只传 name
```

### `Required<T>` — 所有属性变必选

```typescript
interface Config { host?: string; port?: number }
function init(config: Required<Config>): void { /* ... */ }
init({ host: "localhost", port: 3000 }); // ✅ 必须全传
```

### `Readonly<T>` — 所有属性变只读

```typescript
const origin: Readonly<Point> = { x: 0, y: 0 };
origin.x = 1; // ❌ 只读属性不能修改
```

### `Record<K, V>` — 构造键值对类型

```typescript
type Role = "admin" | "user" | "guest";
type Permissions = Record<Role, string[]>;

const perms: Permissions = {
  admin: ["read", "write", "delete"],
  user: ["read", "write"],
  guest: ["read"],
};
```

### `Pick<T, K>` — 挑选部分属性

```typescript
interface User { id: number; name: string; email: string; password: string }

type UserPreview = Pick<User, "name" | "email">;
// { name: string; email: string }
```

### `Omit<T, K>` — 排除部分属性

```typescript
type SafeUser = Omit<User, "password">;
// { id: number; name: string; email: string }

type CreateUserInput = Omit<User, "id">; // 创建时没有 id
```

### `ReturnType<T>` / `Parameters<T>` / `Awaited<T>`

```typescript
function createUser() { return { id: 1, name: "小明" }; }

type User = ReturnType<typeof createUser>;     // { id: number; name: string }
type Params = Parameters<typeof createUser>;    // []

async function fetchUser() { return { id: 1 }; }
type Fetched = Awaited<ReturnType<typeof fetchUser>>; // { id: number }
```

### 速查表

| 工具类型 | 作用 | 示例 |
|----------|------|------|
| `Partial<T>` | 所有属性可选 | `Partial<User>` |
| `Required<T>` | 所有属性必选 | `Required<Config>` |
| `Readonly<T>` | 所有属性只读 | `Readonly<Point>` |
| `Record<K,V>` | 键值对类型 | `Record<string, number>` |
| `Pick<T,K>` | 挑选属性 | `Pick<User, "name">` |
| `Omit<T,K>` | 排除属性 | `Omit<User, "password">` |
| `ReturnType<T>` | 函数返回类型 | `ReturnType<typeof fn>` |
| `Parameters<T>` | 函数参数类型 | `Parameters<typeof fn>` |
| `Awaited<T>` | Promise 解析类型 | `Awaited<Promise<T>>` |

---

## 8. 模块 import/export

```typescript
// 命名导出
export function add(a: number, b: number): number { return a + b; }
export const PI = 3.14159;

// 默认导出
export default class Logger { /* ... */ }

// 命名导入
import { add, PI } from "./utils.js";
import Logger from "./logger.js";

// 类型导入（编译后删除，推荐用于纯类型）
import type { User, Post } from "./types.js";

// 重命名
import { add as sum } from "./utils.js";
```

**`import type` 的好处**：明确"只是类型"、避免循环依赖、打包工具更好地 tree-shake。

---

## 9. 实战：泛型 httpClient

项目在 `project/` 目录下。

### Step 1: 定义 API 响应接口

创建 `project/src/types.ts`：

```typescript
export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string; suite: string; city: string; zipcode: string;
    geo: { lat: string; lng: string };
  };
  phone: string;
  website: string;
  company: { name: string; catchPhrase: string; bs: string };
}

export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public statusText: string,
    public body?: string,
  ) {
    super(`API Error ${statusCode}: ${statusText}`);
    this.name = "ApiError";
  }
}
```

### Step 2: 写泛型函数

创建 `project/src/http-client.ts`：

```typescript
import { ApiError } from "./types.js";

/**
 * 泛型 HTTP 客户端
 * 调用时传入类型参数 T，返回值自动获得类型
 */
export async function httpClient<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.text().catch(() => undefined);
    throw new ApiError(res.status, res.statusText, body);
  }
  return res.json() as Promise<T>;
}

export async function httpGet<T>(url: string): Promise<T> {
  return httpClient<T>(url);
}

export async function httpPost<T>(url: string, body: unknown): Promise<T> {
  return httpClient<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
```

### Step 3: 调用时传入类型，自动推断

```typescript
import { httpClient } from "./http-client.js";
import type { User, Post } from "./types.js";

// 传入 User 类型 → 返回值自动是 User
const user = await httpClient<User>("/api/users/1");
console.log(user.name); // ✅ 类型安全，有智能提示

const posts = await httpClient<Post[]>("/api/posts");
posts[0].title; // ✅ 类型安全
```

**关键点**：`httpClient<T>` 中的 `T` 就像一个"类型的参数"。调用时告诉它"我要 User"，返回值就自动是 User 类型。

### Step 4: 错误处理 + 类型化 Error

```typescript
try {
  const user = await httpClient<User>("/api/users/999");
} catch (error) {
  if (error instanceof ApiError) {
    console.log(`状态码: ${error.statusCode}`);
    console.log(`错误信息: ${error.statusText}`);
  }
}
```

### Step 5: 封装具体的 API

创建 `project/src/api.ts`：

```typescript
import { httpGet, httpPost, httpPut, httpDelete } from "./http-client.js";
import type { User, Post, Comment, Todo, CreateUserInput, UpdateUserInput } from "./types.js";

const BASE_URL = "https://jsonplaceholder.typicode.com";

export async function getUsers(): Promise<User[]> {
  return httpGet<User[]>(`${BASE_URL}/users`);
}

export async function getUserById(id: number): Promise<User> {
  return httpGet<User>(`${BASE_URL}/users/${id}`);
}

export async function getPostsByUserId(userId: number): Promise<Post[]> {
  return httpGet<Post[]>(`${BASE_URL}/posts?userId=${userId}`);
}

export async function createUser(input: CreateUserInput): Promise<User> {
  return httpPost<User>(`${BASE_URL}/users`, input);
}
```

### Step 6: 使用 JSONPlaceholder 测试

创建 `project/src/main.ts`：

```typescript
import { getUsers, getUserById, getPostsByUserId } from "./api.js";
import { ApiError } from "./types.js";

async function main() {
  const users = await getUsers();
  console.log(`共 ${users.length} 个用户`);
  for (const user of users.slice(0, 3)) {
    console.log(`  [${user.id}] ${user.name} <${user.email}>`);
  }

  const user = await getUserById(1);
  console.log(`\n用户详情: ${user.name}, ${user.address.city}`);

  const posts = await getPostsByUserId(1);
  console.log(`\n用户 1 的文章 (${posts.length} 篇):`);
  for (const post of posts.slice(0, 3)) {
    console.log(`  📝 ${post.title}`);
  }

  try {
    await getUserById(99999);
  } catch (error) {
    if (error instanceof ApiError) {
      console.log(`\n❌ API 错误: ${error.statusCode} ${error.statusText}`);
    }
  }
}

main();
```

### 编译运行

```bash
cd project
npx tsc
node dist/main.js
```

输出：

```
共 10 个用户
  [1] Leanne Graham <Sincere@april.biz>
  [2] Ervin Howell <Shanna@melissa.tv>
  [3] Clementine Bauch <Nathan@yesenia.net>

用户详情: Leanne Graham, Gwenborough

用户 1 的文章 (10 篇):
  📝 sunt aut facere repellat provident occaecati excepturi optio reprehenderit
  📝 qui est esse
  📝 ea molestias quasi exercitationem repellat qui ipsa sit aut

❌ API 错误: 404 Not Found
```

---

## 10. 类型体操简介

TS 的类型系统是图灵完备的，可以做复杂的类型变换。这里只做简介。

### 条件类型

```typescript
type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<string>;  // "yes"
type B = IsString<number>;  // "no"
```

### 映射类型

```typescript
// Partial 的实现原理
type MyPartial<T> = { [K in keyof T]?: T[K] };
// Readonly 的实现原理
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
```

### 模板字面量类型

```typescript
type EventName = "click" | "scroll" | "mousemove";
type HandlerName = `on${Capitalize<EventName>}`;
// "onClick" | "onScroll" | "onMousemove"
```

### infer 关键字

```typescript
// 提取函数返回类型
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
type R1 = MyReturnType<() => string>; // string
```

> **提示**：类型体操是进阶内容，初学者了解即可。

---

## 11. 常见错误

### any 滥用 vs unknown

```typescript
let a: any = "hello";
a.foo.bar; // ✅ 编译不报错，运行时崩溃

let b: unknown = "hello";
b.foo.bar; // ❌ 编译报错：不能在 unknown 上访问属性
if (typeof b === "object" && b !== null) { /* 安全访问 */ }
```

### 结构类型 vs 名义类型

```typescript
interface Cat { name: string }
interface Dog { name: string }

// 结构相同就能互相赋值，即使名字不同
const cat: Cat = { name: "咪咪" };
const dog: Dog = cat; // ✅

// 区分它们用可辨识联合
interface Cat2 { kind: "cat"; name: string }
interface Dog2 { kind: "dog"; name: string }
```

### 泛型约束不够

```typescript
// ❌ T 可能没有 length
function getLength<T>(value: T): number {
  return value.length;
}

// ✅ 添加约束
function getLength<T extends { length: number }>(value: T): number {
  return value.length;
}
```

---

## 12. 练习题

### 基础

**练习 1**：实现一个泛型 Queue

```typescript
class Queue<T> {
  private items: T[] = [];

  enqueue(item: T): void { /* 你的代码 */ }
  dequeue(): T | undefined { /* 你的代码 */ }
  front(): T | undefined { /* 你的代码 */ }
  get size(): number { /* 你的代码 */ }
}
```

### 进阶

**练习 2**：实现一个类型安全的 EventEmitter

```typescript
interface EventMap {
  login: { userId: string; timestamp: number };
  logout: { userId: string };
  error: { message: string; code: number };
}

class TypedEventEmitter<Events extends Record<string, any>> {
  private listeners = new Map<string, Function[]>();

  on<K extends keyof Events>(event: K, listener: (data: Events[K]) => void): void {
    // 你的实现
  }

  emit<K extends keyof Events>(event: K, data: Events[K]): void {
    // 你的实现
  }
}

// 测试
const emitter = new TypedEventEmitter<EventMap>();

// ✅ 类型安全
emitter.on("login", (data) => {
  console.log(data.userId);    // string
  console.log(data.timestamp); // number
});

// ❌ 编译错误
emitter.on("logn", (data) => {});        // 事件名拼写错误
emitter.emit("login", { userId: "1" });  // 缺少 timestamp
```

---

## 13. 知识检查清单

学完本章后，你应该能回答以下问题：

- [ ] 什么是联合类型？什么是交叉类型？
- [ ] 泛型是什么？为什么需要泛型？
- [ ] 如何定义泛型函数、泛型接口、泛型类？
- [ ] `extends` 在泛型中有什么作用？
- [ ] typeof、instanceof、in 分别在什么场景用？
- [ ] 什么是用户自定义类型谓词？怎么写？
- [ ] `?.` 和 `??` 分别解决什么问题？
- [ ] `Partial<T>`、`Pick<T,K>`、`Omit<T,K>` 分别做什么？
- [ ] `import type` 和普通 `import` 有什么区别？
- [ ] `any` 和 `unknown` 有什么区别？推荐用哪个？

---

## 14. 扩展阅读

- [TypeScript 泛型文档](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Type Challenges](https://github.com/type-challenges/type-challenges) — 类型体操练习
- [Total TypeScript](https://www.totaltypescript.com/) — 进阶 TS 教程

---

**下一章**: [第07章 · React + TS](../07-react-ts/) — 用 TypeScript 写 React 组件
