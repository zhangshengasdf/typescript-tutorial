// ========== script.js — 天气查询应用 ==========

// --- DOM 元素 ---
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");
const weatherResult = document.getElementById("weatherResult");
const historySection = document.getElementById("history");
const historyList = document.getElementById("historyList");

// --- 天气图标映射（wttr.in 的描述 → emoji）---
const weatherIcons = {
  Sunny: "☀️",
  Clear: "🌙",
  "Partly cloudy": "⛅",
  Cloudy: "☁️",
  Overcast: "☁️",
  Mist: "🌫️",
  Fog: "🌫️",
  "Light rain": "🌦️",
  "Moderate rain": "🌧️",
  "Heavy rain": "🌊",
  "Light drizzle": "🌦️",
  "Patchy rain possible": "🌦️",
  "Patchy rain nearby": "🌦️",
  "Light snow": "🌨️",
  Snow: "❄️",
  "Heavy snow": "❄️",
  Thunderstorm: "⛈️",
  "Light rain shower": "🌦️",
  "Moderate or heavy rain shower": "🌧️",
};

// 默认图标
const defaultIcon = "🌤️";

// --- 搜索历史（存在内存中，刷新清空）---
let searchHistory = [];

// --- 核心：查询天气（async/await）---
async function queryWeather(city) {
  // 1. 验证输入
  if (!city.trim()) {
    throw new Error("请输入城市名");
  }

  // 2. 构建请求 URL（encodeURIComponent 处理中文城市名）
  const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;

  // 3. 发起 fetch 请求
  const response = await fetch(url);

  // 4. 检查 HTTP 状态（fetch 只在网络错误时 reject，HTTP 错误需要手动检查）
  if (!response.ok) {
    throw new Error(`请求失败 (${response.status})，请检查城市名是否正确`);
  }

  // 5. 解析 JSON
  const data = await response.json();

  // 6. 验证数据结构
  if (!data.current_condition || data.current_condition.length === 0) {
    throw new Error("未找到该城市的天气数据");
  }

  return data;
}

// --- 渲染天气信息到页面 ---
function renderWeather(data) {
  const current = data.current_condition[0];
  const area = data.nearest_area[0];

  // 城市名
  const areaName = area.areaName[0].value;
  const country = area.country[0].value;
  document.getElementById("cityName").textContent = `${areaName}, ${country}`;

  // 更新时间
  const now = new Date().toLocaleString("zh-CN");
  document.getElementById("updateTime").textContent = now;

  // 温度（大字显示）
  const temp = parseInt(current.temp_C, 10);
  document.getElementById("temperature").textContent = temp;

  // 天气描述 + 图标
  const desc = current.weatherDesc[0].value;
  document.getElementById("weatherDesc").textContent = desc;
  document.getElementById("weatherIcon").textContent =
    weatherIcons[desc] || defaultIcon;

  // 根据温度改变卡片背景色
  const card = weatherResult;
  if (temp < 0) {
    card.style.background = "linear-gradient(135deg, #74b9ff, #0984e3)"; // 冷
  } else if (temp < 15) {
    card.style.background = "linear-gradient(135deg, #a29bfe, #6c5ce7)"; // 凉
  } else if (temp < 25) {
    card.style.background = "linear-gradient(135deg, #55efc4, #00b894)"; // 舒适
  } else {
    card.style.background = "linear-gradient(135deg, #fdcb6e, #e17055)"; // 热
  }

  // 详细信息
  document.getElementById("humidity").textContent = `${current.humidity}%`;
  document.getElementById("windSpeed").textContent =
    `${current.windspeedKmph} km/h`;
  document.getElementById("feelsLike").textContent =
    `${current.FeelsLikeC}°C`;
  document.getElementById("visibility").textContent =
    `${current.visibility} km`;

  // 显示结果卡片
  weatherResult.classList.remove("hidden");
}

// --- 显示/隐藏状态 ---
function showLoading(show) {
  loading.classList.toggle("hidden", !show);
  searchBtn.disabled = show;
  // loading 时禁用输入框
  cityInput.disabled = show;
}

function showError(message) {
  if (message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove("hidden");
  } else {
    errorDiv.textContent = "";
    errorDiv.classList.add("hidden");
  }
}

function hideResult() {
  weatherResult.classList.add("hidden");
}

// --- 更新搜索历史 ---
function updateHistory(city) {
  // 去重：如果已存在，移到最前面
  searchHistory = searchHistory.filter((c) => c !== city);
  searchHistory.unshift(city);

  // 最多保留 8 个
  if (searchHistory.length > 8) {
    searchHistory.pop();
  }

  renderHistory();
}

function renderHistory() {
  if (searchHistory.length === 0) {
    historySection.classList.add("hidden");
    return;
  }

  historySection.classList.remove("hidden");
  historyList.innerHTML = "";

  searchHistory.forEach((city) => {
    const tag = document.createElement("button");
    tag.className = "history-tag";
    tag.textContent = city;
    tag.addEventListener("click", () => {
      cityInput.value = city;
      handleSearch();
    });
    historyList.appendChild(tag);
  });
}

// --- 主流程：搜索 ---
async function handleSearch() {
  const city = cityInput.value.trim();

  // 重置状态
  showError(null);
  hideResult();
  showLoading(true);

  try {
    // 调用 API（await 等待 Promise 完成）
    const data = await queryWeather(city);

    // 渲染结果
    renderWeather(data);

    // 更新搜索历史
    updateHistory(city);
  } catch (err) {
    // 区分错误类型，给用户友好提示
    if (err instanceof TypeError) {
      // fetch 在网络不通时抛出 TypeError
      showError("网络连接失败，请检查网络后重试");
    } else {
      showError(err.message);
    }
  } finally {
    // 无论成功失败，都隐藏 loading
    showLoading(false);
  }
}

// --- 事件绑定 ---
searchBtn.addEventListener("click", handleSearch);

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleSearch();
  }
});

// 自动聚焦输入框
cityInput.focus();
