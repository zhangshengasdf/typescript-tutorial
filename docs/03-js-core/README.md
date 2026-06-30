# 第03章 · JS 核心语法（实战：Todo 列表）

> **目标**: 掌握 JS 核心语法，能开发完整的 CRUD 应用
> **实战项目**: Todo 列表（添加/删除/标记完成 + localStorage 持久化）
> **前置**: [第02章 JS 入门](../02-javascript-intro/)

---

## TL;DR

- **数组是核心数据结构** — 几乎所有数据操作都围绕数组展开
- **数组方法 map/filter/forEach** — 处理集合数据的三驾马车
- **对象组织数据** — 用 `{ key: value }` 描述一个事物的多个属性
- **如果只记一件事**: `map` 返回新数组，`forEach` 不返回 — 这是最常犯的错误

---

## 1. 函数进阶

### 1.1 函数声明 vs 函数表达式

```js
// 函数声明 — 会被"提升"，可以在定义前调用
function greet(name) {
  return `你好，${name}！`;
}

// 函数表达式 — 不会提升，必须先定义再使用
const greet2 = function (name) {
  return `你好，${name}！`;
};
```

### 1.2 箭头函数

ES6 引入的简洁写法，也是现代 JS 最常用的函数形式：

```js
// 完整写法
const add = (a, b) => {
  return a + b;
};

// 单行可省略 return 和花括号
const add2 = (a, b) => a + b;

// 单参数可省略括号
const double = (n) => n * 2;

// 无参数必须写空括号
const sayHi = () => "Hi!";
```

**箭头函数 vs 普通函数的区别**：

| 特性 | 普通函数 | 箭头函数 |
|------|---------|---------|
| `this` 绑定 | 动态（调用时决定） | 词法（定义时决定） |
| `arguments` 对象 | 有 | 没有 |
| 能否做构造函数 | 能 | 不能 |

> **初学者只需记住**：回调函数用箭头函数，其他场景两种都行。

### 1.3 回调函数

把一个函数作为参数传给另一个函数，这就是**回调函数（callback）**：

```js
// setTimeout 接受一个回调函数
setTimeout(() => {
  console.log("3 秒后执行");
}, 3000);

// 数组方法也是回调
const nums = [1, 2, 3];
nums.forEach((num) => {
  console.log(num); // 1, 2, 3
});
```

### 1.4 默认参数

```js
function createUser(name, role = "member") {
  return { name, role };
}

createUser("小明");          // { name: "小明", role: "member" }
createUser("管理员", "admin"); // { name: "管理员", role: "admin" }
```

---

## 2. 数组

数组是 JS 中最重要的数据结构 — 有序的数据集合。

### 2.1 创建与基本操作

```js
// 字面量创建（最常用）
const fruits = ["苹果", "香蕉", "橙子"];

// 访问元素（索引从 0 开始）
console.log(fruits[0]);  // "苹果"
console.log(fruits[2]);  // "橙子"
console.log(fruits[99]); // undefined（越界不报错，返回 undefined）

// 长度
console.log(fruits.length); // 3

// 修改元素
fruits[1] = "葡萄"; // 把 "香蕉" 改为 "葡萄"
```

### 2.2 增删方法

```js
const arr = [1, 2, 3];

// push — 末尾添加，返回新长度
arr.push(4);        // arr = [1, 2, 3, 4]

// pop — 末尾移除，返回被移除的元素
const last = arr.pop(); // last = 4, arr = [1, 2, 3]

// unshift — 开头添加
arr.unshift(0);      // arr = [0, 1, 2, 3]

// shift — 开头移除
const first = arr.shift(); // first = 0, arr = [1, 2, 3]
```

### 2.3 重点：数组方法

这些方法**不修改原数组**，而是返回新数组 — 这是函数式编程的核心思想。

#### `map` — 映射：把每个元素转换成新的形式

```js
const nums = [1, 2, 3, 4];
const doubled = nums.map((n) => n * 2);
// doubled = [2, 4, 6, 8]

// 实际用途：把数据转换为 HTML
const todos = [
  { id: 1, text: "学 JS", done: false },
  { id: 2, text: "学 TS", done: true },
];

const htmlList = todos.map((todo) => {
  return `<li>${todo.text}</li>`;
});
// htmlList = ["<li>学 JS</li>", "<li>学 TS</li>"]
```

#### `filter` — 过滤：保留满足条件的元素

```js
const nums = [1, 2, 3, 4, 5, 6];
const evens = nums.filter((n) => n % 2 === 0);
// evens = [2, 4, 6]

// 实际用途：删除指定项
const todos = [
  { id: 1, text: "学 JS" },
  { id: 2, text: "学 TS" },
  { id: 3, text: "学 React" },
];
const remaining = todos.filter((todo) => todo.id !== 2);
// remaining 只包含 id 为 1 和 3 的项
```

#### `forEach` — 遍历：对每个元素执行操作（无返回值）

```js
const fruits = ["苹果", "香蕉", "橙子"];

fruits.forEach((fruit, index) => {
  console.log(`${index}: ${fruit}`);
});
// 0: 苹果
// 1: 香蕉
// 2: 橙子

// ⚠️ forEach 不返回新数组！
const result = fruits.forEach((f) => f.toUpperCase());
console.log(result); // undefined
```

#### `find` — 查找：返回第一个满足条件的元素

```js
const users = [
  { id: 1, name: "小明" },
  { id: 2, name: "小红" },
  { id: 3, name: "小刚" },
];

const user = users.find((u) => u.id === 2);
// user = { id: 2, name: "小红" }

const notFound = users.find((u) => u.id === 99);
// notFound = undefined（没找到返回 undefined）
```

#### `some` — 判断：是否有至少一个元素满足条件

```js
const nums = [1, 3, 5, 7, 8];

const hasEven = nums.some((n) => n % 2 === 0);
// hasEven = true（8 是偶数）

const hasNegative = nums.some((n) => n < 0);
// hasNegative = false
```

#### `every` — 判断：是否所有元素都满足条件

```js
const scores = [85, 92, 78, 96];

const allPass = scores.every((s) => s >= 60);
// allPass = true（都及格了）

const allExcellent = scores.every((s) => s >= 90);
// allExcellent = false（85 和 78 不到 90）
```

#### `reduce` — 归并：把数组"折叠"成一个值

```js
const nums = [1, 2, 3, 4, 5];

// 求和
const sum = nums.reduce((acc, cur) => acc + cur, 0);
// 过程：0+1=1, 1+2=3, 3+3=6, 6+4=10, 10+5=15
// sum = 15

// 求最大值
const max = nums.reduce((acc, cur) => (cur > acc ? cur : acc), nums[0]);
// max = 5
```

### 2.4 数组方法速查表

| 方法 | 返回值 | 修改原数组 | 用途 |
|------|--------|-----------|------|
| `map` | 新数组 | 否 | 转换每个元素 |
| `filter` | 新数组 | 否 | 筛选元素 |
| `forEach` | undefined | 否 | 遍历执行操作 |
| `find` | 元素/undefined | 否 | 查找单个元素 |
| `some` | boolean | 否 | 是否存在满足条件的 |
| `every` | boolean | 否 | 是否全部满足条件 |
| `reduce` | 任意值 | 否 | 归并为单个值 |
| `push` | 新长度 | **是** | 末尾添加 |
| `pop` | 被删元素 | **是** | 末尾移除 |
| `sort` | 排序后数组 | **是** | 排序 |
| `splice` | 被删元素数组 | **是** | 任意位置增删改 |

---

## 3. 对象

对象是 JS 中描述"一个事物"的方式 — 键值对的集合。

### 3.1 创建与访问

```js
// 字面量创建
const user = {
  name: "小明",
  age: 25,
  isAdmin: false,
};

// 点号访问
console.log(user.name); // "小明"

// 方括号访问（属性名是变量时必须用这种）
const key = "age";
console.log(user[key]); // 25

// 添加/修改属性
user.email = "xiaoming@example.com";
user.age = 26;
```

### 3.2 嵌套对象

```js
const todo = {
  id: 1,
  text: "学 JS",
  done: false,
  meta: {
    createdAt: "2026-01-15",
    priority: "high",
  },
};

console.log(todo.meta.priority); // "high"
console.log(todo.meta.createdAt); // "2026-01-15"
```

### 3.3 Object.keys / values / entries

```js
const user = { name: "小明", age: 25, city: "北京" };

// 获取所有键
Object.keys(user);   // ["name", "age", "city"]

// 获取所有值
Object.values(user); // ["小明", 25, "北京"]

// 获取键值对数组
Object.entries(user);
// [["name", "小明"], ["age", 25], ["city", "北京"]]

// 实际用途：遍历对象
Object.entries(user).forEach(([key, value]) => {
  console.log(`${key}: ${value}`);
});
```

---

## 4. 解构赋值

解构是一种从数组或对象中"提取值"的简洁语法。

### 4.1 数组解构

```js
const colors = ["红", "绿", "蓝"];

// 按顺序提取
const [first, second, third] = colors;
console.log(first);  // "红"
console.log(second); // "绿"

// 跳过元素
const [, , last] = colors;
console.log(last); // "蓝"

// 交换变量
let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b); // 2, 1
```

### 4.2 对象解构

```js
const user = { name: "小明", age: 25, city: "北京" };

// 按属性名提取
const { name, age } = user;
console.log(name); // "小明"
console.log(age);  // 25

// 重命名
const { name: userName, age: userAge } = user;
console.log(userName); // "小明"

// 默认值
const { name: n, role = "member" } = user;
console.log(role); // "member"（user 中没有 role，用默认值）
```

### 4.3 函数参数解构

```js
// 对象参数解构 — 非常常用
function createUser({ name, age, role = "member" }) {
  return `${name} (${age}) - ${role}`;
}

createUser({ name: "小明", age: 25 }); // "小明 (25) - member"
```

---

## 5. 展开运算符

`...` 可以"展开"数组或对象的元素。

### 5.1 展开数组

```js
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];

// 合并数组
const merged = [...arr1, ...arr2]; // [1, 2, 3, 4, 5, 6]

// 复制数组（浅拷贝）
const copy = [...arr1]; // [1, 2, 3]

// 在指定位置插入
const withItem = [...arr1, 99, ...arr2]; // [1, 2, 3, 99, 4, 5, 6]
```

### 5.2 展开对象

```js
const user = { name: "小明", age: 25 };

// 复制并修改（浅拷贝）
const updated = { ...user, age: 26 };
// { name: "小明", age: 26 }

// 合并对象（后面的覆盖前面的同名属性）
const defaults = { theme: "light", lang: "zh" };
const config = { ...defaults, theme: "dark" };
// { theme: "dark", lang: "zh" }
```

> **为什么用展开运算符而不是直接修改？**
> 因为 JS 中对象是引用类型，直接修改会影响原对象。展开运算符创建的是新对象，不会影响原数据 — 这是不可变数据的核心思想。

---

## 6. 模板字符串

用反引号 `` ` `` 定义，支持多行和 `${}` 插值。

```js
const name = "小明";
const age = 25;

// 插值
const msg = `我叫${name}，今年${age}岁`;
// "我叫小明，今年25岁"

// 表达式
const price = 100;
const qty = 3;
console.log(`总价：${price * qty} 元`); // "总价：300 元"

// 多行字符串
const html = `
  <div class="card">
    <h2>${name}</h2>
    <p>年龄：${age}</p>
  </div>
`;

// 调用函数
function getStatus(done) {
  return done ? "✅" : "⬜";
}
const item = `学 JS ${getStatus(true)}`;
// "学 JS ✅"
```

---

## 7. 条件与循环

### 7.1 if / else

```js
const score = 85;

if (score >= 90) {
  console.log("优秀");
} else if (score >= 80) {
  console.log("良好");
} else if (score >= 60) {
  console.log("及格");
} else {
  console.log("不及格");
}
```

### 7.2 三元运算符

适合简单的二选一，复杂逻辑请用 if/else：

```js
const age = 20;
const status = age >= 18 ? "成年" : "未成年";

// 实际用途：在模板字符串中使用
const todo = { text: "学 JS", done: true };
const html = `<li class="${todo.done ? 'completed' : ''}">${todo.text}</li>`;
```

### 7.3 for...of — 遍历可迭代对象

```js
// 遍历数组
const fruits = ["苹果", "香蕉", "橙子"];
for (const fruit of fruits) {
  console.log(fruit);
}

// 遍历字符串
for (const char of "Hello") {
  console.log(char); // H, e, l, l, o
}
```

### 7.4 for...in — 遍历对象的键

```js
const user = { name: "小明", age: 25, city: "北京" };
for (const key in user) {
  console.log(`${key}: ${user[key]}`);
}
// name: 小明
// age: 25
// city: 北京
```

> **for...of vs for...in**：`of` 遍历值，`in` 遍历键。数组用 `of`，对象用 `in`。

### 7.5 switch

```js
const day = "Monday";

switch (day) {
  case "Monday":
  case "Tuesday":
  case "Wednesday":
  case "Thursday":
  case "Friday":
    console.log("工作日");
    break;
  case "Saturday":
  case "Sunday":
    console.log("周末");
    break;
  default:
    console.log("未知");
}
```

---

## 8. localStorage

浏览器提供的键值对存储，刷新页面后数据仍然存在。

### 8.1 基本操作

```js
// 存储（只能存字符串）
localStorage.setItem("username", "小明");

// 读取
const name = localStorage.getItem("username"); // "小明"

// 删除
localStorage.removeItem("username");

// 清空所有
localStorage.clear();
```

### 8.2 存储复杂数据

localStorage 只能存字符串，所以需要 `JSON.stringify` 和 `JSON.parse`：

```js
const todos = [
  { id: 1, text: "学 JS", done: false },
  { id: 2, text: "学 TS", done: true },
];

// 存储：数组/对象 → JSON 字符串
localStorage.setItem("todos", JSON.stringify(todos));

// 读取：JSON 字符串 → 数组/对象
const stored = localStorage.getItem("todos");
const loaded = JSON.parse(stored);
console.log(loaded[0].text); // "学 JS"
```

### 8.3 安全读取

```js
function loadTodos() {
  const stored = localStorage.getItem("todos");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("JSON 解析失败:", e);
      return [];
    }
  }
  return [];
}
```

---

## 9. 实战：Todo 列表

现在把上面学到的所有知识整合起来，构建一个完整的 Todo 应用。

### Step 1: HTML 结构

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Todo 列表</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <h1>Todo 列表</h1>

    <!-- 输入区域 -->
    <div class="input-area">
      <input type="text" id="todoInput" placeholder="输入待办事项...">
      <button id="addBtn">添加</button>
    </div>

    <!-- 筛选按钮 -->
    <div class="filters">
      <button class="filter-btn active" data-filter="all">全部</button>
      <button class="filter-btn" data-filter="active">进行中</button>
      <button class="filter-btn" data-filter="completed">已完成</button>
    </div>

    <!-- Todo 列表 -->
    <ul id="todoList"></ul>

    <!-- 统计 -->
    <div class="stats">
      <span id="statsText">剩余 0 项</span>
      <button id="clearCompletedBtn">清除已完成</button>
    </div>
  </div>

  <script src="script.js"></script>
</body>
</html>
```

### Step 2: CSS 样式

```css
* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: #f0f2f5;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 40px 16px;
}

.container { width: 100%; max-width: 520px; }

h1 {
  font-size: 2rem;
  text-align: center;
  margin-bottom: 24px;
}

.input-area {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.input-area input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  outline: none;
}

.input-area input:focus { border-color: #4f46e5; }

.input-area button {
  padding: 12px 24px;
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  cursor: pointer;
}

.input-area button:hover { background: #4338ca; }

.filters {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.filter-btn {
  flex: 1;
  padding: 8px 0;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
}

.filter-btn.active {
  background: #4f46e5;
  border-color: #4f46e5;
  color: #fff;
}

#todoList {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border-radius: 10px;
}

.todo-checkbox {
  width: 22px;
  height: 22px;
  border: 2px solid #ccc;
  border-radius: 50%;
  cursor: pointer;
}

.todo-item.completed .todo-checkbox {
  background: #4f46e5;
  border-color: #4f46e5;
}

.todo-text { flex: 1; }

.todo-item.completed .todo-text {
  text-decoration: line-through;
  color: #aaa;
}

.delete-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #ccc;
  font-size: 1.1rem;
  cursor: pointer;
}

.delete-btn:hover {
  background: #fee2e2;
  color: #ef4444;
}

.stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #888;
  font-size: 0.85rem;
}
```

### Step 3: 数据模型

```js
// 每个 todo 是一个对象
// {
//   id: number,    — 唯一标识（用时间戳）
//   text: string,  — 待办内容
//   done: boolean  — 是否完成
// }

let todos = [];
let currentFilter = "all";
```

### Step 4: 添加 Todo

```js
function addTodo() {
  const text = document.getElementById("todoInput").value.trim();
  if (!text) return; // 空内容不添加

  // push 把新项追加到数组末尾
  todos.push({
    id: Date.now(),
    text: text,
    done: false,
  });

  document.getElementById("todoInput").value = "";
  saveTodos();
  render();
}
```

### Step 5: 删除 Todo

```js
function deleteTodo(id) {
  // filter 只保留 id 不匹配的项
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}
```

### Step 6: 标记完成

```js
function toggleTodo(id) {
  // map 遍历数组，对目标项取反 done
  todos = todos.map((todo) => {
    if (todo.id === id) {
      return { ...todo, done: !todo.done }; // 展开运算符创建新对象
    }
    return todo;
  });

  saveTodos();
  render();
}
```

### Step 7: localStorage 持久化

```js
function saveTodos() {
  // JSON.stringify 把数组转为 JSON 字符串
  localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
  const stored = localStorage.getItem("todos");
  if (stored) {
    try {
      todos = JSON.parse(stored); // JSON.parse 把字符串转回数组
    } catch (e) {
      console.error("加载失败:", e);
      todos = [];
    }
  }
}
```

### Step 8: 渲染与统计

```js
function render() {
  const todoList = document.getElementById("todoList");
  const filtered = getFilteredTodos();

  // map 把每个 todo 转换为 HTML 字符串
  todoList.innerHTML = filtered
    .map((todo) => {
      const { id, text, done } = todo; // 解构赋值
      return `
        <li class="todo-item ${done ? 'completed' : ''}" data-id="${id}">
          <div class="todo-checkbox" onclick="toggleTodo(${id})"></div>
          <span class="todo-text">${text}</span>
          <button class="delete-btn" onclick="deleteTodo(${id})">×</button>
        </li>
      `;
    })
    .join(""); // join 把数组拼成一个字符串

  updateStats();
}

function getFilteredTodos() {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.done);
  }
  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.done);
  }
  return todos;
}

function updateStats() {
  const remaining = todos.filter((todo) => !todo.done).length;
  document.getElementById("statsText").textContent = `剩余 ${remaining} 项`;
}

// 初始化
document.getElementById("addBtn").addEventListener("click", addTodo);
document.getElementById("todoInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});
document.getElementById("clearCompletedBtn").addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
});

// 筛选按钮
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// 启动
loadTodos();
render();
```

---

## 10. 代码组织

### 10.1 避免全局污染

```js
// ❌ 不好：所有变量都在全局作用域
var todos = [];
var count = 0;

// ✅ 好：用函数封装
function createTodoApp() {
  let todos = [];
  let count = 0;

  return {
    add(text) { /* ... */ },
    remove(id) { /* ... */ },
  };
}

const app = createTodoApp();
```

### 10.2 render 函数模式

现代前端开发的核心模式 — 数据变了就重新渲染：

```
用户操作 → 修改数据 → render() → 页面更新
```

这个模式在 React、Vue 等框架中被抽象成了核心机制。

---

## 11. 常见错误

### 错误 1：forEach 不返回新数组

```js
// ❌ 错误
const result = [1, 2, 3].forEach((n) => n * 2);
console.log(result); // undefined

// ✅ 正确：用 map
const result2 = [1, 2, 3].map((n) => n * 2);
console.log(result2); // [2, 4, 6]
```

### 错误 2：map 忘记 return

```js
// ❌ 错误：箭头函数用花括号但没有 return
const result = [1, 2, 3].map((n) => {
  n * 2;
});
console.log(result); // [undefined, undefined, undefined]

// ✅ 正确：要么加 return，要么去掉花括号
const result2 = [1, 2, 3].map((n) => n * 2);
const result3 = [1, 2, 3].map((n) => {
  return n * 2;
});
```

### 错误 3：解构拼错属性名

```js
const user = { name: "小明", age: 25 };

// ❌ 错误：拼错属性名不会报错，得到 undefined
const { naem } = user;
console.log(naem); // undefined

// ✅ 正确：仔细检查拼写
const { name } = user;
console.log(name); // "小明"
```

### 错误 4：直接修改 state

```js
// ❌ 错误：直接修改原数组
todos[0].done = true;

// ✅ 正确：用 map 创建新数组
todos = todos.map((todo, index) => {
  if (index === 0) return { ...todo, done: true };
  return todo;
});
```

---

## 12. 练习题

### 基础

**练习 1**：给 Todo 应用添加"编辑"功能
- 双击 todo 文本进入编辑模式
- 按 Enter 保存，按 Escape 取消

**练习 2**：添加"清除已完成"功能
- 点击按钮删除所有 `done: true` 的项
- 用 `filter` 方法实现

### 进阶

**练习 3**：添加按状态筛选功能
- 全部 / 进行中 / 已完成 三个标签
- 用 `filter` 方法根据当前筛选条件过滤

**练习 4**：添加拖拽排序（选做）
- 研究 HTML5 Drag and Drop API
- 实现 todo 项的拖拽排序

---

## 13. 知识检查清单

学完本章后，你应该能回答以下问题：

- [ ] `map` 和 `forEach` 的区别是什么？
- [ ] `filter` 返回什么？是否修改原数组？
- [ ] 如何用解构赋值提取对象的属性？
- [ ] 展开运算符 `...` 有什么用途？
- [ ] localStorage 能直接存储对象吗？怎么存？
- [ ] 箭头函数和普通函数有什么区别？
- [ ] `for...of` 和 `for...in` 分别用于什么场景？
- [ ] 模板字符串用什么符号？怎么插值？

---

**下一章**: [第04章 · TypeScript 入门](../04-typescript-intro/) — 给 JavaScript 加上类型系统
