/* =========================================================================
   메인 상단 보유 현금 HUD — 살아 있는 금액 + 정산 수익 팝업
   -------------------------------------------------------------------------
   · 그림에 박힌 3,420,000,000 위를 같은 그림에서 뽑은 판으로 덮고
     business.cash 를 그린다. 현금이 늘면 카운트업하고, [매출 받기] 같은 한 번짜리 입금이면 위로 +금액 팝업.
   · 팝업이 모달(매장 내부·사장실·관리 패널) 뒤에 가려질 때는 보류했다가
     모달이 닫히면 그때 띄운다.
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  if (!frame) return;

  var box = document.createElement("div");
  box.id = "hudCash";
  box.className = "hud-cash";
  box.setAttribute("role", "status");
  box.setAttribute("aria-live", "polite");

  var num = document.createElement("span");
  num.id = "hudCashNum";
  num.className = "hud-cash-num";
  num.textContent = "0";

  var gainEl = document.createElement("span");
  gainEl.id = "hudCashGain";
  gainEl.className = "hud-cash-gain";
  gainEl.setAttribute("aria-hidden", "true");

  box.append(num, gainEl);
  var ambient = frame.querySelector(".ambient-layer");
  if (ambient) frame.insertBefore(box, ambient);
  else frame.append(box);

  var moneyFormat = new Intl.NumberFormat("ko-KR");

  /* =======================================================================
     층별 수입 — 건물 각 층 간판 바로 오른쪽에 작고 희미한 금빛 글씨로
     그 층의 정산 수입(+5,000)을 계속 띄운다. 숫자는 늘 은은히 읽히고,
     그 뒤로 같은 금액의 옅은 잔상이 위로 떠오르며 돈이 들어오는 느낌을 준다.
     · 위치: 간판 오른쪽 끝(2·3층 판 48.8% · 1층 그림 간판 47.1%)에서
       살짝 띄운 49.2% 한 줄로 맞추고, 세로는 각 층 간판 높이에 맞춘다.
       3층 38.75% · 2층 48.45%는 간판 한가운데 유리창 위,
       1층은 간판 한가운데가 초록·노랑 천막 띠라 숫자가 묻히므로
       그 바로 위 흰 처마 띠(55.4%)에 앉혔다.
     · 표시 조건: 그 층이 개업(shop)했고 점장이 있어 실제 수입이 0보다 클 때만.
       미분양·점장 미배치(0원)면 숨긴다.
     · 금액은 매출 관리·매장 내부와 같은 storeSalesAmount(부점장 1.15배·인테리어 세트 배율·
       인플루언서·광고 배율 포함)라서 어디서 보든 같은 숫자다.
     ======================================================================= */
  var FLOOR_SPOTS = [
    {level: 1, top: "55.4%"},
    {level: 2, top: "48.45%"},
    {level: 3, top: "38.75%"},
    /* 증축 층(4·5층) — tower.js가 얹는 층의 간판 한가운데.
       3층 벽이 시작하는 35.17% 위로 7.8%씩 쌓이고, 간판은 3층과 같은 크기
       (5.1%)로 층 위 1.03% 아래에 앉으므로 그 한가운데는 4층 30.95% · 5층 23.15%
       (extension.css의 .ef-plate와 같은 값). */
    {level: 4, top: "30.95%"},
    {level: 5, top: "23.15%"},
  ];
  var floorLabels = [];
  FLOOR_SPOTS.forEach(function (spot, index) {
    var el = document.createElement("span");
    el.className = "hud-floor-income fi-" + spot.level;
    el.setAttribute("aria-hidden", "true");
    el.style.top = spot.top;
    /* 잔상이 본 숫자보다 먼저 그려져야 본 숫자가 위에 남는다 */
    var rise = document.createElement("i");
    rise.className = "fi-rise";
    var base = document.createElement("b");
    base.className = "fi-base";
    rise.style.animationDelay = (index * 0.9) + "s";
    base.style.animationDelay = (index * 0.45) + "s";
    el.append(rise, base);
    frame.append(el);
    floorLabels.push({el: el, base: base, rise: rise, level: spot.level, shown: "", amount: 0});
  });

  /* 그 층의 정산 수입 — 개업 + 점장 배치 + 금액 > 0 일 때만 숫자, 아니면 0. */
  function floorIncome(business, level) {
    if (!business || !Array.isArray(business.floors)) return 0;
    var store = business.floors[level - 1];
    if (!store || !store.shop || !store.manager) return 0;
    if (typeof storeSalesAmount !== "function") return 0;
    var amount = storeSalesAmount(business, store);
    return Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  }

  /* 점장 배치·해제, 업종 개업, 인플루언서·광고 배율이 바뀌면 renderMain이
     다시 부르고, 배율 만료처럼 화면 갱신 없이 숫자만 바뀌는 경우는
     아래 2초 시계와 탭 복귀가 따라잡는다. */
  function paintFloors(business) {
    for (var i = 0; i < floorLabels.length; i += 1) {
      var item = floorLabels[i];
      var amount = floorIncome(business, item.level);
      item.amount = amount;
      var text = amount > 0 ? "+" + moneyFormat.format(amount) : "";
      if (text === item.shown) continue;
      item.shown = text;
      item.base.textContent = text;
      item.rise.textContent = text;
      item.el.classList.toggle("is-on", text !== "");
    }
  }

  /* 정산이 들어온 순간 그 층 숫자가 아주 잠깐 밝아진다(잔상이 한 번 더 떠오른다). */
  function flashFloors() {
    for (var i = 0; i < floorLabels.length; i += 1) {
      var item = floorLabels[i];
      if (!item.amount) continue;
      item.el.classList.remove("is-gain");
      void item.el.offsetWidth;
      item.el.classList.add("is-gain");
    }
  }

  var lastBusiness = null;   /* 마지막으로 받은 사업 상태 — 2초 시계가 다시 그린다 */
  var lastCash = null;       // 마지막으로 확인한 실제 현금
  var shownCash = null;      // 화면에 그려진 값(카운트업 중간값)
  var targetCash = null;
  var rafId = 0;
  var pendingGain = 0;
  var gainTimeout = 0;

  function paint(value) {
    var rounded = Math.max(0, Math.round(value));
    num.textContent = moneyFormat.format(rounded);
    box.setAttribute("aria-label", "보유 현금 " + moneyFormat.format(rounded) + "원");
    fitNumber();
  }

  /* 금액 자릿수가 늘어도 금화 판 안에 한 줄로 들어가게 — 판보다 넓으면 글씨만 살짝 줄인다.
     같은 자릿수에서는 다시 재지 않으므로 카운트업 중에도 부담이 없다. */
  var fittedFor = -1;
  function fitNumber() {
    var length = num.textContent.length;
    if (length === fittedFor) return;
    fittedFor = length;
    num.style.fontSize = "";
    var limit = box.clientWidth * 0.93;
    if (!limit) return;
    var size = parseFloat(window.getComputedStyle(num).fontSize) || 24;
    for (var guard = 0; guard < 60 && size > 8; guard += 1) {
      if (num.getBoundingClientRect().width <= limit) break;
      size *= 0.97;
      num.style.fontSize = size + "px";
    }
  }

  /* 화면 크기가 바뀌면 글씨 크기를 다시 맞춘다 */
  window.addEventListener("resize", function () { fittedFor = -1; });

  function animateTo(next) {
    var from = shownCash == null ? next : shownCash;
    targetCash = next;
    shownCash = from;
    if (rafId) window.cancelAnimationFrame(rafId);
    if (from === next) {
      paint(next);
      return;
    }
    var start = performance.now();
    var duration = 520;
    function step(now) {
      var k = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - k, 3);
      var value = from + (next - from) * eased;
      shownCash = k < 1 ? value : next;
      paint(value);
      if (k < 1) rafId = window.requestAnimationFrame(step);
      else rafId = 0;
    }
    rafId = window.requestAnimationFrame(step);
  }

  function mainInFront() {
    if (document.hidden) return false;
    if (document.querySelector("dialog[open]")) return false;
    var screen = document.getElementById("s-main");
    return !!screen && screen.classList.contains("is-active");
  }

  function showGain(amount) {
    if (!(amount > 0)) return;
    window.clearTimeout(gainTimeout);
    gainEl.textContent = "+" + moneyFormat.format(Math.round(amount));
    gainEl.classList.remove("show");
    void gainEl.offsetWidth;
    gainEl.classList.add("show");
    num.classList.remove("bump");
    void num.offsetWidth;
    num.classList.add("bump");
    gainTimeout = window.setTimeout(function () { gainEl.classList.remove("show"); }, 1950);
  }

  function gain(amount) {
    if (!(amount > 0)) return;
    if (!mainInFront()) {
      pendingGain += amount;
      return;
    }
    showGain(amount);
  }

  function flush() {
    if (!pendingGain) return;
    if (!mainInFront()) return;
    var amount = pendingGain;
    pendingGain = 0;
    showGain(amount);
  }

  /* 실제 현금이 바뀐 만큼만 그린다 — 늘었을 때만 +팝업 */
  function render(business) {
    lastBusiness = business || null;
    paintFloors(business);
    if (!business || !Number.isFinite(business.cash)) return;
    var cash = Math.round(business.cash);
    if (lastCash === null) {
      lastCash = cash;
      shownCash = cash;
      targetCash = cash;
      paint(cash);
      return;
    }
    if (cash === lastCash) return;
    var diff = cash - lastCash;
    lastCash = cash;
    animateTo(cash);
    if (diff > 0) {
      gain(diff);
      flashFloors();
    }
  }

  document.addEventListener("close", function (event) {
    var target = event.target;
    if (!target || target.tagName !== "DIALOG") return;
    window.setTimeout(flush, 90);
  }, true);

  /* 모달 없이 화면만 바뀌는 경우(메인 진입)에도 보류분을 흘려보낸다 */
  window.setInterval(flush, 1200);

  /* 인플루언서 배율 만료·광고 종료처럼 상태는 그대로인데 금액만 바뀌는 경우 */
  window.setInterval(function () {
    if (lastBusiness) paintFloors(lastBusiness);
  }, 2000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && lastBusiness) paintFloors(lastBusiness);
  });

  window.SGBHud = {
    render: render,
    gain: gain,
    flush: flush,
    value: function () { return lastCash; },
    floorIncome: floorIncome,
    syncFloors: function () { if (lastBusiness) paintFloors(lastBusiness); },
  };
})();
