"use strict";

/* =========================================================================
   동네 시장 화면 — 2026-12-05 현민 님

   "식자재 구입 버튼을 누르면 시장이 나오게 해서, 시장 안에서 내 캐릭터가
    물건을 구입할 수 있게." / "상점을 찍으면 그 부분으로 캐릭터가 가게."
    / "NPC들이랑 상호작용도 좀 만들어줘."

   2026-12-12 — 위에서 내려다보는 3D 장터로 (현민 님)
   "식자재 구입을 지금 후면으로 보이잖아. 이걸 위에서 보는 화면으로 3D로 바꿔줄 수 있을까."
   "위에서 보고, 사이드 쪽으로 전체적으로 ㄷ자 모양으로 그 상점이 전체적으로 보이게 해주고,
    가운데에 매대도 좀 보이게 해주고. 그래서 매대 숫자를 좀 늘려보자."
   "그리고 시장스러운 분위기 좀 내주고."

   · 시장은 한 화면에 통째로 들어온다(카메라가 따라가지 않는다) — ㄷ자 좌판과 가운데 매대가
     한눈에 보이게. 깊이(y)는 design.k 만큼 세로로 눌러 그려 비스듬히 내려다보는 각도를 낸다.
   · 매대·캐릭터는 세워 둔 그림(billboard)이고 발밑 그림자로 바닥에 닿게 한다.
     그림은 기존 좌판(assets/market/stall-*.webp)·장수 SD 그대로 쓰고 새로 그리지 않는다.
   · 매대가 늘어도 구매는 한 곳을 거친다 — management.js가 넘겨준 ctx.buy(item, pack).
     현금 차감·재고 보너스 계산이 기존 식자재 구입과 같은 함수를 쓴다(경제 수치·저장 형식 그대로).
   · 행인은 연출일 뿐이다 — 누르거나 사는 데 끼어들지 않게 pointer-events 를 두지 않는다.

   2026-12-13 — 좌판 그림을 위에서 내려다보는 시점으로 다시 그려 붙였다 (현민 님)
   "시장 좌판이 너무 어색해 좀 보기 편하게 고쳐줄 수 있을까?"
   · 정면 2D 좌판 4종을 위에서 내려다본 3D 카툰(assets/market/stall-*-top.webp)으로 갈아 끼웠고,
     가운데 매대도 같은 화풍의 나무 진열대(counter-*-top.webp)로 바꿨다.
   · 좌·우 줄 좌판은 진열대 앞 모서리를 축으로 13도만 돌려 통로 쪽을 보게 했다.
   · 간판·값표를 그림 위에 얹지 않고, 천막 위 이름표 한 줄(그림·캐릭터를 가리지 않는다)만 둔다.
     상인 이름표는 가까이 갔을 때만 보인다.
   · 홍등·만국기 줄은 먼 시장 입구 위 한 줄로 줄이고, 파라솔·세로 깃발·바닥 잡소품은 덜어냈다.
   · 사람 키는 좌판 그림에 맞춰 낮췄다(HI) — 사장 .74 · 비서 .68 · 상인 .48 · 행인 .68.
   · 좌판·매대 충돌 상자와 통로 폭을 새 그림에 맞춰 다시 잡았다(길찾기 격자 12).

   2026-12-13 — 자연스러운 흙길 · 길가 들꽃 · 왁자지껄 수다 (현민 님)
   "바닥 길좀 자연 스럽게 만들어줄수 있을까? 외곽부분에는 길가에 핀 꽃들좀 표현에줘
    사람들 지나다니면서 왁지지깔하게 떠드는 듯한 표현도좀 해주고"
   · 길은 흰 테이프 같은 선을 없애고, 폭이 변하는 연황토 리본을 soft-light·screen·multiply로
     얹어 바닥 흙·돌 결이 비치는 '닳은 흙길'로 다시 깔았다.
   · 외곽 모래길 가장자리·노점 사이 빈 흙에 작은 들꽃·풀 무리를 흩어 심었다(누르는 데 끼어들지 않음).
   · 가까운 한 명에게만 말풍선을 띄우며 직접 누른 주변 인물을 우선한다.
   · 우측 위에 접이식 '🛒 장보기 목록' — 오늘 파는 물건을 죽 나열하고, 줄을 누르면
     그 물건을 파는 좌판(특가 우선, 없으면 가까운 곳)으로 걸어가 장부가 열린다.
     4.6초 손대지 않으면 메인 메뉴처럼 위로 접히고, 작은 버튼을 누르면 다시 펼쳐진다.

   2026-12-13 — 넓은 화면(가로·폴드 펼침)을 시장으로 꽉 채우기 (현민 님)
   "세로모드는 괜찮은데 가로 모드로 보면 시장이 너무 비어 보여"
   "시장처럼 가득 차 있는게 필요해 시장느낌 나는것좀 많이 넣어줘"
   "멀리보이는 시장배경 앞으로 좀만더 당겨주고 오른쪽 왼쪽에도 배경 넣어줘"
   · 세로(390) 배치는 손대지 않는다 — view.isWide(카메라 폭 470 이상)일 때만 아래를 더한다.
   · 좌판 열 — legX 바깥으로 WIDE.pitch(118)씩 열을 세우고, 뒤 줄도 같은 간격으로
     양옆으로 잇는다. 그 자리를 market-data.js 의 wideShops 가 채운다(전부 눌러서 살 수 있다).
     가운데 오솔길 양옆에는 낮은 wideCounters 매대를, 바닥 앞줄에는 wideRimShops 노점을 더한다.
   · 사람 — 걷는 행인·서 있는 구경꾼을 화면 폭에 비례해 늘린다(수다는 그대로).
   · 소품 — 뻥튀기 기계·파라솔 평상·활어 수조·다라/소쿠리 더미·짐 실은 자전거를 새로 그려
     (assets/market/prop-*.webp) 좌판·이름표·길을 피해 바닥에 흩뿌린다.
   · 배경 — 뒤쪽 좌판 바로 뒤로 해 질 녘 시장 지붕 띠(bg-roofline)를 앞당겨 깔고,
     화면 양옆으로는 기와집 상가(shop-hanok-a/b)를 늘어세워 시장 골목 안처럼 둘러싼다.
     뒤 줄 가운데에는 '모란 전통시장' 나무 아치를 세운다.
   · 세로 화면의 좌판 자리·그림자·사람 수는 예전 그대로임을 390×844에서 확인했다.

   2026-12-13 — 오늘의 특가 행사 · 북적이는 사람들 · 지나가는 화물트럭 (현민 님)
   "시장 행사하는것도좀 넣어줘" / "지나다니는 사람이나 구경하는 사람들 더 많게 해주고
    가끔 화물트럭이나 냉동탑차도 만들어서 지나다니게 해줘"
   · 하루(날짜)마다 좌판 두 곳이 '오늘의 행사'가 된다 — 천막 이름표 옆 `특가 -20%` 배지,
     상단 정보바 한 줄, 땅에 깔리는 금빛 링, 옆에 세우는 깃발·풍선 스탠드, 호객 말풍선.
   · 행사 좌판 장부는 원가에 취소선을 긋고 할인가를 함께 보여 주며, 사면 할인가로
     현금이 깎인다(구매는 여전히 ctx.buy 한 곳 — INGREDIENTS 의 unit 만 바꿔 넘긴다).
   · 좌판 앞 구경 손님 7명과 통로를 걷는 행인 8명 — 전부 pointer-events: none.
   · 맨 위 입구 통로(첫 좌판 줄 위)를 화물트럭·냉동탑차가 번갈아 가끔 지나간다.
   ========================================================================= */
(function () {
  var DATA = window.SGB_MARKET_DATA;
  if (!DATA) return;

  var D = DATA.design;
  var P = D.slots;

  /* 품목 아이콘 — 그림 파일 없이 인라인 SVG로 그린다(배경을 바꿔도 그대로). */
  var ICONS = {
    veg:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="23" r="11" fill="#7fb03f"/><path d="M20 12c2-6 7-7 9-6-1 4-4 7-9 6Z" fill="#4f8a2b"/><path d="M19 13c-3-5-8-5-10-3 2 4 6 6 10 3Z" fill="#5c9c33"/><path d="M9 20c2 9 7 14 11 14s9-5 11-14" fill="none" stroke="#5d8f2c" stroke-width="1.6"/></svg>',
    meat:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 22c0-7 6-12 13-12 7 0 12 4 12 10 0 7-6 12-13 12-7 0-12-4-12-10Z" fill="#e0554a"/><path d="M14 23c0-4 3-7 7-7" fill="none" stroke="#f7c4b6" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="27" r="3" fill="#f6efe0"/></svg>',
    dairy:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 7h10v5l3 4v17H12V16l3-4V7Z" fill="#f7f2e4" stroke="#c9b58c" stroke-width="1.4"/><path d="M14 17h12v9H14z" fill="#7fb6e0"/><rect x="16" y="3" width="8" height="5" rx="1.6" fill="#8fc3e8"/></svg>',
    drink:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 6h8v4l2 3v21H14V13l2-3V6Z" fill="#f2e2b8" stroke="#b9903f" stroke-width="1.4"/><path d="M15 18h10v10H15z" fill="#e07a3f"/><rect x="17" y="3" width="6" height="4" rx="1.4" fill="#b9903f"/><path d="M27 14h5v14h-5z" fill="#7fb6e0" opacity=".9"/></svg>',
  };

  /* 매대 위 상품 색 — 좌판 그림의 채소·과일·정육·유제품·음료 색에서 가져왔다 */
  var GOODS = {
    veg: {a: "#7fb03f", b: "#e0554a"},
    meat: {a: "#d84b3f", b: "#f0c9b4"},
    dairy: {a: "#f2e2b8", b: "#8fc3e8"},
    drink: {a: "#e0902f", b: "#7fb6e0"},
  };

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function pick(list) {
    if (!list || !list.length) return "";
    return list[Math.floor(Math.random() * list.length)];
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* ---------- 비서 — 뽑기로 뽑아 business.secretary에 앉힌 그 비서 ----------
     새 인물을 만들지 않고, 사무실·매장에서 그 비서를 그리는 저장 형태
     ({name, kind:"general"|"normal", sprite})와 같은 그림을 그대로 쓴다
     (interior.js readSecretary·secretarySpritePath와 같은 규칙).
     business.secretary가 없으면 null → 시장에 아무것도 그리지 않는다. */
  function characterOf(name) {
    if (typeof CHARACTERS === "undefined" || !Array.isArray(CHARACTERS)) return null;
    for (var i = 0; i < CHARACTERS.length; i += 1) {
      if (CHARACTERS[i].name === name) return CHARACTERS[i];
    }
    return null;
  }
  function normalSpriteOf(name) {
    var key = String(name || "");
    if (!key) return "";
    var peds = (window.SGBPed && Array.isArray(window.SGBPed.characters)) ? window.SGBPed.characters : [];
    for (var i = 0; i < peds.length; i += 1) {
      if (peds[i] && peds[i].name === key && peds[i].sprite) return peds[i].sprite;
    }
    var pools = [
      (typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : null),
      (typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : (window.PROMO_GIRLS || null)),
      (typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : (window.STUDENT_GIRLS || null)),
      window.CITIZENS_EXTRA || null
    ];
    for (var p = 0; p < pools.length; p += 1) {
      var pool = pools[p];
      if (!Array.isArray(pool)) continue;
      for (var j = 0; j < pool.length; j += 1) {
        var person = pool[j];
        if (!person || person.name !== key) continue;
        var kind = person.sdImage || person.portraitImage || person.image || "";
        if (kind) return kind;
      }
    }
    return "";
  }
  function readSecretary(business) {
    if (!business) return null;
    var raw = business.secretary;
    if (!raw) return null;
    var name = (typeof raw === "string" ? raw : String(raw.name || "")).trim();
    if (!name) return null;
    var person = characterOf(name);
    var kind = (typeof raw === "object" && raw.kind) || (person ? "general" : "normal");
    if (kind !== "general" && kind !== "normal") kind = person ? "general" : "normal";
    if (kind === "general" && !person) kind = "normal";
    var sprite = kind === "normal" ? String((typeof raw === "object" && raw.sprite) || "") : "";
    if (kind === "normal" && !sprite) sprite = normalSpriteOf(name);
    if (kind === "normal" && !sprite) return null;
    return {name: name, kind: kind, sprite: sprite};
  }
  function secretarySpritePath(sec) {
    if (!sec) return "";
    if (sec.kind === "general") return "assets/sd/" + encodeURIComponent(sec.name) + ".webp";
    var path = String(sec.sprite || "");
    if (!path) return "";
    return /^(assets\/|https?:|data:)/.test(path) ? path : "assets/ambient/" + path;
  }

  /* 비서 자리 — 사장의 왼쪽 뒤 (한박자 늦게). 매대·통로와 겹치지 않게 같은 충돌 규칙을 쓴다. */
  var SEC_BEAT = 0.26;      /* 한박자 — 사장 걸음을 따라붙는 시간상수(초) */
  var SEC_GAP_X = 42;       /* 멈춰 있을 때 사장 옆으로 */
  var SEC_GAP_Y = -14;      /* 멈춰 있을 때 사장에서 뒤로(먼 쪽으로) */
  var SEC_SPEED = 330;      /* 비서 걸음(세계 단위/초) — 사장보다 조금 빠르다 */

  function mount(container, ctx) {
    var business = ctx.business;
    var items = ctx.items || [];
    var player = ctx.getPlayer ? ctx.getPlayer() : null;

    var EXTRA = 430;               /* 화면 위로 숨겨 두는 여유 — 장부가 열릴 때 카메라를 올린다 */
    var Y0 = EXTRA + D.top;        /* 깊이 0 의 세로 위치(디자인 단위) */
    var R = 9;                     /* 사장 몸 반지름(세계 단위) */
    var WALK = Object.assign({}, P.walk);
    var WALK0 = {minX: P.walk.minX, maxX: P.walk.maxX};
    var YAW = 13;                  /* 좌·우 줄 좌판이 통로 쪽으로 도는 각도(도) */
    /* 사람 키 — 좌판 그림(탑다운)에 맞춰 낮춘다. 사장 > 비서 > 상인·행인 */
    var HI = {player: 0.74, sec: 0.68, merchant: 0.48, counter: 0.52, passer: 0.68};
    var STAND = {stall: 44, counter: 42};   /* 좌판 앞에 서는 깊이(세계 단위) */

    /* ── 오늘의 특가 행사 ────────────────────────────────────
       날짜(YYYYMMDD) 하나로 정해지는 좌판 한두 곳. 같은 날 시장을 다시 열어도 같은
       좌판이 행사 좌판이고, 날이 바뀌면 다른 곳으로 돌아간다. 값은 INGREDIENTS 의
       unit 을 깎아 쓸 뿐이고(2026-12-31 단가 ×5 뒤에는 50원 단위로 반올림 — 원래 10원
       단위 반올림 할인가의 정확히 5배가 되게), 실제 구매는 기존 ctx.buy 한 곳을 그대로
       지난다 — 현금 차감·재고·보너스 계산은 예전과 같다. */
    var DEAL_CFG = DATA.deal || null;

    /* ── 넓은 화면 채우기 ────────────────────────────────────────
       2026-12-13 (현민 님) "세로모드는 괜찮은데 가로 모드로 보면 시장이 너무 비어 보여"
       "시장처럼 가득 차 있는게 필요해 시장느낌 나는것좀 많이 넣어줘"
       "멀리보이는 시장배경 앞으로 좀만더 당겨주고 오른쪽 왼쪽에도 배경 넣어줘"
       · 세로(390) 배치는 그대로 두고, view.isWide 일 때만 좌판 열·소품·사람·
         양옆 상가·앞당긴 지붕 띠를 더한다.
       · 좌판 열은 legX 바깥으로 WIDE.pitch 씩 — 화면 폭에 맞춰 서는 만큼만. */
    var WIDE = DATA.wide || {min: 470, pitch: 118, maxCols: 4, rimK: 4.2, rows: [336, 552, 768]};

    /* 넓은 화면 좌판의 대사 — 품목별로 같은 말투를 쓴다(새 품목을 만들지 않는다) */
    var WIDE_LINES = {
      veg: {
          greet: ["어이구~ 어서 와요! 새벽에 경매장에서 골라 온 채소예요~", "오늘 들어온 건 아주 싱싱해요~", "어서 오소! 오늘 아침에 바로 올라온 채소예요!"],
          deal: ["채소 50개 묶음이면 한 아름 더 얹어 드려요~", "많이 사 가시면 값 빼 드릴게요~"],
          chat: ["시장은 발이 넓어야 장사가 돼요~", "흙 묻은 게 제일 싱싱한 거예요~"],
      },
      meat: {
          greet: ["어이구~ 어서 오소! 오늘 아침에 손질한 고기예요~", "어느 걸로 드릴까요? 두께 맞춰 잘라 드려요~", "어서 오소! 오늘 고기 아주 좋아요!"],
          deal: ["50개 묶음이면 뼈째 손질해서 드려요~", "오늘 들어온 게 마지막이에요~ 얼른 사 가소!"],
          chat: ["고기는 두께가 다예요~", "손님 얼굴 보면 뭘 살지 알 것 같아요~"],
      },
      dairy: {
          greet: ["어이구~ 어서 오세요! 아침에 온 우유예요~", "한 조각 맛보고 가요~ 시장 인심이에요!", "어서 오세요~ 방금 들어온 우유·치즈예요!"],
          deal: ["50개 묶음이면 아이스박스에 넣어 드려요~", "이번 주에 담근 게 제일 맛있어요~"],
          chat: ["우유는 아침에 사야 신선해요~", "가게 앞 수다가 제일 재밌어요~"],
      },
      drink: {
          greet: ["어서 오소~ 식혜 한 사발 드릴까요?", "음료도 컵도 다 있어요~", "어이구~ 어서 오소! 필요한 것 다 여기 있소!"],
          deal: ["50개 묶음이면 박스째 드려요~", "오늘만 이 값이에요~ 얼른 챙기소!"],
          chat: ["장사는 손님 얼굴 외우는 게 반이에요~", "저녁에 불 켜지면 여기가 제일 예뻐요~"],
      },
      hotbar: {
          greet: ["어이구~ 어서 오소! 방금 부쳤어요, 따끈해요!", "한 접시 드시고 가세요~", "어서 오소! 금방 부친 거 따끈따끈해요!"],
          deal: ["10개면 한 접시 더 드려요~", "50개면 상자에 담아 드려요~"],
          chat: ["기름이 좋아야 부침개가 맛있어요~", "줄 서는 날은 금방 나가요~"],
      },
      tteok: {
          greet: ["어이구~ 어서 오세요! 떡은 아침에 쳐서 다듬었어요~", "만두 금방 찼어요~ 김 나는 게 보이죠?", "어서 오세요~ 방금 찐 떡·만두예요!"],
          deal: ["10모면 고물 조금 더 얹어 드려요~", "50개면 한 상자에 담아 드려요~"],
          chat: ["떡은 쫄깃한 게 제일이에요~", "만두는 김 오를 때 먹어야 합니다~"],
      },
      dryfish: {
          greet: ["어이구~ 어서 오시게! 갈치가 이번에 두툼해요~", "마른 오징어도 방금 내린 거예요~", "어서 오시게! 오늘 건어물 좋은 게 들어왔네!"],
          deal: ["10손이면 끈으로 묶어 드려요~", "50마리면 상자째 드려요~"],
          chat: ["마른 영이 쫙 붙어야 싱싱한 거예요~", "명절에는 갈치가 제일 먼저 나가요~"],
      },
      yeot: {
          greet: ["어이구~ 어서 오세요! 엿 좀 늘여 볼래요?", "방금 잘랐어요~ 한 조각 드셔 보세요!", "어서 오세요~ 엿 좀 늘여 보실래요?"],
          deal: ["10개면 한 봉지 더 드려요~", "약과는 한 상자에 담아 드려요~"],
          chat: ["엿은 한 번 늘렸다 접어야 쫄깃해요~", "옛날에는 엿 하나로 친구도 삼았지요~"],
      },
      matveg: {
          greet: ["어이구~ 어서 오소! 돗자리에 그냥 펼쳐 놨어요~ 골라 가소!", "아침에 밭에서 바로 올라온 거예요~", "어서 오소! 아침에 밭에서 바로 온 거예요, 골라 가소!"],
          deal: ["10단이면 보자기에 싸서 드려요~", "많이 사 가시면 값 빼 드려요~"],
          chat: ["바닥에 팔면 서울 사람들은 신기해해요~", "흔들어 보세요~ 무거운 게 좋은 거예요!"],
      },
      potato: {
          greet: ["어이구~ 어서 오소! 고구마가 이번에 달아요~", "감자도 포슬포슬한 걸로 골라 놨어요~", "어서 오소! 고구마·감자 방금 캤어요!"],
          deal: ["10되면 보자기에 싸서 드려요~", "50개면 봉다리에 담아 드려요~"],
          chat: ["고구마는 껍질이 벗겨진 게 더 달아요~", "감자는 손에 올려 봐야 무게가 보여요~"],
      },
      goods: {
          greet: ["어이구~ 어서 오세요! 그릇 하나씩 골라 보세요~", "수건도 값이 착해요~", "어서 오세요! 하나씩 골라 보시면 더 재밌어요!"],
          deal: ["10점이면 신문지로 싸서 드려요~", "50점이면 박스째 드려요~"],
          chat: ["그릇은 뒤집어 보면 틀린 게 보여요~", "시장은 손님 보는 재미가 있어요~"],
      },
    };
    function wideShopOf(def) {
      return {
        id: def.id, side: "wide", item: def.item, art: def.art,
        label: def.label, short: def.label, name: def.name,
        kind: def.kind || "", w: def.w, wide: true,
        merchant: {
          name: def.name, role: def.role, img: def.img, at: def.at || 80,
          lines: WIDE_LINES[def.item] || WIDE_LINES.veg,
        },
      };
    }
    var WIDE_SHOPS = (DATA.wideShops || []).map(wideShopOf);
    var WIDE_RIM = (DATA.wideRimShops || []).map(wideShopOf);
    var WIDE_COUNTERS = (DATA.wideCounters || []).map(function (def) {
      var s = wideShopOf(def);
      s.counter = true;
      s.side = "island";
      return s;
    });

    function daySeed() {
      var d = new Date();
      return (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()) >>> 0;
    }
    function seeded(seed) {
      var a = (seed ^ 0x9e3779b9) >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function buildDeals() {
      if (!DEAL_CFG) return [];
      /* 오늘의 행사는 가운데 12곳(매대 포함)에서만 고른다 — 바닥 외곽 노점은 뺀다 */
      var pool = DATA.shops.filter(function (s) { return !s.extra && s.side !== "rim"; });
      var rnd = seeded(daySeed() + 9176);
      var rates = DEAL_CFG.rates || [15];
      var out = [];
      var guard = 0;
      while (out.length < (DEAL_CFG.count || 1) && pool.length && guard < 40) {
        guard += 1;
        var shop = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
        /* 같은 품목이 두 좌판에서 동시에 행사하지 않게 */
        if (out.some(function (d) { return d.shop.item === shop.item; })) continue;
        out.push({shop: shop, rate: rates[Math.floor(rnd() * rates.length)] || 15});
      }
      return out;
    }
    var DEALS = buildDeals();
    DEALS.forEach(function (d) {
      var item = null;
      for (var i = 0; i < items.length; i += 1) if (items[i].key === d.shop.item) item = items[i];
      d.item = item;
      d.unit = item ? Math.max(50, Math.round(item.unit * (100 - d.rate) / 100 / 50) * 50) : 0;
    });
    /* 품목을 못 찾은 행사는 그리지 않는다(값이 0원이 되면 안 되니) */
    DEALS = DEALS.filter(function (d) { return d.item; });
    function dealOf(shop) {
      if (!shop) return null;
      for (var i = 0; i < DEALS.length; i += 1) if (DEALS[i].shop.id === shop.id) return DEALS[i];
      return null;
    }

    /* ── 뼈대 ─────────────────────────────────────────────── */
    var stage = make("div", "mkt-stage");
    stage.setAttribute("role", "application");
    stage.setAttribute("aria-label", "동네 시장 — 좌판을 누르면 캐릭터가 걸어가 장부를 엽니다");

    var cam = make("div", "mkt-cam");

    var far = make("div", "mkt3d-far");
    var horizon = make("div", "mkt3d-horizon");
    var farImg = make("img", "mkt3d-far-img");
    farImg.src = "assets/market/market-distant.webp";
    farImg.alt = "";
    farImg.decoding = "async";
    var sun = make("div", "mkt3d-sun");
    var haze = make("div", "mkt3d-haze");
    horizon.appendChild(farImg);
    far.appendChild(horizon);
    far.appendChild(sun);
    far.appendChild(haze);
    cam.appendChild(far);

    var ground = make("div", "mkt3d-ground");
    cam.appendChild(ground);

    var paths = make("div", "mkt3d-paths");
    cam.appendChild(paths);

    /* 길가에 핀 들꽃·풀 — 모래길 가장자리와 노점 사이 빈 흙에 흩어 둔다.
       누르는 데 끼어들지 않게 pointer-events 없음(좌판·사람보다 아래). */
    var flora = make("div", "mkt3d-flora");
    flora.setAttribute("aria-hidden", "true");
    cam.appendChild(flora);

    /* ── 양옆 시장 상가 · 앞당긴 지붕 띠 (배경) ────────────────────
       넓은 화면에서만 보인다. 바닥 위·좌판 아래에 깔려 '시장 골목 안'처럼
       사방을 둘러싼다. 누를 수 없다(pointer-events 없음). */
    var backLayer = make("div", "mkt3d-backline");
    backLayer.setAttribute("aria-hidden", "true");
    cam.appendChild(backLayer);
    var roofline = make("div", "mkt3d-roofline");
    roofline.hidden = true;
    backLayer.appendChild(roofline);
    ["is-a", "is-b"].forEach(function (cls) {
      var im = make("img", "mkt3d-roofline-img " + cls);
      im.dataset.src = (DATA.roofline && DATA.roofline.art) || "assets/market/bg-roofline.webp";
      im.alt = "";
      im.decoding = "async";
      roofline.appendChild(im);
    });
    var wallLayer = make("div", "mkt3d-walls");
    wallLayer.setAttribute("aria-hidden", "true");
    cam.appendChild(wallLayer);
    var wallNodes = [];
    var wallArts = (DATA.walls && DATA.walls.art) ? DATA.walls.art : [];
    var wallRows = (DATA.walls && DATA.walls.rows) ? DATA.walls.rows : [255, 470, 690, 915];
    wallRows.forEach(function (row, ri) {
      if (!wallArts.length) return;
      [-1, 1].forEach(function (side) {
        var el = make("div", "mkt3d-wall");
        el.hidden = true;
        var img = make("img", "mkt3d-wall-img");
        img.dataset.src = wallArts[ri % wallArts.length];
        img.alt = "";
        img.decoding = "async";
        el.appendChild(img);
        wallLayer.appendChild(el);
        wallNodes.push({el: el, img: img, side: side, row: row});
      });
    });

    var world = make("div", "mkt3d-world");
    cam.appendChild(world);

    /* ── 시장 입구 아치 — 넓은 화면에서만 보인다 ─────────────────────
       뒤 줄 좌판 뒤에 '모란 전통시장' 나무 아치가 서서 시장 입구처럼 보이게.
       그림을 새로 그리지 않고 CSS로만 짠다(누를 수 없다). */
    var arch = make("div", "mkt3d-arch");
    arch.hidden = true;
    arch.setAttribute("aria-hidden", "true");
    arch.appendChild(make("div", "mkt3d-arch-post is-l"));
    arch.appendChild(make("div", "mkt3d-arch-post is-r"));
    arch.appendChild(make("div", "mkt3d-arch-beam"));
    var archSign = make("div", "mkt3d-arch-sign", "모란 전통시장");
    arch.appendChild(archSign);
    [0.18, 0.82].forEach(function (t) {
      var lan = make("div", "mkt3d-arch-lantern");
      lan.style.left = (t * 100) + "%";
      arch.appendChild(lan);
    });
    world.appendChild(arch);

    var oh = make("div", "mkt3d-oh");
    cam.appendChild(oh);

    var bubbles = make("div", "mkt3d-bubbles");
    cam.appendChild(bubbles);

    var glow = make("div", "mkt3d-glow");
    stage.appendChild(cam);
    stage.appendChild(glow);

    /* HUD — 총 재고·보너스·현금 */
    var hud = make("div", "mkt-hud");
    var hudLeft = make("div", "mkt-hud-left");
    var hudStock = make("b", "mkt-hud-stock");
    var hudBonus = make("small", "mkt-hud-bonus");
    hudLeft.appendChild(hudStock);
    hudLeft.appendChild(hudBonus);
    var hudCash = make("span", "mkt-hud-cash");
    hud.appendChild(hudLeft);
    hud.appendChild(hudCash);
    stage.appendChild(hud);

    var hint = make("p", "mkt-hint", "좌판을 누르면 걸어가요 · 바닥을 눌러도 돼요");
    stage.appendChild(hint);

    /* 상단 정보바 아래 한 줄 — 오늘의 행사 */
    var dealBar = make("div", "mkt-deal-bar");
    dealBar.setAttribute("role", "status");
    if (DEALS.length) {
      dealBar.textContent = "\uD83C\uDF89 오늘의 행사: " + DEALS[0].shop.name + " " + DEALS[0].rate + "% 특가"
        + (DEALS.length > 1 ? " 외 " + (DEALS.length - 1) + "곳" : "");
    } else {
      dealBar.hidden = true;
    }
    stage.appendChild(dealBar);

    /* 걷기 패드 — 위·아래·왼·오 */
    var pad = make("div", "mkt-pad");
    var padDirs = [
      ["up", "위로 걷기", '<path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 0, -1, "mkt-pad-up"],
      ["down", "아래로 걷기", '<path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 0, 1, "mkt-pad-down"],
      ["left", "왼쪽으로 걷기", '<path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', -1, 0, "mkt-pad-left"],
      ["right", "오른쪽으로 걷기", '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 1, 0, "mkt-pad-right"],
    ];
    var padButtons = [];
    padDirs.forEach(function (def) {
      var b = make("button", def[5]);
      b.type = "button";
      b.setAttribute("aria-label", def[1]);
      b.dataset.dir = def[0];
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + def[2] + "</svg>";
      pad.appendChild(b);
      padButtons.push({el: b, dx: def[3], dy: def[4]});
    });
    stage.appendChild(pad);

    container.appendChild(stage);

    /* ── 상태 ─────────────────────────────────────────────── */
    var view = {s: 1, camW: 390, camH: 760, cx: 195, lift: 0, legX: P.legX, back: 3, rimK: 1};
    var LANES = buildLanes();
    var me = {x: 0, y: 1016, tx: 0, ty: 1016, walking: false, face: 1, holdX: 0, holdY: 0, want: null, near: null, path: []};
    var spots = [];          /* 배치된 매대·좌판 */
    var nodes = [];          /* 그 DOM */
    var shopNodes = {};      /* id → {el, say} */
    var lastT = 0;
    var raf = 0;
    var destroyed = false;
    var lastHud = 0, nearX, nearY;

    var currentShop = null;
    /* 2026-12-29 (qpulse-1229) — 5장 s5-1·6장 s6-1 재료 퀘스트: 아직 모자란 품목(questItems)의
       장보기 목록 줄과 매대의 [구매] 버튼만 깜빡인다(일일 특가 mkt3d-deal-pulse 와 다른 클래스). */
    var questItems = Array.isArray(ctx.questItems) ? ctx.questItems.slice() : [];
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ── 좌판 만들기 ───────────────────────────────────────── */
    var backShops = DATA.shops.filter(function (s) { return s.side === "back"; });
    var leftShops = DATA.shops.filter(function (s) { return s.side === "left"; });
    var rightShops = DATA.shops.filter(function (s) { return s.side === "right"; });
    var islandShops = DATA.shops.filter(function (s) { return s.side === "island"; });
    var rimShops = DATA.shops.filter(function (s) { return s.side === "rim"; });

    /* 이름표 — 천막 위 한 줄. 행사 좌판은 이름표 옆에 `특가 -20%` 배지를 붙인다 */
    function nameTag(shop) {
      var tag = make("div", "mkt3d-nametag");
      tag.dataset.shop = shop.id;
      tag.appendChild(make("span", "mkt3d-label", shop.label || shop.short));
      var deal = dealOf(shop);
      if (deal) tag.appendChild(make("span", "mkt3d-deal", "특가 -" + deal.rate + "%"));
      if (haggledOf(shop)) tag.appendChild(make("span", "mkt3d-haggle", "흥정 -10%"));
      return tag;
    }

    /* 좌판 하나의 폭(디자인 단위) — 외곽 노점은 data 의 w 를 쓴다 */
    function shopWidth(sp) {
      var shop = sp.shop;
      var base = shop.counter ? D.counterWidth : (shop.w || D.stallWidth);
      return base * depthScale(sp.y);
    }

    function stallNode(shop) {
      var el = make("div", "mkt3d-stall side-" + shop.side + (shop.kind ? " kind-" + shop.kind : ""));
      el.setAttribute("data-shop", shop.id);
      /* 좌판 밑 그림자 — 바닥에 딛고 선 느낌 */
      el.appendChild(make("div", "mkt3d-stall-shadow"));
      /* 행사 좌판 — 발밑에 옅은 금빛 링을 깔아 한눈에 찾게 한다 */
      if (dealOf(shop)) {
        el.classList.add("is-deal");
        el.appendChild(make("div", "mkt3d-deal-floor"));
      }
      var art = make("img", "mkt3d-stall-art");
      art.src = shop.art;
      art.alt = "";
      art.decoding = "async";
      el.appendChild(art);
      el.appendChild(nameTag(shop));
      var hit = make("button", "mkt3d-stall-hit");
      hit.type = "button";
      hit.setAttribute("aria-label", shop.name + " — 눌러서 가게 앞으로 걸어가기");
      hit.addEventListener("click", function (ev) {
        ev.stopPropagation();
        goToShop(shop);
      });
      el.appendChild(hit);
      return el;
    }

    function counterNode(shop) {
      var el = make("div", "mkt3d-counter");
      el.setAttribute("data-shop", shop.id);
      el.appendChild(make("div", "mkt3d-counter-shadow"));
      if (dealOf(shop)) {
        el.classList.add("is-deal");
        el.appendChild(make("div", "mkt3d-deal-floor"));
      }
      var art = make("img", "mkt3d-counter-art");
      art.src = shop.art;
      art.alt = "";
      art.decoding = "async";
      el.appendChild(art);
      el.appendChild(nameTag(shop));
      var hit = make("button", "mkt3d-counter-hit");
      hit.type = "button";
      hit.setAttribute("aria-label", shop.name + " — 눌러서 매대 앞으로 걸어가기");
      hit.addEventListener("click", function (ev) {
        ev.stopPropagation();
        goToShop(shop);
      });
      el.appendChild(hit);
      return el;
    }

    /* 상인 — 좌판 앞·가운데 매대 뒤에 선다 */
    function merchantNode(shop) {
      var h = D.actorHeight * 0.62;
      var el = make("div", "mkt3d-actor mkt3d-merchant");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.src = shop.merchant.img;
      img.alt = "";
      img.decoding = "async";
      img.style.height = h + "px";
      el.appendChild(img);
      /* 이름표는 가까이 갔을 때만 — 평소에는 그림을 가리지 않는다 */
      el.appendChild(make("span", "mkt3d-merchant-name", shop.merchant.name));
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        goToShop(shop);
      });
      return {el: el, img: img, h: h};
    }

    DATA.shops.forEach(function (shop) {
      var el = shop.counter ? counterNode(shop) : stallNode(shop);
      world.appendChild(el);
      var m = merchantNode(shop);
      world.appendChild(m.el);

      shopNodes[shop.id] = {el: el, merchant: m.el, merchantImg: m.img, shop: shop};
      nodes.push({shop: shop, el: el, merchant: m.el, merchantImg: m.img});
    });

    /* ── 사장 ─────────────────────────────────────────────── */
    var playerEl = make("div", "mkt3d-actor mkt3d-player");
    playerEl.appendChild(make("div", "mkt3d-actor-shadow"));
    var playerFlip = make("div", "mkt3d-flip");
    var playerArt = make("div", "mkt3d-art");
    if (player && ctx.charSVG && typeof ctx.charSVG === "function") {
      playerArt.innerHTML = ctx.charSVG(player.char, {frame: "full"});
    } else {
      playerArt.appendChild(make("div", "mkt-fallback", "나"));
    }
    playerFlip.appendChild(playerArt);
    playerEl.appendChild(playerFlip);
    world.appendChild(playerEl);

    /* ── 비서 동행 ─────────────────────────────────────────── */
    var secretary = readSecretary(business);
    var secEl = null;
    var sec = null;
    if (secretary) {
      secEl = make("div", "mkt3d-actor mkt3d-sec");
      secEl.setAttribute("aria-hidden", "true");
      secEl.appendChild(make("div", "mkt3d-actor-shadow"));
      var secFlip = make("div", "mkt3d-flip");
      var secImg = make("img", "mkt3d-merchant-img");
      secImg.src = secretarySpritePath(secretary);
      secImg.alt = "";
      secImg.decoding = "async";
      secImg.addEventListener("error", function () {
        if (secEl) secEl.hidden = true;
        sec = null;
      });
      secFlip.appendChild(secImg);
      secEl.appendChild(secFlip);
      var secTag = make("span", "mkt3d-sec-tag");
      secTag.appendChild(make("span", "dot"));
      secTag.appendChild(document.createTextNode("비서 · " + secretary.name));
      secEl.appendChild(secTag);
      world.appendChild(secEl);
      sec = {x: me.x - SEC_GAP_X, y: me.y + SEC_GAP_Y, lagX: me.x, lagY: me.y, prevX: me.x, face: 1, walk: false};
    }

    /* ── 행인(연출) ────────────────────────────────────────── */
    var passers = [];
    DATA.passersby.forEach(function (p, index) {
      var el = make("div", "mkt3d-actor mkt3d-passer");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.src = p.img;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      var l0 = LANES[p.lane];
      var f0 = p.a + (p.b - p.a) * (((index * 0.37) % 1));
      var pt0 = l0 ? lanePoint(l0, f0 * l0.len) : [0, 900];
      passers.push({
        el: el, img: img, data: p,
        laneId: p.lane,
        f: f0,
        x: pt0[0], y: pt0[1], face: 1,
        dir: index % 2 ? -1 : 1,
        pause: 0,
      });
    });

    /* ── 넓은 화면 전용 좌판 · 사람 · 소품 · 양옆 상가 ───────────────
       2026-12-13 (현민 님) "시장처럼 가득 차 있는게 필요해 시장느낌 나는것좀 많이 넣어줘"
       · 좌판은 화면이 넓을 때만 computeSpots 가 자리를 준다(세로는 그대로).
       · 양옆 상가(기와집)·앞당긴 지붕 띠·바닥 소품·구경꾼은 배경·연출일 뿐
         누르거나 사는 데 끼어들지 않는다. */
    WIDE_SHOPS.concat(WIDE_RIM, WIDE_COUNTERS).forEach(function (shop) {
      var el = shop.counter ? counterNode(shop) : stallNode(shop);
      world.appendChild(el);
      var m = merchantNode(shop);
      world.appendChild(m.el);

      shopNodes[shop.id] = {el: el, merchant: m.el, merchantImg: m.img, shop: shop};
      nodes.push({shop: shop, el: el, merchant: m.el, merchantImg: m.img});
    });

    /* ── 소품 ─────────────────────────────────────────────── */
    var propEls = [];
    function propInner(p) {
      var inner;
      if (p.art) {
        /* 외곽 띠 소품 — 손수레·배달 오토바이 같은 누끼 그림 */
        inner = make("div", "mkt3d-rimprop");
        var rimImg = make("img", "mkt3d-rimprop-img");
        /* 넓은 화면 전용 소품은 세로에서 내려받지 않게 나중에 붙인다 */
        if (p.lazy) rimImg.dataset.src = p.art;
        else rimImg.src = p.art;
        rimImg.alt = "";
        rimImg.decoding = "async";
        inner.appendChild(rimImg);
      } else if (p.t === "crate") {
        inner = make("div", "mkt3d-crate tone-" + (p.tone || "wood"));
        inner.style.setProperty("--pw", p.w || 28);
        if (p.goods) {
          var goods = make("span", "mkt3d-crate-goods");
          goods.style.setProperty("--goods", p.goods);
          inner.appendChild(goods);
        }
      } else if (p.t === "sack") {
        inner = make("div", "mkt3d-sack");
        inner.style.setProperty("--ph", p.h || 30);
      } else if (p.t === "basket") {
        inner = make("div", "mkt3d-basket");
      } else if (p.t === "icebox") {
        inner = make("div", "mkt3d-icebox", "얼음");
      } else if (p.t === "pile") {
        inner = make("div", "mkt3d-pile");
        var g = GOODS[p.kind] || GOODS.veg;
        inner.style.setProperty("--goods", g.a);
        inner.style.setProperty("--goods2", g.b);
      } else if (p.t === "banner") {
        inner = make("div", "mkt3d-banner tone-" + (p.tone || "red"));
        inner.textContent = p.text || "";
      } else if (p.t === "parasol") {
        inner = make("div", "mkt3d-parasol tone-" + (p.tone || "red"));
      } else if (p.t === "mat") {
        /* 돗자리 — 바닥에 펼쳐 놓은 깔개 */
        inner = make("div", "mkt3d-mat");
        inner.style.width = (p.w || 44) + "px";
        if (p.w) inner.style.height = (p.w * 0.46) + "px";
      } else if (p.t === "steam") {
        inner = make("div", "mkt3d-steam");
        inner.innerHTML = "<i></i><i></i><i></i>";
      } else if (p.t === "person") {
        /* 구경하러 온 손님 — 연출일 뿐, 누르거나 사는 데 끼어들지 않는다 */
        inner = make("div", "mkt3d-prop-person");
        var pi = make("img", "mkt3d-merchant-img");
        pi.src = p.img;
        pi.alt = "";
        pi.decoding = "async";
        pi.style.height = (D.actorHeight * HI.passer * (p.h || .9) * depthScale(p.y || 900)) + "px";
        if (p.face < 0) pi.style.transform = "scaleX(-1)";
        inner.appendChild(make("div", "mkt3d-actor-shadow"));
        inner.appendChild(pi);
      } else {
        return null;
      }
      return inner;
    }
    function propNode(p) {
      var inner = propInner(p);
      if (!inner) return null;
      var el = make("div", "mkt3d-prop");
      el.appendChild(inner);
      return el;
    }
    DATA.props.concat(DATA.rimProps || []).forEach(function (p) {
      var el = propNode(p);
      if (!el) return;
      world.appendChild(el);
      propEls.push({el: el, data: p});
    });

    /* ── 행사 소품 — 행사 좌판 옆에 세우는 깃발·풍선 스탠드 ──────────────── */
    var dealProps = [];
    DEALS.forEach(function (d, i) {
      var defs = DATA.eventProps || [];
      var def = defs.length ? defs[i % defs.length] : null;
      if (!def) return;
      var el = make("div", "mkt3d-prop mkt3d-evprop");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-evprop-img");
      img.src = def.art;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      dealProps.push({el: el, img: img, def: def, deal: d});
    });

    /* ── 좌판 앞 구경 손님 — 연출일 뿐(클릭·구매에 끼어들지 않는다) ──────── */
    var browsers = [];
    (DATA.browsers || []).forEach(function (b, i) {
      var el = make("div", "mkt3d-actor mkt3d-browser");
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.src = b.img;
      img.alt = "";
      img.decoding = "async";
      img.style.animationDelay = (-(i * 0.43) % 3.8) + "s";
      el.appendChild(img);
      world.appendChild(el);
      browsers.push({el: el, img: img, data: b});
    });

    /* ── 넓은 화면 군중 — 서 있는 구경꾼·장꾼과 걷는 행인을 더한다 ───────
       2026-12-13 (현민 님) "장바구니 든 손님들, 구경하는 사람들, 물건 나르는
       상인들을 골목길과 좌판 앞뒤로 가득 채워서"
       · 세로에서는 전부 hidden — 지금 배치·밀도를 건드리지 않는다.
       · 걷는 사람은 기존 행인과 같은 통로(lane)를 쓴다(연출일 뿐, 누르는 데
         끼어들지 않는다). */
    var wideCrowd = [];
    var widePeople = DATA.widePeople || [];
    var CROWD_N = DATA.wideCrowdCount || 34;
    var WALK_N = 20;
    for (var ci0 = 0; ci0 < CROWD_N; ci0 += 1) {
      var p = widePeople[ci0 % widePeople.length];
      if (!p) break;
      var el = make("div", "mkt3d-actor mkt3d-crowd-person");
      el.hidden = true;
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.dataset.src = p.img;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      wideCrowd.push({el: el, img: img, data: p, x: 0, y: 0, lane: null});
    }

    var WIDE_LANE_IDS = ["left", "right", "bottom", "cross-1", "cross-2", "toplink", "back", "stem"];
    var wideWalkers = [];
    for (var wi0 = 0; wi0 < WALK_N; wi0 += 1) {
      var pw = widePeople[wi0 % widePeople.length];
      if (!pw) break;
      var el = make("div", "mkt3d-actor mkt3d-passer");
      el.hidden = true;
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-actor-shadow"));
      var img = make("img", "mkt3d-merchant-img");
      img.dataset.src = pw.img;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      var laneId = WIDE_LANE_IDS[wi0 % WIDE_LANE_IDS.length];
      var l0 = LANES[laneId];
      var f0 = 0.1 + 0.8 * ((wi0 * 0.29) % 1);
      var pt0 = l0 ? lanePoint(l0, f0 * l0.len) : [0, 900];
      var obj = {
        el: el, img: img, wide: true, laneId: laneId, f: f0,
        x: pt0[0], y: pt0[1], face: 1, dir: wi0 % 2 ? -1 : 1, pause: 0,
        data: {stature: pw.h || 1, speed: 28 + (wi0 % 6) * 4, a: .04, b: .96, wide: true},
      };
      passers.push(obj);
      wideWalkers.push(obj);
    }

    /* ── 넓은 화면 소품 — 뻥튀기·평상·수조·상자 더미 등 바닥 잡동사니 ───── */
    var widePropEls = [];
    (DATA.wideProps || []).forEach(function (def) {
      var copies = def.n || 2;
      for (var i = 0; i < copies; i += 1) {
        var defLazy = {};
        for (var dk in def) {
          if (Object.prototype.hasOwnProperty.call(def, dk)) defLazy[dk] = def[dk];
        }
        defLazy.lazy = true;
        var el = propNode(defLazy);
        if (!el) continue;
        el.hidden = true;
        el.classList.add("is-wide-prop");
        el.setAttribute("aria-hidden", "true");
        world.appendChild(el);
        widePropEls.push({el: el, def: def});
      }
    });

    /* ── 화물트럭·냉동탑차 — 맨 위 입구 통로를 가끔 지나간다 ────────────── */
    var truckEls = (DATA.trucks || []).map(function (t) {
      var el = make("div", "mkt3d-truck");
      el.hidden = true;
      el.setAttribute("aria-hidden", "true");
      el.appendChild(make("div", "mkt3d-truck-shadow"));
      var img = make("img", "mkt3d-truck-img");
      img.src = t.img;
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      world.appendChild(el);
      return {el: el, img: img, data: t};
    });

    /* ── 고양이·강아지 — 3D 카툰 스프라이트 ────────────────────────────────
       도형으로 그리던 2D 캔버스를 걷어내고, 시장 매대·행인과 같은 화풍의
       3D 카툰 그림을 얹는다. 좌우 반전·걷기 바운스·멈출 때 숨쉬기는 CSS
       애니메이션으로 처리한다.
       고양이 둘(치즈태비·크림 삼색)과 강아지 둘(코기·하얀 비숑)이 각기 다른
       통행로를 천천히 오간다 — 2026-12-14 품종 하나씩 더. */
    var PETS = {
      cat:  {img: "assets/market/pet-cat.webp",   speed: 34, rest: 1.6, scale: .94},
      cat2: {img: "assets/market/pet-cat-2.webp", speed: 30, rest: 1.9, scale: .94},
      dog:  {img: "assets/market/pet-dog.webp",   speed: 45, rest: 1.1, scale: 1},
      dog2: {img: "assets/market/pet-dog-2.webp", speed: 39, rest: 1.4, scale: 1}
    };
    function makePet(kind, lane, f, dir) {
      var def = PETS[kind];
      var el = make("div", "mkt-pet mkt-pet-" + kind);
      el.setAttribute("aria-hidden", "true");
      var shadow = make("div", "mkt-pet-shadow");
      var body = make("div", "mkt-pet-body");
      var img = make("img", "mkt-pet-img");
      img.src = def.img;
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      body.appendChild(img);
      el.appendChild(shadow);
      el.appendChild(body);
      world.appendChild(el);
      var cat = kind === "cat" || kind === "cat2";
      var pet = {el: el, body: body, img: img, lane: lane, f: f, dir: dir, kind: kind,
        speed: def.speed, pause: 0, cat: cat, moving: false,
        w: el.offsetWidth || (cat ? 33 : 38), h: el.offsetHeight || (cat ? 31 : 36)};
      return pet;
    }
    /* 통행로가 넷이라 서로 마주치지 않고 각자 다른 길을 오간다 */
    var pets=[makePet("cat","bottom",.36,1),makePet("dog","cross-2",.71,-1),
      makePet("cat2","toplink",.62,-1),makePet("dog2","cross-1",.30,1)];
    function stepPets(dt) {
      pets.forEach(function(p) {
        var lane=LANES[p.lane];
        if (!lane || !lane.len) {p.el.hidden=true;return;}
        var span=Math.min(.41,205/lane.len);
        var lo=.5-span, hi=.5+span;
        var moving=false;
        if (p.pause>0) p.pause=Math.max(0,p.pause-dt);
        else if (!reduceMotion.matches && dt) {
          moving=true;
          p.f+=p.dir*dt*p.speed/lane.len;
          if (p.f>=hi || p.f<=lo) {
            p.dir=p.f>=hi?-1:1;
            p.pause=PETS[p.kind].rest;
          }
        }
        p.f=clamp(p.f,lo,hi);
        /* 애니메이션은 상태가 바뀔 때만 건드린다 (매 프레임 class 조작 금지) */
        if (p.moving!==moving) {p.moving=moving;p.el.classList.toggle("is-walk",moving);}
        var pt=lanePoint(lane,p.f*lane.len), x=sx(pt[0]),y=sy(pt[1]);
        var off=view.follow && outside(x,y,42);
        if (p.el.hidden!==off) p.el.hidden=off;
        if (off) return;
        var scale=depthScale(pt[1])*PETS[p.kind].scale;
        p.el.style.transform="translate3d("+(x-p.w/2).toFixed(1)+"px,"+(y-p.h).toFixed(1)+"px,0) scale("+
          (scale*p.dir).toFixed(3)+","+scale.toFixed(3)+")";
        p.el.style.zIndex=100+Math.round(pt[1]/4);
      });
    }

    var elapsedPassers = 0;
    var speakers = [], activeSpeaker = null, pinned = null, nextCheck = 0;
    var bubble = make("div", "mkt3d-crowd");
    bubble.hidden = true;
    bubbles.appendChild(bubble);
    function registerSpeaker(p) {
      speakers.push(p);
      p.el.style.pointerEvents = "auto";
      p.el.addEventListener("pointerdown", function (event) {
        event.stopPropagation();
        if (distance2(p) <= 72 * 72 && !currentShop) {
          pinned = p;
          showSpeaker(p);
        }
      });
    }
    passers.concat(browsers, wideCrowd).forEach(registerSpeaker);
    nodes.forEach(function (n) {
      var p = {el:n.merchant, img:n.merchantImg, shop:n.shop};
      shopNodes[n.shop.id].speaker = p;
      registerSpeaker(p);
    });
    propEls.forEach(function (p) {
      if (p.data.t === "person") registerSpeaker(p);
    });

    /* ── 등불 줄·만국기 ───────────────────────────────────── */
    var flagColors = ["#d8452f", "#e8b64a", "#3f7d9e", "#4f8a3f", "#d8763f"];
    var wires = [];

    /* ── 장부(구매 목록) ───────────────────────────────────── */
    var sheet = make("div", "mkt-sheet");
    sheet.hidden = true;
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "상점 장부");
    var sheetClose = make("button", "mkt-sheet-close", "\u00d7");
    sheetClose.type = "button";
    sheetClose.setAttribute("aria-label", "장부 닫기");
    /* 2026-12-25 현민 님 "내가 살 물건 누르면 좌측에 매대 사장님 가이드 캐릭처럼 나와서
       시장의 사장님 말투로 말거는 장면 넣어줘" — 장부 위 왼쪽에 그 매대 사장님 전신 SD 가
       가이드 캐릭터처럼 크게 서고, 장부 안 대사 줄(말풍선)이 그 사장님 말이다. */
    var vendor = make("div", "mkt-vendor");
    vendor.setAttribute("aria-hidden", "true");
    var vendorImg = make("img", "mkt-vendor-img");
    vendorImg.alt = "";
    vendorImg.decoding = "async";
    vendor.appendChild(vendorImg);
    var vendorTimer = 0;
    var sheetTop = make("div", "mkt-sheet-top");
    var sheetFace = make("img", "mkt-sheet-face");
    sheetFace.alt = "";
    var sheetWho = make("div", "mkt-sheet-who");
    var sheetShop = make("b", "mkt-sheet-shop");
    var sheetMerchant = make("small", "mkt-sheet-merchant");
    sheetWho.appendChild(sheetShop);
    sheetWho.appendChild(sheetMerchant);
    sheetTop.appendChild(sheetFace);
    sheetTop.appendChild(sheetWho);
    var sheetLine = make("p", "mkt-sheet-line");
    /* 행사 좌판일 때만 보이는 띠 — 오늘의 행사 · 20% 특가 */
    var sheetDeal = make("div", "mkt-deal-chip");
    sheetDeal.hidden = true;
    /* 2026-12-25 현민 님 — 흥정 성공한 매대에 붙는 `흥정 -10%` 배지 */
    var sheetHaggle = make("span", "mkt-haggle-chip", "흥정 -10%");
    sheetHaggle.hidden = true;
    var buyRow = make("div", "mkt-buy");
    var itemBox = make("div", "mkt-item");
    var itemIcon = make("span", "mkt-ico");
    var itemText = make("div", "mkt-item-text");
    var itemName = make("b", "mkt-item-name");
    var itemPrice = make("small", "mkt-item-price");
    itemText.appendChild(itemName);
    itemText.appendChild(itemPrice);
    itemBox.appendChild(itemIcon);
    itemBox.appendChild(itemText);
    /* 2026-12-25 현민 님 — "1개씩 구매 가능하게 1개씩 구매 눌르면 위에 1개2개3개 이렇게 갯수 바뀌어서
       내가 원하는 개수만큼 살수 있게": 고정 1/10/50 선택 대신 누적 가산 방식으로 바꿨다.
       · 품목 정보 오른쪽에 [-] 3개 [+] 스테퍼와 작은 '보유 N개'·'1개로 초기화'
       · 아래 [+1개] [+10개] [+50개] 는 누를 때마다 선택 수량에 더한다(오늘 매대 재고까지만).
       · 아래 [구매 · 총액] 은 qty × 단가(특가·흥정 반영) — 누를 때만 사고, 사면 수량은 다시 1개로 돌아간다. */
    var qtyBox = make("div", "mkt-qty");
    var qtyStepper = make("div", "mkt-qty-step");
    var qtyMinus = make("button", "mkt-qty-btn mkt-qty-minus", "\u2212");
    qtyMinus.type = "button";
    qtyMinus.setAttribute("aria-label", "1개 빼기");
    var qtyValue = make("b", "mkt-qty-num", "1개");
    qtyValue.setAttribute("aria-live", "polite");
    var qtyPlus = make("button", "mkt-qty-btn mkt-qty-plus", "+");
    qtyPlus.type = "button";
    qtyPlus.setAttribute("aria-label", "1개 더하기");
    qtyStepper.appendChild(qtyMinus);
    qtyStepper.appendChild(qtyValue);
    qtyStepper.appendChild(qtyPlus);
    var qtyMeta = make("div", "mkt-qty-meta");
    var heldWrap = make("span", "mkt-held");
    heldWrap.appendChild(document.createTextNode("보유 "));
    var heldValue = make("b", "", "0개");
    heldWrap.appendChild(heldValue);
    var qtyReset = make("button", "mkt-qty-reset", "1개로 초기화");
    qtyReset.type = "button";
    qtyMeta.appendChild(heldWrap);
    qtyMeta.appendChild(qtyReset);
    qtyBox.appendChild(qtyStepper);
    qtyBox.appendChild(qtyMeta);
    itemBox.appendChild(qtyBox);
    /* 2027-01-01 현민 님 — "채소 과일 개수 선택창 위에 내가 가진 작물 몇개인지 수량이랑 선택 그리고
       같은 매장이면 판매할수 있게 판매버튼도 만들어줘": 개수 선택창(itemBox) 바로 위에
       내 보유 작물 패널(작물 칩 · 선택 · 수량 스테퍼 · 전체 · 예상 금액 · [판매])을 둔다.
       채소·과일 계열 좌판(item "veg")에서만 보이고, 작물 전담 좌판(crop)에서는 그 작물만 보여 준다. */
    var cropPanel = make("div", "mkt-crops");
    cropPanel.hidden = true;
    cropPanel.setAttribute("role", "group");
    cropPanel.setAttribute("aria-label", "내 보유 작물 판매");
    var cropHead = make("div", "mkt-crops-head");
    var cropTitle = make("span", "mkt-crops-title", "내 보유 작물");
    var cropTotal = make("b", "mkt-crops-total", "총 0개");
    cropHead.appendChild(cropTitle);
    cropHead.appendChild(cropTotal);
    var cropChips = make("div", "mkt-crops-chips");
    var cropEmpty = make("p", "mkt-crops-empty", "보유 중인 작물이 없어요");
    cropEmpty.hidden = true;
    var cropPick = make("div", "mkt-crops-pick");
    var cropPickName = make("b", "mkt-crops-pick-name", "");
    var cropMinus = make("button", "mkt-crops-step mkt-crops-minus", "\u2212");
    cropMinus.type = "button";
    cropMinus.setAttribute("aria-label", "판매 수량 1개 빼기");
    var cropQtyEl = make("b", "mkt-crops-qty", "1개");
    cropQtyEl.setAttribute("aria-live", "polite");
    var cropPlus = make("button", "mkt-crops-step mkt-crops-plus", "+");
    cropPlus.type = "button";
    cropPlus.setAttribute("aria-label", "판매 수량 1개 더하기");
    var cropAll = make("button", "mkt-crops-all", "전체");
    cropAll.type = "button";
    var cropAmount = make("span", "mkt-crops-amount", "");
    var cropSell = make("button", "mkt-crops-sell", "판매");
    cropSell.type = "button";
    cropPick.appendChild(cropPickName);
    cropPick.appendChild(cropMinus);
    cropPick.appendChild(cropQtyEl);
    cropPick.appendChild(cropPlus);
    cropPick.appendChild(cropAll);
    cropPick.appendChild(cropAmount);
    cropPick.appendChild(cropSell);
    /* 2027-01-02 현민 님 — "전부 한 번에 팔 수 있는 버튼도 넣어 줘." · "어. 그렇지."
       보유한 텃밭 작물 6종을 한 번에 파는 [전부 팔기]. 누르면 받을 총금액을 보여 주고
       확인([네, 전부 팔기]) 뒤 전량 판매한다. 채소·과일 좌판에서만 보이고 작물 전담 좌판에서는 숨긴다. */
    var cropSellAll = make("button", "mkt-crops-sellall", "전부 팔기");
    cropSellAll.type = "button";
    var cropConfirm = make("div", "mkt-crops-confirm");
    cropConfirm.hidden = true;
    cropConfirm.setAttribute("role", "group");
    cropConfirm.setAttribute("aria-label", "작물 전부 팔기 확인");
    var cropConfirmText = make("span", "mkt-crops-confirm-text", "");
    var cropConfirmCancel = make("button", "mkt-crops-confirm-cancel", "취소");
    cropConfirmCancel.type = "button";
    var cropConfirmOk = make("button", "mkt-crops-confirm-ok", "네, 전부 팔기");
    cropConfirmOk.type = "button";
    cropConfirm.appendChild(cropConfirmText);
    cropConfirm.appendChild(cropConfirmCancel);
    cropConfirm.appendChild(cropConfirmOk);
    cropPanel.appendChild(cropHead);
    cropPanel.appendChild(cropChips);
    cropPanel.appendChild(cropEmpty);
    cropPanel.appendChild(cropPick);
    cropPanel.appendChild(cropSellAll);
    cropPanel.appendChild(cropConfirm);

    /* ── 시장에서 산 식자재 되팔기 (2027-01-02 현민 님) ──────────────────────
       "이 산 가격에 손해는 봐야겠지. 60%로 팔 수 있게." → "70%? 판매 때는 70%로 하자."
       식자재 좌판(shop.item === key)마다 그 품목을 산 만큼을 매입가의 70%에 되판다.
       받을 금액 = 되팔기 단가(표 매입가의 70%) × 수량 — 근거 문구를 함께 보여 준다. */
    var resellPanel = make("div", "mkt-resell");
    resellPanel.hidden = true;
    resellPanel.setAttribute("role", "group");
    resellPanel.setAttribute("aria-label", "산 식자재 되팔기");
    var resellHead = make("div", "mkt-resell-head");
    var resellTitle = make("span", "mkt-resell-title", "되팔기");
    var resellHeld = make("b", "mkt-resell-held", "가진 것 0개");
    resellHead.appendChild(resellTitle);
    resellHead.appendChild(resellHeld);
    var resellPick = make("div", "mkt-resell-pick");
    var resellMinus = make("button", "mkt-resell-step mkt-resell-minus", "\u2212");
    resellMinus.type = "button";
    resellMinus.setAttribute("aria-label", "되팔 수량 1개 빼기");
    var resellQtyEl = make("b", "mkt-resell-qty", "1개");
    resellQtyEl.setAttribute("aria-live", "polite");
    var resellPlus = make("button", "mkt-resell-step mkt-resell-plus", "+");
    resellPlus.type = "button";
    resellPlus.setAttribute("aria-label", "되팔 수량 1개 더하기");
    var resellAll = make("button", "mkt-resell-all", "전체");
    resellAll.type = "button";
    var resellSell = make("button", "mkt-resell-sell", "판매");
    resellSell.type = "button";
    resellPick.appendChild(resellMinus);
    resellPick.appendChild(resellQtyEl);
    resellPick.appendChild(resellPlus);
    resellPick.appendChild(resellAll);
    resellPick.appendChild(resellSell);
    var resellAmount = make("p", "mkt-resell-amount", "받을 금액 0원 · 매입가의 70%");
    resellAmount.setAttribute("aria-live", "polite");
    resellPanel.appendChild(resellHead);
    resellPanel.appendChild(resellPick);
    resellPanel.appendChild(resellAmount);
    buyRow.appendChild(cropPanel);
    buyRow.appendChild(resellPanel);
    buyRow.appendChild(itemBox);
    /* 누적 가산 버튼 — 누를 때마다 qty 가 +1 / +10 / +50 (구매 안 됨, 오늘 매대 재고까지) */
    var packRow = make("div", "mkt-packs");
    var packButtons = [];
    [1, 10, 50].forEach(function (pack) {
      var b = make("button", "mkt-pack is-add");
      b.type = "button";
      b.dataset.pack = String(pack);
      var big = make("b", "", "+" + pack + "개");
      var small = make("small", "");
      b.appendChild(big);
      b.appendChild(small);
      packRow.appendChild(b);
      packButtons.push(b);
    });
    buyRow.appendChild(packRow);
    /* 2026-12-25 현민 님 "시장 물건구매할때 아래 구매버튼 만들어서 위에서 개수 선택하고 구매할수 있게"
       — 위 [+1개][+10개][+50개] 는 수량만 바꾸고, 아래 폭 넓은 [구매 · 총액] 을 눌러야 실제로 산다. */
    var buyBtn = make("button", "mkt-buy-go");
    buyBtn.type = "button";
    buyBtn.textContent = "구매";
    buyRow.appendChild(buyBtn);
    var selectedQty = 1;   /* 기본 1개 · 시장 안에서는 직전에 고른 개수를 유지한다 */
    var sheetFoot = make("div", "mkt-sheet-foot");
    var footStock = make("span", "mkt-stock");
    var footCash = make("span", "mkt-cash");
    sheetFoot.appendChild(footStock);
    sheetFoot.appendChild(footCash);
    var sheetNote = make("p", "mkt-sheet-note");
    sheetNote.setAttribute("role", "status");
    var talkBtn = make("button", "mkt-talk", "시장 사장님과의 대화");
    talkBtn.type = "button";
    sheet.appendChild(vendor);
    sheet.appendChild(sheetClose);
    sheet.appendChild(sheetTop);
    sheet.appendChild(sheetDeal);
    sheet.appendChild(sheetHaggle);
    sheet.appendChild(sheetLine);
    sheet.appendChild(buyRow);
    var sheetLast = make("div", "mkt-sheet-last");
    sheetLast.appendChild(sheetNote);
    sheetLast.appendChild(talkBtn);
    sheet.appendChild(sheetFoot);
    sheet.appendChild(sheetLast);
    stage.appendChild(sheet);

    /* ── 장보기 목록 — 우측 위 접이식 패널 ─────────────────────
       2026-12-13 (현민 님) "우측 위에는 장보기 목록 떠서 장터에서 파는 물건들 아래로 쭉
       나열해 주고 그항목 누르면 캐릭터가 구매할수 있는 상점으로 가게 해줘 장보기 목록은
       일정시간 지나면 메인의 메뉴처럼 위로 접혀 올라라게 해줘 누르면 다시 펼쳐지고"
       · 오늘 시장에 나온 품목을 위에서 아래로 늘어놓는다(재고·특가 배지 함께).
       · 줄을 누르면 그 물건을 파는 좌판으로 걸어가 도착하면 장부가 열린다.
         같은 품목을 여러 곳에서 팔면 오늘의 특가 좌판을 먼저, 없으면 가장 가까운 곳.
       · 손대지 않고 4.6초가 지나면 메인 메뉴처럼 위로 접히고 작은 버튼만 남는다. */
    var listPanel = make("div", "mkt-list");
    listPanel.setAttribute("role", "region");
    listPanel.setAttribute("aria-label", "장보기 목록");
    var listHead = make("button", "mkt-list-head");
    listHead.type = "button";
    listHead.setAttribute("aria-expanded", "true");
    listHead.innerHTML = '<span class="ic">\uD83D\uDED2</span><span class="tx">장보기 목록</span>'
      + '<i class="chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      + 'stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 14.5 12 8.5l6.5 6"/></svg></i>';
    var listBody = make("div", "mkt-list-body");
    listPanel.appendChild(listHead);
    listPanel.appendChild(listBody);
    stage.appendChild(listPanel);

    var listOpen = true;
    var listTimer = 0;
    setListOpen(true);
    function setListOpen(open) {
      listOpen = !!open;
      listPanel.classList.toggle("is-open", listOpen);
      listHead.setAttribute("aria-expanded", listOpen ? "true" : "false");
      listHead.setAttribute("aria-label", listOpen ? "장보기 목록 접기" : "장보기 목록 펼치기");
    }
    function armListAutoHide() {
      clearTimeout(listTimer);
      listTimer = setTimeout(function () {
        if (listOpen) setListOpen(false);
      }, 4600);
    }
    listHead.addEventListener("click", function (ev) {
      ev.stopPropagation();
      setListOpen(!listOpen);
      if (listOpen) armListAutoHide();
      else clearTimeout(listTimer);
    });
    listBody.addEventListener("pointerdown", function (ev) {
      ev.stopPropagation();
      armListAutoHide();
    });
    listBody.addEventListener("scroll", function () { armListAutoHide(); });
    listHead.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });

    var listRows = [];
    function sellerFor(item) {
      var sellers = spots.filter(function (sp) { return sp.shop.item === item.key; });
      if (!sellers.length) return null;
      var deal = sellers.filter(function (sp) { return !!dealOf(sp.shop); })[0];
      if (deal) return deal;
      var best = sellers[0], bestD = 1e9;
      sellers.forEach(function (sp) {
        var d = Math.hypot(me.x - sp.x, me.y - sp.y);
        if (d < bestD) { bestD = d; best = sp; }
      });
      return best;
    }
    function buildList() {
      listBody.innerHTML = "";
      listRows = [];
      items.forEach(function (item) {
        var sellers = spots.filter(function (sp) { return sp.shop.item === item.key; });
        if (!sellers.length) return;
        var row = make("button", "mkt-list-row");
        row.type = "button";
        row.dataset.item = item.key;
        if (questItems.indexOf(item.key) >= 0) row.classList.add("is-qpulse");
        var ico = make("span", "mkt-list-ico");
        ico.setAttribute("aria-hidden", "true");
        var txt = make("span", "mkt-list-tx");
        var b = make("b", "", item.name);
        var small = make("small", "");
        txt.appendChild(b);
        txt.appendChild(small);
        var badge = make("em", "mkt-list-deal");
        badge.hidden = true;
        row.appendChild(ico);
        row.appendChild(txt);
        row.appendChild(badge);
        row.addEventListener("click", function (ev) {
          ev.stopPropagation();
          pickFromList(item.key);
        });
        listBody.appendChild(row);
        listRows.push({el: row, item: item, small: small, badge: badge});
      });
      refreshList();
    }
    function refreshList() {
      if (!listRows.length) return;
      listRows.forEach(function (r) {
        var item = r.item;
        var sellers = spots.filter(function (sp) { return sp.shop.item === item.key; });
        if (!sellers.length) { r.el.hidden = true; return; }
        r.el.classList.toggle("is-qpulse", questItems.indexOf(item.key) >= 0);
        r.el.hidden = false;
        var deal = null;
        sellers.forEach(function (sp) { var d = dealOf(sp.shop); if (d) deal = d; });
        var target = sellerFor(item);
        r.el.dataset.shop = target ? target.shop.id : "";
        var stock = Number((ctx.pantryOf ? ctx.pantryOf()[item.key] : 0)) || 0;
        var unit = deal ? deal.unit : item.unit;
        var price = ctx.formatWon(unit);
        r.small.textContent = price + " \u00b7 \ud83d\udce6 " + stock + " \uac1c";
        r.badge.hidden = !deal;
        if (deal) {
          r.badge.textContent = "-" + deal.rate + "%";
          r.el.classList.add("is-deal");
        } else {
          r.el.classList.remove("is-deal");
        }
      });
    }
    /* 목록에서 한 줄을 누르면 — 그 물건을 파는 좌판으로 걸어가 장부를 연다 */
    function pickFromList(key) {
      var item = null;
      for (var i = 0; i < items.length; i += 1) if (items[i].key === key) item = items[i];
      if (!item) return;
      var sp = sellerFor(item);
      if (!sp) return;
      armListAutoHide();
      setListOpen(false);
      hint.classList.add("is-gone");
      goToShop(sp.shop);
    }

    /* ── 좌표 ─────────────────────────────────────────────── */
    function sx(x) { return view.cx + x; }             /* 세계 x → 디자인 x */
    function sy(y) { return Y0 + y * D.k; }            /* 세계 깊이 → 디자인 y */

    function place(el, x, y) {
      el.style.left = sx(x) + "px";
      el.style.top = sy(y) + "px";
    }

    /* ── 배치 ─────────────────────────────────────────────── */
    /* 넓은 화면 좌판 열 — legX 바깥으로 WIDE.pitch 씩, 화면 폭에 드는 만큼.
       좌판 폭(100)보다 조금 넓은 118 간격이라 천막이 거의 닿을 만큼 빽빽하다. */
    function wideColumns() {
      if (!view.isWide) return [];
      var half = view.camW / 2;
      var pitch = WIDE.pitch || 118;
      var maxCols = WIDE.maxCols || 4;
      var out = [];
      for (var k = 1; k <= maxCols; k += 1) {
        var x = view.legX + pitch * k;
        if (x > half - 20) break;
        out.push(x);
      }
      return out;
    }

    function computeSpots() {
      var out = [];
      var legX = view.legX;
      var nBack = view.back;
      /* 화면에 붙은 조작 UI 밑으로 이름표가 들어갈 자리인가 */
      function uiClash(x, y, w) {
        var u = view.ui || [];
        if (!u.length) return false;
        var cx = sx(x), cy = sy(y);
        var x0 = cx - w * 0.6, x1 = cx + w * 0.6;
        var y0 = cy - w * 0.74 - 16, y1 = cy + 6;
        for (var i = 0; i < u.length; i += 1) {
          var r = u[i];
          if (x1 > r.x0 && x0 < r.x1 && y1 > r.y0 && y0 < r.y1) return true;
        }
        return false;
      }
      var row = [];
      if (nBack >= 5) row = [-legX, -legX / 2, 0, legX / 2, legX];
      else row = [-legX, 0, legX];
      row.forEach(function (x, i) {
        if (backShops[i]) out.push({shop: backShops[i], x: x, y: P.backY, side: "back"});
      });
      P.legY.forEach(function (y, i) {
        if (leftShops[i]) out.push({shop: leftShops[i], x: -legX, y: y, side: "left"});
        if (rightShops[i]) out.push({shop: rightShops[i], x: legX, y: y, side: "right"});
      });
      P.islandY.forEach(function (y, i) {
        if (islandShops[i]) out.push({shop: islandShops[i], x: 0, y: y, side: "island"});
      });
      /* 넓은 화면 — 가운데 오솔길 양옆에 낮은 매대를 세워 가운데 바닥을 채운다 */
      if (view.isWide && WIDE_COUNTERS.length) {
        var cq = 0;
        P.islandY.forEach(function (y) {
          [-1, 1].forEach(function (sgn) {
            var md = WIDE_COUNTERS[cq++];
            if (!md) return;
            out.push({shop: md, x: sgn * 154, y: y, side: "island"});
          });
        });
      }

      /* 넓은 화면 — 뒤 줄을 양옆으로 이어 붙이고, 좌·우에 좌판 열을 더 세운다.
         자리가 남으면 다음 좌판이 들어가고, 모자라면 그 자리는 소품·사람이 채운다. */
      var cols = wideColumns();
      if (cols.length) {
        var q = 0;
        function take() { return WIDE_SHOPS[q++] || null; }
        cols.forEach(function (x) {
          [-1, 1].forEach(function (sgn) {
            if (uiClash(sgn * x, P.backY, D.stallWidth)) return;
            var shop = take();
            if (shop) out.push({shop: shop, x: sgn * x, y: P.backY, side: "back"});
          });
        });
        cols.forEach(function (x, ci) {
          (WIDE.rows || P.legY).forEach(function (y, ri) {
            /* 줄마다 조금씩 어긋나게 — 천막이 한 줄로 반듯하게 늘어서지 않게 */
            var yy = y + (ci % 2 ? 30 : 0) + (ri === 1 ? 6 : 0);
            [-1, 1].forEach(function (sgn) {
              if (uiClash(sgn * x, yy, D.stallWidth)) return;
              var shop = take();
              if (shop) out.push({shop: shop, x: sgn * x, y: yy, side: sgn < 0 ? "left" : "right"});
            });
          });
        });
      }

      /* 바닥 외곽 띠 — 세로는 data 의 x·y 그대로.
         넓은 화면에서는 앞줄 노점(기존 7곳 + 넓은 화면 전용)을 화면 폭 전체에
         걸쳐 늘어놓는다 — 가운데일수록 조금 앞(아래)으로 와 자연스러운 호를 그린다. */
      if (!view.isWide) {
        rimShops.forEach(function (shop) {
          out.push({shop: shop, x: shop.x * view.rimK, y: shop.y, side: "rim"});
        });
      } else {
        var rimAll = rimShops.filter(function (s) { return !s.crop; }).concat(WIDE_RIM);
        var span = view.camW / 2 - 62;
        rimAll.forEach(function (shop, i) {
          var t = rimAll.length > 1 ? i / (rimAll.length - 1) : 0.5;
          var x = -span + 2 * span * t;
          /* 시장 입구 — 바닥 아래 가운데는 사장이 들어오는 자리라 비워 둔다 */
          if (Math.abs(x) < 74) return;
          var arc = 1 - Math.abs(x) / Math.max(1, span);
          var y = 906 + 146 * arc + (i % 2 ? -14 : 14);
          if (uiClash(x, y, shop.w || D.stallWidth)) return;
          out.push({shop: shop, x: x, y: y, side: "rim"});
        });
      }
      return out;
    }

    function depthScale(y) { return 0.8 + 0.34 * clamp(y / D.depth, 0, 1); }

    /* ── 길(lane) — 데이터의 좌표를 화면 폭에 맞춰 늘리고, 걷는 자리를 잴 수 있게 ── */
    function buildLanes() {
      var k = view.rimK || 1;
      var out = {};
      function addLane(id, w, pts) {
        var cum = [0], total = 0;
        for (var i = 1; i < pts.length; i += 1) {
          total += Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2));
          cum.push(total);
        }
        out[id] = {id: id, w: w, pts: pts, cum: cum, len: total};
      }
      (DATA.lanes || []).forEach(function (l) {
        var pts = l.pts.map(function (q) { return [q[0] * k, q[1]]; });
        /* 화면이 넓어 x 만 늘리면 길이 곧게 펴져 격자처럼 보인다 —
           길이 자기 평균 깊이에서 흔들리는 폭도 같이 키워 곡선을 지킨다. */
        var avg = 0;
        for (var a = 0; a < pts.length; a += 1) avg += pts[a][1];
        avg /= pts.length;
        var yk = Math.min(1.95, Math.max(1, k));
        pts = pts.map(function (q2) { return [q2[0], avg + (q2[1] - avg) * yk]; });
        addLane(l.id, l.w, pts);
      });

      /* 넓은 화면 — 좌판 열 사이 오솔길과 좌판 줄 사이 가로지르는 길을 더 깐다.
         화면이 넓어진 만큼 길도 끊기지 않고 이어져야 빈 바닥이 안 보인다. */
      if (view.isWide) {
        var cols = wideColumns();
        var pitch = WIDE.pitch || 118;
        cols.forEach(function (x, ci) {
          var ax = x - pitch / 2;
          [-1, 1].forEach(function (sgn) {
            var pts = [];
            for (var y = 252; y <= 1002; y += 50) {
              pts.push([sgn * (ax + Math.sin(y * 0.019 + ci * 1.7) * 5), y]);
            }
            addLane("wa-" + ci + (sgn > 0 ? "r" : "l"), 30 - (ci % 2) * 3, pts);
          });
        });
        /* 좌판 줄 사이를 가로지르는 길 — 직각이 아니라 살짝 처지는 곡선 */
        var span = view.camW / 2 - 64;
        [444, 664, 884].forEach(function (y0, i) {
          var pts = [];
          for (var t = -1; t <= 1.0001; t += 0.1) {
            pts.push([t * span, y0 - Math.cos(t * 3.1) * 11 + Math.sin(t * 1.7 + i) * 5]);
          }
          addLane("wx-" + i, 24 + (i % 2) * 3, pts);
        });
      }
      return out;
    }
    function lanePoint(lane, s) {
      var c = lane.cum;
      if (!(s > 0)) return lane.pts[0];
      for (var i = 1; i < c.length; i += 1) {
        if (s <= c[i]) {
          var seg = c[i] - c[i - 1];
          var t = seg > 0.0001 ? (s - c[i - 1]) / seg : 0;
          var a = lane.pts[i - 1], b = lane.pts[i];
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
      }
      return lane.pts[lane.pts.length - 1];
    }

    function spotOf(id) {
      for (var i = 0; i < spots.length; i += 1) if (spots[i].shop.id === id) return spots[i];
      return null;
    }
    /* 좌판 그림의 꼭대기(디자인 y) — 그림이 아직 안 받아졌으면 그림 비율로 어림한다 */
    function artTop(sp) {
      var node = shopNodes[sp.shop.id];
      var art = node && node.el.querySelector(sp.shop.counter ? ".mkt3d-counter-art" : ".mkt3d-stall-art");
      var ar = (art && art.naturalWidth) ? art.naturalHeight / art.naturalWidth : 0.66;
      var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
      return sy(sp.y) - w * Math.max(ar, sp.shop.counter ? 0.5 : 0.62);
    }

    // Keep the layout scale separate from the landscape camera zoom.
    var mini = make("canvas", "mkt-mini");
    mini.setAttribute("aria-label", "시장 전체 지도 · 노란 점은 내 위치");
    mini.style.cssText = "position:absolute;left:9px;top:75px;pointer-events:none;z-index:12;border-radius:8px;border:1px solid #ffe6ad99;background:#211a17aa;opacity:.84";
    stage.appendChild(mini);
    var baseMap = document.createElement("canvas");
    var scenery = [], lastX, lastY, mapKey;
    function prepareView() {
      mini.hidden = !view.follow;
      scenery = [];
      lastX = lastY = -Infinity;
      mapKey = "";
      var moving = new Set([playerEl, secEl]);
      pets.forEach(function (p) { moving.add(p.el); });
      passers.concat(truckEls).forEach(function (p) { moving.add(p.el); });
      [world, flora, oh].forEach(function (layer) {
        Array.prototype.forEach.call(layer.children, function (el) {
          el.style.removeProperty("display");
          if (!view.follow || el.hidden || moving.has(el)) return;
          var x = parseFloat(el.style.left), y = parseFloat(el.style.top);
          if (Number.isFinite(x) && Number.isFinite(y))
            scenery.push({el:el, x:x, y:y, pad:layer === world ? 138 : 48, off:false});
        });
      });
      passers.forEach(function (p) { p.el.style.removeProperty("display"); p.off = false; });
      if (!view.follow) return;
      var w = clamp(view.w * .17, 84, 132);
      var h = clamp(w * view.depth / view.camW, 44, 78);
      mini.style.width = w + "px";
      mini.style.height = h + "px";
      baseMap.width = mini.width = Math.round(w * 2);
      baseMap.height = mini.height = Math.round(h * 2);
      var g = baseMap.getContext("2d");
      g.scale(mini.width / view.camW, mini.height / view.depth);
      spots.forEach(function (sp) {
        g.fillStyle = dealOf(sp.shop) ? "#ffac58" : "#efd6a9";
        g.fillRect(sx(sp.x)-32, sy(sp.y)-EXTRA-38, 64, 35);
      });
    }
    function outside(x, y, pad) {
      return x < view.x-pad || x > view.x+view.vw+pad ||
        y < EXTRA+view.y-pad || y > EXTRA+view.y+view.vh+pad;
    }
    function updateMini() {
      var a = mini.width / view.camW, b = mini.height / view.depth;
      var x = Math.round(sx(me.x)*a), y = Math.round((sy(me.y)-EXTRA)*b);
      var left = Math.round(view.x*a), top = Math.round(view.y*b);
      var key = [x,y,left,top].join(",");
      if (mapKey === key) return;
      mapKey = key;
      var g = mini.getContext("2d");
      g.clearRect(0,0,mini.width,mini.height);
      g.drawImage(baseMap,0,0);
      g.fillStyle = "#75e1de38";
      g.strokeStyle = "#aafffa";
      g.lineWidth = 2;
      g.fillRect(left,top,view.vw*a,view.vh*b);
      g.strokeRect(left,top,view.vw*a,view.vh*b);
      g.beginPath(); g.arc(x,y,6,0,Math.PI*2);
      g.fillStyle = "#ffef42"; g.fill();
      g.strokeStyle = "#42280e"; g.stroke();
    }
    function applyCam() {
      cam.style.transform = "translate3d(" + (-view.x*view.s) + "px," +
        (-view.y*view.s-view.lift) + "px,0) scale(" + view.s + ")";
    }
    function followPlayer(dt) {
      if (!view.follow) return;
      var tx = clamp(sx(me.x)-view.vw*(currentShop ? .29 : .5),0,view.camW-view.vw);
      var ty = clamp(sy(me.y)-EXTRA-view.vh*.66,0,view.depth-view.vh);
      var mix = !dt || reduceMotion.matches ? 1 : 1-Math.exp(-dt*13);
      function ease(from,to) { return Math.abs(from-to)<.25 ? to : from+(to-from)*mix; }
      if (!dt || tx !== view.x || ty !== view.y) {
        view.x = ease(view.x,tx);
        view.y = ease(view.y,ty);
        applyCam();
      }
      if (Math.abs(view.x-lastX)>16 || Math.abs(view.y-lastY)>16) {
        lastX = view.x; lastY = view.y;
        scenery.forEach(function (p) {
          var off = outside(p.x,p.y,p.pad);
          if (off !== p.off) { p.el.style.display = off ? "none" : ""; p.off = off; }
        });
      }
      updateMini();
    }

    /* ── 모래길 그리기 ─────────────────────────────────────────
       2026-12-13 (현민 님) "바닥 길좀 자연 스럽게 만들어줄수 있을까?"
       "바닥길이 너무 그냥 하얘 길같지가 않아"
       · 선을 긋지 않는다. 사람이 오래 밟고 다녀 다져진 흙길을, 폭이 조금씩 변하는
         리본(띠)으로 깔고 가장자리는 흐리게 풀어 바닥 흙·돌 질감이 그대로 비치게 한다.
       · 색은 흰 모래가 아니라 바닥과 어우러지는 연황토(#e6cca0~#d9b77c)로 낮추고,
         soft-light·screen 으로 아래 바닥 무늬를 살려 둔다 — 페인트·테이프처럼 뜨지 않게.
       · 진입로·오솔길마다 좌우로 미세하게 흔들리는 S자 곡선과 구간별 굵기 차이를 주고,
         좌판 앞에는 손님이 서서 밟은 옅은 자리를 따로 깐다. */
    function hashStr(s) {
      var h = 2166136261;
      for (var i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }
    /* -1..1 사이를 매끈하게 오르내리는 흔들림 — 길 폭과 가장자리 변화에 쓴다 */
    function wobble(seed) {
      return function (t) {
        return 0.46 * Math.sin(t * 5.3 + seed) + 0.3 * Math.sin(t * 11.9 + seed * 1.7)
          + 0.24 * Math.sin(t * 2.2 + seed * 0.6);
      };
    }
    /* 점들을 Catmull-Rom 곡선으로 이어 촘촘히 샘플링 — 직선·모서리가 남지 않는다 */
    function curvePoints(pts, step) {
      var n = pts.length, out = [];
      for (var i = 0; i < n - 1; i += 1) {
        var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
        var seg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        var cnt = Math.max(2, Math.round(seg / step));
        for (var j = 0; j < cnt; j += 1) {
          var t = j / cnt, t2 = t * t, t3 = t2 * t;
          out.push([
            0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
          ]);
        }
      }
      out.push([pts[n - 1][0], pts[n - 1][1]]);
      return out;
    }
    /* 폭이 변하는 리본(띠) — 가운데선에서 좌우로 밀어 낸 다각형 */
    function ribbon(pts, w, seed, amp) {
      var n = pts.length, left = [], right = [], hw = w / 2, noise = wobble(seed);
      amp = amp || 1;
      for (var i = 0; i < n; i += 1) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        var dx = b[0] - a[0], dy = b[1] - a[1];
        var len = Math.hypot(dx, dy) || 1;
        var nx = -dy / len, ny = dx / len;
        var t = i / (n - 1);
        /* 양 끝은 좁혀 흐릿하게 사라지고, 구간마다 굵기가 다르며 가장자리는 조금 거칠다 */
        var taper = Math.min(1, t / 0.06, (1 - t) / 0.08);
        taper = taper * taper * (3 - 2 * taper);
        var h = hw * (0.62 + 0.38 * taper + 0.24 * noise(t)) * amp;
        left.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
        right.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
      }
      var d = "M" + left[0][0].toFixed(1) + " " + left[0][1].toFixed(1);
      for (var i2 = 1; i2 < n; i2 += 1) d += "L" + left[i2][0].toFixed(1) + " " + left[i2][1].toFixed(1);
      for (var i3 = n - 1; i3 >= 0; i3 -= 1) d += "L" + right[i3][0].toFixed(1) + " " + right[i3][1].toFixed(1);
      return d + "Z";
    }

    var SVGNS = "http://www.w3.org/2000/svg";
    /* 층마다 SVG 한 장 — 섞임(mix-blend-mode)은 SVG 뿌리에 걸어야 아래 바닥과 섞인다.
       도형 하나에 걸면 그 SVG 안에서만 섞여 바닥 돌·흙 결이 비치지 않는다. */
    var WEAR = {
      halo: {w: 1.32, blur: 14, color: "#f1ddb4", alpha: 0.17, blend: "screen", amp: 1.12},
      base: {w: 1.0, blur: 5, color: "#e9d3ab", alpha: 0.29, blend: "normal", amp: 1},
      core: {w: 0.52, blur: 2.4, color: "#f9edd6", alpha: 0.24, blend: "screen", amp: 1},
      edge: {w: 1.0, blur: 3.4, color: "#7d5a2c", alpha: 0.30, blend: "multiply", amp: 1, stroke: 2.6},
    };

    function drawWear() {
      paths.innerHTML = "";
      if (!LANES || !Object.keys(LANES).length) return;
      var lanes = Object.keys(LANES).map(function (id) {
        var lane = LANES[id];
        lane.dpts = curvePoints(lane.pts.map(function (q) { return [sx(q[0]), sy(q[1])]; }), 8);
        lane.seed = (hashStr(id) % 1000) / 1000 * 6.283;
        return lane;
      });
      // Keep sampled lane points for decorations, use a single canvas in portrait and follow mode.
      if (view.follow || view.portrait) {
        var floor = document.createElement("canvas");
        floor.width = Math.ceil(view.camW);
        floor.height = Math.ceil(view.camH);
        floor.style.position = "absolute";
        floor.style.left = floor.style.top = "0";
        var ink = floor.getContext("2d");
        ink.lineJoin = ink.lineCap = "round";
        lanes.forEach(function (lane) {
          ink.beginPath();
          lane.dpts.forEach(function (pt,i) {
            if (i) ink.lineTo(pt[0],pt[1]); else ink.moveTo(pt[0],pt[1]);
          });
          ink.lineWidth = lane.w;
          ink.strokeStyle = "rgba(241,208,153,.18)";
          ink.stroke();
        });
        paths.appendChild(floor);
        return;
      }
      var seq = 0;
      function svgLayer(cls, blend, alpha) {
        seq += 1;
        var svg = document.createElementNS(SVGNS, "svg");
        svg.setAttribute("class", "mkt3d-lanes mkt3d-wear-" + cls);
        svg.setAttribute("width", String(Math.round(view.camW)));
        svg.setAttribute("height", String(Math.round(view.camH)));
        svg.setAttribute("viewBox", "0 0 " + view.camW + " " + view.camH);
        svg.setAttribute("aria-hidden", "true");
        svg.style.mixBlendMode = blend;
        svg.style.opacity = String(alpha);
        var defs = document.createElementNS(SVGNS, "defs");
        var p = "w" + seq + "-";
        defs.innerHTML = '<filter id="' + p + 'loose" x="-25%" y="-25%" width="150%" height="150%">'
          + '<feGaussianBlur stdDeviation="14"/></filter>'
          + '<filter id="' + p + 'mid" x="-25%" y="-25%" width="150%" height="150%">'
          + '<feGaussianBlur stdDeviation="5"/></filter>'
          + '<filter id="' + p + 'fine" x="-25%" y="-25%" width="150%" height="150%">'
          + '<feGaussianBlur stdDeviation="2.4"/></filter>'
          + '<filter id="' + p + 'pool" x="-60%" y="-60%" width="220%" height="220%">'
          + '<feGaussianBlur stdDeviation="9"/></filter>';
        svg.appendChild(defs);
        paths.appendChild(svg);
        return {el: svg, pfx: p};
      }
      function shape(L, tag, attrs) {
        var el = document.createElementNS(SVGNS, tag);
        for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]);
        L.el.appendChild(el);
        return el;
      }

      /* ① 넓고 흐린 바랜 자리 ② 다져진 흙 본줄기 ③ 가운데 옅게 밝은 핵 */
      ["halo", "base", "core", "edge"].forEach(function (key) {
        var cfg = WEAR[key];
        var L = svgLayer(key, cfg.blend, cfg.alpha);
        lanes.forEach(function (lane) {
          var attrs = {
            d: ribbon(lane.dpts, lane.w * cfg.w, lane.seed, cfg.amp || 1),
            filter: "url(#" + L.pfx + (cfg.blur > 8 ? "loose" : cfg.blur > 3.5 ? "mid" : "fine") + ")",
          };
          if (cfg.stroke) {
            attrs.fill = "none";
            attrs.stroke = cfg.color;
            attrs["stroke-width"] = String(cfg.stroke);
          } else {
            attrs.fill = cfg.color;
          }
          shape(L, "path", attrs);
        });
      });

      /* ④ 다져져 눌린 얼룩 · 좌판 앞에 손님이 서서 밟은 자리 · 입구 넓은 자리 */
      var marks = svgLayer("marks", "soft-light", 0.62);
      lanes.forEach(function (lane) {
        var pts = lane.dpts;
        var rnd = seeded(hashStr(lane.id) ^ 0x5bd1);
        var n = Math.max(3, Math.round(lane.len / 150));
        for (var m = 0; m < n; m += 1) {
          var at = 0.06 + rnd() * 0.88;
          var idx = Math.min(pts.length - 1, Math.round(at * (pts.length - 1)));
          var pt = pts[idx];
          var spread = (rnd() - 0.5) * lane.w * 0.7;
          var nxt = pts[Math.min(pts.length - 1, idx + 1)];
          var ang = Math.atan2(nxt[1] - pt[1], nxt[0] - pt[0]);
          var ox = Math.cos(ang + Math.PI / 2) * spread, oy = Math.sin(ang + Math.PI / 2) * spread;
          var e = shape(marks, "ellipse", {
            cx: (pt[0] + ox).toFixed(1), cy: (pt[1] + oy).toFixed(1),
            rx: (5 + rnd() * 10).toFixed(1), ry: (3 + rnd() * 4).toFixed(1),
            transform: "rotate(" + (ang * 180 / Math.PI).toFixed(1) + " "
              + (pt[0] + ox).toFixed(1) + " " + (pt[1] + oy).toFixed(1) + ")",
            fill: rnd() < 0.45 ? "#c09c62" : "#f4e6c6",
            filter: "url(#" + marks.pfx + "pool)",
          });
          e.style.opacity = String(0.1 + rnd() * 0.1);
        }
      });
      spots.forEach(function (sp) {
        if (sp.side === "rim") return;
        var w = shopWidth(sp);
        var y = sp.y + (sp.shop.counter ? 26 : 32);
        var pool = shape(marks, "ellipse", {
          cx: sx(sp.x).toFixed(1), cy: sy(y).toFixed(1),
          rx: (w * 0.54).toFixed(1), ry: (w * 0.2).toFixed(1),
          fill: "#f4e6c6", filter: "url(#" + marks.pfx + "pool)",
        });
        pool.style.opacity = "0.16";
      });
      /* 시장 입구 — 사람이 몰려 들어와 넓게 다져진 자리 */
      var gate = shape(marks, "ellipse", {
        cx: sx(0).toFixed(1), cy: sy(1002).toFixed(1),
        rx: "62", ry: "26", fill: "#f4e6c6", filter: "url(#" + marks.pfx + "pool)",
      });
      gate.style.opacity = "0.16";
    }

    /* ── 길가 들꽃 ───────────────────────────────────────────────
       2026-12-13 (현민 님) "외곽부분에는 길가에 핀 꽃들좀 표현에줘"
       화단도 화분도 아니다. 모래길 가장자리와 노점 사이 빈 흙에 소박하게 무리지어
       핀 들꽃·풀이다. 좌판 자리·길 한가운데는 피하고, 길에서 조금 비켜난 흙에만
       심는다. 누르는 데 끼어들지 않게 pointer-events 없이 좌판·사람 아래에 깐다. */
    function plantFlowers() {
      flora.innerHTML = "";
      var art = DATA.flora || [];
      if (!art.length) return;
      OBST = obstacles();
      var half = view.camW / 2;
      var rnd = seeded(0x51f10a);
      var lanePts = [];
      Object.keys(LANES).forEach(function (id) {
        var lane = LANES[id];
        if (!lane.dpts) return;
        for (var i = 0; i < lane.dpts.length; i += 2) lanePts.push(lane.dpts[i]);
      });
      /* 길가에서 얼마나 떨어졌는가(디자인 px) */
      function laneGap(px, py) {
        var best = 1e9;
        for (var i = 0; i < lanePts.length; i += 1) {
          var dx = lanePts[i][0] - px, dy = lanePts[i][1] - py;
          var d = dx * dx + dy * dy;
          if (d < best) best = d;
        }
        return Math.sqrt(best);
      }
      /* 노점 밑동에 붙어 있는가(세계 좌표) */
      function byStall(x, y) {
        for (var i = 0; i < OBST.length; i += 1) {
          var o = OBST[i];
          if (x > o.x0 - 28 && x < o.x1 + 28 && y > o.y0 - 40 && y < o.y1 + 30) return true;
        }
        return false;
      }
      var placed = [];
      /* 바닥 외곽 띠 — 시장 테두리(아래·양옆)와 입구 쪽에만 핀다.
         가운데 통로·매대 사이는 사람이 다니는 자리라 비운다. */
      var legX = view.legX;
      /* 넓은 화면이라도 들꽃이 바닥을 덮지 않게 — 화면 폭에 비례해 무리 수만 조금 늘린다 */
      var maxClumps = Math.round(26 * clamp(view.camW / 398, 1, view.isWide ? 1.05 : 2));
      function outer(x, y) {
        return y > 930 || y < 296 || Math.abs(x) > legX + 12;
      }
      function put(x, y, force) {
        if (placed.length >= maxClumps) return;
        if (x < -half + 7 || x > half - 7) return;
        if (y < 232 || y > 1084) return;
        if (!outer(x, y)) return;
        if (blocked(x, y)) return;
        var gap = laneGap(sx(x), sy(y));
        /* 길 위(가운데)에는 심지 않는다 */
        if (gap < 17) return;
        for (var i = 0; i < placed.length; i += 1) {
          if (Math.abs(placed[i][0] - x) < 26 && Math.abs(placed[i][1] - y) < 24) return;
        }
        placed.push([x, y]);
        var n = force ? 1 : 1 + Math.floor(rnd() * 2);
        for (var j = 0; j < n; j += 1) {
          var one = art[Math.floor(rnd() * art.length)];
          var sc = (j === 0 ? 0.72 : 0.42 + rnd() * 0.22) * (0.8 + rnd() * 0.35);
          var img = make("img", "mkt3d-flora-img");
          img.src = one.art;
          img.alt = "";
          img.decoding = "async";
          img.style.left = (sx(x) + (rnd() - 0.5) * 17).toFixed(1) + "px";
          img.style.top = (sy(y) + (rnd() - 0.5) * 7).toFixed(1) + "px";
          img.style.width = (one.w * sc * depthScale(y)).toFixed(1) + "px";
          img.style.setProperty("--r", ((rnd() - 0.5) * 18).toFixed(1) + "deg");
          img.style.setProperty("--o", (0.88 + rnd() * 0.12).toFixed(2));
          if (!view.isWide && rnd() < 0.32) {
            img.style.animationDelay = (-rnd() * 7).toFixed(2) + "s";
            img.style.animationDuration = (5.5 + rnd() * 3).toFixed(2) + "s";
            img.classList.add("is-sway");
          }
          flora.appendChild(img);
        }
      }
      /* 길가를 따라 후보를 뿌리고, 길에서 조금 비켜난 자리만 골라 심는다 */
      var cands = [];
      for (var y = 244; y < 1078; y += 26) {
        for (var x = -half + 12; x < half - 12; x += 26) {
          if (rnd() < 0.44) continue;
          cands.push([x + (rnd() - 0.5) * 13, y + (rnd() - 0.5) * 13]);
        }
      }
      /* 한쪽에 몰리지 않게 순서를 섞은 뒤, 정해 둔 무리 수까지만 심는다 */
      for (var ci2 = cands.length - 1; ci2 > 0; ci2 -= 1) {
        var j2 = Math.floor(rnd() * (ci2 + 1));
        var tmp = cands[ci2]; cands[ci2] = cands[j2]; cands[j2] = tmp;
      }
      cands.forEach(function (q3) { put(q3[0], q3[1]); });
    }

    /* ── 양옆 상가 · 앞당긴 지붕 띠 — 넓은 화면에서만 ──────────────────
       화면 가장자리를 기와집 상점이 따라 늘어서고, 뒤쪽 좌판 바로 뒤에
       해 질 녘 시장 지붕 띠가 깔려 '시장 골목 한복판'처럼 둘러싼다. */
    function wakeImg(el) {
      if (!el) return;
      var im = el.tagName === "IMG" ? el : el.querySelector("img");
      if (im && !im.getAttribute("src") && im.dataset && im.dataset.src) im.src = im.dataset.src;
    }
    function placeBackline() {
      var wide = view.isWide;
      var wallW = ((DATA.walls && DATA.walls.w) || 168) * clamp(view.camW / 1000, 0.85, 1.12);
      var wallX = view.camW / 2 - wallW * 0.30;
      wallNodes.forEach(function (w) {
        if (!wide) { w.el.hidden = true; return; }
        w.el.hidden = false;
        wakeImg(w.el);
        w.el.style.width = wallW + "px";
        w.el.style.left = sx(w.side * (wallX + (w.side > 0 ? 14 : -14) * (w.row / 400))) + "px";
        w.el.style.top = sy(w.row) + "px";
        w.el.style.zIndex = String(10 + Math.round(w.row));
        w.el.style.opacity = (0.84 + 0.16 * Math.min(1, w.row / 900)).toFixed(2);
        w.el.classList.toggle("is-right", w.side > 0);
      });
      var rcfg = DATA.roofline;
      if (!wide || !rcfg) { roofline.hidden = true; } else {
        roofline.hidden = false;
        Array.prototype.forEach.call(roofline.children, wakeImg);
        var rh = (rcfg.h || 122) * clamp(view.camW / 780, 0.86, 1.28);
        roofline.style.height = rh + "px";
        roofline.style.top = (sy(P.backY) - rh + (rcfg.overlap || 0)) + "px";
      }
      /* 시장 입구 아치 — 뒤 줄 바로 뒤, 화면 가운데 */
      if (!wide) {
        arch.hidden = true;
      } else {
        arch.hidden = false;
        var aw = 360 * clamp(view.camW / 900, 0.86, 1.15);
        arch.style.width = aw + "px";
        arch.style.left = sx(0) + "px";
        arch.style.top = sy(P.backY - 34) + "px";
        arch.style.zIndex = String(100 + Math.round((P.backY - 34) / 4));
      }
    }

    /* ── 넓은 화면 군중 — 서 있는 사람들·걷는 행인 ─────────────────── */
    function placeWideCrowd() {
      if (!view.isWide) {
        wideCrowd.forEach(function (c) { c.el.hidden = true; });
        wideWalkers.forEach(function (w) { w.el.hidden = true; });
        return;
      }
      var laneIds = Object.keys(LANES);
      /* 긴 길에 사람이 더 서도록 — 길 길이에 비례해 뽑는다 */
      var laneBag = [];
      laneIds.forEach(function (id) {
        var ln = LANES[id] && LANES[id].len ? LANES[id].len : 0;
        var k = Math.max(1, Math.round(ln / 320));
        for (var i2 = 0; i2 < k; i2 += 1) laneBag.push(id);
      });
      if (!laneBag.length) laneBag = laneIds;
      var rnd = seeded(0x3c6ef372);
      var crowdN = Math.round(wideCrowd.length * clamp(view.rimK / 2.4, 0.6, 1));
      if (view.portrait) crowdN = Math.floor(crowdN/2);
      wideCrowd.forEach(function (c, i) {
        if (i >= crowdN) { c.el.hidden = true; return; }
        var id = laneBag[(i * 7 + 3) % laneBag.length];
        var lane = LANES[id];
        if (!lane || lane.len < 2) { c.el.hidden = true; return; }
        /* 황금비로 흩뿌려 한 자리에 몰리지 않게 */
        var f = (i * 0.6180339887 + 0.07) % 0.9 + 0.05;
        var pt = lanePoint(lane, f * lane.len);
        var side = i % 2 ? 1 : -1;
        var spread = lane.w * 0.5 + 6 + ((i * 13) % 7) * 4;
        var x = pt[0] + side * spread;
        var y = pt[1] + 6;
        c.x = x; c.y = y; c.lane = id;
        var h = D.actorHeight * HI.passer * (c.data.h || .96) * depthScale(y);
        c.el.hidden = false;
        wakeImg(c.img);
        c.img.style.height = h + "px";
        c.el.style.left = sx(x) + "px";
        c.el.style.top = sy(y) + "px";
        c.el.style.zIndex = 100 + Math.round(y / 4);
        c.el.classList.toggle("is-left", side > 0);
      });
      var walkN = Math.round(wideWalkers.length * clamp(view.rimK / 2.4, 0.6, 1));
      if (view.portrait) walkN = Math.floor(walkN/2);
      wideWalkers.forEach(function (w, i) {
        if (i >= walkN) { w.el.hidden = true; return; }
        w.el.hidden = false;
        wakeImg(w.img);
        if (!LANES[w.laneId]) {
          var ids = Object.keys(LANES).filter(function (k) { return /^(wa-|wx-)/.test(k); });
          if (ids.length) w.laneId = ids[Math.floor(rnd() * ids.length) % ids.length];
        }
        var lane = LANES[w.laneId];
        if (lane && lane.len > 1) {
          w.f = 0.08 + 0.84 * ((i * 0.29) % 1);
          var pt = lanePoint(lane, w.f * lane.len);
          w.x = pt[0]; w.y = pt[1];
        }
      });
    }

    /* ── 넓은 화면 소품 — 좌판·이름표·길·조작 버튼 자리를 피해 바닥에 흩뿌린다.
       빈 모래 바닥이 보이지 않게, 좌판 곁에 잡동사니가 쌓여 있는 듯이. */
    function placeWideProps() {
      widePropEls.forEach(function (p) { p.el.hidden = true; });
      if (!view.isWide) return;
      var half = view.camW / 2;
      OBST = obstacles();
      var keep = [];
      spots.forEach(function (sp) {
        var w = shopWidth(sp);
        keep.push({x0: sp.x - w * 0.6, x1: sp.x + w * 0.6, y0: sp.y - 74, y1: sp.y + 46});
      });
      var lanePts = [];
      Object.keys(LANES).forEach(function (id) {
        var lane = LANES[id];
        if (!lane.dpts) return;
        for (var i = 0; i < lane.dpts.length; i += 2) lanePts.push(lane.dpts[i]);
      });
      var rnd = seeded(0xb5297a4d);
      var cands = [];
      /* 길에서 떨어진 정도를 빠르게 재려고 32단위 격자에 길 점을 담아 둔다 */
      var LB = 24;
      var laneGrid = {};
      lanePts.forEach(function (p) {
        var gx = Math.floor(p[0] / LB), gy = Math.floor(p[1] / LB);
        for (var ox = -1; ox <= 1; ox += 1) {
          for (var oy = -1; oy <= 1; oy += 1) {
            var key = (gx + ox) + ":" + (gy + oy);
            (laneGrid[key] || (laneGrid[key] = [])).push(p);
          }
        }
      });
      function laneGapFast(px, py) {
        var bucket = laneGrid[Math.floor(px / LB) + ":" + Math.floor(py / LB)];
        if (!bucket) return 99;
        var best = 1e9;
        for (var i = 0; i < bucket.length; i += 1) {
          var dx = bucket[i][0] - px, dy = bucket[i][1] - py;
          var d = dx * dx + dy * dy;
          if (d < best) best = d;
        }
        return Math.sqrt(best);
      }
      /* 자리 후보 — 좌판·길·조작 버튼을 피해 한 번만 걸러 둔다 */
      var uiKeep = view.uiW || [];
      for (var gy = 258; gy <= 1074; gy += 30) {
        for (var gx = -half + 22; gx <= half - 22; gx += 30) {
          var cx0 = gx + (rnd() - 0.5) * 14, cy0 = gy + (rnd() - 0.5) * 12;
          var bad = false;
          for (var ki = 0; ki < keep.length && !bad; ki += 1) {
            var k = keep[ki];
            if (cx0 > k.x0 - 26 && cx0 < k.x1 + 26 && cy0 > k.y0 && cy0 < k.y1) bad = true;
          }
          for (var ui = 0; ui < uiKeep.length && !bad; ui += 1) {
            var u = uiKeep[ui];
            if (cx0 > u.x0 && cx0 < u.x1 && cy0 > u.y0 && cy0 < u.y1) bad = true;
          }
          if (!bad && Math.hypot(cx0, cy0 - 1016) < 52) bad = true;
          if (!bad && laneGapFast(sx(cx0), sy(cy0)) < 16) bad = true;
          if (!bad) cands.push([cx0, cy0]);
        }
      }
      for (var ci = cands.length - 1; ci > 0; ci -= 1) {
        var cj = Math.floor(rnd() * (ci + 1));
        var ct = cands[ci]; cands[ci] = cands[cj]; cands[cj] = ct;
      }
      var placed = [];
      function fits(x, y, w, flat) {
        if (y < 252 || y > 1082) return false;
        if (Math.abs(x) > half - 18) return false;
        for (var i = 0; i < keep.length; i += 1) {
          var k = keep[i];
          if (x > k.x0 - w * 0.45 && x < k.x1 + w * 0.45 && y > k.y0 && y < k.y1) return false;
        }
        for (var ui = 0; ui < uiKeep.length; ui += 1) {
          var u = uiKeep[ui];
          if (x > u.x0 && x < u.x1 && y > u.y0 && y < u.y1) return false;
        }
        if (Math.hypot(x, y - 1016) < 52) return false;     /* 사장이 서서 시작하는 자리 */
        var gapX = flat ? 20 : 29, gapY = flat ? 17 : 25;
        for (var p = 0; p < placed.length; p += 1) {
          if (Math.abs(placed[p][0] - x) < gapX && Math.abs(placed[p][1] - y) < gapY) return false;
        }
        if (laneGapFast(sx(x), sy(y)) < (flat ? 8 : 16)) return false;
        return true;
      }
      var budget = view.camW >= 660 ? widePropEls.length : Math.round(widePropEls.length * clamp((view.camW - 470) / 190, 0.34, 1));
      var done = 0;
      var extraCrates = 0;
      for (var e = 0; e < widePropEls.length; e += 1) {
        if (done >= budget) break;
        var p = widePropEls[e];
        if (view.portrait && (p.def.t === "crate" || /prop-clutter/.test(p.def.art || "")) && extraCrates++ % 2 === 1) continue;
        var def = p.def;
        var w = def.w || (def.t === "parasol" ? 66 : def.t === "sack" ? 24 : def.t === "basket" ? 32 : 28);
        /* 큰 소품은 자리를 정해 둔 곳에 먼저 앉힌다(뻥튀기·평상·수조) */
        var q = null;
        if (def.near && !def.anchored) {
          var nearSp = null;
          for (var s2 = 0; s2 < spots.length; s2 += 1) if (spots[s2].shop.id === def.near) { nearSp = spots[s2]; break; }
          if (nearSp) {
            var nx2 = nearSp.x + shopWidth(nearSp) * 0.78;
            var ny2 = nearSp.y + 12;
            if (fits(nx2, ny2, w, def.flat)) { q = [nx2, ny2]; def.anchored = true; }
          }
        }
        if (!q && def.anchor && !def.anchored) {
          var ax = def.anchor[0] * half, ay = def.anchor[1];
          if (fits(ax, ay, w, def.flat)) { q = [ax, ay]; def.anchored = true; }
        }
        if (!q) {
          for (var c = 0; c < cands.length; c += 1) {
            if (fits(cands[c][0], cands[c][1], w, def.flat)) { q = cands[c]; cands.splice(c, 1); break; }
          }
        }
        if (!q) continue;
        placed.push(q);
        p.el.hidden = false;
        wakeImg(p.el);
        if (def.art) p.el.style.width = w + "px";
        p.el.style.left = sx(q[0]) + "px";
        p.el.style.top = sy(q[1]) + "px";
        p.el.style.zIndex = 100 + Math.round(q[1] / 4);
        p.el.style.transform = "translate(-50%, -100%) scale(" + depthScale(q[1]).toFixed(3) + ")";
        done += 1;
      }
    }

    function layout() {
      var sw = stage.clientWidth || D.width;
      var sh = stage.clientHeight || 700;
      var needH = D.top + D.depth * D.k + 26;
      var s = clamp(Math.min(sw / D.width, sh / needH), 0.4, 2.6);
      view.portrait = !window.matchMedia("(orientation: landscape)").matches;
      view.follow = !view.portrait && sw > sh;
      hideBubbles();
      view.w = sw; view.h = sh;
      view.s = s * (view.follow ? clamp(1.08/s, 1.85, 2.65) : 1);
      view.vw = sw/view.s;
      view.vh = sh/view.s;
      view.depth = sh/s;
      view.x = view.y = view.lift = 0;
      view.camW = sw / s;
      view.camH = EXTRA + sh / s + 320;
      view.cx = view.camW / 2;
      /* 넓은 화면인가 — 세로(390) 배치는 그대로 두고, 이때만 넓은 화면 채우기를 켠다 */
      view.isWide = view.camW > (WIDE.min || 470);
      /* 화면에 붙어 있는 조작 UI(장보기 목록·걷기 패드)가 덮는 자리 —
         좌판 이름표가 그 밑으로 들어가지 않게 배치에서 비켜 둔다. */
      view.ui = [];
      if (view.isWide) {
        var px = function (p) { return p / s; };
        var py = function (p) { return p / s + EXTRA; };
        view.ui.push({x0: px(sw - 112), x1: px(sw - 2), y0: py(116), y1: py(154)});
        view.ui.push({x0: px(sw - 116), x1: px(sw - 2), y0: py(sh - 120), y1: py(sh - 2)});
        /* 소품 자리 잡을 때 쓰려고 세계 좌표로도 옮겨 둔다 */
        view.uiW = view.ui.map(function (r) {
          return {
            x0: r.x0 - view.cx, x1: r.x1 - view.cx,
            y0: (r.y0 - Y0) / D.k, y1: (r.y1 - Y0) / D.k,
          };
        });
      }
      /* 바닥 외곽 띠(노점·소품·길)는 화면이 넓어지면 가로로 같은 비율로 펼친다 */
      view.rimK = clamp(view.camW / 398, 1, WIDE.rimK || 4.2);
      /* 넓은 화면에서는 걸을 수 있는 범위도 같이 넓혀야 바닥 외곽 노점까지 닿는다 */
      WALK.minX = Math.min(WALK0.minX * view.rimK, -(view.camW / 2 - 46));
      WALK.maxX = Math.max(WALK0.maxX * view.rimK, view.camW / 2 - 46);
      sizeGrid();
      /* 좌·우 줄과 가운데 매대 사이에 사람이 지나갈 통로가 남도록 폭에서 뺀다 */
      view.legX = clamp(view.camW / 2 - 56, P.legX - 5, P.legX + 140);
      view.back = view.legX > 176 ? 5 : 3;

      applyCam();
      cam.style.width = view.camW + "px";
      cam.style.height = view.camH + "px";
      /* EXTRA 만큼은 화면 위로 밀어 두고(장부가 열릴 때 올릴 자리), lift 는 그 위에 더한다 */
      cam.style.top = (-EXTRA * view.s) + "px";

      far.style.height = (Y0 + 24) + "px";
      /* 넓은 화면 — 먼 시장 띠를 조금 더 높이고 낮춰 앞으로 당긴다(배경이 물러나 보이지 않게) */
      var farExtra = view.isWide ? Math.min(120, (view.camW - 400) * 0.12) : 0;
      horizon.style.height = (D.top + 26 + farExtra) + "px";
      haze.style.height = (D.top * 0.34 + farExtra * 0.55) + "px";
      ground.style.top = (Y0 - 14) + "px";
      ground.style.height = (view.camH - Y0 + 24) + "px";
      ground.style.backgroundPosition = "0 0, " + (view.cx - 116) + "px 0";

      /* 길은 매대 자리를 모두 잡은 뒤에 깐다(drawWear) — 좌판 앞 닳은 자리까지 함께 */
      LANES = buildLanes();

      /* 매대·좌판·상인 */
      spots = computeSpots();
      nearX = nearY = undefined;
      var used = {};
      spots.forEach(function (sp) {
        var node = shopNodes[sp.shop.id];
        if (!node) return;
        used[sp.shop.id] = 1;
        node.el.hidden = false;
        node.merchant.hidden = false;
        node.sp = sp;
        var w = shopWidth(sp);
        node.el.style.width = w + "px";
        /* 좌·우 줄은 제자리에서 살짝만 돌려 통로 쪽을 바라보게 한다(천막 지붕이라 과한 회전은 어색하다) */
        var yaw = sp.side === "left" ? -YAW : sp.side === "right" ? YAW : 0;
        /* 2027-01-01 — 작물 전담 좌판(rim)은 줄 사이 빈 흙에 앉으므로 양옆 줄처럼 통로 쪽으로 살짝 돌린다 */
        if (sp.shop.crop && sp.side === "rim" && sp.x) yaw = sp.x < 0 ? -YAW : YAW;
        node.el.style.setProperty("--yaw", yaw + "deg");
        place(node.el, sp.x, sp.y);
        node.el.style.zIndex = 100 + Math.round(sp.y / 4);

        /* 상인 — 좌판은 진열대 앞에서 손님을 맞고, 가운데 매대는 진열대 뒤에 서서 상반신만 보인다 */
        var mfac = sp.shop.counter ? HI.counter : (sp.shop.merchant.mh || HI.merchant);
        var mh = D.actorHeight * mfac * depthScale(sp.y);
        node.merchantImg.style.height = mh + "px";
        var mx = sp.x;
        var my = sp.y;
        if (sp.side === "rim") {
          /* 외곽 노점 — 돗자리 노점은 깔개 뒤쪽 가장자리에, 수레·평대는 옆에 작게 선다 */
          /* 돗자리 노점 상인은 깔개 뒤쪽 가장자리에 앉은 것처럼 — 물건을 가리지 않게 */
          my = sp.shop.kind === "mat" ? artTop(sp) - 8 : sp.y - w * 0.62;
          mx = sp.x + ((sp.shop.merchant.at || 50) - 50) / 100 * w * 1.05;
        } else if (sp.shop.counter) {
          /* 가운데 매대는 상인이 진열대 뒤 한쪽에 서서 머리·어깨만 내민다(이름표와 겹치지 않게 옆으로) */
          my = sp.y - w * 0.42;
          mx = sp.x + w * 0.3;
        } else {
          my = sp.y + 6;
          /* 진열대 한쪽 끝으로 비켜 서서 상품을 가리지 않는다 */
          mx = sp.x + ((sp.shop.merchant.at || 50) - 50) / 100 * w * 1.15;
        }
        place(node.merchant, mx, my);
        node.merchant.style.zIndex = 100 + Math.round(my / 4) + (sp.shop.counter ? 0 : 1);

        node.speaker.x = mx;
        node.speaker.y = my;

      });
      nodes.forEach(function (n) {
        if (!used[n.shop.id]) {
          n.el.hidden = true;
          n.merchant.hidden = true;

        }
      });

      /* 오늘 시장에 나온 품목으로 장보기 목록을 다시 채운다 */
      buildList();

      /* 모래길·좌판 앞 닳은 자리 — 좌판·사람보다 아래 */
      drawWear();
      /* 길가 들꽃 — 길 가장자리와 노점 사이 빈 흙 */
      plantFlowers();

      /* 소품 */
      var crateIndex = 0;
      propEls.forEach(function (p) {
        var d = p.data;
        if (d.t === "crate") {
          p.el.hidden = view.portrait && crateIndex++ % 2 === 1;
          if (p.el.hidden) return;
        }
        var bx = (d.x !== undefined) ? d.x * view.rimK : d.dx * clamp(view.legX / P.legX, 1, 1.45);
        p.x = bx; p.y = d.y;
        p.el.style.left = sx(bx) + "px";
        if (d.art && d.w) p.el.style.width = d.w + "px";
        p.el.style.top = sy(d.y) + "px";
        p.el.style.zIndex = 100 + Math.round(d.y / 4);
        p.el.style.transform = "translate(-50%, -100%) scale(" + depthScale(d.y).toFixed(3) + ")";
      });

      /* 행사 소품 — 행사 좌판 바로 바깥 모서리에 세운다. 좌판이 시장 가장자리에
         있어 바깥쪽이 화면 밖이면 시장 가운데 쪽 모서리로 붙인다. */
      dealProps.forEach(function (p) {
        var sp = spotOf(p.deal.shop.id);
        if (!sp) { p.el.hidden = true; return; }
        p.el.hidden = false;
        var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
        var at = (sp.shop.merchant && sp.shop.merchant.at) || 50;
        /* 시장 가운데 쪽, 가운데 매대면 상인 반대쪽 */
        var side = sp.x > 0 ? -1 : (sp.x < 0 ? 1 : (at < 50 ? 1 : -1));
        var x = sp.x + side * (w * 0.5 + 14);
        var y = sp.y + 16;
        p.el.style.left = sx(x) + "px";
        p.el.style.top = sy(y) + "px";
        p.el.style.width = p.def.w + "px";
        p.el.style.zIndex = 100 + Math.round(y / 4) + 2;
        p.el.style.transform = "translate(-50%, -100%) scale(" + depthScale(y).toFixed(3) + ")";
      });

      /* 구경 손님 — 좌판 앞, 상인 반대쪽에서 진열대를 마주 본다 */
      browsers.forEach(function (b, i) {
        if (view.portrait && i % 2) { b.el.hidden=true; return; }
        var sp = spotOf(b.data.shop);
        if (!sp) { b.el.hidden = true; return; }
        b.el.hidden = false;
        var w = (sp.shop.counter ? D.counterWidth : D.stallWidth) * depthScale(sp.y);
        var at = (sp.shop.merchant && sp.shop.merchant.at) || 50;
        var off = (at < 50 ? 1 : -1) * (sp.side === "rim" ? 0.28 : 0.30);
        var x = sp.x + off * w;
        var y = sp.side === "rim" ? sp.y - w * 1.15 : sp.y + (b.data.back || 44);
        b.el.style.left = sx(x) + "px";
        b.el.style.top = sy(y) + "px";
        b.el.style.height = (D.actorHeight * HI.passer * (b.data.stature || 1) * depthScale(y)) + "px";
        b.el.style.zIndex = 100 + Math.round(y / 4);
        b.el.classList.toggle("is-left", off > 0);
        b.x = x;
        b.y = y;
      });

      /* 화물트럭이 지나는 길 — 입구와 첫 좌판 줄 사이 빈 가로 통로.
         첫 줄 좌판의 천막·이름표 위를 지나야 하므로, 그 중 가장 높은 꼭대기에서
         이름표 높이만큼 더 띄운 자리를 차로 잡는다. */
      var roofTop = 1e9;
      spots.forEach(function (sp) {
        if (sp.side !== "back") return;
        var top = artTop(sp) - 13;
        if (top < roofTop) roofTop = top;
      });
      view.truckBase = (roofTop < 1e8) ? roofTop - 2 : Y0 + 52;
      view.truckY = clamp((view.truckBase - Y0) / D.k, 8, 200);
      if (truck.active) placeTruck(clock);

      /* 사장·비서 키 */
      var ph = D.actorHeight * HI.player * depthScale(me.y);
      playerEl.style.width = (ph * 0.62) + "px";
      playerEl.style.height = ph + "px";
      if (secEl) {
        var shh = D.actorHeight * HI.sec * depthScale(sec.y);
        secEl.style.height = shh + "px";
      }
      passers.forEach(function (p) {
        if (!p.wide) {
          p.el.hidden = view.portrait && ["left","right","back","toplink"].indexOf(p.laneId) < 0;
          if (p.el.hidden) return;
        }
        p.img.style.height = (D.actorHeight * HI.passer * (p.data.stature || 1) * depthScale(p.y)) + "px";
      });

      /* 넓은 화면 채우기 — 양옆 상가·앞당긴 지붕 띠, 구경꾼·장꾼, 바닥 소품 */
      placeBackline();
      placeWideCrowd();
      placeWideProps();

      /* 등불 줄 — 좌판·이름표·캐릭터를 가로지르지 않게 먼 시장 입구 위 한 줄만 건다 */
      oh.innerHTML = "";
      var ly = EXTRA + D.top - 34;
      var wire = make("div", "mkt3d-wire");
      wire.style.top = ly + "px";
      wire.style.left = "0";
      wire.style.right = "0";
      oh.appendChild(wire);
      for (var lx = 24; lx < view.camW - 8; lx += 52) {
        var lamp = make("div", "mkt3d-lamp");
        lamp.style.left = lx + "px";
        lamp.style.top = (ly + 1) + "px";
        lamp.style.animationDelay = (-(lx % 7) * 0.2) + "s";
        oh.appendChild(lamp);
      }
      /* 만국기 — 세로에서는 등불 줄 가운데에만 짧게,
         넓은 화면에서는 화면 폭 전체에 알록달록 이어 건다 */
      var fStart = view.isWide ? 12 : Math.max(10, view.camW / 2 - 84);
      var fEnd = view.isWide ? view.camW - 12 : fStart + 168;
      for (var f = fStart; f < fEnd; f += 24) {
        var flag = make("i", "mkt3d-flag");
        flag.style.left = f + "px";
        flag.style.top = (ly + 2) + "px";
        flag.style.background = flagColors[((f - fStart) / 24 | 0) % flagColors.length];
        flag.style.animationDelay = (-(f % 5) * 0.24) + "s";
        oh.appendChild(flag);
      }

      refreshPlayer();
      keepInBounds();
      /* 사장이 좌판 속에 끼어 있으면 가까운 빈 자리로 살짝 비켜 준다 */
      if (blocked(me.x, me.y)) {
        for (var ring = 1; ring <= 7; ring += 1) {
          var found = null;
          for (var a2 = 0; a2 < 12 && !found; a2 += 1) {
            var ang2 = (a2 / 12) * Math.PI * 2;
            var nx3 = clamp(me.x + Math.cos(ang2) * ring * 12, WALK.minX, WALK.maxX);
            var ny3 = clamp(me.y + Math.sin(ang2) * ring * 12, WALK.minY, WALK.maxY);
            if (!blocked(nx3, ny3)) found = [nx3, ny3];
          }
          if (found) { me.x = found[0]; me.y = found[1]; refreshPlayer(); break; }
        }
      }
      refreshPlayer();
      prepareView();
      followPlayer(0);
      stepPets(0);
    }

    /* ── 충돌 ─────────────────────────────────────────────── */
    function obstacles() {
      var list = [];
      spots.forEach(function (sp) {
        var w = shopWidth(sp);
        /* 돗자리 노점은 바닥에 깔린 폭만 막고, 좌판·수레는 그림만큼 막는다 */
        var half = (sp.shop.kind === "mat" ? w * 0.42 : w / 2 - 5);
        /* 발밑(진열대 앞)에서 뒤로 그림이 차지하는 깊이 — 그림 비율에서 어림한다 */
        var depth = sp.shop.counter ? w * 0.78
          : sp.shop.kind === "mat" ? w * 0.30
          : sp.side === "rim" ? w * 0.52
          : w * 0.46;
        list.push({x0: sp.x - half, x1: sp.x + half, y0: sp.y - depth, y1: sp.y + 4});
      });
      return list;
    }
    var OBST = [];

    function blocked(x, y) {
      for (var i = 0; i < OBST.length; i += 1) {
        var o = OBST[i];
        if (x > o.x0 - R && x < o.x1 + R && y > o.y0 - R && y < o.y1 + R) return true;
      }
      return false;
    }
    function keepInBounds() {
      me.x = clamp(me.x, WALK.minX, WALK.maxX);
      me.y = clamp(me.y, WALK.minY, WALK.maxY);
    }
    /* 목표 쪽으로 한 걸음 — 매대에 막히면 각도를 조금씩 꺾어 비켜 간다 */
    var SLIDE = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.9, -1.9, 2.4, -2.4];
    function stepToward(tx, ty, step) {
      var dx = tx - me.x, dy = ty - me.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 0.0001) return 0;
      var ang = Math.atan2(dy, dx);
      for (var i = 0; i < SLIDE.length; i += 1) {
        var a = ang + SLIDE[i];
        var nx = clamp(me.x + Math.cos(a) * step, WALK.minX, WALK.maxX);
        var ny = clamp(me.y + Math.sin(a) * step, WALK.minY, WALK.maxY);
        if (blocked(nx, ny)) continue;
        if (nx === me.x && ny === me.y) continue;
        if (Math.abs(nx - me.x) > 0.05) me.face = nx < me.x ? -1 : 1;
        me.x = nx;
        me.y = ny;
        return step;
      }
      return 0;
    }

    function standSpot(sp) {
      /* 좌판·매대 앞 — 그림 앞쪽(화면 아래) 바닥.
         외곽 노점은 앞이 바닥 끝이라, 앞이 막히면 그림 뒤(화면 위) 길 쪽에 선다. */
      var ys;
      if (sp.side === "rim") {
        ys = sp.shop.kind === "mat"
          ? [artTop(sp) - 16, sp.y + 26]
          : [sp.y + 26, artTop(sp) - 20];
      } else {
        ys = [sp.y + (sp.shop.counter ? STAND.counter : STAND.stall)];
      }
      var xs = [0, -24, 24, -40, 40];
      if (sp.shop.crop) {
        /* 2027-01-01 — 작물 전담 좌판은 폭이 좁아 바로 앞(y+26)이 막히면(가운데 매대 사이 자리)
           옆으로 비켜 선다. artTop 은 디자인 좌표라 발밑 대상으로 쓰지 않고 좌판 바로 뒤만 본다. */
        ys = [sp.y + 26, sp.y - 34];
        xs = [0, -24, 24, -40, 40, -60, 60];
      }
      for (var j = 0; j < ys.length; j += 1) {
        for (var i = 0; i < xs.length; i += 1) {
          var tx = clamp(sp.x + xs[i], WALK.minX, WALK.maxX);
          var ty = clamp(ys[j], WALK.minY, WALK.maxY);
          if (!blocked(tx, ty)) return {x: tx, y: ty};
        }
      }
      return {x: sp.x, y: clamp(ys[0], WALK.minY, WALK.maxY)};
    }

    /* ── 사장 그리기 ───────────────────────────────────────── */
    function refreshPlayer() {
      var ph = D.actorHeight * HI.player * depthScale(me.y);
      /* 깊이 크기는 1.5px 넘게 달라질 때만 다시 쓴다 — 매 프레임 그림 크기를 바꾸면
         브라우저가 그 캐릭터 그림을 매번 다시 그려(래스터) 화면이 끊긴다(2026-12-15). */
      if (!playerEl.__ph || Math.abs(playerEl.__ph - ph) >= 1.5) {
        playerEl.__ph = ph;
        playerEl.style.width = (ph * 0.62) + "px";
        playerEl.style.height = ph + "px";
      }
      playerEl.style.left = sx(me.x) + "px";
      playerEl.style.top = sy(me.y) + "px";
      playerEl.style.zIndex = 100 + Math.round(me.y / 4);
      playerEl.classList.toggle("is-left", me.face < 0);
      playerEl.classList.toggle("is-walk", me.walking || animHold);
    }
    var animHold = false;

    /* ── 비서 한 걸음 ─────────────────────────────────────── */
    function stepSecretary(dt) {
      if (!sec) return;
      var beat = 1 - Math.exp(-dt / SEC_BEAT);
      sec.lagX += (me.x - sec.lagX) * beat;
      sec.lagY += (me.y - sec.lagY) * beat;
      /* 설 자리 — 사장 왼쪽 곁을 먼저 보고, 매대에 막히면 오른쪽·앞·뒤로 비켜선다.
         한박자 늦은 자리(sec.lagX·lagY)를 기준으로 잡아 사장이 방향을 바꿔도 곧바로 따라 하지 않는다. */
      var SEAT = [[-SEC_GAP_X, 16], [SEC_GAP_X, 16], [0, 30], [-SEC_GAP_X, -14], [SEC_GAP_X, -14], [0, -26]];
      var tx = sec.lagX, ty = sec.lagY + 16;
      for (var i = 0; i < SEAT.length; i += 1) {
        var cx2 = clamp(sec.lagX + SEAT[i][0], WALK.minX, WALK.maxX);
        var cy2 = clamp(sec.lagY + SEAT[i][1], WALK.minY, WALK.maxY);
        /* 가장자리라 밀려 들어가 사장 몸에 겹칠 자리면 건너뛴다 */
        var tooClose = Math.abs(cx2 - sec.lagX) < SEC_GAP_X * 0.55 && Math.abs(cy2 - sec.lagY) < 18;
        if (tooClose) continue;
        tx = cx2; ty = cy2;
        if (!blocked(cx2, cy2)) break;
      }
      var dx = tx - sec.x, dy = ty - sec.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var maxStep = SEC_SPEED * dt;
      if (dist <= maxStep) {
        if (!blocked(tx, ty)) { sec.x = tx; sec.y = ty; }
        sec.walk = false;
      } else {
        var nx = sec.x + dx / dist * maxStep;
        var ny = sec.y + dy / dist * maxStep;
        /* 매대·통로를 그대로 지나가지 않게 사장과 같은 충돌 규칙을 따른다 */
        if (!blocked(nx, ny)) { sec.x = nx; sec.y = ny; }
        else if (!blocked(nx, sec.y)) { sec.x = nx; }
        else if (!blocked(sec.x, ny)) { sec.y = ny; }
        sec.walk = true;
        if (Math.abs(dx) > 1) sec.face = dx < 0 ? -1 : 1;
      }
      var sh = D.actorHeight * HI.sec * depthScale(sec.y);
      if (!secEl.__sh || Math.abs(secEl.__sh - sh) >= 1.5) {
        secEl.__sh = sh;
        secEl.style.height = sh + "px";
      }
      secEl.style.left = sx(sec.x) + "px";
      secEl.style.top = sy(sec.y) + "px";
      secEl.style.zIndex = 100 + Math.round(sec.y / 4) - 1;
      secEl.classList.toggle("is-left", sec.face < 0);
      secEl.classList.toggle("is-walk", sec.walk && !reduceMotion.matches);
    }

    /* ── 값 ───────────────────────────────────────────────── */
    function unitsNow() { return ctx.units ? ctx.units() : 0; }
    function bonusNow() { return ctx.bonus ? ctx.bonus() : 0; }
    function cashNow() { return business.cash; }

    function refreshHud() {
      hudStock.textContent = (ctx.marketName ? ctx.marketName + " · " : "") + "총 재고 " + unitsNow() + "개";
      hudBonus.textContent = "매출 보너스 +" + bonusNow().toFixed(1) + "%";
      hudCash.textContent = (ctx.shortWon ? ctx.shortWon(cashNow()) : ctx.formatWon(cashNow())) + "원";
      if (currentShop) refreshSheetNumbers();
      refreshList();
    }

    function itemOf(shop) {
      return items.find(function (it) { return it.key === shop.item; }) || null;
    }

    /* ── 오늘의 매대 재고 · 흥정 (2026-12-25 현민 님) ───────────────────────────
       "재고 항목은 시장상인이 실제 가지고 있는 내가 살수 있는 재고 수량 나타나게 해줘
        하루에 구매 할수 있는 개수를 50개 미만으로 줄여서 매대 마다 다르게 해주고
        구매하면 숫자 줄게 해주고"
       · 매대(shop.id)마다 날짜(daySeed)로 정해지는 오늘 상인 재고 — 15~48개(50개 미만), 매대마다 다르다.
       · 오늘 산 개수·흥정 성공은 business.marketDaily = { day, sold:{shopId}, haggle:{shopId} } 에 남긴다 —
         같은 날에는 새로고침해도 유지되고, 날짜(daySeed)가 바뀌면 비워 다시 채워진다. */
    function shopHash(id) {
      var h = 2166136261;
      var s = String(id || "");
      for (var i = 0; i < s.length; i += 1) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }
    function dailyStockOf(shop) {
      if (!shop) return 0;
      var rnd = seeded(daySeed() + 5171 + (shopHash(shop.id || shop.name) % 9973));
      return 15 + Math.floor(rnd() * 34);   /* 15 ~ 48개 (50개 미만) */
    }
    function dailyRecord() {
      var day = daySeed();
      if (!business.marketDaily || typeof business.marketDaily !== "object" || business.marketDaily.day !== day) {
        business.marketDaily = { day: day, sold: {}, haggle: {} };
      }
      if (!business.marketDaily.sold || typeof business.marketDaily.sold !== "object") business.marketDaily.sold = {};
      if (!business.marketDaily.haggle || typeof business.marketDaily.haggle !== "object") business.marketDaily.haggle = {};
      return business.marketDaily;
    }
    function soldOf(shop) {
      if (!shop) return 0;
      var rec = dailyRecord();
      return Math.max(0, Math.floor(Number(rec.sold[shop.id]) || 0));
    }
    function remainingOf(shop) {
      if (!shop) return 0;
      return Math.max(0, dailyStockOf(shop) - soldOf(shop));
    }
    /* ── 흥정 — 시장 사장님과의 대화: 매대마다 하루 1회 한정 · 누를 때마다 20% 확률로 10% 할인 성공 ── */
    var HAGGLE_RATE = 0.10;
    var HAGGLE_CHANCE = 0.20;
    var HAGGLE_LINES = [
      "어이구~ 손님, 인상이 좋으니까 내가 싸게 해 줄게! 오늘만 10% 깎아 드려요~",
      "아이고~ 손님 얼굴을 보니 안 깎아 줄 수가 없구만! 오늘만 10% 빼 드릴게요~",
      "어허, 손님 인상이 참 좋으시네! 내 정으로 오늘만 10% 싸게 드릴게~"
    ];
    function haggledOf(shop) {
      if (!shop) return false;
      var rec = dailyRecord();
      return rec.haggle[shop.id] === true;
    }
    function haggleUnit(baseUnit, shop) {
      var u = Number(baseUnit) || 0;
      if (!haggledOf(shop)) return u;
      return Math.max(10, Math.round(u * (1 - HAGGLE_RATE)));
    }
    function markHaggleStall(shop) {
      if (!shop) return;
      var tags = stage.querySelectorAll(".mkt3d-nametag[data-shop]");
      for (var i = 0; i < tags.length; i += 1) {
        if (tags[i].getAttribute("data-shop") !== shop.id) continue;
        if (!tags[i].querySelector(".mkt3d-haggle")) {
          tags[i].appendChild(make("span", "mkt3d-haggle", "흥정 -10%"));
        }
      }
    }


    function refreshSheetNumbers() {
      if (!currentShop) return;
      /* 2027-01-01 — 작물 전담 좌판(crop)은 INGREDIENTS 품목을 팔지 않는다. 품목 박스·개수 버튼·구매 버튼을 숨기고
         자기 작물 판매 패널만 보여 준다. */
      if (currentShop.crop) {
        sheetShop.textContent = currentShop.name;
        sheetMerchant.textContent = currentShop.merchant.name + " · " + currentShop.merchant.role;
        sheetFace.src = currentShop.merchant.img;
        if (vendorImg.getAttribute("src") !== currentShop.merchant.img) vendorImg.src = currentShop.merchant.img;
        sheetDeal.hidden = true;
        sheetHaggle.hidden = true;
        itemBox.hidden = true;
        packRow.hidden = true;
        buyBtn.hidden = true;
        resellPanel.hidden = true;
        footStock.textContent = "내 보유 총 " + unitsNow() + "개 · 보너스 +" + bonusNow().toFixed(1) + "%";
        footCash.textContent = "현금 " + ctx.formatWon(business.cash);
        refreshCropPanel();
        return;
      }
      itemBox.hidden = false;
      packRow.hidden = false;
      buyBtn.hidden = false;
      var item = itemOf(currentShop);
      if (!item) { resellPanel.hidden = true; refreshCropPanel(); return; }
      var deal = dealOf(currentShop);
      var haggled = haggledOf(currentShop);
      var baseUnit = deal ? deal.unit : item.unit;
      var unit = haggleUnit(baseUnit, currentShop);   /* 흥정 성공한 매대는 10% 더 깎는다 */
      var held = Number((ctx.pantryOf ? ctx.pantryOf()[item.key] : 0)) || 0;
      var remaining = remainingOf(currentShop);   /* 오늘 시장 상인이 팔 수 있는 남은 재고 */
      sheetShop.textContent = currentShop.name;
      sheetMerchant.textContent = currentShop.merchant.name + " · " + currentShop.merchant.role;
      sheetFace.src = currentShop.merchant.img;
      /* 2026-12-25 — 장부 위 왼쪽에 서는 매대 사장님 초상화(전신 SD, 가이드 캐릭터처럼 크게) */
      if (vendorImg.getAttribute("src") !== currentShop.merchant.img) {
        vendorImg.src = currentShop.merchant.img;
      }
      sheetDeal.hidden = !deal;
      if (deal) sheetDeal.textContent = "\uD83C\uDF89 오늘의 행사 · " + deal.rate + "% 특가";
      sheetHaggle.hidden = !haggled;
      itemBox.classList.toggle("is-deal", !!deal);
      itemBox.classList.toggle("is-haggle", !!haggled);
      itemIcon.innerHTML = ICONS[item.key] || "";
      itemName.textContent = item.name;
      /* 위쪽 품목 박스의 '재고'는 내 보유(pantry)가 아니라 오늘 시장 상인이 팔 수 있는 남은 수량(상인 재고)이다.
         내 보유는 아래 수량 스테퍼 옆 '보유 N개'로 옮겼다. */
      var soldOut = remaining <= 0;
      var stockText = " · 상인 재고 " + remaining + "개" + (soldOut ? " · 오늘 품절" : "");
      var priceHead = "1개 ";
      if (deal || haggled) {
        priceHead += "<s>" + ctx.formatWon(item.unit) + "</s> ";
        if (deal && haggled) priceHead += "<s>" + ctx.formatWon(baseUnit) + "</s> ";
        priceHead += ctx.formatWon(unit);
      } else {
        priceHead += ctx.formatWon(unit);
      }
      itemPrice.innerHTML = priceHead + stockText;
      /* 선택 수량은 1 ~ 남은 재고(오늘 품절이면 0) 사이로 잠근다 */
      if (soldOut) selectedQty = 0;
      else if (selectedQty < 1) selectedQty = 1;
      else if (selectedQty > remaining) selectedQty = remaining;
      packButtons.forEach(function (b) {
        var pack = Number(b.dataset.pack);
        var addCost = unit * pack;
        b.lastElementChild.textContent = "+" + ctx.formatWon(addCost);
        b.classList.toggle("is-poor", business.cash < addCost);
        b.classList.toggle("is-deal", !!deal);
        b.classList.toggle("is-haggle", !!haggled);
        b.disabled = soldOut || selectedQty >= remaining;   /* 남은 재고가 없거나 이미 다 담았으면 못 누름 */
        b.setAttribute("aria-label", "+" + pack + "개 더 담기 · " + ctx.formatWon(addCost));
      });
      qtyValue.textContent = selectedQty + "개";
      heldValue.textContent = held + "개";
      qtyMinus.disabled = selectedQty <= 1;
      qtyPlus.disabled = soldOut || selectedQty >= remaining;
      qtyReset.disabled = selectedQty <= 1;
      var chosenCost = unit * selectedQty;
      var poor = soldOut || chosenCost <= 0 || business.cash < chosenCost;
      buyBtn.textContent = soldOut ? "오늘 품절" : ("구매 · " + ctx.formatWon(chosenCost));
      buyBtn.classList.toggle("is-deal", !!deal);
      buyBtn.classList.toggle("is-haggle", !!haggled);
      buyBtn.classList.toggle("is-poor", poor);
      buyBtn.classList.toggle("is-qpulse", !poor && questItems.indexOf(item.key) >= 0);
      buyBtn.disabled = poor;
      buyBtn.setAttribute("aria-label", soldOut
        ? item.name + " 오늘 품절"
        : item.name + " " + selectedQty + "개 구매 · " + ctx.formatWon(chosenCost));
      footStock.textContent = "내 보유 총 " + unitsNow() + "개 · 보너스 +" + bonusNow().toFixed(1) + "%";
      footCash.textContent = "현금 " + ctx.formatWon(business.cash);
      refreshResellPanel();
      refreshCropPanel();
    }

    /* ── 시장에서 산 식자재 되팔기 (2027-01-02 현민 님) ─────────────────────
       · 품목 좌판(shop.item === key)에서만 보인다 — 작물 전담 좌판(crop)에서는 숨긴다.
       · 보유 몫과 단가는 관리 화면(ctx.marketHeld · ctx.marketSellUnit)이 표에서 계산해 준다.
         '채소·과일'은 텃밭 수확분(gardenHarvest)을 뺀 '시장에서 산 몫'만 보여 주고 판다. */
    var resellQtySel = 1;
    function resellItemNow() {
      if (!currentShop || currentShop.crop) return null;
      return itemOf(currentShop);
    }
    function resellHeldOf(key) {
      return Math.max(0, Math.floor(Number(ctx.marketHeld ? ctx.marketHeld(key) : 0) || 0));
    }
    function resellUnitOf(key) {
      return Math.max(0, Math.round(Number(ctx.marketSellUnit ? ctx.marketSellUnit(key) : 0) || 0));
    }
    function refreshResellPanel() {
      var item = resellItemNow();
      if (!item || !ctx.sellMarket) { resellPanel.hidden = true; return; }
      var held = resellHeldOf(item.key);
      resellPanel.hidden = false;
      resellPanel.classList.toggle("is-empty", held <= 0);
      resellHeld.textContent = (item.key === "veg" ? "시장에서 산 것 " : "가진 것 ") + held.toLocaleString("ko-KR") + "개";
      resellQtySel = held > 0 ? Math.max(1, Math.min(held, Math.floor(Number(resellQtySel) || 1))) : 0;
      var unit = resellUnitOf(item.key);
      var amount = unit * resellQtySel;
      resellQtyEl.textContent = resellQtySel.toLocaleString("ko-KR") + "개";
      resellMinus.disabled = resellQtySel <= 1;
      resellPlus.disabled = held <= 0 || resellQtySel >= held;
      resellAll.disabled = held <= 0 || resellQtySel >= held;
      resellAmount.textContent = "받을 금액 " + ctx.formatWon(amount) + " · 매입가의 70%";
      resellSell.disabled = !(held > 0 && resellQtySel > 0 && unit > 0);
      resellSell.setAttribute("aria-label", held > 0
        ? item.name + " " + resellQtySel + "개 되팔기 · " + ctx.formatWon(amount) + " · 매입가의 70%"
        : item.name + " 되팔 수 있는 것이 없음");
    }
    resellMinus.addEventListener("click", function () {
      if (!currentShop) return;
      resellQtySel = Math.max(1, resellQtySel - 1);
      refreshResellPanel();
    });
    resellPlus.addEventListener("click", function () {
      var item = resellItemNow();
      if (!item) return;
      var held = resellHeldOf(item.key);
      if (held <= 0) return;
      resellQtySel = Math.min(held, resellQtySel + 1);
      refreshResellPanel();
    });
    resellAll.addEventListener("click", function () {
      var item = resellItemNow();
      if (!item) return;
      var held = resellHeldOf(item.key);
      if (held <= 0) return;
      resellQtySel = held;
      refreshResellPanel();
    });
    resellSell.addEventListener("click", function () {
      if (!currentShop || !ctx.sellMarket) return;
      var item = resellItemNow();
      if (!item) return;
      var held = resellHeldOf(item.key);
      var qty = Math.min(Math.max(1, resellQtySel), held);
      if (!qty) return;
      var res = ctx.sellMarket(item.key, qty);
      if (!res || !res.ok) {
        sheetNote.classList.add("is-warn");
        sheetNote.textContent = res && res.reason === "stock" ? "되팔 수 있는 수량이 모자라요." : "지금은 되팔 수 없어요.";
        refreshSheetNumbers();
        return;
      }
      sheetNote.classList.remove("is-warn");
      sheetNote.textContent = item.name + " " + qty.toLocaleString("ko-KR") + "개 되팔기 · +"
        + ctx.formatWon(res.total) + " · 매입가의 70%";
      playerEl.classList.add("is-happy");
      setTimeout(function () { playerEl.classList.remove("is-happy"); }, 520);
      resellQtySel = 1;
      refreshSheetNumbers();
      refreshHud();
    });

    /* ── 내 보유 작물 패널 (2027-01-01 현민 님) ─────────────────────────────
       · 작물 목록은 SGBGarden.crops(관리 화면이 ctx.crops 로 넘긴다) — 키·이름·다 자란 그림.
       · 보유 수량은 business.gardenHarvest(수확 누계). 수확은 pantry.veg 도 같이 올리므로
         판매(ctx.sellCrop → sellGardenCrop)는 둘을 같이 내려 총 재고·작물 수량이 어긋나지 않는다.
       · 일반 채소·과일 좌판(item "veg")은 6종 전체, 작물 전담 좌판(crop)은 자기 작물만 보여 준다. */
    var CROP_LIST = (typeof ctx.crops === "function" ? ctx.crops() : ctx.crops)
      || (window.SGBGarden && window.SGBGarden.crops) || [];
    var selectedCrop = "";
    var cropQtySel = 1;
    var cropConfirmOpen = false;
    function cropDef(key) {
      for (var i = 0; i < CROP_LIST.length; i += 1) if (CROP_LIST[i].key === key) return CROP_LIST[i];
      return null;
    }
    function cropHeld(key) {
      var h = business.gardenHarvest;
      return Math.max(0, Math.floor(Number(h && h[key]) || 0));
    }
    function cropUnitOf(key) {
      return Math.max(0, Math.round(Number(ctx.cropSellUnit ? ctx.cropSellUnit(key) : 0) || 0));
    }
    /* 보유한 텃밭 작물 6종 전부를 팔 때의 합계 — [전부 팔기] 버튼·확인 줄이 읽는다. */
    function cropAllSummary() {
      var units = 0, total = 0, kinds = 0;
      for (var i = 0; i < CROP_LIST.length; i += 1) {
        var c = CROP_LIST[i];
        var n = cropHeld(c.key);
        if (n <= 0) continue;
        var u = cropUnitOf(c.key);
        kinds += 1;
        units += n;
        total += u * n;
      }
      return {kinds: kinds, units: units, total: total};
    }
    function refreshCropPanel() {
      var shop = currentShop;
      var own = shop && shop.crop ? shop.crop : "";
      var regular = !!shop && !own && shop.item === "veg";
      if (!own && !regular) { cropPanel.hidden = true; cropConfirmOpen = false; return; }
      var list = own ? CROP_LIST.filter(function (c) { return c.key === own; }) : CROP_LIST;
      if (!list.length) { cropPanel.hidden = true; cropConfirmOpen = false; return; }
      cropPanel.hidden = false;
      cropPanel.classList.toggle("is-own", !!own);
      var total = 0;
      list.forEach(function (c) { total += cropHeld(c.key); });
      cropTotal.textContent = "총 " + total.toLocaleString("ko-KR") + "개";
      if (own) {
        selectedCrop = own;
      } else if (!selectedCrop || !cropDef(selectedCrop) || cropHeld(selectedCrop) <= 0) {
        var first = null;
        for (var i = 0; i < CROP_LIST.length; i += 1) {
          if (cropHeld(CROP_LIST[i].key) > 0) { first = CROP_LIST[i].key; break; }
        }
        if (first !== selectedCrop) { selectedCrop = first || ""; cropQtySel = 1; }
      }
      var none = total <= 0;
      cropChips.hidden = none;
      cropEmpty.hidden = !none;
      /* 2027-01-02 — 6종 전부 팔기: 채소·과일 좌판에서만, 팔 작물이 없으면 비활성. */
      if (own) cropConfirmOpen = false;
      if (total <= 0) cropConfirmOpen = false;
      var allSum = regular ? cropAllSummary() : {kinds: 0, units: 0, total: 0};
      cropSellAll.hidden = !!own;
      cropSellAll.disabled = allSum.units <= 0 || !ctx.sellAllCrops;
      cropSellAll.textContent = allSum.units > 0
        ? "전부 팔기 · " + allSum.kinds + "종 " + allSum.units.toLocaleString("ko-KR") + "개"
        : "전부 팔기";
      cropSellAll.setAttribute("aria-label", allSum.units > 0
        ? "보유 작물 " + allSum.kinds + "종 " + allSum.units + "개 전부 팔기 · " + ctx.formatWon(allSum.total)
        : "전부 팔기 · 팔 작물 없음");
      cropConfirm.hidden = !(cropConfirmOpen && regular && allSum.units > 0);
      if (!cropConfirm.hidden) {
        cropConfirmText.textContent = "작물 " + allSum.kinds + "종 " + allSum.units.toLocaleString("ko-KR")
          + "개 · 받을 총금액 " + ctx.formatWon(allSum.total);
        cropConfirmOk.setAttribute("aria-label", "작물 " + allSum.kinds + "종 " + allSum.units + "개 전부 판매 · "
          + ctx.formatWon(allSum.total) + " 받기");
      }
      cropChips.replaceChildren();
      if (!none) {
        list.forEach(function (c) {
          var n = cropHeld(c.key);
          var chip = make("button", "mkt-crop-chip");
          chip.type = "button";
          chip.dataset.crop = c.key;
          var img = make("img", "mkt-crop-ico");
          img.src = c.icon; img.alt = ""; img.draggable = false; img.decoding = "async";
          chip.appendChild(img);
          chip.appendChild(make("span", "mkt-crop-name", c.name));
          chip.appendChild(make("b", "mkt-crop-count", "\u00d7" + n.toLocaleString("ko-KR")));
          chip.classList.toggle("is-on", c.key === selectedCrop && n > 0);
          chip.classList.toggle("is-zero", n <= 0);
          chip.disabled = n <= 0;
          chip.setAttribute("aria-pressed", c.key === selectedCrop && n > 0 ? "true" : "false");
          chip.setAttribute("aria-label", c.name + " " + n + "개" + (n > 0 ? " · 판매 선택" : " · 없음"));
          chip.addEventListener("click", function () {
            if (!currentShop) return;
            if (cropHeld(c.key) <= 0) return;
            if (selectedCrop !== c.key) { selectedCrop = c.key; cropQtySel = 1; }
            refreshCropPanel();
          });
          cropChips.appendChild(chip);
        });
      }
      var sel = none ? null : cropDef(selectedCrop);
      var have = sel ? cropHeld(sel.key) : 0;
      if (!sel || have <= 0) { cropPick.hidden = true; cropAmount.textContent = ""; return; }
      cropQtySel = Math.max(1, Math.min(have, Math.floor(Number(cropQtySel) || 1)));
      var unit = cropUnitOf(sel.key);
      var amount = unit * cropQtySel;
      cropPick.hidden = false;
      cropPickName.textContent = sel.name;
      cropQtyEl.textContent = cropQtySel.toLocaleString("ko-KR") + "개";
      cropMinus.disabled = cropQtySel <= 1;
      cropPlus.disabled = cropQtySel >= have;
      cropAll.disabled = cropQtySel >= have;
      cropAmount.textContent = "+" + ctx.formatWon(amount);
      cropSell.disabled = amount <= 0;
      cropSell.setAttribute("aria-label", sel.name + " " + cropQtySel + "개 판매 · " + ctx.formatWon(amount));
    }
    cropChips.addEventListener("click", function (ev) { ev.stopPropagation(); });
    cropMinus.addEventListener("click", function () {
      if (!currentShop) return;
      cropQtySel = Math.max(1, cropQtySel - 1);
      refreshCropPanel();
    });
    cropPlus.addEventListener("click", function () {
      if (!currentShop) return;
      var have = cropHeld(selectedCrop);
      if (have <= 0) return;
      cropQtySel = Math.min(have, cropQtySel + 1);
      refreshCropPanel();
    });
    cropAll.addEventListener("click", function () {
      if (!currentShop) return;
      var have = cropHeld(selectedCrop);
      if (have <= 0) return;
      cropQtySel = have;
      refreshCropPanel();
    });
    cropSell.addEventListener("click", function () {
      if (!currentShop || !ctx.sellCrop) return;
      var key = currentShop.crop || selectedCrop;
      var def = cropDef(key);
      var have = cropHeld(key);
      var qty = Math.min(Math.max(1, cropQtySel), have);
      if (!def || qty <= 0) return;
      var res = ctx.sellCrop(key, qty);
      if (!res || !res.ok) {
        sheetNote.classList.add("is-warn");
        sheetNote.textContent = res && res.reason === "stock" ? "보유 수량이 모자라요." : "지금은 판매할 수 없어요.";
        refreshSheetNumbers();
        return;
      }
      sheetNote.classList.remove("is-warn");
      sheetNote.textContent = def.name + " " + qty.toLocaleString("ko-KR") + "개 판매 · +" + ctx.formatWon(res.total);
      playerEl.classList.add("is-happy");
      setTimeout(function () { playerEl.classList.remove("is-happy"); }, 520);
      cropQtySel = 1;
      refreshSheetNumbers();
      refreshHud();
    });
    cropSellAll.addEventListener("click", function () {
      if (!currentShop) return;
      var sum = cropAllSummary();
      if (sum.units <= 0) return;
      cropConfirmOpen = true;
      refreshCropPanel();
    });
    cropConfirmCancel.addEventListener("click", function () {
      cropConfirmOpen = false;
      refreshCropPanel();
    });
    cropConfirmOk.addEventListener("click", function () {
      if (!currentShop || !ctx.sellAllCrops) return;
      var sum = cropAllSummary();
      if (sum.units <= 0) { cropConfirmOpen = false; refreshSheetNumbers(); return; }
      var res = ctx.sellAllCrops();
      cropConfirmOpen = false;
      if (!res || !res.ok) {
        sheetNote.classList.add("is-warn");
        sheetNote.textContent = res && res.reason === "stock" ? "팔 수 있는 작물이 없어요." : "지금은 판매할 수 없어요.";
        refreshSheetNumbers();
        return;
      }
      sheetNote.classList.remove("is-warn");
      sheetNote.textContent = "작물 " + res.kinds + "종 " + res.units.toLocaleString("ko-KR") + "개 전부 판매 · +"
        + ctx.formatWon(res.total);
      playerEl.classList.add("is-happy");
      setTimeout(function () { playerEl.classList.remove("is-happy"); }, 520);
      cropQtySel = 1;
      refreshSheetNumbers();
      refreshHud();
    });


    /* ── 말풍선 ───────────────────────────────────────────── */
    function hideBubbles() {
      bubble.hidden = true;
      activeSpeaker = pinned = null;
    }
    function distance2(p) {
      if (p.el.hidden || p.off || p.el.style.display === "none" || !Number.isFinite(p.x)) return Infinity;
      var dx = me.x - p.x, dy = me.y - p.y;
      return dx*dx + dy*dy;
    }
    function showSpeaker(p) {
      if (p === activeSpeaker) return;
      activeSpeaker = p;
      bubble.hidden = !p;
      if (p) {
        var lines = p.shop && p.shop.merchant.lines.greet;
        bubble.textContent = pick(lines && lines.length ? lines : DATA.chatter);
        positionBubble();
      }
    }
    function positionBubble() {
      var p = activeSpeaker;
      if (!p) return;
      var h = parseFloat(p.img && p.img.style.height) || parseFloat(p.el.style.height) || 60;
      bubble.style.left = clamp(sx(p.x), view.x+60, view.x+view.vw-60) + "px";
      bubble.style.top = (sy(p.y)-h-5) + "px";
    }
    function updateNearby() {
      if (currentShop) { if (activeSpeaker) hideBubbles(); return; }
      if (clock >= nextCheck) {
        nextCheck = clock + .10;
        if (pinned && distance2(pinned) > 84*84) pinned = null;
        var best = pinned, limit = 72*72;
        if (!pinned) {
          for (var i = 0; i < speakers.length; i++) {
            var p = speakers[i], d = distance2(p);
            if (d <= limit) { limit = d; best = p; }
          }
          // Keep the current speaker through small changes in relative distance.
          var old = activeSpeaker ? distance2(activeSpeaker) : Infinity;
          if (old <= 84*84 && (!best || old <= limit*1.25)) best = activeSpeaker;
        }
        showSpeaker(best);
      }
      if (activeSpeaker) positionBubble();
    }

    /* ── 장부 열기·닫기 ───────────────────────────────────── */
    function liftFor() {
      /* 장부가 열리면 사장을 가리지 않게 카메라를 올린다(px)
         sy() 에는 화면 위로 숨긴 EXTRA 가 들어 있으니 빼고 화면 위치로 따진다.
         2026-12-25 — 장부가 커졌으니(사장님 초상화·1개 버튼) 고정값 대신 실제 높이를 잰다. */
      var sheetTop = stage.clientHeight - (sheet.offsetHeight || 226) - 14;
      var py = (sy(me.y) - EXTRA) * view.s;
      return clamp(py - (sheetTop - 30), 0, (EXTRA - 60) * view.s);
    }
    /* 사장님 등장 — 열 때마다·다른 매대로 바뀔 때마다 한 번씩 떠오른다 */
    function playVendorIn() {
      vendor.classList.remove("is-in");
      void vendor.offsetWidth;
      vendor.classList.add("is-in");
      clearTimeout(vendorTimer);
      vendorTimer = setTimeout(function () { vendor.classList.remove("is-in"); }, 460);
    }
    function openSheet(shop) {
      var swapping = Boolean(currentShop && currentShop.id !== shop.id && !sheet.hidden);
      currentShop = shop;
      /* 매대를 바꿔 열면 되팔기 수량·전부 팔기 확인은 처음부터 다시 */
      resellQtySel = 1;
      cropConfirmOpen = false;
      refreshSheetNumbers();
      var line = pick(shop.merchant.lines.greet);
      sheetLine.textContent = "\u201c" + line + "\u201d";
      sheetNote.textContent = "";
      sheet.hidden = false;
      stage.classList.add("has-sheet");
      requestAnimationFrame(function () {
        sheet.classList.add("is-open");
        playVendorIn();
      });
      if (swapping) playVendorIn();
      hint.classList.add("is-gone");
      hideBubbles();
      markNear(shop);
    }
    function closeSheet() {
      if (!currentShop) return;
      currentShop = null;
      cropConfirmOpen = false;
      resellQtySel = 1;
      sheet.classList.remove("is-open");
      stage.classList.remove("has-sheet");
      sheetNote.textContent = "";
      setTimeout(function () {
        if (!currentShop) sheet.hidden = true;
      }, 220);
    }
    sheetClose.addEventListener("click", closeSheet);
    talkBtn.addEventListener("click", function () {
      if (!currentShop) return;
      var lines = currentShop.merchant.lines;
      var pool = lines.deal.concat(lines.chat, lines.greet);
      var line = pick(pool);
      /* 지금 떠 있는 말과 같은 대사가 다시 나오지 않게 */
      for (var tries = 0; tries < 8 && ("\u201c" + line + "\u201d") === sheetLine.textContent; tries += 1) line = pick(pool);
      sheetLine.textContent = "\u201c" + line + "\u201d";
      sheetLine.classList.remove("is-talk");
      void sheetLine.offsetWidth;
      sheetLine.classList.add("is-talk");
    });
    /* 개수 버튼은 수량만 바꾼다(구매 안 됨) — [+1개][+10개][+50개] 누를 때마다 누적, 오늘 남은 재고까지 */
    packButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        if (!currentShop) return;
        var remaining = remainingOf(currentShop);
        if (remaining <= 0) return;
        var add = Number(b.dataset.pack) || 1;
        selectedQty = Math.max(1, Math.min(remaining, selectedQty + add));
        refreshSheetNumbers();
      });
    });
    qtyMinus.addEventListener("click", function () {
      if (!currentShop) return;
      selectedQty = Math.max(1, selectedQty - 1);
      refreshSheetNumbers();
    });
    qtyPlus.addEventListener("click", function () {
      if (!currentShop) return;
      var remaining = remainingOf(currentShop);
      if (remaining <= 0) return;
      selectedQty = Math.max(1, Math.min(remaining, selectedQty + 1));
      refreshSheetNumbers();
    });
    qtyReset.addEventListener("click", function () {
      if (!currentShop) return;
      selectedQty = remainingOf(currentShop) > 0 ? 1 : 0;
      refreshSheetNumbers();
    });
    /* 2026-12-25 현민 님 — "시장 사장님과의 대화": 매대마다 하루 1회 한정 · 누를 때마다 20% 확률로 흥정 10% 성공.
       이미 흥정한 매대는 다시 대화해도 할인 없이 일반 시장 사장님 말투만 나온다. */
    talkBtn.addEventListener("click", function () {
      if (!currentShop) return;
      var shop = currentShop;
      /* 2027-01-01 — 작물 전담 좌판은 내 작물을 사 가는 곳이라 흥정(10% 할인)이 없다. 대사만 바꾼다. */
      if (shop.crop) {
        var cropLines = shop.merchant.lines;
        var cropPool = cropLines.deal.concat(cropLines.chat, cropLines.greet);
        var cropLine = pick(cropPool);
        for (var cropTry = 0; cropTry < 8 && ("\u201c" + cropLine + "\u201d") === sheetLine.textContent; cropTry += 1) cropLine = pick(cropPool);
        sheetLine.textContent = "\u201c" + cropLine + "\u201d";
        sheetLine.classList.remove("is-talk");
        void sheetLine.offsetWidth;
        sheetLine.classList.add("is-talk");
        refreshSheetNumbers();
        return;
      }
      var success = false;
      if (!haggledOf(shop) && Math.random() < HAGGLE_CHANCE) {
        var rec = dailyRecord();
        rec.haggle[shop.id] = true;
        success = true;
        markHaggleStall(shop);
      }
      var line;
      if (success) {
        line = pick(HAGGLE_LINES);
      } else {
        var lines = shop.merchant.lines;
        var pool = lines.deal.concat(lines.chat, lines.greet);
        line = pick(pool);
        for (var tries = 0; tries < 8 && ("\u201c" + line + "\u201d") === sheetLine.textContent; tries += 1) line = pick(pool);
      }
      sheetLine.textContent = "\u201c" + line + "\u201d";
      sheetLine.classList.remove("is-talk");
      void sheetLine.offsetWidth;
      sheetLine.classList.add("is-talk");
      refreshSheetNumbers();
      if (success) {
        /* 흥정 성공은 산 것과 별개로 바로 저장한다 */
        if (typeof ctx.save === "function") { try { ctx.save(); } catch (error) { /* 다음 저장에서 */ } }
        sheetNote.classList.remove("is-warn");
        sheetNote.textContent = "흥정 성공! 오늘 이 매대는 10% 할인돼요.";
      }
    });
    /* 2026-12-25 — 아래 [구매 · 총액] 버튼을 눌렀을 때만 실제로 산다(기존 ctx.buy 한 곳).
       선택 수량(qty)만큼 사고, 산 뒤에는 수량을 다시 1개로 돌린다. 상인 재고도 그만큼 준다. */
    buyBtn.addEventListener("click", function () {
      if (!currentShop) return;
      var shop = currentShop;
      var item = itemOf(shop);
      if (!item) return;
      var deal = dealOf(shop);
      var haggled = haggledOf(shop);
      var qty = selectedQty;
      var remaining = remainingOf(shop);
      if (qty < 1 || qty > remaining) { refreshSheetNumbers(); return; }
      /* 흥정·특가가 반영된 단가로 넘긴다 — 재고·현금 계산은 기존 ctx.buy 그대로 */
      var unit = haggleUnit(deal ? deal.unit : item.unit, shop);
      var bought = {key: item.key, name: item.name, unit: unit, note: item.note};
      /* 오늘 산 개수를 먼저 적고 ctx.buy(→ onChange 로 저장) — 실패하면 되돌린다. */
      var rec = dailyRecord();
      rec.sold[shop.id] = (Number(rec.sold[shop.id]) || 0) + qty;
      var result = ctx.buy(bought, qty);
      if (!result || !result.ok) {
        rec.sold[shop.id] = Math.max(0, (Number(rec.sold[shop.id]) || 0) - qty);
        sheetNote.textContent = result && result.reason === "cash"
          ? "현금이 부족해요." : "지금은 살 수 없어요.";
        sheetNote.classList.add("is-warn");
        refreshSheetNumbers();
        return;
      }
      sheetNote.classList.remove("is-warn");
      sheetNote.textContent = ctx.formatWon(result.cost) + " \u2014 " + item.name + " " + qty
        + "개를 " + (haggled ? "흥정해서 " : (deal ? "특가로 " : "")) + "사 왔어요.";
      playerEl.classList.add("is-happy");
      setTimeout(function () { playerEl.classList.remove("is-happy"); }, 520);
      selectedQty = remainingOf(shop) > 0 ? 1 : 0;
      refreshSheetNumbers();
      refreshHud();
    });


    /* ── 가까운 매대 표시 ─────────────────────────────────── */
    function markNear(shop) {
      if (me.near === shop) return;
      Object.keys(shopNodes).forEach(function (id) {
        var node = shopNodes[id];
        var on = shop ? (id === shop.id) : false;
        node.el.classList.toggle("is-near", on);
        if (node.merchant) node.merchant.classList.toggle("is-near", on);
      });
      me.near = shop || null;
    }
    function nearestShop() {
      var best = null, bestD = 1e9;
      spots.forEach(function (sp) {
        var d = Math.hypot(me.x - sp.x, me.y - (sp.y + (sp.shop.counter ? STAND.counter : STAND.stall)));
        if (d < bestD) { bestD = d; best = sp.shop; }
      });
      return {shop: best, dist: bestD};
    }

    /* ── 이동 ─────────────────────────────────────────────── */
    /* ── 길 찾기 — 매대를 돌아가는 길 ───────────────────────
       격자(16단위)에서 BFS로 최단 길을 찾아 그 길을 따라 걸어간다.
       목표를 정했을 때만 계산하고, 걷는 동안은 점만 넘긴다. */
    var GRID = 12;
    var GW = 0;
    var GH = 0;
    function sizeGrid() {
      GW = Math.floor((WALK.maxX - WALK.minX) / GRID) + 1;
      GH = Math.floor((WALK.maxY - WALK.minY) / GRID) + 1;
    }
    sizeGrid();
    function cellFree(cx, cy) {
      if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) return false;
      return !blocked(WALK.minX + cx * GRID, WALK.minY + cy * GRID);
    }
    function findPath(tx, ty) {
      var sx = clamp(Math.round((me.x - WALK.minX) / GRID), 0, GW - 1);
      var sy = clamp(Math.round((me.y - WALK.minY) / GRID), 0, GH - 1);
      var gx = clamp(Math.round((tx - WALK.minX) / GRID), 0, GW - 1);
      var gy = clamp(Math.round((ty - WALK.minY) / GRID), 0, GH - 1);
      if (!cellFree(gx, gy)) {
        /* 목표 칸이 막혀 있으면 가까운 빈 칸으로 */
        var best = null, bestD = 1e9;
        for (var yy = Math.max(0, gy - 4); yy <= Math.min(GH - 1, gy + 4); yy += 1) {
          for (var xx = Math.max(0, gx - 4); xx <= Math.min(GW - 1, gx + 4); xx += 1) {
            if (!cellFree(xx, yy)) continue;
            var d = (xx - gx) * (xx - gx) + (yy - gy) * (yy - gy);
            if (d < bestD) { bestD = d; best = [xx, yy]; }
          }
        }
        if (!best) return null;
        gx = best[0]; gy = best[1];
      }
      var total = GW * GH;
      var prev = new Int32Array(total).fill(-1);
      var seen = new Uint8Array(total);
      var queue = [sy * GW + sx];
      seen[sy * GW + sx] = 1;
      var head = 0;
      var goal = gy * GW + gx;
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      while (head < queue.length) {
        var cur = queue[head]; head += 1;
        if (cur === goal) break;
        var cy2 = (cur / GW) | 0, cx2 = cur - cy2 * GW;
        for (var i = 0; i < dirs.length; i += 1) {
          var nx2 = cx2 + dirs[i][0], ny2 = cy2 + dirs[i][1];
          if (!cellFree(nx2, ny2)) continue;
          /* 대각선은 양옆 칸도 비어야 지나간다 */
          if (dirs[i][0] && dirs[i][1] && (!cellFree(cx2 + dirs[i][0], cy2) || !cellFree(cx2, cy2 + dirs[i][1]))) continue;
          var id = ny2 * GW + nx2;
          if (seen[id]) continue;
          seen[id] = 1;
          prev[id] = cur;
          queue.push(id);
        }
      }
      if (!seen[goal]) return null;
      var path = [];
      var at = goal;
      while (at !== -1 && at !== sy * GW + sx) {
        var py2 = (at / GW) | 0, px2 = at - py2 * GW;
        path.push([WALK.minX + px2 * GRID, WALK.minY + py2 * GRID]);
        at = prev[at];
      }
      path.reverse();
      path.push([tx, ty]);
      return path;
    }

    function walkTo(x, y, shop) {
      me.tx = clamp(x, WALK.minX, WALK.maxX);
      me.ty = clamp(y, WALK.minY, WALK.maxY);
      me.path = findPath(me.tx, me.ty) || [];
      me.want = shop || null;
      me.walking = true;
      if (!shop || !pinned || pinned.shop !== shop) hideBubbles();
      if (shop) closeSheet();
    }
    function goToShop(shop) {
      var node = shopNodes[shop.id];
      var sp = node && node.sp;
      if (!sp) return;
      var target = standSpot(sp);
      if (Math.hypot(me.x - target.x, me.y - target.y) < 12) {
        me.walking = false;
        openSheet(shop);
        return;
      }
      walkTo(target.x, target.y, shop);
    }
    function arrive() {
      me.walking = false;
      if (me.want) {
        var shop = me.want;
        me.want = null;
        openSheet(shop);
      }
    }

    /* ── 손짓 ─────────────────────────────────────────────── */
    padButtons.forEach(function (b) {
      ["pointerdown"].forEach(function (evt) {
        b.el.addEventListener(evt, function (e) {
          e.preventDefault();
          e.stopPropagation();
          me.holdX = b.dx;
          me.holdY = b.dy;
          me.walking = false;
          me.want = null;
          animHold = true;
          hideBubbles();
          closeSheet();
          if (b.dx) me.face = b.dx < 0 ? -1 : 1;
          hint.classList.add("is-gone");
        });
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (evt) {
        b.el.addEventListener(evt, function () {
          me.holdX = 0;
          me.holdY = 0;
          animHold = false;
        });
      });
    });

    /* 바닥 누르기 → 그 자리로 / 좌판 누르기 → 가게 앞으로 (좌판 핸들러가 먼저 받는다) */
    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button, .mkt-sheet, .mkt-hud, .mkt-pad, .mkt-list, .mkt3d-merchant, .mkt3d-counter")) return;
      var rect = stage.getBoundingClientRect();
      var lx = (e.clientX - rect.left) / view.s + view.x;
      var ly = (e.clientY - rect.top) / view.s + view.lift / view.s + EXTRA + view.y;
      var wx = lx - view.cx;
      var wy = (ly - Y0) / D.k;
      closeSheet();
      me.want = null;
      walkTo(wx, wy, null);
      hint.classList.add("is-gone");
    });
    stage.addEventListener("scroll", function () {
      if (stage.scrollLeft) stage.scrollLeft = 0;
      if (stage.scrollTop) stage.scrollTop = 0;
    });
    stage.tabIndex = 0;
    stage.addEventListener("keydown", function (e) {
      var map = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]};
      var dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      me.holdX = dir[0];
      me.holdY = dir[1];
      me.walking = false;
      animHold = true;
      closeSheet();
      setTimeout(function () { me.holdX = 0; me.holdY = 0; animHold = false; }, 260);
    });

    /* ── 지나가는 화물트럭·냉동탑차 ─────────────────────────
       가끔 한 대씩(다 지나가면 11~20초 뒤 다음 차) 입구 통로를 가로지른다.
       지나는 줄은 첫 좌판 줄의 천막·이름표보다 위라, 지나가는 동안에도 이름표와
       상단 정보바를 가리지 않는다. 그림은 정측면(살짝 위에서 내려다본 탑다운 측면)으로
       오른쪽을 보고 서 있으니 왼쪽으로 갈 때 뒤집는다. */
    var clock = 0;
    var truck = {active: null, next: 2.6, idx: -1};
    function placeTruck() {
      var a = truck.active;
      if (!a) return;
      a.el.style.left = (view.cx + a.x) + "px";
      a.el.style.top = view.truckBase + "px";
      a.el.style.width = a.w + "px";
      a.el.style.zIndex = 100 + Math.round(view.truckY / 4);
      var bob = reduceMotion.matches ? 0 : Math.sin(clock * 7 + a.seed) * 0.55;
      a.el.style.transform = "translate(-50%, -100%) scaleX(" + (a.dir < 0 ? -1 : 1)
        + ") translateY(" + bob.toFixed(2) + "px)";
    }
    function spawnTruck(dir) {
      if (!truckEls.length) return null;
      if (truck.active) truck.active.el.hidden = true;
      truck.idx = (truck.idx + 1) % truckEls.length;
      var t = truckEls[truck.idx];
      var w = (t.data.w || 86) * depthScale(view.truckY);
      var d = dir || (Math.random() < 0.5 ? 1 : -1);
      truck.active = {
        el: t.el,
        w: w,
        dir: d,
        x: -d * (view.camW / 2 + w),
        speed: (view.camW + w * 2.4) / (t.data.sec || 9),
        seed: Math.random() * 6,
      };
      t.el.hidden = false;
      placeTruck();
      return truck.active;
    }

    /* ── 한 프레임 ─────────────────────────────────────────── */
    function tick(now) {
      if (destroyed || !stage.isConnected || (ctx.isOpen && !ctx.isOpen())) {
        destroyed = true;
        stage.dataset.stopped = "1";
        raf = 0;
        return;
      }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      clock += dt;

      var step = D.speed * dt;
      if (me.holdX || me.holdY) {
        var len = Math.sqrt(me.holdX * me.holdX + me.holdY * me.holdY) || 1;
        stepToward(me.x + me.holdX / len * 40, me.y + me.holdY / len * 40, step);
      } else if (me.walking) {
        var aim = (me.path && me.path.length) ? me.path[0] : [me.tx, me.ty];
        var dx = aim[0] - me.x, dy = aim[1] - me.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= 7 && me.path && me.path.length > 1) {
          me.path.shift();
        } else if (dist <= step) {
          me.x = aim[0];
          me.y = aim[1];
          if (me.path && me.path.length) {
            me.path.shift();
            if (!me.path.length) arrive();
          } else {
            arrive();
          }
        } else {
          var moved = stepToward(aim[0], aim[1], step);
          if (!moved) {
            /* 매대에 완전히 막혀 못 가면 그 자리에서 멈춘다 */
            me.walking = false;
            if (me.want) {
              var want = me.want;
              me.want = null;
              if (Math.sqrt(Math.pow(me.x - me.tx, 2) + Math.pow(me.y - me.ty, 2)) < 70) openSheet(want);
            }
          }
        }
      }

      refreshPlayer();
      stepSecretary(dt);
      followPlayer(dt);

      // Share a 20 Hz budget across walkers and animals without slowing the player.
      elapsedPassers += dt;
      if (elapsedPassers >= .05) {
        var pdt = elapsedPassers;
        elapsedPassers = 0;
        stepPets(pdt);
        passers.forEach(function (p) {
          if (p.el.hidden) return;
          var d = p.data;
          var lane = LANES[p.laneId];
          if (!lane || lane.len < 1) return;
          if (p.pause > 0) {
            p.pause -= pdt;
          } else {
            p.f += ((d.speed * pdt) / lane.len) * p.dir;
            if (p.f >= d.b) { p.f = d.b; p.dir = -1; p.pause = 1 + Math.random() * 2.2; }
            if (p.f <= d.a) { p.f = d.a; p.dir = 1; p.pause = 1 + Math.random() * 2.2; }
          }
          var pt = lanePoint(lane, p.f * lane.len);
          if (Math.abs(pt[0] - p.x) > 1.2) p.face = pt[0] < p.x ? -1 : 1;
          p.x = pt[0];
          p.y = pt[1];
          if (view.follow) {
            var off = outside(sx(p.x), sy(p.y), 90);
            if (off !== p.off) { p.el.style.display = off ? "none" : ""; p.off = off; }
            if (off) return;
          }
          var phP = D.actorHeight * HI.passer * (d.stature || 1) * depthScale(p.y);
          if (!p.__ph || Math.abs(p.__ph - phP) >= 1.5) {
            p.__ph = phP;
            p.img.style.height = phP + "px";
          }
          p.el.style.left = sx(p.x) + "px";
          p.el.style.top = sy(p.y) + "px";
          p.el.style.zIndex = 100 + Math.round(p.y / 4);
          p.el.classList.toggle("is-left", p.face < 0);
        });
      }

      updateNearby();

      /* 화물트럭 — 다 지나가면 잠시 쉬었다 다음 차 */
      if (truck.active) {
        var tr = truck.active;
        tr.x += tr.dir * tr.speed * dt;
        if (tr.dir > 0 ? tr.x > view.camW / 2 + tr.w : tr.x < -view.camW / 2 - tr.w) {
          tr.el.hidden = true;
          truck.active = null;
          truck.next = clock + 11 + Math.random() * 9;
        } else {
          placeTruck();
        }
      } else if (clock >= truck.next) {
        spawnTruck();
      }

      /* 가까운 매대 */
      if (me.x !== nearX || me.y !== nearY) {
        nearX = me.x; nearY = me.y;
        var near = nearestShop();
        markNear(near.dist < 52 ? near.shop : null);
      }

      /* 장부가 열려 있으면 카메라를 부드럽게 올린다 */
      var wantLift = currentShop && !view.follow ? liftFor() : 0;
      if (Math.abs(wantLift - view.lift) > 0.4) {
        view.lift += (wantLift - view.lift) * Math.min(1, dt * 7);
        if (Math.abs(wantLift - view.lift) <= 0.4) view.lift = wantLift;
        applyCam();
      }

      if (!lastHud || now - lastHud > 900) { lastHud = now; refreshHud(); }
      raf = requestAnimationFrame(tick);
    }

    /* ── 시작 ─────────────────────────────────────────────── */
    var sizeObserver = null;
    layout();
    refreshHud();
    /* 그림이 다 받아진 뒤 한 번 더 — 트럭이 지나는 줄을 천막 꼭대기에 맞춘다 */
    setTimeout(function () { if (!destroyed && stage.isConnected) layout(); }, 600);
    setTimeout(function () { hint.classList.add("is-gone"); }, 7000);
    armListAutoHide();
    if (window.ResizeObserver) {
      sizeObserver = new ResizeObserver(function () {
        if (stage.clientWidth !== view.w || stage.clientHeight !== view.h) layout();
      });
      sizeObserver.observe(stage);
    } else {
      window.addEventListener("resize", layout);
    }
    raf = requestAnimationFrame(tick);

    var cleanupWatch = setInterval(function () {
      if (!stage.isConnected || (ctx.isOpen && !ctx.isOpen())) {
        destroyed = true;
        clearInterval(cleanupWatch);
        if (sizeObserver) sizeObserver.disconnect();
        if (raf) cancelAnimationFrame(raf);
      }
    }, 900);

    return {
      stage: stage,
      goToShop: goToShop,
      deals: DEALS.map(function (d) {
        return {id: d.shop.id, name: d.shop.name, rate: d.rate, unit: d.unit, base: d.item.unit};
      }),
      spawnTruck: spawnTruck,
      truckAt: function () { return truck.active; },
    };
  }

  window.SGBMarket = {mount: mount};
})();
