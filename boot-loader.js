/* 첫 로딩 화면: 게임을 열 때 한 번만 보인다. 끝나면 제거되어 게임 중에는 다시 나오지 않는다.
   index.html 의 <meta charset> 바로 다음, 다른 script 보다 먼저 불러온다.
   - 배경: assets/loading-bg.jpg (승인본). 막대·퍼센트·문구는 이 파일이 그린다.
   - 진행률: 잡힌 script/stylesheet 가 끝날 때마다 오른다(최대 95%). 완료 조건은 모두 맞아야 함:
       window load, 파일 전부 완료, #btnGuest 존재, #btnGuest 에 click 핸들러가 실제로 붙음.
   - 실패: 파일 로드 실패, 게임 코드 예외, 45초 초과 → 문구 + "다시 시도".
   - BGM: assets/loading-bgm.m4a (8초 루프). 첫 터치/클릭/키에서 재생, 완료·실패 시 1.2초 페이드아웃.
     우상단 버튼으로 끄고 켜며, 게임 설정 localStorage 키 sgb_audio_v1 의 muted 를 그대로 쓴다. */
(function () {
  var BG = (window.BOOT_ASSETS && window.BOOT_ASSETS.bg) || "assets/loading-bg.jpg";
  var BGM = (window.BOOT_ASSETS && window.BOOT_ASSETS.bgm) || "assets/loading-bgm.m4a";
  var PREF_KEY = "sgb_audio_v1";
  var TIMEOUT_MS = 45000;
  var CAPTIONS = [
    "노식 사장님이 알바 교육 중…",
    "서하 알바생, 케이크 배달 나가요!",
    "조조 사장님이 커피 내리는 중…",
    "남화노선 회장님이 막걸리 한 사발 뜨는 중…",
    "건물주님, 열쇠 챙기셨죠?"
  ];

  var total = 0, done = 0, finished = false, failed = false, jsError = false;
  var windowLoaded = false, guestBound = false, capIdx = 0, capTimer = null;
  var startedAt = Date.now();
  var pref = {};
  try { pref = JSON.parse(localStorage.getItem(PREF_KEY) || "{}") || {}; } catch (e) { pref = {}; }
  var muted = !!pref.muted;

  // 게임이 #btnGuest 에 click 핸들러를 붙이는 순간을 잡는다(이 파일이 먼저 실행돼야 함).
  var origAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if (type === "click" && this && this.id === "btnGuest") guestBound = true;
    return origAdd.call(this, type, fn, opts);
  };

  // ---- 화면 ----
  document.documentElement.style.setProperty("--bl-bg", "url(" + BG + ")");
  var root = document.createElement("div");
  root.id = "bootLoader";
  root.setAttribute("role", "status");
  root.setAttribute("aria-live", "polite");
  root.innerHTML =
    '<div class="bl-shade"></div>' +
    '<button class="bl-snd" type="button"></button>' +
    '<div class="bl-panel">' +
      '<p class="bl-caption"></p>' +
      '<div class="bl-bar"><div class="bl-fill"></div></div>' +
      '<p class="bl-pct">0%</p>' +
      '<button class="bl-retry" type="button">다시 시도</button>' +
    '</div>';
  (document.body || document.documentElement).appendChild(root);
  var snd = root.querySelector(".bl-snd");
  var caption = root.querySelector(".bl-caption");
  var fill = root.querySelector(".bl-fill");
  var pct = root.querySelector(".bl-pct");
  var retry = root.querySelector(".bl-retry");
  caption.textContent = CAPTIONS[0];

  // ---- BGM ----
  var bgm = new Audio(BGM);
  bgm.loop = true;
  bgm.preload = "auto";
  bgm.volume = 0;
  var bgmOk = true;
  bgm.addEventListener("error", function () { bgmOk = false; snd.style.display = "none"; });

  function syncSnd() {
    snd.textContent = muted ? "🔇" : "🔊";
    snd.setAttribute("aria-pressed", muted ? "true" : "false");
    snd.setAttribute("aria-label", muted ? "사운드 켜기" : "사운드 끄기");
  }
  function savePref() {
    pref.muted = muted;
    try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (e) {}
  }
  function volTarget() {
    var v = typeof pref.vol === "number" ? pref.vol : 100;
    return Math.max(0, Math.min(1, v / 100)) * 0.6;
  }
  function startBgm() {
    if (muted || !bgmOk || finished || failed) return;
    bgm.volume = volTarget();
    var p = bgm.play();
    if (p && p.catch) p.catch(function () {});
  }
  function fadeOutBgm() {
    var v0 = bgm.volume, steps = 0;
    var t = setInterval(function () {
      steps++;
      bgm.volume = Math.max(0, v0 * (1 - steps / 24));
      if (steps >= 24) { clearInterval(t); bgm.pause(); }
    }, 50);
  }
  // 모바일은 자동재생을 막으므로 첫 터치에서 시작한다.
  var gestures = ["pointerdown", "touchstart", "keydown"];
  var onGesture = function () {
    startBgm();
    gestures.forEach(function (ev) { document.removeEventListener(ev, onGesture, true); });
  };
  gestures.forEach(function (ev) { document.addEventListener(ev, onGesture, true); });
  snd.addEventListener("click", function (e) {
    e.stopPropagation();
    muted = !muted; savePref(); syncSnd();
    if (muted) bgm.pause(); else startBgm();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) bgm.pause(); else if (!muted && !finished && !failed) startBgm();
  });
  syncSnd();

  // ---- 문구 순환 ----
  function rotateCaption() {
    if (finished || failed) return;
    capIdx = (capIdx + 1) % CAPTIONS.length;
    caption.classList.add("fade");
    setTimeout(function () { caption.textContent = CAPTIONS[capIdx]; caption.classList.remove("fade"); }, 300);
  }

  // ---- 진행률 ----
  function render() {
    var p = total ? Math.min(95, Math.round(done / total * 95)) : 0;
    fill.style.width = p + "%";
    pct.textContent = p + "%";
  }

  function fail(reason) {
    if (finished || failed) return;
    failed = true;
    if (window.console) console.error("[boot-loader]", reason);
    root.classList.add("is-failed");
    clearInterval(capTimer);
    caption.textContent = "게임을 불러오지 못했어요. 인터넷을 확인하고 다시 시도해 주세요.";
    pct.textContent = "";
    fadeOutBgm();
  }

  function finish() {
    if (finished || failed) return;
    finished = true;
    clearInterval(capTimer);
    fill.style.width = "100%";
    pct.textContent = "100%";
    caption.textContent = "준비 완료! 건물 문을 열어 볼까요?";
    fadeOutBgm();
    root.classList.add("is-done");
    setTimeout(function () { root.classList.add("is-gone"); root.remove(); }, 480);
  }

  function guestHandlerAttached() {
    if (guestBound) return true;
    var b = document.getElementById("btnGuest");
    return !!b && (typeof b.onclick === "function" || b.hasAttribute("onclick"));
  }

  function tryFinish() {
    if (finished || failed) return;
    if (!windowLoaded || done < total) return;
    if (jsError) { fail("게임 시작 중 오류"); return; }
    if (!document.getElementById("btnGuest")) { fail("btnGuest 요소 없음"); return; }
    if (guestHandlerAttached()) { finish(); return; }
    setTimeout(tryFinish, 300);
  }

  function track(node) {
    if (node.__blTracked) return;
    node.__blTracked = true;
    total++;
    node.addEventListener("load", function () { done++; render(); tryFinish(); });
    node.addEventListener("error", function () {
      fail("파일 로드 실패: " + (node.getAttribute("src") || node.getAttribute("href")));
    });
  }
  function scan(n) {
    if (!n || n.nodeType !== 1) return;
    if (n.matches && n.matches('script[src],link[rel="stylesheet"]')) track(n);
    if (n.querySelectorAll) n.querySelectorAll('script[src],link[rel="stylesheet"]').forEach(track);
  }
  new MutationObserver(function (records) {
    records.forEach(function (r) { r.addedNodes.forEach(scan); });
  }).observe(document, { childList: true, subtree: true });
  document.querySelectorAll('script[src],link[rel="stylesheet"]').forEach(track);

  window.addEventListener("error", function (e) {
    if (e.target && e.target !== window && e.target.tagName) return; // 파일 오류는 track 이 처리
    jsError = true;
  });
  window.addEventListener("load", function () { windowLoaded = true; tryFinish(); });
  setTimeout(function () {
    if (!finished) fail("45초 넘게 로딩 중");
  }, TIMEOUT_MS);

  retry.addEventListener("click", function () { location.reload(); });
  render();
  capTimer = setInterval(rotateCaption, 2800);

  // 테스트 훅: 화면 상태를 직접 놓아 찍을 때 쓴다.
  window.__bootLoader = {
    set: function (d, t) { done = d; total = t; render(); },
    fail: function (why) { fail(why || "test"); },
    finish: finish,
    state: function () { return { finished: finished, failed: failed, guestBound: guestBound, muted: muted, bgmOk: bgmOk, bgmPlaying: !bgm.paused }; }
  };
})();
