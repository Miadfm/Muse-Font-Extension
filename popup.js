// Muse Font — Miadfm popup
(function () {
  "use strict";
  var enabledEl = document.getElementById("enabled");
  var rtlEl = document.getElementById("rtl");
  var sizeEl = document.getElementById("fontSize");
  var sizeVal = document.getElementById("sizeVal");
  var preview = document.getElementById("preview");

  function render(settings) {
    enabledEl.checked = !!settings.enabled;
    rtlEl.checked = settings.rtl !== false;
    preview.style.direction = rtlEl.checked ? "rtl" : "ltr";
    preview.style.textAlign = rtlEl.checked ? "right" : "left";
    sizeEl.value = settings.fontSize;
    sizeVal.textContent = settings.fontSize;
    preview.style.fontSize = settings.fontSize + "px";
    preview.style.opacity = settings.enabled ? "1" : "0.4";
  }

  chrome.storage.sync.get({ enabled: true, fontSize: 17, rtl: true }, render);

  rtlEl.addEventListener("change", function () {
    chrome.storage.sync.set({ rtl: rtlEl.checked });
    preview.style.direction = rtlEl.checked ? "rtl" : "ltr";
    preview.style.textAlign = rtlEl.checked ? "right" : "left";
  });

  enabledEl.addEventListener("change", function () {
    chrome.storage.sync.set({ enabled: enabledEl.checked });
    preview.style.opacity = enabledEl.checked ? "1" : "0.4";
  });

  sizeEl.addEventListener("input", function () {
    var size = parseInt(sizeEl.value, 10);
    sizeVal.textContent = size;
    preview.style.fontSize = size + "px";
    chrome.storage.sync.set({ fontSize: size });
  });
})();
