(() => {
  const DICT = window.__CLICKUP_ZH_TW_DICT__ || {};
  const STORAGE_KEY = "clickup_zh_tw_enabled";
  const ATTR_TRANSLATED = "data-zhtw-translated";
  const SKIP_TAGS = new Set([
    "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE",
    "TEXTAREA", "INPUT", "SVG", "CANVAS"
  ]);

  let enabled = true;
  let observer = null;

  // ===== 翻譯查找 =====
  function lookup(text) {
    if (!text) return null;
    const trimmed = text.trim();
    if (!trimmed) return null;

    // 完全比對
    if (DICT[trimmed]) {
      const leading = text.match(/^\s*/)[0];
      const trailing = text.match(/\s*$/)[0];
      return leading + DICT[trimmed] + trailing;
    }
    return null;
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

  // ===== 翻譯屬性（placeholder、title、aria-label）=====
  const ATTRS_TO_TRANSLATE = ["placeholder", "title", "aria-label", "alt"];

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

  // ===== 遞迴處理整顆子樹 =====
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

  // ===== 還原翻譯（toggle off 時重新整理頁面最穩定）=====
  function reloadPage() {
    location.reload();
  }

  // ===== 啟動觀察 =====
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

  // ===== 初始化 =====
  function init() {
    if (!enabled) return;
    translateSubtree(document.documentElement);
    startObserver();
  }

  // ===== 監聽 popup 的 toggle =====
  if (chrome?.storage?.local) {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      enabled = result[STORAGE_KEY] !== false;
      if (enabled) init();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !(STORAGE_KEY in changes)) return;
      const newVal = changes[STORAGE_KEY].newValue !== false;
      if (newVal === enabled) return;
      enabled = newVal;
      if (enabled) {
        init();
      } else {
        stopObserver();
        reloadPage();
      }
    });
  } else {
    init();
  }

  // 文件載入完成後再跑一次（確保 late-loaded 節點也被翻）
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      if (enabled) translateSubtree(document.documentElement);
    });
  }
  window.addEventListener("load", () => {
    if (enabled) translateSubtree(document.documentElement);
  });
})();
