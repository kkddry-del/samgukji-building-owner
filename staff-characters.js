"use strict";

// 사장실 인터뷰 연출용 촬영 스태프 8명 — 초상화 + SD 세트.
// 기자(인터뷰이·인터뷰어) 뒤에 세워 두면 실제 뉴스·유튜브 인터뷰 현장처럼 보이도록 만든 스태프입니다.
// portraitImage: assets/staff/{name}.webp (768×1024, 3:4, WebP)
// sdImage:       assets/sd-staff/{name}.webp (높이 256px, 투명 배경 RGBA WebP)
// role: 직책(이 화면에 그대로 표시) · group: 현장 팀 묶음(카메라·조명·음향·진행·취재)
const STAFF_CHARACTERS = [
  {
    "id": "gang-minseok", "name": "강민석", "gender": "남", "age": 36,
    "role": "카메라 감독", "group": "카메라", "department": "촬영 스태프",
    "prop": "방송용 캠코더",
    "concept": "짧은 검은 머리 · 검은 후드집업 + 검은 방송용 조끼 · 양쪽 헤드폰 · 어깨에 방송용 캠코더",
    "bio": "어깨에 캠코더를 얹으면 그 자리가 곧 생방송. 구도 한 번 잡는 데 10초도 안 걸린다.",
    "portraitImage": "assets/staff/강민석.webp",
    "sdImage": "assets/sd-staff/강민석.webp"
  },
  {
    "id": "bae-suhyeon", "name": "배수현", "gender": "여", "age": 28,
    "role": "부 카메라(핸드헬드)", "group": "카메라", "department": "촬영 스태프",
    "prop": "핸드헬드 시네마 카메라",
    "concept": "갈색 낮은 묶음머리 · 검은 캡모자 · 차콜 반팔티 · 카고 팬츠 · 두 손으로 든 소형 시네마 카메라",
    "bio": "삼각대 없이 두 손으로 들고 다니는 부 카메라. 인터뷰이 손끝 하나까지 놓치지 않는다.",
    "portraitImage": "assets/staff/배수현.webp",
    "sdImage": "assets/sd-staff/배수현.webp"
  },
  {
    "id": "mun-taeho", "name": "문태호", "gender": "남", "age": 42,
    "role": "조명 기사", "group": "조명", "department": "촬영 스태프",
    "prop": "LED 소프트박스",
    "concept": "짧은 검은 머리(새치) · 수염 자국 · 검은 반팔티 · 공구 벨트(테이프 두 롤) · 스탠드에 세운 LED 소프트박스",
    "bio": "얼굴에 그림자 하나 남기지 않는 조명 기사. 스탠드 세우는 소리만 들어도 각도가 나온다.",
    "portraitImage": "assets/staff/문태호.webp",
    "sdImage": "assets/sd-staff/문태호.webp"
  },
  {
    "id": "yun-garam", "name": "윤가람", "gender": "여", "age": 27,
    "role": "붐마이크 오디오 기사", "group": "음향", "department": "촬영 스태프",
    "prop": "붐폴 샷건 마이크",
    "concept": "검은 단발 · 헤드폰(한쪽 귀 뒤로) · 네이비 작업 셔츠(소매 걷음) · 긴 붐폴 + 샷건 마이크 + 털 윈드실드",
    "bio": "붐폴을 30분도 안 흔들고 버티는 오디오 기사. 목소리보다 숨소리가 먼저 들리는 걸 제일 싫어한다.",
    "portraitImage": "assets/staff/윤가람.webp",
    "sdImage": "assets/sd-staff/윤가람.webp"
  },
  {
    "id": "han-jihun", "name": "한지훈", "gender": "남", "age": 34,
    "role": "리포터(마이크)", "group": "취재", "department": "촬영 스태프",
    "prop": "핸드 마이크",
    "concept": "검은 옆가르마 · 네이비 재킷 + 흰 오픈 카라 셔츠 · 로고 없는 핸드 마이크",
    "bio": "마이크를 내미는 순간부터 표정이 프로가 되는 리포터. 첫 질문은 늘 상대를 웃게 만드는 말로 시작한다.",
    "portraitImage": "assets/staff/한지훈.webp",
    "sdImage": "assets/sd-staff/한지훈.webp"
  },
  {
    "id": "jeong-dahye", "name": "정다혜", "gender": "여", "age": 31,
    "role": "PD(진행)", "group": "진행", "department": "촬영 스태프",
    "prop": "클립보드·무전기",
    "concept": "긴 검은 머리 낮은 포니테일 · 이어피스 · 카키 유틸리티 재킷 · 클립보드와 무전기",
    "bio": "클립보드에 적힌 순서대로 촬영을 굴리는 PD. \"3분 뒤 인터뷰\" 한마디면 현장이 조용해진다.",
    "portraitImage": "assets/staff/정다혜.webp",
    "sdImage": "assets/sd-staff/정다혜.webp"
  },
  {
    "id": "no-jaemin", "name": "노재민", "gender": "남", "age": 33,
    "role": "스틸 사진기자", "group": "취재", "department": "촬영 스태프",
    "prop": "DSLR 카메라",
    "concept": "헝클어진 갈색 머리 · 옆수염 · 올리브 사진기자 조끼 · DSLR을 눈에 대고 촬영",
    "bio": "인터뷰 내내 셔터를 아끼는 스틸 사진기자. 한 장으로 그날의 표정을 다 남긴다.",
    "portraitImage": "assets/staff/노재민.webp",
    "sdImage": "assets/sd-staff/노재민.webp"
  },
  {
    "id": "choe-donguk", "name": "최동욱", "gender": "남", "age": 24,
    "role": "현장 AD", "group": "진행", "department": "촬영 스태프",
    "prop": "케이블·반사판",
    "concept": "네이비 야구모자 · 회색 후드티 · 케이블 코일과 접이식 은색 반사판",
    "bio": "케이블을 발에 걸리지 않게 깔고 반사판을 들어 얼굴을 밝히는 막내 AD. 현장에서 제일 먼저 뛰는 사람.",
    "portraitImage": "assets/staff/최동욱.webp",
    "sdImage": "assets/sd-staff/최동욱.webp"
  }
];

// 직책별 묶음 — 역할 하나씩 따로 쓰고 싶을 때
const STAFF_BY_ROLE = STAFF_CHARACTERS.reduce((acc, s) => {
  (acc[s.role] = acc[s.role] || []).push(s);
  return acc;
}, {});

// 현장 팀별 묶음 — 카메라 뒤에 세울 사람들을 한 번에 고를 때 (카메라 2 · 조명 1 · 음향 1 · 취재 2 · 진행 2)
const STAFF_BY_GROUP = STAFF_CHARACTERS.reduce((acc, s) => {
  (acc[s.group] = acc[s.group] || []).push(s);
  return acc;
}, {});

if (typeof window !== "undefined") {
  window.STAFF_CHARACTERS = STAFF_CHARACTERS;
  window.STAFF_BY_ROLE = STAFF_BY_ROLE;
  window.STAFF_BY_GROUP = STAFF_BY_GROUP;
}
