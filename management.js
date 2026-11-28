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
    revenue: "매출 관리",
  };
  let panel = "";
  let faction = "전체";
  let characterName = "";
  let message = "";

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

  function renderHiring(business) {
    body.append(node("p", "채용비 " + formatWon(ECONOMY.hireCost) + " · 보유 현금 " + formatWon(business.cash), "panel-status"));
    for (const person of CHARACTERS.filter(person => person.role && !PRIMARY_RIVALS.some(([name]) => name === person.name))) {
      const hired = business.employees.includes(person.name);
      row(person.name, person.faction + " · " + person.role, button(hired ? "채용 완료" : "채용", () => {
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
    const staffedStores = [...business.floors, ...business.lots.filter(Boolean)].filter(store => store.manager).length;
    const sales = staffedStores * ECONOMY.revenuePerManager;
    body.append(node("p", "건물 가치 " + formatWon(buildingValue(business)) + " · 누적 매출 " + formatWon(business.revenue), "panel-status"));
    for (const [index, floor] of business.floors.entries()) {
      row((index + 1) + "층 · " + floor.shop, floor.manager ? "점장 " + floor.manager : "점장 미배치");
    }
    row("영업 정산", "점장 배치 매장당 " + formatWon(ECONOMY.revenuePerManager) + " · 15초 간격",
      button("매출 받기", () => {
        if (Date.now() - business.lastSale < ECONOMY.salesIntervalMs) {
          update("직전 정산 후 15초가 지나면 다시 받을 수 있어요.");
          return;
        }
        business.cash += sales;
        business.revenue += sales;
        business.lastSale = Date.now();
        update(formatWon(sales) + " 정산 완료");
      }, sales === 0));
    body.append(button("점장 배치", () => open("staff")));
  }

  function renderRevenue(business) {
    const stores = [
      ...business.floors.map((floor, index) => ({store: floor, label: (index + 1) + "층 · " + floor.shop})),
      ...business.lots.flatMap((lot, index) => lot?.shop ? [{store: lot, label: LOT_NAMES[index] + " · " + lot.shop}] : []),
    ];
    const staffedStores = [...business.floors, ...business.lots.filter(Boolean)].filter(store => store.manager).length;
    const sales = staffedStores * ECONOMY.revenuePerManager;
    body.append(node("p", "누적 매출 " + formatWon(business.revenue) + " · 이번 정산 " + formatWon(sales), "panel-status"));
    for (const {store, label} of stores) {
      row(label, store.manager
        ? "점장 " + store.manager + " · 매출 " + formatWon(ECONOMY.revenuePerManager)
        : "점장 미배치 · 매출 " + formatWon(0));
    }
    row("영업 정산", "점장 배치 매장당 " + formatWon(ECONOMY.revenuePerManager) + " · 15초 간격",
      button("매출 받기", () => {
        if (Date.now() - business.lastSale < ECONOMY.salesIntervalMs) {
          update("직전 정산 후 15초가 지나면 다시 받을 수 있어요.");
          return;
        }
        business.cash += sales;
        business.revenue += sales;
        business.lastSale = Date.now();
        update(formatWon(sales) + " 정산 완료");
      }, sales === 0));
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

  const renderers = {
    shop: () => body.append(node("p", "상점 상품은 준비 중입니다.", "panel-status")),
    staff: renderStaff, hire: renderHiring, bld: renderBuilding, revenue: renderRevenue, estate: renderEstate,
    market: renderMarket, event: renderEvent, catalog: renderCatalog,
  };

  function render() {
    title.textContent = panelNames[panel];
    body.replaceChildren();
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
    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  return {open};
}
