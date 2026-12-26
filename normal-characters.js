"use strict";

// 일반·인플루언서·연예인 역사 인물 20명 — SD 초상은 assets/sd-normal/{name}.webp (투명 배경, 높이 256px).
// eventGroup — 이벤트 분기용 3분류: "일반인" / "인플루언서" / "연예인".
//   · 일반인: 회사원 · 학생 · 타 매장 알바 · 특수직 (직원·방문객 후보)
//   · 인플루언서: 사회부 기자 · 유튜버 (섭외·취재 이벤트 후보)
//   · 연예인: 탑클래스 가수 · 탑클래스 배우 (레드카펫·공연 이벤트 후보)
// roleType — 게임 쪽 큰 구분: "일반인" 또는 "인플루언서" (연예인도 인플루언서로 취급).
// subCategory — 화면에 보여 줄 세부 직군명.
// job — 한 줄 직업 표기.
const NORMAL_CHARACTERS = [
  {"name":"차민재","nationality":"한국","gender":"남","age":30,"eventGroup":"일반인","category":"특수직","subCategory":"전직 래퍼","roleType":"일반인","job":"전직 래퍼","bio":"작은 공연장에서 ‘박자’라는 이름으로 활동하던 래퍼. 주문이 밀려도 리듬을 잃지 않고, 마감 뒤에는 카운터에서 떠오른 한 줄을 노트에 적는다.","portraitImage":"assets/normal/차민재.webp","sdImage":"assets/sd-normal/차민재.webp","usePortraitInProfile":true,"stats":{"diligence":49,"skill":48,"chemistry":58,"reputation":53}},
  // ── 일반인 · 회사원
  {"name": "세종대왕", "nationality": "한국", "eventGroup": "일반인", "category": "회사원", "subCategory": "회사원", "roleType": "일반인", "job": "IT 스타트업 기획팀 대리",
    "bio": "야근 중에도 새 프로젝트 이름을 직접 지어 주는 기획팀 대리. 보고서보다 발표가 빠르다.",
    "sdImage": "assets/sd-normal/세종대왕.webp"},
  {"name": "사카모토 료마", "nationality": "일본", "eventGroup": "일반인", "category": "회사원", "subCategory": "회사원", "roleType": "일반인", "job": "영업팀 과장",
    "bio": "계약서 한 장을 바꾸는 영업팀 과장. 회식 자리에서 회사 두 개를 합쳐 놓는다.",
    "sdImage": "assets/sd-normal/사카모토 료마.webp"},

  // ── 일반인 · 학생
  {"name": "허난설헌", "nationality": "한국", "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인", "job": "문예창작과 대학생",
    "bio": "과제와 카페 알바 사이에서 시를 쓰는 문예창작과 2학년. 아이스커피는 항상 두 잔이다.",
    "sdImage": "assets/sd-normal/허난설헌.webp"},
  {"name": "윌버 라이트", "nationality": "미국", "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인", "job": "공대생 · 드론 동아리",
    "bio": "과제로 만든 드론이 진짜 하늘을 나는 공대 4학년. 동아리방에서 밤을 새운다.",
    "sdImage": "assets/sd-normal/윌버 라이트.webp"},

  // ── 일반인 · 타 매장 알바
  {"name": "김홍도", "nationality": "한국", "eventGroup": "일반인", "category": "타 매장 알바", "subCategory": "타 매장 알바", "roleType": "일반인", "job": "카페 바리스타",
    "bio": "옆집 카페 바리스타. 라떼아트가 그림처럼 나와서 손님이 마시기 전에 사진부터 찍는다.",
    "sdImage": "assets/sd-normal/김홍도.webp"},
  {"name": "미야모토 무사시", "nationality": "일본", "eventGroup": "일반인", "category": "타 매장 알바", "subCategory": "타 매장 알바", "roleType": "일반인", "job": "치킨집 배달",
    "bio": "치킨집 배달 알바. 자전거로 30분 거리를 15분에 끊고 치킨은 흔들리지 않는다.",
    "sdImage": "assets/sd-normal/미야모토 무사시.webp"},

  // ── 일반인 · 특수직
  {"name": "신사임당", "nationality": "한국", "eventGroup": "일반인", "category": "특수직", "subCategory": "특수직", "roleType": "일반인", "job": "웹툰 어시스턴트",
    "bio": "숏폼 웹툰 어시스턴트. 잉어와 오이가 나오는 배경 컷은 전부 그녀 손끝에서 나온다.",
    "sdImage": "assets/sd-normal/신사임당.webp"},
  {"name": "오노노 코마치", "nationality": "일본", "eventGroup": "일반인", "category": "특수직", "subCategory": "특수직", "roleType": "일반인", "job": "타로 상담사",
    "bio": "백인일수 카드로 보는 타로 상담사. 오늘 뽑아 주는 카드는 늘 '기다림'이다.",
    "sdImage": "assets/sd-normal/오노노 코마치.webp"},
  {"name": "링컨", "nationality": "미국", "eventGroup": "일반인", "category": "특수직", "subCategory": "특수직", "roleType": "일반인", "job": "심야 대리운전 기사",
    "bio": "키 193cm 심야 대리운전 기사. 접이식 자전거를 톱햇 옆에 나란히 세워 둔다.",
    "sdImage": "assets/sd-normal/링컨.webp"},
  {"name": "마크 트웨인", "nationality": "미국", "eventGroup": "일반인", "category": "특수직", "subCategory": "특수직", "roleType": "일반인", "job": "반려동물 미용사",
    "bio": "고양이 전문 반려동물 미용사. 흰 정장에 털이 묻는 건 전혀 개의치 않는다.",
    "sdImage": "assets/sd-normal/마크 트웨인.webp"},

  // ── 인플루언서 · 사회부 기자
  {"name": "박지원", "nationality": "한국", "eventGroup": "인플루언서", "category": "사회부 기자", "subCategory": "사회부 기자", "roleType": "인플루언서", "job": "탐사보도 기자",
    "bio": "발로 뛰는 탐사보도 담당. 취재 수첩이 열하일기만큼 두꺼워질 때 특종이 터진다.",
    "portraitImage": "assets/normal/박지원.webp", "sdImage": "assets/sd-normal/박지원.webp"},
  {"name": "프랭클린", "nationality": "미국", "eventGroup": "인플루언서", "category": "사회부 기자", "subCategory": "사회부 기자", "roleType": "인플루언서", "job": "사회부 데스크",
    "bio": "인쇄소에서 신문까지 직접 찍어 본 사회부 데스크. 취재 아이디어가 떠오르면 연날리기를 시작한다.",
    "portraitImage": "assets/normal/프랭클린.webp", "sdImage": "assets/sd-normal/프랭클린.webp"},
  {"name": "후쿠자와 유키치", "nationality": "일본", "eventGroup": "인플루언서", "category": "사회부 기자", "subCategory": "사회부 기자", "roleType": "인플루언서", "job": "논설위원",
    "bio": "사설 한 편으로 동네를 깨우는 논설위원. '학문의 권장' 시리즈는 지금도 1면을 채운다.",
    "portraitImage": "assets/normal/후쿠자와 유키치.webp", "sdImage": "assets/sd-normal/후쿠자와 유키치.webp"},

  // ── 인플루언서 · 유튜버
  {"name": "장영실", "nationality": "한국", "eventGroup": "인플루언서", "category": "유명 유튜버", "subCategory": "유튜버", "roleType": "인플루언서", "job": "발명 실험 채널",
    "bio": "구독자 100만 발명 채널 운영자. 측우기를 만들어 놓고 '이게 왜 되는 거지?'라고 중얼거린다.",
    "portraitImage": "assets/normal/장영실.webp", "sdImage": "assets/sd-normal/장영실.webp"},
  {"name": "오다 노부나가", "nationality": "일본", "eventGroup": "인플루언서", "category": "유명 유튜버", "subCategory": "유튜버", "roleType": "인플루언서", "job": "역사 브이로그",
    "bio": "전국시대 브이로그 채널 주인장. '인생 50년' 시리즈가 오늘도 조회수 1위다.",
    "portraitImage": "assets/normal/오다 노부나가.webp", "sdImage": "assets/sd-normal/오다 노부나가.webp"},
  {"name": "에밀리 디킨슨", "nationality": "미국", "eventGroup": "인플루언서", "category": "유명 유튜버", "subCategory": "유튜버", "roleType": "인플루언서", "job": "방구석 브이로그",
    "bio": "집 밖을 나가지 않고 찍는 방구석 브이로그. 짧은 시 한 줄에 댓글 1만 개가 달린다.",
    "portraitImage": "assets/normal/에밀리 디킨슨.webp", "sdImage": "assets/sd-normal/에밀리 디킨슨.webp"},

  // ── 연예인 · 탑클래스 가수
  {"name": "황진이", "nationality": "한국", "eventGroup": "연예인", "category": "탑클래스 가수", "subCategory": "탑클래스 가수", "roleType": "인플루언서", "job": "가객 출신 디바",
    "bio": "한 소절에 객석을 조용하게 만드는 탑클래스 가수. 앵콜 무대에서 시조를 하나 던진다.",
    "portraitImage": "assets/normal/황진이.webp", "sdImage": "assets/sd-normal/황진이.webp"},
  {"name": "이즈모노 오쿠니", "nationality": "일본", "eventGroup": "연예인", "category": "탑클래스 가수", "subCategory": "탑클래스 가수", "roleType": "인플루언서", "job": "퍼포먼스 가수",
    "bio": "무대 문법을 새로 쓴 퍼포머. 오프닝 한 동작에 조명과 카메라가 따라온다.",
    "portraitImage": "assets/normal/이즈모노 오쿠니.webp", "sdImage": "assets/sd-normal/이즈모노 오쿠니.webp"},

  // ── 연예인 · 탑클래스 배우
  {"name": "다테 마사무네", "nationality": "일본", "eventGroup": "연예인", "category": "탑클래스 배우", "subCategory": "탑클래스 배우", "roleType": "인플루언서", "job": "안대 액션 배우",
    "bio": "안대가 트레이드마크인 액션 배우. 대역 없이 액션 한 큐를 끝내고 트로피를 든다.",
    "portraitImage": "assets/normal/다테 마사무네.webp", "sdImage": "assets/sd-normal/다테 마사무네.webp"},
  {"name": "아멜리아 에어하트", "nationality": "미국", "eventGroup": "연예인", "category": "탑클래스 배우", "subCategory": "탑클래스 배우", "roleType": "인플루언서", "job": "스턴트 배우",
    "bio": "직접 조종하며 찍는 스턴트 배우. 비행기 액션 장면만큼은 대역을 쓰지 않는다.",
    "portraitImage": "assets/normal/아멜리아 에어하트.webp", "sdImage": "assets/sd-normal/아멜리아 에어하트.webp"},
];
