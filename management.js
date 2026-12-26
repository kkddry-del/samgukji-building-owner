"use strict";

const ECONOMY = {
  /* 시작 현금 — 현민 님 2026-12-01: "시작금액 좀 올려줄래? 지금 이 금액으로 뭐 할 수 있는지
     아무것도 없어" → 5천만 원으로는 증축·업종 변경·인테리어까지 붙이면 금방 바닥나고,
     이어 "5억으로 해줘, 5억"으로 확정해 5억 원으로 올렸다.
     2026-12-18 밤 현민 님이 다시 "시작금은 그대로" — 시작 현금은 5억 원 그대로 둔다. */
  cash: 500_000_000,
  /* 시작 대출금 — 2026-12-18 밤 현민 님 "대출금이 1억이 있는 상태로 시작하자".
     새 게임은 은행에 1억 빚이 잡힌 채로 시작한다(이자·상한은 BANK가 굴린다). */
  startLoan: 100_000_000,
  buildingValue: 320_000_000,
  hireCost: 500_000,
  scoutMultiplier: 1.5,
  staffHireCost: 500_000,
  lotCost: 3_000_000,
  buildCost: 2_000_000,
  /* 2026-12-26 현민 님 — 층 증축 비용을 층별로 올린다: 2→3층 3,000만 · 3→4층 4,000만 · 4→5층 5,000만.
     (2층은 원래 있는 층이라 1→2층 증축은 없다 — 코드상 1층에서 불릴 때만 쓰는 안전 폴백 2,000만) */
  expansionCost: 20_000_000,
  expansionCostByFloor: {2: 30_000_000, 3: 40_000_000, 4: 50_000_000},
  /* 층 증축 공사 시간 — 2026-12-10 현민 님 통화: "층수 올릴 때 바로. 한 층 올릴 때마다
     일정 시간을 둬서, 그 공사하는 애니메이션이 나왔으면 좋겠거든." ("아, 10초, 10초, 10초.")
     이 한 값만 바꾸면 공사 연출 길이·버튼 카운트·완공 시각이 함께 따라간다.
     (지금은 테스트용 10초 — 최종값이 정해지면 여기 숫자만 고친다) */
  buildMs: 10_000,
  /* 업종 변경비 — 영업 중인 층의 간판·업종만 바꾸는 값(개업비와 별도). */
  renovationCost: 1_000_000,
  revenuePerManager: 5_000,
  /* ── 텃밭 밭 칸 (현민 님 2026-12-16) ──────────────────────────
     "밭 하나는 미리 갖고 시작" · "누르면 매입이나 임대… 하면 그때부터 밭이 생기는 걸로"
     · gardenPlotBuy     매입 — 한 칸을 영구히 산다 (2026-12-18 현민 님 "매입 1,000만 원으로 가자")
        전에는 50만이었는데 임대(보증금 20만)와 차이가 거의 안 나서 20배로 올렸다.
     · gardenPlotDeposit 임대 — 계약할 때 내는 보증금 (그대로 20만)
     · gardenPlotRent    임대 — 매달 정산에서 빠지는 임대료(임대한 칸 수만큼)
     · gardenBedsMax     밭 자리 수(2열 × 4행 = 8칸)
     숫자를 바꾸면 화면 금액·정산이 이 한 곳을 따라간다. */
  gardenPlotBuy: 10_000_000,
  /* 2026-12-19 — 조조 조력자 퀘스트(6장)의 '텃밭 2칸 추가 매입' 칸값.
     조조의 조건을 채우는 칸(추가 매입 2칸)에만 이 값을 쓴다 — 기본 매입가 칸과 임대는 카운트하지 않는다. */
  gardenPlotBuyJojo: 30_000_000,
  gardenPlotDeposit: 200_000,
  gardenPlotRent: 30_000,
  gardenBedsMax: 8,
  salesIntervalMs: 5_000,
  visitBonus: 500_000,   /* 2026-12-25 현민 님 — 회식비 지급 50만원(예전 10만원) */
  /* 월급 — 직급마다 기본값. 직원 관리에서 [월급인상]을 누르면 10% 오르고,
     오른 만큼(한 달치)을 그 자리에서 지급한다. 인상은 그 직원의 사기를 올려
     그 사람이 맡은 매장 매출이 조금씩 오른다(PAYROLL_BONUS_STEP). */
  salary: {manager: 600_000, vice: 400_000, staff: 300_000},
  /* 최대 층수 — 2026-12-02 현민 님: "5층으로만 바꿔줘" → 3층 건물에 4·5층 두 층까지 증축한다. */
  maxFloors: 5,
  /* 인테리어 세트 3단계 — 가구 하나하나 배치 대신 바닥·조명·가구를 세트로 올린다.
     · cost  그 단계로 올릴 때 내는 값(1단계는 기본 제공)
     · boost 이 층 매출에 더해지는 비율(0.25 = +25%)
     · guest 이 층 인기(손님 수)에 더해지는 점수 */
  interiorLevels: [
    {level: 1, key: "basic", name: "기본", cost: 0, boost: 0, guest: 0},
    {level: 2, key: "modern", name: "모던", cost: 1_500_000, boost: 0.25, guest: 8},
    {level: 3, key: "premium", name: "프리미엄", cost: 3_000_000, boost: 0.6, guest: 16},
  ],
};

/* ── 근처 텃밭·논밭 — 부동산에서 임대하거나 사는 땅 (2026-12-15 현민 님) ─────────
   현민 님 통화: "그리고 부동산 버튼에서. 근처 텃밭. 논밭. 임대나 구매가 가능하게 해줄래? 땅을."
   · 부동산 창과 부동산·지도 창 **아래에 같은 목록**이 붙는다(두 버튼이 모두 부동산을 연다).
   · 사면 그 땅의 밭칸이 텃밭에 영구히 붙고, 빌리면 한 달 동안만 붙는다.
   · 임대료는 **선불 한 달치** — 세금·관리비와 같은 실제 달력 기준(12월 15일 ~ 1월 14일).
     기간이 끝나면 밭칸이 잠기고 [한 달 연장]을 눌러야 다시 쓴다 — 화면을 안 볼 때
     돈이 저절로 빠져나가는 일이 없게 하려고 자동 갱신은 두지 않았다.
   · 저장본 business.nearbyLand = {owned: [땅 id], leased: {땅 id: 만료 시각}}
     — 예전 저장본엔 이 칸이 없으므로 언제나 빈 값으로 읽는다(깨지지 않는다).
   · 값: 부지 매입 300만·증축 400만, 점장 월급 60만·관리비 9만, 채소 1개 3,000원이 기준이다.
     임대료는 매매가의 10분의 1로 두어 "열 달이면 값"이 되고 암산도 쉽다. */
const NEARBY_LANDS = [
  {id: "sangdaewon", name: "상대원 텃밭", kind: "텃밭", where: "상대원동 · 걸어서 10분", plots: 1,
    buy: 900_000, rent: 90_000, trait: "자그마한 밭 한 칸 · 처음 빌려 볼 땅"},
  {id: "seongnam-paddy", name: "성남 들논", kind: "논", where: "성남동 · 자전거로 15분", plots: 1,
    buy: 1_500_000, rent: 150_000, trait: "물을 대는 논 한 칸 · 배추가 잘 큼"},
  {id: "wirye", name: "위례 밭", kind: "텃밭", where: "위례 · 차로 20분", plots: 2,
    buy: 3_000_000, rent: 300_000, trait: "두 칸 · 부지 한 칸과 같은 값"},
  {id: "pangyo", name: "판교 논밭", kind: "논밭", where: "판교 · 차로 25분", plots: 2,
    buy: 4_500_000, rent: 450_000, trait: "논·밭 두 칸 · 물길이 좋아 자람이 고름"},
  {id: "moran", name: "모란 들판", kind: "들판", where: "모란 · 차로 30분", plots: 3,
    buy: 7_500_000, rent: 750_000, trait: "세 칸 · 한 번에 많이 거두는 들판"},
];

/* 텃밭 장면에 원래 있는 밭 4구획 — 근처 땅의 밭칸은 이 뒤(4번)부터 이어진다. */
const GARDEN_BASE_BEDS = 4;

/* 땅 종류별 이름 — 목록·텃밭 타일이 함께 쓴다. */
const LAND_PLOT_NAME = {텃밭: "밭", 논: "논", 논밭: "논밭", 들판: "들판"};
function nearbyLandPlotText(land) {
  return (LAND_PLOT_NAME[land.kind] || "밭") + " " + land.plots + "칸";
}

/* 저장본 읽기 — 없거나 이상하면 빈 장부로 돌려준다. */
function nearbyLandRecord(business) {
  const raw = business && typeof business === "object" ? business.nearbyLand : null;
  const owned = Array.isArray(raw && raw.owned)
    ? raw.owned.filter(id => NEARBY_LANDS.some(land => land.id === id)) : [];
  const leased = {};
  const savedLeases = raw && raw.leased && typeof raw.leased === "object" ? raw.leased : {};
  for (const land of NEARBY_LANDS) {
    const until = Number(savedLeases[land.id]);
    if (Number.isFinite(until) && until > 0 && !owned.includes(land.id)) leased[land.id] = until;
  }
  return {owned: owned, leased: leased};
}

/* 땅 하나가 지금 어느 상태인지 — none(미보유) · owned(보유) · leased(임대중) · expired(임대 만료) */
function nearbyLandStatus(business, landOrId) {
  const id = typeof landOrId === "string" ? landOrId : landOrId && landOrId.id;
  const record = nearbyLandRecord(business);
  if (record.owned.includes(id)) return {state: "owned", until: 0};
  const until = record.leased[id] || 0;
  if (!until) return {state: "none", until: 0};
  return {state: until > Date.now() ? "leased" : "expired", until: until};
}

/* 이 땅의 밭칸을 지금 쓸 수 있는가 — 샀거나, 임대 기간이 남아 있어야 한다. */
function nearbyLandUsable(business, landOrId) {
  const state = nearbyLandStatus(business, landOrId).state;
  return state === "owned" || state === "leased";
}

/* 근처 땅이 텃밭에 더하는 밭칸 수(= 산 땅 + 빌린 땅의 칸 합계) */
function nearbyLandPlotCount() {
  return NEARBY_LANDS.reduce((sum, land) => sum + land.plots, 0);
}
function gardenBedCount() {
  return GARDEN_BASE_BEDS + nearbyLandPlotCount();
}

/* 땅 id + 몇 번째 칸 → 텃밭 밭 번호(0부터). 목록 순서가 고정이라 저장본에도 그대로 맞는다. */
function nearbyLandBedIndex(landId, plotNo = 1) {
  let offset = GARDEN_BASE_BEDS;
  for (const land of NEARBY_LANDS) {
    if (land.id === landId) return offset + Math.max(0, Math.min(land.plots - 1, Math.round(plotNo) - 1));
    offset += land.plots;
  }
  return -1;
}

/* 밭 번호 → 그 밭이 속한 땅(원래 텃밭 4칸이면 null) */
function nearbyLandOfBed(bedIndex) {
  const index = Number(bedIndex);
  if (!Number.isFinite(index) || index < GARDEN_BASE_BEDS) return null;
  for (const land of NEARBY_LANDS) {
    for (let i = 0; i < land.plots; i++) {
      if (nearbyLandBedIndex(land.id, i + 1) === index) return {land: land, plotNo: i + 1};
    }
  }
  return null;
}

/* 그 밭칸을 지금 쓸 수 있는가 — 원래 텃밭 4칸은 늘 쓸 수 있다. */
function nearbyLandBedUsable(business, bedIndex) {
  const owner = nearbyLandOfBed(bedIndex);
  return owner ? nearbyLandUsable(business, owner.land) : true;
}

/* 한 달 뒤 — 실제 달력 기준(1월 31일에서 한 달 뒤는 2월 말). */
function addOneMonth(timestamp) {
  const date = new Date(Number(timestamp) || Date.now());
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + 1);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, last));
  return date.getTime();
}
function nearbyLandDateText(timestamp) {
  const date = new Date(Number(timestamp) || Date.now());
  return (date.getMonth() + 1) + "월 " + date.getDate() + "일";
}
function nearbyLandPeriodText(from, until) {
  return nearbyLandDateText(from) + " ~ " + nearbyLandDateText(until) + " (한 달)";
}
/* 남은 기간 — 12시간 남음 / 3일 남음 / 오늘까지 */
function nearbyLandLeftText(until) {
  const left = Math.max(0, Number(until) - Date.now());
  if (!left) return "오늘까지";
  const hours = Math.floor(left / 3600000);
  if (hours < 1) return Math.max(1, Math.floor(left / 60000)) + "분 남음";
  if (hours < 24) return hours + "시간 남음";
  return Math.floor(hours / 24) + "일 남음";
}

/* 텃밭 타일·부동산 목록이 함께 쓰는 땅 그림 — 흙·이랑 느낌의 작은 일러스트.
   논은 물이 고인 이랑, 들판은 넓게 뻗은 이랑으로 조금 다르게 그린다. */
function nearbyLandArtSvg(kind) {
  const wet = kind === "논" || kind === "논밭";
  const wide = kind === "들판";
  const rows = wide ? 5 : 4;
  let furrows = "";
  for (let i = 0; i < rows; i++) {
    const y = 20 + i * (wide ? 7 : 8);
    furrows += '<path d="M6 ' + y + 'H58" stroke="' + (wet ? "#5d7f56" : "#7a4f2a")
      + '" stroke-width="' + (wide ? 2.6 : 3.2) + '" stroke-linecap="round" opacity="'
      + (wet ? ".85" : ".75") + '"/>';
    if (wet) furrows += '<path d="M6 ' + (y + 3) + 'H58" stroke="#79b3c8" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>';
  }
  const sprouts = [[17, 30], [32, 38], [47, 26]].map(([x, y], i) =>
    '<g transform="translate(' + x + ' ' + y + ')">'
    + '<path d="M0 0V-9" stroke="#4c7233" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M0-6C-5-6-7-10-7-10C-3-11-1-9 0-7" fill="#79b262"/>'
    + '<path d="M0-8C5-8 7-12 7-12C3-13 1-11 0-9" fill="#8fc274"/>'
    + '</g>');
  return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'
    + '<rect x="2" y="6" width="60" height="52" rx="9" fill="' + (wet ? "#8fae7a" : "#c8a76f") + '"/>'
    + '<rect x="6" y="14" width="52" height="42" rx="6" fill="' + (wet ? "#6f5236" : "#8a5c32") + '"/>'
    + furrows + sprouts.join("")
    + '<path d="M4 14h56" stroke="#a87c46" stroke-width="3.4" stroke-linecap="round"/>'
    + '<path d="M4 54h56" stroke="#a87c46" stroke-width="3.4" stroke-linecap="round"/>'
    + '</svg>';
}

/* 프로필 팝업·도감 상세의 능력치 줄 — 순서와 이름을 한 곳에서 정한다.
   characters.js의 stats 키(diligence·skill·chemistry·reputation)와 짝을 이룬다. */
const STAT_ROWS = [
  ["diligence", "성실성"],
  ["skill", "기술"],
  ["chemistry", "직원과의 케미"],
  ["reputation", "평판"],
];
const STAT_LABELS = Object.fromEntries(STAT_ROWS.map(([key, label]) => [key, label]));

/* ── 직급별 기본 능력치 구간 (현민 님 2026-12-13) ─────────────────────────
   "직원은 점장에 비해 능력치 낮춰주고 알바는 더 낮춰줘 나중에 승급하면
    능력치 올라가게 바꿔주게"
   · 알바·직원·점장이 모두 60~70대로 비슷하게 나오던 것을 직급마다 구간으로 나눈다.
   · 한 사람의 개성(이름 시드, 장수는 도감 능력치)은 그대로 두고 그 구간 안에 앉힌다 —
     승급해 직급이 오르면 같은 개성이 더 높은 구간으로 옮겨 가 한 번에 크게 오른다.
   · 레벨 보정(staffLevelStatBonus)은 이 위에 더한다 — 일한 만큼 조금씩.
   · 상태창·매장 안 이름줄·직원 채용 카드·채용비 등급이 모두 이 한 벌의 숫자를 쓴다. */
const STAT_BANDS = {
  manager: {min: 65, max: 85},
  vice: {min: 52, max: 70},
  staff: {min: 38, max: 55},
  part: {min: 22, max: 38},
};
/* 직책(점장·부점장)과 사원·알바 구간의 이름 — 등급 이름은 RANK_TITLES 한 표가 정한다. */
const STAT_BAND_LABELS = {manager: "점장", vice: "부점장", staff: "사원", part: "알바"};

/* 이름과 항목에서 뽑는 0~1 개성값 — 같은 이름이면 언제나 같은 값이 나온다. */
function statTalentSeed(name, key) {
  let hash = 2166136261;
  for (const ch of String(name || "") + "|" + key) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619) >>> 0;
  }
  return (hash % 1009) / 1009;
}

/* 그 사람을 그 직급 구간 안에 앉힌 기본 능력치.
   장수는 도감 능력치를 개성으로 쓴다(도감 40점 = 구간 아래끝, 100점 = 구간 위끝).
   승급 등급(grade)을 넘기면 등급만큼 네 항목에 같은 점수를 더한다 — 급여 등급이 오르면
   능력치도 오른다는 2026-12-15 규칙(RANK_UP.statAdd)의 한 곳이다. */
function gradeStatsOf(name, rank, person, grade) {
  const band = STAT_BANDS[rank] || STAT_BANDS.staff;
  const add = typeof rankUpStatAdd === "function" ? rankUpStatAdd(grade) : 0;
  const out = {};
  for (const [key] of STAT_ROWS) {
    const raw = Number(person?.stats?.[key]);
    const talent = Number.isFinite(raw)
      ? Math.max(0, Math.min(1, (raw - 40) / 60))
      : statTalentSeed(name, key);
    out[key] = Math.max(1, Math.min(100, Math.round(band.min + talent * (band.max - band.min)) + add));
  }
  return out;
}

/* "점장 기본 65~85" — 상태창 머리말에 쓴다. */
function statBandText(rank) {
  const band = STAT_BANDS[rank] || STAT_BANDS.staff;
  return (STAT_BAND_LABELS[rank] || "직원") + " 기본 " + band.min + "~" + band.max;
}

/* 직업 표기 — 데이터에는 "예전 ○○"로 들어 있지만 화면에서는 한 글자만 "전 ○○"로 쓴다.
   (예: "예전 경호업체 사장" → "전 경호업체 사장") */
function roleText(role) {
  return String(role || "").replace(/^예전\s+/, "전 ");
}

/* "전"만 따로 떼어 두는 버전 — 채용 카드에서 이 한 글자만 명조체로 다르게 쓴다. */
function roleParts(role) {
  const match = String(role || "").match(/^예전\s+(.*)$/);
  if (match) return {former: "전", rest: match[1]};
  return {former: "", rest: String(role || "")};
}

/* 세력 엠블럼 — 글자 대신 그림만 남깁니다. 점장 채용 카드의 이름·설명 아래 작게 들어가고,
   색과 문양으로 세력을 구분합니다(위 왕관 · 촉 잎 · 오 물결 · 군웅 별).
   그라데이션은 index.html의 .faction-mark-defs에 한 번만 정의되어 있습니다. */
const FACTION_MARKS = {
  "위": {
    gradient: "fm-wei", rim: "#e4ebfa",
    glyph: '<path d="M6.3 9 8.5 15.4h7L17.7 9l-3.4 2.3L12 7.1 9.7 11.3Z" fill="#f2f7ff"/>'
      + '<path d="M8.5 16.4h7" stroke="#f2f7ff" stroke-width="1.5" stroke-linecap="round"/>',
  },
  "촉": {
    gradient: "fm-shu", rim: "#efcf84",
    glyph: '<path d="M12 4.9c3.4 2.7 5 5.6 5 8.3 0 2.8-2.2 5-5 5s-5-2.2-5-5c0-2.7 1.6-5.6 5-8.3Z" fill="#e8fcf1"/>'
      + '<path d="M12 8.2v9.4" stroke="#1c7a4e" stroke-width="1.2" stroke-linecap="round"/>',
  },
  "오": {
    gradient: "fm-wu", rim: "#f2d68f",
    glyph: '<path d="M5 10.6c2.3-2.6 4.7-2.6 7 0s4.7 2.6 7 0" fill="none" stroke="#fff0e2" stroke-width="2.1" stroke-linecap="round"/>'
      + '<path d="M5 15.2c2.3-2.6 4.7-2.6 7 0s4.7 2.6 7 0" fill="none" stroke="#ffd8c2" stroke-width="2.1" stroke-linecap="round"/>',
  },
  "군웅": {
    gradient: "fm-hero", rim: "#e9cb85",
    glyph: '<path d="M12 4.6l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2Z" fill="#fbf1ff"/>'
      + '<circle cx="12" cy="12" r="1.3" fill="#5b2f9e"/>',
  },
};

/* 세력 마크 SVG 문자열 — 글이 아니라 그림이라 스크린리더에는 "위 세력"처럼 이름을 준다. */
function factionMarkSVG(faction) {
  const mark = FACTION_MARKS[faction];
  if (!mark) return "";
  return '<svg class="faction-mark" viewBox="0 0 24 24" role="img" aria-label="' + faction + ' 세력">'
    + '<circle cx="12" cy="12" r="11.1" fill="none" stroke="rgba(34,27,21,.34)" stroke-width="1.6"/>'
    + '<circle cx="12" cy="12" r="10.1" fill="url(#' + mark.gradient + ')" stroke="' + mark.rim + '" stroke-width="1.4"/>'
    + '<circle cx="12" cy="12" r="8.4" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".75"/>'
    + mark.glyph
    + '</svg>';
}

/* 명물 아이템(보물) — 장수마다 하나씩, 데이터는 items.js의 FAMOUS_ITEMS에 있다.
   business.famousItems = { "장수이름": "명물 주인 이름" } 한 칸씩만 두고,
   기본 보정과 일치하는 주인의 인연을 장착 중에만 계산한다. */
function famousEquipped(business, owner) {
  const itemOwner = business?.famousItems?.[owner];
  return famousItemOf(itemOwner);
}

function famousGradeClass(grade) {
  /* 스토리 등급 — 2026-12-18 현민 님 "증거 3종을 스토리 등급으로". CSS 는 .g-story(청록+금테). */
  return grade === "전설" ? "legend" : grade === "희귀" ? "rare"
    : grade === "스토리" ? "story" : "normal";
}

/* 「직원과의 케미 +8 · 평판 +6」 — 장착 카드·아이템 셀·스크린리더 이름에 같이 쓴다. */
function famousBonusText(item) {
  const parts = [];
  for (const [key, value] of Object.entries(item?.stats || {})) {
    if (Number(value) > 0) parts.push((STAT_LABELS[key] || key) + " +" + value);
  }
  return parts.join(" · ");
}

function bondText(item, wearer) {
  const effect = item.bond === "sales" ? "매출 +3%" :
    (item.bond === "chemistry" ? "케미" : STAT_LABELS[item.bond]) + " +3";
  return "인연 · " + item.owner + " 장착 시 " + effect + (wearer === item.owner ? " ✓ 적용 중" : "");
}

function bondLine(node, item, wearer) {
  return node("small", bondText(item, wearer), "item-bond" + (wearer === item.owner ? " active" : ""));
}

function withFamousStats(stats, item, wearer) {
  const result = {...stats};
  if (!item) return result;
  for (const [key, value] of Object.entries(item.stats)) result[key] = (result[key] || 0) + value;
  if (item.owner === wearer && item.bond !== "sales") result[item.bond] = (result[item.bond] || 0) + 3;
  return result;
}

function bondSalesMultiplier(business, store) {
  let count = 0;
  for (const name of new Set([store.manager, viceManagerOf(store)])) {
    const item = name && famousEquipped(business, name);
    if (item && item.owner === name && item.bond === "sales") count++;
  }
  return 1 + count * 0.03;
}

const START_FLOOR_SHOPS = ["", ""];

/* 새 게임 — 두 층(1·2층) 모두 미분양(공실)이다.
   shop이 빈 문자열인 층이 미분양이고, 상점 패널에서 업종을 골라 개업하면 채워진다.
   (건물 2칸은 매매대금에 포함되어 늘 있는 칸이다) */

/* 미분양 층에 표시할 초기 업종 선택값. */
/* 2026-12-14 현민 님 — 「사무실」 업종을 「광고회사」로 바꿨다.
   (건물주 본인의 사무실·사장실은 업종이 아니라 interior의 mode="office"라 그대로다.) */
/* 2026-12-14 현민 님 "매장 종류좀 늘려볼까 개업할 수 있는 매장 종류"
   → 1차로 베이커리 · 치킨·호프 · PC방, 2차로 헬스·필라테스 · 스터디카페 · 펫샵을 더했다(기존 6업종 + 6 = 12업종).
   업종마다 인테리어 3단계 그림(assets/interiors/{art}[-t2/-t3].webp)과
   고객 불평·행인 대사·현수막 문구가 있다(interior.js · ambient.js · promo-banner.js). */
const FLOOR_SHOPS = ["카페", "광고회사", "편의점", "배달 전문점", "뷰티 스토어", "약국",
  "베이커리", "치킨·호프", "PC방", "헬스·필라테스", "스터디카페", "펫샵"];
const FLOOR_DEFAULT_SHOP = {1: "편의점", 2: "카페", 3: "광고회사"};

/* 2026-12-21 현민 님 — "1층 개업은 편의점으로 고정해줘 나중에 폐업하고 다른 업종 개업도
   가능하게 만들건데 일단은 1층이 편의점으로 디자인돼 있어서 편의점으로 고정하는 게 좋을 거 같아".
   · 1층 미분양 개업 화면(건물 관리·층 내부)은 편의점만 보여 주고 선택을 막는다(disabled).
   · 개업 처리(openVacantFloor)도 1층에 다른 업종이 들어오지 않게 막는다.
   · 나중에 폐업 뒤 다른 업종 재개업을 허용할 땐 이 함수가 "" 를 돌려주게 바꾸면 된다.
     (다른 층과 12개 업종 데이터는 그대로 둔다.) */
function fixedShopForFloor(level) {
  return Math.floor(Number(level) || 0) === 1 ? "편의점" : "";
}

/* ── 업종별 정보 — 개업 화면에서 한 줄로 보여 주고, 매출 계산이 이 값을 쓴다 ──
   · trait  그 업종의 성격 한 줄(업종을 고르면 개업 버튼 위에 뜬다)
   · cost   개업비 — 지금은 12업종 모두 ECONOMY.buildCost(200만 원)로 똑같다
   · income 정산 한 번(salesIntervalMs)의 기본 매출 — 모두 ECONOMY.revenuePerManager(5,000원)
   새 업종이 기존 업종보다 유리하지 않게 같은 값으로 맞췄다. 업종마다 다르게 하고
   싶으면 이 표의 숫자만 고치면 개업 화면·층 카드·정산이 함께 따라간다. */
const SHOP_INFO = {
  "편의점": {trait: "불이 꺼지지 않는 동네 창고 · 야식과 생필품", cost: ECONOMY.buildCost, income: 2_200, intervalMs: 4_000},
  "카페": {trait: "커피 향으로 발길을 붙잡는 대기실", cost: ECONOMY.buildCost, income: 3_500, intervalMs: 4_000},
  "광고회사": {trait: "시안과 캠페인으로 브랜드를 파는 사무실", cost: ECONOMY.buildCost, income: 10_000, intervalMs: 10_000},
  "배달 전문점": {trait: "홀 없이 주방과 라이더만 도는 포장점", cost: ECONOMY.buildCost, income: 4_800, intervalMs: 5_000},
  "뷰티 스토어": {trait: "상담·시술·화장품까지 한자리에서", cost: ECONOMY.buildCost, income: 1_800, intervalMs: 2_500},
  "약국": {trait: "처방전과 영양제로 동네 건강을 맡는 가게", cost: ECONOMY.buildCost, income: 4_700, intervalMs: 6_000},
  "베이커리": {trait: "아침마다 갓 구운 빵 냄새로 줄을 세우는 빵집", cost: ECONOMY.buildCost, income: 3_000, intervalMs: 4_000},
  "치킨·호프": {trait: "저녁·밤에 퇴근길 손님을 불러 모으는 치킨 호프", cost: ECONOMY.buildCost, income: 10_000, intervalMs: 5_000},
  "PC방": {trait: "밤늦게까지 불 꺼지지 않는 게임방", cost: ECONOMY.buildCost, income: 7_000, intervalMs: 8_000},
  "헬스·필라테스": {trait: "PT·기구·필라테스로 몸을 만드는 동네 헬스장", cost: ECONOMY.buildCost, income: 10_000, intervalMs: 10_000},
  "스터디카페": {trait: "칸막이 자리와 커피로 공부를 돕는 독서실형 카페", cost: ECONOMY.buildCost, income: 5_400, intervalMs: 8_000},
  "펫샵": {trait: "사료·용품부터 미용까지 맡는 동네 반려동물 가게", cost: ECONOMY.buildCost, income: 5_200, intervalMs: 6_000},
};
function shopInfoOf(shop) {
  return SHOP_INFO[shop] || {trait: "", cost: ECONOMY.buildCost, income: ECONOMY.revenuePerManager};
}

/* 광고대행사 직원 배치 한도는 점장·부점장을 빼고 인테리어 단계별 3·5·10명. */
function officeStaffLimit(store) {
  return store?.shop === "광고회사" ? [3, 5, 10][interiorLevelOf(store) - 1] : Infinity;
}

/* 업종마다 정산 주기(밀리초)와 기본 고객 수를 따로 둔다. 부지는 기존 5초 유지. */
function shopSalesIntervalMs(store) {
  const value = Number(shopInfoOf(store?.shop).intervalMs);
  return Number.isFinite(value) && value > 0 ? value : ECONOMY.salesIntervalMs;
}
function shopGuestCapacity(store) {
  return [10, 15, 25][interiorLevelOf(store) - 1] || 10;
}
function shopGuestCountFromPopularity(store, popularity) {
  if (!store?.shop || store.shop === "광고회사" || !store.manager) return 0;
  const max = shopGuestCapacity(store);
  const p = Math.max(0, Math.min(100, Number(popularity) || 0));
  if (!p) return 0;
  /* 인기 낮을 땐 소수, 매우 인기 있으면 해당 인테리어 최대 인원까지. */
  const ratio = p <= 25 ? 0.3 : p <= 50 ? 0.3 + (p - 25) / 25 * 0.2
    : p <= 75 ? 0.5 + (p - 50) / 25 * 0.2 : 0.7 + (p - 75) / 25 * 0.3;
  return Math.min(max, Math.max(1, Math.round(max * ratio)));
}
function shopBaseEstimatedGuests(business, store) {
  /* 매장 내부 인기도와 같은 배치 요소를 이용한 정산용 예상 손님 수. */
  let score = 28 + Math.min(3, storeStaffOf(store)) * 6 + 30 + interiorGuestBonus(store);
  if (viceManagerOf(store)) score += 12;
  if (activeInfluencer(business)) score += 8;
  return shopGuestCountFromPopularity(store, score);
}
function shopEstimatedGuests(business, store) {
  if (!store?.manager) return 0;
  const base = shopBaseEstimatedGuests(business, store);
  /* 주인공 전역 스탯 '손님 인복' — 모든 매장 손님 +0.5%/레벨(2026-12-19). 스탯이 없으면 정확히 그대로. */
  const guestsBonus = Math.max(0, playerStatEffect(business, "guests"));
  if (!(guestsBonus > 0)) return base;
  return Math.max(base, Math.round(base * (1 + guestsBonus)));
}
function shopBuyingGuests(business, store) {
  /* 구경 손님 중 약 20%가 이번 정산 주기에 결제한다. */
  return Math.max(1, Math.ceil(shopEstimatedGuests(business, store) * 0.2));
}

/* 알바(일반 직원) — 현민 님 지시대로 이름 목록 없이 숫자로만 모집한다.
   business.staffCount = 총 보유 알바 수, 매장(층·부지)마다 그 점장 밑에 붙은 수는
   매장 객체의 staffAssigned에 둔다. 예전 저장본의 generalStaff 배열은
   normalizeStaffModel이 길이만 staffCount로 합쳐 옮긴다. */
const NEW_SHOPS = ["편의점", "배달 전문점", "카페", "뷰티 스토어", "약국"];
/* 2026-12-11 오른쪽 부지 제거 — 부지는 왼쪽 한 칸뿐이다. */
const LOT_NAMES = ["왼쪽 부지"];

/* 부지 소형 건물 — 상가 층 업종과 달리 부지 한 칸에 한 채만 올리는 작은 건물이다.
   층을 더 올릴 수 없고, 철거하거나 다른 건물로 바꿀 수 있다.
   점장을 두지 않고 스스로 돌아가므로 층 매장(정산 5천 원)보다 적게 벌고,
   대신 건설비가 가볍고 점장·직원을 붙이지 않아도 된다.
   · cost    건설비(철거해도 돌려받지 않는다)
   · income  정산 한 번(5초)에 들어오는 수익
   · mult    인플루언서·광고 배율을 몇 배로 받는지 (1 = 다른 매장과 같음)
   · fixed   홍보 배율을 아예 받지 않는 고정 수입
   · icon    부동산 카드에 쓰는 24×24 선 그림 (채움 없이 stroke로 그린다) */
const SMALL_LOT_BUILDINGS = [
  {
    id: "foodtruck", name: "푸드트럭 가판대", short: "가판대",
    cost: 900_000, income: 1_000, mult: 1,
    trait: "가장 싸게 세우는 1인 매대 · 홍보 배율은 그대로",
    wall: "#f9e9c9", roof: "#b8472f", accent: "#e2623f", sign: "#a33a26",
    icon: '<path d="M3 8.4h9V16H3z"/><path d="M12 11h3.6l2.4 2.6V16h-6z"/><circle cx="7" cy="17.6" r="1.7"/><circle cx="16" cy="17.6" r="1.7"/>',
  },
  {
    id: "icecream", name: "무인 아이스크림점", short: "아이스크림",
    cost: 1_500_000, income: 1_500, mult: 1,
    trait: "점장 없이 24시간 · 홍보 배율은 그대로",
    wall: "#f4faff", roof: "#3f7fae", accent: "#6cb6e4", sign: "#2b6a99",
    icon: '<path d="M8.8 10.6h6.4L12 20.6z"/><path d="M10.2 12.8 12 15.6l1.8-2.8"/><circle cx="12" cy="7.8" r="3"/>',
  },
  {
    id: "cafe", name: "텃밭 테이크아웃 카페", short: "텃밭카페",
    cost: 2_000_000, income: 2_000, mult: 1,
    trait: "홍보 배율을 고스란히 받는 무난한 수익",
    wall: "#f7edd8", roof: "#3d6a37", accent: "#6aa85a", sign: "#33603a",
    icon: '<path d="M5.4 8h10v6.4a3.6 3.6 0 0 1-3.6 3.6H9a3.6 3.6 0 0 1-3.6-3.6z"/><path d="M15.4 9.2h1.8a2.4 2.4 0 0 1 0 4.8h-1.8"/><path d="M5.4 20.2h11.4"/>',
  },
  {
    id: "photo", name: "셀프 사진관", short: "사진관",
    cost: 2_400_000, income: 2_000, mult: 1.5,
    trait: "인플루언서·광고 배율을 1.5배로 받음",
    wall: "#faecf7", roof: "#8f4a86", accent: "#ff8cb8", sign: "#7f3b78",
    icon: '<rect x="3.4" y="7" width="17.2" height="12" rx="2.4"/><circle cx="12" cy="13" r="3.2"/><path d="M9 7V5.2h6V7"/>',
  },
  {
    id: "locker", name: "미니 창고·개인 락커", short: "미니창고",
    cost: 2_900_000, income: 2_500, mult: 0, fixed: true,
    trait: "홍보와 상관없는 고정 수입 · 손님이 없어도 그대로",
    wall: "#edebe0", roof: "#59606b", accent: "#eda23c", sign: "#48505b",
    icon: '<rect x="4.6" y="10.4" width="14.8" height="9.2" rx="2.2"/><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6"/><path d="M12 14v2"/>',
  },
  /* 현민 님 2026-12-01 통화 "배달 전문점." 으로 정식 추가한 6번째 소형 건물.
     홀 없이 주방·포장·배달만 하는 작은 점포다. 정산 수익은 라인업에서 가장 높은
     축(락커)에 맞추고, 대신 광고·인플루언서 배율을 0.8배만 받게 해
     "홍보를 덜 받는 대신 기본 수익이 센" 성격으로 차별화했다. 수치는 컨펌 대기 초안. */
  {
    id: "delivery", name: "배달 전문점", short: "배달전문",
    cost: 2_300_000, income: 2_500, mult: 0.8,
    trait: "배달 주문이 끊이지 않는 포장 전용점 · 홍보 배율은 0.8배",
    wall: "#f8e6cd", roof: "#a8412c", accent: "#e0743f", sign: "#9c3524",
    icon: '<rect x="3.4" y="7.6" width="8.6" height="7.4" rx="1.6"/><path d="M12 9.8h3.2l2.4 2.8v2.4h-5.6"/><circle cx="6.6" cy="17.8" r="1.9"/><circle cx="16.2" cy="17.8" r="1.9"/><path d="M5.4 7.6V5.2h4.6"/>',
  },
];

const LOT_BUILDING_BY_ID = new Map(SMALL_LOT_BUILDINGS.map(def => [def.id, def]));

/* 부지에 올라간 소형 건물 정의. 예전 저장본처럼 shop만 있는 부지는 null이고,
   그 부지는 지금까지처럼 점장을 붙이는 상가 매장으로 남는다. */
function lotBuildingDef(lot) {
  if (!lot || typeof lot.building !== "string" || !lot.building) return null;
  return LOT_BUILDING_BY_ID.get(lot.building) || null;
}

function lotIsSmallBuilding(lot) {
  return Boolean(lotBuildingDef(lot));
}

/* ── 부지 소형 건물 인력 (2026-12-14) ──────────────────────────────
   현민 님 "왼쪽 부지 점장 1명·직원 1명 배치 추가".
   · 부지 상점도 층 매장과 같은 규칙으로 **점장 1명 · 직원 1명**을 둔다(부점장은 없다).
     점장은 lot.manager(장수 이름), 직원은 lot.staffAssigned(0~1)에 세고, 이름 있는
     직원은 namedStaff의 person.lot(부지 번호)으로 어느 부지에서 일하는지 적는다.
   · 예전 저장본에는 두 칸이 없으므로 normalizeLots가 빈 점장·0명으로 맞춘다 —
     아무도 붙이지 않은 부지 상점은 지금처럼 무인으로 스스로 돌아간다.
   · 배치된 사람은 층 매장 인력과 똑같이 매출 보너스(점장 1%p/레벨 · 직원 0.3%p/레벨,
     월급인상 사기)와 5초 정산마다 쌓이는 자동 레벨 성장 대상에 들어간다. */
const LOT_STAFF_SLOTS = 1;                       /* 부지 상점의 직원 자리 수 */
const LOT_STAFF_LEVEL_SALES = 0.003;             /* 부지 직원 1레벨당 매출 0.3%p */

/* 소형 건물이 올라간 부지 칸 — 점장·직원을 둘 수 있는 매장. */
function lotWorkStores(business) {
  const lots = Array.isArray(business?.lots) ? business.lots : [];
  return lots.filter(lot => lot && typeof lot === "object" && lotBuildingDef(lot));
}

/* 직원을 배치할 수 있는 매장 전체 — 층 매장 + (예전 방식) 부지 매장 + 부지 소형 건물.
   직원 관리·점장 배치·급여·레벨처럼 '사람이 서는 자리'를 세는 곳은 모두 이 목록을 쓴다. */
function staffableStoreList(business) {
  return [...storeList(business), ...lotWorkStores(business)];
}

/* 이 매장이 부지 소형 건물인가 — 부점장 자리가 없고 직원이 1명까지다. */
function isLotWorkStore(business, store) {
  if (!business || !store || typeof store !== "object") return false;
  if (!lotBuildingDef(store)) return false;
  return (Array.isArray(business.lots) ? business.lots : []).includes(store);
}

/* 그 부지에서 일하는 이름 있는 직원 — person.lot(부지 번호)으로 찾는다. */
function staffOnLot(business, index) {
  const at = Math.floor(Number(index));
  if (!Number.isFinite(at) || at < 0) return [];
  return namedStaffList(business).filter(person => person?.name && lotOfPerson(person) === at);
}

/* 그 사람이 일하는 부지 번호 — 부지에서 일하지 않으면 -1. */
function lotOfPerson(person) {
  if (!person || person.lot === undefined || person.lot === null || person.lot === "") return -1;
  const index = Number(person.lot);
  return Number.isFinite(index) && index >= 0 ? Math.floor(index) : -1;
}

/* 부지 상점 매출에 곱하는 인력 배율 — 월급인상 사기 × 레벨 보너스(상한 +20%).
   아무도 없으면 정확히 1이라 지금까지의 무인 수익과 한 푼도 다르지 않다. */
function lotStaffMultiplier(business, lot) {
  if (!business || !lot) return 1;
  const morale = staffMoraleBonus(business, lot);
  const level = staffLevelSalesBonus(business, lot);
  return (1 + morale) * (1 + level) * bondSalesMultiplier(business, lot);
}

/* 소형 건물의 '사람 없이' 정산 수익 — 인력 보너스만 뺀 값(인력 보너스 % 표시용). */
function lotIncomeBase(business, lot) {
  const def = lotBuildingDef(lot);
  if (!def) return 0;
  /* 주인공 전역 스탯 '장사 수완' — 모든 매장(부지 소형 건물 포함) 매출 +0.4%/레벨. */
  const sales = 1 + Math.max(0, playerStatEffect(business, "sales"));
  if (def.fixed) return Math.round(def.income * sales);
  /* 인플루언서·광고(무대 포함) 배율에 인터뷰 응대 결과(-10%~+10%)까지 곱한다 */
  const boost = bookingRevenueMultiplier(business) * interviewMultiplier(business);
  return Math.round(def.income * (1 + (boost - 1) * (def.mult || 1)) * sales);
}

/* 소형 건물 정산 수익 — 고정 수입 건물은 홍보 배율을 받지 않고,
   사진관처럼 mult가 큰 건물은 인플루언서·광고 배율을 그만큼 크게 받는다.
   배치된 점장·직원이 있으면 그만큼(사기·레벨) 더 받는다. */
function lotIncomeAmount(business, lot) {
  const def = lotBuildingDef(lot);
  if (!def) return 0;
  const staff = lotStaffMultiplier(business, lot);
  /* 주인공 전역 스탯 '장사 수완' — 모든 매장(부지 소형 건물 포함) 매출 +0.4%/레벨. */
  const sales = 1 + Math.max(0, playerStatEffect(business, "sales"));
  if (def.fixed) return Math.round(def.income * staff * sales * storyIntruderMultiplier(business, lot));
  /* 인플루언서·광고(무대 포함) 배율에 인터뷰 응대 결과(-10%~+10%)까지 곱한다 */
  const boost = bookingRevenueMultiplier(business) * interviewMultiplier(business);
  return Math.round(def.income * (1 + (boost - 1) * (def.mult || 1)) * staff * sales * storyIntruderMultiplier(business, lot));
}

function lotIncomeTotal(business) {
  const lots = Array.isArray(business?.lots) ? business.lots : [];
  return lots.reduce((sum, lot) => sum + lotIncomeAmount(business, lot), 0);
}

/* 저장본의 부지 칸을 한 모양으로 맞춘다 — 새 부지는 {building:"", shop:"", ...}.
   모르는 건물 id는 비우고, 소형 건물에는 점장·알바가 붙지 않는다.

   2026-12-11 현민 님 "오른쪽 부지를 아예 없애버리고 … 왼쪽 부지 하나만 남기고."
   → 부지는 이제 **왼쪽 한 칸뿐**이다. 예전 저장본의 오른쪽 칸(lots[1])에 건물이 서 있으면
     마을이 깨지지 않게 **자동으로 철거하고 값을 전부 현금으로 돌려준다(환급)**.
       · 부지 매입비 ECONOMY.lotCost + 그 위 건물의 건설비(def.cost, 예전 점장 매장은 buildCost)
       · 돌려준 합계와 칸 수를 business.lotSettle 에 남겨 두어, 화면이 한 번 안내하고 지운다.
     칸을 실제로 지우므로 다음에 불러올 때 다시 환급되지 않는다(이중 환급 없음).
     철거라 건물값을 못 받는 기존 규칙과 달리, 이번은 자리가 없어지는 쪽이라 전액 환급이다. */
function normalizeLots(business) {
  if (!business || typeof business !== "object") return business;
  if (!Array.isArray(business.lots) || !business.lots.length) business.lots = [null];

  if (business.lots.length > 1) {
    let refund = 0;
    let removed = 0;
    for (let index = 1; index < business.lots.length; index += 1) {
      const lot = business.lots[index];
      if (!lot || typeof lot !== "object") continue;
      const def = lotBuildingDef(lot);
      const built = def ? def.cost : (lot.shop ? ECONOMY.buildCost : 0);
      if (!built && !lot.shop && !lot.building) continue;   /* 빈 칸은 그냥 지운다 */
      refund += ECONOMY.lotCost + built;
      removed += 1;
    }
    business.lots = business.lots.slice(0, 1);
    if (removed) {
      business.cash += refund;
      const prev = business.lotSettle;
      business.lotSettle = {
        count: (prev && Number(prev.count) || 0) + removed,
        refund: (prev && Number(prev.refund) || 0) + refund,
      };
    }
  }

  for (const lot of business.lots) {
    if (!lot || typeof lot !== "object") continue;
    if (typeof lot.building !== "string") lot.building = "";
    if (typeof lot.shop !== "string") lot.shop = "";
    if (typeof lot.manager !== "string") lot.manager = "";
    const def = lotBuildingDef(lot);
    if (def) {
      /* 2026-12-14 — 부지 소형 건물도 점장 1명·직원 1명을 둘 수 있다.
         예전 저장본(점장·직원 없이 무인)은 빈 점장·0명으로 그대로 유효하다.
         부점장은 두지 않고, 직원 자리는 한 칸뿐이다. */
      lot.shop = def.name;
      lot.viceManager = "";
      lot.manager = typeof lot.manager === "string" ? lot.manager : "";
      lot.staffAssigned = Math.min(LOT_STAFF_SLOTS, Math.max(0, Math.floor(Number(lot.staffAssigned) || 0)));
    } else {
      if (lot.building) lot.building = "";
      /* 예전 방식으로 점장을 붙여 지은 부지 매장(shop만 있는 칸)은 그 구조를 그대로 둔다.
         건물이 없는 빈 땅·미매입 칸에는 사람이 남지 않는다. */
      if (!lot.shop) {
        lot.manager = "";
        lot.viceManager = "";
        lot.staffAssigned = 0;
      }
    }
  }
  if (business !== undefined && business !== null) normalizeLotStaff(business);
  return business;
}

/* 저장본의 부지 인력을 한 모양으로 맞춘다 — 없던 칸은 기본값, 없는 건물에 남은 사람은 비운다.
   한 부지에 이름 있는 직원이 둘 이상이면 한 명만 남기고 나머지는 대기로 돌린다.
   두 번 불러도 결과가 같다. */
function normalizeLotStaff(business) {
  if (!business || typeof business !== "object") return business;
  const lots = Array.isArray(business.lots) ? business.lots : [];
  const employees = Array.isArray(business.employees) ? business.employees : [];
  for (let index = 0; index < lots.length; index += 1) {
    const lot = lots[index];
    if (!lot || typeof lot !== "object") continue;
    if (!lotBuildingDef(lot)) continue;
    if (typeof lot.manager !== "string") lot.manager = "";
    /* 이미 다른 매장 점장·부점장인 사람은 부지 점장으로 겹쳐 두지 않는다. */
    if (lot.manager && employees.length && !employees.includes(lot.manager)) lot.manager = "";
    if (lot.manager) {
      for (const other of staffableStoreList(business)) {
        if (other === lot) continue;
        if (other.manager === lot.manager) other.manager = "";
        if (viceManagerOf(other) === lot.manager) other.viceManager = "";
      }
    }
    const named = staffOnLot(business, index);
    named.slice(LOT_STAFF_SLOTS).forEach(person => { person.floor = 0; delete person.lot; });
    lot.staffAssigned = Math.max(Math.min(named.length, LOT_STAFF_SLOTS),
      Math.min(LOT_STAFF_SLOTS, Math.max(0, Math.floor(Number(lot.staffAssigned) || 0))));
  }
  /* 건물이 없는 부지(빈 땅)에 남은 직원은 대기로 돌린다 — 철거나 교체 뒤 저장본 정리. */
  for (const person of namedStaffList(business)) {
    const at = lotOfPerson(person);
    if (at < 0) continue;
    const lot = lots[at];
    if (!lot || !lotBuildingDef(lot)) {
      person.floor = 0;
      delete person.lot;
    }
  }
  return business;
}

/* ── 라이벌 건물 ─────────────────────────────────────────────
   건물 슬롯(이름·자산·매출)은 고정이고, 그 건물에서 일할 사람만 게임을 새로 시작할 때마다
   그 세력 장수(CHARACTERS 중 role이 있는 사람) 가운데서 뽑는다.
   · 촉 Shu 빌딩 3억9천만 / 1,200만 · 위 Wei 타워 4억5천만 / 1,500만
   · 오 Wu 센터 4억1천만 / 1,300만 · 군웅 세 채 3억5천만·3억3,500만·3억6,500만
   위·촉·오·군웅은 각각 4명씩(모두 16명)이 일한다 — 건물이 한 채인 세력은
   건물주 1명 + 점장 3명, 군웅은 건물 세 채에 건물주 3명 + 점장 1명이다.
   그 16명만 점장 채용에서 빠져 '다른 건물 소속 사장'로 스카우트 제의를 받고,
   나머지 장수(90 - 16 = 74명)는 그대로 채용할 수 있다. 회차는 newBusiness()가 새로 시작한다. */
const RIVAL_SLOTS = [
  {key: "shu", faction: "촉", name: "Shu 빌딩", value: 390_000_000, sales: 12_000_000, landmark: true},
  {key: "wei", faction: "위", name: "Wei 타워", value: 450_000_000, sales: 15_000_000, landmark: true},
  {key: "wu", faction: "오", name: "Wu 센터", value: 410_000_000, sales: 13_000_000, landmark: true},
  {key: "warlord", faction: "군웅", name: "", suffix: "빌딩", value: 350_000_000, sales: 9_000_000, landmark: true},
  {key: "warlord2", faction: "군웅", name: "", suffix: "타워", value: 335_000_000, sales: 8_000_000, landmark: false},
  {key: "warlord3", faction: "군웅", name: "", suffix: "센터", value: 365_000_000, sales: 10_000_000, landmark: false},
];

/* ── 부동산 매물 5채 — 구매 가격표 · 조건 (2026-12-22 현민 님 저녁 통화) ─────────────
   현민 님: "여기 보면 위촉 5건물 있잖아. 이거를 구매할 수 있게 바꿔 줘."
   · 대상 — 지도에 크게 서는 다섯 건물: 위 Wei 타워 · 촉 Shu 빌딩 · 오 Wu 센터 · 군웅 빌딩 · 남화 막걸리 본사.
     (군웅의 작은 건물 warlord2·warlord3 는 대상 밖이다.)
   · 구매 조건 — 그 건물의 주식을 20% 이상 보유(1종목 100,000주 중 20,000주).
     지분율은 은행 투자(invest.js SGBInvest.state → rows[].stake)에서 그대로 읽는다.
   · 가격 — "땅값 + 건물값 + 수수료 + 세금 + 권리금"을 모두 낸다.
       건물 가치(V)는 지도·순위표에 이미 쓰는 RIVAL_SLOTS.value(남화는 순위표 값 20억).
       땅값 40% · 건물값 60% = V, 수수료 0.9% · 세금 4.6% · 권리금 5% ⇒ 합계 110.5% of V.
     비율 근거 — 수수료 0.9%는 상업용 부동산 중개보수 법정 상한(0.9%), 세금 4.6%는
     상업용 부동산 취득세(취득세 4% + 지방교육세 0.4% + 농어촌특별세 0.2%),
     권리금 5%는 상가 영업권·시설 권리금 관행을 얇게 잡은 값이다(현민 님이 비율 결정을 맡김).
     합계는 V의 110.5% — 20% 지분 매입가(시초가 기준 군웅 4,600만 · 오 8,400만 · 촉 1억 2,800만
     · 위 1억 9,200만 · 남화 2억 6,000만)와 합쳐도 시작 현금 5억과 부지 매입 300만·증축 400만
     규모에 견줘 후반 목표로 맞는 크기다. 원 단위는 1만 원으로 반올림한다.
   · 남화 막걸리 본사(스토리 전용) — 18.5% 이사회 게이트와 충돌하지 않게 구매 조건은 똑같이 20%
     (이미 18.5% 이상)로 두고, 구매해도 기존 스토리 기록·지분 단계(namhwaBuildingModel)는
     건드리지 않는다. 기록은 business.estate.holdings.namhwa 에만 남는다.
   · 구매 기록 — business.estate = {greeted, visits, lastGreeting, holdings:{key:{...}}}.
     예전 저장본에는 estate 가 없다 — estateState() 가 없으면 만들어 준다. */
const ESTATE_STAKE_MIN = 20;             // 구매 조건 — 주식 20% 이상 보유
const ESTATE_PRICE_RATES = {
  land: 0.40,        // 땅값 — 건물 가치의 40%
  fee: 0.009,        // 수수료(중개보수) — 상업용 법정 상한 0.9%
  tax: 0.046,        // 세금(취득세) — 취득세 4% + 지방교육세 0.4% + 농어촌특별세 0.2%
  goodwill: 0.05,    // 권리금 — 상권 영업권·시설 5%
};
const ESTATE_TARGETS = [
  {key: "wei",     stockId: "wi",     faction: "위",   name: "Wei 타워", value: 450_000_000, sales: 15_000_000,
   intro: "{name}는 홍대 한복판의 대형 빌딩이에요. 매출도 덩치도 으뜸인 자리죠!"},
  {key: "shu",     stockId: "chok",   faction: "촉",   name: "Shu 빌딩", value: 390_000_000, sales: 12_000_000,
   intro: "{name}은 연남 숲길가의 성장형 빌딩이에요. 촉의 야무진 감각이 살아 있죠."},
  {key: "wu",      stockId: "o",      faction: "오",   name: "Wu 센터", value: 410_000_000, sales: 13_000_000,
   intro: "{name}는 상수 작업실 골목의 알짜 빌딩이에요. 회전도 빠르고 쓸모가 많죠."},
  {key: "warlord", stockId: "gon",    faction: "군웅", name: "군웅 빌딩", value: 350_000_000, sales: 9_000_000,
   intro: "{name}은 합정 먹자골목의 노련한 빌딩이에요. 오래 볼수록 값이 나오는 자리죠."},
  {key: "namhwa",  stockId: "namhwa", faction: "남화 막걸리", name: "남화 막걸리 본사", value: 2_000_000_000, sales: 16_000_000,
   intro: "{name}는 합정의 큰어른 같은 건물이에요. 덩치값도 다섯 곳 중 단연 으뜸이죠.", storyBuilding: true},
];
/* 부동산 주인 인사 — 들를 때마다 한 줄씩 돌아가고, 바로 앞 줄과는 겹치지 않는다(6개 이상). */
const ESTATE_FIRST_HELLO = "안녕하세요! 땅 보러 오셨나 봐요.";
const ESTATE_GREETINGS = [
  "어서 오세요! 땅 보러 오셨나 봐요.",
  "어서 오세요~ 지난번에 보신 자리는 어떠셨나요?",
  "오늘도 땅 보러 오셨어요? 천천히 둘러보세요.",
  "어서 오세요! 새로 나온 매물 보러 오셨어요?",
  "반갑습니다! 오늘은 어떤 건물이 궁금하세요?",
  "어머, 또 오셨네요. 발품 파실 만한 자리 골라 뒀어요.",
  "어서 오세요. 사시든 구경하시든 편하게 보세요.",
  "잘 오셨어요! 요즘 뜨는 자리 몇 개 있어요.",
];

/* 건물 가치 하나로 땅값·건물값·수수료·세금·권리금·합계를 낸다. 화면·구매·테스트가 모두 이 함수를 쓴다. */
function estatePriceBreakdown(value) {
  const round10k = amount => Math.round(amount / 10_000) * 10_000;
  const totalValue = Math.max(0, Math.round(Number(value) || 0));
  const land = round10k(totalValue * ESTATE_PRICE_RATES.land);
  const building = totalValue - land;          // 땅값 + 건물값 = 건물 가치
  const fee = round10k(totalValue * ESTATE_PRICE_RATES.fee);
  const tax = round10k(totalValue * ESTATE_PRICE_RATES.tax);
  const goodwill = round10k(totalValue * ESTATE_PRICE_RATES.goodwill);
  return {value: totalValue, land, building, fee, tax, goodwill,
    total: land + building + fee + tax + goodwill};
}

/* 지도 건물이 다섯 매물 중 하나인지 — 경쟁 건물은 rival.key, 남화는 storyBuilding 으로 찾는다. */
function estateTargetOf(building) {
  if (!building) return null;
  if (building.storyBuilding) return ESTATE_TARGETS.find(target => target.key === "namhwa") || null;
  if (building.key) return ESTATE_TARGETS.find(target => target.key === building.key) || null;
  return null;
}

/* 저장본 business.estate — 예전 저장본에는 없다. 없으면 만들어 두고 빠진 칸을 채운다. */
function estateState(business) {
  if (!business || typeof business !== "object") return null;
  const holder = business.estate && typeof business.estate === "object" && !Array.isArray(business.estate)
    ? business.estate : (business.estate = {});
  if (typeof holder.greeted !== "boolean") holder.greeted = false;
  const visits = Math.floor(Number(holder.visits));
  holder.visits = Number.isFinite(visits) && visits > 0 ? visits : 0;
  const last = Math.floor(Number(holder.lastGreeting));
  holder.lastGreeting = Number.isFinite(last) ? last : -1;
  if (!holder.holdings || typeof holder.holdings !== "object" || Array.isArray(holder.holdings)) holder.holdings = {};
  return holder;
}

/* 그 건물 소개 한 줄 — {name} 자리에 지도의 실제 건물 이름을 넣는다(군웅은 뽑힌 주인 이름을 딴 이름). */
function estateIntroFor(building, target) {
  if (!building || !target) return "";
  return String(target.intro || "").replace("{name}", building.name || target.name);
}

/* 한 세력이 경쟁 건물에서 일하는 인원 — 위·촉·오·군웅 각 4명(모두 16명). */
const RIVAL_GROUP_SIZE = 8;
const RIVAL_WORKERS_SIZE = 8;
/* 남화 막걸리 본사(스토리 전용 건물) — 2026-12-21 현민 님 "10명으로 해 줘" → #51502
   "점장은 두명만 더 두고 나머지 8명은 직원으로 바꿔줘 직원수도 10명으로 늘리고".
   점장 2명(staff · CHARACTERS 장수) + 일반 직원·알바 10명(workers · 직원 뽑기 풀). */
const NAMHWA_MANAGERS_SIZE = 2;
const NAMHWA_WORKERS_SIZE = 10;
const NAMHWA_BUILDING_NAME = "남화 막걸리 본사";
const RIVAL_GROUP_ORDER = ["위", "촉", "오", "군웅"];
const RIVAL_OWNER_POST = "건물주";
const RIVAL_STAFF_POST = "점장";
const RIVAL_WORKER_POST = "직원";

/* 남화 막걸리 고정 인물 — 회장 남화노선 · 사장 장각 · 이사 장보·장량 · 인사과장 황보숭.
   이 사람들은 무작위 직원 배치·스카우트 교체 대상에서 뺀다(스토리 고정 인물). */
function isNamhwaFixedName(name) {
  if (!name) return false;
  if (typeof NAMHWA_SCOUT_ROLES !== "undefined" && Object.prototype.hasOwnProperty.call(NAMHWA_SCOUT_ROLES, name)) return true;
  return name === "황보숭";
}

/* 남화 막걸리 본사 — 경쟁 슬롯 6채(business.rivals) 밖의 스토리 건물.
   회장·사장·임원(남화노선·장각·장보·장량·황보숭)은 고정이고, 그 밑
   점장 2명(staff · CHARACTERS 장수)과 일반 직원·알바 10명(workers · 직원 뽑기 풀)만
   무작위로 뽑고 스카우트하면 새 사람으로 바꾼다(2026-12-21 #51490·#51502).
   staff·workers 배열은 business.namhwa 에 저장돼 새로고침에도 유지된다. */
function namhwaEntry(business) {
  if (!business || typeof business !== "object") {
    return {key: "namhwa", faction: "군웅", name: NAMHWA_BUILDING_NAME, owner: "남화노선", staff: [], workers: [], landmark: false, namhwa: true};
  }
  const holder = business.namhwa && typeof business.namhwa === "object" && !Array.isArray(business.namhwa)
    ? business.namhwa : (business.namhwa = {});
  if (!Array.isArray(holder.staff)) holder.staff = [];
  if (!Array.isArray(holder.workers)) holder.workers = [];
  return {
    key: "namhwa", faction: "군웅", name: NAMHWA_BUILDING_NAME, owner: "남화노선",
    landmark: false, namhwa: true,
    get staff() { return holder.staff; },
    set staff(value) { holder.staff = Array.isArray(value) ? value.slice() : []; },
    get workers() { return holder.workers; },
    set workers(value) { holder.workers = Array.isArray(value) ? value.slice() : []; },
  };
}

function namhwaWorkerNames(business) {
  return rivalWorkerNames(namhwaEntry(business));
}

/* 남화 막걸리 본사 점장 2명 — 장수(CHARACTERS) 명단(2026-12-21 #51502). */
function namhwaManagerNames(business) {
  return rivalStaffNames(namhwaEntry(business));
}

/* 군웅 건물 이름 — 뽑힌 주인 이름을 로마자로 옮겨 붙인다(여포 → Lu 타워). 표에 없는
   이름은 슬롯의 기본 이름을 쓴다. 촉·위·오는 슬롯 이름(Shu 빌딩 등)을 그대로 쓴다. */
const RIVAL_ROMAN = {
  여포: "Lu", 원술: "Won", 초선: "Cho", 동탁: "Dong", 노식: "No", 황보숭: "Hwang",
  장각: "Jang", 유표: "Yu", 장로: "Jang", 마등: "Ma", 화웅: "Hwa", 진궁: "Jin",
  맹획: "Maeng", 축융부인: "Chuk", 한복: "Han",
  공융: "Kong", 유장: "Yujang", 왕윤: "Wang", 이각: "Lee", 곽사: "Kwak", 채모: "Chae",
};
const RIVAL_DEFAULT_NAMES = {warlord: "Warlord 빌딩", warlord2: "Hero 타워", warlord3: "Legend 센터"};

function rivalBuildingName(slot, owner) {
  if (slot.name) return slot.name;
  const roman = RIVAL_ROMAN[owner];
  if (roman) return roman + " " + slot.suffix;
  return RIVAL_DEFAULT_NAMES[slot.key] || "군웅 빌딩";
}

/* 첫 점장 스토리 조력자(노식) — 경쟁 건물·남화 본사 점장/건물주 자리에 영원히 들어가지 않는다.
   (2026-12-21 #51490·#51502 — 일반 직원 풀은 CHARACTERS 를 아예 안 쓰므로 점장 자리만 해당.) */
const STORY_GUIDE_HELPERS = new Set(["노식"]);

/* 그 세력의 건물주 후보 — CHARACTERS에서 세력이 같고 직업(role)이 있는 장수. */
function rivalCandidates(faction) {
  const list = typeof CHARACTERS === "undefined" ? [] : CHARACTERS;
  return list.filter(person => person && person.name && person.faction === faction && person.role && !isStoryPoolBlocked(person.name) && !DRAW_ONLY_MANAGERS.has(person.name) && !isNamhwaFixedName(person.name) && !STORY_GUIDE_HELPERS.has(person.name))
    .map(person => person.name);
}

function shuffled(list) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

/* 한 회차의 건물주 목록 — 세력마다 후보를 섞어 아직 쓰지 않은 사람을 하나씩 뽑고,
   세력마다 4명이 될 때까지 점장 자리를 채운다. 군웅은 건물이 세 채라 건물주 세 명이 들어간다. */
function randomRivalBoard() {
  const pools = new Map();
  const used = new Set();
  const pick = faction => {
    if (!pools.has(faction)) pools.set(faction, shuffled(rivalCandidates(faction)));
    const pool = pools.get(faction);
    while (pool.length) {
      const name = pool.pop();
      if (!used.has(name)) { used.add(name); return name; }
    }
    return "";
  };
  const entries = RIVAL_SLOTS.map(slot => {
    const owner = pick(slot.faction);
    return {
      key: slot.key, faction: slot.faction, owner, staff: [], name: rivalBuildingName(slot, owner),
      value: slot.value, sales: slot.sales, landmark: slot.landmark,
    };
  });
  fillRivalStaff(entries, []);
  return entries;
}

/* 저장본의 건물 목록. 예전 저장본의 이름 문자열 배열도 이 함수로 거른다. */
function rivalBoard(business) {
  return business && Array.isArray(business.rivals) ? business.rivals : [];
}

/* 그 건물에서 일하는 점장 이름 — rival.staff 배열. 예전 저장본에는 없어 빈 배열이다. */
function rivalStaffNames(rival) {
  if (!rival || !Array.isArray(rival.staff)) return [];
  return rival.staff.filter(name => typeof name === "string" && name);
}

/* 경쟁 건물에서 일하는 직원 이름 — rival.workers 배열(세력당 직원 8명 · 2026-12-18).
   점장(staff)과 따로 세는 이름 있는 직원들이다. 없으면 빈 배열. */
function rivalWorkerNames(rival) {
  if (!rival || !Array.isArray(rival.workers)) return [];
  return rival.workers.filter(name => typeof name === "string" && name);
}

/* 일반 직원은 장수(건물주·점장)와 다른 명단을 쓴다 — 경쟁 건물 + 남화 막걸리 본사의 직원 자리. */
function rivalEmployeeSpot(business, name) {
  if (!name) return null;
  for (const rival of rivalBoard(business)) {
    if (rivalWorkerNames(rival).includes(name)) return {rival, post: RIVAL_WORKER_POST};
  }
  const namhwa = namhwaEntry(business);
  if (rivalWorkerNames(namhwa).includes(name)) return {rival: namhwa, post: RIVAL_WORKER_POST};
  return null;
}
function rivalEmployeeIllustration(name) {
  return typeof scoutIllustrationOf === "function" ? scoutIllustrationOf(name) : null;
}
function rivalEmployeeAvatar(name) {
  return rivalEmployeeIllustration(name)?.portraitImage || "";
}

/* 경쟁 건물·남화 본사에서 일하는 사람 전부(건물주 + 점장 + 직원) — 점장 채용·뽑기에서 빼고
   스카우트 제의로 보낸다. 직원까지 포함해야 장수 직원이 일반 채용 목록에 다시 서지 않는다. */
function rivalWorkerSet(business) {
  const names = new Set();
  for (const rival of [...rivalBoard(business), namhwaEntry(business)]) {
    if (!rival || typeof rival !== "object") continue;
    if (rival.owner) names.add(rival.owner);
    for (const name of rivalStaffNames(rival)) names.add(name);
    for (const name of rivalWorkerNames(rival)) names.add(name);
  }
  return names;
}

/* interior.js가 부르는 이름 — 지금은 건물주뿐 아니라 그 건물의 점장까지 포함한다. */
function rivalOwnerSet(business) {
  return rivalWorkerSet(business);
}

function isRivalOwner(business, name) {
  if (!name) return false;
  return rivalWorkerSet(business).has(name);
}

/* 그 사람이 다니는 경쟁 건물과 그 건물에서의 자리 — 없으면 null.
   점장 채용의 '스카우트 제의' 카드와 프로필이 소속·자리를 붙일 때 쓴다. */
function rivalPostOf(business, name) {
  if (!name) return null;
  for (const rival of rivalBoard(business)) {
    if (!rival || typeof rival !== "object") continue;
    if (rival.owner === name) return {rival: rival, post: RIVAL_OWNER_POST};
    if (rivalStaffNames(rival).includes(name)) return {rival: rival, post: RIVAL_STAFF_POST};
    if (rivalWorkerNames(rival).includes(name)) return {rival: rival, post: RIVAL_WORKER_POST};
  }
  const namhwa = namhwaEntry(business);
  if (rivalStaffNames(namhwa).includes(name)) return {rival: namhwa, post: RIVAL_STAFF_POST};
  if (rivalWorkerNames(namhwa).includes(name)) return {rival: namhwa, post: RIVAL_WORKER_POST};
  return null;
}

/* 점장·건물주 자리만 — 직원 자리는 스카우트 직원 카드(rivalEmployeeSpot)에서 다룬다. */
function rivalEntryOf(business, name) {
  const spot = rivalPostOf(business, name);
  return spot && spot.post !== RIVAL_WORKER_POST ? spot.rival : null;
}

/* 세력별 근무 명단 — 위·촉·오·군웅 순서로 각 4명. 동네 상권과 점장 채용이 함께 쓴다. */
function rivalGroups(business) {
  const board = rivalBoard(business);
  return RIVAL_GROUP_ORDER.map(faction => {
    const members = [];
    for (const rival of board) {
      if (!rival || typeof rival !== "object" || rival.faction !== faction) continue;
      if (rival.owner) members.push({name: rival.owner, post: RIVAL_OWNER_POST, rival: rival});
      for (const name of rivalStaffNames(rival)) {
        members.push({name: name, post: RIVAL_STAFF_POST, rival: rival});
      }
    }
    return {faction: faction, members: members};
  });
}

/* 직원 뽑기(직원 채용)로 나오는 일반 직원·알바 풀 — 경쟁 건물·남화 본사의 workers 자리는
   CHARACTERS(점장/장수)가 아니라 이 풀에서만 랜덤·비중복으로 채운다(2026-12-21 #51490).
   · 직원 채용 일반 후보(staffCandidates)와 같은 자료 — 길거리 일반인(SGBPed) · normal(일반인) ·
     promo(일반인) · student · citizens-extra
   · 아르바이트생 20명(PART_TIME_CHARACTERS)
   · 그림 있는 일반 직원 인덱스(SCOUT_CHARACTER_INDEX — SCOUT_CHARACTER_ARCHETYPES 32종 포함)
   장수(CHARACTERS)·남화 고정 인물·스토리 전용·뽑기 전용은 넣지 않는다. */
let generalWorkerPoolCache = null;
function generalWorkerPoolSet() {
  if (generalWorkerPoolCache) return generalWorkerPoolCache;
  const names = [];
  const seen = new Set();
  const add = name => {
    if (!name || typeof name !== "string" || seen.has(name)) return;
    if (isNamhwaFixedName(name)) return;
    if (typeof CHARACTERS !== "undefined" && CHARACTERS.some(person => person && person.name === name)) return;
    if (DRAW_ONLY_MANAGERS.has(name) || isStoryPoolBlocked(name) || isRecruitBlocked(name)) return;
    if (name === "서하") return;
    seen.add(name);
    names.push(name);
  };
  /* 1) 직원 채용 일반 후보(staffCandidates 와 같은 자료) */
  if (typeof window !== "undefined" && window.SGBPed && Array.isArray(window.SGBPed.characters)) {
    for (const person of window.SGBPed.characters) add(person && person.name);
  }
  const pools = [
    typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : [],
    typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : (typeof window !== "undefined" && window.PROMO_GIRLS) || [],
    typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : (typeof window !== "undefined" && window.STUDENT_GIRLS) || [],
    typeof CITIZENS_EXTRA !== "undefined" ? CITIZENS_EXTRA : [],
  ];
  for (const pool of pools) {
    if (!Array.isArray(pool)) continue;
    for (const person of pool) {
      if (!person || !person.name) continue;
      if (person.eventGroup && person.eventGroup !== "일반인") continue;
      add(person.name);
    }
  }
  /* 2) 아르바이트생 20명 */
  const partTime = typeof PART_TIME_CHARACTERS !== "undefined" ? PART_TIME_CHARACTERS
    : (typeof window !== "undefined" && window.PART_TIME_CHARACTERS) || [];
  if (Array.isArray(partTime)) {
    for (const person of partTime) {
      if (person && person.name && (!person.eventGroup || person.eventGroup === "일반인")) add(person.name);
    }
  }
  /* 3) 그림 있는 일반 직원 160명(SCOUT_CHARACTER_INDEX — 32종 일러스트 + 이름 변형) */
  if (typeof SCOUT_CHARACTER_INDEX !== "undefined" && SCOUT_CHARACTER_INDEX instanceof Map) {
    for (const name of SCOUT_CHARACTER_INDEX.keys()) add(name);
  }
  generalWorkerPoolCache = new Set(names);
  return generalWorkerPoolCache;
}

/* 일반 직원 후보 — 직원 뽑기 풀의 일반 직원·알바 중 아직 어느 경쟁 건물·남화 본사·내 직원에도
   없는 이름을 섞어 돌려준다(장수 CHARACTERS 는 절대 넣지 않는다 — 2026-12-21 #51490). */
function rivalWorkerCandidates(faction, blocked) {
  const taken = blocked instanceof Set ? blocked : new Set(blocked || []);
  return shuffled([...generalWorkerPoolSet()].filter(name => !taken.has(name)));
}

/* 저장본의 직원 이름이 지금도 쓸 수 있는 일반 직원·알바 이름인가.
   2026-12-21 #51490 — 예전에 잘못 들어간 장수(CHARACTERS)는 false 라 정리·교체된다. */
function isValidRivalWorkerName(name) {
  if (!name || isNamhwaFixedName(name)) return false;
  return generalWorkerPoolSet().has(name);
}

/* 아직 어느 경쟁 건물에도 없고 내가 채용하지도 않은 장수 — 빈자리를 메울 후보.
   같은 세력에 남는 사람이 있으면 그중에서, 없으면 다른 세력에서 데려온다. */
function rivalRecruitPool(faction, blocked) {
  const taken = blocked instanceof Set ? blocked : new Set(blocked || []);
  const free = CHARACTERS.filter(person => person && person.name && person.role && !isStoryPoolBlocked(person.name) && !DRAW_ONLY_MANAGERS.has(person.name) && !isNamhwaFixedName(person.name) && !STORY_GUIDE_HELPERS.has(person.name) && !taken.has(person.name));
  const same = free.filter(person => person.faction === faction);
  const rest = free.filter(person => person.faction !== faction);
  return shuffled(same.map(person => person.name)).concat(shuffled(rest.map(person => person.name)));
}

/* 세력마다 4명이 될 때까지 점장 자리를 채운다. 이미 4명인 세력은 건드리지 않고,
   blocked(내가 채용한 이름)는 후보에서 뺀다. 두 번 불러도 인원이 불지 않는다. */
function fillRivalStaff(entries, blocked) {
  if (!Array.isArray(entries)) return entries;
  const used = new Set(blocked || []);
  for (const entry of entries) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.owner) used.add(entry.owner);
    for (const name of rivalStaffNames(entry)) used.add(name);
    for (const name of rivalWorkerNames(entry)) used.add(name);
  }
  for (const faction of RIVAL_GROUP_ORDER) {
    const group = entries.filter(entry => entry && typeof entry === "object" && entry.faction === faction);
    if (!group.length) continue;
    /* 메인 건물(group[0]) 기준으로 건물주 1 + 점장 7 = 8명이 되게 채운다(2026-12-18 · 군웅 3채일 때도 동일). */
    const host = group[0];
    let count = (host.owner ? 1 : 0) + rivalStaffNames(host).length;
    const pool = rivalRecruitPool(faction, used);
    while (count < RIVAL_GROUP_SIZE && pool.length) {
      const name = pool.shift();
      if (!name || used.has(name)) continue;
      used.add(name);
      host.staff = rivalStaffNames(host).concat(name);
      count += 1;
    }
  }
  for (const entry of entries) {
    if (entry && typeof entry === "object" && !Array.isArray(entry.workers)) entry.workers = [];
  }
  /* 직원(workers) — 세력마다 8명. 직원 뽑기로 나오는 일반 직원·알바 풀(일반인·알바·그림 있는
     일반 직원)에서만 무작위·비중복으로 채운다. CHARACTERS(장수)는 workers 에 넣지 않는다(2026-12-21 #51490).
     저장본에 이미 있던 직원은 여기서 건드리지 않고 빈자리만 채운다. */
  const workerUsed = new Set(used);
  for (const entry of entries) {
    if (!entry || typeof entry !== "object") continue;
    for (const name of rivalWorkerNames(entry)) workerUsed.add(name);
  }
  const workerPool = rivalWorkerCandidates("", workerUsed);
  for (const faction of RIVAL_GROUP_ORDER) {
    const group = entries.filter(entry => entry && typeof entry === "object" && entry.faction === faction);
    if (!group.length) continue;
    const host = group[0];
    let wCount = group.reduce((sum, entry) => sum + rivalWorkerNames(entry).length, 0);
    while (wCount < RIVAL_WORKERS_SIZE && workerPool.length) {
      const name = workerPool.shift();
      if (!name || workerUsed.has(name)) continue;
      workerUsed.add(name);
      host.workers = rivalWorkerNames(host).concat(name);
      wCount += 1;
    }
  }
  for (const entry of entries) {
    if (entry && typeof entry === "object" && !Array.isArray(entry.staff)) entry.staff = [];
    if (entry && typeof entry === "object" && !Array.isArray(entry.workers)) entry.workers = [];
  }
  return entries;
}

/* 남화 막걸리 본사 — 점장 2명(CHARACTERS 장수) + 일반 직원·알바 10명(직원 뽑기 풀).
   2026-12-21 #51502 현민 님 "점장은 두명만 더 두고 나머지 8명은 직원으로 바꿔줘 직원수도 10명으로 늘리고".
   고정 인물(남화노선·장각·장보·장량·황보숭)은 후보에서 빠진다. 이미 있던 사람은 유지하고 빈자리만 채운다. */
function fillNamhwaStaff(business, blocked) {
  if (!business || typeof business !== "object") return business;
  const namhwa = namhwaEntry(business);
  const used = new Set(Array.isArray(blocked) ? blocked : []);
  for (const entry of rivalBoard(business)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.owner) used.add(entry.owner);
    for (const name of rivalStaffNames(entry)) used.add(name);
    for (const name of rivalWorkerNames(entry)) used.add(name);
  }
  if (namhwa.owner) used.add(namhwa.owner);
  for (const name of rivalStaffNames(namhwa)) used.add(name);
  for (const name of rivalWorkerNames(namhwa)) used.add(name);
  if (typeof NAMHWA_SCOUT_ROLES !== "undefined") for (const name of Object.keys(NAMHWA_SCOUT_ROLES)) used.add(name);
  used.add("황보숭");
  /* 1) 점장 2명 — 아직 어디에도 없는 장수(CHARACTERS)에서 군웅 우선·무작위 */
  const managerPool = rivalRecruitPool("군웅", used).filter(name => !isNamhwaFixedName(name) && !used.has(name));
  let managerCount = rivalStaffNames(namhwa).length;
  while (managerCount < NAMHWA_MANAGERS_SIZE && managerPool.length) {
    const name = managerPool.shift();
    if (!name || used.has(name)) continue;
    used.add(name);
    namhwa.staff = rivalStaffNames(namhwa).concat(name);
    managerCount += 1;
  }
  /* 2) 직원 10명 — 직원 뽑기로 나오는 일반 직원·알바 풀에서 무작위·비중복 */
  const workerPool = rivalWorkerCandidates("", used);
  let workerCount = rivalWorkerNames(namhwa).length;
  while (workerCount < NAMHWA_WORKERS_SIZE && workerPool.length) {
    const name = workerPool.shift();
    if (!name || used.has(name)) continue;
    used.add(name);
    namhwa.workers = rivalWorkerNames(namhwa).concat(name);
    workerCount += 1;
  }
  return business;
}

/* 스카우트로 한 사람을 데려간 뒤 그 자리를 메운다 — 아직 내가 채용하지 않았고 다른 경쟁
   건물에서도 일하지 않는 장수 한 명이 대신 들어간다(같은 세력 우선).
   건물주 자리였으면 새 건물주가, 점장 자리였으면 그 건물 점장이 된다.
   들어간 사람 이름과 자리를 돌려준다 — 후보가 없으면 빈 이름. */
function replaceRivalWorker(business, rival, name, takenNames) {
  if (!rival || !name) return {name: "", post: ""};
  const taken = new Set(Array.isArray(takenNames) ? takenNames : []);
  /* 어느 경쟁 건물·남화 본사의 건물주·점장·직원도 이미 자리를 쓰고 있으니 후보에서 뺀다 */
  for (const entry of [...rivalBoard(business), namhwaEntry(business)]) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.owner) taken.add(entry.owner);
    for (const staff of rivalStaffNames(entry)) taken.add(staff);
    for (const worker of rivalWorkerNames(entry)) taken.add(worker);
  }
  taken.add(name);
  if (rival.owner === name) {
    const next = rivalRecruitPool(rival.faction, taken)[0] || "";
    if (!next) return {name: "", post: ""};
    rival.owner = next;
    /* 군웅 건물은 주인 이름으로 건물 이름이 바뀐다(Lu 타워·Dong 빌딩) — 새 주인에 맞춰 다시 짓는다. */
    const slot = RIVAL_SLOTS.find(entry => entry.key === rival.key) || null;
    if (slot) rival.name = rivalBuildingName(slot, next);
    return {name: next, post: RIVAL_OWNER_POST};
  }
  if (rivalStaffNames(rival).includes(name)) {
    const next = rivalRecruitPool(rival.faction, taken)[0] || "";
    if (!next) return {name: "", post: ""};
    rival.staff = rivalStaffNames(rival).map(person => (person === name ? next : person));
    return {name: next, post: RIVAL_STAFF_POST};
  }
  /* 직원 자리 — 직원 뽑기로 나오는 일반 직원·알바 풀에서 아직 내가 채용하지 않았고 다른
     경쟁 건물·남화 본사에서도 일하지 않는 사람 한 명이 무작위로 들어간다(2026-12-21 #51490). */
  if (rivalWorkerNames(rival).includes(name)) {
    const pool = rivalWorkerCandidates(rival.faction, taken);
    const next = pool.shift() || "";
    if (!next) return {name: "", post: ""};
    rival.workers = rivalWorkerNames(rival).map(person => (person === name ? next : person));
    return {name: next, post: RIVAL_WORKER_POST};
  }
  return {name: "", post: ""};
}

/* 저장본 직원(workers) 다듬기 — 채용되었거나 건물주·점장과 겹치는 이름, 스토리 고정 인물,
   더 이상 쓸 수 없는 이름은 빼고, 경쟁 건물과 남화 본사 사이의 중복도 한 명만 남긴다.
   유효한 기존 직원은 그대로 두어 이미 진행 중인 회차를 함부로 갈아엎지 않는다. */
function sanitizeRivalWorkers(business, hired) {
  const occupied = new Set(hired || []);
  for (const rival of rivalBoard(business)) {
    if (!rival || typeof rival !== "object") continue;
    if (rival.owner) occupied.add(rival.owner);
    for (const name of rivalStaffNames(rival)) occupied.add(name);
  }
  const namhwa = namhwaEntry(business);
  if (namhwa.owner) occupied.add(namhwa.owner);
  for (const name of rivalStaffNames(namhwa)) occupied.add(name);
  const keep = name => {
    if (!name || occupied.has(name)) return false;
    if (!isValidRivalWorkerName(name)) return false;
    occupied.add(name);
    return true;
  };
  for (const rival of rivalBoard(business)) {
    if (!rival || typeof rival !== "object") continue;
    rival.workers = rivalWorkerNames(rival).filter(keep);
  }
  namhwa.workers = rivalWorkerNames(namhwa).filter(keep);
}

/* 저장본 다듬기 — 슬롯 수·세력·이름을 맞추고, 주인이 사라졌거나 겹치면 그 세력 후보에서
   다시 뽑는다. 점장 자리도 같은 식으로 거른 뒤 세력마다 4명이 되게 채운다(내가 채용한
   사람은 점장으로 넣지 않는다). 이미 맞는 값은 건드리지 않으므로 새로고침해도 같은 회차가
   유지되고, 두 번 불러도 결과가 같다. 예전 저장본(이름만 든 배열)은 회차를 새로 뽑는다. */
function normalizeRivals(business) {
  if (!business || typeof business !== "object") return business;
  const saved = Array.isArray(business.rivals) ? business.rivals : null;
  if (!saved || saved.some(entry => !entry || typeof entry !== "object" || Array.isArray(entry))) {
    business.rivals = randomRivalBoard();
    fillNamhwaStaff(business, []);
    return business;
  }
  const hired = new Set(Array.isArray(business.employees) ? business.employees : []);
  for (const entry of (Array.isArray(business.namedStaff) ? business.namedStaff : [])) if (entry?.name) hired.add(entry.name);
  const used = new Set();
  const pools = new Map();
  const pickOther = faction => {
    if (!pools.has(faction)) pools.set(faction, shuffled(rivalCandidates(faction)));
    const pool = pools.get(faction);
    while (pool.length) {
      const name = pool.pop();
      if (!used.has(name) && !hired.has(name)) return name;
    }
    return "";
  };
  business.rivals = RIVAL_SLOTS.map((slot, index) => {
    const entry = saved.find(item => item && item.key === slot.key)
      || (saved[index] && saved[index].faction === slot.faction ? saved[index] : null);
    const owner = entry && typeof entry.owner === "string" ? entry.owner : "";
    const valid = owner && rivalCandidates(slot.faction).includes(owner) && !used.has(owner) && !hired.has(owner);
    const picked = valid ? owner : pickOther(slot.faction);
    used.add(picked);
    /* 점장 자리 — 저장본에 있던 이름 가운데 아직 장수로 남아 있고 겹치지 않는 사람만 남긴다. */
    const staff = [];
    for (const name of rivalStaffNames(entry)) {
      if (DRAW_ONLY_MANAGERS.has(name) || name === picked || used.has(name) || hired.has(name)) continue;
      if (isStoryPoolBlocked(name) || STORY_GUIDE_HELPERS.has(name) || !CHARACTERS.some(person => person && person.name === name && person.role)) continue;
      used.add(name);
      staff.push(name);
    }
    return {
      key: slot.key, faction: slot.faction, owner: picked, staff: staff, workers: rivalWorkerNames(entry),
      name: rivalBuildingName(slot, picked),
      value: slot.value, sales: slot.sales, landmark: slot.landmark,
    };
  });
  /* 기존 직원 정리 — 유효한 이름은 유지하고, 채용·중복·스토리 고정 인물만 걸러낸다.
     그 뒤 빈자리(세력당 8명 · 남화 본사 8명)만 장수 후보에서 새로 채운다. */
  sanitizeRivalWorkers(business, hired);
  fillRivalStaff(business.rivals, hired);
  fillNamhwaStaff(business, hired);
  return business;
}

/* 인플루언서 — 섭외 후보는 삼국지 장수가 아니라 실제 인플루언서·연예인 캐릭터에서 모은다.
   normal-characters.js(NORMAL_CHARACTERS) · promo-girls.js(PROMO_GIRLS) ·
   blogger-character.js(BLOGGER_CHARACTERS) · singer-characters.js(SINGER_CHARACTERS) 중 eventGroup이
   "인플루언서"·"연예인"인 사람만 쓰고,
   악성 크리에이터(bad-creators.js, side:"악성")는 섭외 후보에서 뺀다.
   등급은 4단계 — 탑클래스(탑클래스 가수·배우) > 스타 크리에이터(스타 가수·유명 유튜버·패션 크리에이터)
   > 라이징 스타(라이징 가수·신인 유튜버·기자·아이돌 지망생) > 로컬 크리에이터(로컬 가수·블로거·커버송 유튜버).
   bonus는 매출 증가율(0.15 = +15%). */
const INFLUENCER_TIERS = {
  top: {label: "탑클래스", bonus: 0.30, cost: 5_000_000, durationMs: 150_000},
  star: {label: "스타 크리에이터", bonus: 0.20, cost: 2_500_000, durationMs: 120_000},
  rising: {label: "라이징 스타", bonus: 0.12, cost: 1_500_000, durationMs: 90_000},
  local: {label: "로컬 크리에이터", bonus: 0.05, cost: 300_000, durationMs: 60_000},
};

/* 캐릭터 하나에 붙는 등급 — 연예인은 탑클래스 가수·배우가 top, 스타 가수 star, 라이징 가수 rising,
   로컬 가수 local이며 등급 이름이 없는 연예인(아이돌 지망생)은 rising이다.
   커버송 채널은 규모가 작아 늘 local(오르페우스).
   인플루언서는 블로거가 local, 유명 채널·패션 크리에이터가 star, 그 밖(유튜버·기자)이 rising. */
function influencerTierKey(entry) {
  const group = entry.eventGroup || "";
  const sub = entry.subCategory || "";
  const category = (entry.category || "") + " " + sub;
  if (/커버송/.test(category)) return "local";
  if (group === "연예인") {
    /* 라이징을 스타보다 먼저 본다 — '라이징 스타' 같은 이름이 스타로 새지 않게. */
    if (/탑클래스/.test(category)) return "top";
    if (/라이징/.test(category)) return "rising";
    if (/스타/.test(category)) return "star";
    if (/로컬/.test(category)) return "local";
    return "rising";
  }
  if (sub === "블로거") return "local";
  if (/유명/.test(category) || /크리에이터/.test(sub)) return "star";
  return "rising";
}

/* 섭외 후보 목록 — 처음 부를 때 한 번만 모아 두고, 비용이 싼 순으로 세운다.
   이름이 겹치면 먼저 나온 쪽만 남긴다. */
let influencerRosterCache = null;
function influencerRoster() {
  if (influencerRosterCache) return influencerRosterCache;
  const sources = [];
  const collect = list => { if (Array.isArray(list)) sources.push(...list); };
  /* 캐릭터 파일마다 내보내는 방식이 달라 둘 다 본다 — promo-girls·blogger-character는
     window에 붙이고, normal-characters는 전역 const로만 있어 typeof로 확인해야 한다. */
  if (typeof window !== "undefined") {
    collect(window.NORMAL_CHARACTERS);
    collect(window.PROMO_GIRLS);
    collect(window.BLOGGER_CHARACTERS);
    collect(window.SINGER_CHARACTERS);
  }
  if (typeof NORMAL_CHARACTERS !== "undefined") collect(NORMAL_CHARACTERS);
  if (typeof PROMO_GIRLS !== "undefined") collect(PROMO_GIRLS);
  if (typeof BLOGGER_CHARACTERS !== "undefined") collect(BLOGGER_CHARACTERS);
  if (typeof SINGER_CHARACTERS !== "undefined") collect(SINGER_CHARACTERS);
  const seen = new Set();
  const roster = [];
  for (const entry of sources) {
    if (!entry || !entry.name || seen.has(entry.name)) continue;
    if (entry.eventGroup !== "인플루언서" && entry.eventGroup !== "연예인") continue;
    if (entry.side === "악성") continue;
    seen.add(entry.name);
    const tierKey = influencerTierKey(entry);
    const tier = INFLUENCER_TIERS[tierKey];
    roster.push({
      ...entry,
      tierKey,
      tierLabel: tier.label,
      bonus: tier.bonus,
      cost: tier.cost,
      durationMs: window.SINGER_CHARACTERS?.some?.(p => p?.name === entry.name) ? PLAZA_DURATION_MS : tier.durationMs,
    });
  }
  roster.sort((a, b) => a.cost - b.cost || String(a.name).localeCompare(String(b.name), "ko"));
  if (roster.length) influencerRosterCache = roster;
  return roster;
}

/* 오늘의 시청자수 — 등급마다 그럴듯한 범위를 두고 하루에 한 번만 훌아 준다.
   뽑은 값은 날짜와 함께 localStorage에 남겨, 같은 날 다시 열어도 순위가 바뀌지 않는다. */
const INFLUENCER_RANK_KEY = "sgb_influencer_ranking";
const INFLUENCER_VIEWERS = {
  top: [500_000, 1_500_000],
  star: [200_000, 800_000],
  rising: [40_000, 350_000],
  local: [5_000, 80_000],
};

/* 로컬 날짜 키 — 순위를 하루 단위로 가르는 기준이다. */
function todayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

/* 날짜별 시청자수 기록 — 2026-12-26 현민 님 "그 밑에 그래프로 시청자 수 등락폭도".
   저장본은 {date, viewers, history} 모양이다. history 는 {이름: [{date, viewers}, ...]} 로
   날짜가 바뀔 때마다 그날 값을 옮겨 쌓는다. 예전 저장본(history 없음)도 그대로 읽는다. */
const VIEWER_HISTORY_LIMIT = 30;
function cleanViewerHistory(source) {
  const history = {};
  if (!source || typeof source !== "object") return history;
  for (const [name, rows] of Object.entries(source)) {
    if (!Array.isArray(rows)) continue;
    const byDate = new Map();
    for (const row of rows) {
      if (!row || typeof row.date !== "string" || !Number.isFinite(row.viewers)) continue;
      byDate.set(row.date, {date: row.date, viewers: row.viewers});
    }
    if (!byDate.size) continue;
    history[name] = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-VIEWER_HISTORY_LIMIT);
  }
  return history;
}

function viewerHistoryWith(history, date, viewers) {
  const next = cleanViewerHistory(history);
  if (!date || !viewers || typeof viewers !== "object") return next;
  for (const [name, count] of Object.entries(viewers)) {
    if (!Number.isFinite(count)) continue;
    const rows = (next[name] || []).filter(row => row.date !== date);
    rows.push({date, viewers: count});
    next[name] = rows.sort((a, b) => a.date.localeCompare(b.date)).slice(-VIEWER_HISTORY_LIMIT);
  }
  return next;
}

/* 오늘 저장본을 만들 때 — 다른 날짜의 예전 저장본이 있으면 그날 값을 기록에 옮겨 두고 오늘 값을 더한다. */
function viewerStoreSnapshot(previous, date, viewers) {
  let history = cleanViewerHistory(previous && previous.history);
  if (previous && typeof previous.date === "string" && previous.date !== date && previous.viewers) {
    history = viewerHistoryWith(history, previous.date, previous.viewers);
  }
  history = viewerHistoryWith(history, date, viewers);
  return {date, viewers, history};
}

function readViewerStore() {
  try {
    const raw = window.localStorage.getItem(INFLUENCER_RANK_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object" || !parsed.viewers || typeof parsed.viewers !== "object") return null;
    return {date: parsed.date, viewers: parsed.viewers, history: cleanViewerHistory(parsed.history)};
  } catch (error) {
    return null;
  }
}

/* 저장이 막힌 환경(사생활 보호 모드 등)에서도 패널은 그대로 열리게 오류를 삼킨다. */
function saveViewerStore(store) {
  try {
    window.localStorage.setItem(INFLUENCER_RANK_KEY, JSON.stringify(store));
  } catch (error) {
    /* 저장소가 막혀 있으면 이번 화면의 추첨값만 쓰고 넘어간다. */
  }
}

/* 한 인물의 날짜별 시청자수 기록 — 최근 7일(기록이 적으면 있는 만큼).
   오늘 값이 빠진 날은 건너뛰고, 오늘 값이 아직 기록에 없으면 저장본의 오늘 값으로 채운다. */
function viewerHistoryOf(name) {
  const store = readViewerStore();
  const today = todayKey();
  const storeRows = store && store.history ? store.history[name] : null;
  const cacheRows = influencerViewerCache && influencerViewerCache.history ? influencerViewerCache.history[name] : null;
  const rows = Array.isArray(storeRows) && storeRows.length ? storeRows
    : Array.isArray(cacheRows) && cacheRows.length ? cacheRows : [];
  let clean = cleanViewerHistory({[name]: rows})[name] || [];
  const todayCount = store && store.date === today && Number.isFinite(store.viewers?.[name]) ? store.viewers[name]
    : influencerViewerCache && influencerViewerCache.date === today && Number.isFinite(influencerViewerCache.viewers?.[name])
      ? influencerViewerCache.viewers[name] : NaN;
  if (Number.isFinite(todayCount) && !clean.some(row => row.date === today)) {
    clean = [...clean, {date: today, viewers: todayCount}].sort((a, b) => a.date.localeCompare(b.date)).slice(-VIEWER_HISTORY_LIMIT);
  }
  return clean.slice(-7);
}

/* 시청자수 순위 — 오늘 날짜의 저장본이 있고 후보 전원의 값이 들어 있으면 그대로 쓰고,
   날짜가 바뀌었거나 새 후보가 생겼으면 오늘 몫을 새로 뽑는다. 1위가 맨 위.
   저장소가 막힌 화면에서도 같은 날 순위가 흘들지 않도록 메모리에도 한 번 보관해 둔다. */
let influencerViewerCache = null;
function influencerRanking() {
  const roster = influencerRoster();
  if (!roster.length) return [];
  const date = todayKey();
  const finished = source => Boolean(source) && source.date === date
    && roster.every(person => Number.isFinite(source.viewers[person.name]));
  const store = readViewerStore();
  const finishedStore = finished(store);
  const finishedCache = finished(influencerViewerCache);
  const viewers = finishedStore ? store.viewers
    : finishedCache ? influencerViewerCache.viewers
      : {};
  if (!finishedStore && !finishedCache) {
    for (const person of roster) {
      const [low, high] = INFLUENCER_VIEWERS[person.tierKey] || INFLUENCER_VIEWERS.rising;
      viewers[person.name] = Math.round((low + Math.random() * (high - low)) / 100) * 100;
    }
    influencerViewerCache = viewerStoreSnapshot(store, date, viewers);
    saveViewerStore(influencerViewerCache);
  } else if (finishedCache && !finishedStore) {
    influencerViewerCache = viewerStoreSnapshot(store, date, viewers);
    saveViewerStore(influencerViewerCache);
  } else {
    /* 오늘 저장본은 이미 있다 — 예전 형식(history 없음)이면 오늘 값을 기록에 한 번 더해 둔다. */
    const snapshot = viewerStoreSnapshot(store, date, viewers);
    const known = store.history || {};
    const changed = Object.keys(snapshot.history).some(name => JSON.stringify(known[name] || []) !== JSON.stringify(snapshot.history[name]));
    if (changed) { saveViewerStore(snapshot); store.history = snapshot.history; }
    if (!finishedCache) influencerViewerCache = snapshot;
  }
  const rows = roster.map(person => ({...person, viewers: viewers[person.name]}));
  rows.sort((a, b) => b.viewers - a.viewers || String(a.name).localeCompare(String(b.name), "ko"));
  // 오늘의 순위로 신규 계약 월액을 정하고, 고용 시 계약서에 그대로 저장한다.
  const high = INFLUENCER_TIERS.top.cost;
  const low = INFLUENCER_TIERS.local.cost;
  rows.forEach((person, index) => {
    person.rank = index + 1;
    const fraction = index / Math.max(1, rows.length - 1);
    person.cost = Math.round((high - (high - low) * fraction) / 10000) * 10000;
    const {top, local} = INFLUENCER_TIERS;
    person.bonus = Math.round(100 * (top.bonus - (top.bonus - local.bonus) * fraction)) / 100;
  });
  return rows;
}

/* 시청자수 표기 — 1만 명 이상은 “42.5만명”, 그 아래는 “8,400명”처럼. */
function formatViewerCount(count) {
  if (!Number.isFinite(count)) return "";
  if (count >= 100_000_000) return Number((count / 100_000_000).toFixed(1)) + "억명";
  if (count >= 10_000) {
    const man = count / 10_000;
    return (man >= 100 ? Math.round(man).toLocaleString("ko-KR") : man.toFixed(1)) + "만명";
  }
  return new Intl.NumberFormat("ko-KR").format(count) + "명";
}
function formatViewers(count) {
  if (!Number.isFinite(count)) return "";
  if (count === 0) return "시청자 0명";
  return "시청자 " + formatViewerCount(count);
}

/* 그래프 축 숫자 — “42.5만”처럼 짧게. */
function viewerShort(count) {
  if (!Number.isFinite(count)) return "";
  if (count >= 100_000_000) return Number((count / 100_000_000).toFixed(1)) + "억";
  if (count >= 10_000) {
    const man = count / 10_000;
    return (man >= 100 ? Math.round(man).toLocaleString("ko-KR") : man.toFixed(1)) + "만";
  }
  return new Intl.NumberFormat("ko-KR").format(count);
}

/* 무대 「행사 섭외」 전용 출연료·공연 효과 — 2026-12-10 현민 님 "섭외비 유명한 가수는 더 올려주고".
   오른쪽 메뉴 인플루언서 창의 광고 단가(INFLUENCER_TIERS)는 그대로 두고, 무대에서 부를 때만
   이 표를 쓴다. 탑클래스는 로컬 가수의 다섯 배이고, 아이돌 지망생·댄서(rookie)는
   가장 싸다 — 이름값과 공연 규모에 따른 격차를 그대로 보여 준다. */
const PLAZA_DURATION_MS = 60_000;

/* ── 광장 행사 3종 · 종료 랜덤 매출 팝업 (2026-12-22 현민 님 #54607) ──────────
   현민 님 요청: "행사 이벤트 창 디자인좀 바꿔줄래 뭔가 창만 있는게 허전해 보여서
   종류도 20% 특별 할인 행사 · 1+1 행사 진행 · 사은품 증정행사 같이 나눠놓고
   행사 끝나면 팝업으로 행사 종료 행사로 인한 매출 얼마 발생 이렇게 해줘 랜덤하게
   - % ~ + % 까지"
   · 세 행사 모두 무료 · 60초(PLAZA_DURATION_MS) — 기존 광장 행사 흐름과 3장 s3-5
     note("event", business) 훅을 그대로 쓴다(시작 버튼에서 한 번 기록).
   · 결과는 행사별 범위 안에서 정수 % 하나를 뽑아
     (현재 건물의 60초 기준 예상 매출 = settlementAmount × 60초/5초) × % 로 계산한다.
     양수는 business.cash·revenue에 더하고, 음수는 보유 현금 한도 안에서 차감한다.
   · 종료 결과는 business.eventResults 대기열에 넣어 두어 패널이 열려 있든 메인 화면이든
     (또는 새로고침 뒤에도) 결과 팝업이 한 번만 뜨게 한다. */
const PLAZA_EVENT_TYPES = [
  { id: "discount", name: "20% 특별 할인 행사", short: "20% 할인", tag: "안정형",
    desc: "전 품목 20% 할인으로 손님 발길을 붙잡습니다.",
    metric: "손님 유입", min: -10, max: 35, cost: 0, durationMs: PLAZA_DURATION_MS },
  { id: "oneplusone", name: "1+1 행사 진행", short: "1+1", tag: "대박형",
    desc: "하나 사면 하나 더! 화제성을 노리는 승부수입니다.",
    metric: "화제성", min: -20, max: 60, cost: 0, durationMs: PLAZA_DURATION_MS },
  { id: "gift", name: "사은품 증정 행사", short: "사은품", tag: "균형형",
    desc: "구매 고객에게 사은품을 드려 단골 호감도를 쌓습니다.",
    metric: "호감도", min: -5, max: 40, cost: 0, durationMs: PLAZA_DURATION_MS },
];
const PLAZA_EVENT_ICONS = {
  discount: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.4 12.1 12.1 3.4H20v7.9l-8.7 8.7z"/><circle cx="15.9" cy="7.4" r="1.35"/><path d="M8.9 15.1l5.6-5.6M9.4 10.1h.01M14.4 14.9h.01"/></svg>',
  oneplusone: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><text x="12" y="16.4" text-anchor="middle" font-size="10.6" font-weight="900" fill="currentColor" stroke="none">1+1</text></svg>',
  gift: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="10.2" width="16" height="9.4" rx="1.8"/><path d="M3 6.8h18v3.4H3zM12 6.8v12.8M12 6.8c-2.4 0-4.2-1.1-4.2-2.3S9.6 3 12 6.8c2.4-3.8 4.2-2.3 4.2-2.3S14.4 6.8 12 6.8z"/></svg>',
};
function plazaEventById(id) {
  return PLAZA_EVENT_TYPES.find(type => type.id === id) || PLAZA_EVENT_TYPES[0];
}
function plazaEventTypeOf(business) {
  return plazaEventById(business && business.eventType);
}
function plazaEventRangeText(type) {
  const t = type || PLAZA_EVENT_TYPES[0];
  return (t.min < 0 ? "-" + Math.abs(t.min) : "+" + t.min) + "% ~ +" + t.max + "%";
}

/* 지금 건물의 60초 기준 예상 매출 — 5초 정산 1회(settlementAmount)를 60초/5초=12배.
   점장이 있는 매장이 없으면 0원이고, 팝업은 그대로 0원·코멘트로 정직하게 보여 준다. */
function plazaEventBaseSales(business, durationMs = PLAZA_DURATION_MS) {
  if (!business) return 0;
  let tick = 0;
  try { tick = settlementAmount(business); } catch (error) { tick = 0; }
  const perTick = Math.max(0, Number(tick) || 0);
  const ratio = Math.max(0, Number(durationMs) || PLAZA_DURATION_MS) / ECONOMY.salesIntervalMs;
  return Math.max(0, Math.round(perTick * ratio));
}
function rollPlazaEventResult(business, type) {
  const t = type || PLAZA_EVENT_TYPES[0];
  const span = Math.max(0, t.max - t.min);
  const percent = Math.max(t.min, Math.min(t.max, t.min + Math.floor(Math.random() * (span + 1))));
  const durationMs = Number(t.durationMs) || PLAZA_DURATION_MS;
  const base = plazaEventBaseSales(business, durationMs);
  const rawAmount = Math.round(base * percent / 100);
  return { typeId: t.id, typeName: t.name, tag: t.tag, metric: t.metric,
    min: t.min, max: t.max, percent, base, durationMs, rawAmount };
}

/* 행사 시작 — 상태만 세운다. note("event") 기록은 화면(시작 버튼)에서 한 번 부른다. */
function startPlazaEvent(business, typeId, now = Date.now()) {
  if (!business) return null;
  if (plazaBoothActive(business, now)) return null;
  const type = plazaEventById(typeId);
  business.eventActive = true;
  business.eventType = type.id;
  business.eventStartedAt = now;
  business.eventEndsAt = now + (Number(type.durationMs) || PLAZA_DURATION_MS);
  return type;
}

/* 행사 종료 정산 — 랜덤 % × 60초 예상 매출. 결과를 cash·revenue에 반영하고
   business.eventResults 대기열에 넣어 종료 팝업을 띄운다. 이미 끝난 행사면 null. */
function completePlazaEvent(business, reason = "timeout") {
  if (!business || !business.eventActive) return null;
  const type = plazaEventTypeOf(business);
  const result = rollPlazaEventResult(business, type);
  const cashBefore = Math.max(0, Math.floor(Number(business.cash) || 0));
  let amount = result.rawAmount;
  if (amount < 0) amount = -Math.min(-amount, cashBefore);
  business.cash = cashBefore + amount;
  business.revenue = Math.max(0, Math.round(Number(business.revenue) || 0) + amount);
  result.amount = amount;
  result.capped = amount !== result.rawAmount;
  result.reason = reason;
  result.at = Date.now();
  business.eventActive = false;
  business.eventEndsAt = 0;
  business.eventType = "";
  business.eventStartedAt = 0;
  if (!Array.isArray(business.eventResults)) business.eventResults = [];
  business.eventResults.push(result);
  schedulePlazaResultPopup(business, 0);
  return result;
}
function plazaBoothActive(business, now = Date.now()) {
  if (!business) return false;
  if (!business.eventActive) {
    if (Array.isArray(business.eventResults) && business.eventResults.length) schedulePlazaResultPopup(business, 350);
    return false;
  }
  if (!Number.isFinite(business.eventEndsAt)) {
    business.eventEndsAt = now + (Number(plazaEventTypeOf(business).durationMs) || PLAZA_DURATION_MS);
  }
  if (business.eventEndsAt > now) return true;
  completePlazaEvent(business, "timeout");
  return false;
}

/* ── 행사 종료 결과 팝업 (별도 <dialog id="eventResultDialog">) ───────────────
   패널(#betaPanel)이 열려 있어도 그 위에 최상위 레이어로 뜨고, 메인 화면에서
   시간이 다 돼 끝난 경우에도 뜬다. [확인]을 누르면 대기열에서 결과를 빼고
   plazaEventHooks.refresh(저장·메인·패널 다시 그리기)를 부른다. */
const plazaEventHooks = { refresh: null };
let plazaPopupBusiness = null;
let plazaResultDialogEl = null;
let plazaResultTimer = 0;
function ensurePlazaResultDialog() {
  if (plazaResultDialogEl && plazaResultDialogEl.isConnected) return plazaResultDialogEl;
  const dialog = document.createElement("dialog");
  dialog.id = "eventResultDialog";
  dialog.className = "evr-dialog";
  dialog.setAttribute("aria-labelledby", "evrTitle");
  dialog.innerHTML = ''
    + '<div class="evr-card">'
    +   '<div class="evr-sparks" aria-hidden="true">' + '<i></i>'.repeat(8) + '</div>'
    +   '<div class="evr-ribbon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 14 9l6 .4-4.7 3.8L17 19.6 12 16l-5 3.6 1.7-6.4L4 9.4 10 9z"/></svg><h2 id="evrTitle">행사 종료</h2></div>'
    +   '<p class="evr-event" data-evr-event></p>'
    +   '<div class="evr-score" data-evr-score><span class="evr-pct" data-evr-pct></span></div>'
    +   '<div class="evr-amount-box"><span class="evr-amount-label">행사로 인한 매출</span><strong class="evr-amount" data-evr-amount></strong></div>'
    +   '<p class="evr-base" data-evr-base></p>'
    +   '<p class="evr-comment" data-evr-comment></p>'
    +   '<button type="button" class="evr-confirm" data-evr-confirm>확인</button>'
    + '</div>';
  document.body.append(dialog);
  dialog.querySelector("[data-evr-confirm]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    const business = plazaPopupBusiness;
    if (!business || dialog.dataset.shown !== "1") return;
    dialog.dataset.shown = "0";
    if (Array.isArray(business.eventResults) && business.eventResults.length) {
      business.eventResults.shift();
      if (!business.eventResults.length) delete business.eventResults;
    }
    if (typeof plazaEventHooks.refresh === "function") {
      try { plazaEventHooks.refresh(); } catch (error) { /* 저장·갱신 실패는 다음 틱에 */ }
    }
    if (Array.isArray(business.eventResults) && business.eventResults.length) schedulePlazaResultPopup(business, 260);
  });
  plazaResultDialogEl = dialog;
  return dialog;
}
function plazaResultComment(type, result) {
  if (result.base <= 0) return "매출이 잡히는 매장이 없어 이번 행사는 0원으로 정산됐어요.";
  if (result.percent >= 30) {
    return type.id === "oneplusone" ? "대박! 1+1 소문이 퍼져 손님이 몰렸습니다."
      : type.id === "gift" ? "대박! 사은품을 찾아 손님이 줄을 섰습니다."
        : "대박! 할인 소문이 퍼져 손님이 몰렸습니다.";
  }
  if (result.percent > 0) return "행사 효과를 톡톡히 봤어요. 매출이 올랐습니다.";
  if (result.percent === 0) return "본전이에요. 다음 행사에서는 더 크게 웃어 봐요!";
  if (result.percent <= -15) return "생각보다 손해가 컸어요. 다음엔 행사 종류를 바꿔 볼까요?";
  return "아쉽게 소폭 손해를 봤어요. 다음 행사에서는 만회해 봐요!";
}
function renderPlazaResultDialog(dialog, result) {
  const type = plazaEventById(result.typeId);
  const sign = result.percent > 0 ? "up" : result.percent < 0 ? "down" : "even";
  const score = dialog.querySelector("[data-evr-score]");
  score.classList.remove("is-up", "is-down", "is-even");
  score.classList.add("is-" + sign);
  dialog.querySelector("[data-evr-event]").textContent = "광장 행사 · " + (result.typeName || type.name);
  dialog.querySelector("[data-evr-pct]").textContent = (result.percent > 0 ? "+" : "") + result.percent + "%";
  const amountNode = dialog.querySelector("[data-evr-amount]");
  const amount = Math.round(Number(result.amount) || 0);
  amountNode.textContent = (amount > 0 ? "+" : amount < 0 ? "-" : "") + formatWon(Math.abs(amount));
  amountNode.classList.remove("is-up", "is-down", "is-even");
  amountNode.classList.add("is-" + sign);
  let baseText = "행사 기간 예상 매출 " + formatWon(Math.max(0, Math.round(Number(result.base) || 0)))
    + " × " + result.percent + "%";
  if (result.capped) baseText += " · 보유 현금 한도 안에서 반영";
  dialog.querySelector("[data-evr-base]").textContent = baseText;
  dialog.querySelector("[data-evr-comment]").textContent = plazaResultComment(type, result);
  dialog.dataset.shown = "1";
  dialog.dataset.resultType = result.typeId;
  dialog.dataset.percent = String(result.percent);
  dialog.dataset.amount = String(amount);
}
function showNextPlazaResult() {
  const business = plazaPopupBusiness;
  if (!business || !Array.isArray(business.eventResults) || !business.eventResults.length) return;
  if (typeof document === "undefined" || !document.body) return;
  const dialog = ensurePlazaResultDialog();
  if (dialog.open) return;
  renderPlazaResultDialog(dialog, business.eventResults[0]);
  try { dialog.showModal(); } catch (error) { dialog.setAttribute("open", ""); }
}
function schedulePlazaResultPopup(business, delay = 0) {
  if (!business || !Array.isArray(business.eventResults) || !business.eventResults.length) return;
  plazaPopupBusiness = business;
  if (plazaResultTimer) return;
  if (plazaResultDialogEl && plazaResultDialogEl.open) return;
  plazaResultTimer = window.setTimeout(() => {
    plazaResultTimer = 0;
    showNextPlazaResult();
  }, Math.max(0, Number(delay) || 0));
}
if (typeof window !== "undefined") {
  window.SGBPlazaEvent = {
    TYPES: PLAZA_EVENT_TYPES,
    typeOf: plazaEventTypeOf,
    active: plazaBoothActive,
    start: startPlazaEvent,
    complete: completePlazaEvent,
    roll: rollPlazaEventResult,
    baseSales: plazaEventBaseSales,
    rangeText: plazaEventRangeText,
  };
}
const STAGE_FEES = {
  top: {label: "탑클래스 가수", cost: 3_000_000, bonus: 0.90, durationMs: PLAZA_DURATION_MS},
  star: {label: "스타 가수", cost: 2_000_000, bonus: 0.60, durationMs: PLAZA_DURATION_MS},
  rising: {label: "라이징 가수", cost: 1_200_000, bonus: 0.42, durationMs: PLAZA_DURATION_MS},
  local: {label: "로컬 가수", cost: 600_000, bonus: 0.26, durationMs: PLAZA_DURATION_MS},
  rookie: {label: "신인 · 무대 지망생", cost: 300_000, bonus: 0.14, durationMs: PLAZA_DURATION_MS},
};

/* 행사 섭외 카드에 적는 장르·대표곡·동원 규모 — 이름이 없으면 직업으로 대신한다. */
const STAGE_PROFILES = {
  "리스트": {genre: "클래식 크로스오버 · 피아노", song: "라 캄파넬라 리믹스", draw: "객석 3,000석 매진"},
  "황진이": {genre: "국악 팝 · 디바", song: "송도 삼백 리", draw: "전국 투어 매진"},
  "이즈모노 오쿠니": {genre: "퍼포먼스 팝", song: "가부키 비트", draw: "페스티벌 헤드라이너"},
  "우륵": {genre: "국악 크로스오버", song: "가야금 소나타", draw: "공연장 1,200석"},
  "사포": {genre: "발라드 · 싱어송라이터", song: "레스보스의 밤", draw: "음원 차트 3위"},
  "진채선": {genre: "판소리 · 트로트", song: "진도 아리랑", draw: "장날 무대 만원"},
  "부디카": {genre: "랩 · 힙합", song: "전차를 멈춰라", draw: "클럽 투어 매진"},
  "잔 다르크": {genre: "록 밴드", song: "오를레앙", draw: "동네 공연장"},
  "모차르트": {genre: "재즈 피아노 팝", song: "밤의 소나타", draw: "호텔 라운지"},
  "김삿갓": {genre: "포크", song: "떠돌이 시 한 수", draw: "축제 무대"},
  "오르페우스": {genre: "어쿠스틱 커버", song: "지하철 커버 라이브", draw: "구독자 4만"},
  "채원": {genre: "아이돌 댄스 팝", song: "데뷔 전 연습 영상", draw: "연습실 팬 200명"},
  "예린": {genre: "스트릿 댄스 · 퍼포먼스", song: "크루 배틀 셋", draw: "스트릿 크루 300명"},
};

/* 무대에 설 수 있는 사람인가 — 2026-12-10 현민 님 "행사 섭외는 가수 관련된 사람만",
   이어 "아이돌 지망생이랑 댄서도 섭외 가능하게". 가수·보컬·래퍼·커버송과 무대 인력인
   아이돌 지망생·댄서만 남기고, 배우·기자·먹방/게임/뷰티 유튜버·패션/리뷰 크리에이터는 뺀다.
   (커버송 유튜버 오르페우스는 '유튜버'지만 노래하는 사람이라 남긴다.) */
function isStageTalent(person) {
  if (!person || !person.name) return false;
  const text = [person.category, person.subCategory, person.job].filter(Boolean).join(" ");
  if (!text) return false;
  const offStage = /배우|기자|블로거|크리에이터|먹방|게임|뷰티|패션|브이로그|채널/.test(text);
  if (offStage && !/커버송/.test(text)) return false;
  return /가수|보컬|래퍼|커버송|아이돌 지망생|아이돌 연습생|댄서|댄스|퍼포먼스/.test(text);
}

/* 무대 등급 — 아이돌 지망생·연습생·댄서는 rookie, 나머지는 인플루언서 등급을 그대로 따른다. */
function stageTierKey(entry) {
  const text = [entry.category, entry.subCategory, entry.job].filter(Boolean).join(" ");
  if (/지망생|연습생|댄서|댄스/.test(text)) return "rookie";
  const key = influencerTierKey(entry);
  return STAGE_FEES[key] ? key : "local";
}

/* 무대 초청 라인업 — 가수 관련 인물만, 출연료가 센(이름값 큰) 순으로 세운다.
   오늘의 시청자수는 인플루언서 순위와 같은 추첨값을 쓰되, 화면에는 순위 없이
   '관객 흡입력'으로만 보여 준다(2026-12-10 현민 님 "목록에 순위는 빼줘"). */
function stageLineup() {
  const viewers = new Map(influencerRanking().map(person => [person.name, person.viewers]));
  const lineup = [];
  const seen = new Set();
  for (const person of influencerRoster()) {
    if (!isStageTalent(person) || seen.has(person.name)) continue;
    seen.add(person.name);
    const tierKey = stageTierKey(person);
    const tier = STAGE_FEES[tierKey];
    const profile = STAGE_PROFILES[person.name] || {};
    lineup.push({
      ...person,
      stageTierKey: tierKey,
      tierLabel: tier.label,
      cost: tier.cost,
      bonus: tier.bonus,
      durationMs: tier.durationMs,
      genre: profile.genre || person.job || "무대",
      song: profile.song || "",
      draw: profile.draw || "",
      drawScore: Math.max(1, Math.min(5, Math.round((tier.bonus / 0.9) * 5))),
      viewers: viewers.get(person.name) || 0,
    });
  }
  lineup.sort((a, b) => b.cost - a.cost || String(a.name).localeCompare(String(b.name), "ko"));
  return lineup;
}

/* 출연료 표기 — 카드에서는 "300만 원"처럼 짧게. */
function formatFee(amount) {
  if (amount >= 100_000_000) return (amount / 100_000_000).toFixed(1).replace(/\.0$/, "") + "억";
  if (amount >= 10_000) return new Intl.NumberFormat("ko-KR").format(Math.round(amount / 10_000)) + "만";
  return new Intl.NumberFormat("ko-KR").format(amount);
}

/* 광고 협찬 — 광고료는 오늘의 시청자수로 매기고(1명당 2.5원, 1만원 단위, 최소 20만원),
   결과는 인터뷰 네 컷(대박·좋아요·떡락·나락)을 그대로 쓴다. 결과는 일정 시간 매출 배율로 남는다. */
const AD_RESULTS = {
  great: {key: "great", image: "assets/events/interview-great.png", title: "광고 대박", multiplier: 1.6, durationMs: 300_000},
  good: {key: "good", image: "assets/events/interview-good.png", title: "광고 좋았어요", multiplier: 1.25, durationMs: 180_000},
  fail: {key: "fail", image: "assets/events/interview-fail.png", title: "광고 떡락", multiplier: 0.8, durationMs: 120_000},
  ruin: {key: "ruin", image: "assets/events/interview-ruin.png", title: "광고 나락", multiplier: 0.55, durationMs: 120_000},
};
const AD_WEIGHTS = [["great", 15], ["good", 35], ["fail", 35], ["ruin", 15]];
const AD_MIN_MULTIPLIER = 0.5;
const AD_MAX_MULTIPLIER = 3;

function adRateOf(person) {
  const viewers = Number(person && person.viewers) || 0;
  return Math.max(200_000, Math.round((viewers * 2.5) / 10_000) * 10_000);
}

function pickAdResult() {
  const total = AD_WEIGHTS.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.random() * total;
  for (const [key, weight] of AD_WEIGHTS) {
    if (roll < weight) return AD_RESULTS[key];
    roll -= weight;
  }
  return AD_RESULTS.good;
}

function clampAdMultiplier(value) {
  return Math.round(Math.min(AD_MAX_MULTIPLIER, Math.max(AD_MIN_MULTIPLIER, value)) * 100) / 100;
}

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
  ruin: {image: "assets/events/interview-ruin.webp", title: "방송 나락", factor: 0.5, bonusCash: 0},
};

/* ── 새 게임 시작 작물 (현민 님 2026-12-15) ─────────────────────────────
   "테스트하려고 그러는데, 지금 내가 텃밭 가지는 거 있잖아. 작물들.
    그거를 첫 시작을 20개씩으로 해줄래, 다?"
   → 2026-12-15 10:48 "내가 10개씩 가지게 시작하게 해달라니까, 이거 테스트 때문에."
   · 새 게임(newBusiness)에서만 채운다 — 진행 중인 저장본의 gardenHarvest·pantry는
     불러오기(loadProfile)에서 손대지 않으므로 기존 세이브는 그대로 남는다.
   · 키·순서는 garden.js 의 CROPS 6종과 같다. 개수를 바꾸려면 START_CROP_EACH만 고친다. */
const START_CROP_KEYS = ["lettuce", "tomato", "chili", "cucumber", "cabbage", "strawberry"];
const START_CROP_EACH = 10;

function startingGardenHarvest() {
  const out = {};
  for (const key of START_CROP_KEYS) out[key] = START_CROP_EACH;
  return out;
}

/* ── 텃밭 씨앗값 (현민 님 2026-12-26) ──────────────────────────────────────
   "텃밭에서 재배할 때 있잖아. 그 재배 품종마다 가격이 좀 나가게 해줄래? 씨를 뿌릴 때마다."
   · 씨를 뿌릴 때마다(직접 심기 plantPlot · 자동 이어 심기 autoPlant · 수확 뒤 이어 심기) 작물마다 이 값을 현금에서 뗀다.
   · 재배 시간·수확량에 맞춰 차등 — 상추(6분·1개) 1,000원 … 딸기(24분·2개) 6,000원.
     시장 '채소·과일' 1개 값 3,000원과 견주어 수확물 값(1~2개)보다 조금 낮게 잡았다.
   · 낸 돈은 business.gardenCostLedger[월].seed 에 '텃밭 관리비'로 쌓인다(비서 월간 지출 결재서).
   · 숫자를 바꾸려면 이 한 표만 고친다. */
const GARDEN_CROP_ORDER = ["lettuce", "chili", "cucumber", "tomato", "cabbage", "strawberry"];
const GARDEN_CROP_NAMES = {lettuce: "상추", chili: "고추", cucumber: "오이", tomato: "토마토", cabbage: "배추", strawberry: "딸기"};
const GARDEN_SEED_COST = {lettuce: 1_000, chili: 1_500, cucumber: 2_000, tomato: 3_000, cabbage: 4_500, strawberry: 6_000};
function gardenSeedCost(crop) {
  const cost = Number(GARDEN_SEED_COST[crop]);
  return Number.isFinite(cost) && cost > 0 ? cost : 0;
}

/* ── 텃밭 관리비 장부 — 이번 달에 심은 씨앗값 (현민 님 2026-12-26) ──────────────
   비서 「월간 지출 결재서」의 '텃밭 관리비' 줄과 내역확인이 읽는다.
   business.gardenCostLedger = { "YYYY-MM": { seed: 합계, count: 심은 횟수, byCrop: { key: {count, amount} } } }
   · 씨앗값은 심을 때 이미 현금에서 빠져나간 돈이라 비서 창에서 다시 납부하지 않는다(내역확인만).
   · 예전 저장본에 없으면 0으로 읽고, normalizeGardenCostLedger가 모양을 맞춘다. */
function gardenCostLedgerOf(business) {
  if (!business || typeof business !== "object") return {};
  const raw = business.gardenCostLedger;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) business.gardenCostLedger = {};
  return business.gardenCostLedger;
}

function recordGardenSeedCost(business, crop, amount) {
  if (!business || !crop) return 0;
  const fee = Math.max(0, Math.round(Number(amount) || 0));
  if (!(fee > 0)) return 0;
  const month = taxMonthKey();
  const ledger = gardenCostLedgerOf(business);
  const prev = ledger[month] && typeof ledger[month] === "object" && !Array.isArray(ledger[month]) ? ledger[month] : {};
  const byCrop = prev.byCrop && typeof prev.byCrop === "object" && !Array.isArray(prev.byCrop) ? {...prev.byCrop} : {};
  const old = byCrop[crop] && typeof byCrop[crop] === "object" ? byCrop[crop] : {};
  byCrop[crop] = {
    count: Math.max(0, Math.floor(Number(old.count) || 0)) + 1,
    amount: Math.max(0, Math.round(Number(old.amount) || 0)) + fee,
  };
  ledger[month] = {
    seed: Math.max(0, Math.round(Number(prev.seed) || 0)) + fee,
    count: Math.max(0, Math.floor(Number(prev.count) || 0)) + 1,
    byCrop,
  };
  return fee;
}

function gardenCostOf(business, month = taxMonthKey()) {
  const raw = business && business.gardenCostLedger && typeof business.gardenCostLedger === "object"
    ? business.gardenCostLedger[month] : null;
  const entry = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : null;
  const seed = entry ? Math.max(0, Math.round(Number(entry.seed) || 0)) : 0;
  return {month, seed, count: entry ? Math.max(0, Math.floor(Number(entry.count) || 0)) : 0,
    byCrop: entry && entry.byCrop && typeof entry.byCrop === "object" && !Array.isArray(entry.byCrop) ? entry.byCrop : {}};
}

/* 비서 창 「텃밭 관리비 내역확인」 — 작물별 씨앗값(개수·금액) + 합계. */
function gardenCostDetailOf(business) {
  const month = taxMonthKey();
  const cost = gardenCostOf(business, month);
  const rows = [];
  for (const key of GARDEN_CROP_ORDER) {
    const item = cost.byCrop[key] && typeof cost.byCrop[key] === "object" ? cost.byCrop[key] : null;
    const count = item ? Math.max(0, Math.floor(Number(item.count) || 0)) : 0;
    const amount = item ? Math.max(0, Math.round(Number(item.amount) || 0)) : 0;
    if (!count && !amount) continue;
    rows.push({key, name: GARDEN_CROP_NAMES[key] || key, count, amount, unit: gardenSeedCost(key)});
  }
  /* 작물 순서에 없는 옛 키가 섞여 있어도 합계와 어긋나지 않게 나머지를 한 줄로 더한다. */
  const listed = rows.reduce((sum, row) => sum + row.amount, 0);
  const rest = Math.max(0, cost.seed - listed);
  if (rest) rows.push({key: "etc", name: "그 밖의 씨앗", count: 0, amount: rest, unit: 0});
  return {month, monthLabel: taxMonthLabel(month), rows, count: cost.count, total: cost.seed};
}

/* 저장본 다듬기 — 텃밭 관리비 장부 모양을 맞춘다(두 번 불러도 같다). 예전 저장본은 빈 장부. */
function normalizeGardenCostLedger(business) {
  if (!business || typeof business !== "object") return business;
  const raw = gardenCostLedgerOf(business);
  const clean = {};
  for (const [month, entry] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}$/.test(month) || !entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const byCrop = {};
    const source = entry.byCrop && typeof entry.byCrop === "object" && !Array.isArray(entry.byCrop) ? entry.byCrop : {};
    for (const [key, item] of Object.entries(source)) {
      if (!item || typeof item !== "object") continue;
      const count = Math.max(0, Math.floor(Number(item.count) || 0));
      const amount = Math.max(0, Math.round(Number(item.amount) || 0));
      if (!count && !amount) continue;
      byCrop[key] = {count, amount};
    }
    const seed = Math.max(0, Math.round(Number(entry.seed) || 0));
    const count = Math.max(0, Math.floor(Number(entry.count) || 0));
    if (!seed && !count && !Object.keys(byCrop).length) continue;
    clean[month] = {seed, count, byCrop};
  }
  business.gardenCostLedger = clean;
  return business;
}

/* 남화노선의 경영 수업. 일일 기록은 한국 시간 자정에 교체한다. */
const MANAGER_DRAW_PRICE = 2_000_000;
const STAFF_DRAW_PRICE = 500_000;
const QUEST_MAIN = [
  /* 2026-12-18 현민 님: "1일 테스트에는 점장 뽑기를 코인을 주지 않는 걸로" —
     첫 퀘스트(가게 문 열기)가 주던 점장 코인 1개를 빼고 현금 20만 원으로 바꿨다.
     이제 첫날엔 코인 없이 현금으로만 점장을 뽑을 수 있다. */
  ["open","첫 가게의 문을 열게","건물 관리에서 미분양 층을 골라 업종을 정하고 개업하게.","bld","cash",200000],
  ["hire","점장을 모셔 오게","점장 채용에서 장수 한 명을 영입하게. 받은 점장 코인을 쓰면 채용비를 아낄 수 있네.","hire","cash",300000],
  ["lead","가게를 맡길 사람","직원 관리에서 영업 중인 층의 점장 자리에 장수를 배치하게. 그래야 매출이 생긴다네.","staff","cash",200000],
  ["sales","첫 매출을 확인하게","가게를 열고 점장을 앉힌 뒤 매출이 들어올 때까지 기다리게. 매출 관리에서 흐름을 읽어 보게나.","revenue","cash",200000],
  ["team","함께 일할 직원","직원 채용에서 직원이나 알바를 한 명 데려오게. 대기 중에도 월급이 나가니 한 명이면 충분하네.","staffHire","cash",200000],
  ["work","일손이 필요한 곳","직원 관리에서 영업 중인 매장에 직원이나 알바 한 명을 배치하게. 이미 일하고 있다면 됐네.","staff","cash",300000],
  ["crop","텃밭에서 거둔 결실","텃밭에서 작물을 심고 다 자라면 한 번 수확하게. 일손 둘을 두면 수확도 맡길 수 있네.","garden","cash",500000],
  ["craft","첫 명물 제작","명물 관리에서 작물 두 가지와 제작비를 확인하고 명물 하나를 만들어 보게.","myeongmul","cash",500000],
  ["wear","명물의 주인","만든 명물 하나를 장수에게 장착하게. 전용 장수라면 인연 효과까지 얻는다네.","myeongmul","manager",1],
  /* 2026-12-20 — 남화노선 합류는 스토리 메인 M50(12장 s12-5) 한 곳으로 옮겼다(결정 ②).
     경영 수업 마지막 보상은 현금 50만 원으로 바꿨다(mentor 보상 제거) — 그에 맞게 안내 문구도 다듬었다. */
  ["upgrade","더 넓은 영업의 길","건물 관리에서 매장 한 곳을 인테리어 2단계로 올려 보게. 열 가지 수업을 모두 마치면 보상금 50만 원을 주지.","bld","cash",500000]
];
const QUEST_DAILY = [
  ["staff","오늘의 근무표","직원 관리를 열어 누가 일하고 누가 대기 중인지 살펴보게.","staff","cash",30000],
  ["revenue","매출 장부 펴기","매출 관리에서 오늘 어느 층이 잘되는지 확인하게.","revenue","cash",30000],
  ["bank","은행에 들르기","은행에서 대출 한도와 이자를 확인하게. 돈을 빌릴 필요는 없네.","bank","cash",40000],
  ["harvest","오늘의 수확","텃밭에서 한 번 수확하게. 자동 수확도 인정해 주지.","garden","cash",50000],
  ["earn","오늘 매출 10만 원","점장을 배치하고 오늘 매출 10만 원을 달성하게. 보상으로 받은 돈은 매출에 넣지 않네.","revenue","cash",100000]
];
function questDay(now = Date.now()) {
  return new Date(now + 9 * 3600000).toISOString().slice(0,10);
}
function questCoins(b, kind) {
  return Math.max(0, Math.floor(Number(b.drawCoins?.[kind]) || 0));
}
function questSync(b, event = "", day = questDay()) {
  const q = b.quests ||= {main:{}, claimed:{}, lastRevenue:b.revenue};
  if (q.day !== day) {
    q.day = day;
    q.daily = {};
    q.taken = {};
    q.sales = 0;
  }
  q.sales += Math.max(0, b.revenue - q.lastRevenue);
  q.lastRevenue = b.revenue;
  if (["bank","staff","revenue","harvest"].includes(event)) q.daily[event] = true;
  if (event === "harvest") q.main.crop = true;
  if (q.sales >= 100000) q.daily.earn = true;
  const f = b.floors.filter(storeIsOpen);
  if (f.length) q.main.open = true;
  if (b.employees.length) q.main.hire = true;
  if (f.some(s => s.manager)) q.main.lead = true;
  if (b.revenue > 0) q.main.sales = true;
  if (b.staffCount > 0 || b.namedStaff?.length) q.main.team = true;
  if (f.some(s => storeStaffOf(s) > 0)) q.main.work = true;
  if (b.craftedFamous?.length) q.main.craft = true;
  if (b.employees.some(name => b.famousItems?.[name])) q.main.wear = true;
  if (f.some(s => interiorLevelOf(s) >= 2)) q.main.upgrade = true;
  const badge = document.querySelector(".side-quest .side-badge");
  /* 스토리는 2026-12-17에 퀘스트 밖으로 나왔다 — 스토리 항목의 빨간 점은
     스토리 버튼이 따로 맡고, 퀘스트 버튼은 메인·일일만 본다. */
  const storyBadge = document.querySelector(".side-story .side-badge");
  const storyReady = Boolean(window.SGBQuestStory && typeof window.SGBQuestStory.hasReady === "function"
    && window.SGBQuestStory.hasReady(b));
  if (badge) badge.hidden = ![...QUEST_MAIN,...QUEST_DAILY].some(task => questReady(q,task));
  if (storyBadge) storyBadge.hidden = !storyReady;
  if (typeof window.SGBSyncStoryHud === "function") window.SGBSyncStoryHud();
  if (typeof window.SGBCheckAutoQuest === "function") window.SGBCheckAutoQuest(b);
  return q;
}
function questReady(q, task) {
  const id = task[0];
  if (QUEST_DAILY.includes(task)) return q.daily[id] && !q.taken[id];
  return q.main[id] && !q.claimed[id] &&
    (task[4] !== "mentor" || QUEST_MAIN.slice(0,-1).every(t => q.claimed[t[0]]));
}
function questReward(task) {
  const [, , , ,kind,n] = task;
  if (kind === "mentor") return "남화노선 영입";
  if (kind === "story") return n + " 합류";
  if (kind === "cash") return "현금 " + formatWon(n);
  return (kind === "manager" ? "점장" : "직원") + " 뽑기 코인 " + n + "개";
}
function questClaim(b, task, day) {
  const q = questSync(b);
  const daily = QUEST_DAILY.includes(task);
  if ((!daily && !QUEST_MAIN.includes(task)) || (daily && day !== q.day) || !questReady(q, task)) return false;
  const [id,,,,kind,n] = task;
  (daily ? q.taken : q.claimed)[id] = true;
  if (kind === "mentor") {
    if (!b.employees.includes("남화노선")) b.employees.push("남화노선");
  } else if (kind === "story") {
    /* 메인 퀘스트 보상으로 스토리 캐릭터 해금 — n 은 characters.js 의 이름("장보" 등).
       해금하면 기존 채용 화면에 서고, 채용비를 내면 합류한다(새 화면 없음).
       지금 QUEST_MAIN 에는 아직 이런 보상이 없다 — 스토리 퀘스트가 생기면
       ["jangbo","장보 영입","…","hire","story","장보"] 처럼 한 줄만 더하면 된다. */
    /* SGBStory.unlock 이 잠금 목록에서 빼고 저장본(business.story.unlocked)에 남긴다.
       두 번 부르면 두 번째가 false 라서 저장이 빠지므로, SGBStory 가 있으면 그것만 부른다. */
    if (window.SGBStory && typeof window.SGBStory.unlock === "function") window.SGBStory.unlock(n);
    else if (typeof unlockStoryCharacter === "function") unlockStoryCharacter(n);
  } else if (kind === "cash") b.cash += n;
  else {
    b.drawCoins ||= {};
    b.drawCoins[kind] = questCoins(b,kind) + n;
  }
  questSync(b);
  return true;
}

function newBusiness() {
  const created = {
    helperNamesVersion: 1,
    cash: ECONOMY.cash - ECONOMY.startLoan, // 승인 대출금만 은행에 따로 보관한다.
    /* 다이아 — 상점 유료 상품 결제에 쓰는 화폐(2026-12-19 현민 님 "다이아 구매로 바꾼 다음에 다이아를 현금으로 살 수 있게").
       기본 0, 충전(원 결제)으로만 늘고 상점 [구매]에서 차감된다. */
    diamonds: 0,
    energyState: {value:150, at:Date.now(), started:{}},
    /* 새 게임은 은행 대출 1억이 잡힌 채로 시작한다(2026-12-18 현민 님 "대출금이 1억이 있는 상태로 시작").
       금액은 ECONOMY.startLoan 한 곳에서만 정한다. */
    bank: {
      openingLoanClaimed: false,
      loan: {balance: ECONOMY.startLoan, markedAt: 0, openedAt: 0},
    },
    revenue: 0,
    lastSale: 0,
    employees: [],
    staffCount: 0,
    floors: START_FLOOR_SHOPS.map(shop => ({shop, manager: "", viceManager: "", staffAssigned: 0})),
    lots: [null],
    /* 새 게임은 텃밭 두 칸(부지 1·부지 2)을 갖고 시작한다(현민 님 2026-12-16).
       나머지 여섯 칸은 텃밭에서 매입하거나 임대해 하나씩 늘린다. */
    gardenBeds: [{owned: true, kind: "free", at: 0, deposit: 0},
                 {owned: true, kind: "free", at: 0, deposit: 0}],
    gardenPlots: [null, null],
    /* 새 게임(초기화)마다 위·촉·오·군웅 건물주를 다시 뽑는다. */
    rivals: randomRivalBoard(),
    eventActive: false,
    eventEndsAt: 0,
    eventType: "",
    eventStartedAt: 0,
    influencer: null, stageArtist: null, stageCampaign: null,
    famousItems: {},
    /* 주인공 레벨·경험치와 아버지의 유품 3칸 (2026-12-16) — 새 게임은 Lv.1 · 미발견 0칸으로 시작한다.
       값의 규칙은 normalizePlayer·playerYupum이 한 곳에서 맞춘다. */
    player: {level: 1, exp: 0},
    /* 텃밭 작물 6종을 각 10개 들고 시작한다(새 게임만).
       수확은 언제나 gardenHarvest와 pantry.veg 양쪽에 쌓이므로, 시작 창고(채소·과일)도
       같은 60개로 맞춰 둔다 — 시장 총 재고·명물 제작 재료가 서로 어긋나지 않게. */
    gardenHarvest: startingGardenHarvest(),
    pantry: {veg: START_CROP_KEYS.length * START_CROP_EACH},
  };
  /* 새 회차 — 남화 막걸리 본사 일반 직원 자리도 경쟁 건물과 같은 규칙으로 새로 뽑는다. */
  fillNamhwaStaff(created, []);
  return created;
}

/* ── 텃밭 밭 칸 상태 (현민 님 2026-12-16) ──────────────────────────────
   business.gardenBeds = [{owned, kind:"free"|"buy"|"rent", at, deposit}] × ECONOMY.gardenBedsMax
   · free 처음부터 갖고 시작한 1번 칸 · buy 매입한 칸 · rent 임대한 칸
   · 예전 저장본에는 이 값이 없다 — 그때는 밭 4칸이 처음부터 있었으므로
     앞 4칸을 '매입한 칸'으로 옮겨 심어 둔 작물을 잃지 않게 한다. */
function gardenBedSlots(business) {
  const max = Math.max(1, Number(ECONOMY.gardenBedsMax) || 8);
  const raw = business && Array.isArray(business.gardenBeds) ? business.gardenBeds : null;
  const legacy = !raw;
  const out = [];
  for (let i = 0; i < max; i++) {
    const bed = raw ? raw[i] : (i < 4 ? {owned: true, kind: "buy", at: 0} : null);
    if (bed && typeof bed === "object" && bed.owned) {
      const kind = bed.kind === "rent" ? "rent" : (bed.kind === "free" ? "free" : "buy");
      out.push({owned: true, kind: kind, at: Number(bed.at) || 0, deposit: Number(bed.deposit) || 0});
    } else {
      out.push({owned: false, kind: "", at: 0, deposit: 0});
    }
  }
  if (legacy || !raw || raw.length !== max) business.gardenBeds = out;
  return out;
}

function gardenOwnedBeds(business) {
  return gardenBedSlots(business).filter(bed => bed.owned).length;
}

function gardenRentedBeds(business) {
  return gardenBedSlots(business).filter(bed => bed.owned && bed.kind === "rent").length;
}

/* 한 조는 2명(경운기 1 · 밭일 1)이고 밭 4칸을 맡는다 — 밭이 5칸을 넘으면 두 조가 필요하다. */
const GARDEN_TEAM_SIZE = 4;
const GARDEN_BEDS_PER_TEAM = 4;
function gardenTeamNeed(business) {
  return gardenBedSlots(business).slice(GARDEN_BEDS_PER_TEAM).some(b => b.owned) ? 2 : 1;
}

/* ── 조조 조력자 퀘스트(6장)의 텃밭 조건 (2026-12-19) ──────────────────
   · 조건: ① 텃밭 2칸 추가 매입(기본 1,000만 칸·임대는 세지 않는다) ② 대기 점장 2명 배치로 자동 농사 ON.
   · 조조는 6장에서 등장하고, 아직 합류하지 않은 동안에만 이 퀘스트의 칸값(칸당 3,000만 원)을 쓴다.
   · 기준점 story.gardenBase = 퀘스트가 처음 보일 때(6장) 이미 있던 매입 칸 수 — quest-story.js 가 저장한다. */
function jojoGardenQuestActive(business) {
  const story = business && business.story;
  if (!story || typeof story !== "object") return false;
  if (Number(story.chapter) < 8) return false;
  const helpers = story.helpers;
  return !(helpers && helpers.jojo && helpers.jojo.joined);
}
function gardenBuyCount(business) {
  return gardenBedSlots(business).filter(bed => bed && bed.owned && bed.kind === "buy").length;
}
/* 지금 사는 다음 한 칸이 조조 퀘스트의 '조건용 칸'인가 — 추가 매입 2칸을 채우기 전까지만 3,000만 원. */
function jojoGardenPriceActive(business) {
  if (!jojoGardenQuestActive(business)) return false;
  const state = window.SGBQuestStory && typeof window.SGBQuestStory.gardenJojoState === "function"
    ? window.SGBQuestStory.gardenJojoState(business) : null;
  if (!state) return true;
  return state.bought < state.need;
}


/* 지금 floorCount층에서 다음 층으로 올릴 때 드는 증축비(2026-12-26 현민 님 층별 단계 금액).
   2→3층 3,000만 · 3→4층 4,000만 · 4→5층 5,000만. 1→2층은 보통 없고, 불리면 안전 폴백 ECONOMY.expansionCost(2,000만). */
function expansionCostFor(floorCount) {
  const n = Math.floor(Number(floorCount) || 0);
  const table = ECONOMY.expansionCostByFloor || {};
  if (Object.prototype.hasOwnProperty.call(table, n)) return table[n];
  return Math.max(0, Number(ECONOMY.expansionCost) || 0);
}

function buildingValue(business) {
  const owned = business.lots.filter(Boolean);
  /* 부지에 올라간 건물값 — 소형 건물은 제값, 예전 저장본의 부지 매장은 기존 건설비. */
  const builtValue = owned.reduce((sum, lot) => {
    const def = lotBuildingDef(lot);
    if (def) return sum + def.cost;
    return sum + (lot.shop ? ECONOMY.buildCost : 0);
  }, 0);
  /* 증축된 층을 올린 순서대로 층별 증축비를 더한다(2→3층 3,000만 · 3→4층 4,000만 · 4→5층 5,000만). */
  let expandedValue = 0;
  for (let f = START_FLOOR_SHOPS.length; f < business.floors.length; f += 1) expandedValue += expansionCostFor(f);
  return ECONOMY.buildingValue
    + owned.length * ECONOMY.lotCost
    + builtValue
    + expandedValue;
}

function formatWon(amount) {
  return new Intl.NumberFormat("ko-KR").format(amount) + "원";
}

/* 예전 저장본에는 influencer 필드가 없으므로 전부 undefined 가드를 둔다. */
function activeInfluencer(business, stage = false) {
  const influencer = stage ? business?.stageArtist : business?.influencer;
  if (!influencer || typeof influencer !== "object") return null;
  if (!Number.isFinite(influencer.multiplier)) return null;
  if (!Number.isFinite(influencer.expiresAt)) return null;
  return influencer.expiresAt > Date.now() ? influencer : null;
}

function modelContractEnd() {
  return Date.now() + 100 * DUES_DAY_MS;
}

function modelTimeLeft(model) {
  const seconds = influencerSecondsLeft(model);
  if (!seconds) return "계약 만료";
  if (seconds < 60) return "남은 시간 " + seconds + "초";
  const minutes = Math.ceil(seconds / 60);
  return "남은 시간 " + Math.floor(minutes / 60) + "시간 " + minutes % 60 + "분";
}

function influencerMultiplier(business, stage = false) {
  const influencer = activeInfluencer(business, stage);
  if (!influencer) return 1;
  return Math.min(INFLUENCER_MAX_MULTIPLIER, Math.max(INFLUENCER_MIN_MULTIPLIER, influencer.multiplier));
}

/* 광고 캠페인 — 협찬 결과로 붙는 매출 배율. 끝난 캠페인은 없는 것으로 본다(예전 저장본은 필드가 없다). */
function activeAdCampaign(business, stage = false) {
  const campaign = stage ? business?.stageCampaign : business?.adCampaign;
  if (!campaign || typeof campaign !== "object") return null;
  if (!Number.isFinite(campaign.expiresAt) || !Number.isFinite(campaign.multiplier)) return null;
  return campaign.expiresAt > Date.now() ? campaign : null;
}

function bookingRevenueMultiplier(business) {
  return influencerMultiplier(business) * adMultiplier(business)
    * influencerMultiplier(business, true) * adMultiplier(business, true);
}

function adMultiplier(business, stage = false) {
  const campaign = activeAdCampaign(business, stage);
  return campaign ? clampAdMultiplier(campaign.multiplier) : 1;
}

/* ── 인터뷰 응대 매출 영향 — -10% ~ +10% (2026-12-18 상향) ───────────────────
   2026-12-14 "인터뷰 요청 끝나면 응대후 매출이 -2% ~ +3% 사이로 매출 영향 있게 해줘" → 2026-12-18 "10%로 하자. 마이너스 10%에서 플러스 10%."
   · 사장실 인터뷰(기자·인플루언서)를 마치면 index.html의 SGBPressResult가 결과를 한 번 굴려
     business.interviewEffect = {percent, label, name, kind, at} 에 남긴다.
   · 여기서는 그 값을 읽어 매출 배율로만 쓴다 — 다음 인터뷰를 마치면 값이 갈아 끼워지므로
     여러 번 해도 겹쳐 쌓이지 않는다(0%면 정확히 1).
   · 예전 저장본에는 필드가 없으므로 없으면 1이다. */
/* 2026-12-18 현민 님: "10%로 하자. 마이너스 10%에서 플러스 10%." */
const INTERVIEW_EFFECT_MIN = -10;
const INTERVIEW_EFFECT_MAX = 10;
function activeInterviewEffect(business) {
  const effect = business?.interviewEffect;
  if (!effect || typeof effect !== "object") return null;
  const percent = Number(effect.percent);
  if (!Number.isFinite(percent)) return null;
  return {
    percent: Math.max(INTERVIEW_EFFECT_MIN, Math.min(INTERVIEW_EFFECT_MAX, Math.round(percent))),
    label: String(effect.label || ""),
    name: String(effect.name || ""),
    at: Number(effect.at) || 0,
  };
}

function interviewMultiplier(business) {
  const effect = activeInterviewEffect(business);
  return effect ? 1 + effect.percent / 100 : 1;
}

/* "+2%" · "-1%" · "+0%" — 전화 목록·매출 안내가 같은 표기를 쓴다. */
function formatSignedPercent(percent) {
  const value = Math.round(Number(percent) || 0);
  return (value > 0 ? "+" : value < 0 ? "-" : "+") + Math.abs(value) + "%";
}

/* 매출 안내에 붙는 인터뷰 한 줄 — 없으면 빈 문자열. */
function interviewNote(business) {
  const effect = activeInterviewEffect(business);
  if (!effect) return "";
  return " · 최근 인터뷰 매출 " + formatSignedPercent(effect.percent);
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

function openVacantFloor(business, level, shop) {
  const floor = business.floors[level - 1];
  /* 공사 중인 층은 개업할 수 없다 — 다 되면 미분양 층으로 열린다. */
  if (!floor || storeIsOpen(floor) || floorIsBuilding(floor) || !FLOOR_SHOPS.includes(shop)) return "unavailable";
  /* 2026-12-21 현민 님 — 1층은 편의점으로 고정 개업(fixedShopForFloor). */
  const lockedShop = fixedShopForFloor(level);
  if (lockedShop && shop !== lockedShop) return "unavailable";
  const cost = shopInfoOf(shop).cost;
  if (business.cash < cost) return "cash";

  business.cash -= cost;
  Object.assign(floor, {shop, manager: "", viceManager: "", staffAssigned: 0, interiorLevel: 1});
  /* 매장 개업 — 주인공 경험치(2026-12-16). 개업이 실제로 끝난 뒤에만 준다. */
  addPlayerExp(business, PLAYER_EXP.shopOpen, "shopOpen");
  return "opened";
}

/* 업종 변경 — 영업 중인 층의 업종만 바꾼다(개업비와 다른 변경비).
   점장·부점장·직원·인테리어 단계는 그대로 두고 간판과 매장 그림만 갈아 끼운다. */
function changeFloorShop(business, level, shop) {
  const floor = business.floors[level - 1];
  if (!floor || !storeIsOpen(floor) || !FLOOR_SHOPS.includes(shop)) return "unavailable";
  if (floor.shop === shop) return "same";
  if (business.cash < ECONOMY.renovationCost) return "cash";
  business.cash -= ECONOMY.renovationCost;
  floor.shop = shop;
  return "changed";
}

/* 인테리어 세트 한 단계 올리기 — 1단계 기본에서 2단계 모던, 3단계 프리미엄까지. */
function upgradeFloorInterior(business, level) {
  const floor = business.floors[level - 1];
  if (!floor || !storeIsOpen(floor)) return "unavailable";
  const current = interiorLevelOf(floor);
  if (current >= ECONOMY.interiorLevels.length) return "max";
  const next = interiorStage(current + 1);
  if (business.cash < next.cost) return "cash";
  business.cash -= next.cost;
  floor.interiorLevel = next.level;
  return "upgraded";
}

/* 저장본 다듬기 — 층마다 인테리어 단계를 1~3 사이 정수로 맞춘다.
   미분양 층은 단계가 의미 없으므로 1로 되돌리고, 두 번 불러도 결과가 같다. */
function normalizeFloorInteriors(business) {
  if (!business || !Array.isArray(business.floors)) return business;
  for (const floor of business.floors) {
    if (!floor || typeof floor !== "object") continue;
    floor.interiorLevel = storeIsOpen(floor) ? interiorLevelOf(floor) : 1;
  }
  return business;
}

/* ── 층 증축 공사 ────────────────────────────────────────────────
   현민 님 2026-12-10 통화: "층수 올릴 때 바로. 한 층 올릴 때마다 일정 시간을 둬서,
   그 공사하는 애니메이션이 나왔으면 좋겠거든."
   → 증축비를 내면 층이 곧바로 서지 않고 {status:"building", buildStartAt, buildMs} 로
     붙어 ECONOMY.buildMs 동안 공사한다.
   · 남은 시간 = buildStartAt + buildMs - Date.now(). 저장본에는 시각만 남으므로
     새로고침·재접속해도 이어서 잰다(서버 시간 없이 기기 시계 기준).
   · 공사 중 층은 업종이 없어 미분양과 같은 빈 칸으로 다뤄지고(storeIsOpen=false),
     업종 선택·점장 배치·인테리어·손님·매출이 모두 막힌다. 끝나면 status를 지워
     지금까지와 같은 미분양 층이 된다.
   · status가 없는 예전 저장본은 완공된 층으로 읽는다. */
function floorIsBuilding(floor) {
  return Boolean(floor && typeof floor === "object" && floor.status === "building");
}

/* 공사 시간 — 층에 적힌 값(그때의 ECONOMY.buildMs)을 먼저 쓰고, 없으면 지금 설정. */
function buildDurationOf(floor) {
  const saved = Number(floor && floor.buildMs);
  if (Number.isFinite(saved) && saved > 0) return saved;
  const base = Number(ECONOMY.buildMs);
  return Number.isFinite(base) && base > 0 ? base : 10000;
}

function floorBuildLeftMs(floor) {
  if (!floorIsBuilding(floor)) return 0;
  const start = Number(floor.buildStartAt);
  if (!Number.isFinite(start)) return 0;
  return Math.max(0, start + buildDurationOf(floor) - Date.now());
}

function floorBuildLeftSeconds(floor) {
  return Math.max(0, Math.ceil(floorBuildLeftMs(floor) / 1000));
}

function floorBuildProgress(floor) {
  if (!floorIsBuilding(floor)) return 1;
  const total = buildDurationOf(floor);
  return Math.max(0, Math.min(1, 1 - floorBuildLeftMs(floor) / total));
}

/* "공사 중 · 7초" — 증축 버튼·층 카드·간판이 같은 말을 쓴다. */
function floorBuildLabel(floor) {
  return "공사 중 · " + floorBuildLeftSeconds(floor) + "초";
}

/* "10초" — ECONOMY.buildMs 한 값을 초로 적는다. */
function buildSecondsText() {
  const base = Number(ECONOMY.buildMs);
  const ms = Number.isFinite(base) && base > 0 ? base : 10000;
  return Math.max(1, Math.round(ms / 1000)) + "초";
}

/* 증축 — 공사 중 상태의 미분양 층을 하나 붙인다(건물 관리·부동산이 같은 규칙을 쓴다). */
function expandFloor(business) {
  if (!business || !Array.isArray(business.floors)) return null;
  const floor = {shop: "", manager: "", viceManager: "", staffAssigned: 0, interiorLevel: 1};
  floor.status = "building";
  floor.buildStartAt = Date.now();
  floor.buildMs = buildDurationOf(null);
  business.floors.push(floor);
  /* 층 증축 — 주인공 경험치(2026-12-16). 공사가 시작된 순간에 한 번만 준다. */
  addPlayerExp(business, PLAYER_EXP.floorExpand, "floorExpand");
  return floor;
}

/* 공사 완료 — 상태 표시를 지워 지금까지의 미분양 층으로 만든다. */
function finishFloorBuild(floor) {
  if (!floorIsBuilding(floor)) return false;
  delete floor.status;
  delete floor.buildStartAt;
  delete floor.buildMs;
  return true;
}

/* 저장본을 읽을 때 — 이미 시간이 다 된 공사 층은 바로 완공으로 읽는다.
   바뀐 층 수를 돌려준다(0이면 그대로). */
function settleFloorBuilds(business) {
  if (!business || !Array.isArray(business.floors)) return 0;
  let finished = 0;
  for (const floor of business.floors) {
    if (floorIsBuilding(floor) && floorBuildLeftMs(floor) <= 0 && finishFloorBuild(floor)) finished += 1;
  }
  return finished;
}

/* 매장이 선 곳 — 층은 업종(shop)이 있어야 매장이고, 미분양 층은 빈 칸이다.
   공사 중인 층도 아직 매장이 아니다(점장·매출·인테리어·손님이 모두 막힌다).
   점장 배치·매출·요약은 모두 영업 중인 칸만 센다. */
function storeIsOpen(store) {
  return Boolean(store && store.shop) && !floorIsBuilding(store);
}

/* 매장 목록 — 영업 중인 층 + (예전 저장본에서 점장을 붙이는) 부지 매장.
   부지에 새로 올린 소형 건물은 점장 없이 스스로 돌아가므로 여기에 넣지 않는다. */
function storeList(business) {
  const floors = Array.isArray(business?.floors) ? business.floors.filter(storeIsOpen) : [];
  const lots = Array.isArray(business?.lots)
    ? business.lots.filter(lot => lot?.shop && !lotIsSmallBuilding(lot)) : [];
  return [...floors, ...lots];
}

function staffedStoreCount(business) {
  return storeList(business).filter(store => store && store.manager).length;
}

/* 알바 숫자 모델 — 총 보유 수와 매장별 배치 수. 예전 저장본(배열) 호환을 위해 가드를 둔다. */
function staffTotalOf(business) {
  const value = Number(business?.staffCount);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function storeStaffOf(store) {
  const value = Number(store?.staffAssigned);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function namedStaffList(business) {
  if (!Array.isArray(business.namedStaff)) business.namedStaff = [];
  return business.namedStaff;
}

function staffOnFloor(business, level) {
  return namedStaffList(business).filter(person => person?.name && Number(person.floor) === level);
}

function waitingNamedStaff(business) {
  return namedStaffList(business).filter(person => person?.name && !Number(person.floor)
    && lotOfPerson(person) < 0 && person.name !== business.secretary?.name);
}

function moveNamedStaff(business, person, level) {
  const previous = Number(person.floor) || 0;
  const previousLot = lotOfPerson(person);
  const source = business.floors[previous - 1];
  const target = business.floors[level - 1];
  if (previous === level && previousLot < 0) return false;
  if (level && (!storeIsOpen(target) || person.name === business.secretary?.name
    || storeStaffOf(target) >= officeStaffLimit(target))) return false;
  if (level && !previous && previousLot < 0 && !staffTotals(business).waiting) return false;

  /* 부지에서 올라온 사람은 그 부지의 직원 자리를 비우고 온다. */
  if (previousLot >= 0) {
    const lot = business.lots[previousLot];
    if (lot) lot.staffAssigned = Math.max(0, storeStaffOf(lot) - 1);
    delete person.lot;
  }
  if (source) source.staffAssigned = Math.max(0, storeStaffOf(source) - 1);
  if (target) target.staffAssigned = storeStaffOf(target) + 1;
  person.floor = level;
  return true;
}

/* 이름 있는 직원을 부지 상점의 직원 자리(1명)로 옮긴다 (2026-12-14).
   층 매장에서 오거나 대기 중이거나 다른 부지에서 오는 경우를 모두 받는다. */
function moveNamedStaffToLot(business, person, index) {
  if (!business || !person || !person.name) return false;
  const lots = Array.isArray(business.lots) ? business.lots : [];
  const lot = lots[index];
  if (!lot || !lotBuildingDef(lot)) return false;
  if (person.name === business.secretary?.name) return false;
  if (storeStaffOf(lot) >= LOT_STAFF_SLOTS) return false;
  const previousLot = lotOfPerson(person);
  if (previousLot === index) return false;
  const previous = Number(person.floor) || 0;
  if (!previous && previousLot < 0 && !staffTotals(business).waiting) return false;

  if (previousLot >= 0) {
    const other = lots[previousLot];
    if (other) other.staffAssigned = Math.max(0, storeStaffOf(other) - 1);
  }
  if (previous) {
    const source = business.floors[previous - 1];
    if (source) source.staffAssigned = Math.max(0, storeStaffOf(source) - 1);
  }
  person.floor = 0;
  person.lot = index;
  lot.staffAssigned = Math.min(LOT_STAFF_SLOTS, storeStaffOf(lot) + 1);
  return true;
}

/* 부지 상점의 직원 자리에서 내린다 — 이름 있는 직원은 대기로, 이름 없이 센 알바는 숫자만 줄인다. */
function removeLotStaff(business, lot, index) {
  if (!business || !lot) return false;
  const named = staffOnLot(business, index);
  if (named.length) {
    const person = named[named.length - 1];
    person.floor = 0;
    delete person.lot;
    lot.staffAssigned = Math.max(0, storeStaffOf(lot) - 1);
    return true;
  }
  if (!storeStaffOf(lot)) return false;
  lot.staffAssigned = Math.max(0, storeStaffOf(lot) - 1);
  return true;
}

/* 부지 상점에 직원 한 명을 붙인다 — 대기 중인 이름 있는 직원 먼저, 없으면 이름 없이 센 알바. */
function addLotStaff(business, lot, index) {
  if (!business || !lot) return false;
  if (storeStaffOf(lot) >= LOT_STAFF_SLOTS) return false;
  const waiting = waitingNamedStaff(business)[0] || null;
  if (waiting) return moveNamedStaffToLot(business, waiting, index);
  if (staffTotals(business).waiting <= 0) return false;
  lot.staffAssigned = Math.min(LOT_STAFF_SLOTS, storeStaffOf(lot) + 1);
  return true;
}

function availableStaffFor(business, store) {
  const waiting = staffTotals(business).waiting;
  return business.floors.includes(store) ? waiting : Math.max(0, waiting - waitingNamedStaff(business).length);
}

function adjustStoreStaff(business, store, change) {
  const count = storeStaffOf(store);
  const level = business.floors.indexOf(store) + 1;
  if (change > 0) {
    if (count >= officeStaffLimit(store)) return false;
    if (!availableStaffFor(business, store)) return false;
    const waiting = waitingNamedStaff(business);
    if (level && waiting.length >= staffTotals(business).waiting) return moveNamedStaff(business, waiting[0], level);
  } else {
    if (!count) return false;
    const named = level ? staffOnFloor(business, level) : [];
    if (named.length >= count) return moveNamedStaff(business, named.at(-1), 0);
  }
  store.staffAssigned = count + change;
  return true;
}

/* 부점장 — 예전 저장본에는 없는 칸이라 없으면 빈 문자열로 본다. */
function viceManagerOf(store) {
  return typeof store?.viceManager === "string" ? store.viceManager : "";
}

/* 인테리어 세트 단계 — 층마다 floor.interiorLevel(기본 1) 하나로 관리한다.
   interior.js의 조명(store.interiorStyle)과는 다른 칸이라 서로 덮어쓰지 않는다.
   예전 저장본에는 없는 칸이라 없으면 1단계(기본)로 본다. */
function interiorLevelOf(store) {
  const value = Number(store && store.interiorLevel);
  if (!Number.isFinite(value)) return 1;
  return Math.min(ECONOMY.interiorLevels.length, Math.max(1, Math.floor(value)));
}

/* 그 단계의 정의(이름·값·매출 배율·손님 보너스). */
function interiorStage(level) {
  const stages = ECONOMY.interiorLevels;
  return stages[Math.min(stages.length, Math.max(1, Number(level) || 1)) - 1];
}

function interiorStageOf(store) {
  return interiorStage(interiorLevelOf(store));
}

/* 이 층 매출에 곱하는 인테리어 배율 — 1단계 1.00 · 2단계 1.25 · 3단계 1.60. */
function interiorSalesMultiplier(store) {
  return 1 + interiorStageOf(store).boost;
}

/* 이 층 인기(손님 수)에 더하는 인테리어 점수 — 1단계 0 · 2단계 +8 · 3단계 +16. */
function interiorGuestBonus(store) {
  return interiorStageOf(store).guest;
}

/* 부점장이 있으면 그 매장 매출이 15% 오른다(점장 매출 ×1.15). 인기 점수는 interior.js가 따로 더한다.
   인테리어 세트 단계도 여기서 한 번에 곱한다 — 매출 관리·층별 수입 HUD·5초 자동 정산·
   매장 내부가 모두 이 함수 하나를 쓰므로 어디서 보든 같은 금액이 나온다. */
const VICE_SALES_BOOST = 1.15;
function storeSalesAmount(business, store) {
  /* 광고회사는 일반 직원 수만큼 프로젝트 수익, 그 외는 실제 방문·구매 고객의 결제 합산. */
  const unit = shopInfoOf(store?.shop).income;
  let volume = store?.shop === "광고회사"
    ? Math.min(officeStaffLimit(store), storeStaffOf(store))
    : shopBuyingGuests(business, store);
  /* '손님 인복' — 예상 손님의 20%가 결제한다는 기준에 보너스 기대값을 소수로 보탠다(2026-12-19).
     손님 수는 정수로 내려가고 결제 손님은 ceil이라 %를 손님 수에만 곱하면 경계에서만 뛴다 —
     그래서 매출 정산에선 기대 결제 손님의 소수 몫을 그대로 더해 매 포인트가 조금씩 보이게 한다. */
  if (store?.shop !== "광고회사") {
    const guestsBonus = Math.max(0, playerStatEffect(business, "guests"));
    if (guestsBonus > 0) {
      const baseGuests = shopBaseEstimatedGuests(business, store);
      if (baseGuests > 0) volume += baseGuests * 0.2 * guestsBonus;
    }
  }
  const base = unit * volume * (viceManagerOf(store) ? VICE_SALES_BOOST : 1);
  return Math.round(base * bondSalesMultiplier(business, store) * interiorSalesMultiplier(store)
    * (1 + staffMoraleBonus(business, store))
    * bookingRevenueMultiplier(business)
    /* 인터뷰 응대 결과(-10%~+10%)도 같은 매출 배율로 곱한다 */
    * interviewMultiplier(business)
    * haterMultiplier(business, store) * pantryMultiplier(business)
    /* 5장 장보·장량 방해(진행 중인 퀘스트일 때만 — 아니면 ×1) */
    * storyIntruderMultiplier(business, store)
    /* 일하는 사람의 레벨도 매출에 조금씩 보탠다 — 아래 staffLevelSalesBonus 참고 */
    * (1 + staffLevelSalesBonus(business, store))
    /* 주인공 전역 스탯 '장사 수완' — 모든 매장 매출 +0.4%/레벨(2026-12-19). 스탯이 없으면 ×1 */
    * (1 + Math.max(0, playerStatEffect(business, "sales"))));
}

/* ── 직원 레벨 — 매장에 나와 일하는 사람만 자란다 (현민 님 2026-12-13) ────────
   "점장 직원 알바 내캐릭 빼고 전부 레벨 넣어줘" · "시간 지나면 점점 자라게"
   · business.staffLevels = { "이름": {level, exp} } — 두 번 불러도 결과가 같다.
   · 5초 정산(salesIntervalMs) 한 회차마다 매장에 배치된 점장·부점장·직원·알바가
     경험치를 받고, 필요 경험치를 채우면 버튼 없이 저절로 Lv.이 오른다.
   · 채용만 하고 매장에 배치하지 않은 대기 인력은 경험치가 오르지 않는다(Lv.1 그대로).
   · 내 캐릭터(사장)는 레벨을 올리지 않는다 — 상태창도 Lv. 없이 자산·비용을 보여 준다. */
const STAFF_LEVEL = {
  max: 20,
  baseNeed: 50,                        /* Lv.1 → Lv.2 에 필요한 경험치 */
  stepNeed: 25,                        /* 레벨마다 늘어나는 필요 경험치 */
  gain: {manager: 6, vice: 5, staff: 5}, /* 5초 정산 1회당 경험치 */
  catchupMax: 24,                      /* 탭이 백그라운드였을 때 몰아 주는 최대 회차 */
};

function staffExpNeed(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return STAFF_LEVEL.baseNeed + (lv - 1) * STAFF_LEVEL.stepNeed;
}

/* ── 작물·시장 식자재로 직원 레벨 올리기 (현민 님 2026-12-26) ────────────────
   "텃밭 관리에서 나오는 작물들 … 캐릭터별로 레벨을 올릴 때 좀 쓰려고" ·
   "시장에서 구매한 것도 레벨을 오를 수 있는데 레벨 [오르는] 건 작게 해줘."
   · 상태창 레벨 옆 [작물로 레벨업] 버튼 → 가진 작물·식자재 중 하나를 골라 그 직원의 경험치를 올린다.
     직급·등급·배치 여부(대기 포함)와 관계없이 모든 직원. 내 캐릭터(사장)는 대상이 아니다.
   · cropExp   — 텃밭 작물 1개당 경험치. 재배 시간·수확량 순(상추 10 → 딸기 50).
   · marketExp — 시장 식자재 1개당 경험치. 싼 것일수록 작게 1~6 — 5초 자동 경험치(5~6)보다 작은 조미료.
   · 숫자를 바꾸려면 이 표 하나만 고친다. */
const STAFF_LEVEL_FEED = {
  cropOrder: ["lettuce", "chili", "cucumber", "tomato", "cabbage", "strawberry"],
  cropExp: {lettuce: 10, chili: 15, cucumber: 20, tomato: 25, cabbage: 35, strawberry: 50},
  marketOrder: ["hotbar", "matveg", "potato", "drink", "yeot", "veg", "goods", "dairy", "tteok", "dryfish", "meat"],
  marketExp: {hotbar: 1, matveg: 1, potato: 2, drink: 2, yeot: 2, veg: 3, goods: 3, dairy: 4, tteok: 4, dryfish: 5, meat: 6},
};

/* 지금 직원에게 줄 수 있는 작물·식자재 — 가진 것만 골라 돌려준다. */
function staffFeedStock(business) {
  const harvest = business && business.gardenHarvest && typeof business.gardenHarvest === "object" ? business.gardenHarvest : {};
  const pantry = business && business.pantry && typeof business.pantry === "object" ? business.pantry : {};
  const crops = [];
  for (const key of STAFF_LEVEL_FEED.cropOrder) {
    const have = Math.max(0, Math.floor(Number(harvest[key]) || 0));
    const exp = Number(STAFF_LEVEL_FEED.cropExp[key]) || 0;
    if (!have || !(exp > 0)) continue;
    crops.push({group: "crop", key, name: GARDEN_CROP_NAMES[key] || key, exp, have,
      icon: "assets/garden/crop-" + key + "-s3.webp"});
  }
  const markets = [];
  for (const key of STAFF_LEVEL_FEED.marketOrder) {
    const have = Math.max(0, Math.floor(Number(pantry[key]) || 0));
    const exp = Number(STAFF_LEVEL_FEED.marketExp[key]) || 0;
    if (!have || !(exp > 0)) continue;
    const def = (typeof INGREDIENTS !== "undefined" ? INGREDIENTS : []).find(entry => entry.key === key) || null;
    markets.push({group: "market", key, name: def ? def.name : key, exp, have, unit: def ? def.unit : 0});
  }
  return {crops, markets};
}

function staffFeedItemName(group, key) {
  if (group === "crop") return GARDEN_CROP_NAMES[key] || key;
  const def = (typeof INGREDIENTS !== "undefined" ? INGREDIENTS : []).find(entry => entry.key === key) || null;
  return def ? def.name : key;
}

/* 직원 한 사람에게 작물·식자재를 먹인다 — mode "one" 1개 · "all" 가진 것 전부(최고 레벨에서 멈춤).
   · 작물(crop)은 gardenHarvest[key]와 pantry.veg를 함께 1씩 줄인다(수확이 두 칸에 함께 쌓이므로).
   · 시장 식자재(market)는 pantry[key]만 1씩 줄인다 — veg도 pantry.veg만 줄인다(작물과 같은 칸을 쓰지만 harvest는 건드리지 않는다).
   · 넘친 경험치는 다음 레벨로 이월하고 Lv.20까지 연속으로 오른다. 최고 레벨이면 남은 경험치 0. */
function feedStaffLevel(business, name, group, key, mode = "one") {
  if (!business || !name) return {ok: false, reason: "staff"};
  const isCrop = group === "crop";
  if (!isCrop && group !== "market") return {ok: false, reason: "item"};
  const record = staffLevelRecord(business, name);
  if (record.level >= STAFF_LEVEL.max) return {ok: false, reason: "max", level: record.level, fromLevel: record.level, toLevel: record.level};
  const expEach = isCrop ? Number(STAFF_LEVEL_FEED.cropExp[key]) : Number(STAFF_LEVEL_FEED.marketExp[key]);
  if (!(expEach > 0)) return {ok: false, reason: "item"};
  const harvest = business.gardenHarvest && typeof business.gardenHarvest === "object" ? business.gardenHarvest : {};
  const pantry = pantryOf(business);
  const have = isCrop ? Math.max(0, Math.floor(Number(harvest[key]) || 0))
    : Math.max(0, Math.floor(Number(pantry[key]) || 0));
  if (!have) return {ok: false, reason: "stock", group, key, have: 0};
  const wanted = mode === "all" ? have : 1;
  const table = staffLevelsMap(business);
  const rawCarry = Number(table[name] && table[name].carry);
  const carry = record.level < STAFF_LEVEL.max && Number.isFinite(rawCarry)
    ? Math.max(0, Math.min(0.999999, rawCarry)) : 0;
  let level = record.level;
  let expNow = record.exp;
  let used = 0;
  while (used < wanted && level < STAFF_LEVEL.max) {
    if (isCrop) {
      harvest[key] = Math.max(0, Math.floor(Number(harvest[key]) || 0) - 1);
      pantry.veg = Math.max(0, Math.floor(Number(pantry.veg) || 0) - 1);
    } else {
      pantry[key] = Math.max(0, Math.floor(Number(pantry[key]) || 0) - 1);
    }
    used += 1;
    expNow += expEach;
    while (level < STAFF_LEVEL.max && expNow >= staffExpNeed(level)) {
      expNow -= staffExpNeed(level);
      level += 1;
    }
    if (level >= STAFF_LEVEL.max) { expNow = 0; break; }
  }
  if (!used) return {ok: false, reason: "stock", group, key, have: 0};
  if (isCrop && !business.gardenHarvest) business.gardenHarvest = harvest;
  table[name] = level < STAFF_LEVEL.max && carry > 0 ? {level, exp: expNow, carry} : {level, exp: expNow};
  return {ok: true, group, key, name: staffFeedItemName(group, key), exp: expEach, used,
    fromLevel: record.level, toLevel: level, levels: level - record.level,
    expGained: used * expEach, expNow, need: staffExpNeed(level),
    maxed: level >= STAFF_LEVEL.max};
}

function staffLevelsMap(business) {
  if (!business || typeof business !== "object") return {};
  if (!business.staffLevels || typeof business.staffLevels !== "object" || Array.isArray(business.staffLevels)) {
    business.staffLevels = {};
  }
  return business.staffLevels;
}

/* 그 사람의 지금 레벨과 경험치 — 저장본이 없거나 범위를 벗어나도 1레벨로 읽는다. */
function staffLevelRecord(business, name) {
  if (!business || !name) return {level: 1, exp: 0};
  const raw = staffLevelsMap(business)[name];
  const level = Math.max(1, Math.min(STAFF_LEVEL.max, Math.floor(Number(raw?.level) || 1)));
  const need = staffExpNeed(level);
  const exp = level >= STAFF_LEVEL.max ? 0
    : Math.max(0, Math.min(need - 1, Math.floor(Number(raw?.exp) || 0)));
  return {level, exp};
}

function staffLevelOf(business, name) {
  return staffLevelRecord(business, name).level;
}

/* 레벨이 오르면 능력치에 얹히는 소폭 보너스 — 레벨당 +1.5점(최대 +25점). */
function staffLevelStatBonus(level) {
  const add = Math.min(25, Math.max(0, Math.round((Math.max(1, Number(level) || 1) - 1) * 1.5)));
  return {diligence: add, skill: add, chemistry: add, reputation: add};
}

/* 매장 매출에 곱하는 레벨 보너스 — 점장 1%p·부점장 0.5%p·직원 0.3%p(레벨 1 초과분), 상한 +20%. */
function staffLevelSalesBonus(business, store) {
  if (!business || !store) return 0;
  let bonus = 0;
  if (store.manager) bonus += 0.01 * (staffLevelOf(business, store.manager) - 1);
  const vice = viceManagerOf(store);
  if (vice) bonus += 0.005 * (staffLevelOf(business, vice) - 1);
  const index = (Array.isArray(business.floors) ? business.floors : []).indexOf(store);
  if (index >= 0) {
    for (const person of staffOnFloor(business, index + 1)) {
      bonus += 0.003 * (staffLevelOf(business, person.name) - 1);
    }
  }
  /* 부지 상점의 직원도 같은 비율(0.3%p/레벨)로 매출에 보탠다 (2026-12-14). */
  const lotIndex = (Array.isArray(business.lots) ? business.lots : []).indexOf(store);
  if (lotIndex >= 0) {
    for (const person of staffOnLot(business, lotIndex)) {
      bonus += LOT_STAFF_LEVEL_SALES * (staffLevelOf(business, person.name) - 1);
    }
  }
  return Math.min(0.2, Math.max(0, bonus));
}

/* 지금 실제로 매장에 나와 일하는 사람 — 점장·부점장·배치된 직원(알바 포함).
   대기 인력(floor 0)과 사무실 비서는 여기에 들어오지 않아 경험치가 쌓이지 않는다. */
function staffWorkingRoster(business) {
  const out = [];
  const seen = new Set();
  const push = (name, rank) => {
    if (!name || seen.has(name)) return;
    seen.add(name);
    out.push({name, rank});
  };
  for (const store of storeList(business)) {
    if (!storeIsOpen(store)) continue;
    push(store.manager, "manager");
    push(viceManagerOf(store), "vice");
    const index = (Array.isArray(business.floors) ? business.floors : []).indexOf(store);
    if (index < 0) continue;
    for (const person of staffOnFloor(business, index + 1)) push(person.name, "staff");
  }
  /* 부지 상점 인력도 일하는 동안 레벨이 자란다 — 점장 1명 · 직원 1명 (2026-12-14). */
  for (const lot of lotWorkStores(business)) {
    if (!lot.shop) continue;
    push(lot.manager, "manager");
    const lotIndex = (Array.isArray(business.lots) ? business.lots : []).indexOf(lot);
    for (const person of staffOnLot(business, lotIndex)) push(person.name, "staff");
  }
  return out;
}

/* 한 회차(5초)만큼 경험치를 준다. rounds는 백그라운드에서 밀린 회차 수. */
function advanceStaffLevels(business, rounds = 1) {
  const result = {leveled: []};
  if (!business) return result;
  const steps = Math.max(0, Math.min(STAFF_LEVEL.catchupMax, Math.floor(Number(rounds) || 0)));
  if (!steps) return result;
  const table = staffLevelsMap(business);
  /* 주인공 전역 스탯 '직원 교육' — 직원 경험치 획득 +1%/레벨(2026-12-19). 스탯이 없으면 1 그대로. */
  const growthBonus = Math.max(0, playerStatEffect(business, "staffGrowth"));
  for (const {name, rank} of staffWorkingRoster(business)) {
    const baseGain = (STAFF_LEVEL.gain[rank] || STAFF_LEVEL.gain.staff) * steps;
    const record = staffLevelRecord(business, name);
    let level = record.level;
    let exp = record.exp;
    if (level >= STAFF_LEVEL.max) { table[name] = {level, exp: 0}; continue; }
    let gain = baseGain;
    let carry = 0;
    if (growthBonus > 0) {
      /* 1%p 단위 보너스가 버려지지 않게 소수 경험치는 carry에 남겨 다음 회차에 합친다. */
      const raw = baseGain * (1 + growthBonus) + Math.max(0, Number(table[name] && table[name].carry) || 0);
      gain = Math.floor(raw + 1e-9);
      carry = Math.max(0, Math.min(0.999999, raw - gain));
    }
    exp += gain;
    let up = 0;
    while (level < STAFF_LEVEL.max && exp >= staffExpNeed(level)) {
      exp -= staffExpNeed(level);
      level += 1;
      up += 1;
    }
    if (level >= STAFF_LEVEL.max) exp = 0;
    table[name] = growthBonus > 0 && level < STAFF_LEVEL.max ? {level, exp, carry} : {level, exp};
    if (up) result.leveled.push({name, level});
  }
  return result;
}

/* 저장본 다듬기 — 지금 고용한 사람 것만 남기고 값의 범위를 맞춘다. 두 번 불러도 같다. */
function normalizeStaffLevels(business) {
  if (!business || typeof business !== "object") return business;
  const raw = staffLevelsMap(business);
  const known = new Set(Array.isArray(business.employees) ? business.employees : []);
  for (const person of namedStaffList(business)) if (person?.name) known.add(person.name);
  const clean = {};
  for (const [name, record] of Object.entries(raw)) {
    if (!known.has(name) || !record || typeof record !== "object") continue;
    const level = Math.max(1, Math.min(STAFF_LEVEL.max, Math.floor(Number(record.level) || 1)));
    const need = staffExpNeed(level);
    const exp = level >= STAFF_LEVEL.max ? 0
      : Math.max(0, Math.min(need - 1, Math.floor(Number(record.exp) || 0)));
    /* '직원 교육' 스탯으로 생긴 소수 경험치 몫 — 있을 때만 남긴다(예전 저장본 모양 그대로). */
    const carry = level >= STAFF_LEVEL.max ? 0
      : Math.max(0, Math.min(0.999999, Number(record.carry) || 0));
    clean[name] = carry > 0 ? {level, exp, carry} : {level, exp};
  }
  business.staffLevels = clean;
  return business;
}

/* ── 주인공 레벨 · 경험치 (현민 님 2026-12-16) ───────────────────────────────
   현민 님 통화: "그래, 주인공 레벨도 만들자." / 경험치 획득처는 "어, 그렇게 잡자".
   · 지금까지 레벨은 매장에 나와 일하는 점장·직원·알바에게만 있었다(위 STAFF_LEVEL).
     주인공(건물주)은 상태창에 Lv. 없이 자산·비용만 보여 줬는데, 이제 business.player 에
     {level, exp} 를 두고 주인공도 레벨이 오른다.
   · 필요 경험치 곡선은 직원과 같은 해석(필요치 = base + (Lv-1) × step)이되 규모는 크게 잡았다 —
     처음엔 Lv.1→2 에 60, 레벨마다 +40, 최대 Lv.50(최대에서는 더 쌓지 않는다).
   · 2026-12-20 현민 님 통화: "초반 레벨업이 너무 빨라, 지금." · "초반 경험치를 줄여야 되는 거 아니야?
     필요 경험치를 늘린다는 거지?" → 얻는 경험치는 그대로 두고 **필요 경험치 곡선**만 두 구간으로 나눴다.
       Lv.1~10  초반 3배~1.5배 무겁게: 360에서 시작, 레벨마다 +60 (Lv.1→2 360 … Lv.10→11 900)
       Lv.10~50 후반은 완만하게:    900에서 시작, 레벨마다 +15 (Lv.49→50 1,485)
     · 누적 필요 경험치(전 → 후): Lv.2 60→360 · Lv.3 160→780 · Lv.4 300→1,260 · Lv.5 480→1,800 ·
       Lv.10 1,980→5,400 · Lv.15 4,480→10,050 · Lv.20 7,980→14,000 · Lv.30 17,980→26,250 ·
       Lv.40 31,980→38,925 · Lv.50 49,980→53,100 → 한 판 전체로는 거의 같게(+6%) 둔다.
     · 목표 감각: 처음 10분에 2~3레벨. 레벨을 조건으로 잠근 콘텐츠(레벨 게이팅)는 없다 —
       스탯 포인트 지급만 조금 늦게 온다.
   · 경험치 지급처 셋 — 현민 님이 정한 비중대로 "정산은 조금, 큰 행동은 크게, 퀘스트는 제일 크게":
       1) 매출 정산 — 누적 매출(business.revenue)이 늘어난 만큼 10만 원당 1
       2) 큰 행동 — 부지 매입 · 매장 개업 · 층 증축 · 직원 채용 · 직원 승급
       3) 퀘스트 — 퀘스트 시스템이 아직 없으므로 SGBPlayer.addExp 하나만 열어 둔다
   · 지급 횟수가 부풀지 않게: 매출은 '누적 매출' 하나를 기준점으로 세므로 자동 정산(income.js)과
     [매출 받기](settleSales)가 겹쳐 돌아도 두 번 세지 않는다. 채용·승급도 이름·등급을 적어 두고
     늘어난 만큼만 주므로 같은 사람을 두 번 세지 않는다.
   · 저장: business.player = {level, exp, carry, revenueCounted, hires[], ranks{}, yupum{}}
     — 예전 저장본에는 이 칸이 없으므로 Lv.1 · exp 0 으로 읽고, 그때의 누적 매출·직원·직급을
       기준점으로 삼아 지난 몫을 몰아 주지 않는다.
   ───────────────────────────────────────────────────────────────────────── */
const PLAYER_LEVEL = {
  max: 50,
  /* 2026-12-20 초반 완화 — Lv.earlyUntil 까지는 earlyBaseNeed + (Lv-1)×earlyStepNeed,
     그 뒤로는 earlyUntil 지점 값에서 레벨마다 lateStepNeed씩만 오른다(숫자는 여기 한 곳만 고친다). */
  earlyUntil: 10,                        /* 이 레벨까지 초반 구간 */
  earlyBaseNeed: 360,                    /* Lv.1 → Lv.2 에 필요한 경험치 */
  earlyStepNeed: 60,                     /* 초반 구간에서 레벨마다 늘어나는 필요 경험치 */
  lateStepNeed: 15,                      /* Lv.10 이후 레벨마다 늘어나는 필요 경험치 */
};

/* 경험치 지급 표 — 값은 여기 한 곳에서만 고친다(화면·점검·보고가 같은 표를 본다). */
const PLAYER_EXP = {
  revenueWonPerExp: 100_000,             /* 매출 10만 원당 1 (10만 원 미만 몫은 다음 회차로 미룸) */
  revenueCapPerCall: 60,                 /* 정산 1회 지급 상한 — 넘는 몫은 다음 회차에 준다 */
  lotBuy: 300,                           /* 부지 매입 */
  lotBuild: 200,                         /* 부지에 소형 건물 건설(그 자리의 매장 개업) */
  shopOpen: 200,                         /* 층 매장 개업 */
  floorExpand: 250,                      /* 층 증축 */
  hire: 120,                             /* 직원·점장 채용(뽑기·스카우트 포함) */
  promote: 150,                          /* 직원 승급 1단계 */
  quest: 400,                            /* 퀘스트 완료 권장치 — 퀘스트가 정한 값을 addExp로 준다 */
};

function playerExpNeed(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  const cut = Math.max(1, Math.floor(Number(PLAYER_LEVEL.earlyUntil) || 10));
  if (lv <= cut) return PLAYER_LEVEL.earlyBaseNeed + (lv - 1) * PLAYER_LEVEL.earlyStepNeed;
  /* Lv.10→11 값(earlyBaseNeed + (cut-1)×earlyStepNeed = 900)에서 이어진다. */
  const atCut = PLAYER_LEVEL.earlyBaseNeed + (cut - 1) * PLAYER_LEVEL.earlyStepNeed;
  return atCut + (lv - cut) * PLAYER_LEVEL.lateStepNeed;
}

/* 주인공 저장칸 — 없으면 만들고 값의 범위를 맞춰 돌려준다. 두 번 불러도 같다. */
function playerOf(business) {
  if (!business || typeof business !== "object") return null;
  const raw = business.player;
  const record = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  business.player = record;
  const level = Math.max(1, Math.min(PLAYER_LEVEL.max, Math.floor(Number(record.level) || 1)));
  record.level = level;
  record.exp = level >= PLAYER_LEVEL.max ? 0
    : Math.max(0, Math.min(playerExpNeed(level) - 1, Math.floor(Number(record.exp) || 0)));
  /* 1 미만의 몫(소수 경험치)만 carry에 남긴다 — 정수 경험치는 exp로 옮겨 간다. */
  const carry = Number(record.carry);
  record.carry = Number.isFinite(carry) && carry > 0 ? carry % 1 : 0;
  const counted = Number(record.revenueCounted);
  record.revenueCounted = Number.isFinite(counted) && counted > 0 ? counted : 0;
  record.hires = Array.isArray(record.hires)
    ? [...new Set(record.hires.filter(name => typeof name === "string" && name))] : [];
  record.ranks = record.ranks && typeof record.ranks === "object" && !Array.isArray(record.ranks)
    ? record.ranks : {};
  /* 주인공 전역 스탯(2026-12-19) — 없으면 5종 모두 0으로 만들고, 3택1 후보는 3개가 온전할 때만 남긴다. */
  const rawStats = record.stats && typeof record.stats === "object" && !Array.isArray(record.stats)
    ? record.stats : {};
  const cleanStats = {};
  for (const key of PLAYER_STAT_KEYS) {
    const value = Math.floor(Number(rawStats[key]) || 0);
    cleanStats[key] = value > 0 ? value : 0;
  }
  record.stats = cleanStats;
  const offer = Array.isArray(record.statsOffer)
    ? record.statsOffer.filter(key => PLAYER_STAT_KEYS.includes(key)) : [];
  record.statsOffer = offer.length === 3 && new Set(offer).size === 3 ? offer : null;
  /* 자동 스탯 선택 창은 저장본당 딱 한 번(2026-12-20) — 한 번 띄웠으면 true로 남긴다. */
  record.statsIntroPopupShown = record.statsIntroPopupShown === true;
  return record;
}

/* 지금 레벨·경험치 — 화면(HUD·내 프로필)이 읽는 한 값. */
function playerLevelInfo(business) {
  const record = playerOf(business);
  const level = record ? record.level : 1;
  const maxed = level >= PLAYER_LEVEL.max;
  const need = maxed ? 0 : playerExpNeed(level);
  const exp = record ? record.exp : 0;
  /* 주인공 전역 스탯 요약(2026-12-19) — 5레벨당 1포인트, 미분배 = 지급 총량 - 배분한 합. */
  const statInfo = playerStatsInfo(business);
  return {
    level, exp, need, maxed,
    percent: maxed ? 100 : Math.max(0, Math.min(100, need ? (exp / need) * 100 : 100)),
    expBonus: yupumExpBonus(business),
    statsTotal: statInfo.allocated, statPoints: statInfo.total, unallocated: statInfo.unallocated,
    stats: statInfo.stats,
  };
}

/* 레벨업 알림 — sgb-player-levelup 이벤트로 알린다.
   management.js는 index.html 안쪽의 toast()를 직접 부를 수 없어 이벤트로만 알리고,
   이 이벤트를 받은 곳(createManagement 안 핸들러)이 레벨업 팝업 큐(SGBLevelPopupQueue)에 넣는다. */
function notifyPlayerLevelUp(result) {
  if (typeof document === "undefined" || !document.dispatchEvent) return;
  const detail = {level: result.level, levels: result.leveled.slice(), reason: result.reason || ""};
  try {
    document.dispatchEvent(new CustomEvent("sgb-player-levelup", {detail}));
  } catch {
    const event = document.createEvent("CustomEvent");
    event.initCustomEvent("sgb-player-levelup", false, false, detail);
    document.dispatchEvent(event);
  }
}

/* ── 레벨업 팝업 큐 (현민 님 2026-12-20) ────────────────────────────────
   현민 님 통화: "화면이 동시에 너무 많은 창이 뜨거든. 혹시 같은 창이 동시에 떠도
   레벨업 관련 창은 맨 마지막에 하는 걸로, 못 뜨는 걸로 해 주고."
   · 레벨업 관련 창(레벨업 알림 토스트 · 레벨 5의 배수에서 뜨는 스탯 선택 창)은 다른 창이
     떠 있는 동안에는 뜨지 않고 차례를 기다렸다가, 열린 창이 모두 닫히고 잠깐 조용해진 뒤
     맨 마지막에 하나씩 순서대로 뜬다. 레벨업 창끼리도 겹치지 않는다(토스트 → 스탯 선택 창).
   · '다른 창' = <dialog open> 전부(스탯 선택 창 #playerStatsDialog 자신만 빼고)와 dialog 밖에
     따로 그리는 팝업들 — 퀘스트 완료(.sgb-quest-pop-backdrop) · 장 완료(.sgb-clear-pop-backdrop) ·
     시작 은행 안내(.sgb-bank-start-backdrop) · 명물 완성/상세(.fm-modal:not([hidden])) ·
     매장 안 픽커(.int-picker) · 프로토타입 시트(#sheetWrap.on).
     가이드 대화창(#guideDialog)은 배경이 투명한 <dialog>라서 특히 겹쳐 보이므로 dialog[open]에 포함된다.
   · 창이 닫히는 순간을 놓치지 않게 대기 중에는 POLL_MS(160ms)마다 확인한다. 창이 모두 닫힌 뒤
     IDLE_MS(600ms) 동안 새 창이 안 뜨면 다음 창을 연다 — 퀘스트 완료 팝업이 다음 항목(220ms) ·
     장 완료 화면 · 스토리 제안으로 이어질 틈을 주기 위해서다.
   · 토스트는 모달을 막지 않는다 — 큐에 없는 일반 토스트는 그대로 흐른다. 다만 모달이 뜨는 순간
     화면에 떠 있던 토스트는 index.html의 hideToast가 바로 내려 위로 겹쳐 보이지 않게 한다.
     레벨업 토스트가 떠 있는 동안 모달이 열리면 그 토스트는 큐 맨 앞에 다시 넣어 나중에 다시 보여 준다.
   · 쓰는 법(점검 스크립트 포함):
       SGBLevelPopupQueue.enqueue({kind: "toast", text: "레벨이 올랐습니다."})
       SGBLevelPopupQueue.enqueue({kind: "stats", source: "levelup"})
       SGBLevelPopupQueue.blocked()   지금 다른 창이 떠 있는가
       SGBLevelPopupQueue.active()    지금 띄운 레벨업 창("toast" | "stats" | "")
       SGBLevelPopupQueue.pending()   대기 중 목록(복사)
   ──────────────────────────────────────────────────────────────────── */
var SGBLevelPopupQueue = (function () {
  const IDLE_MS = 600;
  const POLL_MS = 160;
  const TOAST_MS = 2200;      /* index.html toast()가 떠 있는 시간과 같다 */
  const GAP_MS = 220;
  const MODAL_SELECTOR = [
    "dialog[open]:not(#playerStatsDialog)",
    ".sgb-quest-pop-backdrop",
    ".sgb-clear-pop-backdrop",
    ".sgb-bank-start-backdrop",
    ".fm-modal:not([hidden])",
    ".int-picker",
    "#sheetWrap.on",
  ].join(", ");
  /* 모든 모달(스탯 선택 창 포함) — index.html의 토스트가 모달 위로 겹쳐 보이지 않게 내릴 때도 쓴다. */
  const ALL_MODAL_SELECTOR = "dialog[open], .sgb-quest-pop-backdrop, .sgb-clear-pop-backdrop, "
    + ".sgb-bank-start-backdrop, .fm-modal:not([hidden]), .int-picker, #sheetWrap.on";
  const items = [];
  let toastShow = null;       /* function(text) — index.html의 toast() */
  let toastHide = null;       /* function()     — index.html의 hideToast() */
  let statsRun = null;        /* function(item, done) — 스탯 선택 창 열기 */
  let active = "";            /* "" | "toast" | "stats" */
  let activeSince = 0;
  let activeItem = null;
  let lastBlockedAt = 0;
  let pollTimer = 0;
  let nextTimer = 0;

  /* 닫힌 <dialog> 안에 붙어 있는 팝업(예: 패널 안에 띄운 퀘스트 완료 팝업)은
     display:none 이라 화면에 없다 — 실제로 보이는 것(getClientRects)만 '떠 있는 창'으로 센다. */
  function visibleModal(selector) {
    if (typeof document === "undefined") return false;
    let list;
    try { list = document.querySelectorAll(selector); } catch (error) { return false; }
    for (const el of list) {
      if (!el) continue;
      if (typeof el.getClientRects !== "function") return true;
      if (el.getClientRects().length) return true;
    }
    return false;
  }
  function blocked() { return visibleModal(MODAL_SELECTOR); }
  function ensurePoll() {
    if (pollTimer) return;
    pollTimer = window.setInterval(poll, POLL_MS);
  }
  function stopPoll() {
    if (!pollTimer) return;
    window.clearInterval(pollTimer);
    pollTimer = 0;
  }
  function schedule(delay) {
    if (nextTimer) window.clearTimeout(nextTimer);
    nextTimer = window.setTimeout(function () { nextTimer = 0; drain(); }, Math.max(0, Number(delay) || 0));
  }
  function poll() {
    if (active === "toast") {
      if (blocked()) { hideActiveToast(); return; }
      if (Date.now() - activeSince >= TOAST_MS) finishToast();
      return;
    }
    if (!active && items.length) { drain(); return; }
    if (!items.length && active !== "toast") stopPoll();
  }
  function hideActiveToast() {
    if (active !== "toast") return;
    const item = activeItem;
    if (typeof toastHide === "function") { try { toastHide(); } catch (error) { /* 숨김 실패는 무시 */ } }
    active = "";
    activeItem = null;
    activeSince = 0;
    if (item) items.unshift(item);       /* 모달 아래로 가려졌으니 닫힌 뒤 맨 앞에서 다시 보여 준다 */
    lastBlockedAt = Date.now();
  }
  function finishToast() {
    active = "";
    activeItem = null;
    activeSince = 0;
    schedule(GAP_MS);
  }
  function startToast(item) {
    /* index.html의 toast 등록이 아직이면(드묾) 조금 있다 다시 시도한다 */
    if (typeof toastShow !== "function") { items.unshift(item); schedule(80); return; }
    active = "toast";
    activeItem = item;
    activeSince = Date.now();
    try { toastShow(item.text); } catch (error) { /* 토스트 실패해도 다음 창은 이어 간다 */ }
    ensurePoll();
  }
  function startStats(item) {
    if (typeof statsRun !== "function") { items.unshift(item); schedule(80); return; }
    active = "stats";
    activeItem = item;
    let done = false;
    const finish = function () {
      if (done) return;
      done = true;
      active = "";
      activeItem = null;
      if (blocked()) lastBlockedAt = Date.now();
      schedule(GAP_MS);
    };
    try { statsRun(item, finish); } catch (error) { finish(); }
  }
  function drain() {
    if (active) return;
    if (!items.length) { stopPoll(); return; }
    ensurePoll();
    if (blocked()) { lastBlockedAt = Date.now(); return; }
    const since = Date.now() - lastBlockedAt;
    if (lastBlockedAt && since < IDLE_MS) { schedule(IDLE_MS - since); return; }
    const item = items.shift();
    if (!item) return;
    if (item.kind === "toast") startToast(item);
    else if (item.kind === "stats") startStats(item);
    else schedule(0);
  }
  function enqueue(item) {
    if (!item || typeof item !== "object") return;
    const kind = item.kind;
    if (kind === "toast" && !item.text) return;
    if (kind !== "toast" && kind !== "stats") return;
    if (kind === "stats") {
      /* 스탯 선택 창은 한 장이 남은 포인트를 모두 보여 준다 — 이미 열려 있거나 줄 서 있으면 겹쳐 넣지 않는다. */
      if (active === "stats" || items.some(row => row && row.kind === "stats")) return;
    }
    items.push({...item});
    ensurePoll();
    drain();
  }
  return {
    enqueue,
    blocked,
    modalOpen: function () { return visibleModal(ALL_MODAL_SELECTOR); },
    active: function () { return active; },
    pending: function () { return items.map(row => ({...row})); },
    setToast: function (show, hide) {
      toastShow = typeof show === "function" ? show : null;
      toastHide = typeof hide === "function" ? hide : null;
    },
    setStats: function (run) { statsRun = typeof run === "function" ? run : null; },
    config: function () { return {idleMs: IDLE_MS, pollMs: POLL_MS, toastMs: TOAST_MS, gapMs: GAP_MS}; },
  };
})();
window.SGBLevelPopupQueue = SGBLevelPopupQueue;

/* 주인공 경험치를 주는 유일한 함수 — 장착한 유품의 획득률(expBonus)을 여기서 곱한다.
   amount 는 '기본 경험치', 돌려주는 값은 {ok, base, gain, level, exp, leveled[], maxed}. */
function addPlayerExp(business, amount, reason = "") {
  const record = playerOf(business);
  const result = {ok: false, base: 0, gain: 0, level: 1, exp: 0, leveled: [], maxed: false, reason};
  if (!record) return result;
  result.level = record.level;
  result.exp = record.exp;
  result.maxed = record.level >= PLAYER_LEVEL.max;
  const base = Number(amount);
  if (!Number.isFinite(base) || base <= 0) return result;
  result.ok = true;
  result.base = base;
  if (result.maxed) return result;              /* 최대 레벨 — 경험치를 더 쌓지 않는다 */
  /* 유품의 경험치 획득률과 주인공 전역 스탯 '경영 수업'(+1%/레벨)은 곱해진다 — 스탯이 없으면 ×1. */
  const raw = base * (1 + yupumExpBonus(business)) * (1 + Math.max(0, playerStatEffect(business, "expGain")))
    + record.carry;
  const gain = Math.max(0, Math.floor(raw + 1e-9));
  record.carry = Math.max(0, Math.min(0.999999, raw - gain));
  if (!gain) return result;
  let exp = record.exp + gain;
  let level = record.level;
  while (level < PLAYER_LEVEL.max && exp >= playerExpNeed(level)) {
    exp -= playerExpNeed(level);
    level += 1;
    result.leveled.push(level);
  }
  if (level >= PLAYER_LEVEL.max) exp = 0;
  record.level = level;
  record.exp = exp;
  result.gain = gain;
  result.level = level;
  result.exp = exp;
  result.maxed = level >= PLAYER_LEVEL.max;
  if (result.leveled.length) notifyPlayerLevelUp(result);
  return result;
}

/* ── 주인공 전역 스탯 (현민 님 2026-12-19 통화) ─────────────────────────────
   "주인공 스탯을 따로 만들어야겠네, 또." · "그거는 매장 전체에 다 포함되는 거지? 점장들은 매장, 매장, 매장마다."
   · 점장·직원 능력치(그 매장만)와 별개로, 모든 매장·모든 층에 똑같이 걸리는 주인공 전용 스탯 5종이다.
   · Lv.5부터 5레벨당 1포인트를 받고 후보 3개 중 하나에 1포인트씩 배분한다.
     후보 3개는 record.statsOffer에 저장해 새로고침해도 같은 선택지가 뜬다.
   · 전역이라 효과는 작게 잡았다 — 매출 +0.4%·손님 +0.5%·직원 경험치 +1%·주인공 경험치 +1%·전기·수도 -0.5%/포인트.
     후보는 아직 덜 오른 스탯부터 3개를 뽑으므로(동률은 랜덤) Lv.50까지 총 10포인트를 배분한다.

   · 저장: business.player.stats = {sales, guests, staffGrowth, expGain, cost} (배분한 포인트 수)
           business.player.statsOffer = [3개 키] | null
   · 지급 총량은 현재 레벨을 5로 나눈 몫이다.
     미분배 = max(0, 지급 총량 - 배분한 합). 기존 배분이 총량보다 많아도
     배분은 깎지 않고 미분배 0으로 둔다(재설정하면 새 총량 기준으로 돌아간다).
   · [스탯 재설정] — 배분을 모두 0으로 되돌리고 남은 포인트로 다시 고르게 한다(레벨·경험치·유품 그대로).
     비용은 PLAYER_STAT_RESET 한 곳에서만 정한다(테스트 기간 0 = 무료).
   ───────────────────────────────────────────────────────────────────────── */
const PLAYER_STATS = [
  {key: "sales", name: "장사 수완", tag: "매출", per: 0.004, sign: 1, target: "모든 매장 매출"},
  {key: "guests", name: "손님 인복", tag: "손님", per: 0.005, sign: 1, target: "모든 매장 손님"},
  {key: "staffGrowth", name: "직원 교육", tag: "성장", per: 0.01, sign: 1, target: "직원 경험치 획득"},
  {key: "expGain", name: "경영 수업", tag: "경험", per: 0.01, sign: 1, target: "주인공 경험치 획득"},
  {key: "cost", name: "알뜰 살림", tag: "절약", per: 0.005, sign: -1, target: "전기·수도세"},
];
const PLAYER_STAT_KEYS = PLAYER_STATS.map(def => def.key);
const PLAYER_STAT_BY_KEY = Object.fromEntries(PLAYER_STATS.map(def => [def.key, def]));
/* [스탯 재설정] 비용 — 테스트 기간에는 0(무료). 나중에 다이아 소모를 붙이려면 cost 숫자만 바꾼다. */
const PLAYER_STAT_RESET = {cost: 0, purse: "dia"};
/* 스탯 지급 단위 (2026-12-19 저녁 현민 님) — 이 레벨마다 이만큼의 포인트를 준다. 숫자는 여기 한 곳만 고친다. */
const PLAYER_STAT_STEP_LEVEL = 5;
const PLAYER_STAT_STEP_POINTS = 1;

/* 스탯 한 개의 배분 개수 — 자주 불리는 계산식(매출·손님·경험치)이 쓰는 가벼운 읽기. */
function playerStatCount(business, key) {
  const stats = business && business.player && business.player.stats;
  if (!stats || typeof stats !== "object") return 0;
  const value = Math.floor(Number(stats[key]) || 0);
  return value > 0 ? value : 0;
}

/* 스탯이 지금 주는 효과(소수) — 매출·손님은 +, 알뜰 살림은 - 부호. 스탯이 없으면 정확히 0. */
function playerStatEffect(business, key) {
  const def = PLAYER_STAT_BY_KEY[key];
  if (!def) return 0;
  return def.sign * def.per * playerStatCount(business, key);
}

/* 화면 문구 — "모든 매장 매출 +1.2%" · "전기·수도세 -1.5%". */
function playerStatEffectText(key, count) {
  const def = PLAYER_STAT_BY_KEY[key];
  if (!def) return "";
  const pct = Number(Math.abs(def.per * Math.max(0, Number(count) || 0) * 100).toFixed(2));
  return def.target + " " + (def.sign > 0 ? "+" : "-") + pct + "%";
}

/* 주인공 스탯 한 묶음 — 화면·점검·API가 같은 숫자를 본다. */
function playerStatsInfo(business) {
  const record = playerOf(business);
  const stats = {};
  let allocated = 0;
  for (const def of PLAYER_STATS) {
    const count = Math.max(0, Math.floor(Number(record && record.stats && record.stats[def.key]) || 0));
    stats[def.key] = count;
    allocated += count;
  }
  const level = record ? record.level : 1;
  const total = Math.max(0, Math.floor(level / PLAYER_STAT_STEP_LEVEL) * PLAYER_STAT_STEP_POINTS);
  const unallocated = Math.max(0, total - allocated);
  return {level, total, allocated, unallocated, stats,
    offer: record && Array.isArray(record.statsOffer) ? record.statsOffer.slice() : null};
}

/* 3택1 후보 — 미분배 포인트가 있으면 아직 덜 오른 스탯부터 3개를 뽑아 statsOffer에 저장한다.
   같은 세이브를 다시 열어도 저장된 후보를 그대로 쓴다(새로고침해도 바뀌지 않게). */
function ensurePlayerStatsOffer(business) {
  const record = playerOf(business);
  if (!record) return null;
  const info = playerStatsInfo(business);
  if (info.unallocated <= 0) { record.statsOffer = null; return null; }
  const saved = Array.isArray(record.statsOffer) ? record.statsOffer : [];
  if (saved.length === 3 && new Set(saved).size === 3 && saved.every(key => PLAYER_STAT_KEYS.includes(key))) {
    return saved.slice();
  }
  const draw = PLAYER_STATS
    .map(def => ({key: def.key, count: info.stats[def.key], tie: Math.random()}))
    .sort((a, b) => a.count - b.count || a.tie - b.tie)
    .slice(0, 3)
    .map(entry => entry.key);
  record.statsOffer = draw;
  return draw.slice();
}

/* 후보 하나를 골라 1포인트를 배분한다.
   나머지 후보는 소멸. 남은 포인트가 있으면 다음 후보 3개를 뽑는다. */
function choosePlayerStat(business, key) {
  const record = playerOf(business);
  if (!record) return {ok: false, reason: "unknown"};
  const offer = ensurePlayerStatsOffer(business);
  if (!offer) return {ok: false, reason: "none"};
  if (!offer.includes(key)) return {ok: false, reason: "notOffered", offer};
  const before = playerStatsInfo(business);
  const gain = Math.min(PLAYER_STAT_STEP_POINTS, before.unallocated);
  if (gain <= 0) return {ok: false, reason: "none"};
  record.stats[key] = playerStatCount(business, key) + gain;
  record.statsOffer = null;
  const after = playerStatsInfo(business);
  const next = after.unallocated > 0 ? ensurePlayerStatsOffer(business) : null;
  return {ok: true, key, gain, value: record.stats[key], unallocated: after.unallocated, offer: next,
    effect: playerStatEffectText(key, record.stats[key])};
}

/* [스탯 재설정] — 배분한 스탯만 0으로 되돌린다. 레벨·경험치·유품 장착은 건드리지 않는다.
   비용은 PLAYER_STAT_RESET.cost(지금 0). cost가 생기면 cost만큼 business[purse]에서 낸다. */
function resetPlayerStats(business) {
  const record = playerOf(business);
  if (!record) return {ok: false, reason: "unknown"};
  const before = playerStatsInfo(business);
  const cost = Math.max(0, Math.floor(Number(PLAYER_STAT_RESET.cost) || 0));
  if (cost > 0) {
    const have = Math.max(0, Math.floor(Number(business[PLAYER_STAT_RESET.purse]) || 0));
    if (have < cost) return {ok: false, reason: "cost", cost, have};
    business[PLAYER_STAT_RESET.purse] = have - cost;
  }
  for (const key of PLAYER_STAT_KEYS) record.stats[key] = 0;
  record.statsOffer = null;
  const after = playerStatsInfo(business);
  return {ok: true, refunded: before.allocated, unallocated: after.unallocated, total: after.total, cost};
}

/* 매출 정산 경험치 — 누적 매출이 늘어난 만큼만 준다.
   10만 원 미만 몫은 revenueCounted를 그대로 두어 다음 회차에 함께 세고,
   1회 상한(revenueCapPerCall)을 넘는 몫도 다음 회차로 미룬다(잃지 않는다).
   자동 정산(income.js)과 [매출 받기](settleSales)가 겹쳐 돌아도 '누적 매출' 하나만 보므로
   같은 돈을 두 번 세지 않는다. */
function advancePlayerSalesExp(business) {
  const record = playerOf(business);
  if (!record) return {gain: 0, level: 1};
  const revenue = Math.max(0, Number(business.revenue) || 0);
  if (revenue < record.revenueCounted) record.revenueCounted = 0;   /* 새 게임·되돌림 */
  const wonPerExp = Math.max(1, Math.floor(Number(PLAYER_EXP.revenueWonPerExp) || 100_000));
  let expGain = Math.floor((revenue - record.revenueCounted) / wonPerExp);
  if (expGain <= 0) return {gain: 0, level: record.level};
  expGain = Math.min(expGain, Math.max(1, Math.floor(Number(PLAYER_EXP.revenueCapPerCall) || 60)));
  record.revenueCounted += expGain * wonPerExp;
  return addPlayerExp(business, expGain, "sales");
}

/* 지금 명단에 있는 사람 — 채용·승급 경험치가 세는 대상(점장 후보 + 이름 있는 직원·알바). */
function knownPlayerRoster(business) {
  const names = new Set();
  for (const name of Array.isArray(business?.employees) ? business.employees : []) {
    if (typeof name === "string" && name) names.add(name);
  }
  for (const person of namedStaffList(business)) {
    if (person && typeof person.name === "string" && person.name) names.add(person.name);
  }
  return [...names];
}

/* 채용 경험치 — 아직 세지 않은 사람만 센다.
   채용 경로가 여럿이라(직원 관리·뽑기·프로필·스카우트·매장 줄 채용) 경로마다 부르지 않고,
   5초 시계에서 명단을 한 번 훑어 '새 이름'만 센다 — 어느 경로로 들어온 사람도 빠지지 않고,
   같은 사람을 두 번 세지도 않는다. seedOnly면 기준점만 적고 경험치는 주지 않는다. */
function reconcilePlayerHires(business, seedOnly = false) {
  const record = playerOf(business);
  if (!record) return {count: 0, names: [], result: null};
  const seen = new Set(record.hires);
  const fresh = [];
  for (const name of knownPlayerRoster(business)) {
    if (seen.has(name)) continue;
    seen.add(name);
    record.hires.push(name);
    fresh.push(name);
  }
  if (seedOnly || !fresh.length) return {count: 0, names: fresh, result: null};
  return {count: fresh.length, names: fresh,
    result: addPlayerExp(business, PLAYER_EXP.hire * fresh.length, "hire")};
}

/* 승급 경험치 — 직급(등급)이 오른 만큼만. 처음 보는 사람은 지금 등급을 시작점으로 삼는다. */
function reconcilePlayerRanks(business, seedOnly = false) {
  const record = playerOf(business);
  if (!record) return {steps: 0, result: null};
  let steps = 0;
  for (const name of knownPlayerRoster(business)) {
    const grade = rankUpGradeOf(business, name);
    const before = Math.max(0, Math.floor(Number(record.ranks[name]) || 0));
    if (grade <= before) continue;
    record.ranks[name] = grade;
    if (!before || seedOnly) continue;           /* 처음 본 사람은 시작점만 적는다 */
    steps += grade - before;
  }
  if (seedOnly || !steps) return {steps: 0, result: null};
  return {steps, result: addPlayerExp(business, PLAYER_EXP.promote * steps, "promote")};
}

/* 5초 정산 시계가 부른다 — 매출·채용·승급에서 밀린 경험치를 한 번에 맞춘다. */
function advancePlayerProgress(business) {
  if (!business) return {sales: 0, hires: 0, steps: 0, level: 1};
  const sales = advancePlayerSalesExp(business);
  const hires = reconcilePlayerHires(business);
  const ranks = reconcilePlayerRanks(business);
  return {sales: sales.gain || 0, hires: hires.count || 0, steps: ranks.steps || 0,
    level: playerLevelInfo(business).level};
}

/* 저장본 다듬기 — 예전 저장본에 없는 business.player를 Lv.1로 만들고,
   그때의 누적 매출·직원·직급을 '기준점'으로 적어 지난 몫을 몰아 주지 않는다.
   두 번 불러도 같다(revenueCounted가 적혀 있으면 다시 기준점을 잡지 않는다). */
function normalizePlayer(business) {
  if (!business || typeof business !== "object") return business;
  const raw = business.player && typeof business.player === "object" && !Array.isArray(business.player)
    ? business.player : null;
  /* revenueCounted와 hires가 둘 다 적혀 있어야 '이미 읽은 저장본'이다. 하나라도 없으면
     지금 매출·직원·직급을 기준점으로 삼는다 — 과거 몫을 몰아 주지 않게. */
  const fresh = !raw || !Number.isFinite(Number(raw.revenueCounted)) || !Array.isArray(raw.hires);
  const record = playerOf(business);
  playerYupum(business);
  if (fresh) {
    record.revenueCounted = Math.max(0, Math.round(Number(business.revenue) || 0));
    record.hires = [];
    record.ranks = {};
    reconcilePlayerHires(business, true);
    reconcilePlayerRanks(business, true);
  }
  return business;
}

/* ── 주인공 영물 3칸 · 아버지의 유품 (현민 님 2026-12-16) ────────────────────
   "주인공 영물은 3칸 만들어갖고 그 아버지 유품 있지?" · "그거를 하나씩 장착할 수 있게."
   · 지금까지 영물 한 칸은 점장·직원·알바(business.famousItems[이름])에게만 있었다. 주인공은 그 칸을
     건드리지 않고 business.player.yupum 에 3칸을 따로 둔다.
       business.player.yupum = {unlocked: 0~3, slots: [1|null, 2|null, 3|null]}
         unlocked  지금까지 발견한 유품 수 — 1 → 2 → 3 순서로만 열린다(건너뛰기 없음)
         slots[i]  i번 칸에 장착한 유품 번호(칸 번호 = 유품 번호). 미장착이면 null
   · 발견했지만 미장착이면 "+", 장착하면 그림+등급 테두리, 미발견은 잠긴 「미발견」 칸.
   · 퀘스트가 부를 훅은 SGBStory.unlockYupum(number) 하나 — 실제 퀘스트 연결은 아직 하지 않았다.
   ─────────────────────────────────────────────────────────────────────── */
function playerYupum(business) {
  const record = playerOf(business);
  if (!record) return null;
  const raw = record.yupum && typeof record.yupum === "object" && !Array.isArray(record.yupum)
    ? record.yupum : {};
  record.yupum = raw;
  raw.unlocked = Math.max(0, Math.min(YUPUM_ITEMS.length, Math.floor(Number(raw.unlocked) || 0)));
  const saved = Array.isArray(raw.slots) ? raw.slots : [];
  raw.slots = YUPUM_ITEMS.map((item, index) => {
    const value = Math.floor(Number(saved[index]) || 0);
    return value === item.id && item.id <= raw.unlocked ? item.id : null;
  });
  return raw;
}

/* 화면이 읽는 유품 3칸 상태 — 잠김·발견·장착을 한 번에. */
function yupumStateOf(business) {
  const state = playerYupum(business);
  return {
    unlocked: state ? state.unlocked : 0,
    total: YUPUM_ITEMS.length,
    slots: YUPUM_ITEMS.map((item, index) => ({
      index, id: item.id, item,
      unlocked: Boolean(state) && item.id <= state.unlocked,
      equipped: Boolean(state) && state.slots[index] === item.id,
    })),
  };
}

/* ── 증거 제작 (2026-12-18 현민 님 새 기획) ──────────────────────────────────
   "단서 수집 → 명물 관리의 증거 제작 탭 → 재료 확인 → 복원 또는 수리 → 성공 시
    내 프로필의 유품 보관함에 완성품 1개 지급 → 다음 장면 개방.
    재료 입수만으로는 완성품을 지급하지 않는다."
   · 저장: business.story.evidence = { "1": {done, at}, "2": {...}, "3": {done, at, sealed, played, playedAt} }
     (3번 녹음기만 봉인(sealed) · 재생(played) 칸을 쓴다 — 12장 이사회 장면이 뜰 때 처음 재생된다.)
   · 완성하면 unlockYupum(id) 로 유품 보관함(내 프로필 영물 3칸)에 같은 물건이 들어간다.
   · 잠금: 그 증거의 장(chapter)에 이르렀고 + 앞 증거(1→2→3)를 완성했을 때만 열린다.
   · 재료·비용은 items.js EVIDENCE_SPECS 의 임시 기획값이다. */
/* 스토리 서브 미션의 '확인' 기록 — 건물 관리·직원 관리·은행·내 프로필(급여) 창을 열면
   business.story.checks[key] = true 로 남긴다(2026-12-18 · 27개 서브 미션 1~3장 '확인' 항목). */
function noteStoryCheck(business, key) {
  if (!business || typeof business !== "object" || !key) return false;
  if (!business.story || typeof business.story !== "object" || Array.isArray(business.story)) business.story = {};
  const story = business.story;
  if (!story.checks || typeof story.checks !== "object" || Array.isArray(story.checks)) story.checks = {};
  if (story.checks[key] === true) return false;
  story.checks[key] = true;
  return true;
}

function evidenceRecord(business) {
  if (!business || typeof business !== "object") return null;
  if (!business.story || typeof business.story !== "object" || Array.isArray(business.story)) business.story = {};
  const raw = business.story.evidence;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) business.story.evidence = {};
  return business.story.evidence;
}

/* 지금 스토리 장 번호 (기본 1장, 1~13). */
function storyChapterOf(business) {
  const story = business && business.story;
  const chapter = Math.floor(Number(story && story.chapter) || 1);
  return Math.min(13, Math.max(1, chapter));
}

function evidenceIsDone(business, id) {
  const record = evidenceRecord(business);
  const entry = record && record[Math.floor(Number(id) || 0)];
  return Boolean(entry && entry.done === true);
}

function evidenceDoneCount(business) {
  return (typeof EVIDENCE_ITEMS !== "undefined" ? EVIDENCE_ITEMS : [])
    .filter(item => evidenceIsDone(business, item.id)).length;
}

/* 증거 하나의 잠금 상태 — 열리지 않았으면 이유를 문장으로 준다(예: "4장에서 열림"). */
function evidenceLockState(business, item) {
  const chapter = storyChapterOf(business);
  const needChapter = Math.floor(Number(item && item.chapter) || 0);
  const id = Math.floor(Number(item && item.id) || 0);
  const done = evidenceIsDone(business, id);
  const chapterLocked = chapter < needChapter;
  const prev = id > 1 ? evidenceItemById(id - 1) : null;
  const prevLocked = Boolean(prev && !evidenceIsDone(business, prev.id));
  const reasons = [];
  if (chapterLocked) reasons.push(needChapter + "장에서 열림");
  if (prevLocked) reasons.push("앞 증거(" + prev.name.replace(/^아버지의\s*/, "") + ") 완성 후 열림");
  return {
    done, chapter, needChapter, chapterLocked, prevLocked,
    locked: !done && (chapterLocked || prevLocked),
    reason: reasons.join(" · "),
  };
}

/* 증거 제작에 드는 것 — 보유/필요와 부족한 것 목록.
   2026-12-22(#54530): 돈 + 시장 물건 1종(pantry[item.market.key]) + 텃밭 작물 1종(gardenHarvest) 구조.
   · market 행의 이름·단가는 INGREDIENTS 한 곳에서 읽는다(단가가 두 곳에서 갈라지지 않게).
   · rows 는 텃밭 작물, market 은 시장 물건 한 줄 — 둘 다 보유/필요 수량을 준다. */
function evidenceMarketRow(business, item) {
  const spec = item && item.market && typeof item.market === "object" ? item.market : null;
  if (!spec || !spec.key) return null;
  const def = (typeof INGREDIENTS !== "undefined" ? INGREDIENTS : []).find(entry => entry.key === spec.key) || null;
  const pantry = business && business.pantry && typeof business.pantry === "object" ? business.pantry : {};
  const have = Math.max(0, Math.floor(Number(pantry[spec.key]) || 0));
  const qty = Math.max(0, Math.floor(Number(spec.qty) || 0));
  return {
    key: spec.key, name: def ? def.name : spec.key, unit: def ? def.unit : 0,
    note: def ? def.note : "", qty, have, ok: have >= qty,
  };
}

function evidenceMaterialState(business, item) {
  const stock = business && business.gardenHarvest && typeof business.gardenHarvest === "object"
    ? business.gardenHarvest : {};
  const cost = Math.max(0, Math.floor(Number(item && item.cost) || 0));
  const parts = Array.isArray(item && item.parts) ? item.parts : [];
  const rows = parts.map(part => {
    const have = Math.max(0, Math.floor(Number(stock[part.key]) || 0));
    return {key: part.key, name: part.name, qty: part.qty, have, ok: have >= part.qty};
  });
  const market = evidenceMarketRow(business, item);
  const cash = Math.max(0, Math.floor(Number(business && business.cash) || 0));
  const cashOk = cash >= cost;
  const shortages = [];
  if (market && !market.ok) shortages.push("시장 " + market.name + " " + (market.qty - market.have) + "개");
  for (const row of rows) if (!row.ok) shortages.push(row.name + " " + (row.qty - row.have) + "개");
  if (!cashOk) shortages.push("현금 " + evidenceWon(cost - cash));
  const marketOk = !market || market.ok;
  return {rows, market, marketOk, cash, cost, cashOk,
    ok: rows.every(r => r.ok) && marketOk && cashOk,
    shortages, text: shortages.join(" · ")};
}

function evidenceWon(amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  if (value >= 10000) return Math.round(value / 10000) + "만 원";
  return value.toLocaleString("ko-KR") + "원";
}

/* 증거 완성 — 재료·비용을 내고 business.story.evidence 에 남긴 뒤 유품 보관함에 1개 지급한다.
   재료 입수만으로는 지급하지 않는다. 성공하면 {ok:true, item, unlock, sealed}. */
function craftEvidenceItem(business, item) {
  if (!business || typeof business !== "object") return {ok: false, reason: "unknown"};
  const id = Math.floor(Number(item && item.id) || 0);
  const target = (typeof EVIDENCE_ITEMS !== "undefined" ? EVIDENCE_ITEMS : []).find(entry => entry.id === id) || null;
  if (!target) return {ok: false, reason: "unknown"};
  const lock = evidenceLockState(business, target);
  if (lock.done) return {ok: false, reason: "done", message: "이미 완성한 증거입니다"};
  if (lock.locked) return {ok: false, reason: lock.chapterLocked ? "chapter" : "order", message: lock.reason};
  const mats = evidenceMaterialState(business, target);
  if (!mats.ok) {
    return {ok: false, reason: "materials", shortages: mats.shortages,
      message: "부족: " + mats.text};
  }
  if(!window.SGBEnergy.payAction(business,["myeongmul","owner-profile","evidence"]))return {ok:false,reason:"energy",message:"에너지가 부족합니다"};
  if (!business.gardenHarvest || typeof business.gardenHarvest !== "object") business.gardenHarvest = {};
  const stock = business.gardenHarvest;
  for (const part of target.parts) stock[part.key] = Math.max(0, Math.floor(Number(stock[part.key]) || 0) - part.qty);
  if (mats.market) {
    const pantry = business.pantry && typeof business.pantry === "object" ? business.pantry : (business.pantry = {});
    pantry[mats.market.key] = Math.max(0, Math.floor(Number(pantry[mats.market.key]) || 0) - mats.market.qty);
  }
  business.cash = Math.max(0, Math.floor(Number(business.cash) || 0) - mats.cost);
  const record = evidenceRecord(business);
  const prev = record[id] && typeof record[id] === "object" ? record[id] : {};
  record[id] = Object.assign({}, prev, {done: true, at: Date.now()});
  /* 녹음기(3번) — 수리 직후에는 봉인 상태. 12장 이사회 장면이 뜰 때 playRecorder 가 봉인을 푼다. */
  if (id === 3) {
    record[id].sealed = true;
    record[id].played = false;
    record[id].playedAt = 0;
  }
  const unlock = unlockYupum(business, id);
  return {ok: true, item: target, unlock,
    sealed: id === 3 ? evidenceRecorderState(business).sealed : false};
}

/* 녹음기 봉인 상태 — 12장 이사회 전에는 sealed:true 라서 재생할 수 없다(played:false). */
function evidenceRecorderState(business) {
  const record = evidenceRecord(business);
  const entry = record && record[3] && typeof record[3] === "object" ? record[3] : {};
  const yupum = business && business.player && business.player.yupum;
  const acquired = entry.done === true
    || Math.floor(Number(yupum && yupum.unlocked) || 0) >= 3;
  const played = entry.played === true;
  return {
    acquired: Boolean(acquired), played,
    sealed: Boolean(acquired) && !played,
    playedAt: Math.floor(Number(entry.playedAt) || 0),
  };
}

/* 12장 이사회 장면에서 녹음기를 처음 재생한다 — 봉인을 풀고 재생됨으로 남긴다.
   두 번 불러도 처음 시각만 남는다. */
function playRecorder(business) {
  const record = evidenceRecord(business);
  if (!record) return null;
  const entry = record[3] && typeof record[3] === "object" ? record[3] : (record[3] = {});
  if (entry.played === true) return evidenceRecorderState(business);
  entry.sealed = false;
  entry.played = true;
  entry.playedAt = Date.now();
  return evidenceRecorderState(business);
}

/* 유품을 발견한다 — 1 → 2 → 3 순서로만 열린다. 2·3만 열리는 일은 없다. */
function unlockYupum(business, number) {
  const state = playerYupum(business);
  const id = Math.floor(Number(number) || 0);
  const item = yupumItemOf(id);
  if (!state || !item) return {ok: false, reason: "unknown", unlocked: state ? state.unlocked : 0};
  /* 3번(마지막 녹음기)은 지급 순간부터 봉인 상태다 — 증거 제작이든 퀘스트 보상이든 같다. */
  if (id === 3) {
    const record = evidenceRecord(business);
    const entry = record[3] && typeof record[3] === "object" ? record[3] : (record[3] = {});
    if (entry.played !== true) entry.sealed = true;
  }
  if (id <= state.unlocked) {
    return {ok: true, already: true, unlocked: state.unlocked, item,
      equipped: state.slots[id - 1] === id};
  }
  if (id !== state.unlocked + 1) {
    return {ok: false, reason: "order", unlocked: state.unlocked, item,
      message: "유품은 " + (state.unlocked + 1) + "번부터 차례로 발견됩니다"};
  }
  state.unlocked = id;
  return {ok: true, unlocked: state.unlocked, item, equipped: false};
}

/* 장착·해제 — 칸 번호와 유품 번호가 같다. 발견하지 않은 유품은 장착되지 않는다. */
function setYupumEquipped(business, number, on) {
  const state = playerYupum(business);
  const id = Math.floor(Number(number) || 0);
  const item = yupumItemOf(id);
  if (!state || !item) return {ok: false, reason: "unknown"};
  if (id > state.unlocked) return {ok: false, reason: "locked", unlocked: state.unlocked, item};
  state.slots[id - 1] = on === false ? null : id;
  return {ok: true, equipped: state.slots[id - 1] === id, item, unlocked: state.unlocked};
}

/* 장착한 유품이 주는 경험치 획득률 — 수첩 +5% · 계약서 +10% · 녹음기 +15%(합계 +30%). */
function yupumExpBonus(business) {
  const state = playerYupum(business);
  if (!state) return 0;
  let bonus = 0;
  for (const id of state.slots) {
    const item = yupumItemOf(id);
    if (item) bonus += Math.max(0, Number(item.expBonus) || 0);
  }
  return Math.min(60, bonus) / 100;
}

/* 이번 주(월요일 시작) 악플러 등장 횟수 — 고객 불평 구역이 읽는다. */
function weekKeyOf(date = new Date()) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return salesDateKey(day);
}

function weekStartTime(date = new Date()) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day.getTime();
}

function haterWeeklyCount(business) {
  const record = business?.haterWeek;
  if (!record || typeof record !== "object" || record.key !== weekKeyOf()) return 0;
  return Math.max(0, Math.floor(Number(record.count) || 0));
}

/* 악플러가 등장할 때 한 번 부른다(index.html addCall) — 주가 바뀌면 새로 센다. */
function noteHaterAppearance(business, date = new Date()) {
  if (!business) return 0;
  const key = weekKeyOf(date);
  const record = business.haterWeek && business.haterWeek.key === key
    ? business.haterWeek : {key, count: 0};
  record.count = Math.max(0, Math.floor(Number(record.count) || 0)) + 1;
  business.haterWeek = record;
  return record.count;
}

function weeklyHaterNames(business) {
  if (!business) return [];
  const since = weekStartTime();
  return (Array.isArray(business.callLog) ? business.callLog : [])
    .filter(entry => entry && entry.kind === "hater" && Number(entry.at) >= since && entry.name)
    .map(entry => entry.name);
}

/* ── 고객 불평 목록 — 업종·매장 상태(인테리어·직원 수·악플러·재고)에 따라 만든다 ──
   같은 매장·같은 날에는 같은 말이 나오도록 날짜와 매장 이름으로 씨앗을 잡는다. */
const CUSTOMER_VOICES = {
  "편의점": {
    wait: ["계산 줄이 너무 길어요", "직원이 한 명뿐이라 계산이 오래 걸려요", "야간에 계산할 사람이 없네요"],
    clean: ["바닥이 미끄럽고 지저분해요", "폐기 상품이 매대 앞에 그대로 있네요", "카운터 위가 먼지투성이예요"],
    quality: ["삼각김밥 유통기한이 임박했어요", "냉장고 온도가 이상한 것 같아요", "도시락이 눅눅해요"],
    price: ["행사 상품 가격이 표시와 달라요", "원플러스원이 왜 안 되나요", "가격표가 안 붙어 있어요"],
    staff: ["인사도 없이 계산만 하시네요", "물건 위치를 물었는데 모르신대요", "교대할 때마다 응대가 달라요"],
    facility: ["매장이 조금 낡아 보여요", "에어컨이 너무 세요", "냄새가 좀 나는 것 같아요"],
  },
  "카페": {
    wait: ["대기줄이 너무 길어요", "주문하고 20분 넘게 기다렸어요", "포장 주문이 계속 밀려 있어요"],
    clean: ["테이블을 치우지 않아서 앉을 자리가 없어요", "컵이 깔끔하지 않았어요", "화장실이 지저분해요"],
    quality: ["음료가 미지근해요", "라떼 거품이 전부 꺼졌어요", "디저트가 퍽퍽해요"],
    price: ["사이즈 대비 가격이 좀 세네요", "샷 추가가 왜 이렇게 비싸요", "텀블러 할인이 안 됐어요"],
    staff: ["주문을 하나 빠뜨리셨어요", "얼음 양을 매번 물어봐요", "직원이 너무 불친절했어요"],
    facility: ["자리가 좁아서 노트북을 못 펴겠어요", "콘센트가 하나뿐이에요", "음악이 조금 커요"],
  },
  "약국": {
    wait: ["조제 기다리는 줄이 너무 길어요", "약사님이 한 분뿐이라 오래 걸리네요"],
    clean: ["상담석이 좀 지저분했어요", "대기 의자가 닦여 있지 않네요"],
    quality: ["재고가 없어서 다른 약국으로 가야 했어요", "유통기한이 짧은 약을 주셨어요"],
    price: ["가격이 다른 약국보다 비싸네요", "영수증이 잘 못 나왔어요"],
    staff: ["복약 설명이 너무 간단했어요", "전화 응대가 불친절했어요"],
    facility: ["매장이 좁고 답답해요", "휠체어로 들어가기 어려워요"],
  },
  "배달 전문점": {
    wait: ["배달이 40분 넘게 늦어요", "조리 시간이 너무 오래 걸려요", "주문이 한 번 누락됐어요"],
    clean: ["포장이 흘러서 왔어요", "용기가 미지근해서 음식이 식었어요"],
    quality: ["면이 불어서 왔어요", "소스가 새서 난장판이었어요", "양이 너무 적어요"],
    price: ["배달비가 너무 비싸요", "최소 주문 금액이 높아요"],
    staff: ["전화로 문의했는데 답이 없어요", "요청 사항이 반영되지 않았어요"],
    facility: ["매장이 보이지 않아 찾기 어려웠어요"],
  },
  "뷰티 스토어": {
    wait: ["상담 기다리는 시간이 길어요", "예약 시간보다 30분 늦게 시작했어요"],
    clean: ["기구가 닦여 있지 않아요", "샤워실이 지저분해요", "수건 냄새가 나요"],
    quality: ["시술이 생각보다 빨리 끝났어요", "기구가 낡아서 불안했어요"],
    price: ["추가 금액을 나중에 알려 주셨어요", "가격표가 따로 없어요"],
    staff: ["설명이 너무 짧았어요", "직원마다 말이 달라요"],
    facility: ["탈의실이 너무 좁아요", "주차 자리가 없어요"],
  },
  "광고회사": {
    wait: ["시안 받기까지 너무 오래 걸렸어요", "미팅 잡는 데만 일주일이 걸렸어요"],
    clean: ["대기 공간이 지저분했어요", "회의실 정리가 안 돼 있었어요"],
    quality: ["광고 효과가 기대에 못 미쳤어요", "요청한 컨셉과 시안이 달라요", "납품물 수정이 끝없이 반복됐어요"],
    price: ["광고비가 예상보다 많이 나왔어요", "견적이 자꾸 바뀌어요"],
    staff: ["담당자가 자주 바뀌어요", "전화를 계속 안 받으세요"],
    facility: ["회의실이 좁아서 불편했어요", "주차 자리가 없어요"],
  },
  /* 2026-12-14 1차 새 업종 3종 — 기존 업종과 같은 여섯 갈래(대기·청결·품질·가격·응대·시설)로 */
  "베이커리": {
    wait: ["아침에 빵 나오는 시간을 못 맞춰서 헛걸음했어요", "계산 줄이 문밖까지 길어요"],
    clean: ["집게와 트레이가 깨끗하지 않았어요", "테이블에 부스러기가 그대로예요", "진열장 유리가 뿌옇네요"],
    quality: ["빵이 퍽퍽하고 눅눅해요", "크림이 상한 것 같아요", "식빵이 너무 빨리 굳었어요"],
    price: ["빵 하나에 이 가격은 좀 세네요", "포장비가 따로 붙어 있어요"],
    staff: ["알레르기 재료를 물었는데 모르신대요", "예약한 케이크가 준비 안 돼 있었어요"],
    facility: ["좌석이 너무 좁아요", "매장에 기름 냄새가 배어 있어요"],
  },
  "치킨·호프": {
    wait: ["치킨이 50분 넘게 안 나와요", "생맥주 잔이 안 나와서 한참 기다렸어요", "주문이 두 번 누락됐어요"],
    clean: ["테이블이 끈적거려요", "앞치마에 기름이 묻은 채로 나오셨어요", "화장실이 지저분해요"],
    quality: ["치킨이 눅눅하고 기름이 많아요", "생맥주가 미지근해요", "무가 너무 매워요"],
    price: ["기본 안주 값이 너무 비싸요", "콜라 리필이 안 된대요"],
    staff: ["주문을 잘못 받아 왔어요", "직원이 너무 불친절했어요"],
    facility: ["자리가 좁고 시끄러워요", "환풍이 안 돼서 옷에 냄새가 배요"],
  },
  "PC방": {
    wait: ["자리가 없어서 30분 기다렸어요", "결제 줄이 너무 길어요"],
    clean: ["키보드에 먼지가 끼어 있어요", "헤드셋에서 냄새가 나요", "바닥에 과자 부스러기가 그대로예요"],
    quality: ["컴퓨터가 계속 끊겨요", "마우스 클릭이 잘 안 돼요", "인터넷이 자꾸 끊기네요"],
    price: ["시간당 요금이 올랐네요", "음료 값이 너무 비싸요"],
    staff: ["자리 안내를 못 받았어요", "요청해도 직원이 안 오세요"],
    facility: ["에어컨이 너무 세서 추워요", "의자가 불편해요"],
  },
  /* 2026-12-14 2차 새 업종 3종 — 기존 업종과 같은 여섯 갈래(대기·청결·품질·가격·응대·시설)로 */
  "헬스·필라테스": {
    wait: ["PT 시간에 강사가 안 나왔어요", "등록 상담을 30분 넘게 기다렸어요", "샤워실 줄이 너무 길어요"],
    clean: ["샤워실 바닥이 미끄려워요", "수건에서 쉰 냄새가 나요", "기구에 땀이 그대로 묻어 있어요"],
    quality: ["오래된 러닝머신이 자꾸 멈춰요", "덤벨이 락이 없어서 불안해요", "필라테스 기구가 낡았어요"],
    price: ["3개월 등록 비용이 너무 비싸요", "PT 추가금이 따로 붙어 있어요"],
    staff: ["자세 교정을 해 주지 않았어요", "초보인데 안내를 안 해 줬어요"],
    facility: ["에어컨이 안 나와서 너무 더워요", "운동복이 락커에 안 들어가요"],
  },
  "스터디카페": {
    wait: ["자리가 없어서 돌아갔어요", "네 시간 충전하는 데 시간이 오래 걸렸어요"],
    clean: ["책상에 먼지가 그대로예요", "화장실이 지저분해요", "의자에 커피 얼룩이 남아 있어요"],
    quality: ["와이파이가 자꾸 끊겨요", "조명이 너무 어두워서 공부가 힘들었어요", "의자가 불편해서 허리가 아팠어요"],
    price: ["시간당 요금이 다른 데보다 비싸요", "음료 값을 따로 받네요"],
    staff: ["자리 안내를 안 해 줘서 헤맸어요", "소음이 나는데 그냥 두었어요"],
    facility: ["콘센트가 없는 자리가 많아요", "냉난방이 너무 세요"],
  },
  "펫샵": {
    wait: ["미용 예약이 두 시간씩 밀렸어요", "사료 주문이 아직 안 왔대요"],
    clean: ["우리 안이 지저분해서 냄새가 나요", "바닥에 털이 그대로예요", "새장에 물이 말랐어요"],
    quality: ["사료가 상해서 냄새가 나요", "장난감이 금방 부서졌어요", "미용이 너무 고르지 않게 짜였어요"],
    price: ["미용 값이 다른 데보다 비싸요", "예방접종 비용이 따로 붙었어요"],
    staff: ["아이가 아픈 것 같은데 그냥 넘어갔어요", "분양 상담이 너무 성의없었어요"],
    facility: ["냄새가 심해서 오래 못 있겠어요", "대기 자리가 좁아요"],
  },
};

const CUSTOMER_PRAISE = [
  "점장님이 친절해서 또 오고 싶어요",
  "계산이 빨라서 좋았어요",
  "매장이 깔끔해졌네요",
  "직원분들이 다 친절했어요",
  "사장님이 인사해 주셔서 기분 좋았어요",
];

const VOICE_TAGS = {wait: "대기", clean: "청결", quality: "품질", price: "가격", staff: "용대", facility: "시설"};

/* 글자에서 씨앗 숫자 — 같은 날·같은 매장이면 같은 불평이 나오게. */
function voiceSeed(text) {
  let hash = 2166136261;
  for (const ch of String(text || "")) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619) >>> 0;
  return hash;
}

function voicePick(list, seed) {
  if (!Array.isArray(list) || !list.length) return "";
  return list[Math.abs(seed) % list.length];
}

/* 그 매장의 고객 불평 3~4건 — 무조건 나쁜 말만 있지 않고, 상태가 좋으면 칭찬도 섞는다. */
function customerVoices(business, store) {
  if (!business || !store) return [];
  const shop = CUSTOMER_VOICES[store.shop] ? store.shop : "편의점";
  const pool = CUSTOMER_VOICES[shop];
  const seedBase = "" + shop + "|" + salesDateKey() + "|" + (store.manager || "") + "|" + (store.shop || "");
  const seedOf = key => voiceSeed(seedBase + "|" + key);
  const stage = interiorLevelOf(store);
  const staff = storeStaffOf(store);
  const hater = haterOfFloor(business, store);
  const managerLevel = store.manager ? staffLevelOf(business, store.manager) : 1;
  const out = [];
  const add = (tag, text, tone) => {
    if (!text || out.some(item => item.text === text)) return;
    out.push({tag: VOICE_TAGS[tag] || tag, text, tone});
  };
  if (hater) add("staff", "인터넷에 별점 테러가 붙었던데, 여기 맞나요?", "bad");
  if (staff <= 0) add("wait", voicePick(pool.wait, seedOf("wait")), "bad");
  else if (staff < 2) add("wait", voicePick(pool.wait, seedOf("wait")), "warn");
  if (stage === 1) add("facility", voicePick(pool.facility, seedOf("facility")), "warn");
  if (pantryUnits(business) < 5) add("quality", voicePick(pool.quality, seedOf("quality")), "warn");
  for (const key of ["clean", "price", "quality", "staff", "wait", "facility"]) {
    if (out.length >= 3) break;
    add(key, voicePick(pool[key], seedOf(key)), out.length === 0 ? "bad" : "warn");
  }
  if (stage >= 3 || managerLevel >= 3) {
    out.push({tag: "칭찬", text: voicePick(CUSTOMER_PRAISE, seedOf("praise")), tone: "good"});
  }
  return out.slice(0, 4);
}

/* 이번 달(실제 달력) 누적 매출 — 매출 기록의 이번 달 날짜 + 오늘 몫. */
function monthRevenueSoFar(business) {
  if (!business) return 0;
  const now = new Date();
  const prefix = salesDateKey(now).slice(0, 7);
  let total = 0;
  const days = business?.salesHistory?.days || {};
  for (const [day, amount] of Object.entries(days)) {
    if (typeof day === "string" && day.startsWith(prefix)) total += Math.max(0, Number(amount) || 0);
  }
  return total + salesTodayAmount(business);
}

/* 이번 달 세금 — 전기·수도·관리비·소득세(예상). 매장 수·층수·인테리어·매출에서 계산한다. */
/* 관리비 산출 단위 — 2026-12-14 부터 비서 정산창에서 관리비를 따로 떼어 보여 주므로
   금액 규칙은 여기 한 곳만 고친다(monthlyCostBreakdown과 managementFeeRows가 함께 쓴다). */
const MANAGEMENT_BASE = 90_000;
const MANAGEMENT_PER_FLOOR = 25_000;

function buildingFloorCount(business) {
  return Math.max(START_FLOOR_SHOPS.length,
    Array.isArray(business?.floors) ? business.floors.length : START_FLOOR_SHOPS.length);
}

function monthlyCostBreakdown(business) {
  const stores = storeList(business);
  const openFloors = (Array.isArray(business?.floors) ? business.floors : []).filter(storeIsOpen).length;
  const shopCount = stores.length;
  const interiorSum = stores.reduce((sum, store) => sum + interiorLevelOf(store), 0);
  const extraInterior = Math.max(0, interiorSum - shopCount);
  const buildingFloors = buildingFloorCount(business);
  /* 주인공 전역 스탯 '알뜰 살림' — 전기세·수도세 -0.5%/레벨(2026-12-19). 세금·관리비는 그대로. */
  const utilityFactor = 1 + Math.min(0, playerStatEffect(business, "cost"));
  const electricity = Math.round((shopCount * 18_000 + extraInterior * 6_000 + openFloors * 4_000) * utilityFactor);
  const water = Math.round((shopCount * 8_000 + openFloors * 2_000) * utilityFactor);
  const management = MANAGEMENT_BASE + buildingFloors * MANAGEMENT_PER_FLOOR;
  const revenue = monthRevenueSoFar(business);
  const taxBase = Math.min(revenue, 10_000_000);
  const taxTop = Math.max(0, revenue - 10_000_000);
  const incomeTax = Math.round(taxBase * 0.08 + taxTop * 0.12);
  /* 텃밭 임대료 — 임대한 밭 칸 수 × 한 달 임대료. 임대가 없으면 줄도 만들지 않는다. */
  const rentBeds = gardenRentedBeds(business);
  const gardenRent = rentBeds * (Number(ECONOMY.gardenPlotRent) || 0);
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth());
  const dueUtility = new Date(now.getFullYear(), now.getMonth(), 25);
  const dueTax = new Date(now.getFullYear(), now.getMonth() + 1, 10);
  return {
    rows: [
      {key: "electricity", name: "전기세", amount: electricity, note: "매장 " + shopCount + "곳 · 인테리어 " + extraInterior + "단계분", due: dueUtility},
      {key: "water", name: "수도세", amount: water, note: "매장 " + shopCount + "곳 · 화장실·주방 사용량", due: dueUtility},
      {key: "management", name: "관리비", amount: management, note: "건물 " + buildingFloors + "층 공용부 청소·경비", due: dueUtility},
      {key: "tax", name: "소득세", amount: incomeTax, note: "이번 달 매출 " + formatWon(revenue) + "의 8% (1,000만 원 초과분 12%) · 예상액", due: dueTax},
      ...(gardenRent > 0 ? [{key: "gardenRent", name: "텃밭 임대료", amount: gardenRent,
        note: "임대한 밭 " + rentBeds + "칸 · 칸당 " + formatWon(ECONOMY.gardenPlotRent), due: dueUtility}] : []),
    ],
    total: electricity + water + management + incomeTax + gardenRent,
    revenue,
    monthLabel: (thisMonth.getMonth() + 1) + "월",
    dueUtility,
    dueTax,
  };
}

function monthDayLabel(date) {
  return (date.getMonth() + 1) + "월 " + date.getDate() + "일";
}

/* ── 세금 정산 — 이번 달 전기·수도·관리비·소득세를 한 번에 낸다 (현민 님 2026-12-13) ──
   "세금 제일 아래는 세금정산 버튼 만들어서 세금 낼수 있게 해줘 정산 버튼 누르면
    세금내역 이란 항목에 내가 어떤 항목 정산했는지 보이게 창띄어주고"
   · business.taxLedger = { "2026-12": {month, at, rows[], total, cashBefore, cashAfter} }
     — 한 달에 한 번만 낸다. 낸 뒤에는 그 달 영수증을 다시 열어 볼 수 있고,
       지난 달 영수증도 함께 쌓여 남는다(저장본에 그대로 들어간다).
   · 금액은 monthlyCostBreakdown이 계산한 그 달의 값 그대로 — 전기·수도·관리비와
     그때까지의 매출로 잡은 예상 소득세를 한 합계로 낸다. */
function taxMonthKey(date = new Date()) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}

function taxMonthLabel(monthKey) {
  const match = String(monthKey || "").match(/^(\d{4})-(\d{2})$/);
  if (!match) return String(monthKey || "");
  return Number(match[2]) + "월";
}

function taxLedgerOf(business) {
  if (!business) return {};
  if (!business.taxLedger || typeof business.taxLedger !== "object" || Array.isArray(business.taxLedger)) {
    business.taxLedger = {};
  }
  return business.taxLedger;
}

/* 그 달에 이미 낸 영수증 — 없으면 null. */
function taxSettlementOf(business, monthKey = taxMonthKey()) {
  const record = taxLedgerOf(business)[monthKey];
  return record && typeof record === "object" && Array.isArray(record.rows) ? record : null;
}

/* 낸 영수증 이력 — 최근 정산이 먼저. */
function taxHistoryOf(business) {
  return Object.values(taxLedgerOf(business))
    .filter(record => record && typeof record === "object" && Array.isArray(record.rows))
    .sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
}

/* 이번 달 세금을 한 번에 낸다 — 현금에서 합계가 실제로 빠지고 영수증을 돌려준다.
   ── 2026-12-14 관리비 분리 ──
   관리비를 비서 정산창에서 먼저 따로 냈다면 이 영수증에는 넣지 않는다(같은 돈을 두 번 묻지 않는다).
   따로 내지 않았으면 예전처럼 전기·수도·관리비·소득세를 한 장에 담아 한 번에 낸다 —
   그래서 어느 쪽으로 내든 그 달에 나가는 돈의 합계는 달라지지 않는다. */
function settleMonthlyTax(business) {
  if (!business) return {ok: false, reason: "unknown"};
  const monthKey = taxMonthKey();
  if (taxSettlementOf(business, monthKey)) return {ok: false, reason: "settled", monthKey};
  const costs = monthlyCostBreakdown(business);
  const managementPaid = Boolean(managementSettlementOf(business, monthKey));
  const rows = managementPaid ? costs.rows.filter(bill => bill.key !== "management") : costs.rows;
  const total = rows.reduce((sum, bill) => sum + Math.max(0, Math.round(Number(bill.amount) || 0)), 0);
  const cashBefore = Math.max(0, Math.round(Number(business.cash) || 0));
  if (cashBefore < total) {
    return {ok: false, reason: "cash", monthKey, total, cash: cashBefore, need: total - cashBefore};
  }
  business.cash = cashBefore - total;
  const record = {
    month: monthKey,
    at: Date.now(),
    rows: rows.map(bill => ({key: bill.key, name: bill.name, amount: bill.amount, note: bill.note})),
    total,
    cashBefore,
    cashAfter: business.cash,
  };
  taxLedgerOf(business)[monthKey] = record;
  /* 세금을 냈으니 독촉(국세청) 청구서도 함께 정리한다 — 같은 돈을 두 번 묻지 않는다. */
  clearDuesTaxBySettlement(business, record.at);
  return {ok: true, reason: "paid", monthKey, record};
}

/* ── 관리비 따로 내기 (현민 님 2026-12-14) ────────────────────────────
   "건물주 사무실 비서 눌렀을때 세금내역에서 관리비만 제일위칸에 빼줄래?"
   · 관리비는 건물 공용부 청소·경비라 세금(전기·수도·소득세)과 따로 낸다.
     business.managementLedger = { "2026-12": {month, at, amount, rows[], cashBefore, cashAfter} }
   · 예전 영수증(내 프로필의 [세금 정산])에 관리비가 함께 들어 있으면 이미 낸 것으로 본다 —
     같은 돈을 두 번 묻지 않고, 비서 정산창의 관리비 칸도 「완료」로 맞춘다. */
function managementLedgerOf(business) {
  if (!business) return {};
  if (!business.managementLedger || typeof business.managementLedger !== "object" || Array.isArray(business.managementLedger)) {
    business.managementLedger = {};
  }
  return business.managementLedger;
}

/* 관리비 산출 내역 — 기본료 + 층수 할증. 합계는 monthlyCostBreakdown의 관리비 줄과 같다. */
function managementFeeRows(business) {
  const floors = buildingFloorCount(business);
  return [
    {key: "management-base", name: "기본 관리비", amount: MANAGEMENT_BASE, note: "공용부 청소·경비"},
    {key: "management-floors", name: "층수 할증", amount: floors * MANAGEMENT_PER_FLOOR, note: "건물 " + floors + "층 × " + formatWon(MANAGEMENT_PER_FLOOR)},
  ];
}

function managementAmountOf(business) {
  const costs = monthlyCostBreakdown(business);
  const row = Array.isArray(costs.rows) ? costs.rows.find(bill => bill.key === "management") : null;
  return Math.max(0, Math.round(Number(row && row.amount) || 0));
}

/* 그 달 관리비를 낸 기록 — 따로 낸 장부가 먼저, 없으면 세금 영수증 안의 관리비 줄. */
function managementSettlementOf(business, monthKey = taxMonthKey()) {
  const saved = managementLedgerOf(business)[monthKey];
  if (saved && typeof saved === "object" && Number.isFinite(Number(saved.amount))) {
    return {month: monthKey, at: Number(saved.at) || 0, amount: Math.max(0, Math.round(Number(saved.amount) || 0)),
      rows: Array.isArray(saved.rows) ? saved.rows : [],
      cashBefore: Number(saved.cashBefore) || 0, cashAfter: Number(saved.cashAfter) || 0};
  }
  const receipt = taxSettlementOf(business, monthKey);
  if (!receipt) return null;
  const row = receipt.rows.find(bill => bill && bill.key === "management");
  if (!row) return null;
  const amount = Math.max(0, Math.round(Number(row.amount) || 0));
  return {month: monthKey, at: Number(receipt.at) || 0, amount,
    rows: [{key: "management", name: row.name || "관리비", amount, note: row.note || ""}],
    cashBefore: Number(receipt.cashBefore) || 0, cashAfter: Number(receipt.cashAfter) || 0,
    fromTaxReceipt: true};
}

/* 이번 달 관리비만 낸다 — 현금에서 관리비만 빠진다. */
function settleManagementFee(business) {
  if (!business) return {ok: false, reason: "unknown"};
  const monthKey = taxMonthKey();
  if (managementSettlementOf(business, monthKey)) return {ok: false, reason: "settled", monthKey};
  const rows = managementFeeRows(business);
  const total = rows.reduce((sum, row) => sum + Math.max(0, Math.round(Number(row.amount) || 0)), 0);
  const cashBefore = Math.max(0, Math.round(Number(business.cash) || 0));
  if (cashBefore < total) {
    return {ok: false, reason: "cash", monthKey, total, cash: cashBefore, need: total - cashBefore};
  }
  business.cash = cashBefore - total;
  const record = {month: monthKey, at: Date.now(), rows, total, amount: total,
    cashBefore, cashAfter: business.cash};
  managementLedgerOf(business)[monthKey] = record;
  return {ok: true, reason: "paid", monthKey, record};
}

/* 저장본 다듬기 — 영수증 이력의 모양과 숫자 범위를 맞춘다. 두 번 불러도 같다. */
function normalizeTaxLedger(business) {
  if (!business || typeof business !== "object") return business;
  const raw = business.taxLedger && typeof business.taxLedger === "object" && !Array.isArray(business.taxLedger)
    ? business.taxLedger : {};
  const clean = {};
  for (const [month, record] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}$/.test(month)) continue;
    if (!record || typeof record !== "object" || !Array.isArray(record.rows)) continue;
    const rows = record.rows
      .filter(row => row && typeof row === "object")
      .map(row => ({
        key: String(row.key || ""),
        name: String(row.name || ""),
        amount: Math.max(0, Math.round(Number(row.amount) || 0)),
        note: String(row.note || ""),
      }));
    const total = Math.max(0, Math.round(Number(record.total) || rows.reduce((sum, row) => sum + row.amount, 0)));
    clean[month] = {
      month,
      at: Math.max(0, Number(record.at) || 0),
      rows,
      total,
      cashBefore: Math.max(0, Math.round(Number(record.cashBefore) || 0)),
      cashAfter: Math.max(0, Math.round(Number(record.cashAfter) || 0)),
    };
  }
  business.taxLedger = clean;
  return business;
}

/* ── 미납 독촉 — 국세청(세금) · 노동청(월급) 전화 ─────────────────
   현민 님 2026-12-14:
     "삼국지 어플 위에 전화표시에 게임상 날짜 한달에 한번(30시간) 전화울리는 표시 옆
      느낌표 뜨게 해서 월급 미납 독촉(노동부 전화) 세금미납 독촉(국세청 전화) 누르면
      비서가 미납분 알려주고 납부 할까요? 라고 물어보게 바꿔줘"
     "미납시 세금 채납 가산세 부가될수 있다고 설명해줘 그리고 미납시 하루 0.022% 가산세 부과"
     "월급체불시 게임상 한달기준 미납시 하루 0.055% 임금체불 가산금 부여"
   · 게임 달력 — 1시간 = 하루, 한 달 = 30일 = 30시간(실제 플레이 시간).
     (현민 님이 2026-12-14 06:56 "게임상 날짜를 계산을 1시간이 하루로 계산 해줄래?"라고 정했고,
      그 변경은 GPT가 맡아 진행 중이다. 이 독촉 달력은 그 기준을 먼저 따른다.)
   · 달이 끝나면 그 달 청구서를 만든다 — 국세청 = 그 달 소득세(monthlyCostBreakdown의 tax 줄),
     노동청 = 그 달 월급 총액(점장·부점장·직원·비서).
   · 내지 않으면 미납으로 남는다. 미납 하루마다 세금 0.022% 가산세 · 월급 0.055% 가산금.
   · business.dues = {startedAt, lastAt, playedMs, months:[…], paid:[…]}
     months[i] = {index, openedAt, closedAt, tax, wage, taxPaidAt, wagePaidAt, paidAt, deferredAt}
   · 내 프로필의 [세금 정산]으로 세금을 내면 그때까지 쌓인 독촉 세금도 함께 정리된다
     (같은 돈을 두 번 묻지 않는다). */
const DUES_DAY_MS = 60 * 60 * 1000;          /* 게임 하루 = 1시간 */
const DUES_MONTH_DAYS = 30;                   /* 게임 한 달 = 30일 = 30시간 */
const DUES_MONTH_MS = DUES_DAY_MS * DUES_MONTH_DAYS;
const DUES_TAX_RATE = 0.00022;                /* 세금 체납 가산세 — 하루 0.022% */
const DUES_WAGE_RATE = 0.00055;               /* 임금 체불 증가금 — 하루 0.055% */
const DUES_MAX_STEP_MS = 5 * 60 * 1000;       /* 한 번에 세는 시간 상한 — 앱을 닫아 둔 시간은 세지 않는다 */
const DUES_KEEP_MONTHS = 24;

function duesLedgerOf(business) {
  if (!business || typeof business !== "object") return null;
  const now = Date.now();
  let dues = business.dues;
  if (!dues || typeof dues !== "object" || Array.isArray(dues)) dues = business.dues = {};
  if (!Number.isFinite(dues.startedAt) || dues.startedAt <= 0) dues.startedAt = now;
  if (!Number.isFinite(dues.lastAt) || dues.lastAt <= 0) dues.lastAt = now;
  if (!Number.isFinite(dues.playedMs) || dues.playedMs < 0) dues.playedMs = 0;
  if (!Array.isArray(dues.months)) dues.months = [];
  if (!Array.isArray(dues.paid)) dues.paid = [];
  if (!Number.isFinite(dues.seenAt) || dues.seenAt < 0) dues.seenAt = 0;
  return dues;
}

/* 게임 월말에는 대기 인원도 포함한다. 실월 지급 내역은 청구서 한 장에만 반영한다. */
function duesPayrollTotal(business, breakdown = null) {
  if (!business) return 0;
  let total = 0;
  const counted = new Set();
  const pay = (name) => {
    if (!name || counted.has(name)) return;
    counted.add(name);
    const amount = Math.max(0, salaryOf(business, name));
    if (breakdown) breakdown[name] = amount;
    total += amount;
  };
  const anonymousRate = salaryBase("staff");
  const lots = Array.isArray(business.lots) ? business.lots : [];
  for (const store of staffableStoreList(business)) {
    if (store.manager) pay(store.manager);
    const vice = viceManagerOf(store);
    if (vice) pay(vice);
    const lotIndex = lots.indexOf(store);
    const named = lotIndex >= 0
      ? staffOnLot(business, lotIndex)
      : staffOnFloor(business, (Array.isArray(business.floors) ? business.floors : []).indexOf(store) + 1);
    named.forEach(person => pay(person.name));
    /* 이름 없이 센 직원 — 한 명씩 기본 월급 */
    total += Math.max(0, storeStaffOf(store) - named.length) * anonymousRate;
  }
  const secretary = business.secretary && business.secretary.name;
  if (secretary) pay(secretary);
  for (const name of business.employees || []) pay(name);
  const waiting = waitingNamedStaff(business);
  waiting.forEach(person => pay(person.name));
  total += Math.max(0, staffTotals(business).waiting - waiting.length) * anonymousRate;
  return Math.round(total);
}

/* 그 달 국세청 몫(소득세) — 내 프로필의 「이번 달 내야 될 비용」 중 소득세 줄. */
function duesTaxForMonth(business) {
  const costs = monthlyCostBreakdown(business);
  const row = Array.isArray(costs.rows) ? costs.rows.find(bill => bill.key === "tax") : null;
  return Math.max(0, Math.round(Number(row && row.amount) || 0));
}

/* 달 하나를 마감해 청구서를 쌓는다 — 금액이 0·0이면 청구서만 남기고 독촉하지 않는다. */
function closeDuesMonth(business, dues, index) {
  const tax = duesTaxForMonth(business);
  const wageByName = Object.create(null);
  let wage = duesPayrollTotal(business, wageByName);
  const wageMonth = taxMonthKey();
  const paid = business.wageLedger?.[wageMonth] || {};
  if (dues.creditMonth !== wageMonth) {
    dues.creditMonth = wageMonth;
    dues.usedCredits = {};
  }
  dues.usedCredits ||= {};
  for (const name of Object.keys(wageByName)) {
    const prepaid = dues.nextWageCredits?.[name] === index;
    if (!prepaid && (!Object.hasOwn(paid, name) || Object.hasOwn(dues.usedCredits, name))) continue;
    wage -= wageByName[name];
    delete wageByName[name];
    if (Object.hasOwn(paid, name)) dues.usedCredits[name] = index;
  }
  delete dues.nextWageCredits;
  dues.months.push({
    index, openedAt: dues.startedAt + (index - 1) * DUES_MONTH_MS, closedAt: Date.now(),
    playedAt: Math.max(0, Number(dues.playedMs) || 0),
    tax, wage, wageMonth, wageByName, taxPaidAt: 0, wagePaidAt: 0, paidAt: 0, deferredAt: 0,
  });
  if (dues.months.length > DUES_KEEP_MONTHS) dues.months = dues.months.slice(-DUES_KEEP_MONTHS);
}

/* 게임 시간을 흘려보낸다 — 달이 끝나면 청구서를 만들고 돌려준다. */
function advanceDues(business, now = Date.now()) {
  const dues = duesLedgerOf(business);
  if (!dues) return {changed: false, closed: 0};
  const last = Number(dues.lastAt) || now;
  let step = Math.max(0, now - last);
  if (step > DUES_MAX_STEP_MS) step = DUES_MAX_STEP_MS;
  dues.lastAt = now;
  const before = Math.floor(dues.playedMs / DUES_MONTH_MS);
  dues.playedMs += step;
  const after = Math.floor(dues.playedMs / DUES_MONTH_MS);
  let closed = 0;
  for (let i = before; i < after; i += 1) {
    closeDuesMonth(business, dues, i + 1);
    closed += 1;
  }
  /* 같은 시계로 은행 이자도 굴린다 — 하루가 차면 예금·대출 이자가 붙는다(2026-12-15). */
  const bank = settleBankDays(business, dues.playedMs);
  return {changed: closed > 0 || bank.changed, closed, bank};
}

/* 미납 현황 — 국세청·노동청 두 줄과 합계, 다음 정산까지 남은 게임 시간. */
function duesSummary(business, now = Date.now()) {
  const dues = duesLedgerOf(business);
  if (!dues) return null;
  const months = dues.months || [];
  let taxBase = 0, wageBase = 0, taxPenalty = 0, wagePenalty = 0, taxDays = 0, wageDays = 0, deferred = 0;
  const bills = [];
  for (const month of months) {
    if (!month || typeof month !== "object") continue;
    const taxOpen = Number(month.tax) > 0 && !Number(month.taxPaidAt);
    const wageOpen = Number(month.wage) > 0 && !Number(month.wagePaidAt);
    if (!taxOpen && !wageOpen) continue;
    const since = Number.isFinite(Number(month.playedAt)) && Number(month.playedAt) > 0
      ? Math.max(0, dues.playedMs - Number(month.playedAt))
      : Math.max(0, now - (Number(month.closedAt) || now));
    const days = Math.max(0, Math.floor(since / DUES_DAY_MS));
    const taxPen = taxOpen ? Math.round(Number(month.tax) * DUES_TAX_RATE * days) : 0;
    const wagePen = wageOpen ? Math.round(Number(month.wage) * DUES_WAGE_RATE * days) : 0;
    if (taxOpen) { taxBase += Number(month.tax); taxPenalty += taxPen; taxDays = Math.max(taxDays, days); }
    if (wageOpen) { wageBase += Number(month.wage); wagePenalty += wagePen; wageDays = Math.max(wageDays, days); }
    if (Number(month.deferredAt)) deferred = Math.max(deferred, Number(month.deferredAt));
    bills.push({
      index: Number(month.index) || 0, closedAt: Number(month.closedAt) || 0, days,
      tax: taxOpen ? Number(month.tax) : 0, wage: wageOpen ? Number(month.wage) : 0,
      taxPenalty: taxPen, wagePenalty: wagePen, deferred: Boolean(Number(month.deferredAt)),
    });
  }
  const taxTotal = taxBase + taxPenalty;
  const wageTotal = wageBase + wagePenalty;
  const total = taxTotal + wageTotal;
  /* 미납이 생긴 뒤 전화를 아직 열어 보지 않았으면 운다 — 열어 보면 울림은 멈추고
     빨간 느낌표만 남아 납부할 때까지 계속 보인다. */
  const latestClosedAt = bills.reduce((max, bill) => Math.max(max, Number(bill.closedAt) || 0), 0);
  const ringing = total > 0 && latestClosedAt > (Number(dues.seenAt) || 0);
  const monthIndex = Math.floor(dues.playedMs / DUES_MONTH_MS) + 1;
  const nextInMs = Math.max(0, monthIndex * DUES_MONTH_MS - dues.playedMs);
  /* 이번 게임 달에 이미 정산한 청구서인가 — 화면에 「정산 완료」로 보여 준다. */
  const current = months.find(month => Number(month.index) === monthIndex) || null;
  return {
    hasDue: total > 0,
    ringing,
    bills,
    total, taxTotal, wageTotal,
    tax: {base: taxBase, penalty: taxPenalty, total: taxTotal, days: taxDays},
    wage: {base: wageBase, penalty: wagePenalty, total: wageTotal, days: wageDays},
    deferred: Boolean(deferred) && total > 0,
    monthIndex, nextInMs, playedMs: dues.playedMs,
    monthMs: DUES_MONTH_MS, dayMs: DUES_DAY_MS,
    closedCount: months.length,
    currentClosed: Boolean(current),
    lastPaid: (dues.paid && dues.paid[0]) || null,
    rates: {tax: DUES_TAX_RATE, wage: DUES_WAGE_RATE},
  };
}

/* 미납분을 한 번에 낸다 — 세금·월급·가산세·가산금 모두 현금에서 빠진다. */
function payDues(business) {
  const summary = duesSummary(business);
  if (!summary) return {ok: false, reason: "unknown"};
  if (!summary.hasDue) return {ok: false, reason: "none"};
  const cash = Math.max(0, Math.round(Number(business.cash) || 0));
  if (cash < summary.total) {
    return {ok: false, reason: "cash", total: summary.total, cash, need: summary.total - cash};
  }
  const dues = duesLedgerOf(business);
  const now = Date.now();
  business.cash = cash - summary.total;
  const receipt = {
    at: now, total: summary.total, tax: summary.taxTotal, wage: summary.wageTotal,
    cashBefore: cash, cashAfter: business.cash, months: [],
  };
  for (const month of dues.months) {
    const taxPay = Number(month.tax) > 0 && !Number(month.taxPaidAt);
    const wagePay = Number(month.wage) > 0 && !Number(month.wagePaidAt);
    if (!taxPay && !wagePay) continue;
    if (taxPay) month.taxPaidAt = now;
    if (wagePay) {
      month.wagePaidAt = now;
      if (month.wageByName && month.wageMonth) {
        business.wageLedger ||= {};
        const paid = business.wageLedger[month.wageMonth] ||= {};
        for (const [name, amount] of Object.entries(month.wageByName)) {
          if (!Object.hasOwn(paid, name)) paid[name] = amount;
          if (dues.creditMonth === month.wageMonth) dues.usedCredits[name] = month.index;
        }
      }
    }
    if (Number(month.taxPaidAt) && Number(month.wagePaidAt)) month.paidAt = now;
    receipt.months.push({index: Number(month.index) || 0, tax: taxPay ? Number(month.tax) : 0,
      wage: wagePay ? Number(month.wage) : 0});
  }
  dues.paid.unshift(receipt);
  if (dues.paid.length > 12) dues.paid.length = 12;
  return {ok: true, reason: "paid", receipt};
}

/* 「미루기」 — 청구서는 그대로 두고 미루었다는 시각만 적는다(나중에 다시 받아 낸다). */function deferDues(business) {
  const summary = duesSummary(business);
  if (!summary) return {ok: false, reason: "unknown"};
  if (!summary.hasDue) return {ok: false, reason: "none"};
  const dues = duesLedgerOf(business);
  const now = Date.now();
  for (const month of dues.months) {
    const taxOpen = Number(month.tax) > 0 && !Number(month.taxPaidAt);
    const wageOpen = Number(month.wage) > 0 && !Number(month.wagePaidAt);
    if (taxOpen || wageOpen) month.deferredAt = now;
  }
  return {ok: true, reason: "deferred", summary: duesSummary(business)};
}

/* 전화를 열어 독촉을 확인했다 — 울림만 멈추고 청구서는 그대로 남긴다. */
function markDuesSeen(business) {
  const dues = duesLedgerOf(business);
  if (!dues) return {changed: false};
  const at = Date.now();
  if (Number(dues.seenAt) >= at) return {changed: false};
  dues.seenAt = at;
  return {changed: true};
}

/* 내 프로필의 [세금 정산]으로 세금을 냈을 때 — 같은 돈을 두 번 묻지 않게 독촉 세금도 정리. */
function clearDuesTaxBySettlement(business, at = Date.now()) {
  const dues = business && business.dues;
  if (!dues || !Array.isArray(dues.months)) return 0;
  let cleared = 0;
  for (const month of dues.months) {
    if (Number(month.tax) > 0 && !Number(month.taxPaidAt)) {
      month.taxPaidAt = at;
      if (Number(month.wage) <= 0 || Number(month.wagePaidAt)) month.paidAt = at;
      cleared += 1;
    }
  }
  return cleared;
}

/* 점검·시연용 — 게임 시간을 한 번에 흘려보낸다(현민 님 확인용). */
function advanceDuesBy(business, ms) {
  const dues = duesLedgerOf(business);
  if (!dues) return {changed: false, closed: 0};
  const step = Math.max(0, Number(ms) || 0);
  const before = Math.floor(dues.playedMs / DUES_MONTH_MS);
  dues.playedMs += step;
  const after = Math.floor(dues.playedMs / DUES_MONTH_MS);
  let closed = 0;
  for (let i = before; i < after; i += 1) {
    closeDuesMonth(business, dues, i + 1);
    closed += 1;
  }
  /* 점검용으로 시간을 흘려도 은행 이자는 같은 규칙으로 붙는다. */
  const bank = settleBankDays(business, dues.playedMs);
  return {changed: closed > 0 || bank.changed, closed, bank};
}

/* ── 악플러 매출 패널티 · 식자재 재고 보너스 ──────────────────────
   현민 님 2026-12-04:
     · "악플러는 이벤트 발생과 동시에 1,2,3,4,5층 내에 한 층에 출현하게 해주고
        내쫓지 않으면 한동안 머무르면서 매출에 악영향 주게"
     · "밑에 우측 마지막에 식자재구입 항목 넣어줘"
   정산(income.js)·매출 관리·매장 내부가 모두 storeSalesAmount를 쓰므로
   패널티와 보너스를 여기서 한 번만 곱한다 — 화면마다 숫자가 달라지지 않는다. */
const HATER_PENALTY = 0.35;              /* 악플러가 머무는 층 매출 -35% */
const PANTRY_BONUS_MAX = 0.06;           /* 식자재 재고 보너스 상한 +6% */

function haterOfFloor(business, store) {
  const hater = business && business.hater;
  if (!hater || hater.confronting) return null;
  if (!(Number(hater.until) > Date.now())) return null;
  const floors = Array.isArray(business.floors) ? business.floors : [];
  const index = floors.indexOf(store);
  if (index < 0) return null;
  return Number(hater.floor) === index + 1 ? hater : null;
}

function haterMultiplier(business, store) {
  return haterOfFloor(business, store) ? 1 - HATER_PENALTY : 1;
}

/* ── 5장 '반갑지 않은 손님' — 장보·장량 방해 배율 (2026-12-26 현민 님) ─────────
   5-3(2층 매장 장보) · 5-4(좌측 확장부지 장량) · 5-5(텃밭 장량·장보)가 진행 중(수락~퇴치)일 때만
   quest-story.js SGBStoryIntruders.salesMultiplier 가 1 보다 작은 값을 돌려준다.
   퀘스트가 진행 중이 아니거나 퇴치·완료 뒤면 정확히 1 — 기존 매출과 한 푼도 다르지 않다. */
function storyIntruderMultiplier(business, store) {
  if (!business || !store) return 1;
  const api = window.SGBStoryIntruders;
  if (!api || typeof api.salesMultiplier !== "function") return 1;
  try { return Number(api.salesMultiplier(business, store)) || 1; } catch (error) { return 1; }
}
function storyHarvestMultiplier(business) {
  const api = window.SGBStoryIntruders;
  if (!api || typeof api.harvestMultiplier !== "function") return 1;
  try { return Number(api.harvestMultiplier(business)) || 1; } catch (error) { return 1; }
}

function pantryOf(business) {
  if (!business) return {};
  if (!business.pantry || typeof business.pantry !== "object") business.pantry = {};
  return business.pantry;
}

function pantryUnits(business) {
  const pantry = pantryOf(business);
  return Object.keys(pantry).reduce((sum, key) => sum + (Number(pantry[key]) || 0), 0);
}

function pantryMultiplier(business) {
  return 1 + Math.min(PANTRY_BONUS_MAX, pantryUnits(business) * 0.001);
}

/* 한 사람이 점장·부점장 두 자리를 겸하지 않도록 저장본을 다듬는다.
   점장 자리를 먼저 확정하고, 남은 사람만 부점장으로 인정한다. 두 번 불러도 같다. */
function sanitizePosts(business) {
  if (!business || !Array.isArray(business.floors)) return business;
  const employees = Array.isArray(business.employees) ? business.employees : [];
  const stores = staffableStoreList(business);
  const taken = new Set();
  for (const store of stores) {
    if (typeof store.manager !== "string") store.manager = "";
    if (!store.manager) continue;
    if (taken.has(store.manager)) store.manager = "";
    else taken.add(store.manager);
  }
  for (const store of stores) {
    /* 부지 상점에는 부점장 자리가 없다 (2026-12-14). */
    if (isLotWorkStore(business, store)) { store.viceManager = ""; continue; }
    if (typeof store.viceManager !== "string") store.viceManager = "";
    const name = store.viceManager;
    if (!name) continue;
    if (taken.has(name) || name === store.manager || (employees.length && !employees.includes(name))) {
      store.viceManager = "";
      continue;
    }
    taken.add(name);
  }
  return business;
}

/* 총 보유 · 매장 배치 · 대기 — 저장본이 어긋나 배치가 총보다 많으면 대기를 0으로 막는다. */
function staffTotals(business) {
  const total = staffTotalOf(business);
  let assigned = 0;
  for (const store of staffableStoreList(business)) assigned += storeStaffOf(store);
  const capped = Math.min(assigned, total);
  const secretary = business.secretary?.name;
  const secretaryCount = secretary && namedStaffList(business).some(person => person?.name === secretary) ? 1 : 0;
  return {total, assigned: capped, waiting: Math.max(0, total - capped - secretaryCount)};
}

/* ── 월급·직급·퇴사 ─────────────────────────────────────────────
   현민 님 2026-12-03: "직원관리에서 나오는창 위칸에는 내가뽑은 직원 나오게 해주고
   퇴사 월급인상 직급변경 으로 버튼 바꿔줘"
   · business.payroll = { "이름": {salary, bonus} } — 사람마다 지금 월급과 사기 보너스.
     기록이 없으면 직급 기본 월급(ECONOMY.salary)으로 본다(저장본 호환).
   · 월급인상 = 10% 인상 + 인상분 한 달치를 현금에서 지급 + 사기 +2%p(최대 +20%).
     사기는 그 사람이 맡은 매장 매출 배율로 들어간다(staffMoraleBonus → storeSalesAmount).
   · 직급은 배치 구조를 그대로 쓴다 — 점장 = 매장 manager, 부점장 = store.viceManager,
     직원 = 매장 알바(대기 포함). 점장·부점장 자리는 지금처럼 장수(점장 채용)만 맡는다.
   · 퇴사 = 명단·배치·저장 상태에서 함께 빼고, 매장 알바 수와 인원 수를 맞춘다. */
const PAYROLL_RAISE_STEP = 0.10;
const PAYROLL_RAISE_UNIT = 10_000;
const PAYROLL_BONUS_STEP = 0.02;
const PAYROLL_BONUS_MAX = 0.20;
const RANK_LABELS = {manager: "점장", vice: "부점장", staff: "직원"};
/* 직책 이름 — 등급(알바~사장, RANK_TITLES)과 별개 축. 직책이 없는 사람은 빈 문자열이다. */
const RANK_POST_TITLES = {manager: "점장", vice: "부점장", staff: ""};
const RANK_ORDER = {manager: 0, vice: 1, staff: 2};

function recruitmentTier(stats, thresholds) {
  const values = Object.values(stats || {}).filter(v => v != null && Number.isFinite(Number(v)))
    .map(v => Math.max(0, Math.min(100, Number(v))));
  const score = values.length ? values.reduce((a,b) => a+b, 0) / values.length : 0;
  return thresholds.filter(t => score >= t).length;
}

function managerCost(person) {
  if (["관우", "조조", "전위", "장료"].includes(person?.name)) return 3_000_000;
  return 1_500_000 + recruitmentTier(person?.stats, [90,80,70,60,50]) * 300_000;
}

function managerPay(person) {
  return ECONOMY.salary.manager + Math.round((managerCost(person) - 1_500_000) * 0.6);
}

function salaryBase(rank, name) {
  if (rank === "manager" && name) return managerPay(CHARACTERS.find(p => p.name === name));
  const table = ECONOMY.salary || {};
  return Math.max(0, Number(table[rank]) || Number(table.staff) || 0);
}

function payrollRecordOf(business, name) {
  const record = business?.payroll && typeof business.payroll === "object" ? business.payroll[name] : null;
  return record && typeof record === "object" ? record : null;
}

/* 그 사람이 지금 앉아 있는 자리 — 점장·부점장이면 그 직급, 아니면 직원. */
function rankOf(business, name) {
  if (!name) return "staff";
  for (const store of staffableStoreList(business)) {
    if (store.manager === name) return "manager";
    if (viceManagerOf(store) === name) return "vice";
  }
  return "staff";
}

/* 등급 배율을 빼고 계산한 그 사람의 개인 월급 — 기본값 또는 월급인상으로 올라간 값.
   (승급 배율은 salaryOf 에서 한 번만 곱한다 — 인상을 거듭해도 배율이 겹쳐 불지 않게) */
function salaryOfUnranked(business, name) {
  const record = payrollRecordOf(business, name);
  const saved = Number(record?.salary);
  const rank = rankOf(business, name);
  const base = rank === "staff" && business.employees?.includes(name)
    ? salaryBase("manager", name) : salaryBase(rank, name);
  return Number.isFinite(saved) && saved > 0 ? Math.max(base, Math.round(saved)) : base;
}

/* 그 사람이 지금 받는 월급 — 개인 월급 × 승급 등급 배율(알바 ×1 · 사원 ×1.15 · 대리 ×1.32 ·
   과장 ×1.52 · 사장 ×1.75). 화면 표시·월별 지급·인건비·세금이 모두 이 값을 쓴다. */
function salaryOf(business, name) {
  return Math.round(salaryOfUnranked(business, name) * rankUpSalaryMul(rankUpGradeOf(business, name)));
}

/* 세금과 별개로 월별 지급 명단을 보관해 추가 채용과 중복 클릭을 구분한다. */
function monthlyWages(business) {
  const month = taxMonthKey();
  const paid = business.wageLedger?.[month] || {};
  const names = new Set([...(business.employees || []), ...namedStaffList(business).map(p => p.name)]);
  const rows = [...names].filter(name => name && !Object.hasOwn(paid, name))
    .map(name => ({name, salary: salaryOf(business, name)}));
  const total = rows.reduce((sum, row) => sum + row.salary, 0);
  return {month, rows, total, paid: Object.values(paid).reduce((sum, n) => sum + Number(n), 0)};
}

function payMonthlyWages(business) {
  const {month, rows, total} = monthlyWages(business);
  if (!total || !(business.cash >= total)) return 0;
  business.wageLedger ||= {};
  business.wageLedger[month] = {...business.wageLedger[month], ...Object.fromEntries(rows.map(r => [r.name, r.salary]))};
  // 이미 발행된 월급 청구서는 같은 사람의 지급분을 한 번만 상계한다.
  const dues = duesLedgerOf(business);
  for (const row of rows) {
    const bill = dues?.months?.find(m => m?.wageMonth === month && !m.wagePaidAt
      && m.wageByName && Object.hasOwn(m.wageByName, row.name));
    if (!bill) {
      dues.nextWageCredits ||= {};
      dues.nextWageCredits[row.name] = Math.floor(dues.playedMs / DUES_MONTH_MS) + 1;
      continue;
    }
    bill.wage = Math.max(0, bill.wage - bill.wageByName[row.name]);
    delete bill.wageByName[row.name];
    if (!bill.wage) bill.wagePaidAt = Date.now();
    if (dues.creditMonth === month) dues.usedCredits[row.name] = bill.index;
  }
  business.cash -= total;
  return total;
}

function recordAdvertisingFee(business, fee, label, kind) {
  if (!Number.isFinite(fee) || fee <= 0) return;
  const month = taxMonthKey();
  business.adFeeLedger ||= {};
  business.adFeeLedger[month] = (Number(business.adFeeLedger[month]) || 0) + fee;
  /* ── 항목별 기록 (현민 님 2026-12-14 비서 정산창 「내역확인」) ──────────
     예전에는 달마다 합계(adFeeLedger)만 남겨 무엇에 얼마를 냈는지 알 수 없었다.
     비서 정산창에서 결제한 광고비를 항목으로 보여 주려고 같은 돈을 목록에도 쌓는다.
     (합계는 그대로 adFeeLedger를 쓴다 — 두 숫자가 어긋나면 화면이 차액을 따로 적는다) */
  business.adFeeItems ||= {};
  const list = Array.isArray(business.adFeeItems[month]) ? business.adFeeItems[month] : [];
  list.push({label: String(label || "광고비"), kind: String(kind || "etc"),
    amount: Math.max(0, Math.round(fee)), at: Date.now()});
  business.adFeeItems[month] = list;
}

function monthlyModelDue(business, month) {
  const model = activeInfluencer(business);
  return model && model.paidMonth !== month ? Math.max(0, Number(model.cost) || 0) : 0;
}

// 대출별 원금만 추적한다. 은행 잔액과 남은 원금의 차이가 이미 반영된 이자다.
function loanPlan(amount, start) {
  return {amount, start, remaining: amount};
}

function loanPrincipalDue(plan, now) {
  const months = Math.max(0, Math.floor((now - plan.start) / DUES_MONTH_MS));
  const scheduled = Math.min(plan.amount, months * Math.ceil(plan.amount / BANK.termMonths));
  return Math.max(0, scheduled - (plan.amount - plan.remaining));
}

/* 여러 대출 중 아직 선납하지 않은 가장 이른 원금 상환 회차. */
function bankRepaymentText(loan, now) {
  if (!loan.balance) return "대출 " + DUES_MONTH_MS / 3600000 + "시간 후";
  let next = Infinity;
  for (const plan of loan.plans) {
    if (plan.remaining <= 0) continue;
    if (loanPrincipalDue(plan, now) > 0) return "지금 상환";
    const paid = plan.amount - plan.remaining;
    const period = Math.floor(paid / Math.ceil(plan.amount / BANK.termMonths)) + 1;
    next = Math.min(next, plan.start + period * DUES_MONTH_MS);
  }
  if (!Number.isFinite(next)) return "—";
  const minutes = Math.max(1, Math.ceil((next - now) / 60000));
  const hours = Math.floor(minutes / 60);
  return (hours ? hours + "시간 " : "") + (minutes % 60 ? minutes % 60 + "분 " : "") + "후";
}

function secretaryBank(business) {
  const {loan, savings} = bankRecord(business);
  const now = bankClock(business);
  const principal = loan.plans.reduce((sum, p) => sum + p.remaining, 0);
  const accrued = Math.max(0, loan.balance - principal);
  const installment = loan.plans.reduce((sum, p) => sum + loanPrincipalDue(p, now), 0);
  const forecast = days => Math.round(loan.balance * (Math.pow(1 + BANK.loanRate, days) - 1));
  return {savings: savings.balance, balance: loan.balance, principal, accrued, installment,
    due: installment ? installment + accrued : 0,
    monthly: forecast(DUES_MONTH_DAYS), annual: forecast(12 * DUES_MONTH_DAYS),
    next: loan.plans.reduce((sum, p) => sum + loanPrincipalDue(p, now + DUES_MONTH_MS), 0)};
}

function secretarySummary(business) {
  const receipt = taxSettlementOf(business);
  const costs = monthlyCostBreakdown(business);
  const management = managementAmountOf(business);
  const managementSettled = Boolean(managementSettlementOf(business));
  /* 영수증이 관리비를 함께 담고 있으면(예전 정산) 그 달 관리비도 이미 낸 것이다. */
  const receiptHasManagement = Boolean(receipt && receipt.rows.some(row => row && row.key === "management"));
  const cost = receipt ? receipt.total + (receiptHasManagement ? 0 : management) : costs.total;
  const wages = monthlyWages(business);
  const revenue = monthRevenueSoFar(business);
  const salary = wages.paid + wages.total;
  const managementDue = managementSettled ? 0 : management;
  const tax = receipt ? 0 : Math.max(0, costs.total - management);
  const ad = monthlyModelDue(business, wages.month) + (business.adDueLedger?.[wages.month] || 0);
  const advertising = (Number(business.adFeeLedger?.[wages.month]) || 0) + ad;
  /* 2026-12-26 — 텃밭 관리비: 이번 달 텃밭에 뿌린 씨앗값 합계. 심을 때 이미 낸 돈이라 납부할 금액(all)에는 넣지 않고,
     지출로는 순이익에서 빼 준다(비서 창의 줄과 순이익이 맞도록). */
  const garden = gardenCostOf(business, wages.month).seed;
  const bank = secretaryBank(business);
  return {bank, month: wages.month, revenue, cost, costOnly: Math.max(0, cost - management), management, managementDue,
    garden, salary, advertising, net: revenue - cost - salary - advertising - garden,
    tax, pay: wages.total, ad, all: tax + managementDue + wages.total + ad + bank.due};
}

/* 비서의 이번 달 정산과 같은 달력·영수증을 쓴다. 부족하면 다음 tick에서 재시도. */
function runSecretaryAutoPay(business) {
  if (!business?.secretaryAutoPay) return false;
  // 한 달력 달 안에도 여러 게임 월이 지난다.
  if (business.secretaryAutoMonth === taxMonthKey() &&
      !business.bank?.loan?.plans?.some(p => loanPrincipalDue(p, bankClock(business)))) return false;
  const bill = secretarySummary(business);
  if (bill.all && !settleSecretary(business, "all", bill.month, bill.all)) return false;
  business.secretaryAutoMonth = bill.month;
  return true;
}

function settleSecretary(business, kind, month, due) {
  const summary = secretarySummary(business);
  const dueKey = kind === "management" ? "managementDue" : kind;
  if (!["tax", "pay", "ad", "management", "all"].includes(kind) || month !== summary.month ||
      !due || due !== summary[dueKey] || !(business.cash >= due)) return 0;
  /* 관리비를 먼저 내고 세금을 냅다 — 세금 영수증은 이미 낸 관리비를 빼고 만들어진다. */
  if ((kind === "all" || kind === "management") && summary.managementDue && !settleManagementFee(business).ok) return 0;
  if ((kind === "all" || kind === "tax") && summary.tax && !settleMonthlyTax(business).ok) return 0;
  if ((kind === "all" || kind === "pay") && summary.pay) payMonthlyWages(business);
  if ((kind === "all" || kind === "ad") && summary.ad) {
    business.cash -= summary.ad;
    const modelName = business.influencer?.name ? " · " + business.influencer.name : "";
    recordAdvertisingFee(business, summary.ad, "모델 월 광고료" + modelName, "model");
    if (business.influencer) business.influencer.paidMonth = month;
    if (business.adDueLedger) delete business.adDueLedger[month];
  }
  if (kind === "all" && summary.bank.due) {
    applyBankPayment(business, summary.bank.due);
  }
  return due;
}

/* ── 비서 정산창 「내역확인」 — 세 줄의 속을 펼쳐 보는 자료 (현민 님 2026-12-14) ──
   "삼국지어플 비서눌렀을때 내야될 금액 옆에 완료 옆에 내역확인 버튼 만들어줄래?"
   · 계산은 전부 이 파일에서 하고, 사무실 화면(interior.js)은 돌려받은 목록만 그린다.
   · 세 함수 모두 저장본의 실제 숫자를 그대로 읽는다 — 비서 창의 합계와 어긋나지 않는다.
     (세금 = monthlyCostBreakdown/정산 영수증 · 월급 = wageLedger+salaryOf · 광고료 = adFeeLedger+미납)
   · 이미 냈든 아직 안 냈든 둘 다 보여 준다. 예전 저장본에 없는 기록은 없는 대로 표시한다. */
function taxDetailOf(business) {
  const month = taxMonthKey();
  const receipt = taxSettlementOf(business, month);
  const live = monthlyCostBreakdown(business);
  /* 관리비는 2026-12-14부터 제일 위 칸에서 따로 보여 준다 — 이 창에는 싣지 않는다. */
  const receiptRows = receipt ? receipt.rows.filter(row => row && row.key !== "management") : null;
  const droppedManagement = receipt
    ? receipt.rows.filter(row => row && row.key === "management").reduce((sum, row) => sum + Math.max(0, Math.round(Number(row.amount) || 0)), 0)
    : 0;
  const rows = receipt ? receiptRows : live.rows.filter(bill => bill.key !== "management");
  return {
    month,
    monthLabel: taxMonthLabel(month),
    settled: Boolean(receipt),
    at: receipt ? Number(receipt.at) || 0 : 0,
    rows: rows.map(row => ({key: String(row.key || ""), name: String(row.name || ""),
      amount: Math.max(0, Math.round(Number(row.amount) || 0)), note: String(row.note || "")})),
    total: Math.max(0, Math.round(Number(receipt ? receipt.total - droppedManagement : live.total - managementAmountOf(business)) || 0)),
    dueUtility: live.dueUtility,
    dueTax: live.dueTax,
    management: managementAmountOf(business),
    managementSettled: Boolean(managementSettlementOf(business, month)),
    cashBefore: receipt ? Number(receipt.cashBefore) || 0 : null,
    cashAfter: receipt ? Number(receipt.cashAfter) || 0 : null,
  };
}

/* 관리비 칸의 내역 — 기본료 + 층수 할증과 납부 상태. */
function managementDetailOf(business) {
  const month = taxMonthKey();
  const record = managementSettlementOf(business, month);
  const parts = managementFeeRows(business);
  const costs = monthlyCostBreakdown(business);
  const rows = record && Array.isArray(record.rows) && record.rows.length ? record.rows : parts;
  return {
    month,
    monthLabel: taxMonthLabel(month),
    settled: Boolean(record),
    at: record ? Number(record.at) || 0 : 0,
    viaTax: Boolean(record && record.fromTaxReceipt),
    rows: rows.map(row => ({key: String(row.key || ""), name: String(row.name || ""),
      amount: Math.max(0, Math.round(Number(row.amount) || 0)), note: String(row.note || "")})),
    total: Math.max(0, Math.round(Number(record ? record.amount : managementAmountOf(business)) || 0)),
    due: costs.dueUtility,
    cashBefore: record ? Number(record.cashBefore) || 0 : null,
    cashAfter: record ? Number(record.cashAfter) || 0 : null,
  };
}

function wageDetailOf(business) {
  const month = taxMonthKey();
  const raw = business?.wageLedger?.[month];
  const paid = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const names = [...new Set([...(Array.isArray(business?.employees) ? business.employees : []),
    ...namedStaffList(business).map(person => person?.name).filter(Boolean)])];
  const rows = names.map(name => {
    const done = Object.hasOwn(paid, name);
    const isSecretary = business?.secretary?.name === name;
    const rankKey = isSecretary ? 3 : (RANK_ORDER[rankOf(business, name)] ?? 2);
    return {
      name,
      rank: isSecretary ? "비서"
        : [(RANK_POST_TITLES[rankOf(business, name)] || ""), rankUpLabel(rankUpGradeOf(business, name))]
          .filter(Boolean).join(" · "),
      amount: done ? Math.max(0, Math.round(Number(paid[name]) || 0)) : salaryOf(business, name),
      paid: done,
      rankKey,
    };
  });
  /* 지급한 뒤 퇴사한 사람도 함께 적는다 — 비서 창의 월급 합계와 어긋나지 않게. */
  for (const [name, value] of Object.entries(paid)) {
    if (names.includes(name)) continue;
    rows.push({name, rank: "퇴사", amount: Math.max(0, Math.round(Number(value) || 0)), paid: true, rankKey: 4});
  }
  rows.sort((a, b) => (a.rankKey - b.rankKey) || a.name.localeCompare(b.name, "ko"));
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const paidTotal = rows.filter(row => row.paid).reduce((sum, row) => sum + row.amount, 0);
  return {month, monthLabel: taxMonthLabel(month), rows, total, paidTotal,
    dueTotal: total - paidTotal, paidCount: rows.filter(row => row.paid).length};
}

function adDetailOf(business) {
  const month = taxMonthKey();
  const model = activeInfluencer(business);
  const modelDue = monthlyModelDue(business, month);
  const carried = Math.max(0, Math.round(Number(business?.adDueLedger?.[month]) || 0));
  const paidTotal = Math.max(0, Math.round(Number(business?.adFeeLedger?.[month]) || 0));
  const raw = Array.isArray(business?.adFeeItems?.[month]) ? business.adFeeItems[month] : [];
  const items = raw.filter(row => row && typeof row === "object")
    .map(row => ({label: String(row.label || "광고비"), kind: String(row.kind || "etc"),
      amount: Math.max(0, Math.round(Number(row.amount) || 0))}));
  /* 항목 기록이 생기기 전에 낸 돈은 합계에만 있다 — 차액을 한 줄로 남겨 합계를 맞춘다. */
  const etc = Math.max(0, paidTotal - items.reduce((sum, row) => sum + row.amount, 0));
  if (etc) items.push({label: "그 밖의 광고비", kind: "etc", amount: etc});
  return {
    month,
    monthLabel: taxMonthLabel(month),
    model: model ? {name: String(model.name || "광고 모델"), cost: Math.max(0, Math.round(Number(model.cost) || 0)),
      paid: model.paidMonth === month} : null,
    modelDue,
    carried,
    items,
    paidTotal,
    total: paidTotal + modelDue + carried,
  };
}

function moraleOf(business, name) {
  const record = payrollRecordOf(business, name);
  const value = Number(record?.bonus);
  return Number.isFinite(value) && value > 0 ? Math.min(PAYROLL_BONUS_MAX, value) : 0;
}

/* 매장 매출에 곱하는 사기 배율 — 점장·부점장의 사기를 더한다(둘 다 최대면 +40%). */
function staffMoraleBonus(business, store) {
  if (!business || !store) return 0;
  let bonus = 0;
  for (const name of [store.manager, viceManagerOf(store)]) {
    if (name) bonus += moraleOf(business, name);
  }
  return Math.min(PAYROLL_BONUS_MAX * 2, bonus);
}

/* 저장본 다듬기 — 월급 기록은 지금 고용한 사람 것만 남기고, 값의 범위를 맞춘다.
   두 번 불러도 결과가 같다. */
function normalizePayroll(business) {
  if (!business || typeof business !== "object") return business;
  const raw = business.payroll && typeof business.payroll === "object" && !Array.isArray(business.payroll)
    ? business.payroll : {};
  const known = new Set(Array.isArray(business.employees) ? business.employees : []);
  for (const person of namedStaffList(business)) {
    if (person?.name) known.add(person.name);
  }
  const clean = {};
  for (const [name, record] of Object.entries(raw)) {
    if (!known.has(name) || !record || typeof record !== "object") continue;
    const salary = Math.max(0, Math.round(Number(record.salary) || 0));
    const bonus = Math.max(0, Math.min(PAYROLL_BONUS_MAX, Number(record.bonus) || 0));
    const raises = Math.max(0, Math.floor(Number(record.raises) || 0));
    clean[name] = {salary, bonus: Math.round(bonus * 1000) / 1000, raises};
  }
  business.payroll = clean;
  return business;
}

/* 월급인상 — 인상분과 비용을 먼저 계산만 한다(버튼 안내용). */
function salaryRaisePlan(business, name) {
  /* 인상은 항상 "등급 배율을 뺀 개인 월급"을 기준으로 계산한다(등급이 올라도 두 번 곱하지 않게).
     화면에 보이는 금액·비용은 지금 등급 배율까지 곱한 값과 같게 맞춘다. */
  const mul = rankUpSalaryMul(rankUpGradeOf(business, name));
  const fromRaw = salaryOfUnranked(business, name);
  const stepRaw = Math.max(PAYROLL_RAISE_UNIT,
    Math.ceil((fromRaw * PAYROLL_RAISE_STEP) / PAYROLL_RAISE_UNIT) * PAYROLL_RAISE_UNIT);
  const from = Math.round(fromRaw * mul);
  const to = Math.round((fromRaw + stepRaw) * mul);
  const cost = Math.round(stepRaw * mul);
  const before = moraleOf(business, name);
  const after = Math.min(PAYROLL_BONUS_MAX, Math.round((before + PAYROLL_BONUS_STEP) * 1000) / 1000);
  return {from, to, cost, rawTo: fromRaw + stepRaw, moraleBefore: before, moraleAfter: after,
    capped: after <= before, affordable: (Number(business?.cash) || 0) >= cost};
}

/* 월급인상 실행 — 인상분 한 달치를 현금에서 내고, 월급과 사기를 올린다.
   같은 사람의 인상 횟수(raises)를 함께 세어 둔다 — 승급 조건 ②의 숫자다. */
function raiseSalary(business, name) {
  if (!name) return {ok: false, reason: "unknown"};
  const plan = salaryRaisePlan(business, name);
  if (!plan.affordable) return {ok: false, reason: "cash", ...plan};
  business.cash -= plan.cost;
  if (!business.payroll || typeof business.payroll !== "object") business.payroll = {};
  const raises = rankUpRaisesOf(business, name) + 1;
  business.payroll[name] = {salary: plan.rawTo, bonus: plan.moraleAfter, raises};
  return {ok: true, ...plan, raises};
}

/* 퇴사 — 매장 배치·명단·월급 기록에서 함께 뺀다. 매장 알바 수와 인원 수를 맞춘다. */
function isStoryStaffDismissLocked(name) { return name === "서하"; }
function dismissStaff(business, name) {
  if (!business || !name) return {ok: false, released: []};
  if (isStoryStaffDismissLocked(name)) return {ok: false, reason: "storyLocked", released: []};
  const released = [];
  for (const [index, store] of (Array.isArray(business.floors) ? business.floors : []).entries()) {
    if (!store) continue;
    if (store.manager === name) { store.manager = ""; released.push((index + 1) + "층 점장 자리"); }
    if (viceManagerOf(store) === name) { store.viceManager = ""; released.push((index + 1) + "층 부점장 자리"); }
  }
  for (const store of (Array.isArray(business.lots) ? business.lots : [])) {
    if (!store || typeof store !== "object") continue;
    if (store.manager === name) { store.manager = ""; released.push("부지 점장 자리"); }
    if (viceManagerOf(store) === name) { store.viceManager = ""; released.push("부지 부점장 자리"); }
  }
  let found = false;
  const employees = Array.isArray(business.employees) ? business.employees : [];
  const employeeIndex = employees.indexOf(name);
  if (employeeIndex >= 0) { employees.splice(employeeIndex, 1); found = true; }
  const staff = namedStaffList(business);
  const staffIndex = staff.findIndex(person => person?.name === name);
  if (staffIndex >= 0) {
    const person = staff[staffIndex];
    const floor = Number(person.floor) || 0;
    const lotIndex = lotOfPerson(person);
    const store = floor ? business.floors[floor - 1] : null;
    if (store) store.staffAssigned = Math.max(0, storeStaffOf(store) - 1);
    if (lotIndex >= 0) {
      const lot = business.lots[lotIndex];
      if (lot) lot.staffAssigned = Math.max(0, storeStaffOf(lot) - 1);
      released.push((LOT_NAMES[lotIndex] || "부지") + " 직원 자리");
    }
    if (floor) released.push(floor + "층 직원 자리");
    staff.splice(staffIndex, 1);
    business.staffCount = Math.max(0, staffTotalOf(business) - 1);
    found = true;
  }
  if (business.secretary && business.secretary.name === name) { business.secretary = null; found = true; }
  if (business.payroll && typeof business.payroll === "object") delete business.payroll[name];
  if (business.rankGrades && typeof business.rankGrades === "object") delete business.rankGrades[name];
  if (business.rankPromoted && typeof business.rankPromoted === "object") delete business.rankPromoted[name];
  return {ok: found, released};
}

/* ── 시장 식자재 11종 — 가격·이름의 기준 (원래 식자재 구입 패널 안에 있던 것을
   2026-12-15 승급 재료 계산도 같은 표를 쓰도록 바깥으로 옮겼다. 값은 그대로) ──── */
const INGREDIENTS = [
  {key: "veg", name: "채소·과일", unit: 3000, note: "신선 야채·과일 상자"},
  {key: "meat", name: "정육·수산", unit: 6000, note: "고기·생선 냉장 박스"},
  {key: "dairy", name: "유제품·소스", unit: 4000, note: "우유·치즈·소스류"},
  {key: "drink", name: "음료·포장재", unit: 2000, note: "음료·컵·포장 용기"},
  /* 2026-12-13 현민 님 — 시장 바닥 외곽 노점에서 파는 것들도 같은 장부에 담는다.
     가격은 노점답게 낮게, 사 오면 같은 식자재 재고로 쌓인다(pantry). */
  {key: "hotbar", name: "어묵·붕어빵", unit: 1200, note: "어묵 꼬치·붕어빵"},
  {key: "yeot", name: "엿·강정", unit: 2000, note: "늘인 엿·강정"},
  {key: "tteok", name: "떡·만두", unit: 4500, note: "떡·찐만두"},
  {key: "dryfish", name: "건어물·갈치", unit: 5500, note: "마른 갈치·오징어"},
  {key: "goods", name: "그릇·생활용품", unit: 3500, note: "그릇·수건·잡화"},
  {key: "matveg", name: "바닥 야채", unit: 1500, note: "돗자리에서 고른 야채"},
  {key: "potato", name: "고구마·감자", unit: 1800, note: "고구마·감자 한 봉지"},
];

/* ═══════════════════════════════════════════════════════════════════════════
   캐릭터 승급 · 직급 5단계 — 2026-12-15 현민 님
   "일정 기간 월급 인상을 하면 승급 버튼이 생기고, 승급 버튼 누르면 그 필요 재료를,
    식자재에서 사서 식자재랑 내가 필요한 재화 모아서 승급을 하게. 일정 레벨, 일정 월급
    인상, 그리고 일정 재화. 이런 식으로." · "캐릭터마다 좀 틀리긴 해야 할 것 같아.
    시장에서 판매되는 물건 중에." · "승급될 때마다 캐릭터를 좀 바꿀 거거든."
   → 같은 날 오전: "승급 단계를 5단계로 맞춰줘" · "알바 등급부터 사원, 대리, 과장"
     · "사장으로 나눠줘" · "점장은 대리부터 시작해" — 아래 두 축으로 정리했다.

   ★ 두 축을 섞지 말 것 ★
   · 등급(grade) = 알바(1) → 사원(2) → 대리(3) → 과장(4) → 사장(5). 사장이 맥시멈.
     business.rankGrades[이름] 에 1~5로 남고, 저장본에 값이 없으면 기본값을 쓴다
     (점장 자리 = 대리 · 장수·일반 직원 = 사원 · 아르바이트생 = 알바).
   · 직책(post) = 점장 · 부점장 · 매장 직원. 배치 구조 그대로다(점장 = store.manager,
     부점장 = store.viceManager, 나머지 = 매장 근무·대기). **점장 자리는 대리 등급부터**이고,
     자리에 앉히면 그 자리에서 최소 등급을 맞춰 준다(등급은 내려가지 않는다).
     점장이 더 올라가면 대리 → 과장 → 사장으로 이어진다.
   · [승급] 버튼은 세 조건을 **모두** 채워야 나타난다 — ① 레벨 ② 월급인상 누적 횟수
     ③ 현금 + 시장 식자재 재료(품목·수량). 모자란 것은 상태창에 하나씩 적어 준다.
   · 승급하면 재료·현금을 실제로 차감하고 등급이 +1. 등급이 오르면 급여(salaryMul)와
     자리 구간 능력치(statAdd)가 함께 오르고, 명단·상태창·매장 안 모습의 등급 표시도 바뀐다.
   · 월급인상 누적 횟수는 business.payroll[이름].raises 에 쌓인다(기존 저장본은 0회부터).
   · 예전 저장본 호칭 마이그레이션은 RANK_TITLE_LEGACY 한 표가 정한다
     ('직원' → 사원, '점장' → 직책 점장 + 등급 대리).

   ★★★ 숫자를 바꿀 곳은 이 표(RANK_UP) 하나뿐이다 ★★★
     · titles       등급 1~5의 이름(RANK_TITLES 한 줄) — 화면·저장본·마이그레이션이 모두 이걸 읽는다
     · postMin      직책별 최소 등급(점장은 대리부터) · legacy 예전 이름 → 등급 숫자
     · steps        등급별 기본 요구치(레벨·월급인상 횟수·현금·재료 종류·수량) — 직원 기준
     · rankScale    직책 배율(점장·부점장은 더 많이, 알바는 덜)
     · jitter       사람마다 흔들리는 폭(이름 시드라 같은 사람은 늘 같은 값)
     · salaryMul    등급별 급여 배율 · statAdd 등급별 능력치 +점
     · tastes       성격(직업·소개글 낱말)별 재료 묶음 · tasteDefault 어디에도 안 걸릴 때
     · overrides    한 사람·한 등급만 콕 집어 요구치를 바꾸고 싶을 때
     · itemOverride 한 사람의 재료 품목만 지정하고 싶을 때
   ═══════════════════════════════════════════════════════════════════════════ */
/* ── 직급 5단계의 이름 (2026-12-15 현민 님) ──────────────────────────────
   "알바는 알바로 시작하는 거고. 사원은 사원, 그리고 대리. 점장은 대리부터 시작해.
    그래서 올라가는 게 과장, 사장." → 알바 · 사원 · 대리 · 과장 · 사장
   · 이 한 줄만 고치면 화면·재료 요구치·마이그레이션·계급장 색이 함께 따라간다.
     (등급 번호 1~5는 저장본(business.rankGrades)에 그대로 남으므로 번호는 건드리지 않는다) */
const RANK_TITLES = ["알바", "사원", "대리", "과장", "사장"];
/* 직책별 최소 등급 — 점장·부점장 자리에 앉으면 이 칸부터 시작한다(등급은 내려가지 않는다).
   2026-12-15 현민 님: "점장은 대리부터 시작해" → 점장 3(대리). 부점장은 예전 그대로 제한 없음. */
const RANK_POST_MIN_GRADE = {manager: 3, vice: 0};
/* 예전 저장본·예전 문구의 직급 이름 → 등급 숫자. 마이그레이션은 이 표 하나만 본다.
   '직원'은 '사원'(2)으로, '점장'은 직책 점장 + 등급 '대리'(3)로 옮긴다. */
const RANK_TITLE_LEGACY = {"알바": 1, "아르바이트생": 1, "사원": 2, "직원": 2,
  "대리": 3, "부점장": 3, "과장": 4, "점장": 3, "사장": 5};

const RANK_UP = {
  max: RANK_TITLES.length,
  /* 등급이 오르면 급여·능력치가 오른다 — 급여는 기본 월급에 곱하고, 능력치는 네 항목에 더한다.
     급여는 ×1.15씩 이어 붙인다(1 → 1.15 → 1.32 → 1.52 → 1.75), 능력치는 +4 · +5 · +6 · +7. */
  salaryMul: {1: 1, 2: 1.15, 3: 1.32, 4: 1.52, 5: 1.75},
  statAdd: {1: 0, 2: 4, 3: 9, 4: 15, 5: 22},
  /* 등급 목표별 기본 요구치 — 직원(장수 직원) 기준 값이다.
     1→2 Lv.5 · 2회 · 150만 / 2→3 Lv.10 · 4회 · 350만 /
     3→4 Lv.14 · 6회 · 700만 / 4→5 Lv.17 · 8회 · 1,200만 */
  steps: {
    2: {level: 5, raises: 2, cash: 1_500_000, kinds: 2, qty: 4},
    3: {level: 10, raises: 4, cash: 3_500_000, kinds: 3, qty: 6},
    4: {level: 14, raises: 6, cash: 7_000_000, kinds: 3, qty: 8},
    5: {level: 17, raises: 8, cash: 12_000_000, kinds: 3, qty: 10},
  },
  /* 직급 배율 — 점장 자리는 요구치가 가장 높고 알바는 가장 낮다. */
  rankScale: {manager: 1.6, vice: 1.3, staff: 1, part: 0.7},
  /* 사람마다 다른 폭 — 이름 시드로 흔들어 같은 사람은 늘 같은 값이 나온다. */
  jitter: {level: 2, raises: 1, cash: 0.15, qty: 2},
  gradeLabel: Object.fromEntries(RANK_TITLES.map((title, index) => [index + 1, title])),
  /* 성격별 재료 — 그 사람의 직업·소개글에 이 낱말이 있으면 그 줄의 재료를 쓴다.
     (예: 주점·유흥 → 술안주(건어물·어묵·엿), 정육·헬스 → 고기·감자) */
  tastes: [
    {key: "sul", label: "술안주", words: ["주점", "호프", "유흥", "술", "안주", "분식", "칼국수", "노래방", "맥주", "고깃집"],
      items: ["dryfish", "hotbar", "yeot"]},
    {key: "gogi", label: "고기", words: ["정육", "축산", "수산", "고기", "헬스", "격투", "복싱", "권투", "태권", "무술", "도장", "경호", "사격", "양궁"],
      items: ["meat", "potato", "hotbar"]},
    {key: "cafe", label: "단것", words: ["카페", "커피", "빵", "디저트", "베이커리", "아이스크림", "꽃", "바리스타", "제과", "도넛", "떡"],
      items: ["tteok", "dairy", "yeot"]},
    {key: "fresh", label: "채소", words: ["채소", "과일", "마트", "편의점", "농", "텃밭", "시장", "진열", "야채", "청과"],
      items: ["veg", "matveg", "potato"]},
    {key: "care", label: "단정", words: ["뷰티", "피부", "미용", "네일", "필라테스", "수영", "명상", "힐링", "호텔", "리조트", "요트", "승마", "마리나", "의사", "한의", "화장품", "살롱", "스파"],
      items: ["dairy", "goods", "veg"]},
    {key: "heavy", label: "현장", words: ["물류", "창고", "운송", "하역", "이삿짐", "폐차", "중장비", "건설", "토목", "철거", "포장", "소방", "방범", "배달", "대리", "PC방", "스터디", "영화관", "문구", "서점", "도서관", "학습지", "펫샵",
      "정비", "수리", "가전", "보안", "인력", "경비", "용역", "폐기물", "캠핑", "선박", "인테리어", "유통", "무역", "신발", "철물", "패스트푸드"],
      items: ["goods", "drink", "potato"]},
    {key: "office", label: "사무", words: ["사무", "컨설", "회계", "세무", "변호", "평가", "분석", "투자", "경영", "광고", "마케팅", "출판", "신문", "기자", "교육", "기획", "영업", "스타트업", "대학생", "공대", "작가", "강사",
      "부동산", "건물주", "경매", "중개", "임대", "방송", "미디어", "창작", "웹툰", "타로", "논설", "브이로그", "가수", "배우", "스턴트", "크루", "발명", "역사"],
      items: ["goods", "drink", "dairy"]},
  ],
  tasteDefault: ["veg", "drink", "goods", "potato"],
  /* 한 사람만 콕 집어 바꾸는 표 — 비워 두면 아래 규칙대로 자동 계산한다.
     예) overrides: {"관우": {2: {level: 8, raises: 2, cash: 2_000_000, items: [["dryfish", 6]]}}} */
  overrides: {},
  itemOverride: {},
};

/* ── 이름→등급 예외 두 가지 (2026-12-16 현민 님) ──────────────────────────
   ① 장각 — "사장까지 올려 줘. 처음부터."
      (앞서 "장각은 지금 진급이 사장까지 돼 있게"하고 하셨고, 사다리 끝이 이미 사장이라는 설명 뒤에 확정)
      → 처음부터 사장(5등급). 5등급은 맥시멈이라 더 승급되지 않고, 급여 ×1.75 · 능력치 +22가 붙는다.
   ② 남화노선 — "나만호선만 유일하게. 진급을 회장 등급으로 올려 줘."
      · "나만 노선 1개만 있는 등급이야, 그게." (음성 인식 '나만호선' = 남화노선)
      → 남화노선 한 사람만 있는 회장(6등급). RANK_TITLES 는 알바~사장 5단계 그대로 두고,
        이 표에 등재된 이름만 6등급(회장)을 쓴다.
      · 회장은 남화노선 전용이다 — 다른 캐릭터의 승급 사다리에는 회장 칸 자체가 없다.
        뽑기·채용·도감 어느 경로로도 다른 이름이 6등급에 닿지 못하고, 저장본에 다른 이름으로
        6이 섞여 들어와도 5(사장)로 내려 읽는다.
   · 이 두 표(이름 키)만 예외다. 장보·장량을 포함한 다른 캐릭터는 RANK_UP 기본값 그대로다.
   · 저장본에 낮은 등급이 적혀 있으면 불러올 때 올리기만 한다 — 내리지는 않는다. */
const RANK_UP_START_GRADE = {"장각": 5};
const RANK_SPECIAL = {
  "남화노선": {grade: 6, title: "회장", salaryMul: 2.00, statAdd: 28},
};
/* 등급 번호(6) → 그 이름 전용 표 한 줄. 번호는 RANK_TITLES 밖이라 화면·마이그레이션만 이 표를 본다. */
const RANK_SPECIAL_BY_GRADE = Object.fromEntries(Object.values(RANK_SPECIAL).map(entry => [entry.grade, entry]));
/* 계급장 클래스(is-rankN)·저장본 범위가 쓰는 천장 — 회장(6)까지. 다른 사람의 천장은 rankUpMaxGrade가 따로 본다. */
const RANK_CLASS_MAX = Math.max(RANK_UP.max, ...Object.values(RANK_SPECIAL).map(entry => entry.grade));
function rankUpSpecial(name) {
  return name && Object.prototype.hasOwnProperty.call(RANK_SPECIAL, name) ? RANK_SPECIAL[name] : null;
}
function rankUpMaxGrade(name) {
  const special = rankUpSpecial(name);
  return special ? special.grade : RANK_UP.max;
}
function rankUpStartGrade(name) {
  const starts = Math.max(0, Math.floor(Number(RANK_UP_START_GRADE[name]) || 0));
  const special = rankUpSpecial(name);
  const value = Math.max(starts, special ? special.grade : 0);
  return Math.max(0, Math.min(rankUpMaxGrade(name), value));
}
function rankUpStatAdd(grade) {
  const value = Math.floor(Number(grade) || 1);
  const special = RANK_SPECIAL_BY_GRADE[value];
  if (special) return Number(special.statAdd) || 0;
  return Number(RANK_UP.statAdd[value]) || 0;
}

/* ── 승급 요구치에 쓰는 값 읽기 ─────────────────────────────────────── */
/* 아르바이트생 명단에 있는 이름인지 — 등급 기본값(알바 1 · 사원 2)을 가르는 데 쓴다.
   서하(2026-12-18): 스토리로 첫 알바 합류하는 인물이라 알바(1)부터 — 점장 자리에 앉으면 그 자리 하한(대리)이 따로 본다. */
function rankUpIsPartTimer(name) {
  if (!name) return false;
  if (name === "서하") return true;
  const pool = (typeof PART_TIME_CHARACTERS !== "undefined" && Array.isArray(PART_TIME_CHARACTERS))
    ? PART_TIME_CHARACTERS
    : (Array.isArray(window.PART_TIME_CHARACTERS) ? window.PART_TIME_CHARACTERS : []);
  return pool.some(person => person && person.name === name);
}

/* 저장본에 등급이 없을 때의 기본값 — 예전 화면의 직급 이름을 그대로 등급으로 옮긴다.
   · 장수 채용(employees) → 사원(2)   · 이름 있는 일반 직원 → 사원(2)   · 아르바이트생 → 알바(1)
   (자리와 상관없는 순수 기본값 — 점장 자리 하한은 rankUpDefaultGrade가 따로 본다) */
function rankUpBaseGrade(business, name) {
  if (!name) return 1;
  const base = (Array.isArray(business?.employees) && business.employees.includes(name)) ? 2
    : (rankUpIsPartTimer(name) ? 1 : 2);
  /* 장각처럼 시작 등급을 정해 둔 사람은 새로 채용해도 그 등급부터(2026-12-16). */
  return Math.max(base, rankUpStartGrade(name));
}

/* 그 사람의 등급 기본값 — 점장 자리에 있으면 대리(3)부터, 나머지는 직원 기본값.
   (예전 화면의 '점장'은 직책 점장 + 등급 대리로, '직원'은 사원으로 옮긴다) */
function rankUpDefaultGrade(business, name) {
  if (!name) return 1;
  if (rankOf(business, name) === "manager") {
    return Math.max(1, Number(RANK_POST_MIN_GRADE.manager) || 1, rankUpStartGrade(name));
  }
  return rankUpBaseGrade(business, name);
}

function rankUpGradeOf(business, name) {
  const table = business && business.rankGrades && typeof business.rankGrades === "object" ? business.rankGrades : null;
  const saved = table ? Math.floor(Number(table[name])) : NaN;
  const grade = Number.isFinite(saved) && saved >= 1 ? saved : rankUpDefaultGrade(business, name);
  /* 시작 등급(장각 5 · 남화노선 6) 아래로는 내려가지 않는다. 천장은 사람마다 다르다 —
     회장(6)은 남화노선 전용이라, 다른 이름에 저장된 6은 5(사장)로 내려 읽는다(2026-12-16). */
  return Math.max(1, rankUpStartGrade(name), Math.min(rankUpMaxGrade(name), grade));
}

function rankUpLabel(grade) {
  const value = Math.floor(Number(grade) || 1);
  const special = RANK_SPECIAL_BY_GRADE[value];
  if (special) return special.title;          /* 6 = 회장 (남화노선 전용) */
  const clamped = Math.max(1, Math.min(RANK_UP.max, value));
  return RANK_TITLES[clamped - 1] || (clamped + "급");
}

/* 직책(점장·부점장) 이름 — 등급(알바~사장)과 별개 축이다. 직책이 없으면 빈 문자열. */
function rankUpPostLabel(business, name) {
  return RANK_POST_TITLES[rankOf(business, name)] || "";
}

/* 받침에 따라 조사를 고른다 — "대리가 되면" · "과장이 되면" · "알바로" · "사원으로".
   (등급 이름을 문장에 넣을 때 '대리이 되면' 같은 어색한 말이 나오지 않게) */
function rankUpParticle(word, withBatchim, withoutBatchim) {
  const text = String(word || "");
  const code = text.charCodeAt(text.length - 1);
  if (!(code >= 0xac00 && code <= 0xd7a3)) return withoutBatchim;
  return (code - 0xac00) % 28 ? withBatchim : withoutBatchim;
}

/* 점장·부점장 자리에 앉힐 때 그 자리의 최소 등급까지 올린다 — 등급은 내려가지 않는다.
   (2026-12-15 현민 님 "점장은 대리부터 시작해" → 사원을 점장에 앉히면 대리가 된다)
   · 기본값으로 이미 대리 이상이어도(장수·점장 자리) 저장본에 남긴다 — 나중에 자리에서
     내려가도 등급이 사원으로 떨어지지 않게. */
function rankUpEnsurePostGrade(business, name, post) {
  const need = Math.max(0, Math.floor(Number(RANK_POST_MIN_GRADE[post]) || 0));
  if (!business || !name || !need) return {changed: false, grade: rankUpGradeOf(business, name)};
  const table = business.rankGrades && typeof business.rankGrades === "object" ? business.rankGrades : null;
  const stored = table ? Math.floor(Number(table[name])) : NaN;
  /* 자리에 앉히기 전의 등급 — 장수·일반 직원은 사원, 아르바이트생은 알바에서 시작한다.
     (자리를 먼저 적고 나서 부르므로, 자리 기본값이 아니라 사람 기본값을 본다) */
  const start = rankUpStartGrade(name);
  const before = Number.isFinite(stored) && stored >= 1 ? Math.max(stored, start) : Math.max(rankUpBaseGrade(business, name), start);
  const target = Math.max(before, need);
  if (Number.isFinite(stored) && stored >= target) return {changed: false, grade: stored};
  if (!business.rankGrades || typeof business.rankGrades !== "object") business.rankGrades = {};
  business.rankGrades[name] = target;
  return {changed: before < need, from: before, grade: target};
}

function rankUpSalaryMul(grade) {
  const value = Math.floor(Number(grade) || 1);
  const special = RANK_SPECIAL_BY_GRADE[value];
  if (special) return Number(special.salaryMul) || 1;   /* 회장 ×2.00 */
  return Number(RANK_UP.salaryMul[value]) || 1;
}

/* 월급인상 누적 횟수 — 예전 저장본에는 없으므로 0회부터 센다. */
function rankUpRaisesOf(business, name) {
  const count = Math.floor(Number(payrollRecordOf(business, name)?.raises) || 0);
  return Math.max(0, count);
}

/* 요구치 배율을 정하는 직급 — 점장·부점장은 자리 그대로, 나머지는 장수 직원/일반 알바를 가른다. */
function rankUpRankKey(business, name) {
  const rank = rankOf(business, name);
  if (rank === "manager" || rank === "vice") return rank;
  return Array.isArray(business?.employees) && business.employees.includes(name) ? "staff" : "part";
}

function rankUpSeed(name, key) {
  return statTalentSeed(name, "rankup-" + key);
}

/* 그 사람의 성격 재료 묶음 — 직업·소개글의 낱말로 고르고, 없으면 기본 묶음. */
function rankUpTasteOf(name) {
  const override = RANK_UP.itemOverride[name];
  if (Array.isArray(override) && override.length) return {key: "override", label: "지정", items: override.slice()};
  const text = rankUpFlavorText(name);
  if (text) {
    for (const taste of RANK_UP.tastes) {
      if (taste.words.some(word => text.includes(word))) return taste;
    }
  }
  return {key: "default", label: "기본", items: RANK_UP.tasteDefault.slice()};
}

/* 그 사람의 직업·소개글 — 장수는 도감, 일반인·알바는 각자 목록에서 읽는다. */
function rankUpFlavorText(name) {
  const general = (typeof CHARACTERS !== "undefined" ? CHARACTERS : []).find(person => person?.name === name);
  if (general) return [general.role, general.bio, general.pitch].filter(Boolean).join(" ");
  for (const list of [typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : null,
    typeof PART_TIME_CHARACTERS !== "undefined" ? PART_TIME_CHARACTERS : null]) {
    if (!Array.isArray(list)) continue;
    const hit = list.find(person => person?.name === name);
    if (hit) return [hit.job, hit.subCategory, hit.bio].filter(Boolean).join(" ");
  }
  return "";
}

/* 등급 목표의 재료 품목 — 성격 묶음에서 이름 시드로 K종을 뽑고, 수량은 배율만큼 더한다. */
function rankUpItemRows(name, grade, kinds, qty, scale) {
  const pool = rankUpTasteOf(name).items.filter(key => INGREDIENTS.some(item => item.key === key));
  const fallback = INGREDIENTS.map(item => item.key);
  const source = pool.length ? pool : fallback;
  const order = source.slice().sort((a, b) =>
    rankUpSeed(name, "item-" + grade + "-" + a) - rankUpSeed(name, "item-" + grade + "-" + b));
  const picks = order.slice(0, Math.max(1, Math.min(kinds, order.length)));
  const sizeScale = scale >= 1.4 ? 1.25 : (scale <= 0.8 ? 0.85 : 1);
  return picks.map(key => {
    const item = INGREDIENTS.find(entry => entry.key === key);
    const jitter = Math.round(rankUpSeed(name, "qty-" + grade + "-" + key) * RANK_UP.jitter.qty);
    return {key, name: item.name, unit: item.unit,
      qty: Math.max(1, Math.round(qty * sizeScale) + jitter)};
  });
}

/* 목표 등급의 요구치 한 벌 — 레벨·월급인상 횟수·현금·재료(품목·수량). */
function rankUpRequirements(business, name, grade) {
  const step = RANK_UP.steps[grade];
  if (!step) return null;
  const override = RANK_UP.overrides?.[name]?.[grade] || null;
  const scale = Number(RANK_UP.rankScale[rankUpRankKey(business, name)]) || 1;
  if (override) {
    const items = Array.isArray(override.items) ? override.items.map(([key, qty]) => {
      const item = INGREDIENTS.find(entry => entry.key === key);
      return item ? {key, name: item.name, unit: item.unit, qty: Math.max(1, Math.round(Number(qty) || 1))} : null;
    }).filter(Boolean) : [];
    return {
      grade,
      level: Math.max(1, Math.round(Number(override.level) || step.level)),
      raises: Math.max(0, Math.round(Number(override.raises) || 0)),
      cash: Math.max(0, Math.round(Number(override.cash) || 0)),
      items,
      scale,
    };
  }
  const levelJitter = Math.round(rankUpSeed(name, "level-" + grade) * RANK_UP.jitter.level);
  const raiseJitter = Math.round(rankUpSeed(name, "raise-" + grade) * RANK_UP.jitter.raises);
  const cashJitter = (rankUpSeed(name, "cash-" + grade) * 2 - 1) * RANK_UP.jitter.cash;
  /* 레벨은 직급 배율을 곱하지 않는다 — 곱하면 점장은 Lv.16까지 올려야 해서 너무 멀어진다.
     직급 차이는 현금·재료 수량(rankScale)으로만 둔다. */
  return {
    grade,
    level: Math.max(2, Math.min(STAFF_LEVEL.max, step.level + levelJitter)),
    raises: Math.max(1, step.raises + raiseJitter),
    cash: Math.max(0, Math.round((step.cash * scale * (1 + cashJitter)) / 10_000) * 10_000),
    items: rankUpItemRows(name, grade, step.kinds, step.qty, scale),
    scale,
  };
}

/* 한 사람의 승급 계획 — 지금 등급, 다음 등급, 요구치와 지금 가진 것, 모자란 것. */
function rankUpPlan(business, name) {
  if (!business || !name) return null;
  const grade = rankUpGradeOf(business, name);
  const max = rankUpMaxGrade(name);
  const maxed = grade >= max;
  const next = maxed ? 0 : grade + 1;
  const req = maxed ? null : rankUpRequirements(business, name, next);
  const pantry = pantryOf(business);
  const level = staffLevelOf(business, name);
  const raises = rankUpRaisesOf(business, name);
  const cash = Math.max(0, Number(business.cash) || 0);
  const items = req ? req.items.map(row => ({...row, have: Math.max(0, Math.floor(Number(pantry[row.key]) || 0))})) : [];
  const itemsOk = items.every(row => row.have >= row.qty);
  const levelOk = Boolean(req && level >= req.level);
  const raisesOk = Boolean(req && raises >= req.raises);
  const cashOk = Boolean(req && cash >= req.cash);
  const ready = Boolean(req && levelOk && raisesOk && cashOk && itemsOk);
  const salaryNow = salaryOf(business, name);
  const salaryNext = req ? Math.round(salaryOfUnranked(business, name) * rankUpSalaryMul(next)) : salaryNow;
  const post = rankUpPostLabel(business, name);
  const postMin = Math.max(0, Math.floor(Number(RANK_POST_MIN_GRADE[rankOf(business, name)]) || 0));
  return {
    name, grade, next, maxed, max: max, req, items,
    gradeTitle: rankUpLabel(grade), nextTitle: maxed ? rankUpLabel(grade) : rankUpLabel(next),
    post, postMin,
    level, raises, cash, salaryNow, salaryNext,
    salaryMul: rankUpSalaryMul(grade), nextSalaryMul: rankUpSalaryMul(next || grade),
    statAdd: rankUpStatAdd(grade), nextStatAdd: rankUpStatAdd(next || grade),
    levelOk, raisesOk, cashOk, itemsOk, ready, taste: rankUpTasteOf(name),
  };
}

/* 승급 실행 — 재료와 현금을 실제로 빼고 등급을 한 단계 올린다. */
function rankUpPromote(business, name) {
  const plan = rankUpPlan(business, name);
  if (!plan) return {ok: false, reason: "unknown"};
  if (plan.maxed) return {ok: false, reason: "max", plan};
  if (!plan.ready) return {ok: false, reason: "need", plan};
  if(!window.SGBEnergy.payAction(business,["staff","owner-profile","staff-status"])) return {ok:false,reason:"energy",plan};
  const pantry = pantryOf(business);
  business.cash -= plan.req.cash;
  for (const row of plan.req.items) {
    pantry[row.key] = Math.max(0, (Number(pantry[row.key]) || 0) - row.qty);
  }
  if (!business.rankGrades || typeof business.rankGrades !== "object") business.rankGrades = {};
  business.rankGrades[name] = plan.next;
  /* 2026-12-20 — 실제 승급 기록. rankGrades 는 점장 자리 최소 등급(배치 → 대리 3)과 섞여 있어,
     스토리 「첫 승급」·「대리 승급」·「사장 등급」(quest-story.js rankUp cond)은 [진급하기]로
     실제 오른 이 기록(business.rankPromoted[이름] = 최고 등급)만 본다. */
  if (!business.rankPromoted || typeof business.rankPromoted !== "object" || Array.isArray(business.rankPromoted)) {
    business.rankPromoted = {};
  }
  const promotedBefore = Math.floor(Number(business.rankPromoted[name]) || 0);
  business.rankPromoted[name] = Math.max(promotedBefore, plan.next);
  return {ok: true, plan, from: plan.grade, to: plan.next, cash: plan.req.cash,
    items: plan.req.items, salaryBefore: plan.salaryNow, salaryAfter: plan.salaryNext};
}

/* 등급 표시용 클래스·문구 — 명단·상태창·매장 안 캐릭터가 같은 이름을 쓴다.
   is-rank1(알바) ~ is-rank5(사장) + is-rank6(회장, 남화노선 전용) — 색은 rankup.css가 등급마다 정한다. */
function rankUpClass(grade) {
  const value = Math.floor(Number(grade) || 1);
  const clamped = Math.max(1, Math.min(RANK_CLASS_MAX, value));
  return "is-rank" + clamped;
}

/* 상태창·명단에 적는 한 줄 — 무엇이 모자란지. 다 채웠으면 빈 배열. */
function rankUpMissingLines(plan) {
  if (!plan || plan.maxed) return [];
  const req = plan.req;
  const lines = [];
  if (!plan.levelOk) lines.push("Lv." + plan.level + " / Lv." + req.level + " 필요");
  if (!plan.raisesOk) lines.push("월급인상 " + plan.raises + " / " + req.raises + "회 필요");
  if (!plan.cashOk) lines.push("현금 " + formatWon(req.cash - plan.cash) + " 모자람");
  for (const row of plan.items) {
    if (row.have < row.qty) lines.push(row.name + " " + (row.qty - row.have) + "개 모자람");
  }
  return lines;
}

/* 매장·사무실 캐릭터에 등급 표시를 붙인다 — interior.js가 인물을 세울 때 부른다. */
function markRankLook(el, business, name) {
  if (!el || !name) return;
  const grade = rankUpGradeOf(business, name);
  el.setAttribute("data-sgb-grade", String(grade));
  el.setAttribute("data-sgb-grade-title", rankUpLabel(grade));
  for (let value = 1; value <= RANK_CLASS_MAX; value += 1) {
    el.classList.toggle("is-rank" + value, value === grade);
  }
}

/* 저장본 다듬기 — 지금 고용한 사람 것만 남기고 1~5급 범위로 맞춘다. 두 번 불러도 같다.
   · 예전 저장본의 1~3급 값은 번호 그대로 1~5급 안에서 뜻이 이어진다(2 → 사원, 3 → 대리).
   · 점장 자리에 앉은 사람은 대리(3) 미만이면 대리로 올려 둔다 — 자리에서 내려가도 등급은 남는다.
   · 등급이 기본값과 같은 사람은 굳이 저장하지 않는다(장수·일반 직원 기본값 사원, 알바 기본값 알바).
   · rankPromoted(실제 승급 기록)도 고용 중인 사람 것만 남긴다 — 없던 저장본은 빈 객체(0으로 간주). */
function normalizeRankGrades(business) {
  if (!business || typeof business !== "object") return business;
  const raw = business.rankGrades && typeof business.rankGrades === "object" && !Array.isArray(business.rankGrades)
    ? business.rankGrades : {};
  const known = new Set(Array.isArray(business.employees) ? business.employees : []);
  for (const person of namedStaffList(business)) if (person?.name) known.add(person.name);
  const clean = {};
  for (const [name, value] of Object.entries(raw)) {
    if (!known.has(name)) continue;
    const grade = Math.max(1, Math.min(rankUpMaxGrade(name), Math.floor(Number(value) || 1)));
    if (grade > 1) clean[name] = grade;
  }
  for (const name of known) {
    if (!name) continue;
    /* 2026-12-16: 장각(5) · 남화노선(6)처럼 시작 등급을 정해 둔 사람은 불러올 때 그 등급 이상으로만 올린다(내리지 않는다).
       천장도 사람마다 다르다 — 회장(6)은 남화노선 전용이라 다른 이름은 5(사장)로 내려 읽는다. */
    const floor = Math.max(rankOf(business, name) === "manager" ? Math.max(1, Number(RANK_POST_MIN_GRADE.manager) || 1) : 1,
      rankUpStartGrade(name));
    const grade = Math.max(floor, Math.min(rankUpMaxGrade(name), Math.floor(Number(clean[name]) || 1)));
    if (grade > 1) clean[name] = grade;
  }
  business.rankGrades = clean;
  const rawPromoted = business.rankPromoted && typeof business.rankPromoted === "object" && !Array.isArray(business.rankPromoted)
    ? business.rankPromoted : {};
  const promoted = {};
  for (const [name, value] of Object.entries(rawPromoted)) {
    if (!known.has(name)) continue;
    const grade = Math.floor(Number(value) || 0);
    if (grade > 0) promoted[name] = Math.max(1, Math.min(rankUpMaxGrade(name), grade));
  }
  business.rankPromoted = promoted;
  return business;
}

/* 매장 이름 — "1층 · 편의점" / "왼쪽 부지 · 푸드트럭 가판대". */
function storeLabelOf(business, store) {
  if (!business || !store) return "";
  const floorIndex = (Array.isArray(business.floors) ? business.floors : []).indexOf(store);
  if (floorIndex >= 0) return (floorIndex + 1) + "층 " + (store.shop || "매장");
  const lotIndex = (Array.isArray(business.lots) ? business.lots : []).indexOf(store);
  if (lotIndex >= 0) return (LOT_NAMES[lotIndex] || "부지") + " " + (store.shop || "매장");
  return store.shop || "매장";
}

/* 직급 변경 — 점장·부점장 자리는 장수(점장 채용)만 맡는다(게임의 기존 규칙 그대로).
   · 점장  점장이 비어 있는 매장(지금 매장 우선)으로 옮겨 앉힌다
   · 부점장 점장이 있는 매장 중 부점장 자리가 빈 곳으로 옮긴다
   · 직원  두 자리에서 내려와 매장 알바로 서거나 대기한다
   직급이 오르면 월급은 그 직급 기본값까지 올려 준다(내려가도 줄이지는 않는다). */
function setStaffRank(business, name, rank) {
  if (!business || !name) return {ok: false, reason: "unknown"};
  const stores = staffableStoreList(business);
  const isCharacter = Array.isArray(business.employees) && business.employees.includes(name);
  if (!isCharacter) return {ok: false, reason: "character"};
  const current = rankOf(business, name);
  if (current === rank) return {ok: false, reason: "same"};
  const previous = stores.find(store => store.manager === name || viceManagerOf(store) === name) || null;
  const clearPosts = () => {
    for (const store of stores) {
      if (store.manager === name) store.manager = "";
      if (viceManagerOf(store) === name) store.viceManager = "";
    }
  };
  const label = RANK_LABELS[rank] || rank;
  /* 부지 상점은 점장 자리만 있다 — 부점장 자리 후보에서 뺀다. */
  const viceStores = stores.filter(store => !isLotWorkStore(business, store));
  let target = null;
  if (rank === "manager") {
    target = (previous && !previous.manager ? previous : null) || stores.find(store => !store.manager) || null;
    if (!target) return {ok: false, reason: "nopost"};
    clearPosts();
    target.manager = name;
    if (window.SGBOpenStory && typeof window.SGBOpenStory.wonsuPlaced === "function") {
      window.SGBOpenStory.wonsuPlaced(name, business);
    }
  } else if (rank === "vice") {
    target = viceStores.find(store => store.manager && store.manager !== name && !viceManagerOf(store)) || null;
    if (!target) return {ok: false, reason: "nopost"};
    clearPosts();
    target.viceManager = name;
  } else {
    clearPosts();
  }
  if (business.payroll && business.payroll[name]) {
    const record = business.payroll[name];
    business.payroll[name] = {
      salary: Math.max(Number(record.salary) || 0, salaryBase(rank, name)),
      bonus: Math.max(0, Math.min(PAYROLL_BONUS_MAX, Number(record.bonus) || 0)),
    };
  }
  /* 점장 자리는 대리 등급부터 — 자리에 올린 그 자리에서 최소 등급을 맞춰 둔다. */
  const gradeUp = rankUpEnsurePostGrade(business, name, rank);
  const where = target ? " · " + storeLabelOf(business, target) + (rank === "manager" ? " 점장" : " 부점장") : "";
  return {ok: true, message: name + " 님을 " + label + "으로 바꿨습니다" + where
    + (gradeUp.changed ? " · 등급은 " + rankUpLabel(gradeUp.grade) + "부터 시작합니다" : "")};
}

/* ── 업종 이름 정리 — 2026-12-14 현민 님 "업종 '사무실'을 '광고회사'로 변경" ──
   예전 저장본(sgb_beta_profile)의 층에는 shop:"사무실"이 그대로 남아 있으므로,
   점장·부점장·직원·인테리어 단계는 하나도 건드리지 않고 업종 이름만 「광고회사」로 옮긴다.
   그래서 예전에 사무실로 열어 둔 층도 새로 고치지 않고 그대로 광고회사로 이어진다.
   (건물주 본인의 사무실·사장실은 업종이 아니라 interior.js의 mode="office"라 여기 섞이지 않는다.)
   두 번 불러도 결과가 같다. */
const LEGACY_SHOP_NAMES = {"사무실": "광고회사"};
function normalizeShopNames(business) {
  if (!business || typeof business !== "object") return business;
  const stores = [];
  if (Array.isArray(business.floors)) stores.push(...business.floors);
  if (Array.isArray(business.lots)) stores.push(...business.lots);
  for (const store of stores) {
    if (!store || typeof store !== "object") continue;
    const renamed = LEGACY_SHOP_NAMES[store.shop];
    if (renamed) store.shop = renamed;
  }
  return business;
}

/* 저장본 다듬기 — 예전 generalStaff 배열의 길이를 staffCount로 합치고,
   매장마다 staffAssigned를 정수로 맞춘다. 두 번 불러도 숫자가 불지 않는다. */
/* 이전 버전에서 이미 영입한 인물의 배치·성장·장비·스토리 플래그를 보존한다.
   한 번만 실행: 이후 원소·공손찬은 별개 인물로 다시 추가할 수 있다. */
function migrateRenamedHelpers(business) {
  if (business.helperNamesVersion >= 1) return false;
  const names = new Map([["원소", "노식"], ["공손찬", "황보숭"]]);
  function visit(value) {
    if (typeof value === "string") {
      return names.get(value) ?? value.replace(
        /(원소(?=의 | 점장 | 채용 | 합류)|공손찬(?=의 | 점장 | 채용 | 합류))/g,
        name => names.get(name)
      );
    }
    if (value && typeof value === "object") {
      for (const key of Object.keys(value)) {
        const renamed = names.get(key);
        if (!renamed) value[key] = visit(value[key]);
        else {
          if (!Object.prototype.hasOwnProperty.call(value, renamed)) value[renamed] = visit(value[key]);
          delete value[key];
        }
      }
    }
    return value;
  }
  visit(business);
  business.helperNamesVersion = 1;
  return true;
}

function normalizeStaffModel(business) {
  if (!business || typeof business !== "object") return business;
  migrateRenamedHelpers(business);
  /* 다이아 잔액 — 없던 저장본(구세이브)은 0 으로 맞춘다. */
  business.diamonds = Math.max(0, Math.floor(Number(business.diamonds) || 0));
  if (window.SGBEnergy) window.SGBEnergy.state(business);
  if (business.influencer?.stage === true) {
    business.stageArtist = business.influencer;
    business.influencer = null;
  } else if (business.influencer?.untilCancelled === true) {
    // 기존 무기한 계약은 최초 불러오기부터 시작하며 섭외비를 다시 청구하지 않는다.
    business.influencer.expiresAt = modelContractEnd();
    delete business.influencer.untilCancelled;
  }
  normalizeShopNames(business);
  normalizeLots(business);
  const legacy = Array.isArray(business.generalStaff) ? business.generalStaff.length : 0;
  if (Array.isArray(business.generalStaff)) delete business.generalStaff;
  const current = staffTotalOf(business);
  business.staffCount = current + legacy;
  let assigned = 0;
  const stores = staffableStoreList(business);
  for (const store of stores) {
    store.staffAssigned = storeStaffOf(store);
    assigned += store.staffAssigned;
  }
  for (let index = stores.length - 1; index >= 0 && assigned > business.staffCount; index -= 1) {
    const store = stores[index];
    const cut = Math.min(store.staffAssigned, assigned - business.staffCount);
    store.staffAssigned -= cut;
    assigned -= cut;
  }
  sanitizePosts(business);
  normalizeFloorInteriors(business);
  /* 기존 저장 데이터가 업그레이드 전 한도를 넘겼으면 초과 직원은 대기로 이동. */
  for (const floor of business.floors || []) {
    if (floor) floor.staffAssigned = Math.min(storeStaffOf(floor), officeStaffLimit(floor));
  }
  normalizeFamousItems(business);
  normalizeSecretary(business);
  /* SD 액세서리 저장칸(business.staffAccessories) 다듬기 — 예전 저장본에는 없으므로 빈 객체로 만든다(2026-12-19).
     잠금 상태에서 소유하지 않은 액세서리는 여기서 지운다([구매] 없이는 착용 불가). */
  if (window.SGBAccessories) window.SGBAccessories.normalize(business);
  normalizeRivals(business);
  normalizePayroll(business);
  normalizeStaffLevels(business);
  normalizeRankGrades(business);
  normalizePlayer(business);
  normalizeTaxLedger(business);
  normalizeGardenCostLedger(business);
  for (const [index, store] of business.floors.entries()) {
    const allowed = storeIsOpen(store) ? storeStaffOf(store) : 0;
    staffOnFloor(business, index + 1).slice(allowed).forEach(person => { person.floor = 0; });
  }
  normalizeLotStaff(business);
  return business;
}

/* 비서 다듬기 — business.secretary = {name, kind:"general"|"normal", sprite}.
   사무실(interior.js)이 이 값을 읽어 무대에 세우므로, 예전 저장본에 필드가 없거나
   이름 문자열만 있어도 여기서 한 모양으로 맞춰 둔다. 없으면 null. 두 번 불러도 같다. */
function normalizeSecretary(business) {
  if (!business || typeof business !== "object") return business;
  const raw = business.secretary;
  if (!raw) { business.secretary = null; return business; }
  const name = (typeof raw === "string" ? raw : String(raw.name || "")).trim();
  if (!name) { business.secretary = null; return business; }
  const person = CHARACTERS.find(entry => entry.name === name);
  let kind = (typeof raw === "object" && raw.kind) || (person ? "general" : "normal");
  if (kind !== "general" && kind !== "normal") kind = person ? "general" : "normal";
  if (kind === "general" && !person) kind = "normal";
  let sprite = kind === "normal" ? String((typeof raw === "object" && raw.sprite) || "") : "";
  if (kind === "normal" && !sprite) {
    const peds = window.SGBPed && Array.isArray(window.SGBPed.characters) ? window.SGBPed.characters : [];
    const found = peds.find(entry => entry.name === name);
    if (found) sprite = found.sprite || "";
  }
  if (kind === "normal" && !sprite) {
    const staff = Array.isArray(business.namedStaff)
      ? business.namedStaff.find(entry => entry && entry.name === name) : null;
    if (staff && staff.sprite) sprite = staff.sprite;
  }
  /* 그림을 찾지 못한 일반인 비서는 무대에 세울 수 없으니 비운다. */
  business.secretary = kind === "normal" && !sprite ? null : {name, kind, sprite};
  return business;
}

/* 명물 장착 상태 다듬기 — 예전 저장본에는 famousItems가 없으므로 빈 객체로 만들고,
   모르는 장수·명물 이름은 버린다. 두 번 불러도 결과가 같다. */
function famousRecipe(item) {
  const crops = [["lettuce","상추"],["tomato","토마토"],["chili","고추"],["cucumber","오이"],["cabbage","배추"],["strawberry","딸기"]];
  const peers = FAMOUS_ITEMS.filter(other => other.grade === item.grade);
  const position = peers.indexOf(item);
  const [low, high] = ({일반:[50,80],희귀:[81,115],전설:[116,150]})[item.grade];
  const cost = 10000 * (low + Math.round(position * (high-low) / Math.max(1, peers.length-1)));
  const i = FAMOUS_ITEMS.indexOf(item);
  const a = i % crops.length;
  const b = (a + 1 + Math.floor(i / crops.length) % 5) % crops.length;
  const parts = [a,b].map((key,n) => ({
    key:crops[key][0], name:crops[key][1],
    qty:item.grade === "전설" ? 3 : item.grade === "희귀" && n === 1 ? 3 : 2
  }));
  return {cost, parts};
}

function craftFamousItem(business, item) {
  if (!FAMOUS_ITEMS.includes(item) || business.craftedFamous.includes(item.owner)) return false;
  const {cost, parts} = famousRecipe(item);
  const stock = business.gardenHarvest;
  const total = parts.reduce((sum,p) => sum+p.qty,0);
  if (!(business.cash >= cost) || !(business.pantry?.veg >= total)
    || parts.some(p => !(stock?.[p.key] >= p.qty))) return false;
  if(!window.SGBEnergy.payAction(business,"myeongmul"))return false;
  for (const p of parts) stock[p.key] -= p.qty;
  business.pantry.veg -= total;
  business.cash -= cost;
  business.craftedFamous.push(item.owner);
  return true;
}

/* 명물 상세 창의 「전용 장착 점장」 한 줄 — 그 장수가 어디에 앉아 있는지와 지금 장착 상태.
   (2026-12-14 현민 님 "내가 만든 명물 사진 누르면 … 아래에 전용 장착 점장 뜨게 해줘") */
function famousOwnerSpot(business, item) {
  if (!business || !item) return null;
  const name = item.owner;
  const person = (Array.isArray(CHARACTERS) ? CHARACTERS : []).find(entry => entry.name === name) || null;
  const postStore = staffableStoreList(business)
    .find(store => store.manager === name || viceManagerOf(store) === name) || null;
  const rival = rivalPostOf(business, name);
  const hired = Array.isArray(business.employees) && business.employees.includes(name);
  let post = "";
  if (postStore) post = storeLabelOf(business, postStore) + (postStore.manager === name ? " 점장" : " 부점장");
  else if (rival) post = rival.rival.name + " " + rival.post;
  else if (hired) post = "내 직원 · 매장 대기";
  else post = "아직 내 점장이 아님";
  return {
    name,
    faction: (person && person.faction) || item.faction || "",
    role: roleText(person && person.role),
    post,
    equipped: Boolean(business.famousItems && business.famousItems[name] === item.owner),
    hired,
  };
}

/* 명물 관리의 장착 목록과 실제 장착에서 같은 승급 조건을 사용한다. */
function famousStaffEligible(business, name) {
  return rankUpGradeOf(business, name) >= 2 &&
    namedStaffList(business).some(person => person?.name === name);
}

const FAMOUS_PROMOTION_NOTICE = "대리 이상 진급 하셔야 영물사용이 가능합니다.";

function canWearFamous(business, name) {
  return Boolean(business.employees?.includes(name)) || famousStaffEligible(business, name);
}

/* 한 사람에 한 명물. 대기 중인 장수, 승급한 직원과 알바도 선택할 수 있다. */
function setFamousOwnerEquip(business, item, on, name = item?.owner) {
  if (!business || !item || !name) return false;
  normalizeFamousItems(business);
  if (!business.craftedFamous.includes(item.owner)) return false;
  if (!on) {
    if (business.famousItems[name] !== item.owner) return false;
    if(!window.SGBEnergy.payAction(business,"myeongmul"))return false;
    delete business.famousItems[name];
    return true;
  }
  if (!canWearFamous(business, name)||business.famousItems[name]===item.owner) return false;
  if(!window.SGBEnergy.payAction(business,"myeongmul"))return false;
  for (const [who, whose] of Object.entries(business.famousItems)) {
    if (whose === item.owner) delete business.famousItems[who];
  }
  business.famousItems[name] = item.owner;
  return true;
}

function normalizeFamousItems(business) {
  if (!business || typeof business !== "object") return business;
  const saved = business.famousItems && typeof business.famousItems === "object" && !Array.isArray(business.famousItems)
    ? business.famousItems : {};
  const clean = {};
  for (const [owner, itemOwner] of Object.entries(saved)) {
    if (typeof owner === "string" && owner && famousItemOf(itemOwner)) clean[owner] = itemOwner;
  }
  business.famousItems = clean;
  const crafted = Array.isArray(business.craftedFamous) ? business.craftedFamous : [];
  business.craftedFamous = [...new Set([...crafted, ...Object.values(clean)].filter(owner => famousItemOf(owner)))];
  return business;
}

/* 패널 맨 위 요약 줄 — 내 직원 몇 명 · 점장 몇 곳 배치 · 대기 몇 명.
   내 직원 = 점장 후보(장수) + 알바(staffCount). 대기는 점장 후보 중 아직 배치되지 않은 사람.
   예) "내 직원 4명 · 점장 3/3곳 · 점장 대기 1명 · 알바 5명(배치 2 · 대기 3)" */
function staffSummary(business) {
  const storeCount = staffableStoreList(business).length;
  const managerCandidates = Array.isArray(business?.employees) ? business.employees.length : 0;
  const staff = staffTotals(business);
  const employeeCount = managerCandidates + staff.total;
  const managerCount = staffableStoreList(business).filter(store => store && store.manager).length;
  const viceCount = storeList(business).filter(store => viceManagerOf(store)).length;
  const waitingCount = Math.max(0, managerCandidates - managerCount - viceCount);
  const text = "내 직원 " + employeeCount + "명 · 점장 " + managerCount + "/" + storeCount + "곳"
    + (viceCount ? " · 부점장 " + viceCount + "곳" : "")
    + (managerCandidates || managerCount ? " · 점장 대기 " + Math.max(0, waitingCount) + "명" : "")
    + (staff.total ? " · 알바 " + staff.total + "명(배치 " + staff.assigned + " · 대기 " + staff.waiting + ")" : "");
  return {
    storeCount, employeeCount, managerCandidates, managerCount, viceCount, waitingCount,
    staffCount: staff.total, staffAssigned: staff.assigned, staffWaiting: staff.waiting,
    generalCount: staff.total, text,
  };
}

/* 메인 화면 상단 배지 — 건물주 프로필과 골드 바 사이에 직원·점장 수를 두 줄로 보여 준다.
   게임 시작·저장본 불러오기·채용·점장 배치·부지 건설·증축 등 renderMain이 불릴 때마다 갱신된다. */
function updateStaffBadge(business) {
  const badge = document.getElementById("hudStaff");
  const employeeLine = document.getElementById("hudStaffCount");
  const managerLine = document.getElementById("hudManagerCount");
  if (!badge || !employeeLine || !managerLine) return;
  const summary = staffSummary(business);
  employeeLine.textContent = "직원 " + summary.employeeCount + "명";
  managerLine.textContent = "점장 " + summary.managerCount + "/" + summary.storeCount;
  badge.setAttribute("aria-label", "직원 관리 — 직원 " + summary.employeeCount + "명 · 점장 "
    + summary.managerCount + "/" + summary.storeCount + "곳 · 알바 배치 " + summary.staffAssigned
    + "명 · 알바 대기 " + summary.staffWaiting + "명");
}

/* 정산 주기 문구 — 화면 곳곳의 "5초"를 ECONOMY.salesIntervalMs 한 값에서 꺼내 쓴다.
   주기를 바꾸면 패널·매장 내부·부지 안내 문구가 같이 따라온다. */
function salesIntervalText(store) {
  return (shopSalesIntervalMs(store || {}) / 1000).toLocaleString("ko-KR", {maximumFractionDigits: 1}) + "초";
}

/* 건물 전체 정산 — 매장마다 점장 매출(+부점장 15%)을 더하고, 부지 소형 건물 수익을 보탠다. */
function settlementAmount(business) {
  let total = 0;
  for (const store of storeList(business)) {
    if (!store.manager) continue;
    total += storeSalesAmount(business, store) * ECONOMY.salesIntervalMs / shopSalesIntervalMs(store);
  }
  return total + lotIncomeTotal(business);
}

/* ── 매출 관리 그래프의 기록 ──────────────────────────────────────
   현민 님 2026-12-01: "매출관리버튼 누르면 매출현황 일별 주별 층수별 그래프랑
   수치로 환산해서 나오게 해줘"
   · business.salesHistory.days { "2026-12-01": 23120000 }  확정된 지난 날 매출
   · business.salesHistory.dayStart { date, revenue }        오늘 시작 시점의 누적 매출
   · 오늘 매출 = business.revenue - dayStart.revenue 라서 자동 정산(income.js)이든
     [매출 받기]든 돈이 들어올 때마다 저절로 올라간다 — income.js를 고치지 않아도 된다.
   · 기록이 없는 지난 날은 지금 건물 규모(settlementAmount)에 맞춰 채운다.
   · 일 환산은 '게임 하루 = 영업 30분'으로 잡았다. 5초 정산 360회가 하루치이고,
     층수별 표의 5초·분·일 환산과 일별·주별 막대가 모두 같은 기준을 쓴다.
     (3층 상가 하루 매출 700만원대 — 실제 상가 규모와도 맞고, 한 번 접속해
      30분쯤 돌리면 오늘 몫이 다 차서 매일 그래프가 비어 보이지 않는다.) */
const REVENUE_DAY_MINUTES = 30;
const REVENUE_DAY_TICKS = Math.round(REVENUE_DAY_MINUTES * 60 * 1000 / ECONOMY.salesIntervalMs);
const REVENUE_DAY_LABEL = REVENUE_DAY_MINUTES >= 60
  ? (REVENUE_DAY_MINUTES / 60) + "시간" : REVENUE_DAY_MINUTES + "분";
const REVENUE_MINUTE_TICKS = Math.max(1, Math.round(60_000 / ECONOMY.salesIntervalMs));
const SALES_HISTORY_DAYS = 35;
const SALES_WEEKDAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

/* 그날 0시 — 날짜 비교·주 단위 묶기의 기준. */
function salesMidnight(value) {
  const date = value === undefined ? new Date() : new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

/* "2026-12-01" — 저장 키이자 날짜 비교용. 로컬 시간대 기준. */
function salesDateKey(value) {
  const date = value === undefined ? new Date() : new Date(value);
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0")
    + "-" + String(date.getDate()).padStart(2, "0");
}

/* 오늘에서 days일 떨어진 날의 0시. */
function salesDayOffset(days, base) {
  const date = salesMidnight(base);
  date.setDate(date.getDate() + days);
  return date;
}

/* "12/01" — 막대·표에 붙는 짧은 날짜. */
function salesDateShort(value) {
  const date = new Date(value);
  return (date.getMonth() + 1) + "/" + String(date.getDate()).padStart(2, "0");
}

/* 지금 건물이 하루(게임 하루 30분) 벌어들이는 금액 — 기록이 없는 지난 날을 채우는 기준. */
function salesDailyBaseline(business) {
  return Math.max(0, Math.round(settlementAmount(business) * REVENUE_DAY_TICKS));
}

/* 지난 날 하나를 채울 금액 — 날짜로 정해지는 흔들림 + 주말 가산 + 완만한 성장.
   같은 날짜는 언제 계산해도 같은 값이라 화면을 다시 열어도 그래프가 흔들리지 않는다. */
function salesSeedAmount(baseline, key, daysAgo) {
  if (!baseline) return 0;
  const date = new Date(key + "T00:00:00");
  const weekday = date.getDay();
  const weekend = weekday === 0 || weekday === 6 ? 1.06 : 1;
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) hash = (hash * 31 + key.charCodeAt(index)) % 9973;
  const jitter = 0.94 + (hash % 11) * 0.012;
  const ramp = 0.94 + 0.06 * (1 - Math.min(SALES_HISTORY_DAYS, daysAgo) / SALES_HISTORY_DAYS);
  const amount = baseline * weekend * jitter * ramp;
  const unit = baseline >= 1_000_000 ? 10_000 : 1_000;
  return Math.round(amount / unit) * unit;
}

/* 저장본 다듬기 — 오늘 시작점을 잡고, 날짜가 바뀌었으면 어제까지를 확정하고,
   비어 있는 지난 날을 채운다. 두 번 불러도 결과가 같다. */
function normalizeSalesHistory(business) {
  if (!business || typeof business !== "object") return business;
  let history = business.salesHistory;
  if (!history || typeof history !== "object" || Array.isArray(history)) {
    history = business.salesHistory = { days: {} };
  }
  if (!history.days || typeof history.days !== "object" || Array.isArray(history.days)) history.days = {};
  if (!history.dayStart || typeof history.dayStart !== "object" || Array.isArray(history.dayStart)) {
    history.dayStart = { date: "", revenue: 0 };
  }
  const today = salesDateKey();
  const revenue = Math.max(0, Number(business.revenue) || 0);
  /* 처음 보는 저장본 — 오늘부터 기록을 시작한다. 이미 쌓인 누적 매출은 오늘 몫으로 둔다. */
  if (!history.dayStart.date) history.dayStart = { date: today, revenue: 0 };
  if (history.dayStart.date !== today) {
    const previous = history.dayStart.date;
    const startRevenue = Math.max(0, Number(history.dayStart.revenue) || 0);
    if (previous && !Object.prototype.hasOwnProperty.call(history.days, previous)) {
      history.days[previous] = Math.max(0, revenue - startRevenue);
    }
    history.dayStart = { date: today, revenue: revenue };
  }
  const baseline = salesDailyBaseline(business);
  for (let daysAgo = SALES_HISTORY_DAYS; daysAgo >= 1; daysAgo -= 1) {
    const key = salesDateKey(salesDayOffset(-daysAgo));
    if (Object.prototype.hasOwnProperty.call(history.days, key)) continue;
    history.days[key] = salesSeedAmount(baseline, key, daysAgo);
  }
  const oldest = salesDateKey(salesDayOffset(-SALES_HISTORY_DAYS));
  for (const key of Object.keys(history.days)) {
    if (key < oldest || key === today) delete history.days[key];
  }
  return business;
}

/* 오늘 매출 — 오늘 시작 시점의 누적 매출에서 지금까지 늘어난 만큼. */
function salesTodayAmount(business) {
  const start = Math.max(0, Number(business?.salesHistory?.dayStart?.revenue) || 0);
  const revenue = Math.max(0, Number(business?.revenue) || 0);
  return Math.max(0, revenue - start);
}

/* 하루 매출 — 오늘이면 실시간 값, 지난 날이면 기록값(없으면 0). */
function salesDayAmount(business, key) {
  if (!key) return 0;
  if (key === salesDateKey()) return salesTodayAmount(business);
  const value = Number(business?.salesHistory?.days?.[key]);
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/* 최근 7일 — 막대에 바로 쓸 수 있는 모양으로. 오래된 날이 왼쪽. */
function salesDailySeries(business) {
  const series = [];
  for (let daysAgo = 6; daysAgo >= 0; daysAgo -= 1) {
    const date = salesDayOffset(-daysAgo);
    const key = salesDateKey(date);
    const isToday = daysAgo === 0;
    series.push({
      key,
      date,
      amount: salesDayAmount(business, key),
      today: isToday,
      barLabel: isToday ? "오늘" : SALES_WEEKDAY_NAMES[date.getDay()],
      rowLabel: isToday ? "오늘" : SALES_WEEKDAY_NAMES[date.getDay()] + "요일",
      subLabel: salesDateShort(date),
    });
  }
  return series;
}

/* 최근 4주 — 오늘에서 거꾸로 7일씩 묶는다(가장 최근 칸에 오늘이 들어간다). */
function salesWeeklySeries(business) {
  const series = [];
  for (let weeksAgo = 3; weeksAgo >= 0; weeksAgo -= 1) {
    const end = salesDayOffset(-weeksAgo * 7);
    const start = salesDayOffset(-(weeksAgo * 7 + 6));
    let total = 0;
    let previous = 0;
    for (let day = 0; day < 7; day += 1) {
      const date = new Date(start);
      date.setDate(date.getDate() + day);
      total += salesDayAmount(business, salesDateKey(date));
      const before = new Date(date);
      before.setDate(before.getDate() - 7);
      previous += salesDayAmount(business, salesDateKey(before));
    }
    series.push({
      start, end, total, previous, amount: total,
      current: weeksAgo === 0,
      barLabel: weeksAgo === 0 ? "이번 주" : weeksAgo === 1 ? "지난주" : (weeksAgo + 1) + "주 전",
      rowLabel: weeksAgo === 0 ? "이번 주" : weeksAgo === 1 ? "지난주" : (weeksAgo + 1) + "주 전",
      subLabel: salesDateShort(start) + "~" + salesDateShort(end),
    });
  }
  return series;
}

/* 전일 대비 — 이전 값이 0이면 비교하지 않는다(0으로 나누지 않음). */
function salesGrowth(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous <= 0) return null;
  return current / previous - 1;
}

/* 오늘 페이스 — 어제 하루를 같은 시간대만큼 나눠 오늘과 견준다.
   아직 끝나지 않은 오늘을 어제 하루 전체와 그냥 비교하면 늘 큰 하락으로 보이기 때문이다. */
function salesTodayPace(business) {
  const yesterday = salesDayAmount(business, salesDateKey(salesDayOffset(-1)));
  if (yesterday <= 0) return null;
  const now = new Date();
  const elapsed = Math.max(0.02, Math.min(1, (now - salesMidnight(now)) / 86_400_000));
  return salesGrowth(salesTodayAmount(business), yesterday * elapsed);
}

/* 이번 주 증감 — 오늘이 아직 진행 중이라 끝난 6일끼리 같은 요일로 견준다. */
function salesWeekProgressGrowth(business) {
  const todayKey = salesDateKey();
  let current = 0;
  let previous = 0;
  for (let daysAgo = 6; daysAgo >= 1; daysAgo -= 1) {
    const key = salesDateKey(salesDayOffset(-daysAgo));
    if (key === todayKey) continue;
    current += salesDayAmount(business, key);
    previous += salesDayAmount(business, salesDateKey(salesDayOffset(-daysAgo - 7)));
  }
  return salesGrowth(current, previous);
}

/* 매장 하나의 5초당 수익 — 층은 점장이 있어야 돌고, 부지 소형 건물은 무인으로 돈다. */
function revenueStoreTick(business, store) {
  if (!storeIsOpen(store)) return 0;
  if (lotIsSmallBuilding(store)) return lotIncomeAmount(business, store);
  if (!store.manager) return 0;
  return Math.round(storeSalesAmount(business, store) * ECONOMY.salesIntervalMs / shopSalesIntervalMs(store));
}

/* 층수·부지별 매출 한 줄 — 업종·인테리어·점장·5초 수익을 한곳에서 만든다. */
function revenueBreakdown(business) {
  const rows = [];
  const floors = Array.isArray(business?.floors) ? business.floors : [];
  for (let index = 0; index < Math.min(floors.length, ECONOMY.maxFloors); index += 1) {
    const floor = floors[index];
    const open = storeIsOpen(floor);
    const stage = interiorStageOf(floor);
    let note = "건물 관리에서 업종을 고르면 매출이 잡힙니다";
    let badge = "";
    if (open) {
      note = (floor.manager ? "점장 " + floor.manager : "점장 미배치 · 수입 0")
        + (viceManagerOf(floor) ? " · 부점장 " + viceManagerOf(floor) : "");
      badge = "인테리어 " + stage.level + "단계 · " + stage.name;
      /* 2026-12-26 — 5장 장보·장량 방해: 진행 중인 퀘스트가 있을 때만 그 층 매출 감소를 매장 줄에 표시한다. */
      const intrMult = storyIntruderMultiplier(business, floor);
      if (intrMult < 0.999) badge += " · 방해 " + (Math.round((1 - intrMult) * 1000) / 10) + "%↓";
    }
    rows.push({
      key: "floor" + (index + 1),
      tag: (index + 1) + "F",
      name: open ? floor.shop : "미분양",
      note,
      badge,
      tick: open && floor.manager
        ? Math.round(storeSalesAmount(business, floor) * ECONOMY.salesIntervalMs / shopSalesIntervalMs(floor)) : 0,
      vacant: !open,
      where: "floor",
      floor: index + 1,
      lotIndex: -1,
    });
  }
  const lots = Array.isArray(business?.lots) ? business.lots : [];
  for (let index = 0; index < lots.length; index += 1) {
    const lot = lots[index];
    const def = lotBuildingDef(lot);
    const open = Boolean(lot && lot.shop);
    let name = "미매입";
    let note = "부동산에서 부지를 사고 건물을 올릴 수 있습니다";
    let badge = "";
    if (open) {
      name = def ? def.name : lot.shop;
      if (def) {
        /* 2026-12-14 — 부지 상점도 점장 1명·직원 1명이 설 수 있다. */
        const onStaff = storeStaffOf(lot);
        note = (lot.manager ? "점장 " + lot.manager : "점장 미배치")
          + " · " + (onStaff ? "직원 " + onStaff + "명" : "직원 없음");
        badge = lot.manager ? "점장 운영" : "무인 운영";
      } else {
        note = lot.manager ? "점장 " + lot.manager : "점장 미배치 · 수입 0";
        badge = "점장 운영";
      }
      const lotIntrMult = storyIntruderMultiplier(business, lot);
      if (lotIntrMult < 0.999) badge += (badge ? " · " : "") + "방해 " + (Math.round((1 - lotIntrMult) * 1000) / 10) + "%↓";
    } else if (lot) {
      name = "빈 땅";
      note = "부동산에서 올릴 건물을 고르면 매출이 잡힙니다";
    }
    rows.push({
      key: "lot" + index,
      tag: LOT_NAMES[index] || "부지",
      name,
      note,
      badge,
      tick: open ? revenueStoreTick(business, lot) : 0,
      vacant: !open,
      where: "lot",
      floor: 0,
      lotIndex: index,
    });
  }
  return rows;
}

/* 막대 위 금액 — 좁은 화면에서도 한 줄에 들어가는 짧은 표기. */
function revenueWonShort(amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  if (value >= 100_000_000) {
    return (value / 100_000_000).toFixed(value >= 1_000_000_000 ? 1 : 2).replace(/\.0+$/, "") + "억";
  }
  if (value >= 10_000) return Math.floor(value / 10_000).toLocaleString("ko-KR") + "만";
  return value.toLocaleString("ko-KR");
}

/* 그래프 세로축 눈금 — 1.5억 · 5,000만처럼 한 줄에 들어가는 짧은 표기. */
function revenueAxisLabel(amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  if (value >= 100_000_000) {
    const eok = Math.round((value / 100_000_000) * 10) / 10;
    return (Number.isInteger(eok) ? String(eok) : eok.toFixed(1)) + "억";
  }
  if (value >= 10_000_000) return (Math.round(value / 1_000_000) * 100).toLocaleString("ko-KR") + "만";
  return revenueWonShort(value);
}

/* KPI 타일 값 — 억 단위만 줄여 쓰고, 그 아래는 원 단위 그대로(2만원으로 뭉개지 않게). */
function revenueWonKpi(amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  return value >= 100_000_000 ? revenueWonShort(value) : formatWon(value);
}

/* 남은 시간 — 게임이 오래 켜져 있어도 "2303875887초"처럼 읽기 어렵지 않게 나눠 쓴다. */
function revenueDurationText(seconds) {
  const value = Math.max(0, Math.round(Number(seconds) || 0));
  if (value < 60) return value + "초";
  if (value < 3600) return Math.round(value / 60) + "분";
  if (value < 86_400) return Math.round(value / 3600) + "시간";
  const days = Math.round(value / 86_400);
  return days > 30 ? "한 달 이상" : days + "일";
}

/* 증감 문구 — +12.4% / −3.1% / — */
function revenuePercentText(value) {
  if (!Number.isFinite(value)) return "—";
  const percent = Math.round(value * 1000) / 10;
  if (percent === 0) return "0.0%";
  return (percent > 0 ? "+" : "−") + Math.abs(percent).toFixed(1) + "%";
}

/* 영업 정산 — 건물 전체(store 없이) 또는 한 매장만(store).
   어느 쪽이든 business.lastSale 하나를 같이 쓰므로 한 주기(5초) 안에 두 번 받히지 않는다.
   매장 내부(interior.js)의 [매출 받기]도 이 함수를 그대로 쓴다.
   자동 정산(income.js)은 이 함수를 거치지 않고 매장별로 바로 적립하고,
   [매출 받기]를 누르면 income.pullForward로 자동 정산 주기를 그 시점부터 다시 센다. */
function payStoreBonus(business, store) {
  if (!storeIsOpen(store) || (!store.manager && !viceManagerOf(store) && !storeStaffOf(store))) return "empty";
  if (business.cash < ECONOMY.visitBonus) return "cash";
  business.cash -= ECONOMY.visitBonus;
  store.staffBonusesPaid = (Number(store.staffBonusesPaid) || 0) + ECONOMY.visitBonus;
  /* 2026-12-21 — 2장 6번(s2-6) '회식비 지급' 1회 기록(내부 이름은 예전 보너스 그대로). */
  try {
    if (window.SGBQuestStory && typeof window.SGBQuestStory.noteBeat === "function") {
      window.SGBQuestStory.noteBeat("diningTreat", business);
    }
  } catch (error) { /* 기록은 다음 지급에서 다시 */ }
  return "paid";
}

function settleSales(business, store = null) {
  const lastSale = Number.isFinite(business.lastSale) ? business.lastSale : 0;
  if (Date.now() - lastSale < (store ? shopSalesIntervalMs(store) : ECONOMY.salesIntervalMs)) return {ok: false, sales: 0, reason: "interval"};
  if (store && !store.manager) return {ok: false, sales: 0, reason: "nomanager"};
  const sales = store
    ? storeSalesAmount(business, store)
    : settlementAmount(business);
  business.cash += sales;
  business.revenue += sales;
  business.lastSale = Date.now();
  return {ok: true, sales};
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

/* ═══════════════════════════════════════════════════════════════════════
   상점 유료 콘텐츠 · 장수 스킨 (2026-12-19 현민 님)
   ─────────────────────────────────────────────────────────────────────
   "일단은 그 상점의 유료화된 콘텐츠도 몇 개만 좀 올려 줄래?" · "다양하겠죠"
   "그리고 테스트해 보게 일단 풀어 놔, 잠그지 말고." · "장수 스킨 같은 것도 있으면 좋겠는데."
   · 파는 것 — ① 꾸미기(잠긴 외형 팩) ② SSR 캐릭터 3인(+세트) ③ 장수 스킨(색조 변환).
   · 퀘스트 무영향: 산 SSR은 employees 에 바로 넣지 않는다 — 소유 목록에만 두고
     점장 채용 화면의 [합류]를 눌러야 직원이 된다(‘점장을 모셔 오게’·2장 s2-1 자동 완료 방지).
   · 결제는 아직 없다 — SHOP_TEST_FREE_UNLOCK = true 동안 [구매]는 결제 없이 바로 해제된다.
     산 내역은 저장본 sgb_beta_profile.business.iap 에 남는다:
       iap.purchases = ["look_outfit", "ssr_zhuge", ...]  (산 상품 id)
       iap.boughtAt  = { id: 시각(ms) }
       iap.skins     = { "제갈량": "skin_zhuge_baekwoo", ... }  (지금 적용 중인 스킨)
   · 구글 플레이 빌링을 붙일 때는 purchaseSku() 의 지급 자리만 결제 승인 뒤로 옮기면 된다.
   ═══════════════════════════════════════════════════════════════════════ */
/* ① 꾸미기 팩 — 어느 외형 항목(GROUPS 의 key)을 여는지.
      index.html applyLookLocks()가 잠금을 다시 켤 때 SGBPaid.lookUnlocked 로 이 표를 본다. */
const SHOP_LOOK_PACKS = {
  look_outfit: ["top", "bottom"],
  look_hair: ["hair"],
  look_face: ["face", "skin"],
  look_groom: ["beard", "make"],
  look_shoes: ["shoes"],
  look_all: ["hair", "face", "skin", "beard", "make", "top", "bottom", "shoes"],
};
/* ② 장수 스킨 — 새 그림 없이 CSS filter(색조·채도·명도)만으로 다른 버전을 만든다.
      filter 는 그 장수 이름이 든 모든 <img> 에 걸린다 — 도감·채용·프로필·직원 목록·
      매장 SD·동네 상권 3D·시장까지 src 에 이름이 들어가면 화면을 가리지 않는다(applyCharSkinStyles). */
const CHAR_SKINS = [
  {id: "skin_zhuge_baekwoo", char: "제갈량", name: "제갈량 · 백우선 에디션",
    desc: "학사 백우선의 서늘한 청백빛. 모사의 차분한 분위기로 물든다.",
    price: 290, filter: "saturate(.6) hue-rotate(170deg) brightness(1.08) contrast(1.02)"},
  {id: "skin_zhouyu_hwagong", char: "주유", name: "주유 · 화공 에디션",
    desc: "적벽의 불길을 옮긴 붉은 노을빛. 화공의 열기를 입힌다.",
    price: 290, filter: "saturate(1.5) hue-rotate(-42deg) contrast(1.08) brightness(1.02)"},
  {id: "skin_lvbu_mussang", char: "여포", name: "여포 · 무쌍 에디션",
    desc: "흑철과 먹빛의 무쌍. 어두운 갑빛으로 한층 날카롭게.",
    price: 290, filter: "saturate(.42) contrast(1.3) brightness(.84)"},
  {id: "skin_choseon_mudae", char: "초선", name: "초선 · 무대 에디션",
    desc: "무대 조명 아래 분홍빛으로 물든 초선. 한층 화사하게.",
    price: 290, filter: "saturate(1.35) hue-rotate(-20deg) brightness(1.06) contrast(1.03)"},
];
/* ③-0 다이아 충전(원 결제 · 반복 구매) — 2026-12-19 현민 님 "다이아를 현금으로 살 수 있게".
      가격(원)·지급 다이아·보너스는 이 표(DIAMOND_PACKS) 한 곳에서 바꾼다. */
const DIAMOND_PACKS = [
  {id: "dia_100", kind: "diamond", cat: "다이아 충전", name: "다이아 100개", price: 1200,
    diamonds: 100, bonus: 0, desc: "다이아 100개를 충전합니다."},
  {id: "dia_300", kind: "diamond", cat: "다이아 충전", name: "다이아 300개", price: 3300,
    diamonds: 330, bonus: 30, desc: "보너스 +30개 포함 — 330 다이아 충전."},
  {id: "dia_1000", kind: "diamond", cat: "다이아 충전", name: "다이아 1,000개", price: 9900,
    diamonds: 1200, bonus: 200, desc: "보너스 +200개 포함 — 1,200 다이아 충전."},
];
/* ③-1 뽑기 코인(다이아 결제 · 소모성이라 살 때마다 쌓이고 반복 구매) — 가격은 다이아.
      점장 1명 뽑기 = 코인 1개(현금 대신). */
const SHOP_COIN_SKUS = [
  {id: "coin_manager_1", kind: "coin", cat: "뽑기 코인", name: "점장 뽑기 코인 1개", price: 100,
    coinKind: "manager", coins: 1,
    desc: "점장 뽑기에서 코인 1개를 현금 대신 쓸 수 있어요. 점장 1명 뽑기에 1개."},
  {id: "coin_manager_5", kind: "coin", cat: "뽑기 코인", name: "점장 뽑기 코인 5개", price: 490,
    coinKind: "manager", coins: 5,
    desc: "점장 뽑기 코인 5개를 한 번에. 점장 5명 뽑기에 쓸 수 있어요."},
  {id: "coin_staff_1", kind: "coin", cat: "뽑기 코인", name: "직원 뽑기 코인 1개", price: 60,
    coinKind: "staff", coins: 1,
    desc: "직원 뽑기에서 코인 1개를 현금 대신 쓸 수 있어요. 직원 1명 뽑기에 1개."},
  {id: "coin_staff_5", kind: "coin", cat: "뽑기 코인", name: "직원 뽑기 코인 5개", price: 290,
    coinKind: "staff", coins: 5,
    desc: "직원 뽑기 코인 5개를 한 번에. 직원 5명 뽑기에 쓸 수 있어요."},
];
/* ③ 상점 상품(SKU) — 상점 카드·[구매]·소유 판정이 모두 이 표 하나를 읽는다.
      kind: look(꾸미기 팩) · ssr(캐릭터 소유) · skin(장수 스킨) · acc(SD 액세서리) · coin(뽑기 코인) · diamond(다이아 충전).
      price: diamond 를 뺀 상품은 다이아(10원 = 1다이아 환산, 예: 1,200원 → 120다이아),
             kind:"diamond" 충전 상품만 원(₩). */
const SHOP_SSR_SKU_BY_CHAR = {"제갈량": "ssr_zhuge", "주유": "ssr_zhouyu", "여포": "ssr_lvbu"};
const SHOP_SKUS = [
  ...DIAMOND_PACKS,
  ...[10,50,100].map(n=>({id:"energy_"+n,kind:"energy",cat:"에너지 충전",name:"에너지 "+n+"개",price:n/10,energy:n,desc:"다이아 "+n/10+"개로 에너지를 충전합니다. 최대 150개."})),
  ...SHOP_COIN_SKUS,
  {id: "look_outfit", kind: "look", cat: "꾸미기", name: "의상 팩", price: 290,
    image: "assets/create/hero3d/m/tn/top_robe.webp",
    desc: "잠긴 상의·하의 27벌을 엽니다. (남 13벌 · 여 14벌)"},
  {id: "look_hair", kind: "look", cat: "꾸미기", name: "헤어 팩", price: 190,
    image: "assets/create/hero3d/hero-f-face.webp",
    desc: "잠긴 헤어 스타일 14종을 엽니다. (남 6 · 여 8)"},
  {id: "look_face", kind: "look", cat: "꾸미기", name: "얼굴·피부 팩", price: 190,
    image: "assets/create/hero3d/hero-m-face.webp",
    desc: "얼굴형 11종과 피부 톤 6종을 엽니다. (남 얼굴 6 · 여 얼굴 5 · 피부 6)"},
  {id: "look_groom", kind: "look", cat: "꾸미기", name: "수염·메이크업 팩", price: 120,
    image: "assets/create/hero3d/hero-f.webp", artPos: "center 0%",
    desc: "수염 7종과 메이크업 3종을 엽니다."},
  {id: "look_shoes", kind: "look", cat: "꾸미기", name: "신발 팩", price: 120,
    image: "assets/create/hero3d/hero-m.webp", artPos: "center 100%",
    desc: "잠긴 신발 11종을 엽니다. (남 7 · 여 4)"},
  {id: "look_all", kind: "look", cat: "꾸미기", name: "겉모습 올인원", price: 790,
    image: "assets/create/hero3d/hero-m.webp",
    desc: "위 다섯 팩 전부 — 잠긴 외형 85종을 한 번에 엽니다. (단품 합계 910다이아)"},
  {id: "ssr_zhuge", kind: "ssr", cat: "SSR 캐릭터", name: "제갈량", char: "제갈량", price: 490,
    image: portraitPath("제갈량"),
    desc: "SSR 점장 제갈량을 소유합니다. 점장 채용 화면에서 [합류]를 누르면 합류합니다."},
  {id: "ssr_zhouyu", kind: "ssr", cat: "SSR 캐릭터", name: "주유", char: "주유", price: 490,
    image: portraitPath("주유"),
    desc: "SSR 점장 주유를 소유합니다. 점장 채용 화면에서 [합류]를 누르면 합류합니다."},
  {id: "ssr_lvbu", kind: "ssr", cat: "SSR 캐릭터", name: "여포", char: "여포", price: 490,
    image: portraitPath("여포"),
    desc: "SSR 점장 여포를 소유합니다. 점장 채용 화면에서 [합류]를 누르면 합류합니다."},
  {id: "ssr_bundle_3", kind: "ssr", cat: "SSR 캐릭터", name: "SSR 3인 세트",
    chars: ["제갈량", "주유", "여포"], price: 1190, image: portraitPath("여포"),
    desc: "제갈량·주유·여포 세 명을 소유합니다. (개별 합계 1,470다이아)"},
  ...CHAR_SKINS.map(skin => ({id: skin.id, kind: "skin", cat: "장수 스킨", name: skin.name,
    char: skin.char, skin: skin.id, price: skin.price, image: portraitPath(skin.char), desc: skin.desc})),
  /* SD 액세서리 3종 + 3종 세트 — 표는 staff-accessories.js ACCESSORY_SLOTS 한 곳 (2026-12-19 유료화).
     같은 iap 저장칸(business.iap.purchases)·같은 상점 카드(#sgb-"acc")를 쓴다. */
  ...(window.SGBAccessories && typeof window.SGBAccessories.shopSkus === "function"
    ? window.SGBAccessories.shopSkus() : []),
];
/* 테스트 기간: [구매]를 누르면 결제 없이 바로 해제. 빌링을 붙이면 false 로. */
const SHOP_TEST_FREE_UNLOCK = true;

function iapBag(business) {
  if (!business || typeof business !== "object") return null;
  if (!business.iap || typeof business.iap !== "object" || Array.isArray(business.iap)) business.iap = {};
  const iap = business.iap;
  if (!Array.isArray(iap.purchases)) iap.purchases = [];
  if (!iap.boughtAt || typeof iap.boughtAt !== "object" || Array.isArray(iap.boughtAt)) iap.boughtAt = {};
  if (!iap.skins || typeof iap.skins !== "object" || Array.isArray(iap.skins)) iap.skins = {};
  return iap;
}
/* 다이아 잔액 — 항상 0 이상 정수 (2026-12-19 상점 다이아 화폐). */
function diamondBalance(business) {
  return Math.max(0, Math.floor(Number(business && business.diamonds) || 0));
}
function iapOwns(business, skuId) {
  if (!skuId || !business || !business.iap || !Array.isArray(business.iap.purchases)) return false;
  return business.iap.purchases.includes(skuId);
}
/* 꾸미기 팩을 샀는가 — index.html 의 잠금 규칙이 묻는다. */
function lookUnlocked(business, groupKey) {
  for (const [skuId, groups] of Object.entries(SHOP_LOOK_PACKS)) {
    if (groups.includes(groupKey) && iapOwns(business, skuId)) return true;
  }
  return false;
}
/* 상점에서 산 SSR(제갈량·주유·여포)인가 — 아직 직원이 아니어도 ‘소유’로 본다. */
function ownedSsrCharacter(business, name) {
  const sku = SHOP_SSR_SKU_BY_CHAR[name];
  return Boolean(sku && iapOwns(business, sku));
}
function shopSkuOf(skuId) {
  return SHOP_SKUS.find(sku => sku.id === skuId) || null;
}
/* 지금 그 장수에게 적용 중인 스킨 한 줄(없으면 null). */
function charSkinOf(business, name) {
  const id = business && business.iap && business.iap.skins ? business.iap.skins[name] : "";
  if (!id) return null;
  return CHAR_SKINS.find(skin => skin.id === id && skin.char === name) || null;
}
/* 적용 중인 장수 스킨을 그 인물 그림 전부에 입힌다 — src 에 이름이 든 <img> 를 고르는
   CSS 규칙 한 장을 만들어 붙인다(다른 파일을 고치지 않아도 모든 화면에 함께 걸린다). */
function applyCharSkinStyles(business) {
  const rules = [];
  for (const skin of CHAR_SKINS) {
    const active = charSkinOf(business, skin.char);
    if (!active || active.id !== skin.id) continue;
    const enc = encodeURIComponent(skin.char);
    const sel = 'img[src*="' + enc + '.webp"], img[src*="' + skin.char + '.webp"]';
    rules.push(sel + " { filter: " + skin.filter + " !important; }");
  }
  let el = document.getElementById("sgb-char-skin-style");
  if (!el) {
    el = document.createElement("style");
    el.id = "sgb-char-skin-style";
    document.head.appendChild(el);
  }
  const text = rules.join("\n");
  if (el.textContent !== text) el.textContent = text;
}
window.SGBPaid = {
  owns: iapOwns,
  lookUnlocked: lookUnlocked,
  applySkins: applyCharSkinStyles,
  diamonds: diamondBalance,
  diamondPacks: DIAMOND_PACKS,
  coinSkus: SHOP_COIN_SKUS,
  skus: SHOP_SKUS,
};

function portraitPath(name) {
  const character = CHARACTERS.find(person => person.name === name);
  if (character?.portraitImage) return character.portraitImage;
  return character?.portrait ? "assets/" + encodeURIComponent(name) + ".webp" : "";
}

/* 인물 그림 경로 — 인플루언서·연예인 캐릭터는 자기 초상(portraitImage, 3:4)을 먼저 쓰고,
   없으면 SD(sdImage)로 넘어간다. 장수는 기존 초상(assets/{이름}.webp). */
function personImagePath(person) {
  if (!person) return "";
  if (person.portraitImage) return person.portraitImage;
  if (person.sdImage) return person.sdImage;
  return portraitPath(person.name);
}

function staffHiringText(text) {
  const particles = {"는": "은", "가": "이", "를": "을", "와": "과", "로": "으로", "야": "아"};
  return text.replace(/알바생/g, "직원")
    .replace(/알바([는가를와로야])/g, (_, particle) => "직원" + particles[particle])
    .replace(/알바/g, "직원");
}

function createManagement({getBusiness, getBuildingName, onChange, renderOwnerFace, getPlayer, charSVG, setCharPart, getStyles, onGuide}) {
  const options = {getPlayer: getPlayer || null, charSVG: charSVG || null, setCharPart: setCharPart || null};
  /* SD 액세서리(staff-accessories.js)가 지금 게임의 business 를 읽는 통로 — 화면의 SD·초상 레이어를 그 자리에서 다시 그린다(2026-12-19). */
  if (window.SGBAccessories && typeof getBusiness === "function") window.SGBAccessories.bind(getBusiness);
  /* 초반 가이드(남화노선)가 볼 지점을 알린다 — index.html이 guide.js로 넘긴다.
     여기서는 "무엇을 했는가"만 알리고, 한 번만 보여 줄지는 guide.js가 저장본으로 판단한다. */
  const guide = typeof onGuide === "function" ? onGuide : function () {};
  const dialog = document.getElementById("betaPanel");
  const title = document.getElementById("panelTitle");
  const body = document.getElementById("panelBody");
  const head = title.parentElement;
  const staffHireRoster = node("div", "", "staff-hire-roster");
  staffHireRoster.hidden = true;
  head.append(staffHireRoster);
  const phoneBar = node("div", "", "influencer-phone-status");
  phoneBar.hidden = true;
  phoneBar.setAttribute("aria-hidden", "true");
  const phoneTime = node("span", "", "influencer-phone-time");
  phoneBar.append(phoneTime, node("span", "", "influencer-phone-camera"),
    node("span", "", "influencer-phone-battery"));
  head.prepend(phoneBar);
  const famousChestLid = node("div", "", "famous-chest-lid");
  famousChestLid.hidden = true;
  /* 2026-12-25 현민 님 — 뚜껑 양쪽 금색 판 안의 별(✧)을 빼고, 왼쪽 판에 '명물 관리' 제목,
     오른쪽 판에 '닫기' 버튼을 넣는다(가운데 자물쇠는 그대로). 기존 아래 머리줄은 숨긴다. */
  const famousChestTitle = node("span", "명물 관리", "famous-chest-plate famous-chest-plate-title");
  const famousChestLock = node("span", "", "famous-chest-lock");
  famousChestLock.setAttribute("aria-hidden", "true");
  const famousChestClose = node("button", "닫기", "famous-chest-plate famous-chest-plate-close");
  famousChestClose.type = "button";
  famousChestClose.setAttribute("aria-label", "명물 관리 창 닫기");
  famousChestClose.addEventListener("click", () => { if (dialog.open) dialog.close(); });
  famousChestLid.append(famousChestTitle, famousChestLock, famousChestClose);
  head.prepend(famousChestLid);
  const phoneHome = node("div", "", "influencer-phone-home");
  phoneHome.hidden = true;
  phoneHome.setAttribute("aria-hidden", "true");
  dialog.append(phoneHome);
  /* ── 부동산 주인 — 부동산 • 지도 창 닫기 버튼 왼쪽의 작은 얼굴과 말풍선 (2026-12-22 현민 님) ──
     · 그림은 저장소에 이미 있는 공인중개사 정약용 초상(assets/citizens-extra/정약용.webp, 768×1024)을
       그대로 쓴다(지도·등기부를 든 중개사 그림 — "부동산 주인" 자산은 저장소에 따로 없다).
     · head(panel-head) 안, 닫기 form 바로 앞에 작게 뜨는 얼굴을 두고 말풍선은 다음 줄(100%)에 둔다.
     · 큰 첫 인사 오버레이·위로 올라가는 연출은 runEstateHello() — real-estate-map.css. */
  const ESTATE_REALTOR_PHOTO = "assets/citizens-extra/" + encodeURIComponent("정약용") + ".webp";
  const realtorEl = node("div", "", "estate-realtor");
  realtorEl.hidden = true;
  const realtorFace = node("span", "", "estate-realtor-face");
  const realtorFaceImg = document.createElement("img");
  realtorFaceImg.src = ESTATE_REALTOR_PHOTO;
  realtorFaceImg.alt = "부동산 주인";
  realtorFaceImg.decoding = "async";
  realtorFace.append(realtorFaceImg);
  realtorEl.append(realtorFace);
  realtorEl.setAttribute("title", "부동산 주인");
  const realtorBubble = node("div", "", "estate-realtor-bubble");
  realtorBubble.hidden = true;
  realtorBubble.setAttribute("aria-live", "polite");
  const realtorBubbleName = node("b", "부동산 주인", "estate-realtor-name");
  const realtorBubbleText = node("span", "", "estate-realtor-text");
  realtorBubble.append(realtorBubbleName, realtorBubbleText);
  const panelCloseForm = head.querySelector("form");
  if (panelCloseForm) head.insertBefore(realtorEl, panelCloseForm); else head.append(realtorEl);
  head.append(realtorBubble);
  /* 2026-12-25 현민 님 — "행사종료 버튼 우측위 작게 이동해줘 크기 줄여주고 밑에는 닫기 버튼 만들어주고
     행사 종료 버튼이 아래 크게 있으니까 실수로 누를거 같아": 행사가 진행 중일 때만
     헤더 오른쪽(닫기 옆)에 작은 [행사 종료] 버튼을 둔다. 하단 큰 버튼 자리는 [닫기](패널만 닫기)로. */
  const eventHeadEnd = node("button", "행사 종료", "event-head-end");
  eventHeadEnd.type = "button";   /* form(method=dialog) 안이라 submit 되지 않게 button 으로 */
  eventHeadEnd.hidden = true;
  eventHeadEnd.setAttribute("data-event-end-head", "");
  eventHeadEnd.setAttribute("aria-label", "행사 종료하고 결과 보기");
  eventHeadEnd.addEventListener("click", () => {
    const biz = getBusiness();
    if (!biz || !plazaBoothActive(biz)) return;
    const result = completePlazaEvent(biz, "manual");
    if (!result) return;
    update("행사를 종료했습니다. 결과 팝업을 확인하세요.");
  });
  if (panelCloseForm) {
    const closeAction = panelCloseForm.querySelector(".beta-action");
    if (closeAction) panelCloseForm.insertBefore(eventHeadEnd, closeAction);
    else panelCloseForm.append(eventHeadEnd);
  } else head.append(eventHeadEnd);
  const panelNames = {
    quest: "퀘스트",
    story: "스토리",
    shop: "상점", staff: "직원 관리", hire: "점장 채용", staffHire: "직원 채용", bld: "건물 관리",
    estate: "부동산", market: "부동산 • 지도", event: "행사·이벤트", catalog: "캐릭터 도감",
    revenue: "매출 관리", influencer: "광고모델 섭외", myeongmul: "명물 관리",
    interview: "인터뷰 전화", "owner-profile": "내 프로필", ingredient: "식자재 구입", garden: "텃밭 관리",
    closet: "내 옷장", "staff-status": "직원 상태창", bank: "은행", alley: "동네 상권",
  };
  let panel = "";
  let disposeGarden = null;
  let faction = "전체";
  let characterName = "";
  let message = "";
  let influencerView = "";
  let influencerQuestion = null;
  let influencerResult = null;
  let adTarget = null;
  let adResult = null;
  /* 2026-12-09 현민 님 「노래 이벤트 눌렀을 때 뜨는 게 행사 섭외로 들어가서 · 광고 섭외처럼」
     무대에서 열면 같은 인플루언서 패널을 '행사 섭외' 말투로 쓴다(다른 곳의 광고 흐름은 그대로). */
  let eventBooking = false;
  let profileName = "";
  let profileReturnFocus = null;
  let profileFocus = "";      // 다시 그린 뒤 초점을 돌려놓을 요소 선택자
  const selectedFloorShops = new Map();
  let buildingFocusFloor = 0;      // 다른 화면에서 건물 관리로 넘어올 때 강조할 층
  let famousSheetOpen = false; // 명물 아이템 목록이 펼쳐졌는지
  let famousGrade = "전체";
  let famousNotice = "";
  let lotFocus = 0;            // 부동산 패널을 특정 부지로 열 때 (0 = 왼쪽, 1 = 오른쪽)
  /* 부동산 주인(부동산 • 지도 창) 상태 (2026-12-22 현민 님).
     · estateGreetingText  이번 방문의 작은 얼굴 인사(들어갈 때마다 순환)
     · estateBuildingIntro 고른 건물(다섯 매물) 소개 한 줄 — 있으면 인사 대신 말풍선에 뜬다.
     · estateVisitFirst     이번 방문이 첫 방문(큰 인사)인지
     · estateFaceReady      작은 얼굴·말풍선을 보여도 되는지(첫 큰 인사가 날아와 앉기 전에는 false)
     · estateConfirmKey     [구매] 확인 카드를 열어 둔 건물 key · estateFocusKey 구매·확인 뒤 다시 고를 건물 key */
  let estateGreetingText = "";
  let estateGreetingIndex = -1;
  let estateBuildingIntro = "";
  let estateVisitFirst = false;
  let estateFaceReady = false;
  let estateConfirmKey = "";
  let estateFocusKey = "";
  let estateHelloOverlay = null;
  let estateHelloTimers = [];
  let estateHelloSnapshot = 0;
  let lotTeardown = -1;        // 철거 확인 중인 부지
  /* 2026-12-11 현민 님 시안 선택 "c" — 내 옷장은 세 시안 중 **C안(카탈로그)** 으로 연다.
     종이 질감 바탕에 점선 칸·영문 라벨·색인 번호가 붙는 스킨(.closet-c)이다.
     A(원목)·B(부티크) 스킨은 profile-plus.css에 그대로 남겨 두었으니, 이 한 줄만 바꾸면 갈아탈 수 있다.
     패널은 다른 창과 같은 <dialog> 하나를 같이 쓰므로, 옷장을 열 때만 이 클래스를 붙이고
     닫을 때 뗀다(다른 창에 C안 무늬가 남지 않게). */
  const CLOSET_SKIN = "closet-c";
  const lotBuildOpen = new Map(); // 부지별로 교체할 건물 목록을 펼혔는지
  let revenueView = "day";     // 매출 관리 — 일별/주별 탭 (패널을 닫아도 마지막 본 탭을 기억)
  let revenueLiveTimer = 0;    // 매출 관리가 열려 있는 동안 도는 1초 시계
  let revenueLiveTick = null;
  /* 은행 창(2026-12-15) — 입력 중인 금액은 창을 다시 그려도 그대로 남긴다.
     bankShown 은 "지금 화면에 그려 둔 예금·대출 잔액"의 서명이라, 1초 시계가
     이자로 잔액이 바뀐 것을 알아챘을 때만 그 부분을 다시 그린다. */
  let bankLiveTimer = 0;
  let bankLiveTick = null;
  let bankDraft = {deposit: 10_000_000, withdraw: 10_000_000, borrow: 10_000_000, repay: 10_000_000};
  let bankShown = "";
  /* 투자 시세는 1초 시계가 부르지만 화면에는 2초에 한 번만 갈아 끼운다
     (2026-12-19 현민 님 "2초로 가자"). */
  let investShownAt = 0;
  /* 직원 관리에서 어느 사람의 어떤 버튼([퇴사]·[진급])을 열어 두었는지.
     패널을 다시 그려도 확인 줄·직급 선택이 그대로 남도록 여기에 둔다. */
  let staffAction = {name: "", kind: ""};
  let drawCarry = null; // 채용 후 목록을 갱신하면서 열린 캡슐 결과는 유지한다.
  let scoutName = "";            // 스카우트 제의 확인 창을 연 인물
  let scoutKind = "manager";
  let scoutReturnFocus = null;   // 창을 닫을 때 초점을 돌려놓을 버튼
  let scoutNotice = "";          // 제의 창 안의 짧은 알림(현금 부족 등)
  let scoutOpen = true;         // '다른 건물 소속 사장' 펼침 상태 — 패널을 다시 그려도 기억한다

  /* ---------------------------------------------------------
     프로필 팝업 — 채용 목록·도감에서 인물을 누르면 뜬다.
     betaPanel(dialog)은 이미 최상위 레이어라 body에 붙이면 패널에 가리므로
     dialog 안쪽 자식으로 얹고 position:fixed로 화면 전체를 덮는다.
     --------------------------------------------------------- */
  const profileModal = node("div", "", "profile-modal");
  profileModal.hidden = true;
  const profileBackdrop = node("div", "", "profile-backdrop");
  const profileSheet = node("div", "", "profile-sheet");
  profileSheet.setAttribute("role", "dialog");
  profileSheet.setAttribute("aria-modal", "true");
  profileSheet.setAttribute("aria-label", "직원 프로필");
  const profileClose = node("button", "×", "profile-close");
  profileClose.type = "button";
  profileClose.setAttribute("aria-label", "프로필 닫기");
  profileClose.addEventListener("click", closeProfile);
  const profileContent = node("div", "", "profile-content");
  profileSheet.append(profileClose, profileContent);
  profileModal.append(profileBackdrop, profileSheet);
  dialog.append(profileModal);
  profileBackdrop.addEventListener("click", closeProfile);

  /* ---------------------------------------------------------
     세금 내역 창 — 「내 프로필」의 [세금 정산]을 누르면 그 달 영수증이 뜬다.
     프로필 팝업과 같은 겹침(.profile-modal)을 dialog 안쪽에 하나 더 두고,
     지난 달 영수증도 같은 창에서 골라 볼 수 있다(현민 님 2026-12-13).
     --------------------------------------------------------- */
  const taxModal = node("div", "", "profile-modal tax-modal");
  taxModal.hidden = true;
  const taxBackdrop = node("div", "", "profile-backdrop");
  const taxSheet = node("div", "", "profile-sheet tax-sheet");
  taxSheet.setAttribute("role", "dialog");
  taxSheet.setAttribute("aria-modal", "true");
  taxSheet.setAttribute("aria-label", "세금 내역");
  const taxClose = node("button", "×", "profile-close");
  taxClose.type = "button";
  taxClose.setAttribute("aria-label", "세금 내역 닫기");
  taxClose.addEventListener("click", closeTaxReceipt);
  const taxContent = node("div", "", "tax-content");
  taxSheet.append(taxClose, taxContent);
  taxModal.append(taxBackdrop, taxSheet);
  dialog.append(taxModal);
  taxBackdrop.addEventListener("click", closeTaxReceipt);

  /* ---------------------------------------------------------
     스카우트 제의 승인 창 — 채용 카드의 [스카우트 제의]를 누르면 조건(소속 건물·제의비)을
     먼저 보여 주고, [제의 보내기]를 눌러야 돈이 나간다. 프로필 팝업과 같은 판을 쓴다.
     --------------------------------------------------------- */
  const scoutModal = node("div", "", "profile-modal scout-modal");
  scoutModal.hidden = true;
  const scoutBackdrop = node("div", "", "profile-backdrop");
  const scoutSheet = node("div", "", "profile-sheet scout-sheet");
  scoutSheet.setAttribute("role", "dialog");
  scoutSheet.setAttribute("aria-modal", "true");
  scoutSheet.setAttribute("aria-label", "스카우트 제의");
  const scoutClose = node("button", "×", "profile-close");
  scoutClose.type = "button";
  scoutClose.setAttribute("aria-label", "스카우트 제의 닫기");
  scoutClose.addEventListener("click", closeScoutOffer);
  const scoutContent = node("div", "", "scout-content");
  scoutSheet.append(scoutClose, scoutContent);
  scoutModal.append(scoutBackdrop, scoutSheet);
  dialog.append(scoutModal);
  scoutBackdrop.addEventListener("click", closeScoutOffer);

  let activePostPicker = null;
  function closePostPicker() {
    if (!activePostPicker) return;
    const {trigger, list} = activePostPicker;
    activePostPicker = null;
    trigger.setAttribute("aria-expanded", "false");
    list.remove();
  }
  dialog.addEventListener("click", event => {
    if (activePostPicker && !activePostPicker.trigger.contains(event.target)
        && !activePostPicker.list.contains(event.target)) closePostPicker();
  }, true);
  /* 2026-12-21 (story-1221e) — dialog.close() 직후 곧바로 다른 창을 open()하면 close 이벤트가
     비동기로 늦게 도착한다. 그때 방금 열린 창의 상태를 정리하지 않도록, 다시 열려 있으면 건너뛴다. */
  dialog.addEventListener("close", () => { if (dialog.open) return; closePostPicker(); });
  dialog.addEventListener("close", () => { if (dialog.open) return; clearInterval(plazaTick); });
  /* Esc는 열린 팝업 하나만 닫는다 — 스카우트 제의 → 프로필 → 패널 순서. */
  dialog.addEventListener("cancel", event => {
    /* 2026-12-25 현민 님 — 텃밭 '점장 없음' 확인 팝업이 떠 있으면 Esc 는 그 팝업만 닫는다. */
    if (dialog.querySelector(".gd-nomgr-backdrop")) {
      event.preventDefault();
      dialog.querySelectorAll(".gd-nomgr-backdrop").forEach(el => el.remove());
      return;
    }
    if (!scoutModal.hidden) {
      event.preventDefault();
      closeScoutOffer();
      return;
    }
    if (activePostPicker && profileModal.hidden) {
      event.preventDefault();
      activePostPicker.trigger.focus();
      closePostPicker();
      return;
    }
    if (profileModal.hidden) return;
    event.preventDefault();
    closeProfile();
  });
  /* 팝업 바깥(어두운 배경)을 누르면 닫는다 — 패널 안쪽·여백 클릭은 그대로 둔다. */
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) dialog.close();
  });
  dialog.addEventListener("close", () => {
    /* 2026-12-21 (story-1221e) — 스토리 창의 [이동]처럼 close() 직후 바로 open("bank")를 부르면
       이 close 이벤트가 늦게 와 방금 열린 은행 창의 panel-bank 클래스를 벗겨 버렸다.
       창이 다시 열려 있으면 정리하지 않는다(열 때 open()이 이미 상태를 맞춘다). */
    if (dialog.open) return;
    closeStaffFeedDialog();
    dialog.querySelectorAll(".gd-nomgr-backdrop").forEach(el => el.remove());
    if (disposeGarden) { disposeGarden(); disposeGarden = null; }
    /* 2026-12-24 — '지난 이야기' 안 재생기 영상을 창을 닫을 때 멈춘다. */
    dialog.querySelectorAll("video").forEach(v => { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
    dialog.classList.remove("panel-garden");
    { const closePulseBtn = dialog.querySelector(".panel-head form .beta-action"); if (closePulseBtn) closePulseBtn.classList.remove("is-close-pulse"); }
    profileModal.hidden = true;
    taxModal.hidden = true;
    profileName = "";
    profileReturnFocus = null;
    scoutModal.hidden = true;
    scoutName = "";
    scoutReturnFocus = null;
    scoutNotice = "";
    hirePendingPost = null;
    stopOwnerLive();
    stopRevenueLive();
    stopBankLive();
    dialog.classList.remove("panel-hire-wide", "panel-shop", "panel-owner", "panel-revenue", "panel-closet", "panel-bank", "panel-event-booking", "panel-plaza-event", CLOSET_SKIN);
    /* 부동산 주인 — 큰 인사 오버레이·타이머 정리. 다음에 다시 열면 처음부터. */
    clearEstateHello();
    realtorEl.hidden = true;
    realtorEl.classList.remove("is-arriving");
    realtorBubble.hidden = true;
    estateFaceReady = false;
    estateVisitFirst = false;
    estateConfirmKey = "";
    estateFocusKey = "";
  });

  /* 화면 폭이 바뀌면(세로↔가로 회전) 매출 그래프를 그 폭에 맞춰 다시 그린다 —
     그래프는 패널 폭을 재서 그리므로, 다시 그리지 않으면 글자가 늘어나거나 잘린다. */
  let revenueResizeTimer = 0;
  window.addEventListener("resize", () => {
    /* 은행 창의 머리줄 높이가 달라지면(회전) 붙어 있는 세 칸의 위치도 다시 맞춘다. */
    if (panel === "bank" && dialog.open) pinBankLedger();
    if (panel !== "revenue" || !dialog.open) return;
    window.clearTimeout(revenueResizeTimer);
    revenueResizeTimer = window.setTimeout(() => {
      if (panel === "revenue" && dialog.open) render();
    }, 180);
  });

  function closeProfile() {
    if (profileModal.hidden) return;
    const returnName = profileName;
    profileModal.hidden = true;
    profileName = "";
    profileFocus = "";
    famousSheetOpen = false;
    famousNotice = "";
    if (profileReturnFocus && document.contains(profileReturnFocus)) {
      profileReturnFocus.focus();
    } else if (returnName) {
      // 명물을 장착하면 패널을 다시 그리면서 원래 버튼이 사라진다 — 같은 장수 줄로 초점을 돌린다.
      const sameRow = body.querySelector('[data-owner="' + returnName + '"]')
        || body.querySelector('[data-hire="' + returnName + '"]')
        || body.querySelector('[data-hired-manager="' + returnName + '"]')
        || staffHireRoster.querySelector('[data-hired-staff="' + returnName + '"]');
      if (sameRow) sameRow.focus();
    }
    profileReturnFocus = null;
  }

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
    element.addEventListener("click", event => {
      const actionable=/^(1개 층 증축|개업 ·|폐업 확정|층 철거 확정|철거 확정|판매 확정|매출 받기|갚기|상환|전액 상환|전액 해지|입금|출금|맡기기|찾기|빌리기|납부|전체 납부|해고 확정|제작하기|장착하기|장착 해제|행사 종료|인터뷰 모두거절)/.test(label)
        || (panel==="event" && / 시작$/.test(label));
      if(actionable && !["shop","hire","staffHire","ingredient","closet","story","quest"].includes(panel))
        return window.SGBEnergy.runAction(getBusiness(),panel,()=>onClick.call(element,event),onChange);
      return onClick.call(element,event);
    });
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
    return item;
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
    const result = settleSales(business);
    if (!result.ok) {
      update("직전 정산 후 " + salesIntervalText() + "가 지나면 다시 받을 수 있어요.");
      return;
    }
    update(formatWon(result.sales) + " 정산 완료");
    if (window.SGBIncome) window.SGBIncome.pullForward();
  }

  function salesNote(business) {
    const notes = [];
    const influencer = activeInfluencer(business);
    if (influencer) notes.push("인플루언서 " + influencer.name + " " + formatMultiplier(influencerMultiplier(business)));
    const interview = activeInterviewEffect(business);
    if (interview) notes.push("최근 인터뷰 매출 " + formatSignedPercent(interview.percent));
    return notes.length ? " · " + notes.join(" · ") : "";
  }

  /* 내 직원 · 점장 수 요약 — 직원 관리·채용·건물 관리 패널 맨 위에 붙인다.
     (메인 상단 HUD 배지와 같은 숫자다. 상점 패널에서는 현민 님 지시로 뺐다.) */
  const SUMMARY_PANELS = new Set(["staff", "hire", "staffHire", "bld"]);

  /* 매장 줄의 [채용] — 채용 화면에서 한 명을 뽑으면 그 매장 그 자리에 바로 앉힌다.
     (현민 님 2026-12-10: "각 매장 점장 배치 버튼 부점장 배치 버튼 왼쪽으로 채용 버튼 하나 만들어줘
      직원채용으로 가서 채용 하면 바로 그자리로 배치될수 있게")
     점장·부점장 자리는 business.employees의 장수만 앉으므로 점장 채용(hire) 화면으로 보낸다.
     hirePendingPost = {store, role: "manager"|"vice", label} · 다른 화면으로 나가면 비운다. */
  let hirePendingPost = null;
  let staffFocusLabel = "";   // 채용·배치를 마치고 직원 관리로 돌아올 때 가운데로 데려올 매장 줄

  function staffSummaryLine(business) {
    const summary = staffSummary(business).text;
    const line = node("p", panel === "staffHire" ? staffHiringText(summary) : summary, "panel-status panel-summary");
    line.setAttribute("data-staff-summary", "");
    return line;
  }

  function hiredPortraits(label, people, nameAttribute, getPortrait, showProfile) {
    const strip = node("div", "", "hired-strip");
    const countLabel = label + " " + people.length + "명";
    strip.append(node("p", countLabel, "hired-count"));
    if (!people.length) return strip;

    const row = node("div", "", "hired-row");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", countLabel);
    for (const person of people) {
      const thumb = node("button", "", "hired-thumb");
      thumb.type = "button";
      thumb.setAttribute(nameAttribute, person.name);
      if (person.rarity === "SSR") thumb.classList.add("ssr-gold");
      thumb.setAttribute("aria-label", person.name + " 프로필 보기");
      thumb.title = person.name;
      thumb.append(getPortrait(person));
      thumb.addEventListener("click", () => showProfile(person, thumb));
      row.append(thumb);
    }
    strip.append(row);
    return strip;
  }

  /* 점장 채용 화면 맨 위의 안내 띠 — "2층 · 카페 점장 자리"처럼 채울 자리를 밝히고
     [취소]로 예약을 풀고 직원 관리로 돌아간다. (매장 줄 [채용]에서 들어왔을 때만) */
  function hirePostTargetBar() {
    const bar = node("div", "", "hire-post-target");
    bar.setAttribute("role", "note");
    bar.setAttribute("data-post-target", "");
    const post = hirePendingPost.role === "vice" ? "부점장" : "점장";
    const text = node("p", "", "hire-post-target-text");
    text.append(node("strong", hirePendingPost.label + " " + post + " 자리"));
    text.append(document.createTextNode(" · 아래에서 장수를 채용하거나 뽑으면 바로 이 자리에 앉습니다."));
    const cancel = node("button", "취소", "hire-post-cancel");
    cancel.type = "button";
    cancel.setAttribute("aria-label", "채용 자리 예약 취소 · 직원 관리로 돌아가기");
    cancel.addEventListener("click", () => {
      hirePendingPost = null;
      open("staff");
    });
    bar.append(text, cancel);
    return bar;
  }

  /* 채용한 점장은 상단 썸네일 줄에, 아직 채용하지 않은 점장은 지원 카드에 표시한다. */
  function hiringWarning() {
    const warning = node("p", "[경고] 일하지 않는 직원도 매월 월급이 나갑니다. 직원 수를 늘리는 게 현명한 선택이 아닐 수도 있습니다.", "panel-status");
    warning.style.whiteSpace = "normal";
    warning.style.textAlign = "left";
    warning.style.color = "#bd1717";
    return warning;
  }

  /* 상점에서 산 SSR을 직원 명단에 합류시킨다 — 플레이어가 [합류]를 누르는 순간에만 employees 에 들어간다.
     (사자마자 직원으로 넣으면 ‘점장을 모셔 오게’·2장 s2-1 이 저절로 깨진다) */
  function joinOwnedSsr(name) {
    const business = getBusiness();
    if (!ownedSsrCharacter(business, name)) return false;
    if (business.employees.includes(name)) return false;
    business.employees.push(name);
    message = name + " 합류 완료 — 직원 관리에서 매장에 배치할 수 있어요";
    onChange();
    render();
    if (!profileModal.hidden) renderProfile();
    return true;
  }

  function renderHiring(business) {
    if (openingNosikDrawReady(business) && !business.story.nosikIntroCoinGranted) {
      // Existing chapter-1 saves may have claimed the old deposit quest before it awarded this coin.
      business.story.nosikIntroCoinGranted = true;
      if (questCoins(business, "manager") === 0) {
        business.drawCoins ||= {};
        business.drawCoins.manager = 1;
      }
      onChange();
    }
    const hiredNames = new Set(business.employees);
    /* 경쟁 건물에서 일하는 16명(위·촉·오·군웅 각 4명)은 '채용' 목록에서 빠지고,
       아래 '다른 건물 소속' 구역에 소속 건물·자리와 함께 나온다 — 바로 채용할 수는 없고
       스카우트 제의비를 내고 데려와야 한다. 나머지 장수 50명은 위쪽 후보 목록에 선다.
       (현민 님 2026-12-04: "다른 그룹에서 일하는 장수는 채용이 아니라 스카우트 제의로
        버튼 다르게 해서 보여줘" · "위촉오군웅 다른 그룹에는 4명씩 일하게 해줘") */
    const rivals = rivalWorkerSet(business);
    const candidates = CHARACTERS.filter(person => person.role && !DRAW_ONLY_MANAGERS.has(person.name)
      && !(person.name === "노식" && openingNosikReserved(business))
      && person.name !== "서하" && !isRecruitBlocked(person.name) && !isStoryFigureOnlyCharacter(person.name) && !rivals.has(person.name));
    const hiredPeople = [...hiredNames].map(personOf);
    /* 스토리로 알바 합류한 인물(서하)은 점장 채용 목록에서 뺀다 — 같은 사람이 두 번 들어가지 않게. */
    const staffHired = hiredStaffNames(business);
    const remaining = candidates.filter(person => person.name !== "황보숭" && !hiredNames.has(person.name) && !staffHired.has(person.name));
    /* 스카우트 대상 — 세력 순서(위·촉·오·군웅)대로 건물주·점장 자리를 붙여 모은다. */
    const scoutTargets = [];
    for (const group of rivalGroups(business)) {
      for (const member of group.members) {
        const person = personOf(member.name);
        if (!person || person.name === "황보숭" || (person.name === "노식" && openingNosikReserved(business)) || DRAW_ONLY_MANAGERS.has(person.name) || isNamhwaScoutLocked(person.name) || hiredNames.has(person.name) || staffHired.has(person.name)) continue;
        scoutTargets.push({person, post: member.post, employer: member.rival.name, faction: group.faction});
      }
    }

    for (const [name, post] of Object.entries(NAMHWA_SCOUT_ROLES)) {
      if (!hiredNames.has(name) && !staffHired.has(name)) {
        scoutTargets.push({person: personOf(name), post, employer: "남화 막걸리", faction: "군웅", namhwa: true, locked: true});
      }
    }
    /* 2026-12-21 #51502 — 남화 본사 점장 2명(장수 CHARACTERS). 미채용이면 스카우트 제의 대상으로 보여 준다. */
    for (const name of namhwaManagerNames(business)) {
      const person = personOf(name);
      if (!person || hiredNames.has(name) || staffHired.has(name)) continue;
      scoutTargets.push({person, post: RIVAL_STAFF_POST, employer: NAMHWA_BUILDING_NAME, faction: "군웅", namhwa: true, locked: false,
        rivalSpot: rivalPostOf(business, name)});
    }

    if (!hiredNames.has("황보숭") && !staffHired.has("황보숭")) {
      const partner = personOf("황보숭");
      scoutTargets.push({person: partner, post: "인사과장", employer: "남화 막걸리",
        faction: "군웅", namhwa: true, locked: false, storyPartner: true,
        rivalSpot: rivalPostOf(business, partner.name)});
    }

    /* 매장 줄 [채용]에서 들어왔으면 어느 매장 어느 자리를 채울지 맨 위에 적어 둔다 —
       채용·뽑기를 마치면 그 자리에 바로 앉히고 직원 관리로 돌아간다. */
    /* 상점에서 산 SSR — 소유 목록에만 두고, 여기서 [합류]를 눌러야 직원이 된다(퀘스트 자동 완료 방지). */
    const ownedSsr = [...DRAW_ONLY_MANAGERS].filter(name => ownedSsrCharacter(business, name));
    if (ownedSsr.length) {
      body.append(node("h3", "상점에서 산 SSR — 합류 대기", "ssr-heading"));
      const ownedList = node("div", "", "ssr-owned-list");
      for (const name of ownedSsr) {
        const person = personOf(name);
        const hired = hiredNames.has(name);
        const row = node("div", "", "ssr-owned-row" + (hired ? " is-joined" : ""));
        row.setAttribute("data-ssr-owned", name);
        row.append(portrait(person));
        const text = node("div", "", "ssr-owned-text");
        text.append(node("strong", name), node("small", hired
          ? "합류 완료 — 직원 관리에서 매장에 배치하세요"
          : "상점 보유 · [합류]를 누르면 점장 후보가 됩니다"));
        row.append(text);
        if (!hired) {
          const join = button("합류", () => joinOwnedSsr(name));
          join.classList.add("ssr-join-btn");
          join.type = "button";
          join.setAttribute("data-ssr-join", name);
          join.setAttribute("aria-label", name + " 합류 — 상점에서 산 SSR을 직원 명단에 합류");
          row.append(join);
        }
        ownedList.append(row);
      }
      body.append(ownedList);
    }
    body.append(node("h3", "SSR 캐릭터", "ssr-heading"));
    const featured = node("div", "", "ssr-featured");
    featured.setAttribute("role", "group");
    featured.setAttribute("aria-label", "SSR 캐릭터 — 뽑기 전용과 퀘스트 합류");
    for (const name of SSR_SHOWCASE_MANAGERS) {
      const person = personOf(name);
      const owned = ownedSsrCharacter(business, name);
      const hired = hiredNames.has(name);
      /* 조조처럼 뽑기 추첨 풀(DRAW_ONLY_MANAGERS)에는 없고 스토리 퀘스트로만 합류하는 SSR —
         SSR 목록·미리보기 카드에는 세우되 '뽑기로만 가능' 대신 '퀘스트 합류'로 적는다(2026-12-20). */
      const questOnly = !DRAW_ONLY_MANAGERS.has(name);
      const tile = node("button", "", "ssr-tile" + (questOnly ? " is-quest" : ""));
      tile.type = "button";
      tile.setAttribute("data-ssr-tile", name);
      tile.setAttribute("aria-label", name + " SSR · 전 소속 " + person.faction + " · "
        + (hired ? "합류 완료" : questOnly ? "퀘스트로 합류 · 뽑기에서는 나오지 않음"
          : owned ? "상점 보유 · 합류 대기" : "뽑기로만 가능") + " · 프로필 보기");
      tile.append(node("span", (hired || owned) ? "SSR · 보유" : "SSR", "ssr-tag"),
        portrait(person), node("strong", name),
        node("span", "전 소속 · " + person.faction, "ssr-faction"),
        node("small", hired ? "합류 완료" : questOnly ? "퀘스트 합류"
          : owned ? "상점 보유 · 합류 가능" : "뽑기로만 가능"));
      tile.addEventListener("click", () => openProfile(name, tile));
      featured.append(tile);
    }
    body.append(featured);
    if (hirePendingPost) body.append(hirePostTargetBar());

    body.append(hiredPortraits("채용한 점장", hiredPeople, "data-hired-manager", portrait,
      (person, thumb) => openProfile(person.name, thumb)));
    const candidateCount = node("p", "점장 뽑기 후보 " + managerDrawPool(business).length + "명 · 1명당 " + (MANAGER_DRAW_PRICE / 10000) + "만 원 고정"
      + " · 보유 현금 " + formatWon(business.cash), "panel-status");
    candidateCount.setAttribute("data-manager-candidate-count", "");
    body.append(candidateCount, hiringWarning());
    renderStaffDraw(business, body, true);
    body.append(node("p", "채용한 장수는 직원 관리에서 매장마다 점장으로 배치합니다.", "panel-section-note"));

    if (!remaining.length) {
      body.append(node("p", "일반 채용 가능한 점장이 없습니다.", "panel-section-note"));
      /* scoutGroup은 스스로 body에 붙인다 — 돌려주는 값이 없어 append로 감싸면 "undefined"가 찍힌다. */
      if (scoutTargets.length) scoutGroup(scoutTargets, business);
      return;
    }
    const grid = node("div", "", "hire-grid");
    for (const person of remaining) {
      grid.append(hireCard(person));
    }
    body.append(grid);

    /* 처음에는 펼쳐 두고 이후에는 사용자가 선택한 상태를 유지한다. */
    if (scoutTargets.length) scoutGroup(scoutTargets, business);
  }

  /* 다른 위·촉·오·군웅 건물에서 일하는 장수 — 카드마다 소속 건물과 자리(건물주·점장)를
     붙이고 [채용] 대신 [스카우트 제의] 버튼을 그린다. 세력마다 4명씩인 것을 위에 적는다. */
  function scoutGroup(people, business) {
    const head = node("button", "", "scout-toggle");
    head.type = "button";
    head.setAttribute("data-scout-toggle", "");
    head.setAttribute("aria-expanded", scoutOpen ? "true" : "false");
    head.setAttribute("aria-controls", "scout-body");
    const label = node("span", "다른 건물 소속 · 스카우트 " + people.length + "명", "scout-toggle-label");
    const state = node("span", scoutOpen ? "접기" : "보기", "scout-toggle-state");
    head.append(label, state);
    body.append(head);

    const wrap = node("div", "", "scout-body");
    wrap.id = "scout-body";
    wrap.hidden = !scoutOpen;
    head.addEventListener("click", () => {
      scoutOpen = !scoutOpen;
      head.setAttribute("aria-expanded", scoutOpen ? "true" : "false");
      state.textContent = scoutOpen ? "접기" : "보기";
      wrap.hidden = !scoutOpen;
    });

    wrap.append(node("p", "지금은 경쟁 건물에서 일합니다. 제의를 받아들이면 내 점장 후보가 되고, "
      + "비어 있는 자리는 아직 채용하지 않은 장수 한 명이 대신 들어갑니다. · 스카우트 제의비 = 채용비 × 1.5배", "panel-section-note"));
    const counts = new Map();
    for (const item of people) if (!item.namhwa) counts.set(item.faction, (counts.get(item.faction) || 0) + 1);
    const tally = node("p", "", "scout-tally");
    tally.setAttribute("aria-label", "세력별 근무 인원");
    for (const faction of RIVAL_GROUP_ORDER) {
      const wTotal = rivalBoard(business).filter(r => r && r.faction === faction).reduce((sum, r) => sum + rivalWorkerNames(r).length, 0);
      const chip = node("span", faction + " 점장 " + (counts.get(faction) || 0) + " · 직원 " + wTotal, "scout-tally-chip");
      chip.setAttribute("data-scout-faction", faction);
      tally.append(chip);
    }
    const namhwaCount = namhwaWorkerNames(business).length;
    const namhwaManagerCount = namhwaManagerNames(business).length;
    if (namhwaCount || namhwaManagerCount) {
      const chip = node("span", "남화 막걸리 본사 점장 " + namhwaManagerCount + " · 직원 " + namhwaCount, "scout-tally-chip");
      chip.setAttribute("data-scout-faction", "남화 막걸리");
      chip.setAttribute("data-scout-namhwa-managers", String(namhwaManagerCount));
      chip.setAttribute("data-scout-namhwa-workers", String(namhwaCount));
      tally.append(chip);
    }
    wrap.append(tally);
    const grid = node("div", "", "hire-grid scout-grid");
    for (const item of people.filter(item => !item.namhwa)) {
      grid.append(hireCard(item.person, {scout: true, employer: item.employer, post: item.post}));
    }
    if (grid.childElementCount) wrap.append(grid);
    const namhwaPeople = people.filter(item => item.namhwa);
    if (namhwaPeople.length) {
      wrap.append(node("h3", "남화 막걸리", "ssr-heading"),
        node("p", "회장과 세 임원은 제의 잠김 · 황보숭은 스토리 조력자입니다.", "panel-section-note"));
      const namhwaGrid = node("div", "", "hire-grid scout-grid");
      for (const item of namhwaPeople) {
        const card = hireCard(item.person, {scout: item.locked || Boolean(item.rivalSpot), employer: item.employer, post: item.post});
        if (item.storyPartner) {
          card.append(node("p", "남화 막걸리 · 인사과장 · 스토리 조력자", "hire-affiliation"));
        }
        namhwaGrid.append(card);
      }
      wrap.append(namhwaGrid);
    }
    body.append(wrap);
  }

  function hireCard(person, options = {}) {
    const scout = options.scout === true;
    /* 진급 등급 색 — 카드 테두리·바탕을 등급 색(rankup.css 「등급 색」 블록)으로 물들인다. */
    const grade = rankUpGradeOf(getBusiness(), person.name);
    const card = node("div", "", (scout ? "hire-card is-scout" : "hire-card") + " rank-card " + rankUpClass(grade));
    card.setAttribute("data-rank", String(grade));
    card.setAttribute("data-rank-title", rankUpLabel(grade));
    const chairmanCard = person.name === "남화노선";
    if (chairmanCard) card.classList.add("namhwa-chairman-s");
    const top = node("div", "", "hire-top");

    const face = node("button", "", "hire-face");
    face.type = "button";
    face.setAttribute("aria-label", person.name + " 프로필 보기");
    face.append(portrait(person));
    face.addEventListener("click", () => openProfile(person.name, face));

    top.append(face);

    /* 카드 아래줄 — [채용]과 [이력서 보기]를 나란히 둔다(좁은 화면은 위아래로 쌓임).
       채용은 예전처럼 바로 채용, 이력서 보기는 그 사람 프로필 팝업을 연다.
       다른 건물 소속 사장는 [채용] 대신 보랏빛 [스카우트 제의] — 누르면 조건을 먼저 보여 준다. */
    const actions = node("div", "", "hire-actions");
    let mini;
    if (scout) {
      const employer = options.employer || "경쟁 건물";
      const post = options.post || "";
      const locked = isNamhwaScoutLocked(person.name);
      mini = node("button", locked ? "스카우트 제의 · 잠김" : "스카우트 제의", "hire-mini hire-scout");
      mini.type = "button";
      mini.disabled = locked;
      mini.setAttribute("data-scout", person.name);
      mini.setAttribute("data-scout-building", employer);
      mini.setAttribute("aria-label", person.name + " 스카우트 제의 · " + [employer, post].filter(Boolean).join(" ")
        + " · " + (locked ? "잠김" : formatWon(scoutFee(person))));
      if (!locked) mini.addEventListener("click", () => openScoutOffer(person, mini));
    } else {
      mini = node("button", "채용 · " + formatWon(recruitmentCost(person, "manager")), "hire-mini");
      mini.type = "button";
      mini.setAttribute("data-hire", person.name);
      mini.setAttribute("aria-label", person.name + " 채용 · " + formatWon(recruitmentCost(person, "manager")));
      mini.addEventListener("click", () => {
        const business = getBusiness();
        if (person.name === "서하" || isNamhwaScoutLocked(person.name) || DRAW_ONLY_MANAGERS.has(person.name) || business.employees.includes(person.name)) return;
        if (business.cash < recruitmentCost(person, "manager")) { update("현금이 부족합니다."); return; }
        /* 매장 줄 [채용]에서 들어왔으면 방금 뽑은 장수를 그 매장 그 자리에 바로 앉힌다. */
        const target = hirePendingPost;
        business.cash -= recruitmentCost(person, "manager");
        business.employees.push(person.name);
        const placed = placeHiredAt(person.name, target);
        hirePendingPost = null;
        onChange();
        /* 첫 채용이면 초반 가이드가 사람 보는 법을 한마디 한다. */
        guide("hire");
        if (placed) {
          open("staff", {message: placed, storeFocus: target.label});
          if (person.name === "노식") ensureWonsuHireReward(business);
          return;
        }
        message = person.name + " 채용 완료";
        if (person.name === "노식") ensureWonsuHireReward(business);
        render();
      });
    }

    const resume = resumeButton(person.name, person.name + " 이력서 보기 · 프로필과 능력치",
      trigger => openProfile(person.name, trigger));
    actions.append(mini, resume);

    const meta = node("button", "", "hire-meta");
    meta.type = "button";
    meta.setAttribute("aria-label", person.name + " 프로필 보기");
    const nameRow = node("div", "", "hire-name-row");
    nameRow.append(node("strong", person.name), node("span", rankUpLabel(grade), "hire-rank-chip " + rankUpClass(grade)));
    meta.append(nameRow);
    // 설명란 — 세력 글자 대신 작은 세력 마크, 그리고 직업은 "전 ○○" 한 글자로 쓴다.
    const sub = node("small", "", "hire-sub");
    const markHTML = factionMarkSVG(person.faction);
    if (markHTML) sub.innerHTML = markHTML;
    const role = roleParts(person.role);
    const roleLabel = node("span", "", "hire-role");
    if (role.former) roleLabel.append(node("b", role.former, "role-former"));
    if (role.rest) roleLabel.append(document.createTextNode((role.former ? " " : "") + role.rest));
    sub.append(roleLabel);
    meta.append(sub);
    meta.addEventListener("click", () => openProfile(person.name, meta));

    const equipped = famousEquipped(getBusiness(), person.name);
    if (equipped) {
      const foot = node("div", "", "hire-foot");
      foot.append(meta, hireItemBadge(person, equipped));
      card.append(top, foot);
    } else {
      card.append(top, meta);
    }
    /* 스카우트 카드에만 — 지금 어느 건물에서 어떤 자리로 일하는지 한 줄로 붙인다
       (예: `Wei 타워 · 건물주`, `Shu 빌딩 · 점장`). */
    if (scout) {
      const employer = options.employer || "경쟁 건물";
      const post = options.post || "";
      const affiliation = node("p", [employer, post].filter(Boolean).join(" · "), "hire-affiliation");
      affiliation.setAttribute("data-employer", employer);
      affiliation.setAttribute("data-post", post);
      card.append(affiliation);
    }
    card.append(node("small", "월급 " + managerPay(person) / 10000 + "만 원", "hire-pay"), actions);
    return card;
  }

  /* 카드마다 붙는 [이력서 보기] — 누르면 그 사람 프로필 팝업이 열린다.
     점장 카드는 openProfile, 직원 카드는 openStaffProfile로 연결해 넘긴다. */
  function resumeButton(name, label, onOpen) {
    const resume = node("button", "이력서 보기", "hire-resume");
    resume.type = "button";
    resume.setAttribute("data-resume", name);
    resume.setAttribute("aria-label", label);
    resume.addEventListener("click", () => onOpen(resume));
    return resume;
  }

  /* 카드 이름·설명 오른쪽의 작은 명물 썸네일 — 장착한 명물이 있을 때만 그린다.
     등급 테두리로 전설·희귀·일반을 가리고, 누르면 그 장수 프로필로 간다. */
  function hireItemBadge(person, equipped) {
    const badge = node("button", "", "hire-item g-" + famousGradeClass(equipped.grade));
    badge.type = "button";
    badge.setAttribute("data-item-of", person.name);
    badge.setAttribute("aria-label", person.name + " 명물 " + equipped.name + " · " + equipped.grade + " · 프로필 열기");
    badge.title = equipped.name + " · " + equipped.grade;
    const image = document.createElement("img");
    image.src = famousItemImage(equipped);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    badge.append(image);
    badge.addEventListener("click", () => openProfile(person.name, badge));
    return badge;
  }

  /* ---------------------------------------------------------
     직원 관리 — 맨 위칸이 「내가 뽑은 직원」 명단이다. 사람마다 [퇴사]·[월급인상]·[진급]
     세 버튼이 붙고, 그 아래에 매장별 점장·부점장·알바 배치가 이어진다.
     (현민 님 2026-12-03: "직원관리에서 나오는창 위칸에는 내가뽑은 직원 나오게 해주고
      퇴사 월급인상 직급변경 으로 버튼 바꿔줄래")
     --------------------------------------------------------- */

  /* 명단 한 줄에 필요한 것만 모은다 — 장수(점장 채용)와 일반인(직원 채용)을 한 순서로 섞는다. */
  function staffRoster(business) {
    const stores = staffableStoreList(business);
    const postOf = name => {
      for (const store of stores) {
        if (!name) break;
        if (store.manager === name) return {rank: "manager", post: storeLabelOf(business, store) + " 점장"};
        if (viceManagerOf(store) === name) return {rank: "vice", post: storeLabelOf(business, store) + " 부점장"};
      }
      return null;
    };
    const candidates = candidateIndex();
    const entries = [];
    for (const name of (Array.isArray(business.employees) ? business.employees : [])) {
      const person = personOf(name);
      const post = postOf(name);
      entries.push({
        name, character: true, person,
        job: roleText(person.role) || "직업 미정",
        rank: post ? post.rank : "staff",
        post: post ? post.post : "대기 중",
        waiting: !post,
      });
    }
    for (const person of namedStaffList(business)) {
      if (!person?.name) continue;
      const candidate = candidates.get(person.name) || null;
      const sprite = person.sprite || candidate?.sprite || "";
      const image = candidate?.image
        || (sprite ? (/^(\.?\/)?assets\//.test(sprite) || /^https?:/.test(sprite) ? sprite : "assets/ambient/" + sprite) : "");
      const post = postOf(person.name);
      const floor = Number(person.floor) || 0;
      const lotIndex = lotOfPerson(person);
      const secretary = business.secretary?.name === person.name;
      entries.push({
        name: person.name, character: false, person: candidate, sprite, image,
        job: candidate?.job || candidate?.tag || "일반인",
        rank: post ? post.rank : "staff",
        partTime: isPartTimeWorker(person.name),
        post: post ? post.post : secretary ? "사무실 비서"
          : lotIndex >= 0 ? (LOT_NAMES[lotIndex] || "부지") + " 상점 근무"
            : floor ? floor + "층 매장 근무" : "대기 중",
        waiting: !post && !secretary && !floor && lotIndex < 0,
      });
    }
    entries.sort((a, b) => (RANK_ORDER[a.rank] - RANK_ORDER[b.rank])
      || (Number(a.waiting) - Number(b.waiting))
      || a.name.localeCompare(b.name, "ko"));
    return entries;
  }

  function rosterFace(entry, className = "st-face") {
    const face = node("button", "", className);
    face.type = "button";
    face.setAttribute("aria-label", entry.name + " 프로필 보기");
    face.append(entry.character
      ? portrait(entry.person)
      : staffFace({name: entry.name, image: entry.image}));
    /* 명단 얼굴에도 같은 액세서리 — 프로필 초상 앵커로 비율을 맞춘다(작은 썸네일은 임계값 이하라 생략됨) (2026-12-19) */
    const faceImg = face.querySelector("img");
    if (faceImg && window.SGBAccessories) window.SGBAccessories.attachImage(faceImg, entry.name);
    face.addEventListener("click", () => {
      /* 매장에 나와 일하는 사람은 레벨·상태창으로, 아직 아닌 사람은 기존 프로필로 */
      if (openStatus(entry.name)) return;
      if (entry.character) { openProfile(entry.name, face); return; }
      openStaffProfile({name: entry.name, job: entry.job, image: entry.image, sprite: entry.sprite}, face);
    });

    return face;
  }

  function staffRosterRow(entry, business) {
    const row = node("div", "", "st-row is-" + entry.rank);
    row.setAttribute("data-staff", entry.name);
    if (entry.character && entry.person?.rarity === "SSR") row.classList.add("is-ssr");
    /* 퇴사 확인·진급 화면을 펼친 카드는 4칸을 다 쓰게 표시한다 — 좁은 카드 안에
       확인줄이 끼면 글자가 잘린다. */
    if (staffAction.name === entry.name && staffAction.kind) row.classList.add("is-open");

    const face = rosterFace(entry);
    const upPlan = rankUpPlan(business, entry.name);
    const grade = upPlan ? upPlan.grade : 1;
    face.classList.add(rankUpClass(grade));
    face.setAttribute("data-grade", String(grade));
    /* 알바(1급)는 예전 그대로 두고, 사원부터 왼쪽 위에 별을 붙인다. */
    if (grade >= 2) face.append(node("i", grade >= 3 ? "★" : "✦", "st-face-star"));

    const main = node("div", "", "st-main");
    const head = node("div", "", "st-head");
    head.append(node("b", entry.name, "st-name"));
    /* 이름 옆 — 직책(점장·부점장)이 있으면 직책 · 등급, 없으면 비워 둔다.
       (직책이 없는 사람은 등급을 얼굴 계급장이 이미 보여 주므로 '사원 사원'처럼 겹치지 않게) */
    const postTitle = entry.partTime ? "" : (RANK_POST_TITLES[entry.rank] || "");
    if (postTitle) head.append(node("span", postTitle + " · " + rankUpLabel(grade), "st-rank"));
    /* 등급 계급장 — 좁은 카드라 이름줄 대신 얼굴 오른쪽 아래에 붙인다.
       모자란 것이 있으면 풍선말로 이유를 적어 둔다(상태창에는 한 줄씩 자세히). */
    const gradeChip = node("span", rankUpLabel(grade), "st-face-grade " + rankUpClass(grade));
    if (upPlan && upPlan.maxed) gradeChip.title = rankUpLabel(grade) + " · 진급 맥시멈";
    else if (upPlan && !upPlan.ready) gradeChip.title = rankUpLabel(upPlan.next) + "까지 · " + rankUpMissingLines(upPlan).join(" · ");
    else if (upPlan) gradeChip.title = rankUpLabel(upPlan.next) + " 진급할 수 있습니다";
    face.append(gradeChip);
    if (upPlan) face.setAttribute("aria-label", entry.name + " 프로필 보기 · 등급 " + rankUpLabel(grade));
    main.append(head);
    main.append(node("small", ["Lv." + staffLevelOf(business, entry.name), entry.job, entry.post]
      .filter(Boolean).join(" · "), "st-meta"));

    const salary = salaryOf(business, entry.name);
    const morale = moraleOf(business, entry.name);
    main.append(node("small", "월급 " + formatWon(salary)
      + (morale > 0 ? " · 사기 +" + Math.round(morale * 100) + "%" : " · 사기 보통"), "st-pay"));

    const actions = node("div", "", "st-actions");
    const fireLocked = isStoryStaffDismissLocked(entry.name);
    const fire = node("button", fireLocked ? "해고 잠김" : "해고", "st-btn is-fire");
    fire.type = "button";
    fire.disabled = fireLocked;
    fire.setAttribute("aria-label", entry.name + (fireLocked ? " 해고 잠김 · 스토리 인물" : " 해고"));
    if (fireLocked) fire.title = "스토리 인물은 해고할 수 없습니다.";
    fire.addEventListener("click", () => {
      if (fireLocked) return;
      const open_ = staffAction.name === entry.name && staffAction.kind === "fire";
      staffAction = {name: open_ ? "" : entry.name, kind: open_ ? "" : "fire"};
      render();
    });

    const plan = salaryRaisePlan(business, entry.name);
    const raise = node("button", "월급인상", "st-btn");
    raise.type = "button";
    raise.disabled = !plan.affordable;
    raise.setAttribute("aria-label", entry.name + " 월급인상 · " + formatWon(plan.from) + "에서 "
      + formatWon(plan.to) + "로 · 인상분 " + formatWon(plan.cost) + (plan.affordable ? "" : " · 현금 부족"));
    raise.title = "인상분 " + formatWon(plan.cost) + "원을 지급합니다";
    raise.addEventListener("click", () => {
      const result = raiseSalary(business, entry.name);
      staffAction = {name: "", kind: ""};
      if (!result.ok) { update("현금이 부족합니다 · 인상분 " + formatWon(result.cost) + "원 필요"); return; }
      update(entry.name + " 월급 " + formatWon(result.from) + " → " + formatWon(result.to)
        + " · 인상분 " + formatWon(result.cost) + " 지급"
        + (result.capped ? " · 사기 최대" : " · 사기 +" + Math.round(result.moraleAfter * 100) + "%"));
    });

    /* [진급] — 누르면 이 카드 안에 「지금 등급 → 다음 등급」과 진급 조건이 펼쳐진다(2026-12-17 현민 님).
       "직책변경 버튼 점장 부점장 직원 선택이 아니고 진급 레벨업 나오는 걸로 보면 어떨까?
        진급 조건 나오고 완료돼면 진급 가능하게"
       · 예전에는 조건을 다 채워야만 [승급]이 생겼고 [직책변경]은 점장·부점장 자리를 골랐다.
         이제 그 둘을 [진급] 하나로 합친다 — 조건은 늘 보이고, 다 채우면 그 자리에서 진급한다.
       · 점장·부점장 자리(직책)는 이 카드가 아니라 아래 「매장 배치」에서 바꾼다. */
    const rankup = node("button", "진급", "st-btn is-rankbtn" + (upPlan && upPlan.ready ? " is-rankup" : ""));
    rankup.type = "button";
    rankup.setAttribute("data-staff-rankup", entry.name);
    rankup.setAttribute("aria-label", entry.name + " 진급 · 지금 " + rankUpLabel(grade)
      + (upPlan && upPlan.maxed ? " · 최고 등급"
        : " · 다음 " + rankUpLabel(upPlan ? upPlan.next : grade)
          + (upPlan && upPlan.ready ? " · 조건을 다 채웠습니다" : " · 조건 미달")));
    rankup.title = upPlan && upPlan.ready
      ? rankUpLabel(upPlan.next) + rankUpParticle(rankUpLabel(upPlan.next), "으로", "로") + " 진급할 수 있습니다"
      : "진급 조건을 봅니다";
    rankup.addEventListener("click", () => {
      const open_ = staffAction.name === entry.name && staffAction.kind === "rankup";
      staffAction = {name: open_ ? "" : entry.name, kind: open_ ? "" : "rankup"};
      render();
    });

    actions.append(fire, raise, rankup);
    main.append(actions);

    if (!fireLocked && staffAction.name === entry.name && staffAction.kind === "fire") {
      main.append(staffFireConfirm(entry));
    }

    row.append(face, main);
    /* 진급 화면은 얼굴·이름 **위**에 펼친다(2026-12-18 현민 님: "진급 버튼 누르면 … 캐릭터
       아래쪽으로 뜨게 돼 있는데, 이거를 위쪽으로 좀 바꿔줄 수 있을까" · "점장, 부점장 이렇게
       써 있는데, 위로"). 예적엔 카드 아래에 붙였고, 이제 사다리(알바·사원·대리·과장·부점장·점장)가
       얼굴 위에 온다. 카드 전체 폭을 쓰는 규칙(.st-rankupbox flex:1 0 100%)은 그대로라
       한 불에 넓게 쓸이고, 좁은 화면에서도 조건이 한 줄씩 떨어진다. */
    if (staffAction.name === entry.name && staffAction.kind === "rankup") {
      row.insertBefore(staffRankupPanel(entry), row.firstChild);
    }
    return row;
  }

  /* 퇴사 확인 — 한 번 더 누르게 해서 잘못 누른 손을 막는다. */
  function staffFireConfirm(entry) {
    const box = node("div", "", "st-confirm");
    box.append(node("p", entry.name + " 님을 해고할까요? 매장 배치와 월급 기록도 함께 지워지고 되돌릴 수 없습니다.",
      "st-confirm-text"));
    const yes = node("button", "해고 확정", "st-btn is-fire");
    yes.type = "button";
    yes.setAttribute("data-staff-fire", entry.name);
    yes.addEventListener("click", () => {
      let result; window.SGBEnergy.runAction(getBusiness(),"staff",()=>{result=dismissStaff(getBusiness(),entry.name);},onChange); if(!result)return;
      staffAction = {name: "", kind: ""};
      if (!result.ok) { update(result.reason === "storyLocked" ? "서하는 해고할 수 없습니다." : entry.name + " 님을 명단에서 찾지 못했습니다."); return; }
      update(entry.name + " 님 해고 완료"
        + (result.released.length ? " · " + result.released.join(" · ") + "가 비었습니다" : " · 비어 있던 자리는 없습니다"));
    });
    const no = node("button", "취소", "st-btn");
    no.type = "button";
    no.addEventListener("click", () => { staffAction = {name: "", kind: ""}; render(); });
    box.append(yes, no);
    return box;
  }

  /* 진급 화면 — 카드 안에서 「지금 등급 → 다음 등급」, 진급 단계(사다리), 조건 한 줄씩 ✓/✗을
     보여 주고, 조건을 다 채우면 [진급하기]가 열려 그 자리에서 등급이 오른다(2026-12-17 현민 님).
       "직책변경 버튼 점장 부점장 직원 선택이 아니고 진급 레벨업 나오는 걸로 보면 어떨까?
        진급 조건 나오고 완료돼면 진급 가능하게"
     · 조건은 상태창 승급 카드와 같은 계산(rankUpPlan)을 쓰므로 두 화면 숫자가 늘 같다.
       레벨 · 월급인상 누적 횟수 · 현금 · 시장 재료(품목·수량) — 진급하면 현금·재료가 실제로 빠진다.
     · 사다리 끝은 사람마다 다르다 — 일반·장각은 사장(5), 남화노선만 회장(6) (2026-12-16).
     · 점장·부점장 자리(직책)는 여기가 아니라 아래 「매장 배치」에서 바꾼다(등급과 별개 축).
     · 진급한 뒤에도 이 화면을 접지 않는다 — 다음 등급에 무엇이 모자란지 바로 이어서 보인다.
     · 2026-12-17 디자인 다듬기 — 「진급 알바 → 사원」과 사다리가 같은 말을 두 번 하던 머리줄을
       사다리 한 줄 + 상태 칩(「진급 가능」·「2개 모자람」)으로 합치고, 조건 목록 아래에 또 길게
       적히던 「조건 미달 · 모자람: …」 문장을 걷어냈다(조건 줄의 ✗가 이미 같은 말을 한다).
       보상은 「급여 배율 / 예상 월급」 두 줄로, 조건은 왼쪽 이름 · 오른쪽 수치로 줄을 맞췄다. */
  function staffRankupPanel(entry) {
    const business = getBusiness();
    const plan = rankUpPlan(business, entry.name);
    const box = node("div", "", "st-rankbox st-rankupbox");
    box.setAttribute("data-rankup-panel", entry.name);
    if (!plan) return box;

    const mulText = value => "×" + Number(value).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    const missing = rankUpMissingLines(plan);

    /* 머리 한 줄 — [진급] · 사다리(지나온 등급 은빛 ✓, 지금 등급은 등급색 알약, 다음 등급 점선) · 상태 칩 */
    const head = node("div", "", "st-rankup-head");
    head.append(node("b", "진급", "st-rankup-word"));
    const ladder = node("div", "", "ru-ladder");
    for (let step = 1; step <= plan.max; step += 1) {
      if (step > 1) ladder.append(node("span", "→", "ru-arrow"));
      ladder.append(node("span", rankUpLabel(step), "ru-step " + rankUpClass(step)
        + (step === plan.grade ? " is-now"
          : step < plan.grade ? " is-done"
            : (step === plan.next ? " is-next" : " is-far"))));
    }
    head.append(ladder);
    /* 최고 등급일 때는 칩을 달지 않는다 — 바로 아래 ru-max 줄이 「최고 등급」을 이미 말한다(중복 제거). */
    if (!plan.maxed) {
      const chip = node("span", missing.length ? missing.length + "개 모자람" : "진급 가능",
        "st-rankup-chip" + (missing.length ? " is-short" : " is-ready"));
      /* 모자란 내역은 조건 줄의 ✗가 이미 보여 준다 — 칩에는 개수만 쓰고 자세한 말은 설명으로만 붙인다. */
      if (missing.length) chip.title = "모자람 · " + missing.join(" · ");
      head.append(chip);
    }
    box.append(head);

    const close = node("button", "닫기", "ru-btn");
    close.type = "button";
    close.setAttribute("data-rankup-close", entry.name);
    close.addEventListener("click", () => { staffAction = {name: "", kind: ""}; render(); });
    /* 캡션은 옅은 회색 한 줄 — 직책은 아래 「매장 배치」에서 바꾼다는 것만 조용히 알린다. */
    const note = node("p", "직책(점장·부점장)은 아래 「매장 배치」에서 바꿉니다.", "st-rankup-note");

    if (plan.maxed) {
      /* 한 줄로 끝난다 — 「여기서 더 오르지 않습니다」는 「진급은 여기까지입니다」와 같은 말이라 뺐다. */
      box.append(node("p", rankUpLabel(plan.grade) + " · 진급은 여기까지입니다(최고 등급).", "ru-max"));
      const maxActions = node("div", "", "ru-actions");
      const top = node("button", "최고 등급", "ru-btn is-go");
      top.type = "button";
      top.disabled = true;
      top.setAttribute("data-rankup-max", entry.name);
      top.setAttribute("aria-label", entry.name + " " + rankUpLabel(plan.max) + " · 최고 등급");
      maxActions.append(top, close);
      box.append(maxActions, note);
      return box;
    }

    /* 다음 등급 보너스 — 왼쪽 이름 / 오른쪽 수치 두 줄. 「원 · 능력치 +4」처럼 어색하게
       줄바꿈되지 않도록 한 줄에 한 항목만 둔다. */
    const bonus = node("div", "", "ru-bonus");
    bonus.append(node("small", "다음 등급 보너스", "ru-bonus-cap"));
    const bonusRow = (label, value) => {
      const line = node("div", "", "ru-bonus-row");
      line.append(node("span", label, "ru-bonus-k"));
      line.append(node("b", value, "ru-bonus-v"));
      bonus.append(line);
    };
    bonusRow("급여 배율", mulText(plan.salaryMul) + " → " + mulText(plan.nextSalaryMul));
    bonusRow("예상 월급", formatWon(plan.salaryNext) + (plan.nextStatAdd ? " · 능력치 +" + plan.nextStatAdd : ""));
    box.append(bonus);

    /* 진급 조건 — 왼쪽에 ✓/✗ + 조건명, 오른쪽에 지금 값 / 목표 값.
       재료는 시장 단가를 오른쪽 끝에 작은 회색 글씨로 붙여 한 줄에 들어가게 한다. */
    const req = plan.req;
    const list = node("ul", "", "ru-req");
    const row = (ok, label, value, hint, action) => {
      const item = node("li", "", ok ? "is-ok" : "is-no");
      const left = node("span", "", "ru-left");
      left.append(node("i", ok ? "✓" : "✗", "ru-tick"));
      left.append(node("span", label, "ru-label"));
      const right = node("span", "", "ru-right");
      right.append(node("b", value, "ru-value"));
      if (hint) right.append(node("small", hint, "ru-note"));
      item.append(left, right);
      /* 2026-12-18 현민 님: "만약에 재료가 모자라면 재료 끝에 오른쪽 끝에 재료 구입이라고
         버튼 떠갖고 바로 구입할 수 있게 창 띄워 주는 거." — 모자란 재료 줄에만
         오른쪽 끝 [재료 구입]을 달고, 누르면 부족분을 바로 사는 작은 창이 뜬다. */
      if (action) { item.classList.add("is-buyable"); item.append(action); }
      list.append(item);
    };
    row(plan.levelOk, "레벨", "Lv." + plan.level + " / Lv." + req.level);
    /* 월급인상 누적이 모자랄 때 그 줄 오른쪽 끝 [월급인상] — 누르면 바로 인상하는 창이 뜬다
       (2026-12-18 현민 님: "월급 인상 누적 모자라면 바로 창 띄워서 우측에 버튼 하나 만들어서"). */
    let raiseBtn = null;
    if (!plan.raisesOk) {
      raiseBtn = node("button", "월급인상", "ru-buy");
      raiseBtn.type = "button";
      raiseBtn.setAttribute("data-rank-raise", entry.name);
      raiseBtn.setAttribute("aria-label", entry.name + " 월급인상 · 모자란 " + (req.raises - plan.raises) + "회 채우기");
      raiseBtn.addEventListener("click", () => openRankSalaryRaise(entry.name));
    }
    row(plan.raisesOk, "월급인상 누적", plan.raises + " / " + req.raises + "회", "", raiseBtn);
    row(plan.cashOk, "현금", formatWon(plan.cash) + " / " + formatWon(req.cash));
    for (const item of plan.items) {
      const have = Number(item.have) || 0;
      const ok = have >= item.qty;
      let buyBtn = null;
      if (!ok) {
        buyBtn = node("button", "재료 구입", "ru-buy");
        buyBtn.type = "button";
        buyBtn.setAttribute("data-rank-buy", entry.name + "·" + item.key);
        buyBtn.setAttribute("aria-label", item.name + " " + (item.qty - have) + "개 사기");
        buyBtn.addEventListener("click", () => openRankIngredientBuy(entry.name, item.key));
      }
      row(ok, "재료 · " + item.name, have + " / " + item.qty + "개",
        "시장 " + formatWon(item.unit) + "/개", buyBtn);
    }
    box.append(list);

    /* 조건을 다 채웠을 때만 — 진급하면 무엇이 빠져나가는지 한 줄로. 모자랄 때는 칩과 ✗가 말한다. */
    if (plan.ready) {
      box.append(node("p", "진급하면 현금 " + formatWon(req.cash) + "과 재료 "
        + plan.items.length + "종이 빠져나갑니다.", "ru-ready"));
    }

    const actions = node("div", "", "ru-actions");
    /* 2026-12-18 현민 님: "그럼 좌측에는 재료 사러 가기는 없어져도 되겠네." —
       모자란 재료 줄마다 [재료 구입]이 생겼으니 아래 큰 버튼은 뺀다. */

    const go = node("button", plan.ready ? "진급하기" : "조건 미달", "ru-btn is-go");
    go.type = "button";
    go.disabled = !plan.ready;
    go.setAttribute("data-rankup-go", entry.name);
    go.setAttribute("aria-label", entry.name + " " + rankUpLabel(plan.next) + " 진급"
      + (plan.ready ? " · 현금 " + formatWon(req.cash) + " · 재료 "
        + plan.items.map(item => item.name + " " + item.qty + "개").join(", ")
        : " · " + missing.join(" · ")));
    go.addEventListener("click", () => {
      const result = rankUpPromote(getBusiness(), entry.name);
      if (!result.ok) {
        if(result.reason==="energy"){update("에너지가 부족합니다");return;}
        if (result.reason === "max") update("최고 등급입니다 · " + rankUpLabel(rankUpMaxGrade(entry.name)) + "에서 더 오르지 않습니다.");
        else update("아직 조건이 모자랍니다 · " + rankUpMissingLines(result.plan).join(" · "));
        return;
      }
      /* 진급한 카드는 그대로 펼쳐 둔다 — 바로 다음 등급의 진급 조건이 이어진다. */
      update(entry.name + " " + rankUpLabel(result.from) + " → " + rankUpLabel(result.to) + " 진급!"
        + " · 월급 " + formatWon(result.salaryBefore) + " → " + formatWon(result.salaryAfter)
        + " · 현금 " + formatWon(result.cash) + " 차감 · 재료 "
        + result.items.map(row_ => row_.name + " " + row_.qty + "개").join(", "));
    });
    actions.append(go);
    box.append(actions, note);
    return box;
  }

  /* 재료 구입 창 — 진급 조건에서 모자란 재료 줄의 [재료 구입]이 부른다(2026-12-18 현민 님).
     "만약에 재료가 모자라면 재료 끝에 오른쪽 끝에 재료 구입이라고 버튼 떠갖고
      바로 구입할 수 있게 창 띄워주는 거."
     · 부족한 만큼만, 시장 단가 그대로 계산해 수량·단가·총액을 한 화면에 보여 준다.
     · [구입]은 buyIngredient 한 곳만 부른다 — 시장 화면·진급 계산과 같은 현금·창고를 쓴다.
     · 산 뒤에는 진급 화면을 다시 그려 그 줄이 ✓로 바뀌고, 부족하면 창 안에 그대로 남는다. */
  function openRankIngredientBuy(staffName, itemKey) {
    const base = INGREDIENTS.find(x => x.key === itemKey);
    const plan = rankUpPlan(getBusiness(), staffName);
    const need = plan ? plan.items.find(x => x.key === itemKey) : null;
    if (!base || !need) return;
    const missing = Math.max(0, Math.round(Number(need.qty) || 0) - Math.round(Number(need.have) || 0));
    if (!missing) { update("재료가 이미 충분합니다."); return; }
    const unit = Math.max(0, Number(base.unit) || 0);
    const cost = unit * missing;

    const dlg = node("dialog", "", "ru-buy-dialog");
    dlg.setAttribute("aria-label", base.name + " 재료 구입");
    const head = node("div", "", "ru-buy-head");
    head.append(node("b", "재료 구입", "ru-buy-title"), node("span", staffName, "ru-buy-who"));
    const nameLine = node("p", "", "ru-buy-line");
    nameLine.append(node("strong", base.name, "ru-buy-name"),
      node("span", "부족 " + missing + "개 · 1개 " + formatWon(unit), "ru-buy-sub"));
    const totalLine = node("p", "", "ru-buy-total");
    totalLine.append(node("span", "구입 금액"), node("b", formatWon(cost), "ru-buy-cost"));
    const cashLine = node("p", "", "ru-buy-cash");
    cashLine.textContent = "보유 현금 " + formatWon(getBusiness().cash);
    const warn = node("p", "", "ru-buy-warn");
    warn.hidden = true;

    const yes = node("button", "구입", "ru-buy-yes");
    yes.type = "button";
    yes.disabled = getBusiness().cash < cost;
    if (yes.disabled) { warn.hidden = false; warn.textContent = "현금이 " + formatWon(cost - getBusiness().cash) + " 모자랍니다."; }
    yes.addEventListener("click", () => {
      const result = buyIngredient(base, missing);
      if (!result.ok) {
        warn.hidden = false;
        warn.textContent = "현금이 부족합니다 — " + formatWon(cost) + " 필요, 보유 " + formatWon(getBusiness().cash) + ".";
        return;
      }
      dlg.close();
      if (dlg.isConnected) dlg.remove();
      update(base.name + " " + missing + "개 구입 · " + formatWon(result.cost) + " 차감");
      render();
    });
    const no = node("button", "닫기", "ru-buy-no");
    no.type = "button";
    no.addEventListener("click", () => { dlg.close(); if (dlg.isConnected) dlg.remove(); });

    const acts = node("div", "", "ru-buy-actions");
    acts.append(no, yes);
    dlg.append(head, nameLine, totalLine, cashLine, warn, acts);
    document.body.append(dlg);
    dlg.showModal();
  }

  /* 월급인상 창 — 진급 조건의 「월급인상 누적」이 모자랄 때 그 줄 [월급인상]이 부른다(2026-12-18).
     카드 아래 [월급인상] 버튼과 같은 raiseSalary 를 부르므로 인상 폭(10%)·비용·사기·누적 횟수가
     모두 한 곳에서 계산된다. 인상한 뒤에는 진급 화면을 다시 그려 그 줄 숫자가 올라간다. */
  function openRankSalaryRaise(staffName) {
    const business = getBusiness();
    const plan = salaryRaisePlan(business, staffName);
    const req = rankUpPlan(business, staffName);
    const dlg = node("dialog", "", "ru-buy-dialog");
    dlg.setAttribute("aria-label", staffName + " 월급인상");
    const head = node("div", "", "ru-buy-head");
    head.append(node("b", "월급인상", "ru-buy-title"), node("span", staffName, "ru-buy-who"));
    const nameLine = node("p", "", "ru-buy-line");
    nameLine.append(node("strong", formatWon(plan.from) + " → " + formatWon(plan.to), "ru-buy-name"),
      node("span", req ? "월급인상 누적 " + req.raises + " / " + req.req.raises + "회" : "10% 인상", "ru-buy-sub"));
    const totalLine = node("p", "", "ru-buy-total");
    totalLine.append(node("span", "인상분 한 달치"), node("b", formatWon(plan.cost), "ru-buy-cost"));
    const cashLine = node("p", "", "ru-buy-cash");
    cashLine.textContent = "보유 현금 " + formatWon(business.cash)
      + (plan.capped ? " · 사기 최대" : " · 사기 +" + Math.round(plan.moraleAfter * 100) + "%");
    const warn = node("p", "", "ru-buy-warn");
    warn.hidden = true;
    if (!plan.affordable) {
      warn.hidden = false;
      warn.textContent = "현금이 " + formatWon(plan.cost - business.cash) + " 모자랍니다.";
    }
    const yes = node("button", "인상", "ru-buy-yes");
    yes.type = "button";
    yes.disabled = !plan.affordable;
    yes.addEventListener("click", () => {
      const result = raiseSalary(getBusiness(), staffName);
      if (!result.ok) {
        warn.hidden = false;
        warn.textContent = "현금이 부족합니다 — " + formatWon(result.cost) + " 필요";
        return;
      }
      dlg.close();
      if (dlg.isConnected) dlg.remove();
      update(staffName + " 월급 " + formatWon(result.from) + " → " + formatWon(result.to)
        + " · 인상분 " + formatWon(result.cost) + " 지급 · 월급인상 " + result.raises + "회째");
      render();
    });
    const no = node("button", "닫기", "ru-buy-no");
    no.type = "button";
    no.addEventListener("click", () => { dlg.close(); if (dlg.isConnected) dlg.remove(); });
    const acts = node("div", "", "ru-buy-actions");
    acts.append(no, yes);
    dlg.append(head, nameLine, totalLine, cashLine, warn, acts);
    document.body.append(dlg);
    dlg.showModal();
  }

  /* 매장 목록 — 층 매장과 부지 매장을 같은 모양({store, label})으로 모은다.
     직원 관리의 매장 줄과 [채용] 뒤 자동 배치가 같은 목록을 보도록 한곳에 둔다. */
  function storeRefs(business) {
    return [
      ...business.floors.map((floor, index) => ({store: floor, label: (index + 1) + "층 · " + (floor.shop || "매장")}))
        .filter(entry => storeIsOpen(entry.store)),
      /* 부지 상점도 같은 목록에 넣는다 — 예전 방식으로 점장을 붙여 지은 부지 매장과
         2026-12-14부터 점장 1명·직원 1명을 두는 소형 건물 모두. */
      ...business.lots.flatMap((lot, index) => lot?.shop
        ? [{store: lot, label: LOT_NAMES[index] + " · " + lot.shop}] : []),
    ];
  }

  /* [채용]을 누른 그 매장 그 자리로 방금 뽑은 장수를 앉힌다.
     드롭다운으로 직접 배치할 때와 같은 규칙 — 한 사람이 두 매장·두 자리를 겸하지 않게
     다른 매장의 점장·부점장과 이 매장의 반대 자리를 먼저 비운다.
     그 매장이 그사이 사라졌으면(철거·미개업) 앉히지 않고 빈 문자열을 돌려준다. */
  function placeHiredAt(name, target) {
    if (!name || !target) return "";
    const stores = storeRefs(getBusiness());
    const entry = stores.find(item => item.store === target.store)
      || stores.find(item => item.label === target.label);
    if (!entry) return "";
    const store = entry.store;
    for (const other of stores) {
      if (other.store === store) continue;
      if (other.store.manager === name) other.store.manager = "";
      if (viceManagerOf(other.store) === name) other.store.viceManager = "";
    }
    let post;
    if (target.role === "vice") {
      if (store.manager === name) store.manager = "";
      store.viceManager = name;
      post = "부점장";
    } else {
      if (viceManagerOf(store) === name) store.viceManager = "";
      store.manager = name;
      post = "점장";
      notifyWonsuPlaced(getBusiness(), name);
    }
    /* 점장 자리는 대리 등급부터 — 새로 앉힌 사람의 등급을 최소 대리로 맞춘다. */
    const gradeUp = rankUpEnsurePostGrade(getBusiness(), name, target.role === "vice" ? "vice" : "manager");
    return entry.label + " " + post + "으로 " + name + " 채용 및 배치 완료!"
      + (gradeUp.changed ? " (" + rankUpLabel(gradeUp.grade) + " 등급으로 시작)" : "");
  }

  /* 매장 줄의 [채용] — 채용할 자리를 기억해 두고 점장 채용 화면을 연다. */
  function openHireForPost(store, role, label) {
    hirePendingPost = {store: store, role: role, label: label};
    open("hire");
  }

  function renderStaff(business) {
    normalizePayroll(business);
    const roster = staffRoster(business);
    const vacantFloors = business.floors
      .map((floor, index) => ({floor, level: index + 1}))
      .filter(entry => !storeIsOpen(entry.floor));

    body.append(node("h3", "내가 뽑은 직원 " + roster.length + "명", "panel-section-title"));
    if (!roster.length) {
      body.append(node("p", "아직 뽑은 직원이 없습니다. 점장 채용에서 장수를, 직원 채용에서 일반인을 뽑으면 여기에 한 사람씩 나옵니다.", "panel-status"));
      const empty = node("div", "", "actions");
      empty.append(button("점장 채용 열기", () => open("hire")), button("직원 채용 열기", () => open("staffHire")));
      if (vacantFloors.length) {
        empty.append(button("건물 관리에서 개업", () => open("bld", {floor: vacantFloors[0].level})));
      }
      body.append(empty);
    } else {
      body.append(node("p", "점장 채용·직원 채용에서 뽑은 이름 있는 직원입니다. 얼굴을 누르면 레벨·상태창이 열리고, 한 사람씩 해고·월급인상·진급을 할 수 있습니다. 이름 없이 숫자로 모집한 알바는 아래 「일반 직원(알바)」에서 봅니다.", "panel-section-note"));
      for (const [title, group] of [
        ["점장 · 부점장", roster.filter(entry => entry.character)],
        ["직원 · 알바", roster.filter(entry => !entry.character)],
      ]) {
        if (!group.length) continue;
        body.append(node("h3", title + " " + group.length + "명", "panel-section-title"));
        const list = node("div", "", "st-roster");
        for (const entry of group) list.append(staffRosterRow(entry, business));
        body.append(list);
      }
      const payTotal = roster.reduce((sum, entry) => sum + salaryOf(business, entry.name), 0);
      body.append(node("p", "월급 합계 " + formatWon(payTotal)
        + " · 월급을 올리면 인상분 한 달치를 지금 지급하고, 그만큼 그 직원의 사기가 올라 맡은 매장 매출이 오릅니다.", "rev-note"));
    }

    const stores = storeRefs(business);

    body.append(node("h3", "매장 배치", "panel-section-title"));
    body.append(node("p", "얼굴을 누르면 직원 정보를 볼 수 있습니다. 아래에서 점장과 부점장을 선택하고 − / +로 직원과 알바 수를 따로 조절하세요. 한 사람이 점장·부점장 두 자리를 겸하거나 두 매장을 맡을 수는 없고, 부점장을 두면 인기와 매출이 오릅니다. 대기 직원·알바 합계 "
      + staffTotals(business).waiting + "명.", "panel-section-note"));
    const byName = new Map(roster.map(entry => [entry.name, entry]));
    const placementRows = [...stores].sort((a, b) =>
      business.floors.indexOf(b.store) - business.floors.indexOf(a.store));
    for (const {store, label} of placementRows) body.append(storeStaffRow(store, label, business, stores, byName));
    const smallCount = business.lots.filter(lotIsSmallBuilding).length;
    if (smallCount) {
      body.append(node("p", "부지 상점 " + smallCount + "채는 점장 1명·직원 1명을 배치할 수 있습니다(부점장 없음). 아무도 붙이지 않으면 지금처럼 무인으로 돌고, 점장·직원을 두면 레벨·사기만큼 정산이 오릅니다.", "panel-section-note"));
    }
    if (vacantFloors.length) {
      body.append(button("미분양 " + vacantFloors.length + "칸 건물 관리에서 개업",
        () => open("bld", {floor: vacantFloors[0].level})));
    }

    const now = staffTotals(business);
    body.append(node("h3", "직원·알바 합계", "panel-section-title"));
    body.append(node("p", "이름 없이 모집한 인원은 알바로 집계합니다.", "panel-section-note"));
    const countLine = node("p", "총 " + now.total + "명 · 매장 배치 " + now.assigned + "명 · 대기 "
      + now.waiting + "명", "panel-status staff-count-line");
    countLine.setAttribute("data-staff-count", "");
    body.append(countLine);
    body.append(button("직원 채용 열기", () => open("staffHire")));

    /* [채용]에서 뽑아 배치하고 돌아왔으면 그 매장 줄을 화면 안으로 데려온다.
       위쪽 완료 안내 문구가 보이는 자리에 있으면 그대로 둔다. */
    if (staffFocusLabel) {
      const label = staffFocusLabel;
      staffFocusLabel = "";
      const target = [...body.querySelectorAll("[data-store-label]")]
        .find(el => el.getAttribute("data-store-label") === label);
      if (target) window.requestAnimationFrame(() => {
        if (!target.isConnected) return;
        const box = body.getBoundingClientRect();
        const row = target.getBoundingClientRect();
        if (row.top >= box.top + 4 && row.bottom <= box.bottom - 4) return;
        target.scrollIntoView({block: "nearest"});
      });
    }
  }

  /* 한 매장 줄 — 윗줄은 매장 이름과 점장·부점장 드롭다운, 아랫줄은 배치 알바 수와 − / + 버튼.
     한 사람이 다른 매장의 점장·부점장을 겸하면 그 자리를 먼저 비운 뒤 이 자리에 앉힌다. */
  const collapsedStores = new WeakSet();
  function storeStaffRow(store, label, business, stores, byName) {
    const item = node("div", "", "panel-row store-row");
    item.setAttribute("data-store-label", label);
    const head = node("div", "", "store-head");
    const text = node("div", "", "store-title");
    const titleBar = node("div", "", "placement-heading");
    const chart = node("button", "", "placement-mode");
    chart.type = "button";
    const syncChart = () => {
      const visible = !collapsedStores.has(store);
      item.setAttribute("data-chart", String(visible));
      chart.textContent = visible ? "계통도 접기 ▴" : "계통도 펼치기 ▾";
      chart.setAttribute("aria-expanded", String(visible));
      chart.setAttribute("aria-label", label + " " + chart.textContent);
    };
    chart.addEventListener("click", () => {
      closePostPicker();
      if (collapsedStores.has(store)) collapsedStores.delete(store);
      else collapsedStores.add(store);
      syncChart();
    });
    syncChart();
    titleBar.append(node("strong", label));
    item.append(titleBar);
    const level = business.floors.indexOf(store) + 1;
    /* 2026-12-14 — 부지 상점은 점장 1명·직원 1명만 서고 부점장 자리가 없다. */
    const lotIndex = (Array.isArray(business.lots) ? business.lots : []).indexOf(store);
    const isLot = lotIndex >= 0;
    const workers = isLot ? staffOnLot(business, lotIndex) : (level ? staffOnFloor(business, level) : []);
    const team = node("div", "", "placement-team");
    function member(role, name, empty = "미배치") {
      const card = node("div", "", "placement-person");
      card.append(node("span", role));
      const entry = byName.get(name);
      if (entry) card.append(rosterFace(entry, "placement-face hired-thumb"));
      else card.append(node("span", name ? name[0] : "–", "placement-face"));
      card.append(node("b", name || empty));
      team.append(card);
    }
    member("점장", store.manager);
    if (!isLot) member("부점장", viceManagerOf(store));
    for (const worker of workers) {
      if (worker.name !== store.manager && worker.name !== viceManagerOf(store))
        member(byName.get(worker.name)?.partTime ? "알바" : "직원", worker.name);
    }
    const extra = storeStaffOf(store) - workers.length;
    if (extra > 0) member("알바", "", extra + "명");
    else if (team.childElementCount === (isLot ? 1 : 2)) member("직원", "");
    text.append(team, chart);
    item.append(text);
    const controls = node("div", "", "store-controls");
    item.append(controls);
    function postPicker(title, current, choose) {
      const trigger = node("button", "", "post-choice");
      trigger.type = "button";
      trigger.setAttribute("aria-label", label + " " + title + " 선택 · " + (current || "미배치"));
      trigger.setAttribute("aria-expanded", "false");
      trigger.append(node("span", current || "미배치"), node("span", "▾"));
      trigger.addEventListener("click", () => {
        const wasOpen = activePostPicker?.trigger === trigger;
        closePostPicker();
        if (wasOpen) return;
        const list = node("div", "", "post-options");
        list.setAttribute("role", "group");
        list.setAttribute("aria-label", label + " " + title + " 후보");
        activePostPicker = {trigger, list};
        trigger.setAttribute("aria-expanded", "true");
        const candidates = [...business.employees].sort((a, b) =>
          Number(!!byName.get(b)?.waiting) - Number(!!byName.get(a)?.waiting));
        for (const name of ["", ...candidates]) {
          const option = node("button", "", "post-option");
          option.type = "button";
          option.setAttribute("aria-pressed", String(name === current));
          const face = node("span", "", "post-icon");
          const entry = byName.get(name);
          if (!name) face.textContent = "–";
          else {
            const image = entry && !entry.character ? staffFace(entry) : portrait(entry?.person || personOf(name));
            image.addEventListener("error", () => { face.textContent = name[0]; });
            face.append(image);
          }
          option.append(face, node("span", name || "미배치", "post-name"));
          if (name && entry) option.append(node("span", entry.post, "post-work"));
          if (name === current) option.append(node("span", "✓", "post-tick"));
          option.addEventListener("click", () => {
            closePostPicker();
            trigger.focus({preventScroll:true});
            if (name !== current && window.SGBEnergy.payAction(business,["staff","floor1","floor2"])) choose(name);
          });
          list.append(option);
        }
        head.append(list);
        list.scrollIntoView({block:"nearest"});
      });
      return trigger;
    }

    const clearOtherPost = (name, keep) => {
      if (!name) return;
      for (const other of stores) {
        if (other.store === keep) continue;
        if (other.store.manager === name) other.store.manager = "";
        if (viceManagerOf(other.store) === name) other.store.viceManager = "";
      }
    };

    const managerSelect = postPicker("점장", store.manager || "", name => {
      let vacated = "";
      if (name) {
        const before = stores.find(other => other.store !== store && other.store.manager === name);
        if (before) vacated = " · " + before.label + " 점장 자리는 비었습니다";
        clearOtherPost(name, store);
        if (name === viceManagerOf(store)) store.viceManager = "";
      }
      store.manager = name;
      if (name === "노식") notifyWonsuPlaced(business, name);
      /* 점장 자리는 대리 등급부터 — 앉힐 때 최소 등급을 함께 맞춘다. */
      const gradeUp = name ? rankUpEnsurePostGrade(business, name, "manager") : {changed: false};
      update(name ? name + " 점장 배치 완료" + vacated
        + (gradeUp.changed ? " · 등급은 " + rankUpLabel(gradeUp.grade) + "부터입니다" : "")
        : "점장 배치를 해제했습니다.");
    });
    managerSelect.classList.add("post-select");
    const managerPair = node("div", "", "post-pair");
    managerPair.append(node("span", "점장", "post-caption"), managerSelect);
    head.append(managerPair);

    const viceSelect = isLot ? null : postPicker("부점장", viceManagerOf(store) || "", name => {
      if (name) {
        clearOtherPost(name, store);
        if (name === store.manager) store.manager = "";
      }
      store.viceManager = name;
      update(name ? name + " 부점장 배치 완료 · 이 층 인기와 매출이 올랐습니다" : "부점장 배치를 해제했습니다.");
    });
    if (viceSelect) {
      viceSelect.classList.add("post-select", "vice-select");
      const vicePair = node("div", "", "post-pair");
      vicePair.append(node("span", "부점장", "post-caption"), viceSelect);
      head.append(vicePair);
    }
    controls.append(head);

    const counts = node("div", "", "placement-counts");
    function group(part) {
      const title = part ? "알바" : "직원";
      /* 부지 상점 — 직원 자리 1칸. 이름 있는 직원이 서면 그 사람이, 아니면 이름 없이 센 알바가 선다. */
      if (isLot) {
        const count = Math.min(LOT_STAFF_SLOTS, storeStaffOf(store));
        const free = staffTotals(business).waiting;
        const row = node("div", "", "staff-assign");
        row.append(node("span", "배치 직원 " + count + "명 / " + LOT_STAFF_SLOTS + "명", "staff-assign-label"));
        for (const change of [-1, 1]) {
          const add = change > 0;
          const step = node("button", add ? "+" : "−", "staff-step");
          step.type = "button";
          step.setAttribute("aria-label", label + " 배치 직원" + (add ? " 늘리기" : " 줄이기"));
          step.disabled = add ? count >= LOT_STAFF_SLOTS || !free : !count;
          step.addEventListener("click", () => {
            let ok=false; window.SGBEnergy.runAction(business,"staff",()=>{ok=add ? addLotStaff(business, store, lotIndex) : removeLotStaff(business, store, lotIndex);},onChange);
            if (!ok) return;
            update(label + " " + (add ? "직원 1명 배치" : "직원 1명 대기 전환"));
          });
          row.append(step);
        }
        counts.append(row);
        /* 부지 상점도 층 매장 내부처럼 [자동 배치] — 비어 있는 점장·직원 자리만 채운다
           (2026-12-14 현민 님 "왼쪽 부지도 직원 점장 자동 배치 버튼 만들어줘").
           점장 1명·직원 1명을 두는 소형 건물에만 붙인다(예전 방식 부지 매장은 그대로). */
        if (lotIsSmallBuilding(store)) {
          const auto = node("button", "점장·직원 자동 배치");
          auto.type = "button";
          auto.setAttribute("data-lot-auto", "");
          auto.setAttribute("aria-label", label + " 점장·직원 자동 배치");
          auto.style.cssText = "margin-top:7px;width:100%;min-height:30px;padding:0 10px;"
            + "border:1px solid var(--line);border-radius:8px;background:#fdf6e6;color:var(--ink);"
            + "font:800 12px/1 var(--font-sans);cursor:pointer;touch-action:manipulation;";
          auto.addEventListener("click", () => {
            const result = autoAssignLotStaff(lotIndex);
            update(result.message);
          });
          counts.append(auto);
        }
        return;
      }
      const match = p => Boolean(byName.get(p.name)?.partTime) === part;
      const assigned = workers.filter(match);
      const count = assigned.length + (part ? Math.max(0, extra) : 0);
      const waiting = waitingNamedStaff(business);
      const next = level && waiting.find(match);
      const free = staffTotals(business).waiting;
      const anonymous = part && free > waiting.length;
      const row = node("div", "", "staff-assign");
      row.append(node("span", "배치 " + title + " " + count + "명", "staff-assign-label"));
      for (const change of [-1, 1]) {
        const add = change > 0;
        const step = node("button", add ? "+" : "−", "staff-step");
        step.type = "button";
        step.setAttribute("aria-label", label + " 배치 " + title + (add ? " 늘리기" : " 줄이기"));
        step.disabled = add ? !free || (!next && !anonymous) : !count;
        step.addEventListener("click", () => {
          const person = add ? next : (part && extra > 0 ? null : assigned.at(-1));
          if (person) {
            let ok=false; window.SGBEnergy.runAction(business,["staff","floor"+level],()=>{ok=moveNamedStaff(business,person,add?level:0);},onChange); if(!ok)return;
          } else {
            if (!part || (add ? !anonymous : extra <= 0)) return;
            store.staffAssigned = storeStaffOf(store) + change;
          }
          update(label + " " + title + (add ? " 1명 배치" : " 1명 대기 전환"));
        });
        row.append(step);
      }
      counts.append(row);
    }
    group(false);
    if (!isLot) group(true);
    controls.append(counts);
    return item;
  }

  /* ---------------------------------------------------------
     직원 채용 — 점장 채용과 같은 얼굴 카드 그리드.
     (현민 님: "직원 채용에서, 직원 채용도 점장 채용처럼 하면 얼굴 쭉 나와서 거기서 채용할 수 있게끔.")
     후보는 길거리·매장에서 보는 일반인(SD 스프라이트) 전체다. 카드에서 채용하면
     아래 window.SGBHire.hireStaff와 같은 함수로 들어가 business.namedStaff에 기록되고,
     staffCount·staffAssigned가 함께 올라가 매장 안에 그 사람이 실제로 선다.
     --------------------------------------------------------- */

  /* 일반인 목록 — ambient.js가 내보내는 window.SGBPed(길거리 일반인 16명)를 먼저 쓰고,
     다른 일반인 파일(normal-characters.js·promo-girls.js·student-girls.js·sd-citizens-extra.js)이
     이 페이지에 실려 있으면 eventGroup이 "일반인"인 사람만 이름이 겹치지 않게 합친다.
     아직 실리지 않은 파일은 조용히 건너뛴다(에러 없음). */
  const STAFF_EXTRA_POOLS = [
    () => (typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : null),
    () => (typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : window.PROMO_GIRLS || null),
    () => (typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : window.STUDENT_GIRLS || null),
    () => window.CITIZENS_EXTRA || null,
  ];

  function staffCandidates() {
    const list = [];
    const seen = new Set();
    const add = candidate => {
      if (!candidate || !candidate.name || DRAW_ONLY_MANAGERS.has(candidate.name) || seen.has(candidate.name)) return;
      seen.add(candidate.name);
      list.push(candidate);
    };
    /* 1) 길거리 일반인 — sprite는 파일명이라 매장 안(interior.js)이 assets/ambient/를 앞에 붙인다 */
    const peds = window.SGBPed && Array.isArray(window.SGBPed.characters) ? window.SGBPed.characters : [];
    for (const person of peds) {
      add({
        name: person.name,
        job: person.job || "",
        tag: person.tag || "일반인",
        bio: person.bio || "",
        stats: civilianStats(person),
        sprite: person.sprite || "",
        image: person.sprite ? "assets/ambient/" + person.sprite : "",
        lines: Array.isArray(person.lines) ? person.lines : null,
      });
    }
    /* 2) 다른 일반인 목록 — sprite는 SD 이미지 전체 경로(assets/sd-…/이름.webp) */
    for (const poolOf of STAFF_EXTRA_POOLS) {
      let pool = null;
      try { pool = poolOf(); } catch { pool = null; }
      if (!Array.isArray(pool)) continue;
      for (const person of pool) {
        if (!person || !person.name) continue;
        if (person.eventGroup && person.eventGroup !== "일반인") continue;
        const sd = person.sdImage || person.portraitImage || "";
        add({
          name: person.name,
          job: person.job || person.subCategory || "",
          tag: person.eventGroup || person.subCategory || "일반인",
          bio: person.bio || "",
          stats: civilianStats(person),
          sprite: sd,
          image: sd,
          profileImage: person.usePortraitInProfile ? person.portraitImage || "" : "",
          lines: null,
        });
      }
    }
    return list;
  }

  function hiredStaffNames(business) {
    return new Set(namedStaffList(business).map(person => person.name));
  }

  /* 기존 게임 내 채용비를 지불하면, 뽑힌 후보를 그 자리에서 채용한다. */
  function staffDrawPool(business) {
    const hired = hiredStaffNames(business);
    for (const name of business.employees) hired.add(name);
    const pool = new Map();
    for (const person of staffCandidates()) pool.set(person.name, {...person, drawRole: "일반 직원"});
    for (const person of partTimePool()) {
      if (!pool.has(person.name)) pool.set(person.name, {...partTimeCandidate(person), drawRole: "아르바이트생"});
    }
    return [...pool.values()].filter(candidate => !hired.has(candidate.name)
      && !isRecruitBlocked(candidate.name) && !rivalEmployeeSpot(business, candidate.name));
  }

  function openingNosikReserved(business) {
    return !!business && (Number(business.story?.chapter) || 1) === 1 &&
      !business.story?.nosikCoinDraw && business.guide?.seen?.openManager !== true &&
      !business.employees?.includes("노식") && !business.story?.cleared?.includes("s1-2");
  }

  function openingNosikDrawReady(business) {
    return openingNosikReserved(business) && !!business.story?.cleared?.includes("s1-1");
  }

  /* 2026-12-21 (story-1221c) — 1장 직원 뽑기 첫 1회 확정으로 '서하'가 나온다.
     노식 점장 배치(s1-8) 보상으로 받은 직원 뽑기 코인으로 돌리는 첫 코인 뽑기에서만
     확정 등장한다(42d8280 노식 첫 코인 확정과 같은 패턴).
     · 서하는 characters.js 의 STORY_RECRUIT_ONLY_CHARACTERS 라 일반 랜덤·스카우트 풀에는 없다.
     · 뽑은 뒤에는 story.seohaCoinDraw = true 로 남기고 namedStaff 에 대기 상태(place:false)로
       넣는다 — s1-10(서하를 알바 자리에 앉히기)을 플레이어가 직접 충족하게. */
  function openingSeohaReserved(business) {
    return !!business && (Number(business.story?.chapter) || 1) === 1 &&
      !business.story?.seohaCoinDraw &&
      !(Array.isArray(business.namedStaff) && business.namedStaff.some(person => person && person.name === "서하"));
  }

  function openingSeohaDrawReady(business) {
    return openingSeohaReserved(business) && !!business.story?.cleared?.includes("s1-8");
  }

  function managerDrawPool(business) {
    const unavailable = rivalWorkerSet(business);
    for (const name of business.employees) unavailable.add(name);
    for (const name of hiredStaffNames(business)) unavailable.add(name);
    /* 가이드 전용 인물(남화노선)과 스토리 캐릭터(남화 그룹)는 뽑기 풀에 절대 넣지 않는다
       — characters.js의 GUIDE_ONLY_CHARACTERS · STORY_* 목록. 해금 뒤에도 채용으로만 합류한다. */
    return CHARACTERS.filter(person => person.role && !isStoryPoolBlocked(person.name)
      && !(person.name === "노식" && openingNosikReserved(business)) && !unavailable.has(person.name));
  }

  function drawMachineArt(art, managers, artworkKey = "stage") {
    const rim = managers ? "#b06a4a" : "#c0714c";
    const sheen = managers ? "#e8b98d" : "#eda87e";
    const dark = managers ? "#7d4229" : "#8d4a2c";
    const colors = [["#ffe6a1","#e98d3b"],["#ffbeda","#e6679c"],["#c9f6d6","#44a789"],
      ["#b3eeff","#489acc"],["#e5c8ff","#905bc5"],["#ffd4b1","#d77665"],["#ddf797","#79a84b"]];
    const ball = (index, cls) => {
      const [bright, deep] = colors[index];
      return '<g class="'+cls+'"><g transform="scale(1.3)"><circle r="15.5" fill="url(#dr-cap-'+index+')" stroke="#3a2415" stroke-width="1.8"/>' +
        '<path d="M-14.7 1.2Q0 6.9 14.7 1.2C13.9 9 8.6 14.5 0 14.5S-13.9 9-14.7 1.2Z" fill="url(#dr-cap-bottom-'+index+')"/>' +
        '<path d="M-14.8 1.15Q0 7.1 14.8 1.15" fill="none" stroke="#3a2415" stroke-width="1.45"/>' +
        '<path d="M-12.9 2.7Q0 7.3 12.9 2.7" fill="none" stroke="#fffbe5" stroke-width=".68" opacity=".78"/>' +
        '<path d="M-12-3.5Q-10.2-9-4.5-10.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".81"/>' +
        '<ellipse cx="-4.6" cy="-7.1" rx="5.3" ry="2.05" transform="rotate(-26 -4.6 -7.1)" fill="#fffdf1" opacity=".9"/>' +
        '<path d="M6.5 10.5Q9.1 9.8 10.5 7" stroke="#fff5e0" stroke-width="1" stroke-linecap="round" fill="none" opacity=".55"/></g></g>';
    };
    const gradients=colors.map(([p,q],i)=>
      '<radialGradient id="dr-cap-'+i+'" cx="30%" cy="23%" r="82%"><stop stop-color="#fff8e7"/><stop offset=".35" stop-color="'+p+'"/><stop offset="1" stop-color="'+q+'"/></radialGradient>' +
      '<linearGradient id="dr-cap-bottom-'+i+'" x2=".58" y2="1"><stop stop-color="'+p+'"/><stop offset=".33" stop-color="'+q+'"/><stop offset="1" stop-color="'+q+'" stop-opacity=".8"/></linearGradient>').join("");
    const bolts=[[126,255],[234,255],[126,305],[234,305]].map(([x,y])=>
      '<circle cx="'+x+'" cy="'+y+'" r="3.2" fill="url(#dr-chrome)" stroke="#6b4522" stroke-width="1"/><path d="M'+(x-1.4)+' '+(y+.7)+'l2.8-1.4" stroke="#4a3020" stroke-width=".8"/>').join("");
    /* 돔 아래쪽만 도톰하게 — 큼직한 볼(반지름 15.5×1.3 ≈ 20) 12개를 아래에서부터
       3·4·5로 쌓았고, 위로 갈수록 양 끝이 살짝 내려앉게(y를 키워) 곡선을 주어
       둥근 유리 안에 자연스럽게 쌓인 더미로 보이게 했다. 22개로 꽉 채우면 답답하고
       9개는 허전해, 2026-12-06 현민 님 "전에서 조금만 늘려줘"에 맞춰 12개로 정했고
       돔 위쪽 유리(위 1/3)는 비워 두었다. 좌표는 돔 유리 안쪽(clip)에 볼이 온전히
       들어가는지 계산해 뽑은 값이다(정지 화면에서 유리 밖으로 나간 볼 없음).
       [x, y, 줄, 줄 안 순서] */
    const packed = [
      [140.5,197,0,0],[178,197,0,1],[215.5,197,0,2],
      [121.75,164.5,1,0],[159.25,162,1,1],[196.75,162,1,2],[234.25,164.5,1,3],
      [104.5,134,2,0],[141,128.5,2,1],[178,126.5,2,2],[215,128.5,2,3],[251.5,134,2,4],
    ];
    const markup='<svg class="dr-automaton-svg" viewBox="0 0 360 365" aria-hidden="true">' +
      '<defs><clipPath id="dr-inner-glass"><path d="M127 37C94 58 78 88 78 127c0 48 31 83 76 98h49c47-15 79-52 79-98 0-41-18-70-51-90Z"/></clipPath>' +
      '<linearGradient id="dr-case" x2="1" y2=".16"><stop stop-color="'+dark+'"/><stop offset=".12" stop-color="'+rim+'"/><stop offset=".27" stop-color="'+sheen+'"/><stop offset=".58" stop-color="'+rim+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>' +
      '<linearGradient id="dr-chrome" x2=".07" y2="1"><stop stop-color="#fff9e6"/><stop offset=".23" stop-color="#f2dbaf"/><stop offset=".48" stop-color="#c9a067"/><stop offset=".51" stop-color="#faf7e7"/><stop offset=".7" stop-color="#e6c48c"/><stop offset="1" stop-color="#8a5c30"/></linearGradient>' +
      '<radialGradient id="dr-glass" cx="38%" cy="30%" r="75%"><stop stop-color="#fff8e0" stop-opacity=".5"/><stop offset=".55" stop-color="#f7e3b8" stop-opacity=".6"/><stop offset="1" stop-color="#dfae70" stop-opacity=".7"/></radialGradient>' +
      '<linearGradient id="dr-reflect" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".83"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="dr-slot" x2="0" y2="1"><stop stop-color="#2a1a0f"/><stop offset="1" stop-color="#6a4526"/></linearGradient>' +
      '<linearGradient id="dr-token" x2="1" y2="1"><stop stop-color="#ffe8a9"/><stop offset=".37" stop-color="#ffcd62"/><stop offset=".61" stop-color="#eaa750"/><stop offset="1" stop-color="#af6342"/></linearGradient>'+gradients+'</defs>' +
      '<g class="dr-automaton"><ellipse cx="183" cy="347" rx="101" ry="12" fill="#3d2412" opacity=".5"/>' +
      '<path d="M109 238q0-16 19-20h105q18 5 18 20v86q0 20-20 21H128q-19-2-19-20Z" fill="url(#dr-case)" stroke="#3a2415" stroke-width="4"/>' +
      '<path d="M114 320q20 8 44 8h50q21 0 38-8v8q-5 14-20 15h-91q-17-1-21-15Z" fill="url(#dr-chrome)" stroke="#8a5c30" stroke-width="1.7"/>' +
      '<path d="M113 242q-1-14 17-18h98q17 1 20 17v13q-67 10-135 0Z" fill="url(#dr-chrome)" stroke="#6b4522" stroke-width="2"/>' +
      '<path d="M112 246q68 9 137 0M128 256v63m103-63v61" stroke="'+sheen+'" stroke-width="2" fill="none" opacity=".72"/>' +
      '<path d="M51 128C51 83 79 45 122 26c14-7 99-7 114 0 43 19 71 57 71 102 0 49-36 93-87 105h-82c-51-12-87-56-87-105Z" fill="#c98b4b" opacity=".2"/>' +
      '<path d="M60 127C60 85 86 48 126 32c16-7 91-7 107 0 40 16 66 53 66 95 0 50-36 91-85 103h-69c-49-12-85-53-85-103Z" fill="url(#dr-glass)" stroke="#8a5c30" stroke-width="3"/>' +
      '<path d="M65 123C68 81 98 42 139 35m98 5c33 17 56 50 57 86" fill="none" stroke="#ebfaed" stroke-width="2" opacity=".83"/>' +
      '<path d="M115 30q1-10 20-13 45-8 91 0 17 4 17 13v10q-4 9-24 10h-80q-19-1-24-10Z" fill="url(#dr-chrome)" stroke="#7d5228" stroke-width="2.5"/>' +
      '<ellipse cx="180" cy="24" rx="56" ry="8" fill="#fbf2dc" stroke="#c39a5f" stroke-width="1.5"/>' +
      '<path d="M126 34q53 6 106 0m-114 7q62 8 124 0" stroke="#b7902f" stroke-width="1.25" fill="none"/>' +
      '<path d="M180 47v155" fill="none" stroke="#6b4a28" stroke-width="3.1" opacity=".77"/><path d="M181 47v155" stroke="#fdf3d9" stroke-width=".8" opacity=".7"/>' +
      '<path d="M147 221h66l-18 21v10l-13 21-13-20v-11Z" fill="url(#dr-chrome)" stroke="#6b4522" stroke-width="2"/>' +
      '<ellipse cx="180" cy="234" rx="61" ry="12" fill="url(#dr-chrome)" stroke="#6b4522" stroke-width="2"/>' +
      '<rect x="132" y="251" width="96" height="64" rx="12" fill="url(#dr-chrome)" stroke="#7d5228" stroke-width="2"/>' +
      '<path d="M155 266h50" stroke="#f9f1da" stroke-width="1.15" opacity=".8"/>' +
      '<g class="dr-coin-slot"><rect x="209.5" y="276.5" width="17" height="25" rx="5.5" fill="url(#dr-chrome)" stroke="#8a6b4a" stroke-width="1.65"/>' +
      '<rect x="215.2" y="280.5" width="5.6" height="17" rx="2.1" fill="#2a1a10" stroke="#dbc7ad" stroke-width=".7"/>' +
      '<path d="M211.5 274.5h13" stroke="#fcf4dc" stroke-width="1.4" stroke-linecap="round"/>' +
      '<text x="218" y="272" text-anchor="middle" fill="#6f5248" font-family="system-ui" font-size="4.8" font-weight="900">COIN</text></g>' +
      '<g class="dr-lever-mount"><circle cx="180" cy="289" r="21.5" fill="url(#dr-chrome)" stroke="#6b4522" stroke-width="2"/>' +
      '<circle cx="180" cy="289" r="16.7" fill="#e7cfa4" stroke="#7a5a3c" stroke-width="1.45"/>' +
      '<path d="M180 270v3m19 16h-3m-16 16v3m-19-19h3" stroke="#8a6b4a" stroke-width="1" stroke-linecap="round"/></g>' +
      '<g class="dr-lever"><path d="M165 286q15-3.1 30 0v6q-15 3.1-30 0Z" fill="url(#dr-chrome)" stroke="#4a3020" stroke-width="1.8"/>' +
      '<path d="M168 287.2q12-2.2 24 0" fill="none" stroke="#fffbeb" stroke-width="1.2"/>' +
      '<circle cx="180" cy="289" r="2.7" fill="#c79a58" stroke="#6b4522" stroke-width=".75"/></g>' +
      '<path d="M152 314q1-6 7-6h42q7 0 7 6v18q-28 7-56 0Z" fill="url(#dr-chrome)" stroke="#5e4020" stroke-width="2"/>' +
      '<rect x="158" y="313" width="44" height="16" rx="4" fill="url(#dr-slot)"/><path d="M160 327h40" stroke="#f3edd2" stroke-width="1.3"/>'+bolts+
      '<g clip-path="url(#dr-inner-glass)">'+packed.map((_,i)=>ball(i%colors.length,"dr-mix-ball")).join("")+
      '<path d="M75 126Q77 80 120 57q-25 30-30 68Zm15 28Q99 97 140 69q-30 41-38 85Z" fill="url(#dr-reflect)" opacity=".62"/>' +
      '<path d="M235 58q43 26 49 71M77 128q-1-26 17-50" fill="none" stroke="#f8ffef" stroke-width="2.3" stroke-linecap="round" opacity=".68"/></g>' +
      '</g><g class="dr-prize" visibility="hidden">'+ball(0,"dr-prize-ball")+'</g>' +
      /* 코인 그림 — 2026-12-22: CSS 동그라미 대신 직접 만든 금속 주화(점장=금화, 직원=실버·사파이어). */
      '<g class="dr-coin" visibility="hidden"><image href="assets/ui/coin-' + (managers ? "manager" : "staff") + '.webp" x="-17" y="-17" width="34" height="34"/></g></svg>';
    art.innerHTML = markup.replace(/(id="|url\(#)(dr-[\w-]+)/g, (_, open, name)=>open+artworkKey+"-"+name);
    const mix = [...art.querySelectorAll(".dr-mix-ball")];
    const prize = art.querySelector(".dr-prize");
    const coin=art.querySelector(".dr-coin");
    const lever=art.querySelector(".dr-lever");
    const moving = mix.map((el,i)=>{
      const [x,y,r,c]=packed[i];
      return {el,x,y,vx:(c%2?1:-1)*(1.05+(i%5)*.26),vy:-.8-(r%4)*.53,spin:i*37};
    });
    function stamp(p){p.el.setAttribute("transform","translate("+p.x+" "+p.y+") rotate("+p.spin+") scale(1)");}
    moving.forEach(stamp);
    return {moving, prize, coin, lever, stamp};
  }

  function playDrawMachine(stage, art, managers, status){
    const {moving,prize,coin,lever,stamp} = drawMachineArt(art,managers);
    const pick = moving[0];
    let first = null, last = null, source = null;
    const coinEnd=460, leverEnd=940, mixEnd=1820, rollEnd=2440, total=2860;
    function phase(id,text){
      if(stage.dataset.phase!==id){stage.dataset.phase=id;status.textContent=text;}
    }
    function update(now){
      if (!stage.open || stage.dataset.phase === "reveal") return;
      first ??= now;
      const elapsed=now-first;
      const dt=Math.min(2,Math.max(.1,(now-(last??now))/16.67));
      last=now;
      if(elapsed<coinEnd){
        phase("coin","코인을 넣는 중");
        const t=elapsed/coinEnd;
        const x=218+76*Math.pow(1-t,1.55), y=289-107*Math.pow(1-t,1.28);
        const flat=Math.max(.14,Math.cos(t*10)*.56+.47)*(t>.8?(1-t)*4:1);
        coin.setAttribute("visibility","visible");
        coin.setAttribute("transform","translate("+x+" "+y+") rotate("+(t*55-22)+") scale("+flat+" .87)");
        coin.setAttribute("opacity",String(Math.min(1,t*6,(1-t)*9)));
      } else if(elapsed<leverEnd){
        phase("lever","레버를 돌리는 중");
        coin.setAttribute("visibility","hidden");
        let t=(elapsed-coinEnd)/(leverEnd-coinEnd);t=t*t*(3-2*t);
        lever.setAttribute("transform","rotate("+(t*360)+" 180 289)");
      } else if(elapsed<mixEnd){
        phase("mix","캡슐이 굴러가는 중");
        lever.removeAttribute("transform");
        const mixTime=elapsed-leverEnd;
        for(const [i,p] of moving.entries()){
          p.vy += .059*dt;
          p.vx += .21*Math.cos(mixTime*.013+i)*dt;
          p.x += p.vx*dt; p.y += p.vy*dt;
          /* 캡슐 12개가 유리 안에서 부딪히며 구르도록 돔 안쪽에 맞춘 타원 */
          const cx=180, cy=131, rx=79.5, ry=72.5;
          const xx=(p.x-cx)/rx, yy=(p.y-cy)/ry, d=Math.hypot(xx,yy);
          if(d>1){
            const bx=xx/d,by=yy/d,nd=Math.hypot(bx/rx,by/ry);
            const nx=bx/rx/nd,ny=by/ry/nd,dot=p.vx*nx+p.vy*ny;
            p.x=cx+rx*bx;p.y=cy+ry*by;
            if(dot>0){p.vx-=1.85*dot*nx;p.vy-=1.85*dot*ny;}
            if(ny>.4&&p.vy>-.7) p.vy=-(1.25+(i%5)*.38);
          }
          p.spin+=p.vx*4*dt;
        }
        for(let i=0;i<moving.length;i++)for(let j=i+1;j<moving.length;j++){
          const a=moving[i],c=moving[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);
          /* 볼 지름(20.2×2 ≈ 40)만큼은 떨어지게 — 심하게 겹쳐 깜빡이지 않도록 */
          if(d>=39.5||d<.01)continue;
          const nx=dx/d,ny=dy/d,push=(39.5-d)*.42;
          a.x-=nx*push;a.y-=ny*push;c.x+=nx*push;c.y+=ny*push;
          const speed=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;
          if(speed>0){a.vx-=speed*nx;a.vy-=speed*ny;c.vx+=speed*nx;c.vy+=speed*ny;}
        }
        moving.forEach(stamp);
      } else if(elapsed<rollEnd){
        if(!source){
          source={x:pick.x,y:pick.y,spin:pick.spin};
          pick.el.setAttribute("visibility","hidden");
          prize.setAttribute("visibility","visible");
          phase("dispense","캡슐이 나왔어요!");
        }
        const t=(elapsed-mixEnd)/(rollEnd-mixEnd);
        const pts=[[0,source.x,source.y,.86],[.24,180,215,.86],[.51,180,275,.79],[.69,180,322,.79],[1,180,190,3.4]];
        let k=1;while(k<pts.length-1&&t>pts[k][0])k++;
        const a=pts[k-1],c=pts[k],g=(t-a[0])/(c[0]-a[0]),u=g*g*(3-2*g), v=i=>a[i]+(c[i]-a[i])*u;
        const behind=t>.28&&t<.60;
        prize.setAttribute("opacity",behind?".23":"1");
        prize.setAttribute("transform","translate("+v(1)+" "+v(2)+") rotate("+(source.spin+t*610)+") scale("+v(3)+")");
      } else {
        if(stage.dataset.phase!=="burst"){
          phase("burst","캡슐이 열렸어요!");
          window.SGBAudio?.sfx?.("sfx-ding",{gain:.53});
        }
        if(elapsed>=total)return;
      }
      requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  function openStaffDrawStage(label, people, managers, drawFace, trigger, onClose) {
    const stage = node("dialog", "", "draw-reveal" + (managers ? " is-manager" : ""));
    stage.setAttribute("aria-label", label + " 캡슐 결과");
    stage.dataset.phase = "coin";
    const header = node("header", "", "draw-reveal-header");
    const ribbon = node("span", managers ? "MANAGER PACK" : "STAFF PACK", "dr-ribbon");
    const title = node("h2", label + " 캡슐 오픈");
    const status = node("p", "코인을 넣는 중");
    status.setAttribute("role", "status");
    header.append(ribbon, title, status);

    const arena = node("div", "", "draw-reveal-arena");
    /* 뽑기 가게(가챠 숍) 배경 — 진열장·캡슐·따뜻한 전구·나무 카운터 (2026-12-06 현민 님
       "약간 가챠 샵처럼 꾸며줘, 뒤를") · 기계 뒤에만 깔리고 글자·버튼은 가리지 않는다. */
    const shop = node("div", "", "dr-shop");
    shop.setAttribute("aria-hidden", "true");
    shop.innerHTML =
      '<span class="dr-shop-wall"></span>' +
      '<span class="dr-lamp dr-lamp-1"></span><span class="dr-lamp dr-lamp-2"></span>' +
      '<span class="dr-shelf dr-shelf-1">' + "<i></i>".repeat(4) + '</span>' +
      '<span class="dr-shelf dr-shelf-2">' + "<i></i>".repeat(5) + '</span>' +
      '<span class="dr-shop-floor"></span>' +
      '<span class="dr-shop-crate"></span>';
    arena.append(shop);
    const fx = node("div", "", "dr-fx");
    fx.setAttribute("aria-hidden", "true");
    const motion = node("div", "", "dr-motion");
    fx.innerHTML = '<div class="dr-spark">' + "<i>✦</i>".repeat(8) + '</div>' +
      '<div class="dr-shell"><span class="dr-open-light"></span>' +
      '<i class="dr-shell-far"><span class="dr-shell-mouth"></span></i>' +
      '<i class="dr-shell-near"><span class="dr-shell-mouth"></span></i></div><b class="dr-pop">펑!</b>';
    fx.prepend(motion);
    const cards = node("div", "", "draw-reveal-cards");
    cards.dataset.count = String(people.length);
    cards.dataset.band = people.length > 6 ? "many" : people.length > 3 ? "mid" : String(people.length);
    cards.setAttribute("aria-hidden", "true");
    for (const [i, person] of people.entries()){
      const card = node("article", "", "staff-draw-card dr-person");
      card.style.setProperty("--sway", ((i % 3) - 1) * 6 + "deg");
      const spin = node("div", "", "dr-card-spin");
      const back = node("span", "✦", "dr-card-back");
      back.setAttribute("aria-hidden", "true");
      const plate = node("div", "", "dr-card-frame");
      if (managers && person.rarity === "SSR") card.classList.add("ssr-reveal");
      const picture = node("div", "", "dr-portrait");
      const face = drawFace(person);
      if (face.tagName === "IMG") face.loading = "eager";
      picture.append(face);
      const role = managers ? (person.rarity || person.faction || "점장 후보") : person.drawRole;
      plate.append(node("small", role, "dr-role"), picture);
      plate.append(node("strong", person.name, "dr-name"));
      spin.append(plate,back);
      card.append(spin);
      cards.append(card);
    }
    const display = node("div", "", "dr-display");
    const fireworks = node("div", "", "dr-fireworks");
    fireworks.setAttribute("aria-hidden","true");
    for (let i=0;i<3;i++){
      const burst = node("span", "", "dr-firework");
      burst.style.setProperty("--delay", (1010+i*105)+"ms");
      for(let j=0;j<10;j++){
        const ray=node("i");
        const turn=(j*36)+(i*9);
        ray.style.setProperty("--turn",turn+"deg");
        ray.style.setProperty("--dist",(20+((j*17+i*7)%19))+"px");
        burst.append(ray);
      }
      fireworks.append(burst);
    }
    display.append(cards, fireworks);
    arena.append(fx, display);
    const footer = node("footer", "", "draw-reveal-footer");
    const skipHint = node("p", "화면을 누르면 뽑는 장면을 건너뛰어요", "dr-skip-hint");
    const flipHint = node("p", "한 번 더 누르면 카드를 바로 볼 수 있어요", "dr-flip-hint");
    footer.append(skipHint, flipHint);
    const close = button("결과 확인", dismissResult);
    close.classList.add("dr-close");
    close.disabled = true;
    footer.append(close);
    stage.append(header, arena, footer);
    let closeTimer = 0;
    let start = null;
    /* 결과 연출도 두 단계로 건너뛴다 — 첫 탭은 뽑는 장면(기계), 두 번째 탭은 카드 뒤집기.
       2026-12-06 현민 님 "처음 한 번 눌렀을 때는 뽑는 장면이 스킵되고, 두 번 눌렀을 때는
       카드 뒤집히는 장면이 스킵되게". */
    const ssrCount = managers ? people.filter(p => p.rarity === "SSR").length : 0;
    const FLIP_MS = ssrCount ? 2350 : 1500;
    let flipSettled = false, flipTimer = 0, storyRevealTimer = 0;
    function settleFlip(){
      if (flipSettled) return;
      flipSettled = true;
      window.clearTimeout(flipTimer);
      flipTimer = 0;
      stage.classList.add("is-settled");
    }
    function dismissResult(){
      if (!stage.open || stage.dataset.phase !== "reveal" || stage.classList.contains("is-closing")) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches){
        stage.close();
        return;
      }
      stage.classList.add("is-closing");
      close.disabled = true;
      const finish = () => { if (stage.open) stage.close(); };
      stage.addEventListener("animationend", event => {
        if (event.animationName === "dr-card-turn-away") finish();
      });
      closeTimer = window.setTimeout(finish, 700);
    }
    stage.addEventListener("pointerdown", event => {
      const onCard = event.target instanceof Element && !!event.target.closest(".dr-person, .dr-close");
      /* 이 탭이 결과 화면 전에 시작됐는지 — 기계를 건너뛴 탭이 결과까지 닫아 버리지 않게 */
      start = {x:event.clientX, y:event.clientY, onCard, preReveal:stage.dataset.phase !== "reveal"};
    });
    stage.addEventListener("pointercancel", () => { start = null; });
    stage.addEventListener("click", event => {
      const origin = start;
      start = null;
      if (!(event.target instanceof Element) || event.target.closest(".dr-person, .dr-close")) return;
      if (origin && (origin.onCard || origin.preReveal || Math.hypot(event.clientX-origin.x,event.clientY-origin.y)>10)) return;
      if (stage.dataset.phase !== "reveal") return;
      if (!flipSettled) { settleFlip(); return; }
      dismissResult();
    });
    stage.addEventListener("cancel", event => {
      event.preventDefault();
      dismissResult();
    });
    stage.addEventListener("close", () => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(flipTimer);
      window.clearTimeout(storyRevealTimer);
      stage.remove();
      if (trigger?.isConnected && !trigger.disabled) trigger.focus({preventScroll:true});
      if (onClose) onClose();
    }, {once:true});
    document.body.append(stage);
    stage.showModal();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) playDrawMachine(stage,motion,managers,status);
    let finishArm = null, finishTimer = 0;
    const finishNow = () => {
      if (!finishArm) return;
      window.clearTimeout(finishTimer);
      finishTimer = 0;
      const run = finishArm;
      finishArm = null;
      run();
    };
    stage.addEventListener("pointerdown", () => {
      if (!finishArm || stage.dataset.phase === "reveal") return;
      finishNow();
    });
    return {
      duration: reduced ? 0 : 2920,
      /* 연출이 끝나면(또는 탭으로 건너뛰면) 한 번만 결과를 연다 */
      arm(run){
        if (reduced){ run(); return; }
        finishArm = run;
        finishTimer = window.setTimeout(finishNow, 2920);
      },
      reveal(payment, interviewNext = false) {
        if (!stage.open) return;
        stage.dataset.phase = "reveal";
        window.clearTimeout(flipTimer);
        flipTimer = window.setTimeout(settleFlip, FLIP_MS);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) settleFlip();
        title.textContent = (ssrCount ? "SSR " + ssrCount + "명 포함 · " : "") + people.length + "명 채용 완료!";
        status.textContent = payment + " 사용 · 채용 명단에 추가됐어요.";
        cards.removeAttribute("aria-hidden");
        close.disabled = false;
        if (interviewNext) {
          close.textContent = "노식 면접 보기";
          storyRevealTimer = window.setTimeout(dismissResult, reduced ? 1100 : FLIP_MS + 1050);
        }
        close.focus({preventScroll:true});
      }
    };
  }

  function renderStaffDraw(business, host, managers = false) {
    const kind = managers ? "manager" : "staff";
    if (drawCarry?.dataset.drawKind === kind){
      host.append(drawCarry);
      return;
    }
    const controlId = managers ? "managerDrawControls" : "staffDrawControls";
    const countId = managers ? "managerDrawCount" : "staffDrawCount";
    const label = managers ? "점장" : "직원";
    const drawPool = managers ? managerDrawPool : staffDrawPool;
    const unitPrice = managers ? MANAGER_DRAW_PRICE : STAFF_DRAW_PRICE;
    const drawPrice = n => shortWon(n * unitPrice);
    const drawFace = managers ? portrait : staffFace;
    const box = node("section", "", "staff-draw" + (managers ? " is-manager" : ""));
    box.dataset.drawKind = kind;
    const intro = node("div", "", "staff-draw-intro");
    const lead = node("div", "", "staff-draw-copy");
    lead.append(node("strong", label + " 뽑기"), node("p", managers
      ? "위·촉·오·군웅 근무자를 뺀 미채용 점장 후보만 나와요."
      : "일반 직원과 아르바이트생이 한 기계에서 나와요."));
    /* 뽑기 조작대 — 2026-12-12 현민 님 통화 지시로 가로 2단으로 다시 짰다.
       "뽑기 자체를 닫혀 있는 화면이 아니라, 일단 열려 있는 화면에서 시작하고."
       "거를 우측에다 맞춰줘. 그 뽑기를 좌측에다 놓고 우측에는 그… 숫자가 위에 보이고,
        위아래로 올리고 내릴 수 있게 하고, 밑에 동전 넣는 거랑 점장 뽑기."
       "그 동전 들어가는데 밑에다가 뽑기를 넣는 게 좋겠다."
       "동전 버튼은 왼쪽으로 레바 같은 거 돌리는 레바 넣어서, 뽑기 버튼 눌렀을 때
        레바가 돌아가게 해주는 건 어떨까."
       → 왼쪽은 기계, 오른쪽은 위에서부터 ① 숫자·위아래 화살표 ② 레버+동전 투입구 ③ 납작한 뽑기 버튼.
         동전 한 개는 곧 뽑을 인원 하나다 — 투입구를 눌러도, 화살표를 올려도 같은 숫자가 오른다. */
    const formId = "staffDrawForm" + (managers ? "Manager" : "Staff");
    const deck = node("div", "", "sdd-deck");
    /* 레버 — 동전 투입구와 한 판 위에 놓는 장식용 슬롯머신 손잡이.
       뽑기가 실제로 시작될 때만 돈다(금액 부족·후보 없음이면 제자리). */
    const pair = node("div", "", "sdd-pair");
    const lever = node("span", "", "sdd-lever");
    lever.setAttribute("aria-hidden", "true");
    const leverArm = node("span", "", "sdl-arm");
    leverArm.append(node("span", "", "sdl-ball"));
    lever.append(node("span", "", "sdl-base"), leverArm);
    const toggle = node("button", "", "staff-draw-toggle sdd-slot");
    toggle.type = "button";
    toggle.append(node("span", "동전 투입구", "sdd-tag sdd-tag-slot"));
    const plate = node("span", "", "sdt-plate");
    plate.setAttribute("aria-hidden", "true");
    plate.append(node("span", "", "sdt-lip"), node("span", "", "sdt-mouth"),
      node("span", "", "sdt-flash"), node("span", "", "sdt-coin"));
    toggle.append(plate);
    const slotState = node("span", "동전 들어감", "sdd-state sdd-slot-state");
    toggle.append(slotState);
    toggle.setAttribute("data-staff-draw-toggle", "");
    toggle.setAttribute("aria-label", "동전 투입구 · 누르면 동전을 하나 더 넣어요.");
    pair.append(lever, toggle);

    /* 뽑기 버튼 — 색은 '지금 뽑을 수 있는가' 하나로 정한다.
       (2026-12-12 현민 님: "뽑기가 회색으로 돼 있어서 지금 버튼을 누를 수 있는 건지 없는 건지
        확인이 안 되거든. 처음부터 그냥 주황색으로 해놓은 게 어때?" → "뽑을 수 있으면 주황색으로 표시되게.")
       · 뽑을 수 있으면(현금 충분) 동전을 넣기 전에도 주황(점장은 보라)으로 색이 나 있다.
         동전 투입 여부는 밝기·테두리·문구로만 구분하고 회색으로 바꾸지 않는다.
       · 현금이 모자라 뽑을 수 없을 때만 회색으로 잠그고, 문구에 모자란 금액을 적는다.
       회색은 "아직 동전을 안 넣었다"가 아니라 "지금은 뽑을 수 없다"는 뜻이다. */
    const action = node("button", "", "sdd-draw");
    action.type = "submit";
    action.setAttribute("form", formId);
    action.setAttribute("aria-disabled", "true");
    const drawFaceEl = node("span", "현금 뽑기", "sdd-draw-face");
    action.append(drawFaceEl);
    const drawState = node("span", "눌러서 뽑기", "sdd-state sdd-draw-state");
    const wallet = node("b","","nq-wallet");
    const methods = node("div","","nq-methods");
    const coins = node("button","코인 뽑기","nq-coins");
    coins.type = "submit";
    coins.setAttribute("form",formId);
    const warning = node("p","","nq-warning");
    warning.setAttribute("aria-live","polite");
    /* 2026-12-18 현민 님 — 코인뽑기 버튼은 위로 올려 코인 그림 옆에 작게, 현금 뽑기는 아래 중앙에 */
    const coinBar = node("div", "", "nq-coin-bar");
    coinBar.append(wallet, coins);
    methods.append(action);
    deck.append(pair, warning, coinBar, methods, drawState);

    let slotBusy = false;
    let slotTimer = 0;
    let nudgeTimer = 0;
    let denyTimer = 0;
    let leverTimer = 0;
    /* 동전 수와 뽑을 인원은 이제 같은 숫자 하나다 — 화면을 열면 이미 동전 1개(1명)가 들어 있다. */
    let coinIn = true;
    let poolMax = 0;
    /* 지금 설정(뽑을 인원)에서 뽑기를 시작하는 데 필요한 최소 금액 —
       form 제출부의 `current.cash < unitPrice * n`과 같은 값·같은 기준(최소 채용비 × 인원)을 쓴다.
       판정·확률·비용 자체는 건드리지 않고 버튼 표시에만 쓴다. */
    function drawNeed() {
      const n = count.valueAsNumber;
      const cap = Math.min(10, poolMax || 1);
      const want = Number.isFinite(n) ? Math.min(Math.max(1, Math.floor(n)), cap) : 1;
      return unitPrice * want;
    }
    /* 좁은 버튼 안에 들어가는 짧은 금액 표기 — 62만원 · 1.2억원 */
    function shortWon(amount) {
      const won = Math.max(0, Math.round(amount));
      if (won >= 100000000) return (Math.round(won / 10000000) / 10).toLocaleString("ko-KR") + "억원";
      if (won >= 10000) return Math.ceil(won / 10000).toLocaleString("ko-KR") + "만원";
      return formatWon(won);
    }
    /* 동전 없이 뽑기를 누르면 — 아무것도 뽑지 않고 동전 투입구만 짧게 흔들리며 깜박인다. */
    function nudgeSlot() {
      box.classList.remove("is-nudge");
      void box.offsetWidth;
      box.classList.add("is-nudge");
      window.clearTimeout(nudgeTimer);
      nudgeTimer = window.setTimeout(() => box.classList.remove("is-nudge"), 780);
    }
    /* 금액이 모자란 회색 버튼을 누르면 — 짧게 흔들려 "지금은 안 된다"만 알린다. */
    function denyDraw() {
      action.classList.remove("is-denied");
      void action.offsetWidth;
      action.classList.add("is-denied");
      window.clearTimeout(denyTimer);
      denyTimer = window.setTimeout(() => action.classList.remove("is-denied"), 480);
    }
    /* 레버 돌리기 — 뽑기가 실제로 시작될 때만 부른다(금액 부족·후보 없음이면 제자리). */
    function pullLever() {
      box.classList.remove("is-lever");
      void box.offsetWidth;
      box.classList.add("is-lever");
      window.clearTimeout(leverTimer);
      leverTimer = window.setTimeout(() => box.classList.remove("is-lever"), 680);
    }
    function syncDeck() {
      const business = getBusiness();
      const max = Number(count.max) || 1;
      const n = Math.max(1, Math.min(max, Math.floor(count.valueAsNumber) || 1));
      coinIn = n >= 1;
      const held = questCoins(business,kind);
      /* 2026-12-18 현민 님 — "코인 모양 하나 하고 옆에 곱하기를 해서 내가 가진 코인 숫자
         보일 수 있게 해 줄래?" → 글자 대신 동전 그림 × 보유 수로 보여 준다. */
      wallet.replaceChildren(
        node("span", "", "nq-coin-ico"),
        node("span", "×", "nq-coin-x"),
        node("span", String(held), "nq-coin-num"));
      wallet.setAttribute("aria-label", label + " 코인 " + held + "개");
      /* 2026-12-25 현민 님 — 선택 인원이 보유 코인보다 많아도 막지 않고 보유 코인만큼만 뽑는다.
         "코인이 부족합니다." 는 보유 코인이 0개일 때만 표시하고, 그때는 뽑기가 실행되지 않는다. */
      const noCoin = held < 1;
      warning.hidden = !poolMax || !noCoin;
      warning.textContent = noCoin ? "코인이 부족합니다." : "";
      coins.disabled = busy || !poolMax;
      /* 2026-12-24 현민 님 — 보유 코인이 있어 [코인 뽑기]로 뽑을 수 있으면 버튼을 깜빡여 시선을 끈다.
         코인을 다 쓰거나 뽑기가 진행 중(disabled)이면 CSS :not(:disabled)로 바로 멈춘다. */
      coins.classList.toggle("is-coin-pulse", held > 0 && !coins.disabled);
      coins.setAttribute("aria-label",label + " 코인 뽑기 · 코인 " + Math.min(n,held) + "개" + (held > 0 ? " · " + Math.min(n,held) + "명 뽑기" : " · 코인 없음"));
      const need = poolMax > 0 ? drawNeed() : 0;
      const short = need > 0 && business.cash < need;
      const canDraw = poolMax > 0 && !short;   // 뽑을 수 있는가 = 버튼 색의 유일한 기준
      const ready = canDraw && coinIn;
      action.setAttribute("aria-disabled", String(!canDraw));
      box.classList.toggle("is-coin", coinIn);
      box.classList.toggle("is-ready", ready);
      box.classList.toggle("is-locked", !canDraw);
      slotState.textContent = n + "명 선택";
      toggle.setAttribute("aria-label", coinIn
        ? "동전 투입구 · 동전이 " + n + "개 들어 있어요. 누르면 하나 더 들어갑니다."
        : "동전 투입구 · 눌러서 동전을 넣어요.");
      drawState.textContent = poolMax <= 0 ? "뽑을 후보가 없어요" : short ? "현금 뽑기 잔액 부족" : "코인 1개당 1명";
      action.setAttribute("aria-label", label + " 현금 뽑기" + (poolMax <= 0 ? " · 뽑을 후보가 없어요"
        : short ? " · 현금이 " + formatWon(need - business.cash) + " 모자라요"
        : coinIn ? " · " + n + "명 뽑기" : " · 동전을 먼저 넣어 주세요"));
    }
    /* 동전 투입구 — 누를 때마다 같은 숫자가 1씩 오른다(화살표를 올려도 똑같이 1 오른다). */
    toggle.addEventListener("click", () => {
      if (slotBusy || busy) return;
      const max = Number(count.max) || 1;
      const cur = Number.isFinite(count.valueAsNumber) ? Math.floor(count.valueAsNumber) : 1;
      if (cur >= max) {
        line.textContent = "한 번에 최대 " + max + "명까지 넣을 수 있어요.";
        return;
      }
      window.clearTimeout(slotTimer);
      const next = Math.min(max, cur + 1);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        count.value = String(next);
        updateCost();
        syncDeck();
        return;
      }
      slotBusy = true;
      toggle.dataset.slot = "in";
      slotState.textContent = "동전 투입 중";
      slotTimer = window.setTimeout(() => {
        slotBusy = false;
        delete toggle.dataset.slot;
        count.value = String(next);
        updateCost();
        syncDeck();
      }, 640);
    });
    intro.append(lead);

    const controls = node("div", "", "staff-draw-controls");
    controls.id = controlId;
    const machine = node("div", "", "staff-draw-machine");
    machine.setAttribute("aria-hidden", "true");
    drawMachineArt(machine, managers, "panel-"+kind);
    const form = node("form", "", "staff-draw-form");
    form.id = formId;
    const countLabel = node("label", "뽑을 인원");
    countLabel.htmlFor = countId;
    const count = node("input");
    count.id = countId;
    count.type = "number"; count.min = "1"; count.step = "1";
    count.inputMode = "numeric"; count.value = "1"; count.required = true;
    const stepper = node("div", "", "staff-draw-stepper");
    const arrows = node("div", "", "staff-draw-arrows");
    function stepButton(delta, title) {
      const control = node("button", "", "staff-draw-step");
      control.type = "button";
      control.setAttribute("aria-label", title);
      control.setAttribute("aria-controls", countId);
      control.innerHTML = '<svg aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        (delta > 0 ? "m4.5 11 4.5-4.5 4.5 4.5" : "m4.5 7 4.5 4.5L13.5 7") + '"/></svg>';
      control.addEventListener("click", () => {
        if (count.disabled) return;
        const current = count.valueAsNumber;
        const base = Number.isFinite(current) ? (delta > 0 ? Math.floor(current) : Math.ceil(current)) : 1 - delta;
        count.value = String(Math.max(1,Math.min(Number(count.max),base+delta)));
        updateCost();
        syncDeck();   // 인원이 바뀌면 필요한 금액도 바뀐다 — 버튼 색을 다시 맞춘다.
      });
      return control;
    }
    const up = stepButton(1, "뽑을 인원 늘리기");
    const down = stepButton(-1, "뽑을 인원 줄이기");
    arrows.append(up,down);
    stepper.append(count,arrows);
    const line = node("p", "", "staff-draw-line");
    line.setAttribute("role", "status");
    const costLine = node("p", "", "staff-draw-cost");
    let busy = false;
    function updateCost() {
      const n = count.valueAsNumber;
      const max = Number(count.max);
      up.disabled = count.disabled || (Number.isFinite(n) && n >= max);
      down.disabled = count.disabled || (Number.isFinite(n) && n <= 1);
      costLine.textContent = Number.isInteger(n) && n >= 1 && n <= max && !count.disabled
        ? "현금 뽑기 " + drawPrice(n) : "";
    }
    function announceLimit() {
      const total = drawPool(getBusiness()).length;
      const max = Math.min(10, total);
      count.max = String(Math.max(1, max));
      count.disabled = !max;
      poolMax = max;
      if (max && count.valueAsNumber > max) count.value = String(max);
      line.textContent = max
        ? "미채용 후보 " + total + "명 · 최대 " + max + "명"
        : "뽑을 수 있는 후보가 없어요.";
      updateCost();
      syncDeck();
    }
    count.addEventListener("input", () => { updateCost(); syncDeck(); });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (busy || slotBusy) return;
      const pool = drawPool(getBusiness());
      const n = count.valueAsNumber;
      if (!Number.isInteger(n) || n < 1 || n > Math.min(10, pool.length)) {
        announceLimit();
        return;
      }
      const current = getBusiness();
      if (!pool.length) { announceLimit(); return; }
      /* 금액이 모자라면 — 회색 버튼이 짧게 흔들리며 모자란 금액만 알려 준다(뽑기·차감 없음). */
      const coinMode = event.submitter === coins;
      const held = questCoins(current, kind);
      /* 2026-12-18 현민 님 — 코인이 0개일 때 '코인 뽑기'를 누르면 현금으로 넘어가지 않고 바로 막는다.
         2026-12-25 현민 님 — 코인이 1개 이상 있으면 선택 인원보다 적어도 막지 않고,
         실제 뽑는 수 = min(선택 인원, 보유 코인, 남은 후보) 만큼만 뽑고 그만큼만 코인을 차감한다.
         코인 뽑기에서는 현금을 더 내지 않는다(현금 뽑기 로직은 그대로). */
      if (coinMode && held < 1) {
        denyDraw();
        syncDeck();
        line.textContent = "코인이 부족합니다.";
        return;
      }
      const used = coinMode ? Math.min(n, held, pool.length) : 0;
      const drawCount = coinMode ? used : n;
      const paidCount = coinMode ? 0 : n;
      if (paidCount && current.cash < unitPrice * paidCount) {
        denyDraw();
        syncDeck();
        line.textContent = "게임 내 현금이 부족해요 · " + formatWon(unitPrice * paidCount - current.cash)
          + " 모자라요. 차감된 금액은 없어요.";
        return;
      }
      /* 동전 없이 눌렀을 때 — 아무것도 뽑지 않고 동전 투입구만 짧게 깜박이며 안내한다. */
      if (!coinIn) { nudgeSlot(); return; }
      const storyNosik = managers && coinMode && openingNosikDrawReady(current)
        ? CHARACTERS.find(person => person.name === "노식" && person.role) : null;
      /* 2026-12-21 (story-1221c) — 1장 직원 뽑기 첫 1회는 서하 확정(노식 첫 코인과 같은 패턴).
         일반 직원 뽑기 풀(staffDrawPool)에는 서하가 없다 — characters.js STORY_RECRUIT_ONLY_CHARACTERS. */
      const storySeoha = !managers && coinMode && openingSeohaDrawReady(current)
        ? Object.assign({}, storyPartCandidate("서하"), {drawRole: "아르바이트생"}) : null;
      const storyFixed = storyNosik || storySeoha;
      const randomCount = drawCount - (storyFixed ? 1 : 0);
      for (let i = 0; i < randomCount; i++) {
        const j = i + Math.floor(Math.random() * (pool.length - i));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const selected = storyFixed ? [storyFixed, ...pool.slice(0, randomCount)] : pool.slice(0, drawCount);
      const cost = paidCount * unitPrice;
      if (used) current.drawCoins[kind] -= used;
      /* 2026-12-24 현민 님 — 점장 뽑기 코인을 진짜 썼으면 s2-1 '부점장 모집' 첫 줄 조건 완료. */
      if (used && managers) {
        if (!current.story || typeof current.story !== "object") current.story = {};
        current.story.managerCoinUsed = true;
      }
      const payment = (used ? label + " 코인 " + used + "개" : "") + (used && cost ? " + " : "") + (cost ? formatWon(cost) : "");
      // 결제와 채용을 함께 저장하므로 연출 중에 닫아도 비용만 사라지지 않는다.
      /* 매장 줄 [채용]에서 들어왔으면·뽑힌 첫 사람을 그 매장 그 자리에 바로 앉힌다.
         (나머지는 점장 후보로 남고, 결과 무대를 닫으면 직원 관리로 돌아간다) */
      const postTarget = managers ? hirePendingPost : null;
      let placedText = "";
      current.cash -= cost;
      if (managers){
        current.employees.push(...selected.map(person => person.name));
        if (storyNosik) {
          current.story.nosikCoinDraw = true;
          // Some older saves had already assigned him to a rival.
          const spot = rivalPostOf(current, "노식");
          if (spot) replaceRivalWorker(current, spot.rival, "노식", current.employees);
        }
        if (selected.some(person => person.name === "노식")) ensureWonsuHireReward(current);
        if (postTarget && !storyNosik) {
          placedText = placeHiredAt(selected[0].name, postTarget);
          hirePendingPost = null;
        }
      } else {
        for (const person of selected) {
          if (person.name === "서하") {
            /* 직원 뽑기 확정으로 나온 서하 — 대기 상태로 합류(place:false).
               매장 알바 자리 배치는 다음 퀘스트(s1-10)에서 플레이어가 직접 한다. */
            current.story = current.story && typeof current.story === "object" ? current.story : (current.story = {});
            current.story.seohaCoinDraw = true;
            addNamedStaff(current, person.name, person.sprite, person.lines, {place: false});
          } else {
            addNamedStaff(current, person.name, person.sprite, person.lines);
          }
        }
      }
      /* 2026-12-20 로직 2단계 — b2-2 '캡슐 한 번' 기록 훅: 점장·직원 뽑기 성공 지점에서 draws +1. */
      if (window.SGBQuestStory && typeof window.SGBQuestStory.note === "function") {
        try { window.SGBQuestStory.note("draw", current, kind); } catch (error) { /* 기록 실패는 무시 */ }
      }
      busy = true;
      onChange();
      coins.disabled = true;
      wallet.textContent = label + " 코인 보유 " + questCoins(current,kind) + "개";
      count.disabled = true; action.setAttribute("aria-disabled", "true");
      updateCost();
      /* 레버를 먼저 돌리고 0.44초 뒤에 결과 무대를 연다 — 손잡이가 도는 장면이 화면에 보이도록.
         뽑기가 실행되지 않는 경우(금액 부족·후보 없음·동전 없음)에는 이 지점에 오지 않으므로 레버도 돌지 않는다. */
      pullLever();
      machine.classList.remove("is-revealed", "is-dropping");
      machine.classList.add("is-drawing");
      line.textContent = "레버를 돌리는 중…";

      const beginReveal = () => {
        const revealStage = openStaffDrawStage(label, selected, managers, drawFace, coinMode ? coins : action, () => {
          if (placedText) open("staff", {message: placedText, storeFocus: postTarget.label});
          if (storyNosik) {
            hirePendingPost = null;
            if (window.SGBGuide?.active?.startNosikCoinFilm) window.SGBGuide.active.startNosikCoinFilm();
            return;
          }
          if (storySeoha) {
            /* 직원 뽑기 확정으로 서하가 나오면 기존 첫 알바 지원 영상(seoha-apply.mp4)을 재생한다. */
            if (window.SGBGuide?.active?.startSeohaCoinFilm) window.SGBGuide.active.startSeohaCoinFilm();
            return;
          }
          guide(managers ? "managerDraw" : "hire");
        });
        line.textContent = "캡슐을 돌리는 중…";
        revealStage.arm(() => {
          // 원래 패널은 갱신하되 결과는 별도 전면 무대에서 완료된다.
          if (box.isConnected && dialog.open) {
            drawCarry = box;
            try { render(); } finally { drawCarry = null; }
          }
          machine.classList.remove("is-drawing", "is-dropping");
          machine.classList.add("is-revealed");
          busy = false;
          announceLimit();
          revealStage.reveal(payment, !!storyNosik);
          line.textContent = drawCount + "명 채용 완료 · " + payment + " 사용" + (placedText ? " · " + placedText : "");
        });
      };
      window.setTimeout(beginReveal, 440);
    });
    form.append(countLabel, stepper);
    const body = node("div", "", "staff-draw-body");
    controls.append(form, costLine, deck, line);
    body.append(machine, controls);
    box.append(intro, body);
    announceLimit();
    host.append(box);
  }

  function renderStaffHire(business) {
    const staff = staffTotals(business);
    const candidates = staffCandidates();
    const byName = candidateIndex();
    const hiredPeople = new Map();
    for (const person of namedStaffList(business)) {
      if (!person?.name || hiredPeople.has(person.name)) continue;
      const candidate = byName.get(person.name);
      const sprite = person.sprite || "";
      const savedImage = sprite && (/^(\.?\/)?assets\//.test(sprite) ? sprite : "assets/ambient/" + sprite);
      hiredPeople.set(person.name, {...person, ...candidate, image: candidate?.image || savedImage});
    }
    const remaining = candidates.filter(candidate => !hiredPeople.has(candidate.name) && !rivalEmployeeSpot(business, candidate.name));
    remaining.sort((a, b) => a.name.localeCompare(b.name, "ko"));

    const previousRow = staffHireRoster.querySelector(".hired-row");
    const previousCount = previousRow?.childElementCount || 0;
    const previousScroll = previousRow?.scrollLeft || 0;
    const strip = hiredPortraits("채용한 직원", [...hiredPeople.values()], "data-hired-staff",
      staffFace, openStaffFace);
    staffHireRoster.replaceChildren(strip);
    const hiredRow = strip.querySelector(".hired-row");
    if (hiredRow && previousRow) {
      hiredRow.scrollLeft = hiredPeople.size > previousCount ? hiredRow.scrollWidth : previousScroll;
    }
    body.append(node("p", "직원 후보 " + remaining.length + "명 · 뽑기 1명당 " + (STAFF_DRAW_PRICE / 10000) + "만 원 고정"
      + " · 보유 현금 " + formatWon(business.cash), "panel-status"));
    const summaryLine = node("p", "보유 직원 " + staff.total + "명 · 배치 " + staff.assigned
      + "명 · 대기 " + staff.waiting + "명", "panel-status staff-count-line");
    summaryLine.setAttribute("data-staff-count", "");
    body.append(summaryLine, hiringWarning());
    renderStaffDraw(business, body);
    body.append(node("p", "얼굴을 누르면 프로필, 카드의 [채용]을 누르면 바로 채용합니다. 채용한 직원은 매장 안에 그 사람이 서고, 직원 관리에서 매장 배치를 바꿀 수 있습니다.",
      "panel-section-note"));

    if (!candidates.length) {
      body.append(node("p", "직원 후보 목록을 불러오지 못했습니다.", "panel-status"));
    } else if (!remaining.length) {
      body.append(node("p", "모든 직원 후보를 채용했습니다.", "panel-section-note"));
    } else {
      const grid = node("div", "", "hire-grid staff-hire-grid");
      grid.setAttribute("data-staff-grid", "");
      for (const candidate of remaining) grid.append(staffHireCard(candidate, business));
      body.append(grid);
    }

    /* ── 맨 아래: 아르바이트생(16~21세 학생) 전용 구역 ─────────────────
       part-time-characters.js의 20명만 따로 그린다. 일반 직원 후보(staffCandidates)에
       섞지 않으므로 위 후보 수·정렬·카드 모양은 예전 그대로다.
       (현민 님 2026-12-05: "직원 채용 맨 밑에다가 아르바이트생으로 넣어줘.") */
    renderPartTimeHire(body, business);
    renderStaffScout(body, business, byName);
  }

  function illustratedScoutCandidate(name) {
    const art = rivalEmployeeIllustration(name);
    if (!art) return null;
    return {name, age: art.age, job: art.job, tag: art.tag, sprite: art.sdImage,
      image: art.sdImage, profileImage: art.portraitImage, lines: null,
      bio: art.bio, stats: civilianStats({name})};
  }

  /* 장수(CHARACTERS)가 경쟁 건물·남화 본사의 일반 직원으로 일할 때 쓰는 카드 모양.
     스카우트하면 일반 직원(namedStaff)으로 대기하므로 얼굴·직업·소개는 장수 그림/문구를 그대로 쓴다. */
  function characterStaffCandidate(person) {
    if (!person || !person.name) return null;
    const encoded = encodeURIComponent(person.name);
    const sd = person.sdImage || (person.portrait || person.portraitImage ? "assets/sd/" + encoded + ".webp" : "");
    const portrait = person.portraitImage || (person.portrait ? "assets/" + encoded + ".webp" : "");
    return {
      name: person.name,
      job: roleText(person.role) || "직원",
      tag: person.faction ? person.faction + " 세력" : "직원",
      bio: person.bio || "",
      stats: civilianStats(person),
      sprite: sd,
      image: sd,
      profileImage: portrait,
      lines: null,
      character: true,
    };
  }

  function scoutStaffCandidate(name, byName) {
    const index = byName || candidateIndex();
    const own = index.get(name);
    const art = illustratedScoutCandidate(name);
    // A few old generated names coincide with pre-existing illustrated part-timers. Keep
    // their original faces, clothes, age and bios rather than making the same name look new.
    const established = partTimePool().find(person => person.name === name);
    if (established?.portraitImage && established.sdImage && established.age >= 15 && established.age <= 22) {
      return {...(own || partTimeCandidate(established)), age: established.age, tag: "일반 직원",
        profileImage: established.portraitImage, image: established.sdImage, sprite: established.sdImage};
    }
    if (own?.profileImage) return {...own, age: own.age ?? art?.age};
    if (art) return {...own, ...art, stats: own?.stats || art.stats, lines: own?.lines || art.lines};
    const hero = (typeof CHARACTERS !== "undefined" ? CHARACTERS : []).find(person => person && person.name === name && person.role);
    if (hero) return characterStaffCandidate(hero);
    return own || {name, job: "직원", tag: "다른 그룹 소속", sprite: "", image: "", lines: null,
      bio: "경쟁 건물에서 근무하는 직원입니다.", stats: civilianStats({name})};
  }

  function renderStaffScout(host, business, byName) {
    const items = [], seen = new Set(hiredStaffNames(business));
    for (const name of business.employees || []) seen.add(name);
    /* 경쟁 건물 6채 + 남화 막걸리 본사의 일반 직원 자리를 같은 목록으로 보여 준다. */
    for (const rival of [...rivalBoard(business), namhwaEntry(business)]) {
      for (const name of rivalWorkerNames(rival)) {
        if (seen.has(name) || isRecruitBlocked(name) || isNamhwaFixedName(name)) continue;
        seen.add(name);
        items.push({rival, candidate: scoutStaffCandidate(name, byName)});
      }
    }
    if (!items.length) return;
    host.append(node("h3", "직원 스카우트", "panel-section-title"));
    host.append(node("p", "다른 그룹 소속 직원 " + items.length + "명 · 스카우트 제의비 = 직원 채용비 × 1.5배", "panel-section-note"));
    const grid = node("div", "", "hire-grid staff-hire-grid");
    grid.setAttribute("data-staff-scout-grid", "");
    for (const {rival, candidate} of items) {
      const card = node("div", "", "hire-card staff-card is-scout");
      const top = node("div", "", "hire-top");
      const face = node("button", "", "hire-face staff-face");
      face.type = "button";
      face.setAttribute("aria-label", candidate.name + " 직원 프로필 보기");
      face.append(staffFace(candidate));
      face.addEventListener("click", () => openSimpleProfile(candidate, face));
      top.append(face);
      const who = node("div", "", "hire-meta");
      who.append(node("strong", candidate.name), node("small", [candidate.age ? candidate.age + "세" : "", candidate.job].filter(Boolean).join(" · "), "hire-sub"), node("small", (rival.name || rival.faction) + " 소속", "hire-affiliation"));
      const actions = node("div", "", "hire-actions");
      const offer = button("스카우트 제의", () => openScoutOffer(candidate, offer, "staff"));
      offer.type = "button";
      offer.classList.add("hire-mini", "hire-scout");
      offer.setAttribute("data-staff-scout", candidate.name);
      const resume = resumeButton(candidate.name, candidate.name + " 직원 프로필",
        trigger => openSimpleProfile(candidate, trigger));
      actions.append(offer, resume);
      card.append(top, who, actions);
      grid.append(card);
    }
    host.append(grid);
  }

  /* 아르바이트생 파일 — 일반인 그룹만 쓴다. */
  function partTimePool() {
    const pool = typeof PART_TIME_CHARACTERS !== "undefined" ? PART_TIME_CHARACTERS
      : (window.PART_TIME_CHARACTERS || null);
    if (!Array.isArray(pool)) return [];
    return pool.filter(person => person && person.name && !DRAW_ONLY_MANAGERS.has(person.name)
      && (!person.eventGroup || person.eventGroup === "일반인"));
  }

  /* 직원 카드·명단이 쓰는 모양으로 맞춘다 — 매장에 서는 그림은 SD, 프로필도 SD 얼굴. */
  function partTimeCandidate(person) {
    const face = person.sdImage || person.portraitImage || "";
    return {
      name: person.name,
      job: person.job || person.subCategory || "아르바이트",
      tag: person.age + "세 아르바이트생",
      stats: civilianStats(person, "part"),
      bio: person.bio || "",
      sprite: face,
      image: face,
      profileImage: person.usePortraitInProfile ? person.portraitImage || "" : "",
      lines: null,
    };
  }

  /* 아르바이트생(알바)으로 다루는 이름인가 — 아르바이트생 20명 + 스토리로 첫 알바 합류한 서하(2026-12-18).
     partTimePool() 은 학생 20명 그대로 두고(채용 구역·뽑기 풀), 이름 판정만 여기서 넓힌다. */
  function isPartTimeWorker(name) {
    if (!name) return false;
    if (name === "서하") return true;
    return partTimePool().some(entry => entry.name === name);
  }

  /* 스토리로 합류한 서하의 카드 정보 — characters.js 의 장수 항목에서 이름·직업만 빌리고
     그림은 없다(placeholder · 이니셜 실루엣 "서"). 남화노선 그림을 빌려 쓰지 않는다.
     2026-12-20 — 직업 '학생'은 새 9장(배신의 진실)에서 공개된다. 9장 전에는 명단에서도 '학생'을 가리고 '첫 매장 알바'로 보인다. */
  function storyPartCandidate(name) {
    if (name !== "서하") return null;
    const person = CHARACTERS.find(entry => entry.name === name);
    if (!person) return null;
    const chapter = Math.floor(Number(getBusiness()?.story?.chapter) || 1);
    return {
      name: name,
      job: chapter >= 10 ? (roleText(person.role) || "학생") : "첫 매장 알바",
      tag: "첫 알바 · 스토리 인물",
      stats: person.stats || {},
      bio: person.bio || "",
      sprite: "assets/sd/서하.webp",
      image: "assets/서하.webp",
      lines: null,
      partTime: true,
    };
  }

  /* 직원 관리 명단·직원의 얼굴은 일반 후보와 같은 지도에서 찾되,
     아르바이트생은 후보 목록에 넣지 않고 여기서만 얹는다(명단에 직업이 나오게). */
  function candidateIndex() {
    const map = new Map(staffCandidates().map(candidate => [candidate.name, candidate]));
    for (const person of partTimePool()) {
      if (!map.has(person.name)) map.set(person.name, partTimeCandidate(person));
    }
    // The art follows scouted staff in management after they leave the rival, without entering the direct-hire pool.
    if (typeof SCOUT_CHARACTER_INDEX !== "undefined") {
      for (const name of SCOUT_CHARACTER_INDEX.keys()) {
        if (!map.has(name)) map.set(name, illustratedScoutCandidate(name));
      }
    }
    const seoha = storyPartCandidate("서하");
    if (seoha && !map.has(seoha.name)) map.set(seoha.name, seoha);
    /* 장수가 경쟁 건물·남화 본사의 일반 직원으로 스카우트된 뒤에도 얼굴·직업이 그대로 보이게
       명단 지도에 장수 항목을 얹는다(채용 후보 목록 staffCandidates 에는 넣지 않는다). */
    for (const person of (typeof CHARACTERS !== "undefined" ? CHARACTERS : [])) {
      if (!person || !person.name || !person.role || map.has(person.name)) continue;
      if (isStoryPoolBlocked(person.name) || DRAW_ONLY_MANAGERS.has(person.name) || isNamhwaFixedName(person.name)) continue;
      map.set(person.name, characterStaffCandidate(person));
    }
    return map;
  }

  /* 아르바이트생 구역 — 제목·안내 한 줄·카드 20장. 채용 경로는 일반 직원과 같다(hireNamedStaff). */
  function renderPartTimeHire(panelBody, business) {
    const people = partTimePool().filter(person => !rivalEmployeeSpot(business, person.name));
    if (!people.length) return;
    const cost = ECONOMY.staffHireCost;
    const hired = hiredStaffNames(business);
    const left = people.filter(person => !hired.has(person.name)).length;
    panelBody.append(node("h3", "아르바이트생", "panel-section-title"));
    panelBody.append(node("p", "아르바이트생 " + people.length + "명입니다. 채용비 20만~30만 원" + " · 보유 현금 " + formatWon(business.cash)
      + (left ? " · 남은 후보 " + left + "명" : " · 모두 채용했습니다"), "panel-section-note"));
    const grid = node("div", "", "hire-grid staff-hire-grid");
    grid.setAttribute("data-part-time-grid", "");
    for (const person of people) grid.append(partTimeHireCard(person, business, hired.has(person.name)));
    panelBody.append(grid);
  }

  /* 아르바이트생 카드 한 장 — 일반 직원 카드와 같은 클래스·구조, 아래 이름줄에 나이를 함께 적는다. */
  function partTimeHireCard(person, business, isHired) {
    const candidate = partTimeCandidate(person);
    const cost = namedRecruitmentCost(person.name);
    const affordable = business.cash >= cost;
    const card = node("div", "", "hire-card staff-card" + (isHired ? " is-hired" : ""));
    card.setAttribute("data-part-time-card", person.name);

    const top = node("div", "", "hire-top");
    const face = node("button", "", "hire-face staff-face");
    face.type = "button";
    face.setAttribute("aria-label", person.name + " 프로필 보기");
    face.append(staffFace(candidate));
    face.addEventListener("click", () => openStaffFace(candidate, face));
    top.append(face);

    const actions = node("div", "", "hire-actions");
    const mini = node("button", isHired ? "채용됨" : "채용 · " + formatWon(cost), "hire-mini");
    mini.type = "button";
    mini.disabled = isHired;
    mini.setAttribute("data-part-time-hire", person.name);
    mini.setAttribute("aria-label", isHired ? person.name + " 채용됨"
      : person.name + " 아르바이트생 채용 · " + formatWon(cost) + (affordable ? "" : " · 현금 부족"));
    mini.addEventListener("click", () => {
      if (isHired) return;
      if (hireNamedStaff(candidate.name, candidate.sprite, candidate.lines).ok) return;
      if (getBusiness().cash < cost) update("현금이 부족합니다.");
    });
    const resume = resumeButton(person.name, person.name + " 이력서 보기 · 아르바이트생 프로필",
      trigger => openStaffFace(candidate, trigger));
    actions.append(mini, resume);

    const meta = node("button", "", "hire-meta");
    meta.type = "button";
    meta.setAttribute("aria-label", person.name + " 프로필 보기");
    meta.append(node("strong", person.name));
    const sub = node("small", "", "hire-sub");
    sub.append(node("span", candidate.job + " · " + person.age + "세", "hire-role"));
    meta.append(sub);
    meta.addEventListener("click", () => openStaffFace(candidate, meta));

    card.append(top, meta, actions);
    return card;
  }

  function staffFace(candidate) {
    if (!candidate.image) return node("span", candidate.name.slice(0, 1), "catalog-placeholder");
    const image = document.createElement("img");
    image.src = candidate.image;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    return image;
  }

  /* 직원 채용 카드 한 장 — 위 SD 얼굴, 아래 이름·직업, 맨 아래 [채용]·[이력서 보기] 두 버튼.
     점장 채용(hireCard)과 같은 hire-card 클래스·구조를 그대로 쓴다. */
  function staffHireCard(candidate, business) {
    const cost = namedRecruitmentCost(candidate.name);
    const affordable = business.cash >= cost;
    /* 직원(일반인) 채용 카드에도 같은 진급 등급 색을 입힌다. */
    const grade = rankUpGradeOf(business, candidate.name);
    const card = node("div", "", "hire-card staff-card rank-card " + rankUpClass(grade));
    card.setAttribute("data-staff-card", candidate.name);
    card.setAttribute("data-rank", String(grade));
    card.setAttribute("data-rank-title", rankUpLabel(grade));

    const top = node("div", "", "hire-top");
    const face = node("button", "", "hire-face staff-face");
    face.type = "button";
    face.setAttribute("aria-label", candidate.name + " 프로필 보기");
    face.append(staffFace(candidate));
    face.addEventListener("click", () => openStaffFace(candidate, face));

    top.append(face);

    /* 아래줄 — 점장 카드와 같이 [채용] 옆에 [이력서 보기]를 둔다. */
    const actions = node("div", "", "hire-actions");
    const mini = node("button", "채용 · " + formatWon(cost), "hire-mini");
    mini.type = "button";
    mini.setAttribute("data-hire", candidate.name);
    mini.setAttribute("aria-label", candidate.name + " 직원 채용 · " + formatWon(cost) + (affordable ? "" : " · 현금 부족"));
    mini.addEventListener("click", () => {
      if (hireNamedStaff(candidate.name, candidate.sprite, candidate.lines).ok) return;
      if (getBusiness().cash < cost) update("현금이 부족합니다.");
    });

    const resume = resumeButton(candidate.name, candidate.name + " 이력서 보기 · 직원 프로필",
      trigger => openStaffFace(candidate, trigger));
    actions.append(mini, resume);

    const meta = node("button", "", "hire-meta");
    meta.type = "button";
    meta.setAttribute("aria-label", candidate.name + " 프로필 보기");
    const nameRow = node("div", "", "hire-name-row");
    nameRow.append(node("strong", candidate.name), node("span", rankUpLabel(grade), "hire-rank-chip " + rankUpClass(grade)));
    meta.append(nameRow);
    const sub = node("small", "", "hire-sub");
    sub.append(node("span", staffHiringText(candidate.job || candidate.tag || "일반인"), "hire-role"));
    meta.append(sub);
    meta.addEventListener("click", () => openStaffFace(candidate, meta));

    card.append(top, meta, actions);
    return card;
  }

  /* 직원 프로필 — 머리 위 카드(window.SGBPeek)가 이 사람을 알고 있으면 그것으로,
     모르는 목록(나중에 실릴 일반인 파일 등)이면 패널 안 프로필로 대신 보여 준다. */
  function openStaffProfile(candidate, trigger) {
    if (!rivalEmployeeSpot(getBusiness(), candidate.name) && !candidate.profileImage && window.SGBPeek && typeof window.SGBPeek.show === "function"
      && window.SGBPeek.show(candidate.name, trigger)) return;
    openSimpleProfile(candidate, trigger);
  }

  /* 채용 카드·명단의 얼굴 — 이미 우리 매장에서 일하는 사람이면 레벨·상태창을,
     아직 채용 전 후보면 기존 프로필(채용 버튼)을 연다. */
  function openStaffFace(candidate, trigger) {
    if (candidate && candidate.name && openStatus(candidate.name)) return;
    openStaffProfile(candidate, trigger);
  }
  /* 머리 위 카드가 모르는 일반인용 — 패널 안 프로필 팝업(장수 프로필과 같은 틀)에
     SD 얼굴·이름·직업·소개와 [채용] 버튼만 채운다. */
  function openSimpleProfile(candidate, trigger) {
    profileName = candidate.name;
    profileReturnFocus = trigger || null;
    profileFocus = "";
    famousSheetOpen = false;
    famousNotice = "";
    renderSimpleProfile(candidate);
    profileModal.hidden = false;
    profileSheet.scrollTop = 0;
    profileClose.focus();
  }

  function renderSimpleProfile(candidate) {
    const business = getBusiness();
    const hired = hiredStaffNames(business).has(candidate.name);
    const employedElsewhere = rivalEmployeeSpot(business, candidate.name);
    const baseCost = namedRecruitmentCost(candidate.name);
    const staffCost = employedElsewhere ? Math.round(baseCost * ECONOMY.scoutMultiplier) : baseCost;
    const affordable = business.cash >= staffCost;
    profileContent.replaceChildren();

    const grid = node("div", "", "profile-body");
    const left = node("div", "", "profile-left");
    const photo = node("div", "", "profile-photo");
    const frame = node("div", "", "profile-portrait staff-portrait" + (candidate.profileImage ? " staff-portrait--artwork" : ""));
    if (candidate.profileImage || candidate.image) {
      const image = document.createElement("img");
      image.src = candidate.profileImage || candidate.image;
      image.alt = candidate.name + " 프로필";
      frame.append(image);
    }
    photo.append(frame);
    left.append(photo);
    left.append(node("b", candidate.name, "profile-name"));
    left.append(node("small", staffHiringText([candidate.age ? candidate.age + "세" : "", candidate.tag, candidate.job].filter(Boolean).join(" · ")), "profile-meta"));
    if (employedElsewhere && candidate.sprite) {
      const sd = node("figure", "", "profile-scout-sd");
      const art = document.createElement("img");
      art.src = candidate.image;
      art.alt = candidate.name + " SD 캐릭터";
      sd.append(art, node("figcaption", "SD 캐릭터", "profile-meta"));
      left.append(sd);
    }

    const hire = button(hired ? "채용 완료" : employedElsewhere ? "스카우트 제의" : affordable ? "채용하기" : "현금 부족", () => {
      if (employedElsewhere) { openScoutOffer(candidate, hire, "staff"); return; }
      if (hireNamedStaff(candidate.name, candidate.sprite, candidate.lines).ok) {
        renderSimpleProfile(candidate);
        return;
      }
      if (getBusiness().cash < namedRecruitmentCost(candidate.name)) update("현금이 부족합니다.");
    }, hired || (!employedElsewhere && !affordable));
    hire.classList.add("profile-hire");
    hire.setAttribute(employedElsewhere ? "data-staff-scout" : "data-hire", candidate.name);
    left.append(hire);

    const right = node("div", "", "profile-right");
    right.append(node("p", staffHiringText(candidate.bio || "소개가 아직 없습니다."), "profile-bio"));
    right.append(node("p", employedElsewhere ? (employedElsewhere.rival.name || employedElsewhere.rival.faction) + " 소속 · 제의비 " + formatWon(staffCost)
      : "채용비 " + formatWon(baseCost) + " · 직원 채용 카드에서 바로 채용할 수 있습니다.", "profile-meta"));
    grid.append(left, right);
    profileContent.append(grid);
    if (!profileModal.hidden) profileClose.focus();
  }

  /* ---------------- 상점 (2026-12-19 유료 콘텐츠 — 꾸미기 · 장수 스킨 · SSR) ---------------- */
  const SHOP_SOON_PRODUCTS = [
    {category: "명물", name: "조조의 청홍 로스터", image: famousItemImage({owner: "조조"}),
      description: "조조의 커피 로스터를 모티브로 한 수집형 명물."},
    {category: "명물", name: "견희의 시그니처 향수", image: famousItemImage({owner: "견희"}),
      description: "향과 비단에서 영감을 받은 수집형 명물."},
    {category: "인테리어 소품", name: "대리석 테이블", image: "assets/interiors/props/table-marble.webp",
      description: "밝은 대리석 상판으로 매장에 포인트를 주는 테이블."},
    {category: "인테리어 소품", name: "오크 원목 테이블", image: "assets/interiors/props/table-wood-oak.webp",
      description: "따뜻한 나뭇결로 매장 분위기를 바꿔 주는 테이블."},
  ];
  /* 가격 표시 — 다이아 상품은 "◆ 120 다이아", 다이아 충전 상품(원 결제)만 "₩1,200". */
  function shopPriceText(sku) {
    const price = Number(sku && sku.price) || 0;
    if (sku && sku.kind === "diamond") return "₩" + price.toLocaleString("ko-KR");
    return "◆ " + price.toLocaleString("ko-KR") + " 다이아";
  }
  /* 상품을 이미 가졌는가 — SSR 3인 세트는 세 명을 다 가지면 보유로 본다.
     소모성(뽑기 코인·다이아 충전)은 아무리 사도 계속 [구매]가 남는다(보유 판정 false). */
  function shopOwns(business, sku) {
    if (sku.kind === "coin" || sku.kind === "diamond" || sku.kind === "energy") return false;
    if (sku.kind === "ssr" && Array.isArray(sku.chars)) return sku.chars.every(name => ownedSsrCharacter(business, name));
    if (sku.kind === "acc" && Array.isArray(sku.accIds)) return sku.accIds.every(id => iapOwns(business, id));
    return iapOwns(business, sku.id);
  }
  /* [구매] — 2026-12-19 현민 님 "전체적으로 다 다이아 구매로 바꾼 다음에 다이아를 현금으로 살 수 있게".
     · 다이아 충전(kind:"diamond") = 원(₩) 결제 — 테스트 기간(SHOP_TEST_FREE_UNLOCK)에는 결제 없이 바로 지급.
     · 나머지 상품 = 다이아 결제 — 잔액이 모자라면 "다이아가 부족합니다" 안내만 하고 지급하지 않는다.
     · 뽑기 코인(소모성)은 살 때마다 business.drawCoins[coinKind] 에 쌓이고 반복 구매할 수 있다.
     (구글 플레이 빌링을 붙일 때는 충전 지급 자리만 결제 승인 뒤로 옮긴다.) */
  function shopBuy(sku) {
    const business = getBusiness();
    const iap = iapBag(business);
    if (sku.kind === "diamond") {
      if (!SHOP_TEST_FREE_UNLOCK) { update("결제 연동 준비 중입니다. 곧 구글 플레이 결제로 열립니다."); return; }
      const now = Date.now();
      business.diamonds = diamondBalance(business) + sku.diamonds;
      if (!iap.purchases.includes(sku.id)) iap.purchases.push(sku.id);
      iap.boughtAt[sku.id] = now;
      update(sku.name + " 충전 — 보유 " + business.diamonds + " 다이아");
      return;
    }
    if (sku.kind === "energy") {
      const result=window.SGBEnergy.exchange(business,sku.energy,sku.price);
      if(!result.ok) { update(result.reason==="cap"?"최대 에너지 150개를 넘길 수 없습니다.": "다이아가 부족합니다."); return; }
      update(sku.name+" 충전 · "+result.value+"/150"); return;
    }
    if (sku.kind !== "coin" && shopOwns(business, sku)) return;
    const balance = diamondBalance(business);
    if (balance < sku.price) {
      update("다이아가 부족합니다 · " + (sku.price - balance) + " 다이아 모자라요");
      return;
    }
    business.diamonds = balance - sku.price;
    const now = Date.now();
    const add = id => { if (!iap.purchases.includes(id)) iap.purchases.push(id); iap.boughtAt[id] = now; };
    if (sku.kind === "coin") {
      business.drawCoins ||= {};
      business.drawCoins[sku.coinKind] = questCoins(business, sku.coinKind) + sku.coins;
      add(sku.id);
      update(sku.name + " 지급 — 보유 " + questCoins(business, sku.coinKind) + "개");
      return;
    }
    if (sku.kind === "ssr" && Array.isArray(sku.chars)) sku.chars.forEach(name => add(SHOP_SSR_SKU_BY_CHAR[name]));
    if (sku.kind === "acc" && Array.isArray(sku.accIds)) sku.accIds.forEach(add);
    add(sku.id);
    if (sku.kind === "skin") iap.skins[sku.char] = sku.skin;
    applyCharSkinStyles(business);
    if (sku.kind === "look" && typeof window.SGBRefreshLooks === "function") window.SGBRefreshLooks();
    let note;
    if (sku.kind === "look") note = sku.name + " 해제 완료 — 옷장과 꾸미기 화면에서 바로 쓸 수 있어요";
    else if (sku.kind === "skin") note = sku.name + " 해제 완료 — 스킨을 입혔어요";
    else if (sku.kind === "acc") note = sku.name + " 해제 완료 — 직원 상세 창의 액세서리 칸에서 착용할 수 있어요";
    else note = sku.name + " 해제 완료 — 점장 채용 화면에서 [합류]를 누르면 합류해요";
    update(note);
  }
  /* 산 스킨을 입히거나 벗긴다 — 저장본 iap.skins 에 남고 그림 전체에 바로 걸린다. */
  function shopToggleSkin(sku) {
    const business = getBusiness();
    const iap = iapBag(business);
    const active = charSkinOf(business, sku.char);
    if (active && active.id === sku.skin) {
      delete iap.skins[sku.char];
      applyCharSkinStyles(business);
      update(sku.name + " 스킨을 벗겼어요");
    } else {
      iap.skins[sku.char] = sku.skin;
      applyCharSkinStyles(business);
      update(sku.name + " 스킨을 입혔어요 — 그림이 바뀝니다");
    }
  }
  function shopPaidBlock(business, sku) {
    const box = node("div", "", "shop-paid");
    box.append(node("span", shopPriceText(sku), "shop-price"));
    if (!shopOwns(business, sku)) {
      const buy = button("구매", () => shopBuy(sku));
      buy.classList.add("shop-buy");
      buy.type = "button";
      buy.setAttribute("data-shop-buy", sku.id);
      buy.setAttribute("aria-label", sku.name + " 구매 · " + shopPriceText(sku)
        + (sku.kind === "diamond"
          ? (SHOP_TEST_FREE_UNLOCK ? " · 테스트 기간에는 결제 없이 바로 충전" : " · 원 결제")
          : " · 보유 다이아 " + diamondBalance(business) + " · 다이아로 결제"));
      box.append(buy);
      if (sku.kind === "diamond") box.append(node("small", SHOP_TEST_FREE_UNLOCK ? "테스트 — 결제 없이 바로 충전돼요" : "원(₩) 결제", "shop-test-note"));
      else if (sku.kind === "energy") box.append(node("small", "최대 150개 · 반복 구매 가능", "shop-test-note"));
      else if (sku.kind === "coin") box.append(node("small", "구매하면 바로 코인이 쌓여요 · 몇 번이든 다시 살 수 있어요", "shop-test-note"));
      else if (SHOP_TEST_FREE_UNLOCK) box.append(node("small", "테스트 — 결제 없이 바로 열려요", "shop-test-note"));
      return box;
    }
    box.append(node("span", "보유 중", "shop-owned"));
    if (sku.kind === "skin") {
      const active = charSkinOf(business, sku.char);
      const on = Boolean(active && active.id === sku.skin);
      const toggle = button(on ? "스킨 벗기기" : "이 스킨 입히기", () => shopToggleSkin(sku));
      toggle.classList.add("shop-skin-toggle");
      if (on) toggle.classList.add("is-on");
      toggle.type = "button";
      toggle.setAttribute("data-shop-skin", sku.id);
      toggle.setAttribute("aria-pressed", String(on));
      box.append(toggle);
    } else if (sku.kind === "look") {
      box.append(node("small", "옷장·꾸미기 화면에서 바로 쓸 수 있어요", "shop-test-note"));
    } else if (sku.kind === "acc") {
      box.append(node("small", "직원 상세 창의 액세서리 칸에서 착용할 수 있어요", "shop-test-note"));
    } else {
      box.append(node("small", "점장 채용 화면에서 [합류]를 누르면 합류해요", "shop-test-note"));
    }
    return box;
  }

  let shopCategory = "전체";
  function renderShop() {
    const business = getBusiness();
    iapBag(business);
    applyCharSkinStyles(business);
    const categories = ["전체", "다이아 충전", "에너지 충전", "뽑기 코인", "꾸미기", "SD 액세서리", "장수 스킨", "SSR 캐릭터", "명물", "인테리어 소품"];
    const products = [
      ...SHOP_SKUS.map(sku => ({...sku, category: sku.cat})),
      ...SHOP_SOON_PRODUCTS,
    ];

    const hero = node("div", "", "shop-hero");
    hero.append(
      node("h3", "스페셜 컬렉션"),
      node("p", SHOP_TEST_FREE_UNLOCK
        ? "다이아 충전 · 뽑기 코인 · 꾸미기 팩 · SD 액세서리 · 장수 스킨 · SSR 캐릭터. 테스트 기간의 다이아 충전은 실제 결제 없이 진행됩니다. 에너지·상품에는 표시된 다이아가 차감됩니다."
        : "다이아 충전 · 뽑기 코인 · 꾸미기 팩 · SD 액세서리 · 장수 스킨 · SSR 캐릭터를 준비했습니다."),
      node("p", "보유 다이아 " + diamondBalance(business) + " ◆ · 에너지 " + window.SGBEnergy.state(business).value + "/150", "shop-diamond-balance"),
    );
    const filters = node("div", "", "shop-filters");
    filters.setAttribute("role", "group");
    filters.setAttribute("aria-label", "상품 분류");
    const grid = node("ul", "", "shop-products");
    grid.setAttribute("aria-label", "상품 목록");

    function showProducts(category) {
      const visible = category === categories[0] ? products : products.filter(product => product.category === category);
      grid.replaceChildren(...visible.map(product => {
        const card = node("li", "", "shop-product" + (product.kind ? " is-paid kind-" + product.kind : ""));
        card.setAttribute("data-shop-sku", product.kind ? product.id : "");
        let skinGrade = 0;
        if (product.kind === "skin") {
          /* 상점 스킨 카드에도 진급 등급 색을 같은 규칙으로 입힌다 — 그 장수의 지금 등급. */
          skinGrade = rankUpGradeOf(business, product.char);
          card.classList.add("rank-card", rankUpClass(skinGrade));
          card.setAttribute("data-rank", String(skinGrade));
          card.setAttribute("data-rank-title", rankUpLabel(skinGrade));
        }
        let art;
        if (product.kind === "diamond" || product.kind === "coin" || product.kind === "energy") {
          /* 다이아 충전 · 뽑기 코인 카드 — 새 그림 없이 CSS 로 그리는 동전·다이아 모양(shop-paid.css) */
          art = node("div", "", "shop-product-art shop-coin-art" + (product.kind === "diamond" ? " is-diamond" : product.kind==="energy" ? " is-energy" : " is-coin is-" + product.coinKind));
          art.setAttribute("aria-hidden", "true");
          art.append(node("span", product.kind === "diamond" ? "◆" : product.kind==="energy" ? "⚡" : "●", "shop-coin-glyph"));
          if (product.kind === "coin" && product.coins > 1) art.append(node("b", "×" + product.coins, "shop-coin-count"));
          if (product.kind === "diamond" && product.bonus) art.append(node("b", "+" + product.bonus, "shop-coin-bonus"));
        } else if (product.kind === "acc") {
          /* SD 액세서리 카드 — 새 그림 없이 staff-accessories.css 의 모양(.acc-*)을 SD 상자 비율로 얹는다 */
          art = node("div", "", "shop-product-art shop-acc-art" + (product.accBundle ? " is-bundle" : ""));
          art.setAttribute("aria-hidden", "true");
          const box = node("span", "", "shop-acc-box");
          const shapes = product.accBundle
            ? (window.SGBAccessories ? window.SGBAccessories.SLOTS.map(slot => slot.shape) : [])
            : [product.accShape];
          for (const shape of shapes) box.append(node("i", "", "acc acc-" + shape));
          art.append(box);
        } else {
          art = node("img", "", "shop-product-art");
          art.src = product.image;
          art.alt = "";
          if (product.artPos) art.style.objectPosition = product.artPos;
          if (product.kind === "skin") {
            const def = CHAR_SKINS.find(skin => skin.id === product.skin);
            if (def) art.style.filter = def.filter;
          }
        }
        const info = node("div", "", "shop-product-info");
        info.append(
          node("span", product.category, "shop-product-category"),
          node("h4", product.name),
          node("p", product.description || product.desc || ""),
        );
        if (skinGrade) {
          info.append(node("span", product.char + " · " + rankUpLabel(skinGrade), "shop-rank-chip " + rankUpClass(skinGrade)));
        }
        if (!product.kind) info.append(node("span", "출시 예정", "shop-product-status"));
        else info.append(shopPaidBlock(business, product));
        card.append(art, info);
        return card;
      }));
    }

    for (const category of categories) {
      const filter = button(category, () => {
        for (const other of filters.children) other.setAttribute("aria-pressed", String(other === filter));
        shopCategory=category; showProducts(category);
      });
      filter.setAttribute("aria-pressed", String(category === shopCategory));
      filters.append(filter);
    }
    showProducts(shopCategory);
    body.append(hero, filters, grid);
  }

  /* ---------------------------------------------------------
     건물 관리 — 현민 님 2026-12-01 통화: "건물 관리를 바꾸는 걸로. 아예." +
     "층 증축하는 것도 넣고 싶고, 매장 업종을 변경하는 것도, 인테리어 관리도"
     ("아, 건물 관리니까 점장 관리는 아니겠다").
     · 증축: 지금 층/최대 5층과 [1개 층 증축]
     · 층 카드: 업종 고르기 → 개업(미분양) / 매장 철거(영업 중)
     · 인테리어 세트: 1 기본 → 2 모던(+25%) → 3 프리미엄(+60%) — 그 층 매출에 바로 반영
     점장 배치·관리 버튼은 이 화면에서 뺐다(직원 관리에서 한다).
     --------------------------------------------------------- */
  function renderBuilding(business) {
    const openFloors = business.floors.filter(storeIsOpen).length;
    const buildingCount = buildingFloors(business).length;
    body.append(node("p", "건물 가치 " + formatWon(buildingValue(business)) + " · " + business.floors.length
      + "층(영업 " + openFloors + ") · 누적 매출 " + formatWon(business.revenue)
      + (buildingCount ? " · 공사 중 " + buildingCount + "층" : "")
      + salesNote(business), "panel-status bld-status"));

    body.append(extensionBlock(business));

    body.append(node("h3", "내 층", "panel-section-title"));
    body.append(node("p", "미분양 층에서 업종을 골라 개업할 수 있습니다. 영업 중인 매장은 철거 후 다시 개업할 수 있습니다.",
      "panel-section-note"));
    for (let level = business.floors.length; level >= 1; level--) {
      body.append(buildingFloorCard(business, level, business.floors[level - 1]));
    }

    /* 건물 옆 현수막 — 2026-12-10 현민 님 "모양도 내가 선택해서 바꿀 수 있게",
       "현수막을 좀 이쁘게", "층수마다 좀 늘어나게". 층마다 한 장이 걸리고,
       여기서 고른 모양·색이 저장본(business.banner)에 남아 다시 들어와도 유지된다. */
    body.append(node("h3", "건물 옆 현수막", "panel-section-title"));
    body.append(node("p", "층마다 한 장씩 걸립니다 — 지금 " + business.floors.length + "층이라 현수막도 "
      + business.floors.length + "장입니다. 모양과 색을 고르면 바로 저장됩니다.", "panel-section-note"));
    body.append(bannerPicker(business));

    if (window.SGBInterior) {
      body.append(button("건물주 사무실", () => {
        dialog.close();
        window.SGBInterior.open("office");
        /* 이 길로 처음 사무실에 들어와도 초반 가이드가 한 번 나온다. */
        guide("office");
      }));
    }
  }

  /* ---------------- 건물 옆 현수막 고르기 ----------------
     모양 6종 · 색 5종. 고르는 즉시 business.banner에 적고 update()로 저장·다시 그리기.
     미리보기는 메인 화면과 같은 .promo-banner 마크업을 작게 줄여 쓴다(같은 CSS). */
  function bannerCatalog() {
    var mod = window.SGBPromoBanner;
    return {
      shapes: mod ? mod.shapes : [{id: "classic", name: "세로 깃발"}],
      colors: mod ? mod.colors : [{id: "violet", name: "보라"}]
    };
  }

  function bannerStyle(business) {
    var cat = bannerCatalog();
    var raw = business && business.banner;
    var shape = raw && cat.shapes.some(function (s) { return s.id === raw.shape; }) ? raw.shape : "classic";
    var color = raw && cat.colors.some(function (c) { return c.id === raw.color; }) ? raw.color : "violet";
    return {shape: shape, color: color};
  }

  function bannerPreview(shape, color, business) {
    var el = node("span", "", "bn-prev promo-banner");
    el.setAttribute("data-shape", shape);
    el.setAttribute("data-color", color);
    el.innerHTML = '<span class="pb-rod"></span><span class="pb-cloth">'
      + '<span class="pb-ribbon"></span>'
      + (window.SGBPromoBanner && window.SGBPromoBanner.preview
        ? window.SGBPromoBanner.preview(shape, business) : '<span class="pb-word">입점 문의</span>')
      + '<span class="pb-tail"></span></span>';
    return el;
  }

  function setBanner(business, patch) {
    var cur = bannerStyle(business);
    if((!patch.shape||patch.shape===cur.shape)&&(!patch.color||patch.color===cur.color)) return;
    if(!window.SGBEnergy.payAction(business,"bld")) return;
    business.banner = {
      shape: patch.shape || cur.shape,
      color: patch.color || cur.color
    };
    var cat = bannerCatalog();
    var shapeName = "";
    var colorName = "";
    for (var i = 0; i < cat.shapes.length; i += 1) if (cat.shapes[i].id === business.banner.shape) shapeName = cat.shapes[i].name;
    for (var j = 0; j < cat.colors.length; j += 1) if (cat.colors[j].id === business.banner.color) colorName = cat.colors[j].name;
    update("현수막을 " + shapeName + " · " + colorName + "으로 바꿨습니다 · " + business.floors.length + "장");
  }

  function bannerPicker(business) {
    var cat = bannerCatalog();
    var cur = bannerStyle(business);
    var wrap = node("div", "", "bn-picker");

    var grid = node("div", "", "bn-grid");
    cat.shapes.forEach(function (shape) {
      var on = shape.id === cur.shape;
      var opt = node("button", "", "bn-opt" + (on ? " is-on" : ""));
      opt.type = "button";
      opt.setAttribute("aria-pressed", String(on));
      opt.setAttribute("aria-label", "현수막 모양 " + shape.name + (on ? " (고름)" : ""));
      opt.append(bannerPreview(shape.id, cur.color, business));
      opt.append(node("b", shape.name));
      opt.addEventListener("click", function () { setBanner(business, {shape: shape.id}); });
      grid.append(opt);
    });
    wrap.append(node("small", "모양", "bn-label"), grid);

    var swatches = node("div", "", "bn-swatches");
    cat.colors.forEach(function (color) {
      var on = color.id === cur.color;
      var sw = node("button", "", "bn-swatch" + (on ? " is-on" : ""));
      sw.type = "button";
      sw.setAttribute("data-color", color.id);
      sw.setAttribute("aria-pressed", String(on));
      sw.setAttribute("aria-label", "현수막 색 " + color.name + (on ? " (고름)" : ""));
      sw.append(node("span", color.name));
      sw.addEventListener("click", function () { setBanner(business, {color: color.id}); });
      swatches.append(sw);
    });
    wrap.append(node("small", "색", "bn-label"), swatches);
    return wrap;
  }

  /* 증축 카드 왼쪽의 작은 미니어처 건물 — 2026-12-25 현민 님
     "증축버튼 좌측에 내 건물 모양 하나 작게 만들어 주고 현재 몇층짜리 건물이고 증축시 올라가는 모양
      넣어줄래? 작은 미니어쳐 처럼 보기 편하게".
     · 공사 시작 시 옥상이 한 층 올라가고 완공 시 새 층이 밝아진다. */
  let bldMiniPrev = null;            /* 바로 앞 증축 카드의 {floors, buildingLevel} — 공사 시작·완공을 알아채 애니메이션을 켠다 */
  function buildingMini(business, floors, max, buildingLevel) {
    const prev = bldMiniPrev;
    const justBuilt = prev && prev.buildingLevel > 0 && prev.floors === floors && !buildingLevel
      ? prev.buildingLevel : 0;
    bldMiniPrev = {floors: floors, buildingLevel: buildingLevel};
    const mini = node("div", "", "bld-mini");
    mini.setAttribute("role", "img");
    mini.setAttribute("aria-label", "내 건물 미니어처 — 지금 " + floors + "층 · 최대 " + max + "층"
      + (buildingLevel ? " · " + buildingLevel + "층 공사 중" : ""));
    mini.style.setProperty("--floors", String(floors));
    mini.dataset.floors = String(floors);
    if (buildingLevel) mini.classList.add("is-building");
    if (justBuilt) mini.classList.add("has-new");
    if (floors >= max) mini.classList.add("is-full");

    const badge = node("span", floors + "F", "bld-mini-badge");
    badge.setAttribute("aria-hidden", "true");
    const ground = node("span", "", "bld-mini-ground");
    ground.setAttribute("aria-hidden", "true");
    mini.append(badge, ground, shopModel(business, buildingLevel, justBuilt));
    return mini;
  }

  /* 건물 관리와 부동산 지도가 같은 층별 외관을 사용한다. */
  function shopModel(business, buildingLevel, justBuilt = 0) {
    const floors = business.floors.length;
    const bodyEl = node("div", "", "bld-mini-body");
    /* 옥상은 CSS order로 최상층 위에 놓는다. */
    const roof = node("div", "", "bld-mini-roof");
    roof.setAttribute("aria-hidden", "true");
    bodyEl.append(roof);
    /* 1F부터 차례대로 — flex-direction: column-reverse라 화면에서는 아래에서 위로 쌓인다 */
    for (let level = 1; level <= floors; level += 1) {
      const fl = node("span", "", "bld-mini-floor");
      fl.dataset.lv = String(level);

      const building = Boolean(buildingLevel) && level === buildingLevel;
      const open = !building && storeIsOpen(business.floors[level - 1]);
      fl.classList.add(building ? "is-building" : (open ? "is-open" : "is-built"));

      if (justBuilt && level === justBuilt) fl.classList.add("is-new");
      bodyEl.append(fl);
    }
    return bodyEl;
  }

  /* 증축 줄 — 지금 몇 층인지 점으로 보여 주고 [1개 층 증축]을 둔다.
     증축비를 내면 층이 공사 중(building)으로 붙어 ECONOMY.buildMs 뒤 미분양 층이 된다.
     그동안 버튼은 "공사 중 · N초"로 잠기고, 한 층이 끝나야 다음 층을 올릴 수 있다. */
  function extensionBlock(business) {
    const block = node("div", "", "bld-extend");
    const floors = business.floors.length;
    const max = ECONOMY.maxFloors;
    const full = floors >= max;
    const nextCost = full ? 0 : expansionCostFor(floors);
    const buildingFloor = business.floors.find(floorIsBuilding) || null;
    const buildingLevel = buildingFloor ? business.floors.indexOf(buildingFloor) + 1 : 0;
    block.append(buildingMini(business, floors, max, buildingLevel));
    const info = node("div", "", "bld-extend-info");
    const text = node("div", "", "bld-extend-text");
    text.append(node("b", "층 증축"));
    text.append(node("small", "지금 " + floors + "층 · 최대 " + max + "층"
      + (full ? "" : " · 한 층 " + formatWon(nextCost)) + " · 공사 " + buildSecondsText()));

    const pips = node("div", "", "bld-pips");
    pips.setAttribute("aria-hidden", "true");
    for (let level = 1; level <= max; level += 1) {
      const pip = node("i", "", level <= floors ? "is-on" : "");
      if (buildingLevel && level === buildingLevel) pip.classList.add("is-building");
      pips.append(pip);
    }
    info.append(text, pips);
    block.append(info);

    const action = button(full ? "최고 " + max + "층"
      : buildingFloor ? floorBuildLabel(buildingFloor)
      : "1개 층 증축 · " + formatWon(nextCost), () => {
      const now = getBusiness();
      if (now.floors.length >= ECONOMY.maxFloors) return;
      /* 공사 중인 층이 있으면 다음 층은 그 층이 끝난 뒤에 — 한 층씩 올린다. */
      if (now.floors.some(floorIsBuilding)) return;
      buy(expansionCostFor(now.floors.length), () => {
        expandFloor(now);
      }, (now.floors.length + 1) + "층 증축 공사 시작 · " + buildSecondsText() + " 뒤 완공됩니다");
    }, full || Boolean(buildingFloor) || business.cash < nextCost);
    if (buildingFloor) {
      action.classList.add("is-building");
      action.dataset.buildFloor = String(buildingLevel);
    }
    block.append(action);
    return block;
  }

  /* 공사 중 층 카드 — 진행 막대와 남은 시간(1초마다 글자만 다시 쓴다). */
  function buildRow(level, floor) {
    const wrap = node("div", "", "bld-build");
    const track = node("span", "", "bld-build-track");
    const fill = node("i", "", "bld-build-fill");
    fill.style.setProperty("--p", (floorBuildProgress(floor) * 100).toFixed(1) + "%");
    track.append(fill);
    const label = node("b", floorBuildLeftSeconds(floor) + "초 남음", "bld-build-count");
    label.dataset.buildFloor = String(level);
    wrap.append(track, label);
    return wrap;
  }

  /* 층 카드 한 장 — 머리(층·업종·인테리어 단계) / 업종 줄 / 인테리어 세트 줄.
     공사 중인 층은 업종·인테리어 대신 진행 막대와 남은 시간만 보여 준다. */
  function buildingFloorCard(business, level, floor) {
    const building = floorIsBuilding(floor);
    const openStore = storeIsOpen(floor);
    const card = node("div", "", "bld-floor-card" + (openStore ? " is-open" : " is-vacant")
      + (building ? " is-building" : ""));
    card.setAttribute("data-bld-floor", String(level));
    card.classList.toggle("is-focus", level === buildingFocusFloor);
    /* 인테리어 단계별 카드 톤 — beta.css가 이 값으로 모던·프리미엄 색을 고른다 */
    card.setAttribute("data-bld-tier", String(openStore ? interiorLevelOf(floor) : 1));

    const head = node("div", "", "bld-floor-head");
    const lv = node("span", level + "F", "bld-floor-lv");
    lv.setAttribute("aria-hidden", "true");
    const title = node("div", "", "bld-floor-title");
    if (building) {
      title.append(node("b", "공사 중"));
      title.append(node("small", "비계·크레인 공사 중 · 끝나면 업종을 고를 수 있습니다"));
    } else {
      title.append(node("b", openStore ? floor.shop : "미분양"));
      if (openStore) {
        const stage = interiorStageOf(floor);
        const income = floor.manager ? "이 층 +" + formatWon(storeSalesAmount(business, floor)) + " · " + salesIntervalText() + "마다"
          : "점장 미배치 · 수입 0";
        title.append(node("small", income + " · 인테리어 " + stage.level + "단계 " + stage.name));
      } else {
        title.append(node("small", "개업비 " + formatWon(ECONOMY.buildCost) + " · 업종을 고르면 간판이 바뀝니다"));
      }
    }
    head.append(lv, title);
    if (building) {
      const badge = node("span", "공사 중", "bld-build-badge");
      head.append(badge);
    }
    /* 층 카드 버튼 — 매장 보기(왼쪽) · 매장 폐업(가운데) · 층 철거(오른쪽).
       현민 님 2026-12-14: "매장 폐업 버튼 하나 만들어주고, 우측에 건물 층 철거로 바꿔줄래?"
       · 매장 폐업 = 업종만 비워 미분양으로 되돌린다(층은 그대로 남는다)
       · 층 철거 = 그 층을 건물에서 없앤다(맨 윗층만, 기본 층수 아래로는 못 내린다) */
    const actions = node("div", "", "bld-floor-actions");
    const warning = node("div", "", "floor-remove-check");
    warning.hidden = true;
    let warningMode = "";   // "" 닫힘 · "close" 매장 폐업 · "raze" 층 철거
    let closeBtn = null;
    let razeBtn = null;

    function closeWarning() {
      warningMode = "";
      warning.hidden = true;
      warning.replaceChildren();
      if (closeBtn) closeBtn.setAttribute("aria-expanded", "false");
      if (razeBtn) razeBtn.setAttribute("aria-expanded", "false");
    }

    function showWarning(mode, trigger) {
      const same = warningMode === mode;
      closeWarning();
      if (same) { trigger.focus(); return; }
      warningMode = mode;
      trigger.setAttribute("aria-expanded", "true");
      const cancel = button("취소", () => { closeWarning(); trigger.focus(); });
      let text;
      let confirm;
      if (mode === "close") {
        const shop = floor.shop;
        text = level + "층 " + shop + "을 폐업할까요? 직원은 대기로 돌아가고 인테리어는 초기화됩니다. 층은 그대로 남고, 다시 개업하면 " + formatWon(ECONOMY.buildCost) + "이 필요합니다.";
        confirm = button("폐업 확정", () => {
          const live = getBusiness();
          if (live.floors[level - 1] !== floor || floor.shop !== shop || !storeIsOpen(floor)) return;
          staffOnFloor(live, level).forEach(person => { person.floor = 0; });
          Object.assign(floor, {shop: "", manager: "", viceManager: "", staffAssigned: 0, interiorLevel: 1});
          delete floor.interiorStyle;
          selectedFloorShops.delete(level);
          update(level + "층 " + shop + " 폐업 완료 · 미분양");
        });
      } else {
        text = level + "층을 건물에서 철거할까요? 이 층의 직원 배치·인테리어가 모두 사라지고 건물은 "
          + (level - 1) + "층이 됩니다. 철거비 환급은 없습니다.";
        confirm = button("층 철거 확정", () => {
          const live = getBusiness();
          if (live.floors[level - 1] !== floor || live.floors.length !== level) return;
          if (live.floors.length <= START_FLOOR_SHOPS.length) return;
          staffOnFloor(live, level).forEach(person => { person.floor = 0; });
          live.floors.pop();
          selectedFloorShops.delete(level);
          update(level + "층 철거 완료 · 건물 " + live.floors.length + "층");
        });
      }
      confirm.classList.add("floor-remove");
      warning.append(node("p", text), cancel, confirm);
      warning.hidden = false;
      cancel.focus();
    }

    if (openStore && window.SGBInterior) {
      const view = button("매장 보기", () => { dialog.close(); window.SGBInterior.open(level); });
      view.classList.add("bld-floor-view");
      actions.append(view);
    }
    if (openStore) {
      closeBtn = button("매장 폐업", () => showWarning("close", closeBtn));
      closeBtn.classList.add("floor-close");
      closeBtn.setAttribute("aria-expanded", "false");
      actions.append(closeBtn);
    }
    /* 층 철거는 매장 폐업을 마친 뒤에만 — 맨 윗층이 미분양일 때만 나온다(현민 님 2026-12-14). */
    if (!building && !openStore && level === business.floors.length
      && business.floors.length > START_FLOOR_SHOPS.length) {
      razeBtn = button("층 철거", () => showWarning("raze", razeBtn));
      razeBtn.classList.add("floor-remove");
      razeBtn.setAttribute("aria-expanded", "false");
      actions.append(razeBtn);
    }
    if (actions.childElementCount) head.append(actions);

    if (openStore) {
      const details = title.querySelector("small");
      details.classList.add("floor-income-note");
      card.append(head, details, warning);
    } else {
      card.append(head);
      if (actions.childElementCount) card.append(warning);
    }


    /* 공사 중 — 업종·인테리어·매장 보기는 모두 잠기고 진행만 보인다. */
    if (building) {
      card.append(buildRow(level, floor));
      return card;
    }

    if (!openStore) card.append(openFloorRow(business, level));
    if (openStore) card.append(interiorRow(business, level, floor));
    return card;
  }

  /* 미분양 층 — 업종을 고르고 [개업]. 고른 업종의 성격 한 줄과 그 업종 개업비가
     버튼에 바로 반영된다(2026-12-14 새 업종 3종). */
  function openFloorRow(business, level) {
    const wrap = node("div", "", "bld-floor-row");
    const lockedShop = fixedShopForFloor(level);
    const defaultShop = lockedShop || FLOOR_DEFAULT_SHOP[level] || FLOOR_SHOPS[0];
    const note = node("small", "", "");
    note.classList.add("bld-shop-trait");
    let action = null;
    const refresh = shop => {
      const info = shopInfoOf(shop);
      note.textContent = (info.trait ? info.trait + " · " : "") + "개업비 " + formatWon(info.cost)
        + " · 정산 " + formatWon(info.income) + "/회" + (lockedShop ? " · 1층은 " + lockedShop + " 고정" : "");
      if (action) {
        action.textContent = "개업 · " + formatWon(info.cost);
        action.disabled = getBusiness().cash < info.cost;
      }
    };
    /* 2026-12-21 현민 님 — 1층은 편의점 고정. 다른 업종을 고를 수 없게 잠근다. */
    const shopChoices = lockedShop ? [lockedShop] : FLOOR_SHOPS;
    const select = dropdown(level + "층 업종", shopChoices.map(shop => [shop, shop]),
      lockedShop || selectedFloorShops.get(level) || defaultShop, shop => {
        if (lockedShop) return;
        selectedFloorShops.set(level, shop);
        refresh(shop);
      });
    select.setAttribute("data-floor-shop", String(level));
    if (lockedShop) {
      select.disabled = true;
      select.setAttribute("data-floor-shop-locked", "1");
      select.setAttribute("aria-label", level + "층 업종 · " + lockedShop + " 고정");
    }
    const label = node("label", "업종", "bld-field-label");
    label.append(select);
    wrap.append(label);
    wrap.append(note);
    action = button("개업 · " + formatWon(shopInfoOf(select.value).cost), () => {
      const chosen = select.value;
      const result = openVacantFloor(getBusiness(), level, chosen);
      if (result === "cash") {
        update("현금이 부족합니다 · " + chosen + " 개업비 " + formatWon(shopInfoOf(chosen).cost));
        return;
      }
      if (result !== "opened") return;
      selectedFloorShops.delete(level);
      update(level + "층 " + chosen + " 개업 완료 · 간판과 분양 현수막이 바뀌었습니다");
      /* 첫 개업이면 초반 가이드(서하 첫 알바 제안 → 이어서 노식 첫 점장 제안)가 뜬다. */
      guide("open");
    }, business.cash < shopInfoOf(select.value).cost);
    /* 2026-12-24 현민 님 — 1장 '1호점의 불'(s1-3)을 받은 뒤 1층 미분양 [개업] 버튼만 깜빡여 시선을 끈다.
       2층 버튼은 깜빡이지 않고, 1층을 개업하면 버튼 자체가 사라져 깜빡임이 멈춘다. */
    action.setAttribute("data-floor-open", String(level));
    const storeQuestPending = (() => {
      const st = business.story || {};
      const cleared = Array.isArray(st.cleared) ? st.cleared : [];
      const anyOpen = (Array.isArray(business.floors) ? business.floors : []).some(f => f && f.shop && !f.building);
      return (Number(st.chapter) || 1) === 1 && cleared.indexOf("s1-1") >= 0
        && cleared.indexOf("s1-3") < 0 && !anyOpen;
    })();
    if (level === 1 && storeQuestPending) action.classList.add("is-open-pulse");
    wrap.append(action);
    refresh(select.value);
    return wrap;
  }

  /* 인테리어 세트 줄 — 1 기본 → 2 모던 → 3 프리미엄. 지금 단계를 켜 두고
     다음 단계 값과 효과(매출 배율·손님)를 보여 준다. 최고 단계면 버튼을 꺼 둔다. */
  function interiorRow(business, level, floor) {
    const current = interiorLevelOf(floor);
    const stages = ECONOMY.interiorLevels;
    const wrap = node("div", "", "bld-interior");
    const top = node("div", "", "bld-interior-top");
    top.append(node("b", "인테리어 세트"));
    top.append(node("small", interiorEffectText(stages[current - 1])));
    wrap.append(top);

    const steps = node("ol", "", "bld-steps");
    steps.setAttribute("aria-label", level + "층 인테리어 단계");
    for (const stage of stages) {
      const state = stage.level === current ? " is-now" : stage.level < current ? " is-done" : "";
      const item = node("li", "", "bld-step" + state);
      item.append(node("b", stage.level + "단계"), node("span", stage.name));
      if (stage.level === current) item.setAttribute("aria-current", "step");
      steps.append(item);
    }
    wrap.append(steps);

    if (current >= stages.length) {
      const done = button("최고 단계", () => {}, true);
      done.classList.add("bld-interior-max");
      wrap.append(done);
      return wrap;
    }
    const next = stages[current];
    const up = button((current + 1) + "단계 " + next.name + " · " + formatWon(next.cost), () => {
      const result = upgradeFloorInterior(getBusiness(), level);
      if (result === "cash") {
        update("현금이 부족합니다.");
        return;
      }
      if (result !== "upgraded") return;
      const stage = interiorStageOf(getBusiness().floors[level - 1]);
      const floorNow = getBusiness().floors[level - 1];
      update(level + "층 인테리어 " + stage.level + "단계 " + stage.name + " 완료 · " + interiorEffectText(stage)
        + (floorNow.manager ? " (이 층 " + formatWon(storeSalesAmount(getBusiness(), floorNow)) + "/" + salesIntervalText() + ")" : ""));
    }, business.cash < next.cost);
    up.classList.add("bld-interior-up");
    wrap.append(up);
    return wrap;
  }

  /* "이 층 매출 ×1.25 · 손님 +8" — 단계 정의에서 문구를 만든다. */
  function interiorEffectText(stage) {
    if (!stage || !stage.boost) return "기본 제공 · 추가 매출 없음";
    return "이 층 매출 ×" + (1 + stage.boost).toFixed(2) + " · 손님 +" + stage.guest;
  }

  /* ---------------------------------------------------------
     매출 관리 — KPI 4장 + [일별 | 주별] 막대 그래프 + 층수·부지별 비중.
     현민 님 2026-12-01: "매출관리버튼 누르면 매출현황 일별 주별 층수별 그래프랑
     수치로 환산해서 나오게 해줘"
     · 그래프는 CSS 막대만 쓴다(차트 라이브러리 없음).
     · 정산 버튼·인플루언서 배율 안내는 맨 아래에 그대로 남긴다.
     · 열려 있는 동안에는 1초마다 숫자만 다시 쓴다 — 패널을 다시 그리지 않아
       스크롤과 초점이 흔들리지 않는다(건물주 프로필의 startOwnerLive와 같은 방식).
     --------------------------------------------------------- */
  function renderRevenue(business) {
    normalizeSalesHistory(business);
    const breakdown = revenueBreakdown(business);
    const tickTotal = breakdown.reduce((sum, item) => sum + item.tick, 0);
    const influencer = activeInfluencer(business);
    const root = node("div", "", "rev-root");
    const quote = node("section", "", "rev-quote");
    const quoteTop = node("div", "", "rev-quote-top");
    quoteTop.append(node("span", "내 건물 매출", "rev-quote-label"),
      node("span", "실시간 집계", "rev-quote-live"));
    const quoteName = node("h3", getBuildingName() || "내 건물", "rev-quote-name");
    const quoteLabel = node("span", "오늘 매출", "rev-quote-label");
    const quoteValue = node("strong", "", "rev-quote-value");
    const quoteMeta = node("div", "", "rev-quote-meta");
    const quoteDelta = node("span", "", "rev-quote-delta");
    const quoteDate = node("span", "", "rev-quote-date");
    quoteMeta.append(quoteDelta, quoteDate);
    quote.append(quoteTop, quoteName, quoteLabel, quoteValue, quoteMeta);
    root.append(quote);

    function showTrend(pace) {
      if (!Number.isFinite(pace)) return "unknown";
      return Math.round(pace * 1000) === 0 ? "flat" : pace > 0 ? "up" : "down";
    }

    /* 악플러가 층에 머무는 동안 — 매출 화면 맨 위에 경고줄 (현민 님 2026-12-04) */
    const haterNow = business.hater && Number(business.hater.until) > Date.now() ? business.hater : null;
    if (haterNow) {
      const banner = node("div", "", "rev-hater");
      const bannerText = node("div");
      bannerText.append(node("b", "악플러 " + haterNow.name + " · " + haterNow.floor + "층 출현"));
      bannerText.append(node("small", "내쫓기 전까지 이 층 매출 -"
        + Math.round(HATER_PENALTY * 100) + "% · 남은 "
        + Math.max(1, Math.ceil((haterNow.until - Date.now()) / 60000)) + "분"));
      banner.append(bannerText);
      root.append(banner);
    }

    /* 2026-12-26 — 5장 '반갑지 않은 손님': 장보·장량이 매장을 방해하는 동안(진행 중인 퀘스트가 있을 때만)
       매출 화면 맨 위에 경고줄을 띄운다. 퇴치·완료 뒤에는 목록이 비어 줄도 사라진다. */
    const intrudersNow = window.SGBStoryIntruders && typeof window.SGBStoryIntruders.active === "function"
      ? window.SGBStoryIntruders.active(business) : [];
    intrudersNow.forEach(intr => {
      const banner = node("div", "", "rev-hater rev-intruder");
      const bannerText = node("div");
      bannerText.append(node("b", intr.title + " 출현"));
      bannerText.append(node("small", intr.note));
      banner.append(bannerText);
      root.append(banner);
    });

    /* ---------- 1. KPI 4장 ---------- */
    const kpis = node("div", "", "rev-kpis");
    function kpiTile(label, noteText, extraClass) {
      const tile = node("div", "", "rev-kpi" + (extraClass ? " " + extraClass : ""));
      tile.append(node("span", label, "rev-kpi-label"));
      const value = node("b", "", "rev-kpi-value");
      const note = node("small", noteText, "rev-kpi-note");
      tile.append(value, note);
      kpis.append(tile);
      return {tile, value, note};
    }
    const kpiTotal = kpiTile("누적 매출", "", "");
    const kpiTick = kpiTile("이번 정산", "", "is-tick");
    const kpiCash = kpiTile("보유 현금", "", "");
    /* 매출이 들어오는 흐름을 차트 아래에 설명한다. */
    let noSalesMessage = null;
    if (tickTotal === 0) {
      const empty = node("div", "", "rev-empty");
      empty.append(node("b", "아직 매출이 없습니다"));
      empty.append(node("span", "건물 관리에서 업종을 고르고 점장을 배치하면 5초마다 매출이 쌓입니다."));
      const go = node("button", "건물 관리", "rev-empty-go");
      go.type = "button";
      go.addEventListener("click", () => open("bld"));
      empty.append(go);
      noSalesMessage = empty;
    }

    /* ---------- 2. 매출 추이 — [일별 | 주별] 꺾은선 그래프 ---------- */
    const chartCard = node("section", "", "rev-card");
    const chartHead = node("header", "", "rev-card-head");
    chartHead.append(node("h3", "매출 추이", "rev-card-title"));
    const tabs = node("div", "", "rev-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "매출 추이 보기");
    const tabButtons = {};
    for (const [view, label] of [["day", "일별"], ["week", "주별"]]) {
      const tab = node("button", label, "rev-tab");
      tab.type = "button";
      tab.dataset.revView = view;
      tab.setAttribute("role", "tab");
      tab.addEventListener("click", () => setRevenueView(view));
      tabs.append(tab);
      tabButtons[view] = tab;
    }
    chartHead.append(tabs);
    chartCard.append(chartHead);

    /* ---------- 2. 매출 추이 — 꺾은선 그래프 [일별 | 주별] ----------
       (현민 님 2026-12-03: "매출관리 부분은 꺾은선 그래프로 바꿔줘")
       막대 대신 선 하나로 그리고, 점·금액·날짜를 함께 적는다. 좌표는 viewBox 안에서만
       그리므로 세로·가로 어떤 화면에서도 잘리지 않고 그대로 줄어든다(SVG라 선명하다). */
    /* 그래프 폭 — 패널을 열기 전(render가 showModal보다 먼저)에는 본문 폭을 잴 수 없어서
       화면 폭으로 같은 값을 어림한다. 이후 회전·창 크기 변경은 resize에서 다시 그린다. */
    const chartAvailable = body.clientWidth > 120
      ? body.clientWidth - 26
      : Math.min(window.innerWidth || 360, 760) - 66;
    const CHART = {
      width: Math.max(300, Math.min(560, Math.round(chartAvailable))),
      height: 200, left: 46, right: 14, top: 32, bottom: 34,
    };
    const SVG_NS = "http://www.w3.org/2000/svg";

    function svgNode(tag, attributes = {}) {
      const element = document.createElementNS(SVG_NS, tag);
      for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
      return element;
    }

    /* 축 위쪽 눈금 — 1·1.2·1.5·2·2.5·3·4·5·6·8·10 배로 딱 떨어지는 값. */
    function niceMax(value) {
      if (!(value > 0)) return 0;
      const power = Math.pow(10, Math.floor(Math.log10(value)));
      for (const step of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
        if (value <= power * step) return power * step;
      }
      return power * 10;
    }

    /* 그래프 한 벌(점 개수만큼 자리를 잡아 둔다) — 값은 paint가 갈아 끼운다. */
    function buildLineChart(count, key) {
      const {width, height, left, right, top, bottom} = CHART;
      const svg = svgNode("svg", {
        viewBox: "0 0 " + width + " " + height,
        width, height,
        class: "rev-chart-svg",
        role: "img",
        "aria-label": "매출 추이 꺾은선 그래프",
      });
      const gradientId = "rev-chart-fill-" + key;
      const defs = svgNode("defs");
      const gradient = svgNode("linearGradient", {id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1"});
      gradient.append(
        svgNode("stop", {offset: "0", class: "rev-chart-gradient-stop", "stop-opacity": ".22"}),
        svgNode("stop", {offset: "1", class: "rev-chart-gradient-stop", "stop-opacity": "0"}),
      );
      defs.append(gradient);
      svg.append(defs);

      const plotBottom = height - bottom;
      const axisLabels = [];
      for (let index = 0; index <= 3; index += 1) {
        const y = top + (plotBottom - top) * (index / 3);
        svg.append(svgNode("line", {
          x1: left, y1: y.toFixed(1), x2: width - right, y2: y.toFixed(1),
          class: index === 3 ? "rev-chart-base" : "rev-chart-grid",
        }));
        const label = svgNode("text", {
          x: left - 7, y: (y + 3.4).toFixed(1), class: "rev-chart-y", "text-anchor": "end",
        });
        svg.append(label);
        axisLabels.push(label);
      }

      const area = svgNode("path", {class: "rev-chart-area", fill: "url(#" + gradientId + ")"});
      const line = svgNode("path", {class: "rev-chart-line"});
      svg.append(area, line);

      const marks = [];
      for (let index = 0; index < count; index += 1) {
        const halo = svgNode("circle", {r: 6.5, class: "rev-chart-halo"});
        const dot = svgNode("circle", {r: 3.3, class: "rev-chart-dot"});
        const value = svgNode("text", {class: "rev-chart-value", "text-anchor": "middle"});
        const label = svgNode("text", {class: "rev-chart-x", "text-anchor": "middle"});
        const date = svgNode("text", {class: "rev-chart-x is-date", "text-anchor": "middle"});
        svg.append(halo, dot, value, label, date);
        marks.push({halo, dot, value, label, date});
      }
      return {svg, marks, area, line, axisLabels};
    }

    /* 그린 값 다시 칠하기 — 매출이 들어올 때마다 1초에 한 번 불린다. */
    function paintLineChart(chart, series) {
      const {width, height, left, right, top, bottom} = CHART;
      const plotWidth = width - left - right;
      const plotHeight = height - top - bottom;
      const baseY = height - bottom;
      const amounts = series.map(point => Math.max(0, Number(point?.amount) || 0));
      const peak = Math.max(0, ...amounts);
      const max = niceMax(peak);
      chart.axisLabels.forEach((label, index) => {
        label.textContent = max > 0 ? revenueAxisLabel(max * (1 - index / 3)) : (index === 3 ? "0" : "");
      });
      const step = amounts.length > 1 ? plotWidth / (amounts.length - 1) : 0;
      const coordinates = amounts.map((amount, index) => ({
        x: left + step * index,
        y: max > 0 ? baseY - (amount / max) * plotHeight : baseY,
        amount,
      }));
      const path = coordinates.map((point, index) =>
        (index ? "L" : "M") + point.x.toFixed(1) + " " + point.y.toFixed(1)).join(" ");
      chart.line.setAttribute("d", path);
      chart.area.setAttribute("d", path
        + " L" + coordinates[coordinates.length - 1].x.toFixed(1) + " " + baseY.toFixed(1)
        + " L" + coordinates[0].x.toFixed(1) + " " + baseY.toFixed(1) + " Z");
      const last = chart.marks.length - 1;
      /* 좁은 화면에서는 점 사이가 좁아 금액이 겹친다 — 짝수 번째 점과 오늘만 금액을 적는다. */
      const dense = coordinates.length > 1 && (plotWidth / (coordinates.length - 1)) < 44;
      chart.marks.forEach((mark, index) => {
        const point = coordinates[index];
        const source = series[index] || {};
        const now = Boolean(source.today || source.current);
        const anchor = index === 0 ? "start" : index === last ? "end" : "middle";
        mark.halo.setAttribute("cx", point.x.toFixed(1));
        mark.halo.setAttribute("cy", point.y.toFixed(1));
        mark.halo.classList.toggle("is-now", now);
        mark.dot.setAttribute("cx", point.x.toFixed(1));
        mark.dot.setAttribute("cy", point.y.toFixed(1));
        mark.dot.classList.toggle("is-now", now);
        mark.value.setAttribute("x", point.x.toFixed(1));
        mark.value.setAttribute("y", Math.max(11, point.y - 8).toFixed(1));
        mark.value.setAttribute("text-anchor", anchor);
        mark.value.textContent = max > 0 && (!dense || now || index % 2 === 0)
          ? revenueWonShort(point.amount) : "";
        mark.value.classList.toggle("is-now", now);
        mark.label.setAttribute("x", point.x.toFixed(1));
        mark.label.setAttribute("y", (baseY + 14).toFixed(1));
        mark.label.setAttribute("text-anchor", anchor);
        mark.label.textContent = source.barLabel || "";
        mark.label.classList.toggle("is-now", now);
        mark.date.setAttribute("x", point.x.toFixed(1));
        mark.date.setAttribute("y", (baseY + 24).toFixed(1));
        mark.date.setAttribute("text-anchor", anchor);
        mark.date.textContent = source.subLabel || "";
      });
    }

    const daySeries = salesDailySeries(business);
    const weekSeries = salesWeeklySeries(business);
    const dayPane = node("div", "", "rev-pane");
    dayPane.dataset.revPane = "day";
    const dayChart = buildLineChart(daySeries.length, "day");
    const dayNow = node("p", "", "rev-chart-now");
    const dayWrap = node("div", "", "rev-chart-wrap");
    dayWrap.append(dayChart.svg);
    dayPane.append(dayWrap, dayNow,
      node("p", "지난 날은 지금 건물 규모로 게임 하루(" + REVENUE_DAY_LABEL + ") 영업한 기준입니다. 오늘 점은 정산이 들어올 때마다 올라갑니다.", "rev-note"));
    const weekPane = node("div", "", "rev-pane");
    weekPane.dataset.revPane = "week";
    weekPane.hidden = true;
    const weekChart = buildLineChart(weekSeries.length, "week");
    const weekNow = node("p", "", "rev-chart-now");
    const weekWrap = node("div", "", "rev-chart-wrap");
    weekWrap.append(weekChart.svg);
    weekPane.append(weekWrap, weekNow,
      node("p", "오늘부터 거꾸로 7일씩 묶은 4주입니다. 이번 주는 오늘까지만 들어 있어 아직 진행 중입니다.", "rev-note"));
    chartCard.append(dayPane, weekPane);
    root.append(chartCard, kpis);
    if (noSalesMessage) root.append(noSalesMessage);

    /* ---------- 3. 층수·부지별 매출 — 비중 막대 + 5초·분·일 환산 ---------- */
    const storeCard = node("section", "", "rev-card");
    const storeHead = node("header", "", "rev-card-head");
    storeHead.append(node("h3", "층수·부지별 매출", "rev-card-title"));
    const storeSub = node("span", "", "rev-card-sub");
    storeHead.append(storeSub);
    storeCard.append(storeHead);

    const storeWrap = node("div", "", "rev-stores");
    const storeNodes = [];
    for (const item of breakdown) {
      const rowEl = node("div", "", "rev-store" + (item.vacant ? " is-vacant" : ""));
      rowEl.dataset.revStore = item.key;
      const head = node("div", "", "rev-store-head");
      head.append(node("span", item.tag, "rev-store-tag"));
      head.append(node("b", item.name, "rev-store-name"));
      if (item.badge) head.append(node("span", item.badge, "rev-store-badge"));
      const share = node("span", "", "rev-store-share");
      head.append(share);
      const track = node("div", "", "rev-share-track");
      const fill = node("i", "", "rev-share-fill");
      track.append(fill);
      const nums = node("div", "", "rev-store-nums");
      function numCell(label) {
        const cell = node("span", "", "rev-num");
        cell.append(node("i", label, "rev-num-label"));
        const value = node("b", "", "rev-num-value");
        cell.append(value);
        nums.append(cell);
        return value;
      }
      const tickValue = numCell("5초");
      const minuteValue = numCell("분당");
      const dayValue = numCell("일 환산");
      const noteLine = node("p", item.note, "rev-store-note");
      rowEl.append(head, track, nums, noteLine);
      /* 매출이 안 잡히는 칸은 그 자리에서 바로 고칠 수 있게 작은 버튼을 둔다. */
      if (item.vacant) {
        const fix = node("button", item.where === "floor" ? "개업" : "부동산", "rev-store-fix");
        fix.type = "button";
        fix.addEventListener("click", () => {
          if (item.where === "floor") open("bld", {floor: item.floor});
          else open("estate", {lot: item.lotIndex});
        });
        head.append(fix);
      }
      storeWrap.append(rowEl);
      storeNodes.push({item, share, fill, tickValue, minuteValue, dayValue, noteLine, rowEl});
    }
    storeCard.append(storeWrap);
    storeCard.append(node("p", "비중은 건물 전체 " + salesIntervalText() + " 정산에서 이 칸이 차지하는 몫입니다."
      + " 일 환산은 게임 하루 " + REVENUE_DAY_LABEL + "(정산 " + REVENUE_DAY_TICKS.toLocaleString("ko-KR") + "회) 기준.", "rev-note"));
    if (business.floors.length < ECONOMY.maxFloors) {
      /* 남은 층이 하나면 "5층은", 둘이면 "4층부터 5층까지는"으로 읽히게 한다. */
      const nextFloor = business.floors.length + 1;
      const floorRange = nextFloor === ECONOMY.maxFloors
        ? nextFloor + "층은"
        : nextFloor + "층부터 " + ECONOMY.maxFloors + "층까지는";
      storeCard.append(node("p", floorRange + " 증축하면 여기에 함께 잡힙니다.", "rev-note"));
    }
    root.append(storeCard);

    /* ---------- 4. 영업 정산 · 배율 안내 (기존 기능 유지) ---------- */
    const foot = node("div", "", "rev-settle");
    const footText = node("div", "", "rev-settle-text");
    footText.append(node("b", "영업 정산", "rev-settle-title"));
    const settleNote = node("small", "", "rev-settle-note");
    footText.append(settleNote);
    const boostRow = node("span", "", "rev-settle-boost");
    boostRow.hidden = !influencer;
    footText.append(boostRow);
    const footActions = node("div", "", "rev-settle-actions");
    const pull = button("매출 받기", () => settle(business), tickTotal === 0);
    pull.classList.add("rev-settle-btn");
    const hire = button("점장 배치", () => open("staff"));
    footActions.append(pull, hire);
    foot.append(footText, footActions);
    root.append(foot);

    body.append(root);

    /* ---------- 값 채우기 ---------- */
    function paintSummary(live, items) {
      const total = items.reduce((sum, item) => sum + item.tick, 0);
      const today = salesTodayAmount(live);
      kpiTotal.value.textContent = revenueWonKpi(live.revenue);
      kpiTotal.note.textContent = "오늘 +" + formatWon(today);
      quoteValue.textContent = formatWon(today);
      const pace = salesTodayPace(live);
      const trend = showTrend(pace);
      quote.dataset.trend = trend;
      quoteDelta.textContent = trend === "unknown" ? "비교할 어제 기록 없음"
        : (trend === "up" ? "▲ " : trend === "down" ? "▼ " : "") + revenuePercentText(pace) + " · 어제 같은 시간대 추정 대비";
      quoteDate.textContent = salesDateShort(live.salesHistory.dayStart.date);
      kpiTick.value.textContent = revenueWonKpi(total);
      kpiTick.note.textContent = "분 " + formatWon(total * REVENUE_MINUTE_TICKS)
        + " · 일 " + revenueWonShort(total * REVENUE_DAY_TICKS) + "원";
      kpiCash.value.textContent = revenueWonKpi(live.cash);
      const lastWeek = salesDailySeries(live).reduce((sum, point) => sum + point.amount, 0);
      kpiCash.note.textContent = "최근 7일 " + revenueWonShort(lastWeek) + "원 벌기";
      storeSub.textContent = formatWon(total) + " / " + salesIntervalText();
      settleNote.textContent = "점장 배치 매장당 " + formatWon(ECONOMY.revenuePerManager) + " · "
        + salesIntervalText() + "마다 자동" + interviewNote(live);
      /* 섭외가 끝나면 배율 줄도 그 자리에서 사라진다. */
      const liveInfluencer = activeInfluencer(live);
      boostRow.hidden = !liveInfluencer;
      boostRow.replaceChildren();
      if (liveInfluencer) {
        boostRow.append(node("b", liveInfluencer.name), node("i", "인플루언서 "
          + formatMultiplier(influencerMultiplier(live)) + " · "
          + modelTimeLeft(liveInfluencer)));
      }
      pull.disabled = total === 0;
      items.forEach((item, index) => {
        const entry = storeNodes[index];
        if (!entry) return;
        const share = total > 0 ? item.tick / total : 0;
        entry.share.textContent = item.tick > 0 ? (share * 100).toFixed(1) + "%" : "—";
        entry.fill.style.width = Math.max(0, Math.min(100, share * 100)) + "%";
        entry.tickValue.textContent = formatWon(item.tick);
        entry.minuteValue.textContent = formatWon(item.tick * REVENUE_MINUTE_TICKS);
        entry.dayValue.textContent = formatWon(item.tick * REVENUE_DAY_TICKS);
        entry.noteLine.textContent = item.note;
      });
    }

    function paintAll(live) {
      const days = salesDailySeries(live);
      paintLineChart(dayChart, days);
      const today = days[days.length - 1];
      const yesterday = days.length > 1 ? days[days.length - 2].amount : 0;
      const pace = salesTodayPace(live);
      dayChart.svg.dataset.trend = showTrend(pace);
      dayNow.textContent = "오늘 " + salesDateShort(salesDayOffset(0)) + " · " + formatWon(today?.amount || 0)
        + (Number.isFinite(pace) ? " · 어제 같은 시간 대비 " + revenuePercentText(pace) : "")
        + (yesterday > 0 ? " · 어제 하루 " + revenueWonShort(yesterday) + "원" : "");
      const weeks = salesWeeklySeries(live);
      paintLineChart(weekChart, weeks);
      const thisWeek = weeks[weeks.length - 1];
      const weekPace = salesWeekProgressGrowth(live);
      weekChart.svg.dataset.trend = showTrend(weekPace);
      weekNow.textContent = "이번 주 " + revenueWonShort(thisWeek?.amount || 0) + "원"
        + (Number.isFinite(weekPace) ? " · 전주 대비 " + revenuePercentText(weekPace) : "");
      paintSummary(live, revenueBreakdown(live));
    }

    paintAll(business);
    setRevenueView(revenueView);

    /* 열려 있는 동안 1초마다 — 자정을 넘기면 한 번만 다시 그린다. */
    const dayKey = salesDateKey();
    startRevenueLive(live => {
      if (salesDateKey() !== dayKey) { render(); return; }
      paintAll(live);
    });

    /* 탭 — 패널을 다시 그리지 않고 두 벌 중 하나만 보여 준다. */
    function setRevenueView(view) {
      revenueView = view === "week" ? "week" : "day";
      dayPane.hidden = revenueView !== "day";
      weekPane.hidden = revenueView !== "week";
      for (const [key, tab] of Object.entries(tabButtons)) {
        const on = key === revenueView;
        tab.classList.toggle("is-on", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
      }
    }
  }

  /* ---------------------------------------------------------
     부동산 — 왼쪽·오른쪽 부지를 사고, 그 위에 작은 건물을 올린다.
     (현민 님 2026-12-01: "삼국지 건물주 부지 매입 쪽으로 … 테스트용으로 만들어 줄래")
     · 부지 1칸당 소형 건물 1칸, 층 증축 없음, 철거·교체 자유
     · 미매입 → [부지 매입], 빈 땅 → 건물 목록에서 [건설], 건물이 서면 정보와 [철거 / 교체]
     --------------------------------------------------------- */
  /* ── 근처 텃밭·논밭 (2026-12-15 현민 님) ─────────────────────────────
     "부동산 버튼에서 근처 텃밭·논밭 임대나 구매가 가능하게 해줄래? 땅을."
     · 부동산(estate) 창과 부동산·지도(market) 창 아래에 같은 목록을 붙인다 —
       하단 「부동산」 버튼은 지도 창을, 오른쪽 「동네 상권」은 부동산 창을 열기 때문이다.
     · [임대하기]·[사기]를 누르면 그 자리에 계약서 카드가 펼쳐지고,
       [계약하기]를 한 번 더 눌러야 현금이 나간다(실수로 눌러 사지 않게).
     · 사면 그 땅의 밭칸이 텃밭에 영구히 붙고, 빌리면 한 달 동안 붙는다. */
  let landConfirm = null;

  function nearbyLandSection(business) {
    const section = node("section", "", "near-lands");
    const states = NEARBY_LANDS.map(land => nearbyLandStatus(business, land).state);
    const ownedCount = states.filter(state => state === "owned").length;
    const leasedCount = states.filter(state => state === "leased").length;
    const usablePlots = NEARBY_LANDS.reduce((sum, land) =>
      sum + (nearbyLandUsable(business, land) ? land.plots : 0), 0);
    section.append(node("h3", "근처 텃밭·논밭", "panel-section-title"));
    section.append(node("p", "지도 둘레에서 땅을 빌리거나 삽니다. 산 땅·임대한 땅은 텃밭 화면에 "
      + "새 밭칸으로 이어져 작물을 심고 거둘 수 있습니다.", "panel-section-note"));
    section.append(node("p", "내 땅 " + ownedCount + "곳"
      + (leasedCount ? " · 임대중 " + leasedCount + "곳" : "")
      + " · 지금 쓰는 밭 " + usablePlots + "칸 · 보유 현금 " + formatWon(business.cash), "near-land-summary"));
    const list = node("div", "", "near-land-list");
    for (const land of NEARBY_LANDS) list.append(nearbyLandCard(business, land));
    section.append(list);
    const foot = node("div", "", "near-land-foot");
    foot.append(node("small", "임대료는 한 달치를 미리 냅니다. 기간이 끝나면 밭칸이 잠기고, "
      + "[한 달 연장]을 누르면 다시 쓸 수 있습니다.", "near-land-foot-note"));
    if (usablePlots > 0) {
      foot.append(button("텃밭에서 내 밭 보기", () => open("garden")));
    }
    section.append(foot);
    body.append(section);
    return section;
  }

  /* 땅 한 장 — 그림·이름·면적·값·상태·버튼. 확인 중이면 그 아래에 계약서 카드. */
  function nearbyLandCard(business, land) {
    const status = nearbyLandStatus(business, land);
    const usable = status.state === "owned" || status.state === "leased";
    const card = node("div", "", "near-land-card is-" + status.state);
    card.setAttribute("data-land", land.id);

    const art = node("div", "", "near-land-art");
    art.innerHTML = nearbyLandArtSvg(land.kind);
    art.append(node("span", land.kind, "near-land-kind"));

    const info = node("div", "", "near-land-info");
    info.append(node("strong", land.name));
    info.append(node("small", land.where + " · " + nearbyLandPlotText(land)));
    info.append(node("small", land.trait, "near-land-trait"));
    const badge = node("span", landStatusText(business, land), "near-land-badge is-" + status.state);
    info.append(badge);
    const price = node("small", "임대 " + formatWon(land.rent) + "/월 · 구매 " + formatWon(land.buy),
      "near-land-price");
    info.append(price);
    card.append(art, info);

    const actions = node("div", "", "near-land-actions");
    if (status.state === "owned") {
      actions.append(button("텃밭에서 보기", () => open("garden")));
    } else {
      /* 버튼 글자는 짧게 — 임대료는 바로 위 줄(임대 …원/월)과 계약서 카드에 있다.
         좁은 화면에서 글자가 두 줄로 접히지 않게. */
      const leaseLabel = status.state === "none" ? "임대하기" : "한 달 연장 · " + formatWon(land.rent);
      actions.append(button(leaseLabel, () => {
        landConfirm = {id: land.id, mode: "lease", extend: status.state !== "none"};
        render();
      }, business.cash < land.rent));
      actions.append(button("사기 · " + formatWon(land.buy), () => {
        landConfirm = {id: land.id, mode: "buy"};
        render();
      }, business.cash < land.buy));
      if (status.state !== "none") {
        actions.append(button("해지", () => releaseNearbyLand(land)));
      }
    }
    if (!usable && status.state === "expired") {
      actions.append(node("small", "임대 기간이 끝나 밭칸이 잠겼습니다 · 연장하면 다시 씁니다", "near-land-warn"));
    }
    card.append(actions);

    if (landConfirm && landConfirm.id === land.id) {
      card.append(nearbyLandDeed(business, land, landConfirm.mode, landConfirm.extend));
    }
    return card;
  }

  function landStatusText(business, land) {
    const status = nearbyLandStatus(business, land);
    if (status.state === "owned") return "보유 · 밭 " + land.plots + "칸 사용 중";
    if (status.state === "leased") {
      return "임대중 · " + nearbyLandDateText(status.until) + "까지 (" + nearbyLandLeftText(status.until) + ")";
    }
    if (status.state === "expired") return "임대 만료 · " + nearbyLandDateText(status.until) + "까지였음";
    return "미보유";
  }

  /* 계약서 카드 — 구매·임대 어느 쪽이든 한 번 더 확인받고 현금이 나간다. */
  function nearbyLandDeed(business, land, mode, extend) {
    const buying = mode === "buy";
    const cost = buying ? land.buy : land.rent;
    const from = buying ? 0 : (extend ? Math.max(Date.now(), nearbyLandStatus(business, land).until || 0) : Date.now());
    const until = buying ? 0 : addOneMonth(from);
    const box = node("div", "", "land-deed");
    box.append(node("b", buying ? "부동산 매매계약서" : "부동산 임대차계약서", "land-deed-title"));
    box.append(node("span", buying ? "매매" : "임대", "land-deed-stamp"));
    const terms = node("dl", "", "land-deed-terms");
    const term = (label, value) => terms.append(node("dt", label), node("dd", value));
    term("계약물건", land.name + " · " + land.where);
    term("면적", nearbyLandPlotText(land) + " (텃밭 밭 " + land.plots + "칸)");
    if (buying) {
      term("매매금액", formatWon(land.buy));
    } else {
      term("임대기간", nearbyLandPeriodText(from, until));
      term("임대료", formatWon(land.rent) + " · 한 달치를 미리 냅니다");
    }
    term("남는 현금", formatWon(Math.max(0, business.cash - cost)) + " (보유 " + formatWon(business.cash) + ")");
    term("계약하면", buying
      ? "내 땅이 되어 밭 " + land.plots + "칸이 텃밭에 그대로 남습니다"
      : land.plots + "칸을 " + nearbyLandDateText(until) + "까지 씁니다 · 기간이 끝나면 잠깁니다");
    box.append(terms);
    const actions = node("div", "", "land-deed-actions");
    actions.append(button((buying ? "계약하기 · " : "계약하고 한 달 치르기 · ") + formatWon(cost), () => {
      if (buying) buyNearbyLand(land); else leaseNearbyLand(land, extend);
    }, business.cash < cost));
    actions.append(button("취소", () => { landConfirm = null; render(); }));
    box.append(actions);
    return box;
  }

  function buyNearbyLand(land) {
    const business = getBusiness();
    if (!business) return;
    if (nearbyLandStatus(business, land).state === "owned") { landConfirm = null; render(); return; }
    if (business.cash < land.buy) {
      update("현금이 부족합니다 · " + land.name + " " + formatWon(land.buy));
      return;
    }
    business.cash -= land.buy;
    const record = nearbyLandRecord(business);
    if (!record.owned.includes(land.id)) record.owned.push(land.id);
    delete record.leased[land.id];
    business.nearbyLand = record;
    landConfirm = null;
    update(land.name + " 매입 완료 · " + formatWon(land.buy) + " 차감 · 텃밭에 "
      + nearbyLandPlotText(land) + "이 붙었습니다");
  }

  function leaseNearbyLand(land, extend) {
    const business = getBusiness();
    if (!business) return;
    const record = nearbyLandRecord(business);
    if (record.owned.includes(land.id)) { landConfirm = null; render(); return; }
    if (business.cash < land.rent) {
      update("현금이 부족합니다 · 임대료 " + formatWon(land.rent));
      return;
    }
    const from = extend ? Math.max(Date.now(), Number(record.leased[land.id]) || 0) : Date.now();
    const until = addOneMonth(from);
    business.cash -= land.rent;
    record.leased[land.id] = until;
    business.nearbyLand = record;
    landConfirm = null;
    update(land.name + " 임대 계약 · " + formatWon(land.rent) + " 차감 · "
      + nearbyLandDateText(until) + "까지 씁니다 (텃밭 " + nearbyLandPlotText(land) + ")");
  }

  /* 해지 — 밭을 반납한다. 그 칸에 자라던 작물도 함께 정리한다(다음에 다시 빌리면 빈 밭). */
  function releaseNearbyLand(land) {
    const business = getBusiness();
    if (!business) return;
    const record = nearbyLandRecord(business);
    if (record.owned.includes(land.id) || !record.leased[land.id]) return;
    delete record.leased[land.id];
    business.nearbyLand = record;
    clearNearbyLandCrops(business, land);
    landConfirm = null;
    update(land.name + " 임대 해지 · " + nearbyLandPlotText(land) + "을 반납했습니다");
  }

  /* 그 땅의 밭칸에 심어 둔 것을 지운다 — 해지·만료로 땅을 잃으면 작물도 남기지 않는다. */
  function clearNearbyLandCrops(business, land) {
    const list = Array.isArray(business.gardenPlots) ? business.gardenPlots : null;
    if (!list) return;
    for (let i = 0; i < land.plots; i++) {
      const bed = nearbyLandBedIndex(land.id, i + 1);
      if (bed >= 0) list[bed] = null;
    }
    business.gardenPlots = list;
    if (Array.isArray(business.gardenSeeds)) {
      for (let i = 0; i < land.plots; i++) {
        const bed = nearbyLandBedIndex(land.id, i + 1);
        if (bed >= 0) business.gardenSeeds[bed] = null;
      }
    }
  }

  function gardenLandSection(business) {
    body.append(node("h3", "텃밭 부지", "panel-section-title"));
    const beds = gardenBedSlots(business);
    for (const start of [0, 4]) {
      const group = beds.slice(start, start + 4);
      const empty = group.filter(b => !b.owned).length;
      const rented = group.filter(b => b.kind === "rent").length;
      const title = start ? "분당 텃밭" : "성남 텃밭";
      const box = node("div", "", "gd-deed");
      box.classList.add("property-farm");
      const scene = node("div", "", "farm-view");
      scene.setAttribute("aria-hidden", "true");
      scene.classList.add(start ? "farm-bundang" : "farm-seongnam");
      const slots = node("div", "", "farm-slots");
      group.forEach((bed, i) => {
        const index = start + i;
        const number = (i + 1) + "번";
        if (!bed.owned || bed.kind === "rent") {
          slots.append(node("span", number + " · " + (bed.owned ? "임대" : "미계약"), bed.owned ? "leased" : ""));
          return;
        }
        const label = title + " " + number;
        const price = Math.floor(ECONOMY.gardenPlotBuy * 70 / 100);
        const trigger = node("button", number + " · 소유", "owned");
        trigger.type = "button";
        trigger.append(node("span", "판매", "sale-label"));
        trigger.setAttribute("aria-label", label + " 소유 부지 판매");
        trigger.addEventListener("click", () => {
          if (!box.isConnected || getBusiness() !== business) return;
          body.querySelector(".farm-sale")?.remove();
          const confirm = node("div", "", "farm-sale");
          const planted = Boolean(business.gardenPlots?.[index]?.crop);
          confirm.append(node("strong", label + " 부지를 판매할까요?"),
            node("small", "받을 금액 " + formatWon(price) + " · 매입가의 70%"));
          if (planted) confirm.append(node("small", "판매하면 이 칸의 작물이 사라집니다. 보관하려면 먼저 수확하세요.", "sale-warning"));
          const cancel = button("취소", () => { confirm.remove(); trigger.focus(); });
          const sell = button("판매 확정", () => {
            if (!confirm.isConnected || getBusiness() !== business) return;
            const current = gardenBedSlots(business);
            const selected = current[index];
            if (!selected?.owned || selected.kind !== bed.kind || selected.at !== bed.at || selected.kind === "rent") return render();
            if (!planted && business.gardenPlots?.[index]?.crop) return trigger.click();
            confirm.remove();
            current[index] = {owned:false, kind:"", at:0, deposit:0};
            business.gardenBeds = current;
            if (Array.isArray(business.gardenPlots)) business.gardenPlots[index] = null;
            if (Array.isArray(business.gardenSeeds)) business.gardenSeeds[index] = null;
            business.cash += price;
            update(label + " 판매 완료 · " + formatWon(price) + " 입금");
          });
          confirm.append(cancel, sell);
          slots.after(confirm);
          cancel.focus({preventScroll:true});
          confirm.scrollIntoView({block:"nearest"});
        });
        slots.append(trigger);
      });
      box.append(scene, node("strong", title), slots, node("small",
        "소유 " + (4 - empty - rented) + "칸 · 임대 " + rented + "칸 · 남은 " + empty + "칸"));
      if (empty) {
        const deposit = ECONOMY.gardenPlotDeposit;
        const contract = kind => {
          const current = gardenBedSlots(business);
          const vacant = current.slice(start, start + 4).filter(b => !b.owned);
          if (vacant.length !== empty || getBusiness() !== business) return render();
          const rent = kind === "rent";
          buy(empty * (rent ? deposit : ECONOMY.gardenPlotBuy), () => {
            for (const bed of vacant) Object.assign(bed,
              {owned:true, kind, at:Date.now(), deposit:rent ? deposit : 0});
            business.gardenBeds = current;
          }, title + " · " + empty + "칸 " + (rent ? "임대" : "구매") + " 완료");
        };
        box.append(node("small", "남은 " + empty + "칸 일괄 계약 · 임대 시 월 " + formatWon(empty * ECONOMY.gardenPlotRent)),
          button("임대 · 보증금 " + formatWon(empty * deposit), () => contract("rent")),
          button("매입 총액 " + formatWon(empty * ECONOMY.gardenPlotBuy), () => contract("buy")));
      }
      body.append(box);
    }
  }

  /* ---------------------------------------------------------
     동네 상권 — 유동인구 지도 (2026-12-18)
     오른쪽 메뉴 「동네 상권」(.hs.pill-market → panel "alley")을 누르면 열린다.
     하단 「부동산」 버튼(부동산 • 지도, panel "market")은 그대로 둔다.
     · 위: 내 골목 매출 · 전체/내 골목 유동인구 · 상권 등급
     · 가운데: 골목 지도 — 내 골목 + 위·촉·오·군웅 + 남화노선, 걷는 행인 연출
     · 아래: 인기순 목록 — 골목마다 유동인구 · 가게 앞 · 가게 안 · 매출
     유동인구는 그 골목 가게의 매출 규모에서 셈한다(매출 30만 원당 1명 × 세력별
     비율). 같은 매출이면 언제 열어도 같은 숫자가 나와 화면이 흔들리지 않는다. */
  /* 2026-12-18 현민 님 — 실제 3D 카툰 건물 지도(960x560 -> 720x420) 위 각 건물 위치와 진입(파랑)/이탈(빨강) 동선
     2026-12-19 — 동선은 모두 가운데 소형 아파트(주민 거주지)에서 출발해 각 골목 상권으로 가는 길이다.
     (파랑 = 거주지에서 골목으로, 빨강 = 골목에서 거주지로)
     own 말풍선은 가운데 공원이 아니라 아래쪽 중앙 '내 건물' 블록 위에 올라간다. */
  const ALLEY_SPOTS = {
    chok:   {x: 55.6, y: 17.5, inRoute: "M352 162 L360 93",                       outRoute: "M360 93 L352 162"},
    gunung: {x: 10.3, y: 27.6, inRoute: "M274 226 L208 177 L112 141",              outRoute: "M112 141 L208 177 L274 226"},
    wi:     {x: 90.5, y: 32.5,   inRoute: "M427 224 L520 154 L551 144",              outRoute: "M551 144 L520 154 L427 224"},
    own:    {x: 45.8, y: 81.0, inRoute: "M310 246 L238 336",                       outRoute: "M238 336 L310 246"},
    o:      {x: 91.3, y: 69.5,   inRoute: "M410 246 L493 272 L589 289",              outRoute: "M589 289 L493 272 L410 246"},
    namhwa: {x: 11.0, y: 65.7,   inRoute: "M284 255 C 250 280 195 300 143 308",      outRoute: "M143 308 C 195 300 250 280 284 255"},
  };
  /* ── 세력권 톤 색 (2026-12-19 현민 님) ─────────────────────────────────
     "그 마을 색깔을 전체적으로 톤 색깔을 붉은색, 초록색, 세력권 색깔. 바꿔 줄래?"
     "국기도 그렇고."
     · 골목(마을)마다 지도 바닥·건물·깃발·표식·목록이 모두 같은 세력 색을 쓴다.
     · 색은 이 한 곳에만 둔다 — 바꾸려면 여기 값만 고치면 된다.
         tone = 표식 테두리·깃발 천·목록 테두리
         deep = 표식 바탕·글자·진한 칸
         soft = 목록·카드의 옅은 바탕
         wash = 지도 위 마을 전체에 까는 톤(건물·바닥 색을 이 색으로 물들인다)
     · 오=붉은색 · 촉=초록색 · 위=파란색 · 군웅=보라색(게임의 군웅 표식 색 그대로)
       · 내 골목=금색 · 남화 막걸리=청록.
       군웅을 금색으로 두지 않은 까닭: 내 골목이 이미 금색이라 둘이 겹치고,
       마을 건물이 크림·베이지라 금색 톤은 건물에 묻혀 구분이 안 된다. */
  const ALLEY_TONES = {
    "위":          {tone: "#74c6ee", deep: "#0d4f86", soft: "#e4f2fd", wash: "#3f8fd8"},
    "촉":          {tone: "#5ec98a", deep: "#156b3b", soft: "#e4f6ea", wash: "#3aa06a"},
    "오":          {tone: "#f0745c", deep: "#8f1d16", soft: "#fde3dd", wash: "#d33a25"},
    "군웅":        {tone: "#a98cf0", deep: "#4b32a8", soft: "#eee8ff", wash: "#7a56d6"},
    "내 골목":     {tone: "#e7b23d", deep: "#5c3a00", soft: "#fdf1cd", wash: "#dd9c1c"},
    "남화 막걸리": {tone: "#2d97a6", deep: "#0b3a42", soft: "#dff1f4", wash: "#1c93a4"},
  };
  /* 배경 원본 1120×630 위 각 상가 블록의 지붕, 벽, 보도 외곽을 따라 그린 구역.
     그림과 SVG는 동일한 cover/slice 좌표계를 사용해 화면 크기에 따라 함께 잘린다. */
  const ALLEY_TONE_ART = {
    width: 1120, height: 630,
    zones: {
      gunung: "M36 203 L76 181 L100 138 L147 116 L179 98 L182 81 L223 78 L259 98 L277 109 L314 112 L349 132 L354 156 L387 178 L405 188 L228 275 L36 215 Z",
      chok: "M424 132 L458 110 L477 68 L519 52 L554 33 L560 15 L586 7 L631 22 L649 44 L682 43 L722 58 L730 96 L763 107 L786 121 L614 210 L424 145 Z",
      wi: "M696 222 L730 202 L752 165 L791 152 L835 127 L838 112 L865 108 L914 126 L941 143 L975 144 L1004 160 L1011 185 L1046 207 L1056 221 L891 312 L696 234 Z",
      namhwa: "M43 422 L83 400 L118 353 L161 335 L201 314 L209 299 L239 298 L275 318 L308 326 L348 344 L367 361 L370 389 L411 408 L428 419 L256 505 L43 435 Z",
      own: "M321 532 L354 509 L388 465 L432 445 L455 426 L478 414 L487 405 L514 408 L555 426 L575 442 L608 438 L644 456 L653 485 L688 503 L708 518 L528 613 L321 539 Z",
      o: "M710 457 L743 431 L779 394 L820 375 L852 354 L860 338 L888 337 L932 353 L957 372 L991 368 L1026 386 L1034 413 L1070 427 L1088 444 L915 544 L710 467 Z",
    },
    flags: {
      chok: [496, 163],
      gunung: [235, 265],
      wi: [798, 259],
      o: [900, 534],
      namhwa: [245, 486],
      own: [425, 559],
    },
  };
  const ALLEY_GROUPS = [
    {key: "wi", faction: "위", label: "위 골목", group: "위그룹", ...ALLEY_TONES["위"], emblem: "fortress", rate: 1.04},
    {key: "chok", faction: "촉", label: "촉 골목", group: "촉그룹", ...ALLEY_TONES["촉"], emblem: "mountain", rate: 0.97},
    {key: "o", faction: "오", label: "오 골목", group: "오그룹", ...ALLEY_TONES["오"], emblem: "wave", rate: 1.02},
    {key: "gunung", faction: "군웅", label: "군웅 골목", group: "군웅그룹", ...ALLEY_TONES["군웅"], emblem: "banner", rate: 0.92},
  ];
  const ALLEY_OWN = {key: "own", faction: "내 골목", label: "내 골목", group: "내 가게", ...ALLEY_TONES["내 골목"], emblem: "store", rate: 1};
  /* 2026-12-18 — 다섯 번째 건물 '남화 막걸리'(메인 스토리 전용 건물 · 노션 §6). 표기를 '남화 막걸리'로 통일한다. */
  const ALLEY_NAMHWA = {key: "namhwa", faction: "남화 막걸리", label: "남화 막걸리", group: "남화 막걸리", ...ALLEY_TONES["남화 막걸리"], emblem: "river", rate: 1.05};
  const ALLEY_EMBLEMS = {
    fortress: '<path d="M4 20V9h3V6h3v3h4V6h3v3h3v11Z"/><path d="M9.5 20v-5h5v5" fill="rgba(0,0,0,.35)"/>',
    mountain: '<path d="M2 19 9 8l4.2 6.2L16 10l6 9Z"/><path d="M9 8l2.6 3.9" stroke="rgba(0,0,0,.35)" stroke-width="1.4"/>',
    wave: '<path d="M2 15c2.6-3.4 5.2-3.4 7.8 0s5.6 3.4 8.2 0 4-3.4 4-3.4v4c-2.6 3.4-5.2 3.4-7.8 0s-5.6-3.4-8.2 0S2 19 2 19Z"/><circle cx="17.4" cy="7.4" r="2.6"/>',
    banner: '<path d="M4.2 3h2.2v18H4.2z"/><path d="M7 4.2h12.6l-2.6 3.9 2.6 3.9H7z"/>',
    store: '<path d="M3.5 10 5 4.5h14L20.5 10Z"/><path d="M5 10v9.5h14V10"/><path d="M9.5 19.5v-5.2h5v5.2" fill="rgba(0,0,0,.32)"/>',
    river: '<path d="M3 8c3-3 6-3 9 0s6 3 9 0v4c-3 3-6 3-9 0s-6-3-9 0Z"/><path d="M3 16c3-3 6-3 9 0s6 3 9 0v3.5c-3 3-6 3-9 0s-6-3-9 0Z"/>',
  };
  const ALLEY_RIVAL_SHOPS = {"동탁": "치킨집", "여포": "배달 전문점", "노식": "치과"};
  const ALLEY_FALLBACK_SHOPS = {"위": "카페", "촉": "신발가게", "오": "횟집"};
  const ALLEY_WARLORD_SHOPS = ["분식집", "치킨집", "작업실", "공연장", "카페"];
  const ALLEY_WALKER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="13" cy="4.5" r="2.8"/><path d="M11 21.5l1.6-6.3-2.8-2.4V9.2c0-.9.7-1.6 1.6-1.6h2.8c.9 0 1.6.7 1.6 1.6v2.6l2.4 2.2-.9 2.1-2.2-1.4-.6 1.7 1.6 5.1h-2.2l-1.2-3.9-.9 3.9Z"/></svg>';

  function alleyRivalShop(rival) {
    if (!rival) return "광고회사";
    if (ALLEY_RIVAL_SHOPS[rival.owner]) return ALLEY_RIVAL_SHOPS[rival.owner];
    if (rival.faction !== "군웅") return ALLEY_FALLBACK_SHOPS[rival.faction] || "광고회사";
    let hash = 0;
    for (const letter of String(rival.owner || "")) hash = (hash * 31 + letter.charCodeAt(0)) % 9973;
    return ALLEY_WARLORD_SHOPS[hash % ALLEY_WARLORD_SHOPS.length];
  }

  function alleyTrafficOf(sales, rate) {
    const value = Math.max(0, Number(sales) || 0);
    if (value <= 0) return 7;
    return Math.max(5, Math.round(value / 300000 * (rate || 1)));
  }

  function alleyGradeOf(total) {
    const tiers = [
      {min: 320, grade: "S", label: "최고급 번화가"},
      {min: 270, grade: "A", label: "번화가 상권"},
      {min: 230, grade: "B", label: "뜨는 상권"},
      {min: 190, grade: "C", label: "자리 잡은 골목"},
      {min: 0,   grade: "D", label: "조용한 골목"},
    ];
    const index = tiers.findIndex(tier => total >= tier.min);
    const tier = tiers[index];
    const next = index > 0 ? tiers[index - 1] : null;
    return {grade: tier.grade, label: tier.label, next: next ? next.min : 0, nextGrade: next ? next.grade : ""};
  }

  function alleyDistrictModel(business) {
    const board = rivalBoard(business).filter(rival => rival && typeof rival === "object" && rival.owner);
    const mainRivalOf = faction => board.find(rival => rival.faction === faction && rival.landmark)
      || board.find(rival => rival.faction === faction) || null;
    const openShops = (Array.isArray(business.floors) ? business.floors : [])
      .filter(floor => floor && floor.shop && floor.shop !== "미분양").map(floor => floor.shop);
    const lotShops = (Array.isArray(business.lots) ? business.lots : [])
      .filter(lot => lot && lot.shop).map(lot => lot.shop);
    const ownShops = [...new Set(openShops.concat(lotShops))];
    const ownShop = ownShops.length
      ? ownShops[0] + (ownShops.length > 1 ? " 외 " + (ownShops.length - 1) + "개" : "")
      : "미분양 상가";
    const daily = Math.max(0, Math.round(salesDailyBaseline(business)));
    const today = Math.max(0, Math.round(salesTodayAmount(business)));
    const total = Math.max(0, Math.round(Number(business && business.revenue) || 0));
    const ownSales = daily > 0 ? daily : (today > 0 ? today : total);
    const ownBasis = daily > 0 ? "하루 매출" : today > 0 ? "오늘 매출" : total > 0 ? "누적 매출" : "영업 전";
    const alleys = [];
    for (const conf of ALLEY_GROUPS) {
      const rival = mainRivalOf(conf.faction);
      const sales = rival ? Math.max(0, Math.round(Number(rival.sales) || 0)) : 0;
      alleys.push({
        ...conf, spot: ALLEY_SPOTS[conf.key], own: false, open: Boolean(rival),
        shop: rival ? alleyRivalShop(rival) : "골목 상점",
        owner: rival ? (rival.owner || "") : "",
        building: rival ? (rival.name || conf.group + " 빌딩") : conf.label,
        sales, traffic: rival ? alleyTrafficOf(sales, conf.rate) : 0,
      });
    }
    alleys.push({
      ...ALLEY_NAMHWA, spot: ALLEY_SPOTS.namhwa, own: false, open: true,
      shop: "남화 막걸리 본사 로비", owner: "남화노선", building: "남화 막걸리 본사",
      sales: 16_000_000, traffic: alleyTrafficOf(16_000_000, ALLEY_NAMHWA.rate),
    });
    alleys.push({
      ...ALLEY_OWN, spot: ALLEY_SPOTS.own, own: true, open: ownShops.length > 0,
      shop: ownShop, owner: "", building: getBuildingName(),
      sales: ownSales, traffic: alleyTrafficOf(ownSales, 1),
    });
    for (const alley of alleys) {
      alley.front = alley.traffic > 0 ? Math.max(1, Math.round(alley.traffic * 0.45)) : 0;
      alley.inside = alley.open && alley.traffic > 0 ? Math.max(1, Math.round(alley.traffic * 0.17)) : 0;
    }
    const ranked = alleys.slice().sort((a, b) => (b.traffic - a.traffic) || (b.sales - a.sales));
    ranked.forEach((alley, index) => { alley.rank = index + 1; });
    const own = alleys.find(alley => alley.own);
    const totalPeople = alleys.reduce((sum, alley) => sum + alley.traffic, 0);
    return {
      alleys, ranked, own, totalPeople,
      ownTraffic: own.traffic, ownSales: own.sales, ownBasis,
      totalRevenue: total, todaySales: today, dailySales: daily,
    };
  }

  /* 실제 상가 외곽만 색을 입힌다. 도로와 중앙 주거지는 원래 색을 유지한다. */
  function alleyToneSvg(model) {
    const art = ALLEY_TONE_ART;
    const shapes = model.alleys.map(alley => {
      const tone = ALLEY_TONES[alley.faction];
      const d = art.zones[alley.key];
      if (!tone || !d) return "";
      return '<path d="' + d + '" fill="' + tone.wash + '" opacity="' + (alley.own ? .94 : .79) + '"/>';
    }).join("");
    return '<svg class="alley-tone" viewBox="0 0 ' + art.width + " " + art.height
      + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + shapes + "</svg>";
  }

  /* 마을 깃발(군기) — 그림 파일을 새로 만들지 않고 선·면으로 그린다(SVG).
     색은 ALLEY_TONES 한 곳에서 온다: 천 = tone, 테 = deep. 그래서 그 마을 톤과
     깃발이 늘 같은 색으로 보인다. */
  function alleyFlagSvg(x, y, tone, scale) {
    const k = scale || 1;
    const apex = y - 40;
    /* 세로 군기 — 깃대 위 가로대에 천을 매달고 아래는 V로 오려 낸다.
       (게임의 다른 깃발 연출과 같은 '세로 깃발' 결이라 작게 줄여도 깃발로 읽힌다.) */
    const flag = '<g class="alley-flag' + (k > 1 ? ' alley-flag--big' : '') + '">'
      + '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="7" ry="2.6" fill="#1b1206" opacity=".18"/>'
      + '<path d="M' + x + " " + y + " V" + apex + '" stroke="#7a5423" stroke-width="1.8" stroke-linecap="round"/>'
      + '<path d="M' + (x - 7) + " " + (apex + 1) + " H" + (x + 7) + '" stroke="#7a5423" stroke-width="1.6" stroke-linecap="round"/>'
      + '<path d="M' + (x - 6.5) + " " + (apex + 2) + ' h13 v13 l-6.5 7 -6.5 -7 z" fill="' + tone.tone
      + '" stroke="' + tone.deep + '" stroke-opacity=".9" stroke-width="1" stroke-linejoin="round"/>'
      + '<path d="M' + (x - 4) + " " + (apex + 5) + ' h8" stroke="#ffffff" stroke-opacity=".45" stroke-width="1"/>'
      + '<circle cx="' + x + '" cy="' + apex + '" r="1.7" fill="#f7e2b0"/>'
      + "</g>";
    if (k === 1) return flag;
    /* 내 건물 깃발은 조금 크게 — 같은 자리 기준으로 확대한다. */
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ') translate(' + (-x) + ' ' + (-y) + ')">' + flag + "</g>";
  }

  /* 구역 경계 점선·깃발 — 톤과 달리 색을 그대로 보여 줘야 해서(블렌드 없이) 따로 얹는다. */
  function alleyToneMarksSvg(model) {
    const art = ALLEY_TONE_ART;
    let out = "";
    for (const alley of model.alleys) {
      const tone = ALLEY_TONES[alley.faction];
      if (!tone) continue;
      const d = art.zones[alley.key];
      if (d) {
        if (alley.own) {
          /* 내 골목 경계 — 금빛 후광을 깐 뒤 굵고 또렷한 금색 점선 */
          out += '<path d="' + d + '" fill="none" stroke="#ffd35a" stroke-opacity=".32" stroke-width="10" stroke-linejoin="round"/>';
          out += '<path d="' + d + '" fill="none" stroke="' + tone.tone
            + '" stroke-opacity=".95" stroke-width="3" stroke-dasharray="15 9" stroke-linejoin="round"/>';
        } else {
          out += '<path d="' + d + '" fill="none" stroke="' + tone.tone
            + '" stroke-opacity=".34" stroke-width="2.2" stroke-dasharray="13 11" stroke-linejoin="round"/>';
        }
      }
      const flag = art.flags[alley.key];
      if (flag) out += alleyFlagSvg(flag[0], flag[1], tone, alley.own ? 1.2 : 1);
    }
    return '<svg class="alley-tone-marks" viewBox="0 0 ' + art.width + " " + art.height
      + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + out + "</svg>";
  }

  /* 가운데 소형 아파트 단지 — 사람들이 사는 거주지 (2026-12-19 현민 님).
     지도 그림(1120×630) 위에 얹는 SVG 레이어. 세력 색을 입히지 않은 중립 크림·파스텔 톤이고,
     주변 상권 건물보다 확실히 작은 미니어처(2:1 아이소메트릭) 아파트 3동 + 나무·화단이다.
     행인의 출발점이다(파랑 = 여기서 각 골목으로, 빨강 = 골목에서 여기로). pointer-events: none. */
  function alleyHomesSvg() {
    const F = (n) => (Math.round(n * 10) / 10);
    const P = (x, y) => F(x) + " " + F(y);
    const poly = (pts, attrs) => '<polygon points="' + pts.map(p => P(p[0], p[1])).join(" ") + '" ' + attrs + '/>';
    const line = (a, b, attrs) => '<line x1="' + F(a[0]) + '" y1="' + F(a[1]) + '" x2="' + F(b[0]) + '" y2="' + F(b[1]) + '" ' + attrs + '/>';

    /* 아이소메트릭(2:1) 소형 아파트 한 동 — 2026-12-21 현민 님 "아파트를 좀 더 많이, 좀 작게".
       cx,cy = 바닥 마름모 중심, hw = 반폭(세로 반높이 = hw/2), h = 벽 높이.
       작은 동(hw 11~15)에서도 창·발코니·옥상 난간이 뭉개지지 않게 선 두께를 함께 줄인다. */
    function block(cx, cy, hw, h, opt) {
      const hh = hw / 2;
      const sw = hw < 17 ? 0.5 : 0.8;
      const L = [cx - hw, cy], T = [cx, cy - hh], R = [cx + hw, cy], B = [cx, cy + hh];
      const up = (p) => [p[0], p[1] - h];
      const Lt = up(L), Tt = up(T), Rt = up(R), Bt = up(B);
      const left = (t) => [cx - hw + t * hw, cy + t * hh];
      const right = (t) => [cx + t * hw, cy + hh - t * hh];
      const edge = opt.edge || "#b99a6a";
      let s = "";
      if (opt.shadow !== false) {
        s += poly([[cx - hw * 1.06, cy + 1.8], [cx, cy - hh * 1.06 + 1.8], [cx + hw * 1.06, cy + 1.8], [cx, cy + hh * 1.06 + 1.8]], 'fill="#3a2a12" opacity=".15"');
      }
      s += poly([L, B, Bt, Lt], 'fill="' + opt.wallL + '" stroke="' + edge + '" stroke-opacity=".55" stroke-width="' + sw + '" stroke-linejoin="round"');
      s += poly([B, R, Rt, Bt], 'fill="' + opt.wallR + '" stroke="' + edge + '" stroke-opacity=".55" stroke-width="' + sw + '" stroke-linejoin="round"');
      /* 층별 창문 + 발코니 선 */
      const floors = opt.floors || 0;
      const fh = (h - 4) / (floors || 1);
      for (let f = 0; f < floors; f += 1) {
        const yBot = 2.5 + f * fh + 1.0;
        const yTop = yBot + fh * 0.54;
        const cols = opt.cols || 2;
        [[left, "L"], [right, "R"]].forEach(([fn, side]) => {
          for (let c = 0; c < cols; c += 1) {
            const t1 = 0.14 + (c / cols) * 0.74;
            const t2 = t1 + (0.74 / cols) * 0.62;
            const p1 = fn(t1), p2 = fn(t2);
            const lit = ((f * 3 + c * 5 + (side === "R" ? 2 : 0) + (opt.seed || 0)) % 7) === 0;
            const glass = lit ? "#ffe3a0" : (side === "L" ? "#b7d0dd" : "#9dbbcc");
            s += poly([[p1[0], p1[1] - yBot], [p2[0], p2[1] - yBot], [p2[0], p2[1] - yTop], [p1[0], p1[1] - yTop]],
              'fill="' + glass + '" stroke="#ffffff" stroke-opacity=".7" stroke-width=".32"');
          }
          /* 층 사이 발코니 난간 */
          const a = fn(0.06), b = fn(0.94);
          const yy = 2.5 + f * fh + 0.4;
          s += line([a[0], a[1] - yy], [b[0], b[1] - yy], 'stroke="' + edge + '" stroke-opacity=".5" stroke-width="' + (sw * 0.75) + '"');
        });
      }
      /* 지붕 + 옥상 난간 */
      s += poly([Lt, Tt, Rt, Bt], 'fill="' + opt.roof + '" stroke="' + edge + '" stroke-opacity=".8" stroke-width="' + (sw * 1.15) + '" stroke-linejoin="round"');
      const in1 = (p) => [cx + (p[0] - cx) * 0.78, (cy - h) + (p[1] - (cy - h)) * 0.78];
      s += poly([in1(Lt), in1(Tt), in1(Rt), in1(Bt)], 'fill="none" stroke="' + edge + '" stroke-opacity=".5" stroke-width="' + (sw * 0.9) + '"');
      /* 옥상 계단실·물탱크 — 한두 채만 */
      if (opt.roofBox) {
        s += block(cx + hw * 0.16, cy - h + hh * 0.10, hw * 0.24, Math.max(2.6, hw * 0.22), {wallL: opt.wallL, wallR: opt.wallR, roof: opt.roof, edge: edge, floors: 0, shadow: false});
      }
      if (opt.tank) {
        const tx = cx - hw * 0.32, ty = cy - h - hh * 0.05;
        const tr = Math.max(2.1, hw * 0.2);
        s += '<ellipse cx="' + F(tx) + '" cy="' + F(ty - tr * 1.4) + '" rx="' + F(tr) + '" ry="' + F(tr * 0.5) + '" fill="#cfd8d6" stroke="' + edge + '" stroke-width=".45"/>';
        s += '<rect x="' + F(tx - tr) + '" y="' + F(ty - tr * 1.4) + '" width="' + F(tr * 2) + '" height="' + F(tr * 1.4) + '" fill="#bcc9c6" stroke="' + edge + '" stroke-width=".45"/>';
        s += '<ellipse cx="' + F(tx) + '" cy="' + F(ty) + '" rx="' + F(tr) + '" ry="' + F(tr * 0.5) + '" fill="#a9b8b5" stroke="' + edge + '" stroke-width=".45"/>';
      }
      return s;
    }

    function tree(x, y, r) {
      return '<ellipse cx="' + F(x) + '" cy="' + F(y + 1) + '" rx="' + F(r * 0.9) + '" ry="' + F(r * 0.36) + '" fill="#2f2413" opacity=".18"/>'
        + '<rect x="' + F(x - 0.8) + '" y="' + F(y - r * 0.55) + '" width="1.6" height="' + F(r * 0.55) + '" fill="#8a6234"/>'
        + '<circle cx="' + F(x) + '" cy="' + F(y - r * 1.15) + '" r="' + F(r) + '" fill="#6fae58"/>'
        + '<circle cx="' + F(x - r * 0.3) + '" cy="' + F(y - r * 1.42) + '" r="' + F(r * 0.55) + '" fill="#8ec772"/>';
    }

    /* 단지 바닥 — 큰 마당 대신 옅은 터 + 작은 길이 지나는 느낌의 밝은 회색 띠 하나 */
    let s = "";
    s += '<ellipse cx="558" cy="345" rx="92" ry="26" fill="#33240f" opacity=".15"/>';
    s += '<path d="M470 338 L558 304 L646 338 L558 374 Z" fill="#ece5d4" opacity=".5"/>';
    s += '<path d="M472 344 L644 351 L644 358 L472 351 Z" fill="#d2cdc3" opacity=".72"/>';
    s += line([520, 347.4], [524, 351.6], 'stroke="#f7f4ec" stroke-width="1.4" opacity=".8"');
    s += line([584, 350.3], [588, 354.5], 'stroke="#f7f4ec" stroke-width="1.4" opacity=".8"');

    /* 뒤 줄 → 앞 줄 순서로 그리는 작은 아파트 9동 (모두 같은 크림·베이지 톤) */
    const tones = ["#f7e7cf", "#e8d4b4", "#dcc7a4"];
    const back = [
      [512, 322, 12, 24, 3, 1, {}],
      [541, 316, 11, 21, 3, 3, {}],
      [570, 318, 13, 27, 4, 5, {tank: true}],
      [601, 324, 12, 23, 3, 2, {}],
    ];
    const front = [
      [494, 352, 12, 23, 3, 4, {}],
      [523, 358, 14, 29, 4, 0, {roofBox: true}],
      [555, 362, 12, 24, 3, 6, {}],
      [586, 358, 14, 28, 4, 3, {}],
      [616, 351, 12, 22, 3, 1, {}],
    ];
    for (const [cx, cy, hw, h, floors, seed, opt] of back.concat(front)) {
      s += block(cx, cy, hw, h, Object.assign({
        wallL: "#f7e7cf", wallR: "#e8d4b4", roof: "#dcc7a4", floors, cols: 2, seed,
      }, opt));
    }
    /* 동 사이를 채우는 작은 나무 5그루 */
    s += tree(481, 338, 4.2);
    s += tree(631, 340, 4.4);
    s += tree(506, 377, 3.8);
    s += tree(568, 383, 4.0);
    s += tree(605, 301, 3.8);

    return '<svg class="alley-homes" viewBox="0 0 1120 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + s + '</svg>';
  }

  function alleyMapSvg(model) {
    const reduceMotion = typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const personShape = (fill) =>
      `<g><circle cx="0" cy="-8.5" r="3.4" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>`
      + `<path d="M-4.6 -3.8h9.2l1 7.2h-2.5l-.6 6.2h-5l-.6-6.2h-2.5Z" fill="${fill}" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"/></g>`;
    let walkers = "";
    if (!reduceMotion) {
      const figs = [];
      for (const alley of model.alleys) {
        const sp = alley.spot;
        if (!sp.inRoute || alley.traffic <= 0) continue;
        const count = Math.max(2, Math.min(6, Math.round(alley.traffic / 9)));
        const dur = Math.max(5.5, 13 - alley.traffic * 0.08);
        for (let idx = 0; idx < count; idx += 1) {
          const beginIn = (-(idx * dur / count + 0.2)).toFixed(2);
          const beginOut = (-(idx * dur / count + dur * 0.48)).toFixed(2);
          /* 들어가는 사람 = 파랑, 나오는 사람 = 빨강 */
          figs.push(`<g class="alley-walker alley-walker--in">${personShape("#2563eb")}<animateMotion dur="${dur.toFixed(2)}s" begin="${beginIn}s" repeatCount="indefinite" path="${sp.inRoute}"/></g>`);
          figs.push(`<g class="alley-walker alley-walker--out">${personShape("#dc2626")}<animateMotion dur="${dur.toFixed(2)}s" begin="${beginOut}s" repeatCount="indefinite" path="${sp.outRoute}"/></g>`);
        }
      }
      walkers = figs.join("");
    }
    return `<img class="alley-map-bg" src="assets/alley-map-bg.webp" alt="">`
      + alleyToneSvg(model)
      + alleyToneMarksSvg(model)
      + alleyHomesSvg()
      + `<svg class="alley-map-svg" viewBox="0 0 720 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${walkers}</svg>`;
  }

  function renderAlley(business) {
    const model = alleyDistrictModel(business);
    const grade = alleyGradeOf(model.totalPeople);
    const screen = node("section", "", "alley-screen");
    screen.dataset.alleyScreen = "1";

    /* ── 위쪽 요약 바: 매출 · 유동인구 · 상권 등급 ── */
    const summary = node("div", "", "alley-summary");
    summary.setAttribute("role", "group");
    summary.setAttribute("aria-label", "동네 상권 요약");
    const salesCell = node("div", "", "alley-sum alley-sum--sales");
    salesCell.append(node("span", "내 골목 매출"), node("b", ownerWonShort(model.ownSales)));
    salesCell.append(node("small", model.ownSales > 0
      ? "누적 " + ownerWonShort(model.totalRevenue)
      : (model.totalRevenue > 0 ? "누적 " + ownerWonShort(model.totalRevenue) : "아직 영업 전")));
    salesCell.title = "내 골목 매출 " + formatWon(model.ownSales) + " (" + model.ownBasis + ") · 누적 매출 " + formatWon(model.totalRevenue);
    const peopleCell = node("div", "", "alley-sum alley-sum--people");
    const peopleBig = node("b");
    peopleBig.append(document.createTextNode(String(model.totalPeople)), node("small", "명"));
    peopleCell.append(node("span", "전체 유동인구"), peopleBig, node("small", "내 골목 " + model.ownTraffic + "명"));
    peopleCell.title = "전체 유동인구 " + model.totalPeople + "명 · 내 골목 " + model.ownTraffic + "명";
    const gradeCell = node("div", "", "alley-sum alley-sum--grade");
    gradeCell.append(node("span", "상권 등급"), node("b", grade.grade), node("small", grade.label));
    gradeCell.title = grade.next
      ? "다음 등급 " + grade.nextGrade + "까지 " + (grade.next - model.totalPeople) + "명"
      : "최고 등급 상권";
    gradeCell.setAttribute("aria-label", "상권 등급 " + grade.grade + " · " + grade.label
      + (grade.next ? " · 다음 등급 " + grade.nextGrade + "까지 " + (grade.next - model.totalPeople) + "명" : ""));
    summary.append(salesCell, peopleCell, gradeCell);

    /* ── 지도 + 인기순 목록 ── */
    const layout = node("div", "", "alley-layout");
    const mapPanel = node("div", "", "alley-map-panel");
    const map = node("div", "", "alley-map");
    map.setAttribute("role", "group");
    map.setAttribute("aria-label", "동네 상권 골목 지도 — 내 골목, 위·촉·오·군웅 골목, 남화노선");
    map.innerHTML = alleyMapSvg(model);
    map.append(node("p", "동네 골목 지도", "alley-map-tag"));
    const homesTag = node("p", "🏠 주거지", "alley-homes-tag");
    homesTag.title = "가운데 소형 아파트 — 주민들이 살고, 여기서 각 골목 상권으로 오갑니다";
    map.append(homesTag);
    const spots = new Map();
    for (const alley of model.alleys) {
      const spot = node("button", "", "alley-spot");
      spot.type = "button";
      spot.dataset.alley = alley.key;
      spot.style.setProperty("--x", alley.spot.x + "%");
      spot.style.setProperty("--y", alley.spot.y + "%");
      spot.style.setProperty("--tone", alley.tone);
      spot.style.setProperty("--deep", alley.deep);
      spot.style.setProperty("--soft", alley.soft);
      spot.classList.toggle("alley-spot--own", Boolean(alley.own));
      spot.setAttribute("aria-pressed", "false");
      spot.setAttribute("aria-label", (alley.own ? "내 건물 · " : "") + alley.label + " · " + alley.shop + " · 유동인구 " + alley.traffic
        + "명 · 가게 앞 " + alley.front + "명 · 가게 안 " + alley.inside + "명 · 인기 " + alley.rank
        + "위 · 매출 " + formatWon(alley.sales));
      spot.title = alley.label + " · " + alley.shop + " · 유동인구 " + alley.traffic + "명";
      const top = node("span", "", "alley-spot-top");
      const mark = node("span", "", "alley-mark");
      mark.setAttribute("aria-hidden", "true");
      mark.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ALLEY_EMBLEMS[alley.emblem] || "") + "</svg>";
      top.append(mark, node("span", alley.rank + "위", "alley-rank"));
      const count = node("strong", "", "alley-count");
      count.innerHTML = ALLEY_WALKER_SVG + alley.traffic + "명";
      spot.append(top, count, node("span", alley.label, "alley-name"), node("span", alley.shop, "alley-shop"));
      if (alley.own) {
        const badge = node("span", "★ 내 건물", "alley-own-badge");
        badge.setAttribute("aria-hidden", "true");
        spot.append(badge);
      }
      spots.set(alley.key, spot);
      map.append(spot);
    }
    mapPanel.append(map);
    const mapNote = node("p", "", "alley-map-note");
    mapNote.append(node("span", "가운데 아파트 = 주민 거주지 · 파랑 사람 = 거주지에서 골목으로 · 빨강 사람 = 골목에서 거주지로 · 마을 색 = 세력권 · 누르면 강조"));
    mapPanel.append(mapNote);

    const board = node("div", "", "alley-board");
    const boardHead = node("div", "", "alley-board-head");
    const boardTitle = node("h3", "골목 인기순");
    boardHead.append(boardTitle, node("span", "유동인구 많은 골목부터"));
    const list = node("ol", "", "alley-list");
    list.setAttribute("aria-label", "골목 인기순 — 유동인구가 많은 골목부터");
    const rows = new Map();
    for (const alley of model.ranked) {
      const item = node("li");
      const rowButton = node("button", "", "alley-row" + (alley.own ? " is-own" : ""));
      rowButton.type = "button";
      rowButton.dataset.alley = alley.key;
      rowButton.style.setProperty("--tone", alley.tone);
      rowButton.style.setProperty("--deep", alley.deep);
      rowButton.style.setProperty("--soft", alley.soft);
      rowButton.setAttribute("aria-pressed", "false");
      rowButton.setAttribute("aria-label", alley.rank + "위 " + alley.label + " · " + alley.shop
        + " · " + alley.building + (alley.owner ? " · " + alley.owner : "")
        + " · 유동인구 " + alley.traffic + "명 · 가게 앞 " + alley.front + "명 · 가게 안 " + alley.inside
        + "명 · 매출 " + formatWon(alley.sales));
      const rankNo = node("span", String(alley.rank), "alley-rank-no");
      const mark = node("span", "", "alley-mark");
      mark.setAttribute("aria-hidden", "true");
      mark.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ALLEY_EMBLEMS[alley.emblem] || "") + "</svg>";
      const main = node("div", "", "alley-row-main");
      main.append(node("b", alley.label),
        node("span", alley.shop + " · " + (alley.own ? (alley.building || "내 건물") : alley.group)));
      main.title = alley.label + " · " + alley.shop + " · " + alley.building
        + (alley.owner ? " · " + alley.owner : "");
      const sales = node("span", "", "alley-row-sales");
      sales.append(node("b", ownerWonShort(alley.sales)), node("small", "매출"));
      const nums = node("div", "", "alley-nums");
      const numChip = (label, value, extra) => {
        const chip = node("span", "", "alley-num" + (extra ? " " + extra : ""));
        chip.append(node("small", label), node("b", value + "명"));
        return chip;
      };
      nums.append(
        numChip("유동인구", alley.traffic, "alley-num--draw"),
        numChip("가게 앞", alley.front),
        numChip("가게 안", alley.inside),
      );
      rowButton.append(rankNo, mark, main, sales, nums);
      item.append(rowButton);
      rows.set(alley.key, rowButton);
      list.append(item);
    }
    board.append(boardHead, list);

    const foot = node("p", "유동인구와 가게 앞·안 사람 수는 골목 매출 규모를 바탕으로 셈한 게임 내 예시 수치예요. "
      + "이동 인구가 늘수록 상권 등급이 오릅니다.", "alley-foot");
    board.append(foot);
    layout.append(mapPanel, board);
    screen.append(summary, layout);
    body.append(screen);

    /* 2026-12-18 현민 님 — 사람이 오갈 때 유동인구·가게 앞/안 숫자도 실시간으로 증감 */
    const peopleSub = peopleCell.querySelectorAll("small")[1];
    const rowRefs = new Map();
    for (const alley of model.alleys) {
      alley.liveTraffic = alley.traffic;
      const rBtn = rows.get(alley.key);
      if (rBtn) {
        const bs = rBtn.querySelectorAll(".alley-num b");
        rowRefs.set(alley.key, { draw: bs[0], front: bs[1], inside: bs[2] });
      }
    }
    const liveTimer = setInterval(() => {
      if (!screen.isConnected) { clearInterval(liveTimer); return; }
      for (const alley of model.alleys) {
        if (alley.traffic <= 0) continue;
        const delta = Math.random() < 0.55 ? (Math.random() < 0.5 ? 1 : -1) : 0;
        if (!delta) continue;
        const minT = Math.max(1, alley.traffic - 4);
        const maxT = alley.traffic + 5;
        alley.liveTraffic = Math.max(minT, Math.min(maxT, alley.liveTraffic + delta));
        const lf = Math.max(1, Math.round(alley.liveTraffic * 0.45));
        const li = alley.open ? Math.max(1, Math.round(alley.liveTraffic * 0.17)) : 0;
        const sp = spots.get(alley.key);
        const cntEl = sp && sp.querySelector(".alley-count");
        if (cntEl) cntEl.innerHTML = ALLEY_WALKER_SVG + alley.liveTraffic + "명";
        const rf = rowRefs.get(alley.key);
        if (rf) {
          if (rf.draw) rf.draw.textContent = alley.liveTraffic + "명";
          if (rf.front) rf.front.textContent = lf + "명";
          if (rf.inside) rf.inside.textContent = li + "명";
        }
      }
      const totalLive = model.alleys.reduce((sum, a) => sum + (a.liveTraffic || 0), 0);
      const ownLive = (model.own && model.own.liveTraffic) || 0;
      if (peopleBig.firstChild) peopleBig.firstChild.nodeValue = String(totalLive);
      if (peopleSub) peopleSub.textContent = "내 골목 " + ownLive + "명";
    }, 5000);

    function setActive(key) {
      for (const [spotKey, spotEl] of spots) {
        spotEl.classList.toggle("is-active", spotKey === key);
        spotEl.setAttribute("aria-pressed", String(spotKey === key));
      }
      for (const [rowKey, rowEl] of rows) {
        rowEl.classList.toggle("is-active", rowKey === key);
        rowEl.setAttribute("aria-pressed", String(rowKey === key));
      }
    }
    for (const [key, spotEl] of spots) spotEl.addEventListener("click", () => setActive(key));
    for (const [key, rowEl] of rows) rowEl.addEventListener("click", () => setActive(key));
    setActive("own");
  }

  function renderEstate(business) {
    const built = business.lots.filter(lot => lot && lot.shop).length;
    body.append(node("p", "보유 현금 " + formatWon(business.cash) + " · 토지 매입 " + formatWon(ECONOMY.lotCost)
      + " · 소형 건물은 무인으로도 돌아가고, 점장 1명·직원 1명을 두면 정산이 더 오릅니다", "panel-status"));
    body.append(node("h3", "부지 " + built + "/" + business.lots.length + "곳 사용", "panel-section-title"));
    body.append(node("p", "부지 한 칸에는 작은 건물 한 채만 올릴 수 있습니다. 층을 더 올릴 수는 없고, 철거해 다른 건물로 바꿀 수 있습니다.", "panel-section-note"));

    for (const [index, lot] of business.lots.entries()) body.append(lotBlock(business, index, lot));

    /* 증축 — 건물 관리와 같은 규칙(공사 중 층으로 붙는다)을 쓴다. 비용은 층별 단계 금액(2→3층 3,000만 · 3→4층 4,000만 · 4→5층 5,000만). */
    const estateBuilding = business.floors.find(floorIsBuilding) || null;
    const estateBuildingLevel = estateBuilding ? business.floors.indexOf(estateBuilding) + 1 : 0;
    const estateFull = business.floors.length >= ECONOMY.maxFloors;
    const estateNextCost = estateFull ? 0 : expansionCostFor(business.floors.length);
    const expand = button(estateBuilding ? floorBuildLabel(estateBuilding)
      : estateFull ? "최고 " + ECONOMY.maxFloors + "층" : "1개 층 증축 · " + formatWon(estateNextCost), () => {
      if (business.floors.length >= ECONOMY.maxFloors) return;
      if (business.floors.some(floorIsBuilding)) return;
      buy(expansionCostFor(business.floors.length), () => { expandFloor(business); },
        (business.floors.length + 1) + "층 증축 공사 시작 · " + buildSecondsText() + " 뒤 완공 · 건물 관리에서 업종을 고르세요");
    }, estateFull || Boolean(estateBuilding)
      || business.cash < estateNextCost);
    if (estateBuilding) {
      expand.classList.add("is-building");
      expand.dataset.buildFloor = String(estateBuildingLevel);
    }
    row("내 상가 증축", business.floors.length + "층 / " + ECONOMY.maxFloors + "층"
      + (estateFull ? "" : " · " + formatWon(estateNextCost))
      + (estateBuilding ? " · " + floorBuildLabel(estateBuilding) : ""), expand);

    gardenLandSection(business);
  }

  /* 부지 철거·교체 — 그 부지에 배치된 점장·직원을 먼저 내리고 빈 땅으로 되돌린다.
     이름 있는 직원은 대기로 돌아가고(lot 표시 삭제), 이름 없이 센 알바 수도 0이 된다. */
  function releaseLotCrew(business, index) {
    for (const person of staffOnLot(business, index)) {
      person.floor = 0;
      delete person.lot;
    }
    business.lots[index] = {building: "", shop: "", manager: "", staffAssigned: 0};
  }

  /* 부지 한 칸 — 제목줄(상태·수익)과 그 아래 건설 카드 또는 철거·교체 버튼. */
  function lotBlock(business, index, lot) {
    const def = lotBuildingDef(lot);
    const side = index === 0 ? "왼쪽" : "오른쪽";
    const block = node("div", "", "lot-block");
    block.setAttribute("data-lot-block", String(index));
    if (lotFocus === index) block.classList.add("is-focus");

    const head = node("div", "", "lot-block-head");
    const text = node("div", "", "lot-block-text");
    const legacyShop = !def && lot && lot.shop ? lot.shop : "";
    if (def) {
      text.append(node("strong", side + " 부지 · " + def.name));
      text.append(node("small", "정산 +" + formatWon(lotIncomeAmount(business, lot)) + "/회 · " + def.trait));
      text.append(node("small", "점장 " + (lot.manager || "미배치") + " · 직원 "
        + (storeStaffOf(lot) ? "1명" : "없음") + " · 직원 관리에서 배치·변경"));
    } else if (legacyShop) {
      text.append(node("strong", side + " 부지 · " + legacyShop));
      text.append(node("small", "예전 방식으로 지은 부지 매장" + (lot.manager ? " · 점장 " + lot.manager : "")
        + " · 소형 건물로 바꾸려면 교체하세요"));
    } else if (lot) {
      text.append(node("strong", side + " 부지 · 빈 땅"));
      text.append(node("small", "토지 매입 완료 · 아래에서 올릴 건물을 고르세요"));
    } else {
      text.append(node("strong", side + " 부지"));
      text.append(node("small", "토지 매입 " + formatWon(ECONOMY.lotCost) + " · 소형 건물 1채를 올릴 수 있습니다"));
    }
    head.append(text);

    if (!lot) {
      head.append(button("토지 매입 · " + formatWon(ECONOMY.lotCost), () => {
        if (business.lots[index]) return;
        buy(ECONOMY.lotCost, () => {
          business.lots[index] = {building: "", shop: "", manager: "", staffAssigned: 0};
          /* 부지 매입 — 주인공 경험치(2026-12-16). buy()가 현금을 뺀 뒤에만 불린다. */
          addPlayerExp(business, PLAYER_EXP.lotBuy, "lotBuy");
        }, LOT_NAMES[index] + " 토지 매입 완료 · 이제 소형 건물을 올릴 수 있습니다");
        /* 첫 부지 매입이면 초반 가이드가 한마디 하고 사라진다 — 매입 실패(현금 부족)면 그대로. */
        if (business.lots[index]) guide("lot");
      }));
      block.append(head);
      return block;
    }

    if (def || legacyShop) {
      const actions = node("div", "", "actions");
      if (lotTeardown === index) {
        actions.append(button("철거 확정", () => {
          lotTeardown = -1;
          lotBuildOpen.delete(index);
          const name = def ? def.name : legacyShop;
          /* 부지 배치 인력도 함께 내린다 — 건물이 없는 부지에 사람이 남지 않게. */
          releaseLotCrew(business, index);
          update(name + " 철거 완료 · " + LOT_NAMES[index] + "가 빈 땅이 되었습니다");
        }), button("취소", () => { lotTeardown = -1; render(); }));
      } else {
        actions.append(
          button("교체", () => { lotBuildOpen.set(index, true); lotTeardown = -1; render(); }),
          button("철거", () => { lotTeardown = index; lotBuildOpen.delete(index); render(); }),
        );
      }
      head.append(actions);
      block.append(head);
      if (lotTeardown === index) {
        block.append(node("p", "철거하면 건물값은 돌려받지 못하고 빈 땅이 됩니다. 다시 세우려면 건설비를 새로 냅니다.", "lot-note lot-note-warn"));
      }
      if (lotBuildOpen.get(index)) {
        block.append(node("p", "바꿀 건물을 고르면 지금 건물은 바로 철거되고, 새 건물 값만 냅니다.", "lot-note"));
        block.append(lotBuildGrid(business, index, true));
        block.append(button("교체 취소", () => { lotBuildOpen.delete(index); render(); }));
      }
      return block;
    }

    block.append(head);
    block.append(node("p", "건물마다 건설비와 수익이 다릅니다. 한 번 올리면 철거 전까지 그대로 있고, 정산 때마다 수익이 현금에 들어옵니다.", "lot-note"));
    block.append(lotBuildGrid(business, index, false));
    return block;
  }

  /* 소형 건물 고르기 — 카드마다 이름·정산 수익·특징·건설비. 현금이 모자라면 버튼을 꺼 둔다. */
  function lotBuildGrid(business, index, replacing) {
    const grid = node("div", "", "lot-build-grid");
    const current = business.lots[index];
    for (const def of SMALL_LOT_BUILDINGS) {
      if (replacing && current && current.building === def.id) continue;
      const card = node("div", "", "lot-build-card");
      card.setAttribute("data-lot-building", def.id);

      const top = node("div", "", "lot-build-top");
      const icon = node("span", "", "lot-build-icon");
      icon.style.setProperty("--lot-tint", def.accent);
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
        + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + def.icon + '</svg>';
      const info = node("div", "", "lot-build-info");
      info.append(node("b", def.name));
      info.append(node("small", "정산 +" + formatWon(def.income) + "/회 · " + def.trait));
      top.append(icon, info);
      card.append(top);
      card.append(button((replacing ? "교체" : "건설") + " · " + formatWon(def.cost),
        () => buildLot(business, index, def, replacing), business.cash < def.cost));
      grid.append(card);
    }
    return grid;
  }

  /* 건설·교체 — 값을 내고 그 부지의 건물을 바꾼다. 철거비는 따로 없다. */
  function buildLot(business, index, def, replacing) {
    if (business.cash < def.cost) {
      update("현금이 부족합니다 · " + def.name + " 건설비 " + formatWon(def.cost));
      return;
    }
    business.cash -= def.cost;
    /* 교체 — 전에 이 부지에서 일하던 사람은 먼저 내린다. */
    releaseLotCrew(business, index);
    business.lots[index] = {
      building: def.id, shop: def.name, manager: "", viceManager: "", staffAssigned: 0, builtAt: Date.now(),
    };
    lotBuildOpen.delete(index);
    lotTeardown = -1;
    /* 부지에 건물을 올렸다 = 그 자리의 매장 개업 — 주인공 경험치(2026-12-16).
       교체도 새로 값을 내고 세우는 일이라 같이 준다. */
    addPlayerExp(business, PLAYER_EXP.lotBuild, "lotBuild");
    update(LOT_NAMES[index] + "에 " + def.name + " " + (replacing ? "교체" : "건설") + " 완료 · 정산 +"
      + formatWon(lotIncomeAmount(business, business.lots[index])) + "/회");
  }

  /* ── 남화 막걸리 본사(메인 스토리 전용 건물) 모델 — 2026-12-18 노션 §6 ─────
     · 다섯 번째 건물: 회장 남화노선 고정 배치 → 사장 장각 → 장보·장량 및 직원.
     · 지분 단계(10 → 13 → 15.5 → 18.5%)마다 해금: 10% 장보 · 15.5% 장량 · 18.5% 이사회(회장 해임).
     · 최종 목표(지분 18.5% + 건물 직원 대부분을 조력자로)와 연결한다(2026-12-20 현민 님 "18.5%로 하자"). */
  function namhwaBuildingModel(business) {
    const story = business && business.story && typeof business.story === "object" ? business.story : {};
    let stake = 0;
    if (window.SGBInvest && typeof window.SGBInvest.state === "function") {
      try {
        const state = window.SGBInvest.state(business);
        const row = ((state && state.rows) || []).find(entry => entry && entry.id === "namhwa");
        stake = row ? Number(row.stake) || 0 : 0;
      } catch (error) { stake = 0; }
    }
    const helpers = ["노식", "황보숭", "조조"].map(name => {
      const employees = Array.isArray(business && business.employees) ? business.employees : [];
      const named = Array.isArray(business && business.namedStaff) ? business.namedStaff : [];
      const joined = employees.includes(name) || named.some(person => person && person.name === name);
      return {name, joined};
    });
    const stakeAtLeast = need => stake + 1e-9 >= need;
    const stages = [
      {pct: 10, title: "장보 영입", detail: "영업·현장 관리 이사 장보가 남화 막걸리 쪽 인물로 등장"},
      {pct: 13, title: "이사회 압박", detail: "13% 확보 — 이사회에 목소리를 낼 수 있다"},
      {pct: 15.5, title: "장량 영입", detail: "자금·회계 이사 장량이 등장 — 15.5%에서는 이사회가 열리지 않는다"},
      {pct: 18.5, title: "이사회 · 회장 해임", detail: "18.5% 이상 최대 주주 — 이사회에서 회장 해임을 요구한다"},
    ].map(stage => Object.assign({}, stage, {reached: stakeAtLeast(stage.pct)}));
    return {
      name: "남화 막걸리 본사", chairman: "남화노선", ownerLine: "회장 남화노선 고정 배치 · 사장 장각",
      orgLine: "회장 남화노선 → 사장 장각 → 장보 · 장량 · 황보숭 → 점장 " + namhwaManagerNames(business).length
        + "명 → 직원 " + namhwaWorkerNames(business).length + "명",
      fixedOrg: [
        {name: "남화노선", post: "회장"}, {name: "장각", post: "사장"},
        {name: "장보", post: "영업·현장 관리 이사"}, {name: "장량", post: "자금·회계 이사"},
        {name: "황보숭", post: "인사과장"},
      ],
      managers: namhwaManagerNames(business),
      workers: namhwaWorkerNames(business),
      stake, stakeText: "현재 남화 막걸리 지분 " + stake.toFixed(1) + "% · 이사회 개최 조건 18.5% 이상",
      boardOpen: stakeAtLeast(18.5), stages, helpers,
      shops: ["양조장", "영업·현장팀", "자금·회계팀", "인사·총무팀", "회장실"],
    };
  }
  window.SGBNamhwa = {
    model: function () { return namhwaBuildingModel(getBusiness()); },
    building: function () { return {name: "남화 막걸리 본사", district: "합정", chairman: "남화노선"}; },
  };

  /* 부동산 매물 5채 점검·연결용 통로 (2026-12-22) — 화면·4장 퀘스트 조건이 같은 값을 읽게 한다.
     · quote(key, business)  → {key, name, stockId, value, sales, price:{land, building, fee, tax, goodwill, total}, stake, stakeOk, ...}
     · buy(key, business)    → 화면 [구매 확정]과 같은 구매(테스트용, 확인 단계 없음)
     · bought(business)      → 구매한 건물 key 배열 · count(business) → 개수 */
  window.SGBEstate = {
    STAKE_MIN: ESTATE_STAKE_MIN,
    targets: function () { return ESTATE_TARGETS.map(target => ({...target})); },
    greetings: function () { return ESTATE_GREETINGS.slice(); },
    state: function (business) {
      const holder = estateState(business || getBusiness());
      if (!holder) return null;
      return {greeted: holder.greeted, visits: holder.visits, lastGreeting: holder.lastGreeting,
        holdings: Object.keys(holder.holdings), count: Object.keys(holder.holdings).length};
    },
    bought: function (business) {
      const holder = estateState(business || getBusiness());
      return holder ? Object.keys(holder.holdings) : [];
    },
    count: function (business) {
      const holder = estateState(business || getBusiness());
      return holder ? Object.keys(holder.holdings).length : 0;
    },
    quote: function (key, business) {
      const target = ESTATE_TARGETS.find(entry => entry.key === key);
      if (!target) return null;
      const biz = business || getBusiness();
      const board = rivalBoard(biz);
      const rival = target.key === "namhwa" ? null : board.find(entry => entry && entry.key === target.key);
      const building = target.key === "namhwa" ? {name: target.name, value: target.value, sales: target.sales, storyBuilding: true}
        : {name: rival ? rival.name : target.name, value: rival ? rival.value : target.value, sales: rival ? rival.sales : target.sales, key: target.key};
      const quote = estateQuoteFor(building, target);
      const stake = estateStakeOf(biz, target.stockId);
      const holder = estateState(biz);
      return Object.assign({}, quote, {
        stake: stake.stake, shares: stake.shares, totalShares: stake.total,
        stakeOk: stake.stake + 1e-9 >= ESTATE_STAKE_MIN,
        owned: Boolean(holder && holder.holdings[target.key]),
        cash: biz ? biz.cash : 0,
        canBuy: Boolean(biz && !(holder && holder.holdings[target.key]) && stake.stake + 1e-9 >= ESTATE_STAKE_MIN && biz.cash >= quote.price.total),
      });
    },
    buy: function (key, business) {
      const biz = business || getBusiness();
      const target = ESTATE_TARGETS.find(entry => entry.key === key);
      if (!target || !biz) return {ok: false, reason: "missing"};
      const board = rivalBoard(biz);
      const rival = target.key === "namhwa" ? null : board.find(entry => entry && entry.key === target.key);
      const building = target.key === "namhwa" ? {name: target.name, value: target.value, sales: target.sales, storyBuilding: true}
        : {name: rival ? rival.name : target.name, value: rival ? rival.value : target.value, sales: rival ? rival.sales : target.sales, key: target.key};
      const result = buyEstateBuilding(biz, building, target);
      if (result.ok) {
        estateFocusKey = key;
        onChange();
        if (panel === "market" && dialog.open) render();
      }
      return result;
    },
  };

  /* ── 부동산 주인 + 다섯 건물 구매 (2026-12-22 현민 님) ─────────────────────────
     위 상수(ESTATE_*)와 저장본 business.estate 를 읽어 화면·인사를 맡는다. */
  function estateStakeOf(business, stockId) {
    const fallbackTotal = (window.SGBInvest && Number(window.SGBInvest.TOTAL_SHARES)) || 100000;
    if (!stockId || !window.SGBInvest || typeof window.SGBInvest.state !== "function") {
      return {stake: 0, shares: 0, total: fallbackTotal};
    }
    try {
      const state = window.SGBInvest.state(business);
      const row = ((state && state.rows) || []).find(entry => entry && entry.id === stockId);
      return row ? {stake: Number(row.stake) || 0, shares: Number(row.shares) || 0, total: Number(row.total) || fallbackTotal}
        : {stake: 0, shares: 0, total: fallbackTotal};
    } catch (error) { return {stake: 0, shares: 0, total: fallbackTotal}; }
  }

  /* 지도 건물 하나의 매물 견적 — 건물 가치·매출·가격 내역·소개 한 줄. 매물이 아니면 null. */
  function estateQuoteFor(building, target) {
    if (!building || !target) return null;
    const rawValue = Number(building.value);
    const value = Number.isFinite(rawValue) && rawValue > 0 ? Math.round(rawValue) : target.value;
    const rawSales = Number(building.sales);
    const sales = Number.isFinite(rawSales) && rawSales >= 0 ? Math.round(rawSales) : target.sales;
    return {
      key: target.key, stockId: target.stockId, name: building.name || target.name,
      intro: estateIntroFor(building, target), value, sales, price: estatePriceBreakdown(value),
      storyBuilding: Boolean(target.storyBuilding),
    };
  }

  function estateObjectParticle(word) {
    const text = String(word || "").trim();
    const last = text.slice(-1);
    const code = last ? last.charCodeAt(0) : 0;
    const batchim = code >= 0xAC00 && code <= 0xD7A3 ? (code - 0xAC00) % 28 : 0;
    return text + (batchim ? "을" : "를");
  }

  /* 방문 준비 — 방문 횟수를 올리고 이번 인사를 고른다(들어갈 때마다 다음 줄, 앞 줄과 겹치지 않음).
     첫 방문이면 greeted=true 로 남겨 큰 인사는 그때 한 번만 나오게 한다. */
  function prepareEstateVisit(business) {
    estateConfirmKey = "";
    estateFocusKey = "";
    const state = estateState(business);
    if (!state) { estateVisitFirst = false; estateFaceReady = false; return; }
    const first = !state.greeted;
    state.visits += 1;
    let index = (state.visits - 1) % ESTATE_GREETINGS.length;
    if (ESTATE_GREETINGS.length > 1 && index === state.lastGreeting) index = (index + 1) % ESTATE_GREETINGS.length;
    state.lastGreeting = index;
    estateGreetingIndex = index;
    estateGreetingText = ESTATE_GREETINGS[index];
    estateBuildingIntro = "";
    estateVisitFirst = first;
    estateFaceReady = !first;
    if (first) state.greeted = true;
  }

  function paintEstateBubble() {
    if (panel !== "market" || !estateFaceReady) { realtorBubble.hidden = true; return; }
    const text = estateBuildingIntro || estateGreetingText;
    realtorBubbleText.textContent = text || "";
    realtorBubble.dataset.kind = estateBuildingIntro ? "building" : "greeting";
    realtorBubble.hidden = !text;
  }

  function clearEstateHello() {
    estateHelloSnapshot += 1;
    estateHelloTimers.forEach(id => window.clearTimeout(id));
    estateHelloTimers = [];
    if (estateHelloOverlay) {
      const overlay = estateHelloOverlay;
      estateHelloOverlay = null;
      if (overlay.parentNode) overlay.remove();
    }
  }

  function hideEstateRealtor() {
    clearEstateHello();
    realtorEl.hidden = true;
    realtorEl.classList.remove("is-arriving");
    realtorBubble.hidden = true;
    estateFaceReady = false;
    estateVisitFirst = false;
    estateBuildingIntro = "";
    estateGreetingText = "";
    estateGreetingIndex = -1;
    estateConfirmKey = "";
    estateFocusKey = "";
  }

  /* 첫 방문 — 화면 가득 큰 인사 → 위로 쭉 올라가 닫기 옆 작은 얼굴로 앉는다.
     prefers-reduced-motion 이면 날아가는 연출 없이 인사 뒤 바로 작은 얼굴만 남긴다. */
  function runEstateHello() {
    clearEstateHello();
    const snapshot = estateHelloSnapshot;
    realtorEl.hidden = false;
    const reduceMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const overlay = node("div", "", "estate-hello");
    overlay.dataset.estateHello = "1";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "false");
    overlay.setAttribute("aria-label", "부동산 주인 인사");
    const card = node("div", "", "estate-hello-card");
    const bubble = node("div", "", "estate-hello-bubble");
    bubble.append(node("b", "부동산 주인", "estate-hello-name"), node("span", ESTATE_FIRST_HELLO, "estate-hello-text"));
    const photo = node("div", "", "estate-hello-photo");
    const image = document.createElement("img");
    image.src = ESTATE_REALTOR_PHOTO;
    image.alt = "부동산 주인";
    photo.append(image);
    card.append(bubble, photo, node("small", "화면을 누르면 바로 닫혀요", "estate-hello-skip"));
    overlay.append(card);
    dialog.append(overlay);
    estateHelloOverlay = overlay;
    let finished = false;
    const land = () => {
      if (snapshot !== estateHelloSnapshot) return;
      clearEstateHello();
      realtorEl.classList.remove("is-arriving");
      estateFaceReady = true;
      paintEstateBubble();
    };
    const finish = () => {
      if (finished || snapshot !== estateHelloSnapshot) return;
      finished = true;
      estateHelloTimers.forEach(id => window.clearTimeout(id));
      estateHelloTimers = [];
      const from = photo.getBoundingClientRect();
      const to = realtorFace.getBoundingClientRect();
      const canFly = !reduceMotion && typeof photo.animate === "function";
      if (!canFly || !from.width || !from.height || !to.width || !to.height) { land(); return; }
      card.classList.add("is-flying");
      const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
      const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
      const anim = photo.animate([
        {transform: "translate(0px, 0px) scale(1, 1)", opacity: 1},
        {transform: "translate(" + dx + "px, " + dy + "px) scale(" + (to.width / from.width) + ", " + (to.height / from.height) + ")", opacity: 0.94}
      ], {duration: 640, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "forwards"});
      anim.onfinish = land;
      anim.oncancel = land;
      if (snapshot === estateHelloSnapshot) estateHelloTimers.push(window.setTimeout(land, 950));
    };
    overlay.addEventListener("click", finish);
    estateHelloTimers.push(window.setTimeout(finish, reduceMotion ? 2400 : 2700));
  }

  function presentEstateRealtor(business) {
    if (panel !== "market") return;
    realtorEl.hidden = false;
    if (estateVisitFirst) {
      realtorEl.classList.add("is-arriving");
      realtorBubble.hidden = true;
      runEstateHello();
    } else {
      realtorEl.classList.remove("is-arriving");
      estateFaceReady = true;
      paintEstateBubble();
    }
  }

  /* 구매를 막는 까닭 — 지분 20% 미만 / 현금 부족. 둘 다면 둘 다 보여 준다. */
  function estateRefusal(business, quote, stake) {
    const reasons = [];
    if (stake.stake + 1e-9 < ESTATE_STAKE_MIN) {
      reasons.push("주식 " + ESTATE_STAKE_MIN + "% 이상 필요 — 현재 " + stake.stake.toFixed(2) + "% ("
        + (ESTATE_STAKE_MIN - stake.stake).toFixed(2) + "%p 부족)");
    }
    if (business.cash < quote.price.total) {
      reasons.push("현금이 부족합니다 — " + formatWon(quote.price.total - business.cash) + " 부족");
    }
    return reasons;
  }

  /* 실제 구매 — 조건과 현금을 확인하고 게임 현금(business.cash)에서 합계를 낸다.
     기록은 business.estate.holdings[key] 에 남는다(4장 퀘스트 조건에서 읽기 쉬운 모양). */
  function buyEstateBuilding(business, building, target) {
    const quote = estateQuoteFor(building, target);
    if (!business || !quote) return {ok: false, reason: "missing"};
    const state = estateState(business);
    if (!state) return {ok: false, reason: "missing"};
    if (state.holdings[quote.key]) return {ok: false, reason: "owned", quote};
    const stake = estateStakeOf(business, quote.stockId);
    if (stake.stake + 1e-9 < ESTATE_STAKE_MIN) return {ok: false, reason: "stake", quote, stake};
    if (business.cash < quote.price.total) return {ok: false, reason: "cash", quote, short: quote.price.total - business.cash};
    business.cash -= quote.price.total;
    const at = Date.now();
    state.holdings[quote.key] = {
      key: quote.key, name: quote.name, stockId: quote.stockId, boughtAt: at, price: quote.price.total,
      breakdown: {value: quote.price.value, land: quote.price.land, building: quote.price.building,
        fee: quote.price.fee, tax: quote.price.tax, goodwill: quote.price.goodwill},
      stakeAtPurchase: Math.round(stake.stake * 100) / 100,
    };
    return {ok: true, quote, holding: state.holdings[quote.key]};
  }

  function estateDealDate(at) {
    const date = new Date(Number(at) || 0);
    if (!Number.isFinite(date.getTime())) return "";
    return new Intl.DateTimeFormat("ko-KR", {year: "numeric", month: "numeric", day: "numeric"}).format(date);
  }

  /* 건물 상세 안의 구매 카드 — 매출 · 건물 가치 · 구매 조건(20%) · 가격 내역(땅값·건물값·수수료·세금·권리금·합계). */
  function estateDealSection(business, building, target, quote) {
    const state = estateState(business);
    const stake = estateStakeOf(business, quote.stockId);
    const holding = state.holdings[quote.key] || null;
    const price = quote.price;
    const section = node("section", "", "estate-deal");
    section.dataset.estateDeal = quote.key;
    section.dataset.stake = stake.stake.toFixed(2);
    section.dataset.total = String(price.total);

    const stats = node("div", "", "estate-deal-stats");
    const addStat = (key, label, value) => {
      const cell = node("div");
      cell.dataset.estateStat = key;
      cell.append(node("small", label), node("b", value));
      stats.append(cell);
    };
    addStat("sales", "지금 들어오는 매출", formatWon(quote.sales));
    addStat("value", "건물 가치", formatWon(quote.value));
    section.append(stats);

    section.append(node("h4", "건물 구매 · 가격 내역"));
    const okStake = stake.stake + 1e-9 >= ESTATE_STAKE_MIN;
    const cond = node("div", "", "estate-deal-cond " + (okStake ? "is-met" : "is-lack"));
    cond.dataset.estateCondition = okStake ? "met" : "lack";
    cond.append(node("span", "구매 조건 · 이 건물 주식 " + ESTATE_STAKE_MIN + "% 이상 보유"));
    cond.append(node("b", "현재 지분 " + stake.stake.toFixed(2) + "% (" + Math.round(stake.shares).toLocaleString("ko-KR")
      + "주 / " + Math.round(stake.total).toLocaleString("ko-KR") + "주) · "
      + (okStake ? "조건 충족 ✓" : (ESTATE_STAKE_MIN - stake.stake).toFixed(2) + "%p 부족")));
    section.append(cond);

    const table = node("table", "", "estate-deal-table");
    const tbody = document.createElement("tbody");
    const addRow = (key, label, note, amount, cls) => {
      const tr = node("tr", "", cls || "estate-deal-row");
      tr.dataset.estateRow = key;
      const th = node("th", label);
      if (note) th.append(node("small", note));
      tr.append(th, node("td", formatWon(amount)));
      tbody.append(tr);
    };
    addRow("land", "땅값", "건물 가치의 40%", price.land);
    addRow("building", "건물값", "건물 가치의 60%", price.building);
    addRow("fee", "수수료", "중개보수 0.9%", price.fee);
    addRow("tax", "세금", "취득세 4.6%", price.tax);
    addRow("goodwill", "권리금", "5%", price.goodwill);
    addRow("total", "합계", "", price.total, "estate-deal-total");
    table.append(tbody);
    section.append(table);
    section.append(node("p", "보유 현금 " + formatWon(business.cash), "estate-deal-cash"));

    if (holding) {
      const owned = node("p", "구매 완료 · " + estateDealDate(holding.boughtAt) + " · " + formatWon(holding.price), "estate-deal-owned");
      owned.dataset.estateOwned = quote.key;
      section.append(owned);
    } else if (estateConfirmKey === quote.key) {
      const confirm = node("div", "", "estate-deal-confirm");
      confirm.dataset.estateConfirm = quote.key;
      confirm.append(node("p", "게임 현금에서 합계 " + formatWon(price.total) + "을 내고 " + estateObjectParticle(quote.name) + " 구매할까요?"));
      const actions = node("div", "", "actions");
      const ok = button("구매 확정 · " + formatWon(price.total), () => confirmEstatePurchase(target, quote), false);
      ok.classList.add("estate-deal-confirm-buy");
      ok.dataset.estateConfirmBuy = quote.key;
      const cancel = button("취소", () => { estateConfirmKey = ""; estateFocusKey = quote.key; render(); });
      cancel.dataset.estateCancelBuy = quote.key;
      actions.append(ok, cancel);
      confirm.append(actions);
      section.append(confirm);
    } else {
      const reasons = estateRefusal(business, quote, stake);
      if (reasons.length) {
        const reason = node("p", reasons.join(" · "), "estate-deal-reason");
        reason.dataset.estateReason = quote.key;
        section.append(reason);
      }
      const buy = button("구매 · " + formatWon(price.total), () => {
        estateConfirmKey = quote.key;
        estateFocusKey = quote.key;
        render();
      }, reasons.length > 0);
      buy.classList.add("estate-deal-buy");
      buy.dataset.estateBuy = quote.key;
      section.append(buy);
    }
    if (quote.storyBuilding) {
      section.append(node("p", "메인 스토리 전용 건물 — 구매해도 기존 스토리 진행과 지분 단계(18.5% 이사회)는 그대로 유지됩니다.", "estate-deal-note"));
    }
    return section;
  }

  /* [구매 확정] — 실제 결제·기록·저장·다시 그리기. */
  function confirmEstatePurchase(target, quote) {
    const business = getBusiness();
    if (!business) return null;
    const result = buyEstateBuilding(business, {name: quote.name, value: quote.value, sales: quote.sales}, target);
    estateConfirmKey = "";
    estateFocusKey = quote.key;
    if (!result.ok) {
      message = result.reason === "stake"
        ? "주식 " + ESTATE_STAKE_MIN + "% 이상 필요 — 현재 " + (((result.stake && result.stake.stake) || 0)).toFixed(2) + "%"
        : result.reason === "cash" ? "현금이 부족합니다 — " + formatWon(result.short || 0) + " 부족"
        : result.reason === "owned" ? quote.name + "은 이미 구매한 건물입니다."
        : "지금은 구매할 수 없습니다.";
    } else {
      message = quote.name + " 구매 완료 · " + formatWon(result.quote.price.total) + " · 남은 현금 " + formatWon(business.cash);
    }
    onChange();
    render();
    return result;
  }

  function renderMarket(business) {
    const ownValue = buildingValue(business);
    /* 남화 막걸리 본사의 매물 기준값 — 지도 상세·구매 견적·순위표가 같은 값을 쓴다. */
    const NAMHWA_ESTATE = ESTATE_TARGETS.find(target => target.key === "namhwa") || {value: 2_000_000_000, sales: 16_000_000};
    /* 이번 회차에 뽑힌 건물주 목록 — 랜드마크(위·촉·오·군웅)와 군웅 소형 건물로 나뉜다. */
    const board = rivalBoard(business).filter(rival => rival && typeof rival === "object" && rival.owner);
    const landmarkRivals = board.filter(rival => rival.landmark);
    const smallRivals = board.filter(rival => !rival.landmark);
    const districts = [
      {name: "홍대", feature: "거리 공연", icon: "♫", x: 58, y: 38},
      {name: "연남", feature: "숲길 산책", icon: "♧", x: 72, y: 12},
      {name: "합정", feature: "먹자골목", icon: "♨", x: 23, y: 54},
      {name: "상수", feature: "작업실 골목", icon: "✎", x: 77, y: 77},
    ];
    const layouts = {
      "본사 로비": ["안내 데스크","방문객 라운지"],
      "경영기획실": ["기획팀","회의실"],
      "회장실": ["비서실","남화노선 회장실"],
      "양조장": ["누룩 발효실","막걸리 숙성실","병입 라인","시음대"],
      "영업·현장팀": ["영업 데스크","배송 현장팀","창고"],
      "자금·회계팀": ["회계 장부실","자금 담당","금고"],
      "인사·총무팀": ["인사 담당","총무 서류 보관실","오래된 금고"],
      "카페": ["주문대", "바리스타 바", "손님 좌석", "창가 좌석"],
      "광고회사": ["접수대", "회의실", "제작 스튜디오", "휴게실"],
      "분식집": ["주문대", "조리실", "테이블", "식재료 창고"],
      "공연장": ["매표소", "무대", "관객석", "대기실"],
      "작업실": ["전시 선반", "작업대", "재료 보관", "휴게 공간"],
      "치킨집": ["주문대", "주방", "테이블", "포장대"],
      "횟집": ["입구", "주방", "테이블", "수족관"],
      "신발가게": ["진열대", "피팅 공간", "계산대", "창고"],
      "편의점": ["계산대", "상품 진열", "냉장고", "창고"],
      "미분양": ["출입구", "빈 임대 공간"],
    };
    const rankEntry = rival => ({
      key: rival.key, owner: rival.owner, faction: rival.faction, name: rival.name,
      staff: rivalStaffNames(rival), workers: rivalWorkerNames(rival),
      value: rival.value, sales: rival.sales, assets: rival.value,
    });
    const rivalLocations = {
      "위": {district: "홍대", x: 75, y: 36, tint: "#355973", shops: ["카페", "광고회사"]},
      "촉": {district: "연남", x: 51, y: 21, tint: "#526349", shops: ["신발가게", "광고회사"]},
      "오": {district: "상수", x: 64, y: 81, tint: "#994634", shops: ["횟집", "광고회사"]},
      "군웅": {district: "합정", x: 25, y: 72, tint: "#665277"},
    };
    /* 이름 기반 업종 — 원래부터 정해 둔 장수는 그 업종을 쓰고, 랜덤으로 뽑힌 장수는
       세력에 어울리는 업종(군웅은 이름을 해시해 다섯 중 하나)으로 자연스럽게 둔다. */
    const rivalShops = {"동탁": "치킨집", "여포": "배달 전문점", "노식": "치과"};
    const fallbackShops = {"위": ["카페", "광고회사"], "촉": ["신발가게", "광고회사"], "오": ["횟집", "광고회사"]};
    const warlordShops = ["분식집", "치킨집", "작업실", "공연장", "카페"];
    const rivalShopOf = rival => {
      if (rivalShops[rival.owner]) return rivalShops[rival.owner];
      if (rival.faction !== "군웅") return (fallbackShops[rival.faction] || ["광고회사"])[0];
      let hash = 0;
      for (const letter of String(rival.owner)) hash = (hash * 31 + letter.charCodeAt(0)) % 9973;
      return warlordShops[hash % warlordShops.length];
    };
    const player = {
      name: getBuildingName(), faction: "내 건물", district: "홍대", x: 47, y: 53, tint: "#8a5929",
      shops: business.floors.map(floor => floor.shop || "미분양"),
      value: ownValue, sales: business.revenue, assets: ownValue + business.cash,
    };
    /* 다섯 번째 건물 — 남화 막걸리 본사(메인 스토리 전용 건물 · 노션 §6).
       회장 남화노선 아래 사장 장각 → 장보·장량 및 직원이 배치된다. */
    const namhwa = {name:"남화 막걸리 본사", faction:"남화 막걸리", district:"합정", x:20, y:31,
      shops:["양조장","영업·현장팀","자금·회계팀","인사·총무팀","회장실"], owner:"남화노선", storyBuilding:true,
      value: NAMHWA_ESTATE.value, sales: NAMHWA_ESTATE.sales,
      staff: namhwaManagerNames(business), workers: namhwaWorkerNames(business)};
    const landmarks = [player, namhwa, ...landmarkRivals.map(rival => {
      const entry = rankEntry(rival);
      const location = rivalLocations[entry.faction] || {district: "합정", x: 25, y: 72};
      return {...entry, ...location, shops: location.shops || [rivalShopOf(rival), "광고회사"]};
    })];
    const smallBuildings = [
      {name: "골목 공연장", district: "홍대", x: 60, y: 58, shops: ["공연장"]},
      {name: "숲길 카페", district: "연남", x: 88, y: 21, shops: ["카페"]},
      {name: "모퉁이 분식", district: "합정", x: 12, y: 66, shops: ["분식집"]},
      {name: "창가 작업실", district: "상수", x: 88, y: 83, shops: ["작업실"]},
      ...smallRivals.map((rival, index) => ({
        ...rankEntry(rival), district: "합정", x: 37 + index * 12, y: 81, shops: [rivalShopOf(rival)],
      })),
    ];
    const overview = node("section", "", "market-overview");
    overview.append(node("p", "상권이나 건물을 누르면 자세히 볼 수 있어요.", "market-hint"));
    const map = node("div", "", "market-map");
    map.setAttribute("role", "group");
    map.setAttribute("aria-label", "홍대·연남·합정·상수 약도");
    const terrain = node("div", "", "market-terrain");
    terrain.setAttribute("aria-hidden", "true");
    const avenue = "M-12 239Q116 269 210 229T614 54M63 406Q111 293 241 186L386 -10M292 410Q341 327 375 278T593 231";
    const lanes = "M-9 132L132 114 185 151 273 131 340 125 405 109 499 115 612 73M-12 73L110 39 182 79 256 96 331 106M69 -8L114 58 137 114 155 197 177 234M207 -6L216 60 268 99 289 150M-8 290L79 268 156 263 206 224 261 239 312 273 396 257 459 222 514 189 605 197M161 357L186 313 230 281 261 239 310 209 350 173M255 392L310 347 319 294 382 267 422 203 470 160 513 137M413 401L451 351 493 331 603 311M470 396L513 363 526 314 552 279 609 281M550 61L557 126 595 166 613 172";
    const groves = [[23,88],[46,82],[68,76],[126,60],[146,74],[190,115],[217,120],[12,211],[32,206],[52,201],[80,195],[338,118],[360,110],[383,104],[404,96],[464,81],[484,74],[507,66],[569,42],[581,57],[573,172],[551,166],[522,167],[411,218],[434,207],[471,196],[24,305],[45,310],[68,315],[111,325],[133,337],[173,351],[191,358],[215,365],[244,373],[262,380],[374,378],[398,369],[421,360],[550,286],[573,289]];
    terrain.innerHTML = `<svg viewBox="0 0 600 400" preserveAspectRatio="none">
      <defs>
        <linearGradient id="park" x2=".3" y2="1"><stop stop-color="#e1efac"/><stop offset="1" stop-color="#91c88b"/></linearGradient>
        <linearGradient id="water" x2="0" y2="1"><stop stop-color="#8ae6ed"/><stop offset="1" stop-color="#42a8dc"/></linearGradient>
        <radialGradient id="leaf" cx=".32" cy=".22" r=".8"><stop stop-color="#ebf999"/><stop offset=".56" stop-color="#89c849"/><stop offset="1" stop-color="#388459"/></radialGradient>
        <radialGradient id="bloom" cx=".32" cy=".22" r=".8"><stop stop-color="#fff6ef"/><stop offset=".55" stop-color="#ffb6c5"/><stop offset="1" stop-color="#ce6685"/></radialGradient>
        <pattern id="paving" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H16M0 5H16M0 0V5M8 5V10" stroke="#a28262" opacity=".16" fill="none"/></pattern>
        <g id="taxi"><ellipse rx="12" ry="5" cy="2" fill="#304658" opacity=".4"/><rect x="-11" y="-5" width="22" height="10" rx="4" fill="currentColor"/><rect x="-7" y="-4" width="13" height="8" rx="3" fill="#35566c"/><rect x="-4" y="-4" width="7" height="8" rx="2" fill="currentColor"/><path d="M-8-4H8" stroke="#fff9" stroke-width="1.6"/></g>
      </defs>
      <rect width="600" height="400" fill="#eee1c9"/><rect width="600" height="400" fill="url(#paving)"/>
      <path d="M-5 103L176 50 223 115 4 158ZM280 108L600 0V50L315 146ZM0 170L90 150 130 200 0 228ZM340 236L438 165 510 198 463 240ZM306 400L408 339 470 355 430 400Z" fill="url(#park)"/>
      <path d="M-4 322Q102 325 174 363T315 406H-4Z" fill="url(#water)" stroke="#fff9dd" stroke-width="7"/>
      <path d="M5 342q52 4 88 19M34 362l30 7m11 3 27 9M4 382l25 5" stroke="white" opacity=".65" fill="none" stroke-width="3" stroke-linecap="round"/>
      <g fill="none"><path d="${lanes}" stroke="#fff8e8" stroke-width="13"/><path d="${lanes}" stroke="#b9b7ae" stroke-width="8"/>
      <path d="${avenue}" stroke="#fff9e9" stroke-width="33"/><path d="${avenue}" stroke="#858d95" stroke-width="25"/><path d="${avenue}" stroke="#656f7c" stroke-width="21"/><path d="${avenue}" stroke="#ffdf87" stroke-width="1.7" stroke-dasharray="10 5"/></g>
      ${[[120,247,0],[273,201,-23],[352,312,-55],[526,226,1]].map(([x,y,r])=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M-6 0H7" stroke="white" stroke-width="18" stroke-dasharray="2 2"/>`).join("")}
      ${[[53,243,5,"#ffae31"],[218,221,-24,"#fff"],[323,75,-52,"#f87553"],[491,229,-3,"#7fdcec"],[335,350,-58,"#fff"]].map(([x,y,r,c])=>`<use href="#taxi" transform="translate(${x} ${y}) rotate(${r})" color="${c}"/>`).join("")}
      ${groves.map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${.8+i%4*.11})"><ellipse cx="6" rx="13" ry="5" fill="#50583d" opacity=".24"/><path d="M0 0V-12" stroke="#82563c" stroke-width="4"/><g fill="url(#${i%5<2?"bloom":"leaf"})"><circle cx="-5" cy="-13" r="8"/><circle cx="5" cy="-14" r="8"/><circle cy="-20" r="10"/></g></g>`).join("")}</svg>`;
    map.append(terrain);
    const info = node("section", "", "market-details");
    const mapLabel = node("p", "홍대 · 연남 · 합정 · 상수", "market-map-label");
    const mapReset = button("전체 지도", () => {
      selectDistrict("전체");
      map.scrollIntoView({block: "nearest"});
    });
    mapReset.classList.add("market-map-reset");
    map.append(mapLabel, mapReset);
    const filters = node("div", "", "market-filters");
    filters.setAttribute("role", "group");
    filters.setAttribute("aria-label", "상권 선택");
    const districtButtons = new Map();
    const markers = new Map();
    let selectedDistrict = "전체";
    let selectedBuilding = null;

    function position(element, {x, y}) {
      element.style.left = x + "%";
      element.style.top = y + "%";
    }

    function selectDistrict(name) {
      selectedDistrict = name;
      selectedBuilding = null;
      estateConfirmKey = "";
      showSelection();
    }

    /* 2026-12-26 — 5장 s5-6 '남화 본사 찾아가기': 퀘스트가 진행 중(s5-6 수락~완료 전, 로비 장면을 아직 안 봄)이면
       남화 막걸리 본사를 누를 때 1층 로비 대면 장면을 먼저 연다. 장면을 닫으면 lobbySeen 이 남아 s5-6 이 완료 가능해진다. */
    function tryCh5NamhwaLobby() {
      const api = window.SGBStoryIntruders;
      if (!api || typeof api.openNamhwaLobby !== "function") return false;
      try {
        if (typeof api.lobbyActive === "function" && !api.lobbyActive(business)) return false;
        return Boolean(api.openNamhwaLobby(business, function () {
          if (typeof window.SGBRefreshOpenPanel === "function") window.SGBRefreshOpenPanel();
          else if (typeof onChange === "function") onChange();
        }));
      } catch (error) { return false; }
    }
    const ch5LobbyActive = (function () {
      const api = window.SGBStoryIntruders;
      if (!namhwa || !api || typeof api.lobbyActive !== "function") return false;
      try { return Boolean(api.lobbyActive(business)); } catch (error) { return false; }
    })();

    function openBuilding(building) {
      /* 5장 s5-6 — 남화 막걸리 본사를 누르면 1층 로비 대면 장면을 먼저 연다. */
      if (building === namhwa && ch5LobbyActive && tryCh5NamhwaLobby()) return;
      selectedDistrict = building.district;
      selectedBuilding = building;
      /* 다른 건물을 고르면 그 전 건물의 [구매] 확인 카드는 접는다. */
      const pickedTarget = estateTargetOf(building);
      if (estateConfirmKey && (!pickedTarget || pickedTarget.key !== estateConfirmKey)) estateConfirmKey = "";
      showSelection();
      info.querySelector("h3").focus({preventScroll: true});
      /* 건물을 고르면 그 건물 상세(매출·건물 가치·구매 내역)의 꼭대기가 머리줄 아래로 오게 내린다. */
      info.scrollIntoView({block: "start"});
    }

    function showSelection() {
      const area = districts.find(district => district.name === selectedDistrict);
      for (const [name, controls] of districtButtons) {
        for (const control of controls) control.setAttribute("aria-pressed", String(name === selectedDistrict));
      }
      for (const [building, marker] of markers) {
        marker.classList.toggle("is-muted", Boolean(area && area.name !== building.district));
        marker.setAttribute("aria-pressed", String(building === selectedBuilding));
      }
      info.replaceChildren();
      const selectedTarget = selectedBuilding ? estateTargetOf(selectedBuilding) : null;
      /* 부동산 주인 말풍선 — 다섯 매물 중 하나를 고르면 그 건물 소개, 아니면 이번 방문 인사. */
      estateBuildingIntro = selectedBuilding && selectedTarget ? estateIntroFor(selectedBuilding, selectedTarget) : "";
      paintEstateBubble();
      const heading = node("h3", selectedBuilding?.name || area?.name || "홍대 일대 상권");
      heading.tabIndex = -1;
      info.append(heading);
      if (selectedBuilding) {
        const building = selectedBuilding;
        info.append(node("p", building.district + " · " + (building.faction || building.shops[0]) + " · 내부 약도", "market-hint"));
        /* 경쟁 건물은 그 건물에서 일하는 사람(건물주·점장·직원)을 함께 적는다. */
        if (building.owner) {
          const crew = [building.owner + " " + RIVAL_OWNER_POST]
            .concat((building.staff || []).map(name => name + " " + RIVAL_STAFF_POST));
          info.append(node("p", crew.join(" · "), "market-crew"));
          if (Array.isArray(building.workers) && building.workers.length) {
            info.append(node("p", "직원 " + building.workers.length + "명 · " + building.workers.join(" · "), "market-crew"));
          }
        }
        /* 남화 막걸리 — 메인 스토리 전용 건물. 회장 남화노선 고정 배치 · 지분 단계 · 조력자. */
        if (building === namhwa) {
          const model = namhwaBuildingModel(business);
          info.append(node("p", "메인 스토리 전용 건물 · " + model.ownerLine, "market-crew namhwa-owner"));
          const storyBox = node("div", "", "namhwa-story");
          storyBox.setAttribute("data-namhwa-building", "1");
          storyBox.append(node("p", "조직도 · " + model.orgLine, "namhwa-org"));
          const stageList = node("ol", "", "namhwa-stages");
          stageList.setAttribute("aria-label", "남화 막걸리 지분 단계");
          for (const stage of model.stages) {
            const li = node("li", "", "namhwa-stage" + (stage.reached ? " is-reached" : ""));
            li.setAttribute("data-namhwa-stage", String(stage.pct));
            li.append(node("b", "지분 " + stage.pct + "% · " + stage.title), node("small", stage.detail + (stage.reached ? " ✓" : "")));
            stageList.append(li);
          }
          storyBox.append(stageList);
          const helperList = node("p", "", "namhwa-helpers");
          helperList.textContent = "주인공 조력자 배치 · " + model.helpers.map(helper => helper.name + (helper.joined ? " ✓" : " —")).join(" · ");
          storyBox.append(helperList);
          storyBox.append(node("p", model.stakeText, "namhwa-stake"));
          info.append(storyBox);
          if (ch5LobbyActive) {
            info.append(node("p", "1층 로비에서 장각에게 할 말을 전하세요.", "market-hint ch5-lobby-hint"));
            const lobbyGo = button("1층 로비로 가기", () => { tryCh5NamhwaLobby(); });
            lobbyGo.classList.add("ch5-lobby-go");
            info.append(lobbyGo);
          }
        }
        /* 다섯 매물 — 매출·건물 가치·구매 조건(주식 20%)·가격 내역·[구매].
           매물이 아닌 건물(내 건물·군웅 소형 등)은 매출·건물 가치만 요약해 보여 준다. */
        const dealTarget = estateTargetOf(building);
        if (dealTarget) {
          info.append(estateDealSection(business, building, dealTarget, estateQuoteFor(building, dealTarget)));
        } else if (Number.isFinite(Number(building.value)) || Number.isFinite(Number(building.sales))) {
          const stats = node("div", "", "market-building-stats");
          for (const [key, label, amount] of [["sales", "매출", Number(building.sales) || 0], ["value", "건물 가치", Number(building.value) || 0]]) {
            const cell = node("div");
            cell.dataset.buildingStat = key;
            cell.append(node("small", label), node("b", formatWon(amount)));
            stats.append(cell);
          }
          info.append(stats);
        }
        const floors = node("div", "", "market-floors");
        for (const [index, shop] of [...building.shops].reverse().entries()) {
          const floor = node("section", "", "market-floor");
          floor.append(node("h4", (building.shops.length - index) + "층 · " + shop));
          const rooms = node("div", "", "market-rooms");
          for (const room of layouts[shop] || ["출입구", "영업 공간", "준비 공간", "보관실"]) {
            rooms.append(node("span", room));
          }
          floor.append(rooms);
          floors.append(floor);
        }
        info.append(floors);
        const back = button(building.district + " 건물 목록", () => {
          selectDistrict(building.district);
          info.querySelector("h3").focus();
        });
        info.append(back);
        return;
      }
      if (area) info.append(node("p", area.feature, "market-hint"));
      const choices = node("div", "", "market-choices");
      for (const building of [...landmarks, ...smallBuildings]) {
        if (area && building.district !== area.name) continue;
        const label = building === namhwa ? building.name : building.faction ? building.faction + " · " + building.name : building.name;
        const row = button("", () => openBuilding(building));
        const summary = node("span", "", "estate-summary");
        summary.append(node("b", label), node("small", building.district + " · " + building.shops.slice(0, 2).join(" / ")));
        row.append(summary);
        if (Number.isFinite(building.value)) {
          const price = node("span", "", "estate-value");
          price.append(node("small", "건물 가치"), node("b", formatWon(building.value)));
          row.append(price);
        }
        choices.append(row);
      }
      heading.append(node("span", choices.childElementCount + "곳", "estate-count"));
      info.append(choices);
    }

    for (const name of ["전체", ...districts.map(district => district.name)]) {
      const filter = button(name, () => selectDistrict(name));
      districtButtons.set(name, [filter]);
      filters.append(filter);
    }
    for (const district of districts) {
      const label = node("button", "", "market-place");
      label.type = "button";
      label.append(node("b", district.icon + " " + district.name), node("small", district.feature));
      label.addEventListener("click", () => selectDistrict(district.name));
      districtButtons.get(district.name).push(label);
      position(label, district);
      map.append(label);
    }
    for (const building of [...landmarks, ...smallBuildings]) {
      const isLandmark = landmarks.includes(building);
      const marker = node("button", "", "market-marker" + (isLandmark ? " market-marker--large" : ""));
      marker.type = "button";
      marker.setAttribute("aria-label", [building.district, building.faction, building.name, "내부 보기"].filter(Boolean).join(" · "));
      marker.title = building.name;
      const markerTarget = estateTargetOf(building);
      if (markerTarget) marker.dataset.estateKey = markerTarget.key;
      const floors = Math.max(1, Math.min(5, building.shops.length));
      marker.dataset.terrainFaction = building === player ? "own" : building.faction || "local";
      if (building === player) marker.classList.add("market-marker--own");
      const art = node("span", "", "market-building-art");
      art.setAttribute("aria-hidden", "true");
      const top = 33 - floors * 5;
      if (building === player) {
        const active = business.floors.findIndex(floorIsBuilding) + 1;
        art.append(shopModel(business, active));
      } else art.innerHTML = building === namhwa ? `<svg viewBox="0 0 80 98" focusable="false">
<defs>
<linearGradient id="nh-glass" x2=".92" y2=".4"><stop stop-color="#146582"/><stop offset=".44" stop-color="#84e0dc"/><stop offset=".5" stop-color="#45bfc9"/><stop offset="1" stop-color="#13657b"/></linearGradient>
<linearGradient id="nh-gold"><stop stop-color="#af7328"/><stop offset=".42" stop-color="#fff3b6"/><stop offset="1" stop-color="#d8a34a"/></linearGradient></defs>
<ellipse cx="41" cy="80" rx="37" ry="7" fill="#163b47" opacity=".32"/>
<path d="M6 70L40 60 76 68V78L47 87 6 80Z" fill="#e4cc99" stroke="#775534"/>
<path d="M13 75V32L33 24 33 74M53 73V31L69 37V73" fill="url(#nh-glass)" stroke="#194e60" stroke-width="2"/>
<path d="M24 76V18L46 23V81Z" fill="url(#nh-glass)" stroke="#175365"/>
<path d="M46 23L59 16V75L46 81Z" fill="#155368"/>
<path d="M25 18L40 11 59 16 46 24Z M32 17L40 4 50 17 44 19Z" fill="url(#nh-gold)" stroke="#946329"/>
<path d="M40 4V0M24 18V76M46 23V79M59 16V75M13 32L24 28M59 32L69 37" stroke="#ffdf88" stroke-width="2"/>
<path d="M31 21V76M39 23V76M53 21V77" stroke="#d7fffa" opacity=".65"/>
${Array.from({length:8},(_,i)=>'<path d="M25 '+(29+i*5)+'l21 5 13-7" stroke="#163c54" stroke-width="1.5" opacity=".65" fill="none"/>').join("")}
<path d="M29 78V67L43 70V81Z" fill="#153448" stroke="#ffe493" stroke-width="2"/>
<path d="M21 65L43 69 62 61" stroke="url(#nh-gold)" stroke-width="4" fill="none"/>
<g fill="#45966d" stroke="#23624b"><circle cx="12" cy="72" r="6"/><circle cx="68" cy="71" r="6"/></g>
<path d="M16 15l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z" fill="white"/></svg>` : `<svg viewBox="0 0 50 52" focusable="false">
        <ellipse cx="26" cy="44" rx="23" ry="5" fill="#443224" opacity=".29"/>
        <path d="M33 ${top}l11-7v${43-top}l-11 7" fill="var(--side)" stroke="#635446"/>
        <rect x="5" y="${top}" width="29" height="${43-top}" rx="2" fill="#fff1ce" stroke="#715944"/>
        <path d="M4 ${top}l10-7h31l-11 7Z" fill="var(--roof)" stroke="#725e52" stroke-linejoin="round"/>
        <path d="M13 ${top-2}l5-3h18l-5 3Z" fill="var(--side)"/>
        ${Array.from({length:floors},(_,i)=>`<g transform="translate(7 ${top+1+i*5})"><rect width="25" height="4" rx="1" fill="#275477"/><path d="M1 1H24" stroke="#9cdff5"/><path d="M8 0v4m9 0v4" stroke="#ffe9bd"/><path d="M29 0l6-4v3l-6 4" fill="#35506b"/></g>`).join("")}
        <rect x="7" y="34" width="25" height="9" fill="#845438"/><path d="M8 39h8m7 0h8" stroke="#ffda76" stroke-width="5"/>
        <path d="M6 33h27l2 4H4Z" fill="var(--facade)" stroke="var(--window)"/><path d="M10 35h21" stroke="#fff" stroke-width="3" stroke-dasharray="3 4"/>
        <circle cx="5" cy="40" r="3" fill="#75ae36"/><circle cx="36" cy="39" r="4" fill="#ff9fb6"/>
      </svg>`;
      marker.append(art);
      if (isLandmark) marker.append(node("span", building === player ? "내 건물" : building.faction, "market-building-chip"));
      if (building === namhwa && ch5LobbyActive) {
        marker.classList.add("is-story-target");
        marker.dataset.ch5Target = "1";
      }
      marker.addEventListener("click", () => openBuilding(building));
      position(marker, building);
      markers.set(building, marker);
      map.append(marker);
    }
    overview.append(filters, map, info);
    body.append(overview);
    showSelection();
    /* 구매·확인 뒤 다시 그려도 보던 매물을 그대로 골라 둔다. */
    if (estateFocusKey) {
      const focusKey = estateFocusKey;
      estateFocusKey = "";
      const focusBuilding = [...landmarks, ...smallBuildings].find(building => {
        const target = estateTargetOf(building);
        return target && target.key === focusKey;
      });
      if (focusBuilding) openBuilding(focusBuilding);
    }

    gardenLandSection(business);

    /* 세력별 근무 장수 — 위·촉·오·군웅 각 4명씩 16명이 경쟁 건물에서 일한다.
       스카우트로 한 명이 빠져도 빈자리는 미채용 장수가 메워 이 명단은 늘 4명씩이다. */
    const groups = rivalGroups(business);
    const groupTotal = groups.reduce((sum, group) => sum + group.members.length, 0);
    body.append(node("h3", "세력별 근무 장수 " + groupTotal + "명", "panel-section-title"));
    body.append(node("p", "위·촉·오·군웅이 각각 4명씩 경쟁 건물에서 일합니다. 스카우트하면 빈자리는 "
      + "아직 채용하지 않은 장수가 대신 들어갑니다.", "market-hint"));
    const roster = node("div", "", "market-roster");
    for (const group of groups) {
      const card = node("section", "", "market-roster-card");
      card.setAttribute("data-roster-faction", group.faction);
      card.setAttribute("data-roster-count", String(group.members.length));
      const head = node("header", "", "market-roster-head");
      head.append(node("b", group.faction), node("span", group.members.length + "명", "market-roster-count"));
      card.append(head);
      const list = node("ul", "", "market-roster-list");
      for (const member of group.members) {
        const item = node("li");
        item.setAttribute("data-roster-name", member.name);
        item.setAttribute("data-roster-post", member.post);
        item.append(node("b", member.name), node("span", member.post + " · " + member.rival.name));
        list.append(item);
      }
      card.append(list);
      roster.append(card);
    }
    body.append(roster);

    // 순위표에서만 세력 이름을 사용한다. 기존 저장 데이터와 스카우트 정보는 유지한다.
    const namhwaValue = 2_000_000_000;
    const rankNames = {
      wei: "위 건물", shu: "촉 건물", wu: "오 건물",
      warlord: "군웅 건물 1호", warlord2: "군웅 건물 2호", warlord3: "군웅 건물 3호",
    };
    const entries = [{...namhwa, owner: "남화노선", value: namhwaValue, assets: namhwaValue, sales: 16_000_000},
      player, ...board.map(rival => ({
      ...rankEntry(rival), name: rankNames[rival.key] || rival.faction + " 건물",
    }))]
      .sort((a, b) => b.assets - a.assets);
    body.append(node("h3", "총자산 순위", "panel-section-title"));
    body.append(node("p", "라이벌 건물 가치와 매출은 게임 내 예시 수치입니다.", "market-hint"));
    for (const [index, item] of entries.entries()) {
      const label = item.owner || item.faction;
      row((index + 1) + "위 · " + item.name + " · " + label, "건물 가치 " + formatWon(item.value) + " / 매출 " + formatWon(item.sales));
    }
  }

  function portrait(person) {
    const src = personImagePath(person);
    if (!src) return node("span", person.name.slice(0, 1), "catalog-placeholder general-avatar");
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.loading = "lazy";
    return image;
  }

  /* 전신 프로필 — assets/full/{이름}.webp 를 먼저 시도하고, 아직 없으면
     기존 초상(assets/{이름}.webp)으로 조용히 넘어간다. (목록 썸네일은 그대로 기존 초상)
     한 번 없는 것으로 확인된 인물은 다시 요청하지 않는다. */
  const missingFullPortraits = new Set();
  const newSdProfiles = new Set(["우금", "악진", "이전", "문빙", "조홍", "만총", "엄안", "왕평", "요화", "장익", "이엄", "뇌동", "능통", "감택", "장흠", "서성", "손환", "반장", "공융", "유장", "왕윤", "이각", "곽사", "채모", "장보", "장량"]);
  function appendTrailerPhotoButton(left, person) {
    const src = {
      "초선": "assets/story/story-12-choseon-arrive.webp?v=4034bac",
      "동탁": "assets/story/story-12-season2-dongtak.webp?v=6b6ef40",
      "여포": "assets/story/story-12-season2-yeopo.webp?v=story-1220g"
    }[person.name];
    if (!src) return;
    const button = node("button", "프로필 사진 보기", "profile-trailer-photo");
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.style.cssText = "display:block;width:100%;min-height:38px;margin:6px auto;padding:6px 2px;font-size:clamp(11px,3vw,14px);font-weight:800;border:1px solid #a16c28;border-radius:9px;background:linear-gradient(#ffe9a9,#dfaa55);color:#39220b;cursor:pointer;word-break:keep-all";
    button.addEventListener("click", event => {
      event.stopPropagation();
      const dialog = document.createElement("dialog");
      dialog.setAttribute("aria-label", person.name + " 프로필 사진");
      dialog.style.cssText = "position:fixed;inset:0;margin:auto;padding:10px;width:min(94vw,1000px);max-width:96vw;max-height:94dvh;box-sizing:border-box;background:#201a15;border:1px solid #e0b971;border-radius:16px;color:#ffe7ae;text-align:center;box-shadow:0 0 0 100vmax #000b";
      const title = node("strong", person.name);
      const picture = new Image();
      picture.alt = person.name + " 시즌 2 예고편";
      picture.style.cssText = "display:block;width:100%;height:auto;max-height:calc(90dvh - 108px);object-fit:contain;margin:9px auto;border-radius:8px";
      picture.src = src;
      const close = node("button", "닫기", "sgb-clear-pop-btn");
      close.type = "button";
      close.style.maxWidth = "280px";
      close.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", e => {
        e.stopPropagation();
        if (e.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => {
        dialog.remove();
        if (button.isConnected) button.focus({preventScroll:true});
      }, {once:true});
      dialog.append(title, picture, close);
      document.body.append(dialog);
      dialog.showModal();
    });
    left.append(button);
  }

  function fullPortrait(person, opts) {
    const withAccessory = !(opts && opts.noAccessory);
    const frame = node("div", "", "profile-portrait");
    const image = document.createElement("img");
    const encoded = encodeURIComponent(person.name);
    const fallback = "assets/" + encoded + ".webp";
    image.alt = person.name + " 프로필";
    image.decoding = "async";
    image.addEventListener("error", () => {
      if (image.dataset.fallback === "1") return;
      image.dataset.fallback = "1";
      missingFullPortraits.add(person.name);
      image.src = fallback;
    });
    image.src = person.portraitImage || (missingFullPortraits.has(person.name) ? fallback : "assets/full/" + encoded + ".webp");
    frame.append(image);
    /* 프로필 창 초상에도 SD 와 같은 액세서리 (2026-12-19) — 도감 상세(opts.noAccessory)는 제외 */
    if (withAccessory && window.SGBAccessories && person.name) window.SGBAccessories.attachImage(image, person.name);
    if (newSdProfiles.has(person.name)) {
      const preview = node("img", "", "profile-sd-sprite");
      preview.alt = person.name + " SD 캐릭터";
      preview.hidden = true;
      preview.decoding = "async";
      const toggle = node("button", "SD 보기", "profile-sd-toggle");
      toggle.type = "button";
      toggle.setAttribute("aria-label", "SD 캐릭터 보기");
      toggle.setAttribute("aria-pressed", "false");
      toggle.addEventListener("click", () => {
        const active = toggle.getAttribute("aria-pressed") !== "true";
        if (active && !preview.hasAttribute("src")) {
          preview.src = "assets/sd/" + encoded + ".webp";
          if (withAccessory && window.SGBAccessories) window.SGBAccessories.attachImage(preview, person.name);
        }
        preview.hidden = !active;
        image.hidden = active;
        toggle.setAttribute("aria-pressed", String(active));
        toggle.textContent = active ? "원래 그림" : "SD 보기";
        if (window.SGBAccessories) requestAnimationFrame(() => window.SGBAccessories.refreshAll());
      });
      frame.append(preview, toggle);
    }
    return frame;
  }

  /* 능력치 네 줄 — 항목마다 가로 막대 한 줄 + 숫자.
     보통은 원래 값만 그리고, 명물(bonus)을 주면 그만큼 막대를 더 채운 뒤
     늘어난 구간을 금색으로 칠하고 오른쪽에 +n을 붙인다. 실제 스탯 값은 바꾸지 않는 표시용이다. */
  function statBars(person, bonus) {
    const list = node("div", "", "profile-stats");
    const extra = bonus && typeof bonus === "object" ? bonus : null;
    if (extra) list.classList.add("has-bonus");
    for (const [key, label] of STAT_ROWS) {
      const raw = person?.stats ? Number(person.stats[key]) : NaN;
      const value = Number.isFinite(raw) ? Math.max(1, Math.min(100, Math.round(raw))) : 0;
      const add = extra ? Math.max(0, Math.round(Number(extra[key]) || 0)) : 0;
      const line = node("div", "", "profile-stat");
      line.setAttribute("data-stat", key);
      const bar = node("span", "", "profile-bar" + (add ? " has-bonus" : ""));
      const fill = node("i");
      fill.style.width = (value ? Math.min(100, value + add) : 0) + "%";
      bar.append(fill);
      if (add && value) {
        // 보너스로 늘어난 구간 — 기존 값에서 100까지 채운 폭만큼 금색으로 덧칠한다.
        const grown = node("i", "", "item-bonus");
        grown.style.left = value + "%";
        grown.style.width = (Math.min(100, value + add) - value) + "%";
        bar.append(grown);
      }
      const number = node("b", value ? String(value) : "-", "profile-stat-value");
      number.setAttribute("aria-label", label + " " + (value ? value + "점" : "미정") + (add ? " · 명물 +" + add : ""));
      line.append(node("span", label, "profile-stat-label"), bar, number);
      if (extra) line.append(node("span", add ? "+" + add : "", "profile-stat-bonus"));
      list.append(line);
    }
    return list;
  }

  function hireFromProfile(person) {
    const business = getBusiness();
    if (!person || person.name === "서하" || isNamhwaScoutLocked(person.name) || DRAW_ONLY_MANAGERS.has(person.name) || isRivalOwner(business, person.name)) return;
    /* 스토리 퀘스트로만 합류하는 SSR(조조)은 프로필에서 현금으로 채용하지 않는다. */
    if (isStoryHelperOnlyCharacter(person.name)) return;
    if (business.employees.includes(person.name)) return;
    if (business.cash < recruitmentCost(person, "manager")) {
      message = "현금이 부족합니다.";
      render();
      renderProfile();
      return;
    }
    business.cash -= recruitmentCost(person, "manager");
    business.employees.push(person.name);
    message = person.name + " 채용 완료";
    if (person.name === "노식") ensureWonsuHireReward(business);
    onChange();
    render();
    renderProfile();
  }

  /* ---------------------------------------------------------
     스카우트 제의 — 다른 건물 소속 사장 한 명을 데려오는 조건 창.
     누르는 즉시 돈이 나가지 않게 소속·제의비를 먼저 보여 주고, [제의 보내기]로 한 번 더 확인한다.
     보내면 그 사람은 내 점장 후보(employees)가 되고, 그 건물은 같은 세력의 다음 장수가 맡는다.
     --------------------------------------------------------- */
  function openScoutOffer(person, trigger, kind = "manager") {
    if (!person || !person.name || isNamhwaScoutLocked(person.name)) return;
    const business = getBusiness();
    /* 이미 데려왔거나 경쟁 건물 소속이 아니면 제의 창을 열지 않는다. */
    if (kind === "staff" ? !rivalEmployeeSpot(business, person.name) : !rivalEntryOf(business, person.name)) return;
    if (business.employees.includes(person.name) || hiredStaffNames(business).has(person.name)) return;
    scoutKind = kind;
    scoutName = person.name;
    scoutReturnFocus = trigger || null;
    scoutNotice = "";
    renderScoutOffer();
    scoutModal.hidden = false;
    scoutSheet.scrollTop = 0;
    const send = scoutContent.querySelector("[data-scout-send]");
    if (send && !send.disabled) send.focus();
    else scoutClose.focus();
  }

  function closeScoutOffer() {
    if (scoutModal.hidden) return;
    const returnName = scoutName;
    scoutModal.hidden = true;
    scoutName = "";
    scoutKind = "manager";
    scoutNotice = "";
    const trigger = scoutReturnFocus;
    scoutReturnFocus = null;
    if (trigger && document.contains(trigger)) {
      trigger.focus();
      return;
    }
    if (!returnName) return;
    /* 제의가 성공하면 카드가 점장 목록으로 옮겨간다 — 같은 사람의 새 자리로 초점을 돌린다. */
    const again = body.querySelector('[data-scout="' + returnName + '"]')
      || body.querySelector('[data-hired-manager="' + returnName + '"]')
      || body.querySelector('[data-hire="' + returnName + '"]');
    if (again) again.focus();
  }

  function renderScoutOffer() {
    const isStaff = scoutKind === "staff";
    const person = isStaff ? scoutStaffCandidate(scoutName) : personOf(scoutName);
    if (!person || !person.name) { closeScoutOffer(); return; }
    const business = getBusiness();
    const spot = isStaff ? rivalEmployeeSpot(business, person.name) : rivalPostOf(business, person.name);
    if (!spot) { closeScoutOffer(); return; }
    const rival = spot.rival;
    const baseCost = isStaff ? namedRecruitmentCost(person.name) : recruitmentCost(person, "manager");
    const cost = isStaff ? Math.round(baseCost * ECONOMY.scoutMultiplier) : scoutFee(person);
    const affordable = business.cash >= cost;
    scoutContent.replaceChildren();

    const head = node("div", "", "scout-head");
    const photo = node("div", "", "scout-photo");
    photo.append(isStaff ? staffFace(person) : portrait(person));
    const who = node("div", "", "scout-who");
    who.append(node("b", person.name, "scout-name"));
    who.append(node("small", [rival.name + " " + spot.post, person.faction, isStaff ? person.job : roleText(person.role)]
      .filter(Boolean).join(" · "), "scout-meta"));
    head.append(photo, who);
    scoutContent.append(head);

    const terms = node("dl", "", "scout-terms");
    const term = (label, value) => terms.append(node("dt", label), node("dd", value));
    term("지금 소속", rival.name + " " + spot.post + " (" + (person.faction || rival.faction || "세력 미정") + " 세력)");
    term("채용비", formatWon(baseCost) + " × 1.5");
    term("제의비", formatWon(cost) + " · 보유 현금 " + formatWon(business.cash));
    term("영입하면", isStaff ? "내 일반 직원으로 대기합니다. 직원 관리에서 매장에 배치할 수 있습니다." : "내 점장 후보가 됩니다. 직원 관리에서 매장 점장으로 배치할 수 있습니다.");
    term("비는 자리", isStaff ? "아직 뽑지 않은 다른 캐릭터 한 명이 그 자리에 무작위로 들어갑니다." : spot.post === RIVAL_OWNER_POST
      ? "아직 채용하지 않은 장수 한 명이 새 건물주로 들어갑니다."
      : "아직 채용하지 않은 장수 한 명이 그 건물 점장으로 대신 들어갑니다.");
    scoutContent.append(terms);

    if (scoutNotice) {
      const notice = node("p", scoutNotice, "scout-error");
      notice.setAttribute("role", "status");
      scoutContent.append(notice);
    }

    const actions = node("div", "", "scout-actions");
    const cancel = button("제의 취소", () => closeScoutOffer());
    cancel.classList.add("scout-cancel");
    const send = button(affordable ? "제의 보내기 · " + formatWon(cost) : "현금이 부족합니다",
      () => confirmScoutOffer(), !affordable);
    send.classList.add("scout-send");
    send.setAttribute("data-scout-send", "");
    actions.append(cancel, send);
    scoutContent.append(actions);
  }

  function confirmScoutOffer() {
    const result = scoutKind === "staff" ? scoutStaffCard(scoutName) : scoutCharacterCard(scoutName);
    if (!result || !result.ok) {
      scoutNotice = result && result.reason === "cash" ? "현금이 부족합니다."
        : result && result.reason === "hired" ? "이미 내 직원으로 있습니다."
          : "지금은 스카우트할 수 없습니다.";
      renderScoutOffer();
      return;
    }
    /* scoutCharacterCard가 패널을 다시 그렸다 — 그 뒤에 창을 닫아 초점을 새 자리로 돌린다. */
    closeScoutOffer();
  }

  /* 사진 우하단의 작은 슬롯 — 미장착이면 조그만 +, 장착 중이면 그 명물의 썸네일.
     사진 틀(.profile-portrait) 바깥 래퍼에 얹어 둥근 테두리에 가려지지 않는다.
     누르면 아래로 명물 목록이 열리고, 다시 누르면 닫힌다. */
  function blockUnpromotedProfile(name) {
    const business = getBusiness();
    if (!namedStaffList(business).some(person => person?.name === name) || canWearFamous(business, name)) return false;
    famousSheetOpen = false;
    famousNotice = FAMOUS_PROMOTION_NOTICE;
    profileFocus = '[data-action="famous-slot"]';
    renderProfile();
    return true;
  }

  function famousSlot(person, equipped) {
    const slot = node("button", equipped ? "" : "+",
      "profile-item-slot" + (equipped ? " is-equipped g-" + famousGradeClass(equipped.grade) : ""));
    slot.type = "button";
    slot.setAttribute("data-action", "famous-slot");
    slot.setAttribute("aria-expanded", String(famousSheetOpen));
    if (equipped) {
      const image = document.createElement("img");
      image.src = famousItemImage(equipped);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      slot.append(image);
      slot.setAttribute("aria-label", equipped.name + " · " + equipped.grade + " · 눌러서 명물 바꾸기");
      slot.title = equipped.name + " · " + equipped.grade;
    } else {
      slot.setAttribute("aria-label", person.name + "에게 명물 아이템 장착");
      slot.title = "명물 아이템 장착";
    }
    slot.addEventListener("click", () => {
      if (blockUnpromotedProfile(person.name)) return;
      famousSheetOpen = !famousSheetOpen;
      famousNotice = "";
      profileFocus = famousSheetOpen ? ".famous-cell" : '[data-action="famous-slot"]';
      renderProfile();
    });
    return slot;
  }

  /* 프로필 아래 한 줄 — 지금 장착한 명물(아이콘 · 이름 · 등급 · 오르는 능력치). 눌러서 바꾼다. */
  function famousCard(person, equipped) {
    const card = node("button", "", "profile-famous" + (equipped ? " has-item" : ""));
    card.type = "button";
    card.setAttribute("data-action", "famous-card");
    const thumb = node("span", "", "famous-thumb" + (equipped ? " g-" + famousGradeClass(equipped.grade) : ""));
    if (equipped) {
      const image = document.createElement("img");
      image.src = famousItemImage(equipped);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      thumb.append(image);
    } else {
      thumb.textContent = "+";
    }

    const info = node("span", "", "famous-info");
    const title = node("span", "", "famous-title");
    if (equipped) {
      title.append(node("b", equipped.name));
      title.append(node("em", equipped.grade, "item-grade g-" + famousGradeClass(equipped.grade)));
      info.append(title);
      info.append(node("small", famousBonusText(equipped) + " · " + equipped.desc, "famous-sub"), bondLine(node, equipped, person.name));
    } else {
      title.append(node("b", "명물 미장착"));
      info.append(title);
      info.append(node("small", "사진 오른쪽 아래 + 를 눌러 명물을 골라 주세요.", "famous-sub"));
    }
    card.append(thumb, info, node("span", equipped ? "바꾸기" : "고르기", "famous-more"));
    card.setAttribute("aria-label", equipped
      ? "명물 " + equipped.name + " · " + equipped.grade + " · " + famousBonusText(equipped) + " · " + bondText(equipped, person.name) + " · 눌러서 바꾸기"
      : person.name + "에게 명물 아이템 장착 · 목록 열기");
    card.addEventListener("click", () => {
      if (blockUnpromotedProfile(person.name)) return;
      famousSheetOpen = true;
      famousNotice = "";
      profileFocus = ".famous-cell";
      renderProfile();
    });
    return card;
  }

  /* 명물 아이템 목록 — 프로필 팝업 안에서 아래로 펼쳐지는 시트(모달 위 모달을 만들지 않는다).
     등급 필터 · 장착 해제 · 66개 썸네일 격자. 장수 한 명에게 한 개만 장착된다. */
  function famousSheet(person, equipped) {
    const sheet = node("div", "", "famous-sheet");
    sheet.setAttribute("role", "group");
    sheet.setAttribute("aria-label", "명물 아이템 목록");

    const head = node("div", "", "famous-sheet-head");
    const title = node("span", "", "famous-sheet-title");
    title.append(node("b", "명물 아이템"));
    title.append(node("small", FAMOUS_ITEMS.length + "개 · " + person.name + "에게 장착할 하나를 고르세요"));
    const close = node("button", "닫기", "famous-sheet-close");
    close.type = "button";
    close.addEventListener("click", () => {
      famousSheetOpen = false;
      profileFocus = '[data-action="famous-slot"]';
      renderProfile();
    });
    head.append(title, close);
    sheet.append(head);

    const filters = node("div", "", "famous-filters");
    filters.setAttribute("role", "group");
    filters.setAttribute("aria-label", "명물 등급");
    /* 명물 장착 시트는 일반 명물 66종만 보여 준다 — 스토리 등급(증거)은 주인공 유품 칸에서 장착한다. */
    for (const grade of ["전체", ...FAMOUS_GRADES.filter(value => value !== "스토리")]) {
      const chip = node("button", grade, "famous-filter");
      chip.type = "button";
      chip.setAttribute("data-grade", grade);
      chip.setAttribute("aria-pressed", String(famousGrade === grade));
      chip.addEventListener("click", () => {
        famousGrade = grade;
        profileFocus = '.famous-filter[data-grade="' + grade + '"]';
        renderProfile();
      });
      filters.append(chip);
    }
    sheet.append(filters);

    if (equipped) {
      const off = node("button", "", "famous-unequip");
      off.type = "button";
      off.setAttribute("aria-label", equipped.name + " 장착 해제");
      off.append(node("b", "장착 해제"));
      off.append(node("small", equipped.name + " · " + equipped.grade));
      off.addEventListener("click", () => unequipFamous(person));
      sheet.append(off);
    }

    const grid = node("div", "", "famous-grid");
    const crafted = new Set(normalizeFamousItems(getBusiness()).craftedFamous);
    const list = FAMOUS_ITEMS.filter(item => famousGrade === "전체" || item.grade === famousGrade);
    for (const item of list) {
      const on = Boolean(equipped && equipped.owner === item.owner);
      const cell = node("button", "", "famous-cell" + (on ? " on" : ""));
      cell.type = "button";
      cell.setAttribute("data-item", item.owner);
      cell.setAttribute("aria-pressed", String(on));
      cell.setAttribute("aria-label", item.name + " · " + item.grade + " · " + famousBonusText(item) + " · " + bondText(item, on ? person.name : "") + (on ? " · 장착 중" : ""));
      cell.title = item.name + " · " + item.grade;
      const image = document.createElement("img");
      image.src = famousItemImage(item);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      cell.append(image, node("span", item.name, "famous-cell-name"),
        node("em", item.grade, "item-grade g-" + famousGradeClass(item.grade)));
      cell.append(node("small", famousBonusText(item), "fim-bonus"), bondLine(node, item, on ? person.name : ""));
      if (!crafted.has(item.owner)) {
        cell.disabled = true;
        image.style.filter = "grayscale(1)";
        cell.append(node("small", "명물 관리에서 제작"));
        cell.setAttribute("aria-label", item.name + " · 제작 필요");
      } else cell.addEventListener("click", () => equipFamous(person, item));
      grid.append(cell);
    }
    sheet.append(grid);
    sheet.append(node("p", list.length + "개 표시 · 지금 장착한 명물을 다시 누르면 그대로 둘 수 있습니다.", "famous-sheet-note"));
    return sheet;
  }

  /* 장착 — 장수 한 명에게 한 개만. 다른 아이템을 고르면 기존 것은 그대로 교체된다.
     FAMOUS_OWNER_ONLY(items.js)를 켜면 그 명물의 원래 주인에게만 붙는다. */
  function equipFamous(person, item) {
    if (blockUnpromotedProfile(person.name)) return;
    const business = getBusiness();
    normalizeFamousItems(business);
    if (!business.craftedFamous.includes(item.owner)) return;
    if (typeof FAMOUS_OWNER_ONLY !== "undefined" && FAMOUS_OWNER_ONLY && item.owner !== person.name) {
      famousNotice = item.name + " 은(는) " + item.owner + " 님의 명물입니다.";
      renderProfile();
      return;
    }
    const before = famousEquipped(business, person.name);
    if (before && before.owner === item.owner) {
      famousNotice = "이미 " + item.name + " 을(를) 장착하고 있습니다.";
      renderProfile();
      return;
    }
    if(!window.SGBEnergy.payAction(business,["myeongmul","staff","owner-profile"]))return;
    /* 명물은 하나뿐 — 건물주(내 프로필)나 다른 사람이 들고 있었으면 그 자리에서 넘겨받는다. */
    let takenFrom = "";
    for (const [who, whose] of Object.entries(business.famousItems)) {
      if (whose === item.owner && who !== person.name) {
        delete business.famousItems[who];
        if (!takenFrom) takenFrom = who;
      }
    }
    business.famousItems[person.name] = item.owner;
    famousSheetOpen = false;
    famousNotice = item.name + " 장착 · " + famousBonusText(item) + (takenFrom ? " · " + takenFrom + "에게서 옮겨 옴" : "");
    message = person.name + " — " + item.name + " 장착";
    profileFocus = '[data-action="famous-slot"]';
    onChange();
    render();
    renderProfile();
  }

  function unequipFamous(person) {
    const business = getBusiness();
    normalizeFamousItems(business);
    if(!business.famousItems[person.name] || !window.SGBEnergy.payAction(business,["myeongmul","staff","owner-profile"]))return;
    delete business.famousItems[person.name];
    famousSheetOpen = false;
    famousNotice = person.name + " 명물을 장착 해제했습니다.";
    message = person.name + " 명물 장착 해제";
    profileFocus = '[data-action="famous-slot"]';
    onChange();
    render();
    renderProfile();
  }

  function renderProfile() {
    const person = personOf(profileName);
    if (!person || !person.name) { closeProfile(); return; }
    const business = getBusiness();
    const equipped = famousEquipped(business, person.name);
    const lockedScout = isNamhwaScoutLocked(person.name);
    const rivalSpot = lockedScout
      ? {rival: {name: "남화 막걸리"}, post: NAMHWA_SCOUT_ROLES[person.name]}
      : rivalPostOf(business, person.name);
    const rival = rivalSpot ? rivalSpot.rival : null;
    const isRival = Boolean(rival);
    /* 진급 등급 색 — 프로필 테두리·이름 옆 등급 배지를 직원 목록과 같은 규칙으로 물들인다. */
    const grade = rankUpGradeOf(business, person.name);
    const gradeClass = rankUpClass(grade);
    const hiredNow = business.employees.includes(person.name) || hiredStaffNames(business).has(person.name);
    const rivalIsStaff = Boolean(rivalSpot && rivalSpot.post === RIVAL_WORKER_POST);
    const showRank = hiredNow || ownedSsrCharacter(business, person.name)
      || Boolean(business.rankGrades && business.rankGrades[person.name]) || Boolean(rankUpSpecial(person.name));
    profileContent.replaceChildren();

    const grid = node("div", "", "profile-body");
    const left = node("div", "", "profile-left");
    const photo = node("div", "", "profile-photo rank-photo " + gradeClass);
    photo.setAttribute("data-rank", String(grade));
    photo.append(fullPortrait(person), famousSlot(person, equipped));
      if (person.rarity === "SSR") photo.classList.add("ssr-gold");
    left.append(photo);
    appendTrailerPhotoButton(left, person);
    if (showRank) {
      const nameRow = node("div", "", "profile-name-row");
      nameRow.append(node("b", person.name, "profile-name"),
        node("span", rankUpLabel(grade), "profile-rank-chip " + gradeClass));
      left.append(nameRow);
    } else {
      left.append(node("b", person.name, "profile-name"));
    }
    left.append(node("small", [person.name === "남화노선" ? "" : person.rarity, person.faction, roleText(person.role), rival ? rival.name + " " + rivalSpot.post : ""]
      .filter(Boolean).join(" · "), "profile-meta"));

    /* 다른 건물 소속이면 [채용하기] 대신 [스카우트 제의 · 채용비 × 1.5] — 조건 창을 한 번 거친다.
       상점에서 산 SSR은 [합류하기] — 누를 때에만 직원 명단에 들어간다. */
    const hired = hiredNow;
    const cost = isRival ? (rivalIsStaff ? Math.round(namedRecruitmentCost(person.name) * ECONOMY.scoutMultiplier) : scoutFee(person))
      : recruitmentCost(person, "manager");
    const affordable = business.cash >= cost;
    const drawOnly = DRAW_ONLY_MANAGERS.has(person.name);
    /* 조조처럼 스토리 퀘스트로만 합류하는 SSR — SSR 카드에서 프로필을 열어도 [채용]을 잠그고 '퀘스트로 합류'로 적는다. */
    const partStoryOnly = person.name === "서하";
    const questOnly = isStoryHelperOnlyCharacter(person.name);
    const canJoin = drawOnly && ownedSsrCharacter(business, person.name) && !hired;
    const label = partStoryOnly ? "첫 알바 · 스토리로 합류"
      : hired ? (questOnly ? "합류 완료" : "채용 완료")
      : lockedScout ? "스카우트 제의 · 잠김"
        : questOnly ? "퀘스트로 합류"
        : canJoin ? "합류하기" : drawOnly ? "뽑기로만 가능"
          : isRival ? (affordable ? "스카우트 제의 · " + formatWon(cost) : "현금 부족")
            : affordable ? "채용하기" : "현금 부족";
    const hire = button(label, () => (canJoin ? joinOwnedSsr(person.name)
      : isRival ? openScoutOffer(person, hire, rivalIsStaff ? "staff" : "manager") : hireFromProfile(person)),
      hired || partStoryOnly || lockedScout || (canJoin ? false : (drawOnly || questOnly || !affordable)));
    hire.classList.add("profile-hire");
    if (isRival) hire.classList.add("is-scout");
    hire.setAttribute(isRival ? "data-scout" : "data-hire", person.name);
    if (canJoin) hire.setAttribute("data-ssr-join", person.name);
    const monthly = hired ? salaryOf(business, person.name) : managerPay(person);
    const payLine = node("small", "연봉 " + (monthly * 12 / 10000).toLocaleString("ko-KR") + "만 · 월급 " + monthly / 10000 + "만", "manager-pay");
    payLine.title = "연봉 " + formatWon(monthly * 12) + " · 월급 " + formatWon(monthly);
    if (!drawOnly && !questOnly && !partStoryOnly && !hired && !isRival && affordable) hire.textContent = "채용 " + cost / 10000 + "만 원";
    if (!partStoryOnly) left.append(payLine);
    left.append(hire);

    const right = node("div", "", "profile-right");
    right.append(node("p", person.bio || "프로필 준비 중입니다.", "profile-bio"));
    right.append(statBars(person, equipped ? withFamousStats({}, equipped, person.name) : null));
    if (equipped) {
      right.append(node("p", "명물 보정 포함 · " + famousBonusText(equipped), "profile-bonus-note"));
    }

    if (person.pitch) {
      const pitch = node("div", "", "profile-pitch");
      pitch.append(node("b", "자기소개"), node("p", "“" + person.pitch + "”"));
      right.append(pitch);
    }
    grid.append(left, right);
    profileContent.append(grid);
    profileContent.append(famousCard(person, equipped));
    if (famousNotice) {
      const notice = node("p", famousNotice, "famous-notice");
      notice.setAttribute("role", "status");
      profileContent.append(notice);
    }
    if (famousSheetOpen) profileContent.append(famousSheet(person, equipped));

    // 다시 그린 뒤 키보드 초점을 잃지 않게 — 요청한 요소가 있으면 거기로, 없으면 닫기 버튼으로.
    const target = profileFocus ? profileContent.querySelector(profileFocus) : null;
    profileFocus = "";
    if (!profileModal.hidden) (target || profileClose).focus();
  }

  function openProfile(name, trigger) {
    const person = personOf(name);
    if (!person || !person.name) return;
    profileName = person.name;
    profileReturnFocus = trigger || null;
    profileFocus = "";
    famousSheetOpen = false;
    famousGrade = "전체";
    famousNotice = "";
    renderProfile();
    profileModal.hidden = false;
    profileSheet.scrollTop = 0;
    profileClose.focus();
  }

  function renderCatalog() {
    if (characterName) {
      const person = CHARACTERS.find(entry => entry.name === characterName);
      body.append(button("← 도감 목록", () => { characterName = ""; render(); }));
      const detail = node("div", "", "catalog-detail");
      const grid = node("div", "", "profile-body");
      const left = node("div", "", "profile-left");
      left.append(fullPortrait(person, {noAccessory: true}));
      appendTrailerPhotoButton(left, person);
      const right = node("div", "", "profile-right");
      right.append(node("h3", person.name + " · " + person.faction, "profile-detail-title"));
      right.append(node("small", roleText(person.role) || "직업 미정", "profile-meta"));
      /* 경쟁 건물에서 일하는 사람은 도감에서도 그 건물과 자리(건물주·점장)를 알려 준다. */
      const spot = rivalPostOf(getBusiness(), person.name);
      if (spot) {
        right.append(node("p", (spot.post === RIVAL_OWNER_POST ? "경쟁 상대 건물주 · "
          : spot.post === RIVAL_STAFF_POST ? "경쟁 건물 점장 · " : "경쟁 건물 직원 · ")
          + spot.rival.name, "profile-meta"));
      }
      right.append(node("p", person.bio || "프로필 준비 중입니다.", "profile-bio"));
      right.append(statBars(person));
      grid.append(left, right);
      detail.append(grid);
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
      /* 가이드 전용은 영입했을 때만, 스토리 캐릭터는 해금된 뒤에만 도감에 선다.
         흑화 남화노선은 같은 인물의 연출용 그림이라 도감에는 넣지 않는다. */
      if (isStoryFigureOnlyCharacter(person.name)) continue;
      if (isRecruitBlocked(person.name) && !getBusiness().employees.includes(person.name)) continue;
      const card = node("button", "", "catalog-card");
      if (person.rarity === "SSR") card.classList.add("ssr-gold");
      card.type = "button";
      card.append(portrait(person), node("b", person.name), node("small", person.faction));
      card.addEventListener("click", () => { characterName = person.name; render(); });
      grid.append(card);
    }
    body.append(grid);
  }

  let plazaTick;
  let plazaSelectedType = "";
  function watchPlaza(end, tick, onEnd) {
    clearInterval(plazaTick);
    const refresh = () => {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left <= 0) {
        clearInterval(plazaTick);
        message = "";
        if (typeof onEnd === "function") onEnd();
        else render();
        return;
      }
      tick(left);
    };
    plazaTick = setInterval(refresh, 1000);
  }
  /* 광장 행사 창 (2026-12-22 현민 님 #54607) — 3종 선택 카드 · 진행 중 남은 시간 바 ·
     종료하면 completePlazaEvent가 결과 팝업(eventResultDialog)을 띄운다. */
  function renderEvent(business) {
    const active = plazaBoothActive(business);
    const activeType = plazaEventTypeOf(business);
    if (!plazaSelectedType || !PLAZA_EVENT_TYPES.some(type => type.id === plazaSelectedType)) {
      plazaSelectedType = PLAZA_EVENT_TYPES[0].id;
    }
    if (active) plazaSelectedType = activeType.id;
    const durationMs = Number(activeType.durationMs) || PLAZA_DURATION_MS;
    const wrap = node("div", "", "evp" + (active ? " is-running" : ""));

    /* 1) 머리 — 지금 우리 건물·매장 분위기와 행사 안내 */
    const hero = node("div", "", "evp-hero");
    const heroCopy = node("div", "", "evp-hero-copy");
    const kicker = node("span", "", "evp-kicker");
    kicker.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19h18M5 19 12 5l7 14M9.4 19v-4.4h5.2V19"/></svg><span>광장 행사 부스</span>';
    heroCopy.append(kicker);
    heroCopy.append(node("h3", active ? activeType.name : "오늘의 행사, 골라서 열어 보세요", "evp-title"));
    const openShops = (Array.isArray(business?.floors) ? business.floors : [])
      .filter(floor => storeIsOpen(floor)).map(floor => floor.shop);
    const mood = openShops.length
      ? (getBuildingName() || "내 건물") + " 앞 광장 · " + openShops.slice(0, 3).join("·")
        + (openShops.length > 3 ? " 외 " + (openShops.length - 3) + "곳" : "") + " 영업 중"
      : (getBuildingName() || "내 건물") + " 앞 광장 · 아직 영업 중인 매장이 없습니다";
    heroCopy.append(node("p", mood, "evp-mood"));
    const badge = node("div", "", "evp-hero-badge");
    if (active) {
      badge.append(node("small", "진행 중"));
      const leftWrap = node("span", "", "evp-left");
      const leftStrong = node("strong", String(Math.max(0, Math.ceil((business.eventEndsAt - Date.now()) / 1000))));
      leftStrong.setAttribute("data-event-left", "");
      leftWrap.append(leftStrong, node("i", "초"));
      badge.append(leftWrap);
    } else {
      badge.append(node("small", "이용"));
      badge.append(node("b", "무료 · 60초"));
    }
    hero.append(heroCopy, badge);
    wrap.append(hero);

    /* 2) 진행 중 — 어떤 행사인지 · 남은 시간 바 */
    if (active) {
      const live = node("section", "", "evp-live");
      live.setAttribute("aria-live", "polite");
      const top = node("div", "", "evp-live-top");
      top.append(node("span", "● 진행 중", "evp-live-pill"));
      top.append(node("strong", activeType.name, "evp-live-name"));
      const time = node("span", "", "evp-live-time");
      const timeB = node("b", String(Math.max(0, Math.ceil((business.eventEndsAt - Date.now()) / 1000))), "evp-live-sec");
      timeB.setAttribute("data-event-left", "");
      time.append(timeB, node("i", "초 남음"));
      top.append(time);
      live.append(top);
      const bar = node("div", "", "evp-progress");
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-label", "행사 남은 시간");
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      const startedAt = Number(business.eventStartedAt) || business.eventEndsAt - durationMs;
      const totalMs = Math.max(1, business.eventEndsAt - startedAt);
      const leftPct = Math.max(0, Math.min(100, ((business.eventEndsAt - Date.now()) / totalMs) * 100));
      bar.setAttribute("aria-valuenow", String(Math.round(leftPct)));
      const fill = node("i", "", "evp-progress-fill");
      fill.setAttribute("data-event-progress", "");
      fill.style.width = leftPct.toFixed(1) + "%";
      bar.append(fill);
      live.append(bar);
      live.append(node("p", "행사가 끝나면 종료 팝업에서 랜덤 매출 결과를 정산합니다. 예상 변동 "
        + plazaEventRangeText(activeType) + ".", "evp-live-note"));
      wrap.append(live);
      const updateTimer = left => {
        const sec = Math.max(0, left);
        wrap.querySelectorAll("[data-event-left]").forEach(el => { el.textContent = String(sec); });
        const fillEl = wrap.querySelector("[data-event-progress]");
        if (fillEl) {
          const pct = Math.max(0, Math.min(100, ((business.eventEndsAt - Date.now()) / totalMs) * 100));
          fillEl.style.width = pct.toFixed(1) + "%";
          const progressEl = fillEl.parentElement;
          if (progressEl) progressEl.setAttribute("aria-valuenow", String(Math.round(pct)));
        }
      };
      watchPlaza(business.eventEndsAt, updateTimer, () => {
        if (typeof plazaEventHooks.refresh === "function") plazaEventHooks.refresh();
        else render();
      });
    }

    /* 3) 3종 행사 선택 카드 */
    const cards = node("div", "", "evp-cards");
    cards.setAttribute("role", "radiogroup");
    cards.setAttribute("aria-label", "행사 종류");
    for (const type of PLAZA_EVENT_TYPES) {
      const selected = type.id === plazaSelectedType;
      const isActive = active && type.id === activeType.id;
      const card = node("button", "", "evp-card evp-card--" + type.id
        + (selected ? " is-selected" : "") + (isActive ? " is-active" : "")
        + (active && !isActive ? " is-locked" : ""));
      card.type = "button";
      card.setAttribute("data-event-card", type.id);
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", String(selected));
      card.setAttribute("aria-label", type.name + " · " + type.tag + " · " + plazaEventRangeText(type) + " · 무료 60초");
      if (active && !isActive) card.disabled = true;
      const icon = node("span", "", "evp-card-icon");
      icon.innerHTML = PLAZA_EVENT_ICONS[type.id] || "";
      const main = node("span", "", "evp-card-main");
      const topRow = node("span", "", "evp-card-top");
      topRow.append(node("span", type.tag, "evp-card-tag"));
      topRow.append(node("span", plazaEventRangeText(type), "evp-card-range"));
      if (isActive) topRow.append(node("span", "● 진행 중", "evp-card-now"));
      main.append(topRow);
      main.append(node("strong", type.name, "evp-card-name"));
      main.append(node("small", type.desc, "evp-card-desc"));
      main.append(node("span", (type.cost ? formatWon(type.cost) : "무료") + " · "
        + Math.round((Number(type.durationMs) || PLAZA_DURATION_MS) / 1000) + "초 · " + type.metric, "evp-card-meta"));
      const check = node("span", "", "evp-card-check");
      check.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5 10 17l8.5-9.5"/></svg>';
      card.append(icon, main, check);
      card.addEventListener("click", () => {
        if (active || plazaSelectedType === type.id) return;
        plazaSelectedType = type.id;
        message = "";
        render();
      });
      cards.append(card);
    }
    wrap.append(cards);

    /* 4) 시작 / 종료 버튼 */
    const foot = node("div", "", "evp-foot");
    if (active) {
      /* 2026-12-25 현민 님 — 하단 큰 [행사 종료] 는 실수로 누를 수 있어(현민 님 "행사 종료 버튼이 아래 크게 있으니까
         실수로 누를거 같아") 헤더 오른쪽의 작은 [행사 종료] 버튼으로 옮겼다. 하단에는 행사를 유지한 채
         패널만 닫는 [닫기] 버튼을 둔다. */
      eventHeadEnd.hidden = false;
      const closeFoot = button("닫기", () => { if (dialog.open) dialog.close(); });
      closeFoot.classList.add("evp-cta", "evp-cta-close");
      closeFoot.setAttribute("data-event-close", "");
      foot.append(closeFoot);
      foot.append(node("p", "행사는 그대로 진행돼요. 남은 시간이 지나면 자동으로 종료되고 결과 팝업이 뜹니다.", "evp-note"));
    } else {
      const chosen = plazaEventById(plazaSelectedType);
      const startBtn = button(chosen.name + " 시작", () => {
        const type = startPlazaEvent(business, chosen.id);
        if (!type) { update("이미 진행 중인 행사가 있습니다."); return; }
        /* 2026-12-22 — 3장 s3-5 '앞마당 행사' — 행사를 연 횟수를 이번 장 카운터(story.chapterEvents)에 남긴다. */
        if (window.SGBQuestStory && typeof window.SGBQuestStory.note === "function") {
          try { window.SGBQuestStory.note("event", business); } catch (error) { /* 기록 실패는 무시 */ }
        }
        update(type.name + " 시작 · " + Math.round((Number(type.durationMs) || PLAZA_DURATION_MS) / 1000)
          + "초 뒤 종료 팝업이 뜹니다.");
      });
      startBtn.classList.add("evp-cta", "evp-cta-start");
      startBtn.setAttribute("data-event-start", chosen.id);
      foot.append(startBtn);
      const expected = plazaEventBaseSales(business, chosen.durationMs);
      foot.append(node("p", "무료 · 60초 진행 · 지금 매장 기준 60초 예상 매출 "
        + formatWon(expected) + "의 " + plazaEventRangeText(chosen) + "가 랜덤 정산됩니다.", "evp-note"));
    }
    wrap.append(foot);
    body.append(wrap);
  }

  /* ---------------------------------------------------------
     식자재 구입 — 하단 맨 오른쪽 버튼 (현민 님 2026-12-04)
     business.pantry = {veg, meat, dairy, drink} 개수
     재고가 쌓이면 5초 정산 매출이 조금 더 붙는다(최대 +6%).
     → 실제 계산은 storeSalesAmount의 pantryMultiplier 한 곳에서만 한다.
     품목 표(INGREDIENTS)는 2026-12-15부터 파일 맨 위로 옮겼다 — 승급 재료 계산도
     같은 표를 읽어야 해서다(값·key 는 그대로, 이름만 바깥 블록으로 이동).
     --------------------------------------------------------- */

  /* 식자재 구입 — 2026-12-05 현민 님
     "식자재 구입 버튼을 누르면 시장이 나오게 해서, 시장 안에서 내 캐릭터가
      물건을 구입할 수 있게."
     목록 대신 market.js의 시장 화면을 연다. 품목·가격은 아래 INGREDIENTS가
     그대로 기준이고, 상점은 key로 이 품목을 가리킨다. 구매는 buyIngredient
     한 곳에서 현금을 깎고 pantry에 쌓는다(기존 계산과 같다). */
  function renderIngredient(business) {
    if (window.SGBMarket) {
      const holder = node("div", "", "mkt-holder");
      body.append(holder);
      window.SGBMarket.mount(holder, {
        business: business,
        items: INGREDIENTS,
        formatWon: formatWon,
        shortWon: shortWon,
        getPlayer: options.getPlayer || null,
        charSVG: options.charSVG || null,
        marketName: (getBuildingName() || "동네").replace(/빌딩|빌라|타워|건물|아파트/g, "") + "시장",
        pantryOf: () => pantryOf(business),
        units: () => pantryUnits(business),
        bonus: () => Math.round(Math.min(PANTRY_BONUS_MAX, pantryUnits(business) * 0.001) * 1000) / 10,
        buy: buyIngredient,
        /* 2026-12-25 현민 님 — 시장 흥정 성공처럼 산 것 없이 바뀌는 기록(오늘의 재고·흥정)도 바로 저장한다 */
        save: () => { try { onChange(); } catch (error) { /* 다음 저장에서 */ } },
        isOpen: () => dialog.open && panel === "ingredient",
      });
      return;
    }
    /* market.js를 못 읽은 경우의 예전 목록 — 화면이 비지 않게 남겨 둔다. */
    const pantry = pantryOf(business);
    const units = pantryUnits(business);
    const bonus = Math.round(Math.min(PANTRY_BONUS_MAX, units * 0.001) * 1000) / 10;
    const top = node("div", "", "ing-summary");
    const topText = node("div");
    topText.append(node("b", "총 재고 " + units + "개"));
    topText.append(node("small", "지금 매출 보너스 +" + bonus.toFixed(1) + "% · 최대 +"
      + Math.round(PANTRY_BONUS_MAX * 100) + "%까지 붙습니다"));
    top.append(topText);
    body.append(top);
    for (const item of INGREDIENTS) {
      const count = Number(pantry[item.key]) || 0;
      const actions = node("div", "", "ing-buy");
      actions.append(button("10개", () => buyPack(item, 10)));
      actions.append(button("50개", () => buyPack(item, 50)));
      row(item.name, "1개 " + formatWon(item.unit) + " · 재고 " + count + "개 · " + item.note, actions);
    }
    body.append(node("p", "보유 현금 " + formatWon(business.cash), "panel-status"));
  }

  /* 시장에서 사기 — 현금을 깎고 pantry에 쌓는다. 패널을 통째로 다시 그리지 않아
     캐릭터가 서 있던 자리와 열린 장부가 그대로 남는다. 저장·메인 HUD 갱신은 onChange. */
  function buyIngredient(item, pack) {
    const business = getBusiness();
    const cost = item.unit * pack;
    if (business.cash < cost) return {ok: false, reason: "cash"};
    business.cash -= cost;
    const pantry = pantryOf(business);
    pantry[item.key] = (Number(pantry[item.key]) || 0) + pack;
    /* 2026-12-20 로직 2단계 — s5-1 '장보러 간 날' 기록 훅: 시장 구매 성공 시 marketBuys +1. */
    if (window.SGBQuestStory && typeof window.SGBQuestStory.note === "function") {
      try { window.SGBQuestStory.note("buy", business); } catch (error) { /* 기록 실패는 무시 */ }
    }
    onChange();
    return {ok: true, cost: cost, stock: pantry[item.key], units: pantryUnits(business)};
  }

  /* 예전 목록용 구매 — 같은 buyIngredient를 쓴다. */
  function buyPack(item, pack) {
    const result = buyIngredient(item, pack);
    update(result.ok
      ? item.name + " " + pack + "개를 사 왔습니다 — " + formatWon(result.cost) + " 차감."
      : "현금이 부족합니다.");
  }

  /* ---------------------------------------------------------
     인플루언서 — 섭외 · 활동 중 · 인터뷰
     --------------------------------------------------------- */
  /* 이름 하나로 장수·인플루언서·연예인을 모두 찾는다. 섭외 후보와 계약 중인 인물이
     장수 목록(CHARACTERS)에 없어도 초상과 부제가 제대로 나오게 하는 통로다. */
  function personOf(name) {
    const general = CHARACTERS.find(entry => entry.name === name);
    if (general) return general;
    const talent = influencerRoster().find(entry => entry.name === name);
    if (talent) return talent;
    return {name, faction: "", role: ""};
  }

  function avatar(name) {
    const person = personOf(name);
    const element = portrait(person);
    element.classList.add("influencer-avatar");
    return element;
  }

  /* 인플루언서 부제 — 인플루언서 · 유명 유튜버 · 발명 실험 채널 처럼 세토막으로 보여 준다.
     예전 저장본의 장수 계약은 기존처럼 세력 · 직업으로 넘긴다. */
  function influencerSubtitle(person) {
    const group = person.eventGroup || "";
    const parts = group
      ? [group, person.subCategory, person.job]
      : [person.faction, roleText(person.role)];
    return parts.filter(Boolean).join(" · ") || "직업 미정";
  }

  /* ── 큰 초상 프로필 ── 2026-12-26 현민 님 요청.
     "프로필 사진 눌렀을 때 그 큰 화면" + "프로필 오른쪽에 순위가 몇인지, 시청자 몇인지, 월 광고료가 얼만지"
     + "그 밑에 그래프로 시청자 수 등락폭도". 섭외 목록 썸네일과 계약 발표 방송 초상에서 같은 창을 연다. */
  function ensureInfluencerPortraitStyles() {
    if (document.getElementById("sgb-influencer-portrait-styles")) return;
    const style = document.createElement("style");
    style.id = "sgb-influencer-portrait-styles";
    style.textContent = [
      ".ifp-dialog { position: fixed; inset: 0; margin: auto; width: min(96vw, 560px); max-width: 96vw; max-height: 92dvh; box-sizing: border-box; padding: 12px; border: 1px solid #c99a4e; border-radius: 18px; background: #1c1712; color: #f6ead0; box-shadow: 0 0 0 100vmax #000c; overflow: auto; overscroll-behavior: contain; }",
      ".ifp-dialog::backdrop { background: transparent; }",
      ".ifp-top { display: grid; grid-template-columns: minmax(0, 1.14fr) minmax(0, 1fr); gap: 10px; align-items: start; }",
      ".ifp-photo { aspect-ratio: 3 / 4; width: 100%; border-radius: 12px; overflow: hidden; border: 1px solid #6e5836; background: radial-gradient(ellipse at 50% 40%, #4a3a30, #17130f 75%); }",
      ".ifp-photo img, .ifp-photo .general-avatar { display: grid; place-items: center; width: 100%; height: 100%; object-fit: contain; object-position: center 30%; font-size: 56px; color: #f6ead0; }",
      ".ifp-info { min-width: 0; display: flex; flex-direction: column; gap: 6px; }",
      ".ifp-name { font-size: clamp(19px, 5.6vw, 24px); line-height: 1.15; font-weight: 900; color: #fff6e3; word-break: keep-all; }",
      ".ifp-sub { font-size: 12px; line-height: 1.35; color: #e3c893; word-break: keep-all; }",
      ".ifp-facts { display: grid; gap: 5px; margin: 2px 0 0; }",
      ".ifp-fact { display: grid; gap: 1px; padding: 5px 8px; border-radius: 9px; background: #2b241d; border: 1px solid #4a3c2b; }",
      ".ifp-fact dt { margin: 0; font-size: 10.5px; font-weight: 800; letter-spacing: .02em; color: #d7b070; }",
      ".ifp-fact dd { margin: 0; font-size: 14px; font-weight: 800; line-height: 1.25; color: #fff6e3; font-variant-numeric: tabular-nums; word-break: keep-all; }",
      ".ifp-trend { margin-top: 10px; padding: 9px 10px 6px; border-radius: 12px; background: #25201a; border: 1px solid #45392a; }",
      ".ifp-trend-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }",
      ".ifp-trend-title { font-size: 12px; font-weight: 800; color: #e8cf9a; }",
      ".ifp-trend-delta { flex: none; font-size: 13px; font-weight: 900; font-variant-numeric: tabular-nums; white-space: nowrap; }",
      ".ifp-trend-delta.is-up { color: #ff8173; }",
      ".ifp-trend-delta.is-down { color: #7dbdff; }",
      ".ifp-trend-delta.is-flat { color: #d7c9ae; }",
      ".ifp-chart { display: block; width: 100%; height: auto; margin-top: 4px; overflow: visible; }",
      ".ifp-chart text { font-size: 11px; font-weight: 700; fill: #d9cbb2; }",
      ".ifp-chart text.ifp-peak { fill: #ffe7ae; }",
      ".ifp-note { margin: 4px 0 0; font-size: 12px; line-height: 1.4; color: #d9cbb2; }",
      ".ifp-bio { margin: 8px 2px 0; font-size: 12px; line-height: 1.5; color: #cfc1a8; word-break: keep-all; }",
      ".ifp-close { display: block; width: 100%; max-width: 280px; min-height: 42px; margin: 10px auto 0; border: 0; border-radius: 999px; background: #f5f4f2; color: #17171a; font-size: 15px; font-weight: 900; cursor: pointer; box-shadow: 0 3px 0 #b5afb7; }",
      ".ifp-close:focus-visible { outline: 3px solid #ffce71; outline-offset: 3px; }",
    ].join("\n");
    document.head.append(style);
  }

  function svgNode(tag, attrs, text) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs || {})) element.setAttribute(key, value);
    if (text != null) element.textContent = text;
    return element;
  }

  function viewerDeltaText(diff) {
    if (diff > 0) return "▲ +" + new Intl.NumberFormat("ko-KR").format(diff);
    if (diff < 0) return "▼ -" + new Intl.NumberFormat("ko-KR").format(Math.abs(diff));
    return "변동 없음";
  }

  /* 시청자 수 등락 그래프 — viewerHistoryOf()가 돌려준 기록을 그대로 그린다.
     기록이 하루(한 점)뿐이면 선을 지어내지 않고 점 하나와 "기록 쌓는 중" 안내만 보여 준다. */
  function viewerTrendGraph(rows) {
    const wrap = node("div", "", "ifp-trend-body");
    const latest = rows[rows.length - 1];
    if (rows.length < 2) {
      const todayText = latest ? formatViewerCount(latest.viewers) : "0명";
      const single = svgNode("svg", {viewBox: "0 0 320 64", class: "ifp-chart", role: "img",
        "aria-label": "시청자 수 기록 쌓는 중 · 오늘 " + todayText});
      single.append(
        svgNode("line", {x1: 16, y1: 30, x2: 304, y2: 30, stroke: "#5a4a34", "stroke-width": 1.5, "stroke-dasharray": "4 5"}),
        svgNode("circle", {cx: 160, cy: 30, r: 6, fill: "#ffd98a", stroke: "#1c1712", "stroke-width": 2}),
      );
      wrap.append(single, node("p", "기록 쌓는 중 · 오늘 " + todayText, "ifp-note"));
      return wrap;
    }
    const W = 320, H = 112, padL = 18, padR = 18, padT = 26, padB = 26;
    const values = rows.map(row => row.viewers);
    const first = values[0], last = values[values.length - 1];
    const rawMin = Math.min(...values), rawMax = Math.max(...values);
    const span = rawMax - rawMin;
    const pad = span > 0 ? span * 0.18 : Math.max(100, rawMax * 0.05);
    const lo = rawMin - pad, hi = rawMax + pad;
    const x = index => padL + (W - padL - padR) * (index / (rows.length - 1));
    const y = value => padT + (H - padT - padB) * (1 - (value - lo) / (hi - lo));
    const up = last > first, down = last < first;
    const color = up ? "#ff8173" : down ? "#7dbdff" : "#e8cf9a";
    const svg = svgNode("svg", {viewBox: "0 0 " + W + " " + H, class: "ifp-chart", role: "img",
      "aria-label": "최근 " + rows.length + "일 시청자 수 " + viewerShort(first) + "에서 " + viewerShort(last) + "로 " + (up ? "상승" : down ? "하락" : "변동 없음")});
    svg.append(
      svgNode("line", {x1: padL, y1: H - padB, x2: W - padR, y2: H - padB, stroke: "#4a3d2c", "stroke-width": 1}),
      svgNode("line", {x1: padL, y1: padT, x2: W - padR, y2: padT, stroke: "#3d3325", "stroke-width": 1, "stroke-dasharray": "3 5"}),
    );
    const points = rows.map((row, index) => x(index).toFixed(1) + "," + y(row.viewers).toFixed(1));
    svg.append(svgNode("polygon", {points: x(0).toFixed(1) + "," + (H - padB) + " " + points.join(" ") + " " + x(rows.length - 1).toFixed(1) + "," + (H - padB), fill: color, "fill-opacity": "0.14"}));
    svg.append(svgNode("polyline", {points: points.join(" "), fill: "none", stroke: color, "stroke-width": 2.4, "stroke-linejoin": "round", "stroke-linecap": "round"}));
    rows.forEach((row, index) => svg.append(svgNode("circle", {cx: x(index).toFixed(1), cy: y(row.viewers).toFixed(1), r: 3.2, fill: "#1c1712", stroke: color, "stroke-width": 2})));
    svg.append(svgNode("text", {x: padL, y: H - 7, "text-anchor": "start"}, "시작 " + viewerShort(first)));
    svg.append(svgNode("text", {x: W - padR, y: H - 7, "text-anchor": "end"}, "오늘 " + viewerShort(last)));
    const maxIndex = values.indexOf(rawMax);
    const maxX = Math.min(W - 46, Math.max(46, x(maxIndex)));
    const maxY = Math.max(13, y(rawMax) - 8);
    svg.append(svgNode("text", {x: maxX.toFixed(1), y: maxY.toFixed(1), "text-anchor": "middle", class: "ifp-peak"}, "최고 " + viewerShort(rawMax)));
    wrap.append(svg);
    return wrap;
  }

  /* 큰 초상 프로필 창 — 초상(3:4) 왼쪽, 오른쪽에 이름·부제·오늘 순위·시청자 수·월 광고료,
     그 아래에 시청자 수 등락 그래프. opts.fee 를 주면 그 값을 월 광고료로 쓴다(계약 발표 방송의 계약 금액). */
  function openInfluencerPortrait(candidate, opts) {
    if (!candidate || !candidate.name) return;
    const options = opts || {};
    const trigger = options.trigger || null;
    ensureInfluencerPortraitStyles();
    if (document.querySelector(".ifp-dialog[open]")) return;
    const person = personOf(candidate.name);
    const name = person.name || candidate.name;
    const model = activeInfluencer(getBusiness());
    const fee = Number.isFinite(options.fee) ? options.fee
      : model && model.name === name ? model.cost
        : Number.isFinite(candidate.cost) ? candidate.cost : NaN;
    const sheet = document.createElement("dialog");
    sheet.className = "ifp-dialog";
    sheet.setAttribute("aria-label", name + " 큰 초상 프로필");
    const top = node("div", "", "ifp-top");
    const photo = node("div", "", "ifp-photo");
    const image = portrait(person);
    if (image.tagName === "IMG") { image.alt = name + " 큰 초상"; image.loading = "eager"; }
    photo.append(image);
    const info = node("div", "", "ifp-info");
    info.append(node("strong", name, "ifp-name"), node("small", influencerSubtitle(person), "ifp-sub"));
    const facts = node("dl", "", "ifp-facts");
    const addFact = (label, value) => {
      if (!value) return;
      const fact = node("div", "", "ifp-fact");
      fact.append(node("dt", label), node("dd", value));
      facts.append(fact);
    };
    if (Number.isFinite(candidate.rank)) addFact("오늘 인기 순위", "오늘 인기 " + candidate.rank + "위");
    if (Number.isFinite(candidate.viewers)) addFact("시청자 수", formatViewers(candidate.viewers));
    if (Number.isFinite(fee)) addFact("월 광고료", "월 광고료 " + formatWon(fee));
    info.append(facts);
    top.append(photo, info);

    const rows = viewerHistoryOf(name);
    const trend = node("section", "", "ifp-trend");
    const head = node("div", "", "ifp-trend-head");
    head.append(node("span", rows.length >= 2 ? "시청자 수 등락 · 최근 " + rows.length + "일" : "시청자 수 등락", "ifp-trend-title"));
    if (rows.length >= 2) {
      const diff = rows[rows.length - 1].viewers - rows[0].viewers;
      const delta = node("span", viewerDeltaText(diff), "ifp-trend-delta " + (diff > 0 ? "is-up" : diff < 0 ? "is-down" : "is-flat"));
      delta.setAttribute("aria-label", "시청자 수 " + new Intl.NumberFormat("ko-KR").format(Math.abs(diff)) + "명 " + (diff > 0 ? "상승" : diff < 0 ? "하락" : "변동 없음"));
      head.append(delta);
    } else {
      head.append(node("span", "기록 1일차", "ifp-trend-delta is-flat"));
    }
    trend.append(head, viewerTrendGraph(rows));

    const close = node("button", "닫기", "ifp-close");
    close.type = "button";
    close.addEventListener("click", () => sheet.close());
    sheet.addEventListener("click", event => {
      event.stopPropagation();
      if (event.target === sheet) sheet.close();
    });
    sheet.addEventListener("close", () => {
      sheet.remove();
      if (trigger && trigger.isConnected) trigger.focus({preventScroll: true});
    }, {once: true});
    sheet.append(top, trend);
    if (person.bio) sheet.append(node("p", person.bio, "ifp-bio"));
    sheet.append(close);
    document.body.append(sheet);
    sheet.showModal();
  }

  /* 초상 + 이름/설명 행 — 채용 목록과 인플루언서 목록이 같은 모양을 쓴다.
     onOpen을 주면 좌측 초상·이름 영역이 프로필 팝업을 여는 버튼이 된다. */
  function personRow(person, lines, action, onOpen) {
    const item = node("div", "", "panel-row");
    const text = node(onOpen ? "button" : "div", "", "influencer-person" + (onOpen ? " person-open" : ""));
    if (onOpen) {
      text.type = "button";
      text.setAttribute("aria-label", person.name + " 프로필 보기");
      text.addEventListener("click", () => openProfile(person.name, text));
    }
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
    if(!window.SGBEnergy.payAction(business,"interview"))return;
    const total = Math.max(0, Math.min(3, score + influencerQuestion.conditionBonus));
    const key = total === 3 ? "great" : total === 2 ? "good" : total === 1 ? "fail" : "ruin";
    const result = INTERVIEW_RESULTS[key];
    const before = influencerMultiplier(business);
    let after;
    let bonusCash = 0;
    influencer.interviewed = true;
    influencer.multiplier = clampMultiplier(before * result.factor);
    after = influencer.multiplier;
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
    dialog.scrollTop = 0;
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
    dialog.scrollTop = 0;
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
    const verdict = eventBooking ? result.config.title.replace("광고", "행사") : result.config.title;
    body.append(node("h3", verdict, "influencer-verdict"));
    body.append(node("p", "매출 배율 " + formatMultiplier(result.before) + " → " + formatMultiplier(result.after)
      + (result.bonusCash ? " · 보너스 " + formatWon(result.bonusCash) + " 지급" : ""), "panel-status"));
    body.append(button("확인", () => { influencerResult = null; influencerView = ""; render(); }));
  }

  /* 인플루언서 패널 전용 스타일 — 칸 제목과 순위 뱃지. beta.css를 건드리지 않도록
     여기서 한 번만 <style>을 넣고, 이미 있으면 다시 넣지 않는다. */
  function ensureInfluencerStyles() {
    if (document.getElementById("sgb-influencer-styles")) return;
    const style = document.createElement("style");
    style.id = "sgb-influencer-styles";
    style.textContent = [
      "#betaPanel .influencer-section-title { display: flex; align-items: center; gap: 7px; margin: 15px 0 2px; font-size: 15px; font-weight: 800; color: #4a3618; }",
      "#betaPanel .influencer-section-title::before { content: ''; flex: none; width: 3px; height: 15px; border-radius: 2px; background: linear-gradient(#e8bf63, #b8862c); }",
      "#betaPanel .influencer-section-note { margin: 2px 0 6px 10px; font-size: 12px; color: var(--ink-soft); }",
      "#betaPanel .beta-action.cancel-model { white-space: nowrap; flex: none; color: #fff; font-weight: 800; background: linear-gradient(#d73b3b,#af1d27); border-color: #8e1822; box-shadow: 0 2px 0 #811820, inset 0 1px 0 #ff9081; }",
      "#betaPanel .beta-action.cancel-model:active { background: #a01e25; box-shadow: inset 0 2px 4px #72121c; }",
      "#betaPanel .influencer-rank-row { justify-content: flex-start; gap: 10px; }",
      "#betaPanel .influencer-rank-row > .beta-action { margin-left: auto; }",
      "#betaPanel .influencer-avatar-btn { flex: none; display: block; margin: 0; padding: 0; border: 0; border-radius: 9px; background: none; line-height: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }",
      "#betaPanel .influencer-avatar-btn:focus-visible { outline: 2px solid #b8862c; outline-offset: 2px; }",
      "#betaPanel .influencer-avatar-btn .influencer-avatar { display: block; }",
      "#betaPanel .influencer-rank { flex: none; width: 36px; height: 34px; display: grid; place-items: center; border-radius: 10px; font-size: 12px; font-weight: 800; letter-spacing: -0.3px; color: #7a5a22; background: linear-gradient(#f6ead0, #e7d5b1); border: 1px solid #dcc49a; }",
      "#betaPanel .influencer-rank.rank-1 { color: #5a3d04; background: linear-gradient(#ffeaa6, #e6b32f); border-color: #c1911c; box-shadow: inset 0 0 0 1px #fff6d8; }",
      "#betaPanel .influencer-rank.rank-2 { color: #454c58; background: linear-gradient(#f5f7fa, #c8d0db); border-color: #a8b2c0; box-shadow: inset 0 0 0 1px #ffffff; }",
      "#betaPanel .influencer-rank.rank-3 { color: #5c3a22; background: linear-gradient(#f7ddc4, #d9a273); border-color: #bd8352; box-shadow: inset 0 0 0 1px #ffe9d6; }",
      "#betaPanel .influencer-actions { flex: none; display: flex; flex-direction: column; gap: 4px; }",
      "#betaPanel .influencer-actions .beta-action { min-height: 30px; padding: 3px 9px; font-size: 12px; white-space: nowrap; }",
      "#betaPanel .influencer-actions .beta-action.is-ad { background: #e9dfc6; color: #5f4a1f; }",
      "#betaPanel .influencer-ad-profile { display: flex; align-items: center; gap: 12px; margin: 6px 0 4px; padding: 6px 10px; border: 1px solid var(--line); border-radius: 12px; background: #f6ead0; }",
      "#betaPanel .influencer-ad-figure { flex: none; }",
      "#betaPanel .influencer-ad-figure img, #betaPanel .influencer-ad-figure .general-avatar { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 10px; object-fit: cover; object-position: center 22%; background: #e5d8bc; font-size: 22px; font-weight: 800; color: #5a4320; }",
      "#betaPanel .influencer-ad-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; }",
      "#betaPanel .influencer-ad-info strong { font-size: 16px; }",
      "#betaPanel .influencer-ad-info small { color: var(--ink-soft); word-break: keep-all; line-height: 1.4; font-size: 12.5px; }",
      "#betaPanel .influencer-ad-trait { margin: 2px 0 0; font-size: 12.5px; line-height: 1.45; color: #6b5124; word-break: keep-all; }",
      "#betaPanel .influencer-ad-bio { margin: 2px 0 6px; font-size: 12.5px; line-height: 1.5; color: var(--ink-soft); word-break: keep-all; }",
      "#betaPanel .influencer-ad-rate { margin: 4px 0; padding: 6px 10px; border: 1px solid var(--line); border-radius: 10px; background: #f6ead0; line-height: 1.45; font-size: 13px; }",
      "#betaPanel .influencer-ad-rate b { font-size: 16px; margin-left: 2px; }",
      "#betaPanel .influencer-ad-rate small { display: block; margin-top: 3px; color: var(--ink-soft); font-size: 12px; line-height: 1.4; word-break: keep-all; }",
      "#betaPanel .influencer-ad-rate div small { display: inline; margin: 0 0 0 6px; }",
      "#betaPanel .influencer-ad-actions { display: flex; gap: 8px; margin: 4px 0 2px; }",
      "#betaPanel .influencer-ad-actions .beta-action { flex: 1 1 auto; min-height: 38px; }",
      "#betaPanel .eb-live-strip { position: relative; height: 156px; margin: 4px 0 8px; border-radius: 14px; overflow: hidden; background: radial-gradient(72% 92% at 50% 34%, #2a3757 0%, #131c2e 72%, #0b1220 100%); border: 2px solid #46567a; box-shadow: inset 0 0 24px rgba(120,160,255,.18); }",
      "#betaPanel .eb-ls-stage { position: absolute; left: 50%; bottom: 4%; height: 76%; width: auto; transform: translateX(-50%); filter: saturate(1.04) brightness(1.02); }",
      "#betaPanel .eb-ls-singer { position: absolute; left: 50%; bottom: 26%; height: 34%; width: auto; transform: translateX(-50%); filter: drop-shadow(0 3px 4px rgba(0,0,0,.45)); animation: eb-ls-sing 1.68s ease-in-out infinite; }",
      "#betaPanel .eb-ls-fan { position: absolute; bottom: 3%; height: 27%; width: auto; filter: drop-shadow(0 3px 4px rgba(0,0,0,.5)); animation: eb-ls-hop 1.12s ease-in-out infinite; }",
      "#betaPanel .eb-ls-f1 { left: 4%; height: 31%; animation-delay: -.2s; }",
      "#betaPanel .eb-ls-f2 { left: 16%; height: 26%; animation-delay: -.5s; }",
      "#betaPanel .eb-ls-f3 { left: 40%; height: 24%; animation-delay: -.75s; }",
      "#betaPanel .eb-ls-f4 { left: 66%; height: 26%; animation-delay: -.35s; }",
      "#betaPanel .eb-ls-f5 { left: 79%; height: 31%; animation-delay: -.6s; }",
      "#betaPanel .eb-ls-glow { position: absolute; inset: -10%; background: radial-gradient(46% 44% at 50% 26%, rgba(255,226,164,.5), rgba(255,198,120,.16) 46%, transparent 72%); mix-blend-mode: screen; animation: eb-ls-glow 2.4s ease-in-out infinite; }",
      "#betaPanel .eb-ls-live { position: absolute; left: 10px; top: 10px; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 900; color: #fff; background: linear-gradient(180deg,#ff7a6a,#c9250f); box-shadow: 0 2px 0 rgba(90,12,4,.5); }",
      "#betaPanel .eb-ls-name { position: absolute; right: 10px; bottom: 8px; font-size: 12px; font-weight: 800; color: #ffeecb; text-shadow: 0 1px 3px rgba(0,0,0,.7); }",
      "@keyframes eb-ls-sing { 0%,100% { transform: translateX(-50%) translateY(0) rotate(-1.4deg); } 50% { transform: translateX(-50%) translateY(-4%) rotate(1.6deg); } }",
      "@keyframes eb-ls-hop { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7%); } }",
      "@keyframes eb-ls-glow { 0%,100% { opacity: .55; } 50% { opacity: .95; } }",
      "#betaPanel .influencer-art { max-height: 42vh; margin: 12px auto; }",
      "#betaPanel .influencer-art img { width: 100%; height: 100%; object-fit: contain; }",
    ].join("\n");
    document.head.append(style);
  }

  /* 순위 뱃지 — 1·2·3위는 금·은·동 색으로 구분한다. */
  function rankBadge(rank) {
    const badge = node("span", rank + "위", "influencer-rank rank-" + (rank <= 3 ? rank : "plain"));
    badge.setAttribute("aria-label", "오늘의 시청자수 " + rank + "위");
    return badge;
  }

  /* 순위 있는 후보 줄 — 맨 왼쪽 순위, 그 옆에 초상·이름·오늘 시청자수·조건, 맨 오른쪽 섭외·광고 문의 버튼. */
  function influencerRankRow(person, actions) {
    const item = node("div", "", "panel-row influencer-rank-row");
    item.append(rankBadge(person.rank));
    const text = node("div", "", "influencer-person");
    /* 작은 초상을 누르면 큰 초상 프로필 — 2026-12-26 현민 님 "프로필 사진 눌렀을 때 큰 화면". */
    const avatarButton = node("button", "", "influencer-avatar-btn");
    avatarButton.type = "button";
    avatarButton.setAttribute("aria-label", person.name + " 큰 초상 보기");
    avatarButton.setAttribute("aria-haspopup", "dialog");
    avatarButton.append(avatar(person.name));
    avatarButton.addEventListener("click", event => {
      event.stopPropagation();
      openInfluencerPortrait(person, {trigger: avatarButton});
    });
    text.append(avatarButton);
    const info = node("div", "", "influencer-info");
    info.append(node("strong", person.name));
    info.append(node("small", influencerSubtitle(person)));
    const model = activeInfluencer(getBusiness());
    const effect = model?.name === person.name
      ? "계약 중 · 매출 " + formatSignedPercent((influencerMultiplier(getBusiness()) - 1) * 100)
      : "매출 +" + Math.round(person.bonus * 100) + "%";
    info.append(node("small", formatViewers(person.viewers) + " · " + person.tierLabel + " · " + effect));
    const fee = model?.name === person.name ? model.cost : person.cost;
    info.append(node("b", "월 광고료 " + formatWon(fee), "model-monthly-fee"));
    text.append(info);
    item.append(text);
    if (actions) item.append(actions);
    body.append(item);
  }

  /* 광고모델 신규 계약 성공 직후의 게임 내 방송. 실제 방송이나 광고 송출은 하지 않는다.
     계약 금액·기간·매출 효과는 저장된 계약 그대로 읽고, 확인을 누르면 기존 목록으로 돌아간다. */
  function showModelContractLive(candidate, contract) {
    if (!candidate || !contract || contract.name !== candidate.name) return;
    if (document.querySelector(".model-contract-live[open]")) return;
    const person = personOf(candidate.name);
    const live = node("dialog", "", "model-contract-live");
    live.setAttribute("aria-label", "광고모델 계약 발표 방송");
    const header = node("header", "", "mcl-header");
    const logo = node("span", "▶", "mcl-play");
    logo.setAttribute("aria-hidden", "true");
    const heading = node("div", "", "mcl-heading");
    heading.append(node("strong", "광고모델 공식 발표"), node("small", "건물주 LIVE · 게임 내 방송"));
    const badge = node("b", "● 라이브", "mcl-live");
    header.append(logo, heading, badge);

    const layout = node("div", "", "mcl-layout");
    const main = node("section", "", "mcl-main");
    const screen = node("div", "", "mcl-screen");
    const photo = portrait(person);
    if (photo.tagName === "IMG") { photo.loading = "eager"; photo.alt = person.name + " 광고모델 프로필"; }
    photo.classList.add("mcl-photo");
    /* 계약 발표 초상을 누르면 큰 초상 프로필 — 2026-12-26 현민 님 "프로필 사진 눌렀을 때도 큰 화면". */
    photo.setAttribute("role", "button");
    photo.setAttribute("tabindex", "0");
    photo.setAttribute("aria-haspopup", "dialog");
    photo.setAttribute("aria-label", person.name + " 큰 초상 보기");
    photo.title = "눌러서 크게 보기";
    photo.style.cursor = "pointer";
    const openBig = () => openInfluencerPortrait(candidate, {fee: contract.cost, trigger: photo});
    photo.addEventListener("click", event => { event.stopPropagation(); openBig(); });
    photo.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openBig();
    });
    screen.append(photo, node("span", "광고 포함", "mcl-sponsored"),
      node("span", formatViewers(candidate.viewers) || "공식 발표", "mcl-viewers"));
    const nameplate = node("div", "", "mcl-nameplate");
    nameplate.append(node("small", "NEW AD MODEL"), node("strong", person.name),
      node("small", getBuildingName() + " 공식 광고모델"));
    screen.append(nameplate);
    main.append(screen);
    const title = node("div", "", "mcl-video-title");
    title.append(node("strong", person.name + " 님과 새롭게 함께합니다"),
      node("small", "공식 광고모델 계약 완료 · " + candidate.tierLabel + " · 초상을 누르면 크게 보기"));
    main.append(title);

    const details = node("section", "", "mcl-details");
    const bio = node("div", "", "mcl-card");
    bio.append(node("h3", "모델 이력"), node("strong", person.name),
      node("p", influencerSubtitle(person)));
    const meta = [person.age ? person.age + "세" : "", person.nationality, "오늘 인기 " + candidate.rank + "위"].filter(Boolean).join(" · ");
    bio.append(node("small", meta));
    if (person.concept) bio.append(node("p", person.concept));
    if (person.bio) bio.append(node("p", person.bio));
    const ad = node("div", "", "mcl-card mcl-ad");
    ad.append(node("h3", "광고 계약"), node("small", "월 광고료"),
      node("strong", formatWon(contract.cost)), node("small", "매출 상승 효과"),
      node("strong", formatSignedPercent((contract.multiplier - 1) * 100), "mcl-effect"),
      node("p", "계약 기간 · 게임 100일 (실제 100시간)"));
    const chat = node("div", "", "mcl-chat");
    chat.append(node("h3", "실시간 채팅"), node("p", "시청자01  축하해요!"),
      node("p", "동네 주민  앞으로 기대할게요!"));
    details.append(bio, ad, chat);
    layout.append(main, details);

    const footer = node("footer", "", "mcl-footer");
    const speech = node("div", "", "mcl-speech");
    speech.setAttribute("aria-live", "polite");
    const ownerFace = ownerPortrait();
    ownerFace.classList.add("mcl-owner-face");
    const words = node("div", "", "mcl-words");
    words.append(node("small", "주인공"), node("strong", "앞으로 저희 광고모델로 잘 부탁드려요."));
    speech.append(ownerFace, words);
    const confirm = node("button", "확인", "mcl-confirm");
    confirm.type = "button";
    confirm.disabled = true;
    confirm.addEventListener("click", () => live.close());
    footer.append(speech, confirm);
    live.append(header, layout, footer);
    document.body.append(live);
    let speechTimer = 0, confirmTimer = 0;
    live.addEventListener("close", () => {
      clearTimeout(speechTimer);
      clearTimeout(confirmTimer);
      live.remove();
    }, {once: true});
    live.showModal();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speak = () => { if (live.open) live.classList.add("is-speaking"); };
    const ready = () => { if (live.open) { live.classList.add("is-ready"); confirm.disabled = false; } };
    if (reduced) { speak(); ready(); }
    else { speechTimer = setTimeout(speak, 650); confirmTimer = setTimeout(ready, 2250); }
  }

  /* 섭외·광고 문의 두 버튼을 한 칸에 세로로 쌓는다. 현금이 모자라면 그 버튼만 비활성. */
  function candidateActions(person, influencer, affordable) {
    const wrap = node("div", "", "influencer-actions");
    wrap.append(button(influencer ? "활동 중" : affordable ? "섭외" : "현금 부족", () => {
      if (activeInfluencer(getBusiness())) return;
      let completed = false;
      buy(person.cost, () => {
        recordAdvertisingFee(getBusiness(), person.cost, "모델 섭외 · " + person.name, "model");
        getBusiness().influencer = {
          name: person.name,
          multiplier: clampMultiplier(1 + person.bonus),
          expiresAt: modelContractEnd(), paidMonth: taxMonthKey(),
          cost: person.cost,
          interviewed: false,
        };
        completed = true;
      }, person.name + " 섭외 완료 · 매출 +" + Math.round(person.bonus * 100) + "% · 게임 100일(실제 100시간)");
      if (completed) showModelContractLive(person, getBusiness().influencer);
    }, Boolean(influencer) || !affordable));
    const adLabel = influencer?.name === person.name ? "계약 중" : "광고 문의";
    const ad = button(bookingWord(adLabel, "행사 문의"), () => {
      adTarget = person;
      adResult = null;
      influencerView = "ad";
      message = "";
      render();
    });
    ad.classList.add("is-ad");
    wrap.append(ad);
    return wrap;
  }

  /* 광고 문의 화면 맨 위 프로필 — 초상·이름·나이·분류·오늘 순위와 시청자수,
     그리고 캐릭터의 성향(concept)과 소개(bio)를 그대로 보여 준다. */
  function renderAdProfile(person, target) {
    const card = node("div", "", "influencer-ad-profile");
    const figure = node("div", "", "influencer-ad-figure");
    figure.append(portrait(person));
    card.append(figure);
    const info = node("div", "", "influencer-ad-info");
    info.append(node("strong", person.name));
    info.append(node("small", influencerSubtitle(person)));
    /* 행사 섭외에는 순위를 붙이지 않는다(2026-12-10 현민 님 "목록에 순위는 빼줘") —
       무대 초청 화면에서는 등급과 시청자수로만 소개한다. */
    const stage = eventBooking ? stageLineup().find(entry => entry.name === target.name) : null;
    const meta = [
      person.age ? person.age + "세" : "",
      person.nationality || "",
      stage ? stage.tierLabel + " · " + formatViewers(target.viewers)
        : "오늘 " + target.rank + "위 · " + formatViewers(target.viewers),
    ].filter(Boolean).join(" · ");
    info.append(node("small", meta));
    card.append(info);
    body.append(card);
    if (person.concept) body.append(node("p", "성향 · " + person.concept, "influencer-ad-trait"));
    if (person.bio) body.append(node("p", person.bio, "influencer-ad-bio"));
    if (!eventBooking) {
      const model = activeInfluencer(getBusiness());
      body.append(node("b", "월 광고료 " + formatWon(model?.name === target.name ? model.cost : target.cost), "model-monthly-fee"));
    }
  }

  /* 행사 섭외 모드의 말투 — 무대에서 연 패널은 '광고'가 아니라 '행사'로 읽혀야 한다.
     다른 건물의 광고 캠페인 흐름은 eventBooking=false 라 그대로 '광고'로 남는다. */
  function bookingWord(ad, event) { return eventBooking ? event : ad; }

  function isOnStage(influencer) {
    return influencer?.stage === true;
  }

  /* 패널 안 공연 한 컷 — 무대 그림 + 가수 + 무대 앞 사람들.
     2026-12-09 현민 님 "행사 섭외에 들어가서 이벤트 진행되면 그 안에서 약간 반짝이는 조명,
     그 안에서 사람이 노래 부르는 것처럼, 밖에 사람 다 있고." */
  function eventStageStrip(name) {
    const strip = document.createElement("div");
    strip.className = "eb-live-strip";
    strip.setAttribute("role", "img");
    strip.setAttribute("aria-label", name + " 공연 중 — 무대 앞에 모인 관객");
    const glow = document.createElement("i");
    glow.className = "eb-ls-glow";
    strip.append(glow);
    const stage = document.createElement("img");
    stage.className = "eb-ls-stage";
    stage.src = "assets/event-booth/stage-concert.webp";
    stage.alt = "";
    strip.append(stage);
    const singer = document.createElement("img");
    singer.className = "eb-ls-singer";
    singer.src = "assets/event-booth/singer.webp";
    singer.alt = "";
    strip.append(singer);
    for (let i = 1; i <= 5; i += 1) {
      const fan = document.createElement("img");
      fan.className = "eb-ls-fan eb-ls-f" + i;
      fan.src = "assets/event-booth/crowd-" + i + ".webp";
      fan.alt = "";
      strip.append(fan);
    }
    const live = document.createElement("b");
    live.className = "eb-ls-live";
    live.textContent = "● LIVE";
    const plate = document.createElement("span");
    plate.className = "eb-ls-name";
    plate.textContent = name;
    strip.append(plate, live);
    return strip;
  }

  /* 광고 문의 화면 — 프로필(성향·소개)에 다음 순위·시청자수·광고료를 보여 주고,
     그 자리에서 협찬을 진행한다. */
  function renderAdInquiry(business) {
    dialog.scrollTop = 0;
    const target = adTarget;
    if (!target) { influencerView = ""; render(); return; }
    const person = personOf(target.name);
    const stage = eventBooking ? stageLineup().find(entry => entry.name === target.name) : null;
    /* 행사 문의는 무대 출연료(행사 섭외 표)를, 인플루언서 광고 문의는 오늘 인지도로 매긴 광고료를 쓴다. */
    const rate = stage ? stage.cost : adRateOf(target);
    const affordable = business.cash >= rate;
    const campaign = activeAdCampaign(business, eventBooking);

    body.append(node("h3", bookingWord("광고 문의", "행사 문의") + " · " + target.name, "influencer-section-title"));
    renderAdProfile(person, target);
    const box = node("div", "", "influencer-ad-rate");
    const rateLine = node("div", bookingWord("1회 협찬비 ", "출연료 "));
    rateLine.append(node("b", formatWon(rate)));
    rateLine.append(node("small", stage
      ? stage.tierLabel + " · " + formatViewers(target.viewers) + " · 공연 초청은 라인업의 초청 버튼을 이용하세요"
      : "오늘 " + target.rank + "위 · " + formatViewers(target.viewers) + " 기준 · 매일 다시 정해집니다"));
    box.append(rateLine);
    box.append(node("small", eventBooking
      ? "결과는 대박·좋았어요·떡락·나락 중 하나 · 그만큼 행사 매출 배율이 바뀝니다"
      : "결과는 대박·좋았어요·떡락·나락 중 하나 · 그만큼 매출 배율이 바뀝니다"));
    body.append(box);
    if (campaign) {
      body.append(node("p", "지금 " + campaign.name + " " + bookingWord("광고 캠페인", "행사 계약") + " 진행 중 · 매출 " + formatMultiplier(adMultiplier(business, eventBooking))
        + " · 남은 " + Math.ceil((campaign.expiresAt - Date.now()) / 1000) + "초 · 새로 협찬하면 이 "
        + bookingWord("캠페인", "계약") + "을 대신합니다.", "panel-status"));
    }
    const actions = node("div", "", "influencer-ad-actions");
    const go = bookingWord("광고 협찬", "행사 협찬");
    actions.append(button(affordable ? go + " · " + formatWon(rate) : "현금 부족 · " + formatWon(rate), () => runAdCampaign(target, rate), !affordable));
    actions.append(button("← 돌아가기", () => { adTarget = null; influencerView = ""; render(); }));
    body.append(actions);
    body.append(node("p", "보유 현금 " + formatWon(business.cash), "panel-status"));
  }

  /* 광고 협찬 실행 — 광고료를 바로 빼고, 네 가지 결과 중 하나를 뽑아 매출 배율로 남긴다. */
  function runAdCampaign(target, rate) {
    const business = getBusiness();
    if (business.cash < rate) {
      message = "현금이 부족합니다.";
      render();
      return;
    }
    const picked = pickAdResult();
    const result = eventBooking ? {...picked, durationMs: PLAZA_DURATION_MS} : picked;
    const before = adMultiplier(business, eventBooking);
    business.cash -= rate;
    if (!eventBooking) recordAdvertisingFee(business, rate, "1회 협찬 · " + target.name, "campaign");
    const after = clampAdMultiplier(result.multiplier);
    business[eventBooking ? "stageCampaign" : "adCampaign"] = {
      name: target.name,
      rank: target.rank,
      viewers: target.viewers,
      rate: rate,
      multiplier: after,
      expiresAt: Date.now() + result.durationMs,
    };
    adResult = {config: result, before: before, after: after, name: target.name, rate: rate, rank: target.rank, viewers: target.viewers};
    influencerView = "adResult";
    message = "";
    onChange();
    render();
  }

  /* 광고 결과 — 인터뷰 결과와 같은 그림·구조를 쓰고, 제목만 광고로 바꿔 보여 준다. */
  function renderAdResult() {
    dialog.scrollTop = 0;
    const result = adResult;
    if (!result) { influencerView = ""; render(); return; }
    const art = node("div", "", "influencer-art");
    const image = document.createElement("img");
    image.src = result.config.image;
    image.alt = result.config.title;
    art.append(image);
    body.append(art);
    const verdict = eventBooking ? result.config.title.replace("광고", "행사") : result.config.title;
    body.append(node("h3", verdict, "influencer-verdict"));
    body.append(node("p", result.name + " " + bookingWord("광고 협찬", "행사 협찬") + " · 오늘 " + result.rank + "위 · " + formatViewers(result.viewers)
      + " · " + bookingWord("광고료 ", "출연료 ") + formatWon(result.rate) + " 차감", "panel-status"));
    body.append(node("p", "매출 배율 " + formatMultiplier(result.before) + " → " + formatMultiplier(result.after)
      + " · " + Math.round(result.config.durationMs / 1000) + "초 동안", "panel-status"));
    body.append(button("확인", () => { adResult = null; adTarget = null; influencerView = ""; render(); }));
    body.append(node("p", "보유 현금 " + formatWon(getBusiness().cash), "panel-status"));
  }

  function renderPressCall(business) {
    /* 지금까지 받은 기자 인터뷰 횟수 — 전화를 열지 않아도 이 패널에서 숫자로 보인다. */
    const interviews = Math.max(0, Number(business.interviewCount) || 0);
    body.append(node("p", "지금까지 기자 인터뷰 " + interviews + "회 받았습니다.", "panel-status"));
    if (business.pressCall === "filming") {
      body.append(button("사무실 촬영 현장으로", () => {
        dialog.close();
        window.SGBInterior.open("office");
      }));
      return;
    }
    if (business.pressCall !== "pending") {
      body.append(node("p", "새 인터뷰 요청이 없습니다.", "panel-status"));
      return;
    }
    const secretary = business.secretary?.name || "비서";
    const reporters = NORMAL_CHARACTERS.filter(person => person.category === "사회부 기자");
    const caller = reporters.find(person => person.name === business.pressReporter);
    body.append(node("p", secretary + " · " + (caller ? caller.name + " 기자가 인터뷰를 요청했습니다." : "사장님, 인터뷰 요청이 왔습니다."), "panel-status"));
    for (const reporter of caller ? [caller] : reporters) {
      const pick = button("이 기자와 인터뷰", () => {
        if (business.pressCall !== "pending") return;
        business.pressReporter = reporter.name;
        business.pressCall = "filming";
        onChange();
        dialog.close();
        window.SGBInterior.open("office");
      });
      personRow(reporter, [reporter.job], pick);
    }
  }

  /* ---------------------------------------------------------
     무대 「행사 섭외」 — 인플루언서 창과 다른, 공연 포스터·VIP 초청 라인업 창.
     2026-12-10 현민 님 "행사 섭외 창도 인플루언서 창이랑 다르게 해줘 좀 유명한 사람들
     섭외하는 모양으로 바꿔줘 가수들 초청하는 모습처럼" · "2명씩 보이게" ·
     "목록에 순위는 빼줘 섭외비 유명한 가수는 더 올려주고" ·
     "가수 관련된 사람만" · "아이돌 지망생이랑 댄서도".
       · 금빛 포스터 — 스포트라이트·별 장식으로 공연 초청장처럼
       · 공연 중이면 무대 한 컷(.eb-live-strip)이 포스터 아래에 붙는다
       · 라인업은 두 명씩 카드로 — 순위 없이 장르·대표곡·관객 흡입력·출연료
     --------------------------------------------------------- */
  function renderEventBooking(business) {
    dialog.scrollTop = 0;
    ensureInfluencerStyles();
    if (!business) {
      body.append(node("p", "사업 정보를 불러오지 못했습니다.", "ebk-note"));
      return;
    }
    const influencer = activeInfluencer(business, true);
    const onStage = influencer && isOnStage(influencer);

    /* 1) 포스터 — 공연 초청장 */
    const poster = node("div", "", "ebk-poster");
    const bulbs = node("div", "", "ebk-bulbs");
    for (let i = 0; i < 9; i += 1) bulbs.append(node("i", "", "ebk-bulb"));
    poster.append(bulbs);
    poster.append(node("p", "VIP ARTIST INVITATION", "ebk-kicker"));
    poster.append(node("h3", "특별 초청 공연", "ebk-title"));
    poster.append(node("p", "왕마트 행사무대 · 가수와 무대 인력만 초청합니다", "ebk-sub"));
    body.append(poster);

    if (onStage) {
      body.append(eventStageStrip(influencer.name));
      body.append(node("p", influencer.name + " 공연 중 · 무대에 선 가수 · 남은 "
        + influencerSecondsLeft(influencer) + "초", "ebk-live-line"));
    }

    /* 2) 지금 무대에 선 아티스트 */
    body.append(node("h3", onStage ? "지금 무대에 선 아티스트" : "무대에 선 아티스트", "ebk-section"));
    if (influencer) {
      const talent = personOf(influencer.name);
      const stage = stageLineup().find(person => person.name === influencer.name);
      const current = node("div", "", "ebk-current");
      const figure = node("div", "", "ebk-current-thumb");
      figure.append(portrait(talent));
      current.append(figure);
      const info = node("div", "", "ebk-current-info");
      info.append(node("strong", influencer.name));
      info.append(node("small", (stage ? stage.tierLabel : influencerSubtitle(talent))));
      info.append(node("small", "매출 " + formatMultiplier(influencerMultiplier(business, true))
        + " · 남은 " + influencerSecondsLeft(influencer) + "초"));
      current.append(info);
      current.append(button("계약 해지", () => {
        getBusiness().stageArtist = null;
        update(influencer.name + " 계약을 해지했습니다.");
      }));
      body.append(current);
      if (onStage) {
        const targets = [body.querySelector(".ebk-live-line"), info.lastElementChild];
        watchPlaza(influencer.expiresAt, left => {
          for (const el of targets) if (el) el.textContent = el.textContent.replace(/남은 [0-9]+초$/, "남은 " + left + "초");
        });
      }
      body.append(node("p", "공연이 끝나거나 해지한 뒤에 다른 아티스트를 초청할 수 있습니다.", "ebk-note"));
    } else {
      body.append(node("p", "아직 무대에 세운 아티스트가 없습니다. 아래 라인업에서 한 명을 초청하면 노래무대가 열리고 행사 매출이 올라갑니다.", "ebk-note"));
    }

    const campaign = activeAdCampaign(business, true);
    if (campaign) {
      body.append(node("p", "행사 계약 진행 중 · " + campaign.name + " · 매출 " + formatMultiplier(adMultiplier(business, true))
        + " · 남은 " + Math.ceil((campaign.expiresAt - Date.now()) / 1000) + "초", "ebk-note"));
    }

    /* 3) 초청 라인업 — 두 명씩 */
    const lineup = stageLineup();
    const head = node("div", "", "ebk-lineup-head");
    const lineupTitle = node("h3", "초청 라인업", "ebk-section");
    lineupTitle.append(node("b", lineup.length + "명", "ebk-count"));
    head.append(lineupTitle);
    head.append(node("p", "무대에 세울 수 있는 가수 · 아이돌 지망생 · 댄서만 모았습니다", "ebk-note"));
    body.append(head);
    if (!lineup.length) {
      body.append(node("p", "초청할 아티스트를 불러오지 못했습니다.", "ebk-note"));
    }
    const grid = node("div", "", "ebk-grid");
    for (const person of lineup) grid.append(eventArtistCard(person, business, influencer));
    body.append(grid);
    body.append(node("p", "보유 현금 " + formatWon(business.cash), "ebk-cash"));
  }

  /* 라인업 카드 한 장 — 초상·이름·장르·대표곡·관객 흡입력·출연료·초청 버튼. */
  function eventArtistCard(person, business, influencer) {
    const card = node("article", "", "ebk-card" + (person.stageTierKey === "top" ? " is-headliner" : ""));
    const thumb = node("div", "", "ebk-thumb");
    const image = document.createElement("img");
    image.src = personImagePath(person);
    image.alt = person.name + " 초상";
    image.loading = "lazy";
    thumb.append(image);
    card.append(thumb);

    const info = node("div", "", "ebk-info");
    info.append(node("span", person.tierLabel, "ebk-tier"));
    info.append(node("strong", person.name, "ebk-name"));
    info.append(node("small", person.genre, "ebk-genre"));
    if (person.song) info.append(node("small", "대표곡 「" + person.song + "」", "ebk-song"));
    const draw = node("div", "", "ebk-draw");
    draw.append(node("span", "★".repeat(person.drawScore) + "☆".repeat(Math.max(0, 5 - person.drawScore)), "ebk-stars"));
    if (person.draw) draw.append(node("span", person.draw, "ebk-draw-note"));
    info.append(draw);
    card.append(info);

    const foot = node("div", "", "ebk-foot");
    const fee = node("div", "", "ebk-fee");
    fee.append(node("b", formatFee(person.cost) + "원"));
    fee.append(node("small", "매출 +" + Math.round(person.bonus * 100) + "% · " + Math.round(person.durationMs / 1000) + "초"));
    foot.append(fee);

    const actions = node("div", "", "ebk-actions");
    const affordable = business.cash >= person.cost;
    const invited = Boolean(influencer);
    const invite = button(invited ? "공연 중" : affordable ? "초청" : "현금 부족", () => inviteArtist(person), invited || !affordable);
    invite.classList.add("ebk-btn");
    actions.append(invite);
    const ask = button("행사 문의", () => {
      adTarget = person;
      adResult = null;
      influencerView = "ad";
      message = "";
      render();
    });
    ask.classList.add("ebk-btn", "ebk-btn-ghost");
    actions.append(ask);
    foot.append(actions);
    card.append(foot);
    return card;
  }

  /* 초청 실행 — 출연료를 바로 내고 무대에 올린다(stage:true). 계약이 끝나면
     index.html의 syncEventBooth가 무대를 스스로 평소 상태로 되돌린다. */
  function inviteArtist(person) {
    const business = getBusiness();
    if (activeInfluencer(business, true)) return;
    buy(person.cost, () => {
      getBusiness().stageArtist = {
        name: person.name,
        multiplier: clampMultiplier(1 + person.bonus),
        expiresAt: Date.now() + person.durationMs,
        cost: person.cost,
        interviewed: false,
        stage: true,
      };
    }, person.name + " 초청 완료 · 무대에 올랐습니다 · 매출 +" + Math.round(person.bonus * 100) + "% · "
      + Math.round(person.durationMs / 1000) + "초");
  }

  function renderInfluencer(business) {
    if (influencerView === "question") { renderInterviewQuestion(business); return; }
    if (influencerView === "result") { renderInterviewResult(); return; }
    if (influencerView === "ad") { renderAdInquiry(business); return; }
    if (influencerView === "adResult") { renderAdResult(); return; }
    ensureInfluencerStyles();
    /* 무대에서 연 「행사 섭외」는 인플루언서 창과 다른 초청 라인업 화면을 쓴다(2026-12-10). */
    if (eventBooking) { renderEventBooking(business); return; }

    const influencer = activeInfluencer(business);
    const campaign = activeAdCampaign(business);
    if (eventBooking && influencer && isOnStage(influencer)) {
      body.append(eventStageStrip(influencer.name));
      body.append(node("p", influencer.name + " 공연 중 · 무대에 선 가수 · 남은 "
        + influencerSecondsLeft(influencer) + "초", "panel-status"));
    }
    body.append(node("h3", eventBooking ? "무대에 선 가수" : "내가 고용한 광고 모델", "influencer-section-title"));
    if (influencer) {
      const talent = personOf(influencer.name);
      const cancelModel = button("계약 해지", () => {
        const month = taxMonthKey();
        const due = monthlyModelDue(business, month);
        if (due) {
          business.adDueLedger ||= {};
          business.adDueLedger[month] = (business.adDueLedger[month] || 0) + due;
        }
        business.influencer = null;
        update(influencer.name + " 계약을 해지했습니다.");
      });
      cancelModel.classList.add("cancel-model");
      personRow(talent, [
        influencerSubtitle(talent),
        "월 광고료 " + formatWon(influencer.cost),
        "매출 " + formatSignedPercent((influencerMultiplier(business) - 1) * 100),
      ], cancelModel);
      const remaining = node("p", modelTimeLeft(influencer), "panel-status");
      body.append(remaining);
      watchPlaza(influencer.expiresAt, () => {
        const label = modelTimeLeft(influencer);
        if (remaining.textContent !== label) remaining.textContent = label;
      });
      body.append(node("p", "계약이 만료되거나 해지되면 매출 상승 효과가 바로 사라지고 다른 모델을 섭외할 수 있습니다.", "influencer-section-note"));
    } else {
      body.append(node("p", eventBooking
        ? "아직 무대에 세운 가수가 없습니다. 아래 순위에서 한 명을 섭외하면 노래무대에 올라 행사 매출을 올립니다."
        : "계약 중인 광고 모델이 없습니다. 아래 순위에서 한 명을 섭외하면 방송에 나가 매출을 올립니다.", "panel-status"));
    }
    if (campaign) {
      body.append(node("p", bookingWord("광고 캠페인", "행사 계약") + " 진행 중 · " + campaign.name + " · 매출 " + formatMultiplier(adMultiplier(business))
        + " · 남은 " + Math.ceil((campaign.expiresAt - Date.now()) / 1000) + "초", "panel-status"));
    }

    body.append(node("h3", eventBooking ? "행사 섭외 후보 · 오늘의 인기 순위" : "전체 인플루언서 · 오늘의 시청자수 순위", "influencer-section-title"));
    body.append(node("p", eventBooking
      ? "오늘의 인기 순위는 하루에 한 번 새로 매겨집니다 · " + todayKey() + " 기준 · 출연료도 오늘 순위로 정해집니다"
      : "계약 기간은 게임 100일(실제 100시간)이며 자동 연장되지 않습니다. 신규 월 광고료(30만~500만 원)와 매출 상승률은 오늘 시청자 순위에 따라 달라집니다. 첫 달은 섭외 즉시 결제됩니다. 다음 달부터는 비서에게 같은 금액을 납부하세요. 광고 문의의 1회 협찬비는 별도입니다.", "influencer-section-note"));

    const ranking = influencerRanking();
    if (!ranking.length) {
      body.append(node("p", "섭외 후보를 불러오지 못했습니다.", "panel-status"));
    }
    for (const candidate of ranking) {
      const affordable = business.cash >= candidate.cost;
      influencerRankRow(candidate, candidateActions(candidate, influencer, affordable));
    }
    body.append(node("p", "보유 현금 " + formatWon(business.cash), "panel-status"));
  }

  /* 명물 관리 — 본문은 items.js 데이터를 쓰는 myeongmul.js가 그린다.
     이 패널은 보기 전용이고, 줄을 누르면 그 장수 프로필로 넘겨 거기서 장착·교체한다. */
  function renderMyeongmul(business) {
    if (typeof renderFamousPanel !== "function") {
      body.append(node("p", "명물 목록을 불러오지 못했습니다.", "panel-status"));
      return;
    }
    normalizeFamousItems(business);
    renderFamousPanel({business, body, node, openProfile, recipeFor: famousRecipe,
      ownerSpot: item => famousOwnerSpot(business, item),
      equipStaff: () => {
        const members = new Map();
        for (const entry of staffRoster(business)) {
          if (entry.character || !famousStaffEligible(business, entry.name)) continue;
          members.set(entry.name, {
            image: entry.image,
            label: (entry.partTime ? "알바" : "직원") + " · " + rankUpLabel(rankUpGradeOf(business, entry.name)),
          });
        }
        return members;
      },
      setOwnerEquip: (item, on, name = item.owner) => {
        if (!setFamousOwnerEquip(business, item, on, name)) return false;
        message = name + " — " + item.name + (on ? " 장착" : " 장착 해제");
        onChange();
        return true;
      },
      refreshPanel: () => render(),
      onCraft: item => {
        if (!craftFamousItem(business, item)) return false;
        onChange();
        return true;
      },
      /* 증거 제작 탭의 [복원]·[수리] — 2026-12-18 현민 님 새 기획.
         성공하면 재료·비용 차감 → 유품 보관함에 1개 지급(unlockYupum) → 저장. 결과를 그대로 돌려준다. */
      onEvidenceCraft: item => {
        const result = craftEvidenceItem(business, item);
        if (result.ok) {
          message = item.name + " " + item.action + " 완료 · 유품 보관함에 지급되었습니다"
            + (result.sealed ? " (봉인 상태)" : "");
          onChange();
        } else if (result.message) {
          message = result.message;
        }
        return result;
      }});
  }

  /* ---------------------------------------------------------
     내 프로필 — 좌측 상단 초상화(.hs.profile)를 누르면 열린다 (현민 님 2026-12-01).
     저장본(sgb_beta_profile)의 내 캐릭터·이름과 실제 운영 데이터(층·부지·매출·직원)를
     그대로 읽어 기본 정보 · 운영 업종 · 매출 · 직원 · 과거 이력을 한 장의 명패처럼 보여 준다.
     패널이 열려 있는 동안에는 1초마다 돈 숫자를 다시 맞춘다(자동 정산이 계속 돌기 때문).
     --------------------------------------------------------- */
  let ownerLiveTimer = 0;
  let ownerLiveTick = null;
  const OWNER_SAVE_KEY = "sgb_beta_profile";
  /* 저장본에서 내 이름·건물 이름·캐릭터만 꺼낸다. management.js는 index.html의 state를
     볼 수 없으므로, saveProfile()이 같은 localStorage 키로 남기는 값을 그대로 읽는다. */
  function savedOwnerProfile() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(OWNER_SAVE_KEY) || "null");
      if (!saved || typeof saved !== "object") return null;
      return {
        char: saved.char && typeof saved.char === "object" ? saved.char : null,
        charName: typeof saved.charName === "string" ? saved.charName.trim() : "",
        buildingName: typeof saved.buildingName === "string" ? saved.buildingName.trim() : "",
      };
    } catch {
      return null;
    }
  }

  function ownerPortrait() {
    const face = node("div", "", "op-face");
    face.innerHTML = renderOwnerFace();
    return face;
  }

  /* 운영 중인 업종 — 본 건물에서 실제 개업한 층 + 부지에 세운 소형 건물(예전 부지 매장 포함).
     미분양 층과 빈 땅은 세지 않는다. */
  function ownerOperations(business) {
    const floors = [];
    for (const [index, store] of (Array.isArray(business?.floors) ? business.floors : []).entries()) {
      if (!storeIsOpen(store)) continue;
      floors.push({floor: index + 1, name: store.shop});
    }
    const lots = [];
    for (const lot of (Array.isArray(business?.lots) ? business.lots : [])) {
      if (!lot || typeof lot !== "object") continue;
      const def = lotBuildingDef(lot);
      const name = def ? def.name : (typeof lot.shop === "string" ? lot.shop : "");
      if (!name) continue;
      lots.push({name, short: def ? def.short : name});
    }
    return {floors, lots, total: floors.length + lots.length};
  }

  /* 억·만 단위로 줄인 금액 — 좁은 타일에서도 한 줄로 읽히게. 정확한 금액은 옆에 함께 적는다. */
  function ownerWonShort(amount) {
    const value = Math.max(0, Math.round(Number(amount) || 0));
    if (value >= 100_000_000) {
      const eok = value / 100_000_000;
      return (Number.isInteger(eok) ? String(eok) : eok.toFixed(1)) + "억 원";
    }
    if (value >= 10_000) return Math.round(value / 10_000).toLocaleString("ko-KR") + "만 원";
    return new Intl.NumberFormat("ko-KR").format(value) + "원";
  }

  /* 건물주가 되기 전의 이력 — 지금(Lv.12 건물주)이 맨 위, 그 아래로 첫 상가 인수까지 거슬러 올라간다. */
  function ownerCareer(business, operations) {
    const revenue = Math.max(0, Number(business.revenue) || 0);
    const nowLine = operations.total
      ? operations.total + "곳 운영 · 누적 매출 " + formatWon(revenue)
      : "빈 층을 채우는 중 · 누적 매출 " + formatWon(revenue);
    return [
      {
        era: "지금", now: true,
        title: "한지 명패를 건 건물주",
        meta: nowLine,
        desc: "층마다 점장을 세우고 점포를 하나씩 채워 왔다. 이제는 점장과 직원이 불을 밝히는 동안 다음 층을 본다.",
      },
      {
        era: "첫 계약",
        title: "3층 상가 인수",
        meta: "빈 상가 한 채",
        desc: "은행 서류를 세 번 고쳐 쓰고 마지막 날 인주를 찍었다. 1층 가게 하나로 시작한 빈 상가가 지금의 터다.",
      },
      {
        era: "현장 경영",
        title: "편의점·카페 매장 매니저",
        meta: "발주 · 재고 · 인건비",
        desc: "발주와 재고, 인건비와 손님 응대까지 혼자 봤다. 남의 가게 숫자를 맞춘 세월이 내 건물 숫자를 맞추는 법이 되었다.",
      },
      {
        era: "실무",
        title: "인테리어·철거 현장",
        meta: "마감 · 배선 · 견적",
        desc: "먼지 묻은 장갑으로 마감과 배선을 익혔다. 견적서에서 무엇이 빠졌는지 알아보는 눈도 여기서 생겼다.",
      },
      {
        era: "맨손",
        title: "성실한 저축과 종잇돈",
        meta: "원 단위 가계부",
        desc: "월급의 절반을 통장에 남기고 하루 지출을 원 단위까지 적었다. 그 종잇돈이 첫 계약금이 되었다.",
      },
    ];
  }

  function stopOwnerLive() {
    if (ownerLiveTimer) window.clearInterval(ownerLiveTimer);
    ownerLiveTimer = 0;
    ownerLiveTick = null;
  }

  /* 매출 관리의 1초 시계 — 오늘 매출·막대만 다시 쓰고 패널은 그대로 둔다. */
  function stopRevenueLive() {
    if (revenueLiveTimer) window.clearInterval(revenueLiveTimer);
    revenueLiveTimer = 0;
    revenueLiveTick = null;
  }

  function startRevenueLive(tick) {
    stopRevenueLive();
    revenueLiveTick = tick;
    revenueLiveTimer = window.setInterval(() => {
      if (panel !== "revenue" || !dialog.open) { stopRevenueLive(); return; }
      if (revenueLiveTick) revenueLiveTick(getBusiness());
    }, 1000);
  }

  /* 은행 창의 1초 시계 — 「다음 이자까지」만 다시 쓴다. 이자가 붙어 잔액이 바뀌면
     (하루가 차면) 그때만 창을 다시 그린다. 그래서 입력 중인 금액이 멋대로 지워지지 않는다. */
  function stopBankLive() {
    if (bankLiveTimer) window.clearInterval(bankLiveTimer);
    bankLiveTimer = 0;
    bankLiveTick = null;
  }

  function startBankLive(tick) {
    stopBankLive();
    bankLiveTick = tick;
    bankLiveTimer = window.setInterval(() => {
      if (panel !== "bank" || !dialog.open) { stopBankLive(); return; }
      if (bankLiveTick) bankLiveTick(getBusiness());
    }, 1000);
  }

  /* 자정이 지나면 어제까지의 매출을 확정해 저장한다 — 매출 관리를 열지 않아도 하루 기록이 남는다. */
  window.setInterval(() => {
    const business = getBusiness();
    if (!business) return;
    const seen = business.salesHistory?.dayStart?.date || "";
    if (seen === salesDateKey()) return;
    normalizeSalesHistory(business);
    onChange();
  }, 60_000);

  /* 1초마다 매출·현금 타일만 다시 쓴다 — 패널을 다시 그리지 않아 스크롤·초점이 흔들리지 않는다. */
  function startOwnerLive(tick) {
    stopOwnerLive();
    ownerLiveTick = tick;
    ownerLiveTimer = window.setInterval(() => {
      if (panel !== "owner-profile" || !dialog.open) { stopOwnerLive(); return; }
      if (ownerLiveTick) ownerLiveTick(getBusiness());
    }, 1000);
  }

  /* ---------------------------------------------------------
     세금 내역 창 — [세금 정산]을 마치면 바로, 또는 「세금 내역 보기」로 다시 연다.
     영수증 한 장(항목별 금액·합계·납부 전/후 현금)과 지난 정산 목록.
     --------------------------------------------------------- */
  function closeTaxReceipt() {
    if (taxModal.hidden) return;
    taxModal.hidden = true;
    const again = body.querySelector("[data-tax-settle]") || body.querySelector("[data-tax-see]");
    if (again && document.contains(again)) again.focus();
  }

  function openTaxReceipt(monthKey) {
    const business = getBusiness();
    const record = taxSettlementOf(business, monthKey) || taxHistoryOf(business)[0];
    if (!record) {
      update("아직 정산한 세금이 없습니다 · 「이번 달 세금」에서 세금 정산을 눌러 주세요");
      return;
    }
    renderTaxReceipt(business, record);
    taxModal.hidden = false;
    taxSheet.scrollTop = 0;
    taxClose.focus();
  }

  function taxDateTimeText(at) {
    const ms = Number(at) || 0;
    if (!ms) return "기록 없음";
    const date = new Date(ms);
    const two = value => String(value).padStart(2, "0");
    return (date.getMonth() + 1) + "/" + date.getDate() + " " + two(date.getHours()) + ":" + two(date.getMinutes());
  }

  /* 영수증 한 장 — 종이 질감 위에 항목·합계·현금 잔액을 순서대로 적는다. */
  function renderTaxReceipt(business, record) {
    taxContent.replaceChildren();

    const head = node("div", "", "tax-head");
    head.append(node("h3", "세금 내역", "tax-title"));
    head.append(node("p", taxMonthLabel(record.month) + "분 정산 영수증 · " + taxDateTimeText(record.at), "tax-sub"));
    taxContent.append(head);

    const receipt = node("div", "", "tax-receipt");
    const rowsBox = node("div", "", "tax-rows");
    for (const row of record.rows) {
      const line = node("div", "", "tax-row");
      line.setAttribute("data-tax-row", row.key || row.name);
      const left = node("div", "", "tax-row-name");
      left.append(node("b", row.name));
      if (row.note) left.append(node("small", row.note));
      line.append(left, node("span", formatWon(row.amount), "tax-row-amount"));
      rowsBox.append(line);
    }
    receipt.append(rowsBox);

    const total = node("div", "", "tax-total");
    total.append(node("span", record.rows.length + "항목 합계"), node("b", formatWon(record.total)));
    receipt.append(total);

    const cash = node("dl", "", "tax-cash");
    const cashRow = (label, value, cls) => {
      cash.append(node("dt", label));
      const dd = node("dd", value, cls || "");
      cash.append(dd);
    };
    cashRow("납부 전 현금", formatWon(record.cashBefore));
    cashRow("낸 세금", "-" + formatWon(record.total), "is-paid");
    cashRow("납부 후 현금", formatWon(record.cashAfter), "is-left");
    receipt.append(cash);
    receipt.append(node("p", "영수증 번호 " + record.month.replace("-", "") + "-" + String(record.rows.length).padStart(2, "0")
      + " · 한 달에 한 번 정산", "tax-stamp"));
    taxContent.append(receipt);

    /* 지난 정산 — 누르면 그 달 영수증으로 바뀐다. */
    const history = taxHistoryOf(business).filter(item => item.month !== record.month);
    if (history.length) {
      const section = node("section", "", "tax-history");
      const title = node("div", "", "tax-history-title");
      title.append(node("b", "지난 정산"), node("small", history.length + "건", ""));
      section.append(title);
      const list = node("div", "", "tax-history-list");
      for (const item of history) {
        const button = node("button", "", "tax-history-row");
        button.type = "button";
        button.setAttribute("data-tax-month", item.month);
        button.setAttribute("aria-label", taxMonthLabel(item.month) + " 정산 영수증 보기 · " + formatWon(item.total));
        button.append(node("b", taxMonthLabel(item.month)));
        button.append(node("small", taxDateTimeText(item.at) + " · " + item.rows.length + "항목"));
        button.append(node("span", formatWon(item.total), "tax-history-total"));
        button.addEventListener("click", () => {
          renderTaxReceipt(getBusiness(), item);
          taxSheet.scrollTop = 0;
        });
        list.append(button);
      }
      section.append(list);
      taxContent.append(section);
    }

    taxContent.append(node("p", "이번 달 합계를 한 달에 한 번 낼 수 있습니다 · 금액은 「이번 달 세금」과 같은 계산입니다", "tax-foot-note"));
  }

  /* ---------------------------------------------------------
     명물 장착 칸 — 명패 오른쪽, 초상 옆 한 칸 (현민 님 2026-12-15)
       "프로필 옆에 장착 아이템칸 만들어줘 영물 장착 칸으로"
       → 바로잡음 "내프로필이 아니고 점장이랑 직원 알바 캐릭터들"
     · 누르면 명패 아래로 보유 명물 목록(내가 만든 것만)이 펼쳐진다.
       모양은 장수·직원 프로필의 명물 시트(.famous-grid/.famous-cell)를 그대로 쓴다.
     · 장착 상태는 장수·직원과 똑같이 business.famousItems[그 사람 이름] 한 칸에 둔다.
       그래서 새로고침해도 그대로 남고, 명물 관리의 「장착 중인 명물」과
       프로필의 「보유 명물」 목록에도 그 이름이 그대로 뜬다.
     · 명물은 하나뿐 — 다른 사람이 들고 있던 것을 고르면 그 사람에게서 옮겨 온다.
     --------------------------------------------------------- */
  const staffRelicView = {open: false, grade: "전체", notice: "", focus: "",
    action: "staff-relic-slot", id: "staffRelicSheet", label: "명물 장착"};

  /* 그 사람이 지금 장착한 명물 — 없으면 null. */
  function relicItem(business, name) {
    if (!business || !name) return null;
    const map = business.famousItems;
    if (!map || typeof map !== "object") return null;
    return famousItemOf(map[name]) || null;
  }

  // 장착 창을 여는 순간과 실제로 선택하는 순간 모두 현재 등급을 확인한다.
  function blockStaffRelic(view, name) {
    if (view !== staffRelicView || canWearFamous(getBusiness(), name)) return false;
    view.open = false;
    view.notice = FAMOUS_PROMOTION_NOTICE;
    view.focus = '[data-action="' + view.action + '"]';
    refreshOpenPanel();
    return true;
  }

  /* 명패 오른쪽 칸 — 미장착이면 +, 장착 중이면 그 명물 그림에 등급 테두리. */
  function relicSlotColumn(view, business, name, gradeClass) {
    const item = relicItem(business, name);
    const grade = gradeClass || "normal";
    const col = node("div", "", "op-slot" + (item ? " is-filled" : ""));
    const btn = node("button", "", "op-slot-btn" + (item ? " is-filled g-" + grade : ""));
    btn.type = "button";
    btn.setAttribute("data-action", view.action);
    btn.setAttribute("aria-expanded", String(view.open));
    if (item) {
      const image = document.createElement("img");
      image.src = famousItemImage(item);
      image.alt = "";
      image.decoding = "async";
      btn.append(image);
      btn.setAttribute("aria-label", item.name + " · " + item.grade + " · "
        + (famousBonusText(item) || "능력치 보정 없음") + " · 눌러서 명물 바꾸기");
      btn.title = item.name + " · " + item.grade + "\n" + (famousBonusText(item) || "능력치 보정 없음")
        + "\n" + bondText(item, name);
    } else {
      btn.append(node("span", "+", "op-slot-plus"));
      btn.setAttribute("aria-label", name + " 님의 명물 장착 칸 · 보유 명물 목록 열기");
      btn.title = "명물 장착";
    }
    btn.addEventListener("click", () => {
      if (blockStaffRelic(view, name)) return;
      view.open = !view.open;
      view.notice = "";
      view.focus = view.open ? ".op-relic-sheet .famous-cell" : '[data-action="' + view.action + '"]';
      refreshOpenPanel();
    });
    col.append(btn, node("span", item ? item.name : "명물 장착", "op-slot-cap"));
    return col;
  }

  /* 장착한 명물의 효과 한 줄 — 명패 바로 아래, 장착 중일 때만. */
  function relicEffectLine(business, name) {
    const item = relicItem(business, name);
    if (!item) return null;
    const effect = node("p", "", "op-relic-effect");
    effect.append(node("b", "명물 효과"));
    effect.append(document.createTextNode(" · " + (famousBonusText(item) || "능력치 보정 없음")
      + " · " + bondText(item, name)));
    return effect;
  }

  /* 보유 명물 목록 — 내가 만든 것만. 고르면 바로 장착(다른 사람 것이면 옮겨 온다). */
  function relicSheet(view, business, name) {
    const current = relicItem(business, name);
    const owned = [...new Set(Array.isArray(business.craftedFamous) ? business.craftedFamous : [])]
      .map(famousItemOf).filter(Boolean);
    const sheet = node("section", "", "famous-sheet op-relic-sheet");
    sheet.id = view.id;
    sheet.setAttribute("aria-label", view.label);

    const head = node("div", "", "famous-sheet-head");
    const title = node("span", "", "famous-sheet-title");
    title.append(node("b", "명물 장착"));
    title.append(node("small", owned.length
      ? owned.length + "종 보유 · " + name + " 님에게 장착할 하나를 고르세요"
      : "아직 만든 명물이 없습니다"));
    const close = node("button", "닫기", "famous-sheet-close");
    close.type = "button";
    close.addEventListener("click", () => {
      view.open = false;
      view.focus = '[data-action="' + view.action + '"]';
      refreshOpenPanel();
    });
    head.append(title, close);
    sheet.append(head);

    if (owned.length) {
      const filters = node("div", "", "famous-filters");
      filters.setAttribute("role", "group");
      filters.setAttribute("aria-label", "명물 등급");
      /* 직원·점장 장착 시트도 일반 명물 66종만 보여 준다(스토리 등급 증거는 주인공 유품 칸). */
      for (const grade of ["전체", ...FAMOUS_GRADES.filter(value => value !== "스토리")]) {
        const chip = node("button", grade, "famous-filter");
        chip.type = "button";
        chip.setAttribute("data-op-grade", grade);
        chip.setAttribute("aria-pressed", String(view.grade === grade));
        chip.addEventListener("click", () => {
          view.grade = grade;
          view.focus = '.op-relic-sheet .famous-filter[data-op-grade="' + grade + '"]';
          refreshOpenPanel();
        });
        filters.append(chip);
      }
      sheet.append(filters);
    }

    if (current) {
      const off = node("button", "", "famous-unequip");
      off.type = "button";
      off.setAttribute("aria-label", current.name + " 장착 해제");
      off.append(node("b", "장착 해제"));
      off.append(node("small", current.name + " · " + current.grade));
      off.addEventListener("click", () => unequipRelic(view, name));
      sheet.append(off);
    }

    const list = owned.filter(item => view.grade === "전체" || item.grade === view.grade);
    if (list.length) {
      const grid = node("div", "", "famous-grid");
      for (const item of list) {
        const on = Boolean(current && current.owner === item.owner);
        const wearer = on ? name : famousWearerOf(business, item.owner);
        const cell = node("button", "", "famous-cell" + (on ? " on" : ""));
        cell.type = "button";
        cell.setAttribute("data-owner", item.owner);
        cell.setAttribute("aria-pressed", String(on));
        cell.setAttribute("aria-label", item.name + " · " + item.grade + " · "
          + (famousBonusText(item) || "능력치 보정 없음") + " · " + bondText(item, on ? name : "")
          + (on ? " · 장착 중" : wearer ? " · " + wearer + " 장착 중 · 눌러서 옮겨 장착" : " · 눌러서 장착"));
        cell.title = item.name + " · " + item.grade;
        const image = document.createElement("img");
        image.src = famousItemImage(item);
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        cell.append(image, node("span", item.name, "famous-cell-name"),
          node("em", item.grade, "item-grade g-" + famousGradeClass(item.grade)));
        cell.append(node("small", famousBonusText(item) || "능력치 보정 없음", "fim-bonus"));
        cell.append(bondLine(node, item, on ? name : ""));
        if (wearer && !on) cell.append(node("small", wearer + " 장착 중", "op-relic-wearer"));
        cell.addEventListener("click", () => equipRelic(view, name, item));
        grid.append(cell);
      }
      sheet.append(grid);
    } else {
      sheet.append(node("p", owned.length ? "이 등급의 명물이 없습니다."
        : "명물 관리에서 텃밭 수확물과 제작비로 명물을 만들 수 있습니다.", "famous-sheet-note"));
      if (!owned.length) {
        const go = node("button", "명물 관리 열기 · 만들기", "beta-action op-relic-go");
        go.type = "button";
        go.addEventListener("click", () => open("myeongmul"));
        sheet.append(go);
      }
    }
    /* 보유한 명물이 있을 때만 — 하나뿐이라 옮겨 온다는 안내 */
    if (owned.length) {
      sheet.append(node("p", "명물은 하나뿐입니다. 다른 사람이 들고 있던 명물을 고르면 이쪽으로 옮겨 옵니다.",
        "famous-sheet-note"));
    }
    return sheet;
  }

  /* 장착 — 명물 하나는 한 사람만. 다른 사람이 들고 있었으면 그 자리에서 넘겨받는다. */
  function equipRelic(view, name, item) {
    if (blockStaffRelic(view, name)) return;
    const live = getBusiness();
    normalizeFamousItems(live);
    if (!item || !live.craftedFamous.includes(item.owner)) return;
    const current = relicItem(live, name);
    if (current && current.owner === item.owner) {
      view.notice = "이미 " + item.name + " 을(를) 장착하고 있습니다.";
      view.focus = ".op-relic-sheet .famous-cell.on";
      refreshOpenPanel();
      return;
    }
    let from = "";
    for (const [who, whose] of Object.entries(live.famousItems)) {
      if (whose === item.owner && who !== name) {
        delete live.famousItems[who];
        if (!from) from = who;
      }
    }
    live.famousItems[name] = item.owner;
    view.open = false;
    view.notice = item.name + " 장착" + (from ? " · " + from + "에게서 옮겨 옴" : "");
    view.focus = '[data-action="' + view.action + '"]';
    refreshOpenPanel();
  }

  function unequipRelic(view, name) {
    const live = getBusiness();
    normalizeFamousItems(live);
    const was = relicItem(live, name);
    delete live.famousItems[name];
    view.open = false;
    view.notice = (was ? was.name + " " : "") + "장착을 해제했습니다.";
    view.focus = '[data-action="' + view.action + '"]';
    refreshOpenPanel();
  }

  /* 다시 그린 뒤 키보드 초점을 잃지 않게 — 누른 자리로 돌아간다.
     목록에서 골라 장착·교체·해제하면 목록이 닫히므로, 명패와 결과 한 줄이 보이도록
     창을 맨 위로 되돌린다(가로 화면처럼 창이 짧아도 이름표가 잘리지 않게). */
  function restoreRelicFocus(view, root) {
    const target = view.focus ? root.querySelector(view.focus) : null;
    view.focus = "";
    if (!target) return;
    target.focus({preventScroll: true});
    if (view.open) target.scrollIntoView({block: "nearest"});
    else {
      dialog.scrollTop = 0;
      /* 긴 목록이 걷힌 직후 한 프레임 뒤에 브라우저가 스크롤을 다시 맞추는 경우가 있어 한 번 더 올린다. */
      window.requestAnimationFrame(() => { if (dialog.open) dialog.scrollTop = 0; });
    }
  }

  /* ── 주인공 레벨·경험치 줄 (현민 님 2026-12-16 "주인공 레벨도 만들자") ────────
     숫자는 playerLevelInfo 한 곳에서만 나온다 — 상단 HUD와 이 줄과 점검이 같은 값을 본다. */
  function ownerLevelRow(business) {
    const info = playerLevelInfo(business);
    const line = node("div", "", "op-lv" + (info.maxed ? " is-max" : ""));
    line.setAttribute("aria-label", "주인공 Lv." + info.level
      + (info.maxed ? " · 최고 레벨" : " · 경험치 " + info.exp + " / " + info.need));
    line.append(node("b", "Lv." + info.level, "op-lv-chip"));
    const bar = node("div", "", "op-lv-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(info.maxed ? 1 : info.need));
    bar.setAttribute("aria-valuenow", String(info.maxed ? 1 : info.exp));
    const fill = node("i", "", "op-lv-fill");
    fill.style.width = info.percent.toFixed(1) + "%";
    bar.append(fill);
    line.append(bar);
    line.append(node("small", info.maxed ? "최고 레벨" : info.exp + " / " + info.need, "op-lv-num"));
    return line;
  }

  /* ── 주인공 전역 스탯 (현민 님 2026-12-19) ──────────────────────────────
     · 내 프로필의 레벨 줄 바로 아래에 5종 스탯 줄과 [스탯 고르기]·[스탯 재설정] 버튼.
     · 레벨업하면 레벨업 팝업 큐(SGBLevelPopupQueue)가 토스트 → 선택 창 순서로 하나씩 띄운다.
       2026-12-20 현민 님: "같은 창이 동시에 떠도 레벨업 관련 창은 맨 마지막에" — 다른 창이 열려 있으면
       모두 닫히고 잠깐 조용해진 뒤에 연다(큐는 파일 위 SGBLevelPopupQueue 참고).
       포인트는 5레벨마다 쌓이고 레벨업 알림 주기는 기존 5레벨을 유지한다.
     · 선택 창은 betaPanel과 별개의 <dialog class="ps-dialog">라 패널이 닫혀 있어도 뜬다.
     · 미분배 포인트가 여러 개(기존 세이브·재설정)면 고를 때마다 +1씩, 다음 후보 3개가 이어진다. */
  let statsResetConfirm = false;   // 내 프로필 [스탯 재설정] 두 번째 확인 칸을 열었는지
  let statsDialogSource = "";      // "levelup" | "load" | "profile" | "reset" | "manual"
  let statsDialogLast = "";        // 방금 고른 스탯 키 — 결과 줄에 보여 준다
  let statsDialogLastGain = 0;     // 방금 고른 스탯에 오른 포인트

  const statsDialog = node("dialog", "", "ps-dialog");
  statsDialog.id = "playerStatsDialog";
  statsDialog.setAttribute("aria-labelledby", "psTitle");
  const psShell = node("div", "", "ps-shell");
  const psHead = node("div", "", "ps-head");
  const psBadge = node("span", "", "ps-badge");
  const psTitle = node("h3", "", "ps-title");
  psTitle.id = "psTitle";
  const psSub = node("p", "", "ps-sub");
  psHead.append(psBadge, psTitle, psSub);
  const psCount = node("div", "", "ps-count");
  const psPicked = node("p", "", "ps-picked");
  psPicked.hidden = true;
  const psCards = node("div", "", "ps-cards");
  const psSummary = node("div", "", "ps-summary");
  const psFoot = node("div", "", "ps-foot");
  psShell.append(psHead, psCount, psPicked, psCards, psSummary, psFoot);
  statsDialog.append(psShell);
  document.body.append(statsDialog);

  statsDialog.addEventListener("click", event => {
    if (event.target === statsDialog) statsDialog.close();
  });

  /* 레벨업 팝업 큐의 스탯 선택 창 실행기 — 큐가 차례를 부르면 열고, 창이 닫힐 때 done()으로 다음 창을 잇는다.
     남은 포인트가 없으면(이미 배분) 창 없이 바로 다음으로 넘어간다. */
  SGBLevelPopupQueue.setStats(function (item, done) {
    const business = getBusiness();
    if (!business || !(playerStatsInfo(business).unallocated > 0)) { done(); return; }
    openStatsDialog(item && item.source ? item.source : "levelup");
    if (!statsDialog.open) { done(); return; }
    const onClose = () => {
      statsDialog.removeEventListener("close", onClose);
      done();
    };
    statsDialog.addEventListener("close", onClose);
  });

  /* 스탯을 고르거나 재설정한 뒤 — 저장·메인 HUD 레벨 배지·열린 패널을 함께 맞춘다. */
  function statsDialogAfterChange() {
    onChange();
    if (dialog.open && panel && renderers[panel]) render();
  }

  function renderStatsDialog() {
    const business = getBusiness();
    if (!business) return;
    const info = playerStatsInfo(business);
    const offer = info.unallocated > 0 ? ensurePlayerStatsOffer(business) : null;
    const gain = Math.min(PLAYER_STAT_STEP_POINTS, info.unallocated);
    psCards.replaceChildren();
    psSummary.replaceChildren();
    psFoot.replaceChildren();
    psBadge.textContent = statsDialogSource === "levelup" ? "LEVEL UP"
      : (statsDialogSource === "reset" ? "재분배" : "주인공 스탯");
    psBadge.className = "ps-badge" + (statsDialogSource === "levelup" ? " is-up" : "");
    psTitle.textContent = offer ? (statsDialogSource === "reset" ? "스탯을 다시 고르세요" : "주인공 스탯 선택")
      : "스탯 배분 완료";
    psSub.textContent = offer
      ? "Lv." + info.level + " · 5레벨마다 1포인트를 받습니다. 후보 3개 중 하나를 고르면 그 스탯이 +" + gain + " 오릅니다. 나머지 둘은 사라집니다."
      : "Lv." + info.level + " · 배분을 마쳤습니다. " + PLAYER_STAT_STEP_LEVEL + "레벨마다 스탯 포인트 1개를 받습니다.";
    const countMain = node("b", offer ? "남은 포인트 " + info.unallocated + "개" : "배분 " + info.allocated + " / " + info.total,
      "ps-count-main");
    const countSub = node("small", offer ? "배분 " + info.allocated + " / " + info.total
      : "모든 매장·모든 층 공통", "ps-count-sub");
    psCount.replaceChildren(countMain, countSub);
    if (statsDialogLast && PLAYER_STAT_BY_KEY[statsDialogLast]) {
      const def = PLAYER_STAT_BY_KEY[statsDialogLast];
      psPicked.hidden = false;
      psPicked.textContent = "방금 고름 — " + def.name + " +" + (statsDialogLastGain || PLAYER_STAT_STEP_POINTS)
        + " · Lv." + info.stats[def.key] + " · " + playerStatEffectText(def.key, info.stats[def.key]);
    } else {
      psPicked.hidden = true;
      psPicked.textContent = "";
    }
    if (offer) {
      for (const key of offer) {
        const def = PLAYER_STAT_BY_KEY[key];
        const count = info.stats[key] || 0;
        const next = count + gain;
        const card = node("button", "", "ps-card ps-" + key);
        card.type = "button";
        card.setAttribute("data-stat-pick", key);
        card.setAttribute("aria-label", def.name + " 고르기 · Lv." + count + " → Lv." + next
          + " · " + playerStatEffectText(key, next));
        card.append(node("span", def.tag + " · Lv." + count + " → Lv." + next, "ps-card-top"));
        card.append(node("b", def.name, "ps-card-name"));
        card.append(node("span", playerStatEffectText(key, next), "ps-card-eff"));
        card.append(node("span", "지금 " + playerStatEffectText(key, count), "ps-card-now"));
        card.addEventListener("click", () => pickStatsCard(key));
        psCards.append(card);
      }
      const later = node("button", "나중에 고르기", "ps-btn");
      later.type = "button";
      later.setAttribute("data-stats-close", "");
      later.addEventListener("click", () => statsDialog.close());
      psFoot.append(later);
    } else {
      const done = node("button", "확인", "ps-btn is-primary");
      done.type = "button";
      done.setAttribute("data-stats-close", "");
      done.addEventListener("click", () => statsDialog.close());
      psFoot.append(done);
    }
    /* 5종 합계 줄 — 지금 배분 상태를 한눈에(방금 고른 스탯은 강조). */
    const list = node("div", "", "ps-sum");
    for (const def of PLAYER_STATS) {
      const row = node("div", "", "ps-sum-row" + (def.key === statsDialogLast ? " is-last" : ""));
      row.setAttribute("data-ps-row", def.key);
      row.append(node("span", def.tag, "ps-sum-tag"), node("b", def.name, "ps-sum-name"),
        node("span", "Lv." + info.stats[def.key], "ps-sum-lv"),
        node("span", playerStatEffectText(def.key, info.stats[def.key]), "ps-sum-eff"));
      list.append(row);
    }
    psSummary.append(list);
  }

  function pickStatsCard(key) {
    let result; window.SGBEnergy.runAction(getBusiness(),"owner-profile",()=>{result=choosePlayerStat(getBusiness(),key);},onChange);
    if (!result || !result.ok) { renderStatsDialog(); return; }
    statsDialogLast = key;
    statsDialogLastGain = result.gain || 0;
    statsDialogAfterChange();
    renderStatsDialog();
  }

  function openStatsDialog(source = "manual") {
    const business = getBusiness();
    if (!business) return;
    statsDialogSource = source;
    statsDialogLast = "";
    statsDialogLastGain = 0;
    const info = playerStatsInfo(business);
    if (!(info.unallocated > 0)) return;
    ensurePlayerStatsOffer(business);
    onChange();   /* 방금 뽑은 3택1 후보를 저장본에 남긴다 — 새로고침해도 같은 선택지 */
    renderStatsDialog();
    if (!statsDialog.open) statsDialog.showModal();
    /* 자동(레벨업·시작)으로 연 스탯 창은 저장본당 이 한 번뿐 — 다음부터는 프로필에서 직접 연다. */
    if (statsDialog.open && (source === "levelup" || source === "load")) markStatsIntroPopupShown();
  }

  /* ── 자동 스탯 선택 창 1회 제한 (현민 님 2026-12-20) ─────────────────────
     "캐릭터 레벨 올라도 스텍 올리는 창은 처음에 한번만 띄우고 다음부터는 띄우지마"
     · business.player.statsIntroPopupShown 이 true 면 레벨업·시작 시 자동으로 열지 않는다.
     · 실제로 자동 창이 한 번 뜬 순간 true 로 저장한다(openStatsDialog 안).
     · 내 프로필 [스탯 고르기]·[스탯 재설정]처럼 사용자가 직접 여는 길은 그대로 둔다. */
  function statsIntroPopupShown(business) {
    const record = playerOf(business);
    return Boolean(record && record.statsIntroPopupShown === true);
  }
  function markStatsIntroPopupShown() {
    const business = getBusiness();
    const record = business ? playerOf(business) : null;
    if (!record || record.statsIntroPopupShown === true) return;
    record.statsIntroPopupShown = true;
    onChange();   /* 플래그를 저장본에 남긴다 */
  }

  /* 주인공 스탯 줄 — 내 프로필의 레벨 줄 아래. 「모든 매장 공통」을 제목 옆에 박아 점장 능력치와 구분한다. */
  function ownerStatsBlock(business) {
    const info = playerStatsInfo(business);
    const section = node("section", "", "op-sec op-pstats");
    const title = node("h4", "", "op-sec-title");
    title.append(node("span", "주인공 스탯"), node("small", "모든 매장 공통", "op-sec-count"));
    section.append(title);
    const bar = node("div", "", "op-pstats-bar");
    const counts = node("p", "", "op-pstats-sum");
    const nextStep = (Math.floor(info.level / PLAYER_STAT_STEP_LEVEL) + 1) * PLAYER_STAT_STEP_LEVEL;
    counts.append(node("b", info.allocated > info.total ? "기존 배분 " + info.allocated + "개" : "배분 " + info.allocated + " / " + info.total),
      node("small", info.unallocated > 0 ? "미분배 " + info.unallocated + "포인트"
        : (info.allocated > info.total ? "현재 레벨 기준 " + info.total + "포인트" : info.total ? "모두 배분 완료"
          : "Lv." + nextStep + "에서 " + PLAYER_STAT_STEP_POINTS + "포인트를 받습니다")));
    bar.append(counts);
    const actions = node("div", "", "op-pstats-actions");
    if (info.unallocated > 0) {
      const pickBtn = node("button", "스탯 고르기 · " + info.unallocated + "포인트", "op-pstats-btn is-pick");
      pickBtn.type = "button";
      pickBtn.setAttribute("data-stats-pick", "");
      pickBtn.addEventListener("click", () => openStatsDialog("profile"));
      actions.append(pickBtn);
    }
    const resetBtn = node("button", "스탯 재설정", "op-pstats-btn is-reset");
    resetBtn.type = "button";
    resetBtn.setAttribute("data-stats-reset", "");
    resetBtn.disabled = info.allocated <= 0;
    resetBtn.title = PLAYER_STAT_RESET.cost > 0
      ? "비용 " + PLAYER_STAT_RESET.cost + " · 배분한 스탯을 되돌리고 다시 고르기"
      : "배분한 스탯을 되돌리고 다시 고르기 · 비용 없음";
    resetBtn.addEventListener("click", () => {
      statsResetConfirm = true;
      message = "";
      render();
    });
    actions.append(resetBtn);
    bar.append(actions);
    section.append(bar);
    if (statsResetConfirm && info.allocated > 0) {
      const confirm = node("div", "", "op-pstats-confirm");
      confirm.append(node("p", info.allocated > info.total ? "초기화하면 기존 " + info.allocated + "포인트 중 " + (info.allocated - info.total) + "개가 사라지고 " + info.total + "개만 다시 배분할 수 있습니다." : "배분한 스탯 포인트 " + info.allocated
        + "개를 모두 되돌리고 다시 고르게 합니다. 레벨·경험치·유품은 그대로입니다.", "op-pstats-confirm-text"));
      const okBtn = node("button", "초기화", "op-pstats-btn is-danger");
      okBtn.type = "button";
      okBtn.setAttribute("data-stats-reset-ok", "");
      okBtn.addEventListener("click", () => {
        const result = resetPlayerStats(getBusiness());
        statsResetConfirm = false;
        if (!result.ok) {
          update(result.reason === "cost" ? "재설정 비용이 부족합니다" : "스탯을 재설정하지 못했습니다");
          return;
        }
        statsDialogLast = "";
        statsDialogLastGain = 0;
        statsDialogAfterChange();
        openStatsDialog("reset");
      });
      const cancelBtn = node("button", "취소", "op-pstats-btn");
      cancelBtn.type = "button";
      cancelBtn.setAttribute("data-stats-reset-cancel", "");
      cancelBtn.addEventListener("click", () => { statsResetConfirm = false; render(); });
      confirm.append(okBtn, cancelBtn);
      section.append(confirm);
    }
    const list = node("div", "", "op-pstats-list");
    for (const def of PLAYER_STATS) {
      const row = node("div", "", "op-pstat" + (def.key === statsDialogLast ? " is-last" : ""));
      row.setAttribute("data-pstat", def.key);
      row.append(node("span", def.tag, "op-pstat-tag"), node("b", def.name, "op-pstat-name"),
        node("span", "Lv." + info.stats[def.key], "op-pstat-lv"),
        node("span", playerStatEffectText(def.key, info.stats[def.key]), "op-pstat-eff"));
      list.append(row);
    }
    section.append(list);
    section.append(node("p", "주인공 스탯은 모든 매장·모든 층에 똑같이 걸립니다. 점장 능력치는 그 점장이 배치된 매장에만 걸립니다. " + PLAYER_STAT_STEP_LEVEL + "레벨마다 스탯 포인트 "
      + PLAYER_STAT_STEP_POINTS + "개를 받고, 한 번 고르면 +"
      + PLAYER_STAT_STEP_POINTS + " 오릅니다.",
      "op-pstats-note"));
    return section;
  }

  /* 레벨업 알림 — 이번 레벨업이 레벨 5의 배수(Lv.5·10·15…)를 넘었을 때만 알린다.
     2026-12-20 현민 님: "레벨업 관련 창은 맨 마지막에" — 알림 토스트와 스탯 선택 창을 한꺼번에 띄우지 않고
     레벨업 팝업 큐에 [토스트, 스탯 선택 창] 순서로 넣는다. 다른 창이 모두 닫힌 뒤에 하나씩 뜬다.
     2026-12-20 현민 님: "레벨이 올랐습니다 이문구만 쓰고 캐릭터 레벨 올라도 스텍 올리는 창은
     처음에 한번만 띄우고 다음부터는 띄우지마" — 토스트 문구는 "레벨이 올랐습니다." 한 줄만 쓰고,
     스탯 선택 창 자동 오픈은 저장본당 처음 한 번만(record.statsIntroPopupShown) 한다.
     중간 레벨업은 창을 띄우지 않는다(남은 포인트는 내 프로필 [스탯 고르기]로). */
  document.addEventListener("sgb-player-levelup", (event) => {
    const detail = event && event.detail ? event.detail : {};
    const rawLevels = Array.isArray(detail.levels) && detail.levels.length ? detail.levels : [detail.level];
    const reached = rawLevels.map(n => Math.round(Number(n) || 0))
      .filter(n => n > 0 && n % 5 === 0);
    if (!reached.length) return;
    SGBLevelPopupQueue.enqueue({kind: "toast", text: "레벨이 올랐습니다."});
    /* 스탯 선택 창 자동 오픈은 저장본당 처음 한 번만 — 두 번째 레벨업부터는 토스트만 띄운다. */
    const business = getBusiness();
    if (business && !statsIntroPopupShown(business)) {
      SGBLevelPopupQueue.enqueue({kind: "stats", source: "levelup"});
    }
  });

  /* 예전 저장본(레벨은 높은데 스탯이 없음)도 불러오자마자 고를 수 있게 한 번 줄 세운다.
     다른 창(가이드·은행 안내·퀘스트 완료 등)이 열려 있으면 모두 닫힌 뒤 큐가 맨 마지막에 연다.
     자동 스탯 창은 저장본당 한 번만 — 이미 한 번 떴으면(statsIntroPopupShown) 시작할 때도 열지 않는다. */
  function checkPendingStatsOnStart() {
    const business = getBusiness();
    if (!business) return;
    if (statsIntroPopupShown(business)) return;
    if (playerStatsInfo(business).unallocated <= 0) return;
    SGBLevelPopupQueue.enqueue({kind: "stats", source: "load"});
  }
  window.setTimeout(checkPendingStatsOnStart, 1200);

  /* ── 아버지의 유품 3칸 (현민 님 2026-12-16) ──────────────────────────────
     "주인공 영물은 3칸 만들어갖고 그 아버지 유품 있지?" · "그거를 하나씩 장착할 수 있게."
     · 잠긴 칸은 「미발견」, 발견했지만 미장착은 「+」, 장착은 그림 + 등급 테두리 — 기존 .op-slot 톤 그대로.
     · 장수·직원의 영물 칸(business.famousItems)과 저장 자리가 다르므로 서로 섞이지 않는다. */
  function ownerYupumBlock(business) {
    const state = yupumStateOf(business);
    const section = node("section", "", "op-sec op-yupum");
    const title = node("h4", "", "op-sec-title");
    title.append(node("span", "아버지의 유품"),
      node("small", state.unlocked + " / " + state.total, "op-sec-count"));
    section.append(title);
    const row = node("div", "", "op-slot-row");
    for (const slot of state.slots) row.append(yupumSlot(slot));
    section.append(row);
    const equipped = state.slots.filter(slot => slot.equipped);
    const bonusPercent = Math.round(yupumExpBonus(business) * 100);
    const note = node("p", "", "op-yupum-note");
    if (!state.unlocked) {
      note.textContent = "퀘스트를 진행하면 차례대로 발견됩니다 — 아직 찾은 유품이 없습니다.";
    } else if (!equipped.length) {
      note.textContent = "발견한 유품을 누르면 장착됩니다";
    } else {
      note.textContent = "장착 " + equipped.length + " / " + state.unlocked
        + (bonusPercent ? " · 경험치 획득 +" + bonusPercent + "%" : "");
    }
    /* 2026-12-18 — 녹음기는 봉인 상태로 지급되어 12장 이사회 장면 전에는 재생되지 않는다. */
    const recorder = evidenceRecorderState(business);
    if (recorder.acquired && recorder.sealed) {
      note.textContent += " · 마지막 녹음기 봉인 중 (13장 이사회에서 처음 재생)";
    }
    section.append(note);
    return section;
  }

  /* 유품 한 칸 — 칸 번호와 유품 번호가 같다(1번 칸 = 수첩 …). */
  function yupumSlot(slot) {
    const item = slot.item;
    const col = node("div", "", "op-slot" + (slot.equipped ? " is-filled" : "")
      + (slot.unlocked ? "" : " is-locked"));
    const btn = node("button", "", "op-slot-btn"
      + (slot.equipped ? " is-filled g-" + famousGradeClass(item.grade) : "")
      + (slot.unlocked ? "" : " is-locked"));
    btn.type = "button";
    btn.setAttribute("data-action", "yupum-slot-" + item.id);
    if (!slot.unlocked) {
      btn.disabled = true;
      btn.append(node("span", "?", "op-slot-plus"));
      btn.setAttribute("aria-label", (slot.index + 1) + "번 유품 칸 · 아직 발견하지 못했습니다");
      btn.title = "미발견";
    } else if (!slot.equipped) {
      btn.append(node("span", "+", "op-slot-plus"));
      btn.setAttribute("aria-label", item.name + " 장착 · " + item.grade + " · " + (item.found || ""));
      btn.title = item.name + " · " + item.grade + "\n" + (item.desc || "");
      btn.addEventListener("click", () => equipYupumSlot(item.id, true));
    } else {
      const image = document.createElement("img");
      image.src = yupumItemImage(item);
      image.alt = "";
      image.decoding = "async";
      btn.append(image);
      btn.setAttribute("aria-label", item.name + " · " + item.grade + " · 장착 중 · 눌러서 해제");
      btn.title = item.name + " · " + item.grade + "\n" + (item.desc || "");
      btn.addEventListener("click", () => equipYupumSlot(item.id, false));
    }
    /* 3번 마지막 녹음기 — 봉인 중이면 표시를 남긴다(12장 이사회 전에는 재생되지 않는다). */
    if (slot.unlocked && item.id === 3 && evidenceRecorderState(getBusiness()).sealed) {
      btn.setAttribute("data-sealed", "1");
      btn.title += "\n봉인 상태 — 13장 이사회에서 처음 재생됩니다";
    }
    col.append(btn, node("span", slot.unlocked ? item.name : "미발견", "op-slot-cap"));
    return col;
  }

  /* 다시 그린 뒤 키보드 초점을 잃지 않게 — 누른 칸으로 돌아간다. */
  let yupumFocus = "";
  function equipYupumSlot(id, on) {
    let result; window.SGBEnergy.runAction(getBusiness(),["owner-profile","myeongmul"],()=>{result=setYupumEquipped(getBusiness(),id,on);},onChange);
    if(!result)return;
    if (!result.ok) {
      if (result.reason === "locked") update("아직 발견하지 못한 유품입니다");
      return;
    }
    yupumFocus = '[data-action="yupum-slot-' + id + '"]';
    const bonusPercent = Math.round(yupumExpBonus(getBusiness()) * 100);
    update(result.item.name + (result.equipped ? " 장착" : " 해제")
      + (bonusPercent ? " · 경험치 획득 +" + bonusPercent + "%" : ""));
  }

  function renderOwnerProfile(business) {
    const saved = savedOwnerProfile();
    const hudName = document.getElementById("profileName")?.textContent || "";
    const name = (saved?.charName || hudName.replace(/\s*\(건물주\)\s*$/, "")).trim() || "건물주";
    const building = (getBuildingName() || saved?.buildingName || "내 건물").trim();
    const operations = ownerOperations(business);

    const wrap = node("div", "", "op-root");

    /* ---------- 1. 명패 ---------- */
    const hero = node("div", "", "op-hero");
    /* 초상 바로 밑에 작은 [옷장] 버튼 — 현민 님 2026-12-05 "얼굴 밑에로 하자. 바로 얼굴 밑에."
       명패 오른쪽 主 도장·이름표는 건드리지 않고, 초상 아래 한 줄만 붙인다. */
    const portrait = node("div", "", "op-portrait");
    portrait.append(ownerPortrait());
    const closetBtn = node("button", "", "op-closet");
    closetBtn.type = "button";
    closetBtn.setAttribute("aria-label", "내 옷장 열기 · 옷 갈아입기");
    closetBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
      + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8.4V6.3a2.1 2.1 0 1 0-2.1-2.1"/>'
      + '<path d="M12 8.4 3.9 13.6c-.9.6-.5 2 .6 2h14.9c1.1 0 1.5-1.4.6-2Z"/></svg>'
      + '<span>옷장</span>';
    closetBtn.addEventListener("click", () => open("closet"));
    portrait.append(closetBtn);
    hero.append(portrait);
    const id = node("div", "", "op-id");
    id.append(node("h3", name, "op-name"));
    const tags = node("div", "", "op-tags");
    /* 자리(건물주) 표시. 2026-12-13에는 내 캐릭터에 레벨을 두지 않았지만,
       2026-12-16 현민 님 "주인공 레벨도 만들자"로 주인공도 레벨을 쓴다 —
       아래 ownerLevelRow가 Lv.과 경험치 막대를 그린다. */
    tags.append(node("span", "건물주", "op-role"));
    const bldLine = node("p", "", "op-bld");
    const bldIcon = node("span", "", "op-bld-icon");
    bldIcon.setAttribute("aria-hidden", "true");
    bldIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      + 'stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 20.4V6.2l7-2.6v16.8"/>'
      + '<path d="M11.6 20.4V9.6l7.8 2.4v8.4"/><path d="M3.4 20.4h17.2"/>'
      + '<path d="M7.2 9.2h1.2M7.2 12.4h1.2M7.2 15.6h1.2M14.6 13.4h1.2M14.6 16.4h1.2"/></svg>';
    bldLine.append(bldIcon, node("span", building));
    id.append(tags, bldLine);
    const seal = node("span", "主", "op-seal");
    seal.setAttribute("aria-hidden", "true");
    hero.append(id, seal);
    wrap.append(hero);

    /* 주인공 레벨·경험치 줄과 아버지의 유품 3칸 — 명패 바로 아래 (현민 님 2026-12-16). */
    wrap.append(ownerLevelRow(business));
    wrap.append(ownerStatsBlock(business));
    wrap.append(ownerYupumBlock(business));

    const effectLine = relicEffectLine(business, name);
    if (effectLine) wrap.append(effectLine);

    /* ---------- 1-2. 내 캐릭터 소개 — 레벨 없이 사람을 설명하는 한 문단 ---------- */
    const intro = node("p", "", "op-desc");
    intro.textContent = name + " 님은 " + (operations.total
      ? operations.total + "곳의 매장을 직접 챙기는"
      : "빈 상가를 하나씩 채워 가는")
      + " 건물주입니다. 발주서와 장부를 끝까지 확인하고, 매장에 들를 때마다 직원에게 먼저 인사합니다."
      + " 손님 불평은 그 자리에서 듣고, 다음 날 인테리어 견적을 들고 오는 사람입니다.";
    wrap.append(intro);

    /* ---------- 2. 두 칸 — 왼쪽: 업종·매출·직원 / 오른쪽: 과거 이력 ---------- */
    const cols = node("div", "", "op-cols");
    const left = node("div", "", "op-col");
    const right = node("div", "", "op-col");

    const stats = node("div", "", "op-stats");
    const stat = (label, value, note) => {
      const tile = node("div", "", "op-stat");
      tile.append(node("small", label, "op-stat-label"));
      const amount = node("b", value, "op-stat-value");
      tile.append(amount);
      if (note) tile.append(node("span", note, "op-stat-note"));
      return {tile, amount};
    };
    const split = [];
    if (operations.floors.length) split.push("본 건물 " + operations.floors.length + "곳");
    if (operations.lots.length) split.push("부지 " + operations.lots.length + "곳");
    const opsTile = stat("운영 중인 업종", operations.total + "곳", split.join(" · ") || "아직 없음");
    const income = stat("5초당 정산 수익", formatWon(settlementAmount(business)), "본 건물 + 부지 합산");
    const revenue = stat("누적 총 매출", ownerWonShort(business.revenue), formatWon(business.revenue));
    const cash = stat("보유 현금", ownerWonShort(business.cash), formatWon(business.cash));
    stats.append(opsTile.tile, income.tile, revenue.tile, cash.tile);
    left.append(stats);

    /* ---------- 2-2. 내 자산 · 이번 달 세금 ----------
       현민 님 2026-12-13 — "내자산 얼마나 있는지 이번달 내야될 전기세 수도세 관리비
       소득세 내야될것들". 자산은 현금 + 건물·부지 감정가(buildingValue),
       비용은 매장 수·인테리어 단계·층수·이번 달 매출에서 monthlyCostBreakdown이 계산한다. */
    const moneySection = (heading, count) => {
      const section = node("section", "", "op-sec");
      const head = node("h4", "", "op-sec-title");
      head.append(node("span", heading), node("small", count, "op-sec-count"));
      section.append(head);
      const list = node("dl", "", "op-bills");
      section.append(list);
      return {section, list};
    };
    const billRow = (list, label, value, note, cls) => {
      list.append(node("dt", label));
      const dd = node("dd", value);
      if (cls) dd.classList.add(cls);
      if (note) dd.append(node("small", note));
      list.append(dd);
    };

    const assets = moneySection("내 자산", "현금 + 부동산");
    const cashNow = Math.max(0, Number(business.cash) || 0);
    const propertyValue = buildingValue(business);
    billRow(assets.list, "보유 현금", ownerWonShort(cashNow), formatWon(cashNow));
    billRow(assets.list, "건물·부지 평가액", ownerWonShort(propertyValue), "증축·인테리어 투자 반영");
    billRow(assets.list, "총자산", ownerWonShort(cashNow + propertyValue),
      formatWon(cashNow + propertyValue), "is-total");
    right.append(assets.section);

    const costs = monthlyCostBreakdown(business);
    const bills = moneySection("이번 달 세금", costs.monthLabel + " 합계 " + ownerWonShort(costs.total));
    for (const bill of costs.rows) {
      billRow(bills.list, bill.name, formatWon(bill.amount), bill.note, bill.key === "tax" ? "is-tax" : "");
    }
    billRow(bills.list, "합계", formatWon(costs.total),
      "전기·수도·관리비 " + monthDayLabel(costs.dueUtility) + " · 소득세 " + monthDayLabel(costs.dueTax), "is-total");

    /* ── 세금 정산 — 「이번 달 세금」 제일 아래 (현민 님 2026-12-13)
       누르면 보유 현금에서 합계가 실제로 빠지고, 곧바로 「세금 내역」 영수증이 뜬다.
       이미 낸 달이면 「이번 달 정산 완료」로 바뀌고 [세금 내역 보기]만 남는다. */
    const paidTax = taxSettlementOf(business);
    /* 관리비를 비서 정산창에서 먼저 냈으면 이 버튼은 나머지(전기·수도·소득세)만 낸다. */
    const paidManagement = managementSettlementOf(business);
    const taxDueNow = Math.max(0, costs.total - (paidManagement ? managementAmountOf(business) : 0));
    billRow(bills.list, "납부할 세금", formatWon(paidTax ? 0 : taxDueNow),
      paidManagement && !paidTax ? "관리비는 낸 상태" : "", "is-total");
    const taxBar = node("div", "", "op-tax");
    let taxButton = null;
    let taxNote = null;
    const payTaxNow = () => {
      const result = settleMonthlyTax(getBusiness());
      if (!result.ok) {
        if (result.reason === "cash") {
          update("현금이 부족합니다 · 세금 " + formatWon(result.total) + " 중 " + formatWon(result.need) + "이 모자랍니다");
        } else if (result.reason === "settled") {
          update(taxMonthLabel(result.monthKey) + " 세금은 이미 정산했습니다");
        } else {
          update("세금을 정산하지 못했습니다");
        }
        return;
      }
      update(taxMonthLabel(result.monthKey) + " 세금 " + formatWon(result.record.total) + " 정산 완료 · 보유 현금 "
        + formatWon(result.record.cashAfter));
      openTaxReceipt(result.monthKey);
    };
    if (paidTax) {
      const done = node("div", "", "op-tax-done");
      done.append(node("b", "✓ " + taxMonthLabel(paidTax.month) + " 정산 완료"));
      done.append(node("small", formatWon(paidTax.total) + " · " + taxDateTimeText(paidTax.at)));
      const see = node("button", "세금 내역 보기", "op-tax-btn is-see");
      see.type = "button";
      see.setAttribute("data-tax-see", paidTax.month);
      see.addEventListener("click", () => openTaxReceipt(paidTax.month));
      taxBar.append(done, see);
    } else {
      taxButton = node("button", "세금 정산 · " + formatWon(taxDueNow), "op-tax-btn");
      taxButton.type = "button";
      taxButton.setAttribute("data-tax-settle", "");
      taxButton.setAttribute("aria-label", costs.monthLabel + " 세금 " + formatWon(taxDueNow) + " 정산");
      taxButton.disabled = cashNow < taxDueNow;
      taxButton.addEventListener("click", payTaxNow);
      taxNote = node("small", cashNow < taxDueNow
        ? "보유 현금이 " + formatWon(taxDueNow - cashNow) + " 부족합니다"
        : (paidManagement ? costs.monthLabel + " 전기·수도·소득세를 냅니다 (관리비는 이미 냈습니다)"
          : costs.monthLabel + " 전기·수도·관리비·소득세를 한 번에 냅니다"), "op-tax-note");
      taxBar.append(taxButton, taxNote);
    }
    bills.section.append(taxBar);
    right.append(bills.section);
    const wages = monthlyWages(business);
    const payBox = moneySection("이번 달 급여", "지급 완료 " + formatWon(wages.paid));
    billRow(payBox.list, "미지급 " + wages.rows.length + "명", formatWon(wages.total), "점장·부점장·직원 합계");
    const payButton = node("button", wages.total ? "월급 지급 · " + formatWon(wages.total) :
      (wages.paid ? "이번 달 지급 완료" : "지급 대상 없음"), "op-tax-btn");
    payButton.type = "button";
    payButton.disabled = !wages.total || cashNow < wages.total;
    payButton.addEventListener("click", () => {
      const live = getBusiness();
      const due = monthlyWages(live);
      if (due.month !== wages.month || due.total !== wages.total) return update("급여 내역을 다시 확인해 주세요");
      const paid = payMonthlyWages(live);
      update(paid ? "월급 " + formatWon(paid) + " 지급 완료" : "지급 대상과 보유 현금을 확인해 주세요");
    });
    const payBar = node("div", "", "op-tax");
    payBar.append(payButton);
    payBox.section.append(payBar);
    right.append(payBox.section);

    const monthly = secretarySummary(business);
    const adBox = moneySection("이번 달 광고비", "합계 " + ownerWonShort(monthly.advertising));
    const model = activeInfluencer(business);
    if (model) billRow(adBox.list, "모델 월 광고료", formatWon(model.cost), model.name);
    billRow(adBox.list, "결제 완료", formatWon(monthly.advertising - monthly.ad), "모델 섭외·1회 협찬 포함");
    billRow(adBox.list, "납부할 광고비", formatWon(monthly.ad), monthly.ad ? "비서에게 납부" : "", "is-total");
    right.append(adBox.section);

    const summary = staffSummary(business);
    const alba = staffTotals(business).total;
    const crew = (Array.isArray(business.employees) ? business.employees.length : 0);
    const secretary = business.secretary && business.secretary.kind === "general" ? 1 : 0;
    const waiting = Math.max(0, crew - summary.managerCount - summary.viceCount - secretary);
    const staffTotal = summary.managerCount + summary.viceCount + alba + waiting;
    const staffCard = node("div", "", "op-staff");
    const staffHead = node("div", "", "op-staff-head");
    staffHead.append(node("b", "직원 총 " + staffTotal + "명", "op-staff-total"));
    staffHead.append(node("small", waiting ? "대기 " + waiting + "명 포함"
      : (staffTotal ? "전원 배치 완료" : "아직 채용 없음"), "op-staff-note"));
    staffCard.append(staffHead);
    const staffGrid = node("div", "", "op-staff-grid" + (waiting ? " is-four" : ""));
    const mini = (label, count) => {
      const cell = node("div", "", "op-mini");
      cell.append(node("b", String(count)), node("small", label));
      staffGrid.append(cell);
    };
    mini("점장", summary.managerCount);
    mini("부점장", summary.viceCount);
    mini("일반 직원", alba);
    if (waiting) mini("대기", waiting);
    staffCard.append(staffGrid);
    left.append(staffCard);

    const equippedItems = famousEquippedList(business);
    const owned = [...new Set([...(business.craftedFamous || []), ...equippedItems.map(e => e.item.owner)])]
      .map(famousItemOf).filter(Boolean);
    const relics = node("section", "", "op-sec");
    const relicTitle = node("h4", "", "op-sec-title");
    relicTitle.append(node("span", "보유 명물"), node("small", owned.length ? owned.length + "종" : "없음", "op-sec-count"));
    relics.append(relicTitle);
    if (owned.length) {
      const strip = node("div", "", "op-owned-grid");
      for (const item of owned) {
        const card = node("div", "", "op-owned-item");
        const thumb = node("span", "", "op-relic g-" + famousGradeClass(item.grade));
        const image = document.createElement("img");
        image.src = famousItemImage(item);
        image.alt = "";
        image.loading = "lazy";
        thumb.append(image);
        const wearers = equippedItems.filter(e => e.item.owner === item.owner).map(e => e.character);
        card.append(thumb, node("b", item.name), node("small", wearers.length ? wearers.join(" · ") + " 장착" : "미장착"));
        strip.append(card);
      }
      relics.append(strip);
    } else {
      relics.append(node("p", "보유한 명물이 없습니다. 명물 관리에서 제작할 수 있습니다.", "op-empty"));
    }

    /* 운영 업종 — 업종 이름 뱃지를 한 줄로 */
    const ops = node("section", "", "op-sec");
    const opsTitle = node("h4", "", "op-sec-title");
    opsTitle.append(node("span", "지금 하는 장사"), node("small", "총 " + operations.total + "곳", "op-sec-count"));
    ops.append(opsTitle);
    const chips = node("div", "", "op-chips");
    for (const floor of operations.floors) {
      const chip = node("span", "", "op-chip");
      chip.append(node("i", floor.floor + "F"), node("span", floor.name));
      chips.append(chip);
    }
    for (const lot of operations.lots) {
      const chip = node("span", "", "op-chip is-lot");
      chip.append(node("i", "부지"), node("span", lot.short));
      chips.append(chip);
    }
    if (chips.childElementCount) ops.append(chips);
    else ops.append(node("p", "아직 개업한 매장이 없습니다 — 건물 관리에서 빈 층을 채워 보세요.", "op-empty"));
    /* 업종 뱃지는 왼쪽 칸(매출 타일 아래, 직원 위)에 둔다. */
    left.insertBefore(ops, staffCard);

    /* 과거 이력 — 지금이 맨 위, 아래로 거슬러 올라가는 연대기 */
    const cv = node("section", "", "op-sec");
    const cvTitle = node("h4", "", "op-sec-title");
    cvTitle.append(node("span", "건물주가 되기까지"), node("small", "과거 이력", "op-sec-count"));
    cv.append(cvTitle);
    const list = node("ol", "", "op-cv");
    for (const entry of ownerCareer(business, operations)) {
      const item = node("li", "", "op-cv-item" + (entry.now ? " is-now" : ""));
      const card = node("div", "", "op-cv-card");
      const top = node("div", "", "op-cv-top");
      top.append(node("span", entry.era, "op-cv-era"), node("span", entry.meta, "op-cv-meta"));
      card.append(top, node("p", entry.title, "op-cv-title"), node("p", entry.desc, "op-cv-desc"));
      item.append(card);
      list.append(item);
    }
    cv.append(list);
    left.append(cv, relics);

    cols.append(left, right);
    wrap.append(cols);
    body.append(wrap);

    /* 유품 칸을 눌러 다시 그렸으면 그 칸으로 초점을 돌려준다. */
    if (yupumFocus) {
      const target = wrap.querySelector(yupumFocus);
      yupumFocus = "";
      if (target) target.focus({preventScroll: true});
    }

    /* 열려 있는 동안 숫자만 갱신 — 그리는 순서·높이는 그대로 둔다. */
    startOwnerLive(live => {
      income.amount.textContent = formatWon(settlementAmount(live));
      revenue.amount.textContent = ownerWonShort(live.revenue);
      revenue.tile.lastElementChild.textContent = formatWon(live.revenue);
      cash.amount.textContent = ownerWonShort(live.cash);
      cash.tile.lastElementChild.textContent = formatWon(live.cash);
      /* 자산·비용 줄도 같이 맞춘다 — 현금·매출이 계속 바뀌기 때문. */
      const cashValue = Math.max(0, Number(live.cash) || 0);
      const property = buildingValue(live);
      const assetDds = assets.list.querySelectorAll("dd");
      const setMoney = (dd, shortText, noteText) => {
        if (!dd) return;
        const note = dd.querySelector("small");
        if (dd.firstChild && dd.firstChild.nodeType === 3) dd.firstChild.textContent = shortText;
        if (note && noteText !== undefined) note.textContent = noteText;
      };
      setMoney(assetDds[0], ownerWonShort(cashValue), formatWon(cashValue));
      setMoney(assetDds[1], ownerWonShort(property));
      setMoney(assetDds[2], ownerWonShort(cashValue + property), formatWon(cashValue + property));
      payButton.disabled = !wages.total || cashValue < wages.total;
      const fresh = monthlyCostBreakdown(live);
      const billDds = bills.list.querySelectorAll("dd");
      fresh.rows.forEach((bill, index) => {
        const dd = billDds[index];
        if (!dd || !dd.firstChild) return;
        dd.firstChild.textContent = formatWon(bill.amount);
      });
      const totalDd = billDds[fresh.rows.length];
      const dueDd = billDds[fresh.rows.length + 1];
      /* 관리비를 따로 냈으면 남은 세금(전기·수도·소득세)만 한다 — 버튼 금액과 실제 차감이 같다. */
      const taxDueFresh = Math.max(0, fresh.total - (managementSettlementOf(live) ? managementAmountOf(live) : 0));
      if (dueDd) dueDd.textContent = formatWon(taxSettlementOf(live) ? 0 : taxDueFresh);
      if (totalDd && totalDd.firstChild) totalDd.firstChild.textContent = formatWon(fresh.total);
      const billHead = bills.section.querySelector(".op-sec-count");
      if (billHead) billHead.textContent = fresh.monthLabel + " 합계 " + ownerWonShort(fresh.total);
      /* 세금 정산 버튼의 금액·활성 여부도 같이 맞춘다 — 매출이 늘면 예상 소득세도 오른다. */
      if (taxButton) {
        taxButton.textContent = "세금 정산 · " + formatWon(taxDueFresh);
        taxButton.setAttribute("aria-label", taxDueFresh > 0
          ? fresh.monthLabel + " 세금 " + formatWon(taxDueFresh) + " 정산"
          : fresh.monthLabel + " 세금 정산");
        taxButton.disabled = cashValue < taxDueFresh;
        if (taxNote) {
          taxNote.textContent = cashValue < taxDueFresh
            ? "보유 현금이 " + formatWon(taxDueFresh - cashValue) + " 부족합니다"
            : (managementSettlementOf(live)
              ? fresh.monthLabel + " 전기·수도·소득세를 냅니다 (관리비는 이미 냈습니다)"
              : fresh.monthLabel + " 전기·수도·관리비·소득세를 한 번에 냅니다");
        }
      }
    });
  }

  /* ---------------------------------------------------------
     점장·직원·알바 상태창 (현민 님 2026-12-13)
     "점장이나 직원도 눌렀을때 레벨이나 상태창 나오게 해주고 점장은 눌렀을때
      상태창+ 운영중인 매장의 월매출도 같이 나오게"
     · 매장 안에서 그 사람을 누르거나, 직원 관리 명단의 얼굴·점장/부점장 카드를 누르면 연다.
     · 레벨은 내 캐릭터(사장)를 뺀 점장·부점장·직원·알바만 쓴다 — 일하는 사람만 5초마다 자란다.
     · 점장이면 아래에 그 매장의 이번 달 누적·월 예상 매출·순수익·목표와
       「고객 불평사항」(이번 주 악플러 N명 포함)을 붙인다.
     --------------------------------------------------------- */
  let statusTarget = "";
  /* 명패 사진이 SD로 바뀐 상태인지 — 레벨업으로 창을 다시 그려도 보던 화면이 그대로 남는다. */
  let statusSdView = false;
  let statusLiveTimer = 0;
  let statusLiveTick = null;

  function stopStatusLive() {
    if (statusLiveTimer) window.clearInterval(statusLiveTimer);
    statusLiveTimer = 0;
    statusLiveTick = null;
  }

  function startStatusLive(tick) {
    stopStatusLive();
    statusLiveTick = tick;
    statusLiveTimer = window.setInterval(() => {
      if (panel !== "staff-status" || !dialog.open) { stopStatusLive(); return; }
      if (statusLiveTick) statusLiveTick(getBusiness());
    }, 1000);
  }

  /* 한 사람의 상태창에 필요한 값을 모은다 — 명단·매장 카드·매장 안 클릭이 모두 이걸 쓴다. */
  function staffStatusInfo(business, name) {
    if (!business || !name) return null;
    /* 장수(점장 채용)면 초상·능력치가 있고, 일반 직원·알바는 SD 후보 정보를 쓴다.
       personOf는 모르는 이름에도 빈 객체를 돌려줘서 여기서는 직접 찾는다. */
    const person = CHARACTERS.find(entry => entry.name === name)
      || influencerRoster().find(entry => entry.name === name) || null;
    const candidate = candidateIndex().get(name) || null;
    const part = (partTimePool().find(entry => entry.name === name) || null)
      || (isPartTimeWorker(name) ? {name: name, partTime: true} : null);
    const rank = rankOf(business, name);
    const stores = staffableStoreList(business);
    const postStore = stores.find(store => store.manager === name || viceManagerOf(store) === name) || null;
    const named = namedStaffList(business).find(entry => entry && entry.name === name) || null;
    const floor = named ? Math.max(0, Math.floor(Number(named.floor) || 0)) : 0;
    const floorStore = floor ? business.floors[floor - 1] : null;
    const lotIndex = named ? lotOfPerson(named) : -1;
    const lotStore = lotIndex >= 0 && Array.isArray(business.lots) ? business.lots[lotIndex] || null : null;
    const store = postStore || (floorStore && storeIsOpen(floorStore) ? floorStore
      : (lotStore && lotBuildingDef(lotStore) ? lotStore : null));
    const employed = (Array.isArray(business.employees) && business.employees.includes(name))
      || Boolean(named);
    if (!employed && !postStore) return null;
    const label = postStore
      ? (postStore.manager === name ? "점장" : "부점장")
      : rankUpLabel(rankUpGradeOf(business, name));
    const record = staffLevelRecord(business, name);
    /* 능력치 구간을 정하는 자리 — 점장·부점장은 자리 그대로, 나머지는 알바/사원을 가른다.
       (등급이 오르면 RANK_UP.statAdd가 이 구간 위에 더해진다) */
    const gradeRank = rank === "manager" || rank === "vice" ? rank : (part ? "part" : "staff");
    /* 등급(알바·사원·대리·과장·사장)과 직책(점장·부점장)은 별개 축이다. */
    const grade = rankUpGradeOf(business, name);
    const postTitle = RANK_POST_TITLES[rank] || "";
    return {
      name, person, candidate, part, rank, gradeRank, grade,
      gradeTitle: rankUpLabel(grade), postTitle,
      store, floor, employed,
      working: Boolean(store), label, record,
      need: staffExpNeed(record.level),
      storeLabel: store ? storeLabelOf(business, store) : "",
      postLabel: postTitle || (store ? "근무" : "대기"),
    };
  }

  /* 그 사람의 매장 몫 — 이번 달 누적·월 예상·인건비·목표. 점장 상태창 위주로 쓴다. */
  function staffStoreMoney(business, store) {
    if (!business || !store) return null;
    /* 부지 상점은 층 매장과 다른 정산식(lotIncomeAmount)을 쓴다 — 점장 1명·직원 1명 기준. */
    const lotStore = isLotWorkStore(business, store);
    const tick = lotStore ? lotIncomeAmount(business, store)
      : (store.manager ? storeSalesAmount(business, store) : 0);
    const dayTicks = Number(REVENUE_DAY_TICKS) || 360;
    const perDay = tick * dayTicks;
    const monthEstimate = perDay * 30;
    const totalTick = Math.max(1, settlementAmount(business));
    const share = tick > 0 ? Math.min(1, tick / totalTick) : 0;
    const monthSoFar = Math.round(monthRevenueSoFar(business) * share);
    let payroll = 0;
    if (store.manager) payroll += salaryOf(business, store.manager);
    const vice = viceManagerOf(store);
    if (vice) payroll += salaryOf(business, vice);
    if (lotStore) {
      const lotIndex = (Array.isArray(business.lots) ? business.lots : []).indexOf(store);
      for (const person of staffOnLot(business, lotIndex)) payroll += salaryOf(business, person.name);
    } else {
      const index = (Array.isArray(business.floors) ? business.floors : []).indexOf(store);
      if (index >= 0) {
        for (const person of staffOnFloor(business, index + 1)) payroll += salaryOf(business, person.name);
      }
    }
    const runningCost = 150_000;
    const net = monthEstimate - payroll - runningCost;
    const target = Math.max(1, Math.round((monthEstimate * 1.1) / 10_000) * 10_000);
    return {tick, perDay, monthEstimate, monthSoFar, share, payroll, runningCost, net, target,
      progress: target ? Math.min(1, monthSoFar / target) : 0};
  }

  function staffCondition(business, name, store) {
    if (store && haterOfFloor(business, store)) return {label: "긴장", tone: "bad", note: "악플러 대응 중"};
    const morale = moraleOf(business, name);
    if (morale >= 0.12) return {label: "최상", tone: "good", note: "월급인상 +" + Math.round(morale * 100) + "%"};
    if (morale >= 0.04) return {label: "좋음", tone: "good", note: "사기 +" + Math.round(morale * 100) + "%"};
    if (morale > 0) return {label: "보통", tone: "normal", note: "사기 +" + Math.round(morale * 100) + "%"};
    return {label: "보통", tone: "normal", note: "월급인상 없음"};
  }

  /* 직급 값 — 2026-12-15부터는 저장된 승급 등급(1~5)을 그대로 쓴다.
     (급여 줄의 '×1.32' 같은 배율은 rankUpSalaryMul을 직접 읽으므로 지금은 상태창 코드가 안 부른다 —
      점검용·다른 화면이 쓸 때를 위해 남겨 둔다.) */
  function staffPayGrade(business, name) {
    return rankUpGradeOf(business, name);
  }

  /* ---------------------------------------------------------
     승급 카드 — 상태창의 「레벨·상태」 아래에 붙는다 (2026-12-15 현민 님)
     · 알바 → 사원 → 대리 → 과장 → 사장 사다리와 지금 등급, 등급이 오르면 달라지는 것(급여·능력치).
     · 세 조건(레벨 · 월급인상 누적 횟수 · 현금+시장 재료)을 한 줄씩 ✓/✗로 보인다 —
       버튼이 아직 안 뜰 때 무엇이 모자란지 여기서 보이게 한다.
     · 다 채웠으면 [승급하기]가 열리고, 재료는 [재료 사러 가기]로 시장(식자재 구입)에 간다.
     --------------------------------------------------------- */
  function rankUpCard(business, info) {
    const plan = rankUpPlan(business, info.name);
    const card = node("section", "", "sst-card sst-rank " + rankUpClass(plan ? plan.grade : 1));
    card.setAttribute("data-rank-card", info.name);
    const head = node("div", "", "sst-card-head");
    /* 이름은 「진급」 하나로 맞춘다 — 직원 관리 카드의 [진급]과 같은 사다리·같은 조건이다(2026-12-17). */
    head.append(node("b", "진급 · 등급"));
    /* 사다리 끝은 사람마다 다르다 — 일반 직원·장각은 사장(5)에서 끝나고 회장 칸 자체가 없다.
       남화노선만 회장(6)까지 보인다(2026-12-16). */
    const maxGrade = plan ? plan.max : RANK_UP.max;
    const ladderText = RANK_TITLES.slice(0, Math.min(RANK_TITLES.length, maxGrade)).join(" → ")
      + (maxGrade > RANK_TITLES.length ? " → " + rankUpLabel(maxGrade) : "");
    head.append(node("small", ladderText + " · " + rankUpLabel(maxGrade) + "이 맥시멈"));
    card.append(head);
    if (!plan) return card;

    /* 사다리 — 지금 등급은 진한 먹빛, 지나온 등급은 은빛, 남은 등급은 흐리게 */
    const ladder = node("div", "", "ru-ladder");
    for (let grade = 1; grade <= plan.max; grade += 1) {
      if (grade > 1) ladder.append(node("span", "→", "ru-arrow"));
      const step = node("span", rankUpLabel(grade), "ru-step " + rankUpClass(grade)
        + (grade === plan.grade ? " is-now" : (grade < plan.grade ? " is-done" : " is-next")));
      ladder.append(step);
    }
    card.append(ladder);

    const mulText = value => "×" + Number(value).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    const effect = node("p", "", "ru-effect");
    effect.append(node("b", "지금 " + rankUpLabel(plan.grade)));
    if (plan.post && plan.postMin) {
      effect.append(node("span", "· 직책 " + plan.post + " (" + rankUpLabel(plan.postMin) + "부터)"));
    } else if (plan.post) {
      effect.append(node("span", "· 직책 " + plan.post));
    }
    effect.append(node("span", "· 급여 " + mulText(plan.salaryMul) + (plan.statAdd ? " · 능력치 +" + plan.statAdd : "")));
    if (!plan.maxed) {
      const nextTitle = rankUpLabel(plan.next);
      effect.append(node("em", "→ " + nextTitle + rankUpParticle(nextTitle, "이", "가") + " 되면 급여 "
        + mulText(plan.nextSalaryMul) + (plan.nextStatAdd ? " · 능력치 +" + plan.nextStatAdd : "")));
    }
    card.append(effect);

    if (plan.maxed) {
      card.append(node("p", rankUpLabel(plan.grade) + " · 진급은 여기까지입니다(최고 등급). 여기서 더 오르지 않습니다.", "ru-max"));
      /* 최고 등급일 때도 버튼 자리를 비우지 않고 「최고 등급」으로 보여 준다. */
      const topActions = node("div", "", "ru-actions");
      const topBtn = node("button", "최고 등급", "ru-btn is-go");
      topBtn.type = "button";
      topBtn.disabled = true;
      topBtn.setAttribute("data-rank-max", info.name);
      topBtn.setAttribute("aria-label", info.name + " " + rankUpLabel(plan.max) + " · 최고 등급");
      topActions.append(topBtn);
      card.append(topActions);
      return card;
    }

    const req = plan.req;
    const list = node("ul", "", "ru-req");
    const row = (ok, label, value, note) => {
      const item = node("li", "", ok ? "is-ok" : "is-no");
      item.append(node("i", ok ? "✓" : "✗", "ru-tick"));
      item.append(node("span", label, "ru-label"));
      item.append(node("b", value, "ru-value"));
      if (note) item.append(node("small", note, "ru-note"));
      list.append(item);
    };
    row(plan.levelOk, "레벨", "Lv." + plan.level + " / Lv." + req.level);
    row(plan.raisesOk, "월급인상 누적", plan.raises + " / " + req.raises + "회");
    row(plan.cashOk, "현금", formatWon(plan.cash) + " / " + formatWon(req.cash));
    for (const item of plan.items) {
      row(item.have >= item.qty, "재료 · " + item.name, item.have + " / " + item.qty + "개", "시장 " + formatWon(item.unit) + "/개");
    }
    card.append(list);

    const missing = rankUpMissingLines(plan);
    card.append(node("p", missing.length
      ? "모자람: " + missing.join(" · ") + " · 재료는 시장 「장보기 목록」에서 그 줄을 누르면 그 좌판으로 갑니다."
      : "조건을 다 채웠습니다 · 진급하면 현금 " + formatWon(req.cash) + "과 재료가 빠져나갑니다.",
      "ru-missing" + (missing.length ? "" : " is-ready")));

    const actions = node("div", "", "ru-actions");
    const shop = node("button", "재료 사러 가기", "ru-btn");
    shop.type = "button";
    shop.setAttribute("data-rank-shop", info.name);
    shop.addEventListener("click", () => open("ingredient"));
    actions.append(shop);

    const go = node("button", plan.ready ? "진급하기" : "조건 미달", "ru-btn is-go");
    go.type = "button";
    go.disabled = !plan.ready;
    go.setAttribute("data-rank-go", info.name);
    go.setAttribute("aria-label", info.name + " " + rankUpLabel(plan.next) + " 진급"
      + (plan.ready ? "" : " · " + missing.join(" · ")));
    go.addEventListener("click", () => {
      const result = rankUpPromote(getBusiness(), info.name);
      if (!result.ok) {
        if(result.reason==="energy"){update("에너지가 부족합니다");return;}
        if (result.reason === "max") update("최고 등급입니다 · " + rankUpLabel(rankUpMaxGrade(info.name)) + "에서 더 오르지 않습니다.");
        else update("아직 조건이 모자랍니다 · " + rankUpMissingLines(result.plan).join(" · "));
        return;
      }
      update(info.name + " " + rankUpLabel(result.from) + " → " + rankUpLabel(result.to) + " 진급!"
        + " · 월급 " + formatWon(result.salaryBefore) + " → " + formatWon(result.salaryAfter)
        + " · 현금 " + formatWon(result.cash) + " 차감 · 재료 "
        + result.items.map(item => item.name + " " + item.qty + "개").join(", "));
    });
    actions.append(go);
    card.append(actions);
    return card;
  }

  /* 명패 사진 — 누르면 그 사람의 SD 캐릭터로 바뀐다.
     (현민 님 2026-12-15: "직원관리에서 사진 누르면 직원 프로필 먼저 보이고 프로필에서
      사진 눌렀을때 sd캐릭 보이게 해줄래?")
     · 사진(전신 프로필)을 한 번 누르면 SD 전신, 다시 누르면 원래 사진으로 돌아온다.
     · 장수는 assets/sd/{이름}.webp. 일반인은 후보 그림 자체가 SD(같은 파일)라서
       바뀔 그림이 없으니 누를 것도 두지 않는다.
     · SD 파일이 없는 사람(인플루언서 등)에게 빈 버튼이 생기지 않게, 그림이 실제로
       뜨는 것을 먼저 확인한 뒤에 누를 수 있게 만든다. */
  function statusPortrait(info, note) {
    const photo = node("div", "", "sst-photo");
    const base = node("div", "", "sst-photo-art");
    if (info.person) {
      const encoded = encodeURIComponent(info.person.name);
      const image = document.createElement("img");
      image.alt = info.person.name + " 프로필";
      image.decoding = "async";
      image.addEventListener("error", () => {
        if (image.dataset.fallback === "1") return;
        image.dataset.fallback = "1";
        missingFullPortraits.add(info.person.name);
        image.src = "assets/" + encoded + ".webp";
      });
      image.src = info.person.portraitImage || (missingFullPortraits.has(info.person.name)
        ? "assets/" + encoded + ".webp" : "assets/full/" + encoded + ".webp");
      base.append(image);
      /* 프로필 초상에도 SD 와 같은 액세서리 — 인물별 앵커(staff-accessory-anchors.js)로 겹친다 (2026-12-19) */
      if (window.SGBAccessories) window.SGBAccessories.attachImage(image, info.name);
    } else if (info.candidate && info.candidate.image) {
      const image = document.createElement("img");
      image.src = info.candidate.image;
      image.alt = info.name + " 얼굴";
      image.decoding = "async";
      base.append(image);
      /* 일반 직원·알바는 후보 그림 자체가 SD — SD 비율로 겹친다 */
      if (window.SGBAccessories) window.SGBAccessories.attachImage(image, info.name);
    } else {
      base.append(node("span", info.name.slice(0, 1), "sst-photo-fallback"));
    }
    photo.append(base);

    if (!info.person) return photo;
    const sdSrc = "assets/sd/" + encodeURIComponent(info.person.name) + ".webp";
    const probe = new Image();
    probe.addEventListener("error", () => { if (note) note.hidden = true; });
    probe.addEventListener("load", () => {
      const sd = document.createElement("img");
      sd.className = "sst-photo-sd";
      sd.alt = info.name + " SD 캐릭터";
      sd.decoding = "async";
      sd.hidden = !statusSdView;
      sd.src = sdSrc;
      const badge = node("span", statusSdView ? "사진" : "SD", "sst-photo-badge");
      const tap = node("button", "", "sst-photo-tap");
      tap.type = "button";
      tap.setAttribute("aria-label", info.name + (statusSdView ? " 원래 사진 보기" : " SD 캐릭터 보기"));
      tap.setAttribute("aria-pressed", String(statusSdView));
      tap.append(badge);
      tap.addEventListener("click", () => {
        const active = tap.getAttribute("aria-pressed") !== "true";
        statusSdView = active;
        sd.hidden = !active;
        base.hidden = active;
        photo.classList.toggle("is-sd", active);
        tap.setAttribute("aria-pressed", String(active));
        tap.setAttribute("aria-label", active
          ? info.name + " 원래 사진 보기" : info.name + " SD 캐릭터 보기");
        badge.textContent = active ? "사진" : "SD";
        /* 사진↔SD 전환으로 틀 크기가 바뀌므로 액세서리 레이어 자리를 다시 잡는다 */
        if (window.SGBAccessories) requestAnimationFrame(() => window.SGBAccessories.refreshAll());
      });
      base.hidden = statusSdView;
      photo.classList.toggle("is-sd", statusSdView);
      photo.append(sd, tap);
      /* SD 로 바꿔 보는 그림에도 같은 액세서리 (2026-12-19) */
      if (window.SGBAccessories) window.SGBAccessories.attachImage(sd, info.name);
    });
    probe.src = sdSrc;
    return photo;
  }

  /* ---------------------------------------------------------
     SD 액세서리 3칸 — 밀짚모자 · 둥근 안경 · 금 목걸이 (2026-12-19 현민 님)
     · 기본 상태는 미착용(빈 칸). 액세서리는 유료 아이템(잠금)이며,
       테스트 기간에는 두 스위치(TEST_ALL_LOOKS_OPEN · SHOP_TEST_FREE_UNLOCK)가
       모두 true 일 때만 전부 열린다 — staff-accessories.js.
     · 잠긴 칸에는 [구매] 버튼이 붙는다 — 결제 연동 전에는 SHOP_TEST_FREE_UNLOCK 이
       true 인 동안 테스트로 바로 지급(상점 shopBuy 와 같은 iap 저장칸).
     · 착용하면 매장 안 SD·상태창 SD 미리보기·프로필 초상·명단 얼굴 위에 같이 그려진다.
     --------------------------------------------------------- */
  /* 상태창 SD 미리보기에 넣을 그림 주소 — 장수는 SD(assets/sd/{이름}.webp),
     일반인·알바는 매장에서 서는 스프라이트를 그대로 쓴다. */
  function staffSdSource(business, info) {
    if (!info) return "";
    if (info.person) return info.person.sdImage || ("assets/sd/" + encodeURIComponent(info.name) + ".webp");
    const candidate = info.candidate || null;
    let sprite = candidate && candidate.sprite ? String(candidate.sprite) : "";
    if (!sprite) {
      const named = namedStaffList(business).find(entry => entry && entry.name === info.name) || null;
      sprite = named && named.sprite ? String(named.sprite) : "";
    }
    if (sprite) return /^(\.?\/)?assets\//.test(sprite) || /^https?:/.test(sprite) ? sprite : "assets/ambient/" + sprite;
    return (candidate && candidate.image) || "";
  }

  function staffAccessorySection(business, info) {
    const acc = window.SGBAccessories;
    if (!acc || !info || !info.name) return null;
    const wonPrice = price => "₩" + Number(price).toLocaleString("ko-KR");
    const section = node("section", "", "sst-card sst-accessory" + (acc.isLocked() ? " is-locked-head" : ""));
    section.setAttribute("data-staff-accessory", info.name);

    const head = node("div", "", "sst-card-head");
    head.append(node("b", "SD 액세서리"));
    head.append(node("small", acc.isLocked() ? "유료 아이템" : "테스트 기간 무료", "sst-acc-free"));
    section.append(head);

    const row = node("div", "", "sst-acc-body");
    const preview = node("div", "", "sst-acc-preview");
    const sdWrap = node("span", "", "sst-acc-sd");
    const src = staffSdSource(business, info);
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = info.name + " SD 캐릭터";
      img.decoding = "async";
      img.addEventListener("error", () => {
        sdWrap.replaceChildren(node("span", info.name.slice(0, 1), "sst-acc-noimg"));
      });
      sdWrap.append(img);
      acc.attach(sdWrap, info.name);
    } else {
      sdWrap.append(node("span", info.name.slice(0, 1), "sst-acc-noimg"));
    }
    preview.append(sdWrap);
    row.append(preview);

    const slots = node("div", "", "sst-acc-slots");
    const notice = node("p", "", "sst-acc-note");

    const paintNotice = () => {
      const now = acc.worn(business, info.name);
      if (now.length) notice.textContent = now.map(slot => slot.label + " " + slot.name).join(" · ")
        + " 착용 중 — SD·프로필 초상에 함께 보입니다";
      else if (acc.isLocked()) notice.textContent = "유료 액세서리입니다 · [구매] 후 칸을 누르면 착용됩니다";
      else notice.textContent = "칸을 누르면 바로 착용됩니다 · SD·프로필 초상에 함께 보입니다";
    };

    function buildSlots() {
      slots.replaceChildren();
      for (const slot of acc.SLOTS) {
        const wornNow = acc.worn(business, info.name).some(entry => entry.key === slot.key);
        const hasItem = Boolean(slot.item);
        const locked = !acc.isUnlocked(business, slot.key);
        const art = node("span", "", "acc-slot-art" + (hasItem ? "" : " is-empty"));
        if (hasItem) {
          const shape = document.createElement("i");
          shape.className = "acc acc-" + slot.shape;
          art.append(shape);
        } else {
          art.append(node("span", "—", "acc-slot-none"));
        }
        if (locked) {
          /* 잠긴 유료 칸 — [구매]로 연다 (2026-12-19 유료화) */
          const box = node("div", "", "acc-slot is-locked");
          box.setAttribute("data-acc-slot", slot.key);
          box.setAttribute("role", "group");
          box.setAttribute("aria-label", slot.label + " · 잠김 · " + slot.name + " " + wonPrice(slot.price));
          box.append(art, node("b", slot.label, "acc-slot-label"),
            node("small", "잠김 · " + wonPrice(slot.price), "acc-slot-state"));
          const buyBtn = node("button", "구매", "acc-slot-buy");
          buyBtn.type = "button";
          buyBtn.setAttribute("data-acc-buy", slot.key);
          buyBtn.setAttribute("aria-label", slot.name + " 구매 · " + wonPrice(slot.price)
            + (acc.canBuyFree() ? " · 테스트 기간에는 결제 없이 바로 해제" : ""));
          buyBtn.addEventListener("click", () => {
            const result = acc.buy(business, slot.key);
            if (!result.ok) {
              if (result.reason === "payment") update("결제 연동 준비 중입니다. 곧 구글 플레이 결제로 열립니다.");
              else if (result.reason === "owned") { buildSlots(); paintNotice(); }
              return;
            }
            update(slot.name + " 구매 완료 · 이제 칸을 눌러 착용할 수 있어요");
          });
          box.append(buyBtn);
          slots.append(box);
          continue;
        }
        const btn = node("button", "", "acc-slot");
        btn.type = "button";
        btn.setAttribute("data-acc-slot", slot.key);
        btn.classList.toggle("is-worn", wornNow);
        btn.classList.toggle("is-empty", !hasItem);
        btn.setAttribute("aria-pressed", String(wornNow));
        btn.disabled = !hasItem;
        btn.append(art, node("b", wornNow ? slot.name : slot.label, "acc-slot-label"),
          node("small", wornNow ? "착용 중 · 누르면 해제" : !hasItem ? "아직 없음" : "누르면 착용", "acc-slot-state"));
        btn.setAttribute("aria-label", info.name + " " + slot.label + " · "
          + (wornNow ? slot.name + " 착용 중 · 눌러서 해제" : !hasItem ? "아직 없음" : slot.name + " 착용하기"));
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          const result = acc.toggle(business, info.name, slot.key);
          if (!result.ok) return;
          acc.refreshAll();
          buildSlots();
          paintNotice();
          onChange();
        });
        slots.append(btn);
      }
    }

    buildSlots();
    row.append(slots);
    section.append(row, notice);
    paintNotice();
    return section;
  }

  function renderStaffStatus(business) {
    const info = staffStatusInfo(business, statusTarget);
    if (!info) {
      hideStatusChangeButton();
      title.textContent = "직원 상태창";
      body.append(node("p", "명단이나 매장에서 직원을 누르면 상태창이 열립니다.", "panel-status"));
      return;
    }
    title.textContent = info.label + " 상태창";
    syncStatusChangeButton(business, info);
    const root = node("div", "", "sst-root" + (info.rank === "manager" ? " is-manager" : ""));
    /* 승급 등급을 창 전체에 표시한다 — 명패 테두리·오라·이름 옆 배지가 이 클래스를 본다 */
    root.classList.add(rankUpClass(info.grade));
    root.setAttribute("data-rank-grade", String(info.grade));

    /* ---------- 1. 명패 — 얼굴 · 이름 · 자리 · 레벨 ---------- */
    const hero = node("div", "", "sst-hero");
    const photoNote = info.person
      ? node("p", "사진을 누르면 SD 캐릭터로 바뀝니다 · 다시 누르면 원래 사진", "sst-photo-note")
      : null;
    const portraitBox = statusPortrait(info, photoNote);
    portraitBox.classList.add(rankUpClass(info.grade));
    portraitBox.setAttribute("data-rank-grade", String(info.grade));
    hero.append(portraitBox);

    const idBox = node("div", "", "sst-id");
    idBox.append(node("h3", info.name, "sst-name"));
    /* 직책(점장·부점장)과 등급(알바~사장)을 한 줄에 — 예: "점장 · 대리 · 1층 편의점 · 근무 중" */
    const line = [info.postTitle, info.gradeTitle, info.storeLabel, info.working ? "근무 중" : "대기 중"]
      .filter(Boolean).join(" · ");
    idBox.append(node("p", line, "sst-sub"));
    const levelRow = node("div", "", "sst-level-row");
    const gradeBadge = node("span", rankUpLabel(info.grade), "sst-grade " + rankUpClass(info.grade));
    const topGradeTitle = rankUpLabel(rankUpMaxGrade(info.name));
    gradeBadge.title = "직급 " + rankUpLabel(info.grade) + " · " + RANK_TITLES[0] + "~" + topGradeTitle
      + " (" + topGradeTitle + "이 맥시멈)";
    levelRow.append(gradeBadge);
    const lvBadge = node("span", "Lv." + info.record.level, "sst-lv");
    levelRow.append(lvBadge);
    /* 2026-12-26 현민 님 — 레벨 바로 옆 [작물로 레벨업] 버튼. 직급·등급·배치 여부와 관계없이
       모든 직원 상태창에 붙는다(대기 인력 포함). 내 캐릭터(사장) 상태창인 owner-profile에는 붙지 않는다.
       최고 레벨이면 [최고 레벨]로 꺼 둔다. */
    const feedBtn = node("button", info.record.level >= STAFF_LEVEL.max ? "최고 레벨" : "작물로 레벨업", "sst-lv-feed");
    feedBtn.type = "button";
    feedBtn.setAttribute("data-level-feed", info.name);
    feedBtn.disabled = info.record.level >= STAFF_LEVEL.max;
    feedBtn.setAttribute("aria-label", info.name + (info.record.level >= STAFF_LEVEL.max
      ? " 최고 레벨" : " · 작물·식자재로 레벨 올리기"));
    feedBtn.addEventListener("click", event => {
      event.preventDefault();
      if (feedBtn.disabled) return;
      openStaffFeedDialog(info.name, feedBtn);
    });
    levelRow.append(feedBtn);
    const expNote = node("small", "", "sst-level-note");
    levelRow.append(expNote);
    idBox.append(levelRow);
    const expBar = node("div", "", "sst-exp");
    expBar.setAttribute("role", "progressbar");
    expBar.setAttribute("aria-label", "경험치");
    const expFill = node("i", "", "sst-exp-fill");
    const expText = node("small", "", "sst-exp-text");
    expBar.append(expFill);
    idBox.append(expBar, expText);
    hero.append(idBox);
    /* 명패 오른쪽 명물 장착 칸 — 점장·부점장·직원·알바 모두 같은 칸을 쓴다 (현민 님 2026-12-15).
       테두리 색은 그 사람이 든 명물의 등급(전설·희귀·일반)을 따른다. */
    const staffRelic = relicItem(business, info.name);
    hero.append(relicSlotColumn(staffRelicView, business, info.name,
      staffRelic ? famousGradeClass(staffRelic.grade) : "normal"));
    root.append(hero);
    if (photoNote) root.append(photoNote);

    /* 장착 중이면 명물 효과 한 줄, 그리고 장착·교체·해제 결과 한 줄 — 명패 바로 아래 */
    const staffEffect = relicEffectLine(business, info.name);
    if (staffEffect) root.append(staffEffect);
    if (staffRelicView.notice) {
      const relicNotice = node("p", staffRelicView.notice, "famous-notice op-relic-notice");
      relicNotice.setAttribute("role", "status");
      root.append(relicNotice);
    }
    /* 칸을 누르면 명패 아래로 펼치는 보유 명물 목록 */
    if (staffRelicView.open) root.append(relicSheet(staffRelicView, business, info.name));

    /* SD 액세서리 3칸 — SD 미리보기 그림 옆에 모자·안경·목걸이 (2026-12-19).
       프로필 초상과 같은 액세서리가 SD·초상 모두에 보인다. */
    const accessorySection = staffAccessorySection(business, info);
    if (accessorySection) root.append(accessorySection);

    if (!info.working) {
      root.append(node("p", "매장에 배치되지 않아 일하지 않고 있습니다 · 경험치는 매장에 나와 일할 때만 쌓입니다 (Lv." + info.record.level + " 유지)", "sst-idle-note"));
    }

    /* ---------- 2. 상태 — 능력치 · 컨디션 · 급여 ---------- */
    const stage = node("div", "", "sst-grid");
    const statsCard = node("section", "", "sst-card");
    /* 직급 구간에 앉힌 기본 능력치 + 레벨 보정 — 레벨이 오르면 막대도 같이 다시 그린다. */
    const baseStats = gradeStatsOf(info.name, info.gradeRank, info.person, info.grade);
    const drawStats = level => {
      const bonus = withFamousStats(staffLevelStatBonus(level), famousEquipped(business, info.name), info.name);
      const headRow = node("div", "", "sst-card-head");
      headRow.append(node("b", "능력치"));
      headRow.append(node("small", statBandText(info.gradeRank) + " · 레벨 +" + (staffLevelStatBonus(level).diligence || 0)));
      statsCard.replaceChildren(headRow, statBars({stats: baseStats}, bonus));
      const item = famousEquipped(business, info.name);
      if (item) statsCard.append(bondLine(node, item, info.name));
    };
    let drawnLevel = info.record.level;
    drawStats(drawnLevel);
    stage.append(statsCard);

    const statusCard = node("section", "", "sst-card");
    statusCard.append(node("b", "상태"));
    const condition = staffCondition(business, info.name, info.store);
    const rows = node("dl", "", "sst-rows");
    const row = (label, value, note, tone) => {
      rows.append(node("dt", label));
      const dd = node("dd", value);
      if (tone) dd.classList.add("is-" + tone);
      if (note) dd.append(node("small", note));
      rows.append(dd);
    };
    row("컨디션", condition.label, condition.note, condition.tone);
    row("월급", formatWon(salaryOf(business, info.name)),
      "급여 ×" + String(rankUpSalaryMul(info.grade)).replace(/0+$/, "").replace(/\.$/, "")
      + " · 월급인상 " + rankUpRaisesOf(business, info.name) + "회", "");
    row("근무지", info.storeLabel || "미배치", info.working ? "일하는 중" : "배치 대기", info.working ? "good" : "normal");
    const salesBonus = info.working && info.store ? staffLevelSalesBonus(business, info.store) : 0;
    const bonusText = (1 + salesBonus).toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
    row("레벨 보너스", salesBonus > 0 ? "매출 ×" + bonusText + " 기여" : "아직 없음",
      "Lv.1 대비 · 매장 매출에 반영", salesBonus > 0 ? "good" : "normal");
    statusCard.append(rows);
    stage.append(statusCard);
    root.append(stage);

    /* ---------- 2-2. 승급 — 알바 → 사원 → 대리 → 과장 → 사장 ---------- */
    root.append(rankUpCard(business, info));

    /* ---------- 3. 점장만 — 운영 중인 매장의 월매출 ---------- */
    let moneyRefs = null;
    if (info.rank === "manager" && info.store) {
      const money = staffStoreMoney(business, info.store);
      const section = node("section", "", "sst-card sst-sales");
      const head = node("div", "", "sst-card-head");
      head.append(node("b", "운영 중인 매장 월매출"));
      head.append(node("small", info.storeLabel));
      section.append(head);
      const tiles = node("div", "", "sst-tiles");
      const tile = (label, value, note) => {
        const box = node("div", "", "sst-tile");
        box.append(node("small", label), node("b", value));
        if (note) box.append(node("span", note));
        tiles.append(box);
        return box;
      };
      const sofar = tile("이번 달 누적", formatWon(money.monthSoFar),
        "매장 몫 · " + (money.share * 100).toFixed(1) + "%");
      void sofar;
      tile("월 예상 매출", formatWon(money.monthEstimate), "게임 하루 30분 × 30일");
      tile("월 순수익", formatWon(money.net), "인건비 " + formatWon(money.payroll) + " 제외");
      tile("5초 정산", formatWon(money.tick), "일 환산 " + formatWon(money.perDay));
      section.append(tiles);
      const goal = node("div", "", "sst-goal");
      const goalHead = node("div", "", "sst-goal-head");
      goalHead.append(node("span", "이번 달 목표 " + formatWon(money.target)));
      const goalPct = node("b", Math.round(money.progress * 100) + "%");
      goalHead.append(goalPct);
      const goalBar = node("div", "", "sst-goal-bar");
      const goalFill = node("i");
      goalFill.style.width = (money.progress * 100).toFixed(1) + "%";
      goalBar.append(goalFill);
      goal.append(goalHead, goalBar);
      section.append(goal);
      root.append(section);
      moneyRefs = {sofar: tiles.children[0].querySelector("b"), estimate: tiles.children[1].querySelector("b"),
        net: tiles.children[2].querySelector("b"), tick: tiles.children[3].querySelector("b"),
        goalPct, goalFill, share: tiles.children[0].querySelector("span")};
    }

    /* ---------- 4. 점장만 — 고객 불평사항 + 이번 주 악플러 (층 매장만) ---------- */
    let voiceRefs = null;
    if (info.rank === "manager" && info.store && !isLotWorkStore(business, info.store)) {
      const voices = node("section", "", "sst-card sst-voices");
      const head = node("div", "", "sst-card-head");
      head.append(node("b", "고객 불평사항"));
      const haters = haterWeeklyCount(business);
      const haterChip = node("span", "이번 주 악플러 " + haters + "명 등장", "sst-hater" + (haters ? " is-hot" : ""));
      head.append(haterChip);
      voices.append(head);
      const names = weeklyHaterNames(business);
      if (names.length) {
        voices.append(node("p", "이번 주 등장 · " + names.slice(0, 3).join(" · "), "sst-hater-names"));
      }
      const list = node("ul", "", "sst-voice-list");
      for (const voice of customerVoices(business, info.store)) {
        const item = node("li", "", "sst-voice is-" + (voice.tone || "normal"));
        item.append(node("span", voice.tag, "sst-voice-tag"), node("span", voice.text, "sst-voice-text"));
        list.append(item);
      }
      voices.append(list);
      voices.append(node("p", "이번 주 " + weekKeyOf().slice(5).replace("-", "/") + " 시작 주 · 매장 상태(인테리어·직원 수·재고·악플러)에 따라 달라집니다", "sst-voice-note"));
      root.append(voices);
      voiceRefs = {haterChip, names};
    }

    root.append(node("p", "진급(등급)은 위 카드에서, 월급인상은 직원 관리에서 할 수 있습니다 · 레벨은 일하는 동안 저절로 오릅니다", "sst-foot-note"));
    root.append(node("p", "등급이 오르면 기본 능력치도 함께 올라갑니다 — " + RANK_TITLES.join(" → "), "sst-foot-note"));
    body.append(root);

    /* 다시 그린 뒤 키보드 초점을 잃지 않게 — 명물 칸·목록을 누른 자리로 돌아간다. */
    restoreRelicFocus(staffRelicView, root);

    /* ---------- 1초마다 경험치·숫자만 다시 쓴다(스크롤·초점 유지) ---------- */
    const paint = live => {
      const fresh = staffStatusInfo(live, info.name);
      if (!fresh) return;
      const record = fresh.record;
      const need = fresh.need;
      lvBadge.textContent = "Lv." + record.level;
      const pct = record.level >= STAFF_LEVEL.max ? 100 : Math.min(100, (record.exp / need) * 100);
      expFill.style.width = pct.toFixed(1) + "%";
      expBar.setAttribute("aria-valuenow", String(Math.round(pct)));
      expText.textContent = record.level >= STAFF_LEVEL.max
        ? "최고 레벨 · EXP 최대"
        : "EXP " + record.exp + " / " + need + " · 다음 Lv." + (record.level + 1) + "까지 " + (need - record.exp);
      expNote.textContent = fresh.working ? "일하는 동안 저절로 오릅니다" : "배치 전에는 오르지 않습니다";
      { const maxedNow = record.level >= STAFF_LEVEL.max;
        const feedLabel = maxedNow ? "최고 레벨" : "작물로 레벨업";
        if (feedBtn.textContent !== feedLabel) feedBtn.textContent = feedLabel;
        if (feedBtn.disabled !== maxedNow) feedBtn.disabled = maxedNow; }
      /* 레벨이 오르면 능력치 막대·숫자도 함께 다시 그린다(레벨 보정이 붙으므로). */
      if (fresh.record.level !== drawnLevel) {
        drawnLevel = fresh.record.level;
        drawStats(drawnLevel);
      }
      if (moneyRefs && fresh.store) {
        const money = staffStoreMoney(live, fresh.store);
        moneyRefs.sofar.textContent = formatWon(money.monthSoFar);
        moneyRefs.estimate.textContent = formatWon(money.monthEstimate);
        moneyRefs.net.textContent = formatWon(money.net);
        moneyRefs.tick.textContent = formatWon(money.tick);
        moneyRefs.goalPct.textContent = Math.round(money.progress * 100) + "%";
        moneyRefs.goalFill.style.width = (money.progress * 100).toFixed(1) + "%";
        if (moneyRefs.share) moneyRefs.share.textContent = "매장 몫 · " + (money.share * 100).toFixed(1) + "%";
      }
      if (voiceRefs) {
        const haters = haterWeeklyCount(live);
        voiceRefs.haterChip.textContent = "이번 주 악플러 " + haters + "명 등장";
        voiceRefs.haterChip.classList.toggle("is-hot", haters > 0);
      }
    };
    paint(business);
    startStatusLive(paint);
  }

  /* ---------------------------------------------------------
     작물·시장 식자재로 레벨 올리기 창 (현민 님 2026-12-26)
     "레벨 옆에 … 버튼 하나를 만들어서. 버튼을 누르면 작물 중에 하나를 선택해 갖고 거기에 맞게 레벨을 올리게."
     + "시장에서 구매한 것도 레벨을 오를 수 있는데 레벨 [오르는] 건 작게 해줘."
     · 두 묶음 — 「텃밭 작물」(상추·고추·오이·토마토·배추·딸기 중 가진 것) /
       「시장 식자재」(INGREDIENTS 11종 중 보유 > 0인 것).
     · 한 줄을 누르면 그 작물·식자재 1개를 써서 경험치를 더하고, [전부 넣기]는 가진 만큼 넣어
       연속으로 올린다(Lv.20에서 멈추고 남은 것은 소모하지 않는다).
     · 레벨이 오르면 창 안 알림 줄에 "이름 Lv.N 달성!", 창을 닫으면 상태창 위 메시지에도 남는다.
     --------------------------------------------------------- */
  let staffFeedDialog = null;
  function closeStaffFeedDialog() {
    const cur = staffFeedDialog;
    staffFeedDialog = null;
    if (!cur) return;
    try { if (cur.sheet.open) cur.sheet.close(); } catch (error) { /* 무시 */ }
    if (cur.sheet.isConnected) cur.sheet.remove();
  }
  function staffFeedMessage(name, result) {
    if (result.levels > 0) {
      const text = result.fromLevel === result.toLevel
        ? "Lv." + result.toLevel : "Lv." + result.fromLevel + " → Lv." + result.toLevel;
      return name + " " + text + " 달성! (" + result.name + " " + result.used + "개 · +" + result.expGained + " EXP)"
        + (result.maxed ? " · 최고 레벨 도달" : "");
    }
    return result.name + " " + result.used + "개 사용 · +" + result.expGained
      + " EXP (EXP " + result.expNow + " / " + result.need + ")";
  }
  function openStaffFeedDialog(name, trigger) {
    if (staffFeedDialog || !name) return;
    if (!staffStatusInfo(getBusiness(), name)) return;
    const sheet = document.createElement("dialog");
    sheet.className = "sgf-dialog";
    sheet.setAttribute("data-feed-dialog", name);
    sheet.setAttribute("aria-label", name + " · 작물·식자재로 레벨 올리기");
    const head = node("div", "", "sgf-head");
    const titleWrap = node("div", "", "sgf-title-wrap");
    const subText = node("span", "", "sgf-sub");
    titleWrap.append(node("strong", "작물·식자재로 레벨 올리기", "sgf-title"), subText);
    const dismissX = node("button", "×", "sgf-close");
    dismissX.type = "button";
    dismissX.setAttribute("aria-label", "레벨 올리기 창 닫기");
    dismissX.addEventListener("click", () => sheet.close());
    head.append(titleWrap, dismissX);
    const lvRow = node("div", "", "sgf-lv");
    const lvChip = node("b", "Lv.1", "sgf-lv-chip");
    const lvBar = node("div", "", "sgf-bar");
    const lvFill = node("i");
    lvBar.append(lvFill);
    const lvText = node("small", "", "sgf-lv-text");
    lvRow.append(lvChip, lvBar, lvText);
    const flash = node("p", "", "sgf-flash");
    flash.setAttribute("role", "status");
    flash.setAttribute("aria-live", "polite");
    flash.hidden = true;
    const groups = node("div", "", "sgf-groups");
    const emptyNote = node("p", "가진 작물·식자재가 없어요 — 텃밭에서 수확하거나 시장에서 사 오세요", "sgf-empty");
    emptyNote.hidden = true;
    const note = node("p", "한 줄을 누르면 1개를 써서 그 경험치만큼 오릅니다 · [전부 넣기]는 가진 만큼 넣어 연속으로 올립니다 (최고 레벨 Lv." + STAFF_LEVEL.max + "에서 멈춤)", "sgf-note");
    const closeBtn = node("button", "닫기", "sgf-close-btn");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", () => sheet.close());
    sheet.append(head, lvRow, flash, emptyNote, groups, note, closeBtn);

    let leveledInSheet = false;

    function refresh() {
      const live = getBusiness();
      const info = staffStatusInfo(live, name);
      if (!info) { closeStaffFeedDialog(); return; }
      const record = info.record;
      const need = info.need || staffExpNeed(record.level);
      const maxed = record.level >= STAFF_LEVEL.max;
      subText.textContent = name + " · " + info.gradeTitle + (info.postTitle ? " · " + info.postTitle : "")
        + (info.working ? "" : " · 대기 중");
      lvChip.textContent = "Lv." + record.level;
      const pct = maxed ? 100 : Math.min(100, (record.exp / need) * 100);
      lvFill.style.width = pct.toFixed(1) + "%";
      lvText.textContent = maxed ? "최고 레벨 · EXP 최대"
        : "EXP " + record.exp + " / " + need + " · 다음 Lv." + (record.level + 1) + "까지 " + (need - record.exp);
      groups.replaceChildren();
      if (maxed) {
        groups.hidden = true;
        emptyNote.hidden = false;
        emptyNote.textContent = "최고 레벨(Lv." + STAFF_LEVEL.max + ")이에요 — 더 올릴 수 없어요";
        return;
      }
      const stock = staffFeedStock(live);
      const addGroup = (title, list) => {
        const sec = node("section", "", "sgf-group");
        const heading = node("h4", "", "sgf-group-title");
        heading.append(node("b", title), node("small", list.length + "종 보유"));
        sec.append(heading);
        const rows = node("div", "", "sgf-rows");
        for (const entry of list) {
          const row = node("div", "", "sgf-row");
          row.dataset.feedRow = entry.group + ":" + entry.key;
          const use = node("button", "", "sgf-use");
          use.type = "button";
          use.dataset.feedUse = entry.group + ":" + entry.key;
          use.setAttribute("aria-label", entry.name + " 1개 사용 · +" + entry.exp + " EXP");
          let icon;
          if (entry.group === "crop") {
            icon = document.createElement("img");
            icon.className = "sgf-ico";
            icon.alt = "";
            icon.decoding = "async";
            icon.src = entry.icon;
          } else {
            icon = node("span", "", "sgf-ico sgf-ico-market");
            icon.dataset.item = entry.key;
            icon.setAttribute("aria-hidden", "true");
          }
          use.append(icon, node("span", entry.name, "sgf-name"),
            node("span", "× " + entry.have, "sgf-have"), node("span", "+" + entry.exp + " EXP", "sgf-exp"));
          use.addEventListener("click", () => act(entry.group, entry.key, "one"));
          const all = node("button", "전부 넣기", "sgf-all");
          all.type = "button";
          all.dataset.feedAll = entry.group + ":" + entry.key;
          all.setAttribute("aria-label", entry.name + " " + entry.have + "개 전부 넣기");
          all.addEventListener("click", () => act(entry.group, entry.key, "all"));
          row.append(use, all);
          rows.append(row);
        }
        sec.append(rows);
        groups.append(sec);
      };
      const hasAny = stock.crops.length || stock.markets.length;
      groups.hidden = !hasAny;
      emptyNote.hidden = hasAny;
      emptyNote.textContent = "가진 작물·식자재가 없어요 — 텃밭에서 수확하거나 시장에서 사 오세요";
      if (hasAny) {
        addGroup("텃밭 작물", stock.crops);
        addGroup("시장 식자재", stock.markets);
      }
    }

    function act(group, key, mode) {
      const live = getBusiness();
      const result = feedStaffLevel(live, name, group, key, mode);
      if (!result.ok) {
        flash.hidden = false;
        flash.classList.remove("is-up");
        flash.classList.add("is-warn");
        if (result.reason === "max") flash.textContent = "최고 레벨(Lv." + STAFF_LEVEL.max + ")이에요 — 더 올릴 수 없어요";
        else if (result.reason === "stock") flash.textContent = "가지고 있는 게 없어요";
        else flash.textContent = "지금은 쓸 수 없어요";
        refresh();
        return;
      }
      const text = staffFeedMessage(name, result);
      flash.hidden = false;
      flash.classList.remove("is-warn");
      flash.classList.toggle("is-up", result.levels > 0);
      flash.textContent = text;
      message = text;
      if (result.levels > 0) leveledInSheet = true;
      onChange();
      if (panel === "staff-status" && dialog.open && typeof statusLiveTick === "function") {
        try { statusLiveTick(live); } catch (error) { /* 다음 틱에 */ }
      }
      refresh();
    }

    sheet.addEventListener("click", event => {
      event.stopPropagation();
      if (event.target === sheet) sheet.close();
    });
    sheet.addEventListener("close", () => {
      if (staffFeedDialog && staffFeedDialog.sheet === sheet) staffFeedDialog = null;
      sheet.remove();
      if (leveledInSheet && panel === "staff-status" && dialog.open) render();
      const back = document.querySelector('[data-level-feed="' + name.replace(/"/g, "") + '"]');
      if (back && back.isConnected) back.focus({preventScroll: true});
      else if (trigger && trigger.isConnected) trigger.focus({preventScroll: true});
    }, {once: true});
    document.body.append(sheet);
    staffFeedDialog = {sheet, name};
    try { sheet.showModal(); } catch (error) { sheet.setAttribute("open", ""); }
    refresh();
    try { dismissX.focus({preventScroll: true}); } catch (error) { /* 무시 */ }
  }

  /* 상태창 열기 — 매장 안 클릭·명단·점장 카드가 모두 부른다. */
  function openStatus(name) {
    if (!name) return false;
    const business = getBusiness();
    if (!staffStatusInfo(business, name)) return false;
    statusTarget = name;
    statusSdView = false;
    open("staff-status");
    return true;
  }

  /* 2026-12-26 현민 님 — 상태창 머리의 [점장 변경]·[부점장 변경]·[직원 변경].
     매장에 배치된 사람의 상태창에서만, 그 자리에 맞는 버튼 하나를 머리(닫기 옆)에 작게 띄운다.
     누르면 그 층 매장의 기존 자리 선택 시트(interior.js 의 점장·부점장 선택 · 직원 배치)를 연다. */
  let statusChangeBtn = null;
  function hideStatusChangeButton() {
    if (statusChangeBtn) statusChangeBtn.hidden = true;
  }
  function statusPostChange(business, info) {
    if (!business || !info || !info.store) return null;
    const store = info.store;
    const floors = Array.isArray(business.floors) ? business.floors : [];
    const index = floors.indexOf(store);
    if (index < 0 || !store.shop) return null;
    const floor = index + 1;
    if (store.manager === info.name) return {kind: "manager", floor: floor, label: "점장 변경"};
    if (viceManagerOf(store) === info.name) return {kind: "vice", floor: floor, label: "부점장 변경"};
    const named = namedStaffList(business).find(person => person && person.name === info.name);
    if (named && Number(named.floor) === floor) return {kind: "staff", floor: floor, label: "직원 변경"};
    return null;
  }
  function syncStatusChangeButton(business, info) {
    const form = dialog.querySelector(".panel-head form");
    if (!form) return;
    if (!statusChangeBtn) {
      statusChangeBtn = node("button", "", "sst-post-change");
      statusChangeBtn.type = "button";
      statusChangeBtn.setAttribute("data-status-post-change", "");
      statusChangeBtn.addEventListener("click", () => {
        const biz = getBusiness();
        const target = statusPostChange(biz, staffStatusInfo(biz, statusTarget));
        if (!target) return;
        hideStatusChangeButton();
        if (dialog.open) dialog.close();
        const interior = window.SGBInterior;
        if (!interior) return;
        if (target.kind === "staff") {
          if (typeof interior.openStaffPicker === "function") interior.openStaffPicker(target.floor);
        } else if (typeof interior.openPostPicker === "function") {
          interior.openPostPicker(target.floor, target.kind);
        }
      });
      form.prepend(statusChangeBtn);
    }
    const target = statusPostChange(business, info);
    if (!target) { statusChangeBtn.hidden = true; return; }
    statusChangeBtn.hidden = false;
    statusChangeBtn.textContent = target.label;
    statusChangeBtn.setAttribute("aria-label", info.name + " " + target.label);
  }

  /* ---------------------------------------------------------
     내 옷장 — 상의·하의 갈아입기 (현민 님 2026-12-05)
     "우측 메뉴에 제일 아래쪽에 '내 옷장' 하나 만들어 줘 갖고, 옷 갈아입을 수 있게 좀 해 줄래?"
     · 옷 그림은 새로 그리지 않는다 — 사장 생성 화면이 쓰는 같은 부품
       (assets/create/parts/cut/t/top_*.webp · bottom_*.webp)을 그대로 입힌
       썸네일(charSVG의 top/bottom crop)로 보여 준다.
     · 누르면 바로 갈아입고 저장된다. 화면마다 캐릭터를 따로 들고 있지 않고 모두
       index.html의 state.char 하나를 보므로, 프로필 초상·상단 얼굴·메인·사무실이 한 번에 바뀐다.
     --------------------------------------------------------- */
  const CLOSET_TABS = [
    {key: "top", label: "상의"},
    {key: "bottom", label: "하의"},
  ];
  /* 옷 이름은 사장 생성 화면(GROUPS)과 같은 이름을 그대로 쓴다. */
  const CLOSET_ITEMS = {
    m: {
      top: [
        {id: "suit", name: "정장"}, {id: "shirt", name: "셔츠"}, {id: "polo", name: "폴로 셔츠"},
        {id: "knit", name: "니트"}, {id: "hoodie", name: "오버핏 후드"}, {id: "train", name: "트레이닝 집업"},
        {id: "varsity", name: "바시티 재킷"}, {id: "padding", name: "패딩 조끼"},
        {id: "leather", name: "가죽 재킷"}, {id: "robe", name: "두루마기"},
      ],
      bottom: [
        {id: "slacks", name: "슬랙스"}, {id: "chino", name: "치노 팬츠"}, {id: "jeans", name: "청바지"},
        {id: "jogger", name: "트레이닝 팬츠"}, {id: "train", name: "트랙 팬츠"}, {id: "cargo", name: "카고 팬츠"},
        {id: "check", name: "체크 팬츠"}, {id: "wide", name: "와이드 팬츠"}, {id: "hanbok", name: "한복 바지"},
      ],
    },
    f: {
      top: [
        {id: "blazer", name: "정장 재킷"}, {id: "blouse", name: "블라우스"}, {id: "knit", name: "니트"},
        {id: "vest", name: "니트 조끼"}, {id: "ribbon", name: "리본 블라우스"}, {id: "cropped", name: "크롭 가디건"},
        {id: "denim", name: "데님 자켓"}, {id: "sweat", name: "맨투맨"}, {id: "cardigan", name: "가디건"},
        {id: "hoodie", name: "후드"}, {id: "trench", name: "트렌치"},
      ],
      bottom: [
        {id: "mini", name: "미니 스커트"}, {id: "slacks", name: "슬랙스"}, {id: "jeans", name: "청바지"},
        {id: "check", name: "체크 플리츠"}, {id: "denim", name: "데님 미니"}, {id: "overall", name: "멜방 치마"},
        {id: "pencil", name: "펜슬 스커트"}, {id: "pleats", name: "플리츠 스커트"}, {id: "wide", name: "와이드 팬츠"},
      ],
    },
  };

  function closetOwner() {
    const player = options.getPlayer ? options.getPlayer() : null;
    if (!player || !player.char) return null;
    return {char: player.char, gender: player.char.gender === "f" ? "f" : "m"};
  }

  // 옷장 전용. 정면과 같은 전신 파츠를 240 × 360 좌표에서 조합한다.
  function backView(c, front) {
    const f = c.gender === "f";
    const color = (f ? {
      blazer:"172545",blouse:"fff8eb",knit:"f3e9cd",vest:"e9d7ad",ribbon:"fff8ef",cropped:"e990a5",denim:"497da9",sweat:"bdbdc1",cardigan:"f6edd7",hoodie:"cf8fcd",trench:"c28750"
    } : {
      suit:"10285e",shirt:"8ac2f2",polo:"f9f9f5",knit:"e9d6b8",hoodie:"30302f",train:"e1e1df",varsity:"142144",padding:"354628",leather:"211e19",robe:"122a60"
    })[c.top] || "293952";
    const part = key => {
      const img = front.querySelector('[data-hero3d-layer="'+key+'"],[data-layer="'+key+'"]');
      if (!img) return "";
      const src = img.getAttribute("src").replace(/&/g,"&amp;").replace(/"/g,"&quot;");
      return '<image width="240" height="360" href="'+src+'" style="filter:'+(img.style.filter || "none")+'"/>';
    };
    const long = ["straight","wave","halfup","fringe","long","curl"].includes(c.hair);
    const length = long ? (f ? 134 : 106) : c.hair==="bob" ? 92 : f ? 75 : c.hair==="buzz" ? 83 : 93;
    const y = f ? 36 : 49, w = f ? 23 : 26;
    const hem = ({trench:215,robe:248,cropped:133,blazer:172,suit:200})[c.top] || (f?149:179);
    const panel = f ? `M96 86L111 79Q120 83 129 79L144 86Q135 114 138 133L143 ${hem}Q120 ${hem+4} 97 ${hem}L102 133Q105 110 96 86Z`
      : `M85 107L108 95Q120 99 133 95L154 106Q150 126 154 150L149 160L154 ${hem}Q124 ${hem+3} 92 ${hem}L95 153Q96 127 82 107Z`;
    const shoe = ({sneaker:"#e1ded6",run:"#8593a1",sandal:"#815846",slipper:"#b48a55",flats:"#dcc5ac",boots:"#392826",boot:"#69432a",chelsea:"#43332c"})[c.shoes] || "#28232a";
    const heels = (f ? [111,128] : [90,137]).map(x =>
      `<g transform="translate(${x} ${f?328:315}) scale(${f ? .59 : 1} ${f ? .55 : 1})">
        <path d="M-10 1Q0 5 10 1L12 23Q0 27-12 23Z" fill="${shoe}"/>
        <path d="M-10 1Q0 5 10 1L12 23Q0 27-12 23Z" fill="url(#coat-fold)"/>
        <path d="M-12 22Q0 25 12 22V27Q0 30-12 27Z" fill="${["sneaker","run"].includes(c.shoes)?"#eee":"#201d20"}"/>
        <path d="M0 6V20" stroke="#fff" opacity=".22"/></g>`).join("");
    const strands = Array.from({length:17},(_,i)=>{
      const x = 120+(i-8)*2.5;
      return `<path d="M${x} ${y-4}q${(i-8)*1.3} 17 ${(8-i)*.35} ${length-y-(long?2:Math.abs(i)*1.6)}" stroke="${i%3?"#fff":"#000"}" opacity="${i%3 ? .045 : .22}" fill="none"/>`;
    }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360" aria-hidden="true">
      <defs>
        <linearGradient id="coat-fold"><stop stop-opacity=".6"/><stop offset=".18" stop-opacity=".04"/><stop offset=".36" stop-color="white" stop-opacity=".11"/><stop offset=".55" stop-opacity=".08"/><stop offset=".83" stop-opacity=".19"/><stop offset="1" stop-opacity=".6"/></linearGradient>
        <radialGradient id="nape" cx=".37" cy=".2" r=".8"><stop stop-color="#392a24"/><stop offset=".46" stop-color="#281f20"/><stop offset="1" stop-color="#100d11"/></radialGradient>
        <clipPath id="rear-ankle"><rect width="240" height="${f?330:317}"/></clipPath>
        <clipPath id="rear-crown"><rect width="240" height="${y+3}"/></clipPath>
        <clipPath id="rear-body"><rect y="${f?75:91}" width="240" height="270"/></clipPath>
      </defs>
      <ellipse cx="120" cy="342" rx="50" ry="5" fill="#38220d" opacity=".21"/>
      <g clip-path="url(#rear-body)">${part("body")}</g><g clip-path="url(#rear-ankle)">${part("bottom")}</g>${part("top")}<g clip-path="url(#rear-ankle)">${part("shoes")}</g>${heels}
      <path d="${panel}" fill="#${color}"/><path d="${panel}" fill="url(#coat-fold)"/>
      <path d="M120 ${f?83:98}V${hem}M${f?"100 95Q120 101 140 95":"92 114Q120 121 150 114"}" fill="none" stroke="#000" opacity=".19"/>
      ${c.top==="hoodie"?'<path d="M96 92Q97 124 120 130Q143 123 144 92Z" fill="#'+color+'" stroke="#0004" stroke-width="2"/>':""}
      <path d="M${120-w} ${y}Q120 ${y-32} ${120+w} ${y}Q${120+w+2} ${length-4} ${long?147:129} ${length-3}Q120 ${length+2} ${long?93:111} ${length-3}Q${120-w-2} ${length-5} ${120-w} ${y}Z" fill="url(#nape)"/>
      ${strands}<g clip-path="url(#rear-crown)">${part("hair")}</g>
      ${["ponytail","braid"].includes(c.hair)?'<path d="M119 49Q144 62 128 127Q105 112 112 75Z" fill="url(#nape)"/>':""}
      ${["twin","hightwin"].includes(c.hair)?'<path d="M98 44Q81 67 91 111M142 44Q159 67 149 111" fill="none" stroke="#251c1b" stroke-width="13"/>':""}
    </svg>`;
  }

  function renderCloset() {
    const owner = closetOwner();
    if (!owner || !options.charSVG) {
      body.append(node("p", "아직 사장님 옷장을 열 수 없어요.", "panel-status"));
      return;
    }
    const styles = getStyles();
    const catalog = {...CLOSET_ITEMS[owner.gender]};
    for (const g of styles) if (!catalog[g.key]) catalog[g.key] = g.items;
    const extra = styles.find(g => g.key === "accessory");
    const salon = styles.filter(g => ["hair","face","beard","make"].includes(g.key));
    const wrap = node("div", "", "closet-root");

    const stage = node("div", "", "closet-stage");
    const head = node("div", "", "closet-head");
    const tabs = node("div", "", "closet-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "종류별 전체 보기");
    let expanded = null;
    [...CLOSET_TABS, extra].forEach(tab => {
      const btn = node("button", tab.label, "closet-tab");
      btn.type = "button";
      btn.dataset.closetTab = tab.key;
      btn.setAttribute("aria-haspopup", "dialog");
      btn.addEventListener("click", () => openCollection(tab));
      tabs.append(btn);
    });
    const wearing = node("p", "", "closet-wearing");
    wearing.setAttribute("aria-live", "polite");
    head.append(tabs, wearing);

    /* 거울 미리보기 존 — 2026-12-11 현민 님 "제일 윗면에 — 밑칸에 내 캐릭터가 나와서 거울
       보면서. 옷장에 있는 옷을 선택하면 옷이 바뀌는 걸로."
       창 위쪽에 높이를 고정한 미리보기(거울 + 전신 캐릭터)를 두고, 옷을 누를 때마다
       거울 속 캐릭터가 짧게 번쩍이며 그 옷으로 갈아입는다. 목록이 스크롤돼도 이 존은
       창 안에서 고정된다. */
    const mirror = node("div", "", "closet-mirror");
    mirror.innerHTML =
      '<div class="look-room"><div class="cm-frame" aria-hidden="true">'
      + '  <div class="cm-glass"><div class="cm-art"></div><i class="cm-shine"></i><i class="cm-floor"></i></div>'
      + '</div><div class="look-back"></div></div>'
      + '<div class="cm-side">'
      + '  <b class="cm-title">거울 앞</b>'
      + '  <div class="cm-wear">'
      + '    <div class="cm-row"><span>상의</span><b class="cm-top">—</b></div>'
      + '    <div class="cm-row"><span>하의</span><b class="cm-bottom">—</b></div>'
      + '  </div>'
      + '  <small class="cm-hint">옷을 누르면 거울 속 캐릭터가 바로 갈아입어요</small>'
      + '</div>';
    const mirrorArt = mirror.querySelector(".cm-art");
    const mirrorTop = mirror.querySelector(".cm-top");
    const mirrorBottom = mirror.querySelector(".cm-bottom");
    const salonBtn = node("button","미용실","salon-open");
    salonBtn.type = "button";
    salonBtn.addEventListener("click", () => openCollection(salon[0], true));
    mirror.querySelector(".cm-side").append(salonBtn);
    const back = mirror.querySelector(".look-back");
    wrap.append(mirror, head);

    const buildGrid = key => {
      const grid = node("div", "", "closet-grid");
      grid.id = "closetGrid-" + key;
      grid.dataset.tab = key;
      grid.addEventListener("click", event => {
        const card = event.target.closest(".closet-card");
        if (!card) return;
        const group = card.dataset.closetGroup;
        const id = card.dataset.closetItem;
        if (!group || !id) return;
        const changed = options.setCharPart ? options.setCharPart(group, id) : false;
        if (!changed) return;
        paint(true);
        const again = grid.querySelector('[data-closet-group="' + group + '"][data-closet-item="' + id + '"]');
        if (again) again.focus({preventScroll: true});
      });
      return grid;
    };
    const paneTop = node("section", "", "closet-pane is-top");
    const paneHeadTop = node("div", "", "closet-pane-head");
    const topCount = node("small", "", "");
    paneHeadTop.append(topCount);
    const gridTop = buildGrid("top");
    paneTop.append(paneHeadTop, gridTop);

    const paneBottom = node("section", "", "closet-pane is-bottom");
    const paneHeadBottom = node("div", "", "closet-pane-head");
    const bottomCount = node("small", "", "");
    paneHeadBottom.append(bottomCount);
    const gridBottom = buildGrid("bottom");
    paneBottom.append(paneHeadBottom, gridBottom);

    stage.append(paneTop, paneBottom);
    wrap.append(stage);
    body.append(wrap);

    function openCollection(tab, beauty=false) {
      if (expanded) return;
      const modal = node("dialog", "", "closet-collection");
      const title = beauty ? "미용실" : tab.label + " 전체";
      modal.setAttribute("aria-label", title);
      const bar = node("header", "", "collection-bar");
      const close = node("button", "닫기", "collection-close");
      close.type = "button";
      close.addEventListener("click", () => modal.close());
      const count = node("small");
      bar.append(node("strong", title), count, close);
      modal.append(bar, mirror);
      const filters = node("div","","salon-tabs");
      function show(entry) {
        const items = catalog[entry.key];
        count.textContent = items.length + (beauty || entry === extra ? "종" : "벌");
        const grid = buildGrid(entry.key);
        grid.id += "-all";
        grid.replaceChildren(...items.map(item => cardOf(entry.key,item)));
        if (expanded) expanded.grid.remove();
        expanded = {grid,key:entry.key};
        modal.append(grid);
        for (const b of filters.children) b.setAttribute("aria-pressed", String(b.dataset.key === entry.key));
      }
      if (beauty) {
        salon.forEach(entry => {
          const b = node("button",entry.label);
          b.type = "button";
          b.dataset.key = entry.key;
          b.addEventListener("click",()=>show(entry));
          filters.append(b);
        });
        modal.append(filters);
      }
      show(tab);
      modal.addEventListener("cancel", event => event.stopPropagation());
      modal.addEventListener("close", () => {
        expanded = null;
        wrap.prepend(mirror);
        modal.remove();
      }, {once:true});
      wrap.append(modal);
      modal.showModal();
    }

    function cardOf(key, item) {
      const worn = (owner.char[key] || "none") === item.id;
      const card = node("button", "", "closet-card" + (worn ? " is-on" : ""));
      card.type = "button";
      card.dataset.closetGroup = key;
      card.dataset.closetItem = item.id;
      card.setAttribute("aria-pressed", String(worn));
      card.setAttribute("aria-label", item.name + (worn ? " · 지금 입은 옷" : " · 이 옷 입기"));
      const cfg = Object.assign({}, owner.char);
      cfg[key] = item.id;
      const thumb = node("span", "", "closet-thumb");
      thumb.setAttribute("aria-hidden", "true");
      const crop = key === "accessory" ? (["silver","gold","leather"].includes(item.id) ? "top" : "face") : key;
      thumb.innerHTML = options.charSVG(cfg, {crop});
      card.append(thumb, node("span", item.name, "closet-name"));
      if (worn) card.append(node("span", "착용 중", "closet-on"));
      return card;
    }

    function paint(fadeMirror) {
      const tops = catalog.top || [];
      const bottoms = catalog.bottom || [];
      gridTop.replaceChildren(...tops.map(item => cardOf("top", item)));
      gridBottom.replaceChildren(...bottoms.map(item => cardOf("bottom", item)));
      if (expanded) {
        const {grid, key} = expanded;
        grid.replaceChildren(...catalog[key].map(item => cardOf(key, item)));
      }
      topCount.textContent = "상의  " + tops.length + "벌";
      bottomCount.textContent = "하의  " + bottoms.length + "벌";
      const names = CLOSET_TABS.map(entry => {
        const found = (catalog[entry.key] || []).filter(item => item.id === owner.char[entry.key])[0];
        return found ? found.name : "";
      }).filter(Boolean);
      wearing.textContent = "입고 있는 옷 — " + (names.join(" · ") || "없음");
      paintMirror(fadeMirror, names);
    }

    /* 거울 속 캐릭터 — 옷이 바뀌면 짧게 흔들려 새 옷으로 바뀐다(페이드 + 살짝 커졌다 돌아옴). */
    function paintMirror(fade, names) {
      if (!mirrorArt) return;
      const nameOf = (list, id) => (list.filter(i => i.id === id)[0] || {}).name || "—";
      if (mirrorTop) mirrorTop.textContent = nameOf(catalog.top || [], owner.char.top);
      if (mirrorBottom) mirrorBottom.textContent = nameOf(catalog.bottom || [], owner.char.bottom);
      mirrorArt.innerHTML = options.charSVG(owner.char, {frame:"full"});
      back.innerHTML = backView(owner.char, mirrorArt);
    }
    paint();
  }

  /* 2026-12-25 현민 님 — 텃밭 관리 '직원 자동 배치'를 눌렀을 때 빈 점장 자리는 있는데 넣을 수 있는
     대기 점장이 없으면 띄우는 확인 팝업. [닫기] → 팝업만 닫고 텃밭 관리 유지,
     [확인] → 팝업을 닫고 점장 채용(점장 뽑기) 화면을 연다. */
  function showGardenNoManagerPopup() {
    const prev = dialog.querySelector(".gd-nomgr-backdrop");
    if (prev) prev.remove();
    const backdrop = document.createElement("div");
    backdrop.className = "gd-nomgr-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "gdNoMgrTitle");
    const pop = document.createElement("div");
    pop.className = "gd-nomgr-pop";
    const badge = document.createElement("span");
    badge.className = "gd-nomgr-badge";
    badge.textContent = "텃밭 직원";
    const title = document.createElement("h3");
    title.className = "gd-nomgr-title";
    title.id = "gdNoMgrTitle";
    title.textContent = "현재 자동배치할 점장이 없습니다.";
    const line = document.createElement("p");
    line.className = "gd-nomgr-line";
    line.textContent = "새로 점장을 모집 하겠습니까?";
    const actions = document.createElement("div");
    actions.className = "gd-nomgr-actions";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "gd-nomgr-btn is-close";
    closeBtn.textContent = "닫기";
    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "gd-nomgr-btn is-ok";
    okBtn.textContent = "확인";
    const dismiss = () => {
      backdrop.remove();
      try { const autoBtn = dialog.querySelector(".gd-auto"); if (autoBtn) autoBtn.focus({ preventScroll: true }); } catch (error) { /* 무시 */ }
    };
    closeBtn.addEventListener("click", dismiss);
    okBtn.addEventListener("click", () => {
      backdrop.remove();
      if (panel === "garden" && dialog.open) open("hire");
    });
    backdrop.addEventListener("click", event => { if (event.target === backdrop) dismiss(); });
    actions.append(closeBtn, okBtn);
    pop.append(badge, title, line, actions);
    backdrop.append(pop);
    dialog.append(backdrop);
    try { closeBtn.focus({ preventScroll: true }); } catch (error) { /* 무시 */ }
    return backdrop;
  }

  function gardenActions(business) {
    const waiting = () => {
      const names = new Set();
      return staffRoster(business).filter(entry => {
        if (!entry.waiting || entry.name === business.secretary?.name || names.has(entry.name)) return false;
        names.add(entry.name);
        return true;
      }).map(entry => ({name: entry.name, kind: entry.character ? "manager" : "staff",
        image: entry.character ? "assets/sd/" + encodeURIComponent(entry.name) + ".webp" : entry.image}));
    };
    /* 밭 칸 — business.gardenBeds × ECONOMY.gardenBedsMax (2열 × 4행, 2026-12-16 현민 님).
       앞에서부터 차례로 채우고, 보유하지 않은 칸은 밭이 없는 빈 터다. */
    const readBeds = () => gardenBedSlots(business).map((bed, index) => ({index, owned: bed.owned, kind: bed.owned ? bed.kind : ""}));
    const ownedCount = () => gardenOwnedBeds(business);
    const bedOfOwned = i => Number.isInteger(i) && gardenBedSlots(business)[i]?.owned === true;
    /* 한 조 2명(경운기·밭일)이 밭 4칸을 맡는다 — 모자라면 자동 심기·수확을 켜지 않는다. */
    const readCrew = () => {
      const choices = waiting();
      const byName = new Map(choices.map(entry => [entry.name, entry]));
      const slots = Array.isArray(business.gardenWorkers) ? business.gardenWorkers : [];
      const assigned = [];
      for (let i = 0; i < GARDEN_TEAM_SIZE * 2; i += 1) {
        const name = slots[i];
        const want = (i % 4) < 2 ? "manager" : "staff";
        const hit = name && byName.get(name);
        assigned.push(hit && hit.kind === want && !assigned.includes(name) ? name : "");
      }
      const need = gardenTeamNeed(business);
      const staff = assigned.filter(Boolean).length;
      const have = [0, 4].filter(i => assigned[i] && assigned[i + 1]).length;
      const ready = [0, 4].map(i => Boolean(assigned[i] && assigned[i + 1]));
      return {choices, assigned, need, ready,
        staffNeed: need * 2, staffHave: staff,
        teams: {need, have},
        canAuto: ready.some(Boolean)};
    };
    /* 텃밭 밭 8칸의 작물 — 2026-12-16 현민 님
       business.gardenPlots = [{crop, plantedAt} | null] × ECONOMY.gardenBedsMax.
       기존 세이브에 없어도 빈 밭으로 읽고, 심기·수확은 onChange로 저장한다.
       수확은 식자재 창고(business.pantry.veg)에 쌓는다 — 시장에서 사는 '채소·과일'과 같은 칸.
       밭을 사지 않은 칸은 작물이 없어도 null로 읽는다(밭이 없는 빈 터). */
    const readPlots = () => gardenBedSlots(business).map((bed, i) => {
      const list = Array.isArray(business.gardenPlots) ? business.gardenPlots : [];
      const plot = list[i];
      if (!bed.owned) return null;
      return plot && typeof plot === "object" && typeof plot.crop === "string" && Number.isFinite(Number(plot.plantedAt))
        ? {crop: plot.crop, plantedAt: Number(plot.plantedAt)}
        : null;
    });
    /* 심고 거둘 수 있는 칸 = 내가 산·빌린 칸 */
    const plotUsable = i => bedOfOwned(i);
    const plantPlot = (i, crop) => {
      const max = gardenBedSlots(business).length;
      if (!(i >= 0 && i < max) || typeof crop !== "string" || !crop) return {ok: false, reason: "plot"};
      if (!bedOfOwned(i)) return {ok: false, reason: "bed"};
      const list = readPlots();
      if (list[i]) return {ok: false, reason: "planted"};
      /* 2026-12-26 현민 님 — 씨를 뿌릴 때마다 품종별 씨앗값을 현금에서 뗀다. 모자라면 아무것도 바꾸지 않는다(에너지도 빼기 전에 검사). */
      const cost = gardenSeedCost(crop);
      if (!(cost > 0)) return {ok: false, reason: "crop"};
      const cash = Math.max(0, Math.round(Number(business.cash) || 0));
      if (cash < cost) return {ok: false, reason: "cash", cost, cash, need: cost - cash};
      if(!window.SGBEnergy.payAction(business,"garden"))return {ok:false,reason:"energy"};
      business.cash = cash - cost;
      recordGardenSeedCost(business, crop, cost);
      list[i] = {crop: crop, plantedAt: Date.now()};
      business.gardenPlots = list;
      onChange();
      return {ok: true, cost, cashAfter: business.cash};
    };
    /* 근처 땅의 밭칸 목록 — 텃밭 화면이 밭 타일을 그릴 때 쓴다(원래 4칸은 장면 안에 있다).
       아직 안 산·안 빈 땅은 타일로 그리지 않는다 — 내가 가진 땅만 보인다. */
    const readLand = () => {
      const out = [];
      for (const land of NEARBY_LANDS) {
        const status = nearbyLandStatus(business, land);
        if (status.state === "none") continue;
        const usable = status.state === "owned" || status.state === "leased";
        for (let i = 0; i < land.plots; i++) {
          out.push({
            index: nearbyLandBedIndex(land.id, i + 1),
            landId: land.id,
            landName: land.name,
            plotNo: i + 1,
            kind: land.kind,
            owned: status.state === "owned",
            usable: usable,
            until: status.state === "leased" ? status.until : 0,
            state: status.state,
          });
        }
      }
      return out;
    };
    const seedFor = (i, fallback) => {
      const key = business.gardenSeeds?.[i];
      return window.SGBGarden.isCrop(key) ? key : fallback;
    };
    function autoPlant() {
      const {ready} = readCrew();
      const enabled = i => ready[Math.floor(i / GARDEN_BEDS_PER_TEAM)];
      const result = {planted: 0, cost: 0, skipped: 0, blockedCash: 0, blockedKeys: []};
      if (!ready.some(Boolean)) return result;
      const list = readPlots();
      const owned = gardenBedSlots(business);
      const now = Date.now();
      /* 2026-12-26 현민 님 — 자동으로 이어 심는 빈 밭도 씨를 뿌리는 것이므로 씨앗값을 받는다.
         돈이 닿는 만큼만 심고, 모자라면 현금을 음수로 만들지 않고 그 칸을 비워 둔다(blockedCash). */
      let cash = Math.max(0, Math.round(Number(business.cash) || 0));
      let changed = false;
      const next = list.map((plot, i) => {
        if (!enabled(i)) return plot;
        if (!owned[i].owned) return null;
        if (plot) return plot;
        const crop = seedFor(i, "lettuce");
        const cost = gardenSeedCost(crop);
        if (!(cost > 0)) return null;
        if (cash < cost) { result.skipped += 1; result.blockedCash += 1; result.blockedKeys.push(crop); return null; }
        cash -= cost;
        result.planted += 1;
        result.cost += cost;
        recordGardenSeedCost(business, crop, cost);
        changed = true;
        return {crop, plantedAt: now};
      });
      if (changed) {
        business.cash = cash;
        business.gardenPlots = next;
        onChange();
      }
      return result;
    }
    /* 작물 성장·수확 속도 — 2026-12-25 현민 님 "점장 2명만 있어서 자동심기 자동수확 가능하게 해줘
       직원 있으면 최대 25프로 빠르게 수확하게 해주고".
       → 점장 2명(경운기·밭일)이면 기본 ×1.0, 텃밭 직원(물주기·거름주기)이 있으면
         한 명 +12.5%(×1.125) · 두 명 +25%(×1.25) — 점장 수는 속도를 올리지 않는다. */
    const gardenSpeed = (crew, team = 0) => {
      const start = team * GARDEN_BEDS_PER_TEAM;
      const staff = crew.assigned.slice(start + 2, start + 4).filter(Boolean).length;
      return [1, 1.125, 1.25][Math.min(2, Math.max(0, staff))];
    };
    const harvestPlot = (i, units, automatic = false) => {
      if (!bedOfOwned(i)) return {ok: false, reason: "bed"};
      const list = readPlots();
      const plot = list[i];
      if (!plot) return {ok: false, reason: "empty"};
      const now = Date.now();
      const crew = readCrew();
      const team = Math.floor(i / GARDEN_BEDS_PER_TEAM);
      /* 2026-12-25 버그 수정 — 전에는 여기만 1배속(growthOf(plot, now))으로 판정해서,
         텃밭 직원으로 빨라진 만큼 화면·자동 수확은 '다 자랐어'인데 수확은 거부됐다
         ("자동 수확을 할 수 없어"). 화면·자동 타이머와 같은 속도로 판정한다. */
      const growth = window.SGBGarden.growthOf(plot, now, gardenSpeed(crew, team));
      if (!growth || growth.stage !== 3) return {ok:false};
      if (automatic && !crew.ready[team]) return {ok:false};
      if(!automatic && !window.SGBEnergy.payAction(business,"garden"))return {ok:false,reason:"energy"};
      const wantRepeat = (i < 4 ? crew.assigned.slice(0, 4) : crew.assigned.slice(4)).some(Boolean);
      /* 2026-12-26 — 5장 s5-5 '텃밭의 형제들': 장량·장보가 텃밭에 남아 있는 동안만 수확이 준다(최소 1개). */
      const count = Math.max(1, Math.round(growth.crop.units * storyHarvestMultiplier(business)));
      const pantry = pantryOf(business);
      pantry.veg = (Number(pantry.veg) || 0) + count;
      /* 작물별 누계 — 텃밭 화면 아래 '수확한 작물' 띠가 읽는다.
         키 순서를 지우고 다시 넣어 최근 수확한 작물이 앞에 오게 한다. */
      const harvest = business.gardenHarvest && typeof business.gardenHarvest === "object" ? business.gardenHarvest : {};
      const next = (Number(harvest[plot.crop]) || 0) + count;
      delete harvest[plot.crop];
      harvest[plot.crop] = next;
      business.gardenHarvest = harvest;
      questSync(business,"harvest");
      noteStoryCheck(business, "harvest");
      const nextCrop = seedFor(i, plot.crop);
      /* 2026-12-26 현민 님 — 수확 뒤 이어 심기도 씨를 다시 뿌리는 것이라 씨앗값을 받는다.
         모자라면 이어 심지 않고 빈 밭으로 둔다(직접·자동 심기에서 다시 안내). */
      let repeat = false, seedCost = 0, replantBlockedCash = false;
      if (wantRepeat) {
        const again = gardenSeedCost(nextCrop);
        const cash = Math.max(0, Math.round(Number(business.cash) || 0));
        if (again > 0 && cash >= again) {
          business.cash = cash - again;
          recordGardenSeedCost(business, nextCrop, again);
          seedCost = again;
          repeat = true;
        } else if (again > 0) {
          replantBlockedCash = true;
        }
      }
      list[i] = repeat ? {crop:nextCrop, plantedAt:now} : null;
      if (Array.isArray(business.gardenSeeds)) business.gardenSeeds[i] = null;
      business.gardenPlots = list;
      onChange();
      return {ok: true, repeat, nextCrop, replantBlockedCash, seedCost, crop: plot.crop, units: count, stock: pantry.veg, unitsTotal: pantryUnits(business)};
    };
    /* 밭 한 칸 사기 — 매입(영구) 또는 임대(보증금 + 매달 임대료). 다음 빈 칸이 바로 생긴다. */
    const buyBed = (kind, target) => {
      const beds = gardenBedSlots(business);
      const index = target ?? beds.findIndex(bed => !bed.owned);
      if (!Number.isInteger(index) || !beds[index] || beds[index].owned) return {ok:false, reason:"full"};
      if (index < 0) return {ok: false, reason: "full"};
      const rent = kind === "rent";
      /* 2026-12-19 — 조조 퀘스트를 채우는 추가 매입 2칸은 칸당 3,000만 원(ECONOMY.gardenPlotBuyJojo).
         임대(보증금 20만)는 그대로이고 조조 조건에는 세지 않는다. 2칸을 채운 뒤·합류 뒤에는 기본 1,000만 원. */
      const jojoPrice = !rent && jojoGardenPriceActive(business);
      const cost = rent ? Number(ECONOMY.gardenPlotDeposit) || 0
        : Number(jojoPrice ? ECONOMY.gardenPlotBuyJojo : ECONOMY.gardenPlotBuy) || 0;
      const cash = Math.max(0, Math.round(Number(business.cash) || 0));
      if (cost > 0 && cash < cost) return {ok: false, reason: "cash", cost, cash, need: cost - cash};
      business.cash = cash - cost;
      beds[index] = {owned: true, kind: rent ? "rent" : "buy", at: Date.now(), deposit: rent ? cost : 0};
      business.gardenBeds = beds;
      onChange();
      return {ok: true, index, kind: beds[index].kind, cost, cashAfter: business.cash,
        owned: beds.filter(bed => bed.owned).length};
    };
    return {
      readCrew, autoPlant, seedFor, readBeds, ownedCount, buyBed,
      /* 지금 가격 — 화면이 ECONOMY 한 곳의 값을 그대로 보여 준다 */
      costs: () => {
        const jojo = jojoGardenPriceActive(business);
        let info = null;
        try {
          info = window.SGBQuestStory && typeof window.SGBQuestStory.gardenJojoState === "function"
            ? window.SGBQuestStory.gardenJojoState(business) : null;
        } catch (error) { info = null; }
        return {
          buy: jojo ? ECONOMY.gardenPlotBuyJojo : ECONOMY.gardenPlotBuy,
          deposit: ECONOMY.gardenPlotDeposit, rent: ECONOMY.gardenPlotRent,
          jojo: jojo, jojoBought: info ? info.bought : 0, jojoNeed: info ? info.need : 0,
        };
      },
      readCash: () => Math.max(0, Math.round(Number(business.cash) || 0)),
      /* 2026-12-26 — 작물별 씨앗값(텃밭 화면의 씨앗 카드·다음 작물 고르기·자동 심기 안내가 읽는다) */
      seedCost: key => gardenSeedCost(key),
      setSeed(i, key) {
        const max = gardenBedSlots(business).length;
        if (!Number.isInteger(i) || i < 0 || i >= max || !window.SGBGarden.isCrop(key)) return;
        if (!Array.isArray(business.gardenSeeds)) business.gardenSeeds = [];
        if(business.gardenSeeds[i]===key)return;
        if(!window.SGBEnergy.payAction(business,"garden"))return;
        business.gardenSeeds[i] = key;
        onChange();
      },
      readSpeed(region = 0) {
        return gardenSpeed(readCrew(), region);
      },
      autoAssign(region = 0) {
        const crew = readCrew();
        const {choices, assigned} = crew;
        const free = choices.filter(p => !assigned.includes(p.name));
        const freeMgr = free.filter(p => p.kind === "manager");
        const freeStaff = free.filter(p => p.kind === "staff");
        const start = region * 4;
        let added = 0;
        for (let i = start; i < start + 4; i++) {
          if (assigned[i]) continue;
          const pool = (i % 4) < 2 ? freeMgr : freeStaff;
          if (!pool.length) continue;
          assigned[i] = pool.shift().name;
          added += 1;
        }
        if (added) { if(!window.SGBEnergy.payAction(business,"garden"))return 0; business.gardenWorkers = assigned; onChange(); }
        return added;
      },
      /* 2026-12-25 현민 님 — '직원 자동 배치' 전에 빈 점장 자리와 넣을 수 있는 대기 점장 수를 센다.
         점장 자리(경운기·밭일)가 비어 있는데 대기 점장이 0명이면 확인 팝업을 띄운다. */
      autoAssignPlan(region = 0) {
        const crew = readCrew();
        const {choices, assigned} = crew;
        const free = choices.filter(p => !assigned.includes(p.name));
        const start = region * 4;
        return {
          openManagerSlots: [0, 1].filter(i => !assigned[start + i]).length,
          freeManagers: free.filter(p => p.kind === "manager").length,
          openStaffSlots: [2, 3].filter(i => !assigned[start + i]).length,
          freeStaff: free.filter(p => p.kind === "staff").length,
        };
      },
      promptNoManager() { showGardenNoManagerPopup(); },
      setSlot(i, name, transfer = false) {
        if (!(i >= 0 && i < GARDEN_TEAM_SIZE * 2)) return;
        const {choices, assigned} = readCrew();
        const want = (i % 4) < 2 ? "manager" : "staff";
        if (name && !choices.some(entry => entry.name === name && entry.kind === want)) return;
        const from = name ? assigned.indexOf(name) : -1;
        if (from >= 0 && from !== i) {
          if (!transfer || Math.floor(from / 4) === Math.floor(i / 4)) return;
          assigned[from] = "";
        }
        if(assigned[i]===name)return;
        if(!window.SGBEnergy.payAction(business,"garden"))return;
        assigned[i] = name;
        business.gardenWorkers = assigned;
        onChange();
      },
      readPlots,
      readLand,
      plantPlot,
      harvestPlot,
      /* 예전 세이브에 gardenHarvest가 없어도 빈 값으로 읽는다 */
      readHarvest() {
        const saved = business.gardenHarvest;
        const out = {};
        if (!saved || typeof saved !== "object") return out;
        for (const [key, value] of Object.entries(saved)) {
          const n = Math.floor(Number(value));
          if (Number.isFinite(n) && n > 0) out[key] = n;
        }
        return out;
      }
    };
  }

  function tendGarden(business) {
    if (disposeGarden || !window.SGBGarden?.growthOf || !business.gardenWorkers?.some(Boolean)) return;
    const actions = gardenActions(business);
    const crew = actions.readCrew();
    if (!crew.canAuto) return;
    actions.autoPlant();
    if (!business.gardenPlots) return;
    const now = Date.now();
    /* 내가 산·밑인 밭칸만 돌본다 — 사지 않은 칸은 비어 있다 */
    const ready = actions.readPlots().map((p, idx) => p && window.SGBGarden.growthOf(p, now, actions.readSpeed(Math.floor(idx / 4)))?.stage === 3);
    ready.forEach((yes, i) => { if (yes) actions.harvestPlot(i, null, true); });
  }

  function renderGarden(business) {
    if (!window.SGBGarden) return;
    const player = options.getPlayer?.();
    disposeGarden = window.SGBGarden.mount(body, {
      /* 텃밭에도 뽑아 둔 비서가 같이 다닌다 — garden.js가 business.secretary를 읽는다 */
      business,
      playerMarkup: player && options.charSVG ? options.charSVG(player.char, {frame: "full"}) : "",
      ...gardenActions(business),
    });
  }

  /* ── 은행 화면 (2026-12-15 현민 님) ─────────────────────────────
     부동산 왼쪽의 [은행] 버튼이 연다. 위에는 현금·예금·대출 세 칸,
     아래로 예금 카드 → 대출 카드 → 정산 기록 순이다. 이자율·한도는
     management.js 아래 BANK 한 곳에서만 정한다(여기서는 읽기만 한다). */
  function bankPercentText(rate) {
    return Number((Number(rate) * 100).toFixed(3)) + "%";
  }

  function bankReasonText(result, kind) {
    switch (result && result.reason) {
      case "cash":
        return "현금이 모자랍니다" + (Number.isFinite(result.cash) ? " · 보유 현금 " + bankWon(result.cash) : "");
      case "min": return "한 번에 " + bankWon(result.min) + "부터 됩니다";
      case "amount": return "금액을 적어 주세요";
      case "limit": return "대출 한도를 넘습니다 · 남은 한도 " + bankWon(result.available);
      case "over": return "예금 잔액보다 많이 찾을 수 없습니다 · 잔액 " + bankWon(result.balance);
      case "empty": return kind === "loan" ? "갚을 대출이 없습니다" : "맡긴 돈이 없습니다";
      default: return "지금은 할 수 없습니다";
    }
  }

  /* 창을 아래로 굴려도 보유 현금·대출·예금 세 칸은 머리줄(은행 · 닫기) 바로 아래에 붙어 있게 한다
     (2026-12-17 현민 님 "보유현금 대출 예금 칸은 아래로 내려도 위에서 고정되게").
     머리줄 높이는 글자 크기·가로/세로에 따라 달라서 CSS에 숫자를 박지 않고 열린 뒤에 재서 넣는다
     — render()는 showModal()보다 먼저 불려서 그 순간에는 높이가 0이다. */
  let bankPinFrame = 0;
  function pinBankLedger() {
    const measure = () => {
      if (!dialog.open) return;
      const headBar = dialog.querySelector(".panel-head");
      const height = headBar ? Math.round(headBar.getBoundingClientRect().height) : 0;
      dialog.style.setProperty("--bank-head-h", Math.max(0, height) + "px");
    };
    measure();
    if (bankPinFrame) window.cancelAnimationFrame(bankPinFrame);
    bankPinFrame = window.requestAnimationFrame(() => { bankPinFrame = 0; measure(); });
  }


  function renderBank(business) {
    if (!business) {
      body.append(node("p", "게임을 시작하면 은행을 쓸 수 있습니다.", "panel-status"));
      return;
    }
    /* 창을 열 때도 한 번 맞춘다 — 하루가 지난 뒤 처음 열었으면 그 자리에서 이자가 붙는다. */
    const settled = settleBankDays(business);
    if (settled.changed) onChange();
    const bank = bankRecord(business);
    const cash = Math.max(0, Math.round(Number(business.cash) || 0));
    const savings = bank.savings.balance;
    const loan = bank.loan.balance;
    const limit = bankLimit(business);
    const room = bankAmountOf(Math.max(0, limit - loan));
    const available = room >= BANK.loanMin ? room : 0;
    bankShown = [savings, loan, limit].join("|");

    /* 2026-12-24 현민 님 — 1장 첫 퀘스트(빚 3억의 시작) [수락]으로 열린 은행 화면 왼쪽 위에
       은행원 하은서 가이드를 세우고, [대출금 받기] 버튼을 깜빡이게 해 시선을 모은다.
       대출금을 받으면(openingLoanClaimed === true) 가이드·깜빡임 모두 사라진다. */
    const openingLoanPending = bank.openingLoanClaimed === false;
    if (openingLoanPending) {
      const guide = node("div", "", "bank-guide");
      guide.setAttribute("data-bank-guide", "opening-loan");
      guide.setAttribute("role", "note");
      const guideImg = document.createElement("img");
      guideImg.className = "bank-guide-face";
      guideImg.src = "assets/guide/" + encodeURIComponent("하은서") + ".webp";
      guideImg.alt = "은행원 하은서";
      guideImg.decoding = "async";
      guideImg.addEventListener("error", () => { guideImg.style.display = "none"; });
      const bubble = node("div", "", "bank-guide-bubble");
      bubble.append(node("b", "하은서 · 성남중앙은행", "bank-guide-name"),
        node("p", "고객님, 신청하신 대출금 여기 있습니다.", "bank-guide-say"));
      guide.append(guideImg, bubble);
      body.append(guide);
    }

    /* 윗줄 세 칸 — 보유 현금 · 대출 · 예금 */
    const ledger = node("div", "", "bank-ledger");
    const tile = (label, value, sub, kind) => {
      const cell = node("div", "", "bank-tile bank-tile--" + kind);
      cell.append(node("span", label, "bank-tile-label"));
      const strong = node("b", value, "bank-tile-value");
      /* 현금만 1초 시계가 제자리에서 갈아 끼운다 — 창을 통째로 다시 그리면
         입력 중인 금액 칸에서 초점이 빠지기 때문이다. */
      strong.setAttribute("data-bank", "tile-" + kind);
      cell.append(strong);
      if (sub) cell.append(node("small", sub, "bank-tile-sub"));
      return cell;
    };
    ledger.append(
      tile("보유 현금", bankWonShort(cash), "지갑에 있는 돈", "cash"),
      tile("예금", bankWonShort(savings), "하루 " + bankPercentText(BANK.savingsRate), "savings"),
      tile("대출", bankWonShort(loan), "한도 " + bankWonShort(limit), "loan"),
    );
    body.append(ledger);
    pinBankLedger();

    if (bank.openingLoanClaimed === false) {
      const openingLoan = node("section", "", "bank-card bank-card--loan");
      const head = node("header", "", "bank-card-head");
      head.append(node("b", "승인 금액", "bank-card-title"));
      openingLoan.append(head);
      /* 은행원 말투 한 줄 — 받을 금액·1억원 줄 바로 위에 (2026-12-21 현민 님) */
      openingLoan.append(node("p", "신청하신 대출금입니다.", "bank-loan-teller"));
      const approved = node("p", "", "bank-balance");
      approved.append(node("span", "받을 금액", "bank-balance-label"), node("b", bankWon(ECONOMY.startLoan), "bank-balance-value"));
      openingLoan.append(approved);
      const receive = button("대출금 받기", () => {
        const result = bankClaimOpeningLoan(getBusiness());
        if (!result.ok) return;
        onChange();
        message = "대출금 " + bankWon(result.amount) + " 받았습니다";
        refreshOpenPanel();
      });
      receive.classList.add("bank-loan-claim", "is-pulse");
      receive.setAttribute("data-bank", "claim-opening-loan");
      openingLoan.append(receive);
      body.append(openingLoan);
    }

    /* 금액 입력 칸 — 입력한 값은 창을 다시 그려도 bankDraft에 남아 있다. */
    /* 2026-12-25 현민 님 — "찾을 금액 맡길금액 오른쪽에 작은 흰색 글씨로 내가 지금 찾고 있는 금액 한글로 나오게:
       예를들면 999999 를 입력하고 찾을려고 하면 한글로 구십구만구천구백구십구 원": 입력한 숫자를 한글로 읽은 금액을 보여 준다. */
    const KOREAN_DIGITS = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
    const KOREAN_UNITS = ["", "십", "백", "천"];
    const KOREAN_BIG = ["", "만", "억", "조", "경"];
    const koreanAmountText = value => {
      let n = Math.max(0, Math.floor(Number(value) || 0));
      if (!n) return "";
      let out = "";
      let bigIdx = 0;
      while (n > 0) {
        const chunk = n % 10000;
        if (chunk > 0) {
          let part = "";
          let c = chunk;
          let u = 0;
          while (c > 0) {
            const d = c % 10;
            /* 십·백·천 앞의 '일'은 보통 읽지 않는다 — 100000 → '십만 원' (10,000,000 → '천만 원') */
            if (d > 0) part = (d === 1 && u > 0 ? "" : KOREAN_DIGITS[d]) + KOREAN_UNITS[u] + part;
            c = Math.floor(c / 10);
            u += 1;
          }
          out = part + (KOREAN_BIG[bigIdx] || "") + out;
        }
        n = Math.floor(n / 10000);
        bigIdx += 1;
      }
      return out + " 원";
    };
    const field = (key, label) => {
      const wrap = node("label", "", "bank-field");
      /* 맡길 금액·찾을 금액만 — 라벨 줄 오른쪽에 한글 금액(실시간) */
      if (key === "deposit" || key === "withdraw") {
        const head = node("span", "", "bank-field-head");
        head.append(node("span", label, "bank-field-label"));
        const ko = node("span", "", "bank-field-ko");
        ko.setAttribute("aria-live", "polite");
        ko.setAttribute("data-bank-ko", key);
        ko.textContent = koreanAmountText(bankDraft[key]);
        head.append(ko);
        wrap.append(head);
        wrap.__paintKo = value => { ko.textContent = koreanAmountText(value); };
      } else {
        wrap.append(node("span", label, "bank-field-label"));
      }
      const input = node("input", "", "bank-input");
      input.type = "number";
      input.setAttribute("inputmode", "numeric");
      input.min = "0";
      input.step = "1000000";
      input.value = String(Math.max(0, Math.round(Number(bankDraft[key]) || 0)));
      input.setAttribute("aria-label", label);
      input.addEventListener("input", () => {
        bankDraft[key] = Math.max(0, Math.round(Number(input.value) || 0));
        if (typeof wrap.__paintKo === "function") wrap.__paintKo(bankDraft[key]);
      });
      wrap.append(input);
      return wrap;
    };

    const chip = (label, onClick, disabled = false) => {
      const element = node("button", label, "bank-chip");
      element.type = "button";
      element.disabled = disabled;
      element.addEventListener("click", onClick);
      return element;
    };

    const action = (parent, key, fieldLabel, primary, chips) => {
      const wrap = node("div", "", "bank-action");
      const line = node("div", "", "bank-line");
      line.append(field(key, fieldLabel), primary);
      wrap.append(line);
      const chipRow = node("div", "", "bank-chips");
      for (const item of chips) chipRow.append(item);
      wrap.append(chipRow);
      parent.append(wrap);
      return wrap;
    };

    const meta = (parent, nextKey, nextText, nextInterest, extra) => {
      const box = node("div", "", "bank-meta");
      const next = node("span", "다음 이자까지 ", "bank-meta-item");
      const value = node("b", nextText, "bank-meta-value");
      value.setAttribute("data-bank", nextKey);
      next.append(value);
      box.append(next);
      const interest = node("span", "다음 이자 ", "bank-meta-item");
      interest.append(node("b", nextInterest, "bank-meta-value"));
      box.append(interest);
      box.append(extra);
      parent.append(box);
      return box;
    };

    /* ── 예금 ─────────────────────────────────────────── */
    const savingsCard = node("section", "", "bank-card bank-card--savings");
    const sHead = node("header", "", "bank-card-head");
    sHead.append(node("b", "예금", "bank-card-title"));
    sHead.append(node("span", "하루 " + bankPercentText(BANK.savingsRate) + " · 복리", "bank-card-rate"));
    savingsCard.append(sHead);
    const sBalance = node("p", "", "bank-balance");
    sBalance.append(node("span", "예금 잔액", "bank-balance-label"), node("b", bankWon(savings), "bank-balance-value"));
    savingsCard.append(sBalance);
    const sEarned = node("span", "받은 이자 ", "bank-meta-item");
    sEarned.append(node("b", bankWon(bank.earned), "bank-meta-value"));
    meta(savingsCard, "savings-next",
      savings > 0 ? bankLeftText(bankLeftMs(business, "savings")) : "—",
      savings > 0 ? "+" + bankWon(Math.round(savings * BANK.savingsRate)) : "—",
      sEarned);
    action(savingsCard, "deposit", "맡길 금액",
      button("맡기기", () => {
        const result = bankDeposit(getBusiness(), bankDraft.deposit);
        message = result.ok
          ? "예금 " + bankWon(result.amount) + " 맡김 · 잔액 " + bankWon(result.balance)
            + " · 보유 현금 " + bankWon(result.cash)
          : bankReasonText(result, "savings");
        refreshOpenPanel();
      }),
      [
        /* 2026-12-25 현민 님 — "은행 1000만 왼쪽에 100만 10만도 만들어줘": 빠른 금액 버튼을 10만·100만·1,000만·1억·전액 으로 */
        chip("10만", () => { bankDraft.deposit = 100_000; render(); }),
        chip("100만", () => { bankDraft.deposit = 1_000_000; render(); }),
        chip("1,000만", () => { bankDraft.deposit = 10_000_000; render(); }),
        chip("1억", () => { bankDraft.deposit = 100_000_000; render(); }),
        chip("전액", () => { bankDraft.deposit = Math.max(0, getBusiness().cash); render(); }),
      ]);
    action(savingsCard, "withdraw", "찾을 금액",
      button("찾기", () => {
        const result = bankWithdraw(getBusiness(), bankDraft.withdraw);
        message = result.ok
          ? "예금 " + bankWon(result.amount) + " 찾음 · 잔액 " + bankWon(result.balance)
            + " · 보유 현금 " + bankWon(result.cash)
          : bankReasonText(result, "savings");
        refreshOpenPanel();
      }),
      [
        chip("10만", () => { bankDraft.withdraw = 100_000; render(); }, savings < 100_000),
        chip("100만", () => { bankDraft.withdraw = 1_000_000; render(); }, savings < 1_000_000),
        chip("1,000만", () => { bankDraft.withdraw = 10_000_000; render(); }, savings < 10_000_000),
        chip("전액 해지", () => {
          let result; window.SGBEnergy.runAction(getBusiness(),"bank",()=>{result=bankWithdrawAll(getBusiness());},onChange); if(!result)return;
          message = result.ok
            ? "예금 전액 해지 · " + bankWon(result.amount) + " · 보유 현금 " + bankWon(result.cash)
            : bankReasonText(result, "savings");
          refreshOpenPanel();
        }, savings <= 0),
      ]);
    savingsCard.append(node("p", "받은 이자는 그대로 남습니다. 아직 차지 않은 하루의 이자는 붙지 않습니다.", "bank-note"));

    /* ── 대출 ─────────────────────────────────────────── */
    const loanCard = node("section", "", "bank-card bank-card--loan");
    const lHead = node("header", "", "bank-card-head");
    lHead.classList.add("bank-loan-head");
    lHead.append(node("b", "대출", "bank-card-title"));
    const loanFacts = node("div", "", "bank-loan-facts");
    const fact = (title, value) => {
      const cell = node("div", "", "bank-loan-fact");
      const amount = node("b", value);
      cell.append(node("span", title), amount);
      loanFacts.append(cell);
      return amount;
    };
    fact("현재 대출 가능액", formatWon(available));
    const dueTime = fact("다음 상환", bankRepaymentText(bank.loan, bankClock(business)));
    fact("미납 이자 · 일 " + bankPercentText(BANK.loanRate), formatWon(secretaryBank(business).accrued));
    lHead.append(loanFacts);
    loanCard.append(lHead);
    const lBalance = node("p", "", "bank-balance");
    lBalance.append(node("span", loan > 0 ? "대출 잔액" : "대출 한도", "bank-balance-label"),
      node("b", loan > 0 ? bankWon(loan) : bankWon(limit), "bank-balance-value"));
    loanCard.append(lBalance);
    const lPaid = node("span", "누적 이자 ", "bank-meta-item");
    lPaid.append(node("b", bankWon(bank.paid), "bank-meta-value"));
    meta(loanCard, "loan-next",
      loan > 0 ? bankLeftText(bankLeftMs(business, "loan")) : "—",
      loan > 0 ? "+" + bankWon(Math.round(loan * BANK.loanRate)) : "—",
      lPaid);
    const lNote = node("p", "", "bank-note");
    lNote.textContent = loan > 0
      ? "게임 " + DUES_MONTH_DAYS + "일마다 원금 1/" + BANK.termMonths + "과 이자를 비서 정산에서 납부할 수 있습니다."
      : "건물 가치의 " + Math.round(BANK.loanLimitRatio * 100) + "%까지 빌릴 수 있습니다(최소 "
        + bankWonShort(BANK.loanLimitMin) + " · 최대 " + bankWonShort(BANK.loanLimitMax) + ")";
    lNote.textContent += " · 이자는 게임 하루마다 복리로 계산됩니다.";
    loanCard.append(lNote);
    action(loanCard, "borrow", "빌릴 금액",
      button("빌리기", () => {
        const result = bankBorrow(getBusiness(), bankDraft.borrow);
        message = result.ok
          ? "대출 " + bankWon(result.amount) + " · 대출 잔액 " + bankWon(result.balance)
            + " · 보유 현금 " + bankWon(result.cash)
          : bankReasonText(result, "loan");
        refreshOpenPanel();
      }),
      [
        chip("1,000만", () => { bankDraft.borrow = 10_000_000; render(); }, available < 10_000_000),
        chip("한도까지", () => { bankDraft.borrow = Math.max(0, available); render(); }, available <= 0),
      ]);
    action(loanCard, "repay", "갚을 금액",
      button("갚기", () => {
        const result = bankRepay(getBusiness(), bankDraft.repay);
        message = result.ok
          ? "대출 " + bankWon(result.amount) + " 상환 · 남은 잔액 " + bankWon(result.balance)
            + " · 보유 현금 " + bankWon(result.cash)
          : bankReasonText(result, "loan");
        refreshOpenPanel();
        /* 2026-12-19 — 인자 없이 questSync() 를 부르면 b.quests 에서 TypeError 가 났다(QA §1-2).
           항상 getBusiness() 를 넘긴다. */
        if (result.ok) questSync(getBusiness());
      }),
      [
        chip("전액 상환", () => {
          let result; window.SGBEnergy.runAction(getBusiness(),"bank",()=>{result=bankRepayAll(getBusiness());},onChange); if(!result)return;
          message = result.ok
            ? "대출 전액 상환 · " + bankWon(result.amount) + " · 보유 현금 " + bankWon(result.cash)
            : bankReasonText(result, "loan");
          refreshOpenPanel();
          if (result.ok) questSync(getBusiness());
        }, loan <= 0),
      ]);
    body.append(savingsCard, loanCard);

    /* ── 정산 기록 — 하루가 찼던 순간의 이자만 남긴다 ─────────────── */
    const logs = bank.log.slice(-BANK.keepLogs).reverse();
    if (logs.length) {
      const logCard = node("section", "", "bank-card bank-card--log");
      const logHead = node("header", "", "bank-card-head");
      logHead.append(node("b", "정산 기록", "bank-card-title"));
      logHead.append(node("span", "게임 " + bank.days + "일째", "bank-card-rate"));
      logCard.append(logHead);
      const list = node("ul", "", "bank-log");
      for (const entry of logs) {
        const item = node("li", "", "bank-log-item" + (entry.kind === "loan" ? " is-loan" : ""));
        item.append(node("span", entry.kind === "loan" ? "대출 이자" : "예금 이자", "bank-log-kind"));
        item.append(node("b", "+" + bankWon(entry.amount), "bank-log-amount"));
        list.append(item);
      }
      logCard.append(list);
      body.append(logCard);
    }

    /* ── 투자 — 은행 칸 제일 밑 (2026-12-16 현민 님 "은행 칸 제일 밑에 주식 살 수 있게") ──
       막걸리 주식 5종의 시세·보유·지분율과 매수·매도를 invest.js가 그린다.
       시세는 이 창의 1초 시계가 paint()로 제자리에서 갈아 끼운다. */
    if (window.SGBInvest) {
      window.SGBInvest.mount(body, {
        getBusiness: getBusiness,
        refresh: refreshOpenPanel,
        say: function (text) { message = text; },
      });
    }

    body.append(node("p", "게임 하루는 1시간(플레이 기준)이고, 세금·월급 달력과 같은 시계를 씁니다.", "bank-note bank-note--foot"));

    /* 1초 시계 — 다음 이자까지의 시간만 다시 쓴다. 이자로 잔액이 바뀌면 그때만 창을 다시 그린다. */
    startBankLive(() => {
      const current = getBusiness();
      const record = bankRecord(current);
      if (!current || !record) return;
      /* 투자 시세는 저장값이 아니라 시계의 함수라, 창을 다시 그리지 않고 가격만 갈아 끼운다.
         1초 시계지만 표시는 2초 간격으로 늦춘다. */
      if (window.SGBInvest && Date.now() - investShownAt >= 2000) {
        investShownAt = Date.now();
        window.SGBInvest.paint(body, current);
      }
      const signature = [record.savings.balance, record.loan.balance, bankLimit(current)].join("|");
      if (signature !== bankShown) { render(); return; }
      const dueLabel = bankRepaymentText(record.loan, bankClock(current));
      if (dueTime.textContent !== dueLabel) dueTime.textContent = dueLabel;
      body.querySelectorAll('[data-bank="tile-cash"]').forEach(element => {
        element.textContent = bankWonShort(Math.max(0, Math.round(Number(current.cash) || 0)));
      });
      body.querySelectorAll('[data-bank="savings-next"]').forEach(element => {
        element.textContent = record.savings.balance > 0 ? bankLeftText(bankLeftMs(current, "savings")) : "—";
      });
      body.querySelectorAll('[data-bank="loan-next"]').forEach(element => {
        element.textContent = record.loan.balance > 0 ? bankLeftText(bankLeftMs(current, "loan")) : "—";
      });
    });
  }

  let dailyTab = false;
  let questTimer = 0;
  dialog.addEventListener("close", () => { if (dialog.open) return; clearInterval(questTimer); });
  function renderQuests(business) {
    const q = questSync(business);
    const day = q.day;
    const book = node("section","","nq-book");
    const header = node("div","","nq-head");
    const face = node("img");
    const namhwaJoinedNow = Array.isArray(business.employees) && business.employees.includes("남화노선");
    face.src = (window.SGBStory && typeof window.SGBStory.isNamhwaDark === "function" && window.SGBStory.isNamhwaDark() && !namhwaJoinedNow)
      ? "assets/guide/남화노선_흑화_얼굴.webp" : "assets/guide/남화노선_얼굴.webp";
    face.alt = "남화노선";
    const copy = node("div");
    copy.append(node("b","남화노선 · 경영 수업"),
      node("p",
        dailyTab ? "오늘 할 일부터 챙겨 보세. 자정 전에 보상도 잊지 말게." :
        q.claimed.upgrade ? "열 가지 수업을 모두 마쳤군. 이제 자네 가게는 자네 몫이지." :
        "열 가지 수업을 마치면 보상금 50만 원을 주겠네."),
      node("small","보유 코인  ·  점장 " + questCoins(business,"manager") + "개  /  직원 " + questCoins(business,"staff") + "개"));
    header.append(face,copy);
    const tabs = node("div","","nq-tabs");
    for (const daily of [false,true]) {
      const all = daily ? QUEST_DAILY : QUEST_MAIN;
      const taken = daily ? q.taken : q.claimed;
      const total = all.filter(t => taken[t[0]]).length;
      const tab = button((daily ? "일일" : "메인") + " " + total + "/" + all.length, () => {
        dailyTab = daily; message = ""; render(); dialog.scrollTop = 0;
      });
      tab.setAttribute("aria-pressed",String(daily === dailyTab));
      if (all.some(t => questReady(q,t))) tab.classList.add("nq-ready");
      tabs.append(tab);
    }
    book.append(header,tabs,node("p",dailyTab ? "매일 한국 시간 00시에 초기화 · 미수령 보상도 사라집니다." :
      "완료한 수업의 보상을 받으세요. 남화노선 합류는 13장 스토리 마지막 항목에서 이어집니다.", "nq-note"));
    const all = dailyTab ? QUEST_DAILY : QUEST_MAIN;
    const readyCount = all.filter(t => questReady(q, t)).length;
    const claimAllBar = node("div", "", "nq-claim-all-bar");
    const claimAllBtn = button(readyCount ? "모두 완료 (" + readyCount + "건 보상 받기)" : "모두 완료", () => {
      let totalCash = 0, totalManager = 0, totalStaff = 0;
      const extras = [], titles = [];
      for (let pass = 0; pass < 2; pass++) {
        for (const task of all) {
          if (!questReady(q, task)) continue;
          if (!questClaim(business, task, day)) continue;
          const [, title, , , kind, n] = task;
          titles.push(title);
          if (kind === "cash") totalCash += Number(n) || 0;
          else if (kind === "manager") totalManager += Number(n) || 0;
          else if (kind === "staff") totalStaff += Number(n) || 0;
          else if (kind === "mentor") extras.push("남화노선 합류 (점장 배치 가능)");
          else if (kind === "story") extras.push(n + " 합류");
        }
      }
      if (!titles.length) {
        message = "지금 받을 수 있는 보상이 없습니다.";
        render(); dialog.scrollTop = 0;
        return;
      }
      const parts = [];
      if (totalCash > 0) parts.push("현금 " + formatWon(totalCash));
      if (totalManager > 0) parts.push("점장 코인 " + totalManager + "개");
      if (totalStaff > 0) parts.push("직원 코인 " + totalStaff + "개");
      for (const ex of extras) parts.push(ex);
      const rewardSummary = parts.join(" · ") || "보상 지급 완료";
      message = titles.length + "개 퀘스트 보상을 모두 받았습니다 · " + rewardSummary;
      if (typeof window.SGBShowQuestPopup === "function") {
        window.SGBShowQuestPopup({
          badge: (dailyTab ? "일일 퀘스트" : "메인 퀘스트") + " · 모두 완료",
          heading: "퀘스트를 모두 완료했습니다!",
          title: titles.length + "건 완료 · " + titles.join(", "),
          rewardLabel: "모아서 받은 보상",
          rewards: rewardSummary,
        });
      }
      onChange();
      render(); dialog.scrollTop = 0;
    }, readyCount === 0);
    claimAllBtn.className = "nq-claim-all-btn";
    claimAllBar.append(claimAllBtn);
    book.append(claimAllBar);
    const taken = dailyTab ? q.taken : q.claimed;
    const tasks = all.slice().sort((a,b) => Number(!!taken[a[0]])-Number(!!taken[b[0]]));
    for (const task of tasks) {
      const [id,title,hint,destination,kind] = task;
      const finished = !!taken[id];
      const ready = questReady(q,task);
      const pending = kind === "mentor" && q.main.upgrade && !ready && !finished;
      const row = node("div","", "nq-row" + (finished ? " done" : ready ? " ready" : ""));
      const desc = node("div");
      desc.append(node("b", (dailyTab ? "" : String(all.indexOf(task)+1).padStart(2,"0")+"  ") + title));
      if (!finished) desc.append(node("p",hint));
      if (id === "earn" && !finished) desc.append(node("small",formatWon(Math.min(q.sales,100000)) + " / 100,000원"));
      if (pending) desc.append(node("small","앞선 수업 보상 " + QUEST_MAIN.slice(0,-1).filter(t=>q.claimed[t[0]]).length + "/9 수령"));
      desc.append(node("strong",questReward(task)));
      const action = button(finished ? "수령 완료" : ready ? "보상 받기" : pending ? "수업 진행 중" : "바로가기", () => {
        if (!ready) { open(destination); return; }
        if (questClaim(business,task,day)) {
          const rewardText = kind === "mentor" ? "남화노선 합류 (점장 배치 가능)" : questReward(task);
          message = kind === "mentor" ? "남화노선이 합류했습니다. 직원 관리에서 점장으로 배치하세요." : rewardText + " 받았습니다.";
          if (typeof window.SGBShowQuestPopup === "function") {
            window.SGBShowQuestPopup({
              badge: dailyTab ? "일일 퀘스트" : "메인 퀘스트",
              title: title,
              rewards: rewardText,
              go: destination,
            });
          }
          onChange();
        } else message = "퀘스트 상태가 바뀌었습니다. 목록을 확인하세요.";
        render(); dialog.scrollTop = 0;
      }, finished || pending);
      action.setAttribute("aria-label", title + " " + action.textContent);
      row.append(desc,action);
      book.append(row);
    }
    body.append(book);
    const stamp = () => JSON.stringify([q.day,q.main,q.daily,Math.min(100000,q.sales)]);
    const before = stamp();
    questTimer = setInterval(() => {
      if (!dialog.open || panel !== "quest") return;
      questSync(business);
      if (stamp() !== before) {
        if (q.day !== day) { message = ""; onChange(); }
        const y = dialog.scrollTop;
        render();
        dialog.scrollTop = y;
      }
    },1000);
  }

  /* ── 스토리 창 — 2026-12-17 현민 님 "스토리를 퀘스트 밖으로 따로 빼서 왼쪽 첫 번째에"
     → 2026-12-18 저녁 현민 님 "스토리 버튼 누르면, 그 바로 가기가 아니라 스토리 모드 보고.
       거기를 이동으로 누르면은, 똑같이 메인에 그 가이드 캐릭터가 떠 갖고 얘기하는 걸로"
     왼쪽 첫 버튼 `스토리` 를 누르면 9장 목록(바로가기)이 아니라 그 장의 스토리 모드 화면이 먼저 뜬다.
       · 아직 안 본 장면: 장면 카드(제목·줄) + [이동] → 창을 닫고 메인에서 그 장의 인물이 뜬다
         (SGBGuide.chapterFromStory → 기존 '스토리 제안 → 스토리 장면 → 스토리 퀘스트' 연출 그대로).
       · 이미 본 장면: 같은 장면을 다시 틀지 않고 지금 진행(남은 항목)만 보여 주고 [이동] →
         그 인물이 메인에 서서 이 장의 스토리 퀘스트를 다시 짚어 준다.
       · 장면 아래 '이번 장 항목' 접기 안에 기존 목록(항목·바로가기·보상 받기)을 그대로 둔다 —
         판정·보상·저장은 quest-story.js 를 손대지 않는다. */
  let storyMoreOpen = false;   /* '이번 장 항목' 접기 상태 — 다시 그려도 유지, 창을 새로 열면 접는다 */
  let storyMoreUserSet = false; /* 사용자가 이번에 직접 펼치고 접었는지 — 받을 서브가 있으면 처음 한 번은 펼쳐 보여 준다 */
  function storyGuidePortraitSrc(name, dark) {
    if (!name || name === "남화노선") {
      /* 세로 전신(359×768)을 4:5 액자에 그대로 넣으면 정수리가 잘려 얼굴 위주 크롭본을 쓴다 */
      return dark ? "assets/guide/남화노선_흑화_얼굴.webp" : "assets/guide/남화노선_얼굴.webp";
    }
    return "assets/" + encodeURIComponent(name) + ".webp";
  }

  /* 남은 항목 목록 — 항목마다 버튼을 달아 그 항목을 할 수 있는 화면을 바로 연다.
     2026-12-18 현민 님 "알겠습니다로 끝나는 게 아니라 옆에 이동 버튼".
     2026-12-21 (#51369) — 같은 장 메인 quests[] 순차 진행: 차례가 안 온 뒷 항목(quest.locked)은
     제목·설명만 옅게 보이고 버튼 대신 '이전 퀘스트 완료 후 진행' 안내를 붙인다.
     2026-12-21 (#51477) — 조건을 채우고 차례가 온 항목(quest.ready)은 메인 HUD 의 '(완료)' 와
     같은 판정으로 '완료 · 보상 받기' 버튼을 달아, 누르면 그 자리에서 바로 수령·다음 항목이 열린다.
     2026-12-22 현민 님 — 가이드 카드와 같은 말로: 아직 안 한 항목은 [수락](누르면 그 화면이 열린다),
     조건을 채운 항목은 [완료](누를 때만 보상). 8장 1억 반환은 [반환] 그대로. */
  /* 2026-12-22 (#54480) — 남은 항목 안의 다중 조건 체크리스트(완료 줄은 ✓ + 취소선).
     2026-12-26 현민 님 — 지금 진행 중인(잠기지 않은) 퀘스트 카드의 미완료 조건 줄에만
     is-cond-pulse 를 붙여 그 줄만 은은하게 깜빡인다(완료 줄 · 잠긴 카드는 그대로). */
  function storyCondChecklist(items, pulse) {
    const ul = node("ul", "", "nq-cond-list sm-remaining-cond");
    ul.setAttribute("data-cond-list", "1");
    ul.setAttribute("aria-label", "완료 조건");
    for (const it of items) {
      const li = node("li", "", "nq-cond-item" + (it.done ? " is-done" : "") + (pulse && !it.done ? " is-cond-pulse" : ""));
      li.setAttribute("data-cond-done", it.done ? "1" : "0");
      const mark = node("span", it.done ? "✓" : "○", "nq-cond-mark");
      mark.setAttribute("aria-hidden", "true");
      li.append(mark, node("span", it.label || "", "nq-cond-text"));
      if (!it.done && it.progress) li.append(node("span", "(" + it.progress + ")", "nq-cond-progress"));
      ul.append(li);
    }
    return ul;
  }
  function storyRemainingList(remaining, actions) {
    const list = node("ul", "", "sm-remaining");
    list.setAttribute("aria-label", "남은 항목");
    for (const quest of remaining) {
      const locked = Boolean(quest.locked);
      const ready = !locked && Boolean(quest.ready);
      const li = node("li", "", "sm-remaining-row" + (locked ? " is-locked" : ready ? " is-ready" : ""));
      li.setAttribute("data-remaining-locked", locked ? "1" : "0");
      li.setAttribute("data-remaining-ready", ready ? "1" : "0");
      li.setAttribute("data-remaining-id", quest.id || "");
      const titleEl = node("b", quest.title, "sm-remaining-title" + (quest.special ? " is-special" : ""));
      if (quest.special) titleEl.prepend(node("span", "스페셜", "special-pill"));
      li.append(titleEl, node("small", quest.desc, "sm-remaining-desc"));
      if (Array.isArray(quest.condItems) && quest.condItems.length > 1) li.append(storyCondChecklist(quest.condItems, !locked));
      if (locked) {
        li.append(node("small", "잠김 · 이전 퀘스트 완료 후 진행", "sm-remaining-lock"));
      } else if (!quest.started) {
        const startBtn = node("button","시작 · ⚡5","sm-remaining-go is-accept-pulse");
        startBtn.type="button"; startBtn.setAttribute("data-quest-start",quest.id);
        startBtn.addEventListener("click",()=>actions.start(quest));
        li.append(startBtn);
      } else if (ready) {
        const claimBtn = node("button", "", "sm-remaining-go is-claim");
        claimBtn.type = "button";
        claimBtn.textContent = "완료";
        claimBtn.setAttribute("data-remaining-claim", quest.id || "");
        claimBtn.setAttribute("aria-label", quest.title + " 완료");
        claimBtn.addEventListener("click", () => {
          if (actions && typeof actions.claim === "function") actions.claim(quest);
        });
        li.append(claimBtn);
      } else if (quest.go) {
        /* 8장 1억 반환 — 은행 화면이 아니라 남화노선이 서서 직접 받는다(2026-12-18 현민 님). */
        const isPayback = quest.pay > 0 && quest.kind === "returnMoney";
        const goBtn = node("button", "", "sm-remaining-go");
        goBtn.type = "button";
        goBtn.textContent = isPayback ? "반환" : "수락";
        goBtn.setAttribute("data-remaining-go", quest.id || "");
        goBtn.setAttribute("aria-label", isPayback ? quest.title + " 직접 하기" : quest.title + " 수락");
        /* 2026-12-24 현민 님 — 진행 가능한 [수락] 버튼은 모두 깜빡여 시선을 끈다(1호점의 불·새로 온 직원 등).
           [완료](is-claim)도 같은 펄스. 반환 버튼은 별도 색이라 제외한다. */
        if (!isPayback) goBtn.classList.add("is-accept-pulse");
        goBtn.addEventListener("click", () => {
          dialog.close();
          /* 1호점의 불 [수락]을 누르면 남화노선 가이드를 거둔다(다음에 열었을 때 다시 뜨지 않게). */
          if (quest.id === "s1-3") {
            const cur = getBusiness();
            if (cur && cur.story) cur.story.storeAskDismissed = true;
            if (typeof onChange === "function") onChange();
          }
          if (isPayback && window.SGBGuide && typeof window.SGBGuide.payback === "function") {
            window.setTimeout(() => { window.SGBGuide.payback(quest.id); }, 220);
            return;
          }
          open(quest.go);
        });
        li.append(goBtn);
      }
      list.append(li);
    }
    return list;
  }

  function renderStory(business) {
    if (!window.SGBQuestStory) return;
    const qs = window.SGBQuestStory;
    const state = qs.state(business);
    const pres = qs.presentation(state.chapter, business);
    const seen = typeof qs.sceneSeen === "function" ? qs.sceneSeen(business, state.chapter) : false;
    const dark = Boolean(business.story && business.story.namhwaDark);
    const guideName = pres.guide || "남화노선";
    const finished = state.chapter >= (qs.CHAPTERS ? qs.CHAPTERS.length : 12)
      && state.inChapter >= state.inChapterTotal && state.cleared >= state.total;
    const remaining = (pres.quests || []).filter(quest => !quest.cleared);
    /* 2026-12-24 현민 님 — '빚 3억의 시작' 완료 뒤 1장 '1호점의 불'을 받을 차례(첫 미완료)가 되면
       스토리 창에 남화노선 가이드를 띄우고 [수락] 버튼을 깜빡인다. [수락]을 누르면 사라진다. */
    const nextUnfinished = remaining[0] || null;
    const storeAskReady = Boolean(nextUnfinished && nextUnfinished.id === "s1-3" && !nextUnfinished.ready
      && business && business.story && Array.isArray(business.story.cleared)
      && business.story.cleared.indexOf("s1-1") >= 0 && business.story.storeAskDismissed !== true);
    /* 12장 이사회 문은 지분 18.5% 이상일 때만 열린다(15.5%에서는 열리지 않는다). */
    const gate = state.chapter === 13 && typeof qs.boardGate === "function" ? qs.boardGate(business) : null;
    const gateBlocked = Boolean(gate && !gate.ok && !seen && !finished);
    const screen = gateBlocked ? "gate" : !seen && pres.scene ? "scene" : finished ? "done" : "progress";
    /* 스토리 장면 줄 — 문자열이거나 인물이 서는 줄 {who, text}(6장 텃밭의 조조) 둘 다 받는다. */
    const sceneLineText = line => (line && typeof line === "object"
      ? ((line.who ? line.who + " — " : "") + (line.text || "")) : (line || ""));

    /* 2026-12-21 (#51477) → 2026-12-22 — 스토리 창 남은 항목의 [완료]. 접힌 목록(questRow)과 같은
       SGBQuestStory.claim 을 쓰고, 수령한 뒤에는 이 창을 같은 스크롤 자리에서 다시 그린다. */
    const refreshStoryPanel = () => {
      const keepScroll = dialog.scrollTop;
      onChange();
      /* 2026-12-26 — 다음 장 타이틀 카드(제 N장, dialog.sgb-chapter-intro)가 떠 있으면 그 뒤에 가이드 퀘스트 카드가
         이어 열리므로(guide.js startChapterScene) 스토리 창은 여기서 닫는다 — 예전처럼 가이드 카드만 남는다. */
      if (document.querySelector("#guideDialog[open]") || document.querySelector("dialog.sgb-chapter-intro")) { dialog.close(); return; }
      if (dialog.open) render();
      dialog.scrollTop = keepScroll;
    };
    const claimFromRemaining = quest => {
      if (!quest || !window.SGBQuestStory || typeof window.SGBQuestStory.claim !== "function") return false;
      const result = window.SGBQuestStory.claim(quest.id, business);
      if (!result || !result.ok) {
        message = "조건을 다시 확인해 주세요.";
        if (dialog.open) render();
        return false;
      }
      let extra = "";
      if (result.state && result.state.chapter === 13 && quest.id === "s13-5") extra = "스토리 완결!";
      else if (result.moved) extra = result.state.chapter + "장이 열렸습니다";
      if (result.moved > 0 && result.unclaimedSubs > 0) {
        extra += (extra ? " · " : "") + result.unclaimedChapter + "장 미션 " + result.unclaimedSubs
          + "개를 아직 못 받았어요 (지난 숙제에서 받을 수 있어요)";
      }
      if (typeof window.SGBShowQuestPopup === "function") {
        window.SGBShowQuestPopup({
          badge: "스토리 퀘스트",
          title: quest.title,
          rewards: result.told || "보상 지급 완료",
          /* 2026-12-22 (#54496 · #54508) — 뽑기권·유품·조조 합류 같은 아이템/인물 보상은 팝업 중앙에 크게 */
          rewardItems: result.rewardItems || [],
          extra: extra,
          onClose: function () {
            const notice = result.clearNotice;
            if (notice && notice.show && typeof window.SGBQuestStory.showChapterClear === "function") {
              window.SGBQuestStory.showChapterClear(business, notice, refreshStoryPanel);
              return;
            }
            /* 2026-12-22 — s3-3 '하윤 고용' 완료 영상(하윤 카페 광고 콘티 v2). 다 본 뒤에 스토리 창을 다시 그린다. */
            if (typeof window.SGBQuestStory.showQuestFilm === "function"
              && window.SGBQuestStory.showQuestFilm(quest.id, business, refreshStoryPanel)) return;
            refreshStoryPanel();
          },
        });
      }
      message = quest.title + " 완료" + (result.told ? " · " + result.told : "") + (extra ? "  ·  " + extra : "");
      refreshStoryPanel();
      return true;
    };
    const remainingActions = { claim: claimFromRemaining, storeAsk: storeAskReady, start: quest => {
      const result=qs.startQuest(quest.id,business);
      if(!result.ok) { message=result.reason==="energy"?"에너지가 부족합니다 · 5개 필요":"퀘스트 조건을 확인해 주세요."; render(); return; }
      const afterStart = () => {
        const next = qs.presentation(state.chapter, business).quests.find(item => item.id === quest.id);
        message="퀘스트 시작 · 에너지 5개 사용";
        if (next && !next.ready && !next.pay && next.go && next.go !== "story") {
          if (quest.id === "s1-3" && business.story) business.story.storeAskDismissed = true;
          onChange();
          dialog.close();
          open(next.go);
          return;
        }
        refreshStoryPanel();
      };
      /* 2026-12-26 — 5장 퀘스트([수락])는 시작 직후 그 퀘스트의 짧은 장면(startScene)을 한 번 보여 주고 이어 간다. */
      if (typeof qs.startScene === "function" && qs.startScene(quest.id, business, afterStart)) return;
      afterStart();
    } };

    const wrap = node("section", "", "sm-wrap");
    wrap.setAttribute("data-story-mode", screen);
    wrap.setAttribute("data-story-chapter", String(state.chapter));
    wrap.setAttribute("data-story-gate", gate ? (gate.ok ? "open" : "blocked") : "none");

    /* 머리 — 지금 장과 그 장의 인물 */
    const head = node("div", "", "sm-head");
    const face = document.createElement("img");
    face.src = storyGuidePortraitSrc(guideName, dark);
    face.alt = guideName + " 프로필";
    face.decoding = "async";
    const copy = node("div", "", "sm-head-copy");
    /* 2026-12-26 현민 님 — "퀘스트 이름도 계속 1장 · 아버지의 유산 이야 1장 뭐뭐 / 챕터이름(작은글씨)".
       스토리 창 머리도 두 줄로: 위(굵게) '{장}장 · {지금 할 퀘스트 이름}' · 아래(작은 글씨) '{챕터 이름}'.
       1장~12장 공통 — 이 장의 첫 미완료 메인 퀘스트 이름을 쓴다(다 마쳤으면 장 제목). */
    copy.append(
      node("small", "스토리 모드 · " + guideName, "sm-kicker"),
      node("b", state.chapter + "장 · " + (nextUnfinished ? nextUnfinished.title : state.title), "sm-title"),
      node("small", state.title, "sm-chapter"),
      node("p", state.line, "sm-line")
    );
    head.append(face, copy);
    wrap.append(head);

    /* 2026-12-24 현민 님 — '빚 3억의 시작' 완료 뒤 남화노선 가이드 한 마디(은행원 좌측 가이드와 같은 톤의
       좌측 인물 + 말풍선). [수락]을 누르거나 1호점의 불을 이미 깼으면 사라진다. */
    if (storeAskReady) {
      const guide = node("div", "", "sm-guide");
      guide.setAttribute("data-story-guide", "store-ask");
      guide.setAttribute("role", "note");
      const guideImg = document.createElement("img");
      guideImg.className = "sm-guide-face";
      guideImg.src = "assets/guide/" + encodeURIComponent("남화노선_얼굴") + ".webp";
      guideImg.alt = "남화노선";
      guideImg.decoding = "async";
      guideImg.addEventListener("error", () => { guideImg.style.display = "none"; });
      const bubble = node("div", "", "sm-guide-bubble");
      bubble.append(node("b", "남화노선 · 남화 막걸리 회장", "sm-guide-name"),
        node("p", "자네 이제 1층에 매장 생각해둔 장사거리가 있나?", "sm-guide-say"));
      guide.append(guideImg, bubble);
      wrap.append(guide);
    }

    /* 스토리 퀘스트 라벨 — 테스트 이동 바와 한 줄에 왼쪽 정렬(테스트 바가 꺼져도 보인다). */
    const navRow = node("div", "", "sm-nav-row");
    navRow.append(node("span", "스토리 퀘스트", "sm-quest-label"));
    wrap.append(navRow);

    /* ═══════════════════════════════════════════════════════════════════
       [TEMPORARY] 스토리 테스트 이동 버튼 — 제거 시 이 블록 전체 삭제 (시작)
       ───────────────────────────────────────────────────────────────────
       사용자 요청(2026-12-20 통화): "스토리를 앞으로 갈 수도 있게 하고 뒤로 갈
       수도 있게 해 줘" — 테스트할 때만 잠깐 쓰고 없앨 도구다.
       · 켜고 끄기: 아래 DEV_STORY_NAV 하나(기본 true). false 로 바꾸면 버튼도 동작도
         완전히 꺼진다(마크업·이벤트·함수 모두 이 if 안에서만 돈다).
       · 지울 때: 이 주석 사이(시작~끝)만 통째로 삭제하면 된다. (CSS .sm-devnav* 는
         profile-plus.css 의 같은 [TEMPORARY] 표시 블록)
       · 이동 단위: 장 단위(«장 이전 장 첫 메인 / 장» 다음 장 첫 메인)와
         메인 하나 단위(‹ 이전 메인 / › 다음 메인). 조건(지분 18.5% 게이트·수치)은
         전부 무시하고 강제로 옮긴다.
       · 뒤로 가면 그 장 이후의 진행만 되돌린다: story.cleared 의 그 장 이후 메인 제거,
         chapterRewards·clearSeen·openingSeen·outroSeen·endingSeen 되돌림.
         이미 받은 현금·뽑기권(drawCoins)·서브/서브서브 기록은 건드리지 않고,
         chapterPaid(영구 지급 기록)가 남아 같은 장 뽑기권이 다시 지급되지 않는다. */
    const DEV_STORY_NAV = true;
    if (DEV_STORY_NAV && window.SGBQuestStory && Array.isArray(window.SGBQuestStory.CHAPTERS) && business && business.story) {
      const devChapters = window.SGBQuestStory.CHAPTERS;
      const devStory = business.story;
      const devChapterOf = n => devChapters.find(c => c.n === n) || devChapters[devChapters.length - 1];
      const devList = () => Array.isArray(devStory.cleared) ? devStory.cleared : (devStory.cleared = []);
      const devDoneCount = ch => ch.quests.filter(q => devList().indexOf(q.id) >= 0).length;
      const devPos = () => {
        const ch = devChapterOf(Math.max(1, Math.min(devChapters.length, Math.floor(Number(devStory.chapter) || 1))));
        const total = ch.quests.length;
        const done = devDoneCount(ch);
        return {ch, total, done, pos: Math.min(total, done + 1)};
      };
      const devLabel = () => { const p = devPos(); return p.ch.n + "장 " + p.pos + "/" + p.total; };
      const devDropIds = (fromChapter, fromInclusive) => {
        const drop = {};
        devChapters.forEach(ch => {
          if (fromInclusive ? ch.n >= fromChapter : ch.n > fromChapter) ch.quests.forEach(q => { drop[q.id] = true; });
        });
        devStory.cleared = devList().filter(id => !drop[id]);
      };
      const devEnsureMap = (key) => {
        if (!devStory[key] || typeof devStory[key] !== "object" || Array.isArray(devStory[key])) devStory[key] = {};
        return devStory[key];
      };
      /* 뒤로 이동: 그 장 이후 진행 되돌리기 — 보상금·뽑기권은 안 빼앗고 chapterPaid 가 중복 지급을 막는다. */
      const devRollbackFrom = (fromChapter) => {
        devDropIds(fromChapter, true);
        const rewards = devEnsureMap("chapterRewards"), seen = devEnsureMap("clearSeen");
        const openings = devEnsureMap("openingSeen"), outros = devEnsureMap("outroSeen");
        const sceneShown = devEnsureMap("sceneShown");
        devChapters.forEach(ch => {
          if (ch.n < fromChapter) return;
          delete rewards[String(ch.n)];
          delete seen[String(ch.n)];
          delete openings[String(ch.n)];
          delete outros[String(ch.n)];
          delete sceneShown[String(ch.n)];
        });
        /* 2026-12-21 — 장 중반 장면 대기열(pendingScenes)에서 되돌린 장 이후의 것은 뺀다. */
        if (Array.isArray(devStory.pendingScenes)) {
          devStory.pendingScenes = devStory.pendingScenes.filter(k => Math.floor(Number(k) || 0) < fromChapter);
        }
        devStory.endingSeen = false;
      };
      const devMove = (kind) => {
        const p = devPos();
        const cur = p.ch.n;
        if (kind === "chap-prev") {
          if (cur <= 1) return false;
          devRollbackFrom(cur - 1);
          devStory.chapter = cur - 1;
          return true;
        }
        if (kind === "chap-next") {
          if (cur >= devChapters.length) return false;
          /* 앞으로 장 이동: 지나온 장은 완료로 맞춰 두고(보상 지급 없음), 새 장은 첫 메인부터. */
          devChapters.forEach(ch => {
            if (ch.n < cur) ch.quests.forEach(q => { if (devList().indexOf(q.id) < 0) devList().push(q.id); });
          });
          devStory.chapter = cur + 1;
          devDropIds(cur + 1, true);
          delete devEnsureMap("chapterRewards")[String(cur + 1)];
          delete devEnsureMap("clearSeen")[String(cur + 1)];
          delete devEnsureMap("sceneShown")[String(cur + 1)];
          return true;
        }
        if (kind === "main-next") {
          if (p.done < p.total) {
            const nextQ = p.ch.quests[p.done];
            if (devList().indexOf(nextQ.id) < 0) devList().push(nextQ.id);
            if (p.done + 1 >= p.total && cur < devChapters.length) devStory.chapter = cur + 1;
            return true;
          }
          if (cur < devChapters.length) {
            devStory.chapter = cur + 1;
            devDropIds(cur + 1, true);
            return true;
          }
          return false;
        }
        if (kind === "main-prev") {
          const clearedIn = p.ch.quests.filter(q => devList().indexOf(q.id) >= 0);
          if (clearedIn.length) {
            const lastId = clearedIn[clearedIn.length - 1].id;
            devStory.cleared = devList().filter(id => id !== lastId);
            return true;
          }
          if (cur > 1) { devStory.chapter = cur - 1; return true; }
          return false;
        }
        return false;
      };
      const devNow = devPos();
      const devBar = node("div", "", "sm-devnav");
      devBar.setAttribute("data-story-devnav", "1");
      devBar.setAttribute("role", "group");
      devBar.setAttribute("aria-label", "테스트용 스토리 이동 · 조건 무시하고 강제 이동");
      devBar.append(node("span", "🧪 테스트 이동", "sm-devnav-tag"));
      const devBtn = (kind, text, title, disabled) => {
        const b = node("button", "", "sm-devnav-btn");
        b.type = "button";
        b.textContent = text;
        b.title = title;
        b.setAttribute("aria-label", title);
        b.setAttribute("data-story-dev", kind);
        b.disabled = Boolean(disabled);
        return b;
      };
      const devPosEl = node("b", devLabel(), "sm-devnav-pos");
      devPosEl.setAttribute("data-story-dev-pos", "1");
      devPosEl.setAttribute("aria-live", "polite");
      /* 2026-12-20 (#50106) — 테스트 이동은 cleared 만 채우고 엔딩·아웃트로 모달을 부르지 않는다.
         '예고' 버튼과 11→12장·M50 통과 순간에 시즌 2 예고(초선 → 동탁 → 여포 3컷)·11장 끝 서하 이별을
         미리보기로 띄운다. endingSeen·outroSeen 같은 저장 플래그는 건드리지 않는다. */
      const devCopyScene = (raw, fallbackTitle) => {
        if (!raw || !Array.isArray(raw.lines) || !raw.lines.length) return null;
        return { title: raw.title || fallbackTitle || "", art: raw.art || "", lines: raw.lines.slice() };
      };
      const devPreview = kind => {
        const c12 = devChapterOf(devChapters.length);
        const c11 = devChapterOf(Math.max(1, devChapters.length - 1));
        let scenes = [], badge = "";
        if (kind === "outro") {
          const sc = devCopyScene(c11 && c11.outroScene, c11 && c11.title);
          if (sc) { scenes = [sc]; badge = "12장 끝 · 고백, 그리고 이별 (미리보기)"; }
        } else {
          const end = c12 && c12.ending;
          if (end && Array.isArray(end.scenes)) scenes = end.scenes.map(sc => devCopyScene(sc, c12 && c12.title)).filter(Boolean);
          badge = ((end && end.badge) || "SEASON 1 END · 시즌 2 예고") + " (미리보기)";
        }
        if (!scenes.length || typeof window.SGBShowStoryScene !== "function") return false;
        const slides = () => window.SGBShowStoryScene({ badge: badge, scenes: scenes, button: "확인" });
        if (kind === "ending" && window.SGBShowSeasonTwoTrailer) return window.SGBShowSeasonTwoTrailer(null, slides);
        slides();
        return true;
      };
      const devPreviewKind = () => (devNow.ch.n === Math.max(1, devChapters.length - 1) ? "outro" : "ending");
      devBar.append(
        devBtn("chap-prev", "«장", "이전 장 첫 메인으로 (테스트 · 조건 무시)", devNow.ch.n <= 1),
        devBtn("main-prev", "‹", "이전 메인 퀘스트로 (테스트 · 조건 무시)", devNow.ch.n <= 1 && devNow.done === 0),
        devPosEl,
        devBtn("main-next", "›", "다음 메인 퀘스트로 (테스트 · 조건 무시)", devNow.ch.n >= devChapters.length && devNow.done >= devNow.total),
        devBtn("chap-next", "장»", "다음 장 첫 메인으로 (테스트 · 조건 무시)", devNow.ch.n >= devChapters.length),
        devBtn("preview", "예고", devNow.ch.n === Math.max(1, devChapters.length - 1)
          ? "12장 끝 서하 이별 미리보기 (저장 플래그 영향 없음)"
          : "시즌 2 예고편(2분) 미리보기 (저장 플래그 영향 없음)", false)
      );
      devBar.addEventListener("click", ev => {
        const btn = ev.target && ev.target.closest ? ev.target.closest("[data-story-dev]") : null;
        if (!btn || btn.disabled) return;
        ev.preventDefault();
        ev.stopPropagation();
        const devKind = btn.getAttribute("data-story-dev");
        const beforePos = devPos();
        /* 열려 있는 대화창·미니 스토리·팝업은 닫고 화면을 바로 다시 그린다. */
        try {
          if (window.SGBGuide && window.SGBGuide.active && typeof window.SGBGuide.active.close === "function") window.SGBGuide.active.close();
        } catch (error) { /* 무시 */ }
        document.querySelectorAll("#sgbQuestPopupBackdrop, #sgbChapterClearBackdrop, #sgbStorySceneBackdrop, #sgbChapterTitleBackdrop").forEach(el => el.remove());
        if (devKind === "preview") {
          const pKind = devPreviewKind();
          const opened = devPreview(pKind);
          message = opened ? "미리보기 · " + (pKind === "outro" ? "12장 끝 서하 이별" : "시즌 2 예고편 (2분)") : "미리보기를 열 수 없습니다";
          onChange();
          if (dialog.open) render();
          return;
        }
        const moved = devMove(devKind);
        message = (moved ? "테스트 이동 · " : "이동할 곳 없음 · ") + devLabel();
        onChange();
        /* 테스트 이동 때문에 자동 완료 팝업이 새로 뜨지 않게 예약된 타이머를 끈다. */
        if (typeof autoQuestTimer !== "undefined" && autoQuestTimer) { window.clearTimeout(autoQuestTimer); autoQuestTimer = 0; }
        if (dialog.open) render();
        body.scrollTop = 0;
        document.querySelectorAll("#sgbQuestPopupBackdrop, #sgbChapterClearBackdrop, #sgbStorySceneBackdrop, #sgbChapterTitleBackdrop").forEach(el => el.remove());
        /* 11장 마지막 → 12장 진입(서하 이별) · 12장 M50 통과(시즌 2 예고) 순간을 미리보기로 띄운다. */
        if (moved && devKind === "main-next") {
          const afterPos = devPos();
          const lastCh = devChapters.length;
          let autoKind = "";
          if (beforePos.ch.n === lastCh && beforePos.done + 1 >= beforePos.total && afterPos.done >= afterPos.total) autoKind = "ending";
          else if (beforePos.ch.n === lastCh - 1 && beforePos.done + 1 >= beforePos.total && afterPos.ch.n === lastCh) autoKind = "outro";
          if (autoKind && devPreview(autoKind)) {
            message = "테스트 이동 · " + devLabel() + " · " + (autoKind === "ending" ? "시즌 2 예고편 (2분)" : "12장 끝 서하 이별");
          }
        }
      });
      navRow.append(devBar);
    }
    /* [TEMPORARY] 스토리 테스트 이동 버튼 — 제거 시 이 블록 전체 삭제 (끝)
       ═══════════════════════════════════════════════════════════════════ */

    if (screen === "gate") {
      /* 12장 이사회 개최 조건 — 지분 18.5% 이상(현재 지분 표시). 15.5%에서는 열리지 않는다. */
      const card = node("div", "", "sm-progress sm-gate");
      const summary = node("p", "", "sm-progress-summary");
      summary.append(node("b", "", "이사회 개최 조건"),
        node("span", "지분 " + gate.need + "% 이상 · 현재 " + gate.now.toFixed(1) + "%", "sm-progress-count"));
      card.append(summary);
      card.append(node("p", gate.text, "sm-note sm-gate-text"));
      if (remaining.length) {
        card.append(storyRemainingList(remaining, remainingActions));
      }
      wrap.append(card);
    } else if (screen === "scene") {
      /* 아직 안 본 장면 — 그 장의 스토리 장면 카드 */
      const card = node("div", "", "sm-scene");
      /* 2026-12-19 — 장면 그림(16:9) 이 있는 장은 제목 위에 보여 준다. 없으면 글만. */
      if (pres.scene.art) {
        const art = node("div", "", "sm-scene-art");
        const artImg = document.createElement("img");
        artImg.src = pres.scene.art;
        artImg.alt = (pres.scene.title || state.title) + " 장면 그림";
        artImg.decoding = "async";
        artImg.addEventListener("error", () => { art.hidden = true; });
        art.append(artImg);
        card.append(art);
      }
      const sceneHead = node("div", "", "sm-scene-head");
      sceneHead.append(node("span", "스토리 장면", "sm-scene-kicker"),
        node("h3", pres.scene.title || state.title, "sm-scene-title"));
      const lines = node("div", "", "sm-scene-lines");
      for (const line of (pres.scene.lines || [])) lines.append(node("p", sceneLineText(line), "sm-scene-line"));
      card.append(sceneHead, lines);
      wrap.append(card);
      /* 2026-12-19 — 녹음기 봉인은 스토리 창을 열기만 해도 풀리면 안 된다.
         이사회 장면(guide.js renderStory)이 실제로 틀어질 때 SGBEvidence.playRecorder 가 푼다. */
    } else if (screen === "done") {
      const card = node("div", "", "sm-scene is-done");
      card.append(node("span", "스토리 완료", "sm-scene-kicker"),
        node("h3", state.chapter + "장 · " + state.title, "sm-scene-title"),
        node("p", state.line, "sm-scene-line"),
        node("p", "아버지의 이름으로 회사를 되찾았습니다. 모든 장을 마쳤습니다 — 이후는 자유 경영.", "sm-scene-line"));
      wrap.append(card);
    } else {
      /* 이미 본 장면 — 같은 장면을 다시 틀지 않고 지금 진행 상황만 보여 준다. */
      const card = node("div", "", "sm-progress");
      const summary = node("p", "", "sm-progress-summary");
      summary.append(node("b", "지난 이야기에서 다시 보실 수 있습니다."),
        node("span", "이번 장 " + state.inChapter + "/" + state.inChapterTotal
          + " · 전체 " + state.cleared + "/" + state.total, "sm-progress-count"));
      card.append(summary);
      if (remaining.length) {
        card.append(storyRemainingList(remaining, remainingActions));
      } else {
        card.append(node("p", "남은 항목이 없습니다. 다음 장이 곧 열립니다.", "sm-note"));
      }
      wrap.append(card);
    }

    /* 받침에 따라 '이/가'를 고른다 — "황보숭가"(X) → "황보숭이"(O) (2026-12-19). */
    const withSubjectGuide = name => {
      const text = String(name || "");
      const code = text.charCodeAt(text.length - 1);
      const hasBatchim = code >= 0xAC00 && code <= 0xD7A3 && ((code - 0xAC00) % 28) !== 0;
      return text + (hasBatchim ? "이" : "가");
    };
    /* 이동 — 창을 닫고 메인에서 그 장의 인물이 말을 건다(guide.chapterFromStory). */
    const go = node("button", "", "beta-action sm-go");
    go.type = "button";
    go.setAttribute("data-story-go", String(state.chapter));
    go.setAttribute("data-story-go-mode", screen);
    /* 2026-12-21 현민 님 "이동 글자 없애주고 크기 줄여서 중앙에 맞춰줘" — 큰 '이동' 제목 없이 설명 한 줄만. */
    go.append(node("small", screen === "gate" ? "남화 막걸리 지분 " + gate.need + "% 이상이어야 이사회가 열립니다"
      : screen === "scene" ? withSubjectGuide(guideName) + " 메인에서 이야기를 이어 갑니다"
      : screen === "done" ? withSubjectGuide(guideName) + " 메인에서 마지막 이야기를 건넵니다"
      : withSubjectGuide(guideName) + " 메인에서 남은 항목을 짚어 줍니다", "sm-go-sub"));
    if (screen === "gate") {
      go.disabled = true;
      go.classList.add("is-gate-blocked");
    } else {
      go.addEventListener("click", () => {
        const chapter = state.chapter;
        dialog.close();
        window.setTimeout(() => {
          if (window.SGBGuide && window.SGBGuide.active
            && typeof window.SGBGuide.active.chapterFromStory === "function") {
            window.SGBGuide.active.chapterFromStory(chapter);
          } else if (window.SGBGuide && typeof window.SGBGuide.offerChapter === "function") {
            window.SGBGuide.offerChapter(chapter);
          }
        }, 260);
      });
    }
    wrap.append(go);

    /* 이번 장 항목 — 접힌 채로 시작. 안에 기존 목록(quest-story.js mount)을 그대로 둔다. */
    const more = document.createElement("details");
    more.className = "sm-more";
    /* 받을 수 있는 서브 미션이 있으면 '이번 장 항목'을 처음 한 번 펼쳐 둔다 —
       팝업으로만 알려 주고 목록에는 안 보이던 어긋남을 막는다(2026-12-21). */
    const readySummaryNow = typeof qs.hudSummary === "function" ? qs.hudSummary(business) : null;
    const claimableSubNow = Boolean(readySummaryNow && readySummaryNow.items
      && readySummaryNow.items.some(item => item.sub && item.claimable));
    more.open = storyMoreOpen || (claimableSubNow && !storyMoreUserSet);
    const moreSummary = document.createElement("summary");
    moreSummary.className = "sm-more-summary";
    moreSummary.textContent = "이번 장 항목 " + state.inChapter + "/" + state.inChapterTotal
      + " · 전체 " + state.cleared + "/" + state.total
      + (claimableSubNow ? " · 받을 보상 " + readySummaryNow.items.filter(item => item.claimable).length + "개" : "");
    const moreBody = node("div", "", "sm-more-body");
    more.append(moreSummary, moreBody);
    moreSummary.addEventListener("click", () => { storyMoreUserSet = true; });
    more.addEventListener("toggle", () => { storyMoreOpen = more.open; });
    wrap.append(more);

    /* 지난 이야기 — 2026-12-18 밤 현민 님 "완료한 이전 스토리도 다 볼 수 있게, 밑에 내리면".
       이미 지나온 장의 장면 전문을 아래로 내려 다시 읽는다. 장마다 접혀 있고 눌러서 펼친다.
       2026-12-24 현민 님 — 옛 별도 다시보기 메뉴를 없애고 실사 동영상(은행 직원 통화·노식 점장
       등장·서하 알바 등장·아버지의 유산·장각·하윤·건물의 부활·시즌 2 예고)을 이 '지난 이야기'
       안에서 직접 골라 재생한다. 1장 진행 중처럼 지나온 장이 아직 없어도 영상이 있으면 연다.
       판정·보상에는 손대지 않는다 — presentation() 의 장면 줄만 그대로 읽는다. */
    const pastFrom = 1;
    const pastTo = screen === "done" ? state.chapter : state.chapter - 1;
    const pastFilms = typeof qs.pastFilms === "function" ? qs.pastFilms(business) : [];
    const hasPastChapters = pastTo >= pastFrom;
    if (hasPastChapters || pastFilms.length) {
      const pastHead = node("div", "", "sm-past-head");
      const headParts = [];
      if (hasPastChapters) headParts.push((pastTo - pastFrom + 1) + "장");
      if (pastFilms.length) headParts.push("영상 " + pastFilms.length + "개");
      pastHead.append(node("b", "지난 이야기", "sm-past-heading"),
        node("small", headParts.join(" · ") + (hasPastChapters ? " · 눌러서 펼치기" : " · 눌러서 재생"), "sm-past-head-sub"));
      wrap.append(pastHead);
      if (hasPastChapters) {
        const pastList = node("div", "", "sm-past-list");
        for (let n = pastFrom; n <= pastTo; n += 1) {
          const past = qs.presentation(n, business);
          const item = document.createElement("details");
          item.className = "sm-past-item";
          item.setAttribute("data-story-past", String(n));
          const summaryRow = document.createElement("summary");
          summaryRow.className = "sm-past-item-summary";
          summaryRow.append(node("span", n + "장", "sm-past-ch"),
            node("b", past.title || "", "sm-past-title"),
            node("small", past.guide || "", "sm-past-guide"));
          const pastBody = node("div", "", "sm-past-body");
          if (past.scene) {
            pastBody.append(node("p", past.scene.title || past.title || "", "sm-past-scene-title"));
            for (const line of (past.scene.lines || [])) pastBody.append(node("p", sceneLineText(line), "sm-past-line"));
          } else {
            // 일시 중단된 장면(2장 장각)은 null이다. 지난 이야기 목록과 새 장 진행을 막지 않는다.
            pastBody.append(node("p", "이 장면은 현재 공개 준비 중입니다.", "sm-past-line"));
          }
          item.append(summaryRow, pastBody);
          pastList.append(item);
        }
        wrap.append(pastList);
      }
      if (pastFilms.length && typeof qs.mountPastStoryFilms === "function") qs.mountPastStoryFilms(wrap, business);
    }
    body.append(wrap);

    qs.mount(moreBody, {
      getBusiness: getBusiness,
      refresh: () => {
        /* 2026-12-20 — 보상 받기로 다시 그릴 때 보던 스크롤 위치를 그대로 지킨다(맨 위로 튀지 않게). */
        const keepScroll = dialog.scrollTop;
        onChange();
        /* 보상을 받아 장이 넘어가면 guide.js 가 그 장의 인물을 대화창으로 먼저 띄운다(offerChapter).
           그때는 스토리 창을 닫아 메인 화면 위 인물 연출만 보이게 한다 — 창은 인물 연출이 끝난 뒤
           '스토리 창 열기'나 왼쪽 스토리 버튼으로 다시 연다. */
        if (document.querySelector("#guideDialog[open]")) { dialog.close(); return; }
        render();
        dialog.scrollTop = keepScroll;
      },
      open: open,
      close: () => { if (dialog && dialog.open) dialog.close(); },
      notice: text => { message = text; },
    }, {mode: "items"});
  }

  const renderers = {
    quest: renderQuests, story: renderStory,
    shop: renderShop,
    staff: renderStaff, hire: renderHiring, staffHire: renderStaffHire, bld: renderBuilding,
    interview: renderPressCall, revenue: renderRevenue, estate: renderEstate,
    market: renderMarket, event: renderEvent, catalog: renderCatalog, influencer: renderInfluencer,
    alley: renderAlley,
    myeongmul: renderMyeongmul, "owner-profile": renderOwnerProfile, ingredient: renderIngredient, garden: renderGarden,
    closet: renderCloset, "staff-status": renderStaffStatus,
    bank: renderBank,
  };

  let renderedInfluencerView = null;

  /* ---------------------------------------------------------
     증축 공사 카운트다운 — 패널에 보이는 "공사 중 · N초"만 0.5초마다 다시 쓴다
     (패널을 통째로 다시 그리면 스크롤·초점이 흔들린다).
     완공은 tower.js의 타이머가 알려 주고(sgb-floor-built), 그때 한 번
     저장·메인 화면·열린 패널을 다시 그린다. 패널이 닫혀 있어도 돈다.
     --------------------------------------------------------- */
  let buildTicker = 0;

  function buildingFloors(business) {
    return Array.isArray(business?.floors) ? business.floors.filter(floorIsBuilding) : [];
  }

  function paintBuildCounts() {
    const business = getBusiness();
    const floors = Array.isArray(business?.floors) ? business.floors : [];
    body.querySelectorAll("[data-build-floor]").forEach(el => {
      const level = Number(el.getAttribute("data-build-floor"));
      const floor = floors[level - 1];
      if (!floorIsBuilding(floor)) return;
      el.textContent = el.classList.contains("bld-build-count")
        ? floorBuildLeftSeconds(floor) + "초 남음"
        : floorBuildLabel(floor);
      const fill = el.parentElement && el.parentElement.querySelector(".bld-build-fill");
      if (fill) fill.style.setProperty("--p", (floorBuildProgress(floor) * 100).toFixed(1) + "%");
    });
  }

  function startBuildTicker() {
    if (buildTicker) return;
    buildTicker = window.setInterval(() => {
      if (!buildingFloors(getBusiness()).length) {
        window.clearInterval(buildTicker);
        buildTicker = 0;
        return;
      }
      paintBuildCounts();
    }, 500);
  }

  function fulfillBuildLevels(levels) {
    const list = levels.filter(Boolean);
    if (!list.length) return;
    const text = list.join("·") + "층 증축 공사 완료 · 업종을 고르면 개업할 수 있습니다";
    if (dialog.open && renderers[panel]) {
      message = text;
      refreshOpenPanel();
      return;
    }
    onChange();
  }

  /* tower.js가 공사를 끝냈을 때 — 저장하고 메인 화면과 열린 패널을 맞춘다. */
  document.addEventListener("sgb-floor-built", event => {
    const level = Number(event && event.detail && event.detail.level) || 0;
    fulfillBuildLevels([level]);
  });

  /* 불러온 저장본의 공사 시간이 이미 지나 있었을 때 — 완공으로 바뀐 상태를 저장한다. */
  document.addEventListener("sgb-floor-builds-settled", () => onChange());

  function render() {
    clearInterval(questTimer);
    clearInterval(plazaTick);
    if (disposeGarden) { disposeGarden(); disposeGarden = null; }
    stopRevenueLive();
    stopBankLive();
    title.textContent = (panel === "influencer" && eventBooking) ? "행사 섭외" : panelNames[panel];
    if (panel !== "staff-status") hideStatusChangeButton();
    const showStaffRoster = panel === "staffHire";
    head.classList.toggle("panel-head--staff-hire", showStaffRoster);
    staffHireRoster.hidden = !showStaffRoster;
    /* 부동산 주인 얼굴·말풍선은 부동산 • 지도 창에서만 — 다른 창에서는 숨긴다. */
    const showEstateRealtor = panel === "market";
    realtorEl.hidden = !showEstateRealtor;
    if (!showEstateRealtor) realtorBubble.hidden = true;
    closePostPicker();
    /* 2026-12-24 — 패널을 다시 그리기 전에 '지난 이야기' 재생기 영상을 멈춘다(소리만 남지 않게). */
    body.querySelectorAll("video").forEach(v => { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
    body.replaceChildren();
    if (SUMMARY_PANELS.has(panel)) body.append(staffSummaryLine(getBusiness()));
    if (message) {
      const status = node("p", showStaffRoster ? staffHiringText(message) : message, "panel-status");
      status.setAttribute("role", "status");
      body.append(status);
    }
    /* 행사 진행 중에만 헤더 오른쪽의 작은 [행사 종료] 버튼 — renderEvent 가 다시 켠다. */
    eventHeadEnd.hidden = true;
    renderers[panel](getBusiness());
    /* 증축 카드 미니어처의 앞 상태 — 건물 관리가 아닌 창을 그리면 비워 둔다(다음에 열 때 옛 상태로 애니메이션이 튀지 않게) */
    if (panel !== "bld") bldMiniPrev = null;
    /* 공사 중인 층이 있으면 그동안 카운트다운 시계를 돌린다. */
    if (buildingFloors(getBusiness()).length) startBuildTicker();
    const nextPhoneView = panel === "influencer" ? influencerView : null;
    if (nextPhoneView !== null && renderedInfluencerView !== nextPhoneView) body.scrollTop = 0;
    renderedInfluencerView = nextPhoneView;
    syncGardenClosePulse();
  }

  /* 2026-12-25 현민 님 — 정약용(부동산) 대사 뒤 텃밭 관리로 이어지는 흐름에서만 상단 '닫기' 버튼이
     깜빡인다(평소 텃밭 관리를 열었을 때는 그대로). 부동산 대화(s2-2 estateMoran)를 본 뒤 s2-2 보상을
     받기 전까지, 그리고 텃밭 재회(s2-3 jojoReunion)를 본 뒤 s2-3 보상을 받기 전까지 두 대사를 다
     지나면 더는 깜빡이지 않는다. 버튼을 눌러 창을 닫으면 close 이벤트에서 바로 끈다. */
  function gardenClosePulseWanted(business) {
    const story = business && business.story;
    if (!story || Number(story.chapter) !== 2) return false;
    const beats = story.beats && typeof story.beats === "object" ? story.beats : {};
    const cleared = Array.isArray(story.cleared) ? story.cleared : [];
    if (beats.estateMoran === true && cleared.indexOf("s2-2") < 0) return true;
    if (beats.jojoReunion === true && cleared.indexOf("s2-3") < 0) return true;
    return false;
  }
  function syncGardenClosePulse() {
    const closeBtn = dialog.querySelector(".panel-head form .beta-action");
    if (!closeBtn) return;
    closeBtn.classList.toggle("is-close-pulse", dialog.open && panel === "garden" && gardenClosePulseWanted(getBusiness()));
  }

  /* 2026-12-25 현민 님 — 점장·직원 뽑기 화면의 뽑기 기계(.staff-draw)가 sticky 헤더 바로 아래에
     오도록 패널 스크롤을 맞춘다. 헤더 높이(직원 채용은 채용한 직원 줄이 붙어 더 높다)와 그 위
     내용(SSR 타일·채용한 점장 줄·안내 문구)이 달라도 열 때마다 실제 위치를 재서 맞춘다. */
  function scrollToDrawMachine() {
    const box = body.querySelector(".staff-draw");
    if (!box) return;
    const frame = dialog.getBoundingClientRect();
    const head = dialog.querySelector(".panel-head");
    const boxTop = box.getBoundingClientRect().top - frame.top + dialog.scrollTop;
    const headBottom = head ? Math.max(0, head.getBoundingClientRect().bottom - frame.top) : 0;
    const max = Math.max(0, dialog.scrollHeight - dialog.clientHeight);
    const target = Math.max(0, Math.min(boxTop - headBottom - 8, max));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof dialog.scrollTo === "function") dialog.scrollTo({top: target, behavior: reduce ? "auto" : "smooth"});
    else dialog.scrollTop = target;
  }

  function open(key, options = {}) {
    /* 2026-12-26 — 5장 s5-4 '확장부지의 장량' [수락]: 패널을 닫고 메인 화면으로 돌아간다
       (장량은 메인 화면 왼쪽 확장부지에 서서 매출을 깎고 있다 — 그를 누르면 퇴치). */
    if (key === "main") { if (dialog && dialog.open) dialog.close(); return; }
    /* 2026-12-20 (#50188) — 스토리 퀘스트 b2-2 '사무실 비서 배치' 의 [이동]·[바로가기] —
       사장실(건물주 사무실) 화면으로 바로 연다(비서 배치 카드는 그 화면 안에 있다). */
    if (key === "office" && window.SGBInterior) {
      if (dialog && dialog.open) dialog.close();
      window.SGBInterior.open("office");
      return;
    }
    /* 2026-12-21 (story-1221f) — 스토리 s1-8·s1-10 의 [이동] — 직원 관리 대신 1층 매장 내부를 연다.
       (현민 님 "여기서 이동을 누르면 1층 매장으로 가는게 아니라 직원관리로 가 … 1층매장으로 바꿔줘") */
    if (key === "floor1" && window.SGBInterior) {
      if (dialog && dialog.open) dialog.close();
      window.SGBInterior.open(1);
      return;
    }
    /* 2026-12-21 — 2장 6번(s2-6 '2층에 조조·직원 배치')의 [이동] — 2층 매장 내부를 연다(회식비 지급은 매장 안 건물주 메뉴). */
    if (key === "floor2" && window.SGBInterior) {
      if (dialog && dialog.open) dialog.close();
      window.SGBInterior.open(2);
      return;
    }
    if (!renderers[key]) return;
    normalizeStaffModel(getBusiness());
    stopOwnerLive();
    stopRevenueLive();
    stopStatusLive();
    stopBankLive();
    panel = key;
    if(key==="shop") shopCategory=options.category||"전체";
    /* 27개 서브 미션의 '확인' 항목 — 그 화면을 열면 확인한 것으로 기록한다.
       2026-12-19 — 매출 관리(revenue) · 점장 채용(hire) · 명물 관리(myeongmul)를 더했다
       (2장 b2-1·b2-2, 4장 b4-3 이 2·4장 진행 순서에서 실제로 열 수 있는 화면). */
    /* 2026-12-20 — 새 check 키 3개 추가: alley(동네 상권) · catalog(캐릭터 도감) · market(부동산 지도). */
    const storyCheckKey = {bld: "bld", staff: "staff", bank: "bank", "owner-profile": "wages",
      revenue: "revenue", hire: "hire", myeongmul: "myeongmul",
      alley: "alley", catalog: "catalog", market: "market",
      /* 2026-12-21 (#51613) — 초반 기초 확인 퀘스트용(check) — 이 화면을 열면 확인으로 기록된다. */
      garden: "garden", ingredient: "ingredient", estate: "estate", event: "event",
      closet: "closet", influencer: "influencer", interview: "interview", shop: "shop", staffHire: "staffHire"}[key];
    if (storyCheckKey) { noteStoryCheck(getBusiness(), storyCheckKey); onChange(); }
    if (["staff","bank","revenue","quest","story"].includes(key)) {
      questSync(getBusiness(), key);
      onChange();
    }
    selectedFloorShops.clear();
    staffHireRoster.replaceChildren();
    buildingFocusFloor = key === "bld" ? Number(options.floor) || 0 : 0;
    dialog.classList.toggle("panel-shop", key === "shop");
    dialog.classList.toggle("panel-garden", key === "garden");
    const showFamousChest = key === "myeongmul";
    dialog.classList.toggle("panel-fam-chest", showFamousChest);
    dialog.classList.toggle("team-book", key === "staff");
    dialog.classList.toggle("building-plan", key === "bld");
    famousChestLid.hidden = !showFamousChest;
    dialog.classList.toggle("panel-real-map", key === "market");
    /* 동네 상권 — 유동인구 지도 창(2026-12-18). 하단 「부동산」의 panel-real-map 은 그대로 둔다. */
    dialog.classList.toggle("panel-alley-map", key === "alley");
    /* 무대 「행사 섭외」는 인플루언서 휴대폰 창이 아니라 금빛 공연 초청 포스터 창으로 연다(2026-12-10). */
    const eventMode = key === "influencer" && Boolean(options && options.mode === "event");
    const showPhone = key === "influencer" && !eventMode;
    dialog.classList.toggle("panel-influencer-phone", showPhone);
    dialog.classList.toggle("panel-event-booking", eventMode);
    /* 광장 행사 창(3종 카드) — event-booth.css의 .evp-* 스킨은 이 클래스일 때만 적용된다. */
    dialog.classList.toggle("panel-plaza-event", key === "event");
    phoneBar.hidden = phoneHome.hidden = !showPhone;
    if (showPhone) {
      phoneTime.textContent = new Intl.DateTimeFormat("ko-KR", {
        timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).format(new Date());
      body.scrollTop = 0;
    }
    // 내 프로필은 좌우 두 칸(왼쪽 업종·매출·직원·명물 / 오른쪽 과거 이력)으로 펼친다.
    dialog.classList.toggle("panel-owner", key === "owner-profile");
    // 매출 관리는 그래프·표가 들어가야 해서 조금 넓게 연다(좁은 화면은 그대로 꽉 차게).
    dialog.classList.toggle("panel-revenue", key === "revenue");
    // 내 옷장은 옷 카드만 들어가므로 폭을 넓히지 않는다(좁은 화면은 꽉 차게).
    dialog.classList.toggle("panel-closet", key === "closet");
    // 은행은 금고 같은 어두운 금빛 창으로 연다(bank.css, 2026-12-15).
    dialog.classList.toggle("panel-bank", key === "bank");
    // 직원 상태창은 한 사람 카드라 적당한 폭으로 연다.
    dialog.classList.toggle("panel-status-card", key === "staff-status");
    // 내 옷장 기본 스킨은 C안(카탈로그) — 2026-12-11 현민 님 선택.
    dialog.classList.toggle(CLOSET_SKIN, key === "closet");
    // 점장 채용·직원 채용만 패널을 옆으로 넓힌다 — 얼굴 카드 3열이 들어가야 해서.
    dialog.classList.toggle("panel-hire-wide", key === "hire" || key === "staffHire");
    /* 식자재 구입은 목록이 아니라 시장 화면으로 연다 — 무대가 화면을 꽉 채우게 (2026-12-05) */
    dialog.classList.toggle("panel-market", key === "ingredient");
    characterName = "";
    message = options && typeof options.message === "string" ? options.message : "";
    /* 스토리 창을 새로 열면 '이번 장 항목'은 접힌 채로 — 첫 화면은 스토리 모드(장면). */
    if (key === "story") {
      storyMoreOpen = false;
      storyMoreUserSet = false;
      /* 스토리 창을 새로 열면 서브 아코디언도 접힌 채로 — 다시 그릴 때는(sub refs) 펼침 유지. */
      if (window.SGBQuestStory && typeof window.SGBQuestStory.resetSubOpen === "function") window.SGBQuestStory.resetSubOpen();
    }
    staffFocusLabel = options && options.storeFocus ? String(options.storeFocus) : "";
    /* 매장 줄 [채용]으로 연 점장 채용 화면을 떠나면 채울 자리 예약을 풀는다. */
    if (key !== "hire") hirePendingPost = null;
    profileModal.hidden = true;
    profileName = "";
    profileReturnFocus = null;
    profileFocus = "";
    famousSheetOpen = false;
    famousGrade = "전체";
    famousNotice = "";
    statsResetConfirm = false;
    statsDialogLast = "";
    /* 명물 관리를 새로 열면 [명물] 탭부터 — 증거 제작 탭은 안에서 고른다(2026-12-18). */
    if (key === "myeongmul" && typeof famousPanelShowTab === "function") famousPanelShowTab("famous");
    Object.assign(staffRelicView, {open: false, grade: "전체", notice: "", focus: ""});
    staffAction = {name: "", kind: ""};
    /* 부지 그림에서 열면 그 부지를 강조한다 — 그냥 부동산 버튼으로 열면 강조 없음(-1). */
    /* 2026-12-11 부지가 한 칸뿐이라 1 이상은 받지 않는다(예전 오른쪽 부지 버튼·호출 대비). */
    lotFocus = options && options.lot !== undefined && Number.isFinite(Number(options.lot))
      && Number(options.lot) === 0 ? 0 : -1;
    lotTeardown = -1;
    lotBuildOpen.clear();
    /* 근처 텃밭·논밭 계약서 카드는 창을 새로 열 때마다 접는다(다른 창에 남지 않게). */
    landConfirm = null;
    influencerView = "";
    influencerQuestion = null;
    influencerResult = null;
    adTarget = null;
    adResult = null;
    eventBooking = eventMode;

    /* 2026-12-19 → 2026-12-22 — 예전에는 3장 이상이고 서하·노식이 없는 저장본을 직원 관리에서
       자동 합류시켰다. 이제 ensureStoryJoin 은 자동 합류를 하지 않고 이미 명단에 있는 사람의
       earlyJoin 표시만 맞춘다(호출 호환 유지 — [완료]를 누르지 않은 합류·보상은 없다). */
    if (key === "staff") ensureStoryJoin(getBusiness());

    /* 부동산 • 지도 창 — 부동산 주인 준비(방문 횟수·이번 인사). 첫 방문이면 큰 인사가 뜬다. */
    if (key === "market") prepareEstateVisit(getBusiness());
    else hideEstateRealtor();

    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    syncGardenClosePulse();
    /* 2026-12-25 현민 님 — 점장 뽑기·직원 뽑기 화면("점장 채용"·"직원 채용")은 맨 위가 아니라
       뽑기 기계가 화면에 바로 들어오게 스크롤을 내려서 연다. 버튼 클릭·퀘스트 [수락]·가이드
       이동 모두 이 open() 한 곳으로 들어오므로 여기서 한 번만 맞춘다. */
    if (key === "hire" || key === "staffHire") {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => { if (dialog.open && panel === key) scrollToDrawMachine(); });
      });
    }
    /* 매출 관리는 패널이 열린 뒤의 폭을 재야 그래프가 정확히 들어간다 — 한 번 더 그린다. */
    if (key === "revenue") {
      window.requestAnimationFrame(() => {
        if (panel === "revenue" && dialog.open) render();
      });
    }
    // 현수막·다른 패널에서 '그 층 개업'으로 들어오면 그 줄을 화면 가운데로 데려온다.
    const focusRow = buildingFocusFloor ? body.querySelector(".bld-floor-card.is-focus") : null;
    if (focusRow) focusRow.scrollIntoView({block: "center"});
    /* 2026-12-24 현민 님 — 1장 '1호점의 불' [수락]으로 건물 관리를 열면 깜빡이는 1층 개업 버튼이
       바로 보이게 그 카드로 스크롤을 맞춘다. */
    if (key === "bld" && !focusRow) {
      const pulseOpen = body.querySelector('.bld-floor-row .beta-action.is-open-pulse');
      if (pulseOpen) {
        const pulseCard = pulseOpen.closest(".bld-floor-card") || pulseOpen;
        pulseCard.scrollIntoView({block: "center"});
      }
    }
    // 부지 그림을 눌러 열었으면 그 부지 칸으로 내려간다.
    const focusLot = lotFocus >= 0 ? body.querySelector(".lot-block.is-focus") : null;
    if (focusLot) focusLot.scrollIntoView({block: "center"});
    /* 2026-12-21 — 2장 1회 대화 장면(비트): 부동산(s2-2)·텃밭(s2-3)·명물 관리(s2-7) 화면을 열면
       guide.js 가 그 화면의 대화를 1회 띄운다(부동산 대화를 닫으면 텃밭으로 이동). */
    if (window.SGBGuide && window.SGBGuide.active && typeof window.SGBGuide.active.showBeatForPanel === "function") {
      try { window.SGBGuide.active.showBeatForPanel(key); } catch (error) { /* 다음에 다시 */ }
    }
    /* 부동산 주인 — 첫 방문이면 큰 인사 → 위로 올라가 작은 얼굴, 아니면 바로 작은 얼굴 + 인사 말풍선. */
    if (key === "market") presentEstateRealtor(getBusiness());
  }

  /* ---------------------------------------------------------
     캐릭터 카드용 최소 훅 — ambient.js가 화면 위에 띄우는 작은 프로필 카드에서
     '직원 채용 · 스카우트 · 채용'을 바로 실행하기 위한 통로.
     index.html을 건드리지 않도록 여기서 window.SGBHire로 노출한다.
     · 일반인 → 이름 있는 직원: business.namedStaff[{name, sprite, floor}] (새 필드, 없으면 [])로
       기록하고 staffCount·staffAssigned를 기존 직원 집계에 맞춰 함께 올린다.
     · 인플루언서·연예인 → 기존 influencer 계약(매출 배율·기간)을 그대로 쓴다.
     · 장수 → hireFromProfile과 같은 비용·중복 검사를 쓴다.
     --------------------------------------------------------- */
  /* 일반인 후보의 능력치 — 직급 구간(알바 22~38 · 직원 38~55) 안에 앉힌다.
     같은 사람이면 언제 불러도 같은 숫자가 나오고, 도감 능력치가 있는 사람은
     그 값을 개성으로 써서 구간 안에서 조금씩 다르게 앉힌다. */
  function civilianStats(person, rank = "staff") {
    if (!person?.name) return {};
    return gradeStatsOf(person.name, rank, person, rankUpGradeOf(getBusiness(), person.name));
  }
  function scoutFee(person) {
    return Math.round(recruitmentCost(person, "manager") * ECONOMY.scoutMultiplier);
  }
  function recruitmentCost(person, rank = "staff") {
    if (rank === "manager") return managerCost(person);
    const [base, step] = rank === "part" ? [200000,20000] : [500000,200000];
    return base + recruitmentTier(civilianStats(person, rank), [90,80,60,40,20]) * step;
  }
  function namedRecruitmentCost(name) {
    const part = partTimePool().find(p => p.name === name);
    if (part) return recruitmentCost(part, "part");
    const staff = staffCandidates().find(p => p.name === name);
    if (staff) return recruitmentCost(staff);
    /* 장수가 경쟁 건물·남화 본사의 일반 직원으로 일하다 스카우트될 때의 기본 채용비. */
    const hero = (typeof CHARACTERS !== "undefined" ? CHARACTERS : []).find(p => p && p.name === name && p.role);
    if (hero) return recruitmentCost(hero);
    return recruitmentCost(undefined);
  }

  function refreshOpenPanel() {
    onChange();
    if (panel && renderers[panel]) render();
  }
  /* 2026-12-26 — 5장 퇴치·로비 장면처럼 패널 밖에서 상태가 바뀐 뒤 열린 패널(텃밭 등)을 다시 그리는 통로. */
  window.SGBRefreshOpenPanel = refreshOpenPanel;
  /* 광장 행사 종료 팝업([확인])·종료 시각 도달 → 저장·메인·열린 패널을 한 번에 맞춘다. */
  plazaEventHooks.refresh = refreshOpenPanel;

  function addNamedStaff(business, name, sprite, lines, options) {
    const list = namedStaffList(business);
    business.staffCount = staffTotalOf(business) + 1;
    /* 점장이 있는 매장부터 3명까지 차례로 배치하고, 자리가 없으면 대기로 둔다.
       2026-12-19 — options.place === false 이면 자동 배치 없이 대기(floor 0)로만 둔다(스토리 합류 서하). */
    let floor = 0;
    if (!(options && options.place === false)) {
      for (const [index, store] of business.floors.entries()) {
        if (!storeIsOpen(store)) continue;
        if (storeStaffOf(store) >= 3) continue;
        store.staffAssigned = storeStaffOf(store) + 1;
        floor = index + 1;
        break;
      }
    }
    list.push({name: name, sprite: sprite || "", floor: floor, lines: Array.isArray(lines) ? lines.slice(0, 4) : []});
    return floor;
  }

  function hireNamedStaff(name, sprite, lines) {
    if (DRAW_ONLY_MANAGERS.has(name)) return {ok: false, reason: "drawOnly"};
    if (isStoryHelperOnlyCharacter(name)) return {ok: false, reason: "storyOnly"};
    if (isGuideOnlyCharacter(name)) return {ok: false, reason: "guideOnly"};
    if (isStoryLockedCharacter(name)) return {ok: false, reason: "storyLocked"};
    const business = getBusiness();
    if (!name) return {ok: false, reason: "unknown"};
    if (rivalEmployeeSpot(business, name)) return {ok: false, reason: "rival"};
    if (hiredStaffNames(business).has(name)) return {ok: false, reason: "hired"};
    if (business.cash < namedRecruitmentCost(name)) return {ok: false, reason: "cash"};
    business.cash -= namedRecruitmentCost(name);
    const floor = addNamedStaff(business, name, sprite, lines);
    message = name + " 직원 채용 완료 · " + formatWon(namedRecruitmentCost(name)) + (floor ? " · " + floor + "층 배치" : " · 대기");
    refreshOpenPanel();
    guide("hire");
    return {ok: true, message: message, floor: floor};
  }

  /* ── 스토리 합류 — 첫 매장 개업 직후 서하(첫 알바) · 노식(첫 점장) (2026-12-18 현민 님) ──
     현민 님: "서하는 … 첫 매장을 임대하면, 그 가이드 캐릭터처럼 떠갖고, 첫 알바생으로 지원하는 걸로 …
     구입 안 하고." · "노식이 나을 것 같아."(첫 점장)
     · 채용·뽑기·스카우트·구매 비용을 타지 않는다 — 현금은 1원도 차감하지 않는다(비용 0).
     · 서하 = namedStaff 알바(part). 알바 자리가 빈 첫 매장에 들어간다.
     · 노식 = 점장 후보(employees). 점장이 빈 첫 매장의 점장 자리에 앉는다(대리 등급부터).
     · options.place === false — 자동 배치 없이 대기 상태로만 넣는다(2026-12-19 쿼스트 조기 완료 방지).
       서하는 매장 자리를 채우지 않고 대기(floor 0), 노식은 점장 자리에 앉히지 않고 점장 후보로만 둔다.
     · options.silent === true — 안내 문구·화면 갱신은 부르는 쪽이 한 번에 한다(ensureStoryJoin).
     · 이미 들어와 있으면 아무것도 하지 않는다 — 재접속·재호출에도 한 번만. */
  function joinStoryStaff(name, role, options) {
    if (name === "서하" && role === "manager") return {ok: false, reason: "storyPartOnly"};
    const business = getBusiness();
    if (!business || !name) return {ok: false, reason: "unknown"};
    const autoPlace = !(options && options.place === false);
    const silent = Boolean(options && options.silent);
    if (role === "manager") {
      const employees = Array.isArray(business.employees) ? business.employees : (business.employees = []);
      const already = employees.includes(name);
      /* 대기 상태 합류(place:false)는 이미 점장 후보에 있으면 그대로 둔다 — 자리를 건드리지 않는다. */
      if (already && !autoPlace) {
        if (name === "노식") ensureWonsuHireReward(business);
        return {ok: true, role: "manager", placed: "", already: true, cost: 0};
      }
      if (!already) {
        employees.push(name);
        /* 다른 건물에서 일하고 있었으면 그 자리는 같은 세력 후보로 메운다(스카우트와 같은 규칙). */
        const spot = rivalPostOf(business, name);
        if (spot) replaceRivalWorker(business, spot.rival, name, employees);
      }
      /* 첫 점장 자리 — 점장이 아직 없는 첫 번째 영업 매장에 앉힌다. place:false 면 앉히지 않는다. */
      let placed = "";
      if (autoPlace) {
        const floors = Array.isArray(business.floors) ? business.floors : [];
        const store = floors.find(floor => storeIsOpen(floor) && !floor.manager);
        if (store) {
          store.manager = name;
          rankUpEnsurePostGrade(business, name, "manager");
          placed = storeLabelOf(business, store);
          if (name === "노식") notifyWonsuPlaced(business, name);
        }
      }
      if (!silent) {
        message = name + " 첫 점장 합류 · 비용 없음" + (placed ? " · " + placed + " 점장" : autoPlace ? "" : " · 대기");
        refreshOpenPanel();
      }
      if (name === "노식") ensureWonsuHireReward(business);
      return {ok: true, role: "manager", placed: placed, already: already, cost: 0};
    }
    if (isGuideOnlyCharacter(name) || isStoryLockedCharacter(name)) return {ok: false, reason: "storyLocked"};
    if (hiredStaffNames(business).has(name)) return {ok: false, reason: "hired"};
    /* 이미 점장 후보(employees)로 들여 둔 사람이면 알바로 한 번 더 넣지 않는다. */
    if (Array.isArray(business.employees) && business.employees.includes(name)) return {ok: false, reason: "hired"};
    const floor = addNamedStaff(business, name, "", [], {place: autoPlace});
    if (!silent) {
      message = name + " 첫 알바 합류 · 비용 없음" + (floor ? " · " + floor + "층 배치" : " · 대기");
      refreshOpenPanel();
    }
    return {ok: true, role: "part", floor: floor, already: false, cost: 0};
  }

  /* ── 1~2장 스토리 합류 확인 — 서하·노식 (2026-12-19 → 2026-12-22) ──
     2026-12-22 현민 님 — "스토리 캐릭터 … 받기 버튼 누르기 전까지는 보상이 안 들어오게" ·
     "수락 누르면 그때부터 진행".
     · 예전에는 3장이 열리면(또는 노식 면접 뒤) 서하(알바)·노식(점장 후보)을 비용 0으로
       자동 합류시켰다. 이제 그런 자동 합류는 없다 — 버튼을 누르지 않고 명단에 들어오거나
       경험치·보상이 붙는 길을 없앴다. 서하는 1장 직원 뽑기 확정, 노식은 1장 점장 뽑기로 들어온다.
     · 이미 명단에 있는 사람의 business.story.earlyJoin 표시만 맞춘다(기존 저장본 호환).
       이미 자동으로 합류해 버린 저장본의 명단과 earlyJoin flags 는 건드리지 않는다.
     · quest-story.js claim · guide.js flushJoin · 직원 관리 열기에서 불러도 이제 새로 합류하는 사람은 없다. */
  function ensureStoryJoin(businessArg) {
    const business = businessArg || getBusiness();
    if (!business) return {ok: false, reason: "none", joined: []};
    const story = business.story && typeof business.story === "object" ? business.story : (business.story = {});
    const chapter = Math.floor(Number(story.chapter) || 1);
    const nosikInterviewDone = business.guide?.seen?.openManager === true;
    const flags = story.earlyJoin && typeof story.earlyJoin === "object" ? story.earlyJoin : (story.earlyJoin = {});
    const namedList = Array.isArray(business.namedStaff) ? business.namedStaff : [];
    let changed = false;
    if (!flags.seoha && namedList.some(person => person && person.name === "서하")) {
      flags.seoha = true;
      changed = true;
    }
    if (!flags.wonsu && (chapter >= 3 || nosikInterviewDone)
      && Array.isArray(business.employees) && business.employees.includes("노식")) {
      flags.wonsu = true;
      changed = true;
    }
    if (changed) refreshOpenPanel();
    return {ok: true, joined: [], flags: Object.assign({}, flags)};
  }

  function scoutInfluencer(name, tier) {
    const business = getBusiness();
    if (!name) return {ok: false, reason: "unknown"};
    if (activeInfluencer(business)) return {ok: false, reason: "busy", name: business.influencer.name};
    const celebrity = tier === "연예인";
    const cost = celebrity ? 2_500_000 : 1_500_000;
    const bonus = influencerRanking().find(candidate => candidate.name === name)?.bonus
      ?? (celebrity ? INFLUENCER_TIERS.star.bonus : INFLUENCER_TIERS.rising.bonus);
    if (business.cash < cost) return {ok: false, reason: "cash"};
    business.cash -= cost;
    recordAdvertisingFee(business, cost, "모델 섭외 · " + name, "model");
    business.influencer = {
      name: name,
      multiplier: clampMultiplier(1 + bonus),
      expiresAt: modelContractEnd(), paidMonth: taxMonthKey(),
      cost: cost,
      interviewed: false,
    };
    message = name + " 섭외 완료 · 매출 +" + Math.round(bonus * 100) + "% · 게임 100일(실제 100시간)";
    refreshOpenPanel();
    return {ok: true, message: message, multiplier: business.influencer.multiplier};
  }

  function hireCharacterCard(name) {
    if (name === "노식" && openingNosikReserved(getBusiness())) return {ok: false, reason: "storyOnly"};
    if (name === "서하") return {ok: false, reason: "storyPartOnly"};
    if (isNamhwaScoutLocked(name)) return {ok: false, reason: "scoutLocked"};
    if (DRAW_ONLY_MANAGERS.has(name)) return {ok: false, reason: "drawOnly"};
    if (isStoryHelperOnlyCharacter(name)) return {ok: false, reason: "storyOnly"};
    if (isGuideOnlyCharacter(name)) return {ok: false, reason: "guideOnly"};
    /* 스토리 캐릭터는 메인 퀘스트로 해금된 뒤에만 채용된다(characters.js 의 STORY_* 목록). */
    if (isStoryLockedCharacter(name)) return {ok: false, reason: "storyLocked"};
    if (isStoryFigureOnlyCharacter(name)) return {ok: false, reason: "storyOnly"};
    const business = getBusiness();
    const person = CHARACTERS.find(entry => entry.name === name);
    if (!person) return {ok: false, reason: "unknown"};
    if (isRivalOwner(business, name)) return {ok: false, reason: "rival"};
    if (business.employees.includes(name)) return {ok: false, reason: "hired"};
    /* 스토리로 알바 합류한 사람(서하)은 점장으로 두 번 들어가지 않는다. */
    if (namedStaffList(business).some(person => person && person.name === name)) return {ok: false, reason: "hired"};
    if (business.cash < recruitmentCost(person, "manager")) return {ok: false, reason: "cash"};
    business.cash -= recruitmentCost(person, "manager");
    business.employees.push(name);
    /* 매장 줄 [채용]으로 들어와 있으면 그 자리에 바로 앉힌다. */
    const placed = placeHiredAt(name, hirePendingPost);
    hirePendingPost = null;
    message = placed || (name + " 채용 완료");
    if (name === "노식") ensureWonsuHireReward(business);
    refreshOpenPanel();
    guide("hire");
    return {ok: true, message: message};
  }

  /* 스카우트 — 다른 건물에서 일하는 장수를 제의비를 내고 데려온다.
     · 그 사람은 내 점장 후보(employees)에 들어가고, 직원 관리·매장 배치에 그대로 나온다.
     · 그가 앉아 있던 자리는 아직 채용하지 않은 장수(같은 세력 우선) 한 명이 대신 들어가,
       경쟁 건물은 늘 위·촉·오·군웅 4명씩을 유지한다. */
  function scoutCharacterCard(name) {
    if (name === "노식" && openingNosikReserved(getBusiness())) return {ok: false, reason: "storyOnly"};
    if (isNamhwaScoutLocked(name)) return {ok: false, reason: "scoutLocked"};
    if (DRAW_ONLY_MANAGERS.has(name)) return {ok: false, reason: "drawOnly"};
    if (isGuideOnlyCharacter(name)) return {ok: false, reason: "guideOnly"};
    /* 남화 그룹 스토리 캐릭터는 다른 건물에서 스카우트되지 않는다 — 채용으로만 합류. */
    if (isStoryCharacter(name)) return {ok: false, reason: "storyOnly"};
    const business = getBusiness();
    const person = CHARACTERS.find(entry => entry.name === name);
    if (!person) return {ok: false, reason: "unknown"};
    if (business.employees.includes(name)) return {ok: false, reason: "hired"};
    const spot = rivalPostOf(business, name);
    if (!spot) return {ok: false, reason: "rival"};
    /* 직원 자리는 직원 스카우트(scoutStaffCard)에서만 다룬다. */
    if (spot.post === RIVAL_WORKER_POST) return {ok: false, reason: "staffOnly"};
    const rival = spot.rival;
    const cost = scoutFee(person);
    if (business.cash < cost) return {ok: false, reason: "cash"};
    const employer = rival.name;
    business.cash -= cost;
    business.employees.push(name);
    const successor = replaceRivalWorker(business, rival, name, business.employees);
    const placed = placeHiredAt(name, hirePendingPost);
    hirePendingPost = null;
    message = name + " 스카우트 완료 · " + formatWon(cost)
      + (successor.name ? " · " + employer + " " + spot.post + " → " + successor.name + " " + successor.post : "")
      + (placed ? " · " + placed : "");
    if (name === "노식") ensureWonsuHireReward(business);
    /* 2026-12-20 로직 2단계 — s11-3 '스카우트 제의' 기록 훅: 스카우트 성공 시 scouted +1. */
    if (window.SGBQuestStory && typeof window.SGBQuestStory.note === "function") {
      try { window.SGBQuestStory.note("scout", business); } catch (error) { /* 기록 실패는 무시 */ }
    }
    guide("hire");
    refreshOpenPanel();
    return {ok: true, message: message, employer: employer, successor: successor.name, successorPost: successor.post};
  }

  function scoutStaffCard(name) {
    const business = getBusiness();
    if (!business || !name || isNamhwaFixedName(name) || isRecruitBlocked(name) || name === "서하") return {ok: false, reason: "locked"};
    if (business.employees.includes(name) || hiredStaffNames(business).has(name)) return {ok: false, reason: "hired"};
    const spot = rivalEmployeeSpot(business, name);
    if (!spot) return {ok: false, reason: "rival"};
    const cost = Math.round(namedRecruitmentCost(name) * ECONOMY.scoutMultiplier);
    if (business.cash < cost) return {ok: false, reason: "cash"};
    const person = scoutStaffCandidate(name);
    const employer = spot.rival.name || spot.rival.faction;
    business.cash -= cost;
    /* 점장 스카우트와 같은 규칙 — 그 자리에 아직 뽑지 않은 다른 장수가 무작위로 들어간다.
       (예전에는 같은 32명 풀에서만 다시 채워 방금 데려간 사람이 그대로 돌아왔다.) */
    const successor = replaceRivalWorker(business, spot.rival, name, [...business.employees, ...hiredStaffNames(business)]);
    addNamedStaff(business, name, person.sprite, person.lines, {place: false});
    fillRivalStaff(business.rivals, [...business.employees, ...hiredStaffNames(business)]);
    fillNamhwaStaff(business, [...business.employees, ...hiredStaffNames(business)]);
    message = name + " 직원 스카우트 완료 · " + employer + " → 대기"
      + (successor && successor.name ? " · " + employer + " " + RIVAL_WORKER_POST + " → " + successor.name : "")
      + " · " + formatWon(cost);
    refreshOpenPanel();
    return {ok: true, cost, employer, message, successor: successor && successor.name || ""};
  }

  /* 카드가 버튼 상태를 그릴 때 쓰는 현재 상태 */
  function hireState(name) {
    const business = getBusiness();
    const influencer = activeInfluencer(business);
    const spot = rivalPostOf(business, name);
    return {
      cash: business.cash,
      drawOnly: DRAW_ONLY_MANAGERS.has(name),
      hiredCharacter: business.employees.includes(name),
      rival: Boolean(spot),
      rivalBuilding: spot ? spot.rival.name : "",
      rivalPost: spot ? spot.post : "",
      scoutCost: scoutFee(personOf(name)),
      hiredStaff: namedStaffList(business).some(person => person.name === name),
      activeInfluencer: influencer ? influencer.name : "",
      albaCost: namedRecruitmentCost(name),
      characterCost: recruitmentCost(CHARACTERS.find(p => p.name === name), "manager"),
      celebrityCost: 2_500_000,
      influencerCost: 1_500_000,
    };
  }

  /* ---------------------------------------------------------
     레벨 시계 — 매장에 나와 일하는 사람의 경험치를 5초 정산 한 회차마다 쌓는다.
     따로 누르는 버튼은 없고, 게임 시간이 흐르면 저절로 Lv.이 오른다(현민 님 2026-12-13).
     탭이 백그라운드였으면 복귀했을 때 밀린 회차를 최대 24회까지 몰아 준다.
     --------------------------------------------------------- */
  let staffLevelTimer = 0;
  let staffLevelLastAt = 0;

  function startStaffLevelClock() {
    if (staffLevelTimer) return;
    staffLevelLastAt = Date.now();
    const step = Math.max(1000, Number(ECONOMY.salesIntervalMs) || 5000);
    staffLevelTimer = window.setInterval(() => {
      const business = getBusiness();
      if (!business) return;
      const now = Date.now();
      const elapsed = staffLevelLastAt ? now - staffLevelLastAt : step;
      let rounds = Math.max(1, Math.round(elapsed / step));
      if (rounds > STAFF_LEVEL.catchupMax) rounds = STAFF_LEVEL.catchupMax;
      staffLevelLastAt = now;
      tendGarden(business);
      const result = advanceStaffLevels(business, rounds);
      /* 주인공 레벨 — 매출·채용·승급에서 밀린 경험치를 같은 5초 시계에서 맞춘다(2026-12-16).
         자동 정산(income.js)·[매출 받기]·채용·승급이 언제 끝났든 이 시계가 한 번에 따라잡는다. */
      advancePlayerProgress(business);
      onChange();
      if (result.leveled.length && panel === "staff-status" && dialog.open) {
        const mine = result.leveled.find(entry => entry.name === statusTarget);
        message = mine
          ? mine.name + " Lv." + mine.level + " 달성 — 일하는 동안 저절로 올랐습니다"
          : result.leveled.map(entry => entry.name + " Lv." + entry.level).join(" · ")
            + " 달성 — 일하는 동안 저절로 올랐습니다";
        render();
      }
    }, step);
  }

  startStaffLevelClock();

  /* ── 텃밭 자동 농사 ON 판정 — 조조 조력자 퀘스트(quest-story.js)가 읽는다 (2026-12-19) ──
     readCrew 는 gardenActions 클로저 안이라 밖에서 못 부른다 — 같은 규칙만 밖으로 꺼낸다.
     팀(4칸)의 앞 2칸 gardenWorkers[0]·[1] 이 '대기 중인 점장'(employees 이면서 어느 매장의 점장·부점장도 아닌 사람,
     secretary 제외)이면 그 팀의 자동 농사가 켜진다 — readCrew.canAuto 와 같은 판정이다. */
  window.SGBGardenCrewState = function (businessArg) {
    const business = businessArg || (typeof getBusiness === "function" ? getBusiness() : null);
    if (!business) return {team1: false, team2: false, canAuto: false, managers: ["", ""], waitingManagers: 0, team1Staff: 0, team2Staff: 0};
    const secretaryName = business.secretary && business.secretary.name;
    const waiting = new Set();
    const waitingStaff = new Set();
    for (const entry of staffRoster(business)) {
      if (!entry || !entry.waiting || entry.name === secretaryName) continue;
      waiting.add(entry.name);
      /* 장수(character)가 아닌 대기 직원만 직원 자리(2·3 / 6·7번)에 앉을 수 있다 — gardenActions.readCrew 와 같은 규칙. */
      if (!entry.character) waitingStaff.add(entry.name);
    }
    const employees = new Set(Array.isArray(business.employees) ? business.employees : []);
    const slots = Array.isArray(business.gardenWorkers) ? business.gardenWorkers : [];
    const waitingManager = i => {
      const name = slots[i];
      return typeof name === "string" && name && employees.has(name) && waiting.has(name);
    };
    const waitingStaffAt = i => {
      const name = slots[i];
      return typeof name === "string" && Boolean(name) && waitingStaff.has(name);
    };
    const managers = [typeof slots[0] === "string" ? slots[0] : "", typeof slots[1] === "string" ? slots[1] : ""];
    /* 1조(0·1번 자리) · 2조(4·5번 자리: 분당 팀) 어느 쪽이든 대기 점장 2명이 앉으면 자동 농사가 켜진다 — readCrew.canAuto 와 같다. */
    const team1Count = [0, 1].filter(waitingManager).length;
    const team2Count = [4, 5].filter(waitingManager).length;
    const waitingManagers = Math.max(team1Count, team2Count);
    const team1 = team1Count === 2;
    const team2 = team2Count === 2;
    /* 2026-12-21 — 2장 4번(s2-4) '조조의 합류' 조건: 자동 농사가 켜진 조의 직원 자리(2·3 / 6·7번)에 직원이 앉았는가. */
    const team1Staff = [2, 3].filter(waitingStaffAt).length;
    const team2Staff = [6, 7].filter(waitingStaffAt).length;
    return {team1, team2, canAuto: team1 || team2, managers, waitingManagers,
      team1Count, team2Count, team1Staff, team2Staff};
  };
  if (window.SGBGarden) window.SGBGarden.crewState = window.SGBGardenCrewState;

  /* ── 첫 매장 개업 스토리 확장 (2026-12-19 현민 님) ─────────────────────
     · 노식이 점장 후보(employees)에 들어오면 점장 뽑기 코인 +1 — 딱 한 번.
       business.story.openStory.wonsuCoin 플래그로 재접속·재호출에도 중복 0.
     · 노식이 매장 점장 자리에 앉으면 guide.js 에 알린다 → '쉬는 장면 → 입구 노크 → 서하'
       차례를 guide.js 가 다른 창·팝업이 닫힌 뒤 500ms 여유를 두고 연다. */
  function openStoryToast(text) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = text;
    t.classList.add("on");
    window.clearTimeout(window.__sgbOpenStoryToast);
    window.__sgbOpenStoryToast = window.setTimeout(function () { t.classList.remove("on"); }, 3200);
  }
  function openStoryState(business) {
    if (!business) return null;
    const story = business.story && typeof business.story === "object" ? business.story : (business.story = {});
    return story.openStory && typeof story.openStory === "object" ? story.openStory : (story.openStory = {});
  }
  function ensureWonsuHireReward(businessArg, options) {
    const business = businessArg || getBusiness();
    if (!business) return false;
    const employees = Array.isArray(business.employees) ? business.employees : [];
    if (employees.indexOf("노식") < 0) return false;
    const flags = openStoryState(business);
    if (!flags || flags.wonsuCoin) return false;
    flags.wonsuCoin = true;
    business.drawCoins ||= {};
    business.drawCoins.manager = questCoins(business, "manager") + 1;
    const note = "노식 점장 채용 보상 · 점장 뽑기 코인 +1 (부점장 뽑기에 사용해 보세요)";
    if (!(options && options.silent)) {
      message = message ? message + " · " + note : note;
      openStoryToast(note);
    }
    /* 코인·플래그를 바로 저장한다 — 다음 저장을 기다리지 않아도 재접속에 그대로 남는다. */
    onChange();
    return true;
  }
  function notifyWonsuPlaced(businessArg, name) {
    /* 2026-12-21 (story-1221c) — 예전에는 노식이 점장 자리에 앉으면 여기서 guide.js 의
       '쉬는 장면 → 입구 노크 → 서하' 영상을 자동으로 열었다. 새 1장 흐름에서는
       노식 배치 보상(s1-8)으로 직원 뽑기 코인을 받고 → 직원 뽑기 확정으로 서하를 뽑은 뒤에만
       서하 영상(startSeohaCoinFilm)이 뜬다. 그래서 이 훅은 이제 아무 일도 하지 않는다(호출 호환만 유지). */
    const business = businessArg || getBusiness();
    if (!business) return false;
    if (name && name !== "노식") return false;
    return false;
  }
  window.SGBOpenStory = {
    ensureReward: function (businessArg) { return ensureWonsuHireReward(businessArg); },
    wonsuPlaced: function (name, businessArg) { return notifyWonsuPlaced(businessArg, name); },
  };

  window.SGBHire = {
    state: hireState,
    hireCharacter: hireCharacterCard,
    scoutCharacter: scoutCharacterCard,
    scoutStaff: scoutStaffCard,
    hireStaff: hireNamedStaff,
    /* 스토리로 합류(첫 매장 개업 직후 서하·노식) — 비용 0 */
    joinStoryStaff: joinStoryStaff,
    /* 1~2장 스토리 합류 확인 — 3장 이상이면 서하·노식을 대기 상태로 한 번만 넣는다 */
    ensureStoryJoin: ensureStoryJoin,
    scout: scoutInfluencer,
    openPanel: function (key) { open(key); },
  };

  /* 퀘스트 완료 팝업의 [이동] — 그 항목을 할 수 있는 화면을 연다(2026-12-18). */
  window.SGBOpenPanel = function (key) { if (key) open(key); };

  /* 자동 완료 팝업(SGBCheckAutoQuest, 파일 바깥의 전역 함수)이 [보상 받기]를 처리한 뒤
     저장·메인 화면·스토리 HUD 를 맞추고 열려 있던 패널을 닫는 통로.
     그 함수는 이 클로저의 onChange·dialog·getBusiness 를 볼 수 없어 여기서 연결한다. */
  window.SGBQuestRefresh = function () {
    onChange();
    if (dialog && dialog.open) dialog.close();
    if (typeof window.SGBSyncStoryHud === "function") window.SGBSyncStoryHud();
  };

  /* 2026-12-20 — quest-story.js 가 특별 장면(11장 아웃트로·12장 오프닝·시즌 2 예고)
     열람 기록(openingSeen·outroSeen·endingSeen)을 남긴 직후 저장만 이어서 한다.
     패널은 닫지 않고( SGBQuestRefresh 와 다름) 저장·메인 화면·스토리 HUD 만 맞춘다. */
  window.SGBQuestSave = function () {
    onChange();
    /* 2026-12-25 현민 님 — 텃밭 대화(비트)를 닫아 기록한 직후 텃밭 관리의 닫기 버튼 깜빡임을 바로 다시 맞춘다. */
    syncGardenClosePulse();
    if (typeof window.SGBSyncStoryHud === "function") window.SGBSyncStoryHud();
  };

  /* 상태창·레벨 — 매장 안 클릭(interior.js)·명단·시험 등이 같이 쓴다. */
  /* ── 미납 독촉(국세청·노동청) 통로 (2026-12-14) ─────────────────
     전화 화면(index.html)이 1초마다 tick으로 게임 시간을 흘리고, 이 창에서 받아 낸다.
     화면은 이 API만 통해 금액·경과 일수·가산세를 읽는다(숫자는 여기 한 곳에서만 센다). */
  window.SGBDues = {
    tick: function (now) {
      const business = getBusiness();
      if (!business) return {changed: false, closed: 0};
      const result = advanceDues(business, now || Date.now());
      if (runSecretaryAutoPay(business)) result.changed = true;
      if (result.changed) onChange();
      return result;
    },
    state: function () { return duesSummary(getBusiness()); },
    pay: function () {
      const result = payDues(getBusiness());
      if (result.ok) onChange();
      return result;
    },
    defer: function () {
      const result = deferDues(getBusiness());
      if (result.ok) onChange();
      return result;
    },
    /* 전화를 열어 봤다 — 울림만 멈춘다(느낌표·청구서는 그대로). */
    seen: function () {
      const result = markDuesSeen(getBusiness());
      return result;
    },
    /* 점검용 — 게임 시간을 한 번에 흘려보낸다(달이 끝나면 청구서가 생김). */
    advanceBy: function (ms) {
      const result = advanceDuesBy(getBusiness(), ms);
      onChange();
      return {closed: result.closed, state: duesSummary(getBusiness())};
    },
    payroll: function () { return duesPayrollTotal(getBusiness()); },
    rates: function () { return {tax: DUES_TAX_RATE, wage: DUES_WAGE_RATE, monthHours: DUES_MONTH_MS / 60 / 60 / 1000}; },
  };

  /* ── 은행 통로 (2026-12-15) ─────────────────────────────────
     화면과 점검 스크립트가 은행 숫자를 한 곳에서만 읽고 바꾸게 하는 작은 API다.
     실제 게임에서는 [은행] 버튼 → 은행 패널이 쓰고, 점검은 advanceBy로 하루를 흘린다.
     이자 정산은 세금·월급과 같은 게임 시계(SGBDues.tick → advanceDues)에서 돈다. */
  window.SGBBank = {
    state: function () {
      const business = getBusiness();
      if (!business) return null;
      settleBankDays(business);
      return bankSummary(business);
    },
    open: function () { open("bank"); },
    deposit: function (amount) {
      const result = bankDeposit(getBusiness(), amount);
      if (result.ok) onChange();
      return result;
    },
    withdraw: function (amount) {
      const result = bankWithdraw(getBusiness(), amount);
      if (result.ok) onChange();
      return result;
    },
    borrow: function (amount) {
      const result = bankBorrow(getBusiness(), amount);
      if (result.ok) onChange();
      return result;
    },
    repay: function (amount) {
      const result = bankRepay(getBusiness(), amount);
      if (result.ok) onChange();
      return result;
    },
    /* 점검용 — 게임 시간을 흘려 하루를 넘긴다. 이자도 같은 시계에서 붙는다. */
    advanceBy: function (ms) {
      if (window.SGBDues) window.SGBDues.advanceBy(ms);
      onChange();
      return bankSummary(getBusiness());
    },
    rates: function () {
      return {savings: BANK.savingsRate, loan: BANK.loanRate, dayMs: BANK.dayMs,
        limitRatio: BANK.loanLimitRatio, limitMin: BANK.loanLimitMin, limitMax: BANK.loanLimitMax};
    },
  };

  /* 승급(직급 5단계) 점검용 통로 — 실제 화면은 상태창·명단의 버튼을 쓴다.
     interior.js가 매장·사무실 인물에 등급 표시를 붙일 때도 mark()를 부른다. */
  window.SGBRankUp = {
    max: RANK_UP.max,
    titles: RANK_TITLES.slice(),
    special: {...RANK_SPECIAL},
    maxOf: function (name) { return rankUpMaxGrade(name); },
    legacyTitles: {...RANK_TITLE_LEGACY},
    postMin: {...RANK_POST_MIN_GRADE},
    title: rankUpLabel,
    postOf: function (name) { return rankUpPostLabel(getBusiness(), name); },
    grade: function (name) { return rankUpGradeOf(getBusiness(), name); },
    plan: function (name) { return rankUpPlan(getBusiness(), name); },
    promote: function (name) {
      const result = rankUpPromote(getBusiness(), name);
      if (result.ok) onChange();
      return result;
    },
    /* 인물 요소에 등급 표시(data-sgb-grade · is-rank1~3)를 붙인다. */
    mark: function (el, name) { markRankLook(el, getBusiness(), name); },
    requirements: function (name, grade) { return rankUpRequirements(getBusiness(), name, grade); },
    table: function () { return RANK_UP; },
  };

  /* ── 주인공 레벨·아버지의 유품 통로 (현민 님 2026-12-16) ─────────────────
     화면(상단 HUD·내 프로필)과 점검 스크립트·퀘스트가 같은 규칙을 쓰게 하는 작은 API다.
     퀘스트 시스템이 생기면 이 두 줄만 이으면 된다.
       SGBYupum.unlock(1|2|3)            — 유품 발견(순서대로 하나씩)
       SGBPlayer.addExp(amount, "quest") — 퀘스트 완료 경험치
     · 유품 API는 window.SGBYupum 으로 따로 둔다 — 같은 파일 묶음의 story.js 가
       window.SGBStory(남화 그룹 해금·흑화 전환)를 이미 쓰고 있어, 한 이름에 담으면
       나중에 로드되는 쪽이 앞의 것을 통째로 덮어쓴다(2026-12-16 통합).
     · 대신 SGBStory 쪽에도 같은 함수를 별칭으로 붙인다(attach) — 스토리 훅이
       SGBStory.unlockYupum(1) 처럼 한 곳에서 부를 수 있게. state/items 이름이
       겹치지 않도록 SGBStory 에는 unlockYupum·equipYupum·yupumState·yupumItems 로 붙인다.
     패널이 닫혀 있을 때는 화면 문구를 쓰지 않는다(render는 열린 패널을 전제로 한다). */
  function playerStatusText(text) {
    if (panel && dialog.open) update(text);
    else onChange();
  }

  window.SGBPlayer = {
    info: function () { return playerLevelInfo(getBusiness()); },
    addExp: function (amount, reason) {
      const result = addPlayerExp(getBusiness(), amount, reason || "manual");
      if (result.ok && result.gain) onChange();
      return result;
    },
    /* 점검용 — 누적 매출·채용·승급에서 밀린 경험치를 지금 맞춘다. */
    sync: function () {
      const result = advancePlayerProgress(getBusiness());
      onChange();
      return result;
    },
    table: function () { return {...PLAYER_EXP}; },
    curve: function (level) { return playerExpNeed(level); },
    max: PLAYER_LEVEL.max,
    /* ── 주인공 전역 스탯 (2026-12-19) ──────────────────────────────
       stats()  지금 배분 상태·미분배 포인트
       offer()  지금 보여 줄 3택1 후보(없으면 null) — 저장된 같은 후보
       choose(key)  후보 하나 고르기(후보에 없으면 notOffered)
       resetStats() 배분 초기화(레벨·경험치·유품 그대로) */
    stats: function () { return playerStatsInfo(getBusiness()); },
    offer: function () { return ensurePlayerStatsOffer(getBusiness()); },
    choose: function (key) {
      const result = choosePlayerStat(getBusiness(), key);
      if (result.ok) { statsDialogAfterChange(); if (statsDialog.open) renderStatsDialog(); }
      return result;
    },
    resetStats: function () {
      const result = resetPlayerStats(getBusiness());
      if (result.ok) { statsDialogAfterChange(); if (statsDialog.open) renderStatsDialog(); }
      return result;
    },
    openStats: function (source) { openStatsDialog(source || "manual"); },
    statStep: function () { return {level: PLAYER_STAT_STEP_LEVEL, points: PLAYER_STAT_STEP_POINTS}; },
    statsTable: function () { return PLAYER_STATS.map(def => ({...def})); },
    resetCost: function () { return {...PLAYER_STAT_RESET}; },
  };

  window.SGBYupum = {
    /* 아버지의 유품 발견 — 퀘스트가 이 한 줄을 부르면 그 유품이 장착 가능해진다. */
    unlock: function (number) {
      const result = unlockYupum(getBusiness(), number);
      if (!result.ok) {
        if (result.message) playerStatusText(result.message);
        return result;
      }
      playerStatusText(result.already
        ? result.item.name + " 유품은 이미 발견했습니다"
        : "아버지의 유품 발견 · " + result.item.name + " · 영물 칸에서 장착할 수 있습니다");
      return result;
    },
    /* 장착·해제 — 칸 번호 = 유품 번호. */
    equip: function (number, on) {
      const result = setYupumEquipped(getBusiness(), number, on);
      if (!result.ok) return result;
      /* 2026-12-25 — 장착 완료 안내를 패널 상태 줄에 남긴다(내 프로필 유품 칸 장착과 같은 문구). */
      const bonusPercent = Math.round(yupumExpBonus(getBusiness()) * 100);
      playerStatusText(result.item.name + (result.equipped ? " 장착" : " 해제")
        + (bonusPercent ? " · 경험치 획득 +" + bonusPercent + "%" : ""));
      return result;
    },
    state: function () { return yupumStateOf(getBusiness()); },
    items: function () { return YUPUM_ITEMS.map(item => ({...item})); },
    /* story.js 의 SGBStory(남화 그룹 스토리 상태)에 같은 함수를 별칭으로 붙인다.
       state/items 라는 흔한 이름이 서로 덮지 않게 이름을 풀어 쓴다. */
    attach: function (story) {
      if (!story || typeof story !== "object") return null;
      story.unlockYupum = window.SGBYupum.unlock;
      story.equipYupum = window.SGBYupum.equip;
      story.yupumState = window.SGBYupum.state;
      story.yupumItems = window.SGBYupum.items;
      return story;
    },
  };
  /* story.js 는 이 파일 뒤에 로드되므로, 그때 한 번 더 붙인다(story.js 끝의 SGBYupum.attach). */
  window.SGBYupum.attach(window.SGBStory);

  /* ── 증거 제작 API (2026-12-18 현민 님 새 기획) ──────────────────────────
     점검·다른 파일(guide.js 의 녹음기 재생 등)이 쓰는 통로. 화면은 myeongmul.js 증거 제작 탭. */
  window.SGBEvidence = {
    items: function () { return EVIDENCE_ITEMS.map(item => ({...item, market: item.market ? {...item.market} : null, parts: (item.parts || []).map(part => ({...part}))})); },
    /* 증거 3종의 지금 상태 — 잠금·재료·보유·봉인을 한 번에. */
    state: function () {
      const business = getBusiness();
      return EVIDENCE_ITEMS.map(item => {
        const lock = evidenceLockState(business, item);
        const mats = evidenceMaterialState(business, item);
        return {
          id: item.id, name: item.name, chapter: item.chapter, action: item.action,
          done: lock.done, locked: lock.locked, chapterLocked: lock.chapterLocked,
          prevLocked: lock.prevLocked, reason: lock.reason, needChapter: lock.needChapter,
          recipe: {cost: item.cost, market: mats.market ? {key: mats.market.key, name: mats.market.name, unit: mats.market.unit, qty: mats.market.qty, have: mats.market.have, ok: mats.market.ok} : null,
            parts: mats.rows.map(row => ({key: row.key, name: row.name, qty: row.qty, have: row.have, ok: row.ok}))},
          cash: mats.cash, cashOk: mats.cashOk, marketOk: mats.marketOk,
          canCraft: !lock.done && !lock.locked && mats.ok, shortages: mats.shortages.slice(),
        };
      });
    },
    /* 점검용 — 증거 하나를 실제 재료·비용으로 완성한다(화면의 [복원]/[수리]와 같은 함수). */
    craft: function (id) {
      const item = evidenceItemById(id);
      if (!item) return {ok: false, reason: "unknown"};
      const result = craftEvidenceItem(getBusiness(), item);
      if (result.ok) {
        onChange();
        if (panel && dialog.open) render();
      }
      return result;
    },
    recorder: function () { return evidenceRecorderState(getBusiness()); },
    /* 12장 이사회 장면이 뜰 때 가이드·스토리 창이 부른다 — 이때 처음 봉인이 풀린다. */
    playRecorder: function () {
      const state = playRecorder(getBusiness());
      onChange();
      if (panel && dialog.open && panel === "myeongmul") render();
      return state;
    },
  };

  /* SD 액세서리 점검용 API (2026-12-19) — 상태창 버튼과 같은 함수(SGBAccessories)를 쓴다.
     · state(이름) → {hat, glasses, necklace} · worn(이름) → 낀 칸 key 배열 · owns(key) → 샀는지
     · toggle(이름, "hat"|"glasses"|"necklace") → 저장·화면 갱신까지
     · buy("glasses"|"hat"|"necklace"|"bundle") → [구매]와 같은 지급(테스트 기간 결제 없이) */
  window.SGBStaffAccessories = {
    state: function (name) { return window.SGBAccessories ? window.SGBAccessories.stateOf(getBusiness(), name) : {}; },
    worn: function (name) { return window.SGBAccessories ? window.SGBAccessories.worn(getBusiness(), name).map(slot => slot.key) : []; },
    owns: function (key) { return window.SGBAccessories ? window.SGBAccessories.owns(getBusiness(), key) : false; },
    toggle: function (name, key) {
      const business = getBusiness();
      const result = window.SGBAccessories ? window.SGBAccessories.toggle(business, name, key) : {ok: false, reason: "missing"};
      if (result.ok) {
        window.SGBAccessories.refreshAll();
        onChange();
        if (panel === "staff-status" && dialog.open) render();
      }
      return result;
    },
    buy: function (key) {
      const business = getBusiness();
      const result = window.SGBAccessories ? window.SGBAccessories.buy(business, key) : {ok: false, reason: "missing"};
      if (result.ok) {
        window.SGBAccessories.refreshAll();
        onChange();
        if ((panel === "staff-status" || panel === "shop") && dialog.open) render();
      }
      return result;
    },
  };

  window.SGBStaffStatus = {
    open: openStatus,
    info: function (name) { return staffStatusInfo(getBusiness(), name); },
    level: function (name) { return staffLevelRecord(getBusiness(), name); },
    /* 점검용 — 작물·식자재 레벨 올리기(창의 버튼과 같은 함수를 쓴다). */
    feedStock: function () { return staffFeedStock(getBusiness()); },
    feed: function (name, group, key, mode) {
      const result = feedStaffLevel(getBusiness(), name, group, key, mode || "one");
      if (result.ok) { onChange(); if (panel === "staff-status" && dialog.open) render(); }
      return result;
    },
    /* 직급 구간에 앉힌 기본 능력치 — 매장 안 점장·부점장 이름줄도 이 숫자를 쓴다. */
    stats: function (name, rank) {
      const info = staffStatusInfo(getBusiness(), name);
      const person = info?.person || null;
      return withFamousStats(gradeStatsOf(name, rank || info?.gradeRank || "staff", person,
        rankUpGradeOf(getBusiness(), name)), famousEquipped(getBusiness(), name), name);
    },
    band: statBandText,
    working: function () { return staffWorkingRoster(getBusiness()); },
    advance: function (rounds) {
      const result = advanceStaffLevels(getBusiness(), rounds || 1);
      onChange();
      if (panel === "staff-status" && dialog.open) render();
      return result;
    },
    weeklyHaters: function () { return {count: haterWeeklyCount(getBusiness()), names: weeklyHaterNames(getBusiness())}; },
    /* 점검용 — 악플러 등장 카운터를 한 번 올린다(실제 게임에서는 index.html addCall이 부른다) */
    hater: function () { const count = noteHaterAppearance(getBusiness()); onChange(); return count; },
    /* 점검용 — 세금 정산·영수증. 실제로는 「내 프로필」의 [세금 정산]이 부른다. */
    tax: function () {
      return {paid: taxSettlementOf(getBusiness()), history: taxHistoryOf(getBusiness()), costs: monthlyCostBreakdown(getBusiness())};
    },
    settleTax: function () {
      const result = settleMonthlyTax(getBusiness());
      onChange();
      if (panel === "owner-profile" && dialog.open) render();
      return result;
    },
  };

  /* ── 부지 상점 인력 API (2026-12-14) ──────────────────────────
     현민 님 "왼쪽 부지 점장 1명·직원 1명 배치 추가".
     부지 내부 팝업(lot-interior.js)이 점장·직원 카드에서 바로 배치·교체·해제하고
     레벨·매출 상태창을 열 수 있게 작은 통로를 둔다.
       · 점장 후보 = 내가 채용한 장수(employees) 전체 — 이미 다른 매장 점장이면 그 자리를 비우고 온다.
       · 직원 후보 = 대기 중인 이름 있는 직원 + 이름 없이 센 알바(staffCount). */
  function lotFaceImage(name) {
    if (!name) return "";
    const person = CHARACTERS.find(entry => entry.name === name) || null;
    if (person) {
      const path = personImagePath(person);
      if (path) return path;
    }
    const candidate = candidateIndex().get(name) || null;
    if (candidate && candidate.image) return candidate.image;
    const part = partTimePool().find(entry => entry.name === name) || null;
    if (part && part.sdImage) return part.sdImage;
    const named = namedStaffList(getBusiness()).find(entry => entry && entry.name === name) || null;
    const sprite = named ? named.sprite || "" : "";
    if (!sprite) return "";
    return /^(\.?\/)?assets\//.test(sprite) || /^https?:/.test(sprite) ? sprite : "assets/ambient/" + sprite;
  }

  function lotStaffState(index) {
    const business = getBusiness();
    const at = Math.max(0, Math.floor(Number(index) || 0));
    const lot = business && Array.isArray(business.lots) ? business.lots[at] || null : null;
    const def = lotBuildingDef(lot);
    if (!business || !def) return {built: false, index: at};
    const onLot = staffOnLot(business, at);
    const count = storeStaffOf(lot);
    const manager = lot.manager || "";
    const named = onLot[0] || null;
    const waiting = waitingNamedStaff(business);
    return {
      built: true, index: at, name: def.name, trait: def.trait, slots: LOT_STAFF_SLOTS,
      manager: manager
        ? {name: manager, level: staffLevelOf(business, manager), image: lotFaceImage(manager)}
        : null,
      staff: named
        ? {name: named.name, level: staffLevelOf(business, named.name), image: lotFaceImage(named.name), anonymous: false}
        : (count ? {name: "", level: 0, image: "", anonymous: count} : null),
      staffCount: count,
      income: lotIncomeAmount(business, lot),
      incomeNoStaff: lotIncomeBase(business, lot),
      baseIncome: def.income,
      managerCandidates: (Array.isArray(business.employees) ? business.employees : []).map(name => ({
        name, level: staffLevelOf(business, name), image: lotFaceImage(name), here: manager === name,
      })),
      staffCandidates: [
        ...onLot.slice(0, 1).map(person => ({
          name: person.name, level: staffLevelOf(business, person.name), image: lotFaceImage(person.name),
          anonymous: false, here: true,
        })),
        ...waiting.map(person => ({
          name: person.name, level: staffLevelOf(business, person.name), image: lotFaceImage(person.name), anonymous: false,
        })),
        ...(staffTotals(business).waiting > waiting.length
          ? [{name: "", level: 0, image: "", anonymous: true}] : []),
      ],
    };
  }

  function setLotManagerPost(index, name) {
    const business = getBusiness();
    const at = Math.max(0, Math.floor(Number(index) || 0));
    const lot = business && Array.isArray(business.lots) ? business.lots[at] || null : null;
    if (!business || !lotBuildingDef(lot)) return {ok: false, reason: "building"};
    if (name && !(Array.isArray(business.employees) && business.employees.includes(name))) {
      return {ok: false, reason: "character"};
    }
    if (name) {
      for (const store of staffableStoreList(business)) {
        if (store === lot) continue;
        if (store.manager === name) store.manager = "";
        if (viceManagerOf(store) === name) store.viceManager = "";
      }
    }
    lot.manager = name || "";
    if (name === "노식") notifyWonsuPlaced(business, name);
    /* 부지 상점 점장 자리도 대리 등급부터 — 앉힌 그 자리에서 최소 등급을 맞춘다. */
    const gradeUp = name ? rankUpEnsurePostGrade(business, name, "manager") : {changed: false};
    onChange();
    return {ok: true, state: lotStaffState(at),
      gradeUp: gradeUp.changed ? {grade: gradeUp.grade, title: rankUpLabel(gradeUp.grade)} : null};
  }

  function setLotStaffPost(index, name) {
    const business = getBusiness();
    const at = Math.max(0, Math.floor(Number(index) || 0));
    const lot = business && Array.isArray(business.lots) ? business.lots[at] || null : null;
    if (!business || !lotBuildingDef(lot)) return {ok: false, reason: "building"};
    if (!name) {
      const ok = removeLotStaff(business, lot, at);
      if (ok) onChange();
      return {ok, state: lotStaffState(at)};
    }
    const person = namedStaffList(business).find(entry => entry && entry.name === name) || null;
    if (!person) {
      if (!addLotStaff(business, lot, at)) return {ok: false, reason: "slot", state: lotStaffState(at)};
      onChange();
      return {ok: true, state: lotStaffState(at)};
    }
    if (!moveNamedStaffToLot(business, person, at)) return {ok: false, reason: "slot", state: lotStaffState(at)};
    onChange();
    return {ok: true, state: lotStaffState(at)};
  }

  /* ── 부지 상점 [자동 배치] (2026-12-14) ────────────────────────
     현민 님 "왼쪽 부지도 직원 점장 자동 배치 버튼 만들어줘".
     층 매장 내부(interior.js)의 [자동 배치]와 같은 톤으로, 부지 상점의 빈 자리만 채운다.
       · 점장 — 내가 채용한 장수 중 아직 아무 매장 점장·부점장도, 비서도 아닌 사람.
         레벨이 정산에 바로 붙으므로 레벨 먼저, 레벨이 같으면 능력치 평균(성실성·기술·
         직원과의 케미·평판)이 높은 사람을 앉힌다.
       · 직원 — 대기 중인 이름 있는 직원을 레벨 높은 순으로 한 명. 없으면 이름 없이 센
         알바 1명(lot.staffAssigned)을 세운다.
       · 이미 사람이 서 있는 자리는 그대로 두고, 채울 자리가 없거나 대기 인력이 없으면
         그 이유를 message로 돌려준다(화면은 그 문장을 그대로 보여 준다). */
  function lotManagerScore(business, name) {
    const values = Object.values(personOf(name)?.stats || {}).map(Number).filter(Number.isFinite);
    return {
      level: staffLevelOf(business, name),
      stat: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0,
    };
  }

  function autoAssignLotStaff(index) {
    const business = getBusiness();
    const at = Math.max(0, Math.floor(Number(index) || 0));
    const lots = business && Array.isArray(business.lots) ? business.lots : [];
    const lot = lots[at] || null;
    if (!business || !lotBuildingDef(lot)) {
      return {ok: false, count: 0, reason: "building", message: "배치할 부지 상점이 없습니다."};
    }

    /* 이미 자리가 있는 사람 — 다른 매장 점장·부점장, 배치된 직원, 비서는 대기로 보지 않는다. */
    const used = new Set();
    for (const store of staffableStoreList(business)) {
      if (store.manager) used.add(store.manager);
      const vice = viceManagerOf(store);
      if (vice) used.add(vice);
    }
    const secretary = business.secretary?.name;
    if (secretary) used.add(secretary);
    for (const person of namedStaffList(business)) {
      if (person?.name && (Number(person.floor) || lotOfPerson(person) >= 0)) used.add(person.name);
    }

    let manager = "";
    if (!lot.manager) {
      manager = (Array.isArray(business.employees) ? business.employees : [])
        .filter(name => name && !used.has(name))
        .sort((a, b) => {
          const left = lotManagerScore(business, a);
          const right = lotManagerScore(business, b);
          return (right.level - left.level) || (right.stat - left.stat) || a.localeCompare(b, "ko");
        })[0] || "";
      if (manager) {
        lot.manager = manager;
        rankUpEnsurePostGrade(business, manager, "manager");
        used.add(manager);
        if (manager === "노식") notifyWonsuPlaced(business, manager);
      }
    }

    let staff = "";
    let alba = false;
    if (storeStaffOf(lot) < LOT_STAFF_SLOTS) {
      const waiting = waitingNamedStaff(business)
        .filter(person => person && !used.has(person.name))
        .sort((a, b) => staffLevelOf(business, b.name) - staffLevelOf(business, a.name));
      if (waiting.length && moveNamedStaffToLot(business, waiting[0], at)) {
        staff = waiting[0].name;
      } else if (staffTotals(business).waiting > 0) {
        lot.staffAssigned = Math.min(LOT_STAFF_SLOTS, storeStaffOf(lot) + 1);
        alba = true;
      }
    }

    const placed = [];
    if (manager) placed.push("점장 " + manager);
    if (staff) placed.push("직원 " + staff);
    else if (alba) placed.push("직원 1명(알바)");
    if (placed.length) onChange();

    /* 아직 빈 자리 — 왜 채우지 못했는지 문장으로 남긴다. */
    const empty = [];
    if (!lot.manager) empty.push("점장");
    if (storeStaffOf(lot) < LOT_STAFF_SLOTS) empty.push("직원");
    const message = placed.length
      ? "자동 배치 완료 · " + placed.join(" · ")
        + (empty.length ? " · 빈 " + empty.join("·") + " 자리는 대기 없음" : "")
      : (!empty.length ? "점장·직원 자리가 이미 다 찼습니다."
        : (empty.length > 1 ? "대기 중인 점장·직원이 없습니다."
          : "대기 중인 " + empty[0] + "이 없습니다."));
    return {ok: placed.length > 0, count: placed.length, manager, staff, alba,
      message, state: lotStaffState(at)};
  }

  window.SGBLotStaff = {
    state: lotStaffState,
    setManager: setLotManagerPost,
    setStaff: setLotStaffPost,
    autoAssign: autoAssignLotStaff,
    openStatus: openStatus,
    label: function (index) { return LOT_NAMES[Math.max(0, Math.floor(Number(index) || 0))] || "부지"; },
  };

  return {open, openStatus};
}

/* ═══════════════════════════════════════════════════════════════
   은행 — 예금 · 대출 (2026-12-15 현민 님)
     · 통화 "부동산 왼쪽으로 은행 버튼 하나 만들어 줄래?" →
       "눌렀을 때 예금·대출 같은 은행 화면"으로 확인받아 만든 화면이다.
     · 게임 하루는 세금·월급 달력과 **같은 시계**를 쓴다 — business.dues.playedMs
       (플레이한 시간을 세는 값, 1게임일 = 1시간). 이자는 그 시계가 하루를 넘길 때
       advanceDues 안에서 함께 정산된다(따로 도는 시계를 만들지 않는다).
     · 저장 구조 — business.bank = {
         savings: {balance, markedAt, openedAt},   예금 잔액 · 마지막 정산 게임시각
         loan:    {balance, markedAt, openedAt},   대출 원금(이자 포함) · 같은 값
         earned, paid, days, log[]                 받은 예금 이자 · 낸 대출 이자 · 정산 일수 · 기록
       }
       예전 저장본에는 bank 필드가 아예 없다 — 없으면 지금 시각부터 새로 세므로 그대로 열린다.
     · 이자율·한도·최소 금액은 아래 BANK 한 곳에서만 정한다(화면·계산 모두 이 값을 읽는다).
   ═══════════════════════════════════════════════════════════════ */
const BANK = {
  dayMs: 60 * 60 * 1000,      /* 게임 하루 = 1시간 (DUES_DAY_MS와 같은 값) */
  savingsRate: 0.005,         /* 예금 — 하루 0.5% 복리 (게임 한 달 30일이면 약 +16%) */
  termMonths: 12,
  loanRate: 0.008,            /* 대출 — 하루 0.8% 복리 (게임 한 달 30일이면 약 +27%) */
  /* 2026-12-25 현민 님 — "적은 금액은 맡겨 지지가 않아": 예금 맡기기·찾기 최소 금액을 100만 원 → 1원으로 */
  depositMin: 1,              /* 한 번에 맡기는 최소 금액 — 1원 */
  withdrawMin: 1,             /* 한 번에 찾는 최소 금액 — 1원 */
  loanMin: 1_000_000,         /* 한 번에 빌리는 최소 금액 — 100만 원 */
  loanLimitRatio: 0.5,        /* 대출 한도 = 건물 가치의 50% */
  loanLimitMin: 50_000_000,   /* 한도 하한 — 5,000만 원 */
  loanLimitMax: 500_000_000,  /* 한도 상한 — 5억 원 */
  maxDaysPerSettle: 24,       /* 한 번에 굴리는 게임 일수 상한(저장본이 어긋났을 때의 안전장치) */
  keepLogs: 6,                /* 화면에 남기는 정산 기록 수 */
};

/* 금액은 원 단위까지 그대로 다룬다 — 2026-12-25 현민 님 "적은 금액은 맡겨 지지가 않아"
   (예금 최소 100만 원 → 1원, 예전에는 1만 원 단위로 내렸다). */
function bankAmountOf(value) {
  const raw = Math.round(Number(value) || 0);
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  return raw;
}

function bankSlotOf(slot) {
  if (!slot || typeof slot !== "object" || Array.isArray(slot)) slot = {};
  const balance = Number(slot.balance);
  slot.balance = Number.isFinite(balance) ? Math.max(0, Math.round(balance)) : 0;
  const markedAt = Number(slot.markedAt);
  slot.markedAt = Number.isFinite(markedAt) ? Math.max(0, Math.round(markedAt)) : 0;
  const openedAt = Number(slot.openedAt);
  slot.openedAt = Number.isFinite(openedAt) ? Math.max(0, Math.round(openedAt)) : 0;
  return slot;
}

/* 게임 시계 — 세금·월급 달력이 세는 그 값(playedMs). */
function bankClock(business) {
  const dues = duesLedgerOf(business);
  return dues ? Math.max(0, Number(dues.playedMs) || 0) : 0;
}

/* business.bank를 읽거나 새로 만든다. 처음 만든 칸은 지금 시각에서 세기 시작한다. */
function bankRecord(business) {
  if (!business || typeof business !== "object") return null;
  let bank = business.bank;
  if (!bank || typeof bank !== "object" || Array.isArray(bank)) bank = business.bank = {};
  const clock = bankClock(business);
  for (const key of ["savings", "loan"]) {
    const slot = bankSlotOf(bank[key]);
    if (!slot.markedAt && !slot.balance) slot.markedAt = clock;
    if (slot.markedAt > clock) slot.markedAt = clock;
    bank[key] = slot;
  }
  // 이전 저장본은 원금과 이자가 구분되지 않아 기존 잔액에서 새 상환 일정을 시작한다.
  if (!Array.isArray(bank.loan.plans) || !bank.loan.balance) {
    bank.loan.plans = bank.loan.balance ? [loanPlan(bank.loan.balance, clock)] : [];
  }
  if (!Number.isFinite(Number(bank.earned))) bank.earned = 0;
  if (!Number.isFinite(Number(bank.paid))) bank.paid = 0;
  if (!Number.isFinite(Number(bank.days))) bank.days = 0;
  if (!Array.isArray(bank.log)) bank.log = [];
  return bank;
}

/* 게임 하루가 지날 때마다 이자를 굴린다 — advanceDues가 게임 시간을 흘릴 때 함께 부른다. */
function settleBankDays(business, clock = null) {
  const bank = bankRecord(business);
  const out = {changed: false, days: 0, savingsDays: 0, loanDays: 0, savingsInterest: 0, loanInterest: 0};
  if (!bank) return out;
  const now = (clock === null || clock === undefined || clock === "")
    ? bankClock(business)
    : Math.max(0, Math.round(Number(clock)) || 0);
  const take = (slot, rate) => {
    if (slot.markedAt > now) slot.markedAt = now;
    let days = Math.floor((now - slot.markedAt) / BANK.dayMs);
    if (days <= 0) return {days: 0, interest: 0};
    if (days > BANK.maxDaysPerSettle) days = BANK.maxDaysPerSettle;
    slot.markedAt += days * BANK.dayMs;
    if (slot.balance <= 0) return {days, interest: 0};
    const interest = Math.round(slot.balance * (Math.pow(1 + rate, days) - 1));
    if (interest > 0) slot.balance += interest;
    return {days, interest: interest > 0 ? interest : 0};
  };
  const savings = take(bank.savings, BANK.savingsRate);
  const loan = take(bank.loan, BANK.loanRate);
  if (savings.days > 0 || loan.days > 0) {
    out.changed = true;
    out.days = Math.max(savings.days, loan.days);
    out.savingsDays = savings.days;
    out.loanDays = loan.days;
    out.savingsInterest = savings.interest;
    out.loanInterest = loan.interest;
    if (savings.interest) bank.earned += savings.interest;
    if (loan.interest) bank.paid += loan.interest;
    bank.days += out.days;
    const at = now;
    if (savings.interest) bank.log.push({at, kind: "savings", amount: savings.interest});
    if (loan.interest) bank.log.push({at, kind: "loan", amount: loan.interest});
    if (bank.log.length > BANK.keepLogs * 3) bank.log = bank.log.slice(-BANK.keepLogs * 3);
  }
  return out;
}

/* 대출 한도 — 건물 가치의 절반(최소 5,000만 · 최대 5억). */
function bankLimit(business) {
  if (!business || !Array.isArray(business.lots)) return BANK.loanLimitMin;
  let worth = 0;
  try { worth = Math.max(0, Number(buildingValue(business)) || 0); } catch (error) { worth = 0; }
  const raw = Math.round(worth * BANK.loanLimitRatio);
  return Math.max(BANK.loanLimitMin, Math.min(BANK.loanLimitMax, raw));
}

/* 화면·API가 같이 쓰는 한 벌의 숫자 (정산은 하지 않는다 — settleBankDays가 먼저). */
function bankSummary(business) {
  const bank = bankRecord(business);
  if (!bank) return null;
  const clock = bankClock(business);
  const limit = bankLimit(business);
  const leftMs = slot => (slot.balance > 0
    ? Math.max(0, BANK.dayMs - ((clock - slot.markedAt) % BANK.dayMs))
    : 0);
  return {
    cash: Math.max(0, Math.round(Number(business.cash) || 0)),
    clock,
    dayMs: BANK.dayMs,
    days: bank.days,
    savings: {
      balance: bank.savings.balance,
      rate: BANK.savingsRate,
      nextInMs: leftMs(bank.savings),
      nextInterest: Math.round(bank.savings.balance * BANK.savingsRate),
      earned: bank.earned,
    },
    loan: {
      balance: bank.loan.balance,
      rate: BANK.loanRate,
      limit,
      available: Math.max(0, limit - bank.loan.balance),
      nextInMs: leftMs(bank.loan),
      nextInterest: Math.round(bank.loan.balance * BANK.loanRate),
      paid: bank.paid,
    },
    min: {deposit: BANK.depositMin, withdraw: BANK.withdrawMin, loan: BANK.loanMin},
    logs: bank.log.slice(-BANK.keepLogs).reverse(),
  };
}

/* 예금에 맡긴다 — 현금에서 빼서 예금 잔액에 넣는다. */
function bankDeposit(business, value) {
  const bank = bankRecord(business);
  if (!bank) return {ok: false, reason: "none"};
  settleBankDays(business);
  const amount = bankAmountOf(value);
  if (amount <= 0) return {ok: false, reason: "amount"};
  if (amount < BANK.depositMin) return {ok: false, reason: "min", min: BANK.depositMin};
  if ((Number(business.cash) || 0) < amount) return {ok: false, reason: "cash", cash: business.cash};
  const clock = bankClock(business);
  business.cash -= amount;
  if (bank.savings.balance <= 0) bank.savings.openedAt = clock;
  bank.savings.balance += amount;
  return {ok: true, amount, balance: bank.savings.balance, cash: business.cash, state: bankSummary(business)};
}

/* 중도 해지·출금 — 받은 이자는 그대로 두고 잔액에서 뺀다(아직 차지 않은 하루는 이자가 없다). */
function bankWithdraw(business, value) {
  const bank = bankRecord(business);
  if (!bank) return {ok: false, reason: "none"};
  settleBankDays(business);
  if (bank.savings.balance <= 0) return {ok: false, reason: "empty"};
  const amount = bankAmountOf(value);
  if (amount <= 0) return {ok: false, reason: "amount"};
  if (amount > bank.savings.balance) return {ok: false, reason: "over", balance: bank.savings.balance};
  if (amount < bank.savings.balance && amount < BANK.withdrawMin) {
    return {ok: false, reason: "min", min: BANK.withdrawMin};
  }
  const clock = bankClock(business);
  bank.savings.balance -= amount;
  business.cash += amount;
  /* 다 찾아 비우면 시계를 지금으로 되돌린다 — 다음에 맡긴 돈이 예전 하루를 물려받지 않게. */
  if (bank.savings.balance <= 0) {
    bank.savings.balance = 0;
    bank.savings.openedAt = 0;
    bank.savings.markedAt = clock;
  }
  return {ok: true, amount, balance: bank.savings.balance, cash: business.cash, state: bankSummary(business)};
}

/* 전액 해지 — 정산을 먼저 맞춘 뒤 그때의 잔액을 모두 찾는다(자투리 안 남게). */
function bankWithdrawAll(business) {
  const bank = bankRecord(business);
  if (!bank) return {ok: false, reason: "none"};
  settleBankDays(business);
  if (bank.savings.balance <= 0) return {ok: false, reason: "empty"};
  return bankWithdraw(business, bank.savings.balance);
}

/* 대출 — 한도 안에서 빌린다. 이자는 하루마다 원금에 더해진다(복리). */
/* 1장 첫 대출은 이미 잡힌 빚이므로 현금만 이동. 이전 저장은 원래 시작금에 포함돼 재지급하지 않는다. */
function bankClaimOpeningLoan(business) {
  const bank = business && business.bank;
  if (!bank || bank.openingLoanClaimed !== false) return {ok: false, reason: "received"};
  bank.openingLoanClaimed = true;
  business.cash = (Number(business.cash) || 0) + ECONOMY.startLoan;
  return {ok: true, amount: ECONOMY.startLoan, cash: business.cash};
}

function bankBorrow(business, value) {
  const bank = bankRecord(business);
  if (!bank) return {ok: false, reason: "none"};
  settleBankDays(business);
  const amount = bankAmountOf(value);
  if (amount <= 0) return {ok: false, reason: "amount"};
  if (amount < BANK.loanMin) return {ok: false, reason: "min", min: BANK.loanMin};
  const limit = bankLimit(business);
  if (bank.loan.balance + amount > limit) {
    return {ok: false, reason: "limit", limit, available: Math.max(0, limit - bank.loan.balance)};
  }
  const clock = bankClock(business);
  if (bank.loan.balance <= 0) {
    bank.loan.openedAt = clock;
    bank.loan.markedAt = clock;
  }
  bank.loan.plans.push(loanPlan(amount, clock));
  bank.loan.balance += amount;
  business.cash += amount;
  return {ok: true, amount, balance: bank.loan.balance, cash: business.cash, state: bankSummary(business)};
}

/* 상환 — 현금에서 갚는다. 전액이면 대출 칸을 비우고 시계를 되돌린다. */
function bankRepay(business, value, full = false) {
  const bank = bankRecord(business);
  if (!bank) return {ok: false, reason: "none"};
  settleBankDays(business);
  if (bank.loan.balance <= 0) return {ok: false, reason: "empty"};
  const amount = full || Number(value) >= bank.loan.balance ? bank.loan.balance : bankAmountOf(value);
  if (amount <= 0) return {ok: false, reason: "amount"};
  if ((Number(business.cash) || 0) < amount) {
    return {ok: false, reason: "cash", cash: business.cash, balance: bank.loan.balance};
  }
  return applyBankPayment(business, amount);
}

// 검증된 금액을 원 단위로 차감한다. 이자 → 기한이 된 원금 → 선납 순서.
function applyBankPayment(business, amount) {
  const bank = bankRecord(business);
  const clock = bankClock(business);
  let left = Math.max(0, amount - secretaryBank(business).accrued);
  for (const advance of [false, true]) {
    for (const plan of bank.loan.plans) {
      if (!left) break;
      const part = Math.min(left, advance ? plan.remaining : loanPrincipalDue(plan, clock));
      plan.remaining -= part;
      left -= part;
    }
  }
  bank.loan.plans = bank.loan.plans.filter(p => p.remaining > 0);
  business.cash -= amount;
  bank.loan.balance -= amount;
  if (bank.loan.balance <= 0) {
    bank.loan.balance = 0;
    bank.loan.openedAt = 0;
    bank.loan.markedAt = clock;
  }
  return {ok: true, amount, balance: bank.loan.balance, cash: business.cash, state: bankSummary(business)};
}

/* 그 칸의 다음 이자까지 남은 게임 시간(ms) — 잔액이 없으면 0. */
function bankLeftMs(business, key) {
  const bank = bankRecord(business);
  if (!bank) return 0;
  const slot = bank[key];
  if (!slot || slot.balance <= 0) return 0;
  const clock = bankClock(business);
  return Math.max(0, BANK.dayMs - ((clock - slot.markedAt) % BANK.dayMs));
}

/* 다음 이자까지 남은 게임 시간 — 하루(1시간) 안이라 "42분 13초"로 읽힌다. */
function bankLeftText(ms) {
  const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  if (total >= 3600) return "1시간";
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (minutes <= 0) return seconds + "초";
  return minutes + "분 " + String(seconds).padStart(2, "0") + "초";
}

/* 전액 상환 — 정산을 먼저 맞춘 뒤 그때의 원금을 다 갚는다. */
window.SGBBankRepay = bankRepay;
function bankRepayAll(business) {
  const bank = bankRecord(business);
  if (!bank) return {ok: false, reason: "none"};
  settleBankDays(business);
  if (bank.loan.balance <= 0) return {ok: false, reason: "empty"};
  // 밀린 이자가 추가로 정산돼도 최종 잔액을 기준으로 전액 상환한다.
  return bankRepay(business, 0, true);
}

/* 금액 표기 — 화면·알림이 같이 쓴다("1억 2,000만원"). */
function bankWon(amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  if (value >= 100_000_000) return shortWon(value) + "원";
  return formatWon(value);
}

/* 한도·최소 금액용 짧은 표기 — 1억 아래도 "5,000만원"처럼 읽는다. */
function bankWonShort(amount) {
  const text = shortWon(Math.max(0, Math.round(Number(amount) || 0)));
  return text.slice(-1) === "원" ? text : text + "원";
}

/* 2026-12-18 현민 님(#44456) — 퀘스트 완료 팝업.
   스토리·메인·일일 퀘스트 완료(보상 수령) 때 "퀘스트를 완료했습니다!" 문구와 받은 보상 내역을 띄운다.
   호출: window.SGBShowQuestPopup({badge, title, rewards, extra}) — CSS 는 profile-plus.css 의 .sgb-quest-pop* */
/* 2026-12-26 — SSR 캐릭터 합류 완료 팝업(조조의 합류)의 폭죽·컨페티 파티클을 만든다.
   카드 하단 왼쪽·오른쪽 모서리에서 위쪽 반원으로 퍼지는 폭죽 두 송이 + 아래쪽에서 흩날리는
   컨페티 리본 두 물결. 색은 금색·파란색(SSR)·주황색. 씨드 고정 난수라 다시 열어도 같은 모양이고,
   파티클 수는 불꽃·리본 52개 + 섬광 2개로 가볍게 둔다. 움직임은 CSS(@keyframes sgbPopFirework, profile-plus.css). */
function SGBBuildSsrFireworks() {
  const fx = document.createElement("div");
  fx.className = "sgb-quest-pop-fx";
  fx.setAttribute("aria-hidden", "true");
  const palette = [
    ["#ffd45a", "#ffe9a6"], ["#3d8bff", "#8fc7ff"], ["#ff9a2e", "#ffd08a"], ["#ffe07a", "#fff3c4"],
  ];
  let seed = 20261226;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const add = (tag, css) => {
    const p = document.createElement(tag);
    p.style.cssText = css;
    fx.append(p);
    return p;
  };
  /* ① 카드 아래 왼쪽·오른쪽 모서리(카드 바깥)에서 터지는 폭죽 두 송이 — 섬광(b) + 위로 퍼지는 불꽃·리본(i) 14개씩.
     시작점을 카드 아래 바깥(-26px)에 두어 [확인] 버튼·보상 칸에 가리지 않고 카드 좌우 바깥·하단에서 보인다. */
  [10, 90].forEach((bx, bi) => {
    add("b", "left:" + (bx - 9) + "%;bottom:-40px;width:86px;height:86px;--delay:" + (bi * 0.1).toFixed(2) + "s;");
    for (let i = 0; i < 14; i += 1) {
      const ang = (10 + (i / 13) * 160 + (rnd() * 8 - 4)) * Math.PI / 180;
      const dist = 62 + rnd() * 92;
      const dx = Math.round(Math.cos(ang) * dist);
      const up = Math.round(Math.sin(ang) * dist);
      const col = palette[i % palette.length];
      const round = i % 3 !== 0;
      const w = round ? 5 + Math.round(rnd() * 4) : 3 + Math.round(rnd() * 2);
      const h = round ? w : 8 + Math.round(rnd() * 5);
      const delay = (i >= 7 ? 0.62 : 0) + rnd() * 0.12;
      add("i", "left:" + bx + "%;bottom:-26px;width:" + w + "px;height:" + h + "px;background:" + col[0] + ";"
        + (round ? "border-radius:50%;box-shadow:0 0 8px 2px " + col[0] + ";" : "border-radius:2px;box-shadow:0 0 4px " + col[0] + ";")
        + "--dx:" + dx + "px;--dy:" + (-up) + "px;--rot:" + Math.round((rnd() * 2 - 1) * 220) + "deg;"
        + "--delay:" + delay.toFixed(2) + "s;--dur:" + (1.05 + rnd() * 0.5).toFixed(2) + "s;--sc:" + (0.7 + rnd() * 0.5).toFixed(2) + ";");
    }
  });
  /* ② 카드 아래 바깥에서 위로 흩날리는 컨페티 리본 24개 — 두 물결(0.3s · 0.9s). 좌우 가장자리(바깥)에 조금 더 모은다. */
  for (let i = 0; i < 24; i += 1) {
    const wave = i < 14 ? 0 : 1;
    const edge = i % 3 !== 1;
    const x = edge ? (i % 2 === 0 ? 1 + rnd() * 11 : 88 + rnd() * 11) : 16 + rnd() * 68;
    const dx = Math.round((rnd() - 0.5) * 70);
    const up = 120 + rnd() * 150;
    const col = palette[(i + 1) % palette.length];
    const w = 4 + Math.round(rnd() * 2);
    const h = 8 + Math.round(rnd() * 5);
    add("i", "left:" + x.toFixed(1) + "%;bottom:" + (-20 + Math.round(rnd() * 14)) + "px;width:" + w + "px;height:" + h + "px;background:" + col[1] + ";"
      + "border-radius:2px;box-shadow:0 0 4px " + col[0] + ";--dx:" + dx + "px;--dy:" + (-up) + "px;--rot:" + Math.round((rnd() * 2 - 1) * 300) + "deg;"
      + "--delay:" + (0.3 + wave * 0.6 + rnd() * 0.3).toFixed(2) + "s;--dur:" + (1.3 + rnd() * 0.6).toFixed(2) + "s;--sc:" + (0.7 + rnd() * 0.4).toFixed(2) + ";");
  }
  return fx;
}

function SGBShowQuestPopup(opts) {
  opts = opts || {};
  const prev = document.getElementById("sgbQuestPopupBackdrop");
  if (prev) prev.remove();
  const backdrop = document.createElement("div");
  backdrop.id = "sgbQuestPopupBackdrop";
  backdrop.className = "sgb-quest-pop-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", "퀘스트 완료");
  const pop = document.createElement("div");
  pop.className = "sgb-quest-pop" + (opts.tone ? " is-" + opts.tone : "");
  if (opts.badge) {
    const badge = document.createElement("span");
    badge.className = "sgb-quest-pop-badge";
    badge.textContent = opts.badge;
    pop.append(badge);
  }
  const heading = document.createElement("h3");
  heading.textContent = opts.heading || "퀘스트를 완료했습니다!";
  pop.append(heading);
  const actionInTitle = opts.button === "보상 받기" && Boolean(opts.title);
  let titleActions = null;
  if (opts.title) {
    const title = document.createElement("p");
    title.className = "sgb-quest-pop-title";
    title.textContent = opts.title;
    if (actionInTitle) {
      titleActions = document.createElement("div");
      titleActions.className = "sgb-quest-pop-title-actions";
      titleActions.append(title);
      pop.append(titleActions);
    } else pop.append(title);
  }
  /* 2026-12-22 (#54496 · #54508 현민 님) — 아이템·인물 보상 카드를 팝업 중앙에 크게 보여 준다.
     "퀘스트 완료하면서 아이템 나오는 경우엔 완료창 팝업 중앙에 보상으로 받는 아이템 보이게 해줘"
     "조조 같은 경우엔 조조 카드가 보여지게"
     rewardItems 가 없으면 기존 완료 팝업 모양을 그대로 둔다. */
  const rewardItems = Array.isArray(opts.rewardItems) ? opts.rewardItems.filter(Boolean) : [];
  /* 2026-12-26 현민 님 — "퀘스트 완료해서 조조 나올때 밑에 폭죽 터트리는 장면도 같이 넣어줄래".
     SSR 캐릭터 합류 팝업(조조의 합류)이면 카드 하단·좌우에서 금색·파란색(SSR)·주황색 폭죽·컨페티가
     위로 퍼졌다 사라진다. 글자·카드 얼굴·이름·버튼을 가리지 않도록 배경쪽 레이어(z-index:-1)에 깔고
     클릭을 막지 않는다(pointer-events:none). */
  if (rewardItems.some(item => item.type === "character" && item.rarity === "SSR")) {
    pop.classList.add("has-ssr-fx");
    pop.append(SGBBuildSsrFireworks());
  }
  if (rewardItems.length) {
    const showcase = document.createElement("div");
    showcase.className = "sgb-quest-pop-items" + (rewardItems.length > 1 ? " is-multi" : "");
    showcase.setAttribute("data-reward-items", String(rewardItems.length));
    rewardItems.forEach(item => {
      const type = item.type === "character" ? "character" : item.type === "ticket" ? "ticket" : "item";
      /* 2026-12-25 현민 님 — 조조 합류처럼 SSR 캐릭터 카드는 금밋 SSR 카드(.is-ssr)로 보여 준다. */
      const ssrItem = type === "character" && item.rarity === "SSR";
      const card = document.createElement("div");
      card.className = "sgb-reward-item is-" + type + (ssrItem ? " is-ssr" : "");
      if (ssrItem) card.setAttribute("data-ssr", "1");
      const art = document.createElement("div");
      art.className = "sgb-reward-item-art";
      if (item.img) {
        const img = document.createElement("img");
        img.src = item.img;
        img.alt = item.name || "";
        img.decoding = "async";
        art.append(img);
      } else if (item.icon === "ticket-manager" || item.icon === "ticket-staff") {
        const icon = document.createElement("span");
        icon.className = "sgb-reward-ticket " + (item.icon === "ticket-manager" ? "is-manager" : "is-staff");
        icon.textContent = item.icon === "ticket-manager" ? "점" : "직";
        icon.setAttribute("aria-hidden", "true");
        art.append(icon);
      } else {
        const fallback = document.createElement("span");
        fallback.className = "sgb-reward-ticket is-item";
        fallback.textContent = String(item.name || "아").slice(0, 1);
        fallback.setAttribute("aria-hidden", "true");
        art.append(fallback);
      }
      const copy = document.createElement("div");
      copy.className = "sgb-reward-item-copy";
      if (item.badge) {
        const badge = document.createElement("small");
        badge.className = "sgb-reward-item-badge";
        badge.textContent = item.badge;
        copy.append(badge);
      }
      const nameRow = document.createElement("div");
      nameRow.className = "sgb-reward-item-name-row";
      const nameEl = document.createElement("b");
      nameEl.className = "sgb-reward-item-name";
      nameEl.textContent = item.name || "";
      if (ssrItem) {
        const ssrBadge = document.createElement("span");
        ssrBadge.className = "sgb-reward-ssr-tag";
        ssrBadge.textContent = "SSR";
        nameRow.append(ssrBadge);
      }
      nameRow.append(nameEl);
      if (item.count !== undefined && item.count !== null) {
        const countEl = document.createElement("span");
        countEl.className = "sgb-reward-item-count";
        countEl.textContent = "×" + (Number(item.count) || 1);
        nameRow.append(countEl);
      }
      copy.append(nameRow);
      if (item.note) {
        const noteEl = document.createElement("small");
        noteEl.className = "sgb-reward-item-note";
        noteEl.textContent = item.note;
        copy.append(noteEl);
      }
      card.append(art, copy);
      showcase.append(card);
    });
    pop.append(showcase);
  }
  if (opts.rewards) {
    const box = document.createElement("div");
    box.className = "sgb-quest-pop-rewards" + (opts.tone ? " is-" + opts.tone : "");
    const cap = document.createElement("small");
    cap.textContent = opts.rewardLabel || "받은 보상";
    const val = document.createElement("strong");
    val.textContent = opts.rewards;
    box.append(cap, val);
    pop.append(box);
  }
  if (opts.extra) {
    const extra = document.createElement("p");
    extra.className = "sgb-quest-pop-extra";
    extra.textContent = opts.extra;
    pop.append(extra);
  }
  const ok = document.createElement("button");
  ok.type = "button";
  ok.className = "sgb-quest-pop-btn";
  ok.textContent = opts.button || "확인";
  const close = () => { backdrop.remove(); if (typeof opts.onClose === "function") opts.onClose(); };
  const dismiss = () => {
    backdrop.remove();
    if (typeof opts.onDismiss === "function") opts.onDismiss();
    else if (typeof opts.onClose === "function") opts.onClose();
  };
  ok.addEventListener("click", () => {
    if (typeof opts.onAction === "function") {
      backdrop.remove();
      opts.onAction();
      return;
    }
    close();
  });
  backdrop.addEventListener("click", e => { if (e.target === backdrop) dismiss(); });
  /* [닫기] — 2026-12-18 현민 님 "이동을 닫기로 바꿔줘" · "이동을 눌러도 뭐 따로 이동이 되는 게 없네".
     그 항목 화면으로 보내는 대신 창만 닫는다. 닫아도 보상은 남아 있어서 나중에 다시 받을 수 있다. */
  if (opts.go) {
    const actions = document.createElement("div");
    actions.className = "sgb-quest-pop-actions";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sgb-quest-pop-go";
    closeBtn.textContent = "닫기";
    closeBtn.setAttribute("aria-label", "퀘스트 완료 창 닫기");
    closeBtn.addEventListener("click", dismiss);
    actions.append(closeBtn);
    if (!actionInTitle) actions.append(ok);
    pop.append(actions);
  } else if (!actionInTitle) {
    pop.append(ok);
  }
  if (titleActions) titleActions.append(ok);
  backdrop.append(pop);
  /* 열려 있는 모달 대화상자(패널·가이드)는 바깥 요소를 inert 로 만든다 — 가장 위에 열린 대화상자 안에 넣어야
     팝업의 [확인] 버튼을 누를 수 있다. 없으면 body 에 붙인다. */
  const openDialogs = document.querySelectorAll("dialog[open]");
  const host = openDialogs.length ? openDialogs[openDialogs.length - 1] : document.body;
  host.append(backdrop);
  try { ok.focus({ preventScroll: true }); } catch (err) {}
  return backdrop;
}
window.SGBShowQuestPopup = SGBShowQuestPopup;

/* 2026-12-25 현민 님 — 3장 s3-3 '하윤 고용' [완료] 뒤(보상 팝업이 닫히면) 하윤이 보내는 인스타그램 DM 장면.
   동영상이 아니라 정적 UI 팝업이다 — 하윤 프로필 사진·@hayun_review·방금 전(활동 중)과 DM 말풍선 두 개,
   아래에는 메시지 입력줄 모양 장식과 [답장하기 · 계속] 버튼. 누르면 닫히고 다음 퀘스트 카드로 이어진다.
   호출: window.SGBShowInstaDM({name, handle, photo, time, messages, button, onClose}) — CSS 는 profile-plus.css 의 .sgb-insta-dm* */
function SGBShowInstaDM(opts) {
  opts = opts || {};
  const prev = document.getElementById("sgbInstaDmBackdrop");
  if (prev) prev.remove();
  const backdrop = document.createElement("div");
  backdrop.id = "sgbInstaDmBackdrop";
  backdrop.className = "sgb-insta-dm-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", (opts.name || "하윤") + " 인스타그램 디엠");
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    backdrop.remove();
    if (typeof opts.onClose === "function") opts.onClose();
  };
  const phone = document.createElement("div");
  phone.className = "sgb-insta-dm";
  /* 상태줄 — 왼쪽 시각 · 가운데 카메라 홈 · 오른쪽 배터리(광고모델 섭외 폰과 같은 느낌) */
  const status = document.createElement("div");
  status.className = "sgb-insta-dm-status";
  status.setAttribute("aria-hidden", "true");
  const statusTime = document.createElement("span");
  statusTime.className = "sgb-insta-dm-time";
  statusTime.textContent = "9:41";
  const statusCam = document.createElement("span");
  statusCam.className = "sgb-insta-dm-cam";
  const statusBatt = document.createElement("span");
  statusBatt.className = "sgb-insta-dm-batt";
  status.append(statusTime, statusCam, statusBatt);
  /* DM 상단 바 — 뒤로(닫기) · 프로필 사진 · 이름/핸들 · 방금 전(활동 중 점) · 더보기 */
  const head = document.createElement("div");
  head.className = "sgb-insta-dm-head";
  const back = document.createElement("button");
  back.type = "button";
  back.className = "sgb-insta-dm-back";
  back.setAttribute("aria-label", "디엠 닫기");
  back.textContent = "\u2039";
  back.addEventListener("click", finish);
  const avatar = document.createElement("span");
  avatar.className = "sgb-insta-dm-avatar";
  if (opts.photo) {
    const img = document.createElement("img");
    img.src = opts.photo;
    img.alt = (opts.name || "하윤") + " 프로필 사진";
    img.decoding = "async";
    avatar.append(img);
  }
  const who = document.createElement("div");
  who.className = "sgb-insta-dm-who";
  const whoName = document.createElement("b");
  whoName.className = "sgb-insta-dm-name";
  whoName.textContent = opts.name || "하윤";
  const whoSub = document.createElement("span");
  whoSub.className = "sgb-insta-dm-handle";
  whoSub.textContent = opts.handle || "@hayun_review";
  who.append(whoName, whoSub);
  const live = document.createElement("span");
  live.className = "sgb-insta-dm-live";
  const liveDot = document.createElement("i");
  liveDot.setAttribute("aria-hidden", "true");
  live.append(liveDot, document.createTextNode(opts.time || "방금 전"));
  const more = document.createElement("span");
  more.className = "sgb-insta-dm-more";
  more.setAttribute("aria-hidden", "true");
  more.textContent = "\u22ef";
  head.append(back, avatar, who, live, more);
  /* 대화 영역 */
  const thread = document.createElement("div");
  thread.className = "sgb-insta-dm-thread";
  const day = document.createElement("div");
  day.className = "sgb-insta-dm-day";
  day.textContent = "오늘";
  thread.append(day);
  const messages = Array.isArray(opts.messages) ? opts.messages : [];
  messages.forEach(function (text) {
    const row = document.createElement("div");
    row.className = "sgb-insta-dm-msg-row";
    const mini = document.createElement("span");
    mini.className = "sgb-insta-dm-msg-avatar";
    if (opts.photo) {
      const miniImg = document.createElement("img");
      miniImg.src = opts.photo;
      miniImg.alt = "";
      miniImg.decoding = "async";
      mini.append(miniImg);
    }
    const bubble = document.createElement("p");
    bubble.className = "sgb-insta-dm-bubble";
    bubble.textContent = String(text || "");
    row.append(mini, bubble);
    thread.append(row);
  });
  const stamp = document.createElement("div");
  stamp.className = "sgb-insta-dm-stamp";
  stamp.textContent = "방금 전 · 모두 읽음";
  thread.append(stamp);
  /* 입력줄 모양 장식 + [답장하기 · 계속] */
  const compose = document.createElement("div");
  compose.className = "sgb-insta-dm-compose";
  compose.setAttribute("aria-hidden", "true");
  const fakeInput = document.createElement("span");
  fakeInput.className = "sgb-insta-dm-input";
  fakeInput.textContent = "메시지 보내기…";
  const heart = document.createElement("span");
  heart.className = "sgb-insta-dm-heart";
  heart.textContent = "\u2661";
  compose.append(fakeInput, heart);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sgb-insta-dm-btn";
  btn.setAttribute("data-insta-dm-continue", "1");
  btn.textContent = opts.button || "답장하기 · 계속";
  btn.addEventListener("click", finish);
  phone.append(status, head, thread, compose, btn);
  backdrop.append(phone);
  backdrop.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { event.preventDefault(); finish(); }
  });
  const openDialogs = document.querySelectorAll("dialog[open]");
  const host = openDialogs.length ? openDialogs[openDialogs.length - 1] : document.body;
  host.append(backdrop);
  try { btn.focus({ preventScroll: true }); } catch (err) {}
  return backdrop;
}
window.SGBShowInstaDM = SGBShowInstaDM;

/* 2026-12-19 — 장 완료 화면. 장 마지막 메인 퀘스트를 받아 다음 장이 열리는 순간,
   완료한 그 장의 장면 그림(CHAPTERS[n].scene.art)을 한 장 띄우는 모달.
   문구·그림 경로는 quest-story.js(chapterClearNotice)가 넘기고 이 함수는 그리기만 한다.
   그림이 없는 장은 그림 없이 제목·한 줄만 나온다. 호출: window.SGBShowChapterClear(opts) */
function SGBShowChapterClear(opts) {
  opts = opts || {};
  const prev = document.getElementById("sgbChapterClearBackdrop");
  if (prev) prev.remove();
  const backdrop = document.createElement("div");
  backdrop.id = "sgbChapterClearBackdrop";
  backdrop.className = "sgb-clear-pop-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", (opts.badge || ((opts.n || "") + "장 완료")) );
  const pop = document.createElement("div");
  pop.className = "sgb-clear-pop";
  const badge = document.createElement("span");
  badge.className = "sgb-clear-pop-badge";
  badge.textContent = opts.badge || ((opts.n || "") + "장 완료");
  pop.append(badge);
  if (opts.art) {
    const art = document.createElement("div");
    art.className = "sgb-clear-pop-art";
    const img = document.createElement("img");
    img.src = opts.art;
    img.alt = (opts.title || "") + " 장면 그림";
    img.decoding = "async";
    img.addEventListener("error", function () { art.hidden = true; });
    art.append(img);
    pop.append(art);
  }
  const heading = document.createElement("h3");
  heading.className = "sgb-clear-pop-title";
  heading.textContent = (opts.n ? opts.n + "장 · " : "") + (opts.title || "");
  pop.append(heading);
  if (opts.line) {
    const line = document.createElement("p");
    line.className = "sgb-clear-pop-line";
    line.textContent = opts.line;
    pop.append(line);
  }
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sgb-clear-pop-btn";
  btn.textContent = opts.button || "확인";
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    backdrop.remove();
    if (typeof opts.onClose === "function") opts.onClose();
  };
  btn.addEventListener("click", finish);
  pop.append(btn);
  backdrop.append(pop);
  const openDialogs = document.querySelectorAll("dialog[open]");
  const host = openDialogs.length ? openDialogs[openDialogs.length - 1] : document.body;
  host.append(backdrop);
  try { btn.focus({ preventScroll: true }); } catch (err) {}
  return backdrop;
}
window.SGBShowChapterClear = SGBShowChapterClear;

/* 2026-12-21 — 장 전환 타이틀 카드. 1장 완료 영상(legacy.mp4)이 끝나면 quest-story.js showChapterClear 가 불러
   '2장 · 첫 개업' 을 어두운 남색·갈색 + 금빛 테두리 카드로 띄운다. [2장 시작]을 누르면 그 장이 시작된다.
   호출: window.SGBShowChapterTitle({n, title, line, badge, button, onClose}) — CSS 는 profile-plus.css 의 .sgb-chapter-title* */
function SGBShowChapterTitle(opts) {
  opts = opts || {};
  const prev = document.getElementById("sgbChapterTitleBackdrop");
  if (prev) prev.remove();
  const backdrop = document.createElement("div");
  backdrop.id = "sgbChapterTitleBackdrop";
  backdrop.className = "sgb-clear-pop-backdrop sgb-chapter-title-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", (opts.n ? opts.n + "장 · " : "") + (opts.title || "다음 이야기"));
  const pop = document.createElement("div");
  pop.className = "sgb-clear-pop sgb-chapter-title is-enter";
  if (opts.badge) {
    const badge = document.createElement("span");
    badge.className = "sgb-clear-pop-badge sgb-chapter-title-kicker";
    badge.textContent = opts.badge;
    pop.append(badge);
  }
  const rule = document.createElement("span");
  rule.className = "sgb-chapter-title-rule";
  rule.setAttribute("aria-hidden", "true");
  pop.append(rule);
  const heading = document.createElement("h3");
  heading.className = "sgb-clear-pop-title sgb-chapter-title-name";
  heading.textContent = (opts.n ? opts.n + "장 · " : "") + (opts.title || "");
  pop.append(heading);
  if (opts.line) {
    const line = document.createElement("p");
    line.className = "sgb-clear-pop-line sgb-chapter-title-line";
    line.textContent = opts.line;
    pop.append(line);
  }
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sgb-clear-pop-btn sgb-chapter-title-btn";
  btn.textContent = opts.button || "시작";
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    backdrop.remove();
    if (typeof opts.onClose === "function") opts.onClose();
  };
  btn.addEventListener("click", finish);
  pop.append(btn);
  backdrop.append(pop);
  const openDialogs = document.querySelectorAll("dialog[open]");
  const host = openDialogs.length ? openDialogs[openDialogs.length - 1] : document.body;
  host.append(backdrop);
  try { btn.focus({ preventScroll: true }); } catch (err) {}
  return backdrop;
}
window.SGBShowChapterTitle = SGBShowChapterTitle;

/* 2026-12-20 UI 2단계 — 특별 스토리 장면 모달(11장 아웃트로 · 12장 초선 오프닝 · 시즌 2 예고 엔딩).
   장 완료 모달(.sgb-clear-pop)과 같은 금빛 모양을 쓰되, {who, text} 대사를 줄마다 얼굴·화자 이름과 함께
   보여 주고 장면이 여럿이면 [다음]으로 한 컷씩 넘긴다(초선 → 동탁 → 여포 시차 3컷).
   호출: window.SGBShowStoryScene({badge, scenes:[{title, art, lines}], button:"확인", onClose}) */
function SGBShowStoryScene(opts) {
  opts = opts || {};
  const scenes = Array.isArray(opts.scenes)
    ? opts.scenes.filter(sc => sc && Array.isArray(sc.lines) && sc.lines.length) : [];
  if (!scenes.length) {
    if (typeof opts.onClose === "function") opts.onClose();
    return null;
  }
  const prev = document.getElementById("sgbStorySceneBackdrop");
  if (prev) prev.remove();
  const backdrop = document.createElement("div");
  backdrop.id = "sgbStorySceneBackdrop";
  backdrop.className = "sgb-clear-pop-backdrop sgb-story-scene-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", opts.badge || opts.title || "스토리 장면");
  const pop = document.createElement("div");
  pop.className = "sgb-clear-pop sgb-story-scene";
  if (opts.badge) {
    const badge = document.createElement("span");
    badge.className = "sgb-clear-pop-badge";
    badge.textContent = opts.badge;
    pop.append(badge);
  }
  const art = document.createElement("div");
  art.className = "sgb-clear-pop-art";
  const img = document.createElement("img");
  img.decoding = "async";
  img.addEventListener("error", () => { art.hidden = true; });
  art.append(img);
  pop.append(art);
  const cut = document.createElement("span");
  cut.className = "sgb-scene-cut";
  pop.append(cut);
  const heading = document.createElement("h3");
  heading.className = "sgb-clear-pop-title";
  pop.append(heading);
  const linesBox = document.createElement("div");
  linesBox.className = "sgb-scene-lines";
  const live = /^SEASON 1 END/.test(opts.badge || "");
  if (live) {
    const style = document.createElement("style");
    style.textContent = `
      .sgb-chat-head{display:flex;align-items:center;gap:7px;margin-top:10px;padding:8px 10px;
        background:#161515;border-radius:12px 12px 0 0;border-bottom:1px solid #ffffff20;color:#fff;font-size:13px;font-weight:700}
      .sgb-chat-head b{background:#cc2929;color:white;font:800 10px/18px sans-serif;padding:0 6px;border-radius:4px}
      .sgb-scene-lines.sgb-chat{display:flex;flex-direction:column;gap:8px;height:clamp(110px,24dvh,178px);
        box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;padding:10px;margin:0 0 12px;
        background:#161515;border-radius:0 0 12px 12px;text-align:left}
      .sgb-chat .sgb-scene-line{flex:none;flex-wrap:nowrap;align-items:flex-start;background:none;border:0;
        padding:0;gap:8px;color:#fafafa;line-height:21px;font-size:13px;font-weight:500;overflow-wrap:anywhere}
      .sgb-chat .sgb-scene-line:first-child{margin-top:auto}
      .sgb-chat .sgb-scene-face{width:21px;height:21px;box-sizing:border-box}
      .sgb-chat .sgb-scene-who{margin-right:7px}
      .sgb-chat .sgb-scene-text{flex:1;min-width:0}
      .sgb-chat .sgb-scene-who.is-news{font-size:11px;padding:2px 5px}
      @media(prefers-reduced-motion:no-preference){
        .sgb-chat .sgb-scene-line{animation:sgbSceneIn .24s ease-out}
      }`;
    const head = document.createElement("div");
    head.className = "sgb-chat-head";
    head.innerHTML = "<b>LIVE</b> 실시간 채팅";
    linesBox.classList.add("sgb-chat");
    linesBox.setAttribute("role", "log");
    linesBox.setAttribute("aria-label", "실시간 채팅");
    pop.append(style, head);
  }
  pop.append(linesBox);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sgb-clear-pop-btn";
  pop.append(btn);
  backdrop.append(pop);

  const faceFor = (who) => {
    try {
      const chars = window.SGBGuide && window.SGBGuide.STORY_CHARS ? window.SGBGuide.STORY_CHARS : null;
      const base = chars ? chars[who] : null;
      let photo = base && base.photo ? base.photo : "";
      const list = typeof CHARACTERS !== "undefined" && Array.isArray(CHARACTERS) ? CHARACTERS : [];
      const person = list.find(p => p && p.name === who);
      if (person && !person.placeholder && (person.portrait || person.portraitImage)) {
        photo = person.portraitImage || ("assets/" + encodeURIComponent(who) + ".webp");
      }
      return {photo, initial: (base && base.initial) || String(who || "").slice(0, 1)};
    } catch (error) {
      return {photo: "", initial: String(who || "").slice(0, 1)};
    }
  };
  let index = 0;
  let switching = false;
  let done = false;
  let timer, revealAll;
  const paint = () => {
    const sc = scenes[index];
    if (sc.art) {
      img.src = sc.art;
      img.alt = (sc.title || "") + " 장면 그림";
      art.hidden = false;
    } else {
      art.hidden = true;
      img.removeAttribute("src");
    }
    heading.textContent = sc.title || "";
    linesBox.replaceChildren();
    const rows = [];
    for (const raw of sc.lines) {
      const entry = raw && typeof raw === "object" ? raw : {who: "", text: String(raw || "")};
      const who = String(entry.who || "");
      const row = document.createElement("p");
      row.className = "sgb-scene-line";
      if (who) {
        const name = document.createElement("b");
        name.className = "sgb-scene-who" + (who === "속보" ? " is-news" : "");
        name.textContent = who;
        if (who === "속보") {
          row.append(name);
        } else {
          const info = faceFor(who);
          const face = document.createElement("span");
          face.className = "sgb-scene-face";
          if (info.photo) {
            const faceImg = document.createElement("img");
            faceImg.src = info.photo;
            faceImg.alt = who;
            faceImg.decoding = "async";
            faceImg.addEventListener("error", function () { this.remove(); });
            face.append(faceImg);
          } else {
            face.textContent = info.initial;
          }
          row.append(face, name);
        }
      }
      const text = document.createElement("span");
      text.className = "sgb-scene-text";
      text.textContent = entry.text || "";
      row.append(text);
      if (live && who) {
        const name = row.querySelector("b");
        const colors = {"초선":"#ffaacb", "주인공":"#92dbff", "동탁":"#ffcb77", "여포":"#ff9687"};
        if (colors[who]) name.style.color = colors[who];
        text.prepend(name);
      }
      rows.push(row);
    }
    cut.textContent = scenes.length > 1 ? (index + 1) + " / " + scenes.length : "";
    btn.textContent = index >= scenes.length - 1 ? (opts.button || "확인") : "다음";
    const nextLabel = btn.textContent;
    const show = (all) => {
      clearTimeout(timer);
      if (done) return;
      do {
        linesBox.append(rows.shift());
      } while (all && rows.length);
      linesBox.scrollTop = linesBox.scrollHeight;
      revealAll = rows.length ? () => show(true) : null;
      btn.textContent = revealAll ? "대사 모두 보기" : nextLabel;
      if (revealAll) timer = window.setTimeout(() => { if (backdrop.isConnected) show(false); }, 2100);
    };
    show(!live || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    pop.classList.remove("is-cut-enter");
    void pop.offsetWidth;
    pop.classList.add("is-cut-enter");
    try { btn.focus({preventScroll: true}); } catch (error) { /* 무시 */ }
  };
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    backdrop.remove();
    if (typeof opts.onClose === "function") opts.onClose();
  };
  btn.addEventListener("click", () => {
    if (switching) return;
    if (revealAll) return revealAll();
    if (index < scenes.length - 1) {
      switching = true;
      pop.classList.add("is-cut-leave");
      window.setTimeout(() => {
        index += 1;
        switching = false;
        pop.classList.remove("is-cut-leave");
        paint();
      }, 170);
      return;
    }
    finish();
  });
  paint();
  const openDialogs = document.querySelectorAll("dialog[open]");
  const host = openDialogs.length ? openDialogs[openDialogs.length - 1] : document.body;
  host.append(backdrop);
  if (live) linesBox.scrollTop = linesBox.scrollHeight;
  return backdrop;
}
window.SGBShowStoryScene = SGBShowStoryScene;

/* 2026-12-18 현민 님 — 새 게임을 시작하면 은행 직원(하은서)이 나와서
   "신청하신 1억이 나왔습니다" 하고 알린다. 게임 시작한 번만 띄운다. */
function SGBShowBankStartNotice(business, onClose, options) {
  if (!business) return null;
  const previous = document.getElementById("sgbBankStartBackdrop");
  if (previous) {
    if (typeof previous.stopBankRing === "function") previous.stopBankRing();
    previous.remove();
  }
  const backdrop = document.createElement("div");
  backdrop.id = "sgbBankStartBackdrop";
  backdrop.className = "sgb-bank-start-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", "은행 대출 안내");
  const pop = document.createElement("div");
  pop.className = "sgb-bank-start";
  const figure = document.createElement("div");
  figure.className = "sgb-bank-start-figure";
  const photo = document.createElement("img");
  photo.src = "assets/guide/" + encodeURIComponent("하은서") + ".webp";
  photo.alt = "하은서 은행원";
  photo.decoding = "async";
  figure.append(photo);
  const body = document.createElement("div");
  body.className = "sgb-bank-start-body";
  const badge = document.createElement("span");
  badge.className = "sgb-bank-start-badge";
  badge.textContent = "성남중앙은행 · 대출 담당";
  const name = document.createElement("b");
  name.className = "sgb-bank-start-name";
  name.textContent = "하은서";
  const line = document.createElement("p");
  line.className = "sgb-bank-start-line";
  const noticeAmount = (options && options.noticeAmount) || "1억 원";
  line.textContent = "안녕하세요. 지난번에 연락드렸던 성남중앙은행 하은서입니다. 건물 담보로 신청하신 대출 " + noticeAmount + "이 승인되어 연락드렸습니다. 저희 은행을 이용해 주셔서 감사합니다.";
  const extra = document.createElement("p");
  extra.className = "sgb-bank-start-extra";
  extra.textContent = "금리는 하루 0.8% 복리입니다. 은행 화면에서 언제든 상환하실 수 있습니다.";
  const ok = document.createElement("button");
  ok.type = "button";
  ok.className = "sgb-bank-start-btn";
  ok.textContent = "확인";
  /* 2026-12-24 현민 님 — 시작 부분 은행 직원 통화 실사 영상(bank-approval-call-ending) 자동 재생 제거.
     바로 승인 안내 카드(사진·글)만 보여 주고 [확인]으로 계약 장면으로 넘어간다.
     통화 영상은 '지난 이야기'의 지난 영상에서 다시 본다. */
  const useFilm = false;
  let waitingForNext = Boolean(useFilm && options && options.lockUntilEnd);
  let locked = waitingForNext;
  const next = document.createElement("button");
  next.type = "button";
  next.className = "sgb-bank-start-btn sgb-bank-answer";
  next.textContent = "전화를 받는다";
  if (waitingForNext) pop.classList.add("is-awaiting-answer");
  next.hidden = !waitingForNext;
  const swipeHint = document.createElement("p");
  swipeHint.id = "sgbBankSwipeHint";
  swipeHint.className = "sgb-bank-start-extra sgb-bank-swipe-hint";
  swipeHint.textContent = "우측으로 밀어주세요";
  swipeHint.hidden = !waitingForNext;
  next.setAttribute("aria-describedby", swipeHint.id);
  line.hidden = extra.hidden = waitingForNext;
  let film = null, phoneScene = null, timeout = 0, fallback = false;
  ok.disabled = ok.hidden = locked;
  const status = document.createElement("p");
  status.className = "sgb-bank-start-extra";
  status.setAttribute("role", "status");
  status.hidden = true;
  status.textContent = locked ? "영상을 불러오는 중이에요." : "";
  /* 2026-12-22 현민 님 — 처음 은행 직원 영상 장면을 우측 아래 [건너뛰기]로 바로 넘긴다.
     영상이 끝났을 때(ended)와 같은 unlock 경로를 탄 뒤, 재생을 멈추고 바로 닫아 다음 단계로 이어 간다. */
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "sgb-bank-skip";
  skip.textContent = "건너뛰기";
  skip.hidden = true;
  skip.setAttribute("aria-label", "은행 영상 건너뛰기");
  const resume = document.createElement("button");
  resume.type = "button";
  resume.className = "sgb-bank-start-btn";
  resume.textContent = "영상 재생";
  resume.hidden = true;
  const clearWatchdog = () => {
    if (timeout) window.clearTimeout(timeout);
    timeout = 0;
  };
  const unlock = () => {
    clearWatchdog();
    locked = false;
    ok.disabled = ok.hidden = false;
    resume.hidden = true;
    status.hidden = true;
    skip.hidden = true;
  };
  const showTextFallback = () => {
    fallback = true;
    if (phoneScene) phoneScene.remove();
    if (film) {
      const oldFilm = film;
      film = null;
      oldFilm.pause();
      oldFilm.removeAttribute("src");
      oldFilm.load();
    }
    figure.hidden = false;
    unlock();
  };
  const watchdog = () => {
    if (!locked) return;
    clearWatchdog();
    timeout = window.setTimeout(showTextFallback, 15000);
  };
  const offerResume = () => {
    clearWatchdog();
    if (!locked || !backdrop.isConnected || !film) return;
    status.textContent = "영상 재생을 눌러 통화를 들어 주세요.";
    resume.hidden = false;
    try { resume.focus({preventScroll:true}); } catch (err) {}
  };
  const playFilm = () => {
    if (!film) return;
    resume.hidden = true;
    watchdog();
    const result = film.play();
    if (result && result.catch) result.catch(error => {
      if (!locked || !backdrop.isConnected || !film) return;
      if (error && (error.name === "NotAllowedError" || error.name === "AbortError")) offerResume();
      else showTextFallback();
    });
  };
  resume.addEventListener("click", playFilm);
  skip.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    if (!locked || !backdrop.isConnected || !film) return;
    /* ended 와 똑같이 unlock 한 뒤, 영상을 멈추고 리소스를 정리하며 닫아 다음 화면으로 넘긴다. */
    unlock();
    close();
  });
  const close = () => {
    if (!backdrop.isConnected || locked) return;
    clearWatchdog();
    backdrop.stopBankRing();
    if (film) { film.pause(); film.removeAttribute('src'); film.load(); }
    backdrop.remove();
    if (typeof onClose === "function") onClose();
  };
  ok.addEventListener("click", close);
  backdrop.addEventListener("click", e => { if (e.target === backdrop && !(options && options.lockUntilEnd)) close(); });
  body.append(badge, name, next, swipeHint, line, extra, status, resume, ok, skip);
  pop.append(figure, body);
  backdrop.append(pop);
  document.body.append(backdrop);
  // The original approval card remains usable if loading or playback fails.
  const loadFilm = () => {
    watchdog();
    fetch("assets/story/films/bank-approval-call-ending.mp4.b64").then(response => {
      if (!response.ok) throw new Error("bank film unavailable");
      return response.text();
    }).then(encoded => {
      if (!backdrop.isConnected || fallback) return;
      const payload = encoded.trim();
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) throw new Error("invalid bank film");
      film = document.createElement("video");
      film.controls = !locked;
      if (locked) {
        film.disablePictureInPicture = true;
        film.setAttribute("tabindex", "-1");
        film.addEventListener("contextmenu", e => e.preventDefault());
        film.addEventListener("playing", () => {
          clearWatchdog();
          resume.hidden = true;
          status.textContent = "영상이 끝나면 계속할 수 있어요.";
          skip.hidden = false;
        });
        film.addEventListener("ended", () => {
          unlock();
          try { ok.focus({preventScroll:true}); } catch (err) {}
        }, {once:true});
        film.addEventListener("waiting", watchdog);
        film.addEventListener("stalled", watchdog);
        film.addEventListener("pause", () => { if (film && !film.ended) offerResume(); });
      }
      film.muted = true;
      film.playsInline = true;
      film.setAttribute("aria-label", "하은서의 대출 승인 안내 영상");
      if (options && typeof options.onFilmPlayed === "function") {
        film.addEventListener("playing", options.onFilmPlayed, {once:true});
      }
      film.style.cssText = "display:block;width:100%;aspect-ratio:16/9;border-radius:9px;background:#233b36";
      if (locked) film.style.pointerEvents = "none";
      phoneScene = document.createElement("div");
      phoneScene.style.cssText = "position:relative";
      phoneScene.append(film);
      if (options && typeof options.renderOwnerFace === "function") {
        const owner = document.createElement("div");
        owner.setAttribute("aria-hidden", "true");
        owner.style.cssText = "position:absolute;left:59%;top:33%;width:26%;height:24%;display:grid;place-items:center;overflow:hidden;pointer-events:none";
        owner.innerHTML = options.renderOwnerFace();
        const portrait = owner.firstElementChild;
        if (portrait) { portrait.style.height = "100%"; portrait.style.width = "auto"; }
        phoneScene.append(owner);
      }
      film.addEventListener("error", showTextFallback, {once:true});
      body.prepend(phoneScene);
      figure.hidden = true;
      film.src = "data:video/mp4;base64," + payload;
      playFilm();
    }).catch(showTextFallback);
  };
  // Two short pulses, then a quiet gap. Do not move the swipe target while held.
  let ringingMotion = null, ringTimer = null, buzzStartedAt = null;
  let drag = null, skipPointerClick = false;
  const haptics = window.SGBHaptics;
  const stopRing = () => {
    if (ringTimer !== null) window.clearTimeout(ringTimer);
    ringTimer = null;
    if (ringingMotion) ringingMotion.cancel();
    ringingMotion = null;
    if (buzzStartedAt !== null && Date.now() - buzzStartedAt < 410) haptics.vibrate(0);
    buzzStartedAt = null;
  };
  const ring = () => {
    stopRing();
    if (!waitingForNext || !backdrop.isConnected) {
      document.removeEventListener("visibilitychange", ring);
      return;
    }
    if (document.hidden || drag) return;
    if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) &&
        typeof pop.animate === "function") {
      ringingMotion = pop.animate([
        { transform: "translateX(0)", offset: 0 },
        { transform: "translateX(-4px)", offset: .08 },
        { transform: "translateX(4px)", offset: .17 },
        { transform: "translateX(-2px)", offset: .26 },
        { transform: "translateX(0)", offset: .32 },
        { transform: "translateX(0)", offset: .63 },
        { transform: "translateX(-4px)", offset: .70 },
        { transform: "translateX(4px)", offset: .78 },
        { transform: "translateX(-2px)", offset: .87 },
        { transform: "translateX(0)", offset: 1 },
      ], { duration: 440, easing: "linear" });
    }
    if (haptics && typeof haptics.vibrate === "function" && haptics.vibrate([105, 180, 125])) {
      buzzStartedAt = Date.now();
    }
    ringTimer = window.setTimeout(ring, 1800);
  };
  backdrop.stopBankRing = () => {
    stopRing();
    document.removeEventListener("visibilitychange", ring);
  };
  if (waitingForNext) {
    document.addEventListener("visibilitychange", ring);
    ring();
  }
  const answerCall = () => {
    if (!waitingForNext || !backdrop.isConnected) return;
    waitingForNext = false;
    backdrop.stopBankRing();
    next.hidden = swipeHint.hidden = true;
    pop.classList.remove("is-awaiting-answer");
    line.hidden = extra.hidden = false;
    status.hidden = false;
    loadFilm();
  };
  const endDrag = (restart = true) => {
    if (!drag) return;
    drag = null;
    next.style.removeProperty("--bank-answer-offset");
    next.classList.remove("is-dragging");
    if (restart && waitingForNext && !document.hidden) ringTimer = window.setTimeout(ring, 350);
  };
  next.addEventListener("pointerdown", event => {
    if (!waitingForNext || drag || event.isPrimary === false || event.button !== 0) return;
    skipPointerClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stopRing();
    next.classList.add("is-dragging");
    if (next.setPointerCapture) next.setPointerCapture(event.pointerId);
  });
  next.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const travel = Math.max(0, next.clientWidth - 52);
    const offset = Math.min(travel, Math.max(0, event.clientX - drag.x));
    next.style.setProperty("--bank-answer-offset", offset + "px");
  });
  next.addEventListener("pointerup", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = Math.abs(event.clientY - drag.y);
    const threshold = Math.max(42, (next.clientWidth - 52) * .58);
    skipPointerClick = Math.abs(dx) > 9 || dy > 9;
    const answered = dx >= threshold && dx > dy;
    endDrag(!answered);
    if (answered) answerCall();
  });
  next.addEventListener("pointercancel", event => {
    if (drag && drag.id === event.pointerId) { skipPointerClick = true; endDrag(); }
  });
  next.addEventListener("lostpointercapture", () => endDrag());
  next.addEventListener("click", event => {
    if (skipPointerClick && event.detail !== 0) return;
    answerCall();
  });
  if (useFilm && !waitingForNext) loadFilm();
  try { (waitingForNext ? next : ok).focus({ preventScroll: true }); } catch (err) {}
  return backdrop;
}
window.SGBShowBankStartNotice = SGBShowBankStartNotice;

/* 2026-12-18 현민 님 — 모든 퀘스트(스토리·서브·조력자·메인·일일) 조건이 완료되면
   접힌 목록을 찾아 누르지 않아도 [보상 받기] 창을 바로 띄운다. 받고 나면 창이 닫히고
   왼쪽 위 간략화 화면(#storyCollapsedHud)도 즉시 갱신된다.
   2026-12-22 현민 님 — "가끔 들어가다 보면 내가 완료를 누르진 않는데. 자기 스스로 완료됐다고
   퀘스트가 완료돼 갖고 보상이 받는 건 뭐야? 보상이 팝업 창이 갑자기 떠." → "어, 자동 팝업을 빼 줘."
   스토리·서브·조력자 항목은 자동으로 띄우지 않는다. 가이드 카드·스토리 창 '남은 항목'·조력자
   카드의 [완료]를 직접 누를 때만 보상이 들어오고, 빨간 점(hasReady)·HUD 는 그대로 둔다. */
const dismissedAutoPrompts = new Set();
let autoQuestTimer = 0;
function SGBCheckAutoQuest(businessArg) {
  if (typeof document === "undefined") return;
  if (autoQuestTimer) clearTimeout(autoQuestTimer);
  autoQuestTimer = window.setTimeout(() => {
    autoQuestTimer = 0;
    const b = businessArg || (typeof getBusiness === "function" ? getBusiness() : null);
    if (!b) return;
    const mainScreen = document.getElementById("s-main");
    if (!mainScreen || !mainScreen.classList.contains("is-active")) return;
    if (document.getElementById("sgbQuestPopupBackdrop")) return;
    if (document.getElementById("sgbChapterClearBackdrop")) return;
    /* 2026-12-20 — 특별 장면 모달(아웃트로·오프닝·시즌2 예고)이 떠 있는 동안에는 퀘스트 팝업을 띄우지 않는다. */
    if (document.getElementById("sgbStorySceneBackdrop")) return;
    /* 2026-12-21 — 장 전환 타이틀 카드('2장 · 첫 개업')가 떠 있는 동안에도 퀘스트 완료 팝업을 미룬다. */
    if (document.getElementById("sgbChapterTitleBackdrop")) return;
    if (document.querySelector("#guideDialog[open]")) return;
    /* 2026-12-20 — 레벨업 스탯 선택 창이 떠 있으면 다음 퀘스트 완료 팝업은 그 창이 닫힌 뒤로 미룬다.
       (팝업이 가장 위에 열린 <dialog> 안에 붙어, 그 창이 닫히면 함께 사라지는 것을 막는다) */
    if (document.getElementById("playerStatsDialog") && document.getElementById("playerStatsDialog").open) {
      window.setTimeout(() => SGBCheckAutoQuest(b), 600);
      return;
    }

    const candidates = [];
    if (window.SGBQuestStory && typeof window.SGBQuestStory.readyList === "function") {
      for (const item of window.SGBQuestStory.readyList(b)) {
        /* 2026-12-22 — 스토리·서브·조력자(readyList 가 돌려주는 항목)는 자동 완료 팝업을 띄우지 않는다. */
        if (!item || item.kind === "story" || item.kind === "sub" || item.kind === "helper") continue;
        candidates.push(item);
      }
    }

    const next = candidates.find(c => !dismissedAutoPrompts.has(c.key));
    if (!next) return;

    SGBShowQuestPopup({
      badge: next.badge,
      heading: next.heading || "퀘스트를 완료했습니다!",
      title: next.title,
      rewardLabel: "받을 보상",
      rewards: next.reward,
      extra: next.extra || "",
      go: next.go,
      button: "보상 받기",
      onAction: () => {
        const cur = b;
        if (!cur) return;
        const res = next.claim(cur);
        if (res && typeof res === "object" && res.ok === false) return;
        /* 이 함수는 createManagement 바깥(전역)이라 그 안의 onChange·dialog 를 직접 못 본다 —
           저장·메인 화면·스토리 HUD 갱신과 패널 닫기는 SGBQuestRefresh 로 맡긴다. */
        if (typeof window.SGBQuestRefresh === "function") window.SGBQuestRefresh();
        else if (typeof window.SGBSyncStoryHud === "function") window.SGBSyncStoryHud();
        /* 2026-12-19 — 6장 텃밭의 동창 조조 합류 — '혹시 일할 생각 없냐'는 말에 점장으로 합류했음을 알린다. */
        if (res && typeof res === "object" && res.helper && res.helper.id === "jojo") {
          SGBShowQuestPopup({
            badge: "조력자 합류 · 7장",
            heading: res.already ? "조조 합류 확인" : "조조가 점장으로 합류했습니다",
            title: res.already ? "이미 직원 명단에 있는 조조입니다 · 동창 인연으로 합류를 확인했습니다" : "직원 관리에서 매장에 배치할 수 있어요",
            rewards: res.told || "경험치 " + res.helper.exp,
            button: "확인",
            onClose: () => window.setTimeout(() => SGBCheckAutoQuest(cur), 220),
          });
          return;
        }
        /* 2026-12-19 — 장 완료 화면(그 장의 장면 그림)을 한 번 띄운 뒤에 다음 검사를 이어간다. */
        const finish = () => {
          if (res && typeof res === "object" && res.clearNotice && res.clearNotice.show
            && window.SGBQuestStory && typeof window.SGBQuestStory.showChapterClear === "function") {
            window.SGBQuestStory.showChapterClear(cur, res.clearNotice, () => {
              window.setTimeout(() => SGBCheckAutoQuest(cur), 220);
            });
            return;
          }
          window.setTimeout(() => SGBCheckAutoQuest(cur), 220);
        };
        /* 2026-12-19 — 마지막 메인을 받아 장이 넘어갈 때 아직 못 받은 그 장의 서브가 있으면 짧게 알린다.
           (이전 장 서브는 스토리 창 '지난 숙제'에서 계속 받을 수 있다.) */
        if (res && typeof res === "object" && res.moved > 0 && res.unclaimedSubs > 0) {
          SGBShowQuestPopup({
            badge: "장 넘어가기 전",
            heading: res.unclaimedChapter + "장 미션 " + res.unclaimedSubs + "개를 아직 못 받았어요",
            title: "지난 숙제에서 계속 받을 수 있어요",
            rewards: "스토리 창의 '지난 숙제' 목록 보기",
            button: "확인",
            onClose: finish,
          });
          return;
        }
        finish();
      },
      onDismiss: () => {
        dismissedAutoPrompts.add(next.key);
        window.setTimeout(() => SGBCheckAutoQuest(b), 180);
      }
    });
  }, 90);
}
window.SGBCheckAutoQuest = SGBCheckAutoQuest;

