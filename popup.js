// Muse Font — Miadfm popup
(function () {
  "use strict";
  var enabledEl = document.getElementById("enabled");
  var rtlEl = document.getElementById("rtl");
  var sizeEl = document.getElementById("fontSize");
  var sizeVal = document.getElementById("sizeVal");
  var preview = document.getElementById("preview");
  var statusEl = document.getElementById("status");
  var saveTimer = 0;

  function clampSize(value) {
    var size = parseInt(value, 10);
    if (isNaN(size)) size = 17;
    return Math.min(22, Math.max(14, size));
  }

  function save(values) {
    // تنظیمات فقط روی همین دستگاه ذخیره می‌شوند، نه در فضای همگام‌ساز.
    chrome.storage.local.set(values, function () {
      statusEl.textContent = chrome.runtime.lastError
        ? "⚠️ ذخیره تنظیمات انجام نشد؛ دوباره تلاش کن."
        : "";
    });
  }

  function renderPreview() {
    preview.style.direction = rtlEl.checked ? "rtl" : "ltr";
    preview.style.textAlign = rtlEl.checked ? "right" : "left";
    preview.style.fontFamily = enabledEl.checked
      ? "'IRANYekan', 'Vazirmatn-Muse', Tahoma, sans-serif"
      : "Tahoma, sans-serif";
    preview.style.fontSize = (enabledEl.checked ? clampSize(sizeEl.value) : 17) + "px";
    sizeEl.disabled = !enabledEl.checked;
  }

  var DEFAULTS = { enabled: true, fontSize: 17, rtl: true };

  function render(settings) {
    var size = clampSize(settings.fontSize);
    enabledEl.checked = settings.enabled !== false;
    rtlEl.checked = settings.rtl !== false;
    sizeEl.value = size;
    sizeVal.textContent = size;
    renderPreview();
  }

  // خواندن از ذخیره محلی؛ تنظیمات قدیمیِ فضای همگام‌ساز یک بار منتقل و حذف می‌شوند.
  chrome.storage.local.get({ enabled: null, fontSize: null, rtl: null }, function (local) {
    if (!chrome.runtime.lastError && local &&
        (local.enabled !== null || local.fontSize !== null || local.rtl !== null)) {
      render({
        enabled: local.enabled === null ? DEFAULTS.enabled : local.enabled,
        fontSize: local.fontSize === null ? DEFAULTS.fontSize : local.fontSize,
        rtl: local.rtl === null ? DEFAULTS.rtl : local.rtl
      });
      return;
    }
    chrome.storage.sync.get(DEFAULTS, function (synced) {
      var settings = synced && !chrome.runtime.lastError ? synced : DEFAULTS;
      save(settings);
      chrome.storage.sync.remove(["enabled", "fontSize", "rtl"], function () {
        void chrome.runtime.lastError;
      });
      render(settings);
    });
  });

  // اگر تنظیمات از جای دیگری عوض شد، پاپ‌آپ باز هم به‌روز می‌ماند.
  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area !== "local") return;
    if (changes.enabled) enabledEl.checked = changes.enabled.newValue !== false;
    if (changes.rtl) rtlEl.checked = changes.rtl.newValue !== false;
    if (changes.fontSize) {
      sizeEl.value = clampSize(changes.fontSize.newValue);
      sizeVal.textContent = sizeEl.value;
    }
    renderPreview();
  });

  rtlEl.addEventListener("change", function () {
    save({ rtl: rtlEl.checked });
    renderPreview();
  });

  enabledEl.addEventListener("change", function () {
    save({ enabled: enabledEl.checked });
    renderPreview();
  });

  sizeEl.addEventListener("input", function () {
    var size = clampSize(sizeEl.value);
    sizeVal.textContent = size;
    renderPreview();
    // هنگام کشیدن اسلایدر رویداد input خیلی زیاد می‌آید؛
    // ذخیره با تأخیر کوتاه انجام می‌شود تا صفحه پیام‌ها بی‌جهت اسکن نشود.
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { save({ fontSize: size }); }, 200);
  });

  sizeEl.addEventListener("change", function () {
    clearTimeout(saveTimer);
    save({ fontSize: clampSize(sizeEl.value) });
  });
})();
