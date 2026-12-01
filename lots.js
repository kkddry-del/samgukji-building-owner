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
     상자 비율은 예전 건물 그림(224×244)과 같게 잡아 두어 위치가 흔들리지 않는다. */
  var SITES = [
    {left: 14.0, width: 10.3, top: 39.4, height: 19.9},
    {left: 79.1, width: 9.8, top: 39.7, height: 18.9},
  ];
  var EMPTY_BOX = {left: 1.5, top: 52.5, width: 99, height: 48.5}; // 인쇄된 간판 자리(살짝 넘겨 덮는다)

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
    empty.style.left = EMPTY_BOX.left + "%";
    empty.style.top = EMPTY_BOX.top + "%";
    empty.style.width = EMPTY_BOX.width + "%";
    empty.style.height = EMPTY_BOX.height + "%";
    empty.innerHTML = '<span class="ls-board"><b>빈 땅</b><i>＋ 건설</i></span>';

    /* 그림 + 발밑 그림자 + 옥상 간판 */
    var art = document.createElement("span");
    art.className = "lot-site-art";
    var photo = document.createElement("img");
    photo.className = "lot-site-photo";
    photo.alt = "";
    photo.decoding = "async";
    photo.draggable = false;
    /* 인쇄된 초록 간판이 그림 틈으로 비치지 않게 깔아 두는 잔디 자리 */
    var pad = document.createElement("span");
    pad.className = "lot-site-pad";
    art.append(pad, photo);

    var sign = document.createElement("span");
    sign.className = "lot-site-sign";
    var nameB = document.createElement("b");
    var nameI = document.createElement("i");
    sign.append(nameB, nameI);

    btn.append(empty, art, sign);
    frame.append(btn);
    roots.push({btn: btn, empty: empty, art: art, photo: photo, sign: sign, nameB: nameB, nameI: nameI, key: ""});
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
          root.nameB.textContent = def.short || def.name;
          root.btn.classList.remove("just-built");
          if (wasEmpty) {
            /* 빈 땅에서 건물이 올라간 순간 — 살짝 솟아오르는 연출 한 번 */
            void root.btn.offsetWidth;
            root.btn.classList.add("just-built");
          }
        } else {
          root.photo.removeAttribute("src");
          root.nameB.textContent = "";
          root.nameI.textContent = "";
        }
      }

      if (def) {
        root.nameI.textContent = "정산 +" + won(lotIncomeAmount(business, lot));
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
