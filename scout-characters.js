"use strict";

/* Original illustrated profile + matching SD pairs for competitor employees.
   Existing saves store names, not art IDs, so resolve by name without rewriting the roster.
   Alternate legacy names reuse the appropriate design with stable wardrobe tint, age and bio. */
const SCOUT_CHARACTER_ARCHETYPES = [
  ["김민준",15,"동네 빵집 포장 보조","식빵이 눌리지 않게 크기별로 봉투를 골라 담는다."],
  ["이서연",15,"문구점 정리 보조","자주 팔리는 색연필이 어느 칸에 있는지 빠삭하다."],
  ["박서준",16,"동네 책방 진열 보조","책등을 따라 제목을 읽다 보니 처음 온 손님에게도 책을 잘 찾아 준다."],
  ["최서윤",16,"동네 슈퍼 포장 보조","종이봉투를 손 하나로 펴는 게 특기다."],
  ["정도윤",17,"과일가게 진열 보조","잘 익은 과일과 내일 먹기 좋은 과일을 구분해 진열한다."],
  ["강지민",17,"분식집 주문 보조","떡볶이에 튀김을 몇 개 얹어달랬는지 한 번 들으면 안 잊는다."],
  ["조예준",18,"공방 정리 보조","붓과 앞치마를 색깔별로 가지런히 정리해 둔다."],
  ["윤수빈",18,"꽃집 보조","작은 꽃다발에도 계절 꽃을 한 송이씩 넣는 걸 좋아한다."],
  ["장시우",19,"동네 서점 주문 접수","절판된 책 제목도 노트에 적어 두고 비슷한 책을 찾아 준다."],
  ["임하은",19,"커피 원두점 포장 보조","원두 봉투에 날짜를 적고 향이 다른 주문이 섞이지 않게 챙긴다."],
  ["김하준",20,"자전거 수리점 접수","수리 맡긴 물건을 끝까지 기억했다가 찾으러 온 손님에게 건넨다."],
  ["이예은",20,"동네 과자점 포장","쿠키를 크기순으로 담아 흔들려도 부서지지 않게 포장한다."],
  ["박지호",21,"생활용품점 재고 보조","빈 진열대를 보면 창고에 남은 상자부터 확인한다."],
  ["최다은",21,"동네 소품점 판매 보조","손님한테 작은 파우치 하나를 골라 주는 데도 꽤 진심이다."],
  ["정주원",22,"테이크아웃 카페 주문 보조","단골의 잔 사이즈와 우유 취향을 낱낱이 기억한다."],
  ["강다은",22,"동네 마트 장부 정리","마감 후 한 칸씩 영수증을 확인하는 게 몸에 배었다."],
  ["조서연",15,"동네 빵집 포장 보조","빵집에 들르는 단골에게 오늘 들어온 빵을 알려 준다."],
  ["윤민준",16,"문구점 진열 보조","공책이 모두 같은 방향을 보게 정렬하는 게 취향이다."],
  ["장서윤",17,"동네 영화관 매표 보조","손님에게 영화 제목 대신 상영관 번호를 먼저 또박또박 알려 준다."],
  ["임도윤",18,"과일주스 가게 보조","귤 껍질을 한 번에 벗긴 날에는 혼자 살짝 뿌듯해한다."],
  ["김수빈",19,"가수 지망생","소극장 근처 가게에서 일하며, 퇴근하면 작은 연습실에서 자작곡을 불러 본다."],
  ["이예준",22,"댄서","동네 댄스팀에서 춤춘다. 공연 없는 날에는 가게에서 일하고 저녁에 동작을 맞춘다."],
  ["박하은",20,"동네 책방 보조","손님이 고른 책의 갈피에 직접 접은 종이 책갈피를 끼워 준다."],
  ["최시우",21,"자전거 대여점 접수","처음 탄다는 손님에게 사람이 적고 완만한 길부터 알려 준다."],
  ["정민준",15,"학용품점 정리 보조","방과 후 연필과 지우개를 정리하며 그림 도구를 하나씩 알아 간다."],
  ["강서연",16,"동네 책방 포장 보조","종이 책갈피를 만들고 가끔 손님이 고른 책에 끼워 준다."],
  ["조서준",17,"오락실 카운터 보조","처음 온 손님한테 동전 넣는 곳과 초보자용 기계를 알려 준다."],
  ["윤서윤",18,"화분 가게 보조","창가에 두기 좋은 작은 식물을 골라 선반 앞에 내놓는다."],
  ["장도윤",19,"제빵 지망생","동네 빵집에서 포장 일을 하고 쉬는 날마다 반죽을 연습한다."],
  ["임예은",20,"일러스트레이터 지망생","문구점 일을 마치고 나면 동네 간판을 스케치북에 옮겨 그린다."],
  ["김주원",21,"동네 슈퍼 매장 보조","끊어진 장바구니 손잡이를 보면 손님이 오기 전에 갈아 둔다."],
  ["이지우",22,"중고 음반 가게 보조","흠집이 있는 음반을 따로 살피고 손님에게 먼저 이야기한다."],
];
const SCOUT_LAST_NAMES = ["김","이","박","최","정","강","조","윤","장","임"];
const SCOUT_FIRST_NAMES = ["민준","서준","도윤","예준","시우","하준","지호","주원","지우","서연","서윤","지민","하은","수빈","예은","다은"];
const SCOUT_LEGACY_ENDINGS = [
  "메모를 남겨 다음 교대 때도 일이 끊기지 않게 한다.",
  "가까운 단골의 이름을 먼저 기억하는 편이다.",
  "손님이 뜸하면 어질러진 진열대부터 살핀다.",
  "새로 들어온 동료에게 일하는 순서를 천천히 알려 준다.",
  "하루에 한 가지씩 어제보다 익숙해지는 게 목표다.",
];
const SCOUT_ART_FILTERS = ["","hue-rotate(29deg) saturate(.87)","hue-rotate(-25deg) saturate(.9)","sepia(.12) contrast(1.06) saturate(.83)","hue-rotate(55deg) saturate(.75)","hue-rotate(-49deg) saturate(.8)"];
const SCOUT_CHARACTER_INDEX = (() => {
  const found = new Map();
  const known = new Map(SCOUT_CHARACTER_ARCHETYPES.map((row, idx) => [row[0], idx]));
  const mixes = Array(SCOUT_CHARACTER_ARCHETYPES.length).fill(1);
  for (const family of SCOUT_LAST_NAMES) for (const given of SCOUT_FIRST_NAMES) {
    const name = family + given;
    const ownDesign = known.has(name);
    const seed = SCOUT_LAST_NAMES.indexOf(family) * SCOUT_FIRST_NAMES.length + SCOUT_FIRST_NAMES.indexOf(given);
    /* 53 is coprime to 32; offers balanced legacy reuse, with fixed associations across reloads. */
    const index = ownDesign ? known.get(name) : (seed * 53 + 7) % SCOUT_CHARACTER_ARCHETYPES.length;
    const variant = ownDesign ? 0 : mixes[index]++;
    const [, age, job, bio] = SCOUT_CHARACTER_ARCHETYPES[index];
    const imageKey = String(index + 1).padStart(2, "0");
    const root = "assets/scout-staff/" + imageKey;
    found.set(name, Object.freeze({
      name, age, job, tag:"일반 직원",
      bio: ownDesign ? bio : bio + " " + SCOUT_LEGACY_ENDINGS[(variant - 1) % SCOUT_LEGACY_ENDINGS.length],
      portraitImage: root + ".webp", sdImage: root + "-sd.webp",
      displayFilter: SCOUT_ART_FILTERS[variant % SCOUT_ART_FILTERS.length],
    }));
  }
  return found;
})();
function scoutIllustrationOf(name) { return SCOUT_CHARACTER_INDEX.get(name) || null; }
