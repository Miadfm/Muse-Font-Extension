// Muse Font — Miadfm
// فقط روی muse.ai اجرا می‌شود (مطابق manifest)
(function () {
  "use strict";
  var STYLE_ID = "muse-font-miadfm-style";
  var RTL_MARK = "data-muse-font-rtl";
  var fontUrl = chrome.runtime.getURL("fonts/IRANYekan.woff2");
  var current = { enabled: true, fontSize: 17, rtl: true };
  var observer = null;

  // کانتینرهای پیام چت و متن‌های اصلی — گسترده ولی امن
  var RTL_SELECTORS = [
    "main p", "main li", "main blockquote",
    "main h1", "main h2", "main h3", "main h4", "main h5", "main h6",
    "article p", "article li",
    '[class*="message"] p', '[class*="message"] li',
    '[class*="Message"] p', '[class*="Message"] li',
    "[data-message] p", "[data-message] li",
    '[class*="markdown"] p', '[class*="markdown"] li',
    '[class*="prose"] p', '[class*="prose"] li'
  ].join(", ");

  var LTR_SELECTORS = [
    "code", "pre", "kbd", "samp", "pre *",
    '[class*="code"]', '[class*="Code"]',
    'input[type="url"]', 'input[type="email"]', 'input[type="password"]'
  ].join(", ");

  function buildCss(settings) {
    var parts = [];
    if (settings.enabled) {
      parts.push(
        "@font-face {",
        "  font-family: 'IRANYekan-Muse';",
        "  src: url('" + fontUrl + "') format('woff2');",
        "  font-weight: 100 900;",
        "  font-display: swap;",
        "}",
        "html { font-size: " + (settings.fontSize || 17) + "px !important; }",
        "body, body *:not(code):not(pre):not(kbd):not(samp) {",
        "  font-family: 'IRANYekan-Muse', 'IRANYekan', Tahoma, sans-serif !important;",
        "}",
        "body { line-height: 1.9 !important; }",
        "p, li, span, div, a, button, input, textarea, label { line-height: 1.9; }",
        "code, pre, kbd, samp {",
        "  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;",
        "}"
      );
    }
    if (settings.rtl) {
      parts.push(
        RTL_SELECTORS + " {",
        "  direction: rtl !important;",
        "  text-align: right !important;",
        "  unicode-bidi: plaintext;",
        "}",
        "main ul, main ol { padding-right: 1.5em; padding-left: 0; }",
        // کد، لینک و ورودی‌های فنی همیشه چپ‌به‌راست می‌مانند
        LTR_SELECTORS + " {",
        "  direction: ltr !important;",
        "  text-align: left !important;",
        "  unicode-bidi: embed;",
        "}",
        'a[href^="http"] { unicode-bidi: plaintext; }'
      );
    }
    return parts.join("\n");
  }

  function applyRtlAttrs() {
    var els = document.querySelectorAll(RTL_SELECTORS);
    for (var i = 0; i < els.length; i++) {
      if (els[i].closest("pre, code")) continue;
      els[i].setAttribute("dir", "rtl");
      els[i].setAttribute(RTL_MARK, "1");
    }
    var ltrs = document.querySelectorAll("pre, code");
    for (var j = 0; j < ltrs.length; j++) {
      ltrs[j].setAttribute("dir", "ltr");
    }
  }

  function removeRtlAttrs() {
    var els = document.querySelectorAll("[" + RTL_MARK + "]");
    for (var i = 0; i < els.length; i++) {
      els[i].removeAttribute("dir");
      els[i].removeAttribute(RTL_MARK);
    }
  }

  function watchDom() {
    if (observer || !document.body) return;
    var pending = false;
    observer = new MutationObserver(function () {
      if (pending || !current.rtl) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        if (current.rtl) applyRtlAttrs();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function apply(settings) {
    current = settings;
    var old = document.getElementById(STYLE_ID);
    var css = buildCss(settings);
    if (!css) {
      if (old) old.remove();
    } else if (old) {
      old.textContent = css;
    } else {
      var style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = css;
      (document.head || document.documentElement).appendChild(style);
    }
    if (settings.rtl) {
      applyRtlAttrs();
      watchDom();
    } else {
      removeRtlAttrs();
    }
  }

  function loadAndApply() {
    chrome.storage.sync.get({ enabled: true, fontSize: 17, rtl: true }, apply);
  }

  loadAndApply();
  document.addEventListener("DOMContentLoaded", loadAndApply);

  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area === "sync" && (changes.enabled || changes.fontSize || changes.rtl)) {
      loadAndApply();
    }
  });
})();
