"use strict";

/* 명물 아이템 66 — 원본은 work/sgb-items/items.json(읽기 전용)이고, 기본 보정은 절반 반올림, bond는 기본과 겹치지 않게 한 번 추첨한 고정 인연이다.
   이미지: assets/items/{장수}.webp — 원본 work/sgb-items/images/ 66장을 복사했다(장당 85KB 이하).
   stats 키는 characters.js의 stats, management.js의 STAT_ROWS와 같은 이름(성실성·기술·직원과의 케미·평판)을 쓴다. */
/* 2026-12-18 현민 님 새 기획 — 맨 끝에 '스토리' 등급을 더한다(아버지의 유품 3종 = 증거 3종).
   필터 순서는 전체 · 일반 · 희귀 · 전설 · 스토리. 기존 66종의 순서·뽑기 확률은 그대로다. */
const FAMOUS_GRADES = ["일반", "희귀", "전설", "스토리"];

/* 장착 규칙 — false면 어느 장수든 66개 중 하나를 골라 장착하고(현민 님 요청
   "그것 중에 하나를 선택해서 얘한테 장착"), true면 그 명물의 원래 주인에게만 붙는다. */
const FAMOUS_OWNER_ONLY = false;

const FAMOUS_ITEMS = [
  {owner: "조조", faction: "위", name: "조조의 청홍 로스터", grade: "전설", motif: "청홍검(靑釭劍)",
   bond: "sales", stats: {"chemistry": 4, "reputation": 3}, desc: "한 잔에 매장 하나를 키우는 화력"},
  {owner: "전위", faction: "위", name: "전위의 방검 조끼", grade: "희귀", motif: "쌍철극(雙鐵戟)",
   bond: "diligence", stats: {"skill": 3, "chemistry": 2}, desc: "몸으로 막고 등은 늘 내주는 사장"},
  {owner: "하후돈", faction: "위", name: "하후돈의 외눈 진단기", grade: "전설", motif: "창(槍)과 독안(獨眼)",
   bond: "chemistry", stats: {"diligence": 3, "skill": 4}, desc: "한쪽 눈으로 차 두 대를 꿰뚫는다"},
  {owner: "허저", faction: "위", name: "허저의 소몰이 케틀벨", grade: "희귀", motif: "대부(大斧)와 소몰이",
   bond: "sales", stats: {"chemistry": 4}, desc: "무뚝뚝한 손이 회원을 기억한다"},
  {owner: "견희", faction: "위", name: "견희의 시그니처 향수", grade: "희귀", motif: "향(香)과 비단",
   bond: "sales", stats: {"chemistry": 3, "reputation": 2}, desc: "문을 열면 매장 공기가 바뀐다"},
  {owner: "순욱", faction: "위", name: "순욱의 사람 보는 저울", grade: "희귀", motif: "순욱의 향(荀令香)",
   bond: "diligence", stats: {"chemistry": 4}, desc: "한 번 올려 보면 사람이 보인다"},
  {owner: "곽가", faction: "위", name: "곽가의 아이디어 보드", grade: "희귀", motif: "십승십패론(十勝十敗論)",
   bond: "sales", stats: {"diligence": 3, "skill": 2}, desc: "미루던 한 방을 오늘 꺼내 준다"},
  {owner: "사마의", faction: "위", name: "사마의의 10년 지적도", grade: "전설", motif: "응시낭고(鷹視狼顧)",
   bond: "reputation", stats: {"diligence": 3, "skill": 4}, desc: "10년 뒤 지도가 먼저 웃는다"},
  {owner: "장료", faction: "위", name: "장료의 새벽 배송 쿨러", grade: "전설", motif: "위명(威名)과 창",
   bond: "sales", stats: {"skill": 3, "reputation": 4}, desc: "새벽 문 앞에 약속을 세워 둔다"},
  {owner: "장합", faction: "위", name: "장합의 레이저 레벨기", grade: "일반", motif: "임기응변(巧變)",
   bond: "chemistry", stats: {"skill": 3}, desc: "현장이 흔들려도 수평은 잡는다"},
  {owner: "서황", faction: "위", name: "서황의 규율 팔레트", grade: "일반", motif: "세류영(細柳營)의 규율",
   bond: "sales", stats: {"diligence": 3}, desc: "창고 하나가 군대처럼 정리된다"},
  {owner: "조인", faction: "위", name: "조인의 철거 브레이커", grade: "일반", motif: "번성성 수비",
   bond: "sales", stats: {"chemistry": 3}, desc: "부순 자리만큼 신뢰를 쌓는다"},
  {owner: "조비", faction: "위", name: "조비의 승계 서류철", grade: "일반", motif: "전론(典論)",
   bond: "sales", stats: {"chemistry": 3}, desc: "조직의 빈칸을 채우는 승계 서류"},
  {owner: "순유", faction: "위", name: "순유의 절세 장부", grade: "일반", motif: "순유의 기책(奇策)",
   bond: "sales", stats: {"skill": 3}, desc: "선을 지키면서 아껴 주는 장부"},
  {owner: "정욱", faction: "위", name: "정욱의 2차 인증 토큰", grade: "희귀", motif: "삼중 방비(밀서 사건)",
   bond: "reputation", stats: {"skill": 2, "chemistry": 3}, desc: "문은 두 겹, 걱정은 한 겹 덜게"},
  {owner: "화타", faction: "위", name: "화타의 금침 세트", grade: "희귀", motif: "침(鍼)과 마비산(麻沸散)",
   bond: "sales", stats: {"skill": 4}, desc: "맥 한 번에 병을 짚어 내는 금침"},
  {owner: "하후연", faction: "위", name: "하후연의 정밀 조준경", grade: "일반", motif: "백발백중의 궁술",
   bond: "reputation", stats: {"skill": 3}, desc: "쉬는 숨에도 과녁이 흔들리지 않는다"},
  {owner: "유비", faction: "촉", name: "유비의 짚신 러닝화", grade: "전설", motif: "쌍고검(雙股劍)과 짚신",
   bond: "sales", stats: {"skill": 3, "reputation": 4}, desc: "누구나 신어 보고 싶은 한 켤레"},
  {owner: "관우", faction: "촉", name: "관우의 청룡 육수 국자", grade: "전설", motif: "청룡언월도(靑龍偃月刀)",
   bond: "sales", stats: {"skill": 3, "chemistry": 4}, desc: "국물처럼 깊게 손님을 담는다"},
  {owner: "장비", faction: "촉", name: "장비의 장팔 정육칼", grade: "전설", motif: "장팔사모(丈八蛇矛)",
   bond: "sales", stats: {"chemistry": 3, "reputation": 4}, desc: "시장이 저울 눈금을 믿게 된다"},
  {owner: "제갈량", faction: "촉", name: "제갈량의 백우선 리모컨", grade: "전설", motif: "백우선(白羽扇)",
   bond: "sales", stats: {"skill": 3, "chemistry": 4}, desc: "부채 한 번에 회의가 정리된다"},
  {owner: "황월영", faction: "촉", name: "황월영의 목인 청진기", grade: "희귀", motif: "목인(木人) 전승",
   bond: "sales", stats: {"skill": 3, "chemistry": 2}, desc: "환자 말을 끝까지 듣는 청진기"},
  {owner: "조운", faction: "촉", name: "조운의 용담 방탄 가방", grade: "희귀", motif: "용담창(龍膽槍)과 아두 구출",
   bond: "sales", stats: {"skill": 3, "chemistry": 2}, desc: "안고 뛰어도 안의 것은 온전하다"},
  {owner: "마초", faction: "촉", name: "마초의 서량 글러브", grade: "희귀", motif: "서량의 창",
   bond: "reputation", stats: {"diligence": 3, "skill": 2}, desc: "뜨거운 링 위에서 식지 않는 한 쌍"},
  {owner: "황충", faction: "촉", name: "황충의 노익장 활", grade: "희귀", motif: "노익장의 활",
   bond: "reputation", stats: {"skill": 2, "chemistry": 3}, desc: "나이를 잊게 하는 활시위 소리"},
  {owner: "방통", faction: "촉", name: "방통의 입지 감별 안경", grade: "희귀", motif: "봉추(鳳雛)",
   bond: "skill", stats: {"chemistry": 3, "reputation": 2}, desc: "안경 너머로 땅값이 다 보인다"},
  {owner: "법정", faction: "촉", name: "법정의 율령 법전", grade: "희귀", motif: "율령(律令)",
   bond: "sales", stats: {"chemistry": 3, "reputation": 2}, desc: "한 줄로 판을 뒤집는 판례 한 장"},
  {owner: "위연", faction: "촉", name: "위연의 최단경로 내비", grade: "희귀", motif: "자오곡(子午谷) 기습",
   bond: "diligence", stats: {"chemistry": 4}, desc: "지시 없이도 길을 찾아내는 내비"},
  {owner: "강유", faction: "촉", name: "강유의 야간 점검 손전등", grade: "희귀", motif: "구벌(九伐)의 결심",
   bond: "chemistry", stats: {"skill": 3, "reputation": 2}, desc: "밤새 점포를 밝히는 야간 손전등"},
  {owner: "마량", faction: "촉", name: "마량의 백미 명함첩", grade: "일반", motif: "백미(白眉)",
   bond: "diligence", stats: {"chemistry": 3}, desc: "어느 시장에서든 먼저 건네는 명함"},
  {owner: "관평", faction: "촉", name: "관평의 가맹 레시피 노트", grade: "일반", motif: "청룡언월도 계승",
   bond: "sales", stats: {"skill": 3}, desc: "아버지 맛을 지키는 레시피 페이지"},
  {owner: "장포", faction: "촉", name: "장포의 냉동 지육 훅", grade: "일반", motif: "장팔사모 계승",
   bond: "chemistry", stats: {"skill": 3}, desc: "아버지 사모를 닮은 냉동 갈고리"},
  {owner: "마대", faction: "촉", name: "마대의 짐 고정 벨트", grade: "일반", motif: "마초의 종제 — 의리",
   bond: "reputation", stats: {"skill": 3}, desc: "느긋해도 짐은 끝내 잃지 않는다"},
  {owner: "마속", faction: "촉", name: "마속의 판매 대시보드", grade: "일반", motif: "가정(街亭) 패전",
   bond: "diligence", stats: {"chemistry": 3}, desc: "번개 기획을 현실에 붙잡는 판"},
  {owner: "손권", faction: "오", name: "손권의 벽안 커브드 모니터", grade: "전설", motif: "벽안자염(碧眼紫髯)",
   bond: "sales", stats: {"diligence": 4, "skill": 3}, desc: "의견을 다 듣고서 화면을 켠다"},
  {owner: "주유", faction: "오", name: "주유의 조율 금고", grade: "전설", motif: "적벽 화공과 곡조(曲有誤)",
   bond: "chemistry", stats: {"skill": 4, "reputation": 3}, desc: "음이 어긋나면 금고도 조율한다"},
  {owner: "육손", faction: "오", name: "육손의 발화점 히트맵", grade: "전설", motif: "이릉(夷陵) 화공",
   bond: "diligence", stats: {"skill": 3, "chemistry": 4}, desc: "불이 붙을 자리를 미리 칠한다"},
  {owner: "대교", faction: "오", name: "대교의 피부 진단 루페", grade: "일반", motif: "강동의 미남",
   bond: "sales", stats: {"skill": 3}, desc: "손끝으로 피부 속까지 읽는다"},
  {owner: "소교", faction: "오", name: "소교의 단골 컬러차트", grade: "일반", motif: "거문고와 미모",
   bond: "skill", stats: {"chemistry": 3}, desc: "손님 얼굴을 색으로 기억한다"},
  {owner: "감녕", faction: "오", name: "감녕의 방울 구명조끼", grade: "희귀", motif: "쌍극(雙戟)과 방울(鈴)",
   bond: "skill", stats: {"diligence": 2, "reputation": 3}, desc: "바다가 울리면 손님이 모인다"},
  {owner: "태사자", faction: "오", name: "태사자의 신의 산탄총", grade: "희귀", motif: "신의(信義)의 궁",
   bond: "sales", stats: {"skill": 2, "chemistry": 3}, desc: "함부로 쏘지 않기에 더 맞힌다"},
  {owner: "여몽", faction: "오", name: "여몽의 괄목 독서등", grade: "희귀", motif: "괄목상대(刮目相待)",
   bond: "chemistry", stats: {"skill": 4}, desc: "눈이 트이는 새벽 독서등 하나"},
  {owner: "노숙", faction: "오", name: "노숙의 지팡이 통장", grade: "희귀", motif: "큰 그릇과 지팡이",
   bond: "skill", stats: {"chemistry": 2, "reputation": 3}, desc: "끝까지 듣다가 지갑을 여는 지팡이"},
  {owner: "황개", faction: "오", name: "황개의 고육 방화복", grade: "희귀", motif: "고육계(苦肉計)",
   bond: "sales", stats: {"skill": 2, "chemistry": 3}, desc: "맞아 가며 만들어 낸 불꽃 방패"},
  {owner: "정보", faction: "오", name: "정보의 술독 냉장고", grade: "일반", motif: "창과 술독(醇醪)",
   bond: "diligence", stats: {"chemistry": 3}, desc: "차가운 계산 뒤의 따뜻한 한 칸"},
  {owner: "한당", faction: "오", name: "한당의 새벽 경매 망원경", grade: "일반", motif: "한당의 활",
   bond: "diligence", stats: {"skill": 3}, desc: "새벽 어시장에서 가장 밝은 눈"},
  {owner: "장소", faction: "오", name: "장소의 상담 다과 세트", grade: "일반", motif: "동오의 안정",
   bond: "chemistry", stats: {"reputation": 3}, desc: "말년에 더 빛나는 상담용 찻잔"},
  {owner: "손책", faction: "오", name: "손책의 소패왕 피치덱", grade: "전설", motif: "소패왕(小霸王)",
   bond: "chemistry", stats: {"diligence": 4, "reputation": 3}, desc: "백일 안에 판을 뒤집는 한 장의 종이"},
  {owner: "손견", faction: "오", name: "손견의 옥새 키 카드", grade: "희귀", motif: "강동의 호랑이와 옥새(玉璽)",
   bond: "sales", stats: {"chemistry": 4}, desc: "어느 방이든 문이 열리는 신뢰"},
  {owner: "주태", faction: "오", name: "주태의 구명 검은띠", grade: "일반", motif: "분신구주(挺身救主)",
   bond: "skill", stats: {"chemistry": 3}, desc: "물에도 뛰어들 준비된 검은띠"},
  {owner: "육항", faction: "오", name: "육항의 새벽 오븐 장갑", grade: "일반", motif: "명장의 후계",
   bond: "diligence", stats: {"skill": 3}, desc: "새벽 네 시 오븐을 여는 장인의 손"},
  {owner: "여포", faction: "군웅", name: "여포의 적토 러닝머신", grade: "전설", motif: "방천화극(方天畫戟)과 적토마",
   bond: "chemistry", stats: {"diligence": 4, "skill": 3}, desc: "링 밖에서도 달려 주는 적토마"},
  {owner: "원술", faction: "군웅", name: "원술의 물려받은 금고 열쇠", grade: "일반", motif: "옥새 자칭(玉璽)",
   bond: "chemistry", stats: {"diligence": 3}, desc: "물려받은 금고를 직접 여는 날"},
  {owner: "초선", faction: "군웅", name: "초선의 폐월 요가매트", grade: "전설", motif: "폐월수화(閉月羞花)",
   bond: "reputation", stats: {"diligence": 4, "chemistry": 3}, desc: "달도 숨는 유연함이 깔린 매트"},
  {owner: "동탁", faction: "군웅", name: "동탁의 주지육림 쿨러", grade: "전설", motif: "주지육림(酒池肉林)",
   bond: "skill", stats: {"chemistry": 4, "reputation": 3}, desc: "판을 흔드는 커다란 얼음통 하나"},
  {owner: "노식", faction: "군웅", name: "노식의 집무실 현판", grade: "희귀", motif: "원칙을 세우는 사람",
   bond: "reputation", stats: {"diligence": 2, "chemistry": 3}, desc: "사람을 뽑는 기준만은 타협하지 않겠다는 다짐을 담았다."},
  {owner: "황보숭", faction: "군웅", name: "황보숭의 오래된 승마 안장", grade: "일반", motif: "한결같은 기본기",
   bond: "sales", stats: {"chemistry": 3}, desc: "주말마다 쓰던 안장. 오래 써도 손질은 한 번도 거르지 않았다."},
  {owner: "장각", faction: "군웅", name: "장각의 부적 향초 세트", grade: "희귀", motif: "태평도 부적(符)",
   bond: "chemistry", stats: {"skill": 2, "reputation": 3}, desc: "향 연기로 마음을 모으는 의식"},
  {owner: "유표", faction: "군웅", name: "유표의 팔준 장학 증서", grade: "일반", motif: "팔준(八俊)",
   bond: "diligence", stats: {"skill": 3}, desc: "지역 인재에게 먼저 건네는 증서"},
  {owner: "장로", faction: "군웅", name: "장로의 오두미 탕약", grade: "일반", motif: "오두미도(五斗米道)",
   bond: "skill", stats: {"chemistry": 3}, desc: "제자에게 먼저 건네는 오두미 탕약"},
  {owner: "마등", faction: "군웅", name: "마등의 서량 화물 열쇠", grade: "희귀", motif: "서량의 한혈마",
   bond: "sales", stats: {"chemistry": 3, "reputation": 2}, desc: "어려운 회사에 먼저 달려간다"},
  {owner: "화웅", faction: "군웅", name: "화웅의 폐차 압착기", grade: "일반", motif: "관문 앞의 무쌍",
   bond: "skill", stats: {"chemistry": 3}, desc: "말없이 차를 납작하게 만드는 힘"},
  {owner: "진궁", faction: "군웅", name: "진궁의 함정 탐지 형광펜", grade: "희귀", motif: "진궁의 계략",
   bond: "reputation", stats: {"skill": 2, "chemistry": 3}, desc: "한 줄에서 함정을 먼저 칠한다"},
  {owner: "맹획", faction: "군웅", name: "맹획의 칠종 시동 키", grade: "일반", motif: "칠종칠금(七縱七擒)",
   bond: "sales", stats: {"skill": 3}, desc: "일곱 번 넘어져도 다시 돌아간다"},
  {owner: "축융부인", faction: "군웅", name: "축융부인의 불꽃 그릴", grade: "일반", motif: "남만의 불꽃과 비파",
   bond: "diligence", stats: {"chemistry": 3}, desc: "웃으면서 불을 다루는 여왕의 그릴"},
  {owner: "한복", faction: "군웅", name: "한복의 중개 현수막", grade: "일반", motif: "팔방미인(八方美人)",
   bond: "sales", stats: {"chemistry": 3}, desc: "동네 어디에나 걸리는 붙임성"},
];

/* 장수 이름 → 그 장수의 명물. 프로필에서 장착 아이템을 찾을 때 쓴다. */
const FAMOUS_ITEM_BY_OWNER = {};
for (const item of FAMOUS_ITEMS) FAMOUS_ITEM_BY_OWNER[item.owner] = item;

function famousItemOf(owner){
  return (typeof owner === "string" && FAMOUS_ITEM_BY_OWNER[owner]) || null;
}

function famousItemImage(item){
  /* 스토리 등급 증거(아버지의 유품)는 유품 그림(assets/items/yupum/yupum-N.svg)을 쓴다. */
  if (item && item.story === "evidence") return yupumItemImage(item);
  return "assets/items/" + encodeURIComponent(item.owner) + ".webp";
}

/* ── 아버지의 유품 3종 — 영물 등급의 스토리 아이템 (현민 님 2026-12-16) ───────────
   현민 님 통화: "주인공 영물은 3칸 만들어갖고 그 아버지 유품 있지?" · "그거를 하나씩 장착할 수 있게."
   · 기존 명물(FAMOUS_ITEMS)과 **같은 모양**을 쓴다 — owner·name·grade·motif·bond·stats·desc.
     거기에 story:"yupum" 플래그만 더해 일반 명물과 구분한다.
   · 뽑기·제작·보관함은 FAMOUS_ITEMS 배열과 famousItemOf()만 보므로, 유품은 그 배열에 넣지 않고
     여기 따로 둔다. 그래서 66종의 순서·번호·뽑기 확률은 하나도 바뀌지 않고, 유품이 목록에 섞이지 않는다.
     (같은 모양의 과일을 다른 바구니에 담아 둔 것 — 형식은 같고 목록만 다르다.)
   · 퀘스트 진행 순서대로 1 → 2 → 3 만 열린다(건너뛰기 없음). 여는 훅은 SGBStory.unlockYupum.
   · 그림: assets/items/yupum/yupum-{id}.svg — 실제 그림이 나오면 이 파일만 바꾸면 된다.
   · expBonus: 주인공은 능력치가 없어서, 유품 효과를 경험치 획득률(%)로 준다(임시 기획값). */
const YUPUM_ITEMS = [
  {id: 1, story: "yupum", owner: "yupum-1", faction: "", name: "아버지의 낡은 수첩",
   grade: "스토리", motif: "옛 사무실 서랍", bond: "diligence",
   stats: {"diligence": 2, "reputation": 1}, expBonus: 5,
   found: "옛 사무실에서 발견",
   desc: "남화노선과의 갈등이 처음 적힌 페이지"},
  {id: 2, story: "yupum", owner: "yupum-2", faction: "", name: "아버지의 창업 계약서",
   grade: "스토리", motif: "옛 직원의 증언", bond: "skill",
   stats: {"skill": 2, "reputation": 1}, expBonus: 10,
   found: "옛 직원의 도움으로 발견",
   desc: "사업상 배신의 단서가 남은 조항"},
  {id: 3, story: "yupum", owner: "yupum-3", faction: "", name: "아버지의 마지막 녹음기",
   grade: "스토리", motif: "SD 카드 한 개", bond: "reputation",
   stats: {"reputation": 2, "chemistry": 1}, expBonus: 15,
   found: "앞선 단서를 조사한 뒤 획득",
   desc: "죽음과 남화노선의 관계가 담긴 목소리"},
];

const YUPUM_BY_ID = {};
for (const item of YUPUM_ITEMS) YUPUM_BY_ID[item.id] = item;

/* 유품 번호(1·2·3) → 유품. 없으면 null. */
function yupumItemOf(id){
  const key = Math.floor(Number(id) || 0);
  return YUPUM_BY_ID[key] || null;
}

/* 유품 그림 경로 — 그림을 바꿀 때는 이 한 줄만 고치면 된다. */
function yupumItemImage(item){
  return "assets/items/yupum/yupum-" + (Math.floor(Number(item && item.id) || 0)) + ".svg";
}

/* ── 증거 3종 (스토리 등급) — 2026-12-18 현민 님 새 기획 "증거는 플레이어가 직접 완성한다" ──
   노션 「삼국지 건물주 — 메인 게임 시나리오」 2026-12-18 09:29Z 판:
     "단서 수집 → 명물 관리의 증거 제작 탭 → 재료 확인 → 복원 또는 수리 → 성공 시
      내 프로필의 유품 보관함에 완성품 1개 지급 → 다음 장면 개방. 재료 입수만으로는
      완성품을 지급하지 않는다. 장착은 획득 후 선택한다."
   · 원본은 위 YUPUM_ITEMS 3종(이름·그림·효과는 그대로)이고, 여기서는 명물 관리의
     '스토리' 등급 목록과 '증거 제작' 탭이 읽을 복사본(EVIDENCE_ITEMS)을 만든다.
     story:"evidence" 플래그와 장(챕터)·단서·동작(복원/수리)·재료를 얹는다.
   · FAMOUS_ITEMS·FAMOUS_ITEM_BY_OWNER·famousItemOf() 는 건드리지 않으므로
     66종의 순서·번호·뽑기 확률·일반 명물 제작은 하나도 바뀌지 않는다.
   · chapter: 이 증거 제작이 열리는 장 번호 — 2장 낡은 수첩 · 7장 창업 계약서 · 10장 마지막 녹음기
     (2026-12-21 2장 7단계 새 흐름: 낡은 수첩은 2장 7번에서 조조가 발견 → 복원 → 유품 장착까지 한다).
   · 2026-12-22 현민 님(#54530) "증거물 제작할때도 돈이랑 + 시장 물건 + 작물 하나 이렇게 해서
     제작하게 만들어줘 제작이 너무 쉬운거 같아" → 증거 3종 모두
       돈(cost) + 시장 물건 1종(market.key·qty — management.js INGREDIENTS 의 key) + 텃밭 작물 1종(parts[0])
     구조로 바꿨다(기존: 돈 + 작물 2종 + 창고 채소 총량).
     · market 이름·단가는 INGREDIENTS 한 곳이 기준이라 여기에는 key 와 수량만 적는다.
     · cost·수량·clue 문구는 장별 난이도(2장 → 7장 → 10장)에 맞춘 기획값이다. */
const EVIDENCE_SPECS = {
  1: {
    chapter: 2, chapterTitle: "낡은 수첩", action: "복원", verb: "복원",
    clue: "조조가 2층 정리하다 찾은 낡은 수첩 — 안쪽에 메모가 남아 있다.",
    goal: "복원 재료와 합치면 아버지가 적어 둔 숫자가 보인다.",
    cost: 50000,
    market: {key: "goods", qty: 3},          /* 시장 — 그릇·생활용품 (복원용 장갑·보존 용품) */
    parts: [{key: "lettuce", name: "상추", qty: 3}],
  },
  2: {
    chapter: 7, chapterTitle: "아버지의 빚", action: "복원", verb: "복원",
    clue: "황보숭이 건넨 찢어진 창업 계약서를 아버지의 인감 자료와 대조한다.",
    goal: "복원하면 수첩과 계약서의 금액을 비교할 수 있다.",
    cost: 100000,
    market: {key: "drink", qty: 5},          /* 시장 — 음료·포장재 (보존 필름·포장 용기) */
    parts: [{key: "tomato", name: "토마토", qty: 4}],
  },
  3: {
    chapter: 10, chapterTitle: "배신의 진실", action: "수리", verb: "수리",
    clue: "황보숭이 금고에서 찾은 고장 난 녹음기와 SD 카드. 부품을 넣어 수리한다.",
    goal: "봉인 상태로 획득한다 — 13장 이사회에서 처음 재생한다.",
    cost: 200000,
    market: {key: "goods", qty: 6},          /* 시장 — 그릇·생활용품 (드라이버·배터리·테이프) */
    parts: [{key: "chili", name: "고추", qty: 5}],
    sealed: true,
  },
};

const EVIDENCE_ITEMS = YUPUM_ITEMS.map(item => {
  const spec = EVIDENCE_SPECS[item.id] || {};
  return Object.assign({}, item, spec, {
    story: "evidence", yupum: "yupum", grade: "스토리",
    market: spec.market ? Object.assign({}, spec.market) : null,
    parts: spec.parts.map(part => Object.assign({}, part)),
  });
});

const EVIDENCE_BY_ID = {};
const EVIDENCE_BY_OWNER = {};
for (const item of EVIDENCE_ITEMS) {
  EVIDENCE_BY_ID[item.id] = item;
  EVIDENCE_BY_OWNER[item.owner] = item;
}

/* 증거 번호(1·2·3) → 증거. 없으면 null. */
function evidenceItemById(id){
  return EVIDENCE_BY_ID[Math.floor(Number(id) || 0)] || null;
}

/* 명물 관리 목록의 data-owner("yupum-1" 등) → 증거. 없으면 null. */
function evidenceItemByOwner(owner){
  return (typeof owner === "string" && EVIDENCE_BY_OWNER[owner]) || null;
}

/* 명물 관리 목록에 그리는 모든 항목 — 스토리 증거 3 + 일반 명물 66 = 69종.
   2026-12-18 현민 님 추가 요청(#43746): "영물관리 에 전설 옆에 스토리 하나 넣고 제일 윗줄에
   스토리 명물 3개 제작할수 있게 넣는거" — 목록 제일 윗줄에 스토리 등급 증거 3종이 먼저 선다. */
const FAMOUS_PANEL_ITEMS = EVIDENCE_ITEMS.concat(FAMOUS_ITEMS);
function famousPanelItemOf(owner){
  return famousItemOf(owner) || evidenceItemByOwner(owner);
}
function famousPanelItemCount(){
  return FAMOUS_ITEMS.length + EVIDENCE_ITEMS.length;
}
