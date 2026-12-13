/* =========================================================================
   부지 소형 건물 · 메인 상가 앞의 사람들
   -------------------------------------------------------------------------
   2026-12-01 현민 님 지시를 차례로 반영한 파일이다.
   · "사람도 좀 드나다니고" — SD 손님이 가게 문으로 걸어 들어갔다 나온다.
   · "오토바이도 왔다 갔다" — 배달 라이더가 오토바이로 오고 간다.
   · "미니 SD 같은 것도 캐릭터도 좀 만들어" — 손님 6종·라이더 3종(assets/sd/lot).
   · "메인 건물에도 … 입구 쪽으로" — 1층 편의점 출입구로도 손님이 드나든다.
   · "건물 안에 있는 손님들이 얘기하는 게 밖에서 들리는 것처럼" — 말풍선은
     창문 안쪽에서 밖으로 떠오른다(밖에 선 손님 머리 위가 아니다).
   · "가끔 나오게. 그리고 빨리 사라지게." — 6~12초에 한 번, 1.2~2초만.
   · "일반 말풍선이랑 좀 다르게" — 크림색 종이에 갈색 삐뚤 외곽선, 기울어진
     만화 효과음풍. 라이더 말풍선은 살짝 주황.

   레이어는 모두 pointer-events:none 이라 버튼 클릭을 가로막지 않는다.
   사람 레이어는 배경 행인(.ambient-layer)보다 아래에 두어, 인도 쪽 행인이
   앞을 지나갈 때 자연스럽게 가린다. 말풍선만 맨 위에 둔다.
   prefers-reduced-motion 이면 아무것도 움직이지 않고, 서 있는 손님과
   말풍선 한두 개만 정적으로 남긴다.
   ========================================================================= */
(function () {
  "use strict";

  var sites = window.SGBLotSites;
  if (!sites || !sites.layer) return;
  var LIFE = sites.life;
  var frame = document.querySelector("#s-main .frame");
  if (!frame) return;

  /* 부지 앞 사람의 발 높이(그림 %) — 2026-12-06 3D 카툰 배경 기준으로 다시 쟀다.
     새 배경은 부지 건물 바닥(잔디 앞마당)이 64.5/63.6%라 그 위인 64.3%에 둔다.
     (예전 배경의 60.2%는 새 배경에서는 건물 벽·2층 창 위로 떠 보였다.) */
  var BASE_Y = 64.3;        /* 부지 앞 발 높이(%) — 부지가 foot을 정하지 않았을 때의 기본값 */
  /* 부지마다 발 높이를 따로 준다(lots.js SITES[].foot). 오른쪽 부지는 2026-12-09
     건물을 정류장 지붕에서 32px 띄우며 발 높이도 64.3% → 60.5%로 올렸다.
     (64.3%는 버스정류장 지붕 위라 손님이 지붕을 딛고 서 있는 것처럼 보였다.) */
  function footY(st) {
    return st && st.site && typeof st.site.foot === "number" ? st.site.foot : BASE_Y;
  }
  /* 부지 사람이 걸을 수 있는 오른쪽 끝 — 2026-12-10 오른쪽 부지 건물이 왼쪽·아래로
     내려오면서 손님이 버스정류장 지붕 위를 걷는 것처럼 보였다. SITES[].walkMax(그림 %)
     를 주면 그 선까지만 걷고, 문·주차 자리도 그 안으로 들어온다. */
  function capX(st, x) {
    var cap = st && st.site && typeof st.site.walkMax === "number" ? st.site.walkMax : null;
    return cap === null ? x : Math.min(x, cap);
  }
  var WALK = 3.4;           /* 걷는 속도(%/s) */
  var RIDE = 9.5;           /* 오토바이 속도(%/s) */

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var CUST = ["cust-01", "cust-02", "cust-03", "cust-04", "cust-05", "cust-06"];
  var RIDER_KEYS = ["a", "b", "c"];

  function custSprite(key) {
    return {url: "assets/sd/lot/" + key + "-sheet.webp", aspect: 260 / 400, frames: 4};
  }
  function riderRide(key) {
    return {url: "assets/sd/lot/rider-" + key + "-ride-sheet.webp", aspect: 620 / 430, frames: 4};
  }
  function riderPose(key, pose) {
    return {url: "assets/sd/lot/rider-" + key + "-" + pose + ".webp", aspect: 260 / 400, frames: 1};
  }
  var SCOOTER = {url: "assets/sd/lot/scooter-parked.webp", aspect: 560 / 400, frames: 1};

  /* 이미지 미리 받아 두기 — 처음 등장할 때 깜빡이지 않게 */
  (function preload() {
    var list = RIDER_KEYS.map(function (k) { return riderRide(k).url; })
      .concat(CUST.map(function (k) { return custSprite(k).url; }))
      .concat(RIDER_KEYS.map(function (k) { return [riderPose(k, "carry").url, riderPose(k, "rest").url]; })
        .reduce(function (a, b) { return a.concat(b); }, []))
      .concat([SCOOTER.url]);
    list.forEach(function (url) {
      var img = new Image();
      img.decoding = "async";
      img.src = url;
    });
  })();

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list, avoid) {
    var pool = list.filter(function (v) { return v !== avoid; });
    if (!pool.length) pool = list;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* ---------- 레이어 ---------- */
  /* 사람 레이어 — 배경 행인보다 아래(먼저 그려짐) */
  var peopleLayer = sites.layer;
  frame.insertBefore(peopleLayer, frame.querySelector(".ambient-layer") || null);

  var doorLayer = document.createElement("div");
  doorLayer.className = "lot-people-layer main-door-layer";
  frame.insertBefore(doorLayer, frame.querySelector(".ambient-layer") || null);

  var bubbleLayer = document.createElement("div");
  bubbleLayer.className = "lot-bubble-layer";
  bubbleLayer.setAttribute("aria-hidden", "true");
  frame.append(bubbleLayer);

  /* ---------- 액터 ---------- */
  function actorIn(host, kind) {
    var el = document.createElement("div");
    el.className = "lot-actor " + kind + " hidden";
    var box = document.createElement("div");
    box.className = "lot-actor-frame";
    var art = document.createElement("div");
    art.className = "lot-actor-strip";
    box.append(art);
    el.append(box);
    host.append(el);
    return {el: el, art: art, kind: kind, state: "off", x: 0, h: 0, dir: 1, t: 0, sprite: null};
  }

  function dress(a, sprite, hPct) {
    a.sprite = sprite;
    a.h = hPct;
    a.el.style.height = hPct + "%";
    a.el.style.width = sites.pctWidth(hPct, sprite.aspect) + "%";
    a.art.style.backgroundImage = "url('" + sprite.url + "')";
    a.art.style.width = (sprite.frames * 100) + "%";
    a.art.style.backgroundSize = "100% 100%";
  }

  function place(a, x, base) {
    a.x = x;
    a.el.style.left = x + "%";
    a.el.style.bottom = (100 - (base === undefined ? BASE_Y : base)) + "%";
  }
  function face(a, dir) {
    a.dir = dir;
    a.el.classList.toggle("flip", dir < 0);
  }
  function walking(a, on) {
    var want = Boolean(on) && !reduce.matches && a.sprite && a.sprite.frames > 1;
    a.el.classList.toggle("walking", want);
  }
  function visible(a, on) { a.el.classList.toggle("hidden", !on); }

  /* ---------- 손님 걷기 한 바퀴 (부지·메인 출입구 공용) ----------
     wait → in(문으로) → fade → inside → out(반대쪽으로) → wait
     cfg = {door, low, high, base, h, dwell:[ms,ms], gap:[ms,ms], pool:[...]} */
  function startWalk(a, cfg) {
    var side = Math.random() < 0.5 ? -1 : 1;
    var door = cfg.door + rand(-0.7, 0.7);
    var from = side < 0 ? cfg.low : cfg.high;
    var to = side < 0 ? cfg.high : cfg.low;
    a.key = pick(cfg.pool, a.key);
    dress(a, custSprite(a.key), cfg.h);
    a.door = door;
    a.exit = to;
    a.base = cfg.base;
    place(a, from, cfg.base);
    face(a, door > from ? 1 : -1);
    visible(a, true);
    a.el.style.opacity = "";
    walking(a, true);
    a.state = "in";
    a.t = 0;
  }

  function stepWalk(a, cfg, dt) {
    if (!a || a.state === "off") return;
    a.t += dt;
    if (a.state === "in") {
      place(a, a.x + WALK * dt * a.dir, a.base);
      if ((a.dir > 0 && a.x >= a.door) || (a.dir < 0 && a.x <= a.door)) {
        place(a, a.door, a.base);
        walking(a, false);
        a.state = "fade";
        a.t = 0;
      }
    } else if (a.state === "fade") {
      a.el.style.opacity = String(Math.max(0, 1 - a.t / 0.18));
      if (a.t >= 0.18) {
        visible(a, false);
        a.el.style.opacity = "";
        a.state = "inside";
        a.t = 0;
        a.dwell = rand(cfg.dwell[0], cfg.dwell[1]) / 1000;
      }
    } else if (a.state === "inside") {
      if (a.t >= a.dwell) {
        place(a, a.door, a.base);
        face(a, a.exit > a.door ? 1 : -1);
        visible(a, true);
        a.el.style.opacity = "0";
        walking(a, true);
        a.state = "out";
        a.t = 0;
      }
    } else if (a.state === "out") {
      a.el.style.opacity = String(Math.min(1, a.t / 0.2));
      place(a, a.x + WALK * dt * a.dir, a.base);
      if ((a.dir > 0 && a.x >= a.exit) || (a.dir < 0 && a.x <= a.exit)) {
        visible(a, false);
        a.el.style.opacity = "";
        walking(a, false);
        a.state = "wait";
        a.t = -rand(cfg.gap[0], cfg.gap[1]) / 1000;
      }
    } else if (a.state === "wait") {
      if (a.t >= 0) startWalk(a, cfg);
    }
  }

  /* ---------- 부지 소형 건물 ---------- */
  var lots = [];

  function ensure(i) {
    if (!lots[i]) lots[i] = {i: i, defId: "", site: sites.sites[i], walker: null, rider: null, parked: null};
    return lots[i];
  }

  function lotCfg(st) {
    var life = LIFE[st.defId];
    /* 문 자리 — 2026-12-13부터 상점 앞 돌길·잔디등과 같은 업종별 문 자리를 쓴다
       (lots.js PATH.door). 길이 깔린 자리로 손님이 들어가고 나온다. */
    var door = capX(st, sites.doorPct
      ? sites.doorPct(st.i, st.defId)
      : st.site.left + st.site.width * 0.5);
    return {
      door: door,
      low: st.site.left - 1.5,
      high: capX(st, st.site.left + st.site.width + 1.5),
      base: footY(st), h: life.h, dwell: life.dwell, gap: life.gap, pool: life.walkers,
    };
  }

  function teardown(st) {
    ["walker", "rider", "parked"].forEach(function (k) {
      var a = st[k];
      if (a && a.el && a.el.parentNode) a.el.parentNode.removeChild(a.el);
      st[k] = null;
    });
  }

  /* ---------------- 라이더 ----------------
     ride-in → stop → (배달 전문점만) 내려서 문 앞까지 → 복귀 → ride-out */
  function stepRider(st, dt) {
    var a = st.rider;
    var life = LIFE[st.defId];
    var foot = footY(st);
    if (!life || !life.rider) return;
    if (!a) {
      st.riderTimer = (st.riderTimer || 0) - dt;
      if (st.riderTimer <= 0) startRider(st);
      return;
    }
    a.t += dt;
    var interval = st.defId === "delivery" ? [1800, 4200] : [9000, 21000];
    if (a.state === "ride-in") {
      place(a, a.x + RIDE * dt * a.dir, foot + 0.4);
      if ((a.dir > 0 && a.x >= a.park) || (a.dir < 0 && a.x <= a.park)) {
        place(a, a.park, foot + 0.4);
        walking(a, false);
        if (st.defId === "delivery") { a.state = "dismount"; a.t = 0; }
        else { a.state = "load"; a.t = 0; }
      }
    } else if (a.state === "dismount") {
      if (a.t > 0.35) {
        dress(a, riderPose(a.key, "carry"), life.h);
        place(a, a.x, foot);
        face(a, -1);
        walking(a, true);
        a.state = "carry-in";
        a.t = 0;
      }
    } else if (a.state === "carry-in") {
      place(a, a.x - WALK * 1.15 * dt, foot);
      if (a.x <= a.park - 2.4) { walking(a, false); a.state = "hand-in"; a.t = 0; }
    } else if (a.state === "hand-in") {
      a.el.style.opacity = String(Math.max(0, 1 - a.t / 0.2));
      if (a.t >= 0.2) {
        visible(a, false);
        a.el.style.opacity = "";
        a.state = "hand-wait";
        a.t = 0;
      }
    } else if (a.state === "hand-wait") {
      if (a.t >= 1.0) {
        place(a, a.park - 2.4, foot);
        face(a, 1);
        visible(a, true);
        a.el.style.opacity = "0";
        walking(a, true);
        a.state = "carry-out";
        a.t = 0;
      }
    } else if (a.state === "carry-out") {
      a.el.style.opacity = String(Math.min(1, a.t / 0.18));
      place(a, a.x + WALK * 1.15 * dt, foot);
      if (a.x >= a.park) {
        dress(a, riderRide(a.key), life.h * 0.9);
        place(a, a.park, foot + 0.4);
        face(a, a.side > 0 ? 1 : -1);
        walking(a, true);
        a.state = "ride-out";
        a.t = 0;
      }
    } else if (a.state === "load") {
      if (a.t > 1.6) {
        walking(a, true);
        face(a, a.side > 0 ? 1 : -1);
        a.state = "ride-out";
        a.t = 0;
      }
    } else if (a.state === "ride-out") {
      place(a, a.x + RIDE * dt * a.dir, foot + 0.4);
      if ((a.dir > 0 && a.x >= a.edge) || (a.dir < 0 && a.x <= a.edge)) {
        visible(a, false);
        walking(a, false);
        a.state = "off";
        if (a.el.parentNode) a.el.parentNode.removeChild(a.el);
        st.rider = null;
        st.riderTimer = rand(interval[0], interval[1]) / 1000;
      }
    }
  }

  function startRider(st) {
    var life = LIFE[st.defId];
    if (!life || !life.rider) return;
    if (life.rider !== "always" && Math.random() > (life.rider === "often" ? 0.75 : 0.35)) {
      st.riderTimer = rand(0, 3);
      return;
    }
    var a = st.rider || actorIn(peopleLayer, "rider");
    st.rider = a;
    st.riderTurn = ((st.riderTurn || 0) + 1 + Math.floor(Math.random() * 3)) % 3;
    a.key = RIDER_KEYS[st.riderTurn];
    var side = Math.random() < 0.5 ? -1 : 1;
    var park = capX(st, st.site.left + st.site.width * (st.defId === "delivery" ? 0.72 : 0.62));
    var edge = side < 0 ? st.site.left - 6 : capX(st, st.site.left + st.site.width + 6);
    a.park = park;
    a.edge = edge;
    a.side = side;
    dress(a, riderRide(a.key), life.h * 0.9);
    place(a, edge, footY(st) + 0.4);
    face(a, park > edge ? 1 : -1);
    visible(a, true);
    a.el.style.opacity = "";
    walking(a, true);
    a.state = "ride-in";
    a.t = 0;
  }

  function parkedScooter(st, hPct) {
    var p = st.parked || actorIn(peopleLayer, "parked");
    st.parked = p;
    dress(p, SCOOTER, hPct * 0.62);
    place(p, capX(st, st.site.left + st.site.width * 0.9), footY(st) - 0.2);
    face(p, -1);
    visible(p, true);
  }

  /* ---------------- 메인 상가 1층 출입구 ----------------
     시안 그림의 편의점 유리문(가로 54%)으로 손님이 드나든다. 두 명이 서로
     다른 박자로 오가고, 안에 들어간 동안에는 말풍선이 창문 쪽에서 뜬다. */
  /* 새 배경의 편의점 유리문은 y 76.5% 부근(1층 유리 아래끝)에서 인도로 이어진다.
     2026-12-06: 64.6%는 2층 창 앞이라 행인이 2층을 걷는 것처럼 보였다 → 77.3%. */
  var DOOR = {door: 54.0, low: 43.6, high: 64.4, base: 77.3, h: 7.6,
              dwell: [2600, 7200], gap: [2200, 6500],
              pool: ["cust-01", "cust-05", "cust-04", "cust-06"]};
  var doorActors = [];

  function initDoor() {
    for (var i = 0; i < 2; i += 1) {
      var a = actorIn(doorLayer, "walker");
      if (reduce.matches) {
        a.key = DOOR.pool[i];
        dress(a, custSprite(a.key), DOOR.h);
        place(a, i === 0 ? 51.6 : 57.2, DOOR.base);
        face(a, i === 0 ? 1 : -1);
        visible(a, true);
        a.state = "off";
      } else {
        a.state = "wait";
        a.t = -rand(0.4, 6.5);
      }
      doorActors.push(a);
    }
  }

  /* ---------------- 말풍선 ----------------
     건물 창문 안쪽에서 밖으로 떠오르는 짧은 대사. 6~12초에 한 번, 1.2~2초만.
     화면 전체 동시 표시는 1개(가끔 2개). */
  var BUBBLE_MAIN = ["이거 신상이래", "계산이요~", "여기 자리 있네", "원플러스원이래!", "컵라면 익혀 갈까", "뭐 사 갈까"];
  var BUBBLE_LOT = {
    cafe: ["커피 두 잔 주문이요", "여기 진짜 맛있더라", "테이크아웃이요~"],
    icecream: ["아이스크림 하나 더!", "이거 신상이래", "하나만 더 주세요"],
    delivery: ["주문 들어왔습니다!", "배달 왔어요~", "포장 하나 나갑니다"],
    foodtruck: ["떡볶이 하나요!", "여기 진짜 맛있더라", "포장이요~"],
    photo: ["사진 찍어도 돼요?", "이거 신상이래", "한 장만 더!"],
    locker: ["3번 락커 열어 주세요", "짐 맡기러 왔어요", "번호 찾으셨어요?"],
  };
  var RIDER_BUBBLE = ["주문 들어왔습니다!", "배달 왔어요~", "싣고 바로 갑니다"];

  var spoken = {main: "", lot0: "", lot1: ""};
  var bubbles = [];
  var slotNext = {};         /* 슬롯별 다음 등장 시각(ms) */

  function spawnBubble(slot, text, kind, x, y, tilt) {
    var el = document.createElement("div");
    el.className = "lot-bubble" + (kind === "rider" ? " rider" : "");
    el.textContent = text;
    el.style.left = Math.max(6, Math.min(84, x)) + "%";
    el.style.top = y + "%";
    el.style.setProperty("--tilt", tilt + "deg");
    bubbleLayer.append(el);
    var life = rand(1200, 2000);
    var rec = {el: el, slot: slot};
    bubbles.push(rec);
    window.setTimeout(function () {
      rec.el.classList.add("out");
      window.setTimeout(function () {
        if (rec.el.parentNode) rec.el.parentNode.removeChild(rec.el);
        bubbles = bubbles.filter(function (b) { return b !== rec; });
      }, 240);
    }, life);
    return rec;
  }

  function mainBubbleSpot() {
    /* 1층 유리창 안쪽(편의점) — 새 배경의 유리는 y 68~76.5%다.
       층별 수입 표시와 겹치지 않게 왼쪽 창 위쪽에 띄운다. */
    return {x: 53.6, y: 71.2};
  }
  function lotBubbleSpot(st) {
    /* 가게 진열창 안쪽 — 옥상 간판(위)과 부동산 버튼과 겹치지 않게 */
    return {x: st.site.left + st.site.width * 0.52, y: st.site.top + st.site.height * 0.73};
  }

  /* 슬롯마다 6~12초에 한 번 — 화면에는 대부분 0개, 가끔 1개, 아주 가끔 2개. */
  function bubbleSpots() {
    var spots = [{slot: "main", x: mainBubbleSpot().x, y: mainBubbleSpot().y,
                  lines: BUBBLE_MAIN, rider: false}];
    for (var i = 0; i < lots.length; i += 1) {
      var st = lots[i];
      if (!st || !st.defId || !BUBBLE_LOT[st.defId]) continue;
      var spot = lotBubbleSpot(st);
      spots.push({slot: "lot" + i, x: spot.x, y: spot.y, lines: BUBBLE_LOT[st.defId],
                  rider: st.defId === "delivery" || st.defId === "foodtruck"});
    }
    return spots;
  }

  function scheduleBubbles(now) {
    if (reduce.matches) return;
    var spots = bubbleSpots();
    for (var i = 0; i < spots.length; i += 1) {
      var s = spots[i];
      if (slotNext[s.slot] === undefined) slotNext[s.slot] = now + rand(3000, 11000);
      if (now < slotNext[s.slot]) continue;
      slotNext[s.slot] = now + rand(6000, 12000);
      var cap = Math.random() < 0.18 ? 2 : 1;
      if (bubbles.length >= cap) continue;
      var lines = s.lines;
      var rider = false;
      if (s.rider && Math.random() < 0.45) { lines = RIDER_BUBBLE; rider = true; }
      var text = pick(lines, spoken[s.slot]);
      spoken[s.slot] = text;
      spawnBubble(s.slot, text, rider ? "rider" : "guest", s.x, s.y, rand(-3.2, 2.4));
      return;    /* 한 번에 하나만 */
    }
  }

  /* ---------------- 한 프레임씩 ---------------- */
  var last = 0;
  var raf = 0;
  var mainScreen = document.getElementById("s-main");

  function isRunning() {
    return mainScreen && mainScreen.classList.contains("is-active") && !document.hidden;
  }

  function frame_(now) {
    raf = window.requestAnimationFrame(frame_);
    if (!last) { last = now; return; }
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!isRunning()) return;
    if (!reduce.matches) {
      for (var i = 0; i < doorActors.length; i += 1) stepWalk(doorActors[i], DOOR, dt);
      for (var j = 0; j < lots.length; j += 1) {
        var st = lots[j];
        if (!st || !st.defId || !LIFE[st.defId]) continue;
        stepWalk(st.walker, lotCfg(st), dt);
        stepRider(st, dt);
      }
      scheduleBubbles(now);
    }
  }
  raf = window.requestAnimationFrame(frame_);
  document.addEventListener("visibilitychange", function () { last = 0; });
  if (reduce.addEventListener) reduce.addEventListener("change", function () { last = 0; });

  /* ---------------- 무대 세팅 ---------------- */
  function updateLot(i, def, site) {
    var st = ensure(i);
    st.site = site;
    var id = def ? def.id : "";
    if (st.defId === id) return;
    st.defId = id;
    teardown(st);
    st.riderTimer = 0;
    if (!id || !LIFE[id]) return;

    if (reduce.matches) {
      var life = LIFE[id];
      var a = actorIn(peopleLayer, "walker");
      st.walker = a;
      a.key = life.walkers[0];
      dress(a, custSprite(a.key), life.h);
      place(a, site.left + site.width * 0.36);
      face(a, 1);
      visible(a, true);
      a.state = "off";
      if (id === "delivery") parkedScooter(st, life.h);
      return;
    }
    var w = actorIn(peopleLayer, "walker");
    st.walker = w;
    w.state = "wait";
    w.t = -rand(1.2, 3.2);
    w.key = "";
    if (id === "delivery") parkedScooter(st, LIFE[id].h);
    if (LIFE[id].rider) st.riderTimer = rand(1.5, 5);
  }

  initDoor();
  if (reduce.matches) {
    var spot = mainBubbleSpot();
    spawnBubble("main", BUBBLE_MAIN[0], "guest", spot.x, spot.y, -2);
  }

  window.SGBLotPeople = window.SGBLotPeople || {};
  window.SGBLotPeople.updateLot = function (i, def, site) { updateLot(i, def, site); };
  window.SGBLotPeople.bubbles = function () { return bubbles.length; };
  window.SGBLotPeople.count = function () {
    return lots.reduce(function (n, st) { return n + (st && st.defId ? 1 : 0); }, 0);
  };
})();
