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
    var YAW = 13;                  /* 좌·우 줄 좌판이 통로 쪽으로 도는 각도(도) */
    /* 사람 키 — 좌판 그림(탑다운)에 맞춰 낮춘다. 사장 > 비서 > 상인·행인 */
    var HI = {player: 0.74, sec: 0.68, merchant: 0.48, counter: 0.52, passer: 0.68};
    var STAND = {stall: 44, counter: 42};   /* 좌판 앞에 서는 깊이(세계 단위) */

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
    var view = {s: 1, camW: 390, camH: 760, cx: 195, lift: 0, legX: P.legX, back: 3};
    var me = {x: 0, y: 985, tx: 0, ty: 985, walking: false, face: 1, holdX: 0, holdY: 0, want: null, near: null, path: []};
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

    function stallNode(shop) {
      var el = make("div", "mkt3d-stall side-" + shop.side);
      el.setAttribute("data-shop", shop.id);
      /* 좌판 밑 그림자 — 바닥에 딛고 선 느낌 */
      el.appendChild(make("div", "mkt3d-stall-shadow"));
      var art = make("img", "mkt3d-stall-art");
      art.src = shop.art;
      art.alt = "";
      art.decoding = "async";
      el.appendChild(art);
      /* 이름표 — 천막 위에 붙여 그림·캐릭터를 가리지 않는다 */
      el.appendChild(make("span", "mkt3d-label", shop.label || shop.short));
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
      var art = make("img", "mkt3d-counter-art");
      art.src = shop.art;
      art.alt = "";
      art.decoding = "async";
      el.appendChild(art);
      el.appendChild(make("span", "mkt3d-label", shop.label || shop.short));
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
      passers.push({
        el: el, img: img, data: p,
        x: p.from[0], y: p.from[1],
        t: (index * 0.37) % 1,
        dir: index % 2 ? -1 : 1,
        pause: 0,
        toward: 1,
      });
    });

    /* ── 소품 ─────────────────────────────────────────────── */
    var propEls = [];
    DATA.props.forEach(function (p) {
      var el = make("div", "mkt3d-prop");
      var inner;
      if (p.t === "crate") {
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
    sheet.appendChild(sheetLine);
    sheet.appendChild(buyRow);
    var sheetLast = make("div", "mkt-sheet-last");
    sheetLast.appendChild(sheetNote);
    sheetLast.appendChild(talkBtn);
    sheet.appendChild(sheetFoot);
    sheet.appendChild(sheetLast);
    stage.appendChild(sheet);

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
      return out;
    }

    function depthScale(y) { return 0.8 + 0.34 * clamp(y / D.depth, 0, 1); }

    function applyCam() {
      cam.style.transform = "scale(" + view.s.toFixed(4) + ") translateY(" + (-view.lift / view.s).toFixed(2) + "px)";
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

      /* 길 — 가운데 매대와 좌·우 좌판 사이로 밟아 닳은 자리 */
      paths.innerHTML = "";
      var walkTop = sy(P.backY) + 18;
      var walkBottom = sy(WALK.maxY) + 6;
      [-1, 1].forEach(function (side) {
        var p = make("div", "mkt3d-path");
        p.style.left = (view.cx + side * 74 - 24) + "px";
        p.style.top = walkTop + "px";
        p.style.width = "48px";
        p.style.height = Math.max(60, walkBottom - walkTop) + "px";
        p.style.borderRadius = "24px / 60px";
        paths.appendChild(p);
      });
      var cross = make("div", "mkt3d-path");
      cross.style.left = (view.cx - 58) + "px";
      cross.style.top = (walkTop - 10) + "px";
      cross.style.width = "116px";
      cross.style.height = "40px";
      cross.style.borderRadius = "48px / 20px";
      paths.appendChild(cross);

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
        var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
        node.el.style.width = w + "px";
        /* 좌·우 줄은 제자리에서 살짝만 돌려 통로 쪽을 바라보게 한다(천막 지붕이라 과한 회전은 어색하다) */
        node.el.style.setProperty("--yaw", (sp.side === "left" ? -YAW : sp.side === "right" ? YAW : 0) + "deg");
        place(node.el, sp.x, sp.y);
        node.el.style.zIndex = 100 + Math.round(sp.y / 4);

        /* 상인 — 좌판은 진열대 앞에서 손님을 맞고, 가운데 매대는 진열대 뒤에 서서 상반신만 보인다 */
        var mh = D.actorHeight * (sp.shop.counter ? HI.counter : HI.merchant) * depthScale(sp.y);
        node.merchantImg.style.height = mh + "px";
        var mx = sp.x;
        var my = sp.y;
        if (sp.shop.counter) {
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

      /* 소품 */
      propEls.forEach(function (p) {
        var d = p.data;
        p.el.style.left = sx(d.dx * clamp(view.legX / P.legX, 1, 1.45)) + "px";
        p.el.style.top = sy(d.y) + "px";
        p.el.style.zIndex = 100 + Math.round(d.y / 4);
        p.el.style.transform = "translate(-50%, -100%) scale(" + depthScale(d.y).toFixed(3) + ")";
      });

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
        var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
        var half = w / 2 - 5;
        /* 발밑(진열대 앞)에서 뒤로 그림이 차지하는 깊이 — 그림 비율에서 어림한다 */
        var depth = sp.shop.counter ? w * 0.78 : w * 0.46;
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
      /* 좌판·매대 앞 — 그림 앞쪽(화면 아래) 바닥 */
      var y = sp.y + (sp.shop.counter ? STAND.counter : STAND.stall);
      var x = sp.x;
      /* 앞이 막혀 있으면 옆으로 비켜선다 */
      var tries = [[0, 0], [-24, 0], [24, 0], [-40, 0], [40, 0]];
      for (var i = 0; i < tries.length; i += 1) {
        var tx = clamp(sp.x + tries[i][0], WALK.minX, WALK.maxX);
        var ty = clamp(y + tries[i][1], WALK.minY, WALK.maxY);
        if (!blocked(tx, ty)) return {x: tx, y: ty};
      }
      return {x: x, y: clamp(y, WALK.minY, WALK.maxY)};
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
    }

    function itemOf(shop) {
      return items.find(function (it) { return it.key === shop.item; }) || null;
    }

    function refreshSheetNumbers() {
      if (!currentShop) return;
      var item = itemOf(currentShop);
      if (!item) return;
      var stock = Number((ctx.pantryOf ? ctx.pantryOf()[item.key] : 0)) || 0;
      sheetShop.textContent = currentShop.name;
      sheetMerchant.textContent = currentShop.merchant.name + " · " + currentShop.merchant.role;
      sheetFace.src = currentShop.merchant.img;
      itemIcon.innerHTML = ICONS[item.key] || "";
      itemName.textContent = item.name;
      itemPrice.textContent = "1개 " + ctx.formatWon(item.unit) + " · 재고 " + stock + "개";
      packButtons.forEach(function (b) {
        var pack = Number(b.dataset.pack);
        var cost = item.unit * pack;
        b.lastElementChild.textContent = ctx.formatWon(cost);
        b.classList.toggle("is-poor", business.cash < cost);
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
        var pack = Number(b.dataset.pack);
        var result = ctx.buy(item, pack);
        if (!result || !result.ok) {
          sheetNote.textContent = result && result.reason === "cash"
            ? "현금이 부족해요." : "지금은 살 수 없어요.";
          sheetNote.classList.add("is-warn");
          return;
        }
        sheetNote.classList.remove("is-warn");
        sheetNote.textContent = ctx.formatWon(result.cost) + " \u2014 " + item.name + " " + pack + "개를 사 왔어요.";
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
    var GW = Math.floor((WALK.maxX - WALK.minX) / GRID) + 1;
    var GH = Math.floor((WALK.maxY - WALK.minY) / GRID) + 1;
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
      if (e.target.closest("button, .mkt-sheet, .mkt-hud, .mkt-pad, .mkt3d-merchant, .mkt3d-counter")) return;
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

      /* 행인 — from ↔ to 를 오간다 */
      passers.forEach(function (p) {
        var d = p.data;
        var ax = d.from[0] * (view.legX / P.legX), ay = d.from[1];
        var bx = d.to[0] * (view.legX / P.legX), by = d.to[1];
        if (p.pause > 0) {
          p.pause -= dt;
        } else {
          var full = Math.hypot(bx - ax, by - ay) || 1;
          p.t += (d.speed * dt / full) * p.dir;
          if (p.t >= 1) { p.t = 1; p.dir = -1; p.pause = 1 + Math.random() * 2; }
          if (p.t <= 0) { p.t = 0; p.dir = 1; p.pause = 1 + Math.random() * 2; }
        }
        p.x = ax + (bx - ax) * p.t;
        p.y = ay + (by - ay) * p.t;
        p.img.style.height = (D.actorHeight * HI.passer * (d.stature || 1) * depthScale(p.y)) + "px";
        p.el.style.left = sx(p.x) + "px";
        p.el.style.top = sy(p.y) + "px";
        p.el.style.zIndex = 100 + Math.round(p.y / 4);
        p.el.classList.toggle("is-left", (bx - ax) * p.dir < 0);
      });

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
    setTimeout(function () { hint.classList.add("is-gone"); }, 7000);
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


    return {stage: stage, goToShop: goToShop};
  }

  window.SGBMarket = {mount: mount};
})();
