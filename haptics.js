/* =========================================================================
   《삼국지 건물주》 진동 — 설정(톱니) 메뉴의 진동 켜기/끄기
   -------------------------------------------------------------------------
   · 게임 안의 진동은 모두 이 파일의 vibrate() 한 곳을 지난다.
     설정이 꺼져 있으면 아무 것도 하지 않고, 진동이 없는 기기에서도 오류 없이 넘어간다.
   · 설정값은 이 기기의 localStorage(sgb_haptics_v1)에 남는다 — 소리 설정(sgb_audio_v1)과 같은 방식.
   · 기본값은 켜짐. 꺼 두면 새로 열어도 꺼진 채로 남는다.
   ========================================================================= */
(function () {
  "use strict";

  var PREF_KEY = "sgb_haptics_v1";

  /* ---------- 설정 ---------- */
  var prefs = readPrefs();

  function readPrefs() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem(PREF_KEY) || "{}") || {}; } catch (e) { p = {}; }
    return { on: (typeof p.on === "boolean") ? p.on : true };   /* 저장된 값이 없으면 켜짐 */
  }
  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify({ on: prefs.on })); } catch (e) {}
  }

  function supported() {
    try { return !!(navigator && typeof navigator.vibrate === "function"); } catch (e) { return false; }
  }

  /* ---------- 게임 전체가 쓰는 진동 한 곳 ---------- */
  function vibrate(pattern) {
    if (!prefs.on) return false;
    if (!supported()) return false;
    try { navigator.vibrate(pattern); return true; } catch (e) { return false; }
  }

  /* ---------- 설정(톱니) 메뉴 안의 진동 칸 ---------- */
  var box = null, toggleBtn = null, noteEl = null;

  function syncUI() {
    if (!toggleBtn) return;
    toggleBtn.textContent = prefs.on ? "진동 켜짐" : "진동 꺼짐";
    toggleBtn.setAttribute("aria-pressed", prefs.on ? "false" : "true");
    toggleBtn.classList.toggle("is-off", !prefs.on);
    if (noteEl) {
      noteEl.textContent = supported()
        ? "전화가 올 때 손으로 느껴지는 진동입니다. 설정은 이 기기에 저장됩니다."
        : "이 기기는 진동을 지원하지 않습니다. 설정은 이 기기에 저장됩니다.";
    }
  }

  function setOn(on) {
    prefs.on = !!on;
    savePrefs();
    syncUI();
  }

  function toggle() {
    setOn(!prefs.on);
    /* 켤 때는 짧게 한 번 울려서 지금부터 진동이 온다는 걸 알린다 */
    if (prefs.on) vibrate([18]);
  }

  function build() {
    if (box) return box;
    var sheet = document.querySelector("#sheetWrap .sheet");
    if (!sheet) return null;
    box = document.createElement("div");
    box.className = "sgb-haptics";
    box.innerHTML =
      '<h5>진동</h5>' +
      '<div class="sgb-haptics-row">' +
        '<button type="button" id="sgbHapticsToggle" class="sgb-haptics-toggle" aria-pressed="false">진동 켜짐</button>' +
      '</div>' +
      '<p class="sgb-haptics-note"></p>';
    place(sheet);
    toggleBtn = box.querySelector("#sgbHapticsToggle");
    noteEl = box.querySelector(".sgb-haptics-note");
    toggleBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggle();
    });
    syncUI();
    return box;
  }

  /* 소리 칸 바로 아래, 메모(.note) 위에 둔다 */
  function place(sheet) {
    if (!box || !sheet) return;
    var sound = sheet.querySelector(".sgb-sound");
    if (sound && sound.parentNode === sheet && sound.nextElementSibling !== box) {
      sound.insertAdjacentElement("afterend", box);
      return;
    }
    if (sound && sound.parentNode === sheet) return;      /* 이미 소리 칸 뒤에 있다 */
    var note = sheet.querySelector(".note");
    if (note && note.parentNode === sheet) {
      if (note.previousElementSibling !== box) sheet.insertBefore(box, note);
      return;
    }
    if (box.parentNode !== sheet) sheet.appendChild(box);
  }

  function refresh() {
    if (!box) { build(); return; }
    var sheet = box.parentNode;
    if (!sheet) sheet = document.querySelector("#sheetWrap .sheet");
    place(sheet);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      refresh();
      window.setInterval(refresh, 400);
    });
  } else {
    refresh();
    window.setInterval(refresh, 400);
  }

  /* ---------- 바깥에서 쓸 수 있게 ---------- */
  window.SGBHaptics = {
    vibrate: vibrate,
    isOn: function () { return prefs.on; },
    setOn: setOn,
    toggle: toggle,
    supported: supported
  };
})();
