/* =========================================================================
   메인 화면 좌·우 부지 — 산 소형 건물을 시안 그림 위에 얹는다
   -------------------------------------------------------------------------
   · 2026-12-01 현민 님 테스트용 "부지 매입 · 소형 건물" 작업.
   · 2026-12-07 3D 카툰 소형 건물 6종(탑다운)으로 그림을 바꾸며 자리·잔디 터를
     새로 잡았다. 배경 그림(main-3d-toon-clean.webp)에 인쇄된 초록 "부지 매입
     가능" 간판(테두리·판·기둥 2개)은 건물과 잔디 터(.lot-site-pad)가 **한 픽셀도
     남기지 않고** 덮는다. 그림 자체는 손대지 않고 위에만 얹는다(시안 규칙).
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

  /* 부지 자리 — 상자(클릭 영역)와, 그 위에 얹는 잔디 터.
     모든 값은 그림(1670×941) 기준 %다.
       · left/top/width/height : 부지 버튼 상자. 두 부지 모두 같은 크기(11.6×19.5%)라
         6종 그림의 확대 비율이 좌·우에서 같다(가로가 모자라면 가로에 맞춰 줄어든다).
       · ground : 인쇄된 초록 간판만 지운 배경 그림(lot-ground-*.webp).
       · pad    : 그 그림을 얹는 자리. x0~x1, y0~y1(그림 %). 인쇄 간판(테두리·판·기둥)을
                 통째로 덮고, 안쪽 그림은 배경과 같은 픽셀이라 자국이 남지 않는다.
       · board  : 매입만 한 상태의 표찰을 앉히는 인쇄 간판 자리.
     왼쪽: 인쇄 간판 x 12.9~23.3 · y 54.7~64.3, 기둥은 y 70.9까지 내려간다(잔디 터가
           그 아래까지 덮는다. 앞의 파라솔은 지우지 않고 그림 그대로 남겨 둔다).
     오른쪽: 인쇄 간판 x 79.0~89.4 · y 52.0~62.8, 그 아래 y 63.4부터 버스정류장
           지붕이라 잔디 터도 그 선에서 멈춘다. */
  var SITES = [
    {
      left: 12.2, width: 11.6, top: 47.1, height: 19.5,
      ground: "assets/lot/lot-ground-0.webp",
      pad: { x0: 11.95, x1: 24.25, y0: 52.6, y1: 71.3 },
      board: { x0: 12.75, x1: 23.5, y0: 54.3, y1: 64.8 },
    },
    {
      left: 77.6, width: 11.6, top: 42.9, height: 19.5,
      ground: "assets/lot/lot-ground-1.webp",
      pad: { x0: 78.2, x1: 90.0, y0: 50.2, y1: 63.5 },
      board: { x0: 78.9, x1: 89.6, y0: 51.6, y1: 63.2 },
    },
  ];

  /* 인쇄된 간판 자리(그림 %) — 표찰을 이 자리에 앉힌다. 상자 기준 %로 바꿔 준다. */
  function boardBox(i) {
    var s = SITES[i], b = s.board;
    return {
      left: (b.x0 - s.left) / s.width * 100,
      top: (b.y0 - s.top) / s.height * 100,
      width: (b.x1 - b.x0) / s.width * 100,
      height: (b.y1 - b.y0) / s.height * 100,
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
       · w : 그림의 실제 가로(px)
       · h : 부지 상자 높이에 대한 그림 높이(%). 가로가 모자라지 않게 6종을 각각
             잡아 두어, 종류가 달라도 건물 크기가 비슷하게 보인다. */
  var ART = {
    foodtruck: {src: "assets/lot/ext-foodtruck.webp", w: 734, h: 92.0},
    icecream: {src: "assets/lot/ext-icecream.webp", w: 609, h: 100.0},
    cafe: {src: "assets/lot/ext-cafe.webp", w: 611, h: 100.0},
    photo: {src: "assets/lot/ext-photo.webp", w: 631, h: 100.0},
    locker: {src: "assets/lot/ext-locker.webp", w: 744, h: 90.8},
    delivery: {src: "assets/lot/ext-delivery.webp", w: 713, h: 94.8},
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
    var bb = boardBox(i);
    empty.style.left = bb.left + "%";
    empty.style.top = bb.top + "%";
    empty.style.width = bb.width + "%";
    empty.style.height = bb.height + "%";
    empty.innerHTML = '<span class="ls-board"><b>빈 땅</b><i>＋ 건설</i></span>';

    /* 그림 + 잔디 터 + 발밑 그림자 + 옥상 간판 */
    var art = document.createElement("span");
    art.className = "lot-site-art";

    /* 잔디 터 — 인쇄된 초록 간판만 지운 배경 그림(lot-ground-*.webp)을 그대로 얹는다.
       안쪽 그림이 배경과 같은 픽셀이라 테두리를 부드럽게 풀어 두면 경계가 보이지 않는다. */
    var pad = document.createElement("span");
    pad.className = "lot-site-pad";
    var padRect = site.pad;
    pad.style.left = ((padRect.x0 - site.left) / site.width * 100) + "%";
    pad.style.top = ((padRect.y0 - site.top) / site.height * 100) + "%";
    pad.style.width = ((padRect.x1 - padRect.x0) / site.width * 100) + "%";
    pad.style.height = ((padRect.y1 - padRect.y0) / site.height * 100) + "%";
    pad.style.backgroundImage = "url(" + site.ground + ")";
    art.append(pad);

    var photo = document.createElement("img");
    photo.className = "lot-site-photo";
    photo.alt = "";
    photo.decoding = "async";
    photo.draggable = false;
    art.append(photo);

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
          root.photo.style.height = art.h + "%";
          /* 간판은 건물 그림 꼭대기 바로 위에 앉는다(그림 높이 + 0.55cqh). */
          root.sign.style.bottom = "calc(" + art.h + "% + .55cqh)";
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
          root.photo.style.height = "";
          root.sign.style.bottom = "";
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
