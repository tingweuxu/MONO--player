const badge = document.getElementById("badge");
const desc = document.getElementById("desc");
const sendBtn = document.getElementById("sendBtn");
const copyBtn = document.getElementById("copyBtn");
const openBtn = document.getElementById("openBtn");
const statusEl = document.getElementById("status");

let cachedHeaders = "";

chrome.storage.local.get(["ytm_headers", "updated_at"], (data) => {
  if (data.ytm_headers) {
    cachedHeaders = data.ytm_headers;
    badge.textContent = "已就緒";
    badge.classList.add("ready");
    const timeStr = new Date(data.updated_at).toLocaleTimeString();
    desc.textContent = `已自動擷取最新登入標頭（${timeStr}），可直接傳送或複製。`;
    sendBtn.disabled = false;
    copyBtn.disabled = false;
  }
});

copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(cachedHeaders);
  statusEl.textContent = "已複製到剪貼簿，可直接貼入設定視窗";
});

sendBtn.addEventListener("click", async () => {
  statusEl.textContent = "正在傳送至本機播放器...";
  try {
    // 常見端點為 /api/auth/login 或 /api/login，依後端實際路由自動嘗試
    const endpoints = [
      "http://127.0.0.1:8000/api/auth/login",
      "http://127.0.0.1:8000/api/login"
    ];
    let success = false;
    for (const url of endpoints) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headers: cachedHeaders, raw_headers: cachedHeaders })
      });
      if (res.ok) {
        success = true;
        break;
      }
    }
    statusEl.textContent = success
      ? "同步成功！請重新整理桌面播放器"
      : "傳送失敗，請改用下方「複製」按鈕手動貼上";
  } catch (err) {
    statusEl.textContent = "連不到本機播放器（請先啟動 Mono Music）";
  }
});

openBtn.addEventListener("click", () => {
  chrome.tabs.create({ url: "https://music.youtube.com" });
});