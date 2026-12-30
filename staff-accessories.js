"use strict";
/* =========================================================================
   점장·직원 SD 액세서리 — 펫 6종 + 사원증 2종 + 커피·텀블러 6종 (2026-12-27 현민 님)
   -------------------------------------------------------------------------
   · 현민 님 지시: "악세사리는 팻 두종류 고양이 강아지 만들어 주소 캐릭터상 착용시
     왼손에 목줄 잡고 다닐수 있게 팻이랑 만들어줘 기존꺼는 잠가놔줘 착용시 너무 안어울려"
     "고양이 강아지 sd는 돌아다니다 보면 조금씩 움직이게 너무 가만히 있지 말고"
     → 2026-12-27 추가: "강아지 고양이 종류도 2종류씩 해줘 귀엽고 이쁜걸로" "캐피바라랑 라마도 추가 시켜줘"
     → 2026-12-27 지시: "근데 목줄 그냥 없애는게 좋을거 같아" — SVG 목줄(붉은 끈·금색 고리 점·
       곡선 계산)을 6종 모두 완전히 뺐다. 펫 그림만 캐릭터 옆에 서서 종별 애니메이션으로 움직인다.
   · 기존 3종(밀짚모자·둥근 안경·금 목걸이)은 개편으로 **강제 잠금(개편 준비 중)** —
     테스트 기간에도 착용할 수 없고, 예전 저장본에 남아 있는 값도 normalize·worn 에서
     버려서 화면에 절대 겹쳐 보이지 않는다(retired).
   · 새 액세서리는 펫 6종 — 고양이 2(치즈 cat · 랙돌 cat2) · 강아지 2(시바 dog · 포메 dog2)
     · 카피바라 capybara · 라마 llama — 한 사람에 한 마리만(pet 슬롯).
   · 2026-12-27 추가: 사원증 2종(badge 슬롯 — 한 사람에 한 개)
       "둘 다 올려도 될 것 같아. 사원증 2종류로." "아이템은 알바 전용으로 하지만 전 캐릭터 다 달게 해 줘."
       · 점장 사원증 manager_id · 일반 사원증 staff_id — '알바 전용' 콘셉트 표기지만
         알바·직원·부점장·점장 등 **전 캐릭터가 제한 없이** 착용한다.
       · SD 캐릭터 가슴 앞(목에서 내려온 사원증)에 펫과 함께 달 수 있다(서로 겹치지 않음).
     · 2026-12-27 추가: 커피·텀블러 6종(drink 슬롯 — 한 사람에 한 잔 · 펫·사원증과 3종 동시 착용)
       "컵모양 여러개로 커피점 특색 낼수 있는걸로 3개정도 뽑아서 올려줘"
       "텀블러 종류로 2개만 해 주세요." "커피모양 좀더 현실적이게 바꿔주고 손위치로 딱 맞춰서 손 안보이게 해줘"
       · hot_cup(따뜻한 아메리카노) · iced_americano(아이스 아메리카노) · matcha_latte(아이스 말차 라떼)
         · ceramic_mug(라떼아트 머그컵) · tumbler_steel(스텐 보온 텀블러) · tumbler_glass(유리 라떼 텀블러)
       · SD 손 좌표(HAND_ANCHORS = hand-anchors.json 의 frontAnchor)에 컵 중심을 맞춰 SD 위
         (z-index 3)로 덮어 손이 보이지 않는다. 손이 안 보이는 7명(곽사·능통·엄안·원술·조홍·주유·화웅)은
         앵커가 없어 착용 불가(no_hand) — 허공에 뜨지 않는다.
       · 뚜껑 없는 머그컵(ceramic_mug)만 위로 옅은 김(.acc-steam)이 피어오른다.
       business.staffAccessories = { "이름": {pet: "" | "cat" | ... | "llama", badge: "" | "manager_id" | "staff_id",
                                           drink: "" | "hot_cup" | "iced_americano" | "matcha_latte" | "ceramic_mug" | "tumbler_steel" | "tumbler_glass"} }
       business.iap.purchases = ["acc_pet_cat" | ... | "acc_badge_manager_id" | "acc_badge_staff_id" | "acc_drink_hot_cup" | ..., ...]  (상점 유료 콘텐츠와 같은 iap 저장칸)
   · SD 캐릭터 위에만 그린다(초상화 얼굴 위에는 띄우지 않는다).
       · 펫 그림: assets/pets/{species}.webp — 캐릭터 발밑 오른편(오른쪽 옆)에 서서 움직인다
       · 사원증 그림: assets/accessories/idcard-*.webp — 가슴 앞(목에서 내려온 사원증)
       · 위치·크기는 모두 CSS 비율(.acc-pet · .acc-badge)로 잡는다 — 레이어 px 계산 없음.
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
     image  : 투명 배경으로 잘라 둔 3D 카툰 펫 그림(assets/pets, 높이 224px RGBA webp).
     (2026-12-27 — 목줄을 없애면서 목걸이 고리 좌표 ring 은 뺐다.) */
  const PET_SLOTS = [
    {key: "pet", item: "cat", species: "cat", label: "치즈 고양이", name: "치즈 고양이", shape: "pet",
      image: "assets/pets/cat.webp", aspect: 199 / 224,
      sku: "acc_pet_cat", price: 120},
    {key: "pet", item: "cat2", species: "cat2", label: "랙돌 고양이", name: "랙돌 고양이", shape: "pet",
      image: "assets/pets/cat2.webp", aspect: 192 / 224,
      sku: "acc_pet_cat2", price: 120},
    {key: "pet", item: "dog", species: "dog", label: "시바견", name: "시바견", shape: "pet",
      image: "assets/pets/dog.webp", aspect: 192 / 224,
      sku: "acc_pet_dog", price: 120},
    {key: "pet", item: "dog2", species: "dog2", label: "포메라니안", name: "포메라니안", shape: "pet",
      image: "assets/pets/dog2.webp", aspect: 209 / 224,
      sku: "acc_pet_dog2", price: 120,
      /* 2026-12-31 현민 님 — 3장 완료 보상 전용 펫. 판매하지 않고 3장 완료 보상(포메라니안)으로만 해금된다. */
      rewardOnly: true, rewardLabel: "3장 완료 보상"},
    {key: "pet", item: "capybara", species: "capybara", label: "카피바라", name: "카피바라", shape: "pet",
      image: "assets/pets/capybara.webp", aspect: 178 / 224,
      sku: "acc_pet_capybara", price: 120},
    {key: "pet", item: "llama", species: "llama", label: "라마", name: "라마", shape: "pet",
      image: "assets/pets/llama.webp", aspect: 148 / 224,
      sku: "acc_pet_llama", price: 120},
  ];

  /* ── 사원증 악세사리 2종 (알바 전용 콘셉트 · 전 캐릭터 착용) ───────────
     key   : 저장 키 — 모두 "badge" 한 칸(한 사람에 한 개).
     item  : 저장값 "" | "manager_id" | "staff_id"
     image : 흰 배경을 투명하게 잘라 둔 사원증 그림(assets/accessories, 높이 184px RGBA webp).
     concept: '알바 전용' 콘셉트 표기 — 알바·직원·부점장·점장 누구나 제한 없이 착용한다. */
  const BADGE_SLOTS = [
    {key: "badge", item: "manager_id", badge: "manager_id", label: "점장 사원증", name: "점장 사원증", shape: "badge",
      concept: "알바 전용", image: "assets/accessories/idcard-manager-blue.webp", aspect: 117 / 184,
      sku: "acc_badge_manager_id", price: 120},
    {key: "badge", item: "staff_id", badge: "staff_id", label: "일반 사원증", name: "일반 사원증", shape: "badge",
      concept: "알바 전용", image: "assets/accessories/idcard-staff.webp", aspect: 119 / 184,
      sku: "acc_badge_staff_id", price: 120},
  ];

  /* ── 커피·텀블러 악세사리 6종 (drink 슬롯 — 한 사람에 한 잔) — 2026-12-27 현민 님 ──────
     key       : 저장 키 — 모두 "drink" 한 칸(같은 컵 다시 누르면 해제, 다른 컵 누르면 교체).
     image     : 바깥 흰 배경 + 안쪽 구멍(머그 손잡이·스텐 뚜껑 고리)까지 뚫은 투명 webp
                 (assets/accessories, 높이 200px RGBA).
     aspect    : 가로/세로 (webp 실측).
     heightPct : SD 그림 상자 높이에 대한 컵 높이 % (14~17%).
     steam     : 뚜껑 없는 머그컵만 true — 컵 위로 옅은 김(.acc-steam)이 피어오른다. */
  const DRINK_SLOTS = [
    {key: "drink", item: "hot_cup", drink: "hot_cup", label: "따뜻한 아메리카노", name: "따뜻한 아메리카노", shape: "drink",
      image: "assets/accessories/cup-hot-cup.webp", aspect: 135 / 200, heightPct: 15.5, steam: false,
      sku: "acc_drink_hot_cup", price: 80,
      desc: "뚜껑 덮인 따뜻한 아메리카노 종이컵(크라프트 슬리브). 손에 쥐고 SD 옆을 함께 다닙니다."},
    {key: "drink", item: "iced_americano", drink: "iced_americano", label: "아이스 아메리카노", name: "아이스 아메리카노", shape: "drink",
      image: "assets/accessories/cup-iced-americano.webp", aspect: 90 / 200, heightPct: 16, steam: false,
      sku: "acc_drink_iced_americano", price: 80,
      desc: "얼음과 빨대가 꽂힌 검은 뚜껑의 아이스 아메리카노 컵. 손 중심에 딱 맞춰 들려 있습니다."},
    {key: "drink", item: "matcha_latte", drink: "matcha_latte", label: "아이스 말차 라떼", name: "아이스 말차 라떼", shape: "drink",
      image: "assets/accessories/cup-matcha-latte.webp", aspect: 121 / 200, heightPct: 16, steam: false,
      sku: "acc_drink_matcha_latte", price: 100,
      desc: "투명 돔 뚜껑과 초록 말차가 선명한 아이스 말차 라떼. 카페 특색을 내는 한 잔입니다."},
    {key: "drink", item: "ceramic_mug", drink: "ceramic_mug", label: "라떼아트 머그컵", name: "라떼아트 머그컵", shape: "drink",
      image: "assets/accessories/cup-ceramic-mug.webp", aspect: 233 / 200, heightPct: 14.5, steam: true,
      sku: "acc_drink_ceramic_mug", price: 100,
      desc: "하트 라떼아트가 담긴 도자기 머그컵. 뚜껑이 없어 위로 김이 모락모락 피어오릅니다."},
    {key: "drink", item: "tumbler_steel", drink: "tumbler_steel", label: "스텐 보온 텀블러", name: "스텐 보온 텀블러", shape: "drink",
      image: "assets/accessories/cup-tumbler-steel.webp", aspect: 70 / 200, heightPct: 16.5, steam: false,
      sku: "acc_drink_tumbler_steel", price: 120,
      desc: "대나무 뚜껑과 고리 손잡이가 달린 스텐 보온 텀블러. 길쭉한 실루엣이 달라 멀리서도 구분됩니다."},
    {key: "drink", item: "tumbler_glass", drink: "tumbler_glass", label: "유리 라떼 텀블러", name: "유리 라떼 텀블러", shape: "drink",
      image: "assets/accessories/cup-tumbler-glass.webp", aspect: 92 / 200, heightPct: 15.5, steam: false,
      sku: "acc_drink_tumbler_glass", price: 120,
      desc: "코르크 받침이 달린 이중 유리 텀블러에 든 라떼. 빨대가 꽂힌 투명한 한 잔입니다."},
  ];

  /* ── SD 손 좌표 — hand-anchors.json (2026-12-27) characters[이름].frontAnchor 의 xPct·yPct 만 ──
     SD 그림 상자 기준 백분율(0~100, 좌상단 원점). 손이 보이는 115명만 있고,
     손이 안 보이는 7명(곽사·능통·엄안·원술·조홍·주유·화웅)은 없다 → 컵 착용 불가(no_hand). */
  const HAND_ANCHORS = {
    "가후":[16.5,79.0], "간옹":[35.4,70.5], "감녕":[24.7,70.6], "감택":[59.8,68.2], "강유":[75.1,75.6], "견희":[16.0,74.0],
    "고순":[22.7,77.1], "고옹":[27.7,74.9], "공손찬":[34.8,66.2], "공융":[36.0,67.3], "곽가":[27.2,63.1], "곽회":[27.3,74.5],
    "관우":[7.6,68.3], "관평":[21.5,74.6], "관흥":[70.4,76.8], "기령":[79.1,72.7], "남화노선":[87.4,72.9],
    "남화노선_흑화":[85.2,72.5], "노숙":[88.3,69.9], "노식":[77.5,79.3], "뇌동":[23.0,69.8], "대교":[25.0,72.3],
    "동윤":[70.5,85.0], "동탁":[89.0,71.4], "등애":[34.2,71.6], "마대":[17.6,70.1], "마등":[89.1,76.4], "마량":[32.4,70.6],
    "마속":[79.7,67.6], "마초":[11.0,74.5], "만총":[34.4,76.2], "맹획":[18.1,74.7], "문빙":[72.2,73.1], "문추":[81.3,73.9],
    "미축":[80.6,78.7], "반장":[75.5,70.0], "방덕":[12.0,78.5], "방통":[89.3,78.7], "법정":[25.3,79.7], "비의":[58.5,74.9],
    "사마의":[31.5,63.0], "서성":[16.0,67.4], "서하":[19.0,53.0], "서황":[15.9,71.2], "소교":[38.7,69.6], "손건":[71.8,79.3],
    "손견":[15.8,78.9], "손권":[32.5,71.5], "손책":[20.7,76.3], "손환":[48.6,69.4], "순욱":[76.5,69.1], "순유":[78.2,62.8],
    "악진":[15.5,67.5], "안량":[30.9,79.3], "여몽":[78.4,77.6], "여포":[10.0,73.5], "왕윤":[28.4,67.4], "왕평":[18.6,73.9],
    "요화":[70.2,74.6], "우금":[20.2,73.6], "원소":[62.0,46.0], "위연":[80.6,75.2], "유비":[26.0,75.5], "유장":[37.0,68.0],
    "유표":[21.1,78.1], "육손":[56.0,49.0], "육항":[27.1,68.0], "이각":[30.0,52.0], "이엄":[16.2,71.8], "이전":[37.1,76.4],
    "장각":[72.9,68.4], "장굉":[22.8,79.5], "장량":[30.8,67.5], "장로":[15.2,73.9], "장료":[76.5,78.5], "장보":[13.4,75.3],
    "장비":[8.1,68.7], "장소":[82.5,78.3], "장수":[74.0,77.2], "장완":[88.0,79.0], "장익":[24.0,74.0], "장포":[11.1,71.4],
    "장합":[72.6,74.2], "장흠":[75.4,68.3], "전위":[9.0,78.7], "정보":[77.6,77.8], "정봉":[32.2,69.4], "정욱":[22.4,77.7],
    "제갈근":[26.2,78.6], "제갈량":[73.3,80.3], "조비":[25.4,77.9], "조운":[74.4,72.9], "조인":[91.5,72.0], "조조":[26.1,70.2],
    "종회":[76.2,77.2], "주창":[15.5,77.6], "주태":[18.8,75.9], "진군":[25.3,80.1], "진궁":[29.9,74.0], "채모":[26.6,66.4],
    "초선":[59.0,52.5], "축융부인":[74.5,73.8], "태사자":[87.4,69.0], "하후돈":[15.9,74.0], "하후연":[20.7,73.0],
    "한당":[73.1,66.6], "한복":[77.8,75.3], "한수":[15.5,77.4], "허저":[10.0,75.0], "화타":[87.8,75.3], "황개":[90.0,72.3],
    "황권":[38.3,71.1], "황보숭":[34.7,80.2], "황월영":[36.0,68.0], "황충":[16.9,77.2]
  };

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
  /* "manager_id" | "staff_id" | "badge:manager_id" → 사원증 슬롯. 없으면 null */
  function badgeOf(itemOrKey) {
    const raw = String(itemOrKey == null ? "" : itemOrKey).trim().toLowerCase();
    const item = raw.replace(/^badge\s*[:._-]\s*/, "");
    for (const badge of BADGE_SLOTS) if (badge.item === item) return badge;
    return null;
  }
  /* "hot_cup" | "drink:hot_cup" → 커피·텀블러 슬롯. 없으면 null */
  function drinkOf(itemOrKey) {
    const raw = String(itemOrKey == null ? "" : itemOrKey).trim().toLowerCase();
    const item = raw.replace(/^drink\s*[:._-]\s*/, "");
    for (const drink of DRINK_SLOTS) if (drink.item === item) return drink;
    return null;
  }
  /* 이 캐릭터가 컵을 들 수 있는가 — 손 위치(앵커)가 있는 캐릭터만(손이 안 보이는 7명 제외). */
  function canDrink(name) {
    return Boolean(name) && Object.prototype.hasOwnProperty.call(HAND_ANCHORS, name);
  }
  function drinkAnchor(name) {
    const a = HAND_ANCHORS[name];
    return a ? {x: a[0], y: a[1]} : null;
  }
  function slotOfSku(skuId) {
    for (const slot of ACCESSORY_SLOTS) if (slot.sku === skuId) return slot;
    for (const pet of PET_SLOTS) if (pet.sku === skuId) return pet;
    for (const badge of BADGE_SLOTS) if (badge.sku === skuId) return badge;
    for (const drink of DRINK_SLOTS) if (drink.sku === skuId) return drink;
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
      if (slotOrSku === "badge") return BADGE_SLOTS.some(badge => ids.includes(badge.sku));
      if (slotOrSku === "drink") return DRINK_SLOTS.some(drink => ids.includes(drink.sku));
      const badge = badgeOf(slotOrSku);
      if (badge) return ids.includes(badge.sku);
      const pet = petOf(slotOrSku);
      if (pet) return ids.includes(pet.sku);
      const drink = drinkOf(slotOrSku);
      if (drink) return ids.includes(drink.sku);
      const slot = slotOf(slotOrSku) || slotOfSku(slotOrSku);
      if (!slot) return false;
      if (slot.species || slot.badge || slot.drink) return ids.includes(slot.sku);
      return bundleOwned || ids.includes(slot.sku);
    }
    if (!slotOrSku) return false;
    if (slotOrSku.species || slotOrSku.badge || slotOrSku.drink) return ids.includes(slotOrSku.sku);
    return bundleOwned || ids.includes(slotOrSku.sku);
  }

  function emptySet() {
    return {hat: "", glasses: "", necklace: "", pet: "", badge: "", drink: ""};
  }

  /* 저장본 다듬기 — 예전 저장본에는 staffAccessories 가 없다(빈 객체로 만든다).
     · 기존 3종(모자·안경·목걸이) 값은 개편으로 잠겼으니 **무조건 버린다**.
     · 펫은 "cat" | ... | "llama" · 사원증은 "manager_id" | "staff_id" 중
       지금 쓸 수 있는(테스트 기간이거나 소유한) 것만 남긴다.
     · 다 빈 사람은 항목 자체를 지운다. 두 번 불러도 결과가 같다. */
  function normalize(business) {
    if (!business || typeof business !== "object") return business;
    const saved = business.staffAccessories && typeof business.staffAccessories === "object"
      && !Array.isArray(business.staffAccessories) ? business.staffAccessories : {};
    /* 2026-12-31 — 보상 전용 펫(포메라니안)을 이미 끼고 있던 예전 저장본은 소유로 옮긴다
       (잠금에 걸려 normalize 가 지우거나 착용이 사라지지 않게). */
    for (const [name, raw] of Object.entries(saved)) {
      if (raw && typeof raw === "object" && typeof raw.pet === "string" && raw.pet) adoptWornRewardPet(business, raw.pet);
    }
    const clean = {};
    for (const [name, raw] of Object.entries(saved)) {
      if (typeof name !== "string" || !name || !raw || typeof raw !== "object" || Array.isArray(raw)) continue;
      const entry = {};
      const pet = typeof raw.pet === "string" ? petOf(raw.pet) : null;
      if (pet && isUnlocked(business, pet.species)) entry.pet = pet.species;
      const badge = typeof raw.badge === "string" ? badgeOf(raw.badge) : null;
      if (badge && isUnlocked(business, badge.item)) entry.badge = badge.item;
      /* 커피·텀블러 — 손 위치가 있는 캐릭터만 저장값을 남긴다(손이 안 보이는 7명은 버린다). */
      const drink = typeof raw.drink === "string" ? drinkOf(raw.drink) : null;
      if (drink && canDrink(name) && isUnlocked(business, drink.item)) entry.drink = drink.item;
      if (entry.pet || entry.badge || entry.drink) clean[name] = entry;
    }
    business.staffAccessories = clean;
    return business;
  }

  /* 그 사람이 지금 낀 칸 목록 ([{...펫 슬롯}, {...사원증 슬롯}]). 없으면 []. 기존 3종은 절대 나오지 않는다. */
  function worn(business, name) {
    if (!business || !name) return [];
    const map = business.staffAccessories;
    const set = map && typeof map === "object" ? map[name] : null;
    if (!set || typeof set !== "object") return [];
    const list = [];
    const pet = typeof set.pet === "string" ? petOf(set.pet) : null;
    if (pet && isUnlocked(business, pet.species)) list.push(pet);
    const badge = typeof set.badge === "string" ? badgeOf(set.badge) : null;
    if (badge && isUnlocked(business, badge.item)) list.push(badge);
    const drink = typeof set.drink === "string" ? drinkOf(set.drink) : null;
    if (drink && canDrink(name) && isUnlocked(business, drink.item)) list.push(drink);
    return list;
  }

  /* 그 사람 칸의 값 한 벌 ({hat, glasses, necklace, pet, badge}) — 없으면 빈 칸.
     기존 3종 칸은 예전 코드 호환용으로 늘 빈 문자열이다. */
  function stateOf(business, name) {
    const set = emptySet();
    for (const slot of worn(business, name)) {
      if (slot.species) set.pet = slot.species;
      else if (slot.badge) set.badge = slot.item;
      else if (slot.drink) set.drink = slot.item;
      else set[slot.key] = slot.item;
    }
    return set;
  }

  /* 잠금 여부 — 기존 3종은 늘 잠김. 펫·사원증·컵은 테스트 기간(두 스위치 모두 true)이거나 소유하면 열림. */
  function isUnlocked(business, keyOrSpecies) {
    const pet = petOf(keyOrSpecies);
    if (pet) {
      /* 2026-12-31 — 3장 완료 보상 펫(포메라니안)은 보상으로 소유해야 열린다(테스트 기간 전체 개방과 무관). */
      if (pet.rewardOnly) return owns(business, pet);
      return testAllOpen() || owns(business, pet);
    }
    if (keyOrSpecies === "pet") return testAllOpen() || owns(business, "pet");
    const badge = badgeOf(keyOrSpecies);
    if (badge) return testAllOpen() || owns(business, badge);
    if (keyOrSpecies === "badge") return testAllOpen() || owns(business, "badge");
    const drink = drinkOf(keyOrSpecies);
    if (drink) return testAllOpen() || owns(business, drink);
    if (keyOrSpecies === "drink") return testAllOpen() || owns(business, "drink");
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
    const current = stateOf(business, name);
    const next = (current.pet || "") === pet.species ? "" : pet.species;
    const entry = {};
    if (next) entry.pet = next;
    if (current.badge) entry.badge = current.badge;  /* 사원증은 그대로 유지 — 펫과 동시 착용 */
    if (current.drink) entry.drink = current.drink;  /* 커피·텀블러도 그대로 — 3종 동시 착용 */
    if (entry.pet || entry.badge || entry.drink) map[name] = entry;
    else delete map[name];
    return {ok: true, worn: next === pet.species, slot: pet, species: next, state: stateOf(business, name)};
  }

  /* 사원증 한 종 착용 ↔ 해제 — 같은 사원증을 다시 누르면 해제, 다른 사원증을 누르면 교체.
     펫(pet) 칸은 그대로 둔다 — 펫과 동시 착용. 잠긴 사원증은 reason:"locked" 로 아무것도 바꾸지 않는다. */
  function toggleBadge(business, name, item) {
    if (!business || typeof business !== "object" || !name) return {ok: false, reason: "name"};
    const badge = badgeOf(item);
    if (!badge) return {ok: false, reason: "slot"};
    if (!isUnlocked(business, badge.item)) return {ok: false, reason: "locked", slot: badge};
    normalize(business);
    const map = business.staffAccessories;
    const current = stateOf(business, name);
    const next = (current.badge || "") === badge.item ? "" : badge.item;
    const entry = {};
    if (current.pet) entry.pet = current.pet;        /* 펫은 그대로 유지 — 펫과 동시 착용 */
    if (next) entry.badge = next;
    if (current.drink) entry.drink = current.drink;  /* 커피·텀블러도 그대로 — 사원증과 동시 착용 */
    if (entry.pet || entry.badge || entry.drink) map[name] = entry;
    else delete map[name];
    return {ok: true, worn: next === badge.item, slot: badge, badge: next, state: stateOf(business, name)};
  }

  /* 커피·텀블러 한 잔 착용 ↔ 해제 — 같은 컵을 다시 누르면 해제, 다른 컵을 누르면 교체.
     펫(pet)·사원증(badge) 칸은 그대로 둔다 — 3종 동시 착용.
     · 손이 안 보이는 7명(앵커 없음) → reason:"no_hand" · 아무것도 바꾸지 않는다.
     · 잠긴 컵 → reason:"locked" · 아무것도 바꾸지 않는다. */
  function toggleDrink(business, name, item) {
    if (!business || typeof business !== "object" || !name) return {ok: false, reason: "name"};
    const drink = drinkOf(item);
    if (!drink) return {ok: false, reason: "slot"};
    if (!canDrink(name)) return {ok: false, reason: "no_hand", slot: drink};
    if (!isUnlocked(business, drink.item)) return {ok: false, reason: "locked", slot: drink};
    normalize(business);
    const map = business.staffAccessories;
    const current = stateOf(business, name);
    const next = (current.drink || "") === drink.item ? "" : drink.item;
    const entry = {};
    if (current.pet) entry.pet = current.pet;
    if (current.badge) entry.badge = current.badge;
    if (next) entry.drink = next;
    if (entry.pet || entry.badge || entry.drink) map[name] = entry;
    else delete map[name];
    return {ok: true, worn: next === drink.item, slot: drink, drink: next, state: stateOf(business, name)};
  }

  /* 착용 ↔ 해제 — 기존 API.
     · 펫 species("cat"·"cat2"·"dog"·"dog2"·"capybara"·"llama") · "pet:<species>" → 펫 착용·해제(togglePet).
     · 사원증 item("manager_id"·"staff_id") · "badge:<item>" → 사원증 착용·해제(toggleBadge).
     · 커피·컵 item("hot_cup"·...·"tumbler_glass") · "drink:<item>" → 커피·텀블러 착용·해제(toggleDrink).
     · "hat" | "glasses" | "necklace" → 기존 3종(개편 준비 중) — reason:"retired", 변경 없음.
     · "pet" → 지금 낀 펫을 벗기거나, 비어 있으면 첫 번째 펫을 함께 다니게 한다.
     · "badge" → 지금 낀 사원증을 벗기거나, 비어 있으면 첫 번째 사원증을 단다.
     · "drink" → 지금 든 컵을 내려놓거나, 비어 있으면 첫 번째 컵을 든다. */
  function toggle(business, name, key) {
    if (!business || typeof business !== "object" || !name) return {ok: false, reason: "name"};
    const pet = petOf(key);
    if (pet) return togglePet(business, name, pet.species);
    if (key === "pet") {
      const current = stateOf(business, name).pet || "";
      return togglePet(business, name, current || PET_SLOTS[0].species);
    }
    const badge = badgeOf(key);
    if (badge) return toggleBadge(business, name, badge.item);
    if (key === "badge") {
      const current = stateOf(business, name).badge || "";
      return toggleBadge(business, name, current || BADGE_SLOTS[0].item);
    }
    const drink = drinkOf(key);
    if (drink) return toggleDrink(business, name, drink.item);
    if (key === "drink") {
      const current = stateOf(business, name).drink || "";
      return toggleDrink(business, name, current || DRINK_SLOTS[0].item);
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
    const directBadge = badgeOf(keyOrSkuId);
    const directDrink = drinkOf(keyOrSkuId);
    const bySku = slotOfSku(keyOrSkuId);
    const pet = directPet || (bySku && bySku.species ? bySku : null);
    const badge = directBadge || (bySku && bySku.badge ? bySku : null);
    const drink = directDrink || (bySku && bySku.drink ? bySku : null);
    const target = pet || badge || drink;
    if (!target) {
      if (slotOf(keyOrSkuId)) return {ok: false, reason: "retired"};
      return {ok: false, reason: "slot"};
    }
    /* 2026-12-31 — 3장 완료 보상 펫(포메라니안)은 판매하지 않는다. */
    if (target.rewardOnly) return {ok: false, reason: "reward", slot: target};
    if (!shopFreeUnlock()) return {ok: false, reason: "payment"};
    if (owns(business, target)) return {ok: false, reason: "owned", slot: target};
    const iap = ensureIap(business);
    const now = Date.now();
    if (!iap.purchases.includes(target.sku)) iap.purchases.push(target.sku);
    iap.boughtAt[target.sku] = now;
    return {ok: true, slot: target, sku: target.sku, price: target.price};
  }

  /* 보상 지급 — 퀘스트·챕터 보상 등으로 액세서리 소유를 바로 넣는다(결제·테스트 스위치와 무관).
     2026-12-31 — 3장 완료 보상 포메라니안(dog2) 지급에 쓴다. 이미 소유면 already:true. */
  function grant(business, keyOrSkuId) {
    if (!business || typeof business !== "object") return {ok: false, reason: "business"};
    /* 펫·사원증·컵 슬롯 객체(PETS·BADGES·DRINKS 의 한 항목)도 받는다. */
    if (keyOrSkuId && typeof keyOrSkuId === "object" && keyOrSkuId.sku) keyOrSkuId = keyOrSkuId.sku;
    const directPet = petOf(keyOrSkuId);
    const directBadge = badgeOf(keyOrSkuId);
    const directDrink = drinkOf(keyOrSkuId);
    const bySku = slotOfSku(keyOrSkuId);
    const pet = directPet || (bySku && bySku.species ? bySku : null);
    const badge = directBadge || (bySku && bySku.badge ? bySku : null);
    const drink = directDrink || (bySku && bySku.drink ? bySku : null);
    const target = pet || badge || drink;
    if (!target) return {ok: false, reason: "slot"};
    if (owns(business, target)) return {ok: true, already: true, slot: target, sku: target.sku};
    const iap = ensureIap(business);
    if (!iap.purchases.includes(target.sku)) iap.purchases.push(target.sku);
    iap.boughtAt[target.sku] = Date.now();
    return {ok: true, already: false, slot: target, sku: target.sku};
  }
  /* 2026-12-31 — 보상 전용 펫(포메라니안)을 이미 끼고 있던 예전 저장본은 소유로 옮긴다
     (보상 전용으로 잠그면 예전에 끼던 사람이나 주인공의 착용이 사라질 수 있어서). */
  function adoptWornRewardPet(business, species) {
    const pet = petOf(species);
    if (!pet || !pet.rewardOnly || !business) return false;
    if (owns(business, pet)) return false;
    const done = grant(business, pet.sku);
    return Boolean(done && done.ok);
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
      /* 2026-12-31 — 3장 완료 보상 전용 펫(포메라니안)은 상점에서 팔지 않는다. */
      if (pet.rewardOnly) continue;
      list.push({
        id: pet.sku, kind: "acc", cat: "SD 액세서리", name: pet.name + " 펫", price: pet.price,
        accKey: "pet", accSpecies: pet.species, accPet: pet.species, accShape: "pet",
        accBundle: false, petImage: pet.image,
        desc: "SD 캐릭터 옆에서 함께 다니는 " + pet.name + " 펫. 직원 상세 창의 SD 액세서리 칸에서 착용합니다.",
      });
    }
    /* 사원증 2종 — '알바 전용' 콘셉트 표기지만 전 캐릭터 제한 없이 착용 */
    for (const badge of BADGE_SLOTS) {
      list.push({
        id: badge.sku, kind: "acc", cat: "SD 액세서리", name: badge.name + " (알바 전용)", price: badge.price,
        accKey: "badge", accBadge: badge.item, accShape: "badge",
        accBundle: false, badgeImage: badge.image,
        desc: "알바 전용 콘셉트의 " + badge.name + " — 알바·직원·부점장·점장 등 전 캐릭터가 SD 가슴 앞에 달 수 있습니다. 펫과 함께 착용됩니다.",
      });
    }
    /* 커피·텀블러 6종 — SD 손에 쥐어 주는 컵(한 사람에 한 잔 · 펫·사원증과 3종 동시 착용) */
    for (const drink of DRINK_SLOTS) {
      list.push({
        id: drink.sku, kind: "acc", cat: "SD 액세서리", name: drink.name, price: drink.price,
        accKey: "drink", accDrink: drink.item, accShape: "drink",
        accBundle: false, drinkImage: drink.image,
        desc: drink.desc + " 직원 상세 창·주인공 옷장의 SD 액세서리 칸에서 착용합니다.",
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

  /* ── 펫 · 사원증 DOM (목줄 없음 — 2026-12-27) ─────────────────────── */
  /* ── 사원증 착용 위치 — SD 그림 비율 보정 (2026-12-27 현민 님 "가슴정도에 맞춰줘") ──
     기본값은 CSS(.acc-badge: top 52% · height 23% — 머리가 큰 SD 캐릭터는 이 자리가
     가슴 가운데다). 머리가 작고 몸이 늘씬한 SD 4종은 목·가슴 높이가 더 위라서
     레이어에 --acc-badge-top / --acc-badge-height 를 따로 준다(가슴 가운데에 오게).
     값은 SD 그림 상자 높이에 대한 % (top = 사원증 그림 윗끝 · height = 사원증 그림 높이). */
  const BADGE_FIT = {
    "서하": {top: 37, height: 17},
    "초선": {top: 33, height: 16},
    "공손찬": {top: 40, height: 17},
    "원소": {top: 35, height: 16},
  };

  /* 사원증 그림 — SD 가슴 앞(목에서 내려온 사원증). 위치·크기는 CSS .acc-badge 가 %로 잡는다 */
  function buildBadge(badge) {
    const img = document.createElement("img");
    img.className = "acc-badge is-" + badge.item;
    img.src = badge.image;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    return img;
  }
  /* 펫 그림 — 캐릭터 옆에 서서 종별 애니메이션으로 움직인다(목줄·고리 없음). */
  function buildPet(pet) {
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
    return {wrap: wrap, img: img};
  }
  /* 커피·텀블러 그림 — SD 손 중심(앵커 %)에 컵 중심을 맞춰(z-index 3) 손을 덮는다.
     뚜껑 없는 머그컵만 위로 옅은 김(.acc-steam — 줄기 3개)을 붙인다. */
  function buildDrink(drink, name) {
    const wrap = document.createElement("span");
    wrap.className = "acc-drink is-" + drink.item + (drink.steam ? " has-steam" : "");
    wrap.setAttribute("data-acc-drink-item", drink.item);
    wrap.setAttribute("aria-hidden", "true");
    wrap.style.setProperty("--acc-drink-ar", drink.aspect.toFixed(3));
    wrap.style.setProperty("--acc-drink-h", drink.heightPct + "%");
    const anchor = drinkAnchor(name);
    if (anchor) {
      wrap.style.left = anchor.x + "%";
      wrap.style.top = anchor.y + "%";
    }
    const img = document.createElement("img");
    img.src = drink.image;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    wrap.append(img);
    if (drink.steam) {
      const steam = document.createElement("span");
      steam.className = "acc-steam";
      steam.setAttribute("aria-hidden", "true");
      steam.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
      wrap.append(steam);
    }
    return wrap;
  }

  /* ── 레이어 만들기 ──────────────────────────────────────────────────
     SD 그림 상자 모드(container == 스프라이트 상자): options.fit (object-fit contain 상자)
     초상/이미지 모드(options.imageBox): layer 는 그림의 실제 표시 사각형에 px 로 놓인다.
     초상(opts.portrait)에는 펫을 그리지 않는다 — SD 캐릭터 위에만. */
  function layerEl(business, name, options) {
    const opts = options || {};
    if (opts.portrait) return null;  /* 초상화 얼굴 위에는 펫·목줄·사원증을 띄우지 않는다 */
    const items = worn(business, name);
    const pet = items.find(slot => slot.species) || null;
    const badge = items.find(slot => slot.badge) || null;
    const drink = items.find(slot => slot.drink) || null;
    if (!pet && !badge && !drink) return null;
    const layer = document.createElement("span");
    layer.className = "acc-layer"
      + (pet ? " acc-pet-layer" : "")
      + (badge ? " acc-badge-layer" : "")
      + (drink ? " acc-drink-layer" : "")
      + (opts.fit ? " acc-fit" : "")
      + (opts.imageBox ? " acc-image" : "");
    layer.setAttribute("aria-hidden", "true");
    if (pet) {
      layer.setAttribute("data-acc-pet", pet.species);
      const parts = buildPet(pet);
      layer.append(parts.wrap);
    }
    if (badge) {
      layer.setAttribute("data-acc-badge", badge.item);
      layer.append(buildBadge(badge));
      const fit = BADGE_FIT[name];
      if (fit) {
        layer.style.setProperty("--acc-badge-top", fit.top + "%");
        layer.style.setProperty("--acc-badge-height", fit.height + "%");
      }
    }
    if (drink) {
      layer.setAttribute("data-acc-drink", drink.item);
      layer.append(buildDrink(drink, name));
    }
    if (opts.imageBox) {
      /* 이미지 모드에서 자리·크기는 부르는 쪽이 px 로 준다 */
      layer.style.width = opts.width != null ? opts.width.toFixed(2) + "px" : "";
      layer.style.height = opts.height != null ? opts.height.toFixed(2) + "px" : "";
    }
    return layer;
  }

  function removeLayer(container) {
    const old = container.querySelector(":scope > .acc-layer");
    if (old) old.remove();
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
    BADGES: BADGE_SLOTS,
    DRINKS: DRINK_SLOTS,
    HAND_ANCHORS: HAND_ANCHORS,
    BUNDLE: ACCESSORY_BUNDLE,
    MIN_PORTRAIT_PX: MIN_PORTRAIT_PX,
    normalize: normalize,
    stateOf: stateOf,
    worn: worn,
    owns: owns,
    buy: buy,
    grant: grant,
    adoptWornRewardPet: adoptWornRewardPet,
    shopSkus: shopSkus,
    isLocked: isLocked,
    isUnlocked: isUnlocked,
    isTestOpen: testAllOpen,
    canBuyFree: shopFreeUnlock,
    toggle: toggle,
    togglePet: togglePet,
    toggleBadge: toggleBadge,
    toggleDrink: toggleDrink,
    petOf: petOf,
    badgeOf: badgeOf,
    drinkOf: drinkOf,
    canDrink: canDrink,
    drinkAnchor: drinkAnchor,
    anchorOf: anchorOf,
    layerEl: layerEl,
    attach: attach,
    attachImage: attachImage,
    refreshAll: refreshAll,
    bind: bind,
  };
})();
