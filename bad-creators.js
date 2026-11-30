"use strict";

// '악성' 인플루언서(악플·악성 리뷰 생태계) 4명 — 초상화 + SD 세트.
// promo-girls.js와 같은 필드 규칙에, 나쁜 쪽 표시용 side: "악성"과 tone 태그를 더했다.
// portraitImage: assets/bad-creators/{id}.webp (768×1024, 3:4)
// sdImage: assets/sd-bad-creators/{id}.webp (높이 256px, 투명 배경)
const BAD_CREATORS = [
  {
    "id": "dohyun", "name": "백도현", "job": "고발 채널 유튜버",
    "eventGroup": "인플루언서", "subCategory": "유튜버", "age": 32,
    "roleType": "인플루언서", "side": "악성", "tone": "폭로",
    "concept": "기름진 얇은 흑발이 이마에 붙은 머리 · 올리브색 낡은 후디 · 어깨가 굽은 자세 · 클립 마이크 · 휴대폰 짐벌",
    "bio": "제보 메일함이 하루에 서른 통씩 쌓이는 고발 채널 운영자. 확인이 끝나기 전에 '단독 폭로'라는 제목부터 올리고, 틀린 건 다음 영상에서 조용히 넘어간다. 카메라는 늘 내려다보는 각도로 잡는다.",
    "portraitImage": "assets/bad-creators/dohyun.webp",
    "sdImage": "assets/sd-bad-creators/dohyun.webp"
  },
  {
    "id": "sera", "name": "문세라", "job": "맛집 리뷰 블로거",
    "eventGroup": "인플루언서", "subCategory": "블로거", "age": 27,
    "roleType": "인플루언서", "side": "악성", "tone": "별점 테러",
    "concept": "푸석한 탈색 모발에 자란 뿌리 · 삐뚤게 걸친 오버핏 니트 · 카페 창가 · 노트북",
    "bio": "리뷰 상위 노출만 노리고 별점 1점을 남기는 맛집 블로그를 한다. 먹어 보지 않은 메뉴도 사진 한 장이면 리뷰가 완성되고, 사장님이 댓글을 달면 그 댓글을 스크린샷으로 다시 포스팅한다.",
    "portraitImage": "assets/bad-creators/sera.webp",
    "sdImage": "assets/sd-bad-creators/sera.webp"
  },
  {
    "id": "yumi", "name": "차유미", "job": "협찬 리뷰 블로거",
    "eventGroup": "인플루언서", "subCategory": "블로거", "age": 35,
    "roleType": "인플루언서", "side": "악성", "tone": "뒷광고",
    "concept": "곱슬 펌에 검은 뿌리가 자란 머리 · 어울리지 않는 체크 블레이저 · 과한 반짝이 메이크업 · 집 책상 · 뜯지 않은 택배 상자",
    "bio": "'내돈내산'을 붙여 놓고 뜯지도 않은 택배 상자에 제품 사진을 찍는 협찬 전문 블로거다. 광고 표시는 언제나 본문 맨 아래, 회색 작은 글씨로 넣는다.",
    "portraitImage": "assets/bad-creators/yumi.webp",
    "sdImage": "assets/sd-bad-creators/yumi.webp"
  },
  {
    "id": "minhyuk", "name": "권민혁", "job": "클릭베이트 유튜버",
    "eventGroup": "인플루언서", "subCategory": "유튜버", "age": 24,
    "roleType": "인플루언서", "side": "악성", "tone": "낚시",
    "concept": "기름진 덮은 머리 · 늘어난 그래픽 티셔츠 · 목에 비뚤게 건 헤드폰 · 광각 셀카",
    "bio": "'충격' '결국 터졌다' 같은 제목만 잘 뽑는 20대 유튜버. 확인은 영상 올리고 나서 한다. 조회수가 안 나오면 같은 영상을 다른 제목과 다른 썸네일로 다시 올린다.",
    "portraitImage": "assets/bad-creators/minhyuk.webp",
    "sdImage": "assets/sd-bad-creators/minhyuk.webp"
  }
];

// 나중에 게임 이벤트에서 성향별로 뽑아 쓰기 쉽게 묶어 둔다.
const BAD_CREATORS_BY_TONE = BAD_CREATORS.reduce((acc, creator) => {
  (acc[creator.tone] = acc[creator.tone] || []).push(creator);
  return acc;
}, {});

if (typeof window !== "undefined") {
  window.BAD_CREATORS = BAD_CREATORS;
  window.BAD_CREATORS_BY_TONE = BAD_CREATORS_BY_TONE;
}
