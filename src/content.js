(() => {
  const BUILTIN_DICT = window.__CLICKUP_ZH_TW_DICT__ || {};
  const PATTERNS = window.__CLICKUP_ZH_TW_PATTERNS__ || [];
  const ENABLED_KEY = "clickup_zh_tw_enabled";
  const USER_DICT_KEY = "clickup_zh_tw_user_dict";
  const ATTR_TRANSLATED = "data-zhtw-translated";
  const SKIP_TAGS = new Set([
    "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE",
    "TEXTAREA", "INPUT", "SVG", "CANVAS"
  ]);
  const ATTRS_TO_TRANSLATE = ["placeholder", "title", "aria-label", "alt"];

  let enabled = true;
  let userDict = {};          // 使用者字典（優先於內建）
  let observer = null;

  // ===== 翻譯查找（使用者字典 → 內建字典 → patterns）=====
  function lookup(rawText) {
    if (!rawText) return null;
    const trimmed = rawText.trim();
    if (!trimmed) return null;

    let out = null;
    if (Object.prototype.hasOwnProperty.call(userDict, trimmed)) {
      out = userDict[trimmed];
    } else if (Object.prototype.hasOwnProperty.call(BUILTIN_DICT, trimmed)) {
      out = BUILTIN_DICT[trimmed];
    } else {
      for (const p of PATTERNS) {
        const m = trimmed.match(p.re);
        if (m) {
          // 遞迴翻譯每個捕獲組：先嘗試 lookup(捕獲值)，失敗才用原字串。
          // 這讓例如「Refreshed: 5 minutes ago」的「5 minutes ago」也會被翻譯。
          out = p.out.replace(/\$(\d+)/g, (_, i) => {
            const group = m[Number(i)];
            if (group == null) return "";
            const nested = lookup(group);
            if (nested == null) return group;
            // lookup 會保留前後空白；這裡要乾淨的結果
            return nested.trim();
          });
          break;
        }
      }
    }

    if (out == null) return null;
    const leading = rawText.match(/^\s*/)[0];
    const trailing = rawText.match(/\s*$/)[0];
    return leading + out + trailing;
  }

  // ===== 翻譯單一文字節點 =====
  function translateTextNode(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    const parent = node.parentNode;
    if (!parent) return;
    if (SKIP_TAGS.has(parent.tagName)) return;
    if (parent.isContentEditable) return;

    const translated = lookup(node.nodeValue);
    if (translated && translated !== node.nodeValue) {
      if (!parent.hasAttribute(ATTR_TRANSLATED)) {
        parent.setAttribute(ATTR_TRANSLATED, "1");
      }
      node.nodeValue = translated;
    }
  }

  function translateAttributes(el) {
    if (!el || !el.getAttribute) return;
    for (const attr of ATTRS_TO_TRANSLATE) {
      const val = el.getAttribute(attr);
      if (!val) continue;
      const translated = lookup(val);
      if (translated && translated !== val) {
        el.setAttribute(attr, translated);
      }
    }
  }

  function translateSubtree(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      translateTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (SKIP_TAGS.has(root.tagName)) return;

    translateAttributes(root);

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      {
        acceptNode(n) {
          if (n.nodeType === Node.ELEMENT_NODE) {
            if (SKIP_TAGS.has(n.tagName)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) {
        translateTextNode(node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        translateAttributes(node);
      }
    }
  }

  // ===== 觀察器 =====
  function startObserver() {
    if (observer) return;
    observer = new MutationObserver((mutations) => {
      if (!enabled) return;
      for (const m of mutations) {
        if (m.type === "childList") {
          m.addedNodes.forEach((n) => translateSubtree(n));
        } else if (m.type === "characterData") {
          translateTextNode(m.target);
        } else if (m.type === "attributes") {
          translateAttributes(m.target);
        }
      }
    });
    observer.observe(document.documentElement || document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS_TO_TRANSLATE
    });
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  // ===== 使用者新增翻譯後，重新掃一次全頁 =====
  function rescan() {
    if (!enabled) return;
    translateSubtree(document.documentElement);
  }

  // ===== 「加入翻譯」輸入 Modal =====
  function showAddTranslationModal(originalText) {
    // 移除舊的 modal（避免重疊）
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
        #zhtw-modal h2 {
          font-size: 15px; font-weight: 600; margin: 0 0 12px;
        }
        #zhtw-modal .src {
          background: #f3f4f6; padding: 10px; border-radius: 6px;
          font-size: 13px; margin-bottom: 12px;
          max-height: 80px; overflow: auto; word-break: break-word;
        }
        #zhtw-modal label {
          font-size: 12px; color: #6b7280; display: block; margin-bottom: 4px;
        }
        #zhtw-modal input {
          width: 100%; padding: 8px 10px;
          border: 1px solid #d1d5db; border-radius: 6px;
          font-size: 14px; font-family: inherit;
          box-sizing: border-box;
        }
        #zhtw-modal input:focus {
          outline: none; border-color: #7b68ee;
        }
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
        #zhtw-modal .btn-ok {
          background: #7b68ee; color: #fff;
        }
        #zhtw-modal .btn-ok:disabled {
          background: #c7c2f0; cursor: not-allowed;
        }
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
      </div>
    `;
    document.body.appendChild(root);

    // 用 textContent 防 XSS
    root.querySelector("#zhtw-src").textContent = originalText;

    const input = root.querySelector("#zhtw-input");
    const okBtn = root.querySelector("#zhtw-ok");
    const cancelBtn = root.querySelector("#zhtw-cancel");
    input.focus();

    // 若已存在（使用者或內建字典）則預填
    const existing = userDict[originalText] || BUILTIN_DICT[originalText] || "";
    input.value = existing;

    const close = () => root.remove();
    cancelBtn.addEventListener("click", close);
    root.addEventListener("click", (e) => {
      if (e.target === root) close();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Enter") okBtn.click();
    });

    okBtn.addEventListener("click", () => {
      const val = input.value.trim();
      if (!val) return;
      chrome.runtime.sendMessage(
        { type: "SET_USER_DICT_ENTRY", key: originalText, value: val },
        () => {
          userDict[originalText] = val;
          close();
          rescan();
        }
      );
    });
  }

  // ===== 初始化 =====
  function init() {
    if (!enabled) return;
    translateSubtree(document.documentElement);
    startObserver();
  }

  // 載入設定與使用者字典
  if (chrome?.storage?.local) {
    chrome.storage.local.get([ENABLED_KEY, USER_DICT_KEY], (result) => {
      enabled = result[ENABLED_KEY] !== false;
      userDict = result[USER_DICT_KEY] || {};
      if (enabled) init();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;

      if (ENABLED_KEY in changes) {
        const newVal = changes[ENABLED_KEY].newValue !== false;
        if (newVal !== enabled) {
          enabled = newVal;
          if (enabled) {
            init();
          } else {
            stopObserver();
            location.reload();
          }
        }
      }

      if (USER_DICT_KEY in changes) {
        userDict = changes[USER_DICT_KEY].newValue || {};
        rescan();
      }
    });
  } else {
    init();
  }

  // 收 background 傳來的「顯示新增字典 modal」
  if (chrome?.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
      if (msg?.type === "SHOW_ADD_TRANSLATION_MODAL") {
        showAddTranslationModal(msg.text);
        sendResponse({ ok: true });
        return true;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      if (enabled) translateSubtree(document.documentElement);
    });
  }
  window.addEventListener("load", () => {
    if (enabled) translateSubtree(document.documentElement);
  });
})();
