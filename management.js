"use strict";

const ECONOMY = {
  cash: 5_000_000,
  buildingValue: 320_000_000,
  hireCost: 500_000,
  lotCost: 3_000_000,
  buildCost: 2_000_000,
  expansionCost: 4_000_000,
  revenuePerManager: 750_000,
  salesIntervalMs: 15_000,
  maxFloors: 6,
};

const DEFAULT_SHOPS = ["편의점", "카페", "사무실"];
const NEW_SHOPS = ["편의점", "배달 전문점", "카페", "뷰티·헬스 스토어", "약국"];
const LOT_NAMES = ["왼쪽 부지", "오른쪽 부지"];
const PRIMARY_RIVALS = [
  ["유비", "촉", "Shu 빌딩", 390_000_000, 12_000_000],
  ["조조", "위", "Wei 타워", 450_000_000, 15_000_000],
  ["손권", "오", "Wu 센터", 410_000_000, 13_000_000],
];
const OTHER_RIVALS = [
  ["동탁", "군웅", "Dong 빌딩", 350_000_000, 9_000_000],
  ["여포", "군웅", "Lu 타워", 335_000_000, 8_000_000],
  ["원소", "군웅", "Yuan 빌딩", 365_000_000, 10_000_000],
];

/* 인플루언서 — 초상이 있는 인물만 섭외 후보로 쓴다. bonus는 매출 증가율(0.15 = +15%). */
const INFLUENCER_CANDIDATES = [
  {name: "초선", bonus: 0.15, cost: 800_000, durationMs: 60_000},
  {name: "주유", bonus: 0.25, cost: 1_500_000, durationMs: 90_000},
  {name: "손권", bonus: 0.35, cost: 2_500_000, durationMs: 120_000},
  {name: "조조", bonus: 0.50, cost: 4_000_000, durationMs: 150_000},
];
const INFLUENCER_MAX_MULTIPLIER = 4;
const INFLUENCER_MIN_MULTIPLIER = 0.2;

/* 인터뷰 질문 — 답마다 점수(2 좋음 / 1 보통 / 0 나쁨)가 붙는다. */
const INTERVIEW_QUESTIONS = [
  {
    question: "지금 이 건물에서 가장 자랑하고 싶은 건 무엇인가요?",
    answers: [
      {score: 2, text: "점장들이 직접 기획한 매대에 매일 줄이 늘어섭니다."},
      {score: 1, text: "위치가 좋아서 손님이 꾸준히 찾아옵니다."},
      {score: 0, text: "뭐… 임대료만 잘 들어오면 됩니다."},
    ],
  },
  {
    question: "라이벌 건물과 비교하면 어떤가요?",
    answers: [
      {score: 2, text: "매출이 매 분기 두 자릿수로 늘고 있습니다."},
      {score: 1, text: "서로 배울 점이 많은 좋은 이웃입니다."},
      {score: 0, text: "그쪽은 신경 쓸 필요도 없습니다."},
    ],
  },
  {
    question: "직원들에게 한마디 해 주세요.",
    answers: [
      {score: 2, text: "모두가 이 건물의 주인이라는 마음으로 일합니다."},
      {score: 1, text: "오늘도 고생 많습니다. 함께 갑시다."},
      {score: 0, text: "월급은 나가니까 알아서 하겠죠."},
    ],
  },
  {
    question: "앞으로 1년 계획은 무엇인가요?",
    answers: [
      {score: 2, text: "다음 분기에 2호점을 열고 3층 전체를 새로 채웁니다."},
      {score: 1, text: "지금처럼 차근차근 자리를 넓혀 갈 생각입니다."},
      {score: 0, text: "일단 방송 잘 나오면 좋겠네요."},
    ],
  },
];

/* 인터뷰 판정 — 답 점수(0~2) + 방송 컨디션(0~1)의 합으로 4등급을 가른다. */
const INTERVIEW_RESULTS = {
  great: {image: "assets/events/interview-great.webp", title: "방송 대박", factor: 1.5, bonusCash: 1_500_000},
  good: {image: "assets/events/interview-good.webp", title: "방송이 좋았어요", factor: 1.2, bonusCash: 0},
  fail: {image: "assets/events/interview-fail.webp", title: "방송 떡락", factor: 0.75, bonusCash: 0},
  ruin: {image: "assets/events/interview-ruin.webp", title: "방송 나락", factor: 0.5, bonusCash: 0, end: true},
};

function newBusiness() {
  const excludedRival = Math.floor(Math.random() * OTHER_RIVALS.length);
  return {
    cash: ECONOMY.cash,
    revenue: 0,
    lastSale: 0,
    employees: [],
    floors: DEFAULT_SHOPS.map(shop => ({shop, manager: ""})),
    lots: [null, null],
    rivals: OTHER_RIVALS.filter((_, index) => index !== excludedRival).map(([name]) => name),
    eventActive: false,
    influencer: null,
  };
}

function buildingValue(business) {
  const owned = business.lots.filter(Boolean);
  return ECONOMY.buildingValue
    + owned.length * ECONOMY.lotCost
    + owned.filter(lot => lot.shop).length * ECONOMY.buildCost
    + (business.floors.length - DEFAULT_SHOPS.length) * ECONOMY.expansionCost;
}

function formatWon(amount) {
  return new Intl.NumberFormat("ko-KR").format(amount) + "원";
}

/* 예전 저장본에는 influencer 필드가 없으므로 전부 undefined 가드를 둔다. */
function activeInfluencer(business) {
  const influencer = business?.influencer;
  if (!influencer || typeof influencer !== "object") return null;
  if (!Number.isFinite(influencer.expiresAt) || !Number.isFinite(influencer.multiplier)) return null;
  return influencer.expiresAt > Date.now() ? influencer : null;
}

function influencerMultiplier(business) {
  const influencer = activeInfluencer(business);
  if (!influencer) return 1;
  return Math.min(INFLUENCER_MAX_MULTIPLIER, Math.max(INFLUENCER_MIN_MULTIPLIER, influencer.multiplier));
}

function clampMultiplier(value) {
  return Math.round(Math.min(INFLUENCER_MAX_MULTIPLIER, Math.max(INFLUENCER_MIN_MULTIPLIER, value)) * 100) / 100;
}

function formatMultiplier(value) {
  return "×" + value.toFixed(2);
}

function influencerSecondsLeft(influencer) {
  return Math.max(0, Math.ceil((influencer.expiresAt - Date.now()) / 1000));
}

/* 매장 목록 — 층 + 매장이 선 부지. 점장 배치 화면과 같은 기준. */
function storeList(business) {
  const floors = Array.isArray(business?.floors) ? business.floors : [];
  const lots = Array.isArray(business?.lots) ? business.lots.filter(lot => lot?.shop) : [];
  return [...floors, ...lots];
}

function staffedStoreCount(business) {
  const floors = Array.isArray(business?.floors) ? business.floors : [];
  const lots = Array.isArray(business?.lots) ? business.lots.filter(Boolean) : [];
  return [...floors, ...lots].filter(store => store && store.manager).length;
}

/* 패널 맨 위 요약 줄 — 내 직원 몇 명 · 점장 몇 곳 배치 · 대기 몇 명.
   예) "내 직원 4명 · 점장 3/3곳 · 대기 1명", 직원이 없으면 "내 직원 0명 · 점장 0/3곳". */
function staffSummary(business) {
  const storeCount = storeList(business).length;
  const employeeCount = Array.isArray(business?.employees) ? business.employees.length : 0;
  const managerCount = storeList(business).filter(store => store && store.manager).length;
  const waitingCount = Math.max(0, employeeCount - managerCount);
  const text = "내 직원 " + employeeCount + "명 · 점장 " + managerCount + "/" + storeCount + "곳"
    + (employeeCount || managerCount ? " · 대기 " + waitingCount + "명" : "");
  return {storeCount, employeeCount, managerCount, waitingCount, text};
}

function settlementAmount(business) {
  return Math.round(staffedStoreCount(business) * ECONOMY.revenuePerManager * influencerMultiplier(business));
}

function shortWon(amount) {
  if (amount >= 100_000_000) {
    return Number((amount / 100_000_000).toFixed(2)) + "억";
  }
  if (amount >= 10_000) {
    return new Intl.NumberFormat("ko-KR").format(Math.floor(amount / 10_000)) + "만";
  }
  return formatWon(amount);
}

function portraitPath(name) {
  const character = CHARACTERS.find(person => person.name === name);
  return character?.portrait ? "assets/" + encodeURIComponent(name) + ".webp" : "";
}

function createManagement({getBusiness, getBuildingName, onChange}) {
  const dialog = document.getElementById("betaPanel");
  const title = document.getElementById("panelTitle");
  const body = document.getElementById("panelBody");
  const panelNames = {
    shop: "상점", staff: "직원 관리", hire: "직원 채용", bld: "건물 관리",
    estate: "부동산", market: "동네 상권", event: "행사·이벤트", catalog: "캐릭터 도감",
    revenue: "매출 관리", influencer: "인플루언서",
  };
  let panel = "";
  let faction = "전체";
  let characterName = "";
  let message = "";
  let influencerView = "";
  let influencerQuestion = null;
  let influencerResult = null;

  function node(tag, value = "", className = "") {
    const element = document.createElement(tag);
    element.textContent = value;
    element.className = className;
    return element;
  }

  function button(label, onClick, disabled = false) {
    const element = node("button", label, "beta-action");
    element.type = "button";
    element.disabled = disabled;
    element.addEventListener("click", onClick);
    return element;
  }

  function row(label, description, action) {
    const item = node("div", "", "panel-row");
    const text = node("div");
    text.append(node("strong", label));
    if (description) text.append(node("small", description));
    item.append(text);
    if (action) item.append(action);
    body.append(item);
  }

  function dropdown(label, values, current, onChange) {
    const select = node("select");
    select.setAttribute("aria-label", label);
    for (const [value, text] of values) {
      const option = node("option", text);
      option.value = value;
      select.append(option);
    }
    select.value = current;
    select.addEventListener("change", () => onChange(select.value));
    return select;
  }

  function update(status) {
    message = status;
    onChange();
    render();
  }

  function buy(cost, apply, status) {
    const business = getBusiness();
    if (business.cash < cost) {
      update("현금이 부족합니다.");
      return;
    }
    business.cash -= cost;
    apply();
    update(status);
  }

  /* 정산 — 인플루언서 배율까지 포함한 금액을 한 번에 계산한다. */
  function settle(business) {
    const lastSale = Number.isFinite(business.lastSale) ? business.lastSale : 0;
    if (Date.now() - lastSale < ECONOMY.salesIntervalMs) {
      update("직전 정산 후 15초가 지나면 다시 받을 수 있어요.");
      return;
    }
    const sales = settlementAmount(business);
    business.cash += sales;
    business.revenue += sales;
    business.lastSale = Date.now();
    update(formatWon(sales) + " 정산 완료");
  }

  function salesNote(business) {
    const influencer = activeInfluencer(business);
    if (!influencer) return "";
    return " · 인플루언서 " + influencer.name + " " + formatMultiplier(influencerMultiplier(business));
  }

  /* 내 직원 · 점장 수 요약 — 상점·직원 관리·채용·건물 관리 패널 맨 위에 붙인다. */
  const SUMMARY_PANELS = new Set(["shop", "staff", "hire", "bld"]);

  function staffSummaryLine(business) {
    const line = node("p", staffSummary(business).text, "panel-status panel-summary");
    line.setAttribute("data-staff-summary", "");
    return line;
  }

  function renderHiring(business) {
    body.append(node("p", "채용비 " + formatWon(ECONOMY.hireCost) + " · 보유 현금 " + formatWon(business.cash), "panel-status"));
    for (const person of CHARACTERS.filter(person => person.role && !PRIMARY_RIVALS.some(([name]) => name === person.name))) {
      const hired = business.employees.includes(person.name);
      personRow(person, [person.faction + " · " + person.role], button(hired ? "채용 완료" : "채용", () => {
        if (business.employees.includes(person.name)) return;
        buy(ECONOMY.hireCost, () => business.employees.push(person.name), person.name + " 채용 완료");
      }, hired));
    }
  }

  function renderStaff(business) {
    if (!business.employees.length) {
      body.append(node("p", "직원 채용에서 점장을 먼저 채용해 주세요.", "panel-status"));
      body.append(button("직원 채용 열기", () => open("hire")));
      return;
    }
    const stores = [
      ...business.floors.map((floor, index) => ({store: floor, label: (index + 1) + "층 · " + floor.shop})),
      ...business.lots.flatMap((lot, index) => lot?.shop ? [{store: lot, label: LOT_NAMES[index] + " · " + lot.shop}] : []),
    ];
    for (const {store, label} of stores) {
      const options = [["", "미배치"], ...business.employees.map(name => [name, name])];
      row(label, store.manager || "점장 미배치", dropdown(label + " 점장", options, store.manager, name => {
        for (const other of stores) {
          if (name && other.store.manager === name) other.store.manager = "";
        }
        store.manager = name;
        update(name ? name + " 배치 완료" : "배치를 해제했습니다.");
      }));
    }
  }

  function renderBuilding(business) {
    const sales = settlementAmount(business);
    body.append(node("p", "건물 가치 " + formatWon(buildingValue(business)) + " · 누적 매출 " + formatWon(business.revenue) + salesNote(business), "panel-status"));
    for (const [index, floor] of business.floors.entries()) {
      row((index + 1) + "층 · " + floor.shop, floor.manager ? "점장 " + floor.manager : "점장 미배치");
    }
    row("영업 정산", "점장 배치 매장당 " + formatWon(ECONOMY.revenuePerManager) + " · 15초 간격" + salesNote(business),
      button("매출 받기", () => settle(business), sales === 0));
    body.append(button("점장 배치", () => open("staff")));
  }

  function renderRevenue(business) {
    const stores = [
      ...business.floors.map((floor, index) => ({store: floor, label: (index + 1) + "층 · " + floor.shop})),
      ...business.lots.flatMap((lot, index) => lot?.shop ? [{store: lot, label: LOT_NAMES[index] + " · " + lot.shop}] : []),
    ];
    const sales = settlementAmount(business);
    const influencer = activeInfluencer(business);
    body.append(node("p", "누적 매출 " + formatWon(business.revenue) + " · 이번 정산 " + formatWon(sales) + salesNote(business), "panel-status"));
    for (const {store, label} of stores) {
      row(label, store.manager
        ? "점장 " + store.manager + " · 매출 " + formatWon(ECONOMY.revenuePerManager)
        : "점장 미배치 · 매출 " + formatWon(0));
    }
    if (influencer) {
      row("인플루언서 보정", influencer.name + " 활동 중 · 매출 " + formatMultiplier(influencerMultiplier(business))
        + " · 남은 " + influencerSecondsLeft(influencer) + "초", button("인플루언서", () => open("influencer")));
    }
    row("영업 정산", "점장 배치 매장당 " + formatWon(ECONOMY.revenuePerManager) + " · 15초 간격" + salesNote(business),
      button("매출 받기", () => settle(business), sales === 0));
    body.append(button("점장 배치", () => open("staff")));
  }

  function renderEstate(business) {
    body.append(node("p", "보유 현금 " + formatWon(business.cash) + " · 베타 테스트 가격", "panel-status"));
    for (const [index, lot] of business.lots.entries()) {
      if (!lot) {
        row(LOT_NAMES[index], formatWon(ECONOMY.lotCost), button("부지 매입", () => {
          if (business.lots[index]) return;
          buy(ECONOMY.lotCost, () => { business.lots[index] = {shop: "", manager: ""}; }, LOT_NAMES[index] + " 매입 완료");
        }));
        continue;
      }
      if (lot.shop) {
        row(LOT_NAMES[index], lot.shop + " · " + (lot.manager || "점장 미배치"));
        continue;
      }
      const select = dropdown(LOT_NAMES[index] + " 업종", NEW_SHOPS.map(shop => [shop, shop]), NEW_SHOPS[0], () => {});
      const actions = node("div", "", "actions");
      actions.append(select, button("매장 건설", () => {
        if (lot.shop) return;
        buy(ECONOMY.buildCost, () => { lot.shop = select.value; }, select.value + " 건설 완료");
      }));
      row(LOT_NAMES[index], "매입 완료 · 건설비 " + formatWon(ECONOMY.buildCost), actions);
    }
    row("내 상가 증축", business.floors.length + "층 · " + formatWon(ECONOMY.expansionCost), button("1개 층 증축", () => {
      if (business.floors.length >= ECONOMY.maxFloors) return;
      buy(ECONOMY.expansionCost, () => business.floors.push({shop: "사무실", manager: ""}), "상가 증축 완료");
    }, business.floors.length >= ECONOMY.maxFloors));
  }

  function renderMarket(business) {
    const ownValue = buildingValue(business);
    const rivals = [...PRIMARY_RIVALS, ...OTHER_RIVALS.filter(([name]) => business.rivals.includes(name))];
    const entries = [
      {label: getBuildingName() + " · 내 건물", value: ownValue, sales: business.revenue, assets: ownValue + business.cash},
      ...rivals.map(([name, group, building, value, sales]) => ({label: building + " · " + name + "(" + group + ")", value, sales, assets: value})),
    ].sort((a, b) => b.assets - a.assets);
    body.append(node("p", "총자산 순위 · 라이벌 매출은 베타 예시 수치입니다.", "panel-status"));
    for (const [index, item] of entries.entries()) {
      row((index + 1) + "위 · " + item.label, "건물 가치 " + formatWon(item.value) + " / 매출 " + formatWon(item.sales));
    }
  }

  function portrait(person) {
    const src = portraitPath(person.name);
    if (!src) return node("span", person.name.slice(0, 1), "catalog-placeholder");
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.loading = "lazy";
    return image;
  }

  function renderCatalog() {
    if (characterName) {
      const person = CHARACTERS.find(entry => entry.name === characterName);
      body.append(button("← 도감 목록", () => { characterName = ""; render(); }));
      const detail = node("div", "", "catalog-detail");
      if (person.portrait) detail.append(portrait(person));
      detail.append(node("h3", person.name + " · " + person.faction));
      detail.append(node("p", person.role || "설정 미정"));
      detail.append(node("p", "성향 미정 · 스킬 미정"));
      body.append(detail);
      return;
    }
    const art = node("div", "", "art catalog-art");
    const image = document.createElement("img");
    image.src = "assets/catalog.webp";
    image.alt = "";
    art.append(image);
    body.append(art);
    const filters = node("div", "", "catalog-filter");
    for (const group of ["전체", "위", "촉", "오", "군웅"]) {
      const filter = button(group, () => { faction = group; render(); });
      filter.setAttribute("aria-pressed", String(faction === group));
      filters.append(filter);
    }
    body.append(filters);
    const grid = node("div", "", "catalog-grid");
    for (const person of CHARACTERS.filter(person => faction === "전체" || person.faction === faction)) {
      const card = node("button", "", "catalog-card");
      card.type = "button";
      card.append(portrait(person), node("b", person.name), node("small", person.faction));
      card.addEventListener("click", () => { characterName = person.name; render(); });
      grid.append(card);
    }
    body.append(grid);
  }

  function renderEvent(business) {
    row("광장 행사", business.eventActive ? "홍보 매대 운영 중" : "행사를 시작하면 광장에 홍보 매대를 설치합니다.",
      button(business.eventActive ? "행사 종료" : "행사 설치", () => {
        business.eventActive = !business.eventActive;
        update(business.eventActive ? "광장 행사를 시작했습니다." : "광장 행사를 종료했습니다.");
      }));
  }

  /* ---------------------------------------------------------
     인플루언서 — 섭외 · 활동 중 · 인터뷰
     --------------------------------------------------------- */
  function personOf(name) {
    return CHARACTERS.find(entry => entry.name === name) || {name, faction: "", role: ""};
  }

  function avatar(name) {
    const element = portrait(personOf(name));
    element.classList.add("influencer-avatar");
    return element;
  }

  /* 초상 + 이름/설명 행 — 채용 목록과 인플루언서 목록이 같은 모양을 쓴다. */
  function personRow(person, lines, action) {
    const item = node("div", "", "panel-row");
    const text = node("div", "", "influencer-person");
    text.append(avatar(person.name));
    const info = node("div", "", "influencer-info");
    info.append(node("strong", person.name));
    for (const line of lines) info.append(node("small", line));
    text.append(info);
    item.append(text);
    if (action) item.append(action);
    body.append(item);
  }

  function createInterviewQuestion() {
    const source = INTERVIEW_QUESTIONS[Math.floor(Math.random() * INTERVIEW_QUESTIONS.length)];
    const answers = source.answers.slice();
    for (let index = answers.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [answers[index], answers[other]] = [answers[other], answers[index]];
    }
    const bright = Math.random() < 0.5;
    return {question: source.question, answers, conditionLabel: bright ? "상" : "하", conditionBonus: bright ? 1 : 0};
  }

  function finishInterview(score) {
    const business = getBusiness();
    const influencer = activeInfluencer(business);
    if (!influencer || influencer.interviewed || !influencerQuestion) {
      influencerView = "";
      render();
      return;
    }
    const total = Math.max(0, Math.min(3, score + influencerQuestion.conditionBonus));
    const key = total === 3 ? "great" : total === 2 ? "good" : total === 1 ? "fail" : "ruin";
    const result = INTERVIEW_RESULTS[key];
    const before = influencerMultiplier(business);
    let after;
    let bonusCash = 0;
    influencer.interviewed = true;
    if (result.end) {
      business.influencer = null;
      after = 1;
    } else {
      influencer.multiplier = clampMultiplier(before * result.factor);
      after = influencer.multiplier;
    }
    if (result.bonusCash) {
      bonusCash = result.bonusCash;
      business.cash += bonusCash;
    }
    influencerResult = {key, config: result, before, after, bonusCash, name: influencer.name};
    influencerQuestion = null;
    influencerView = "result";
    message = "";
    onChange();
    render();
  }

  function renderInterviewQuestion(business) {
    const influencer = activeInfluencer(business);
    if (!influencer || influencer.interviewed || !influencerQuestion) {
      influencerView = "";
      renderInfluencer(business);
      return;
    }
    body.append(node("p", "오늘 방송 컨디션 · " + influencerQuestion.conditionLabel + " · 답변 점수에 컨디션이 더해져 결과가 갈립니다.", "panel-status"));
    body.append(node("h3", influencerQuestion.question, "influencer-question"));
    const answers = node("div", "", "influencer-answers");
    for (const answer of influencerQuestion.answers) {
      answers.append(button(answer.text, () => finishInterview(answer.score)));
    }
    body.append(answers);
    body.append(button("← 인플루언서로 돌아가기", () => { influencerQuestion = null; influencerView = ""; render(); }));
  }

  function renderInterviewResult() {
    const result = influencerResult;
    if (!result) {
      influencerView = "";
      render();
      return;
    }
    const art = node("div", "", "influencer-art");
    const image = document.createElement("img");
    image.src = result.config.image;
    image.alt = result.config.title;
    art.append(image);
    body.append(art);
    body.append(node("h3", result.config.title, "influencer-verdict"));
    body.append(node("p", "매출 배율 " + formatMultiplier(result.before) + " → " + formatMultiplier(result.after)
      + (result.config.end ? " · " + result.name + " 계약 종료" : "")
      + (result.bonusCash ? " · 보너스 " + formatWon(result.bonusCash) + " 지급" : ""), "panel-status"));
    body.append(button("확인", () => { influencerResult = null; influencerView = ""; render(); }));
  }

  function renderInfluencer(business) {
    if (influencerView === "question") { renderInterviewQuestion(business); return; }
    if (influencerView === "result") { renderInterviewResult(); return; }

    const influencer = activeInfluencer(business);
    if (influencer) {
      body.append(node("p", influencer.name + " 활동 중 · 매출 " + formatMultiplier(influencerMultiplier(business))
        + " · 남은 " + influencerSecondsLeft(influencer) + "초", "panel-status"));
      personRow(personOf(influencer.name), ["인터뷰는 계약당 1회 · 방송 결과가 매출 배율을 바꿉니다"],
        button(influencer.interviewed ? "인터뷰 완료" : "인터뷰 받기", () => {
          influencerQuestion = createInterviewQuestion();
          influencerView = "question";
          message = "";
          render();
        }, Boolean(influencer.interviewed)));
      row("계약 해지", "해지하면 남은 시간의 매출 배율이 바로 사라집니다.", button("해지", () => {
        business.influencer = null;
        update(influencer.name + " 계약을 해지했습니니다.");
      }));
      body.append(node("p", "진행 중인 계약이 끝나거나 해지한 뒤에 다른 후보를 섭외할 수 있습니다.", "panel-status"));
    } else {
      body.append(node("p", "섭외 중인 인플루언서가 없습니다. 아래 후보 중 한 명을 섭외하면 방송에 나가 매출을 올립니다.", "panel-status"));
    }

    for (const candidate of INFLUENCER_CANDIDATES) {
      const person = personOf(candidate.name);
      const affordable = business.cash >= candidate.cost;
      personRow(person, [
        [person.faction, person.role || "직업 미정"].filter(Boolean).join(" · "),
        "매출 +" + Math.round(candidate.bonus * 100) + "% · " + Math.round(candidate.durationMs / 1000) + "초 · " + formatWon(candidate.cost),
      ], button(influencer ? "활동 중" : affordable ? "섭외" : "현금 부족", () => {
        if (activeInfluencer(business)) return;
        buy(candidate.cost, () => {
          business.influencer = {
            name: candidate.name,
            multiplier: clampMultiplier(1 + candidate.bonus),
            expiresAt: Date.now() + candidate.durationMs,
            cost: candidate.cost,
            interviewed: false,
          };
        }, candidate.name + " 섭외 완료 · 매출 +" + Math.round(candidate.bonus * 100) + "% · " + Math.round(candidate.durationMs / 1000) + "초");
      }, Boolean(influencer) || !affordable));
    }
    body.append(node("p", "보유 현금 " + formatWon(business.cash), "panel-status"));
  }

  const renderers = {
    shop: () => body.append(node("p", "상점 상품은 준비 중입니다.", "panel-status")),
    staff: renderStaff, hire: renderHiring, bld: renderBuilding, revenue: renderRevenue, estate: renderEstate,
    market: renderMarket, event: renderEvent, catalog: renderCatalog, influencer: renderInfluencer,
  };

  function render() {
    title.textContent = panelNames[panel];
    body.replaceChildren();
    if (SUMMARY_PANELS.has(panel)) body.append(staffSummaryLine(getBusiness()));
    if (message) {
      const status = node("p", message, "panel-status");
      status.setAttribute("role", "status");
      body.append(status);
    }
    renderers[panel](getBusiness());
  }

  function open(key) {
    if (!renderers[key]) return;
    panel = key;
    characterName = "";
    message = "";
    influencerView = "";
    influencerQuestion = null;
    influencerResult = null;
    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  return {open};
}
