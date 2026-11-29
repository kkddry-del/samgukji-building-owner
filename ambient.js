/* =========================================================================
   메인 화면 앰비언트 레이어 — 움직이는 차량·버스·시민과 랜덤 말풍선
   -------------------------------------------------------------------------
   · 배경 그림(assets/main-design-clean.webp)은 사람·차가 지워진 빈 거리다.
     이 파일이 그 위에 assets/ambient/*.webp 일러스트 스프라이트를 얹어 움직인다.
     스프라이트는 모두 원본 그림(main-design.webp)의 화풍으로 그린 측면 일러스트를
     흰 배경에서 오려 낸 투명 WebP다. 오른쪽을 바라보고 있고, 반대 차선은 CSS로 뒤집는다.
   · 레이어 전체가 pointer-events:none 이라 버튼·층·부지 클릭을 가로막지 않는다.
   · 좌표는 모두 그림(1670×941) 기준 % — .frame 비율이 바뀌어도 같이 따라간다.
     스프라이트 크기는 '그림에서의 높이(px)'로 정하고, 종횡비로 너비 %를 계산한다.
   · 좌표 기준(모두 그림에서 잰 값)
       도로           : 78.8% ~ 97.2%   (연석 78.8% · 인도 쪽 점선 82.1% · 노란 중앙선 85.6%
                                      · 카메라 쪽 점선 89.2%)
       정류장 차선     : 바퀴 81.5%      인도에 붙은 차선 — 728 버스가 서는 자리
       인도 쪽 안쪽 차선: 바퀴 84.6%
       카메라 쪽 차선  : 바퀴 87.3%
       보도블록      : 63% ~ 78.8%     (앞줄·가운데줄·뒷줄 세 줄로 걷는다.
                                     앞줄은 화단(74%부터)에 걸리지 않게 73.3%에 둔다)
       버스정류장     : 부스 가로 80.5~91.3%(x 1345~1525px), 지붕 57.9%, 바닥 72.2%
       정류장 대기 자리: x 83.9%, 발 74.4%  (부스 벤치 바로 앞 인도)
       버스 문 앞      : x 86.1%, 발 74.7%  (728 버스 앞문이 오는 인도)
     우측통행이라 인도(화면 위)에 붙은 두 차선은 오른쪽→왼쪽, 노란 중앙선을 건너
     카메라 쪽 차선은 왼쪽→오른쪽으로 달린다. 그래서 728 버스는 화면 오른쪽에서
     들어와 정류장 차선을 따라 왼쪽으로 달리다 정류장에 서고, 문은 인도 쪽을 향한다
     (스프라이트를 뒤집어 왼쪽을 보게 한다). 승하차 뒤 다시 왼쪽으로 떠난다.
     같은 차선 차량은 앞차와 간격을 지켜 순서가 뒤집히거나 겹치지 않는다
     (버스가 정차하면 뒤차도 그 뒤에 선다).
   ========================================================================= */
(function () {
  "use strict";

  var layer = document.getElementById("ambientLayer");
  var mainScreen = document.getElementById("s-main");
  if (!layer || !mainScreen) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var ART_W = 1670;   /* 그림 원본 가로(1670×941) — 높이(px)를 % 너비로 바꿀 때 쓴다 */
  var SPRITE = "assets/ambient/";

  /* 그림 속 높이(px)와 스프라이트 종횡비로 화면 너비 %를 계산한다. */
  function widthPct(heightPx, aspect) {
    return (100 * heightPx * aspect) / ART_W;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dirEase(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------------------------------------------------------------
     0. 버스정류장 — 기다리는 자리·버스 문 앞 자리
        부스는 오른쪽(80.5~91.3%), 바닥은 72.2%. 인도는 그 아래 74~76%다.
        728 버스는 인도에 붙은 정류장 차선(바퀴 81.5%)에 서고, 왼쪽을 보게
        뒤집으면 앞문이 전체 폭의 16%(왼쪽 끝에서)에 온다.
     --------------------------------------------------------------- */
  var STOP_WAIT = { x: 83.9, base: 74.4 };   /* 부스 벤치 앞 — 기다리는 자리 */
  var STOP_DOOR = { x: 86.1, base: 74.7 };   /* 버스 앞문 앞 — 타고 내리는 자리 */
  var STOP_H = 100;                          /* 그림 속 키(px) — 보도 앞줄과 같은 크기 */

  var BUS_STOP_X = 91.1;     /* 정차할 때 버스 중심 x(%) — 앞문이 86.1%에 온다 */
  var BUS_BRAKE = 10;        /* 정차 지점 앞 이만큼(%)에서부터 감속 */
  var BUS_DWELL = 2.2;       /* 정차 시간(초) */
  var LANE_LOOP = 130;       /* 차선 순환 길이(%) — 화면 밖에서 다시 들어온다 */
  var MIN_GAP = 17;          /* 같은 차선 앞차와 최소 중심 간격(%) — 버스·승용차 범퍼 사이 6%가 남는다 */

  /* 차선별 바퀴 높이(%) — 그림에서 잰 도로 표시(연석 78.8 · 점선 82.1 · 중앙선 85.6) */
  var LANE_STOP = 81.5;      /* 인도에 붙은 정류장 차선 */
  var LANE_FAR = 84.6;       /* 인도 쪽 안쪽 차선 */
  var LANE_NEAR = 87.3;      /* 노란 중앙선 건너 카메라 쪽 차선 */

  /* ---------------------------------------------------------------
     1. 차량 5종 — 오른쪽을 보고 달리는 측면 스프라이트
        인도 쪽 차선(오른쪽→왼쪽)은 .flip(scaleX(-1))으로 뒤집어 왼쪽을 보게 한다.
        DOM 순서 = 먼 차선부터 → 가까운 차선 차량이 앞 차선 차량을 덮는다.
     --------------------------------------------------------------- */
  var VEHICLES = [
    /* 정류장 차선(인도 쪽) — 오른쪽에서 왼쪽으로. 정차한 버스 뒤에 승용차가 줄을 선다. */
    { src: "bus.webp",       aspect: 3.793, h: 66, x: 94,  dir: -1, speed: 6.0, lane: LANE_STOP, kind: "bus", stop: true },
    { src: "car-white.webp", aspect: 2.721, h: 44, x: 30,  dir: -1, speed: 6.8, lane: LANE_STOP, kind: "car" },
    /* 인도 쪽 안쪽 차선 — 오른쪽에서 왼쪽으로 (조금 작고 높게: 원근) */
    { src: "taxi.webp",      aspect: 2.500, h: 48, x: 58,  dir: -1, speed: 7.2, lane: LANE_FAR },
    { src: "car-white.webp", aspect: 2.721, h: 48, x: 104, dir: -1, speed: 7.2, lane: LANE_FAR },
    /* 카메라 쪽 차선 — 왼쪽에서 오른쪽으로 */
    { src: "car-grey.webp",  aspect: 2.469, h: 58, x: -6,  dir: 1,  speed: 8.0, lane: LANE_NEAR, kind: "car" }
  ];

  /* 시민 스프라이트 — 이름과 종횡비(그림 속 키를 맞출 때 쓴다) */
  var CITIZENS = [
    { sprite: "citizen-1.webp", aspect: 0.613 },
    { sprite: "citizen-2.webp", aspect: 0.567 },
    { sprite: "citizen-3.webp", aspect: 0.563 },
    { sprite: "citizen-4.webp", aspect: 0.547 },
    { sprite: "citizen-5.webp", aspect: 0.540 },
    { sprite: "citizen-6.webp", aspect: 0.607 },
    { sprite: "citizen-7.webp", aspect: 0.587 },
    { sprite: "citizen-8.webp", aspect: 0.600 }
  ];

  /* ---------------------------------------------------------------
     2. 보도블록 세 줄 — 뒷줄은 작고 느리게(먼 느낌), 앞줄은 크고 조금 빠르게.
        같은 줄 사람은 속도가 같아 서로 앞지르지 않고, 줄마다 걷는 방향이 달라
        마주 지나가는 두 줄과 같은 방향으로 흐르는 한 줄이 자연스럽게 섞인다.
     --------------------------------------------------------------- */
  var ROW_MOTION = {
    1: { dir: 1, speed: 1.05 },
    2: { dir: -1, speed: 1.34 },
    3: { dir: 1, speed: 1.62 }
  };

  /* 스프라이트마다 종횡비가 조금씩 달라도 '그림 속 키'는 같게 맞춘다. */
  var PEOPLE = [
    { sprite: "citizen-5.webp", x: 7,  row: 1 },
    { sprite: "citizen-4.webp", x: 41, row: 1 },
    { sprite: "citizen-2.webp", x: 75, row: 1 },

    { sprite: "citizen-1.webp", x: 18, row: 2 },
    { sprite: "citizen-6.webp", x: 54, row: 2 },
    { sprite: "citizen-7.webp", x: 90, row: 2 },

    { sprite: "citizen-3.webp", x: 30, row: 3 },
    { sprite: "citizen-8.webp", x: 66, row: 3 }
  ];

  function aspectOf(sprite) {
    for (var i = 0; i < CITIZENS.length; i++) if (CITIZENS[i].sprite === sprite) return CITIZENS[i].aspect;
    return 0.58;
  }

  /* 줄마다 크기·발 높이를 달리해 원근을 준다. (높이는 그림 941px 기준 픽셀) */
  var ROWS = {
    1: { h: 64, base: 67.2 },
    2: { h: 80, base: 70.4 },
    3: { h: 96, base: 73.3 }
  };

  var actors = [];
  var vehicles = [];
  var busActor = null;

  function place(el, x, widthP, basePct) {
    el.style.left = x + "%";
    el.style.width = widthP + "%";
    el.style.bottom = (100 - basePct) + "%";
  }

  VEHICLES.forEach(function (v, i) {
    var w = widthPct(v.h, v.aspect);
    var el = document.createElement("div");
    el.className = "amb " + (v.kind || "car") + (v.dir < 0 ? " flip" : "");
    el.setAttribute("data-amb", "vehicle-" + i);
    el.innerHTML = '<div class="car-art"><img src="' + SPRITE + v.src +
      '" alt="" draggable="false" decoding="async"></div>';
    /* 서스펜션 진동 — 차마다 박자를 어긋나게 */
    var img = el.querySelector("img");
    img.style.animationDuration = (0.55 + (i % 3) * 0.09).toFixed(2) + "s";
    img.style.animationDelay = (-(i * 0.17)).toFixed(2) + "s";
    layer.appendChild(el);
    place(el, v.x, w, v.lane);
    var actor = {
      el: el, x: v.x, dir: v.dir, speed: v.speed, v: v.speed,
      cruise: v.speed, half: w / 2, kind: "vehicle", bus: !!v.stop,
      lane: v.lane, state: "run", dwellT: 0
    };
    actors.push(actor);
    vehicles.push(actor);
    if (v.stop) busActor = actor;
  });

  /* 차선 묶음 — 같은 차선 차량끼리만 간격을 맞춘다. */
  var laneGroups = [];
  vehicles.forEach(function (a) {
    var g = null;
    for (var i = 0; i < laneGroups.length; i++) if (laneGroups[i].lane === a.lane) g = laneGroups[i];
    if (!g) {
      g = { lane: a.lane, dir: a.dir, members: [] };
      laneGroups.push(g);
    }
    g.members.push(a);
  });

  var bubblePeds = [];

  PEOPLE.forEach(function (p, i) {
    var row = ROWS[p.row];
    var motion = ROW_MOTION[p.row];
    var w = widthPct(row.h, aspectOf(p.sprite));
    var el = document.createElement("div");
    el.className = "amb ped" + (motion.dir < 0 ? " flip" : "");
    el.setAttribute("data-amb", "ped-" + i);
    el.setAttribute("data-row", String(p.row));
    el.innerHTML = '<div class="ped-art"><div class="ped-inner">' +
      '<img src="' + SPRITE + p.sprite + '" alt="" draggable="false" decoding="async"></div></div>' +
      '<div class="bubble" role="presentation"></div>';
    /* 걸음 박자·통통 튀는 리듬을 사람마다 조금씩 어긋나게 */
    var dur = 0.74 + (i % 4) * 0.07;
    var inner = el.querySelector(".ped-inner");
    inner.style.animationDuration = dur + "s";
    inner.style.animationDelay = (-(i * 0.13)).toFixed(2) + "s";
    layer.appendChild(el);
    place(el, p.x, w, row.base);
    var actor = {
      el: el, x: p.x, dir: motion.dir, speed: motion.speed, v: motion.speed,
      half: w / 2, kind: "ped"
    };
    actors.push(actor);
    bubblePeds.push(actor);
  });

  /* ---------------------------------------------------------------
     3. 버스정류장에서 기다리는 시민 — 한 명이 서서 몸을 살짝 흔들고,
        728 버스가 서면 그 사람이 타서 사라지고 다른 사람이 내려 기다린다.
     --------------------------------------------------------------- */
  var stopPed = null;
  var stopHistory = [];        /* 최근에 서 있던 시민 번호 — 바로 다시 서지 않게 */
  var busStopT = -1;          /* 정차 시작 후 경과(초). -1 = 정차 아님 */

  function setStopPos(x, base) {
    stopPed.el.style.left = x + "%";
    stopPed.el.style.bottom = (100 - base) + "%";
  }

  function setStopLook(moving, faceLeft, opacity) {
    var el = stopPed.el;
    if (el.classList.contains("moving") !== !!moving) el.classList.toggle("moving", !!moving);
    if (el.classList.contains("flip") !== !!faceLeft) el.classList.toggle("flip", !!faceLeft);
    var o = opacity.toFixed(3);
    if (el.style.opacity !== o) el.style.opacity = o;
  }

  function pickStopCitizen(notIndex) {
    var i, guard = 0;
    do {
      i = Math.floor(Math.random() * CITIZENS.length);
      guard++;
    } while (guard < 20 && (i === notIndex || stopHistory.indexOf(i) >= 0));
    return i;
  }

  function applyStopSprite() {
    var c = CITIZENS[stopPed.index];
    stopPed.img.setAttribute("src", SPRITE + c.sprite);
    stopPed.el.style.width = widthPct(STOP_H, c.aspect) + "%";
    /* 최근 두 명은 다시 서지 않게 기억한다 */
    stopHistory.push(stopPed.index);
    if (stopHistory.length > 2) stopHistory.shift();
  }

  function resetStopPed() {
    stopPed.el.classList.remove("moving");
    stopPed.el.classList.remove("flip");      /* 버스가 오는 오른쪽을 바라본다 */
    stopPed.el.style.opacity = "1";
    setStopPos(STOP_WAIT.x, STOP_WAIT.base);
    stopPed.swapped = false;
  }

  function makeStopPed() {
    var idx = pickStopCitizen(-1);
    var el = document.createElement("div");
    el.className = "amb ped stop";
    el.setAttribute("data-amb", "busstop");
    el.innerHTML = '<div class="ped-art"><div class="ped-inner">' +
      '<img src="' + SPRITE + CITIZENS[idx].sprite + '" alt="" draggable="false" decoding="async"></div></div>' +
      '<div class="bubble" role="presentation"></div>';
    layer.appendChild(el);
    stopPed = {
      el: el,
      img: el.querySelector("img"),
      bubble: el.querySelector(".bubble"),
      inner: el.querySelector(".ped-inner"),
      index: idx,
      swapped: false
    };
    stopPed.inner.style.animationDelay = (-rand(0, 4.6)).toFixed(2) + "s";
    stopPed.img.style.animationDelay = (-rand(0, 2.4)).toFixed(2) + "s";
    el.style.width = widthPct(STOP_H, CITIZENS[idx].aspect) + "%";
    resetStopPed();
  }

  /* 정차 중 승하차 연출 — 버스가 서 있는 2.2초 동안 한 번만 흐른다.
     버스는 오른쪽에서 와서 정류장 차선에 서므로, 기다리던 사람은 오른쪽(버스 앞문
     쪽)으로 걸어가 타고, 문에서 내린 사람은 왼쪽 대기 자리로 걸어온다. */
  function applyStopSeq(e) {
    if (e < 0.5) {
      /* ① 기다리던 사람이 오른쪽 버스 앞문 쪽으로 걸어가 탑승 */
      var t = dirEase(e / 0.5);
      setStopPos(lerp(STOP_WAIT.x, STOP_DOOR.x, t), lerp(STOP_WAIT.base, STOP_DOOR.base, t));
      setStopLook(true, false, 1);
    } else if (e < 0.8) {
      /* ② 문 앞에서 사라진다 */
      setStopPos(STOP_DOOR.x, STOP_DOOR.base);
      setStopLook(false, false, 1 - (e - 0.5) / 0.3);
    } else if (e < 0.98) {
      /* ③ 사라진 사이 다른 시민으로 바뀐다 */
      if (!stopPed.swapped) {
        stopPed.swapped = true;
        stopPed.index = pickStopCitizen(stopPed.index);
        applyStopSprite();
        if (stopBubble.on) { stopPed.bubble.classList.remove("show"); stopBubble.on = false; }
      }
      setStopPos(STOP_DOOR.x, STOP_DOOR.base);
      setStopLook(false, true, 0);          /* 문 앞에서 대기 자리(왼쪽)를 본다 */
    } else if (e < 1.16) {
      /* ④ 버스 문에서 내려 인도로 나온다 */
      setStopPos(STOP_DOOR.x, STOP_DOOR.base);
      setStopLook(false, true, (e - 0.98) / 0.18);
    } else {
      /* ⑤ 문 앞에서 왼쪽 대기 자리로 걸어가 다음 버스를 기다린다 */
      var k = dirEase((e - 1.16) / (BUS_DWELL - 1.16));
      setStopPos(lerp(STOP_DOOR.x, STOP_WAIT.x, k), lerp(STOP_DOOR.base, STOP_WAIT.base, k));
      setStopLook(true, true, 1);
    }
  }

  /* ---------------------------------------------------------------
     4. 말풍선 대사 — 실제로 열려 있는 매장(층·부지) 업종을 반영한다
     --------------------------------------------------------------- */
  var SHOP_LINES = {
    "편의점": function (floor) { return floor + "층 편의점 할인한대!"; },
    "카페": function (floor) { return floor + "층 카페 커피 진짜 맛있어!"; },
    "사무실": function (floor) { return floor + "층 사무실 사람 많네~"; },
    "배달 전문점": function () { return "배달 전문점 새 메뉴 나왔대!"; },
    "뷰티·헬스 스토어": function () { return "헬스 스토어 등록 이벤트 한대"; },
    "약국": function () { return "약국 있어서 참 든든해"; }
  };

  function openShopLines() {
    var lines = [];
    try {
      var save = JSON.parse(localStorage.getItem("sgb_beta_profile") || "null");
      var b = save && save.business;
      if (!b) return lines;
      (b.floors || []).forEach(function (floor, i) {
        if (!floor || !floor.shop) return;
        var make = SHOP_LINES[floor.shop];
        lines.push(make ? make(i + 1) : (i + 1) + "층 " + floor.shop + " 좋더라");
      });
      (b.lots || []).forEach(function (lot, i) {
        if (!lot || !lot.shop) return;
        lines.push((i === 0 ? "왼쪽" : "오른쪽") + " " + lot.shop + "도 장사 잘 되네~");
      });
    } catch (e) { /* 저장본이 없으면 기본 대사만 쓴다 */ }
    return lines;
  }

  var BASIC_LINES = [
    "오늘 편의점 할인한대!",
    "저 카페 커피 진짜 맛있어!",
    "여기 건물 점점 좋아지네~",
    "이번 주 이벤트 기대된다!",
    "1층 신메뉴 맛있더라",
    "점장님 친절해서 또 왔어요!",
    "날씨 좋다~ 산책하기 딱이야",
    "이 근처에 새로 생긴 데 있대",
    "버스 왜 이렇게 안 와…",
    "주말에 여기서 만나자!"
  ];

  /* 정류장에서만 하는 대사 */
  var STOP_LINES = [
    "728번 버스 언제 오지?",
    "아직 728번 안 왔지?",
    "오늘 날씨 좋다~",
    "여기 매장 구경하고 가야지",
    "자리 있었으면 좋겠다",
    "이번엔 앉아서 갈 수 있겠지",
    "버스 왜 이렇게 안 와…",
    "728번 타면 금방 가지"
  ];

  var lastLine = "";

  /* 정류장 말풍선 자리 — 이 오른쪽에서 지나가는 시민의 말풍선이 겹치지 않게 비켜 둔다 */
  var STOP_ZONE_X = 62;

  function pickLine() {
    var pool = BASIC_LINES.concat(openShopLines());
    var line = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && line === lastLine) {
      line = pool[(pool.indexOf(line) + 1) % pool.length];
    }
    lastLine = line;
    return line;
  }

  function pickStopLine() {
    /* 버스가 정류장에 있고 막 떠난 직후에는 '안 와' 투정을 고르지 않는다 */
    var near = busActor && busActor.x > 70 && busActor.x < 106;
    var pool = STOP_LINES.filter(function (l) {
      return !(near && (l.indexOf("안 와") >= 0 || l.indexOf("안 왔") >= 0));
    });
    if (!pool.length) pool = STOP_LINES;
    var line = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && line === lastLine) {
      line = pool[(pool.indexOf(line) + 1) % pool.length];
    }
    lastLine = line;
    return line;
  }

  /* ---------------------------------------------------------------
     5. 움직임
     --------------------------------------------------------------- */
  function isRunning() {
    return mainScreen.classList.contains("is-active") && !document.hidden;
  }

  var bubble = null;              // { actor, until }
  var nextBubbleAt = 0;
  var stopBubble = { on: false, until: 0 };
  var nextStopBubbleAt = 0;
  var lastT = 0;
  var started = false;

  /* 728 버스 — 오른쪽에서 달려와 정류장 앞에서 감속해 서고, 승하차 뒤 다시 왼쪽으로 간다. */
  function driveBus(dt) {
    var b = busActor;
    if (!b) return;
    var d = (BUS_STOP_X - b.x) * b.dir;   /* 정차 지점까지 남은 거리 — 진행 방향이 + */
    if (b.state === "run") {
      b.v = Math.min(b.cruise, b.v + 6 * dt);
      /* 정차 지점을 이미 지났으면(d<0) 다시 감속하지 않는다 */
      if (d > 0.4 && d <= BUS_BRAKE) b.state = "brake";
    } else if (b.state === "brake") {
      b.v = b.cruise * Math.sqrt(clamp(d / BUS_BRAKE, 0, 1));
      if (d <= 0.4) {
        b.x = BUS_STOP_X;
        b.v = 0;
        b.state = "dwell";
        busStopT = 0;
      }
    } else if (b.state === "dwell") {
      b.v = 0;
      if (busStopT >= BUS_DWELL) b.state = "go";
    } else {  /* go */
      b.v = Math.min(b.cruise, b.v + 5 * dt);
      if (d < -BUS_BRAKE) b.state = "run";
    }
  }

  /* 같은 차선 앞차와 간격 유지 — 정차한 버스 뒤차도 그 뒤에 선다.
     차선의 진행 방향으로 가장 가까운 앞차까지의 거리를 순환 길이(LANE_LOOP)로 잰다. */
  function holdGap(dt) {
    laneGroups.forEach(function (g) {
      if (g.members.length < 2) return;
      g.members.forEach(function (a) {
        if (a.bus) return;               /* 버스 속도는 정차 상태 머신이 정한다 */
        var ahead = Infinity;
        g.members.forEach(function (b) {
          if (b === a) return;
          var gap = ((b.x - a.x) * g.dir % LANE_LOOP + LANE_LOOP) % LANE_LOOP;
          if (gap < ahead) ahead = gap;
        });
        if (ahead === Infinity) return;
        var want = clamp((ahead - MIN_GAP) / 1.4, 0, a.cruise);
        if (want < a.v) a.v = Math.max(want, a.v - 16 * dt);
        else a.v = Math.min(want, a.v + 6 * dt);
      });
    });
  }

  /* 정류장 시민 — 버스가 서 있는 동안 승하차 연출을 진행한다. */
  function tickStop(dt) {
    if (!stopPed) return;
    if (reduceMotion.matches) return;          /* 움직임 없이 서 있는 모습만 유지 */
    if (busActor && busActor.state === "dwell") {
      busStopT += dt;
      applyStopSeq(busStopT);
      return;
    }
    if (busStopT >= 0) {
      busStopT = -1;
      resetStopPed();
    }
  }

  function step(dt) {
    driveBus(dt);
    holdGap(dt);
    actors.forEach(function (a) {
      a.x += a.dir * a.v * dt;
      /* 화면 밖으로 나가면 순환 길이(LANE_LOOP)만큼 되돌려 반대쪽에서 들어온다 */
      if (a.dir > 0 && a.x - a.half > 106) a.x -= LANE_LOOP;
      else if (a.dir < 0 && a.x + a.half < -6) a.x += LANE_LOOP;
      a.el.style.left = a.x + "%";
    });
    tickStop(dt);
  }

  function tickBubbles(now) {
    if (bubble) {
      if (now >= bubble.until) {
        bubble.actor.el.querySelector(".bubble").classList.remove("show");
        bubble = null;
        nextBubbleAt = now + 1300 + Math.random() * 1700;
      }
    }
    if (!bubble && now >= nextBubbleAt) {
      var candidates = bubblePeds.filter(function (p) {
        return p.x > 8 && p.x < 92 && !(stopBubble.on && p.x > STOP_ZONE_X);
      });
      if (candidates.length) {
        var actor = candidates[Math.floor(Math.random() * candidates.length)];
        var el = actor.el.querySelector(".bubble");
        el.textContent = pickLine();
        el.classList.add("show");
        bubble = { actor: actor, until: now + 3200 + Math.random() * 900 };
      } else {
        nextBubbleAt = now + 800;
      }
    }
  }

  /* 정류장 말풍선 — 기다리는 동안만, 승하차 연출 때는 조용히 사라진다. */
  function tickStopBubble(now) {
    if (!stopPed) return;
    var busy = !!(busActor && busActor.state === "dwell");
    if (stopBubble.on) {
      if (busy || now >= stopBubble.until) {
        stopPed.bubble.classList.remove("show");
        stopBubble.on = false;
        stopBubble.until = 0;
        nextStopBubbleAt = now + rand(2800, 5200);
      }
      return;
    }
    if (busy || now < nextStopBubbleAt) return;
    /* 정류장 자리에 다른 시민 말풍선이 떠 있으면 겹치지 않게 먼저 내린다 */
    if (bubble && bubble.actor.x > STOP_ZONE_X) {
      bubble.actor.el.querySelector(".bubble").classList.remove("show");
      bubble = null;
      nextBubbleAt = now + 1400;
    }
    stopPed.bubble.textContent = pickStopLine();
    stopPed.bubble.classList.add("show");
    stopBubble.on = true;
    stopBubble.until = now + rand(3000, 3900);
  }

  function frame(now) {
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;

    if (isRunning()) {
      if (!started) {
        started = true;
        nextBubbleAt = now + 1500;
        nextStopBubbleAt = now + 2400;
      }
      if (!reduceMotion.matches && dt > 0) step(dt);
      tickBubbles(now);
      tickStopBubble(now);
    } else {
      started = false;
      if (bubble) {
        bubble.actor.el.querySelector(".bubble").classList.remove("show");
        bubble = null;
      }
      if (stopBubble.on && stopPed) {
        stopPed.bubble.classList.remove("show");
        stopBubble.on = false;
      }
    }
    requestAnimationFrame(frame);
  }

  makeStopPed();
  requestAnimationFrame(frame);

  /* 화면 전환·창 전환에서 멈추지 않도록 상태만 계속 본다. */
  document.addEventListener("visibilitychange", function () { lastT = 0; });

  /* 테스트·디버그용 — 지금 배우들의 위치와 말풍선 상태 */
  window.SGBAmbient = {
    lines: function () { return BASIC_LINES.concat(openShopLines()); },
    stopLines: function () { return STOP_LINES.slice(); },
    snapshot: function () {
      return {
        running: isRunning(),
        actors: actors.map(function (a) {
          return { kind: a.kind, lane: a.lane, x: +a.x.toFixed(3), dir: a.dir, v: +a.v.toFixed(2), half: +a.half.toFixed(2) };
        }),
        bubble: bubble ? {
          actor: bubble.actor.el.getAttribute("data-amb"),
          text: bubble.actor.el.querySelector(".bubble").textContent,
          shown: bubble.actor.el.querySelector(".bubble").classList.contains("show")
        } : null,
        bus: busActor ? {
          x: +busActor.x.toFixed(2),
          v: +busActor.v.toFixed(2),
          state: busActor.state,
          half: +busActor.half.toFixed(2),
          dwell: busStopT < 0 ? 0 : +busStopT.toFixed(2)
        } : null,
        stopPed: stopPed ? {
          x: +(parseFloat(stopPed.el.style.left) || 0).toFixed(2),
          base: +(100 - (parseFloat(stopPed.el.style.bottom) || 26)).toFixed(2),
          waitX: STOP_WAIT.x,
          doorX: STOP_DOOR.x,
          sprite: (stopPed.img.getAttribute("src") || "").split("/").pop(),
          opacity: +(stopPed.el.style.opacity || 1),
          moving: stopPed.el.classList.contains("moving"),
          facingLeft: stopPed.el.classList.contains("flip"),
          bubble: stopPed.bubble.classList.contains("show") ? stopPed.bubble.textContent : null,
          busy: !!(busActor && busActor.state === "dwell")
        } : null
      };
    }
  };
})();
