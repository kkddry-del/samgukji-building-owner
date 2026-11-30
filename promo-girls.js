"use strict";

// 홍보용 일반인 여성 캐릭터 10명 — 초상화 + SD 세트.
// 이벤트를 다르게 돌리기 위한 3분류(eventGroup): 일반인 · 인플루언서 · 연예인.
// portraitImage: assets/promo-girls/{id}.webp (768×1024, 3:4)
// sdImage: assets/sd-promo/{id}.webp (높이 256px, 투명 배경)
const PROMO_GIRLS = [
  {
    "id": "seoyeon", "name": "서연", "job": "대학생",
    "eventGroup": "일반인", "subCategory": "학생", "age": 21,
    "concept": "긴 웨이브 흑갈색 머리 · 크림 니트 카디건 · 플리츠 스커트 · 캔버스 토트백",
    "bio": "경영학과 3학년. 시험 기간에도 카페에서 노트북을 펴는 성실파라, 매장 알바생들과 금방 친해지는 밝은 첫인상.",
    "portraitImage": "assets/promo-girls/seoyeon.webp",
    "sdImage": "assets/sd-promo/seoyeon.webp"
  },
  {
    "id": "harin", "name": "하린", "job": "예술고 학생",
    "eventGroup": "일반인", "subCategory": "학생", "age": 18,
    "concept": "윤기 나는 긴 생머리 · 리본 머리핀 · 네이비 교복 블레이저 · 리본 타이",
    "bio": "예술고 실용음악과 학생. 단정한 교복 차림에 지나가는 사람들이 자꾸 돌아보지만, 정작 본인은 아직 그걸 모른다.",
    "portraitImage": "assets/promo-girls/harin.webp",
    "sdImage": "assets/sd-promo/harin.webp"
  },
  {
    "id": "jian", "name": "지안", "job": "마케팅 팀장",
    "eventGroup": "일반인", "subCategory": "커리어 우먼", "age": 29,
    "concept": "허니브라운 낮은 포니테일 · 베이지 더블 트렌치코트 · 아이스 아메리카노 · 골드 이어링",
    "bio": "대기업 마케팅팀 팀장. 아이스 아메리카노 한 잔으로 하루를 열고, 회의실보다 매장 현장을 더 좋아한다.",
    "portraitImage": "assets/promo-girls/jian.webp",
    "sdImage": "assets/sd-promo/jian.webp"
  },
  {
    "id": "yujin", "name": "유진", "job": "변호사",
    "eventGroup": "일반인", "subCategory": "커리어 우먼", "age": 31,
    "concept": "검은 단발 보브 · 골드 테 안경 · 차콜 정장 · 서류 가방",
    "bio": "상가·부동산 계약 전문 변호사. 말수는 적지만 계약서의 작은 글씨 하나도 그냥 넘기지 않는다.",
    "portraitImage": "assets/promo-girls/yujin.webp",
    "sdImage": "assets/sd-promo/yujin.webp"
  },
  {
    "id": "daeun", "name": "다은", "job": "플로리스트",
    "eventGroup": "일반인", "subCategory": "플라워숍", "age": 26,
    "concept": "밤색 웨이브 머리 · 옆머리 땋기 · 데이지 머리꽃 · 크림 린넨 앞치마 · 튤립 꽃다발",
    "bio": "골목 꽃집 '다은플라워'의 주인. 손님 얼굴보다 꽃을 먼저 보고, 그 사람에게 어울리는 꽃다발을 골라 준다.",
    "portraitImage": "assets/promo-girls/daeun.webp",
    "sdImage": "assets/sd-promo/daeun.webp"
  },
  {
    "id": "soyul", "name": "소율", "job": "카페 바리스타",
    "eventGroup": "일반인", "subCategory": "카페", "age": 24,
    "concept": "다크브라운 묶음머리 · 인디고 데님 앞치마 · 하트 라떼아트",
    "bio": "동네 카페의 바리스타. 하트 라떼아트를 그리는 손이 빠르고, 단골의 취향은 전부 외우고 있다.",
    "portraitImage": "assets/promo-girls/soyul.webp",
    "sdImage": "assets/sd-promo/soyul.webp"
  },
  {
    "id": "chaewon", "name": "채원", "job": "아이돌 연습생",
    "eventGroup": "연예인", "subCategory": "아이돌 지망생", "age": 19,
    "concept": "분홍 엔드 컬러 하이포니테일 · 오버핏 핑크 후디 · 화이트 헤드폰",
    "bio": "5년 차 아이돌 연습생. 연습실 거울 앞에서 늘 마지막까지 남는 타입이라, 데뷔만 기다리고 있다.",
    "portraitImage": "assets/promo-girls/chaewon.webp",
    "sdImage": "assets/sd-promo/chaewon.webp"
  },
  {
    "id": "yerin", "name": "예린", "job": "댄스 아이돌 지망생",
    "eventGroup": "연예인", "subCategory": "아이돌 지망생", "age": 20,
    "concept": "긴 흑발 히메컷 · 일렉트릭 블루 한 줄 · 블랙 하이넥 · 데님 재킷 · 카고 팬츠",
    "bio": "스트릿 댄스 크루 출신 아이돌 지망생. 무대 위에서만 눈빛이 확 달라진다는 말을 자주 듣는다.",
    "portraitImage": "assets/promo-girls/yerin.webp",
    "sdImage": "assets/sd-promo/yerin.webp"
  },
  {
    "id": "yuna", "name": "유나", "job": "뷰티 유튜버",
    "eventGroup": "인플루언서", "subCategory": "유튜버", "age": 25,
    "concept": "로즈브라운 웨이브 단발 · 커튼 앞머리 · 라벤더 오프숄더 니트 · 링라이트 조명",
    "bio": "구독자 40만 명대 뷰티 크리에이터. 링라이트 앞에서만큼은 표정 관리가 완벽한, 매장 협업 요청이 끊이지 않는 얼굴.",
    "portraitImage": "assets/promo-girls/yuna.webp",
    "sdImage": "assets/sd-promo/yuna.webp"
  },
  {
    "id": "sea", "name": "세아", "job": "패션 인플루언서",
    "eventGroup": "인플루언서", "subCategory": "패션 크리에이터", "age": 28,
    "concept": "긴 밤색 웨이브 머리 · 아이보리 와이드 팬츠 수트 · 골드 체인 목걸이 · 태블릿",
    "bio": "패션·라이프스타일 콘텐츠를 만드는 인플루언서. 옷 매장에 들어서면 직원들이 제일 먼저 알아보는 단골.",
    "portraitImage": "assets/promo-girls/sea.webp",
    "sdImage": "assets/sd-promo/sea.webp"
  }
];

// 이벤트 화면에서 쓰기 쉽게 묶어 둔다.
const PROMO_GIRLS_BY_GROUP = PROMO_GIRLS.reduce((acc, girl) => {
  (acc[girl.eventGroup] = acc[girl.eventGroup] || []).push(girl);
  return acc;
}, {});

if (typeof window !== "undefined") {
  window.PROMO_GIRLS = PROMO_GIRLS;
  window.PROMO_GIRLS_BY_GROUP = PROMO_GIRLS_BY_GROUP;
}
