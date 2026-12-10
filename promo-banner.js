/* =========================================================================
   건물 우측 벽면 현수막 — 층마다 한 장, 모양·색은 건물 관리에서 고른다
   -------------------------------------------------------------------------
   2026-12-10 현민 님 (통화)
     · \"건물 우측에 있는 현수막 모양도 내가 선택해서 바꿀 수 있게, 모양을 여러 개\"
     · \"현수막을 좀 이쁘게 바꿔 줘\"
     · \"층수마다 좀 늘어나게 바꿔 줘\" (1층 1장 · 3층 3장 · 5층 5장)
   · 자리: 원화에 인쇄된 보라 현수막(그림 1033~1107px · 457~623px)을 그대로 덮는
     오른쪽 벽면 기둥. 층마다 그 층 띠 안에 한 장씩 건다.
   · 모양 6종(data-shape) × 색 5종(data-color) — 생김새는 beta.css가 그린다.
     처음 쓰던 보라 세로 깃발이 classic · violet 이다.
   · 고른 값은 저장본(business.banner = {shape, color})에 남아 다시 들어와도 유지된다.
   · 그림 파일은 새로 만들지 않는다(원화·기존 에셋 그대로, CSS로만 그린다).
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  var host = document.getElementById("promoBanners");
  if (!frame || !host) return;

  /* 모양 6종 — 이름은 건물 관리의 고르는 칸에 그대로 쓴다. */
  var SHAPES = [
    {id: "classic", name: "세로 깃발"},
    {id: "pennant", name: "돌출 깃발"},
    {id: "halfmoon", name: "반달 천"},
    {id: "wide", name: "가로 현수막"},
    {id: "drop", name: "세로 페넌트"},
    {id: "shield", name: "방패판"}
  ];
  var COLORS = [
    {id: "violet", name: "보라"},
    {id: "crimson", name: "다홍"},
    {id: "teal", name: "청록"},
    {id: "gold", name: "금빛"},
    {id: "forest", name: "초록"}
  ];
  function has(list, id) {
    for (var i = 0; i < list.length; i += 1) if (list[i].id === id) return true;
    return false;
  }

  /* 층 띠(그림 %) — 층 간판(.hs.floor1~3)의 top과 tower.js의 층 쌓기(SLIM_H 8.82)에서
     잰 값. 현수막은 그 띠 안에서 위 0.35%·아래 0.35%를 띄워 건다. */
  var BAND = {
    1: [64.2, 73.2],
    2: [56.3, 64.2],
    3: [47.4, 56.3],
    4: [38.4, 47.4],
    5: [29.6, 38.4]
  };
  

  function readStyle(business) {
    var raw = business && business.banner;
    var shape = raw && has(SHAPES, raw.shape) ? raw.shape : "classic";
    var color = raw && has(COLORS, raw.color) ? raw.color : "violet";
    return {shape: shape, color: color};
  }

  function banner(level, shape, color) {
    var el = document.createElement("div");
    el.className = "promo-banner";
    el.setAttribute("data-shape", shape);
    el.setAttribute("data-color", color);
    el.setAttribute("data-floor", String(level));
    el.setAttribute("aria-hidden", "true");
    var band = BAND[level] || BAND[3];
    /* 위는 층 선에 딱 맞추고 아래로만 조금(0.15%) 넘겨 건다 — 아래층 현수막이 그
       넘친 끝을 덮으므로 현수막 사이로 뒤에 인쇄된 보라 현수막이 비치지 않는다. */
    el.style.top = band[0].toFixed(2) + "%";
    el.style.height = (band[1] - band[0] + 0.15).toFixed(2) + "%";
    el.innerHTML =
      '<span class="pb-lamp"></span>'
      + '<span class="pb-rod"></span>'
      + '<span class="pb-cloth">'
      + '<span class="pb-ribbon"></span>'
      + '<span class="pb-word">' + (shape === "wide" ? "OPEN SALE" : "OPEN") + '</span>'
      + '<span class="pb-word pb-word-2">SALE</span>'
      + '<span class="pb-tail"></span>'
      + '</span>'
      + '<span class="pb-beam"></span>';
    return el;
  }

  /* 층마다 한 장 — 아래층부터 붙여, 겹칠 때 아래층 천이 위로 오게 한다.
     같은 모양·색·층수면 다시 그리지 않는다(수익 틱마다 renderMain이 불러도
     천이 살랑이는 애니메이션이 끊기지 않게). */
  var lastKey = "";
  function render(business) {
    var floors = business && Array.isArray(business.floors) ? business.floors.length : 3;
    var style = readStyle(business);
    var count = Math.max(1, Math.min(5, floors || 3));
    var key = style.shape + "|" + style.color + "|" + count;
    if (key === lastKey && host.childElementCount === count) return count;
    lastKey = key;
    host.textContent = "";
    /* 위층부터 붙인다 — 아래층 천이 위층의 넘친 끝을 덮어 이음매가 안 보이게. */
    for (var level = count; level >= 1; level -= 1) {
      host.append(banner(level, style.shape, style.color));
    }
    frame.setAttribute("data-banner-shape", style.shape);
    frame.setAttribute("data-banner-color", style.color);
    return count;
  }

  window.SGBPromoBanner = {
    render: render,
    shapes: SHAPES,
    colors: COLORS,
    current: function (business) { return readStyle(business); }
  };
})();
