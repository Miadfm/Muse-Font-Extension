// Muse Font — Miadfm
// فقط روی muse.ai اجرا می‌شود (مطابق manifest)
(function () {
  "use strict";
  var STYLE_ID = "muse-font-miadfm-style";
  var MARK = "data-muse-font-rtl";
  var ORIG = "data-muse-font-dir-orig";
  var fontUrl = chrome.runtime.getURL("fonts/Vazirmatn-Medium.woff2");
  var current = { enabled: true, fontSize: 17, rtl: true };
  var appliedOnce = false;
  var observer = null;
  var styleObserver = null;
  var queue = [];
  var rafId = 0;

  // کانتینرهای پیام چت و متن‌های اصلی — گسترده ولی امن
  var RTL_SELECTORS = [
    "main p", "main li", "main blockquote", "main td", "main th",
    "main h1", "main h2", "main h3", "main h4", "main h5", "main h6",
    "article p", "article li", "article blockquote", "article td", "article th",
    '[class*="message"] p', '[class*="message"] li', '[class*="message"] blockquote',
    '[class*="message"] td', '[class*="message"] th',
    '[class*="Message"] p', '[class*="Message"] li', '[class*="Message"] blockquote',
    '[class*="Message"] td', '[class*="Message"] th',
    "[data-message] p", "[data-message] li", "[data-message] blockquote",
    "[data-message] td", "[data-message] th",
    '[class*="markdown"] p', '[class*="markdown"] li', '[class*="markdown"] blockquote',
    '[class*="markdown"] td', '[class*="markdown"] th',
    '[class*="prose"] p', '[class*="prose"] li', '[class*="prose"] blockquote',
    '[class*="prose"] td', '[class*="prose"] th'
  ].join(", ");

  var LTR_SELECTORS = [
    "code", "pre", "kbd", "samp", "pre *",
    'input[type="url"]', 'input[type="email"]', 'input[type="password"]'
  ].join(", ");

  // ورودی‌های متنی: جهت را خود مرورگر از روی اولین حرف قوی تشخیص می‌دهد
  var AUTO_SELECTORS = 'textarea, input[type="text"], input[type="search"], [contenteditable]:not([contenteditable="false"])';

  var ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
  var LATIN_RE = /[A-Za-z]/g;

  // فقط متنی که عمدتاً فارسی/عربی است راست‌چین می‌شود؛
  // پیام کاملاً انگلیسی چپ‌چین می‌ماند.
  function isRtlText(el) {
    // متن داخل کد و لینک در شمارش نمی‌آید؛ وگرنه یک پیام فارسیِ
    // دارای لینک بلند، به‌اشتباه انگلیسی تشخیص داده می‌شود.
    var arabic = 0, latin = 0;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest("code, pre, kbd, samp, a")) continue;
      arabic += (node.nodeValue.match(ARABIC_RE) || []).length;
      latin += (node.nodeValue.match(LATIN_RE) || []).length;
    }
    return arabic > 0 && arabic >= latin;
  }

  function clampSize(value) {
    var size = parseInt(value, 10);
    if (isNaN(size)) size = 17;
    return Math.min(22, Math.max(14, size));
  }

  function mark(el, dir) {
    if (el.getAttribute(MARK) === dir && el.getAttribute("dir") === dir) return;
    if (!el.hasAttribute(MARK)) {
      // مقدار اصلی dir نگه داشته می‌شود تا هنگام خاموش‌کردن دقیقاً برگردد
      el.setAttribute(ORIG, el.getAttribute("dir") || "");
    }
    el.setAttribute("dir", dir);
    el.setAttribute(MARK, dir);
  }

  function unmark(el) {
    if (!el.hasAttribute(MARK)) return;
    var orig = el.getAttribute(ORIG);
    if (orig) el.setAttribute("dir", orig);
    else el.removeAttribute("dir");
    el.removeAttribute(MARK);
    el.removeAttribute(ORIG);
  }

  function processTextEl(el) {
    if (el.closest("pre, code")) return;
    if (isRtlText(el)) {
      mark(el, "rtl");
    } else {
      unmark(el);
    }
    if (el.tagName === "LI") {
      var list = el.parentElement;
      if (list && (list.tagName === "UL" || list.tagName === "OL")) {
        if (list.querySelector(':scope > li[' + MARK + '="rtl"]')) mark(list, "rtl");
        else unmark(list);
      }
    }
  }

  function applyRtlAttrs(root) {
    root = root || document;
    var els = root.querySelectorAll(RTL_SELECTORS);
    for (var i = 0; i < els.length; i++) processTextEl(els[i]);
    var ltrs = root.querySelectorAll("pre, code");
    for (var j = 0; j < ltrs.length; j++) mark(ltrs[j], "ltr");
    var autos = root.querySelectorAll(AUTO_SELECTORS);
    for (var k = 0; k < autos.length; k++) mark(autos[k], "auto");
  }

  function removeRtlAttrs() {
    var els = document.querySelectorAll("[" + MARK + "]");
    for (var i = 0; i < els.length; i++) unmark(els[i]);
  }

  function buildCss(settings) {
    var parts = [];
    if (settings.enabled) {
      parts.push(
        "@font-face {",
        "  font-family: 'Vazirmatn-Muse';",
        "  src: url('" + fontUrl + "') format('woff2');",
        // فایل فونت فقط وزن Medium (500) است؛ اعلام همین وزن باعث می‌شود
        // مرورگر برای متن بولد، بولد مصنوعی بسازد تا تیتر و strong دیده شوند.
        "  font-weight: 500;",
        "  font-display: swap;",
        "}",
        "html { font-size: " + clampSize(settings.fontSize) + "px !important; }",
        "body, body *:not(code):not(pre):not(kbd):not(samp) {",
        "  font-family: 'IRANYekan', 'Vazirmatn-Muse', Tahoma, sans-serif !important;",
        "}",
        "body { line-height: 1.9 !important; }",
        "p, li, blockquote { line-height: 1.9; }",
        // اندازه پیش‌فرض مرورگر برای ورودی‌ها با اسلایدر عوض نمی‌شود؛
        // بدون !important تا استایل خود سایت، اگر اندازه‌ای داده، برنده بماند.
        "textarea, input, select, button { font-size: 1rem; }",
        "code, pre, kbd, samp {",
        "  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;",
        "}"
      );
    }
    if (settings.rtl) {
      parts.push(
        // فقط عناصری که واقعاً فارسی تشخیص داده شده‌اند راست‌چین می‌شوند
        '[' + MARK + '="rtl"] {',
        "  direction: rtl !important;",
        "  text-align: right !important;",
        "  unicode-bidi: plaintext;",
        "}",
        'ul[' + MARK + '="rtl"], ol[' + MARK + '="rtl"] { padding-right: 1.5em; padding-left: 0; }',
        // کد، لینک و ورودی‌های فنی همیشه چپ‌به‌راست می‌مانند
        LTR_SELECTORS + " {",
        "  direction: ltr !important;",
        "  text-align: left !important;",
        "  unicode-bidi: embed;",
        "}",
        'a[href^="http"] { unicode-bidi: plaintext; }',
        AUTO_SELECTORS + " { text-align: start !important; }"
      );
    }
    return parts.join("\n");
  }

  function processQueue() {
    rafId = 0;
    var nodes = queue;
    queue = [];
    if (!current.rtl) return;
    if (nodes.length > 500) { applyRtlAttrs(); return; }
    var seen = new Set();
    function handle(el) {
      if (!el || seen.has(el) || !el.isConnected) return;
      seen.add(el);
      processTextEl(el);
    }
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!node || !node.isConnected) continue;
      if (node.matches && node.matches(RTL_SELECTORS)) handle(node);
      var inner = node.querySelectorAll ? node.querySelectorAll(RTL_SELECTORS) : [];
      for (var j = 0; j < inner.length; j++) handle(inner[j]);
      // متنی که داخل یک پاراگراف موجود اضافه شده (استریم چت)
      if (node.closest) handle(node.closest(RTL_SELECTORS));
      var fixed = node.querySelectorAll ? node.querySelectorAll("pre, code, " + AUTO_SELECTORS) : [];
      for (var k = 0; k < fixed.length; k++) {
        mark(fixed[k], fixed[k].matches(AUTO_SELECTORS) ? "auto" : "ltr");
      }
      if (node.matches && node.matches("pre, code, " + AUTO_SELECTORS)) {
        mark(node, node.matches(AUTO_SELECTORS) ? "auto" : "ltr");
      }
    }
  }

  function watchDom() {
    if (observer || !document.body) return;
    observer = new MutationObserver(function (mutations) {
      if (!current.rtl) return;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === "characterData") {
          if (m.target.parentElement) queue.push(m.target.parentElement);
        } else {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var added = m.addedNodes[j];
            queue.push(added.nodeType === 1 ? added : added.parentElement);
          }
          if (m.removedNodes.length && m.target.nodeType === 1) queue.push(m.target);
        }
      }
      if (queue.length && !rafId) rafId = requestAnimationFrame(processQueue);
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  }

  function stopWatch() {
    if (observer) { observer.disconnect(); observer = null; }
    queue = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  function apply(settings, forceRtlScan) {
    var wasRtl = current.rtl;
    current = {
      enabled: settings.enabled !== false,
      fontSize: clampSize(settings.fontSize),
      rtl: settings.rtl !== false
    };
    var old = document.getElementById(STYLE_ID);
    var css = buildCss(current);
    if (!css) {
      if (old) old.remove();
    } else if (old) {
      if (old.textContent !== css) old.textContent = css;
    } else {
      var style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = css;
      (document.head || document.documentElement).appendChild(style);
    }
    if (current.rtl) {
      // تغییر اندازه یا کلید فونت نیازی به اسکن دوباره همه پیام‌ها ندارد؛
      // فقط وقتی راست‌چین تازه روشن شده یا اسکن کامل خواسته شده انجام می‌شود.
      if (forceRtlScan || !appliedOnce || !wasRtl) applyRtlAttrs();
      watchDom();
    } else if (!appliedOnce || wasRtl) {
      stopWatch();
      removeRtlAttrs();
    }
    appliedOnce = true;
    watchStyle();
  }

  // اگر خود سایت تگ استایل را حذف کند، دوباره برگردانده می‌شود.
  function watchStyle() {
    if (styleObserver || !document.documentElement) return;
    styleObserver = new MutationObserver(function () {
      var css = buildCss(current);
      if (css && !document.getElementById(STYLE_ID)) apply(current, false);
    });
    styleObserver.observe(document.head || document.documentElement, { childList: true });
  }

  var DEFAULTS = { enabled: true, fontSize: 17, rtl: true };

  // تنظیمات فقط روی همین دستگاه ذخیره می‌شوند. نسخه‌های قبلی از فضای
  // همگام‌ساز استفاده می‌کردند؛ تنظیمات قدیمی یک بار منتقل و از آن فضا
  // حذف می‌شوند تا دیگر با حساب گوگل همگام نشوند.
  function loadAndApply(forceRtlScan) {
    chrome.storage.local.get({ enabled: null, fontSize: null, rtl: null }, function (local) {
      if (chrome.runtime.lastError || !local) { apply(DEFAULTS, forceRtlScan); return; }
      if (local.enabled !== null || local.fontSize !== null || local.rtl !== null) {
        apply({
          enabled: local.enabled === null ? DEFAULTS.enabled : local.enabled,
          fontSize: local.fontSize === null ? DEFAULTS.fontSize : local.fontSize,
          rtl: local.rtl === null ? DEFAULTS.rtl : local.rtl
        }, forceRtlScan);
        return;
      }
      chrome.storage.sync.get(DEFAULTS, function (synced) {
        var settings = synced && !chrome.runtime.lastError ? synced : DEFAULTS;
        chrome.storage.local.set(settings, function () { void chrome.runtime.lastError; });
        chrome.storage.sync.remove(["enabled", "fontSize", "rtl"], function () {
          void chrome.runtime.lastError;
        });
        apply(settings, forceRtlScan);
      });
    });
  }

  loadAndApply(false);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { loadAndApply(true); });
  }

  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area === "local" && (changes.enabled || changes.fontSize || changes.rtl)) {
      loadAndApply(false);
    }
  });
})();
