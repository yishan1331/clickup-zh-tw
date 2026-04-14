// Background service worker
// 功能：註冊右鍵選單，使用者選取文字 → 加入字典

const MENU_ID = "clickup_zh_tw_add_translation";
const USER_DICT_KEY = "clickup_zh_tw_user_dict";

function registerMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: '加入 ClickUp 中文翻譯："%s"',
      contexts: ["selection"],
      documentUrlPatterns: [
        "https://app.clickup.com/*",
        "https://*.clickup.com/*"
      ]
    });
  });
}

chrome.runtime.onInstalled.addListener(registerMenu);
chrome.runtime.onStartup.addListener(registerMenu);

// ===== 試著發訊息給 content script；失敗則直接注入 modal =====
async function openModalInTab(tabId, text) {
  // 1) 先嘗試發訊息（content script 已載入的話最快）
  try {
    const resp = await chrome.tabs.sendMessage(tabId, {
      type: "SHOW_ADD_TRANSLATION_MODAL",
      text
    });
    if (resp?.ok) return;
  } catch (_) {
    // content script 不在，進 fallback
  }

  // 2) Fallback：直接 executeScript 注入 modal（免重整分頁）
  try {
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: false },
      func: injectedModal,
      args: [text]
    });
  } catch (e) {
    console.error("[ClickUp zh-TW] executeScript failed:", e);
  }
}

// 這個函式會被序列化後注入到頁面執行（不能引用外部變數 / 模組）
function injectedModal(originalText) {
  const USER_DICT_KEY = "clickup_zh_tw_user_dict";

  document.getElementById("zhtw-modal-root")?.remove();

  const root = document.createElement("div");
  root.id = "zhtw-modal-root";
  root.innerHTML = `
    <style>
      #zhtw-modal-root {
        position: fixed; inset: 0; z-index: 2147483647;
        background: rgba(0,0,0,0.5);
        display: flex; align-items: center; justify-content: center;
        font-family: -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif;
      }
      #zhtw-modal {
        background: #fff; color: #1f2937;
        width: 420px; max-width: 90vw;
        border-radius: 10px; padding: 20px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      }
      #zhtw-modal h2 { font-size: 15px; font-weight: 600; margin: 0 0 12px; }
      #zhtw-modal .src {
        background: #f3f4f6; padding: 10px; border-radius: 6px;
        font-size: 13px; margin-bottom: 12px;
        max-height: 80px; overflow: auto; word-break: break-word;
      }
      #zhtw-modal label { font-size: 12px; color: #6b7280; display: block; margin-bottom: 4px; }
      #zhtw-modal input {
        width: 100%; padding: 8px 10px;
        border: 1px solid #d1d5db; border-radius: 6px;
        font-size: 14px; font-family: inherit; box-sizing: border-box;
      }
      #zhtw-modal input:focus { outline: none; border-color: #7b68ee; }
      #zhtw-modal .actions {
        display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px;
      }
      #zhtw-modal button {
        padding: 8px 14px; border-radius: 6px;
        font-size: 13px; cursor: pointer; font-family: inherit;
        border: 1px solid transparent;
      }
      #zhtw-modal .btn-cancel {
        background: #f3f4f6; color: #374151; border-color: #e5e7eb;
      }
      #zhtw-modal .btn-ok { background: #7b68ee; color: #fff; }
      #zhtw-modal .btn-ok:disabled { background: #c7c2f0; cursor: not-allowed; }
      #zhtw-modal .note { font-size: 11px; color: #9ca3af; margin-top: 10px; }
    </style>
    <div id="zhtw-modal" role="dialog" aria-modal="true">
      <h2>加入中文翻譯</h2>
      <label>原文</label>
      <div class="src" id="zhtw-src"></div>
      <label for="zhtw-input">中文翻譯</label>
      <input id="zhtw-input" type="text" autocomplete="off" />
      <div class="actions">
        <button class="btn-cancel" id="zhtw-cancel">取消</button>
        <button class="btn-ok" id="zhtw-ok">儲存</button>
      </div>
      <p class="note">提示：若翻譯未立即套用，請重新整理此分頁。</p>
    </div>
  `;
  document.body.appendChild(root);
  root.querySelector("#zhtw-src").textContent = originalText;

  const input = root.querySelector("#zhtw-input");
  const okBtn = root.querySelector("#zhtw-ok");
  const cancelBtn = root.querySelector("#zhtw-cancel");
  input.focus();

  const close = () => root.remove();
  cancelBtn.addEventListener("click", close);
  root.addEventListener("click", (e) => { if (e.target === root) close(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    if (e.key === "Enter") okBtn.click();
  });

  okBtn.addEventListener("click", () => {
    const val = input.value.trim();
    if (!val) return;
    chrome.storage.local.get([USER_DICT_KEY], (r) => {
      const dict = r[USER_DICT_KEY] || {};
      dict[originalText] = val;
      chrome.storage.local.set({ [USER_DICT_KEY]: dict }, () => close());
    });
  });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;
  const selected = (info.selectionText || "").trim();
  if (!selected) return;
  // 用 catch 包住確保不會有 unhandled rejection 冒出來
  openModalInTab(tab.id, selected).catch((e) => {
    console.error("[ClickUp zh-TW] openModalInTab error:", e);
  });
});

// 來自 popup 或 content script 的字典操作
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_USER_DICT") {
    chrome.storage.local.get([USER_DICT_KEY], (r) => sendResponse(r[USER_DICT_KEY] || {}));
    return true;
  }
  if (msg.type === "SET_USER_DICT_ENTRY") {
    chrome.storage.local.get([USER_DICT_KEY], (r) => {
      const dict = r[USER_DICT_KEY] || {};
      dict[msg.key] = msg.value;
      chrome.storage.local.set({ [USER_DICT_KEY]: dict }, () => sendResponse({ ok: true }));
    });
    return true;
  }
  if (msg.type === "DELETE_USER_DICT_ENTRY") {
    chrome.storage.local.get([USER_DICT_KEY], (r) => {
      const dict = r[USER_DICT_KEY] || {};
      delete dict[msg.key];
      chrome.storage.local.set({ [USER_DICT_KEY]: dict }, () => sendResponse({ ok: true }));
    });
    return true;
  }
  if (msg.type === "CLEAR_USER_DICT") {
    chrome.storage.local.set({ [USER_DICT_KEY]: {} }, () => sendResponse({ ok: true }));
    return true;
  }
});
