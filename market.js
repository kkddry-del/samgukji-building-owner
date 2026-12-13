"use strict";

/* =========================================================================
   동네 시장 화면 — 2026-12-05 현민 님

   "식자재 구입 버튼을 누르면 시장이 나오게 해서, 시장 안에서 내 캐릭터가
    물건을 구입할 수 있게." / "상점을 찍으면 그 부분으로 캐릭터가 가게."
    / "NPC들이랑 상호작용도 좀 만들어줘."

   2026-12-12 — 위에서 내려다보는 3D 장터로 (현민 님)
   "식자재 구입을 지금 후면으로 보이잖아. 이걸 위에서 보는 화면으로 3D로 바꿔줄 수 있을까."
   "위에서 보고, 사이드 쪽으로 전체적으로 ㄷ자 모양으로 그 상점이 전체적으로 보이게 해주고,
    가운데에 매대도 좀 보이게 해주고. 그래서 매대 숫자를 좀 늘려보자."
   "그리고 시장스러운 분위기 좀 내주고."

   · 시장은 한 화면에 통째로 들어온다(카메라가 따라가지 않는다) — ㄷ자 좌판과 가운데 매대가
     한눈에 보이게. 깊이(y)는 design.k 만큼 세로로 눌러 그려 비스듬히 내려다보는 각도를 낸다.
   · 매대·캐릭터는 세워 둔 그림(billboard)이고 발밑 그림자로 바닥에 닿게 한다.
     그림은 기존 좌판(assets/market/stall-*.webp)·장수 SD 그대로 쓰고 새로 그리지 않는다.
   · 매대가 늘어도 구매는 한 곳을 거친다 — management.js가 넘겨준 ctx.buy(item, pack).
     현금 차감·재고 보너스 계산이 기존 식자재 구입과 같은 함수를 쓴다(경제 수치·저장 형식 그대로).
   · 행인은 연출일 뿐이다 — 누르거나 사는 데 끼어들지 않게 pointer-events 를 두지 않는다.

   2026-12-13 — 좌판 그림을 위에서 내려다보는 시점으로 다시 그려 붙였다 (현민 님)
   "시장 좌판이 너무 어색해 좀 보기 편하게 고쳐줄 수 있을까?"
   · 정면 2D 좌판 4종을 위에서 내려다본 3D 카툰(assets/market/stall-*-top.webp)으로 갈아 끼웠고,
     가운데 매대도 같은 화풍의 나무 진열대(counter-*-top.webp)로 바꿨다.
   · 좌·우 줄 좌판은 진열대 앞 모서리를 축으로 13도만 돌려 통로 쪽을 보게 했다.
   · 간판·값표를 그림 위에 얹지 않고, 천막 위 이름표 한 줄(그림·캐릭터를 가리지 않는다)만 둔다.
     상인 이름표는 가까이 갔을 때만 보인다.
   · 홍등·만국기 줄은 먼 시장 입구 위 한 줄로 줄이고, 파라솔·세로 깃발·바닥 잡소품은 덜어냈다.
   · 사람 키는 좌판 그림에 맞춰 낮췄다(HI) — 사장 .74 · 비서 .68 · 상인 .48 · 행인 .68.
   · 좌판·매대 충돌 상자와 통로 폭을 새 그림에 맞춰 다시 잡았다(길찾기 격자 12).

   2026-12-13 — 자연스러운 흙길 · 길가 들꽃 · 왁자지껄 수다 (현민 님)
   "바닥 길좀 자연 스럽게 만들어줄수 있을까? 외곽부분에는 길가에 핀 꽃들좀 표현에줘
    사람들 지나다니면서 왁지지깔하게 떠드는 듯한 표현도좀 해주고"
   · 길은 흰 테이프 같은 선을 없애고, 폭이 변하는 연황토 리본을 soft-light·screen·multiply로
     얹어 바닥 흙·돌 결이 비치는 '닳은 흙길'로 다시 깔았다.
   · 외곽 모래길 가장자리·노점 사이 빈 흙에 작은 들꽃·풀 무리를 흩어 심었다(누르는 데 끼어들지 않음).
   · 걷는 행인·구경 손님이 짧은 수다를 번갈아 띄운다 — 한 번에 2~4개, 작고 반투명하게.
   · 우측 위에 접이식 '🛒 장보기 목록' — 오늘 파는 물건을 죽 나열하고, 줄을 누르면
     그 물건을 파는 좌판(특가 우선, 없으면 가까운 곳)으로 걸어가 장부가 열린다.
     4.6초 손대지 않으면 메인 메뉴처럼 위로 접히고, 작은 버튼을 누르면 다시 펼쳐진다.

   2026-12-13 — 오늘의 특가 행사 · 북적이는 사람들 · 지나가는 화물트럭 (현민 님)
   "시장 행사하는것도좀 넣어줘" / "지나다니는 사람이나 구경하는 사람들 더 많게 해주고
    가끔 화물트럭이나 냉동탑차도 만들어서 지나다니게 해줘"
   · 하루(날짜)마다 좌판 두 곳이 '오늘의 행사'가 된다 — 천막 이름표 옆 `특가 -20%` 배지,
     상단 정보바 한 줄, 땅에 깔리는 금빛 링, 옆에 세우는 깃발·풍선 스탠드, 호객 말풍선.
   · 행사 좌판 장부는 원가에 취소선을 긋고 할인가를 함께 보여 주며, 사면 할인가로
     현금이 깎인다(구매는 여전히 ctx.buy 한 곳 — INGREDIENTS 의 unit 만 바꿔 넘긴다).
   · 좌판 앞 구경 손님 7명과 통로를 걷는 행인 8명 — 전부 pointer-events: none.
   · 맨 위 입구 통로(첫 좌판 줄 위)를 화물트럭·냉동탑차가 번갈아 가끔 지나간다.
   ========================================================================= */
(function () {
  var DATA = window.SGB_MARKET_DATA;
  if (!DATA) return;

  var D = DATA.design;
  var P = D.slots;

  /* 품목 아이콘 — 그림 파일 없이 인라인 SVG로 그린다(배경을 바꿔도 그대로). */
  var ICONS = {
    veg:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="23" r="11" fill="#7fb03f"/><path d="M20 12c2-6 7-7 9-6-1 4-4 7-9 6Z" fill="#4f8a2b"/><path d="M19 13c-3-5-8-5-10-3 2 4 6 6 10 3Z" fill="#5c9c33"/><path d="M9 20c2 9 7 14 11 14s9-5 11-14" fill="none" stroke="#5d8f2c" stroke-width="1.6"/></svg>',
    meat:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 22c0-7 6-12 13-12 7 0 12 4 12 10 0 7-6 12-13 12-7 0-12-4-12-10Z" fill="#e0554a"/><path d="M14 23c0-4 3-7 7-7" fill="none" stroke="#f7c4b6" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="27" r="3" fill="#f6efe0"/></svg>',
    dairy:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 7h10v5l3 4v17H12V16l3-4V7Z" fill="#f7f2e4" stroke="#c9b58c" stroke-width="1.4"/><path d="M14 17h12v9H14z" fill="#7fb6e0"/><rect x="16" y="3" width="8" height="5" rx="1.6" fill="#8fc3e8"/></svg>',
    drink:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 6h8v4l2 3v21H14V13l2-3V6Z" fill="#f2e2b8" stroke="#b9903f" stroke-width="1.4"/><path d="M15 18h10v10H15z" fill="#e07a3f"/><rect x="17" y="3" width="6" height="4" rx="1.4" fill="#b9903f"/><path d="M27 14h5v14h-5z" fill="#7fb6e0" opacity=".9"/></svg>',
  };

  /* 매대 위 상품 색 — 좌판 그림의 채소·과일·정육·유제품·음료 색에서 가져왔다 */
  var GOODS = {
    veg: {a: "#7fb03f", b: "#e0554a"},
    meat: {a: "#d84b3f", b: "#f0c9b4"},
    dairy: {a: "#f2e2b8", b: "#8fc3e8"},
    drink: {a: "#e0902f", b: "#7fb6e0"},
  };

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function pick(list) {
    if (!list || !list.length) return "";
    return list[Math.floor(Math.random() * list.length)];
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* ---------- 비서 — 뽑기로 뽑아 business.secretary에 앉힌 그 비서 ----------
     새 인물을 만들지 않고, 사무실·매장에서 그 비서를 그리는 저장 형태
     ({name, kind:"general"|"normal", sprite})와 같은 그림을 그대로 쓴다
     (interior.js readSecretary·secretarySpritePath와 같은 규칙).
     business.secretary가 없으면 null → 시장에 아무것도 그리지 않는다. */
  function characterOf(name) {
    if (typeof CHARACTERS === "undefined" || !Array.isArray(CHARACTERS)) return null;
    for (var i = 0; i < CHARACTERS.length; i += 1) {
      if (CHARACTERS[i].name === name) return CHARACTERS[i];
    }
    return null;
  }
  function normalSpriteOf(name) {
    var key = String(name || "");
    if (!key) return "";
    var peds = (window.SGBPed && Array.isArray(window.SGBPed.characters)) ? window.SGBPed.characters : [];
    for (var i = 0; i < peds.length; i += 1) {
      if (peds[i] && peds[i].name === key && peds[i].sprite) return peds[i].sprite;
    }
    var pools = [
      (typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : null),
      (typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : (window.PROMO_GIRLS || null)),
      (typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : (window.STUDENT_GIRLS || null)),
      window.CITIZENS_EXTRA || null
    ];
    for (var p = 0; p < pools.length; p += 1) {
      var pool = pools[p];
      if (!Array.isArray(pool)) continue;
      for (var j = 0; j < pool.length; j += 1) {
        var person = pool[j];
        if (!person || person.name !== key) continue;
        var kind = person.sdImage || person.portraitImage || person.image || "";
        if (kind) return kind;
      }
    }
    return "";
  }
  function readSecretary(business) {
    if (!business) return null;
    var raw = business.secretary;
    if (!raw) return null;
    var name = (typeof raw === "string" ? raw : String(raw.name || "")).trim();
    if (!name) return null;
    var person = characterOf(name);
    var kind = (typeof raw === "object" && raw.kind) || (person ? "general" : "normal");
    if (kind !== "general" && kind !== "normal") kind = person ? "general" : "normal";
    if (kind === "general" && !person) kind = "normal";
    var sprite = kind === "normal" ? String((typeof raw === "object" && raw.sprite) || "") : "";
    if (kind === "normal" && !sprite) sprite = normalSpriteOf(name);
    if (kind === "normal" && !sprite) return null;
    return {name: name, kind: kind, sprite: sprite};
  }
  function secretarySpritePath(sec) {
    if (!sec) return "";
    if (sec.kind === "general") return "assets/sd/" + encodeURIComponent(sec.name) + ".webp";
    var path = String(sec.sprite || "");
    if (!path) return "";
    return /^(assets\/|https?:|data:)/.test(path) ? path : "assets/ambient/" + path;
  }

  /* 비서 자리 — 사장의 왼쪽 뒤 (한박자 늦게). 매대·통로와 겹치지 않게 같은 충돌 규칙을 쓴다. */
  var SEC_BEAT = 0.26;      /* 한박자 — 사장 걸음을 따라붙는 시간상수(초) */
  var SEC_GAP_X = 42;       /* 멈춰 있을 때 사장 옆으로 */
  var SEC_GAP_Y = -14;      /* 멈춰 있을 때 사장에서 뒤로(먼 쪽으로) */
  var SEC_SPEED = 330;      /* 비서 걸음(세계 단위/초) — 사장보다 조금 빠르다 */

  function mount(container, ctx) {
    var business = ctx.business;
    var items = ctx.items || [];
    var player = ctx.getPlayer ? ctx.getPlayer() : null;

    var EXTRA = 430;               /* 화면 위로 숨겨 두는 여유 — 장부가 열릴 때 카메라를 올린다 */
    var Y0 = EXTRA + D.top;        /* 깊이 0 의 세로 위치(디자인 단위) */
    var R = 9;                     /* 사장 몸 반지름(세계 단위) */
    var WALK = P.walk;
    var WALK0 = {minX: P.walk.minX, maxX: P.walk.maxX};
    var YAW = 13;                  /* 좌·우 줄 좌판이 통로 쪽으로 도는 각도(도) */
    /* 사람 키 — 좌판 그림(탑다운)에 맞춰 낮춘다. 사장 > 비서 > 상인·행인 */
    var HI = {player: 0.74, sec: 0.68, merchant: 0.48, counter: 0.52, passer: 0.68};
    var STAND = {stall: 44, counter: 42};   /* 좌판 앞에 서는 깊이(세계 단위) */

    /* ── 오늘의 특가 행사 ────────────────────────────────────
       날짜(YYYYMMDD) 하나로 정해지는 좌판 한두 곳. 같은 날 시장을 다시 열어도 같은
       좌판이 행사 좌판이고, 날이 바뀌면 다른 곳으로 돌아간다. 값은 INGREDIENTS 의
       unit 을 깎아 쓸 뿐이고(10원 단위), 실제 구매는 기존 ctx.buy 한 곳을 그대로
       지난다 — 현금 차감·재고·보너스 계산은 예전과 같다. */
    var DEAL_CFG = DATA.deal || null;
    function daySeed() {
      var d = new Date();
      return (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()) >>> 0;
    }
    function seeded(seed) {
      var a = (seed ^ 0x9e3779b9) >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function buildDeals() {
      if (!DEAL_CFG) return [];
      /* 오늘의 행사는 가운데 12곳(매대 포함)에서만 고른다 — 바닥 외곽 노점은 뺀다 */
      var pool = DATA.shops.filter(function (s) { return !s.extra && s.side !== "rim"; });
      var rnd = seeded(daySeed() + 9176);
      var rates = DEAL_CFG.rates || [15];
      var out = [];
      var guard = 0;
      while (out.length < (DEAL_CFG.count || 1) && pool.length && guard < 40) {
        guard += 1;
        var shop = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
        /* 같은 품목이 두 좌판에서 동시에 행사하지 않게 */
        if (out.some(function (d) { return d.shop.item === shop.item; })) continue;
        out.push({shop: shop, rate: rates[Math.floor(rnd() * rates.length)] || 15});
      }
      return out;
    }
    var DEALS = buildDeals();
    DEALS.forEach(function (d) {
      var item = null;
      for (var i = 0; i < items.length; i += 1) if (items[i].key === d.shop.item) item = items[i];
      d.item = item;
      d.unit = item ? Math.max(10, Math.round(item.unit * (100 - d.rate) / 100 / 10) * 10) : 0;
    });
    /* 품목을 못 찾은 행사는 그리지 않는다(값이 0원이 되면 안 되니) */
    DEALS = DEALS.filter(function (d) { return d.item; });
    function dealOf(shop) {
      if (!shop) return null;
      for (var i = 0; i < DEALS.length; i += 1) if (DEALS[i].shop.id === shop.id) return DEALS[i];
      return null;
    }

    /* ── 뼈대 ─────────────────────────────────────────────── */
    var stage = make("div", "mkt-stage");
    stage.setAttribute("role", "application");
    stage.setAttribute("aria-label", "동네 시장 — 좌판을 누르면 캐릭터가 걸어가 장부를 엽니다");

    var cam = make("div", "mkt-cam");

    var far = make("div", "mkt3d-far");
    var horizon = make("div", "mkt3d-horizon");
    var farImg = make("img", "mkt3d-far-img");
    farImg.src = "assets/market/market-distant.webp";
    farImg.alt = "";
    farImg.decoding = "async";
    var sun = make("div", "mkt3d-sun");
    var haze = make("div", "mkt3d-haze");
    horizon.appendChild(farImg);
    far.appendChild(horizon);
    far.appendChild(sun);
    far.appendChild(haze);
    cam.appendChild(far);

    var ground = make("div", "mkt3d-ground");
    cam.appendChild(ground);

    var paths = make("div", "mkt3d-paths");
    cam.appendChild(paths);

    /* 길가에 핀 들꽃·풀 — 모래길 가장자리와 노점 사이 빈 흙에 흩어 둔다.
       누르는 데 끼어들지 않게 pointer-events 없음(좌판·사람보다 아래). */
    var flora = make("div", "mkt3d-flora");
    flora.setAttribute("aria-hidden", "true");
    cam.appendChild(flora);

    var world = make("div", "mkt3d-world");
    cam.appendChild(world);

    var oh = make("div", "mkt3d-oh");
    cam.appendChild(oh);

    var bubbles = make("div", "mkt3d-bubbles");
    cam.appendChild(bubbles);

    var glow = make("div", "mkt3d-glow");
    stage.appendChild(cam);
    stage.appendChild(glow);

    /* HUD — 총 재고·보너스·현금 */
    var hud = make("div", "mkt-hud");
    var hudLeft = make("div", "mkt-hud-left");
    var hudStock = make("b", "mkt-hud-stock");
    var hudBonus = make("small", "mkt-hud-bonus");
    hudLeft.appendChild(hudStock);
    hudLeft.appendChild(hudBonus);
    var hudCash = make("span", "mkt-hud-cash");
    hud.appendChild(hudLeft);
    hud.appendChild(hudCash);
    stage.appendChild(hud);

    var hint = make("p", "mkt-hint", "좌판을 누르면 걸어가요 · 바닥을 눌러도 돼요");
    stage.appendChild(hint);

    /* 상단 정보바 아래 한 줄 — 오늘의 행사 */
    var dealBar = make("div", "mkt-deal-bar");
    dealBar.setAttribute("role", "status");
    if (DEALS.length) {
      dealBar.textContent = "\uD83C\uDF89 오늘의 행사: " + DEALS[0].shop.name + " " + DEALS[0].rate + "% 특가"
        + (DEALS.length > 1 ? " 외 " + (DEALS.length - 1) + "곳" : "");
    } else {
      dealBar.hidden = true;
    }
    stage.appendChild(dealBar);

    /* 걷기 패드 — 위·아래·왼·오 */
    var pad = make("div", "mkt-pad");
    var padDirs = [
      ["up", "위로 걷기", '<path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 0, -1, "mkt-pad-up"],
      ["down", "아래로 걷기", '<path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 0, 1, "mkt-pad-down"],
      ["left", "왼쪽으로 걷기", '<path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', -1, 0, "mkt-pad-left"],
      ["right", "오른쪽으로 걷기", '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 1, 0, "mkt-pad-right"],
    ];
    var padButtons = [];
    padDirs.forEach(function (def) {
      var b = make("button", def[5]);
      b.type = "button";
      b.setAttribute("aria-label", def[1]);
      b.dataset.dir = def[0];
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + def[2] + "</svg>";
      pad.appendChild(b);
      padButtons.push({el: b, dx: def[3], dy: def[4]});
    });
    stage.appendChild(pad);

    container.appendChild(stage);

    /* ── 상태 ─────────────────────────────────────────────── */
    var view = {s: 1, camW: 390, camH: 760, cx: 195, lift: 0, legX: P.legX, back: 3, rimK: 1};
    var LANES = buildLanes();
    var me = {x: 0, y: 1016, tx: 0, ty: 1016, walking: false, face: 1, holdX: 0, holdY: 0, want: null, near: null, path: []};
    var spots = [];          /* 배치된 매대·좌판 */
    var nodes = [];          /* 그 DOM */
    var shopNodes = {};      /* id → {el, say} */
    var lastT = 0;
    var raf = 0;
    var destroyed = false;
    var lastHud = 0;
    var bubbleTimer = 0;
    var currentShop = null;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ── 좌판 만들기 ───────────────────────────────────────── */
    var backShops = DATA.shops.filter(function (s) { return s.side === "back"; });
    var leftShops = DATA.shops.filter(function (s) { return s.side === "left"; });
    var rightShops = DATA.shops.filter(function (s) { return s.side === "right"; });
    var islandShops = DATA.shops.filter(function (s) { return s.side === "island"; });
    var rimShops = DATA.shops.filter(function (s) { return s.side === "rim"; });

    /* 이름표 — 천막 위 한 줄. 행사 좌판은 이름표 옆에 `특가 -20%` 배지를 붙인다 */
    function nameTag(shop) {
      var tag = make("div", "mkt3d-nametag");
      tag.appendChild(make("span", "mkt3d-label", shop.label || shop.short));
      var deal = dealOf(shop);
      if (deal) tag.appendChild(make("span", "mkt3d-deal", "특가 -" + deal.rate + "%"));
      return tag;
    }

    /* 좌판 하나의 폭(디자인 단위) — 외곽 노점은 data 의 w 를 쓴다 */
    function shopWidth(sp) {
      var shop = sp.shop;
      var base = shop.counter ? D.counterWidth : (shop.w || D.stallWidth);
      return base * depthScale(sp.y);
    }

    function stallNode(shop) {
      var el = make("div", "mkt3d-stall side-" + shop.side + (shop.kind ? " kind-" + shop.kind : ""));
      el.setAttribute("data-shop", shop.id);
      /* 좌판 밑 그림자 — 바닥에 딛고 선 느낌 */
      el.appendChild(make("div", "mkt3d-stall-shadow"));
      /* 행사 좌판 — 발밑에 옅은 금빛 링을 깔아 한눈에 찾게 한다 */
      if (dealOf(shop)) {
        el.classList.add("is-deal");
        el.appendChild(make("div", "mkt3d-deal-floor"));
      }
      var art = make("img", "mkt3d-stall-art");
      art.src = shop.art;
      art.alt = "";
      art.decoding = "async";
      el.appendChild(art);
      el.appendChild(nameTag(shop));
      var hit = make("button", "mkt3d-stall-hit");
      hit.type = "button";
      hit.setAttribute("aria-label", shop.name + " — 눌러서 가게 앞으로 걸어가기");
      hit.addEventListener("click", function (ev) {
        ev.stopPropagation();
        goToShop(shop);
      });
      el.appendChild(hit);
      return el;
    }

    function counterNode(shop) {
      var el = make("div", "mkt3d-counter");
      el.setAttribute("data-shop", shop.id);
      el.appendChild(make("div", "mkt3d-counter-shadow"));
      if (dealOf(shop)) {
        el.classList.add("is-deal");
        el.appendChild(make("div", "mkt3d-deal-floor"));
      }
      var art = make("img", "mkt3d-counter-art");
      art.src = shop.art;
      art.alt = "";
      art.decoding = "async";
      el.appendChild(art);
      el.appendChild(nameTag(shop));
      var hit = make("button", "mkt3d-counter-hit");
      hit.type = "button";
      hit.setAttribute("aria-label", shop.name + " — 눌러서 매대 앞으로 걸어가기");
      hit.addEventListener("click", function (ev) {
        ev.stopPropagation();
        goToShop(shop);
      });
      el.appendChild(hit);
      return el;
    }

    /* 상인 — 좌판 앞·가운데 매대 뒤에 선다 */
    function merchantNode(shop) {
      var h = D.actorHeight * 0.62;
      var el = make("div", "mkt3d-actor mkt3d-merchant");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.src = shop.merchant.img;
      img.alt = "";
      img.decoding = "async";
      img.style.height = h + "px";
      el.appendChild(img);
      /* 이름표는 가까이 갔을 때만 — 평소에는 그림을 가리지 않는다 */
      el.appendChild(make("span", "mkt3d-merchant-name", shop.merchant.name));
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        goToShop(shop);
      });
      return {el: el, img: img, h: h};
    }

    DATA.shops.forEach(function (shop) {
      var el = shop.counter ? counterNode(shop) : stallNode(shop);
      world.appendChild(el);
      var m = merchantNode(shop);
      world.appendChild(m.el);
      var say = make("div", "mkt3d-say");
      say.hidden = true;
      bubbles.appendChild(say);
      shopNodes[shop.id] = {el: el, merchant: m.el, merchantImg: m.img, say: say, shop: shop};
      nodes.push({shop: shop, el: el, merchant: m.el, merchantImg: m.img});
    });

    /* ── 사장 ─────────────────────────────────────────────── */
    var playerEl = make("div", "mkt3d-actor mkt3d-player");
    playerEl.appendChild(make("div", "mkt3d-actor-shadow"));
    var playerFlip = make("div", "mkt3d-flip");
    var playerArt = make("div", "mkt3d-art");
    if (player && ctx.charSVG && typeof ctx.charSVG === "function") {
      playerArt.innerHTML = ctx.charSVG(player.char, {frame: "full"});
    } else {
      playerArt.appendChild(make("div", "mkt-fallback", "나"));
    }
    playerFlip.appendChild(playerArt);
    playerEl.appendChild(playerFlip);
    world.appendChild(playerEl);

    /* ── 비서 동행 ─────────────────────────────────────────── */
    var secretary = readSecretary(business);
    var secEl = null;
    var sec = null;
    if (secretary) {
      secEl = make("div", "mkt3d-actor mkt3d-sec");
      secEl.setAttribute("aria-hidden", "true");
      secEl.appendChild(make("div", "mkt3d-actor-shadow"));
      var secFlip = make("div", "mkt3d-flip");
      var secImg = make("img", "mkt3d-merchant-img");
      secImg.src = secretarySpritePath(secretary);
      secImg.alt = "";
      secImg.decoding = "async";
      secImg.addEventListener("error", function () {
        if (secEl) secEl.hidden = true;
        sec = null;
      });
      secFlip.appendChild(secImg);
      secEl.appendChild(secFlip);
      var secTag = make("span", "mkt3d-sec-tag");
      secTag.appendChild(make("span", "dot"));
      secTag.appendChild(document.createTextNode("비서 · " + secretary.name));
      secEl.appendChild(secTag);
      world.appendChild(secEl);
      sec = {x: me.x - SEC_GAP_X, y: me.y + SEC_GAP_Y, lagX: me.x, lagY: me.y, prevX: me.x, face: 1, walk: false};
    }

    /* ── 행인(연출) ────────────────────────────────────────── */
    var passers = [];
    DATA.passersby.forEach(function (p, index) {
      var el = make("div", "mkt3d-actor mkt3d-passer");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.src = p.img;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      var l0 = LANES[p.lane];
      var f0 = p.a + (p.b - p.a) * (((index * 0.37) % 1));
      var pt0 = l0 ? lanePoint(l0, f0 * l0.len) : [0, 900];
      passers.push({
        el: el, img: img, data: p,
        laneId: p.lane,
        f: f0,
        x: pt0[0], y: pt0[1], face: 1,
        dir: index % 2 ? -1 : 1,
        pause: 0,
      });
    });

    /* ── 소품 ─────────────────────────────────────────────── */
    var propEls = [];
    DATA.props.concat(DATA.rimProps || []).forEach(function (p) {
      var el = make("div", "mkt3d-prop");
      var inner;
      if (p.art) {
        /* 외곽 띠 소품 — 손수레·배달 오토바이 같은 누끼 그림 */
        inner = make("div", "mkt3d-rimprop");
        var rimImg = make("img", "mkt3d-rimprop-img");
        rimImg.src = p.art;
        rimImg.alt = "";
        rimImg.decoding = "async";
        inner.appendChild(rimImg);
      } else if (p.t === "crate") {
        inner = make("div", "mkt3d-crate tone-" + (p.tone || "wood"));
        inner.style.setProperty("--pw", p.w || 28);
        if (p.goods) {
          var goods = make("span", "mkt3d-crate-goods");
          goods.style.setProperty("--goods", p.goods);
          inner.appendChild(goods);
        }
      } else if (p.t === "sack") {
        inner = make("div", "mkt3d-sack");
        inner.style.setProperty("--ph", p.h || 30);
      } else if (p.t === "basket") {
        inner = make("div", "mkt3d-basket");
      } else if (p.t === "icebox") {
        inner = make("div", "mkt3d-icebox", "얼음");
      } else if (p.t === "pile") {
        inner = make("div", "mkt3d-pile");
        var g = GOODS[p.kind] || GOODS.veg;
        inner.style.setProperty("--goods", g.a);
        inner.style.setProperty("--goods2", g.b);
      } else if (p.t === "banner") {
        inner = make("div", "mkt3d-banner tone-" + (p.tone || "red"));
        inner.textContent = p.text || "";
      } else if (p.t === "parasol") {
        inner = make("div", "mkt3d-parasol tone-" + (p.tone || "red"));
      } else if (p.t === "steam") {
        inner = make("div", "mkt3d-steam");
        inner.innerHTML = "<i></i><i></i><i></i>";
      } else if (p.t === "person") {
        /* 구경하러 온 손님 — 연출일 뿐, 누르거나 사는 데 끼어들지 않는다 */
        inner = make("div", "mkt3d-prop-person");
        var pi = make("img", "mkt3d-merchant-img");
        pi.src = p.img;
        pi.alt = "";
        pi.decoding = "async";
        pi.style.height = (D.actorHeight * HI.passer * (p.h || .9) * depthScale(p.y)) + "px";
        if (p.face < 0) pi.style.transform = "scaleX(-1)";
        inner.appendChild(make("div", "mkt3d-actor-shadow"));
        inner.appendChild(pi);
      } else {
        return;
      }
      el.appendChild(inner);
      world.appendChild(el);
      propEls.push({el: el, data: p});
    });

    /* ── 행사 소품 — 행사 좌판 옆에 세우는 깃발·풍선 스탠드 ──────────────── */
    var dealProps = [];
    DEALS.forEach(function (d, i) {
      var defs = DATA.eventProps || [];
      var def = defs.length ? defs[i % defs.length] : null;
      if (!def) return;
      var el = make("div", "mkt3d-prop mkt3d-evprop");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-evprop-img");
      img.src = def.art;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      dealProps.push({el: el, img: img, def: def, deal: d});
    });

    /* ── 좌판 앞 구경 손님 — 연출일 뿐(클릭·구매에 끼어들지 않는다) ──────── */
    var browsers = [];
    (DATA.browsers || []).forEach(function (b, i) {
      var el = make("div", "mkt3d-actor mkt3d-browser");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.src = b.img;
      img.alt = "";
      img.decoding = "async";
      img.style.animationDelay = (-(i * 0.43) % 3.8) + "s";
      el.appendChild(img);
      world.appendChild(el);
      browsers.push({el: el, img: img, data: b});
    });

    /* ── 화물트럭·냉동탑차 — 맨 위 입구 통로를 가끔 지나간다 ────────────── */
    var truckEls = (DATA.trucks || []).map(function (t) {
      var el = make("div", "mkt3d-truck");
      el.hidden = true;
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-truck-shadow"));
      var img = make("img", "mkt3d-truck-img");
      img.src = t.img;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      return {el: el, img: img, data: t};
    });

    /* 행사 좌판이 띄우는 호객 말풍선 — 가끔씩 하나씩(서로 시차를 둔다) */
    var cheers = [];
    DEALS.forEach(function (d, i) {
      var el = make("div", "mkt3d-say mkt3d-cheer");
      el.hidden = true;
      bubbles.appendChild(el);
      cheers.push({el: el, deal: d, at: 2.4 + i * 3.1, hide: 0});
    });

    /* ── 사람들 수다 — 걷는 행인·구경 손님이 번갈아 띄우는 짧은 한마디 ──────
       한 번에 2~4개만, 서로 다른 사람 위에 작고 반투명하게 떴다 사라진다.
       좌판 이름표·상단 정보바를 가리지 않게 머리 위 조금만 띄운다. */
    var CHAT = DATA.chatter || [];
    var chatPool = [];
    for (var cq = 0; cq < 6; cq += 1) {
      var cbEl = make("div", "mkt3d-crowd");
      cbEl.hidden = true;
      bubbles.appendChild(cbEl);
      chatPool.push({el: cbEl, kind: null, obj: null, x: 0, y: 0, h: 40, until: 0});
    }
    var chat = {next: 1.6, target: 3, retarget: 9, lastLine: -1};

    /* ── 등불 줄·만국기 ───────────────────────────────────── */
    var flagColors = ["#d8452f", "#e8b64a", "#3f7d9e", "#4f8a3f", "#d8763f"];
    var wires = [];

    /* ── 장부(구매 목록) ───────────────────────────────────── */
    var sheet = make("div", "mkt-sheet");
    sheet.hidden = true;
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "상점 장부");
    var sheetClose = make("button", "mkt-sheet-close", "\u00d7");
    sheetClose.type = "button";
    sheetClose.setAttribute("aria-label", "장부 닫기");
    var sheetTop = make("div", "mkt-sheet-top");
    var sheetFace = make("img", "mkt-sheet-face");
    sheetFace.alt = "";
    var sheetWho = make("div", "mkt-sheet-who");
    var sheetShop = make("b", "mkt-sheet-shop");
    var sheetMerchant = make("small", "mkt-sheet-merchant");
    sheetWho.appendChild(sheetShop);
    sheetWho.appendChild(sheetMerchant);
    sheetTop.appendChild(sheetFace);
    sheetTop.appendChild(sheetWho);
    var sheetLine = make("p", "mkt-sheet-line");
    /* 행사 좌판일 때만 보이는 띠 — 오늘의 행사 · 20% 특가 */
    var sheetDeal = make("div", "mkt-deal-chip");
    sheetDeal.hidden = true;
    var buyRow = make("div", "mkt-buy");
    var itemBox = make("div", "mkt-item");
    var itemIcon = make("span", "mkt-ico");
    var itemText = make("div", "mkt-item-text");
    var itemName = make("b", "mkt-item-name");
    var itemPrice = make("small", "mkt-item-price");
    itemText.appendChild(itemName);
    itemText.appendChild(itemPrice);
    itemBox.appendChild(itemIcon);
    itemBox.appendChild(itemText);
    buyRow.appendChild(itemBox);
    var packButtons = [];
    [10, 50].forEach(function (pack) {
      var b = make("button", "mkt-pack");
      b.type = "button";
      b.dataset.pack = String(pack);
      var big = make("b", "", pack + "개");
      var small = make("small", "");
      b.appendChild(big);
      b.appendChild(small);
      buyRow.appendChild(b);
      packButtons.push(b);
    });
    var sheetFoot = make("div", "mkt-sheet-foot");
    var footStock = make("span", "mkt-stock");
    var footCash = make("span", "mkt-cash");
    sheetFoot.appendChild(footStock);
    sheetFoot.appendChild(footCash);
    var sheetNote = make("p", "mkt-sheet-note");
    sheetNote.setAttribute("role", "status");
    var talkBtn = make("button", "mkt-talk", "다른 말 걸기");
    talkBtn.type = "button";
    sheet.appendChild(sheetClose);
    sheet.appendChild(sheetTop);
    sheet.appendChild(sheetDeal);
    sheet.appendChild(sheetLine);
    sheet.appendChild(buyRow);
    var sheetLast = make("div", "mkt-sheet-last");
    sheetLast.appendChild(sheetNote);
    sheetLast.appendChild(talkBtn);
    sheet.appendChild(sheetFoot);
    sheet.appendChild(sheetLast);
    stage.appendChild(sheet);

    /* ── 장보기 목록 — 우측 위 접이식 패널 ─────────────────────
       2026-12-13 (현민 님) "우측 위에는 장보기 목록 떠서 장터에서 파는 물건들 아래로 쭉
       나열해 주고 그항목 누르면 캐릭터가 구매할수 있는 상점으로 가게 해줘 장보기 목록은
       일정시간 지나면 메인의 메뉴처럼 위로 접혀 올라라게 해줘 누르면 다시 펼쳐지고"
       · 오늘 시장에 나온 품목을 위에서 아래로 늘어놓는다(재고·특가 배지 함께).
       · 줄을 누르면 그 물건을 파는 좌판으로 걸어가 도착하면 장부가 열린다.
         같은 품목을 여러 곳에서 팔면 오늘의 특가 좌판을 먼저, 없으면 가장 가까운 곳.
       · 손대지 않고 4.6초가 지나면 메인 메뉴처럼 위로 접히고 작은 버튼만 남는다. */
    var listPanel = make("div", "mkt-list");
    listPanel.setAttribute("role", "region");
    listPanel.setAttribute("aria-label", "장보기 목록");
    var listHead = make("button", "mkt-list-head");
    listHead.type = "button";
    listHead.setAttribute("aria-expanded", "true");
    listHead.innerHTML = '<span class="ic">\uD83D\uDED2</span><span class="tx">장보기 목록</span>'
      + '<i class="chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      + 'stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 14.5 12 8.5l6.5 6"/></svg></i>';
    var listBody = make("div", "mkt-list-body");
    listPanel.appendChild(listHead);
    listPanel.appendChild(listBody);
    stage.appendChild(listPanel);

    var listOpen = true;
    var listTimer = 0;
    setListOpen(true);
    function setListOpen(open) {
      listOpen = !!open;
      listPanel.classList.toggle("is-open", listOpen);
      listHead.setAttribute("aria-expanded", listOpen ? "true" : "false");
      listHead.setAttribute("aria-label", listOpen ? "장보기 목록 접기" : "장보기 목록 펼치기");
    }
    function armListAutoHide() {
      clearTimeout(listTimer);
      listTimer = setTimeout(function () {
        if (listOpen) setListOpen(false);
      }, 4600);
    }
    listHead.addEventListener("click", function (ev) {
      ev.stopPropagation();
      setListOpen(!listOpen);
      if (listOpen) armListAutoHide();
      else clearTimeout(listTimer);
    });
    listBody.addEventListener("pointerdown", function (ev) {
      ev.stopPropagation();
      armListAutoHide();
    });
    listBody.addEventListener("scroll", function () { armListAutoHide(); });
    listHead.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });

    var listRows = [];
    function sellerFor(item) {
      var sellers = spots.filter(function (sp) { return sp.shop.item === item.key; });
      if (!sellers.length) return null;
      var deal = sellers.filter(function (sp) { return !!dealOf(sp.shop); })[0];
      if (deal) return deal;
      var best = sellers[0], bestD = 1e9;
      sellers.forEach(function (sp) {
        var d = Math.hypot(me.x - sp.x, me.y - sp.y);
        if (d < bestD) { bestD = d; best = sp; }
      });
      return best;
    }
    function buildList() {
      listBody.innerHTML = "";
      listRows = [];
      items.forEach(function (item) {
        var sellers = spots.filter(function (sp) { return sp.shop.item === item.key; });
        if (!sellers.length) return;
        var row = make("button", "mkt-list-row");
        row.type = "button";
        row.dataset.item = item.key;
        var ico = make("span", "mkt-list-ico");
        ico.innerHTML = ICONS[item.key] || "";
        var txt = make("span", "mkt-list-tx");
        var b = make("b", "", item.name);
        var small = make("small", "");
        txt.appendChild(b);
        txt.appendChild(small);
        var badge = make("em", "mkt-list-deal");
        badge.hidden = true;
        row.appendChild(ico);
        row.appendChild(txt);
        row.appendChild(badge);
        row.addEventListener("click", function (ev) {
          ev.stopPropagation();
          pickFromList(item.key);
        });
        listBody.appendChild(row);
        listRows.push({el: row, item: item, small: small, badge: badge});
      });
      refreshList();
    }
    function refreshList() {
      if (!listRows.length) return;
      listRows.forEach(function (r) {
        var item = r.item;
        var sellers = spots.filter(function (sp) { return sp.shop.item === item.key; });
        if (!sellers.length) { r.el.hidden = true; return; }
        r.el.hidden = false;
        var deal = null;
        sellers.forEach(function (sp) { var d = dealOf(sp.shop); if (d) deal = d; });
        var target = sellerFor(item);
        r.el.dataset.shop = target ? target.shop.id : "";
        var stock = Number((ctx.pantryOf ? ctx.pantryOf()[item.key] : 0)) || 0;
        var unit = deal ? deal.unit : item.unit;
        var price = ctx.formatWon(unit);
        r.small.textContent = price + " \u00b7 \ud83d\udce6 " + stock + " \uac1c";
        r.badge.hidden = !deal;
        if (deal) {
          r.badge.textContent = "-" + deal.rate + "%";
          r.el.classList.add("is-deal");
        } else {
          r.el.classList.remove("is-deal");
        }
      });
    }
    /* 목록에서 한 줄을 누르면 — 그 물건을 파는 좌판으로 걸어가 장부를 연다 */
    function pickFromList(key) {
      var item = null;
      for (var i = 0; i < items.length; i += 1) if (items[i].key === key) item = items[i];
      if (!item) return;
      var sp = sellerFor(item);
      if (!sp) return;
      armListAutoHide();
      setListOpen(false);
      hint.classList.add("is-gone");
      goToShop(sp.shop);
    }

    /* ── 좌표 ─────────────────────────────────────────────── */
    function sx(x) { return view.cx + x; }             /* 세계 x → 디자인 x */
    function sy(y) { return Y0 + y * D.k; }            /* 세계 깊이 → 디자인 y */

    function place(el, x, y) {
      el.style.left = sx(x) + "px";
      el.style.top = sy(y) + "px";
    }

    /* ── 배치 ─────────────────────────────────────────────── */
    function computeSpots() {
      var out = [];
      var legX = view.legX;
      var nBack = view.back;
      var row = [];
      if (nBack >= 5) row = [-legX, -legX / 2, 0, legX / 2, legX];
      else row = [-legX, 0, legX];
      row.forEach(function (x, i) {
        if (backShops[i]) out.push({shop: backShops[i], x: x, y: P.backY, side: "back"});
      });
      P.legY.forEach(function (y, i) {
        if (leftShops[i]) out.push({shop: leftShops[i], x: -legX, y: y, side: "left"});
        if (rightShops[i]) out.push({shop: rightShops[i], x: legX, y: y, side: "right"});
      });
      P.islandY.forEach(function (y, i) {
        if (islandShops[i]) out.push({shop: islandShops[i], x: 0, y: y, side: "island"});
      });
      /* 바닥 외곽 띠 — 자리는 data 의 x·y 그대로. 화면이 넓으면 가로로 조금 펼친다 */
      rimShops.forEach(function (shop) {
        out.push({shop: shop, x: shop.x * view.rimK, y: shop.y, side: "rim"});
      });
      return out;
    }

    function depthScale(y) { return 0.8 + 0.34 * clamp(y / D.depth, 0, 1); }

    /* ── 길(lane) — 데이터의 좌표를 화면 폭에 맞춰 늘리고, 걷는 자리를 잴 수 있게 ── */
    function buildLanes() {
      var k = view.rimK || 1;
      var out = {};
      (DATA.lanes || []).forEach(function (l) {
        var pts = l.pts.map(function (q) { return [q[0] * k, q[1]]; });
        /* 화면이 넓어 x 만 늘리면 길이 곧게 펴져 격자처럼 보인다 —
           길이 자기 평균 깊이에서 흔들리는 폭도 같이 키워 곡선을 지킨다. */
        var avg = 0;
        for (var a = 0; a < pts.length; a += 1) avg += pts[a][1];
        avg /= pts.length;
        var yk = Math.min(1.95, Math.max(1, k));
        pts = pts.map(function (q2) { return [q2[0], avg + (q2[1] - avg) * yk]; });
        var cum = [0], total = 0;
        for (var i = 1; i < pts.length; i += 1) {
          total += Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2));
          cum.push(total);
        }
        out[l.id] = {id: l.id, w: l.w, pts: pts, cum: cum, len: total};
      });
      return out;
    }
    function lanePoint(lane, s) {
      var c = lane.cum;
      if (!(s > 0)) return lane.pts[0];
      for (var i = 1; i < c.length; i += 1) {
        if (s <= c[i]) {
          var seg = c[i] - c[i - 1];
          var t = seg > 0.0001 ? (s - c[i - 1]) / seg : 0;
          var a = lane.pts[i - 1], b = lane.pts[i];
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
      }
      return lane.pts[lane.pts.length - 1];
    }

    function spotOf(id) {
      for (var i = 0; i < spots.length; i += 1) if (spots[i].shop.id === id) return spots[i];
      return null;
    }
    /* 좌판 그림의 꼭대기(디자인 y) — 그림이 아직 안 받아졌으면 그림 비율로 어림한다 */
    function artTop(sp) {
      var node = shopNodes[sp.shop.id];
      var art = node && node.el.querySelector(sp.shop.counter ? ".mkt3d-counter-art" : ".mkt3d-stall-art");
      var ar = (art && art.naturalWidth) ? art.naturalHeight / art.naturalWidth : 0.66;
      var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
      return sy(sp.y) - w * Math.max(ar, sp.shop.counter ? 0.5 : 0.62);
    }

    function applyCam() {
      cam.style.transform = "scale(" + view.s.toFixed(4) + ") translateY(" + (-view.lift / view.s).toFixed(2) + "px)";
    }

    /* ── 모래길 그리기 ─────────────────────────────────────────
       2026-12-13 (현민 님) "바닥 길좀 자연 스럽게 만들어줄수 있을까?"
       "바닥길이 너무 그냥 하얘 길같지가 않아"
       · 선을 긋지 않는다. 사람이 오래 밟고 다녀 다져진 흙길을, 폭이 조금씩 변하는
         리본(띠)으로 깔고 가장자리는 흐리게 풀어 바닥 흙·돌 질감이 그대로 비치게 한다.
       · 색은 흰 모래가 아니라 바닥과 어우러지는 연황토(#e6cca0~#d9b77c)로 낮추고,
         soft-light·screen 으로 아래 바닥 무늬를 살려 둔다 — 페인트·테이프처럼 뜨지 않게.
       · 진입로·오솔길마다 좌우로 미세하게 흔들리는 S자 곡선과 구간별 굵기 차이를 주고,
         좌판 앞에는 손님이 서서 밟은 옅은 자리를 따로 깐다. */
    function hashStr(s) {
      var h = 2166136261;
      for (var i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }
    /* -1..1 사이를 매끈하게 오르내리는 흔들림 — 길 폭과 가장자리 변화에 쓴다 */
    function wobble(seed) {
      return function (t) {
        return 0.46 * Math.sin(t * 5.3 + seed) + 0.3 * Math.sin(t * 11.9 + seed * 1.7)
          + 0.24 * Math.sin(t * 2.2 + seed * 0.6);
      };
    }
    /* 점들을 Catmull-Rom 곡선으로 이어 촘촘히 샘플링 — 직선·모서리가 남지 않는다 */
    function curvePoints(pts, step) {
      var n = pts.length, out = [];
      for (var i = 0; i < n - 1; i += 1) {
        var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
        var seg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        var cnt = Math.max(2, Math.round(seg / step));
        for (var j = 0; j < cnt; j += 1) {
          var t = j / cnt, t2 = t * t, t3 = t2 * t;
          out.push([
            0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
          ]);
        }
      }
      out.push([pts[n - 1][0], pts[n - 1][1]]);
      return out;
    }
    /* 폭이 변하는 리본(띠) — 가운데선에서 좌우로 밀어 낸 다각형 */
    function ribbon(pts, w, seed, amp) {
      var n = pts.length, left = [], right = [], hw = w / 2, noise = wobble(seed);
      amp = amp || 1;
      for (var i = 0; i < n; i += 1) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        var dx = b[0] - a[0], dy = b[1] - a[1];
        var len = Math.hypot(dx, dy) || 1;
        var nx = -dy / len, ny = dx / len;
        var t = i / (n - 1);
        /* 양 끝은 좁혀 흐릿하게 사라지고, 구간마다 굵기가 다르며 가장자리는 조금 거칠다 */
        var taper = Math.min(1, t / 0.06, (1 - t) / 0.08);
        taper = taper * taper * (3 - 2 * taper);
        var h = hw * (0.62 + 0.38 * taper + 0.24 * noise(t)) * amp;
        left.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
        right.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
      }
      var d = "M" + left[0][0].toFixed(1) + " " + left[0][1].toFixed(1);
      for (var i2 = 1; i2 < n; i2 += 1) d += "L" + left[i2][0].toFixed(1) + " " + left[i2][1].toFixed(1);
      for (var i3 = n - 1; i3 >= 0; i3 -= 1) d += "L" + right[i3][0].toFixed(1) + " " + right[i3][1].toFixed(1);
      return d + "Z";
    }

    var SVGNS = "http://www.w3.org/2000/svg";
    /* 층마다 SVG 한 장 — 섞임(mix-blend-mode)은 SVG 뿌리에 걸어야 아래 바닥과 섞인다.
       도형 하나에 걸면 그 SVG 안에서만 섞여 바닥 돌·흙 결이 비치지 않는다. */
    var WEAR = {
      halo: {w: 1.32, blur: 14, color: "#f1ddb4", alpha: 0.17, blend: "screen", amp: 1.12},
      base: {w: 1.0, blur: 5, color: "#e9d3ab", alpha: 0.29, blend: "normal", amp: 1},
      core: {w: 0.52, blur: 2.4, color: "#f9edd6", alpha: 0.24, blend: "screen", amp: 1},
      edge: {w: 1.0, blur: 3.4, color: "#7d5a2c", alpha: 0.30, blend: "multiply", amp: 1, stroke: 2.6},
    };

    function drawWear() {
      paths.innerHTML = "";
      if (!LANES || !Object.keys(LANES).length) return;
      var lanes = Object.keys(LANES).map(function (id) {
        var lane = LANES[id];
        lane.dpts = curvePoints(lane.pts.map(function (q) { return [sx(q[0]), sy(q[1])]; }), 8);
        lane.seed = (hashStr(id) % 1000) / 1000 * 6.283;
        return lane;
      });
      var seq = 0;
      function svgLayer(cls, blend, alpha) {
        seq += 1;
        var svg = document.createElementNS(SVGNS, "svg");
        svg.setAttribute("class", "mkt3d-lanes mkt3d-wear-" + cls);
        svg.setAttribute("width", String(Math.round(view.camW)));
        svg.setAttribute("height", String(Math.round(view.camH)));
        svg.setAttribute("viewBox", "0 0 " + view.camW + " " + view.camH);
        svg.setAttribute("aria-hidden", "true");
        svg.style.mixBlendMode = blend;
        svg.style.opacity = String(alpha);
        var defs = document.createElementNS(SVGNS, "defs");
        var p = "w" + seq + "-";
        defs.innerHTML = '<filter id="' + p + 'loose" x="-25%" y="-25%" width="150%" height="150%">'
          + '<feGaussianBlur stdDeviation="14"/></filter>'
          + '<filter id="' + p + 'mid" x="-25%" y="-25%" width="150%" height="150%">'
          + '<feGaussianBlur stdDeviation="5"/></filter>'
          + '<filter id="' + p + 'fine" x="-25%" y="-25%" width="150%" height="150%">'
          + '<feGaussianBlur stdDeviation="2.4"/></filter>'
          + '<filter id="' + p + 'pool" x="-60%" y="-60%" width="220%" height="220%">'
          + '<feGaussianBlur stdDeviation="9"/></filter>';
        svg.appendChild(defs);
        paths.appendChild(svg);
        return {el: svg, pfx: p};
      }
      function shape(L, tag, attrs) {
        var el = document.createElementNS(SVGNS, tag);
        for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]);
        L.el.appendChild(el);
        return el;
      }

      /* ① 넓고 흐린 바랜 자리 ② 다져진 흙 본줄기 ③ 가운데 옅게 밝은 핵 */
      ["halo", "base", "core", "edge"].forEach(function (key) {
        var cfg = WEAR[key];
        var L = svgLayer(key, cfg.blend, cfg.alpha);
        lanes.forEach(function (lane) {
          var attrs = {
            d: ribbon(lane.dpts, lane.w * cfg.w, lane.seed, cfg.amp || 1),
            filter: "url(#" + L.pfx + (cfg.blur > 8 ? "loose" : cfg.blur > 3.5 ? "mid" : "fine") + ")",
          };
          if (cfg.stroke) {
            attrs.fill = "none";
            attrs.stroke = cfg.color;
            attrs["stroke-width"] = String(cfg.stroke);
          } else {
            attrs.fill = cfg.color;
          }
          shape(L, "path", attrs);
        });
      });

      /* ④ 다져져 눌린 얼룩 · 좌판 앞에 손님이 서서 밟은 자리 · 입구 넓은 자리 */
      var marks = svgLayer("marks", "soft-light", 0.62);
      lanes.forEach(function (lane) {
        var pts = lane.dpts;
        var rnd = seeded(hashStr(lane.id) ^ 0x5bd1);
        var n = Math.max(3, Math.round(lane.len / 150));
        for (var m = 0; m < n; m += 1) {
          var at = 0.06 + rnd() * 0.88;
          var idx = Math.min(pts.length - 1, Math.round(at * (pts.length - 1)));
          var pt = pts[idx];
          var spread = (rnd() - 0.5) * lane.w * 0.7;
          var nxt = pts[Math.min(pts.length - 1, idx + 1)];
          var ang = Math.atan2(nxt[1] - pt[1], nxt[0] - pt[0]);
          var ox = Math.cos(ang + Math.PI / 2) * spread, oy = Math.sin(ang + Math.PI / 2) * spread;
          var e = shape(marks, "ellipse", {
            cx: (pt[0] + ox).toFixed(1), cy: (pt[1] + oy).toFixed(1),
            rx: (5 + rnd() * 10).toFixed(1), ry: (3 + rnd() * 4).toFixed(1),
            transform: "rotate(" + (ang * 180 / Math.PI).toFixed(1) + " "
              + (pt[0] + ox).toFixed(1) + " " + (pt[1] + oy).toFixed(1) + ")",
            fill: rnd() < 0.45 ? "#c09c62" : "#f4e6c6",
            filter: "url(#" + marks.pfx + "pool)",
          });
          e.style.opacity = String(0.1 + rnd() * 0.1);
        }
      });
      spots.forEach(function (sp) {
        if (sp.side === "rim") return;
        var w = shopWidth(sp);
        var y = sp.y + (sp.shop.counter ? 26 : 32);
        var pool = shape(marks, "ellipse", {
          cx: sx(sp.x).toFixed(1), cy: sy(y).toFixed(1),
          rx: (w * 0.54).toFixed(1), ry: (w * 0.2).toFixed(1),
          fill: "#f4e6c6", filter: "url(#" + marks.pfx + "pool)",
        });
        pool.style.opacity = "0.16";
      });
      /* 시장 입구 — 사람이 몰려 들어와 넓게 다져진 자리 */
      var gate = shape(marks, "ellipse", {
        cx: sx(0).toFixed(1), cy: sy(1002).toFixed(1),
        rx: "62", ry: "26", fill: "#f4e6c6", filter: "url(#" + marks.pfx + "pool)",
      });
      gate.style.opacity = "0.16";
    }

    /* ── 길가 들꽃 ───────────────────────────────────────────────
       2026-12-13 (현민 님) "외곽부분에는 길가에 핀 꽃들좀 표현에줘"
       화단도 화분도 아니다. 모래길 가장자리와 노점 사이 빈 흙에 소박하게 무리지어
       핀 들꽃·풀이다. 좌판 자리·길 한가운데는 피하고, 길에서 조금 비켜난 흙에만
       심는다. 누르는 데 끼어들지 않게 pointer-events 없이 좌판·사람 아래에 깐다. */
    function plantFlowers() {
      flora.innerHTML = "";
      var art = DATA.flora || [];
      if (!art.length) return;
      OBST = obstacles();
      var half = view.camW / 2;
      var rnd = seeded(0x51f10a);
      var lanePts = [];
      Object.keys(LANES).forEach(function (id) {
        var lane = LANES[id];
        if (!lane.dpts) return;
        for (var i = 0; i < lane.dpts.length; i += 2) lanePts.push(lane.dpts[i]);
      });
      /* 길가에서 얼마나 떨어졌는가(디자인 px) */
      function laneGap(px, py) {
        var best = 1e9;
        for (var i = 0; i < lanePts.length; i += 1) {
          var dx = lanePts[i][0] - px, dy = lanePts[i][1] - py;
          var d = dx * dx + dy * dy;
          if (d < best) best = d;
        }
        return Math.sqrt(best);
      }
      /* 노점 밑동에 붙어 있는가(세계 좌표) */
      function byStall(x, y) {
        for (var i = 0; i < OBST.length; i += 1) {
          var o = OBST[i];
          if (x > o.x0 - 28 && x < o.x1 + 28 && y > o.y0 - 40 && y < o.y1 + 30) return true;
        }
        return false;
      }
      var placed = [];
      /* 바닥 외곽 띠 — 시장 테두리(아래·양옆)와 입구 쪽에만 핀다.
         가운데 통로·매대 사이는 사람이 다니는 자리라 비운다. */
      var legX = view.legX;
      /* 넓은 화면이라도 들꽃이 바닥을 덮지 않게 — 화면 폭에 비례해 무리 수만 조금 늘린다 */
      var maxClumps = Math.round(26 * clamp(view.camW / 398, 1, 2));
      function outer(x, y) {
        return y > 930 || y < 296 || Math.abs(x) > legX + 12;
      }
      function put(x, y, force) {
        if (placed.length >= maxClumps) return;
        if (x < -half + 7 || x > half - 7) return;
        if (y < 232 || y > 1084) return;
        if (!outer(x, y)) return;
        if (blocked(x, y)) return;
        var gap = laneGap(sx(x), sy(y));
        /* 길 위(가운데)에는 심지 않는다 */
        if (gap < 17) return;
        for (var i = 0; i < placed.length; i += 1) {
          if (Math.abs(placed[i][0] - x) < 26 && Math.abs(placed[i][1] - y) < 24) return;
        }
        placed.push([x, y]);
        var n = force ? 1 : 1 + Math.floor(rnd() * 2);
        for (var j = 0; j < n; j += 1) {
          var one = art[Math.floor(rnd() * art.length)];
          var sc = (j === 0 ? 0.72 : 0.42 + rnd() * 0.22) * (0.8 + rnd() * 0.35);
          var img = make("img", "mkt3d-flora-img");
          img.src = one.art;
          img.alt = "";
          img.decoding = "async";
          img.style.left = (sx(x) + (rnd() - 0.5) * 17).toFixed(1) + "px";
          img.style.top = (sy(y) + (rnd() - 0.5) * 7).toFixed(1) + "px";
          img.style.width = (one.w * sc * depthScale(y)).toFixed(1) + "px";
          img.style.setProperty("--r", ((rnd() - 0.5) * 18).toFixed(1) + "deg");
          img.style.setProperty("--o", (0.88 + rnd() * 0.12).toFixed(2));
          if (rnd() < 0.32) {
            img.style.animationDelay = (-rnd() * 7).toFixed(2) + "s";
            img.style.animationDuration = (5.5 + rnd() * 3).toFixed(2) + "s";
            img.classList.add("is-sway");
          }
          flora.appendChild(img);
        }
      }
      /* 길가를 따라 후보를 뿌리고, 길에서 조금 비켜난 자리만 골라 심는다 */
      var cands = [];
      for (var y = 244; y < 1078; y += 26) {
        for (var x = -half + 12; x < half - 12; x += 26) {
          if (rnd() < 0.44) continue;
          cands.push([x + (rnd() - 0.5) * 13, y + (rnd() - 0.5) * 13]);
        }
      }
      /* 한쪽에 몰리지 않게 순서를 섞은 뒤, 정해 둔 무리 수까지만 심는다 */
      for (var ci2 = cands.length - 1; ci2 > 0; ci2 -= 1) {
        var j2 = Math.floor(rnd() * (ci2 + 1));
        var tmp = cands[ci2]; cands[ci2] = cands[j2]; cands[j2] = tmp;
      }
      cands.forEach(function (q3) { put(q3[0], q3[1]); });
    }

    function layout() {
      var sw = stage.clientWidth || D.width;
      var sh = stage.clientHeight || 700;
      var needH = D.top + D.depth * D.k + 26;
      var s = clamp(Math.min(sw / D.width, sh / needH), 0.4, 2.6);
      view.s = s;
      view.camW = sw / s;
      view.camH = EXTRA + sh / s + 320;
      view.cx = view.camW / 2;
      /* 바닥 외곽 띠(노점·소품·길)는 화면이 넓어지면 가로로 같은 비율로 펼친다 */
      view.rimK = clamp(view.camW / 398, 1, 2.1);
      /* 넓은 화면에서는 걸을 수 있는 범위도 같이 넓혀야 바닥 외곽 노점까지 닿는다 */
      WALK.minX = WALK0.minX * view.rimK;
      WALK.maxX = WALK0.maxX * view.rimK;
      sizeGrid();
      /* 좌·우 줄과 가운데 매대 사이에 사람이 지나갈 통로가 남도록 폭에서 뺀다 */
      view.legX = clamp(view.camW / 2 - 56, P.legX - 5, P.legX + 140);
      view.back = view.legX > 176 ? 5 : 3;

      applyCam();
      cam.style.width = view.camW + "px";
      cam.style.height = view.camH + "px";
      /* EXTRA 만큼은 화면 위로 밀어 두고(장부가 열릴 때 올릴 자리), lift 는 그 위에 더한다 */
      cam.style.top = (-EXTRA * s) + "px";

      far.style.height = (Y0 + 24) + "px";
      horizon.style.height = (D.top + 26) + "px";
      haze.style.height = (D.top * 0.34) + "px";
      ground.style.top = (Y0 - 14) + "px";
      ground.style.height = (view.camH - Y0 + 24) + "px";
      ground.style.backgroundPosition = "0 0, " + (view.cx - 116) + "px 0";

      /* 길은 매대 자리를 모두 잡은 뒤에 깐다(drawWear) — 좌판 앞 닳은 자리까지 함께 */
      LANES = buildLanes();

      /* 매대·좌판·상인 */
      spots = computeSpots();
      var used = {};
      spots.forEach(function (sp) {
        var node = shopNodes[sp.shop.id];
        if (!node) return;
        used[sp.shop.id] = 1;
        node.el.hidden = false;
        node.merchant.hidden = false;
        node.sp = sp;
        var w = shopWidth(sp);
        node.el.style.width = w + "px";
        /* 좌·우 줄은 제자리에서 살짝만 돌려 통로 쪽을 바라보게 한다(천막 지붕이라 과한 회전은 어색하다) */
        node.el.style.setProperty("--yaw", (sp.side === "left" ? -YAW : sp.side === "right" ? YAW : 0) + "deg");
        place(node.el, sp.x, sp.y);
        node.el.style.zIndex = 100 + Math.round(sp.y / 4);

        /* 상인 — 좌판은 진열대 앞에서 손님을 맞고, 가운데 매대는 진열대 뒤에 서서 상반신만 보인다 */
        var mfac = sp.shop.counter ? HI.counter : (sp.shop.merchant.mh || HI.merchant);
        var mh = D.actorHeight * mfac * depthScale(sp.y);
        node.merchantImg.style.height = mh + "px";
        var mx = sp.x;
        var my = sp.y;
        if (sp.side === "rim") {
          /* 외곽 노점 — 돗자리 노점은 깔개 뒤쪽 가장자리에, 수레·평대는 옆에 작게 선다 */
          /* 돗자리 노점 상인은 깔개 뒤쪽 가장자리에 앉은 것처럼 — 물건을 가리지 않게 */
          my = sp.shop.kind === "mat" ? artTop(sp) - 8 : sp.y - w * 0.62;
          mx = sp.x + ((sp.shop.merchant.at || 50) - 50) / 100 * w * 1.05;
        } else if (sp.shop.counter) {
          /* 가운데 매대는 상인이 진열대 뒤 한쪽에 서서 머리·어깨만 내민다(이름표와 겹치지 않게 옆으로) */
          my = sp.y - w * 0.42;
          mx = sp.x + w * 0.3;
        } else {
          my = sp.y + 6;
          /* 진열대 한쪽 끝으로 비켜 서서 상품을 가리지 않는다 */
          mx = sp.x + ((sp.shop.merchant.at || 50) - 50) / 100 * w * 1.15;
        }
        place(node.merchant, mx, my);
        node.merchant.style.zIndex = 100 + Math.round(my / 4) + (sp.shop.counter ? 0 : 1);

        var say = node.say;
        say.style.left = (sx(sp.x) + 0) + "px";
        say.style.top = (sy(sp.y) - (sp.shop.counter ? 62 : 92)) + "px";
      });
      nodes.forEach(function (n) {
        if (!used[n.shop.id]) {
          n.el.hidden = true;
          n.merchant.hidden = true;
          shopNodes[n.shop.id].say.hidden = true;
        }
      });

      /* 오늘 시장에 나온 품목으로 장보기 목록을 다시 채운다 */
      buildList();

      /* 모래길·좌판 앞 닳은 자리 — 좌판·사람보다 아래 */
      drawWear();
      /* 길가 들꽃 — 길 가장자리와 노점 사이 빈 흙 */
      plantFlowers();

      /* 소품 */
      propEls.forEach(function (p) {
        var d = p.data;
        var bx = (d.x !== undefined) ? d.x * view.rimK : d.dx * clamp(view.legX / P.legX, 1, 1.45);
        p.el.style.left = sx(bx) + "px";
        if (d.art && d.w) p.el.style.width = d.w + "px";
        p.el.style.top = sy(d.y) + "px";
        p.el.style.zIndex = 100 + Math.round(d.y / 4);
        p.el.style.transform = "translate(-50%, -100%) scale(" + depthScale(d.y).toFixed(3) + ")";
      });

      /* 행사 소품 — 행사 좌판 바로 바깥 모서리에 세운다. 좌판이 시장 가장자리에
         있어 바깥쪽이 화면 밖이면 시장 가운데 쪽 모서리로 붙인다. */
      dealProps.forEach(function (p) {
        var sp = spotOf(p.deal.shop.id);
        if (!sp) { p.el.hidden = true; return; }
        p.el.hidden = false;
        var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
        var at = (sp.shop.merchant && sp.shop.merchant.at) || 50;
        /* 시장 가운데 쪽, 가운데 매대면 상인 반대쪽 */
        var side = sp.x > 0 ? -1 : (sp.x < 0 ? 1 : (at < 50 ? 1 : -1));
        var x = sp.x + side * (w * 0.5 + 14);
        var y = sp.y + 16;
        p.el.style.left = sx(x) + "px";
        p.el.style.top = sy(y) + "px";
        p.el.style.width = p.def.w + "px";
        p.el.style.zIndex = 100 + Math.round(y / 4) + 2;
        p.el.style.transform = "translate(-50%, -100%) scale(" + depthScale(y).toFixed(3) + ")";
      });

      /* 구경 손님 — 좌판 앞, 상인 반대쪽에서 진열대를 마주 본다 */
      browsers.forEach(function (b) {
        var sp = spotOf(b.data.shop);
        if (!sp) { b.el.hidden = true; return; }
        b.el.hidden = false;
        var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
        var at = (sp.shop.merchant && sp.shop.merchant.at) || 50;
        var off = (at < 50 ? 1 : -1) * (sp.side === "rim" ? 0.28 : 0.30);
        var x = sp.x + off * w;
        var y = sp.side === "rim" ? sp.y - w * 1.15 : sp.y + (b.data.back || 44);
        b.el.style.left = sx(x) + "px";
        b.el.style.top = sy(y) + "px";
        b.el.style.height = (D.actorHeight * HI.passer * (b.data.stature || 1) * depthScale(y)) + "px";
        b.el.style.zIndex = 100 + Math.round(y / 4);
        b.el.classList.toggle("is-left", off > 0);
        b.x = x;
        b.y = y;
      });

      /* 화물트럭이 지나는 길 — 입구와 첫 좌판 줄 사이 빈 가로 통로.
         첫 줄 좌판의 천막·이름표 위를 지나야 하므로, 그 중 가장 높은 꼭대기에서
         이름표 높이만큼 더 띄운 자리를 차로 잡는다. */
      var roofTop = 1e9;
      spots.forEach(function (sp) {
        if (sp.side !== "back") return;
        var top = artTop(sp) - 13;
        if (top < roofTop) roofTop = top;
      });
      view.truckBase = (roofTop < 1e8) ? roofTop - 2 : Y0 + 52;
      view.truckY = clamp((view.truckBase - Y0) / D.k, 8, 200);
      if (truck.active) placeTruck(clock);

      /* 사장·비서 키 */
      var ph = D.actorHeight * HI.player * depthScale(me.y);
      playerEl.style.width = (ph * 0.62) + "px";
      playerEl.style.height = ph + "px";
      if (secEl) {
        var shh = D.actorHeight * HI.sec * depthScale(sec.y);
        secEl.style.height = shh + "px";
      }
      passers.forEach(function (p) {
        p.img.style.height = (D.actorHeight * HI.passer * (p.data.stature || 1) * depthScale(p.y)) + "px";
      });

      /* 등불 줄 — 좌판·이름표·캐릭터를 가로지르지 않게 먼 시장 입구 위 한 줄만 건다 */
      oh.innerHTML = "";
      var ly = EXTRA + D.top - 34;
      var wire = make("div", "mkt3d-wire");
      wire.style.top = ly + "px";
      wire.style.left = "0";
      wire.style.right = "0";
      oh.appendChild(wire);
      for (var lx = 24; lx < view.camW - 8; lx += 52) {
        var lamp = make("div", "mkt3d-lamp");
        lamp.style.left = lx + "px";
        lamp.style.top = (ly + 1) + "px";
        lamp.style.animationDelay = (-(lx % 7) * 0.2) + "s";
        oh.appendChild(lamp);
      }
      /* 만국기 — 등불 줄 가운데에만 짧게 */
      var fStart = Math.max(10, view.camW / 2 - 84);
      for (var f = fStart; f < fStart + 168; f += 24) {
        var flag = make("i", "mkt3d-flag");
        flag.style.left = f + "px";
        flag.style.top = (ly + 2) + "px";
        flag.style.background = flagColors[((f - fStart) / 24 | 0) % flagColors.length];
        flag.style.animationDelay = (-(f % 5) * 0.24) + "s";
        oh.appendChild(flag);
      }

      refreshPlayer();
      keepInBounds();
    }

    /* ── 충돌 ─────────────────────────────────────────────── */
    function obstacles() {
      var list = [];
      spots.forEach(function (sp) {
        var w = shopWidth(sp);
        /* 돗자리 노점은 바닥에 깔린 폭만 막고, 좌판·수레는 그림만큼 막는다 */
        var half = (sp.shop.kind === "mat" ? w * 0.42 : w / 2 - 5);
        /* 발밑(진열대 앞)에서 뒤로 그림이 차지하는 깊이 — 그림 비율에서 어림한다 */
        var depth = sp.shop.counter ? w * 0.78
          : sp.shop.kind === "mat" ? w * 0.30
          : sp.side === "rim" ? w * 0.52
          : w * 0.46;
        list.push({x0: sp.x - half, x1: sp.x + half, y0: sp.y - depth, y1: sp.y + 4});
      });
      return list;
    }
    var OBST = [];

    function blocked(x, y) {
      for (var i = 0; i < OBST.length; i += 1) {
        var o = OBST[i];
        if (x > o.x0 - R && x < o.x1 + R && y > o.y0 - R && y < o.y1 + R) return true;
      }
      return false;
    }
    function keepInBounds() {
      me.x = clamp(me.x, WALK.minX, WALK.maxX);
      me.y = clamp(me.y, WALK.minY, WALK.maxY);
    }
    /* 목표 쪽으로 한 걸음 — 매대에 막히면 각도를 조금씩 꺾어 비켜 간다 */
    var SLIDE = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.9, -1.9, 2.4, -2.4];
    function stepToward(tx, ty, step) {
      var dx = tx - me.x, dy = ty - me.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 0.0001) return 0;
      var ang = Math.atan2(dy, dx);
      for (var i = 0; i < SLIDE.length; i += 1) {
        var a = ang + SLIDE[i];
        var nx = clamp(me.x + Math.cos(a) * step, WALK.minX, WALK.maxX);
        var ny = clamp(me.y + Math.sin(a) * step, WALK.minY, WALK.maxY);
        if (blocked(nx, ny)) continue;
        if (nx === me.x && ny === me.y) continue;
        if (Math.abs(nx - me.x) > 0.05) me.face = nx < me.x ? -1 : 1;
        me.x = nx;
        me.y = ny;
        return step;
      }
      return 0;
    }

    function standSpot(sp) {
      /* 좌판·매대 앞 — 그림 앞쪽(화면 아래) 바닥.
         외곽 노점은 앞이 바닥 끝이라, 앞이 막히면 그림 뒤(화면 위) 길 쪽에 선다. */
      var ys;
      if (sp.side === "rim") {
        ys = sp.shop.kind === "mat"
          ? [artTop(sp) - 16, sp.y + 26]
          : [sp.y + 26, artTop(sp) - 20];
      } else {
        ys = [sp.y + (sp.shop.counter ? STAND.counter : STAND.stall)];
      }
      var xs = [0, -24, 24, -40, 40];
      for (var j = 0; j < ys.length; j += 1) {
        for (var i = 0; i < xs.length; i += 1) {
          var tx = clamp(sp.x + xs[i], WALK.minX, WALK.maxX);
          var ty = clamp(ys[j], WALK.minY, WALK.maxY);
          if (!blocked(tx, ty)) return {x: tx, y: ty};
        }
      }
      return {x: sp.x, y: clamp(ys[0], WALK.minY, WALK.maxY)};
    }

    /* ── 사장 그리기 ───────────────────────────────────────── */
    function refreshPlayer() {
      var ph = D.actorHeight * HI.player * depthScale(me.y);
      playerEl.style.width = (ph * 0.62) + "px";
      playerEl.style.height = ph + "px";
      playerEl.style.left = sx(me.x) + "px";
      playerEl.style.top = sy(me.y) + "px";
      playerEl.style.zIndex = 100 + Math.round(me.y / 4);
      playerEl.classList.toggle("is-left", me.face < 0);
      playerEl.classList.toggle("is-walk", me.walking || animHold);
    }
    var animHold = false;

    /* ── 비서 한 걸음 ─────────────────────────────────────── */
    function stepSecretary(dt) {
      if (!sec) return;
      var beat = 1 - Math.exp(-dt / SEC_BEAT);
      sec.lagX += (me.x - sec.lagX) * beat;
      sec.lagY += (me.y - sec.lagY) * beat;
      /* 설 자리 — 사장 왼쪽 곁을 먼저 보고, 매대에 막히면 오른쪽·앞·뒤로 비켜선다.
         한박자 늦은 자리(sec.lagX·lagY)를 기준으로 잡아 사장이 방향을 바꿔도 곧바로 따라 하지 않는다. */
      var SEAT = [[-SEC_GAP_X, 16], [SEC_GAP_X, 16], [0, 30], [-SEC_GAP_X, -14], [SEC_GAP_X, -14], [0, -26]];
      var tx = sec.lagX, ty = sec.lagY + 16;
      for (var i = 0; i < SEAT.length; i += 1) {
        var cx2 = clamp(sec.lagX + SEAT[i][0], WALK.minX, WALK.maxX);
        var cy2 = clamp(sec.lagY + SEAT[i][1], WALK.minY, WALK.maxY);
        /* 가장자리라 밀려 들어가 사장 몸에 겹칠 자리면 건너뛴다 */
        var tooClose = Math.abs(cx2 - sec.lagX) < SEC_GAP_X * 0.55 && Math.abs(cy2 - sec.lagY) < 18;
        if (tooClose) continue;
        tx = cx2; ty = cy2;
        if (!blocked(cx2, cy2)) break;
      }
      var dx = tx - sec.x, dy = ty - sec.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var maxStep = SEC_SPEED * dt;
      if (dist <= maxStep) {
        if (!blocked(tx, ty)) { sec.x = tx; sec.y = ty; }
        sec.walk = false;
      } else {
        var nx = sec.x + dx / dist * maxStep;
        var ny = sec.y + dy / dist * maxStep;
        /* 매대·통로를 그대로 지나가지 않게 사장과 같은 충돌 규칙을 따른다 */
        if (!blocked(nx, ny)) { sec.x = nx; sec.y = ny; }
        else if (!blocked(nx, sec.y)) { sec.x = nx; }
        else if (!blocked(sec.x, ny)) { sec.y = ny; }
        sec.walk = true;
        if (Math.abs(dx) > 1) sec.face = dx < 0 ? -1 : 1;
      }
      var sh = D.actorHeight * HI.sec * depthScale(sec.y);
      secEl.style.height = sh + "px";
      secEl.style.left = sx(sec.x) + "px";
      secEl.style.top = sy(sec.y) + "px";
      secEl.style.zIndex = 100 + Math.round(sec.y / 4) - 1;
      secEl.classList.toggle("is-left", sec.face < 0);
      secEl.classList.toggle("is-walk", sec.walk && !reduceMotion.matches);
    }

    /* ── 값 ───────────────────────────────────────────────── */
    function unitsNow() { return ctx.units ? ctx.units() : 0; }
    function bonusNow() { return ctx.bonus ? ctx.bonus() : 0; }
    function cashNow() { return business.cash; }

    function refreshHud() {
      hudStock.textContent = (ctx.marketName ? ctx.marketName + " · " : "") + "총 재고 " + unitsNow() + "개";
      hudBonus.textContent = "매출 보너스 +" + bonusNow().toFixed(1) + "%";
      hudCash.textContent = (ctx.shortWon ? ctx.shortWon(cashNow()) : ctx.formatWon(cashNow())) + "원";
      if (currentShop) refreshSheetNumbers();
      refreshList();
    }

    function itemOf(shop) {
      return items.find(function (it) { return it.key === shop.item; }) || null;
    }

    function refreshSheetNumbers() {
      if (!currentShop) return;
      var item = itemOf(currentShop);
      if (!item) return;
      var deal = dealOf(currentShop);
      var unit = deal ? deal.unit : item.unit;
      var stock = Number((ctx.pantryOf ? ctx.pantryOf()[item.key] : 0)) || 0;
      sheetShop.textContent = currentShop.name;
      sheetMerchant.textContent = currentShop.merchant.name + " · " + currentShop.merchant.role;
      sheetFace.src = currentShop.merchant.img;
      sheetDeal.hidden = !deal;
      if (deal) sheetDeal.textContent = "\uD83C\uDF89 오늘의 행사 · " + deal.rate + "% 특가";
      itemBox.classList.toggle("is-deal", !!deal);
      itemIcon.innerHTML = ICONS[item.key] || "";
      itemName.textContent = item.name;
      /* 행사 좌판은 원가에 취소선을 긋고 할인가를 나란히 보여 준다 */
      if (deal) {
        itemPrice.innerHTML = "1개 <s>" + ctx.formatWon(item.unit) + "</s> " + ctx.formatWon(unit)
          + " · 재고 " + stock + "개";
      } else {
        itemPrice.textContent = "1개 " + ctx.formatWon(item.unit) + " · 재고 " + stock + "개";
      }
      packButtons.forEach(function (b) {
        var pack = Number(b.dataset.pack);
        var cost = unit * pack;
        b.lastElementChild.textContent = ctx.formatWon(cost);
        b.classList.toggle("is-poor", business.cash < cost);
        b.classList.toggle("is-deal", !!deal);
      });
      footStock.textContent = "총 재고 " + unitsNow() + "개 · 보너스 +" + bonusNow().toFixed(1) + "%";
      footCash.textContent = "현금 " + ctx.formatWon(business.cash);
    }

    /* ── 말풍선 ───────────────────────────────────────────── */
    function hideBubbles() {
      Object.keys(shopNodes).forEach(function (id) { shopNodes[id].say.hidden = true; });
      clearTimeout(bubbleTimer);
    }
    function sayLine(shop, text) {
      if (!text) return;
      var node = shopNodes[shop.id];
      if (!node) return;
      node.say.textContent = text;
      node.say.hidden = false;
      /* 말풍선이 무대 밖으로 잘리지 않게 안으로 밀어 넣는다 */
      node.say.style.setProperty("--dx", "0px");
      var r = node.say.getBoundingClientRect();
      var s = stage.getBoundingClientRect();
      var dx = 0;
      if (r.right > s.right - 8) dx = s.right - 8 - r.right;
      if (r.left + dx < s.left + 8) dx = s.left + 8 - r.left;
      if (dx) node.say.style.setProperty("--dx", (dx / view.s) + "px");
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { node.say.hidden = true; }, 4200);
    }

    /* ── 장부 열기·닫기 ───────────────────────────────────── */
    function liftFor() {
      /* 장부가 열리면 사장을 가리지 않게 카메라를 올린다(px)
         sy() 에는 화면 위로 숨긴 EXTRA 가 들어 있으니 빼고 화면 위치로 따진다. */
      var sheetTop = stage.clientHeight - 226;
      var py = (sy(me.y) - EXTRA) * view.s;
      return clamp(py - (sheetTop - 30), 0, (EXTRA - 60) * view.s);
    }
    function openSheet(shop) {
      currentShop = shop;
      refreshSheetNumbers();
      var line = pick(shop.merchant.lines.greet);
      sheetLine.textContent = "\u201c" + line + "\u201d";
      sheetNote.textContent = "";
      sheet.hidden = false;
      stage.classList.add("has-sheet");
      requestAnimationFrame(function () { sheet.classList.add("is-open"); });
      hint.classList.add("is-gone");
      sayLine(shop, line);
      markNear(shop);
    }
    function closeSheet() {
      if (!currentShop) return;
      currentShop = null;
      sheet.classList.remove("is-open");
      stage.classList.remove("has-sheet");
      sheetNote.textContent = "";
      setTimeout(function () {
        if (!currentShop) sheet.hidden = true;
      }, 220);
    }
    sheetClose.addEventListener("click", closeSheet);
    talkBtn.addEventListener("click", function () {
      if (!currentShop) return;
      var lines = currentShop.merchant.lines;
      var line = pick(lines.deal.concat(lines.chat, lines.greet));
      sheetLine.textContent = "\u201c" + line + "\u201d";
      sayLine(currentShop, line);
    });
    packButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        if (!currentShop) return;
        var item = itemOf(currentShop);
        if (!item) return;
        var deal = dealOf(currentShop);
        var pack = Number(b.dataset.pack);
        /* 행사 좌판은 할인가(unit)만 바꾼 사본을 넘긴다 — 재고·현금 계산은 기존 그대로 */
        var bought = deal
          ? {key: item.key, name: item.name, unit: deal.unit, note: item.note}
          : item;
        var result = ctx.buy(bought, pack);
        if (!result || !result.ok) {
          sheetNote.textContent = result && result.reason === "cash"
            ? "현금이 부족해요." : "지금은 살 수 없어요.";
          sheetNote.classList.add("is-warn");
          return;
        }
        sheetNote.classList.remove("is-warn");
        sheetNote.textContent = ctx.formatWon(result.cost) + " \u2014 " + item.name + " " + pack
          + "개를 " + (deal ? "특가로 " : "") + "사 왔어요.";
        playerEl.classList.add("is-happy");
        setTimeout(function () { playerEl.classList.remove("is-happy"); }, 520);
        refreshSheetNumbers();
        refreshHud();
        sayLine(currentShop, pick(currentShop.merchant.lines.chat));
      });
    });

    /* ── 가까운 매대 표시 ─────────────────────────────────── */
    function markNear(shop) {
      Object.keys(shopNodes).forEach(function (id) {
        var node = shopNodes[id];
        var on = shop ? (id === shop.id) : false;
        node.el.classList.toggle("is-near", on);
        if (node.merchant) node.merchant.classList.toggle("is-near", on);
      });
      me.near = shop || null;
    }
    function nearestShop() {
      var best = null, bestD = 1e9;
      spots.forEach(function (sp) {
        var d = Math.hypot(me.x - sp.x, me.y - (sp.y + (sp.shop.counter ? STAND.counter : STAND.stall)));
        if (d < bestD) { bestD = d; best = sp.shop; }
      });
      return {shop: best, dist: bestD};
    }

    /* ── 이동 ─────────────────────────────────────────────── */
    /* ── 길 찾기 — 매대를 돌아가는 길 ───────────────────────
       격자(16단위)에서 BFS로 최단 길을 찾아 그 길을 따라 걸어간다.
       목표를 정했을 때만 계산하고, 걷는 동안은 점만 넘긴다. */
    var GRID = 12;
    var GW = 0;
    var GH = 0;
    function sizeGrid() {
      GW = Math.floor((WALK.maxX - WALK.minX) / GRID) + 1;
      GH = Math.floor((WALK.maxY - WALK.minY) / GRID) + 1;
    }
    sizeGrid();
    function cellFree(cx, cy) {
      if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) return false;
      return !blocked(WALK.minX + cx * GRID, WALK.minY + cy * GRID);
    }
    function findPath(tx, ty) {
      var sx = clamp(Math.round((me.x - WALK.minX) / GRID), 0, GW - 1);
      var sy = clamp(Math.round((me.y - WALK.minY) / GRID), 0, GH - 1);
      var gx = clamp(Math.round((tx - WALK.minX) / GRID), 0, GW - 1);
      var gy = clamp(Math.round((ty - WALK.minY) / GRID), 0, GH - 1);
      if (!cellFree(gx, gy)) {
        /* 목표 칸이 막혀 있으면 가까운 빈 칸으로 */
        var best = null, bestD = 1e9;
        for (var yy = Math.max(0, gy - 4); yy <= Math.min(GH - 1, gy + 4); yy += 1) {
          for (var xx = Math.max(0, gx - 4); xx <= Math.min(GW - 1, gx + 4); xx += 1) {
            if (!cellFree(xx, yy)) continue;
            var d = (xx - gx) * (xx - gx) + (yy - gy) * (yy - gy);
            if (d < bestD) { bestD = d; best = [xx, yy]; }
          }
        }
        if (!best) return null;
        gx = best[0]; gy = best[1];
      }
      var total = GW * GH;
      var prev = new Int32Array(total).fill(-1);
      var seen = new Uint8Array(total);
      var queue = [sy * GW + sx];
      seen[sy * GW + sx] = 1;
      var head = 0;
      var goal = gy * GW + gx;
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      while (head < queue.length) {
        var cur = queue[head]; head += 1;
        if (cur === goal) break;
        var cy2 = (cur / GW) | 0, cx2 = cur - cy2 * GW;
        for (var i = 0; i < dirs.length; i += 1) {
          var nx2 = cx2 + dirs[i][0], ny2 = cy2 + dirs[i][1];
          if (!cellFree(nx2, ny2)) continue;
          /* 대각선은 양옆 칸도 비어야 지나간다 */
          if (dirs[i][0] && dirs[i][1] && (!cellFree(cx2 + dirs[i][0], cy2) || !cellFree(cx2, cy2 + dirs[i][1]))) continue;
          var id = ny2 * GW + nx2;
          if (seen[id]) continue;
          seen[id] = 1;
          prev[id] = cur;
          queue.push(id);
        }
      }
      if (!seen[goal]) return null;
      var path = [];
      var at = goal;
      while (at !== -1 && at !== sy * GW + sx) {
        var py2 = (at / GW) | 0, px2 = at - py2 * GW;
        path.push([WALK.minX + px2 * GRID, WALK.minY + py2 * GRID]);
        at = prev[at];
      }
      path.reverse();
      path.push([tx, ty]);
      return path;
    }

    function walkTo(x, y, shop) {
      me.tx = clamp(x, WALK.minX, WALK.maxX);
      me.ty = clamp(y, WALK.minY, WALK.maxY);
      me.path = findPath(me.tx, me.ty) || [];
      me.want = shop || null;
      me.walking = true;
      hideBubbles();
      if (shop) closeSheet();
    }
    function goToShop(shop) {
      var node = shopNodes[shop.id];
      var sp = node && node.sp;
      if (!sp) return;
      var target = standSpot(sp);
      if (Math.hypot(me.x - target.x, me.y - target.y) < 12) {
        me.walking = false;
        openSheet(shop);
        return;
      }
      walkTo(target.x, target.y, shop);
    }
    function arrive() {
      me.walking = false;
      if (me.want) {
        var shop = me.want;
        me.want = null;
        openSheet(shop);
      }
    }

    /* ── 손짓 ─────────────────────────────────────────────── */
    padButtons.forEach(function (b) {
      ["pointerdown"].forEach(function (evt) {
        b.el.addEventListener(evt, function (e) {
          e.preventDefault();
          e.stopPropagation();
          me.holdX = b.dx;
          me.holdY = b.dy;
          me.walking = false;
          me.want = null;
          animHold = true;
          hideBubbles();
          closeSheet();
          if (b.dx) me.face = b.dx < 0 ? -1 : 1;
          hint.classList.add("is-gone");
        });
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (evt) {
        b.el.addEventListener(evt, function () {
          me.holdX = 0;
          me.holdY = 0;
          animHold = false;
        });
      });
    });

    /* 바닥 누르기 → 그 자리로 / 좌판 누르기 → 가게 앞으로 (좌판 핸들러가 먼저 받는다) */
    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button, .mkt-sheet, .mkt-hud, .mkt-pad, .mkt-list, .mkt3d-merchant, .mkt3d-counter")) return;
      var rect = stage.getBoundingClientRect();
      var lx = (e.clientX - rect.left) / view.s;
      var ly = (e.clientY - rect.top) / view.s + view.lift / view.s + EXTRA;
      var wx = lx - view.cx;
      var wy = (ly - Y0) / D.k;
      closeSheet();
      me.want = null;
      walkTo(wx, wy, null);
      hint.classList.add("is-gone");
    });
    stage.addEventListener("scroll", function () {
      if (stage.scrollLeft) stage.scrollLeft = 0;
      if (stage.scrollTop) stage.scrollTop = 0;
    });
    stage.tabIndex = 0;
    stage.addEventListener("keydown", function (e) {
      var map = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]};
      var dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      me.holdX = dir[0];
      me.holdY = dir[1];
      me.walking = false;
      animHold = true;
      closeSheet();
      setTimeout(function () { me.holdX = 0; me.holdY = 0; animHold = false; }, 260);
    });

    /* ── 지나가는 화물트럭·냉동탑차 ─────────────────────────
       가끔 한 대씩(다 지나가면 11~20초 뒤 다음 차) 입구 통로를 가로지른다.
       지나는 줄은 첫 좌판 줄의 천막·이름표보다 위라, 지나가는 동안에도 이름표와
       상단 정보바를 가리지 않는다. 그림은 왼쪽을 보고 서 있으니 오른쪽으로 갈 때 뒤집는다. */
    var clock = 0;
    var truck = {active: null, next: 2.6, idx: -1};
    function placeTruck() {
      var a = truck.active;
      if (!a) return;
      a.el.style.left = (view.cx + a.x) + "px";
      a.el.style.top = view.truckBase + "px";
      a.el.style.width = a.w + "px";
      a.el.style.zIndex = 100 + Math.round(view.truckY / 4);
      var bob = reduceMotion.matches ? 0 : Math.sin(clock * 7 + a.seed) * 0.55;
      a.el.style.transform = "translate(-50%, -100%) scaleX(" + (a.dir < 0 ? 1 : -1)
        + ") translateY(" + bob.toFixed(2) + "px)";
    }
    function spawnTruck(dir) {
      if (!truckEls.length) return null;
      if (truck.active) truck.active.el.hidden = true;
      truck.idx = (truck.idx + 1) % truckEls.length;
      var t = truckEls[truck.idx];
      var w = (t.data.w || 86) * depthScale(view.truckY);
      var d = dir || (Math.random() < 0.5 ? 1 : -1);
      truck.active = {
        el: t.el,
        w: w,
        dir: d,
        x: -d * (view.camW / 2 + w),
        speed: (view.camW + w * 2.4) / (t.data.sec || 9),
        seed: Math.random() * 6,
      };
      t.el.hidden = false;
      placeTruck();
      return truck.active;
    }

    /* ── 사람들 수다 — 한 박자씩 ────────────────────────────
       시장은 왁자지껄해야 한다(현민 님). 다만 말풍선이 화면을 덮지 않게
       한 번에 2~4개, 서로 떨어진 사람 위에서만 짧게 떴다 사라진다. */
    function chatterPerson(c) {
      if (!c.kind) return null;
      if (c.kind === "passer") {
        return {x: c.obj.x, y: c.obj.y,
          h: D.actorHeight * HI.passer * (c.obj.data.stature || 1) * depthScale(c.obj.y)};
      }
      var b = c.obj;
      if (b.el.hidden || b.x === undefined) return null;
      return {x: b.x, y: b.y,
        h: D.actorHeight * HI.passer * (b.data.stature || 1) * depthScale(b.y)};
    }
    function updateChatter(dt) {
      chat.retarget -= dt;
      if (chat.retarget <= 0) {
        chat.target = 2 + Math.floor(Math.random() * 3);
        chat.retarget = 7 + Math.random() * 7;
      }
      chatPool.forEach(function (c) {
        if (c.kind && clock >= c.until) {
          c.el.classList.add("is-out");
          c.until = 0;
          var dying = c;
          setTimeout(function () {
            if (dying.until === 0) { dying.el.hidden = true; dying.el.classList.remove("is-out"); dying.kind = null; }
          }, 220);
        }
      });
      var live = chatPool.filter(function (c) { return c.kind; });
      chat.next -= dt;
      if (!CHAT.length || reduceMotion.matches || chat.next > 0 || live.length >= chat.target) return;
      chat.next = 0.75 + Math.random() * 1.15;

      /* 말을 붙일 사람 — 이미 말하는 사람과 가까이 붙은 사람은 건너뛴다 */
      var people = [];
      passers.forEach(function (p) {
        if (p.y < 300 || p.y > 1030) return;
        people.push({kind: "passer", obj: p});
      });
      browsers.forEach(function (b) {
        if (b.el.hidden || b.x === undefined || b.y > 1000) return;
        people.push({kind: "browser", obj: b});
      });
      for (var t = 0; t < 10; t += 1) {
        var who = people[Math.floor(Math.random() * people.length)];
        if (!who) return;
        var pt = who.kind === "passer"
          ? {x: who.obj.x, y: who.obj.y}
          : {x: who.obj.x, y: who.obj.y};
        if (chatPool.some(function (c) { return c.kind && c.obj === who.obj; })) continue;
        /* 말풍선끼리, 그리고 행사 호객 말풍선과 겹치지 않게 */
        var px0 = sx(pt.x), py0 = sy(pt.y);
        var clash = false;
        for (var ck = 0; ck < cheers.length; ck += 1) {
          var ce = cheers[ck];
          if (ce.el.hidden) continue;
          var ex = parseFloat(ce.el.style.left) || 0, ey = parseFloat(ce.el.style.top) || 0;
          if (Math.abs(ex - px0) < 58 && Math.abs(ey - py0) < 40) { clash = true; break; }
        }
        if (clash) continue;
        if (chatPool.some(function (c) {
          if (!c.kind) return false;
          var dx0 = Math.abs(sx(c.x) - px0), dy0 = Math.abs(sy(c.y) - py0);
          return dx0 < 74 && dy0 < 38;
        })) continue;
        /* 말이 화면 위로 너무 올라가 이름표를 가리면 건너뛴다 */
        var hh = who.kind === "passer"
          ? D.actorHeight * HI.passer * (who.obj.data.stature || 1) * depthScale(who.obj.y)
          : D.actorHeight * HI.passer * (who.obj.data.stature || 1) * depthScale(who.obj.y);
        if (sy(who.obj.y) - hh - 30 < Y0 - EXTRA + 60) continue;
        var slot = null;
        for (var i = 0; i < chatPool.length; i += 1) {
          if (!chatPool[i].kind && chatPool[i].el.hidden) { slot = chatPool[i]; break; }
        }
        if (!slot) return;
        var pick2 = Math.floor(Math.random() * CHAT.length);
        if (pick2 === chat.lastLine) pick2 = (pick2 + 1 + Math.floor(Math.random() * 3)) % CHAT.length;
        chat.lastLine = pick2;
        slot.kind = who.kind;
        slot.obj = who.obj;
        slot.x = pt.x;
        slot.y = pt.y;
        slot.h = hh;
        slot.el.textContent = CHAT[pick2];
        slot.el.classList.remove("is-out");
        slot.el.hidden = false;
        slot.until = clock + 2.3 + Math.random() * 1.4;
        return;
      }
    }

    /* ── 한 프레임 ─────────────────────────────────────────── */
    function tick(now) {
      if (destroyed || !stage.isConnected || (ctx.isOpen && !ctx.isOpen())) {
        destroyed = true;
        stage.dataset.stopped = "1";
        raf = 0;
        return;
      }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      clock += dt;

      OBST = obstacles();

      var step = D.speed * dt;
      if (me.holdX || me.holdY) {
        var len = Math.sqrt(me.holdX * me.holdX + me.holdY * me.holdY) || 1;
        stepToward(me.x + me.holdX / len * 40, me.y + me.holdY / len * 40, step);
      } else if (me.walking) {
        var aim = (me.path && me.path.length) ? me.path[0] : [me.tx, me.ty];
        var dx = aim[0] - me.x, dy = aim[1] - me.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= 7 && me.path && me.path.length > 1) {
          me.path.shift();
        } else if (dist <= step) {
          me.x = aim[0];
          me.y = aim[1];
          if (me.path && me.path.length) {
            me.path.shift();
            if (!me.path.length) arrive();
          } else {
            arrive();
          }
        } else {
          var moved = stepToward(aim[0], aim[1], step);
          if (!moved) {
            /* 매대에 완전히 막혀 못 가면 그 자리에서 멈춘다 */
            me.walking = false;
            if (me.want) {
              var want = me.want;
              me.want = null;
              if (Math.sqrt(Math.pow(me.x - me.tx, 2) + Math.pow(me.y - me.ty, 2)) < 70) openSheet(want);
            }
          }
        }
      }

      refreshPlayer();
      stepSecretary(dt);

      /* 행인 — 닳은 모래 길(lane)을 따라 오간다 */
      passers.forEach(function (p) {
        var d = p.data;
        var lane = LANES[p.laneId];
        if (!lane || lane.len < 1) return;
        if (p.pause > 0) {
          p.pause -= dt;
        } else {
          p.f += ((d.speed * dt) / lane.len) * p.dir;
          if (p.f >= d.b) { p.f = d.b; p.dir = -1; p.pause = 1 + Math.random() * 2.2; }
          if (p.f <= d.a) { p.f = d.a; p.dir = 1; p.pause = 1 + Math.random() * 2.2; }
        }
        var pt = lanePoint(lane, p.f * lane.len);
        if (Math.abs(pt[0] - p.x) > 1.2) p.face = pt[0] < p.x ? -1 : 1;
        p.x = pt[0];
        p.y = pt[1];
        p.img.style.height = (D.actorHeight * HI.passer * (d.stature || 1) * depthScale(p.y)) + "px";
        p.el.style.left = sx(p.x) + "px";
        p.el.style.top = sy(p.y) + "px";
        p.el.style.zIndex = 100 + Math.round(p.y / 4);
        p.el.classList.toggle("is-left", p.face < 0);
      });

      /* 사람들 수다 — 붙은 사람을 따라가며 머리 위에 머문다 */
      updateChatter(dt);
      chatPool.forEach(function (c) {
        var now2 = c.kind ? chatterPerson(c) : null;
        if (!now2) return;
        c.x = now2.x;
        c.y = now2.y;
        c.h = now2.h;
        /* 화면 밖으로 잘리지 않게 좌우로 밀어 넣는다 */
        var bw = c.el.offsetWidth || 64;
        c.el.style.left = clamp(sx(c.x), bw / 2 + 4, view.camW - bw / 2 - 4) + "px";
        c.el.style.top = Math.max(8, sy(c.y) - c.h - 5) + "px";
        c.el.style.zIndex = String(900 + Math.round(c.y / 4));
      });

      /* 행사 좌판 호객 말풍선 — 가끔 짧게 뜨고 스스로 사라진다 */
      if (!reduceMotion.matches) {
        for (var ci = 0; ci < cheers.length; ci += 1) {
          var c = cheers[ci];
          if (c.hide) {
            if (clock >= c.hide) { c.el.hidden = true; c.hide = 0; }
            continue;
          }
          if (c.el.hidden && clock >= c.at) {
            var csp = spotOf(c.deal.shop.id);
            if (!csp) continue;
            var clines = (DEAL_CFG && DEAL_CFG.cheers) || ["오늘만 {rate}% 특가!"];
            c.el.textContent = pick(clines).replace("{rate}", c.deal.rate);
            var cw = (csp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(csp.y);
            var cat = (csp.shop.merchant && csp.shop.merchant.at) || 50;
            c.el.style.left = (sx(csp.x + (cat < 50 ? -1 : 1) * cw * 0.42)) + "px";
            c.el.style.top = (artTop(csp) - 26) + "px";
            c.el.style.setProperty("--dx", "0px");
            c.el.hidden = false;
            c.hide = clock + 3.5;
            c.at = clock + 7.5 + Math.random() * 4;
          }
        }
      }

      /* 화물트럭 — 다 지나가면 잠시 쉬었다 다음 차 */
      if (truck.active) {
        var tr = truck.active;
        tr.x += tr.dir * tr.speed * dt;
        if (tr.dir > 0 ? tr.x > view.camW / 2 + tr.w : tr.x < -view.camW / 2 - tr.w) {
          tr.el.hidden = true;
          truck.active = null;
          truck.next = clock + 11 + Math.random() * 9;
        } else {
          placeTruck();
        }
      } else if (clock >= truck.next) {
        spawnTruck();
      }

      /* 가까운 매대 */
      var near = nearestShop();
      if (near.dist < 52 && near.shop) markNear(near.shop);
      else if (me.near) markNear(null);

      /* 장부가 열려 있으면 카메라를 부드럽게 올린다 */
      var wantLift = currentShop ? liftFor() : 0;
      if (Math.abs(wantLift - view.lift) > 0.4) {
        view.lift += (wantLift - view.lift) * Math.min(1, dt * 7);
        if (Math.abs(wantLift - view.lift) <= 0.4) view.lift = wantLift;
        applyCam();
      }

      if (!lastHud || now - lastHud > 900) { lastHud = now; refreshHud(); }
      raf = requestAnimationFrame(tick);
    }

    /* ── 시작 ─────────────────────────────────────────────── */
    var sizeObserver = null;
    layout();
    refreshHud();
    /* 그림이 다 받아진 뒤 한 번 더 — 트럭이 지나는 줄을 천막 꼭대기에 맞춘다 */
    setTimeout(function () { if (!destroyed && stage.isConnected) layout(); }, 600);
    setTimeout(function () { hint.classList.add("is-gone"); }, 7000);
    armListAutoHide();
    if (window.ResizeObserver) {
      sizeObserver = new ResizeObserver(function () { layout(); });
      sizeObserver.observe(stage);
    } else {
      window.addEventListener("resize", layout);
    }
    raf = requestAnimationFrame(tick);

    var cleanupWatch = setInterval(function () {
      if (!stage.isConnected || (ctx.isOpen && !ctx.isOpen())) {
        destroyed = true;
        clearInterval(cleanupWatch);
        if (sizeObserver) sizeObserver.disconnect();
        if (raf) cancelAnimationFrame(raf);
      }
    }, 900);


    return {
      stage: stage,
      goToShop: goToShop,
      deals: DEALS.map(function (d) {
        return {id: d.shop.id, name: d.shop.name, rate: d.rate, unit: d.unit, base: d.item.unit};
      }),
      spawnTruck: spawnTruck,
      truckAt: function () { return truck.active; },
    };
  }

  window.SGBMarket = {mount: mount};
})();
