"use strict";

/* =========================================================================
   시장 화면 데이터 — 2026-12-05 현민 님
   "식자재 구입 버튼을 누르면 시장이 나오게 해서, 시장 안에서 내 캐릭터가
    물건을 구입할 수 있게."

   이 파일은 **배경 그림·화면 코드(market.js)와 분리한 데이터**다.
   · 나중에 배경을 카툰 렌더링 3D로 갈아끼워도 여기 적힌 상점 자리·품목 연결·
     상인 대사·지나가는 손님은 그대로 쓸 수 있게 좌표와 글만 담았다.
   · 품목 이름·가격은 여기 적지 않는다 — management.js의 INGREDIENTS 한 곳이
     기준이다. 상점은 item 키로 그 품목을 가리킨다(가격이 두 곳에서 갈라지지 않게).
   · 좌표는 디자인 단위(세로 640 기준)다. market.js가 화면 높이에 맞춰 배율만 곱한다.
   ========================================================================= */
window.SGB_MARKET_DATA = {
  design: {
    width: 1600,      // 시장 전체 폭(디자인 단위) — 화면보다 넓다
    height: 640,      // 세로 기준
    actorHeight: 136, // 기준 캐릭터 프레임(세로 640 기준)
    feet: 556,        // 캐릭터 발이 딛는 바닥 높이(위에서부터)
    stallBottom: 574, // 좌판 밑동
    stallWidth: 260,  // 좌판 하나의 폭
    walkMin: 60,
    walkMax: 1520,
  },


  /* ── 상점 4곳 ─────────────────────────────────────────────────────────
     item 은 management.js INGREDIENTS 의 key.
     sign 은 좌판 그림의 빈 나무팻말 위에 얹는 한글 간판(%).
     tags 는 좌판에 붙는 손글씨 값표(%).
     merchant.at 은 좌판 왼쪽 끝에서 몇 %에 서는지, stature 는 기준 키의 비율. */
  shops: [
    {
      id: "veg",
      name: "태수네 채소·과일",
      short: "채소·과일",
      item: "veg",
      x: 320,
      art: "assets/market/stall-veg-cut.webp",
      artW: 260,
      sign: {text: "채소 · 과일", left: 51, top: 15, width: 48, rot: -1.5},
      tags: [
        {text: "오늘 특가", left: 18, top: 47, rot: -7},
        {text: "국내산", left: 84, top: 44, rot: 5},
      ],
      merchant: {
        name: "김태수",
        role: "채소 장수",
        img: "assets/sd-citizens-extra/김태수.webp",
        at: 86,
        lines: {
          greet: [
            "어서 와요! 새벽에 경매장에서 직접 골라 온 채소예요.",
            "아이고 반가워라. 오늘 채소가 아주 싱싱해요.",
          ],
          deal: [
            "채소·과일 50개 묶음이면 값 빼고 드려요. 시장 단골이잖아요.",
            "국내산 사과 들어왔어요. 한 상자 가득 채워 드릴까요?",
          ],
          chat: [
            "새벽 시장에 나와 봐야 진짜 값이 보여요.",
            "시장이 이렇게 시끄러워야 장사가 잘 되는 거예요.",
          ],
        },
      },
    },
    {
      id: "meat",
      name: "선영 정육·수산",
      short: "정육·수산",
      item: "meat",
      x: 680,
      art: "assets/market/stall-meat-cut.webp",
      artW: 260,
      sign: {text: "정육 · 수산", left: 50, top: 9, width: 34, rot: 1},
      tags: [
        {text: "오늘 손질", left: 16, top: 45, rot: -5},
        {text: "제주 갈치", left: 82, top: 41, rot: 6},
      ],
      merchant: {
        name: "박선영",
        role: "정육·수산",
        img: "assets/sd-citizens-extra/박선영.webp",
        at: 86,
        lines: {
          greet: [
            "어서 오세요. 오늘 아침에 손질한 고기와 생선이에요.",
            "칼 한 번만 대면 돼요. 어느 걸로 드릴까요?",
          ],
          deal: [
            "정육·수산 50개 묶음이면 뼈째 손질해서 드려요.",
            "생선은 오늘 들어온 게 마지막이에요. 지금 사 두세요.",
          ],
          chat: [
            "생선은 눈이 맑아야 해요. 그거 하나만 보면 돼요.",
            "새벽에 배 들어오면 시장이 확 살아나죠.",
          ],
        },
      },
    },
    {
      id: "dairy",
      name: "정희네 유제품·소스",
      short: "유제품·소스",
      item: "dairy",
      x: 1040,
      art: "assets/market/stall-dairy-cut.webp",
      artW: 260,
      sign: {text: "유제품 · 소스", left: 50, top: 8, width: 52, rot: -1},
      tags: [
        {text: "아침 우유", left: 20, top: 45, rot: -6},
        {text: "수제 소스", left: 80, top: 46, rot: 4},
      ],
      merchant: {
        name: "이정희",
        role: "유제품·소스",
        img: "assets/sd-citizens-extra/이정희.webp",
        at: 86,
        lines: {
          greet: [
            "어서 오세요. 오늘 아침에 온 우유가 있어요.",
            "치즈 한 조각 맛보고 가요. 시장 인심이에요.",
          ],
          deal: [
            "유제품·소스 50개 묶음이면 아이스박스에 넣어 드려요.",
            "소스는 이번 주에 담근 게 제일 맛있어요.",
          ],
          chat: [
            "우유는 아침에 사야 신선해요. 저는 그렇게 배웠어요.",
            "가게 앞에서 손님들 수다 떠는 게 제일 재밌어요.",
          ],
        },
      },
    },
    {
      id: "drink",
      name: "홍도 음료·포장",
      short: "음료·포장재",
      item: "drink",
      x: 1400,
      art: "assets/market/stall-drink-cut.webp",
      artW: 260,
      sign: {text: "음료 · 포장재", left: 53, top: 8, width: 48, rot: 1.5},
      tags: [
        {text: "컵 반값", left: 18, top: 48, rot: 6},
        {text: "박스로 사가요", left: 82, top: 44, rot: -4},
      ],
      merchant: {
        name: "김홍도",
        role: "음료·포장재",
        img: "assets/sd-normal/김홍도.webp",
        at: 86,
        lines: {
          greet: [
            "어서 오세요! 음료도 컵도 다 있어요.",
            "가게 하시나 봐요? 박스로 사 가면 싸요.",
          ],
          deal: [
            "음료·포장재 50개 묶음이면 박스째 드려요.",
            "컵은 오늘 반값이에요. 이때 사 두세요.",
          ],
          chat: [
            "장사는 손님 얼굴 외우는 게 반이에요.",
            "저녁에 시장 불 다 켜지면 여기가 제일 예뻐요.",
          ],
        },
      },
    },
  ],

  /* ── 지나가는 손님 — 시장이 살아 있게 좌우로 오간다 ──────────────── */
  passersby: [
    {name: "윤정아", img: "assets/sd-citizens-extra/윤정아.webp", stature: .98, speed: 34, start: 760, min: 220, max: 1480, depth: 12,
      lines: ["아이고, 사람 많네.", "오늘은 뭐 사 갈까?"]},
    {name: "강민구", img: "assets/sd-citizens-extra/강민구.webp", stature: 1, speed: 27, start: 480, min: 110, max: 1500, depth: 4,
      lines: ["어묵 냄새가 진동을 하네.", "한 바퀴 돌고 올게요."]},
    {name: "유관순", img: "assets/sd-citizens-extra/유관순.webp", stature: .98, speed: 38, start: 1180, min: 160, max: 1500, depth: 16,
      lines: ["이 시장은 늘 정겹네요.", "채소가 참 싱싱해 보여요."]},
    {name: "사미르", img: "assets/sd-citizens-extra/사미르.webp", stature: 1.02, speed: 24, start: 260, min: 100, max: 1440, depth: 8,
      lines: ["한국 시장은 처음이에요!", "저 과일 좀 봐요."]},
    {name: "한지연", img: "assets/sd-citizens-extra/한지연.webp", stature: .99, speed: 31, start: 1020, min: 140, max: 1500, depth: 20,
      lines: ["장바구니가 벌써 무거워.", "여기 값이 참 착해요."]},
  ],

  /* ── 소품 — 좌판 사이를 빽빽하게 채우는 상자·자루·값표·천막 ───────
     t: crate(나무/빨강/초록 상자) sack(마대자루) basket(바구니) icebox(파란 아이스박스)
        tag(손글씨 값표) banner(세로 현수막) parasol(파라솔) steam(김이 오르는 가마) puddle(물기)
     x 는 세계 왼쪽에서, bottom 은 세계 바닥에서부터의 거리(디자인 단위). */
  props: [
    /* 입구 */
    {t: "crate", x: 206, bottom: 70, w: 52, tone: "red", goods: "#d8523c"},
    {t: "crate", x: 252, bottom: 70, w: 44, tone: "wood"},
    {t: "sack", x: 292, bottom: 70, h: 54},
    /* 1·2번 좌판 사이 */
    {t: "crate", x: 452, bottom: 70, w: 48, tone: "green", goods: "#79a93a"},
    {t: "crate", x: 496, bottom: 70, w: 42, tone: "wood"},
    {t: "basket", x: 536, bottom: 70},
    {t: "parasol", x: 566, bottom: 70, tone: "red"},
    /* 2·3번 좌판 사이 */
    {t: "icebox", x: 800, bottom: 70},
    {t: "crate", x: 846, bottom: 70, w: 44, tone: "wood"},
    {t: "sack", x: 890, bottom: 70, h: 50},

    /* 3·4번 좌판 사이 */
    {t: "crate", x: 1160, bottom: 70, w: 50, tone: "red", goods: "#c9b26a"},
    {t: "basket", x: 1206, bottom: 70},
    {t: "sack", x: 1244, bottom: 70, h: 48},
    /* 오른쪽 끝 */
    {t: "crate", x: 1500, bottom: 70, w: 50, tone: "green", goods: "#6aa6c9"},
    {t: "crate", x: 1546, bottom: 70, w: 44, tone: "wood"},
    {t: "basket", x: 1566, bottom: 70},
    /* 김이 오르는 가마 — 좌판 사이 빈틈 */
    {t: "steam", x: 880, bottom: 200},
    /* 바닥 물기 */
    {t: "puddle", x: 400, bottom: 54},
    {t: "puddle", x: 1110, bottom: 46},
    {t: "puddle", x: 740, bottom: 42},
  ],
};
