const ENABLED_KEY = "clickup_zh_tw_enabled";

// ===== Tabs =====
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "dict") renderDict();
  });
});

// ===== Toggle =====
const toggle = document.getElementById("toggle");
const status = document.getElementById("status");

function renderToggle(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? "啟用中" : "已停用";
  status.style.color = enabled ? "#059669" : "#9ca3af";
}

chrome.storage.local.get([ENABLED_KEY], (r) => {
  renderToggle(r[ENABLED_KEY] !== false);
});

toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  chrome.storage.local.set({ [ENABLED_KEY]: enabled }, () => {
    renderToggle(enabled);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (tab && /clickup\.com/.test(tab.url || "")) chrome.tabs.reload(tab.id);
    });
  });
});

// ===== My Dictionary =====
const dictList = document.getElementById("dict-list");
const dictCount = document.getElementById("dict-count");
const dictSearch = document.getElementById("dict-search");
const dictClear = document.getElementById("dict-clear");

let currentDict = {};

function getDict(cb) {
  chrome.runtime.sendMessage({ type: "GET_USER_DICT" }, (dict) => {
    currentDict = dict || {};
    cb(currentDict);
  });
}

function renderDict() {
  getDict((dict) => {
    const entries = Object.entries(dict);
    dictCount.textContent = String(entries.length);

    const q = (dictSearch.value || "").trim().toLowerCase();
    const filtered = q
      ? entries.filter(([k, v]) =>
          k.toLowerCase().includes(q) || v.toLowerCase().includes(q))
      : entries;

    if (filtered.length === 0) {
      dictList.innerHTML = `<p class="empty">${q ? "找不到符合的項目" : "尚未新增任何翻譯"}</p>`;
      return;
    }

    dictList.innerHTML = "";
    filtered
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([k, v]) => {
        const row = document.createElement("div");
        row.className = "dict-entry";
        const pair = document.createElement("div");
        pair.className = "pair";
        const en = document.createElement("div");
        en.className = "en";
        en.textContent = k;
        en.title = k;
        const zh = document.createElement("div");
        zh.className = "zh";
        zh.textContent = v;
        zh.title = v;
        pair.appendChild(en);
        pair.appendChild(zh);

        const del = document.createElement("button");
        del.className = "del";
        del.textContent = "刪除";
        del.addEventListener("click", () => {
          chrome.runtime.sendMessage(
            { type: "DELETE_USER_DICT_ENTRY", key: k },
            () => renderDict()
          );
        });

        row.appendChild(pair);
        row.appendChild(del);
        dictList.appendChild(row);
      });
  });
}

dictSearch.addEventListener("input", renderDict);

dictClear.addEventListener("click", () => {
  if (!confirm("確定要清除所有自訂翻譯嗎？此動作無法復原。")) return;
  chrome.runtime.sendMessage({ type: "CLEAR_USER_DICT" }, () => renderDict());
});

// 初始載入計數
getDict(() => {
  dictCount.textContent = String(Object.keys(currentDict).length);
});
