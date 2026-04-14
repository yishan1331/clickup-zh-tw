const STORAGE_KEY = "clickup_zh_tw_enabled";
const toggle = document.getElementById("toggle");
const status = document.getElementById("status");
const reportBtn = document.getElementById("report");

function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? "啟用中" : "已停用";
  status.style.color = enabled ? "#059669" : "#9ca3af";
}

chrome.storage.local.get([STORAGE_KEY], (result) => {
  const enabled = result[STORAGE_KEY] !== false;
  render(enabled);
});

toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  chrome.storage.local.set({ [STORAGE_KEY]: enabled }, () => {
    render(enabled);
    // 主動重整目前的 ClickUp 分頁以立即套用
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab) return;
      if (tab.url && /clickup\.com/.test(tab.url)) {
        chrome.tabs.reload(tab.id);
      }
    });
  });
});

reportBtn.addEventListener("click", () => {
  chrome.tabs.create({
    url: "https://github.com/" // 之後改為實際 repo
  });
});
