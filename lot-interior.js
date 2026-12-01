/* =========================================================================
   부지 소형 건물 내부 — 부동산 패널이 아니라 매장 안을 보는 팝업
   -------------------------------------------------------------------------
   · 2026-12-01 현민 님 통화: "나머지 UI도 … 카페 같은 거, 상점도 좀 만들어야",
     이어서 "내부 화면도 같은 화풍으로".
   · 1F 편의점 등 층별 매장 내부(interior.js)와 같은 껍데기(.int-dialog)를 쓰고,
     무대 배경만 건물마다 다른 그림(assets/lot/int-{id}.webp)이다.
   · 소형 건물은 점장·알바가 없는 무인 매장이라 점장·직원 카드를 두지 않는다.
     대신 "무인 운영 중" 표시와 정산 수익(정산 +N원/회)만 보여 준다.
   · 안에서 손님 SD가 천천히 걸어 다니고, 배달 전문점은 라이더가 쉬는 모습과
     오토바이·배달통이 함께 있다.
   ========================================================================= */
(function () {
  "use strict";

  var INTERIOR = {
    foodtruck: "assets/lot/int-foodtruck.webp",
    icecream: "assets/lot/int-icecream.webp",
    cafe: "assets/lot/int-cafe.webp",
    photo: "assets/lot/int-photo.webp",
    locker: "assets/lot/int-locker.webp",
    delivery: "assets/lot/int-delivery.webp",
  };
  /* 안에서 걷는 손님 — 건물마다 두 명씩, 발 높이와 걸음 범위를 다르게 */
  var INSIDE = {
    foodtruck: [{key: "cust-02", x: 26, base: 92, h: 30, span: [16, 40]},
                {key: "cust-03", x: 62, base: 84, h: 26, span: [52, 74]}],
    icecream: [{key: "cust-06", x: 30, base: 92, h: 30, span: [18, 46]},
               {key: "cust-01", x: 66, base: 86, h: 27, span: [54, 78]}],
    cafe: [{key: "cust-03", x: 24, base: 94, h: 32, span: [14, 44]},
           {key: "cust-04", x: 70, base: 88, h: 28, span: [58, 82]}],
    photo: [{key: "cust-06", x: 32, base: 92, h: 31, span: [20, 48]},
            {key: "cust-02", x: 68, base: 86, h: 27, span: [56, 80]}],
    locker: [{key: "cust-05", x: 28, base: 92, h: 31, span: [16, 44]},
             {key: "cust-01", x: 64, base: 86, h: 27, span: [52, 78]}],
    delivery: [{key: "cust-05", x: 34, base: 93, h: 30, span: [22, 46]}],
  };
  var RIDER_POSE = {
    delivery: {key: "a", pose: "carry", x: 62, base: 88, h: 30},
  };

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var node = function (tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  function won(amount) {
    if (typeof formatWon === "function") return formatWon(amount);
    return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  function createLotInterior(config) {
    var getBusiness = config.getBusiness;
    var buildingName = config.getBuildingName || function () { return "내 건물"; };
    var openEstate = config.openEstate || function () {};

    var dialog = node("dialog", "int-dialog lot-int");
    dialog.setAttribute("aria-label", "부지 소형 건물 내부");
    var panel = node("div", "int-panel");
    var head = node("header", "int-head");
    var heading = node("div", "int-heading");
    var lvBadge = node("span", "int-lv", "부지");
    var titleBox = node("div", "int-title-box");
    var titleText = node("h2", "", "부지 · 소형 건물");
    var subText = node("small", "", "");
    titleBox.append(titleText, subText);
    heading.append(lvBadge, titleBox);
    var closeForm = document.createElement("form");
    closeForm.method = "dialog";
    var closeButton = node("button", "int-close", "닫기");
    closeButton.type = "submit";
    closeForm.append(closeButton);
    head.append(heading, closeForm);

    var body = node("div", "int-body");
    panel.append(head, body);
    dialog.append(panel);
    document.body.append(dialog);

    var lotIndex = 0;
    var stageEl = null;
    var raf = 0;
    var last = 0;
    var actors = [];

    dialog.addEventListener("close", function () {
      stopLoop();
      actors = [];
      stageEl = null;
    });

    function stopLoop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }
    function startLoop() {
      stopLoop();
      raf = window.requestAnimationFrame(tick);
    }

    function lotOf(business) {
      return business && Array.isArray(business.lots) ? business.lots[lotIndex] || null : null;
    }
    function defOf(lot) {
      return (typeof lotBuildingDef === "function") ? lotBuildingDef(lot) : null;
    }
    function has(index) {
      var business = getBusiness();
      var lot = business && business.lots ? business.lots[index] : null;
      return Boolean(defOf(lot));
    }

    function open(index) {
      var business = getBusiness();
      if (!business) return;
      lotIndex = Number(index) || 0;
      build();
      if (!dialog.open) dialog.showModal();
    }

    function build() {
      var business = getBusiness();
      var lot = lotOf(business);
      var def = defOf(lot);
      body.replaceChildren();
      actors = [];
      stageEl = null;
      if (!def) {
        titleText.textContent = "부지 · 빈 땅";
        subText.textContent = buildingName() + " 옆 부지";
        body.append(node("p", "int-status", "이 부지에는 아직 건물이 없습니다."));
        return;
      }
      var side = lotIndex === 0 ? "왼쪽" : "오른쪽";
      var income = (typeof lotIncomeAmount === "function") ? lotIncomeAmount(business, lot) : def.income;
      titleText.textContent = side + " 부지 · " + def.name;
      subText.textContent = "무인 운영 중 · 정산 +" + won(income) + "/회";
      dialog.setAttribute("aria-label", side + " 부지 " + def.name + " 내부");

      /* 무인 운영 줄 */
      var row = node("div", "int-pop lot-int-pop");
      var chip = node("span", "lot-chip", "무인 운영 중");
      var pay = node("span", "lot-pay");
      pay.append(node("b", "", "정산 +" + won(income)),
        node("i", "", " / 회 · " + (typeof salesIntervalText === "function" ? salesIntervalText() : "5초") + "마다"));
      var note = node("span", "lot-auto", "점장·직원 없이 스스로 돌아갑니다");
      row.append(chip, pay, note);
      body.append(row);

      /* 무대 */
      var stage = node("div", "int-stage lot-int-stage");
      stage.style.backgroundImage = "url('" + (INTERIOR[def.id] || INTERIOR.cafe) + "')";
      var figures = node("div", "int-figures");
      stage.append(figures);
      var ribbon = node("div", "lot-int-ribbon");
      ribbon.append(node("b", "", "무인 운영"), node("i", "", "직원 없이 24시간"));
      stage.append(ribbon);
      body.append(stage);
      stageEl = stage;

      (INSIDE[def.id] || []).forEach(function (spot, i) {
        makeActor(figures, spot.key + "-sheet", spot.x, spot.base, spot.h, spot.span, i);
      });
      var pose = RIDER_POSE[def.id];
      if (pose) {
        var el = node("div", "lot-int-actor is-still");
        var frameBox = node("div", "lot-int-frame");
        var art = node("div", "lot-int-strip");
        art.style.backgroundImage = "url('assets/sd/lot/rider-" + pose.key + "-" + pose.pose + ".webp')";
        art.style.width = "100%";
        frameBox.append(art);
        el.append(frameBox);
        el.style.left = pose.x + "%";
        el.style.bottom = (100 - pose.base) + "%";
        el.style.height = pose.h + "%";
        figures.append(el);
      }

      /* 아래 카드 — 건물 설명과 부동산으로 가는 길 */
      var cards = node("div", "int-cards lot-int-cards");
      var info = node("div", "lot-int-info");
      info.append(node("b", "", def.trait || ""));
      info.append(node("small", "", "건설비 " + won(def.cost) + " · 부지 1칸에 한 채 · 층을 더 올릴 수 없습니다"));
      cards.append(info);
      var actions = node("div", "lot-int-actions");
      var estate = node("button", "beta-action lot-int-estate", "부동산 관리 · 교체·철거");
      estate.type = "button";
      estate.addEventListener("click", function () {
        dialog.close();
        openEstate(lotIndex);
      });
      actions.append(estate);
      cards.append(actions);
      body.append(cards);

      startLoop();
    }

    function makeActor(host, sheet, x, base, h, span, seed) {
      var el = node("div", "lot-int-actor");
      var frameBox = node("div", "lot-int-frame");
      var art = node("div", "lot-int-strip");
      art.style.backgroundImage = "url('assets/sd/lot/" + sheet + ".webp')";
      frameBox.append(art);
      el.append(frameBox);
      el.style.height = h + "%";
      el.style.left = x + "%";
      el.style.bottom = (100 - base) + "%";
      host.append(el);
      var actor = {
        el: el, art: art, x: x, base: base, dir: seed % 2 ? -1 : 1,
        span: span, speed: 1.6 + (seed % 3) * 0.5, t: 0,
      };
      if (reduce.matches) el.classList.remove("walking");
      else el.classList.add("walking");
      actors.push(actor);
    }

    function tick(now) {
      raf = window.requestAnimationFrame(tick);
      if (!last) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden || reduce.matches) return;
      actors.forEach(function (a) {
        a.x += a.speed * dt * a.dir;
        if (a.x > a.span[1]) { a.x = a.span[1]; a.dir = -1; }
        if (a.x < a.span[0]) { a.x = a.span[0]; a.dir = 1; }
        a.el.style.left = a.x + "%";
        a.el.classList.toggle("flip", a.dir < 0);
      });
    }

    return {open: open, close: function () { if (dialog.open) dialog.close(); }, has: has,
            isOpen: function () { return dialog.open; }};
  }

  window.createLotInterior = createLotInterior;
})();
