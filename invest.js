/* =========================================================
   은행 — 투자(막걸리 주식) 2026-12-16 현민 님
     · 통화 "은행 칸 제일 밑에 주식 살 수 있게" / "주식 살 수 있게 좀" / "계속 움직이게 해줘"
       → 은행 패널 맨 아래에 5종목 투자 칸을 두고, 시세가 게임 시간에 따라 계속 움직이게 한다.
     · 종목은 스토리 문서 그대로 — 위 · 촉 · 오 · 군웅 막걸리, 그리고 남화 그룹.
       (2026-12-16 지시: "남화 막걸리가 그냥 남화 그룹으로 해줘. 남화 기업."
        → 화면·기록 어디에도 '남화 막걸리'라는 표기를 쓰지 않는다. 저장 키만 namhwa.)
     · 시세는 저장하지 않고 **게임 시계(business.dues.playedMs)의 함수**로 계산한다.
       같은 시각이면 어느 기기·새로고침에서도 같은 값이 나오고, 시계가 흐르면 저절로 움직인다.
       (하루 = 1시간은 세금·월급·은행 이자와 같은 시계 — BANK.dayMs와 같은 값)
     · 완전 난수가 아니라 완만한 드리프트(종목별 추세) + 여러 겹의 물결(30분·6분·40초 주기)이다.
     · 저장 구조 — business.bank.invest = {
         holdings: {wi|chok|o|gon|namhwa: {shares, cost}},   보유 주수 · 매입 원가 합계
         realized,                                          실현 손익
         trades: [{at, id, side, shares, price}]            최근 체결 기록(8건)
       }
       예전 저장본에는 invest 칸이 없다 — 없으면 빈 보유로 새로 만들므로 그대로 열린다.
     · 화면은 management.js의 renderBank가 mount()로 붙이고, 1초 시계가 paint()로 가격만 갈아 끼운다.
   ========================================================= */
(function () {
  "use strict";

  var DAY_MS = 60 * 60 * 1000;      /* 게임 하루 = 1시간 (BANK.dayMs와 같은 값) */
  var TOTAL_SHARES = 100000;        /* 종목당 총발행주식수 — 지분율 = 보유/10만 */
  var KEEP_TRADES = 8;

  /* 종목 5개 — base는 시초가(원). drift는 게임 하루당 추세, vol은 물결의 크기. */
  var STOCKS = [
    {id: "wi",     name: "위 막걸리",   tag: "대형 · 안정",     base: 9600,  drift: 0.0035, vol: 0.030, seed: 11},
    {id: "chok",   name: "촉 막걸리",   tag: "중형 · 성장",     base: 6400,  drift: 0.0030, vol: 0.042, seed: 23},
    {id: "o",      name: "오 막걸리",   tag: "중소형 · 순환",   base: 4200,  drift: 0.0015, vol: 0.052, seed: 37},
    {id: "gon",    name: "군웅 막걸리", tag: "소형 · 변동 큼",  base: 2300,  drift: 0.0020, vol: 0.090, seed: 41},
    {id: "namhwa", name: "남화 그룹",   tag: "우량 · 완만 상승", base: 13000, drift: 0.0090, vol: 0.032, seed: 53}
  ];

  /* 스토리 목표는 반전 이전에 노출하지 않는다 — 지분율만 중립적으로 보여 주고,
     '남화 50%' 문구는 이 스위치를 켤 때만 나온다(노션 시나리오의 최종 목표 연동 자리). */
  var GOAL = {id: "namhwa", stake: 0.5, visible: false};

  /* ── 값 다듬기 ─────────────────────────────────────────── */
  function won(amount) {
    var value = Math.round(Number(amount) || 0);
    return new Intl.NumberFormat("ko-KR").format(value) + "원";
  }
  function wonShort(amount) {
    var value = Math.max(0, Math.round(Number(amount) || 0));
    if (value >= 100000000) return Number((value / 100000000).toFixed(2)) + "억원";
    if (value >= 10000) return new Intl.NumberFormat("ko-KR").format(Math.floor(value / 10000)) + "만원";
    return won(value);
  }
  function signed(text, value) { return (value > 0 ? "+" : "") + text; }
  function percent(value, digits) {
    var n = Number(value) || 0;
    return (n > 0 ? "+" : "") + n.toFixed(digits === undefined ? 2 : digits) + "%";
  }

  /* ── 게임 시계 ─────────────────────────────────────────── */
  function clockOf(business) {
    var dues = business && business.dues;
    var played = dues ? Number(dues.playedMs) : 0;
    return Number.isFinite(played) && played > 0 ? played : 0;
  }

  /* ── 시세 — 시계의 함수(난수표를 쓰지 않아 새로고침해도 같은 값) ── */
  function hash(n, seed) {
    var s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }
  function wave(x, seed) {
    var i = Math.floor(x);
    var f = x - i;
    var a = hash(i, seed);
    var b = hash(i + 1, seed);
    var t = f * f * (3 - 2 * f);          /* 부드럽게 잇는다 */
    return a + (b - a) * t;               /* 0 ~ 1 */
  }
  function priceOf(stock, clock) {
    var day = Math.max(0, Number(clock) || 0) / DAY_MS;
    var drift = stock.drift * day;
    var wobble =
      (wave(day * 2, stock.seed + 1) - 0.5) * 1.10 +    /* 30분 주기 — 큰 흐름 */
      (wave(day * 10, stock.seed + 2) - 0.5) * 0.70 +   /* 6분 주기 */
      (wave(day * 90, stock.seed + 3) - 0.5) * 0.35;    /* 40초 주기 — 잔물결 */
    var ratio = Math.exp(drift + stock.vol * wobble);
    if (ratio > 4) ratio = 4;
    if (ratio < 0.3) ratio = 0.3;
    return Math.max(10, Math.round(stock.base * ratio / 10) * 10);
  }
  function stockOf(id) {
    for (var i = 0; i < STOCKS.length; i += 1) if (STOCKS[i].id === id) return STOCKS[i];
    return null;
  }

  /* ── 저장 구조 ─────────────────────────────────────────── */
  function record(business) {
    if (!business || typeof business !== "object") return null;
    var bank = business.bank;
    if (!bank || typeof bank !== "object" || Array.isArray(bank)) bank = business.bank = {};
    var inv = bank.invest;
    if (!inv || typeof inv !== "object" || Array.isArray(inv)) inv = bank.invest = {};
    if (!inv.holdings || typeof inv.holdings !== "object" || Array.isArray(inv.holdings)) inv.holdings = {};
    for (var i = 0; i < STOCKS.length; i += 1) {
      var stock = STOCKS[i];
      var held = inv.holdings[stock.id];
      if (!held || typeof held !== "object" || Array.isArray(held)) held = inv.holdings[stock.id] = {shares: 0, cost: 0};
      var shares = Math.floor(Number(held.shares) || 0);
      if (!Number.isFinite(shares) || shares < 0) shares = 0;
      if (shares > TOTAL_SHARES) shares = TOTAL_SHARES;
      var cost = Math.round(Number(held.cost) || 0);
      if (!Number.isFinite(cost) || cost < 0) cost = 0;
      held.shares = shares;
      held.cost = shares > 0 ? (cost > 0 ? cost : shares * stock.base) : 0;
    }
    if (!Number.isFinite(Number(inv.realized))) inv.realized = 0;
    if (!Array.isArray(inv.trades)) inv.trades = [];
    return inv;
  }

  function holdingOf(inv, id) {
    return inv.holdings[id] || {shares: 0, cost: 0};
  }
  function averageOf(held) {
    return held.shares > 0 ? held.cost / held.shares : 0;
  }

  /* ── 매수 · 매도 (수수료 없음) ─────────────────────────── */
  function buy(business, id, qty) {
    var stock = stockOf(id);
    if (!stock) return {ok: false, reason: "stock"};
    var inv = record(business);
    if (!inv) return {ok: false, reason: "none"};
    var count = Math.floor(Number(qty) || 0);
    if (!(count > 0)) return {ok: false, reason: "amount"};
    var price = priceOf(stock, clockOf(business));
    var held = inv.holdings[id];
    var cash = Math.max(0, Math.round(Number(business.cash) || 0));
    var cost = price * count;
    var left = TOTAL_SHARES - held.shares;
    if (count > left) return {ok: false, reason: "limit", left: Math.max(0, left)};
    if (cost > cash) return {ok: false, reason: "cash", cash: cash, need: cost};
    business.cash = cash - cost;
    held.shares += count;
    held.cost += cost;
    pushTrade(inv, {at: Date.now(), id: id, side: "buy", shares: count, price: price});
    return {
      ok: true, id: id, name: stock.name, shares: count, price: price, amount: cost,
      holding: held.shares, balance: business.cash
    };
  }

  function sell(business, id, qty) {
    var stock = stockOf(id);
    if (!stock) return {ok: false, reason: "stock"};
    var inv = record(business);
    if (!inv) return {ok: false, reason: "none"};
    var held = inv.holdings[id];
    if (held.shares <= 0) return {ok: false, reason: "empty"};
    var count = qty === "all" ? held.shares : Math.floor(Number(qty) || 0);
    if (!(count > 0)) return {ok: false, reason: "amount"};
    if (count > held.shares) return {ok: false, reason: "hold", shares: held.shares};
    var price = priceOf(stock, clockOf(business));
    var average = averageOf(held);
    var amount = price * count;
    var basis = Math.round(average * count) || 0;
    business.cash = Math.max(0, Math.round(Number(business.cash) || 0)) + amount;
    held.cost = Math.max(0, held.cost - basis);
    held.shares -= count;
    if (held.shares <= 0) { held.shares = 0; held.cost = 0; }
    inv.realized = Math.round((Number(inv.realized) || 0) + (amount - basis));
    pushTrade(inv, {at: Date.now(), id: id, side: "sell", shares: count, price: price});
    return {
      ok: true, id: id, name: stock.name, shares: count, price: price, amount: amount,
      profit: amount - basis, holding: held.shares, balance: business.cash
    };
  }

  function pushTrade(inv, trade) {
    inv.trades.push(trade);
    if (inv.trades.length > KEEP_TRADES) inv.trades = inv.trades.slice(-KEEP_TRADES);
  }

  /* ── 한 벌의 숫자 (화면·점검 공용) ─────────────────────── */
  function state(business) {
    var inv = record(business);
    if (!inv) return null;
    var clock = clockOf(business);
    var rows = [];
    var value = 0, cost = 0, held = 0;
    for (var i = 0; i < STOCKS.length; i += 1) {
      var stock = STOCKS[i];
      var price = priceOf(stock, clock);
      var mine = holdingOf(inv, stock.id);
      var worth = price * mine.shares;
      value += worth;
      cost += mine.cost;
      if (mine.shares > 0) held += 1;
      rows.push({
        id: stock.id,
        name: stock.name,
        tag: stock.tag,
        base: stock.base,
        price: price,
        change: stock.base > 0 ? (price / stock.base - 1) * 100 : 0,
        shares: mine.shares,
        average: Math.round(averageOf(mine)),
        value: worth,
        profit: worth - mine.cost,
        rate: mine.cost > 0 ? (worth / mine.cost - 1) * 100 : 0,
        stake: mine.shares / TOTAL_SHARES * 100,
        total: TOTAL_SHARES
      });
    }
    var namhwa = rows[rows.length - 1];
    return {
      clock: clock,
      day: clock / DAY_MS,
      cash: Math.max(0, Math.round(Number(business.cash) || 0)),
      rows: rows,
      value: value,
      cost: cost,
      profit: value - cost,
      rate: cost > 0 ? (value / cost - 1) * 100 : 0,
      held: held,
      realized: Math.round(Number(inv.realized) || 0),
      namhwa: namhwa,
      goal: {visible: GOAL.visible, stake: GOAL.stake * 100, reached: namhwa.stake >= GOAL.stake * 100},
      trades: inv.trades.slice(-KEEP_TRADES)
    };
  }

  function reasonText(result) {
    switch (result && result.reason) {
      case "cash": return "현금이 모자랍니다 · 보유 현금 " + won(result.cash) + " · 필요 " + won(result.need);
      case "amount": return "수량을 적어 주세요";
      case "hold": return "보유한 주수보다 많이 팔 수 없습니다 · 보유 " + result.shares + "주";
      case "empty": return "보유한 주식이 없습니다";
      case "limit": return "남은 발행 주식이 모자랍니다 · " + result.left + "주까지";
      case "none": return "게임을 시작하면 투자할 수 있습니다";
      default: return "지금은 할 수 없습니다";
    }
  }

  /* ── 화면 ─────────────────────────────────────────────── */
  var selectedId = STOCKS[0].id;
  var qtyById = Object.create(null);
  var lastPrice = Object.create(null);
  var lastDir = Object.create(null);

  function el(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
  }

  function setQuote(element, price, dir) {
    element.textContent = won(price);
    element.classList.toggle("is-up", dir > 0);
    element.classList.toggle("is-down", dir < 0);
  }

  function changeClass(element, value) {
    element.classList.toggle("is-up", value > 0);
    element.classList.toggle("is-down", value < 0);
  }

  function mount(host, ctx) {
    var business = ctx.getBusiness();
    var model = state(business);
    if (!model) {
      host.append(el("p", "bank-card bank-note", "게임을 시작하면 투자할 수 있습니다."));
      return;
    }
    if (!stockOf(selectedId)) selectedId = STOCKS[0].id;

    var card = el("section", "bank-card bank-card--invest");

    /* 제목 */
    var head = el("header", "bank-card-head");
    head.append(el("b", "bank-card-title", "투자"));
    head.append(el("span", "bank-card-rate", "막걸리 주식 5종 · 실시간"));
    card.append(head);

    /* 요약 세 칸 — 투자 평가금 · 평가손익 · 남화 그룹 지분(중립 표기) */
    var summary = el("div", "bank-meta inv-sum");
    function tile(label, key) {
      var item = el("span", "bank-meta-item", label);
      var value = el("b", "", "bank-meta-value");
      value.setAttribute("data-inv", key);
      item.append(value);
      return item;
    }
    summary.append(tile("투자 평가금", "total"), tile("평가손익", "pnl"), tile("남화 그룹 지분", "namhwa"));
    card.append(summary);

    /* 목표 줄 — 스토리 플래그를 켤 때만 나온다(지금은 지분율만 중립적으로) */
    var goalRow = el("div", "inv-goal");
    goalRow.hidden = !model.goal.visible;
    if (model.goal.visible) {
      var goalText = el("span", "inv-goal-text", "남화 그룹 지분 " + model.goal.stake + "% — 최종 목표");
      var goalBar = el("i", "inv-goal-bar");
      var goalFill = el("u");
      goalFill.style.width = Math.min(100, model.namhwa.stake / model.goal.stake * 100).toFixed(1) + "%";
      goalBar.append(goalFill);
      goalRow.append(goalText, goalBar);
    }
    card.append(goalRow);

    /* 종목 목록 — 누르면 아래 거래 칸이 그 종목으로 바뀐다 */
    var list = el("div", "inv-list");
    var rows = Object.create(null);
    model.rows.forEach(function (row) {
      var item = el("button", "inv-row press");
      item.type = "button";
      item.setAttribute("aria-pressed", String(row.id === selectedId));
      item.setAttribute("aria-label", row.name + " 선택");
      if (row.id === selectedId) item.classList.add("is-on");

      var nameBox = el("span", "inv-name");
      nameBox.append(el("b", "", row.name), el("small", "", row.tag));
      var quoteBox = el("span", "inv-quote");
      var price = el("b", "", won(row.price));
      price.setAttribute("data-inv", "price:" + row.id);
      var change = el("em", "", percent(row.change));
      change.setAttribute("data-inv", "chg:" + row.id);
      changeClass(change, row.change);
      quoteBox.append(price, change);
      var hold = el("span", "inv-hold");
      hold.setAttribute("data-inv", "hold:" + row.id);
      hold.textContent = row.shares > 0 ? row.shares.toLocaleString("ko-KR") + "주 · " + row.stake.toFixed(2) + "%" : "—";
      item.append(nameBox, quoteBox, hold);
      item.addEventListener("click", function () {
        selectedId = row.id;
        Object.keys(rows).forEach(function (key) {
          rows[key].classList.toggle("is-on", key === row.id);
          rows[key].setAttribute("aria-pressed", String(key === row.id));
        });
        buildDetail();
      });
      rows[row.id] = item;
      list.append(item);
    });
    card.append(list);

    /* 선택 종목 상세 + 거래 */
    var detail = el("div", "inv-detail");
    card.append(detail);
    buildDetail();

    function buildDetail() {
      detail.replaceChildren();
      var current = state(ctx.getBusiness());
      var row = null;
      current.rows.forEach(function (item) { if (item.id === selectedId) row = item; });
      if (!row) row = current.rows[0];
      var mine = row;

      var grid = el("div", "bank-meta inv-tiles");
      function cell(label, key) {
        var item = el("span", "bank-meta-item", label);
        var value = el("b", "", "bank-meta-value");
        value.setAttribute("data-inv", key);
        item.append(value);
        return item;
      }
      grid.append(
        cell("보유 주수", "d-shares"), cell("평단가", "d-avg"), cell("평가금", "d-value"),
        cell("평가손익", "d-pnl"), cell("수익률", "d-rate"), cell("지분율", "d-stake")
      );
      detail.append(grid);

      var line = el("div", "bank-line inv-line");
      var field = el("label", "bank-field");
      field.append(el("span", "bank-field-label", "수량(주)"));
      var input = el("input", "bank-input");
      input.type = "number";
      input.setAttribute("inputmode", "numeric");
      input.min = "0";
      input.step = "10";
      input.value = String(Math.max(0, Math.floor(Number(qtyById[row.id]) || 0)));
      input.setAttribute("aria-label", "수량(주)");
      input.addEventListener("input", function () {
        qtyById[row.id] = Math.max(0, Math.floor(Number(input.value) || 0));
      });
      field.append(input);

      var buttons = el("div", "inv-buttons");
      var buyButton = el("button", "beta-action inv-buy", "매수");
      buyButton.type = "button";
      buyButton.addEventListener("click", function () {
        var result = buy(ctx.getBusiness(), row.id, qtyById[row.id]);
        ctx.say(result.ok
          ? row.name + " " + result.shares.toLocaleString("ko-KR") + "주 매수 · " + won(result.amount)
            + " · 보유 " + result.holding.toLocaleString("ko-KR") + "주 · 현금 " + won(result.balance)
          : reasonText(result));
        ctx.refresh();
      });
      var sellButton = el("button", "beta-action inv-sell", "매도");
      sellButton.type = "button";
      sellButton.disabled = row.shares <= 0;
      sellButton.addEventListener("click", function () {
        var result = sell(ctx.getBusiness(), row.id, qtyById[row.id]);
        ctx.say(result.ok
          ? row.name + " " + result.shares.toLocaleString("ko-KR") + "주 매도 · " + won(result.amount)
            + " · 실현 " + signed(won(result.profit), result.profit) + " · 현금 " + won(result.balance)
          : reasonText(result));
        ctx.refresh();
      });
      buttons.append(buyButton, sellButton);
      line.append(field, buttons);
      detail.append(line);

      var chips = el("div", "bank-chips inv-chips");
      function chip(label, apply, disabled) {
        var element = el("button", "bank-chip", label);
        element.type = "button";
        element.disabled = Boolean(disabled);
        element.addEventListener("click", function () {
          var value = apply();
          qtyById[row.id] = Math.max(0, Math.floor(value));
          input.value = String(qtyById[row.id]);
        });
        return element;
      }
      var price = row.price;
      chips.append(
        chip("현금 10%", function () {
          return Math.floor(current.cash * 0.1 / price);
        }, current.cash < price),
        chip("현금 최대", function () {
          return Math.floor(Math.max(0, ctx.getBusiness().cash) / price);
        }, current.cash < price),
        chip("보유 10%", function () {
          return Math.floor(row.shares * 0.1);
        }, row.shares < 10),
        chip("보유 전량", function () {
          return row.shares;
        }, row.shares <= 0)
      );
      detail.append(chips);
      detail.append(el("p", "bank-note",
        "시초가 " + won(row.base) + " · 총발행 " + TOTAL_SHARES.toLocaleString("ko-KR") + "주 · 체결은 지금 시세, 수수료 없음"));

      paintDetail(row);
    }

    /* 상세 칸의 숫자를 지금 시세로 다시 쓴다(입력·초점은 건드리지 않는다). */
    function paintDetail(row) {
      var put = function (key, text, value) {
        var element = detail.querySelector('[data-inv="' + key + '"]');
        if (!element) return;
        element.textContent = text;
        if (value !== undefined) changeClass(element, value);
      };
      put("d-shares", row.shares.toLocaleString("ko-KR") + "주");
      put("d-avg", row.shares > 0 ? won(row.average) : "—");
      put("d-value", won(row.value));
      put("d-pnl", row.shares > 0 ? signed(won(row.profit), row.profit) : "—", row.profit);
      put("d-rate", row.shares > 0 ? percent(row.rate) : "—", row.rate);
      put("d-stake", row.stake > 0 ? row.stake.toFixed(2) + "%" : "—");
    }

    card.append(el("p", "bank-note",
      "게임 시간이 흐르면 시세가 계속 움직입니다(하루 = 1시간, 세금·이자와 같은 시계). 매도 대금은 바로 현금이 됩니다."));

    host.append(card);
    paint(host, business);
  }

  /* 1초 시계가 부른다 — 가격·등락·보유 줄·요약만 제자리에서 갈아 끼운다. */
  function paint(host, business) {
    var model = state(business);
    if (!model) return;
    model.rows.forEach(function (row) {
      var previous = lastPrice[row.id];
      var dir = previous === undefined ? 0 : (row.price > previous ? 1 : row.price < previous ? -1 : lastDir[row.id] || 0);
      lastPrice[row.id] = row.price;
      lastDir[row.id] = dir;
      var price = host.querySelector('[data-inv="price:' + row.id + '"]');
      if (price) setQuote(price, row.price, dir);
      var change = host.querySelector('[data-inv="chg:' + row.id + '"]');
      if (change) { change.textContent = percent(row.change); changeClass(change, row.change); }
      var hold = host.querySelector('[data-inv="hold:' + row.id + '"]');
      if (hold) hold.textContent = row.shares > 0 ? row.shares.toLocaleString("ko-KR") + "주 · " + row.stake.toFixed(2) + "%" : "—";
    });
    var put = function (key, text, value) {
      var element = host.querySelector('[data-inv="' + key + '"]');
      if (!element) return;
      element.textContent = text;
      if (value !== undefined) changeClass(element, value);
    };
    put("total", wonShort(model.value));
    put("pnl", model.cost > 0 ? signed(wonShort(model.profit), model.profit) : "—", model.profit);
    put("namhwa", model.namhwa.stake.toFixed(2) + "%");
    var detail = host.querySelector(".inv-detail");
    if (detail) {
      var row = null;
      model.rows.forEach(function (item) { if (item.id === selectedId) row = item; });
      if (row) {
        var put2 = function (key, text, value) {
          var element = detail.querySelector('[data-inv="' + key + '"]');
          if (!element) return;
          element.textContent = text;
          if (value !== undefined) changeClass(element, value);
        };
        put2("d-shares", row.shares.toLocaleString("ko-KR") + "주");
        put2("d-avg", row.shares > 0 ? won(row.average) : "—");
        put2("d-value", won(row.value));
        put2("d-pnl", row.shares > 0 ? signed(won(row.profit), row.profit) : "—", row.profit);
        put2("d-rate", row.shares > 0 ? percent(row.rate) : "—", row.rate);
        put2("d-stake", row.stake > 0 ? row.stake.toFixed(2) + "%" : "—");
      }
    }
    var goal = host.querySelector(".inv-goal");
    if (goal && !goal.hidden && model.goal.visible) {
      var fill = goal.querySelector(".inv-goal-bar u");
      if (fill) fill.style.width = Math.min(100, model.namhwa.stake / model.goal.stake * 100).toFixed(1) + "%";
    }
  }

  window.SGBInvest = {
    STOCKS: STOCKS,
    TOTAL_SHARES: TOTAL_SHARES,
    price: function (id, business) {
      var stock = stockOf(id);
      return stock ? priceOf(stock, clockOf(business)) : 0;
    },
    state: state,
    buy: buy,
    sell: sell,
    mount: mount,
    paint: paint,
    select: function (id) { if (stockOf(id)) selectedId = id; },
    reasonText: reasonText,
    setGoalVisible: function (visible) { GOAL.visible = Boolean(visible); }
  };
})();
