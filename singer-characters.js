"use strict";

// 가수·노래하는 유튜버 9명 — 2026-12-08 "연예인은 가수가 아니잖아" 지적 뒤에 새로 만든 세트.
//   가수 8명(eventGroup "연예인") + 커버송 유튜버 1명(eventGroup "인플루언서").
//   화면 연결: index.html의 blogger-character.js 다음 줄에서 부르고, management.js influencerRoster()가
//   window.SINGER_CHARACTERS를 모아 2026-12-08 라이브에 올랐다.
// 초상: portraitImage → assets/singers/{name}.webp (768×1024, 3:4)
// SD:  sdImage → assets/sd-singers/{name}.webp (높이 256px, 투명 배경)
//   portraitImage는 지시받은 9개 필드에 더한 한 줄이다 — 다른 인플루언서 캐릭터(promo-girls·blogger)와 같은 관례.
//   빼면 SD만으로 돌아간다(personImagePath가 초상을 먼저 쓰는 화면에서만 차이가 난다).
// eventGroup — 이벤트 분기용 분류: 가수는 "연예인"(공연·레드카펫), 노래 유튜버는 "인플루언서"(섭외·취재).
// roleType — 게임 쪽 큰 구분. 전원 "인플루언서".
// subCategory — 섭외 등급 이름을 그대로 담는다: 탑클래스 가수 · 스타 가수 · 라이징 가수 · 로컬 가수.
//   (management.js influencerTierKey가 이 이름으로 등급을 고른다 — 붙일 때 influencerTierKey에 한 줄씩 추가)
// job — 한 줄 직업 표기. bio — 한두 문장 캐릭터 설명.
//
// 섭외 등급(INFLUENCER_TIERS) 대응: 탑클래스 400만·+50% · 스타 크리에이터 250만·+35% ·
//   라이징 스타 150만·+25% · 로컬 크리에이터 80만·+15%.
const SINGER_CHARACTERS = [
  // ── 연예인 · 탑클래스 가수
  {"name": "리스트", "nationality": "헝가리", "eventGroup": "연예인", "category": "탑클래스 가수", "subCategory": "탑클래스 가수", "roleType": "인플루언서", "job": "아이돌 솔로 · 피아노 퍼포먼스",
    "bio": "무대에 그랜드피아노를 세워 두고 춤까지 추는 탑클래스 솔로. 첫 곡 인트로만 나와도 객석 앞줄이 먼저 비명을 지른다.",
    "sdImage": "assets/sd-singers/리스트.webp", "portraitImage": "assets/singers/리스트.webp"},

  // ── 연예인 · 스타 가수
  {"name": "우륵", "nationality": "한국", "eventGroup": "연예인", "category": "스타 가수", "subCategory": "스타 가수", "roleType": "인플루언서", "job": "가야금 크로스오버 보컬",
    "bio": "가야금 한 대와 목소리만으로 공연장을 채우는 국악 크로스오버. 앙코르는 늘 '이 곡은 오늘 처음 연주합니다'로 시작한다.",
    "sdImage": "assets/sd-singers/우륵.webp", "portraitImage": "assets/singers/우륵.webp"},

  // ── 연예인 · 라이징 가수
  {"name": "사포", "nationality": "그리스", "eventGroup": "연예인", "category": "라이징 가수", "subCategory": "라이징 가수", "roleType": "인플루언서", "job": "발라드 싱어송라이터",
    "bio": "한 소절에 객석을 조용하게 만드는 발라드 싱어송라이터. 가사를 끝까지 부르지 않고 반쯤 남겨 두면 관객이 나머지를 채운다.",
    "sdImage": "assets/sd-singers/사포.webp", "portraitImage": "assets/singers/사포.webp"},
  {"name": "진채선", "nationality": "한국", "eventGroup": "연예인", "category": "라이징 가수", "subCategory": "라이징 가수", "roleType": "인플루언서", "job": "판소리 출신 트로트 가수",
    "bio": "판소리로 다져진 배를 그대로 트로트에 얹는 가수. 장단이 꺾이는 대목에서 객석이 저절로 손뼉을 친다.",
    "sdImage": "assets/sd-singers/진채선.webp", "portraitImage": "assets/singers/진채선.webp"},
  {"name": "부디카", "nationality": "영국", "eventGroup": "연예인", "category": "라이징 가수", "subCategory": "라이징 가수", "roleType": "인플루언서", "job": "래퍼 · 무대 장악형",
    "bio": "전쟁 노래로 사람을 모으던 여왕이 지금은 래퍼. 마이크를 쥐면 객석 전체가 후렴을 따라 외친다.",
    "sdImage": "assets/sd-singers/부디카.webp", "portraitImage": "assets/singers/부디카.webp"},

  // ── 연예인 · 로컬 가수
  {"name": "잔 다르크", "nationality": "프랑스", "eventGroup": "연예인", "category": "로컬 가수", "subCategory": "로컬 가수", "roleType": "인플루언서", "job": "동네 밴드 록 보컬",
    "bio": "작은 공연장에서 밴드와 함께 서는 록 보컬. 그날 목이 쉬어도 마지막 곡만은 원키로 부른다.",
    "sdImage": "assets/sd-singers/잔 다르크.webp", "portraitImage": "assets/singers/잔 다르크.webp"},
  {"name": "모차르트", "nationality": "오스트리아", "eventGroup": "연예인", "category": "로컬 가수", "subCategory": "로컬 가수", "roleType": "인플루언서", "job": "호텔 라운지 피아노 가수",
    "bio": "호텔 라운지에서 피아노를 치며 노래하는 신동 출신. 신청곡은 다 받아 주지만 앙코르는 안 해 준다.",
    "sdImage": "assets/sd-singers/모차르트.webp", "portraitImage": "assets/singers/모차르트.webp"},
  {"name": "김삿갓", "nationality": "한국", "eventGroup": "연예인", "category": "로컬 가수", "subCategory": "로컬 가수", "roleType": "인플루언서", "job": "행사 떠돌이 포크 가수",
    "bio": "삿갓 대신 기타 케이스를 메고 전국 축제를 떠도는 포크 가수. 노래보다 즉석에서 지어 주는 시가 더 인기가 좋다.",
    "sdImage": "assets/sd-singers/김삿갓.webp", "portraitImage": "assets/singers/김삿갓.webp"},

  // ── 인플루언서 · 노래하는 유튜버
  {"name": "오르페우스", "nationality": "그리스", "eventGroup": "인플루언서", "category": "커버송 유튜버", "subCategory": "유튜버", "roleType": "인플루언서", "job": "커버송 유튜버 · 구독자 4만",
    "bio": "새벽 두 시에 커버 영상을 올리는 노래 유튜버. 조회수는 낮아도 댓글엔 '이 목소리 진짜'가 반복된다. 섭외비도 이 중에 제일 착하다.",
    "sdImage": "assets/sd-singers/오르페우스.webp", "portraitImage": "assets/singers/오르페우스.webp"},
];

// 다른 캐릭터 파일처럼 window에도 붙여 둔다 — management.js influencerRoster()가 이 이름을 찾는다.
window.SINGER_CHARACTERS = SINGER_CHARACTERS;
