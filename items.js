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
  {id: "조조-옥새스탬퍼", owner: "조조", faction: "위", name: "조조의 천하 옥새 스탬퍼", grade: "전설", motif: "挾天子以令諸侯 — 천하를 찍는 옥새", art: "조조-옥새스탬퍼",
   bond: "chemistry", stats: {"reputation": 4, "diligence": 3}, desc: "한 번 찍으면 천하가 단골이 되는 손누름 스탬퍼"},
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
  {owner: "장료", faction: "위", name: "장료의 면접 평점표", grade: "전설", motif: "인재를 보는 눈", art: "장료-면접평점표",
   bond: "reputation", stats: {"reputation": 4, "skill": 3}, desc: "한 줄 채점으로 사람을 꿰뚫는 인사과장의 평점표"},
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
  {id: "제갈량-목우유마", owner: "제갈량", faction: "촉", name: "제갈량의 목우유마 배송 로봇", grade: "전설", motif: "목우유마(木牛流馬)", art: "제갈량-목우유마",
   bond: "diligence", stats: {"diligence": 4, "reputation": 3}, desc: "군량을 나르던 목우유마를 닮은 밤샘 자동 배송 로봇"},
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
  {id: "주유-소화기", owner: "주유", faction: "오", name: "주유의 적벽 소화기", grade: "전설", motif: "적벽 화공(赤壁火攻)의 반전 소화기", art: "주유-소화기",
   bond: "reputation", stats: {"chemistry": 4, "skill": 3}, desc: "불을 지피는 자, 불을 끄는 자 — 화재에 진심인 주유의 소화기"},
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
  {id: "여포-적토마", owner: "여포", faction: "군웅", name: "여포의 적토마 에디션", grade: "전설", motif: "적토마(赤兔馬) — 빨간 페라리", art: "여포-적토마",
   bond: "chemistry", stats: {"diligence": 4, "skill": 3}, desc: "한 번 시동을 걸면 링 밖까지 단숨에 달려 주는 빨간 슈퍼카"},
  {id: "여포-방천화극", owner: "여포", faction: "군웅", name: "여포의 방천화극 에디션", grade: "전설", motif: "방천화극(方天畫戟) — 낫 날 골프 드라이버", art: "여포-방천화극",
   bond: "reputation", stats: {"skill": 4, "chemistry": 3}, desc: "한 번 휘두르면 코스 전체가 뒤집히는 초장타 드라이버"},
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
  {owner: "가후", faction: "위", name: "가후의 독심술 타이머", grade: "희귀", motif: "귀모(鬼謀)와 독심",
   bond: "skill", stats: {"skill": 3, "diligence": 2}, desc: "남의 속마음까지 재는 방탈출 카운트다운"},
  {owner: "방덕", faction: "위", name: "방덕의 강철 헬멧", grade: "희귀", motif: "문 앞을 비우지 않는 의리",
   bond: "diligence", stats: {"diligence": 3, "reputation": 2}, desc: "어떤 길목이든 뚫고 지켜내는 강철 헬멧"},
  {owner: "등애", faction: "위", name: "등애의 암벽 드론", grade: "전설", motif: "험한 산을 밀어 평지로",
   bond: "diligence", stats: {"diligence": 4, "skill": 3}, desc: "험한 땅도 재어서 밀어 버리는 산악 측량 드론"},
  {owner: "종회", faction: "위", name: "종회의 황금 짐벌", grade: "희귀", motif: "큰 그림을 그리는 결재 대행",
   bond: "sales", stats: {"skill": 4, "reputation": 2}, desc: "한 컷에 판을 뒤집는 황금 손맛 짐벌"},
  {owner: "곽회", faction: "위", name: "곽회의 영하 20도 패드", grade: "일반", motif: "새벽 퀴사(葵謝) 수호",
   bond: "diligence", stats: {"diligence": 3}, desc: "문을 안 열면 신선도는 끝까지 지켜지는 냉동 패드"},
  {owner: "진군", faction: "위", name: "진군의 구품 매트릭스 보드", grade: "희귀", motif: "구품중정(九品中正) 제도",
   bond: "reputation", stats: {"reputation": 3, "chemistry": 2}, desc: "사람을 아홉 칸으로 재는 인재 등급 보드"},
  {owner: "미축", faction: "촉", name: "미축의 황금 시드 코인", grade: "전설", motif: "마씨 오상(馬氏五常)과 후원",
   bond: "sales", stats: {"chemistry": 4, "reputation": 3}, desc: "한 번 던지면 창업 하나가 일어나는 시드 투자 동전"},
  {owner: "손건", faction: "촉", name: "손건의 철통 계약 만년필", grade: "희귀", motif: "손권이 감탄한 외교의 붓",
   bond: "chemistry", stats: {"chemistry": 3, "skill": 2}, desc: "한 줄만 넣으면 구멍이 막히는 철통 계약 펜"},
  {owner: "간옹", faction: "촉", name: "간옹의 주사위 네온컵", grade: "일반", motif: "웃음으로 적을 친구로",
   bond: "chemistry", stats: {"chemistry": 3}, desc: "한 번 흔들면 적도 손님도 웃게 되는 네온 주사위 컵"},
  {owner: "관흥", faction: "촉", name: "관흥의 청룡 리셀 박스", grade: "희귀", motif: "아버지의 이름을 이은 청룡",
   bond: "sales", stats: {"chemistry": 3, "skill": 2}, desc: "뚜껑을 열면 품절이 되는 한정판 리셀 박스"},
  {owner: "주창", faction: "촉", name: "주창의 20kg 쇠구슬 케틀벨", grade: "일반", motif: "문단속 반장의 한 근심",
   bond: "diligence", stats: {"diligence": 3}, desc: "들어 올리면 문단속까지 단단해지는 쇠구슬"},
  {owner: "비의", faction: "촉", name: "비의의 밸런스 핸드밀", grade: "일반", motif: "양쪽을 함께 챙기는 균형",
   bond: "chemistry", stats: {"chemistry": 3}, desc: "커피와 사람의 균형을 맞추는 수동 그라인더"},
  {owner: "장완", faction: "촉", name: "장완의 만능 오피스 키", grade: "일반", motif: "뒷일을 묵묵히 챙기는 총무",
   bond: "diligence", stats: {"diligence": 3}, desc: "안 열리는 문이 없는 공유오피스 마스터키"},
  {owner: "동윤", faction: "촉", name: "동윤의 방화벽 USB", grade: "희귀", motif: "장부에 손대지 못하게 하는 감사",
   bond: "skill", stats: {"skill": 3, "diligence": 2}, desc: "꽂으면 손대는 손이 다 걸리는 방화벽 USB"},
  {owner: "황권", faction: "촉", name: "황권의 9회말 스탯 패드", grade: "희귀", motif: "뒤집으려던 보고서의 역전",
   bond: "skill", stats: {"skill": 3, "chemistry": 2}, desc: "9회말 한 점 차를 뒤집는 데이터 패드"},
  {owner: "제갈근", faction: "오", name: "제갈근의 글로벌 여권 케이스", grade: "일반", motif: "싸우지 않고 이기는 외교",
   bond: "reputation", stats: {"reputation": 3}, desc: "어느 나라 팝업 문이든 열리는 여권 케이스"},
  {owner: "장굉", faction: "오", name: "장굉의 황동 턴테이블 침", grade: "희귀", motif: "글로 판을 뒤집는 한 편의 글",
   bond: "reputation", stats: {"reputation": 3, "chemistry": 2}, desc: "바늘을 내리면 사장님 이야기가 리듬을 타는 침"},
  {owner: "고옹", faction: "오", name: "고옹의 청자 균형 물레", grade: "전설", motif: "청자(靑瓷)와 오랜 경륜",
   bond: "reputation", stats: {"reputation": 4, "skill": 3}, desc: "손끝 한 번으로 그릇도 판도 반듯해지는 청자 물레"},
  {owner: "정봉", faction: "오", name: "정봉의 설야 점화 플러그", grade: "희귀", motif: "노익장(老益壯)의 한 방",
   bond: "diligence", stats: {"diligence": 3, "skill": 2}, desc: "한 번 튀면 잠든 엔진도 되살리는 설야 플러그"},
  {owner: "안량", faction: "군웅", name: "안량의 불꽃 철판 스패츌러", grade: "희귀", motif: "하북 제일의 선봉",
   bond: "sales", stats: {"skill": 3, "reputation": 2}, desc: "철판에 닿으면 불꽃이 먼저 치솟는 스패츌러"},
  {owner: "문추", faction: "군웅", name: "문추의 철권 미트", grade: "희귀", motif: "하북 쌍웅의 호쾌한 주먹",
   bond: "diligence", stats: {"diligence": 3, "chemistry": 2}, desc: "한 방 받아 내고도 웃음이 터지는 철권 미트"},
  {owner: "고순", faction: "군웅", name: "고순의 함진영 신호탄", grade: "전설", motif: "함진영(陷陣營)의 일사불란",
   bond: "skill", stats: {"skill": 4, "diligence": 3}, desc: "하나만 터지면 대열 전체가 칼같이 움직이는 신호탄"},
  {owner: "장수", faction: "군웅", name: "장수의 황금 셰이커", grade: "희귀", motif: "허수와 기습의 심야 한 잔",
   bond: "sales", stats: {"skill": 3, "chemistry": 2}, desc: "흔들면 손님도 계산서도 기분 좋게 취하는 셰이커"},
  {owner: "한수", faction: "군웅", name: "한수의 서북 오크 탭핸들", grade: "일반", motif: "서북의 대장이 따르는 한 잔",
   bond: "reputation", stats: {"reputation": 3}, desc: "따르기만 하면 서북 점주들이 고개를 끄덕이는 맥주 손잡이"},
  {owner: "기령", faction: "군웅", name: "기령의 삼첨도 피자커터", grade: "희귀", motif: "삼첨도(三尖刀)를 닮은 세 갈래 칼",
   bond: "skill", stats: {"skill": 3, "diligence": 2}, desc: "세 갈래 날이 피자를 한 번에 나누는 화덕용 커터"},
  {owner: "엄안", faction: "촉", name: "엄안의 노익장 활시위 배지", grade: "희귀", motif: "노당익장(老當益壯)과 강주(江州)의 활",
   bond: "diligence", stats: {"diligence": 3, "reputation": 2}, desc: "백발의 노장이 시위를 당기면 로비 전체가 숨을 죽이는 배지"},
  {owner: "우금", faction: "위", name: "우금의 철칙 규정집", grade: "희귀", motif: "규정을 지키는 철벽(于禁의 엄정)",
   bond: "diligence", stats: {"diligence": 3, "reputation": 2}, desc: "한 장도 접히지 않는 철칙 규정집"},
  {owner: "악진", faction: "위", name: "악진의 선등 안전모", grade: "일반", motif: "선등(先登)의 용맹",
   bond: "sales", stats: {"skill": 3}, desc: "누구보다 먼저 담을 넘는 선봉 안전모"},
  {owner: "이전", faction: "위", name: "이전의 정밀 서가 카트", grade: "일반", motif: "도매 서점의 정확한 동선",
   bond: "diligence", stats: {"diligence": 3}, desc: "한 권도 어긋나지 않는 서가 카트"},
  {owner: "문빙", faction: "위", name: "문빙의 항만 크레인 훅", grade: "희귀", motif: "강 건너 항만을 지킨 20년",
   bond: "diligence", stats: {"diligence": 3, "reputation": 2}, desc: "밤을 새워도 구역을 비우지 않는 크레인 훅"},
  {owner: "조홍", faction: "위", name: "조홍의 자재 계산기", grade: "일반", motif: "자금줄의 계산",
   bond: "sales", stats: {"chemistry": 3}, desc: "자재값을 깎아 내는 손계산기"},
  {owner: "만총", faction: "위", name: "만총의 시세 감정 눈금자", grade: "희귀", motif: "면접 오면서 뽑아 온 시세표",
   bond: "reputation", stats: {"skill": 3, "reputation": 2}, desc: "건물 값을 한눈에 읽는 감정 눈금자"},
  {owner: "왕평", faction: "촉", name: "왕평의 화살표 상자", grade: "일반", motif: "오배송을 줄인 화살표",
   bond: "diligence", stats: {"diligence": 3}, desc: "화살표만 따라가면 오배송이 없는 상자"},
  {owner: "요화", faction: "촉", name: "요화의 막차 대리 핸들", grade: "일반", motif: "밤길을 지키는 막차",
   bond: "chemistry", stats: {"chemistry": 3}, desc: "막차 놓친 손님을 집까지 데려다주는 핸들"},
  {owner: "장익", faction: "촉", name: "장익의 한겨울 냉동 키", grade: "일반", motif: "변방의 냉기를 지킨 절개",
   bond: "diligence", stats: {"diligence": 3}, desc: "온도를 한 치도 안 흔드는 냉동창고 열쇠"},
  {owner: "이엄", faction: "촉", name: "이엄의 아스팔트 롤러", grade: "희귀", motif: "막힌 길을 뚫는 포장 공사",
   bond: "skill", stats: {"skill": 3, "diligence": 2}, desc: "막힌 길도 밀어 뚫는 도로포장 롤러"},
  {owner: "뇌동", faction: "촉", name: "뇌동의 산길 등불 텐트", grade: "일반", motif: "험한 산길의 길잡이",
   bond: "chemistry", stats: {"chemistry": 3}, desc: "길 잃은 사람을 절대 두고 가지 않는 등불"},
  {owner: "능통", faction: "오", name: "능통의 파도 구명튜브", grade: "희귀", motif: "물에 빠진 이를 건지는 활 솜씨",
   bond: "skill", stats: {"skill": 3, "chemistry": 2}, desc: "물속에서 누구보다 빠른 구명튜브"},
  {owner: "감택", faction: "오", name: "감택의 달변 계약 도장", grade: "희귀", motif: "말로 상대를 눕히는 달변",
   bond: "chemistry", stats: {"chemistry": 3, "skill": 2}, desc: "한 마디로 계약 조건을 뒤집는 도장"},
  {owner: "장흠", faction: "오", name: "장흠의 여분 나사함", grade: "일반", motif: "배 위의 여분 나사 하나",
   bond: "diligence", stats: {"diligence": 3}, desc: "나사 하나까지 챙겨 두는 선원의 상자"},
  {owner: "서성", faction: "오", name: "서성의 밤샘 셔터 잠금장치", grade: "일반", motif: "구역을 지키는 철벽",
   bond: "diligence", stats: {"diligence": 3}, desc: "밤새 문을 지키는 방범 잠금장치"},
  {owner: "손환", faction: "오", name: "손환의 체크인 골든 벨", grade: "일반", motif: "다음 체크인을 받아 두는 손",
   bond: "chemistry", stats: {"chemistry": 3}, desc: "체크아웃 손님의 다음 예약을 받아 두는 벨"},
  {owner: "반장", faction: "오", name: "반장의 경매 망치", grade: "희귀", motif: "빚쟁이 물건을 찾아내는 눈",
   bond: "sales", stats: {"skill": 3, "chemistry": 2}, desc: "낙찰 소리 한 번에 판이 끝나는 경매 망치"},
  {owner: "원소", faction: "군웅", name: "원소의 옥새 입점 도장", grade: "전설", motif: "사세삼공(四世三公)의 명문",
   bond: "reputation", stats: {"reputation": 4, "chemistry": 3}, desc: "도장 하나로 백화점 한 층을 여는 명가의 인장"},
  {owner: "공손찬", faction: "군웅", name: "공손찬의 백마 조제 캡슐", grade: "희귀", motif: "백마의(白馬義從)의 질주",
   bond: "diligence", stats: {"diligence": 3, "chemistry": 2}, desc: "단골의 지난번 약까지 기억하는 조제 캡슐"},
  {owner: "공융", faction: "군웅", name: "공융의 양보 서책", grade: "일반", motif: "큰 배를 양보한 어릴 적",
   bond: "chemistry", stats: {"chemistry": 3}, desc: "입담으로 책을 팔아 넘기는 출판사의 서책"},
  {owner: "유장", faction: "군웅", name: "유장의 동네 소식 지면", grade: "일반", motif: "익주(益州)의 풍요",
   bond: "reputation", stats: {"reputation": 3}, desc: "동네 소식을 제일 빠르게 싣는 지면"},
  {owner: "왕윤", faction: "군웅", name: "왕윤의 연환 광고 슬레이트", grade: "희귀", motif: "연환계(連環計)",
   bond: "chemistry", stats: {"chemistry": 3, "reputation": 2}, desc: "두 회사를 한 줄로 엮는 광고 슬레이트"},
  {owner: "이각", faction: "군웅", name: "이각의 급행 경호 완장", grade: "일반", motif: "난세의 몸값",
   bond: "skill", stats: {"skill": 3}, desc: "급행 수당만 내면 바로 달려오는 완장"},
  {owner: "곽사", faction: "군웅", name: "곽사의 자정 폐기 트롤리", grade: "일반", motif: "밤에만 움직이는 치움",
   bond: "diligence", stats: {"diligence": 3}, desc: "마감 뒤 남는 것을 치워 버리는 카트"},
  {owner: "채모", faction: "군웅", name: "채모의 순풍 돛 조종간", grade: "일반", motif: "바람을 읽는 항해",
   bond: "skill", stats: {"skill": 3}, desc: "바람이 바뀌는 순간을 알아채는 조종간"},
  {owner: "pt-01", faction: "", ownerType: "partTime", name: "반짝 앞치마", grade: "일반", motif: "첫 출근의 설렘", synergy: {stat: "chemistry", value: 2},
   bond: "sales", stats: {"diligence": 3}, desc: "주머니마다 손님 응대 비법이 들어 있는 알바 앞치마"},
  {owner: "pt-02", faction: "", ownerType: "partTime", name: "3분 진동 타이머", grade: "일반", motif: "타이밍의 달인", synergy: {stat: "diligence", value: 2},
   bond: "diligence", stats: {"skill": 3}, desc: "딱 3분! 알바가 시간을 놓치지 않게 울려 주는 타이머"},
  {owner: "pt-03", faction: "", ownerType: "partTime", name: "포스기 마스터 키캡", grade: "일반", motif: "계산 줄 세우지 않기", synergy: {stat: "skill", value: 2},
   bond: "skill", stats: {"chemistry": 3}, desc: "손이 먼저 움직이는 포스기 계산 키캡"},
  {owner: "pt-04", faction: "", ownerType: "partTime", name: "논슬립 서빙 트레이", grade: "일반", motif: "쏟지 않는 손놀림", synergy: {stat: "skill", value: 2},
   bond: "skill", stats: {"diligence": 3}, desc: "한 손에 다섯 잔을 옮겨도 흔들리지 않는 트레이"},
  {owner: "pt-05", faction: "", ownerType: "partTime", name: "울려라 진동벨", grade: "일반", motif: "호출 응답의 신속함", synergy: {stat: "chemistry", value: 2},
   bond: "chemistry", stats: {"chemistry": 3}, desc: "눌리면 0.5초 만에 대답하게 만드는 진동벨"},
  {owner: "pt-06", faction: "", ownerType: "partTime", name: "유니폼 스마일 모자", grade: "일반", motif: "웃는 얼굴의 첫인상", synergy: {stat: "reputation", value: 2},
   bond: "sales", stats: {"reputation": 3}, desc: "쓰기만 하면 손님이 한 번 더 웃어 주는 유니폼 모자"},
  {owner: "pt-07", faction: "", ownerType: "partTime", name: "삐빅 바코드 스캐너", grade: "희귀", motif: "정확한 재고의 눈", synergy: {stat: "diligence", value: 2},
   bond: "diligence", stats: {"skill": 2, "diligence": 3}, desc: "수만 개 바코드를 한 번에 읽는 알바 최고의 무기"},
  {owner: "pt-08", faction: "", ownerType: "partTime", name: "딩동 손님 응대 벨", grade: "희귀", motif: "문 열리는 소리까지 아는 귀", synergy: {stat: "chemistry", value: 2},
   bond: "chemistry", stats: {"chemistry": 2, "reputation": 3}, desc: "문 앞 손님을 먼저 알아보게 되는 매장 초인종"},
  {owner: "pt-09", faction: "", ownerType: "partTime", name: "한 장이면 끝 물티슈 디스펜서", grade: "희귀", motif: "늘 깨끗한 테이블", synergy: {stat: "chemistry", value: 2},
   bond: "diligence", stats: {"diligence": 2, "chemistry": 3}, desc: "테이블 하나가 반짝반짝해지는 마법 물티슈"},
  {owner: "pt-10", faction: "", ownerType: "partTime", name: "최저시급 영수증 부적", grade: "희귀", motif: "월급날의 염원", synergy: {stat: "reputation", value: 2},
   bond: "sales", stats: {"reputation": 3, "chemistry": 2}, desc: "허리에 차면 시급이 한 단계 올라간다는 전설의 영수증"},
  {owner: "st-01", faction: "", ownerType: "staff", name: "사원증 릴 클립", grade: "일반", motif: "첫 출근 사원증", synergy: {stat: "reputation", value: 2},
   bond: "reputation", stats: {"reputation": 3}, desc: "찰칵하고 차면 사원의 긍지가 솟는 사원증 릴"},
  {owner: "st-02", faction: "", ownerType: "staff", name: "반짝 명찰", grade: "일반", motif: "이름 석 자의 자부심", synergy: {stat: "chemistry", value: 2},
   bond: "chemistry", stats: {"chemistry": 3}, desc: "빛나게 닦을수록 손님이 이름을 먼저 불러 주는 명찰"},
  {owner: "st-03", faction: "", ownerType: "staff", name: "미체크 제로 업무 플래너", grade: "일반", motif: "할 일을 끝내는 성실함", synergy: {stat: "diligence", value: 2},
   bond: "diligence", stats: {"diligence": 3}, desc: "오늘 할 일이 저절로 체크되는 업무 플래너"},
  {owner: "st-04", faction: "", ownerType: "staff", name: "듀얼모니터 만능 스탠드", grade: "일반", motif: "업무 효율의 기본기", synergy: {stat: "skill", value: 2},
   bond: "skill", stats: {"skill": 3}, desc: "화면 두 개가 한 몸처럼 펼쳐지는 모니터 스탠드"},
  {owner: "st-05", faction: "", ownerType: "staff", name: "허리 구원 인체공학 방석", grade: "일반", motif: "장시간 근무의 버팀목", synergy: {stat: "diligence", value: 2},
   bond: "diligence", stats: {"diligence": 3}, desc: "종일 앉아 있어도 허리가 편한 마법 방석"},
  {owner: "st-06", faction: "", ownerType: "staff", name: "회의실 집중 레이저포인터", grade: "희귀", motif: "회의를 장악하는 한 점", synergy: {stat: "chemistry", value: 2},
   bond: "skill", stats: {"skill": 2, "chemistry": 3}, desc: "빨간 점 하나로 회의실 시선을 모으는 포인터"},
  {owner: "st-07", faction: "", ownerType: "staff", name: "야근 생존 텀블러", grade: "희귀", motif: "식지 않는 열정 한 모금", synergy: {stat: "diligence", value: 2},
   bond: "diligence", stats: {"diligence": 3, "chemistry": 2}, desc: "새벽까지 김이 모락모락 나는 야근 필수 텀블러"},
  {owner: "st-08", faction: "", ownerType: "staff", name: "법인카드 금고 홀더", grade: "희귀", motif: "새는 돈 없는 단단한 지갑", synergy: {stat: "reputation", value: 2},
   bond: "reputation", stats: {"reputation": 3, "diligence": 2}, desc: "영수증까지 자동으로 정리되는 법인카드 홀더"},
  {owner: "st-09", faction: "", ownerType: "staff", name: "작전 무전기 이어셋", grade: "희귀", motif: "팀과 맞추는 호흡", synergy: {stat: "chemistry", value: 2},
   bond: "chemistry", stats: {"chemistry": 3, "skill": 2}, desc: "팀원 모두가 한 목소리로 들리는 무전 이어셋"},
  {owner: "st-10", faction: "", ownerType: "staff", name: "승진 도장", grade: "희귀", motif: "한 층 위로 오르는 도장", synergy: {stat: "skill", value: 2},
   bond: "reputation", stats: {"reputation": 3, "skill": 2}, desc: "종이에 찍으면 다음 달 직급이 오르는 전설의 도장"},
];

/* ── 출신 전용 명물 (2026-12-26 현민 님) — 알바 전용 · 직원 전용 ──────────────
   · ownerType: "partTime"(알바 전용) · "staff"(직원 전용). owner 는 사람 이름이 아니라 전용 번호(pt-01 …, st-01 …)이고
     그림은 assets/items/{owner}.webp 다.
   · 장착은 누구나 할 수 있다(막지 않는다). 다만 그 명물의 출신과 같은 '원래 출신'이 장착하면
     synergy({stat, value}) 만큼 한 번 더 붙어 특전이 발동한다.
     원래 출신 판정은 management.js의 famousOriginOf(name) — 알바 풀(PART_TIME_CHARACTERS·서하)이면 partTime,
     직원 풀(일반인 후보)이면 staff. 진급해 대리·과장·사장이 되어도 바뀌지 않는다. */
const FAMOUS_OWNER_TYPE_LABEL = {partTime: "알바 전용", staff: "직원 전용"};
const FAMOUS_ORIGIN_LABEL = {partTime: "알바 출신", staff: "직원 출신"};
const FAMOUS_SYNERGY_LABEL = {partTime: "알바 출신 특전", staff: "직원 출신 특전"};

function famousOwnerTypeOf(item){
  return item && item.ownerType && Object.prototype.hasOwnProperty.call(FAMOUS_OWNER_TYPE_LABEL, item.ownerType)
    ? item.ownerType : "";
}
function famousOwnerTypeLabel(item){
  const type = famousOwnerTypeOf(item);
  return type ? FAMOUS_OWNER_TYPE_LABEL[type] : "";
}
/* 특전 효과 문구 — "케미 +2" 처럼. */
function famousSynergyEffect(item){
  const syn = item && item.synergy;
  if (!syn || !syn.stat) return "";
  const labels = (typeof STAT_LABELS !== "undefined" && STAT_LABELS) ? STAT_LABELS : {};
  const value = Number(syn.value) || 0;
  return syn.stat === "sales" ? "매출 +" + value + "%" : (labels[syn.stat] || syn.stat) + " +" + value;
}
/* 그 사람에게 특전이 발동하는지 — 출신이 같아야 한다. */
function famousSynergyActive(item, wearer){
  const type = famousOwnerTypeOf(item);
  if (!type || !item.synergy) return false;
  return typeof famousOriginOf === "function" && famousOriginOf(wearer) === type;
}
/* 카드·팝업에 쓰는 한 줄 — 발동 중이면 "알바 출신 특전 ✓ 발동 · 케미 +2",
   다른 출신이면 "알바 출신 착용 시 특전 · 케미 +2" 안내만. */
function famousSynergyLine(item, wearer){
  const type = famousOwnerTypeOf(item);
  const effect = famousSynergyEffect(item);
  if (!type || !effect) return "";
  return famousSynergyActive(item, wearer)
    ? FAMOUS_SYNERGY_LABEL[type] + " ✓ 발동 · " + effect
    : FAMOUS_ORIGIN_LABEL[type] + " 착용 시 특전 · " + effect;
}

/* 명물 id — 대부분 owner(장수 이름)와 같고(예: "조조"), 한 장수에 명물이 여럿이면(SSR 2칸) '여포-적토마' 처럼 항목별 id를 쓴다.
   저장본의 business.famousItems · business.craftedFamous 값도 이 id다. 한 명물은 한 사람만 쓴다.
   (2026-12-29 — SSR 4명(조조·제갈량·주유·여포)에게 전용 명물을 2개씩 두면서 id와 owner를 나눴다.) */
for (const item of FAMOUS_ITEMS) if (!item.id) item.id = item.owner;
const FAMOUS_ITEM_BY_ID = {};
const FAMOUS_ITEM_BY_OWNER = {};
for (const item of FAMOUS_ITEMS) {
  FAMOUS_ITEM_BY_ID[item.id] = item;
  (FAMOUS_ITEM_BY_OWNER[item.owner] = FAMOUS_ITEM_BY_OWNER[item.owner] || []).push(item);
}

/* 예전 저장본의 명물 id 가 없어진 항목을 가리킬 때 이어 주는 표 — 적토 러닝머신은 적토마 에디션으로 잇는다.
   (장료의 새벽 배송 쿨러는 id 가 owner 그대로 "장료"라 면접 평점표로 저절로 이어진다.) */
const LEGACY_FAMOUS_IDS = {"여포": "여포-적토마"};

/* 명물 id → 명물. 없으면 null. */
function famousItemOf(id){
  if (typeof id !== "string" || !id) return null;
  return FAMOUS_ITEM_BY_ID[id] || null;
}

/* 장수 이름(owner) → 그 장수의 명물들. 한 명물뿐인 장수는 길이 1, SSR 4명은 길이 2다. */
function famousItemsOfOwner(owner){
  return (typeof owner === "string" && FAMOUS_ITEM_BY_OWNER[owner]) ? FAMOUS_ITEM_BY_OWNER[owner].slice() : [];
}

/* 명물 슬롯 수 — rarity 가 "SSR" 인 캐릭터(조조·제갈량·주유·여포)와
   사장 등급(rankUpGradeOf >= 5, 회장 6 포함)으로 승급한 캐릭터만 2칸, 그 외는 1칸.
   (2026-12-29 현민 님 "다른 캐릭터도 사장 등급까지 등급업하면 SSR로 바뀌어서. 하나씩 더 생기게") */
function famousSlotLimit(name, business){
  if (typeof CHARACTERS !== "undefined" && Array.isArray(CHARACTERS)) {
    const person = CHARACTERS.find(entry => entry && entry.name === name);
    if (person && person.rarity === "SSR") return 2;
  }
  if (business && typeof rankUpGradeOf === "function") {
    try { if (rankUpGradeOf(business, name) >= 5) return 2; } catch (error) { /* 등급을 못 읽으면 1칸으로 둔다 */ }
  }
  return 1;
}

function famousItemImage(item){
  /* 스토리 등급 증거(아버지의 유품)는 유품 그림(assets/items/yupum/yupum-N.svg)을 쓴다. */
  if (item && item.story === "evidence") return yupumItemImage(item);
  /* 항목 그림(art)이 있으면 그 파일, 없으면 지금처럼 장수 이름(owner) 파일. */
  return "assets/items/" + encodeURIComponent(item.art || item.owner) + ".webp";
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
  /* 2027-01-01 현민 님 — 7~13장 새 시나리오 개편의 증거 4 「회계장부」.
     노식이 장각과 함께 남화 본사에서 찾아낸 20년 치 장부. 12장 s12-7에서 확보한다.
     그림: assets/items/yupum/yupum-4.svg (512×512 RGBA PNG 원본 → WebP).
     주인공 유품 보관함이 3칸 → 4칸이 된다(YUPUM_ITEMS 길이를 그대로 따라간다). */
  {id: 4, story: "yupum", owner: "yupum-4", faction: "", name: "아버지의 회계장부",
   grade: "스토리", motif: "20년 치 숫자", bond: "diligence",
   stats: {"diligence": 2, "skill": 1}, expBonus: 20,
   found: "노식과 장각이 남화 본사에서 확보",
   desc: "남화노선이 아버지의 회사를 빼앗은 숫자가 적힌 장부"},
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
   · chapter: 이 증거 제작이 열리는 장 번호 — 2장 낡은 수첩 · 7장 창업 계약서 · 10장 마지막 녹음기 ·
     12장 회계장부 (2027-01-01 7~13장 새 시나리오 개편에서 증거 4 추가)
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
    chapter: 7, chapterTitle: "흥행의 시작", action: "복원", verb: "복원",
    clue: "황보숭이 건넨 찢어진 창업 계약서를 아버지의 인감 자료와 대조한다.",
    goal: "복원하면 수첩과 계약서의 금액을 비교할 수 있다.",
    cost: 100000,
    market: {key: "drink", qty: 5},          /* 시장 — 음료·포장재 (보존 필름·포장 용기) */
    parts: [{key: "tomato", name: "토마토", qty: 4}],
  },
  3: {
    chapter: 10, chapterTitle: "말 없는 대화", action: "수리", verb: "수리",
    clue: "황보숭이 금고에서 찾은 고장 난 녹음기와 SD 카드. 부품을 넣어 수리한다.",
    goal: "봉인 상태로 획득한다 — 13장 주주총회에서 처음 재생한다.",
    cost: 200000,
    market: {key: "goods", qty: 6},          /* 시장 — 그릇·생활용품 (드라이버·배터리·테이프) */
    parts: [{key: "chili", name: "고추", qty: 5}],
    sealed: true,
  },
  4: {
    chapter: 12, chapterTitle: "증거 확보", action: "확보", verb: "확보",
    clue: "노식이 장각과 함께 남화 본사 자료실에서 찾아낸 회계장부. 20년 치 숫자가 그대로 남아 있다.",
    goal: "확보하면 아버지의 지분이 어떻게 넘어갔는지 숫자로 드러난다 — 13장 주주총회에서 공개한다.",
    cost: 300000,
    market: {key: "goods", qty: 9},          /* 시장 — 그릇·생활용품 (보존 상자·제본 도구) */
    parts: [{key: "strawberry", name: "딸기", qty: 6}],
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

/* 명물 관리 목록에 그리는 모든 항목 — 스토리 증거 4 + 일반 명물 66 = 70종.
   2026-12-18 현민 님 추가 요청(#43746): "영물관리 에 전설 옆에 스토리 하나 넣고 제일 윗줄에
   스토리 명물 3개 제작할수 있게 넣는거" — 목록 제일 윗줄에 스토리 등급 증거 3종이 먼저 선다. */
const FAMOUS_PANEL_ITEMS = EVIDENCE_ITEMS.concat(FAMOUS_ITEMS);
function famousPanelItemOf(owner){
  return famousItemOf(owner) || evidenceItemByOwner(owner);
}
function famousPanelItemCount(){
  return FAMOUS_ITEMS.length + EVIDENCE_ITEMS.length;
}
