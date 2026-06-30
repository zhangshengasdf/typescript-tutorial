/**
 * 个人名片交互脚本（第02章：JavaScript 入门）
 *
 * 功能：
 * 1. 暗色模式切换 —— 点击按钮切换亮色/暗色主题
 * 2. 实时时钟 —— 每秒更新一次，显示 HH:MM:SS
 * 3. 主题记忆 —— 用 localStorage 保存用户偏好，下次打开自动应用
 *
 * 学习要点：
 * - 变量声明（const / let）
 * - 函数（声明式 / 箭头函数）
 * - DOM 操作（获取元素、修改内容、切换 class）
 * - 事件监听（addEventListener）
 * - 定时器（setInterval）
 * - localStorage（本地存储）
 */

// ============================================================
// 第一部分：变量和 DOM 元素获取
// ============================================================

/*
 * const —— 声明常量，值不能被重新赋值
 * 适合用来存储 DOM 元素引用，因为元素引用不会变
 *
 * document.getElementById('id名') —— 通过 id 获取元素
 * 返回一个 DOM 元素对象，如果找不到返回 null
 */
const themeToggleBtn = document.getElementById('theme-toggle');
const clockElement = document.getElementById('clock');

/*
 * let —— 声明变量，值可以被修改
 * 用来存储会变化的数据
 *
 * 这里用 let 是因为 isDarkMode 的值会在切换时改变
 */
let isDarkMode = false;

// ============================================================
// 第二部分：暗色模式切换
// ============================================================

/**
 * 切换主题（亮色 ↔ 暗色）
 *
 * 函数声明方式：
 *   function 函数名(参数) { 函数体 }
 *
 * 这个函数做了三件事：
 * 1. 翻转 isDarkMode 的值（true ↔ false）
 * 2. 给 body 添加或移除 .dark-theme 类
 * 3. 更新按钮上显示的图标
 * 4. 保存用户的偏好到 localStorage
 */
function toggleTheme() {
  // 第1步：翻转状态
  // ! 是"取反"运算符：!true 变成 false，!false 变成 true
  isDarkMode = !isDarkMode;

  // 第2步：操作 CSS 类
  /*
   * document.body —— 获取 <body> 元素
   * classList —— 元素的类名列表
   * classList.toggle('类名') —— 如果有这个类就移除，没有就添加
   * 返回 true 表示添加了类，false 表示移除了类
   */
  document.body.classList.toggle('dark-theme', isDarkMode);

  /*
   * toggle 的第二个参数：
   *   classList.toggle('dark-theme', true)  → 一定添加 dark-theme
   *   classList.toggle('dark-theme', false) → 一定移除 dark-theme
   * 这样比 if/else 更简洁
   */

  // 第3步：更新按钮图标
  /*
   * 三元运算符：条件 ? 值1 : 值2
   * 如果条件为 true，返回值1；否则返回值2
   *
   * 暗色模式时显示 ☀️（太阳，提示"点击切换到亮色"）
   * 亮色模式时显示 🌙（月亮，提示"点击切换到暗色"）
   */
  themeToggleBtn.textContent = isDarkMode ? '☀️' : '🌙';

  // 第4步：保存偏好到 localStorage
  /*
   * localStorage —— 浏览器本地存储
   * localStorage.setItem('key', 'value') —— 保存数据
   * localStorage.getItem('key') —— 读取数据
   * localStorage.removeItem('key') —— 删除数据
   *
   * 数据以字符串形式存储，所以布尔值要先转成字符串
   */
  localStorage.setItem('dark-mode', isDarkMode ? 'true' : 'false');

  // 在控制台输出日志，方便调试
  console.log('主题已切换为：', isDarkMode ? '暗色' : '亮色');
}

/**
 * 从 localStorage 读取并应用保存的主题偏好
 *
 * 箭头函数方式：
 *   const 函数名 = (参数) => { 函数体 }
 *   const 函数名 = (参数) => 表达式  // 单行可以省略 {} 和 return
 *
 * 什么时候用箭头函数？
 * - 简短的函数、回调函数 → 箭头函数更简洁
 * - 复杂的函数、需要 this 绑定 → 函数声明更清晰
 */
const loadSavedTheme = () => {
  /*
   * localStorage.getItem('dark-mode')
   * 如果之前保存过，返回字符串 'true' 或 'false'
   * 如果没保存过，返回 null
   */
  const savedTheme = localStorage.getItem('dark-mode');

  // null 和 undefined 在 JS 中表示"没有值"
  // !== 严格不等于：类型和值都要不同
  if (savedTheme !== null) {
    // 如果保存过，就恢复之前的主题
    // === 严格等于：类型和值都要相同
    // 'true' === true → false（字符串和布尔值类型不同）
    // 'true' === 'true' → true
    isDarkMode = savedTheme === 'true';

    // 应用主题
    document.body.classList.toggle('dark-theme', isDarkMode);
    themeToggleBtn.textContent = isDarkMode ? '☀️' : '🌙';
    console.log('从 localStorage 恢复主题：', isDarkMode ? '暗色' : '亮色');
  }
};

/*
 * addEventListener —— 事件监听器
 * 当指定事件发生时，执行回调函数
 *
 * 语法：element.addEventListener('事件名', 回调函数)
 *
 * 'click' —— 鼠标点击事件
 * 回调函数 —— 事件发生时被调用的函数
 *
 * 这里用箭头函数作为回调：() => toggleTheme()
 * 也可以简写为：toggleTheme（直接传函数引用）
 * 两种写法效果一样
 */
themeToggleBtn.addEventListener('click', () => toggleTheme());

// ============================================================
// 第三部分：实时时钟
// ============================================================

/**
 * 更新时钟显示
 *
 * 获取当前时间，格式化为 HH:MM:SS，然后显示在页面上
 */
const updateClock = () => {
  // new Date() —— 创建一个表示当前时间的 Date 对象
  const now = new Date();

  /*
   * 获取时、分、秒
   * getHours()   —— 获取小时（0-23）
   * getMinutes() —— 获取分钟（0-59）
   * getSeconds() —— 获取秒数（0-59）
   */
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  /*
   * 格式化为 HH:MM:SS
   *
   * padStart(2, '0') —— 字符串方法
   * 如果字符串长度不足 2，就在前面补 '0'
   *
   * 例如：
   *   '9'.padStart(2, '0')   → '09'
   *   '12'.padStart(2, '0')  → '12'（已经够长，不补）
   *
   * String(数字) —— 把数字转成字符串
   */
  const timeStr =
    String(hours).padStart(2, '0') + ':' +
    String(minutes).padStart(2, '0') + ':' +
    String(seconds).padStart(2, '0');

  /*
   * textContent —— 元素的文本内容
   * 修改 textContent 会替换元素内的所有文字
   *
   * 与 innerHTML 的区别：
   * - textContent：只处理纯文本，不解析 HTML 标签（更安全）
   * - innerHTML：会解析 HTML 标签（有 XSS 风险）
   *
   * 这里只是显示时间，用 textContent 就够了
   */
  clockElement.textContent = timeStr;
};

/*
 * setInterval —— 定时器
 * 每隔指定时间（毫秒）执行一次回调函数
 *
 * 语法：setInterval(回调函数, 间隔毫秒数)
 * 返回一个定时器 ID，可以用 clearInterval(id) 停止
 *
 * 1000 毫秒 = 1 秒
 * 所以这里每秒执行一次 updateClock
 */
const clockTimerId = setInterval(updateClock, 1000);

// 立即执行一次，这样页面加载后不用等 1 秒就能看到时间
updateClock();

/*
 * 如果需要停止定时器，可以这样做：
 *
 *   clearInterval(clockTimerId);
 *
 * 比如用户离开页面时，可以停止时钟节省资源
 * 但在本教程中我们不需要停止它
 */

// ============================================================
// 第四部分：初始化
// ============================================================

/*
 * 页面加载时，先恢复之前保存的主题偏好
 * 这样用户下次打开页面时，主题会自动恢复
 */
loadSavedTheme();

// 在控制台输出欢迎信息
console.log('🎉 交互名片已加载！');
console.log('提示：点击右上角的按钮可以切换主题');

/*
 * ============================================================
 * 知识总结
 * ============================================================
 *
 * 本文件用到的所有 JS 知识点：
 *
 * 1. 变量声明
 *    - const：常量，不可重新赋值（用于 DOM 引用、定时器 ID）
 *    - let：变量，可以重新赋值（用于状态标记）
 *
 * 2. 数据类型
 *    - string 字符串：'hello'、"world"、`模板字符串`
 *    - number 数字：42、3.14
 *    - boolean 布尔值：true、false
 *    - null：表示"没有值"
 *    - undefined：表示"未定义"
 *
 * 3. 函数
 *    - 函数声明：function name() {}
 *    - 箭头函数：const name = () => {}
 *
 * 4. DOM 操作
 *    - getElementById：通过 id 获取元素
 *    - textContent：读写元素的文本内容
 *    - classList.toggle：切换 CSS 类
 *
 * 5. 事件监听
 *    - addEventListener('click', callback)
 *
 * 6. 定时器
 *    - setInterval(callback, ms)：每 ms 毫秒执行一次
 *    - clearInterval(id)：停止定时器
 *
 * 7. 本地存储
 *    - localStorage.setItem：保存数据
 *    - localStorage.getItem：读取数据
 *
 * 8. 字符串方法
 *    - padStart：在字符串前面补字符
 *    - String()：把其他类型转成字符串
 */
