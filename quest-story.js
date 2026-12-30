/* =========================================================================
   메인 스토리 퀘스트 — 13장 · 메인 91 · 서브 39 · 서브서브(미니 스토리) 80 (2026-12-26)
   13장 재편: 5장 가게의 하루 복원 · 6장 반갑지 않은 손님 · 7~13장 순연 (ch13-1226)
   -------------------------------------------------------------------------
   기준 문서: /workspace/downloads/story-12ch-50-blueprint.md
     (12챕터 확장 기획안 + 부록 2026-12-20 최종 확정 — 챕터 클리어 점장 뽑기권 12장,
      메인 중간 직원 뽑기권 10장, 서브/서브서브 뽑기권 0장, M50 남화노선 합류 + 시즌 2 예고)
   · 13장: 1 아버지의 유산 · 2 첫 개업 · 3 건물의 부활 · 4 이러다 부자 되겠어 ·
          5 가게의 하루 · 6 반갑지 않은 손님 · 7 은행 대출 상환 · 8 깊어지는 의심 · 9 동네 잔치 ·
          10 배신의 진실 · 11 선전포고 · 12 최대주주 · 13 마지막 이사회
   · 메인 91개 — 장별 7개(13장 × 7) · 2026-12-21 현민 님 "퀘스트를 챕터당 7개로"
     · 장마다 챕터 클리어 보상: 점장 뽑기권 1장(clearReward) → 13장
     · 메인 중간 직원 뽑기권 — s2-3·s4-3·s3-7·s5-2·s6-2·s7-3·s9-4·s11-1·s12-1·s13-1·s13-3
     · M50(s13-5) = 경험치 1,500 + 남화노선 합류(join) + 시즌 1 엔딩/시즌 2 예고(ending)
   · 서브 39개(장당 3) — 라벨 [건물 경영 · 직원 육성 · 기록과 자산]
   · 서브서브 80개 — 1~4장 서브당 1([안내]) · 5~8장 서브당 2([안내]·[후일담]) · 9~13장 서브당 3([안내]·[후일담]·[후일담])
     (2026-12-24 현민 님 — 10장 b10-3b 「아버지의 금고」가 10장 진입 장면 「배신의 진실」과 같은 대사라 삭제. 10장 b10-3 은 2개)
     · 처음 읽을 때 소액 현금 + 경험치(1~4장 3만·30, 5~9장 5만·40, 10~13장 10만·50), 다시 보기 지급 없음
   · 남화노선 전면 등장 3회 — 1장(장면·contract) · 7장(장면 story-5 한 마디) ·
     11장(반환·흑화) + 13장 M50 합류 결말 블록(story-9 장면·takeover)
   · 2026-12-22 현민 님 확정 — 3장(건물의 부활) 새 흐름 7단계: 장사 부진 → 하윤 만남 → 하윤 고용
     → 직원 1명 더 뽑기 → 앞마당 행사 → 2층 부점장 배치 → 2층 직원 1명 더 (+ 3장 완료 영상 clearFilm).
   · 2026-12-24 현민 님 확정 — 4장(낡은 수첩) 새 흐름 7단계: 낡은 수첩(4장 진입 장면) → 옆 부지 매입
     → 작은 가게 세우기 → 3층 증축 → 확장 매장 점장 임명 → 스탯 포인트 배분 → 첫 예금.
     단계마다 한 화면·한 행동·한 조건(more 없음). 4장 진입 장면의 장보 대사는 조조·노식·주인공 대사로 교체(그림도 노식·주인공·조조).
   · 저장: business.story 한 칸을 그대로 넓혀 쓴다(story.js 와 같은 객체).
     business.story = {
       schema: 2,                               ← 12장 데이터 형식(2026-12-20)
       namhwaDark, unlocked[],                  ← story.js
       chapter: 1~13, cleared[],                ← 메인 항목
       debtPaid, moneyReturned,                 ← 7장 상환 · 11장 반환
       evidence: { "1": {done, at}, ... },      ← 증거 제작(management.js)
       checks: { bld, staff, bank, wages, ... },← '확인' 항목
       subs: ["b1-1", ...],                     ← 보상까지 받은 서브 미션
       subsubsRead: ["b1-1a", ...],             ← 처음 읽은 서브서브(미니 스토리)
       stakeRecord: { "13": true, "15.5": true }, ← 지분 단계 기록(10 → 13 → 15.5 → 18.5%)
       helpers: { wonsu: {joined:true, at}, ... }, ← 조력자 합류
       chapterRewards: { "1": true, ... },      ← 챕터 클리어 점장 뽑기권 지급 기록
       draws: {manager, staff}, marketBuys, scouted ← 신규 cond 기록 카운터(로직 2단계 훅)
       pendingLines: ["nosikAlbaAsk", ...],     ← 보상 수령 뒤 이어 띄울 인물 대사 대기열
       pendingScenes: ["2"], sceneShown: {"2": true} ← 장 중반(sceneAt) 장면 대기열과 열람 기록
       legacy: { schema:1, chapter, cleared, subs, migratedAt } ← 옛 저장 마이그레이션 원본 보관
     }
   ========================================================================= */
(function () {
  "use strict";

  var NEVER = 13;                      /* 마지막 장 번호 */
  var SCHEMA = 2;                      /* 저장 형식 — 2026-12-20 12장 구조(이전 저장은 migrateLegacyStory) */
  var DEBT = 100000000;                /* 은행 대출 상환 1억 · 7장에서 갚는다 */
  var SUPPORT = 200000000;             /* 남화노선의 지원금 2억 · 11장에서 돌려준다 (2026-12-18 현민 님 "나눠 놓아서 2억") */
  var NAMHWA_STAKE = 18.5;             /* 최종 목표 — 남화 막걸리 지분 18.5% (2026-12-20 현민 님 "18.5%로 하자") */
  var BOARD_STAKE = 18.5;              /* 이사회가 열리는 최소 지분 — 15.5%에서는 열리지 않는다 */
  var STAKE_EPS = 1e-9;                /* 지분 비교 오차 — 18,500주/10만 주처럼 나눠 떨어지지 않는 값이 부동소수점 반올림으로 게이트를 못 넘지 않게 */
  /* 2026-12-27 현민 님 — chapterEvent 조건의 eventType 선택 인자(s4-1 '1+1 행사 열기')를
     화면 문구에 쓰는 이름. management.js 의 PLAZA_EVENT_TYPES 와 같은 id 다. */
  var CHAPTER_EVENT_TYPE_LABELS = { oneplusone: "1+1 행사", discount: "20% 특별 할인 행사", gift: "사은품 증정 행사" };
  function chapterEventTypeLabel(type) {
    var key = String(type || "");
    if (!key) return "";
    return Object.prototype.hasOwnProperty.call(CHAPTER_EVENT_TYPE_LABELS, key) ? CHAPTER_EVENT_TYPE_LABELS[key] : "";
  }

  /* 2026-12-20 — 옛 9장 저장본 → 12장 마이그레이션 표.
     chapter: 옛 1~9 → 새 1·2·3·4·6·7·9·10·12 (새 5·8·11장이 사이에 들어갔다). */
  var OLD_CHAPTER_MAP = {1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 7, 7: 9, 8: 10, 9: 12};
  /* 옛 메인 15개 id → 새 메인 id (뜻이 같은 항목으로 옮긴다). */
  var OLD_QUEST_MAP = {
    "s1-1": "s1-3", "s2-1": "s2-1", "s2-2": "s2-2", "s3-1": "s2-3", "s3-2": "s2-4",
    "s4-1": "s4-1", "s4-2": "s3-1", "s5-1": "s6-1", "s5-2": "s6-2", "s6-1": "s4-3",
    "s6-2": "s6-3", "s7-1": "s9-1", "s8-1": "s10-1", "s8-2": "s10-2", "s9-1": "s12-1",
  };
  /* 옛 서브 중 새 서브와 화면·내용이 같은 것만 잇는다(나머지는 legacy.subs 에 보관). */
  var OLD_SUB_MAP = {
    "b1-2": "b1-2", "b2-1": "b2-3", "b2-2": "b1-1", "b2-3": "b1-3",
    "b3-1": "b2-1", "b3-2": "b3-2", "b4-3": "b4-3", "b5-2": "b4-2", "b7-3": "b7-3",
  };

  /* ── 조력자 3인 — 노식·황보숭은 채용(사서)으로, 조조는 텃밭의 동창으로 합류 ──
     노식 2장 · 황보숭 6장 · 조조 2장(고등학교 동창 — 텃밭에서 만난 친구, 2026-12-21 2장 7단계 흐름으로 이동).
     조조는 뽑기·스카우트가 아니라 2장 4번(s2-4 '조조의 합류') 보상으로 점장 합류한다:
     텃밭 재배 2곳 + 임대 2곳 + 대기 점장 2명·직원 1명 배치 자동 농사(gardenCrew).
     HELPERS 의 조조 행은 상태 표시만 하고, 별도 [합류 확인] 으로 보상을 주지 않는다(absorbedBy: "s2-4").
     2026-12-24 — 7장 메인 s7-1 에 남아 있던 helper: "jojo"(옛 6장 조조 합류 흡수분)와 '→ 조조 합류' 문구도
     스토리 중복이라 뺐다. 조조 합류는 2장 s2-4 한 곳에서만 한다. */
  var HELPERS = [
    { id: "wonsu", name: "노식", chapter: 2, role: "채용·교육 조력자",
      title: "첫 점장, 노식의 합류",
      desc: "첫 매장 구인 공고를 보고 찾아온 전직 인사 컨설팅 대표. 첫 점장으로 합류해 채용 기준을 세우고 새 직원들을 가르친다.",
      exp: 300 },
    { id: "gongsonchan", name: "황보숭", chapter: 7, role: "계약·기록 조력자",
      title: "황보숭의 합류",
      desc: "남화 막걸리 인사과장이자 아버지의 옛 직원. 채용으로 합류해 오래된 계약과 회사 기록을 대조하며 숨겨진 진실을 추적한다.",
      exp: 300 },
    { id: "jojo", name: "조조", chapter: 2, role: "재무·투자 조력자",
      title: "조조의 합류",
      desc: "고등학교 동창. 아버지의 밭을 대신 맡아 지키던 텃밭의 친구가 텃밭 자동화를 마치자 점장으로 합류해 남화 막걸리 인수와 투자를 돕는다.",
      cond: {kind: "gardenCrew", grow: 2, rent: 2, managers: 2, staff: 1}, absorbedBy: "s2-4",
      exp: 400 },
  ];

  /* ── 2장 중반 1회 대화 장면(비트) — 2026-12-21 2장 7단계 새 흐름 ─────────────
     화면(부동산·텃밭·명물 관리)을 열 때 guide.js 가 pendingBeatFor(화면, business) 로 꺼내
     스토리 대화창(gd-story)으로 한 번만 보여 준다. 닫으면 story.beats[key] = true.
     · estateMoran  : 부동산 → 다산 부동산(정약용) 대화(s2-2). 두 창으로 나눠 보여 주고 닫으면 그 자리에서 s2-2 완료(자동 이동 없음 · 2026-12-27).
     · jojoReunion  : 텃밭 → 조조 재회(s2-3). 두 창으로 나눠 보여 준다. text 의 {owner} 는 guide.js 가 주인공 이름으로 바꾼다.
     두 비트 모두 pages: [{button, kicker?, title?, lines}] 로 창(페이지)을 나눈다 — 2026-12-25 현민 님.
     · notebookFound: 명물 관리 → 조조가 2층 정리하다 낡은 수첩 발견(s2-7).
     diningTreat 는 대화 없이 story.beats 의 기록만 남기는 조건(6번 회식비 지급 — payStoreBonus 훅). */
  var BEATS = {
    estateMoran: {
      key: "estateMoran", chapter: 2, quest: "s2-2", trigger: "estate",
      badge: "스토리 · 부동산", title: "정약용 (부동산 직원)", who: "부동산 직원",
      /* 2026-12-25 현민 님 — 대사를 다산 부동산(정약용) 대사로 바꾸고 두 창으로 나눴다.
         1번 창 [다음]: 직원 인사 → 주인공 인사 → 정약용이 이름을 알아본다(정체를 밝히기 전 두 줄은 '부동산 직원').
         2번 창 [닫기]: 아버님이 맡겨 둔 성남의 작은 땅 문서를 건넨다.
         2026-12-27 현민 님 — 닫아도 텃밭(garden)으로 자동 이동하지 않고, 대화만 마치면 그 자리에서 s2-2 완료. */
      pages: [
        { kicker: "부동산 직원", title: "다산 부동산", button: "다음", lines: [
          {who: "부동산 직원", text: "어서오세요 다산 부동산 입니다."},
          {who: "부동산 직원", text: "땅 보러 오셨나봐요?"},
          {who: "주인공", text: "네 안녕하세요"},
          {who: "정약용", text: "혹시 {owner} 아니세요?"}
        ]},
        { kicker: "정약용", title: "정약용 (부동산 직원)", button: "닫기", lines: [
          {who: "정약용", text: "맞구나? {owner} .."},
          {who: "정약용", text: "잠시만 .. 아버님이 {owner} 오면 드리라고 하신게 있어요."},
          {who: "정약용", text: "성남에 있는 작은 땅인데 .. (땅문서를 건넨다)"},
          {who: "주인공", text: "지금 가봐야 겠네요 정말 감사합니다."}
        ]}
      ],
      redirect: ""
    },
    jojoReunion: {
      key: "jojoReunion", chapter: 2, quest: "s2-3", trigger: "garden",
      badge: "스토리 · 텃밭", title: "텃밭에서의 만남", who: "조조",
      art: "assets/story/story-6-jojo-garden.webp?v=story-1220g",
      /* 2026-12-25 현민 님 — 한 창에 4줄이면 위쪽 조조 얼굴이 화면 밖으로 밀려 잘려서
         두 창(한 창에 2줄)으로 나눴다. {owner} 는 guide.js 가 주인공 이름으로 바꾼다. */
      pages: [
        { button: "다음", lines: [
          {who: "조조", text: "어? 혹시 {owner} 아니야?"},
          {who: "주인공", text: "어… 조조? 진짜 오랜만이다!"}
        ]},
        { button: "닫기", lines: [
          {who: "조조", text: "잘 지냈어? 아버님 일은… 정말 유감이야."},
          {who: "조조", text: "부탁하신 게 있어서, 요즘 여기서 이 밭 좀 돌보고 있었거든."}
        ]}
      ],
      redirect: ""
    },
    notebookFound: {
      key: "notebookFound", chapter: 2, quest: "s2-7", trigger: "myeongmul",
      badge: "스토리 · 2층", title: "낡은 수첩", who: "조조",
      /* 2026-12-24 현민 님 — 4장 '낡은 수첩' 그림(노식·주인공·조조)을 2장 s2-7
         조조가 2층 정리하다 수첩을 찾는 이 장면에도 띄운다. */
      art: "assets/story/story-4-old-notebook.webp?v=batch-1226-b",
      /* 2026-12-25 현민 님 — 대사를 바꾸고 두 창(1번 3줄 · 2번 2줄)으로 나눴다.
         위쪽 조조 초상화가 안 잘리게 한 창에 2~3줄만 둔다. {owner} 는 guide.js 가 주인공 이름으로 바꾼다. */
      pages: [
        { button: "다음", lines: [
          {who: "조조", text: "자 .. 청소나 해볼까?"},
          {who: "조조", text: "서랍안에 이게 뭐지?"},
          {who: "조조", text: "{owner} ..!.!!. 이리로 잠깐!!"}
        ]},
        { button: "닫기", lines: [
          {who: "주인공", text: "무슨일 있어?"},
          {who: "조조", text: "이거 잠깐 봐봐 아버지 물건 같은데"}
        ]}
      ],
      redirect: ""
    },
    /* 2026-12-22 — 3장 2번(s3-2 '하윤 만남') — 광고모델 섭외 화면을 처음 열 때 1회 대화.
       섭외 화면(인플루언서 패널)에서 후보를 보다 서하가 하윤을 가리키는 장면. */
    hayunMeet: {
      key: "hayunMeet", chapter: 3, quest: "s3-2", trigger: "influencer",
      badge: "스토리 · 광고모델 섭외", title: "하윤", who: "서하",
      lines: [
        {who: "서하", text: "사장님, 이 사람 어때요? 동네 매장만 800곳 넘게 다닌 매장 리뷰 블로거래요."},
        {who: "주인공", text: "하윤… 괜찮네."},
        {who: "서하", text: "별점은 짜게 주지만, 진짜라고 하면 다음 주까지 줄이 선대요. 제가 연락해 볼게요."}
      ],
      redirect: ""
    },
  };

  /* ── 12장 × (메인 항목 + 서브 미션 3 + 서브서브 2) ─────────────────────
     quest = {
       id, title, desc,
       cond: {kind, n}      판정 조건(아래 condOk 참고) — 첫 번째 축
       more: [{kind, n}…]   (선택) 추가 조건 배열 — 모두 AND 로 함께 판정한다(하위 호환: 없으면 cond 하나만)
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
     12장 장면 모두 assets/story/ 에 있다(기존 9장 번호 이동 + 오픈 5장 + 2026-12-20 신규 7컷) —
     스토리 장면 창과 장 완료 모달(SGBShowChapterClear)이 같은 그림을 쓴다.
     파일이 없거나 로드를 못 하면 그림만 숨기고 글은 그대로 나온다(폴백). */
  var CHAPTERS = [
    {
      n: 1,
      title: "아버지의 유산",
      guide: "남화노선",
      from: "프롤로그",
      /* 2026-12-29 현민 님 — "1장 시작화면 아버지의 유산 첫대사를 아까 수정 해달라고 했던 남화노선 방문
         부조금 대사로 배꿔줘 / 시작 화면 나오고 대사 나오는걸로": 보이지 않던 '시작 풍경뒤에 가려진 시야'
         대신, 바로 뒤에 이어지는 '아버지의 인연'(남화노선 방문·부조금 두 창, guide.js STORY.contract)로
         들어가는 한 줄 내레이션을 둔다. 부조금 네 줄은 그 두 창에서 한 번만 나온다(같은 말 두 번 금지). */
      line: "아버지의 빈소, 낯선 어른의 조문",
      scene: { title: "아버지의 유산", lines: ["아버지의 빈소에 낯선 어른 한 분이 찾아왔다."] },
      /* 2026-12-21 — 현민 님 "1장 퀘스트 완료이후 나오는 대사가 이해가 안돼 다시 바꿀게 일단 완료후
         남화노선 주인공 노식 세명 나오는 동영상 나오게 해줘":
         '아버지의 유산' 42초 장 완료 영상(legacy.mp4)을 2장 완료(#51553)에서 1장 완료로 되돌렸다.
         영상·대사 데이터는 그대로이고 chapter 만 1로 맞춘다.
         영상이 끝나거나 건너뛰기로 닫히면 '2장 · 첫 개업' 전환 타이틀 카드로 2장이 시작된다. */
      clearFilm: {
        title: "아버지의 유산",
        chapter: 1,
        art: "assets/story/films/legacy.webp",
        lines: [
          {who:"남화노선", text:"자네 아버님은 생전에 참으로 훌륭한 분이셨네. 이렇게 일찍 떠나시다니… 나 역시 마음이 무겁구먼."},
          {who:"주인공", text:"감사합니다. 아직은 아버지의 빈자리가 너무 크게 느껴집니다."},
          {who:"남화노선", text:"힘을 내게. 자네가 아버님의 뜻을 이어받아 이 건물을 훌륭히 일궈 나가리라 믿네."},
          {who:"노식", text:"사장님! 앞으로 잘 부탁드립니다! 매출 걱정은 저한테 맡기시고요. 제가 이 동네에서 제일 잘나가는 건물로 만들어 드리겠습니다! 하하하!"},
          {who:"주인공", text:"두 분 모두 감사합니다. 부족하지만 아버지께 부끄럽지 않도록 최선을 다하겠습니다."}
        ]
      },
      /* 2026-12-27 현민 님 — 1장 완료 모달('다음 장으로')과 '제 2장 · 첫 개업' 타이틀 카드 사이에
         남화노선이 노식 점장에게 경영을 넘기고 물러나는 인수인계 장면 1회.
         문구는 현민 님이 직접 지정한 세 줄 그대로(임의 수정 금지).
         그림은 손수 만든 assets/story/ch1-handoff-nosik-1227.webp(남화노선·주인공·노식)을 그대로 쓴다.
         흐름: 1장 완료 모달 → 이 장면(playOutroScene → SGBShowStoryScene) → finish → offerAfterClaim(1)
         → guide.offerChapter(2) → '제 2장 · 첫 개업' 타이틀 카드 → 2장 스토리 퀘스트 카드. */
      outroScene: {
        title: "인수인계",
        art: "assets/story/ch1-handoff-nosik-1227.webp?v=ch1-handoff-1227",
        lines: [
          {who: "남화노선", text: "기본적인 것은 모두 가르쳤으니 이젠 경험이 많은 노식 점장과 경영을 의논해 보게"},
          {who: "남화노선", text: "언제든 어려운 일 있으면 어려워 말고 연락줘"},
          {who: "주인공", text: "네 감사합니다 어르신"}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s1-1",
          title: "빚 3억의 시작",
          go: "bank",
          desc: "은행에서 대출 승인받은 돈 1억 원을 찾는다.",
          cond: {kind: "openingLoan"},
          cash: 200000,
          exp: 200,
          coin: {kind: "manager", n: 1}
        },
        /* 2026-12-21 현민 님 — 1장 메인 순서(7개): 빚 3억의 시작 → 1호점의 불 → 새로 온 직원
           → 노식 점장 배치 → 직원 뽑기로 서하 → 서하 알바 배치 → 현수막 달기.
           ID(s1-1·s1-2·s1-3·s1-4)와 go 라우팅은 그대로 두고 배열 순서와 s1-2 제목만 바꿨다.
           2026-12-21 (story-1221c) — 기존 s1-5·s1-6·s1-7(텃밭·식자재·옆 부지)은 1장 7개 유지를
           위해 1장에서 빼고, 노식→서하 흐름 3개를 새 id(s1-8·s1-9·s1-10)로 넣었다.
           (옛 저장의 cleared 에 남은 s1-5~7 은 무시된다 — 지우지 않는다.) */
        {
          id: "s1-3",
          title: "1호점의 불",
          go: "bld",
          desc: "1층 미분양 자리에 편의점을 개업한다.",
          cond: {kind: "stores", n: 1},
          cash: 300000,
          exp: 200
        },
        {
          id: "s1-2",
          title: "첫번째 점장",
          go: "hire",
          desc: "대출금 수령 보상으로 받은 점장 코인을 써서 노식을 뽑는다.", /* 2026-12-29 — '첫 점장 면접' 장면 삭제에 맞춰 문구 정리 */
          cond: {kind: "nosikInterview"},
          cash: 200000,
          exp: 200
        },
        {
          id: "s1-8",
          title: "노식을 점장 자리에 앉히기",
          /* 2026-12-21 (story-1221f) — 현민 님 "이동을 누르면 직원관리로 가 … 1층매장으로 바꿔줘":
             직원 관리 창이 아니라 1층 매장 내부(interior.js 1층)를 연다. */
          go: "floor1",
          desc: "1층 매장에서 노식을 점장 자리에 앉힌다.",
          cond: {kind: "post", name: "노식", role: "manager"},
          cash: 150000,
          exp: 120,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s1-9",
          title: "일잘하는 직원 뽑기 너무 어려워",
          go: "staffHire",
          desc: "노식이 건넨 직원 뽑기 코인으로 직원 뽑기를 돌려 서하를 맞이한다.",
          cond: {kind: "seohaDraw"},
          cash: 150000,
          exp: 120
        },
        {
          id: "s1-10",
          title: "서하를 알바 자리에 앉히기",
          /* 2026-12-21 (story-1221f) — 위 s1-8 과 같이 1층 매장 내부로 연다. */
          go: "floor1",
          desc: "1층 매장에서 서하를 알바 자리에 앉힌다.",
          cond: {kind: "post", name: "서하", role: "part"},
          cash: 150000,
          exp: 120
        },
        {
          id: "s1-4",
          title: "현수막 달기",
          go: "bld",
          desc: "건물 관리에서 건물 옆 현수막의 모양이나 색을 바꿔 단다.",
          cond: {kind: "banner"},
          cash: 150000,
          exp: 120
        }
      ],
      subs: [
        {
          id: "b1-1",
          lane: "직원 육성",
          title: "채용 공고 살펴보기",
          go: "hire",
          desc: "점장 채용 화면에서 채용 공고와 후보의 능력치를 살펴본다.",
          cond: {kind: "check", key: "hire"},
          cash: 100000,
          exp: 80,
          subsubs: [
            {
              id: "b1-1a",
              kind: "intro",
              title: "점장이 있으면 달라지는 것",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "점장이 앉은 층에서만 매출이 나와."},
                {who: "주인공", text: "빈 자리던데, 사람부터 구해야겠네요."},
                {who: "노식", text: "이름, 직업, 능력치, 채용비를 비교해 보게."},
                {who: "노식", text: "공고는 채용 화면에서 볼 수 있다네."}
              ],
              art: "assets/story/open-job-post.webp?v=story-1220g"
            }
          ]
        },
        {
          id: "b1-2",
          lane: "직원 육성",
          title: "직원 관리 둘러보기",
          go: "staff",
          desc: "직원 관리 화면에서 직책별 자리와 대기 칸을 확인한다.",
          cond: {kind: "check", key: "staff"},
          cash: 100000,
          exp: 80,
          subsubs: [
            {
              id: "b1-2a",
              kind: "intro",
              title: "직책과 대기 칸",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "점장, 부점장, 직원 자리가 따로 있네."},
                {who: "주인공", text: "안 앉힌 사람은요?"},
                {who: "노식", text: "대기 중이어도 월급은 나가네."},
                {who: "노식", text: "자리를 잘 골라 앉히게."}
              ]
            }
          ]
        },
        {
          id: "b1-3",
          lane: "기록과 자산",
          title: "장부 첫 장",
          go: "owner-profile",
          desc: "내 프로필에서 이번 달 급여와 세금 정산 칸을 확인한다.",
          cond: {kind: "check", key: "wages"},
          cash: 100000,
          exp: 80,
          subsubs: [
            {
              id: "b1-3a",
              kind: "intro",
              title: "첫 정산서",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "급여, 전기, 수도, 소득세…"},
                {who: "주인공", text: "나가는 돈이 벌써 이렇게 많나요?"},
                {who: "노식", text: "세금 정산 칸은 내 프로필에 있네."},
                {who: "노식", text: "첫 정산서부터 펴 보게."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 2,
      title: "첫 개업",
      guide: "노식",
      from: "초반 ①",
      line: "가족같은 회사를 만들고 싶어서 ..",
      scene: {
        title: "첫 개업",
        art: "assets/story/films/janggak-1222.webp?v=batch-1224-janggak",
        lines: [
          {who: "장각", text: "개업 축하드립니다. 간판도 새로 다셨네요."},
          {who: "주인공", text: "무슨 일로 오셨습니까?"},
          {who: "장각", text: "네 아버지 얘기하러 왔지. 예전에 네 아버지 때문에 우리 회사가 망할 뻔했거든."},
          {who: "장각", text: "그 책임, 네가 감당해야 할 거야. 각오해 두라고."},
          {who: "", text: "장각의 말에 주인공의 얼굴이 굳는다."}
        ]
      },
      /* 2026-12-21 — 현민 님 "그직후 2장으로 넘어간다고 화면에 나오고 2장 시작하게
         지금나오는 장각은 2장 중반쯤 내보내는게 좋을거 같아":
         · 2장은 1장 완료 영상(legacy.mp4) 직후 '2장 · 첫 개업' 전환 타이틀 카드로 시작한다(titleCard).
         · 장각의 '첫 개업' 장면(scene)은 2장 시작이 아니라 6번(s2-6 '2층에 조조·직원 배치') 보상 수령 직후 1회 보여 준다(sceneAt).
         · '아버지의 유산' 완료 영상은 1장 완료(CHAPTERS[0].clearFilm)로 되돌렸다 — 2장 완료에는 완료 영상이 없다. */
      /* 2026-12-21 — 2장 7단계 새 흐름(현민 님 확정):
         1 부점장 모집 → 2 부동산(부동산 직원 '성남 모란' 대화 → 텃밭으로 이동) → 3 텃밭에서의 만남(조조 재회)
         → 4 조조의 합류(재배 2곳 + 임대 2곳 + 텃밭 점장·직원 배치 자동화) → 5 2층 개업(직원 뽑기권 1장)
         → 6 2층에 조조·직원 배치(+매장 회식비 지급) → 7 낡은 수첩 발견(증거 1 복원 + 유품 장착). */
      /* 2026-12-26 현민 님 — "2장 넘어갈때 넘어간다는 2장으로 전환된다는 화면이 안떠".
         2장도 다른 장(3장~12장)과 같은 챕터 타이틀 카드(guide.js showChapterTitleCard · sgb-chapter-intro:
         '제 2장 / 첫 개업 / 첫 매장, 장각이 찾아온다.')로 시작한다.
         예전 2장 전용 전환 카드(titleCard: true → SGBShowChapterTitle '2장 · 첫 개업')는 더 쓰지 않는다
         (titleCard 를 빼야 1장 완료 → 2장 진입이 다른 장과 같은 길로 흐른다). */
      /* 2026-12-25 현민 님 — "이장면도 빼줘 다음에 넣을거라": 장각 '첫 개업' 장면을 잠시 내린다.
         그림·대사 데이터와 영상 파일(assets/story/films/janggak-1222.mp4 · .webp)은 그대로 두고,
         scenePaused 로 자동으로 뜨지 않게만 막는다 — 2장 마지막 s2-7 을 받으면 바로 3장 '건물의 부활' 로 넘어간다. */
      scenePaused: true,
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s2-1",
          title: "부점장 모집",
          go: "hire",
          desc: "점장 모집에서 한 명을 더 뽑고 부점장으로 임명한다.",
          /* 1장 완료 보상(점장 뽑기권 1장)으로 뽑은 점장을 매장의 부점장 자리(floors[].viceManager)에 앉힌다. */
          /* 2026-12-24 현민 님 — 두 줄 조건(다중 조건 취소선):
             ① 점장 뽑기 코인 사용하기 ② 점장 뽑기로 나온 인물 부점장으로 영입 */
          cond: {kind: "managerCoin", label: "점장 뽑기 코인 사용하기"},
          more: [{kind: "vice", label: "점장 뽑기로 나온 인물 부점장으로 영입"}],
          cash: 300000,
          exp: 200
        },
        {
          id: "s2-2",
          title: "부동산",
          go: "estate",
          desc: "부동산에서 부동산 사장님과 대화를 나눈다.",
          cond: {kind: "beat", key: "estateMoran", label: "부동산 사장님과 대화 전", doneText: "부동산 사장님과 대화 완료"},
          cash: 300000,
          exp: 200,
          memo: "부동산에서 부동산 사장님 대화를 마치면 바로 퀘스트 완료(텃밭 자동 이동 없음)"
        },
        {
          id: "s2-3",
          title: "텃밭에서의 만남",
          go: "garden",
          desc: "텃밭에 가서 아버지의 밭을 맡아 온 고등학교 동창 조조를 만난다.",
          cond: {kind: "beat", key: "jojoReunion", label: "텃밭 재회 전", doneText: "조조 재회 완료"},
          cash: 300000,
          exp: 250,
          memo: "텃밭 화면을 열면 조조 재회 대화가 1회 뜬다(주인공 이름 치환)"
        },
        {
          id: "s2-4",
          title: "조조의 합류",
          go: "garden",
          desc: "텃밭 두 곳에 작물을 심고 밭 두 곳을 임대한다. 대기 점장 2명과 직원 1명을 텃밭에 배치해 자동 농사를 켜면 조조가 점장으로 합류한다.",
          cond: {kind: "gardenCrew", grow: 2, rent: 2, managers: 2, staff: 1},
          cash: 400000,
          exp: 300,
          helper: "jojo",
          helperLabel: "조조 점장 합류",
          /* 2026-12-24 현민 님 — 특별 퀘스트(제목 파란색 + [스페셜] 배지). 다른 특별 퀘스트에도 special: true 로 재사용. */
          special: true,
          memo: "텃밭 재배 2곳 · 임대 2곳 · 자동 농사(대기 점장 2명) 조에 직원 1명 — 보상으로 조조 점장 합류(7장 s7-1 합류는 중복 가드)"
        },
        {
          id: "s2-5",
          title: "2층 개업",
          go: "bld",
          desc: "건물 관리에서 2층 미분양을 골라 업종을 정하고 두 번째 매장을 연다.",
          cond: {kind: "stores", n: 2},
          cash: 400000,
          exp: 250,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s2-6",
          title: "2층에 조조·직원 배치",
          go: "floor2",
          desc: "직원 뽑기권으로 직원을 채용해 2층에 1명 이상 배치하고, 2층 점장 자리에 조조를 앉힌다. 매장에 방문해 직원들에게 회식비를 지급한다.",
          cond: {kind: "floor2Crew", name: "조조", staff: 1},
          more: [{kind: "beat", key: "diningTreat", label: "회식비 지급 전", doneText: "회식비 지급 완료"}],
          cash: 400000,
          exp: 300,
          memo: "완료 보상 수령 직후 장각 '첫 개업' 장면이 1회 나온다(sceneAt s2-7)"
        },
        {
          id: "s2-7",
          title: "낡은 수첩 발견",
          go: "myeongmul",
          desc: "조조가 2층 정리하다 찾은 낡은 수첩(증거 1)을 명물 관리의 증거 제작에서 복원하고, 내 프로필 유품 보관함에서 장착한다.",
          cond: {kind: "evidence", id: 1},
          more: [
            {kind: "equip", n: 1},
            {kind: "beat", key: "notebookFound", label: "낡은 수첩 발견 전", doneText: "낡은 수첩 발견 완료"}
          ],
          cash: 500000,
          exp: 350,
          memo: "명물 관리 화면을 열면 조조의 낡은 수첩 발견 대화가 1회 뜬다 — 증거 1은 2장에서 복원 가능(4장 s4-6 에서 주인공 스탯 배분으로 이어서 확인)"
        }
      ],
      subs: [
        {
          id: "b2-1",
          lane: "건물 경영",
          title: "인테리어 2단계",
          go: "bld",
          desc: "건물 관리에서 매장 한 곳을 인테리어 2단계(모던)로 올린다.",
          cond: {kind: "interior", n: 2},
          cash: 200000,
          exp: 150,
          subsubs: [
            {
              id: "b2-1a",
              kind: "intro",
              title: "벽지 한 겹의 차이",
              who: "서하",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "서하", text: "벽지 한 겹만 바꿔도 달라요."},
                {who: "주인공", text: "얼마나 드는데요?"},
                {who: "서하", text: "모던은 150만 원, 매출은 1.25배예요."},
                {who: "서하", text: "손님도 여덟 분이나 더 오죠."}
              ]
            }
          ]
        },
        {
          id: "b2-2",
          lane: "직원 육성",
          title: "사무실 비서 배치",
          go: "office",
          desc: "건물 관리의 건물주 사무실(사장실)에서 비서를 한 명 배치한다. 보유 인재는 무료로 앉힌다.",
          cond: {kind: "secretary"},
          cash: 200000,
          exp: 150,
          subsubs: [
            {
              id: "b2-2a",
              kind: "intro",
              title: "사장실에 한 사람",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "사장님이 혼자 다 보기엔 일이 너무 많습니다."},
                {who: "주인공", text: "누구를 앉혀야 하죠?"},
                {who: "노식", text: "사무실에 비서 한 명 앉히십시오."},
                {who: "노식", text: "보유 인재는 무료로 바로 앉힐 수 있습니다."}
              ]
            }
          ]
        },
        {
          id: "b2-3",
          lane: "기록과 자산",
          title: "첫 매출 장부 확인",
          go: "revenue",
          desc: "매출 관리에서 첫 매출 장부와 흐름을 확인한다.",
          cond: {kind: "check", key: "revenue"},
          cash: 150000,
          exp: 100,
          subsubs: [
            {
              id: "b2-3a",
              kind: "intro",
              title: "매출 관리 첫걸음",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "매출 관리는 5초마다 5,000원일세."},
                {who: "주인공", text: "게임 하루는 얼마나 길고요?"},
                {who: "노식", text: "영업 30분이 하루라네."},
                {who: "노식", text: "장부를 펴 놓고 흐름을 읽어 보게."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 3,
      title: "건물의 부활",
      guide: "서하",
      from: "초반 ②",
      /* 2026-12-25 현민 님 — 3장은 매출 성장 이야기라 부제를 "매출에 불이 켜진다."로 바꿨다. */
      line: "매출에 불이 켜진다.",
      scene: {
        title: "건물의 부활",
        art: "assets/story/story-3-revival.webp?v=ch3-1225",
        /* 2026-12-25 현민 님 — 3장 진입 장면을 두 창(1·2번 [다음]) + 하윤 디저트 홍보 사진(3번 [계속])으로 나눴다.
           · 그림: 오른쪽 승마복 황보숭을 지운 버전(서하·주인공 둘이 휴대폰을 보며 이야기).
           · 1번 창 [다음]: 주인공 '손님이 많이 줄었네...' → 서하 '여기 봐요! 웨이팅 1시간...' → 주인공 '광고 한번 해 볼까?'
           · 2번 창 [다음]: 서하 '아니에요.. 제가 무슨...' → '요새 눈여겨본 사람이 있는데 여기 이 사람이에요.' (핸드폰)
           · 3번 창 [계속]: 하윤이 디저트 카페에서 디저트를 먹으며 홍보하는 새 그림(story-3-hayun-promo.webp) → 닫으면 s3-1 '장사 부진' 카드. */
        pages: [
          { button: "다음", lines: [
            {who: "주인공", text: "손님이 많이 줄었네. 요새 경기가 안 좋아서 그런가?"},
            {who: "서하", text: "아니에요, 여기 봐요! 여긴 어느 인플루언서가 광고를 잘해서 웨이팅만 1시간이 넘는데요."},
            {who: "주인공", text: "그래? 우리도 광고 한번 해 볼까? 서하야, 넌 어때?"}
          ]},
          { button: "다음", lines: [
            {who: "서하", text: "아니에요.. 제가 무슨..."},
            {who: "서하", text: "요새 눈여겨본 사람이 있는데 여기 이 사람이에요. (핸드폰을 보여 준다)"}
          ]},
          { button: "계속", art: "assets/story/story-3-hayun-promo.webp?v=ch3-1225", lines: [
            {who: "서하", text: "바로 디저트 맛집 리뷰로 요즘 인기인 하윤이에요!"}
          ]}
        ],
        lines: [
          {who: "주인공", text: "손님이 많이 줄었네. 요새 경기가 안 좋아서 그런가?"},
          {who: "서하", text: "아니에요, 여기 봐요! 여긴 어느 인플루언서가 광고를 잘해서 웨이팅만 1시간이 넘는데요."},
          {who: "주인공", text: "그래? 우리도 광고 한번 해 볼까? 서하야, 넌 어때?"}
        ]
      },
      /* 2026-12-22 — 3장 완료 영상(clearFilm). 현민 님 지시 그대로:
         매장이 잘되는 모습 → 주인공·서하가 또렷하게 짧은 대화 → 멀리서 어둠 속 실루엣 장각
         "저놈, 제 애비를 똑 닮았어." / 장각 옆의 보이지 않는 인물(얼굴 없이 말만) "어차피 얼마 못 갈 거야."
         · 새 영상 파일은 아직 없다. assets/story/films/revival-1222.webp(포스터) → revival-1222.mp4(영상) 규칙으로 두고,
           guide.js showFilm 이 파일 누락(error)을 만나면 clearFilm() 로 대사(lines)만 보여 주고 그대로 진행한다.
         · 장각 옆 인물은 화자 이름을 "???" 로 두어 얼굴·정체를 드러내지 않는다. */
      clearFilm: {
        title: "건물의 부활",
        chapter: 3,
        art: "assets/story/films/revival-1222.webp",
        lines: [
          {who: "주인공", text: "요즘은 손님이 끊이질 않네요. 앞마당 행사도 잘됐고요."},
          {who: "서하", text: "사장님, 이제 가게가 자리 잡은 것 같아요!"},
          {who: "", text: "멀리서, 어둠 속 실루엣이 잘되는 매장을 지켜본다."},
          {who: "장각", text: "저놈, 제 애비를 똑 닮았어."},
          {who: "???", text: "어차피 얼마 못 갈 거야."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      /* 2026-12-22 현민 님 확정 — 3장(건물의 부활) 새 흐름 7단계(id s3-1~s3-7 유지):
         1 장사 부진(3장 진입 장면) → 2 하윤 만남(광고모델 섭외 화면) → 3 하윤 고용(광고 모델 계약)
         → 4 직원 1명 더 뽑기(이번 장 직원 뽑기 1회) → 5 앞마당 행사(행사·이벤트 → 광장 행사 설치)
         → 6 2층 부점장 배치(1층 부점장 외 2층 부점장) → 7 2층 직원 1명 더(2층 직원 +2명, 이번 장 직원 뽑기 2회).
         기존 3장 흐름(두 번째 불 · 셋이 된 가게 · 텃밭 수확 · 첫 명물 · 상점 · 광고모델 · 인터뷰)은 폐기.
         서브 b3-1~b3-3 과 챕터 보상(점장 뽑기권 1장)은 그대로 둔다. */
      quests: [
        {
          id: "s3-1",
          title: "장사 부진",
          go: "story",
          desc: "장사가 잘 안 돼 한숨 쉬는 주인공에게 서하가 유튜브를 보여 주며 광고를 제안한다.",
          cond: {kind: "chapterSeen", n: 3},
          cash: 400000,
          exp: 250
        },
        {
          id: "s3-2",
          title: "하윤 만남",
          go: "influencer",
          desc: "광고모델 섭외 화면에서 매장 리뷰 블로거 하윤을 살펴보고 연락한다.",
          cond: {kind: "beat", key: "hayunMeet", label: "광고모델 섭외 화면 열기", doneText: "하윤 섭외 화면 확인"},
          cash: 300000,
          exp: 250
        },
        {
          id: "s3-3",
          title: "하윤 고용",
          go: "influencer",
          desc: "매장 리뷰 블로거 하윤을 광고 모델로 섭외한다.",
          cond: {kind: "modelName", name: "하윤"},
          /* 2026-12-22 — 3장 s3-3 '하윤 고용' 완료 영상(하윤 카페 광고 콘티 v2, 14초).
             [완료] 팝업을 닫으면 안내자 대화창에서 이 영상을 한 번 재생하고, 다 보면(또는 파일이
             영상은 자동 재생하지 않고(2026-12-24) 대사만 보여 준다. 다시 보기는 '지난 이야기'에 남는다. */
          film: {
            title: "하윤 카페 광고 콘티",
            badge: "하윤 고용 완료",
            who: "하윤",
            art: "assets/story/films/hayun-cafe-1222.webp",
            lines: [
              {who: "하윤", text: "저를 광고 모델로 선택해 주셔서 너무 감사합니다."},
              {who: "하윤", text: "광고는 이렇게 진행될 예정이에요."},
              {who: "하윤", text: "보시고 고치시고 싶으신 부분 있으시면 언제든 편하게 말씀해 주세요!"}
            ]
          },
          cash: 300000,
          exp: 250
        },
        {
          id: "s3-4",
          title: "직원 1명 더 뽑기",
          go: "staffHire",
          desc: "광고 효과로 손님이 늘어 일손이 부족하다. 직원 뽑기를 1회 돌려 직원을 한 명 더 뽑는다.",
          /* 2026-12-25 현민 님 — 이 퀘스트 제안/스토리 창에서 장 부제 대신 서하가 하는 대사. */
          line: "사장님, 손님이 갑자기 늘어서 힘들어요. 직원 한 명만 더 뽑아 주세요.",
          cond: {kind: "chapterDraw", target: "staff", n: 1},
          cash: 400000,
          exp: 300
        },
        {
          id: "s3-5",
          title: "앞마당 행사",
          go: "event",
          desc: "행사·이벤트 화면에서 앞마당 행사 매대를 설치한다(광장 행사 · 60초 운영).",
          cond: {kind: "chapterEvent", n: 1},
          cash: 300000,
          exp: 200
        },
        {
          id: "s3-6",
          title: "2층 부점장 배치",
          go: "staff",
          desc: "부점장 한 명을 더 뽑아 2층 부점장 자리에 앉힌다.",
          cond: {kind: "viceFloor", floor: 2},
          more: [{kind: "viceFloor", floor: 1}],
          cash: 300000,
          exp: 200,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s3-7",
          title: "2층 직원 1명 더",
          go: "staff",
          desc: "2층에도 직원 한 명을 더 뽑아 배치한다.",
          cond: {kind: "floorStaff", floor: 2, n: 2},
          more: [{kind: "chapterDraw", target: "staff", n: 1}],
          cash: 300000,
          exp: 200
        }
      ],
      subs: [
        {
          id: "b3-1",
          lane: "건물 경영",
          title: "누적 매출 50만 원",
          go: "revenue",
          desc: "누적 매출 50만 원을 달성한다.",
          cond: {kind: "revenue", n: 500000},
          cash: 200000,
          exp: 150,
          subsubs: [
            {
              id: "b3-1a",
              kind: "intro",
              title: "50만 원의 의미",
              who: "서하",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "서하", text: "누적 매출은 보상과 달리 계속 쌓여요."},
                {who: "주인공", text: "그럼 배율도 거기 얹히나요?"},
                {who: "서하", text: "네, 50만 원부터 차곡차곡요."},
                {who: "서하", text: "숫자가 오를 때마다 기분 좋아요."}
              ]
            }
          ]
        },
        {
          id: "b3-2",
          lane: "직원 육성",
          title: "첫 직원 매장 배치",
          go: "staff",
          desc: "직원 관리에서 직원·알바 한 명을 매장에 배치한다.",
          cond: {kind: "staffPlaced"},
          cash: 200000,
          exp: 150,
          subsubs: [
            {
              id: "b3-2a",
              kind: "intro",
              title: "일손 붙이기",
              who: "서하",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "서하", text: "점장은 대리 등급부터 앉힐 수 있어요."},
                {who: "서하", text: "직원, 알바는 매장 앞줄이요."},
                {who: "주인공", text: "대기 중이면 일 안 하나요?"},
                {who: "서하", text: "네, 배치해야 일해요."}
              ]
            }
          ]
        },
        {
          id: "b3-3",
          lane: "기록과 자산",
          title: "텃밭 두 번째 밭",
          go: "garden",
          desc: "텃밭 칸을 하나 더 늘려 세 칸으로 만든다.",
          cond: {kind: "gardenBeds", n: 3},
          cash: 200000,
          exp: 150,
          subsubs: [
            {
              id: "b3-3a",
              kind: "intro",
              title: "밭 한 칸 살까 빌릴까",
              who: "서하",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "서하", text: "밭 한 칸은 매입 1,000만 원이에요."},
                {who: "주인공", text: "빌릴 수도 있죠?"},
                {who: "서하", text: "임대는 보증금 20만, 달마다 3만이요."},
                {who: "서하", text: "되팔기는 700만 원이에요."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 4,
      title: "이러다 부자 되겠어",
      guide: "노식",
      from: "성장 ①",
      line: "낡은 수첩에 대해 이야기한다.",
      /* 2026-12-27 현민 님 — 4장 진입 '낡은 수첩' 장면을 새 그림으로 넣는다(2장 s2-7 '낡은 수첩 발견'과 다른 장면).
         노식이 수첩에 적힌 내용을 묻고, 주인공은 별 내용이 아니라며 대수롭지 않게 넘긴다.
         2026-12-26 에 잠시 내려 두었던 장면(scenePaused)을 되살리고 s4-1 은 '1+1 행사 열기'로 바꿨다.
         4장 완료 모달(clearArt · clearLine)은 건물 밖에서 새 층이 공사로 올라가는 장면을 서하·노식·조조가
         바라보는 새 그림과 새 한 줄을 쓴다(2장 s2-7 의 '낡은 수첩' 장면은 그대로 둔다). */
      scene: {
        title: "낡은 수첩",
        art: "assets/story/ch4-nosik-notebook-1227.webp?v=ch4-nb-1227",
        lines: [
          {who: "노식", text: "수첩에 적힌 내용은 뭐였어? 중요한 거 같던데."},
          {who: "주인공", text: "걱정해 줘서 고마워요. 신경 안 써도 돼요. 별 내용 아니에요."}
        ]
      },
      clearArt: "assets/story/ch4-clear-expansion-1226.webp?v=batch-1226-b",
      clearLine: "건물을 한 층 더 올릴 준비를 마쳤다.",
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      /* 2026-12-24 현민 님 확정 — 4장(낡은 수첩) 새 흐름 7단계(id s4-1~s4-7 유지):
         1 낡은 수첩(4장 진입 장면) → 2 옆 부지 매입 → 3 작은 가게 세우기 → 4 3층 증축
         → 5 확장 매장 점장 임명 → 6 스탯 포인트 배분 → 7 첫 예금.
         2026-12-27 현민 님 — s4-1 을 '낡은 수첩' 카드에서 '1+1 행사 열기'로 변경
         (행사·이벤트에서 '1+1 행사 진행'을 [수락] 뒤에 한 번 연다 · 다른 행사 종류는 세지 않는다).
         단계마다 한 화면·한 행동·한 조건 — 옛 more 다중 조건은 없앴다.
         옛 조건 중 점장 뽑기(누적 2회·한 번), 누적 매출 100만, 텃밭 4칸, 증거 1(2장 s2-7 에서 이미 복원)은 뺐다.
         서브 b4-1~b4-3(3층 증축·명물 장착·증거 제작 화면)과 챕터 보상(점장 뽑기권 1장)은 그대로다. */
      quests: [
        {
          id: "s4-1",
          title: "1+1 행사 열기",
          go: "event",
          desc: "행사·이벤트 화면에서 '1+1 행사 진행'을 연다.",
          cond: {kind: "chapterEvent", n: 1, eventType: "oneplusone"},
          cash: 400000,
          exp: 250
        },
        {
          id: "s4-2",
          title: "옆 부지 매입",
          go: "estate",
          desc: "부동산에서 건물 옆 부지를 한 칸 산다(3,000만 원).",
          cond: {kind: "lots", n: 1},
          cash: 500000,
          exp: 300
        },
        {
          id: "s4-3",
          title: "작은 가게 세우기",
          go: "estate",
          desc: "산 부지에 소형 건물 하나를 세워 작은 가게를 연다.",
          cond: {kind: "lotBuildings", n: 1},
          cash: 500000,
          exp: 300,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s4-4",
          title: "3층 증축",
          go: "bld",
          desc: "건물 관리에서 3층을 증축한다(증축비 3,000만 원).",
          cond: {kind: "floors", n: 3},
          cash: 400000,
          exp: 250
        },
        {
          id: "s4-5",
          title: "확장 매장 점장 임명",
          go: "leftLot",
          desc: "왼쪽 부지에 새로 지은 매장에서 점장 칸의 ‘배치’를 눌러 점장 한 명을 임명한다.",
          cond: {kind: "lotManager"},
          cash: 400000,
          exp: 250
        },
        {
          id: "s4-6",
          title: "스탯 포인트 배분",
          go: "owner-profile",
          desc: "내 프로필에서 주인공 스탯 포인트를 1개 이상 배분한다.",
          cond: {kind: "stat", n: 1},
          exp: 400
        },
        {
          id: "s4-7",
          title: "첫 예금",
          go: "bank",
          desc: "은행에 100만 원을 예금해 둔다.",
          cond: {kind: "savings", n: 1000000},
          cash: 400000,
          exp: 250
        }
      ],
      subs: [
        {
          id: "b4-1",
          lane: "건물 경영",
          title: "3층 증축",
          go: "bld",
          desc: "건물 관리에서 3층을 증축한다.",
          cond: {kind: "floors", n: 3},
          cash: 300000,
          exp: 250,
          subsubs: [
            {
              id: "b4-1a",
              kind: "intro",
              title: "위로 쌓는 층",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "2층에서 3층으로 쌓으려면 증축비 3,000만 원일세."},
                {who: "주인공", text: "공사는 오래 걸리나요?"},
                {who: "노식", text: "10초면 끝나지. 그 뒤엔 미분양 층."},
                {who: "노식", text: "최대 5층까지 올릴 수 있다네."}
              ]
            }
          ]
        },
        {
          id: "b4-2",
          lane: "직원 육성",
          title: "명물 장착",
          go: "staff",
          desc: "만든 명물을 장수 한 명에게 장착한다.",
          cond: {kind: "equipped", n: 1},
          cash: 250000,
          exp: 200,
          subsubs: [
            {
              id: "b4-2a",
              kind: "intro",
              title: "명물은 누가 쓰나",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "명물은 모두 66종이네."},
                {who: "주인공", text: "등급도 있나요?"},
                {who: "노식", text: "일반, 희귀, 전설, 그리고 스토리."},
                {who: "노식", text: "장착하면 능력치가 오르지."}
              ]
            }
          ]
        },
        {
          id: "b4-3",
          lane: "기록과 자산",
          title: "증거 제작 화면",
          go: "myeongmul",
          desc: "명물 관리의 증거 제작 화면을 연다.",
          cond: {kind: "check", key: "myeongmul"},
          cash: 200000,
          exp: 250,
          subsubs: [
            {
              id: "b4-3a",
              kind: "intro",
              title: "흩어진 수첩 조각",
              who: "노식",
              cash: 30000,
              exp: 30,
              lines: [
                {who: "노식", text: "옛 사무실 서랍에서 나온 조각일세."},
                {who: "주인공", text: "이게 수첩의 일부인가요?"},
                {who: "노식", text: "복원 재료를 확인해 보게."},
                {who: "노식", text: "증거 제작 화면에 모여 있다네."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 5,
      title: "가게의 하루",
      guide: "노식",
      from: "성장 ②",
      line: "시장, 전화, 그리고 월급날.",
      scene: {
        title: "가게의 하루",
        art: "assets/story/new-shop-day.webp?v=ch13-1226",
        lines: [
          {who: "노식", text: "시장 골목이 아침부터 붐비네."},
          {who: "주인공", text: "장부엔 숫자가 안 맞고요."},
          {who: "노식", text: "전화도 울리고, 세금도 나가지."},
          {who: "주인공", text: "가게의 하루, 이렇게 바쁜 거군요."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s5-1",
          title: "장보러 간 날",
          go: "ingredient",
          /* 2026-12-26 현민 님 — "동네 시장에서 식자재 사는거 구체적으로 3종류 정해줘" + 완료하면 산 재료 3종 소진.
             재료 퀘스트(보유 기준 예외): 채소·과일(veg) · 정육·수산(meat) · 유제품·소스(dairy) 각 1개 이상. */
          desc: "동네 시장에서 정육·수산, 유제품·소스, 채소·과일을 각각 1개 이상 산다. (완료하면 산 재료 3종을 냅니다)",
          cond: {kind: "haveItems", items: [{key: "meat", n: 1}]},
          more: [
            {kind: "haveItems", items: [{key: "dairy", n: 1}]},
            {kind: "haveItems", items: [{key: "veg", n: 1}]}
          ],
          cash: 400000,
          exp: 300,
          /* 2026-12-26 현민 님 — [완료] 보상 뒤 1회: 장보러 나온 주인공·서하가 시장 골목에서 장보·장량을 마주치는 3컷 조우.
             대사는 사용자가 쓴 원문 그대로, {건물이름} 은 플레이어의 실제 건물 이름으로 치환된다. */
          endScene: {
            badge: "5장 · 장보러 간 날",
            button: "확인",
            scenes: [
              {
                title: "동네 시장 · 낯익은 얼굴",
                art: "assets/story/ch5-market-cut1-1226.webp?v=questbase-1226",
                lines: [
                  {who: "장량", text: "{건물이름} 건물주 아니신가?"},
                  {who: "장보", text: "아? 그 회사 배신한 이사분 아드님?"},
                  {who: "장량", text: "그 건물도 회사 팔아먹은 돈으로 올렸다지?"}
                ]
              },
              {
                title: "동네 시장 · 서하의 한마디",
                art: "assets/story/ch5-market-cut2-1226.webp?v=questbase-1226",
                lines: [
                  {who: "서하", text: "말조심해요!"},
                  {who: "주인공", text: "어디서 헛소리 하고 다니지말고 꺼져"}
                ]
              },
              {
                title: "동네 시장 · 돌아서는 형제",
                art: "assets/story/ch5-market-cut3-1226.webp?v=questbase-1226",
                lines: [
                  {who: "장량", text: "잠깐 저 여자 .."},
                  {who: "장보", text: "왜?"},
                  {who: "장량", text: "아니야 내가 잘못 본 거겠지?"}
                ]
              }
            ]
          }
        },
        {
          id: "s5-2",
          title: "첫 월급 인상",
          go: "staff",
          desc: "수락한 뒤 직원 한 사람의 월급을 올리고(월급인상 1회), 장수 점장을 2명 더 뽑는다.",
          cond: {kind: "raises", n: 1},
          more: [{kind: "managers", n: 2}],
          cash: 400000,
          exp: 300,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s5-3",
          title: "전화가 울리면",
          go: "interview",
          desc: "전화 이벤트 한 건을 직접 응대하고, 명물을 2개까지 제작한다.",
          cond: {kind: "interview", n: 1},
          more: [{kind: "crafted", n: 2}],
          cash: 500000,
          exp: 350
        },
        {
          id: "s5-5",
          title: "세금 관리비 각종 명세서... 머리아퍼",
          go: "office",
          desc: "수락 후 사무실에서 ‘비서 배치’ 또는 ‘교체’를 누르고 ‘새 비서 뽑기’로 한 명을 채용한다.",
          cond: {kind: "check", key: "secretaryHire"},
          cash: 500000,
          exp: 350
        },
        {
          id: "s5-4",
          title: "세금 정산서",
          go: "office",
          desc: "수락 후 사무실에서 비서를 눌러 이번 달 세금을 정산하고, 직원·알바를 4명 더 늘린다.",
          cond: {kind: "taxPaid", n: 1},
          more: [{kind: "staffCount", n: 4}],
          cash: 500000,
          exp: 350
        },
        {
          id: "s5-6",
          title: "은행 예금 500만 원",
          go: "bank",
          desc: "은행에 예금을 500만 원까지 모아 둔다.",
          cond: {kind: "savings", n: 5000000},
          cash: 500000,
          exp: 350
        },
        {
          id: "s5-7",
          title: "프리미엄 인테리어",
          go: "bld",
          desc: "매장 한 곳의 인테리어를 3단계(프리미엄)까지 올린다.",
          cond: {kind: "interior", n: 3},
          cash: 500000,
          exp: 350
        }
      ],
      subs: [
        {
          id: "b5-1",
          lane: "직원 육성",
          title: "첫 승급",
          go: "staff",
          desc: "직원 한 명을 승급해 사원(2등급) 이상으로 올린다.",
          cond: {kind: "rankUp", n: 2},
          cash: 300000,
          exp: 300,
          subsubs: [
            {
              id: "b5-1a",
              kind: "intro",
              title: "승급이 걸리는 네 가지",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "등급은 다섯 단계일세. 알바에서 사장까지."},
                {who: "주인공", text: "올리려면 뭐가 필요하죠?"},
                {who: "노식", text: "레벨, 월급인상, 현금, 그리고 시장 재료."},
                {who: "노식", text: "네 가지가 다 차야 승급 버튼이 보이네."}
              ]
            },
            {
              id: "b5-1b",
              kind: "after",
              title: "회장이라는 자리",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "사장 다음은 없네. 보통은 말일세."},
                {who: "주인공", text: "회장 등급이 따로 있다고 들었는데."},
                {who: "노식", text: "그 자리는 한 사람만의 것. 남화 막걸리 회장뿐이지."},
                {who: "노식", text: "우린 우리 사다리를 오르면 되네."}
              ]
            }
          ]
        },
        {
          id: "b5-2",
          lane: "직원 육성",
          title: "악플러 내쫓기",
          go: "interview",
          desc: "사장실 인터뷰에서 악플러 한 명을 응대해 내쫓는다.",
          cond: {kind: "hater", n: 1},
          cash: 300000,
          exp: 300,
          subsubs: [
            {
              id: "b5-2a",
              kind: "intro",
              title: "전화가 우는 세 가지 이유",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "사장님, 전화가 자꾸 울려요."},
                {who: "서하", text: "기자님이 5분, 악플러가 8분, 인플루언서가 10분마다요."},
                {who: "주인공", text: "다 받아야 하나?"},
                {who: "서하", text: "20분 넘으면 비서가 대신 받아요. 결과는 별로지만요."}
              ]
            },
            {
              id: "b5-2b",
              kind: "after",
              title: "악플러의 8분",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "그 악플러, 층에 서 있으면 매출이 35% 깎여요."},
                {who: "주인공", text: "빨리 내쫓는 수밖에."},
                {who: "서하", text: "맞아요. 사장실에서 인터뷰하고 바로 내쫓으면 돼요."},
                {who: "서하", text: "응대 결과에 따라 매출이 −10%에서 +10%까지 움직여요."}
              ]
            }
          ]
        },
        {
          id: "b5-3",
          lane: "기록과 자산",
          title: "주인공 스탯 배분",
          go: "owner-profile",
          desc: "내 프로필에서 주인공 전역 스탯에 1포인트 이상 나눠 준다.",
          cond: {kind: "stat", n: 1},
          cash: 300000,
          exp: 300,
          subsubs: [
            {
              id: "b5-3a",
              kind: "intro",
              title: "다섯 가지 이름",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "주인공에게도 스탯이 있네. 다섯 종류일세."},
                {who: "노식", text: "장사 수완, 손님 인복, 직원 교육, 경영 수업, 알뜰 살림."},
                {who: "주인공", text: "언제 찍나요?"},
                {who: "노식", text: "레벨 5마다 5포인트씩. 한 번 찍으면 +5라네."}
              ]
            },
            {
              id: "b5-3b",
              kind: "after",
              title: "다시 찍어도 공짜",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "스탯이 아깝거든 재설정하게. 공짜일세."},
                {who: "주인공", text: "이미 찍은 것도 돌려받고요?"},
                {who: "노식", text: "그럼. 다만 다음 레벨까진 다시 못 나누지."},
                {who: "노식", text: "천천히, 자기 장사에 맞게 찍게."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 6,
      title: "반갑지 않은 손님",
      guide: "노식",
      from: "성장 ②",
      line: "장각과 형제들이 찾아온다.",
      /* 2026-12-26 — 스토리 제안 창(노식)에서 건네는 한 줄. 없으면 노식의 기본 제안 대사가 나온다. */
      offer: "사장님, 장각 쪽에서 또 사람을 보낸 모양입니다.",
      /* 2026-12-26 현민 님 확정 — 새 6장(7단계).
         · 제목 "반갑지 않은 손님" (원문: "제목은 반갑지 않은 손님").
         · 장 시작 장면: 2장에서 scenePaused: true 로 보류해 둔 장각 실사 영상(janggak-1222.mp4 · .webp)을
           이곳 6장 시작 장면으로 옮겨 재사용한다(2장의 장면 데이터·scenePaused 는 그대로 둔다).
           그림(poster)은 장면 카드에, 15초 영상은 장면 카드의 [영상 보기] 버튼으로 직접 재생한다
           (2026-12-24 실사 영상 자동 재생 제거 규칙 유지).
         · 5-1 '장보러 간 날' 은 그대로(재료 3종 보유, 현금 40만·경험치 300).
         · 5-2 는 기존 조건(월급 인상 1회 + 장수 점장 2명, 현금 40만·경험치 300·직원 코인 1) 그대로,
           [수락] 때 장각이 시비 거는 짧은 장면(startScene)을 더한다.
         · 5-3·5-4·5-5: 장각이 시킨 장보·장량이 2층 매장 · 좌측 확장부지 · 텃밭에 나타나
           그 퀘스트가 진행 중(수락~퇴치)일 때만 매출을 깎는다. 눌러서 퇴치하면(banish) 즉시 멈춘다.
         · 5-6: 메인 화면에서 남화그룹 본사를 누르면 1층 로비 대면 장면 → 장면 확인 시 완료.
         · 5-7: "남화노선을 넘겠다" 다짐 뒤 1층 더 증축(시작 시점 층수 + 1) → 6장 완료 → 7장.
         · 2026-12-26 현민 님 — 6장 시작 장면 정지 그림은 웹툰 그림체(janggak-opening-1226.webp)로,
           15초 실사 영상(janggak-1222.mp4)은 [영상 보기] 버튼으로만 그대로 재생한다(자동 재생 없음).
         · 2026-12-26 현민 님 — 6장 로비 실사 영상(namhwa-lobby-1226)은 clearFilm 에 두고 1·3장처럼
           자동 재생·팝업 없이 chapterAllCleared(5) 일 때 '지난 이야기 → 지난 영상' 맨 끝에만 담는다. */
      scene: {
        title: "반갑지 않은 손님",
        /* 2026-12-26 현민 님 — 6장 진행 중에는 실사 영상(자동 재생·[영상 보기])을 두지 않는다.
           장각 실사 영상(janggak-1222)은 6장을 마친 뒤 '지난 이야기 → 지난 영상'에서만 보인다. */
        art: "assets/story/janggak-opening-1226.webp?v=ch13-1226",
        lines: [
          {who: "장각", text: "가게가 제법 커졌군. 축하할 만하네."},
          {who: "주인공", text: "또 무슨 일이십니까."},
          {who: "장각", text: "네 아버지가 남긴 게 아직 많아서 말이지. 천천히 챙겨 보자고."},
          {who: "", text: "장각이 매장을 한 바퀴 둘러보며 웃는다."}
        ]
      },
      /* 2026-12-26 현민 님 — 5-6 '남화 본사 1층 로비' 실사 3컷 영상(약 14.5초).
         1·3장 clearFilm 과 같은 형식: 자동 재생·자동 팝업 없음. 6장을 모두 마치면(chapterAllCleared(5)
         또는 7장 이후) pastFilms() 가 '지난 이야기 → 지난 영상' 맨 끝에 담고, 누를 때만 재생된다.
         art(포스터)는 실사 1컷 기준 포스터, lines 는 영상 속 장면 대사. */
      clearFilm: {
        title: "남화 본사 1층 로비 · 반갑지 않은 손님",
        chapter: 6,
        art: "assets/story/films/namhwa-lobby-1226.webp?v=ch13-1226",
        lines: [
          {who: "주인공", text: "앞으론 그러지 말아라. 참지 않겠다."},
          {who: "장각", text: "큰소리는 잘도 치시네. 얼마나 버틸지 궁금하군."},
          {who: "", text: "돌아서는 주인공의 등 뒤에서, 장각이 조용히 비웃는다."},
          {who: "", text: "일행이 로비를 빠져나간다. 서하의 뒷모습을, 장각이 오래 바라본다."},
          {who: "", text: "그 모든 것을, 위층 난간의 남화노선이 조용히 내려다보고 있다."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s6-1",
          title: "장보러 간 날",
          go: "ingredient",
          /* 2026-12-26 — 5장 s5-1 과 같은 내용(같은 제목의 장 반복) — 재료 3종 지정·완료 시 소진을 똑같이 맞춘다.
             완료 컷신은 5장 s5-1 에서 한 번 보여 주므로 여기에는 넣지 않는다. */
          desc: "동네 시장에서 정육·수산, 유제품·소스, 채소·과일을 각각 1개 이상 산다. (완료하면 산 재료 3종을 냅니다)",
          cond: {kind: "haveItems", items: [{key: "meat", n: 1}]},
          more: [
            {kind: "haveItems", items: [{key: "dairy", n: 1}]},
            {kind: "haveItems", items: [{key: "veg", n: 1}]}
          ],
          cash: 400000,
          exp: 300
        },
        {
          id: "s6-2",
          title: "첫 월급 인상",
          go: "staff",
          desc: "수락한 뒤 직원 한 사람의 월급을 올리고(월급 인상 1회), 장수 점장을 2명 더 뽑는다.",
          cond: {kind: "raises", n: 1},
          more: [{kind: "managers", n: 2}],
          cash: 400000,
          exp: 300,
          coin: {kind: "staff", n: 1},
          startScene: {
            title: "장각의 시비",
            badge: "6장 · 첫 월급 인상",
            lines: [
              {who: "장각", text: "직원 월급이나 올려 줄 여유가 있나 보군. 손님은 줄고 있는데."},
              {who: "주인공", text: "가게 일은 제가 알아서 합니다."},
              {who: "장각", text: "그렇게 큰소리치기 전에, 주위부터 잘 살펴야 할 텐데."}
            ]
          }
        },
        {
          id: "s6-3",
          title: "2층 매장의 악플러",
          go: "floor2",
          desc: "2층 가게에 악플러로 들어온 장보를 찾아 쫓아낸다. 매장에서 장보를 누르면 퇴치할 수 있다.",
          cond: {kind: "banish", id: "s6-3", who: ["장보"]},
          cash: 400000,
          exp: 300,
          startScene: {
            title: "악플러 장보",
            badge: "6장 · 2층 매장",
            /* 2026-12-28 현민 님 — 대화(장각·장보·장각) 위에 장보 상체만 띄운다(투명 컷 · 남화노선 가이드처럼). */
            bust: ["assets/story/ch6-jangbo-bust-1228.webp?v=ch6-bust-1228"],
            lines: [
              {who: "장각", text: "장보, 저 가게 리뷰 좀 험하게 달아 주게."},
              {who: "장보", text: "맡겨만 주십시오. 별점 테러 한 번이면 손님 발길 끊어 놓죠."},
              {who: "장각", text: "얼굴은 들키지 말고."}
            ]
          }
        },
        {
          id: "s6-4",
          title: "확장부지의 장량",
          go: "leftLot",
          desc: "왼쪽 부지 장사 지역에서 장량을 눌러 퇴치할 수 있습니다.",
          cond: {kind: "banish", id: "s6-4", who: ["장량"]},
          cash: 400000,
          exp: 300,
          startScene: {
            title: "확장부지의 장량",
            badge: "6장 · 확장부지",
            /* 2026-12-28 현민 님 — 대화(장각·장량) 위에 장량 상체(허리 위 · 한 손 가슴) 1명. */
            bust: ["assets/story/ch6-jangryang-bust-1228.webp?v=ch6-bust-1228"],
            lines: [
              {who: "장각", text: "장량, 이 땅에 소금이라도 뿌려봐."},
              {who: "장량", text: "네, 이 땅 내가 못 쓰게 만들겠습니다."}
            ]
          }
        },
        {
          id: "s6-5",
          title: "텃밭의 형제들",
          go: "garden",
          desc: "텃밭에서 시비 거는 장량과 장보를 함께 쫓아낸다. 텃밭에서 두 사람을 각각 누르면 퇴치할 수 있다.",
          cond: {kind: "banish", id: "s6-5", who: ["장량", "장보"]},
          cash: 500000,
          exp: 350,
          startScene: {
            title: "텃밭의 형제들",
            badge: "6장 · 텃밭",
            /* 2026-12-28 현민 님 — 텃밭에 들어갈 때는 장보·장량 둘 다 나란히 상체로 띄운다. */
            bust: [
              "assets/story/ch6-jangbo-bust-1228.webp?v=ch6-bust-1228",
              "assets/story/ch6-jangryang-bust-1228.webp?v=ch6-bust-1228"
            ],
            lines: [
              {who: "장보", text: "사장님, 밭에 돌멩이가 가득하네요. 별점 1점 감이에요."},
              {who: "장량", text: "수확도 반으로 줄여 드리죠. 계산은 제가 합니다."},
              {who: "주인공", text: "둘 다 지금 당장 나가 주세요."}
            ]
          }
        },
        {
          id: "s6-6",
          title: "남화 본사 찾아가기",
          go: "main",
          desc: "메인 화면에서 깜빡이는 남화그룹 본사를 눌러 1층 로비에서 할 말을 전한다.",
          cond: {kind: "namhwaLobby"},
          cash: 400000,
          exp: 300,
          /* 2026-12-26 현민 님 — 5-6 로비 장면을 웹툰 그림 3컷으로 나눠 [다음]으로 넘겨 본다.
             1컷 말다툼 → 2컷 돌아서는 일행과 서하를 바라보는 장각 → 3컷 위층 난간의 남화노선.
             그림은 웹툰 그림체(실사 cut*.png 는 '지난 영상' 영상에만 쓴다). */
          startScene: {
            title: "남화 막걸리 본사 · 1층 로비",
            badge: "6장 · 반갑지 않은 손님",
            scenes: [
              {
                title: "남화 막걸리 본사 · 1층 로비",
                art: "assets/story/namhwa-lobby-cut1-1226.webp?v=ch13-1226",
                lines: [
                  {who: "주인공", text: "앞으론 그러지 말아라. 참지 않겠다."},
                  {who: "장각", text: "큰소리는 잘도 치시네. 얼마나 버틸지 궁금하군."}
                ]
              },
              {
                title: "돌아서는 등 뒤",
                art: "assets/story/namhwa-lobby-cut2-1226.webp?v=ch13-1226",
                lines: [
                  {who: "", text: "돌아서는 주인공의 등 뒤에서, 장각이 조용히 비웃는다."},
                  {who: "", text: "주인공과 일행이 로비를 빠져나간다. 서하의 뒷모습을, 장각이 오래 바라본다."}
                ]
              },
              {
                title: "위층 난간",
                art: "assets/story/namhwa-lobby-cut3-1226.webp?v=ch13-1226",
                lines: [
                  {who: "", text: "그 모든 것을, 위층 난간의 남화노선이 조용히 내려다보고 있다."}
                ]
              }
            ]
          }
        },
        {
          id: "s6-7",
          title: "남화노선을 넘어서",
          go: "bld",
          desc: "남화노선을 넘겠다는 각오로 건물을 1층 더 증축한다.",
          cond: {kind: "expansion"},
          cash: 500000,
          exp: 350,
          startScene: {
            title: "남화노선을 넘어서",
            badge: "6장 · 1층 증축",
            lines: [
              {who: "주인공", text: "남화노선을 넘겠다. 이제는 내 힘으로 키우겠다."},
              {who: "노식", text: "그 각오라면 층을 하나 더 올려야죠. 제가 도울게요."},
              {who: "주인공", text: "좋아. 1층 더 올리자."}
            ]
          }
        }
      ],
      subs: [
        {
          id: "b6-1",
          lane: "직원 육성",
          title: "첫 승급",
          go: "staff",
          desc: "직원 한 명을 승급해 사원(2등급) 이상으로 올린다.",
          cond: {kind: "rankUp", n: 2},
          cash: 300000,
          exp: 300,
          subsubs: [
            {
              id: "b6-1a",
              kind: "intro",
              title: "승급이 걸리는 네 가지",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "등급은 다섯 단계일세. 알바에서 사장까지."},
                {who: "주인공", text: "올리려면 뭐가 필요하죠?"},
                {who: "노식", text: "레벨, 월급 인상, 현금, 그리고 시장 재료."},
                {who: "노식", text: "네 가지가 다 차야 승급 버튼이 보이네."}
              ]
            },
            {
              id: "b6-1b",
              kind: "after",
              title: "회장이라는 자리",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "사장 다음은 없네. 보통은 말일세."},
                {who: "주인공", text: "회장 등급이 따로 있다고 들었는데."},
                {who: "노식", text: "그 자리는 한 사람만의 것. 남화 막걸리 회장뿐이지."},
                {who: "노식", text: "우린 우리 사다리를 오르면 되네."}
              ]
            }
          ]
        },
        {
          id: "b6-2",
          lane: "직원 육성",
          title: "악플러 내쫓기",
          go: "interview",
          desc: "사장실 인터뷰에서 악플러 한 명을 응대해 내쫓는다.",
          cond: {kind: "hater", n: 1},
          cash: 300000,
          exp: 300,
          subsubs: [
            {
              id: "b6-2a",
              kind: "intro",
              title: "전화가 우는 세 가지 이유",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "사장님, 전화가 자꾸 울려요."},
                {who: "서하", text: "기자님이 5분, 악플러가 8분, 인플루언서가 10분마다요."},
                {who: "주인공", text: "다 받아야 하나?"},
                {who: "서하", text: "20분 넘으면 비서가 대신 받아요. 결과는 별로지만요."}
              ]
            },
            {
              id: "b6-2b",
              kind: "after",
              title: "악플러의 8분",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "그 악플러, 층에 서 있으면 매출이 35% 깎여요."},
                {who: "주인공", text: "빨리 내쫓는 수밖에."},
                {who: "서하", text: "맞아요. 사장실에서 인터뷰하고 바로 내쫓으면 돼요."},
                {who: "서하", text: "응대 결과에 따라 매출이 −10%에서 +10%까지 움직여요."}
              ]
            }
          ]
        },
        {
          id: "b6-3",
          lane: "기록과 자산",
          title: "주인공 스탯 배분",
          go: "owner-profile",
          desc: "내 프로필에서 주인공 전역 스탯에 1포인트 이상 나눠 준다.",
          cond: {kind: "stat", n: 1},
          cash: 300000,
          exp: 300,
          subsubs: [
            {
              id: "b6-3a",
              kind: "intro",
              title: "다섯 가지 이름",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "주인공에게도 스탯이 있네. 다섯 종류일세."},
                {who: "노식", text: "장사 수완, 손님 인복, 직원 교육, 경영 수업, 알뜰 살림."},
                {who: "주인공", text: "언제 찍나요?"},
                {who: "노식", text: "레벨 5마다 5포인트씩. 한 번 찍으면 +5라네."}
              ]
            },
            {
              id: "b6-3b",
              kind: "after",
              title: "다시 찍어도 공짜",
              who: "노식",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "노식", text: "스탯이 아깝거든 재설정하게. 공짜일세."},
                {who: "주인공", text: "이미 찍은 것도 돌려받고요?"},
                {who: "노식", text: "그럼. 다만 다음 레벨까진 다시 못 나누지."},
                {who: "노식", text: "천천히, 자기 장사에 맞게 찍게."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 7,
      title: "은행 대출 상환",
      guide: "황보숭",
      from: "성장 ③",
      line: "내가 은행에서 빌린 1억 원을 갚는다.",
      scene: {
        title: "은행 대출 상환",
        art: "assets/story/story-5-fathers-debt.webp?v=story-1220g",
        lines: [
          {who: "황보숭", text: "찢어진 계약서부터 대조해 보시죠."},
          {who: "노식", text: "은행 대출 1억 원이 두 군데에 기록돼 있습니다."},
          {who: "남화노선", text: "그 돈은 굳이 자네가 갚지 않아도 됐을 텐데."},
          {who: "주인공", text: "제가 직접 은행에서 빌린 돈인데요. 무슨 말씀이세요?"},
          {who: "남화노선", text: "…아니, 내가 말을 잘못했네."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s7-1",
          title: "1억 상환",
          go: "bank",
          desc: "내가 은행에서 대출받은 1억 원을 전액 상환한다.",
          cond: {kind: "debt"},
          exp: 400,
          pay: 100000000
        },
        {
          id: "s7-2",
          title: "황보숭 찾기",
          go: "main",
          desc: "메인 화면에서 남화그룹을 열고 황보숭의 초상화를 누른다. 명물도 한 사람에게 장착한다.",
          cond: {kind: "namhwaHwang"},
          more: [{kind: "equipped", n: 1}],
          cash: 500000,
          exp: 400,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s7-3",
          title: "창업 계약서",
          go: "myeongmul",
          desc: "증거 2(창업 계약서)를 복원하고, 매장 인테리어를 3단계까지 올린다.",
          cond: {kind: "evidence", id: 2},
          more: [{kind: "interior", n: 3}],
          exp: 500
        },
        {
          id: "s7-4",
          /* 2026-12-24 현민 님 — 낡은 수첩(증거 1) 복원·장착은 2장 s2-7 에서 이미 끝났다.
             옛 제목 '아버지의 수첩을 차다' 와 equip 1 조건은 그 흐름의 잔재(이미 충족)라 스토리 중복으로 보고
             걷어 냈다. 남는 행동은 텃밭 6칸이다(조건 수치·보상 그대로). */
          title: "텃밭 6칸",
          go: "garden",
          desc: "텃밭을 6칸까지 확보한다.",
          cond: {kind: "gardenBeds", n: 6},
          cash: 500000,
          exp: 400
        },
        {
          id: "s7-5",
          title: "명물 두 가지 장착",
          go: "staff",
          desc: "수락 후 명물 아이템 두 가지를 장착한다. 서로 다른 점장·직원에게 하나씩, 또는 SSR·사장 등급 장수 한 명에게 두 개를 장착해도 된다.",
          cond: {kind: "equipped", n: 2},
          cash: 500000,
          exp: 400
        },
        {
          id: "s7-6",
          title: "명물 세 번째 제작",
          go: "myeongmul",
          desc: "명물 아이템을 하나 더 제작해 세 가지를 갖춘다.",
          cond: {kind: "crafted", n: 3},
          cash: 500000,
          exp: 400
        },
        {
          id: "s7-7",
          title: "점장 뽑기 한 번 더",
          go: "hire",
          desc: "점장 뽑기를 한 번 더 돌려 새 점장 후보를 맞이한다.",
          cond: {kind: "chapterDraw", target: "manager", n: 1},
          cash: 500000,
          exp: 400
        }
      ],
      subs: [
        {
          id: "b7-1",
          lane: "기록과 자산",
          title: "명물 제작 2개",
          go: "myeongmul",
          desc: "명물을 모두 합쳐 2개 이상 제작한다.",
          cond: {kind: "crafted", n: 2},
          cash: 300000,
          exp: 350,
          subsubs: [
            {
              id: "b7-1a",
              kind: "intro",
              title: "재료는 밭에서",
              who: "황보숭",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "황보숭", text: "명물 하나에 작물 두 가지와 제작비가 듭니다."},
                {who: "주인공", text: "재료는 어디서 구하죠?"},
                {who: "황보숭", text: "텃밭 재고부터 확인하십시오."},
                {who: "황보숭", text: "없는 재료만 시장에서 사 오면 됩니다."}
              ]
            },
            {
              id: "b7-1b",
              kind: "after",
              title: "두 번째 명물",
              who: "황보숭",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "황보숭", text: "두 번째 명물을 만들 차례입니다."},
                {who: "주인공", text: "많이 만들면 뭐가 좋죠?"},
                {who: "황보숭", text: "제작 기록이 남습니다."},
                {who: "황보숭", text: "많이 만들수록 도감도 차지합니다."}
              ]
            }
          ]
        },
        {
          id: "b7-2",
          lane: "직원 육성",
          title: "월급 인상 3회",
          go: "staff",
          desc: "직원 월급 인상을 모두 합쳐 3회 한다.",
          cond: {kind: "raises", n: 3},
          cash: 300000,
          exp: 350,
          subsubs: [
            {
              id: "b7-2a",
              kind: "intro",
              title: "인상은 사기까지",
              who: "황보숭",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "황보숭", text: "월급을 10% 올리면 한 달치를 먼저 드립니다."},
                {who: "주인공", text: "사기에는 도움이 되나요?"},
                {who: "황보숭", text: "사기가 2%p 오르죠. 최대 20%p까지요."},
                {who: "황보숭", text: "사람을 붙잡는 첫걸음입니다."}
              ]
            },
            {
              id: "b7-2b",
              kind: "after",
              title: "사람을 붙잡는 법",
              who: "황보숭",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "황보숭", text: "인상 누적이 승급 조건의 절반입니다."},
                {who: "주인공", text: "세 번이면 충분한가요?"},
                {who: "황보숭", text: "사람마다 다릅니다. 등급이 오를수록 더 필요하죠."},
                {who: "황보숭", text: "기록해 두고 차근차근 올리십시오."}
              ]
            }
          ]
        },
        {
          id: "b7-3",
          lane: "건물 경영",
          title: "누적 매출 200만 원",
          go: "revenue",
          desc: "누적 매출 200만 원을 달성한다.",
          cond: {kind: "revenue", n: 2000000},
          cash: 300000,
          exp: 350,
          subsubs: [
            {
              id: "b7-3a",
              kind: "intro",
              title: "장부 읽는 법",
              who: "황보숭",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "황보숭", text: "장부는 매출부터 읽어야 합니다."},
                {who: "주인공", text: "나가는 돈도 있잖아요."},
                {who: "황보숭", text: "전기, 수도, 관리비, 소득세는 매출에서 나갑니다."},
                {who: "황보숭", text: "남는 것이 진짜 버는 것입니다."}
              ]
            },
            {
              id: "b7-3b",
              kind: "after",
              title: "영수증 보관함",
              who: "황보숭",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "황보숭", text: "세금 정산을 누르면 영수증이 남습니다."},
                {who: "주인공", text: "어디에 보관되나요?"},
                {who: "황보숭", text: "내 프로필의 영수증 보관함입니다."},
                {who: "황보숭", text: "나중에 꼭 필요한 서류가 됩니다."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 8,
      title: "깊어지는 의심",
      guide: "조조",
      from: "중반 ①",
      line: "어긋난 숫자, 동창 조조.",
      /* 2026-12-24 현민 님 — 8장 진입 장면 「깊어지는 의심」은 2장 s2-3 '텃밭에서의 만남'
         (BEATS.jojoReunion 비트)과 같은 그림(story-6-jojo-garden.webp)·같은 조조 재회 대사이고,
         마지막 줄 '혹시, 일할 생각 없냐?'는 2장 s2-4 '조조의 합류'(이미 합류 완료)를 다시 하는
         옛 흐름이라 스토리 중복으로 보고 뺐다. 장은 line 한 줄로 시작한다
         (scene 이 없으면 chapterPresentation 이 ch.line 한 줄짜리 장면으로 연다). */
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s8-1",
          title: "텃밭의 동창",
          go: "garden",
          desc: "텃밭 2칸을 더 사고(칸당 3,000만) 대기 점장 2명으로 자동 농사를 켠다. 수락한 뒤 장수 점장을 2명 더 뽑는다.",
          cond: {kind: "gardenAuto"},
          more: [{kind: "managers", n: 2}],
          cash: 500000,
          exp: 400,
          /* 2026-12-24 현민 님 — 조조는 2장 s2-4 에서 이미 합류했다. 옛 7장에서 넘어온 helper: "jojo" 와
             '→ 조조 합류' 문구는 같은 사건을 다시 보여 주는 스토리 중복이라 뺐다. 행동·조건은 그대로다. */
          memo: "조조 합류는 2장 s2-4 로 일원화 — s8-1 은 텃밭 자동 농사·장수 점장 2명만 본다(2026-12-26)"
        },
        {
          id: "s8-2",
          /* 2026-12-24 현민 님 — 첫 광고 계약(하윤 고용)은 3장 s3-3 에서 이미 했다. '첫'을 빼고 같은 사건을
             다시 첫 계약처럼 보여 주지 않는다. 행동·조건(광고 모델·텃밭 7칸)은 그대로다. */
          title: "광고 모델 계약",
          go: "influencer",
          desc: "인플루언서·연예인과 광고 계약을 맺고, 텃밭을 7칸까지 확보한다.",
          cond: {kind: "model"},
          more: [{kind: "gardenBeds", n: 7}],
          cash: 500000,
          exp: 400
        },
        {
          id: "s8-3",
          title: "직원 다섯",
          go: "staffHire",
          desc: "직원·알바를 모두 합쳐 5명으로 늘리고, 한 사람의 월급을 누적 2회 인상한다.",
          cond: {kind: "staffCount", n: 5},
          more: [{kind: "raises", n: 2}],
          cash: 500000,
          exp: 400,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s8-4",
          title: "은행 예금 1,000만 원",
          go: "bank",
          desc: "은행 예금 1,000만 원을 만들고, 매장 업종을 2가지 이상 운영한다.",
          cond: {kind: "savings", n: 10000000},
          more: [{kind: "shopKinds", n: 2}],
          cash: 600000,
          exp: 450
        },
        {
          id: "s8-5",
          title: "직원 여섯 명",
          go: "staffHire",
          desc: "직원·알바를 모두 합쳐 여섯 명을 둔다.",
          cond: {kind: "staffCount", n: 6},
          cash: 600000,
          exp: 450
        },
        {
          id: "s8-6",
          title: "월급 인상 네 번",
          go: "staff",
          desc: "직원 한 명의 월급을 네 번 인상해 준다.",
          cond: {kind: "raises", n: 4},
          cash: 600000,
          exp: 450
        },
        {
          id: "s8-7",
          title: "누적 매출 800만 원",
          go: "revenue",
          desc: "누적 매출을 800만 원까지 올린다.",
          cond: {kind: "revenue", n: 8000000},
          cash: 600000,
          exp: 450
        }
      ],
      subs: [
        {
          id: "b8-1",
          lane: "건물 경영",
          title: "누적 매출 500만 원",
          go: "revenue",
          desc: "누적 매출 500만 원을 달성한다.",
          cond: {kind: "revenue", n: 5000000},
          cash: 400000,
          exp: 400,
          subsubs: [
            {
              id: "b8-1a",
              kind: "intro",
              title: "숫자가 안 맞는 이유",
              who: "조조",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "조조", text: "형, 매출은 거짓말을 안 해요."},
                {who: "주인공", text: "그런데 숫자가 안 맞잖아."},
                {who: "조조", text: "배율을 빼고 보면 보여요."},
                {who: "조조", text: "거짓말하는 건 매출이 아니라 장부죠."}
              ]
            },
            {
              id: "b8-1b",
              kind: "after",
              title: "다섯 종목",
              who: "조조",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "조조", text: "은행 투자에 다섯 종목이 있어요."},
                {who: "주인공", text: "어떤 것들이지?"},
                {who: "조조", text: "위, 촉, 오, 군웅, 그리고 남화 막걸리."},
                {who: "조조", text: "전부 한 주씩은 담아 둘 만해요."}
              ]
            }
          ]
        },
        {
          id: "b8-2",
          lane: "직원 육성",
          title: "명물 2인 장착",
          go: "staff",
          desc: "명물을 장수 두 명에게 장착한다.",
          cond: {kind: "equipped", n: 2},
          cash: 400000,
          exp: 400,
          subsubs: [
            {
              id: "b8-2a",
              kind: "intro",
              title: "명물 한 칸의 값",
              who: "조조",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "조조", text: "명물 한 칸, 생각보다 커요."},
                {who: "주인공", text: "어디서 장착하죠?"},
                {who: "조조", text: "사진 오른쪽 아래 + 를 누르면 돼요."},
                {who: "조조", text: "능력치가 쑥 오르죠."}
              ]
            },
            {
              id: "b8-2b",
              kind: "after",
              title: "본업은 따로",
              who: "조조",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "조조", text: "저는 텃밭부터 봤어요, 원래."},
                {who: "주인공", text: "농사짓던 사람이 점장까지?"},
                {who: "조조", text: "밭에서 일하던 사람이 점장이 될 줄은요."},
                {who: "조조", text: "본업은 따로 있는 법이죠."}
              ]
            }
          ]
        },
        {
          id: "b8-3",
          lane: "기록과 자산",
          title: "유품 두 점",
          go: "owner-profile",
          desc: "유품 보관함에 아버지의 유품을 두 점 이상 모은다.",
          cond: {kind: "yupum", n: 2},
          cash: 300000,
          exp: 400,
          subsubs: [
            {
              id: "b8-3a",
              kind: "intro",
              title: "유품 보관함 3칸",
              who: "조조",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "조조", text: "유품 보관함은 세 칸이에요."},
                {who: "주인공", text: "효과도 있나?"},
                {who: "조조", text: "수첩은 +5%, 창업 계약서는 +10% 경험치."},
                {who: "조조", text: "차례로 열리게 되어 있어요."}
              ]
            },
            {
              id: "b8-3b",
              kind: "after",
              title: "아버지의 이력",
              who: "조조",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "조조", text: "형, 아버지 이력 한번 궁금하지 않아요?"},
                {who: "주인공", text: "다 모으면 알 수 있을까."},
                {who: "조조", text: "유품을 다 모으면 뭔가 나올 것 같아요."},
                {who: "조조", text: "서류는 거짓말을 못 하니까요."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 9,
      title: "동네 잔치",
      guide: "서하",
      from: "중반 ②",
      line: "동네 잔치, 불 밝힌 골목.",
      scene: {
        title: "동네 잔치",
        art: "assets/story/new-neighborhood-festival.webp?v=story-1220g",
        lines: [
          {who: "서하", text: "사장님, 골목에 불이 다 켜졌어요!"},
          {who: "주인공", text: "오늘은 동네 잔치 날이었죠."},
          {who: "서하", text: "매대랑 무대까지, 다 준비됐어요."},
          {who: "주인공", text: "손님이 오게, 한 판 제대로 벌입시다."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s9-1",
          title: "풍선과 매대",
          go: "event",
          desc: "광장 행사(60초)를 열고, 매장 업종을 3가지 이상 운영한다.",
          cond: {kind: "stage"},
          more: [{kind: "shopKinds", n: 3}],
          cash: 500000,
          exp: 450
        },
        {
          id: "s9-2",
          title: "무대 위의 가수",
          go: "event",
          desc: "행사 섭외로 가수를 초청하고, 텃밭을 8칸 모두 확보한다.",
          cond: {kind: "booking"},
          more: [{kind: "gardenBeds", n: 8}],
          cash: 600000,
          exp: 500
        },
        {
          id: "s9-3",
          /* 2026-12-24 현민 님 — 3층 증축은 4장 s4-4 에서 이미 했다. '3층을 증축해' 문구를 빼고
             '3층에 세 번째 매장을 열고'로 맞췄다(행동·조건 그대로). */
          title: "세 번째 매장",
          go: "bld",
          desc: "3층에 세 번째 매장을 열고, 직원·알바를 모두 합쳐 6명으로 늘린다.",
          cond: {kind: "stores", n: 3},
          more: [{kind: "staffCount", n: 6}],
          cash: 600000,
          exp: 500
        },
        {
          id: "s9-4",
          title: "동네 상권 지도",
          go: "alley",
          desc: "동네 상권 지도를 확인하고, 건물을 4층까지 증축한다(증축 4,000만).",
          cond: {kind: "check", key: "alley"},
          more: [{kind: "floors", n: 4}],
          cash: 500000,
          exp: 450,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s9-5",
          title: "명물 세 가지",
          go: "myeongmul",
          desc: "명물 3개를 제작하고, 5층까지 증축한 뒤 영업 중인 모든 층에 점장을 배치한다.",
          cond: {kind: "crafted", n: 3},
          more: [{kind: "floors", n: 5}, {kind: "assignedAll"}],
          cash: 500000,
          exp: 500
        },
        {
          id: "s9-6",
          title: "명물 네 가지 제작",
          go: "myeongmul",
          desc: "명물 아이템을 하나 더 제작해 네 가지를 갖춘다.",
          cond: {kind: "crafted", n: 4},
          cash: 700000,
          exp: 500
        },
        {
          id: "s9-7",
          title: "은행 예금 2,000만 원",
          go: "bank",
          desc: "은행에 예금을 2,000만 원까지 모아 둔다.",
          cond: {kind: "savings", n: 20000000},
          cash: 700000,
          exp: 500
        }
      ],
      subs: [
        {
          id: "b9-1",
          lane: "건물 경영",
          title: "부지 소형 건물",
          go: "estate",
          desc: "산 부지에 소형 건물 하나를 세우고, 스탯 포인트를 5개 이상 배분한다.",
          cond: {kind: "lotBuildings", n: 1},
          more: [{kind: "stat", n: 5}],
          cash: 500000,
          exp: 450,
          subsubs: [
            {
              id: "b9-1a",
              kind: "intro",
              title: "여섯 가지 작은 가게",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "작은 가게는 여섯 종류예요."},
                {who: "주인공", text: "어떤 것들이죠?"},
                {who: "서하", text: "푸드트럭, 아이스크림, 텃밭 카페, 사진관, 미니 창고, 배달 전문점이요."},
                {who: "서하", text: "90만 원에서 290만 원 사이예요."}
              ]
            },
            {
              id: "b9-1b",
              kind: "after",
              title: "부지에도 점장과 직원",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "작은 가게도 점장 1명, 직원 1명이 필요해요."},
                {who: "주인공", text: "매출은 나오나요?"},
                {who: "서하", text: "5초마다 1,000원에서 2,500원이요."},
                {who: "서하", text: "작아도 제 몫은 하죠."}
              ],
            },
            {
              id: "b9-1c",
              kind: "after",
              title: "작은 가게의 첫 손님",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "작은 가게에도 손님이 줄을 서요."},
                {who: "주인공", text: "작아도 제 몫을 하네."}
              ]
            }
          ]
        },
        {
          id: "b9-2",
          lane: "건물 경영",
          title: "인테리어 3단계",
          go: "bld",
          desc: "매장 한 곳을 인테리어 3단계(프리미엄)로 올린다.",
          cond: {kind: "interior", n: 3},
          cash: 500000,
          exp: 450,
          subsubs: [
            {
              id: "b9-2a",
              kind: "intro",
              title: "프리미엄 한 단계 더",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "3단계는 프리미엄이에요."},
                {who: "주인공", text: "얼마나 드는데요?"},
                {who: "서하", text: "300만 원, 매출은 1.60배, 손님 +16이요."},
                {who: "서하", text: "한 단계 더 올려 볼까요?"}
              ]
            },
            {
              id: "b9-2b",
              kind: "after",
              title: "업종 바꾸기",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "업종은 모두 열두 종류예요."},
                {who: "주인공", text: "바꾸는 데 얼마나 들죠?"},
                {who: "서하", text: "변경은 100만 원이에요."},
                {who: "서하", text: "매장마다 배경이 세 벌씩 있어요."}
              ],
            },
            {
              id: "b9-2c",
              kind: "after",
              title: "불 켜진 진열대",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "프리미엄 매장은 불빛부터 달라요."},
                {who: "주인공", text: "손님이 더 오래 머물겠네요."}
              ]
            }
          ]
        },
        {
          id: "b9-3",
          lane: "기록과 자산",
          title: "현수막 바꾸기",
          go: "bld",
          desc: "건물 관리에서 현수막을 한 번 바꾼다.",
          cond: {kind: "banner"},
          cash: 300000,
          exp: 400,
          subsubs: [
            {
              id: "b9-3a",
              kind: "intro",
              title: "층마다 한 장",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "현수막은 모양 여섯, 색 다섯이에요."},
                {who: "주인공", text: "층마다 걸 수 있나요?"},
                {who: "서하", text: "네, 층마다 한 장씩이요."},
                {who: "서하", text: "층이 늘면 장수도 늘어요."}
              ]
            },
            {
              id: "b9-3b",
              kind: "after",
              title: "동네 상권 한 바퀴",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "동네 상권 한 바퀴 돌아볼까요?"},
                {who: "주인공", text: "우리 골목이 몇 등이죠?"},
                {who: "서하", text: "우리 골목과 네 세력 골목을 비교해 봐요."},
                {who: "서하", text: "유동인구가 다 달라요."}
              ],
            },
            {
              id: "b9-3c",
              kind: "after",
              title: "골목의 깃발",
              who: "서하",
              cash: 50000,
              exp: 40,
              lines: [
                {who: "서하", text: "새 현수막, 멀리서도 잘 보여요."},
                {who: "주인공", text: "우리 가게 얼굴이 됐네."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 10,
      title: "배신의 진실",
      guide: "황보숭",
      from: "반전",
      line: "금고 속 녹음기, 봉인한다.",
      scene: {
        title: "배신의 진실",
        art: "assets/story/story-7-betrayal-truth.webp?v=story-1220g",
        lines: [
          {who: "황보숭", text: "금고 맨 안쪽에서 나왔습니다."},
          {who: "주인공", text: "아버지 이름이 붙어 있군요."},
          {who: "황보숭", text: "부품을 넣어야 소리가 나옵니다."},
          {who: "주인공", text: "SD 카드는 봉인해 둡시다."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s10-1",
          title: "마지막 녹음기",
          go: "myeongmul",
          desc: "증거 3(고장 난 녹음기)을 수리하고, 스탯 10포인트를 배분하며, 예금 2,000만 원을 만든다.",
          cond: {kind: "evidence", id: 3},
          more: [{kind: "stat", n: 10}, {kind: "savings", n: 20000000}],
          exp: 600,
          memo: "수리 직후 봉인 상태 — 13장 이사회 장면에서 처음 재생된다."
        },
        {
          id: "s10-2",
          title: "아버지의 유품 세 점",
          go: "owner-profile",
          desc: "유품 세 점을 모아 두 점을 장착하고, 누적 매출 1,200만 원을 넘긴다.",
          cond: {kind: "yupum", n: 3},
          more: [{kind: "equip", n: 2}, {kind: "revenue", n: 12000000}],
          cash: 400000,
          exp: 600
        },
        {
          id: "s10-3",
          title: "점장 셋의 믿음",
          go: "staff",
          desc: "세 매장에 점장을 앉히고, 수락한 뒤 장수 점장을 2명 더 뽑으며 점장 뽑기 누적 4회를 채운다.",
          cond: {kind: "managerCount", n: 3},
          more: [{kind: "managers", n: 2}, {kind: "draw", target: "manager", n: 4}],
          cash: 600000,
          exp: 550
        },
        {
          id: "s10-4",
          title: "버틸 수 있는 숫자",
          go: "revenue",
          desc: "누적 매출 1,500만 원을 넘기고, 명물 4개와 직원 7명을 갖춘다.",
          cond: {kind: "revenue", n: 15000000},
          more: [{kind: "crafted", n: 4}, {kind: "staffCount", n: 7}],
          cash: 700000,
          exp: 600,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s10-5",
          title: "직원 여덟 명",
          go: "staffHire",
          desc: "직원·알바를 여덟 명까지 늘린다.",
          cond: {kind: "staffCount", n: 8},
          cash: 800000,
          exp: 600
        },
        {
          id: "s10-6",
          title: "은행 예금 3,000만 원",
          go: "bank",
          desc: "은행에 예금을 3,000만 원까지 모아 둔다.",
          cond: {kind: "savings", n: 30000000},
          cash: 800000,
          exp: 600
        },
        {
          id: "s10-7",
          title: "명물 다섯 가지 제작",
          go: "myeongmul",
          desc: "명물 아이템을 하나 더 제작해 다섯 가지를 갖춘다.",
          cond: {kind: "crafted", n: 5},
          cash: 800000,
          exp: 600
        }
      ],
      subs: [
        {
          id: "b10-1",
          lane: "직원 육성",
          title: "명물 3인 장착",
          go: "staff",
          desc: "명물을 장수 세 명에게 장착한다.",
          cond: {kind: "equipped", n: 3},
          cash: 500000,
          exp: 450,
          subsubs: [
            {
              id: "b10-1a",
              kind: "intro",
              title: "사람마다 하나",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "장착한 명물은 상태창 명패 옆에 보입니다."},
                {who: "주인공", text: "거기서 바꿀 수 있나요?"},
                {who: "황보숭", text: "네, 사람마다 하나씩입니다."},
                {who: "황보숭", text: "명패 옆에서 바로 바꾸십시오."}
              ]
            },
            {
              id: "b10-1b",
              kind: "after",
              title: "세 사람의 이름",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "명물을 건 사람이 늘었군요."},
                {who: "주인공", text: "매장 분위기도 달라지나요?"},
                {who: "황보숭", text: "세 사람의 이름이 붙을수록"},
                {who: "황보숭", text: "매장의 얼굴도 달라집니다."}
              ],
            },
            {
              id: "b10-1c",
              kind: "after",
              title: "명패 옆의 이름",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "명패 옆 이름이 세 줄이 되었군요."},
                {who: "주인공", text: "사람마다 얼굴이 생긴 것 같아요."}
              ]
            }
          ]
        },
        {
          id: "b10-2",
          lane: "직원 육성",
          title: "대리 승급",
          go: "staff",
          desc: "직원 한 명을 대리(3등급) 이상으로 승급한다.",
          cond: {kind: "rankUp", n: 3},
          cash: 600000,
          exp: 500,
          subsubs: [
            {
              id: "b10-2a",
              kind: "intro",
              title: "점장의 최소 등급",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "점장 자리는 대리 등급부터입니다."},
                {who: "주인공", text: "앉히면 자동으로 맞춰지나요?"},
                {who: "황보숭", text: "자리 등급만 그렇습니다. 승급 기록은 따로입니다."},
                {who: "황보숭", text: "진급 버튼으로 올려야 이 항목이 채워집니다."}
              ]
            },
            {
              id: "b10-2b",
              kind: "after",
              title: "재료 사러 가기",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "승급 재료는 시장 열한 가지에서 나옵니다."},
                {who: "주인공", text: "품목이 다 다른가요?"},
                {who: "황보숭", text: "사람마다 다릅니다."},
                {who: "황보숭", text: "장보기 목록에 적어 두십시오."}
              ],
            },
            {
              id: "b10-2c",
              kind: "after",
              title: "승급 서류",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "승급 기록은 이력서에 남습니다."},
                {who: "주인공", text: "한 줄 한 줄, 제 사람들이죠."}
              ]
            }
          ]
        },
        {
          id: "b10-3",
          lane: "건물 경영",
          title: "텃밭 8칸",
          go: "garden",
          desc: "텃밭을 여덟 칸 모두 확보한다.",
          cond: {kind: "gardenBeds", n: 8},
          cash: 600000,
          exp: 500,
          subsubs: [
            {
              id: "b10-3a",
              kind: "intro",
              title: "여덟 칸의 텃밭",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "텃밭이 여덟 칸이 되었군요."},
                {who: "주인공", text: "작물은 여섯 종이죠?"},
                {who: "황보숭", text: "네, 수확은 창고와 식자재로 쌓입니다."},
                {who: "황보숭", text: "밭이 넓을수록 쓸 곳도 많아집니다."}
              ]
            },
            /* 2026-12-24 현민 님 — 옛 b10-3b 「아버지의 금고」는 10장 진입 장면 「배신의 진실」
               (금고 맨 안쪽에서 나왔습니다 · 부품을 넣어야 소리가 나옵니다 · SD 카드는 봉인해 둡시다)과
               같은 대사를 두 번째로 보여 주는 후일담이라 삭제했다. 뒤 항목 id 를 b10-3b 로 잇는다. */
            {
              id: "b10-3b",
              kind: "after",
              title: "여덟 이랑의 계절",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "여덟 칸이면 계절마다 다 심습니다."},
                {who: "주인공", text: "창고가 넉넉해지겠네요."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 11,
      title: "선전포고",
      guide: "조조",
      from: "후반 ①",
      line: "2억을 돌려주고 선전포고.",
      scene: {
        title: "선전포고",
        art: "assets/story/story-8-declaration.webp?v=story-1220g",
        lines: [
          {who: "주인공", text: "지원금 2억, 돌려드립니다."},
          {who: "남화노선", text: "…아버지를 닮았군. 해 보게."},
          {who: "조조", text: "은행에서 지분을 사 두죠."},
          {who: "주인공", text: "돈은 거짓말을 못 하니까요."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s11-1",
          title: "2억 반환",
          go: "bank",
          desc: "지원금 2억을 반납한다(현금 2억 필요). 영업 업종 4가지와 점장 뽑기 누적 5회도 채워야 한다.",
          cond: {kind: "returnMoney"},
          more: [{kind: "shopKinds", n: 4}, {kind: "draw", target: "manager", n: 5}],
          exp: 800,
          pay: 200000000,
          say: "returnMoney",
          dark: true,
          goal: true,
          memo: "반환 뒤 은행 투자 칸의 '남화 막걸리 18.5%' 목표 문구가 열린다. 흑화 전환 = 11장(선전포고)"
        },
        {
          id: "s11-2",
          title: "첫 주식 매입",
          go: "bank",
          desc: "남화 막걸리 주식을 사고, 두 종목 이상 보유하며, 월급을 누적 2회 인상한다.",
          cond: {kind: "stocks", n: 1},
          more: [{kind: "stockKinds", n: 2}, {kind: "raises", n: 2}],
          exp: 800
        },
        {
          id: "s11-3",
          title: "남화 막걸리 10% 확보",
          go: "bank",
          desc: "남화 막걸리 지분 10% 이상을 확보하고, 점장 4곳 배치와 3종목 보유를 채운다.",
          cond: {kind: "stake", n: 10},
          more: [{kind: "managerCount", n: 4}, {kind: "stockKinds", n: 3}],
          cash: 600000,
          exp: 700
        },
        {
          id: "s11-4",
          title: "남화 막걸리 본사",
          go: "market",
          desc: "부동산 지도에서 남화 막걸리 본사를 확인하고, 직원 8명과 스탯 15포인트를 갖춘다.",
          cond: {kind: "check", key: "market"},
          more: [{kind: "staffCount", n: 8}, {kind: "stat", n: 15}],
          cash: 500000,
          exp: 600
        },
        {
          id: "s11-5",
          title: "투자 네 종목",
          go: "bank",
          desc: "은행 투자에서 서로 다른 종목을 네 가지 보유한다.",
          cond: {kind: "stockKinds", n: 4},
          cash: 900000,
          exp: 700
        },
        {
          id: "s11-6",
          title: "누적 매출 2,000만 원",
          go: "revenue",
          desc: "누적 매출을 2,000만 원까지 올린다.",
          cond: {kind: "revenue", n: 20000000},
          cash: 900000,
          exp: 700
        },
        {
          id: "s11-7",
          title: "다섯 매장에 점장 배치",
          go: "staff",
          desc: "영업 중인 매장 다섯 곳의 점장 자리를 모두 채운다.",
          cond: {kind: "managerCount", n: 5},
          cash: 900000,
          exp: 700
        }
      ],
      subs: [
        {
          id: "b11-1",
          lane: "건물 경영",
          title: "5층 증축",
          go: "bld",
          desc: "건물 관리에서 5층까지 증축한다.",
          cond: {kind: "floors", n: 5},
          cash: 700000,
          exp: 600,
          subsubs: [
            {
              id: "b11-1a",
              kind: "intro",
              title: "꼭대기까지",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "5층이 마지막이에요."},
                {who: "주인공", text: "4·5층은 창문이 좀 다르던데."},
                {who: "조조", text: "3층 창문을 그대로 이어 쌓아요."},
                {who: "조조", text: "꼭대기까지 올려 봐요."}
              ]
            },
            {
              id: "b11-1b",
              kind: "after",
              title: "옥상 간판",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "층이 오르면 간판도 따라 올라가요."},
                {who: "주인공", text: "옥상 간판 말이지?"},
                {who: "조조", text: "네, 현수막도 같이요."},
                {who: "조조", text: "높이 올라갈수록 눈에 띄죠."}
              ],
            },
            {
              id: "b11-1c",
              kind: "after",
              title: "꼭대기에서 보는 동네",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "5층에서 보면 동네가 다 보여요."},
                {who: "주인공", text: "판이 작아 보이는군요."}
              ]
            }
          ]
        },
        {
          id: "b11-2",
          lane: "직원 육성",
          title: "직원 8명",
          go: "staffHire",
          desc: "직원·알바를 모두 합쳐 8명을 둔다.",
          cond: {kind: "staffCount", n: 8},
          cash: 600000,
          exp: 550,
          subsubs: [
            {
              id: "b11-2a",
              kind: "intro",
              title: "식구가 늘면 나가는 돈도",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "식구가 늘면 나가는 돈도 늘어요."},
                {who: "주인공", text: "월급만 오르는 게 아니고?"},
                {who: "조조", text: "급여세도 같이 오르죠."},
                {who: "조조", text: "매출이 받쳐 줘야 해요."}
              ]
            },
            {
              id: "b11-2b",
              kind: "after",
              title: "열 사람의 자리",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "점장 다섯, 직원 다섯이면 열 명이죠."},
                {who: "주인공", text: "이사회에 갈 체력이 되려나."},
                {who: "조조", text: "그 정도면 충분해요."},
                {who: "조조", text: "열 사람의 자리를 채워 봐요."}
              ],
            },
            {
              id: "b11-2c",
              kind: "after",
              title: "급여 명세서",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "식구가 여덟이면 명세서도 여덟 장이죠."},
                {who: "주인공", text: "한 명 한 명이 자산입니다."}
              ]
            }
          ]
        },
        {
          id: "b11-3",
          lane: "기록과 자산",
          title: "예금 3,000만 원",
          go: "bank",
          desc: "은행 예금 잔액을 3,000만 원 이상으로 만든다.",
          cond: {kind: "savings", n: 30000000},
          cash: 600000,
          exp: 600,
          subsubs: [
            {
              id: "b11-3a",
              kind: "intro",
              title: "예금과 대출",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "예금에는 이자가 붙어요."},
                {who: "주인공", text: "대출 이자는?"},
                {who: "조조", text: "하루 0.8% 복리. 꽤 비싸죠."},
                {who: "조조", text: "빚은 빨리 갚는 게 좋아요."}
              ]
            },
            {
              id: "b11-3b",
              kind: "after",
              title: "첫 주식, 남화 막걸리",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "10%가 되면 장보가 움직여요."},
                {who: "주인공", text: "그 사람, 만만치 않던데."},
                {who: "조조", text: "우린 18.5%까지 모입니다."},
                {who: "조조", text: "첫 주식, 남화 막걸리부터죠."}
              ],
            },
            {
              id: "b11-3c",
              kind: "after",
              title: "이자의 방향",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "예금 이자는 우리 편, 대출은 반대예요."},
                {who: "주인공", text: "방향을 잘 골라야겠네요."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 12,
      title: "최대주주",
      guide: "조조",
      from: "후반 ②",
      line: "지분 15.5%, 남화 본사에 선다.",
      scene: {
        title: "최대주주",
        art: "assets/story/new-namhwa-hq.webp?v=story-1220g",
        lines: [
          {who: "조조", text: "여기가 남화 막걸리 본사예요."},
          {who: "주인공", text: "양조장도, 회장실도 한눈에 보이네."},
          {who: "조조", text: "지분 15.5%면 이제 남이 아니죠."},
          {who: "주인공", text: "판을 뒤집을 준비는 됐습니다."}
        ]
      },
      outroScene: {
        title: "고백, 그리고 이별",
        art: "assets/story/story-11-seoha-confession.webp?v=story-1220g",
        lines: [
          {who: "주인공", text: "서하야. 내가… 좋아합니다."},
          {who: "서하", text: "…사장님."},
          {who: "주인공", text: "대답을 듣고 싶어요."},
          {who: "서하", text: "…미안해요. 저는 갈게요."}
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s12-1",
          title: "지분 13% 확보",
          go: "bank",
          desc: "남화 막걸리 지분 13% 이상을 확보하고, 4종목 보유와 직원 9명을 채운다.",
          cond: {kind: "stake", n: 13},
          more: [{kind: "stockKinds", n: 4}, {kind: "staffCount", n: 9}],
          cash: 800000,
          exp: 700,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s12-2",
          title: "투자 다섯 종목",
          go: "bank",
          desc: "다섯 종목을 모두 한 주 이상 보유하고, 수락한 뒤 장수 점장을 2명 더 뽑으며 월급 인상 3회를 채운다.",
          cond: {kind: "stockKinds", n: 5},
          more: [{kind: "managers", n: 2}, {kind: "raises", n: 3}],
          cash: 600000,
          exp: 600
        },
        {
          id: "s12-3",
          title: "스카우트 제의",
          go: "hire",
          desc: "스카우트 제의로 장수 한 명을 데려오고, 점장 5곳 배치와 예금 3,000만 원을 채운다.",
          cond: {kind: "scout", n: 1},
          more: [{kind: "managerCount", n: 5}, {kind: "savings", n: 30000000}],
          cash: 700000,
          exp: 650
        },
        {
          id: "s12-4",
          title: "지분 15.5% 확보",
          go: "bank",
          desc: "13%를 넘긴 뒤 15.5%까지 확보한다. 수락한 뒤 장수 점장을 2명 더 뽑고, 스탯 20포인트도 채운다.",
          cond: {kind: "stakeSteps", steps: [13, 15.5]},
          more: [{kind: "managers", n: 2}, {kind: "stat", n: 20}],
          cash: 1000000,
          exp: 800
        },
        {
          id: "s12-5",
          title: "캐릭터 도감",
          go: "catalog",
          desc: "캐릭터 도감을 확인하고, 수락한 뒤 장수 점장을 2명 더 뽑으며 점장 뽑기 누적 7회를 채운다.",
          cond: {kind: "check", key: "catalog"},
          more: [{kind: "managers", n: 2}, {kind: "draw", target: "manager", n: 7}],
          cash: 500000,
          exp: 600
        },
        {
          id: "s12-6",
          title: "네 번째 매장",
          go: "bld",
          desc: "영업 중인 매장을 네 곳으로 늘린다.",
          cond: {kind: "stores", n: 4},
          cash: 1000000,
          exp: 750
        },
        {
          id: "s12-7",
          title: "은행 예금 4,000만 원",
          go: "bank",
          desc: "은행에 예금을 4,000만 원까지 모아 둔다.",
          cond: {kind: "savings", n: 40000000},
          cash: 1000000,
          exp: 750
        }
      ],
      subs: [
        {
          id: "b12-1",
          lane: "건물 경영",
          title: "업종 세 가지",
          go: "bld",
          desc: "서로 다른 업종으로 영업 중인 매장을 세 곳 만든다.",
          cond: {kind: "shopKinds", n: 3},
          cash: 700000,
          exp: 600,
          subsubs: [
            {
              id: "b12-1a",
              kind: "intro",
              title: "열두 가지 업종",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "업종이 열두 가지나 있어요."},
                {who: "주인공", text: "어떤 게 있지?"},
                {who: "조조", text: "편의점, 카페, 광고회사, 배달, 뷰티, 약국, 베이커리, 치킨호프…"},
                {who: "조조", text: "PC방, 헬스, 스터디카페, 펫샵까지요."}
              ]
            },
            {
              id: "b12-1b",
              kind: "after",
              title: "층마다 다른 얼굴",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "업종을 바꾸면 100만 원이에요."},
                {who: "주인공", text: "층마다 다르게 할 수도 있나?"},
                {who: "조조", text: "그림과 현수막 문구도 바뀌죠."},
                {who: "조조", text: "층마다 다른 얼굴을 가질 수 있어요."}
              ],
            },
            {
              id: "b12-1c",
              kind: "after",
              title: "간판이 다른 거리",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "업종이 셋이면 간판도 셋이죠."},
                {who: "주인공", text: "걸어 들어오는 손님도 다르겠네요."}
              ]
            }
          ]
        },
        {
          id: "b12-2",
          lane: "직원 육성",
          title: "사장 등급",
          go: "staff",
          desc: "직원 한 명을 사장(5등급)까지 승급시킨다.",
          cond: {kind: "rankUp", n: 5},
          cash: 1000000,
          exp: 700,
          subsubs: [
            {
              id: "b12-2a",
              kind: "intro",
              title: "등급 배율",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "사장 등급은 급여가 1.75배예요."},
                {who: "주인공", text: "올리려면 얼마나 필요한데?"},
                {who: "조조", text: "레벨 17, 인상 8회, 1,200만 원이요."},
                {who: "조조", text: "능력치도 +22나 오르죠."}
              ]
            },
            {
              id: "b12-2b",
              kind: "after",
              title: "회장 한 자리",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "회장 등급은 6등급, 한 자리뿐이에요."},
                {who: "주인공", text: "남화 막걸리 회장 말이지."},
                {who: "조조", text: "네, 그 사람 하나뿐이었죠."},
                {who: "조조", text: "우린 우리 자리에서 최선을 다하면 돼요."}
              ],
            },
            {
              id: "b12-2c",
              kind: "after",
              title: "한 자리뿐인 등급",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "사장 등급 위는 딱 한 자리예요."},
                {who: "주인공", text: "그 자리를 우리 사람이 앉겠습니다."}
              ]
            }
          ]
        },
        {
          id: "b12-3",
          lane: "기록과 자산",
          title: "명물 5개",
          go: "myeongmul",
          desc: "명물을 모두 합쳐 5개 이상 제작한다.",
          cond: {kind: "crafted", n: 5},
          cash: 700000,
          exp: 600,
          subsubs: [
            {
              id: "b12-3a",
              kind: "intro",
              title: "명물 도감",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "명물 도감은 69종이에요."},
                {who: "주인공", text: "66종에 증거 3종까지?"},
                {who: "조조", text: "네, 등급별로 빛깔이 다르죠."},
                {who: "조조", text: "다섯 개쯤 모으면 도감이 차요."}
              ]
            },
            {
              id: "b12-3b",
              kind: "after",
              title: "실적을 도감으로",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "도감에서 만난 인물을 비교해 보세요."},
                {who: "주인공", text: "아직 못 만난 사람도 있어."},
                {who: "조조", text: "그게 다음 목표가 되죠."},
                {who: "조조", text: "실적을 도감으로 남기는 거예요."}
              ],
            },
            {
              id: "b12-3c",
              kind: "after",
              title: "도감의 빈칸",
              who: "조조",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "조조", text: "다섯 개가 모이면 도감이 꽉 차요."},
                {who: "주인공", text: "빈칸이 다음 목표겠네요."}
              ]
            }
          ]
        }
      ]
    },
    {
      n: 13,
      title: "마지막 이사회",
      guide: "황보숭",
      from: "최종",
      line: "지분 18.5%, 이사회.",
      scene: {
        title: "마지막 이사회",
        art: "assets/story/story-9-board-meeting.webp?v=story-1220g",
        playRecorder: true,
        lines: [
          {who: "황보숭", text: "지분 18.5%, 최대 주주입니다."},
          {who: "남화노선", text: "…서류는 어쩔 수 없었네."},
          {who: "주인공", text: "녹음기, 지금 들려드리죠."},
          {who: "서하", text: "…아버지? 그 목소리, 알아요."}
        ]
      },
      ending: {
        badge: "SEASON 1 END · 시즌 2 예고",
        scenes: [
          {
            title: "옆 가게 사장, 초선",
            art: "assets/story/story-12-choseon-arrive.webp?v=4034bac",
            lines: [
              {who: "초선", text: "사장님, 여기 가게 입주 신청하러 왔어요."},
              {who: "주인공", text: "…어느 가게 말씀이시죠?"},
              {who: "초선", text: "옆 가게 사장 초선이에요. 잘 부탁해요."}
            ]
          },
          {
            title: "남화유통을 노리는 손",
            art: "assets/story/story-12-season2-dongtak.webp?v=6b6ef40",
            lines: [
              {who: "속보", text: "중국계 대형 광고 기업, 한국 상륙."},
              {who: "속보", text: "남화유통 인수를 전격 선언했습니다."},
              {who: "동탁", text: "남화유통은 이제 우리가 가져간다."},
              {who: "동탁", text: "한국 시장의 판을 새로 짜겠어."}
            ]
          },
          {
            title: "회장 동탁, 사장 여포",
            art: "assets/story/story-12-season2-yeopo.webp?v=story-1220g",
            lines: [
              {who: "여포", text: "사장 여포. 판을 뒤집으러 왔습니다."},
              {who: "동탁", text: "여포, 남화 막걸리부터 시작하지."},
              {who: "여포", text: "한 잔에 사겠습니다."}
            ]
          }
        ]
      },
      clearReward: {
        coin: {kind: "manager", n: 1}
      },
      quests: [
        {
          id: "s13-1",
          title: "지분 18.5% 확보",
          go: "bank",
          desc: "남화 막걸리 지분 18.5% 이상과 명물 6개를 갖추고, 수락한 뒤 장수 점장을 2명 더 뽑는다.",
          cond: {kind: "stake", n: 18.5},
          more: [{kind: "crafted", n: 6}, {kind: "managers", n: 2}],
          cash: 1000000,
          exp: 900,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s13-2",
          title: "다섯 층 영업",
          go: "bld",
          desc: "다섯 층 매장을 모두 영업하고(업종 5가지), 스탯 25포인트를 배분한다.",
          cond: {kind: "stores", n: 5},
          more: [{kind: "shopKinds", n: 5}, {kind: "stat", n: 25}],
          cash: 1000000,
          exp: 800
        },
        {
          id: "s13-3",
          title: "열 사람의 식구",
          go: "staffHire",
          desc: "직원·알바를 모두 합쳐 10명으로 늘리고, 점장 6곳 배치와 월급 인상 4회를 채운다.",
          cond: {kind: "staffCount", n: 10},
          more: [{kind: "managerCount", n: 6}, {kind: "raises", n: 4}],
          cash: 1000000,
          exp: 800,
          coin: {kind: "staff", n: 1}
        },
        {
          id: "s13-4",
          title: "이사회 소집",
          go: "bank",
          desc: "지분 18.5% 이상으로 이사회 장면을 열고, 수락한 뒤 장수 점장을 2명 더 뽑으며 예금 5,000만 원을 갖춘다.",
          cond: {kind: "board"},
          more: [{kind: "managers", n: 2}, {kind: "savings", n: 50000000}],
          cash: 500000,
          exp: 700,
          memo: "이사회 개최 조건 = 지분 18.5% 이상 + 13장 장면 열람(15.5%에서는 열리지 않는다)"
        },
        {
          id: "s13-6",
          title: "명물 일곱 가지 제작",
          go: "myeongmul",
          desc: "명물 아이템을 하나 더 제작해 일곱 가지를 갖춘다.",
          cond: {kind: "crafted", n: 7},
          cash: 1000000,
          exp: 800
        },
        {
          id: "s13-7",
          title: "은행 예금 6,000만 원",
          go: "bank",
          desc: "은행에 예금을 6,000만 원까지 모아 둔다.",
          cond: {kind: "savings", n: 60000000},
          cash: 1000000,
          exp: 800
        },
        {
          id: "s13-5",
          title: "마지막 이사회 · 남화노선",
          go: "story",
          desc: "녹음기를 공개해 회장을 해임하고, 아버지와의 약속을 지켜 온 남화노선이 내 가게의 점장으로 합류한다.",
          cond: {kind: "finale"},
          exp: 1500,
          join: "남화노선"
        }
      ],
      subs: [
        {
          id: "b13-1",
          lane: "건물 경영",
          title: "누적 매출 3,000만 원",
          go: "revenue",
          desc: "누적 매출 3,000만 원을 달성한다.",
          cond: {kind: "revenue", n: 30000000},
          cash: 1000000,
          exp: 800,
          subsubs: [
            {
              id: "b13-1a",
              kind: "intro",
              title: "이사회에 낼 장부",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "이사회에 낼 장부는 준비됐습니까?"},
                {who: "주인공", text: "매출 관리의 그래프면 되나요?"},
                {who: "황보숭", text: "7일과 4주 그래프면 충분합니다."},
                {who: "황보숭", text: "숫자가 곧 우리 편입니다."}
              ]
            },
            {
              id: "b13-1b",
              kind: "after",
              title: "숫자는 거짓말을 안 한다",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "숫자는 거짓말을 안 합니다."},
                {who: "주인공", text: "층별 비중이 그렇게 중요한가요?"},
                {who: "황보숭", text: "어느 매장이 회사를 먹여 살렸는지 보입니다."},
                {who: "황보숭", text: "이사회에서 그걸 보여 주십시오."}
              ],
            },
            {
              id: "b13-1c",
              kind: "after",
              title: "장부의 마지막 줄",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "장부 마지막 줄까지 숫자가 맞습니다."},
                {who: "주인공", text: "이제 이사회에 들고 가죠."}
              ]
            }
          ]
        },
        {
          id: "b13-2",
          lane: "직원 육성",
          title: "점장 5명",
          go: "staff",
          desc: "다섯 매장에 점장을 한 명씩 앉힌다.",
          cond: {kind: "managerCount", n: 5},
          cash: 800000,
          exp: 800,
          subsubs: [
            {
              id: "b13-2a",
              kind: "intro",
              title: "다섯 층, 다섯 점장",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "다섯 층, 다섯 점장이 필요합니다."},
                {who: "주인공", text: "네 명은 이미 있지 않나요?"},
                {who: "황보숭", text: "모두 점장이 있어야 '회사'라고 말할 수 있습니다."},
                {who: "황보숭", text: "빈자리 하나만 더 채우십시오."}
              ]
            },
            {
              id: "b13-2b",
              kind: "after",
              title: "회장실의 이름들",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "장각은 사장이고, 장보·장량은 이사입니다."},
                {who: "주인공", text: "회장 아래 조직도가 그려지네요."},
                {who: "황보숭", text: "회장실의 이름들, 이제 알겠습니까?"},
                {who: "황보숭", text: "우리가 서 있을 자리도 정해져 있습니다."}
              ],
            },
            {
              id: "b13-2c",
              kind: "after",
              title: "다섯 자리의 이름",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "다섯 점장의 이름이 모두 올랐습니다."},
                {who: "주인공", text: "빈자리 없이 회사가 섰네요."}
              ]
            }
          ]
        },
        {
          id: "b13-3",
          lane: "기록과 자산",
          title: "예금 5,000만 원",
          go: "bank",
          desc: "은행 예금 잔액을 5,000만 원 이상으로 만든다.",
          cond: {kind: "savings", n: 50000000},
          cash: 800000,
          exp: 800,
          subsubs: [
            {
              id: "b13-3a",
              kind: "intro",
              title: "최대주주의 뒷주머니",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "지분 18.5%를 들었습니까?"},
                {who: "주인공", text: "네, 최대주주입니다."},
                {who: "황보숭", text: "그래도 회사가 돌아갈 현금이 남아야 합니다."},
                {who: "황보숭", text: "최대주주의 뒷주머니는 두꺼워야 하죠."}
              ]
            },
            {
              id: "b13-3b",
              kind: "after",
              title: "약속은 지켜진다",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "회장님이 아버지께 하신 말이 있습니다."},
                {who: "주인공", text: "무슨 말이죠?"},
                {who: "황보숭", text: "열 번의 수업을 마치면, 점장으로 함께 일하겠다고."},
                {who: "황보숭", text: "…그 약속, 이제 지킬 차례입니다."}
              ],
            },
            {
              id: "b13-3c",
              kind: "after",
              title: "남은 돈의 무게",
              who: "황보숭",
              cash: 100000,
              exp: 50,
              lines: [
                {who: "황보숭", text: "예금이 남아야 회사가 버팁니다."},
                {who: "주인공", text: "뒷주머니, 단단히 채워 두죠."}
              ]
            }
          ]
        }
      ]
    }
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
      sb.subsubs = Array.isArray(sb.subsubs) ? sb.subsubs : [];
      for (var ssi = 0; ssi < sb.subsubs.length; ssi += 1) {
        sb.subsubs[ssi].chapter = CHAPTERS[ci].n;
        sb.subsubs[ssi].subId = sb.id;
      }
    }
  }


  /* ── 5장 '반갑지 않은 손님' — 장각의 부하 장보·장량 (2026-12-26 현민 님 확정) ────────────
     · 5-3(2층 매장 장보) · 5-4(좌측 확장부지 장량) · 5-5(텃밭 장량·장보)는 그 퀘스트가
       '진행 중'일 때만 — 지금 장의 차례가 된 메인 항목이고 [수락]으로 시작한 뒤, 아직
       퇴치·완료 전일 때만 — 모습을 드러내고 매출을 깎는다. 다른 장·퇴치 뒤·완료 뒤에는 절대 깎지 않는다.
     · 퇴치 기록은 story.banished[키] = true. 키는 "s5-3:장보" 처럼 '퀘스트id:이름'.
     · 배율 — 2층 매장 매출 -25% · 좌측 확장부지 매출 -25% · 텃밭(남은 사람 1명당) 모든 매장 매출 -10% 와
       텃밭 수확 -25%. 모두 storeSalesAmount · lotIncomeAmount · harvestPlot 한 곳에서만 곱한다.
     · 그림은 저장소에 이미 있는 SD(assets/sd/장보.webp · assets/sd/장량.webp)를 그대로 쓴다. */
  var INTRUDERS = [
    {
      key: "s6-3:장보", quest: "s6-3", who: "장보", place: "floor2", floor: 2,
      penalty: 0.25, harvest: 0,
      title: "악플러 장보", tag: "악플러 · 장보", short: "매출 -25%",
      note: "2층 매장 매출 -25% · 장보를 눌러 내쫓기",
      sprite: "assets/sd/장보.webp",
      bubble: ["여기 별점 1점이네", "이 가게 소문 안 좋던데", "사장님 나와 보세요"],
      banish: {
        title: "악플러 장보",
        badge: "6장 · 2층 매장",
        lines: [
          {who: "장보", text: "사장님, 리뷰에 별점이 왜 이렇게 박혀요? 힘 좀 빼시죠."},
          {who: "주인공", text: "할 말 없으면 나가 주세요."},
          {who: "장보", text: "…기억해 두시죠."}
        ]
      }
    },
    {
      key: "s6-4:장량", quest: "s6-4", who: "장량", place: "lot", floor: 0,
      penalty: 0.25, harvest: 0,
      title: "확장부지의 장량", tag: "시비 · 장량", short: "매출 -25%",
      note: "좌측 확장부지 매출 -25% · 장량을 눌러 내쫓기",
      sprite: "assets/sd/장량.webp",
      bubble: ["이 땅, 우리 땅이에요", "서류부터 다시 보시죠", "장부가 이상한데요?"],
      banish: {
        title: "확장부지의 장량",
        badge: "6장 · 확장부지",
        lines: [
          {who: "장량", text: "이 땅, 서류가 잘못됐어요. 처음부터 다시 보시죠."},
          {who: "주인공", text: "우리 땅입니다. 나가세요."},
          {who: "장량", text: "…흥, 나중에 서류 들고 다시 오죠."}
        ]
      }
    },
    {
      key: "s6-5:장량", quest: "s6-5", who: "장량", place: "garden", floor: 0,
      penalty: 0.10, harvest: 0.25,
      title: "텃밭의 장량", tag: "텃밭 · 장량", short: "수확 -25%",
      note: "텃밭 방해 · 남은 사람 1명당 모든 매장 매출 -10% · 수확 -25%",
      sprite: "assets/sd/장량.webp",
      bubble: ["이 밭, 절반은 우리 땅입니다", "수확 계산 다시 해 드리죠"],
      banish: {
        title: "텃밭의 장량",
        badge: "6장 · 텃밭",
        lines: [
          {who: "장량", text: "이 밭, 절반은 우리 땅입니다. 장부를 보시죠."},
          {who: "주인공", text: "장부 장난은 그만두고 나가세요."}
        ]
      }
    },
    {
      key: "s6-5:장보", quest: "s6-5", who: "장보", place: "garden", floor: 0,
      penalty: 0.10, harvest: 0.25,
      title: "텃밭의 장보", tag: "텃밭 · 장보", short: "수확 -25%",
      note: "텃밭 방해 · 남은 사람 1명당 모든 매장 매출 -10% · 수확 -25%",
      sprite: "assets/sd/장보.webp",
      bubble: ["이 흙 냄새 별로네요", "별점 1점이겠어요"],
      banish: {
        title: "텃밭의 장보",
        badge: "6장 · 텃밭",
        lines: [
          {who: "장보", text: "사장님, 이 흙 냄새 별로네요. 별점 1점이겠어요."},
          {who: "주인공", text: "그 말은 밖에 나가서 하세요."}
        ]
      }
    }
  ];

  function banishedMap(business) {
    var story = storyOf(business);
    if (!story) return {};
    if (!story.banished || typeof story.banished !== "object" || Array.isArray(story.banished)) story.banished = {};
    return story.banished;
  }
  function ch6Record(business) {
    var story = storyOf(business);
    if (!story) return {};
    if (!story.ch6 || typeof story.ch6 !== "object" || Array.isArray(story.ch6)) story.ch6 = {};
    return story.ch6;
  }
  /* 이 퀘스트가 지금 '진행 중'인가 — 지금 장의 차례가 된 첫 미완료 메인 항목이고 [수락]으로 시작했으며 아직 완료 전. */
  function questOngoing(business, questId) {
    var story = storyOf(business);
    if (!story || !questId) return false;
    if (story.cleared.indexOf(questId) >= 0) return false;
    if (Number(story.chapter) !== (questId === "s7-2" ? 7 : 6)) return false;
    var ch = chapterOf(story.chapter);
    var q = null;
    for (var i = 0; i < ch.quests.length; i += 1) {
      if (ch.quests[i].id === questId) { q = ch.quests[i]; break; }
    }
    if (!q) return false;
    if (!questUnlocked(q, business)) return false;
    return questStarted(questId, business);
  }
  function intruderActive(business, intr) {
    if (!intr) return false;
    if (!questOngoing(business, intr.quest)) return false;
    return banishedMap(business)[intr.key] !== true;
  }
  function activeIntruders(business, place) {
    var out = [];
    for (var i = 0; i < INTRUDERS.length; i += 1) {
      var intr = INTRUDERS[i];
      if (place && intr.place !== place) continue;
      if (intruderActive(business, intr)) out.push(intr);
    }
    return out;
  }
  function intruderByKey(key) {
    for (var i = 0; i < INTRUDERS.length; i += 1) if (INTRUDERS[i].key === key) return INTRUDERS[i];
    return null;
  }
  /* 매장(층·부지) 하나에 곱하는 장보·장량 방해 배율 — 진행 중인 퀘스트가 없으면 정확히 1. */
  function intruderSalesMultiplier(business, store) {
    if (!business || !store) return 1;
    var mult = 1;
    var floors = floorsOf(business);
    var lots = Array.isArray(business && business.lots) ? business.lots : [];
    var floorIndex = floors.indexOf(store);
    var lotIndex = lots.indexOf(store);
    for (var i = 0; i < INTRUDERS.length; i += 1) {
      var intr = INTRUDERS[i];
      if (!intruderActive(business, intr)) continue;
      if (intr.place === "floor2") {
        if (floorIndex === (intr.floor || 2) - 1) mult *= (1 - intr.penalty);
      } else if (intr.place === "lot") {
        if (lotIndex === 0) mult *= (1 - intr.penalty);
      } else if (intr.place === "garden") {
        /* 텃밭 방해 — 남은 사람 수만큼 모든 매장 매출에 반영된다. */
        mult *= (1 - intr.penalty);
      }
    }
    return mult;
  }
  /* 텃밭 수확 배율 — 남아 있는 텃밭 방해꾼 수만큼 수확이 줄어든다(최소 1개는 남긴다). */
  function intruderHarvestMultiplier(business) {
    var list = activeIntruders(business, "garden");
    var mult = 1;
    for (var i = 0; i < list.length; i += 1) mult *= (1 - (list[i].harvest || 0));
    return mult;
  }
  function markBanished(business, key) {
    if (!business || !key) return false;
    banishedMap(business)[key] = true;
    return true;
  }
  /* 침입자를 누르면(또는 퇴치 버튼) — 짧은 대면 대사 → [퇴치] → story.banished 기록 → onDone. */
  function openIntruderBanish(business, key, onDone) {
    var intr = intruderByKey(key);
    if (!business || !intr || !intruderActive(business, intr)) return false;
    var finish = function () {
      markBanished(business, intr.key);
      persistStory();
      if (typeof onDone === "function") onDone(intr);
    };
    var scene = intr.banish || {};
    var lines = Array.isArray(scene.lines) && scene.lines.length ? scene.lines : [{who: "", text: intr.who + "을(를) 내쫓았다."}];
    if (typeof window.SGBShowStoryScene === "function") {
      try {
        window.SGBShowStoryScene({
          badge: scene.badge || ("6장 · " + intr.title),
          scenes: [{ title: scene.title || intr.title, lines: lines }],
          button: "퇴치",
          onClose: finish
        });
        return true;
      } catch (error) { /* 장면을 못 띄우면 바로 퇴치 */ }
    }
    finish();
    return true;
  }

  /* ── 5-6 '남화 본사 찾아가기' — 메인 화면에서 남화그룹 본사를 누르면 1층 로비 대면 장면 ── */
  function namhwaHwangPending(business) {
    return Boolean(questOngoing(business, "s7-2") && !storyOf(business).namhwaHwangFound);
  }
  function findNamhwaHwang(business) {
    if (!namhwaHwangPending(business)) return false;
    storyOf(business).namhwaHwangFound = true;
    persistStory();
    return true;
  }
  function namhwaLobbyActive(business) {
    if (!business || !questOngoing(business, "s6-6")) return false;
    return ch6Record(business).lobbySeen !== true;
  }
  function openNamhwaLobby(business, onDone) {
    if (!business || !namhwaLobbyActive(business)) return false;
    var ch = chapterOf(6);
    var q = null;
    for (var i = 0; i < ch.quests.length; i += 1) if (ch.quests[i].id === "s6-6") { q = ch.quests[i]; break; }
    var scene = q && q.startScene;
    if (!scene) return false;
    /* 3컷(scenes) — 컷마다 그림(art)과 대사를 따로 넘긴다. 옛 한 컷(lines) 데이터도 그대로 받는다. */
    var cuts = [];
    var k;
    if (Array.isArray(scene.scenes) && scene.scenes.length) {
      for (k = 0; k < scene.scenes.length; k += 1) {
        var cut = scene.scenes[k];
        if (!cut || !Array.isArray(cut.lines) || !cut.lines.length) continue;
        cuts.push({
          title: cut.title || scene.title || "남화 막걸리 본사 · 1층 로비",
          art: cut.art || "",
          lines: cut.lines.slice()
        });
      }
    }
    if (!cuts.length && Array.isArray(scene.lines) && scene.lines.length) {
      cuts.push({ title: scene.title || "남화 막걸리 본사 · 1층 로비", art: scene.art || "", lines: scene.lines.slice() });
    }
    if (!cuts.length) return false;
    var finish = function () {
      ch6Record(business).lobbySeen = true;
      persistStory();
      if (typeof onDone === "function") onDone();
    };
    if (typeof window.SGBShowStoryScene === "function") {
      try {
        window.SGBShowStoryScene({
          badge: scene.badge || "6장 · 반갑지 않은 손님",
          scenes: cuts,
          button: "확인",
          onClose: finish
        });
        return true;
      } catch (error) { /* 장면을 못 띄우면 바로 방문 기록 */ }
    }
    finish();
    return true;
  }

  /* ── 5-7 '남화노선을 넘어서' — 시작 시점 층수 + 1층 증축(완공) ──────────────────────
     · [수락] 순간의 완공 층수를 story.ch6.expansionBase 에 남긴다(startQuest).
     · 기준점이 없는 저장본은 처음 판정할 때의 층수를 기준점으로 삼는다(gardenBase 와 같은 방식).
     · 이미 최고 층(ECONOMY.maxFloors = 5)이면 더 올릴 수 없으니 완료로 처리한다. */
  function completedFloorCount(business) {
    var floors = floorsOf(business);
    var n = 0;
    for (var i = 0; i < floors.length; i += 1) {
      var f = floors[i];
      if (f && f.status === "building") continue;
      n += 1;
    }
    return n;
  }
  function floorCap() {
    var eco = null;
    try { if (typeof ECONOMY !== "undefined") eco = ECONOMY; } catch (error) { eco = null; }
    if (!eco && window.ECONOMY) eco = window.ECONOMY;
    var cap = eco && Number(eco.maxFloors);
    return Number.isFinite(cap) && cap > 0 ? Math.floor(cap) : 5;
  }
  /* record=true 면 기준점이 없을 때 지금 층수를 저장본에 남긴다(실제 판정용). */
  function expansionState(business, record) {
    var story = storyOf(business);
    var ch6 = ch6Record(business);
    var now = completedFloorCount(business);
    var cap = floorCap();
    if (now >= cap) return {ok: true, now: now, base: now, cap: cap, target: cap, full: true};
    var raw = ch6.expansionBase;
    var base = Number(raw);
    var hasBase = raw !== undefined && raw !== null && Number.isFinite(base) && base >= 1;
    if (!hasBase) {
      base = now;
      if (record && story) ch6.expansionBase = base;
      hasBase = true;
    }
    return {ok: now >= base + 1, now: now, base: base, cap: cap, target: Math.min(cap, base + 1), full: false};
  }

  /* ── [수락] 뒤 한 번 보여 주는 퀘스트 시작 장면(startScene) — 5-2·5-3·5-4·5-5·5-7 ───────────
     guide.js 의 [시작 · ⚡5] 버튼과 management.js 스토리 창의 [수락] 이 startQuest 가 성공한 직후
     playQuestStartScene(id, business, onDone) 을 부른다. 본 기록은 story.startScenes[id] = true.
     장면은 기존 특별 장면 모달(SGBShowStoryScene — 글·화자 얼굴)을 그대로 쓴다. */
  function startSceneOf(questId) {
    /* s5-6 '남화 본사 찾아가기'의 startScene 은 [수락] 때가 아니라
       메인 화면에서 남화그룹 본사를 누르는 순간(openNamhwaLobby)에 보여 준다. */
    if (questId === "s6-6") return null;
    var rows = allQuests();
    for (var i = 0; i < rows.length; i += 1) {
      if (rows[i].quest.id === questId) return rows[i].quest.startScene || null;
    }
    return null;
  }
  function startSceneSeen(business, questId) {
    var story = storyOf(business);
    return Boolean(story && story.startScenes && story.startScenes[questId] === true);
  }
  function playQuestStartScene(questId, business, onClose) {
    var scene = startSceneOf(questId);
    if (!scene || !business || !Array.isArray(scene.lines) || !scene.lines.length) return false;
    if (startSceneSeen(business, questId)) return false;
    /* 같은 순간에 다시 불리지 않게 먼저 본 것으로 남긴다. */
    var story = storyOf(business);
    if (!story) return false;
    if (!story.startScenes || typeof story.startScenes !== "object" || Array.isArray(story.startScenes)) story.startScenes = {};
    story.startScenes[questId] = true;
    persistStory();
    var finish = function () { if (typeof onClose === "function") onClose(); };
    if (typeof window.SGBShowStoryScene === "function") {
      try {
        window.SGBShowStoryScene({
          badge: scene.badge || "스토리 퀘스트",
          /* 2026-12-28 현민 님 — startScene.bust(상체 컷 목록)가 있으면 그대로 넘긴다.
             장면 모달(SGBShowStoryScene)이 배경·테두리 없이 대사 위에 얹는다. */
          scenes: [{
            title: scene.title || "",
            lines: scene.lines,
            bust: Array.isArray(scene.bust) ? scene.bust.slice() : []
          }],
          button: "계속",
          onClose: finish
        });
        return true;
      } catch (error) { /* 장면을 못 띄우면 바로 진행 */ }
    }
    finish();
    return true;
  }

  /* ── [완료] 뒤 1회 보여 주는 완료 컷신(endScene) — 2026-12-26 현민 님 5장 s5-1 '장보러 간 날' —
     장보러 나온 주인공·서하가 시장 골목에서 장보·장량과 마주치는 3컷 조우.
     보상 팝업이 닫힌 뒤(3개 화면 모두) playQuestEndScene(id, business, onDone) 이 1회 띄운다.
     본 기록은 story.questEndSeen[id] = true. 그림은 컷마다 art 가 바뀌고, {건물이름} 은 실제 건물 이름으로 치환된다. */
  function buildingNameOf(business) {
    try {
      var saved = JSON.parse(window.localStorage.getItem("sgb_beta_profile") || "null");
      if (saved && typeof saved.buildingName === "string" && saved.buildingName.trim()) return saved.buildingName.trim();
    } catch (error) { /* 아래로 */ }
    var el = document.getElementById("roofName");
    var text = el && el.textContent ? el.textContent.trim() : "";
    if (text) return text;
    return (business && typeof business.buildingName === "string" && business.buildingName.trim()) || "우리 건물";
  }
  function endSceneOf(questId) {
    var rows = allQuests();
    for (var i = 0; i < rows.length; i += 1) {
      if (rows[i].quest.id === questId) return rows[i].quest.endScene || null;
    }
    return null;
  }
  function endSceneSeen(business, questId) {
    var story = storyOf(business);
    return Boolean(story && story.questEndSeen && story.questEndSeen[questId] === true);
  }
  function fillSceneText(text, business) {
    var name = buildingNameOf(business);
    return String(text == null ? "" : text).replace(/\{건물이름\}/g, name);
  }
  function playQuestEndScene(questId, business, onClose) {
    var scene = endSceneOf(questId);
    if (!scene || !business) return false;
    var story = storyOf(business);
    if (!story) return false;
    if (endSceneSeen(business, questId)) return false;
    var rawScenes = Array.isArray(scene.scenes) ? scene.scenes
      : (Array.isArray(scene.lines) ? [{ title: scene.title || "", art: scene.art || "", lines: scene.lines }] : []);
    var scenes = [];
    for (var i = 0; i < rawScenes.length; i += 1) {
      var sc = rawScenes[i] || {};
      var lines = [];
      var rawLines = Array.isArray(sc.lines) ? sc.lines : [];
      for (var j = 0; j < rawLines.length; j += 1) {
        var line = rawLines[j];
        if (line && typeof line === "object") lines.push({ who: line.who || "", text: fillSceneText(line.text, business) });
        else lines.push({ who: "", text: fillSceneText(line, business) });
      }
      if (!lines.length) continue;
      scenes.push({ title: fillSceneText(sc.title || scene.title || "", business), art: sc.art || "", lines: lines });
    }
    if (!scenes.length) return false;
    if (!story.questEndSeen || typeof story.questEndSeen !== "object" || Array.isArray(story.questEndSeen)) story.questEndSeen = {};
    /* 한 번만 — 띄우기 전에 본 것으로 남긴다(중복 표시 방지). */
    story.questEndSeen[questId] = true;
    persistStory();
    var finish = function () { if (typeof onClose === "function") onClose(); };
    if (typeof window.SGBShowStoryScene === "function") {
      try {
        window.SGBShowStoryScene({
          badge: scene.badge || "스토리 퀘스트",
          scenes: scenes,
          button: scene.button || "확인",
          onClose: finish
        });
        return true;
      } catch (error) { /* 장면을 못 띄우면 바로 진행 */ }
    }
    finish();
    return true;
  }

  /* ── 옛 9장 저장본 → 12장 마이그레이션 (2026-12-20) ───────────────────────
     · 저장본은 지우지 않는다. 옛 chapter 를 새 chapter 로 옮기고, 옛 cleared[] 를 뜻이 같은
       새 메인 id 로 바꾼다. 지나온 장(< 새 chapter)의 메인은 자동 완료 처리하되 보상은 지급하지 않는다.
       (장 완료 점장 뽑기권도 지난 장 몫은 chapterRewards[n]=true 로 표시해 다시 주지 않는다.)
     · 옛 subs[] 는 새 subs 와 id 가 겹치지만 내용이 바뀐 것이 많아, 화면·뜻이 같은 것만
       OLD_SUB_MAP 으로 잇고 나머지는 story.legacy.subs 에 원본 그대로 보관한다.
     · 원본 chapter·cleared·subs 는 story.legacy 에 남겨 되돌아볼 수 있게 한다. */
  function migrateLegacyStory(story) {
    if (!story || story.schema === SCHEMA) return;
    var hasLegacy = story.chapter !== undefined
      || (Array.isArray(story.cleared) && story.cleared.length > 0)
      || (Array.isArray(story.subs) && story.subs.length > 0);
    if (!hasLegacy) { story.schema = SCHEMA; return; }
    var oldChapter = Math.floor(Number(story.chapter) || 1);
    var mappedChapter = OLD_CHAPTER_MAP[oldChapter] || (oldChapter > 9 ? NEVER : 1);
    var oldCleared = Array.isArray(story.cleared) ? story.cleared.slice() : [];
    var oldSubs = Array.isArray(story.subs) ? story.subs.slice() : [];
    var nextCleared = [];
    var addCleared = function (id) { if (id && nextCleared.indexOf(id) < 0) nextCleared.push(id); };
    oldCleared.forEach(function (id) { addCleared(OLD_QUEST_MAP[id] || null); });
    var rewards = story.chapterRewards && typeof story.chapterRewards === "object" && !Array.isArray(story.chapterRewards)
      ? story.chapterRewards : {};
    for (var c = 1; c < mappedChapter; c += 1) {
      var past = chapterOf(c);
      for (var i = 0; i < past.quests.length; i += 1) addCleared(past.quests[i].id);
      rewards[String(c)] = true;
    }
    var nextSubs = [];
    oldSubs.forEach(function (id) {
      var mapped = OLD_SUB_MAP[id];
      if (mapped && nextSubs.indexOf(mapped) < 0) nextSubs.push(mapped);
    });
    story.legacy = { schema: 1, chapter: oldChapter, cleared: oldCleared, subs: oldSubs, migratedAt: Date.now() };
    story.chapter = mappedChapter;
    story.cleared = nextCleared;
    story.subs = nextSubs;
    story.chapterRewards = rewards;
    story.schema = SCHEMA;
  }

  /* ── 저장칸 ─────────────────────────────────────────────────────────────── */
  function storyOf(business) {
    if (!business || typeof business !== "object") return null;
    var story = business.story;
    if (!story || typeof story !== "object" || Array.isArray(story)) story = business.story = {};
    migrateLegacyStory(story);
    var chapter = Math.floor(Number(story.chapter) || 1);
    story.chapter = Math.min(NEVER, Math.max(1, chapter));
    if (!Array.isArray(story.cleared)) story.cleared = [];
    story.cleared = story.cleared.filter(function (id) { return typeof id === "string" && id; });
    if (!Array.isArray(story.subs)) story.subs = [];
    story.subs = story.subs.filter(function (id) { return typeof id === "string" && id; });
    if (!Array.isArray(story.subsubsRead)) story.subsubsRead = [];
    story.subsubsRead = story.subsubsRead.filter(function (id) { return typeof id === "string" && id; });
    /* 2026-12-21 (story-1221c) — 보상 수령 뒤 이어서 띄울 인물 대사 대기열.
       s1-8(노식 점장 배치) → "nosikAlbaAsk". (2026-12-24 nosikAlbaAsk · 2026-12-25 seohaPlaced 는
       더 이상 넣지 않는다 — 옛 저장본의 대기열 값은 guide.js 가 건너뛴다.) */
    if (!Array.isArray(story.pendingLines)) story.pendingLines = [];
    story.pendingLines = story.pendingLines.filter(function (id) { return typeof id === "string" && id; });
    /* 2026-12-21 — 장 중반으로 미뤄 둔 장면(2장 장각 '첫 개업' — s2-6 보상 수령 직후 1회).
       pendingScenes: 아직 안 보여 준 장 번호 대기열("2"), sceneShown: 이미 본 장 번호 기록. */
    if (!Array.isArray(story.pendingScenes)) story.pendingScenes = [];
    story.pendingScenes = story.pendingScenes.filter(function (id) { return typeof id === "string" && id; });
    if (!story.sceneShown || typeof story.sceneShown !== "object" || Array.isArray(story.sceneShown)) story.sceneShown = {};
    /* 2026-12-21 — 2장 1회 대화 장면(비트) 열람 기록 — estateMoran · jojoReunion · notebookFound · diningTreat. */
    if (!story.beats || typeof story.beats !== "object" || Array.isArray(story.beats)) story.beats = {};
    /* 2026-12-30 — 1회 대화 비트를 '대화를 끝까지 마친' 기록(story.beatDone).
       예전에는 대화 창이 어떤 식으로든 닫히면(취소·뒤로가기 포함) story.beats 만 true 로 찍혀,
       대화를 보지 않아도 [완료]가 뜨고 부동산 패널이 먼저 열릴 수 있었다.
       이제 noteBeat 가 story.beats 와 beatDone 을 함께 찍고, beatSeen 은 둘 다 있을 때만 완료로 본다.
       회식비 지급(diningTreat)처럼 대화 없이 기록하는 비트는 예전 기록도 그대로 인정한다.
       예전 버그로 beatDone 없이 beats 만 찍힌 1회 대화 비트는 지워, 다음에 그 대화를 다시 보여 준다. */
    if (!story.beatDone || typeof story.beatDone !== "object" || Array.isArray(story.beatDone)) story.beatDone = {};
    if (story.beats.diningTreat === true) story.beatDone.diningTreat = true;
    Object.keys(BEATS).forEach(function (beatKey) {
      if (story.beats[beatKey] === true && story.beatDone[beatKey] !== true) delete story.beats[beatKey];
    });
    /* 2026-12-26 — 6장 '반갑지 않은 손님': 장보·장량 퇴치 기록(banished) · 6장 진행 기록(ch6: lobbySeen · expansionBase)
       · [수락] 뒤 한 번 보여 준 시작 장면 기록(startScenes). */
    if (!story.banished || typeof story.banished !== "object" || Array.isArray(story.banished)) story.banished = {};
    if (!story.ch6 || typeof story.ch6 !== "object" || Array.isArray(story.ch6)) story.ch6 = {};
    if (!story.startScenes || typeof story.startScenes !== "object" || Array.isArray(story.startScenes)) story.startScenes = {};
    story.seohaCoinDraw = story.seohaCoinDraw === true;
    /* 2026-12-20 (#50085) — 달성 래치: 한 번 조건을 채운 항목 id 는 영구히 남긴다.
       완료(cleared)·서브(sub) 기록도 여기로 옮겨 적어, 재료·지분·직원을 팔거나 없애도
       완료된 퀘스트가 다시 미완료로 돌아가지 않게 한다. */
    if (!story.achieved || typeof story.achieved !== "object" || Array.isArray(story.achieved)) story.achieved = {};
    story.cleared.forEach(function (id) { story.achieved[id] = true; });
    story.subs.forEach(function (id) { story.achieved[id] = true; });
    if (!story.stakeRecord || typeof story.stakeRecord !== "object" || Array.isArray(story.stakeRecord)) story.stakeRecord = {};
    if (!story.helpers || typeof story.helpers !== "object" || Array.isArray(story.helpers)) story.helpers = {};
    if (!story.checks || typeof story.checks !== "object" || Array.isArray(story.checks)) story.checks = {};
    /* 2026-12-19 — 장 완료 화면(그 장의 장면 그림)을 이미 띄웠는지 — 장별 1회. */
    if (!story.clearSeen || typeof story.clearSeen !== "object" || Array.isArray(story.clearSeen)) story.clearSeen = {};
    if (!story.chapterRewards || typeof story.chapterRewards !== "object" || Array.isArray(story.chapterRewards)) story.chapterRewards = {};
    /* 2026-12-20 — 챕터 클리어 뽑기권을 한 번이라도 실제로 준 장의 영구 기록(chapterPaid).
       테스트 이동 버튼이 뒤로 가며 chapterRewards 를 되돌려도 이미 준 뽑기권은 다시 지급하지 않는다(중복 0).
       예전 저장본의 chapterRewards 도 이미 지급된 것으로 옮겨 적는다(그래서 다음 저장본에도 남는다). */
    if (!story.chapterPaid || typeof story.chapterPaid !== "object" || Array.isArray(story.chapterPaid)) story.chapterPaid = {};
    Object.keys(story.chapterRewards).forEach(function (rewardKey) {
      if (story.chapterRewards[rewardKey] === true) story.chapterPaid[rewardKey] = true;
    });
    /* 2026-12-20 — 신규 cond 기록 카운터(로직 2단계에서 draw·buy·scout 훅이 올린다). */
    if (!story.draws || typeof story.draws !== "object" || Array.isArray(story.draws)) story.draws = {};
    story.draws.manager = Math.max(0, Math.floor(Number(story.draws.manager) || 0));
    story.draws.staff = Math.max(0, Math.floor(Number(story.draws.staff) || 0));
    /* 2026-12-21 (#51537) — 장별 뽑기 카운터(이번 장에 들어온 뒤의 뽑기).
       예전 저장본에서 2장 진입만으로 찍혀 버린 s2-1 달성 래치(아직 수령 전)는 지운다. */
    var hadChapterDraws = !!(story.chapterDraws && typeof story.chapterDraws === "object" && !Array.isArray(story.chapterDraws));
    if (!hadChapterDraws) story.chapterDraws = {};
    if (!hadChapterDraws && story.achieved["s2-1"] === true && story.cleared.indexOf("s2-1") < 0) delete story.achieved["s2-1"];
    /* 2026-12-26 현민 님 — chapterDraw(직원·점장 뽑기 N회) 조건은 그 퀘스트를 [수락]한 뒤에 뽑은 횟수만 센다.
       수락 시점의 장별 뽑기 누계(story.chapterDraws[장])를 퀘스트별 기준선(story.questDrawBase[id])으로 남긴다. */
    if (!story.questDrawBase || typeof story.questDrawBase !== "object" || Array.isArray(story.questDrawBase)) story.questDrawBase = {};
    /* 2026-12-26 현민 님 — "모든 퀘스트는 퀘스트 수락 이후에 일어나는 일 기준"(재료 퀘스트 빼고).
       [수락]한 순간의 누적값 스냅샷(story.questBases[id]) · 시장 품목별 구매 누계(story.buyCounts) ·
       완료 컷신 1회 열람 기록(story.questEndSeen). */
    if (!story.questBases || typeof story.questBases !== "object" || Array.isArray(story.questBases)) story.questBases = {};
    /* 2026-12-27 — 점장 뽑기 코인 누적 사용 횟수(story.managerCoinUses). s2-1 '부점장 모집' 첫 줄은
       [수락]한 순간의 기준선(questBases["s2-1"].managerCoinUses)보다 뒤에 늘어난 사용만 센다 —
       1장 등 수락 전에 쓴 코인은 세지 않는다(예전 불리언 story.managerCoinUsed 는 더 이상 완료 판정에 쓰지 않는다). */
    story.managerCoinUses = Math.max(0, Math.floor(Number(story.managerCoinUses) || 0));
    if (!story.buyCounts || typeof story.buyCounts !== "object" || Array.isArray(story.buyCounts)) story.buyCounts = {};
    if (!story.questEndSeen || typeof story.questEndSeen !== "object" || Array.isArray(story.questEndSeen)) story.questEndSeen = {};
    /* 예전 코드는 수락 전에도 조건이 차면 story.achieved 에 달성 래치를 찍었다 —
       아직 [수락]하지 않은 메인 퀘스트의 옛 래치는 지워, 수락하자마자 완료로 보이지 않게 한다. */
    (function () {
      var cleared = story.cleared;
      for (var id in story.achieved) {
        if (!Object.prototype.hasOwnProperty.call(story.achieved, id)) continue;
        if (story.achieved[id] !== true) continue;
        if (cleared.indexOf(id) >= 0) continue;
        var rec = mainQuestRecord(id);
        if (!rec) continue;
        var e = business && business.energyState;
        var accepted = Boolean(e && e.started && e.started[id] === true);
        if (!accepted) delete story.achieved[id];
      }
    })();
    /* 2026-12-22 — 장별 행사(광장 행사 설치) 횟수(이번 장에 들어온 뒤의 것만) — 3장 s3-5 '앞마당 행사'.
       management.js 의 행사 설치 버튼이 note("event", business, 행사종류) 로 올린다. */
    if (!story.chapterEvents || typeof story.chapterEvents !== "object" || Array.isArray(story.chapterEvents)) story.chapterEvents = {};
    /* 2026-12-27 — 행사 종류별 이번 장 카운터(chapterEventTypes[장][종류]) — chapterEvent 의 eventType 조건이 읽는다. */
    if (!story.chapterEventTypes || typeof story.chapterEventTypes !== "object" || Array.isArray(story.chapterEventTypes)) story.chapterEventTypes = {};
    story.marketBuys = Math.max(0, Math.floor(Number(story.marketBuys) || 0));
    story.scouted = Math.max(0, Math.floor(Number(story.scouted) || 0));
    /* 2026-12-20 — 특별 장면 1회 열람 기록(2단계 UI): 11장 아웃트로 · 12장 오프닝 · 시즌 2 예고 엔딩. */
    if (!story.openingSeen || typeof story.openingSeen !== "object" || Array.isArray(story.openingSeen)) story.openingSeen = {};
    if (!story.outroSeen || typeof story.outroSeen !== "object" || Array.isArray(story.outroSeen)) story.outroSeen = {};
    story.endingSeen = Boolean(story.endingSeen);
    /* 2026-12-25 — 1장 '아버지의 유산' 장면 뒤 남화노선 아버님 부조금 2억 안내 창을 본 기록(1회). */
    story.namhwaSupportNotice = story.namhwaSupportNotice === true;
    story.schema = SCHEMA;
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

  /* 서브서브 75편 — 검증·통계용. */
  function allSubsubs() {
    var out = [];
    for (var i = 0; i < CHAPTERS.length; i += 1) {
      for (var j = 0; j < CHAPTERS[i].subs.length; j += 1) {
        var sb = CHAPTERS[i].subs[j];
        for (var k = 0; k < (sb.subsubs || []).length; k += 1) {
          out.push({chapter: CHAPTERS[i].n, sub: sb, subsub: sb.subsubs[k]});
        }
      }
    }
    return out;
  }

  function chapterOf(number) {
    for (var i = 0; i < CHAPTERS.length; i += 1) if (CHAPTERS[i].n === number) return CHAPTERS[i];
    return CHAPTERS[CHAPTERS.length - 1];
  }

  /* ── 2026-12-21 (#51369) — 챕터 메인 퀘스트 순차 진행 ───────────────────
     현민 님: "퀘스트가 챕터마다 한번에 다 진행될 수 있게 했는데 순서대로 진행되도록 바꿔줘"
     · 같은 장의 quests[] 는 배열 순서대로 하나씩만 열린다 — 앞선 항목이 모두 story.cleared 에
       들어 있어야 그 항목이 차례(unlocked)다.
     · 서브 미션(subs[])과 지난 숙제는 이 규칙 밖이다(예전처럼 동시 진행).
     · quests[] 에 없는 id(서브·조력자·검증용)는 막지 않는다.
     · DEV_STORY_NAV(테스트 이동)는 앞선 항목을 cleared 에 넣고 옮기므로 그대로 호환된다. */
  function questOrderIndex(quest) {
    if (!quest || !quest.id || !quest.chapter) return -1;
    var ch = chapterOf(quest.chapter);
    for (var i = 0; i < ch.quests.length; i += 1) {
      if (ch.quests[i].id === quest.id) return i;
    }
    return -1;
  }
  function questUnlocked(quest, business) {
    var story = storyOf(business);
    if (!story || !quest) return false;
    if (story.cleared.indexOf(quest.id) >= 0) return true;
    var idx = questOrderIndex(quest);
    if (idx < 0) return true;
    var ch = chapterOf(quest.chapter);
    for (var i = 0; i < idx; i += 1) {
      if (story.cleared.indexOf(ch.quests[i].id) < 0) return false;
    }
    return true;
  }
  /* 이 항목이 아직 차례가 아닌 잠김 상태인가 — 스토리 창·가이드 카드·HUD 가 함께 읽는다. */
  function questLocked(quest, business) {
    var story = storyOf(business);
    if (!story || !quest) return false;
    if (story.cleared.indexOf(quest.id) >= 0) return false;
    return !questUnlocked(quest, business);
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
    /* 2026-12-25 현민 님 "2장 마지막에 장각이 찾아온다 이부분 장각 사진 나오는거 없애줘 / 중복돼"
       — 2장 완료 모달(ch.scene.art = 장각 사진)과 그 직후에 뜨는 미룬 장면(sceneAt: s2-7 뒤
       '첫 개업' 장면)이 같은 장각 사진을 쓴다. 장 완료 모달에서는 그림을 빼고 제목·한 줄만
       띄워 같은 장각 사진이 두 번 나오지 않게 한다(장면 카드가 사진을 이어 보여 준다). */
    /* 2026-12-25 현민 님 — scenePaused(2장 장각 '첫 개업' 잠시 내림) 장은 장 완료 모달에도 그림을 빼지 않는다 */
    var sharedWithScene = Boolean((ch.sceneAt && ch.scene && ch.scene.art) || ch.scenePaused);
    /* 2026-12-26 현민 님 — 4장 완료 모달은 새 공사 그림(ch.clearArt)과 새 한 줄(ch.clearLine)을 쓴다. */
    var clearArt = ch.clearArt || (sharedWithScene ? "" : ((ch.scene && ch.scene.art) || ""));
    return {
      n: ch.n, title: ch.title, line: ch.clearLine || ch.line,
      art: clearArt,
      final: ch.n === NEVER,
      show: !clearSeenOf(business, ch.n),
    };
  }
  /* ── 특별 장면 1회 연출 (2026-12-20 UI 2단계) ─────────────────────────────
     1장 끝 인수인계(outroScene) · 11장 끝 서하 고백·이별(outroScene) · 12장 끝 초선 등장 ·
     12장 끝 시즌 2 예고(ending — 초선 → 동탁 → 여포 3컷 + 배지 SEASON 1 END · 시즌 2 예고).
     그림·대사는 CHAPTERS 데이터를 그대로 쓰고, 그리기는 management.js 의
     SGBShowStoryScene(장면 모달)이 맡는다. 본 적은 story.openingSeen/outroSeen/endingSeen 에 남긴다. */
  function scenePayloadOf(raw, fallbackTitle) {
    if (!raw || !Array.isArray(raw.lines) || !raw.lines.length) return null;
    return { title: raw.title || fallbackTitle || "", art: raw.art || "", lines: raw.lines.slice() };
  }
  function showSpecialScene(scenes, opts) {
    if (typeof window.SGBShowStoryScene !== "function") return false;
    try {
      window.SGBShowStoryScene({
        badge: (opts && opts.badge) || "",
        scenes: scenes,
        button: (opts && opts.button) || "확인",
        onClose: opts && opts.onClose,
      });
      return true;
    } catch (error) { return false; }
  }
  /* 특별 장면 열람 기록을 저장본에 바로 남긴다 — 장면을 닫은 뒤 앱을 꺼도 다시 뜨지 않게. */
  function persistStory() {
    if (typeof window.SGBQuestSave === "function") {
      try { window.SGBQuestSave(); } catch (error) { /* 저장은 다음 onChange 에서 다시 */ }
    }
  }
  /* 12장 진입 직후 — 지분 18.5% 게이트와 무관하게 등록된 오프닝을 1회 띄운다. */
  function playOpeningScene(business, n, after) {
    var story = storyOf(business);
    var ch = chapterOf(n);
    if (!story || !ch || !ch.openingScene) return false;
    if (story.openingSeen[String(ch.n)] === true) return false;
    var scene = scenePayloadOf(ch.openingScene, ch.title);
    if (!scene) return false;
    var shown = showSpecialScene([scene], {
      badge: ch.n + "장 시작 · " + ch.title,
      button: "확인",
      onClose: function () { if (typeof after === "function") after(); },
    });
    if (!shown) return false;
    story.openingSeen[String(ch.n)] = true;
    persistStory();
    return true;
  }
  /* 11장 완료 뒤 — 서하 고백·이별 아웃트로를 1회 띄운다. */
  function playOutroScene(business, n, after) {
    var story = storyOf(business);
    var ch = chapterOf(n);
    if (!story || !ch || !ch.outroScene) return false;
    if (story.outroSeen[String(ch.n)] === true) return false;
    var scene = scenePayloadOf(ch.outroScene, ch.title);
    if (!scene) return false;
    var shown = showSpecialScene([scene], {
      badge: ch.n + "장 끝 · " + ch.title,
      button: "확인",
      onClose: function () { if (typeof after === "function") after(); },
    });
    if (!shown) return false;
    story.outroSeen[String(ch.n)] = true;
    persistStory();
    return true;
  }
  /* 12장 M50(남화노선 합류) 직후 — 시즌 2 예고 엔딩(초선 → 동탁 → 여포 시차 3컷 + 배지). */
  var janggakFilm = "assets/story/films/janggak-1222.mp4?v=ch13-1226";
  var namhwaLobbyFilm = "assets/story/films/namhwa-lobby-1226.mp4?v=ch13-1226";
  function showSeasonTwoTrailer(onClose, fallback) {
    return showStoryFilm("시즌 2 예고편", "2분", null, onClose, fallback);
  }
  function showJanggakFilm(onClose, fallback) {
    return showStoryFilm("반갑지 않은 손님 · 장각", "15초", janggakFilm, onClose, fallback);
  }
  function showStoryFilm(title, duration, src, onClose, fallback) {
    var dialog = document.createElement("dialog");
    dialog.id = "sgbStorySceneBackdrop";
    dialog.setAttribute("aria-label", title);
    dialog.style.cssText = "padding:0;border:0;background:#080808;color:white;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh";
    var video = document.createElement("video");
    video.controls = video.playsInline = true;
    video.style.cssText = "width:100%;height:calc(100% - 64px);object-fit:contain;display:block";
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;padding:6px 16px";
    var status = document.createElement("span");
    status.setAttribute("role", "status");
    status.textContent = title + " 준비 중…";
    var skip = document.createElement("button");
    skip.type = "button";
    skip.className = "beta-action";
    skip.textContent = "건너뛰기";
    bar.append(status, skip);
    dialog.append(video, bar);
    document.body.append(dialog);
    var controller = new AbortController();
    var url, done = false;
    var timer = setTimeout(fail, 60000);
    function finish(next) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      controller.abort();
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (url) URL.revokeObjectURL(url);
      dialog.close();
      dialog.remove();
      if (typeof next === "function") next();
    }
    function fail() { finish(fallback || onClose); }
    function closeFilm() { finish(onClose); }
    skip.onclick = video.onended = dialog.onclose = closeFilm;
    video.onerror = fail;
    video.onplaying = function () { status.textContent = title + " · " + duration; };
    try { dialog.showModal(); } catch (e) { fail(); return true; }
    if (src) {
      video.muted = true;
      video.onloadedmetadata = function () { clearTimeout(timer); };
      video.src = src;
      video.play().catch(function () { if (!done) status.textContent = "▶ 버튼을 눌러 재생하세요"; });
      return true;
    }
    var loaded = 0;
    Promise.all(Array.from({length: 12}, function (_, i) {
      return fetch("assets/story/films/gold-1222-" + ("0" + i).slice(-2) + ".bin", {signal: controller.signal})
        .then(function (res) {
          if (!res.ok) throw new Error("trailer");
          return res.arrayBuffer();
        }).then(function (data) {
          if (data.byteLength !== (i === 11 ? 181482 : 2250000)) throw new Error("incomplete trailer");
          status.textContent = "예고편 준비 중 " + (++loaded) + "/12";
          return data;
        });
    })).then(function (parts) {
      if (done) return;
      clearTimeout(timer);
      url = URL.createObjectURL(new Blob(parts, {type: "video/mp4"}));
      video.src = url;
      video.play().catch(function () { status.textContent = "▶ 버튼을 눌러 재생하세요"; });
    }).catch(fail);
    return true;
  }
  window.SGBShowJanggakFilm = showJanggakFilm;
  /* 2026-12-26 — 스토리 장면 카드의 [영상 보기] 버튼(guide.js)이 mp4 를 직접 재생할 때 쓴다. */
  window.SGBShowStoryFilm = showStoryFilm;
  window.SGBShowSeasonTwoTrailer = showSeasonTwoTrailer;
  function playEnding(business, after) {
    var story = storyOf(business);
    var ch = chapterOf(NEVER);
    if (!story || !ch || !ch.ending || !Array.isArray(ch.ending.scenes)) return false;
    if (story.endingSeen || !chapterAllCleared(business, NEVER)) return false;
    var scenes = ch.ending.scenes.map(function (sc) { return scenePayloadOf(sc, ch.title); }).filter(Boolean);
    if (!scenes.length) return false;
    showSeasonTwoTrailer(after, function () {
      if (!showSpecialScene(scenes, {badge: ch.ending.badge, button: "확인", onClose: after})
          && typeof after === "function") after();
    });
    story.endingSeen = true;
    persistStory();
    return true;
  }

  /* 완료 화면을 띄우고, 닫히면 다음 장 인물 제안(offerChapter)을 이어 연다.
     2026-12-20 — 11장 완료 뒤에는 서하 아웃트로(1회), 12장 완료(final)는 합류 팝업 직후
     시즌 2 예고가 완결 화면을 겸한다.
     2026-12-21 — 1장 완료: '아버지의 유산' 영상(legacy.mp4) → '2장 · 첫 개업' 전환 타이틀 카드 → 2장 시작.
       (2장은 sceneAt="s2-6" 이라 시작할 때 장각 장면을 틀지 않고, s2-6 보상 수령 뒤에 1회 보여 준다.)
     2026-12-27 — 1장 완료 모달 뒤 '인수인계' 장면(outroScene, 남화노선 → 노식 점장, 1회) → '제 2장 · 첫 개업' 타이틀 카드. */
  function showChapterClear(business, notice, onDone) {
    if (!notice || !notice.show) {
      offerAfterClaim(business, 1);
      if (typeof onDone === "function") onDone();
      return false;
    }
    markClearSeen(business, notice.n);
    notice.show = false;
    persistStory();
    var finish = function () {
      offerAfterClaim(business, 1);
      if (typeof onDone === "function") onDone();
    };
    var afterClear = function () {
      /* 2026-12-27 현민 님 — 1장 완료 모달 '다음 장으로' 뒤, '제 2장 · 첫 개업' 타이틀 카드 전에
         남화노선 → 노식 점장 인수인계 장면(CHAPTERS[0].outroScene)을 1회 띄운다.
         장면이 닫힌 뒤(onClose → finish)에 offerAfterClaim → offerChapter(2) → 타이틀 카드로 이어져
         '1장 완료 → 인수인계 → 2장 타이틀' 순서가 보장된다. */
      if (notice.n === 1 && playOutroScene(business, 1, finish)) return;
      if (notice.n === 12 && playOutroScene(business, 12, finish)) return;
      finish();
    };
    var clearModal = function () {
      if (typeof window.SGBShowChapterClear !== "function") { afterClear(); return; }
      window.SGBShowChapterClear({
        n: notice.n, title: notice.title, line: notice.line, art: notice.art,
        badge: notice.final ? "스토리 완결" : notice.n + "장 완료",
        button: notice.final ? "확인" : "다음 장으로",
        onClose: afterClear,
      });
    };
    var nextCh = notice.n < NEVER ? chapterOf(notice.n + 1) : null;
    /* 2026-12-21 — '2장 · 첫 개업' 전환 타이틀 카드(예전 2장 전용 · titleCard: true 인 장에만).
       2026-12-26 현민 님 — 2장도 3장~12장과 같은 챕터 타이틀 카드(sgb-chapter-intro '제 2장 · 첫 개업')로
       시작하게 돼 titleCard: true 인 장이 없다 — 그래서 1장 완료 모달('다음 장으로') 뒤
       offerAfterClaim → guide.offerChapter(2) → 타이틀 카드 → 2장 스토리 퀘스트 카드로 이어진다.
       타이틀 카드의 [N장 시작]을 누르면 guide.startChapter 가 그 장을 본 것으로 남기고 퀘스트 카드를 연다.
       2026-12-24 현민 님 — 1장 완료 '아버지의 유산'(legacy.mp4)·3장 완료(revival) 실사 영상 자동 재생을
       껐다. 장 완료 영상은 '지난 이야기'에서 골라 보고, 흐름은 영상 없이 바로 다음 단계로 이어진다
       (1장 완료 → '2장 · 첫 개업' 타이틀 카드, 그 밖의 장 → 장 완료 화면). */
    var showNextTitleCard = function () {
      if (nextCh && nextCh.titleCard === true && typeof window.SGBShowChapterTitle === "function") {
        window.SGBShowChapterTitle({
          n: nextCh.n, title: nextCh.title, line: nextCh.line,
          badge: "다음 이야기 · CHAPTER " + nextCh.n,
          button: nextCh.n + "장 시작",
          onClose: function () {
            var started = false;
            if (window.SGBGuide && window.SGBGuide.active
              && typeof window.SGBGuide.active.startChapter === "function") {
              try { started = window.SGBGuide.active.startChapter(nextCh.n); } catch (error) { started = false; }
            }
            if (!started) offerAfterClaim(business, 1);
            if (typeof onDone === "function") onDone({ chapterStarted: started ? nextCh.n : 0 });
          },
        });
        return true;
      }
      return false;
    };
    if (notice.final && playEnding(business, finish)) return true;
    if (showNextTitleCard()) return true;
    clearModal();
    return true;
  }
  function offerAfterClear(business) { offerAfterClaim(business, 1); }

  /* ── 퀘스트 완료 영상 (2026-12-22) — 3장 s3-3 '하윤 고용' → 하윤 카페 광고 콘티 v2 ─────
     2026-12-24 현민 님 — 퀘스트 완료 뒤 실사 영상 자동 재생 제거. [완료] 팝업이 닫히면
     영상 없이 바로 스토리 화면으로 돌아간다. 영상·대사는 '지난 이야기'의 지난 영상에서 본다.
     본 기록만 story.filmsSeen[퀘스트 id] 에 남긴다. */
  var QUEST_FILMS = {
    "s3-3": {
      title: "하윤 카페 광고 콘티",
      badge: "하윤 고용 완료",
      who: "하윤",
      art: "assets/story/films/hayun-cafe-1222.webp",
      lines: [
        {who: "하윤", text: "저를 광고 모델로 선택해 주셔서 너무 감사합니다."},
        {who: "하윤", text: "광고는 이렇게 진행될 예정이에요."},
        {who: "하윤", text: "보시고 고치시고 싶으신 부분 있으시면 언제든 편하게 말씀해 주세요!"}
      ]
    }
  };
  function questFilmOf(id) { return (id && QUEST_FILMS[id]) || null; }
  /* 2026-12-24 현민 님 — s1-9 '직원 이라쓰고 가족이라 읽는다' [완료] 뒤(보상 팝업 닫힘) 서하 첫 인사.
     가이드 대사창(LINES.seohaGreet)을 바로 띄우고 닫히면 onDone 으로 화면을 새로 그린다. */
  var QUEST_LINES = { "s1-9": "seohaGreet" };
  function showQuestFilm(id, business, onDone) {
    var lineKey = id && QUEST_LINES[id];
    if (lineKey) {
      var lineGuide = window.SGBGuide && window.SGBGuide.active;
      if (lineGuide && typeof lineGuide.showLine === "function") {
        var lineShown = false;
        try { lineShown = lineGuide.showLine(lineKey, onDone); } catch (error) { lineShown = false; }
        if (lineShown) return true;
      }
      return false;
    }
    var film = questFilmOf(id);
    if (!film) return false;
    var story = storyOf(business);
    var filmFirst = !(story && story.filmsSeen && story.filmsSeen[id] === true);
    if (story) {
      if (!story.filmsSeen || typeof story.filmsSeen !== "object" || Array.isArray(story.filmsSeen)) story.filmsSeen = {};
      if (story.filmsSeen[id] !== true) {
        story.filmsSeen[id] = true;
        persistStory();
      }
    }
    /* 2026-12-25 현민 님 — s3-3 '하윤 고용' [완료] 뒤(보상 팝업이 닫히면) 하윤이 보내는 인스타그램 DM 장면을 1회 띄운다.
       동영상이 아니라 정적 UI 팝업 — [답장하기 · 계속]을 누르면 onDone → 다음 퀘스트('직원 1명 더 뽑기') 카드로 이어진다. */
    if (id === "s3-3" && filmFirst && typeof window.SGBShowInstaDM === "function") {
      var dmShown = false;
      try {
        dmShown = Boolean(window.SGBShowInstaDM({
          name: "하윤",
          handle: "@hayun_review",
          photo: "assets/blogger/hayun.webp",
          time: "방금 전",
          messages: [
            "안녕하세요, 사장님! 방금 계약 확인했어요 😊",
            "앞으로 잘 부탁드려요! 예쁘게 담아서 제대로 홍보해 드릴게요 ✨"
          ],
          button: "답장하기 · 계속",
          onClose: function () { if (typeof onDone === "function") onDone(); }
        }));
      } catch (error) { dmShown = false; }
      if (dmShown) return true;
    }
    /* 2026-12-24 현민 님 — 자동 재생 없음. false 를 돌려주면 부른 쪽이 곧바로 화면을 새로 그린다. */
    return false;
  }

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
  /* 지분 비교 — 10만 주 기준 18,500주(18.5%)는 나눗셈·곱셈의 부동소수점 오차로 18.4999…가 될 수 있다.
     작은 오차를 더해 실제로 18.5%에 닿은 주식 수가 게이트를 못 넘는 일이 없게 한다. */
  function stakeAtLeast(now, need) {
    return (Number(now) || 0) + STAKE_EPS >= (Number(need) || 0);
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
  /* 장착한 명물 수 — 칸 배열(2026-12-29 SSR·사장 등급 2칸)이라 한 사람의 칸을 모두 센다. */
  function equippedCount(business) {
    var items = business && business.famousItems;
    if (!items || typeof items !== "object") return 0;
    var n = 0;
    for (var key in items) {
      if (!Object.prototype.hasOwnProperty.call(items, key)) continue;
      var value = items[key];
      if (Array.isArray(value)) n += value.filter(Boolean).length;
      else if (value) n += 1;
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
  /* 2026-12-21 (story-1221c) — 이름이 정해진 사람의 자리 배치 판정(1장 s1-8·s1-10).
     · role "manager": 점장 자리(층·부지 모두)에 그 이름이 앉아 있는가.
     · role "part"   : 이름 있는 직원(namedStaff)이 매장에 배치됐는가 — floor>0 또는 lot>=0.
       lot 이 null·빈 값이면 대기로 본다(management.js 의 lotOfPerson 규칙과 같다). */
  function postAssigned(business, name, role) {
    if (!business || !name) return false;
    if (role === "manager") {
      var floors = floorsOf(business);
      for (var i = 0; i < floors.length; i += 1) {
        if (floors[i] && floors[i].manager === name) return true;
      }
      var lots = Array.isArray(business.lots) ? business.lots : [];
      for (var j = 0; j < lots.length; j += 1) {
        if (lots[j] && lots[j].manager === name) return true;
      }
      return false;
    }
    if (role === "part") {
      var named = Array.isArray(business.namedStaff) ? business.namedStaff : [];
      return named.some(function (person) {
        if (!person || person.name !== name) return false;
        var lotAssigned = person.lot !== undefined && person.lot !== null && person.lot !== ""
          && Number(person.lot) >= 0;
        return Number(person.floor) > 0 || lotAssigned;
      });
    }
    return false;
  }
  /* 2026-12-21 (story-1221c) — 직원 뽑기에서 서하가 나왔는가(s1-9).
     서하는 characters.js 의 STORY_RECRUIT_ONLY_CHARACTERS 라 일반 랜덤 풀에는 없고,
     management.js 의 첫 직원 뽑기 확정(seohaCoinDraw)에서만 나온다. */
  function seohaDrawn(business) {
    var story = storyOf(business);
    return Boolean(story && story.seohaCoinDraw === true);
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
      if (stakeAtLeast(now, step)) story.stakeRecord[String(step)] = true;
      if (story.stakeRecord[String(step)] !== true) all = false;
    }
    return all;
  }
  function boardGate(business) {
    var now = namhwaStake(business);
    var open = stakeAtLeast(now, BOARD_STAKE);
    return {
      ok: open, need: BOARD_STAKE, now: now,
      text: open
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

  /* ── 조조 조력자 퀘스트(새 7장)의 텃밭 조건 (2026-12-19 → 2026-12-20 7장으로 이동) ──
     ① 텃밭 2칸 추가 매입 — 매입(kind==="buy") 칸만 센다. 임대(보증금 20만)와 기본 매입가 칸은 세지 않는다.
        기준점 story.gardenBase = 이 퀘스트가 처음 보이는 7장 시점의 매입 칸 수 — 그 뒤에 산 매입 칸 >= base+2.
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
    var active = Boolean(story && story.chapter >= 8 && !joined);
    var base = story ? story.gardenBase : undefined;
    if (typeof base !== "number" || !isFinite(base)) {
      base = buyCount;
      if (story && story.chapter >= 8) story.gardenBase = base;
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

  /* ── 2장 7단계 새 흐름(2026-12-21) 전용 판정 ───────────────────────────────
     · vice        s2-1: 매장 부점장 자리(floors[].viceManager)에 사람이 앉았는가.
     · beat        s2-2·s2-3·s2-6·s2-7: 1회 대화 장면(또는 회식비 지급) 기록 story.beats[key].
     · gardenCrew  s2-4: 재배 2곳 + 임대 2곳 + 대기 점장 2명(자동 농사) 조에 직원 1명 이상.
     · floor2Crew  s2-6: 2층 점장 자리가 조조 + 2층 직원 1명 이상. */
  function viceManagerName(business) {
    var floors = floorsOf(business);
    var employees = Array.isArray(business && business.employees) ? business.employees : [];
    for (var i = 0; i < floors.length; i += 1) {
      var floor = floors[i];
      if (!floor || typeof floor.viceManager !== "string" || !floor.viceManager) continue;
      if (floor.manager === floor.viceManager) continue;
      if (employees.length && employees.indexOf(floor.viceManager) < 0) continue;
      return floor.viceManager;
    }
    return "";
  }
  /* 2026-12-24 현민 님 — s2-1 '부점장 모집' 첫 줄 조건: 점장 뽑기 코인을 사용했는가.
     2026-12-27 현민 님 — "점장 뽑기 수락 기준으로 완료되게" · "수락 기준 이후로 퀘스트 카운트" —
     다른 누적 조건(questBases)과 똑같이 [수락]한 순간의 사용 횟수(managerCoinUses)를 기준선으로 삼고,
     그 뒤에 늘어난 사용 횟수만 센다. management.js 점장 뽑기에서 코인을 쓴 순간(used && managers)
     story.managerCoinUses 를 올린다. */
  function managerCoinUsesOf(business) {
    var story = storyOf(business);
    return Math.max(0, Math.floor(Number(story && story.managerCoinUses) || 0));
  }
  function managerCoinUsed(business) {
    var story = storyOf(business);
    if (!story) return false;
    if (!questStarted("s2-1", business)) return false;
    var base = questBaseOf(business, "s2-1");
    var before = base ? Math.max(0, Math.floor(Number(base.managerCoinUses) || 0)) : 0;
    return postCount(business, "s2-1", managerCoinUsesOf(business), before) >= 1;
  }
  /* 2026-12-25 현민 님 — 2장 s2-1 '부점장 모집'의 [수락] 동선은 조건 진행에 따라 달라진다.
     · ① 점장 뽑기 코인 사용하기 전      → 점장 뽑기 화면(hire) — 뽑기 기계가 보이게 열린다
     · ① 완료 · ② 부점장으로 영입 전       → 1층 매장 화면(floor1, interior)에서 부점장 자리에 앉힌다
     (스크린샷처럼 ①을 이미 끝낸 채 처음 [수락]을 눌러도 곧바로 매장 화면으로 간다) */
  /* 2026-12-26 현민 님 — 2장 s2-4 '조조의 합류': 앞 세 조건(밭 2곳 임대 · 밭 2곳에 작물 심기 ·
     대기 점장 2명 텃밭에 배치)이 끝나고 '일하는 직원 1명 이상 두기'만 남았는가. */
  function s24StaffPending(business) {
    var story = storyOf(business);
    if (!story || Number(story.chapter) !== 2) return false;
    var cleared = Array.isArray(story.cleared) ? story.cleared : [];
    if (cleared.indexOf("s2-4") >= 0) return false;
    var gc = gardenCrewProgress(business, {grow: 2, rent: 2, managers: 2, staff: 1});
    return !gc.staffOk && gc.rent >= gc.needRent && gc.grown >= gc.needGrow && gc.autoOn;
  }
  /* s2-4 [수락] 2단계 동선 — 남은 것이 '일하는 직원 1명 이상 두기'뿐일 때:
     · 배치할 수 있는 대기 직원이 없다  → "staffHire" (직원 뽑기 화면 · 뽑기 버튼 깜빡임)
     · 이미 뽑아 둔 대기 직원이 있다     → "garden"    (텃밭 · [직원 자동 배치]·빈 직원 칸 깜빡임)
     그 밖에는 "" (기존 go 그대로). */
  function s24StaffStep(business) {
    if (!s24StaffPending(business)) return "";
    var crew = crewStateOf(business) || {};
    return Number(crew.waitingStaff) > 0 ? "garden" : "staffHire";
  }
  function questGo(q, business) {
    if (q && q.id === "s7-2") return storyOf(business)?.namhwaHwangFound ? "myeongmul" : "main";
    /* 첫 월급 인상은 점장 모집이 남아 있으면 뽑기부터 안내한다. */
    if (q && (q.id === "s5-2" || q.id === "s6-2") && condList(q).some(function (cond) {
      return cond.kind === "managers" && !condOkOne(cond, business, q.id);
    })) return "hire";
    if (q && q.id === "s2-1") return managerCoinUsed(business) ? "floor1" : "hire";
    /* 2026-12-26 현민 님 — "일하는 직원 1명두기 남았을때 수락 누르면 직원뽑기로 가게 해주고"
       "뽑고 나서 수락 누르면 직원배치 깜빡이게 해줘" → s2-4 만 남았을 때 두 갈래 동선. */
    if (q && q.id === "s2-4") {
      var s24 = s24StaffStep(business);
      if (s24) return s24;
    }
    /* 2026-12-25 현민 님 — "직원 부족할때 수락 눌르면 지원관리 화면으로 이동하는데 관리가 아니라
       직원뽑기 화면으로 이동하게 바꿔줘": 이번 장 직원 뽑기 횟수 조건(chapterDraw staff)이 아직
       안 찼으면 직원 관리(staff) 대신 직원 뽑기 화면(staffHire)으로 간다(뽑기 기계로 자동 스크롤).
       뽑기 조건을 채우고 배치만 남았으면 원래 가는 곳(직원 관리) 그대로. */
    if (q && (q.go === "staff" || q.go === "staffHire") && questStaffDrawPending(q, business)) return "staffHire";
    return (q && q.go) || "";
  }
  /* 퀘스트 조건(cond·more)에 "이번 장 직원 뽑기 n회"(chapterDraw staff)가 있고 아직 안 찼는가. */
  function questStaffDrawPending(q, business) {
    if (!q) return false;
    var need = 0;
    var conds = [];
    if (q.cond) conds.push(q.cond);
    if (Array.isArray(q.more)) conds = conds.concat(q.more);
    for (var i = 0; i < conds.length; i += 1) {
      var c = conds[i];
      if (!c || c.kind !== "chapterDraw") continue;
      if ((c.target || "staff") !== "staff") continue;
      need = Math.max(need, Math.floor(Number(c.n) || 1));
    }
    if (!need) return false;
    return questChapterDrawCountOf(business, q.id, "staff") < need;
  }
  /* ── 3장 새 흐름(2026-12-22) 전용 판정 ─────────────────────────────────────
     · chapterSeen : n장 스토리 장면을 본 적 있는가(3장 s3-1 '장사 부진' — 3장 진입 장면).
     · modelName   : 이름이 cond.name 인 광고 모델과 계약했는가(s3-3 '하윤 고용').
     · chapterEvent: 이번 장에 들어온 뒤 행사(광장 행사 설치)를 연 횟수(s3-5 '앞마당 행사').
       cond.eventType 이 있으면 그 종류의 행사만 센다(s4-1 '1+1 행사 열기' · 없으면 모든 종류).
     · viceFloor   : 그 층 부점장 자리(floors[floor-1].viceManager)에 사람이 앉았는가(s3-6).
     · floorStaff  : 그 층 알바·직원 수가 cond.n 명 이상인가(s3-7 '2층 직원 1명 더'). */
  function floorViceName(business, floorNo) {
    var floors = floorsOf(business);
    var idx = Math.max(0, Math.floor(Number(floorNo) || 1) - 1);
    var floor = floors[idx];
    if (!floor || !floor.shop || floor.building) return "";
    var vice = typeof floor.viceManager === "string" ? floor.viceManager : "";
    if (!vice || vice === floor.manager) return "";
    var employees = Array.isArray(business && business.employees) ? business.employees : [];
    if (employees.length && employees.indexOf(vice) < 0) return "";
    return vice;
  }
  function floorStaffCount(business, floorNo) {
    var floors = floorsOf(business);
    var idx = Math.max(0, Math.floor(Number(floorNo) || 1) - 1);
    var floor = floors[idx];
    if (!floor || !floor.shop || floor.building) return 0;
    var named = Array.isArray(business && business.namedStaff) ? business.namedStaff : [];
    var onFloor = named.filter(function (person) { return person && Number(person.floor) === idx + 1; }).length;
    return Math.max(onFloor, Math.max(0, Math.floor(Number(floor.staffAssigned) || 0)));
  }
  function chapterEventCountOf(business) {
    var story = storyOf(business);
    if (!story) return 0;
    var bucket = story.chapterEvents && story.chapterEvents[String(story.chapter)];
    return Math.max(0, Math.floor(Number(bucket) || 0));
  }
  /* 2026-12-27 — 이번 장에서 그 종류(예: oneplusone)의 행사를 연 횟수. */
  function chapterEventTypeCountOf(business, type) {
    var story = storyOf(business);
    var key = String(type || "");
    if (!story || !key) return 0;
    var byChapter = story.chapterEventTypes && story.chapterEventTypes[String(story.chapter)];
    var bucket = byChapter && typeof byChapter === "object" ? byChapter[key] : 0;
    return Math.max(0, Math.floor(Number(bucket) || 0));
  }
  /* 이번 장 행사 종류별 기준선(questSnapshot.eventTypes)에서 한 종류의 값을 읽는다. */
  function chapterEventTypeBaseOf(base, type) {
    if (!base || !base.eventTypes || typeof base.eventTypes !== "object" || !type) return 0;
    return Math.max(0, Math.floor(Number(base.eventTypes[type]) || 0));
  }
  /* chapterEvent 조건의 진행 수 — eventType 이 있으면 그 종류만, 없으면 모든 종류 합계. */
  function chapterEventProgressOf(business, cond, questId) {
    var base = questBaseOf(business, questId);
    if (cond && cond.eventType) {
      return postCount(business, questId, chapterEventTypeCountOf(business, cond.eventType), chapterEventTypeBaseOf(base, cond.eventType));
    }
    return postCount(business, questId, chapterEventCountOf(business), base ? base.event : 0);
  }
  function chapterEventCondText(cond) {
    return cond && cond.eventType ? (chapterEventTypeLabel(cond.eventType) || "이번 장 행사") : "이번 장 행사";
  }
  function modelNamed(business, name) {
    var model = business && business.influencer;
    if (!model || typeof model !== "object") return false;
    return !name || model.name === name;
  }
  /* 2026-12-30 — 1회 대화 비트는 대화를 끝까지 마쳐 story.beats 와 story.beatDone 이 함께 true 일 때만
     완료로 본다(예전 버그로 beats 만 찍힌 기록은 완료가 아니다 — storyOf 가 걸러 준다). */
  function beatSeen(business, key) {
    var story = storyOf(business);
    return Boolean(story && story.beats && story.beatDone && key
      && story.beats[key] === true && story.beatDone[key] === true);
  }
  function noteBeat(key, businessArg) {
    var business = businessArg || null;
    if (!business) {
      try {
        business = window.SGBGuide && window.SGBGuide.active && typeof window.SGBGuide.active.getBusiness === "function"
          ? window.SGBGuide.active.getBusiness() : null;
      } catch (error) { business = null; }
    }
    var story = storyOf(business);
    if (!story || !key) return false;
    if (story.beats[key] === true && story.beatDone[key] === true) return false;
    story.beats[key] = true;
    story.beatDone[key] = true;
    return true;
  }
  /* 지금 열린 화면(panelKey)에서 1회 보여 줘야 할 비트가 있으면 돌려준다 — 없으면 null.
     같은 장(chapter)의 quest 가 차례(unlocked)이고 아직 안 깼고, 그 비트를 아직 안 봤을 때만. */
  function pendingBeatFor(panelKey, business) {
    if (!panelKey) return null;
    var story = storyOf(business);
    if (!story) return null;
    var chapter = chapterOf(story.chapter);
    if (!chapter) return null;
    var keys = Object.keys(BEATS);
    for (var i = 0; i < keys.length; i += 1) {
      var beat = BEATS[keys[i]];
      if (!beat || beat.trigger !== panelKey || beat.chapter !== chapter.n) continue;
      if (story.beats[beat.key] === true && story.beatDone[beat.key] === true) continue;
      var quest = null;
      for (var j = 0; j < chapter.quests.length; j += 1) {
        if (chapter.quests[j].id === beat.quest) { quest = chapter.quests[j]; break; }
      }
      if (!quest) continue;
      if (story.cleared.indexOf(quest.id) >= 0) continue;
      if (!questUnlocked(quest, business)) continue;
      /* 2026-12-27 현민 님 — 스토리 대화 비트도 [수락]한 퀘스트의 것만 띄운다(수락 전 선행 대화 방지). */
      if (!questStarted(quest.id, business)) continue;
      /* 2026-12-25 — 한 비트를 pages(창) 여러 개로 보여 줄 수 있다. pages 가 없으면 lines 한 창. */
      var pages = Array.isArray(beat.pages) && beat.pages.length
        ? beat.pages.map(function (page) {
          return {
            button: page.button || "", kicker: page.kicker || "", title: page.title || "",
            lines: (page.lines || []).map(function (line) { return {who: line.who, text: line.text}; }),
          };
        })
        : [{ button: beat.button || "", kicker: beat.kicker || "", title: beat.title || "",
          lines: (beat.lines || []).map(function (line) { return {who: line.who, text: line.text}; }) }];
      return {
        key: beat.key, chapter: beat.chapter, quest: beat.quest, badge: beat.badge || "",
        title: beat.title || "", who: beat.who || "", art: beat.art || "",
        lines: pages[0].lines,
        pages: pages,
        redirect: beat.redirect || "",
      };
    }
    return null;
  }
  function gardenCrewProgress(business, cond) {
    cond = cond || {};
    var needGrow = Math.max(1, Math.floor(Number(cond.grow) || 2));
    var needRent = Math.max(1, Math.floor(Number(cond.rent) || 2));
    var needStaff = Math.max(1, Math.floor(Number(cond.staff) || 1));
    var slots = gardenSlotsOf(business);
    var plots = Array.isArray(business && business.gardenPlots) ? business.gardenPlots : [];
    var grown = 0, rent = 0;
    for (var i = 0; i < slots.length; i += 1) {
      if (!slots[i] || !slots[i].owned) continue;
      if (slots[i].kind === "rent") rent += 1;
      var plot = plots[i];
      if (plot && typeof plot === "object" && typeof plot.crop === "string" && plot.crop
        && plot.plantedAt !== undefined && plot.plantedAt !== null && isFinite(Number(plot.plantedAt))) grown += 1;
    }
    var crew = crewStateOf(business) || {};
    var team1 = Boolean(crew.team1), team2 = Boolean(crew.team2);
    var team1Staff = Math.max(0, Math.floor(Number(crew.team1Staff) || 0));
    var team2Staff = Math.max(0, Math.floor(Number(crew.team2Staff) || 0));
    var managers = Math.max(0, Math.floor(Number(crew.waitingManagers) || 0));
    var staffOk = (team1 && team1Staff >= needStaff) || (team2 && team2Staff >= needStaff);
    return {
      grown: grown, needGrow: needGrow, rent: rent, needRent: needRent,
      autoOn: team1 || team2, managers: managers, needManagers: 2,
      staff: Math.max(team1Staff, team2Staff), needStaff: needStaff, staffOk: staffOk,
      ok: grown >= needGrow && rent >= needRent && (team1 || team2) && staffOk
    };
  }
  function floor2CrewState(business, cond) {
    cond = cond || {};
    var floors = floorsOf(business);
    var floor = floors.length > 1 ? floors[1] : null;
    var open = Boolean(floor && floor.shop && !floor.building);
    var manager = floor && typeof floor.manager === "string" ? floor.manager : "";
    var want = cond.name || "조조";
    var staff = floor ? Math.max(0, Math.floor(Number(floor.staffAssigned) || 0)) : 0;
    var named = Array.isArray(business && business.namedStaff) ? business.namedStaff : [];
    var namedOn2 = named.filter(function (person) { return person && Number(person.floor) === 2; }).length;
    staff = Math.max(staff, namedOn2);
    var needStaff = Math.max(1, Math.floor(Number(cond.staff) || 1));
    return {open: open, manager: manager, want: want, jojo: manager === want, staff: staff, needStaff: needStaff,
      ok: open && manager === want && staff >= needStaff};
  }

  /* ── 신규 cond 18종 — 판정 근거 (2026-12-20 로직 2단계) ────────────────────
     lotBuildings·gardenBeds·floors·shopKinds·stockKinds·banner·raises·rankUp·
     interview·hater·stat·taxPaid·booking·board·finale 는 저장본을 읽기만 하고,
     draw·buy·scout 셋은 management.js 의 기록 훅이 story.draws / story.marketBuys /
     story.scouted 를 올린다(아래 note). */
  function hasLotManager(business) {
    var lots = Array.isArray(business && business.lots) ? business.lots : [];
    return lots.some(function (lot) {
      return lot && typeof lot.building === "string" && lot.building && typeof lot.manager === "string" && lot.manager.trim();
    });
  }
  function lotBuildingsCount(business) {
    var lots = Array.isArray(business && business.lots) ? business.lots : [];
    return lots.filter(function (lot) { return Boolean(lot && typeof lot.building === "string" && lot.building); }).length;
  }
  function gardenBedCount(business) {
    if (typeof gardenOwnedBeds === "function") {
      try { return gardenOwnedBeds(business); } catch (error) { /* 아래 계산으로 대체 */ }
    }
    return gardenSlotsOf(business).filter(function (bed) { return bed && bed.owned; }).length;
  }
  function floorCount(business) { return floorsOf(business).length; }
  function shopKindsCount(business) {
    var floors = floorsOf(business);
    var seen = {};
    var count = 0;
    for (var i = 0; i < floors.length; i += 1) {
      var floor = floors[i];
      if (!floor || !floor.shop || floor.building || floor.status === "building") continue;
      var key = String(floor.shop);
      if (!seen[key]) { seen[key] = true; count += 1; }
    }
    return count;
  }
  function investHoldings(business) {
    var bank = business && business.bank;
    var invest = bank && bank.invest;
    var holdings = invest && invest.holdings;
    return holdings && typeof holdings === "object" && !Array.isArray(holdings) ? holdings : {};
  }
  function stockKindsCount(business) {
    if (window.SGBInvest && typeof window.SGBInvest.state === "function") {
      try {
        var state = window.SGBInvest.state(business);
        if (state && typeof state.held === "number" && isFinite(state.held)) return state.held;
      } catch (error) { /* 아래 계산으로 대체 */ }
    }
    var holdings = investHoldings(business);
    var count = 0;
    for (var key in holdings) {
      if (!Object.prototype.hasOwnProperty.call(holdings, key)) continue;
      if (Math.floor(Number(holdings[key] && holdings[key].shares) || 0) > 0) count += 1;
    }
    return count;
  }
  function bannerKeyOf(business) {
    var banner = business && business.banner;
    if (!banner || typeof banner !== "object") return "classic:violet";
    var shape = typeof banner.shape === "string" && banner.shape ? banner.shape : "classic";
    var color = typeof banner.color === "string" && banner.color ? banner.color : "violet";
    return shape + ":" + color;
  }
  function bannerChanged(business) {
    var banner = business && business.banner;
    if (!banner || typeof banner !== "object") return false;
    var shape = typeof banner.shape === "string" && banner.shape ? banner.shape : "classic";
    var color = typeof banner.color === "string" && banner.color ? banner.color : "violet";
    return shape !== "classic" || color !== "violet";
  }
  function maxRaises(business, name) {
    var payroll = business && business.payroll;
    if (!payroll || typeof payroll !== "object") return 0;
    var max = 0;
    for (var key in payroll) {
      if (!Object.prototype.hasOwnProperty.call(payroll, key)) continue;
      if (name && key !== name) continue;
      var raises = Math.max(0, Math.floor(Number(payroll[key] && payroll[key].raises) || 0));
      if (raises > max) max = raises;
    }
    return max;
  }
  /* ── 실제 승급 기록 ───────────────────────────────────────────────────────
     2026-12-20 현민 님 "어, 그렇게 해 줘." — 「첫 승급」·「대리 승급」·「사장 등급」 cond 는
     지금 등급(rankUpGradeOf)이 아니라 [진급하기]로 실제 올린 기록(business.rankPromoted)의
     최댓값으로 판정한다.
     · business.rankPromoted[이름] = rankUpPromote 로 오른 최고 등급(1~5) — management.js 가 승급 때 남긴다.
     · business.rankGrades 는 점장 자리 최소 등급(배치 → 대리 3)과 섞여 있어 이 판정에 쓰지 않는다.
     · 기록이 없는 기존 저장본은 0으로 본다(아무것도 안 했는데 완료되지 않는다). */
  function promotedGradeTable(business) {
    var table = business && business.rankPromoted;
    return table && typeof table === "object" && !Array.isArray(table) ? table : null;
  }
  function maxRankGrade(business) {
    var table = promotedGradeTable(business);
    if (!table) return 0;
    var max = 0;
    for (var key in table) {
      if (!Object.prototype.hasOwnProperty.call(table, key)) continue;
      var grade = Math.floor(Number(table[key]) || 0);
      if (grade > max) max = grade;
    }
    return max;
  }
  function promotedCount(business) {
    var table = promotedGradeTable(business);
    if (!table) return 0;
    var count = 0;
    for (var key in table) {
      if (!Object.prototype.hasOwnProperty.call(table, key)) continue;
      if (Math.floor(Number(table[key]) || 0) > 0) count += 1;
    }
    return count;
  }
  function rankGradeLabel(grade) {
    var value = Math.floor(Number(grade) || 0);
    if (value <= 0) return "없음";
    if (typeof rankUpLabel === "function") {
      try { return rankUpLabel(value); } catch (error) { /* 아래 기본값 */ }
    }
    return value + "등급";
  }
  function callLogOf(business) {
    return Array.isArray(business && business.callLog) ? business.callLog : [];
  }
  /* 기자·인플루언서·악플러 전화를 사장이 직접 응대한 수 — 비서 자동 응대는 세지 않는다.
     저장된 interviewCount(기자·인플루언서)와 callLog 의 직접 응대 기록 중 큰 값. */
  function interviewCountOf(business) {
    var stored = Math.max(0, Math.floor(Number(business && business.interviewCount) || 0));
    var fromLog = callLogOf(business).filter(function (entry) {
      return entry && (entry.kind === "press" || entry.kind === "influencer" || entry.kind === "hater")
        && entry.state === "done" && !entry.autoAnswered;
    }).length;
    return Math.max(stored, fromLog);
  }
  function haterDoneCount(business) {
    return callLogOf(business).filter(function (entry) {
      return entry && entry.kind === "hater" && entry.state === "done" && !entry.autoAnswered;
    }).length;
  }
  function allocatedStatCount(business) {
    if (typeof playerStatsInfo === "function") {
      try {
        var info = playerStatsInfo(business);
        if (info && typeof info.allocated === "number") return info.allocated;
      } catch (error) { /* 아래 저장값으로 대체 */ }
    }
    var stats = business && business.player && business.player.stats;
    if (!stats || typeof stats !== "object") return 0;
    var total = 0;
    for (var key in stats) {
      if (!Object.prototype.hasOwnProperty.call(stats, key)) continue;
      total += Math.max(0, Math.floor(Number(stats[key]) || 0));
    }
    return total;
  }
  function taxPaidCount(business) {
    var ledger = business && business.taxLedger;
    if (!ledger || typeof ledger !== "object" || Array.isArray(ledger)) return 0;
    var count = 0;
    for (var key in ledger) {
      if (!Object.prototype.hasOwnProperty.call(ledger, key)) continue;
      var record = ledger[key];
      if (record && typeof record === "object") count += 1;
    }
    return count;
  }
  /* 행사 섭외로 가수를 초청했거나 광장 공연 캠페인을 연 기록 — 광장 행사 토글(eventActive)은 세지 않는다(stage 와 구분). */
  function bookingDone(business) {
    var stage = business && business.stageArtist;
    if (stage && typeof stage === "object" && stage.name) return true;
    var campaign = business && business.stageCampaign;
    return Boolean(campaign && typeof campaign === "object");
  }
  function drawCountOf(business, target) {
    var story = storyOf(business);
    var draws = story && story.draws ? story.draws : {};
    var managers = Math.max(0, Math.floor(Number(draws.manager) || 0));
    var staff = Math.max(0, Math.floor(Number(draws.staff) || 0));
    if (target === "any") return managers + staff;
    if (target === "staff") return staff;
    return managers;
  }
  /* 2026-12-21 (#51537) — 이번 장에 들어온 뒤의 뽑기 횟수(s2-1 '점장 한 사람').
     1장에서 받은 점장 뽑기권으로 이미 노식을 1번 뽑았어도, 2장 진입 직후 완료되지 않게
     장별 뽑기 카운터(story.chapterDraws)를 따로 센다. */
  function chapterDrawCountOf(business, target) {
    var story = storyOf(business);
    if (!story) return 0;
    var bucket = story.chapterDraws && story.chapterDraws[String(story.chapter)];
    if (!bucket || typeof bucket !== "object") return 0;
    var managers = Math.max(0, Math.floor(Number(bucket.manager) || 0));
    var staff = Math.max(0, Math.floor(Number(bucket.staff) || 0));
    if (target === "any") return managers + staff;
    if (target === "staff") return staff;
    return managers;
  }
  /* 2026-12-26 현민 님 — "전에 한 퀘스트에서 직원 뽑기를 한 것까지 세는 것 같다. 수락 이후에 개수만 세라".
     퀘스트를 [수락]한 순간의 장별 뽑기 누계를 기준선으로 남기고, 그 뒤에 뽑은 횟수만 센다.
     기준선이 없는 예전 저장본(이 기능 전에 이미 시작한 퀘스트)은 예전처럼 이번 장 누계를 그대로 쓴다. */
  function recordQuestDrawBase(business, questId) {
    var story = storyOf(business);
    if (!story || !questId) return null;
    if (!story.questDrawBase || typeof story.questDrawBase !== "object" || Array.isArray(story.questDrawBase)) story.questDrawBase = {};
    if (story.questDrawBase[questId] && typeof story.questDrawBase[questId] === "object") return story.questDrawBase[questId];
    var base = {
      chapter: story.chapter,
      manager: chapterDrawCountOf(business, "manager"),
      staff: chapterDrawCountOf(business, "staff")
    };
    /* 2026-12-27 — target "any"(점장·직원 합산) 기준선도 같이 남긴다. */
    base.any = base.manager + base.staff;
    story.questDrawBase[questId] = base;
    return base;
  }
  function questChapterDrawCountOf(business, questId, target) {
    var total = chapterDrawCountOf(business, target);
    if (!questId) return total;
    var story = storyOf(business);
    var base = story && story.questDrawBase ? story.questDrawBase[questId] : null;
    if (!base || typeof base !== "object") {
      /* 기준선이 없다 — 아직 수락 전이면 0회, 예전 저장본에서 이미 수락해 둔 퀘스트면 예전처럼 이번 장 누계. */
      return questStarted(questId, business) ? total : 0;
    }
    if (Number(base.chapter) !== Number(story.chapter)) return 0;
    var drawKey = target === "any" ? "any" : target;
    var before = Math.max(0, Math.floor(Number(base[drawKey]) || 0));
    return Math.max(0, total - before);
  }
  function drawLabel(target) {
    return target === "staff" ? "직원 뽑기" : target === "any" ? "뽑기" : "점장 뽑기";
  }
  function marketBuysOf(business) {
    var story = storyOf(business);
    return Math.max(0, Math.floor(Number(story && story.marketBuys) || 0));
  }
  function scoutedOf(business) {
    var story = storyOf(business);
    return Math.max(0, Math.floor(Number(story && story.scouted) || 0));
  }
  /* 12장 이사회 — 지분 18.5% 이상이고 12장 이사회 장면을 본 뒤에만 열린다. */
  function boardCondOk(business) {
    return sceneSeen(business, NEVER) && boardGate(business).ok;
  }
  /* M46~M49(s12-1~s12-4) 가 모두 클리어됐는가 — M50(s12-5) 완료 가능 조건. */
  function finalePriorCount(business) {
    var story = storyOf(business);
    var ch = chapterOf(NEVER);
    var prior = ch.quests.slice(0, Math.max(0, ch.quests.length - 1));
    if (!story) return 0;
    return prior.filter(function (quest) { return story.cleared.indexOf(quest.id) >= 0; }).length;
  }
  function finaleOk(business) {
    var ch = chapterOf(NEVER);
    return finalePriorCount(business) >= Math.max(0, ch.quests.length - 1);
  }

  /* ── 조건 판정 ────────────────────────────────────────────────────────── */
  /* 2026-12-20 — 조건 목록: 첫 축 cond + 선택 필드 more[](AND). 기존 단일 cond 데이터는 그대로 1개 목록. */
  function condList(quest) {
    var list = [];
    if (quest && quest.cond) list.push(quest.cond);
    if (quest && Array.isArray(quest.more)) {
      for (var i = 0; i < quest.more.length; i += 1) if (quest.more[i]) list.push(quest.more[i]);
    }
    return list;
  }
  /* 달성 래치(story.achieved) — 한 번 조건을 채운 퀘스트 id 는 현재 보유량이 줄어도 계속 조건 충족으로 본다.
     cleared/subs 기록은 이미 영구 완료 판정이고, 여기에 조건 달성 시점의 래치를 더해
     [보상 받기] 전에 재료를 팔아 버려도 퀘스트가 되살아나 미완료로 돌아가지 않게 한다. */
  function isAchieved(story, id) {
    if (story && id === "s7-2" && !story.namhwaHwangFound && (!Array.isArray(story.cleared) || story.cleared.indexOf(id) < 0)) return false;
    return Boolean(story && id && story.achieved && story.achieved[id] === true);
  }
  function markAchieved(story, id) {
    if (!story || !id) return;
    if (!story.achieved || typeof story.achieved !== "object" || Array.isArray(story.achieved)) story.achieved = {};
    if (story.achieved[id] !== true) story.achieved[id] = true;
  }
  /* 영업 중인 층(소형 부지 건물 제외)의 점장이 모두 배치됐는가 — s8-5 'assignedAll' */
  function openFloorList(business) {
    return floorsOf(business).filter(function (floor) {
      return floor && floor.shop && !floor.building && floor.status !== "building";
    });
  }
  function assignedAllOk(business) {
    var floors = openFloorList(business);
    return floors.length > 0 && floors.every(function (floor) { return Boolean(floor.manager); });
  }
  /* 2026-12-20 (#50188) — 사무실(사장실) 비서 배치 — business.secretary = {name, kind, sprite} · 문자열 저장본도 읽는다. */
  function secretaryAssigned(business) {
    var sec = business && business.secretary;
    if (!sec) return false;
    var name = typeof sec === "string" ? sec : (sec && sec.name);
    return Boolean(name && String(name).trim());
  }
  /* ── 2026-12-26 현민 님 — "모든 퀘스트는 퀘스트 수락 이후에 일어나는 일 기준"(재료 퀘스트 빼고) ──
     메인 퀘스트는 [수락](startQuest → energyState.started[id])한 순간의 누적값을 story.questBases[id]에
     기준선으로 남기고, 그 뒤에 늘어난 몫만 센다. 수락 전에는 행동형 조건을 완료(✓)로 보지 않는다.
     · 재료/보유 조건(haveItems)만 예외 — 가진 재료를 그대로 인정하고, [완료]할 때 그 재료를 소진한다.
     · 서브 미션은 [수락] 단계가 없으므로 예전 판정 그대로(기준선 없음).
     · 이 기능 전에 이미 수락해 둔 저장본은 기준선이 없어 예전처럼 누적값을 그대로 쓴다. */
  var MAIN_QUEST_INDEX = null;
  function mainQuestRecord(id) {
    if (!id) return null;
    if (!MAIN_QUEST_INDEX) {
      MAIN_QUEST_INDEX = {};
      for (var ci = 0; ci < CHAPTERS.length; ci += 1) {
        for (var qi = 0; qi < CHAPTERS[ci].quests.length; qi += 1) {
          MAIN_QUEST_INDEX[CHAPTERS[ci].quests[qi].id] = { chapter: CHAPTERS[ci].n, quest: CHAPTERS[ci].quests[qi] };
        }
      }
    }
    return Object.prototype.hasOwnProperty.call(MAIN_QUEST_INDEX, id) ? MAIN_QUEST_INDEX[id] : null;
  }
  function isMainQuestId(id) { return Boolean(mainQuestRecord(id)); }
  function isMaterialCond(cond) { return Boolean(cond && cond.kind === "haveItems"); }
  function questIsMaterialOnly(quest) {
    var list = condList(quest);
    if (!list.length) return false;
    for (var i = 0; i < list.length; i += 1) { if (!isMaterialCond(list[i])) return false; }
    return true;
  }
  function questBaseOf(business, questId) {
    var story = storyOf(business);
    var bases = story && story.questBases;
    var base = bases && questId ? bases[questId] : null;
    return base && typeof base === "object" ? base : null;
  }
  function questSnapshot(business) {
    var story = storyOf(business);
    var chapterKey = String(Math.max(1, Math.floor(Number(story.chapter) || 1)));
    var bucket = story.chapterDraws && story.chapterDraws[chapterKey] && typeof story.chapterDraws[chapterKey] === "object"
      ? story.chapterDraws[chapterKey] : {};
    var promoted = {};
    var table = promotedGradeTable(business);
    if (table) {
      for (var key in table) {
        if (Object.prototype.hasOwnProperty.call(table, key)) promoted[key] = Math.max(0, Math.floor(Number(table[key]) || 0));
      }
    }
    var buys = {};
    var rawBuys = story.buyCounts && typeof story.buyCounts === "object" ? story.buyCounts : {};
    for (var bk in rawBuys) {
      if (Object.prototype.hasOwnProperty.call(rawBuys, bk)) buys[bk] = Math.max(0, Math.floor(Number(rawBuys[bk]) || 0));
    }
    /* 사람별 월급 인상 누적 횟수 — 수락 뒤 한 사람이 몇 번 더 올렸는지(최대)를 정확히 세려고 함께 남긴다. */
    var raisesBy = {};
    var payroll = business && business.payroll && typeof business.payroll === "object" ? business.payroll : {};
    for (var rk in payroll) {
      if (Object.prototype.hasOwnProperty.call(payroll, rk)) raisesBy[rk] = Math.max(0, Math.floor(Number(payroll[rk] && payroll[rk].raises) || 0));
    }
    return {
      at: Math.floor(Number(story.chapter) || 1),
      draws: { manager: drawCountOf(business, "manager"), staff: drawCountOf(business, "staff") },
      chapterDraws: { manager: Math.max(0, Math.floor(Number(bucket.manager) || 0)), staff: Math.max(0, Math.floor(Number(bucket.staff) || 0)) },
      marketBuys: marketBuysOf(business),
      scout: scoutedOf(business),
      raises: maxRaises(business),
      raisesBy: raisesBy,
      promoted: promoted,
      interview: interviewCountOf(business),
      hater: haterDoneCount(business),
      tax: taxPaidCount(business),
      stat: allocatedStatCount(business),
      crafted: craftedCount(business),
      equipped: equippedCount(business),
      event: Math.max(0, Math.floor(Number(story.chapterEvents && story.chapterEvents[chapterKey]) || 0)),
      eventTypes: (function () {
        var out = {};
        var raw = story.chapterEventTypes && story.chapterEventTypes[chapterKey];
        if (raw && typeof raw === "object" && !Array.isArray(raw)) {
          for (var et in raw) {
            if (Object.prototype.hasOwnProperty.call(raw, et)) out[et] = Math.max(0, Math.floor(Number(raw[et]) || 0));
          }
        }
        return out;
      })(),
      /* 2026-12-27 — 점장 뽑기 코인 사용 횟수 · 현수막 모양 기준선(수락 뒤 늘어난/바뀐 몫만 센다). */
      managerCoinUses: Math.max(0, Math.floor(Number(story.managerCoinUses) || 0)),
      banner: bannerKeyOf(business),
      buys: buys,
      employees: Array.isArray(business.employees) ? business.employees.length : 0,
      staff: staffTotal(business)
    };
  }
  function recordQuestBase(business, quest) {
    var story = storyOf(business);
    if (!story || !quest || !quest.id) return null;
    if (!story.questBases || typeof story.questBases !== "object" || Array.isArray(story.questBases)) story.questBases = {};
    if (story.questBases[quest.id] && typeof story.questBases[quest.id] === "object") return story.questBases[quest.id];
    var snap = questSnapshot(business);
    story.questBases[quest.id] = snap;
    return snap;
  }
  /* 수락 뒤 늘어난 몫 — 메인 퀘스트가 아니거나(서브) 기준선이 없는 예전 저장본은 지금 값을 그대로 돌려준다.
     아직 [수락]하지 않은 메인 퀘스트(재료 퀘스트 제외)는 0. */
  function postCount(business, questId, totalNow, baseValue) {
    var now = Math.max(0, Math.floor(Number(totalNow) || 0));
    if (!questId || !isMainQuestId(questId)) return now;
    if (!questStarted(questId, business)) {
      var rec = mainQuestRecord(questId);
      return rec && questIsMaterialOnly(rec.quest) ? now : 0;
    }
    var base = questBaseOf(business, questId);
    if (!base) return now;
    return Math.max(0, now - Math.max(0, Math.floor(Number(baseValue) || 0)));
  }
  /* 수락 뒤에 [진급하기]로 오른 등급 — 기준선(수락 시점 rankPromoted 표)보다 오른 사람 중 최고 등급. */
  function postPromotedGrade(business, base) {
    var table = promotedGradeTable(business);
    if (!table) return 0;
    var before = base && base.promoted && typeof base.promoted === "object" ? base.promoted : {};
    var best = 0;
    for (var key in table) {
      if (!Object.prototype.hasOwnProperty.call(table, key)) continue;
      var cur = Math.floor(Number(table[key]) || 0);
      var was = Math.floor(Number(before[key]) || 0);
      if (cur > was && cur > best) best = cur;
    }
    return best;
  }
  /* 수락 뒤에 한 사람이 더 올린 월급 인상 횟수의 최댓값 — 사람별 기준선(raisesBy)과의 차이. */
  function raisesAfter(business, base, name) {
    var payroll = business && business.payroll && typeof business.payroll === "object" ? business.payroll : {};
    var before = base && base.raisesBy && typeof base.raisesBy === "object" ? base.raisesBy : {};
    var best = 0;
    for (var key in payroll) {
      if (!Object.prototype.hasOwnProperty.call(payroll, key)) continue;
      if (name && key !== name) continue;
      var cur = Math.max(0, Math.floor(Number(payroll[key] && payroll[key].raises) || 0));
      var was = Math.max(0, Math.floor(Number(before[key]) || 0));
      if (cur - was > best) best = cur - was;
    }
    return best;
  }
  function mainRankUpNow(business, questId, cond) {
    var need = cond.n || 1;
    if (!questId || !isMainQuestId(questId)) return maxRankGrade(business) >= need;
    if (!questStarted(questId, business)) return false;
    var base = questBaseOf(business, questId);
    if (!base) return maxRankGrade(business) >= need;
    return postPromotedGrade(business, base) >= need;
  }
  /* ── 재료 퀘스트(재료/보유 예외) — 가진 재료를 그대로 인정하고 [완료]할 때 소진한다. */
  function ingredientNameOf(key) {
    var list = (typeof INGREDIENTS !== "undefined" && Array.isArray(INGREDIENTS)) ? INGREDIENTS : [];
    for (var i = 0; i < list.length; i += 1) if (list[i] && list[i].key === key) return list[i].name || key;
    return key;
  }
  function questMaterialNeeds(quest) {
    var list = condList(quest);
    var needs = [];
    for (var i = 0; i < list.length; i += 1) {
      if (!isMaterialCond(list[i])) continue;
      var items = Array.isArray(list[i].items) ? list[i].items : [];
      for (var j = 0; j < items.length; j += 1) {
        if (!items[j] || !items[j].key) continue;
        needs.push({ key: items[j].key, name: ingredientNameOf(items[j].key), n: Math.max(1, Math.floor(Number(items[j].n) || 1)) });
      }
    }
    return needs;
  }
  function questMaterialCheck(quest, business) {
    var needs = questMaterialNeeds(quest);
    if (!needs.length) return { ok: true, short: [], needs: needs };
    var pantry = business && business.pantry && typeof business.pantry === "object" ? business.pantry : {};
    var short = [];
    for (var i = 0; i < needs.length; i += 1) {
      var have = Math.max(0, Math.floor(Number(pantry[needs[i].key]) || 0));
      if (have < needs[i].n) short.push({ key: needs[i].key, name: needs[i].name, need: needs[i].n, have: have, lack: needs[i].n - have });
    }
    return { ok: short.length === 0, short: short, needs: needs };
  }
  function consumeQuestMaterials(quest, business) {
    var check = questMaterialCheck(quest, business);
    if (!check.ok || !check.needs.length) return check;
    var pantry = business.pantry;
    for (var i = 0; i < check.needs.length; i += 1) {
      var row = check.needs[i];
      /* 음수가 절대 나지 않게 0에서 멈춘다(pantry.veg 같은 공유 칸 포함). */
      pantry[row.key] = Math.max(0, Math.floor(Number(pantry[row.key]) || 0) - row.n);
    }
    return check;
  }
  function materialShortText(short) {
    return (short || []).map(function (row) { return row.name + " " + row.lack + "개 부족"; }).join(" · ");
  }
  function materialShortMessage(short) {
    var text = materialShortText(short);
    return "재료가 부족합니다" + (text ? " · " + text : "");
  }
  /* 퀘스트 하나 = condList 의 모든 조건 AND. 이미 달성 래치가 찍힌 id 는 현재 조건과 무관하게 참. */
  function condOk(quest, business) {
    if (!quest) return false;
    var story = storyOf(business);
    if (story && quest.id && isAchieved(story, quest.id)) {
      /* 2026-12-26 — 메인 퀘스트의 달성 래치는 [수락]한 뒤에만 인정한다(수락 전 옛 래치는 무시). */
      if (!isMainQuestId(quest.id) || questStarted(quest.id, business)) return true;
    }
    var list = condList(quest);
    if (!list.length) return false;
    /* 2026-12-26 — 메인 퀘스트는 [수락] 전에는 행동형 조건을 완료로 보지 않는다(재료/보유 퀘스트만 예외). */
    if (quest.id && isMainQuestId(quest.id) && !questStarted(quest.id, business) && !questIsMaterialOnly(quest)) return false;
    for (var i = 0; i < list.length; i += 1) {
      if (!condOkOne(list[i], business, quest.id)) return false;
    }
    /* 지금 열려 있는 장(또는 지난 장)의 항목이면 달성 사실을 영구 기록한다 — 미래 장 항목은 아직 찍지 않는다.
       2026-12-21 (#51369) — 같은 장의 메인 quests[] 는 순서대로 하나씩만 열리므로 달성 래치도
       그 항목이 차례(unlocked)일 때만 찍는다. 앞 항목을 아직 깨지 않았는데 뒤 항목 조건만 먼저
       채운 경우는 찍지 않고, 차례가 왔을 때 조건을 다시 본다(그때 충족이면 그대로 받는다). */
    if (story && quest.id) {
      var ch = Math.floor(Number(quest.chapter) || 0);
      if ((!ch || ch <= story.chapter) && questUnlocked(quest, business)) markAchieved(story, quest.id);
    }
    return true;
  }
  function openingLoanReceived(business) {
    // 이전 저장은 5억 시작금에 이미 포함되어 있었으므로 수령 완료로 이어준다.
    return Boolean(business) && (!business.bank || business.bank.openingLoanClaimed !== false);
  }
  function condOkOne(cond, business, questId) {
    cond = cond || {};
    var story = storyOf(business);
    /* 2026-12-27 현민 님 — "전 퀘스트 다 수락 기준" — 메인 퀘스트의 조건은 재료/보유 조건(haveItems)을 빼고
       [수락](energyState.started[id]) 전에는 어떤 case 도 true 가 되지 않는다. */
    if (questId && isMainQuestId(questId) && !isMaterialCond(cond) && !questStarted(questId, business)) {
      var gateRec = mainQuestRecord(questId);
      if (!gateRec || !questIsMaterialOnly(gateRec.quest)) return false;
    }
    switch (cond.kind) {
      case "stores": return openStores(business) >= (cond.n || 1);
      /* 2026-12-26 — 점장 모으기·직원 늘리기·월급 인상·뽑기·승급 같은 행동/횟수 조건은 [수락] 뒤에 늘어난 몫만 센다. */
      case "managers": {
        var empNow = Array.isArray(business.employees) ? business.employees.length : 0;
        var empBase = questBaseOf(business, questId);
        return postCount(business, questId, empNow, empBase ? empBase.employees : 0) >= (cond.n || 1);
      }
      case "assigned": return floorsOf(business).some(function (floor) { return Boolean(floor && floor.manager); });
      case "staff": return staffPlacedTotal(business) >= (cond.n || 1);
      case "staffPlaced": return staffPlacedCount(business) >= 1;
      case "staffCount": {
        var staffBase = questBaseOf(business, questId);
        return postCount(business, questId, staffTotal(business), staffBase ? staffBase.staff : 0) >= (cond.n || 1);
      }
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
      case "stake": return stakeAtLeast(namhwaStake(business), cond.n || 1);
      case "stakeSteps": return stakeStepsDone(business, cond.steps);
      case "check": return checkDone(business, cond.key);
      case "interior": return interiorMax(business) >= (cond.n || 1);
      case "managerCount": return managerCount(business) >= (cond.n || 1);
      case "harvest": return harvestDone(business);
      case "evidence": return cond.id ? evidenceDone(business, cond.id) : evidenceDoneCount(business) >= (cond.n || 1);
      case "crafted": {
        var craftedBase = questBaseOf(business, questId);
        return postCount(business, questId, craftedCount(business), craftedBase ? craftedBase.crafted : 0) >= (cond.n || 1);
      }
      case "equipped": {
        var equippedBase = questBaseOf(business, questId);
        return postCount(business, questId, equippedCount(business), equippedBase ? equippedBase.equipped : 0) >= (cond.n || 1);
      }
      case "model": return modelSigned(business);
      case "openingLoan": return openingLoanReceived(business);
      /* 2026-12-27 — 노식 첫 점장 코인 뽑기가 [수락] 뒤에 있었는지도 같이 본다(수락 전에 미리 뽑았으면
         수락 뒤 점장 뽑기 1회를 해야 완료). 예전 저장본(기준선 없음)은 예전처럼 뽑힌 사실만 본다. */
      case "nosikInterview": {
        var nosikRaw = story?.nosikCoinDraw === true
          ? business.guide?.seen?.openManager === true
          : !!(business?.employees?.includes("노식") || story?.earlyJoin?.wonsu);
        if (!nosikRaw) return false;
        var nb = questBaseOf(business, questId);
        if (nb && nb.draws && typeof nb.draws === "object") {
          return postCount(business, questId, drawCountOf(business, "manager"), nb.draws.manager || 0) >= 1;
        }
        return true;
      }
      case "savings": return savingsBalance(business) >= (cond.n || 1);
      case "stage": return stageHeld(business);
      /* 노식·황보숭 같은 조력자를 채용(사서)으로 데려왔는가 — 2026-12-18 현민 님
         "스토리 퀘스트 중간에 노식 황보숭 둘 구입하는 퀘스트". */
      case "hired":
        return (cond.names || []).every(function (name) { return helperHired(business, name); });
      /* 조조(7장) — 텃밭 2칸 추가 매입 + 대기 점장 2명(자동 농사 ON). */
      case "gardenAuto": {
        var gardenState = gardenJojoState(business);
        return gardenState.bedsOk && gardenState.autoOn;
      }
      /* ── 신규 cond 18종 (2026-12-20 로직 2단계) ── */
      case "lotManager": return hasLotManager(business);
      case "lotBuildings": return lotBuildingsCount(business) >= (cond.n || 1);
      case "gardenBeds": return gardenBedCount(business) >= (cond.n || 1);
      case "floors": return floorCount(business) >= (cond.n || 1);
      case "shopKinds": return shopKindsCount(business) >= (cond.n || 1);
      case "stockKinds": return stockKindsCount(business) >= (cond.n || 1);
      case "banner": {
        /* 2026-12-27 — [수락] 전에 이미 바꿔 둔 현수막은 세지 않는다(수락 뒤 다른 모양·색으로 바꿔야 완료). */
        if (!bannerChanged(business)) return false;
        var bannerBase = questBaseOf(business, questId);
        if (bannerBase && typeof bannerBase.banner === "string" && bannerBase.banner) return bannerKeyOf(business) !== bannerBase.banner;
        return true;
      }
      case "raises": {
        if (questId && isMainQuestId(questId)) {
          if (!questStarted(questId, business)) return false;
          var raiseBase = questBaseOf(business, questId);
          if (raiseBase) {
            /* 2026-12-26 — 수락 시점의 사람별 누적 인상 횟수(raisesBy)보다 더 올린 몫의 최댓값.
               (예전 기준선에 raisesBy 가 없으면 maxRaises 차이로 대체) */
            if (raiseBase.raisesBy && typeof raiseBase.raisesBy === "object") return raisesAfter(business, raiseBase, cond.name) >= (cond.n || 1);
            return postCount(business, questId, maxRaises(business, cond.name), raiseBase.raises || 0) >= (cond.n || 1);
          }
        }
        return maxRaises(business, cond.name) >= (cond.n || 1);
      }
      case "rankUp": return mainRankUpNow(business, questId, cond);
      case "interview": {
        var interviewBase = questBaseOf(business, questId);
        return postCount(business, questId, interviewCountOf(business), interviewBase ? interviewBase.interview : 0) >= (cond.n || 1);
      }
      case "hater": {
        var haterBase = questBaseOf(business, questId);
        return postCount(business, questId, haterDoneCount(business), haterBase ? haterBase.hater : 0) >= (cond.n || 1);
      }
      case "stat": {
        var statBase = questBaseOf(business, questId);
        return postCount(business, questId, allocatedStatCount(business), statBase ? statBase.stat : 0) >= (cond.n || 1);
      }
      case "taxPaid": {
        var taxBase = questBaseOf(business, questId);
        return postCount(business, questId, taxPaidCount(business), taxBase ? taxBase.tax : 0) >= (cond.n || 1);
      }
      case "booking": return bookingDone(business);
      case "draw": {
        var drawBase = questBaseOf(business, questId);
        var drawTarget = cond.target || "manager";
        var drawBucket = drawBase && drawBase.draws && typeof drawBase.draws === "object" ? drawBase.draws : null;
        var drawBefore = drawBucket ? (drawTarget === "any" ? (Number(drawBucket.manager) || 0) + (Number(drawBucket.staff) || 0) : Number(drawBucket[drawTarget]) || 0) : 0;
        return postCount(business, questId, drawCountOf(business, drawTarget), drawBefore) >= (cond.n || 1);
      }
      /* 2026-12-21 (#51537) — 이번 장에 들어온 뒤의 뽑기만 센다(s2-1). */
      case "chapterDraw": return questChapterDrawCountOf(business, questId, cond.target) >= (cond.n || 1);
      case "buy": {
        var buyBase = questBaseOf(business, questId);
        return postCount(business, questId, marketBuysOf(business), buyBase ? buyBase.marketBuys : 0) >= (cond.n || 1);
      }
      /* 2026-12-26 — s5-1 '장보러 간 날' 재료 퀘스트(재료/보유 예외): 정해진 재료를 각 n개 이상 가지고 있는가.
         [완료]할 때 그만큼 pantry 에서 소진한다(claim → consumeQuestMaterials). */
      case "haveItems": {
        var hqItems = Array.isArray(cond.items) ? cond.items : [];
        if (!hqItems.length) return false;
        var hqPantry = business && business.pantry && typeof business.pantry === "object" ? business.pantry : {};
        for (var hqi = 0; hqi < hqItems.length; hqi += 1) {
          var hqNeed = Math.max(1, Math.floor(Number(hqItems[hqi] && hqItems[hqi].n) || 1));
          var hqHave = Math.max(0, Math.floor(Number(hqPantry[hqItems[hqi].key]) || 0));
          if (hqHave < hqNeed) return false;
        }
        return true;
      }
      case "scout": {
        var scoutBase = questBaseOf(business, questId);
        return postCount(business, questId, scoutedOf(business), scoutBase ? scoutBase.scout : 0) >= (cond.n || 1);
      }
      case "board": return boardCondOk(business);
      case "finale": return finaleOk(business);
      /* 2026-12-20 — 영업 중인 모든 층에 점장이 배치됐는가(s8-5) */
      case "assignedAll": return assignedAllOk(business);
      /* 2026-12-20 (#50188) — 사무실 비서 배치(b2-2) */
      case "secretary": return secretaryAssigned(business);
      /* 2026-12-21 (story-1221c) — 1장 노식→서하 흐름.
         post: 지정한 이름이 그 자리에 배치됐는가(manager 점장 · part 알바).
         seohaDraw: 첫 직원 뽑기 확정으로 서하가 나왔는가. */
      case "post": return postAssigned(business, cond.name, cond.role);
      case "seohaDraw": {
        /* 2026-12-27 — 서하 확정 직원 뽑기가 [수락] 뒤에 있었는지도 같이 본다(수락 전에 미리 뽑았으면
           수락 뒤 직원 뽑기 1회를 해야 완료). 예전 저장본(기준선 없음)은 예전처럼 뽑힌 사실만 본다. */
        if (!seohaDrawn(business)) return false;
        var sb = questBaseOf(business, questId);
        if (sb && sb.draws && typeof sb.draws === "object") {
          return postCount(business, questId, drawCountOf(business, "staff"), sb.draws.staff || 0) >= 1;
        }
        return true;
      }
      /* 2026-12-21 — 2장 7단계 새 흐름: 부점장 임명 · 1회 비트(대화·회식비) · 텃밭 자동화 팀 · 2층 조조+직원 */
      case "vice": return Boolean(viceManagerName(business));
      case "managerCoin": return managerCoinUsed(business);
      case "beat": return beatSeen(business, cond.key);
      case "gardenCrew": return gardenCrewProgress(business, cond).ok;
      case "floor2Crew": return floor2CrewState(business, cond).ok;
      /* 2026-12-22 — 3장 새 흐름 */
      case "chapterSeen": return sceneSeen(business, cond.n || 1);
      case "modelName": return modelNamed(business, cond.name || "");
      case "chapterEvent": return chapterEventProgressOf(business, cond, questId) >= (cond.n || 1);
      case "viceFloor": return Boolean(floorViceName(business, cond.floor));
      case "floorStaff": return floorStaffCount(business, cond.floor) >= (cond.n || 1);
      /* 2026-12-26 — 5장 '반갑지 않은 손님': 장보·장량 퇴치(banish) · 남화 본사 1층 로비(namhwaLobby) · 1층 더 증축(expansion) */
      case "banish": {
        if (!cond.id) return false;
        var bNames = Array.isArray(cond.who) && cond.who.length ? cond.who : [""];
        var bGone = banishedMap(business);
        for (var bi = 0; bi < bNames.length; bi += 1) {
          var bKey = bNames[bi] ? cond.id + ":" + bNames[bi] : cond.id;
          if (bGone[bKey] !== true) return false;
        }
        return true;
      }
      case "namhwaHwang": return Boolean(story && (story.namhwaHwangFound || story.cleared.indexOf("s7-2") >= 0));
      case "namhwaLobby": return ch6Record(business).lobbySeen === true;
      case "expansion": return expansionState(business, true).ok;
      default: return false;
    }
  }

  /* 지금 장의 항목이고, 아직 보상받지 않았고, 조건이 찼는가. */
  function startQuest(id,business) {
    var story=storyOf(business);
    if(!story) return {ok:false,reason:"none"};
    var q=chapterOf(story.chapter).quests.find(function(x){return x.id===id;});
    if(!q || story.cleared.indexOf(id)>=0 || !questUnlocked(q,business)) return {ok:false,reason:"locked"};
    /* [TEMPORARY] DEV_STORY_NAV — [수락] 직전(아직 미수락·미완료) '행동 전' 스냅샷 저장. 제거 시 이 4줄도 삭제. */
    if (window.SGBDevStorySnap && typeof window.SGBDevStorySnap.beforeAccept === "function") {
      try { window.SGBDevStorySnap.beforeAccept(business, id); } catch (error) { /* 스냅샷 실패가 수락을 막지 않게 */ }
    }
    var result = window.SGBEnergy.begin(business,id);
    /* 2026-12-26 현민 님 — 5장 s5-7 '남화노선을 넘어서': [수락] 순간의 완공 층수를 기준점으로 남긴다(그 뒤 +1층 증축). */
    if (result && result.ok && id === "s6-7" && !result.already) {
      ch6Record(business).expansionBase = completedFloorCount(business);
    }
    /* 2026-12-26 현민 님 — "모든 퀘스트는 퀘스트 수락 이후에 일어나는 일 기준"(재료 퀘스트 빼고):
       [수락]한 순간의 모든 누적값을 퀘스트별 기준선(story.questBases[id])으로 남긴다.
       (수락한 뒤에 늘어난 몫만 센다 — 점장·직원 뽑기, 월급 인상, 승급, 시장 구매, 응대, 제작·장착 등) */
    if (result && result.ok && !result.already && q) {
      recordQuestBase(business, q);
      /* 2026-12-27 현민 님 — "전 퀘스트 다 수락 기준": [수락] 전에 이미 찍혀 있던 이 퀘스트의 1회성 기록
         (대화 비트 · 확인 플래그)은 비우고 [수락] 뒤에 다시 하도록 한다. */
      var preConds = condList(q);
      for (var preI = 0; preI < preConds.length; preI += 1) {
        var preCond = preConds[preI];
        if (!preCond) continue;
        if (preCond.kind === "beat" && preCond.key && story.beats && story.beats[preCond.key] === true) delete story.beats[preCond.key];
        if (preCond.kind === "beat" && preCond.key && story.beatDone && story.beatDone[preCond.key] === true) delete story.beatDone[preCond.key];
        if (preCond.kind === "check" && preCond.key && story.checks && story.checks[preCond.key] === true) delete story.checks[preCond.key];
      }
    }
    /* 2026-12-26 현민 님 — chapterDraw 조건(직원·점장 뽑기 N회)이 있는 퀘스트는 [수락] 순간의
       뽑기 누계를 기준선으로 남긴다 — 수락한 뒤에 뽑은 횟수만 센다. */
    if (result && result.ok && !result.already && q) {
      var drawConds = condList(q);
      for (var dc = 0; dc < drawConds.length; dc += 1) {
        if (drawConds[dc] && drawConds[dc].kind === "chapterDraw") { recordQuestDrawBase(business, q.id); break; }
      }
    }
    return result;
  }
  function questStarted(id,business) { return window.SGBEnergy.started(business,id); }
  function ready(quest, business) {
    var story = storyOf(business);
    if (!story || story.cleared.indexOf(quest.id) >= 0) return false;
    /* 2026-12-21 (#51369) — 차례가 와야 받는다(앞선 메인 항목을 모두 완료했을 때만).
       잠긴 뒷 항목은 조건을 채웠어도 ready·보상 받기·자동 팝업·HUD 에서 빠진다. */
    if (!questUnlocked(quest, business) || !questStarted(quest.id,business)) return false;
    /* 2026-12-20 — 12장 이사회(s12-4)는 이사회 장면(스토리 모드 장면·인물 연출)을 본 뒤에만 보상받는다.
       지분 18.5%에 닿자마자 자동 팝업이 장면보다 먼저 떠 선클레임되지 않게 막는다. */
    if (quest.id === "s13-4" && !sceneSeen(business, 13)) return false;
    return condOk(quest, business);
  }
  function subReady(sub, business) {
    var story = storyOf(business);
    if (!story || story.subs.indexOf(sub.id) >= 0) return false;
    return condOk(sub, business);
  }

  function questDescription(quest, business, done) {
    if (!quest || quest.id !== "s7-5") return quest ? quest.desc : "";
    var need = quest.cond.n || 2;
    var base = questBaseOf(business, quest.id);
    var count = done ? need : Math.min(need, postCount(business, quest.id, equippedCount(business), base ? base.equipped : 0));
    return quest.desc + " · 새로 장착한 인원 (" + count + "/" + need + ")";
  }
  function conditionText(quest, business) {
    var list = condList(quest);
    var parts = [];
    for (var ci = 0; ci < list.length; ci += 1) {
      var one = conditionTextOne(list[ci], quest, business);
      if (one) parts.push(one);
    }
    return parts.join(" · ");
  }
  function conditionTextOne(cond, quest, business) {
    cond = cond || {};
    var now = "";
    var story = storyOf(business);
    var qid = quest && quest.id;
    var qb = questBaseOf(business, qid);
    switch (cond.kind) {
      case "stores": now = "지금 " + openStores(business) + "곳"; break;
      case "managers": now = "수락 후 " + postCount(business, qid, Array.isArray(business.employees) ? business.employees.length : 0, qb ? qb.employees : 0) + "명"; break;
      case "assigned": now = "지금 " + floorsOf(business).filter(function (f) { return f && f.manager; }).length + "곳"; break;
      case "staff": now = "지금 " + staffPlacedTotal(business) + "명"; break;
      case "staffPlaced": now = "배치 " + staffPlacedCount(business) + "곳"; break;
      case "staffCount": now = "수락 후 " + postCount(business, qid, staffTotal(business), qb ? qb.staff : 0) + "명"; break;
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
      case "check": if (cond.key === "secretaryHire") { now = checkDone(business, cond.key) ? "비서 채용 완료" : "새 비서 채용 필요"; break; }
        now = checkDone(business, cond.key) ? "확인 완료" : "화면에서 확인"; break;
      case "interior": now = "최고 " + interiorMax(business) + "단계"; break;
      case "managerCount": now = "지금 " + managerCount(business) + "곳"; break;
      case "harvest": now = harvestDone(business) ? "수확 완료" : "아직 수확 전"; break;
      case "evidence": now = cond.id ? (evidenceDone(business, cond.id) ? "증거 완성" : "증거 제작 전")
        : "완성 " + evidenceDoneCount(business) + "/3"; break;
      case "crafted": now = "수락 후 제작 " + postCount(business, qid, craftedCount(business), qb ? qb.crafted : 0) + "개"; break;
      case "equipped": now = "수락 후 장착 " + postCount(business, qid, equippedCount(business), qb ? qb.equipped : 0) + "개"; break;
      case "model": now = modelSigned(business) ? "계약 완료" : "광고 모델 미계약"; break;
      case "openingLoan": now = openingLoanReceived(business) ? "대출금 1억 원 수령 완료" : "대출금 1억 원 수령 대기"; break;
      /* 2026-12-29 — '첫 점장 면접' 장면 삭제: 면접 장면 대신 노식 뽑기로 문구를 통일한다. */
      case "nosikInterview": now = condOkOne(cond, business, qid) ? "노식 뽑기 완료" :
        (story?.nosikCoinDraw ? "점장 뽑기 한 번 더" : "점장 코인으로 노식 뽑기"); break;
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
      /* ── 신규 cond 18종 (2026-12-20 로직 2단계) ── */
      case "lotManager": now = hasLotManager(business) ? "확장 매장 점장 임명 완료" : "확장 매장 점장 미임명"; break;
      case "lotBuildings": now = "부지 건물 " + lotBuildingsCount(business) + "채"; break;
      case "gardenBeds": now = "텃밭 " + gardenBedCount(business) + "칸"; break;
      case "floors": now = "지금 " + floorCount(business) + "층"; break;
      case "shopKinds": now = "영업 업종 " + shopKindsCount(business) + "가지"; break;
      case "stockKinds": now = "보유 종목 " + stockKindsCount(business) + "개"; break;
      case "banner": now = bannerChanged(business) ? "현수막 교체 완료" : "기본 현수막"; break;
      case "raises": now = "수락 후 월급 인상 " + ((qid && isMainQuestId(qid) && qb && qb.raisesBy && typeof qb.raisesBy === "object") ? raisesAfter(business, qb, cond.name) : postCount(business, qid, maxRaises(business, cond.name), qb ? qb.raises : 0)) + "회"; break;
      case "rankUp": {
        var promotedBest = maxRankGrade(business);
        if (qid && isMainQuestId(qid)) {
          if (!questStarted(qid, business)) { now = "수락 후 승급 0명"; break; }
          if (qb) {
            var postBest = postPromotedGrade(business, qb);
            now = postBest > 0 ? "수락 후 최고 등급 " + rankGradeLabel(postBest) : "수락 후 승급 없음";
            break;
          }
        }
        now = promotedBest > 0
          ? "최고 등급 " + rankGradeLabel(promotedBest) + " · 승급 " + promotedCount(business) + "명"
          : "아직 승급 없음";
        break;
      }
      case "interview": now = "수락 후 응대 " + postCount(business, qid, interviewCountOf(business), qb ? qb.interview : 0) + "건"; break;
      case "hater": now = "수락 후 악플러 응대 " + postCount(business, qid, haterDoneCount(business), qb ? qb.hater : 0) + "건"; break;
      case "stat": now = "수락 후 배분 " + postCount(business, qid, allocatedStatCount(business), qb ? qb.stat : 0) + "포인트"; break;
      case "taxPaid": now = "수락 후 세금 정산 " + postCount(business, qid, taxPaidCount(business), qb ? qb.tax : 0) + "건"; break;
      case "booking": now = bookingDone(business) ? "가수 초청 완료" : "행사 섭외 전"; break;
      case "draw": {
        var ctTarget = cond.target || "manager";
        var ctBucket = qb && qb.draws && typeof qb.draws === "object" ? qb.draws : null;
        var ctBefore = ctBucket ? (ctTarget === "any" ? (Number(ctBucket.manager) || 0) + (Number(ctBucket.staff) || 0) : Number(ctBucket[ctTarget]) || 0) : 0;
        now = "수락 후 " + drawLabel(cond.target) + " " + postCount(business, qid, drawCountOf(business, ctTarget), ctBefore) + "회";
        break;
      }
      case "chapterDraw": now = "수락 후 " + drawLabel(cond.target) + " " + questChapterDrawCountOf(business, quest && quest.id, cond.target) + "회"; break;
      case "buy": now = "수락 후 시장 구매 " + postCount(business, qid, marketBuysOf(business), qb ? qb.marketBuys : 0) + "회"; break;
      /* 2026-12-26 — 재료 퀘스트(보유 기준): 품목별 보유 수 / 필요 수 */
      case "haveItems": {
        var ctItems = Array.isArray(cond.items) ? cond.items : [];
        var ctPantry = business && business.pantry && typeof business.pantry === "object" ? business.pantry : {};
        now = ctItems.map(function (it) {
          var need = Math.max(1, Math.floor(Number(it && it.n) || 1));
          var have = Math.max(0, Math.floor(Number(ctPantry[it && it.key]) || 0));
          return ingredientNameOf(it && it.key) + " " + Math.min(have, need) + "/" + need;
        }).join(" · ");
        break;
      }
      case "scout": now = "수락 후 스카우트 " + postCount(business, qid, scoutedOf(business), qb ? qb.scout : 0) + "명"; break;
      case "board": now = boardCondOk(business) ? "이사회 개최 가능"
        : (!sceneSeen(business, NEVER) ? "이사회 장면 보기 전"
          : "지분 " + boardGate(business).now.toFixed(1) + "% / " + BOARD_STAKE + "%"); break;
      case "finale": now = "앞선 항목 " + finalePriorCount(business) + "/" + (chapterOf(NEVER).quests.length - 1); break;
      /* 2026-12-20 — 영업 중인 모든 층에 점장 배치(s8-5) */
      case "assignedAll": {
        var openFloors = openFloorList(business);
        var managed = openFloors.filter(function (f) { return f && f.manager; }).length;
        now = openFloors.length ? "점장 배치 " + managed + "/" + openFloors.length + "층" : "영업 중인 층 없음";
        break;
      }
      /* 2026-12-20 (#50188) — 비서 배치 */
      case "secretary": {
        var secNow = business && business.secretary;
        var secName = secNow ? (typeof secNow === "string" ? secNow : String(secNow.name || "")) : "";
        now = secName ? "비서 " + secName + " 배치 완료" : "아직 비서 없음";
        break;
      }
      /* 2026-12-21 (story-1221c) — 1장 노식→서하 흐름 */
      case "post": {
        var placedNow = postAssigned(business, cond.name, cond.role);
        var postLabel = cond.role === "manager" ? "점장" : "알바";
        now = placedNow ? cond.name + " " + postLabel + " 배치 완료" : cond.name + " " + postLabel + " 미배치";
        break;
      }
      case "seohaDraw": now = seohaDrawn(business) ? "서하 뽑기 완료" : "일잘하는 직원 뽑기 너무 어려워"; break;
      /* 2026-12-21 — 2장 7단계 새 흐름 */
      case "vice": {
        var viceNow = viceManagerName(business);
        now = viceNow ? "부점장 " + viceNow + " 임명 완료" : "부점장 미임명";
        break;
      }
      case "managerCoin": now = managerCoinUsed(business) ? "점장 뽑기 코인 사용 완료" : "점장 뽑기 코인 사용 전"; break;
      case "beat": now = beatSeen(business, cond.key) ? (cond.doneText || "확인 완료") : (cond.label || "장면 보기"); break;
      case "gardenCrew": {
        var gcNow = gardenCrewProgress(business, cond);
        now = "작물 " + gcNow.grown + "/" + gcNow.needGrow + "곳 · 임대 " + gcNow.rent + "/" + gcNow.needRent
          + "곳 · 텃밭 점장 " + Math.min(gcNow.managers, gcNow.needManagers) + "/" + gcNow.needManagers
          + " · 직원 " + Math.min(gcNow.staff, gcNow.needStaff) + "/" + gcNow.needStaff;
        break;
      }
      case "floor2Crew": {
        var f2Now = floor2CrewState(business, cond);
        now = f2Now.open
          ? "2층 점장 " + (f2Now.jojo ? f2Now.want + " ✓" : (f2Now.manager || "미배치"))
            + " · 2층 직원 " + Math.min(f2Now.staff, f2Now.needStaff) + "/" + f2Now.needStaff + "명"
          : "2층 미개업";
        break;
      }
      /* 2026-12-22 — 3장 새 흐름 */
      /* 2026-12-26 — 장면을 잠시 내린 장(2장 장각 '첫 개업' scenePaused)은 보여 줄 장면이 없으니 '장면' 대신 '시작'으로 적는다. */
      case "chapterSeen": {
        var csPaused = Boolean(chapterOf(cond.n || 1) && chapterOf(cond.n || 1).scenePaused);
        now = sceneSeen(business, cond.n || 1)
          ? (cond.n || 1) + (csPaused ? "장 시작 확인 완료" : "장 장면 확인 완료")
          : (cond.n || 1) + (csPaused ? "장 시작하기" : "장 스토리 장면 보기");
        break;
      }
      case "modelName": {
        var modelNow = cond.name || "광고 모델";
        now = modelNamed(business, cond.name || "") ? modelNow + " 계약 완료" : modelNow + " 미계약";
        break;
      }
      case "chapterEvent": now = "수락 후 " + chapterEventCondText(cond) + " " + Math.min(chapterEventProgressOf(business, cond, qid), cond.n || 1) + "/" + (cond.n || 1) + "회"; break;
      case "viceFloor": {
        var fvName = floorViceName(business, cond.floor);
        now = fvName ? (cond.floor || 1) + "층 부점장 " + fvName + " 배치 완료" : (cond.floor || 1) + "층 부점장 미배치";
        break;
      }
      case "floorStaff": now = (cond.floor || 1) + "층 직원 " + Math.min(floorStaffCount(business, cond.floor), cond.n || 1) + "/" + (cond.n || 1) + "명"; break;
      /* 2026-12-26 — 5장 '반갑지 않은 손님' */
      case "banish": {
        var bnNames = Array.isArray(cond.who) && cond.who.length ? cond.who : [];
        var bnGone = banishedMap(business);
        if (!bnNames.length) { now = bnGone[cond.id] === true ? "퇴치 완료" : "아직 남아 있음"; break; }
        now = bnNames.map(function (name) {
          return name + (bnGone[cond.id + ":" + name] === true ? " 퇴치 ✓" : " 아직 있음");
        }).join(" · ");
        break;
      }
      case "namhwaHwang": now = condOkOne(cond, business, qid) ? "황보숭 찾기 완료" : "남화그룹에서 황보숭 찾기"; break;
      case "namhwaLobby": now = ch6Record(business).lobbySeen === true ? "남화 본사 1층 로비 방문 완료" : "남화 본사 1층 로비로 찾아가기"; break;
      case "expansion": {
        var exNow = expansionState(business, false);
        now = exNow.full ? "최고 " + exNow.cap + "층 달성" : "지금 " + exNow.now + "층 · 목표 " + exNow.target + "층";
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

  /* 챕터 클리어 보상 — 1~12장 각 장 완료 시 점장 뽑기권 1장(총 12장). 2026-12-20 최종 확정. */
  function grantChapterClearReward(business, n, rewardItems) {
    var story = storyOf(business);
    var ch = chapterOf(n);
    if (!story || !ch || !ch.clearReward || !ch.clearReward.coin) return "";
    var rewardKey = String(n);
    /* 이미 한 번 지급한 장은 다시 주지 않는다 — chapterPaid(영구) 또는 chapterRewards 가 true 면 중복 지급 0.
       (테스트 이동으로 뒤로 갔다가 다시 완료해도 뽑기권이 두 번 나오지 않는다.) */
    if (story.chapterPaid[rewardKey] === true || story.chapterRewards[rewardKey] === true) {
      story.chapterPaid[rewardKey] = true;
      story.chapterRewards[rewardKey] = true;
      return "";
    }
    story.chapterRewards[rewardKey] = true;
    story.chapterPaid[rewardKey] = true;
    var coin = ch.clearReward.coin;
    var key = coin.kind === "manager" ? "manager" : "staff";
    business.drawCoins = business.drawCoins || {};
    business.drawCoins[key] = Math.max(0, Math.floor(Number(business.drawCoins[key]) || 0)) + (coin.n || 1);
    if (rewardItems) rewardItems.push(rewardTicketItem(key, coin.n || 1, ch.n + "장 완료 보상"));
    return ch.n + "장 완료 · " + (key === "manager" ? "점장" : "직원") + " 뽑기권 " + (coin.n || 1) + "장";
  }

  function rewardText(quest) {
    var parts = [];
    if (quest.cash) parts.push("현금 " + won(quest.cash));
    if (quest.coin) parts.push((quest.coin.kind === "manager" ? "점장" : "직원") + " 뽑기권 " + quest.coin.n + "장");
    /* 2026-12-20 — M50 합류 보상은 기획안 문구 순서대로 앞에 둔다(남화노선 합류 · 회장(6등급) · 경험치 1500). */
    if (quest.join) parts.push(quest.join + " 합류" + (quest.join === "남화노선" ? " · 회장(6등급)" : ""));
    /* 2026-12-21 — 조조 합류 보상 문구(s2-4) — 기존 7장 s7-1 은 문구를 붙이지 않는다(중복 합류 가드). */
    if (quest.helperLabel) parts.push(quest.helperLabel);
    /* 합류 보상 문구는 "경험치 1500"이 줄바꿈으로 갈라지지 않게 줄임표 아닌 공백(\u00A0)으로 묶는다. */
    if (quest.exp) parts.push((quest.join ? "경험치\u00A0" : "경험치 ") + quest.exp);
    if (quest.yupum) parts.push("유품 " + quest.yupum + " 발견");
    if (quest.unlock) parts.push(quest.unlock + " 합류 해금");
    if (quest.dark) parts.push("남화노선 흑화");
    if (quest.say === "reversal") parts.push("반전 연출");
    if (quest.say === "returnMoney") parts.push(won(quest.pay || SUPPORT) + " 반환 장면");
    if (quest.say === "takeover") parts.push("이사회 · 회장 해임 장면");
    return parts.join(" · ");
  }

  /* ── 2026-12-22 (#54508 · #54496 현민 님) — 퀘스트 완료 팝업 중앙에 보여 줄 아이템·인물 카드 ──
     "퀘스트 완료하면서 아이템 나오는 경우엔 완료창 팝업 중앙에 보상으로 받는 아이템 보이게 해줘
      밑에는 완료후 받는 경험치 돈 이런거 보이게 해주고 그밑에 확인버튼 만들어주고"
     "조조 같은 경우엔 조조 카드가 보여지게"
     → applyReward 가 실제로 지급한 것만(이미 합류한 조조는 빼고) result.rewardItems 배열에 담는다.
       · 뽑기권: { type:"ticket", icon:"ticket-manager|ticket-staff", name, count, note }
       · 유품:   { type:"item", img:"assets/items/yupum/yupum-N.svg", name, count, note }
       · 인물:   { type:"character", img, name, badge, note } (조조 합류·남화노선 합류·해금 인물) */
  function rewardTicketItem(kind, count, note) {
    var manager = kind === "manager";
    return {
      type: "ticket", icon: manager ? "ticket-manager" : "ticket-staff",
      name: manager ? "점장 뽑기권" : "직원 뽑기권",
      count: Math.max(1, Math.floor(Number(count) || 1)),
      note: note || (manager ? "점장 뽑기 1회" : "직원 뽑기 1회")
    };
  }
  function rewardCharacterImg(name) {
    if (name === "남화노선") return "assets/guide/남화노선_얼굴.webp";
    return "assets/" + encodeURIComponent(name) + ".webp";
  }
  function rewardCharacterRarity(name) {
    var list = (typeof CHARACTERS !== "undefined" && Array.isArray(CHARACTERS)) ? CHARACTERS : [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].name === name) return list[i].rarity || "";
    }
    return "";
  }
  function rewardCharacterItem(name, badge, note) {
    if (!name) return null;
    return { type: "character", img: rewardCharacterImg(name), name: name, badge: badge || "합류", note: note || "",
      rarity: rewardCharacterRarity(name) };
  }
  function rewardYupumItem(id) {
    var num = Math.floor(Number(id) || 0);
    if (!num) return null;
    var item = (typeof yupumItemOf === "function") ? yupumItemOf(num) : null;
    return {
      type: "item", img: "assets/items/yupum/yupum-" + num + ".svg",
      name: item && item.name ? item.name : "아버지의 유품 " + num, count: 1,
      note: (item && item.desc) || "유품 보관함에 지급"
    };
  }

  function applyReward(quest, business, rewardItems) {
    var told = [];
    if (quest.cash) {
      business.cash = (Number(business.cash) || 0) + quest.cash;
      told.push("현금 " + won(quest.cash));
    }
    if (quest.coin) {
      business.drawCoins = business.drawCoins || {};
      var key = quest.coin.kind === "manager" ? "manager" : "staff";
      business.drawCoins[key] = Math.max(0, Math.floor(Number(business.drawCoins[key]) || 0)) + quest.coin.n;
      told.push((key === "manager" ? "점장" : "직원") + " 뽑기권 " + quest.coin.n + "장");
      if (rewardItems) rewardItems.push(rewardTicketItem(key, quest.coin.n));
    }
    if (quest.yupum && window.SGBYupum && typeof window.SGBYupum.unlock === "function") {
      window.SGBYupum.unlock(quest.yupum);
    }
    if (quest.yupum && rewardItems) {
      var yupumReward = rewardYupumItem(quest.yupum);
      if (yupumReward) rewardItems.push(yupumReward);
    }
    if (quest.unlock && window.SGBStory && typeof window.SGBStory.unlock === "function") {
      if (window.SGBStory.unlock(quest.unlock)) {
        told.push(quest.unlock + " 해금");
        var unlockedCard = rewardCharacterItem(quest.unlock, "합류 해금", "동료로 합류합니다");
        if (unlockedCard && rewardItems) rewardItems.push(unlockedCard);
      }
    }
    /* 2026-12-20 — M50(s12-5) 남화노선 합류. SGBStory.unlock 은 쓰지 않는다(가이드 전용 인물이라 false).
       이미 있으면 중복으로 넣지 않는다. */
    if (quest.join) {
      var joinList = Array.isArray(business.employees) ? business.employees : (business.employees = []);
      if (joinList.indexOf(quest.join) < 0) {
        joinList.push(quest.join);
        told.push(quest.join + " 합류" + (quest.join === "남화노선" ? " · 회장(6등급)" : ""));
        var joinCard = rewardCharacterItem(quest.join,
          quest.join === "남화노선" ? "회장(6등급) 합류" : "합류",
          quest.join === "남화노선" ? "남화 막걸리 회장" : "");
        if (joinCard && rewardItems) rewardItems.push(joinCard);
      }
    }
    /* 조조 합류 보상 — 2장 4번(s2-4 '조조의 합류', helper: "jojo") 한 곳에서만 한다.
       2026-12-24 — 옛 7장 s7-1 의 helper: "jojo" 는 뺐다(같은 합류를 두 번 보여 주던 중복).
       이미 조조를 보유한 저장본에서는 중복으로 합류시키지 않고 '조조 점장 합류' 문구도 다시 붙이지 않는다. */
    if (quest.helper === "jojo") {
      var storyForHelper = storyOf(business);
      var jojoBefore = Boolean(storyForHelper && storyForHelper.helpers && storyForHelper.helpers.jojo
        && storyForHelper.helpers.jojo.joined);
      if (storyForHelper) {
        storyForHelper.helpers.jojo = {joined: true, at: (jojoBefore && storyForHelper.helpers.jojo.at) || Date.now()};
      }
      if (!helperHired(business, "조조")) {
        var jojoJoined = false;
        if (window.SGBHire && typeof window.SGBHire.joinStoryStaff === "function") {
          try {
            var jojoRes = window.SGBHire.joinStoryStaff("조조", "manager");
            jojoJoined = Boolean(jojoRes && jojoRes.ok);
          } catch (error) { jojoJoined = false; }
        }
        if (!jojoJoined) {
          var jojoList = Array.isArray(business.employees) ? business.employees : (business.employees = []);
          if (jojoList.indexOf("조조") < 0) jojoList.push("조조");
        }
      }
      if (!jojoBefore) {
        told.push("조조 점장 합류");
        var jojoCard = rewardCharacterItem("조조", "점장 합류", "재무·투자 조력자 · 고등학교 동창");
        if (jojoCard && rewardItems) rewardItems.push(jojoCard);
      }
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
    var subsubsAll = allSubsubs();
    var subsubsRead = subsubsAll.filter(function (row) { return story.subsubsRead.indexOf(row.subsub.id) >= 0; }).length;
    var chapterSubsubIds = [];
    for (var cs = 0; cs < chapter.subs.length; cs += 1) {
      var csSub = chapter.subs[cs];
      for (var css = 0; css < (csSub.subsubs || []).length; css += 1) chapterSubsubIds.push(csSub.subsubs[css].id);
    }
    var inChapterSubsubs = chapterSubsubIds.filter(function (id) { return story.subsubsRead.indexOf(id) >= 0; }).length;
    var gate = boardGate(business);
    return {
      chapter: story.chapter, chapters: CHAPTERS.length,
      title: chapter.title, from: chapter.from, line: chapter.line,
      cleared: cleared, total: total.length,
      inChapter: inChapter, inChapterTotal: chapter.quests.length,
      subsCleared: subsCleared, subsTotal: subs.length,
      inChapterSubs: inChapterSubs, inChapterSubsTotal: chapter.subs.length,
      subsubsRead: subsubsRead, subsubsTotal: subsubsAll.length,
      inChapterSubsubs: inChapterSubsubs, inChapterSubsubsTotal: chapterSubsubIds.length,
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
    /* 2026-12-20 — 남화노선은 1장(초반 인사·자금 지원)만. 장 guide 가 비었을 때의 기본 안내자도 노식. */
    var guideName = ch.guide || "노식";
    /* 2026-12-25 현민 님 — 2장은 '조조의 합류'(s2-4) 보상을 받은 뒤부터 노식 대신 조조가 말을 건다.
       합류 전(s2-1~s2-4)과 다른 장의 guide 는 그대로 둔다. */
    if (ch.n === 2 && story) {
      var chapterCleared = Array.isArray(story.cleared) ? story.cleared : [];
      if (chapterCleared.indexOf("s2-4") >= 0) guideName = "조조";
    }
    /* 2026-12-19 — 장면 그림(16:9 webp) — 있으면 장면 창이 제목 위에 보여 준다. 없는 장은 빈 문자열. */
    /* 2026-12-25 현민 님 — ch.scene.pages 가 있으면 한 장면을 창(페이지) 여러 개로 나눠 보여 준다.
       페이지마다 art(그림)·button(버튼 글씨)·lines(대사)를 따로 쓸 수 있고, scene 은 첫 페이지를 가리킨다. */
    var scenePages = Array.isArray(ch.scene && ch.scene.pages) && ch.scene.pages.length
      ? ch.scene.pages.map(function (page) {
          if (!page || !Array.isArray(page.lines) || !page.lines.length) return null;
          return { title: page.title || ch.scene.title || ch.title, kicker: page.kicker || "",
            button: page.button || "계속", art: page.art || ch.scene.art || "",
            film: page.film || "", filmTitle: page.filmTitle || "", filmDuration: page.filmDuration || "",
            lines: page.lines.slice(), playRecorder: false };
        }).filter(Boolean)
      : null;
    /* 2026-12-25 현민 님 — "이장면도 빼줘 다음에 넣을거라": scenePaused 인 장(2장 장각 '첫 개업')은
       장면을 내리지 않는다(presentation().scene = null). 그림·대사·영상 파일은 그대로 두고,
       guide.js 의 pendingScenes 대기열도 pres.scene 이 없으면 그 장면을 걷어 낸다. */
    var scenePaused = ch.scenePaused === true;
    /* 2026-12-26 — 5장 시작 장면은 2장에서 보류해 둔 장각 실사 영상(janggak-1222)을 재사용한다.
       scene.film = 장면 카드의 [영상 보기] 버튼이 직접 재생할 mp4 주소(자동 재생은 하지 않는다). */
    var sceneFilm = { film: ch.scene && ch.scene.film ? ch.scene.film : "",
      filmTitle: (ch.scene && ch.scene.filmTitle) || "", filmDuration: (ch.scene && ch.scene.filmDuration) || "" };
    var scene = scenePaused ? null : (scenePages && scenePages.length
      ? scenePages[0]
      : (ch.scene && Array.isArray(ch.scene.lines) && ch.scene.lines.length
        ? { title: ch.scene.title || ch.title, lines: ch.scene.lines.slice(),
            playRecorder: ch.scene.playRecorder === true, art: ch.scene.art || "",
            film: sceneFilm.film, filmTitle: sceneFilm.filmTitle, filmDuration: sceneFilm.filmDuration }
        : { title: ch.title, lines: [ch.line], playRecorder: false, art: "", film: "", filmTitle: "", filmDuration: "" }));
    var copyScene = function (raw, fallbackTitle) {
      if (!raw || !Array.isArray(raw.lines) || !raw.lines.length) return null;
      return { title: raw.title || fallbackTitle || ch.title, lines: raw.lines.slice(),
        playRecorder: raw.playRecorder === true, art: raw.art || "" };
    };
    /* 2026-12-20 — 새 장면 그림 매핑(2단계 UI 가 읽을 수 있게 함께 넘긴다).
       · ch.openingScene(선택적 장 시작 장면) · ch.outroScene(11장 끝 서하 고백·이별)
       · ch.ending(12장 M50 뒤 시즌 2 예고 — 초선·동탁·여포 3장면 + 배지) */
    var openingScene = copyScene(ch.openingScene, ch.title);
    var outroScene = copyScene(ch.outroScene, ch.title);
    var ending = null;
    if (ch.ending && Array.isArray(ch.ending.scenes)) {
      ending = { badge: ch.ending.badge || "",
        scenes: ch.ending.scenes.map(function (sc) { return copyScene(sc, ch.title); }).filter(Boolean) };
    }
    var gate = ch.n === 13 ? boardGate(business) : null;
    var openingSeen = Boolean(story && story.openingSeen && story.openingSeen[String(ch.n)] === true);
    var outroSeen = Boolean(story && story.outroSeen && story.outroSeen[String(ch.n)] === true);
    return {
      n: ch.n, title: ch.title, from: ch.from, line: ch.line,
      offer: ch.offer || "",
      /* 2026-12-21 — titleCard: 완료 영상 뒤 전환 타이틀 카드로 시작하는 장(2장).
         2026-12-26 — 2장도 다른 장과 같은 챕터 타이틀 카드(sgb-chapter-intro)를 쓰게 돼서 지금 titleCard 인 장은 없다
         (필드는 호환을 위해 그대로 둔다 — 빈값 false). */
      titleCard: ch.titleCard === true, sceneAt: ch.sceneAt || "", scenePaused: ch.scenePaused === true,
      guide: guideName, scene: scene, scenePages: scenePages && scenePages.length ? scenePages : null,
      playRecorder: ch.scene && ch.scene.playRecorder === true,
      openingScene: openingScene, openingSeen: openingSeen, outroScene: outroScene, outroSeen: outroSeen,
      ending: ending, endingSeen: Boolean(story && story.endingSeen),
      clearReward: ch.clearReward || null,
      gate: gate,
      quests: ch.quests.map(function (q, index) {
        var qCleared = story ? story.cleared.indexOf(q.id) >= 0 : false;
        /* 2026-12-21 (#51369) — 앞선 항목을 아직 깨지 않았으면 잠김(locked): 제목·설명은 보이고
           [이동]·[보상 받기] 는 비활성. */
        var qLocked = !qCleared && !questUnlocked(q, business);
        /* 2026-12-21 (#51477) — HUD(hudSummary)·스토리 창 남은 항목·가이드 퀘스트 카드가 같은
           판정(ready = 차례가 왔고 조건도 참)을 쓰도록 함께 넘긴다. */
        var qReady = !qCleared && !qLocked && ready(q, business);
        return {
          id: q.id, title: q.title, episodeTitle: (index + 1) + "화 · " + q.title, desc: questDescription(q, business, qCleared || qReady),
          /* 2026-12-25 현민 님 — 퀘스트마다 따로 적은 안내자 대사(없으면 빈 문자열) */
          line: q.line || "",
          special: q.special === true,
          /* 2026-12-26 — [수락]으로 퀘스트를 시작할 때 한 번 보여 줄 시작 장면(5장) 과 이미 본 기록 */
          startScene: q.startScene && Array.isArray(q.startScene.lines) && q.startScene.lines.length
            ? { title: q.startScene.title || q.title, badge: q.startScene.badge || "", lines: q.startScene.lines.slice(),
                bust: Array.isArray(q.startScene.bust) ? q.startScene.bust.slice() : [] }
            : null,
          startSceneSeen: Boolean(story && story.startScenes && story.startScenes[q.id] === true),
          /* 2026-12-20 — 이미 완료한 항목은 현재 보유량(예: 지분 0%)과 무관하게 '달성 완료'로 보여 준다. */
          cond: qLocked ? "잠김 · 이전 퀘스트 완료 후 진행"
            : "조건 · " + (qCleared ? "달성 완료" : conditionText(q, business)),
          reward: rewardText(q),
          go: questGo(q, business),
          pay: q.pay || 0,
          kind: (q.cond && q.cond.kind) || "",
          cleared: qCleared,
          locked: qLocked,
          started: qCleared || questStarted(q.id,business),
          ready: qReady,
          /* 2026-12-22 (#54480) — 다중 조건이면 조건별 체크리스트(완료 줄은 UI 가 취소선). 단일 조건은 null. */
          condItems: condItemsFor(q, business),
        };
      }),
      subs: (ch.subs || []).map(function (sb) {
        var subCleared = story ? story.subs.indexOf(sb.id) >= 0 : false;
        return {
          id: sb.id, lane: sb.lane || "", title: sb.title, desc: sb.desc,
          cond: "조건 · " + (subCleared ? "달성 완료" : conditionText(sb, business)),
          reward: rewardText(sb),
          go: sb.go || "",
          cleared: subCleared,
          ready: !subCleared && subReady(sb, business),
          condItems: condItemsFor(sb, business),
          subsubs: (sb.subsubs || []).map(function (ss) {
            var read = story ? story.subsubsRead.indexOf(ss.id) >= 0 : false;
            var opened = ss.kind === "intro" ? (story ? story.chapter >= sb.chapter : true) : subCleared;
            return { id: ss.id, kind: ss.kind, title: ss.title, who: ss.who,
              read: read, locked: !opened, cash: ss.cash || 0, exp: ss.exp || 0 };
          }),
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

  /* 2026-12-24 현민 님 — 스토리 퀘스트 창 자동 열림(guide.js)이 읽는 가벼운 판정.
     지금 장의 첫 미완료 메인 항목 하나와 그것이 '완료 가능(ready)'인지, 그리고 그 장의 장면을
     이미 보았는지(chapterSeen)를 돌려준다. 메인이 모두 끝났으면 id 가 빈 문자열이다. */
  function autoTarget(business) {
    var story = storyOf(business);
    if (!story) return null;
    var ch = chapterOf(story.chapter);
    if (!ch) return null;
    var seen = sceneSeen(business, ch.n);
    for (var i = 0; i < ch.quests.length; i += 1) {
      var q = ch.quests[i];
      if (story.cleared.indexOf(q.id) >= 0) continue;
      var unlocked = questUnlocked(q, business);
      return { chapter: ch.n, id: q.id, title: q.title, unlocked: unlocked,
        ready: unlocked && ready(q, business), chapterSeen: seen, clearedCount: story.cleared.length };
    }
    return { chapter: ch.n, id: "", title: "", unlocked: false, ready: false, chapterSeen: seen, clearedCount: story.cleared.length };
  }

  function claim(quest, business) {
    var story = storyOf(business);
    if (!story) return {ok: false, reason: "none"};
    if (story.cleared.indexOf(quest.id) >= 0) return {ok: false, reason: "done"};
    if (quest.chapter !== story.chapter) return {ok: false, reason: "chapter"};
    /* 2026-12-21 (#51369) — 메인 quests[] 는 배열 순서대로: 앞선 항목을 모두 깬 뒤에만 보상을 받는다. */
    if (!questUnlocked(quest, business)) return {ok: false, reason: "locked"};
    if (!questStarted(quest.id,business)) return {ok:false,reason:"notStarted"};
    /* 2026-12-26 — 재료 퀘스트는 [완료] 누르는 순간 실제 재고가 모자라면(중간에 써 버린 경우) 완료되지 않고 부족 안내를 돌려준다. */
    var earlyMaterial = questMaterialCheck(quest, business);
    if (!earlyMaterial.ok) {
      return {ok: false, reason: "material", short: earlyMaterial.short, message: materialShortMessage(earlyMaterial.short)};
    }
    /* 상환·반환 — 7장 debt는 은행 대출 잔액과 연동한다(이미 갚았으면 무료 완료, 아니면 은행 대출 상환).
       2026-12-20 — pay 항목도 more 조건(추가 축)을 먼저 모두 검사한 뒤에만 돈을 받는다(s6-1·s10-1). */
    if (quest.pay > 0) {
      var payExtras = condList(quest);
      for (var pe = 1; pe < payExtras.length; pe += 1) {
        if (!condOkOne(payExtras[pe], business, quest.id)) return {ok: false, reason: "cond"};
      }
      if (quest.cond.kind === "debt") {
        if (!condOkOne(quest.cond, business, quest.id)) {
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
    /* 2026-12-26 현민 님 — 재료 모으는 퀘스트(재료/보유 예외)는 [완료]할 때 그 재료를 실제로 소진한다.
       중간에 써 버려 모자라면 완료되지 않고 부족 안내를 돌려준다(음수 재고 0). */
    var materialConsume = consumeQuestMaterials(quest, business);
    if (!materialConsume.ok) {
      return {ok: false, reason: "material", short: materialConsume.short, message: materialShortMessage(materialConsume.short)};
    }
    var beforeChapter = story.chapter;
    story.cleared.push(quest.id);
    if (quest.id === "s1-1") story.nosikIntroCoinGranted = true;
    markAchieved(story, quest.id);
    var rewardItems = [];
    var told = applyReward(quest, business, rewardItems);
    /* 2026-12-24 현민 님 — s1-9는 팝업 닫힘 뒤 showQuestFilm 이 서하 첫 인사(LINES.seohaGreet)를
       바로 띄운다.
       2026-12-25 현민 님 "그냥 빼줘" — s1-10 '서하를 알바 자리에 앉히기' 보상 뒤에 이어지던 서하
       '스토리 대사'(seohaPlaced: "열심히 하겠습니다! 잘 부탁드려요, 사장님!")는 대기열에 넣지 않고
       지웠다. 다른 곳으로 옮기지도 않는다. */
    /* 2026-12-21 — 2장 장각 '첫 개업' 장면은 2장 중반(s2-6 보상 수령 직후)으로 미뤘다.
       다른 창·팝업이 닫힌 뒤 guide.js 가 story.pendingScenes 맨 앞을 꺼내 그 장의 scene 을 1회 보여 준다. */
    var chapterDef = chapterOf(quest.chapter);
    var deferredSceneKey = chapterDef && chapterDef.sceneAt === quest.id ? String(chapterDef.n) : "";
    if (deferredSceneKey && !chapterDef.scenePaused && story.sceneShown[deferredSceneKey] !== true
      && chapterDef.scene && Array.isArray(chapterDef.scene.lines) && chapterDef.scene.lines.length) {
      if (!Array.isArray(story.pendingScenes)) story.pendingScenes = [];
      if (story.pendingScenes.indexOf(deferredSceneKey) < 0) story.pendingScenes.push(deferredSceneKey);
      if (window.SGBGuide && window.SGBGuide.active && typeof window.SGBGuide.active.showPendingScene === "function") {
        try { window.SGBGuide.active.showPendingScene(550); } catch (error) { /* 다음 접속 때 다시 */ }
      }
    }
    /* 2026-12-19 — 장 완료 화면: 그 장의 메인이 모두 끝났으면 완료할 장 번호를 잡아 둔다(12장 포함). */
    var completedChapter = chapterAllCleared(business, beforeChapter) ? beforeChapter : 0;
    /* 2026-12-20 — 그 장을 다 마치면 점장 뽑기권 1장(챕터 클리어 보상). */
    if (completedChapter) {
      var clearRewardTold = grantChapterClearReward(business, completedChapter, rewardItems);
      if (clearRewardTold) told = told ? told + " · " + clearRewardTold : clearRewardTold;
    }
    var clearNotice = completedChapter ? chapterClearNotice(business, completedChapter) : null;
    var moved = advance(business);
    /* 2026-12-19 → 2026-12-22 — 예전에는 2장 완료 → 3장 진입 때 서하·노식을 비용 0으로 자동
       합류시켰다. 이제 자동 합류는 없고(현민 님 "받기 버튼 누르기 전까지는 보상이 안 들어오게"),
       ensureStoryJoin 은 이미 명단에 있는 사람의 earlyJoin 표시만 맞춘다(호출 호환 유지). */
    if (window.SGBHire && typeof window.SGBHire.ensureStoryJoin === "function") {
      try { window.SGBHire.ensureStoryJoin(business); } catch (error) { /* 합류는 다음 확인에서 다시 */ }
    }
    /* 완료 화면을 띄우는 경우에는 다음 장 제안을 그 화면이 닫힌 뒤로 미룬다. */
    if (!(clearNotice && clearNotice.show)) offerAfterClaim(business, moved);
    /* 2026-12-19 — 장이 넘어갈 때 아직 못 받은 그 장의 서브가 있으면 몇 개인지 돌려준다(경고 문구). */
    var leftSubs = moved > 0 ? chapterSubsLeft(business, beforeChapter) : 0;
    return {ok: true, told: told, moved: moved, state: stateOf(business),
      rewardItems: rewardItems, unclaimedChapter: beforeChapter, unclaimedSubs: leftSubs, clearNotice: clearNotice};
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
    markAchieved(story, sub.id);
    var rewardItems = [];
    var told = applyReward(sub, business, rewardItems);
    /* 18.5%에 닿아 이사회 조건이 열리면 12장 이사회 장면을 바로 제안한다. */
    if (story.chapter === NEVER) offerAfterClaim(business, 0);
    return {ok: true, told: told, state: stateOf(business), rewardItems: rewardItems};
  }

  /* 장이 넘어갔거나 12장 이사회 조건이 열렸을 때 그 장의 인물을 부른다.
     12장은 지분 18.5% 이상일 때만 이사회(장면)가 열린다.
     2026-12-20 — 12장 진입 직후에는 이사회 게이트(지분 18.5%)보다 먼저 등록된 오프닝을 1회 띄운다. */
  function offerAfterClaim(business, moved) {
    var story = storyOf(business);
    if (!story) return;
    /* 2026-12-25 현민 님 — 미뤄 둔 장각 '첫 개업' 장면(pendingScenes)이 대기 중이면 그 장면을 먼저
       보여 주고, 그 장면이 닫힌 뒤 guide.js 가 다음 장 제안을 이어서 연다(3장 장면이 먼저 뜨지 않게). */
    if (Array.isArray(story.pendingScenes) && story.pendingScenes.length
      && window.SGBGuide && window.SGBGuide.active
      && typeof window.SGBGuide.active.showPendingScene === "function") {
      try { window.SGBGuide.active.showPendingScene(0); } catch (error) { /* 아래 기존 흐름 */ }
      return;
    }
    if (story.chapter === NEVER && !story.openingSeen[String(NEVER)]
      && playOpeningScene(business, NEVER, function () { offerAfterClaim(business, 0); })) return;
    if (!window.SGBGuide || typeof window.SGBGuide.offerChapter !== "function") return;
    if (story.chapter === NEVER) {
      if (!sceneSeen(business, NEVER) && boardGate(business).ok) {
        window.SGBGuide.offerChapter(NEVER);
      }
      return;
    }
    if (moved > 0) window.SGBGuide.offerChapter(story.chapter);
  }

  /* 서브서브(미니 스토리) 처음 읽음 기록 — 2026-12-20 저장 스키마만 1단계에서 마련.
     · story.subsubsRead 에 id 를 넣고, 처음 한 번만 소액 현금 + 경험치를 준다(다시 보기는 무보상).
     · [안내] 는 그 장에 이르면 열리고, [후일담] 은 그 서브를 받은(story.subs) 뒤에 열린다.
     · 화면(대화창)은 2단계 UI 가 그리고, 닫을 때 이 함수를 부르면 된다. */
  function readSubsub(id, business) {
    var story = storyOf(business);
    if (!story) return {ok: false, reason: "none"};
    var rows = allSubsubs();
    var row = null;
    for (var i = 0; i < rows.length; i += 1) if (rows[i].subsub.id === id) { row = rows[i]; break; }
    if (!row) return {ok: false, reason: "unknown"};
    if (story.subsubsRead.indexOf(id) >= 0) return {ok: true, already: true, told: "", state: stateOf(business)};
    var ss = row.subsub;
    var subCleared = story.subs.indexOf(row.sub.id) >= 0;
    var open = ss.kind === "intro" ? story.chapter >= row.sub.chapter : (subCleared && story.chapter >= row.sub.chapter);
    if (!open) return {ok: false, reason: "locked"};
    story.subsubsRead.push(id);
    var told = [];
    if (ss.cash) { business.cash = (Number(business.cash) || 0) + ss.cash; told.push("현금 " + won(ss.cash)); }
    if (ss.exp && window.SGBPlayer && typeof window.SGBPlayer.addExp === "function") {
      window.SGBPlayer.addExp(ss.exp, "quest");
      told.push("경험치 " + ss.exp);
    }
    return {ok: true, already: false, told: told.join(" · "), subsub: ss, state: stateOf(business)};
  }

  /* ── 조력자 3인 ─────────────────────────────────────────────────────────── */
  function helperList(business) {
    var story = storyOf(business);
    var chapter = story ? story.chapter : 1;
    return HELPERS.map(function (helper) {
      var joined = Boolean(story && story.helpers[helper.id] && story.helpers[helper.id].joined);
      var hired = helperHired(business, helper.name);
      var isJojo = helper.id === "jojo";
      var absorbed = Boolean(helper.absorbedBy && story && story.cleared.indexOf(helper.absorbedBy) >= 0);
      if (absorbed) joined = true;
      /* 조조는 2장 4번(s2-4 '조조의 합류')로 합류 — HELPERS 행은 상태 표시만 하고 따로 받지 않는다. */
      if (isJojo && helper.absorbedBy && !joined && helperHired(business, "조조")) joined = true;
      var satisfied = isJojo ? helperCondOk(helper, business) : hired;
      var state = joined ? "joined"
        : chapter < helper.chapter ? "locked"
        : helper.absorbedBy ? "pending"
        : (hired || satisfied) ? "ready" : "pending";
      var condText = isJojo && !joined && state !== "locked" ? conditionText({cond: helper.cond}, business) : "";
      /* 2026-12-22 (#54480) — 조조처럼 조건이 여러 축인 조력자는 조건별 체크리스트(밭 임대·작물·점장·직원). */
      var condItems = helper.cond ? condItemsFor({cond: helper.cond}, business, {forceDone: joined}) : null;
      return {
        id: helper.id, name: helper.name, role: helper.role, title: helper.title,
        desc: helper.desc, chapter: helper.chapter, exp: helper.exp,
        absorbedBy: helper.absorbedBy || "",
        hired: hired, joined: joined, state: state,
        cond: helper.cond || null,
        condText: condText,
        condItems: condItems,
        stateText: state === "joined" ? "합류 완료"
          : state === "locked" ? helper.chapter + "장에서 합류"
          : state === "ready" ? "합류 확인 · 보상 받기"
          : isJojo ? helper.chapter + "장 메인 · " + helper.title + " 보상으로 합류"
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
    /* 2026-12-20 — pay 항목의 more 조건(업종·뽑기·점장 등)이 모두 젖었는지도 함께 본다. */
    var payExtras = condList(quest);
    var extraOk = true;
    for (var pe = 1; pe < payExtras.length; pe += 1) {
      if (!condOkOne(payExtras[pe], business, quest.id)) { extraOk = false; break; }
    }
    /* 2026-12-21 (#51369) — 메인 quests[] 순차 진행: 차례가 되지 않은 항목은 반환·상환도 잠김. */
    var payLocked = !questUnlocked(quest, business);
    return {
      id: quest.id, title: quest.title, pay: quest.pay, kind: kind,
      cash: cash, canPay: cash >= quest.pay && extraOk && !payLocked, extraOk: extraOk, locked: payLocked,
      label: won(quest.pay) + " " + (isReturn ? "반환" : "상환"),
      line: isReturn
        ? "이 돈이 어떤 마음으로 주신 돈인지 이제 알겠습니다. 그대로 돌려드리겠습니다."
        : "제가 은행에서 대출받은 1억 원을 상환하겠습니다.",
      note: "보유 현금 " + won(cash) + " · 필요 " + won(quest.pay) + (extraOk ? "" : " · 다른 조건 미충족"),
      cleared: story.cleared.indexOf(quest.id) >= 0,
    };
  }

  function claimHelper(id, business) {
    var story = storyOf(business);
    if (!story) return {ok: false, reason: "none"};
    var helper = null;
    for (var i = 0; i < HELPERS.length; i += 1) if (HELPERS[i].id === id) helper = HELPERS[i];
    if (!helper) return {ok: false, reason: "unknown"};
    if (helper.absorbedBy) return {ok: false, reason: "absorbed"};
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
    var rewardItems = [];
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
      var helperCard = rewardCharacterItem(helper.name, "점장 합류", helper.role || "조력자");
      if (helperCard) rewardItems.push(helperCard);
    }
    if (helper.exp && window.SGBPlayer && typeof window.SGBPlayer.addExp === "function") {
      window.SGBPlayer.addExp(helper.exp, "quest");
      told = told ? told + " · 경험치 " + helper.exp : "경험치 " + helper.exp;
    }
    return {ok: true, told: told, helper: helper, already: alreadyHired, rewardItems: rewardItems};
  }

  /* ── 화면 — 스토리 창 안에 그린다(nq-* 클래스 재사용) ─────────────────── */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* ── 서브서브: 서브 아코디언 펼침 상태 + 미니 스토리 대화창 (2026-12-20 UI 2단계) ──
     · subsubOpen: 펼쳐 둔 서브 id — 다시 그려도(보상 받기·다른 행 클릭) 유지하고,
       스토리 창을 새로 열 때 management.js 가 resetSubOpen() 으로 접는다.
     · 미니 스토리는 기존 guide.js 대화창 모양으로 띄우고(window.SGBShowMiniStory → SGBGuide.showMiniStory),
       닫을 때 readSubsub 로 처음 1회만 소액 현금·경험치를 지급한다(다시 보기 0원).
       서브서브에는 빨간 점(미수령)을 달지 않는다(hasReady 는 메인·서브만 본다). */
  var subsubOpen = {};
  function resetSubOpen() { subsubOpen = {}; }
  function namhwaJoined(business) {
    var employees = Array.isArray(business && business.employees) ? business.employees : [];
    return employees.indexOf("남화노선") >= 0;
  }

  /* Past films are read-only playback inside '지난 이야기' — they never trigger a story step.
     2026-12-24 현민 님 — 옛 별도 다시보기 메뉴를 없애고 실사 동영상을 '지난 이야기' 안에서
     직접 골라 재생한다. 자동 재생을 껐으므로(guide.js showFilm·2장 장각·은행 시작·s3-3)
     해당 장면·퀘스트를 지나쳤으면 seen 플래그가 비어 있어도 목록에 뜨도록 판정을 넓힌다. */
  function pastFilms(business) {
    var guide = business && business.guide;
    var seen = (guide && guide.seen) || {};
    /* 2026-12-24 — SGBGuide.story 는 안내자 api(SGBGuide.active.story) 쪽에만 있어서
       예전 코드(guides.openManager)가 늘 빈 값이었다. STORY 내보내기(STORY·story·active.story)를 모두 본다. */
    var guides = (window.SGBGuide && (window.SGBGuide.STORY || window.SGBGuide.story
      || (window.SGBGuide.active && window.SGBGuide.active.story))) || {};
    var story = (business && business.story) || {};
    var cleared = Array.isArray(story.cleared) ? story.cleared : [];
    var chapter = Number(story.chapter) || 1;
    var sceneShown = (story.sceneShown && typeof story.sceneShown === "object") ? story.sceneShown : {};
    var filmsSeen = (story.filmsSeen && typeof story.filmsSeen === "object") ? story.filmsSeen : {};
    var staff = Array.isArray(business && business.namedStaff) ? business.namedStaff : [];
    var employees = Array.isArray(business && business.employees) ? business.employees : [];
    var films = [];
    function add(scene, extra) {
      if (!scene) return;
      var info = extra || {};
      films.push({
        id: info.id || "",
        label: info.label || scene.title || "",
        title: scene.title + (scene.chapter ? " · " + scene.chapter + "장 완료" : ""),
        chapter: Number(info.chapter) || 0,
        poster: info.poster || scene.art || "",
        src: info.src || (scene.art || "").replace(/webp$/, "mp4"),
        lines: scene.lines || [],
        encoded: Boolean(info.encoded),
        trailer: Boolean(info.trailer),
      });
    }
    /* 시작 부분 은행 직원 통화 — 은행 안내를 닫았거나 계약 장면·1장 이후를 지났으면 목록에 남는다. */
    if (seen.bankIntro === true || seen.contract === true || seen.contractPhone === true
      || chapter > 1 || cleared.length > 0) {
      add({
        title: "은행 대출 승인 전화", art: "assets/guide/하은서.webp",
        lines: [{who: "하태후", text: "안녕하세요. 지난번에 연락드렸던 성남중앙은행 하태후입니다. 건물 담보로 신청하신 대출 1억 원이 승인되어 연락드렸습니다. 저희 은행을 이용해 주셔서 감사합니다."}]
      }, {
        id: "bank-call",
        label: "은행 직원 통화 · 하태후 대출 승인 전화",
        src: "assets/story/films/bank-approval-call-ending.mp4.b64",
        encoded: true,
      });
    }
    /* 2026-12-29 현민 님 — 노식 '첫 점장 면접' 장면 삭제에 맞춰 '지난 이야기 → 지난 영상'의
       노식(openManager · nosik-call) 영상 카드도 뺐다(진행 조건은 guide.seen.openManager 그대로). */
    /* 1장 서하 알바 등장(첫 알바 지원) — 장면을 봤거나 s1-9·s1-10 클리어·서하 합류·2장 이후. */
    if (seen.openSeoha === true || cleared.indexOf("s1-9") >= 0 || cleared.indexOf("s1-10") >= 0
      || staff.some(function (person) { return person && person.name === "서하"; }) || chapter > 1) {
      add(guides.openSeoha, {
        id: "seoha-apply",
        label: "서하 알바 등장 · 첫 알바 지원 (1장)",
      });
    }
    /* 2026-12-21 — '아버지의 유산'(남화노선·주인공·노식) 완료 영상은 1장 완료(CHAPTERS[0].clearFilm)에 붙는다. */
    if (chapterAllCleared(business, 1)) {
      add(CHAPTERS[0].clearFilm, {
        id: "legacy",
        label: "아버지의 유산 · 남화노선·주인공·노식 (1장 완료)",
      });
    }
    /* 2026-12-26 현민 님 — 장각 실사 영상(janggak-1222)은 6장 시작 장면('반갑지 않은 손님')의 정지 웹툰 그림과
       별개로, 6장을 모두 마치면(chapterAllCleared(6) 또는 7장 이후) '지난 이야기 → 지난 영상'에서만 보인다.
       6장 진행 중에는 실사 영상이 자동 재생·팝업·[영상 보기] 어디에도 나오지 않는다. */
    if (chapterAllCleared(business, 6) || chapter > 6) {
      add({
        title: "6장 · 반갑지 않은 손님 — 장각",
        art: "assets/story/films/janggak-1222.webp?v=ch13-1226",
        lines: CHAPTERS[5].scene.lines,
      }, {
        id: "janggak",
        label: "장각 등장 · 반갑지 않은 손님 (6장)",
        src: janggakFilm,
      });
    }
    /* 2026-12-22 — 3장 s3-3 '하윤 고용' 완료 영상(하윤 카페 광고 콘티 v2). */
    if (QUEST_FILMS["s3-3"] && (cleared.indexOf("s3-3") >= 0 || filmsSeen["s3-3"] === true
      || chapterAllCleared(business, 3))) {
      var q38 = QUEST_FILMS["s3-3"];
      add({ title: q38.title, art: q38.art, lines: q38.lines }, {
        id: "hayun-cafe",
        label: "하윤 카페 광고 콘티 · 하윤 고용 (3장)",
      });
    }
    /* 2026-12-22 — 3장 완료 영상(건물의 부활). 파일이 아직 없어도 다시보기에서 폴백 문구와 대사가 보인다. */
    if (chapterAllCleared(business, 3)) {
      add(CHAPTERS[2].clearFilm, { id: "revival", label: "건물의 부활 (3장 완료)" });
    }
    /* 13장 완료 시즌 2 예고편 — 자동 재생은 그대로 두고(12-24 보고), 다시보기에는 지난 이야기에 넣는다. */
    if (chapterAllCleared(business, NEVER)) {
      films.push({ id: "season2", label: "시즌 2 예고편 · 2분 (13장 완료)", title: "시즌 2 예고편 · 2분", chapter: 13, poster: "", src: "", lines: [], trailer: true });
    }
    /* 2026-12-26 현민 님 — 6장 완료 영상(6-6 남화 본사 1층 로비 실사 3컷, 약 14.5초).
       1·3장 clearFilm 과 같은 방식: 자동 재생·팝업 없이 6장을 모두 마치면(chapterAllCleared(6) 또는 7장 이후)
       '지난 이야기 → 지난 영상'의 맨 끝에만 담긴다. 6-6 만 끝낸 때(lobbySeen)에는 아직 넣지 않는다. */
    if (chapterAllCleared(business, 6) || chapter > 6) {
      add(CHAPTERS[5].clearFilm, {
        id: "namhwa-lobby",
        label: "남화 본사 1층 로비 · 반갑지 않은 손님 (6장 완료)",
        src: namhwaLobbyFilm,
      });
    }
    return films;
  }

  /* 2026-12-24 현민 님 — '지난 이야기' 안에 붙는 지난 영상 목록(별도 다시보기 메뉴·창 없음).
     버튼을 누르면 그 자리 아래에 재생기 카드가 열리고 [목록으로]를 누르면 재생을 멈추고 돌아온다.
     스토리 창은 닫지 않는다. */
  function mountPastStoryFilms(wrap, business) {
    var films = pastFilms(business);
    if (!films.length) return;
    var box = el("div", "sm-past-films");
    box.setAttribute("data-story-films", "1");
    var head = el("div", "sm-past-films-head");
    head.append(el("b", "", "지난 영상"), el("small", "", "눌러서 재생"));
    var list = el("div", "sm-past-film-list");
    var host = el("div", "sm-past-film-host");
    var current = null;
    var request = null;
    var buttons = [];
    function stop() {
      if (request) { request.abort(); request = null; }
      if (current) { current.pause(); current.removeAttribute("src"); current.load(); current = null; }
    }
    function clearPlaying() {
      buttons.forEach(function (b) { b.classList.remove("is-playing"); });
    }
    films.forEach(function (film, index) {
      var play = el("button", "sm-past-film-btn");
      play.type = "button";
      play.setAttribute("data-story-film", film.id || String(index));
      play.textContent = film.label || film.title;
      play.addEventListener("click", function () {
        stop();
        host.replaceChildren();
        clearPlaying();
        play.classList.add("is-playing");
        if (film.trailer) {
          showSeasonTwoTrailer(function () { clearPlaying(); }, function () {
            clearPlaying();
            host.replaceChildren(el("p", "sm-note sm-past-film-status", "예고편을 불러오지 못했어요. 다시 시도해 주세요."));
          });
          return;
        }
        var card = el("div", "sm-past-film-card");
        card.setAttribute("data-story-film-card", film.id || String(index));
        var title = el("p", "sm-past-film-title", film.title || film.label || "");
        var player = current = el("video", "sm-past-film-player");
        player.controls = true;
        player.playsInline = true;
        if (film.poster) player.poster = film.poster;
        player.setAttribute("aria-label", film.title || film.label || "지난 영상");
        var status = el("p", "sm-note sm-past-film-status");
        status.setAttribute("role", "status");
        var caption = el("details", "sm-past-item sm-past-film-lines");
        caption.append(el("summary", "sm-past-item-summary", "대사 보기"));
        (film.lines || []).forEach(function (line) {
          caption.append(el("p", "sm-past-line", typeof line === "string" ? line : (line.who ? line.who + " — " : "") + line.text));
        });
        var back = el("button", "beta-action sm-past-film-back", "목록으로");
        back.type = "button";
        back.addEventListener("click", function () {
          stop();
          host.replaceChildren();
          clearPlaying();
          try { play.focus({preventScroll: true}); } catch (error) { /* 무시 */ }
        });
        var failed = false;
        function fallback() {
          if (current !== player) return;
          failed = true;
          status.textContent = "영상을 재생할 수 없어요. 아래에서 대사를 볼 수 있어요.";
          caption.open = true;
        }
        function ready(src, autoplay) {
          if (current !== player) return;
          player.src = src;
          if (autoplay) {
            var pending = player.play();
            if (pending) pending.catch(function () {
              if (current === player && !failed) status.textContent = "재생 버튼을 누르면 영상이 시작돼요.";
            });
          } else if (!failed) status.textContent = "재생 버튼을 누르면 영상이 시작돼요.";
        }
        player.addEventListener("error", fallback);
        card.append(title, player, status, caption, back);
        host.append(card);
        if (film.encoded) {
          request = new AbortController();
          status.textContent = "영상을 불러오는 중이에요.";
          fetch(film.src, {signal: request.signal}).then(function (res) {
            if (!res.ok) throw new Error("film");
            return res.text();
          }).then(function (payload) {
            var data = payload.trim();
            if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new Error("film");
            ready("data:video/mp4;base64," + data, true);
          }).catch(fallback);
        } else ready(film.src, true);
      });
      buttons.push(play);
      list.append(play);
    });
    box.append(head, list, host);
    wrap.append(box);
  }

  function mount(body, api, options) {
    var compact = Boolean(options && options.mode === "items");
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    if (!business) return null;
    var story = storyOf(business);
    var state = stateOf(business);
    /* 반전 뒤(1억 반환)에는 은행 투자 칸의 '남화 막걸리 18.5%' 목표 문구를 켜 둔다. */
    if (story.moneyReturned && window.SGBInvest && typeof window.SGBInvest.setGoalVisible === "function") {
      window.SGBInvest.setGoalVisible(true);
    }
    var book = el("section", "nq-book nq-story" + (compact ? " is-items" : ""));
    book.setAttribute("data-story-book", "1");

    if (compact) {
      book.append(el("p", "nq-note nq-story-progress", "이번 장 " + state.inChapter + "/" + state.inChapterTotal
        + "  ·  서브 " + state.inChapterSubs + "/" + state.inChapterSubsTotal
        + "  ·  전체 " + state.cleared + "/" + state.total + "  ·  " + state.from
        + (story.namhwaDark && !namhwaJoined(business) ? "  ·  흑화" : "")));
    } else {
      var head = el("div", "nq-head");
      /* 2026-12-20 — 스토리 창 머리 초상도 그 장의 안내자(guide)로 바꾼다. 남화노선은 1장뿐이다. */
      var headGuide = chapterOf(state.chapter).guide || "노식";
      var face = el("img");
      face.src = headGuide === "남화노선"
        ? (story.namhwaDark && !namhwaJoined(business) ? "assets/guide/남화노선_흑화_얼굴.webp" : "assets/guide/남화노선_얼굴.webp")
        : "assets/" + encodeURIComponent(headGuide) + ".webp";
      face.alt = headGuide;
      /* 장 제목 아래에 현재 화수와 퀘스트 이름을 표시한다. */
      var headChapter = chapterOf(state.chapter);
      var headQuest = null;
      for (var hq = 0; hq < (headChapter.quests || []).length; hq += 1) {
        if (story.cleared.indexOf(headChapter.quests[hq].id) < 0) { headQuest = headChapter.quests[hq]; break; }
      }
      var copy = el("div");
      copy.append(
        el("b", "", state.chapter + "장 · " + state.title),
        el("small", "nq-story-chapter", headQuest ? (hq + 1) + "화 · " + headQuest.title : "이번 장 완료"),
        el("p", "", state.line),
        el("small", "", "이번 장 " + state.inChapter + "/" + state.inChapterTotal
          + "  ·  전체 " + state.cleared + "/" + state.total + "  ·  " + state.from
          + (story.namhwaDark && !namhwaJoined(business) ? "  ·  흑화" : ""))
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
      book.append(questRow(nowChapter.quests[j], business, api, story, j + 1));
    }
    /* 서브 미션 3개 — 건물 경영 · 직원 육성 · 기록과 자산
       2026-12-26 현민 님 — 서브 미션 제일 윗줄 오른쪽 끝에 작은 [서브 미션 모두받기] 버튼.
       받을 수 있는 서브 미션 보상(이번 장 + 지난 숙제)이 1개 이상일 때만 보이고,
       누르면 받을 수 있는 모든 서브 미션 보상을 claimSub 로 일괄 지급한다(중복 지급 없음). */
    if (nowChapter.subs.length) {
      var subHeadRow = el("div", "nq-sub-head-row");
      var subHead = el("h4", "nq-sub-head", "서브 미션 " + state.inChapterSubs + "/" + state.inChapterSubsTotal + " · 장마다 세 가지 행동");
      subHead.setAttribute("data-story-subs", String(state.chapter));
      subHeadRow.append(subHead);
      var readySubs = [];
      var subRowsAll = allSubs();
      for (var rs = 0; rs < subRowsAll.length; rs += 1) {
        var rsSub = subRowsAll[rs].sub;
        if (rsSub.chapter > story.chapter) continue;
        if (story.subs.indexOf(rsSub.id) >= 0) continue;
        if (!subReady(rsSub, business)) continue;
        readySubs.push(rsSub);
      }
      if (readySubs.length) {
        var subClaimAll = el("button", "nq-sub-claim-all", "서브 미션 모두받기");
        subClaimAll.type = "button";
        subClaimAll.setAttribute("data-story-sub-claim-all", "1");
        subClaimAll.setAttribute("aria-label", "받을 수 있는 서브 미션 보상 " + readySubs.length + "개 모두 받기");
        subClaimAll.addEventListener("click", function () {
          var count = 0;
          var totalCash = 0;
          var totalExp = 0;
          for (var ci = 0; ci < readySubs.length; ci += 1) {
            var sub = readySubs[ci];
            if (story.subs.indexOf(sub.id) >= 0) continue;
            var res = claimSub(sub, business);
            if (!res.ok) continue;
            count += 1;
            totalCash += Math.max(0, Number(sub.cash) || 0);
            totalExp += Math.max(0, Number(sub.exp) || 0);
          }
          if (!count) {
            if (api && typeof api.notice === "function") api.notice("지금 받을 수 있는 서브 미션 보상이 없습니다.");
          } else if (api && typeof api.notice === "function") {
            var totalParts = [];
            if (totalCash > 0) totalParts.push("현금 " + won(totalCash));
            if (totalExp > 0) totalParts.push("경험치 " + totalExp);
            api.notice("서브 미션 " + count + "개 보상을 모두 받았습니다" + (totalParts.length ? " · " + totalParts.join(" · ") : ""));
          }
          if (api && typeof api.refresh === "function") api.refresh();
        });
        subHeadRow.append(subClaimAll);
      }
      book.append(subHeadRow);
      for (var sj = 0; sj < nowChapter.subs.length; sj += 1) {
        book.append(subRow(nowChapter.subs[sj], business, api, story));
      }
    }
    /* 조력자 3인 — 노식·황보숭은 채용(사서), 조조는 2장 텃밭에서 만난 동창으로 합류(2장 s2-4 보상으로 흡수) */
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

  function questRow(quest, business, api, story, episode) {
    var done = story.cleared.indexOf(quest.id) >= 0;
    /* 2026-12-21 (#51369) — 순차 진행: 앞선 메인 항목을 아직 깨지 않았으면 잠김. */
    var locked = !done && !questUnlocked(quest, business);
    var isReady = !done && !locked && ready(quest, business);
    var row = el("div", "nq-row nq-story-row" + (done ? " done" : locked ? " locked" : isReady ? " ready" : ""));
    row.setAttribute("data-story-quest", quest.id);
    row.setAttribute("data-story-locked", locked ? "1" : "0");
    var desc = el("div");
    var qTitle = el("b", "", episode + "화 · " + quest.title);
    if (quest.special === true) {
      qTitle.className = "is-special";
      qTitle.prepend(el("span", "스페셜", "special-pill"));
    }
    desc.append(qTitle);
    if (!done) desc.append(el("p", "", questDescription(quest, business, isReady)));
    /* 2026-12-22 (#54480) — 다중 조건이면 조건별 체크리스트로 보여 주고 기존 '조건 · …' 한 줄은 뺀다.
       잠긴 항목은 '이전 퀘스트 완료 후 진행' 안내를 남기고, 잠김 안내는 퀘스트 단위라 그대로 둔다. */
    var condItems = condItemsFor(quest, business);
    if (!condItems) {
      var cond = el("small", "", locked ? "이전 퀘스트 완료 후 진행"
        : "조건 · " + (done ? "달성 완료" : conditionText(quest, business)));
      if (locked) cond.className = "nq-lock-note";
      desc.append(cond);
    } else if (locked) {
      desc.append(el("small", "nq-lock-note", "이전 퀘스트 완료 후 진행"));
    }
    desc.append(el("strong", "", (quest.pay > 0 ? "비용 " + won(quest.pay) + " · " : "") + rewardText(quest)));
    if (condItems) desc.append(condItemListEl(condItems, null, !done && !locked && !isReady,
      !done && !locked && !isReady && questStarted(quest.id, business) && api && api.open));
    row.append(desc);

    var started = done || questStarted(quest.id,business);
    var action = el("button", "", done ? "완료" : locked ? "잠김" : !started ? "시작 · ⚡5" : isReady ? "보상 받기"
      : quest.pay > 0
        ? won(quest.pay) + (quest.cond && quest.cond.kind === "returnMoney" ? " 반환" : " 상환")
        : "바로가기");
    action.type = "button";
    action.setAttribute("data-story-action", quest.id);
    if (done || locked) action.disabled = true;
    if (started && !done && quest.pay > 0 && !isReady && (Number(business.cash) || 0) < quest.pay) {
      action.disabled = true;
      action.textContent = won(quest.pay) + " 필요";
    }
    /* 2026-12-20 — pay 항목의 more 조건이 남았으면 상환·반환 버튼을 잠근다. */
    if (started && !done && quest.pay > 0 && !isReady) {
      var rowExtras = condList(quest);
      var rowExtraOk = true;
      for (var reIdx = 1; reIdx < rowExtras.length; reIdx += 1) {
        if (!condOkOne(rowExtras[reIdx], business, quest.id)) { rowExtraOk = false; break; }
      }
      if (!rowExtraOk) {
        action.disabled = true;
        action.textContent = "조건 미충족";
      }
    }
    if (started && !done && !locked && quest.id === "s13-4" && !isReady) {
      if (!boardGate(business).ok) action.textContent = "지분 " + BOARD_STAKE + "% 필요";
      else if (!sceneSeen(business, 13)) action.textContent = "이사회 장면 보기";
    }
    action.addEventListener("click", function () {
      if (done || locked) return;
      if(!started) {
        var begin=startQuest(quest.id,business);
        if(!begin.ok) { if(api && api.notice) api.notice("에너지가 부족합니다 · 5개 필요"); return; }
        if(typeof window.SGBQuestSave==="function") window.SGBQuestSave();
        if(api && api.refresh) api.refresh();
        return;
      }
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
        /* 12장 이사회 — 지분은 찼지만 장면을 아직 안 봤으면 장면부터 띄운다. */
        if (quest.id === "s13-4" && boardGate(business).ok
          && window.SGBGuide && typeof window.SGBGuide.chapterFromStory === "function") {
          if (api && typeof api.close === "function") api.close();
          window.setTimeout(function () { window.SGBGuide.chapterFromStory(13); }, 200);
          return;
        }
        /* 2026-12-29 (qpulse-1229) — [수락]/[바로가기] 경로도 section 옵션을 넘기고
           s9-2 는 행사 섭외(influencer event 모드)로 보낸다. */
        var route = questAcceptRoute(quest.id, business);
        var dest = route.panel || questGo(quest, business);
        if (api && typeof api.open === "function" && dest) api.open(dest, route.options || undefined);
        return;
      }
      var result = claim(quest, business);
      if (!result.ok) {
                if (api && typeof api.notice === "function") {
          api.notice(result.reason === "cash"
            ? "현금이 모자랍니다 · " + won(quest.pay) + " 필요"
            : result.reason === "material" ? (result.message || materialShortMessage(result.short))
              : "조건을 다시 확인해 주세요.");
        }
      } else {
        var extra = "";
        if (result.state.chapter === NEVER && quest.id === "s13-5") extra = "스토리 완결!";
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
            /* 2026-12-22 (#54496 · #54508) — 뽑기권·유품·조조 합류 같은 아이템/인물 보상은 팝업 중앙에 크게 */
            rewardItems: result.rewardItems || [],
            extra: extra,
            /* 2026-12-19 — 보상 창을 닫으면 장 완료 화면(그 장의 장면 그림)을 한 번 띄운다. */
            onClose: function () {
              if (notice && notice.show) {
                showChapterClear(business, notice, function () {
                  if (api && typeof api.refresh === "function") api.refresh();
                });
                return;
              }
              /* 2026-12-24 — s3-3 '하윤 고용' 완료 영상은 자동 재생하지 않는다('지난 이야기'에서 다시 보기).
             showQuestFilm 은 filmsSeen 기록만 남기고 false → 바로 스토리 창을 새로 그린다. */
              var afterEndScene = function () {
                if (showQuestFilm(quest.id, business, function () {
                  if (api && typeof api.refresh === "function") api.refresh();
                })) return;
                if (api && typeof api.refresh === "function") api.refresh();
              };
              /* 2026-12-26 — 퀘스트 완료 컷신(endScene: 5장 s5-1 시장 조우 3컷)이 있으면 한 번 먼저 보여 준다. */
              if (playQuestEndScene(quest.id, business, afterEndScene)) return;
              afterEndScene();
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
    var wrap = el("div", "nq-sub-wrap" + (past ? " is-past" : ""));
    var row = el("div", "nq-row nq-story-row is-sub" + (past ? " is-past" : "") + (done ? " done" : isReady ? " ready" : ""));
    row.setAttribute("data-story-sub", sub.id);
    if (past) row.setAttribute("data-story-sub-chapter", String(pastChapter));
    var desc = el("div");
    desc.append(el("b", "", (past ? "[" + pastChapter + "장 · 지난 숙제] " : "")
      + (sub.lane ? "[" + sub.lane + "] " : "") + sub.title));
    if (!done) desc.append(el("p", "", sub.desc));
    desc.append(el("small", "", "조건 · " + (done ? "달성 완료" : conditionText(sub, business))));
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
            rewardItems: result.rewardItems || [],
          });
        }
        if (api && typeof api.notice === "function") {
          api.notice(sub.title + " 완료" + (result.told ? " · " + result.told : ""));
        }
      }
      if (api && typeof api.refresh === "function") api.refresh();
    });
    row.append(action);

    /* 서브 아코디언 — “미니 스토리 2”를 누르면 서브서브 2줄([안내]·[후일담])이 펼쳐진다(기본 접힘). */
    var subsubs = Array.isArray(sub.subsubs) ? sub.subsubs : [];
    if (subsubs.length) {
      var expanded = Boolean(subsubOpen[sub.id]);
      var toggle = el("button", "nq-sub-toggle", (expanded ? "\u25b4 " : "\u25be ") + "미니 스토리 " + subsubs.length);
      toggle.type = "button";
      toggle.setAttribute("data-story-sub-toggle", sub.id);
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.setAttribute("aria-controls", "nqSubsubs-" + sub.id);
      row.append(toggle);
      wrap.append(row);
      var panel = el("div", "nq-subsubs");
      panel.id = "nqSubsubs-" + sub.id;
      panel.setAttribute("data-story-subsubs", sub.id);
      panel.hidden = !expanded;
      for (var ssi = 0; ssi < subsubs.length; ssi += 1) {
        panel.append(subsubRow(subsubs[ssi], sub, business, api, story, {cleared: done}));
      }
      wrap.append(panel);
      toggle.addEventListener("click", function () {
        var open = !subsubOpen[sub.id];
        if (open) subsubOpen[sub.id] = true; else delete subsubOpen[sub.id];
        panel.hidden = !open;
        toggle.textContent = (open ? "\u25b4 " : "\u25be ") + "미니 스토리 " + subsubs.length;
        toggle.setAttribute("aria-expanded", String(open));
      });
    } else {
      wrap.append(row);
    }
    return wrap;
  }

  /* 서브서브 한 줄 — [안내] intro · [후일담] after. 보상·배지·빨간 점 없이 제목·화자·읽음 상태만.
     [안내]는 그 장에 이르면, [후일담]은 서브를 받은 뒤 열린다. 읽기는 미니 스토리 대화창을 띄운다. */
  function subsubRow(ss, sub, business, api, story, options) {
    var read = story.subsubsRead.indexOf(ss.id) >= 0;
    var cleared = Boolean(options && options.cleared);
    var open = ss.kind === "intro" ? story.chapter >= sub.chapter : (cleared && story.chapter >= sub.chapter);
    var kindLabel = ss.kind === "intro" ? "안내" : "후일담";
    var item = el("div", "nq-subsub" + (ss.kind === "intro" ? " is-intro" : " is-after")
      + (read ? " is-read" : open ? " is-open" : " is-locked"));
    item.setAttribute("data-story-subsub", ss.id);
    item.setAttribute("data-subsub-read", read ? "1" : "0");
    item.setAttribute("data-subsub-locked", open ? "0" : "1");
    var kindEl = el("span", "nq-subsub-kind " + (ss.kind === "intro" ? "is-intro" : "is-after"), kindLabel);
    var copy = el("div", "nq-subsub-copy");
    copy.append(el("b", "nq-subsub-title", ss.title || ""));
    var statusText = read ? "읽음" : open ? "열림" : "서브 완료 후 열림";
    copy.append(el("small", "nq-subsub-meta", (ss.who ? ss.who + " · " : "") + statusText));
    item.append(kindEl, copy);
    var btn = el("button", "nq-subsub-open" + (!open ? " is-locked" : !read ? " is-fresh" : ""),
      !open ? "잠김" : read ? "다시 보기" : "읽기");
    btn.type = "button";
    btn.setAttribute("data-story-subsub-action", ss.id);
    btn.disabled = !open;
    btn.addEventListener("click", function () {
      if (!open) return;
      showMiniStory(ss.id, business, function () {
        if (api && typeof api.refresh === "function") api.refresh();
      });
    });
    item.append(btn);
    return item;
  }

  /* 미니 스토리 대화창 — 기존 guide 대화창 모양(전신·명패 + {who, text} 말풍선 + [닫기]).
     figure 는 그 서브서브의 화자(ss.who), 삽화는 그 장의 장면 그림을 작은 카드로 재사용한다.
     닫히면 readSubsub 로 처음 1회 소액 현금 + 경험치를 지급하고, 다시 보기는 0원이다. */
  function showMiniStory(id, business, onDone) {
    var story = storyOf(business);
    if (!story) return false;
    var rows = allSubsubs();
    var row = null;
    for (var i = 0; i < rows.length; i += 1) if (rows[i].subsub.id === id) { row = rows[i]; break; }
    if (!row) return false;
    var ss = row.subsub;
    var subCleared = story.subs.indexOf(row.sub.id) >= 0;
    var open = ss.kind === "intro" ? story.chapter >= row.sub.chapter : (subCleared && story.chapter >= row.sub.chapter);
    if (!open) return false;
    var ch = chapterOf(row.chapter);
    var payload = {
      id: ss.id, kind: ss.kind, title: ss.title || "", who: ss.who || "",
      lines: (ss.lines || []).slice(),
      art: (ch && ch.scene && ch.scene.art) || "",
    };
    var finish = function () {
      var res = readSubsub(id, business);
      if (res && res.ok && !res.already && res.told && typeof window.SGBShowQuestPopup === "function") {
        window.SGBShowQuestPopup({
          badge: "미니 스토리 · " + (ss.kind === "after" ? "후일담" : "안내"),
          title: ss.title || "",
          rewards: res.told,
          button: "확인",
          onClose: function () { if (typeof onDone === "function") onDone(res); },
        });
      } else if (typeof onDone === "function") onDone(res);
    };
    if (window.SGBGuide && typeof window.SGBGuide.showMiniStory === "function") {
      var shown = false;
      try { shown = window.SGBGuide.showMiniStory(payload, finish); } catch (error) { shown = false; }
      if (shown) return true;
    }
    finish();
    return true;
  }

  function helperRow(helper, business, api) {
    var isJojo = helper.id === "jojo";
    var row = el("div", "nq-row nq-story-row is-helper is-" + helper.state + (helper.state === "joined" ? " done" : helper.state === "ready" ? " ready" : ""));
    row.setAttribute("data-story-helper", helper.id);
    row.setAttribute("data-helper-state", helper.state);
    var desc = el("div");
    desc.append(el("b", "", helper.title + " · " + helper.name));
    desc.append(el("p", "", helper.chapter + "장 · " + helper.role + " — " + helper.desc));
    /* 2026-12-22 (#54480) — 조력자(조조) 다중 조건은 조건별 체크리스트(완료 줄 취소선)로 보여 준다. */
    var helperItems = !helper.joined && helper.state !== "locked" ? helper.condItems : null;
    if (helperItems && helperItems.length > 1) desc.append(condItemListEl(helperItems, null, true));
    else if (helper.condText) desc.append(el("small", "", "조건 · " + helper.condText));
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
            rewardItems: result.rewardItems || [],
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

  /* 진행률 문자열 — more[] 가 있으면 축마다 진행을 모아 "지금 3/4 · 2/4 · 3/5층" 처럼 이어 붙인다. */
  function subProgressText(sub, business) {
    var list = condList(sub);
    var parts = [];
    for (var si = 0; si < list.length; si += 1) {
      var p = subProgressTextOne(list[si], business, sub && sub.id);
      if (p) parts.push(p);
    }
    return parts.join(" · ");
  }
  function subProgressTextOne(cond, business, questId) {
    cond = cond || {};
    switch (cond.kind) {
      case "stores": return openStores(business) + "/" + (cond.n || 1);
      /* 2026-12-26 — 수락 후 진행분(postCount)으로 진행 수를 보여 준다. */
      case "managers": {
        var pmBase = questBaseOf(business, questId);
        return postCount(business, questId, Array.isArray(business.employees) ? business.employees.length : 0, pmBase ? pmBase.employees : 0) + "/" + (cond.n || 1);
      }
      case "assigned": return floorsOf(business).filter(function (f) { return f && f.manager; }).length + "/1";
      case "staff": return staffPlacedTotal(business) + "/" + (cond.n || 1);
      case "lots": return lotsOwned(business) + "/" + (cond.n || 1);
      case "stake": return namhwaStake(business).toFixed(1) + "%/" + (cond.n || 1) + "%";
      case "revenue": return won(Number(business.revenue) || 0) + "/" + won(cond.n || 0);
      case "debt": return (storyOf(business).debtPaid ? "1/1" : "0/1");
      case "returnMoney": return (storyOf(business).moneyReturned ? "1/1" : "0/1");
      case "hired": return (cond.names || []).filter(function (name) { return helperHired(business, name); }).length + "/" + (cond.names || []).length;
      case "check": return checkDone(business, cond.key) ? "1/1" : "0/1";
      case "staffPlaced": return (staffPlacedCount(business) > 0 ? 1 : 0) + "/1";
      case "staffCount": {
        var psBase = questBaseOf(business, questId);
        return postCount(business, questId, staffTotal(business), psBase ? psBase.staff : 0) + "/" + (cond.n || 1);
      }
      case "interior": return interiorMax(business) + "/" + (cond.n || 1) + "단계";
      case "managerCount": return managerCount(business) + "/" + (cond.n || 1);
      case "harvest": return harvestDone(business) ? "1/1" : "0/1";
      case "evidence": return cond.id ? (evidenceDone(business, cond.id) ? "1/1" : "0/1")
        : evidenceDoneCount(business) + "/3";
      case "crafted": {
        var pcBase = questBaseOf(business, questId);
        return postCount(business, questId, craftedCount(business), pcBase ? pcBase.crafted : 0) + "/" + (cond.n || 1);
      }
      case "equipped": {
        var peBase = questBaseOf(business, questId);
        return postCount(business, questId, equippedCount(business), peBase ? peBase.equipped : 0) + "/" + (cond.n || 1);
      }
      case "model": return modelSigned(business) ? "1/1" : "0/1";
      case "openingLoan": return openingLoanReceived(business) ? "1억 원 수령 완료" : "1억 원 수령 대기";
      case "nosikInterview": return condOkOne(cond, business, questId) ? "노식 뽑기 완료" : "노식 뽑기 대기";
      case "savings": return won(savingsBalance(business)) + "/" + won(cond.n || 0);
      case "stage": return stageHeld(business) ? "1/1" : "0/1";
      case "stakeSteps": return (cond.steps || []).filter(function (s) { return storyOf(business).stakeRecord[String(s)]; }).length + "/" + (cond.steps || []).length;
      case "yupum": return yupumUnlocked(business) + "/" + (cond.n || 1) + "개";
      case "equip": return [1, 2].filter(function (n) { return n <= (cond.n || 1) && yupumEquipped(business, n); }).length + "/" + (cond.n || 1);
      /* ── 신규 cond 18종 (2026-12-20 로직 2단계) ── */
      case "lotManager": return hasLotManager(business) ? "1/1" : "0/1";
      case "lotBuildings": return lotBuildingsCount(business) + "/" + (cond.n || 1);
      case "gardenBeds": return gardenBedCount(business) + "/" + (cond.n || 1);
      case "floors": return floorCount(business) + "/" + (cond.n || 1);
      case "shopKinds": return shopKindsCount(business) + "/" + (cond.n || 1);
      case "stockKinds": return stockKindsCount(business) + "/" + (cond.n || 1);
      case "banner": return condOkOne(cond, business, questId) ? "1/1" : "0/1";
      case "raises": {
        if (questId && isMainQuestId(questId)) {
          if (!questStarted(questId, business)) return "0/" + (cond.n || 1);
          var prBase = questBaseOf(business, questId);
          if (prBase) {
            if (prBase.raisesBy && typeof prBase.raisesBy === "object") return raisesAfter(business, prBase, cond.name) + "/" + (cond.n || 1);
            return postCount(business, questId, maxRaises(business, cond.name), prBase.raises || 0) + "/" + (cond.n || 1);
          }
        }
        return maxRaises(business, cond.name) + "/" + (cond.n || 1);
      }
      case "rankUp": {
        /* 실제 승급 기록 기준 — 수락 뒤에 오른 등급(postPromotedGrade)만 센다. */
        if (questId && isMainQuestId(questId)) {
          if (!questStarted(questId, business)) return "0/" + (cond.n || 1);
          var prBase2 = questBaseOf(business, questId);
          if (prBase2) return postPromotedGrade(business, prBase2) + "/" + (cond.n || 1);
        }
        return maxRankGrade(business) + "/" + (cond.n || 1);
      }
      case "interview": {
        var piBase = questBaseOf(business, questId);
        return postCount(business, questId, interviewCountOf(business), piBase ? piBase.interview : 0) + "/" + (cond.n || 1);
      }
      case "hater": {
        var phBase = questBaseOf(business, questId);
        return postCount(business, questId, haterDoneCount(business), phBase ? phBase.hater : 0) + "/" + (cond.n || 1);
      }
      case "stat": {
        var pstBase = questBaseOf(business, questId);
        return postCount(business, questId, allocatedStatCount(business), pstBase ? pstBase.stat : 0) + "/" + (cond.n || 1);
      }
      case "taxPaid": {
        var ptxBase = questBaseOf(business, questId);
        return postCount(business, questId, taxPaidCount(business), ptxBase ? ptxBase.tax : 0) + "/" + (cond.n || 1);
      }
      case "booking": return bookingDone(business) ? "1/1" : "0/1";
      case "draw": {
        var pdBase = questBaseOf(business, questId);
        var pdTarget = cond.target || "manager";
        var pdBucket = pdBase && pdBase.draws && typeof pdBase.draws === "object" ? pdBase.draws : null;
        var pdBefore = pdBucket ? (pdTarget === "any" ? (Number(pdBucket.manager) || 0) + (Number(pdBucket.staff) || 0) : Number(pdBucket[pdTarget]) || 0) : 0;
        return postCount(business, questId, drawCountOf(business, pdTarget), pdBefore) + "/" + (cond.n || 1);
      }
      case "chapterDraw": return questChapterDrawCountOf(business, questId, cond.target) + "/" + (cond.n || 1);
      case "buy": {
        var pbBase = questBaseOf(business, questId);
        return postCount(business, questId, marketBuysOf(business), pbBase ? pbBase.marketBuys : 0) + "/" + (cond.n || 1);
      }
      /* 2026-12-26 — 재료 퀘스트(보유 기준): 품목별 가진 수 / 필요 수 */
      case "haveItems": {
        var hqItems = Array.isArray(cond.items) ? cond.items : [];
        var hqPantry = business && business.pantry && typeof business.pantry === "object" ? business.pantry : {};
        return hqItems.map(function (it) {
          var need = Math.max(1, Math.floor(Number(it && it.n) || 1));
          var have = Math.max(0, Math.floor(Number(hqPantry[it && it.key]) || 0));
          return ingredientNameOf(it && it.key) + " " + Math.min(have, need) + "/" + need;
        }).join(" · ");
      }
      case "scout": {
        var pscBase = questBaseOf(business, questId);
        return postCount(business, questId, scoutedOf(business), pscBase ? pscBase.scout : 0) + "/" + (cond.n || 1);
      }
      case "board": return boardCondOk(business) ? "1/1"
        : (sceneSeen(business, NEVER) ? namhwaStake(business).toFixed(1) + "%/" + BOARD_STAKE + "%" : "0/1");
      case "finale": return finalePriorCount(business) + "/" + (chapterOf(NEVER).quests.length - 1);
      case "assignedAll": {
        var af = openFloorList(business);
        return af.filter(function (f) { return f && f.manager; }).length + "/" + af.length;
      }
      /* 2026-12-20 (#50188) — 비서 배치 */
      case "secretary": return secretaryAssigned(business) ? "1/1" : "0/1";
      /* 2026-12-21 (story-1221c) — 1장 노식→서하 흐름 */
      case "post": return postAssigned(business, cond.name, cond.role) ? "1/1" : "0/1";
      case "seohaDraw": return condOkOne(cond, business, questId) ? "1/1" : "0/1";
      /* 2026-12-21 — 2장 7단계 새 흐름 */
      case "vice": return viceManagerName(business) ? "1/1" : "0/1";
      case "managerCoin": return managerCoinUsed(business) ? "1/1" : "0/1";
      case "beat": return beatSeen(business, cond.key) ? "1/1" : "0/1";
      case "gardenCrew": {
        var gcProg = gardenCrewProgress(business, cond);
        return "작물 " + gcProg.grown + "/" + gcProg.needGrow + " · 임대 " + gcProg.rent + "/" + gcProg.needRent
          + " · 자동 " + (gcProg.autoOn ? "ON" : "OFF") + " · 직원 " + Math.min(gcProg.staff, gcProg.needStaff) + "/" + gcProg.needStaff;
      }
      case "floor2Crew": {
        var f2Prog = floor2CrewState(business, cond);
        return (f2Prog.jojo ? "조조 ✓" : "점장 —") + " · 직원 " + Math.min(f2Prog.staff, f2Prog.needStaff) + "/" + f2Prog.needStaff;
      }
      /* 2026-12-22 — 3장 새 흐름 */
      case "chapterSeen": return sceneSeen(business, cond.n || 1) ? "1/1" : "0/1";
      case "modelName": return modelNamed(business, cond.name || "") ? "1/1" : "0/1";
      case "chapterEvent": return Math.min(chapterEventProgressOf(business, cond, questId), cond.n || 1) + "/" + (cond.n || 1);
      case "viceFloor": return floorViceName(business, cond.floor) ? "1/1" : "0/1";
      case "floorStaff": return Math.min(floorStaffCount(business, cond.floor), cond.n || 1) + "/" + (cond.n || 1);
      /* 2026-12-26 — 5장 '반갑지 않은 손님' */
      case "banish": {
        var pNames = Array.isArray(cond.who) && cond.who.length ? cond.who : [""];
        var pGone = banishedMap(business);
        var pCount = 0;
        for (var pbi = 0; pbi < pNames.length; pbi += 1) {
          if (pGone[pNames[pbi] ? cond.id + ":" + pNames[pbi] : cond.id] === true) pCount += 1;
        }
        return pCount + "/" + pNames.length;
      }
      case "namhwaHwang": return condOkOne(cond, business, questId) ? "1/1" : "0/1";
      case "namhwaLobby": return ch6Record(business).lobbySeen === true ? "1/1" : "0/1";
      case "expansion": {
        var exProg = expansionState(business, false);
        return exProg.full ? "최고 " + exProg.cap + "층" : Math.min(exProg.now, exProg.target) + "/" + exProg.target + "층";
      }
      default: return "";
    }
  }

  /* ── 다중 조건 퀘스트 체크리스트 (2026-12-22 #54480 현민 님) ───────────────
     현민 님: "조건이 여러개인 퀘스트같은 경우엔 내가 완료한 퀘스트는 글씨 가운데 줄이
     그어진다던가 해서 완료한것 처럼 나오게 해줄 수 있을까? … 조조의 합류 퀘스트 같은
     경우엔 밭 2곳 임대하기 / 점장 2명 임명하기 / 일하는 직원 1명이상 두기 이렇게 해서
     완료한거 줄그어놓게. 여러개인 퀘스트들은 이렇게 보기 쉽게 정리하고"
     · more[] 가 있거나 한 cond 안에 여러 축을 묶은 gardenCrew·floor2Crew 를 조건별 줄로 나눈다.
     · 판정은 condOkOne · gardenCrewProgress · floor2CrewState · subProgressTextOne 를 그대로 써서
       ready()·condOk() 와 어긋나지 않게 한다. 퀘스트를 이미 완료(cleared·서브 완료·달성 래치)했으면
       현재 보유량이 줄어도 모든 줄을 완료로 본다.
     · 단일 조건 퀘스트는 null 을 돌려주어 기존 한 줄 "조건 · …" 표시를 그대로 둔다. */
  function isMultiCond(quest) {
    var list = condList(quest);
    if (list.length > 1) return true;
    if (list.length === 1 && (list[0].kind === "gardenCrew" || list[0].kind === "floor2Crew")) return true;
    return false;
  }
  var BEAT_ITEM_LABELS = {
    diningTreat: "직원들에게 회식비 지급하기",
    notebookFound: "낡은 수첩 발견하기"
  };
  function condCheckItemLabel(key) {
    if (key === "secretaryHire") return "사무실에서 새 비서 1명 뽑기";
    if (key === "alley") return "동네 상권 지도 확인하기";
    if (key === "market") return "남화 막걸리 본사 확인하기";
    if (key === "catalog") return "캐릭터 도감 확인하기";
    return "화면에서 확인하기";
  }
  function condItemLabel(cond) {
    cond = cond || {};
    var n = Math.max(1, Math.floor(Number(cond.n) || 1));
    switch (cond.kind) {
      case "stores": return "매장 " + n + "곳 열기";
      case "managers": return "장수 점장 " + n + "명 더 뽑기";
      case "assigned": return "점장 배치하기";
      case "staff": return "직원 " + n + "명 매장에 배치하기";
      case "staffPlaced": return "직원 한 명 매장에 배치하기";
      case "staffCount": return "직원·알바 " + n + "명 더 늘리기";
      case "revenue": return "누적 매출 " + won(cond.n || 0) + " 넘기기";
      case "lots": return "부지 " + n + "칸 사기";
      case "debt": return "은행 대출 1억 원 상환하기";
      case "returnMoney": return "지원금 2억 원 반환하기";
      case "yupum": return "유품 " + n + "점 찾기";
      case "equip": return "유품 " + n + "점 장착하기";
      case "stocks": return "남화 막걸리 주식 사기";
      case "stake": return "남화 막걸리 지분 " + cond.n + "% 확보하기";
      case "stakeSteps": return "남화 막걸리 지분 " + (cond.steps || []).join("% → ") + "% 확보하기";
      case "check": return condCheckItemLabel(cond.key);
      case "interior": return "매장 인테리어 " + n + "단계까지 올리기";
      case "managerCount": return "점장 " + n + "곳 배치하기";
      case "harvest": return "작물 수확하기";
      case "evidence":
        if (cond.id === 1) return "낡은 수첩(증거 1) 복원하기";
        if (cond.id === 2) return "창업 계약서(증거 2) 복원하기";
        if (cond.id === 3) return "고장 난 녹음기(증거 3) 수리하기";
        return "증거 " + n + "개 완성하기";
      case "crafted": return "명물 " + n + "개 제작하기";
      case "equipped": return "명물 " + n + "개 장착하기";
      case "model": return "광고 모델 계약하기";
      case "openingLoan": return "은행 대출금 1억 원 받기";
      case "nosikInterview": return "점장 코인으로 노식 뽑기";
      case "savings": return "예금 " + won(cond.n || 0) + " 만들기";
      case "stage": return "광장 공연 열기";
      case "hired": return (cond.names || []).join("·") + " 영입하기";
      case "gardenAuto": return "텃밭 2칸 사고 자동 농사 켜기";
      case "lotManager": return "확장 매장 점장 임명하기";
      case "lotBuildings": return "부지에 소형 건물 " + n + "채 짓기";
      case "gardenBeds": return "텃밭 " + n + "칸 확보하기";
      case "floors": return "건물 " + n + "층까지 증축하기";
      case "shopKinds": return "매장 업종 " + n + "가지 운영하기";
      case "stockKinds": return "주식 " + n + "종목 보유하기";
      case "banner": return "현수막 바꾸기";
      case "raises": return "월급 " + n + "회 인상하기";
      case "rankUp": return "승급 " + rankGradeLabel(cond.n) + "까지 올리기";
      case "interview": return "전화 응대 " + n + "건 하기";
      case "hater": return "악플러 응대 " + n + "건 하기";
      case "stat": return "스탯 포인트 " + n + "개 배분하기";
      case "taxPaid": return "세금 정산 " + n + "건 하기";
      case "booking": return "행사 섭외로 가수 초청하기";
      case "draw": return drawLabel(cond.target) + " " + n + "회 돌리기";
      case "chapterDraw": return drawLabel(cond.target) + " " + n + "회 돌리기";
      case "buy": return "동네 시장에서 식자재 " + n + "번 사기";
      /* 2026-12-26 — 재료 퀘스트(보유 기준, 완료 시 소진) */
      case "haveItems": {
        var hiNames = (Array.isArray(cond.items) ? cond.items : []).map(function (it) {
          return ingredientNameOf(it && it.key) + " " + Math.max(1, Math.floor(Number(it && it.n) || 1)) + "개";
        });
        return hiNames.join(" · ") + (hiNames.length === 1 ? " 모으기" : " 모으기 (완료 시 소진)");
      }
      case "scout": return "스카우트 제의 " + n + "명 성공하기";
      case "board": return "지분 " + BOARD_STAKE + "%로 이사회 열기";
      case "finale": return "앞선 항목 모두 완료하기";
      case "assignedAll": return "영업 중인 모든 층에 점장 배치하기";
      case "secretary": return "사장실에 비서 배치하기";
      case "post": return cond.name + (cond.role === "manager" ? " 점장 자리 배치하기" : " 알바 배치하기");
      case "seohaDraw": return "일잘하는 직원 뽑기 너무 어려워";
      case "vice": return cond.label || "부점장 임명하기";
      case "managerCoin": return cond.label || "점장 뽑기 코인 사용하기";
      case "beat": {
        var beat = BEAT_ITEM_LABELS[cond.key] || "";
        if (!beat) beat = cond.doneText ? String(cond.doneText).replace(/\s*완료$/, "") + "하기"
          : String(cond.label || "장면 보기").replace(/\s*전$/, "") + "하기";
        return beat;
      }
      case "chapterSeen": return (cond.n || 1) + (chapterOf(cond.n || 1) && chapterOf(cond.n || 1).scenePaused ? "장 시작하기" : "장 스토리 장면 보기");
      case "modelName": return (cond.name || "광고 모델") + " 계약하기";
      case "chapterEvent": return chapterEventCondText(cond) + " " + n + "회 열기";
      case "viceFloor": return (cond.floor || 1) + "층 부점장 배치하기";
      case "floorStaff": return (cond.floor || 1) + "층 직원 " + n + "명 배치하기";
      /* 2026-12-26 — 5장 '반갑지 않은 손님' */
      case "banish": return (Array.isArray(cond.who) && cond.who.length ? cond.who.join(" · ") : "침입자") + " 퇴치하기";
      case "namhwaHwang": return "남화그룹에서 황보숭 찾기";
      case "namhwaLobby": return "남화 본사 1층 로비 찾아가기";
      case "expansion": return "건물 1층 더 증축하기";
      default: return "";
    }
  }
  function gardenCrewItems(cond, business, forceDone) {
    var gc = gardenCrewProgress(business, cond);
    return [
      { label: "밭 " + gc.needRent + "곳 임대하기", done: forceDone || gc.rent >= gc.needRent,
        progress: Math.min(gc.rent, gc.needRent) + "/" + gc.needRent },
      { label: "밭 " + gc.needGrow + "곳에 작물 심기", done: forceDone || gc.grown >= gc.needGrow,
        progress: Math.min(gc.grown, gc.needGrow) + "/" + gc.needGrow },
      { label: "대기 점장 " + gc.needManagers + "명 텃밭에 배치하기", done: forceDone || gc.autoOn,
        progress: Math.min(gc.managers, gc.needManagers) + "/" + gc.needManagers },
      { label: "일하는 직원 " + gc.needStaff + "명 이상 두기", done: forceDone || gc.staffOk,
        progress: Math.min(gc.staff, gc.needStaff) + "/" + gc.needStaff },
    ];
  }
  function floor2CrewItems(cond, business, forceDone) {
    var f2 = floor2CrewState(business, cond);
    return [
      { label: "2층 개업하기", done: forceDone || f2.open, progress: "" },
      { label: "2층 점장 자리에 " + f2.want + " 앉히기", done: forceDone || (f2.open && f2.jojo), progress: "" },
      { label: "2층에 일하는 직원 " + f2.needStaff + "명 이상 두기", done: forceDone || (f2.open && f2.staff >= f2.needStaff),
        progress: Math.min(f2.staff, f2.needStaff) + "/" + f2.needStaff },
    ];
  }
  // 조건 문구는 표시용으로만 쓰고 이동할 곳은 조건 종류로 정한다.
  function conditionRoute(cond, id) {
    switch (cond.kind) {
      case "draw": case "chapterDraw": return {panel: cond.target === "staff" ? "staffHire" : "hire"};
      case "check": return {panel: cond.key === "secretaryHire" ? "office" : cond.key === "wages" ? "owner-profile" : cond.key};
      case "viceFloor": case "floorStaff": return {panel: "floor" + cond.floor};
      case "haveItems": return {panel: "ingredient", marketItem: cond.items?.[0]?.key};
      case "beat": return {panel: cond.key === "notebookFound" ? "myeongmul" : "floor2"};
      case "returnMoney": return {panel: "quest-payback", questId: id};
      case "booking": return {panel: "influencer", mode: "event"};
    }
    var panel = CONDITION_PANELS[cond.kind];
    return panel ? {panel: panel, section: cond.kind} : null;
  }
  var CONDITION_PANELS = {
    interview: "interview", crafted: "myeongmul", equipped: "myeongmul", evidence: "myeongmul",
    yupum: "myeongmul", equip: "owner-profile", stat: "owner-profile", taxPaid: "office",
    managers: "hire", managerCoin: "hire", hired: "hire", scout: "hire", vice: "floor1",
    raises: "staff", managerCount: "staff", assignedAll: "staff", staffCount: "staffHire",
    gardenAuto: "garden", gardenBeds: "garden", revenue: "revenue", stage: "event", model: "influencer",
    floors: "bld", stores: "bld", shopKinds: "bld", interior: "bld", lotBuildings: "estate", lotManager: "leftLot",
    namhwaHwang: "main", debt: "bank", savings: "bank", stocks: "bank", stake: "bank", stakeSteps: "bank",
    board: "bank", stockKinds: "bank"
  };

  function bindConditionText(li, item, navigate) {
    if (!navigate || item.done || !item.route) return;
    var label = li.querySelector(".nq-cond-text");
    var count = li.querySelector(".nq-cond-progress");
    function go(event) {
      event.preventDefault();
      event.stopPropagation();
      navigate(item.route.panel, item.route);
    }
    label.setAttribute("role", "link");
    label.tabIndex = 0;
    label.style.cursor = "pointer";
    label.addEventListener("click", go);
    label.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.repeat) go(event);
    });
    if (count) {
      count.style.cursor = "pointer";
      count.addEventListener("click", go);
    }
  }

  function condItemOne(cond, business, forceDone, questId) {
    var label = condItemLabel(cond);
    if (!label) return null;
    var main = isMainQuestId(questId);
    var accepted = !main || questStarted(questId, business);
    var done = Boolean(forceDone || condOkOne(cond, business, questId));
    /* 2026-12-26 — [수락] 전에는 행동형 조건에 ✓를 찍지 않는다(재료/보유 조건만 예외). */
    var preAccept = main && !accepted && !forceDone && !isMaterialCond(cond);
    if (preAccept) done = false;
    var progress = "";
    if (!done) {
      if (cond.kind === "gardenAuto") {
        var gj = gardenJojoState(business);
        progress = "매입 " + Math.min(gj.bought, gj.need) + "/" + gj.need
          + " · 점장 " + Math.min(gj.waitingManagers, 2) + "/2";
      } else {
        progress = isMaterialCond(cond) && cond.items.length === 1 && cond.items[0].n === 1
          ? "" : subProgressTextOne(cond, business, questId) || "";
        /* 0/1 · 1/1 은 체크 표시와 같은 뜻이라 진행 수를 따로 붙이지 않는다. */
        if (progress === "0/1" || progress === "1/1") progress = "";
      }
      /* 2026-12-27 — [수락] 전 메인 퀘스트 줄에는 0이 아닌 진행 수를 보여 주지 않는다(미체크와 모순 방지). */
      if (preAccept && progress && progress.charAt(0) !== "0") progress = "";
    }
    return { label: label, done: done, progress: progress };
  }
  function condItemsFor(quest, business, options) {
    if (!quest || !isMultiCond(quest)) return null;
    var forceDone = Boolean(options && options.forceDone);
    var id = quest.id || "";
    var story = storyOf(business);
    if (!forceDone && story && id) {
      if ((Array.isArray(story.cleared) && story.cleared.indexOf(id) >= 0)
        || (Array.isArray(story.subs) && story.subs.indexOf(id) >= 0)
        || (isAchieved(story, id) && (!isMainQuestId(id) || questStarted(id, business)))) forceDone = true;
    }
    var list = condList(quest);
    var items = [];
    /* 2026-12-27 — [수락] 전 메인 퀘스트의 조건 줄(gardenCrew · floor2Crew 포함)은 모두 미완료로 보여 준다. */
    var preZero = isMainQuestId(id) && !forceDone && !questStarted(id, business);
    var zeroPreItem = function (it) {
      if (!it) return it;
      var prog = it.progress ? String(it.progress).replace(/^[0-9.,]+/, "0") : "";
      return Object.assign({}, it, { done: false, progress: prog });
    };
    for (var i = 0; i < list.length; i += 1) {
      var cond = list[i];
      if (!cond) continue;
      if (cond.kind === "gardenCrew") {
        var gcItems = gardenCrewItems(cond, business, forceDone);
        if (preZero) gcItems = gcItems.map(zeroPreItem);
        for (var g = 0; g < gcItems.length; g += 1) items.push(Object.assign(gcItems[g], {route: {panel: g === 3 ? s24StaffStep(business) || "garden" : "garden"}}));
        continue;
      }
      if (cond.kind === "floor2Crew") {
        var f2Items = floor2CrewItems(cond, business, forceDone);
        if (preZero) f2Items = f2Items.map(zeroPreItem);
        for (var f = 0; f < f2Items.length; f += 1) items.push(Object.assign(f2Items[f], {route: f2Items[0].done ? {panel: "floor2"} : {panel: "bld", floor: 2}}));
        continue;
      }
      var item = condItemOne(cond, business, forceDone, id);
      if (item) {
        if (!item.done) item.route = conditionRoute(cond, id);
        items.push(item);
      }
    }
    return items.length > 1 ? items : null;
  }
  function condItems(quest, business) { return condItemsFor(quest, business); }
  function helperCondItems(helper, business) {
    if (!helper) return null;
    /* helperList 가 돌려준 항목이면 이미 계산된 condItems 를 그대로 쓴다. */
    if (Array.isArray(helper.condItems)) return helper.condItems;
    if (!helper.cond) return null;
    return condItemsFor({cond: helper.cond}, business, {forceDone: Boolean(helper.joined)});
  }
  /* 조건별 체크리스트 DOM — 완료 줄은 is-done(취소선·✓), 진행 중 줄은 글씨만 진하게 + (진행 수).
     2026-12-26 현민 님 — 지금 진행 중인 퀘스트 카드의 미완료 조건 줄에만 is-cond-pulse 를 붙여
     그 줄만 은은하게 깜빡인다(pulse 가 참일 때 · 완료된 줄은 붙지 않는다). */
  function condItemListEl(items, className, pulse, navigate) {
    var list = el("ul", className || "nq-cond-list");
    list.setAttribute("data-cond-list", "1");
    list.setAttribute("aria-label", "완료 조건");
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i] || {};
      var li = el("li", "nq-cond-item" + (it.done ? " is-done" : "") + (pulse && !it.done ? " is-cond-pulse" : ""));
      li.setAttribute("data-cond-done", it.done ? "1" : "0");
      var mark = el("span", "nq-cond-mark", it.done ? "✓" : "○");
      mark.setAttribute("aria-hidden", "true");
      li.append(mark, el("span", "nq-cond-text", it.label || ""));
      if (!it.done && it.progress) li.append(el("span", "nq-cond-progress", "(" + it.progress + ")"));
      bindConditionText(li, it, navigate);
      list.append(li);
    }
    return list;
  }

  /* ── 기록 훅 3곳 (2026-12-20 로직 2단계) ─────────────────────────────────
     management.js 의 뽑기 확정(renderStaffDraw) · 시장 구매(buyIngredient) ·
     스카우트 성공(scoutCharacterCard) 지점에서 부른다.
     · draw  : b2-2 '캡슐 한 번' — 대상(manager/staff) 뽑기 횟수 +1
     · buy   : s5-1 '장보러 간 날' — 시장 구매 횟수 +1
     · scout : s11-3 '스카우트 제의' — 스카우트 합류 수 +1 */
  function note(kind, business, detail) {
    var story = storyOf(business);
    if (!story) return false;
    if (kind === "draw") {
      /* 2026-12-21 (#51537) — 이번 장에 들어온 뒤의 뽑기 카운터(chapterDraws)도 같이 올린다. */
      if (!story.chapterDraws || typeof story.chapterDraws !== "object" || Array.isArray(story.chapterDraws)) story.chapterDraws = {};
      var chapterKey = String(Math.max(1, Math.floor(Number(story.chapter) || 1)));
      var bucket = story.chapterDraws[chapterKey] && typeof story.chapterDraws[chapterKey] === "object"
        ? story.chapterDraws[chapterKey] : (story.chapterDraws[chapterKey] = {});
      if (detail === "staff") {
        story.draws.staff = Math.max(0, Math.floor(Number(story.draws.staff) || 0)) + 1;
        bucket.staff = Math.max(0, Math.floor(Number(bucket.staff) || 0)) + 1;
      } else {
        story.draws.manager = Math.max(0, Math.floor(Number(story.draws.manager) || 0)) + 1;
        bucket.manager = Math.max(0, Math.floor(Number(bucket.manager) || 0)) + 1;
      }
      return true;
    }
    if (kind === "buy") {
      story.marketBuys = Math.max(0, Math.floor(Number(story.marketBuys) || 0)) + 1;
      /* 2026-12-26 — 품목별 구매 누계(story.buyCounts) — 시장에서 산 그 품목의 개수만큼 쌓는다. */
      if (detail && typeof detail === "object" && detail.key) {
        if (!story.buyCounts || typeof story.buyCounts !== "object" || Array.isArray(story.buyCounts)) story.buyCounts = {};
        var qty = Math.max(1, Math.floor(Number(detail.qty) || 1));
        story.buyCounts[detail.key] = Math.max(0, Math.floor(Number(story.buyCounts[detail.key]) || 0)) + qty;
      }
      return true;
    }
    if (kind === "scout") { story.scouted = Math.max(0, Math.floor(Number(story.scouted) || 0)) + 1; return true; }
    /* 2026-12-22 — 행사(광장 행사 설치) 기록 훅 — 이번 장의 행사 횟수만 올린다(3장 s3-5).
       2026-12-27 — detail 로 행사 종류 id(oneplusone 등)를 받으면 종류별 횟수(chapterEventTypes)도 올린다(s4-1 '1+1 행사 열기'). */
    if (kind === "event") {
      if (!story.chapterEvents || typeof story.chapterEvents !== "object" || Array.isArray(story.chapterEvents)) story.chapterEvents = {};
      var eventKey = String(Math.max(1, Math.floor(Number(story.chapter) || 1)));
      story.chapterEvents[eventKey] = Math.max(0, Math.floor(Number(story.chapterEvents[eventKey]) || 0)) + 1;
      if (typeof detail === "string" && detail) {
        if (!story.chapterEventTypes || typeof story.chapterEventTypes !== "object" || Array.isArray(story.chapterEventTypes)) story.chapterEventTypes = {};
        var typeBucket = story.chapterEventTypes[eventKey];
        if (!typeBucket || typeof typeBucket !== "object" || Array.isArray(typeBucket)) typeBucket = story.chapterEventTypes[eventKey] = {};
        typeBucket[detail] = Math.max(0, Math.floor(Number(typeBucket[detail]) || 0)) + 1;
      }
      return true;
    }
    return false;
  }

  /* =========================================================================
     2026-12-29 (qpulse-1229) — 퀘스트 진행 중 깜빡임(pulse) 공통 API
     [수락] 뒤 지금 차례인 메인 퀘스트(started · 미완료 · 잠김 아님 · [완료] 대기 아님)가
     있을 때만 그 퀘스트 id 로 pulseActive(…) 가 참이다. 각 화면(management·interior·garden·
     lot-interior·myeongmul·invest·market)은 이 판정만 읽어 다음에 누를 버튼·카드에
     .is-qpulse(또는 기존 is-open-pulse·is-quest-pulse)를 켠다 — 미수락/완료/다른 퀘스트
     차례에서는 꺼진다.
     ========================================================================= */
  function activeProgressQuest(business) {
    var story = storyOf(business);
    if (!story) return null;
    var t = null;
    try { t = autoTarget(business); } catch (error) { t = null; }
    if (!t || !t.id) return null;
    var rec = mainQuestRecord(t.id);
    if (!rec || !rec.quest) return null;
    if (Array.isArray(story.cleared) && story.cleared.indexOf(rec.quest.id) >= 0) return null;
    if (!questUnlocked(rec.quest, business)) return null;
    if (!questStarted(rec.quest.id, business)) return null;
    if (ready(rec.quest, business)) return null;
    return rec.quest;
  }
  function pulseActive(business, id) {
    if (!business || !id) return false;
    var q = activeProgressQuest(business);
    return Boolean(q && q.id === id);
  }
  function pulseActiveAny(business, ids) {
    if (!business || !Array.isArray(ids) || !ids.length) return false;
    var q = activeProgressQuest(business);
    return Boolean(q && ids.indexOf(q.id) >= 0);
  }
  /* 지금 진행 중인 퀘스트의 이동 화면(questGo) — 뽑기 기계·해당 패널 판정에 쓴다. */
  function activeGoPanel(business) {
    var q = activeProgressQuest(business);
    if (!q) return "";
    try { return questGo(q, business) || ""; } catch (error) { return q.go || ""; }
  }
  /* [수락]·[시작] 직후 여는 패널의 section 옵션 — 은행 예금/투자/대출·프로필 스탯/유품·
     명물 증거/제작·건물 현수막/증축/인테리어·부지·광장 행사 등 해당 카드로 자동 스크롤. */
  var ACCEPT_SECTION = {
    "s1-4": "banner", "s4-4": "expansion", "s6-7": "expansion",
    "s5-7": "interior",
    "s4-7": "savings", "s5-6": "savings", "s8-4": "savings", "s9-7": "savings",
    "s10-6": "savings", "s12-7": "savings", "s13-7": "savings",
    "s7-1": "debt",
    "s11-2": "stocks", "s11-3": "stocks", "s11-5": "stocks",
    "s12-1": "stocks", "s12-2": "stocks", "s12-4": "stocks", "s13-1": "stocks", "s13-4": "stocks",
    "s4-6": "stat", "s10-2": "yupum",
    "s2-7": "evidence", "s7-3": "evidence", "s10-1": "evidence",
    "s7-6": "crafted", "s9-5": "crafted", "s9-6": "crafted", "s10-7": "crafted", "s13-6": "crafted",
    "s12-3": "scout",
    "s4-2": "lots", "s4-3": "lots",
    "s4-1": "oneplusone", "s3-5": "event", "s9-1": "event",
    "s3-3": "influencer", "s8-2": "influencer", "s5-3": "interview"
  };
  var ACCEPT_FLOOR = { "s1-3": 1, "s2-5": 2, "s9-3": 3, "s12-6": 4, "s13-2": 5 };
  /* [수락]·[시작] 경로가 여는 {panel, options} — 9장 s9-2 는 행사 섭외(influencer event 모드)로 보낸다. */
  function questAcceptRoute(questOrId, business) {
    var q = null;
    if (typeof questOrId === "string") {
      var rec = mainQuestRecord(questOrId);
      q = rec && rec.quest;
    } else if (questOrId && questOrId.id) {
      var rec2 = mainQuestRecord(questOrId.id);
      q = rec2 ? rec2.quest : questOrId;
    }
    if (!q) return {panel: "", options: null};
    var panel = "";
    try { panel = questGo(q, business) || ""; } catch (error) { panel = q.go || ""; }
    var options = null;
    if (q.id === "s9-2") { panel = "influencer"; options = {mode: "event"}; }
    if (ACCEPT_FLOOR[q.id]) options = Object.assign({}, options || {}, {floor: ACCEPT_FLOOR[q.id]});
    else if (ACCEPT_SECTION[q.id]) options = Object.assign({}, options || {}, {section: ACCEPT_SECTION[q.id]});
    if ((q.id === "s5-1" || q.id === "s6-1") && business) {
      var keys = neededItemKeys(business);
      if (keys.length) options = Object.assign({}, options || {}, {marketItem: keys[0]});
    }
    return {panel: panel, options: options};
  }
  /* 진행 중인 재료 퀘스트(s5-1·s6-1)에서 아직 모자란 시장 품목 key 목록 — 시장 장보기 목록·[구매] 펄스용. */
  function neededItemKeys(business) {
    var q = activeProgressQuest(business);
    if (!q) return [];
    var list = condList(q);
    var out = [];
    for (var i = 0; i < list.length; i += 1) {
      var c = list[i];
      if (!c || c.kind !== "haveItems" || !Array.isArray(c.items)) continue;
      if (condOkOne(c, business, q.id)) continue;
      for (var j = 0; j < c.items.length; j += 1) {
        var it = c.items[j];
        if (it && it.key && out.indexOf(it.key) < 0) out.push(it.key);
      }
    }
    return out;
  }

  window.SGBQuestStory = {
    CHAPTERS: CHAPTERS,
    pulseActive: pulseActive,
    pulseActiveAny: pulseActiveAny,
    activeProgressQuest: activeProgressQuest,
    activeGoPanel: activeGoPanel,
    questAcceptRoute: questAcceptRoute,
    neededItemKeys: neededItemKeys,
    gardenCrewProgress: gardenCrewProgress,
    HELPERS: HELPERS,
    allSubsubs: allSubsubs,
    BOARD_STAKE: BOARD_STAKE,
    NAMHWA_STAKE: NAMHWA_STAKE,
    mount: mount,
    pastFilms: pastFilms,
    mountPastStoryFilms: mountPastStoryFilms,
    state: stateOf,
    head: headLine,
    hudSummary: function (business) {
      var st = stateOf(business);
      if (st.chapter >= NEVER && st.inChapter >= st.inChapterTotal && st.subsCleared >= st.subsTotal) {
        return { chapter: NEVER, title: "스토리 완결", items: [] };
      }
      var ch = chapterOf(st.chapter);
      var story = storyOf(business);
      var items = [];
      for (var i = 0; i < ch.quests.length; i += 1) {
        var q = ch.quests[i];
        var done = story ? story.cleared.indexOf(q.id) >= 0 : false;
        /* 2026-12-21 (#51369) — 순차 진행: 차례가 안 온 뒷 항목은 잠김(locked)으로 표시하고
           받을 보상(claimable)·완료(ready)에서 뺀다. */
        var qLocked = !done && !questUnlocked(q, business);
        var qReady = !done && !qLocked && ready(q, business);
        /* 2026-12-20 — more[] 복합 조건도 축마다 진행을 모아 한 줄로 보여 준다(subProgressText). */
        var prog = subProgressText(q, business) || "";
        var current = !done && !qLocked;
        var needsStart = current && !questStarted(q.id, business);
        items.push({ id: q.id, text: (i + 1) + "화 · " + q.title + (needsStart ? " · 시작 ⚡5" : (!done && qLocked ? " · 잠김" : (!done && prog ? " " + prog : ""))),
          ready: done || qReady, done: done, locked: qLocked, current: current, needsStart: needsStart,
          claimable: qReady, special: q.special === true });
      }
      for (var j = 0; j < (ch.subs || []).length; j += 1) {
        var sb = ch.subs[j];
        var subDone = Boolean(story && story.subs.indexOf(sb.id) >= 0);
        var p = subProgressText(sb, business);
        var subR = subReady(sb, business);
        items.push({ id: sb.id, text: (sb.lane ? "[" + sb.lane + "] " : "") + sb.title + (!subDone && p ? " " + p : ""),
          ready: subDone || subR, done: subDone, claimable: !subDone && subR, sub: true });
      }
      return { chapter: ch.n, title: ch.title, items: items };
    },
    hasReady: hasReady,
    autoTarget: autoTarget,
    startQuest: startQuest,
    s24StaffStep: s24StaffStep,
    s24StaffPending: s24StaffPending,
    readyList: function (business) {
      var story = storyOf(business);
      if (!story) return [];
      var ch = chapterOf(story.chapter);
      var out = [];
      for (var i = 0; i < ch.quests.length; i += 1) {
        (function (q) {
          /* 2026-12-21 (#51369) — ready() 가 차례(unlocked)까지 본다: 잠긴 뒷 항목은 자동 팝업·목록에서 빠진다. */
          if (!ready(q, business)) return;
          if (q.pay > 0 && !condOk(q, business)) return;
          out.push({
            key: "story:" + q.id,
            kind: "story",
            id: q.id,
            badge: "스토리 퀘스트 · " + ch.n + "장",
            title: q.title,
            go: questGo(q, business),
            extra: q.id === "s13-5" ? "스토리 완결!" : "",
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
    guideFor: function (n) { return chapterOf(Math.floor(Number(n) || 1)).guide || "노식"; },
    presentation: presentation,
    sceneSeen: sceneSeen,
    boardGate: boardGate,
    evidenceDone: evidenceDone,
    helpers: helperList,
    helperState: function (business) { return helperList(business); },
    /* 조조 조력자 퀘스트(7장)의 텃밭 조건 상태 — management.js 의 칸값 분기·칸 구매 카드가 읽는다. */
    gardenJojoState: gardenJojoState,
    /* 2026-12-21 — 2장 7단계 새 흐름: 1회 대화 비트 · 부점장 · 텃밭 자동화 팀 · 2층 조조+직원 */
    BEATS: BEATS,
    noteBeat: noteBeat,
    pendingBeatFor: pendingBeatFor,
    beatSeen: function (business, key) { return beatSeen(business, key); },
    gardenCrewProgress: gardenCrewProgress,
    floor2CrewState: floor2CrewState,
    viceManagerName: viceManagerName,
    /* 장 완료 화면 — 자동 완료 팝업(management.js SGBCheckAutoQuest)이 닢힌 뒤 이어 띄운다. */
    showChapterClear: showChapterClear,
    /* 2026-12-22 — 퀘스트 완료 영상(3장 s3-3 하윤 카페 광고 콘티 v2) */
    showQuestFilm: showQuestFilm,
    questFilm: questFilmOf,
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
    readSubsub: readSubsub,
    markSubsubRead: readSubsub,
    /* 2026-12-20 로직 2단계 — 기록 훅(draw·buy·scout)과 특별 장면·미니 스토리 API. */
    note: note,
    playOpeningScene: playOpeningScene,
    playOutroScene: playOutroScene,
    playEnding: playEnding,
    showMiniStory: showMiniStory,
    resetSubOpen: resetSubOpen,
    openingSeen: function (business, n) { var s = storyOf(business); return Boolean(s && s.openingSeen[String(n)] === true); },
    outroSeen: function (business, n) { var s = storyOf(business); return Boolean(s && s.outroSeen[String(n)] === true); },
    endingSeen: function (business) { var s = storyOf(business); return Boolean(s && s.endingSeen); },
    subReady: subReady,
    /* 2026-12-21 (#51369) — 챕터 메인 quests[] 순차 진행 조회(검증·화면 공용). */
    questUnlocked: function (quest, business) { return questUnlocked(quest, business); },
    questLocked: function (quest, business) { return questLocked(quest, business); },
    /* 점검용 — 항목 하나를 강제로 클리어(보상 포함). business 를 넘겨야 한다. */
    claim: function (id, business) {
      var rows = allQuests();
      for (var i = 0; i < rows.length; i += 1) {
        if (rows[i].quest.id === id) return claim(rows[i].quest, business);
      }
      return {ok: false, reason: "unknown"};
    },
    /* 2026-12-20 — 검증·진행 표시용 내부 조회 (달성 래치 목록·조건 목록) */
    achieved: function (business) {
      var st = storyOf(business);
      return st && st.achieved && typeof st.achieved === "object" ? Object.keys(st.achieved).filter(function (k) { return st.achieved[k] === true; }) : [];
    },
    condList: condList,
    /* 2026-12-22 (#54480) — 다중 조건 체크리스트(조건별 줄 + 완료 여부) */
    bindConditionText: bindConditionText,
    condItems: condItems,
    helperCondItems: helperCondItems,
    condOkOne: function (cond, business, questId) { return condOkOne(cond, business, questId); },
    /* 2026-12-27 — s2-1 '부점장 모집' 첫 줄 판정(점장 뽑기 코인 사용, [수락] 기준)을 interior.js 와 공유. */
    managerCoinUsed: function (business) { return managerCoinUsed(business); },
    condOk: function (quest, business) { return condOk(quest, business); },
    /* 2026-12-26 — 5장 '반갑지 않은 손님' 공개 API */
    startScene: playQuestStartScene,
    showQuestEndScene: playQuestEndScene,
    endSceneOf: endSceneOf,
    startSceneSeen: startSceneSeen,
    intruders: activeIntruders,
    openIntruderBanish: openIntruderBanish,
    openNamhwaLobby: openNamhwaLobby,
    namhwaLobbyActive: namhwaLobbyActive,
    namhwaHwangPending: namhwaHwangPending,
    findNamhwaHwang: findNamhwaHwang,
    namhwaVisitPending: function (business) { return questOngoing(business, "s6-6"); },
    expansionState: function (business) { return expansionState(business, false); },
    completedFloorCount: completedFloorCount,
  };

  /* 2026-12-26 — 5장 장보·장량 방해(진행 중인 퀘스트의 침입자) API — management.js · interior.js · lots.js · garden.js 가
     같은 판정(salesMultiplier · harvestMultiplier · active)을 쓴다. 퀘스트가 진행 중이 아니면 항상 비어 있고 배율 1. */
  window.SGBStoryIntruders = {
    all: function (business) { return activeIntruders(business); },
    active: function (business, place) { return activeIntruders(business, place); },
    atFloor: function (business, level) {
      return activeIntruders(business, "floor2").filter(function (it) { return Number(it.floor) === Number(level); });
    },
    atLot: function (business) { return activeIntruders(business, "lot"); },
    atGarden: function (business) { return activeIntruders(business, "garden"); },
    salesMultiplier: intruderSalesMultiplier,
    harvestMultiplier: intruderHarvestMultiplier,
    openBanish: openIntruderBanish,
    openNamhwaLobby: openNamhwaLobby,
    lobbyActive: namhwaLobbyActive
  };

  /* 미니 스토리 대화창 — 스토리 창의 [읽기] 버튼과 점검·테스트가 같은 입구로 부른다.
     window.SGBShowMiniStory(id, onDone[, business]): 닫을 때 readSubsub 로 처음 1회만 보상 지급. */
  window.SGBShowMiniStory = function (id, onDone, businessArg) {
    var business = businessArg || null;
    if (!business) {
      try {
        business = window.SGBGuide && window.SGBGuide.active && typeof window.SGBGuide.active.getBusiness === "function"
          ? window.SGBGuide.active.getBusiness() : null;
      } catch (error) { business = null; }
    }
    return showMiniStory(id, business, onDone);
  };
})();
