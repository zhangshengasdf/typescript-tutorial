# 第01章 · HTML/CSS 基础（实战：个人名片）

> **目标**：理解网页的基本结构，学会用 HTML 搭骨架、CSS 穿衣服  
> **实战项目**：制作一张漂亮的个人名片页面  
> **前置要求**：无——这是第一章，从零开始

---

## TL;DR

> **30 秒速读**：
> - HTML 是网页的**骨架**——用标签告诉浏览器"这是标题、这是段落、这是图片"
> - CSS 是网页的**皮肤**——告诉浏览器"这个标题要红色、这个段落要居中"
> - **盒模型**是 CSS 的核心——每个元素都是一个盒子，由 content → padding → border → margin 组成
> - **Flexbox** 是最常用的布局方式——让元素整齐排列
>
> **如果只记一件事**：HTML 负责内容结构，CSS 负责外观样式，两者配合才能做出网页。

---

## 1. HTML 是什么？

**HTML**（HyperText Markup Language，超文本标记语言）是网页的骨架。

想象你要写一封信：
- 信的**内容**是文字（"你好"、"再见"）
- 但你需要告诉读者哪里是**标题**、哪里是**正文**、哪里是**签名**

HTML 就是做这件事的——用**标签**给内容"贴标签"。

### 标签的基本结构

```html
<标签名 属性="值">内容</标签名>
```

举个例子：

```html
<p class="intro">你好，世界！</p>
```

- `<p>` 是**开始标签**
- `</p>` 是**结束标签**（注意斜杠 `/`）
- `class="intro"` 是**属性**——给这个标签起个名字，方便 CSS 找到它
- `你好，世界！` 是**内容**

### 自闭合标签

有些标签没有内容，不需要结束标签：

```html
<img src="photo.jpg" alt="照片" />
<br />  <!-- 换行 -->
<input type="text" />
```

> 💡 **类比**：HTML 标签就像乐高积木的连接器——告诉两块积木怎么拼在一起。

---

## 2. 常用 HTML 标签

### 文本标签

```html
<!-- 标题：h1 最大，h6 最小 -->
<h1>一级标题</h1>
<h2>二级标题</h2>
<h3>三级标题</h3>

<!-- 段落 -->
<p>这是一个段落。浏览器会在段落前后自动加空行。</p>

<!-- 行内容器（不会换行） -->
<p>这是一段话，<span class="highlight">这部分会被高亮</span>，继续。</p>

<!-- 块级容器（会换行，用于分组） -->
<div class="card">
  <h2>卡片标题</h2>
  <p>卡片内容</p>
</div>
```

### 链接和图片

```html
<!-- 链接 -->
<a href="https://github.com">GitHub</a>
<a href="about.html">关于我们</a>

<!-- 图片 -->
<img src="avatar.jpg" alt="头像" width="100" />
<!-- alt 是图片加载失败时显示的文字，也用于屏幕阅读器 -->
```

### 列表

```html
<!-- 无序列表（圆点） -->
<ul>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ul>

<!-- 有序列表（数字） -->
<ol>
  <li>第一步：打开编辑器</li>
  <li>第二步：写代码</li>
  <li>第三步：保存文件</li>
</ol>
```

### 语义化标签

HTML5 引入了语义化标签，让代码更有意义：

```html
<header>页面头部（通常放导航和 Logo）</header>
<main>页面主体内容</main>
<footer>页面底部（通常放版权信息）</footer>
<nav>导航栏</nav>
<section>内容分区</section>
<article>独立的内容块（如博客文章）</article>
```

> 💡 **为什么要用语义化标签？** 
> - 让搜索引擎更好地理解你的页面（SEO）
> - 让屏幕阅读器帮助视障用户浏览（无障碍）
> - 让代码更容易阅读和维护

---

## 3. CSS 是什么？

**CSS**（Cascading Style Sheets，层叠样式表）是网页的皮肤。

如果说 HTML 是"这是标题、这是段落"，那 CSS 就是"标题要蓝色、段落要居中"。

### CSS 的基本语法

```css
选择器 {
  属性: 值;
  属性: 值;
}
```

举个例子：

```css
h1 {
  color: blue;          /* 文字颜色 */
  font-size: 32px;      /* 字体大小 */
  text-align: center;   /* 文字居中 */
}
```

### 选择器：怎么找到元素？

```css
/* 标签选择器：选中所有 h1 */
h1 { color: red; }

/* 类选择器：选中 class="card" 的元素（最常用） */
.card { background: white; }

/* ID 选择器：选中 id="main-title" 的元素 */
#main-title { font-size: 40px; }

/* 后代选择器：选中 .card 里面的所有 p */
.card p { color: gray; }

/* 子选择器：选中 .card 的直接子元素 p（不包括孙子） */
.card > p { color: gray; }
```

### 三种写 CSS 的方式

```html
<!-- 1. 行内样式（不推荐，难以维护） -->
<p style="color: red;">红色文字</p>

<!-- 2. 内部样式表（适合单页面） -->
<style>
  p { color: red; }
</style>

<!-- 3. 外部样式表（推荐，可复用） -->
<link rel="stylesheet" href="style.css" />
```

> 💡 **实际开发中**：几乎只用外部样式表。行内样式只在调试时偶尔使用。

---

## 4. 盒模型

**盒模型**是 CSS 最核心的概念——**每个 HTML 元素都是一个矩形盒子**。

这个盒子由 4 层组成，从内到外：

```
┌─────────────────────────────────┐
│            margin（外边距）       │  ← 盒子与其他元素的距离
│  ┌─────────────────────────┐    │
│  │      border（边框）       │    │  ← 盒子的边界
│  │  ┌─────────────────┐    │    │
│  │  │  padding（内边距）│    │    │  ← 内容与边框的距离
│  │  │  ┌───────────┐  │    │    │
│  │  │  │ content    │  │    │    │  ← 实际内容
│  │  │  └───────────┘  │    │    │
│  │  └─────────────────┘    │    │
│  └─────────────────────────┘    │
└─────────────────────────────────┘
```

### 实际例子

```css
.card {
  width: 300px;          /* 内容宽度 */
  padding: 20px;         /* 内边距：内容到边框的距离 */
  border: 1px solid #ccc; /* 边框 */
  margin: 16px;          /* 外边距：边框到其他元素的距离 */
}
```

**实际占用宽度** = width + padding×2 + border×2 + margin×2
= 300 + 40 + 2 + 32 = **374px**

### box-sizing：让计算更简单

默认情况下，`width` 只包含内容区域。加上 `border-box` 后，`width` 包含 content + padding + border：

```css
/* 推荐：全局设置 border-box */
* {
  box-sizing: border-box;
}

.card {
  width: 300px;    /* 现在 300px 包含了 padding 和 border */
  padding: 20px;
  border: 1px solid #ccc;
  /* 实际占用宽度 = 300 + margin×2 = 332px */
}
```

> 💡 **经验法则**：几乎所有的 CSS 项目都会在开头加上 `box-sizing: border-box`。

---

## 5. Flexbox 布局

**Flexbox**（弹性盒子）是 CSS 最常用的布局方式——让元素在一行或一列中整齐排列。

### 开启 Flexbox

```css
.container {
  display: flex;
}
```

加了 `display: flex` 后，容器里的子元素就会按行排列。

### 主轴方向

```css
/* 水平排列（默认） */
.container {
  display: flex;
  flex-direction: row;
}

/* 垂直排列 */
.container {
  display: flex;
  flex-direction: column;
}
```

### 主轴对齐（justify-content）

控制子元素在**主轴**方向上的对齐方式：

```css
.container {
  display: flex;
  justify-content: flex-start;    /* 靠左（默认） */
  justify-content: center;        /* 居中 */
  justify-content: flex-end;      /* 靠右 */
  justify-content: space-between; /* 两端对齐，中间均匀分布 */
  justify-content: space-around;  /* 每个元素两侧间距相等 */
}
```

### 交叉轴对齐（align-items）

控制子元素在**交叉轴**方向上的对齐方式：

```css
.container {
  display: flex;
  align-items: stretch;     /* 拉伸填满（默认） */
  align-items: center;      /* 居中 */
  align-items: flex-start;  /* 靠上 */
  align-items: flex-end;    /* 靠下 */
}
```

### 最常用的组合：水平垂直居中

```css
.container {
  display: flex;
  justify-content: center;  /* 水平居中 */
  align-items: center;      /* 垂直居中 */
  min-height: 100vh;        /* 撑满整个视口高度 */
}
```

> 💡 **记住**：`justify-content` 管主轴，`align-items` 管交叉轴。两个都设为 `center` 就是居中。

---

## 6. 实战：制作个人名片

现在，让我们把学到的知识用起来，制作一张漂亮的个人名片。

### Step 1: 创建 index.html

在你的工作目录下创建 `index.html` 文件，复制以下代码：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>个人名片</title>
  <!-- 引入外部样式表 -->
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <!-- 整个名片卡片 -->
  <div class="card">
    <!-- 头部：头像 + 基本信息 -->
    <header class="card-header">
      <!-- 头像占位（用 CSS 画一个圆形） -->
      <div class="avatar">Z</div>
      <h1 class="name">张三</h1>
      <p class="title">全栈开发工程师</p>
    </header>

    <!-- 主体：简介 + 技能 -->
    <main class="card-body">
      <!-- 简介 -->
      <section class="intro">
        <h2>关于我</h2>
        <p>
          热爱编程的全栈开发者，专注于 TypeScript 和 React。
          喜欢用简洁的代码解决复杂的问题，正在探索 AI 与 Web 开发的结合。
        </p>
      </section>

      <!-- 技能列表 -->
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

    <!-- 底部：联系方式 -->
    <footer class="card-footer">
      <a href="mailto:zhangsan@example.com">📧 zhangsan@example.com</a>
      <a href="https://github.com/zhangsan" target="_blank">🐙 GitHub</a>
    </footer>
  </div>
</body>
</html>
```

**代码解读**：
- `<!DOCTYPE html>` 告诉浏览器"这是 HTML5 文档"
- `<html lang="zh-CN">` 声明语言为简体中文
- `<meta charset="UTF-8" />` 设置字符编码，防止中文乱码
- `<meta name="viewport" ...>` 让页面在手机上也能正常显示
- `<link rel="stylesheet" href="style.css" />` 引入 CSS 文件

### Step 2: 创建 style.css

在同一目录下创建 `style.css` 文件：

```css
/* ===== 重置默认样式 ===== */
/* 不同浏览器对 margin/padding 的默认值不同，先统一归零 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* ===== 页面整体布局 ===== */
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif; /* 使用系统字体，加载快 */
  background-color: #f0f2f5;            /* 浅灰色背景 */
  display: flex;                         /* Flexbox 布局 */
  justify-content: center;              /* 水平居中 */
  align-items: center;                  /* 垂直居中 */
  min-height: 100vh;                    /* 撑满整个屏幕 */
  padding: 20px;                        /* 手机端留边距 */
}

/* ===== 名片卡片 ===== */
.card {
  background: white;
  border-radius: 16px;                  /* 圆角 */
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1); /* 阴影 */
  max-width: 400px;                     /* 最大宽度 */
  width: 100%;                          /* 响应式：撑满容器 */
  overflow: hidden;                     /* 让圆角生效 */
}

/* ===== 头部区域 ===== */
.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); /* 渐变背景 */
  color: white;
  text-align: center;
  padding: 40px 20px;
}

/* 头像 */
.avatar {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);  /* 半透明白色 */
  border: 3px solid white;
  border-radius: 50%;                     /* 圆形 */
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 32px;
  font-weight: bold;
  margin: 0 auto 16px;                   /* 居中 + 底部间距 */
}

.name {
  font-size: 24px;
  margin-bottom: 4px;
}

.title {
  font-size: 14px;
  opacity: 0.9;                           /* 略微透明 */
}

/* ===== 主体区域 ===== */
.card-body {
  padding: 24px;
}

/* 简介区域 */
.intro {
  margin-bottom: 24px;
}

.intro h2,
.skills h2 {
  font-size: 16px;
  color: #667eea;                         /* 与头部渐变色呼应 */
  margin-bottom: 8px;
  text-transform: uppercase;              /* 字母大写 */
  letter-spacing: 1px;                    /* 字间距 */
}

.intro p {
  font-size: 14px;
  line-height: 1.6;                       /* 行高，让文字更易读 */
  color: #555;
}

/* 技能列表 */
.skills ul {
  list-style: none;                       /* 去掉默认的圆点 */
  display: flex;
  flex-wrap: wrap;                        /* 允许换行 */
  gap: 8px;                               /* 标签之间的间距 */
}

.skills li {
  background: #f0f2f5;
  color: #667eea;
  padding: 6px 12px;
  border-radius: 20px;                    /* 药丸形状 */
  font-size: 13px;
}

/* ===== 底部区域 ===== */
.card-footer {
  display: flex;
  justify-content: center;               /* 链接居中 */
  gap: 24px;                              /* 链接之间的间距 */
  padding: 20px 24px;
  border-top: 1px solid #f0f2f5;         /* 顶部细线分隔 */
}

.card-footer a {
  color: #667eea;
  text-decoration: none;                  /* 去掉下划线 */
  font-size: 14px;
}

.card-footer a:hover {
  text-decoration: underline;             /* 鼠标悬停时显示下划线 */
}

/* ===== 响应式：手机适配 ===== */
@media (max-width: 480px) {
  .card-header {
    padding: 30px 16px;
  }

  .card-body {
    padding: 16px;
  }

  .card-footer {
    flex-direction: column;               /* 手机上链接垂直排列 */
    align-items: center;
    gap: 12px;
  }
}

/* ===== 暗色模式 ===== */
@media (prefers-color-scheme: dark) {
  body {
    background-color: #1a1a2e;            /* 深色背景 */
  }

  .card {
    background: #16213e;
  }

  .intro p {
    color: #b0b0b0;
  }

  .skills li {
    background: #1a1a2e;
  }

  .card-footer {
    border-top-color: #2a2a4a;
  }
}
```

### Step 3: 浏览器打开查看效果

1. 确保 `index.html` 和 `style.css` 在同一目录下
2. 双击 `index.html`，浏览器会自动打开
3. 你应该看到：
   - 一张居中的白色卡片
   - 紫色渐变的头部，带圆形头像
   - 简介和技能标签
   - 底部的联系方式
4. 试试缩小浏览器窗口——卡片会自动适应手机宽度
5. 如果你的系统开了暗色模式——卡片会自动切换为深色主题

**效果预览**（大致效果）：

```
┌──────────────────────────────┐
│         紫色渐变背景          │
│            ┌───┐             │
│            │ Z │  ← 头像     │
│            └───┘             │
│           张 三              │
│        全栈开发工程师         │
├──────────────────────────────┤
│  关于我                      │
│  热爱编程的全栈开发者...      │
│                              │
│  技能                        │
│  [TypeScript] [React]        │
│  [Node.js] [PostgreSQL]      │
│  [Docker]                    │
├──────────────────────────────┤
│  📧 邮箱    🐙 GitHub       │
└──────────────────────────────┘
```

---

## 7. 常见错误

### ❌ 标签没闭合

```html
<!-- 错误：p 标签没有闭合 -->
<p>这是一段话

<!-- 正确 -->
<p>这是一段话</p>
```

**症状**：页面布局混乱，后面的元素"消失"或错位。

### ❌ CSS 选择器拼错

```css
/* 错误：class 名拼错 */
.cardtitl { color: red; }  /* 少了个 e */

/* 正确 */
.cardtitle { color: red; }
```

**症状**：样式不生效。用浏览器开发者工具（F12）检查元素，看类名是否匹配。

### ❌ 忘记 box-sizing

```css
/* 错误：没有设置 box-sizing */
.card {
  width: 300px;
  padding: 20px;
  /* 实际宽度 = 300 + 40 = 340px，可能溢出父容器 */
}

/* 正确 */
* {
  box-sizing: border-box;
}
.card {
  width: 300px;
  padding: 20px;
  /* 实际宽度 = 300px，padding 包含在内 */
}
```

### ❌ 忘记引号

```html
<!-- 错误：属性值没有引号 -->
<a href=https://github.com>GitHub</a>

<!-- 正确 -->
<a href="https://github.com">GitHub</a>
```

### ❌ 文件路径错误

```html
<!-- 错误：文件名拼错 -->
<link rel="stylesheet" href="stlye.css" />

<!-- 正确 -->
<link rel="stylesheet" href="style.css" />
```

**症状**：样式完全不生效。检查文件名是否拼写正确，是否在同一目录。

---

## 8. 练习题

### 基础题

**练习 1**：修改名片内容
- 把姓名改成你自己的名字
- 修改职业描述
- 更新技能列表（至少 3 项）
- 修改联系方式

**练习 2**：改变配色
- 把头部渐变色改成你喜欢的颜色（提示：搜索"CSS gradient generator"）
- 修改技能标签的颜色

### 进阶题

**练习 3**：添加新模块
在名片中添加一个"项目经历"模块：
- 使用 `<section>` 标签
- 包含 2-3 个项目，每个项目有名称和简短描述
- 用 CSS 让项目列表美观

提示：可以复用 `.skills` 的样式，或者自己设计新样式。

---

## 9. 知识检查清单

学完本章后，你应该能够：

- [ ] 解释 HTML 和 CSS 各自的作用
- [ ] 写出基本的 HTML 文档结构（DOCTYPE、html、head、body）
- [ ] 使用常用标签：h1-h6、p、div、span、a、img、ul、li
- [ ] 使用语义化标签：header、main、footer、section
- [ ] 写 CSS 选择器：标签、类（.class）、ID（#id）
- [ ] 解释盒模型的 4 层：content、padding、border、margin
- [ ] 使用 `box-sizing: border-box` 简化计算
- [ ] 用 Flexbox 实现水平垂直居中
- [ ] 用 `flex-wrap` 和 `gap` 做简单的标签布局
- [ ] 用 `@media` 查询实现基本的响应式设计
- [ ] 用 `@media (prefers-color-scheme: dark)` 实现暗色模式

如果以上都能做到，恭喜你，第01章的内容你已经掌握了！

---

**下一章**：[第02章 · JavaScript 入门](../02-js-basics/) — 让你的名片"活"起来
