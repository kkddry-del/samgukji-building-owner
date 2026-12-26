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

  /* 부지 자리 — 그림(1670×941) 픽셀 값으로 잰다. 아래에서 %로 바꿔 쓴다.
       · artBox : 건물 그림이 들어가는 자리. 그림 밑면이 artBox 아래 끝(y1)에 앉고,
                  문 앞 손님·라이더(lot-people.js)도 이 상자를 기준으로 움직인다.
       · cx/base: 그림의 가로 중심과 밑면 y.
       · box    : 부지 버튼(클릭 영역) = artBox ∪ 인쇄 간판. 건물과 표찰을 함께 누를 수 있다.
       · ground : 인쇄된 초록 간판만 지운 배경 그림(lot-ground-*.webp).
       · pad    : 그 그림을 얹는 자리. 패치 그림의 알파가 간판 모양 그대로라
                  사각형으로 배경을 덮지 않는다(가로등·버스정류장 픽셀 보존).
       · board  : 매입만 한 상태의 '빈 땅 ＋건설' 표찰 자리 = 인쇄 간판 자리.
     왼쪽: 인쇄 간판 196~390 · 505~596, 기둥은 660까지. 오른쪽 가로등 기둥(415~440)과
           앞 파라솔(꼭대기 600)을 피해 건물 밑면을 담장 위 잔디(596)에 앉혔다.
     오른쪽: 인쇄 간판 1312~1506 · 468~593, 바로 아래 592부터 버스정류장 지붕이다.
           2026-12-10 현민 님 "오른쪽 부지 건물이 가로등 하나를 가리고 있다 · 건물을
           좌측으로 살짝 빼고 아래로 내려서 가로등 뒤로 넣어 달라" +
           "잔디는 밑에 있는데 건물이 위에 떠 있어" +
           "부지·버스정류장은 살짝 가려도 된다, 건물을 조금씩 더 키워도 된다".
           → ① 왼쪽으로 39px(cx 1377→1338): 가로등 기둥(1232~1300) 뒤로 물러난다.
             ② 밑면 588→618 (30px 아래): 588은 담장 위 잔디 선이라 바퀴가 허공에 떠
                보였다. 618은 그 앞 잔디(앞마당)라 바퀴가 땅에 닿는다.
             ③ 키 183→198px (+8.2%) — artBox가 곧 그림이 차지하는 자리다.
           가로등 유닛은 부지 버튼보다 뒤에 붙어 같은 z 1에서 위에 그려지므로
           건물이 가로등을 덮지 않는다(좌·우 가로등 둘 다 그대로 보인다).
           · grow : 지금 크기에 곱하는 배율. '조금씩 더 키워 달라'에 1.0→1.05처럼
                    한 단계씩 올려 시험한다(밑면이 기준이라 위로만 자란다).
           · foot : 부지 앞 사람·라이더의 발 높이(그림 %). 밑면 618 바로 앞 잔디에 선다.
           · sh   : 발밑 그림자 타원의 자리·크기 (밑면 기준 비율). 왼쪽과 같은 결로 맞췄다. */
  /* 2026-12-11 현민 님 "오른쪽 부지를 아예 없애버리고 그 자리에다가 공연장을 옮기려고.
     어, 왼쪽 부지 하나만 남기고." → 부지는 **왼쪽 한 칸만** 남긴다. 오른쪽 부지 칸은
     매입·건설·철거·정산 어디에도 없고, 배경에 인쇄된 초록 간판은 아래 STREET.patches가
     잔디로 덮는다(그 자리에는 노래 무대가 들어온다 — event-booth.css .eb-stage).
     기존 저장본에 오른쪽 부지 건물이 있으면 management.js normalizeLots가 현금으로
     정산하고 칸을 지운다. */
  var FRAME_W = 1670, FRAME_H = 941;
  var SITES = [
    {
      artBox: { x0: 203.2, y0: 404.5, x1: 396.9, y1: 588 },
      cx: 300, base: 588, foot: 63.4,
      ground: "assets/lot/lot-ground-0.webp",
      pad: { x0: 170, x1: 418, y0: 480, y1: 609 },
      board: { x0: 190, y0: 499, x1: 396, y1: 602 },
      sh: { b: 0.055, h: 0.100, w: 1.10, l: 0.55 },
    },
  ];

  /* 파생값 — 버튼 상자(artBox ∪ board), 손님용 left/top/width/height(그림 %). */
  var si, st;
  for (si = 0; si < SITES.length; si += 1) {
    st = SITES[si];
    var ab = st.artBox, bd = st.board;
    st.box = {
      x0: Math.min(ab.x0, bd.x0), y0: Math.min(ab.y0, bd.y0),
      x1: Math.max(ab.x1, bd.x1), y1: Math.max(ab.y1, bd.y1),
    };
    st.left = ab.x0 / FRAME_W * 100;
    st.top = ab.y0 / FRAME_H * 100;
    st.width = (ab.x1 - ab.x0) / FRAME_W * 100;
    st.height = (ab.y1 - ab.y0) / FRAME_H * 100;
  }

  /* 인쇄된 간판 자리 — 표찰을 이 자리에 앉힌다. 상자 기준 %로 바꿔 준다. */
  function boardBox(i) {
    var s = SITES[i], b = s.board, c = s.box;
    return {
      left: (b.x0 - c.x0) / (c.x1 - c.x0) * 100,
      top: (b.y0 - c.y0) / (c.y1 - c.y0) * 100,
      width: (b.x1 - b.x0) / (c.x1 - c.x0) * 100,
      height: (b.y1 - b.y0) / (c.y1 - c.y0) * 100,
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

  /* 업종별 문의 가로 자리(그림 1670px 기준) — 돌길·잔디등·손님의 들어가는 자리가 모두 이걸 쓴다. */
  function doorPxOf(i, defId) {
    var st = SITES[i];
    var d = byId[defId];
    if (!st) return 0;
    if (!d) return (st.box.x0 + st.box.x1) / 2;
    var art = ART[d.id] || ART.cafe;
    var phPx = (st.artBox.y1 - st.artBox.y0) * art.h / 100 * (st.grow || 1);
    var artWpx = phPx * art.w / ART_H;
    return (st.cx - artWpx / 2) + artWpx * (PATH.door[d.id] !== undefined ? PATH.door[d.id] : 0.5);
  }

  function won(amount) {
    if (typeof formatWon === "function") return formatWon(amount);
    return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  /* ---------------- 건물 그림 ----------------
     assets/lot/ext-{id}.webp — 높이 640px로 맞춰 둔 투명 webp.
       2026-12-09 현민 님 "바닥 부분이 … 건물이 따로 있는 것 같아" → 그림에 구워져
       있던 디오라마 돌바닥(받침 판)을 떼고, 같은 3D 카툰 화풍으로 다시 만들어
       건물만 남겼다(마젠타 배경으로 뽑아 알파를 살리고, 바닥 접지 그림자는 CSS가 맡는다).
       · w : 그림의 실제 가로(px)
       · h : 부지 상자 높이에 대한 그림 높이(%). 6종 모두 100으로 두어
             종류가 달라도 건물 키가 같게 보인다. */
  var ART = {
    foodtruck: {src: "assets/lot/ext-foodtruck.webp", w: 722, h: 100.0},
    icecream: {src: "assets/lot/ext-icecream.webp", w: 557, h: 100.0},
    cafe: {src: "assets/lot/ext-cafe.webp", w: 576, h: 100.0},
    photo: {src: "assets/lot/ext-photo.webp", w: 588, h: 100.0},
    locker: {src: "assets/lot/ext-locker.webp", w: 805, h: 100.0},
    delivery: {src: "assets/lot/ext-delivery.webp", w: 730, h: 100.0},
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

  /* ---------------- 상점 앞 돌길 · 낮은 잔디등 (2026-12-13) ----------------
     2026-12-13 현민 님 "왼쪽 부지 상점 입구 앞으로 사람 드나들 수 있게 조그만한 길 하나만
     내줄 수 있을까? 돌로 된 것 같은 텍스처로" · "길옆에 낮은 잔디등 같은 것도 깔면 좋겠어."
     → 상점 문 앞에서 앞 보도(광장)까지 판석 디딤돌 길을 내고, 길 양옆에 낮은 잔디등을 세운다.
       · door : 업종마다 다른 문 자리(건물 그림 가로에 대한 비율). 길은 그 문에서 뻗어 나간다.
                (아이스크림은 오른쪽 문 0.835, 배달 전문점 0.596, 카페 0.582 …)
       · box  : 길 그림 상자(그림 1670×941 px). 위쪽 556은 건물 그림 뒤로 들어가 잘리고,
                아래 656은 광장 보도에 닿는다. 길 폭은 46px(건물 폭의 1/4쯤)로 "조그만" 느낌.
       · lamps: 발 높이(foot)와 길 중심에서의 좌우 거리(dx), 높이(h). 높이 15~18px은 사람
                (70px) 키에 견준 실제 정원등 35~45cm 비율이다.
       · z 순서: 잔디 터 0 < 길 1 < 건물 그림 2 < 접지 3·잔디 띠 4 < 잔디등 5.
                길이 건물 그림보다 아래라, 문 앞에서 건물 밑으로 들어가 이어져 나오는 것처럼 보인다. */
  var PATH = {
    src: "assets/lot/lot-path.webp",
    box: { w: 46, top: 556, h: 100 },
    door: { foodtruck: 0.665, icecream: 0.835, cafe: 0.582, photo: 0.578,
            locker: 0.5, delivery: 0.596 },
    lamp: { off: "assets/lot/lot-gardenlamp-off.webp",
            on: "assets/lot/lot-gardenlamp-on.webp", aspect: 112 / 200 },
    lamps: [
      { dx: -23.0, foot: 602, h: 15 },
      { dx: 24.0, foot: 606, h: 15 },
      { dx: -27.0, foot: 647, h: 18 },
      { dx: 28.0, foot: 650, h: 18 },
    ],
  };

  /* 화면에 얹기 ---------------- */

  var roots = [];
  for (var i = 0; i < SITES.length; i += 1) {
    var site = SITES[i];
    var bx = site.box;
    var bw = bx.x1 - bx.x0, bh = bx.y1 - bx.y0;
    var geom = {
      w: bw, h: bh,
      padLeft: (site.pad.x0 - bx.x0) / bw * 100,
      padTop: (site.pad.y0 - bx.y0) / bh * 100,
      padW: (site.pad.x1 - site.pad.x0) / bw * 100,
      padH: (site.pad.y1 - site.pad.y0) / bh * 100,
      artLeft: (site.cx - bx.x0) / bw * 100,
      artBottom: (bx.y1 - site.base) / bh * 100,
      artRefH: (site.artBox.y1 - site.artBox.y0) / bh * 100,
    };
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lot-site";
    btn.setAttribute("data-nav", "estate");
    btn.setAttribute("data-lot", String(i));
    btn.style.left = (bx.x0 / FRAME_W * 100) + "%";
    btn.style.top = (bx.y0 / FRAME_H * 100) + "%";
    btn.style.width = (bw / FRAME_W * 100) + "%";
    btn.style.height = (bh / FRAME_H * 100) + "%";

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

    /* 잔디 터 — 인쇄된 초록 간판만 지운 배경 그림(lot-ground-*.webp)을 그 자리에 그대로.
       패치 그림의 알파가 간판 모양 그대로라 배경 픽셀(가로등·정류장)은 건드리지 않는다. */
    var pad = document.createElement("span");
    pad.className = "lot-site-pad";
    pad.style.left = geom.padLeft + "%";
    pad.style.top = geom.padTop + "%";
    pad.style.width = geom.padW + "%";
    pad.style.height = geom.padH + "%";
    pad.style.backgroundImage = "url(" + site.ground + ")";
    art.append(pad);

    /* 상점 앞 돌길 — 건물 그림(z 2)보다 아래, 잔디 터(z 0)보다 위 */
    var pathEl = document.createElement("span");
    pathEl.className = "lot-path";
    pathEl.setAttribute("aria-hidden", "true");
    pathEl.style.backgroundImage = "url(" + PATH.src + ")";
    art.append(pathEl);

    var photo = document.createElement("img");
    photo.className = "lot-site-photo";
    photo.alt = "";
    photo.decoding = "async";
    photo.draggable = false;
    art.append(photo);

    /* 접지(땅에 앉은 느낌) — 2026-12-09 현민 님 "잘린 것처럼 보인다".
       건물 그림 밑동이 수평으로 반듯하게 끊겨 뜬 것처럼 보이므로 두 겹을 더한다.
         · ls-contact : 밑동 바로 아래에 좁고 진한 접촉 그림자(넓게 퍼진 그림자만으로는 뜬다)
         · ls-grass   : 밑동을 따라 잔디가 2~5px 겹쳐 올라오는 얇은 띠 — 잘린 모서리를 가린다 */
    var contact = document.createElement("i");
    contact.className = "ls-contact";
    contact.setAttribute("aria-hidden", "true");
    var grass = document.createElement("img");
    grass.className = "ls-grass";
    grass.src = "assets/lot/lot-grass-fringe.webp";
    grass.alt = "";
    grass.decoding = "async";
    grass.draggable = false;
    art.append(contact, grass);

    /* 낮은 잔디등 4개 — 길 양옆, 건물 그림보다 앞(z 5). 낮에는 꺼진 등(.gl-off),
       밤에는 켜진 등(.gl-lit)으로 바뀌고 후광(.gl-halo)과 바닥 빛 웅덩이가 함께 켜진다. */
    var lampEls = [];
    for (var pl = 0; pl < PATH.lamps.length; pl += 1) {
      var lampEl = document.createElement("span");
      lampEl.className = "lot-gardenlamp";
      lampEl.setAttribute("aria-hidden", "true");
      var glOff = document.createElement("img");
      glOff.className = "gl-off";
      glOff.alt = "";
      glOff.decoding = "async";
      glOff.draggable = false;
      glOff.src = PATH.lamp.off;
      var glLit = document.createElement("img");
      glLit.className = "gl-lit";
      glLit.alt = "";
      glLit.decoding = "async";
      glLit.draggable = false;
      glLit.src = PATH.lamp.on;
      var glHalo = document.createElement("i");
      glHalo.className = "gl-halo";
      lampEl.append(glOff, glLit, glHalo);
      art.append(lampEl);
      lampEls.push(lampEl);
    }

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

    art.append(sign);
    btn.append(empty, art);
    frame.append(btn);
    roots.push({btn: btn, empty: empty, art: art, photo: photo, sign: sign, deco: deco,
      contact: contact, grass: grass, path: pathEl, lamps: lampEls,
      icon: icon, txt: txt, nameB: nameB, nameI: nameI, key: "", fitKey: "",
      geom: geom, boxX0: bx.x0, boxY0: bx.y0, boxY1: bx.y1});
  }

  /* 손님·라이더 레이어 — 그림 위, 버튼 아래. 통째로 pointer-events:none. */
  var peopleLayer = document.createElement("div");
  peopleLayer.className = "lot-people-layer";
  peopleLayer.id = "lotPeopleLayer";
  peopleLayer.setAttribute("aria-hidden", "true");
  frame.insertBefore(peopleLayer, frame.querySelector(".ambient-layer") ?
    frame.querySelector(".ambient-layer").nextSibling : null);

  /* ---------------- 거리 유닛 — 가로등 · 버스정류장 · 배경 메꾸기 ----------------
     2026-12-09 현민 님 "가로등만 유닛으로 만들어서 건물 앞쪽에 배치될 수 없을까?"
     "왼쪽 부지 가로등도 좀 앞으로 빼줘. 유닛을 따로 만들어서."
     2026-12-11 현민 님 "가로등이 왼쪽 보면 2개 중 하나가 또 잘려 보이거든. 그것도 유닛으로
     만들어서 올릴 수 있어?" · "버스 정류장. 유닛으로 만들어서 좀 앞으로 빼줘."
     → 배경 그림에 그려진 가로등·버스정류장을 각각 오려 별도 유닛으로 세운다. 배경 그림
       (main-3d-toon-clean.webp)은 한 픽셀도 건드리지 않는다. 유닛마다 자리(box) 하나만
       고치면 그 자리로 옮겨지고, 그림은 box 안에 100%로 늘어난다.
         · lamps : lamp-0(오른쪽) · lamp-left(왼쪽 부지) — 왼쪽 끝 가로등은 2026-12-11에 없앴다.
         · stop  : stop-unit.webp — 배경에서 정류장만 알파로 오려 낸 그림. 오른쪽 메뉴
                   (그림 1463px부터)에 오른쪽 100여 px이 가려져 잘려 보였다. 오른쪽 끝을
                   1456px에 두어 메뉴 앞에서 온전히 보이게 하고, 5% 키워(원근) 살짝
                   앞으로 나온 느낌을 준다. 원래 자리에 남는 픽셀은 모두 메뉴 뒤라 안 보인다.
                   2026-12-12 현민 님 "버스 정류장 제일 앞에 있는 거, 그 버스 간판 있는 거만
                   빼놓고 나머지 2개는 없애줘" → 이 유닛 하나(+ 표지판)만 남기고, 12-11에
                   덧대던 두 번째 칸(stop2)은 없앴다. 그 자리에 남던 배경 정류장은
                   patches의 stop-erase가 보도로 덮는다.
         · patches: 배경에서 지운 자리를 메우는 패치. 오른쪽 부지 인쇄 간판(lot-ground-1)과
                   왼쪽 끝 가로등이 있던 자리(corner-lamp-fix), 없앤 정류장 자리(stop-erase) —
                   배경에 인쇄된 것을 지운 자리라 유닛을 없앤 뒤에도 같은 톤으로 덮어 둔다.
       z 순서: 패치 0 < 유닛(가로등·정류장) 1 < 부지 손님 2 < 거리 행인 3 < 무대 4 */
  var STREET = {
    lamps: [
      { src: "assets/lot/lamp-0.webp", box: {x0: 1232, y0: 458, x1: 1300, y1: 704} },      /* 오른쪽 부지 */
      /* 2026-12-14 현민 님 "건물 좌측 가로등도 이중으로 겹쳐 보이는데 수정해줘"
         → 이 그림은 배경 원화에서 가로등을 그대로 오린 52×246 컷(그림 x 389~441 · y 448~694)인데,
           박스가 80×284(384~464 · 416~700)로 커져 있어 가로등이 1.5배 넓게 늘어나며 배경에 인쇄된
           가로등과 나란히 겹쳐 보였다. 박스를 오린 자리와 똑같이 맞춰 배경 그림 위에 정확히 포개진다. */
      { src: "assets/lot/lamp-left-clean.webp", box: {x0: 389, y0: 448, x1: 441, y1: 694} }, /* 왼쪽 부지 */
      /* 왼쪽 끝 — 2026-12-11 현민 님 "왼쪽 가로등이 좀 잘려서 나오거든. 유닛으로 해서 앞으로"로
         176~232 / y618~800 에 세웠으나, "가로등 너무 어색해 보여" → 같은 날 11:23
         "그냥 그 가로등 자체를 없애버릴 수 있을까?" 로 유닛을 없앴다.
         그 자리(176~232)에는 원래 배경의 보도·카페 파라솔·의자가 그대로 이어지므로,
         지우면 아래에 깔린 배경 그림이 드러나 이음새가 생기지 않는다.
         (배경에 인쇄돼 있던 왼쪽 끝 가로등은 patches의 corner-lamp-fix가 계속 덮는다.) */
    ],
    /* 버스정류장 — 2026-12-12 현민 님 "버스 정류장 제일 앞에 있는 거, 그 버스 간판 있는
       거만 빼놓고 나머지 2개는 없애줘." 남는 것은 이 한 칸(1170~1436px)과 그 오른쪽
       끝의 표지판뿐이다. 배경에 인쇄된 정류장(그림 1358~1632px)은 patches의 stop-erase가
       통째로 덮고, 12-11에 덧대던 두 번째 칸(stop2)은 없앴다.
       왼쪽 끝 1170px 은 화분·건물 모서리를 살짝 스치는 정도. */
    stop: { src: "assets/lot/stop-unit.webp?v=1213-busfix", box: {x0: 1170, y0: 664, x1: 1436, y1: 821} },
    patches: [
      { src: "assets/lot/lot-ground-1.webp", box: {x0: 1290, y0: 454, x1: 1526, y1: 593} },
      { src: "assets/lot/stop-move-fix.webp", box: {x0: 1356, y0: 586, x1: 1464, y1: 670} },
      { src: "assets/lot/corner-lamp-fix.webp", box: {x0: 143, y0: 460, x1: 193, y1: 582} },
      /* 없앤 정류장 자리 — 배경에 인쇄된 정류장(그림 1358~1632px · y 590~800) 전체를 덮는다.
         2026-12-12 현민 님 "지우고 끝부분 다듬어줘" → 오른쪽 메뉴(그림 1443px부터)를 접었을
         때 드러나던 오른쪽 지붕 끝까지 지우고, 그 뒤의 잔디·수풀·담장·보도를 이어 그렸다.
         · 지붕 실루엣을 따라 위쪽 경계를 자르고(꼭대기는 지붕 위 실제 그림과 5px 페더로 이어),
           아래로는 보도 y 816까지 내려와 사라진다.
         · 담장은 왼쪽 실제 담장 단면(x 1299~1323)을 그대로 이어 붙였고, 보도는 경계색에서
           이어 만든 세로 그라데이션에 결선(가로 25px·기울기 2.2)을 그렸다.
         · 오른쪽은 실제 화단 모서리·나무 밑동 앞에서 끝나고, 왼쪽은 남는 정류장 유닛 뒤로 들어간다. */
      /* 2026-12-13 현민 님 "내가 빨갛게 표시해둔 부분 표지판 옆에 전에했던 그림이 겹쳐 나오는게"
         → 정류장 유닛 오른쪽(그림 1395~1630 · y 590~800)에 남아 있던 배경 인쇄 정류장이
         다시 드러나던 문제. 이 패치 그림은 12-12에 처음 들어온 파일이라, 그 전에 페이지를
         열어 둔 화면(또는 이 파일 요청이 404·실패로 남은 화면)에서는 패치가 비어 예전
         정류장 기둥·지붕이 표지판 옆에 그대로 겹쳐 보였다.
         · 파일 주소에 ?v=1213-busfix를 붙여, 예전에 실패·404로 굳은 캐시가 남아 있어도
           새 주소로 다시 받게 한다.
         · fb — 그림이 끝내 안 받아져도 그 자리가 보도·담장·풀밭 톤으로 덮이도록, 같은 자리에
           세로 그라데이션 예비 바탕을 하나 더 둔다. 미리 받아 보기가 실패했을 때만 켜지므로
           그림이 정상으로 오는 화면은 예전과 한 픽셀도 다르지 않다.
           높이 240px 띠별 평균색: 풀밭 #6c721a~#79780c · 수풀그늘 #49550b~#3e412f ·
           담장 #53504d~#605e61 · 보도 #5b6374~#5b6479 · 아래 보도 #797375~#d2b2a1 */
      { src: "assets/lot/stop-erase.webp?v=1213-busfix", box: {x0: 1356, y0: 576, x1: 1640, y1: 816},
        fb: "linear-gradient(180deg,rgba(108,114,26,0) 0%,#6c721a 5%,#79780c 14%,#49550b 21%,#3e412f 28%,#53504d 35%,#605e61 42%,#5b6374 50%,#5b6479 70%,#797375 82%,#ba9f8c 88%,#d2b2a1 100%)" },
    ],
  };

  function boxStyle(el, b, frameW, frameH) {
    el.style.left = (b.x0 / frameW * 100) + "%";
    el.style.top = (b.y0 / frameH * 100) + "%";
    el.style.width = ((b.x1 - b.x0) / frameW * 100) + "%";
    el.style.height = ((b.y1 - b.y0) / frameH * 100) + "%";
  }

  /* 배경 메꾸기 패치 — 배경 그림 위(z 0), 부지·유닛 아래. */
  for (var pi = 0; pi < STREET.patches.length; pi += 1) {
    var PATCH = STREET.patches[pi];
    var patch = document.createElement("span");
    patch.className = "street-patch";
    patch.setAttribute("aria-hidden", "true");
    boxStyle(patch, PATCH.box, FRAME_W, FRAME_H);
    patch.style.backgroundImage = "url(" + PATCH.src + ")";
    frame.append(patch);
    /* fb — 이 패치 그림이 끝내 안 받아져도(예전에 실패한 요청이 캐시로 남은 경우 등)
       그 자리를 같은 톤의 그라데이션으로 덮는 예비 바탕. 미리 한 번 받아 보고 실패했을 때만
       켜므로, 그림이 정상으로 오는 화면은 예전과 한 픽셀도 다르지 않다. */
    if (PATCH.fb) {
      var patchFb = document.createElement("span");
      patchFb.className = "street-patch street-patch-fb";
      patchFb.setAttribute("aria-hidden", "true");
      patchFb.hidden = true;
      boxStyle(patchFb, PATCH.box, FRAME_W, FRAME_H);
      patchFb.style.backgroundImage = PATCH.fb;
      frame.insertBefore(patchFb, patch);
      var patchProbe = new Image();
      patchProbe.onerror = function () { patchFb.hidden = false; };
      patchProbe.src = PATCH.src;
    }
  }

  var lamps = [];
  for (var li = 0; li < STREET.lamps.length; li += 1) {
    var LAMP = STREET.lamps[li];
    var lamp = document.createElement("span");
    lamp.className = "lot-lamp";
    lamp.setAttribute("data-lamp", String(li));
    lamp.setAttribute("aria-hidden", "true");
    boxStyle(lamp, LAMP.box, FRAME_W, FRAME_H);
    var lampArt = document.createElement("img");
    lampArt.className = "ll-art";
    lampArt.src = LAMP.src;
    lampArt.alt = "";
    lampArt.decoding = "async";
    lampArt.draggable = false;
    var lampGlow = document.createElement("i");
    lampGlow.className = "ll-glow";
    lamp.append(lampArt, lampGlow);
    lamps.push(lamp);
  }
  /* 손님 레이어 뒤에 두면 건물·사람에 가리므로, 레이어 다음(프레임 끝)에 붙여 맨 앞에 세운다. */
  for (var lj = 0; lj < lamps.length; lj += 1) frame.append(lamps[lj]);

  /* 버스정류장 유닛 — 가로등과 같은 방식. 원래 자리(그림 1362~1626)에서 왼쪽으로 옮겨
     오른쪽 메뉴에 가리지 않게 했고, 남는 픽셀은 메뉴 뒤라 보이지 않는다.
     지나가는 행인(z 3)은 정류장 앞을 그대로 지나간다(유닛 z 1). */
  var stopUnit = null;
  if (STREET.stop) {
    stopUnit = document.createElement("span");
    stopUnit.className = "street-unit street-stop";
    stopUnit.setAttribute("aria-hidden", "true");
    boxStyle(stopUnit, STREET.stop.box, FRAME_W, FRAME_H);
    var stopArt = document.createElement("img");
    stopArt.className = "su-art";
    stopArt.src = STREET.stop.src;
    stopArt.alt = "";
    stopArt.decoding = "async";
    stopArt.draggable = false;
    var stopShadow = document.createElement("i");
    stopShadow.className = "su-shadow";
    stopUnit.append(stopArt, stopShadow);
    frame.append(stopUnit);
  }

  /* 버스정류장 표지판 — 2026-12-11 현민 님 "버스 정류장 우측에 버스 정류장 표지판 좀
     하나 만들어줘." 정류장 오른쪽 끝(1396px) 앞에 기둥·판을 세운다. 판에는 버스 그림과
     BUS 글자, 아래에 정류장 이름 띠. 누르는 요소가 아닌 장식(aria-hidden).
     밤에는 판이 은은하게 불이 들어온다(street.css).
     2026-12-12 현민 님 "버스 정류장 그 표시 있잖아, 표지판. 그거 좀 앞으로 좀 빼줄래.
     지금 사람들한테 가렸거든." → 판만 z 5로 올려, 라이브 공연의 무대·관중(z 4 안)과
     시민(z 3)·부지 손님(z 2)·정류장(z 1)보다 앞에 세운다. 기둥은 정류장과 같은 단에
     남겨 버스·행인이 앞을 가로지르면 그대로 가린다(street.css). 자리·크기는 그대로. */
  var stopSign = document.createElement("span");
  stopSign.className = "street-unit street-stop-sign";
  stopSign.setAttribute("aria-hidden", "true");
  boxStyle(stopSign, {x0: 1390, y0: 596, x1: 1444, y1: 824}, FRAME_W, FRAME_H);
  var signPole = document.createElement("i");
  signPole.className = "ss-pole";
  var signBoard = document.createElement("i");
  signBoard.className = "ss-board";
  signBoard.innerHTML = '<b class="ss-bus"></b><span class="ss-word">BUS</span>'
    + '<span class="ss-name">삼국지정류장</span>';
  var signShadow = document.createElement("i");
  signShadow.className = "su-shadow ss-shadow";
  stopSign.append(signPole, signBoard, signShadow);
  frame.append(stopSign);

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
          var gm = root.geom;
          root.photo.src = art.src;
          root.photo.width = art.w;
          root.photo.height = ART_H;
          /* 그림 높이·중심·밑면은 부지 상자가 아니라 '그림 자리' 기준으로 잡는다.
             그림 밑면(건물이 땅에 닿는 선)이 곧 artBottom이다. */
          var ph = gm.artRefH * art.h / 100 * (SITES[i].grow || 1);
          root.photo.style.height = ph + "%";
          root.photo.style.left = gm.artLeft + "%";
          root.photo.style.bottom = gm.artBottom + "%";
          /* 발밑 그림자 — 건물 밑면에 깔리는 타원(빛은 오른쪽 위 → 그림자는 왼쪽 아래로).
             부지마다 자리·크기를 조금씩 다르게 준다(SITES의 sh). 오른쪽은 밑면이
             정류장 지붕에서 32px 떨어져 있어, 그림자가 지붕으로 넘어가지 않게 밑면 근처에서 끝난다. */
          var pw = ph * (art.w / ART_H) * (gm.h / gm.w);
          /* 접지 — 접촉 그림자는 밑동 선(artBottom)에서 아래로 1cqh 안에서 끝나고,
             잔디 띠는 그림 폭보다 2% 넓게, 밑동 선보다 1px 내려 앉혀 잘린 모서리를 덮는다. */
          root.contact.style.left = (gm.artLeft - pw * 0.46) + "%";
          root.contact.style.width = (pw * 0.92) + "%";
          root.contact.style.bottom = "calc(" + gm.artBottom + "% - .56cqh)";
          root.grass.style.left = (gm.artLeft - pw * 0.51) + "%";
          root.grass.style.width = (pw * 1.02) + "%";
          root.grass.style.bottom = "calc(" + gm.artBottom + "% - .11cqh)";
          var sh = SITES[i].sh || {b: 0.008, h: 0.105, w: 1.12, l: 0.58};
          root.art.style.setProperty("--sh-b", (gm.artBottom - ph * sh.b) + "%");
          root.art.style.setProperty("--sh-h", (ph * sh.h) + "%");
          root.art.style.setProperty("--sh-w", (pw * sh.w) + "%");
          root.art.style.setProperty("--sh-l", (gm.artLeft - pw * sh.l) + "%");
          /* 그림의 중심을 따라가는 옥상 간판. 하단 턱과 두 다리는 지붕 뒤로 넣는다. */
          var signW = Math.min(pw * .96, gm.artRefH * gm.h / gm.w);
          var signL = gm.artLeft - signW / 2;
          var roof = gm.artBottom + ph * .95;
          root.sign.style.bottom = roof + "%";
          root.art.style.setProperty("--post-center", gm.artLeft + "%");
          root.art.style.setProperty("--post-span", pw * .34 + "%");
          root.art.style.setProperty("--post-top", (100 - roof - ph * .015) + "%");
          root.art.style.setProperty("--post-height", ph * .27 + "%");
          root.sign.style.left = signL + "%";
          root.sign.style.width = signW + "%";
          /* 상점 앞 돌길 + 잔디등 — 업종별 문 자리에서 뻗어 나가는 자리를 잡는다.
             길·등의 폭은 부지 상자 폭(bw)에 대한 %로 바꿔 넣는다(그림 px 1:1이 아니다).
             길은 위쪽이 건물 그림 뒤로 들어가므로 top이 건물 밑동보다 위에서 시작한다. */
          var doorPx = doorPxOf(i, def.id);
          root.path.style.left = ((doorPx - PATH.box.w / 2 - root.boxX0) / gm.w * 100) + "%";
          root.path.style.width = (PATH.box.w / gm.w * 100) + "%";
          root.path.style.top = ((PATH.box.top - root.boxY0) / gm.h * 100) + "%";
          root.path.style.height = (PATH.box.h / gm.h * 100) + "%";
          for (var k = 0; k < root.lamps.length; k += 1) {
            var LP = PATH.lamps[k], lpEl = root.lamps[k];
            var lampWpx = LP.h * PATH.lamp.aspect;
            /* 오른쪽 잔디등이 왼쪽 가로등 유닛(그림 384px) 앞으로 넘어가지 않게 문 자리를
               살짝 당긴다 — 아이스크림처럼 문이 오른쪽 끝인 업종만 3px쯤. */
            var lampCx = doorPx + LP.dx;
            if (LP.dx > 0 && lampCx + lampWpx / 2 > 377) lampCx = 377 - lampWpx / 2;
            lpEl.style.left = ((lampCx - lampWpx / 2 - root.boxX0) / gm.w * 100) + "%";
            lpEl.style.width = (lampWpx / gm.w * 100) + "%";
            lpEl.style.bottom = ((root.boxY1 - LP.foot) / gm.h * 100) + "%";
            lpEl.style.height = (LP.h / gm.h * 100) + "%";
          }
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
    syncCh5LotIntruder(business);
  }

  /* ── 6장 '반갑지 않은 손님' — 좌측 확장부지의 장량 (2026-12-26 현민 님) ─────────────
     s6-4 '확장부지의 장량' 이 진행 중(수락~퇴치)일 때만 메인 화면 왼쪽 확장부지 앞에 장량이 서서
     매출을 깎는다(-25% — management.js lotIncomeAmount 의 storyIntruderMultiplier).
     장량을 누르면 짧은 대면 대사 → [퇴치] → 사라지고 s6-4 조건이 완료된다. */
  var ch5LotIntruder = null;
  function syncCh5LotIntruder(business) {
    var api = window.SGBStoryIntruders;
    var list = [];
    if (api && typeof api.atLot === "function") {
      try { list = api.atLot(business) || []; } catch (error) { list = []; }
    }
    var intr = list.length ? list[0] : null;
    if (!intr) {
      if (ch5LotIntruder) ch5LotIntruder.hidden = true;
      return;
    }
    if (!ch5LotIntruder) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "ch5LotIntruder";
      btn.className = "ch5-intruder ch5-intruder--lot";
      var img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.draggable = false;
      var tag = document.createElement("span");
      tag.className = "ch5-intruder-tag";
      var loss = document.createElement("span");
      loss.className = "ch5-intruder-loss";
      btn.append(img, tag, loss);
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var cur = ch5LotIntruder && ch5LotIntruder._intr;
        var a = window.SGBStoryIntruders;
        if (!cur || !a || typeof a.openBanish !== "function") return;
        a.openBanish(business, cur.key, function () {
          /* 퇴치 완료 — 메인 화면에서 장량을 거두고 부지 정산 금액도 원래대로 돌린다. */
          if (window.SGBLotSites && typeof window.SGBLotSites.render === "function") window.SGBLotSites.render(business);
        });
      });
      frame.append(btn);
      ch5LotIntruder = btn;
    }
    ch5LotIntruder._intr = intr;
    ch5LotIntruder.hidden = false;
    var face = ch5LotIntruder.querySelector("img");
    if (face) face.src = intr.sprite;
    ch5LotIntruder.querySelector(".ch5-intruder-tag").textContent = intr.tag;
    ch5LotIntruder.querySelector(".ch5-intruder-loss").textContent = intr.short;
    ch5LotIntruder.setAttribute("aria-label", intr.who + " 내쫓기 · " + intr.note);
    ch5LotIntruder.dataset.intruderKey = intr.key;
  }

  window.SGBLotSites = {
    render: render,
    sites: SITES,
    art: ART,
    life: LIFE,
    layer: peopleLayer,
    street: STREET,
    pctWidth: pctWidth,
    doorPct: function (i, defId) { return doorPxOf(i, defId) / FRAME_W * 100; },
    artSize: {w: ART_W, h: ART_H_FRAME},
  };
})();
