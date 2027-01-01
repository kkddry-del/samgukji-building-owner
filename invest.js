/* =========================================================
   은행 — 투자(주식) 2026-12-16 현민 님
     · 통화 "은행 칸 제일 밑에 주식 살 수 있게" / "주식 살 수 있게 좀" / "계속 움직이게 해줘"
       → 은행 패널 맨 아래에 5종목 투자 칸을 두고, 시세가 게임 시간에 따라 계속 움직이게 한다.
     · 종목명은 위 · 촉 · 오 · 군웅 · 남화 막걸리로 표시하고 기존 저장 키를 유지한다.
     · 시세는 저장하지 않고 **게임 시계(business.dues.playedMs)의 함수**로 계산한다.
       같은 시각이면 어느 기기·새로고침에서도 같은 값이 나오고, 시계가 흐르면 저절로 움직인다.
       (하루 = 1시간은 세금·월급·은행 이자와 같은 시계 — BANK.dayMs와 같은 값)
     · 완전 난수가 아니라 완만한 드리프트(종목별 추세) + 여러 겹의 물결(30분·6분·40초 주기)이다.
     · 저장 구조 — business.bank.invest = {
         holdings: {wi|chok|o|gon|namhwa: {shares, cost}},   보유 주수 · 매입 원가 합계
         boughtShares,                                      매수한 주식 누적 주수(매도해도 줄지 않는다 — 7장 5화 '주식 10주 구입')
         realized,                                          실현 손익
         trades: [{at, id, side, shares, price}]            최근 체결 기록(8건)
       }
       예전 저장본에는 invest 칸이 없다 — 없으면 빈 보유로 새로 만들므로 그대로 열린다.
     · 화면은 management.js의 renderBank가 mount()로 붙이고, 1초 시계가 paint()로 가격만 갈아 끼운다.
     · 2026-12-17 현민 님 "아래쪽에 그래프 좀 만들어 줄 수 있을까? 주식 그래프처럼"
       → 종목 줄 아래에 고른 종목의 최근 3분(1초 틱 180개) 시세 선 그래프(캔버스)를 붙인다.
         오르면 붉게, 내리면 푸르게(종목 줄과 같은 색). 종목 줄을 누르면 그래프도 그 종목으로 바뀐다.
         이력은 세이브에 넣지 않고 메모리에만 쌓으며, 로드·재오픈 때는 시세가 시계의 함수라는
         점을 이용해 최근 180틱을 역산해 채운다(저장 용량 증가 없음).
     · 2026-12-17 현민 님 "주식 그래프처럼 은행 주식 그래프 봉차트(캔들)로 변경"
       → 선 그래프를 10초 봉 30개(최근 5분) 캔들차트로 바꾼다.
         봉마다 시가·고가·저가·종가를 1초 틱에서 뽑고, 한국 주식 관례대로
         양봉은 빨강(#ef5350), 음봉은 파랑(#42a5f5), 보합은 회색으로 그린다.
         봉은 메모리에 쌓지 않고 그릴 때마다 게임 시계로 다시 계산한다 — 새로고침해도
         지난 봉이 곧바로 차고(저장 용량 증가 없음), 1초마다 마지막 봉이 움직이며
         10초가 지나면 새 봉이 하나씩 붙는다.
         봉 개수는 390px(그래프 폭 280px)와 360px(250px)에서 5초 봉 36개와 10초 봉 30개를
         견줘 보고 30개로 정했다 — 36개는 몸통과 몸통 사이가 붙어 막대처럼 보였다.
   ========================================================= */
(function () {
  "use strict";

  var DAY_MS = 60 * 60 * 1000;      /* 게임 하루 = 1시간 (BANK.dayMs와 같은 값) */
  var TOTAL_SHARES = 100000;        /* 종목당 총발행주식수 — 지분율 = 보유/10만 */
  var KEEP_TRADES = 8;

  /* 종목 5개 — base는 시초가(원). drift는 게임 하루당 추세, vol은 물결의 크기. */
  var STOCKS = [
    {id: "wi",     name: "위",   tag: "대형 · 안정",     base: 9600,  drift: 0.0035, vol: 0.030, seed: 11},
    {id: "chok",   name: "촉",   tag: "중형 · 성장",     base: 6400,  drift: 0.0030, vol: 0.042, seed: 23},
    {id: "o",      name: "오",   tag: "중소형 · 순환",   base: 4200,  drift: 0.0015, vol: 0.052, seed: 37},
    {id: "gon",    name: "군웅", tag: "소형 · 변동 큼",  base: 2300,  drift: 0.0020, vol: 0.090, seed: 41},
    {id: "namhwa", name: "남화 막걸리", tag: "우량 · 완만 상승", base: 13000, drift: 0.0090, vol: 0.032, seed: 53}
  ];

  /* 스토리 목표는 반전 이전에 노출하지 않는다 — 지분율만 중립적으로 보여 주고,
     '남화 막걸리 18.5%' 문구는 이 스위치를 켤 때만 나온다(2026-12-20 현민 님 "18.5%로 하자").
     단계는 10 → 13 → 15.5 → 18.5%(최종). */
  var GOAL = {id: "namhwa", stakePct: 18.5, visible: false};

  /* 2026-12-29 (qpulse-1229) — 진행 중인 투자 퀘스트일 때만 [매수] 버튼·투자 카드를 깜빡인다.
     지분 퀘스트(s11-3·s12-1·s12-4·s13-1)는 남화 막걸리 종목 줄도 깜빡이고 그 종목을 열어 둔다. */
  var INVEST_QUEST_IDS = ["s7-5", "s11-2", "s11-3", "s11-5", "s12-1", "s12-2", "s12-4", "s13-1", "s13-4"];
  /* 2027-01-01 — s7-5 '주식 10주 구입'(종목 무관)도 여기 들어간다 — 투자 카드와 [매수] 버튼이 깜빡인다. */
  var STAKE_QUEST_IDS = ["s11-3", "s12-1", "s12-4", "s13-1"];
  function questPulseActive(business, ids) {
    try {
      var qs = window.SGBQuestStory;
      return Boolean(qs && typeof qs.pulseActiveAny === "function" && qs.pulseActiveAny(business, ids));
    } catch (error) { return false; }
  }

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
  /* 시세의 원값 — 화면에 쓰는 값은 10원 단위로 다듬지만(priceOf),
     봉차트의 시가·고가·저가·종가는 10원 아래 움직임도 담아야 봉이 서므로 원값을 쓴다. */
  function rawPrice(stock, clock) {
    /* 게임 시작(0ms)보다 이른 시각도 그대로 센다 — 새 게임을 시작한 직후에도
       봉차트의 최근 5분이 비지 않고 채워진다(장 시작 전 시세처럼). */
    var day = (Number(clock) || 0) / DAY_MS;
    var drift = stock.drift * day;
    var wobble =
      (wave(day * 2, stock.seed + 1) - 0.5) * 1.10 +    /* 30분 주기 — 큰 흐름 */
      (wave(day * 10, stock.seed + 2) - 0.5) * 0.70 +   /* 6분 주기 */
      (wave(day * 90, stock.seed + 3) - 0.5) * 0.35;    /* 40초 주기 — 잔물결 */
    var ratio = Math.exp(drift + stock.vol * wobble);
    if (ratio > 4) ratio = 4;
    if (ratio < 0.3) ratio = 0.3;
    return Math.max(1, stock.base * ratio);
  }
  function priceOf(stock, clock) {
    return Math.max(10, Math.round(rawPrice(stock, clock) / 10) * 10);
  }
  function stockOf(id) {
    for (var i = 0; i < STOCKS.length; i += 1) if (STOCKS[i].id === id) return STOCKS[i];
    return null;
  }

  /* ── 봉차트 — 최근 5분을 10초 봉 30개로 묶는다 ───────────────
     시세가 게임 시계의 함수라는 점을 그대로 쓴다. 봉을 쌓아 두지 않고 그릴 때마다
     봉마다의 1초 틱을 다시 계산하므로, 세이브(localStorage)에 아무것도 늘지 않고
     새로고침·재오픈해도 지난 봉이 곧바로 차 있다. */
  var TICK_MS = 1000;                    /* 시세가 움직이는 최소 단위 */
  var CANDLE_STEP_MS = 10 * TICK_MS;     /* 10초 = 1봉 */
  var CANDLE_COUNT = 30;                 /* 30봉 = 최근 5분 */
  var CANDLE_SEC = Math.round(CANDLE_STEP_MS / TICK_MS);                 /* 봉 하나 = 5초 */
  var CANDLE_WINDOW_MIN = Math.round(CANDLE_STEP_MS * CANDLE_COUNT / 60000);  /* 화면에 담는 구간 = 5분 */
  var CHART_WINDOW = "최근 " + CANDLE_WINDOW_MIN + "분 · " + CANDLE_SEC + "초봉";
  var HISTORY_TICKS = 180;               /* (예전 선 그래프 호환) 최근 180틱 = 3분 */

  /* 봉 하나 — start(봉 시작)부터 end(지금 또는 봉 끝)까지의 시가·고가·저가·종가 */
  function candleOf(stock, start, end) {
    var open = rawPrice(stock, start);
    var high = open, low = open, close = open;
    for (var t = start + TICK_MS; ; t += TICK_MS) {
      var at = t >= end ? end : t;          /* 진행 중인 봉은 지금 시세에서 끊는다 */
      var price = rawPrice(stock, at);
      if (price > high) high = price;
      if (price < low) low = price;
      close = price;
      if (at >= end) break;
    }
    return {open: open, high: high, low: low, close: close};
  }

  /* 고른 종목의 최근 봉 30개 — 마지막 봉은 지금 진행 중이다 */
  function candlesOf(id, business) {
    var stock = stockOf(id);
    if (!stock) return [];
    var clock = clockOf(business);
    var lastStart = Math.floor(clock / CANDLE_STEP_MS) * CANDLE_STEP_MS;
    var list = [];
    for (var i = CANDLE_COUNT - 1; i >= 0; i -= 1) {
      var start = lastStart - i * CANDLE_STEP_MS;
      var end = start + CANDLE_STEP_MS;
      if (end > clock) end = clock;
      if (end < start) end = start;
      list.push(candleOf(stock, start, end));
    }
    return list;
  }

  /* (예전 선 그래프 호환) 최근 180틱 가격 — 검증 스크립트가 쓴다 */
  function historyOf(id, business) {
    var stock = stockOf(id);
    if (!stock) return [];
    var clock = clockOf(business);
    var prices = [];
    for (var i = HISTORY_TICKS - 1; i >= 0; i -= 1) prices.push(priceOf(stock, clock - i * TICK_MS));
    return prices;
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
    /* 2027-01-01 — 매수 누적 주수(매수할 때마다 buy() 가 올린다). 예전 저장본에는 없으므로 0으로 채운다. */
    var bought = Math.floor(Number(inv.boughtShares) || 0);
    inv.boughtShares = Number.isFinite(bought) && bought > 0 ? bought : 0;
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
    /* 2027-01-01 — 종목 무관하게 새로 매수한 주식 주수 누계(매도해도 줄지 않는다 — 7장 5화 '주식 10주 구입'). */
    inv.boughtShares = Math.max(0, Math.floor(Number(inv.boughtShares) || 0)) + count;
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

  /* 2026-12-18 현민 님 — "매수랑 매도했을 때 매수창은 얼마 매수했습니다라고 뜨고,
     매도는 매도 후 얼마의 손실이나 이득을 봤습니다라고 뜨고."
     체결 결과를 퀘스트 팝업과 같은 창으로 띄운다(매수=금액, 매도=매수 단가 대비 실현 손익). */
  function tradePopup(side, result) {
    if (!result || !result.ok || typeof window.SGBShowQuestPopup !== "function") return;
    var bought = side === "buy";
    var profit = Math.round(Number(result.profit) || 0);
    var gain = profit > 0 ? "+" + won(profit) + " 이득"
      : profit < 0 ? "-" + won(-profit) + " 손실" : "0원 · 본전";
    window.SGBShowQuestPopup({
      badge: bought ? "매수 체결" : "매도 체결",
      heading: result.shares.toLocaleString("ko-KR") + "주 " + (bought ? "매수했습니다" : "매도했습니다"),
      title: result.name + " · 주당 " + won(result.price),
      rewardLabel: bought ? "매수 금액" : "매수 단가 대비 손익",
      rewards: bought ? won(result.amount) : gain,
      tone: bought ? "buy" : profit > 0 ? "profit" : profit < 0 ? "loss" : "flat",
      extra: bought
        ? "보유 " + result.holding.toLocaleString("ko-KR") + "주 · 남은 현금 " + won(result.balance)
        : "매도 대금 " + won(result.amount) + " · 보유 " + result.holding.toLocaleString("ko-KR") + "주 · 현금 " + won(result.balance)
    });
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
      goal: {visible: GOAL.visible, stake: GOAL.stakePct, reached: namhwa.stake + 1e-9 >= GOAL.stakePct},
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
  var qtyById = Object.create(null);       /* 매수 칸의 수량 */
  var sellQtyById = Object.create(null);   /* 매도 칸의 수량 — 2026-12-18 매수·매도 칸 분리 */
  var lastPrice = Object.create(null);
  var lastDir = Object.create(null);

  function el(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
  }

  /* 주문 한 건의 금액 글 — 매수·매도 금액과 '현금 부족/보유 초과' 표시를 한 곳에서 정한다.
     거래 칸(처음 그릴 때·수량 바꿀 때)과 1초 시계가 같은 함수를 써서 숫자가 어긋나지 않는다. */
  function orderOf(row, qty, cash) {
    var count = Math.max(0, Math.floor(Number(qty) || 0));
    var total = row.price * count;
    var result = {qty: count, buy: won(total), over: count > 0 && total > (Number(cash) || 0)};
    if (row.shares <= 0) {
      result.sell = "—";
      result.sellEmpty = true;
    } else if (count > row.shares) {
      /* 보유보다 많이 적었을 때는 금액 대신 팔 수 있는 주수를 알려 준다(매도는 거절된다). */
      result.sell = "보유 " + row.shares.toLocaleString("ko-KR") + "주까지";
      result.sellEmpty = true;
    } else {
      result.sell = won(total);
      result.sellEmpty = count <= 0;
    }
    return result;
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
    var investPulse = questPulseActive(business, INVEST_QUEST_IDS);
    var stakePulse = questPulseActive(business, STAKE_QUEST_IDS);
    if (stakePulse) selectedId = GOAL.id;

    var card = el("section", "bank-card bank-card--invest" + (investPulse ? " is-quest-card" : ""));

    /* 제목 */
    var head = el("header", "bank-card-head");
    head.append(el("b", "bank-card-title", "투자"));
    head.append(el("span", "bank-card-rate", "주식 5종 · 실시간"));
    card.append(head);

    /* 요약 세 칸 — 투자 평가금 · 평가손익 · 남화 막걸리 지분(중립 표기) */
    var summary = el("div", "bank-meta inv-sum");
    function tile(label, key) {
      var item = el("span", "bank-meta-item", label);
      var value = el("b", "", "bank-meta-value");
      value.setAttribute("data-inv", key);
      item.append(value);
      return item;
    }
    summary.append(tile("투자 평가금", "total"), tile("평가손익", "pnl"), tile("남화 막걸리 지분", "namhwa"));
    card.append(summary);

    /* 목표 줄 — 스토리 플래그를 켤 때만 나온다(지금은 지분율만 중립적으로) */
    var goalRow = el("div", "inv-goal");
    goalRow.hidden = !model.goal.visible;
    if (model.goal.visible) {
      var goalText = el("span", "inv-goal-text", "남화 막걸리 지분 " + model.goal.stake + "% — 최종 목표");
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
      item.dataset.invStock = row.id;
      if (row.id === selectedId) item.classList.add("is-on");
      if (stakePulse && row.id === GOAL.id) item.classList.add("is-qpulse");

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
        drawChart(host, ctx.getBusiness());
      });
      rows[row.id] = item;
      list.append(item);
    });
    card.append(list);

    /* 봉차트 — 고른 종목의 최근 5분 봉차트. 종목 줄을 누르면 이 그래프가 그 종목으로 바뀐다. */
    var chart = el("section", "inv-chart");
    var chartHead = el("div", "inv-chart-head");
    var chartTitle = el("span", "inv-chart-title");
    var chartName = el("b", "", "");
    chartName.setAttribute("data-inv", "chart-name");
    chartTitle.append(chartName, el("small", "", CHART_WINDOW));
    var chartQuote = el("span", "inv-chart-quote");
    var chartPrice = el("b", "", "");
    chartPrice.setAttribute("data-inv", "chart-price");
    var chartChange = el("em", "", "");
    chartChange.setAttribute("data-inv", "chart-chg");
    chartQuote.append(chartPrice, chartChange);
    chartHead.append(chartTitle, chartQuote);
    var chartStage = el("div", "inv-chart-stage");
    var chartCanvas = el("canvas", "inv-chart-canvas");
    chartCanvas.setAttribute("role", "img");
    chartStage.append(chartCanvas);
    var chartFoot = el("div", "inv-chart-foot");
    var chartLo = el("span", "", "");
    chartLo.setAttribute("data-inv", "chart-lo");
    var chartHi = el("span", "", "");
    chartHi.setAttribute("data-inv", "chart-hi");
    chartFoot.append(chartLo, chartHi);
    chart.append(chartHead, chartStage, chartFoot);
    card.append(chart);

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

      /* ── 매수 칸 · 매도 칸 분리 ──────────────────────────────
         2026-12-18 현민 님 "매수랑 매도를 칸을 분리할까? 좀 헷갈리지 않나" →
         수량 입력 하나를 두 버튼이 같이 쓰던 구조를 없애고, 매수와 매도가
         각자 수량 입력·주문 금액·기준 칩·주문 버튼을 가진다. */
      var price = row.price;
      var cashOf = function () { return Math.max(0, Math.round(Number(ctx.getBusiness().cash) || 0)); };

      /* 거래 칸 한 벌 — side: "buy" | "sell" */
      function tradeCard(side) {
        var isBuy = side === "buy";
        var qtyStore = isBuy ? qtyById : sellQtyById;
        var box = el("div", "inv-trade inv-trade--" + side);

        var head = el("div", "inv-trade-head");
        head.append(el("b", "inv-trade-title", isBuy ? "매수" : "매도"));
        var money = el("span", "inv-trade-money");
        var amountLabel = el("span", "inv-order-label", isBuy ? "매수 금액" : "매도 금액");
        var amountValue = el("b", "inv-order-value", isBuy ? "0원" : "—");
        amountValue.setAttribute("data-inv", isBuy ? "order-buy" : "order-sell");
        money.append(amountLabel, amountValue);
        head.append(money);
        box.append(head);

        var field = el("label", "bank-field");
        var fieldLabel = el("span", "bank-field-label");
        fieldLabel.append(el("span", "", "수량(주)"), el("span", "inv-qty-dot", "·"));
        var qtyNow = el("b", "inv-qty-now", "0주");
        qtyNow.setAttribute("data-inv", isBuy ? "qty-now-buy" : "qty-now-sell");
        fieldLabel.append(qtyNow);
        field.append(fieldLabel);
        var input = el("input", "bank-input");
        input.type = "number";
        input.setAttribute("inputmode", "numeric");
        input.min = "0";
        input.step = "10";
        input.value = String(Math.max(0, Math.floor(Number(qtyStore[row.id]) || 0)));
        input.setAttribute("aria-label", (isBuy ? "매수" : "매도") + " 수량(주)");
        input.addEventListener("input", function () {
          /* 2026-12-19 — 수량을 직접 입력하면 그 수량이 최대의 몇 %인지로 10% 칩의 단계를 다시 맞춘다.
             (비워 두면 0 → 다음 클릭은 10%, 30%를 적어 두면 다음 클릭은 40%)
             10%→20%→…→100% 로 이어지고 100% 에서는 더 눌러도 100% 그대로다. */
          var max = isBuy ? Math.max(0, Math.floor(cashOf() / price)) : Math.max(0, Math.floor(Number(row.shares) || 0));
          var typed = Math.max(0, Math.floor(Number(input.value) || 0));
          chipStep = max > 0 ? Math.min(10, Math.max(0, Math.floor(typed / max * 10 + 1e-9))) : 0;
          paintOrder();
        });
        field.append(input);
        box.append(field);

        var chips = el("div", "bank-chips inv-chips");
        box.append(chips);

        var foot = el("div", "inv-trade-foot");
        var action = el("button", "beta-action " + (isBuy ? "inv-buy" : "inv-sell"), isBuy ? "매수" : "매도");
        action.type = "button";
        /* 2026-12-29 (qpulse-1229) — 진행 중인 투자 퀘스트: [매수] 버튼과 매수 칸 카드 펄스. */
        if (isBuy && investPulse) { action.classList.add("is-qpulse"); box.classList.add("is-quest-card"); }
        action.addEventListener("click", function () {
          var count = Math.max(0, Math.floor(Number(input.value) || 0));
          var result = isBuy ? buy(ctx.getBusiness(), row.id, count) : sell(ctx.getBusiness(), row.id, count);
          ctx.say(result.ok
            ? (isBuy
              ? row.name + " " + result.shares.toLocaleString("ko-KR") + "주 매수 · " + won(result.amount)
                + " · 보유 " + result.holding.toLocaleString("ko-KR") + "주 · 현금 " + won(result.balance)
              : row.name + " " + result.shares.toLocaleString("ko-KR") + "주 매도 · " + won(result.amount)
                + " · 실현 " + signed(won(result.profit), result.profit) + " · 현금 " + won(result.balance))
            : reasonText(result));
          tradePopup(isBuy ? "buy" : "sell", result);
          if (result.ok) { qtyById[row.id] = 0; sellQtyById[row.id] = 0; chipStep = 0; }
          ctx.refresh();
        });
        foot.append(action);
        box.append(foot);

        function chip(label, apply, disabled) {
          var element = el("button", "bank-chip", label);
          element.type = "button";
          element.disabled = Boolean(disabled);
          element.addEventListener("click", function () {
            input.value = String(Math.max(0, Math.floor(apply())));
            paintOrder();
          });
          return element;
        }

        /* 2027-01-01 현민 님 (#73875 → #74008·#74023) — 매수·매도 빠른 수량을 한 줄 6칸으로 압축.
           매수 [+1] [+10] [+100] [10%] [최대] [↺] / 매도 [+1] [+10] [+100] [10%] [전량] [↺].
           [+N] 은 누를 때마다 지금 수량에 그만큼 더하고(매수: 현금으로 살 수 있는 최대 주수,
           매도: 보유 주수에서 멈춤). ↺ 는 은행 화면의 .bank-chip--reset 그대로. */
        function resetChip() {
          var element = chip("", function () { chipStep = 0; return 0; });
          element.classList.add("bank-chip--reset");
          element.setAttribute("aria-label", "수량 리셋");
          element.setAttribute("title", "수량 리셋");
          element.setAttribute("data-inv-reset", side);
          element.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 9.5A8 8 0 1 1 5 16.5"/><path d="M4.5 4.5v5h5"/></svg>';
          return element;
        }

        /* 지금 시세로 현금으로 살 수 있는 최대 주수 — 매수 [+N] 더하기가 여기서 멈춘다. */
        function buyMaxNow() {
          var live = state(ctx.getBusiness());
          var now = price;
          if (live && live.rows) {
            for (var i = 0; i < live.rows.length; i += 1) {
              if (live.rows[i].id === row.id) { now = live.rows[i].price; break; }
            }
          }
          return now > 0 ? Math.max(0, Math.floor(cashOf() / now)) : 0;
        }
        /* 지금 보유한 주수 — 매도 [+N] 더하기가 여기서 멈춘다. */
        function heldNow() {
          var live = state(ctx.getBusiness());
          if (live && live.rows) {
            for (var i = 0; i < live.rows.length; i += 1) {
              if (live.rows[i].id === row.id) return Math.max(0, Math.floor(Number(live.rows[i].shares) || 0));
            }
          }
          return Math.max(0, Math.floor(Number(row.shares) || 0));
        }
        /* [+1]·[+10]·[+100] — 누를 때마다 지금 수량에 그만큼 더한다(1 → 11 → 111주…).
           한도(매수: 현금 최대 주수, 매도: 보유 주수)를 넘으면 한도에서 멈추고, 직접 입력했을 때와
           같이 10% 칩의 단계(chipStep)도 그 수량에 맞춘다. */
        function stepAdd(amount) {
          var max = isBuy ? buyMaxNow() : heldNow();
          if (max <= 0) { chipStep = 0; return 0; }
          var have = Math.max(0, Math.floor(Number(input.value) || 0));
          var next = Math.min(max, have + amount);
          chipStep = Math.min(10, Math.max(0, Math.floor(next / max * 10 + 1e-9)));
          return next;
        }
        function addChip(amount) {
          var element = chip("+" + amount, function () { return stepAdd(amount); }, isBuy ? current.cash < price : row.shares <= 0);
          element.classList.add("inv-add");
          element.setAttribute("aria-label", "+" + amount + "주");
          element.setAttribute("title", "+" + amount + "주");
          element.setAttribute("data-inv-add", side);
          element.setAttribute("data-inv-step", String(amount));
          return element;
        }

        /* 수량·시세가 바뀔 때마다 이 칸의 주수와 금액을 다시 쓴다. */
        function paintOrder() {
          var count = Math.max(0, Math.floor(Number(input.value) || 0));
          qtyStore[row.id] = count;
          var view = orderOf(row, count, cashOf());
          qtyNow.textContent = view.qty.toLocaleString("ko-KR") + "주";
          if (isBuy) {
            amountValue.textContent = view.buy;
            /* 현금보다 비싸면 그 자리에서 알려 준다 — 매수는 거절된다. */
            box.classList.toggle("is-over", view.over);
            amountLabel.textContent = view.over ? "매수 금액 · 현금 부족" : "매수 금액";
            action.disabled = count <= 0 || view.over;
          } else {
            amountValue.textContent = view.sell;
            amountValue.classList.toggle("is-empty", view.sellEmpty);
            action.disabled = row.shares <= 0 || count <= 0 || count > row.shares;
          }
        }

        /* 10% 칩 — 2026-12-19 현민 님 "10%버튼 한번더 누르면 20프로 30프로로 계속 오르게 해줘"
           누를 때마다 최대 수량(매수: 현금으로 살 수 있는 주수, 매도: 보유 주수)의 10%씩 누적한다.
           10 → 20 → … → 100%, 100%에서 한 번 더 누르면 100% 유지. */
        var chipStep = 0;
        function stepTen() {
          var max = isBuy ? Math.max(0, Math.floor(cashOf() / price)) : heldNow();
          if (max <= 0) { chipStep = 0; return 0; }
          if (chipStep < 10) chipStep += 1;
          return Math.min(max, Math.floor(max * chipStep / 10));
        }
        /* 한 줄 6칸 — 매수 [+1] [+10] [+100] [10%] [최대] [↺] / 매도 [+1] [+10] [+100] [10%] [전량] [↺].
           390px·360px에서 줄바꿈·넘침 없이 한 줄에 다 들어간다. */
        chips.classList.add("inv-chips--quick");
        var pctChip = chip("10%", stepTen, isBuy ? current.cash < price : row.shares < 10);
        pctChip.setAttribute("aria-label", isBuy ? "현금 10%" : "보유 10%");
        pctChip.setAttribute("title", isBuy ? "현금 10%" : "보유 10%");
        pctChip.setAttribute("data-inv-pct", side);
        var maxChip = chip(isBuy ? "최대" : "전량",
          isBuy
            ? function () { chipStep = 10; return cashOf() / price; }
            : function () { chipStep = 10; return heldNow(); },
          isBuy ? current.cash < price : row.shares <= 0);
        maxChip.setAttribute("aria-label", isBuy ? "현금 최대" : "보유 전량");
        maxChip.setAttribute("title", isBuy ? "현금 최대" : "보유 전량");
        maxChip.setAttribute("data-inv-max", side);
        chips.append(addChip(1), addChip(10), addChip(100), pctChip, maxChip, resetChip());

        paintOrder();
        return box;
      }

      var trade = el("div", "inv-trades");
      trade.append(tradeCard("buy"), tradeCard("sell"));
      detail.append(trade);
      detail.append(el("p", "bank-note",
        "시초가 " + won(row.base) + " · 총발행 " + TOTAL_SHARES.toLocaleString("ko-KR") + "주 · 체결은 지금 시세, 수수료 없음"));

      /* 거래 칸(매수·매도)은 tradeCard 가 각자 paintOrder() 로 그린다 — 여기서 부르면
         tradeCard 안에만 있는 함수라 ReferenceError 가 나 상세 칸이 통째로 안 그려진다. */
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
    /* 패널은 render() 뒤에 showModal()로 열려서 그 순간 캔버스 폭이 0이다 —
       다음 프레임(창이 화면에 붙은 뒤) 한 번 더 그려 열자마자 그래프가 차게 한다. */
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(function () { drawChart(host, ctx.getBusiness()); });
    }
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
        /* 두 거래 칸의 주수·금액도 지금 시세로 맞춘다(1초 시세가 움직이므로). */
        var buyOrder = orderOf(row, qtyById[selectedId], model.cash);
        var sellOrder = orderOf(row, sellQtyById[selectedId], model.cash);
        put2("qty-now-buy", buyOrder.qty.toLocaleString("ko-KR") + "주");
        put2("order-buy", buyOrder.buy);
        var buyCard = detail.querySelector(".inv-trade--buy");
        if (buyCard) {
          buyCard.classList.toggle("is-over", buyOrder.over);
          var buyLabel = buyCard.querySelector(".inv-order-label");
          if (buyLabel) buyLabel.textContent = buyOrder.over ? "매수 금액 · 현금 부족" : "매수 금액";
        }
        put2("qty-now-sell", sellOrder.qty.toLocaleString("ko-KR") + "주");
        var sellValue = detail.querySelector('[data-inv="order-sell"]');
        if (sellValue) {
          sellValue.textContent = sellOrder.sell;
          sellValue.classList.toggle("is-empty", sellOrder.sellEmpty);
        }
      }
    }
    var goal = host.querySelector(".inv-goal");
    if (goal && !goal.hidden && model.goal.visible) {
      var fill = goal.querySelector(".inv-goal-bar u");
      if (fill) fill.style.width = Math.min(100, model.namhwa.stake / model.goal.stake * 100).toFixed(1) + "%";
    }
    drawChart(host, business);
  }

  /* ── 봉차트 그리기 ──────────────────────────────────────
     고른 종목의 10초 봉 30개를 캔버스에 그린다. 한국 주식 관례 그대로
     양봉(종가 > 시가)은 빨강 #ef5350, 음봉(종가 < 시가)은 파랑 #42a5f5, 보합은 회색 선. */
  var CHART = {
    padX: 4,
    padTop: 9,
    padBottom: 7,
    up: {line: "#ef5350", rgb: "239,83,80"},
    down: {line: "#42a5f5", rgb: "66,165,245"},
    flat: {line: "#93a3b8", rgb: "147,163,184"}
  };

  var chartHost = null;
  var chartBusiness = null;
  var chartResizeBound = false;

  function drawChart(host, business) {
    var canvas = host.querySelector(".inv-chart-canvas");
    if (!canvas) return;
    chartHost = host;
    chartBusiness = business;
    if (!chartResizeBound && window.addEventListener) {
      chartResizeBound = true;
      var redraw = function () {
        if (chartHost && document.body.contains(chartHost)) drawChart(chartHost, chartBusiness);
      };
      window.addEventListener("resize", redraw);
      window.addEventListener("orientationchange", redraw);
    }
    var model = state(business);
    if (!model) return;
    var row = null;
    for (var i = 0; i < model.rows.length; i += 1) if (model.rows[i].id === selectedId) row = model.rows[i];
    if (!row) row = model.rows[0];
    if (!row) return;
    var candles = candlesOf(row.id, business);

    var nameEl = host.querySelector('[data-inv="chart-name"]');
    if (nameEl) nameEl.textContent = row.name;
    var priceEl = host.querySelector('[data-inv="chart-price"]');
    if (priceEl) { priceEl.textContent = won(row.price); changeClass(priceEl, row.change); }
    var chgEl = host.querySelector('[data-inv="chart-chg"]');
    if (chgEl) { chgEl.textContent = percent(row.change); changeClass(chgEl, row.change); }

    var lo = candles.length ? candles[0].low : row.price;
    var hi = candles.length ? candles[0].high : row.price;
    for (var c = 1; c < candles.length; c += 1) {
      if (candles[c].low < lo) lo = candles[c].low;
      if (candles[c].high > hi) hi = candles[c].high;
    }
    var loEl = host.querySelector('[data-inv="chart-lo"]');
    if (loEl) loEl.textContent = "최저 " + won(lo);
    var hiEl = host.querySelector('[data-inv="chart-hi"]');
    if (hiEl) hiEl.textContent = "최고 " + won(hi);

    /* 양봉·음봉 개수 — 봉 색이 제대로 갈렸는지 화면에서도 읽을 수 있게 aria에 적는다 */
    var ups = 0, downs = 0;
    for (var k = 0; k < candles.length; k += 1) {
      if (candles[k].close > candles[k].open) ups += 1;
      else if (candles[k].close < candles[k].open) downs += 1;
    }
    canvas.setAttribute("aria-label", row.name + " " + CHART_WINDOW + " 봉차트(" + candles.length + "개, 양봉 "
      + ups + " · 음봉 " + downs + ") · 현재 " + won(row.price) + " " + percent(row.change)
      + " · 최저 " + won(lo) + " · 최고 " + won(hi));

    paintCandles(canvas, candles, row.price, row.base);
  }

  /* 봉 30개를 캔버스에 그린다 — 심지(고가~저가) + 몸통(시가~종가), 현재가 점선 */
  function paintCandles(canvas, candles, current, base) {
    var w = Math.round(canvas.clientWidth);
    var h = Math.round(canvas.clientHeight);
    if (!w || !h || !candles.length) return;
    var dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    var g = canvas.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    var padL = CHART.padX, padR = CHART.padX, padT = CHART.padTop, padB = CHART.padBottom;
    var lo = candles[0].low, hi = candles[0].high;
    for (var i = 1; i < candles.length; i += 1) { if (candles[i].low < lo) lo = candles[i].low; if (candles[i].high > hi) hi = candles[i].high; }
    if (current < lo) lo = current;
    if (current > hi) hi = current;
    var span = hi - lo;
    if (!(span > 0)) span = Math.max(hi * 0.003, 4);
    var min = lo - span * 0.10, max = hi + span * 0.10;
    var left = padL, right = w - padR, top = padT, bottom = h - padB;
    var slot = (right - left) / candles.length;
    var bodyW = Math.max(2, Math.min(9, Math.round(slot * 0.40)));
    var px = function (index) { return left + slot * (index + 0.5); };
    var py = function (price) { return top + (bottom - top) * (1 - (price - min) / (max - min)); };

    /* 가로 눈금 두 줄 */
    g.strokeStyle = "rgba(224,180,99,0.12)";
    g.lineWidth = 1;
    for (var line = 1; line <= 2; line += 1) {
      var gy = Math.round(top + (bottom - top) * line / 3) + 0.5;
      g.beginPath(); g.moveTo(left, gy); g.lineTo(right, gy); g.stroke();
    }

    /* 시초가 기준선 — 범위 안에 들어올 때만 옅은 점선으로(봉보다 뒤에 둔다) */
    if (base > min && base < max) {
      var by = Math.round(py(base)) + 0.5;
      g.save();
      g.strokeStyle = "rgba(224,180,99,0.26)";
      g.setLineDash([2, 4]);
      g.beginPath(); g.moveTo(left, by); g.lineTo(right, by); g.stroke();
      g.setLineDash([]);
      g.fillStyle = "rgba(224,180,99,0.55)";
      g.font = "800 8px system-ui, -apple-system, sans-serif";
      g.textAlign = "left";
      g.textBaseline = "bottom";
      g.fillText("시초가", left + 1, by - 1);
      g.restore();
    }

    /* 봉 — 심지 다음 몸통, 보합은 회색 실선 */
    for (var b = 0; b < candles.length; b += 1) {
      var cd = candles[b];
      var tone = cd.close > cd.open ? CHART.up : cd.close < cd.open ? CHART.down : CHART.flat;
      var cx = Math.round(px(b)) + 0.5;
      var yHigh = Math.round(py(cd.high)) + 0.5;
      var yLow = Math.round(py(cd.low)) + 0.5;
      g.strokeStyle = tone.line;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(cx, yHigh);
      g.lineTo(cx, Math.max(yHigh, yLow));
      g.stroke();

      var yOpen = py(cd.open), yClose = py(cd.close);
      var bodyTop = Math.round(Math.min(yOpen, yClose));
      var bodyBottom = Math.round(Math.max(yOpen, yClose));
      if (bodyBottom - bodyTop < 1) bodyBottom = bodyTop + 1;
      g.fillStyle = tone.line;
      g.fillRect(Math.round(px(b) - bodyW / 2), bodyTop, bodyW, bodyBottom - bodyTop);
    }

    /* 현재가 가로 점선 — 지금 값이 어느 높이인지 바로 보이게 */
    var cy = Math.round(py(current)) + 0.5;
    g.save();
    g.strokeStyle = "rgba(255,232,178,0.62)";
    g.lineWidth = 1;
    g.setLineDash([4, 3]);
    g.beginPath(); g.moveTo(left, cy); g.lineTo(right, cy); g.stroke();
    g.restore();

    /* 마지막 봉의 종가 점 — 1초마다 이 점이 움직인다 */
    var last = candles[candles.length - 1];
    var lastTone = last.close > last.open ? CHART.up : last.close < last.open ? CHART.down : CHART.flat;
    var ex = Math.round(px(candles.length - 1)) + 0.5, ey = py(current);
    g.beginPath(); g.arc(ex, ey, 2.6, 0, Math.PI * 2);
    g.fillStyle = lastTone.line; g.fill();
    g.beginPath(); g.arc(ex, ey, 1.1, 0, Math.PI * 2);
    g.fillStyle = "#ffffff"; g.fill();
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
    candles: candlesOf,
    CANDLE_STEP_MS: CANDLE_STEP_MS,
    CANDLE_COUNT: CANDLE_COUNT,
    history: historyOf,
    reasonText: reasonText,
    setGoalVisible: function (visible) { GOAL.visible = Boolean(visible); }
  };
})();
