/* =========================================================================
   🎸 메인 화면 버스킹 — 728 버스 정류장 옆 보도의 거리 공연
   -------------------------------------------------------------------------
   2026-12-18 현민 님 통화
     "버스 옆으로 공간 하나 남거든"
     "버스킹 하는 그 사람들 하나 만들어 놓고, 거기다 공연하는 모습을 찍게 할까?"
     "이거는 좀 장사랑 관련 없는 길 하는 건데."
     "사람들 좀 구경하고 있는 걸로."
     "또 움직이는 모습으로."

   · 장사·매출과 무관한 거리 분위기 연출이다. 수익·경제 계산에 손대지 않는다.
   · 낮에는 어쿠스틱 기타 듀오, 밤에는 루프스테이션(기타로 리듬을 쌓고 그 위에
     노래) 팀이 선다. 시간대 판정과 is-night 클래스는 ambient.js가 이미 하고
     있으므로 이 파일은 그 클래스만 따라간다(busking.css의 팀 교대 규칙).
   · 움직임
       ① 기타를 치는 손 — 두 프레임 스프라이트를 8분의 1초마다 번갈아 바꾼다
       ② 몸 흔들기·발장단·고개 — CSS 키프레임(busking.css)
       ③ 밤에는 발밑 무대 불빛과 루프 페달 LED가 깜박인다
   · 좌표는 그림(1670×941) 기준 %다. x는 가로 위치, foot은 그 자리에서 잰
     발 높이(절대 %)다 — 배경의 도로 사선(가로 100%당 5%p)에 맞춰 잰 값이라
     ambient.js의 yAt() 같은 보정이 필요 없다.
   · ambient.js의 레이어(#ambientLayer) 맨 뒤에 붙는다 — 이 그림은 원래 행인이
     버스·차보다 위에 그려지는 방식이라(지나가는 사람이 늘 보이게) 공연자도 같은
     규칙을 따른다. 통째로 pointer-events:none 이라 버튼·시민 클릭을 막지 않는다.
   ========================================================================= */
(function () {
  "use strict";

  var layer = document.getElementById("ambientLayer");
  var main = document.getElementById("s-main");
  if (!layer || !main) return;
  if (layer.querySelector(".bk-root")) return;      /* 두 번 그리지 않는다 */

  var SPRITE = "assets/busking/";
  var ART_W = 1670;                                 /* 배경 원화 가로(px) */
  function widthPct(h, aspect) { return (100 * h * aspect) / ART_W; }

  /* ---------------------------------------------------------------
     0. 배치 — 자리는 728 버스가 서는 정류장 바로 옆 보도다.
        정류장 부스는 그림 x 82~97%, 바닥 84%이고, 버스가 정차하면 x 76~91%를
        차지한다. 그래서 공연 자리는 부스 왼쪽, 버스 앞머리 옆(x 67~76%)의
        보도로 잡았다 — 버스가 서 있어도 가려지지 않는 자리다.
        앞 보도의 연석은 x=70에서 86.5%라 공연자 발은 그 위(86.35%)에 둔다.
        x는 그림 가로 %, foot은 그 자리의 발 높이(절대 %)다.
     --------------------------------------------------------------- */
  var SPOT = { x: 72.1 };

  /* 2026-12-18 현민 님 — "위치가 버스 정류장이랑 건물 사이로 돼 있는데, 우측에 공터같이
     돼 있는 데 있어. 메뉴로 보여지는 부분, 거기로 옮겨 줘."
     공연 자리만 오른쪽 공터로 옮긴다. 부스(80.5~91.3%) 오른쪽 빈 보도가 새 자리다.
     좌표는 아래 표 그대로 두고, 그릴 때 이 값만 더한다 — 되돌리려면 SHIFT_X 를 0 으로. */
  var SHIFT_X = 20;                                  /* 오른쪽으로 옮기는 거리(%p) */
  var LIFT = 8;                                      /* 위쪽 공터(테라스)로 올리는 높이(%p) */
  var SCALE = 0.80;                                  /* 한 단 뒤로 물러난 자리라 조금 작게 */
  var SLOPE = 0.05;                                  /* 도로 사선 — 가로 100%당 5%p */
  function sx(x) { return x + SHIFT_X; }
  function sf(foot) { return foot + SHIFT_X * SLOPE - LIFT; }
  function sw(w) { return w * SCALE; }

  /* 낮 — 어쿠스틱 기타 듀오. 두 사람이 마주 보게 왼쪽은 오른쪽을, 오른쪽은 왼쪽을 본다. */
  var DAY = [
    /* 남자 · 데님 재킷 · 통기타 — 오른쪽을 본다 */
    { sprite: ["busker-day-g1-a.webp", "busker-day-g1-b.webp"], aspect: 0.603,
      h: 102, x: 70.9, foot: 86.35, flip: false, sway: 1.9 },
    /* 여자 · 노란 니트 · 작은 통기타 — 왼쪽을 본다(그림이 이미 왼쪽을 봐 뒤집지 않는다) */
    { sprite: ["busker-day-g2-a.webp", "busker-day-g2-b.webp"], aspect: 0.587,
      h: 111, x: 73.6, foot: 86.45, flip: false, sway: 2.15 }
  ];
  /* 낮 소품 — 통기타라 앰프 없이 기타 케이스만 펴 놓는다 */
  var DAY_PROPS = [
    { sprite: "busker-case.webp", aspect: 1.230, h: 25, x: 72.2, foot: 87.4, cls: "case" }
  ];

  /* 밤 — 루프스테이션. 기타로 리듬을 쌓고 그 위에 노래를 얹는다. */
  var NIGHT = [
    /* 루프를 쌓는 기타 — 마이크 스탠드까지 그림에 들어 있다 */
    { sprite: ["busker-night-g-a.webp", "busker-night-g-b.webp"], aspect: 0.580,
      h: 104, x: 70.7, foot: 86.35, flip: false, sway: 3.6 },
    /* 보컬 — 손에 든 마이크로 노래한다 */
    { sprite: ["busker-night-v-a.webp", "busker-night-v-b.webp"], aspect: 0.840,
      h: 113, x: 73.5, foot: 86.5, flip: false, sway: 4.2 }
  ];
  var NIGHT_PROPS = [
    { sprite: "busker-loop.webp", aspect: 1.917, h: 13, x: 70.9, foot: 87.2, cls: "loop" }
  ];

  /* 구경꾼 — 뒷모습 시민 셋. 공연자 앞을 가리지 않게 좌우로 비켜 서서 본다. */
  var CROWD = [
    /* 왼쪽 앞 — 후드티 남자 */
    { sprite: "busker-fan-a.webp", aspect: 0.397, h: 92, x: 68.4, foot: 86.9, flip: false, sway: 5.2 },
    /* 오른쪽 앞 — 박수 치는 여자 */
    { sprite: "busker-fan-b.webp", aspect: 0.377, h: 90, x: 75.5, foot: 86.95, flip: false, sway: 6.1 },
    /* 왼쪽 뒤 — 한 손 든 여자, 조금 작게 뒤에 */
    { sprite: "busker-fan-c.webp", aspect: 0.467, h: 82, x: 66.9, foot: 86.1, flip: false, sway: 5.6 }
  ];

  /* 음표 — 공연자 머리 위로 떠오른다. foot 은 음표가 시작하는 높이(%). */
  var NOTES = [
    { x: 70.4, foot: 74.0, size: 2.8, dur: 4.4, delay: 0 },
    { x: 74.0, foot: 73.7, size: 2.4, dur: 5.1, delay: -1.6 },
    { x: 72.2, foot: 73.1, size: 2.0, dur: 4.8, delay: -2.9 }
  ];

  /* ---------------------------------------------------------------
     1. DOM 만들기
     --------------------------------------------------------------- */
  var root = document.createElement("div");
  root.className = "bk-root";
  root.setAttribute("aria-hidden", "true");

  function makeTeam(cls) {
    var t = document.createElement("div");
    t.className = "bk-team " + cls;
    root.appendChild(t);
    return t;
  }
  /* 2026-12-18 현민 님 — 공연자 뒤쪽에 스피커 하나만 둔다 */
  var backSpeaker = { sprite: "busker-amp.webp", aspect: 0.783, h: 40, x: 72.1, foot: 85.4, cls: "amp bk-speaker-back" };
  var dayTeam = makeTeam("bk-day");
  var nightTeam = makeTeam("bk-night");

  /* 공연자 한 명 — .bk-actor 안에 두 프레임 그림을 겹쳐 두고 클래스로 바꾼다 */
  function addPerformer(parent, p, i) {
    var w = sw(widthPct(p.h, p.aspect));
    var el = document.createElement("div");
    el.className = "bk-actor bk-performer" + (p.flip ? " flip" : "");
    el.style.left = sx(p.x) + "%";
    el.style.width = w.toFixed(3) + "%";
    el.style.bottom = (100 - sf(p.foot)).toFixed(2) + "%";
    el.innerHTML =
      '<div class="bk-art" style="animation-duration:' + p.sway + 's;animation-delay:' + (-i * 0.37).toFixed(2) + 's">' +
        '<img class="bk-f1" src="' + SPRITE + p.sprite[0] + '" alt="" draggable="false" decoding="async">' +
        (p.sprite[1] ? '<img class="bk-f2" src="' + SPRITE + p.sprite[1] + '" alt="" draggable="false" decoding="async">' : '') +
      '</div>';
    parent.appendChild(el);
    return el;
  }

  function addProp(parent, p) {
    var w = sw(widthPct(p.h, p.aspect));
    var el = document.createElement("div");
    el.className = "bk-prop bk-" + (p.cls || "prop");
    el.style.left = sx(p.x) + "%";
    el.style.width = w.toFixed(3) + "%";
    el.style.bottom = (100 - sf(p.foot)).toFixed(2) + "%";
    el.innerHTML = '<img src="' + SPRITE + p.sprite + '" alt="" draggable="false" decoding="async">';
    parent.appendChild(el);
    return el;
  }

  addProp(root, backSpeaker);
  root.insertBefore(root.lastChild, dayTeam);
  DAY.forEach(function (p, i) { addPerformer(dayTeam, p, i); });
  DAY_PROPS.forEach(function (p) { addProp(dayTeam, p); });
  NIGHT.forEach(function (p, i) { addPerformer(nightTeam, p, i + 2); });
  NIGHT_PROPS.forEach(function (p) { addProp(nightTeam, p); });

  /* 밤 무대 불빛 — 공연자 발밑에 따뜻한 빛이 번진다 */
  var glow = document.createElement("div");
  glow.className = "bk-glow";
  glow.style.left = sx(SPOT.x) + "%";
  glow.style.width = (15 * SCALE) + "%";
  glow.style.height = (7.5 * SCALE) + "%";
  glow.style.bottom = (100 - sf(87.4)).toFixed(2) + "%";
  nightTeam.appendChild(glow);

  /* 2026-12-18 현민 님 — 야간에는 위에서 내리쬐는 따뜻한 버스킹 무대 조명도 추가 */
  var spot = document.createElement("div");
  spot.className = "bk-spot";
  spot.style.left = sx(SPOT.x) + "%";
  spot.style.width = (18 * SCALE) + "%";
  spot.style.height = (20 * SCALE) + "%";
  spot.style.bottom = (100 - sf(86.8)).toFixed(2) + "%";
  nightTeam.insertBefore(spot, nightTeam.firstChild);
  var lamp = addProp(nightTeam, { sprite: "busker-light.webp", aspect: 0.720, h: 48, x: 69.2, foot: 85.5, cls: "lamp bk-speaker-back" });
  nightTeam.insertBefore(lamp, spot.nextSibling);

  /* 루프 페달 LED — 페달 위에 작은 점 두 개를 얹어 번갈아 깜박인다 */
  [["", 0], ["alt", 0.55]].forEach(function (l) {
    var led = document.createElement("i");
    led.className = "bk-led " + l[0];
    led.style.left = (sx(70.9) - 0.75 + l[1]) + "%";
    led.style.bottom = (100 - 87.4).toFixed(2) + "%";
    nightTeam.appendChild(led);
  });

  /* 루프가 도는 표시 — 페달 자리에서 고리가 2.6초마다 퍼진다 */
  [0, 0.87, 1.74].forEach(function (d) {
    var r = document.createElement("i");
    r.className = "bk-ripple";
    r.style.left = sx(70.9) + "%";
    r.style.width = "7%";
    r.style.height = "3.2%";
    r.style.bottom = (100 - sf(87.55)).toFixed(2) + "%";
    r.style.animationDelay = d + "s";
    nightTeam.appendChild(r);
  });

  /* 음표 — 팀마다 따로 떠오르게 두 팀 모두에 만든다 */
  function addNotes(parent, offset) {
    NOTES.forEach(function (n, i) {
      var s = document.createElement("span");
      s.className = "bk-note" + (i % 2 ? " n2" : "");
      s.textContent = i % 2 ? "♩" : "♪";
      s.style.left = (sx(n.x) + offset) + "%";
      s.style.bottom = (100 - sf(n.foot)).toFixed(2) + "%";
      s.style.fontSize = n.size + "cqw";
      s.style.animationDuration = n.dur + "s";
      s.style.animationDelay = n.delay + "s";
      parent.appendChild(s);
    });
  }
  addNotes(dayTeam, 0);
  addNotes(nightTeam, 0);

  /* 구경꾼 — 팀이 바뀌어도 계속 서서 본다 */
  var crowd = document.createElement("div");
  crowd.className = "bk-crowd";
  CROWD.forEach(function (p, i) {
    var w = sw(widthPct(p.h, p.aspect));
    var el = document.createElement("div");
    el.className = "bk-actor bk-fan" + (p.flip ? " flip" : "");
    el.style.left = sx(p.x) + "%";
    el.style.width = w.toFixed(3) + "%";
    el.style.bottom = (100 - sf(p.foot)).toFixed(2) + "%";
    el.innerHTML = '<div class="bk-art" style="animation-duration:' + p.sway +
      's;animation-delay:' + (-i * 1.1).toFixed(2) + 's">' +
      '<img src="' + SPRITE + p.sprite + '" alt="" draggable="false" decoding="async"></div>';
    crowd.appendChild(el);
  });
  root.appendChild(crowd);

  /* 레이어 맨 뒤(=가장 앞)에 넣는다 — 이 거리 그림은 원래 행인이 버스·차보다
     위에 그려지는 방식이라(지나가는 사람이 늘 보이게), 공연자도 같은 규칙을 따른다.
     지나가는 행인이 공연자를 통째로 가리지 않는다. */
  layer.appendChild(root);

  /* ---------------------------------------------------------------
     2. 두 프레임 교체 — 8분의 1초마다 손이 오르내린다
     --------------------------------------------------------------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var two = false;

  function applyMotion() {
    if (reduceMotion.matches) {
      root.classList.remove("bk-frame2");
      two = false;
    }
  }
  reduceMotion.addEventListener ? reduceMotion.addEventListener("change", applyMotion) : null;

  /* 2026-12-18 현민 님 — 공연자는 고정, 관객만 CSS로 아주 조금씩 움직인다. */
  applyMotion();

  /* 다른 스크립트·테스트가 상태를 볼 수 있게 아주 작은 훅만 남긴다 */
  window.SGBBusking = {
    root: root,
    spot: SPOT,
    day: DAY.length,
    night: NIGHT.length,
    crowd: CROWD.length,
    team: function () { return main.classList.contains("is-night") ? "night" : "day"; }
  };
})();
