"use strict";

// Notion 도감의 90명 + 남화노선 + 스토리 캐릭터 3명(2026-12-16) + 신규 장수 25명(2026-12-26, expand25-1226) = 115명. 직업이 미정인 경우 빈 문자열을 사용한다.
// stats — 성실성(diligence) · 기술(skill) · 직원과의 케미(chemistry) · 평판(reputation), 1~100.
// bio — 삼국지 원전의 성격을 현대 사업가 설정에 옮긴 한두 문장.
const CHARACTERS = [
  // 위
  {"name": "조조", "rarity": "SSR", "pitch": "재무와 투자는 제가 맡죠. 돈은 거짓말을 못 하니까요.", "faction": "위", "role": "예전 증권사 금융 전문가", "portrait": true,
    "stats": {"diligence": 97, "skill": 99, "chemistry": 76, "reputation": 98},
    "bio": "기업 인수와 주식 판을 읽는 금융 전문가. 숫자 하나로 회사 속을 꿰뚫지만 윗사람 노릇은 아직 익숙지 않다."},
  {"name": "전위", "pitch": "사장님은 먼저 들어가십시오. 셔터는 제가 내립니다.", "faction": "위", "role": "예전 경호업체 사장", "portrait": true,
    "stats": {"diligence": 85, "skill": 99, "chemistry": 70, "reputation": 68},
    "bio": "몸으로 때우는 경호의 달인. 말보다 주먹이 먼저 나가지만 현장에서는 누구보다 든든하다."},
  {"name": "하후돈", "pitch": "냉장고 소리만 들어도 다음 달 수리비가 들립니다.", "faction": "위", "role": "예전 자동차 정비소 사장", "portrait": true,
    "stats": {"diligence": 89, "skill": 86, "chemistry": 74, "reputation": 75},
    "bio": "손님 차 한 대도 자기 차처럼 고치는 정직한 정비사. 한쪽 눈이 불편해도 고장은 귀신같이 찾아낸다."},
  {"name": "허저", "pitch": "무거운 건 다 제 쪽으로 주십시오. 회원권은 끊어 드릴까요?", "faction": "위", "role": "예전 헬스장 관장", "portrait": true,
    "stats": {"diligence": 82, "skill": 91, "chemistry": 84, "reputation": 67},
    "bio": "회원 이름은 다 외우는 헬스장 관장. 무뚝뚝한 겉모습과 달리 의리 하나는 확실하다."},
  {"name": "견희", "pitch": "손님 얼굴만 봐도 무슨 색을 권할지 압니다. 사장님은 가을이시네요.", "faction": "위", "role": "예전 화장품 관련 사업", "portrait": true,
    "stats": {"diligence": 49, "skill": 56, "chemistry": 73, "reputation": 59},
    "bio": "매장에 들어서는 순간 분위기를 바꾸는 화장품 사업가. 향과 색을 고르는 감각이 남다르다."},
  {"name": "순욱", "pitch": "제 추천인은 제가 뽑았습니다. 보는 눈은 확실한 분입니다.", "faction": "위", "role": "예전 인사 컨설팅 회사 대표", "portrait": true,
    "stats": {"diligence": 98, "skill": 96, "chemistry": 86, "reputation": 91},
    "bio": "원칙을 어기지 않는 인사 컨설턴트. 사람을 보는 눈이 정확해 채용 실패가 거의 없다."},
  {"name": "곽가", "pitch": "광고비가 없다고요? 그 사연부터 올리시죠.", "faction": "위", "role": "예전 마케팅 대행사 대표", "portrait": true,
    "stats": {"diligence": 67, "skill": 99, "chemistry": 74, "reputation": 84},
    "bio": "남들이 생각지 못한 캠페인을 던지는 천재 마케터. 다만 마감 직전까지 일을 미루는 버릇이 있다."},
  {"name": "사마의", "pitch": "오래 일할 생각입니다. 건물 매물로 나오면 꼭 알려 주십시오.", "faction": "위", "role": "예전 부동산 개발업자", "portrait": true,
    "stats": {"diligence": 93, "skill": 99, "chemistry": 58, "reputation": 96},
    "bio": "10년 뒤 지도를 그려 놓고 기다리는 개발업자. 겉으로는 조용하지만 속은 누구보다 치밀하다."},
  {"name": "장료", "pitch": "당일 배송하다 보니 이력서보다 제가 먼저 도착했습니다.", "faction": "위", "role": "설향그룹 인사과장 · 예전 물류회사 사장", "portrait": true,
    "stats": {"diligence": 96, "skill": 96, "chemistry": 84, "reputation": 94},
    "bio": "새벽 물류센터에 가장 먼저 도착하는 사장. 어떤 위기에서도 배송 약속은 지킨다."},
  {"name": "장합", "pitch": "면접 기다리면서 보니 저 벽만 터도 네 자리 더 나옵니다.", "faction": "위", "role": "예전 인테리어 업체 사장", "portrait": true,
    "stats": {"diligence": 80, "skill": 76, "chemistry": 63, "reputation": 66},
    "bio": "현장 변화에 누구보다 빨리 적응하는 인테리어 사장. 다만 자기 자리를 지키는 계산이 빠르다."},
  {"name": "서황", "pitch": "창고에 자리가 없다기에 들어가서 통로 두 개를 만들었습니다.", "faction": "위", "role": "예전 셀프창고 업체 사장", "portrait": true,
    "stats": {"diligence": 81, "skill": 70, "chemistry": 62, "reputation": 70},
    "bio": "군대식으로 창고를 정리하는 셀프창고 사장. 처음엔 무뚝뚝해 보여도 맡은 일은 끝까지 해낸다."},
  {"name": "조인", "pitch": "기초부터 다지겠습니다. 영업 중인 건 잘 압니다.", "faction": "위", "role": "예전 철거·토목 건설 사장", "portrait": true,
    "stats": {"diligence": 85, "skill": 82, "chemistry": 61, "reputation": 56},
    "bio": "대형 철거 현장을 통째로 맡는 토목 사장. 실력은 확실하지만 공사비 계산이 유독 셈새롭다."},
  {"name": "조비", "pitch": "가업을 물려받아 봐서 압니다. 인수인계는 꼭 문서로 받겠습니다.", "faction": "위", "role": "예전 유통회사 사장", "portrait": true,
    "stats": {"diligence": 76, "skill": 84, "chemistry": 57, "reputation": 67},
    "bio": "승계를 준비하며 유통망을 넓히는 젊은 사장. 조직 장악에는 능하지만 감정 기복이 크다."},
  {"name": "순유", "pitch": "희망 연봉은 세전입니까? 답변에 따라 숫자가 좀 달라집니다.", "faction": "위", "role": "예전 세무사", "portrait": true,
    "stats": {"diligence": 77, "skill": 73, "chemistry": 62, "reputation": 72},
    "bio": "숫자로 말하는 세무사. 절세와 탈세 사이의 선을 정확히 긋는 원칙주의자."},
  {"name": "정욱", "pitch": "전 직장 퇴사 사유는 보안상 말씀드릴 수 없습니다.", "faction": "위", "role": "예전 정보보안 업체 대표", "portrait": true,
    "stats": {"diligence": 78, "skill": 83, "chemistry": 57, "reputation": 67},
    "bio": "남의 서버보다 자기 서버를 먼저 지키는 보안 업체 대표. 의심이 많아 직원들은 조금 지친다."},
  {"name": "화타", "pitch": "안색이 안 좋으십니다. 오늘 마감은 제가 할까요?", "faction": "위", "role": "예전 한의원 원장", "portrait": true,
    "stats": {"diligence": 81, "skill": 86, "chemistry": 75, "reputation": 82},
    "bio": "맥만 짚어도 병을 알아보는 한의원 원장. 다만 자기 진단이 틀렸다는 말은 못 견딘다."},
  {"name": "하후연", "pitch": "목표를 주시면 맞히겠습니다. 움직이는 목표도 됩니다.", "faction": "위", "role": "예전 실내 사격장 관장", "portrait": true,
    "stats": {"diligence": 74, "skill": 85, "chemistry": 61, "reputation": 64},
    "bio": "백발백중이라는 별명이 붙은 실내 사격장 관장. 사격장 안에서는 느긋하지만 지시는 정확하다."},
  {"name": "우금", "pitch": "지각한 적 없습니다. 출근부가 저보다 늦게 온 적은 있습니다.", "faction": "위", "role": "예전 경비용역 회사 사장", "portrait": true,
    "stats": {"diligence": 75, "skill": 67, "chemistry": 43, "reputation": 51},
    "bio": "규정집을 들고 다니는 경비용역 사장. 원칙은 확실하지만, 위기 때 자기 사람부터 챙긴다는 소문이 있다."},
  {"name": "악진", "pitch": "내일부터 몇 명 필요하십니까? 저까지 세시면 됩니다.", "faction": "위", "role": "예전 인력공급 업체 사장", "portrait": true,
    "stats": {"diligence": 71, "skill": 63, "chemistry": 53, "reputation": 49},
    "bio": "작은 체구로 상하차 현장을 지휘하는 인력공급 사장. 남들보다 반 발짝 먼저 뛰어드는 성미다."},
  {"name": "이전", "pitch": "안 팔리는 책도 계산대 옆에 두니 베스트셀러가 되더군요.", "faction": "위", "role": "예전 도매 서점 사장", "portrait": true,
    "stats": {"diligence": 63, "skill": 60, "chemistry": 58, "reputation": 55},
    "bio": "책 한 권도 어긋나게 쌓지 않는 도매 서점 사장. 말수는 적지만 물류 동선은 누구보다 정확하다."},
  {"name": "문빙", "pitch": "물건이 한꺼번에 밀려와도 괜찮습니다. 배로 받아 봤습니다.", "faction": "위", "role": "예전 항만 하역업체 사장", "portrait": true,
    "stats": {"diligence": 70, "skill": 59, "chemistry": 48, "reputation": 59},
    "bio": "강 건너 항만을 20년 지켜 온 하역업체 사장. 한 번 맡은 구역은 밤을 새워도 비우지 않는다."},
  {"name": "조홍", "pitch": "자재값은 제가 깎겠습니다. 제 몸값은 그대로 두시고요.", "faction": "위", "role": "예전 건설자재상", "portrait": true,
    "stats": {"diligence": 64, "skill": 66, "chemistry": 54, "reputation": 52},
    "bio": "자금줄은 두둑하지만 지출 앞에서는 늘 계산기부터 두드리는 자재상. 정작 급할 때는 제일 먼저 돈을 댄다."},
  {"name": "만총", "pitch": "면접 오면서 이 건물 시세를 뽑아 왔습니다. 보시겠습니까?", "faction": "위", "role": "예전 감정평가사", "portrait": true,
    "stats": {"diligence": 72, "skill": 70, "chemistry": 38, "reputation": 56},
    "bio": "숫자와 서류만 보고 사람을 판단하는 감정평가사. 냉정한 결론 때문에 미움을 사지만 틀린 적은 드물다."},
  {"name": "가후", "pitch": "탈출구는 이미 세 개 준비해 뒀습니다. 사장님은 어느 걸 고르실지만 말씀하세요.", "faction": "위", "role": "예전 방탈출 카페 설계 디렉터", "portrait": true,
    "stats": {"diligence": 84, "skill": 97, "chemistry": 52, "reputation": 72},
    "bio": "방 하나에 스토리와 함정, 반전까지 설계하는 20대 후반 디렉터. 머리 회전이 빠르지만, 판이 기울면 미련 없이 다음 방으로 옮겨 탄다."},
  {"name": "방덕", "pitch": "옆에서 달리기만 하십시오. 지나가는 길은 제가 다 비워 놓겠습니다.", "faction": "위", "role": "예전 VIP 경호·바이크 에스코트 팀장", "portrait": true,
    "stats": {"diligence": 96, "skill": 88, "chemistry": 68, "reputation": 82},
    "bio": "VIP가 탄 차의 사각을 바이크로 메우는 20대 후반 에스코트 팀장. 끝까지 자리를 지키다 늘 상처를 안고 돌아오는 게 흠이다."},
  {"name": "등애", "pitch": "이 산도 재 보면 평지가 됩니다. 계획서는 제가 들고 갑니다.", "faction": "위", "role": "예전 드론 측량·산악 개발 파일럿", "portrait": true,
    "stats": {"diligence": 92, "skill": 86, "chemistry": 58, "reputation": 76},
    "bio": "험한 산도 드론으로 재어 길을 내는 30대 초반 파일럿. 말이 느린 탓에 회의에서 밀리지만 현장은 누구보다 잘 안다."},
  {"name": "종회", "pitch": "이 기획안만 올리면 조회수는 제가 알아서 뽑겠습니다.", "faction": "위", "role": "예전 AI 숏폼 프로덕션 대표", "portrait": true,
    "stats": {"diligence": 66, "skill": 94, "chemistry": 56, "reputation": 70},
    "bio": "AI로 숏폼을 찍어 대박을 내는 20대 초중반 대표. 큰 그림을 그리는 데 타의 추종을 불허하지만, 옳다고 믿으면 윗선의 결재를 건너뛴다."},
  {"name": "곽회", "pitch": "재고 숫자는 제가 밤새 맞춰 놓겠습니다. 문만 안 여시면 됩니다.", "faction": "위", "role": "예전 새벽 콜드체인 물류센터장", "portrait": true,
    "stats": {"diligence": 84, "skill": 86, "chemistry": 56, "reputation": 76},
    "bio": "새벽마다 영하 20도 창고를 지키는 30대 초반 센터장. 정해진 규칙과 수비 범위를 지키는 대신, 새 시도 앞에서는 한 걸음 물러선다."},
  {"name": "진군", "pitch": "규정대로 하시죠. 사람이 바뀌어도 제도는 남습니다.", "faction": "위", "role": "예전 HR 테크 SaaS 스타트업 대표", "portrait": true,
    "stats": {"diligence": 84, "skill": 90, "chemistry": 72, "reputation": 86},
    "bio": "인사 평가 제도를 SaaS로 만드는 30대 중반 대표. 원칙대로라 서운한 사람이 한둘이 아니지만, 조직은 꽤 오래 굴러간다."},
  // 촉
  {"name": "유비", "pitch": "신발 한 켤레 팔러 나갔다가 평생 같이 일할 동생 둘을 얻었습니다.", "faction": "촉", "role": "예전 건물주 겸 신발회사 사장", "portrait": true,
    "stats": {"diligence": 94, "skill": 83, "chemistry": 100, "reputation": 99},
    "bio": "사람을 모으는 재주가 재산보다 큰 사장. 직원들의 사정을 먼저 묻는 몇 안 되는 건물주."},
  {"name": "관우", "pitch": "면은 제가 뽑겠습니다. 저를 뽑는 건 사장님 몫입니다.", "faction": "촉", "role": "예전 칼국수집 사장", "portrait": true,
    "stats": {"diligence": 97, "skill": 96, "chemistry": 65, "reputation": 100},
    "bio": "국물을 하루도 거르지 않는 칼국수집 사장. 의리는 두텁지만 자기가 옳다 싶으면 좀처럼 굽히지 않는다."},
  {"name": "장비", "pitch": "고기 한 근은 정확히 잽니다. 목소리 크기는 조절 중입니다.", "faction": "촉", "role": "예전 정육점 사장", "portrait": true,
    "stats": {"diligence": 83, "skill": 96, "chemistry": 53, "reputation": 96},
    "bio": "목소리 하나로 시장을 울리는 정육점 사장. 손은 거칠어도 손님 고기는 정직하게 저울에 올린다."},
  {"name": "제갈량", "rarity": "SSR", "pitch": "세 번 찾아오시기 번거로우실까 봐 제가 지원했습니다.", "faction": "촉", "role": "예전 경영 컨설팅 회사 대표", "portrait": true,
    "stats": {"diligence": 100, "skill": 100, "chemistry": 86, "reputation": 100},
    "bio": "무에서 유를 만들어 내는 전략가. 다만 혼자 다 해내려는 버릇 때문에 직원이 설 자리가 좁다."},
  {"name": "황월영", "pitch": "대기 시간이 길다고 해서 접수대부터 진찰해 봤습니다.", "faction": "촉", "role": "예전 의사", "portrait": true,
    "stats": {"diligence": 84, "skill": 82, "chemistry": 80, "reputation": 78},
    "bio": "환자 이야기를 끝까지 듣는 의사. 아버지의 명성을 자기 실력으로 넘어서려 한다."},
  {"name": "조운", "pitch": "꼬마 손님이 두고 간 인형도 직접 안고 돌아왔습니다.", "faction": "촉", "role": "예전 경호업체 팀장", "portrait": true,
    "stats": {"diligence": 99, "skill": 97, "chemistry": 94, "reputation": 99},
    "bio": "아기를 안고도 전장을 빠져나올 것 같은 경호 팀장. 맡은 현장은 절대 비우지 않는다."},
  {"name": "마초", "pitch": "체험 수업 한 번이면 등록하십니다. 제가 먼저 지치는 걸 보고요.", "faction": "촉", "role": "예전 복싱 체육관 관장", "portrait": true,
    "stats": {"diligence": 79, "skill": 95, "chemistry": 74, "reputation": 77},
    "bio": "링 위에서만큼은 누구에게도 지지 않는 복싱 관장. 뜨거운 성격에 관원생들이 자주 놀란다."},
  {"name": "황충", "pitch": "나이는 이력서 맨 아래에, 이번 달 실적은 맨 위에 적었습니다.", "faction": "촉", "role": "예전 양궁장 관장", "portrait": true,
    "stats": {"diligence": 84, "skill": 90, "chemistry": 71, "reputation": 80},
    "bio": "나이가 무색한 명사수. 젊은 관원생보다 활시위를 오래 당기고도 흔들리지 않는다."},
  {"name": "방통", "pitch": "사진은 맨 마지막에 봐 주십시오. 상권 분석부터 첨부했습니다.", "faction": "촉", "role": "예전 부동산 컨설팅 대표", "portrait": true,
    "stats": {"diligence": 86, "skill": 97, "chemistry": 66, "reputation": 74},
    "bio": "겉모습으로 판단한 사람들이 두 번 후회하는 부동산 컨설턴트. 분석은 누구보다 빠르고 정확하다."},
  {"name": "법정", "pitch": "계약서에 가족 같은 분위기라고 쓰셨는데, 상속도 됩니까?", "faction": "촉", "role": "예전 변호사", "portrait": true,
    "stats": {"diligence": 81, "skill": 85, "chemistry": 51, "reputation": 68},
    "bio": "법정에서 물러서지 않는 승부사. 원칙을 지키느라 의뢰인과 자주 부딪힌다."},
  {"name": "위연", "pitch": "지름길을 하나 압니다. 이번엔 출발 전에 말씀드리겠습니다.", "faction": "촉", "role": "예전 배달대행 업체 사장", "portrait": true,
    "stats": {"diligence": 84, "skill": 88, "chemistry": 50, "reputation": 62},
    "bio": "배달 속도 하나는 동네 최고인 대행 업체 사장. 다만 지시받는 일을 못 견뎌 라이더와 마찰이 잦다."},
  {"name": "강유", "pitch": "야간 근무 가능합니다. 편의점 불이 꺼지면 잠이 안 옵니다.", "faction": "촉", "role": "예전 편의점 체인 사장", "portrait": true,
    "stats": {"diligence": 86, "skill": 80, "chemistry": 78, "reputation": 80},
    "bio": "제갈량의 방식을 이어받아 점포를 하나씩 늘려 가는 사장. 밤샘 점검도 마다하지 않는다."},
  {"name": "마량", "pitch": "거래처 다섯 곳 중 넷은 제 이름보다 흰 눈썹을 기억합니다.", "faction": "촉", "role": "예전 무역회사 사장", "portrait": true,
    "stats": {"diligence": 73, "skill": 71, "chemistry": 70, "reputation": 70},
    "bio": "형제 중 가장 수더분한 무역회사 사장. 어떤 시장에서도 먼저 인사를 건네는 사람."},
  {"name": "관평", "pitch": "아버지 가게에서도 면접 봤습니다. 저한테만 실기까지 보시더군요.", "faction": "촉", "role": "예전 칼국수 프랜차이즈 점장", "portrait": true,
    "stats": {"diligence": 75, "skill": 68, "chemistry": 74, "reputation": 67},
    "bio": "아버지 가게를 프랜차이즈로 키운 2세 점장. 무뚝뚝하지만 직원 챙길 것은 다 챙긴다."},
  {"name": "장포", "pitch": "새벽 시장에서 배웠습니다. 저희 아버지보다 일찍 나가야 흥정이 됩니다.", "faction": "촉", "role": "예전 축산물 도매상", "portrait": true,
    "stats": {"diligence": 64, "skill": 69, "chemistry": 51, "reputation": 52},
    "bio": "아버지의 정육점을 물려받은 축산물 도매상. 도축장 감각은 타고났지만 독한 술버릇이 문제다."},
  {"name": "마대", "pitch": "이사 끝나고 남은 나사 하나가 마음에 걸려 다시 다녀왔습니다.", "faction": "촉", "role": "예전 이삿짐센터 사장", "portrait": true,
    "stats": {"diligence": 76, "skill": 66, "chemistry": 78, "reputation": 64},
    "bio": "형님 같은 사장으로 통하는 이삿짐센터 사장. 일은 느긋해도 짐을 잃어버린 적은 없다."},
  {"name": "마속", "pitch": "매출 그래프는 오르막이 좋습니다. 매장 자리는 평지로 보겠습니다.", "faction": "촉", "role": "예전 온라인 쇼핑몰 대표", "portrait": true,
    "stats": {"diligence": 59, "skill": 77, "chemistry": 53, "reputation": 47},
    "bio": "머리 회전이 빨라 기획은 번개같은 온라인 쇼핑몰 대표. 다만 검증 없이 밀어붙이다 크게 다친 전력이 있다."},
  {"name": "엄안", "pitch": "호텔 로비에서 삼십 년을 섰습니다. 면접은 앉아서 봐도 될까요?", "faction": "촉", "role": "예전 호텔 경비팀장", "portrait": true,
    "stats": {"diligence": 65, "skill": 63, "chemistry": 51, "reputation": 56},
    "bio": "\"이 자리에는 나밖에 없다\"고 말하던 호텔 경비팀장. 나이는 많아도 야간 순찰은 한 번도 빠지지 않는다."},
  {"name": "왕평", "pitch": "설명서를 줄이고 상자에 화살표를 그렸더니 오배송이 줄었습니다.", "faction": "촉", "role": "예전 물류센터 현장소장", "portrait": true,
    "stats": {"diligence": 71, "skill": 58, "chemistry": 54, "reputation": 53},
    "bio": "글보다 현장에서 익힌 물류센터 소장. 말수는 적고 원칙은 단단해 직원들이 조용히 따른다."},
  {"name": "요화", "pitch": "막차 끊기면 연락 주십시오. 전 직장에서도 그때부터 바빴습니다.", "faction": "촉", "role": "예전 대리운전 업체 사장", "portrait": true,
    "stats": {"diligence": 69, "skill": 55, "chemistry": 62, "reputation": 50},
    "bio": "세대가 바뀌어도 밤길을 지키는 대리운전 업체 사장. 젊은 기사들 사이에서도 잔소리 하나는 인정받는다."},
  {"name": "장익", "pitch": "냉동창고에서 오래 일했습니다. 어색한 침묵쯤은 따뜻한 편입니다.", "faction": "촉", "role": "예전 냉동창고 사장", "portrait": true,
    "stats": {"diligence": 71, "skill": 66, "chemistry": 47, "reputation": 52},
    "bio": "한겨울에도 창고 온도를 한 치도 안 흔드는 냉동창고 사장. 변방 근무 시절의 습관이 아직 몸에 남았다."},
  {"name": "이엄", "pitch": "길이 막히면 제가 뚫겠습니다. 공사 기간은 넉넉히 주십시오.", "faction": "촉", "role": "예전 도로포장 업체 사장", "portrait": true,
    "stats": {"diligence": 71, "skill": 74, "chemistry": 40, "reputation": 51},
    "bio": "포장 품질 하나는 동네 최고인 업체 사장. 다만 맡은 일의 책임을 남에게 미루는 버릇이 있다."},
  {"name": "뇌동", "pitch": "텐트는 혼자 칩니다. 매출은 같이 올리고 싶습니다.", "faction": "촉", "role": "예전 캠핑용품 사장", "portrait": true,
    "stats": {"diligence": 44, "skill": 46, "chemistry": 41, "reputation": 29},
    "bio": "험한 산길을 달려온 캠핑용품 사장. 싸움은 서툴지만 길 잃은 사람은 절대 두고 가지 않는다."},
  {"name": "미축", "pitch": "돈은 제가 대겠습니다. 대신 장부에 한 푼도 틀리면 안 됩니다.", "faction": "촉", "role": "예전 크라우드펀딩·엔젤투자 하우스 대표", "portrait": true,
    "stats": {"diligence": 88, "skill": 80, "chemistry": 82, "reputation": 88},
    "bio": "뜻 있는 창업가를 먼저 알아보고 크라우드펀딩으로 키우는 20대 후반 대표. 큰 투자 앞에서는 계산이 오래 걸리는 게 흠이다."},
  {"name": "손건", "pitch": "계약서에 꼭 넣어야 할 조항이 하나 있습니다. 제가 써 드릴게요.", "faction": "촉", "role": "예전 크리에이터 MCN 전속 계약변호사", "portrait": true,
    "stats": {"diligence": 80, "skill": 84, "chemistry": 86, "reputation": 80},
    "bio": "크리에이터와 플랫폼 사이의 계약을 칼같이 다듬는 20대 후반 변호사. 말솜씨로 위기를 넘기지만, 큰일 앞에서는 잔뜩 겁을 먹는 버릇이 있다."},
  {"name": "간옹", "pitch": "사장님 욕 먹는 글도 주사위 굴리듯 웃음으로 바꿔 놓겠습니다.", "faction": "촉", "role": "예전 보드게임·레트로 아케이드 카페 사장", "portrait": true,
    "stats": {"diligence": 66, "skill": 72, "chemistry": 96, "reputation": 78},
    "bio": "보드게임과 옛날 오락기를 모은 카페를 굴리는 20대 중반 사장. 누구와도 금세 친해지지만, 농담이 지나쳐 진지한 자리에서도 말이 가벼워진다."},
  {"name": "관흥", "pitch": "아버지의 이름에 부끄럽지 않은 한정판을 만들어 보겠습니다.", "faction": "촉", "role": "예전 스트리트 패션·스니커즈 편집숍 사장", "portrait": true,
    "stats": {"diligence": 86, "skill": 84, "chemistry": 82, "reputation": 86},
    "bio": "스트리트 패션과 스니커즈를 큐레이션하는 20대 초반 사장. 의욕이 앞서서 혼자 다 해내려 하지만, 감각만큼은 동네에서 제일이다."},
  {"name": "주창", "pitch": "사장님 문단속은 제가 맡습니다. 인사는 좀 서툴러도 괜찮겠죠?", "faction": "촉", "role": "예전 크로스핏·파워리프팅 박스 관장", "portrait": true,
    "stats": {"diligence": 90, "skill": 84, "chemistry": 60, "reputation": 62},
    "bio": "철봉과 쇠구슬을 손바닥처럼 다루는 30대 초반 관장. 묵묵히 판을 지키지만 말주변이 없어 손님 응대에는 좀처럼 나서지 않는다."},
  {"name": "비의", "pitch": "무리한 사장님과 일하는 사람들, 둘 다 챙기겠습니다. 둘 다 무리하시면 안 되니까요.", "faction": "촉", "role": "예전 스페셜티 커피 로스터리 대표", "portrait": true,
    "stats": {"diligence": 86, "skill": 86, "chemistry": 86, "reputation": 84},
    "bio": "원두를 직접 볶아 가게를 여는 20대 후반 로스터. 사장과 직원 사이를 오가며 균형을 맞추지만, 어느 쪽도 완전히 편들지 않아 미움을 산다."},
  {"name": "장완", "pitch": "이런 작은 일은 제가 해 두겠습니다. 사장님은 큰일만 보시죠.", "faction": "촉", "role": "예전 코워킹 스페이스·공유오피스 총괄", "portrait": true,
    "stats": {"diligence": 88, "skill": 80, "chemistry": 82, "reputation": 76},
    "bio": "공유오피스의 작은 불편을 미리 치워 두는 30대 초반 총괄. 묵묵히 뒷일을 챙기지만, 눈에 띄는 공은 늘 남에게 양보한다."},
  {"name": "동윤", "pitch": "장부에 손대는 건 제가 허락하지 않겠습니다. 사장님도 포함입니다.", "faction": "촉", "role": "예전 화이트해커·보안 컨설팅 팀장", "portrait": true,
    "stats": {"diligence": 90, "skill": 86, "chemistry": 60, "reputation": 84},
    "bio": "남의 서버에 먼저 들어가 구멍을 찾아 막는 30대 초중반 화이트해커. 원칙을 목숨처럼 지켜서 웃는 얼굴을 좀처럼 못 보여 준다."},
  {"name": "황권", "pitch": "이 데이터는 사장님이 꼭 보셔야 합니다. 뒤집으시면 안 됩니다.", "faction": "촉", "role": "예전 프로야구·e스포츠 데이터 분석가", "portrait": true,
    "stats": {"diligence": 82, "skill": 88, "chemistry": 74, "reputation": 80},
    "bio": "경기 기록으로 승부수를 찾는 20대 후반 분석가. 자료로 판을 뒤집지만, 충언을 끝까지 밀어붙이다 윗사람에게 밉보인다."},
  // 오
  {"name": "손권", "pitch": "형이 물려준 PC방에서 시작했습니다. 제 실력은 단골에게 물어보세요.", "faction": "오", "role": "예전 PC방 사장", "portrait": true,
    "stats": {"diligence": 90, "skill": 91, "chemistry": 88, "reputation": 94},
    "bio": "형이 세운 가업을 안정적으로 키우는 젊은 PC방 사장. 의견을 고루 듣지만 결정은 늘 늦다."},
  {"name": "주유", "rarity": "SSR", "pitch": "적자 난 장부를 보면 잠이 안 옵니다. 그래서 흑자로 바꿔 놓고 잡니다.", "faction": "오", "role": "예전 자산관리 회사 대표", "portrait": true,
    "stats": {"diligence": 96, "skill": 98, "chemistry": 90, "reputation": 97},
    "bio": "음악까지 좋아하는 자산관리 회사 대표. 큰돈을 움직이는 판단이 빠르고 주변의 신망도 두텁다."},
  {"name": "육손", "pitch": "손님이 뚝 끊기는 시간이 딱 사장님 생방송 시간이더군요.", "faction": "오", "role": "예전 데이터 분석 회사 대표", "portrait": true,
    "stats": {"diligence": 96, "skill": 97, "chemistry": 83, "reputation": 91},
    "bio": "숫자 뒤의 흐름을 읽는 데이터 분석 대표. 조용히 준비하다 결정적인 곳에서 이긴다."},
  {"name": "대교", "pitch": "단골 비결이요? 손님이 먼저 묻기 전엔 나이 얘기를 안 합니다.", "faction": "오", "role": "예전 피부과 원장", "portrait": true,
    "stats": {"diligence": 70, "skill": 72, "chemistry": 70, "reputation": 72},
    "bio": "사람을 편하게 만드는 피부과 원장. 실력과 인품을 갖춰 대기 줄이 길다."},
  {"name": "소교", "pitch": "앞머리만 자르러 오신 분이 제 휴무일까지 외우십니다.", "faction": "오", "role": "예전 뷰티샵 점장", "portrait": true,
    "stats": {"diligence": 68, "skill": 71, "chemistry": 75, "reputation": 70},
    "bio": "단골손님 생일까지 기억하는 뷰티샵 점장. 가게 분위기 하나는 동네 최고다."},
  {"name": "감녕", "pitch": "출근할 때 방울 소리가 납니다. 지각은 숨길 수가 없습니다.", "faction": "오", "role": "예전 요트 투어 사장", "portrait": true,
    "stats": {"diligence": 67, "skill": 79, "chemistry": 77, "reputation": 62},
    "bio": "거친 바다를 벗 삼아 자란 요트 투어 사장. 성격은 거칠어도 한번 마음을 주면 끝까지 간다."},
  {"name": "태사자", "pitch": "약속한 목표는 꼭 맞힙니다. 지난번엔 사장님이 먼저 놀라셨습니다.", "faction": "오", "role": "예전 클레이사격장 관장", "portrait": true,
    "stats": {"diligence": 81, "skill": 88, "chemistry": 76, "reputation": 79},
    "bio": "활 대신 산탄총을 잡은 명사수. 신뢰를 무엇보다 중히 여겨 함부로 약속하지 않는다."},
  {"name": "여몽", "pitch": "공부할 자리를 팔다가 제가 제일 오래 앉아 있었습니다.", "faction": "오", "role": "예전 스터디카페 사장", "portrait": true,
    "stats": {"diligence": 88, "skill": 79, "chemistry": 77, "reputation": 79},
    "bio": "늦깎이로 공부를 시작해 가게를 키운 스터디카페 사장. 손님 몰래 책을 읽는 모습이 자주 목격된다."},
  {"name": "노숙", "pitch": "투자할 만한 가게를 찾다가 직접 일해 보고 싶어졌습니다.", "faction": "오", "role": "예전 벤처투자자", "portrait": true,
    "stats": {"diligence": 78, "skill": 81, "chemistry": 82, "reputation": 82},
    "bio": "툭 털고 나누는 큰 그릇의 벤처투자자. 창업자 이야기를 끝까지 듣고 지갑을 연다."},
  {"name": "황개", "pitch": "불평이 터지면 제가 먼저 듣겠습니다. 등은 좀 쉬게 해 주십시오.", "faction": "오", "role": "예전 소방설비 업체 사장", "portrait": true,
    "stats": {"diligence": 78, "skill": 75, "chemistry": 63, "reputation": 68},
    "bio": "몸을 아끼지 않는 소방설비 업체 사장. 위험한 현장에 제일 먼저 들어간다."},
  {"name": "정보", "pitch": "중고 냉장고도 새 주인을 찾아줬습니다. 이제 제 차례입니다.", "faction": "오", "role": "예전 중고가전 매장 사장", "portrait": true,
    "stats": {"diligence": 63, "skill": 68, "chemistry": 56, "reputation": 48},
    "bio": "한번 정한 목표는 끝까지 미는 중고가전 매장 사장. 다만 돈 앞에서는 계산이 차가워진다."},
  {"name": "한당", "pitch": "새벽 네 시면 늦습니다. 그때쯤엔 좋은 물건 다 제 트럭에 있습니다.", "faction": "오", "role": "예전 수산시장 도매상", "portrait": true,
    "stats": {"diligence": 65, "skill": 62, "chemistry": 57, "reputation": 52},
    "bio": "새벽 경매에서 목소리가 제일 큰 수산 도매상. 물고기 보는 눈은 확실하다."},
  {"name": "장소", "pitch": "쓴소리도 괜찮다고 하셨죠? 그 말씀부터 녹음해 두겠습니다.", "faction": "오", "role": "예전 원로 경영 고문", "portrait": true,
    "stats": {"diligence": 70, "skill": 66, "chemistry": 75, "reputation": 73},
    "bio": "말년에 더 빛나는 원로 경영 고문. 젊은 사장들의 고민 상담을 도맡아 한다."},
  {"name": "손책", "pitch": "창업 첫날 직원이 셋이었습니다. 퇴근할 때는 지점이 셋이었죠.", "faction": "오", "role": "예전 스타트업 창업자", "portrait": true,
    "stats": {"diligence": 90, "skill": 96, "chemistry": 92, "reputation": 94},
    "bio": "불 같은 추진력의 스타트업 창업자. 판을 벌이는 재주는 타고났지만 안전벨트는 잘 안 맨다."},
  {"name": "손견", "pitch": "만실인 날에도 단골이 묵을 방은 찾았습니다. 제 방이었습니다.", "faction": "오", "role": "예전 호텔 사장", "portrait": true,
    "stats": {"diligence": 84, "skill": 83, "chemistry": 76, "reputation": 81},
    "bio": "어려운 판국에도 의리를 지킨 호텔 사장. 아들들이 가장 닮고 싶어 하는 사람."},
  {"name": "주태", "pitch": "넘어지는 법부터 가르쳤습니다. 저도 몇 번이고 일어났습니다.", "faction": "오", "role": "예전 태권도장 관장", "portrait": true,
    "stats": {"diligence": 77, "skill": 75, "chemistry": 67, "reputation": 65},
    "bio": "수영을 못 하면서도 물에 뛰어들 줄 아는 태권도장 관장. 제자들 앞에서는 늘 한발 먼저 나선다."},
  {"name": "육항", "pitch": "제가 구운 빵이 식기 전에 팔리는 게 제일 좋은 출근 성적표입니다.", "faction": "오", "role": "예전 빵집 사장", "portrait": true,
    "stats": {"diligence": 72, "skill": 73, "chemistry": 68, "reputation": 71},
    "bio": "새벽 네 시에 오븐을 여는 빵집 사장. 조용하지만 손님도 직원도 그의 빵을 믿는다."},
  {"name": "능통", "pitch": "물에 빠진 분은 많이 건졌습니다. 이번엔 매출을 건져 보겠습니다.", "faction": "오", "role": "예전 수영장 사장", "portrait": true,
    "stats": {"diligence": 63, "skill": 66, "chemistry": 54, "reputation": 53},
    "bio": "아버지가 세운 수영장을 이어받은 젊은 사장. 물속에서는 누구보다 빠르고, 원한은 오래 기억한다."},
  {"name": "감택", "pitch": "양쪽 다 자기 뜻대로 됐다며 저한테 밥을 사더군요.", "faction": "오", "role": "예전 무역 중개업자", "portrait": true,
    "stats": {"diligence": 57, "skill": 64, "chemistry": 59, "reputation": 56},
    "bio": "어떤 상대도 말로 눕히는 무역 중개업자. 서류 한 장으로 계약 조건을 뒤집는 달변가다."},
  {"name": "장흠", "pitch": "배 위에서 나사 하나가 모자라 본 뒤로 여분은 꼭 챙깁니다.", "faction": "오", "role": "예전 선박용품점 사장", "portrait": true,
    "stats": {"diligence": 70, "skill": 59, "chemistry": 54, "reputation": 53},
    "bio": "낡은 배 한 척으로 시작한 선박용품점 사장. 검소함이 지나쳐 직원 선물도 직접 골라 산다."},
  {"name": "서성", "pitch": "가게 문단속하고 집에 가다가 돌아오는 게 제 유일한 야근입니다.", "faction": "오", "role": "예전 방범설비 업체 사장", "portrait": true,
    "stats": {"diligence": 70, "skill": 67, "chemistry": 46, "reputation": 53},
    "bio": "밤새 셔터를 세우는 방범설비 사장. 자기 구역을 지키는 일에는 협상이 없다."},
  {"name": "손환", "pitch": "체크아웃하시는 손님께 다음 체크인 날짜를 받아 둡니다.", "faction": "오", "role": "예전 호텔 프론트 매니저", "portrait": true,
    "stats": {"diligence": 59, "skill": 62, "chemistry": 64, "reputation": 51},
    "bio": "좋은 집안에서 자랐지만 현장을 피하지 않는 호텔 출신 사장. 위기 때 오히려 얼굴이 밝아진다."},
  {"name": "반장", "pitch": "희망 연봉은 일단 낮게 부르겠습니다. 더 쓰실 분 계십니까?", "faction": "오", "role": "예전 경매 대행업 사장", "portrait": true,
    "stats": {"diligence": 54, "skill": 60, "chemistry": 25, "reputation": 21},
    "bio": "빚쟁이 물건을 척척 찾아내는 경매 대행 사장. 실적은 좋지만 돈 앞에서 눈이 뒤집힌다는 평이 있다."},
  {"name": "제갈근", "pitch": "싸우지 않고 이기는 콜라보가 제 전문입니다. 차부터 드시죠.", "faction": "오", "role": "예전 해외 팝업·브랜드 콜라보 디렉터", "portrait": true,
    "stats": {"diligence": 84, "skill": 84, "chemistry": 88, "reputation": 86},
    "bio": "국경을 넘어 브랜드를 잇는 30대 초반 디렉터. 말 한마디로 분위기를 잦아들게 하지만, 형의 그늘에 가려졌다는 말을 제일 싫어한다."},
  {"name": "장굉", "pitch": "기사는 제가 쓰겠습니다. 사장님은 발표만 하시면 됩니다.", "faction": "오", "role": "예전 독립출판·LP 레코드 숍 사장", "portrait": true,
    "stats": {"diligence": 78, "skill": 86, "chemistry": 80, "reputation": 82},
    "bio": "독립출판물과 LP를 함께 파는 20대 후반 사장. 글 한 편으로 가게 이미지를 바꾸지만, 자존심이 세서 남이 쓴 원고는 절대 못 고친다."},
  {"name": "고옹", "pitch": "그릇은 다 빚어 봤습니다. 이제 제 말을 들으실 차례입니다.", "faction": "오", "role": "예전 수제 도자기·전통 공방 명장", "portrait": true,
    "stats": {"diligence": 70, "skill": 74, "chemistry": 78, "reputation": 86},
    "bio": "흙과 불을 오십 년 다룬 50대 후반 도자기 명장. 오랜 경험으로 판을 읽지만, 말이 길어 회의를 늘어지게 하는 게 유일한 흠이다."},
  {"name": "정봉", "pitch": "이 배관은 제가 다 외우고 있습니다. 오십 년 넘게 지켜봤으니까요.", "faction": "오", "role": "예전 빈티지 오토바이 커스텀 정비 장인", "portrait": true,
    "stats": {"diligence": 76, "skill": 82, "chemistry": 70, "reputation": 74},
    "bio": "폐차 직전의 오토바이도 되살리는 50대 중반 정비 장인. 늙은 몸도 잊고 현장을 뛰지만, 고집이 세서 새 장비 앞에서는 두 배로 꼼꼼하다."},
  // 군웅
  {"name": "여포", "rarity": "SSR", "pitch": "실적은 자신 있습니다. 전 직장에 전화는 몇 군데나 하실 겁니까?", "faction": "군웅", "role": "설향그룹 사장 · 예전 종합격투기 선수", "portrait": true,
    "stats": {"diligence": 94, "skill": 100, "chemistry": 72, "reputation": 100},
    "bio": "체급을 뛰어넘는 괴물 파이터. 실력은 최강이지만 소속을 세 번 바꾼 이력이 늘 따라다닌다."},
  {"name": "원술", "pitch": "관리비 고지서는 많이 받아 봤습니다. 이번엔 보내는 쪽이 좋겠습니다.", "faction": "군웅", "role": "예전 건물주 집안의 아들", "portrait": true,
    "stats": {"diligence": 36, "skill": 49, "chemistry": 43, "reputation": 32},
    "bio": "집안 덕에 건물을 물려받은 사내. 스스로 해 본 일이 없어 늘 사람을 얕본다."},
  {"name": "초선", "pitch": "굽은 등도 펴 봤습니다. 내려앉은 매출도 맡겨 주세요.", "faction": "군웅", "role": "예전 필라테스 사장", "portrait": true,
    "stats": {"diligence": 73, "skill": 83, "chemistry": 88, "reputation": 80},
    "bio": "스튜디오를 열자마자 회원이 찬 필라테스 사장. 유연함과 친화력으로 남녀 모두의 인기를 한 몸에 받는다."},
  {"name": "동탁", "pitch": "회식 장소는 제가 잡겠습니다. 예산 얘기는 식사 후에 하시죠.", "faction": "군웅", "role": "설향그룹 이사 · 예전 유흥업 사장", "portrait": true,
    "stats": {"diligence": 76, "skill": 86, "chemistry": 73, "reputation": 49},
    "bio": "돈줄을 쥐고 판을 흔드는 유흥업 사장. 화려하지만 신용은 거의 없다."},
  {"name": "노식", "pitch": "이력서보다 첫 근무를 보십시오. 사람은 일하는 모습에서 드러납니다.", "faction": "군웅", "role": "전직 인사 컨설팅 대표", "portrait": true,
    "stats": {"diligence": 67, "skill": 74, "chemistry": 70, "reputation": 74},
    "bio": "채용과 직원 교육을 맡아 온 인사 전문가. 잘못된 추천에는 윗사람 앞에서도 고개를 젓고, 서툰 신입한테는 시간을 내서 일을 가르친다."},
  {"name": "황보숭", "pitch": "기억이 엇갈리면 기록을 보시죠. 날짜와 도장은 거짓말을 안 하니까요.", "faction": "군웅", "role": "남화 막걸리 인사과장", "portrait": true, "company": "남화 막걸리",
    "stats": {"diligence": 77, "skill": 81, "chemistry": 60, "reputation": 65},
    "bio": "예전에 주인공 아버지 밑에서 일했고, 지금은 남화 막걸리에서 인사와 인사 기록을 맡는다. 오래된 계약서를 맞춰 보며 누가 무엇을 숨겼는지 찾아낸다."},
  {"name": "원소", "pitch": "이 건물에 간판 하나만 잘 들여도 골목이 달라집니다.", "faction": "군웅", "role": "전직 백화점 입점 총괄", "portrait": true,
    "stats": {"diligence": 76, "skill": 86, "chemistry": 77, "reputation": 89},
    "bio": "4대째 이름을 이어 온 명문가 출신으로, 백화점의 브랜드 입점과 층별 매장 구성을 맡았다. 눈에 띄는 브랜드를 먼저 선점하고, 원하는 조건이 아니면 도장을 찍지 않는다."},
  {"name": "공손찬", "pitch": "지난번에 찾으시던 건 기억합니다. 이번에도 같은 걸로 챙겨 드릴까요?", "faction": "군웅", "role": "전직 동네 약국 약사", "portrait": true,
    "stats": {"diligence": 88, "skill": 83, "chemistry": 75, "reputation": 72},
    "bio": "동네 약국을 운영하며 재고부터 단골 응대까지 도맡았다. 말수는 적지만 손님이 지난번에 뭘 찾았는지 기억하고, 바쁠수록 확인을 빼먹지 않는다."},
  {"name": "장각", "pitch": "술 한 잔에 사람 마음을 다 읽지. 우리 막걸리 따라 줄 테니 앉게.", "faction": "군웅", "role": "남화 막걸리 사장", "portrait": true, "company": "남화 막걸리",
    "stats": {"diligence": 74, "skill": 68, "chemistry": 85, "reputation": 57},
    "bio": "남화 막걸리를 이끄는 사장. 사람 마음을 끌어당기는 수완은 뜨겁지만 세간의 평판은 갈린다."},
  {"name": "유표", "pitch": "장학금 줄 사람은 잘 골랐는데 후임 고르는 건 아직 어렵습니다.", "faction": "군웅", "role": "예전 교육재단 이사장", "portrait": true,
    "stats": {"diligence": 68, "skill": 68, "chemistry": 74, "reputation": 74},
    "bio": "지역 인재를 키우는 데 아낌없이 돈을 쓰는 이사장. 다만 큰 결정 앞에서는 자꾸 미룬다."},
  {"name": "장로", "pitch": "도장 회비를 쌀로도 받아 봤습니다. 월급은 계좌로 부탁드립니다.", "faction": "군웅", "role": "예전 무술 도장 관장", "portrait": true,
    "stats": {"diligence": 41, "skill": 56, "chemistry": 34, "reputation": 29},
    "bio": "의술과 무술을 함께 내세우는 도장 관장. 제자들에게는 다정하지만 잔꾀가 많다."},
  {"name": "마등", "pitch": "납품 시간은 꼭 지킵니다. 아들 녀석이 운전대만 안 잡으면 됩니다.", "faction": "군웅", "role": "예전 화물운송 회사 사장", "portrait": true,
    "stats": {"diligence": 62, "skill": 61, "chemistry": 56, "reputation": 57},
    "bio": "서북 지방 물류를 책임지는 운송 사장. 의협심이 강해 어려운 회사를 자주 돕는다."},
  {"name": "화웅", "pitch": "폐차할 차에서도 팔 물건을 찾아냅니다. 창고부터 보여 주시죠.", "faction": "군웅", "role": "예전 폐차장 사장", "portrait": true,
    "stats": {"diligence": 66, "skill": 81, "chemistry": 44, "reputation": 45},
    "bio": "폐차장을 지배하는 괴력의 사장. 힘 하나는 최강이지만 말이 없어 부하들이 겁을 낸다."},
  {"name": "진궁", "pitch": "장부에서 빠진 돈은 찾았습니다. 제 말을 들을 사장님을 찾습니다.", "faction": "군웅", "role": "예전 회계사", "portrait": true,
    "stats": {"diligence": 78, "skill": 86, "chemistry": 54, "reputation": 66},
    "bio": "한눈에 숫자의 함정을 찾아내는 회계사. 다만 자기 판단이 틀렸다는 사실은 받아들이기 어려워한다."},
  {"name": "맹획", "pitch": "일곱 번 떨어져도 여덟 번째 이력서는 직접 들고 오겠습니다.", "faction": "군웅", "role": "예전 중장비 임대업 사장", "portrait": true,
    "stats": {"diligence": 68, "skill": 73, "chemistry": 78, "reputation": 65},
    "bio": "남방 중장비 시장을 장악한 사장. 여러 번 지고도 다시 일어서는 근성이 있다."},
  {"name": "축융부인", "pitch": "리조트 성수기에도 방 하나는 비워 뒀습니다. 남편 사고 칠 때 씁니다.", "faction": "군웅", "role": "예전 리조트 사장", "portrait": true,
    "stats": {"diligence": 56, "skill": 61, "chemistry": 64, "reputation": 56},
    "bio": "남방 리조트를 혼자 꾸려 온 여성 사장. 거친 현장에서도 웃음을 잃지 않는다."},
  {"name": "한복", "pitch": "좋은 자리가 나왔다기에 왔습니다. 이번엔 제가 들어가려고요.", "faction": "군웅", "role": "예전 부동산 중개소 사장", "portrait": true,
    "stats": {"diligence": 40, "skill": 46, "chemistry": 45, "reputation": 29},
    "bio": "누구에게나 손님처럼 굽히는 부동산 중개소 사장. 유연하지만 자기 편을 갈아타는 속도도 빠르다."},
  {"name": "공융", "pitch": "어릴 때부터 큰 건 양보했습니다. 이번 인센티브는 제가 받겠습니다.", "faction": "군웅", "role": "예전 출판사 대표", "portrait": true,
    "stats": {"diligence": 48, "skill": 62, "chemistry": 62, "reputation": 64},
    "bio": "명문가 출신이라 인맥만 화려한 출판사 대표. 입담은 좋지만 장부는 늘 남에게 맡긴다."},
  {"name": "유장", "pitch": "동네 소식은 제가 제일 빠릅니다. 저희 가게 인수 소식만 빼고요.", "faction": "군웅", "role": "예전 지역 신문사 사장", "portrait": true,
    "stats": {"diligence": 34, "skill": 37, "chemistry": 51, "reputation": 39},
    "bio": "대대로 물려받은 지역 신문사를 지키는 온화한 사장. 결정을 미루다 판을 잃은 적이 여러 번이다."},
  {"name": "왕윤", "pitch": "광고 한 줄로 두 회사가 서로 저희 모델을 쓰겠다고 찾아왔습니다.", "faction": "군웅", "role": "예전 광고대행사 고문", "portrait": true,
    "stats": {"diligence": 61, "skill": 70, "chemistry": 51, "reputation": 54},
    "bio": "판을 짜는 데는 원로 중 제일인 광고대행사 고문. 다만 자기 계획에 사람을 끌어들이는 데 거리낌이 없다."},
  {"name": "이각", "pitch": "급히 사람을 구하신다기에 왔습니다. 급행 수당은 따로죠?", "faction": "군웅", "role": "예전 경호용역 업체 사장", "portrait": true,
    "stats": {"diligence": 48, "skill": 65, "chemistry": 28, "reputation": 19},
    "bio": "난세에 몸값을 올린 경호용역 사장. 힘으로 밀어붙이는 일에는 둘째가 없다."},
  {"name": "곽사", "pitch": "마감 뒤에 남는 건 제가 치웁니다. 이각이 남긴 일도 익숙합니다.", "faction": "군웅", "role": "예전 폐기물 처리업 사장", "portrait": true,
    "stats": {"diligence": 46, "skill": 61, "chemistry": 31, "reputation": 22},
    "bio": "밤에만 움직이는 폐기물 처리업 사장. 이각과 손잡았다가 이익이 갈리면 곧바로 등을 친다."},
  {"name": "채모", "pitch": "바람 바뀌는 건 금방 알아챕니다. 회의실에서도 그렇습니다.", "faction": "군웅", "role": "예전 마리나 사장", "portrait": true,
    "stats": {"diligence": 46, "skill": 55, "chemistry": 33, "reputation": 26},
    "bio": "큰 호숫가 마리나를 운영하는 사장. 배 다루는 솜씨는 확실하지만 편이 바뀌는 속도도 빠르다."},
  {"name": "안량", "pitch": "첫 주문은 제가 나갑니다. 패티는 두 장 챙겨 주십시오.", "faction": "군웅", "role": "예전 수제버거 푸드트럭 대표 셰프", "portrait": true,
    "stats": {"diligence": 80, "skill": 90, "chemistry": 62, "reputation": 56},
    "bio": "수제버거 푸드트럭을 끌고 다니는 20대 후반 대표 셰프. 손보다 불꽃이 먼저 튀지만, 뒷정리를 자주 놓친다."},
  {"name": "문추", "pitch": "이번 라운드요? 제가 코치인데 그 정도는 식은 죽이죠.", "faction": "군웅", "role": "예전 복싱·격투기 클럽 헤드코치", "portrait": true,
    "stats": {"diligence": 74, "skill": 88, "chemistry": 50, "reputation": 48},
    "bio": "주먹 한 방으로 회원을 사로잡는 20대 후반 헤드코치. 힘으로 밀어붙이다가 먼저 달려들어 호구를 잃는 게 흠이다."},
  {"name": "고순", "pitch": "명령은 한 번만 하십시오. 그다음부터는 드론이 알아서 합니다.", "faction": "군웅", "role": "예전 드론 라이트쇼·특수효과 감독", "portrait": true,
    "stats": {"diligence": 95, "skill": 88, "chemistry": 62, "reputation": 76},
    "bio": "밤하늘에 드론 수백 대를 한 몸처럼 움직이는 20대 후반 감독. 명령 한 번에 칼같이 움직이지만, 충성하는 상대가 바뀌면 조용히 자리도 바꾼다."},
  {"name": "장수", "pitch": "가게는 많을수록 좋습니다. 책임질 손님만 골라서요.", "faction": "군웅", "role": "예전 심야 칵테일 바 오너 바텐더", "portrait": true,
    "stats": {"diligence": 78, "skill": 82, "chemistry": 64, "reputation": 68},
    "bio": "새벽까지 문을 여는 칵테일 바를 혼자 꾸리는 20대 후반 바텐더. 기회가 보이면 남의 편에도 곧바로 잔을 올린다."},
  {"name": "한수", "pitch": "이 동네 어느 점포에서도 제 맥주를 안 따르는 곳은 없습니다.", "faction": "군웅", "role": "예전 수제맥주 브루어리 마스터", "portrait": true,
    "stats": {"diligence": 76, "skill": 78, "chemistry": 70, "reputation": 82},
    "bio": "서북 지역에서 이름난 수제맥주 브루어. 오래 쌓은 인맥으로 동네를 쥐고 있지만, 새로운 맛 앞에서는 유난히 느리다."},
  {"name": "기령", "pitch": "페스티벌 부스가 몇 개든 제가 다 돌겠습니다. 사장님은 지켜보시면 됩니다.", "faction": "군웅", "role": "예전 바비큐·화덕 피자 페스티벌 총괄", "portrait": true,
    "stats": {"diligence": 82, "skill": 86, "chemistry": 66, "reputation": 72},
    "bio": "페스티벌의 화덕과 바비큐를 총괄하는 30대 초반 진행자. 자신감이 넘쳐 윗사람이 하찮아 보이는 말을 서슴지 않는다."},
  {name:"남화노선", faction:"군웅", role:"남화 막걸리 회장", rarity:"S",
    portraitImage:"assets/guide/남화노선.webp", sdImage:"assets/sd/남화노선.webp",
    pitch:"이제는 내가 자네 가게의 문을 열어 볼 차례로군.",
    stats:{diligence:94,skill:90,chemistry:97,reputation:99},
    bio:"아버지의 오랜 벗이자 경영 수업을 맡은 멘토. 열 번의 수업을 마친 제자에게 점장으로 함께 일하겠다는 약속을 지켰다네."},

  /* ── 남화 그룹 스토리 캐릭터 (2026-12-16) ────────────────────────────────
     현민 님: "다 같이 한 번에 만들어줄래, 나중에 또." · "기업 캐릭터라.
     아마 기업 캐릭터라 메인 퀘스트 깨고서만." · "채용을 할 수 있게 만들었죠."
     ------------------------------------------------------------------
     · 남화 막걸리(남화노선 회장의 회사) 소속 직원들이다. 노션 시나리오의
       조직도(회장 남화노선 → 사장 장각 → 장보·장량)에 맞춰 현대 기업
       직원으로 옮겼다 — 장보는 영업·현장, 장량은 자금·회계.
     · 세력(faction)은 남화노선·장각과 같이 "군웅"으로 둔다. 화면 곳곳
       (도감 표시·세력 배지·세력 마크)이 위·촉·오·군웅 네 글자만 안다.
       소속은 story/company 값으로 따로 들고 있어, 나중에 '남화 막걸리'
       건물이 생기면 그 값으로 남화 그룹 직원을 한 번에 묶을 수 있다.
     · 이름·직책·능력치·대사는 스토리 확정 전의 임시값이다(나중에 고칠 것).
     · 화면 노출은 아래 STORY_* 목록이 정한다 — 지금은 모두 잠김. */
  {name:"장보", faction:"군웅", role:"남화 막걸리 영업·현장 관리 이사", rarity:"SR", portrait:true,
    story:"namhwa", company:"남화 막걸리",
    pitch:"현장은 제가 압니다. 회장님 물량이 어디서 도는지도, 어디서 새는지도요.",
    stats:{diligence:88,skill:79,chemistry:62,reputation:55},
    bio:"남화 막걸리의 영업과 현장을 도맡는 이사. 장각의 지시 한마디면 창고 문부터 닫는다."},
  {name:"장량", faction:"군웅", role:"남화 막걸리 자금·회계 이사", rarity:"SR", portrait:true,
    story:"namhwa", company:"남화 막걸리",
    pitch:"장부는 제가 제일 잘 압니다. 회장님 회사 장부까지도요.",
    stats:{diligence:91,skill:86,chemistry:58,reputation:61},
    bio:"남화 그룹의 돈줄을 쥔 자금·회계 이사. 숫자가 한 줄이라도 어긋나면 밤새 장부를 뒤진다."},

  /* 서하 — 장각의 딸, 주인공의 어릴 적 동창 (2026-12-17 확정 · 2026-12-18 추가)
     · 노션 시나리오에만 있던 인물을 스토리 연출용으로 characters.js 에 처음 넣었다.
       "이름은 서하, 장각의 딸. 어머니 성을 따라 '서하'가 되었고, 주인공은 그 동창인 줄 모른다."
     · 아직 그림이 없다 — 새로 그리지 않고 기본 실루엣·이니셜로 보여 준다(placeholder).
       portraitImage 는 이니셜 실루엣 SVG 한 장뿐이고, guide.js 대사창은 .is-fallback 실루엣으로 세운다.
       남화노선 그림을 대신 쓰지 않는다(2026-12-18 현민 님).
     · 잠금 없음(STORY_RECRUIT_ONLY_CHARACTERS) — 처음부터 채용 목록·도감에 서고,
       뽑기·스카우트·라이벌 자리에는 서지 않는다. */
  {name:"서하", faction:"군웅", role:"학생", rarity:"SR",
    portrait:true,
    story:"namhwa", company:"남화 막걸리",
    pitch:"가게 일이라면 자신 있어요. 첫 알바로 들여 주세요.",
    stats:{diligence:61,skill:58,chemistry:76,reputation:54},
    bio:"첫 매장에 들어온 알바. 아버지 쪽 이야기가 나오면 말을 아끼고, 가게 일을 꼼꼼히 챙긴다."},

  /* 흑화 남화노선 — 같은 인물의 두 번째 모습(반전 뒤). 이름 키가 겹치지 않게
     "남화노선(흑화)"로 두고, 기존 "남화노선" 항목·세이브는 그대로 둔다.
     이 항목은 채용·뽑기·도감 어디에도 서지 않는 연출 전용이다 — guide.js 의
     전신 그림 교체와 story.js 의 setNamhwaDark 가 이름 대신 이 그림을 쓴다. */
  {name:"남화노선(흑화)", faction:"군웅", role:"남화 막걸리 회장", rarity:"특별",
    story:"namhwa-dark", company:"남화 막걸리",
    portraitImage:"assets/guide/남화노선_흑화.webp", sdImage:"assets/sd/남화노선_흑화.webp",
    pitch:"결국 알게 되었군.",
    stats:{diligence:94,skill:90,chemistry:97,reputation:99},
    bio:"반전 뒤에 드러난 남화노선. 아버지를 배신하고 회사를 가져간 냉혹하고 위압적인 회장의 얼굴이다. 같은 사람이지만 웃지 않는다."},
];

/* 2026-12-19 — 조조는 6장 조력자 퀘스트('혹시 일할 생각 없냐' — 고등학교 동창)로 합류한다.
   뽑기·스카우트·채용 목록·경쟁 건물 어디에도 서지 않는다(STORY_HELPER_ONLY_CHARACTERS).
   그래서 뽑기 전용(유료 상점 대상)은 SSR 3인 — 제갈량·주유·여포 — 만 남긴다. */
const STORY_HELPER_ONLY_CHARACTERS = new Set(["조조"]);
const DRAW_ONLY_MANAGERS = new Set(CHARACTERS.filter(p => p.rarity === "SSR" && !STORY_HELPER_ONLY_CHARACTERS.has(p.name)).map(p => p.name));
/* 2026-12-20 — SSR 뽑기 화면(SSR 캐릭터 목록)에 세우는 SSR 전원. 조조는 SSR이 맞아 목록·미리보기
   카드에는 함께 보여 주지만, 뽑기 추첨 풀(DRAW_ONLY_MANAGERS)에는 넣지 않는다 — 6장 퀘스트로만 합류.
   (현민 님: "지금 뽑기에 ssr 조조가 빠져있는데 ssr 화면에만 남겨줘 퀘스트로 뽑기는 하는데 ssr인건 맞으니까") */
const SSR_SHOWCASE_MANAGERS = new Set([
  ...DRAW_ONLY_MANAGERS,
  ...[...STORY_HELPER_ONLY_CHARACTERS].filter(name => CHARACTERS.some(p => p.name === name && p.rarity === "SSR")),
]);
function isStoryHelperOnlyCharacter(name) {
  return STORY_HELPER_ONLY_CHARACTERS.has(name);
}

/* 남화노선은 메인 퀘스트 보상으로만 영입한다. 일반 채용·뽑기·스카우트에서는 제외. */
const GUIDE_ONLY_CHARACTERS = new Set(["남화노선"]);
function isGuideOnlyCharacter(name) {
  return GUIDE_ONLY_CHARACTERS.has(name);
}

/* ── 스토리 캐릭터 잠금 (2026-12-16) ──────────────────────────────────────
   · STORY_HIRE_ONLY_CHARACTERS — 메인 퀘스트로 해금되면 '채용'으로만 합류한다.
     해금 전: 채용 목록·뽑기·스카우트·도감·라이벌 건물 어디에도 없다.
     해금 뒤: 채용 목록과 도감에 서고, 뽑기·스카우트·라이벌 자리에는 영원히 없다.
   · STORY_FIGURE_ONLY_CHARACTERS — 연출 전용(흑화 남화노선). 해금해도
     채용·뽑기·도감에 넣지 않는다.
   · 잠금은 characters.js 이 목록 하나로 관리한다 — guide.js 의 GUIDE_ONLY_CHARACTERS
     와 같은 방식이고, management.js 는 아래 세 함수만 본다. */
const STORY_HIRE_ONLY_CHARACTERS = new Set([]);

/* 남화 막걸리 회장·사장·임원·황보숭은 스카우트 목록에서 미리 볼 수 있지만 지금은 영입 불가.
   2026-12-26 현민 님 "여기는 황보숭까지 잠가주고 스토리 퀘스트 잠김 이렇게 표시해줘" — 다섯 사람 모두 스토리 퀘스트 잠김. */
const NAMHWA_SCOUT_ROLES = Object.freeze({"남화노선":"회장", "장각":"사장", "장보":"영업·현장 관리 이사", "장량":"자금·회계 이사", "황보숭":"인사과장"});
function isNamhwaScoutLocked(name) {
  return Object.prototype.hasOwnProperty.call(NAMHWA_SCOUT_ROLES, name);
}
/* 장보·장량 — 2026-12-18 현민 님 "장보 장량은 장각 사람이라. 나랑 적대 관계야".
   장각 휘하의 남화 막걸리 인물이라 우리 편으로 영입되지 않는다. 연출 전용으로 두어
   해금해도 채용·뽑기·도감에 서지 않는다. */
const STORY_FIGURE_ONLY_CHARACTERS = new Set(["남화노선(흑화)", "장보", "장량"]);
/* 서하(2026-12-18) — 잠금 없는 연출 인물. 처음부터 채용 목록·도감에 서고 뽑기·스카우트에는 없다.
   2026-12-21 (story-1221c) — 1장 직원 뽑기 첫 1회 확정(storySeoha · management.js)에서는
   characters.js 의 이 목록을 거치지 않고 storyPartCandidate("서하")로만 나온다.
   일반 직원 뽑기 랜덤 풀·스카우트·점장 뽑기에서는 계속 빠진다. */
const STORY_RECRUIT_ONLY_CHARACTERS = new Set(["서하"]);
const STORY_LOCKED_CHARACTERS = new Set([...STORY_HIRE_ONLY_CHARACTERS, ...STORY_FIGURE_ONLY_CHARACTERS]);

function isStoryHireOnlyCharacter(name) {
  return STORY_HIRE_ONLY_CHARACTERS.has(name);
}
function isStoryFigureOnlyCharacter(name) {
  return STORY_FIGURE_ONLY_CHARACTERS.has(name);
}
function isStoryRecruitOnlyCharacter(name) {
  return STORY_RECRUIT_ONLY_CHARACTERS.has(name);
}
/* 스토리 캐릭터인가(해금 여부와 무관) — 뽑기·스카우트·라이벌 자리에서 빼는 기준. */
function isStoryCharacter(name) {
  return isStoryHireOnlyCharacter(name) || isStoryFigureOnlyCharacter(name) || isStoryRecruitOnlyCharacter(name) || isStoryHelperOnlyCharacter(name);
}
/* 아직 잠겨 있는가 — 채용 목록·도감에서 빼는 기준. */
function isStoryLockedCharacter(name) {
  return STORY_LOCKED_CHARACTERS.has(name);
}
/* 채용 목록·도감에서 지금 빼야 하는 인물 — 가이드 전용 + 아직 잠긴 스토리 캐릭터. */
function isRecruitBlocked(name) {
  return isNamhwaScoutLocked(name) || isGuideOnlyCharacter(name) || isStoryLockedCharacter(name) || isStoryHelperOnlyCharacter(name);
}
/* 뽑기·스카우트·라이벌 건물에서 영원히 빼야 하는 인물 — 가이드 전용 + 모든 스토리 캐릭터. */
function isStoryPoolBlocked(name) {
  return isNamhwaScoutLocked(name) || isGuideOnlyCharacter(name) || isStoryCharacter(name);
}

/* 해금 — 메인 퀘스트가 열리면 이 함수 하나만 부른다.
   STORY_LOCKED_CHARACTERS 에서 이름을 빼면 기존 채용 화면(management.js renderHiring)
   에 곧바로 서고, 그 자리에서 채용비를 내고 데려올 수 있다(새 UI 없음).
   저장은 story.js 의 SGBStory.unlock 이 business.story.unlocked 에 남긴다. */
function unlockStoryCharacter(name) {
  return STORY_HIRE_ONLY_CHARACTERS.has(name) ? STORY_LOCKED_CHARACTERS.delete(name) : false;
}
/* 되돌리기 — 새 게임이나 테스트에서 처음 잠금 상태로 돌린다(story.js 만 부른다). */
function lockAllStoryCharacters() {
  for (const name of STORY_HIRE_ONLY_CHARACTERS) STORY_LOCKED_CHARACTERS.add(name);
}
