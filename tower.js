/* =========================================================================
   증축 층(4·5층) 외관 — 메인 그림 위에 "층"을 한 층씩 쌓는다.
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

  var BASE_FLOOR = 3;      // 그림에 인쇄된 층 수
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
  var SLIM_TOP = 46.44;    // 3층 벽이 시작하는 선(%) — 3D 카툰 건물의 3층 꼭대기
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
    el.className = "ext-floor is-new";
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
       위에 4층·5층이 안 맞아" → 한 덩어리 그라데이션이 창틀과 어긋나던 것을 칸별로 다시 맞춤) */
    var lit = document.createElement("span");
    lit.className = "ef-lit";
    lit.setAttribute("aria-hidden", "true");
    var litPanes = level % 2 ? [1, 3] : [0, 2, 4];
    PANE_BOX.forEach(function (box, pi) {
      if (litPanes.indexOf(pi) < 0) return;
      var pane = document.createElement("i");
      pane.style.left = box.l + "cqw";
      pane.style.width = box.w + "cqw";
      pane.style.setProperty("--d", (pi * 0.9 + (level - BASE_FLOOR) * 0.6).toFixed(2) + "s");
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

  /* 저장된 업종·미분양 상태를 간판과 현수막에 반영한다(1~3층 renderFloorBoard와 같은 규칙). */
  function paintFloor(el, level, store) {
    var shop = store && store.shop ? store.shop : "";
    var vacant = !shop;
    el.classList.toggle("is-vacant", vacant);

    var plate = el.querySelector(".ef-plate");
    plate.classList.toggle("is-vacant", vacant);
    plate.querySelector(".fp-name").textContent = shop || "미분양";
    plate.setAttribute("aria-label", level + "층 " + (shop || "미분양") + " · 매장 내부 열기");
    fitPlateText(plate);

    var banner = el.querySelector(".ef-banner");
    banner.hidden = !vacant;
    if (!vacant) return;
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

  function render(business) {
    var floors = Array.isArray(business && business.floors) ? business.floors : [];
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
    placeBody(count);

    for (var level = BASE_FLOOR + 1; level <= BASE_FLOOR + count; level += 1) {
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
        (function (node) {
          /* 등장 애니메이션은 한 번만 — 붙은 직후 클래스를 떼면 다시 그려도 안 돈다. */
          window.setTimeout(function () { node.classList.remove("is-new"); }, 460);
        })(el);
      }
      el.dataset.top = String(level === BASE_FLOOR + count);
      paintFloor(el, level, floors[level - 1]);
    }

    frame.dataset.ext = String(count);
  }

  window.SGBTower = { render: render };
})();
