/* =========================================================================
   메인 스토리 퀘스트 — 9장 · 14항목 (2026-12-16 현민 님)
   -------------------------------------------------------------------------
   현민 님:
     "총 10장으로 구분돼 있지, 14개" → "혹시 9장으로 좀 줄여줄 수 있을까?
      9장에서 마무리되는 걸로" → "스토리가 너무 길면 또 길어질 거 아니야"
     "너가 대충 만들어 줄래, 이따? 이따가 내가 확인해 줄게"
   기준 문서: 노션 「삼국지 건물주 — 메인 게임 시나리오」
     (`437d9336-03d5-810f-b84a-f81b2bc01702`, 2026-12-15 20:30 판)
     · 그 문서의 진행표는 7구간(프롤로그 · 초반 · 성장 · 중반 · 반전 · 후반 · 최종)이고
       항목을 낱개로 세면 17개, 조력자 3인 합류(이름·조건 '미정')를 빼면 14개다.
     · 9장 구성은 그 7구간에서 **항목이 가장 많은 초반(4) · 성장(4)을 둘로 나눠** 만든 것이다.
       아래 CHAPTERS 표가 그 대응을 그대로 담고 있으니, 나중에 장을 바꾸려면 이 표만 고치면 된다.
   -------------------------------------------------------------------------
   설계 원칙 (현민 님 "길면 안 된다")
     · 한 장은 1~2항목, 조건은 플레이 초반에 실제로 닿는 행동만 쓴다
       (개업 · 점장 채용·배치 · 직원 · 첫 매출 · 부지 · 두 번째 매장 · 상환).
     · **지금 장의 항목만 판정한다.** 앞 장은 저장된 cleared 목록으로만 표시하고,
       지나온 조건을 뒤늦게 다시 훑어 한꺼번에 클리어되는 일이 없다
       (오래 플레이한 저장본으로 시작해도 장마다 하나씩 넘어간다).
     · 보상은 기존 통로만 쓴다 — SGBPlayer.addExp(값,"quest") · SGBYupum.unlock(1~3) ·
       SGBStory.unlock("장보"|"장량") · SGBStory.setNamhwaDark(true) · SGBStory.say("reversal"|
       "returnMoney"|"takeover") · SGBInvest.setGoalVisible(true).
   저장: business.story 한 칸을 그대로 넓혀 쓴다(story.js 와 같은 객체).
     business.story = {
       namhwaDark, unlocked[],          ← story.js 가 쓰는 값 (건드리지 않는다)
       chapter: 1~9,                    ← 지금 장
       cleared: ["s1-1", ...],          ← 보상까지 받은 항목 id
       debtPaid: false,                 ← 5장 · 아버지의 빚 1억을 갚았는지
       moneyReturned: false,            ← 8장 · 남화노선의 1억을 돌려줬는지
     }
   화면: 새 패널을 만들지 않고 기존 퀘스트 패널(왼쪽 `퀘스트`)에 '스토리' 탭 하나를 더한다.
        management.js renderQuests 가 SGBQuestStory.mount(body, api) 로 이 파일을 부른다.
     → 2026-12-17 현민 님 "스토리를 퀘스트 밖으로 따로 빼서 왼쪽 첫 번째에":
        퀘스트 창의 탭을 없애고, 왼쪽 첫 버튼(`스토리`)이 여는 전용 창
        (management.js renderStory)이 SGBQuestStory.mount(body, api) 로 부른다.
        이 파일 안의 판정·보상·저장은 그대로다.
   ========================================================================= */
(function () {
  "use strict";

  var NEVER = 9;                       /* 마지막 장 번호 */
  var DEBT = 100000000;                /* 아버지의 빚 1억 · 5장에서 갚는다 */
  var SUPPORT = 100000000;             /* 남화노선의 지원금 1억 · 8장에서 돌려준다 */
  var NAMHWA_STAKE = 50;               /* 최종 목표 — 남화 그룹 지분 50% */

  /* ── 9장 × 14항목 ─────────────────────────────────────────────────────────
     quest = {
       id, title, desc,
       cond: {kind, n}      판정 조건(아래 condOk 참고)
       pay:  원            누르면 현금에서 빠지는 돈(상환·반환). 없으면 0
       cash / exp / coin   보상
       yupum                유품 발견 번호
       unlock               해금할 스토리 캐릭터 이름
       dark / say           흑화 전환 · 스토리 대사 키(guide.js)
       go                   '바로가기'가 여는 패널
       memo                 이 항목에 붙는 한 줄(사용자 확인이 필요한 곳에 쓴다)
     }
     ─────────────────────────────────────────────────────────────────────── */
  /* 2026-12-18 — 장마다 그 장의 스토리를 들려주고 퀘스트를 주는 인물(guide)과
     스토리 장면(scene: {title, lines})을 붙였다. 순서는
       남화노선 → 장각 → 서하 → 장보 → 장량 (1~5장) → 다시 남화노선 → 장각 → 장보 → 장량.
     장이 넘어갈 때(claim → advance) guide.js 의 offerChapter 가 그 장의 인물을 화면에 세우고
     '스토리 받기 / 나중에 미루기' → 스토리 장면 → 이 장의 퀘스트 제시 로 이어진다.
     (흑화는 7장 s7-1 에서 일어나므로 그 뒤 8·9장은 흑화 규칙에 따라 스토리 장면이 뜨지 않는다.) */
  var CHAPTERS = [
    {
      n: 1, title: "아버지의 유산", guide: "남화노선",
      from: "프롤로그", line: "남화노선이 놓고 간 1억과 아버지의 건물. 닫힌 1층에 다시 불을 켠다.",
      scene: { title: "아버지의 유산", lines: [
        "남화노선이 놓고 간 1억과 아버지의 건물. 닫힌 1층에 다시 불을 켠다.",
        "남화노선은 그 불빛을 멀리서 오래 바라보았다. 기대와, 지우지 못한 미안함이 함께 스쳐 지나갔다.",
      ] },
      quests: [
        { id: "s1-1", title: "1호점의 불", go: "bld",
          desc: "건물 관리에서 1층 미분양 자리를 골라 업종을 정하고 개업한다.",
          cond: {kind: "stores", n: 1}, cash: 300000, exp: 200 },
      ],
    },
    {
      n: 2, title: "사람을 세우다", guide: "장각",
      from: "초반 ①", line: "가게는 혼자 돌아가지 않는다. 아버지의 옛 거래처가 사람을 보낸다.",
      scene: { title: "사람을 세우다", lines: [
        "가게는 혼자 돌아가지 않는다. 아버지의 옛 거래처가 사람을 보낸다.",
        "사람을 보낸 것은 남화막걸리의 핵심 임원 장각이었다. 그는 정중하게 웃으면서도, 장부 냄새가 나는 서류 가방을 놓지 않았다.",
      ] },
      quests: [
        { id: "s2-1", title: "점장 한 사람", go: "hire",
          desc: "점장 채용에서 장수 한 명을 모신다.",
          cond: {kind: "managers", n: 1}, cash: 300000, exp: 200 },
        { id: "s2-2", title: "가게를 맡기다", go: "staff",
          desc: "직원 관리에서 영업 중인 층의 점장 자리에 그를 앉힌다.",
          cond: {kind: "assigned"}, coin: {kind: "manager", n: 1}, exp: 250 },
      ],
    },
    {
      n: 3, title: "손님과 일손", guide: "서하",
      from: "초반 ②", line: "첫 매출이 찍히면, 그 돈으로 사람을 더 들인다.",
      scene: { title: "손님과 일손", lines: [
        "첫 매출이 찍히면, 그 돈으로 사람을 더 들인다.",
        "그날 저녁, 첫 알바로 들어온 서하가 가게 앞에 잠깐 모습을 비췄다.",
        "아버지 이야기가 나오자, 서하는 슬쩍 화제를 돌렸다.",
      ] },
      quests: [
        { id: "s3-1", title: "함께 일할 사람", go: "staffHire",
          desc: "직원 채용에서 직원이나 알바 한 명을 데려온다.",
          cond: {kind: "staff", n: 1}, coin: {kind: "staff", n: 1}, exp: 250 },
        { id: "s3-2", title: "첫 매출", go: "revenue",
          desc: "점장을 앉힌 매장에 매출이 들어오게 한다.",
          cond: {kind: "revenue", n: 1}, cash: 500000, exp: 250 },
      ],
    },
    {
      n: 4, title: "자리를 넓히다", guide: "장보",
      from: "성장 ①", line: "건물 옆 빈터까지 손에 넣는다. 아버지가 마지막까지 보던 자리다.",
      scene: { title: "자리를 넓히다", lines: [
        "건물 옆 빈터까지 손에 넣는다. 아버지가 마지막까지 보던 자리다.",
        "남화막걸리 영업·현장 관리 이사 장보가 현장을 한 바퀴 돌더니, 낡은 창고 자리를 발끝으로 가리켰다.",
      ] },
      quests: [
        { id: "s4-1", title: "옆 부지 매입", go: "estate",
          desc: "부동산에서 건물 옆 부지를 한 칸 산다.",
          cond: {kind: "lots", n: 1}, cash: 500000, exp: 300 },
        { id: "s4-2", title: "두 번째 매장", go: "bld",
          desc: "영업 중인 매장을 두 곳으로 늘린다.",
          cond: {kind: "stores", n: 2}, coin: {kind: "manager", n: 1}, exp: 300 },
      ],
    },
    {
      n: 5, title: "아버지의 빚", guide: "장량",
      from: "성장 ②", line: "빚 1억. 갚고 나면 이 건물은 온전히 내 것이 된다.",
      scene: { title: "아버지의 빚", lines: [
        "빚 1억. 갚고 나면 이 건물은 온전히 내 것이 된다.",
        "남화막걸리 자금·회계 이사 장량은 장부를 넘기다가, 숫자 한 줄에서 손을 멈췄다.",
        "'이 빚, 기록이 두 군데 다릅니다. 어느 쪽이 진짜인지는 아직 말하지 않겠습니다.'",
      ] },
      quests: [
        { id: "s5-1", title: "1억 상환", go: "bank", pay: DEBT,
          desc: "아버지가 남긴 빚 1억을 갚는다. 현금 1억이 있어야 한다.",
          cond: {kind: "debt"}, exp: 400,
          memo: "게임에 '아버지의 빚'이 아직 없다 — 지금은 현금 1억을 내는 것으로 처리(수치·방식 확인 필요)" },
      ],
    },
    {
      n: 6, title: "아버지의 유품", guide: "남화노선",
      from: "중반", line: "옛 사무실 책상 서랍에서, 아버지가 남긴 것이 나온다.",
      scene: { title: "아버지의 유품", lines: [
        "옛 사무실 책상 서랍에서, 아버지가 남긴 것이 나온다.",
        "남화노선은 낡은 수첩과 창업 계약서를 보더니 잠시 눈을 내리깠다.",
        "'아버지가…… 이런 걸 남기셨나.' 그 목소리에는 안도와 두려움이 함께 섞여 있었다.",
      ] },
      quests: [
        { id: "s6-1", title: "낡은 수첩", go: "owner-profile",
          desc: "옛 사무실에서 아버지의 낡은 수첩을 찾는다. (누적 매출 100만)",
          cond: {kind: "revenue", n: 1000000}, yupum: 1, exp: 500 },
        { id: "s6-2", title: "창업 계약서", go: "owner-profile",
          desc: "수첩을 영물 칸에 장착해 조사하면, 옛 직원이 창업 계약서를 건넨다.",
          cond: {kind: "equip", n: 1}, yupum: 2, exp: 500 },
      ],
    },
    {
      n: 7, title: "배신의 진실", guide: "장각",
      from: "반전", line: "계약서와 수첩이 어긋난다. 마지막 녹음기에서 그 목소리가 나온다.",
      scene: { title: "배신의 진실", lines: [
        "계약서와 수첩이 어긋난다. 마지막 녹음기에서 그 목소리가 나온다.",
        "장각은 처음으로 웃지 않았다. '오래된 금고는…… 아직 그대로일 겁니다.'",
        "그 말이, 아버지가 남긴 마지막 물건을 찾아야 할 이유가 되었다.",
        "녹음기를 듣고 난 뒤, 서하는 조용히 입을 열었다. '장각은…… 내 아버지야.'",
      ] },
      quests: [
        { id: "s7-1", title: "마지막 녹음기", go: "owner-profile",
          desc: "계약서를 장착해 조사한다. 녹음기에서 남화노선과 장각의 대화가 흘러나온다.",
          cond: {kind: "equip", n: 2}, yupum: 3, dark: true, say: "reversal", exp: 700,
          memo: "흑화 반전 = 여기(7장). 시나리오상 뒤쪽 장에 두었고 '반전은 뒤에서 오자'에 맞춘 자리" },
      ],
    },
    {
      n: 8, title: "반환과 복수", guide: "장보",
      from: "후반", line: "받은 1억을 돌려주고, 은행에서 남화 그룹 주식을 산다.",
      scene: { title: "반환과 복수", lines: [
        "받은 1억을 돌려주고, 은행에서 남화 그룹 주식을 산다.",
        "장보는 현장 직원들의 이야기를 모으기 시작했다. 회사 안의 공기가 조금씩 달라지고 있었다.",
      ] },
      quests: [
        { id: "s8-1", title: "1억 반환", go: "bank", pay: SUPPORT, say: "returnMoney",
          desc: "남화노선이 주었던 1억을 돌려준다. 현금 1억이 있어야 한다.",
          cond: {kind: "returnMoney"}, goal: true, exp: 800,
          memo: "반환 뒤 은행 투자 칸의 '남화 50%' 목표 문구가 열린다(SGBInvest.setGoalVisible)" },
        { id: "s8-2", title: "첫 주식 매입", go: "bank",
          desc: "은행 아래 투자에서 막걸리 주식을 한 주라도 산다.",
          cond: {kind: "stocks", n: 1}, unlock: "장보", exp: 800,
          memo: "장보 해금을 '첫 조력자 배치' 자리에 둔 것 — 시나리오의 조력자 3인이 미정이라" },
      ],
    },
    {
      n: 9, title: "회사 장악", guide: "장량",
      from: "최종", line: "지분 50%. 회장 자리에서 남화노선이 일어선다.",
      scene: { title: "회사 장악", lines: [
        "지분 50%. 회장 자리에서 남화노선이 일어선다.",
        "장량은 장부를 덮으며 말했다. '이제 남은 숫자는, 사장님 쪽이더군요.'",
      ] },
      quests: [
        { id: "s9-1", title: "회사 장악", go: "bank", say: "takeover",
          desc: "남화 그룹 지분 50%를 넘긴다.",
          cond: {kind: "stake", n: NAMHWA_STAKE}, unlock: "장량", exp: 1500,
          memo: "장량 해금 = 이 장. 시나리오의 '직원 대부분을 조력자로'는 아직 판정하지 않는다" },
      ],
    },
  ];

  /* 장 번호를 항목마다 붙여 둔다 — claim 이 '지금 장의 항목인가'를 이 값으로 본다. */
  for (var ci = 0; ci < CHAPTERS.length; ci += 1) {
    for (var qi = 0; qi < CHAPTERS[ci].quests.length; qi += 1) {
      var q = CHAPTERS[ci].quests[qi];
      q.chapter = CHAPTERS[ci].n;
      q.pay = Math.max(0, Math.floor(Number(q.pay) || 0));   /* 없으면 0 — 비용 없는 항목 */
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

  function chapterOf(number) {
    for (var i = 0; i < CHAPTERS.length; i += 1) if (CHAPTERS[i].n === number) return CHAPTERS[i];
    return CHAPTERS[CHAPTERS.length - 1];
  }

  /* ── 조건 판정 ────────────────────────────────────────────────────────────
     여기 있는 kind 만 쓴다. 새 판정이 필요하면 condOk 에 한 줄을 더하고
     그 kind 를 쓰는 항목의 memo 에 '새 판정'이라고 적는다. */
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
    return count + named;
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
  function namhwaStake(business) {
    /* invest.js 가 계산한 지분율을 그대로 읽는다(총발행주식수는 그 파일이 정한다). */
    if (!window.SGBInvest || typeof window.SGBInvest.state !== "function") return 0;
    try {
      var state = window.SGBInvest.state(business);
      var rows = (state && state.rows) || [];
      for (var i = 0; i < rows.length; i += 1) {
        if (rows[i] && rows[i].id === "namhwa") return Number(rows[i].stake) || 0;
      }
    } catch (error) { return 0; }
    return 0;
  }

  function condOk(quest, business) {
    var cond = quest.cond || {};
    var story = storyOf(business);
    switch (cond.kind) {
      case "stores": return openStores(business) >= (cond.n || 1);
      case "managers": return Array.isArray(business.employees) ? business.employees.length >= (cond.n || 1) : false;
      case "assigned": return floorsOf(business).some(function (floor) { return Boolean(floor && floor.manager); });
      case "staff": return staffTotal(business) >= (cond.n || 1);
      case "revenue": return (Number(business.revenue) || 0) >= (cond.n || 1);
      case "lots": return lotsOwned(business) >= (cond.n || 1);
      case "debt": return Boolean(story && story.debtPaid);
      case "returnMoney": return Boolean(story && story.moneyReturned);
      case "yupum": return yupumUnlocked(business) >= (cond.n || 1);
      case "equip":
        for (var i = 1; i <= (cond.n || 1); i += 1) if (!yupumEquipped(business, i)) return false;
        return yupumUnlocked(business) >= (cond.n || 1);
      case "stocks": return anyShares(business) >= (cond.n || 1);
      case "stake": return namhwaStake(business) >= (cond.n || 1);
      default: return false;
    }
  }

  /* 지금 장의 항목이고, 아직 보상받지 않았고, 조건이 찼는가. */
  function ready(quest, business) {
    var story = storyOf(business);
    if (!story || story.cleared.indexOf(quest.id) >= 0) return false;
    return condOk(quest, business);
  }

  function conditionText(quest, business) {
    var cond = quest.cond || {};
    var now = "";
    switch (cond.kind) {
      case "stores": now = "지금 " + openStores(business) + "곳"; break;
      case "managers": now = "지금 " + (Array.isArray(business.employees) ? business.employees.length : 0) + "명"; break;
      case "assigned": now = "지금 " + floorsOf(business).filter(function (f) { return f && f.manager; }).length + "곳"; break;
      case "staff": now = "지금 " + staffTotal(business) + "명"; break;
      case "revenue": now = "누적 " + won(Number(business.revenue) || 0); break;
      case "lots": now = "지금 " + lotsOwned(business) + "칸"; break;
      case "yupum": now = "발견 " + yupumUnlocked(business) + "개"; break;
      case "equip": now = "장착 " + [1, 2].filter(function (n) { return yupumEquipped(business, n); }).length + "/" + (cond.n || 1); break;
      case "stocks": now = "보유 " + anyShares(business) + "주"; break;
      case "stake": now = "지분 " + namhwaStake(business).toFixed(1) + "%"; break;
      case "debt": now = storyOf(business).debtPaid ? "상환 완료" : "현금 1억 필요"; break;
      case "returnMoney": now = storyOf(business).moneyReturned ? "반환 완료" : "현금 1억 필요"; break;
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
    if (quest.say === "returnMoney") parts.push("1억 반환 장면");
    if (quest.say === "takeover") parts.push("회사 장악 장면");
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
    var cleared = total.filter(function (row) { return story.cleared.indexOf(row.quest.id) >= 0; }).length;
    var inChapter = chapter.quests.filter(function (quest) { return story.cleared.indexOf(quest.id) >= 0; }).length;
    return {
      chapter: story.chapter, chapters: CHAPTERS.length,
      title: chapter.title, from: chapter.from, line: chapter.line,
      cleared: cleared, total: total.length,
      inChapter: inChapter, inChapterTotal: chapter.quests.length,
      debtPaid: story.debtPaid, moneyReturned: story.moneyReturned,
      namhwaDark: Boolean(story.namhwaDark), unlocked: (story.unlocked || []).slice(),
    };
  }

  /* ── 스토리 인물에게 장을 넘겨주는 자료 (2026-12-18) ─────────────────────
     guide.js 의 스토리 제안·장면·퀘스트 제시가 이 함수 하나로 CHAPTERS 를 그대로 읽는다.
     장 정의를 두 군데 붙여 쓰지 않기 위한 통로다. */
  function presentation(n, business) {
    var ch = chapterOf(Math.floor(Number(n) || 1));
    var story = storyOf(business);
    var guideName = ch.guide || "남화노선";
    var scene = ch.scene && Array.isArray(ch.scene.lines) && ch.scene.lines.length
      ? { title: ch.scene.title || ch.title, lines: ch.scene.lines.slice() }
      : { title: ch.title, lines: [ch.line] };
    return {
      n: ch.n, title: ch.title, from: ch.from, line: ch.line,
      guide: guideName, scene: scene,
      quests: ch.quests.map(function (q) {
        return {
          id: q.id, title: q.title, desc: q.desc,
          cond: "조건 · " + conditionText(q, business),
          reward: rewardText(q),
          pay: q.pay || 0,
          cleared: story ? story.cleared.indexOf(q.id) >= 0 : false,
        };
      }),
    };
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
    return chapter.quests.some(function (quest) { return ready(quest, business); });
  }

  function claim(quest, business) {
    var story = storyOf(business);
    if (!story) return {ok: false, reason: "none"};
    if (story.cleared.indexOf(quest.id) >= 0) return {ok: false, reason: "done"};
    if (quest.chapter !== story.chapter) return {ok: false, reason: "chapter"};
    /* 상환·반환 — 누르는 순간 현금이 빠지고 깃발이 선다. 현금이 모자라면 아무것도 하지 않는다. */
    if (quest.pay > 0) {
      if ((Number(business.cash) || 0) < quest.pay) return {ok: false, reason: "cash"};
      business.cash = (Number(business.cash) || 0) - quest.pay;
      if (quest.cond.kind === "debt") story.debtPaid = true;
      if (quest.cond.kind === "returnMoney") story.moneyReturned = true;
    } else if (!condOk(quest, business)) {
      return {ok: false, reason: "cond"};
    }
    story.cleared.push(quest.id);
    var told = applyReward(quest, business);
    var moved = advance(business);
    /* 장이 넘어갔으면 그 장의 인물이 화면에 서서 스토리 장면→스토리 퀘스트를 준다(2026-12-18).
       흑화 뒤에는 guide.js 가 offerChapter 를 무시한다. */
    if (moved > 0 && window.SGBGuide && typeof window.SGBGuide.offerChapter === "function") {
      window.SGBGuide.offerChapter(story.chapter);
    }
    return {ok: true, told: told, moved: moved, state: stateOf(business)};
  }

  /* ── 화면 — 기존 퀘스트 패널 안에 그린다(nq-* 클래스 재사용) ───────────── */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function mount(body, api) {
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    if (!business) return null;
    var story = storyOf(business);
    var state = stateOf(business);
    /* 반전 뒤(1억 반환)에는 은행 투자 칸의 '남화 50%' 목표 문구를 켜 둔다.
       invest.js 의 GOAL 은 저장값이 아니라서 새로고침하면 꺼진다 — 스토리 저장값을 보고 다시 켠다. */
    if (story.moneyReturned && window.SGBInvest && typeof window.SGBInvest.setGoalVisible === "function") {
      window.SGBInvest.setGoalVisible(true);
    }
    var book = el("section", "nq-book nq-story");
    book.setAttribute("data-story-book", "1");

    /* 머리 — 지금 장과 전체 진행 */
    var head = el("div", "nq-head");
    var face = el("img");
    face.src = story.namhwaDark ? "assets/guide/남화노선_흑화.webp" : "assets/guide/남화노선.webp";
    face.alt = "남화노선";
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

    /* 지난 장 — 목록을 늘어놓지 않고 한 줄로 접는다(다시 판정하지 않는다).
       장이 넘어갈수록 화면이 길어지면 지금 장을 보기 어려워서, 지난 몫은 한 줄로만 남긴다. */
    if (state.chapter > 1) {
      var past = el("div", "nq-row done nq-story-past");
      var pastDesc = el("div");
      pastDesc.append(el("b", "", "✓ 지난 " + (state.chapter - 1) + "장 완료"),
        el("small", "", "항목 " + state.cleared + "개 · " + chapterOf(state.chapter - 1).title + "까지"));
      past.append(pastDesc, el("span", "", ""));
      book.append(past);
    }
    /* 지금 장 — 장 제목은 머리에 있으므로 항목 줄만 붙인다 */
    var nowChapter = chapterOf(state.chapter);
    for (var j = 0; j < nowChapter.quests.length; j += 1) {
      book.append(questRow(nowChapter.quests[j], business, api, story));
    }
    book.append(el("p", "nq-note", state.chapter + "장을 마치면 " + (state.chapter < NEVER
      ? (state.chapter + 1) + "장이 열립니다." : "스토리가 끝납니다 — 이후는 자유 경영.")));
    /* 다음 장 예고 — 지금 장 뒤의 한 장만 */
    if (state.chapter < NEVER) {
      var next = chapterOf(state.chapter + 1);
      var soon = el("div", "nq-chapter nq-story-next");
      soon.append(el("span", "", "다음 · " + next.n + "장 · " + next.title), el("span", "", next.quests.length + "항목"));
      book.append(soon);
    }
    body.append(book);
    /* 미뤄 둔 스토리가 있으면 스토리 창을 열 때 그 인물이 다시 나타나 제안한다(2026-12-18).
       이 창은 management.js renderStory 가 열 때마다 mount 한다 — 같은 창을 다시 열면 다시 묻는다. */
    if (window.setTimeout) {
      window.setTimeout(function () {
        if (window.SGBGuide && typeof window.SGBGuide.reofferPending === "function") {
          window.SGBGuide.reofferPending();
        }
      }, 320);
    }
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

    var action = el("button", "", done ? "완료" : quest.pay > 0 ? (quest.pay === DEBT ? "1억 상환" : "1억 반환") : isReady ? "보상 받기" : "바로가기");
    action.type = "button";
    action.setAttribute("data-story-action", quest.id);
    if (done) action.disabled = true;
    /* 상환·반환은 현금이 있어야 누를 수 있다 — 없으면 흐리게 두고 금액을 알려 준다. */
    if (!done && quest.pay > 0 && (Number(business.cash) || 0) < quest.pay) {
      action.disabled = true;
      action.textContent = won(quest.pay) + " 필요";
    }
    action.addEventListener("click", function () {
      if (done) return;
      if (!isReady && quest.pay <= 0) {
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
        if (typeof window.SGBShowQuestPopup === "function") {
          window.SGBShowQuestPopup({
            badge: "스토리 퀘스트",
            title: quest.title,
            rewards: result.told || "보상 지급 완료",
            extra: extra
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

  window.SGBQuestStory = {
    CHAPTERS: CHAPTERS,
    mount: mount,
    state: stateOf,
    head: headLine,
    /* 2026-12-18 현민 님 — 메뉴 접힐 때 메인 화면에 작고 투명하게 띄울 간략 진행(예: 매장 개업 0/1) */
    hudSummary: function (business) {
      var st = stateOf(business);
      if (st.chapter >= NEVER) return { chapter: 9, title: "스토리 완결", items: [] };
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
        else if (c.kind === "staff") prog = staffTotal(business) + "/" + (c.n || 1);
        else if (c.kind === "lots") prog = lotsOwned(business) + "/" + (c.n || 1);
        else if (c.kind === "yupum") prog = yupumUnlocked(business) + "/" + (c.n || 1);
        else if (c.kind === "equip") prog = [1, 2].filter(function (n) { return yupumEquipped(business, n); }).length + "/" + (c.n || 1);
        else if (c.kind === "stocks") prog = (anyShares(business) > 0 ? 1 : 0) + "/1";
        else if (c.kind === "stake") prog = Math.floor(namhwaStake(business)) + "%/" + (c.n || 1) + "%";
        else if (c.kind === "revenue") prog = won(Number(business.revenue) || 0) + "/" + won(c.n || 0);
        else if (c.kind === "debt") prog = (story && story.debtPaid ? "1/1" : "0/1");
        else if (c.kind === "returnMoney") prog = (story && story.moneyReturned ? "1/1" : "0/1");
        items.push({ id: q.id, text: q.title + (!done && prog ? " " + prog : ""), ready: done || ready(q, business) });
      }
      return { chapter: ch.n, title: ch.title, items: items };
    },
    hasReady: hasReady,
    /* guide.js 가 장의 인물·장면·퀘스트 목록을 그대로 읽는 통로 */
    guideFor: function (n) { return chapterOf(Math.floor(Number(n) || 1)).guide || "남화노선"; },
    presentation: presentation,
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
