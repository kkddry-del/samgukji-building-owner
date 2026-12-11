/* =========================================================================
   거리 말풍선 — 하늘의 비행기 · 길을 달리는 자동차 (2026-12-11)
   -------------------------------------------------------------------------
   현민 님 통화: "뒤에 있는 비행기 살짝 누르면 … 말풍선 뜨게 해줄 수 있어?" →
   "아니, 말풍선. 말풍선." · "차를 눌러도 차에서 좀 말풍선 뜨게."
   · 누르면 그 위에 짧은 대사 한 줄이 뜨고, 다시 누르면 다른 대사로 바뀐다.
     7초 뒤 저절로 사라진다. 같은 대사가 연속으로 나오지 않게 뽑는다.
   · 순수 연출이다 — 게임 상태·매출·저장에 아무 영향을 주지 않고, 소리도 없다.
   · 자동차는 ambient.js가 만든 .amb.car 안에 클릭판·말풍선을 그대로 붙인다
     (차가 움직여도 같이 따라간다). 비행기는 좌우 반전(scaleX(-1)) 때문에
     말풍선 글자가 뒤집히므로, 비행기 자리를 따라가는 별도 앵커를 레이어에 둔다.
   · 클릭 판정은 그림보다 넉넉하게(세로 190%, 위로 30% 더) 잡아 폰에서도 잘 눌린다.
   ========================================================================= */
(function () {
  "use strict";

  var layer = document.getElementById("ambientLayer");
  if (!layer) return;

  var PLANE_LINES = [
    "오늘 하늘 맑다~",
    "아래 마을 잘 보인다!",
    "저기 내 건물도 보이네",
    "구름 위는 시원해~",
    "한 바퀴 돌고 올게!",
    "다음 정류장은 하늘~",
  ];
  var CAR_LINES = [
    "퇴근길 신난다~",
    "오늘은 신호가 다 파랑!",
    "주차 자리 어딨지…",
    "세차했더니 또 먼지네",
    "옆 차선 비켜 주세요~",
    "배달 5분 남았어!",
    "에어컨 최고야~",
  ];

  var BUBBLE_MS = 7000;
  var pickers = new WeakMap();

  function pick(el, pool) {
    var last = pickers.get(el);
    var line = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1) {
      var guard = 0;
      while (line === last && guard < 8) {
        line = pool[Math.floor(Math.random() * pool.length)];
        guard += 1;
      }
    }
    pickers.set(el, line);
    return line;
  }

  /* 하나의 상자에 클릭판 + 말풍선을 붙인다. 상자는 움직이는 물체를 따라간다. */
  function mount(box, pool, label, anchorTo) {
    if (!box || box.querySelector(".amb-say-hit")) return null;
    var hit = document.createElement("button");
    hit.type = "button";
    hit.className = "amb-say-hit";
    hit.setAttribute("aria-label", label);
    var say = document.createElement("span");
    say.className = "amb-say";
    say.setAttribute("aria-hidden", "true");
    box.append(hit, say);

    var timer = 0;
    function hide() {
      say.classList.remove("on");
      clearTimeout(timer);
    }
    hit.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      say.textContent = pick(say, pool);
      say.classList.add("on");
      clearTimeout(timer);
      timer = setTimeout(hide, BUBBLE_MS);
    });
    if (anchorTo) anchorTo.push({box: box, hide: hide});
    return {hit: hit, say: say, hide: hide};
  }

  /* ---------- 자동차 ---------- */
  function mountCars() {
    var cars = layer.querySelectorAll(".amb.car, .amb.truck, .amb.van");
    for (var i = 0; i < cars.length; i += 1) mount(cars[i], CAR_LINES, "지나가는 차 · 말풍선");
  }

  /* ---------- 비행기 ----------
     .sky-plane 은 좌우 반전되므로 그 안에 말풍선을 넣으면 글자가 거울로 보인다.
     같은 자리를 따라가는 앵커(.sky-plane-anchor)를 레이어에 하나 두고 그 안에서 띄운다. */
  var planeAnchor = null;
  var planeSay = null;
  var planeEl = null;
  var syncId = 0;

  function syncPlane() {
    if (!planeEl || !planeAnchor) return;
    planeAnchor.style.left = planeEl.style.left || "-9%";
    planeAnchor.style.top = planeEl.style.top || "14.7%";
    planeAnchor.style.width = planeEl.style.width || "2.3%";
    var shown = planeEl.classList.contains("show");
    planeAnchor.style.opacity = shown ? "1" : "0";
    planeAnchor.style.pointerEvents = shown ? "" : "none";
  }

  function ensurePlane() {
    var el = layer.querySelector(".sky-plane");
    if (!el) return false;
    if (el === planeEl) return true;
    planeEl = el;
    if (!planeAnchor) {
      planeAnchor = document.createElement("div");
      planeAnchor.className = "sky-plane-anchor";
      planeAnchor.setAttribute("aria-hidden", "false");
      layer.appendChild(planeAnchor);
      planeSay = mount(planeAnchor, PLANE_LINES, "지나가는 비행기 · 말풍선");
      if (planeSay) planeSay.say.classList.add("is-plane");
      /* 비행기는 계속 움직인다 — 말풍선이 떠 있는 동안만 자리를 따라간다. */
      planeSay && planeSay.hit.addEventListener("click", startSync);
    }
    syncPlane();
    return true;
  }

  function startSync() {
    if (syncId) return;
    var until = Date.now() + BUBBLE_MS + 800;
    function step() {
      syncPlane();
      if (Date.now() > until) { syncId = 0; return; }
      syncId = requestAnimationFrame(step);
    }
    syncId = requestAnimationFrame(step);
  }

  /* 비행기는 첫 비행이 시작될 때 만들어진다 — 잠깐씩 확인해 붙인다. */
  function boot() {
    mountCars();
    ensurePlane();
    if (!planeEl) {
      var tries = 0;
      var timer = setInterval(function () {
        tries += 1;
        if (ensurePlane() || tries > 40) clearInterval(timer);
      }, 500);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* 차는 처음 한 번만 만들어지지만, 혹시 나중에 늘어나면 한 번 더 붙인다. */
  window.setTimeout(mountCars, 4000);

  window.SGBStreetBubble = {refresh: mountCars};
})();
