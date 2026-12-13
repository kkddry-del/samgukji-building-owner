"use strict";

/* =========================================================
   명물 관리 패널 — 내 명물(장착된 것)과 전체 66종 목록
   아이템 데이터는 items.js의 FAMOUS_ITEMS, 장착 상태는 business.famousItems
   ({ "장착한 장수": "명물 주인 장수" })를 그대로 읽는다. 제작 기록은 business.craftedFamous에 보관한다.
   관리 패널의 열기·닫기 구조는 management.js의 open()/data-nav를 그대로 쓴다.
   ========================================================= */

let famousPanelGrade = "전체";
let famousPanelQuery = "";

/* 장착 상태 → [{ character, item }] — 장수 이름 순서는 저장된 순서대로. */
function famousEquippedList(business) {
  const map = business && typeof business.famousItems === "object" && business.famousItems
    ? business.famousItems : {};
  const list = [];
  for (const [character, owner] of Object.entries(map)) {
    const item = famousItemOf(owner);
    if (item) list.push({character, item});
  }
  return list;
}

/* 명물 주인 이름 → 그 명물을 지금 장착한 장수 이름 (없으면 "") */
function famousWearerOf(business, owner) {
  const map = business && typeof business.famousItems === "object" && business.famousItems
    ? business.famousItems : {};
  if (map[owner] === owner) return owner;
  for (const [character, itemOwner] of Object.entries(map)) {
    if (itemOwner === owner) return character;
  }
  return "";
}

function famousItemMatches(item, grade, query) {
  if (grade !== "전체" && item.grade !== grade) return false;
  const text = query.trim().toLowerCase();
  if (!text) return true;
  const haystack = [item.name, item.owner, item.faction, item.desc].join(" ").toLowerCase();
  return haystack.includes(text);
}

function renderFamousPanel({business, body, node, openProfile, onCraft, recipeFor}) {
  if (!Array.isArray(business.craftedFamous)) business.craftedFamous = [...new Set(Object.values(business.famousItems || {}))];
  const equipped = famousEquippedList(business);
  const total = FAMOUS_ITEMS.length;

  /* ---------- 요약 ---------- */
  const summary = node("p", "", "panel-status famous-summary");
  summary.setAttribute("role", "status");
  function refreshSummary() {
    summary.textContent = "제작 완료 " + business.craftedFamous.length + "종 / 전체 " + total + "종 · 텃밭 작물은 보유/필요 수량입니다. 제작 시 작물과 비용이 차감됩니다.";
  }
  refreshSummary();
  body.append(summary);

  /* ---------- 1. 내 명물 ---------- */
  body.append(node("h3", "장착 중인 명물 " + equipped.length + "종", "panel-section-title"));
  if (equipped.length) {
    const grid = node("div", "", "famous-owned-grid");
    for (const {character, item} of equipped) {
      const card = node("button", "", "famous-owned-card");
      card.type = "button";
      card.setAttribute("data-owner", item.owner);
      card.setAttribute("aria-label", item.name + " · " + item.grade + " · " + character + " 장착 · 프로필 열기");
      card.title = item.name + " · " + item.grade;
      const image = document.createElement("img");
      image.src = famousItemImage(item);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      image.className = "g-" + famousGradeClass(item.grade);
      const info = node("span", "", "fim-body");
      const title = node("span", "", "fim-name");
      title.textContent = item.name;
      const meta = node("span", "", "fim-meta");
      meta.textContent = character + " 장착";
      const bonus = node("span", "", "fim-bonus");
      bonus.textContent = famousBonusText(item);
      info.append(title, meta, bonus, bondLine(node, item, character));
      card.setAttribute("aria-label", card.getAttribute("aria-label") + " · " + bonus.textContent + " · " + bondText(item, character));
      const side = node("span", "", "fim-side");
      side.append(node("em", item.grade, "item-grade g-" + famousGradeClass(item.grade)));
      card.append(image, info, side);
      card.addEventListener("click", () => openProfile(character, card));
      grid.append(card);
    }
    body.append(grid);
  } else {
    body.append(node("p", "아직 장착한 명물이 없습니다. 텃밭 수확물과 제작비가 필요합니다.",
      "panel-status famous-empty"));
  }

  /* ---------- 2. 전체 66종 ---------- */
  body.append(node("h3", "전체 " + total + "종", "panel-section-title"));

  const filters = node("div", "", "famous-filters");
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "명물 등급");
  for (const grade of ["전체", ...FAMOUS_GRADES]) {
    const chip = node("button", grade, "famous-filter");
    chip.type = "button";
    chip.setAttribute("data-panel-grade", grade);
    chip.setAttribute("aria-pressed", String(famousPanelGrade === grade));
    filters.append(chip);
  }
  body.append(filters);

  const search = node("label", "", "famous-search");
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = "이름·장수·세력으로 찾기";
  input.setAttribute("aria-label", "명물 검색");
  input.value = famousPanelQuery;
  input.autocomplete = "off";
  search.append(input);
  body.append(search);

  const countLine = node("p", "", "famous-count");
  countLine.setAttribute("role", "status");
  body.append(countLine);

  const refreshers = new Set();
  const list = node("ul", "", "famous-list");
  for (const item of FAMOUS_ITEMS) {
    const wearer = famousWearerOf(business, item.owner);
    const row = node("li", "");
    const open = node("button", "", "famous-item-row");
    open.type = "button";
    open.setAttribute("data-owner", item.owner);
    open.setAttribute("data-grade", item.grade);
    open.setAttribute("data-search", [item.name, item.owner, item.faction, item.desc].join(" ").toLowerCase());
    open.setAttribute("aria-label", item.name + " · " + item.grade + " · " + item.owner + "(" + item.faction + ") · "
      + (wearer ? wearer + " 장착" : "미장착") + " · 프로필 열기");
    const image = document.createElement("img");
    image.src = famousItemImage(item);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    const info = node("span", "", "fim-body");
    const name = node("span", "", "fim-name");
    name.textContent = item.name;
    const meta = node("span", "", "fim-meta");
    meta.textContent = item.owner + " · " + item.faction;
    const bonus = node("span", "", "fim-bonus");
    bonus.textContent = famousBonusText(item);
    info.append(name, meta, bonus, bondLine(node, item, wearer));
    open.setAttribute("aria-label", open.getAttribute("aria-label") + " · " + bonus.textContent + " · " + bondText(item, wearer));
    const side = node("span", "", "fim-side");
    side.append(node("em", item.grade, "item-grade g-" + famousGradeClass(item.grade)));
    const state = node("span", "", "fim-equip" + (wearer ? " on" : ""));
    state.textContent = wearer ? "장착: " + wearer : "미장착";
    side.append(state);
    open.append(image, info, side);
    open.addEventListener("click", () => openProfile(item.owner, open));
    row.append(open);
    if (recipeFor && onCraft && !business.craftedFamous.includes(item.owner)) {
      const readyLabel = open.getAttribute("aria-label");
      open.disabled = true;
      open.setAttribute("aria-label", item.name + " · 미제작");
      image.style.filter = "grayscale(1)";
      state.textContent = "미제작";
      const {cost, parts} = recipeFor(item);
      const details = node("span", "", "craft-details");
      const craft = node("button", "", "famous-craft");
      const icon = node("span", "", "craft-hammer");
      icon.setAttribute("aria-hidden","true");
      craft.append(icon, node("span","제작"));
      const lines = parts.map(() => node("span",""));
      const price = node("b", cost/10000 + "만 원");
      details.append(...lines,price);
      const refresh = () => {
        const shortages = [];
        parts.forEach((p,i) => {
          const have = Number(business.gardenHarvest?.[p.key]) || 0;
          lines[i].textContent = p.name + " " + have + "/" + p.qty;
          lines[i].className = have < p.qty ? "short" : "";
          if (have < p.qty) shortages.push(p.name);
        });
        price.className = business.cash < cost ? "short" : "";
        if (business.cash < cost) shortages.push("자금");
        state.textContent = shortages.length ? "재료·비용 확인" : "제작 가능";
      };
      refreshers.add(refresh);
      refresh();
      craft.type = "button";
      craft.setAttribute("aria-label", item.name + " 제작");
      craft.addEventListener("click", () => {
        if (!onCraft(item)) {
          refresh();
          state.textContent = business.cash < cost ? "자금 부족" : "수확물 부족";
          return;
        }
        refreshers.delete(refresh);
        details.remove();
        for (const update of refreshers) update();
        image.style.filter = "";
        open.disabled = false;
        open.setAttribute("aria-label", readyLabel);
        state.textContent = "미장착";
        craft.remove();
        refreshSummary();
        open.focus({preventScroll:true});
      });
      row.append(craft, details);
    }
    list.append(row);
  }
  body.append(list);

  /* ---------- 거르기 — 다시 그리지 않고 행만 숨긴다(검색어 초점 유지) ---------- */
  function applyFilter() {
    let shown = 0;
    for (const row of list.children) {
      const open = row.firstElementChild;
      const item = famousItemOf(open.getAttribute("data-owner"));
      const ok = item && famousItemMatches(item, famousPanelGrade, famousPanelQuery);
      row.hidden = !ok;
      if (ok) shown += 1;
    }
    countLine.textContent = shown + "종 표시" + (shown !== FAMOUS_ITEMS.length ? " · 전체 " + FAMOUS_ITEMS.length + "종" : "");
  }

  for (const chip of filters.children) {
    chip.addEventListener("click", () => {
      famousPanelGrade = chip.getAttribute("data-panel-grade");
      for (const other of filters.children) other.setAttribute("aria-pressed", String(other === chip));
      applyFilter();
    });
  }
  input.addEventListener("input", () => {
    famousPanelQuery = input.value;
    applyFilter();
  });
  applyFilter();
}
