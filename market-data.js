"use strict";

/* =========================================================================
   동네 시장 화면 데이터 — 2026-12-05 현민 님
   "식자재 구입 버튼을 누르면 시장이 나오게 해서, 시장 안에서 내 캐릭터가
    물건을 구입할 수 있게."

   2026-12-12 — 위에서 내려다보는 3D 장터로 (현민 님)
   "식자재 구입을 지금 후면으로 보이잖아. 이걸 위에서 보는 화면으로 3D로 바꿔줄 수 있을까."
   "위에서 보고, 사이드 쪽으로 전체적으로 ㄷ자 모양으로 그 상점이 전체적으로 보이게 해주고,
    가운데에 매대도 좀 보이게 해주고. 그래서 매대 숫자를 좀 늘려보자."
   "그리고 시장스러운 분위기 좀 내주고."

   · 좌표는 **세계 단위**다. x 는 시장 가운데(0)에서 좌우로, y 는 깊이(0 = 먼 쪽 끝,
     depth = 화면 앞쪽 끝). 화면 세로 = top + y × k (design.k). market.js가 화면 크기에
     맞춰 배율만 곱한다.
   · 상점은 side 로 자리를 가리킨다 — back(화면 위) · left · right 세 면이 ㄷ자를 이루고,
     island 는 가운데 낮은 매대다. 자리 좌표는 market.js가 배치표(design.slots)대로 잡는다.
   · 품목 이름·가격은 여기 적지 않는다 — management.js의 INGREDIENTS 한 곳이 기준이다.
     상점은 item 키로 그 품목을 가리킨다(가격이 두 곳에서 갈라지지 않게).
   · 매대를 늘려도 새 품목을 만들지 않는다. 있는 네 품목(채소·과일 / 정육·수산 /
     유제품·소스 / 음료·포장재)을 여러 좌판이 나눠 파는 것뿐이다.
   ========================================================================= */
window.SGB_MARKET_DATA = {
  design: {
    width: 390,        // 기준 화면 폭(디자인 단위) — 이 폭에서 아래 자리들이 한눈에 들어온다
    depth: 1050,       // 시장 깊이(세계 단위)
    k: 0.62,           // 깊이 → 화면 세로 비율 (비스듬히 내려다보는 각도)
    top: 132,          // 먼 시장 띠 높이(디자인 단위)
    actorHeight: 96,   // 캐릭터 키(디자인 단위)
    stallWidth: 92,    // 좌판 하나의 폭(디자인 단위)
    speed: 300,        // 걷는 속도(세계 단위/초)
    turn: 9,           // 방향을 바꾸는 부드러움

    /* ㄷ자 배치 — x 는 가운데에서의 거리, 바닥 y 는 깊이 */
    slots: {
      legX: 139,       // 좌·우 줄이 서는 가운데에서의 거리
      backY: 196,      // 뒤 줄(위쪽 가로) 좌판이 딛는 깊이
      legY: [336, 552, 768],  // 좌·우 줄 세 자리
      islandY: [452, 652, 852],  // 가운데 매대 세 줄
      walk: {minX: -152, maxX: 152, minY: 212, maxY: 1012},  // 걸을 수 있는 범위
    },
  },

  /* ── 좌판 9곳 + 가운데 매대 3곳 ─────────────────────────────────────────
     side: back | left | right | island
     item: management.js INGREDIENTS 의 key — 네 품목을 여러 좌판이 나눠 판다
     sign: 좌판 그림의 빈 나무팻말 위에 얹는 한글 간판(그림 대비 %)
     tags: 좌판에 붙는 손글씨 값표(%)
     merchant.at: 좌판 왼쪽 끝에서 몇 %에 서는지 */
  shops: [
    /* 뒤 줄 — 화면 위 가로 */
    {
      id: "veg-back", side: "back", item: "veg",
      name: "태수네 채소·과일", short: "채소·과일",
      art: "assets/market/stall-veg-cut.webp",
      sign: {text: "채소 · 과일", left: 51, top: 15, width: 48, rot: -1.5},
      tags: [{text: "오늘 특가", left: 18, top: 47, rot: -7}],
      merchant: {
        name: "김태수", role: "채소 장수", img: "assets/sd-citizens-extra/김태수.webp", at: 84,
        lines: {
          greet: ["어서 와요! 새벽에 경매장에서 직접 골라 온 채소예요.", "아이고 반가워라. 오늘 채소가 아주 싱싱해요."],
          deal: ["채소·과일 50개 묶음이면 값 빼고 드려요. 시장 단골이잖아요.", "국내산 사과 들어왔어요. 한 상자 가득 채워 드릴까요?"],
          chat: ["새벽 시장에 나와 봐야 진짜 값이 보여요.", "시장이 이렇게 시끄러워야 장사가 잘 되는 거예요."],
        },
      },
    },
    {
      id: "meat-back", side: "back", item: "meat",
      name: "선영 정육·수산", short: "정육·수산",
      art: "assets/market/stall-meat-cut.webp",
      sign: {text: "정육 · 수산", left: 50, top: 9, width: 34, rot: 1},
      tags: [{text: "오늘 손질", left: 16, top: 45, rot: -5}],
      merchant: {
        name: "박선영", role: "정육·수산", img: "assets/sd-citizens-extra/박선영.webp", at: 84,
        lines: {
          greet: ["어서 오세요. 오늘 아침에 손질한 고기와 생선이에요.", "칼 한 번만 대면 돼요. 어느 걸로 드릴까요?"],
          deal: ["정육·수산 50개 묶음이면 뼈째 손질해서 드려요.", "생선은 오늘 들어온 게 마지막이에요. 지금 사 두세요."],
          chat: ["생선은 눈이 맑아야 해요. 그거 하나만 보면 돼요.", "새벽에 배 들어오면 시장이 확 살아나죠."],
        },
      },
    },
    {
      id: "dairy-back", side: "back", item: "dairy",
      name: "정희네 유제품·소스", short: "유제품·소스",
      art: "assets/market/stall-dairy-cut.webp",
      sign: {text: "유제품 · 소스", left: 50, top: 8, width: 50, rot: -1},
      tags: [{text: "아침 우유", left: 20, top: 45, rot: -6}],
      merchant: {
        name: "이정희", role: "유제품·소스", img: "assets/sd-citizens-extra/이정희.webp", at: 84,
        lines: {
          greet: ["어서 오세요. 오늘 아침에 온 우유가 있어요.", "치즈 한 조각 맛보고 가요. 시장 인심이에요."],
          deal: ["유제품·소스 50개 묶음이면 아이스박스에 넣어 드려요.", "소스는 이번 주에 담근 게 제일 맛있어요."],
          chat: ["우유는 아침에 사야 신선해요. 저는 그렇게 배웠어요.", "가게 앞에서 손님들 수다 떠는 게 제일 재밌어요."],
        },
      },
    },

    /* 뒤 줄 — 넓은 화면(PC)에서만 다섯 자리로 늘어난다 */
    {
      id: "drink-back-extra", side: "back", item: "drink", extra: true,
      name: "필주 음료 좌판", short: "음료·포장재",
      art: "assets/market/stall-drink-cut.webp",
      sign: {text: "음료 좌판", left: 53, top: 8, width: 42, rot: 1},
      tags: [{text: "한 상자", left: 18, top: 48, rot: 5}],
      merchant: {
        name: "박지원", role: "음료 좌판", img: "assets/sd-normal/박지원.webp", at: 84,
        lines: {
          greet: ["음료 한 상자면 한참 갑니다.", "포장재도 여기서 다 챙겨 가세요."],
          deal: ["음료·포장재 50개면 박스째 드려요.", "오늘 들어온 컵이 마지막이에요."],
          chat: ["장사는 재고를 미리 채워 두는 게 반이에요.", "시장은 발이 넓어야 사람이 와요."],
        },
      },
    },
    {
      id: "veg-back-extra", side: "back", item: "veg", extra: true,
      name: "사임당 과일 좌판", short: "과일",
      art: "assets/market/stall-veg-cut.webp",
      sign: {text: "과일 좌판", left: 51, top: 15, width: 44, rot: 1.5},
      tags: [{text: "제철 과일", left: 82, top: 44, rot: -5}],
      merchant: {
        name: "신사임당", role: "과일 좌판", img: "assets/sd-normal/신사임당.webp", at: 16,
        lines: {
          greet: ["제철 과일은 이맘때가 제일 좋아요.", "한 알 드셔 보세요. 아이들도 좋아해요."],
          deal: ["과일 50개면 상자에 담아 드려요.", "오늘 들어온 과일이 마지막이에요."],
          chat: ["과일은 색이 곱고 단단해야 해요.", "손님 얼굴 보면 뭘 살지 알 것 같아요."],
        },
      },
    },

    /* 왼쪽 줄 */
    {
      id: "drink-left", side: "left", item: "drink",
      name: "홍도 음료·포장", short: "음료·포장재",
      art: "assets/market/stall-drink-cut.webp",
      sign: {text: "음료 · 포장", left: 53, top: 8, width: 46, rot: 1.5},
      tags: [{text: "컵 반값", left: 18, top: 48, rot: 6}],
      merchant: {
        name: "김홍도", role: "음료·포장재", img: "assets/sd-normal/김홍도.webp", at: 84,
        lines: {
          greet: ["어서 오세요! 음료도 컵도 다 있어요.", "가게 하시나 봐요? 박스로 사 가면 싸요."],
          deal: ["음료·포장재 50개 묶음이면 박스째 드려요.", "컵은 오늘 반값이에요. 이때 사 두세요."],
          chat: ["장사는 손님 얼굴 외우는 게 반이에요.", "저녁에 시장 불 다 켜지면 여기가 제일 예뻐요."],
        },
      },
    },
    {
      id: "veg-left", side: "left", item: "veg",
      name: "병호 채소 좌판", short: "채소",
      art: "assets/market/stall-veg-cut.webp",
      sign: {text: "채소 좌판", left: 51, top: 15, width: 44, rot: 1},
      tags: [{text: "무 · 배추", left: 82, top: 44, rot: 5}],
      merchant: {
        name: "최병호", role: "채소 좌판", img: "assets/sd-citizens-extra/최병호.webp", at: 84,
        lines: {
          greet: ["무랑 배추가 오늘 아주 단단해요.", "한 아름 집어 드릴까요? 값은 시장에서 제일 쌉니다."],
          deal: ["채소 50개면 김치 한 통 값으로 드려요.", "배추는 이번 주가 마지막 차례예요."],
          chat: ["흙 묻은 게 제일 싱싱한 거예요.", "아침에 밭에서 올라온 걸 바로 쳐 놨어요."],
        },
      },
    },
    {
      id: "meat-left", side: "left", item: "meat",
      name: "민구 정육 좌판", short: "정육",
      art: "assets/market/stall-meat-cut.webp",
      sign: {text: "정육 좌판", left: 50, top: 9, width: 32, rot: -1},
      tags: [{text: "삼겹 · 목살", left: 82, top: 41, rot: 6}],
      merchant: {
        name: "강민구", role: "정육 좌판", img: "assets/sd-citizens-extra/강민구.webp", at: 84,
        lines: {
          greet: ["삼겹이랑 목살, 오늘 아주 두툼해요.", "구워 드실 거예요? 두께 맞춰 잘라 드릴게요."],
          deal: ["정육 50개면 냉장 상자에 넣어 드려요.", "오늘 손질한 게 마지막이에요."],
          chat: ["고기는 두께가 다예요. 그거 하나만 맞으면 돼요.", "저녁 손님 오기 전에 미리 사 두세요."],
        },
      },
    },

    /* 오른쪽 줄 */
    {
      id: "dairy-right", side: "right", item: "dairy",
      name: "정아 유제품 좌판", short: "유제품",
      art: "assets/market/stall-dairy-cut.webp",
      sign: {text: "유제품", left: 50, top: 8, width: 36, rot: 1},
      tags: [{text: "수제 소스", left: 80, top: 46, rot: 4}],
      merchant: {
        name: "윤정아", role: "유제품 좌판", img: "assets/sd-citizens-extra/윤정아.webp", at: 16,
        lines: {
          greet: ["어서 오세요. 우유랑 치즈 다 있어요.", "소스는 직접 담갔어요. 한번 맛보세요."],
          deal: ["유제품 50개면 얼음 넣어 드려요.", "치즈는 이번 주에 들어온 게 마지막이에요."],
          chat: ["아이들 간식은 우유랑 치즈가 최고죠.", "저녁엔 손님이 많아서 줄을 서요."],
        },
      },
    },
    {
      id: "drink-right", side: "right", item: "drink",
      name: "약용 음료·포장", short: "음료·포장재",
      art: "assets/market/stall-drink-cut.webp",
      sign: {text: "음료 · 포장", left: 53, top: 8, width: 46, rot: -1},
      tags: [{text: "박스로 사가요", left: 80, top: 44, rot: -4}],
      merchant: {
        name: "정약용", role: "음료·포장재", img: "assets/sd-citizens-extra/정약용.webp", at: 16,
        lines: {
          greet: ["음료도 컵도 한자리에 모아 놨어요.", "가게 하세요? 여기서 박스로 사 가면 남는 장사예요."],
          deal: ["음료·포장재 50개면 박스째 트럭에 실어 드려요.", "컵은 오늘만 이 값이에요."],
          chat: ["포장은 튼튼해야 해요. 그게 손님을 다시 부릅니다.", "저녁 장사 준비는 미리미리 해 두세요."],
        },
      },
    },
    {
      id: "veg-right", side: "right", item: "veg",
      name: "지연 과일 좌판", short: "과일",
      art: "assets/market/stall-veg-cut.webp",
      sign: {text: "과일 좌판", left: 51, top: 15, width: 44, rot: -1},
      tags: [{text: "사과 · 감", left: 18, top: 47, rot: -6}],
      merchant: {
        name: "한지연", role: "과일 좌판", img: "assets/sd-citizens-extra/한지연.webp", at: 16,
        lines: {
          greet: ["사과가 아주 좋아요. 하나 드셔 보세요.", "오늘 아침에 들어온 과일이에요."],
          deal: ["과일 50개면 상자째 드려요.", "감은 이번 주까지만 나와요."],
          chat: ["과일은 손에 올려 봐야 무게가 보여요.", "장바구니가 벌써 무거워요, 어쩌죠?"],
        },
      },
    },

    /* 가운데 낮은 매대 */
    {
      id: "veg-mid", side: "island", item: "veg", counter: true,
      name: "가운데 채소 매대", short: "채소·과일",
      merchant: {
        name: "허준", role: "나물·약초", img: "assets/sd-citizens-extra/허준.webp", at: 50,
        lines: {
          greet: ["가운데 매대는 지나가다 집기 좋아요.", "나물도 약초도 여기 있어요."],
          deal: ["채소 50개면 들기 좋게 묶어 드려요.", "오늘 캔 나물이 마지막이에요."],
          chat: ["사람이 많은 자리가 물건도 잘 팔려요.", "가운데라서 손님이 자주 들러요."],
        },
      },
    },
    {
      id: "dairy-mid", side: "island", item: "dairy", counter: true,
      name: "가운데 유제품 매대", short: "유제품·소스",
      merchant: {
        name: "마이클", role: "수입 식자재", img: "assets/sd-citizens-extra/마이클.webp", at: 50,
        lines: {
          greet: ["수입 치즈도 여기서 살 수 있어요.", "한국 시장은 정말 재밌어요!"],
          deal: ["유제품 50개면 얼음에 채워 드려요.", "이 소스는 오늘 다 나가요."],
          chat: ["여기 손님들은 다 친절해요.", "가운데 매대라 사람 구경하기 좋아요."],
        },
      },
    },
    {
      id: "drink-mid", side: "island", item: "drink", counter: true,
      name: "가운데 음료 매대", short: "음료·포장재",
      merchant: {
        name: "유관순", role: "음료·포장재", img: "assets/sd-citizens-extra/유관순.webp", at: 50,
        lines: {
          greet: ["음료 한 병 들고 가세요. 시원해요.", "이 시장은 늘 정겹네요."],
          deal: ["음료·포장재 50개면 박스째 드려요.", "컵은 오늘 반값이에요."],
          chat: ["지나가다 한 병씩들 사 가세요.", "저녁 불 켜지면 여기가 제일 예뻐요."],
        },
      },
    },
  ],

  /* ── 지나가는 손님 — 연출일 뿐, 누르거나 사는 데 끼어들지 않는다 ─────────
     from → to 로 오가며 걷는다(세계 단위). depth 는 그 사람의 깊이. */
  passersby: [
    {name: "윤정아", img: "assets/sd-citizens-extra/윤정아.webp", stature: .98, speed: 44, from: [-68, 930], to: [-68, 430], lines: ["아이고, 사람 많네.", "오늘은 뭐 사 갈까?"]},
    {name: "강민구", img: "assets/sd-citizens-extra/강민구.webp", stature: 1, speed: 38, from: [68, 400], to: [68, 960], lines: ["어묵 냄새가 진동을 하네.", "한 바퀴 돌고 올게요."]},
    {name: "한지연", img: "assets/sd-citizens-extra/한지연.webp", stature: .99, speed: 46, from: [-88, 258], to: [82, 258], lines: ["장바구니가 벌써 무거워.", "여기 값이 참 착해요."]},
    {name: "사미르", img: "assets/sd-citizens-extra/사미르.webp", stature: 1.02, speed: 34, from: [92, 722], to: [-92, 722], lines: ["한국 시장은 처음이에요!", "저 과일 좀 봐요."]},
    {name: "그레이스", img: "assets/sd-citizens-extra/그레이스.webp", stature: .97, speed: 40, from: [82, 986], to: [-82, 986], lines: ["구경만 해도 재밌네요.", "이 냄새는 뭐예요?"]},
  ],


  /* ── 소품 — 길가에 놓인 상자·자루·바구니·깃발·파라솔 ───────────────────
     t: crate(나무/빨강/초록 상자) sack(마대자루) basket(바구니) icebox(아이스박스)
        pile(과일 더미) banner(세로 깃발) parasol(파라솔) mat(깔개) steam(가마 김)
     dx 는 가운데에서 좌우로, y 는 깊이. */
  props: [
    /* 뒤 줄 앞 — 상자·자루·깔개 */
    {t: "crate", tone: "red", goods: "#d8523c", dx: -96, y: 236, w: 28},
    {t: "crate", tone: "wood", dx: -68, y: 232, w: 24},
    {t: "sack", dx: -78, y: 214, h: 26},
    {t: "basket", dx: 96, y: 232},
    {t: "pile", kind: "veg", dx: 104, y: 226},
    {t: "person", img: "assets/sd-citizens-extra/그레이스.webp", dx: 74, y: 250, h: .86, face: 1, say: "뭐가 좋을까?"},

    /* 왼쪽 통로 옆 */
    {t: "banner", dx: -128, y: 1012, text: "시장", tone: "red"},
    {t: "parasol", dx: -188, y: 396, tone: "red"},
    {t: "crate", tone: "green", goods: "#79a93a", dx: -104, y: 430, w: 26},
    {t: "steam", dx: -186, y: 520},
    {t: "basket", dx: -104, y: 640},
    {t: "pile", kind: "veg", dx: -96, y: 636},
    {t: "sack", dx: -110, y: 726, h: 26},

    /* 오른쪽 통로 옆 */
    {t: "banner", dx: 168, y: 634, text: "장터", tone: "blue"},
    {t: "parasol", dx: 190, y: 470, tone: "blue"},
    {t: "crate", tone: "wood", dx: 106, y: 516, w: 24},
    {t: "pile", kind: "veg", dx: 100, y: 512},
    {t: "icebox", dx: 112, y: 726},
    {t: "basket", dx: 104, y: 850},

    /* 앞마당 — 입구 쪽 */
    {t: "crate", tone: "wood", dx: -116, y: 960, w: 30},
    {t: "crate", tone: "red", goods: "#c9b26a", dx: -84, y: 966, w: 26},
    {t: "basket", dx: -120, y: 1000},
    {t: "sack", dx: 84, y: 936, h: 30},
    {t: "crate", tone: "green", goods: "#6aa6c9", dx: 112, y: 984, w: 28},
    {t: "pile", kind: "veg", dx: 138, y: 918},
    {t: "person", img: "assets/sd-citizens-extra/윤정아.webp", dx: 66, y: 762, h: .88, face: -1, say: "오늘은 뭐 사 갈까?"},
  ],
};
