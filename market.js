"use strict";

/* =========================================================================
   동네 시장 화면 — 2026-12-05 현민 님

   "식자재 구입 버튼을 누르면 시장이 나오게 해서, 시장 안에서 내 캐릭터가
    물건을 구입할 수 있게." / "상점을 찍으면 그 부분으로 캐릭터가 가게."
    / "NPC들이랑 상호작용도 좀 만들어줘."

   · 시장은 화면보다 넓은 세계(디자인 단위 1880×640)다. 화면 높이에 맞춰 배율을 곱한다.
   · 상점·바닥을 누르면 캐릭터가 걸어가고, 카메라가 캐릭터를 따라 넘어간다.
   · 상점 앞에 도착하면 그 상점의 식자재 장부(구매 목록)가 열린다.
   · 상인·지나가는 손님은 market-data.js의 대사·자리 데이터를 그대로 쓴다.
   · 배경 그림은 .mkt-bg 한 장일 뿐이라, 나중에 카툰 렌더링 3D로 바꿀 때
     이 파일의 배경 자리만 갈아끼우면 된다. 상점 데이터·구매 로직은 배경과 무관하다.

   구매는 management.js가 넘겨준 ctx.buy(item, pack) 한 곳을 거친다 —
   현금 차감·재고 보너스 계산이 기존 식자재 구입과 같은 함수를 쓴다.
   ========================================================================= */
(function () {
  var DATA = window.SGB_MARKET_DATA;
  if (!DATA) return;

  var D = DATA.design;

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
     현민 님 2026-12-12: "식자재 구입 갔을 때... 좌측에 비서랑 같이 돌아다닐 수 있게" /
     "내가 뽑은 비서랑." → 새 인물을 만들지 않고, 사무실·매장에서 그 비서를 그리는
     저장 형태({name, kind:"general"|"normal", sprite})와 같은 그림(장수는 assets/sd/{이름}.webp,
     일반인은 그 스프라이트)을 그대로 쓴다(interior.js readSecretary·secretarySpritePath와 같은 규칙).
     business.secretary가 없으면 null → 시장에 아무것도 그리지 않는다. */
  function characterOf(name) {
    if (typeof CHARACTERS === "undefined" || !Array.isArray(CHARACTERS)) return null;
    for (var i = 0; i < CHARACTERS.length; i += 1) {
      if (CHARACTERS[i].name === name) return CHARACTERS[i];
    }
    return null;
  }

  /* 일반인 비서의 그림 — 저장된 sprite가 없을 때 이름으로 후보 풀에서 찾는다. */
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

  /* 비서 자리 — 사장의 왼쪽 곁 (interior.js 매장 방문 비서와 같은 규칙)
     · 늘 사장의 왼쪽, 한박자(시간상수 0.28초 ≈ 자리 잡기 0.8초) 늦게 따라온다.
     · 사장이 빨리 걸을수록 왼쪽 간격을 조금 더 벌려 걷는 동안에도 몸이 겹치지 않는다.
     · 사장보다 한 겹 뒤 레이어(z-index 7 < 사장 8)라 앞을 가리지 않는다. */
  var SECRETARY_BEAT = 0.28;   /* 한박자 — 사장 걸음을 따라붙는 시간상수(초) */
  var SECRETARY_GAP = 82;      /* 멈춰 있을 때 사장 중심에서 왼쪽으로 이만큼(디자인 단위) */
  var SECRETARY_GAP_SWING = 30;/* 빨리 걸을수록 더 벌린다 */
  var SECRETARY_GAP_MIN = 74;  /* 좁은 구간에서도 이만큼은 띄운다 */
  var SECRETARY_GAP_MAX = 118; /* 방향을 바꿔도 이보다 멀어지지 않게 */
  var SECRETARY_SPEED = 340;   /* 비서 걸음 — 사장(260)보다 조금 빨라 한박자 뒤에 자리로 돌아온다 */
  var SECRETARY_EDGE = 40;     /* 시장 왼쪽 끝 — 비서 몸(반폭 약 32)이 잘리지 않게 */

  function mount(container, ctx) {
    var business = ctx.business;
    var items = ctx.items || [];
    var player = ctx.getPlayer ? ctx.getPlayer() : null;
    var shopDefs = DATA.shops;
    var actorHeight = D.actorHeight || 136;
    function actorScale(stature, depth) {
      return actorHeight * (stature || 1) * clamp(1 - (depth || 0) / 370, 0.88, 1);
    }

    /* ── 뼈대 ─────────────────────────────────────────────── */
    var stage = make("div", "mkt-stage");
    stage.setAttribute("role", "application");
    stage.setAttribute("aria-label", "동네 시장 — 상점을 누르면 캐릭터가 걸어갑니다");

    var world = make("div", "mkt-world");
    var bg = make("div", "mkt-bg");
    world.style.setProperty("--mkt-actor-height", actorHeight + "px");
    world.appendChild(bg);

    var wires = make("div", "mkt-wires");
    wires.setAttribute("aria-hidden", "true");
    world.appendChild(wires);

    var propsLayer = make("div", "mkt-props");
    propsLayer.setAttribute("aria-hidden", "true");
    world.appendChild(propsLayer);

    var shopsLayer = make("div", "mkt-shops");
    world.appendChild(shopsLayer);

    var walkLayer = make("div", "mkt-walkers");
    world.appendChild(walkLayer);

    /* 말풍선은 캐릭터·상인 위에 떠야 해서 따로 한 겹으로 얹는다 */
    var bubbleLayer = make("div", "mkt-bubbles");
    world.appendChild(bubbleLayer);

    /* 축제 만국기 — 하늘을 비지 않게 채우는 장식(배경 대신 갈아끼울 수 있는 한 겹) */
    var flags = make("div", "mkt-flags");
    flags.setAttribute("aria-hidden", "true");
    var flagColors = ["#d8452f", "#e8b64a", "#3f7d9e", "#4f8a3f", "#d8763f"];
    for (var flagIndex = 0; flagIndex < 32; flagIndex += 1) {
      var flag = make("i", "mkt-flag");
      flag.style.left = (flagIndex * 50 + 24) + "px";
      flag.style.background = flagColors[flagIndex % flagColors.length];
      flag.style.animationDelay = (-(flagIndex % 7) * 0.28) + "s";
      flags.appendChild(flag);
    }
    world.appendChild(flags);

    var playerEl = make("div", "mkt-player");
    var playerFlip = make("div", "mkt-flip");
    var playerArt = make("div", "mkt-art");
    if (player && ctx.charSVG && typeof ctx.charSVG === "function") {
      playerArt.innerHTML = ctx.charSVG(player.char, {frame: "full"});
    } else {
      playerArt.appendChild(make("div", "mkt-fallback", "나"));
    }
    playerFlip.appendChild(playerArt);
    playerEl.appendChild(playerFlip);
    var playerShadow = make("div", "mkt-shadow");
    playerEl.appendChild(playerShadow);
    world.appendChild(playerEl);

    var glow = make("div", "mkt-glow");
    glow.setAttribute("aria-hidden", "true");
    stage.appendChild(world);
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

    var hint = make("p", "mkt-hint", "상점을 누르면 걸어가요 · 바닥을 눌러도 돼요");
    stage.appendChild(hint);

    /* 좌우 걷기 버튼 */
    var controls = make("div", "mkt-controls");
    var prevBtn = make("button", "mkt-pad mkt-pad-prev");
    prevBtn.type = "button";
    prevBtn.setAttribute("aria-label", "왼쪽으로 걷기");
    prevBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var nextBtn = make("button", "mkt-pad mkt-pad-next");
    nextBtn.type = "button";
    nextBtn.setAttribute("aria-label", "오른쪽으로 걷기");
    nextBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    controls.appendChild(prevBtn);
    controls.appendChild(nextBtn);
    stage.appendChild(controls);

    /* ── 상점 장부(구매 목록) ───────────────────────────────── */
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

    container.appendChild(stage);

    /* ── 상태 ─────────────────────────────────────────────── */
    var scale = 1;
    var viewW = 0;
    var worldW = D.width;
    var cam = 0;
    var playerState = {x: 300, target: 300, facing: 1, walking: false, wantShop: null, talking: false};
    var currentShop = null;
    var holdDir = 0;
    var raf = 0;
    var lastT = 0;
    var destroyed = false;
    var bubbleTimer = 0;
    var lastHud = 0;
    var lift = 0;               /* 장부가 열릴 때 무대를 살짝 들어 올려 캐릭터가 가려지지 않게 */
    var shopNodes = {};
    var passers = [];

    /* ── 비서 동행 — business.secretary에 뽑아 둔 비서가 있을 때만 ──────────
       시장에서 사장만 혼자 돌아다니지 않고, 왼쪽 곁에 비서가 한박자 늦게 따라온다.
       (없으면 이 블록을 건너뛰므로 시장 화면·좌표·성능이 지금과 똑같다) */
    var secretary = readSecretary(business);
    var secEl = null;
    var secState = null;
    if (secretary) {
      secEl = make("div", "mkt-sec");
      secEl.setAttribute("aria-hidden", "true");
      var secFlip = make("div", "mkt-flip");
      var secImg = make("img", "mkt-sec-img");
      secImg.src = secretarySpritePath(secretary);
      secImg.alt = "";
      secImg.decoding = "async";
      /* 그림 파일이 없으면 이름표만 떠 있는 빈 사람을 남기지 않고 동행을 접는다 */
      secImg.addEventListener("error", function () {
        if (secEl) secEl.hidden = true;
        secState = null;
      });
      secFlip.appendChild(secImg);
      secEl.appendChild(secFlip);
      secEl.appendChild(make("div", "mkt-shadow"));
      /* 이름표 — 사무실·매장 비서와 같은 "비서 · 이름"과 같은 색(청록·파랑) */
      var secTag = make("div", "mkt-sec-tag");
      secTag.appendChild(make("span", "dot"));
      secTag.appendChild(document.createTextNode("비서 · " + secretary.name));
      secEl.appendChild(secTag);
      world.appendChild(secEl);
      var secStartX = clamp(playerState.x - SECRETARY_GAP, SECRETARY_EDGE, D.walkMax);
      secState = {x: secStartX, lagX: playerState.x, prevOwnerX: playerState.x,
        smoothVX: 0, facing: 1, walking: false};
      secEl.style.left = secStartX + "px";
      secEl.style.bottom = (D.height - D.feet) + "px";
    }
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* 비서 한 걸음 — 사장의 왼쪽 곁 자리로 따라간다.
       · lagX: 사장 위치를 한박자(0.28초) 늦게 따라가는 목표점 → 사장이 방향을 바꾸거나
         멈추면 곧바로 따라 하지 않고 한 템포 뒤에 왼쪽 자리로 돌아온다.
       · 걷는 동안은 간격을 조금 더 벌리고, 사장 몸 앞(오른쪽)으로는 절대 나가지 않는다.
       · 시장 왼쪽 끝( SECRETARY_EDGE )에서 멈춘다 — 그때도 사장이 앞 레이어라 가리지 않는다. */
    function stepSecretary(dt) {
      if (!secState) return;
      var beat = 1 - Math.exp(-dt / SECRETARY_BEAT);
      secState.lagX += (playerState.x - secState.lagX) * beat;
      var vx = (playerState.x - secState.prevOwnerX) / Math.max(dt, 0.0001);
      secState.prevOwnerX = playerState.x;
      secState.smoothVX += (vx - secState.smoothVX) * beat;
      var speed = Math.min(Math.abs(secState.smoothVX), 320);
      var gap = clamp(SECRETARY_GAP + speed / 260 * SECRETARY_GAP_SWING,
        SECRETARY_GAP_MIN, SECRETARY_GAP_MAX);
      var low = Math.max(SECRETARY_EDGE, playerState.x - SECRETARY_GAP_MAX);
      var high = playerState.x - SECRETARY_GAP_MIN;
      var targetX = clamp(secState.lagX - gap, low, Math.max(low, high));
      if (reduceMotion.matches) {
        secState.x = targetX;
        secState.walking = false;
      } else {
        var dx = targetX - secState.x;
        var maxStep = SECRETARY_SPEED * dt;
        if (Math.abs(dx) <= maxStep) secState.x = targetX;
        else secState.x += Math.sign(dx) * maxStep;
        /* 사장이 걷는 동안에는 한 프레임에 1px 넘게 따라붙으므로 걷는 표정(발놀림)이 켜진다 */
        secState.walking = Math.abs(dx) > 1.2;
        if (dx < -0.3) secState.facing = -1;
        else if (dx > 0.3) secState.facing = 1;
      }
      secEl.style.left = secState.x.toFixed(2) + "px";
      secEl.classList.toggle("is-walk", secState.walking);
      secEl.classList.toggle("is-left", secState.facing < 0);
    }

    function unitsNow() { return ctx.units ? ctx.units() : 0; }
    function bonusNow() { return ctx.bonus ? ctx.bonus() : 0; }
    function cashNow() { return business.cash; }

    function refreshHud() {
      var units = unitsNow();
      hudStock.textContent = (ctx.marketName ? ctx.marketName + " · " : "") + "총 재고 " + units + "개";
      hudBonus.textContent = "매출 보너스 +" + bonusNow().toFixed(1) + "%";
      hudCash.textContent = (ctx.shortWon ? ctx.shortWon(cashNow()) : ctx.formatWon(cashNow())) + "원";
      if (currentShop) refreshSheetNumbers();
    }

    /* ── 소품 ─────────────────────────────────────────────── */
    function propNode(p) {
      var el;
      if (p.t === "crate") {
        el = make("div", "mkt-prop mkt-crate tone-" + (p.tone || "wood"));
        el.style.setProperty("--pw", (p.w || 50));
        if (p.goods) {
          var goods = make("span", "mkt-crate-goods");
          goods.style.setProperty("--goods", p.goods);
          el.appendChild(goods);
        }
      } else if (p.t === "sack") {
        el = make("div", "mkt-prop mkt-sack");
        el.style.setProperty("--ph", p.h || 54);
      } else if (p.t === "basket") {
        el = make("div", "mkt-prop mkt-basket");
      } else if (p.t === "icebox") {
        el = make("div", "mkt-prop mkt-icebox", "얼음");
      } else if (p.t === "tag") {
        el = make("div", "mkt-prop mkt-priceTag");
        el.style.setProperty("--rot", (p.rot || 0) + "deg");
        el.appendChild(make("span", "", p.text || ""));
      } else if (p.t === "banner") {
        el = make("div", "mkt-prop mkt-banner tone-" + (p.tone || "red"));
        el.appendChild(make("span", "", p.text || ""));
      } else if (p.t === "parasol") {
        el = make("div", "mkt-prop mkt-parasol tone-" + (p.tone || "red"));
      } else if (p.t === "steam") {
        el = make("div", "mkt-prop mkt-steam");
        el.innerHTML = '<i></i><i></i><i></i>';
      } else if (p.t === "puddle") {
        el = make("div", "mkt-prop mkt-puddle");
      } else {
        return null;
      }
      el.style.left = p.x + "px";
      if (p.bottom != null) el.style.bottom = p.bottom + "px";
      return el;
    }

    DATA.props.forEach(function (p) {
      var el = propNode(p);
      if (el) propsLayer.appendChild(el);
    });

    /* ── 상점 ─────────────────────────────────────────────── */
    shopDefs.forEach(function (shop) {
      var node = make("div", "mkt-shop");
      node.style.left = shop.x + "px";
      node.style.width = D.stallWidth + "px";
      node.style.bottom = (D.height - D.stallBottom) + "px";

      var art = make("img", "mkt-stall");
      art.src = shop.art;
      art.alt = shop.name;
      art.decoding = "async";
      node.appendChild(art);

      var sign = make("div", "mkt-sign");
      sign.style.left = shop.sign.left + "%";
      sign.style.top = shop.sign.top + "%";
      sign.style.width = shop.sign.width + "%";
      sign.style.setProperty("--rot", (shop.sign.rot || 0) + "deg");
      var signText = make("span", "", shop.sign.text);
      sign.appendChild(signText);
      node.appendChild(sign);

      (shop.tags || []).forEach(function (tag) {
        var tagEl = make("div", "mkt-tag");
        tagEl.style.left = tag.left + "%";
        tagEl.style.top = tag.top + "%";
        tagEl.style.setProperty("--rot", (tag.rot || 0) + "deg");
        tagEl.appendChild(make("span", "", tag.text));
        node.appendChild(tagEl);
      });

      var hit = make("button", "mkt-shop-hit");
      hit.type = "button";
      hit.setAttribute("aria-label", shop.name + " — 눌러서 가게 앞으로 걸어가기");
      hit.appendChild(make("span", "mkt-hit-label", "가게 앞으로"));
      hit.appendChild(make("span", "mkt-hit-label mkt-hit-label-near", "장부 열기"));
      hit.addEventListener("click", function (ev) {
        ev.stopPropagation();
        goToShop(shop, true);
      });
      node.appendChild(hit);

      var merchant = make("div", "mkt-merchant");
      merchant.style.left = (shop.merchant.at || 97) + "%";
      merchant.style.setProperty("--mh", actorScale(shop.merchant.stature, 0));
      merchant.style.bottom = (D.stallBottom - D.feet - 5) + "px";
      var mImg = make("img", "mkt-merchant-img");
      mImg.src = shop.merchant.img;
      mImg.alt = "";
      mImg.decoding = "async";
      merchant.appendChild(mImg);
      var mName = make("span", "mkt-merchant-name", shop.merchant.name);
      merchant.appendChild(mName);
      merchant.setAttribute("role", "button");
      merchant.tabIndex = 0;
      merchant.setAttribute("aria-label", shop.merchant.name + " — 말 걸기");
      var say = make("div", "mkt-say");
      say.hidden = true;
      say.style.left = shop.x + "px";
      say.style.bottom = "196px";
      bubbleLayer.appendChild(say);
      merchant.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); merchant.click(); }
      });
      merchant.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (currentShop && currentShop.id === shop.id) {
          sayLine(shop, pick(shop.merchant.lines.chat));
          sheetLine.textContent = "\u201c" + say.textContent + "\u201d";
          return;
        }
        goToShop(shop, true);
      });
      node.appendChild(merchant);

      shopsLayer.appendChild(node);
      shopNodes[shop.id] = {node: node, merchant: merchant, say: say};
    });

    /* ── 지나가는 손님 ─────────────────────────────────────── */
    DATA.passersby.forEach(function (p, index) {
      var el = make("div", "mkt-passer");
      var depth = p.depth || 0;
      el.style.setProperty("--h", actorScale(p.stature, depth));
      el.style.bottom = (D.height - D.feet + depth - 5) + "px";
      var flip = make("div", "mkt-flip");
      var img = make("img", "");
      img.src = p.img;
      img.alt = "";
      img.decoding = "async";
      flip.appendChild(img);
      el.appendChild(flip);
      var say = make("div", "mkt-say small");
      say.hidden = true;
      el.appendChild(say);
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        say.textContent = pick(p.lines);
        say.hidden = false;
        clearTimeout(el._sayTimer);
        el._sayTimer = setTimeout(function () { say.hidden = true; }, 2600);
      });
      walkLayer.appendChild(el);
      passers.push({
        el: el, flip: flip, say: say,
        x: p.start || 600,
        dir: index % 2 ? -1 : 1,
        speed: p.speed || 30,
        min: p.min || 80,
        max: p.max || (D.width - 120),
        pause: 0,
      });
    });

    /* ── 조명 줄 ───────────────────────────────────────────── */
    [118, 176].forEach(function (top, i) {
      var line = make("div", "mkt-wire");
      line.style.top = top + "px";
      line.style.left = (i ? 120 : 40) + "px";
      line.style.right = (i ? 60 : 160) + "px";
      wires.appendChild(line);
    });

    /* ── 말풍선·장부 ───────────────────────────────────────── */
    /* 말풍선이 화면 밖으로 잘리지 않게 — 무대 안으로 밀어 넣는다. */
    function fitBubble(bubble) {
      bubble.style.setProperty("--dx", "0px");
      var r = bubble.getBoundingClientRect();
      var s = stage.getBoundingClientRect();
      var dx = 0;
      if (r.right > s.right - 8) dx = s.right - 8 - r.right;
      if (r.left + dx < s.left + 8) dx = s.left + 8 - r.left;
      if (dx) bubble.style.setProperty("--dx", (dx / scale) + "px");
    }

    function hideBubbles() {
      Object.keys(shopNodes).forEach(function (id) { shopNodes[id].say.hidden = true; });
      passers.forEach(function (p) { p.say.hidden = true; });
      clearTimeout(bubbleTimer);
    }

    function sayLine(shop, text) {
      if (!text) return;
      var node = shopNodes[shop.id];
      if (!node) return;
      node.say.textContent = text;
      node.say.hidden = false;
      fitBubble(node.say);
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { node.say.hidden = true; }, 4200);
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
      var pool = lines.deal.concat(lines.chat, lines.greet);
      var line = pick(pool);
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

    /* ── 이동 · 카메라 ─────────────────────────────────────── */
    function setFacing(dir) {
      playerState.facing = dir < 0 ? -1 : 1;
      playerEl.classList.toggle("is-left", playerState.facing < 0);
    }

    function walkTo(x, shop) {
      playerState.target = clamp(x, D.walkMin, D.walkMax);
      playerState.wantShop = shop || null;
      playerState.walking = Math.abs(playerState.target - playerState.x) > 1;
      playerEl.classList.toggle("is-walk", playerState.walking);
      if (!playerState.walking) {
        if (shop) openSheet(shop);
        return;
      }
      setFacing(playerState.target - playerState.x);
      hideBubbles();
      if (shop) closeSheet();
    }

    function goToShop(shop, announce) {
      var stopX = shop.x + 12;
      if (Math.abs(playerState.x - stopX) < 6) {
        playerState.walking = false;
        playerEl.classList.remove("is-walk");
        openSheet(shop);
        if (announce) sayLine(shop, pick(shop.merchant.lines.greet));
        return;
      }
      walkTo(stopX, shop);
    }

    function arrive() {
      playerState.walking = false;
      playerEl.classList.remove("is-walk");
      if (playerState.wantShop) {
        var shop = playerState.wantShop;
        playerState.wantShop = null;
        openSheet(shop);
        sayLine(shop, pick(shop.merchant.lines.greet));
      }
    }

    function startHold(dir) {
      holdDir = dir;
      hideBubbles();
      playerState.wantShop = null;
      playerState.walking = false;
      playerEl.classList.add("is-walk");
      setFacing(dir);
      closeSheet();
    }
    function stopHold() {
      holdDir = 0;
      playerEl.classList.remove("is-walk");
    }
    ["pointerdown"].forEach(function (evt) {
      prevBtn.addEventListener(evt, function (e) { e.preventDefault(); e.stopPropagation(); startHold(-1); });
      nextBtn.addEventListener(evt, function (e) { e.preventDefault(); e.stopPropagation(); startHold(1); });
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (evt) {
      prevBtn.addEventListener(evt, stopHold);
      nextBtn.addEventListener(evt, stopHold);
    });

    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button, .mkt-sheet, .mkt-hud, .mkt-controls, .mkt-merchant, .mkt-passer")) return;
      var rect = stage.getBoundingClientRect();
      var worldX = (e.clientX - rect.left) / scale + cam;
      if (currentShop) closeSheet();
      playerState.wantShop = null;
      walkTo(worldX, null);
      hint.classList.add("is-gone");
    });
    /* 브라우저가 버튼에 초점을 주며 무대를 몰래 스크롤하는 경우를 되돌린다 */
    stage.addEventListener("scroll", function () {
      if (stage.scrollLeft) stage.scrollLeft = 0;
      if (stage.scrollTop) stage.scrollTop = 0;
    });

    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        var dir = e.key === "ArrowLeft" ? -1 : 1;
        startHold(dir);
        setTimeout(stopHold, 420);
      }
    });
    stage.tabIndex = 0;

    /* ── 배율·크기 ─────────────────────────────────────────── */
    function layout() {
      var h = stage.clientHeight || 640;
      var w = stage.clientWidth || 390;
      scale = Math.max(0.5, h / D.height);
      viewW = w;
      worldW = D.width * scale;
      world.style.width = D.width + "px";
      stage.style.setProperty("--s", scale.toFixed(4));
      playerState.x = clamp(playerState.x, D.walkMin, D.walkMax);
      cam = clamp(cam, 0, Math.max(0, D.width - w / scale));
    }
    var sizeObserver = null;
    if (window.ResizeObserver) {
      sizeObserver = new ResizeObserver(function () { layout(); });
      sizeObserver.observe(stage);
    } else {
      window.addEventListener("resize", layout);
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
      var scaled = stage.clientHeight / D.height;
      if (Math.abs(scaled - scale) > 0.002) layout();

      var speed = 260; /* 디자인 단위/초 */
      if (holdDir) {
        playerState.x = clamp(playerState.x + holdDir * speed * dt, D.walkMin, D.walkMax);
        playerState.target = playerState.x;
        if (playerState.x <= D.walkMin || playerState.x >= D.walkMax) stopHold();
      } else if (playerState.walking) {
        var d = playerState.target - playerState.x;
        var step = speed * dt;
        if (Math.abs(d) <= step) {
          playerState.x = playerState.target;
          arrive();
        } else {
          playerState.x += Math.sign(d) * step;
        }
      }

      /* 카메라 — 캐릭터를 화면 가운데로 따라간다 */
      var designView = viewW / scale;
      var desired = clamp(playerState.x - designView / 2, 0, Math.max(0, D.width - designView));
      cam += (desired - cam) * Math.min(1, dt * 7);
      var wideStage = stage.clientWidth > stage.clientHeight;
      var liftTarget = (currentShop && !wideStage) ? Math.min(132, stage.clientHeight * 0.18) : 0;
      lift += (liftTarget - lift) * Math.min(1, dt * 6);
      world.style.transform = "translate3d(" + (-cam * scale).toFixed(2) + "px," + (-lift).toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")";

      if (!lastHud || now - lastHud > 1000) { lastHud = now; refreshHud(); }

      /* 비서 — 사장과 같은 프레임 루프에서 한 걸음만 더 계산한다(별도 rAF 없음) */
      stepSecretary(dt);

      playerEl.style.left = playerState.x + "px";
      playerEl.style.bottom = (D.height - D.feet) + "px";
      for (var sIndex = 0; sIndex < shopDefs.length; sIndex += 1) {
        var nearShop = shopDefs[sIndex];
        shopNodes[nearShop.id].node.classList.toggle("is-near", Math.abs(playerState.x - (nearShop.x + 12)) < 64);
      }

      /* 지나가는 손님 */
      for (var i = 0; i < passers.length; i += 1) {
        var p = passers[i];
        if (p.pause > 0) {
          p.pause -= dt;
          if (p.pause <= 0) p.el.classList.remove("is-paused");
        } else {
          p.x += p.dir * p.speed * dt;
          if (p.x < p.min) { p.x = p.min; p.dir = 1; }
          if (p.x > p.max) { p.x = p.max; p.dir = -1; }
          if (Math.random() < dt * 0.12) { p.pause = 1.2 + Math.random() * 2.4; p.el.classList.add("is-paused"); }
        }
        p.el.style.left = p.x + "px";
        p.el.classList.toggle("is-left", p.dir < 0);
      }

      raf = requestAnimationFrame(tick);
    }

    layout();
    refreshHud();
    setTimeout(function () { hint.classList.add("is-gone"); }, 6500);
    raf = requestAnimationFrame(tick);

    /* 패널이 닫히면 루프를 멈춘다 */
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
