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

   2026-12-13 (현민 님) "시장 좌판이 너무 어색해 좀 보기 편하게 고쳐줄 수 있을까?"
   · art 는 위에서 내려다본 그림(stall-*-top.webp · counter-*-top.webp)을 가리킨다.
   · 그림 위에 얹던 sign(좌표·각도)·tags(값표)는 없애고 label 한 줄로 바꿨다 —
     그림이 바뀌면 좌표가 어긋나고, 작은 화면에서 값표가 서로 겹쳤다.
   · props 는 통로·조작 버튼을 비켜 입구 한쪽 모서리에만 남겼다.

   2026-12-13 (현민 님) "시장 행사하는것도좀 넣어줘" · "지나다니는 사람이나 구경하는
   사람들 더 많게 해주고 가끔 화물트럭이나 냉동탑차도 만들어서 지나다니게 해줘"
   · deal — 하루(날짜)마다 값이 깎이는 '오늘의 행사' 좌판. 몇 곳인지·얼마나 깎는지만
     여기 적고, 어느 좌판이 걸릴지는 market.js가 날짜로 정한다(같은 날은 늘 같다).
   · eventProps — 행사 좌판 옆에 세우는 깃발·풍선 스탠드(누끼 그림).
   · browsers — 좌판 앞에 서서 구경하는 손님. shop 은 좌판 id, off 는 좌판 폭에 대한
     좌우 위치(-1~1), back 은 좌판 앞으로 나온 깊이. 화면 폭에 따라 12곳만 보일 때는
     보이지 않는 좌판의 손님은 자동으로 숨는다.
   · trucks — 맨 위 입구 통로를 가끔 지나가는 화물트럭·냉동탑차. w 는 디자인 단위 폭,
     sec 는 화면을 가로지르는 데 걸리는 시간(초).

   2026-12-13 (현민 님) "세로모드는 괜찮은데 가로 모드로 보면 시장이 너무 비어 보여"
   "시장처럼 가득 차 있는게 필요해 시장느낌 나는것좀 많이 넣어줘"
   · wide — 넓은 화면 채우기 설정(최소 폭·좌판 열 간격·최대 열 수·바닥 펼침 배율).
   · wideShops / wideCounters / wideRimShops — 넓은 화면 전용 좌판·가운데 매대·앞줄 노점.
     품목은 INGREDIENTS 의 key 를 가리킬 뿐이고(새 품목 없음) 구매는 ctx.buy 한 곳을 지난다.
   · wideProps / widePeople — 바닥 소품과 서 있는 사람들(수가 많아 market.js가 자리를 고른다).
   · walls / roofline — 양옆 기와집 상가와 뒤로 앞당겨 깔 지붕 띠.
   ========================================================================= */
window.SGB_MARKET_DATA = {
  design: {
    width: 390,        // 기준 화면 폭(디자인 단위) — 이 폭에서 아래 자리들이 한눈에 들어온다
    depth: 1050,       // 시장 깊이(세계 단위)
    k: 0.62,           // 깊이 → 화면 세로 비율 (비스듬히 내려다보는 각도)
    top: 132,          // 먼 시장 띠 높이(디자인 단위)
    actorHeight: 96,   // 캐릭터 키(디자인 단위)
    stallWidth: 100,   // 좌판 하나의 폭(디자인 단위)
    counterWidth: 96,  // 가운데 매대 하나의 폭(디자인 단위)
    speed: 300,        // 걷는 속도(세계 단위/초)
    turn: 9,           // 방향을 바꾸는 부드러움

    /* ㄷ자 배치 — x 는 가운데에서의 거리, 바닥 y 는 깊이 */
    slots: {
      legX: 139,       // 좌·우 줄이 서는 가운데에서의 거리
      backY: 196,      // 뒤 줄(위쪽 가로) 좌판이 딛는 깊이
      legY: [336, 552, 768],  // 좌·우 줄 세 자리
      islandY: [372, 612, 852],  // 가운데 매대 세 줄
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
      art: "assets/market/stall-veg-top.webp",
      label: "채소·과일",
      merchant: {
        name: "김태수", role: "채소 장수", img: "assets/sd-citizens-extra/김태수.webp", at: 84,
        lines: {
          greet: ["어이구~ 어서 오세요! 새벽 경매에서 직접 골라 온 채소예요~ 오늘 기가 막히게 싱싱해요!", "아이고 반가워라~ 오늘 채소 아주 실해요. 몇 개 챙겨 드릴까요?", "어서 오소! 동네 장사는 발품이 제일이여~ 한 아름 골라 드릴까요?"],
          deal: ["채소·과일 50개 묶음이면 값 빼 드려요~ 시장 단골이잖아요!", "국내산 사과 들어왔어요~ 한 상자 가득 채워 드릴까요?"],
          chat: ["새벽 시장에 나와 봐야 진짜 값이 보여요~", "시장이 이렇게 시끄러워야 장사가 잘 되는 거여~"],
        },
      },
    },
    {
      id: "meat-back", side: "back", item: "meat",
      name: "선영 정육·수산", short: "정육·수산",
      art: "assets/market/stall-meat-top.webp",
      label: "정육·수산",
      merchant: {
        name: "박선영", role: "정육·수산", img: "assets/sd-citizens-extra/박선영.webp", at: 84,
        lines: {
          greet: ["어이구~ 어서 오세요! 오늘 아침에 손질한 고기와 생선이에요~", "칼 한 번만 대면 돼요~ 어느 걸로 드릴까요? 두께 맞춰 싹 잘라 드릴게요!", "어서 오소! 오늘 고기 아주 좋아요~ 보기만 해도 군침 돕니다!"],
          deal: ["정육·수산 50개 묶음이면 뼈째 손질해서 드려요~", "생선은 오늘 들어온 게 마지막이에요~ 지금 사 두세요!"],
          chat: ["생선은 눈이 맑아야 해요~ 그거 하나만 보면 돼요!", "새벽에 배 들어오면 시장이 확 살아나죠~"],
        },
      },
    },
    {
      id: "dairy-back", side: "back", item: "dairy",
      name: "정희네 유제품·소스", short: "유제품·소스",
      art: "assets/market/stall-dairy-top.webp",
      label: "유제품·소스",
      merchant: {
        name: "이정희", role: "유제품·소스", img: "assets/sd-citizens-extra/이정희.webp", at: 84,
        lines: {
          greet: ["어이구~ 어서 오세요! 오늘 아침에 온 우유가 있어요~", "치즈 한 조각 맛보고 가요~ 시장 인심이에요!", "어서 오세요~ 방금 들어온 우유·치즈예요. 한번 맛보고 가소~"],
          deal: ["유제품·소스 50개 묶음이면 아이스박스에 넣어 드려요~", "소스는 이번 주에 담근 게 제일 맛있어요~"],
          chat: ["우유는 아침에 사야 신선해요~ 저는 그렇게 배웠어요!", "가게 앞에서 손님들 수다 떠는 게 제일 재밌어요~"],
        },
      },
    },

    /* 뒤 줄 — 넓은 화면(PC)에서만 다섯 자리로 늘어난다 */
    {
      id: "drink-back-extra", side: "back", item: "drink", extra: true,
      name: "필주 음료 좌판", short: "음료·포장재",
      art: "assets/market/stall-drink-top.webp",
      label: "음료 좌판",
      merchant: {
        name: "박지원", role: "음료 좌판", img: "assets/sd-normal/박지원.webp", at: 84,
        lines: {
          greet: ["어서 오소~ 음료 한 상자면 한참 갑니다!", "포장재도 여기서 다 챙겨 가세요~", "어이구~ 사장님 오셨네! 오늘 음료·포장재 다 이 자리에 모아 놨어요!"],
          deal: ["음료·포장재 50개면 박스째 드려요~", "오늘 들어온 컵이 마지막이에요~ 얼른 챙겨 가소!"],
          chat: ["장사는 재고를 미리 채워 두는 게 반이에요~", "시장은 발이 넓어야 사람이 와요~"],
        },
      },
    },
    {
      id: "veg-back-extra", side: "back", item: "veg", extra: true,
      name: "사임당 과일 좌판", short: "과일",
      art: "assets/market/stall-veg-top.webp",
      label: "과일 좌판",
      merchant: {
        name: "신사임당", role: "과일 좌판", img: "assets/sd-normal/신사임당.webp", at: 16,
        lines: {
          greet: ["어이구~ 어서 오세요! 제철 과일은 이맘때가 제일 좋아요!", "한 알 드셔 보세요~ 아이들도 좋아해요!", "어서 오세요~ 오늘 과일 이보다 달 수 없어요!"],
          deal: ["과일 50개면 상자에 담아 드려요~", "오늘 들어온 과일이 마지막이에요~ 얼른 가져가소!"],
          chat: ["과일은 색이 곱고 단단해야 해요~", "손님 얼굴 보면 뭘 살지 알 것 같아요~"],
        },
      },
    },

    /* 왼쪽 줄 */
    {
      id: "drink-left", side: "left", item: "drink",
      name: "홍도 음료·포장", short: "음료·포장재",
      art: "assets/market/stall-drink-top.webp",
      label: "음료·포장",
      merchant: {
        name: "김홍도", role: "음료·포장재", img: "assets/sd-normal/김홍도.webp", at: 84,
        lines: {
          greet: ["어이구~ 어서 오세요! 음료도 컵도 다 있어요~", "가게 하시나 봐요? 박스로 사 가면 싸요~", "어서 오소~ 가게 하시는 분들은 여기서 박스로 사 가요!"],
          deal: ["음료·포장재 50개 묶음이면 박스째 드려요~", "컵은 오늘 반값이에요~ 이때 사 두세요!"],
          chat: ["장사는 손님 얼굴 외우는 게 반이에요~", "저녁에 시장 불 다 켜지면 여기가 제일 예뻐요~"],
        },
      },
    },
    {
      id: "veg-left", side: "left", item: "veg",
      name: "병호 채소 좌판", short: "채소",
      art: "assets/market/stall-veg-top.webp",
      label: "채소 좌판",
      merchant: {
        name: "최병호", role: "채소 좌판", img: "assets/sd-citizens-extra/최병호.webp", at: 84,
        lines: {
          greet: ["어이구~ 어서 오세요! 무랑 배추가 오늘 아주 단단해요!", "한 아름 집어 드릴까요~ 값은 시장에서 제일 쌉니다!", "값 흥정해 드려요~ 시장 오신 김에 한 아름 싸 가소!"],
          deal: ["채소 50개면 김치 한 통 값으로 드려요~", "배추는 이번 주가 마지막 차례예요~ 얼른 가져가소!"],
          chat: ["흙 묻은 게 제일 싱싱한 거예요~", "아침에 밭에서 올라온 걸 바로 쳐 놨어요~"],
        },
      },
    },
    {
      id: "meat-left", side: "left", item: "meat",
      name: "민구 정육 좌판", short: "정육",
      art: "assets/market/stall-meat-top.webp",
      label: "정육 좌판",
      merchant: {
        name: "강민구", role: "정육 좌판", img: "assets/sd-citizens-extra/강민구.webp", at: 84,
        lines: {
          greet: ["어이구~ 어서 오소! 삼겹이랑 목살, 오늘 아주 두툼해요!", "구워 드실 거예요? 두께 맞춰 잘라 드릴게요~", "어서 오소~ 오늘 삼겹 두께 좀 보시겠어요? 기가 막힙니다!"],
          deal: ["정육 50개면 냉장 상자에 넣어 드려요~", "오늘 손질한 게 마지막이에요~ 얼른 사 가소!"],
          chat: ["고기는 두께가 다예요~ 그거 하나만 맞으면 돼요!", "저녁 손님 오기 전에 미리 사 두세요~"],
        },
      },
    },

    /* 오른쪽 줄 */
    {
      id: "dairy-right", side: "right", item: "dairy",
      name: "정아 유제품 좌판", short: "유제품",
      art: "assets/market/stall-dairy-top.webp",
      label: "유제품",
      merchant: {
        name: "윤정아", role: "유제품 좌판", img: "assets/sd-citizens-extra/윤정아.webp", at: 16,
        lines: {
          greet: ["어이구~ 어서 오세요! 우유랑 치즈 다 있어요~", "소스는 직접 담갔어요~ 한번 맛보세요!", "어서 오세요~ 직접 담근 소스 맛 좀 보시겠어요?"],
          deal: ["유제품 50개면 얼음 넣어 드려요~", "치즈는 이번 주에 들어온 게 마지막이에요~ 얼른 사 가세요!"],
          chat: ["아이들 간식은 우유랑 치즈가 최고죠~", "저녁엔 손님이 많아서 줄을 서요~"],
        },
      },
    },
    {
      id: "drink-right", side: "right", item: "drink",
      name: "약용 음료·포장", short: "음료·포장재",
      art: "assets/market/stall-drink-top.webp",
      label: "음료·포장",
      merchant: {
        name: "정약용", role: "음료·포장재", img: "assets/sd-citizens-extra/정약용.webp", at: 16,
        lines: {
          greet: ["어이구~ 어서 오시게! 음료도 컵도 한자리에 모아 놨어요!", "가게 하세요? 여기서 박스로 사 가면 남는 장사예요~", "어서 오시게~ 필요한 건 다 여기 있네!"],
          deal: ["음료·포장재 50개면 박스째 트럭에 실어 드리네~", "컵은 오늘만 이 값이에요~ 얼른 챙기게!"],
          chat: ["포장은 튼튼해야 해요~ 그게 손님을 다시 부릅니다!", "저녁 장사 준비는 미리미리 해 두세요~"],
        },
      },
    },
    {
      id: "veg-right", side: "right", item: "veg",
      name: "지연 과일 좌판", short: "과일",
      art: "assets/market/stall-veg-top.webp",
      label: "과일 좌판",
      merchant: {
        name: "한지연", role: "과일 좌판", img: "assets/sd-citizens-extra/한지연.webp", at: 16,
        lines: {
          greet: ["어이구~ 어서 오세요! 사과가 아주 좋아요~ 하나 드셔 보세요!", "오늘 아침에 들어온 과일이에요~ 싱싱 그대로예요!", "어서 오세요~ 한 입 드셔 보시고 골라요!"],
          deal: ["과일 50개면 상자째 드려요~", "감은 이번 주까지만 나와요~ 얼른 가져가세요!"],
          chat: ["과일은 손에 올려 봐야 무게가 보여요~", "장바구니가 벌써 무거워요~ 어쩌죠?"],
        },
      },
    },

    /* 가운데 낮은 매대 */
    {
      id: "veg-mid", side: "island", item: "veg", counter: true,
      name: "가운데 채소 매대", short: "채소·과일",
      art: "assets/market/counter-veg-top.webp", label: "채소·과일",
      merchant: {
        name: "허준", role: "나물·약초", img: "assets/sd-citizens-extra/허준.webp", at: 50,
        lines: {
          greet: ["어이구~ 어서 오소! 가운데 매대는 지나가다 집기 좋아요!", "나물도 약초도 여기 있어요~", "어서 오소~ 지나가다 한 움큼 집어 가소!"],
          deal: ["채소 50개면 들기 좋게 묶어 드려요~", "오늘 캔 나물이 마지막이에요~ 얼른 가져가소!"],
          chat: ["사람이 많은 자리가 물건도 잘 팔려요~", "가운데라서 손님이 자주 들러요~"],
        },
      },
    },
    {
      id: "dairy-mid", side: "island", item: "dairy", counter: true,
      name: "가운데 유제품 매대", short: "유제품·소스",
      art: "assets/market/counter-dairy-top.webp", label: "유제품·소스",
      merchant: {
        name: "마이클", role: "수입 식자재", img: "assets/sd-citizens-extra/마이클.webp", at: 50,
        lines: {
          greet: ["어서 오세요~ 수입 치즈도 여기서 살 수 있어요!", "한국 시장은 정말 재밌어요~ 어서 오세요!", "어이구~ 어서 오세요! 오늘도 시장이 활기차네요!"],
          deal: ["유제품 50개면 얼음에 채워 드려요~", "이 소스는 오늘 다 나가요~ 얼른 가져가세요!"],
          chat: ["여기 손님들은 다 친절해요~", "가운데 매대라 사람 구경하기 좋아요~"],
        },
      },
    },
    {
      id: "drink-mid", side: "island", item: "drink", counter: true,
      name: "가운데 음료 매대", short: "음료·포장재",
      art: "assets/market/counter-drink-top.webp", label: "음료·포장재",
      merchant: {
        name: "유관순", role: "음료·포장재", img: "assets/sd-citizens-extra/유관순.webp", at: 50,
        lines: {
          greet: ["어서 오세요~ 음료 한 병 들고 가세요, 시원해요!", "이 시장은 늘 정겹네요~", "어이구~ 어서 오세요! 한 병 들고 가소~"],
          deal: ["음료·포장재 50개면 박스째 드려요~", "컵은 오늘 반값이에요~ 얼른 가져가소!"],
          chat: ["지나가다 한 병씩들 사 가세요~", "저녁 불 켜지면 여기가 제일 예뻐요~"],
        },
      },
    },

    /* ── 외곽 띠 노점 — 바닥 가장자리 닳은 모래 길가 ─────────────────
       2026-12-13 (현민 님) "새로 늘리는 좀판은 가운데가 아니라 바닥 외곽 둘레를 따라"
       x·y 는 세계 좌표(직접 자리), w 는 그림 폭(디자인 단위). kind 로 생김새를 가른다.
       · cart — 어묵·붕어빵 포장마차(천막 있는 수레)
       · stall — 작은 천막 없는 평대
       · mat — 봉다리·돗자리를 깔고 바닥에 펄친 노점(그림이 바닥에 깔린다) */
    {
      id: "oden-cart", side: "rim", kind: "cart", item: "hotbar",
      name: "어묵·붕어빵 포장마차", short: "어묵·붕어빵",
      art: "assets/market/cart-oden.webp", label: "어묵·붕어빵", w: 72, x: -139, y: 880,
      merchant: {
        name: "사카모토 료마", role: "어묵·붕어빵", img: "assets/sd-normal/사카모토 료마.webp", at: 74, mdy: -6, mh: .50,
        lines: {
          greet: ["어이구~ 어서 오소! 국물이 방금 끓었어요~ 하나 드셔 보세요!", "붕어빵 금방 구웠어요~ 따끈따끈해요!", "어서 오소~ 국물이 방금 끓었어요, 따끈따끈!"],
          deal: ["어묵 10개면 국물 한 컵 더 드려요~", "붕어빵 50개면 상자에 담아 드립니다~"],
          chat: ["날이 추울수록 국물이 잘 나가요~", "아이들은 꼬리부터 먹는다더라고요~"],
        },
      },
    },
    {
      id: "yeot-mat", side: "rim", kind: "stall", item: "yeot",
      name: "엿장수 엿·강정", short: "엿·강정",
      art: "assets/market/stall-yeot.webp", label: "엿·강정", w: 50, x: -170, y: 966,
      merchant: {
        name: "오노노 코마치", role: "엿·강정", img: "assets/sd-normal/오노노 코마치.webp", at: 82, mdy: 2, mh: .44,
        lines: {
          greet: ["어이구~ 어서 오세요! 엿 좀 늘여 볼래요? 이렇게 쭉 늘리면 돼요~", "방금 잘랐어요~ 한 조각 드셔 보세요!", "어서 오세요~ 엿 좀 늘여 보실래요? 재밌어요!"],
          deal: ["엿 10개면 한 봉지 더 드려요~", "강정은 한 상자에 담아 드려요~"],
          chat: ["엿은 한 번 늘렸다 접어야 쫄깃해요~", "옛날에는 엿 하나로 친구도 삼았지요~"],
        },
      },
    },
    {
      id: "tteok-stall", side: "rim", kind: "stall", item: "tteok",
      name: "분이네 떡·만두", short: "떡·만두",
      art: "assets/market/stall-tteok.webp", label: "떡·만두", w: 50, x: -170, y: 1052,
      merchant: {
        name: "허난설헌", role: "떡·만두", img: "assets/sd-normal/허난설헌.webp", at: 80, mdy: 4, mh: .46,
        lines: {
          greet: ["어이구~ 어서 오세요! 만두 금방 쪘어요~ 김 나는 게 보이죠?", "떡은 아침에 쳐서 다듬었어요~ 쫄깃해요!", "어서 오세요~ 방금 찐 떡·만두예요! 얼른 드셔 보세요~"],
          deal: ["떡 10모면 고물 조금 더 얹어 드려요~", "만두 50개면 한 상자에 담아 드려요~"],
          chat: ["떡은 쫄깃한 게 제일이에요~", "만두는 김 오를 때 먹어야 합니다~"],
        },
      },
    },
    {
      id: "veg-mat", side: "rim", kind: "mat", item: "matveg",
      name: "바닥 야채 노점", short: "바닥 야채",
      art: "assets/market/mat-veg.webp", label: "바닥 야채", w: 50, x: -110, y: 1052,
      merchant: {
        name: "마크 트웨인", role: "바닥 야채", img: "assets/sd-normal/마크 트웨인.webp", at: 16, mdy: -12, mh: .40,
        lines: {
          greet: ["어이구~ 어서 오소! 돗자리에 그냥 펼쳐 놨어요~ 골라 가소!", "아침에 밭에서 바로 올라온 거예요~ 싱싱해요!", "어서 오소~ 아침에 밭에서 바로 온 야채요, 골라 가소!"],
          deal: ["야채 10단이면 보자기에 싸서 드려요~", "많이 사 가시면 값 빼 드려요~"],
          chat: ["바닥에 팔면 서울 사람들은 신기해해요~", "흔들어 보세요~ 무거운 게 좋은 거예요!"],
        },
      },
    },
    {
      id: "potato-mat", side: "rim", kind: "mat", item: "potato",
      name: "고구마·감자 노점", short: "고구마·감자",
      art: "assets/market/mat-potato.webp", label: "고구마·감자", w: 50, x: -50, y: 1052,
      merchant: {
        name: "윌버 라이트", role: "고구마·감자", img: "assets/sd-normal/윌버 라이트.webp", at: 84, mdy: -12, mh: .40,
        lines: {
          greet: ["어이구~ 어서 오소! 고구마가 이번에 달아요~ 한 개 골라 보소!", "감자도 포슬포슬한 걸로 골라 놨어요~", "어서 오소~ 고구마·감자 방금 캤어요!"],
          deal: ["고구마 10되면 보자기에 싸서 드려요~", "감자 50개면 봉다리에 담아 드려요~"],
          chat: ["고구마는 껍질이 벗겨진 게 더 달아요~", "감자는 손에 올려 봐야 무게가 보여요~"],
        },
      },
    },
    {
      id: "dryfish-stall", side: "rim", kind: "stall", item: "dryfish",
      name: "무사시 건어물·갈치", short: "건어물·갈치",
      art: "assets/market/stall-dryfish.webp", label: "건어물·갈치", w: 64, x: 139, y: 880,
      merchant: {
        name: "미야모토 무사시", role: "건어물·갈치", img: "assets/sd-normal/미야모토 무사시.webp", at: 82, mdy: 2, mh: .46,
        lines: {
          greet: ["어이구~ 어서 오시게! 갈치가 이번에 두툼해요~ 한 손 보게!", "마른 오징어도 방금 내린 거예요~", "어서 오시게~ 오늘 건어물 좋은 게 들어왔네!"],
          deal: ["건어물 10손이면 끈으로 묶어 드리네~", "갈치 50마리면 상자째 드리네~"],
          chat: ["마른 영이 쫙 붙어야 싱싱한 거예요~", "명절에는 갈치가 제일 먼저 나가요~"],
        },
      },
    },
    {
      id: "goods-stall", side: "rim", kind: "stall", item: "goods",
      name: "후쿠자와 그릇·생활용품", short: "그릇·생활용품",
      art: "assets/market/stall-goods.webp", label: "그릇·생활용품", w: 50, x: 50, y: 1052,
      merchant: {
        name: "후쿠자와 유키치", role: "그릇·생활용품", img: "assets/sd-normal/후쿠자와 유키치.webp", at: 18, mdy: 2, mh: .46,
        lines: {
          greet: ["어이구~ 어서 오세요! 그릇 하나씩 골라 보세요~ 다 다르게 만들었어요!", "수건도 값이 착해요~ 한 장 챙겨 가세요!", "어서 오세요~ 하나씩 골라 보시면 더 재밌어요!"],
          deal: ["그릇 10점이면 신문지로 싸서 드려요~", "생활용품 50점이면 박스째 드려요~"],
          chat: ["그릇은 뒤집어 보면 틀린 게 보여요~", "시장은 손님 보는 재미가 있어요~"],
        },
      },
    },

    /* ── 텃밭 작물 전담 좌판 6곳 (2027-01-01 현민 님) ─────────────────────────
       "시장에 내 재배 작물 6종(상추·고추·오이·토마토·배추·딸기)을 각각 판매하는 전담 상인/좌판 6명 추가"
       · item 대신 crop 키를 가진다 — management.js INGREDIENTS 를 파는 좌판이 아니라
         내 텃밭 작물을 사 가는 좌판이다(장보기 목록·오늘의 행사·흥정 대상에서 빠진다).
       · side: rim — 세로 화면에서는 아래 x·y 자리에 그대로 서고, 기존 좌·우 줄 사이 빈 흙에
         작게(w 46) 들어간다. 넓은 화면 채우기(rimAll)에서는 빠져 기존 배치를 그대로 둔다.
       · 머리 그림은 assets/market/stall-crop-<-top.webp, 상인은 assets/market/vendors/vendor-<.webp. */
    {
      id: "crop-lettuce", side: "rim", crop: "lettuce",
      name: "푸른 상추 좌판", short: "상추",
      art: "assets/market/stall-crop-lettuce-top.webp", label: "상추", w: 46, x: -143, y: 422,
      merchant: {
        name: "이푸른", role: "상추 장수", img: "assets/market/vendors/vendor-lettuce.webp", at: 50, mh: .46,
        lines: {
          greet: ["어이구~ 어서 오소! 텃밭에서 딴 상추 있으면 여기서 다 사 드려요~", "싱싱한 상추는 이파리가 넓어야 제맛이지요~", "상추 사 드려요~ 텃밭 상추도 두텁게 쳐 드려요!"],
          deal: ["상추 많이 가져오시면 값도 두툼하게 쳐 드릴게요~", "아침에 딴 상추가 제일 신선해요~"],
          chat: ["상추는 씻어서 바로 먹어야 제맛이지요~", "텃밭 상추는 잎이 파랗게 펴진 게 좋아요~"],
        },
      },
    },
    {
      id: "crop-chili", side: "rim", crop: "chili",
      name: "태양 고추 좌판", short: "고추",
      art: "assets/market/stall-crop-chili-top.webp", label: "고추", w: 46, x: -143, y: 643,
      merchant: {
        name: "강태양", role: "고추 장수", img: "assets/market/vendors/vendor-chili.webp", at: 50, mh: .46,
        lines: {
          greet: ["어이구~ 어서 오소! 매콤한 고추 여기서 다 사 드려요~", "텃밭 고추 잘 컸지요? 여기서 값 잘 쳐 드릴게요~", "어서 오소~ 오늘 고추 값 아주 좋아요!"],
          deal: ["고추 많이 주시면 한 움큼 더 값 쳐 드려요~", "빨갛게 익은 고추가 제일 좋지요~"],
          chat: ["고추는 꼭지가 싱싱해야 매운맛이 살아요~", "텃밭 고추는 햇볕을 많이 본 게 좋아요~"],
        },
      },
    },
    {
      id: "crop-cucumber", side: "rim", crop: "cucumber",
      name: "청아 오이 좌판", short: "오이",
      art: "assets/market/stall-crop-cucumber-top.webp", label: "오이", w: 46, x: 143, y: 423,
      merchant: {
        name: "윤청아", role: "오이 장수", img: "assets/market/vendors/vendor-cucumber.webp", at: 50, mh: .46,
        lines: {
          greet: ["어서 오소~ 아삭한 오이 여기 있소!", "텃밭 오이 가져오셨어요? 여기서 사 드릴게요~", "어이구~ 오이 아주 싱싱하네! 한번 보소!"],
          deal: ["오이 많이 주시면 값도 시원하게 쳐 드릴게요~", "싱싱한 오이는 가시가 살아 있어야 해요~"],
          chat: ["오이는 손으로 톡톡 쳐 보면 아삭한 게 느껴져요~", "여름 오이는 물이 많아야 맛있지요~"],
        },
      },
    },
    {
      id: "crop-tomato", side: "rim", crop: "tomato",
      name: "다홍 토마토 좌판", short: "토마토",
      art: "assets/market/stall-crop-tomato-top.webp", label: "토마토", w: 46, x: 143, y: 632,
      merchant: {
        name: "송다홍", role: "토마토 장수", img: "assets/market/vendors/vendor-tomato.webp", at: 50, mh: .46,
        lines: {
          greet: ["어이구~ 어서 오세요! 빨간 토마토 다 사 드려요~", "텃밭 토마토 있으시면 여기서 값 잘 쳐 드려요~", "어서 오세요~ 달콤한 토마토예요!"],
          deal: ["토마토 많이 주시면 두툼하게 쳐 드릴게요~", "잘 익은 빨간 토마토가 제일 달아요~"],
          chat: ["토마토는 꼭지가 파랗고 싱싱해야 좋아요~", "텃밭 토마토는 햇볕에 붉게 익어야 달아요~"],
        },
      },
    },
    {
      id: "crop-cabbage", side: "rim", crop: "cabbage",
      name: "포근 배추 좌판", short: "배추",
      art: "assets/market/stall-crop-cabbage-top.webp", label: "배추", w: 46, x: 0, y: 512,
      merchant: {
        name: "정포근", role: "배추 장수", img: "assets/market/vendors/vendor-cabbage.webp", at: 50, mh: .46,
        lines: {
          greet: ["어이구~ 어서 오소! 속이 꽉 찬 배추를 사 드려요~", "텃밭 배추 가져오셨소? 여기서 두툼하게 쳐 드릴게요~", "어서 오소~ 겉잎이 파란 배추가 좋은 거예요!"],
          deal: ["배추 많이 주시면 한 아름 값 더 쳐 드려요~", "김장 배추는 알이 꽉 차야 제맛이지요~"],
          chat: ["배추는 들어 보면 묵직한 게 속이 꽉 찬 거예요~", "텃밭 배추는 속잎이 노랗게 뜨면 다 큰 거예요~"],
        },
      },
    },
    {
      id: "crop-strawberry", side: "rim", crop: "strawberry",
      name: "아리 딸기 좌판", short: "딸기",
      art: "assets/market/stall-crop-strawberry-top.webp", label: "딸기", w: 46, x: 0, y: 737,
      merchant: {
        name: "서아리", role: "딸기 장수", img: "assets/market/vendors/vendor-strawberry.webp", at: 50, mh: .46,
        lines: {
          greet: ["어서 오세요~ 향긋한 딸기를 사 드려요!", "텃밭 딸기 있으시면 여기서 사 드릴게요~", "어이구~ 딸기 향이 참 좋네요! 한번 보세요~"],
          deal: ["딸기 많이 주시면 값 두툼하게 쳐 드릴게요~", "알이 굵고 빨간 딸기가 최고예요~"],
          chat: ["딸기는 향이 진해야 달아요~", "텃밭 딸기는 붉게 익을수록 달콤해요~"],
        },
      },
    },
  ],

  /* ── 오늘의 특가 행사 ──────────────────────────────────────────────────
     rates: 깎는 비율 후보(%). count: 행사 좌판 수. cheers: 행사 좌판이 띄우는 호객
     한마디 — {rate} 자리에 그 좌판의 할인율이 들어간다. */
  deal: {
    count: 2,
    rates: [10, 15, 20],
    cheers: [
      "오늘만 {rate}% 특가!",
      "신선할 때 잡아가세요~",
      "행사품 얼른 잡아가세요!",
      "이 좌판만 {rate}%예요!",
    ],
  },

  /* ── 사람이 다니는 길 ──────────────────────────────────────────────
     2026-12-13 (현민 님) "그냥 모래로 돼 있잖아. 모래 위에 살짝, 사람 많이 지나다니는 것처럼
     흰 색깔로, 약간 흰 빛이 도는 모래빛으로 된 걸로. 길처럼" · "외곽이랑, 그 매대 사이사이로"
     · 새 도로를 그리지 않는다. 모래 바닥 위에 '사람이 많이 다녀 닳은 자리'를 엷게 깔기만
       한다 — 선·테두리·차선 없음(가장자리는 흐리게).
     2026-12-13 (현민 님) "바닥 길좀 자연 스럽게 만들어줄수 있을까?" · "바닥길이 너무 그냥 하얘
       길같지가 않아"
     · 직각으로 뻗던 격자를 버리고, 사람이 실제로 걸어 다니며 밟아 닳은 흙길로 다시 잡았다 —
       곡선으로 완만하게 휘고, 구간마다 폭이 조금씩 달라지고, 모서리가 없다.
     · pts 는 세계 좌표(x 는 화면 폭에 맞춰 늘어난다, y 는 깊이). w 는 길 폭(디자인 단위).
       market.js가 이 점들을 곡선으로 이어 리본(폭이 변하는 띠)으로 깔고, 같은 곡선 위로
       행인이 걷는다.
     · 진입로 + 바닥 외곽 통로 + 가운데 오솔길 두 줄 + 매대 사이 가로지르는 길 세 개. */
  lanes: [
    /* 바닥으로 들어오는 진입로 — 외곽 노점 사이, 아래에서 살짝 휘어 들어온다 */
    {id: "stem", w: 30, pts: [[10, 1096], [4, 1054], [-4, 1004], [0, 966]]},
    /* 바닥 외곽 통로 — 좌판 줄과 바닥 노점 사이를 물결처럼 가로지른다 */
    {id: "bottom", w: 34, pts: [[-178, 962], [-142, 974], [-100, 968], [-58, 977], [-10, 971], [38, 976], [84, 967], [128, 973], [174, 962]]},
    /* 왼·오른 오솔길 — 바닥 통로에서 시장 안으로 올라가며 완만한 S자로 흔들린다 */
    {id: "left", w: 36, pts: [[-84, 990], [-76, 942], [-80, 886], [-72, 830], [-79, 772], [-71, 712], [-78, 650], [-70, 590], [-77, 528], [-71, 468], [-76, 408], [-69, 348], [-73, 292], [-66, 250]]},
    {id: "right", w: 36, pts: [[84, 990], [78, 944], [82, 888], [74, 832], [81, 774], [73, 714], [79, 652], [71, 592], [78, 530], [72, 470], [77, 410], [70, 350], [74, 294], [66, 250]]},
    /* 좌·우 오솔길을 잇는 길 — 좌판 줄 바로 앞, 살짝 아래로 처지며 건넌다 */
    {id: "toplink", w: 29, pts: [[-70, 800], [-38, 812], [-2, 806], [34, 814], [72, 802]]},
    /* 매대 사이를 비스듬히 가로지르는 지름길 — 사람이 모서리를 깎아 다닌 자리 */
    {id: "cross-1", w: 25, pts: [[-70, 522], [-38, 500], [-2, 470], [34, 448], [72, 432]]},
    {id: "cross-2", w: 24, pts: [[-73, 738], [-40, 708], [-2, 702], [36, 714], [72, 744]]},
    {id: "back", w: 29, pts: [[-70, 258], [-36, 250], [2, 256], [38, 248], [70, 260]]},
  ],

  /* ── 길가에 핀 들꽃·풀 — 모래길 가장자리와 노점 사이 빈 흙에 소박하게 흩어 놓는다.
     2026-12-13 (현민 님) "외곽부분에는 길가에 핀 꽃들좀 표현에줘"
     · 화단·화분이 아니라 길가에 저절로 핀 무리다. w 는 디자인 단위 폭,
       yellow/pink 는 꽃 무리, grass 는 꽃 없는 풀 무리. market.js가 자리를 골라
       좌판·사람을 피해 pointer-events 없이(=누르는 데 끼어들지 않게) 깐다. */
  flora: [
    {art: "assets/market/flower-yellow.webp", w: 27},
    {art: "assets/market/flower-pink.webp", w: 25},
    {art: "assets/market/flower-grass.webp", w: 22},
  ],

  /* ── 시장 사람들 수다 — 걷는 행인·구경 손님이 번갈아 띄우는 짧은 한마디.
     2026-12-13 (현민 님) "사람들 지나다니면서 왁지지깔하게 떠드는 듯한 표현도좀 해주고" */
  chatter: [
    "여기 싸다!",
    "어묵 냄새 좋다~",
    "오늘 특가래!",
    "신선해 보이네",
    "한 봉지 주세요",
    "사람 엄청 많네",
    "아이고 맛있다",
    "이거 얼마예요?",
    "좀 깎아 주세요~",
    "와, 방금 나왔다",
    "저쪽도 가 보자",
    "국산이야?",
    "두 개 주세요!",
    "아이 무거워라",
    "여기 줄 서요",
    "오늘 장 좋네",
  ],

  passersby: [
    {name: "소피아", img: "assets/sd-citizens-extra/소피아.webp", stature: .98, speed: 42, lane: "left", a: .04, b: .94},
    {name: "카를로스", img: "assets/sd-citizens-extra/카를로스.webp", stature: 1, speed: 38, lane: "right", a: .02, b: .92},
    {name: "엘레나", img: "assets/sd-citizens-extra/엘레나.webp", stature: .99, speed: 40, lane: "back", a: .04, b: .96},
    {name: "사미르", img: "assets/sd-citizens-extra/사미르.webp", stature: 1.02, speed: 34, lane: "cross-2", a: .02, b: .98},
    {name: "그레이스", img: "assets/sd-citizens-extra/그레이스.webp", stature: .97, speed: 36, lane: "cross-1", a: .02, b: .98},
    {name: "나폴레옹", img: "assets/sd-citizens-extra/나폴레옹.webp", stature: .93, speed: 40, lane: "bottom", a: .06, b: .94},
    {name: "마리 퀴리", img: "assets/sd-citizens-extra/마리 퀴리.webp", stature: .96, speed: 36, lane: "bottom", a: .30, b: .78},
    {name: "에디슨", img: "assets/sd-citizens-extra/에디슨.webp", stature: 1, speed: 38, lane: "toplink", a: .05, b: .95},
  ],

  /* ── 바닥 외곽 띠 소품 — 길가에 섞여 있는 잡동사니(누끼 그림) ──────────
     같은 외곽 띠에 사람·좌판과 자연스럽게 섞이게 둔다. */
  rimProps: [
    {art: "assets/market/prop-handcart.webp", w: 46, x: 186, y: 834},
    {art: "assets/market/prop-moto.webp", w: 34, x: 198, y: 968},
    {t: "crate", tone: "red", goods: "#d8a33c", dx: -186, y: 986, w: 24},
    {t: "crate", tone: "wood", dx: -178, y: 1002, w: 22},
    {t: "crate", tone: "green", goods: "#7fb03f", dx: 128, y: 1036, w: 22},
  ],

  /* ── 좌판 앞에서 구경하는 손님 — 연출일 뿐(누르거나 사는 데 끼어들지 않는다) ──
     shop 은 좌판 id. back 은 좌판 앞으로 나온 깊이. 좌우 자리는 market.js가 상인의
     반대쪽으로 잡는다(상인을 가리지 않게). */
  browsers: [
    {name: "클레오파트라", img: "assets/sd-citizens-extra/클레오파트라.webp", stature: .97, shop: "veg-back", back: 44},
    {name: "링컨", img: "assets/sd-normal/링컨.webp", stature: 1.01, shop: "meat-back", back: 44},
    {name: "세종대왕", img: "assets/sd-normal/세종대왕.webp", stature: 1, shop: "dairy-back", back: 44},
    {name: "다테 마사무네", img: "assets/sd-normal/다테 마사무네.webp", stature: 1.02, shop: "drink-left", back: 50},
    {name: "황진이", img: "assets/sd-normal/황진이.webp", stature: .95, shop: "veg-left", back: 50},
    {name: "아멜리아 에어하트", img: "assets/sd-normal/아멜리아 에어하트.webp", stature: .98, shop: "dairy-right", back: 50},
    {name: "장영실", img: "assets/sd-normal/장영실.webp", stature: 1, shop: "veg-right", back: 50},
    /* 외곽 노점 — 포장마차 앞에 서서 어묵을 기다리는 손님 */
    {name: "프랭클린", img: "assets/sd-normal/프랭클린.webp", stature: 1, shop: "oden-cart", back: 22},
    {name: "이즈모노 오쿠니", img: "assets/sd-normal/이즈모노 오쿠니.webp", stature: .96, shop: "tteok-stall", back: 24},
  ],

  /* ── 행사 소품 — 행사 좌판 옆에 세우는 깃발·풍선 스탠드(누끼 그림) ─────────
     행사 좌판이 둘이면 순서대로 하나씩 쓴다. w 는 디자인 단위 폭. */
  eventProps: [
    {art: "assets/market/event-flag.webp", w: 40},
    {art: "assets/market/event-balloon.webp", w: 27},
  ],

  /* ── 맨 위 입구 통로를 가끔 지나가는 차 — 누끼 그림(3D 카툰, 살짝 위에서 내려다본
     정측면). 2026-12-14 현민 님 "정측면으로 다시" — 비스듬한 3/4 대각선 대신 가로
     통로를 따라 반듯하게 달리는 옆모습.
     w 는 디자인 단위 폭(좌판 폭 100보다 작게), sec 는 화면을 가로지르는 시간(초).
     그림은 오른쪽을 보고 서 있으니 왼쪽으로 갈 때는 좌우를 뒤집는다. */
  trucks: [
    {name: "화물트럭", img: "assets/market/truck-cargo.webp", w: 112, sec: 9},
    {name: "냉동탑차", img: "assets/market/truck-reefer.webp", w: 100, sec: 10},
  ],


  /* ══ 넓은 화면(가로·폴드 펼침·PC) 채우기 — 2026-12-13 현민 님 ═════════
     "세로모드는 괜찮은데 가로 모드로 보면 시장이 너무 비어 보여"
     "시장처럼 가득 차 있는게 필요해 시장느낌 나는것좀 많이 넣어줘"
     "멀리보이는 시장배경 앞으로 좀만더 당겨주고 오른쪽 왼쪽에도 배경 넣어줘"

     · wide.min(디자인 폭)보다 넓을 때만 켠다. 세로 화면(390)의 배치·밀도는 그대로 둔다.
     · 좌판 줄은 legX 바깥으로 wide.pitch 씩 열을 늘리고, 그 자리를 wideShops 가
       순서대로 채운다(모자라면 소품·사람이 채운다).
     · 실제 구매는 예전과 같다 — 품목은 INGREDIENTS 의 key 하나를 가리킬 뿐이고,
       현금 차감·재고는 management.js 의 ctx.buy 한 곳을 그대로 지난다. */
  wide: {
    min: 470,          /* 이 폭(디자인 단위) 이상이면 넓은 화면 채우기 */
    pitch: 118,        /* 좌판 열 간격(디자인 단위) — 좌판 폭 100 보다 조금 넓게 */
    maxCols: 5,        /* legX 바깥으로 늘어나는 열의 최대 수(한쪽) */
    rimK: 4.2,         /* 바닥 외곽 띠(노점·길)를 가로로 펼치는 배율의 최대값 */
    rows: [336, 552, 768],  /* 좌·우 줄의 세 자리(깊이) — 기존 줄과 같은 깊이 */
  },

  /* ── 넓은 화면 전용 좌판 — 양옆·뒤쪽 빈 땅에 줄줄이 서는 시장 상점 ─────
     id·label·item·art·merchant 만 적는다. 대사는 market.js 가 품목별로 붙인다.
     item 은 management.js INGREDIENTS 의 key — 새 품목을 만들지 않는다. */
  wideShops: [
    {id: "w-oil", item: "dairy", art: "assets/market/stall-dairy-top.webp", label: "참기름·들기름", name: "윤복순 기름집", role: "기름집", img: "assets/sd-normal/에밀리 디킨슨.webp", at: 78},
    {id: "w-jeon", item: "hotbar", kind: "cart", art: "assets/market/cart-oden.webp", label: "빈대떡·전", name: "박만복 전집", role: "전집", img: "assets/sd-normal/오다 노부나가.webp", at: 76},
    {id: "w-tteok", item: "tteok", art: "assets/market/stall-tteok.webp", label: "가래떡·송편", name: "정금순 떡집", role: "떡집", img: "assets/sd-citizens-extra/소피아.webp", at: 80},
    {id: "w-mandu", item: "tteok", art: "assets/market/stall-tteok.webp", label: "찐만두·군만두", name: "최영자 만두집", role: "만두집", img: "assets/sd-citizens-extra/엘레나.webp", at: 20},
    {id: "w-dryfish", item: "dryfish", art: "assets/market/stall-dryfish.webp", label: "마른오징어·쥐포", name: "한상수 건어물", role: "건어물집", img: "assets/sd-citizens-extra/에디슨.webp", at: 80},
    {id: "w-fish", item: "meat", art: "assets/market/stall-meat-top.webp", label: "활어·조기", name: "김두만 생선가게", role: "생선가게", img: "assets/sd-citizens-extra/나폴레옹.webp", at: 22},
    {id: "w-veg-a", item: "veg", art: "assets/market/stall-veg-top.webp", label: "무·배추", name: "이복동 채소가게", role: "채소가게", img: "assets/sd-citizens-extra/카를로스.webp", at: 80},
    {id: "w-fruit-a", item: "veg", art: "assets/market/stall-veg-top.webp", label: "사과·감", name: "장미화 과일가게", role: "과일가게", img: "assets/sd-citizens-extra/마리 퀴리.webp", at: 20},
    {id: "w-banchan", item: "matveg", kind: "mat", art: "assets/market/mat-veg.webp", label: "나물·장아찌", name: "조순임 반찬가게", role: "반찬가게", img: "assets/sd-citizens-extra/그레이스.webp", at: 16},
    {id: "w-goguma", item: "potato", kind: "mat", art: "assets/market/mat-potato.webp", label: "밤고구마·감자", name: "임병철 고구마가게", role: "고구마가게", img: "assets/sd-normal/다테 마사무네.webp", at: 84},
    {id: "w-pot", item: "goods", art: "assets/market/stall-goods.webp", label: "옹기·사기", name: "송기태 그릇가게", role: "그릇가게", img: "assets/sd-normal/세종대왕.webp", at: 80},
    {id: "w-yeot-a", item: "yeot", art: "assets/market/stall-yeot.webp", label: "엿·약과", name: "오달수 엿집", role: "엿집", img: "assets/sd-normal/링컨.webp", at: 82},
    {id: "w-drink-a", item: "drink", art: "assets/market/stall-drink-top.webp", label: "식혜·수정과", name: "배정순 음료집", role: "음료집", img: "assets/sd-citizens-extra/클레오파트라.webp", at: 18},
    {id: "w-meat-a", item: "meat", art: "assets/market/stall-meat-top.webp", label: "한돈·닭", name: "강태호 정육점", role: "정육점", img: "assets/sd-normal/장영실.webp", at: 82},
    {id: "w-dairy-a", item: "dairy", art: "assets/market/stall-dairy-top.webp", label: "우유·치즈", name: "문소연 유제품집", role: "유제품집", img: "assets/sd-normal/황진이.webp", at: 18},
    {id: "w-goods-a", item: "goods", art: "assets/market/stall-goods.webp", label: "소쿠리·바구니", name: "서말순 잡화점", role: "잡화점", img: "assets/sd-normal/아멜리아 에어하트.webp", at: 18},
    {id: "w-herb", item: "veg", art: "assets/market/stall-veg-top.webp", label: "인삼·나물", name: "노영수 약초집", role: "약초집", img: "assets/sd-normal/프랭클린.webp", at: 80},
    {id: "w-jeot", item: "dryfish", art: "assets/market/stall-dryfish.webp", label: "새우젓·멸치", name: "차복남 젓갈집", role: "젓갈집", img: "assets/sd-citizens-extra/사미르.webp", at: 20},
    {id: "w-chicken", item: "meat", art: "assets/market/stall-meat-top.webp", label: "생닭·계란", name: "유기철 닭집", role: "닭집", img: "assets/sd-normal/이즈모노 오쿠니.webp", at: 80},
    {id: "w-tofu", item: "dairy", art: "assets/market/stall-dairy-top.webp", label: "손두부·콩나물", name: "남궁순 두부집", role: "두부집", img: "assets/sd-citizens-extra/김태수.webp", at: 18},
    {id: "w-noodle", item: "hotbar", kind: "cart", art: "assets/market/cart-oden.webp", label: "잔치국수·칼국수", name: "표동수 국수집", role: "국수집", img: "assets/sd-normal/박지원.webp", at: 78},
    {id: "w-sundae", item: "hotbar", kind: "cart", art: "assets/market/cart-oden.webp", label: "순대·내장", name: "마복덕 순대집", role: "순대집", img: "assets/sd-citizens-extra/마이클.webp", at: 22},
    {id: "w-candy", item: "yeot", art: "assets/market/stall-yeot.webp", label: "약과·강냉이", name: "신말자 과자집", role: "과자집", img: "assets/sd-citizens-extra/윤정아.webp", at: 20},
    {id: "w-namul", item: "matveg", kind: "mat", art: "assets/market/mat-veg.webp", label: "취나물·도라지", name: "고영식 나물집", role: "나물집", img: "assets/sd-citizens-extra/정약용.webp", at: 84},
    {id: "w-ginger", item: "veg", art: "assets/market/stall-veg-top.webp", label: "생강·마늘", name: "추상미 생강집", role: "생강집", img: "assets/sd-citizens-extra/이정희.webp", at: 18},
    {id: "w-cloth", item: "goods", art: "assets/market/stall-goods.webp", label: "옷·고무신", name: "민경자 옷가게", role: "옷가게", img: "assets/sd-normal/신사임당.webp", at: 80},
    {id: "w-grain", item: "veg", art: "assets/market/stall-veg-top.webp", label: "잡곡·콩", name: "엄복동 잡곡집", role: "잡곡집", img: "assets/sd-citizens-extra/최병호.webp", at: 20},
    {id: "w-shell", item: "meat", art: "assets/market/stall-meat-top.webp", label: "조개·해물", name: "피한수 해물집", role: "해물집", img: "assets/sd-citizens-extra/강민구.webp", at: 80},
    {id: "w-leaf", item: "veg", art: "assets/market/stall-veg-top.webp", label: "상추·깻잎", name: "금복희 채소집", role: "채소집", img: "assets/sd-citizens-extra/한지연.webp", at: 18},
    {id: "w-citrus", item: "veg", art: "assets/market/stall-veg-top.webp", label: "감귤·배", name: "변영수 과일집", role: "과일집", img: "assets/sd-normal/허난설헌.webp", at: 82},
    {id: "w-jang", item: "dairy", art: "assets/market/stall-dairy-top.webp", label: "된장·고추장", name: "탁순녀 장집", role: "장집", img: "assets/sd-citizens-extra/박선영.webp", at: 20},
    {id: "w-shoe", item: "goods", art: "assets/market/stall-goods.webp", label: "신발·고무신", name: "석만수 신발집", role: "신발집", img: "assets/sd-normal/김홍도.webp", at: 80},
    {id: "w-mill", item: "veg", art: "assets/market/stall-veg-top.webp", label: "참쌀·방앗간", name: "도영구 방앗간", role: "방앗간", img: "assets/sd-citizens-extra/허준.webp", at: 18},
    {id: "w-side", item: "matveg", kind: "mat", art: "assets/market/mat-veg.webp", label: "무침·겉절이", name: "여순덕 반찬", role: "반찬집", img: "assets/sd-citizens-extra/유관순.webp", at: 84},
    {id: "w-injeolmi", item: "tteok", art: "assets/market/stall-tteok.webp", label: "인절미·찰떡", name: "표금자 떡집", role: "떡집", img: "assets/sd-citizens-extra/소피아.webp", at: 82},
    {id: "w-dakgang", item: "hotbar", kind: "cart", art: "assets/market/cart-oden.webp", label: "닭강정·튀김", name: "마동수 튀김집", role: "튀김집", img: "assets/sd-citizens-extra/카를로스.webp", at: 20},
    {id: "w-melon", item: "veg", art: "assets/market/stall-veg-top.webp", label: "수박·참외", name: "엄복동 과일집", role: "과일집", img: "assets/sd-citizens-extra/최병호.webp", at: 82},
    {id: "w-flatfish", item: "meat", art: "assets/market/stall-meat-top.webp", label: "활어·광어", name: "피한수 활어집", role: "활어집", img: "assets/sd-citizens-extra/강민구.webp", at: 18},
    {id: "w-hanbok", item: "goods", art: "assets/market/stall-goods.webp", label: "한복·저고리", name: "민경자 한복집", role: "한복집", img: "assets/sd-normal/아멜리아 에어하트.webp", at: 18},
    {id: "w-straw", item: "goods", art: "assets/market/stall-goods.webp", label: "멍석·돗자리", name: "도영구 멍석집", role: "멍석집", img: "assets/sd-citizens-extra/허준.webp", at: 80},
  ],

  /* ── 넓은 화면 앞줄 노점 — 바닥 아래 가장자리를 따라 더 늘어선다 ─────
     기존 앞줄 7곳 사이사이에 들어가 앞줄이 끊기지 않게 한다. */
  wideRimShops: [
    {id: "wr-sundae", kind: "cart", item: "hotbar", art: "assets/market/cart-oden.webp", label: "순대·어묵", name: "김순덕 순대수레", role: "순대수레", img: "assets/sd-normal/오노노 코마치.webp", at: 72, w: 74},
    {id: "wr-jeon", kind: "cart", item: "hotbar", art: "assets/market/cart-oden.webp", label: "빈대떡 수레", name: "이만복 전수레", role: "전수레", img: "assets/sd-normal/오다 노부나가.webp", at: 74, w: 70},
    {id: "wr-grain", kind: "stall", item: "veg", art: "assets/market/stall-goods.webp", label: "잡곡·쌀", name: "도영구 잡곡", role: "잡곡", img: "assets/sd-citizens-extra/허준.webp", at: 80, w: 54},
    {id: "wr-pot", kind: "stall", item: "goods", art: "assets/market/stall-goods.webp", label: "옹기·도자기", name: "송기태 옹기", role: "옹기", img: "assets/sd-normal/세종대왕.webp", at: 20, w: 52},
    {id: "wr-fish", kind: "stall", item: "dryfish", art: "assets/market/stall-dryfish.webp", label: "생선·조기", name: "김두만 생선수레", role: "생선수레", img: "assets/sd-citizens-extra/나폴레옹.webp", at: 78, w: 62},
    {id: "wr-fruit", kind: "mat", item: "veg", art: "assets/market/mat-veg.webp", label: "제철 과일", name: "장미화 과일수레", role: "과일수레", img: "assets/sd-citizens-extra/마리 퀴리.webp", at: 84, w: 54},
    {id: "wr-candy", kind: "stall", item: "yeot", art: "assets/market/stall-yeot.webp", label: "솜사탕·강냉이", name: "신말자 과자수레", role: "과자수레", img: "assets/sd-citizens-extra/윤정아.webp", at: 20, w: 48},
    {id: "wr-shoe", kind: "stall", item: "goods", art: "assets/market/stall-goods.webp", label: "고무신·버선", name: "석만수 신발수레", role: "신발수레", img: "assets/sd-normal/김홍도.webp", at: 80, w: 50},
  ],

  wideCrowdCount: 46,

  /* ── 넓은 화면 전용 가운데 매대 — 가운데 오솔길 양옆에 낮은 진열대를 하나씩.
     좌판 사이로 넓게 비어 보이던 가운데 바닥을 채운다(낮아서 시야를 막지 않는다). */
  wideCounters: [
    {id: "wc-veg-l", item: "veg", art: "assets/market/counter-veg-top.webp", label: "채소 매대", name: "허준 나물매대", role: "나물·약초", img: "assets/sd-citizens-extra/허준.webp"},
    {id: "wc-dairy-l", item: "dairy", art: "assets/market/counter-dairy-top.webp", label: "소스 매대", name: "마이클 수입매대", role: "수입 식자재", img: "assets/sd-citizens-extra/마이클.webp"},
    {id: "wc-drink-l", item: "drink", art: "assets/market/counter-drink-top.webp", label: "음료 매대", name: "유관순 음료매대", role: "음료·포장재", img: "assets/sd-citizens-extra/유관순.webp"},
    {id: "wc-veg-r", item: "veg", art: "assets/market/counter-veg-top.webp", label: "과일 매대", name: "한지연 과일매대", role: "과일", img: "assets/sd-citizens-extra/한지연.webp"},
    {id: "wc-dairy-r", item: "dairy", art: "assets/market/counter-dairy-top.webp", label: "치즈 매대", name: "문소연 치즈매대", role: "유제품", img: "assets/sd-normal/에밀리 디킨슨.webp"},
    {id: "wc-drink-r", item: "drink", art: "assets/market/counter-drink-top.webp", label: "포장 매대", name: "박지원 포장매대", role: "포장재", img: "assets/sd-normal/박지원.webp"},
  ],

  /* ── 넓은 화면에 흩뿌리는 소품 — 시장통의 잡동사니(누끼 그림) ───────────
     w 는 디자인 단위 폭. market.js 가 좌판·이름표·길을 피해 골라 놓는다.
     ppeong(뻥튀기) · pyeongsang(파라솔 평상) · fishtank(활어 수조) ·
     clutter(다라·소쿠리·상자 더미) · bicycle(짐 실은 자전거) 는 이번에 새로 그린 그림. */
  wideProps: [
    {art: "assets/market/prop-ppeong.webp", w: 96, n: 2, anchor: [-0.36, 1004]},
    {art: "assets/market/prop-pyeongsang.webp", w: 106, n: 2, near: "veg-left", anchor: [-0.66, 700]},
    {art: "assets/market/prop-fishtank.webp", w: 78, n: 2, near: "meat-back", anchor: [-0.2, 1030]},
    {art: "assets/market/prop-clutter.webp", w: 82, n: 5},
    {art: "assets/market/prop-bicycle.webp", w: 66, n: 2},
    {art: "assets/market/prop-handcart.webp", w: 50, n: 3},
    {art: "assets/market/prop-moto.webp", w: 36, n: 2},
    {art: "assets/market/event-flag.webp", w: 34, n: 2},
    {t: "crate", tone: "wood", w: 26, goods: "#d8a33c", n: 8},
    {t: "crate", tone: "red", w: 24, n: 6},
    {t: "crate", tone: "green", w: 24, goods: "#7fb03f", n: 6},
    {t: "sack", h: 30, n: 6},
    {t: "sack", h: 24, n: 5},
    {t: "basket", n: 8},
    {t: "mat", w: 46, n: 5},
    {t: "mat", w: 34, n: 4},
    {art: "assets/market/mat-veg.webp", w: 56, n: 8, flat: true},
    {art: "assets/market/mat-potato.webp", w: 52, n: 6, flat: true},
    {t: "pile", kind: "veg", n: 4},
    {t: "pile", kind: "meat", n: 3},
  ],

  /* ── 넓은 화면에 세워 두는 구경꾼·장꾼 — 좌판 앞뒤에 서서 수다 떠는 사람들.
     걷는 행인(passersby)과 달리 제자리에 서 있거나 좌판을 들여다본다. */
  widePeople: [
    {img: "assets/ambient/ped-normal-01.webp", h: .96},
    {img: "assets/ambient/ped-normal-02.webp", h: .98},
    {img: "assets/ambient/ped-normal-04.webp", h: .95},
    {img: "assets/ambient/ped-normal-05.webp", h: 1},
    {img: "assets/ambient/ped-normal-06.webp", h: .97},
    {img: "assets/ambient/ped-normal-07.webp", h: .99},
    {img: "assets/ambient/ped-normal-08.webp", h: .94},
    {img: "assets/ambient/ped-normal-09.webp", h: 1.01},
    {img: "assets/ambient/ped-normal-10.webp", h: .96},
    {img: "assets/ambient/ped-student-01.webp", h: .92},
    {img: "assets/ambient/ped-student-02.webp", h: .9},
    {img: "assets/ambient/ped-student-03.webp", h: .93},
    {img: "assets/ambient/ped-promo-01.webp", h: .97},
    {img: "assets/ambient/ped-promo-02.webp", h: .98},
    {img: "assets/ambient/ped-promo-03.webp", h: .96},
    {img: "assets/ambient/citizen-1.webp", h: .95},
    {img: "assets/ambient/citizen-2.webp", h: 1},
    {img: "assets/ambient/citizen-3.webp", h: .97},
    {img: "assets/ambient/citizen-4.webp", h: .99},
    {img: "assets/ambient/citizen-5.webp", h: .94},
    {img: "assets/ambient/citizen-6.webp", h: .98},
    {img: "assets/ambient/citizen-7.webp", h: .96},
    {img: "assets/ambient/citizen-8.webp", h: 1.02},
  ],

  /* ── 양옆을 둘러싸는 시장 상가 — 넓은 화면에서 화면 가장자리를 따라
     기와집 상점이 늘어선다(배경이라 누를 수 없다). 오른쪽은 좌우를 뒤집어 쓴다. */
  walls: {
    art: ["assets/market/shop-hanok-a.webp", "assets/market/shop-hanok-b.webp"],
    w: 168,                    /* 디자인 폭 */
    rows: [255, 470, 690, 915], /* 깊이 자리 */
  },

  /* ── 먼 시장 띠를 앞으로 당기는 앞줄 지붕 — 넓은 화면에서만 쓴다 ────────
     해 질 녘 시장 지붕·차양이 이어지는 띠를 뒤쪽 좌판 바로 뒤에 깔아
     '시장이 뒤로 계속 이어진다'는 느낌을 준다. */
  roofline: { art: "assets/market/bg-roofline.webp", h: 122, overlap: 18 },

  /* ── 소품 — 길가에 놓인 상자·자루·바구니·깃발·파라솔 ───────────────────
     t: crate(나무/빨강/초록 상자) sack(마대자루) basket(바구니) icebox(아이스박스)
        pile(과일 더미) banner(세로 깃발) parasol(파라솔) mat(깔개) steam(가마 김)
     dx 는 가운데에서 좌우로, y 는 깊이. */
   props: [
    /* 소품은 사람이 다니는 통로와 조작 버튼을 비켜, 입구 왼쪽 모서리에만 둔다.
       2026-12-13: 좌판을 가로지르던 파라솔·세로 깃발·잡소품은 덜어냈다. */
    {t: "crate", tone: "wood", dx: -124, y: 1006, w: 28},
    {t: "crate", tone: "red", goods: "#d8523c", dx: -156, y: 1014, w: 22},
    {t: "basket", dx: -96, y: 1030},
  ],
};
