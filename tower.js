/* =========================================================================
   증축 층(3·4·5층) 외관 — 메인 그림 위에 "층"을 한 층씩 쌓는다.
   -------------------------------------------------------------------------
   현민 님 2026-12-02 통화: "그 아래 2, 3층 정도는 올려야 하는데, 지금 위에
   옥상만 딱 나와 있거든. 뭐가 안 올려. 층이 올라갔다는 평보다 벽돌이 하나
   쌓였다는 거야." → 슬림 띠 대신 창문·층판이 보이는 층으로 다시 지었다.
   이어서 "주간, 야간 창문 배경이 틀려지는 거 알지?" → 새 층 창문은 1~3층 그림
   (main-3d-toon-clean.webp)의 유리창을 그대로 잘라 쓴다. 같은 그림 위에 같은
   야경 필터가 걸리므로 낮·밤 모두 1~3층 창문과 똑같이 나온다.
   마지막으로 "신규 사무소, 현수막이랑 창문. 2, 3층이랑 4, 5층이랑이 좀 안 맞는
   것 같아요, 모양이." → 4·5층을 3층 한 층을 그대로 옮긴 층으로 맞췄다.
   창문은 4·5층이 **같은** 3층 창 줄을 쓰고(층마다 톤이 달라지지 않게), 층판
   두께·간판 크기·현수막 규격도 3층과 같은 값으로 맞춘다.

   · 배경 그림은 한 픽셀도 건드리지 않는다. 그림 위에 층 칸을 얹기만 한다.
   · 3층 벽이 시작하는 선(그림 1670×941 기준 y=331px = 35.17%) 위로 7.8%씩 쌓는다.
     (1~3층 층고 9.78%의 80% — 띠가 아니라 층으로 읽히는 높이)
   · 4층은 27.37~35.17%, 5층은 19.57~27.37%. 두 층이면 옥상 간판이 15.6% 올라간다.
   · 층마다 ① 3층과 같은 석재 층판 ② 그림 3층 창 한 줄 ③ 바닥 실을 넣는다.
   · 층이 생기면 renderMain(→renderFloorBoard)이 이 모듈을 다시 부른다. 저장본에
     4·5층이 있으면 새로고침 뒤에도 그대로 서 있다.
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  var root = document.getElementById("extTower");
  if (!frame || !root) return;

  /* 2026-12-14 현민 님: "내 건물 시작 층수를 2층으로 바꿀 수 있을까? 3층보다 2층이
     앞으로 할 일이 많아 보이고 화면이 넓어 보여" → 그림에 인쇄된 층은 1·2층 둘만 남기고,
     인쇄된 3층 자리는 위에 얹는 층(3층)으로 옮겼다. 2층 상태에서는 그림의 3층·옥상
     윗부분을 배경판(assets/extension/sky-2f.webp)으로 덮고 옥상 캡을 한 층 내려 얹는다. */
  var BASE_FLOOR = 2;      // 그림에 그대로 남는 층 수(1·2층)
  /* 그림(1670×941)의 2층 창 다섯 칸 — .ef-art 가 그림의 35.9%·55.47% 지점을 창 상자
     왼쪽 위에 맞추므로, 칸 자리를 cqw 로 그대로 옮겨 쓸 수 있다(창 상자 폭 = 부지 층 폭). */
  var PANE_BOX = [
    { x0: 771, x1: 817 }, { x0: 825, x1: 870 }, { x0: 877, x1: 923 },
    { x0: 930, x1: 972 }, { x0: 980, x1: 1014 }
  ].map(function (p) {
    return {
      l: +(p.x0 / 1670 * 100 - 35.9).toFixed(3),
      w: +((p.x1 - p.x0) / 1670 * 100).toFixed(3)
    };
  });
  /* 2층 꼭대기 선(%) — 그림 1670×941의 2층 석재 띠 윗변 y 519px.
     (3층은 y 437px부터라 한 층 = 82px = 8.71%. 위에 얹는 층 높이는 그대로 8.82%.) */
  var SLIM_TOP = 55.15;
  var SLIM_H = 8.82;        // 한 층 높이(%) — extension.css의 .ext-floor와 같은 값
  var floorsByLevel = new Map();

  /* 건물 몸체(옆면·기둥·옥상)의 자리 — 원화 1670×941에서 잰 % 값.
     층수에 따라 달라지는 것만 여기서 잡고, 크기·그림은 extension.css가 맡는다. */
  var BODY = {
    sideLeft: 31.916, sideWidth: 5.329,
    sideHeight: 13.319, sideTopOff: 0.213,   // 띠 위쪽을 2px 물려 이음매를 감춘다
    pierBottom: 35.914,                      // 3층 기둥에 조금 물려 붙는다
    capTop: 4.357,                            // 옥상 파라펫: 꼭대기에서 41px 위~14px 아래
    paraTop: 4.198                           // 옆면 파라펫: 꼭대기에서 39.5px 위
  };
  var sideEls = new Map();       // level -> .ef-side
  var bodyEls = null;            // { pierL, pierR, cap, para }

  function maxFloors() {
    return (typeof ECONOMY !== "undefined" && Number.isFinite(ECONOMY.maxFloors)) ? ECONOMY.maxFloors : 5;
  }

  /* 한 층 — 유리창(그림 잘라 오기)·층판 띠·접지 그림자·야경 불빛·층 간판·미분양 현수막. */
  function buildFloor(level) {
    var el = document.createElement("div");
    el.className = "ext-floor";
    el.dataset.level = String(level);
    el.style.height = SLIM_H + "%";
    el.style.bottom = (100 - SLIM_TOP + (level - BASE_FLOOR - 1) * SLIM_H).toFixed(3) + "%";

    /* 층판 띠 — 3층 벽 띠와 같은 두께·색의 석재 선. */
    var slab = document.createElement("span");
    slab.className = "ef-slab";
    slab.setAttribute("aria-hidden", "true");
    el.append(slab);

    /* 창문 한 줄 — 그림의 3층 창을 그대로 잘라 온 것. 4·5층이 같은 줄을 쓴다. */
    var win = document.createElement("span");
    win.className = "ef-win";
    win.setAttribute("aria-hidden", "true");
    var art = document.createElement("span");
    art.className = "ef-art";
    win.append(art);
    el.append(win);

    /* 아래층과 맞닿는 자리 — 창틀 아래 어두운 선에 옅은 그림자를 더한다. */
    var foot = document.createElement("span");
    foot.className = "ef-foot";
    foot.setAttribute("aria-hidden", "true");
    el.append(foot);

    /* 야경 불빛 — 밤 필터(.ef-art)에 어두워지지 않도록 그림 위에 얹고,
       창 한 칸마다 따로 앉힌다. (2026-12-09 현민 님 "야간에 창문에 비치는 조명이 안 맞아,
       위에 4층·5층이 안 맞아" → 한 덩어리 그라데이션이 창틀과 어긋나던 것을 칸별로 다시 맞춤)
       2026-12-14: 1~3층 야경과 같은 모양으로 맞춘다 — 켜진 칸(is-lit)은 따뜻한 사각불,
       꺼진 칸(is-dim)은 밤하늘을 반사한 푸른 유리. 창틀 안쪽으로 3px씩 들여
       1~3층 .nw 와 같은 여백을 둔다. */
    var lit = document.createElement("span");
    lit.className = "ef-lit";
    lit.setAttribute("aria-hidden", "true");
    var litPanes = level % 2 ? [1, 3] : [0, 2, 4];
    var INSET = 3 / 1670 * 100;          // 1~3층 .nw 와 같은 3px 안쪽 여백(cqw)
    PANE_BOX.forEach(function (box, pi) {
      var pane = document.createElement("i");
      var on = litPanes.indexOf(pi) >= 0;
      pane.className = on ? "is-lit" : "is-dim";
      pane.style.left = (box.l + INSET).toFixed(3) + "cqw";
      pane.style.width = (box.w - INSET * 2).toFixed(3) + "cqw";
      if (on) pane.style.setProperty("--d", (pi * 0.9 + (level - BASE_FLOOR) * 0.6).toFixed(2) + "s");
      lit.append(pane);
    });
    win.append(lit);

    var plate = document.createElement("button");
    plate.type = "button";
    /* income.js·hud.js가 ".hs.floor<층>"으로 그 층 간판을 찾아 수익 자리를 잡는다. */
    plate.className = "hs floor" + level + " floor-plate ef-plate press";
    plate.dataset.interior = String(level);
    plate.innerHTML = '<b class="fp-lv">' + level + 'F</b><span class="fp-name">미분양</span>';
    el.append(plate);

    var banner = document.createElement("button");
    banner.type = "button";
    banner.className = "hs ef-banner sale-banner press";
    banner.dataset.panel = "bld";
    banner.dataset.buildingFloor = String(level);
    banner.innerHTML = '<span class="sb-line sb1"></span><span class="sb-line sb2"></span>'
      + '<span class="sb-line sb3"></span>';
    /* 세 줄 모두 3층 현수막과 같은 글자 크기로 앉는다(extension.css .ef-banner). */
    el.append(banner);

    return el;
  }

  /* 층 간판 글자 맞춤 — 업종 이름이 길면("뷰티·헬스 스토어") 판 밖으로 잘리므로
     넘칠 때만 글자를 줄인다. 비율(cqw)로 적어 두므로 화면 크기가 달라도 같은 비율이다. */
  function fitPlateText(plate) {
    const lv = plate.querySelector(".fp-lv");
    const name = plate.querySelector(".fp-name");
    plate.style.fontSize = "";
    const cqw = frame.getBoundingClientRect().width / 100;
    if (!cqw) return;
    /* 글자 폭은 font-size에 거의 비례하므로, 넘친 만큼 줄이는 계산을 두 번 돌려 맞춘다. */
    for (let i = 0; i < 4; i += 1) {
      const cs = getComputedStyle(plate);
      const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const gap = parseFloat(cs.columnGap) || 0;
      const need = lv.scrollWidth + name.scrollWidth + gap;
      const room = plate.clientWidth - pad;
      const size = parseFloat(cs.fontSize) || 0;
      if (!room || !size || need <= room + 0.5) return;
      const next = size * (room / need) * 0.9;
      plate.style.fontSize = Math.max(0.62, next / cqw).toFixed(3) + "cqw";
    }
  }

  /* 옆면 벽 한 층 — 원화 3층 옆면 띠를 옮겨 붙인 것(그림의 창 2개가 그대로 따라온다).
     띠의 오른쪽 아래 모서리가 그 층의 바닥선(= 아래층 꼭대기)에 닿는다. */
  function buildSide(level) {
    var el = document.createElement("div");
    el.className = "ef-side is-new";
    el.dataset.level = String(level);
    el.style.left = BODY.sideLeft + "%";
    el.style.width = BODY.sideWidth + "%";
    el.style.height = BODY.sideHeight + "%";
    el.style.top = (SLIM_TOP - (level - BASE_FLOOR) * SLIM_H - BODY.sideTopOff).toFixed(3) + "%";
    el.setAttribute("aria-hidden", "true");
    window.setTimeout(function () { el.classList.remove("is-new"); }, 460);
    return el;
  }

  /* 좌우 모서리 기둥 · 옥상 파라펫 — 증축이 하나라도 있으면 한 벌만 만들고
     증축 층수에 맞춰 높이만 다시 잡는다(render). */
  function ensureBody() {
    if (bodyEls) return bodyEls;
    function make(cls) {
      var el = document.createElement("div");
      el.className = cls;
      el.setAttribute("aria-hidden", "true");
      root.append(el);
      return el;
    }
    bodyEls = {
      pierL: make("ef-pier is-l"),
      pierR: make("ef-pier is-r"),
      cap: make("ef-roof"),
      para: make("ef-roof-side")
    };
    return bodyEls;
  }

  function dropBody() {
    if (!bodyEls) return;
    Object.keys(bodyEls).forEach(function (k) { bodyEls[k].remove(); });
    bodyEls = null;
  }

  /* 맨 위층 꼭대기에 기둥을 세우고 옥상 파라펫을 얹는다. */
  function placeBody(count) {
    if (count < 1) { dropBody(); return; }
    var b = ensureBody();
    var roof = SLIM_TOP - count * SLIM_H;              // 맨 위층 꼭대기(%)
    b.pierL.style.top = roof.toFixed(3) + "%";
    b.pierL.style.height = (BODY.pierBottom - roof).toFixed(3) + "%";
    b.pierR.style.top = roof.toFixed(3) + "%";
    b.pierR.style.height = (BODY.pierBottom - roof).toFixed(3) + "%";
    b.cap.style.top = (roof - BODY.capTop).toFixed(3) + "%";
    b.para.style.top = (roof - BODY.paraTop).toFixed(3) + "%";
    /* 파라펫은 맨 위층 창문 줄보다 앞에 그려져야 한다 — 이미 맨 뒤면 그대로 둔다. */
    if (root.lastElementChild !== b.para) {
      root.append(b.cap);
      root.append(b.para);
    }
  }

  /* 저장된 업종·미분양 상태를 간판과 현수막에 반영한다(1~3층 renderFloorBoard와 같은 규칙).
     공사 중인 층은 간판이 "공사 중"이 되고, 누르면 남은 시간을 알려 준다(내부는 열리지 않는다). */
  function paintFloor(el, level, store) {
    var building = floorIsBuilding(store);
    var shop = store && store.shop ? store.shop : "";
    var vacant = !shop;
    el.classList.toggle("is-vacant", vacant && !building);
    el.classList.toggle("is-building", building);

    var plate = el.querySelector(".ef-plate");
    plate.classList.toggle("is-vacant", vacant && !building);
    plate.classList.toggle("is-building", building);
    plate.querySelector(".fp-name").textContent = building ? "공사 중" : (shop || "미분양");
    if (building) {
      /* data-interior를 빼고 data-notice를 단다 — index.html 클릭 처리가
         패널을 열지 않고 "공사 중입니다 · N초 남음"만 띄운다. */
      delete plate.dataset.interior;
      plate.dataset.notice = "공사 중입니다 · " + floorBuildLeftSeconds(store) + "초 남음";
      plate.setAttribute("aria-label", level + "층 공사 중 · " + floorBuildLeftSeconds(store) + "초 남음");
    } else {
      plate.dataset.interior = String(level);
      delete plate.dataset.notice;
      plate.setAttribute("aria-label", level + "층 " + (shop || "미분양") + " · 매장 내부 열기");
    }
    fitPlateText(plate);

    var banner = el.querySelector(".ef-banner");
    banner.hidden = !vacant || building;
    if (!vacant || building) return;
    var head = level + "층 상가분양";
    var detail = "우량상권 · 즉시입주";
    var phone = "☎ 1588-삼국지";
    banner.querySelector(".sb1").textContent = head;
    banner.querySelector(".sb2").textContent = detail;
    banner.querySelector(".sb3").textContent = phone;
    banner.title = head + " · " + detail + " · 분양문의 1588-삼국지";
    banner.setAttribute("aria-label", level + "층 상가 분양 현수막 — " + head + " · " + detail
      + " · 분양문의 1588-삼국지 · 건물 관리에서 개업");
  }

  /* =======================================================================
     증축 공사 연출 — 현민 님 2026-12-10 통화: "한 층 올릴 때마다 일정 시간을 둬서,
     그 공사하는 애니메이션이 나왔으면 좋겠거든."
     · 층(.ext-floor.is-building)은 clip-path 로 아래에서 위로 차오르고, 진행은
       animation-delay 음수로 잡아 새로고침해도 그 자리부터 이어진다.
     · 그 위에 비계·크레인·일꾼·먼지·스파크를 얹는다(.ef-works).
     · DOM은 공사가 시작될 때 한 번만 만들고 움직임은 전부 CSS @keyframes라
       매 프레임 DOM을 만들지 않는다. prefers-reduced-motion 이면 상태만 남는다.
     ======================================================================= */
  var worksByLevel = new Map();
  var buildTimers = new Map();
  var lastFloors = [];
  var buildTick = 0;

  function span(cls, parent) {
    var el = document.createElement("span");
    el.className = cls;
    if (parent) parent.append(el);
    return el;
  }
  function part(cls, parent) {
    var el = document.createElement("i");
    el.className = cls;
    if (parent) parent.append(el);
    return el;
  }

  /* 크레인 레이어 — 증축 층·옥상 캡보다 뒤(z-index 1)에 깔려, 마스트는 옥상 위로만 보인다. */
  var craneLayerEl = null;
  function craneLayer() {
    if (!craneLayerEl) {
      craneLayerEl = document.createElement("div");
      craneLayerEl.className = "ef-crane-layer";
      craneLayerEl.setAttribute("aria-hidden", "true");
      root.insertBefore(craneLayerEl, root.firstChild);
    }
    return craneLayerEl;
  }

  /* ======================================================================
     공사 한 층의 무대 — 2026-12-14 현민 님:
     "증축시 공사하는 장면도 현실감있게 수정해줘 인부랑 크레인 공사 부분이 너무
      어색하고 안 어울려"
     → 화면에 보이는 것을 3D 카툰 건물과 같은 재질감·비율로 다시 짰다.
       · 방진망   : 초록 그물이 타설 선과 함께 아래에서 위로 올라온다(공사 가림막).
       · 안전 비계: 강관 기둥·장선·발판·안전 난간·걸이판·대각 버팀대.
       · 일꾼     : 안전모·형광 조끼에 반사띠를 두른 3D 카툰 작업자 셋
                    (망치질 · 용접불 · 자재 나르기)이 비계 발판 위와 아래에 서 있다.
       · 타워크레인: 격자 마스트·지브·카운터 지브·균형추·운전석·트롤리·걸이줄·고리와
                    벽돌 팔레트. 고리가 천천히 오르내리고 지브가 미세하게 돈다.
       · 자재     : 벽돌 팔레트·시멘트 포대·파이프 다발이 바닥 가까이에 쌓여 있다.
     움직임은 전부 CSS @keyframes — DOM은 공사가 시작될 때 한 번만 만든다.
     ====================================================================== */
  function buildWorks(level) {
    var el = document.createElement("div");
    el.className = "ef-works";
    el.dataset.level = String(level);
    el.setAttribute("role", "button");
    el.style.bottom = (100 - SLIM_TOP + (level - BASE_FLOOR - 1) * SLIM_H).toFixed(3) + "%";
    el.style.height = SLIM_H + "%";

    /* 바닥선의 노랑·검정 위험 표시 띠 */
    span("ef-tape", el);

    /* 방진망 — 타설 선과 같은 속도로 아래에서 위로 차오른다 */
    span("ef-net", el);

    /* 안전 비계 — 강관 기둥·장선·버팀대 (한 베이 그림을 기둥 간격으로 이어 붙임) */
    span("ef-scaf", el);
    /* 나무 발판 — 일꾼이 서는 작업대 */
    span("ef-deck", el);

    /* 거푸집 — 합판·동바리 띠가 타설 선을 따라 오른다 */
    span("ef-form", el);

    /* 일꾼 셋 — 망치질 둘(a·b)과 합판을 나르는 하나(c).
       3D 카툰 스프라이트 세 장을 겹쳐 두고, 자세 두 장을 번갈아 켜 망치질을 만든다. */
    ["a", "b", "c"].forEach(function (who) {
      var worker = span("ef-worker is-" + who, el);
      part("ew-up", worker);
      part("ew-down", worker);
      part("ew-carry", worker);
    });

    /* 크레인은 비계보다 멀리(건물 뒤)에 서므로 따로 얕은 레이어에 세운다 —
       옥상 캡·증축 층이 그 앞을 가려, 마스트가 옥상 위로만 솟아 보인다.
       그림 한 장(마스트·지브·균형추·운전석)이고, 걸이줄·고리만 이 무대 안에 따로 둔다.
       크기는 건물이 높아질수록 마스트가 길어지되 꼭대기가 화면 위로 잘리지 않게 맞추고,
       그림(1252x913)의 비율을 지켜 폭을 높이에서 뽑는다. */
    var basePct = 100 - SLIM_TOP + (level - BASE_FLOOR - 1) * SLIM_H;
    var craneH = Math.min(50, Math.max(22, 100 - basePct - 2));
    var craneW = craneH * 0.7725;
    var craneLeft = 64 - craneW * 0.70;
    var crane = span("ef-crane", craneLayer());
    crane.dataset.level = String(level);
    crane.style.bottom = el.style.bottom;
    crane.style.height = craneH.toFixed(2) + "cqh";
    crane.style.width = craneW.toFixed(2) + "cqw";
    crane.style.left = craneLeft.toFixed(2) + "cqw";

    /* 지브 밑 트롤리에서 내려온 걸이줄·고리 — 이 무대 안(층 앞)에서 오르내린다.
       트롤리 자리는 크레인 그림의 32%, 지브 아랫면은 높이의 65.4% 지점. */
    var hook = span("ef-hook", el);
    hook.style.left = (craneLeft + craneW * 0.32 - 35.9).toFixed(2) + "cqw";
    hook.style.top = (-(craneH * 0.654 - SLIM_H)).toFixed(2) + "cqh";
    part("eh-cable", hook);
    part("eh-block", hook);

    /* 자재 — 합판·각재·동바리·시멘트 포대·벽돌 팔레트 */
    span("ef-mats", el);

    /* 먼지 네 덩이 · 용접불 세 점 — 자리만 다르게, 움직임은 CSS */
    var dust = span("ef-dust", el);
    [6, 27, 55, 78].forEach(function (x, i) {
      var d = part("", dust);
      d.style.left = x + "%";
      d.style.setProperty("--d", (i * 0.85).toFixed(2) + "s");
    });
    var sparks = span("ef-sparks", el);
    [[26.4, 47], [27.6, 42], [25.2, 44]].forEach(function (spot, i) {
      var s = part("", sparks);
      s.style.left = spot[0] + "%";
      s.style.bottom = spot[1] + "%";
      s.style.setProperty("--d", (i * 0.31).toFixed(2) + "s");
    });

    /* 차오르는 타설 선 — 층과 같은 속도로 아래에서 위로 올라간다 */
    span("ef-edge", el);
    span("ef-flash", el);
    return el;
  }

  /* 공사 중이면 무대를 세우고, 비계·타설 선에 지금까지의 진행을 넘긴다.
     끝났으면 비계를 접어 내리며 한 번 반짝인다. */
  function syncWorks(level, building, floor) {
    var works = worksByLevel.get(level);
    if (building) {
      if (!works) {
        works = buildWorks(level);
        root.append(works);
        worksByLevel.set(level, works);
      }
      var total = buildDurationOf(floor);
      works.classList.remove("is-folding");
      works.style.setProperty("--build-ms", total + "ms");
      works.style.setProperty("--build-delay", "-" + (total - floorBuildLeftMs(floor)) + "ms");
      /* 공사 자리를 누르면 남은 시간을 알려 준다(index.html의 data-soon 안내와 같은 문구). */
      works.dataset.notice = "공사 중입니다 · " + floorBuildLeftSeconds(floor) + "초 남음";
      works.setAttribute("aria-label", level + "층 공사 중 · " + floorBuildLeftSeconds(floor) + "초 남음");
      return;
    }
    if (!works || works.classList.contains("is-folding")) return;
    works.classList.add("is-folding");
    delete works.dataset.notice;
    works.removeAttribute("aria-label");
    /* 크레인은 같은 박자로 같이 철거한다(오르내리던 고리도 멈춘다). */
    var crane = craneLayerEl && craneLayerEl.querySelector('.ef-crane[data-level="' + level + '"]');
    if (crane) {
      crane.classList.add("is-folding");
      window.setTimeout(function () { crane.remove(); }, 1150);
    }
    window.setTimeout(function () { works.remove(); }, 1150);
    worksByLevel.delete(level);
    var built = floorsByLevel.get(level);
    if (built) {
      built.classList.add("is-just-built");
      window.setTimeout(function () { built.classList.remove("is-just-built"); }, 1150);
    }
  }

  /* 완공 처리 — 상태를 지우고 관리 패널(index.html·management.js)에 알린다.
     패널이 닫혀 있어도 저장·메인 화면 갱신이 되도록 이벤트로 넘긴다. */
  function finishBuilding(level, floor, business) {
    if (!floorIsBuilding(floor)) return;
    finishFloorBuild(floor);
    var detail = {level: level};
    window.setTimeout(function () {
      var event;
      try {
        event = new CustomEvent("sgb-floor-built", {detail: detail});
      } catch (e) {
        event = document.createEvent("CustomEvent");
        event.initCustomEvent("sgb-floor-built", false, false, detail);
      }
      document.dispatchEvent(event);
      render(business);
    }, 0);
  }

  /* 남은 시간만큼 한 번만 타이머를 건다 — 0이면 바로 완공. */
  function scheduleBuild(level, floor, building, business) {
    var timer = buildTimers.get(level);
    if (!building) {
      if (timer) { window.clearTimeout(timer); buildTimers.delete(level); }
      return;
    }
    var left = floorBuildLeftMs(floor);
    if (left <= 0) {
      if (timer) { window.clearTimeout(timer); buildTimers.delete(level); }
      finishBuilding(level, floor, business);
      return;
    }
    if (timer) window.clearTimeout(timer);
    buildTimers.set(level, window.setTimeout(function () {
      buildTimers.delete(level);
      finishBuilding(level, floor, business);
    }, left + 40));
  }

  /* 간판의 "N초 남음" 안내를 1초마다 고쳐 쓴다(누르면 뜨는 안내가 실제 남은 시간과 맞게). */
  function armBuildTick() {
    if (buildTick) return;
    buildTick = window.setInterval(function () {
      var any = false;
      floorsByLevel.forEach(function (el, level) {
        var store = lastFloors[level - 1];
        if (!floorIsBuilding(store)) return;
        any = true;
        var plate = el.querySelector(".ef-plate");
        if (plate) {
          plate.dataset.notice = "공사 중입니다 · " + floorBuildLeftSeconds(store) + "초 남음";
          plate.setAttribute("aria-label", level + "층 공사 중 · " + floorBuildLeftSeconds(store) + "초 남음");
        }
        var works = worksByLevel.get(level);
        if (works) {
          works.dataset.notice = "공사 중입니다 · " + floorBuildLeftSeconds(store) + "초 남음";
          works.setAttribute("aria-label", level + "층 공사 중 · " + floorBuildLeftSeconds(store) + "초 남음");
        }
      });
      if (!any) { window.clearInterval(buildTick); buildTick = 0; }
    }, 1000);
  }

  /* 옥상 캡 — 2026-12-10 현민 님: "건물 옥상이 어색해 건물은 올라가는데 옥상은 3층에
     머물러 있어 옥상도 같이 올라가게 해줘 층수 올릴때마다".
     옥상 한 장(assets/extension/roof-cap-toon.webp)을 맨 위층 위로 얹는다. 새 층을
     올릴 때마다 한 층(8.82%)씩 같이 올라가므로 옥상은 늘 건물 꼭대기에 있다.

     2026-12-12 현민 님: "건물 위로 올라갈 때 위쪽에 그 건물 화면도 같이 위로
     올라가거든, 지금." — 예전에는 배경 그림(main-3d-toon-clean.webp)을 24~46.44%
     띠로 통째로 잘라 올렸다. 그 띠 안에는 옥상뿐 아니라 그 뒤로 보이는 시내·강·먼 산
     (화면 위쪽 배경)이 같이 찍혀 있어서, 층을 올리면 배경까지 같이 밀려 올라갔다.
     이제는 옥상 구조만 알파로 오려 낸 스프라이트를 쓴다 — 배경은 제자리에 있고
     옥상만 올라간다. 윤곽은 난간·나무를 따라 오리고 경계만 1.2px 부드럽게 했다.
     · 24.0% ~ 46.44% = 옥상 판 + 테라스 (46.44% = 옛 3층 꼭대기)
     · 가로 31.2~70.8% — 2026-12-11 촉그룹 간판을 덮지 않게 맞춘 값 그대로. */
  var ROOF = {
    top: 24.0, bottom: 46.44
  };
  var roofEls = null;

  function ensureRoof() {
    if (roofEls) return roofEls;
    var el = document.createElement("div");
    el.className = "ef-roofcap";
    el.setAttribute("aria-hidden", "true");
    root.append(el);
    el.style.height = (ROOF.bottom - ROOF.top).toFixed(3) + "%";
    roofEls = {cap: el};
    return roofEls;
  }

  /* 증축 층수에 맞춰 옥상 캡을 올린다 — 0층이면 숨긴다.
     한 층(8.82%)씩 함께 올라가므로 옥상·옥상 간판은 늘 건물 꼭대기에 있다.
     옥상 테라스의 좌우 날개(37.6~45.3%)는 그림 그대로 두어 새 층 옆 테라스로 읽히게 한다. */
  function placeRoof(count) {
    var r = ensureRoof();
    r.cap.hidden = false;
    /* 캡 아랫변 = 맨 위층 꼭대기. 캡이 옥상 전체(22.44%)를 들고 오르므로
       한 층마다 8.82%씩 오른다. 2026-12-14부터 count 0 = 2층 건물이라
       그림에 인쇄된 3층 자리(예전 count 0)에서 한 층 내려앉은 자리가 기준이다. */
    r.cap.style.top = (ROOF.top - (count - 1) * SLIM_H).toFixed(3) + "%";
  }

  /* 2층 건물의 빈 3층 자리 — 2026-12-14 현민 님 "시작 층수를 2층으로".
     배경 그림에는 3층 벽과 옥상 테라스까지 그려져 있다. 옥상 캡을 한 층 내리면
     그림에 인쇄된 옥상 테라스가 캡보다 한 층(82px) 위에 그대로 남으므로,
     그 남는 자리에 배경판을 깐다.
     판은 사각형이 아니라 '인쇄된 테라스의 윤곽에서 캡이 이미 덮는 부분을 뺀' 모양이다
     (docs/make-2f-sky.py가 캡 스프라이트 알파에서 그 모양을 만든다). 그래서 판 끝이
     건물 윤곽을 따라가고, 하늘·강 한가운데에 판 경계(세로선)가 생기지 않는다.
     채우는 그림은 판 좌우 바깥의 진짜 배경(강·강 건너 둔덕·먼 도시)을 1:1 거울로
     끌어온 것이라 색·결이 원화와 같다.
     2026-12-14 현민 님 "옆에 그 건물 잔상 남은 거랑… 부드럽게" — 예전 판은 x 521~1182
     사각형으로 하늘까지 덮어 하늘에 물이 떠 보이고 좌우에 판 경계 세로선이 보였다. */
  var sky2fEl = null;
  var sky2fHideTimer = null;
  var lastSky2fCount = -1;   // 첫 렌더에서는 애니메이션 없이 바로 정한다
  function placeSky2f(count) {
    if (!sky2fEl) {
      sky2fEl = document.createElement("div");
      sky2fEl.className = "ef-sky2f";
      sky2fEl.setAttribute("aria-hidden", "true");
      /* 그림 바로 위·야경 레이어(.night-city) 아래에 끼운다 — 밤하늘·스카이라인·
         지평선 베일이 이 판 위로 그려져야 1~3층 배경과 같은 밤색이 된다. */
      var nightCity = frame.querySelector(".night-city");
      if (nightCity) frame.insertBefore(sky2fEl, nightCity);
      else frame.insertBefore(sky2fEl, frame.firstChild);
    }
    /* 판은 '캡이 한 층 내려앉은 자리'에 맞춰 만든 그림이라 2층(증축 0)에서만 맞는다.
       층이 하나라도 서면 캡이 제자리로 돌아가 그 위 하늘이 드러나므로 판을 끈다
       (그리지 않아도 되고, 켜 두면 진짜 하늘 위에 배경판이 겹쳐 보인다).
       다만 2층 → 3층으로 올리는 순간에는 캡이 .42s 동안 미끄러져 오르므로, 그동안은
       판을 남겨 두어 옛 테라스가 잠깐 드러나지 않게 하고 캡이 다 오른 뒤에 끈다. */
    if (count === 0) {
      if (sky2fHideTimer) { window.clearTimeout(sky2fHideTimer); sky2fHideTimer = null; }
      lastSky2fCount = 0;
      sky2fEl.hidden = false;
    } else if (lastSky2fCount === 0) {
      lastSky2fCount = count;
      if (sky2fHideTimer) window.clearTimeout(sky2fHideTimer);
      sky2fHideTimer = window.setTimeout(function () {
        sky2fEl.hidden = true;
        sky2fHideTimer = null;
      }, 460);
    } else {
      sky2fEl.hidden = true;
    }
  }

  /* 좌우 모서리 벽 — 옥상이 올라간 만큼 건물 왼쪽 모서리 기둥과 오른쪽 옆면을
     같이 이어 올린다. 3층 벽에서 오려 낸 한 층짜리 조각을 층 수만큼 세로로 잇는다.
     (2026-12-11: 이 벽이 없으면 옥상이 오른 자리에 3층 옥상 바닥·화분이 그대로 남아
     양옆이 잘린 것처럼 보였다.) */
  var cornerEls = null;

  function ensureCorners() {
    if (cornerEls) return cornerEls;
    function make(cls, left, width) {
      var el = document.createElement("div");
      el.className = cls;
      el.setAttribute("aria-hidden", "true");
      el.style.left = left + "%";
      el.style.width = width + "%";
      root.append(el);
      return el;
    }
    cornerEls = {
      l: make("ef-corner is-l", 30.5, 5.4),
      r: make("ef-corner is-r", 66.4, 4.1)
    };
    return cornerEls;
  }

  function placeCorners(count) {
    if (count < 1) {
      if (cornerEls) { cornerEls.l.hidden = true; cornerEls.r.hidden = true; }
      return;
    }
    var c = ensureCorners();
    var top = SLIM_TOP - count * SLIM_H;   // 맨 위층 꼭대기
    var h = count * SLIM_H;                // 3층 꼭대기까지
    [c.l, c.r].forEach(function (el) {
      el.hidden = false;
      el.style.top = top.toFixed(3) + "%";
      el.style.height = h.toFixed(3) + "%";
    });
  }

  function render(business) {
    var floors = Array.isArray(business && business.floors) ? business.floors : [];
    /* 시간이 다 된 공사 층은 불러오는 자리에서 바로 완공으로 읽는다(저장본 호환).
       바뀐 게 있으면 저장본에도 남기도록 한 번 알린다(공사 중 상태가 남아 있지 않게). */
    if (settleFloorBuilds(business) > 0) {
      window.setTimeout(function () {
        var event;
        try {
          event = new CustomEvent("sgb-floor-builds-settled");
        } catch (e) {
          event = document.createEvent("CustomEvent");
          event.initCustomEvent("sgb-floor-builds-settled", false, false, null);
        }
        document.dispatchEvent(event);
      }, 0);
    }
    lastFloors = floors;
    var count = Math.max(0, Math.min(floors.length, maxFloors()) - BASE_FLOOR);

    /* 층이 줄었을 때(저장 초기화·예전 저장본 정리) 위층부터 지운다. */
    floorsByLevel.forEach(function (el, level) {
      if (level > BASE_FLOOR + count) {
        el.remove();
        floorsByLevel.delete(level);
      }
    });
    sideEls.forEach(function (el, level) {
      if (level > BASE_FLOOR + count) {
        el.remove();
        sideEls.delete(level);
      }
    });
    worksByLevel.forEach(function (el, level) {
      if (level > BASE_FLOOR + count) {
        el.remove();
        /* 같은 층의 크레인도 함께 치운다. */
        if (craneLayerEl) {
          var oldCrane = craneLayerEl.querySelector('.ef-crane[data-level="' + level + '"]');
          if (oldCrane) oldCrane.remove();
        }
        worksByLevel.delete(level);
      }
    });
    buildTimers.forEach(function (id, level) {
      if (level > BASE_FLOOR + count) {
        window.clearTimeout(id);
        buildTimers.delete(level);
      }
    });
    placeBody(count);
    placeCorners(count);
    placeSky2f(count);
    placeRoof(count);

    for (var level = BASE_FLOOR + 1; level <= BASE_FLOOR + count; level += 1) {      var store = floors[level - 1];
      var building = floorIsBuilding(store);
      var side = sideEls.get(level);
      if (!side) {
        side = buildSide(level);
        root.append(side);
        sideEls.set(level, side);
      }
      var el = floorsByLevel.get(level);
      if (!el) {
        el = buildFloor(level);
        root.append(el);
        floorsByLevel.set(level, el);
        /* 공사 중이 아닌 새 층만 한 번 떠오르며 등장한다. */
        if (!building) {
          el.classList.add("is-new");
          (function (node) {
            window.setTimeout(function () { node.classList.remove("is-new"); }, 460);
          })(el);
        }
      }
      el.dataset.top = String(level === BASE_FLOOR + count);
      /* 공사 중 — 차오르는 진행을 층에도 넘긴다(0 → 한 층 높이). */
      if (building) {
        var total = buildDurationOf(store);
        el.style.setProperty("--build-ms", total + "ms");
        el.style.setProperty("--build-delay", "-" + (total - floorBuildLeftMs(store)) + "ms");
      }
      paintFloor(el, level, store);
      syncWorks(level, building, store);
      scheduleBuild(level, store, building, business);
    }
    if (floors.some(floorIsBuilding)) armBuildTick();

    frame.dataset.ext = String(count);
  }

  window.SGBTower = { render: render };
})();
