/* =========================================================================
   자동 정산 — 5초마다 매장마다 작은 수익이 그 자리에서 따로 찍힌다
   -------------------------------------------------------------------------
   현민 님 2026-12-01 통화:
     "금액이 올라가는 걸 눈으로 보고 싶거든, 그 재미도 있으니까.
      그래서 한 5초 정도로 잡고, 개별 사람들 수익을 조금씩으로 찍어볼까?"
   · ECONOMY.salesIntervalMs(5초)마다 회차를 돌린다.
   · 회차마다 매장(점장이 배치된 층 매장 + 부지 소형 건물)이 각자 자기 수익을
     자기 자리에서 조금씩 현금에 더한다. 한 번에 합계로 훌쩍 오르지 않는다.
   · 매장끼리 0~1.5초 시차를 두어 여러 숫자가 한꺼번에 터지지 않게 한다.
   · 상단 HUD 총액은 각 틱이 반영될 때마다 카운트업한다(renderMain → hud.js).
   · 탭이 백그라운드였으면 복귀할 때 밀린 회차를 몰아서 더한다(최대 2분치).
   · [매출 받기]로 한 번에 받으면 pullForward()로 그 시점부터 주기를 다시 센다.
   ========================================================================= */
(function () {
  "use strict";

  var MAX_CATCHUP = 24;   /* 백그라운드에서 밀린 회차를 몰아서 더하는 최대 횟수(5초 × 24 = 2분) */
  var STAGGER_MS = 1500;  /* 매장별 시차 — 0~1.5초 사이에서 랜덤 */
  var POPUP_MS = 1600;    /* 매장 자리 +금액이 떠 있다 사라지는 시간 */

  var frame = document.querySelector("#s-main .frame");
  if (!frame) return;

  /* 매장 자리 +금액이 얹히는 층 — 그림 위, 버튼 아래에서 클릭은 통과시킨다. */
  var layer = document.createElement("div");
  layer.className = "income-tick-layer";
  layer.setAttribute("aria-hidden", "true");
  var ambient = frame.querySelector(".ambient-layer");
  if (ambient && ambient.parentNode === frame) frame.insertBefore(layer, ambient.nextSibling);
  else frame.append(layer);

  var moneyFormat = new Intl.NumberFormat("ko-KR");
  var options = null;
  var lastTickAt = 0;
  var timer = 0;
  var paidAt = Object.create(null);
  var activeBusiness = null;
  var HEARTBEAT_MS = 500;    /* 2.5초 주기까지 정확히 정산할 수 있도록 0.5초 간격 감시 */

  function intervalMs() {
    var value = typeof ECONOMY !== "undefined" && ECONOMY ? Number(ECONOMY.salesIntervalMs) : NaN;
    return Number.isFinite(value) && value > 0 ? value : 5000;
  }

  function businessOf() {
    if (!options || typeof options.getBusiness !== "function") return null;
    var business = options.getBusiness();
    return business && typeof business === "object" ? business : null;
  }

  function notifyChange() {
    if (options && typeof options.onChange === "function") options.onChange();
  }

  function salesOf(business, store) {
    if (typeof storeSalesAmount !== "function") return 0;
    var amount = storeSalesAmount(business, store);
    return Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  }

  function floorPlate(level) {
    return frame.querySelector(".hs.floor" + level);
  }

  /* 층 매장에서 +금액이 떠오를 자리 — 간판 아래 매장 앞면(유리창) 위.
     간판을 그대로 덮으면 업종 이름이 가려서, 간판 높이의 1.3배만큼 내렸다. */
  var FLOOR_GAIN_TOP = {1: 62.9, 2: 52.9, 3: 43.1};

  function floorSpot(level) {
    var spot = spotOf(floorPlate(level), 1.3);   /* 간판 아래 매장 앞면 */
    if (spot) return spot;
    var top = FLOOR_GAIN_TOP[level];
    if (top !== undefined) return {left: 42.8, top: top};
    /* 그림에 층이 그려지지 않은 증축 층(4층 이상) — 옥상 간판 위에 띄운다.
       자리를 못 잡아도 수익은 아래 incomeTargets에서 그대로 넣는다(돈이 새지 않게). */
    return spotOf(document.getElementById("roofSign"), 0.55);
  }

  function spotOf(element, ratio) {
    if (!element) return null;
    var rect = element.getBoundingClientRect();
    var box = frame.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    if (!rect.width && !rect.height) return null;
    return {
      left: ((rect.left + rect.width / 2) - box.left) / box.width * 100,
      top: ((rect.top + rect.height * ratio) - box.top) / box.height * 100,
    };
  }

  /* 이번 회차에 돈을 버는 매장 — 점장이 배치된 층 매장과 부지 소형 건물.
     금액은 매출 관리·매장 내부와 같은 storeSalesAmount·lotIncomeAmount라서
     화면 어디서 보든 같은 숫자다. storeSalesAmount가 인테리어 세트 배율까지 넣는다. */
  function incomeTargets(business) {
    var list = [];
    if (!business) return list;

    var floors = Array.isArray(business.floors) ? business.floors : [];
    for (var i = 0; i < floors.length; i += 1) {
      var store = floors[i];
      if (!store || !store.shop || !store.manager) continue;
      var amount = salesOf(business, store);
      var spot = amount > 0 ? floorSpot(i + 1) : null;
      /* 자리(spot)를 못 찾아도 수익은 넣는다 — 증축 층이 정산에서 빠지면 안 된다. */
      if (amount > 0) list.push({key: "floor:" + i, intervalMs: shopSalesIntervalMs(store), amount: amount, spot: spot});
    }

    var lots = Array.isArray(business.lots) ? business.lots : [];
    for (var j = 0; j < lots.length; j += 1) {
      var lot = lots[j];
      var def = typeof lotBuildingDef === "function" ? lotBuildingDef(lot) : null;
      var lotAmount = 0;
      if (def) {
        lotAmount = typeof lotIncomeAmount === "function" ? lotIncomeAmount(business, lot) : 0;
      } else if (lot && lot.shop && lot.manager) {
        /* 예전 저장본에서 점장을 붙여 지은 부지 매장 */
        lotAmount = salesOf(business, lot);
      }
      var lotSpot = lotAmount > 0 ? spotOf(lotPlate(j), 0.95) : null;
      if (lotAmount > 0) list.push({key: "lot:" + j, intervalMs: def ? intervalMs() : shopSalesIntervalMs(lot), amount: Math.round(lotAmount), spot: lotSpot});
    }
    return list;
  }

  function lotPlate(index) {
    var plate = document.getElementById(index === 0 ? "leftLot" : "rightLot");
    /* 부지 표지판 위에는 lots.js가 그린 건물 버튼이 덮고 있다 — 그 건물 기준으로 자리를 잡다. */
    var built = frame.querySelector("button.lot-site[data-lot='" + index + "']");
    return built && !built.hidden ? built : plate;
  }

  function mainInFront() {
    if (document.hidden) return false;
    if (document.querySelector("dialog[open]")) return false;
    var screen = document.getElementById("s-main");
    return !!screen && screen.classList.contains("is-active");
  }

  /* 매장 자리에서 +5,000 이 떠오른다 — 같은 그림 위 좌표(%)라 화면 크기가 달라도 따라간다. */
  function showTick(spot, amount, times) {
    if (!spot || !mainInFront()) return;
    var el = document.createElement("span");
    el.className = "store-gain";
    el.textContent = "+" + moneyFormat.format(amount) + (times > 1 ? " ×" + times : "");
    el.style.left = spot.left.toFixed(2) + "%";
    el.style.top = spot.top.toFixed(2) + "%";
    layer.append(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, POPUP_MS);
  }

  /* 한 매장의 수익을 현금에 더한다. times는 몰아서 계산한 회차 수. */
  function applyTick(business, target, times) {
    if (business !== businessOf()) return;   /* 회차 사이에 게임 상태가 바뀌었으면 버린다 */
    var amount = target.amount * times;
    if (!(amount > 0)) return;
    business.cash += amount;
    business.revenue = (Number(business.revenue) || 0) + amount;
    /* ticking — 이 틱 때문에 합계 큰 +팝업을 또 띄우지 않게 hud.js에 알린다. */
    window.SGBIncome.ticking = true;
    try {
      notifyChange();
    } finally {
      window.SGBIncome.ticking = false;
    }
    showTick(target.spot, amount, times);
  }

  /* 업종마다 독립적인 2.5~10초 수익 주기. 같은 틱에서 중복 지급하지 않는다.
     기존 5초 단위 부지 정산은 그대로 유지한다. */
  function runCycle() {
    var business = businessOf();
    if (!business) return;
    if (activeBusiness !== business) {
      paidAt = Object.create(null);
      activeBusiness = business;
    }
    var now = Date.now();
    var targets = incomeTargets(business);
    var seen = Object.create(null);
    targets.forEach(function (target) {
      var key = target.key;
      var gap = Math.max(500, Number(target.intervalMs) || intervalMs());
      seen[key] = true;
      if (!Number.isFinite(paidAt[key])) {
        paidAt[key] = now;
        return;
      }
      var elapsed = now - paidAt[key];
      if (elapsed < gap) return;
      var due = Math.floor(elapsed / gap);
      /* 최대 2분치만 뒤늦게 지급해 화면을 오래 닫았을 때 돈이 폭증하지 않게. */
      var cap = Math.max(1, Math.floor(120000 / gap));
      var count = Math.min(due, cap);
      paidAt[key] = due > cap ? now : paidAt[key] + due * gap;
      applyTick(business, target, count);
    });
    Object.keys(paidAt).forEach(function (key) {
      if (!seen[key]) delete paidAt[key];
    });
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(heartbeat, HEARTBEAT_MS);
  }

  function heartbeat() {
    lastTickAt = Date.now();
    runCycle();
    schedule();
  }

  /* start — index.html이 메인 상태와 함께 부른다. */
  function start(opts) {
    options = opts || null;
    if (!lastTickAt) lastTickAt = Date.now();
    schedule();
  }

  /* [매출 받기] 수동 정산 후 모든 주기를 현재 시점부터 다시 센다. */
  function pullForward() {
    var now = Date.now();
    Object.keys(paidAt).forEach(function (key) { paidAt[key] = now; });
    lastTickAt = now;
    schedule();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    if (Date.now() - lastTickAt >= HEARTBEAT_MS) heartbeat();
  });

  window.SGBIncome = {
    start: start,
    pullForward: pullForward,
    tick: heartbeat,
    intervalMs: intervalMs,
    ticking: false,                       /* 지금 도는 중인가 — hud.js가 상단 +팝업을 건너뛰는 데 쓴다 */
    targets: function () { return incomeTargets(businessOf()); },
  };
})();
