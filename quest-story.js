/* =========================================================================
   메인 스토리 퀘스트 — 9장 · 27개 서브 미션 · 조력자 3인 (2026-12-18)
   -------------------------------------------------------------------------
   기준 문서: 노션 「삼국지 건물주 — 메인 게임 시나리오」
     (`437d9336-03d5-810f-b84a-f81b2bc01702`, 2026-12-18 09:29Z 판)
   · 9장: 1 아버지의 유산 · 2 첫 개업 · 3 건물의 부활 · 4 낡은 수첩 · 5 아버지의 빚 ·
          6 깊어지는 의심 · 7 배신의 진실 · 8 선전포고 · 9 마지막 이사회
   · 2단계 (2026-12-18):
       (1) 장마다 3개씩 — 27개 서브 미션 [건물 경영 · 직원 육성 · 기록과 자산] 판정·보상
           · 6장(어긋난 숫자 / 아버지가 남긴 것) = 증거 1·2 제작 완료 연동
           · 7장(마지막 녹음기) = 증거 3(녹음기) 수리 완료 연동 · 흑화는 8장으로 이동
           · 9장(최대주주 지분) = 지분 25% 이상 + 이사회 개최 조건
       (2) 지분 25% · 단계(10→15→20→25%) · 8-2부터 투자
       (3) 조력자 3인(원소 1장 · 공손찬 3장 · 조조 6장) — 원소·공손찬은 채용(사서)으로,
           조조는 6장 텃밭에서 만난 고등학교 동창 — 텃밭 2칸 매입 + 대기 점장 2명(자동 농사 ON)으로 합류
       (4) 증거 제작·지분 매입은 메인과 서브에 한 번에 반영(이중 요구 없음)
   저장: business.story 한 칸을 그대로 넓혀 쓴다(story.js 와 같은 객체).
     business.story = {
       namhwaDark, unlocked[],                  ← story.js
       chapter: 1~9, cleared[],                 ← 메인 항목
       debtPaid, moneyReturned,                 ← 5장 상환 · 8장 반환
       evidence: { "1": {done, at}, ... },      ← 증거 제작(management.js)
       checks: { bld, staff, bank, wages, harvest },   ← '확인' 서브 미션
       subs: ["b1-1", ...],                     ← 보상까지 받은 서브 미션
       stakeRecord: { "15": true, "20": true }, ← 9장 15%→20% 단계 기록
       helpers: { wonsu: {joined:true, at}, ... } ← 조력자 합류
     }
   ========================================================================= */
(function () {
  "use strict";

  var NEVER = 9;                       /* 마지막 장 번호 */
  var DEBT = 100000000;                /* 아버지의 빚 1억 · 5장에서 갚는다 */
  var SUPPORT = 200000000;             /* 남화노선의 지원금 2억 · 8장에서 돌려준다 (2026-12-18 현민 님 "나눠 놓아서 2억") */
  var NAMHWA_STAKE = 25;               /* 최종 목표 — 남화 막걸리 지분 25% (2026-12-18) */
  var BOARD_STAKE = 25;                /* 이사회가 열리는 최소 지분 — 20%에서는 열리지 않는다 */

  /* ── 조력자 3인 — 원소·공손찬은 채용(사서)으로, 조조는 6장 텃밭의 동창으로 합류 ──
     원소 1장 · 공손찬 3장 · 조조 6장(고등학교 동창 — 텃밭하러 나간 친구).
     조조는 뽑기·스카우트가 아니라 6장 텃밭에서 '혹시 일할 생각 없냐'고 물어 점장으로 데려온다:
     텃밭 2칸 추가 매입(칸당 3,000만 원, 임대 제외) + 대기 점장 2명 배치로 자동 농사 ON.
     조건을 채우기만 하면 되므로 메인(6→7장) 진행을 막지 않는다. */
  var HELPERS = [
    { id: "wonsu", name: "원소", chapter: 1, role: "인사·운영 조력자",
      title: "오랜 친구, 원소의 합류",
      desc: "첫 매장 개업 뒤 찾아온 오랜 친구. 인사와 운영을 맡아 첫 점장으로 합류한다.",
      exp: 300 },
    { id: "gongsonchan", name: "공손찬", chapter: 3, role: "총무·서류 조력자",
      title: "공손찬의 합류",
      desc: "남화 막걸리 인사과장이자 아버지의 옛 직원. 채용으로 합류해 서류와 과거의 진실을 추적한다.",
      exp: 300 },
    { id: "jojo", name: "조조", chapter: 6, role: "재무·투자 조력자",
      title: "조조의 합류",
      desc: "고등학교 동창. 텃밭에서 농사짓던 친구가 '혹시 일할 생각 없냐'는 말에 점장으로 합류해 남화 막걸리 인수와 투자를 돕는다.",
      cond: {kind: "gardenAuto"},
      exp: 400 },
  ];

  /* ── 9장 × (메인 항목 + 서브 미션 3) ────────────────────────────────────
     quest = {
       id, title, desc,
       cond: {kind, n}      판정 조건(아래 condOk 참고)
       pay:  원            누르면 현금에서 빠지는 돈(상환·반환). 없으면 0
       cash / exp / coin   보상
       yupum                유품 발견 번호(증거 제작이 지급하므로 지금은 쓰지 않는다)
       unlock               해금할 스토리 캐릭터 이름
       dark / say           흑화 전환 · 스토리 대사 키(guide.js)
       go                   '바로가기'가 여는 패널
       memo                 이 항목에 붙는 한 줄(사용자 확인이 필요한 곳에 쓴다)
     }
     sub = 같은 모양 + lane("건물 경영" | "직원 육성" | "기록과 자산")
     ─────────────────────────────────────────────────────────────────────── */
  /* 장면 그림(2026-12-19 현민 님) — CHAPTERS[n].scene.art = "assets/story/story-N-….webp" (1280×720 webp).
     9장 모두 assets/story/ 에 있다 — 스토리 장면 창과 장 완료 모달(SGBShowChapterClear)이 같은 그림을 쓴다.
     파일이 없거나 로드를 못 하면 그림만 숨기고 글은 그대로 나온다(폴백). */
  var CHAPTERS = [
    {
      n: 1, title: "아버지의 유산", guide: "남화노선",
      from: "프롤로그", line: "빚 3억, 가게를 연다.",
      scene: { title: "아버지의 유산", art: "assets/story/story-1-fathers-legacy.webp?v=fix-1220", lines: [
        { who: "남화노선", text: "2억, 이 건물에 두었네." },
        { who: "주인공", text: "은행 1억도 빌렸습니다." },
        { who: "남화노선", text: "빚 3억… 버틸 수 있나?" },
        { who: "원소", text: "사람은 제가 모아 드리죠." },
      ] },
      quests: [
        { id: "s1-1", title: "1호점의 불", go: "bld",
          desc: "건물 관리에서 1층 미분양 자리를 골라 업종을 정하고 개업한다.",
          cond: {kind: "stores", n: 1}, cash: 300000, exp: 200 },
      ],
      subs: [
        { id: "b1-1", lane: "건물 경영", title: "공실 확인", go: "bld",
          desc: "건물 관리에서 비어 있는 공실(미분양)을 확인한다.",
          cond: {kind: "check", key: "bld"}, cash: 100000, exp: 80 },
        { id: "b1-2", lane: "직원 육성", title: "배치 현황 확인", go: "staff",
          desc: "직원 관리에서 누가 어느 매장에 배치됐는지 확인한다.",
          cond: {kind: "check", key: "staff"}, cash: 100000, exp: 80 },
        { id: "b1-3", lane: "기록과 자산", title: "보유 현금 확인", go: "bank",
          desc: "은행에서 지금 보유한 현금과 대출 한도를 확인한다.",
          cond: {kind: "check", key: "bank"}, cash: 100000, exp: 80 },
      ],
    },
    {
      n: 2, title: "첫 개업", guide: "원소",
      from: "초반 ①", line: "첫 매장, 장각이 찾아온다.",
      scene: { title: "첫 개업", art: "assets/story/story-2-first-opening.webp?v=fix-1220", lines: [
        { who: "장각", text: "회장님이 아끼시던 자리였죠. 아버지 빚은 아들이 갚는 겁니다." },
        { who: "주인공", text: "그래서, 무슨 일이십니까?" },
        { who: "장각", text: "새 간판이 오래 걸려 있으면 좋겠군요. 그럴 리가 없겠지만." },
        { who: "원소", text: "서류 가방이 꽤 무거워 보이네요." },
      ] },
      quests: [
        { id: "s2-1", title: "점장 한 사람", go: "hire",
          desc: "점장 채용에서 장수 한 명을 모신다.",
          cond: {kind: "managers", n: 1}, cash: 300000, exp: 200 },
        { id: "s2-2", title: "가게를 맡기다", go: "staff",
          desc: "직원 관리에서 영업 중인 층의 점장 자리에 그를 앉힌다.",
          cond: {kind: "assigned"}, coin: {kind: "manager", n: 1}, exp: 250 },
      ],
      subs: [
        { id: "b2-1", lane: "건물 경영", title: "첫 매출 장부 확인", go: "revenue",
          desc: "매출 관리에서 오늘의 매출 장부를 확인한다.",
          cond: {kind: "check", key: "revenue"}, cash: 150000, exp: 100 },
        { id: "b2-2", lane: "직원 육성", title: "점장 채용 화면 확인", go: "hire",
          desc: "점장 채용 화면에서 후보를 확인한다.",
          cond: {kind: "check", key: "hire"}, cash: 150000, exp: 100 },
        { id: "b2-3", lane: "기록과 자산", title: "급여 내역 확인", go: "owner-profile",
          desc: "내 프로필(비서 정산)에서 이번 달 급여 내역을 확인한다.",
          cond: {kind: "check", key: "wages"}, cash: 150000, exp: 100 },
      ],
    },
    {
      n: 3, title: "건물의 부활", guide: "서하",
      from: "초반 ②", line: "첫 매출, 불이 켜진다.",
      scene: { title: "건물의 부활", art: "assets/story/story-3-revival.webp?v=fix-1220", lines: [
        { who: "서하", text: "사장님, 첫 매출 찍혔어요!" },
        { who: "주인공", text: "겨우 문을 연 건데요." },
        { who: "공손찬", text: "사장님 아드님… 맞으시죠?" },
        { who: "서하", text: "저, 주문 받으러 가 볼게요." },
      ] },
      quests: [
        { id: "s3-1", title: "함께 일할 사람", go: "staffHire",
          desc: "직원 채용에서 직원이나 알바 한 명을 데려온다.",
          cond: {kind: "staff", n: 1}, cash: 300000, exp: 250 },
        { id: "s3-2", title: "첫 매출", go: "revenue",
          desc: "점장을 앉힌 매장에 매출이 들어오게 한다.",
          cond: {kind: "revenue", n: 1}, cash: 500000, exp: 250 },
      ],
      subs: [
        { id: "b3-1", lane: "건물 경영", title: "인테리어 2단계 달성", go: "bld",
          desc: "건물 관리에서 매장 한 곳을 인테리어 2단계로 올린다.",
          cond: {kind: "interior", n: 2}, cash: 200000, exp: 150 },
        { id: "b3-2", lane: "직원 육성", title: "첫 직원 매장 배치", go: "staffHire",
          desc: "직원 채용에서 직원이나 알바 한 명을 데려와 매장에 배치되게 한다.",
          cond: {kind: "staffPlaced"}, cash: 200000, exp: 150 },
        { id: "b3-3", lane: "기록과 자산", title: "텃밭 첫 수확", go: "garden",
          desc: "텃밭에서 자란 작물을 한 번 수확한다.",
          cond: {kind: "harvest"}, cash: 200000, exp: 150 },
      ],
    },
    {
      n: 4, title: "낡은 수첩", guide: "원소",
      from: "성장 ①", line: "낡은 수첩을 찾는다.",
      scene: { title: "낡은 수첩", art: "assets/story/story-4-old-notebook.webp?v=fix-1220", lines: [
        { who: "장보", text: "사장님이 끝까지 보던 자리입니다." },
        { who: "원소", text: "서랍 안쪽에서 수첩 조각이요?" },
        { who: "장보", text: "다 맞춰 보시겠습니까?" },
        { who: "주인공", text: "숫자가… 서로 안 맞네요." },
      ] },
      quests: [
        { id: "s4-1", title: "옆 부지 매입", go: "estate",
          desc: "부동산에서 건물 옆 부지를 한 칸 산다.",
          cond: {kind: "lots", n: 1}, cash: 500000, exp: 300 },
        { id: "s4-2", title: "두 번째 매장", go: "bld",
          desc: "영업 중인 매장을 두 곳으로 늘린다.",
          cond: {kind: "stores", n: 2}, cash: 500000, exp: 300 },
      ],
      subs: [
        { id: "b4-1", lane: "건물 경영", title: "매장 2곳 동시 영업", go: "bld",
          desc: "영업 중인 매장을 두 곳으로 운영한다.",
          cond: {kind: "stores", n: 2}, cash: 250000, exp: 200 },
        { id: "b4-2", lane: "직원 육성", title: "첫 명물 제작", go: "myeongmul",
          desc: "명물 관리에서 작물과 제작비를 내고 명물 하나를 만든다.",
          cond: {kind: "crafted", n: 1}, cash: 250000, exp: 200 },
        { id: "b4-3", lane: "기록과 자산", title: "증거 제작 화면 확인", go: "myeongmul",
          desc: "명물 관리의 증거 제작 화면에서 흩어진 낡은 수첩 조각을 확인한다.",
          cond: {kind: "check", key: "myeongmul"}, cash: 200000, exp: 250 },
      ],
    },
    {
      n: 5, title: "아버지의 빚", guide: "공손찬",
      from: "성장 ②", line: "빚 1억을 갚는다.",
      /* 2026-12-20 — 남화노선 중반 1회 등장(현민 님 "중반에 한번"). 빚 1억의 단서 앞에서
         한 마디 얹는다: "갚지 않아도 된다고 했을 텐데"(8장 흑화 대사)의 복선. */
      scene: { title: "아버지의 빚", art: "assets/story/story-5-fathers-debt.webp?v=fix-1220", lines: [
        { who: "공손찬", text: "찢어진 계약서부터 대조해 보시죠." },
        { who: "원소", text: "빚 1억, 기록이 두 군데입니다." },
        { who: "남화노선", text: "그 빚, 굳이 갚을 필요는 없었네." },
        { who: "주인공", text: "무슨 말씀이십니까?" },
        { who: "남화노선", text: "…아니, 자네가 갚을 빚이지. 해 보게." },
      ] },
      quests: [
        { id: "s5-1", title: "1억 상환", go: "bank", pay: DEBT,
          desc: "아버지가 남긴 빚 1억을 갚는다. 현금 1억이 있어야 한다.",
          cond: {kind: "debt"}, exp: 400 },
        /* 2026-12-19 — 5장은 1억 상환과 공손찬 영입으로 바로 닫히고 6장이 열린다.
           조조는 6장 조력자 퀘스트로 옮겼다.
           (원문 2026-12-18 현민 님 — "공손찬 조조를 스토리 퀘스트 중간 전에 넣어서 둘이 구입을 해야 스토리 진행되게") */
        { id: "s5-2", title: "공손찬 영입", go: "hire",
          desc: "점장 채용에서 공손찬을 영입한다. 다음 장이 열린다.",
          cond: {kind: "hired", names: ["공손찬"]}, cash: 500000, exp: 400 },
      ],
      subs: [
        { id: "b5-1", lane: "건물 경영", title: "누적 매출 5만 원 달성", go: "revenue",
          desc: "누적 매출 5만 원을 달성한다.",
          cond: {kind: "revenue", n: 50000}, cash: 500000, exp: 300 },
        { id: "b5-2", lane: "직원 육성", title: "장수에게 명물 장착", go: "myeongmul",
          desc: "만든 명물을 장수 한 명에게 장착한다.",
          cond: {kind: "equipped", n: 1}, cash: 300000, exp: 300 },
        { id: "b5-3", lane: "기록과 자산", title: "아버지의 유품 장착", go: "owner-profile",
          desc: "내 프로필의 유품 보관함에서 아버지의 유품(낡은 수첩)을 장착한다.",
          cond: {kind: "equip", n: 1}, cash: 300000, exp: 300 },
      ],
    },
    {
      /* 2026-12-19 — 6장은 텃밭에서 동창 조조를 만나는 장이다. 장 안내자·제안·퀘스트 제공 표기를
         장면 주역과 같은 조조로 통일한다(공손찬은 5장·7장 안내자). */
      n: 6, title: "깊어지는 의심", guide: "조조",
      from: "중반", line: "어긋난 숫자, 동창 조조.",
      scene: { title: "깊어지는 의심", art: "assets/story/story-6-jojo-garden.webp?v=fix-1220", lines: [
        { who: "조조", text: "……어, 너 여기서 뭐 해?" },
        { who: "주인공", text: "아버지 수첩, 숫자가 안 맞아서." },
        { who: "조조", text: "그 얼굴… 크게 벌일 얼굴인데?" },
        { who: "주인공", text: "혹시, 일할 생각 없냐?" },
      ] },
      quests: [
        { id: "s6-1", title: "어긋난 숫자", go: "myeongmul",
          desc: "증거 제작으로 복원한 낡은 수첩과 회사 문서의 숫자를 맞춰 본다.",
          cond: {kind: "evidence", id: 1}, exp: 500 },
        { id: "s6-2", title: "아버지가 남긴 것", go: "myeongmul",
          desc: "증거 제작으로 창업 계약서를 복원한다.",
          cond: {kind: "evidence", id: 2}, exp: 500 },
      ],
      subs: [
        { id: "b6-1", lane: "건물 경영", title: "광고 모델 첫 계약", go: "influencer",
          desc: "인플루언서·광고 모델과 첫 계약을 맺는다.",
          cond: {kind: "model"}, cash: 300000, exp: 300 },
        { id: "b6-2", lane: "직원 육성", title: "직원 5명 확보", go: "staffHire",
          desc: "직원·알바를 모두 합쳐 5명을 확보한다.",
          cond: {kind: "staffCount", n: 5}, cash: 300000, exp: 300 },
        { id: "b6-3", lane: "기록과 자산", title: "은행 예금 1,000만 원 달성", go: "bank",
          desc: "은행 예금 잔액이 1,000만 원 이상이 되게 한다.",
          cond: {kind: "savings", n: 10000000}, cash: 300000, exp: 300 },
      ],
    },
    {
      n: 7, title: "배신의 진실", guide: "공손찬",
      from: "반전", line: "금고 속 녹음기, 봉인한다.",
      scene: { title: "배신의 진실", art: "assets/story/story-7-betrayal-truth.webp?v=fix-1220", lines: [
        { who: "공손찬", text: "금고 맨 안쪽에서 나왔습니다." },
        { who: "주인공", text: "아버지 이름이 붙어 있군요." },
        { who: "공손찬", text: "부품을 넣어야 소리가 나옵니다." },
        { who: "주인공", text: "SD 카드는 봉인해 둡시다." },
      ] },
      quests: [
        { id: "s7-1", title: "마지막 녹음기", go: "myeongmul",
          desc: "증거 제작에서 고장 난 녹음기를 수리한다.",
          cond: {kind: "evidence", id: 3}, exp: 700,
          memo: "수리 직후 봉인 상태 — 9장 이사회 장면에서 처음 재생된다. 흑화는 8장으로 이동(노션 14-8)" },
      ],
      subs: [
        { id: "b7-1", lane: "건물 경영", title: "행사 매대 공연 개최", go: "event",
          desc: "행사 매대나 무대 공연을 한 번 연다.",
          cond: {kind: "stage"}, cash: 400000, exp: 400 },
        { id: "b7-2", lane: "직원 육성", title: "점장 3명 매장 배치", go: "staff",
          desc: "세 매장에 점장을 한 명씩 앉힌다.",
          cond: {kind: "managerCount", n: 3}, cash: 400000, exp: 400 },
        { id: "b7-3", lane: "기록과 자산", title: "아버지의 유품 두 점 확인", go: "owner-profile",
          desc: "유품 보관함에 아버지의 유품을 두 점 이상 모은다.",
          cond: {kind: "yupum", n: 2}, cash: 300000, exp: 400 },
      ],
    },
    {
      n: 8, title: "선전포고", guide: "조조",
      from: "후반", line: "2억을 돌려주고 선전포고.",
      scene: { title: "선전포고", art: "assets/story/story-8-declaration.webp?v=fix-1220", lines: [
        { who: "주인공", text: "지원금 2억, 돌려드립니다." },
        { who: "남화노선", text: "…아버지를 닮았군. 해 보게." },
        { who: "조조", text: "은행에서 지분을 사 두죠." },
        { who: "주인공", text: "돈은 거짓말을 못 하니까요." },
      ] },
      quests: [
        { id: "s8-1", title: "2억 반환", go: "bank", pay: SUPPORT, say: "returnMoney", dark: true,
          desc: "지원금 2억을 반납하고 선전포고한다. 현금 2억 필요.",
          cond: {kind: "returnMoney"}, goal: true, exp: 800,
          memo: "반환 뒤 은행 투자 칸의 '남화 막걸리 25%' 목표 문구가 열린다(SGBInvest.setGoalVisible). 흑화 전환 = 8장(선전포고)" },
        { id: "s8-2", title: "첫 주식 매입", go: "bank",
          desc: "8장 선전포고 뒤 남화 막걸리 주식을 한 주라도 산다 — 은행 투자 칸은 1장부터 열려 있다.",
          cond: {kind: "stocks", n: 1}, exp: 800,
          memo: "장보 해금은 10% 서브 미션(b8-3)으로 이동 — 노션 '10%에서 장보'" },
      ],
      subs: [
        { id: "b8-1", lane: "건물 경영", title: "매장 3곳 동시 영업", go: "bld",
          desc: "영업 중인 매장을 세 곳으로 운영한다.",
          cond: {kind: "stores", n: 3}, cash: 500000, exp: 500 },
        { id: "b8-2", lane: "직원 육성", title: "명물 누적 3개 제작", go: "myeongmul",
          desc: "명물을 모두 합쳐 3개 이상 제작한다.",
          cond: {kind: "crafted", n: 3}, cash: 500000, exp: 500 },
        { id: "b8-3", lane: "기록과 자산", title: "남화 막걸리 10% 확보", go: "bank",
          desc: "8장 시점의 지분 매수 목표 — 은행 투자 칸(1장부터 열려 있음)에서 남화 막걸리 지분을 10% 이상 확보한다.",
          cond: {kind: "stake", n: 10}, cash: 500000, exp: 600,
          memo: "10% 지분 확보 — 장각 쪽 장보가 견제하러 나온다(적대 인물, 영입 불가)" },
      ],
    },
    {
      /* 2026-12-19 — 지분 25% 달성 뒤의 이사회 대화창은 흑화 남화노선이 맡는다(주인공의 2억 반환 뒤).
         2026-12-20 — 남화노선 등장 3회 제한(현민 님)으로 장 안내자(guide)는 공손찬으로 바꿨다.
         9장 이사회 장면 자체(남화노선의 부인 — "…서류는 어쩔 수 없었네.")와
         이사회 뒤 남화노선 흑화 대사(s9-1 say: takeover)는 대결 결말부라 그대로 둔다. */
      n: 9, title: "마지막 이사회", guide: "공손찬",
      from: "최종", line: "지분 25%, 이사회.",
      /* 9장 장면은 이사회 순서 그대로 — 장부 공개 → 원소의 설득 → 공손찬의 회계 서류 →
         남화노선의 부인 → 녹음기 재생 → 서하의 반응 → 회장 해임.
         playRecorder: 이 장면이 처음 뜰 때 녹음기의 봉인이 풀린다(그전에는 재생되지 않는다).
         gate: 지분 25% 이상이어야 이사회가 열린다(20%에서는 열리지 않는다). */
      scene: { title: "마지막 이사회", art: "assets/story/story-9-board-meeting.webp?v=fix-1220", playRecorder: true, lines: [
        { who: "공손찬", text: "지분 25%, 최대 주주입니다." },
        { who: "남화노선", text: "…서류는 어쩔 수 없었네." },
        { who: "주인공", text: "녹음기, 지금 들려드리죠." },
        { who: "서하", text: "…아버지? 그 목소리, 알아요." },
      ] },
      quests: [
        { id: "s9-1", title: "최대주주 지분 · 이사회", go: "bank", say: "takeover",
          desc: "남화 막걸리 지분 25% 이상을 확보한다.",
          cond: {kind: "stake", n: NAMHWA_STAKE}, exp: 1500,
          memo: "이사회 개최 조건 = 지분 25% 이상(20%에서는 열리지 않는다)" },
      ],
      subs: [
        { id: "b9-1", lane: "건물 경영", title: "지분 15% 확보", go: "bank",
          desc: "은행 투자에서 남화 막걸리 지분을 15% 이상 확보한다.",
          cond: {kind: "stake", n: 15}, cash: 1000000, exp: 800 },
        { id: "b9-2", lane: "직원 육성", title: "15% 달성 후 20% 확보", go: "bank",
          desc: "지분 15%를 넘긴 뒤 20%까지 확보한다.",
          cond: {kind: "stakeSteps", steps: [15, 20]}, cash: 1000000, exp: 1000,
          memo: "노션 — 15%와 20%는 한 미션 안에서 각각 기록" },
        { id: "b9-3", lane: "기록과 자산", title: "최종 25% 이상 보유", go: "bank",
          desc: "남화 막걸리 지분을 25% 이상 보유해 최종 목표를 달성한다.",
          cond: {kind: "stake", n: NAMHWA_STAKE}, cash: 2000000, exp: 1500 },
      ],
    },
  ];

  /* 장 번호·항목 성격을 항목마다 붙여 둔다 — claim 이 '지금 장의 항목인가'를 이 값으로 본다. */
  for (var ci = 0; ci < CHAPTERS.length; ci += 1) {
    for (var qi = 0; qi < CHAPTERS[ci].quests.length; qi += 1) {
      var q = CHAPTERS[ci].quests[qi];
      q.chapter = CHAPTERS[ci].n;
      q.pay = Math.max(0, Math.floor(Number(q.pay) || 0));
    }
    CHAPTERS[ci].subs = Array.isArray(CHAPTERS[ci].subs) ? CHAPTERS[ci].subs : [];
    for (var si = 0; si < CHAPTERS[ci].subs.length; si += 1) {
      var sb = CHAPTERS[ci].subs[si];
      sb.chapter = CHAPTERS[ci].n;
      sb.pay = Math.max(0, Math.floor(Number(sb.pay) || 0));
    }
  }

  /* ── 저장칸 ─────────────────────────────────────────────────────────────── */
  function storyOf(business) {
    if (!business || typeof business !== "object") return null;
    var story = business.story;
    if (!story || typeof story !== "object") story = business.story = {};
    var chapter = Math.floor(Number(story.chapter) || 1);
    story.chapter = Math.min(NEVER, Math.max(1, chapter));
    if (!Array.isArray(story.cleared)) story.cleared = [];
    story.cleared = story.cleared.filter(function (id) { return typeof id === "string" && id; });
    if (!Array.isArray(story.subs)) story.subs = [];
    story.subs = story.subs.filter(function (id) { return typeof id === "string" && id; });
    if (!story.stakeRecord || typeof story.stakeRecord !== "object" || Array.isArray(story.stakeRecord)) story.stakeRecord = {};
    if (!story.helpers || typeof story.helpers !== "object" || Array.isArray(story.helpers)) story.helpers = {};
    if (!story.checks || typeof story.checks !== "object" || Array.isArray(story.checks)) story.checks = {};
    /* 2026-12-19 — 장 완료 화면(그 장의 장면 그림)을 이미 띄웠는지 — 장별 1회. */
    if (!story.clearSeen || typeof story.clearSeen !== "object" || Array.isArray(story.clearSeen)) story.clearSeen = {};
    story.debtPaid = Boolean(story.debtPaid);
    story.moneyReturned = Boolean(story.moneyReturned);
    if (!story.startedAt) story.startedAt = Date.now();
    return story;
  }

  function allQuests() {
    var out = [];
    for (var i = 0; i < CHAPTERS.length; i += 1) {
      for (var j = 0; j < CHAPTERS[i].quests.length; j += 1) {
        out.push({chapter: CHAPTERS[i].n, quest: CHAPTERS[i].quests[j]});
      }
    }
    return out;
  }

  function allSubs() {
    var out = [];
    for (var i = 0; i < CHAPTERS.length; i += 1) {
      for (var j = 0; j < CHAPTERS[i].subs.length; j += 1) {
        out.push({chapter: CHAPTERS[i].n, sub: CHAPTERS[i].subs[j]});
      }
    }
    return out;
  }

  function chapterOf(number) {
    for (var i = 0; i < CHAPTERS.length; i += 1) if (CHAPTERS[i].n === number) return CHAPTERS[i];
    return CHAPTERS[CHAPTERS.length - 1];
  }

  /* ── 장 완료 화면 (2026-12-19) ───────────────────────────────────────
     장 마지막 메인 퀘스트를 받아 다음 장이 열리는 순간, 완료한 그 장의 장면 그림(CHAPTERS[n].scene.art)을
     'N장 완료' 모달로 한 번 띄운다. 그림이 없는 장은 글만.
     · 장별 1회는 story.clearSeen[n] 으로 둔다. (sceneSeen(business, n) = 그 장의 스토리 장면 창을 본 적이 있는가 —
       장이 열릴 때 true 가 되므로 완료 화면의 1회 판정에는 따로 쓰지 않는다.) */
  function clearSeenOf(business, n) {
    var story = storyOf(business);
    var map = story && story.clearSeen && typeof story.clearSeen === "object" ? story.clearSeen : {};
    return map[String(n)] === true;
  }
  function markClearSeen(business, n) {
    var story = storyOf(business);
    if (!story) return;
    if (!story.clearSeen || typeof story.clearSeen !== "object" || Array.isArray(story.clearSeen)) story.clearSeen = {};
    story.clearSeen[String(n)] = true;
  }
  function chapterAllCleared(business, n) {
    var story = storyOf(business);
    var ch = chapterOf(n);
    if (!story || !ch) return false;
    return ch.quests.every(function (quest) { return story.cleared.indexOf(quest.id) >= 0; });
  }
  function chapterClearNotice(business, n) {
    var ch = chapterOf(n);
    if (!ch) return null;
    return {
      n: ch.n, title: ch.title, line: ch.line,
      art: (ch.scene && ch.scene.art) || "",
      final: ch.n === NEVER,
      show: !clearSeenOf(business, ch.n),
    };
  }
  /* 완료 화면을 띄우고, 닫히면 다음 장 인물 제안(offerChapter)을 이어 연다. */
  function showChapterClear(business, notice, onDone) {
    if (!notice || !notice.show) {
      offerAfterClaim(business, 1);
      if (typeof onDone === "function") onDone();
      return false;
    }
    markClearSeen(business, notice.n);
    notice.show = false;
    if (typeof window.SGBShowChapterClear !== "function") {
      offerAfterClaim(business, 1);
      if (typeof onDone === "function") onDone();
      return false;
    }
    window.SGBShowChapterClear({
      n: notice.n, title: notice.title, line: notice.line, art: notice.art,
      badge: notice.final ? "스토리 완결" : notice.n + "장 완료",
      button: notice.final ? "확인" : "다음 장으로",
      onClose: function () {
        offerAfterClaim(business, 1);
        if (typeof onDone === "function") onDone();
      },
    });
    return true;
  }
  function offerAfterClear(business) { offerAfterClaim(business, 1); }

  /* 그 장의 서브 미션 중 아직 못 받은 개수 — 장이 넘어가기 전 경고에 쓴다. */
  function chapterSubsLeft(business, chapterNumber) {
    var story = storyOf(business);
    if (!story) return 0;
    var ch = chapterOf(chapterNumber);
    var left = 0;
    for (var i = 0; i < (ch.subs || []).length; i += 1) {
      if (story.subs.indexOf(ch.subs[i].id) < 0) left += 1;
    }
    return left;
  }

  /* ── 상태 읽기 도우미 ─────────────────────────────────────────────────── */
  function floorsOf(business) {
    return Array.isArray(business && business.floors) ? business.floors : [];
  }
  function openStores(business) {
    return floorsOf(business).filter(function (floor) {
      return Boolean(floor && floor.shop) && !floor.building;
    }).length;
  }
  function staffTotal(business) {
    var count = Number(business && business.staffCount) || 0;
    var named = Array.isArray(business && business.namedStaff) ? business.namedStaff.length : 0;
    return Math.max(count, named);
  }
  function lotsOwned(business) {
    var lots = Array.isArray(business && business.lots) ? business.lots : [];
    return lots.filter(function (lot) { return Boolean(lot); }).length;
  }
  function yupumRecord(business) {
    var player = business && business.player;
    var yupum = player && player.yupum;
    return yupum && typeof yupum === "object" ? yupum : {};
  }
  function yupumUnlocked(business) {
    return Math.max(0, Math.floor(Number(yupumRecord(business).unlocked) || 0));
  }
  function yupumEquipped(business, number) {
    var slots = yupumRecord(business).slots;
    return Array.isArray(slots) && slots[number - 1] === number;
  }
  function anyShares(business) {
    var bank = business && business.bank;
    var invest = bank && bank.invest;
    var holdings = invest && invest.holdings;
    if (!holdings || typeof holdings !== "object") return 0;
    var total = 0;
    for (var key in holdings) {
      if (!Object.prototype.hasOwnProperty.call(holdings, key)) continue;
      total += Math.max(0, Math.floor(Number(holdings[key] && holdings[key].shares) || 0));
    }
    return total;
  }
  /* 2026-12-19 — 8장 '첫 주식 매입'은 설명대로 남화 막걸리 주식만 본다(다른 종목 1주로는 안 된다). */
  function namhwaShares(business) {
    var bank = business && business.bank;
    var invest = bank && bank.invest;
    var holdings = invest && invest.holdings;
    var entry = holdings && holdings.namhwa;
    return Math.max(0, Math.floor(Number(entry && entry.shares) || 0));
  }
  function namhwaStake(business) {
    /* invest.js 가 계산한 지분율을 그대로 읽는다(총발행주식수는 그 파일이 정한다). */
    if (window.SGBInvest && typeof window.SGBInvest.state === "function") {
      try {
        var state = window.SGBInvest.state(business);
        var rows = (state && state.rows) || [];
        for (var i = 0; i < rows.length; i += 1) {
          if (rows[i] && rows[i].id === "namhwa") return Number(rows[i].stake) || 0;
        }
      } catch (error) { return 0; }
    }
    return 0;
  }
  function evidenceRecord(business) {
    var story = business && business.story;
    var ev = story && story.evidence;
    return ev && typeof ev === "object" ? ev : {};
  }
  function evidenceDone(business, id) {
    var ev = evidenceRecord(business);
    var entry = ev[String(id)] || ev[id];
    return Boolean(entry && entry.done === true);
  }
  function evidenceDoneCount(business) {
    var n = 0;
    for (var id = 1; id <= 3; id += 1) if (evidenceDone(business, id)) n += 1;
    return n;
  }
  function checksOf(business) {
    var story = storyOf(business);
    return story ? story.checks : {};
  }
  function checkDone(business, key) {
    return checksOf(business)[key] === true;
  }
  function craftedCount(business) {
    return Array.isArray(business && business.craftedFamous) ? business.craftedFamous.length : 0;
  }
  function equippedCount(business) {
    var items = business && business.famousItems;
    if (!items || typeof items !== "object") return 0;
    var n = 0;
    for (var key in items) {
      if (!Object.prototype.hasOwnProperty.call(items, key)) continue;
      if (items[key]) n += 1;
    }
    return n;
  }
  /* 매장에 배치된 이름 있는 직원·알바 — person.floor>0 또는 person.lot>=0 이어야 배치다.
     2026-12-19 — lot 이 null 이면 Number(null)=0>=0 이 참이 되어 대기 직원을 배치로 잘못 셌다. null·빈 값 제외. */
  function staffPlacedCount(business) {
    var floors = floorsOf(business).filter(function (floor) {
      return floor && Number(floor.staffAssigned) > 0;
    }).length;
    var named = Array.isArray(business && business.namedStaff) ? business.namedStaff : [];
    var namedPlaced = named.filter(function (person) {
      var lotAssigned = person && person.lot !== undefined && person.lot !== null && person.lot !== ""
        && Number(person.lot) >= 0;
      return Boolean(person && (Number(person.floor) > 0 || lotAssigned));
    }).length;
    var lots = Array.isArray(business && business.lots) ? business.lots : [];
    var lotPlaced = lots.filter(function (lot) { return lot && Number(lot.staffAssigned) > 0; }).length;
    return Math.max(floors, namedPlaced, lotPlaced);
  }

  /* 매장에 배치된 직원·알바 수 — 대기 상태(매장에 붙지 않은 이름 있는 직원, 이름 없이 센 대기 인원)는 세지 않는다.
     2026-12-19 — 서하가 대기 상태로 합류해도 3장 s3-1('함께 일할 사람', cond staff n:1)이
     저절로 끝나지 않게 한다. 매장에 배치하면 그때 1명으로 충족된다. */
  function staffPlacedTotal(business) {
    var total = staffTotal(business);
    var assigned = 0;
    var floors = floorsOf(business);
    for (var i = 0; i < floors.length; i += 1) {
      var floor = floors[i];
      if (!floor || !floor.shop || floor.building) continue;
      assigned += Math.max(0, Math.floor(Number(floor.staffAssigned) || 0));
    }
    var lots = Array.isArray(business && business.lots) ? business.lots : [];
    for (var j = 0; j < lots.length; j += 1) {
      var lot = lots[j];
      if (!lot || !lot.shop) continue;
      assigned += Math.max(0, Math.floor(Number(lot.staffAssigned) || 0));
    }
    return Math.min(total, assigned);
  }
  function interiorMax(business) {
    var max = 0;
    for (var i = 0; i < floorsOf(business).length; i += 1) {
      var floor = floorsOf(business)[i];
      if (!floor || !floor.shop) continue;
      var level = Math.max(1, Math.floor(Number(floor.interiorLevel) || 1));
      if (level > max) max = level;
    }
    return max;
  }
  function managerCount(business) {
    var count = floorsOf(business).filter(function (floor) { return floor && floor.manager; }).length;
    var lots = Array.isArray(business && business.lots) ? business.lots : [];
    count += lots.filter(function (lot) { return lot && lot.manager; }).length;
    return count;
  }
  function harvestDone(business) {
    if (checkDone(business, "harvest")) return true;
    var quests = business && business.quests;
    return Boolean(quests && quests.main && quests.main.crop);
  }
  function modelSigned(business) {
    var model = business && business.influencer;
    return Boolean(model && typeof model === "object" && (model.name || Number(model.multiplier) > 0));
  }
  function stageHeld(business) {
    if (business && business.eventActive) return true;
    var stage = business && business.stageArtist;
    if (stage && typeof stage === "object") {
      if (Number(stage.expiresAt) > Date.now()) return true;
      if (stage.name) return true;      /* 한 번이라도 초청했으면 달성 — 재개최를 요구하지 않는다 */
    }
    if (business && business.stageCampaign && typeof business.stageCampaign === "object") return true;
    return false;
  }
  function savingsBalance(business) {
    if (window.SGBBank && typeof window.SGBBank.state === "function") {
      try {
        var state = window.SGBBank.state(business);
        if (state && state.savings) return Number(state.savings.balance) || 0;
      } catch (error) { /* 아래 저장값으로 대체 */ }
    }
    var bank = business && business.bank;
    var savings = bank && bank.savings;
    return Math.max(0, Number(savings && savings.balance) || 0);
  }
  function stakeStepsDone(business, steps) {
    var story = storyOf(business);
    if (!story) return false;
    var now = namhwaStake(business);
    var all = true;
    for (var i = 0; i < (steps || []).length; i += 1) {
      var step = steps[i];
      if (now >= step) story.stakeRecord[String(step)] = true;
      if (story.stakeRecord[String(step)] !== true) all = false;
    }
    return all;
  }
  function boardGate(business) {
    var now = namhwaStake(business);
    return {
      ok: now >= BOARD_STAKE, need: BOARD_STAKE, now: now,
      text: now >= BOARD_STAKE
        ? "지분 " + now.toFixed(1) + "% — 이사회를 열 수 있습니다"
        : "남화 막걸리 지분 " + BOARD_STAKE + "% 이상이어야 이사회가 열립니다 · 현재 " + now.toFixed(1) + "%",
    };
  }
  function helperHired(business, name) {
    var employees = Array.isArray(business && business.employees) ? business.employees : [];
    if (employees.indexOf(name) >= 0) return true;
    var named = Array.isArray(business && business.namedStaff) ? business.namedStaff : [];
    if (named.some(function (person) { return person && person.name === name; })) return true;
    var secretary = business && business.secretary;
    return Boolean(secretary && secretary.name === name);
  }

  /* ── 조조 조력자 퀘스트(6장)의 텃밭 조건 (2026-12-19) ─────────────────
     ① 텃밭 2칸 추가 매입 — 매입(kind==="buy") 칸만 센다. 임대(보증금 20만)와 기본 매입가 칸은 세지 않는다.
        기준점 story.gardenBase = 이 퀘스트가 처음 보이는 6장 시점의 매입 칸 수 — 그 뒤에 산 매입 칸 >= base+2.
     ② 대기 점장 2명 배치로 자동 농사 ON — gardenWorkers[0]·[1] 이 employees 이면서
        어느 매장의 점장·부점장도 아닌 사람(waiting()). 관리 화면의 readCrew 와 같은 규칙을
        window.SGBGarden.crewState(management.js 가 노출)로 읽는다. */
  function gardenSlotsOf(business) {
    try {
      if (typeof gardenBedSlots === "function") return gardenBedSlots(business) || [];
    } catch (error) { /* 아래 저장값으로 대체 */ }
    var raw = business && Array.isArray(business.gardenBeds) ? business.gardenBeds : [];
    var out = [];
    for (var i = 0; i < raw.length; i += 1) {
      var bed = raw[i];
      out.push(bed && bed.owned
        ? {owned: true, kind: bed.kind === "rent" ? "rent" : (bed.kind === "free" ? "free" : "buy")}
        : {owned: false, kind: ""});
    }
    return out;
  }
  function gardenBuyCountOf(business) {
    return gardenSlotsOf(business).filter(function (bed) { return bed && bed.owned && bed.kind === "buy"; }).length;
  }
  function crewStateOf(business) {
    var fn = (window.SGBGarden && typeof window.SGBGarden.crewState === "function") ? window.SGBGarden.crewState
      : (typeof window.SGBGardenCrewState === "function" ? window.SGBGardenCrewState : null);
    if (fn) {
      try { return fn(business) || null; } catch (error) { /* 아래 기본값으로 */ }
    }
    return null;
  }
  function gardenJojoState(business) {
    var story = storyOf(business);
    var buyCount = gardenBuyCountOf(business);
    var joined = Boolean(story && story.helpers && story.helpers.jojo && story.helpers.jojo.joined);
    var active = Boolean(story && story.chapter >= 6 && !joined);
    var base = story ? story.gardenBase : undefined;
    if (typeof base !== "number" || !isFinite(base)) {
      base = buyCount;
      if (story && story.chapter >= 6) story.gardenBase = base;
    }
    var need = 2;
    var bought = Math.max(0, buyCount - base);
    var crew = crewStateOf(business);
    return {
      active: active, base: base, buyCount: buyCount, bought: bought, need: need,
      remaining: Math.max(0, need - bought), bedsOk: bought >= need,
      /* 대기 점장 2명이 한 조(1조 0·1번 자리 또는 2조 4·5번 자리)에 앉아 자동 농사가 켜졌는가 */
      autoOn: Boolean(crew && crew.canAuto),
      waitingManagers: crew && typeof crew.waitingManagers === "number" ? crew.waitingManagers : 0,
      managers: crew && crew.managers ? crew.managers : ["", ""],
    };
  }
  function helperCondOk(helper, business) {
    if (!helper || !helper.cond) return false;
    return condOk({cond: helper.cond}, business);
  }

  /* ── 조건 판정 ────────────────────────────────────────────────────────── */
  function condOk(quest, business) {
    var cond = quest.cond || {};
    var story = storyOf(business);
    switch (cond.kind) {
      case "stores": return openStores(business) >= (cond.n || 1);
      case "managers": return Array.isArray(business.employees) ? business.employees.length >= (cond.n || 1) : false;
      case "assigned": return floorsOf(business).some(function (floor) { return Boolean(floor && floor.manager); });
      case "staff": return staffPlacedTotal(business) >= (cond.n || 1);
      case "staffPlaced": return staffPlacedCount(business) >= 1;
      case "staffCount": return staffTotal(business) >= (cond.n || 1);
      case "revenue": return (Number(business.revenue) || 0) >= (cond.n || 1);
      case "lots": return lotsOwned(business) >= (cond.n || 1);
      case "debt":
        return Boolean(story && story.debtPaid)
          || Boolean(business && business.bank && business.bank.loan && Number(business.bank.loan.balance) <= 0);
      case "returnMoney": return Boolean(story && story.moneyReturned);
      case "yupum": return yupumUnlocked(business) >= (cond.n || 1);
      case "equip":
        for (var i = 1; i <= (cond.n || 1); i += 1) if (!yupumEquipped(business, i)) return false;
        return yupumUnlocked(business) >= (cond.n || 1);
      case "stocks": return namhwaShares(business) >= (cond.n || 1);
      case "stake": return namhwaStake(business) >= (cond.n || 1);
      case "stakeSteps": return stakeStepsDone(business, cond.steps);
      case "check": return checkDone(business, cond.key);
      case "interior": return interiorMax(business) >= (cond.n || 1);
      case "managerCount": return managerCount(business) >= (cond.n || 1);
      case "harvest": return harvestDone(business);
      case "evidence": return cond.id ? evidenceDone(business, cond.id) : evidenceDoneCount(business) >= (cond.n || 1);
      case "crafted": return craftedCount(business) >= (cond.n || 1);
      case "equipped": return equippedCount(business) >= (cond.n || 1);
      case "model": return modelSigned(business);
      case "savings": return savingsBalance(business) >= (cond.n || 1);
      case "stage": return stageHeld(business);
      /* 원소·공손찬 같은 조력자를 채용(사서)으로 데려왔는가 — 2026-12-18 현민 님
         "스토리 퀘스트 중간에 원소 공손찬 둘 구입하는 퀘스트". */
      case "hired":
        return (cond.names || []).every(function (name) { return helperHired(business, name); });
      /* 조조(6장) — 텃밭 2칸 추가 매입 + 대기 점장 2명(자동 농사 ON). */
      case "gardenAuto": {
        var gardenState = gardenJojoState(business);
        return gardenState.bedsOk && gardenState.autoOn;
      }
      default: return false;
    }
  }

  /* 지금 장의 항목이고, 아직 보상받지 않았고, 조건이 찼는가. */
  function ready(quest, business) {
    var story = storyOf(business);
    if (!story || story.cleared.indexOf(quest.id) >= 0) return false;
    /* 2026-12-19 — 9장 이사회(s9-1)는 이사회 장면(스토리 모드 장면·인물 연출)을 본 뒤에만 보상받는다.
       지분 25%에 닿자마자 자동 팝업이 장면보다 먼저 떠 선클레임되지 않게 막는다. */
    if (quest.id === "s9-1" && !sceneSeen(business, 9)) return false;
    return condOk(quest, business);
  }
  function subReady(sub, business) {
    var story = storyOf(business);
    if (!story || story.subs.indexOf(sub.id) >= 0) return false;
    return condOk(sub, business);
  }

  function conditionText(quest, business) {
    var cond = quest.cond || {};
    var now = "";
    var story = storyOf(business);
    switch (cond.kind) {
      case "stores": now = "지금 " + openStores(business) + "곳"; break;
      case "managers": now = "지금 " + (Array.isArray(business.employees) ? business.employees.length : 0) + "명"; break;
      case "assigned": now = "지금 " + floorsOf(business).filter(function (f) { return f && f.manager; }).length + "곳"; break;
      case "staff": now = "지금 " + staffPlacedTotal(business) + "명"; break;
      case "staffPlaced": now = "배치 " + staffPlacedCount(business) + "곳"; break;
      case "staffCount": now = "지금 " + staffTotal(business) + "명"; break;
      case "revenue": now = "누적 " + won(Number(business.revenue) || 0); break;
      case "lots": now = "지금 " + lotsOwned(business) + "칸"; break;
      case "yupum": now = "발견 " + yupumUnlocked(business) + "개"; break;
      case "equip": now = "장착 " + [1, 2].filter(function (n) { return yupumEquipped(business, n); }).length + "/" + (cond.n || 1); break;
      case "stocks": now = "남화 막걸리 " + namhwaShares(business).toLocaleString("ko-KR") + "주"; break;
      case "stake": now = "지분 " + namhwaStake(business).toFixed(1) + "%"; break;
      case "stakeSteps": now = (cond.steps || []).map(function (step) {
        return step + "% " + (story && story.stakeRecord[String(step)] ? "✓" : "—");
      }).join(" · ") + " · 현재 " + namhwaStake(business).toFixed(1) + "%"; break;
      case "debt": now = condOk(quest, business) ? "상환 완료" : "은행 대출 " + won(business && business.bank && business.bank.loan ? business.bank.loan.balance : DEBT) + " 남음"; break;
      case "returnMoney": now = story.moneyReturned ? "반환 완료" : "현금 " + won(quest.pay || SUPPORT) + " 필요"; break;
      case "check": now = checkDone(business, cond.key) ? "확인 완료" : "화면에서 확인"; break;
      case "interior": now = "최고 " + interiorMax(business) + "단계"; break;
      case "managerCount": now = "지금 " + managerCount(business) + "곳"; break;
      case "harvest": now = harvestDone(business) ? "수확 완료" : "아직 수확 전"; break;
      case "evidence": now = cond.id ? (evidenceDone(business, cond.id) ? "증거 완성" : "증거 제작 전")
        : "완성 " + evidenceDoneCount(business) + "/3"; break;
      case "crafted": now = "제작 " + craftedCount(business) + "개"; break;
      case "equipped": now = "장착 " + equippedCount(business) + "개"; break;
      case "model": now = modelSigned(business) ? "계약 완료" : "광고 모델 미계약"; break;
      case "savings": now = "예금 " + won(savingsBalance(business)); break;
      case "stage": now = stageHeld(business) ? "공연 개최 완료" : "아직 공연 전"; break;
      case "hired": now = (cond.names || []).map(function (name) {
        return name + (helperHired(business, name) ? " ✓" : " —");
      }).join(" · "); break;
      case "gardenAuto": {
        var gardenNow = gardenJojoState(business);
        now = "텃밭 추가 매입 " + gardenNow.bought + "/" + gardenNow.need + "칸 · 대기 점장 "
          + gardenNow.waitingManagers + "/2";
        break;
      }
      default: now = "";
    }
    return now;
  }

  /* ── 보상 ───────────────────────────────────────────────────────────────── */
  function won(amount) {
    var value = Math.round(Number(amount) || 0);
    if (value >= 100000000) return (value / 100000000) + "억원";
    if (value >= 10000) return Math.round(value / 10000) + "만원";
    return value.toLocaleString("ko-KR") + "원";
  }

  function rewardText(quest) {
    var parts = [];
    if (quest.cash) parts.push("현금 " + won(quest.cash));
    if (quest.coin) parts.push((quest.coin.kind === "manager" ? "점장" : "직원") + " 코인 " + quest.coin.n + "개");
    if (quest.exp) parts.push("경험치 " + quest.exp);
    if (quest.yupum) parts.push("유품 " + quest.yupum + " 발견");
    if (quest.unlock) parts.push(quest.unlock + " 합류 해금");
    if (quest.dark) parts.push("남화노선 흑화");
    if (quest.say === "reversal") parts.push("반전 연출");
    if (quest.say === "returnMoney") parts.push(won(quest.pay || SUPPORT) + " 반환 장면");
    if (quest.say === "takeover") parts.push("이사회 · 회장 해임 장면");
    return parts.join(" · ");
  }

  function applyReward(quest, business) {
    var told = [];
    if (quest.cash) {
      business.cash = (Number(business.cash) || 0) + quest.cash;
      told.push("현금 " + won(quest.cash));
    }
    if (quest.coin) {
      business.drawCoins = business.drawCoins || {};
      var key = quest.coin.kind === "manager" ? "manager" : "staff";
      business.drawCoins[key] = Math.max(0, Math.floor(Number(business.drawCoins[key]) || 0)) + quest.coin.n;
      told.push((key === "manager" ? "점장" : "직원") + " 코인 " + quest.coin.n + "개");
    }
    if (quest.yupum && window.SGBYupum && typeof window.SGBYupum.unlock === "function") {
      window.SGBYupum.unlock(quest.yupum);
    }
    if (quest.unlock && window.SGBStory && typeof window.SGBStory.unlock === "function") {
      if (window.SGBStory.unlock(quest.unlock)) told.push(quest.unlock + " 해금");
    }
    if (quest.exp && window.SGBPlayer && typeof window.SGBPlayer.addExp === "function") {
      window.SGBPlayer.addExp(quest.exp, "quest");
      told.push("경험치 " + quest.exp);
    }
    if (quest.dark && window.SGBStory && typeof window.SGBStory.setNamhwaDark === "function") {
      window.SGBStory.setNamhwaDark(true);
      told.push("남화노선 흑화");
    }
    if (quest.goal && window.SGBInvest && typeof window.SGBInvest.setGoalVisible === "function") {
      window.SGBInvest.setGoalVisible(true);
    }
    if (quest.say && window.SGBStory && typeof window.SGBStory.say === "function") {
      window.SGBStory.say(quest.say);
    }
    return told.join(" · ");
  }

  /* 장이 다 끝났으면 다음 장으로 — 저장값은 여기 한 곳에서만 올린다. */
  function advance(business) {
    var story = storyOf(business);
    if (!story) return 0;
    var moved = 0;
    while (story.chapter < NEVER) {
      var chapter = chapterOf(story.chapter);
      var done = chapter.quests.every(function (quest) { return story.cleared.indexOf(quest.id) >= 0; });
      if (!done) break;
      story.chapter += 1;
      moved += 1;
    }
    return moved;
  }

  /* ── 밖으로 여는 것 ─────────────────────────────────────────────────────── */
  function stateOf(business) {
    var story = storyOf(business);
    var chapter = chapterOf(story.chapter);
    var total = allQuests();
    var subs = allSubs();
    var cleared = total.filter(function (row) { return story.cleared.indexOf(row.quest.id) >= 0; }).length;
    var subsCleared = subs.filter(function (row) { return story.subs.indexOf(row.sub.id) >= 0; }).length;
    var inChapter = chapter.quests.filter(function (quest) { return story.cleared.indexOf(quest.id) >= 0; }).length;
    var inChapterSubs = chapter.subs.filter(function (sub) { return story.subs.indexOf(sub.id) >= 0; }).length;
    var gate = boardGate(business);
    return {
      chapter: story.chapter, chapters: CHAPTERS.length,
      title: chapter.title, from: chapter.from, line: chapter.line,
      cleared: cleared, total: total.length,
      inChapter: inChapter, inChapterTotal: chapter.quests.length,
      subsCleared: subsCleared, subsTotal: subs.length,
      inChapterSubs: inChapterSubs, inChapterSubsTotal: chapter.subs.length,
      debtPaid: story.debtPaid, moneyReturned: story.moneyReturned,
      namhwaDark: Boolean(story.namhwaDark), unlocked: (story.unlocked || []).slice(),
      boardOpen: gate.ok, boardGate: gate,
    };
  }

  /* ── 스토리 인물에게 장을 넘겨주는 자료 (2026-12-18) ─────────────────────
     guide.js 의 스토리 제안·장면·퀘스트 제시가 이 함수 하나로 CHAPTERS 를 그대로 읽는다. */
  function presentation(n, business) {
    var ch = chapterOf(Math.floor(Number(n) || 1));
    var story = storyOf(business);
    /* 2026-12-20 — 남화노선은 1장(초반 인사·자금 지원)만. 장 guide 가 비었을 때의 기본 안내자도 원소. */
    var guideName = ch.guide || "원소";
    /* 2026-12-19 — 장면 그림(16:9 webp) — 있으면 장면 창이 제목 위에 보여 준다. 없는 장은 빈 문자열. */
    var scene = ch.scene && Array.isArray(ch.scene.lines) && ch.scene.lines.length
      ? { title: ch.scene.title || ch.title, lines: ch.scene.lines.slice(),
          playRecorder: ch.scene.playRecorder === true, art: ch.scene.art || "" }
      : { title: ch.title, lines: [ch.line], playRecorder: false, art: "" };
    var gate = ch.n === 9 ? boardGate(business) : null;
    return {
      n: ch.n, title: ch.title, from: ch.from, line: ch.line,
      guide: guideName, scene: scene, playRecorder: ch.scene && ch.scene.playRecorder === true,
      gate: gate,
      quests: ch.quests.map(function (q) {
        return {
          id: q.id, title: q.title, desc: q.desc,
          cond: "조건 · " + conditionText(q, business),
          reward: rewardText(q),
          go: q.go || "",
          pay: q.pay || 0,
          kind: (q.cond && q.cond.kind) || "",
          cleared: story ? story.cleared.indexOf(q.id) >= 0 : false,
        };
      }),
      subs: (ch.subs || []).map(function (sb) {
        return {
          id: sb.id, lane: sb.lane || "", title: sb.title, desc: sb.desc,
          cond: "조건 · " + conditionText(sb, business),
          reward: rewardText(sb),
          go: sb.go || "",
          cleared: story ? story.subs.indexOf(sb.id) >= 0 : false,
        };
      }),
    };
  }

  /* 이 장의 장면을 이미 보았는가 — guide.js 가 장 제안을 받아들일 때 business.guide.chapters[장] 을 켠다. */
  function sceneSeen(business, n) {
    var guide = business && business.guide;
    var chapters = guide && guide.chapters && typeof guide.chapters === "object" ? guide.chapters : {};
    return Boolean(chapters[String(Math.floor(Number(n) || 1))]);
  }

  function headLine(business) {
    var state = stateOf(business);
    return state.chapter + "장 · " + state.title + "  ·  항목 " + state.cleared + "/" + state.total;
  }

  /* 지금 장에서 받을 수 있는 보상이 있는가 — 퀘스트 버튼 빨간 점(questSync)이 읽는다. */
  function hasReady(business) {
    var story = storyOf(business);
    if (!story) return false;
    var chapter = chapterOf(story.chapter);
    if (chapter.quests.some(function (quest) { return ready(quest, business); })) return true;
    if (chapter.subs.some(function (sub) { return subReady(sub, business); })) return true;
    /* 지난 숙제 — 이전 장의 서브 중 지금 받을 수 있는 것이 있어도 빨간 점을 켠다. */
    for (var pc = 0; pc < CHAPTERS.length; pc += 1) {
      if (CHAPTERS[pc].n >= story.chapter) continue;
      if (CHAPTERS[pc].subs.some(function (sub) { return subReady(sub, business); })) return true;
    }
    return helperList(business).some(function (helper) { return helper.state === "ready"; });
  }

  function claim(quest, business) {
    var story = storyOf(business);
    if (!story) return {ok: false, reason: "none"};
    if (story.cleared.indexOf(quest.id) >= 0) return {ok: false, reason: "done"};
    if (quest.chapter !== story.chapter) return {ok: false, reason: "chapter"};
    /* 상환·반환 — 5장 debt는 은행 대출 잔액과 연동한다(이미 갚았으면 무료 완료, 아니면 은행 대출 상환). */
    if (quest.pay > 0) {
      if (quest.cond.kind === "debt") {
        if (!condOk(quest, business)) {
          if (typeof window.SGBBankRepay === "function") {
            var repayRes = window.SGBBankRepay(business, quest.pay, false);
            if (!repayRes || !repayRes.ok) return {ok: false, reason: (repayRes && repayRes.reason) || "cash"};
          } else {
            if ((Number(business.cash) || 0) < quest.pay) return {ok: false, reason: "cash"};
            business.cash = (Number(business.cash) || 0) - quest.pay;
          }
        }
        story.debtPaid = true;
      } else {
        if ((Number(business.cash) || 0) < quest.pay) return {ok: false, reason: "cash"};
        business.cash = (Number(business.cash) || 0) - quest.pay;
        if (quest.cond.kind === "returnMoney") story.moneyReturned = true;
      }
    } else if (!condOk(quest, business)) {
      return {ok: false, reason: "cond"};
    }
    var beforeChapter = story.chapter;
    story.cleared.push(quest.id);
    var told = applyReward(quest, business);
    /* 2026-12-19 — 장 완료 화면: 그 장의 메인이 모두 끝났으면 완료할 장 번호를 잡아 둔다(9장 포함). */
    var completedChapter = chapterAllCleared(business, beforeChapter) ? beforeChapter : 0;
    var clearNotice = completedChapter ? chapterClearNotice(business, completedChapter) : null;
    var moved = advance(business);
    /* 2026-12-19 — 1~2장 스토리가 끝나 3장이 열리면(2장 완료 → 3장 진입) 서하·원소가
       비용 0으로 합류한다. 대기 상태(자동 배치 없음)로 넣어 s3-1·b3-2 는 플레이어가 배치해야 충족된다. */
    if (window.SGBHire && typeof window.SGBHire.ensureStoryJoin === "function") {
      try { window.SGBHire.ensureStoryJoin(business); } catch (error) { /* 합류는 다음 확인에서 다시 */ }
    }
    /* 완료 화면을 띄우는 경우에는 다음 장 제안을 그 화면이 닫힌 뒤로 미룬다. */
    if (!(clearNotice && clearNotice.show)) offerAfterClaim(business, moved);
    /* 2026-12-19 — 장이 넘어갈 때 아직 못 받은 그 장의 서브가 있으면 몇 개인지 돌려준다(경고 문구). */
    var leftSubs = moved > 0 ? chapterSubsLeft(business, beforeChapter) : 0;
    return {ok: true, told: told, moved: moved, state: stateOf(business),
      unclaimedChapter: beforeChapter, unclaimedSubs: leftSubs, clearNotice: clearNotice};
  }

  /* 서브 미션 보상 받기 — 조건이 찼으면 story.subs 에 남기고 보상을 준다.
     2026-12-19 — 이전 장의 서브도 받을 수 있다(지난 숙제). 미래 장 것만 아직 받지 못한다. */
  function claimSub(sub, business) {
    var story = storyOf(business);
    if (!story) return {ok: false, reason: "none"};
    if (story.subs.indexOf(sub.id) >= 0) return {ok: false, reason: "done"};
    if (sub.chapter > story.chapter) return {ok: false, reason: "chapter"};
    if (!condOk(sub, business)) return {ok: false, reason: "cond"};
    story.subs.push(sub.id);
    var told = applyReward(sub, business);
    /* 25%에 닿아 이사회 조건이 열리면 9장 이사회 장면을 바로 제안한다. */
    if (story.chapter === NEVER) offerAfterClaim(business, 0);
    return {ok: true, told: told, state: stateOf(business)};
  }

  /* 장이 넘어갔거나 9장 이사회 조건이 열렸을 때 그 장의 인물을 부른다.
     9장은 지분 25% 이상일 때만 이사회(장면)가 열린다. */
  function offerAfterClaim(business, moved) {
    if (!window.SGBGuide || typeof window.SGBGuide.offerChapter !== "function") return;
    var story = storyOf(business);
    if (!story) return;
    if (story.chapter === NEVER) {
      if (!sceneSeen(business, NEVER) && boardGate(business).ok) {
        window.SGBGuide.offerChapter(NEVER);
      }
      return;
    }
    if (moved > 0) window.SGBGuide.offerChapter(story.chapter);
  }

  /* ── 조력자 3인 ─────────────────────────────────────────────────────────── */
  function helperList(business) {
    var story = storyOf(business);
    var chapter = story ? story.chapter : 1;
    return HELPERS.map(function (helper) {
      var joined = Boolean(story && story.helpers[helper.id] && story.helpers[helper.id].joined);
      var hired = helperHired(business, helper.name);
      var isJojo = helper.id === "jojo";
      /* 조조는 '조건(텃밭 2칸 + 대기 점장 2명)' 또는 이미 보유(구세이브)면 합류 확인. */
      var satisfied = isJojo ? helperCondOk(helper, business) : hired;
      var state = joined ? "joined"
        : chapter < helper.chapter ? "locked"
        : (hired || satisfied) ? "ready" : "pending";
      var condText = isJojo && !joined && state !== "locked" ? conditionText({cond: helper.cond}, business) : "";
      return {
        id: helper.id, name: helper.name, role: helper.role, title: helper.title,
        desc: helper.desc, chapter: helper.chapter, exp: helper.exp,
        hired: hired, joined: joined, state: state,
        condText: condText,
        stateText: state === "joined" ? "합류 완료"
          : state === "locked" ? helper.chapter + "장에서 합류"
          : state === "ready" ? "합류 확인 · 보상 받기"
          : isJojo ? "텃밭 2칸 추가 매입(칸당 3,000만 원) + 대기 점장 2명 배치"
          : "채용(사서)으로 데려오기",
      };
    });
  }

  /* 돈을 내는 스토리 항목(5장 1억 상환 · 8장 2억 반환)의 자료 — 인물이 서서 직접 받는다.
     2026-12-18 현민 님 "이동을 누르면 노선이 떠서 직접 반환할 수 있게". */
  function payQuestInfo(id, business) {
    var story = storyOf(business);
    if (!story) return null;
    var quest = null;
    for (var i = 0; i < CHAPTERS.length && !quest; i += 1) {
      for (var j = 0; j < CHAPTERS[i].quests.length; j += 1) {
        if (CHAPTERS[i].quests[j].id === id) { quest = CHAPTERS[i].quests[j]; break; }
      }
    }
    if (!quest || !quest.pay) return null;
    var kind = (quest.cond && quest.cond.kind) || "";
    if (kind !== "returnMoney" && kind !== "debt") return null;
    var cash = Number(business.cash) || 0;
    var isReturn = kind === "returnMoney";
    return {
      id: quest.id, title: quest.title, pay: quest.pay, kind: kind,
      cash: cash, canPay: cash >= quest.pay,
      label: won(quest.pay) + " " + (isReturn ? "반환" : "상환"),
      line: isReturn
        ? "이 돈이 어떤 마음으로 주신 돈인지 이제 알겠습니다. 그대로 돌려드리겠습니다."
        : "아버지가 남긴 빚, 은행 대출부터 갚겠습니다.",
      note: "보유 현금 " + won(cash) + " · 필요 " + won(quest.pay),
      cleared: story.cleared.indexOf(quest.id) >= 0,
    };
  }

  function claimHelper(id, business) {
    var story = storyOf(business);
    if (!story) return {ok: false, reason: "none"};
    var helper = null;
    for (var i = 0; i < HELPERS.length; i += 1) if (HELPERS[i].id === id) helper = HELPERS[i];
    if (!helper) return {ok: false, reason: "unknown"};
    if (story.helpers[id] && story.helpers[id].joined) return {ok: false, reason: "done"};
    if (story.chapter < helper.chapter) return {ok: false, reason: "chapter"};
    var isJojo = helper.id === "jojo";
    var alreadyHired = helperHired(business, helper.name);
    if (isJojo) {
      /* 이미 조조를 보유한 구세이브는 보유만으로 합류 확인 1회(동창 대사). 아니면 텃밭 조건을 본다. */
      if (!alreadyHired && !helperCondOk(helper, business)) {
        return {ok: false, reason: "cond"};
      }
    } else if (!alreadyHired) {
      return {ok: false, reason: "hire"};
    }
    story.helpers[id] = {joined: true, at: Date.now()};
    var told = "";
    if (isJojo && !alreadyHired) {
      /* 동창 인연 — 뽑기·스카우트가 아니라 '혹시 일할 생각 없냐'는 말로 점장 후보(employees)에 합류.
         joinStoryStaff 와 같은 비용 0 합류 — 이미 다른 건물에 있으면 그 자리를 같은 세력 후보로 메운다. */
      var joinedOk = false;
      if (window.SGBHire && typeof window.SGBHire.joinStoryStaff === "function") {
        try {
          var joinRes = window.SGBHire.joinStoryStaff(helper.name, "manager");
          joinedOk = Boolean(joinRes && joinRes.ok);
        } catch (error) { joinedOk = false; }
      }
      if (!joinedOk) {
        var employees = Array.isArray(business.employees) ? business.employees : (business.employees = []);
        if (employees.indexOf(helper.name) < 0) employees.push(helper.name);
      }
      told = "조조 점장 합류";
    }
    if (helper.exp && window.SGBPlayer && typeof window.SGBPlayer.addExp === "function") {
      window.SGBPlayer.addExp(helper.exp, "quest");
      told = told ? told + " · 경험치 " + helper.exp : "경험치 " + helper.exp;
    }
    return {ok: true, told: told, helper: helper, already: alreadyHired};
  }

  /* ── 화면 — 스토리 창 안에 그린다(nq-* 클래스 재사용) ─────────────────── */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function mount(body, api, options) {
    var compact = Boolean(options && options.mode === "items");
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    if (!business) return null;
    var story = storyOf(business);
    var state = stateOf(business);
    /* 반전 뒤(1억 반환)에는 은행 투자 칸의 '남화 막걸리 25%' 목표 문구를 켜 둔다. */
    if (story.moneyReturned && window.SGBInvest && typeof window.SGBInvest.setGoalVisible === "function") {
      window.SGBInvest.setGoalVisible(true);
    }
    var book = el("section", "nq-book nq-story" + (compact ? " is-items" : ""));
    book.setAttribute("data-story-book", "1");

    if (compact) {
      book.append(el("p", "nq-note nq-story-progress", "이번 장 " + state.inChapter + "/" + state.inChapterTotal
        + "  ·  서브 " + state.inChapterSubs + "/" + state.inChapterSubsTotal
        + "  ·  전체 " + state.cleared + "/" + state.total + "  ·  " + state.from
        + (story.namhwaDark ? "  ·  흑화" : "")));
    } else {
      var head = el("div", "nq-head");
      /* 2026-12-20 — 스토리 창 머리 초상도 그 장의 안내자(guide)로 바꾼다. 남화노선은 1장뿐이다. */
      var headGuide = chapterOf(state.chapter).guide || "원소";
      var face = el("img");
      face.src = headGuide === "남화노선"
        ? (story.namhwaDark ? "assets/guide/남화노선_흑화.webp" : "assets/guide/남화노선.webp")
        : "assets/" + encodeURIComponent(headGuide) + ".webp";
      face.alt = headGuide;
      var copy = el("div");
      copy.append(
        el("b", "", state.chapter + "장 · " + state.title),
        el("p", "", state.line),
        el("small", "", "이번 장 " + state.inChapter + "/" + state.inChapterTotal
          + "  ·  전체 " + state.cleared + "/" + state.total + "  ·  " + state.from
          + (story.namhwaDark ? "  ·  흑화" : ""))
      );
      head.append(face, copy);
      book.append(head);
    }

    if (state.chapter > 1) {
      var past = el("div", "nq-row done nq-story-past");
      var pastDesc = el("div");
      pastDesc.append(el("b", "", "✓ 지난 " + (state.chapter - 1) + "장 완료"),
        el("small", "", "항목 " + state.cleared + "개 · 서브 " + state.subsCleared + "개 · " + chapterOf(state.chapter - 1).title + "까지"));
      past.append(pastDesc, el("span", "", ""));
      book.append(past);
    }
    /* 지금 장 — 메인 항목 */
    var nowChapter = chapterOf(state.chapter);
    for (var j = 0; j < nowChapter.quests.length; j += 1) {
      book.append(questRow(nowChapter.quests[j], business, api, story));
    }
    /* 서브 미션 3개 — 건물 경영 · 직원 육성 · 기록과 자산 */
    if (nowChapter.subs.length) {
      var subHead = el("h4", "nq-sub-head", "서브 미션 " + state.inChapterSubs + "/" + state.inChapterSubsTotal + " · 장마다 세 가지 행동");
      subHead.setAttribute("data-story-subs", String(state.chapter));
      book.append(subHead);
      for (var sj = 0; sj < nowChapter.subs.length; sj += 1) {
        book.append(subRow(nowChapter.subs[sj], business, api, story));
      }
    }
    /* 조력자 3인 — 원소·공손찬은 채용(사서), 조조는 6장 텃밭에서 만난 동창으로 합류 */
    var helpers = helperList(business);
    if (helpers.length) {
      var helperHead = el("h4", "nq-sub-head nq-helper-head", "조력자 3인 · 스토리로 합류");
      book.append(helperHead);
      for (var hi = 0; hi < helpers.length; hi += 1) book.append(helperRow(helpers[hi], business, api));
    }
    /* 지난 숙제 — 이전 장에서 아직 못 받은 서브 미션 (2026-12-19).
       장이 넘어가도 여기서 조건을 채워 [받기] 로 받을 수 있다. */
    var pastSubs = [];
    for (var pc = 1; pc < state.chapter; pc += 1) {
      var pastChapter = chapterOf(pc);
      for (var ps = 0; ps < (pastChapter.subs || []).length; ps += 1) {
        if (story.subs.indexOf(pastChapter.subs[ps].id) < 0) pastSubs.push({chapter: pc, sub: pastChapter.subs[ps]});
      }
    }
    if (pastSubs.length) {
      var pastReadyCount = pastSubs.filter(function (row) { return subReady(row.sub, business); }).length;
      var pastHead = el("h4", "nq-sub-head nq-past-head", "지난 숙제 " + pastSubs.length + "개"
        + (pastReadyCount ? " · 받을 수 있는 보상 " + pastReadyCount + "개" : " · 조건을 채우면 받을 수 있어요"));
      pastHead.setAttribute("data-story-past-subs", String(pastSubs.length));
      pastHead.setAttribute("data-story-past-ready", String(pastReadyCount));
      book.append(pastHead);
      for (var pr = 0; pr < pastSubs.length; pr += 1) {
        book.append(subRow(pastSubs[pr].sub, business, api, story, {chapter: pastSubs[pr].chapter, past: true}));
      }
    }
    book.append(el("p", "nq-note", state.chapter + "장을 마치면 " + (state.chapter < NEVER
      ? (state.chapter + 1) + "장이 열립니다." : "스토리가 끝납니다 — 이후는 자유 경영.")));
    if (state.chapter < NEVER) {
      var next = chapterOf(state.chapter + 1);
      var soon = el("div", "nq-chapter nq-story-next");
      soon.append(el("span", "", "다음 · " + next.n + "장 · " + next.title),
        el("span", "", next.quests.length + "항목 · 서브 " + next.subs.length));
      book.append(soon);
    }
    body.append(book);
    return state;
  }

  function questRow(quest, business, api, story) {
    var done = story.cleared.indexOf(quest.id) >= 0;
    var isReady = !done && ready(quest, business);
    var row = el("div", "nq-row nq-story-row" + (done ? " done" : isReady ? " ready" : ""));
    row.setAttribute("data-story-quest", quest.id);
    var desc = el("div");
    desc.append(el("b", "", quest.title));
    if (!done) desc.append(el("p", "", quest.desc));
    var cond = el("small", "", "조건 · " + conditionText(quest, business));
    desc.append(cond);
    desc.append(el("strong", "", (quest.pay > 0 ? "비용 " + won(quest.pay) + " · " : "") + rewardText(quest)));
    row.append(desc);

    var action = el("button", "", done ? "완료" : isReady ? "보상 받기"
      : quest.pay > 0
        ? won(quest.pay) + (quest.cond && quest.cond.kind === "returnMoney" ? " 반환" : " 상환")
        : "바로가기");
    action.type = "button";
    action.setAttribute("data-story-action", quest.id);
    if (done) action.disabled = true;
    if (!done && quest.pay > 0 && !isReady && (Number(business.cash) || 0) < quest.pay) {
      action.disabled = true;
      action.textContent = won(quest.pay) + " 필요";
    }
    if (!done && quest.id === "s9-1" && !isReady) {
      if (!boardGate(business).ok) action.textContent = "지분 25% 필요";
      else if (!sceneSeen(business, 9)) action.textContent = "이사회 장면 보기";
    }
    action.addEventListener("click", function () {
      if (done) return;
      /* 8장 1억 반환 — 버튼을 누르면 은행 화면이 아니라 남화노선이 이 자리에 서서 직접 받는다.
         (2026-12-18 현민 님 "노선이 떠서 직접 반환할 수 있게") */
      if (quest.pay > 0 && quest.cond && quest.cond.kind === "returnMoney"
        && window.SGBGuide && typeof window.SGBGuide.payback === "function") {
        if (window.SGBGuide.payback(quest.id)) {
          if (api && typeof api.refresh === "function") {
            (function waitClosed(tries) {
              if (document.querySelector("#guideDialog[open]") && (tries || 0) < 40) {
                window.setTimeout(function () { waitClosed((tries || 0) + 1); }, 500);
                return;
              }
              api.refresh();
            })(0);
          }
          return;
        }
      }
      if (!isReady && quest.pay <= 0) {
        /* 9장 이사회 — 지분은 찼지만 장면을 아직 안 봤으면 장면부터 띄운다. */
        if (quest.id === "s9-1" && boardGate(business).ok
          && window.SGBGuide && typeof window.SGBGuide.chapterFromStory === "function") {
          if (api && typeof api.close === "function") api.close();
          window.setTimeout(function () { window.SGBGuide.chapterFromStory(9); }, 200);
          return;
        }
        if (api && typeof api.open === "function" && quest.go) api.open(quest.go);
        return;
      }
      var result = claim(quest, business);
      if (!result.ok) {
        if (api && typeof api.notice === "function") {
          api.notice(result.reason === "cash"
            ? "현금이 모자랍니다 · " + won(quest.pay) + " 필요"
            : "조건을 다시 확인해 주세요.");
        }
      } else {
        var extra = "";
        if (result.state.chapter === NEVER && quest.id === "s9-1") extra = "스토리 완결!";
        else if (result.moved) extra = result.state.chapter + "장이 열렸습니다";
        /* 장 전환 직전 경고 — 아직 못 받은 그 장의 서브가 있으면 알린다(지난 숙제에서 계속 받을 수 있다). */
        if (result.moved > 0 && result.unclaimedSubs > 0) {
          extra += (extra ? " · " : "") + result.unclaimedChapter + "장 미션 " + result.unclaimedSubs
            + "개를 아직 못 받았어요 (지난 숙제에서 받을 수 있어요)";
        }
        var notice = result.clearNotice;
        if (typeof window.SGBShowQuestPopup === "function") {
          window.SGBShowQuestPopup({
            badge: "스토리 퀘스트",
            title: quest.title,
            rewards: result.told || "보상 지급 완료",
            extra: extra,
            /* 2026-12-19 — 보상 창을 닫으면 장 완료 화면(그 장의 장면 그림)을 한 번 띄운다. */
            onClose: function () {
              if (notice && notice.show) {
                showChapterClear(business, notice, function () {
                  if (api && typeof api.refresh === "function") api.refresh();
                });
              }
            }
          });
        }
        if (api && typeof api.notice === "function") {
          var text = quest.title + " 완료" + (result.told ? " · " + result.told : "");
          if (extra) text += "  ·  " + extra;
          api.notice(text);
        }
      }
      if (api && typeof api.refresh === "function") api.refresh();
    });
    row.append(action);
    return row;
  }

  function subRow(sub, business, api, story, options) {
    var past = Boolean(options && options.past);
    var pastChapter = options && options.chapter ? options.chapter : sub.chapter;
    var done = story.subs.indexOf(sub.id) >= 0;
    var isReady = !done && subReady(sub, business);
    var row = el("div", "nq-row nq-story-row is-sub" + (past ? " is-past" : "") + (done ? " done" : isReady ? " ready" : ""));
    row.setAttribute("data-story-sub", sub.id);
    if (past) row.setAttribute("data-story-sub-chapter", String(pastChapter));
    var desc = el("div");
    desc.append(el("b", "", (past ? "[" + pastChapter + "장 · 지난 숙제] " : "")
      + (sub.lane ? "[" + sub.lane + "] " : "") + sub.title));
    if (!done) desc.append(el("p", "", sub.desc));
    desc.append(el("small", "", "조건 · " + conditionText(sub, business)));
    desc.append(el("strong", "", rewardText(sub)));
    row.append(desc);

    var action = el("button", "", done ? "완료" : isReady ? (past ? "받기" : "보상 받기") : "바로가기");
    action.type = "button";
    action.setAttribute("data-story-sub-action", sub.id);
    if (done) action.disabled = true;
    action.addEventListener("click", function () {
      if (done) return;
      if (!isReady) {
        if (api && typeof api.open === "function" && sub.go) api.open(sub.go);
        return;
      }
      var result = claimSub(sub, business);
      if (!result.ok) {
        if (api && typeof api.notice === "function") api.notice("조건을 다시 확인해 주세요.");
      } else {
        if (typeof window.SGBShowQuestPopup === "function") {
          window.SGBShowQuestPopup({
            badge: past ? "지난 숙제 · " + pastChapter + "장" : "스토리 서브 미션",
            title: sub.title,
            rewards: result.told || "보상 지급 완료",
          });
        }
        if (api && typeof api.notice === "function") {
          api.notice(sub.title + " 완료" + (result.told ? " · " + result.told : ""));
        }
      }
      if (api && typeof api.refresh === "function") api.refresh();
    });
    row.append(action);
    return row;
  }

  function helperRow(helper, business, api) {
    var isJojo = helper.id === "jojo";
    var row = el("div", "nq-row nq-story-row is-helper is-" + helper.state + (helper.state === "joined" ? " done" : helper.state === "ready" ? " ready" : ""));
    row.setAttribute("data-story-helper", helper.id);
    row.setAttribute("data-helper-state", helper.state);
    var desc = el("div");
    desc.append(el("b", "", helper.title + " · " + helper.name));
    desc.append(el("p", "", helper.chapter + "장 · " + helper.role + " — " + helper.desc));
    if (helper.condText) desc.append(el("small", "", "조건 · " + helper.condText));
    desc.append(el("small", "", helper.stateText));
    desc.append(el("strong", "", (isJojo ? "조조 점장 합류 · " : "") + "경험치 " + helper.exp));
    row.append(desc);
    var action = el("button", "", helper.state === "joined" ? "합류 완료"
      : helper.state === "ready" ? "합류 확인"
      : helper.state === "pending" ? (isJojo ? "텃밭 열기" : "채용하러 가기") : helper.chapter + "장");
    action.type = "button";
    action.setAttribute("data-story-helper-action", helper.id);
    if (helper.state === "joined" || helper.state === "locked") action.disabled = true;
    action.addEventListener("click", function () {
      if (helper.state === "pending") {
        if (api && typeof api.open === "function") api.open(isJojo ? "garden" : "hire");
        return;
      }
      if (helper.state !== "ready") return;
      var result = claimHelper(helper.id, business);
      if (result.ok) {
        if (typeof window.SGBShowQuestPopup === "function") {
          window.SGBShowQuestPopup({
            badge: "조력자 합류",
            heading: isJojo ? "혹시 일할 생각 없냐?" : undefined,
            title: helper.name + " · " + helper.role,
            rewards: result.told || "합류 완료",
            extra: isJojo ? "텃밭에서 만난 고등학교 동창 조조가 점장으로 합류했습니다 — 직원 관리에서 매장에 배치할 수 있어요"
              : "메인에 " + helper.name + "이(가) 등장합니다",
          });
        }
        if (api && typeof api.notice === "function") {
          api.notice(helper.name + " 합류 확인" + (result.told ? " · " + result.told : ""));
        }
      }
      if (api && typeof api.refresh === "function") api.refresh();
    });
    row.append(action);
    return row;
  }

  function subProgressText(sub, business) {
    var cond = sub.cond || {};
    switch (cond.kind) {
      case "check": return checkDone(business, cond.key) ? "1/1" : "0/1";
      case "staffPlaced": return (staffPlacedCount(business) > 0 ? 1 : 0) + "/1";
      case "staffCount": return staffTotal(business) + "/" + (cond.n || 1);
      case "interior": return interiorMax(business) + "/" + (cond.n || 1) + "단계";
      case "managerCount": return managerCount(business) + "/" + (cond.n || 1);
      case "harvest": return harvestDone(business) ? "1/1" : "0/1";
      case "evidence": return cond.id ? (evidenceDone(business, cond.id) ? "1/1" : "0/1")
        : evidenceDoneCount(business) + "/3";
      case "crafted": return craftedCount(business) + "/" + (cond.n || 1);
      case "equipped": return equippedCount(business) + "/" + (cond.n || 1);
      case "model": return modelSigned(business) ? "1/1" : "0/1";
      case "savings": return won(savingsBalance(business)) + "/" + won(cond.n || 0);
      case "stage": return stageHeld(business) ? "1/1" : "0/1";
      case "stakeSteps": return (cond.steps || []).filter(function (s) { return storyOf(business).stakeRecord[String(s)]; }).length + "/" + (cond.steps || []).length;
      case "yupum": return yupumUnlocked(business) + "/" + (cond.n || 1) + "개";
      case "equip": return [1, 2].filter(function (n) { return n <= (cond.n || 1) && yupumEquipped(business, n); }).length + "/" + (cond.n || 1);
      default: return "";
    }
  }

  window.SGBQuestStory = {
    CHAPTERS: CHAPTERS,
    HELPERS: HELPERS,
    BOARD_STAKE: BOARD_STAKE,
    NAMHWA_STAKE: NAMHWA_STAKE,
    mount: mount,
    state: stateOf,
    head: headLine,
    hudSummary: function (business) {
      var st = stateOf(business);
      if (st.chapter >= NEVER && st.inChapter >= st.inChapterTotal && st.subsCleared >= st.subsTotal) {
        return { chapter: 9, title: "스토리 완결", items: [] };
      }
      var ch = chapterOf(st.chapter);
      var story = storyOf(business);
      var items = [];
      for (var i = 0; i < ch.quests.length; i += 1) {
        var q = ch.quests[i];
        var done = story ? story.cleared.indexOf(q.id) >= 0 : false;
        var c = q.cond || {}, prog = "";
        if (c.kind === "stores") prog = openStores(business) + "/" + (c.n || 1);
        else if (c.kind === "managers") prog = (Array.isArray(business.employees) ? business.employees.length : 0) + "/" + (c.n || 1);
        else if (c.kind === "assigned") prog = floorsOf(business).filter(function (f) { return f && f.manager; }).length + "/" + (c.n || 1);
        else if (c.kind === "staff") prog = staffPlacedTotal(business) + "/" + (c.n || 1);
        else if (c.kind === "lots") prog = lotsOwned(business) + "/" + (c.n || 1);
        else if (c.kind === "yupum") prog = yupumUnlocked(business) + "/" + (c.n || 1);
        else if (c.kind === "equip") prog = [1, 2].filter(function (n) { return yupumEquipped(business, n); }).length + "/" + (c.n || 1);
        else if (c.kind === "stocks") prog = namhwaShares(business).toLocaleString("ko-KR") + "주";
        else if (c.kind === "stake") prog = namhwaStake(business).toFixed(1) + "%/" + (c.n || 1) + "%";
        else if (c.kind === "revenue") prog = won(Number(business.revenue) || 0) + "/" + won(c.n || 0);
        else if (c.kind === "debt") prog = (story && story.debtPaid ? "1/1" : "0/1");
        else if (c.kind === "returnMoney") prog = (story && story.moneyReturned ? "1/1" : "0/1");
        else if (c.kind === "evidence") prog = c.id ? (evidenceDone(business, c.id) ? "1/1" : "0/1")
          : evidenceDoneCount(business) + "/" + (c.n || 1);
        items.push({ id: q.id, text: q.title + (!done && prog ? " " + prog : ""), ready: done || ready(q, business) });
      }
      for (var j = 0; j < (ch.subs || []).length; j += 1) {
        var sb = ch.subs[j];
        var subDone = Boolean(story && story.subs.indexOf(sb.id) >= 0);
        var p = subProgressText(sb, business);
        items.push({ id: sb.id, text: sb.title + (!subDone && p ? " " + p : ""), ready: subDone || subReady(sb, business), sub: true });
      }
      return { chapter: ch.n, title: ch.title, items: items };
    },
    hasReady: hasReady,
    readyList: function (business) {
      var story = storyOf(business);
      if (!story) return [];
      var ch = chapterOf(story.chapter);
      var out = [];
      for (var i = 0; i < ch.quests.length; i += 1) {
        (function (q) {
          if ((q.pay > 0 && !condOk(q, business)) || !ready(q, business)) return;
          out.push({
            key: "story:" + q.id,
            kind: "story",
            id: q.id,
            badge: "스토리 퀘스트 · " + ch.n + "장",
            title: q.title,
            go: q.go || "",
            reward: rewardText(q) || "보상 지급",
            claim: function (b) { return claim(q, b); }
          });
        })(ch.quests[i]);
      }
      for (var j = 0; j < (ch.subs || []).length; j += 1) {
        (function (sb) {
          if (!subReady(sb, business)) return;
          out.push({
            key: "sub:" + sb.id,
            kind: "sub",
            id: sb.id,
            badge: "스토리 서브 미션 · " + ch.n + "장",
            title: sb.title,
            go: sb.go || "",
            reward: rewardText(sb) || "보상 지급",
            claim: function (b) { return claimSub(sb, b); }
          });
        })(ch.subs[j]);
      }
      /* 지난 숙제 — 이전 장에서 못 받은 서브 중 지금 조건이 챤 것(2026-12-19). */
      for (var pc = 0; pc < CHAPTERS.length; pc += 1) {
        var pastCh = CHAPTERS[pc];
        if (pastCh.n >= story.chapter) continue;
        for (var pj = 0; pj < (pastCh.subs || []).length; pj += 1) {
          (function (sb, pn) {
            if (!subReady(sb, business)) return;
            out.push({
              key: "pastesub:" + sb.id,
              kind: "sub",
              id: sb.id,
              badge: "지난 숙제 · " + pn + "장",
              title: sb.title,
              go: sb.go || "",
              reward: rewardText(sb) || "보상 지급",
              claim: function (b) { return claimSub(sb, b); }
            });
          })(pastCh.subs[pj], pastCh.n);
        }
      }
      var helpers = helperList(business);
      for (var k = 0; k < helpers.length; k += 1) {
        (function (h) {
          if (h.state !== "ready") return;
          var jojo = h.id === "jojo";
          out.push({
            key: "helper:" + h.id,
            kind: "helper",
            id: h.id,
            badge: jojo ? "조력자 합류 · " + h.chapter + "장" : "조력자 합류",
            heading: jojo ? "혹시 일할 생각 없냐?" : "",
            title: jojo ? "조조 합류 확인 — 텃밭에서 만난 고등학교 동창" : h.name + " 합류 확인",
            reward: (jojo ? "조조 점장 합류 · " : "") + "경험치 " + h.exp,
            claim: function (b) { return claimHelper(h.id, b); }
          });
        })(helpers[k]);
      }
      return out;
    },
    guideFor: function (n) { return chapterOf(Math.floor(Number(n) || 1)).guide || "원소"; },
    presentation: presentation,
    sceneSeen: sceneSeen,
    boardGate: boardGate,
    evidenceDone: evidenceDone,
    helpers: helperList,
    helperState: function (business) { return helperList(business); },
    /* 조조 조력자 퀘스트(6장)의 텃밭 조건 상태 — management.js 의 칸값 분기·칸 구매 카드가 읽는다. */
    gardenJojoState: gardenJojoState,
    /* 장 완료 화면 — 자동 완료 팝업(management.js SGBCheckAutoQuest)이 닢힌 뒤 이어 띄운다. */
    showChapterClear: showChapterClear,
    offerAfterClear: offerAfterClear,
    markClearSeen: markClearSeen,
    clearSeen: function (business, n) { return clearSeenOf(business, n); },
    claimHelper: claimHelper,
    payQuestInfo: payQuestInfo,
    claimSub: function (id, business) {
      var rows = allSubs();
      for (var i = 0; i < rows.length; i += 1) {
        if (rows[i].sub.id === id) return claimSub(rows[i].sub, business);
      }
      return {ok: false, reason: "unknown"};
    },
    subReady: subReady,
    /* 점검용 — 항목 하나를 강제로 클리어(보상 포함). business 를 넘겨야 한다. */
    claim: function (id, business) {
      var rows = allQuests();
      for (var i = 0; i < rows.length; i += 1) {
        if (rows[i].quest.id === id) return claim(rows[i].quest, business);
      }
      return {ok: false, reason: "unknown"};
    },
  };
})();
