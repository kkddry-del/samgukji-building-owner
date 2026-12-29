/* =========================================================================
   메인 화면 수관의 작은 새 — 앉기 · 가끔 나무 사이로 날아가기 · 누르면 짹짹
   -------------------------------------------------------------------------
   2026-12-29 현민 님 통화:
     "혹시 그 메인 화면에. 조그마한 새, 나무 사이로 날아다니는 걸 몇 마리 좀 만들어 줄 수
      있을까요? 나무에 앉아 있다가. 가끔씩 나무 사이로 날아다니는."
     "누르면 짹짹거리는." / "색깔별로. 초록색, 분홍색, 빨간색, 파란색."
     → "좀 주위 풍경이랑 어울려 주게 하고. 현실감 있게 만들어 주고. 어색하면 안 돼."
   · 배경 그림(assets/main-3d-toon-clean.webp, 1670×941)의 실제 나무 수관 자리를
     그림 기준 %(x 가로, y 세로)로 재서 앉는 자리(PERCHES — 10곳)를 정했다.
     왼쪽 분홍 벚꽃나무(4) · 왼쪽 초록나무(2) · 오른쪽 초록나무(4) — 이 셋뿐이다.
   · 2026-12-29 2차 (현민 님 "더 작게" · "건물에 앉아 있으면 건물 올라가면 어디 앉아있어?"):
     - 크기: .sgb-bird 폭 4.5cqw → 2.9cqw (390px에서 그림 길이 약 9.7px). 누름 영역은 7.8cqw(약 30px) 유지.
     - 앉는 자리(PERCHES): 증축(4·5층, --ext-lift 최대 26.46%)으로 건물이 올라가면 옥상 수풀
       자리는 벽에 파묻히므로 **옥상·건물 자리를 전부 뺐다**. 양옆 실제 나무 수관 셋(왼쪽 벚꽃나무 ·
       왼쪽 초록나무 · 오른쪽 초록나무)만 쓰고, 왼쪽 초록나무 자리는 이벤트 버튼(x 26.1~34.0,
       y 50.0~55.4%) 왼쪽·위 잎 안쪽으로 옮겼다. 수관 좌표는 배경 그림 1670×941에서 잎(초록·분홍)
       마스크를 다시 재서 잡았다.
     - 비행: 건너편 나무로 갈 때는 frame[data-ext]를 읽어 옥상 판(.ef-roofcap 꼭대기 =
       32.8% - 8.82%×ext)보다 FLY_CLEARANCE(4.6%) 만큼 더 위로 호를 올린다
       (ext=0 이면 28.2%, ext=3 이면 1.7% 언저리 — 5층이면 지붕이 화면 맨 위에 온다).
       같은 쪽 나무·가지 사이는 낮은 호(23% 안 자리 위주, 70%) 로 훌쩍 옮겨 다닌다.
       기울기는 진행 방향(베지어 접선)을 따라 오르며 들리고 내려앉으며 숙인다.
       비행 자세(bird-fly)는 발을 숨기고(opacity:0), 몸을 살짝 눕힌 유선형(scale 1.06,.87),
       꼬리를 펴고 두 날개를 엇박으로 팔닥인다.
   · 앉는 자리는 모두 y 43~52% (수관 높이) — 도로·보도·간판·HUD 버튼이 없는 곳.
   · 2026-12-29 3차 (현민 님 "디자인 좀더 현실적으로 안될까? 색상이 너무 만화 같아"):
     - 인라인 SVG(형광빛 연두·쨍한 분홍·원색 빨강·쨍한 파랑 + 검은 테두리)를 버리고,
       실제 명금류(참새·핀치 크기)처럼 보이는 반실사 3D 깃털 스프라이트로 바꿨다.
       assets/ambient/bird-{green|pink|red|blue}-{perch|fly}.webp (256×256, 투명 알파).
       색은 차분한 자연색 — 올리브 그린 · 더스티 로즈 · 벽돌빛 로빈 레드 · 슬레이트 블루.
       검은 만화 테두리 없음, 부드러운 깃털 결·자연광 명암, 다크 비드 눈.
     - 스프라이트는 <img> 가 아니라 <span> 의 CSS background-image 로 띄운다
       (ambient.js 의 카드 띄우기 onUp: IMG · .amb.ped 에 100% 걸리지 않는다).
     - 날갯짓은 fly 스프라이트 자체의 미세 scaleY 펄스(CSS .bird-fly · 0.095s)와
       몸의 유선형 bob(.bird-inner)으로 만든다. 발은 fly 스프라이트에 아예 없다(접힘).
   · .sgb-bird 만 pointer-events:auto, 누름 영역(.bird-hit)은 7.8cqw(390px에서 약 30px).
     누르면 window.SGBAudio.sfx("sfx-bird-1~3", {gain:1.4}) 중 하나를 랜덤 재생 + 폴짝.
   · 상태머신: perch(앉음, 8~25초 랜덤 대기) → fly(곡선 포물선 호 + 잔물결 바운딩,
     팔닥임은 CSS) → 다른 수관에 내려앉음. 한 번에 최대 2마리만 난다.
   · prefers-reduced-motion:reduce → 날아다니지 않고 앉아만 있으며 누르면 소리는 난다.
   · 메인 화면(#s-main.is-active)이 아니거나 document.hidden 이면 업데이트를 멈춘다.
   · 테스트 훅: window.SGBBirds = { list(), fly(i, target), perchAll(), chirp(i), auto(on), perches(), roofTop(), freeze(on) }
   ========================================================================= */
(function () {
  "use strict";

  var layer = document.getElementById("ambientLayer");
  var mainScreen = document.getElementById("s-main");
  if (!layer || !mainScreen) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------
     0. 색 4가지 — 차분한 자연 깃털 색 4계열 (스프라이트 webp 파일)
        초록=올리브 그린 · 분홍=더스티 로즈 · 빨강=벽돌빛 로빈 레드 · 파랑=슬레이트 블루
     --------------------------------------------------------------- */
  var COLORS = ["green", "pink", "red", "blue"];
  var COLOR_KO = { green: "초록", pink: "분홍", red: "빨강", blue: "파랑" };
  var SPRITE_BASE = "assets/ambient/bird-";
  function spriteURL(color, pose) { return "url(\"" + SPRITE_BASE + color + "-" + pose + ".webp\")"; }

  /* ---------------------------------------------------------------
     1. 앉는 자리 — 배경 그림(1670×941)에서 잰 수관 %좌표
        (390 세로 화면에서 좌우 버튼 열 x<11% · x>87.5% 을 피해, 보이는 수관만)
     --------------------------------------------------------------- */
  var PERCHES = [
    /* 왼쪽 분홍 벚꽃나무 (수관 x 12~21, y 42~53) */
    { id: "L-cherry-hi",  x: 15.6, y: 44.9, tree: "왼쪽 벚꽃나무 위" },
    { id: "L-cherry-lo",  x: 14.0, y: 51.0, tree: "왼쪽 벚꽃나무 아래" },
    { id: "L-cherry-rt",  x: 18.4, y: 48.3, tree: "왼쪽 벚꽃나무 오른쪽" },
    { id: "L-cherry-lt",  x: 13.6, y: 47.2, tree: "왼쪽 벚꽃나무 왼쪽" },
    /* 왼쪽 초록나무 (수관 x 24~31, y 44.5~53) — 이벤트 버튼(x 26.1~34.0, y 50.0~55.4)
       왼쪽·위 잎 안쪽. 버튼 바로 위에 걸터앉아 보이던 자리(27.5, 47.8)를 옮겼다. */
    { id: "L-tree-hi",    x: 26.4, y: 45.9, tree: "왼쪽 초록나무 위" },
    { id: "L-tree-lt",    x: 24.2, y: 46.9, tree: "왼쪽 초록나무 왼쪽" },
    /* 오른쪽 초록나무 (수관 x 71~76.5, y 42.5~52) — 등잔(x 74.3~, y 49.8~)과 건물 벽(x~70.2)을 피해 */
    { id: "R-tree-1",     x: 71.8, y: 46.0, tree: "오른쪽 초록나무 왼쪽" },
    { id: "R-tree-top",   x: 73.4, y: 43.8, tree: "오른쪽 초록나무 위" },
    { id: "R-tree-mid",   x: 75.2, y: 46.5, tree: "오른쪽 초록나무 가운데" },
    { id: "R-tree-lo",    x: 72.4, y: 49.5, tree: "오른쪽 초록나무 아래" }
  ];

  /* 처음 앉아 있는 새 7마리 — 초록 2 · 분홍 2 · 빨강 2 · 파랑 1
     (증축해도 안 가려지는 양옆 나무에만: 벚꽃나무에 초록·빨강, 왼쪽 초록나무에 파랑·분홍,
      오른쪽 초록나무에 빨강·분홍·초록) */
  var BIRD_DEFS = [
    { color: "green", perch: 0, scale: 1.00 },
    { color: "red",   perch: 1, scale: 0.97 },
    { color: "blue",  perch: 4, scale: 1.00 },
    { color: "pink",  perch: 5, scale: 0.96 },
    { color: "red",   perch: 7, scale: 0.95 },
    { color: "pink",  perch: 8, scale: 1.00 },
    { color: "green", perch: 9, scale: 0.96 }
  ];

  /* 앉을 때 수관 안에서 조금씩 자리를 벗어나 있는 오프셋(%) — 같은 나무의 새끼들 */
  var PERCH_JITTER = { x: 0.9, y: 0.6 };

  /* 비행 범위 — 수관 높이 언저리. 건물을 건너갈 때만 옥상 위로 호가 올라가므로
     위 한계는 옥상 판 꼭대기(아래 건물 상수)에 맞춰 정해진다. */
  var FLY_Y_MIN = 0.6, FLY_Y_MAX = 56.5;
  var FLY_X_MIN = 3.5, FLY_X_MAX = 96.5;

  /* 건물(증축 층 + 옥상 판) 자리 — extension.css 의 --ext-lift 와 tower.js 의 값.
     · frame[data-ext = 0|1|2|3] → 옥상 판(.ef-roofcap) 꼭대기 y = 32.8% - 8.82% × ext
       (실측: ext 0 → 32.8%, ext 3 → 6.4%)
     · 옥상 판 가로 x 31.2~70.8% (양옆 파라펫 ef-corner 포함 30.5~70.5%).
     · 반대편 나무로 건너가는 비행은 이 꼭대기에서 FLY_CLEARANCE(%)만큼 더 위로
       호를 올려 새가 건물에 걸리지 않고 지붕 위를 넘어간다. */
  var BUILD_X0 = 30.6, BUILD_X1 = 71.0;
  var ROOF_TOP_BASE = 32.8, ROOF_LIFT = 8.82;
  var FLY_CLEARANCE = 4.6;

  var FLY_INTERVAL = [8000, 25000];   /* 앉아서 쉬는 시간(ms) */
  var FLY_SPEED = 25;                 /* %/초 — 참새처럼 빠르게 */
  var MAX_FLYING = 2;                 /* 한 번에 최대 두 마리 */
  var MIN_TAKEOFF_GAP = 1700;         /* 연달아 출발하지 않게(ms) */
  var CHIRP_FILES = ["sfx-bird-1", "sfx-bird-2", "sfx-bird-3"];

  /* ---------------------------------------------------------------
     2. 스프라이트 — <span> 의 CSS background-image (반실사 3D 깃털 webp)
        .bird-perch = 앉은 옆모습(다리 있음, 날개 접음) · .bird-fly = 나는 모습(발 숨김, 날개 펼침)
        <img> 가 아니라서 ambient.js 의 카드 띄우기(IMG)에 걸리지 않는다.
     --------------------------------------------------------------- */

  /* ---------------------------------------------------------------
     3. 판 만들기
     --------------------------------------------------------------- */
  var birdsLayer = document.createElement("div");
  birdsLayer.className = "sgb-birds";
  birdsLayer.id = "sgbBirds";
  birdsLayer.setAttribute("aria-hidden", "true");
  layer.appendChild(birdsLayer);

  /* 스프라이트 8장 미리 받기 — display:none 인 fly 배경은 처음 날 때 받으므로
     미리 받아 두어 첫 비행에 그림이 비는 순간이 없다. (DOM 에 붙이지 않는 Image) */
  COLORS.forEach(function (c) {
    ["perch", "fly"].forEach(function (pose) {
      var pre = new Image();
      pre.src = SPRITE_BASE + c + "-" + pose + ".webp";
    });
  });

  var size = { w: 390, h: 220 };
  function measure() {
    var r = layer.getBoundingClientRect();
    if (r.width > 10 && r.height > 10) { size.w = r.width; size.h = r.height; }
  }
  measure();
  if (window.ResizeObserver) {
    try { new ResizeObserver(function () { measure(); paintAll(); }).observe(layer); } catch (e) {}
  } else {
    window.addEventListener("resize", function () { measure(); paintAll(); });
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }

  var birds = [];
  var autoFly = true;
  var frozen = false;                 /* 검증용: 비행 중 자리를 멈춰 스크린숏을 찍는다 */
  var lastTakeoffAt = -99999;
  var lastT = 0;
  var wasRunning = false;

  BIRD_DEFS.forEach(function (def, i) {
    var el = document.createElement("div");
    el.className = "sgb-bird";
    el.setAttribute("data-bird", String(i));
    el.setAttribute("data-color", def.color);
    el.setAttribute("data-state", "perch");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", COLOR_KO[def.color] + " 새 — 누르면 짹짹");
    el.tabIndex = -1;
    el.style.setProperty("--bird-perch", spriteURL(def.color, "perch"));
    el.style.setProperty("--bird-fly", spriteURL(def.color, "fly"));
    el.innerHTML =
      '<div class="bird-inner">' +
        '<span class="bird-sprite bird-perch" aria-hidden="true"></span>' +
        '<span class="bird-sprite bird-fly" aria-hidden="true"></span>' +
        '<span class="bird-note" aria-hidden="true">♪</span>' +
      '</div>' +
      '<span class="bird-hit" aria-hidden="true"></span>';
    /* 앉은 자세 까딱임 — 새마다 주기를 조금씩 다르게 */
    el.style.setProperty("--idle-dur", rand(3.8, 5.6).toFixed(2) + "s");
    el.style.setProperty("--idle-delay", (-rand(0, 4)).toFixed(2) + "s");
    birdsLayer.appendChild(el);

    var p = PERCHES[def.perch];
    var b = {
      i: i, color: def.color, el: el,
      scale: def.scale,
      perchIdx: def.perch,
      homeIdx: def.perch,
      x: p.x + rand(-PERCH_JITTER.x, PERCH_JITTER.x),
      y: p.y + rand(-PERCH_JITTER.y, PERCH_JITTER.y),
      anchorX: p.x, anchorY: p.y,
      state: "perch",
      face: 1, rot: 0, bump: 1,
      nextFlyAt: 0,
      flyT0: 0, flyDur: 0, flyTo: -1,
      fromX: 0, fromY: 0, ctrlX: 0, ctrlY: 0, toX: 0, toY: 0,
      bounces: 2, bobAmp: 0.8,
      chirpTimer: 0, landTimer: 0,
      lastSfx: null
    };
    /* 처음엔 오른쪽(또는 왼쪽)을 번갈아 보고 있게 */
    b.face = i % 2 ? -1 : 1;
    birds.push(b);

    /* 누르기 — 짹짹. 다른 클릭(카드·부지·버튼)으로 번지지 않게 막는다.
       새가 작아져 누름 원(30px)이 이웃 새와 겹치므로, 누른 자리에서 가장 가까운 새를 고른다. */
    el.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    el.addEventListener("pointerup", function (e) { e.stopPropagation(); });
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      e.preventDefault();
      var near = nearestBird(e.clientX, e.clientY);
      chirp(near ? near.b : b);
    });
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });

  /* 누른 자리(clientX/Y)에서 가장 가까운 새 — 겹치는 누름 원 때문에 엉뚱한 새가 반응하지 않게 */
  function nearestBird(clientX, clientY) {
    if (!clientX && !clientY) return null;          /* 키보드·프로그램 클릭은 자기 새 그대로 */
    var best = null, bestD = Infinity;
    for (var i = 0; i < birds.length; i++) {
      var r = birds[i].el.getBoundingClientRect();
      var dx = clientX - (r.left + r.width / 2), dy = clientY - (r.top + r.height / 2);
      var d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = birds[i]; }
    }
    /* 누름 원(390px에서 30px) 안쪽이면 그 새 — 너무 멀면(합성 클릭) 원래 새 */
    var lim = Math.max(size.w * 0.078, 30) * 0.75;
    return (best && bestD <= lim * lim) ? { b: best, d: Math.sqrt(bestD) } : null;
  }

  function setState(b, state) {
    b.state = state;
    b.el.classList.toggle("is-fly", state === "fly");
    b.el.setAttribute("data-state", state);
  }

  function applyBox(b) {
    b.el.style.transform =
      "translate3d(" + (b.x * size.w / 100).toFixed(2) + "px," + (b.y * size.h / 100).toFixed(2) + "px,0) " +
      "translate(-50%,-50%) rotate(" + b.rot.toFixed(2) + "deg) " +
      "scale(" + (b.face * b.scale * b.bump).toFixed(3) + "," + (b.scale * b.bump).toFixed(3) + ")";
  }
  function paintAll() { for (var i = 0; i < birds.length; i++) applyBox(birds[i]); }

  /* ---------------------------------------------------------------
     4. 동작 — 앉기 / 날아가기 / 짹짹
     --------------------------------------------------------------- */
  function scheduleNext(b, now, first) {
    b.nextFlyAt = now + (first ? rand(2500, 9500) : rand(FLY_INTERVAL[0], FLY_INTERVAL[1]));
  }

  function flyingCount() {
    var n = 0;
    for (var i = 0; i < birds.length; i++) if (birds[i].state === "fly") n++;
    return n;
  }

  function pickTarget(b, fromIdx) {
    var from = PERCHES[fromIdx];
    var cands = [];
    for (var i = 0; i < PERCHES.length; i++) {
      if (i === fromIdx) continue;
      var p = PERCHES[i];
      var d = Math.hypot(p.x - from.x, p.y - from.y);
      if (d < 1.8) continue;                 /* 사실상 같은 자리는 제외 */
      /* 다른 새가 앉아 있는 자리는 비켜 간다 */
      var taken = false;
      for (var j = 0; j < birds.length; j++) {
        var o = birds[j];
        if (o !== b && o.state === "perch" && o.perchIdx === i) { taken = true; break; }
      }
      if (taken) continue;
      cands.push({ i: i, d: d });
    }
    if (!cands.length) return (fromIdx + 1) % PERCHES.length;
    /* 70%는 같은 쪽 나무 자리(22% 안 — 가지 사이를 짧게 훌쩍),
       나머지는 화면 건너편 나무로(건물 위를 높게 넘어간다) */
    var near = cands.filter(function (c) { return c.d < 22; });
    if (near.length && Math.random() < 0.7) return near[Math.floor(Math.random() * near.length)].i;
    var far = cands.filter(function (c) { return c.d >= 22; }).sort(function (a, c) { return a.d - c.d; });
    if (far.length) return far[Math.floor(Math.random() * Math.min(far.length, 2))].i;
    cands.sort(function (a, c) { return a.d - c.d; });
    return cands[0].i;
  }

  /* 현재 증축 수(frame[data-ext])로 옥상 판 꼭대기 y(%)를 구한다 — ext 0 → 32.8, 3 → 6.4 */
  function roofTopNow() {
    var frame = mainScreen.querySelector(".frame");
    var ext = frame ? parseInt(frame.getAttribute("data-ext") || "0", 10) : 0;
    if (!(ext >= 0 && ext <= 3)) ext = 0;
    return ROOF_TOP_BASE - ROOF_LIFT * ext;
  }

  /* 베지어 호가 건물 가로 범위(x 30.6~71.0%)를 지나는 구간의 가장 높은 지점(가장 작은 y%).
     건물 범위를 아예 안 지나면 null. */
  function curveMinYInBuilding(sx, sy, cx, cy, tx, ty) {
    var minY = Infinity, hit = false;
    for (var s = 0; s <= 60; s++) {
      var t = s / 60, q = 1 - t;
      var x = q * q * sx + 2 * q * t * cx + t * t * tx;
      if (x < BUILD_X0 || x > BUILD_X1) continue;
      hit = true;
      var y = q * q * sy + 2 * q * t * cy + t * t * ty;
      if (y < minY) minY = y;
    }
    return hit ? minY : null;
  }

  function startFlight(b, targetIdx, now, durMs) {
    var to = PERCHES[targetIdx];
    var tx = to.x + rand(-PERCH_JITTER.x, PERCH_JITTER.x);
    var ty = to.y + rand(-PERCH_JITTER.y, PERCH_JITTER.y);
    var sx = b.x, sy = b.y;
    var dx = tx - sx, dy = ty - sy;
    var dist = Math.hypot(dx, dy);
    /* 곡선 호 — 중간점 위로 솟았다가 내려앉는다.
       짧은 가지 옮김은 작은 호, 먼 길은 크게 솟는 호(건물을 넘을 때는 아래에서 더 올린다) */
    var arc = clamp(1.2 + dist * 0.16, 1.2, 9.5);
    var mx = (sx + tx) / 2 + dx * 0.08;
    var cy = (sy + ty) / 2 - arc;
    /* 건물을 건너갈 때 — 증축으로 올라간 옥상 판 꼭대기보다 FLY_CLEARANCE 만큼 위로 호를 올린다 */
    var roofTop = roofTopNow();
    var minY = curveMinYInBuilding(sx, sy, mx, cy, tx, ty);
    if (minY !== null) {
      for (var it = 0; it < 120 && minY > roofTop - FLY_CLEARANCE; it++) {
        cy -= 1.2;
        minY = curveMinYInBuilding(sx, sy, mx, cy, tx, ty);
      }
    }
    b.fromX = sx; b.fromY = sy;
    b.ctrlX = mx; b.ctrlY = cy;
    b.toX = tx; b.toY = ty;
    b.flyTo = targetIdx;
    b.flyT0 = now;
    b.flyDur = durMs || Math.round(clamp(dist / FLY_SPEED + 0.3, 0.55, 2.7) * 1000);
    b.bounces = Math.max(2, Math.round(b.flyDur / 1000 * 2.6));
    b.bobAmp = clamp(0.5 + dist * 0.006, 0.5, 0.75);
    b.face = dx >= 0 ? 1 : -1;
    b.rot = 0; b.bump = 1;
    setState(b, "fly");
    el_landClear(b);
    lastTakeoffAt = now;
    applyBox(b);
    return b;
  }

  function el_landClear(b) {
    if (b.landTimer) { clearTimeout(b.landTimer); b.landTimer = 0; }
    b.el.classList.remove("is-land");
  }

  function finishFlight(b, now) {
    var p = PERCHES[b.flyTo];
    b.perchIdx = b.flyTo;
    b.anchorX = p.x; b.anchorY = p.y;
    b.x = b.toX; b.y = b.toY;
    b.rot = 0; b.bump = 1;
    setState(b, "perch");
    applyBox(b);
    /* 내려앉는 순간 살짝 눌리는 연출 */
    b.el.classList.remove("is-land");
    void b.el.offsetWidth;
    b.el.classList.add("is-land");
    b.landTimer = window.setTimeout(function () {
      b.el.classList.remove("is-land");
      b.landTimer = 0;
    }, 380);
    scheduleNext(b, now, false);
  }

  function perchAll() {
    var now = performance.now();
    for (var i = 0; i < birds.length; i++) {
      var b = birds[i];
      var p = PERCHES[b.homeIdx];
      el_landClear(b);
      setState(b, "perch");
      b.perchIdx = b.homeIdx;
      b.anchorX = p.x; b.anchorY = p.y;
      b.x = p.x; b.y = p.y;
      b.face = i % 2 ? -1 : 1;
      b.rot = 0; b.bump = 1;
      scheduleNext(b, now, true);
      applyBox(b);
    }
    return list();
  }

  function chirp(b) {
    var name = CHIRP_FILES[Math.floor(Math.random() * CHIRP_FILES.length)];
    var played = false;
    try {
      if (window.SGBAudio && window.SGBAudio.sfx) { window.SGBAudio.sfx(name, { gain: 1.4 }); played = true; }
    } catch (e) {}
    b.lastSfx = name;
    /* 폴짝 + 음표 — 애니메이션을 처음부터 다시 */
    b.el.classList.remove("is-chirp");
    void b.el.offsetWidth;
    b.el.classList.add("is-chirp");
    if (b.chirpTimer) clearTimeout(b.chirpTimer);
    b.chirpTimer = window.setTimeout(function () {
      b.el.classList.remove("is-chirp");
      b.chirpTimer = 0;
    }, 820);
    return { sfx: name, played: played };
  }

  /* ---------------------------------------------------------------
     5. 프레임 루프 — 메인 화면이 활성일 때만 돈다
     --------------------------------------------------------------- */
  function isRunning() {
    return mainScreen.classList.contains("is-active") && !document.hidden;
  }

  function tick(now) {
    if (frozen) return;
    if (reduceMotion.matches) {
      /* 움직임 줄이기 — 앉은 자리 그대로. (혹시 날고 있던 새가 있으면 내려앉힌다) */
      for (var r = 0; r < birds.length; r++) {
        if (birds[r].state === "fly") finishFlight(birds[r], now);
      }
      return;
    }
    for (var i = 0; i < birds.length; i++) {
      var b = birds[i];
      if (b.state === "perch") {
        if (autoFly && now >= b.nextFlyAt) {
          if (flyingCount() >= MAX_FLYING || now - lastTakeoffAt < MIN_TAKEOFF_GAP) {
            b.nextFlyAt = now + rand(800, 2200);
          } else {
            startFlight(b, pickTarget(b, b.perchIdx), now);
          }
        }
        continue;
      }
      /* fly */
      var p = (now - b.flyT0) / b.flyDur;
      if (p >= 1) { finishFlight(b, now); continue; }
      var e = smooth(p);
      var q = 1 - e;
      var x = q * q * b.fromX + 2 * q * e * b.ctrlX + e * e * b.toX;
      var y = q * q * b.fromY + 2 * q * e * b.ctrlY + e * e * b.toY;
      /* 참새의 잔물결 같은 작은 오르내림 — 출발·착지에선 사라진다 */
      var edge = Math.min(1, Math.sin(Math.PI * p) * 2.4);
      y += Math.sin(p * Math.PI * 2 * b.bounces) * b.bobAmp * edge;
      /* 중간에 살짝 가까워지는 느낌(원근) */
      var bump = 1 + 0.07 * Math.sin(Math.PI * p);
      /* 진행 방향 기울기 — 베지어 접선(오르면 들리고 내려오면 숙인다) */
      var tanX = 2 * (1 - p) * (b.ctrlX - b.fromX) + 2 * p * (b.toX - b.ctrlX);
      var tanY = 2 * (1 - p) * (b.ctrlY - b.fromY) + 2 * p * (b.toY - b.ctrlY);
      var ang = Math.atan2(tanY, Math.max(1e-3, Math.abs(tanX))) * 180 / Math.PI;
      b.x = clamp(x, FLY_X_MIN, FLY_X_MAX);
      b.y = clamp(y, FLY_Y_MIN, FLY_Y_MAX);
      b.bump = bump;
      b.rot = clamp(ang * 0.5, -24, 24) * b.face;
      applyBox(b);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;
    if (!isRunning()) { wasRunning = false; return; }
    if (!wasRunning) {
      wasRunning = true;
      dt = 0;
      for (var i = 0; i < birds.length; i++) scheduleNext(birds[i], now, true);
    }
    if (dt <= 0) return;
    tick(now);
  }

  /* 처음 배치 — 메인 화면이 아니어도 자리는 잡아 둔다 */
  (function init() {
    var now = performance.now();
    for (var i = 0; i < birds.length; i++) {
      scheduleNext(birds[i], now, true);
      applyBox(birds[i]);
    }
  })();
  requestAnimationFrame(frame);

  window.addEventListener("resize", function () { measure(); paintAll(); });
  document.addEventListener("visibilitychange", function () { lastT = 0; });

  /* ---------------------------------------------------------------
     6. 테스트·디버그 훅
     --------------------------------------------------------------- */
  function list() {
    return birds.map(function (b) {
      var r = b.el.getBoundingClientRect();
      return {
        i: b.i, color: b.color, state: b.state,
        x: +b.x.toFixed(2), y: +b.y.toFixed(2), rot: +b.rot.toFixed(2),
        perch: b.perchIdx, target: b.flyTo, face: b.face, scale: b.scale,
        sfx: b.lastSfx,
        rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }
      };
    });
  }

  window.SGBBirds = {
    list: list,
    perches: function () { return PERCHES.map(function (p) { return { id: p.id, x: p.x, y: p.y }; }); },
    /* 현재 증축 수로 본 옥상 판 꼭대기 y(%) — 검증·디버그용 */
    roofTop: function () { return roofTopNow(); },
    /* i번 새를 targetIdx 수관으로 즉시 날려 보낸다(없으면 알아서 고른 곳) */
    fly: function (i, targetIdx, durMs) {
      var b = birds[i];
      if (!b) return null;
      var t = (targetIdx == null) ? pickTarget(b, b.perchIdx) : targetIdx;
      if (t === b.perchIdx) t = pickTarget(b, b.perchIdx);
      startFlight(b, t, performance.now(), durMs);
      return list()[i];
    },
    perchAll: perchAll,
    /* i번 새를 누른 것과 같은 반응(짹짹 + 폴짝) */
    chirp: function (i) { return birds[i] ? chirp(birds[i]) : null; },
    /* 자동 비행 켜기/끄기 */
    auto: function (on) { autoFly = !!on; return autoFly; },
    /* 검증용 — on이면 그 자리에서 멈춘다. 비행 중 자세를 그대로 찍을 때 쓴다 */
    freeze: function (on) { frozen = !!on; return frozen; }
  };
})();
