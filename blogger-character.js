"use strict";

// 인플루언서 그룹 '블로거' 캐릭터 1명 — 초상화 + SD 세트.
// 기존 5개 캐릭터 파일(promo-girls.js · normal-characters.js · staff-characters.js · student-girls.js · sd-citizens-extra.js)과
// 같은 필드 규칙을 쓴다. 화면 연결(<script>)은 일괄 배포 때 붙인다.
// portraitImage: assets/blogger/{id}.webp (768×1024, 3:4)
// sdImage: assets/sd-blogger/{id}.webp (높이 256px, 투명 배경)
const BLOGGER_CHARACTER = {
  "id": "hayun", "name": "하윤", "job": "매장 리뷰 블로거",
  "eventGroup": "인플루언서", "subCategory": "블로거", "age": 31,
  "roleType": "인플루언서",
  "concept": "밤색 짧은 단발 · 번트 오렌지 니트 · 가죽 카메라 스트랩 · 창가 자리의 클래식 카메라",
  "bio": "동네 매장만 800곳 넘게 다닌 맛집·매장 리뷰 블로거. 별점은 짜게 주는 편이지만, 한 번 '여기 진짜다' 싶으면 그 집은 다음 주까지 줄이 선다.",
  "portraitImage": "assets/blogger/hayun.webp",
  "sdImage": "assets/sd-blogger/hayun.webp"
};

// 이벤트 화면에서 쓰기 쉽게 배열로도 묶어 둔다.
const BLOGGER_CHARACTERS = [BLOGGER_CHARACTER];

if (typeof window !== "undefined") {
  window.BLOGGER_CHARACTER = BLOGGER_CHARACTER;
  window.BLOGGER_CHARACTERS = BLOGGER_CHARACTERS;
}
