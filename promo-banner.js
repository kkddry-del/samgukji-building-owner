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
   2026-12-10 현민 님 (통화)
     · \"건물 우측 현수막도 누르면 현수막 교체 가능하게 해 줘\"
   · 그래서 현수막이 이제 누르는 영역이다 — 어느 층 것을 눌러도 건물 관리가 열리고
     현수막 고르는 칸(.bn-picker)으로 내려가 잠깐 금빛 테로 짚어 준다.
     여는 일은 index.html의 #s-main 클릭 처리([data-panel])에 맡긴다(상가 분양
     현수막 .sale-banner와 같은 방식이라 관리 화면 코드는 건드리지 않는다).
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  var host = document.getElementById("promoBanners");
  if (!frame || !host) return;
  /* 이제 현수막은 장식이 아니라 누르는 버튼이다 — 화면 읽기 프로그램에 숨기지 않는다. */
  host.removeAttribute("aria-hidden");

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

  /* 고정된 홍보 문구만 그린다. 매출 계산과는 독립적이다. */
  var offers = {
    "카페": ["아메리카노", "1+1"],
    "뷰티 스토어": ["화장품", "30% 할인"],
    "편의점": ["간식", "2+1"],
    "배달 전문점": ["배달료", "50% 할인"],
    "약국": ["건강", "상담"],
    "광고회사": ["브랜딩", "캠페인"],
    /* 2026-12-14 1차 새 업종 3종 — 현수막 두 줄 문구 */
    "베이커리": ["갓 구운 빵", "아침 7시"],
    "치킨·호프": ["치킨", "생맥주"],
    "PC방": ["최신 사양", "24시간"],
    /* 2026-12-14 2차 새 업종 3종 — 현수막 두 줄 문구 */
    "헬스·필라테스": ["헬스", "3개월 할인"],
    "스터디카페": ["스터디카페", "첫 달 이벤트"],
    "펫샵": ["펫용품", "미용 예약"]
  };
  function copyFor(floor) {
    if (floor && floor.status === "building") return ["오픈", "예정"];
    if (!floor || !floor.shop) return ["입점", "문의"];
    return Object.prototype.hasOwnProperty.call(offers, floor.shop) ? offers[floor.shop] : ["정상", "영업"];
  }

  // 각 모양의 리본과 꼬리 사이에 두 줄을 맞춘다. 색상은 기존 천의 팔레트를 따른다.
  function lettering(shape, copy) {
    var wide = shape === "wide";
    var narrow = shape === "drop";
    var short = shape === "pennant" || shape === "halfmoon" || narrow;
    var width = wide ? 160 : narrow ? 74 : 100;
    var top = wide ? 8 : 11;
    var height = short ? 60 : wide ? 80 : 72;
    function line(word, y, size) {
      var units = 0;
      for (var i=0; i<word.length; i++) units += word[i] === " " ? .28 : word.charCodeAt(i)<128 ? .7 : 1;
      var length = Math.min(width*.94, units*size);
      return '<text x="50%" y="' + y + '" font-size="' + size + '" textLength="' + length.toFixed(2)
        + '" lengthAdjust="spacingAndGlyphs">' + word + '</text>';
    }
    return '<svg aria-hidden="true" viewBox="0 0 ' + width + ' 70" preserveAspectRatio="none"'
      + ' style="position:absolute;left:4%;width:92%;top:' + top + '%;height:' + height
      + '%;z-index:2;pointer-events:none;font-family:inherit;font-weight:900;text-anchor:middle;fill:var(--pb-ink);stroke:rgba(30,9,18,.36);stroke-width:1.5;paint-order:stroke">'
      + line(copy[0], 26, 25) + line(copy[1], 61, 30) + '</svg>';
  }

  function banner(level, shape, color, copy) {
    var el = document.createElement("div");
    el.className = "promo-banner";
    el.setAttribute("data-shape", shape);
    el.setAttribute("data-color", color);
    el.setAttribute("data-floor", String(level));
    /* 눌러서 현수막을 바꾸는 버튼 — data-panel="bld"는 #s-main 클릭 처리가 읽는다. */
    el.setAttribute("data-panel", "bld");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", level + "층 " + copy.join(" ") + " · 눌러서 모양과 색 바꾸기");
    el.title = level + "층 " + copy.join(" ") + " — 눌러서 모양·색 바꾸기";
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
      + lettering(shape, copy)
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
    var copies = [];
    for (var i = 0; i < count; i++) copies.push(copyFor(business && business.floors && business.floors[i]));
    var key = style.shape + "|" + style.color + "|" + JSON.stringify(copies);
    if (key === lastKey && host.childElementCount === count) return count;
    lastKey = key;
    host.textContent = "";
    /* 위층부터 붙인다 — 아래층 천이 위층의 넘친 끝을 덮어 이음매가 안 보이게. */
    for (var level = count; level >= 1; level -= 1) {
      host.append(banner(level, style.shape, style.color, copies[level-1]));
    }
    frame.setAttribute("data-banner-shape", style.shape);
    frame.setAttribute("data-banner-color", style.color);
    return count;
  }

  /* ---------- 누르면 현수막 교체 ----------
     현수막 클릭은 data-panel="bld"로 건물 관리가 열린다. 패널이 그려진 다음(다음
     프레임) 현수막 고르는 칸으로 내려가 잠깐 금빛 테(is-cued)로 짚어 주고, 지금
     고른 모양에 초점을 둔다 — 바로 고를 수 있게. */
  var cueTimer = 0;
  function cuePicker() {
    window.requestAnimationFrame(function () {
      var picker = document.querySelector(".bn-picker");
      if (!picker) return;
      picker.scrollIntoView({block: "center", behavior: "smooth"});
      picker.classList.remove("is-cued");
      void picker.offsetWidth;      /* 테를 다시 틀기 위해 한 번 되감는다 */
      picker.classList.add("is-cued");
      window.clearTimeout(cueTimer);
      cueTimer = window.setTimeout(function () { picker.classList.remove("is-cued"); }, 2600);
      var on = picker.querySelector(".bn-opt.is-on") || picker.querySelector(".bn-opt");
      if (on) on.focus({preventScroll: true});
    });
  }

  function bannerAt(target) {
    return target && target.closest ? target.closest(".promo-banner") : null;
  }

  host.addEventListener("click", function (event) {
    if (!bannerAt(event.target)) return;
    cuePicker();
  });

  /* 키보드 — 초점이 간 현수막에서 Enter·Space로 연다(진짜 클릭이라 열기도 같다). */
  host.addEventListener("keydown", function (event) {
    var el = bannerAt(event.target);
    if (!el) return;
    if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
    event.preventDefault();           /* 스페이스로 화면이 스크롤되지 않게 */
    el.click();
  });

  window.SGBPromoBanner = {
    render: render,
    preview: function (shape, business) {
      var floors = business && business.floors || [];
      var sample = floors.find(function (f) { return f && f.shop && f.status !== "building"; });
      return lettering(shape, copyFor(sample || floors[0]));
    },
    shapes: SHAPES,
    colors: COLORS,
    current: function (business) { return readStyle(business); }
  };
})();
