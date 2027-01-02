/* =========================================================================
   매장 내부 · 건물주 사무실 — 층별 팝업 뷰
   -------------------------------------------------------------------------
   메인의 1·2·3층 간판을 누르면 그 층 하나만 이 팝업이 열린다.
   꼭대기 간판(옥상)은 건물주 사무실, 오른쪽 [건물 관리]는 기존 betaPanel 요약.

   · 배경: assets/interiors/{업종}.webp — 6개 업종 + 미분양 + 사무실(건물주 사장실), 모두 다른 그림
           인테리어 2·3단계는 그림 자체를 새로 그린 {업종}-t2/-t3.webp로 갈아 끼운다
           (지금은 편의점·카페만 있고, 나머지 업종은 기존 그림 + 장식 레이어로 폴백).
   · 점장: assets/full/{이름}.webp 전신 그림을 타원 마스크로 오려 매장 한켠 구역을
           걸어 다니며 일하고, 주기적으로 말풍선을 띄운다.
   · 알바: assets/ambient/citizen-*.webp 에 [직원] 태그를 달고 매장 안을 걸어 다닌다.
   · 손님: 같은 시민 스프라이트를 태그 없이, 매장 인기도에 따라 1~9명.
   · 사무실: index.html의 캐릭터 SVG(charSVG)를 그대로 받아 내 캐릭터가 방 안을 돈다.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------- 업종별 배경 파일 ---------- */
  var SHOP_ART = {
    "편의점": "convenience",
    "카페": "cafe",
    "광고회사": "office",            /* 2026-12-14 — 예전 「사무실」 업종. 그림 파일은 office 그대로 */
    "배달 전문점": "delivery",
    "뷰티 스토어": "beauty-health",
    "약국": "pharmacy",
    /* 2026-12-14 1차 새 업종 3종 — 각각 1·2·3단계 그림이 있다 */
    "베이커리": "bakery",
    "치킨·호프": "chicken",
    "PC방": "pcbang",
    /* 2026-12-14 2차 새 업종 3종 — 각각 1·2·3단계 그림이 있다 */
    "헬스·필라테스": "fitness",
    "스터디카페": "study",
    "펫샵": "petshop"
  };
  var VACANT_ART = "vacant";
  var OFFICE_ART = "owner-office";

  /* ---------- 인테리어 단계별 배경 그림 ----------
     인테리어 세트를 한 단계 올리면 배경 그림 자체를 새로 그린 것으로 바꾼다.
     1단계는 {업종}.webp 그대로, 2·3단계는 {업종}-t2.webp · {업종}-t3.webp.
     아래 목록에 없는 업종·단계는 새 그림이 아직 없다는 뜻이므로 기존 그림을 쓴다.
     (지금은 12업종 모두 2·3단계 그림이 있다.) */
  var TIER_ART = {
    convenience: [2, 3],
    cafe: [2, 3],
    office: [2, 3],
    delivery: [2, 3],
    "beauty-health": [2, 3],
    pharmacy: [2, 3],
    bakery: [2, 3],
    chicken: [2, 3],
    pcbang: [2, 3],
    fitness: [2, 3],
    study: [2, 3],
    petshop: [2, 3]
  };
  /* 그림 파일이 실제로 없어 로드에 실패한 단계 그림 — 그 뒤로는 기존 그림으로 폴백한다. */
  var TIER_ART_FAILED = {};

  function tierArtPath(name) {
    return "assets/interiors/" + name + ".webp";
  }

  /* 그 업종·단계에 새로 그린 배경이 있으면 파일 이름(-t2/-t3)을, 없으면 null을 준다. */
  function tierArtOf(artName, tier) {
    var list = TIER_ART[artName];
    if (!(tier > 1) || !list || list.indexOf(tier) < 0) return null;
    var name = artName + "-t" + tier;
    return TIER_ART_FAILED[name] ? null : name;
  }

  /* 카운터·입구·테이블 자리 — 좌표는 모두 무대(배경 그림) 기준 %.
     x는 가로, y는 발이 닿는 높이(아래로 갈수록 앞).
     · counter.clip: 배경에서 카운터 실루엣만 오려 내는 다각형. 이 레이어가 부점장
       앞(z-index 위)에 서서 카운터 뒤 상체만 보이게 한다.
     · counter.base: 카운터가 바닥에 닿는 높이(z-index 기준).
     · counter.manager: 그 뒤에 서는 점장의 x·발높이·그림 키(무대 높이 %).
     · door: 손님과 건물주가 드나드는 입구.
     · tables: 고급 테이블 소품이 놓이는 자리 — 같은 줄에 같은 간격으로 정렬한다.
     · racks/lanes: 편의점 진열대와 손님이 오가는 통행로(뒤·사이·앞). */
  var TABLE_ART = {
    wood: "assets/interiors/props/table-wood-oak.webp",
    walnut: "assets/interiors/props/table-wood.webp",
    marble: "assets/interiors/props/table-marble.webp"
  };
  var RACK_ART = "assets/interiors/props/rack-gondola.webp";
  var INTERIOR_STYLES = {original: "기본 조명", warm: "따뜻한 조명", daylight: "밝은 조명"};
  var SHOP_DECOR = {
    convenience: [["plant", 6, 79], ["display", 49, 48]],
    cafe: [["plant", 92, 80], ["pendant", 44, 27], ["pendant", 70, 25]],
    office: [["plant", 94, 77], ["cabinet", 9, 69]],
    delivery: [["plant", 94, 83], ["display", 55, 53]],
    "beauty-health": [["plant", 9, 86], ["pendant", 44, 28], ["pendant", 69, 28]],
    pharmacy: [["plant", 92, 85], ["display", 51, 47]]
  };

  var SHOPS = {
    "편의점": {
      counter: {
        clip: [[66,46],[88,40.5],[88,60],[64.5,63]],
        base: 61,
        manager: {x: 75.5, y: 52, h: 26}
      },
      door: {x: 10, y: 96},
      tables: [],
      racks: [{x: 57, y: 68, w: 44}, {x: 57, y: 87, w: 52}],
      lanes: [
        {y: 62, x0: 34, x1: 82},
        {y: 77.5, x0: 34, x1: 82},
        {y: 94, x0: 22, x1: 88}
      ],
      staff: {x0: 26, y0: 88, x1: 88, y1: 96},
      guest: {x0: 20, y0: 78, x1: 88, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "안녕하세요!", "뭐 찾으시는 물건 있으세요?", "천천히 둘러보세요~"],
      viceLines: ["재고 좀 채워 주세요!", "계산대 도와주세요!", "진열 정리합시다~", "유통기한 확인해 주세요!", "발주 확인해 주세요!"],
      staffLines: ["진열 다시 해 볼게요", "삼각김밥 채워야지", "유통기한 확인할게요", "새 상품 들어왔어요"],
      guestLines: ["과자 어디 있지?", "원플러스원이다!", "삼각김밥 하나 주세요", "이거 얼마예요?", "컵라면 익혀 갈까", "할인 붙었네!"]
    },
    "카페": {
      counter: {
        clip: [[54,48.5],[78,47.5],[78,64.5],[52.5,65]],
        base: 65,
        manager: {x: 62, y: 55, h: 26}
      },
      door: {x: 11, y: 95},
      tables: [
        {x: 38, y: 88, art: "walnut"},
        {x: 60, y: 88, art: "walnut"},
        {x: 82, y: 88, art: "walnut"}
      ],
      staff: {x0: 24, y0: 72, x1: 88, y1: 94},
      guest: {x0: 20, y0: 76, x1: 92, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "안녕하세요!", "뭐 찾으시는 물건 있으세요?", "천천히 둘러보세요~"],
      viceLines: ["주문 확인해 주세요!", "카운터 정리합시다~", "디저트 채워 주세요!", "직원분들 힘내요~"],
      staffLines: ["라떼 하나 나갑니다~", "원두 갈고 있을게요", "디저트 정리 중이에요", "아이스 아메리카노요!"],
      guestLines: ["아메리카노 하나요", "여기 자리 있네", "케이크도 주세요", "창가 자리 좋다~"]
    },
    /* 광고회사 — 2026-12-14 「사무실」 업종을 광고·마케팅 대행사로 바꿨다.
       구조(접수대·책상 줄·방문 손님)는 그대로 두고 대사만 광고회사 말투로 바꿨다.
       가운데 바닥이 비어 있는 배경(1·2·3단계 모두)에 책상 줄이 앉는다. */
    "광고회사": {
      door: {x: 12, y: 94},
      reception: {x: 24, y: 87},
      /* 점장·부점장 책상은 같은 줄에 나란히 붙여 놓는다.
         부점장은 입구를 비우고 점장 책상 바로 오른쪽 옆자리에 앉는다
         (1·2·3단계 배경 모두 가운데 바닥이 비어 있어 벽·가구와 겹치지 않는다). */
      desks: {
        manager: {x: 39, y: 64},
        vice: {x: 56.5, y: 64},
        staff: [
          {x: 42, y: 86}, {x: 63, y: 86}, {x: 84, y: 86},
          {x: 22, y: 86}, {x: 93, y: 86},
          {x: 15, y: 71}, {x: 31, y: 71}, {x: 49, y: 71},
          {x: 70, y: 71}, {x: 89, y: 71}
        ]
      },
      guest: {x0: 12, y0: 87, x1: 24, y1: 94},
      greetLines: ["어서 오세요!", "이쪽으로 오세요", "미팅실 준비됐어요", "제안서 잘 봤어요"],
      viceLines: ["시안 두 개 더 뽑을게요", "카피 다시 다듬을게요", "매체 집행안 확인 중", "캠페인 예산 정리해요"],
      staffLines: ["시안 세 개 더 뽑을게요", "카피 다듬는 중이에요", "매체 집행안 정리할게요", "광고주 피드백 반영했어요"],
      guestLines: ["캠페인 제안서 보러 왔어요", "시안 수정 부탁드려요", "광고 단가 문의드려요", "브랜딩 상담 가능할까요"]
    },
    "배달 전문점": {
      counter: {
        clip: [[68.5,50],[100,49.5],[100,57],[68.5,57]],
        base: 58,
        manager: {x: 82, y: 57, h: 26}
      },
      door: {x: 10, y: 96},
      tables: [
        {x: 28, y: 89, art: "wood"},
        {x: 48, y: 89, art: "wood"},
        {x: 68, y: 89, art: "wood"}
      ],
      staff: {x0: 20, y0: 70, x1: 88, y1: 94},
      guest: {x0: 18, y0: 74, x1: 88, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "안녕하세요!", "주문 도와드릴까요?", "잠시만 기다려 주세요~"],
      viceLines: ["포장 꼼꼼히 해요!", "조리 순서 확인해 주세요!", "라이더님 오셨어요!", "재료 발주해 주세요!"],
      staffLines: ["주문 들어왔어요!", "포장 마무리할게요", "조리 12분 남았어요", "라이더님 오셨어요"],
      guestLines: ["픽업 주문 왔어요", "짜장면 두 개요", "리뷰 남기고 갈게요", "포장 돼 있나요?"]
    },
    "뷰티 스토어": {
      counter: {
        clip: [[0,51.5],[22,51.5],[23.5,57],[22,76],[0,76]],
        base: 76,
        manager: {x: 12, y: 62, h: 26}
      },
      door: {x: 92, y: 95},
      tables: [
        {x: 24, y: 90, art: "marble"},
        {x: 44, y: 90, art: "marble"},
        {x: 64, y: 90, art: "marble"}
      ],
      staff: {x0: 22, y0: 64, x1: 88, y1: 94},
      guest: {x0: 20, y0: 68, x1: 92, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "안녕하세요!", "뭐 찾으시는 물건 있으세요?", "천천히 둘러보세요~"],
      viceLines: ["재고 정리 부탁해요!", "시술 준비 도와주세요!", "화장품 채워 주세요~", "거울 닦아 주세요!"],
      staffLines: ["재고 정리 중이에요", "오늘 신제품 왔어요", "거울 닦아 둘게요", "시술 준비할게요"],
      guestLines: ["립밤 추천해 주세요", "여기 체험해도 돼요?", "회원 가입할게요", "향이 정말 좋네요"]
    },
    "약국": {
      counter: {
        clip: [[58,47],[100,46.5],[100,71],[59,71],[56.5,60]],
        base: 71,
        manager: {x: 80, y: 60, h: 26}
      },
      door: {x: 12, y: 95},
      tables: [
        {x: 30, y: 90, art: "marble"},
        {x: 50, y: 90, art: "marble"}
      ],
      staff: {x0: 24, y0: 72, x1: 88, y1: 94},
      guest: {x0: 22, y0: 74, x1: 92, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "안녕하세요!", "뭐 찾으시는 약 있으세요?", "천천히 둘러보세요~"],
      viceLines: ["약 정리해 주세요!", "손님 안내 부탁해요!", "처방전 확인해요!", "영양제 채워 주세요~"],
      staffLines: ["처방전 확인할게요", "이 약은 식후 30분이에요", "재고 채워 넣을게요", "영양제 정리 중이에요"],
      guestLines: ["감기약 주세요", "하루 몇 번 먹어요?", "처방전 가져왔어요", "비타민 추천해 주세요"]
    },
    /* ── 2026-12-14 1차 새 업종 3종 ────────────────────────────────────
       베이커리 · 치킨·호프 · PC방. 그림(assets/interiors/{bakery,chicken,pcbang}[-t2/-t3])은
       기존 6업종과 같은 카메라·같은 구성(왼쪽 유리문, 오른쪽 카운터, 가운데 빈 바닥)으로
       그려 1·2·3단계 어느 그림에서든 아래 좌표가 같은 자리에 앉는다.
       · 세 업종 모두 카운터가 화면 오른쪽 아래까지 내려와 있어, 사람이 서는 자리(직원·손님)는
         카운터 앞쪽 바닥(y ≥ 카운터 base)으로만 잡는다 — 카운터 그림에 가리지 않게. */
    "베이커리": {
      counter: {
        /* 진열 유리장 + 나무 하부장 — 1단계는 x 52부터, 2·3단계는 57부터 시작해
           왼쪽 끝을 52로 넓게 잡으면 몇 단계든 들어온다. */
        clip: [[52,50],[57,41],[100,29],[100,99],[74,90],[52,78]],
        base: 78,
        /* 점장은 진열장 왼쪽 끝 — 빵을 권하며 손님을 맞는 자리.
           (유리장 뒤에 세우면 장 위로 머리만 떠 보여서, 1·2·3단계 모두 장이 비는
            x 48에 서게 했다) */
        manager: {x: 48, y: 68, h: 26}
      },
      door: {x: 11, y: 92},
      /* 빵집은 포장 손님이 많은 가게라 테이블 소품은 두지 않는다
         (그림 안 왼쪽에 테이블·의자가 이미 있어 손님은 그 앞을 거닐며 빵을 본다). */
      tables: [],
      /* 부점장은 카운터 앞 빈 바닥(진열장 아래) — 점장과 마주 선다 */
      viceAt: {x: 56, y: 90},
      staff: {x0: 20, y0: 82, x1: 66, y1: 94},
      guest: {x0: 16, y0: 84, x1: 68, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "갓 나온 빵 있어요", "시식해 보세요~", "따뜻할 때 드세요!"],
      viceLines: ["빵 나왔습니다!", "진열 채워 주세요!", "주문서 확인해요!", "포장 도와드릴게요~"],
      staffLines: ["식빵 다 구웠어요", "크루아상 나왔습니다", "발효 상태 좋네요", "포장 마무리할게요"],
      guestLines: ["갓 나온 빵 있나요?", "식빵 하나 주세요", "이거 무슨 빵이에요?", "냄새가 너무 좋다~"]
    },
    "치킨·호프": {
      counter: {
        /* 주문대 + 주방 패스 — 어느 단계든 x 49부터 시작한다 */
        clip: [[49,46],[54,40],[100,31],[100,81],[75,79],[49,68]],
        base: 81,
        /* 점장은 카운터 왼쪽 끝 — 주문대 옆에서 손님을 맞는다(카운터에 가리지 않는 자리) */
        manager: {x: 45, y: 64, h: 26}
      },
      door: {x: 11, y: 93},
      tables: [
        {x: 24, y: 90, art: "wood"},
        {x: 66, y: 92, art: "wood"}
      ],
      /* 부점장은 카운터 앞 빈 바닥 */
      viceAt: {x: 72, y: 86},
      staff: {x0: 18, y0: 83, x1: 80, y1: 95},
      guest: {x0: 16, y0: 84, x1: 86, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "자리 안내해 드릴게요", "오늘 생맥주 좋아요!", "주문 도와드릴까요?"],
      viceLines: ["치킨 나왔습니다!", "생맥주 따라 주세요!", "테이블 정리해 주세요!", "포장 주문 확인해요!"],
      staffLines: ["치킨 튀기는 중이에요", "생맥주 잔 채울게요", "무 리필해 드릴게요", "주문 들어왔습니다"],
      guestLines: ["치킨 한 마리요", "생맥주 두 잔 주세요", "양념 반 후라이드 반 돼요?", "여기 자리 있네"]
    },
    "PC방": {
      counter: {
        /* 계산대 — 화면 오른쪽 아래까지 내려오는 카운터 */
        clip: [[68,45],[100,42],[100,100],[68,63]],
        base: 63,
        /* 점장은 계산대 왼쪽 끝 — 카운터 옆 통로에 서서 손님을 맞는다.
           (계산대 뒤에 세우면 카운터 위에 발이 걸려 떠 보인다) */
        manager: {x: 66, y: 66, h: 26}
      },
      door: {x: 10, y: 93},
      tables: [],
      /* 부점장은 계산대 앞 통로 — 점장과 떨어져 게임방 가운데 선다 */
      viceAt: {x: 46, y: 84},
      staff: {x0: 14, y0: 70, x1: 64, y1: 94},
      guest: {x0: 12, y0: 72, x1: 66, y1: 96},
      capacity: 20,
      greetLines: ["어서 오세요!", "자리 잡아 드릴게요", "몇 시간 하세요?", "음료도 있어요~"],
      viceLines: ["자리 안내해 드려요!", "헤드셋 챙겨 드려요!", "음료 나갑니다!", "결제 도와드릴게요!"],
      staffLines: ["컴퓨터 점검할게요", "헤드셋 닦아 둘게요", "주문 음료 나갑니다", "자리 정리했어요"],
      guestLines: ["한 시간만 할게요", "음료 하나 주문할게요", "자리 어디가 비었어요?", "이 컴퓨터 빠르네"]
    },
    /* ── 2026-12-14 2차 새 업종 3종 ────────────────────────────────────
       헬스·필라테스 · 스터디카페 · 펫샵. 그림(assets/interiors/{fitness,study,petshop}[-t2/-t3])은
       기존 업종과 같은 카메라·같은 구성(왼쪽 유리문, 오른쪽 카운터, 가운데 빈 바닥)으로
       그려 1·2·3단계 어느 그림에서든 아래 좌표가 같은 자리에 앉는다.
       · 세 업종 모두 카운터가 화면 오른쪽 아래 모서리까지 내려와 있어, 카운터 앞판(clip)은
         오른쪽 아래 블록만 오린다 — 점장은 카운터 왼쪽 바닥에 서서 카운터에 가리지 않는다. */
    "헬스·필라테스": {
      counter: {
        /* 접수 데스크 — 1단계는 x 70, 2·3단계는 72부터 시작해 왼쪽 끝을 70으로 잡는다 */
        clip: [[70,46],[100,44],[100,100],[70,100]],
        base: 100,
        /* 점장은 데스크 왼쪽 바닥 — 기구가 비는 앞쪽 통로에 선다 */
        manager: {x: 66, y: 74, h: 26}
      },
      door: {x: 11, y: 89},
      tables: [],
      /* 부점장은 점장 앞쪽 바닥 — 손님을 맞으며 안내한다 */
      viceAt: {x: 56, y: 86},
      staff: {x0: 16, y0: 66, x1: 66, y1: 92},
      guest: {x0: 13, y0: 70, x1: 66, y1: 94},
      capacity: 20,
      greetLines: ["어서 오세요!", "오늘 PT 잡으셨어요?", "등록 도와드릴게요", "운동복 챙겨 오셨죠?"],
      viceLines: ["기구 정리해 주세요!", "수건 채워 주세요!", "PT 시간 확인해요!", "샤워실 정리 부탁해요!"],
      staffLines: ["기구 닦아 둘게요", "수건 돌릴게요", "락커 정리할게요", "PT 준비할게요"],
      guestLines: ["3개월 등록할게요", "오늘 PT 있나요?", "러닝머신 비었어요?", "필라테스 초보도 돼요?"]
    },
    "스터디카페": {
      counter: {
        /* 계산·자리 안내 카운터 — 1·2단계는 x 66, 3단계는 72부터 시작한다 */
        clip: [[65,52],[100,49],[100,100],[65,100]],
        base: 100,
        /* 점장은 카운터 왼쪽 바닥 — 열람석 사이 통로 앞에 선다 */
        manager: {x: 61, y: 74, h: 26}
      },
      door: {x: 10, y: 88},
      tables: [],
      /* 부점장은 통로 가운데 — 점장과 마주 서서 자리를 안내한다 */
      viceAt: {x: 51, y: 86},
      staff: {x0: 15, y0: 66, x1: 62, y1: 92},
      guest: {x0: 13, y0: 70, x1: 63, y1: 94},
      capacity: 20,
      greetLines: ["어서 오세요!", "자리 안내해 드릴게요", "몇 시간 이용하세요?", "음료는 저쪽이에요~"],
      viceLines: ["자리 정리해 주세요!", "음료 나갑니다!", "조용히 해 달라고 안내해요!", "결제 확인해요!"],
      staffLines: ["책상 닦아 둘게요", "커피 내릴게요", "조명 밝기 조절할게요", "예약 자리 확인했어요"],
      guestLines: ["네 시간 충전할게요", "조용한 자리 있나요?", "콘센트 있는 자리요", "커피 한 잔 주세요"]
    },
    "펫샵": {
      counter: {
        /* 계산대 — 1·2단계는 x 67, 3단계는 72부터 시작한다 */
        clip: [[67,51],[100,48],[100,100],[67,100]],
        base: 100,
        /* 점장은 계산대 왼쪽 바닥 — 분양 우리 앞 통로에 선다 */
        manager: {x: 63, y: 74, h: 26}
      },
      door: {x: 10, y: 88},
      tables: [],
      /* 부점장은 우리 앞 빈 바닥 — 손님과 마주 서서 안내한다 */
      viceAt: {x: 50, y: 86},
      staff: {x0: 14, y0: 64, x1: 64, y1: 92},
      guest: {x0: 12, y0: 68, x1: 65, y1: 94},
      capacity: 20,
      greetLines: ["어서 오세요!", "아이랑 같이 오셨어요?", "미용 예약 도와드릴게요", "사료 찾으시는 거 있으세요?"],
      viceLines: ["미용실 준비해 주세요!", "사료 진열 채워 주세요!", "분양 상담 확인해요!", "청소 한 번 돌려 주세요!"],
      staffLines: ["강아지 산책 다녀올게요", "미용실 정리할게요", "사료 발주 넣을게요", "물그릇 갈아 줄게요"],
      guestLines: ["강아지 사료 추천해 주세요", "미용 되나요?", "예방접종 했어요", "고양이 모래 있나요?"]
    }
  };

  /* 건물주 사무실 — 중앙 큰 인터뷰 테이블.
     · tableClip: 배경 그림의 타원 테이블 실루엣. 이 레이어를 앉은 사람들 위(z 위)에
       겹쳐 하체를 가리면 테이블 너머에 앉은 것처럼 보인다.
     · bossSeat: 사장 자리(테이블 건너편 가운데).
       h3d/x3d/y3d — 3D 기본 세트는 전신 그림이라 테이블 건너편에 앉혀 두면 다리가
       테이블 위에 얹힌 것처럼 보인다. 그래서 3D일 때는 테이블 앞쪽에 서 있는 자리로 세운다
       (현민 님 확인용 합성본 hero3d-scale-180.png와 같은 구성·키 180px).
     · seats: 점장·부점장이 앉는 자리. side가 "far"면 테이블 실루엣에 가려진다.
     · door/exit: 왼쪽 벽 사무실 문 — 여기로 드나든다. */
  var OFFICE = {
    tableClip: [[34,63],[36,59],[42,57],[52,56.5],[62,57],[69,58.6],[72,63.2],[71,68],[66,71.5],[56,73],[45,72.5],[38,70.5],[35,67]],
    tableBase: 73,
    /* seatM / seatF — 3D 기본 세트 '앉은 상체' 컷을 놓는 자리(2026-12-07).
       테이블 건너편(창가 쪽) 정중앙 의자 — 배경 그림에서 등받이 중심 x=55.2%,
       등받이 꼭대기 y=50.3%. 2D 사장 자리(x=55, y=68)와 같은 가로축에 앉히고,
       머리 꼭대기가 44% 선(2D에서는 45.9%)에 오게 내려 허리 아래는 테이블 실루엣에 가린다. */
    bossSeat: {x: 55, y: 68, h: 30, h3d: 41.8, x3d: 55, y3d: 96.5,
      seatM: {x: 55.0, y: 67.0, h: 23.0},
      seatF: {x: 55.0, y: 68.0, h: 24.0}},
    seats: [
      {x: 38.5, y: 69, side: "far"},
      {x: 65.5, y: 69, side: "far"}
    ],
    door: {x: 17, y: 71},
    exit: {x: 9, y: 74},
    /* 비서 — 문으로 들어와 테이블 앞을 걷거나 서서 보고한다 */
    secretarySpot: {x: 30, y: 85},
    secretaryZone: {x0: 22, y0: 79, x1: 84, y1: 92}
  };
  /* 옥상 사무실 단계별 배경 (2027-01-01 현민 님) — 1 옥탑방 · 2 사무실 · 3 사장실.
     단계 이름·비용·효과는 management.js의 OFFICE_LEVELS, 저장은 business.officeLevel 하나다.
     배경 그림마다 중앙 원탁 테이블의 자리가 조금씩 달라서, 앉은 사람의 하체를 가리는
     테이블 실루엣(tableClip)도 그림마다 따로 둔다. 3단계 사장실은 예전부터 쓰던
     owner-office.webp 그대로라 OFFICE.tableClip·tableBase도 그대로다. */
  var OFFICE_TIER = {
    1: { art: "owner-office-t1",
      tableClip: [[37.5,63],[39.5,59.5],[44,57.3],[52,56.4],[60,57.2],[65.5,59.5],[68,63],[67.3,67.5],[63,70.6],[56,72.2],[47,72],[41,70.5],[38,67.5]],
      tableBase: 72 },
    2: { art: "owner-office-t2",
      tableClip: [[37.5,62.5],[40,58.5],[45,56.6],[52,56],[60,56.6],[65.5,58.6],[68.4,62.5],[67.6,67.2],[63,70.7],[55,72.5],[46,72.2],[40,70.3],[37.5,66.8]],
      tableBase: 73 },
    3: { art: OFFICE_ART, tableClip: OFFICE.tableClip, tableBase: OFFICE.tableBase }
  };
  /* 지금 저장본의 옥상 사무실 단계 정의 — management.js(officeLevelOf·officeStage)가 기준 */
  function officeStageNow(business) {
    var level = typeof officeLevelOf === "function" ? officeLevelOf(business) : 1;
    if (typeof officeStage === "function") return officeStage(level);
    return {level: level, name: "옥탑방", art: "owner-office-t1", cost: 0, interviewBonus: 0,
      tagline: "햇살 드는 아늑한 옥상 옥탑방 사무실", effect: "기본 제공 · 추가 효과 없음"};
  }
  function officeTierArtOf(business) {
    var level = officeStageNow(business).level;
    return OFFICE_TIER[level] || OFFICE_TIER[1];
  }

  /* 사장 명패 — 상점에서 산 'office_nameplate' 를 가진 계정만 사장실 책상 위에 놓는다(2026-12-27 현민 님).
     "상점에서 구매할 수 있는 걸로" · "사장실 주인공이 앉아 있잖아. 그 앉은 책상 옆에"
     "주인공 기준 정면 아래구나. 주인공 기준 앞에. 명패가 가 있지."
     좌표는 무대 대비 % — 2026-12-27 "명패를 작게 해서 주인공 기준 우측에 둬줘" 뒤
     "더 작게 해서 사장 앉은자리 바로 앞에 둬줘" · "각도도 정면보게"로 확정.
     앉은 사장 자리(x 55, y 68)와 같은 가로축(x 55) 바로 앞, 2026-12-27 "좀더 주인공 바로 앞으로"로
     트레이 앞(아래끝 66.8)에서 책상 안쪽 끝·사장 정장 아래끝 바로 앞(아래끝 y 59.0)으로 올렸다.
     y 55~57은 명패가 사장 얼굴·정장을 가리고, 58.5 이하는 정장 자락을 덜어 먹어서,
     3D 남·여 모두 정장 아래끝이 명패 위 끝에 딱 닿는 59.0으로 확정(물병 목부분은 살짝 가려진다).
     그림은 정면 대칭 뷰로 새로 뽑은 office-nameplate.webp(front-1227, 879×330).
     폭은 11% → 8% → 6%로 줄였다("사장" 글자가 390px 화면에서도 읽히는 크기).
     z 가 테이블 실루엣 레이어(tableBase 73 → 735)보다 높아야 테이블 앞판이 명패를 덜 가린다. */
  var OFFICE_NAMEPLATE = {sku: "office_nameplate", image: "assets/accessories/office-nameplate.webp?v=front-1227",
    x: 55, y: 59.0, w: 6, z: 742};
  /* 옥상 사무실 책상 위 주인공 커피 — 2027-01-01 현민 님.
     상점 커피·텀블러 6종 중 주인공이 지금 들고 있는 한 잔(주인공 옷장 SD 액세서리 drink 값 ·
     state.char.drink)을 옥탑방·사무실·사장실 3단계 모두 책상 상판 위, 주인공(x 55%) 중심
     오른쪽 곁에 작게 놓는다.
     2027-01-02 현민 님 "더 가까이 더 작게" — scale 0.42 → 0.29(선형 31% 축소, 넓이 48% 축소)로
     아담하게 줄이고, 컵 왼쪽 끝을 사장 명패 오른끝 57.89%에 0.4% 간격(58.3%)까지 바짝 붙였다.
     컵 아래끝도 61.5% → 60.6%로 살짝 올려 명패·주인공 오른팔 바로 곁(명패와 나란한 높이)에
     앉힌다. 높이는 SD 손에 쥔 비율(heightPct 14.5~16.5) × 0.29 → 책상 위 4.2~4.8%
     (무대 3:2 — 가로 % = 세로 % × 가로세로비 × 2/3).
     사장 명패(51.97~57.89%)·주인공(z 670)과 겹치지 않게 z 는 테이블 실루엣(725~735)·명패(742)보다 위. */
  var OFFICE_COFFEE = {
    left: 58.3,     /* 컵 그림 왼쪽 끝(무대 가로 %) — 사장 명패 오른끝 57.89% 바로 오른쪽, 주인공 팔 곁 */
    bottom: 60.6,   /* 컵 밑동이 닿는 책상 상판 위 자리(무대 세로 % · 아래끝) */
    scale: 0.29,    /* SD 손 높이(heightPct) × 0.29 → 책상 위 4.2~4.8% (더 작게) */
    z: 743
  };
  var OFFICE_LINES = [
    "오늘 매출 괜찮겠는데~",
    "새로 2층에 뭐 차릴까?",
    "앉아서 편하게 이야기해요",
    "창밖 뷰 좋네~",
    "다음 달엔 옥상도 손볼까",
    "점장들 고생 많지"
  ];
  /* 점장실 테이블에 앉은 점장·부점장이 하는 보고 */
  var REPORT_LINES = {
    manager: ["{n}층 매출 보고드립니다!", "{n}층 손님이 북적여요~", "{n}층 오늘 장사 잘 됩니다!", "사장님 결재 부탁드립니다!", "{n}층 발주 넣었습니다!"],
    vice: ["{n}층 재고 채웠습니다!", "{n}층 직원 교육 마쳤습니다!", "{n}층 청소 완료했습니다!", "사장님, {n}층 점검 마쳤습니다!"],
    secretary: ["비서입니다, 사장님!", "오늘 일정 정리해 뒀습니다.", "명함 정리해 두겠습니다.", "차 준비해 두겠습니다."]
  };
  /* 사무실에 계속 앉아 있는 비서의 잡담 — 장수·일반인 모두 같은 말투로 쓴다 */
  var SECRETARY_LINES = [
    "사장님, 오늘 일정 정리해 뒀습니다.",
    "전화 온 곳 메모해 뒀습니다.",
    "보고서 여기 올려 둘게요.",
    "차 준비해 두겠습니다.",
    "잠깐 쉬세요, 사장님.",
    "면접 온 분 대기실에 모셨어요.",
    "오늘 매출 보실까요?"
  ];

  var CITIZEN_ASPECT = [0.613, 0.567, 0.563, 0.547, 0.540, 0.607, 0.587, 0.600];
  function clamp(value, low, high) {
    return value < low ? low : (value > high ? high : value);
  }
  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }
  function rand(low, high) {
    return low + Math.random() * (high - low);
  }
  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* ---------- 인기 지수 ----------
     개업 기본 28 + 알바 1명당 6(최대 3명) + 점장(배치 12 + 평판·케미·기술)
     + 명물 등급 보너스 + 인플루언서 + 시간대 자연 변동(±7) + 천천히 흔들리는 값(±3) */
  function floorPopularity(business, store, drift) {
    if (!store || !store.shop) return 0;
    var person = null;
    for (var i = 0; i < CHARACTERS.length; i += 1) {
      if (CHARACTERS[i].name === store.manager) { person = CHARACTERS[i]; break; }
    }
    var stats = withFamousStats(person?.stats, famousEquippedItems(business, store.manager), store.manager);
    var staff = Math.max(0, Number(store.staffAssigned) || 0);
    var value = 28 + Math.min(3, staff) * 6;
    if (store.manager) {
      value += 12
        + (Number(stats.reputation) || 0) * 0.14
        + (Number(stats.chemistry) || 0) * 0.07
        + (Number(stats.skill) || 0) * 0.05;
      var managerItems = famousEquippedItems(business, store.manager);
      for (var mi = 0; mi < managerItems.length; mi += 1) {
        var item = managerItems[mi];
        value += item.grade === "전설" ? 10 : item.grade === "희귀" ? 7 : 4;
      }
    } else {
      value -= 8;
    }
    /* 부점장 — 매장을 하나 더 챙기는 사람이라 인기가 8 오른다(능력치 조금 반영). */
    var vice = viceManagerOf(store);
    if (vice) {
      var vicePerson = null;
      for (var v = 0; v < CHARACTERS.length; v += 1) {
        if (CHARACTERS[v].name === vice) { vicePerson = CHARACTERS[v]; break; }
      }
      var viceStats = withFamousStats(vicePerson?.stats, famousEquippedItems(business, vice), vice);
      value += 8 + (Number(viceStats.reputation) || 0) * 0.06 + (Number(viceStats.chemistry) || 0) * 0.04;
    }
    if (activeInfluencer(business)) value += 22 * (influencerMultiplier(business) - 1);
    /* 인테리어 세트 단계 — 2단계 +8 · 3단계 +16 만큼 손님이 늘어난다(건물 관리에서 올린다). */
    if (typeof interiorGuestBonus === "function") value += interiorGuestBonus(store);
    var now = new Date();
    var hour = now.getHours() + now.getMinutes() / 60;
    value += 7 * Math.sin(((hour - 8) / 24) * Math.PI * 2);
    value += drift;
    return clamp(Math.round(value), 0, 100);
  }

  var GRADE = [
    {max: 24, label: "한산함", tier: 1},
    {max: 49, label: "보통", tier: 2},
    {max: 74, label: "북적북적", tier: 3},
    {max: 100, label: "인기 핫플", tier: 4}
  ];
  function gradeOf(popularity) {
    for (var i = 0; i < GRADE.length; i += 1) if (popularity <= GRADE[i].max) return GRADE[i];
    return GRADE[GRADE.length - 1];
  }
  function guestsOf(popularity) {
    if (popularity <= 0) return 0;
    return clamp(Math.round(1 + (popularity / 100) * 5), 1, 6);
  }

  function createInterior(config) {
    var getBusiness = config.getBusiness;
    var onChange = config.onChange || function () {};
    var charSVG = config.charSVG || null;
    /* 사무실 테이블 의자에 앉힌 상체 — 앉은 그림 한 장(src)이나, 그 차림을 잘라 만든 레이어(html)를 돌려주는 함수 */
    var hero3dSeatSrc = config.hero3dSeatSrc || null;
    var hero3dSeatArt = config.hero3dSeatArt || null;
    var getPlayer = config.getPlayer || function () { return {char: {}, charName: "", buildingName: ""}; };
    var openPanel = config.openPanel || function () {};

    /* 2026-12-26 현민 님 — 2장 s2-1 '부점장 모집'에서 ① 점장 뽑기 코인 사용 완료 · ② 부점장 영입 전인가.
       이 상태에서 s2-1 [수락] 이 1층 매장(floor1)을 열면 상단 [자동 배치] 버튼을 깜빡여 시선을 끈다.
       부점장이 앉거나(s2-1 완료·② 완료) 다른 층·다른 매장을 열면 깜빡이지 않는다.
       (quest-story.js viceManagerName · managerCoinUsed 와 같은 판정) */
    function viceHirePending(business) {
      if (!business || !business.story || Number(business.story.chapter) !== 2) return false;
      var story = business.story;
      var cleared = Array.isArray(story.cleared) ? story.cleared : [];
      if (cleared.indexOf("s2-1") >= 0) return false;
      /* 2026-12-27 — 점장 뽑기 코인 사용 판정은 quest-story.js 의 managerCoinUsed 하나만 쓴다
         (s2-1 [수락] 뒤에 쓴 코인만 인정 · 예전 불리언 story.managerCoinUsed 직접 읽기 제거). */
      var qs = window.SGBQuestStory;
      if (!(qs && typeof qs.managerCoinUsed === "function" && qs.managerCoinUsed(business))) return false;
      var floors = Array.isArray(business.floors) ? business.floors : [];
      var employees = Array.isArray(business.employees) ? business.employees : [];
      for (var i = 0; i < floors.length; i += 1) {
        var floor = floors[i];
        if (!floor || typeof floor.viceManager !== "string" || !floor.viceManager) continue;
        if (floor.manager === floor.viceManager) continue;
        if (employees.length && employees.indexOf(floor.viceManager) < 0) continue;
        return false;
      }
      return true;
    }
    /* 2026-12-25 현민 님 — 2장 s2-6 '2층에 조조·직원 배치'에서 '직원들에게 회식비 지급하기'만 미완료인가.
       이 상태의 2층 매장에서만 [영업점 내방] 버튼이 깜빡이고, 사장 캐릭터 위 '회식비 지급' 안내가 나온다. */
    /* 퀘스트 조건이 개편되면 삭제된 조건의 안내도 자동으로 비활성화한다. */
    function floor2QuestConditions() {
      var api = window.SGBQuestStory;
      if (!api || !Array.isArray(api.CHAPTERS) || typeof api.condList !== "function") return [];
      var chapter = api.CHAPTERS.find(function (ch) { return ch.n === 2; });
      var quest = chapter && chapter.quests.find(function (q) { return q.id === "s2-6"; });
      return quest ? api.condList(quest) : [];
    }
    function diningTreatOnlyPending(business) {
      if (window.SGBQuestStory && typeof window.SGBQuestStory.diningQuestPending === "function"
        && window.SGBQuestStory.diningQuestPending(business, level)) return true;
      if (!floor2QuestConditions().some(function (cond) { return cond.kind === "beat" && cond.key === "diningTreat"; })) return false;
      if (!business || Number(level) !== 2) return false;
      var story = business.story;
      if (!story || Number(story.chapter) !== 2) return false;
      var target = null;
      if (window.SGBQuestStory && typeof window.SGBQuestStory.autoTarget === "function") {
        try { target = window.SGBQuestStory.autoTarget(business); } catch (e) { target = null; }
      }
      if (!target || target.id !== "s2-6" || !target.unlocked) return false;
      var beats = story.beats && typeof story.beats === "object" ? story.beats : {};
      if (beats.diningTreat === true) return false;
      var floor = Array.isArray(business.floors) ? business.floors[1] : null;
      if (!floor || !floor.shop || floor.building) return false;
      if (floor.manager !== "조조") return false;
      var staff = Math.max(0, Math.floor(Number(floor.staffAssigned) || 0));
      var named = Array.isArray(business.namedStaff) ? business.namedStaff : [];
      var namedOn2 = named.filter(function (person) { return person && Number(person.floor) === 2; }).length;
      return Math.max(staff, namedOn2) >= 1;
    }
    /* 2026-12-25 현민 님 — 2장 s2-6 '2층 점장 자리에 조조 앉히기'가 지금 차례(미완료)인가.
       점장 선택 목록에서 조조 줄을 깜빡여 찾기 쉽게 한다. */
    /* 2026-12-29 (qpulse-1229) — 진행 중인 메인 퀘스트 판정(수락·미완료·잠김 아님·[완료] 대기 아님).
       interior.js 의 모든 퀘스트 깜빡임은 이 하나만 읽는다. */
    function questPulse(id) {
      try {
        return Boolean(window.SGBQuestStory && typeof window.SGBQuestStory.pulseActive === "function"
          && window.SGBQuestStory.pulseActive(getBusiness(), id));
      } catch (e) { return false; }
    }
    function jojoManagerQuestActive(business) {
      if (!business || !business.story || Number(business.story.chapter) !== 2) return false;
      var cleared = Array.isArray(business.story.cleared) ? business.story.cleared : [];
      if (cleared.indexOf("s2-6") >= 0) return false;
      var target = null;
      if (window.SGBQuestStory && typeof window.SGBQuestStory.autoTarget === "function") {
        try { target = window.SGBQuestStory.autoTarget(business); } catch (e) { target = null; }
      }
      if (!Boolean(target && target.id === "s2-6" && target.unlocked)) return false;
      var started = false;
      if (window.SGBEnergy && typeof window.SGBEnergy.started === "function") {
        try { started = window.SGBEnergy.started(business, "s2-6"); } catch (e) { started = false; }
      }
      return started;
    }
    /* 점장 자리 선택 목록에서 깜빡일 이름 — 1장 s1-8 은 '노식', 2장 s2-6 은 '조조'. */
    function managerHintName(business, levelNo, store) {
      if (!store) return "";
      if (levelNo === 1 && store.manager !== "노식" && questPulse("s1-8")) return "노식";
      if (levelNo === 2 && store.manager !== "조조" && jojoManagerQuestActive(business)) return "조조";
      return "";
    }
    /* 2장 s2-6 — 2층에 일하는 직원 1명 이상 조건이 아직 안 찼는가. */
    function floor2StaffPending(business, store) {
      var crew = floor2QuestConditions().find(function (cond) { return cond.kind === "floor2Crew"; });
      if (!crew || crew.staff === 0 || !store || store.building) return false;
      var assigned = Math.max(0, Math.floor(Number(store.staffAssigned) || 0));
      var named = Array.isArray(business.namedStaff) ? business.namedStaff : [];
      var on2 = named.filter(function (person) { return person && Number(person.floor) === 2; }).length;
      return Math.max(assigned, on2) < (Math.max(1, Math.floor(Number(crew.staff) || 1)));
    }
    /* 2026-12-29 현민 님 — 1장 s1-10 '서하를 알바 자리에 앉히기'가 [수락]되어 진행 중(미완료)이고
       서하가 아직 어느 매장에도(1층 알바 자리에) 배치되지 않았는가.
       이 상태의 1층 매장에서만 [직원 배치] 버튼과 직원 선택 목록의 서하 줄이 깜빡인다.
       (2장 s2-6 조조 깜빡임 jojoManagerQuestActive 와 같은 방식 · 서하가 배치되면 바로 멈춘다.) */
    function seohaPartQuestActive(business) {
      if (!business || !business.story || Number(business.story.chapter) !== 1) return false;
      var cleared = Array.isArray(business.story.cleared) ? business.story.cleared : [];
      if (cleared.indexOf("s1-10") >= 0) return false;
      var target = null;
      if (window.SGBQuestStory && typeof window.SGBQuestStory.autoTarget === "function") {
        try { target = window.SGBQuestStory.autoTarget(business); } catch (e) { target = null; }
      }
      if (!target || target.id !== "s1-10" || !target.unlocked) return false;
      var started = false;
      if (window.SGBEnergy && typeof window.SGBEnergy.started === "function") {
        try { started = window.SGBEnergy.started(business, "s1-10"); } catch (e) { started = false; }
      }
      if (!started) return false;
      /* 서하가 매장(층 또는 부지)에 배치되면 알바 자리 조건 달성 — 깜빡임을 멈춘다.
         (quest-story.js postAssigned role "part" 와 같은 규칙) */
      var named = Array.isArray(business.namedStaff) ? business.namedStaff : [];
      for (var i = 0; i < named.length; i += 1) {
        var person = named[i];
        if (!person || person.name !== "서하") continue;
        var lotAssigned = person.lot !== undefined && person.lot !== null && person.lot !== ""
          && Number(person.lot) >= 0;
        if (Number(person.floor) > 0 || lotAssigned) return false;
      }
      return true;
    }
    /* 2026-12-25 현민 님 — 이름 있는 인물이 SSR 캐릭터(제골량·주유·여포·조조)인가. */
    function isSsrCharacter(name) {
      for (var i = 0; i < CHARACTERS.length; i += 1) {
        if (CHARACTERS[i].name === name) return CHARACTERS[i].rarity === "SSR";
      }
      return false;
    }

    /* 승급(직급 5단계: 알바~사장) 표시 — 매장·사무실에 서 있는 모습도 명단·상태창과 같은 등급 색·오라를 쓴다.
       (2026-12-15 현민 님: "승급될 때마다 캐릭터를 좀 바꿀 거거든.")
       등급 계산은 management.js의 markRankLook 한 곳이 하고, 여기서는 요소에 붙이기만 한다.
       등급 표시가 없어도 화면은 그대로 돌아가도록 감싼다. */
    function markRank(el, name) {
      if (!el || !name || typeof markRankLook !== "function") return;
      try { markRankLook(el, getBusiness(), name); } catch (e) { /* 등급 표시는 건너뛴다 */ }
    }

    /* ---------- 점장·직원·알바 상태창 (2026-12-13) ----------
       매장 안(·사무실에 보고하러 온 점장)의 SD를 누르면 그 사람의 레벨·상태창이 열린다.
       열 수 없는 사람(손님·이름 없는 알바·비서)은 지금처럼 머리 위 카드가 그대로 뜬다. */
    function markPerson(el, name) {
      if (!el || !name) return;
      el.setAttribute("data-sgb-person", name);
      el.classList.add("is-tappable");
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", name + " 상태창 열기");
      markRank(el, name);
    }

    function openPersonStatus(name) {
      if (!name) return false;
      if (typeof config.openStatus === "function") {
        try { if (config.openStatus(name)) return true; } catch (e) { /* 아래 기본 경로로 */ }
      }
      openPanel("staff-status");
      return true;
    }

    document.addEventListener("click", function (event) {
      if (!dialog.open) return;
      var target = event.target;
      if (!target || !target.closest) return;
      var el = target.closest("[data-sgb-person]");
      if (!el || !dialog.contains(el)) return;
      event.preventDefault();
      event.stopPropagation();
      openPersonStatus(el.getAttribute("data-sgb-person"));
    }, true);

    /* 키보드 — 초점을 둔 사람에서 Enter·Space로도 상태창을 연다. */
    document.addEventListener("keydown", function (event) {
      if (!dialog.open || (event.key !== "Enter" && event.key !== " ")) return;
      var target = event.target;
      if (!target || !target.closest) return;
      var el = target.closest("[data-sgb-person]");
      if (!el || !dialog.contains(el)) return;
      event.preventDefault();
      openPersonStatus(el.getAttribute("data-sgb-person"));
    });

    /* ---------- 껍데기 ---------- */
    var dialog = node("dialog", "int-dialog");
    dialog.setAttribute("aria-label", "매장 내부");
    var panel = node("div", "int-panel");
    var head = node("header", "int-head");
    var heading = node("div", "int-heading");
    var lvBadge = node("span", "int-lv", "1F");
    var titleBox = node("div", "");
    titleBox.style.minWidth = "0";
    var titleText = node("h2", "", "1층 · 편의점");
    var subText = node("small", "", "");
    titleBox.append(titleText, subText);
    heading.append(lvBadge, titleBox);
    var closeForm = document.createElement("form");
    closeForm.method = "dialog";
    var closeButton = node("button", "int-close int-exit", "닫기");
    closeButton.type = "submit";
    var autoButton = node("button", "int-close int-auto", "자동 배치");
    autoButton.type = "button";
    autoButton.style.marginRight = "10px";
    autoButton.style.whiteSpace = "nowrap";
    closeForm.style.display = "flex";
    closeForm.style.alignItems = "center";
    autoButton.addEventListener("click", function () {
      var business = getBusiness();
      var store = mode === "floor" ? business.floors[level - 1] : null;
      if (!store || !store.shop) return;
      var used = new Set();
      storeList(business).forEach(function (s) {
        used.add(s.manager); used.add(viceManagerOf(s));
      });
      /* 부지 상점 점장도 이미 자리가 있는 사람이다 (2026-12-14). */
      (Array.isArray(business.lots) ? business.lots : []).forEach(function (lot) {
        if (lot && typeof lot === "object" && lot.manager) used.add(lot.manager);
      });
      var secretary = readSecretary(business);
      if (secretary) used.add(secretary.name);
      namedStaffList(business).forEach(function (p) {
        if (p && (Number(p.floor) || (typeof p.lot === "number" && p.lot >= 0))) used.add(p.name);
      });
      /* 텃밭에서 일하는 점장·직원은 가게 자동 배치에서 뺀다(2027-01-01 현민 님). */
      if (typeof gardenWorkersOf === "function") {
        gardenWorkersOf(business).forEach(function (name) { if (name) used.add(name); });
      }
      var count = 0;
      ["manager", "vice"].forEach(function (role) {
        if (postOf(store, role)) return;
        var name = business.employees.find(function (n) { return n && !used.has(n); });
        if (!name) return;
        store[role === "vice" ? "viceManager" : "manager"] = name;
        used.add(name); count++;
      });
      var staffPool = typeof availableNamedStaff === "function" ? availableNamedStaff(business) : waitingNamedStaff(business);
      staffPool.forEach(function (p) {
        if (storeStaffOf(store) >= 3 || used.has(p.name)) return;
        if (moveNamedStaff(business, p, level)) { used.add(p.name); count++; }
      });
      status = {text: count ? "자동 배치 완료 · " + count + "명" : "빈자리 또는 배치 가능한 인원이 없습니다."};
      if (count) onChange();
      build();
    });
    closeForm.append(autoButton, closeButton);
    head.append(heading, closeForm);

    var body = node("div", "int-body has-elev");
    panel.append(head, body);
    dialog.append(panel);
    document.body.append(dialog);

    /* ---------- 엘리베이터 문 (2026-12-15) ----------
       층을 고르면 금속 두 짝이 가운데에서 마주 닫혀 화면을 덮고, 그 사이에
       interior.open(대상 층)으로 매장을 바꾼 뒤 다시 열린다.
       문은 .int-panel에 붙여 두어 build()가 본문을 다시 그려도 살아 있다. */
    var doorsEl = node("div", "int-doors");
    doorsEl.setAttribute("aria-hidden", "true");
    var doorsPlate = node("div", "int-doors-plate");
    var doorsFrom = node("span", "dp-from", "");
    var doorsArrow = node("i", "dp-arrow", "");
    var doorsTo = node("span", "dp-to", "");
    doorsPlate.append(doorsFrom, doorsArrow, doorsTo);
    var doorsLeft = node("div", "int-door l");
    var doorsRight = node("div", "int-door r");
    doorsEl.append(doorsPlate, doorsLeft, doorsRight);
    panel.append(doorsEl);

    /* 상태 */
    var mode = "floor";        // "floor" | "office"
    var level = 1;
    var actors = [];
    var frameId = 0;
    var lastTime = 0;
    var drift = 0;
    var driftSeed = Math.random() * 10;
    var status = null;         // {text, bad}
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var pendingFloor = 0;      // 점장·직원 패널을 다녀오면 다시 열 층
    var goingToPanel = false;  // 이 닫힘은 패널로 가는 길 — 다시 열지 않는다
    var stageEl = null;
    var figuresEl = null;
    var popEls = null;
    var cardsEl = null;
    var refreshTimer = 0;
    var seats = [];            // 이번 무대의 테이블 자리(손님 앉기)
    var greetActor = null;     // 입구에서 맞이하는 부점장
    var laneTick = 0;          // 편의점 통행로 배정 순서
    var officeSeats = [];      // 점장실 인터뷰 테이블 둘레 자리
    var currentProfile = null;
    var currentArt = "";
    /* 손님 수 목표 — 인기가 오르내릴 때마다 들렴거리지 않게 2.5초 유지된 값만 반영 */
    var guestGoal = 0;
    var guestGoalSince = 0;
    var guestGoalPending = 0;
    var visitorPool = [];
    var nextVisitorAt = 0;
    var nextAppointmentAt = 0;
    var floorOwner = null;
    /* 매장 방문 때 사장 곁을 따라다니는 비서 — business.secretary가 있을 때만 생긴다. */
    var floorSecretary = null;
    /* 비서 자리 — 사장의 왼쪽 곁 (현민 님 2026-12-04).
       "비서가 내캐릭터 오른쪽에서만 한박자 느리게 따라다니게" → 이어 "왼쪽"으로 정정하고,
       이유는 "걸어다니는데 계속 내캐릭을 가려서"였다. 그래서 ① 늘 사장의 왼쪽,
       ② 한박자(약 0.8초) 늦게, ③ 겹치지 않게 간격을 두고, ④ 사장보다 뒤 레이어에 그린다. */
    var SECRETARY_BEAT = 0.28;          /* 한박자 — 사장 걸음 속도를 따라붙는 시간상수(초). 멈춘 뒤 자리 잡기까지 실측 약 0.8초 */
    var SECRETARY_GAP_SWING = 0.12;     /* 빨리 걸을수록 왼쪽 간격을 이만큼 더 벌린다(초당 %p) */
    var SECRETARY_Y_LAG = 320;          /* 깊이(y)는 조금만 늦게 — 사장과 나란히 걷는 느낌 */
    var SECRETARY_SIDE_GAP = 7.6;       /* 사장의 왼쪽으로 이만큼(%p) 비켜 선다 */
    var SECRETARY_SIDE_MIN = 6.4;       /* 스치는 좁은 구간에서도 이만큼은 띄운다 */
    var SECRETARY_SIDE_MAX = 11.2;      /* 방향을 바꿔도 이보다 멀어지지 않게 한다 */
    var SECRETARY_SIDE_BEHIND = 1.2;    /* 살짝 뒤(위)에 서서 사장 그림에 겹치지 않는다 */
    var SECRETARY_Y_MAX = 3.0;          /* 사장과 앞뒤로 이만큼 이상 벌어지지 않는다 */
    var SECRETARY_Y_PLUS = 1.0;
    var SECRETARY_EDGE = 6;             /* 매장 왼쪽 벽·화면 밖으로 나가지 않게 */
    var floorManager = null;
    var lastVisitor = "";
    /* 방금 옥상 사무실을 올렸는가 — 새 배경이 살짝 떠오르는 연출용(한 번 쓰고 끈다) */
    var justUpgraded = false;
    /* 2027-01-01 (tax-sec-pulse-0101) — 5장 5화 '세금 정산서'의 「세금 내역서 확인하기」 조건 줄(또는 [수락])로
       사무실에 들어왔을 때 비서 캐릭터 주위 깜빡임 + 머리 위 '누르세요' 꼬리표.
       비서를 눌러 결재서(세금 내역서)를 열거나 조건이 채워지거나 사무실 창을 닫으면 끈다. */
    var secretaryNudgeOn = false;
    var secretaryNudgeActor = null;
    var nextSecretaryNudgeCheck = 0;
    var pickerEl = null;
    var secretaryMore = {owned: 5, normal: 6, general: 6};  // 비서 피커에서 처음 보여 줄 후보 수
    /* 층 이동 엘리베이터 (2026-12-15) */
    var elevatorEl = null;     // 지금 그려진 조작반(층 버튼·램프)
    var traveling = false;     // 문이 닫히고 열리는 동안 — 연달아 누른 요청은 무시한다
    var travelTop = 0;         // 문닫힘 → 교체 → 문열림 타이머
    var travelBottom = 0;
    var elevRoll = "";         // 다음에 그릴 조작반에서 층 표시등을 굴릴 방향(up/down)
    var elevLitKey = null;     // 방금 누른 층 — 새 조작반에서 잠깐 램프를 켠다

    dialog.addEventListener("close", function () {
      stopLoop();
      closePostPicker();
      endTravel();
      actors = [];
      /* 2027-01-01 (tax-sec-pulse-0101) — 사무실 창을 닫으면 비서 '누르세요' 깜빡임도 내린다. */
      secretaryNudgeOn = false;
      clearSecretaryNudge();
      if (stageEl) { stageEl = null; figuresEl = null; }
      /* 그냥 닫았으면 대기 상태를 지운다(패널로 가는 길이면 유지) */
      if (!goingToPanel) pendingFloor = 0;
      goingToPanel = false;
    });

    /* betaPanel(점장·직원 배치)이 닫히면 원래 보던 층을 다시 연다 */
    document.addEventListener("close", function (event) {
      var target = event.target;
      if (!target || target.id !== "betaPanel") return;
      if (!pendingFloor) return;
      var floorToOpen = pendingFloor;
      pendingFloor = 0;
      window.setTimeout(function () {
        if (!dialog.open) open(floorToOpen);
      }, 40);
    }, true);

    function stopLoop() {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
      lastTime = 0;
      if (refreshTimer) window.clearInterval(refreshTimer);
      refreshTimer = 0;
    }

    /* 건물주 플로팅 메뉴 밖을 누르면 메뉴만 닫는다(다른 조작은 그대로 지나간다) */
    document.addEventListener("pointerdown", function (event) {
      if (!dialog.open || !floorOwner || !floorOwner.menu || floorOwner.menu.hidden) return;
      if (floorOwner.menu.contains(event.target) || floorOwner.el.contains(event.target)) return;
      setOwnerMenu(floorOwner, false);
    }, true);

    function startLoop() {
      stopLoop();
      lastTime = 0;
      frameId = window.requestAnimationFrame(frame);
    }

    /* ---------- 열기 ---------- */
    function open(target, options) {
      var business = getBusiness();
      if (!business) return;
      normalizeStaffModel(business);
      if (target === "office") {
        mode = "office";
        level = 0;
        /* 2027-01-01 (tax-sec-pulse-0101) — 5장 5화 「세금 내역서 확인하기」 조건 줄로 들어오면(또는 [수락] 직후)
           비서 캐릭터에 '누르세요' 깜빡임을 켠다. 조건이 이미 채워졌으면 켜지 않는다. */
        clearSecretaryNudge();
        secretaryNudgeOn = Boolean(options && options.section === "taxPaid") && taxStatementPending(business);
        nextSecretaryNudgeCheck = 0;
      } else {
        mode = "floor";
        level = clamp(Number(target) || 1, 1, business.floors.length);
        secretaryNudgeOn = false;
        clearSecretaryNudge();
      }
      status = null;
      floorOwner = null;
      build();
      if (!dialog.open) dialog.showModal();
    }

    function reopen(target) {
      open(target);
    }

    function close() {
      if (dialog.open) dialog.close();
    }

    /* ---------- 머리 ---------- */
    function headFor(business, store) {
      var buildingName = config.getBuildingName ? config.getBuildingName() : "내 건물";
      if (mode === "office") {
        var player = getPlayer();
        var officeNow = officeStageNow(business);
        var bossName = (player.charName || "사장") + " " + officeNow.name;
        var secretary = readSecretary(business);
        lvBadge.textContent = "사장";
        titleText.textContent = buildingName + " · 옥상 · " + officeNow.name;
        subText.textContent = bossName + (secretary ? " · 비서 " + secretary.name : "")
          + " · " + officeNow.tagline;
        dialog.setAttribute("aria-label", buildingName + " 옥상 " + officeNow.name);
        return;
      }
      var shopName = store && store.shop ? store.shop : "미분양";
      lvBadge.textContent = level + "F";
      titleText.textContent = level + "층 · " + shopName;
      var stage = store && store.shop && typeof interiorStageOf === "function" ? interiorStageOf(store) : null;
      subText.textContent = store && store.shop
        ? (store.manager
          ? "영업 중 · 점장 " + store.manager + (viceManagerOf(store) ? " · 부점장 " + viceManagerOf(store) : "")
          : "영업 중 · 점장 미배치")
          + (stage && stage.level > 1 ? " · 인테리어 " + stage.level + "단계 " + stage.name : "")
        : buildingName + " · 아직 개업하지 않은 층";
      dialog.setAttribute("aria-label", level + "층 " + shopName + " 매장 내부");
    }

    /* =====================================================================
       층 이동 엘리베이터 (2026-12-15 현민 님)
       ---------------------------------------------------------------------
       "왼쪽에 매장 그림 나오는 데랑 그 상태창 사이에 엘리베이터 버튼이랑
        층수 버튼 만들어서, 층수 엘리베이터 누르면 그 매장에 바로 갈 수 있게"
       · 매장 안 어느 층에서든 오른쪽 상태창 앞에 금속 조작반이 서고,
         맨 위 옥상(사장실)부터 1층까지 위에서 아래로 층 버튼이 놓인다.
       · 버튼을 누르면 엘리베이터 문이 닫혔다 열리는 사이에 기존
         interior.open(층)으로 그 층 매장을 바로 연다(새 이동 로직 없음).
       ===================================================================== */
    var SHOP_BADGE = {
      "편의점": "편의", "카페": "카페", "광고회사": "광고", "배달 전문점": "배달",
      "뷰티 스토어": "뷰티", "약국": "약국", "베이커리": "베이커", "치킨·호프": "치킨",
      "PC방": "PC방", "헬스·필라테스": "헬스", "스터디카페": "스터디", "펫샵": "펫샵"
    };

    function currentKey() { return mode === "office" ? "office" : level; }

    function floorLabel(key) { return key === "office" ? "옥상" : key + "F"; }

    /* 건물에 실제로 있는 층 — 저장본의 business.floors 길이에서 읽는다.
       맨 위가 옥상(사장실), 그 아래로 높은 층 → 낮은 층. */
    function floorKeys(business) {
      var keys = ["office"];
      var max = (typeof ECONOMY !== "undefined" && ECONOMY.maxFloors) ? ECONOMY.maxFloors : 5;
      var n = business && business.floors ? Math.min(business.floors.length, max) : 0;
      for (var i = n; i >= 1; i -= 1) keys.push(i);
      return keys;
    }

    /* 버튼 아래 짧은 라벨 — 업종 이니셜, 비었으면 흐리게 「공실」, 공사 중이면「공사중」
       2027-01-01 — 옥상은 지금 옥상 사무실 단계 이름(옥탑방 · 사무실 · 사장실)을 적는다. */
    function floorBadge(business, key) {
      if (key === "office") return officeStageNow(business).name;
      var store = business.floors[key - 1];
      if (!store || !store.shop) return store && store.status === "building" ? "공사중" : "공실";
      return SHOP_BADGE[store.shop] || String(store.shop).slice(0, 3);
    }

    function floorStore(business, key) {
      return key === "office" ? null : business.floors[key - 1];
    }
    function floorBusy(business, key) {
      var store = floorStore(business, key);
      return !!(store && !store.shop && store.status === "building");
    }

    /* 조작반 한 벌 그리기 */
    function buildElevator(business) {
      var keys = floorKeys(business);
      var here = currentKey();
      var hereIndex = keys.indexOf(here);
      var wrap = node("nav", "int-elev");
      wrap.setAttribute("aria-label", "층 이동 엘리베이터");

      /* 상단 — 엘리베이터 문 모양 표시와 현재 층 표시등 */
      var cap = node("div", "int-elev-cap");
      var cab = node("div", "int-elev-cab");
      cab.setAttribute("aria-hidden", "true");
      cab.append(node("i", "", ""), node("i", "", ""));
      var lcd = node("div", "int-elev-lcd");
      lcd.setAttribute("aria-hidden", "true");
      var lcdFrom = floorLabel(here);
      var lcdNum = node("b", "", lcdFrom);
      var lcdArrow = node("i", "", "");
      lcd.append(lcdNum, lcdArrow);
      cap.append(cab, lcd);
      if (elevRoll === "up") lcd.classList.add("roll-up");
      else if (elevRoll === "down") lcd.classList.add("roll-down");
      elevRoll = "";
      wrap.append(cap);

      /* 층 버튼 — 옥상(사장실)부터 1층까지 */
      var list = node("div", "int-elev-list");
      list.setAttribute("role", "group");
      list.setAttribute("aria-label", "층 선택");
      keys.forEach(function (key) {
        var store = floorStore(business, key);
        var badge = floorBadge(business, key);
        var busy = floorBusy(business, key);
        var vacant = key !== "office" && !busy && !(store && store.shop);
        var btn = node("button", "int-elev-btn");
        btn.type = "button";
        btn.dataset.floorKey = String(key);
        if (key === here) { btn.classList.add("is-here"); btn.setAttribute("aria-current", "true"); }
        if (vacant) btn.classList.add("is-vacant");
        if (busy) btn.classList.add("is-building");
        if (elevLitKey !== null && String(elevLitKey) === String(key)) btn.classList.add("is-lit");
        var num = node("span", "eb-num", floorLabel(key));
        var lab = node("span", "eb-lab", badge);
        btn.append(num, lab);
        var shopName = key === "office" ? "건물주 사무실" : (store && store.shop ? store.shop : busy ? "증축 공사 중" : "미분양");
        btn.setAttribute("aria-label", floorLabel(key) + " " + shopName + " 열기");
        btn.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          pressLamp(btn);
          if (busy) {
            if (traveling) return;
            status = {text: key + "층은 증축 공사 중입니다 · 공사가 끝나면 들어갈 수 있어요.", bad: true};
            build();
            return;
          }
          elevatorTravel(key);
        });
        list.append(btn);
      });
      wrap.append(list);

      /* ▲ ▼ — 실제 엘리베이터처럼 층 버튼 아래에 위아래로. 스크롤 밖에 고정 */
      var pad = node("div", "int-elev-pad");
      var up = node("button", "int-elev-arrow up");
      up.type = "button";
      up.setAttribute("aria-label", "한 층 위로");
      up.disabled = hereIndex <= 0;
      var down = node("button", "int-elev-arrow down");
      down.type = "button";
      down.setAttribute("aria-label", "한 층 아래로");
      down.disabled = hereIndex < 0 || hereIndex >= keys.length - 1;
      up.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        pressLamp(up);
        if (up.disabled || traveling) return;
        elevatorTravel(keys[hereIndex - 1]);
      });
      down.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        pressLamp(down);
        if (down.disabled || traveling) return;
        elevatorTravel(keys[hereIndex + 1]);
      });
      pad.append(up, down);
      wrap.append(pad);

      /* 이동 중 표시 — 기둥을 타고 흐르는 램프 */
      var spark = node("i", "int-elev-spark");
      spark.setAttribute("aria-hidden", "true");
      wrap.append(spark);
      if (traveling) wrap.classList.add("is-moving");

      /* 지금 층 버튼이 목록 밖으로 밀렸으면 보이게 맞춘다 */
      window.requestAnimationFrame(function () {
        var on = list.querySelector(".is-here");
        if (!on) return;
        var top = on.offsetTop - list.offsetTop;
        if (top < list.scrollTop || top + on.offsetHeight > list.scrollTop + list.clientHeight) {
          list.scrollTop = Math.max(0, top - (list.clientHeight - on.offsetHeight) / 2);
        }
      });
      return wrap;
    }

    function appendElevator(business) {
      elevatorEl = buildElevator(business);
      body.append(elevatorEl);
    }

    /* 버튼 누름 — 0.1초 들어갔다 돌아오고 램프가 짧게 켜진다 */
    function pressLamp(btn) {
      if (!btn) return;
      btn.classList.add("is-pressed", "is-lit");
      window.setTimeout(function () { btn.classList.remove("is-pressed"); }, 120);
      window.setTimeout(function () { btn.classList.remove("is-lit"); }, 620);
    }

    /* 문이 열려 있으면 다시 닫고, 그 사이에 층을 바꿔 문을 연다 */
    function elevatorTravel(target) {
      if (traveling) return;
      var business = getBusiness();
      if (!business) return;
      if (String(target) === String(currentKey())) return;     // 지금 보고 있는 층
      var keys = floorKeys(business);
      if (keys.indexOf(target) < 0) return;
      var from = keys.indexOf(currentKey());
      var to = keys.indexOf(target);
      var dir = to <= from ? "up" : "down";
      if (reduceMotion.matches) { open(target); return; }

      traveling = true;
      elevRoll = dir;
      elevLitKey = target;
      window.clearTimeout(travelTop);
      window.clearTimeout(travelBottom);
      /* 조작반 쪽 점등 — 지금 패널이 문에 가려지기 전까지 보인다 */
      if (elevatorEl) {
        elevatorEl.classList.add("is-moving");
        var lit = elevatorEl.querySelector('[data-floor-key="' + target + '"]');
        if (lit) lit.classList.add("is-lit");
      }

      doorsFrom.textContent = floorLabel(currentKey());
      doorsTo.textContent = floorLabel(target);
      doorsPlate.classList.toggle("is-up", dir === "up");
      /* 문은 머리(층 이름·닫기)는 남기고 본문만 덮는다 */
      doorsEl.style.top = head.getBoundingClientRect().height + "px";
      doorsEl.classList.add("is-visible");
      doorsEl.classList.remove("is-shut");
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { doorsEl.classList.add("is-shut"); });
      });

      travelTop = window.setTimeout(function () {
        if (!dialog.open) { endTravel(); return; }
        open(target);                       // 문이 닫힌 사이에 그 층 매장으로 교체
        doorsEl.classList.add("is-arrived");
        body.classList.remove("arrive-up", "arrive-down");
        body.classList.add(dir === "up" ? "arrive-up" : "arrive-down");
        window.requestAnimationFrame(function () { doorsEl.classList.remove("is-shut"); });
        travelBottom = window.setTimeout(function () {
          endTravel();
        }, 450);
      }, 450);
    }

    function endTravel() {
      window.clearTimeout(travelTop);
      window.clearTimeout(travelBottom);
      traveling = false;
      elevLitKey = null;
      doorsEl.classList.remove("is-visible", "is-shut", "is-arrived");
      doorsEl.style.top = "";
      body.classList.remove("arrive-up", "arrive-down");
      if (elevatorEl) elevatorEl.classList.remove("is-moving");
    }

    /* ---------- 전체 그리기 ---------- */
    function build() {
      var business = getBusiness();
      var store = mode === "floor" ? business.floors[level - 1] : null;
      autoButton.hidden = !store || !store.shop;
      autoButton.style.display = autoButton.hidden ? "none" : "";
      /* 2026-12-26 현민 님 — 2장 s2-1 ① 완료·② 미완료: 1층 매장에서만 [자동 배치] 버튼이 깜빡인다.
         부점장을 앉히거나 다른 층·다른 매장으로 가거나 창을 다시 그리면 여기서 바로 꺼진다. */
      autoButton.classList.toggle("is-auto-pulse",
        mode === "floor" && level === 1 && !autoButton.hidden && viceHirePending(business));
      var ownerVisiting = floorOwner && !floorOwner.leaving;
      floorOwner = null;
      floorSecretary = null;
      greetActor = null;
      floorManager = null;
      actors = [];
      stageEl = null;
      figuresEl = null;
      popEls = null;
      cardsEl = null;
      body.replaceChildren();
      elevatorEl = null;
      headFor(business, store);
      if (status) {
        var statusEl = node("p", "int-status" + (status.bad ? " bad" : ""), status.text);
        statusEl.setAttribute("role", "status");
        body.append(statusEl);
      }

      if (mode === "office") {
        currentProfile = null;
        buildOffice(business);
        appendElevator(business);
        startLoop();
        return;
      }

      var open = !!(store && store.shop);
      var profile = open ? (SHOPS[store.shop] || SHOPS["편의점"]) : null;
      var popularity = open ? floorPopularity(business, store, drift) : 0;
      var artName = open ? (SHOP_ART[store.shop] || "convenience") : VACANT_ART;
      currentProfile = profile;
      currentArt = artName;
      guestGoal = guestTarget(profile, popularity, store);
      guestGoalPending = 0;
      nextAppointmentAt = performance.now() + rand(4500, 7500);
      seats = [];

      /* 인기 줄 */
      popEls = buildPopRow(popularity, open);
      body.append(popEls.row);

      /* 무대 — 인테리어 세트 단계(1 기본·2 모던·3 프리미엄).
         2·3단계에 새로 그린 배경이 있으면 그 그림을 깔고(painted), 없으면 기존
         그림 위에 덧그리는 장식 레이어를 얹는다(아래 applyTierLayers). */
      var tier = open && typeof interiorLevelOf === "function" ? interiorLevelOf(store) : 1;
      var tierArt = open ? tierArtOf(artName, tier) : null;
      var bgArt = tierArt || artName;
      var stage = node("div", "int-stage" + (open ? "" : " is-vacant"));
      stage.style.backgroundImage = "url('" + tierArtPath(bgArt) + "')";
      stage.dataset.tier = String(tier);
      stage.dataset.tierArt = tierArt ? "1" : "0";
      var figures = node("div", "int-figures");
      /* 장식 소품·빛망울은 모두 인물 뒤 — 둘 다 pointer-events:none */
      var tierAir = applyTierLayers(stage, tier, open, !!tierArt);
      stage.append(figures);
      if (tierAir) stage.append(tierAir);
      body.append(stage);
      stageEl = stage;
      figuresEl = figures;

      if (open) {
        applyInteriorStyle(store);
        decorateShop(artName, profile, !!tierArt);
        bindFloorStageTap(stage);
        buildFloorActors(business, store, profile, popularity, bgArt);
        layoutCrewTags();
        spawnFloorHater(business);
        spawnFloorStoryIntruder(business);
        spawnFloorInterviewGuest(business);
        if (ownerVisiting) showFloorOwner(true);
        if (tierArt) probeTierArt(stage, tierArt);
      } else {
        stage.append(buildVacantOverlay(business, store));
        /* 2026-12-26 — 6장 s6-3: 퀘스트가 진행 중이면 2층 점회가 비어 있어도 찾아온 장보가 서 있어 누를 수 있게 한다. */
        spawnFloorStoryIntruder(business);
      }

      /* 아래 카드 */
      cardsEl = node("div", "int-cards");
      body.append(cardsEl);
      renderCards(business, store, profile, popularity);
      if (open) renderHaterBar(business);
      renderStoryIntruderBar(business);
      appendElevator(business);

      startLoop();
    }

    /* ---------- 인기 줄 ---------- */
    function buildPopRow(popularity, open) {
      var row = node("div", "int-pop");
      var grade = gradeOf(popularity);
      var label = node("span", "", "인기 ");
      var num = node("b", "", String(popularity));
      label.append(num);
      var gradeEl = node("span", "int-pop-grade t" + grade.tier, grade.label);
      var meter = node("span", "int-meter");
      var fill = node("i");
      fill.style.width = popularity + "%";
      meter.append(fill);
      var guests = node("span", "int-guests");
      var guestNum = null;
      if (currentProfile?.reception) {
        guests.textContent = "광고 프로젝트 진행 중 · 손님 없음";
      } else {
        guestNum = node("b", "", String(guestGoal));
        guests.append(guestNum, document.createTextNode("명 구경 중"));
      }
      if (!open) {
        row.textContent = "아직 영업 전 — 이 층의 업종을 선택해 주세요";
        row.style.fontWeight = "700";
        return {row: row, num: null, grade: null, fill: null, guestNum: null, guests: null};
      }
      row.append(label, gradeEl, meter, guests);
      return {row: row, num: num, grade: gradeEl, fill: fill, guestNum: guestNum, guests: guests};
    }

    /* ---------- 인물 만들기 ---------- */
    function staffSprite(person, fallback) {
      var path = String(person?.sprite || "");
      if (!path) {
        if (person?.name === "서하") return "assets/sd/서하.webp";
        return fallback;
      }
      return /^(\.?\/)?assets\//.test(path) || /^https?:/.test(path) ? path : "assets/ambient/" + path;
    }

    function staffOptions(named, i, profile) {
      var name = named && named.name;
      var part = !name || window.SGBRankUp.grade(name) === 1;
      var lines = named && ((window.SGBPed && window.SGBPed.linesFor(named.sprite)) || named.lines);
      return {
        src: staffSprite(named, citizenSprite(level + i)), base: 27,
        part: part, tagLabel: (part ? "알바" : "직원") + (name ? " · " + name : ""),
        lines: lines && lines.length ? lines : profile.staffLines
      };
    }

    function citizenSprite(index) {
      return "assets/ambient/citizen-" + ((index % CITIZEN_COUNT) + 1) + ".webp";
    }
    /* 예전 시민 스프라이트 8종 — 알바·비서 등 이름 없는 배우가 쓴다 */
    var CITIZEN_COUNT = 8;
    function randomCitizenSprite() {
      return citizenSprite(Math.floor(Math.random() * CITIZEN_COUNT));
    }

    /* ---------- 손님 얼굴 풀 ----------
       이번에 만든 일반인 ped 스프라이트 16종(ambient.js의 window.SGBPed)을 쓴다.
       같은 손님이 연달아 나오지 않게 최근에 쓴 스프라이트를 비켜 간다. */
    var recentGuestSprites = [];
    function guestSpritePool() {
      if (window.SGBPed && window.SGBPed.sprites && window.SGBPed.sprites.length) {
        return window.SGBPed.sprites.map(function (s) { return "assets/ambient/" + s; });
      }
      var fallback = [];
      for (var i = 0; i < 8; i += 1) fallback.push(citizenSprite(i));
      return fallback;
    }
    function nextGuestSprite() {
      var pool = guestSpritePool();
      /* 지금 매장에 있는 손님과는 다른 얼굴을 우선 고른다 */
      var inStore = actors.filter(function (a) { return a.kind === "guest"; })
        .map(function (a) { return a.sprite; });
      var open = pool.filter(function (src) { return inStore.indexOf(src) < 0; });
      if (!open.length) open = pool.filter(function (src) { return recentGuestSprites.indexOf(src) < 0; });
      if (!open.length) open = pool;
      var src = open[Math.floor(Math.random() * open.length)];
      recentGuestSprites.push(src);
      while (recentGuestSprites.length > 7) recentGuestSprites.shift();
      return src;
    }
    /* 손님 대사 — 그 캐릭터 대사가 있으면 그것을, 없으면 업종 공용 대사 */
    function guestLines(sprite, profile) {
      var file = String(sprite || "").split("/").pop();
      if (window.SGBPed && window.SGBPed.linesFor) {
        var lines = window.SGBPed.linesFor(file);
        if (lines && lines.length) return lines;
      }
      return profile.guestLines;
    }

    /* 인테리어 단계별 방문 손님 정원: 1단계 10명, 2단계 15명, 3단계 25명. */
    function guestTarget(profile, popularity, store) {
      if (!profile || profile.reception || !(popularity > 0) || !store) return 0;
      return shopGuestCountFromPopularity(store, popularity);
    }

    function sdPath(name) {
      return "assets/sd/" + encodeURIComponent(name) + ".webp";
    }

    function makeFigure(kind, options) {
      var el = node("div", "ia " + kind + (options.sd ? " sd" : ""));
      var art = node("div", "ia-art");
      var img = document.createElement("img");
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      img.src = options.src;
      art.append(img);
      /* SD 액세서리(모자·안경·목걸이) — 그림 상자(.ia-art) 위에 겹쳐 그린다 (2026-12-19) */
      if (options.accessory && window.SGBAccessories) window.SGBAccessories.attach(art, options.accessory);
      el.append(art);

      var bubble = node("div", "ia-bubble");
      el.append(bubble);

      if (kind === "boss") {
        var tag = node("div", "ia-tag manager");
        tag.append(node("span", "dot"), document.createTextNode(options.label || "점장"));
        el.append(tag);

      } else if (kind === "secretary") {
        var secretaryTag = node("div", "ia-tag secretary");
        secretaryTag.append(node("span", "dot"), document.createTextNode(options.label || "비서"));
        el.append(secretaryTag);
      } else if (kind === "visitor") {
        var visitTag = node("div", "ia-tag " + (options.tagClass || "manager"));
        visitTag.append(node("span", "dot"), document.createTextNode(options.label || "보고"));
        el.append(visitTag);
      } else if (options.label && kind !== "manager" && kind !== "vice") {
        el.append(node("div", "ia-tag", options.label));
      }
      return {el: el, art: art, img: img, bubble: bubble};
    }

    function addActor(kind, zone, options) {
      var figure = makeFigure(kind, options);
      figuresEl.append(figure.el);
      /* 매장 안에서 그 사람을 누르면 레벨·상태창이 열린다 (2026-12-13)
         2026-12-27 현민 님 — 손님·점장·부점장은 누르면 상태창 대신 그 역할에 맞는 말풍선으로 응답한다.
         (직원·점장/부점장 카드 얼굴은 그대로 상태창을 연다.) */
      var roleTalkKind = kind === "guest" || kind === "manager" || kind === "vice";
      if (options && options.person && !roleTalkKind) markPerson(figure.el, options.person);
      var x = typeof options.x === "number" ? options.x : rand(zone.x0, zone.x1);
      var y = typeof options.y === "number" ? options.y : rand(zone.y0, zone.y1);
      var actor = {
        kind: kind,
        el: figure.el,
        bubble: figure.bubble,
        sprite: options.src,
        base: options.base || 26,
        fixed: !!options.fixed,
        x: x, y: y, tx: x, ty: y,
        state: "pause",
        until: performance.now() + rand(300, 1400),
        nextBubble: performance.now() + rand(900, 4200),
        bubbleUntil: 0,
        zone: zone,
        lines: options.lines || [],
        seed: Math.random() * 100
      };
      if (kind === "manager" || kind === "vice" || kind === "staff") {
        actor.crewTag = node("div", "crew-badge " + (options.part ? "part" : kind), options.tagLabel || options.label);
        figuresEl.append(actor.crewTag);
      }
      if (roleTalkKind) attachRoleTalk(actor, options);
      placeActor(actor, true);
      actor.el.classList.add("idle");
      actors.push(actor);
      return actor;
    }

    // 이름표는 가구와 손님보다 앞에 두되 인물 좌표를 그대로 따라간다.
    function layoutCrewTags() {
      var placed = [];
      for (var i = 0; i < actors.length; i++) {
        var actor = actors[i];
        if (!actor.crewTag) continue;
        var desk = actor.el.classList.contains("desk-worker");
        var height = figureHeight(actor) * (desk ? .82 : 1);
        var top = actor.y - height - 1;
        var x = clamp(actor.x, 11, 89);
        var y = top;
        // 두 사람이 교차할 때 뒤에 추가된 이름표만 한 줄씩 올린다.
        while (y > 14 && placed.some(function (pos) {
          return Math.abs(pos.x - x) < 21 && Math.abs(pos.y - y) < 7.2;
        })) y -= 7.5;
        placed.push({x: x, y: y});
        var tag = actor.crewTag;
        var left = x.toFixed(2) + "%", bottom = (100 - y).toFixed(2) + "%";
        if (tag.style.left !== left) tag.style.left = left;
        if (tag.style.bottom !== bottom) tag.style.bottom = bottom;
        actor.tagY = y;
      }
      layoutFloorBubbles(placed);
    }

    // 무대 기준 좌표(%). 말풍선 꼬리와 그림자가 이름표에 닿지 않게 여유를 둔다.
    function bubblePosition(x, head, w, h, blocks) {
      var side = x < 50 ? 1 : -1;
      var dx = Math.min(7, w * .26);
      var target = x + side * dx;
      var bottom = Math.max(h + 2, head - 3);
      var xs = [target, x - side * dx], ys = [bottom];
      blocks.forEach(function (r) {
        xs.push(r.left - w / 2 - 1, r.right + w / 2 + 1);
        ys.push(r.top - 3);
      });
      var best, score = Infinity;
      for (var j = 0; j < ys.length; j++) {
        if (ys[j] < h + 2 || ys[j] > bottom) continue;
        for (var i = 0; i < xs.length; i++) {
          var cx = clamp(xs[i], 2 + w / 2, 98 - w / 2);
          var b = ys[j], cost = Math.abs(cx - target) + (bottom - b) * 1.3;
          if (cost >= score) continue;
          for (var k = 0; k < blocks.length; k++) {
            var r = blocks[k];
            if (cx + w / 2 > r.left - .8 && cx - w / 2 < r.right + .8 &&
                b > r.top - 2.9 && b - h < r.bottom + 3) cost += r.badge ? 10000 : 1000;
          }
          if (cost < score) {
            score = cost;
            best = {left: cx - w / 2, right: cx + w / 2, top: b - h, bottom: b, cx: cx};
          }
          if (score === 0) return best;
        }
      }
      return best;
    }

    function layoutFloorBubbles(tags) {
      var blocks = tags.map(function (t) {
        return {left:t.x - 10.5, right:t.x + 10.5, top:t.y - 8, bottom:t.y, badge:true};
      });
      for (var i = 0; i < actors.length; i++) {
        var actor = actors[i], el = actor.bubble;
        if (!el.classList.contains("show")) continue;
        if (el.parentNode !== figuresEl) figuresEl.append(el);
        var size = actor.speechSize;
        if (!size || size.text !== el.textContent || size.viewport !== window.innerWidth ||
            size.height !== window.innerHeight) {
          var sw = figuresEl.clientWidth, sh = figuresEl.clientHeight;
          if (!sw || !sh) continue;
          size = actor.speechSize = {text: el.textContent, viewport: window.innerWidth, height: window.innerHeight,
            w: 100 * el.offsetWidth / sw, h: 100 * el.offsetHeight / sh};
        }
        var head = actor.crewTag ? actor.tagY - 8 : actor.y - figureHeight(actor);
        if (actor.kind === "hater" || actor.kind === "intruder") head -= 12;
        var box = bubblePosition(actor.x, head, size.w, size.h, blocks);
        blocks.push(box);
        el.style.left = box.cx.toFixed(2) + "%";
        el.style.bottom = (100 - box.bottom).toFixed(2) + "%";
        el.style.setProperty("--speech-tail", clamp(50 + (actor.x - box.cx) * 100 / size.w, 18, 82).toFixed(1) + "%");
      }
    }

    function figureHeight(actor) {
      if (actor.fixed) return actor.base * (actor.sitScale || 1);
      var depth = clamp((actor.y - 70) / 26, 0, 1);
      return actor.base * (0.92 + depth * 0.16) * (actor.sitScale || 1);
    }

    function placeActor(actor, immediate) {
      actor.el.style.left = actor.x.toFixed(2) + "%";
      actor.el.style.bottom = (100 - actor.y).toFixed(2) + "%";
      actor.el.style.height = figureHeight(actor).toFixed(2) + "%";
      var z = Math.round(actor.y * 10) + (actor.lift || 0);
      /* 사장을 가리지 않는다 — 매장 방문 비서는 y좌표와 상관없이 늘 사장보다 한 겹 뒤에 그린다. */
      if (actor.kind === "floorSecretary" && floorOwner && floorOwner !== actor) {
        z = Math.min(z, Math.round(floorOwner.y * 10) + (floorOwner.lift || 0) - 1);
      }
      actor.el.style.zIndex = String(z);
      /* 사장이 비서보다 뒤(위)로 걸어가도 비서가 사장을 가리지 않게 —
         비서가 멈춰 있어도 사장 레이어보다는 늘 아래로 다시 맞춘다. */
      if (actor.kind === "floorOwner" && floorSecretary && floorSecretary.el) {
        var secZ = Number(floorSecretary.el.style.zIndex);
        if (!(secZ < z)) floorSecretary.el.style.zIndex = String(z - 1);
      }
      if (immediate) {
        void actor.el.offsetWidth;
      }
    }

    /* ---------- 카운터 앞판 ----------
       배경 그림에서 카운터 실루엣만 clip-path로 오려 낸 레이어. 무대와 같은 그림을
       100%로 깔고 그 위에 점장·부점장을 그리므로, 잘린 자리가 배경과 이어진다. */
    function buildClipLayer(points, artName, zIndex) {
      var layer = node("div", "int-counter");
      layer.style.backgroundImage = "url('assets/interiors/" + artName + ".webp')";
      layer.style.clipPath = "polygon(" + points.map(function (point) {
        return point[0] + "% " + point[1] + "%";
      }).join(", ") + ")";
      layer.style.zIndex = String(zIndex);
      return layer;
    }

    function buildCounterFront(counter, artName) {
      return buildClipLayer(counter.clip, artName, Math.round(counter.base * 10) + 5);
    }

    /* ---------- 고급 테이블 소품 ----------
       그림 한 장(테이블 + 양옆 의자)을 통째로 놓고, 손님은 의자 자리에 앉힌다. */
    function buildTables(profile) {
      (profile.tables || []).forEach(function (spot) {
        var table = node("div", "int-table");
        table.style.left = spot.x + "%";
        table.style.bottom = (100 - spot.y) + "%";
        table.style.width = "24%";
        table.style.aspectRatio = spot.art === "marble" ? "1.751" : "1.852";
        table.style.backgroundImage = "url('" + (TABLE_ART[spot.art] || TABLE_ART.wood) + "')";
        table.style.zIndex = String(Math.round(spot.y * 10) + 2);
        figuresEl.append(table);
      });
    }

    /* ---------- 편의점 마트 진열대(곤돌라 렉) ----------
       통행로 가운데에 길게 놓아 손님이 앞·뒤로 지나다니며 구경한다. */
    function buildRacks(profile) {
      (profile.racks || []).forEach(function (rack) {
        var el = node("div", "int-rack");
        el.style.left = rack.x + "%";
        el.style.bottom = (100 - rack.y) + "%";
        el.style.width = rack.w + "%";
        el.style.zIndex = String(Math.round(rack.y * 10));
        figuresEl.append(el);
      });
    }

    function buildFloorActors(business, store, profile, popularity, artName) {
      var staffCount = Math.min(profile.desks ? officeStaffLimit(store) : 3, Math.max(0, Number(store.staffAssigned) || 0));
      var guestCount = guestTarget(profile, popularity, store);
      var namedStaff = staffOnFloor(business, level);
      if (profile.desks) {
        var vice = viceManagerOf(store);
        if (store.manager) floorManager = seatOfficeLead("manager", store.manager, profile.desks.manager, profile.viceLines, "점장");
        if (vice) greetActor = seatOfficeLead("vice", vice, profile.desks.vice, profile.greetLines, "부점장");
        for (var i = 0; i < staffCount; i += 1) addFloorStaff(profile, namedStaff[i], i);
        return;
      }

      /* 카운터 앞판 — 점장의 하체를 가린다. */
      if (profile.counter) figuresEl.append(buildCounterFront(profile.counter, artName));

      /* 진열대·테이블 — 사람보다 먼저 깔아 z-index로 앞뒤가 갈리게 한다 */
      buildRacks(profile);
      buildTables(profile);
      seats = [];
      (profile.tables || []).forEach(function (spot) {
        seats.push({
          x: clamp(spot.x, 6, 94),
          y: spot.y - 4,
          z: Math.round(spot.y * 10),
          taken: false
        });
      });

      if (store.manager) {
        floorManager = addCounterActor("manager", store.manager, profile.counter.manager, profile.viceLines, "점장");
      } else {
        figuresEl.append(buildManagerSlot(business, profile, "manager"));
      }

      var vice = viceManagerOf(store);
      if (vice) addGreetActor(vice, profile);
      else if (store.manager) figuresEl.append(buildManagerSlot(business, profile, "vice"));

      /* 직원과 알바의 머리 위 이름표. 카드로 채용한 이름 있는 알바가 먼저 선다. */
      for (var i = 0; i < staffCount; i += 1) addFloorStaff(profile, namedStaff[i], i);

      /* 손님 — 인기 단계에 따라 3~20명, 빈 테이블 자리로 걸어가 앉거나 서서 둘러본다 */
      for (var j = 0; j < guestCount; j += 1) {
        spawnGuest(profile, nextGuestSprite());
      }
      updateBubbleBudget();
    }

    /* ---------- 악플러 매장 출현 ----------
       현민 님 2026-12-04: "악플러는 이벤트 발생과 동시에 1,2,3,4,5층 내에
       한 층에 출현하게 해주고 내쫓지 않으면 한동안 머무르면서 매출에 악영향"
       · business.hater = {name, floor, at, until, tone, confronting}
       · 내쫓기(매장에서 내쫓기 버튼 또는 사무실 인터뷰 마치기) 전까지 그 층에 남아
         매장을 돌아다니며 말풍선을 띄운다. 매출 삭감은 management.js의 storeSalesAmount. */
    function haterOnFloor(business) {
      var hater = business && business.hater;
      if (!hater || hater.confronting) return null;
      if (Number(hater.floor) !== level) return null;
      if (!(Number(hater.until) > Date.now())) return null;
      return hater;
    }

    var HATER_LINES = [
      "여기 별점 1점이네",
      "이 가게 소문 안 좋던데",
      "제보 받았습니다",
      "영상 각 나오는데?",
      "사장님 나와 보세요"
    ];

    function spawnFloorHater(business) {
      var hater = haterOnFloor(business);
      if (!hater) return null;
      var person = haterPersonOf(hater.name);
      if (!person) return null;
      return addActor("hater", {x0: 50, y0: 82, x1: 82, y1: 92}, {
        src: person.sdImage,
        base: 26,
        label: "악플러 · " + hater.name,
        lines: HATER_LINES
      });
    }

    /* ---------- 인터뷰 신청자(기자·인플루언서) 매장 체류 ----------
       현민 님 2026-12-04: "인터뷰 신청한 사람들은 각 매장에 잠시 머물렀다가
       인터뷰 끝나면 없어지게" — 악플러와 달리 매출에는 영향이 없다.
       · business.pressGuest = {name, kind:"press"|"influencer", floor, at, until}
       · 사무실에서 인터뷰를 마치면 interior.js가 이 값을 지우고 바로 사라진다. */
    function interviewGuestOnFloor(business) {
      var guest = business && business.pressGuest;
      if (!guest) return null;
      if (Number(guest.floor) !== level) return null;
      if (!(Number(guest.until) > Date.now())) return null;
      return guest;
    }

    var INTERVIEW_GUEST_LINES = {
      press: ["인터뷰 어디서 하나요?", "사장님 이야기 좀 들려주세요", "사진 한 장만 찍고 갈게요"],
      influencer: ["이 매장 SNS에 올려도 될까요?", "분위기 너무 좋네요", "촬영 잠깐만 해도 될까요?"]
    };

    /* 이름 하나로 일반인·인플루언서·연예인을 모두 찾는다(섭외 전화 상대). */
    function personByName(name) {
      if (!name) return null;
      var lists = [];
      try { if (typeof NORMAL_CHARACTERS !== "undefined") lists.push(NORMAL_CHARACTERS); } catch (e) {}
      try { if (typeof PROMO_GIRLS !== "undefined") lists.push(PROMO_GIRLS); } catch (e) {}
      try { if (typeof BLOGGER_CHARACTERS !== "undefined") lists.push(BLOGGER_CHARACTERS); } catch (e) {}
      for (var i = 0; i < lists.length; i += 1) {
        for (var j = 0; j < lists[i].length; j += 1) {
          if (lists[i][j] && lists[i][j].name === name) return lists[i][j];
        }
      }
      return null;
    }

    function spawnFloorInterviewGuest(business) {
      var guest = interviewGuestOnFloor(business);
      if (!guest) return null;
      var person = personByName(guest.name);
      if (!person || !person.sdImage) return null;
      return addActor("interview-guest", {x0: 44, y0: 80, x1: 62, y1: 90}, {
        src: person.sdImage,
        base: 25,
        label: (guest.kind === "influencer" ? "인플루언서 · " : "기자 · ") + guest.name,
        lines: INTERVIEW_GUEST_LINES[guest.kind] || INTERVIEW_GUEST_LINES.press
      });
    }

    /* 매장 화면 아래 카드 영역 맨 위에 붙는 경고줄 — 남은 시간과 내쫓기 버튼 */    function renderHaterBar(business) {
      var hater = haterOnFloor(business);
      if (!hater || !cardsEl) return;
      var penalty = typeof HATER_PENALTY === "number" ? HATER_PENALTY : 0.35;
      var left = Math.max(1, Math.ceil((hater.until - Date.now()) / 60000));
      var bar = node("div", "int-hater");
      var text = node("div", "int-hater-text");
      text.append(node("b", "", "악플러 " + hater.name + " 출현"));
      text.append(node("small", "", hater.floor + "층에 머무는 중 · 이 층 매출 -"
        + Math.round(penalty * 100) + "% · 남은 " + left + "분"));
      bar.append(text);
      var kick = node("button", "int-btn int-btn-hater", "내쫓기");
      kick.type = "button";
      kick.addEventListener("click", function () {
        business.hater = null;
        (business.callLog || []).forEach(function (entry) {
          if (entry.kind === "hater" && entry.name === hater.name && entry.state !== "done") entry.state = "done";
        });
        config.onChange();
        open(level);
      });
      bar.append(kick);
      cardsEl.prepend(bar);
    }

    /* ---------- 6장 '반갑지 않은 손님' — 2층 매장의 악플러 장보 (2026-12-26) ----------
       s6-3 '2층 매장의 악플러'가 진행 중(수락~퇴치)일 때만 2층 매장에 서서 말풍선을 띄운다.
       장보를 누르면(또는 아래 경고줄의 [퇴치]) 짧은 대면 대사 → [퇴치] → 사라진다.
       매출 삭감(-25%)은 management.js storeSalesAmount 의 storyIntruderMultiplier 가 맡는다. */
    function storyIntruderOnFloor(business) {
      var api = window.SGBStoryIntruders;
      if (!api || typeof api.atFloor !== "function") return null;
      var list = [];
      try { list = api.atFloor(business, level) || []; } catch (error) { list = []; }
      return list.length ? list[0] : null;
    }

    function banFloorStoryIntruder(intr) {
      var api = window.SGBStoryIntruders;
      if (!api || typeof api.openBanish !== "function" || !intr) return;
      api.openBanish(getBusiness(), intr.key, function () {
        /* 퇴치 완료 — 장보가 사라진 매장을 다시 그리고, 메인·HUD 도 맞춘다. */
        if (dialog.open) open(level);
        if (typeof window.SGBSyncStoryHud === "function") { try { window.SGBSyncStoryHud(); } catch (error) { /* 무시 */ } }
      });
    }

    function spawnFloorStoryIntruder(business) {
      var intr = storyIntruderOnFloor(business);
      if (!intr) return null;
      /* 매장 오른쪽 진열대 앞 — 직원·서하 이름표와 겹치지 않는 자리. */
      var actor = addActor("intruder", {x0: 86, y0: 87, x1: 86, y1: 87}, {
        src: intr.sprite,
        x: 86, y: 87,
        base: 31,
        label: intr.tag,
        lines: intr.bubble
      });
      actor.el.classList.add("is-story-intruder");
      actor.el.setAttribute("data-story-intruder", intr.key);
      actor.el.setAttribute("role", "button");
      actor.el.setAttribute("tabindex", "0");
      actor.el.setAttribute("aria-label", intr.who + " 내쫓기");
      var kick = function (event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        banFloorStoryIntruder(intr);
      };
      actor.el.addEventListener("click", kick);
      actor.el.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") kick(event);
      });
      return actor;
    }

    function renderStoryIntruderBar(business) {
      var intr = storyIntruderOnFloor(business);
      if (!intr || !cardsEl) return;
      var bar = node("div", "int-hater int-intruder");
      bar.setAttribute("data-story-intruder-bar", intr.key);
      var text = node("div", "int-hater-text");
      text.append(node("b", "", intr.title + " 출현"));
      text.append(node("small", "", level + "층에 머무는 중 · 이 층 매출 -"
        + Math.round((intr.penalty || 0) * 100) + "% · 눌러서 내쫓기"));
      bar.append(text);
      var kick = node("button", "int-btn int-btn-hater int-btn-intruder", "퇴치");
      kick.type = "button";
      kick.setAttribute("aria-label", intr.who + " 퇴치");
      /* 2026-12-29 (qpulse-1229) — 6장 s6-3 '2층 매장의 악플러' 진행 중: [퇴치] 버튼 펄스. */
      if (questPulse("s6-3")) kick.classList.add("is-qpulse");
      kick.addEventListener("click", function () { banFloorStoryIntruder(intr); });
      bar.append(kick);
      cardsEl.prepend(bar);
    }

    function putDecor(type, x, y, depth) {
      var piece = node("div", "int-decor int-decor-" + type);
      piece.style.left = x + "%";
      piece.style.bottom = (100 - y) + "%";
      piece.style.zIndex = String(Math.round(y * 10) + (depth || 0));
      figuresEl.append(piece);
      return piece;
    }

    function decorateShop(artName, profile, painted) {
      figuresEl.append(node("div", "int-interior-light"));
      /* 1단계 그림의 빈자리에 맞춰 둔 소품(진열장·화분·펜던트)은 새로 그린 단계 그림
         에는 자리가 없다(벽·냉장고·조명이 이미 그려져 있다). 그림을 새로 쓴 단계에서는
         얹지 않아 가구가 벽 위에 겹치는 일을 막는다. */
      if (!painted) {
        (SHOP_DECOR[artName] || []).forEach(function (item) {
          putDecor(item[0], item[1], item[2]);
        });
      }
      if (!profile.desks) return;

      var desks = [profile.desks.manager, profile.desks.vice].concat(profile.desks.staff);
      desks.forEach(function (spot) {
        putDecor("chair", spot.x, spot.y, -3);
        var desk = putDecor("desk", spot.x, spot.y, 6);
        desk.append(node("span", "int-desk-screen"), node("span", "int-desk-files"));
      });
      putDecor("chair", profile.reception.x, profile.reception.y, -3);
    }

    /* ---------- 인테리어 단계 장식 ----------
       건물 관리의 인테리어 세트(1 기본 · 2 모던 · 3 프리미엄)가 매장 무대에도 그대로
       보이게 단계마다 장식 레이어를 얹는다.
       1단계는 지금 화면 그대로, 2단계는 모던 펜던트 조명 · 골드/우드 프레임 · 좌우 화분,
       3단계는 크리스탈 샹들리에 · 꽃장식 가랜드 · PREMIUM 명패 · 대리석 광택 · 골드 스파클.
       레이어는 모두 pointer-events:none 이라 손님·직원·점장·카운터 클릭을 가리지 않는다.
       · .int-tier-decor — 인물 뒤 소품 (figures 앞에 깔린다)
       · .int-tier-air   — 소품 위·인물 뒤 빛망울 (z-index 2, figures 다음에 붙인다) */
    var TIER_PENDANTS = {2: [21, 50, 79], 3: [17, 83]};

    function applyTierLayers(stage, tier, open, painted) {
      if (!open || !(tier > 1)) return null;
      /* 배경 그림을 새로 그린 단계에서는 몰딩·샹들리에·꽃가랜드·화분·명패가 그림 안에
         이미 들어 있으므로 덧그리는 소품 레이어를 얹지 않는다(같은 것이 두 번 보이지 않게).
         그림에 없는 움직임인 골드 스파클만 3단계에서 그대로 남긴다. */
      if (!painted) stage.append(buildTierDecor(tier));
      return tier >= 3 ? buildTierAir() : null;
    }

    /* 단계 그림이 실제로 있는지 한 번 찔러 보고, 없으면(404) 기존 그림으로 되돌린다.
       목록(TIER_ART)에 적어 둔 것과 파일이 어긋나도 화면이 깨지지 않게 하는 안전망이다.
       실패는 기억해 두고, 작은 그림으로 고치지 않고 처음부터(기존 그림 + 덧그리는
       장식 + 소품) 다시 그린다. 세트가 어긋나지 않는다. */
    function probeTierArt(stage, tierArt) {
      var probe = new Image();
      probe.onerror = function () {
        TIER_ART_FAILED[tierArt] = true;
        if (stage.isConnected && dialog.open && stageEl === stage) build();
      };
      probe.src = tierArtPath(tierArt);
    }

    function buildTierDecor(tier) {
      var layer = node("div", "int-tier-decor t" + tier);
      layer.setAttribute("aria-hidden", "true");

      /* 천장 골드 몰딩 + 무대 테두리 골드 프레임 */
      layer.append(node("div", "tier-molding"));
      layer.append(node("div", "tier-frame"));

      if (tier >= 3) layer.append(buildTierChandelier());

      (TIER_PENDANTS[tier] || []).forEach(function (x, i) {
        var pendant = node("div", "tier-pendant" + (tier >= 3 ? " mood" : ""));
        pendant.style.left = x + "%";
        pendant.append(node("i", "pd-glow"), node("i", "pd-shade"));
        layer.append(pendant);
      });

      if (tier >= 3) layer.append(buildTierGarland());

      layer.append(node("div", "tier-plant left" + (tier >= 3 ? "" : " small")));
      layer.append(node("div", "tier-plant right" + (tier >= 3 ? "" : " small")));

      if (tier >= 3) {
        layer.append(node("div", "tier-floor"));
        layer.append(node("div", "tier-badge", "★ PREMIUM ★"));
      } else {
        layer.append(node("div", "tier-light-wash"));
      }
      return layer;
    }

    /* 크리스탈·골드 샹들리에 — 천장 중앙에서 3단 고리와 크리스탈 방울이 내려온다 */
    function buildTierChandelier() {
      var chandelier = node("div", "tier-chandelier");
      chandelier.append(node("i", "ch-halo"), node("i", "ch-chain"), node("i", "ch-crown"));
      var body = node("div", "ch-body");
      [30, 40, 50, 60, 70].forEach(function (x) {
        var candle = node("i", "ch-candle");
        candle.style.left = x + "%";
        body.append(candle);
      });
      body.append(node("i", "ch-stem"),
        node("i", "ch-rod r1"), node("i", "ch-rod r2"),
        node("i", "ch-tier ch-1"), node("i", "ch-tier ch-2"), node("i", "ch-tier ch-3"));
      var drops = node("div", "ch-drops");
      for (var d = 0; d < 9; d += 1) {
        var drop = node("i", "ch-drop");
        drop.style.left = (5 + d * 11.25) + "%";
        var reach = 1 - Math.abs(d - 4) / 4;          // 가운데가 가장 길게
        drop.style.setProperty("--drop", (2 + reach * 2.6).toFixed(2) + "cqh");
        drops.append(drop);
      }
      body.append(drops);
      chandelier.append(body);
      return chandelier;
    }

    /* 웰컴 꽃장식 가랜드 — 천장 좌우로 살짝 처지는 꽃·잎 다발.
       가운데는 샹들리에 자리라 비워 둔다(좌우 두 줄). */
    function buildTierGarland() {
      var garland = node("div", "tier-garland");
      [[3.5, 37], [63, 96.5]].forEach(function (span, side) {
        for (var g = 0; g < 6; g += 1) {
          var t = g / 5;
          var cluster = node("i", "garland-cluster c" + ((g + side) % 4));
          cluster.style.left = (span[0] + t * (span[1] - span[0])).toFixed(2) + "%";
          cluster.style.top = (4.6 + Math.sin(Math.PI * t) * 2.4).toFixed(2) + "cqh";
          cluster.style.setProperty("--tilt", ((g % 2 ? -1 : 1) * (7 + g * 3)) + "deg");
          garland.append(cluster);
        }
      });
      return garland;
    }

    /* 공기 중 골드 스파클 — 은은하게 반짝이는 빛망울 (소품 위, 인물 뒤) */
    function buildTierAir() {
      var air = node("div", "int-tier-air");
      air.setAttribute("aria-hidden", "true");
      air.append(node("div", "tier-beam"));
      var sparks = node("div", "tier-sparkles");
      var spots = [
        [8, 27], [17, 41], [26, 18], [35, 34], [44, 16], [53, 39], [62, 21],
        [71, 43], [80, 25], [89, 37], [13, 59], [32, 55], [57, 61], [78, 57], [91, 63]
      ];
      spots.forEach(function (spot, i) {
        var spark = node("i", "tier-spark");
        spark.style.left = spot[0] + "%";
        spark.style.top = spot[1] + "%";
        spark.style.setProperty("--d", (i * 0.42).toFixed(2) + "s");
        spark.style.setProperty("--sz", (0.62 + (i % 4) * 0.16).toFixed(2));
        sparks.append(spark);
      });
      air.append(sparks);
      return air;
    }

    function seatOfficeWorker(kind, spot, options) {
      var actor = addActor(kind, null, Object.assign(options, {x: spot.x, y: spot.y, base: 28, fixed: true}));
      actor.still = true;
      actor.el.classList.add("seated", "desk-worker");
      return actor;
    }

    function seatOfficeLead(kind, name, spot, lines, role) {
      return seatOfficeWorker(kind, spot, {src: sdPath(name), sd: true, label: role + " · " + name, lines: lines, person: name, accessory: name});
    }

    function addFloorStaff(profile, person, index) {
      var options = staffOptions(person, index, profile);
      if (person && person.name) options.person = person.name;
      if (person && person.name) options.accessory = person.name;
      if (profile.desks) {
        options.lines = profile.staffLines;
        var worker = seatOfficeWorker("staff", profile.desks.staff[index], options);
        if (index >= 5) { worker.sitScale = .86; placeActor(worker, true); }
        return worker;
      }
      var actor = addActor("staff", profile.staff, options);
      actor.speed = rand(7, 9.4);
      actor.pauseRange = [900, 2400];
      return actor;
    }

    function entranceStaffSpot(profile) {
      var door = profile.door;
      var side = door.x < 50 ? 1 : -1;
      return {x: clamp(door.x - side * 4, 6, 94), y: door.y - 7};
    }

    /* ============ 부점장 순환 동선 (2026-12-10 현민 님) ==================
       "각 층 부점장들 입구에서 점장 한번 들렸다가 손님 한번 마주치고 다시 입구쪽으로 가서
        어서오세요! 말하고 또 천천히 움직이게 해줘 너무 입구에만 서있어서"
       "점장님 한테 갔을때는 점장님 일좀 도와드릴까요? 라고 묻고"
       "손님한테 갔을때는 뭐 필요한거 없으세요? 라고 묻고"
       → 입구 → 카운터 앞(점장 곁) → 손님 곁 → 다시 입구, 네 자리를 천천히 돌며
         세 곳에서 한 마디씩 한다. 알바(초당 7~9.4%)보다 느린 초당 5.2%로 걷는다. */
    var VICE_SAY = {
      door: "어서오세요!",
      manager: "점장님 일 좀 도와드릴까요?",
      guest: "뭐 필요한 거 없으세요?"
    };
    var VICE_SPEED = 5.2;                        /* 초당 이동 % — 알바보다 느리게 */
    var VICE_STAY = {door: 2600, manager: 3000, guest: 3000};

    /* 점장 곁 — 카운터 뒤가 아니라 카운터 앞(손님 쪽)에 서서 말을 건다.
       문이 있는 쪽으로 살짝 비켜서 점장 얼굴을 가리지 않는다.
       · profile.viceAt — 업종 그림에 따라 카운터 앞 자리를 직접 정해 둔 업종은 그 자리를 쓴다
         (2026-12-14 베이커리·치킨·호프·PC방 — 카운터가 화면 아래까지 내려와 있어
          카운터 폭·높이로 계산한 자리가 카운터 그림에 묻히기 때문). */
    function viceManagerSpot(profile) {
      var counter = profile.counter;
      if (!counter || !counter.manager) return null;
      if (profile.viceAt) return {x: clamp(profile.viceAt.x, 8, 92), y: clamp(profile.viceAt.y, 20, 96)};
      var side = profile.door.x < counter.manager.x ? -1 : 1;
      /* 카운터 앞 통로 — 진열대(편의점)가 있으면 그 앞쪽으로 나와 서야 점장과 얼굴이 보인다. */
      var y = counter.base + 3.5;
      var racks = profile.racks || [];
      if (racks.length) {
        var nearest = Math.min.apply(null, racks.map(function (rack) { return rack.y; }));
        y = Math.max(y, nearest + 3);
      }
      return {x: clamp(counter.manager.x + side * 7.5, 8, 92), y: clamp(y, 20, 96)};
    }

    /* 손님 곁 — 없으면 손님 구역 가운데. */
    function viceGuestSpot(actor, profile) {
      /* 입구에서 가장 가까운 손님 — 매장 앞쪽에 계신 분을 마주치러 간다(부점장이 인사하는 자리). */
      var best = null, bestD = 1e9;
      for (var i = 0; i < actors.length; i += 1) {
        var other = actors[i];
        if (other === actor || other.kind !== "guest" || other.state === "walk") continue;
        var d = Math.abs(other.x - actor.homeX) + Math.abs(other.y - actor.homeY);
        if (d < bestD) { bestD = d; best = other; }
      }
      if (best) return {x: clamp(best.x + (best.x < 50 ? 4.5 : -4.5), 8, 92), y: clamp(best.y, 20, 96)};
      var zone = profile.guest || {x0: 24, y0: 80, x1: 80, y1: 94};
      return {x: (zone.x0 + zone.x1) / 2, y: clamp(zone.y1 - 4, 20, 96)};
    }

    function viceGoTo(actor, spot, phase) {
      actor.tx = spot.x;
      actor.ty = spot.y;
      actor.phase = phase;
      actor.speed = VICE_SPEED;
      actor.state = "walk";
      actor.el.classList.remove("idle");
      actor.el.classList.add("walk");
      actor.el.classList.toggle("flip", actor.tx < actor.x);
    }

    function viceSay(actor, now, text) {
      actor.bubble.textContent = text;
      actor.bubble.classList.add("show");
      actor.bubbleUntil = now + 2800;
      actor.lastLine = text;
      clampBubble(actor);
    }

    /* 동선 한 바퀴 — 걷는 중이면 도착만 기다리고, 도착하면 그 자리 말을 띄운다. */
    function stepVicePatrol(actor, dt, now) {
      if (reduceMotion.matches) {          /* 움직임 줄이기 — 입구에 서서 인사만 */
        stepCounter(actor, now);
        return;
      }
      if (actor.state === "walk") {
        if (moveActor(actor, dt)) {
          actor.state = "pause";
          actor.stayUntil = now + (VICE_STAY[actor.phase] || 2800);
          viceSay(actor, now, VICE_SAY[actor.phase] || VICE_SAY.door);
        }
        return;
      }
      if (now < actor.stayUntil) return;
      if (actor.phase === "door") {
        var spot = viceManagerSpot(currentProfile);
        if (spot) { viceGoTo(actor, spot, "manager"); return; }
        viceGoTo(actor, viceGuestSpot(actor, currentProfile), "guest");
        return;
      }
      if (actor.phase === "manager") {
        viceGoTo(actor, viceGuestSpot(actor, currentProfile), "guest");
        return;
      }
      viceGoTo(actor, {x: actor.homeX, y: actor.homeY}, "door");
    }

    /* 부점장은 입구에서 시작해 위 동선을 돈다. */
    function addGreetActor(name, profile) {
      var spot = entranceStaffSpot(profile);
      var actor = addActor("vice", null, {
        src: sdPath(name), base: 27, x: spot.x, y: spot.y, sd: true,
        label: "부점장 · " + name, lines: profile.greetLines, person: name, accessory: name
      });
      actor.patrol = true;
      actor.phase = "door";
      actor.speed = VICE_SPEED;
      actor.stayUntil = performance.now() + 2000;
      actor.nextBubble = Infinity;         /* 무작위 말풍선 대신 자리마다 정해진 대사만 */
      greetActor = actor;
      actor.el.classList.add("greet");
      actor.homeX = spot.x;
      actor.homeY = spot.y;
      return actor;
    }

    /* 손님이 문 앞에 들어오면 부점장이 먼저 인사한다.
       입구에 서 있을 때는 바로, 다른 자리에 있으면 입구로 돌아왔을 때 인사한다. */
    function greetArrival() {
      if (!greetActor) return;
      var now = performance.now();
      if (greetActor.patrol) {
        if (greetActor.phase === "door" && greetActor.state !== "walk") {
          if (!greetActor.bubble.classList.contains("show")) viceSay(greetActor, now, VICE_SAY.door);
        }
        return;
      }
      if (greetActor.bubble.classList.contains("show")) return;
      greetActor.nextBubble = now;
    }

    /* 카운터 뒤 점장 — 걷지 않고 제자리에서 좌우로 살짝 움직이며 일한다 */
    function addCounterActor(kind, name, spot, lines, roleLabel) {
      var actor = addActor(kind, {x0: spot.x, y0: spot.y, x1: spot.x, y1: spot.y}, {
        src: sdPath(name), base: spot.h, fixed: true, x: spot.x, y: spot.y, sd: true,
        label: roleLabel + " · " + name, lines: lines, person: name, accessory: name
      });
      actor.counter = true;
      actor.el.classList.add("counter");
      actor.homeX = spot.x;
      actor.sway = kind === "vice" ? 0.9 : 1.15;
      actor.nextBubble = performance.now() + rand(700, 2400);
      actor.pauseRange = [3200, 6200];
      return actor;
    }

    function stepCounter(actor, now) {
      /* sway 가 없는 부점장(입구 순환형)도 reduced-motion 에서 이 길을 탄다 — undefined 면 NaN 이 된다 */
      actor.x = actor.homeX + Math.sin(now / 1900 + actor.seed) * (actor.sway || 1);
      placeActor(actor);
      stepBubble(actor, now);
    }

    /* ---------- 손님 동선 ----------
       · 진열대가 있는 매장(편의점): 문 → 통행로(뒤·사이·앞) → 구경 → 다른 통행로 → 나가기
       · 테이블이 있는 매장: 문 → 빈 의자에 앉기 → 이야기 → 일어나 나가기            */
    function freeSeat() {
      var free = seats.filter(function (seat) { return !seat.taken; });
      if (!free.length) return null;
      return free[Math.floor(Math.random() * free.length)];
    }

    function pickLane(profile, avoid) {
      var lanes = profile.lanes || [];
      var pool = lanes.filter(function (lane) { return lane !== avoid; });
      if (!pool.length) pool = lanes;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function spawnGuest(profile, sprite) {
      var door = profile.door || {x: 6, y: 94};
      var actor = addActor("guest", profile.guest, {
        src: sprite, base: 26,
        x: clamp(door.x + rand(-2.2, 2.2), 3, 96),
        y: clamp(door.y + rand(-1.2, 1.2), 76, 97),
        lines: profile.reception ? profile.guestLines : guestLines(sprite, profile)
      });
      actor.pedSprite = sprite;
      actor.speed = rand(6, 8.6);
      actor.pauseRange = [1200, 3000];
      actor.phase = "enter";
      actor.el.style.opacity = "0";
      actor.el.style.transition = "opacity .35s ease";
      window.requestAnimationFrame(function () { actor.el.style.opacity = "1"; });
      greetArrival();

      if (profile.reception) {
        actor.mode = "appointment";
        actor.speed = 12;
        actor.seat = {x: profile.reception.x, y: profile.reception.y, taken: true};
        actor.tx = actor.seat.x;
        actor.ty = actor.seat.y;
        if (reduceMotion.matches) {
          actor.x = actor.tx;
          actor.y = actor.ty;
          sitDown(actor, performance.now());
          return actor;
        }
      } else if (profile.lanes && profile.lanes.length) {
        /* 편의점 — 진열대 사이 통행로로 들어가 구경한다 */
        actor.mode = "browse";
        actor.lane = profile.lanes[laneTick % profile.lanes.length];
        laneTick += 1;
        actor.maxVisits = 2 + Math.floor(Math.random() * 3);
        actor.visits = 0;
        actor.tx = rand(actor.lane.x0, actor.lane.x1);
        actor.ty = actor.lane.y;
      } else {
        var seat = freeSeat();
        if (seat) {
          seat.taken = true;
          actor.seat = seat;
          actor.legs = [];
          /* 문에서 곧장 자리로 가면 테이블을 지나므로, 앞줄로 한 번 나왔다가 들어간다 */
          if (Math.abs(seat.x - actor.x) > 4) {
            actor.legs.push({x: seat.x, y: Math.min(actor.y, seat.y + 9)});
          }
          actor.legs.push({x: seat.x, y: seat.y});
          var firstLeg = actor.legs.shift();
          actor.tx = firstLeg.x;
          actor.ty = firstLeg.y;
        } else {
          /* 자리가 없으면 통행로에 서서 둘러본다 — 다른 손님과 겹치지 않는 자리로 */
          var standing = freeGuestSpot(profile, actor);
          actor.tx = standing.x;
          actor.ty = standing.y;
        }
      }
      startWalk(actor);
      return actor;
    }

    function sitDown(actor, now) {
      actor.phase = "sit";
      actor.state = "pause";
      actor.sitting = true;
      actor.sitScale = 0.92;
      actor.el.classList.remove("walk");
      actor.el.classList.add("sit", "seated");
      placeActor(actor);
      actor.until = now + (actor.mode === "appointment" ? rand(3600, 6200) : rand(7000, 14000));
      actor.nextBubble = now + rand(250, 900);
    }

    function leaveShop(actor) {
      var door = (currentProfile && currentProfile.door) || {x: 6, y: 94};
      actor.phase = "leaving";
      actor.sitting = false;
      actor.sitScale = 1;
      actor.el.classList.remove("sit", "seated");
      if (actor.seat) {
        actor.seat.taken = false;
        actor.seat = null;
      }
      actor.tx = door.x;
      actor.ty = door.y;
      placeActor(actor);
      startWalk(actor);
    }

    function fadeOutActor(actor) {
      if (actor.bubble.parentNode === figuresEl) actor.bubble.remove();
      actors = actors.filter(function (other) { return other !== actor; });
      if (actor.mode === "appointment") nextAppointmentAt = performance.now() + rand(5500, 9500);
      if (actor.seat) actor.seat.taken = false;
      actor.el.style.transition = "opacity .45s ease";
      actor.el.style.opacity = "0";
      window.setTimeout(function () {
        if (actor.el.parentNode) actor.el.parentNode.removeChild(actor.el);
      }, 470);
    }

    function nextBrowse(actor) {
      var profile = currentProfile;
      if (!profile || !profile.lanes) return;
      /* 가끔 옆 통행로로 옮겨 간다 — 진열대 끝을 돌아서 */
      if (profile.lanes.length > 1 && Math.random() < 0.45) {
        var lane = pickLane(profile, actor.lane);
        var mid = (actor.lane.x0 + actor.lane.x1) / 2;
        actor.pendingLane = lane;
        actor.tx = clamp(actor.x < mid ? actor.lane.x0 - 3 : actor.lane.x1 + 3, 5, 95);
        actor.ty = actor.lane.y;
      } else {
        actor.tx = rand(actor.lane.x0, actor.lane.x1);
        actor.ty = actor.lane.y;
      }
      startWalk(actor);
    }

    function stepGuest(actor, dt, now) {
      if (actor.mode === "appointment" && reduceMotion.matches) {
        if (actor.phase === "enter") {
          actor.x = actor.tx;
          actor.y = actor.ty;
          sitDown(actor, now);
        } else if (actor.phase === "leaving" || now >= actor.until) {
          fadeOutActor(actor);
          return;
        }
        stepBubble(actor, now);
        return;
      }
      if (reduceMotion.matches) {
        stepBubble(actor, now);
        return;
      }
      if (actor.phase === "sit") {
        if (now >= actor.until) leaveShop(actor);
        stepBubble(actor, now);
        return;
      }
      if (actor.phase === "leaving") {
        if (moveActor(actor, dt)) fadeOutActor(actor);
        stepBubble(actor, now);
        return;
      }
      if (moveActor(actor, dt)) {
        if (actor.legs && actor.legs.length) {
          var leg = actor.legs.shift();
          actor.tx = leg.x;
          actor.ty = leg.y;
          startWalk(actor);
        } else if (actor.pendingLane) {
          actor.lane = actor.pendingLane;
          actor.pendingLane = null;
          actor.tx = rand(actor.lane.x0, actor.lane.x1);
          actor.ty = actor.lane.y;
          startWalk(actor);
        } else if (actor.seat) {
          sitDown(actor, now);
        } else if (actor.mode === "browse") {
          actor.visits += 1;
          if (actor.visits >= actor.maxVisits) leaveShop(actor);
          else actor.until = now + rand(1500, 3600);
        }
      } else if (actor.state !== "walk" && now >= actor.until) {
        if (actor.mode === "browse") nextBrowse(actor);
        else { pickTarget(actor); startWalk(actor); }
      }
      stepBubble(actor, now);
    }

    function moveActor(actor, dt) {
      if (actor.state !== "walk") return false;
      var dx = actor.tx - actor.x;
      var dy = actor.ty - actor.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var step = (actor.speed || 7) * dt;
      if (dist <= step || dist < 0.4) {
        actor.x = actor.tx;
        actor.y = actor.ty;
        actor.state = "pause";
        actor.until = performance.now() + rand(actor.pauseRange ? actor.pauseRange[0] : 1000,
          actor.pauseRange ? actor.pauseRange[1] : 2800);
        actor.el.classList.remove("walk");
        actor.el.classList.add("idle");
        placeActor(actor);
        return true;
      }
      actor.x += (dx / dist) * step;
      actor.y += (dy / dist) * step;
      actor.el.classList.toggle("flip", dx < 0);
      placeActor(actor);
      return false;
    }

    function startWalk(actor) {
      actor.state = "walk";
      actor.el.classList.remove("idle");
      actor.el.classList.add("walk");
      actor.el.classList.toggle("flip", actor.tx < actor.x);
    }

    /* ---------- 점장·부점장 자리 슬롯 ---------- */
    function buildManagerSlot(business, profile, role) {
      var isViceRole = role === "vice";
      var spot = isViceRole ? entranceStaffSpot(profile) : profile.counter.manager;
      var baseY = isViceRole ? spot.y : profile.counter.base + 1;
      var slot = node("div", "int-manager-slot" + (isViceRole ? " greet" : " vice"));
      slot.style.left = clamp(spot.x, 12, 86) + "%";
      slot.style.bottom = (100 - baseY) + "%";
      /* 자리 버튼은 가구·손님 위에 그린다 — 테이블 무대가 있는 업종(베이커리·치킨·호프 등)에서
         앞쪽 테이블이 버튼을 가려 눌리지 않는 일이 없게(2026-12-14). */
      slot.style.zIndex = String(Math.max(Math.round(baseY * 10) + 7, 990));
      slot.append(node("b", "", role === "vice" ? "부점장 자리" : "점장 자리"));
      slot.append(node("small", "", business.employees.length ? "아직 비어 있어요" : "후보를 모집해 주세요"));
      var btn = node("button", "int-slot-btn", business.employees.length
        ? (role === "vice" ? "부점장 배치" : "점장 배치") : "채용");
      btn.type = "button";
      btn.addEventListener("click", function () {
        if (!business.employees.length) { goStaffPanel("hire", level); return; }
        openPostPicker(role);
      });
      slot.append(btn);
      return slot;
    }

    /* ---------- 미분양 안내 ---------- */
    function buildVacantOverlay(business, store) {
      var wrap = node("div", "int-vacant");
      /* 2026-12-21 현민 님 — 1층은 편의점으로 고정해 개업한다(fixedShopForFloor). */
      var lockedShop = typeof fixedShopForFloor === "function" ? fixedShopForFloor(level) : "";
      wrap.append(node("b", "", "아직 미분양 상태예요"));
      wrap.append(node("p", "", lockedShop ? level + "층은 " + lockedShop + "으로 개업합니다." : "이 층에 열 업종을 선택해 주세요."));

      var row = node("div", "int-vacant-row");
      var select = document.createElement("select");
      select.setAttribute("aria-label", level + "층 업종");
      if (lockedShop) {
        var fixedOption = document.createElement("option");
        fixedOption.value = lockedShop;
        fixedOption.textContent = lockedShop;
        select.append(fixedOption);
        select.value = lockedShop;
        select.disabled = true;
        select.setAttribute("data-floor-shop-fixed", "1");
      } else {
        FLOOR_SHOPS.forEach(function (shop) {
          var option = document.createElement("option");
          option.value = shop;
          option.textContent = shop;
          select.append(option);
        });
        select.value = FLOOR_DEFAULT_SHOP[level] || FLOOR_SHOPS[0];
      }
      var openButton = node("button", "int-open-btn", "개업하기 · " + formatWon(ECONOMY.buildCost));
      openButton.type = "button";
      openButton.disabled = business.cash < ECONOMY.buildCost;
      openButton.addEventListener("click", function () {
        openBusiness(select.value);
      });
      row.append(select, openButton);
      wrap.append(row);
      wrap.append(node("p", "int-vacant-note", "보유 현금 " + formatWon(business.cash)
        + (business.cash < ECONOMY.buildCost ? " · 개업비가 부족합니다" : "")));
      return wrap;
    }

    function openBusiness(shop) {
      var business = getBusiness();
      var result = openVacantFloor(business, level, shop);
      if (result === "cash") {
        status = {text: "현금이 부족합니다. 필요 " + formatWon(ECONOMY.buildCost) + " · 보유 " + formatWon(business.cash), bad: true};
        build();
        return;
      }
      if (result !== "opened") return;
      status = {text: level + "층 " + shop + " 개업 완료 · 간판이 바뀌고 현수막이 내려갔습니다."};
      onChange();
      build();
      /* 첫 매장 개업 — 건물 관리의 [개업] 버튼과 같은 지점이다. 초반 가이드(서하 첫 알바 → 노식 첫 점장 제안)에 알린다(2026-12-18). */
      if (window.SGBGuide && window.SGBGuide.active && typeof window.SGBGuide.active.trigger === "function") {
        window.SGBGuide.active.trigger("open");
      }
    }

    /* ---------- 점장·부점장 자리 ---------- */
    function postOf(store, role) {
      return role === "vice" ? viceManagerOf(store) : (store.manager || "");
    }

    function storePostOf(business, name) {
      if (!name) return "";
      for (var i = 0; i < business.floors.length; i += 1) {
        var floor = business.floors[i];
        if (floor.manager === name) return (i + 1) + "층 점장";
        if (viceManagerOf(floor) === name) return (i + 1) + "층 부점장";
      }
      return "";
    }

    /* 2026-12-29 현민 님 — 배치 선택 팝업에서 근무 중인 층수·매장은 이름 아래가 아니라
       행 오른쪽(.pick-where)에 따로 보여 준다. 예: "1층 점장 · 편의점", "2층 부점장 · 카페". */
    function postWhere(business, name) {
      if (!name) return "";
      for (var i = 0; i < business.floors.length; i += 1) {
        var floor = business.floors[i];
        var post = floor.manager === name ? "점장" : (viceManagerOf(floor) === name ? "부점장" : "");
        if (post) return (i + 1) + "층 " + post + (floor.shop ? " · " + floor.shop : "");
      }
      var secretary = readSecretary(business);
      if (secretary && secretary.name === name) return "사무실 비서";
      /* 2027-01-01 현민 님 — 텃밭 근무 중인 점장은 '대기 중'이 아니라 근무지(성남 텃밭 · 점장1)로. */
      var garden = typeof gardenAssignmentOf === "function" ? gardenAssignmentOf(business, name) : null;
      if (garden) return garden.post;
      return "";
    }

    function floorShopOf(business, floorNo) {
      var n = Number(floorNo) || 0;
      var store = n && business && business.floors ? business.floors[n - 1] : null;
      return store && store.shop ? String(store.shop) : "";
    }

    /* 직원(일반인) 근무지 — "2층 · 카페", 미배치면 빈 문자열. */
    function staffWhere(business, floorNo) {
      var n = Number(floorNo) || 0;
      if (!n) return "";
      var shop = floorShopOf(business, n);
      return n + "층" + (shop ? " · " + shop : "");
    }

    function appendPostCard(business, store, role) {
      var isVice = role === "vice";
      var name = postOf(store, role);
      var card = node("div", "int-card int-post" + (isVice ? " vice" : " manager"));
      var face = node("div", "int-face" + (name ? "" : " empty"));
      if (name) {
        /* 얼굴·이름을 누르면 그 사람의 레벨·상태창이 열린다 */
        face.setAttribute("data-sgb-person", name);
        face.classList.add("is-tappable");
        markRank(face, name);
        face.setAttribute("role", "button");
        face.setAttribute("tabindex", "0");
        face.setAttribute("aria-label", name + " " + (isVice ? "부점장" : "점장")
          + (typeof rankUpGradeOf === "function" ? " " + rankUpLabel(rankUpGradeOf(business, name)) : "")
          + " 상태창 열기");
        var src = portraitPath(name);
        if (src) {
          var img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.decoding = "async";
          face.append(img);
        } else {
          face.textContent = name.slice(0, 1);
        }
      } else {
        face.textContent = "빈자리";
      }
      var textBox = node("div", "int-card-text");
      var nameLine = node("b", "", name
        ? (isVice ? "부점장 · " : "점장 · ") + name
        : (isVice ? "부점장 미배치" : "점장 미배치"));
      /* 등급(알바~사장)을 이름 옆에 작게 붙인다 — 직책(점장)과 등급(대리)이 한 줄에서 같이 읽힌다. */
      if (name && typeof rankUpLabel === "function" && typeof rankUpGradeOf === "function") {
        var gradeNow = rankUpGradeOf(business, name);
        nameLine.append(document.createTextNode(" "));
        nameLine.append(node("i", "int-post-grade is-rank" + gradeNow, rankUpLabel(gradeNow)));
      }
      textBox.append(nameLine);
      if (name) {
        /* 이름줄도 같은 상태창으로 */
        textBox.setAttribute("data-sgb-person", name);
        textBox.classList.add("is-tappable");
        markRank(textBox, name);
        textBox.setAttribute("role", "button");
        textBox.setAttribute("tabindex", "0");
        var person = null;
        for (var i = 0; i < CHARACTERS.length; i += 1) {
          if (CHARACTERS[i].name === name) { person = CHARACTERS[i]; break; }
        }
        var stats = (person && person.stats) || {};
        /* 이름줄 숫자는 상태창과 같은 직급 구간 값 — 점장 65~85 · 부점장 52~70.
           (인기 계산은 도감 능력치를 그대로 쓰므로 게임 숫자는 바뀌지 않는다.) */
        if (typeof gradeStatsOf === "function") {
          stats = gradeStatsOf(name, isVice ? "vice" : "manager", person,
            typeof rankUpGradeOf === "function" ? rankUpGradeOf(business, name) : 1);
        }
        var items = famousEquippedItems(business, name);
        stats = withFamousStats(stats, items, name);
        textBox.append(node("small", "", "Lv." + staffLevelOf(business, name)
          + " · 평판 " + (stats.reputation || "-")
          + " · 케미 " + (stats.chemistry || "-")
          + " · 기술 " + (stats.skill || "-")
          + (isVice ? " · 매출 +15%" : "")
          + (items.length ? " · 명물 " + items.map(function (entry) { return entry.name; }).join(", ") : "")));
      } else {
        textBox.append(node("small", "", business.employees.length
          ? (isVice ? "부점장을 두면 인기 +8 · 매출 +15%" : "대기 중인 후보 " + business.employees.length + "명")
          : "점장 채용에서 후보를 모집할 수 있어요"));
      }
      var label = name ? "변경" : (business.employees.length
        ? (isVice ? "부점장 배치" : "점장 배치") : "채용");
      var postButton = node("button", "int-btn", label);
      postButton.type = "button";
      /* 2026-12-29 (qpulse-1229) — 1장 s1-8 [점장 배치] · 2장 s2-6 [점장 배치]/[변경] 진행 중이면 펄스. */
      var hintManager = !isVice ? managerHintName(business, level, store) : "";
      if (hintManager || (!isVice && level === 2 && !store.manager && questPulse("s3-6"))) {
        postButton.classList.add("is-qpulse");
        if (hintManager) postButton.setAttribute("data-quest-manager-hint", hintManager);
        window.requestAnimationFrame(function () {
          if (postButton.isConnected) postButton.scrollIntoView({ block: "center" });
        });
      }
      postButton.addEventListener("click", function () {
        if (!business.employees.length) { goStaffPanel("hire", level); return; }
        openPostPicker(role);
      });
      card.append(face, textBox, postButton);
      cardsEl.append(card);
    }

    /* 자리 선택 시트 — 팝업 위에 겹쳐 목록을 보여 주고, 누르면 바로 배치·해제된다. */
    function addPickerActions(sheet, key) {
      sheet.classList.add("int-assignment");
      var head = node("div", "int-assignment-head");
      var cancel = node("button", "int-picker-cancel", "닫기");
      cancel.type = "button";
      cancel.addEventListener("click", closePostPicker);
      head.append(sheet.querySelector(".int-picker-title"), cancel);
      sheet.prepend(head);

      var draw = node("button", "int-assignment-draw", "직원 새로 뽑기");
      draw.type = "button";
      draw.addEventListener("click", function () {
        closePostPicker();
        goStaffPanel(key, level);
      });
      sheet.append(draw);
    }

    function openPostPicker(role) {
      closePostPicker();
      var business = getBusiness();
      var store = business.floors[level - 1];
      if (!store || !store.shop) return;
      var isVice = role === "vice";
      /* 2026-12-25 현민 님 — s2-6 '2층 점장 자리에 조조 앉히기' 진행 중이고 아직 앉히지 않았으면 조조 줄을 깜빡인다.
         2026-12-29 — 같은 방식으로 1장 s1-8 '노식을 점장 자리에 앉히기' 는 노식 줄을 깜빡인다. */
      var hintManager = !isVice ? managerHintName(business, level, store) : "";
      var jojoHint = Boolean(hintManager);
      pickerEl = node("div", "int-picker");
      var sheet = node("div", "int-picker-sheet");
      sheet.append(node("b", "int-picker-title", level + "층 " + (isVice ? "부점장" : "점장") + " 선택"));
      sheet.append(node("small", "int-picker-note", isVice
        ? "부점장을 두면 인기 +8, 이 층 매출 +15%. 다른 층 사람을 고르면 원래 자리는 비워집니다."
        : "한 사람이 두 자리를 겸할 수 없습니다. 다른 곳에 있는 사람을 고르면 원래 자리는 비워집니다."));
      var list = node("div", "int-picker-list");

      var clear = node("button", "int-picker-row clear" + (postOf(store, role) ? "" : " current"));
      clear.type = "button";
      clear.append(node("span", "pick-name", "미배치 (자리 비우기)"));
      clear.addEventListener("click", function () { applyPost(store, role, ""); });
      list.append(clear);

      business.employees.forEach(function (name) {
        var row = node("button", "int-picker-row" + (name === postOf(store, role) ? " current" : ""));
        row.type = "button";
        /* 2026-12-25 현민 님 — 점장·부점장 선택 목록에서 조조 줄을 깜빡여 찾기 쉽게 한다.
           s2-6 '점장 자리에 조조 앉히기'가 지금 차례(미완료)이고 아직 앉히지 않았을 때만. */
        var rowHint = jojoHint && name === hintManager;
        if (rowHint) row.classList.add("is-jojo-hint");
        var thumb = node("span", "pick-face");
        var src = portraitPath(name);
        if (src) {
          var img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.decoding = "async";
          thumb.append(img);
        } else {
          thumb.textContent = name.slice(0, 1);
        }
        var labelBox = node("span", "pick-label");
        /* 2026-12-25 현민 님 — SSR 캐릭터 이름은 파란 글씨로 표시한다. */
        var nameEl = node("b", "", name);
        if (isSsrCharacter(name)) nameEl.classList.add("is-ssr");
        labelBox.append(nameEl);
        /* 2026-12-29 현민 님 — 근무 중인 층수·매장은 이름 아래가 아니라 행 오른쪽에 표시. */
        var where = postWhere(business, name);
        row.append(thumb, labelBox,
          node("span", "pick-where" + (where ? "" : " is-idle"), where || "대기 중"));
        row.addEventListener("click", function () { applyPost(store, role, name); });
        list.append(row);
      });
      sheet.append(list);

      addPickerActions(sheet, "hire");

      pickerEl.append(sheet);
      pickerEl.addEventListener("click", function (event) {
        if (event.target === pickerEl) closePostPicker();
      });
      panel.append(pickerEl);
      window.requestAnimationFrame(function () {
        if (!pickerEl) return;
        pickerEl.classList.add("show");
        /* 2026-12-25 현민 님 — 깜빡이는 조조 줄이 목록 아래에 묻혀 있으면 바로 보이게 스크롤한다. */
        if (jojoHint) {
          var hintRow = pickerEl.querySelector(".int-picker-row.is-jojo-hint");
          if (hintRow) hintRow.scrollIntoView({ block: "center" });
        }
      });
    }

    function closePostPicker() {
      if (!pickerEl) return;
      var dead = pickerEl;
      pickerEl = null;
      if (dead.parentNode) dead.parentNode.removeChild(dead);
    }

    function applyPost(store, role, name) {
      var business = getBusiness();
      var isVice = role === "vice";
      var releasedGarden = null;
      if ((isVice?viceManagerOf(store):store.manager)===name)return;
      if(!window.SGBEnergy.payAction(business,["staff","floor"+level]))return;
      if (name) {
        var stores = storeList(business);
        for (var i = 0; i < stores.length; i += 1) {
          var other = stores[i];
          if (other === store) continue;
          if (other.manager === name) other.manager = "";
          if (viceManagerOf(other) === name) other.viceManager = "";
        }
        /* 부지 상점에 앉아 있던 사람을 이 층으로 데려오면 부지 점장 자리도 비운다. */
        (Array.isArray(business.lots) ? business.lots : []).forEach(function (lot) {
          if (lot && typeof lot === "object" && lot !== store && lot.manager === name) lot.manager = "";
        });
        if (isVice && store.manager === name) store.manager = "";
        if (!isVice && viceManagerOf(store) === name) store.viceManager = "";
        /* 텃밭에서 일하던 사람을 이 자리에 앉히면 텃밭 슬롯을 비운다 — 이중 배치 방지(2027-01-01). */
        if (typeof gardenAssignmentOf === "function" && typeof clearGardenSlot === "function") {
          var gardenNow = gardenAssignmentOf(business, name);
          if (gardenNow && clearGardenSlot(business, name)) releasedGarden = gardenNow;
        }
      }
      if (isVice) store.viceManager = name;
      else store.manager = name;
      /* 2026-12-19 — 노식을 점장 자리에 앉히면 가이드가 '쉬는 장면 → 입구 노크 → 서하'를 잇는다. */
      if (!isVice && name === "노식" && window.SGBOpenStory && typeof window.SGBOpenStory.wonsuPlaced === "function") {
        window.SGBOpenStory.wonsuPlaced("노식");
      }
      /* 비서를 매장 점장·부점장으로 앉히면 비서 자리는 비운다 — 한 사람이 두 자리를 겸하지 않는다 */
      var releasedSecretary = false;
      if (name) {
        var secretaryNow = readSecretary(business);
        if (secretaryNow && secretaryNow.name === name) {
          business.secretary = null;
          releasedSecretary = true;
        }
      }
      closePostPicker();
      /* 점장 자리는 대리 등급부터 — 앉힐 때 그 사람의 등급을 최소 대리로 맞춘다(등급은 안 내려간다). */
      var gradeUp = null;
      if (name) {
        var post = isVice ? "vice" : "manager";
        if (typeof rankUpEnsurePostGrade === "function") gradeUp = rankUpEnsurePostGrade(business, name, post);
      }
      status = {text: name
        ? (isVice ? "부점장 " + name + " 배치 완료 · 이 층 인기와 매출이 올랐습니다" : "점장 " + name + " 배치 완료")
          + (gradeUp && gradeUp.changed && typeof rankUpLabel === "function"
            ? " · 등급은 " + rankUpLabel(gradeUp.grade) + "부터입니다" : "")
          + (releasedSecretary ? " · 사무실 비서 자리는 비웠습니다" : "")
          + (releasedGarden ? " · " + releasedGarden.post + " 자리는 비었습니다" : "")
        : (isVice ? "부점장 자리를 비웠습니다." : "점장 자리를 비웠습니다.")};
      onChange();
      build();
    }

    function staffThumbnail(person, fallback) {
      var image = document.createElement("img");
      image.src = staffSprite(person, fallback);
      image.alt = "";
      image.decoding = "async";
      return image;
    }

    function appendStaffRoster(business, store) {
      var roster = node("div", "int-card int-staff-roster");
      var header = node("div", "int-staff-roster-head");
      var open = node("button", "int-btn primary", "직원 배치");
      open.type = "button";
      /* 2026-12-29 현민 님 — 1장 s1-10 '서하를 알바 자리에 앉히기' 진행 중: 1층 매장의 [직원 배치]가 깜빡인다. */
      if (level === 1 && seohaPartQuestActive(business)) open.classList.add("is-seoha-hint");
      /* 2026-12-29 (qpulse-1229) — 2장 s2-6 진행 중 2층에 직원이 1명도 없으면 [직원 배치]도 깜빡인다. */
      var staffOnFloor2 = Math.max(Math.max(0, Math.floor(Number(store.staffAssigned) || 0)),
        (Array.isArray(business.namedStaff) ? business.namedStaff : []).filter(function (person) { return person && Number(person.floor) === 2; }).length);
      if (level === 2 && ((questPulse("s2-6") && floor2StaffPending(business, store))
        || (questPulse("s3-6") && Boolean(store.manager) && staffOnFloor2 < 1))) {
        open.classList.add("is-qpulse");
        window.requestAnimationFrame(function () {
          if (open.isConnected) open.scrollIntoView({ block: "center" });
        });
      }
      open.addEventListener("click", openStaffPicker);
      header.append(node("b", "", "배치된 직원"), open);
      roster.append(header);

      var assigned = storeStaffOf(store);
      var named = staffOnFloor(business, level);
      if (assigned) {
        var row = node("div", "hired-row int-staff-faces");
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", "배치된 직원 " + assigned + "명");
        for (var i = 0; i < assigned; i += 1) {
          var person = named[i];
          var name = person?.name || "이름 없는 직원 " + (i - named.length + 1);
          var face = node("span", "hired-thumb");
          face.title = name;
          face.setAttribute("role", "img");
          face.setAttribute("aria-label", name);
          if (person && person.name) {
            face.setAttribute("data-sgb-person", person.name);
            face.classList.add("is-tappable");
            markRank(face, person.name);
            face.setAttribute("role", "button");
            face.setAttribute("tabindex", "0");
            face.title = name + " · 상태창 보기";
            face.setAttribute("aria-label", name + " 상태창 열기");
          }
          face.append(staffThumbnail(person, citizenSprite(level + i)));
          row.append(face);
        }
        roster.append(row);
      } else {
        roster.append(node("small", "", "배치된 직원이 없어요."));
      }
      cardsEl.append(roster);
    }

    function openStaffPicker() {
      closePostPicker();
      var business = getBusiness();
      var floor = level;
      var seohaHint = seohaPartQuestActive(business);
      var people = namedStaffList(business).filter(function (person) {
        return person?.name && person.name !== business.secretary?.name;
      });
      pickerEl = node("div", "int-picker");
      var sheet = node("div", "int-picker-sheet");
      sheet.append(node("b", "int-picker-title", floor + "층 직원 배치"));
      var list = node("div", "int-picker-list");
      people.forEach(function (person, index) {
        var previous = Number(person.floor) || 0;
        var here = previous === floor;
        var garden = (!previous && typeof gardenAssignmentOf === "function") ? gardenAssignmentOf(business, person.name) : null;
        var item = node("button", "int-picker-row" + (here ? " current" : ""));
        item.type = "button";
        /* 2026-12-29 현민 님 — s1-10 진행 중 서하 줄도 조조 줄처럼 깜빡여 찾기 쉽게 한다. */
        if (seohaHint && person.name === "서하") item.classList.add("is-seoha-hint");
        var face = node("span", "pick-face");
        face.append(staffThumbnail(person, citizenSprite(floor + index)));
        var text = node("span", "pick-label");
        var staffNameEl = node("b", "", person.name);
        if (isSsrCharacter(person.name)) staffNameEl.classList.add("is-ssr");
        text.append(staffNameEl);
        /* 2026-12-29 현민 님 — 근무지(층수·매장)와 동작 안내를 이름 아래가 아니라 행 오른쪽에.
           2027-01-01 — 텃밭에서 일하는 직원은 '성남 텃밭 · 직원1'처럼 근무지를 보여 준다. */
        var whereText = previous ? staffWhere(business, previous) : (garden ? garden.post : "대기 중");
        var whereBox = node("span", "pick-where stack" + (whereText === "대기 중" ? " is-idle" : ""));
        whereBox.append(node("b", "", whereText));
        whereBox.append(node("small", "", here ? "배치 해제" : ((previous || garden) ? "이 층으로 이동" : "배치")));
        item.append(face, text, whereBox);
        item.addEventListener("click", function () {
          var release = Number(person.floor) === floor;
          let ok=false; window.SGBEnergy.runAction(business,["staff","floor"+floor],()=>{ok=moveNamedStaff(business,person,release?0:floor);},onChange); if(!ok)return;
          closePostPicker();
          status = {text: person.name + (release ? " 직원을 대기로 이동했습니다." : " 직원을 " + floor + "층에 배치했습니다.")};
          onChange();
          build();
          cardsEl.querySelector(".int-staff-roster button").focus({preventScroll: true});
        });
        list.append(item);
      });
      if (!people.length) sheet.append(node("small", "int-picker-note", "직원 채용에서 직원 카드를 채용하면 여기서 배치할 수 있어요."));
      sheet.append(list);
      addPickerActions(sheet, "staffHire");
      pickerEl.append(sheet);
      pickerEl.addEventListener("click", function (event) {
        if (event.target === pickerEl) closePostPicker();
      });
      panel.append(pickerEl);
      window.requestAnimationFrame(function () {
        if (!pickerEl) return;
        pickerEl.classList.add("show");
        /* 2026-12-29 현민 님 — 깜빡이는 서하 줄이 목록 아래에 묻혀 있으면 바로 보이게 스크롤한다. */
        if (seohaHint) {
          var hintRow = pickerEl.querySelector(".int-picker-row.is-seoha-hint");
          if (hintRow) hintRow.scrollIntoView({ block: "center" });
        }
      });
    }

    /* ---------- 카드(점장·직원·매출) ---------- */
    function renderCards(business, store, profile, popularity) {
      if (!cardsEl) return;
      cardsEl.replaceChildren();

      if (mode === "office") {
        renderOfficeCards(business);
        return;
      }
      if (!store || !store.shop) {
        var vacantCard = node("div", "int-card");
        var text = node("div", "int-card-text");
        text.append(node("b", "", "미분양 층"));
        text.append(node("small", "", "개업비 " + formatWon(ECONOMY.buildCost)
          + " · 위 안내에서 업종을 골라 바로 개업할 수 있어요"));
        vacantCard.append(text);
        cardsEl.append(vacantCard);
        return;
      }

      /* 점장·부점장 카드 — 각각 [배치]/[변경]으로 바로 고른다 */
      appendPostCard(business, store, "manager");
      appendPostCard(business, store, "vice");

      appendStaffRoster(business, store);

      /* 직원 카드 */
      var staffTotalsNow = staffTotals(business);
      var staffCard = node("div", "int-card");
      var staffText = node("div", "int-card-text");
      staffText.append(node("b", "", "일하는 직원 · " + storeStaffOf(store)
        + (store.shop === "광고회사" ? " / " + officeStaffLimit(store) : "") + "명"));
      staffText.append(node("small", "", (store.shop === "광고회사"
        ? "점장·부점장 별도 · 인테리어 " + interiorLevelOf(store) + "단계 정원 · " : "")
        + "대기 " + staffTotalsNow.waiting + "명 · 총 직원 " + staffTotalsNow.total + "명"));
      var steps = node("div", "int-steps");
      var minus = node("button", "int-btn", "−");
      minus.type = "button";
      minus.setAttribute("aria-label", "이 층 직원 줄이기");
      minus.disabled = storeStaffOf(store) <= 0;
      minus.addEventListener("click", function () {
        let ok=false; window.SGBEnergy.runAction(business,["staff","floor"+level],()=>{ok=adjustStoreStaff(business,store,-1);},onChange); if(!ok)return;
        onChange();
        status = null;
        build();
      });
      var plus = node("button", "int-btn", "+");
      plus.type = "button";
      plus.setAttribute("aria-label", "이 층 직원 늘리기");
      plus.disabled = staffTotalsNow.waiting <= 0 || storeStaffOf(store) >= officeStaffLimit(store);
      plus.addEventListener("click", function () {
        let ok=false; window.SGBEnergy.runAction(business,["staff","floor"+level],()=>{ok=adjustStoreStaff(business,store,1);},onChange); if(!ok)return;
        onChange();
        status = null;
        build();
      });
      steps.append(minus, plus);
      staffCard.append(staffText, steps);
      cardsEl.append(staffCard);

      /* 매출 카드 */
      var sales = store.manager ? storeSalesAmount(business, store) : 0;
      var moneyCard = node("div", "int-card int-money");
      var gain = node("span", "int-gain");
      var moneyText = node("div", "int-card-text");
      moneyText.append(node("b", "", "이 층 매출 " + formatWon(sales) + " / " + salesIntervalText(store)));
      moneyText.append(node("small", "", "누적 매출 " + formatWon(business.revenue)
        + " · 보유 현금 " + formatWon(business.cash)));
      var settleButton = node("button", "int-btn primary", "매출 받기");
      settleButton.type = "button";
      settleButton.disabled = !store.manager;
      settleButton.addEventListener("click", function () {
        var result; window.SGBEnergy.runAction(business,["revenue","floor"+level],()=>{result=settleSales(business,store);},onChange); if(!result)return;
        if (!result.ok) {
          status = {text: result.reason === "interval"
            ? "직전 정산 후 " + salesIntervalText(store) + "가 지나면 다시 받을 수 있어요."
            : "점장을 배치해야 매출이 잡힙니다.", bad: true};
          build();
          return;
        }
        status = {text: formatWon(result.sales) + " 정산 완료 · 보유 현금 " + formatWon(business.cash)};
        if (window.SGBIncome) window.SGBIncome.pullForward();
        onChange();
        showGain(gain, result.sales);
        refreshMoney(business, store);
      });
      moneyCard.append(gain, moneyText, settleButton);
      cardsEl.append(moneyCard);

      appendFoot(store);
      appendIncomeGuide(business, store);
    }

    /* 매장 하단 수익 설명 — 업종·단계·고객 수·직원 수·주기를 한눈에 표시. */
    function appendIncomeGuide(business, store) {
      var office = store.shop === "광고회사";
      var interval = salesIntervalText(store);
      var box = node("section", "int-income-guide");
      box.append(node("div", "int-income-guide-title", "매장 수익 안내"));
      var stats = node("div", "int-income-stats");
      function stat(title, value) {
        var cell = node("div", "int-income-stat");
        cell.append(node("small", "", title), node("strong", "", value));
        stats.append(cell);
      }
      if (office) {
        stat("직원 수 (점장·부점장 제외)", storeStaffOf(store) + " / " + officeStaffLimit(store) + "명");
        stat("직원 1명당 매출", formatWon(shopInfoOf(store.shop).income));
      } else {
        var guests = shopEstimatedGuests(business, store);
        stat("손님 수 / 최대", guests + " / " + shopGuestCapacity(store) + "명");
        stat("결제 손님 / 회", shopBuyingGuests(business, store) + "명");
      }
      stat("정산 주기", interval);
      stat(office ? "기본 프로젝트 단가" : "손님 1명당 결제", formatWon(shopInfoOf(store.shop).income));
      box.append(stats);
      var total = store.manager ? storeSalesAmount(business, store) : 0;
      var totalRow = node("div", "int-income-total");
      totalRow.append(node("span", "", "현재 예상 매출"),
        node("strong", "", formatWon(total) + " / " + interval));
      box.append(totalRow);
      /* 2027-01-01 — 점장 사원증을 단 사람이 배치된 매장은 매출 +1% 로 계산된다는 안내 */
      var accSales = typeof badgeSalesBonus === "function" ? badgeSalesBonus(business, store) : 0;
      if (accSales > 0) {
        box.append(node("small", "int-badge-bonus",
          "사원증 보너스 +" + (Math.round(accSales * 1000) / 10) + "% 포함 · 점장 사원증을 벗기면 바로 빠집니다"));
      }
      box.append(node("small", "int-income-hint", office
        ? "직원 수 × 1명당 매출 · 점장과 부점장은 수익 인원에서 제외 · 광고/인테리어 보너스 별도 적용"
        : "구경 손님 중 약 20%가 매회 결제 · 인기도에 따라 실제 수익 변동 · 보너스 별도 적용"));
      cardsEl.append(box);
    }

    function refreshMoney(business, store) {
      if (!cardsEl) return;
      var card = cardsEl.querySelector(".int-money");
      if (!card) return;
      var small = card.querySelector("small");
      var b = card.querySelector("b");
      var sales = store && store.manager ? storeSalesAmount(business, store) : 0;
      if (b) b.textContent = "이 층 매출 " + formatWon(sales) + " / " + salesIntervalText(store);
      if (small) small.textContent = "누적 매출 " + formatWon(business.revenue) + " · 보유 현금 " + formatWon(business.cash);
      var button = card.querySelector("button");
      if (button) button.disabled = !(store && store.manager);
      var statusEl = body.querySelector(".int-status");
      if (status && statusEl) {
        statusEl.textContent = status.text;
        statusEl.classList.toggle("bad", !!status.bad);
      }
    }

    function showGain(el, amount) {
      if (!el) return;
      el.textContent = "+" + formatWon(amount);
      el.classList.remove("show");
      void el.offsetWidth;
      el.classList.add("show");
    }

    function applyInteriorStyle(store) {
      var style = store.interiorStyle;
      stageEl.dataset.lighting = Object.hasOwn(INTERIOR_STYLES, style) ? style : "original";
    }

    function openInteriorPicker(store) {
      closePostPicker();
      pickerEl = node("div", "int-picker");
      var sheet = node("div", "int-picker-sheet");
      sheet.append(node("b", "int-picker-title", level + "층 인테리어 · 조명"));
      var list = node("div", "int-picker-list");
      var selected = stageEl.dataset.lighting;
      Object.entries(INTERIOR_STYLES).forEach(function (entry) {
        var key = entry[0];
        var choice = node("button", "int-picker-row" + (selected === key ? " current" : ""), entry[1]);
        choice.type = "button";
        choice.setAttribute("aria-pressed", String(selected === key));
        choice.addEventListener("click", function () {
          store.interiorStyle = key;
          applyInteriorStyle(store);
          onChange();
          list.querySelectorAll("button").forEach(function (button) {
            button.classList.toggle("current", button === choice);
            button.setAttribute("aria-pressed", String(button === choice));
          });
        });
        list.append(choice);
      });
      var cancel = node("button", "int-picker-cancel", "닫기");
      cancel.type = "button";
      cancel.addEventListener("click", function () {
        closePostPicker();
        cardsEl.querySelector(".int-floor-actions button").focus();
      });
      sheet.append(list, cancel);
      pickerEl.append(sheet);
      panel.append(pickerEl);
      cancel.focus();
      window.requestAnimationFrame(function () { if (pickerEl) pickerEl.classList.add("show"); });
    }

    function ownerVisitStops(profile) {
      var door = profile.door;
      var side = door.x < 50 ? 1 : -1;
      var manager = profile.desks ? profile.desks.manager : profile.counter.manager;
      var counterFront = profile.desks ? manager.y + 10 : profile.counter.base + 8;
      return {
        entry: {x: door.x + side * 8, y: door.y},
        greet: {x: door.x + side * 11, y: Math.min(97, door.y + 1)},
        counter: {x: clamp(manager.x - side * 14, 12, 88), y: clamp(counterFront, 72, 92)}
      };
    }

    /* ---------- 건물주 플로팅 메뉴 ----------
       캐릭터를 누르면 [회식비 지급]·[사무실 복귀] 두 버튼이 크림톤 카드에 세로로 뜬다.
       (2026-12-21 현민 님 "보너스 지급을 회식비 지급으로 바꿔줘 버튼 이름을" — 화면 라벨만 바꾸고
        내부 함수·클래스·데이터 키(payStoreBonus·visitBonus·bonus)는 그대로 둔다.)
       카드는 캐릭터(.oa) 안에 붙어 있어 매장을 둘러보며 걸어도 함께 따라가고,
       무대 오른쪽 절반에 서면 .on-left로 왼쪽에 펼쳐져 무대 밖으로 잘리지 않는다. */
    function placeOwnerMenu(actor) {
      if (!actor || !actor.menu) return;
      actor.menu.classList.toggle("on-left", actor.x > 56);
    }

    function setOwnerMenu(actor, open) {
      if (!actor || !actor.menu) return;
      var show = !!open && !actor.leaving;
      if (show === !actor.menu.hidden) {
        if (show) placeOwnerMenu(actor);
        return;
      }
      if (!show && actor.menu.contains(document.activeElement)) {
        actor.action.focus({preventScroll: true});
      }
      actor.menu.hidden = !show;
      actor.action.setAttribute("aria-expanded", String(show));
      if (show) placeOwnerMenu(actor);
      if (typeof actor.syncDiningGuide === "function") actor.syncDiningGuide();
    }

    /* 사무실 복귀 — 인사 한마디 뒤 입구로 걸어 나가 사라지고,
       아래 [영업점 내방] 버튼은 퇴장이 끝날 때 다시 눌린다. */
    function sendFloorOwnerHome(actor) {
      if (!actor || actor.leaving) return;
      setOwnerMenu(actor, false);
      actor.leaving = true;
      actor.action.disabled = true;
      actor.companion = null;
      var foot = cardsEl.querySelector(".int-floor-actions .primary");
      if (foot) {
        foot.textContent = "영업점 내방";
        foot.disabled = true;
      }
      if (actor.state === "walk") {
        moveFloorOwner(actor, actor.stops.entry, "leaving");
      } else {
        /* 서 있는 자리에서 인사를 마칠 때까지 기다렸다가 걷는다 */
        actor.phase = "farewell";
        actor.nextVisitBeat = performance.now() + 1150;
      }
      if (stageEl) stageEl.scrollIntoView({block: "nearest"});
    }

    function showFloorOwner(alreadyInside) {
      var player = getPlayer();
      var stops = ownerVisitStops(currentProfile);
      var start = alreadyInside ? stops.counter : stops.entry;
      var figure = makeBossFigure(player);
      figure.el.classList.add("int-floor-owner");
      var action = node("button", "int-owner-hit");
      action.type = "button";
      action.setAttribute("aria-label", (player.charName || "건물주") + " 메뉴");
      action.setAttribute("aria-expanded", "false");

      var menu = node("div", "int-owner-menu");
      menu.setAttribute("role", "menu");
      menu.setAttribute("aria-label", (player.charName || "건물주") + " 메뉴");
      menu.hidden = true;

      var bonus = node("button", "int-owner-btn bonus");
      bonus.type = "button";
      bonus.setAttribute("role", "menuitem");
      bonus.append(node("span", "int-owner-btn-label", "회식비 지급"));
      bonus.append(node("span", "int-owner-btn-sub", formatWon(ECONOMY.visitBonus)));
      bonus.addEventListener("click", function () {
        var actor = floorOwner;
        if (!actor || actor.leaving) return;
        var business = getBusiness();
        var store = business.floors[level - 1];
        var diningApi = window.SGBQuestStory;
        var firstQuestPayment = level === 1 && diningApi && typeof diningApi.diningQuestPending === "function"
          && diningApi.diningQuestPending(business, 1);
        var result; window.SGBEnergy.runAction(business,["staff","floor"+level],()=>{result=payStoreBonus(business,store);},onChange); if(!result)return;
        var message = result === "paid" ? level + "층 근무팀에 " + formatWon(ECONOMY.visitBonus) + " 보너스를 지급했어요."
          : result === "cash" ? "보너스를 지급할 현금이 부족해요." : "이 층에 배치된 직원이 없어요.";
        cardsEl.querySelector(".int-visit-note").textContent = message;
        if (result === "paid") {
          actor.advanceDiningFloor = Boolean(firstQuestPayment && !diningApi.diningQuestPending(business, 1)
            && diningApi.diningQuestPending(business, 2));
          clearDiningGuide();
          setOwnerMenu(actor, false);
          onChange();
          refreshMoney(business, store);
          /* 2026-12-25 현민 님 — 회식비를 지급하면 사장이 점장에게 걸어가
             "점장님 오늘 직원분들이랑 끝나고 회식 하세요." 라고 말을 건네고,
             머리 위에 '- 50만원 💵' 가 잠깐 떠오른다. */
          walkToManagerForDining(actor);
        } else {
          showVisitLine(actor, message, performance.now(), 2600);
        }
      });

      var home = node("button", "int-owner-btn home");
      home.type = "button";
      home.setAttribute("role", "menuitem");
      home.append(node("span", "int-owner-btn-label", "사무실 복귀"));
      home.addEventListener("click", function () {
        var actor = floorOwner;
        if (!actor || actor.leaving) return;
        showVisitLine(actor, "그럼 사무실에서 봐요, 사장님!", performance.now(), 1300);
        sendFloorOwnerHome(actor);
      });

      menu.append(bonus, home);      menu.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        var items = [bonus, home];
        var at = items.indexOf(document.activeElement);
        event.preventDefault();
        var next = event.key === "ArrowDown" ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
        items[next].focus({preventScroll: true});
      });

      action.addEventListener("click", function () {
        var actor = floorOwner;
        if (!actor || actor.leaving) return;
        /* 주인공을 누르면 캐릭터 안내 대신 회식비 지급 버튼이 빛난다. */
        setOwnerMenu(actor, actor.menu.hidden);
      });

      figure.el.append(action, menu);
      /* 회식비가 미완료이면 캐릭터 → 메뉴 버튼 순서로 안내한다. 메뉴를 닫으면 캐릭터 안내가 돌아온다. */
      var diningGuide = null;
      var clearDiningGuide = function () {
        figure.el.classList.remove("is-dining-guide");
        bonus.classList.remove("is-dining-pulse");
        if (diningGuide && diningGuide.parentNode) diningGuide.parentNode.removeChild(diningGuide);
        diningGuide = null;
      };
      var syncDiningGuide = function () {
        clearDiningGuide();
        if (!diningTreatOnlyPending(getBusiness())) return;
        if (!menu.hidden) {
          bonus.classList.add("is-dining-pulse");
          return;
        }
        figure.el.classList.add("is-dining-guide");
        diningGuide = node("span", "int-dining-guide", "회식비 지급");
        diningGuide.setAttribute("aria-hidden", "true");
        figure.el.append(diningGuide);
      };
      syncDiningGuide();
      figuresEl.append(figure.el);
      floorOwner = {
        kind: "floorOwner", el: figure.el, bubble: figure.bubble, action: action, menu: menu, base: 36,
        syncDiningGuide: syncDiningGuide,
        x: start.x, y: start.y, tx: start.x, ty: start.y, stops: stops,
        state: "pause", phase: "tour-break", speed: 23, lift: 1000, pauseRange: [0, 0],
        nextVisitBeat: performance.now() + 900, nextConversation: {staff: 0, guest: 0},
        /* 비서가 깊이(y)를 조금 늦게 따라올 때 쓰는 발자국 */
        trail: [{x: start.x, y: start.y, t: performance.now()}],
        facingX: 0, facingY: 1
      };
      actors.push(floorOwner);
      placeActor(floorOwner, true);
      /* 뽑아 둔 비서가 있으면 함께 들어와 사장의 왼쪽 곁을 따라다닌다(없으면 만들지 않는다). */
      floorSecretary = spawnFloorSecretary(floorOwner);
      if (floorSecretary && alreadyInside) {
        var side = secretaryStandPoint(floorOwner);
        floorSecretary.x = side.x;
        floorSecretary.y = side.y;
        floorSecretary.tx = side.x;
        floorSecretary.ty = side.y;
        placeActor(floorSecretary, true);
      }
      if (!alreadyInside) moveFloorOwner(floorOwner, stops.greet, "entry");
    }

    function moveFloorOwner(actor, point, phase, route) {
      actor.phase = phase;
      actor.visitRoute = route || floorVisitRoute(actor, point) || [point];
      walkVisitLeg(actor);
    }

    function walkVisitLeg(actor) {
      var point = actor.visitRoute.shift();
      actor.tx = point.x;
      actor.ty = point.y;
      startWalk(actor);
    }

    function visitPathClear(from, to) {
      var profile = currentProfile;
      var racks = profile.racks || [];
      var desks = profile.desks ? [profile.desks.manager, profile.desks.vice].concat(profile.desks.staff) : [];
      var steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 2);
      for (var i = 1; i <= steps; i += 1) {
        var x = from.x + (to.x - from.x) * i / steps;
        var y = from.y + (to.y - from.y) * i / steps;
        if (blockedAt(profile, x, y)
          || racks.some(function (rack) { return Math.abs(x - rack.x) < rack.w / 2 + 2 && Math.abs(y - rack.y) < 4; })
          || desks.some(function (desk) { return Math.abs(x - desk.x) < 8 && Math.abs(y - desk.y) < 5; })) return false;
      }
      return true;
    }

    function floorVisitRoute(actor, point) {
      var routes = [
        [point],
        [{x: actor.x, y: 98}, {x: point.x, y: 98}, point]
      ];
      // 양쪽 통로를 후보로 두고 진열대나 테이블을 피해 돌아간다.
      for (var x of [14, 92]) {
        routes.push([{x: x, y: actor.y}, {x: x, y: point.y}, point]);
      }
      return routes.find(function (route) {
        return route.every(function (to, i) { return visitPathClear(i ? route[i - 1] : actor, to); });
      });
    }

    var VISIT_CHATS = {
      staff: [
        ["일하면서 불편한 점 있어요?", "필요한 물품은 정리해서 말씀드릴게요."],
        ["오늘도 수고 많아요!", "감사합니다, 사장님!"]
      ],
      guest: [
        ["이용하시면서 불편한 점은 없으세요?", "직원분이 친절하게 안내해 주셨어요."],
        ["들러 주셔서 감사합니다!", "편하게 이용하고 있어요. 또 올게요!"]
      ]
    };

    /* ---------- 2026-12-27 현민 님 — 손님·점장·부점장 탭 말풍선 ----------
       "손님, 점장, 부점장 찍으면. 거기에 맞게 말풍선을 상호작용이 일어나게."
       · 손님 — 쇼핑·구경·계산·사장님 인사 (VISIT_CHATS.guest + 그 손님·매장 대사)
       · 점장 — 매출·보고·직원·영업 인사 (그 점장 대사 + REPORT_LINES.manager)
       · 부점장 — 매장 챙기기·인사 (부점장 대사 + VICE_SAY)
       누를 때마다 그 사람의 다음 대사로 순환한다(actor.talkIndex). */
    function roleTalkPool(actor) {
      var pool = [];
      function add(list) {
        (list || []).forEach(function (line) { if (line && pool.indexOf(line) < 0) pool.push(line); });
      }
      if (actor.kind === "guest") {
        add(VISIT_CHATS.guest.map(function (pair) { return pair[1]; }));
        add(["사장님, 안녕하세요!", "구경 좀 하고 갈게요~", "계산은 어디서 하나요?"]);
        add((actor.lines || []).slice(0, 4));
      } else if (actor.kind === "manager") {
        add((actor.lines || []).slice(0, 4));
        add((REPORT_LINES.manager || []).slice(0, 2).map(function (line) {
          return line.replace("{n}", String(level || 1));
        }));
        add(["사장님, 오늘 영업 순조롭습니다!", "직원들 모두 열심히 일하고 있어요."]);
      } else if (actor.kind === "vice") {
        add((actor.lines || []).slice(0, 4));
        add([VICE_SAY.door, VICE_SAY.manager, VICE_SAY.guest]);
        add(["사장님, 매장 잘 챙기고 있습니다!", "손님 응대도 꼼꼼히 하고 있어요."]);
      }
      return pool;
    }
    function roleTalk(actor, now) {
      if (!actor || !actor.el || actor.leaving) return "";
      var pool = roleTalkPool(actor);
      if (!pool.length) return "";
      var index = actor.talkIndex || 0;
      var line = pool[index % pool.length];
      actor.talkIndex = (index + 1) % pool.length;
      actor.lastLine = line;
      showVisitLine(actor, line, now, 2400);
      actor.bubble.setAttribute("data-role-talk-line", actor.kind);
      return line;
    }
    function attachRoleTalk(actor, options) {
      actor.el.classList.add("role-talk");
      actor.el.setAttribute("data-role-talk", actor.kind);
      actor.el.setAttribute("role", "button");
      actor.el.setAttribute("tabindex", "0");
      actor.el.setAttribute("aria-label", (options && options.person ? options.person + " · " : "")
        + (actor.kind === "guest" ? "손님에게 말 걸기" : actor.kind === "manager" ? "점장에게 말 걸기" : "부점장에게 말 걸기"));
      actor.talk = function () { return roleTalk(actor, performance.now()); };
      actor.el.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        actor.talk();
      });
      actor.el.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        actor.talk();
      });
    }

    /* ---------- 2026-12-27 현민 님 — 매장 바닥을 찍으면 그 자리로 이동 ----------
       "주인공이 매장에 가면 처음에 부점장이랑 점장한테 가잖아. 그 이후에는 내가 찍은 땅으로
        이동할 수 있게 해 줄래?" — 인사·보고가 끝나 tour-break 에 들어온 뒤부터만 받는다.
       · pointerdown으로 누른 자리를 기억하고(스크롤·끌기와 구분), 짧은 탭(이동 12px 이내)이면 이동.
       · 화면 좌표 → 무대 기준 %(x, y). 진열대·테이블·책상·카운터 안쪽이면 가장 가까운 통행 지점으로 보정.
       · 기존 floorVisitRoute / visitPathClear 로 장애물을 피하는 경로를 그대로 쓴다. */
    var FLOOR_FREE_PHASES = {"tour-break": 1, "patrol": 1, "approach": 1, "chat-question": 1,
      "chat-answer": 1, "dined": 1, "tap-move": 1};
    var STAGE_TAP_IGNORE = "button, a, input, select, textarea, label, [role='button'], [data-sgb-person], "
      + ".is-tappable, .ia, .role-talk, .int-owner-hit, .int-owner-menu, .int-closet, .int-manager-slot, "
      + ".int-slot-btn, .crew-badge, .int-desk, .is-story-intruder, [data-story-intruder]";
    var stageTapDown = null;

    function pointInClip(points, x, y) {
      var inside = false;
      for (var i = 0, j = points.length - 1; i < points.length; j = i++) {
        var xi = points[i][0], yi = points[i][1], xj = points[j][0], yj = points[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
      }
      return inside;
    }
    function floorTapBlocked(profile, x, y) {
      if (x < 6 || x > 94 || y < 52 || y > 98.5) return true;
      if (blockedAt(profile, x, y)) return true;
      var racks = profile.racks || [];
      for (var r = 0; r < racks.length; r += 1) {
        if (Math.abs(x - racks[r].x) < racks[r].w / 2 + 2 && Math.abs(y - racks[r].y) < 4) return true;
      }
      var desks = profile.desks ? [profile.desks.manager, profile.desks.vice].concat(profile.desks.staff) : [];
      for (var d = 0; d < desks.length; d += 1) {
        if (Math.abs(x - desks[d].x) < 8 && Math.abs(y - desks[d].y) < 5) return true;
      }
      if (profile.counter && profile.counter.clip && pointInClip(profile.counter.clip, x, y)) return true;
      return false;
    }
    /* 찍은 자리가 진열대·테이블·책상·카운터 안쪽이면 가장 가까운 통행 가능한 지점으로 보정 */
    function floorTapTarget(profile, px, py) {
      var x = clamp(px, 6, 94);
      var y = clamp(py, 52, 98.5);
      if (!floorTapBlocked(profile, x, y)) return {x: x, y: y};
      var best = null, bestD = Infinity;
      for (var step = 1; step <= 26; step += 1) {
        var radius = step * 1.5;
        for (var a = 0; a < 24; a += 1) {
          var ang = a / 24 * Math.PI * 2;
          var nx = x + Math.cos(ang) * radius / 1.5;
          var ny = y + Math.sin(ang) * radius;
          if (nx < 6 || nx > 94 || ny < 52 || ny > 98.5) continue;
          if (floorTapBlocked(profile, nx, ny)) continue;
          var dist = Math.hypot((nx - x) * 1.5, ny - y);
          if (dist < bestD) { bestD = dist; best = {x: nx, y: ny}; }
        }
        if (best) break;
      }
      return best;
    }
    function showFloorTapMark(point) {
      if (!figuresEl || !point) return;
      var mark = node("span", "int-tap-mark");
      mark.setAttribute("aria-hidden", "true");
      mark.style.left = point.x.toFixed(2) + "%";
      mark.style.bottom = (100 - point.y).toFixed(2) + "%";
      mark.style.zIndex = String(Math.round(point.y * 10) + 1);
      figuresEl.append(mark);
      window.setTimeout(function () { if (mark.parentNode) mark.parentNode.removeChild(mark); }, 650);
    }
    function floorOwnerTapTo(px, py) {
      if (mode !== "floor" || !floorOwner || floorOwner.leaving) return false;
      if (!FLOOR_FREE_PHASES[floorOwner.phase]) return false;
      var profile = currentProfile;
      if (!profile) return false;
      var point = floorTapTarget(profile, px, py);
      if (!point) return false;
      /* 자동 순회·대화 중이면 멈추고 새 목적지로 — 연달아 찍으면 마지막 지점으로 갈아탄다 */
      floorOwner.companion = null;
      showFloorTapMark(point);
      var route = floorVisitRoute(floorOwner, point);
      moveFloorOwner(floorOwner, point, "tap-move", route || [point]);
      return true;
    }
    function bindFloorStageTap(stage) {
      stage.addEventListener("pointerdown", function (event) {
        stageTapDown = null;
        if (event.button !== 0) return;                     /* 마우스 오른쪽·휠 클릭 무시(터치·펜은 0) */
        if (mode !== "floor") return;
        var target = event.target;
        if (target && target.closest && target.closest(STAGE_TAP_IGNORE)) return;
        stageTapDown = {id: event.pointerId, x: event.clientX, y: event.clientY, t: performance.now()};
      });
      stage.addEventListener("pointerup", function (event) {
        var down = stageTapDown;
        stageTapDown = null;
        if (!down || down.id !== event.pointerId) return;
        if (performance.now() - down.t > 900) return;        /* 길게 누르거나 끌다 놓은 것은 무시 */
        if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > 12) return;
        if (mode !== "floor" || !floorOwner || !stage.isConnected) return;
        var box = stage.getBoundingClientRect();
        var w = stage.clientWidth || box.width, h = stage.clientHeight || box.height;
        if (!(w > 0 && h > 0)) return;
        var px = (event.clientX - box.left - stage.clientLeft) / w * 100;
        var py = (event.clientY - box.top - stage.clientTop) / h * 100;
        if (floorOwnerTapTo(px, py)) event.stopPropagation();
      });
      stage.addEventListener("pointercancel", function () { stageTapDown = null; });
    }

    function tourFloor(actor, now) {
      var people = actors.filter(function (other) {
        if (other.state !== "pause") return false;
        return other.kind === "staff" || (other.kind === "guest" && !currentProfile.desks
          && other.phase !== "leaving" && (other.mode !== "browse" || other.visits > 0));
      }).sort(function (a, b) {
        return (a.lastOwnerChat || 0) - (b.lastOwnerChat || 0);
      });
      for (var other of people) {
        var direction = other.x > actor.x ? -1 : 1;
        for (var offset of [direction * 13, -direction * 13, 0]) {
          var point = {x: clamp(other.x + offset, 10, 90), y: Math.min(98, other.y + (offset ? 5 : 10))};
          if (actors.some(function (person) {
            return person !== actor && Math.hypot(person.x - point.x, (person.y - point.y) * 1.8) < 11;
          })) continue;
          var route = floorVisitRoute(actor, point);
          if (!route) continue;
          actor.companion = other;
          moveFloorOwner(actor, point, "approach", route);
          return;
        }
      }

      var aisle = currentProfile.door.x < 50 ? 22 : 84;
      var point = {x: actor.x < 50 ? 78 : aisle, y: 98};
      var route = floorVisitRoute(actor, point);
      if (route) moveFloorOwner(actor, point, "patrol", route);
      else actor.nextVisitBeat = now + 1200;
    }

    function pauseFloorTour(actor, now, duration) {
      actor.companion = null;
      actor.phase = "tour-break";
      actor.nextVisitBeat = now + duration;
    }

    function showVisitLine(actor, line, now, duration) {
      var background = actors.filter(function (other) {
        return other !== actor && other.bubble.classList.contains("show");
      });
      if (background.length >= 3) background[background.length - 1].bubble.classList.remove("show");
      actor.bubble.textContent = line;
      actor.bubble.classList.add("show");
      actor.bubbleUntil = now + duration;
      clampBubble(actor);
    }

    /* ---------- 2026-12-25 현민 님 — 회식비 지급 연출 ----------
       지급하면 사장이 점장 앞(stops.counter)으로 걸어가
       "점장님 오늘 직원분들이랑 끝나고 회식 하세요." 라고 말을 건네고,
       머리 위에 '- 50만원 💵' 가 1.6초쯤 떠오르다 사라진다. */
    var DINING_LINE = "점장님 오늘 직원분들이랑 끝나고 회식 하세요.";
    function ownerWonShortText(amount) {
      var value = Math.max(0, Math.round(Number(amount) || 0));
      if (value >= 10000) {
        var man = value / 10000;
        return (Math.round(man * 10) / 10).toString().replace(/\.0$/, "") + "만원";
      }
      return formatWon(value);
    }
    function showOwnerSpendFloat(actor, amount) {
      if (!actor || !actor.el) return;
      if (actor.spendFloat && actor.spendFloat.parentNode) actor.spendFloat.parentNode.removeChild(actor.spendFloat);
      var el = node("span", "int-spend-float");
      el.setAttribute("aria-hidden", "true");
      el.textContent = "- " + ownerWonShortText(amount) + " \uD83D\uDCB5";
      actor.el.append(el);
      actor.spendFloat = el;
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (actor.spendFloat === el) actor.spendFloat = null;
      }, 1800);
    }
    var DINING_THANKS = [
      "잘 먹겠습니다!", "맛있게 먹고 올게요!", "덕분에 오늘 저녁이 기대돼요!",
      "다 같이 맛있는 거 먹고 올게요!", "저희 챙겨 주셔서 감사해요!",
      "덕분에 힘이 나요!", "오늘 회식 정말 기대돼요!", "다 같이 즐겁게 다녀올게요!"
    ];
    function diningArrived(actor, now) {
      if (!actor) return;
      if (floorManager) actor.el.classList.toggle("flip", floorManager.x < actor.x);
      var crew = actors.filter(function (a) {
        return !a.leaving && ["manager", "vice", "staff"].includes(a.kind);
      });
      var advance = actor.advanceDiningFloor;
      actor.advanceDiningFloor = false;
      actor.phase = "dined";
      var lines = DINING_THANKS.slice();
      var round = actor.diningRound = {};
      var intro = crew.length ? 2400 : 3200;
      showVisitLine(actor, DINING_LINE, now, intro);
      showOwnerSpendFloat(actor, ECONOMY.visitBonus);
      actor.nextVisitBeat = now + intro + Math.ceil(crew.length / 3) * 2700;
      // 한 번에 세 명씩 인사하고, 마지막 말풍선이 끝난 뒤에만 다음 층으로 이동한다.
      function respond() {
        if (!dialog.open || mode !== "floor" || floorOwner !== actor || actor.leaving || actor.diningRound !== round) return;
        var group = crew.splice(0, 3).filter(function (a) { return actors.includes(a) && !a.leaving; });
        if (group.length) {
          var time = performance.now();
          actors.forEach(function (a) {
            a.bubble.classList.remove("show");
            a.nextBubble = Math.max(a.nextBubble || 0, time + 2700);
          });
          group.forEach(function (a) {
            if (!lines.length) lines = DINING_THANKS.slice();
            var suffix = lines.splice(Math.floor(Math.random() * lines.length), 1)[0];
            showVisitLine(a, "감사합니다, 사장님! " + suffix, time, 2700);
            a.thanksUntil = a.bubbleUntil;
          });
          actor.nextVisitBeat = time + 2700 * (1 + Math.ceil(crew.length / 3));
          window.setTimeout(respond, 2700);
        } else if (crew.length) {
          respond();
        } else {
          var api = window.SGBQuestStory;
          if (advance && level === 1 && api && typeof api.diningQuestPending === "function"
            && api.diningQuestPending(getBusiness(), 2)) open(2);
        }
      }
      window.setTimeout(respond, intro);
    }
    function walkToManagerForDining(actor) {
      actor.diningRound = null;
      var target = actor.stops && actor.stops.counter ? actor.stops.counter : null;
      if (!target || Math.hypot(actor.x - target.x, actor.y - target.y) < 2.4) {
        if (target) { actor.x = target.x; actor.y = target.y; placeActor(actor, true); }
        diningArrived(actor, performance.now());
        return;
      }
      actor.companion = null;
      moveFloorOwner(actor, target, "dining");
    }

    function stepFloorOwner(actor, dt, now) {
      if (reduceMotion.matches && actor.state === "walk") {
        actor.x = actor.tx;
        actor.y = actor.ty;
      }
      /* 발자국 — 비서가 깊이(y)를 조금 늦게 따라올 때 쓴다.
         60ms마다 또는 눈에 띄게 움직였을 때만 남겨, 목록이 무한정 길어지지 않게 한다. */
      var trail = actor.trail || (actor.trail = []);
      var lastStep = trail.length ? trail[trail.length - 1] : null;
      if (!lastStep || now - lastStep.t >= 60
          || Math.abs(actor.x - lastStep.x) + Math.abs(actor.y - lastStep.y) >= 0.35) {
        trail.push({x: actor.x, y: actor.y, t: now});
        while (trail.length > 2 && now - trail[0].t > 3000) trail.shift();
      }
      /* 바라보는 방향 — 걷는 쪽을 본다(방문 인사·대화 연출에 쓴다). */
      if (actor.state === "walk") {
        var mvx = actor.tx - actor.x;
        var mvy = actor.ty - actor.y;
        var mlen = Math.sqrt(mvx * mvx + mvy * mvy);
        if (mlen > 0.2) { actor.facingX = mvx / mlen; actor.facingY = mvy / mlen; }
      }
      if (actor.menu && !actor.menu.hidden) {
        placeOwnerMenu(actor);
        /* 메뉴가 떠 있는 동안은 매장 순회를 잠시 멈추고 그 자리에 서서 기다린다 */
        if (actor.state === "pause" && !actor.leaving) {
          actor.nextVisitBeat = Math.max(actor.nextVisitBeat, now + 700);
        }
      }
      if (moveActor(actor, dt)) {
        if (actor.visitRoute.length) {
          walkVisitLeg(actor);
          return;
        }
        if (actor.phase === "leaving") {
          fadeOutActor(actor);
          floorOwner = null;
          /* 사장이 나가면 비서도 따라 나간다 */
          if (floorSecretary) { fadeOutActor(floorSecretary); floorSecretary = null; }
          var button = cardsEl.querySelector(".int-floor-actions .primary");
          if (button) {
            button.disabled = false;
            button.classList.toggle("is-visit-pulse", diningTreatOnlyPending(getBusiness()));
          }
          return;
        }
        if (actor.phase === "tap-move") {
          /* 찍은 자리에 도착 — 잠시 그 자리에 서 있다가 자동 순회로 복귀한다 */
          actor.phase = "tour-break";
          actor.nextVisitBeat = now + 3200;
        } else if (actor.phase === "entry" && greetActor) {
          showVisitLine(greetActor, "어서 오세요, 사장님!", now, 1150);
          actor.phase = "greeting";
          actor.nextVisitBeat = now + 1150;
        } else if (actor.phase === "entry") {
          moveFloorOwner(actor, actor.stops.counter, "counter");
        } else if (actor.phase === "counter") {
          showVisitLine(actor, floorManager ? "오늘 매장 상황은 어때요?" : "매장 상태를 둘러볼게요.", now, 1600);
          actor.phase = floorManager ? "report" : "tour-break";
          actor.nextVisitBeat = now + 1600;
        } else if (actor.phase === "dining") {
          diningArrived(actor, now);
        } else if (actor.phase === "approach" && actors.includes(actor.companion)) {
          var kind = actor.companion.kind;
          var lines = VISIT_CHATS[kind];
          actor.conversation = lines[actor.nextConversation[kind] % lines.length];
          actor.nextConversation[kind] += 1;
          actor.el.classList.toggle("flip", actor.companion.x < actor.x);
          showVisitLine(actor, actor.conversation[0], now, 1800);
          actor.phase = "chat-question";
          actor.nextVisitBeat = now + 1800;
        } else {
          pauseFloorTour(actor, now, 1000);
        }
      } else if (actor.state === "pause" && now >= actor.nextVisitBeat) {
        if (actor.phase === "greeting") {
          showVisitLine(actor, "안녕하세요. 점장님께 들를게요.", now, 1350);
          actor.phase = "greeted";
          actor.nextVisitBeat = now + 1350;
        } else if (actor.phase === "greeted") {
          moveFloorOwner(actor, actor.stops.counter, "counter");
        } else if (actor.phase === "report") {
          showVisitLine(floorManager, "사장님, 오늘 운영 상황 보고드릴게요.", now, 3000);
          actor.phase = "reported";
          actor.nextVisitBeat = now + 3000;
        } else if (actor.phase === "chat-question" && actors.includes(actor.companion)) {
          showVisitLine(actor.companion, actor.conversation[1], now, 2300);
          actor.companion.lastOwnerChat = now;
          actor.phase = "chat-answer";
          actor.nextVisitBeat = now + 2300;
        } else if (actor.phase === "chat-question" || actor.phase === "chat-answer") {
          pauseFloorTour(actor, now, 900);
        } else if (actor.phase === "farewell") {
          actor.companion = null;
          moveFloorOwner(actor, actor.stops.entry, "leaving");
        } else if (actor.phase === "reported" || actor.phase === "tour-break" || actor.phase === "dined") {
          actor.phase = "tour-break";
          tourFloor(actor, now);
        }
      }
      stepBubble(actor, now);
    }

    function appendFoot(store) {
      if (!store?.shop) return;
      var foot = node("div", "int-foot int-floor-actions");
      var interiorButton = node("button", "int-btn", "인테리어");
      interiorButton.type = "button";
      interiorButton.addEventListener("click", function () { openInteriorPicker(store); });
      var visit = node("button", "int-btn primary", floorOwner ? "사장실로 돌아가기" : "영업점 내방");
      visit.type = "button";
      /* 2026-12-25 현민 님 — s2-6 '직원들에게 회식비 지급하기'만 남았을 때 2층 매장의 [영업점 내방] 이 깜빡인다. */
      var diningHint = !floorOwner && diningTreatOnlyPending(getBusiness());
      if (diningHint) visit.classList.add("is-visit-pulse");
      visit.addEventListener("click", function () {
        visit.classList.remove("is-visit-pulse");
        if (floorOwner) {
          sendFloorOwnerHome(floorOwner);
        } else {
          showFloorOwner(false);
          visit.textContent = "사장실로 돌아가기";
        }
        stageEl.scrollIntoView({block: "nearest"});
      });
      var note = node("span", "int-visit-note");
      note.setAttribute("role", "status");
      foot.append(interiorButton, visit, note);
      cardsEl.append(foot);
      /* 2026-12-25 현민 님 — 깜빡이는 [영업점 내방] 버튼이 바로 보이게 살짝 내려 맞춘다. */
      if (diningHint) {
        window.requestAnimationFrame(function () {
          if (visit.isConnected) visit.scrollIntoView({ block: "center" });
        });
      }
    }

    /* 점장·직원 배치 화면은 기존 betaPanel을 쓴다. 그 패널이 닫히면 이 층으로 돌아온다. */
    function goStaffPanel(key, floorLevel) {
      pendingFloor = floorLevel;
      goingToPanel = true;
      if (dialog.open) dialog.close();
      openPanel(key);
    }

    /* ---------- 건물주 사무실 ---------- */
    /* ---------- 비서 (사장실 상주) ----------
       business.secretary = {name, kind:"general"|"normal", sprite}
       · 장수(general)는 assets/sd/{이름}.webp SD로, 일반인(normal)은 ambient 파일명이나
         SD 경로를 그대로 써서 무대에 세운다.
       · 예전 저장본처럼 값이 문자열이거나 필드가 없어도 오류 없이 읽힌다. */
    function characterOf(name) {
      for (var i = 0; i < CHARACTERS.length; i += 1) {
        if (CHARACTERS[i].name === name) return CHARACTERS[i];
      }
      return null;
    }

    /* 일반인 후보 풀 — 직원 채용(management.js)과 같은 목록을 쓴다. */
    var normalPoolCache = null;
    function normalPeople() {
      if (normalPoolCache) return normalPoolCache;
      var out = [];
      var seen = {};
      function add(entry) {
        if (!entry || !entry.name || seen[entry.name]) return;
        seen[entry.name] = 1;
        out.push(entry);
      }
      var peds = (window.SGBPed && Array.isArray(window.SGBPed.characters)) ? window.SGBPed.characters : [];
      peds.forEach(function (person) {
        add({
          name: person.name,
          job: person.job || "",
          portrait: person.portraitImage || "",
          tag: person.tag || "일반인",
          sprite: person.sprite || "",
          image: person.sprite ? "assets/ambient/" + person.sprite : "",
          lines: Array.isArray(person.lines) ? person.lines : null
        });
      });
      [
        (typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : null),
        (typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : (window.PROMO_GIRLS || null)),
        (typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : (window.STUDENT_GIRLS || null)),
        window.CITIZENS_EXTRA || null
      ].forEach(function (pool) {
        if (!Array.isArray(pool)) return;
        pool.forEach(function (person) {
          if (!person || !person.name) return;
          if (person.eventGroup && person.eventGroup !== "일반인") return;
          var sd = person.sdImage || person.portraitImage || "";
          add({
            name: person.name,
            job: person.job || person.subCategory || "",
            tag: person.eventGroup || person.subCategory || "일반인",
            sprite: sd,
            portrait: person.portraitImage || "",
            image: sd,
            lines: null
          });
        });
      });
      normalPoolCache = out;
      return out;
    }

    function normalPersonOf(nameOrSprite) {
      var key = String(nameOrSprite || "");
      if (!key) return null;
      var file = key.split("/").pop();
      var pool = normalPeople();
      for (var i = 0; i < pool.length; i += 1) if (pool[i].name === key) return pool[i];
      for (var j = 0; j < pool.length; j += 1) {
        if (pool[j].sprite && pool[j].sprite.split("/").pop() === file) return pool[j];
      }
      return null;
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
      if (kind === "normal" && !sprite) {
        var found = normalPersonOf(name);
        if (found) sprite = found.sprite;
      }
      if (kind === "normal" && !sprite) return null;
      if (typeof raw === "string" || raw.kind !== kind || raw.name !== name) {
        business.secretary = {name: name, kind: kind, sprite: sprite};
      }
      return {name: name, kind: kind, sprite: sprite};
    }

    function secretarySpritePath(sec) {
      if (!sec) return randomCitizenSprite();
      if (sec.kind === "general") return sdPath(sec.name);
      var path = String(sec.sprite || "");
      if (!path) {
        var found = normalPersonOf(sec.name);
        path = found ? found.sprite : "";
      }
      if (!path) return randomCitizenSprite();
      return /^(assets\/|https?:|data:)/.test(path) ? path : "assets/ambient/" + path;
    }

    /* 카드 얼굴 — 장수는 초상(assets/{이름}.webp), 일반인은 SD/스프라이트를 그대로 */
    function secretaryPortrait(sec) {
      if (!sec) return "";
      if (sec.kind === "general") return portraitPath(sec.name) || sdPath(sec.name);
      return secretarySpritePath(sec);
    }

    function secretaryDesc(sec) {
      if (!sec) return "";
      if (sec.kind === "general") {
        var person = characterOf(sec.name);
        return person ? roleText(person.role) + " · " + person.faction + " 세력" : "장수 비서";
      }
      var normal = normalPersonOf(sec.sprite) || normalPersonOf(sec.name);
      if (!normal) return "일반인 비서 · 사장실 보좌 중";
      return [normal.job, normal.tag].filter(Boolean).join(" · ") || "일반인 비서";
    }

    function bindSecretarySales(el, sec) {
      el.setAttribute("data-secretary-sales", "");
      el.classList.add("is-tappable");
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", sec.name + " 비서 · 매출 요약 보기");
      el.style.pointerEvents = "auto";
      el.style.cursor = "pointer";
      function show(event) {
        if (mode !== "office" || !dialog.open || readSecretary(getBusiness())?.name !== sec.name) return;
        event.stopPropagation();
        event.preventDefault();
        /* 2027-01-01 (tax-sec-pulse-0101) — 비서를 눌러 결재서(세금 내역서)를 열면 '누르세요' 안내를 끄고,
           세금 내역서를 확인한 것으로 기록한다(5장 5화 「세금 내역서 확인하기」 — 자동 이체여도 완료). */
        clearSecretaryNudge();
        noteTaxStatementViewed();
        const card = node("dialog", "secretary-sales ss-doc");
        card.setAttribute("aria-label", sec.name + " 비서 · 월간 지출 결재서");
        const header = node("div", "ss-heading");
        const dismiss = node("button", "ss-close", "×");
        dismiss.type = "button";
        dismiss.setAttribute("aria-label", "정산 닫기");
        dismiss.addEventListener("click", () => card.close());
        const heading = node("div", "doc-title");
        const period = node("small");
        heading.append(period, node("strong", "", "월간 지출 결재서"));
        const sign = node("div", "doc-sign");
        const seal = node("b", "doc-seal");
        sign.append(node("span", "", "기안 · 비서"), node("span", "", "결재 · 사장"),
          node("b", "", sec.name), seal);
        header.append(heading, sign, dismiss);
        const body = node("div", "doc-body");
        const ledger = node("section", "doc-ledger");
        ledger.append(node("strong", "", "01   월간 손익"));
        body.append(ledger);
        card.append(header, body);
        function action(kind, label) {
          const btn = node("button", "ss-pay", label);
          btn.type = "button";
          btn.addEventListener("click", () => {
            const b = getBusiness();
            /* 세금 줄은 매출이 늘 때마다 예상 소득세가 몇 원씩 올라 1초 전 숫자와 어긋나기 쉽다.
               누르는 순간의 금액으로 다시 맞춰 납부한다 — 버튼에 적힌 금액과 실제로 나가는 돈은 같다. */
            const summary = secretarySummary(b);
            const amount = settleSecretary(b, kind, summary.month, summary[kind === "management" ? "managementDue" : kind]);
            if (amount) onChange();
            refreshSales();
            note.textContent = amount ? formatWon(amount) + " 납부 완료" : "잔액과 납부액을 확인해 주세요";
          });
          return btn;
        }
        const management = action("management", "납부");
        const tax = action("tax", "납부");
        /* 2026-12-29 (qpulse-1229) — 5장 s5-4 '세금 정산서' 진행 중: 결재서의 세금 [납부] 버튼 펄스. */
        if (questPulse("s5-4")) tax.classList.add("is-qpulse");
        const pay = action("pay", "지급");
        const ad = action("ad", "납부");
        const all = action("all", "한 번에 납부");
        /* ── 내역확인 (현민 님 2026-12-14) ──────────────────────────────
           "삼국지어플 비서눌렀을때 내야될 금액 옆에 완료 옆에 내역확인 버튼 만들어줄래?"
           납부·지급 버튼 바로 옆에 붙여, 각 줄의 속을 따로 펼쳐 보는 작은 창을 연다.
           낸 뒤에도(완료·없음) 그대로 눌러 볼 수 있다. */
        let detailCard = null;
        function detailButton(kind, label) {
          const btn = node("button", "ss-pay ss-detail-open", "내역확인");
          btn.type = "button";
          btn.dataset.detail = kind;
          btn.setAttribute("aria-label", label + " 내역확인");
          btn.addEventListener("click", () => openDetail(kind, label, btn));
          return btn;
        }
        const managementDetail = detailButton("management", "관리비");
        /* 2026-12-26 현민 님 — 텃밭 관리비는 심을 때 이미 낸 돈이라 납부 버튼 없이 내역확인만 둔다. */
        const gardenDetail = detailButton("garden", "텃밭 관리비");
        const taxDetail = detailButton("tax", "세금·공과금");
        const wageDetail = detailButton("wage", "월급");
        const adDetail = detailButton("ad", "광고료");
        function payPair(kind, payBtn, viewBtn) {
          const box = node("div", "ss-btns");
          box.dataset.kind = kind;
          box.append(payBtn, viewBtn);
          return box;
        }
        /* 줄 순서 — 2026-12-14 현민 님 "세금내역에서 관리비만 제일위칸에 빼줄래?" →
           "관리비 매출내역 아래로 내려줘". 관리비는 세금·공과금에서 떼어 매출 바로 아래 줄에 둔다.
           (관리비 + 세금 합계는 예전 한 줄 금액과 같다 — 돈이 달라지지 않는다) */
        const rowDefs = [
          {label: "매출", cls: "is-revenue"},
          {label: "관리비", kind: "management", pay: management, view: managementDetail},
          {label: "텃밭 관리비", kind: "garden", view: gardenDetail},
          {label: "세금·공과금", kind: "tax", pay: tax, view: taxDetail},
          {label: "월급", kind: "wage", pay: pay, view: wageDetail},
          {label: "광고료", kind: "ad", pay: ad, view: adDetail},
          {label: "순이익", cls: "is-net"},
        ];
        const fields = rowDefs.map(def => {
          const row = node("div", def.cls ? "ss-row " + def.cls : "ss-row");
          const value = node("b");
          row.append(node("span", "", def.label), value);
          if (def.pay) row.append(payPair(def.kind, def.pay, def.view));
          else if (def.view) {
            const box = node("div", "ss-btns");
            box.dataset.kind = def.kind;
            box.append(def.view);
            row.append(box);
          }
          ledger.append(row);
          return value;
        });
        /* 그 줄의 상세 창 — 비서 창 위에 한 장 더 띄운다(닫으면 비서 창으로 돌아온다). */
        function openDetail(kind, label, from) {
          if (detailCard) { detailCard.close(); detailCard = null; }
          const b = getBusiness();
          /* 2027-01-01 (tax-sec-pulse-0101) — 「세금·공과금 내역」을 펼쳐 봐도 세금 내역서 확인으로 기록. */
          if (kind === "tax") { clearSecretaryNudge(); noteTaxStatementViewed(b); }
          const title = {management: "관리비 내역", garden: "텃밭 관리비 내역", tax: "세금·공과금 내역", wage: "월급 내역", ad: "광고료 내역"}[kind] || "내역";
          const sheet = node("dialog", "secretary-sales ss-detail");
          sheet.setAttribute("data-secretary-sales", "");
          sheet.setAttribute("aria-label", label + " " + title);
          const head = node("div", "ss-heading");
          const dismiss = node("button", "ss-close", "×");
          dismiss.type = "button";
          dismiss.setAttribute("aria-label", title + " 닫기");
          dismiss.addEventListener("click", () => sheet.close());
          head.append(node("strong", "", title), dismiss);
          sheet.append(head);
          function line(name, note, amount, badge, tone) {
            const row = node("div", "ds-row");
            const left = node("div", "ds-name");
            left.append(node("b", "", name));
            if (note) left.append(node("small", "", note));
            const right = node("div", "ds-right");
            if (badge) right.append(node("span", "ds-badge " + (tone || "") , badge));
            right.append(node("b", "", formatWon(amount)));
            row.append(left, right);
            return row;
          }
          function total(label, amount) {
            const row = node("div", "ds-total");
            row.append(node("span", "", label), node("b", "", formatWon(amount)));
            return row;
          }
          function foot(text) {
            return node("p", "ds-foot", text);
          }
          function stampText(at) {
            const date = new Date(Number(at) || Date.now());
            const two = value => String(value).padStart(2, "0");
            return (date.getMonth() + 1) + "/" + date.getDate() + " " + two(date.getHours()) + ":" + two(date.getMinutes());
          }
          if (kind === "management") {
            const d = managementDetailOf(b);
            sheet.append(node("p", "ds-sub", d.monthLabel + " · "
              + (d.settled ? (d.viaTax ? "납부 완료 · 세금과 함께 정산" : "납부 완료 · " + stampText(d.at)) : "아직 내지 않았습니다 · 미납")));
            for (const row of d.rows) sheet.append(line(row.name, row.note, row.amount));
            sheet.append(total("관리비 합계", d.total));
            sheet.append(foot(d.settled
              ? (d.viaTax ? "세금·공과금을 한 번에 낼 때 관리비도 함께 낸 달입니다"
                : "낸 뒤 현금 " + formatWon(d.cashBefore) + " → " + formatWon(d.cashAfter))
              : "납부 기한 " + monthDayLabel(d.due) + " · 건물 공용부 청소·경비를 층수로 나누어 잡은 금액"));
          } else if (kind === "garden") {
            /* 2026-12-26 현민 님 — 비서 정산창 「월간 지출 결재서」의 지출 내역에 텃밭 관리비 줄.
               이번 달 텃밭에 씨를 뿌릴 때 낸 씨앗값 합계(심을 때 이미 낸 돈 — 다시 낼 금액은 없다). */
            const d = gardenCostDetailOf(b);
            sheet.append(node("p", "ds-sub", d.monthLabel + " · 이번 달 텃밭에 뿌린 씨앗값"));
            if (d.rows.length) {
              for (const row of d.rows) {
                const note = row.unit ? "씨앗 " + formatWon(row.unit) + " × " + row.count + "번" : "그 밖의 씨앗값";
                sheet.append(line(row.name, note, row.amount));
              }
            } else {
              sheet.append(node("p", "ds-foot", "이번 달에 텃밭에 뿌린 씨앗이 없습니다."));
            }
            sheet.append(total("텃밭 관리비 합계", d.total));
            sheet.append(foot("이번 달 텃밭에 뿌린 씨앗값 · 심을 때 이미 낸 돈이라 다시 낼 금액은 없습니다"
              + (d.count ? " (총 " + d.count + "번 심음)" : "")));
          } else if (kind === "tax") {
            const d = taxDetailOf(b);
            sheet.append(node("p", "ds-sub", d.monthLabel + " · "
              + (d.settled ? "정산 완료 · " + stampText(d.at) : "아직 내지 않았습니다 · 미납")));
            for (const row of d.rows) sheet.append(line(row.name, row.note, row.amount));
            sheet.append(total(d.rows.length + "항목 합계", d.total));
            const taxFoot = (d.settled
              ? "정산한 뒤 현금 " + formatWon(d.cashBefore) + " → " + formatWon(d.cashAfter)
              : "납부 기한 · 전기·수도 " + monthDayLabel(d.dueUtility)
                + " · 소득세 " + monthDayLabel(d.dueTax) + " (소득세는 지금까지 매출로 잡은 예상액)")
              + "\n관리비 " + formatWon(d.management) + "은 매출 아래 칸에서 따로 냅니다"
              + (d.managementSettled ? " (이번 달은 이미 냈습니다)" : "");
            sheet.append(foot(taxFoot));
          } else if (kind === "wage") {
            const d = wageDetailOf(b);
            sheet.append(node("p", "ds-sub", d.monthLabel + " · 급여 대상 " + d.rows.length + "명 · "
              + (d.dueTotal ? "미지급 " + (d.rows.length - d.paidCount) + "명" : "모두 지급 완료")));
            if (!d.rows.length) sheet.append(node("p", "ds-foot", "이번 달 월급을 받을 사람이 없습니다."));
            for (const row of d.rows) {
              sheet.append(line(row.name, row.rank, row.amount,
                row.paid ? "지급 완료" : "미지급", row.paid ? "is-paid" : "is-due"));
            }
            sheet.append(total(d.rows.length + "명 합계", d.total));
            sheet.append(foot("지급 완료 " + formatWon(d.paidTotal) + " · 미지급 " + formatWon(d.dueTotal)
              + (d.dueTotal ? "\n비서 창의 「지급」을 누르면 미지급분을 한 번에 냅니다" : "")));
          } else {
            const d = adDetailOf(b);
            sheet.append(node("p", "ds-sub", d.monthLabel + " · 광고 모델과 결제한 광고비"));
            sheet.append(node("h4", "", "모델 월 광고료"));
            if (d.model) {
              sheet.append(line(d.model.name, "계약 중인 광고 모델 · 월 광고료", d.model.cost,
                d.model.paid ? "납부 완료" : "미납", d.model.paid ? "is-paid" : "is-due"));
            }
            if (d.carried) {
              sheet.append(line("해지한 모델의 남은 광고료", "계약을 해지할 때 남아 있던 그 달 몫",
                d.carried, "미납", "is-due"));
            }
            if (!d.model && !d.carried) {
              sheet.append(node("p", "ds-foot", "이번 달에 낼 모델 월 광고료가 없습니다."));
            }
            sheet.append(node("h4", "", "이번 달 결제한 광고비"));
            if (d.items.length) {
              for (const item of d.items) {
                const note = item.kind === "campaign" ? "1회 협찬비 결제"
                  : item.kind === "model" ? "월 광고료 결제"
                  : item.kind === "etc" ? "이전에 결제한 광고비 합계" : "결제 완료";
                sheet.append(line(item.label, note, item.amount, "결제 완료", "is-paid"));
              }
            } else {
              sheet.append(node("p", "ds-foot", "이번 달에 결제한 광고비가 없습니다."));
            }
            sheet.append(total("이번 달 총 광고비", d.total));
            sheet.append(foot("결제 완료 " + formatWon(d.paidTotal) + " · 미납 " + formatWon(d.modelDue + d.carried)
              + "\n모델 월 광고료는 섭외한 달 바로 결제되고, 다음 달부터는 비서에게 「납부」로 냅니다. 1회 협찬비는 별도입니다."));
          }
          const close = node("button", "ss-pay", "닫기");
          close.type = "button";
          close.addEventListener("click", () => sheet.close());
          sheet.append(close);
          document.body.append(sheet);
          sheet.showModal();
          detailCard = sheet;
          sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
          sheet.addEventListener("close", () => {
            if (detailCard === sheet) detailCard = null;
            sheet.remove();
            if (from && document.contains(from)) from.focus();
          }, {once: true});
        }
        const note = node("small", "ss-note");
        note.setAttribute("role", "status");
        const autoStatus = node("div", "ss-auto-status");
        autoStatus.setAttribute("role", "status");
        const buttons = node("div", "ss-payment-actions");
        const auto = node("button", "ss-pay ss-auto", "자동 납부");
        auto.type = "button";
        auto.addEventListener("click", () => {
          const b = getBusiness();
          b.secretaryAutoPay = !b.secretaryAutoPay;
          if (b.secretaryAutoPay) {
            delete b.secretaryAutoMonth;
            runSecretaryAutoPay(b);
          }
          onChange();
          refreshSales();
        });
        buttons.append(auto, all);
        /* 2027-01-01 (bill-sec-btn-0101) 현민 님 — "자동납부 납부완료 버튼 위아래 크기 좀 줄여주고
           그아래 비서 교체 버튼 하나 만들어줘". 결재서를 닫고 사무실의 기존 비서 선택 시트를 바로 연다. */
        const swap = node("button", "ss-sec-swap", "비서 교체");
        swap.type = "button";
        swap.setAttribute("aria-label", "비서 교체 · 사무실 비서 선택 열기");
        swap.addEventListener("click", () => {
          card.close();
          openSecretaryPicker();
        });
        const bankPanel = node("section", "ss-bank");
        bankPanel.append(node("strong", "", "02   은행 거래 및 상환"));
        const bankRows = [
          ["savings", "맡긴 돈 · 예금"], ["balance", "빌린 돈 · 이자 포함"],
          ["annual", "예상 연이자"], ["monthly", "예상 월이자"],
          ["accrued", "쌓인 이자"], ["installment", "월 상환 원금"], ["due", "이번 납부액"]
        ].map(([key, label]) => {
          const row = node("div", "ss-row" + (key === "due" ? " is-net" : ""));
          const title = node("span", "", label);
          const value = node("b");
          row.append(title, value);
          bankPanel.append(row);
          return {key, title, value};
        });
        const bankHelp = node("small");
        bankPanel.append(bankHelp);
        body.append(bankPanel);
        const footer = node("footer", "doc-foot");
        footer.append(autoStatus, buttons, note, swap);
        card.append(footer);
        function refreshSales() {
          const b = getBusiness();
          normalizeSalesHistory(b);
          const m = secretarySummary(b);
          period.textContent = "경영지원실  /  " + m.month.replace("-", "년 ") + "월";
          seal.textContent = m.all ? "대기" : "완료";
          seal.classList.toggle("signed", !m.all);
          const loan = m.bank;
          for (const {key, title, value} of bankRows) {
            const upcoming = key === "installment" && !loan.due && loan.balance;
            if (key === "installment") title.textContent = upcoming ? "다음 달 상환 원금" : "납부할 원금";
            value.textContent = formatWon(upcoming ? loan.next : loan[key]);
          }
          bankHelp.textContent = loan.balance
            ? "예상 이자는 현재 잔액을 갚지 않을 때의 30일·360일 복리 기준입니다. 30일마다 원금 1/12과 쌓인 이자가 전체·자동 납부에 포함됩니다."
            : "현재 갚을 대출이 없습니다.";
          const enabled = Boolean(b.secretaryAutoPay);
          const message = enabled ? "자동납부 중입니다" : "";
          if (autoStatus.textContent !== message) autoStatus.textContent = message;
          auto.textContent = enabled ? "자동 납부 취소" : "자동 납부";
          auto.setAttribute("aria-pressed", String(enabled));
          [m.revenue, m.management, m.garden, m.costOnly, m.salary, m.advertising, m.net].forEach((v, i) => {
            fields[i].textContent = formatWon(v);
          });
          fields[6].style.color = m.net < 0 ? "#a32d21" : "#127050";
          for (const [btn, amount, label, done] of [
            [management, m.managementDue, "납부", "완료"],
            [tax, m.tax, "납부", "완료"], [pay, m.pay, "지급", m.salary ? "완료" : "없음"],
            [ad, m.ad, "납부", m.advertising ? "완료" : "없음"],
            [all, m.all, "결재 후 전체 납부\n" + formatWon(m.all), "납부 완료"]
          ]) {
            btn.dataset.month = m.month;
            btn.dataset.due = String(amount);
            btn.textContent = amount ? label : done;
            btn.disabled = !amount || b.cash < amount;
          }
          management.setAttribute("aria-label", "관리비 " + management.textContent + " " + formatWon(m.managementDue));
          tax.setAttribute("aria-label", "세금·공과금 " + tax.textContent + " " + formatWon(m.tax));
          ad.setAttribute("aria-label", "광고료 " + ad.textContent + " " + formatWon(m.ad));
          pay.setAttribute("aria-label", "월급 " + pay.textContent + " " + formatWon(m.pay));
          note.textContent = m.all > b.cash ? formatWon(m.all - b.cash) + " 부족" : "";
          /* 2027-01-01 (tax-sec-pulse-0101) — 세금 정산이 끝났거나 조건이 채워지면 깜빡임·'누르세요'를 끈다. */
          if (secretaryNudgeOn && !taxStatementPending(b)) clearSecretaryNudge();
        }
        refreshSales();
        document.body.append(card);
        card.showModal();
        const clock = window.setInterval(refreshSales, 1000);
        const hide = () => card.close();
        dialog.addEventListener("close", hide);
        card.addEventListener("click", e => { if (e.target !== card) return;
          const r = card.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide(); });
        card.addEventListener("close", () => {
          window.clearInterval(clock);
          dialog.removeEventListener("close", hide);
          if (detailCard) { const open = detailCard; detailCard = null; open.close(); }
          card.remove();
        }, {once:true});
      }
      el.addEventListener("click", show);
      el.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") show(e);
      });
    }

    /* ---------- 2027-01-01 (tax-sec-pulse-0101) 비서 캐릭터 「누르세요」 깜빡임 ----------
       5장 5화 '세금 정산서'의 「세금 내역서 확인하기」(taxPaid) 조건이 아직 남았는지 — quest-story.js 가 판정한다. */
    function taxStatementPending(business) {
      try {
        return Boolean(business && window.SGBQuestStory && typeof window.SGBQuestStory.taxStatementPending === "function"
          && window.SGBQuestStory.taxStatementPending(business));
      } catch (e) { return false; }
    }
    /* 비서 결재서(월간 지출 결재서)나 세금 내역서(영수증)를 열어 확인함을 기록한다.
       정산(수동·자동 이체)이 아닌 "확인"만으로도 조건이 채워지게 하는 기록이다. */
    function noteTaxStatementViewed(businessArg) {
      try {
        var b = businessArg || getBusiness();
        if (b && window.SGBQuestStory && typeof window.SGBQuestStory.note === "function"
          && window.SGBQuestStory.note("taxView", b)) onChange();
      } catch (e) { /* 기록 실패는 다음에 다시 */ }
    }
    function clearSecretaryNudge() {
      secretaryNudgeOn = false;
      var actor = secretaryNudgeActor;
      secretaryNudgeActor = null;
      if (!actor || !actor.el) return;
      actor.el.classList.remove("is-sec-nudge");
      actor.el.removeAttribute("data-qpulse");
      var badge = actor.el.querySelector(".ia-nudge");
      if (badge) badge.remove();
    }
    function applySecretaryNudge(actor) {
      if (!actor || !actor.el) return;
      if (secretaryNudgeActor && secretaryNudgeActor !== actor) clearSecretaryNudge();
      secretaryNudgeOn = true;
      secretaryNudgeActor = actor;
      actor.el.classList.add("is-sec-nudge");
      actor.el.setAttribute("data-qpulse", "tax-sec");
      if (!actor.el.querySelector(".ia-nudge")) {
        /* 머리 위 가운데 — 아주 작은 알약 꼬리표. 누르면 비서 클릭으로 이어진다(pointer-events: auto). */
        var badge = node("span", "ia-nudge", "누르세요");
        badge.setAttribute("aria-hidden", "true");
        actor.el.append(badge);
      }
    }

    function spawnSecretary(sec) {
      if (!figuresEl || !sec) return null;
      var actor = addActor("secretary", OFFICE.secretaryZone, {
        src: secretarySpritePath(sec),
        base: 25,
        x: OFFICE.door.x,
        y: OFFICE.door.y,
        sd: sec.kind === "general",
        label: "비서 · " + sec.name,
        accessory: sec.name,
        lines: SECRETARY_LINES.slice()
      });
      actor.secretaryName = sec.name;
      markRank(actor.el, sec.name);
      bindSecretarySales(actor.el, sec);
      /* 2027-01-01 (tax-sec-pulse-0101) — 「세금 내역서 확인하기」로 들어온 사무실이면 비서에게 깜빡임 + '누르세요' */
      if (secretaryNudgeOn && taxStatementPending(getBusiness())) applySecretaryNudge(actor);
      actor.speed = rand(7.4, 9.2);
      actor.pauseRange = [2400, 5200];
      /* 문으로 들어와 테이블 앞 자리로 걸어간다 */
      actor.tx = OFFICE.secretarySpot.x;
      actor.ty = OFFICE.secretarySpot.y;
      startWalk(actor);
      return actor;
    }

    /* ---------- 내 옷장 옷걸이 (현민 님 2026-12-05) ----------
       "옷걸이 저기 창문 캐비넷 옆에 길죽하게 위로 옷한두개 만 걸수 있는 옷걸이로 하"
       "누르면 내 옷장 버튼 나오기 하고 싶었는데"
       · 모양: 가로 봉 행거가 아니라 위로 길쭉한 세로 코트 스탠드.
         기둥 하나 + 상단 황동 구슬 꼭지 + 바닥 세 발 받침, 옷을 거는 황동 갈고리 셋.
         옷은 두 벌만 높이를 달리해 건다(가로 봉 없음). 2026-12-06 "제일 위 말고
         둘째칸에 코트 셋째 칸에 정장" — 맨 위 가지는 비워 둔다.
       · 자리: 왼쪽 책장 오른쪽, 창가 서류 캐비닛 바로 옆 — 창을 등지고 선다.
         회의 테이블·의자·소파·비서 동선은 건드리지 않는다.
       · 재질: 기둥·다리는 짙은 호두색 원목, 꼭지·갈고리는 황동.
         창가에서 드는 빛(왼쪽)에 맞춰 왼쪽에 하이라이트, 그림자는 오른쪽 아래로.
       · 걸린 옷은 새로 그리지 않고 사장 생성 화면의 상의 조각을 쓴다.
         2026-12-05: 옷이 너무 작고 턱·목 살색이 비친다는 지적으로
         (1) 옷깃~밑단까지만 잘라 1.5배 크게 걸고,
         (2) 목·턱 살색만 지운 파생 그림(assets/interiors/props/hang-*.webp)을 쓴다.
         원본 assets/create/parts/cut/t/top_*.webp 는 그대로 둔다. */
    /* 걸린 옷 두 벌 (2026-12-06 현민 님 "하나는 코트, 하나는 와이셔츠랑 정장 한 벌,
       길쭉하게, 지금 잘려 있는 것 같아"):
       캐릭터 상의를 잘라 쓰던 방식을 그만두고, 행거에 길게 걸린 옷을 SVG로 그렸다.
       (잘림 없이 온전하고, 위아래로 길쭉한 비율을 그대로 쓸 수 있다)
       · icr-c1 = 코트(카멜 트렌치) · icr-c2 = 와이셔츠+정장 재킷 한 벌 */
    var RACK_CLOTHES = [
      {art: "hang-coat",       cls: "icr-c1"},
      {art: "hang-shirt-suit", cls: "icr-c2"}
    ];
    /* 옥상 사무실 단계별 행거 그림 (2027-01-01 현민 님 — "싸구려 옷걸이 하나 만들어줘",
       "여기는 옷 이동해주고 옥탑 보단 좋게").
       1 옥탑방 = 싸구려 1단 간이 철제 파이프 행거 · 2 사무실 = 호두나무+매트블랙 모던 행거.
       3 사장실은 예전 세로 코트 스탠드 그대로라 여기에 없다. */
    var RACK_ART = {
      1: "assets/interiors/props/rack-cheap.webp?v=rooftop-rack-0101",
      2: "assets/interiors/props/rack-modern.webp?v=rooftop-rack-0101"
    };

    function buildClosetRack(level) {
      var rack = node("button", "int-closet");
      rack.type = "button";
      rack.setAttribute("aria-label", "옷걸이 · 내 옷장 열기");
      rack.title = "옷걸이 · 내 옷장";
      rack.append(node("span", "icr-shadow"));
      var frame = node("span", "icr-frame");
      frame.setAttribute("aria-hidden", "true");
      /* 세 발 받침 → 기둥 → 상단 황동 꼭지 → 옷을 거는 황동 갈고리 세 개(맨 위는 빈 칸) */
      frame.append(node("i", "icr-foot icr-foot-l"), node("i", "icr-foot icr-foot-r"),
        node("i", "icr-foot icr-foot-m"), node("i", "icr-hub"),
        node("i", "icr-pole"), node("i", "icr-cap"),
        node("i", "icr-hook icr-hook-1"), node("i", "icr-hook icr-hook-2"),
        node("i", "icr-hook icr-hook-3"));
      rack.append(frame);
      /* 1·2단계는 CSS 스탠드(.icr-frame) 대신 행거 그림 한 장 — 옷은 그 위(가로 봉)에 건다 */
      var rackArt = RACK_ART[level];
      if (rackArt) {
        var rackImg = document.createElement("img");
        rackImg.className = "icr-rackart";
        rackImg.src = rackArt;
        rackImg.alt = "";
        rackImg.draggable = false;
        rackImg.decoding = "async";
        rackImg.setAttribute("aria-hidden", "true");
        rack.append(rackImg);
      }
      RACK_CLOTHES.forEach(function (item) {
        var cloth = node("span", "icr-cloth " + item.cls);
        cloth.setAttribute("aria-hidden", "true");
        /* 나무 옷걸이 — 어깨를 받치는 막대와 황동 고리(옷 뒤에 걸린다) */
        var hang = node("span", "icr-hang");
        hang.append(node("i", "icr-hang-bar"), node("i", "icr-hang-hook"));
        var img = document.createElement("img");
        img.className = "icr-art";
        img.src = "assets/interiors/props/" + item.art + ".svg";
        img.alt = "";
        img.draggable = false;
        cloth.append(hang, img);
        rack.append(cloth);
      });
      rack.addEventListener("click", function (event) {
        /* 무대의 다른 인물·바닥 클릭으로 번지지 않게 */
        event.stopPropagation();
        openPanel("closet");
      });
      return rack;
    }

    function officeVisitorPool(business) {
      var pool = [];
      business.floors.forEach(function (floor, index) {
        if (!floor || !floor.shop) return;
        if (floor.manager) pool.push({name: floor.manager, role: "manager", level: index + 1});
        if (viceManagerOf(floor)) pool.push({name: viceManagerOf(floor), role: "vice", level: index + 1});
      });
      /* 비서가 없고 어느 층에도 점장이 없으면 기본 비서 두 명이 보고하러 올라온다 */
      if (!pool.length && !readSecretary(business)) {
        pool.push({name: "순욱", role: "secretary", level: 0});
        pool.push({name: "강유", role: "secretary", level: 0});
      }
      return pool;
    }

    function buildOfficeNameplate() {
      var el = node("div", "int-office-nameplate");
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("data-office-nameplate", OFFICE_NAMEPLATE.sku);
      el.style.left = OFFICE_NAMEPLATE.x + "%";
      el.style.bottom = (100 - OFFICE_NAMEPLATE.y) + "%";
      el.style.width = OFFICE_NAMEPLATE.w + "%";
      el.style.zIndex = String(OFFICE_NAMEPLATE.z);
      var img = document.createElement("img");
      img.src = OFFICE_NAMEPLATE.image;
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      el.append(img);
      return el;
    }

    /* 사장 명패를 샀는가 — 상점(management.js)의 iap.purchases 와 같은 저장칸을 본다. */
    function ownsOfficeNameplate(business) {
      if (typeof iapOwns === "function") return iapOwns(business, OFFICE_NAMEPLATE.sku);
      var list = business && business.iap && Array.isArray(business.iap.purchases) ? business.iap.purchases : [];
      return list.indexOf(OFFICE_NAMEPLATE.sku) >= 0;
    }

    /* ── 옥상 사무실 책상 위 주인공 커피 (2027-01-01 현민 님) ──────────────
       기존 주인공 착용 시스템(state.char.drink)을 그대로 따른다 — 여러 잔을 샀어도
       지금 들고 있는 한 잔만 보인다. 미착용("")이거나 잠긴(미보유) 컵이면 놓지 않는다. */
    function officeCoffeeSlot(business, player) {
      var cfg = player && player.char ? player.char : null;
      var item = cfg && typeof cfg.drink === "string" ? cfg.drink : "";
      if (!item) return null;
      var acc = window.SGBAccessories || null;
      var slot = acc && typeof acc.drinkOf === "function" ? acc.drinkOf(item) : null;
      if (!slot) return null;
      var unlocked = acc && typeof acc.isUnlocked === "function"
        ? acc.isUnlocked(business, slot.item)
        : (typeof iapOwns === "function" ? iapOwns(business, slot.sku) : true);
      return unlocked ? slot : null;
    }

    function buildOfficeCoffee(slot) {
      var el = node("div", "int-office-coffee");
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("data-office-coffee", slot.item);
      var h = (Number(slot.heightPct) || 15.5) * OFFICE_COFFEE.scale;
      var ar = Number(slot.aspect) || 0.5;
      var w = h * ar * (2 / 3);
      el.style.left = (OFFICE_COFFEE.left + w / 2).toFixed(2) + "%";
      el.style.bottom = (100 - OFFICE_COFFEE.bottom).toFixed(2) + "%";
      el.style.height = h.toFixed(2) + "%";
      el.style.width = w.toFixed(2) + "%";
      el.style.zIndex = String(OFFICE_COFFEE.z);
      var img = document.createElement("img");
      img.src = slot.image;
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      el.append(img);
      if (slot.steam) {
        /* 뚜껑 없는 머그컵만 — 위로 옅은 김 */
        var steam = node("span", "int-coffee-steam");
        steam.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
        el.append(steam);
      }
      return el;
    }

    /* 책상 위 커피를 지금 주인공 착용값으로 다시 그린다 — 옷장에서 컵을 바꾸거나 내려놓으면
       사무실을 다시 열지 않아도 그 자리에서 바뀐다. */
    function syncOfficeCoffee(business, player) {
      if (!figuresEl) return;
      var old = figuresEl.querySelectorAll(".int-office-coffee");
      for (var i = 0; i < old.length; i += 1) old[i].remove();
      var slot = officeCoffeeSlot(business, player);
      if (slot) figuresEl.append(buildOfficeCoffee(slot));
    }

    function buildOffice(business) {
      var officeArt = officeTierArtOf(business);
      var officeNow = officeStageNow(business);
      var stage = node("div", "int-stage office");
      stage.dataset.officeLevel = String(officeNow.level);
      if (justUpgraded) { stage.classList.add("is-new-tier"); justUpgraded = false; }
      stage.style.backgroundImage = "url('assets/interiors/" + officeArt.art + ".webp')";
      /* 비율(3:2)은 interior.css가 잡는다 — 인라인으로 박으면 엘리베이터 기둥과 같이 쓰는
         그리드에서 행 높이가 0으로 잡혀 상태 카드가 그림 위로 올라온다(2026-12-15). */
      var figures = node("div", "int-figures");
      stage.append(figures);
      body.append(stage);
      stageEl = stage;
      figuresEl = figures;

      /* 테이블 실루엣 — 앉은 사람들 위에 겹쳐 하체를 가린다(테이블 너머로 보이게) */
      figures.append(buildClipLayer(officeArt.tableClip, officeArt.art,
        Math.round(officeArt.tableBase * 10) + 5));

      /* 사장 명패 — 상점에서 산 계정만 사장 앞 책상 상판에 놓는다(2026-12-27) */
      if (ownsOfficeNameplate(business)) figures.append(buildOfficeNameplate());

      /* 내 옷장 옷걸이 — (현민 님 2026-12-05) 창가 서류 캐비닛 옆에 세운
         세로 코트 스탠드. 누르면 내 옷장 패널이 열린다.
         배경 그림은 건드리지 않고, 기둥·받침은 CSS로, 걸린 옷은 사장 생성 화면의
         옷 조각(assets/create/parts/cut/t/top_*.webp)을 그대로 잘라 쓴다. */
      stage.append(buildClosetRack(officeNow.level));

      /* 사장 — 인터뷰 테이블 건너편 가운데에 앉아 있다 */
      var player = getPlayer();
      var figure = makeBossFigure(player);
      figures.append(figure.el);
      /* 사무실의 내 캐릭터를 누르면 내 프로필(자산·이번 달 비용·소개)이 열린다 (2026-12-13) */
      var bossHit = node("button", "int-owner-hit office");
      bossHit.type = "button";
      bossHit.setAttribute("data-sgb-owner", "1");
      bossHit.setAttribute("aria-label", (player.charName || "건물주") + " 내 프로필 · 자산과 이번 달 비용");
      bossHit.addEventListener("click", function (event) {
        event.stopPropagation();
        openPanel("owner-profile");
      });
      figure.el.append(bossHit);
      var seat = OFFICE.bossSeat;
      var tableSeat = figure.is3d ? boss3dSeat(figure.el, figure.art, player, seat) : null;
      var bossX = tableSeat ? tableSeat.x : (figure.is3d ? (seat.x3d != null ? seat.x3d : seat.x) : seat.x);
      var bossY = tableSeat ? tableSeat.y : (figure.is3d ? (seat.y3d != null ? seat.y3d : seat.y) : seat.y);
      var boss = {
        kind: "boss",
        el: figure.el,
        art: figure.art,
        bubble: figure.bubble,
        base: tableSeat ? tableSeat.h : (figure.is3d ? (seat.h3d || seat.h) : seat.h),
        fixed: true,
        still: true,
        x: bossX,
        y: bossY,
        tx: bossX,
        ty: bossY,
        state: "pause",
        until: performance.now() + 1200,
        nextBubble: performance.now() + 900,
        bubbleUntil: 0,
        zone: {x0: 16, y0: 76, x1: 88, y1: 94},
        lines: OFFICE_LINES,
        speed: 5.6,
        pauseRange: [1800, 4200],
        seed: Math.random() * 100
      };
      placeActor(boss, true);
      boss.el.classList.add("idle");
      if (!figure.is3d) boss.el.classList.add("seated");
      actors.push(boss);

      /* 책상 위 주인공 커피 — 주인공이 커피·텀블러를 들고 있으면 사장 명패 오른쪽 곁에 한 잔 (2027-01-01) */
      syncOfficeCoffee(business, player);

      /* 비서 — 배치되어 있으면 층 점장이 있든 없든 늘 사무실에 출근해 있다 */
      spawnSecretary(readSecretary(business));

      /* 1·2·3층 점장·점장 대행이 문으로 들어와 테이블에 앉아 보고하고 내려간다 */
      /* 인터뷰 상대 — 기자(press)는 사회부 기자 명단에서, 악플러(hater)는 악성 크리에이터 명단에서.
         둘 다 사무실 인터뷰 테이블에 앉고, 카메라·취재·음향 스텝이 함께 붙는다. */
      var pressKind = business.pressCall === "filming"
        ? (business.pressCallKind === "hater" ? "hater"
          : business.pressCallKind === "influencer" ? "influencer" : "press")
        : "";
      var reporter = pressKind === "press"
        ? NORMAL_CHARACTERS.find(function (person) { return person.name === business.pressReporter; })
        : null;
      var haterGuest = pressKind === "hater" ? haterPersonOf(business.pressReporter) : null;
      var influencerGuest = pressKind === "influencer" ? personByName(business.pressReporter) : null;
      var pressGuest = reporter || haterGuest || influencerGuest;
      if (pressGuest) {
        if (haterGuest) {
          /* 악플러 — 사장 맞은편 오른쪽 자리에 앉고, 스텝 셋이 옆을 지킨다 */
          placePressFigure(haterGuest, OFFICE.seats[1].x, OFFICE.seats[1].y, 25);
          placePressFigure(STAFF_BY_GROUP["카메라"][0], 24, 77, 28);
          placePressFigure(STAFF_BY_GROUP["취재"][0], 12, 81, 23);
          placePressFigure(STAFF_BY_GROUP["음향"][0], 82, 79, 25);
        } else {
          placePressFigure(pressGuest, OFFICE.seats[0].x, OFFICE.seats[0].y, 25);
          placePressFigure(STAFF_BY_GROUP["카메라"][0], 25, 77, 29);
        }
      }
      visitorPool = pressGuest ? [] : officeVisitorPool(business);
      lastVisitor = "";
      officeSeats = OFFICE.seats.map(function (spot) {
        return {x: spot.x, y: spot.y, side: spot.side, taken: false};
      });
      nextVisitorAt = performance.now() + 700;
      window.setTimeout(function () {
        if (dialog.open && mode === "office" && !actors.some(function (a) { return a.kind === "visitor"; })) {
          spawnVisitor();
        }
      }, 900);

      cardsEl = node("div", "int-cards");
      body.append(cardsEl);
      if (pressGuest) {
        var isHater = !!haterGuest;
        var finish = node("button", "int-btn", isHater ? "인터뷰 마치고 내쫓기" : "촬영 마치기");
        finish.type = "button";
        finish.addEventListener("click", function () {
          business.pressCall = "finished";
          /* 인터뷰를 마치면 응대 결과로 매출이 -10%~+10% 움직인다 — 결과를 굴려 저장본에 남기는 일은
             index.html의 SGBPressResult가 맡는다(이름·종류는 지우기 전에 넘긴다). */
          if (!isHater && window.SGBPressResult) window.SGBPressResult.settle(business, business.pressReporter, business.pressCallKind);
          delete business.pressReporter;
          var kind = business.pressCallKind;
          delete business.pressCallKind;
          /* 기자 인터뷰를 마치면 ① 횟수를 하나 올리고 ② 다음 기자 전화는 5분 뒤로 미룬다
             (촬영 중에 들어온 요청이 바로 또 울리지 않도록).
             남아 있던 다른 기자 전화는 대기 그대로 둔다 — 응대한 그 한 건만 완료다.
             (현민 님 2026-12-15 "난 응대를 1명밖에 안 했는데" → "어, 한 건씩 남겨") */
          if (!(isHater || kind === "hater")) {
            business.interviewCount = (Number(business.interviewCount) || 0) + 1;
            business.nextPressCallAt = Date.now() + 5 * 60 * 1000;
          }
          /* 인터뷰 신청자(기자·인플루언서)는 인터뷰가 끝나는 순간 매장에서 사라진다. */
          if (!(isHater || kind === "hater")) business.pressGuest = null;
          /* 악플러 인터뷰를 마치면 매장에서도 내쫓는다 — 매출 패널티도 같이 끝난다. */
          if (isHater || kind === "hater") {
            if (business.hater) business.hater = null;
            (business.callLog || []).forEach(function (entry) {
              if (entry.kind === "hater" && entry.state !== "done") entry.state = "done";
            });
          }
          config.onChange();
          open("office");
        });
        cardsEl.append(node("strong", "", isHater
          ? "악플러 " + pressGuest.name + " · 스텝과 함께 인터뷰 중 — 마치면 매장에서 내쫓습니다"
          : pressGuest.name + (pressKind === "influencer" ? " 인플루언서" : " 기자") + " · 인터뷰 촬영 중"), finish);
      } else {
        renderOfficeCards(business);
      }
    }

    /* 악성 크리에이터 명단에서 이름으로 한 명 (악플러 인터뷰 상대) */
    function haterPersonOf(name) {
      var pool = (typeof BAD_CREATORS !== "undefined" && Array.isArray(BAD_CREATORS))
        ? BAD_CREATORS : (window.BAD_CREATORS || []);
      for (var i = 0; i < pool.length; i += 1) {
        if (pool[i] && pool[i].name === name && pool[i].sdImage) return pool[i];
      }
      return null;
    }

    function placePressFigure(person, x, y, height) {
      var image = document.createElement("img");
      image.src = person.sdImage;
      image.alt = person.name + " · " + (person.role || person.job);
      Object.assign(image.style, {
        position: "absolute", left: x + "%", bottom: (100 - y) + "%",
        height: height + "%", width: "auto", transform: "translateX(-50%)",
        zIndex: String(Math.round(y * 10))
      });
      figuresEl.append(image);
    }

    function freeOfficeSeat() {
      var free = officeSeats.filter(function (seat) { return !seat.taken; });
      if (!free.length) return null;
      return free[Math.floor(Math.random() * free.length)];
    }

    function spawnVisitor() {
      if (!figuresEl || !visitorPool.length) return;
      var active = actors.filter(function (a) { return a.kind === "visitor"; });
      if (active.length >= 2) { nextVisitorAt = performance.now() + 2600; return; }
      var options = visitorPool.filter(function (entry) { return entry.name !== lastVisitor; });
      if (!options.length) options = visitorPool;
      var entry = options[Math.floor(Math.random() * options.length)];
      lastVisitor = entry.name;

      var isSecretary = entry.role === "secretary";
      var tag = isSecretary ? "비서 · " + entry.name
        : entry.level + "층 " + (entry.role === "vice" ? "부점장" : "점장") + " · " + entry.name;
      var lines = (REPORT_LINES[entry.role] || REPORT_LINES.manager).map(function (line) {
        return line.replace("{n}", String(entry.level || level || 1));
      });
      var seat = freeOfficeSeat();
      if (seat) seat.taken = true;
      var actor = addActor("visitor",
        {x0: OFFICE.door.x, y0: OFFICE.door.y, x1: OFFICE.door.x, y1: OFFICE.door.y}, {
        src: entry.name ? sdPath(entry.name) : randomCitizenSprite(),
        base: 24,
        fixed: true,
        x: OFFICE.door.x, y: OFFICE.door.y,
        sd: !!entry.name,
        tagClass: entry.role === "vice" ? "vice" : "manager",
        label: tag,
        lines: [],
        accessory: entry.name || "",
        person: entry.role === "secretary" ? "" : entry.name
      });
      actor.phase = "in";
      actor.speed = rand(8, 10.5);
      actor.reportLines = lines;
      actor.seat = seat;
      if (seat) {
        actor.tx = seat.x;
        actor.ty = seat.y;
      } else {
        actor.tx = rand(30, 50);
        actor.ty = rand(80, 88);
      }
      startWalk(actor);
      actor.el.style.opacity = "0";
      actor.el.style.transition = "opacity .4s ease";
      window.requestAnimationFrame(function () { actor.el.style.opacity = "1"; });
      return actor;
    }

    function stepVisitor(actor, dt, now) {
      if (reduceMotion.matches) {
        stepBubble(actor, now);
        return;
      }
      if (actor.phase === "in") {
        if (moveActor(actor, dt)) {
          actor.phase = "report";
          actor.until = now + rand(3600, 6200);
          if (actor.seat) {
            actor.sitting = true;
            actor.el.classList.add("seated", "sit");
            placeActor(actor);
          }
          actor.bubble.textContent = actor.reportLines[(actor.reportLines.indexOf(actor.lastLine) + 1) % actor.reportLines.length] || "보고드립니다!";
          actor.lastLine = actor.bubble.textContent;
          actor.bubble.classList.add("show");
          actor.bubbleUntil = now + rand(3200, 4600);
          actor.nextBubble = actor.bubbleUntil + 500;
        }
        return;
      }
      if (actor.phase === "report") {
        if (now >= actor.until) {
          actor.phase = "out";
          if (actor.seat) {
            actor.seat.taken = false;
            actor.seat = null;
          }
          actor.sitting = false;
          actor.el.classList.remove("seated", "sit");
          actor.tx = OFFICE.exit.x;
          actor.ty = OFFICE.exit.y;
          placeActor(actor);
          startWalk(actor);
        }
        stepBubble(actor, now);
        return;
      }
      if (moveActor(actor, dt)) fadeOutActor(actor);
    }

    /* 사무실 테이블 건너편 의자에 앉힌다 (2026-12-08 → 2026-12-15).
       · 앉은 컷이 있는 차림(기본 세트·남자 옷장 10벌)은 그 그림 한 장으로 바꾼다.
       · 앉은 컷이 없으면(여자 옷장·바꾼 머리·얼굴) 그 차림의 3D 레이어를 가슴 위로 잘라
         상체로 올린다 — 예전에는 테이블 앞에 서 있게 되어 "앉질 않아" 보였다.
       바꿨으면 그 자리(스테이지 %)를, 아니면 null을 돌려준다. */
    function boss3dSeat(el, art, player, seat) {
      if (!art || typeof hero3dSeatSrc !== "function") return null;
      var cfg = player && player.char;
      var made = (typeof hero3dSeatArt === "function") ? hero3dSeatArt(cfg) : null;
      var src = made ? made.src : hero3dSeatSrc(cfg);
      var box = made && made.box;
      if (!src && !(made && made.html)) return null;
      var wrap = art.querySelector(".cc-hero3d");
      if (!wrap) return null;
      if (src){
        var img = art.querySelector(".cc-hero3d-body");
        if (img) img.src = src;
        /* 옷장 3겹 그림이면 겹친 그림을 지우고 앉은 상체 한 장으로 바꾼다. */
        else {
          var seated = document.createElement("img");
          seated.className = "cc-l cc-hero3d-body";
          seated.src = src;
          seated.alt = "";
          seated.draggable = false;
          wrap.replaceChildren(seated);
        }
        wrap.classList.add("cc-hero3d-seated");
      } else {
        /* 앉은 그림이 없는 차림 — 그 차림 그대로를 가슴 위로 잘라 올린다.
           레이어라서 옷·머리·얼굴이 지금 고른 그대로 보인다. */
        wrap.innerHTML = made.html;
      }
      el.classList.add("is-hero3d-seat");
      if (box) return {x: box.x, y: box.y, h: box.h};
      var key = (player && player.char && player.char.gender === "f") ? "seatF" : "seatM";
      return seat[key] || null;
    }

    function makeBossFigure(player) {
      var el = node("div", "oa idle");
      var art = node("div", "oa-art");
      if (charSVG && player && player.char) {
        art.innerHTML = charSVG(player.char, {frame: "full"});
      }
      /* 3D 그림은 전신 한 장(옷장 19벌은 3겹) — 점장(약 88px)보다 확실히 큰 180px 기준으로 세운다.
         사무실에서는 이어서 boss3dSeat()가 앉은 상체 컷으로 바꿔 테이블 건너편에 앉힌다.
         앉은 자세(.seated)로 눌러 두면 발이 테이블 위에 얹혀 보이므로 3D일 때는 서 있게 둔다. */
      var is3d = !!(art.querySelector("[data-hero3d]"));
      el.classList.toggle("is-hero3d", is3d);
      if (is3d) el.classList.add("standing");
      el.append(art);
      var bubble = node("div", "ia-bubble");
      el.append(bubble);
      var tag = node("div", "ia-tag manager");
      tag.append(node("span", "dot"), document.createTextNode("사장 · " + ((player && player.charName) || "나")));
      el.append(tag);
      return {el: el, art: art, bubble: bubble, is3d: is3d};
    }

    /* ---------- 매장 방문 비서 — 사장의 왼쪽 곁을 한박자 늦게 따라오는 사람 ----------
       · 사장이 매장에 들어오면 뽑아 둔 비서가 문으로 함께 들어온다(비서 설정이 없으면 안 생긴다).
       · 비서는 사장의 걸음 속도를 한박자(약 0.8초) 늦게 따라간다. 그래서 사장이 방향을
         바꾸거나 멈추면 곧바로 따라 하지 않고 한 템포 뒤에야 왼쪽 자리로 돌아온다.
       · 자리는 언제나 사장의 왼쪽 — 사장이 빨리 걸을수록 간격을 조금 더 벌리고, 멈추면
         7.6%p 왼쪽 곁으로 돌아와 선다(현민 님 2026-12-04: "계속 내캐릭을 가려서" → 왼쪽).
       · 사장 그림을 가리지 않도록 ① 왼쪽으로 간격을 두고 ② 살짝 뒤(위)에 서고
         ③ 레이어도 늘 사장보다 한 겹 뒤(placeActor 참고)에 그린다. */
    function spawnFloorSecretary(owner) {
      var sec = readSecretary(getBusiness());
      if (!sec || !figuresEl || !owner) return null;
      var stops = owner.stops || ownerVisitStops(currentProfile);
      var start = {x: clamp(stops.entry.x - SECRETARY_SIDE_GAP, SECRETARY_EDGE, 94), y: clamp(stops.entry.y, 60, 98)};
      var src = secretarySpritePath(sec);
      var figure = makeFigure("secretary", {
        src: src,
        sd: sec.kind === "general",
        label: "비서 · " + sec.name,
        accessory: sec.name,
        lines: SECRETARY_LINES.slice()
      });
      figure.el.classList.add("int-floor-secretary");
      figuresEl.append(figure.el);
      var actor = {
        kind: "floorSecretary",
        el: figure.el, bubble: figure.bubble, art: figure.art,
        sprite: src, secretaryName: sec.name,
        base: 27, x: start.x, y: start.y, tx: start.x, ty: start.y,
        state: "pause", until: 0, speed: 27,
        smoothVX: 0, smoothVY: 0, prevOwner: null,
        pauseRange: [0, 0], lift: 990, facing: 1,
        nextBubble: performance.now() + rand(1600, 3800), bubbleUntil: 0,
        zone: OFFICE.secretaryZone, lines: SECRETARY_LINES.slice()
      };
      placeActor(actor, true);
      actor.el.classList.add("idle");
      actors.push(actor);
      return actor;
    }

    /* 사장이 남긴 발자국에서 "지금으로부터 delay ms 전" 위치 — 그 사이를 선형으로 잇는다. */
    function trailPointAt(trail, at) {
      if (!trail || !trail.length) return null;
      if (at <= trail[0].t) return {x: trail[0].x, y: trail[0].y};
      for (var i = trail.length - 1; i > 0; i -= 1) {
        if (trail[i - 1].t <= at) {
          var a = trail[i - 1];
          var b = trail[i];
          var span = b.t - a.t;
          var k = span > 0 ? clamp((at - a.t) / span, 0, 1) : 1;
          return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k};
        }
      }
      return {x: trail[0].x, y: trail[0].y};
    }

    /* 사장의 왼쪽 곁 자리 — baseX·baseY(늦게 따라온 사장 자리)에서 왼쪽으로 비켜 선 곳.
       · ideal : baseX에서 왼쪽으로 SECRETARY_SIDE_GAP
       · 사장 몸에서는 SECRETARY_SIDE_MIN 이상, SECRETARY_SIDE_MAX 이하로만 떨어진다
         (방향을 바꿔도 사장과 겹치거나 너무 멀어지지 않는다).
       · 깊이(y)도 사장과 SECRETARY_Y_MAX 이상 벌어지지 않게 붙들어 나란히 걷게 한다.
       · 매장 왼쪽 벽(SECRETARY_EDGE)에 붙으면 더 갈 수 없어 벽 앞에서 멈춘다 — 그때도
         사장이 앞 레이어라 비서가 사장을 가리지 않는다. */
    function secretarySideSpot(baseX, baseY, owner) {
      var ideal = baseX - SECRETARY_SIDE_GAP;
      var low = Math.max(SECRETARY_EDGE, owner.x - SECRETARY_SIDE_MAX);
      var high = owner.x - SECRETARY_SIDE_MIN;
      var x = clamp(ideal, low, Math.max(low, high));
      /* 화면 오른쪽 밖으로도 나가지 않게 */
      x = clamp(x, SECRETARY_EDGE, 94);
      var y = clamp(baseY - SECRETARY_SIDE_BEHIND, owner.y - SECRETARY_Y_MAX, owner.y + SECRETARY_Y_PLUS);
      y = clamp(y, 60, 98);
      return {x: x, y: y};
    }

    /* 사장이 서 있을 때 비서가 설 자리 — 사장의 왼쪽 곁. */
    function secretaryStandPoint(owner) {
      return secretarySideSpot(owner.x, owner.y, owner);
    }

    function stepFloorSecretary(actor, dt, now) {
      var owner = floorOwner;
      if (!owner) {
        /* 사장이 매장을 떠났으면 비서도 조용히 나간다 */
        floorSecretary = null;
        fadeOutActor(actor);
        return;
      }
      /* 사장의 걸음 속도 — 비서는 이 속도를 한박자(시간상수 0.28초) 늦게 따라간다.
         그래서 사장이 방향을 바꾸면 곧바로 돌지 않고 한 템포 늦게 따라붙는다(실측 약 0.8초). */
      if (!actor.prevOwner) actor.prevOwner = {x: owner.x, y: owner.y, t: now};
      var span = Math.max(0.001, (now - actor.prevOwner.t) / 1000);
      var ownVX = (owner.x - actor.prevOwner.x) / span;
      var ownVY = (owner.y - actor.prevOwner.y) / span;
      var beat = 1 - Math.exp(-span / SECRETARY_BEAT);
      actor.smoothVX += (ownVX - actor.smoothVX) * beat;
      actor.smoothVY += (ownVY - actor.smoothVY) * beat;
      actor.prevOwner = {x: owner.x, y: owner.y, t: now};
      /* 빨리 걸을수록 왼쪽 간격을 넓게 두어, 걸어가는 사이에도 사장 몸과 겹치지 않는다.
         멈추면 한박자 뒤에 다시 왼쪽 7.6 자리로 돌아온다. */
      var speed = Math.sqrt(actor.smoothVX * actor.smoothVX + actor.smoothVY * actor.smoothVY);
      var gap = clamp(SECRETARY_SIDE_GAP + Math.min(speed, 30) * SECRETARY_GAP_SWING,
        SECRETARY_SIDE_MIN, SECRETARY_SIDE_MAX);
      var pastY = trailPointAt(owner.trail, now - SECRETARY_Y_LAG);
      var target = {
        x: clamp(owner.x - gap, SECRETARY_EDGE, 94),
        y: clamp((pastY ? pastY.y : owner.y) - SECRETARY_SIDE_BEHIND,
          owner.y - SECRETARY_Y_MAX, owner.y + SECRETARY_Y_PLUS)
      };
      target.y = clamp(target.y, 60, 98);
      if (owner.phase === "leaving" && owner.state !== "walk") target = {x: owner.x - gap, y: owner.y};

      var dx = target.x - actor.x;
      var dy = target.y - actor.y;

      if (reduceMotion.matches) {
        actor.x = target.x;
        actor.y = target.y;
        actor.el.classList.remove("walk");
        actor.el.classList.add("idle");
        actor.el.classList.toggle("flip", dx < -0.2);
        placeActor(actor);
        stepBubble(actor, now);
        return;
      }

      /* 한박자 늦게 따라온다 — 사장의 왼쪽 목표로 걸어가되, 목표가 계속 움직이므로
         다음 목표로 갈아타며 따라붙고, 가까워지면 걸음을 멈춘다. */
      if (Math.hypot(dx, dy) > 0.55) {
        actor.tx = target.x;
        actor.ty = target.y;
        if (actor.state !== "walk") startWalk(actor);
        /* 사장의 왼쪽을 벗어나지 않는다 — 걷는 도중에도 사장 몸 앞으로 오지 않게 */
        var leftLimit = Math.max(SECRETARY_EDGE, Math.min(94, owner.x - SECRETARY_SIDE_MIN + 0.3));
        if (actor.x > leftLimit) { actor.x = leftLimit; actor.tx = leftLimit; placeActor(actor); }
        if (dx < -0.25) actor.facing = -1;
        else if (dx > 0.25) actor.facing = 1;
        actor.el.classList.toggle("flip", actor.facing < 0);
        moveActor(actor, dt);
      } else if (actor.state === "walk") {
        actor.tx = target.x;
        actor.ty = target.y;
        moveActor(actor, dt);
      }
      stepBubble(actor, now);
    }

    /* ---------- 사무실 비서 카드 · 비서 선택 시트 ---------- */
    function appendSecretaryCard(business) {
      var sec = readSecretary(business);
      var card = node("div", "int-card int-post secretary" + (sec ? "" : " empty"));
      card.setAttribute("data-secretary-card", sec ? sec.name + ":" + sec.kind : "empty");
      var face = node("div", "int-face" + (sec ? "" : " empty"));
      if (sec) {
        var src = secretaryPortrait(sec);
        if (src) {
          var img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.decoding = "async";
          face.append(img);
        } else {
          face.textContent = sec.name.slice(0, 1);
        }
      } else {
        face.textContent = "빈자리";
      }
      var textBox = node("div", "int-card-text");
      textBox.append(node("b", "", sec ? "비서 · " + sec.name : "비서 미배치"));
      textBox.append(node("small", "", sec
        ? secretaryDesc(sec) + " · 눌러서 매출 요약"
        : "직접 비서를 뽑거나 보유 인재를 배치할 수 있어요"));
      var pick = node("button", "int-btn" + (sec ? "" : " primary"), sec ? "교체" : "비서 배치");
      pick.type = "button";
      pick.setAttribute("data-secretary-open", "");
      /* 2026-12-29 (qpulse-1229) — 5장 s5-5 '세금·관리비 명세서 머리아퍼' 진행 중: 사무실 [비서 배치] 펄스. */
      if (!sec && questPulse("s5-5")) {
        pick.classList.add("is-qpulse");
        window.requestAnimationFrame(function () {
          if (pick.isConnected) pick.scrollIntoView({ block: "center" });
        });
      }
      /* 5장 s5-4 '세금 정산서' — 비서 카드(결재서 열기)도 옅은 금빛 테두리로 표시. */
      if (sec && questPulse("s5-4")) card.classList.add("is-quest-card");
      pick.addEventListener("click", openSecretaryPicker);
      if (sec) {
        bindSecretarySales(face, sec);
        bindSecretarySales(textBox, sec);
      }
      card.append(face, textBox, pick);
      cardsEl.append(card);
    }

    function costLabel(amount) {
      return shortWon(amount) + "원";
    }

    /* 이번 회차 건물주 이름 — management.js가 뽑아 둔 목록을 그대로 쓴다. */
    function rivalNameSet(business) {
      var names = {};
      try {
        if (typeof rivalOwnerSet === "function") {
          rivalOwnerSet(business).forEach(function (name) { names[name] = 1; });
        }
      } catch (e) { /* 목록이 없으면 라이벌 제외만 건너뛴다 */ }
      return names;
    }

    /* 이미 채용한 인재 — 장수(employees) + 일반인 알바(namedStaff) */
    function ownedSecretaryList(business) {
      var list = [];
      var sec = readSecretary(business);
      (Array.isArray(business.employees) ? business.employees : []).forEach(function (name) {
        var person = characterOf(name);
        list.push({
          name: name, kind: "general", sprite: "", owned: true,
          where: postWhere(business, name) || "대기 중",
          desc: person ? roleText(person.role) + " · " + person.faction + " 세력" : "장수",
          image: portraitPath(name),
          current: !!sec && sec.name === name
        });
      });
      (Array.isArray(business.namedStaff) ? business.namedStaff : []).forEach(function (person) {
        if (!person || !person.name) return;
        var floor = Number(person.floor) || 0;
        var normal = normalPersonOf(person.sprite) || normalPersonOf(person.name) || {};
        var garden = (!floor && typeof gardenAssignmentOf === "function") ? gardenAssignmentOf(business, person.name) : null;
        list.push({
          name: person.name, kind: "normal", sprite: person.sprite || "", owned: true,
          where: staffWhere(business, floor) || (garden ? garden.post : "") || "대기 중",
          desc: [normal.job, normal.tag].filter(Boolean).join(" · ") || "일반인",
          image: normal.image || "",
          current: !!sec && sec.name === person.name
        });
      });
      return list;
    }

    function newNormalSecretaries(business) {
      var hired = {};
      (Array.isArray(business.namedStaff) ? business.namedStaff : []).forEach(function (person) {
        if (person && person.name) hired[person.name] = 1;
      });
      return normalPeople().filter(function (person) { return !hired[person.name]; }).map(function (person) {
        return {
          name: person.name, kind: "normal", sprite: person.sprite, owned: false,
          desc: [person.job, person.tag].filter(Boolean).join(" · "),
          image: person.image, cost: ECONOMY.staffHireCost, current: false
        };
      });
    }

    function newGeneralSecretaries(business) {
      var hired = {};
      (Array.isArray(business.employees) ? business.employees : []).forEach(function (name) { hired[name] = 1; });
      var rivals = rivalNameSet(business);
      return CHARACTERS.filter(function (person) {
        return person && person.name && !DRAW_ONLY_MANAGERS.has(person.name) && !hired[person.name] && !rivals[person.name];
      }).map(function (person) {
        return {
          name: person.name, kind: "general", sprite: "", owned: false,
          desc: roleText(person.role) + " · " + person.faction + " 세력",
          image: portraitPath(person.name), cost: ECONOMY.hireCost, current: false
        };
      });
    }

    function secretaryRow(cand, business) {
      var affordable = cand.owned || business.cash >= cand.cost;
      var row = node("button", "int-picker-row" + (cand.current ? " current" : ""));
      row.type = "button";
      row.disabled = !affordable;
      row.setAttribute("data-secretary", (cand.owned ? "owned" : (cand.kind === "general" ? "general" : "normal"))
        + ":" + cand.name);
      var thumb = node("span", "pick-face");
      var src = cand.image || (cand.kind === "general" ? portraitPath(cand.name) : secretarySpritePath(cand));
      if (src) {
        var img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.decoding = "async";
        thumb.append(img);
      } else {
        thumb.textContent = cand.name.slice(0, 1);
      }
      var labelBox = node("span", "pick-label");
      var secNameEl = node("b", "", cand.name);
      if (isSsrCharacter(cand.name)) secNameEl.classList.add("is-ssr");
      labelBox.append(secNameEl);
      labelBox.append(node("small", "", cand.owned && cand.current ? "비서로 배치 중" : cand.desc));
      row.append(thumb, labelBox);
      if (cand.owned) {
        /* 2026-12-29 현민 님 — 보유 인재의 근무지도 이름 아래가 아니라 행 오른쪽에 표시. */
        var whereText = cand.where || "대기 중";
        row.append(node("span", "pick-where" + (whereText === "대기 중" ? " is-idle" : ""), whereText));
      } else {
        row.append(node("span", "pick-cost" + (affordable ? "" : " deny"),
          affordable ? "채용 · " + costLabel(cand.cost) : "현금 부족"));
      }
      row.addEventListener("click", function () { chooseSecretary(cand); });
      return row;
    }

    function secretaryGroup(title, note) {
      var box = node("div", "int-picker-group");
      box.append(node("b", "", title));
      if (note) box.append(node("small", "", note));
      return box;
    }

    function appendSecretaryMore(key, rest) {
      if (rest <= 0) return;
      var more = node("button", "int-picker-more", "남은 후보 " + rest + "명 더 보기");
      more.type = "button";
      more.addEventListener("click", function () {
        secretaryMore[key] += 20;
        fillSecretaryPicker();
      });
      pickerEl.querySelector(".int-picker-scroll").append(more);
    }

    function fillSecretaryPicker() {
      if (!pickerEl) return;
      var sheet = pickerEl.querySelector(".int-picker-sheet");
      if (!sheet) return;
      var business = getBusiness();
      var sec = readSecretary(business);
      sheet.classList.add("has-body");
      sheet.replaceChildren();
      /* 목록은 스크롤하고 [비서 해제]·[닫기]는 아래에 고정 — 장수 후보가 많아도 버튼을 찾지 않아도 된다 */
      var scroll = node("div", "int-picker-scroll");
      var foot = node("div", "int-picker-foot");
      scroll.append(node("b", "int-picker-title", "사무실 비서 선택"));
      scroll.append(node("small", "int-picker-note",
        "보유 인재는 무료로 바로 앉히고, 새 인재는 채용비를 내고 뽑아 비서로 앉힙니다. 다른 매장의 점장·부점장을 고르면 그 자리는 비워집니다."));

      var owned = ownedSecretaryList(business);
      scroll.append(secretaryGroup("보유 인재 · 바로 배치 (무료)", owned.length ? "총 " + owned.length + "명" : ""));
      var ownedList = node("div", "int-picker-list");
      if (!owned.length) {
        ownedList.append(node("p", "int-picker-empty", "아직 보유 인재가 없습니다. 아래에서 새 비서를 뽑아 보세요."));
      }
      owned.slice(0, secretaryMore.owned).forEach(function (cand) { ownedList.append(secretaryRow(cand, business)); });
      scroll.append(ownedList);
      sheet.append(scroll);
      appendSecretaryMore("owned", owned.length - secretaryMore.owned);

      var normals = newNormalSecretaries(business);
      scroll.append(secretaryGroup("새 비서 뽑기 · 일반인 · 채용 " + costLabel(ECONOMY.staffHireCost),
        "아직 채용하지 않은 일반인 후보 " + normals.length + "명"));
      var normalList = node("div", "int-picker-list");
      normals.slice(0, secretaryMore.normal).forEach(function (cand) { normalList.append(secretaryRow(cand, business)); });
      scroll.append(normalList);
      appendSecretaryMore("normal", normals.length - secretaryMore.normal);

      var generals = newGeneralSecretaries(business);
      scroll.append(secretaryGroup("새 비서 뽑기 · 장수 · 채용 " + costLabel(ECONOMY.hireCost),
        "라이벌 제외 · 아직 채용하지 않은 장수 " + generals.length + "명"));
      var generalList = node("div", "int-picker-list");
      generals.slice(0, secretaryMore.general).forEach(function (cand) { generalList.append(secretaryRow(cand, business)); });
      scroll.append(generalList);
      appendSecretaryMore("general", generals.length - secretaryMore.general);

      if (sec) {
        var release = node("button", "int-picker-release", "비서 해제 · " + sec.name);
        release.type = "button";
        release.addEventListener("click", function () {
          applySecretary(null, sec.name + " 비서를 해제했습니다. 사장실 비서 자리가 비었습니다.");
        });
        foot.append(release);
      }
      var cancel = node("button", "int-picker-cancel", "닫기");
      cancel.type = "button";
      cancel.addEventListener("click", closePostPicker);
      foot.append(cancel);
      foot.append(node("small", "int-picker-cash", "보유 현금 " + formatWon(business.cash)));
      sheet.append(foot);
    }

    function openSecretaryPicker() {
      closePostPicker();
      secretaryMore = {owned: 5, normal: 6, general: 6};
      pickerEl = node("div", "int-picker");
      pickerEl.append(node("div", "int-picker-sheet"));
      fillSecretaryPicker();
      pickerEl.addEventListener("click", function (event) {
        if (event.target === pickerEl) closePostPicker();
      });
      panel.append(pickerEl);
      window.requestAnimationFrame(function () { if (pickerEl) pickerEl.classList.add("show"); });
    }

    /* 비서로 앉히면 그 사람의 매장 자리(점장·부점장)와 매장 근무는 비운다 —
       한 사람이 두 자리를 겸하지 않는다는 점장·부점장 규칙과 같다. */
    function vacateForSecretary(business, name) {
      var where = storePostOf(business, name);
      business.floors.forEach(function (floor) {
        if (!floor) return;
        if (floor.manager === name) floor.manager = "";
        if (viceManagerOf(floor) === name) floor.viceManager = "";
      });
      (Array.isArray(business.lots) ? business.lots : []).forEach(function (lot) {
        if (!lot) return;
        if (lot.manager === name) lot.manager = "";
        if (viceManagerOf(lot) === name) lot.viceManager = "";
      });
      namedStaffList(business).forEach(function (person) {
        if (person?.name === name) moveNamedStaff(business, person, 0);
      });
      return where;
    }

    function chooseSecretary(cand) {
      if (!cand.owned && DRAW_ONLY_MANAGERS.has(cand.name)) return;
      var business = getBusiness();
      if (!cand.owned) {
        if (business.cash < cand.cost) {
          status = {text: "현금이 부족합니다. 필요 " + formatWon(cand.cost) + " · 보유 " + formatWon(business.cash), bad: true};
          closePostPicker();
          build();
          return;
        }
        business.cash -= cand.cost;
        if (cand.kind === "general") {
          if (!Array.isArray(business.employees)) business.employees = [];
          if (business.employees.indexOf(cand.name) < 0) business.employees.push(cand.name);
        } else {
          if (!Array.isArray(business.namedStaff)) business.namedStaff = [];
          if (!business.namedStaff.some(function (person) { return person && person.name === cand.name; })) {
            business.namedStaff.push({name: cand.name, sprite: cand.sprite || "", floor: 0, lines: []});
            business.staffCount = (Number(staffTotalOf(business)) || 0) + 1;
          }
        }
        /* 2027-01-01 — 새로 채용한 비서도 자동 사원증(장수 비서 → 점장 사원증 · 일반인 비서 → 일반 사원증) */
        if (window.SGBAccessories && typeof window.SGBAccessories.autoBadge === "function") window.SGBAccessories.autoBadge(business, cand.name);
      }
      // 순서 변경 후에도 저장용 ID는 s5-5로 유지한다. 첫 채용 성공 때만 인사한다.
      var greet = !cand.owned && window.SGBEnergy?.started(business, "s5-5")
        && !business.story?.cleared?.includes("s5-5") && noteStoryCheck(business, "secretaryHire");
      var vacated = vacateForSecretary(business, cand.name);
      var suffix = vacated ? " · " + vacated + " 자리는 비웠습니다" : "";
      applySecretary({name: cand.name, kind: cand.kind, sprite: cand.sprite || ""},
        cand.owned
          ? "비서 " + cand.name + " 배치 완료 · 사장실로 불렀습니다" + suffix
          : cand.name + " 채용 완료 · " + formatWon(cand.cost) + " · 비서로 앉혔습니다" + suffix);
      if (greet) showSecretaryGreeting(cand);
    }

    function showSecretaryGreeting(cand) {
      var name = cand.name;
      var person = cand.kind === "general" ? characterOf(name) : normalPersonOf(name);
      var photo = cand.kind === "general"
        ? (person?.placeholder ? "" : portraitPath(name)) : person?.portrait;
      var sprite = person?.sdImage || secretarySpritePath(cand);
      var scene = window.SGBShowStoryScene({
        badge: "5장 · 4화",
        scenes: [{title: "새 비서의 첫인사", lines: [
          "새로 임명된 비서 " + name + "입니다.",
          "앞으로 사장님의 세금 정산과 일정 관리를 맡게 되었습니다."
        ]}],
        button: "계속"
      });
      if (!scene) return;
      scene.classList.add("secretary-intro");
      var lines = scene.querySelector(".sgb-scene-lines");
      var speaker = node("span", "sgb-scene-face");
      var image = document.createElement("img");
      image.alt = name;
      function showSprite() {
        speaker.classList.add("is-sd");
        image.onerror = function () { speaker.textContent = name.slice(0, 1); };
        image.src = sprite;
      }
      speaker.append(image);
      if (photo && photo !== sprite) {
        image.onerror = showSprite;
        image.src = photo;
      } else showSprite();
      lines.prepend(speaker, node("b", "sgb-scene-who", name + " · 비서"));
      if (dialog.open) {
        dialog.append(scene);
        var button = scene.querySelector("button");
        button.focus({preventScroll:true});
        dialog.addEventListener("close", function () { scene.remove(); }, {once:true});
      }
    }

    function applySecretary(sec, text) {
      var business = getBusiness();
      business.secretary = sec ? {name: sec.name, kind: sec.kind, sprite: sec.sprite || ""} : null;
      closePostPicker();
      status = {text: text};
      onChange();
      build();
    }

    /* 옥상 사무실 단계 배지 + 업그레이드 버튼 (2027-01-01 현민 님) — 무대 바로 아래 카드 영역 맨 위.
       1 옥탑방 → 2 사무실 → 3 사장실. 누르면 현금을 내고 그 자리에서 배경·제목이 바뀐다.
       비용·효과는 management.js OFFICE_LEVELS가 기준이다. */
    function buildOfficeTierBar(business) {
      var level = typeof officeLevelOf === "function" ? officeLevelOf(business) : 1;
      var stages = typeof OFFICE_LEVELS !== "undefined" ? OFFICE_LEVELS : [];
      var now = officeStageNow(business);
      var next = stages[level];                 // 다음 단계(지금이 사장실이면 undefined)
      var wrap = node("div", "int-rooftop");
      wrap.setAttribute("data-office-level", String(level));
      var head = node("div", "int-rooftop-head");
      head.append(node("span", "int-rooftop-cap", "옥상 사무실 단계"));
      var steps = node("ol", "int-rooftop-steps");
      steps.setAttribute("aria-label", "옥상 사무실 단계 · 지금 " + now.name);
      stages.forEach(function (stage) {
        var item = node("li", "int-rooftop-step" + (stage.level === level ? " is-now" : stage.level < level ? " is-done" : ""), stage.name);
        if (stage.level === level) item.setAttribute("aria-current", "step");
        steps.append(item);
      });
      head.append(steps);
      wrap.append(head);

      if (!next) {
        wrap.append(node("div", "int-rooftop-max", "최고 단계 · 사장실"));
        return wrap;
      }
      var up = node("button", "int-rooftop-up");
      up.type = "button";
      up.setAttribute("aria-label", "옥상 사무실 " + next.name + "로 업그레이드 · " + formatWon(next.cost) + " · 효과 " + next.effect);
      up.append(node("b", "", next.name + "로 업그레이드 · " + formatWon(next.cost)));
      up.append(node("small", "", "효과 · " + next.effect));
      var cashNow = Number(business.cash) || 0;
      var short = cashNow < next.cost;
      if (short) {
        up.disabled = true;
        wrap.append(up);
        wrap.append(node("small", "int-rooftop-short", "현금 부족 · 보유 " + formatWon(cashNow) + " / 필요 " + formatWon(next.cost)));
        return wrap;
      }
      up.addEventListener("click", function () {
        var result = upgradeOfficeLevel(getBusiness());
        if (result === "cash") {
          status = {text: "현금이 부족해요 · " + next.name + " 업그레이드 " + formatWon(next.cost), bad: true};
          var st = body.querySelector(".int-status");
          if (st) st.textContent = status.text;
          return;
        }
        if (result !== "upgraded") return;
        justUpgraded = true;
        status = {text: "옥상 사무실 업그레이드 완료 · " + now.name + " → " + next.name + " · -" + formatWon(next.cost), bad: false};
        onChange();
        build();
      });
      wrap.append(up);
      return wrap;
    }

    function renderOfficeCards(business) {
      if (!cardsEl) return;
      cardsEl.replaceChildren();
      cardsEl.append(buildOfficeTierBar(business));
      var summary = staffTotals(business);
      var stores = storeList(business);
      var managed = stores.filter(function (store) { return store.manager; }).length;

      var summaryCard = node("div", "int-card");
      var text = node("div", "int-card-text");
      var viceCount = stores.filter(function (store) { return viceManagerOf(store); }).length;
      text.append(node("b", "", "매장 " + stores.length + "곳 · 점장 " + managed + "곳"
        + (viceCount ? " · 부점장 " + viceCount + "곳" : "") + " 배치"));
      text.append(node("small", "", "알바 " + summary.total + "명(배치 " + summary.assigned
        + " · 대기 " + summary.waiting + ") · 건물 가치 " + formatWon(buildingValue(business))));
      /* 2026-12-13 — 사장 그림을 누르면 내 프로필(자산·이번 달 비용)이 열린다는 안내 */
      var ownerHint = node("button", "int-owner-hint", "내 프로필");
      ownerHint.type = "button";
      ownerHint.setAttribute("aria-label", "내 프로필 열기 · 자산과 이번 달 세금");
      ownerHint.addEventListener("click", function () { openPanel("owner-profile"); });
      summaryCard.append(text, ownerHint);
      cardsEl.append(summaryCard);

      /* 방금 마친 인터뷰 결과 — 응대를 마치고 사장실로 돌아오면 매출 영향이 바로 보이게(30초 동안).
         같은 값이 전화 목록의 '대응 완료' 옆과 전화 머리 칩에도 남는다. */
      var recentPress = window.SGBPressResult && window.SGBPressResult.recent
        ? window.SGBPressResult.recent(business, 30000) : null;
      if (recentPress) {
        var pressCard = node("div", "int-card");
        pressCard.style.borderLeft = "4px solid "
          + (recentPress.percent > 0 ? "#3fae63" : recentPress.percent < 0 ? "#d8493b" : "#c9a76a");
        var pressText = node("div", "int-card-text");
        var pressNote = node("small", "", "매출 " + recentPress.text + " · 다음 인터뷰를 마칠 때까지 이 배율이 매출에 붙습니다");
        pressNote.style.color = recentPress.percent > 0 ? "#1c7a41" : recentPress.percent < 0 ? "#b02a1e" : "#6d5738";
        pressNote.style.fontWeight = "800";
        pressText.append(node("b", "", "인터뷰 결과 · " + (recentPress.label || "응대 완료")), pressNote);
        pressCard.append(pressText);
        cardsEl.append(pressCard);
      }

      /* 비서 카드 — 요약 카드 아래, 정산 카드 위 */
      appendSecretaryCard(business);

      var sales = settlementAmount(business);
      var moneyCard = node("div", "int-card int-money");
      var gain = node("span", "int-gain");
      var moneyText = node("div", "int-card-text");
      moneyText.append(node("b", "", "보유 현금 " + formatWon(business.cash)));
      moneyText.append(node("small", "", "누적 매출 " + formatWon(business.revenue)
        + " · 이번 정산 " + formatWon(sales)));
      var settleButton = node("button", "int-btn primary", "매출 받기");
      settleButton.type = "button";
      settleButton.disabled = sales === 0;
      settleButton.addEventListener("click", function () {
        var result = settleSales(business);
        if (!result.ok) {
          status = {text: "직전 정산 후 " + salesIntervalText(store) + "가 지나면 다시 받을 수 있어요.", bad: true};
          var statusEl = body.querySelector(".int-status");
          if (statusEl) statusEl.textContent = status.text;
          return;
        }
        status = {text: formatWon(result.sales) + " 정산 완료 · 보유 현금 " + formatWon(business.cash)};
        if (window.SGBIncome) window.SGBIncome.pullForward();
        var statusEl2 = body.querySelector(".int-status");
        if (statusEl2) statusEl2.textContent = status.text;
        onChange();
        showGain(gain, result.sales);
        var b = moneyCard.querySelector("b");
        var small = moneyCard.querySelector("small");
        if (b) b.textContent = "보유 현금 " + formatWon(business.cash);
        if (small) small.textContent = "누적 매출 " + formatWon(business.revenue)
          + " · 이번 정산 " + formatWon(settlementAmount(business));
      });
      moneyCard.append(gain, moneyText, settleButton);
      cardsEl.append(moneyCard);

      var foot = node("div", "int-foot");
      foot.append(node("div", "int-foot-line", officeStageNow(business).foot || "옥상 너머 도시가 한눈에 — 오늘도 건물주 파이팅!"));
      var bldButton = node("button", "int-btn", "건물 관리");
      bldButton.type = "button";
      bldButton.addEventListener("click", function () {
        close();
        openPanel("bld");
      });
      var revenueButton = node("button", "int-btn", "매출 관리");
      revenueButton.type = "button";
      revenueButton.addEventListener("click", function () {
        close();
        openPanel("revenue");
      });
      foot.append(bldButton, revenueButton);
      cardsEl.append(foot);
    }

    /* ---------- 움직임 ---------- */
    function updateBubbleBudget() {
      /* 말풍선은 한 번에 세 개까지만 — 매장이 시끄럽지 않게 */
      var shown = actors.filter(function (a) {
        return a.bubble.classList.contains("show");
      });
      for (var i = 3; i < shown.length; i += 1) shown[i].bubble.classList.remove("show");
    }

    function pickTarget(actor) {
      var zone = actor.zone;
      /* 앉을 자리가 비면 한 번씩 가서 앉는다 — 앉았다 일어났다 하는 매장 풍경 */
      if (actor.kind === "guest" && !actor.seat && Math.random() < 0.7) {
        var empty = freeSeat();
        if (empty) {
          empty.taken = true;
          actor.seat = empty;
          actor.tx = empty.x;
          actor.ty = empty.y;
          return;
        }
      }
      actor.tx = rand(zone.x0, zone.x1);
      actor.ty = rand(zone.y0, zone.y1);
      /* 테이블 위를 지나 걷지 않게 — 겹치면 몇 번 다시 고른다 */
      var profile = currentProfile;
      if (actor.kind === "guest" && profile && profile.tables) {
        var guard = 0;
        while (blockedAt(profile, actor.tx, actor.ty) && guard < 8) {
          actor.tx = rand(zone.x0, zone.x1);
          actor.ty = rand(zone.y0, zone.y1);
          guard += 1;
        }
        /* 자리 없이 서 있는 손님은 다른 손님과 겹치지 않는 곳으로 */
        if (!actor.seat && profile.guest) {
          var spot = freeGuestSpot(profile, actor);
          actor.tx = spot.x;
          actor.ty = spot.y;
        }
      }
    }

    /* 서서 둘러볼 자리 — 테이블을 피하고 다른 손님과 가장 먼 후보를 고른다 */
    function freeGuestSpot(profile, self) {
      var zone = (profile && profile.guest) || {x0: 20, y0: 76, x1: 90, y1: 96};
      var best = null;
      var bestD = -1;
      for (var t = 0; t < 14; t += 1) {
        var x = rand(zone.x0, zone.x1);
        var y = rand(zone.y0, zone.y1);
        if (profile && blockedAt(profile, x, y)) continue;
        var near = 999;
        for (var i = 0; i < actors.length; i += 1) {
          var other = actors[i];
          if (other === self || other.kind !== "guest") continue;
          var dx = other.x - x;
          var dy = (other.y - y) * 1.8;
          var dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < near) near = dd;
        }
        if (near > bestD) { bestD = near; best = {x: x, y: y}; }
      }
      if (!best) best = {x: rand(zone.x0, zone.x1), y: rand(zone.y0, zone.y1)};
      return best;
    }

    function blockedAt(profile, x, y) {
      var tables = profile.tables || [];
      for (var i = 0; i < tables.length; i += 1) {
        if (Math.abs(tables[i].x - x) < 9 && Math.abs(tables[i].y - y) < 7) return true;
      }
      return false;
    }

    function stepActor(actor, dt, now) {
      if (actor.thanksUntil > now) return;
      if (actor.kind === "floorOwner") { stepFloorOwner(actor, dt, now); return; }
      if (actor.kind === "floorSecretary") { stepFloorSecretary(actor, dt, now); return; }
      if (floorOwner?.companion === actor) {
        if (actor.bubble.classList.contains("show")) stepBubble(actor, now);
        return;
      }
      if (actor.still) { stepBubble(actor, now); return; }
      if (actor.patrol) { stepVicePatrol(actor, dt, now); return; }
      if (actor.counter || actor.standing) { stepCounter(actor, now); return; }
      if (actor.kind === "visitor") { stepVisitor(actor, dt, now); return; }
      if (actor.kind === "guest") { stepGuest(actor, dt, now); return; }
      if (reduceMotion.matches) {
        if (actor.state === "walk") {
          actor.state = "pause";
          actor.el.classList.remove("walk");
          actor.el.classList.add("idle");
        }
        stepBubble(actor, now);
        return;
      }
      if (actor.state === "walk") {
        if (moveActor(actor, dt)) return;
      } else if (now >= actor.until) {
        pickTarget(actor);
        startWalk(actor);
      }
      stepBubble(actor, now);
    }

    /* 말풍선 — 서서 일하는 동안 가끔 한마디 */
    function stepBubble(actor, now) {
      if (actor.bubble.classList.contains("show")) {
        if (now >= actor.bubbleUntil) {
          actor.bubble.classList.remove("show");
          actor.nextBubble = now + rand(4200, 9000);
        }
        return;
      }
      if (now >= actor.nextBubble && actor.state !== "walk" && actor.lines && actor.lines.length) {
        speak(actor, now);
      }
    }

    /* 말풍선이 무대 밖으로 잘리지 않게 좌우로 밀어 준다 */
    function clampBubble(actor) {
      if (!stageEl) return;
      if (mode === "floor") {
        layoutCrewTags();
        return;
      }
      actor.bubble.style.marginLeft = "0px";
      var stageRect = stageEl.getBoundingClientRect();
      var rect = actor.bubble.getBoundingClientRect();
      if (!rect.width) return;
      var shift = 0;
      if (rect.left < stageRect.left + 3) shift = stageRect.left + 3 - rect.left;
      else if (rect.right > stageRect.right - 3) shift = stageRect.right - 3 - rect.right;
      if (shift) actor.bubble.style.marginLeft = shift.toFixed(1) + "px";
    }

    function speak(actor, now) {
      var shownCount = 0;
      for (var i = 0; i < actors.length; i += 1) {
        if (actors[i] !== actor && actors[i].bubble.classList.contains("show")) shownCount += 1;
      }
      if (shownCount >= 3) {
        actor.nextBubble = now + 1200;
        return;
      }
      if (actor.counter) {
        var talking = actors.some(function (other) {
          return other !== actor && other.counter && other.bubble.classList.contains("show");
        });
        if (talking) { actor.nextBubble = now + 900; return; }
      }
      var line;
      if (actor.firstLine) {
        /* 첫 마디는 정해 둔 첫 인사말 — 등장하자마자 "어서 오세요!" */
        line = actor.lines[0];
        actor.firstLine = false;
      } else {
        line = pick(actor.lines);
      }
      if (actor.lastLine === line && actor.lines.length > 1) {
        line = actor.lines[(actor.lines.indexOf(line) + 1) % actor.lines.length];
      }
      actor.lastLine = line;
      actor.bubble.textContent = line;
      actor.bubble.classList.add("show");
      actor.bubbleUntil = now + rand(2600, 3800);
      actor.nextBubble = actor.bubbleUntil + rand(3800, 8000);
      clampBubble(actor);
    }

    function frame(now) {
      if (!dialog.open || document.hidden) {
        lastTime = now;
        frameId = window.requestAnimationFrame(frame);
        return;
      }
      var dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;
      if (mode === "office" && now >= nextVisitorAt) {
        spawnVisitor();
        nextVisitorAt = now + rand(5200, 9400);
      }
      /* 2027-01-01 (tax-sec-pulse-0101) — 사무실을 열어 둔 채 세금 정산(내 프로필·자동 이체 등)이나
         퀘스트 상태가 바뀌면 비서 '누르세요' 깜빡임을 바로 내린다. */
      if (mode === "office" && secretaryNudgeOn && now >= nextSecretaryNudgeCheck) {
        nextSecretaryNudgeCheck = now + 400;
        if (!taxStatementPending(getBusiness()) || !questPulse("s5-4")) clearSecretaryNudge();
      }
      if (mode === "floor" && currentProfile?.reception && currentProfile !== SHOPS["광고회사"] && now >= nextAppointmentAt
          && !actors.some(function (actor) { return actor.mode === "appointment"; })) {
        spawnGuest(currentProfile, nextGuestSprite());
      }
      for (var i = 0; i < actors.length; i += 1) stepActor(actors[i], dt, now);
      if (mode === "floor") layoutCrewTags();
      frameId = window.requestAnimationFrame(frame);
    }

    /* ---------- 인기·손님 수 실시간 갱신 ---------- */
    function refreshPopularity() {
      if (!dialog.open || mode !== "floor" || !popEls || !popEls.num) return;
      var business = getBusiness();
      var store = business.floors[level - 1];
      if (!store || !store.shop) return;
      drift = 3 * Math.sin((performance.now() / 6000) + driftSeed);
      var popularity = floorPopularity(business, store, drift);
      popEls.num.textContent = String(popularity);
      var grade = gradeOf(popularity);
      popEls.grade.textContent = grade.label;
      popEls.grade.className = "int-pop-grade t" + grade.tier;
      popEls.fill.style.width = popularity + "%";
      if (popEls.guestNum) {
        var guests = guestTarget(currentProfile, popularity, store);
        /* 값이 바로 바뀔 때는 잠시 지켜보고, 2.5초 이상 유지되면 반영한다 */
        if (guests !== guestGoal) {
          if (guestGoalPending !== guests) { guestGoalPending = guests; guestGoalSince = performance.now(); }
          else if (performance.now() - guestGoalSince > 2500) { guestGoal = guests; guestGoalPending = 0; }
        } else {
          guestGoalPending = 0;
        }
        popEls.guestNum.textContent = String(guestGoal);
        syncGuestCount(store, guestGoal);
      }
      syncStaffCount(store);
    }

    /* 손님 수가 바뀌면 한 명씩 늘리고 줄인다 (10명까지는 상한 초과 없이 한 명씩) */
    function syncGuestCount(store, target) {
      if (!figuresEl) return;
      var guests = actors.filter(function (a) { return a.kind === "guest"; });
      var profile = SHOPS[store.shop] || SHOPS["편의점"];
      if (guests.length < target) {
        spawnGuest(profile, nextGuestSprite());
      } else if (guests.length > target) {
        fadeOutActor(guests[guests.length - 1]);
      }
    }

    /* 알바 수가 바뀌면(다른 패널에서 배치) 인물 수를 맞춘다 */
    function syncStaffCount(store) {
      if (!figuresEl || mode !== "floor") return;
      var want = Math.min(store.shop === "광고회사" ? officeStaffLimit(store) : 3, Math.max(0, Number(store.staffAssigned) || 0));
      var staff = actors.filter(function (a) { return a.kind === "staff"; });
      var profile = SHOPS[store.shop] || SHOPS["편의점"];
      while (staff.length < want) {
        var namedNow = staffOnFloor(getBusiness(), level);
        staff.push(addFloorStaff(profile, namedNow[staff.length], staff.length));
      }
      while (staff.length > want) {
        var leaving = staff.pop();
        actors = actors.filter(function (a) { return a !== leaving; });
        if (leaving.crewTag) leaving.crewTag.remove();
        if (leaving.bubble.parentNode === figuresEl) leaving.bubble.remove();
        if (leaving.el.parentNode) leaving.el.parentNode.removeChild(leaving.el);
      }
    }

    /* 주기 갱신 — 무대가 뜬 뒤 1.1초마다 인기·손님 수를 다시 센다 */
    var originalBuild = build;
    build = function () {
      originalBuild();
      if (refreshTimer) window.clearInterval(refreshTimer);
      refreshTimer = window.setInterval(refreshPopularity, 1100);
    };

    document.addEventListener("visibilitychange", function () {
      lastTime = 0;
    });

    /* 옷장에서 옷을 갈아입으면 사무실에 앉아 있는 사장 그림도 그 자리에서 다시 그린다.
       (현민 님 2026-12-05: 사무실에서 옷장을 열어 갈아입고 닫으면 바뀐 차림으로 보여야) */
    function refreshPlayer() {
      var player = getPlayer();
      if (!player || !player.char || !charSVG) return;
      actors.forEach(function (a) {
        if (a.kind !== "boss" || !a.art) return;
        a.art.innerHTML = charSVG(player.char, {frame: "full"});
        /* 3D 기본 세트 ↔ 2D 차림이 바뀌면 앉은 자리에서 키도 같이 맞춘다. */
        var is3d = !!(a.art.querySelector("[data-hero3d]"));
        a.el.classList.toggle("is-hero3d", is3d);
        a.el.classList.toggle("standing", is3d);
        a.el.classList.toggle("seated", !is3d);
        var seat = OFFICE.bossSeat;
        a.el.classList.remove("is-hero3d-seat");
        var tableSeat = is3d ? boss3dSeat(a.el, a.art, player, seat) : null;
        a.base = tableSeat ? tableSeat.h : (is3d ? (seat.h3d || seat.h) : seat.h);
        a.x = a.tx = tableSeat ? tableSeat.x : (is3d ? (seat.x3d != null ? seat.x3d : seat.x) : seat.x);
        a.y = a.ty = tableSeat ? tableSeat.y : (is3d ? (seat.y3d != null ? seat.y3d : seat.y) : seat.y);
        placeActor(a, true);
      });
      /* 옷장에서 커피·텀블러를 바꾸거나 내려놓으면 책상 위 한 잔도 그 자리에서 바뀐다(2027-01-01) */
      if (mode === "office" && stageEl && stageEl.classList.contains("office")) syncOfficeCoffee(getBusiness(), player);
    }

    /* 2026-12-26 현민 님 — 점장·부점장·직원 상태창의 [점장 변경]·[부점장 변경]·[직원 변경]이
       이 층 매장의 기존 자리 선택 시트(점장·부점장 선택 · 직원 배치)를 바로 연다.
       그 층 매장을 연 뒤(이미 열려 있으면 그대로) 시트를 띄운다. */
    function openPostPickerAt(floorNo, role) {
      var business = getBusiness();
      if (!business || !Array.isArray(business.floors) || !business.floors.length) return;
      var floor = clamp(Number(floorNo) || 1, 1, business.floors.length);
      var store = business.floors[floor - 1];
      if (!store || !store.shop) return;
      open(floor);
      openPostPicker(role === "vice" ? "vice" : "manager");
    }
    function openStaffPickerAt(floorNo) {
      var business = getBusiness();
      if (!business || !Array.isArray(business.floors) || !business.floors.length) return;
      var floor = clamp(Number(floorNo) || 1, 1, business.floors.length);
      var store = business.floors[floor - 1];
      if (!store || !store.shop) return;
      open(floor);
      openStaffPicker();
    }

    /* 사장 명패를 샀는데 사장실을 열어 둔 상태면 그 자리에서 무대를 다시 그린다(2026-12-27) */
    function refreshOffice() {
      if (dialog.open && mode === "office") build();
    }

    /* 매장 내방 중 사장(주인공)의 지금 자리·단계 — 탭 이동 확인용 읽기 전용 통로(2026-12-27) */
    function floorOwnerInfo() {
      if (!floorOwner) return null;
      var route = floorOwner.visitRoute || [];
      var dest = route.length ? route[route.length - 1] : {x: floorOwner.tx, y: floorOwner.ty};
      return {x: floorOwner.x, y: floorOwner.y, tx: floorOwner.tx, ty: floorOwner.ty,
        destX: dest.x, destY: dest.y,
        phase: floorOwner.phase, state: floorOwner.state, leaving: !!floorOwner.leaving,
        routeLength: route.length};
    }

    var api = {open: open, close: close, reopen: reopen, refreshPlayer: refreshPlayer, refreshOffice: refreshOffice,
      floorOwnerInfo: floorOwnerInfo,
      openPostPicker: openPostPickerAt, openStaffPicker: openStaffPickerAt,
      isOpen: function () { return dialog.open; }};
    window.SGBInterior = api;
    return api;
  }

  window.createInterior = createInterior;
})();
