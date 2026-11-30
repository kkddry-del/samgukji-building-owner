"use strict";

// 생활 직업군 일반인 20명 — 초상화 + SD 세트 (2026-11-30 추가).
// 기존 일반인 26명(normal-characters.js 역사 인물 10명 · promo-girls.js 홍보 여성 6명 · student-girls.js 여학생 10명)과
// 직업·학교급·이름이 겹치지 않게 따로 둔 파일입니다. (게임 코드 연동은 아직 하지 않았습니다.)
// 이름은 세 갈래를 섞었습니다 — 역사 인물 7명(유관순·허준·정약용·클레오파트라·나폴레옹·에디슨·마리 퀴리),
//   흔한 국내 이름 7명(김태수·이정희·박선영·강민구·윤정아·최병호·한지연),
//   일반 외국인 이름 6명(마이클·소피아·카를로스·엘레나·그레이스·사미르).
// portraitImage: assets/citizens-extra/{name}.webp (768×1024, 3:4, WebP)
// sdImage:       assets/sd-citizens-extra/{name}.webp (높이 256px, 투명 배경 RGBA WebP)
// workplace — 근무지 표기. prop — 손에 들거나 차고 있는 소품 한 가지.
const CITIZENS_EXTRA = [
  // ── 역사 인물
  {
    "id": "yu-gwansun", "name": "유관순", "nameEn": "Yu Gwansun", "nationality": "한국", "gender": "여", "age": 28,
    "eventGroup": "일반인", "category": "교육", "subCategory": "학원 강사", "roleType": "일반인",
    "job": "역사·논술 학원 강사", "workplace": "모란 역사논술학원",
    "prop": "흰 분필과 만국기 꽂이",
    "concept": "어깨까지 오는 검은 단발에 흰 리본 머리핀 · 남색 니트 베스트 위 흰 셔츠 · 무릎까지 오는 회색 스커트 · 손에 든 흰 분필과 책상 위 만국기 꽂이",
    "bio": "수업 종이 울리기 전에 교실 문을 열어 두는 역사 논술 강사. '대한 독립 만세'를 외우게 하는 대신, 그날 아이들이 왜 교문을 나섰는지부터 설명한다.",
    "portraitImage": "assets/citizens-extra/유관순.webp",
    "sdImage": "assets/sd-citizens-extra/유관순.webp"
  },
  {
    "id": "heo-jun", "name": "허준", "nameEn": "Heo Jun", "nationality": "한국", "gender": "남", "age": 39,
    "eventGroup": "일반인", "category": "의료·약국", "subCategory": "약국 직원", "roleType": "일반인",
    "job": "약국 직원", "workplace": "수진동 새봄약국",
    "prop": "약봉투와 고무도장",
    "concept": "짧게 깎은 검은 머리 · 흰 약국 근무복 위 옅은 하늘색 셔츠 · 목에 건 얇은 안경줄 · 손에 든 약봉투와 이름을 찍는 고무도장",
    "bio": "처방전을 읽다가 손님이 놓친 복용 시간까지 다시 적어 주는 약국 직원. 아픈 사람 앞에서는 목소리가 한 톤 낮아진다.",
    "portraitImage": "assets/citizens-extra/허준.webp",
    "sdImage": "assets/sd-citizens-extra/허준.webp"
  },
  {
    "id": "jeong-yakyong", "name": "정약용", "nameEn": "Jeong Yakyong", "nationality": "한국", "gender": "남", "age": 43,
    "eventGroup": "일반인", "category": "부동산", "subCategory": "공인중개사", "roleType": "일반인",
    "job": "공인중개사", "workplace": "하대원동 한결부동산",
    "prop": "줄자와 등기부등본",
    "concept": "옆으로 넘긴 검은 머리에 조금 긴 앞머리 · 베이지 재킷 위 흰 셔츠 · 가슴 주머니에 꽂은 노란 줄자 · 손에 든 등기부등본철",
    "bio": "계약서를 읽을 때 집주인보다 세입자 쪽에 한 줄 더 설명해 주는 중개사. 거중기 대신 줄자를 들고 다니며, 방마다 치수를 직접 잰다.",
    "portraitImage": "assets/citizens-extra/정약용.webp",
    "sdImage": "assets/sd-citizens-extra/정약용.webp"
  },
  {
    "id": "cleopatra", "name": "클레오파트라", "nameEn": "Cleopatra", "nationality": "이집트", "gender": "여", "age": 33,
    "eventGroup": "일반인", "category": "미용", "subCategory": "헤어 미용사", "roleType": "일반인",
    "job": "헤어 미용사", "workplace": "야탑동 살롱드림",
    "prop": "가위와 빗",
    "concept": "짧게 친 앞머리의 검은 단발 · 금색 헤어핀 · 검은 작업복 위 검은 가죽 앞치마 · 허리 벨트에 꽂은 은색 가위와 검은 빗",
    "bio": "가위를 들기 전에 거울 속 얼굴을 30초 더 들여다보는 미용사. '머리 하나로 사람이 바뀐다'가 그녀가 지키는 유일한 원칙이다.",
    "portraitImage": "assets/citizens-extra/클레오파트라.webp",
    "sdImage": "assets/sd-citizens-extra/클레오파트라.webp"
  },
  {
    "id": "napoleon", "name": "나폴레옹", "nameEn": "Napoleon", "nationality": "프랑스", "gender": "남", "age": 31,
    "eventGroup": "일반인", "category": "운송·배달", "subCategory": "배달 라이더", "roleType": "일반인",
    "job": "배달 라이더", "workplace": "성남동 배달대행",
    "prop": "등에 멘 배달 가방",
    "concept": "짧은 검은 머리 · 검은 오토바이 재킷 · 등에 멘 네이비 배달 가방 · 왼 손목의 방수 시계 · 장갑 낀 두 손",
    "bio": "동네 골목을 지도 없이 그리는 배달 라이더. '내 사전에 늦는다는 없다'고 말할 때만 목소리가 한 톤 커진다.",
    "portraitImage": "assets/citizens-extra/나폴레옹.webp",
    "sdImage": "assets/sd-citizens-extra/나폴레옹.webp"
  },
  {
    "id": "edison", "name": "에디슨", "nameEn": "Edison", "nationality": "미국", "gender": "남", "age": 26,
    "eventGroup": "일반인", "category": "매장 알바", "subCategory": "편의점 야간 알바", "roleType": "일반인",
    "job": "편의점 야간 알바", "workplace": "상대원동 편의점 야간",
    "prop": "전구 모양 키링",
    "concept": "헝클어진 짧은 검은 머리 · 남색 편의점 조끼 위 회색 후드티 · 가슴의 명찰 · 열쇠고리에 달린 작은 전구 모양 키링",
    "bio": "밤새 꺼진 진열대 조명을 혼자 다 갈아 끼우는 야간 알바. '발명은 1%의 영감'이라는 말을 좋아하지만, 실제로는 99%를 진열대 정리에 쓴다.",
    "portraitImage": "assets/citizens-extra/에디슨.webp",
    "sdImage": "assets/sd-citizens-extra/에디슨.webp"
  },
  {
    "id": "marie-curie", "name": "마리 퀴리", "nameEn": "Marie Curie", "nationality": "프랑스", "gender": "여", "age": 38,
    "eventGroup": "일반인", "category": "의료·돌봄", "subCategory": "간호조무사", "roleType": "일반인",
    "job": "간호조무사", "workplace": "모란 한빛내과의원",
    "prop": "체온계와 혈압 수첩",
    "concept": "어깨까지 오는 밤색 머리 낮은 묶음 · 흰 간호복 위 연보라 카디건 · 목에 건 청진기 · 한 손에 든 체온계와 혈압 수첩",
    "bio": "혈압계를 두 번 재는 간호조무사. '한 번 더 재 볼게요'를 입에 달고 살아서, 오히려 환자들이 안심하고 팔을 내민다.",
    "portraitImage": "assets/citizens-extra/마리 퀴리.webp",
    "sdImage": "assets/sd-citizens-extra/마리 퀴리.webp"
  },

  // ── 흔한 국내 이름
  {
    "id": "kim-taesu", "name": "김태수", "nationality": "한국", "gender": "남", "age": 42,
    "eventGroup": "일반인", "category": "운송·배달", "subCategory": "택배 기사", "roleType": "일반인",
    "job": "택배 기사", "workplace": "성남 택배 집배센터",
    "prop": "바코드 스캐너와 작업 장갑",
    "concept": "짧은 검은 머리에 옆머리 새치 · 회색 택배 회사 조끼 위 반팔 티 · 허리 벨트에 꽂은 작업 장갑 · 손에 든 휴대용 바코드 스캐너",
    "bio": "아파트 층마다 현관 비밀번호를 다 외우고 있는 택배 기사. 무거운 상자를 내려놓을 때는 '문 앞에 두고 갑니다'를 꼭 말하고 간다.",
    "portraitImage": "assets/citizens-extra/김태수.webp",
    "sdImage": "assets/sd-citizens-extra/김태수.webp"
  },
  {
    "id": "lee-jeonghui", "name": "이정희", "nationality": "한국", "gender": "여", "age": 54,
    "eventGroup": "일반인", "category": "매장 사장", "subCategory": "세탁소 사장", "roleType": "일반인",
    "job": "세탁소 사장", "workplace": "고등동 이정희세탁소",
    "prop": "줄자와 스팀다리미",
    "concept": "짧게 곱슬한 검은 머리 · 베이지 니트 위 남색 앞치마 · 목에 건 노란 줄자 · 옆의 다림질대와 스팀다리미",
    "bio": "겨드랑이 얼룩 하나도 그냥 못 넘기는 세탁소 사장. 단골이 맡긴 정장은 소매 끝까지 손으로 다려서 돌려준다.",
    "portraitImage": "assets/citizens-extra/이정희.webp",
    "sdImage": "assets/sd-citizens-extra/이정희.webp"
  },
  {
    "id": "park-seonyeong", "name": "박선영", "nationality": "한국", "gender": "여", "age": 36,
    "eventGroup": "일반인", "category": "매장 직원", "subCategory": "정육점 직원", "roleType": "일반인",
    "job": "정육점 직원", "workplace": "성남동 정육점",
    "prop": "긴 칼과 고기 집게",
    "concept": "검은 머리 짧은 포니테일 · 흰 위생모자 · 흰 위생복 위 빨간 앞치마 · 한 손에 든 긴 칼과 다른 손의 고기 집게",
    "bio": "칼 한 번에 원하는 두께로 잘라 내는 정육점 직원. 손님 얼굴을 보고 '오늘은 국거리지' 하고 먼저 집어 준다.",
    "portraitImage": "assets/citizens-extra/박선영.webp",
    "sdImage": "assets/sd-citizens-extra/박선영.webp"
  },
  {
    "id": "gang-mingu", "name": "강민구", "nationality": "한국", "gender": "남", "age": 62,
    "eventGroup": "일반인", "category": "운송·배달", "subCategory": "택시 기사", "roleType": "일반인",
    "job": "택시 기사", "workplace": "성남 개인택시",
    "prop": "목장갑과 동전함",
    "concept": "반백의 짧은 머리 · 흰 와이셔츠 위 회색 조끼 · 운전석 대시보드의 동전함 · 한 손에 든 면 목장갑",
    "bio": "손님이 목적지를 말하기 전에 두 번 묻지 않는 택시 기사. 30년 동안 이 동네 골목이 다 바뀌었는데도 지름길만은 아직 그대로다.",
    "portraitImage": "assets/citizens-extra/강민구.webp",
    "sdImage": "assets/sd-citizens-extra/강민구.webp"
  },
  {
    "id": "yun-jeonga", "name": "윤정아", "nationality": "한국", "gender": "여", "age": 34,
    "eventGroup": "일반인", "category": "스포츠", "subCategory": "헬스 트레이너", "roleType": "일반인",
    "job": "헬스 트레이너", "workplace": "야탑동 피트니스",
    "prop": "스톱워치와 트레이닝 밴드",
    "concept": "검은 머리 높은 포니테일 · 회색 반팔 트레이닝 티 · 검은 레깅스 · 목에 건 스톱워치 · 왼 손목의 빨간 트레이닝 밴드",
    "bio": "회원이 스쿼트를 할 때 카운트를 속으로 세지 않고 소리 내어 세는 트레이너. 운동이 끝나면 '오늘 한 개 더'를 꼭 붙인다.",
    "portraitImage": "assets/citizens-extra/윤정아.webp",
    "sdImage": "assets/sd-citizens-extra/윤정아.webp"
  },
  {
    "id": "choe-byeongho", "name": "최병호", "nationality": "한국", "gender": "남", "age": 66,
    "eventGroup": "일반인", "category": "경비", "subCategory": "아파트 경비원", "roleType": "일반인",
    "job": "아파트 경비원", "workplace": "하대원동 아파트 경비실",
    "prop": "손전등과 순찰일지",
    "concept": "흰 머리를 짧게 깎은 머리 · 남색 경비 근무복 위 회색 점퍼 · 가슴의 명찰 · 손에 든 손전등과 순찰일지",
    "bio": "밤마다 단지를 세 바퀴 도는 아파트 경비원. 1층 우편함 문이 삐뚤어진 것을 보고 그냥 지나가는 법이 없다.",
    "portraitImage": "assets/citizens-extra/최병호.webp",
    "sdImage": "assets/sd-citizens-extra/최병호.webp"
  },
  {
    "id": "han-jiyeon", "name": "한지연", "nationality": "한국", "gender": "여", "age": 55,
    "eventGroup": "일반인", "category": "운송·배달", "subCategory": "버스 기사", "roleType": "일반인",
    "job": "시내버스 기사", "workplace": "성남 시내버스",
    "prop": "흰 운전 장갑",
    "concept": "짧게 친 검은 머리에 은색 머리핀 · 남색 버스 회사 조끼 위 흰 셔츠 · 목에 건 사원증 · 두 손의 흰 운전 장갑",
    "bio": "출발하기 전에 뒷자리까지 한 번 눈으로 확인하는 버스 기사. 손님이 다 앉은 걸 보고 나서야 액셀을 밟는다.",
    "portraitImage": "assets/citizens-extra/한지연.webp",
    "sdImage": "assets/sd-citizens-extra/한지연.webp"
  },

  // ── 일반 외국인 이름
  {
    "id": "michael", "name": "마이클", "nameEn": "Michael", "nationality": "미국", "gender": "남", "age": 29,
    "eventGroup": "일반인", "category": "매장 직원", "subCategory": "서점 직원", "roleType": "일반인",
    "job": "서점 직원", "workplace": "모란 동네서점",
    "prop": "영어 원서와 캔버스 토트백",
    "concept": "짧은 갈색 웨이브 머리 · 남색 니트 위 흰 셔츠 · 어깨에 멘 캔버스 토트백 · 손에 든 두꺼운 영어 원서",
    "bio": "한국에 온 지 3년 된 미국인 서점 직원. 말은 아직 느린데, 원서를 찾는 손님에게는 누구보다 빠르다.",
    "portraitImage": "assets/citizens-extra/마이클.webp",
    "sdImage": "assets/sd-citizens-extra/마이클.webp"
  },
  {
    "id": "sofia", "name": "소피아", "nameEn": "Sofia", "nationality": "스페인", "gender": "여", "age": 37,
    "eventGroup": "일반인", "category": "금융", "subCategory": "은행원", "roleType": "일반인",
    "job": "은행원", "workplace": "성남 중앙은행 지점",
    "prop": "번호표와 서류철",
    "concept": "긴 갈색 머리 낮은 포니테일 · 남색 은행 유니폼 재킷 위 흰 블라우스 · 왼쪽 가슴의 이름표 · 손에 든 번호표와 서류철",
    "bio": "외국인 손님의 통장 개설을 제일 먼저 알아보는 은행원. 서류가 하나 빠지면 창구 밖으로 나가서라도 다시 설명해 준다.",
    "portraitImage": "assets/citizens-extra/소피아.webp",
    "sdImage": "assets/sd-citizens-extra/소피아.webp"
  },
  {
    "id": "carlos", "name": "카를로스", "nameEn": "Carlos", "nationality": "멕시코", "gender": "남", "age": 41,
    "eventGroup": "일반인", "category": "매장 사장", "subCategory": "치킨집 사장", "roleType": "일반인",
    "job": "치킨집 사장", "workplace": "금광동 카를로스치킨",
    "prop": "치킨 집게와 주문 메모",
    "concept": "짧은 검은 곱슬머리와 턱수염 · 흰 반팔 티 위 빨간 앞치마 · 손에 든 긴 치킨 집게와 주문 메모지",
    "bio": "한국에 12년 살아서 사투리부터 배운 치킨집 사장. '순살이요?' 하고 되묻는 말투가 옆집 아저씨와 똑같다.",
    "portraitImage": "assets/citizens-extra/카를로스.webp",
    "sdImage": "assets/sd-citizens-extra/카를로스.webp"
  },
  {
    "id": "elena", "name": "엘레나", "nameEn": "Elena", "nationality": "러시아", "gender": "여", "age": 44,
    "eventGroup": "일반인", "category": "의료·돌봄", "subCategory": "요양보호사", "roleType": "일반인",
    "job": "요양보호사", "workplace": "중원구 늘봄요양원",
    "prop": "물컵과 손수건",
    "concept": "금발을 낮게 묶은 머리 · 연두색 요양보호사 근무복 · 왼쪽 가슴의 이름표 · 손에 든 물컵과 개어 둔 손수건",
    "bio": "어르신들 이름을 한 분도 틀리지 않는 요양보호사. 말이 느린 분의 이야기는 끊지 않고 끝까지 기다려 준다.",
    "portraitImage": "assets/citizens-extra/엘레나.webp",
    "sdImage": "assets/sd-citizens-extra/엘레나.webp"
  },
  {
    "id": "grace", "name": "그레이스", "nameEn": "Grace", "nationality": "영국", "gender": "여", "age": 61,
    "eventGroup": "일반인", "category": "매장 사장", "subCategory": "문구점 사장", "roleType": "일반인",
    "job": "문구점 사장", "workplace": "상대원동 그레이스문구",
    "prop": "만년필과 색지",
    "concept": "짧게 친 은발 · 둥근 금속테 안경 · 남색 카디건 위 흰 블라우스 · 손에 든 만년필과 색지 더미",
    "bio": "동네 문구점을 30년째 지키는 사장. 아이들이 사러 온 색종이 개수를 세다가, 모자라면 한 장을 더 넣어 준다.",
    "portraitImage": "assets/citizens-extra/그레이스.webp",
    "sdImage": "assets/sd-citizens-extra/그레이스.webp"
  },
  {
    "id": "samir", "name": "사미르", "nameEn": "Samir", "nationality": "네팔", "gender": "남", "age": 59,
    "eventGroup": "일반인", "category": "공공", "subCategory": "환경미화원", "roleType": "일반인",
    "job": "환경미화원", "workplace": "중원구 청소행정",
    "prop": "빗자루와 집게",
    "concept": "반백의 짧은 검은 머리 · 주황 형광 안전조끼 위 남색 작업복 · 손에 든 대걸레 빗자루와 긴 집게",
    "bio": "새벽 네 시에 나와 골목을 쓸고 가는 환경미화원. 담배꽁초를 주우면서도 누가 버렸는지는 묻지 않는다.",
    "portraitImage": "assets/citizens-extra/사미르.webp",
    "sdImage": "assets/sd-citizens-extra/사미르.webp"
  }
];

// 직업별 묶음 — 매장 알바 후보로 한 명씩 뽑아 쓸 때
const CITIZENS_EXTRA_BY_JOB = CITIZENS_EXTRA.reduce((acc, person) => {
  (acc[person.job] = acc[person.job] || []).push(person);
  return acc;
}, {});

// 직군(category)별 묶음 — 매장 손님으로 채울 때
const CITIZENS_EXTRA_BY_CATEGORY = CITIZENS_EXTRA.reduce((acc, person) => {
  (acc[person.category] = acc[person.category] || []).push(person);
  return acc;
}, {});

if (typeof window !== "undefined") {
  window.CITIZENS_EXTRA = CITIZENS_EXTRA;
  window.CITIZENS_EXTRA_BY_JOB = CITIZENS_EXTRA_BY_JOB;
  window.CITIZENS_EXTRA_BY_CATEGORY = CITIZENS_EXTRA_BY_CATEGORY;
}
