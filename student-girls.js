"use strict";

// 거리를 돌아다니는 여학생 일반인 10명 — SD + 초상화 세트.
// 일반인 그룹(eventGroup: "일반인") · 학생 계열(subCategory: "학생").
// 기존 normal-characters.js(역사 인물 20명)·promo-girls.js(홍보 여성 10명)·staff-characters.js(촬영 스태프 8명)와
// 이름이 겹치지 않게 따로 둔 파일입니다. (게임 코드 연동은 아직 하지 않았습니다.)
// portraitImage: assets/student-portraits/{name}.webp (768×1024, 3:4, WebP)
// sdImage:       assets/sd-student/{name}.webp (높이 256px, 투명 배경 RGBA WebP)
// schoolLevel · grade · major — 학교급/학년/전공 (화면에서 묶어 쓸 때)
// prop — 손에 들거나 메고 있는 소품 한 가지.
const STUDENT_GIRLS = [
  {
    "id": "go-eunchae", "name": "고은채", "gender": "여", "age": 14,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "중학교", "grade": "2학년", "major": "",
    "job": "중학교 2학년",
    "prop": "만화책이 삐져나온 백팩",
    "personality": "호기심 많고 말이 빠름",
    "concept": "짧은 단발에 빨간 머리끈 두 개 · 흰 카디건 위 교복 블라우스 · 남색 체크 스커트 · 만화책과 필통이 삐져나온 하늘색 백팩",
    "bio": "하교 종이 울리면 제일 먼저 교문을 나서는 중2. 사물함에는 만화책이 교과서보다 많지만, 급식 당번은 한 번도 빠진 적이 없다.",
    "portraitImage": "assets/student-portraits/고은채.webp",
    "sdImage": "assets/sd-student/고은채.webp"
  },
  {
    "id": "ryu-gaon", "name": "류가온", "gender": "여", "age": 17,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "고등학교", "grade": "2학년", "major": "이과 계열",
    "job": "일반계 고등학교 2학년",
    "prop": "문제집과 형광펜 세 자루",
    "personality": "조용하지만 계획은 꼼꼼함",
    "concept": "낮게 묶은 긴 생머리 · 동그란 금속테 안경 · 회색 맨투맨 위 남색 교복 재킷 · 문제집을 가슴에 안고 형광펜 세 자루를 끼워 둠",
    "bio": "내신과 모의고사를 같이 챙기는 이과 지망 고2. 자습실에서 제일 늦게 나가는데, 가방에는 늘 노란 형광펜이 세 자루 있다.",
    "portraitImage": "assets/student-portraits/류가온.webp",
    "sdImage": "assets/sd-student/류가온.webp"
  },
  {
    "id": "o-serim", "name": "오세림", "gender": "여", "age": 21,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "대학교", "grade": "3학년", "major": "사학과",
    "job": "사학과 3학년",
    "prop": "도서관 책 세 권이 든 낡은 백팩",
    "personality": "느긋하고 이야기 좋아함",
    "concept": "헝클어진 갈색 묶음머리 · 빨간 체크 셔츠 위 흰 티 · 낡은 캔버스 백팩에 도서관 책 세 권과 연필",
    "bio": "고서 연구실과 도서관을 오가는 사학과 3학년. 책 세 권을 늘 들고 다니면서, 길에서 만난 사람에게 조선시대 이야기를 먼저 꺼낸다.",
    "portraitImage": "assets/student-portraits/오세림.webp",
    "sdImage": "assets/sd-student/오세림.webp"
  },
  {
    "id": "jin-haram", "name": "진하람", "gender": "여", "age": 20,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "대학교", "grade": "2학년", "major": "화학공학과",
    "job": "화학공학과 2학년",
    "prop": "실험복과 보호 안경, 노트북",
    "personality": "호기심 많고 손이 빠름",
    "concept": "어깨까지 오는 검은 머리에 은색 머리핀 · 흰 실험복 위 크림색 스웨터 · 이마에 올린 보호 안경 · 은색 노트북",
    "bio": "실험실에서 나온 김에 그대로 편의점에 들르는 화학공학과 2학년. 실험복 주머니에는 늘 볼펜과 은색 노트북이 같이 들어 있다.",
    "portraitImage": "assets/student-portraits/진하람.webp",
    "sdImage": "assets/sd-student/진하람.webp"
  },
  {
    "id": "baek-seojeong", "name": "백서정", "gender": "여", "age": 22,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "대학교", "grade": "4학년", "major": "음악대학 피아노과",
    "job": "피아노과 4학년",
    "prop": "악보집과 나무 메트로놈",
    "personality": "차분하고 예의 바름",
    "concept": "긴 흑발 낮은 포니테일 · 검정 니트 원피스 위 베이지 카디건 · 악보 바인더와 작은 나무 메트로놈",
    "bio": "연습실 예약 시간을 1분도 놓치지 않는 피아노과 4학년. 졸업 연주를 앞두고 악보집과 메트로놈을 늘 들고 다닌다.",
    "portraitImage": "assets/student-portraits/백서정.webp",
    "sdImage": "assets/sd-student/백서정.webp"
  },
  {
    "id": "yeon-dain", "name": "연다인", "gender": "여", "age": 20,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "대학교", "grade": "2학년", "major": "미술대학 시각디자인과",
    "job": "시각디자인과 2학년",
    "prop": "태블릿과 스케치북",
    "personality": "장난기 많고 눈치 빠름",
    "concept": "끝을 보라색으로 염색한 어깨 길이 머리 · 동그란 투명 안경 · 물감 묻은 회색 앞치마 위 흰 티 · 그래픽 태블릿과 스프링 스케치북",
    "bio": "과제 마감 사흘 전부터 작업실에 사는 시각디자인과 2학년. 앞치마의 물감 자국이 이번 학기 작품 목록처럼 늘어난다.",
    "portraitImage": "assets/student-portraits/연다인.webp",
    "sdImage": "assets/sd-student/연다인.webp"
  },
  {
    "id": "myeong-yuri", "name": "명유리", "gender": "여", "age": 18,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "특성화고", "grade": "3학년", "major": "제과제빵과",
    "job": "특성화고 제과제빵과 3학년",
    "prop": "짤주머니와 밀대",
    "personality": "밝고 부지런함",
    "concept": "긴 갈색 웨이브 머리 · 작은 흰 제빵 모자 · 밀가루 묻은 흰 조리복과 앞치마 · 짤주머니와 나무 밀대",
    "bio": "학교 실습실에서 구운 빵을 친구들에게 제일 먼저 나눠 주는 제과제빵과 3학년. 볼에 밀가루를 묻히고 다니는 걸 본인만 모른다.",
    "portraitImage": "assets/student-portraits/명유리.webp",
    "sdImage": "assets/sd-student/명유리.webp"
  },
  {
    "id": "tak-hayeong", "name": "탁하영", "gender": "여", "age": 21,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "대학교", "grade": "2학년", "major": "체육학과",
    "job": "체육학과 2학년",
    "prop": "보온병과 줄넘기",
    "personality": "활발하고 뒤끝 없음",
    "concept": "검은 머리 높은 포니테일 · 파란 스포츠 머리띠 · 회색 트레이닝복 · 흰 운동화 · 스테인리스 보온병과 줄넘기",
    "bio": "아침 운동장을 세 바퀴 돌고 수업에 들어가는 체육학과 2학년. 줄넘기 기록을 스스로 재면서 하루를 시작한다.",
    "portraitImage": "assets/student-portraits/탁하영.webp",
    "sdImage": "assets/sd-student/탁하영.webp"
  },
  {
    "id": "seo-hanna", "name": "서한나", "gender": "여", "age": 21,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "대학교", "grade": "3학년", "major": "간호학과",
    "job": "간호학과 3학년",
    "prop": "청진기와 실습 가방",
    "personality": "다정하고 침착함",
    "concept": "갈색 머리 낮은 묶음 · 앞머리 · 흰 테두리가 있는 네이비 간호 실습복 · 목에 건 청진기 · 흰 실습 가방",
    "bio": "실습 병동을 오가느라 하루에 만 보를 걷는 간호학과 3학년. 청진기를 목에 건 채로 길에서 지인을 만나면 먼저 안부를 묻는다.",
    "portraitImage": "assets/student-portraits/서한나.webp",
    "sdImage": "assets/sd-student/서한나.webp"
  },
  {
    "id": "im-chaerin", "name": "임채린", "gender": "여", "age": 25,
    "eventGroup": "일반인", "category": "학생", "subCategory": "학생", "roleType": "일반인",
    "schoolLevel": "대학원", "grade": "석사 2년", "major": "생명과학과",
    "job": "생명과학과 대학원생",
    "prop": "노트북과 텀블러",
    "personality": "무뚝뚝하지만 챙길 건 챙김",
    "concept": "볼펜을 꽂은 검은 헝클어진 묶음머리 · 얇은 사각 안경 · 올리브색 오버핏 니트 · 은색 노트북과 스테인리스 텀블러",
    "bio": "새벽 실험을 마치고 아침에 논문을 고치는 대학원생. 머리에 꽂은 볼펜을 찾다가 결국 하나를 더 사는 타입이다.",
    "portraitImage": "assets/student-portraits/임채린.webp",
    "sdImage": "assets/sd-student/임채린.webp"
  }
];

// 학교급별 묶음 — 중학생·고등학생·특성화고·대학교·대학원
const STUDENT_BY_SCHOOL = STUDENT_GIRLS.reduce((acc, girl) => {
  (acc[girl.schoolLevel] = acc[girl.schoolLevel] || []).push(girl);
  return acc;
}, {});

if (typeof window !== "undefined") {
  window.STUDENT_GIRLS = STUDENT_GIRLS;
  window.STUDENT_BY_SCHOOL = STUDENT_BY_SCHOOL;
}
