"use strict";

/* =========================================================
   명물 관리 패널 — 내 명물(장착된 것)과 전체 66종 목록
   아이템 데이터는 items.js의 FAMOUS_ITEMS, 장착 상태는 business.famousItems
   ({ "장착한 장수": "명물 주인 장수" })를 그대로 읽는다. 제작 기록은 business.craftedFamous에 보관한다.
   관리 패널의 열기·닫기 구조는 management.js의 open()/data-nav를 그대로 쓴다.
   ========================================================= */

let famousPanelGrade = "전체";
let famousPanelQuery = "";
/* 2026-12-18 현민 님 새 기획 — 명물 관리 창의 두 구역: [명물] | [증거 제작].
   왼쪽 메뉴에서 명물 관리를 열면 늘 [명물] 부터. 증거 탭으로 가면 아버지의 유품 3종을
   단서·재료 확인 → 복원/수리 → 유품 보관함 지급 까지 이 창 안에서 한다. */
let famousPanelTab = "famous";
/* management.js open("myeongmul") 이 새로 열 때 부른다 — 항상 [명물] 탭부터. */
function famousPanelShowTab(tab) {
  famousPanelTab = tab === "evidence" ? "evidence" : "famous";
}

/* 2026-12-29 (qpulse-1229) — 진행 중인 명물·증거(유품) 퀘스트 판정.
   증거 1·2·3·4 → s2-7·s7-3·s10-1·s12-7 / 명물 제작 → s9-5·s9-6·s10-7·s13-6·s7-2
   (2027-01-01 — s7-6 은 '분당 텃밭 1칸 매입'으로 바뀌어 명물 제작 펄스에서 빠졌다)
   (2027-01-01 — s7-2 '황보숭의 합류'가 '명물 1개 새로 제작하기'로 바뀌어 명물 제작 펄스에 들어왔다) */
const EVIDENCE_QUEST_BY_ID = {1: "s2-7", 2: "s7-3", 3: "s10-1", 4: "s12-7"};
const EVIDENCE_QUEST_IDS = ["s2-7", "s7-3", "s10-1", "s12-7"];
const CRAFTED_QUEST_IDS = ["s9-5", "s9-6", "s10-7", "s13-6", "s7-2"];
function famousQuestPulse(business, ids) {
  try {
    const qs = window.SGBQuestStory;
    return Boolean(qs && typeof qs.pulseActiveAny === "function" && qs.pulseActiveAny(business, ids));
  } catch (error) { return false; }
}
function evidenceQuestPulse(business, itemId) {
  const id = EVIDENCE_QUEST_BY_ID[Number(itemId) || 0];
  return id ? famousQuestPulse(business, [id]) : false;
}

/* =========================================================
   명물 창 세 개 (2026-12-14 현민 님)
   ① [제작]을 누르면 화면 가운데에서 금빛 광선·불꽃·별이 터지는 연출이 약 1초 돈다.
   ② 연출이 끝나면 「내가 만든 명물」 완성 창이 뜬다.
   ③ 만든 명물 사진을 누르면 상세 창 — 위에 사진과 옆에 효과, 아래에 보유 장수와 전용 장수 정보.

   창은 패널(<dialog>) 바로 아래에 얹는다. 패널 본문(body)은 장착할 때 통째로 다시
   그려지는데, 창을 body 안에 두면 그때 사라진다. dialog에 붙이면 다시 그려도 살아 있고,
   프로필 팝업(.profile-modal)과 같은 방식으로 dialog 안쪽 최상위에 뜬다.
   ========================================================= */

let famousWindowHost = null;

function famousReduceMotion() {
  return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

/* 명물 스태프가 부르는 이름 — 등급 색(g-legend/g-rare/g-normal)은 management.js의 famousGradeClass. */
function famousGradeOf(item) {
  return typeof famousGradeClass === "function" ? famousGradeClass(item.grade) : "normal";
}

function famousEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

/* 인연 효과 한 줄 — "관우 장착 시 매출 +3%" (bondText의 "인연 · " 머리말 없이). */
function famousBondEffect(item) {
  /* 출신 전용 명물(알바 전용 · 직원 전용)은 인연 대신 출신 특전 문구(2026-12-26). */
  if (typeof famousOwnerTypeOf === "function" && famousOwnerTypeOf(item)) return famousSynergyLine(item, "");
  const labels = typeof STAT_LABELS === "object" && STAT_LABELS ? STAT_LABELS : {};
  const effect = item.bond === "sales" ? "매출 +3%"
    : (item.bond === "chemistry" ? "케미" : (labels[item.bond] || item.bond)) + " +3";
  return item.owner + " 장착 시 " + effect;
}

/* 전신 그림(assets/full/{이름}.webp)이 아직 없는 신규 25명 — management.js 의 missingFullPortraits 와 같은 명단. */
const FAMOUS_NO_FULL = new Set(["가후", "방덕", "등애", "종회", "곽회", "진군", "미축", "손건", "간옹", "관흥", "주창", "비의",
  "장완", "동윤", "황권", "제갈근", "장굉", "고옹", "정봉", "안량", "문추", "고순", "장수", "한수", "기령"]);
/* 전신 프로필 — assets/full/{이름}.webp 를 먼저 쓰고, 없으면 초상(assets/{이름}.webp)으로 넘어간다. */
function famousSetFace(image, name) {
  if (!image || !name) return;
  if (name === "남화노선") {
    image.onerror = null;
    image.src = "assets/guide/남화노선.webp";
    return;
  }
  const fallback = "assets/" + encodeURIComponent(name) + ".webp";
  image.dataset.fallback = "";
  image.onerror = () => {
    if (image.dataset.fallback === "1") return;
    image.dataset.fallback = "1";
    image.src = fallback;
  };
  /* 전신 그림(assets/full)이 아직 없는 신규 25명(2026-12-26 리뉴얼)은 처음부터 초상으로 간다 — 404 요청 방지. */
  if (typeof FAMOUS_NO_FULL !== "undefined" && FAMOUS_NO_FULL.has(name)) { image.dataset.fallback = "1"; image.src = fallback; return; }
  image.src = "assets/full/" + encodeURIComponent(name) + ".webp";
}

/* 패널이 스크롤되어 있던 자리 — 장착하고 다시 그려도 목록을 처음으로 되돌리지 않는다. */
function famousPanelScroll(host) {
  const panelBody = document.getElementById("panelBody");
  return {
    host: host && typeof host.scrollTop === "number" ? host.scrollTop : 0,
    body: panelBody ? panelBody.scrollTop : 0,
  };
}

function famousRestoreScroll(host, saved) {
  const panelBody = document.getElementById("panelBody");
  if (host && typeof host.scrollTop === "number") host.scrollTop = saved.host;
  if (panelBody) panelBody.scrollTop = saved.body;
}

function buildFamousWindows(host, dialog) {
  /* ---------- ① 제작 연출 ---------- */
  const fx = famousEl("div", "fm-fx");
  fx.hidden = true;
  fx.setAttribute("aria-hidden", "true");
  const fxVeil = famousEl("div", "fm-fx-veil");
  const fxGlow = famousEl("div", "fm-fx-glow");
  const fxBeams = famousEl("div", "fm-fx-beams");
  const fxRing = famousEl("div", "fm-fx-ring");
  const fxStars = famousEl("div", "fm-fx-stars");
  const fxCore = famousEl("div", "fm-fx-core");
  const fxImage = famousEl("img", "fm-fx-img");
  fxImage.alt = "";
  fxImage.decoding = "async";
  fxCore.append(fxImage);
  const fxWords = famousEl("div", "fm-fx-words");
  const fxTitle = famousEl("p", "fm-fx-title", "✨ 명물 완성! ✨");
  const fxName = famousEl("b", "fm-fx-name");
  fxWords.append(fxTitle, fxName);
  fx.append(fxVeil, fxGlow, fxBeams, fxRing, fxStars, fxCore, fxWords);

  /* 증거 완성 창의 [장착] — 이미 장착돼 있으면 아무것도 바꾸지 않고 닫기만 한다. */
  /* ---------- ② 완성 창 ---------- */
  const done = famousEl("div", "fm-modal fm-done");
  done.hidden = true;
  done.setAttribute("role", "dialog");
  done.setAttribute("aria-modal", "true");
  done.setAttribute("aria-labelledby", "fmDoneTitle");
  const doneBackdrop = famousEl("div", "fm-backdrop");
  const doneSheet = famousEl("div", "fm-sheet fm-done-sheet");
  doneSheet.tabIndex = -1;
  const doneClose = famousEl("button", "fm-close", "×");
  doneClose.type = "button";
  doneClose.setAttribute("aria-label", "완성 창 닫기");
  const doneKicker = famousEl("p", "fm-kicker", "내가 만든 명물");
  const doneTitle = famousEl("h2", "fm-title", "✨ 명물 제작 완료! ✨");
  doneTitle.id = "fmDoneTitle";
  const doneHero = famousEl("div", "fm-hero");
  const doneImage = famousEl("img", "fm-hero-img");
  doneImage.alt = "";
  doneImage.decoding = "async";
  doneHero.append(doneImage);
  // 완성된 증거 사진만 확대한다. 일반 명물은 기존 사진 구조를 유지한다.
  const zoom = famousEl("button", "fm-evidence-zoom");
  zoom.type = "button";
  zoom.setAttribute("aria-haspopup", "dialog");
  zoom.style.cssText = "display:grid;place-items:center;gap:5px;padding:0;border:0;background:none;cursor:zoom-in;color:#704716;font:600 12px/1.4 sans-serif";
  const hint = famousEl("span", "", "사진 확대 · 설명 보기");
  const viewer = famousEl("dialog", "fm-evidence-viewer");
  viewer.setAttribute("aria-labelledby", "fmEvidenceName");
  viewer.setAttribute("aria-describedby", "fmEvidenceText");
  const style = famousEl("style", "", `
    dialog.fm-evidence-viewer{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(92vw,440px);height:fit-content;max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;padding:16px;border:1px solid #bb914f;border-radius:20px;background:#fff8e9;color:#342416;text-align:center;box-shadow:0 14px 48px #160e0844;word-break:keep-all}
    .fm-evidence-viewer::backdrop{background:rgba(21,14,9,.75)}
    .fm-evidence-viewer img{display:block;width:100%;height:min(74vw,48vh,364px);object-fit:contain;background:radial-gradient(#fffdf6,#ecdbba);border-radius:12px}
    #fmEvidenceName{margin:14px 0 6px;font-size:19px;line-height:1.4}
    #fmEvidenceText{margin:0 4px 16px;font-size:15px;line-height:1.6}
    .fm-evidence-viewer button{width:100%;min-height:44px;border:0;border-radius:12px;background:#593b25;color:white;font:700 15px sans-serif}
  `);
  const photo = famousEl("img", "");
  const caption = famousEl("h2", "");
  caption.id = "fmEvidenceName";
  const description = famousEl("p", "");
  description.id = "fmEvidenceText";
  const dismiss = famousEl("button", "", "닫기");
  dismiss.type = "button";
  viewer.append(style, photo, caption, description, dismiss);
  zoom.addEventListener("click", () => {
    const item = windows.item;
    if (done.hidden || !item || item.story !== "evidence" || viewer.open) return;
    photo.src = doneImage.src;
    photo.alt = caption.textContent = item.name;
    description.textContent = item.desc || item.clue || "";
    viewer.showModal();
    viewer.scrollTop = 0;
  });
  dismiss.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
  const doneNameRow = famousEl("p", "fm-name-row");
  const doneName = famousEl("b", "fm-name");
  const doneGrade = famousEl("em", "item-grade");
  doneNameRow.append(doneName, doneGrade);
  const doneEffects = famousEl("div", "fm-effects");
  const doneBase = famousEl("div", "fm-effect");
  const doneBaseLabel = famousEl("b", "", "기본 효과");
  const doneBaseValue = famousEl("span", "");
  doneBase.append(doneBaseLabel, doneBaseValue);
  const doneBond = famousEl("div", "fm-effect is-bond");
  const doneBondLabel = famousEl("b", "", "인연 효과");
  const doneBondValue = famousEl("span", "");
  doneBond.append(doneBondLabel, doneBondValue);
  const doneDesc = famousEl("p", "fm-desc");
  doneEffects.append(doneBase, doneBond, doneDesc);
  const doneNote = famousEl("p", "fm-note", "새로운 명물이 제작되어 보관함에 등록되었습니다!");
  const doneActions = famousEl("div", "fm-actions");
  const doneEquip = famousEl("button", "beta-action fm-primary", "장착하기");
  doneEquip.type = "button";
  const doneOk = famousEl("button", "beta-action", "확인");
  doneOk.type = "button";
  doneActions.append(doneEquip, doneOk);
  doneSheet.append(doneClose, doneKicker, doneTitle, doneHero, doneNameRow, doneEffects, doneNote, doneActions);
  done.append(doneBackdrop, doneSheet);

  /* ---------- ③ 상세 창 ---------- */
  const detail = famousEl("div", "fm-modal fm-detail");
  detail.hidden = true;
  detail.setAttribute("role", "dialog");
  detail.setAttribute("aria-modal", "true");
  detail.setAttribute("aria-labelledby", "fmDetailTitle");
  const detailBackdrop = famousEl("div", "fm-backdrop");
  const detailSheet = famousEl("div", "fm-sheet fm-detail-sheet");
  detailSheet.tabIndex = -1;
  const detailClose = famousEl("button", "fm-close", "×");
  detailClose.type = "button";
  detailClose.setAttribute("aria-label", "명물 상세 창 닫기");
  /* 위 — 명물 사진 + 옆에 명물 효과 */
  const detailTop = famousEl("div", "fm-top");
  const detailPhoto = famousEl("div", "fm-photo");
  const detailImage = famousEl("img", "fm-photo-img");
  detailImage.alt = "";
  detailImage.decoding = "async";
  detailPhoto.append(detailImage);
  const detailInfo = famousEl("div", "fm-info");
  const detailKicker = famousEl("p", "fm-kicker");
  const detailTitle = famousEl("h2", "fm-name");
  detailTitle.id = "fmDetailTitle";
  const detailDesc = famousEl("p", "fm-desc");
  const detailBase = famousEl("div", "fm-effect");
  const detailBaseLabel = famousEl("b", "", "기본 효과");
  const detailBaseValue = famousEl("span", "");
  detailBase.append(detailBaseLabel, detailBaseValue);
  const detailBond = famousEl("div", "fm-effect is-bond");
  const detailBondLabel = famousEl("b", "", "인연 효과");
  const detailBondValue = famousEl("span", "");
  detailBond.append(detailBondLabel, detailBondValue);
  detailInfo.append(detailKicker, detailTitle, detailDesc, detailBase, detailBond);
  detailTop.append(detailPhoto, detailInfo);
  /* 아래 — 전용 장착 점장 */
  const detailOwnerSection = famousEl("div", "fm-owner-section");
  const detailOwnerTitle = famousEl("h3", "fm-section-title", "전용 장수");
  const detailOwnerCard = famousEl("div", "fm-owner");
  const detailOwnerFace = famousEl("div", "fm-owner-face");
  const detailOwnerImg = famousEl("img");
  detailOwnerImg.alt = "";
  detailOwnerImg.decoding = "async";
  detailOwnerFace.append(detailOwnerImg);
  const detailOwnerText = famousEl("div", "fm-owner-text");
  const detailOwnerName = famousEl("b", "fm-owner-name");
  const detailOwnerMeta = famousEl("small", "fm-owner-meta");
  const detailOwnerBadge = famousEl("span", "fm-badge");
  detailOwnerText.append(detailOwnerName, detailOwnerMeta, detailOwnerBadge);
  detailOwnerCard.append(detailOwnerFace, detailOwnerText);
  const detailActions = famousEl("div", "fm-actions");
  const roster = famousEl("div", "fm-owner-section");
  const detailProfileBtn = famousEl("button", "beta-action", "프로필");
  detailProfileBtn.type = "button";
  detailOwnerCard.append(detailActions);
  const detailFoot = famousEl("button", "beta-action fm-close-button", "닫기");
  detailFoot.type = "button";
  detailOwnerSection.append(detailOwnerTitle, detailOwnerCard);
  detailSheet.append(detailClose, detailTop, detailOwnerSection, roster, detailFoot);
  detail.append(detailBackdrop, detailSheet);

  host.append(fx, done, detail, viewer);

  const windows = {
    host, dialog, zoom, hint, viewer, doneHero, fx, fxStars, fxImage, fxName, fxTitle,
    done, doneClose, doneSheet, doneKicker, doneTitle, doneImage, doneName, doneGrade,
    doneBaseLabel, doneBaseValue, doneBondLabel, doneBondValue, doneDesc, doneNote, doneEquip, doneOk,
    detail, detailClose, detailSheet, detailPhoto, detailImage, detailKicker, detailTitle,
    detailDesc, detailBaseValue, detailBondValue,
    detailOwnerImg, detailOwnerName, detailOwnerMeta, detailOwnerBadge,
    roster, detailActions, detailProfileBtn, detailFoot,
    item: null,        // 완성 창이 보여 주는 명물
    detailItem: null,  // 상세 창이 보여 주는 명물
    trigger: null,     // 창을 닫은 뒤 초점을 돌려놓을 패널 요소
    context: null,     // {business, openProfile, ownerSpot, setOwnerEquip, equipStaff, refreshPanel}
    fxTimer: 0,
  };

  /* 닫기 · 배경 · Esc — 내 창이 떠 있으면 그 창부터 닫는다(패널은 그대로). */
  doneClose.addEventListener("click", () => closeFamousDone());
  /* 2026-12-25 현민 님 — 아버지의 유품(증거) 복원 완료 창의 하단 버튼은 [장착].
     누르면 기존 유품 장착 로직(SGBYupum.equip → setYupumEquipped + onChange)을 그대로 타
     효과·유품 1점 장착하기 퀘스트 조건이 바로 반영되고 창을 닫는다.
     이미 장착된 유품이면 버튼 글씨가 [확인]이라 누르면 그냥 닫힌다. ×는 지금처럼 닫기만. */
  doneOk.addEventListener("click", () => {
    const current = windows.item;
    if (current && current.story === "evidence") {
      equipEvidenceFromDone(current);
      return;
    }
    closeFamousDone();
  });
  doneBackdrop.addEventListener("click", () => closeFamousDone());
  doneEquip.addEventListener("click", () => {
    const current = windows.item;
    const context = windows.context || {};
    closeFamousDone(false);
    if (current) showFamousDetail(current, context.business, windows.trigger, context);
  });

  detailClose.addEventListener("click", () => closeFamousDetail());
  detailFoot.addEventListener("click", () => closeFamousDetail());
  detailBackdrop.addEventListener("click", () => closeFamousDetail());
  detailProfileBtn.addEventListener("click", () => {
    const current = windows.detailItem;
    const context = windows.context || {};
    const trigger = windows.trigger;
    closeFamousDetail(false);
    if (current && typeof context.openProfile === "function") context.openProfile(current.owner, trigger);
  });


  if (dialog) {
    dialog.addEventListener("close", () => hideFamousWindows());
    dialog.addEventListener("cancel", event => {
      if (windows.done.hidden && windows.detail.hidden && windows.fx.hidden) return;
      /* 프로필 팝업이 위에 떠 있으면 그 창이 먼저 닫히게 둔다. */
      if (dialog.querySelector(".profile-modal:not([hidden])")) return;
      event.preventDefault();
      if (!windows.fx.hidden) return;
      if (!windows.detail.hidden) closeFamousDetail();
      else closeFamousDone();
    });
  }

  return windows;
}

/* 그 패널이 쓰는 창 묶음 — 한 번 만들고 계속 재사용한다. */
function famousWindows(body) {
  const dialog = body && typeof body.closest === "function" ? body.closest("dialog") : null;
  const host = dialog || document.body;
  if (famousWindowHost && famousWindowHost.host === host && host.contains(famousWindowHost.done)) {
    return famousWindowHost;
  }
  famousWindowHost = buildFamousWindows(host, dialog);
  return famousWindowHost;
}

function hideFamousWindows() {
  if (!famousWindowHost) return;
  window.clearTimeout(famousWindowHost.fxTimer);
  famousWindowHost.fx.hidden = true;
  famousWindowHost.fx.classList.remove("is-out");
  if (famousWindowHost.viewer.open) famousWindowHost.viewer.close();
  famousWindowHost.done.hidden = true;
  famousWindowHost.detail.hidden = true;
}

/* 초점을 패널로 돌려놓는다 — 다시 그려져 원래 요소가 사라졌으면 같은 명물 줄로. */
function famousReturnFocus(windows) {
  const context = windows.context || {};
  const itemKey = windows.trigger && windows.trigger.getAttribute("data-item");
  const owner = windows.trigger && windows.trigger.getAttribute("data-owner");
  const target = windows.trigger && document.contains(windows.trigger) ? windows.trigger
    : itemKey ? document.querySelector('.famous-item-row[data-item="' + itemKey + '"]')
      || document.querySelector('.famous-owned-card[data-item="' + itemKey + '"]')
      : owner ? document.querySelector('.famous-item-row[data-owner="' + owner + '"]')
        || document.querySelector('.famous-owned-card[data-owner="' + owner + '"]')
        : null;
  windows.trigger = null;
  if (target) target.focus({preventScroll: true});
}

/* 2026-12-25 현민 님 — 아버지의 유품(증거) 복원 완료 창의 하단 [장착].
   이미 장착돼 있으면 아무것도 바꾸지 않고 닫기만 한다. */
function evidenceYupumEquipped(id) {
  const api = window.SGBYupum;
  if (!api || typeof api.state !== "function") return false;
  try {
    const state = api.state();
    const slots = state && Array.isArray(state.slots) ? state.slots : [];
    return slots.some(slot => slot && Number(slot.id) === Number(id) && slot.equipped === true);
  } catch (error) { return false; }
}
function equipEvidenceFromDone(item) {
  const windows = famousWindowHost;
  if (!windows || !item || windows.done.hidden) return;
  if (!evidenceYupumEquipped(item.id)) {
    const api = window.SGBYupum;
    if (api && typeof api.equip === "function") {
      try { api.equip(item.id, true); } catch (error) { /* 아래에서 닫는다 */ }
    }
  }
  const context = windows.context || {};
  closeFamousDone(false);
  if (typeof context.refreshPanel === "function") {
    try { context.refreshPanel(); } catch (error) { /* 다음 그리기에서 반영 */ }
  }
}

/* ---------- 2026-12-25 현민 님 — 완성된 증거물 상세 ----------
   첫 장은 발견 장면, 이후는 증거별 기록이다. */
const EVIDENCE_STORY = {
  1: {
    kicker: "아버지의 유품 · 증거 1 · 2장 복원",
    pages: [
      { photo: true, head: "2층 옛 사무실", lines: [
        "“서랍 안에 이게 뭐지?”",
        "조조가 서랍을 끝까지 빼내자 안쪽에 끼어 있던 가죽 수첩이 툭 떨어졌다.",
        "“잠깐만. 이거… 우리 아버지 글씨야.”"
      ] },
      { head: "3월 4일　맑음", lines: [
        "2월 막걸리 매출 4,620만 원. 반품 두 건은 내일 다시 확인할 것.",
        "오후엔 장각이 데리고 납품처 한 바퀴. 저 녀석은 내가 농담한 것까지 수첩에 받아 적는다."
      ] },
      { head: "4월 19일　비", lines: [
        "남화노선과 늦은 저녁. 이번 배당금으로 우리 회사 주식을 좀 더 사 모으기로 했다.",
        "“하진아, 이번에도 반씩이다.”",
        "그 말을 냅킨에 적더니 엄지에 고추장을 묻혀 꾹 찍어 줬다. 둘이 한참 웃었다."
      ] },
      { head: "6월 2일　밤 열한 시 반", lines: [
        "영제 회장님 부탁으로 회계장부에 손을 대 비자금을 만들어 드렸다. 딱 한 번만이라셨다.",
        "남화노선은 해외 납품에서 손을 떼야 내 몫의 주식을 주겠단다.",
        "집에 와서 양복 주머니를 다 뒤졌다. 그날 그 냅킨을 어디 뒀더라."
      ] },
      { head: "9월 8일　새벽", lines: [
        "영제 회장님이 검찰 조사를 받고 나오셨다.",
        "“하진이 혼자 돈을 빼돌렸습니다.” 남화노선과 장각이가 그렇게 입을 맞췄단다.",
        "내가 장부를 고친 건 맞다. 그 돈을 내가 가진 건 아니다."
      ] },
      { head: "9월 12일　밤", lines: [
        "사랑하는 내 아들 하함아,",
        "네가 잠결에 내 손을 꼭 잡고 그러더구나. 내일은 같이 저녁 먹자고.",
        "아빠가 그 쉬운 약속을 참 많이도 어겼다. 미안하다, 하함아.",
        "내일은 아빠가 먼저 집에 와서…"
      ], note: "뒷장이 모두 찢겨져 나갔다…" },
    ],
  },
  2: {
    kicker: "아버지의 유품 · 증거 2 · 7장 복원",
    pages: [
      { photo: true, head: "발견 — 7장 · 흥행의 시작 (s7-3)", lines: [
        "황보숭이 건넨 찢어진 창업 계약서를 아버지의 인감 자료와 대조한다.",
        "7장에서 황보숭이 말한다. \"사장님, 복원한 창업 계약서입니다. 서명란을 보십시오.\""
      ] },
      { head: "아버지의 기록 ① — 찢어진 계약서", lines: [
        "아버지의 창업 계약서에는 사업상 배신의 단서가 남은 조항이 있다.",
        "찢어진 부분은 아버지의 인감 자료와 맞춰 보아야 비로소 읽힌다."
      ] },
      { head: "아버지의 기록 ② — 서명란의 두 이름", lines: [
        "서명란에는 하진(何進)과 남화노선, 두 이름이 나란히 적혀 있다.",
        "그 아래 작은 글씨로 — 장각."
      ] },
      { head: "아버지의 기록 ③ — 아버지의 이름으로", lines: [
        "8장에서 황보숭이 계약서를 다시 펼친다.",
        "\"당시 장부를 손댄 건 남화노선 회장과, 장각 사장이었습니다.\""
      ] },
      { head: "아버지의 기록 ④ — 남겨진 단서", lines: [
        "복원하면 수첩과 계약서의 금액을 나란히 비교할 수 있다.",
        "남아 있는 다음 단서는 10장의 ‘아버지의 마지막 녹음기’."
      ] },
    ],
  },
  3: {
    kicker: "아버지의 유품 · 증거 3 · 10장 수리",
    pages: [
      { photo: true, head: "발견 — 10장 · 말 없는 대화 (s10-1)", lines: [
        "황보숭이 금고 맨 안쪽에서 고장 난 녹음기와 SD 카드를 찾아 왔다. \"금고 맨 안쪽에서 나왔습니다.\"",
        "\"아버지 이름이 붙어 있군요.\" — 녹음기에는 아버지의 이름이 붙어 있었다."
      ] },
      { head: "아버지의 기록 ① — 고장 난 녹음기", lines: [
        "황보숭: \"부품을 넣어야 소리가 나옵니다.\"",
        "부품을 넣어 수리하면 처음으로 소리가 나온다."
      ] },
      { head: "아버지의 기록 ② — SD 카드", lines: [
        "주인공: \"SD 카드는 봉인해 둡시다.\"",
        "수리 직후 녹음기는 봉인 상태로 남는다."
      ] },
      { head: "아버지의 기록 ③ — 봉인", lines: [
        "죽음과 남화노선의 관계가 담긴 목소리.",
        "그 목소리는 13장 주주총회에서 처음 재생된다 — 그전에는 들을 수 없다."
      ] },
      { head: "아버지의 기록 ④ — 주주총회", lines: [
        "12장, 조조가 녹음기를 넘겨받는다. \"녹음기는 제가 챙겼습니다. 주주총회에서 트는 순간, 되돌릴 수 없어요.\"",
        "지분 18.5%, 최대 주주로 맞이한 13장 주주총회. 남화노선이 \"…서류는 어쩔 수 없었네.\"라고 말하자 주인공이 녹음기를 꺼낸다.",
        "\"녹음기, 지금 들려드리죠.\" — 서하: \"…아버지? 그 목소리, 알아요.\""
      ] },
    ],
  },
  /* 2027-01-01 현민 님 — 증거 4 「회계장부」. 12장 s12-7에서 확보(증거 제작)하고 13장 주주총회에서 공개한다. */
  4: {
    kicker: "아버지의 유품 · 증거 4 · 12장 확보",
    pages: [
      { photo: true, head: "발견 — 12장 · 증거 확보 (s12-7)", lines: [
        "노식이 장각과 함께 남화 본사 자료실에서 아버지의 회계장부를 찾아냈다. \"사장님, 장부를 찾았습니다.\"",
        "표지에는 아버지의 이름과 스무 해 전 날짜가 적혀 있었다. 안쪽 숫자는 한 줄도 지워지지 않았다."
      ] },
      { head: "아버지의 기록 ① — 창업 자금", lines: [
        "첫 장에는 하진(何進)의 창업 자금과 지분이 적혀 있었다. 회장 지분은 원래 아버지의 것이었다.",
        "그 옆에 나란히 적힌 이름 — 남화노선. 장부를 맡고 있던 동업자였다."
      ] },
      { head: "아버지의 기록 ② — 바뀐 서명", lines: [
        "중간 장부터 숫자가 어긋난다. 지분이 조금씩 남화노선 쪽으로 넘어가고, 서명이 바뀌어 있다.",
        "\"날짜가 전부 하진 사장님이 병상에 계실 때입니다.\" — 장각이 말을 잇지 못한다."
      ] },
      { head: "아버지의 기록 ③ — 봉인된 한 줄", lines: [
        "마지막 장에는 하진의 글씨로 한 줄이 남아 있다. \"회사는 사람이 아니라 숫자로 남는다.\"",
        "그 아래, 다른 필체로 덧붙은 한 줄. \"— 숫자는 내가 맞춰 두겠네. 남화노선.\""
      ] },
      { head: "아버지의 기록 ④ — 주주총회", lines: [
        "증거 1 낡은 수첩 · 증거 2 창업 계약서 · 증거 3 녹음기 · 증거 4 회계장부.",
        "네 개의 증거가 13장 주주총회에 한자리에 놓인다. 주인공: \"장부, 지금 확인하시죠.\" — 남화노선: \"…서류는 어쩔 수 없었네.\""
      ] },
    ],
  },
};

let evidenceDetail = null;   /* { el, item, page } */
function closeEvidenceDetail() {
  if (!evidenceDetail) return;
  const el = evidenceDetail.el;
  evidenceDetail = null;
  if (el && el.parentNode) el.parentNode.removeChild(el);
}
function openEvidenceDetail(item) {
  const story = item ? EVIDENCE_STORY[Number(item.id)] : null;
  if (!story) return;
  closeEvidenceDetail();
  const modal = famousEl("div", "fm-modal ev-detail-modal");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "evDetailTitle");
  const backdrop = famousEl("div", "fm-backdrop ev-detail-backdrop");
  const sheet = famousEl("div", "fm-sheet ev-detail-sheet");
  sheet.tabIndex = -1;
  const x = famousEl("button", "fm-close ev-detail-x", "×");
  x.type = "button";
  x.setAttribute("aria-label", "증거물 상세 닫기");
  const kicker = famousEl("p", "fm-kicker ev-detail-kicker", story.kicker);
  const title = famousEl("h2", "fm-title ev-detail-title", item.name);
  title.id = "evDetailTitle";
  const body = famousEl("div", "ev-detail-body");
  const count = famousEl("p", "ev-detail-count");
  count.setAttribute("aria-live", "polite");
  /* 2026-12-25 현민 님 — 하단 [닫기] 버튼은 빼고(오른쪽 위 × 로 닫기), [이전]·[다음]을 아담하게 줄여
     한 줄 가운데 [이전] 1 / 5 [다음] 로 놓는다. */
  const actions = famousEl("div", "ev-detail-actions");
  const prev = famousEl("button", "ev-detail-btn ev-detail-prev", "이전");
  prev.type = "button";
  const next = famousEl("button", "ev-detail-btn ev-detail-next", "다음");
  next.type = "button";
  actions.append(prev, count, next);
  sheet.append(x, kicker, title, body, actions);
  modal.append(backdrop, sheet);
  const host = (famousWindowHost && famousWindowHost.host && famousWindowHost.host.isConnected)
    ? famousWindowHost.host : document.body;
  host.append(modal);
  evidenceDetail = {el: modal, item, page: 0};

  const total = story.pages.length;
  const paint = () => {
    const page = evidenceDetail ? evidenceDetail.page : 0;
    const data = story.pages[page];
    body.replaceChildren();
    if (data.photo) {
      const photo = famousEl("div", "ev-detail-photo");
      const img = document.createElement("img");
      img.src = famousItemImage(item);
      img.alt = item.name;
      img.decoding = "async";
      photo.append(img);
      body.append(photo);
    }
    const sec = famousEl("section", "ev-detail-sec");
    sec.append(famousEl("h3", "ev-detail-head", data.head));
    (data.lines || []).forEach(line => sec.append(famousEl("p", "ev-detail-line", line)));
    if (data.note) sec.append(famousEl("em", "ev-detail-line", data.note));
    body.append(sec);
    count.textContent = (page + 1) + " / " + total;
    prev.disabled = page === 0;
    /* 마지막 장에서는 그대로 '처음으로'(누르면 1장으로) — 글씨만 아담하게. */
    next.textContent = page === total - 1 ? "처음으로" : "다음";
    sheet.scrollTop = 0;
  };
  const go = delta => {
    if (!evidenceDetail) return;
    evidenceDetail.page = Math.max(0, Math.min(total - 1, evidenceDetail.page + delta));
    paint();
  };
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => {
    if (!evidenceDetail) return;
    if (evidenceDetail.page === total - 1) { evidenceDetail.page = 0; paint(); return; }
    go(1);
  });
  x.addEventListener("click", closeEvidenceDetail);
  backdrop.addEventListener("click", closeEvidenceDetail);
  modal.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); closeEvidenceDetail(); }
    else if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
  });
  paint();
  sheet.focus({preventScroll: true});
}

/* ---------- ① 제작 연출 → ② 완성 창 ---------- */
function playFamousCraftFx(windows, item, onFinish) {
  const reduce = famousReduceMotion();
  windows.fxImage.src = famousItemImage(item);
  windows.fxImage.className = "fm-fx-img g-" + famousGradeOf(item);
  windows.fxImage.alt = "";
  windows.fxName.textContent = item.name;
  windows.fxTitle.textContent = item && item.story === "evidence" ? "✨ 증거 완성! ✨" : "✨ 명물 완성! ✨";
  windows.fx.classList.remove("is-out");

  /* 별·불꽃 파편 — 매번 다른 각도로 터진다. */
  windows.fxStars.replaceChildren();
  for (let index = 0; index < 18; index += 1) {
    const star = famousEl("span", index % 3 === 0 ? "fm-star is-spark" : "fm-star");
    const angle = Math.round((360 / 18) * index + Math.random() * 14);
    const distance = 78 + Math.round(Math.random() * 92);
    star.style.setProperty("--a", angle + "deg");
    star.style.setProperty("--d", distance + "px");
    star.style.setProperty("--s", (0.62 + Math.random() * 0.75).toFixed(2));
    star.style.setProperty("--t", (index * 26 + Math.round(Math.random() * 70)) + "ms");
    star.textContent = index % 5 === 0 ? "⭐" : index % 3 === 0 ? "💫" : "✦";
    windows.fxStars.append(star);
  }

  windows.fx.hidden = false;
  window.clearTimeout(windows.fxTimer);
  windows.fxTimer = window.setTimeout(() => {
    windows.fx.classList.add("is-out");
    window.setTimeout(() => {
      windows.fx.hidden = true;
      windows.fx.classList.remove("is-out");
    }, reduce ? 0 : 190);
    if (typeof onFinish === "function") onFinish();
  }, reduce ? 260 : 1020);
}

function showFamousDone(item, trigger) {
  const windows = famousWindowHost;
  if (!windows) return;
  /* 증거(아버지의 유품)는 명물이 아니라 '유품 보관함 지급' 창으로 같은 틀을 쓴다(2026-12-18). */
  const evidence = Boolean(item && item.story === "evidence");
  windows.item = item;
  windows.trigger = trigger || null;
  if (evidence) {
    windows.zoom.setAttribute("aria-label", item.name + " 사진 확대 및 설명 보기");
    windows.zoom.replaceChildren(windows.doneImage, windows.hint);
    windows.doneHero.replaceChildren(windows.zoom);
  } else {
    windows.doneHero.replaceChildren(windows.doneImage);
  }
  windows.doneImage.src = famousItemImage(item);
  windows.doneImage.className = "fm-hero-img g-" + famousGradeOf(item);
  windows.doneImage.alt = item.name + " 아이콘";
  windows.doneName.textContent = item.name;
  windows.doneGrade.textContent = item.grade;
  windows.doneGrade.className = "item-grade g-" + famousGradeOf(item);
  windows.doneKicker.textContent = evidence ? "아버지의 유품 · 증거 " + item.action : "내가 만든 명물";
  windows.doneTitle.textContent = evidence ? "✨ 증거 " + item.action + " 완료! ✨" : "✨ 명물 제작 완료! ✨";
  windows.doneBaseLabel.textContent = evidence ? "유품 효과" : "기본 효과";
  windows.doneBaseValue.textContent = famousBonusText(item) || "능력치 보정 없음";
  windows.doneBondLabel.textContent = evidence ? "획득" : "인연 효과";
  windows.doneBondValue.textContent = evidence
    ? (item.id === 3 ? "봉인 상태로 지급 · 13장 주주총회에서 처음 재생" : "유품 보관함에 지급 · 내 프로필에서 장착")
    : famousBondEffect(item);
  windows.doneDesc.textContent = item.desc || "";
  windows.doneNote.textContent = evidence
    ? "완성품이 내 프로필의 유품 보관함에 1개 지급되었습니다." + (item.id === 3 ? " (봉인 상태)" : "")
    : "새로운 명물이 제작되어 보관함에 등록되었습니다!";
  windows.doneEquip.hidden = evidence;
  /* 2026-12-25 현민 님 — 증거 완료 창의 하단 버튼은 [확인] 대신 [장착](이미 장착됐으면 [확인]).
     누르면 그 자리에서 유품을 장착하고(기존 SGBYupum.equip) 창을 닫는다. ×는 지금처럼 닫기만. */
  const alreadyEquipped = evidence ? evidenceYupumEquipped(item.id) : false;
  windows.doneOk.textContent = evidence && !alreadyEquipped ? "장착" : "확인";
  windows.doneOk.classList.toggle("fm-evidence-equip", evidence && !alreadyEquipped);
  windows.doneOk.setAttribute("aria-label", evidence && !alreadyEquipped ? item.name + " 장착" : "확인");
  windows.done.hidden = false;
  windows.doneSheet.focus({preventScroll: true});
}

function closeFamousDone(restoreFocus = true) {
  const windows = famousWindowHost;
  if (!windows || windows.done.hidden) return;
  if (windows.viewer.open) windows.viewer.close();
  windows.done.hidden = true;
  windows.item = null;
  if (restoreFocus) famousReturnFocus(windows);
}

/* ---------- ③ 상세 창 — 사진 + 옆 효과, 아래 보유 장수와 전용 장수 정보 ---------- */
function fillFamousDetail(windows, item, context) {
  const business = context.business;
  const spot = typeof context.ownerSpot === "function" ? context.ownerSpot(item) : null;
  const wearer = business ? famousWearerOf(business, item.id) : "";
  const equipped = Boolean(spot ? spot.equipped : wearer === item.owner);

  windows.detailImage.src = famousItemImage(item);
  windows.detailImage.alt = item.name + " 사진";
  windows.detailPhoto.className = "fm-photo g-" + famousGradeOf(item);
  windows.detailKicker.textContent = item.grade + " · " + item.faction;
  windows.detailTitle.textContent = item.name;
  windows.detailDesc.textContent = item.desc || "";
  windows.detailBaseValue.textContent = famousBonusText(item) || "능력치 보정 없음";
  windows.detailBondValue.textContent = famousBondEffect(item);

  /* 출신 전용 명물(알바 전용 · 직원 전용) — 전용 점장 자리 대신 출신 특전 안내를 보여 준다. */
  const ownerType = typeof famousOwnerTypeOf === "function" ? famousOwnerTypeOf(item) : "";
  if (ownerType) {
    windows.detailKicker.textContent = item.grade + " · " + FAMOUS_OWNER_TYPE_LABEL[ownerType];
    windows.detailImage.src = famousItemImage(item);
    windows.detailOwnerImg.onerror = null;
    windows.detailOwnerImg.src = famousItemImage(item);
    windows.detailOwnerImg.alt = item.name;
    windows.detailOwnerName.textContent = FAMOUS_OWNER_TYPE_LABEL[ownerType] + " 명물";
    windows.detailOwnerMeta.textContent = FAMOUS_ORIGIN_LABEL[ownerType] + "이 장착하면 특전이 발동합니다" + (wearer ? " · 지금 " + wearer + " 장착 중" : "");
    windows.detailOwnerBadge.className = "fm-badge";
    if (wearer && typeof famousSynergyActive === "function" && famousSynergyActive(item, wearer)) {
      windows.detailOwnerBadge.classList.add("is-on");
      windows.detailOwnerBadge.textContent = FAMOUS_SYNERGY_LABEL[ownerType] + " ✓ 발동 중";
    } else {
      windows.detailOwnerBadge.textContent = "미장착";
    }
    windows.roster.replaceChildren(famousEl("p", "fm-note", "장착은 누구나 할 수 있습니다. " + FAMOUS_ORIGIN_LABEL[ownerType] + "이 장착하면 "
      + famousSynergyEffect(item) + " 특전이 한 번 더 붙습니다. 다른 출신에게는 기본 능력치 보정만 적용됩니다."));
    return;
  }

  famousSetFace(windows.detailOwnerImg, item.owner);
  windows.detailOwnerImg.alt = item.owner + " 프로필";
  windows.detailOwnerName.textContent = spot ? spot.name : item.owner;
  windows.detailOwnerMeta.textContent = spot
    ? [spot.faction, spot.role, spot.post].filter(Boolean).join(" · ")
    : item.faction;

  windows.detailOwnerBadge.className = "fm-badge";
  if (equipped) {
    windows.detailOwnerBadge.classList.add("is-on");
    windows.detailOwnerBadge.textContent = "전용 점장 장착 중";
  } else if (wearer) {
    windows.detailOwnerBadge.classList.add("is-worn");
    windows.detailOwnerBadge.textContent = wearer + " 장착 중";
  } else {
    windows.detailOwnerBadge.textContent = "아직 미장착";
  }

  fillFamousRoster(windows, item, context, wearer);
}

function fillFamousRoster(windows, item, context, wearer) {
  const {business, setOwnerEquip, refreshPanel} = context;
  const roster = windows.roster;
  const staff = context.equipStaff ? context.equipStaff() : new Map();
  const names = [...new Set([...(business.employees || []), ...staff.keys()])];
  const others = names.filter(name => name !== item.owner);
  const owned = names.includes(item.owner);
  const ownerItems = typeof famousEquippedItems === "function" ? famousEquippedItems(business, item.owner) : [];
  const ownerLimit = typeof famousSlotLimit === "function" ? famousSlotLimit(item.owner, business) : 1;
  const ownerWearing = wearer === item.owner;
  const ownerFull = ownerItems.length >= ownerLimit;
  const direct = famousEl("button", "beta-action " + (ownerWearing ? "fm-release" : "fm-primary"),
    !owned ? "미보유" : ownerWearing ? "해제" : ownerFull ? "바로 교체" : "바로 장착");
  direct.type = "button";
  direct.disabled = !owned;
  direct.setAttribute("aria-label", item.owner + " · " + item.name + " " + direct.textContent);
  direct.addEventListener("click", () => change(item.owner, !ownerWearing));
  windows.detailActions.replaceChildren(direct, windows.detailProfileBtn);
  if (owned && ownerItems.length && !ownerWearing) {
    windows.detailOwnerBadge.textContent = ownerItems.map(entry => entry.name).join(" · ") + " 장착 중";
  }
  roster.replaceChildren(famousEl("h3", "fm-section-title", "장착 대상 · 총 " + names.length + "명"));
  const status = famousEl("p", "fm-note", wearer ? wearer + " 장착 중 · 다른 사람을 선택하면 명물이 이동합니다." :
    owned && !others.length ? "위 전용 장수의 버튼을 눌러 장착하세요." : names.length ? "한 사람당 명물 한 개, SSR 장수와 사장 등급은 두 개까지 장착할 수 있습니다." : "장착할 수 있는 사람이 없습니다.");
  status.setAttribute("role", "status");
  roster.append(status);
  const list = famousEl("div", "fm-roster-list");
  roster.append(list);

  function change(name, on) {
    const saved = famousPanelScroll(windows.host);
    const offset = windows.detailSheet.scrollTop;
    if (!setOwnerEquip(item, on, name)) {
      status.textContent = "장착 상태를 변경할 수 없습니다. 보유 인원과 등급을 확인해 주세요.";
      return;
    }
    if (refreshPanel) refreshPanel();
    famousRestoreScroll(windows.host, saved);
    fillFamousDetail(windows, item, context);
    const next = roster.querySelector(".fm-roster-list");
    windows.detailSheet.scrollTop = offset;
    const button = name === item.owner && owned ? windows.detailActions.querySelector("button") : next.querySelectorAll("button")[others.indexOf(name)];
    (button || windows.detailSheet).focus({preventScroll:true});
  }

  // 건물주 등 목록 밖의 착용자도 기존 명물을 해제할 수 있다.
  if (wearer && !names.includes(wearer)) {
    const off = famousEl("button", "beta-action", wearer + " 장착 해제");
    off.type = "button";
    off.addEventListener("click", () => change(wearer, false));
    roster.append(off);
  }
  for (const name of others) {
    const currentItems = typeof famousEquippedItems === "function" ? famousEquippedItems(business, name) : [];
    const current = currentItems[0] || null;
    const limit = typeof famousSlotLimit === "function" ? famousSlotLimit(name, business) : 1;
    const wearing = name === wearer;
    const row = famousEl("div", "fm-owner");
    const face = famousEl("div", "fm-owner-face");
    const image = famousEl("img");
    image.alt = "";
    image.loading = "lazy";
    const member = staff.get(name);
    if (member) {
      if (member.image) {
        image.src = member.image;
        image.style.objectFit = "contain";
        image.onerror = () => { face.textContent = name.slice(0, 1); };
        face.append(image);
      } else face.textContent = name.slice(0, 1);
    } else {
      famousSetFace(image, name);
      face.append(image);
    }
    const info = famousEl("div", "fm-owner-text");
    if (member) info.append(famousEl("small", "fm-owner-meta", member.label));
    info.append(famousEl("b", "fm-owner-name", name),
      famousEl("small", "fm-owner-meta", currentItems.length ? currentItems.map(entry => entry.name).join(" · ") + " 장착 중" : "미장착"));
    const actions = famousEl("div", "fm-actions");
    const label = wearing ? "해제" : currentItems.length >= limit ? "교체" : "장착";
    const button = famousEl("button", "beta-action " + (wearing ? "fm-release" : "fm-primary"), label);
    button.type = "button";
    button.setAttribute("aria-label", name + " · " + item.name + " " + label);
    button.addEventListener("click", () => change(name, !wearing));
    actions.append(button);
    row.append(face, info, actions);
    list.append(row);
  }
}

function showFamousDetail(item, business, trigger, context) {
  const windows = famousWindows(document.getElementById("panelBody") || document.body);
  windows.detailItem = item;
  windows.trigger = trigger || null;
  windows.context = {...context, business};
  fillFamousDetail(windows, item, windows.context);
  windows.detail.hidden = false;
  windows.detailSheet.scrollTop = 0;
  windows.detailSheet.focus({preventScroll: true});
}

function closeFamousDetail(restoreFocus = true) {
  const windows = famousWindowHost;
  if (!windows || windows.detail.hidden) return;
  windows.detail.hidden = true;
  windows.detailItem = null;
  if (restoreFocus) famousReturnFocus(windows);
}

/* 장착 상태 → [{ character, item, slot }] — 장수 이름 순서는 저장된 순서대로, 같은 사람의 칸은 slot 순서대로. */
function famousEquippedList(business) {
  const map = business && typeof business.famousItems === "object" && business.famousItems
    ? business.famousItems : {};
  const list = [];
  for (const [character, raw] of Object.entries(map)) {
    const ids = Array.isArray(raw) ? raw : (typeof raw === "string" ? [raw] : []);
    ids.forEach((id, slot) => {
      const item = famousItemOf(id);
      if (item) list.push({character, item, slot});
    });
  }
  return list;
}

/* 명물 id → 그 명물을 지금 장착한 장수 이름 (없으면 "") */
function famousWearerOf(business, itemId) {
  const map = business && typeof business.famousItems === "object" && business.famousItems
    ? business.famousItems : {};
  for (const [character, raw] of Object.entries(map)) {
    const ids = Array.isArray(raw) ? raw : (typeof raw === "string" ? [raw] : []);
    if (ids.includes(itemId)) return character;
  }
  return "";
}

function famousItemMatches(item, grade, query) {
  if (grade !== "전체" && item.grade !== grade) return false;
  const text = query.trim().toLowerCase();
  if (!text) return true;
  const haystack = [item.name, item.owner, item.faction, item.desc,
    item.chapterTitle || "", item.clue || "", item.action || ""].join(" ").toLowerCase();
  return haystack.includes(text);
}

function renderFamousPanel({business, body, node, openProfile, onCraft, onEvidenceCraft, recipeFor, ownerSpot, setOwnerEquip, equipStaff, refreshPanel}) {
  if (!Array.isArray(business.craftedFamous)) business.craftedFamous = [...new Set(Object.values(business.famousItems || {}))];
  const equipped = famousEquippedList(business);
  /* 전체 = 일반 명물 66종 + 스토리 등급 증거 3종 = 69종 (2026-12-18). 66종 목록·뽑기 확률은 그대로. */
  const total = typeof famousPanelItemCount === "function" ? famousPanelItemCount() : FAMOUS_ITEMS.length;
  const evidenceItems = typeof EVIDENCE_ITEMS !== "undefined" && Array.isArray(EVIDENCE_ITEMS) ? EVIDENCE_ITEMS : [];
  const evidenceDone = typeof evidenceDoneCount === "function" ? evidenceDoneCount(business) : 0;
  /* 창 세 개 — 이 패널이 쓰는 것을 한 번 만들고 계속 재사용한다. */
  const windows = famousWindows(body);
  const context = {business, openProfile, ownerSpot, setOwnerEquip, equipStaff, refreshPanel};
  /* 2026-12-29 (qpulse-1229) — 진행 중인 명물 제작 퀘스트: 제작 가능한 [제작] 버튼 펄스. */
  const craftedPulse = famousQuestPulse(business, CRAFTED_QUEST_IDS);
  const evidenceTabPulse = famousQuestPulse(business, EVIDENCE_QUEST_IDS);

  /* ---------- 요약 ---------- */
  const summary = node("p", "", "panel-status famous-summary");
  summary.setAttribute("role", "status");
  function refreshSummary() {
    const made = business.craftedFamous.length + (typeof evidenceDoneCount === "function" ? evidenceDoneCount(business) : 0);
    summary.textContent = "제작 완료 " + made + "종 / 전체 " + total + "종 (명물 " + FAMOUS_ITEMS.length + " · 스토리 증거 " + evidenceItems.length
      + ") · 필요 재료는 보유 수량/필요 수량으로 표시합니다.";
  }
  refreshSummary();
  body.append(summary);

  /* ---------- 구역 탭 — 명물 | 증거 제작 (2026-12-18 현민 님 새 기획) ---------- */
  const tabs = node("div", "", "famous-tabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "명물 관리 구역");
  let evidenceReady = false;
  for (const evidence of evidenceItems) {
    try {
      const lock = evidenceLockState(business, evidence);
      if (!lock.done && !lock.locked && evidenceMaterialState(business, evidence).ok) { evidenceReady = true; break; }
    } catch (error) { /* 점검용: 상태 함수가 없으면 표시만 생략 */ }
  }
  const tabDefs = [["famous", "명물"], ["evidence", "증거 제작" + (evidenceDone ? " " + evidenceDone + "/" + evidenceItems.length : "")]];
  for (const [key, label] of tabDefs) {
    const tab = node("button", "", "famous-tab" + (famousPanelTab === key ? " is-on" : ""));
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("data-famous-tab", key);
    tab.setAttribute("aria-selected", String(famousPanelTab === key));
    tab.setAttribute("aria-pressed", String(famousPanelTab === key));
    tab.append(node("span", label, "famous-tab-label"));
    /* 2026-12-29 (qpulse-1229) — 증거 퀘스트 진행 중인데 명물 탭을 보고 있으면 '증거 제작' 탭 펄스. */
    if (key === "evidence" && famousPanelTab !== "evidence" && evidenceTabPulse) tab.classList.add("is-qpulse");
    if (key === "evidence" && evidenceReady && famousPanelTab !== "evidence") {
      const dot = node("i", "", "famous-tab-dot");
      dot.setAttribute("aria-hidden", "true");
      tab.append(dot);
    }
    tab.addEventListener("click", () => {
      if (famousPanelTab === key) return;
      famousPanelTab = key;
      if (typeof refreshPanel === "function") refreshPanel();
    });
    tabs.append(tab);
  }
  body.append(tabs);

  if (famousPanelTab === "evidence") {
    renderEvidencePanel(body, business, node, windows, {...context, onEvidenceCraft, refreshPanel});
    return;
  }

  /* ---------- 1. 내 명물 ---------- */
  body.append(node("h3", "장착 중인 명물 " + equipped.length + "종", "panel-section-title"));
  if (equipped.length) {
    const grid = node("div", "", "famous-owned-grid");
    for (const {character, item, slot} of equipped) {
      const card = node("button", "", "famous-owned-card");
      card.type = "button";
      card.setAttribute("data-owner", item.owner);
      card.setAttribute("data-item", item.id);
      card.setAttribute("aria-label", item.name + " · " + item.grade + " · " + character + " 장착 · 명물 상세 보기");
      card.title = item.name + " · " + item.grade;
      const image = document.createElement("img");
      image.src = famousItemImage(item);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      image.className = "g-" + famousGradeOf(item);
      const info = node("span", "", "fim-body");
      const title = node("span", "", "fim-name");
      title.textContent = item.name;
      const meta = node("span", "", "fim-meta");
      meta.textContent = character + " 장착" + (famousSlotLimit(character, business) > 1 ? " · " + (slot + 1) + "번째 칸" : "");
      const bonus = node("span", "", "fim-bonus");
      bonus.textContent = famousBonusText(item);
      info.append(title, meta, bonus, bondLine(node, item, character));
      card.setAttribute("aria-label", card.getAttribute("aria-label") + " · " + bonus.textContent + " · " + bondText(item, character));
      const side = node("span", "", "fim-side");
      side.append(node("em", item.grade, "item-grade g-" + famousGradeOf(item)));
      card.append(image, info, side);
      card.addEventListener("click", () => showFamousDetail(item, business, card, context));
      grid.append(card);
    }
    body.append(grid);
  } else {
    body.append(node("p", "아직 장착한 명물이 없습니다. 필요 재료와 제작비를 확인해 주세요.",
      "panel-status famous-empty"));
  }

  /* ---------- 2. 전체 69종 (명물 66 + 스토리 증거 3) ---------- */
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

  /* 스토리 등급 증거 3종의 목록 줄 — 명물 목록 제일 윗줄에 '스토리' 등급으로 앉는다.
     2026-12-18 현민 님 추가 요청(#43746): "제일 윗줄에 스토리 명물 3개 제작할수 있게".
     · 줄에는 잠금 이유·재료·[복원/수리] 버튼이 함께 있어, 증거 제작 탭을 찾지 않아도 이 자리에서
       바로 제작할 수 있다. 줄 자체를 누르면 기존처럼 증거 제작 탭으로 간다(카드형 상세). */
  const evidenceRow = item => {
    const lock = evidenceLockState(business, item);
    const recorder = item.id === 3 ? evidenceRecorderState(business) : null;
    const mats = (!lock.done && !lock.locked) ? evidenceMaterialState(business, item) : null;
    const li = node("li", "", "evidence-row-wrap"
      + (lock.locked ? " is-locked" : lock.done ? " is-done" : " is-open"));
    const open = node("button", "", "famous-item-row evidence-row"
      + (lock.locked ? " is-locked" : lock.done ? " is-done" : " is-ready"));
    open.type = "button";
    open.setAttribute("data-owner", item.owner);
    open.setAttribute("data-item", item.owner);
    open.setAttribute("data-grade", item.grade);
    open.setAttribute("data-evidence", String(item.id));
    open.setAttribute("data-evidence-state", lock.done ? "done" : lock.locked ? "locked" : "open");
    open.setAttribute("data-search", [item.name, item.chapterTitle, item.clue, item.action, item.grade, "스토리 증거"]
      .join(" ").toLowerCase());
    const image = document.createElement("img");
    image.src = famousItemImage(item);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.className = "g-" + famousGradeOf(item);
    if (!lock.done) image.style.filter = "grayscale(1)";
    const info = node("span", "", "fim-body");
    info.append(node("span", item.name, "fim-name"),
      node("span", "스토리 증거 · " + item.chapter + "장 " + item.chapterTitle, "fim-meta"));
    const equippedNow = lock.done && typeof evidenceYupumEquipped === "function" && evidenceYupumEquipped(item.id);
    const stateText = lock.done
      ? (recorder && recorder.sealed ? "완성 · 봉인 상태" : equippedNow ? "완성 · 장착 중" : "완성 · 유품 보관함")
      : lock.locked ? "🔒 " + lock.reason
      : mats && mats.ok ? item.action + " 가능 · 재료 준비 완료" : item.action + " 가능 · 재료 확인";
    const stateEl = node("span", stateText, "fim-bonus ev-row-state");
    info.append(stateEl);
    const side = node("span", "", "fim-side");
    side.append(node("em", item.grade, "item-grade g-" + famousGradeOf(item)),
      node("span", lock.done ? "완성" : "증거 제작", "fim-equip" + (lock.done ? " on" : "")));
    open.append(image, info, side);
    open.setAttribute("aria-label", item.name + " · " + item.grade + " · " + stateText + " · 증거 제작 탭 열기");
    open.addEventListener("click", () => {
      famousPanelTab = "evidence";
      if (typeof refreshPanel === "function") refreshPanel();
    });
    li.append(open);
    /* 2026-12-25 현민 님 — "퀘스트로 증거물 만들었으면 처음에 장착버튼 나와서 장착할수 있게 해주고
       장착후엔 사라지게 해줘": 완성했지만 아직 안 장착한 스토리 명물 카드에 [장착] 버튼을 붙이고,
       장착된 뒤에는 버튼을 숨긴다(위 stateText 가 '장착 중'으로 바뀜).
       누르면 기존 SGBYupum.equip(setYupumEquipped + onChange) 으로 바로 장착 — 효과·퀘스트 조건 반영. */
    if (lock.done && !equippedNow) {
      const equipBox = node("div", "", "ev-row-equip");
      const equipBtn = node("button", "", "beta-action ev-row-btn is-equip");
      equipBtn.type = "button";
      equipBtn.textContent = "장착";
      equipBtn.setAttribute("data-evidence-equip", String(item.id));
      equipBtn.setAttribute("aria-label", item.name + " 장착");
      equipBtn.addEventListener("click", event => {
        event.stopPropagation();
        const api = window.SGBYupum;
        if (!api || typeof api.equip !== "function") return;
        try { api.equip(item.id, true); } catch (error) { /* 아래에서 다시 그린다 */ }
        if (typeof refreshPanel === "function") refreshPanel();
      });
      equipBox.append(equipBtn);
      li.append(equipBox);
    }
    /* 제일 윗줄에서 바로 제작 — 재료(보유/필요)와 [복원/수리] 버튼 */
    if (mats) {
      const craftBox = node("div", "", "ev-row-craft");
      const matsLine = node("span", "", "ev-row-mats");
      const paintMats = () => {
        const now = evidenceMaterialState(business, item);
        const bits = [];
        if (now.market) bits.push("시장 " + now.market.name + " " + now.market.have + "/" + now.market.qty);
        for (const row of now.rows) bits.push(row.name + " " + row.have + "/" + row.qty);
        bits.push("제작비 " + evidenceWon(now.cost));
        matsLine.textContent = bits.join(" · ");
        matsLine.classList.toggle("is-short", !now.ok);
        matsLine.setAttribute("data-evidence-shortage", now.shortages.join(" · "));
        craft.disabled = !now.ok;
        stateEl.textContent = now.ok ? item.action + " 가능 · 재료 준비 완료"
          : "부족: " + now.shortages.join(" · ");
        return now;
      };
      const craft = node("button", "", "beta-action ev-row-btn");
      craft.type = "button";
      craft.setAttribute("data-evidence-action", String(item.id));
      craft.setAttribute("aria-label", item.name + " " + item.action);
      craft.textContent = item.action;
      /* 2026-12-29 (qpulse-1229) — 이 증거가 진행 중인 퀘스트(증거 1·2·3)면 [복원/수리] 펄스. */
      if (evidenceQuestPulse(business, item.id)) craft.classList.add("is-qpulse");
      craft.addEventListener("click", event => {
        event.stopPropagation();
        const result = typeof onEvidenceCraft === "function" ? onEvidenceCraft(item) : {ok: false};
        if (!result || !result.ok) {
          paintMats();
          craftBox.classList.remove("is-shake");
          void craftBox.offsetWidth;
          craftBox.classList.add("is-shake");
          return;
        }
        craft.disabled = true;
        windows.trigger = null;
        windows.context = {...context, business};
        playFamousCraftFx(windows, item, () => {
          if (typeof refreshPanel === "function") refreshPanel();
          showFamousDone(item, null);
        });
      });
      craftBox.append(matsLine, craft);
      li.append(craftBox);
      paintMats();
    }
    return li;
  };

  const refreshers = new Set();
  const craftEnergy = window.SGBEnergy.actionCost(business, "myeongmul");
  const list = node("ul", "", "famous-list");
  const panelItems = typeof FAMOUS_PANEL_ITEMS !== "undefined" ? FAMOUS_PANEL_ITEMS : FAMOUS_ITEMS;
  /* 2027-01-01 현민 님(#71540) — "장착 명물 제일 위칸은 가지고 있는 장수의 장착가능한 명물을 제일 위로".
     점장 명물만 아래 우선순위로 안정 정렬한다(같은 순위 안에서는 기존 순서 그대로, 스토리 증거·알바 전용·직원 전용은 그대로).
       1) 보유 장수의 장착 중 명물  (0순위)
       2) 보유 장수의 보유(제작 완료) 미장착 명물
       3) 보유 장수의 미제작 명물
       4) 미보유 장수 명물  (제작 완료가 미제작보다 위, 장착 중이면 그 안에서 맨 앞)
     보유 장수 = business.employees 에 있거나(전용캐릭 : 보유 표시와 같은 기준) 그 명물을 본인이 장착 중인 장수. */
  function sortFamousManagerItems(items) {
    const isManagerItem = item => item && item.story !== "evidence"
      && !(typeof famousOwnerTypeOf === "function" && famousOwnerTypeOf(item));
    const slots = [];
    items.forEach((item, index) => { if (isManagerItem(item)) slots.push(index); });
    const ranked = slots.map((index, order) => {
      const item = items[index];
      const wearer = famousWearerOf(business, item.id);
      const equipped = Boolean(wearer);
      const owned = business.employees?.includes(item.owner) === true || wearer === item.owner;
      const crafted = business.craftedFamous.includes(item.id) || equipped;
      const rank = (owned ? 0 : 4) + (crafted ? 0 : 2) + (equipped ? 0 : 1);
      return {index, order, rank, item};
    });
    ranked.sort((a, b) => (a.rank - b.rank) || (a.order - b.order));
    const out = items.slice();
    slots.forEach((index, i) => { out[index] = ranked[i].item; });
    return out;
  }
  const sortedPanelItems = sortFamousManagerItems(panelItems);
  const makeDivider = (kind, label) => {
    const div = node("li", "", "famous-section-divider");
    div.setAttribute("data-divider-kind", kind);
    div.append(node("span", label));
    return div;
  };
  let addedStoryDiv = false;
  let addedManagerDiv = false;
  let addedPartTimeDiv = false;
  let addedStaffDiv = false;
  for (const item of sortedPanelItems) {
    if (item && item.story === "evidence") {
      if (!addedStoryDiv) { list.append(makeDivider("story", "스토리 명물")); addedStoryDiv = true; }
      list.append(evidenceRow(item));
      continue;
    }
    const ownerType = typeof famousOwnerTypeOf === "function" ? famousOwnerTypeOf(item) : "";
    if (ownerType === "partTime") {
      if (!addedPartTimeDiv) { list.append(makeDivider("partTime", "알바 전용 명물")); addedPartTimeDiv = true; }
    } else if (ownerType === "staff") {
      if (!addedStaffDiv) { list.append(makeDivider("staff", "직원 전용 명물")); addedStaffDiv = true; }
    } else if (!addedManagerDiv) { list.append(makeDivider("manager", "점장 명물")); addedManagerDiv = true; }
    const wearer = famousWearerOf(business, item.id);
    const row = node("li", "");
    const open = node("button", "", "famous-item-row");
    open.type = "button";
    open.setAttribute("data-owner", item.owner);
    open.setAttribute("data-item", item.id);
    open.setAttribute("data-grade", item.grade);
    open.setAttribute("data-search", [item.name, item.owner, item.faction, item.desc].join(" ").toLowerCase());
    open.setAttribute("aria-label", item.name + " · " + item.grade + " · " + item.owner + "(" + item.faction + ") · "
      + (wearer ? wearer + " 장착" : "미장착") + " · 명물 상세 보기");
    const image = document.createElement("img");
    image.src = famousItemImage(item);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    const info = node("span", "", "fim-body");
    const name = node("span", "", "fim-name");
    name.textContent = item.name;
    const meta = node("span", "", "fim-meta");
    meta.textContent = ownerType ? (FAMOUS_OWNER_TYPE_LABEL[ownerType] + " 명물") : (item.owner + " · " + item.faction);
    if (ownerType) name.append(node("em", FAMOUS_OWNER_TYPE_LABEL[ownerType], "owner-type-badge is-" + ownerType));
    const bonus = node("span", "", "fim-bonus");
    bonus.textContent = famousBonusText(item);
    info.append(name, meta, bonus, bondLine(node, item, wearer));
    open.setAttribute("aria-label", open.getAttribute("aria-label") + " · " + bonus.textContent + " · " + bondText(item, wearer));
    const side = node("span", "", "fim-side");
    side.append(node("em", item.grade, "item-grade g-" + famousGradeOf(item)));
    const state = node("span", "", "fim-equip" + (wearer ? " on" : ""));
    state.textContent = wearer ? "장착: " + wearer : "미장착";
    side.append(state);
    open.append(image, info, side);
    open.addEventListener("click", () => showFamousDetail(item, business, open, context));
    row.append(open);
    if (recipeFor && onCraft && !business.craftedFamous.includes(item.id)) {
      const readyLabel = open.getAttribute("aria-label");
      open.disabled = true;
      const owned = business.employees?.includes(item.owner) === true;
      const ownership = node("span", owned ? "전용캐릭 : 보유" : "전용캐릭 : 미보유", "fim-ownership");
      ownership.style.cssText = "display:block;font-size:11px;font-weight:700;line-height:1.4;white-space:nowrap;color:"
        + (owned ? "#176441" : "#953b2b");
      side.insertBefore(ownership, state);
      open.setAttribute("aria-label", item.name + " · 미제작 · " + ownership.textContent);
      image.style.filter = "grayscale(1)";
      state.textContent = "미제작";
      const {cost, parts} = recipeFor(item);
      const details = node("span", "", "craft-details");
      const craft = node("button", "", "famous-craft");
      const icon = node("span", "", "craft-hammer");
      icon.setAttribute("aria-hidden","true");
      craft.append(icon, node("span","제작"));
      details.append(node("span", "필요 재료", "craft-label"));
      const counts = parts.map(p => {
        const line = node("span", "", "craft-part");
        const crop = document.createElement("img");
        crop.alt = "";
        crop.width = crop.height = 18;
        crop.loading = "lazy";
        crop.src = "assets/garden/crop-" + p.key + "-s3.webp";
        const count = node("span", "");
        line.append(crop, count);
        details.append(line);
        return count;
      });
      const price = node("b", cost/10000 + "만 원");
      details.append(price);
      const refresh = () => {
        const shortages = [];
        parts.forEach((p,i) => {
          const have = Number(business.gardenHarvest?.[p.key]) || 0;
          counts[i].textContent = p.name + " " + have + "/" + p.qty;
          counts[i].className = have < p.qty ? "short" : "";
          if (have < p.qty) shortages.push(p.name);
        });
        price.className = business.cash < cost ? "short" : "";
        if (business.cash < cost) shortages.push("자금");
        const noEnergy = craftEnergy && window.SGBEnergy.state(business).value < craftEnergy;
        state.textContent = shortages.length ? "재료·비용 확인" : noEnergy ? "에너지 부족" : "제작 가능";
        /* 2026-12-29 (qpulse-1229) — 지금 만들 수 있는 명물의 [제작] 버튼만 펄스. */
        if (craftedPulse) craft.classList.toggle("is-qpulse", !shortages.length && !noEnergy);
        open.setAttribute("aria-label", item.name + " · " + ownership.textContent + " · 필요 재료 "
          + counts.map(count => count.textContent).join(", ") + " · " + price.textContent);
      };
      refreshers.add(refresh);
      refresh();
      craft.type = "button";
      craft.setAttribute("aria-label", item.name + " 제작");
      craft.addEventListener("click", () => {
        if (!onCraft(item)) {
          refresh();
          if (business.cash < cost) state.textContent = "자금 부족";
          else if (parts.some(p => !(business.gardenHarvest?.[p.key] >= p.qty))) state.textContent = "재료 부족";
          else if (business.craftedFamous.includes(item.id)) state.textContent = "제작 완료";
          else state.textContent = "에너지 부족";
          return;
        }
        /* 제작 성공 — 줄을 먼저 원래 모습으로 되돌리고, 화려한 연출 뒤에 완성 창을 띄운다. */
        refreshers.delete(refresh);
        ownership.remove();
        details.remove();
        for (const update of refreshers) update();
        image.style.filter = "";
        open.disabled = false;
        open.setAttribute("aria-label", readyLabel);
        state.textContent = "미장착";
        craft.remove();
        refreshSummary();
        windows.trigger = open;
        windows.context = {...context, business};
        playFamousCraftFx(windows, item, () => showFamousDone(item, open));
      });
      open.append(details);
      row.append(craft);
    }
    list.append(row);
  }
  body.append(list);

  /* ---------- 거르기 — 다시 그리지 않고 행만 숨긴다(검색어 초점 유지) ---------- */
  function applyFilter() {
    let shown = 0;
    let evShown = 0;
    let mgrShown = 0;
    const dividers = [];
    for (const row of list.children) {
      if (row.classList.contains("famous-section-divider")) { dividers.push(row); continue; }
      const open = row.firstElementChild;
      const key = open.getAttribute("data-item") || open.getAttribute("data-owner");
      const item = typeof famousPanelItemOf === "function" ? famousPanelItemOf(key) : famousItemOf(key);
      const ok = item && famousItemMatches(item, famousPanelGrade, famousPanelQuery);
      row.hidden = !ok;
      if (ok) {
        shown += 1;
        if (item.story === "evidence") evShown += 1;
        else mgrShown += 1;
      }
    }
    for (const d of dividers) {
      d.hidden = !(evShown > 0 && mgrShown > 0);
    }
    countLine.textContent = shown + "종 표시" + (shown !== total ? " · 전체 " + total + "종" : "");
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

/* =========================================================
   증거 제작 탭 — 2026-12-18 현민 님 새 기획
   "단서 수집 → 명물 관리의 증거 제작 탭 → 재료 확인 → 복원 또는 수리 →
    성공 시 내 프로필의 유품 보관함에 완성품 1개 지급"
   · items.js 의 EVIDENCE_ITEMS(스토리 등급 · YUPUM_ITEMS 의 복사본)를 그린다.
   · 잠금: 그 증거의 장(chapter 4·5·7)에 이르고 + 앞 증거를 완성해야 열린다.
     잠긴 줄에는 "4장에서 열림" 처럼 이유를 또렷하게 쓴다.
   · 재료는 돈 + 시장 물건 1종(pantry, management.js INGREDIENTS의 key) + 텃밭 작물 1종
     (gardenHarvest lettuce/tomato/chili/cucumber/cabbage/strawberry) — 증거마다 다른 조합과 비용
     (items.js EVIDENCE_SPECS). 2026-12-22(#54530) 현민 님 요청으로 돈 + 시장 물건 + 작물 하나로 변경.
   · 성공하면 management.js 의 craftEvidenceItem 이 재료·비용을 빼고 unlockYupum 으로
     유품 보관함에 1개를 넣는다. 녹음기(3번)는 봉인 상태(13장 이사회 장면에서 재생).
   ========================================================= */
function renderEvidencePanel(body, business, node, windows, context) {
  const items = typeof EVIDENCE_ITEMS !== "undefined" && Array.isArray(EVIDENCE_ITEMS) ? EVIDENCE_ITEMS : [];
  const intro = node("div", "", "ev-intro");
  intro.append(node("b", "증거 제작 · 아버지의 유품"),
    node("p", "단서를 찾아 돈과 시장 물건, 텃밭 작물을 합치면 완성됩니다. 완성품은 내 프로필의 유품 보관함에 1개 지급되고, 장착은 획득 후에 고릅니다."));
  body.append(intro);
  const list = node("div", "", "ev-list");
  for (const item of items) list.append(evidenceCard(item, business, node, windows, context));
  body.append(list);
  if (items.length) {
    body.append(node("p", "증거는 1 → 2 → 3 → 4 순서로만 완성합니다 · 돈 + 시장 물건 1종 + 텃밭 작물 1종이 들어갑니다.", "ev-foot"));
  }
}

/* 2026-12-25 현민 님 — 증거 제작의 부족한 재료 칸을 누르면 그 재료가 있는 화면으로 옮겨 준다.
   · 시장(그릇·생활용품 등) → 식자재 구입(시장) 패널을 열고, 장보기 목록에서 그 물건 줄을 눌러 그 좌산으로 걸어간다.
   · 텃밭(상추 등) → 텃밭 관리 패널을 연다. */
function goEvidenceMarket(key) {
  if (typeof window.SGBOpenPanel !== "function") return false;
  window.SGBOpenPanel("ingredient");
  if (key && window.setTimeout) {
    const safeKey = String(key).replace(/["\\]/g, "");
    window.setTimeout(function () {
      const rowEl = document.querySelector('.mkt-list-row[data-item="' + safeKey + '"]');
      if (rowEl) rowEl.click();
    }, 140);
  }
  return true;
}
function goEvidenceGarden() {
  if (typeof window.SGBOpenPanel !== "function") return false;
  window.SGBOpenPanel("garden");
  return true;
}

function evidenceCard(item, business, node, windows, context) {
  const lock = evidenceLockState(business, item);
  const mats = evidenceMaterialState(business, item);
  const recorder = item.id === 3 ? evidenceRecorderState(business) : null;
  const stateName = lock.done ? "done" : lock.locked ? "locked" : mats.ok ? "ready" : "short";
  const card = node("article", "", "ev-card is-" + stateName);
  card.setAttribute("data-evidence", String(item.id));
  card.setAttribute("data-evidence-state", stateName);

  const head = node("div", "", "ev-head");
  const icon = node("span", "", "ev-icon");
  const image = document.createElement("img");
  image.src = typeof yupumItemImage === "function" ? yupumItemImage(item) : famousItemImage(item);
  image.alt = "";
  image.decoding = "async";
  image.className = "g-" + famousGradeOf(item);
  if (!lock.done) image.style.filter = lock.locked ? "grayscale(1) brightness(.92)" : "";
  icon.append(image);
  const titleBox = node("div", "", "ev-title");
  const nameRow = node("div", "", "ev-name-row");
  nameRow.append(node("b", item.name, "ev-name"), node("em", item.grade, "item-grade g-" + famousGradeOf(item)));
  titleBox.append(nameRow, node("small", item.chapter + "장 · " + item.chapterTitle + " · " + item.action, "ev-chapter"));
  head.append(icon, titleBox);
  card.append(head);

  if (lock.locked) {
    /* 잠김 — 이유를 또렷하게: "5장에서 열림", "앞 증거(낡은 수첩) 완성 후 열림" */
    const lockLine = node("p", "", "ev-lock");
    const lockIcon = node("span", "🔒", "ev-lock-ic");
    lockIcon.setAttribute("aria-hidden", "true");
    lockLine.append(lockIcon, node("b", lock.reason, "ev-lock-text"));
    card.append(lockLine);
    card.append(node("small", lock.chapterLocked
      ? "지금 " + lock.chapter + "장 진행 중 — " + lock.needChapter + "장에서 열립니다"
      : "증거는 1 → 2 → 3 → 4 순서로 완성합니다", "ev-lock-note"));
    return card;
  }

  if (lock.done) {
    const doneLine = node("p", "", "ev-done");
    doneLine.append(node("b", "✓ 완성", "ev-done-title"),
      node("span", recorder && recorder.sealed ? "유품 보관함에 지급됨 · 🔒 봉인 상태" : "유품 보관함에 지급됨", "ev-done-note"));
    card.append(doneLine);
    if (recorder) {
      card.append(node("p", recorder.sealed
        ? "13장 주주총회에서 처음 재생됩니다. 그전에는 재생되지 않습니다."
        : "13장 주주총회에서 재생되었습니다.", "ev-note"));
    }
    if (item.goal) card.append(node("p", item.goal, "ev-goal"));
    /* 2026-12-25 현민 님 — 완성된 증거물 카드를 누르면:
       아직 안 장착했으면 내 프로필(유품 보관함) 장착 화면을 바로 열고,
       이미 장착했으면 증거물 사진·설명(5장) 팝업을 연다. */
    const equippedNow = evidenceYupumEquipped(item.id);
    card.classList.add("is-done-card");
    card.setAttribute("data-evidence-done", String(item.id));
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", item.name + (equippedNow ? " · 증거물 보기" : " · 눌러서 유품 보관함에서 장착하기"));
    const hint = node("p", equippedNow ? "눌러서 증거물 보기" : "눌러서 유품 보관함에서 장착하기",
      "ev-done-hint " + (equippedNow ? "is-view" : "is-equip"));
    card.append(hint);
    const openDone = () => {
      if (!evidenceYupumEquipped(item.id)) {
        if (typeof window.SGBOpenPanel === "function") {
          window.SGBOpenPanel("owner-profile");
          window.setTimeout(() => {
            const box = document.querySelector("#betaPanel .op-yupum");
            if (box && typeof box.scrollIntoView === "function") box.scrollIntoView({block: "center"});
          }, 260);
        }
        return;
      }
      openEvidenceDetail(item);
    };
    card.addEventListener("click", openDone);
    card.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openDone();
    });
    return card;
  }

  /* 열림 — 단서 → 재료 → 부족한 것 → 복원/수리 버튼 */
  const clue = node("p", "", "ev-clue");
  clue.append(node("b", "단서 ✓", "ev-clue-tag"), node("span", item.clue || "", "ev-clue-text"));
  card.append(clue);
  if (item.goal) card.append(node("p", item.goal, "ev-goal"));

  const matsBox = node("div", "", "ev-mats");
  const refs = [];
  /* 2026-12-22(#54530): 돈 · 시장 물건 1종 · 텃밭 작물 1종 — 어느 칸이 시장/텃밭 재료인지 이름 아래에 붙인다. */
  let marketRef = null;
  if (mats.market) {
    /* 2026-12-25 현민 님 — 부족한 재료 칸을 누르면 시장(식자재 구입) 화면으로 가고,
       장보기 목록에서 그 물건 줄을 눌러 그 좌산으로 걸어간다. */
    const row = node("button", "", "ev-mat ev-mat-market ev-mat-link ev-mat-market-link");
    row.type = "button";
    row.setAttribute("aria-label", mats.market.name + " · 시장으로 이동");
    row.setAttribute("title", mats.market.name + " · 시장으로 이동");
    row.addEventListener("click", () => goEvidenceMarket(mats.market.key));
    const have = node("span", "", "ev-mat-have");
    const tag = node("em", "시장 " + evidenceWon(mats.market.unit) + "/개", "ev-mat-tag");
    row.append(node("b", mats.market.name, "ev-mat-name"), tag, have);
    matsBox.append(row);
    marketRef = {key: mats.market.key, row, have};
  }
  for (const part of item.parts || []) {
    /* 2026-12-25 현민 님 — 텃밭 작물 칸을 누르면 텃밭 관리 화면으로 간다. */
    const row = node("button", "", "ev-mat ev-mat-crop ev-mat-link ev-mat-crop-link");
    row.type = "button";
    row.setAttribute("aria-label", part.name + " · 텃밭 관리로 이동");
    row.setAttribute("title", part.name + " · 텃밭 관리로 이동");
    row.addEventListener("click", () => goEvidenceGarden());
    const have = node("span", "", "ev-mat-have");
    const tag = node("em", "텃밭", "ev-mat-tag");
    row.append(node("b", part.name, "ev-mat-name"), tag, have);
    matsBox.append(row);
    refs.push({key: part.key, row, have});
  }
  const cashRow = node("span", "", "ev-mat ev-mat-cash");
  const cashHave = node("span", "", "ev-mat-have");
  const cashTag = node("em", "돈", "ev-mat-tag");
  cashRow.append(node("b", "제작비", "ev-mat-name"), cashTag, cashHave);
  matsBox.append(cashRow);
  card.append(matsBox);

  const shortage = node("p", "", "ev-shortage");
  shortage.setAttribute("role", "status");
  card.append(shortage);

  let craft = null;
  function repaint() {
    const now = evidenceMaterialState(business, item);
    if (marketRef) {
      const state = now.market || {have: 0, qty: 0, ok: false};
      marketRef.have.textContent = state.have + "/" + state.qty;
      marketRef.row.classList.toggle("short", !state.ok);
      marketRef.row.classList.toggle("ok", state.ok);
      marketRef.row.classList.toggle("is-short-link", !state.ok);
    }
    for (const ref of refs) {
      const state = now.rows.find(entry => entry.key === ref.key) || {have: 0, qty: 0, ok: false};
      ref.have.textContent = state.have + "/" + state.qty;
      ref.row.classList.toggle("short", !state.ok);
      ref.row.classList.toggle("ok", state.ok);
      ref.row.classList.toggle("is-short-link", !state.ok);
    }
    cashHave.textContent = evidenceWon(now.cost);
    cashRow.classList.toggle("short", !now.cashOk);
    cashRow.classList.toggle("ok", now.cashOk);
    if (now.ok) {
      shortage.classList.add("is-ok");
      shortage.classList.remove("is-short");
      shortage.textContent = "재료 준비 완료 · " + item.action + "하면 유품 보관함에 지급됩니다";
    } else {
      shortage.classList.add("is-short");
      shortage.classList.remove("is-ok");
      shortage.textContent = "부족: " + now.shortages.join(" · ");
    }
    if (craft) {
      craft.disabled = !now.ok;
      craft.setAttribute("aria-label", item.name + " " + item.action
        + (now.ok ? "" : " · 불가 · 부족: " + now.shortages.join(" · ")));
    }
    return now;
  }

  const actions = node("div", "", "ev-actions");
  craft = node("button", "", "beta-action ev-craft");
  craft.type = "button";
  craft.setAttribute("data-evidence-action", String(item.id));
  craft.setAttribute("aria-label", item.name + " " + item.action);
  craft.textContent = item.action;
  /* 2026-12-29 (qpulse-1229) — 이 증거가 진행 중인 퀘스트면 [복원/수리] 펄스. */
  if (evidenceQuestPulse(business, item.id)) craft.classList.add("is-qpulse");
  repaint();
  craft.addEventListener("click", () => {
    const result = typeof context.onEvidenceCraft === "function" ? context.onEvidenceCraft(item) : {ok: false};
    if (!result || !result.ok) {
      /* 부족 — 무엇이 부족한지 그 자리에서 다시 보여 준다. */
      repaint();
      shortage.classList.remove("is-shake");
      void shortage.offsetWidth;
      shortage.classList.add("is-shake");
      return;
    }
    /* 성공 — 금빛 연출 뒤 완성 창. 그 사이 패널을 다시 그려 이 카드를 '완성'으로 바꾼다. */
    craft.disabled = true;
    windows.trigger = null;
    windows.context = {...context, business};
    playFamousCraftFx(windows, item, () => {
      if (typeof context.refreshPanel === "function") context.refreshPanel();
      showFamousDone(item, null);
    });
  });
  actions.append(craft);
  card.append(actions);
  return card;
}
