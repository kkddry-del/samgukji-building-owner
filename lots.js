/* =========================================================================
   메인 화면 좌·우 부지 — 산 소형 건물을 시안 그림 위에 얹는다
   -------------------------------------------------------------------------
   · 2026-12-01 현민 님 테스트용 "부지 매입 · 소형 건물" 작업.
     같은 날 아침 "너무 단순하다 · 예쁘게" 지시로 외형 그림을 새 일러스트로 바꿨다.
   · 배경 그림(main-design-clean.webp)에 인쇄된 초록 "부지 매입 가능" 간판 자리에
     그대로 겹쳐 그린다. 그림 자체는 손대지 않고 위에만 얹는다(시안 규칙).
       - 미매입 : 아무것도 얹지 않는다(인쇄된 간판이 그대로 보인다)
       - 매입만 : 같은 자리에 "빈 땅 · ＋ 건설" 표찰
       - 건설 후: 옥상 간판(이름·정산 수익)을 단 가게 그림 + 문 앞을 오가는 손님
   · 부지는 data-lot 버튼이다. 건물이 서면 누르면 그 건물 내부(lot-interior.js)가,
     빈 땅·미매입이면 지금처럼 부동산 패널이 그 부지로 열린다.
   · 위치·크기는 모두 그림(1670×941) 기준 %이고, 글자는 .frame의 컨테이너 쿼리
     단위(cqw/cqh)로 그림과 같은 비율로 커진다.
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  if (!frame) return;

  /* 부지 자리 — 인쇄된 간판(왼쪽 14.5~24.1% · 오른쪽 79.5~88.4%)을 덮고,
     그 위로 작은 건물이 올라갈 만큼 위쪽을 비워 둔 상자.
     2026-12-01 현민 님 "증축된 작은 건물이 … 앞에 있는 걸 다 가리는 것 같아
     좀 뒤로 빼줘" → 건물 바닥을 4%p 위(뒤)로 올렸다.
       · 왼쪽 바닥 59.3 → 55.1%  · 오른쪽 바닥 58.6 → 54.6%
       · 오른쪽 건물은 버스정류장 지붕(그림 58%대)보다 뒤에 서고,
         왼쪽 건물도 앞 인도·배달 동선보다 뒤에 선다.
     padBottom은 인쇄된 초록 간판 아래끝을 잔디 패드로 덮는 선(그림 %)이다.
     상자 비율은 예전 건물 그림(224×244)과 같게 잡아 두어 위치가 흔들리지 않는다. */
  var SITES = [
    {left: 14.0, width: 10.3, top: 35.2, height: 19.9, padBottom: 60.2},
    /* 오른쪽은 버스정류장 지붕(58.3~58.5%)이 앞이라, 지붕 위로는 잔디가 내려가지 않게
       오른쪽 아래를 파낸다(padNotch = 파낸 자리의 꼭짓점). */
    {left: 79.1, width: 9.8, top: 35.7, height: 18.9, padBottom: 59.25, padNotch: {x: 82.6, y: 58.3}},
  ];
  /* 매입만 한 상태의 "빈 땅 · ＋ 건설" 표찰은 그림에 인쇄된 간판 자리에 고정한다.
     건물을 뒤로 올려도 표찰은 제자리(예전 부지 상자 기준 1.5/52.5/99/48.5%)다. */
  var EMPTY_BOX = {left: 1.5, top: 52.5, width: 99, height: 48.5}; // 인쇄된 간판 자리(살짝 넘겨 덮는다)
  var BOARD_BASE = [
    {left: 14.0, width: 10.3, top: 39.4, height: 19.9},
    {left: 79.1, width: 9.8, top: 39.7, height: 18.9},
  ];

  /* 인쇄된 간판 자리(그림 %) — 표찰과 클릭 영역을 이 자리에 맞춘다. */
  function boardBox(i) {
    var b = BOARD_BASE[i];
    return {
      left: b.left + EMPTY_BOX.left / 100 * b.width,
      top: b.top + EMPTY_BOX.top / 100 * b.height,
      width: EMPTY_BOX.width / 100 * b.width,
      height: EMPTY_BOX.height / 100 * b.height,
    };
  }

  var defs = (typeof SMALL_LOT_BUILDINGS !== "undefined" && Array.isArray(SMALL_LOT_BUILDINGS))
    ? SMALL_LOT_BUILDINGS : [];
  var byId = {};
  for (var d = 0; d < defs.length; d += 1) byId[defs[d].id] = defs[d];

  function defOf(lot) {
    if (!lot || typeof lot.building !== "string" || !lot.building) return null;
    return byId[lot.building] || null;
  }

  function won(amount) {
    if (typeof formatWon === "function") return formatWon(amount);
    return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  /* ---------------- 건물 그림 ----------------
     assets/lot/ext-{id}.webp — 높이 640px로 맞춰 둔 투명 webp.
     부지 상자 안에 "들어가는 만큼"(contain) 키우고 바닥에 붙인다. */
  var ART = {
    foodtruck: {src: "assets/lot/ext-foodtruck.webp", w: 814},
    icecream: {src: "assets/lot/ext-icecream.webp", w: 801},
    cafe: {src: "assets/lot/ext-cafe.webp", w: 728},
    photo: {src: "assets/lot/ext-photo.webp", w: 694},
    locker: {src: "assets/lot/ext-locker.webp", w: 929},
    delivery: {src: "assets/lot/ext-delivery.webp", w: 665},
  };
  var ART_H = 640;

  /* 문 앞을 오가는 손님·라이더 — 건물마다 손님 종류와 체류·간격을 조금씩 다르게.
     rider: "always" 매번, "often" 자주, "rare" 가끔, null 없음 */
  var LIFE = {
    foodtruck: {h: 7.6, dwell: [1800, 3600], gap: [3600, 8000], walkers: ["cust-01", "cust-02", "cust-03"], rider: "often"},
    icecream: {h: 7.2, dwell: [1400, 2800], gap: [2600, 6200], walkers: ["cust-02", "cust-06", "cust-04"], rider: "rare"},
    cafe: {h: 7.8, dwell: [4200, 8600], gap: [4200, 9800], walkers: ["cust-03", "cust-04", "cust-06"], rider: null},
    photo: {h: 7.4, dwell: [6000, 11000], gap: [5000, 11500], walkers: ["cust-06", "cust-04"], rider: null},
    locker: {h: 7.6, dwell: [2600, 5600], gap: [4200, 10000], walkers: ["cust-05", "cust-01"], rider: null},
    delivery: {h: 7.4, dwell: [1200, 2600], gap: [1800, 4600], walkers: ["cust-03", "cust-05"], rider: "always"},
  };

  /* ---------------- 화면에 얹기 ---------------- */

  var roots = [];
  for (var i = 0; i < SITES.length; i += 1) {
    var site = SITES[i];
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lot-site";
    btn.setAttribute("data-nav", "estate");
    btn.setAttribute("data-lot", String(i));
    btn.style.left = site.left + "%";
    btn.style.top = site.top + "%";
    btn.style.width = site.width + "%";
    btn.style.height = site.height + "%";

    var empty = document.createElement("span");
    empty.className = "lot-site-empty";
    /* 부지 상자(건물)와 무관하게 인쇄된 간판 자리에 앉힌다 — 상자 밖으로 내려와도 된다. */
    var bb = boardBox(i);
    empty.style.left = ((bb.left - site.left) / site.width * 100) + "%";
    empty.style.top = ((bb.top - site.top) / site.height * 100) + "%";
    empty.style.width = (bb.width / site.width * 100) + "%";
    empty.style.height = (bb.height / site.height * 100) + "%";
    empty.innerHTML = '<span class="ls-board"><b>빈 땅</b><i>＋ 건설</i></span>';

    /* 그림 + 발밑 그림자 + 옥상 간판 */
    var art = document.createElement("span");
    art.className = "lot-site-art";
    var photo = document.createElement("img");
    photo.className = "lot-site-photo";
    photo.alt = "";
    photo.decoding = "async";
    photo.draggable = false;
    /* 인쇄된 초록 간판이 그림 틈으로 비치지 않게 깔아 두는 잔디 자리.
       건물을 뒤로 올린 만큼 패드를 간판 아래끝(padBottom)까지 늘려 준다. */
    var pad = document.createElement("span");
    pad.className = "lot-site-pad";
    var padTop = site.top + site.height * 0.70;      /* 건물 바닥에서 위로 30% */
    pad.style.top = ((padTop - site.top) / site.height * 100) + "%";
    pad.style.height = ((site.padBottom - padTop) / site.height * 100) + "%";
    pad.style.bottom = "auto";
    if (site.padNotch) {
      /* 오른쪽 아래를 파내 앞의 버스정류장 지붕을 덮지 않는다. */
      var padL = site.left - site.width * 0.12;
      var padR = site.left + site.width * 1.12;
      var nx = (site.padNotch.x - padL) / (padR - padL) * 100;
      var ny = (site.padNotch.y - padTop) / (site.padBottom - padTop) * 100;
      pad.style.clipPath = "polygon(0 0, 100% 0, 100% " + ny.toFixed(1) + "%, "
        + nx.toFixed(1) + "% " + ny.toFixed(1) + "%, " + nx.toFixed(1) + "% 100%, 0 100%)";
      pad.style.webkitClipPath = pad.style.clipPath;
    }
    art.append(pad, photo);

    /* 옥상 간판 — 업종별 판(색·테두리·장식은 beta.css가 data-kind로 고른다).
       · ls-deco : 판 위쪽 띠(어닝 무늬·네온·안전 줄무늬) + 밤의 작은 전구
       · ls-icon : 업종 선 그림(부동산 카드와 같은 def.icon). 좁은 화면에서는 CSS가 숨긴다.
       · ls-txt  : 이름 + 정산 금액. 넘치면 fitSign이 글자를 줄인다. */
    var sign = document.createElement("span");
    sign.className = "lot-site-sign";
    var deco = document.createElement("span");
    deco.className = "ls-deco";
    deco.setAttribute("aria-hidden", "true");
    var icon = document.createElement("span");
    icon.className = "ls-icon";
    icon.setAttribute("aria-hidden", "true");
    var txt = document.createElement("span");
    txt.className = "ls-txt";
    var nameB = document.createElement("b");
    nameB.className = "ls-name";
    var nameI = document.createElement("i");
    nameI.className = "ls-money";
    txt.append(nameB, nameI);
    sign.append(deco, icon, txt);

    btn.append(empty, art, sign);
    frame.append(btn);
    roots.push({btn: btn, empty: empty, art: art, photo: photo, sign: sign, deco: deco,
      icon: icon, txt: txt, nameB: nameB, nameI: nameI, key: "", fitKey: ""});
  }

  /* 손님·라이더 레이어 — 그림 위, 버튼 아래. 통째로 pointer-events:none. */
  var peopleLayer = document.createElement("div");
  peopleLayer.className = "lot-people-layer";
  peopleLayer.id = "lotPeopleLayer";
  peopleLayer.setAttribute("aria-hidden", "true");
  frame.insertBefore(peopleLayer, frame.querySelector(".ambient-layer") ?
    frame.querySelector(".ambient-layer").nextSibling : null);

  var ART_W = 1670, ART_H_FRAME = 941;
  var people = window.SGBLotPeople = window.SGBLotPeople || {};

  /* ---------------- 간판 글씨가 판 밖으로 나가지 않게 ----------------
     CSS의 clamp 기본 크기로 먼저 놓고, .ls-txt 폭을 넘는 글자만 폭 비율만큼 줄인다.
     (예전에는 판 높이가 17.5%로 고정이라 두 줄이 판 위로 삐져나왔다.)
     overflow:hidden으로 깎지 않고, 실제 글자 폭(scrollWidth)을 재서 맞춘다.
     화면 폭이 바뀌면 ResizeObserver·resize가 다시 맞춘다. */
  function fitText(el, minPx) {
    if (!el) return;
    el.style.fontSize = "";
    var guard = 0;
    var cw = el.clientWidth;
    if (!cw) return;
    var sw = el.scrollWidth;
    while (sw > cw && guard < 8) {
      var size = parseFloat(getComputedStyle(el).fontSize);
      if (!(size > minPx)) break;
      var next = Math.max(minPx, size * (cw / sw) * 0.98);
      if (!(next < size)) next = size - 0.2;
      el.style.fontSize = next.toFixed(2) + "px";
      cw = el.clientWidth;
      sw = el.scrollWidth;
      guard += 1;
    }
  }

  function fitSign(root) {
    if (!root || !root.sign || root.sign.hidden) return;
    if (!root.sign.clientWidth) return;
    fitText(root.nameB, 4.6);
    fitText(root.nameI, 4.2);
  }

  var refitQueued = false;
  function queueRefit() {
    if (refitQueued) return;
    refitQueued = true;
    requestAnimationFrame(function () {
      refitQueued = false;
      for (var i = 0; i < roots.length; i += 1) fitSign(roots[i]);
    });
  }

  if (typeof ResizeObserver === "function") {
    var signObserver = new ResizeObserver(function () { queueRefit(); });
    for (var r = 0; r < roots.length; r += 1) signObserver.observe(roots[r].sign);
  }
  window.addEventListener("resize", queueRefit);

  function pctWidth(hPct, aspect) {
    return hPct * (ART_H_FRAME / ART_W) * aspect;
  }

  function render(business) {
    if (!business || !Array.isArray(business.lots)) return;
    for (var i = 0; i < roots.length; i += 1) {
      var root = roots[i];
      var lot = business.lots[i] || null;
      var def = defOf(lot);
      /* 예전 저장본에서 점장을 붙여 지은 부지 매장은 shop만 있고 building이 없다. */
      var legacyShop = !def && lot && lot.shop ? lot.shop : "";
      var key = def ? def.id : (lot ? (legacyShop ? "legacy:" + legacyShop : "empty") : "none");

      if (root.key !== key) {
        var wasEmpty = root.key === "empty";
        root.key = key;
        root.btn.hidden = key === "none";
        root.btn.classList.toggle("is-built", Boolean(def));
        if (def) root.btn.setAttribute("data-lot-built", "1");
        else root.btn.removeAttribute("data-lot-built");
        root.empty.hidden = key === "none" || Boolean(def);
        var emptyTitle = root.empty.querySelector("b");
        var emptySub = root.empty.querySelector("i");
        if (emptyTitle) emptyTitle.textContent = legacyShop || "빈 땅";
        if (emptySub) emptySub.textContent = legacyShop ? "운영 중" : "＋ 건설";
        root.art.hidden = !def;
        root.sign.hidden = !def;
        if (def) {
          var art = ART[def.id] || ART.cafe;
          root.photo.src = art.src;
          root.photo.width = art.w;
          root.photo.height = ART_H;
          /* 업종별 간판 — CSS가 data-kind로 색·테두리·장식을 고른다. */
          root.btn.setAttribute("data-lot-kind", def.id);
          root.sign.setAttribute("data-kind", def.id);
          root.icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"'
            + ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
            + ' focusable="false" aria-hidden="true">' + (def.icon || "") + "</svg>";
          root.nameB.textContent = def.short || def.name;
          root.fitKey = "";
          root.btn.classList.remove("just-built");
          if (wasEmpty) {
            /* 빈 땅에서 건물이 올라간 순간 — 살짝 솟아오르는 연출 한 번 */
            void root.btn.offsetWidth;
            root.btn.classList.add("just-built");
          }
        } else {
          root.photo.removeAttribute("src");
          root.btn.removeAttribute("data-lot-kind");
          root.sign.removeAttribute("data-kind");
          root.icon.innerHTML = "";
          root.nameB.textContent = "";
          root.nameI.textContent = "";
          root.fitKey = "";
        }
      }

      if (def) {
        root.nameI.textContent = "정산 +" + won(lotIncomeAmount(business, lot));
        var fitKey = root.nameB.textContent + "|" + root.nameI.textContent;
        if (root.fitKey !== fitKey) {
          root.fitKey = fitKey;
          fitSign(root);
        }
        root.btn.setAttribute("aria-label", (i === 0 ? "왼쪽" : "오른쪽") + " 부지 · " + def.name
          + " · 정산 " + won(lotIncomeAmount(business, lot)) + " · 매장 내부 열기");
      } else if (key === "empty") {
        root.btn.setAttribute("aria-label", (i === 0 ? "왼쪽" : "오른쪽") + " 부지 · 빈 땅 · 소형 건물 건설 · 부동산 열기");
      } else if (legacyShop) {
        root.btn.setAttribute("aria-label", (i === 0 ? "왼쪽" : "오른쪽") + " 부지 · " + legacyShop + " 운영 중 · 부동산 열기");
      }
      if (people.updateLot) people.updateLot(i, def, SITES[i], business);
    }
    if (people.sync) people.sync(business);
  }

  window.SGBLotSites = {
    render: render,
    sites: SITES,
    art: ART,
    life: LIFE,
    layer: peopleLayer,
    pctWidth: pctWidth,
    artSize: {w: ART_W, h: ART_H_FRAME},
  };
})();
