"use strict";
/* =========================================================================
   점장·직원 SD 액세서리 — 저장 · 유료 잠금 · SD/초상 겹치기 (2026-12-19 현민 님)
   -------------------------------------------------------------------------
   · 현민 님 지시: "일단은 빼놓고 유료로 하자, 그 안경을." —
     기본 상태는 미착용(빈 칸), 액세서리(밀짚모자·둥근 안경·금 목걸이)는 유료 아이템.
   · 액세서리는 SD 캐릭터 그림과 프로필 초상(전신 assets/full, 얼굴 assets/{이름})
     위에 같은 CSS 모양(.acc-hat · .acc-glasses · .acc-necklace)으로 겹쳐 그린다.
     초상은 인물마다 얼굴 위치가 달라 staff-accessory-anchors.js 의 앵커 표를 쓰고,
     표에 없는 인물은 기본 비율(얼굴 중앙)로 그린다.
   · 저장
       business.staffAccessories = { "이름": {hat:"", glasses:"", necklace:""} }
         — 없으면 빈 칸(.normalize), 모르는 이름·아이템은 버린다.
       business.iap.purchases = ["acc_hat_straw", ...]  (상점 유료 콘텐츠와 같은 iap 저장칸)
   · 잠금
       ACCESSORY_LOCK = 1 (실제 잠금).
       테스트 기간에는 index.html 의 TEST_ALL_LOOKS_OPEN 과 management.js 의
       SHOP_TEST_FREE_UNLOCK 두 스위치가 모두 true 일 때만 전부 열린다(testAllOpen).
       둘 중 하나라도 false 면 잠긴다 — 그때는 소유(iap.purchases)해야 착용할 수 있고,
       [구매] 는 SHOP_TEST_FREE_UNLOCK 이 true 인 동안 결제 없이 지급한다
       (다른 유료 상품 shopBuy 와 같은 규칙). false 면 "결제 연동 준비 중" 안내만 한다.
   · 이 파일은 index.html 에서 garden.js · management.js 보다 먼저 읽는다.
   ========================================================================= */
(function () {
  /* ── 잠금 스위치 ──────────────────────────────────────────────────────
     1 = 잠금 — 소유하거나 테스트 기간(testAllOpen)일 때만 열린다. */
  const ACCESSORY_LOCK = 1;

  /* ── 칸 3개 = 유료 액세서리 3종 ────────────────────────────────────
     key   : 저장 키 (business.staffAccessories[이름][key])
     item  : 아이템 id (빈 문자열이면 "아직 없음")
     sku   : 상점 SKU id — business.iap.purchases 에 이 id 가 있으면 소유
     price : 가격(다이아 — 2026-12-19 상점 다이아 전환, 예전 1,200원 → 120다이아) */
  const ACCESSORY_SLOTS = [
    {key: "hat", label: "모자", item: "straw", name: "밀짚모자", shape: "hat",
      sku: "acc_hat_straw", price: 120},
    {key: "glasses", label: "안경", item: "round", name: "둥근 안경", shape: "glasses",
      sku: "acc_glasses_round", price: 120},
    {key: "necklace", label: "목걸이", item: "gold", name: "금 목걸이", shape: "necklace",
      sku: "acc_necklace_gold", price: 120},
  ];
  /* 3종 세트 — 상점 카드 한 장. 사면 세 SKU 가 모두 purchases 에 들어간다. */
  const ACCESSORY_BUNDLE = {
    id: "acc_bundle_all", name: "SD 액세서리 3종 세트", price: 290,
    accIds: ACCESSORY_SLOTS.map(slot => slot.sku),
  };

  /* 그림 위에 겹쳐 그리는 최소 크기(그림의 실제 표시 사각형의 짧은 변, px) — 초상·SD 모두.
     이보다 작은 썸네일(예: 배치 명단의 원형 hired-thumb 34px)은 모양이 뭉개져서 생략한다.
     (명단 얼굴 .st-face 는 데스크톱 119px · 펼친 줄 46px · 모바일 65px — 모두 표시) */
  const MIN_PORTRAIT_PX = 40;

  function slotOf(key) {
    for (const slot of ACCESSORY_SLOTS) if (slot.key === key) return slot;
    return null;
  }
  function slotOfSku(skuId) {
    for (const slot of ACCESSORY_SLOTS) if (slot.sku === skuId) return slot;
    return null;
  }

  /* ── 테스트 스위치 읽기 ─────────────────────────────────────────────
     · SHOP_TEST_FREE_UNLOCK (management.js const) — [구매]를 결제 없이 지급하는
       테스트 모드. false 면 구매 불가(결제 연동 준비 중).
     · TEST_ALL_LOOKS_OPEN (index.html) — 유료 외형 전체 개방 테스트 모드.
       index.html 의 인라인 스크립트가 함수 안이라 window.SGBTestLooksOpen() 으로 읽는다.
     두 스위치가 모두 켜져 있을 때만 '테스트 기간 전부 열림'(testAllOpen).
     어느 하나라도 false 면 실제 잠금에 들어간다. */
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
  /* 그 칸의 액세서리를 샀는가 — 개별 SKU 또는 3종 세트를 샀으면 소유.
     인자로 칸 key("glasses") · SKU id("acc_glasses_round") · 칸 객체 를 모두 받는다. */
  function owns(business, slotOrSku) {
    const ids = purchaseIds(business);
    if (!ids.length) return false;
    const bundleOwned = ids.includes(ACCESSORY_BUNDLE.id);
    if (typeof slotOrSku === "string") {
      if (slotOrSku === ACCESSORY_BUNDLE.id || slotOrSku === "bundle") return bundleOwned;
      const slot = slotOf(slotOrSku) || slotOfSku(slotOrSku);
      if (!slot) return false;
      return bundleOwned || ids.includes(slot.sku);
    }
    if (!slotOrSku) return false;
    return bundleOwned || ids.includes(slotOrSku.sku);
  }

  function emptySet() {
    const set = {};
    for (const slot of ACCESSORY_SLOTS) set[slot.key] = "";
    return set;
  }

  /* 저장본 다듬기 — 예전 저장본에는 staffAccessories 가 없다(빈 객체로 만든다).
     아는 칸·지금 열어 둔 아이템만 남기고, 다 빈 사람은 항목 자체를 지운다.
     잠금 상태에서 소유하지 않은 아이템은 지운다([구매] 없이는 착용 불가).
     두 번 불러도 결과가 같다. */
  function normalize(business) {
    if (!business || typeof business !== "object") return business;
    const saved = business.staffAccessories && typeof business.staffAccessories === "object"
      && !Array.isArray(business.staffAccessories) ? business.staffAccessories : {};
    const clean = {};
    for (const [name, raw] of Object.entries(saved)) {
      if (typeof name !== "string" || !name || !raw || typeof raw !== "object" || Array.isArray(raw)) continue;
      const set = emptySet();
      let any = false;
      for (const slot of ACCESSORY_SLOTS) {
        const value = typeof raw[slot.key] === "string" ? raw[slot.key] : "";
        if (slot.item && value === slot.item && isUnlocked(business, slot.key)) {
          set[slot.key] = value;
          any = true;
        }
      }
      if (any) clean[name] = set;
    }
    business.staffAccessories = clean;
    return business;
  }

  /* 그 사람이 지금 낀 칸 목록 ([{key,label,item,name,shape,sku,price}]). 없으면 [].
     잠금 상태에서 소유하지 않은 값은 보이지 않는다. */
  function worn(business, name) {
    if (!business || !name) return [];
    const map = business.staffAccessories;
    const set = map && typeof map === "object" ? map[name] : null;
    if (!set || typeof set !== "object") return [];
    const list = [];
    for (const slot of ACCESSORY_SLOTS) {
      if (slot.item && set[slot.key] === slot.item && isUnlocked(business, slot.key)) list.push(slot);
    }
    return list;
  }

  /* 그 사람 칸의 값 한 벌 ({hat, glasses, necklace}) — 없으면 빈 칸. */
  function stateOf(business, name) {
    const set = emptySet();
    for (const slot of worn(business, name)) set[slot.key] = slot.item;
    return set;
  }

  /* 잠금 여부 — 테스트 기간(두 스위치 모두 true)에는 열림. */
  function isUnlocked(business, key) {
    if (!ACCESSORY_LOCK || testAllOpen()) return true;
    const slot = slotOf(key);
    return Boolean(slot && owns(business, slot));
  }
  /* 실제 잠금이 걸려 있는가(테스트 기간 아님). */
  function isLocked() { return Boolean(ACCESSORY_LOCK) && !testAllOpen(); }

  /* 착용 ↔ 해제 — 한 칸을 누를 때마다 이 함수가 저장값을 바꾼다.
     잠긴 칸은 reason:"locked" 를 돌려주고 아무것도 바꾸지 않는다. */
  function toggle(business, name, key) {
    if (!business || typeof business !== "object" || !name) return {ok: false, reason: "name"};
    const slot = slotOf(key);
    if (!slot) return {ok: false, reason: "slot"};
    if (!slot.item) return {ok: false, reason: "empty"};
    if (!isUnlocked(business, key)) return {ok: false, reason: "locked", slot};
    normalize(business);
    const map = business.staffAccessories;
    const current = stateOf(business, name);
    const wasWorn = current[key] === slot.item;
    current[key] = wasWorn ? "" : slot.item;
    const any = ACCESSORY_SLOTS.some(entry => current[entry.key]);
    if (any) map[name] = current;
    else delete map[name];
    return {ok: true, worn: !wasWorn, slot: slot, state: current};
  }

  /* [구매] — 다른 유료 상품(shopBuy)과 같은 규칙.
     · SHOP_TEST_FREE_UNLOCK 이 true 인 동안은 결제 없이 바로 지급(테스트).
     · false 면 결제 연동 전이므로 reason:"payment".
     지급하면 business.iap.purchases 에 SKU 가 남는다(세이브 유지). */
  function buy(business, keyOrSkuId) {
    if (!business || typeof business !== "object") return {ok: false, reason: "business"};
    const slot = slotOf(keyOrSkuId) || slotOfSku(keyOrSkuId);
    const isBundle = keyOrSkuId === ACCESSORY_BUNDLE.id || keyOrSkuId === "bundle";
    if (!slot && !isBundle) return {ok: false, reason: "slot"};
    if (!shopFreeUnlock()) return {ok: false, reason: "payment"};
    if (slot && owns(business, slot)) return {ok: false, reason: "owned", slot};
    if (isBundle && owns(business, ACCESSORY_BUNDLE.id)) return {ok: false, reason: "owned"};
    const iap = ensureIap(business);
    const now = Date.now();
    const add = id => {
      if (!iap.purchases.includes(id)) iap.purchases.push(id);
      iap.boughtAt[id] = now;
    };
    if (slot) {
      add(slot.sku);
      return {ok: true, slot: slot, sku: slot.sku, price: slot.price};
    }
    add(ACCESSORY_BUNDLE.id);
    for (const entry of ACCESSORY_SLOTS) add(entry.sku);
    return {ok: true, bundle: true, sku: ACCESSORY_BUNDLE.id, price: ACCESSORY_BUNDLE.price};
  }

  /* 상점 카드(SHOP_SKUS)에 이어 붙일 액세서리 SKU 목록.
     management.js 의 SHOP_SKUS 가 이 함수를 펼쳐 넣는다(같은 iap 저장칸·같은 상점 UI). */
  function shopSkus() {
    const list = ACCESSORY_SLOTS.map(slot => ({
      id: slot.sku, kind: "acc", cat: "SD 액세서리", name: slot.name, price: slot.price,
      accKey: slot.key, accShape: slot.shape, accBundle: false,
      desc: "점장·직원 SD 캐릭터와 프로필 초상에 함께 보이는 " + slot.name
        + ". 직원 상세 창의 액세서리 칸에서 착용합니다.",
    }));
    const sum = ACCESSORY_SLOTS.reduce((total, slot) => total + slot.price, 0);
    list.push({
      id: ACCESSORY_BUNDLE.id, kind: "acc", cat: "SD 액세서리", name: ACCESSORY_BUNDLE.name,
      price: ACCESSORY_BUNDLE.price, accBundle: true, accIds: ACCESSORY_BUNDLE.accIds.slice(),
      desc: "밀짚모자 · 둥근 안경 · 금 목걸이 세 가지를 한 번에 엽니다. (개별 합계 "
        + sum.toLocaleString("ko-KR") + "다이아)",
    });
    return list;
  }

  /* ── 프로필 초상 앵커 ───────────────────────────────────────────── */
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
  /* 초상 레이어의 액세서리 자리를 픽셀로 잡는다 — layer 상자 = 그림의 표시 사각형. */
  function geometryFor(layer, anchor, W, H) {
    const fx = (anchor.cx / 100) * W;
    const fy = (anchor.cy / 100) * H;
    const f = (anchor.fw / 100) * W;
    const hy = (anchor.hatY / 100) * H;
    const put = (shape, left, top, width, height) => {
      const el = layer.querySelector(".acc-" + shape);
      if (!el) return;
      el.style.left = left.toFixed(2) + "px";
      el.style.top = top.toFixed(2) + "px";
      el.style.width = width.toFixed(2) + "px";
      el.style.height = height.toFixed(2) + "px";
    };
    /* 안경 — 얼굴 너비의 0.80, 세로 0.32 (SD 의 glasses 56%×12% 비율을 얼굴 너비 기준으로 옮김) */
    const gw = f * 0.80;
    const gh = Math.max(6, gw * 0.40);
    put("glasses", fx - gw / 2, fy - gh / 2, gw, gh);
    /* 모자 — 머리 꼭대기(hatY)에서 눈높이 위까지, 너비 0.90 f */
    const hw = f * 0.90;
    const hAvail = Math.max(f * 0.30, fy - hy);
    const hh = Math.max(f * 0.30, Math.min(hAvail * 0.58, f * 0.75));
    put("hat", fx - hw / 2, hy, hw, hh);
    /* 목걸이 — 턱 아래(눈높이 + 0.42 f), 너비 0.50 f */
    const nw = f * 0.50;
    const nh = Math.max(5, nw * 0.56);
    put("necklace", fx - nw / 2, fy + f * 0.42, nw, nh);
  }

  /* ── 레이어 만들기 ──────────────────────────────────────────────────
     SD 그림 상자 모드(container == 스프라이트 상자): options.fit (object-fit contain 상자)
     초상/이미지 모드(options.imageBox): layer 는 그림의 실제 표시 사각형에 px 로 놓인다. */
  function layerEl(business, name, options) {
    const items = worn(business, name);
    if (!items.length) return null;
    const opts = options || {};
    const layer = document.createElement("span");
    layer.className = "acc-layer"
      + (opts.fit ? " acc-fit" : "")
      + (opts.imageBox ? " acc-image" : "")
      + (opts.portrait ? " acc-portrait" : "");
    layer.setAttribute("aria-hidden", "true");
    for (const slot of items) {
      const shape = document.createElement("i");
      shape.className = "acc acc-" + slot.shape;
      layer.appendChild(shape);
    }
    if (opts.portrait && opts.width && opts.height && opts.anchor) {
      geometryFor(layer, opts.anchor, opts.width, opts.height);
    }
    return layer;
  }

  function removeLayer(container) {
    const old = container.querySelector(":scope > .acc-layer");
    if (old) old.remove();
  }

  /* ── ① SD 그림 상자 위에 얹기 (기존: 매장 안·부지·텃밭·머리 위 카드·상태창 미리보기) ──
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

  /* ── ② 그림(<img>) 위에 얹기 — 프로필 초상 · 명단 얼굴 · 상태창 SD ──────
     그림의 실제 표시 사각형(object-fit·object-position·여백을 계산)에 레이어를
     px 로 놓는다. 그림 종류에 따라
       sd  → SD 스프라이트 비율(기존 .acc-* 백분율 규칙)
       full/face → staff-accessory-anchors.js 앵커 좌표(인물별 얼굴 위치)
     를 쓴다. 레이어는 그림 바로 뒤 형제로 들어가서 img[hidden] 이면 함께 숨는다. */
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
    if (old && old.classList && old.classList.contains("acc-layer")) old.remove();
    const business = currentBusiness();
    if (!business) return null;
    if (!worn(business, record.name).length) return null;
    if (img.hidden) return null;
    const src = img.getAttribute("src") || "";
    if (!src) return null;
    const rect = drawnRect(img);
    if (!rect) return null;
    const W = rect.width, H = rect.height;
    const kind = record.kind || kindOfSource(src);
    if (Math.min(W, H) < MIN_PORTRAIT_PX) return null;  /* 작은 썸네일(34px hired-thumb 등) — 표시 생략 */
    const layer = layerEl(business, record.name, {
      imageBox: true,
      portrait: kind !== "sd",
      width: W, height: H,
      anchor: kind !== "sd" ? anchorOf(record.name, kind) : null,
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
    BUNDLE: ACCESSORY_BUNDLE,
    MIN_PORTRAIT_PX: MIN_PORTRAIT_PX,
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
    anchorOf: anchorOf,
    layerEl: layerEl,
    attach: attach,
    attachImage: attachImage,
    refreshAll: refreshAll,
    bind: bind,
  };
})();
