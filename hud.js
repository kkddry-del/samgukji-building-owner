/* =========================================================================
   메인 상단 보유 현금 HUD — 살아 있는 금액 + 정산 수익 팝업
   -------------------------------------------------------------------------
   · 그림에 박힌 3,420,000,000 위를 같은 그림에서 뽑은 판으로 덮고
     business.cash 를 그린다. 현금이 늘면 카운트업 + "+750,000" 팝업.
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
  var lastCash = null;       // 마지막으로 확인한 실제 현금
  var shownCash = null;      // 화면에 그려진 값(카운트업 중간값)
  var targetCash = null;
  var rafId = 0;
  var pendingGain = 0;

  function paint(value) {
    var rounded = Math.max(0, Math.round(value));
    num.textContent = moneyFormat.format(rounded);
    box.setAttribute("aria-label", "보유 현금 " + moneyFormat.format(rounded) + "원");
  }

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
    gainEl.textContent = "+" + moneyFormat.format(Math.round(amount));
    gainEl.classList.remove("show");
    void gainEl.offsetWidth;
    gainEl.classList.add("show");
    num.classList.remove("bump");
    void num.offsetWidth;
    num.classList.add("bump");
    window.setTimeout(function () { gainEl.classList.remove("show"); }, 1950);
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
    if (diff > 0) gain(diff);
  }

  document.addEventListener("close", function (event) {
    var target = event.target;
    if (!target || target.tagName !== "DIALOG") return;
    window.setTimeout(flush, 90);
  }, true);

  /* 모달 없이 화면만 바뀌는 경우(메인 진입)에도 보류분을 흘려보낸다 */
  window.setInterval(flush, 1200);

  window.SGBHud = {render: render, gain: gain, flush: flush, value: function () { return lastCash; }};
})();
