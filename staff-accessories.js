"use strict";
/* =========================================================================
   점장·직원 SD 액세서리 — 펫(고양이·강아지) + 왼손 목줄 (2026-12-27 현민 님)
   -------------------------------------------------------------------------
   · 현민 님 지시: "악세사리는 팻 두종류 고양이 강아지 만들어 주소 캐릭터상 착용시
     왼손에 목줄 잡고 다닐수 있게 팻이랑 만들어줘 기존꺼는 잠가놔줘 착용시 너무 안어울려"
     "고양이 강아지 sd는 돌아다니다 보면 조금씩 움직이게 너무 가만히 있지 말고"
     → 2026-12-27 추가: "강아지 고양이 종류도 2종류씩 해줘 귀엽고 이쁜걸로" "캐피바라랑 라마도 추가 시켜줘"
   · 기존 3종(밀짚모자·둥근 안경·금 목걸이)은 개편으로 **강제 잠금(개편 준비 중)** —
     테스트 기간에도 착용할 수 없고, 예전 저장본에 남아 있는 값도 normalize·worn 에서
     버려서 화면에 절대 겹쳐 보이지 않는다(retired).
   · 새 액세서리는 펫 6종 — 고양이 2(치즈 cat · 랙돌 cat2) · 강아지 2(시바 dog · 포메 dog2)
     · 카피바라 capybara · 라마 llama — 한 사람에 한 마리만(pet 슬롯).
       business.staffAccessories = { "이름": {pet: "" | "cat" | "cat2" | "dog" | "dog2" | "capybara" | "llama"} }
       business.iap.purchases = ["acc_pet_cat" | "acc_pet_cat2" | ..., ...]  (상점 유료 콘텐츠와 같은 iap 저장칸)
   · SD 캐릭터 위에만 그린다(초상화 얼굴 위에는 띄우지 않는다).
       · 펫 그림: assets/pets/{species}.webp — 캐릭터 발밑 오른편(왼손 쪽)
       · SVG 곡선 목줄: 정면 기준 왼손(가로 72% · 세로 61%)에서 펫 목걸이 고리까지
         아래로 처진 2차 베지어 곡선(Q) — 붉은 가죽 끈 + 얇은 하이라이트 + 금색 고리
       · 위치는 CSS 비율(.acc-pet)로 잡고, 목줄 좌표는 레이어 실제 px 로 계산한다
         (layerEl 뒤 layoutLeash · ResizeObserver · refreshAll 때 다시 계산).
   · 잠금
       ACCESSORY_LOCK = 1 (실제 잠금).
       테스트 기간에는 index.html 의 TEST_ALL_LOOKS_OPEN 과 management.js 의
       SHOP_TEST_FREE_UNLOCK 두 스위치가 모두 true 일 때만 전부 열린다(testAllOpen).
       둘 중 하나라도 false 면 잠긴다 — 그때는 소유(iap.purchases)해야 착용할 수 있고,
       [구매] 는 SHOP_TEST_FREE_UNLOCK 이 true 인 동안 결제 없이 지급한다
       (다른 유료 상품 shopBuy 와 같은 규칙).
   · 이 파일은 index.html 에서 garden.js · management.js 보다 먼저 읽는다.
   ========================================================================= */
(function () {
  /* ── 잠금 스위치 ──────────────────────────────────────────────────────
     1 = 잠금 — 소유하거나 테스트 기간(testAllOpen)일 때만 열린다. */
  const ACCESSORY_LOCK = 1;

  /* ── 기존 3종 — 2026-12-27 개편으로 강제 잠금(개편 준비 중) ────────────
     key   : 저장 키 (예전 저장본의 business.staffAccessories[이름][key] — 이제 안 씀)
     retired: true → 테스트 기간에도 착용 불가 · 저장본에서도 버린다 · 상점 판매 중지. */
  const ACCESSORY_SLOTS = [
    {key: "hat", label: "모자", item: "straw", name: "밀짚모자", shape: "hat",
      sku: "acc_hat_straw", price: 120, retired: true},
    {key: "glasses", label: "안경", item: "round", name: "둥근 안경", shape: "glasses",
      sku: "acc_glasses_round", price: 120, retired: true},
    {key: "necklace", label: "목걸이", item: "gold", name: "금 목걸이", shape: "necklace",
      sku: "acc_necklace_gold", price: 120, retired: true},
  ];
  /* 예전 3종 세트 — 더 이상 팔지 않는다(판매 중지 표시용으로만 남긴다). */
  const ACCESSORY_BUNDLE = {
    id: "acc_bundle_all", name: "SD 액세서리 3종 세트", price: 290,
    accIds: ACCESSORY_SLOTS.map(slot => slot.sku), retired: true,
  };

  /* ── 새 펫 액세서리 6종 (고양이 2 · 강아지 2 · 카피바라 · 라마) ─────────
     key    : 저장 키 — 모두 "pet" 한 칸을 쓴다(한 사람에 한 마리만).
     species: 저장값 "" | "cat" | "cat2" | "dog" | "dog2" | "capybara" | "llama"
     ring   : 펫 그림 안 목걸이 고리 중심(가로·세로 %) — 목줄 곡선의 끝점.
     image  : 투명 배경으로 잘라 둔 3D 카툰 펫 그림(assets/pets, 높이 224px RGBA webp). */
  const PET_SLOTS = [
    {key: "pet", item: "cat", species: "cat", label: "치즈 고양이", name: "치즈 고양이", shape: "pet",
      image: "assets/pets/cat.webp", aspect: 199 / 224, ring: {x: 30.65, y: 61.83},
      sku: "acc_pet_cat", price: 120},
    {key: "pet", item: "cat2", species: "cat2", label: "랙돌 고양이", name: "랙돌 고양이", shape: "pet",
      image: "assets/pets/cat2.webp", aspect: 192 / 224, ring: {x: 27.08, y: 59.82},
      sku: "acc_pet_cat2", price: 120},
    {key: "pet", item: "dog", species: "dog", label: "시바견", name: "시바견", shape: "pet",
      image: "assets/pets/dog.webp", aspect: 192 / 224, ring: {x: 64.84, y: 44.42},
      sku: "acc_pet_dog", price: 120},
    {key: "pet", item: "dog2", species: "dog2", label: "포메라니안", name: "포메라니안", shape: "pet",
      image: "assets/pets/dog2.webp", aspect: 209 / 224, ring: {x: 50.24, y: 58.48},
      sku: "acc_pet_dog2", price: 120},
    {key: "pet", item: "capybara", species: "capybara", label: "카피바라", name: "카피바라", shape: "pet",
      image: "assets/pets/capybara.webp", aspect: 178 / 224, ring: {x: 69.94, y: 38.17},
      sku: "acc_pet_capybara", price: 120},
    {key: "pet", item: "llama", species: "llama", label: "라마", name: "라마", shape: "pet",
      image: "assets/pets/llama.webp", aspect: 148 / 224, ring: {x: 25.68, y: 64.29},
      sku: "acc_pet_llama", price: 120},
  ];

  /* 목줄 시작점 — 정면을 보는 캐릭터의 왼손(화면 오른쪽) 위치 (레이어 가로·세로 비율) */
  const LEASH_HAND = {x: 0.72, y: 0.61};

  /* 그림 위에 겹쳐 그리는 최소 크기(그림의 실제 표시 사각형의 짧은 변, px) — 초상·SD 모두.
     이보다 작은 썸네일(예: 배치 명단의 원형 hired-thumb 34px)은 모양이 뭉개져서 생략한다. */
  const MIN_PORTRAIT_PX = 40;

  function slotOf(key) {
    for (const slot of ACCESSORY_SLOTS) if (slot.key === key) return slot;
    return null;
  }
  /* "cat" | "dog" | "pet:cat" | "pet:dog" → 펫 슬롯. 없으면 null */
  function petOf(speciesOrKey) {
    const raw = String(speciesOrKey == null ? "" : speciesOrKey).trim().toLowerCase();
    const species = raw.replace(/^pet\s*[:._-]\s*/, "");
    for (const pet of PET_SLOTS) if (pet.species === species) return pet;
    return null;
  }
  function slotOfSku(skuId) {
    for (const slot of ACCESSORY_SLOTS) if (slot.sku === skuId) return slot;
    for (const pet of PET_SLOTS) if (pet.sku === skuId) return pet;
    return null;
  }

  /* ── 테스트 스위치 읽기 ─────────────────────────────────────────────
     · SHOP_TEST_FREE_UNLOCK (management.js const) — [구매]를 결제 없이 지급하는
       테스트 모드. false 면 구매 불가(결제 연동 준비 중).
     · TEST_ALL_LOOKS_OPEN (index.html) — 유료 외형 전체 개방 테스트 모드.
       index.html 의 인라인 스크립트가 함수 안이라 window.SGBTestLooksOpen() 으로 읽는다.
     두 스위치가 모두 켜져 있을 때만 '테스트 기간 전부 열림'(testAllOpen). */
  function shopFreeUnlock() {
    try {
      if (typeof SHOP_TEST_FREE_UNLOCK !== "undefined") return Boolean(SHOP_TEST_FREE_UNLOCK);
    } catch (e) { return false; }
    return true;  /* 상점 유료 코드가 없는 화면에서는 테스트 기간으로 본다 */
  }
  function allLooksOpen() {
    if (typeof window.SGBTestLooksOpen === "function") return Boolean(window.SGBTestLooksOpen());
    if (typeof window.TEST_ALL_LOOKS_OPEN !== "undefined") return Boolean(window.TEST_ALL_LOOKS_OPEN);
    return true;
  }
  function testAllOpen() {
    return shopFreeUnlock() && allLooksOpen();
  }

  /* ── iap 저장칸(상점 유료 콘텐츠와 같은 구조) ───────────────────── */
  function ensureIap(business) {
    if (!business || typeof business !== "object") return null;
    if (!business.iap || typeof business.iap !== "object" || Array.isArray(business.iap)) business.iap = {};
    const iap = business.iap;
    if (!Array.isArray(iap.purchases)) iap.purchases = [];
    if (!iap.boughtAt || typeof iap.boughtAt !== "object" || Array.isArray(iap.boughtAt)) iap.boughtAt = {};
    if (!iap.skins || typeof iap.skins !== "object" || Array.isArray(iap.skins)) iap.skins = {};
    return iap;
  }
  function purchaseIds(business) {
    const iap = business && business.iap;
    return iap && Array.isArray(iap.purchases) ? iap.purchases : [];
  }
  /* 그 액세서리를 샀는가 — 칸 key · 펫 species("cat") · SKU id("acc_pet_cat") · 칸 객체 모두 받는다.
     기존 3종·3종 세트는 개편으로 잠겨서 이제 착용할 수 없다(소유 기록만 남아 있을 수 있음). */
  function owns(business, slotOrSku) {
    const ids = purchaseIds(business);
    if (!ids.length) return false;
    const bundleOwned = ids.includes(ACCESSORY_BUNDLE.id);
    if (typeof slotOrSku === "string") {
      if (slotOrSku === ACCESSORY_BUNDLE.id || slotOrSku === "bundle") return bundleOwned;
      if (slotOrSku === "pet") return PET_SLOTS.some(pet => ids.includes(pet.sku));
      const pet = petOf(slotOrSku);
      if (pet) return ids.includes(pet.sku);
      const slot = slotOf(slotOrSku) || slotOfSku(slotOrSku);
      if (!slot) return false;
      if (slot.species) return ids.includes(slot.sku);
      return bundleOwned || ids.includes(slot.sku);
    }
    if (!slotOrSku) return false;
    if (slotOrSku.species) return ids.includes(slotOrSku.sku);
    return bundleOwned || ids.includes(slotOrSku.sku);
  }

  function emptySet() {
    return {hat: "", glasses: "", necklace: "", pet: ""};
  }

  /* 저장본 다듬기 — 예전 저장본에는 staffAccessories 가 없다(빈 객체로 만든다).
     · 기존 3종(모자·안경·목걸이) 값은 개편으로 잠겼으니 **무조건 버린다**.
     · 펫은 "cat" | "dog" 만, 지금 쓸 수 있는(테스트 기간이거나 소유한) 것만 남긴다.
     · 다 빈 사람은 항목 자체를 지운다. 두 번 불러도 결과가 같다. */
  function normalize(business) {
    if (!business || typeof business !== "object") return business;
    const saved = business.staffAccessories && typeof business.staffAccessories === "object"
      && !Array.isArray(business.staffAccessories) ? business.staffAccessories : {};
    const clean = {};
    for (const [name, raw] of Object.entries(saved)) {
      if (typeof name !== "string" || !name || !raw || typeof raw !== "object" || Array.isArray(raw)) continue;
      const pet = typeof raw.pet === "string" ? petOf(raw.pet) : null;
      if (pet && isUnlocked(business, pet.species)) clean[name] = {pet: pet.species};
    }
    business.staffAccessories = clean;
    return business;
  }

  /* 그 사람이 지금 낀 칸 목록 ([{...펫 슬롯}]). 없으면 []. 기존 3종은 절대 나오지 않는다. */
  function worn(business, name) {
    if (!business || !name) return [];
    const map = business.staffAccessories;
    const set = map && typeof map === "object" ? map[name] : null;
    if (!set || typeof set !== "object") return [];
    const list = [];
    const pet = typeof set.pet === "string" ? petOf(set.pet) : null;
    if (pet && isUnlocked(business, pet.species)) list.push(pet);
    return list;
  }

  /* 그 사람 칸의 값 한 벌 ({hat, glasses, necklace, pet}) — 없으면 빈 칸.
     기존 3종 칸은 예전 코드 호환용으로 늘 빈 문자열이다. */
  function stateOf(business, name) {
    const set = emptySet();
    for (const slot of worn(business, name)) {
      if (slot.species) set.pet = slot.species;
      else set[slot.key] = slot.item;
    }
    return set;
  }

  /* 잠금 여부 — 기존 3종은 늘 잠김. 펫은 테스트 기간(두 스위치 모두 true)이거나 소유하면 열림. */
  function isUnlocked(business, keyOrSpecies) {
    const pet = petOf(keyOrSpecies);
    if (pet) return testAllOpen() || owns(business, pet);
    if (keyOrSpecies === "pet") return testAllOpen() || owns(business, "pet");
    /* 기존 3종(hat·glasses·necklace)은 개편 준비 중 — 어떤 경우에도 열지 않는다. */
    return false;
  }
  /* 실제 잠금이 걸려 있는가(테스트 기간 아님) — 상태창 머리 배지에 쓴다. */
  function isLocked() { return Boolean(ACCESSORY_LOCK) && !testAllOpen(); }

  /* 펫 한 마리 착용 ↔ 해제 — 같은 펫을 다시 누르면 해제, 다른 펫을 누르면 교체.
     잠긴 펫은 reason:"locked" 를 돌려주고 아무것도 바꾸지 않는다. */
  function togglePet(business, name, species) {
    if (!business || typeof business !== "object" || !name) return {ok: false, reason: "name"};
    const pet = petOf(species);
    if (!pet) return {ok: false, reason: "slot"};
    if (!isUnlocked(business, pet.species)) return {ok: false, reason: "locked", slot: pet};
    normalize(business);
    const map = business.staffAccessories;
    const current = stateOf(business, name).pet || "";
    const next = current === pet.species ? "" : pet.species;
    if (next) map[name] = {pet: next};
    else delete map[name];
    return {ok: true, worn: next === pet.species, slot: pet, species: next, state: stateOf(business, name)};
  }

  /* 착용 ↔ 해제 — 기존 API.
     · 펫 species("cat"·"cat2"·"dog"·"dog2"·"capybara"·"llama") · "pet:<species>" → 펫 착용·해제(togglePet).
     · "hat" | "glasses" | "necklace" → 기존 3종(개편 준비 중) — reason:"retired", 변경 없음.
     · "pet" → 지금 낀 펫을 벗기거나, 비어 있으면 첫 번째 펫을 함께 다니게 한다. */
  function toggle(business, name, key) {
    if (!business || typeof business !== "object" || !name) return {ok: false, reason: "name"};
    const pet = petOf(key);
    if (pet) return togglePet(business, name, pet.species);
    if (key === "pet") {
      const current = stateOf(business, name).pet || "";
      return togglePet(business, name, current || PET_SLOTS[0].species);
    }
    const old = slotOf(key);
    if (old) return {ok: false, reason: "retired", slot: old};
    return {ok: false, reason: "slot"};
  }

  /* [구매] — 다른 유료 상품(shopBuy)과 같은 규칙.
     · SHOP_TEST_FREE_UNLOCK 이 true 인 동안은 결제 없이 바로 지급(테스트).
     · false 면 결제 연동 전이므로 reason:"payment".
     · 기존 3종·3종 세트는 판매 중지(reason:"retired").
     지급하면 business.iap.purchases 에 SKU 가 남는다(세이브 유지). */
  function buy(business, keyOrSkuId) {
    if (!business || typeof business !== "object") return {ok: false, reason: "business"};
    if (keyOrSkuId === ACCESSORY_BUNDLE.id || keyOrSkuId === "bundle") return {ok: false, reason: "retired"};
    const directPet = petOf(keyOrSkuId);
    const bySku = slotOfSku(keyOrSkuId);
    const pet = directPet || (bySku && bySku.species ? bySku : null);
    if (!pet) {
      if (slotOf(keyOrSkuId)) return {ok: false, reason: "retired"};
      return {ok: false, reason: "slot"};
    }
    if (!shopFreeUnlock()) return {ok: false, reason: "payment"};
    if (owns(business, pet)) return {ok: false, reason: "owned", slot: pet};
    const iap = ensureIap(business);
    const now = Date.now();
    if (!iap.purchases.includes(pet.sku)) iap.purchases.push(pet.sku);
    iap.boughtAt[pet.sku] = now;
    return {ok: true, slot: pet, sku: pet.sku, price: pet.price};
  }

  /* 상점 카드(SHOP_SKUS)에 이어 붙일 액세서리 SKU 목록.
     management.js 의 SHOP_SKUS 가 이 함수를 펼쳐 넣는다(같은 iap 저장칸·같은 상점 UI).
     · 기존 3종·3종 세트 → retired: true (카드에 판매 중지 · 개편 준비 중으로만 보인다)
     · 펫 6종 → 판매(테스트 기간에는 [구매]로 결제 없이 해제) */
  function shopSkus() {
    const list = ACCESSORY_SLOTS.map(slot => ({
      id: slot.sku, kind: "acc", cat: "SD 액세서리", name: slot.name, price: slot.price,
      accKey: slot.key, accShape: slot.shape, accBundle: false, retired: true,
      desc: "개편 준비 중인 이전 액세서리입니다. 지금은 착용할 수 없습니다.",
    }));
    list.push({
      id: ACCESSORY_BUNDLE.id, kind: "acc", cat: "SD 액세서리", name: ACCESSORY_BUNDLE.name,
      price: ACCESSORY_BUNDLE.price, accBundle: true, accIds: ACCESSORY_BUNDLE.accIds.slice(),
      retired: true,
      desc: "개편 전 3종 세트 — 판매 중지. 새 펫 액세서리 6종은 따로 판매합니다.",
    });
    for (const pet of PET_SLOTS) {
      list.push({
        id: pet.sku, kind: "acc", cat: "SD 액세서리", name: pet.name + " 펫", price: pet.price,
        accKey: "pet", accSpecies: pet.species, accPet: pet.species, accShape: "pet",
        accBundle: false, petImage: pet.image,
        desc: "SD 캐릭터 왼손에 목줄로 이어져 함께 다니는 " + pet.name + " 펫. 직원 상세 창의 SD 액세서리 칸에서 착용합니다.",
      });
    }
    return list;
  }

  /* ── 프로필 초상 앵커(기존 3종용 — 이제 펫은 초상에 그리지 않는다) ─── */
  function anchorOf(name, kind) {
    const table = window.SGBStaffAccessoryAnchors || null;
    const k = kind === "face" ? "face" : "full";
    const own = table && table.characters ? table.characters[name] : null;
    const fallback = (table && table.fallback && (table.fallback[k] || table.fallback.full))
      || (k === "face" ? {cx: 50, cy: 46, fw: 50, hatY: 10} : {cx: 50, cy: 19, fw: 20, hatY: 5});
    const picked = own && own[k] ? own[k] : fallback;
    const num = (value, alt) => (Number.isFinite(Number(value)) ? Number(value) : alt);
    return {cx: num(picked.cx, 50), cy: num(picked.cy, 46), fw: num(picked.fw, 50), hatY: num(picked.hatY, 8)};
  }

  /* ── 펫 + 목줄 DOM ───────────────────────────────────────────────── */
  const SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) for (const key in attrs) el.setAttribute(key, attrs[key]);
    return el;
  }
  function buildPet(pet) {
    /* 목줄 SVG — 레이어와 같은 사각형, 좌표(viewBox)는 layoutLeash 가 실제 px 로 잡는다 */
    const svg = svgEl("svg", {class: "acc-leash", "aria-hidden": "true", focusable: "false", preserveAspectRatio: "none"});
    const sway = svgEl("g", {class: "acc-leash-sway"});
    const shadow = svgEl("path", {class: "acc-leash-shadow"});
    const main = svgEl("path", {class: "acc-leash-main"});
    const hi = svgEl("path", {class: "acc-leash-hi"});
    const ring = svgEl("circle", {class: "acc-leash-ring", cx: "0", cy: "0", r: "0"});
    const ringHi = svgEl("circle", {class: "acc-leash-ring-hi", cx: "0", cy: "0", r: "0"});
    const grip = svgEl("circle", {class: "acc-leash-grip", cx: "0", cy: "0", r: "0"});
    sway.append(shadow, main, hi, ring, ringHi, grip);
    svg.append(sway);

    const wrap = document.createElement("span");
    wrap.className = "acc-pet is-" + pet.species;
    wrap.setAttribute("data-pet", pet.species);
    wrap.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.src = pet.image;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    wrap.append(img);
    return {svg: svg, wrap: wrap, img: img};
  }

  /* ── 목줄 곡선 계산 — 레이어 실제 px 기준 ───────────────────────────
     왼손(LEASH_HAND) → 펫 목걸이 고리(ring) 로 처진 2차 베지어(Q).
     펫 상자(offsetLeft/Top/Width/Height)는 CSS .acc-pet 비율을 그대로 읽는다. */
  function layoutLeash(layer) {
    if (!layer || !layer.isConnected) return false;
    const species = layer.getAttribute("data-acc-pet");
    if (!species) return false;
    const pet = petOf(species);
    if (!pet) return false;
    const svg = layer.querySelector(":scope > .acc-leash");
    const petEl = layer.querySelector(":scope > .acc-pet");
    if (!svg || !petEl) return false;
    const W = layer.clientWidth, H = layer.clientHeight;
    if (!W || !H) return false;
    const pw = petEl.offsetWidth, ph = petEl.offsetHeight;
    if (!pw || !ph) return false;  /* 펫 그림이 아직 안 불려 왔으면 load 뒤에 다시 */
    const pl = petEl.offsetLeft, pt = petEl.offsetTop;
    const ringX = pl + (pet.ring.x / 100) * pw;
    const ringY = pt + (pet.ring.y / 100) * ph;
    const handX = W * LEASH_HAND.x;
    const handY = H * LEASH_HAND.y;
    svg.setAttribute("viewBox", "0 0 " + W.toFixed(2) + " " + H.toFixed(2));
    svg.setAttribute("width", W.toFixed(2));
    svg.setAttribute("height", H.toFixed(2));

    /* 아래로 자연스럽게 처진 곡선 — 손에서 고리 쪽으로 가며 한 번 늘어졌다가 올라간다 */
    const dx = ringX - handX, dy = ringY - handY;
    const cx = handX + dx * 0.44;
    const cyRaw = handY + dy * 0.26 + Math.max(H * 0.115, Math.abs(dx) * 0.24);
    const cy = Math.min(Math.max(cyRaw, handY), H * 0.992);
    const d = "M " + handX.toFixed(2) + " " + handY.toFixed(2)
      + " Q " + cx.toFixed(2) + " " + cy.toFixed(2)
      + " " + ringX.toFixed(2) + " " + ringY.toFixed(2);
    const sw = Math.max(1.15, H * 0.019);
    const put = (sel, attrs) => {
      const el = svg.querySelector(sel);
      if (!el) return;
      for (const key in attrs) el.setAttribute(key, attrs[key]);
    };
    put(".acc-leash-shadow", {d: d, "stroke-width": (sw * 1.75).toFixed(2)});
    put(".acc-leash-main", {d: d, "stroke-width": sw.toFixed(2)});
    put(".acc-leash-hi", {d: d, "stroke-width": Math.max(0.7, sw * 0.34).toFixed(2),
      transform: "translate(0 " + (-sw * 0.36).toFixed(2) + ")"});
    /* 금색 고리 점 — 펫 목걸이 고리(끝점)와 손에 쥔 자리 */
    const r = sw * 1.35;
    put(".acc-leash-ring", {cx: ringX.toFixed(2), cy: ringY.toFixed(2), r: r.toFixed(2),
      "stroke-width": Math.max(0.6, sw * 0.34).toFixed(2)});
    put(".acc-leash-ring-hi", {cx: (ringX - r * 0.28).toFixed(2), cy: (ringY - r * 0.28).toFixed(2),
      r: (r * 0.34).toFixed(2)});
    put(".acc-leash-grip", {cx: handX.toFixed(2), cy: handY.toFixed(2), r: (sw * 0.95).toFixed(2),
      "stroke-width": Math.max(0.6, sw * 0.32).toFixed(2)});
    const sway = svg.querySelector(".acc-leash-sway");
    if (sway) sway.style.transformOrigin = handX.toFixed(2) + "px " + handY.toFixed(2) + "px";
    layer.setAttribute("data-leash", "1");
    layer.style.setProperty("--acc-leash-hand-x", handX.toFixed(2) + "px");
    layer.style.setProperty("--acc-leash-hand-y", handY.toFixed(2) + "px");
    return true;
  }

  let leashRO = null;
  function ensureRO() {
    if (leashRO || typeof ResizeObserver !== "function") return leashRO;
    leashRO = new ResizeObserver(entries => {
      for (const entry of entries) {
        const target = entry.target;
        if (target && target.classList && target.classList.contains("acc-pet")) {
          const parent = target.parentElement;
          if (parent) layoutLeash(parent);
        } else {
          layoutLeash(target);
        }
      }
    });
    return leashRO;
  }
  function watchLayer(layer) {
    if (!layer || !layer.getAttribute("data-acc-pet")) return;
    const run = () => layoutLeash(layer);
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(run);
    if (typeof setTimeout === "function") setTimeout(run, 70);
    if (typeof setTimeout === "function") setTimeout(run, 260);
    const ro = ensureRO();
    if (ro) {
      ro.observe(layer);
      const petEl = layer.querySelector(":scope > .acc-pet");
      if (petEl) ro.observe(petEl);
      const img = layer.querySelector(":scope > .acc-pet > img");
      if (img && !img.__accLeashBound) {
        img.__accLeashBound = true;
        img.addEventListener("load", () => layoutLeash(layer));
      }
    }
  }
  function unwatchLayer(layer) {
    if (!layer || !leashRO) return;
    try { leashRO.unobserve(layer); } catch (e) { /* 무시 */ }
    const petEl = layer.querySelector(":scope > .acc-pet");
    if (petEl) { try { leashRO.unobserve(petEl); } catch (e) { /* 무시 */ } }
  }

  /* ── 레이어 만들기 ──────────────────────────────────────────────────
     SD 그림 상자 모드(container == 스프라이트 상자): options.fit (object-fit contain 상자)
     초상/이미지 모드(options.imageBox): layer 는 그림의 실제 표시 사각형에 px 로 놓인다.
     초상(opts.portrait)에는 펫을 그리지 않는다 — SD 캐릭터 위에만. */
  function layerEl(business, name, options) {
    const opts = options || {};
    if (opts.portrait) return null;  /* 초상화 얼굴 위에는 펫·목줄을 띄우지 않는다 */
    const items = worn(business, name).filter(slot => slot.species);
    if (!items.length) return null;
    const layer = document.createElement("span");
    layer.className = "acc-layer acc-pet-layer"
      + (opts.fit ? " acc-fit" : "")
      + (opts.imageBox ? " acc-image" : "");
    layer.setAttribute("aria-hidden", "true");
    const pet = items[0];
    layer.setAttribute("data-acc-pet", pet.species);
    const parts = buildPet(pet);
    layer.append(parts.svg, parts.wrap);
    if (opts.imageBox) {
      /* 이미지 모드에서 자리·크기는 부르는 쪽이 px 로 준다 */
      layer.style.width = opts.width != null ? opts.width.toFixed(2) + "px" : "";
      layer.style.height = opts.height != null ? opts.height.toFixed(2) + "px" : "";
    }
    watchLayer(layer);
    return layer;
  }

  function removeLayer(container) {
    const old = container.querySelector(":scope > .acc-layer");
    if (old) { unwatchLayer(old); old.remove(); }
  }

  /* ── ① SD 그림 상자 위에 얹기 (매장 안·부지·텃밭·머리 위 카드·상태창 미리보기) ──
     container 는 SD <img> 와 똑같은 상자(position:relative)여야 한다. */
  function attach(container, name, options) {
    if (!container || !name) return null;
    const opts = options || {};
    const fit = Boolean(opts.fit);
    container.setAttribute("data-acc-name", name);
    if (fit) container.setAttribute("data-acc-fit", "1");
    else container.removeAttribute("data-acc-fit");
    removeLayer(container);
    const business = currentBusiness();
    const layer = business ? layerEl(business, name, {fit}) : null;
    if (layer) container.appendChild(layer);
    /* object-fit: contain 상자(텃밭)는 그림의 실제 가로세로 비율을 재서 레이어 폭을 맞춘다. */
    if (fit) setFitAspect(container);
    return layer;
  }

  function setFitAspect(container) {
    const img = container.querySelector("img");
    if (!img || typeof img.addEventListener !== "function") return;
    const setAspect = function () {
      if (img.naturalWidth && img.naturalHeight) {
        container.style.setProperty("--acc-ar", (img.naturalWidth / img.naturalHeight).toFixed(3));
      }
    };
    setAspect();
    img.addEventListener("load", setAspect);
  }

  /* ── ② 그림(<img>) 위에 얹기 — 상태창 SD · 프로필 SD ──────────────────
     그림의 실제 표시 사각형(object-fit·object-position·여백을 계산)에 레이어를
     px 로 놓는다. kind 가 sd 일 때만 펫을 그린다 — 초상(full/face)은 건너뛴다.
     레이어는 그림 바로 뒤 형제로 들어가서 img[hidden] 이면 함께 숨는다. */
  const imageBindings = new Set();

  function kindOfSource(src) {
    const s = String(src || "");
    if (/\/full\//.test(s)) return "full";
    if (/(\/sd\/|\/sd[-/]|\/ambient\/)/.test(s)) return "sd";
    if (/^assets\/[^\/]+\.webp(\?|$)/i.test(s)) return "face";
    return "full";  /* guide·staff·part-time 등 초상 그림 — 기본 비율(full)로 */
  }

  function objectPositionFrac(value) {
    const parts = String(value || "50% 50%").trim().split(/\s+/);
    const parse = (token, fallback) => {
      if (!token) return fallback;
      if (/^-?[\d.]+%$/.test(token)) return parseFloat(token) / 100;
      const kw = {left: 0, top: 0, center: 0.5, right: 1, bottom: 1};
      return kw[token] != null ? kw[token] : fallback;
    };
    const x = parse(parts[0], 0.5);
    const y = parts.length > 1 ? parse(parts[1], 0.5) : 0.5;
    return {x: x, y: y};
  }

  /* 그림의 실제 표시 사각형(브라우저 뷰포트 좌표, px) */
  function drawnRect(img) {
    const nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw || !nh) return null;
    const cs = window.getComputedStyle(img);
    const box = img.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
    const padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
    const borL = parseFloat(cs.borderLeftWidth) || 0, borR = parseFloat(cs.borderRightWidth) || 0;
    const borT = parseFloat(cs.borderTopWidth) || 0, borB = parseFloat(cs.borderBottomWidth) || 0;
    const cw = box.width - padL - padR - borL - borR;
    const ch = box.height - padT - padB - borT - borB;
    if (cw <= 0 || ch <= 0) return null;
    const fit = cs.objectFit || "fill";
    let w, h;
    if (fit === "contain") { const s = Math.min(cw / nw, ch / nh); w = nw * s; h = nh * s; }
    else if (fit === "cover") { const s = Math.max(cw / nw, ch / nh); w = nw * s; h = nh * s; }
    else if (fit === "none") { w = nw; h = nh; }
    else if (fit === "scale-down") { const s = Math.min(1, cw / nw, ch / nh); w = nw * s; h = nh * s; }
    else { w = cw; h = ch; }
    const pos = objectPositionFrac(cs.objectPosition);
    const x = box.left + borL + padL + (cw - w) * pos.x;
    const y = box.top + borT + padT + (ch - h) * pos.y;
    return {left: x, top: y, width: w, height: h};
  }

  function buildImageBinding(record) {
    const img = record.img;
    if (!img || !img.isConnected) return null;
    const old = img.nextElementSibling;
    if (old && old.classList && old.classList.contains("acc-layer")) { unwatchLayer(old); old.remove(); }
    const business = currentBusiness();
    if (!business) return null;
    if (!worn(business, record.name).length) return null;
    if (img.hidden) return null;
    const src = img.getAttribute("src") || "";
    if (!src) return null;
    const kind = record.kind || kindOfSource(src);
    if (kind !== "sd") return null;  /* SD 캐릭터에만 — 초상화 얼굴 위에는 띄우지 않는다 */
    const rect = drawnRect(img);
    if (!rect) return null;
    const W = rect.width, H = rect.height;
    if (Math.min(W, H) < MIN_PORTRAIT_PX) return null;  /* 작은 썸네일 — 표시 생략 */
    const layer = layerEl(business, record.name, {
      imageBox: true, portrait: false, width: W, height: H, anchor: null,
    });
    if (!layer) return null;
    layer.setAttribute("data-acc-for", record.name);
    img.insertAdjacentElement("afterend", layer);
    const op = layer.offsetParent || img.parentElement;
    if (op) {
      const opRect = op.getBoundingClientRect();
      const opLeft = opRect.left + (op.clientLeft || 0);
      const opTop = opRect.top + (op.clientTop || 0);
      layer.style.left = (rect.left - opLeft).toFixed(2) + "px";
      layer.style.top = (rect.top - opTop).toFixed(2) + "px";
    }
    layer.style.width = W.toFixed(2) + "px";
    layer.style.height = H.toFixed(2) + "px";
    watchLayer(layer);
    return layer;
  }

  function attachImage(img, name, options) {
    if (!img || !name) return null;
    const opts = options || {};
    const record = {img: img, name: name, kind: opts.kind || null};
    imageBindings.add(record);
    if (!img.__sgbAccBound) {
      img.__sgbAccBound = true;
      const rebuild = () => {
        for (const entry of imageBindings) {
          if (entry.img === img && entry.img.isConnected) buildImageBinding(entry);
        }
      };
      img.addEventListener("load", rebuild);
      img.addEventListener("error", rebuild);
    }
    buildImageBinding(record);
    return record;
  }

  /* ── 저장값이 바뀌면 화면의 모든 액세서리 레이어를 그 자리에서 다시 그린다 ── */
  function refreshAll() {
    const business = currentBusiness();
    if (!business) return;
    const hosts = document.querySelectorAll("[data-acc-name]");
    for (const host of hosts) {
      const name = host.getAttribute("data-acc-name");
      if (!name) continue;
      const fit = host.getAttribute("data-acc-fit") === "1";
      removeLayer(host);
      const layer = layerEl(business, name, {fit});
      if (layer) host.appendChild(layer);
    }
    for (const record of Array.from(imageBindings)) {
      if (!record.img || !record.img.isConnected) { imageBindings.delete(record); continue; }
      buildImageBinding(record);
    }
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    let raf = 0;
    window.addEventListener("resize", () => {
      if (raf) return;
      const schedule = typeof requestAnimationFrame === "function"
        ? requestAnimationFrame : (fn => setTimeout(fn, 50));
      raf = schedule(() => { raf = 0; refreshAll(); });
    });
  }

  /* ── 지금 게임의 business 를 가져오는 통로 — management.js 가 연결한다. */
  let businessGetter = null;
  function bind(getter) { businessGetter = typeof getter === "function" ? getter : null; }
  function currentBusiness() {
    try { return businessGetter ? businessGetter() : null; } catch (e) { return null; }
  }

  window.SGBAccessories = {
    LOCK: ACCESSORY_LOCK,
    SLOTS: ACCESSORY_SLOTS,
    PETS: PET_SLOTS,
    BUNDLE: ACCESSORY_BUNDLE,
    MIN_PORTRAIT_PX: MIN_PORTRAIT_PX,
    LEASH_HAND: LEASH_HAND,
    normalize: normalize,
    stateOf: stateOf,
    worn: worn,
    owns: owns,
    buy: buy,
    shopSkus: shopSkus,
    isLocked: isLocked,
    isUnlocked: isUnlocked,
    isTestOpen: testAllOpen,
    canBuyFree: shopFreeUnlock,
    toggle: toggle,
    togglePet: togglePet,
    petOf: petOf,
    anchorOf: anchorOf,
    layerEl: layerEl,
    attach: attach,
    attachImage: attachImage,
    layoutLeash: layoutLeash,
    refreshAll: refreshAll,
    bind: bind,
  };
})();
