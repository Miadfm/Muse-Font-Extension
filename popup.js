// Muse Font — Miadfm popup
(function () {
  "use strict";
  var enabledEl = document.getElementById("enabled");
  var rtlEl = document.getElementById("rtl");
  var sizeEl = document.getElementById("fontSize");
  var sizeVal = document.getElementById("sizeVal");
  var preview = document.getElementById("preview");
  var saveTimer = 0;

  function clampSize(value) {
    var size = parseInt(value, 10);
    if (isNaN(size)) size = 17;
    return Math.min(22, Math.max(14, size));
  }

  function save(values) {
    // کال‌بک خالی تا خطای احتمالی سهمیه نوشتن sync در کنسول نیاید
    chrome.storage.sync.set(values, function () { void chrome.runtime.lastError; });
  }

  function render(settings) {
    var size = clampSize(settings.fontSize);
    enabledEl.checked = settings.enabled !== false;
    rtlEl.checked = settings.rtl !== false;
    preview.style.direction = rtlEl.checked ? "rtl" : "ltr";
    preview.style.textAlign = rtlEl.checked ? "right" : "left";
    sizeEl.value = size;
    sizeVal.textContent = size;
    preview.style.fontSize = size + "px";
    preview.style.opacity = enabledEl.checked ? "1" : "0.4";
  }

  chrome.storage.sync.get({ enabled: true, fontSize: 17, rtl: true }, render);

  rtlEl.addEventListener("change", function () {
    save({ rtl: rtlEl.checked });
    preview.style.direction = rtlEl.checked ? "rtl" : "ltr";
    preview.style.textAlign = rtlEl.checked ? "right" : "left";
  });

  enabledEl.addEventListener("change", function () {
    save({ enabled: enabledEl.checked });
    preview.style.opacity = enabledEl.checked ? "1" : "0.4";
  });

  sizeEl.addEventListener("input", function () {
    var size = clampSize(sizeEl.value);
    sizeVal.textContent = size;
    preview.style.fontSize = size + "px";
    // هنگام کشیدن اسلایدر رویداد input خیلی زیاد می‌آید و ذخیره sync
    // سهمیه نوشتن دارد؛ پس ذخیره با تأخیر کوتاه انجام می‌شود.
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { save({ fontSize: size }); }, 200);
  });

  sizeEl.addEventListener("change", function () {
    clearTimeout(saveTimer);
    save({ fontSize: clampSize(sizeEl.value) });
  });
})();
