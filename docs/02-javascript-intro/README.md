# 第02章 · JavaScript 入门（实战：交互名片）

> **目标**：让网页动起来，掌握 JS 基础  
> **实战项目**：给名片添加暗色模式切换 + 实时时钟  
> **前置要求**：[第01章 HTML/CSS 基础](../01-web-basics/)

---

## TL;DR

> **30 秒速读**：
> - JavaScript 让网页**有交互能力**——点击按钮、动态更新内容、响应用户操作
> - 用 `<script src="xxx.js" defer>` 引入 JS 文件，`defer` 确保 HTML 加载完再执行
> - **DOM 操作**让 JS 可以读写页面上的任何元素，**事件监听**让 JS 响应用户操作
> - **setInterval** 让代码每隔一段时间执行一次（比如实时时钟）
>
> **如果只记一件事**：JS 是网页的"肌肉"——HTML 搭骨架、CSS 穿衣服、JS 让它动起来。

---

## 1. JavaScript 是什么？

**JavaScript**（简称 JS）是让网页有交互能力的编程语言。

打个比方：
- **HTML** 是骨架——定义"这里有个按钮、那里有段文字"
- **CSS** 是皮肤——定义"按钮是蓝色的、文字是 16px"
- **JS** 是肌肉——定义"点击按钮后，文字会变成红色"

没有 JS 的网页就像一张静态的纸——好看，但不能互动。

有了 JS，你可以：
- 点击按钮切换暗色模式 ✓（本章会做）
- 实时显示当前时间 ✓（本章会做）
- 提交表单、验证输入
- 动态加载数据、更新页面内容
- 做动画、做游戏……

### JS 能操控什么？

JS 可以操控网页上的**一切**：

```javascript
// 修改文字
document.getElementById('title').textContent = '新标题';

// 修改样式
document.body.style.backgroundColor = 'black';

// 添加/删除 CSS 类
document.body.classList.toggle('dark');

// 监听用户操作
button.addEventListener('click', () => {
  alert('你点了我！');
});
```

---

## 2. 引入 JS

### 方式一：内联 script 标签

直接在 HTML 中写 JS：

```html
<body>
  <h1 id="title">你好</h1>

  <script>
    // 这里写 JS 代码
    const title = document.getElementById('title');
    title.textContent = '世界';
  </script>
</body>
```

### 方式二：外部 JS 文件（推荐）

把 JS 写在单独的 `.js` 文件中，然后用 `<script src="...">` 引入：

```html
<head>
  <script src="script.js" defer></script>
</head>
```

### `defer` 是什么？

**`defer`** 是 `<script>` 标签的一个属性，非常重要：

```html
<!-- ❌ 不推荐：可能在 HTML 解析完之前就执行 -->
<script src="script.js"></script>

<!-- ✅ 推荐：等 HTML 解析完再执行 -->
<script src="script.js" defer></script>
```

为什么需要 `defer`？

```
没有 defer 的执行顺序：
1. 浏览器遇到 <script>，暂停 HTML 解析
2. 下载并执行 script.js
3. 继续解析 HTML

有 defer 的执行顺序：
1. 浏览器遇到 <script>，继续解析 HTML（同时下载 JS）
2. HTML 全部解析完毕
3. 执行 script.js
```

如果 JS 在 HTML 解析完之前执行，`document.getElementById()` 可能找不到元素，返回 `null`。

> 💡 **经验法则**：永远给外部 JS 加 `defer`。

### 方式三：放在 `</body>` 前（旧写法）

```html
<body>
  <!-- 页面内容 -->

  <script src="script.js"></script>
</body>
```

这种方式也能保证 JS 在 HTML 之后执行，但 `defer` 是更现代的写法。

---

## 3. 变量

变量就像一个**盒子**，用来存放数据。

### `const` —— 常量（推荐优先使用）

```javascript
const name = '张三';
const age = 25;
const isStudent = true;

// ❌ 不能重新赋值
name = '李四';  // 报错！Assignment to constant variable.
```

### `let` —— 变量

```javascript
let score = 0;
score = 10;    // ✅ 可以重新赋值
score = 20;    // ✅ 可以再次修改
```

### `var` —— 老语法（不推荐）

```javascript
var oldWay = '不要用我';
```

`var` 是 ES6 之前的写法，有各种奇怪的问题（变量提升、没有块级作用域等）。现在一律用 `const` 和 `let`。

### 用哪个？

```
默认用 const，需要修改时用 let，永远不用 var
```

```javascript
// ✅ 推荐
const PI = 3.14;           // 不会变的值 → const
let count = 0;             // 会变的值 → let

// ❌ 不推荐
var name = '张三';          // 不要用 var
```

### 命名规范

```javascript
// 驼峰命名法（camelCase）
const userName = '张三';
const isLoggedIn = true;
const getUserInfo = () => {};

// 常量用全大写（可选，团队约定）
const MAX_COUNT = 100;
const API_URL = 'https://api.example.com';
```

---

## 4. 数据类型

JavaScript 有几种基本数据类型：

### 字符串（string）

```javascript
// 单引号、双引号、反引号都可以
const name1 = '张三';
const name2 = "张三";
const name3 = `你好，${name1}`;  // 模板字符串，可以嵌入变量

// 常用方法
const str = 'Hello, World!';
str.length;            // 13（字符串长度）
str.toUpperCase();     // 'HELLO, WORLD!'
str.includes('World'); // true（是否包含某字符串）
```

### 数字（number）

```javascript
const age = 25;
const price = 9.99;
const negative = -10;

// 基本运算
1 + 2;    // 3（加法）
10 - 3;   // 7（减法）
4 * 5;    // 20（乘法）
10 / 3;   // 3.3333...（除法）
10 % 3;   // 1（取余）
```

### 布尔值（boolean）

```javascript
const isTrue = true;
const isFalse = false;

// 比较运算符返回布尔值
10 > 5;     // true
10 === 5;   // false（严格等于）
10 !== 5;   // true（严格不等于）
```

### null 和 undefined

```javascript
// null —— 主动表示"没有值"
const user = null;  // 用户不存在

// undefined —— 被动表示"未定义"
let x;
console.log(x);  // undefined（声明了但没赋值）

// 区别
typeof null;      // 'object'（历史遗留 bug）
typeof undefined; // 'undefined'
```

### `typeof` 检查类型

```javascript
typeof 'hello';   // 'string'
typeof 42;        // 'number'
typeof true;      // 'boolean'
typeof null;      // 'object'（这是 JS 的 bug，不要深究）
typeof undefined; // 'undefined'
```

---

## 5. 函数

函数是一段**可复用的代码块**，给它一个名字，需要时调用它。

### 函数声明

```javascript
// 声明一个函数
function greet(name) {
  return '你好，' + name + '！';
}

// 调用函数
const message = greet('张三');
console.log(message);  // '你好，张三！'
```

### 箭头函数

```javascript
// 箭头函数写法
const greet = (name) => {
  return '你好，' + name + '！';
};

// 简写：只有一行时可以省略 {} 和 return
const greet = (name) => '你好，' + name + '！';

// 没有参数时，() 不能省略
const sayHello = () => '你好！';

// 一个参数时，() 可以省略
const double = x => x * 2;
```

### 什么时候用哪种？

```javascript
// ✅ 复杂逻辑 → 函数声明
function calculateTotal(price, quantity, discount) {
  const subtotal = price * quantity;
  const discountAmount = subtotal * discount;
  return subtotal - discountAmount;
}

// ✅ 简短逻辑 → 箭头函数
const double = x => x * 2;
const isPositive = x => x > 0;

// ✅ 回调函数 → 箭头函数
button.addEventListener('click', () => {
  console.log('被点击了');
});
```

### 参数和返回值

```javascript
// 参数可以有默认值
function greet(name = '访客') {
  return '你好，' + name + '！';
}

greet('张三');  // '你好，张三！'
greet();        // '你好，访客！'

// 返回值
function add(a, b) {
  return a + b;  // return 把结果返回给调用者
}

const sum = add(3, 5);  // sum = 8
```

---

## 6. DOM 操作

**DOM**（Document Object Model，文档对象模型）是 JS 操作网页的接口。

简单说：浏览器把 HTML 解析成一棵"树"，JS 可以通过 DOM API 读写这棵树上的任何节点。

### 获取元素

```javascript
// 通过 id 获取（最常用，返回单个元素）
const title = document.getElementById('title');

// 通过 CSS 选择器获取（更灵活，返回第一个匹配的元素）
const card = document.querySelector('.card');
const button = document.querySelector('#submit-btn');
const firstLi = document.querySelector('.skills li');

// 获取所有匹配的元素（返回 NodeList，像数组但不是数组）
const allLi = document.querySelectorAll('.skills li');
```

### 修改内容

```javascript
const title = document.getElementById('title');

// 修改文本内容（安全，不会解析 HTML 标签）
title.textContent = '新的标题';

// 修改 HTML 内容（有 XSS 风险，慎用）
title.innerHTML = '<strong>加粗的标题</strong>';
```

### 修改样式

```javascript
const box = document.getElementById('box');

// 修改行内样式
box.style.backgroundColor = 'red';
box.style.fontSize = '20px';
box.style.display = 'none';  // 隐藏元素

// 注意：CSS 属性名用驼峰写法
// background-color → backgroundColor
// font-size → fontSize
```

### 操作 CSS 类

```javascript
const body = document.body;

// 添加类
body.classList.add('dark-theme');

// 移除类
body.classList.remove('dark-theme');

// 切换类（有就移除，没有就添加）
body.classList.toggle('dark-theme');

// 切换类（第二个参数控制添加/移除）
body.classList.toggle('dark-theme', true);   // 一定添加
body.classList.toggle('dark-theme', false);  // 一定移除

// 检查是否包含某个类
body.classList.contains('dark-theme');  // true 或 false
```

> 💡 **推荐用 classList 操作样式**，而不是直接修改 `style`。把样式写在 CSS 里，JS 只负责切换类名，这样代码更清晰。

---

## 7. 事件监听

事件监听让 JS 响应用户操作——点击、输入、滚动、键盘按键等。

### 基本语法

```javascript
element.addEventListener('事件名', 回调函数);
```

### 常见事件

```javascript
const button = document.getElementById('my-btn');
const input = document.getElementById('my-input');

// click —— 鼠标点击
button.addEventListener('click', () => {
  console.log('按钮被点击了');
});

// input —— 输入框内容变化（每次输入都触发）
input.addEventListener('input', (event) => {
  console.log('当前值：', event.target.value);
});

// keydown —— 键盘按下
document.addEventListener('keydown', (event) => {
  console.log('按下了：', event.key);
});

// mouseover / mouseout —— 鼠标悬停/离开
button.addEventListener('mouseover', () => {
  button.style.backgroundColor = 'blue';
});
```

### 事件对象

事件触发时，浏览器会传给回调函数一个**事件对象**，包含事件的详细信息：

```javascript
button.addEventListener('click', (event) => {
  // event.target —— 触发事件的元素
  console.log('点击了：', event.target);

  // event.type —— 事件类型
  console.log('事件类型：', event.type);  // 'click'

  // event.preventDefault() —— 阻止默认行为
  // 比如阻止链接跳转、表单提交
});
```

### 实际例子：点击切换主题

```javascript
const themeBtn = document.getElementById('theme-toggle');

themeBtn.addEventListener('click', () => {
  // 切换 body 的 dark-theme 类
  document.body.classList.toggle('dark-theme');
});
```

---

## 8. 定时器

### `setInterval` —— 重复执行

```javascript
// 每隔 1000 毫秒（1秒）执行一次回调函数
const timerId = setInterval(() => {
  console.log('每秒执行一次');
}, 1000);

// 停止定时器
clearInterval(timerId);
```

### `setTimeout` —— 延迟执行

```javascript
// 3000 毫秒（3秒）后执行一次
const timerId = setTimeout(() => {
  console.log('3秒后执行');
}, 3000);

// 取消（在执行前取消）
clearTimeout(timerId);
```

### 实际例子：实时时钟

```javascript
const clockElement = document.getElementById('clock');

// 每秒更新一次时钟
setInterval(() => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  clockElement.textContent = `${hours}:${minutes}:${seconds}`;
}, 1000);
```

---

## 9. 实战：交互名片

现在，让我们把学到的知识用起来，给第01章的名片添加交互功能。

### Step 1: 复制第01章的文件

从 `01-web-basics/project/` 复制 `index.html` 和 `style.css` 到新目录。

### Step 2: 修改 index.html

在原版基础上添加两个新元素：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>个人名片 - 张三</title>
  <link rel="stylesheet" href="style.css" />
  <!-- 引入 JS 文件，defer 确保 HTML 加载完再执行 -->
  <script src="script.js" defer></script>
</head>
<body>
  <div class="card">
    <header class="card-header">
      <div class="avatar">Z</div>
      <h1 class="name">张三</h1>
      <p class="title">全栈开发工程师</p>
      <!-- 新增：主题切换按钮 -->
      <button id="theme-toggle" class="theme-btn" aria-label="切换主题">
        🌙
      </button>
    </header>

    <main class="card-body">
      <section class="intro">
        <h2>关于我</h2>
        <p>
          热爱编程的全栈开发者，专注于 TypeScript 和 React。
          喜欢用简洁的代码解决复杂的问题，正在探索 AI 与 Web 开发的结合。
        </p>
      </section>

      <section class="skills">
        <h2>技能</h2>
        <ul>
          <li>TypeScript</li>
          <li>React</li>
          <li>Node.js</li>
          <li>PostgreSQL</li>
          <li>Docker</li>
        </ul>
      </section>
    </main>

    <footer class="card-footer">
      <div class="footer-links">
        <a href="mailto:zhangsan@example.com">📧 zhangsan@example.com</a>
        <a href="https://github.com/zhangsan" target="_blank" rel="noopener noreferrer">🐙 GitHub</a>
      </div>
      <!-- 新增：实时时钟 -->
      <div id="clock" class="clock">--:--:--</div>
    </footer>
  </div>
</body>
</html>
```

**新增内容**：
- `<script src="script.js" defer>` —— 引入 JS 文件
- `<button id="theme-toggle">` —— 主题切换按钮
- `<div id="clock">` —— 时钟显示区域

### Step 3: 修改 style.css

在原版基础上添加新元素的样式，以及将暗色模式改为类控制：

```css
/* ===== 重置默认样式 ===== */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* ===== 页面整体布局 ===== */
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
  background-color: #f0f2f5;
  color: #333;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  /* 过渡动画：切换主题时平滑变化 */
  transition: background-color 0.3s ease, color 0.3s ease;
}

/* ===== 名片卡片 ===== */
.card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  width: 100%;
  overflow: hidden;
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
}

/* ===== 头部区域 ===== */
.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  padding: 40px 20px;
  position: relative; /* 为按钮定位做准备 */
}

.avatar {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border: 3px solid white;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 32px;
  font-weight: bold;
  margin: 0 auto 16px;
}

.name {
  font-size: 24px;
  margin-bottom: 4px;
}

.title {
  font-size: 14px;
  opacity: 0.9;
}

/* ===== 主题切换按钮（新增） ===== */
.theme-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: background-color 0.3s ease, transform 0.2s ease;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.4);
  transform: scale(1.1);
}

.theme-btn:active {
  transform: scale(0.95);
}

/* ===== 主体区域 ===== */
.card-body {
  padding: 24px;
}

.intro {
  margin-bottom: 24px;
}

.intro h2,
.skills h2 {
  font-size: 16px;
  color: #667eea;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.intro p {
  font-size: 14px;
  line-height: 1.6;
  color: #555;
  transition: color 0.3s ease;
}

.skills ul {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skills li {
  background: #f0f2f5;
  color: #667eea;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  transition: background-color 0.3s ease;
}

/* ===== 底部区域 ===== */
.card-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #f0f2f5;
  transition: border-top-color 0.3s ease;
}

.footer-links {
  display: flex;
  gap: 24px;
}

.card-footer a {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
}

.card-footer a:hover {
  text-decoration: underline;
}

/* ===== 实时时钟（新增） ===== */
.clock {
  font-size: 14px;
  color: #999;
  font-variant-numeric: tabular-nums;
  letter-spacing: 2px;
  transition: color 0.3s ease;
}

/* ===== 响应式 ===== */
@media (max-width: 480px) {
  .card-header {
    padding: 30px 16px;
  }

  .card-body {
    padding: 16px;
  }

  .footer-links {
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
}

/* ===== 暗色模式（通过 JS 的 classList 控制） ===== */
/*
 * 与第01章的区别：
 * 第01章用 @media (prefers-color-scheme: dark) 跟随系统
 * 第02章用 .dark-theme 类，由 JS 手动切换
 */
body.dark-theme {
  background-color: #1a1a2e;
  color: #e0e0e0;
}

body.dark-theme .card {
  background: #16213e;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
}

body.dark-theme .intro p {
  color: #b0b0b0;
}

body.dark-theme .skills li {
  background: #1a1a2e;
  color: #8b9cf7;
}

body.dark-theme .card-footer {
  border-top-color: #2a2a4a;
}

body.dark-theme .clock {
  color: #666;
}
```

### Step 4: 创建 script.js

```javascript
/**
 * 个人名片交互脚本
 *
 * 功能：
 * 1. 暗色模式切换
 * 2. 实时时钟
 * 3. 主题偏好记忆（localStorage）
 */

// ============================================================
// 获取 DOM 元素
// ============================================================

// 通过 id 获取按钮和时钟元素
const themeToggleBtn = document.getElementById('theme-toggle');
const clockElement = document.getElementById('clock');

// 用 let 声明会变化的状态
let isDarkMode = false;

// ============================================================
// 暗色模式切换
// ============================================================

function toggleTheme() {
  // 翻转状态
  isDarkMode = !isDarkMode;

  // 切换 body 的 dark-theme 类
  document.body.classList.toggle('dark-theme', isDarkMode);

  // 更新按钮图标
  themeToggleBtn.textContent = isDarkMode ? '☀️' : '🌙';

  // 保存偏好到 localStorage
  localStorage.setItem('dark-mode', isDarkMode ? 'true' : 'false');

  console.log('主题已切换为：', isDarkMode ? '暗色' : '亮色');
}

// 从 localStorage 恢复保存的主题
const loadSavedTheme = () => {
  const savedTheme = localStorage.getItem('dark-mode');

  if (savedTheme !== null) {
    isDarkMode = savedTheme === 'true';
    document.body.classList.toggle('dark-theme', isDarkMode);
    themeToggleBtn.textContent = isDarkMode ? '☀️' : '🌙';
  }
};

// 监听按钮点击事件
themeToggleBtn.addEventListener('click', () => toggleTheme());

// ============================================================
// 实时时钟
// ============================================================

const updateClock = () => {
  const now = new Date();

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  clockElement.textContent = `${hours}:${minutes}:${seconds}`;
};

// 每秒更新一次时钟
setInterval(updateClock, 1000);

// 立即执行一次，不用等 1 秒
updateClock();

// ============================================================
// 初始化
// ============================================================

// 页面加载时恢复主题
loadSavedTheme();

console.log('🎉 交互名片已加载！');
```

### Step 5: 浏览器测试

1. 确保三个文件在同一目录：`index.html`、`style.css`、`script.js`
2. 双击 `index.html` 打开浏览器
3. 测试以下功能：
   - ✅ 右上角有 🌙 按钮
   - ✅ 点击按钮，页面切换为暗色主题
   - ✅ 按钮图标变成 ☀️
   - ✅ 再次点击，切换回亮色主题
   - ✅ 底部显示实时时钟，每秒更新
   - ✅ 刷新页面，主题偏好被记住

**效果预览**：

```
亮色模式：                    暗色模式：
┌──────────────────────┐     ┌──────────────────────┐
│   紫色渐变背景   🌙  │     │   紫色渐变背景   ☀️  │
│       ┌───┐          │     │       ┌───┐          │
│       │ Z │          │  →  │       │ Z │          │
│       └───┘          │     │       └───┘          │
│      张 三           │     │      张 三           │
│   全栈开发工程师      │     │   全栈开发工程师      │
├──────────────────────┤     ├──────────────────────┤
│  关于我              │     │  关于我              │
│  热爱编程的...       │     │  热爱编程的...       │
│                      │     │                      │
│  技能                │     │  技能                │
│  [TypeScript] [React]│     │  [TypeScript] [React]│
├──────────────────────┤     ├──────────────────────┤
│  📧 邮箱  🐙 GitHub │     │  📧 邮箱  🐙 GitHub │
│     14:30:25         │     │     14:30:25         │
└──────────────────────┘     └──────────────────────┘
  白色背景 + 浅灰卡片          深蓝背景 + 深色卡片
```

---

## 10. console 调试技巧

`console` 是你调试 JS 的最好朋友。

### 基本用法

```javascript
// 输出普通信息（最常用）
console.log('Hello');
console.log('变量值：', myVar);

// 输出警告（黄色背景）
console.warn('这是一条警告');

// 输出错误（红色背景）
console.error('这是一条错误');

// 输出表格（适合查看数组/对象）
console.table([{ name: '张三', age: 25 }, { name: '李四', age: 30 }]);

// 输出对象
console.log({ name: '张三', age: 25 });
```

### 如何打开控制台

1. 按 **F12** 打开开发者工具
2. 点击 **Console**（控制台）标签
3. 在这里可以看到 `console.log` 输出的内容
4. 也可以在这里直接输入 JS 代码执行

### 调试技巧

```javascript
// 1. 检查变量值
console.log('isDarkMode:', isDarkMode);

// 2. 检查 DOM 元素是否存在
const btn = document.getElementById('theme-toggle');
console.log('按钮元素：', btn);  // null 说明没找到

// 3. 检查函数是否被调用
function toggleTheme() {
  console.log('toggleTheme 被调用了！');  // 看到这行说明函数执行了
  // ...
}

// 4. 用 debugger 设置断点
function myFunction() {
  debugger;  // 代码执行到这里会暂停，方便查看变量值
  // ...
}
```

---

## 11. 常见错误

### ❌ `getElementById` 返回 `null`

```javascript
// HTML 中还没有这个元素
const btn = document.getElementById('my-btn');
console.log(btn);  // null

// 解决方案 1：用 defer
// <script src="script.js" defer></script>

// 解决方案 2：把 script 放在 </body> 前

// 解决方案 3：id 拼写错误
// HTML: id="myBtn"
// JS:   document.getElementById('my-btn')  ← 不匹配！
```

### ❌ `addEventListener` 拼错

```javascript
// ❌ 拼写错误
button.addEventlistener('click', handler);  // 小写 L
button.addEventListenerl('click', handler);  // 多了个 l

// ✅ 正确
button.addEventListener('click', handler);
```

### ❌ `const` 重新赋值

```javascript
const name = '张三';
name = '李四';  // ❌ TypeError: Assignment to constant variable.

// 解决方案：用 let
let name = '张三';
name = '李四';  // ✅
```

### ❌ CSS 类名不匹配

```javascript
// CSS: .dark-theme { ... }
// JS:  body.classList.add('dark_them')  ← 拼错了！

// 解决方案：仔细检查类名拼写
body.classList.add('dark-theme');
```

### ❌ `setInterval` 忘记清除

```javascript
// 定时器会一直执行，即使元素已经被删除
const timer = setInterval(() => {
  console.log('还在跑...');
}, 1000);

// 如果不需要了，记得清除
clearInterval(timer);
```

### ❌ 忘记 `defer`

```html
<!-- ❌ 可能在 HTML 加载完之前就执行 -->
<script src="script.js"></script>

<!-- ✅ 等 HTML 加载完再执行 -->
<script src="script.js" defer></script>
```

---

## 12. 练习题

### 基础题

**练习 1**：添加"重置"按钮
- 在名片中添加一个"重置主题"按钮
- 点击后强制切换到亮色模式
- 提示：用 `document.getElementById` 获取按钮，用 `addEventListener` 监听点击

**练习 2**：显示访问次数
- 在名片底部显示"你是第 N 次访问"
- 用 `localStorage` 存储访问次数
- 每次打开页面，次数加 1
- 提示：`localStorage.getItem` 返回字符串，用 `parseInt()` 转成数字

### 进阶题

**练习 3**：键盘快捷键切换主题
- 按下 `D` 键切换暗色模式（D = Dark）
- 按下 `L` 键切换亮色模式（L = Light）
- 提示：用 `document.addEventListener('keydown', ...)` 监听键盘事件
- 提示：事件对象的 `event.key` 属性告诉你按下了哪个键

---

## 13. 知识检查清单

学完本章后，你应该能够：

- [ ] 用 `<script src="..." defer>` 正确引入 JS 文件
- [ ] 用 `const` 声明常量，用 `let` 声明变量
- [ ] 说出 5 种基本数据类型：string、number、boolean、null、undefined
- [ ] 用函数声明和箭头函数定义函数
- [ ] 用 `document.getElementById` 和 `document.querySelector` 获取元素
- [ ] 用 `textContent` 修改元素文本
- [ ] 用 `classList.toggle` 切换 CSS 类
- [ ] 用 `addEventListener` 监听 click 事件
- [ ] 用 `setInterval` 创建定时器
- [ ] 用 `localStorage.setItem` 和 `localStorage.getItem` 读写本地存储
- [ ] 用 `console.log` 调试代码
- [ ] 用 F12 打开浏览器开发者工具

如果以上都能做到，恭喜你，第02章的内容你已经掌握了！

---

**下一章**：[第03章 · JS 语法深入](../03-js-advanced/) — 数组方法、对象、ES6+ 语法
