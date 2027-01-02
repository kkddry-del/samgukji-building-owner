/* =========================================================================
   초반 가이드 — 남화노선 (2026-12-15) · 스토리 장면·스토리 인물 (2026-12-18)
   -------------------------------------------------------------------------
   현민 님 통화: "장각한테 예전에 태평요술서를 준 인물" = 남화노선.
     · "약간 재벌집 회장님 느낌" · "내 멘토 느낌"
     · 사무실에 상주하는 NPC가 아니라 "첫 장면에 잠깐잠깐씩 나가서" 초반 가이드만 잡아 준다.
     · "아버지 친구였었다" — 주인공 아버지의 옛 친구. 그 인연으로 초반에만 나타난다.
   -------------------------------------------------------------------------
   · 기본 안내는 다섯 곳이며 첫 점장 뽑기 안내는 별도로 기록한다(아래 POINTS 순서대로):
       contract 첫 계약서 서명 → office 첫 사무실 → open 첫 개업
       → lot 첫 부지 매입 → hire 첫 직원 채용
   · 한 지점에서 한 번만 나온다. 본 지점은 business.guide.seen 에 남아 다시 나오지 않고,
     다섯 곳을 모두 지나면 business.guide.done = true 로 초반 가이드가 완전히 끝난다.
   · 예전 저장본에는 business.guide 가 없다 — 지금 진행 상태로 이미 지나온 지점을 짐작해
     한참 진행한 저장본에서는 가이드가 갑자기 튀어나오지 않게 한다(아래 inferSeen).
   · 남화노선은 **가이드 전용 인물**이다. 뽑기·채용·스카우트·도감 어디에서도 얻을 수
     없고(현민 님: "캐릭터 자체가 뽑히면 안 된다. 그 점장 캐릭터에서도."), 그 제외 목록은
     characters.js 의 GUIDE_ONLY_CHARACTERS 하나로 관리한다.
   · 이 파일은 화면 위에 <dialog> 한 장을 띄울 뿐이고, 게임 상태는 business.guide 만 만진다.
   -------------------------------------------------------------------------
   ▶ 2026-12-18 현민 님 — 스토리 장면 + 스토리 인물 + '스토리 받기 / 나중에 미루기'
     "처음에 가이드 캐릭터 나오잖아, 남화노선" → "흑화되기 전까지 남화노선이 가이드로
      나오면 스토리 … 테스트 주는 걸로 할까?" → "나오면서."
     "그 스토리상 가이드 캐릭터들이 하나씩 나와갖고" → "스토리 퀘스트를 하나씩 깨다 보면
      계속 다른 캐릭터가 나와서, 스토리 흐름상 캐릭터가 나와서 스토리 퀘스트를 주는 걸로."
     · 가이드 지점(contract·office·open·lot·hire)에 들어가면 그 지점의 **스토리 인물**이
       화면에 서서 '스토리 받기(지금 듣기)' / '나중에 미루기' 두 버튼을 보여 준다.
       순서는 남화노선 → 장각 → 노식 → 서하 → 장보 → 장량 (STORY 표의 char).
     · '스토리 받기' → 서술체 내레이션 카드(장면 제목 + 2~3줄) → 이어서 원래 가이드 대사
       (LINES[key], 마지막 지점이면 CLOSING).
     · '나중에 미루기' → 본 것으로 처리하지 않고 business.guide.deferred 에만 남긴다.
       다음에 그 인물이 다시 뜨거나(같은 지점 trigger / 스토리 창 열기 / 상단 칩) 다시 제안한다.
     · 스토리 퀘스트 장이 넘어갈 때도(quest-story.js claim → offerChapter) 그 장의 인물이
       나타나 '스토리 받기 / 나중에 미루기' → 스토리 장면 → 그 인물이 주는 스토리 퀘스트(제시)
       순서로 이어진다. 장↔인물 연결은 quest-story.js CHAPTERS 의 guide·scene 이 정한다.
     · 흑화 뒤(SGBStory.isNamhwaDark)에는 초반 지점(point)의 스토리 장면·제안·미뤄 둔 칩을 내보내지 않는다.
       (2026-12-18 저녁 새 기획 — 8장 선전포고·9장 마지막 이사회의 스토리 장면은 흑화 뒤에도
        chapter 제안으로 그대로 뜬다. 9장 장면이 뜰 때 SGBEvidence.playRecorder 가 녹음기 봉인을 푼다.)
     · 저장은 business.guide 한 곳에 모은다 — 기존 seen/done 모양은 그대로 두고
       deferred·chapters 두 칸만 더했다(없는 저장본은 빈 값으로 채운다).
   -------------------------------------------------------------------------
   ▶ 2026-12-20 현민 님 — 남화노선 등장은 딱 3번으로
     "남화노선 가이드캐릭 너무 자주 등장해 초반에 인사하고 돈줄때 한번 중반에 한번
      주인공대립때 흑화할때 한번 이렇게만 나오게 수정해줘 긴장감이 풀려 너무 자주 등장해서"
     · 남화노선이 서는 곳은 ① 첫 계약서 서명(초반 인사) + 1장 '아버지의 유산'(지원금 3,000만 원)
       ② 7장 '은행 대출 상환'의 한 마디(중반) ③ 11장 3,000만 원 반환·흑화 + 12장 이사회 결말뿐이다.
     · 첫걸음 길잡이 대사(LINES)는 contract(첫 계약서 서명)만 남화노선이 말하고,
       나머지 지점(office·open·lot·hire·managerDraw)과 작별 인사(CLOSING)는 1장 조력자
       노식이 맡는다(POINT_SPEAKER). 첫 매장 개업(open) 장면도 노식이 건넨다.
     · 지점 흑화 대사(DARK_LINES 의 contract·office·open·lot·managerDraw·hire)는 거뒀다.
       흑화 뒤 지점에 닿아도 남화노선이 아니라 그 지점의 길잡이(노식)가 나온다.
       남화노선 흑화 대사는 8장 반환(returnMoney)과 9장 이사회(takeover)만 남긴다.
   -------------------------------------------------------------------------
   ▶ 2026-12-18 (2차) 현민 님 — 첫 매장 개업 직후 서하(첫 알바) · 노식(첫 점장) 지원 장면
     "서하는 초반에 시작과 거의 동시에 매장을 임대하면, 그 가이드 캐릭터처럼 떠갖고,
      첫 알바생으로 지원하는 걸로 뜨게 해줘, 구입 안 하고." → "노식이 나을 것 같아."(첫 점장)
     · 첫 매장 개업(open 지점)의 제안은 서하, 그 창이 닫히면 같은 자리에서 노식(openManager).
     · 2026-12-19 — 무료 합류·점장 자리 자동 배치(join)와 '서하 이야기로 3장 대신(chapter 3)'을
       거두었다. 비용 0으로 바로 들어오면 2장(점장 1명·점장 배치)과 3장(직원 1명·첫 매출)이
       열리자마자 완료되고 3장 장면('건물의 부활')도 건너뛰어졌다.
     · 2026-12-19 (2차) — 장면만 나오고 직원 명단에 안 보이던 문제를 다시 고쳤다.
       1~2장 스토리가 끝나 3장이 열릴 때 서하(namedStaff 알바) · 노식(employees 점장 후보)를
       비용 0으로 실제 합류시킨다. 단 **대기 상태**로 넣고 자동 배치하지 않는다
       (management.js SGBHire.ensureStoryJoin · place:false). 플레이어가 직원 관리에서 매장에
       배치해야 3장 s3-1·b3-2 가 충족된다. 3장 장면('건물의 부활')은 그대로 나온다.
   -------------------------------------------------------------------------
   ▶ 2026-12-29 현민 님 — "이장면 삭제해줘" (첨부: 스토리 · 노식 / '첫 점장 면접' 창)
     · 노식 '첫 점장 면접'(STORY.openManager) 장면을 화면에 띄우지 않는다(삭제).
     · 기록(STORY.openManager · archiveOnly)은 s1-2 '첫번째 점장' 완료 조건·진행 판정이 보는
       guide.seen.openManager 플래그의 원본으로만 남기고, 제안·호출·'지난 영상' 목록에서는 뺐다
       (quest-story.js pastFilms · films.html 노식 영상 카드 삭제).
     · OFFER_ORDER·제안·다음 제안(nextAfterClose)에서 openManager 를 뺐다.
     · 노식을 점장 코인으로 뽑으면(management.js → startNosikCoinFilm) 장면 대신
       본 기록(guide.seen.openManager = true)만 남기고, 개업 뒤로 미뤄 둔 '첫 매장의 문'(open) 제안을
       이어서 띄운다. s1-2 '첫번째 점장' 조건(nosikInterview)은 이 플래그를 그대로 본다.
   -------------------------------------------------------------------------
   ▶ 2027-01-01 현민 님 — 옥상 내 사무실 첫 진입 '낯선 방문객' 3페이지 뒤 노식 '첫걸음 길잡이' 컷 제거
     "처음 옥상 내 사무실 들어갔을때 처음 장각 나오고 대화나오고 노식이 또 나오는데
      노식 나오는 3컷 없애줄래?"
     · 낯선 방문객 3페이지(조조 → 장각 → 조조 "찝찝한데")는 그대로 두고, 그 뒤 노식 첫걸음 길잡이
       컷(STORY.office → LINES.office 2컷 + 마지막 지점이면 CLOSING 1컷 = 최대 3컷)을 없앴다.
     · STORY.office.afterStory = "close" — 3페이지 [계속] 뒤 대사창을 닫고 옥탑방 사무실 화면으로.
     · LINES.office = [] — 다른 경로(trigger 의 흑화 분기 → show)에서도 노식 대사가 뜨지 않는다.
     · 다른 층·지점(contract·open·lot·managerDraw·hire)의 첫걸음 길잡이는 그대로다.
   ========================================================================= */
(function () {
  "use strict";

  var GUIDE_NAME = "남화노선";
  /* 명패 아래 한 줄 (2026-12-15 현민 님) — "캐릭터 설명란에 '어디 어디 그 회사 회장'이라고
     적어주고, 그리고 주인공 멘토라는 말도." → 회사 이름은 내가 정하되(남화그룹), 주인공의
     멘토라는 말을 넣는다. 아버지의 옛 친구라는 설정도 한 줄 안에서 같이 읽히게 둔다. */
  var GUIDE_NOTE = "남화 막걸리 회장 · 아버지의 옛 친구 · 주인공의 멘토";
  /* 스토리 제안 창의 한 줄 — 남화노선이 장을 건넬 때(1장). 흑화 뒤에는 다르게(2026-12-19). */
  var GUIDE_OFFER = "이야기가 하나 있네. 잠깐 듣게.";
  var GUIDE_OFFER_DARK = "지분 18.5%… 이사회를 열겠다는 건가.";

  /* 첫걸음 길잡이 대사(LINES)를 누가 말하는가 (2026-12-20).
     contract(첫 계약서 서명 = 초반 인사)만 남화노선, 나머지 지점은 1장 조력자 노식(인사·운영)가
     맡는다. 스토리 대사 키(returnMoney·takeover)는 이 표에 없으므로 남화노선 흑화 그대로다. */
  var POINT_SPEAKER = {
    contract: GUIDE_NAME,
    office: "노식",
    open: "노식",
    lot: "노식",
    managerDraw: "노식",
    hire: "노식",
    /* 2026-12-30 (c2-1230) — LINES.open 의 2번째 줄을 5화(s1-9) 수락 카드 직전으로 옮긴 한 줄. */
    openHands: "노식",
    /* 2026-12-21 (story-1221c) — 1장 노식→서하 흐름의 완료 뒤 한 마디.
       LINES 에만 있고 POINTS·OFFER_ORDER 밖이라 지점 seen·제안과는 무관하다. */
    nosikAlbaAsk: "노식",
    /* 2026-12-24 현민 님 — s1-9 '직원 이라쓰고 가족이라 읽는다' 완료 뒤 서하 첫 인사. */
    seohaGreet: "서하",
  };
  /* 여러 줄 대화가 아닌 한두 줄 “짧은 대사”의 윗 표식 — 첫걸음 길잡이와 구분한다. */
  var LINE_TAGS = { nosikAlbaAsk: "스토리 대사", seohaGreet: "스토리 대사" };

  /* 그림 — 대화에 서는 전신(assets/guide/)과 명패 사진 틀에서 바뀌는 SD(assets/sd/).
     SD는 장수 SD와 같은 규격(높이 256px·투명)이고, 사진↔SD 토글은 직원 상태창과
     같은 staff-status.css 의 .sst-photo 규칙을 그대로 쓴다. */
  var FIGURE_SRC = "assets/guide/" + encodeURIComponent(GUIDE_NAME) + ".webp";
  /* 명패 사진 틀(4:5)용 얼굴 크롭 — 세로 전신 원본(359×768)을 그대로 넣으면 정수리가 잘린다 */
  var FACE_SRC = "assets/guide/" + encodeURIComponent(GUIDE_NAME) + "_얼굴.webp";
  var FACE_DARK_SRC = "assets/guide/" + encodeURIComponent(GUIDE_NAME + "_흑화") + "_얼굴.webp";
  var SD_SRC = "assets/sd/" + encodeURIComponent(GUIDE_NAME) + ".webp";

  /* 흑화(반전 뒤) 그림 — 같은 인물의 두 번째 모습(2026-12-16). story.js 의
     SGBStory.setNamhwaDark(true) 가 setDark 를 부르면 그때만 전신·명패 사진·SD·명패 한 줄이
     아래 흑화판으로 바뀐다. 흑화 뒤에는 스토리 장면(제안·내레이션)을 붙이지 않는다. */
  var FIGURE_DARK_SRC = "assets/guide/" + encodeURIComponent(GUIDE_NAME + "_흑화") + ".webp";
  var SD_DARK_SRC = "assets/sd/" + encodeURIComponent(GUIDE_NAME + "_흑화") + ".webp";
  var GUIDE_NOTE_DARK = "남화 막걸리 회장";
  /* 받침에 따라 '이/가'를 고른다 — "황보숭가"(X) → "황보숭이"(O) (2026-12-19). */
  function withSubjectParticle(name) {
    var text = String(name || "");
    var code = text.charCodeAt(text.length - 1);
    var hasBatchim = code >= 0xAC00 && code <= 0xD7A3 && ((code - 0xAC00) % 28) !== 0;
    return text + (hasBatchim ? "이" : "가");
  }

  /* ── 2026-12-30 (c2-1230) — 퀘스트 수락 카드의 부드러운 '톡' 소리 · 짧은 진동 ──
     · 원래 B-2 '탁!' 도장 소리(WebAudio 로 짧은 '쿵' + 노이즈 '탁' 합성, 음원 파일 없음)를
       C-2 모던 소프트 카드에 맞춰 그대로 유지한다 — 시각적 도장 찍힘은 없앤다.
     · 소리가 꺼져 있거나(SGBAudio muted) 브라우저가 막으면 조용히 넘어간다 — 오류 없음.
     · navigator.vibrate 는 지원 기기(Android Chrome 등)에서만, 실패해도 무시한다. */
  var c2TapCtx = null;
  function c2TapSound() {
    try {
      if (window.SGBAudio && typeof window.SGBAudio.prefs === "function") {
        var pref = window.SGBAudio.prefs();
        if (pref && pref.muted) return;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!c2TapCtx) c2TapCtx = new AC();
      var ctx = c2TapCtx;
      if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
      var t = ctx.currentTime + 0.005;
      /* 낮은 '쿵' — 사인파 190→62Hz */
      var osc = ctx.createOscillator();
      var og = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.exponentialRampToValueAtTime(62, t + 0.13);
      og.gain.setValueAtTime(0.0001, t);
      og.gain.exponentialRampToValueAtTime(0.55, t + 0.008);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(og); og.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.18);
      /* '탁' — 아주 짧은 노이즈(나무·종이에 도장 찍히는 소리) */
      var len = Math.floor(ctx.sampleRate * 0.045);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      var src = ctx.createBufferSource(); src.buffer = buf;
      var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1250; bp.Q.value = 0.9;
      var ng = ctx.createGain(); ng.gain.value = 0.34;
      src.connect(bp); bp.connect(ng); ng.connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.06);
    } catch (e) { /* 소리는 장식 — 실패해도 넘어간다 */ }
  }
  function c2Vibrate(pattern) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(pattern);
    } catch (e) { /* 진동 미지원·차단은 무시 */ }
  }
  /* 보상 문구를 타일로 나눈다 — "현금 30만원 · 경험치 200" → [{kind:'cash',name:'현금',value:'30만원'}, …].
     알아보지 못한 특수 보상(합류·해금·장면 등)은 kind:'other' 로 남겨 이름 그대로 보여 준다. */
  function c2RewardParts(text) {
    var raw = String(text || "").split(" · ");
    var out = [];
    for (var i = 0; i < raw.length; i += 1) {
      var part = String(raw[i] || "").trim();
      if (!part) continue;
      var m = part.match(/^현금\s+(.+)$/);
      if (m) { out.push({ kind: "cash", name: "현금", value: m[1] }); continue; }
      m = part.match(/^경험치\s*(.+)$/);
      if (m) { out.push({ kind: "exp", name: "경험치", value: m[1] }); continue; }
      m = part.match(/^(점장|직원)\s*뽑기권\s*(\d+)\s*장$/);
      if (m) { out.push({ kind: "ticket", name: m[1] + " 뽑기권", value: "×" + m[2] }); continue; }
      out.push({ kind: "other", name: part, value: "" });
    }
    return out;
  }

  /* 2027-01-01 — 보상 미리보기 아이콘은 management.js 의 공용 인라인 SVG(SGBRewardIconSvg)를 그대로 쓴다.
     완료 팝업 타일과 같은 그림이다. · cash: 에메랄드 지폐 다발 + 금색 띠지 · ticket: 하늘·파랑 티켓 + 사람 실루엣
     (예전에는 ticket 이 exp 와 같은 별을 써서 헷갈렸다 — 현민 님 #70647.)
     SGBRewardIconSvg 가 없을 때를 대비해 최소 그림만 안에 둔다. */
  function rewardIconSvg(kind, uid) {
    if (typeof window.SGBRewardIconSvg === "function") return window.SGBRewardIconSvg(kind, uid);
    if (kind === "exp") return '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.9 6.6 19.7l1.2-6.1L3.3 9.4l6.1-.8z" fill="currentColor"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5" stroke-linecap="round"/></svg>';
  }
  var POINTS = ["contract", "office", "open", "lot", "hire"];
  /* 제안 순서 — POINTS 는 초반 다섯 지점(완료 판정) 그대로 두고, 제안 정렬·재제안에만 이 순서를 쓴다.
     2026-12-29 현민 님 — 노식 '첫 점장 면접' 장면 삭제: openManager 는 제안 순서에서 뺐다(화면에 띄우지 않는다). */
  var OFFER_ORDER = ["contract", "office", "open", "lot", "hire"];

  /* ---------- 스토리 장면 — 지점마다 차례로 서는 인물 (2026-12-18) ----------
     char : 그 장면에 서는 스토리 인물 (STORY_CHARS 키)
     offer: 인물이 '스토리 받기 / 나중에 미루기' 앞에서 건네는 한 마디
     title / lines: 전신 그림 위 반투명 카드에 얹는 서술체 내레이션 (2~3줄)
     · 아버지의 유품(낡은 수첩·창업 계약서·마지막 녹음기)의 복선은 깔되 7장 이전에
       반전(남화노선의 배신)을 미리 드러내지 않는다. */
  var STORY = {
    contract: {
      char: "남화노선",
      title: "아버지의 인연",
      offer: "자네가 이 건물 주인인가? …\n(거참, 죽은 지 애비를 쏙 빼닮았구만…)",
      /* 2026-12-29 현민 님 — "이장면만 대사창 색이 다른데 전 대사창이랑 이미지랑 색 맞춰주고
         대사 창 두개로 나눠줘": 네 줄을 한 창에 넣지 않고 2줄씩 두 창([다음] → [계속])으로 나눈다.
         wreath: true 인 장면은 guide.js renderStory 가 is-wreath 를 켜고, guide.css 가
         앞 대사창(.gd-card · 한지 베이지)과 같은 색 · 테두리 · 버튼으로 그린다. */
      scenes: [
        {
          title: "아버지의 인연",
          wreath: true,
          button: "다음",
          lines: [
            { who: "주인공", text: "어르신, 이 돈은 받을 수 없습니다. 찾아오신 것만으로도 감사드릴 따름입니다." },
            { who: "남화노선", text: "자네 아버지께 빚이 있어. 그걸 갚으려는 게야. 부조라고 생각하고 여기 넣어 두겠네." },
          ],
        },
        {
          title: "아버지의 인연",
          wreath: true,
          button: "계속",
          lines: [
            { who: "주인공", text: "어르신… (방문객 이름을 읽는다.)" },
            { who: "남화노선", text: "그래, 필요한 거 있으면 언제든 찾아오게. (명함을 건넨다.)" },
          ],
        },
      ],
    },
    /* 2027-01-01 현민 님 — 옥상 '건물주 사무실' 첫 진입 장면 '낯선 방문객'을 세 페이지로 다시 짰다.
       제안 화자는 장각 그대로, 1페이지는 조조·주인공(문을 두드리는 상황), 2페이지는 장각·주인공(인사와 방문),
       3페이지는 장각이 떠나고 조조가 의심하는 장면. 페이지마다 큰 인물 그림·배지는 그 페이지의 char 를 따르고,
       줄 얼굴 아이콘은 줄의 who 를 따른다(장각·조조·주인공 각자의 그림).
       2027-01-01 현민 님 — "낯선 방문객" 3페이지 뒤에 이어지던 노식 '첫걸음 길잡이' 컷(office 2컷, 옥상이 마지막
       남은 지점이면 작별 인사까지 3컷)을 없앴다. afterStory:"close" 로 3페이지 [계속] 뒤 대사창을 닫아
       곧바로 옥탑방 사무실 화면으로 돌아간다. */
    office: {
      char: "장각",
      title: "낯선 방문객",
      afterStory: "close",
      offer: "안녕하세요. 아버님 직장 동료 장각입니다. 잠시 인사드리러 찾아왔습니다.",
      scenes: [
        {
          char: "조조",
          title: "낯선 방문객",
          button: "다음",
          lines: [
            { who: "조조", text: "누가 찾아오셨는데?" },
            { who: "주인공", text: "이 시간에 누가 찾아왔지?" },
          ],
        },
        {
          char: "장각",
          title: "낯선 방문객",
          button: "다음",
          lines: [
            { who: "장각", text: "안녕하세요. 아버님 직장 동료 장각이라고 합니다." },
            { who: "주인공", text: "안녕하세요. (공손하게 인사한다)" },
            { who: "장각", text: "아버님 옛 사무실이죠? 잠시 둘러봐도 될까요?" },
            { who: "주인공", text: "지금은 정리가 안 돼 있어서요." },
          ],
        },
        {
          char: "조조",
          title: "낯선 방문객",
          button: "계속",
          lines: [
            { who: "장각", text: "아, 죄송해요. 제가 무례를 범했네요. 다음에 다시 찾아오겠습니다. (장각이 떠난다)" },
            { who: "조조", text: "저 사람 남화그룹 사장 아니야? 사람이 겸손하긴 한데 뭔가 찝찝한데. 뭐 찾으러 온 거 아니야?" },
          ],
        },
      ],
    },
    /* 첫 매장 개업 — 2026-12-19 개편(현민 님): 오픈 장면 → 채용공고 장면.
       "오픈 장면 -> 채용공고 하는장면 -> 노식 등장하는 장면 노식 채용 후 점장 자리 앉히고 서하 등장하는장면"
       · 이 항목은 '오픈 + 구인 공고' 장면까지이며, scenes 를 [계속]으로 하나씩 넘기면 노식의
         LINES.open 이 이어진다. 2026-12-29 — 그 뒤에 이어지던 openManager(첫 점장 면접) 장면은 삭제.
       · 2026-12-19 — 무료 합류·자동 배치는 없다(2장 점장 채용·배치에서 플레이어가 모신다).
       · 2026-12-20 — 이 장면의 화자도 남화노선에서 노식으로 바꿨다(남화노선 등장 3회 제한). */
    open: {
      char: "노식",
      title: "첫 매장의 문",
      offer: "안녕하세요 구인 보고 연락드렸습니다.\n노식이라고 합니다.\n여기 이력서.",
      scenes: [
        {
          title: "가게 문을 열다",
          art: "assets/story/open-grand-opening.webp?v=wreath-1230",
          lines: [
            "새 간판에 불이 들어오고, 첫 매장의 문이 활짝 열렸다.",
            "아버지의 건물에 내 가게가 처음으로 자리를 잡았다. 꽃바구니가 문 옆에 서 있다.",
            "사장은 문 앞에 서서 한참을 그 모습을 바라보았다.",
          ],
        },
        {
          title: "구인 공고",
          art: "assets/story/open-job-post.webp?v=fix-1220",
          lines: [
            "인터넷에 구인 공고를 올렸다. 점장 한 명, 알바 한 명.",
            "먼저 점장 자리부터 채워야 한다. 공고를 올리자마자 전화가 걸려 왔다.",
          ],
        },
      ],
    },
    /* 2026-12-29 현민 님 — "이장면 삭제해줘": 노식 '첫 점장 면접' 장면은 화면에 띄우지 않는다(삭제).
       이 기록(openManager)은 s1-2 '첫번째 점장' 완료 조건·nosikOpenStoryReady 가 보는
       guide.seen.openManager 플래그의 원본으로만 남긴다 — offer·art·afterStory 는 거뒀고
       제안·호출·지난 영상(pastFilms · films.html) 경로도 모두 뺐다.
       (offered·scheduled 되지 않으므로 openOffer·renderStory 로 들어오는 길이 없다.) */
    openManager: {
      char: "노식", title: "첫 점장 면접",
      archiveOnly: true,
      lines: [
        {who:"노식", text:"인터넷으로 구인 공고 보고 연락드립니다."},
        "이력서를 읽고 노식에게 다시 전화를 걸었다.",
        {who:"노식", text:"네, 제 이력서 잘 보셨나요? 경력이 많습니다."},
        {who:"주인공", text:"지금 바로 면접 보러 오시죠."},
        "잠시 후 노식이 매장으로 들어왔다."
      ]
    },
    openSeoha: {
      char: "서하", title: "첫 알바 지원",
      art: "assets/story/films/seoha-apply.webp",
      /* 2026-12-21 (story-1221c) — 노식 점장 배치 → 직원 뽑기 코인 → 첫 직원 뽑기 확정으로
         서하가 나온 직후에 재생된다(예전: 노식 배치 직후 자동 · 무료 합류 → 그 자동을 거두었다). */
      lines: [
        "노식의 말대로 직원 뽑기를 돌리자, 서하가 매장으로 달려왔다.",
        {who:"서하", text:"직원 구한다고 들었어요!"},
        {who:"서하", text:"여기 이력서입니다."},
        {who:"서하", text:"잘 부탁드립니다!"}
      ]
    },
    lot: {
      /* 2026-12-24 현민 님 — 첫 부지 매입은 4장 '옆 부지 매입'에서 일어난다. 4장은 노식이 안내자이고
         장보(장각 쪽 적대 인물)는 4장에 나오면 안 된다 → 이 지점 장면도 노식이 말한다(POINT_SPEAKER.lot 과 같게).
         옛 장보 대사 '땅은 아직 회사가 더 많습니다'는 노식 말투의 응원 한마디로 바꿨다.
         2027-01-01 현민 님 — 이 장면('옆 땅과 옛 창고')만 화자·초상화를 노식 → 조조로 바꾸고
         아버지가 갖고 싶어 하셨던 땅이라는 이야기를 네 줄로 새로 쓴다(위쪽 큰 인물 그림도 char 를 따라 조조). */
      char: "조조",
      title: "옆 땅과 옛 창고",
      offer: "사장님, 옆 땅을 넓히셨군요. 이 땅에 얽힌 이야기부터 해 두시죠.",
      lines: [
        { who: "조조", text: "매장 옆에 싸게 나온 땅 좋은 가격에 잘 구매했어. 축하해, 이제 땅부자구나." },
        { who: "주인공", text: "어, 조조야 고마워." },
        { who: "주인공", text: "이 땅 사실 아버님이 생전에 갖고 싶어 하셨던 땅이야." },
        { who: "조조", text: "힘내! 아버님도 기뻐하실 거야." },
      ],
    },
    hire: {
      char: "장량",
      title: "맞지 않는 숫자",
      offer: "숫자 이야기부터 해 두죠. 나중에 후회하지 않게요.",
      lines: [
        { who: "장량", text: "첫 직원 면접, 수고 많으십니다." },
        { who: "주인공", text: "장부에 무슨 문제라도?" },
        { who: "장량", text: "몇 년째 숫자가 안 맞더군요." },
      ],
    },
  };

  /* ---------- 남화노선 전화 장면 — 2026-12-21 현민 님 확정 대사 ----------
     '아버지의 인연' 스토리 장면이 끝나고 퀘스트로 돌아가기 직전에 이어진다.
     · 대사는 현민 님이 직접 구술·승인한 지시문 1줄 + 대사 4줄이 전부다(추가 대사 금지).
     · 화면에는 주인공 한 명만 세우고 남화노선은 세우지 않는다 — 남화노선 대사는
       수화기 아이콘 + '남화노선 · 통화 중' + '수화기 너머 목소리'로 구분한다.
     · 네 줄은 한 카드에 한 번에 보여 준다(한 줄씩 넘기지 않음).
     · [확인 · 퀘스트로] → 닫고 1장 스토리 제안(퀘스트/스토리 흐름)으로 이어 간다. */
  var PHONE_SCENE = {
    kicker: "스토리 · 남화노선",
    title: "남화노선에게 전화",
    direction: "주인공이 남화노선에게 전화를 건다.",
    lines: [
      { who: "주인공", text: "어르신, 저 주인공입니다. 잠깐 통화 괜찮으실까요?" },
      { who: "남화노선", text: "어쩐 일인가?", phone: true },
      { who: "주인공", text: "아버지한테 건물을 받았는데, 어떻게 운영해야 할지 모르겠습니다." },
      { who: "남화노선", text: "그랬군. 알겠네, 내가 기본은 짚어 주지.", phone: true },
    ],
    button: "확인 · 퀘스트로",
  };
  /* 수화기 아이콘 — 말풍선 배지·주인공 옆 통화 표시에 같이 쓴다. */
  var PHONE_ICON = '<svg class="gd-phone-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.2 1.2.4 2.5.6 3.8.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.6.6 3.8.1.4 0 .8-.2 1.1l-2.3 1.9Z"/></svg>';

  /* ---------- 스토리 인물 정보 ----------
     새 그림은 만들지 않는다(2026-12-18 현민 님).
     · 남화노선: 기존 전신(투명, assets/guide) + 명패 사진 + SD.
     · 장각·장보·장량: characters.js 에 이미 있는 전신(assets/full)·초상(assets/…)·SD(assets/sd)
       를 그대로 쓴다. 전신은 배경이 있는 3:4 그림이라 대화창에서 액자 틀로 세운다(framed).
     · 서하: 그림이 없다 — 남화노선 그림을 빌려 쓰지 않고 이니셜 실루엣으로 세운다.
     note 는 characters.js 직책과 별개로 스토리 설명 한 줄. */
  var STORY_CHARS = {
    "남화노선": {
      name: GUIDE_NAME, note: GUIDE_NOTE,
      figure: FIGURE_SRC, photo: FACE_SRC, sd: SD_SRC, framed: false, initial: "남",
      offer: "이야기가 하나 있네. 잠깐 듣게.",
    },
    /* 2027-01-01 — 새 게임 시작 버튼 가이드 투어(5컷)를 안내하는 하진. characters.js 에는 넣지 않는다
       (뽑기·채용·도감에 섞이지 않게 STORY_CHARS 에만 둔다 — 가이드 전용). */
    "하진": {
      name: "하진", note: "건물 안내 · 첫걸음 도우미",
      figure: "assets/guide/하진.webp", photo: "assets/guide/하진_얼굴.webp", sd: "assets/guide/하진_얼굴.webp",
      framed: false, initial: "하",
      offer: "",
    },
    "장각": {
      name: "장각", note: "남화 막걸리 사장",
      figure: "assets/full/장각.webp", photo: "assets/장각.webp", sd: "assets/sd/장각.webp",
      framed: true, initial: "장",
      offer: "다음 이야기를 들려드리겠습니다. 잠시 시간을 내 주시죠.",
    },
    "서하": {
      name: "서하", note: "학생 · 첫 매장 알바",
      figure: "assets/full/서하.webp", photo: "assets/서하.webp", sd: "assets/sd/서하.webp",
      framed: true, initial: "서",
      /* 2026-12-24 — 서하가 안내하는 장(3장·8장)은 offerChapter 가 제안 화면 없이 바로 장면을 연다.
         첫 알바 지원 때의 이 한 줄은 서하가 이미 매장에서 일하는 뒤라 장 제안 화면에 다시 쓰지 않는다. */
      offer: "있잖아, 이 가게에서 일하게 해 줄래? 첫 알바로.",
    },
    "노식": {
      name: "노식", note: "전직 인사 컨설팅 대표 · 채용과 직원 교육",
      figure: "assets/full/노식.webp", photo: "assets/노식.webp", sd: "assets/sd/노식.webp",
      framed: true, initial: "노",
      offer: "사장님, 직원도 많아졌으니 직원 내부 사규부터 만들죠. 새로 온 직원들은 제가 교육하겠습니다.",
    },
    "장보": {
      name: "장보", note: "남화 막걸리 영업·현장 관리 이사",
      figure: "assets/full/장보.webp", photo: "assets/장보.webp", sd: "assets/sd/장보.webp",
      framed: true, initial: "장",
      offer: "다음 단계 이야기가 있습니다. 지금 들으시겠습니까?",
    },
    "장량": {
      name: "장량", note: "남화 막걸리 자금·회계 이사",
      figure: "assets/full/장량.webp", photo: "assets/장량.webp", sd: "assets/sd/장량.webp",
      framed: true, initial: "장",
      offer: "다음 이야기, 숫자처럼 차근차근 짚어 드리죠.",
    },
    "황보숭": {
      name: "황보숭", note: "남화 막걸리 인사과장 · 아버지의 옛 직원",
      figure: "assets/full/황보숭.webp", photo: "assets/황보숭.webp", sd: "assets/sd/황보숭.webp",
      framed: true, initial: "황",
      offer: "사장님, 아버지의 계약서부터 펴 보시죠. 날짜가 서로 맞지 않습니다.",
    },
    "조조": {
      name: "조조", note: "고등학교 동창 · 텃밭에서 만난 재무·투자 조력자",
      figure: "assets/full/조조.webp", photo: "assets/조조.webp", sd: "assets/sd/조조.webp",
      framed: true, initial: "조",
      offer: "사장님, 돈은 거짓말을 못 합니다. 이사회 준비를 시작하시죠.",
    },
    /* 2026-12-22 — 2장 s2-2 '성남 모란' 1회 대화(quest-story.js BEATS.estateMoran)의 화자
       "부동산 직원". 전용 자산은 없고 부동산 • 지도 화면의 '부동산 주인'과 같은 공인중개사
       정약용 그림(assets/citizens-extra/정약용.webp, 768×1024 · SD assets/sd-citizens-extra/정약용.webp)을
       쓴다. 배경이 있는 3:4 초상이라 다른 스토리 인물처럼 액자 틀(framed)로 세운다. */
    "부동산 직원": {
      name: "부동산 직원", note: "공인중개사 · 다산 부동산",
      figure: "assets/citizens-extra/정약용.webp", photo: "assets/citizens-extra/정약용.webp",
      sd: "assets/sd-citizens-extra/정약용.webp",
      framed: true, initial: "부",
      offer: "아버님 명의로 남은 땅과 건물 이야기, 들어 보시겠습니까?",
    },
    /* 2026-12-25 현민 님 — 다산 부동산 대사(2장 s2-2)에서 이름을 밝힌 뒤("혹시 … 아니세요?"부터)의
       화자 표시. "부동산 직원"과 같은 정약용 그림을 쓴다. */
    "정약용": {
      name: "정약용", note: "공인중개사 · 다산 부동산",
      figure: "assets/citizens-extra/정약용.webp", photo: "assets/citizens-extra/정약용.webp",
      sd: "assets/sd-citizens-extra/정약용.webp",
      framed: true, initial: "정",
      offer: "아버님 명의로 남은 땅과 건물 이야기, 들어 보시겠습니까?",
    },
    /* 2026-12-20 — 12장 예고 초선(옆 가게 사장)과 시즌 2 예고 동탁·여포.
       세 사람 모두 characters.js 에 전신(assets/full)·초상(assets/)·SD(assets/sd)가 있어
       그 그림을 그대로 쓴다. 초선은 12장 예고·서브서브, 동탁·여포는 시즌 2 예고 2컷에서 선다. */
    "초선": {
      name: "초선", note: "옆 가게 사장 · 예전 필라테스 사장",
      figure: "assets/full/초선.webp", photo: "assets/초선.webp", sd: "assets/sd/초선.webp",
      framed: true, initial: "초",
      offer: "사장님, 여기 가게 입주 신청하러 왔어요.",
    },
    "동탁": {
      name: "동탁", note: "중국계 대형 광고 기업 회장",
      figure: "assets/full/동탁.webp", photo: "assets/동탁.webp", sd: "assets/sd/동탁.webp",
      framed: true, initial: "동",
      offer: "남화유통은 이제 우리가 가져간다.",
    },
    "여포": {
      name: "여포", note: "중국계 대형 광고 기업 사장 · 예전 종합격투기 선수",
      figure: "assets/full/여포.webp", photo: "assets/여포.webp", sd: "assets/sd/여포.webp",
      framed: true, initial: "여",
      offer: "사장 여포. 판을 뒤집으러 왔습니다.",
    },
  };

  /* ---------- 대사 — 고칠 곳은 여기 한 곳 ----------
     contract 만 남화노선(회장님 말투·하게체) — 초반 인사 한 번뿐이다.
     office·open·lot·managerDraw·hire 는 1장 조력자 노식(정중한 존댓말)가 말한다(2026-12-20). */
  var LINES = {
    contract: [
      "땅 꺼지겠네, 자네 한숨 소리에. 지나가다 무슨 일인가 하고 궁금해서… 무슨 걱정이라도 있나?",
      { who: "주인공", text: "아닙니다, 어르신. 죄송합니다." },
      "너무 걱정 말게. 아버지 빈소가 이쪽인가? 잠시 인사나 드리고 오겠네.",
    ],
    /* 2027-01-01 현민 님 — 옥상 내 사무실 첫 진입 노식 '첫걸음 길잡이' 컷 제거로 office 대사 2줄을 비웠다.
       ("사장실은 넓을 필요 없습니다…" · "빈 층부터 채우시죠…") 빈 배열이라 beginGuideLines 가 열지 않는다. */
    office: [],
    /* 2026-12-30 (c2-1230 · 현민 님 "2/2만 5화 수락 카드 전으로, 1/2은 두고") — 원래 이 자리의 두 줄 중
       1번째 줄만 남긴다(1/1 · 숫자 표시 없음). 2번째 줄은 LINES.openHands 로 옮겨
       1장 5화 s1-9 '일잘하는 직원 뽑기 너무 어려워' 수락 카드 직전에 한 줄로 띄운다. */
    open: [
      "사장님 앞으로 잘부탁드립니다.",
    ],
    openHands: [
      "손이 많이 가네요 이제 시작 이니까요 직원이 한명더 있으면 더 빨리 할수 있을거 같습니다.",
    ],
    lot: [
      /* 2026-12-31 현민 님 — 부동산 화면 위 '첫걸음 길잡이' 노식 대사 2줄을 사용자 원문 그대로 바꿨다. */
      "우리가게 규모도 점점 커져 가네요",
      "사장님 여긴 교통도 사람도 적당해서 이정도 규모로 손실없이 운영하기에 적당할 거 같습니다.",
    ],
    managerDraw: [
      "사람을 너무 많이 거느리면 그만큼 소비도 따릅니다.",
      "쓰든 안 쓰든 직원 월급은 계속 나가니, 그 점은 유의하십시오.",
    ],
    /* 2026-12-24 현민 님 — 부점장(첫 점장) 뽑기 뒤 노식 장면을 1페이지로 줄임.
       본문 한 줄 + 다른 색 도움말 한 줄(help). */
    hire: [
      { text: "당연히 직원이 많을수록 월급이 더 많이 나가니 유의하세요.",
        help: "도움말) 배치하지 않은 직원도 매달 월급이 나갑니다" },
    ],
    /* 2026-12-21 (story-1221c) — 1장 완료 뒤 짧은 대사(quest-story claim 이 대기열에 넣는다).
       · s1-8 노식 점장 배치 완료 → 노식: 알바생 한 명이 필요할 것 같네요.
       2026-12-25 현민 님 — s1-10 서하 알바 배치 완료 뒤 '스토리 대사'(seohaPlaced: "열심히 하겠습니다!
       잘 부탁드려요, 사장님!") 는 어디에도 띄우지 않고 지웠다. 대기열에 남아 있는 옛 저장본도 건너뛴다. */
    nosikAlbaAsk: [
      "점장 자리를 맡았으니, 이제 매장을 돌릴 사람이 필요하겠네요.",
      "알바생 한 명이 필요할 것 같네요.",
    ],
    /* 2026-12-24 현민 님 — s1-9 '직원 이라쓰고 가족이라 읽는다' 완료 뒤 서하가 나와 하는 첫 인사. */
    seohaGreet: [
      "사장님 안녕하세요 서하라고 합니다 앞으로 잘부탁드려요",
    ],
  };

  /* 마지막 지점에서만 덧붙는 작별 인사 — 초반 구간이 여기서 끝난다.
     2026-12-20 — 마지막 지점의 길잡이(노식)가 말한다.
     2027-01-01 현민 님 — 마지막 컷("돈이 급해도, 이 건물에 건 이름은 팔지 마십시오. …그럼, 잘해 보십시오.")이
     노식이 떠나는 것처럼 들린다며 그 컷 자체를 뺐다. 그래서 작별 인사는 이 한 줄뿐이고,
     마지막 지점 대사는 3컷(1/3~3/3)으로 끝난다. */
  var CLOSING = [
    "제가 드릴 말씀은 여기까지입니다. 이제는 사장님 몫이죠.",
  ];

  /* ---------- 흑화 대사 — 반전 뒤에만 쓰는 말 ----------
     노션 「메인 게임 시나리오」 5·6장의 확정 흐름과 대사 초안을 여기에 옮겼다.
     흑화 전에는 화면·대사·도감 어디에도 안 나온다.
     story.js 가 setDark(true) 를 부르면 show(key) 가 이 대사를 고른다.
     2026-12-20 — 남화노선 등장 3회 제한으로 지점 흑화 대사(contract·office·open·lot·
     managerDraw·hire)는 거뒀다. 남화노선 흑화 대사는 11장 3,000만 원 반환(returnMoney)과
     12장 이사회(takeover)에만 남는다. 지점에 다시 닿아도 길잡이(노식)가 나온다. */
  var DARK_LINES = {
    /* 반전 장면 — 아버지의 유품 세 가지를 다 모은 뒤 */
    reversal: [
      "결국 알게 되었군.",
      "……어디까지 알아낸 건가?",
      "그래. 자네도 결국 아버지를 닮았군. 그렇다면 어디 한번 해보게.",
    ],
    /* 3,000만 원을 돌려주는 장면 — 채무 상환이 아니라 관계 단절 */
    returnMoney: [
      "갑자기 이게 무슨 짓인가? 갚지 않아도 된다고 했을 텐데.",
      "이 돈이 어떤 마음으로 주신 돈인지 이제 알겠습니다.",
      "……그 돈으로 내 회사를 사겠다는 건가. 제법인데.",
    ],
    /* 회사를 장악해 들어올 때 */
    takeover: [
      "자네가 감히 내 자리를 넘보려는 건가?",
      "내가 만든 판일세. 자네 아버지도 여기서 끝났지.",
    ],
  };

  /* ---------- 인물 정보 만들기 ---------- */

  function findCharacter(name) {
    if (typeof CHARACTERS === "undefined" || !Array.isArray(CHARACTERS)) return null;
    for (var i = 0; i < CHARACTERS.length; i += 1) {
      if (CHARACTERS[i] && CHARACTERS[i].name === name) return CHARACTERS[i];
    }
    return null;
  }

  function guideInfo(on) {
    var darkNow = typeof on === "boolean" ? on : false;
    return {
      name: GUIDE_NAME,
      note: darkNow ? GUIDE_NOTE_DARK : GUIDE_NOTE,
      offer: darkNow ? GUIDE_OFFER_DARK : GUIDE_OFFER,
      figure: darkNow ? FIGURE_DARK_SRC : FIGURE_SRC,
      photo: darkNow ? FACE_DARK_SRC : FACE_SRC,
      sd: darkNow ? SD_DARK_SRC : SD_SRC,
      framed: false,
      initial: "남",
      isGuide: true,
    };
  }

  /* 2026-12-20 — 서하의 직업 '학생'은 새 9장(배신의 진실)에서 공개된다. 9장 전에는 명패 한 줄에서 '학생'을 가린다. */
  function storyCharNote(name, note, business) {
    if (name !== "서하") return note;
    var chapter = Math.floor(Number(business && business.story && business.story.chapter) || 1);
    if (chapter >= 10) return note;
    return "첫 매장 알바";
  }

  /* 스토리 인물 한 명의 그림 경로 — characters.js 에 그림이 있는 인물만 쓰고,
     그림이 없는 인물(placeholder)은 경로를 비워 이니셜 실루엣으로 세운다. */
  function storyCharInfo(name, business) {
    var base = STORY_CHARS[name];
    if (!base) return guideInfo(false);
    var info = {
      name: base.name,
      note: storyCharNote(name, base.note, business),
      figure: base.figure || "",
      photo: base.photo || "",
      sd: base.sd || "",
      framed: Boolean(base.framed),
      initial: base.initial || String(base.name || "").slice(0, 1),
      offer: base.offer || "",
      isGuide: false,
    };
    var person = findCharacter(name);
    if (person) {
      if (!info.note && person.role) info.note = person.role;
      if (person.placeholder || !(person.portrait || person.portraitImage)) {
        info.figure = "";
        info.photo = "";
        info.sd = "";
      } else {
        info.photo = person.portraitImage || ("assets/" + encodeURIComponent(name) + ".webp");
        info.sd = person.sdImage || ("assets/sd/" + encodeURIComponent(name) + ".webp");
        info.figure = base.figure || ("assets/full/" + encodeURIComponent(name) + ".webp");
      }
    }
    return info;
  }

  /* ---------- 스토리 퀘스트 장 정보 — quest-story.js 의 CHAPTERS 재사용 ---------- */
  function chapterPresentation(n, business) {
    var qs = window.SGBQuestStory;
    if (!qs || typeof qs.presentation !== "function") return null;
    try { return qs.presentation(n, business); } catch (error) { return null; }
  }
  /* 2026-12-25 현민 님 — 한 장면을 여러 창(pages)으로 나눈 장은 presentation().scenePages 목록을 그대로 넘긴다.
     (3장 '건물의 부활': 1·2번 창 [다음] → 3번 창 하윤 디저트 홍보 그림 [계속]) 없으면 예전처럼 한 장면. */
  function chapterSceneList(pres) {
    if (pres && Array.isArray(pres.scenePages) && pres.scenePages.length) return pres.scenePages;
    return pres && pres.scene ? [pres.scene] : [];
  }

  /* ---------- 저장본 ---------- */

  /* 예전 저장본의 짐작 — 이미 지나온 지점은 본 것으로 친다.
     (개업한 층이 있으면 계약·사무실·개업까지, 부지가 있으면 부지까지, 직원이 있으면 채용까지) */
  function inferSeen(business) {
    var seen = {};
    var floors = business && Array.isArray(business.floors) ? business.floors : [];
    var lots = business && Array.isArray(business.lots) ? business.lots : [];
    var employees = business && Array.isArray(business.employees) ? business.employees : [];
    var staffCount = business && Number(business.staffCount) > 0;
    var opened = floors.some(function (floor) { return Boolean(floor && floor.shop); });
    var grew = opened || lots.some(Boolean) || employees.length > 0 || staffCount;
    if (grew) {
      seen.contract = true;
      seen.office = true;
    }
    if (opened) seen.open = true;
    if (lots.some(Boolean)) seen.lot = true;
    if (employees.length > 0 || staffCount) seen.hire = true;
    return seen;
  }

  /* business.guide — 2026-12-15 모양 { seen, done } 을 그대로 두고,
     2026-12-18 에 deferred(미뤄 둔 스토리)·chapters(인물이 이미 준 장) 두 칸을 더했다.
     없으면 빈 값으로 채운다(기존 저장본 호환). */
  function guideStateOf(business) {
    var raw = business && business.guide;
    var saved = raw && typeof raw === "object" && raw.seen && typeof raw.seen === "object" ? raw.seen : null;
    var seen = saved ? saved : inferSeen(business);
    var allSeen = POINTS.every(function (key) { return Boolean(seen[key]); });
    var deferred = raw && raw.deferred && typeof raw.deferred === "object" ? raw.deferred : {};
    var chapters = raw && raw.chapters && typeof raw.chapters === "object" ? raw.chapters : {};
    return {
      seen: seen,
      done: Boolean(raw && raw.done) || allSeen,
      legacy: !saved,
      deferred: deferred,
      chapters: chapters,
    };
  }

  /* 2026-12-21 (#51452·#51465) — 첫 매장 개업 직후에 노식의 '첫 매장을 여셨군요' 제안과
     '가게 문을 열다' 장면이 먼저 뜨지 않게, 점장 뽑기 뒤로 미룬다.
     · 점장 코인으로 노식을 뽑았거나(nosikCoinDraw), 이미 노식이 내 직원/점장이면 통과.
     · 코인으로 뽑은 경우에는 openManager 를 본 뒤(2026-12-29 — 면접 장면은 삭제, 노식을 뽑은 직후
       startNosikCoinFilm 이 seen.openManager 를 남긴다)에만 연다.
     · 매장(개업한 층)이 있어야 '가게 문을 열다' 장면을 연다. */
  function nosikOpenStoryReady(business) {
    if (!business) return false;
    var story = business.story || {};
    var floors = Array.isArray(business.floors) ? business.floors : [];
    var opened = floors.some(function (floor) { return Boolean(floor && floor.shop); });
    if (!opened) return false;
    var employees = Array.isArray(business.employees) ? business.employees : [];
    var drawn = story.nosikCoinDraw === true
      || employees.indexOf("노식") >= 0
      || Boolean(story.earlyJoin && story.earlyJoin.wonsu)
      || (Array.isArray(story.cleared) && story.cleared.indexOf("s1-2") >= 0);
    if (!drawn) return false;
    if (story.nosikCoinDraw === true) {
      var state = guideStateOf(business);
      if (!state.seen.openManager) return false;
    }
    return true;
  }

  function createGuide(options) {
    var opts = options || {};
    var getBusiness = typeof opts.getBusiness === "function" ? opts.getBusiness : function () { return null; };
    var save = typeof opts.save === "function" ? opts.save : function () {};

    var dialog = null;
    var figureWrap = null;
    var figure = null;
    var figureFallback = null;
    var mourningFigure = null;
    /* 2026-12-26 현민 님 — 장례식 장면 '아버지의 인연' 상단 그림: 남화노선 스탠딩 대신 근조화환 단독 누끼. */
    var wreathFigure = null;
    var photoArt = null;
    var photoImg = null;
    var photoFallback = null;
    var photoSd = null;
    var photoTap = null;
    var photoBadge = null;
    var nameEl = null;
    var noteEl = null;
    var tagEl = null;
    var lineEl = null;
    var stepEl = null;
    var nextBtn = null;
    var cardEl = null;
    var footEl = null;
    var choiceBox = null;
    var questTopClose = null;
    var questCornerClose = null;
    var photoHero = null;
    var topAction = null;
    var dialogueAction = null;
    var paybackBox = null;
    var payNoteEl = null;
    var payBtn = null;
    var yesBtn = null;
    var laterBtn = null;
    var questBox = null;
    var storyEl = null;
    var storyArtWrap = null;
    var storyArtEl = null;
    var storyFilmBtn = null;
    var storyKickerEl = null;
    var storyTitleEl = null;
    var storyLinesEl = null;
    var storyGoBtn = null;
    /* 2026-12-21 — 남화노선 전화 장면 요소 */
    var phoneEl = null;
    var phoneLinesEl = null;
    var phoneNextBtn = null;
    var phoneHero = null;
    var phoneHeroStage = null;
    var chipEl = null;
    var chipWhoEl = null;

    var current = null;        /* { mode:"guide", key, lines, index } · { mode:"offer"|"story"|"quest"|"tour" } */
    /* 2027-01-01 — 하진 시작 버튼 가이드 투어(7컷) 상태 */
    var tour = null;           /* { index } — 투어 중일 때만 */
    var tourGlowEls = [];      /* 지금 컷에서 is-tour-glow 를 켠 대상 버튼들 */
    var tourEndedByFinish = false; /* 마지막 컷 [확인]으로 끝났을 때만 투어 뒤 안내(onTourFinish)를 부른다 */
    var pending = null;        /* { kind:"point", key, line } | { kind:"chapter", chapter, line } — 선택 대기 */
    var storyNext = null;      /* 스토리 장면이 끝난 뒤 갈 곳 { kind:"guide", key } | { kind:"chapter", chapter } | { kind:"close" } | { kind:"miniClose" } */
    var miniDone = null;       /* 미니 스토리 대화창이 진짜로 닫혔을 때 부를 함수(보상 지급·목록 갱신) */
    /* 2026-12-30 — 미니 스토리 대화를 '끝까지 마쳤다'는 표시. 마지막 창의 버튼([다음] 마지막 줄 · [닫기])을
       눌러 끝까지 진행했을 때만 켜지고, 대화 도중 취소(Esc·뒤로가기) 등으로 닫히면 켜지지 않는다.
       취소로 닫혔을 때는 miniDone(비트 기록·다음 화면 열기)을 부르지 않는다 — 2장 부동산 대화를 보지
       않았는데 [완료]가 뜨고 부동산 패널이 먼저 열리던 버그의 원인. */
    var miniArmed = false;
    var storyScenes = null;    /* 장면이 여럿인 스토리 { list, index, info } — [계속]마다 한 장씩 천천히 */
    var afterManagerTimer = 0; /* 노식 점장 배치 뒤 '쉬는 장면 → 서하'를 열기 위해 기다리는 타이머 */
    var afterManagerBlockedAt = 0; /* 다른 창·팝업이 떠 있던 마지막 시각 — 닫힌 뒤 500ms 여유를 잰다 */
    var pendingJoin = null;    /* 창이 닫힐 때 합류할 인물 { name, role:"part"|"manager" } — 서하·노식 (2026-12-18) */
    var nextAfterClose = null; /* 창이 닫힌 뒤 이어서 띄울 제안 { kind:"point", key } (노식 뽑기 뒤 'open' · 2026-12-29 openManager 삭제) */
    /* 2026-12-29 현민 님 — 1장 시작 화면을 다 본 뒤 이어 띄울 스토리 키(지금은 "contract" 하나).
       '아버지의 인연' 대사보다 1장 시작 화면('아버지의 유산')을 먼저 보여 주기 위해 endStory 의
       chapter 갈래가 이 값을 받아 대사 두 창을 이어 띄운다. */
    var afterChapterStory = "";
    var phase = null;          /* null | "offer" | "story" | "guide" | "quest" */
    var closeTimer = 0;        /* close() 가 예약한 지연 닫기 — 새 대사창이 열리면 취소한다 */
    var currentCharInfo = null;
    var sdView = false;
    var dark = false;          /* 흑화 전환 — story.js 의 setDark 가 바꾼다 */

    function isDarkNow() {
      if (dark) return true;
      try {
        if (window.SGBStory && typeof window.SGBStory.isNamhwaDark === "function") {
          return Boolean(window.SGBStory.isNamhwaDark());
        }
      } catch (error) { /* ignore */ }
      return false;
    }

    function isDialogShowing() {
      return Boolean(dialog && dialog.open && dialog.classList.contains("is-on"));
    }

    /* ---------- 화면 만들기 ---------- */
    function build() {
      if (dialog) return dialog;
      dialog = document.createElement("dialog");
      dialog.className = "gd-dialog";
      dialog.id = "guideDialog";
      dialog.setAttribute("aria-labelledby", "gdGuideName");

      var scene = document.createElement("div");
      scene.className = "gd-scene";

      /* 맨 위 작은 표식 — 어떤 단계인지 한눈에(첫걸음 길잡이 / 스토리 제안 / 스토리 장면 / 스토리 퀘스트). */
      tagEl = document.createElement("span");
      tagEl.className = "gd-tag";
      tagEl.textContent = "첫걸음 길잡이";
      scene.append(tagEl);

      var figureWrapNode = document.createElement("div");
      figureWrapNode.className = "gd-figure";
      figureWrap = figureWrapNode;
      figure = document.createElement("img");
      figure.src = FIGURE_SRC;
      figure.alt = GUIDE_NAME;
      figure.decoding = "async";
      figure.addEventListener("error", function () {
        if (figure.dataset.fallback === "1") return;
        figure.dataset.fallback = "1";
        if (currentCharInfo && !currentCharInfo.isGuide) showFigureFallback(currentCharInfo);
      });
      /* 2027-01-01 — 인물 그림(.gd-figure img)이 장면 그림보다 늦게 로드되면 그만큼 카드가 아래로 밀려
         is-story-tall 판정이 늦어질 수 있다(3장 '건물의 부활' 1페이지 간헐 6px 넘침).
         인물 그림 로드 뒤에도 카드 맞춤을 한 번 더 돈다. */
      figure.addEventListener("load", function () {
        if (figure.dataset.fallback === "1") return;
        scheduleStoryFit();
      });
      figureFallback = document.createElement("div");
      figureFallback.className = "gd-figure-fallback";
      figureFallback.hidden = true;
      figureFallback.innerHTML = '<svg viewBox="0 0 120 150" aria-hidden="true"><circle cx="60" cy="50" r="25"/><path d="M12 150c0-31 21-52 48-52s48 21 48 52z"/></svg><span class="gd-figure-initial"></span>';
      figureWrap.append(figure, figureFallback);
      var figures = document.createElement("div");
      figures.className = "gd-characters";
      mourningFigure = document.createElement("div");
      mourningFigure.className = "gd-funeral-avatar";
      mourningFigure.hidden = true;
      mourningFigure.setAttribute("role", "img");
      mourningFigure.setAttribute("aria-label", "상주 차림의 주인공");
      /* 2026-12-26 현민 님 — '아버지의 인연' 스토리 카드 위쪽 그림 = 근조화환 누끼(투명 webp). */
      wreathFigure = document.createElement("div");
      wreathFigure.className = "gd-wreath";
      wreathFigure.hidden = true;
      var wreathImg = document.createElement("img");
      wreathImg.src = "assets/story/funeral-wreath-1226.webp?v=wreath-1226";
      wreathImg.alt = "근조화환";
      wreathImg.decoding = "async";
      wreathFigure.append(wreathImg);
      /* 2026-12-21 — 전화 장면에서만 서는 주인공 한 명(전신). 남화노선은 세우지 않는다. */
      phoneHero = document.createElement("div");
      phoneHero.className = "gd-phone-hero";
      phoneHero.hidden = true;
      phoneHero.setAttribute("role", "img");
      phoneHero.setAttribute("aria-label", "남화노선에게 전화를 거는 주인공");
      phoneHeroStage = document.createElement("div");
      phoneHeroStage.className = "gd-phone-hero-stage";
      var phoneHeroBadge = document.createElement("span");
      phoneHeroBadge.className = "gd-phone-hero-badge";
      phoneHeroBadge.setAttribute("aria-hidden", "true");
      phoneHeroBadge.innerHTML = PHONE_ICON;
      var phoneHeroChip = document.createElement("span");
      phoneHeroChip.className = "gd-phone-hero-chip";
      phoneHeroChip.setAttribute("aria-hidden", "true");
      phoneHeroChip.textContent = "통화 중";
      phoneHero.append(phoneHeroStage, phoneHeroBadge, phoneHeroChip);
      figures.append(figureWrap, mourningFigure, wreathFigure, phoneHero);
      scene.append(figures);

      /* 스토리 장면 — 전신 그림 위에 얹는 반투명 내레이션 카드(서술체). */
      storyEl = document.createElement("div");
      storyEl.className = "gd-story";
      storyEl.hidden = true;
      var storyCard = document.createElement("div");
      storyCard.className = "gd-story-card";
      /* 2026-12-19 — 장면 그림(16:9 webp) — 제목 위에 보여 준다. 그림이 없는 장은 숨김(글만). */
      storyArtWrap = document.createElement("div");
      storyArtWrap.className = "gd-story-art";
      storyArtWrap.hidden = true;
      storyArtEl = document.createElement("img");
      storyArtEl.alt = "";
      storyArtEl.decoding = "async";
      storyArtEl.addEventListener("error", function () {
        /* 2026-12-22 — 포스터 파일이 아직 없는 완료 영상(3장 revival-1222)도 영상 오류 뒤 대사만 깔끔하게 보인다. */
        storyArtEl.dataset.broken = "1";
        if (!storyFilm) storyArtWrap.hidden = true;
      });
      /* 2027-01-01 — 장면 그림이 늦게 로드되면 그만큼 카드가 아래로 길어져 [다음] 단추·카드 끝이 화면 밖으로
         나갈 수 있다(3장 '건물의 부활' 1페이지 — 대사가 두 줄로 늘어난 경우). 그림 로드 뒤 카드 맞춤을 한 번 더 돈다. */
      storyArtEl.addEventListener("load", function () {
        if (storyArtEl.dataset.broken === "1") return;
        scheduleStoryFit();
      });
      storyArtWrap.append(storyArtEl);
      /* 2026-12-26 현민 님 — 5장 시작 장면(장각 실사 영상): 장면 카드의 [영상 보기] 버튼으로 mp4 를 직접 재생한다.
         (2026-12-24 "게임 중간 실사 동영상 자동 재생 제거" 규칙 유지 — 누를 때만 재생한다.) */
      storyFilmBtn = document.createElement("button");
      storyFilmBtn.type = "button";
      storyFilmBtn.className = "gd-story-film";
      storyFilmBtn.hidden = true;
      storyFilmBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        var filmSrc = storyFilmBtn.getAttribute("data-src") || "";
        if (!filmSrc || typeof window.SGBShowStoryFilm !== "function") return;
        window.SGBShowStoryFilm(storyFilmBtn.getAttribute("data-title") || "스토리 영상",
          storyFilmBtn.getAttribute("data-duration") || "", filmSrc);
      });
      storyKickerEl = document.createElement("span");
      storyKickerEl.className = "gd-story-kicker";
      storyKickerEl.textContent = "스토리";
      storyTitleEl = document.createElement("h2");
      storyTitleEl.className = "gd-story-title";
      storyLinesEl = document.createElement("div");
      storyLinesEl.className = "gd-story-lines";
      storyGoBtn = document.createElement("button");
      storyGoBtn.type = "button";
      storyGoBtn.className = "gd-story-next";
      storyGoBtn.textContent = "계속";
      storyGoBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        endStory();
      });
      storyCard.append(storyArtWrap, storyFilmBtn, storyKickerEl, storyTitleEl, storyLinesEl, storyGoBtn);
      storyEl.append(storyCard);
      scene.append(storyEl);

      /* 2026-12-21 — 남화노선 전화 장면 카드. 기존 스토리 카드(.gd-story-card)와 같은
         짙은 갈색·금빛 테두리 톤을 쓰고, 지시문 + 대사 4줄을 한 카드에 한 번에 보여 준다. */
      phoneEl = document.createElement("div");
      phoneEl.className = "gd-story gd-phone";
      phoneEl.hidden = true;
      phoneEl.setAttribute("role", "region");
      phoneEl.setAttribute("aria-label", "남화노선 전화 장면");
      var phoneCard = document.createElement("div");
      phoneCard.className = "gd-story-card gd-phone-card";
      var phoneKicker = document.createElement("span");
      phoneKicker.className = "gd-story-kicker";
      phoneKicker.textContent = PHONE_SCENE.kicker;
      var phoneTitle = document.createElement("h2");
      phoneTitle.className = "gd-story-title";
      phoneTitle.textContent = PHONE_SCENE.title;
      var phoneDir = document.createElement("p");
      phoneDir.className = "gd-phone-direction";
      phoneDir.textContent = PHONE_SCENE.direction;
      phoneLinesEl = document.createElement("div");
      phoneLinesEl.className = "gd-story-lines gd-phone-lines";
      phoneNextBtn = document.createElement("button");
      phoneNextBtn.type = "button";
      phoneNextBtn.className = "gd-story-next gd-phone-next";
      phoneNextBtn.textContent = PHONE_SCENE.button;
      phoneNextBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        endPhoneScene();
      });
      phoneCard.append(phoneKicker, phoneTitle, phoneDir, phoneLinesEl, phoneNextBtn);
      phoneEl.append(phoneCard);
      scene.append(phoneEl);

      cardEl = document.createElement("div");
      cardEl.className = "gd-card";

      var head = document.createElement("div");
      head.className = "gd-head";

      /* 명패 사진 — 직원 상태창과 같은 틀·같은 규칙. 누르면 SD, 다시 누르면 사진. */
      var photo = document.createElement("div");
      photo.className = "sst-photo gd-photo";
      photoArt = document.createElement("div");
      photoArt.className = "sst-photo-art";
      photoImg = document.createElement("img");
      photoImg.src = FIGURE_SRC;
      photoImg.alt = GUIDE_NAME + " 사진";
      photoImg.decoding = "async";
      photoFallback = document.createElement("span");
      photoFallback.className = "sst-photo-fallback";
      photoFallback.hidden = true;
      photoArt.append(photoImg, photoFallback);
      photoSd = document.createElement("img");
      photoSd.className = "sst-photo-sd";
      photoSd.src = SD_SRC;
      photoSd.alt = GUIDE_NAME + " SD 캐릭터";
      photoSd.decoding = "async";
      photoSd.hidden = true;
      photoTap = document.createElement("button");
      photoTap.type = "button";
      photoTap.className = "sst-photo-tap";
      photoTap.setAttribute("aria-pressed", "false");
      photoTap.setAttribute("aria-label", GUIDE_NAME + " SD 캐릭터 보기");
      photoBadge = document.createElement("span");
      photoBadge.className = "sst-photo-badge";
      photoBadge.textContent = "SD";
      photoTap.append(photoBadge);
      photoTap.addEventListener("click", toggleSd);
      /* 빈소 장면에서 주인공(상주) 차례에 액자에 띄우는 얼굴 — 기존 주인공 아바타(charSVG)를 재사용한다. */
      photoHero = document.createElement("div");
      photoHero.className = "gd-photo-hero";
      photoHero.hidden = true;
      photo.append(photoArt, photoSd, photoTap, photoHero);

      var idBox = document.createElement("div");
      idBox.className = "gd-id";
      nameEl = document.createElement("b");
      nameEl.className = "gd-name";
      nameEl.id = "gdGuideName";
      nameEl.textContent = GUIDE_NAME;
      noteEl = document.createElement("small");
      noteEl.className = "gd-note";
      noteEl.textContent = GUIDE_NOTE;
      idBox.append(nameEl, noteEl);
      head.append(photo, idBox);
      cardEl.append(head);

      lineEl = document.createElement("p");
      lineEl.className = "gd-line";
      lineEl.style.whiteSpace = "pre-line";
      lineEl.setAttribute("aria-live", "polite");
      cardEl.append(lineEl);

      /* 스토리 퀘스트 제시 — 장의 항목 목록(quest-story.js 의 CHAPTERS 재사용). */
      questBox = document.createElement("div");
      questBox.className = "gd-quest";
      questBox.hidden = true;
      cardEl.append(questBox);

      /* 선택 단계 전용 — '다음' 버튼 하나만 둔다(나중에 미루기 제거).
         2026-12-21 현민 님 "스토리 확인버튼 대사 우측 아래로 이동" · "이름을 다음으로"
         → 상단(topAction)이 아니라 대사 카드 안, 대사 줄 아래 우측에 둔다.
         가이드 대사의 '다음' 버튼(gd-foot)과 섞지 않는다: 이 단계에서는 gd-foot 을 숨긴다. */
      choiceBox = document.createElement("div");
      choiceBox.className = "gd-choice";
      choiceBox.hidden = true;
      yesBtn = document.createElement("button");
      yesBtn.type = "button";
      yesBtn.className = "gd-choice-btn gd-choice-yes";
      yesBtn.textContent = "다음";
      yesBtn.addEventListener("click", function (event) { event.stopPropagation(); acceptOffer(); });
      choiceBox.append(yesBtn);
      cardEl.append(choiceBox);
      topAction = document.createElement("div");
      topAction.className = "gd-top-action";
      questTopClose = document.createElement("button");
      questTopClose.type = "button";
      questTopClose.className = "gd-choice-btn gd-choice-yes";
      questTopClose.textContent = "닫기";
      questTopClose.hidden = true;
      questTopClose.addEventListener("click", function (event) { event.stopPropagation(); finishQuest(); });
      topAction.append(questTopClose);
      scene.append(topAction);

      /* 스토리 퀘스트 카드 우상단의 작은 '닫기' 글자 버튼 — 하단 닫기와 같은 동작.
         2026-12-21 현민 님 "닫기 버튼이 맨 밑에만 있거든. 위쪽에도…" → 아이콘이 아닌 작은 글자. */
      questCornerClose = document.createElement("button");
      questCornerClose.type = "button";
      questCornerClose.className = "gd-corner-close";
      questCornerClose.textContent = "닫기";
      questCornerClose.hidden = true;
      questCornerClose.setAttribute("aria-label", "스토리 퀘스트 카드 닫기");
      questCornerClose.addEventListener("click", function (event) { event.stopPropagation(); finishQuest(); });
      cardEl.append(questCornerClose);

      /* 돈을 내는 항목(11장 3,000만 원 반환) — 인물이 서서 직접 받는 자리(2026-12-18 현민 님). */
      paybackBox = document.createElement("div");
      paybackBox.className = "gd-payback";
      paybackBox.hidden = true;
      payNoteEl = document.createElement("small");
      payNoteEl.className = "gd-payback-note";
      payBtn = document.createElement("button");
      payBtn.type = "button";
      payBtn.className = "gd-choice-btn gd-choice-yes gd-payback-btn";
      payBtn.textContent = "반환";
      payBtn.addEventListener("click", function (event) { event.stopPropagation(); confirmPayback(); });
      paybackBox.append(payNoteEl, payBtn);
      cardEl.append(paybackBox);

      footEl = document.createElement("div");
      footEl.className = "gd-foot";
      stepEl = document.createElement("span");
      stepEl.className = "gd-step";
      nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "gd-next";
      nextBtn.textContent = "다음";
      nextBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        if (current && current.mode === "quest") { finishQuest(); return; }
        if (current && current.mode === "tour") { advanceTour(); return; }
        advance();
      });
      footEl.append(stepEl, nextBtn);
      cardEl.append(footEl);
      dialogueAction = document.createElement("div");
      dialogueAction.className = "gd-dialogue-action";
      cardEl.append(dialogueAction);

      scene.append(cardEl);
      dialog.append(scene);

      /* 배경·인물·카드 탭은 한 줄씩 진행하고, 버튼과 사진은 고유 동작만 처리한다.
         선택(offer)·퀘스트 제시(quest) 단계는 빈 곳을 눌러도 넘어가지 않는다 — 버튼으로만 고른다. */
      dialog.addEventListener("click", function (event) {
        event.stopPropagation();
        if (event.target.closest("button")) return;
        if (!current) return;
        if (current.mode === "story") { endStory(); return; }
        if (current.mode === "tour") { advanceTour(); return; }
        if (current.mode === "guide") advance();
      });
      dialog.addEventListener("cancel", function (event) {
        event.preventDefault();
        close();
      });
      dialog.addEventListener("close", function () {
        /* 2026-12-30 (c2-1230) — close 이벤트는 늦게(비동기로) 온다. 그 사이에 대사창을 다시 열어
           새 대화(예: 부동산 사장남 스토리 비트)를 띄웠다면, 이제 온 낡은 close 이벤트로 새 대화의
           current·miniDone 을 건드리지 않는다. */
        if (dialog.open) return;
        clearFilm();
        setFuneralScene(false);
        hidePhoneScene();
        current = null;
        pending = null;
        storyNext = null;
        storyScenes = null;
        afterChapterStory = "";
        phase = null;
        dialog.classList.remove("is-on");
        dialog.classList.remove("is-story");
        dialog.classList.remove("is-dialogue", "is-quest-accept");
        /* 2027-01-01 — 버튼 투어가 어떤 식으로든 닫히면(확인·Esc) 강조와 투어 모드를 거두고 메뉴 자동 접힘을 다시 켠다. */
        if (tour || dialog.classList.contains("is-tour")) {
          clearTourGlow();
          tour = null;
          dialog.classList.remove("is-tour");
          resumeTourMenus();
          if (tourEndedByFinish) {
            tourEndedByFinish = false;
            notifyTourFinish();
          }
        }
        /* 스토리로 합류(서하·노식) — 창이 닫힐 때 비용 0으로 들어간다. */
        flushJoin();
        refreshChip();
        /* 미니 스토리 대화창 — 닫힌 뒤에 보상 지급(readSubsub)과 목록 갱신을 이어서 부른다.
           2026-12-30 — 끝까지 마친(miniArmed) 경우에만 부른다. 중간에 취소로 닫으면 기록하지 않는다. */
        var finishedMini = miniArmed ? miniDone : null;
        miniArmed = false;
        miniDone = null;
        if (finishedMini && window.setTimeout) {
          window.setTimeout(function () { finishedMini(); }, 0);
        } else if (finishedMini) {
          finishedMini();
        }
        /* 창이 닫힌 뒤 이어서 띄울 제안(nextAfterClose)이 있으면 잠깐 뒤 같은 자리에서 띄운다. */
        var next = nextAfterClose;
        nextAfterClose = null;
        if (next && window.setTimeout) {
          window.setTimeout(function () { scheduleNextOffer(next, 0); }, 260);
        }
        /* 2026-12-25 현민 님 — 미뤄 둔 장각 '첫 개업' 장면을 닫으면 다음 장(3장) 제안을 이어서 연다. */
        var afterSceneChapter = pendingSceneNextChapter;
        pendingSceneNextChapter = 0;
        if (afterSceneChapter && window.setTimeout) {
          window.setTimeout(function () {
            if (isDialogShowing()) return;
            offerChapter(afterSceneChapter);
          }, 260);
        }
        /* 노식이 점장 자리에 앉은 뒤 아직 서하 장면을 안 봤으면 — 다른 창이 닫힌 지금 이어서 확인. */
        scheduleAfterManager(450);
      });

      document.body.append(dialog);
      applyDark();
      /* 2026-12-31 — 창 크기가 바뀌면(회전 등) 스토리 카드 넘침을 다시 잰다. */
      if (window.addEventListener) window.addEventListener("resize", function () { scheduleStoryFit(); });
      return dialog;
    }

    function showFigureFallback(info) {
      if (!figure || !figureFallback) return;
      figure.hidden = true;
      figureFallback.hidden = false;
      var initialEl = figureFallback.querySelector(".gd-figure-initial");
      if (initialEl) initialEl.textContent = info && (info.initial || info.name)
        ? (info.initial || String(info.name).slice(0, 1)) : "";
      if (figureWrap) {
        figureWrap.classList.remove("is-framed");
        figureWrap.classList.add("is-fallback");
      }
    }

    /* 인물 한 명을 명패·그림·카드에 세운다. 그림이 없으면 이니셜 실루엣(다른 그림을 빌리지 않는다). */
    function setCharacter(info) {
      currentCharInfo = info;
      if (!dialog) return;
      nameEl.textContent = info.name;
      noteEl.textContent = info.note || "";
      if (info.figure) {
        figure.hidden = false;
        figureFallback.hidden = true;
        figure.dataset.fallback = "0";
        figure.src = info.figure;
        figure.alt = info.name;
        figureWrap.classList.toggle("is-framed", Boolean(info.framed));
        figureWrap.classList.remove("is-fallback");
      } else {
        showFigureFallback(info);
      }
      if (info.photo) {
        photoImg.hidden = false;
        photoImg.src = info.photo;
        photoImg.alt = info.name + " 사진";
        photoFallback.hidden = true;
      } else {
        photoImg.hidden = true;
        photoFallback.hidden = false;
        photoFallback.textContent = info.initial || String(info.name || "").slice(0, 1);
      }
      if (info.sd) {
        photoSd.src = info.sd;
        photoSd.alt = info.name + " SD 캐릭터";
        photoTap.hidden = false;
        photoTap.disabled = false;
      } else {
        photoSd.hidden = true;
        photoTap.hidden = true;
        photoTap.disabled = true;
      }
      /* 사진↔SD 토글은 새 인물을 세울 때마다 사진 쪽으로 되돌린다. */
      sdView = false;
      photoArt.hidden = false;
      photoSd.hidden = true;
      var frame = photoTap.closest(".sst-photo");
      if (frame) frame.classList.remove("is-sd");
      photoTap.setAttribute("aria-pressed", "false");
      photoTap.setAttribute("aria-label", info.name + " SD 캐릭터 보기");
      photoBadge.textContent = "SD";
    }

    /* 흑화 그림·명패로 바꾼다 — 가이드(남화노선)가 서 있을 때만. */
    function applyDark() {
      var on = isDarkNow();
      if (dialog) dialog.classList.toggle("is-dark", on);
      if (!dialog) return;
      /* 지점 길잡이(노식)가 서 있는 대사 중에는 흑화 그림으로 바꾸지 않는다 — 가이드(남화노선)일 때만. */
      var showingGuide = !currentCharInfo || currentCharInfo.isGuide;
      if (phase === null || (phase === "guide" && showingGuide)) setCharacter(guideInfo(on));
    }

    function toggleSd() {
      if (!currentCharInfo || !currentCharInfo.sd) return;
      sdView = !sdView;
      photoArt.hidden = sdView;
      photoSd.hidden = !sdView;
      photoTap.closest(".sst-photo").classList.toggle("is-sd", sdView);
      photoTap.setAttribute("aria-pressed", String(sdView));
      photoTap.setAttribute("aria-label", currentCharInfo.name + (sdView ? " 원래 사진 보기" : " SD 캐릭터 보기"));
      photoBadge.textContent = sdView ? "사진" : "SD";
    }

    function openDialog() {
      /* close() 가 예약한 180ms 지연 닫기를 취소한다 — 그 사이 새 대사창(예: 11장 3,000만 원 반환 뒤
         흑화 대사)이 열리면 예약된 닫기 타이머가 방금 연 창까지 닫아 버리기 때문이다. */
      if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = 0; }
      if (!dialog.open) dialog.showModal();
      dialog.classList.add("is-on");
      /* 대사창이 떠 있는 동안에는 미뤄 둔 스토리 칩을 감춘다(뒤에서 겹쳐 보이지 않게). */
      refreshChip();
    }

    /* 계약 뒤 첫 만남에서만 저장된 아바타와 별도의 상주 차림을 보여 준다. */
    function setFuneralScene(active) {
      if (!mourningFigure) return;
      if (!active && dialog) dialog.classList.remove("is-wreath");
      if (!active && wreathFigure) wreathFigure.hidden = true;
      if (active && typeof opts.renderMourningProtagonist === "function" && mourningFigure.hidden) {
        try { opts.renderMourningProtagonist(mourningFigure); } catch (error) { mourningFigure.replaceChildren(); }
      }
      var show = !!active && !!mourningFigure.firstElementChild;
      mourningFigure.hidden = !show;
      dialog.classList.toggle("is-funeral", show);
      dialog.classList.remove("is-protagonist-speaking");
      if (photoHero) photoHero.hidden = true;
      if (!show) mourningFigure.replaceChildren();
    }

    function paintFuneralSpeaker(line) {
      var heroTurn = dialog.classList.contains("is-funeral") && !!line && line.who === "주인공";
      dialog.classList.toggle("is-protagonist-speaking", heroTurn);
      if (photoHero) {
        photoHero.hidden = !heroTurn;
        if (heroTurn && !photoHero.firstElementChild && typeof opts.getProtagonistFaceHtml === "function") {
          try { photoHero.innerHTML = opts.getProtagonistFaceHtml(); }
          catch (error) { photoHero.textContent = "주"; }
        }
      }
      if (!dialog.classList.contains("is-funeral") || !currentCharInfo) return;
      nameEl.textContent = heroTurn ? "주인공" : currentCharInfo.name;
      noteEl.textContent = heroTurn ? "상주" : (currentCharInfo.note || "");
    }

    function paintLine() {
      if (!current || current.mode !== "guide") return;
      var line = current.lines[current.index];
      if (current.key === "contract") paintFuneralSpeaker(line);
      if (line && typeof line === "object" && !line.who && (line.text || line.help)) {
        /* 2026-12-24 현민 님 — 본문 한 줄 + 그 아래 다른 색 도움말 한 줄(예: LINES.hire) */
        lineEl.replaceChildren();
        var lineMain = document.createElement("span");
        lineMain.className = "gd-line-main";
        lineMain.textContent = line.text || "";
        lineEl.append(lineMain);
        if (line.help) {
          var lineHelp = document.createElement("span");
          lineHelp.className = "gd-line-help";
          lineHelp.textContent = line.help;
          lineEl.append(lineHelp);
        }
      } else if (line && typeof line === "object" && line.who) {
        var speaker = document.createElement("strong");
        speaker.textContent = line.who + ": ";
        lineEl.replaceChildren(speaker, document.createTextNode(line.text || ""));
      } else {
        lineEl.textContent = line || "";
      }
      /* 2026-12-30 (c2-1230) — 말풍선 아래 진행 표시: 점(활성 세이지) + 'n / 전체'.
         점은 글자 없는 <i> 라서 .gd-step 의 textContent 는 예전처럼 '1 / 4' 그대로다.
         2026-12-30 (현민 님 "숫자는 빼주고") — 대사가 한 줄뿐이면(분리된 1/1 포함) 숫자·도트를
         감추고 비워 둔다(하단에는 [다음 ›] 만). 2줄 이상일 때만 '1 / 4' 와 도트를 보여 준다. */
      stepEl.replaceChildren();
      var lineTotal = current.lines.length;
      if (lineTotal > 1) {
        if (lineTotal <= 12) {
          for (var dpi = 0; dpi < lineTotal; dpi += 1) {
            var dpiDot = document.createElement("i");
            dpiDot.className = "gd-dot" + (dpi === current.index ? " on" : "");
            dpiDot.setAttribute("aria-hidden", "true");
            stepEl.append(dpiDot);
          }
        }
        stepEl.append(document.createTextNode((current.index + 1) + " / " + lineTotal));
      }
      /* 2026-12-21 현민 님 — 대사 창 마지막 줄 버튼도 '알겠습니다' 대신 '다음'으로 통일. */
      nextBtn.textContent = "다음";
    }

    function advance() {
      if (!current || current.mode !== "guide") return;
      if (current.index >= current.lines.length - 1) {
        var st = current.finalStory;
        if (st) {
          /* 2026-12-21 — '아버지의 인연' 이 끝나면 전화 장면으로 이어진다(아직 안 봤을 때만).
             2026-12-24 현민 님 — '남화노선에게 전화' 장면과 1장 '스토리 제안' 화면을 뺐다.
             '아버지의 인연' 장면이 끝나면 바로 1장 장면('아버지의 유산')으로 잇는다. */
          /* 2026-12-29 현민 님 — "시작 화면 나오고 대사 나오는걸로 / 1장 시작 / 후에":
             '아버지의 인연' 대사(두 창)를 바로 띄우지 않고, 1장 시작 화면(제 1장 타이틀 카드 →
             '아버지의 유산' 장면)을 먼저 띄운다. 그 장면 [계속] 뒤에 endStory 의 chapter 갈래가
             afterChapterStory = "contract" 를 받아 '아버지의 인연' 두 창을 이어 띄우고,
             그다음 '아버님 부조금 3,000만 원' 안내 → 1장 스토리 퀘스트 카드로 간다(대사 중복 없음). */
          var businessAfter = getBusiness();
          var chapter1Seen = businessAfter ? Boolean(guideStateOf(businessAfter).chapters["1"]) : false;
          if (st === STORY.contract && !chapter1Seen) {
            afterChapterStory = "contract";
            if (startChapterScene(1)) return;
            afterChapterStory = "";
          }
          storyNext = { kind: "close" };
          playStory(storyScenesOf(st), infoForName(st.char));
          return;
        }
        /* 2026-12-30 — 마지막 줄까지 [다음]으로 넘겨 끝냈을 때만 miniDone(예: 한 줄 대사 뒤 카드 열기)을 부른다. */
        miniArmed = true;
        close();
        return;
      }
      current.index += 1;
      paintLine();
    }

    /* 2026-12-30 (c2-1230 · 부동산 퀘스트 버그) — [수락/시작] 뒤 대사창을 닫고 바로 다음 화면을 열면,
       방금 close() 가 예약한 <dialog> close 이벤트가 늦게 도착해 새로 연 스토리 비트의 miniDone
       (닫힘 콜백)을 잘못 불렀다 — 그 콜백이 비트를 닫고 패널을 이어 열어 패널이 비트를 덮었다.
       그래서 close 이벤트가 끝난 뒤에 다음 화면(패널·비트)을 연다. */
    function closeThenRun(run) {
      if (typeof run !== "function") return;
      if (!dialog || !dialog.open) { run(); return; }
      var fired = false;
      var once = function () {
        if (fired) return;
        fired = true;
        if (window.setTimeout) window.setTimeout(run, 0); else run();
      };
      dialog.addEventListener("close", once, { once: true });
      dialog.close();
    }

    function close() {
      if (!dialog || !dialog.open) { current = null; phase = null; storyScenes = null; return; }
      storyScenes = null;
      dialog.classList.remove("is-on", "is-wreath");
      if (wreathFigure) wreathFigure.hidden = true;
      if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = 0; }
      /* 접히는 동안 그림이 남지 않게 잠깐 뒤에 닫는다(모션 줄이기면 바로). */
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) { dialog.close(); return; }
      closeTimer = window.setTimeout(function () {
        closeTimer = 0;
        if (dialog.open) dialog.close();
      }, 180);
    }

    /* ---------- 단계 그리기 ---------- */

    /* 스토리 퀘스트 카드 우상단 닫기 표시 — 이 카드에서만 보이고, 헤더 글자가 닿지 않게 자리를 비운다. */
    function setCornerClose(visible) {
      if (!questCornerClose) return;
      questCornerClose.hidden = !visible;
      if (cardEl) cardEl.classList.toggle("has-corner-close", Boolean(visible));
    }

    /* 남화노선의 확인·닫기는 대화창 맨 아래, 다른 인물의 버튼 위치는 유지한다.
       '다음'(choiceBox)은 인물과 무관하게 항상 대사 카드 안 우측 아래에 둔다. */
    function placeDialogueAction(info) {
      var host = info && info.name === GUIDE_NAME ? dialogueAction : topAction;
      if (questTopClose.parentNode !== host) host.append(questTopClose);
      if (choiceBox.parentNode !== cardEl) cardEl.append(choiceBox);
    }

    function renderOffer(offer, info) {
      placeDialogueAction(info);
      hidePhoneScene();
      setFuneralScene(offer.kind === "point" && offer.key === "contract");
      phase = "offer";
      questTopClose.hidden = true;
      setCornerClose(false);
      miniDone = null;
      if (paybackBox) paybackBox.hidden = true;
      current = { mode: "offer" };
      dialog.classList.remove("is-story", "is-special-ssr", "is-dialogue", "is-quest-accept", "is-tour");
      setCharacter(info);
      tagEl.textContent = "스토리 제안";
      storyEl.hidden = true;
      cardEl.hidden = false;
      choiceBox.hidden = false;
      questBox.hidden = true;
      footEl.hidden = true;
      lineEl.hidden = false;
      lineEl.textContent = offer.line || info.offer || "";
      openDialog();
      if (yesBtn) yesBtn.focus({ preventScroll: true });
    }

    /* 스토리 항목의 장면 목록 — scenes 가 있으면 그 순서대로, 없으면 한 장면(STORY 항목 자체).
       2026-12-21 현민 님 "이화면은 전에처럼 대사 한번에 보이게 해줘" → '아버지의 인연'은
       한 줄씩 끊지 않고 네 줄을 한 장면 카드에 한 번에 보여 준다. */
    function storyScenesOf(st) {
      if (st && Array.isArray(st.scenes) && st.scenes.length) return st.scenes;
      return st ? [st] : [];
    }

    /* 장면이 여럿이면 [계속]을 누를 때마다 한 장씩 넘긴다 — 한 번에 획 넘어가지 않게. */
    function playStory(scenes, info) {
      var list = Array.isArray(scenes) ? scenes.filter(Boolean) : [];
      if (!list.length) return false;
      storyScenes = { list: list, index: 0, info: info };
      renderStory(list[0], info);
      return true;
    }

    var storyFilm = null;
    function clearFilm() {
      if (!storyFilm) return;
      var old = storyFilm;
      storyFilm = null;
      old.pause();
      old.removeAttribute("src");
      old.load();
      old.remove();
      /* 2026-12-22 — 영상·포스터 파일이 아직 없으면(오류) 빈 포스터 틀을 숨기고 대사(lines)만 보여 준다. */
      storyArtEl.style.display = "";
      if (storyArtEl.dataset.broken === "1") storyArtWrap.hidden = true;
      storyLinesEl.style.display = "";
      storyGoBtn.textContent = "계속";
    }
    function showFilm(scene) {
      /* 2026-12-24 현민 님 — 게임 중간 실사 동영상 자동 재생 제거.
         노식 등장(nosik-call) · 서하 등장(seoha-apply) · 아버지의 유산(legacy) · 하윤(hayun-cafe) ·
         건물의 부활(revival)은 장면 그림(webp)과 대사만 보여 주고 영상은 '지난 이야기'에서 직접 고른다. */
      return;
    }

    /* 2026-12-31 — 세로 화면에서 대사가 길어 스토리 카드가 화면 아래로 넘치면(6장 '반갑지 않은 손님' — 2줄 대사 3줄 + 내레이션)
       .is-story-tall 을 붙인다. guide.css 가 그 장면만 카드 여백·줄 간격을 조금 압축해 [계속] 버튼까지 한 화면에 보이게 한다.
       넘치지 않는 스토리 장면은 예전 모양 그대로다. */
    function fitStoryCard() {
      if (!dialog) return;
      dialog.classList.remove("is-story-tall");
      if (!dialog.open || !dialog.classList.contains("is-story")) return;
      var card = dialog.querySelector(".gd-story-card");
      if (!card) return;
      var r = card.getBoundingClientRect();
      if (r.height > 0 && r.bottom > window.innerHeight - 4) dialog.classList.add("is-story-tall");
    }
    function scheduleStoryFit() {
      if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(fitStoryCard);
      else window.setTimeout(fitStoryCard, 0);
    }

    function renderStory(scene, info) {
      clearFilm();
      hidePhoneScene();
      /* 2027-01-01 — 장면(페이지)마다 큰 인물이 바뀌는 장(STORY.office '낯선 방문객' — 조조 → 장각 → 조조)은
         scene.char 로 그 페이지의 인물을 따로 지정한다. 없으면 기존처럼 info(장 전체 안내자)를 그대로 쓴다. */
      var sceneInfo = info;
      if (scene && scene.char) {
        sceneInfo = infoForName(scene.char);
        if (!currentCharInfo || currentCharInfo.name !== sceneInfo.name) setCharacter(sceneInfo);
      }
      /* 2026-12-26 현민 님 — '아버지의 인연' 스토리 카드: 위쪽 그림을 남화노선 스탠딩 대신 근조화환 단독 누끼로.
         대화 속 남화노선 이름·작은 얼굴 아이콘·대사는 그대로다.
         2026-12-29 — 그 장면을 2줄씩 두 창으로 나눈(scenes) 뒤에도 두 창 모두 화환 · 밝은 대사창 톤을 쓴다
         (wreath: true 표시). */
      var wreathOn = Boolean(scene && (scene === STORY.contract || scene.wreath === true));
      setFuneralScene(wreathOn || scene.funeralTurn === true);
      if (wreathFigure) wreathFigure.hidden = !wreathOn;
      if (dialog) dialog.classList.toggle("is-wreath", wreathOn);
      if (scene.funeralTurn) paintFuneralSpeaker(scene.lines[0]);
      phase = "story";
      choiceBox.hidden = true;
      questTopClose.hidden = true;
      setCornerClose(false);
      if (paybackBox) paybackBox.hidden = true;
      current = { mode: "story" };
      dialog.classList.add("is-story");
      dialog.classList.remove("is-special-ssr", "is-dialogue", "is-quest-accept");
      tagEl.textContent = scene.badge || "스토리 장면";
      var sceneSpeaker = scene.funeralTurn && scene.lines[0] && scene.lines[0].who;
      storyKickerEl.textContent = "스토리 · " + (sceneSpeaker || scene.kicker || (sceneInfo ? sceneInfo.name : GUIDE_NAME));
      storyTitleEl.textContent = scene.title || "";
      /* 2026-12-19 — 장면 그림: 경로가 있는 장만 제목 위에 16:9 로 띄우고, 없으면 숨긴다. */
      if (storyArtWrap && storyArtEl) {
        // 카페 장면 한 컷: 실제 매장 배경 위에 기존 SD와 플레이어 아바타를 올린다.
        var oldCafeCast = storyArtWrap.querySelector(".gd-cafe-cast");
        if (oldCafeCast) oldCafeCast.remove();
        storyArtWrap.style.position = "";
        delete storyArtEl.dataset.broken;
        if (scene && scene.art) {
          storyArtEl.src = scene.art;
          storyArtEl.alt = (scene.title || "") + " 장면 그림";
          storyArtWrap.hidden = false;
          if (scene.cafeCast) {
            storyArtWrap.style.position = "relative";
            var cast = document.createElement("div");
            cast.className = "gd-cafe-cast";
            cast.setAttribute("role", "img");
            cast.setAttribute("aria-label", "2층 커피 매장에서 노식, 주인공, 조조가 대화하는 모습");
            cast.style.cssText = "position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;gap:4%;padding:0 4% 5%;pointer-events:none;";
            ["노식", "주인공", "조조"].forEach(function (name) {
              var actor = document.createElement("div");
              actor.className = "gd-cafe-actor";
              actor.style.cssText = "position:relative;width:24%;height:72%;display:flex;align-items:flex-end;justify-content:center;filter:drop-shadow(0 3px 4px rgba(40,22,8,.55));";
              if (name === "주인공" && typeof opts.getProtagonistFigureHtml === "function") {
                actor.innerHTML = opts.getProtagonistFigureHtml();
                if (actor.firstElementChild) actor.firstElementChild.style.cssText += ";width:100%;height:100%;max-width:100%;max-height:100%;";
              } else if (name !== "주인공") {
                var sd = document.createElement("img");
                sd.src = "assets/sd/" + encodeURIComponent(name) + ".webp";
                sd.alt = name;
                sd.style.cssText = "width:100%;height:100%;object-fit:contain;object-position:center bottom;";
                actor.append(sd);
              }
              cast.append(actor);
            });
            storyArtWrap.append(cast);
          }
        } else {
          storyArtWrap.hidden = true;
          storyArtEl.removeAttribute("src");
        }
      }
      /* 2026-12-26 현민 님 — 장면에 연결된 영상(scene.film)이 있으면 [영상 보기] 버튼을 띄운다(자동 재생은 하지 않는다). */
      if (storyFilmBtn) {
        var filmSrc = scene && scene.film ? String(scene.film) : "";
        storyFilmBtn.hidden = !filmSrc;
        if (filmSrc) {
          storyFilmBtn.setAttribute("data-src", filmSrc);
          storyFilmBtn.setAttribute("data-title", scene.filmTitle || scene.title || "스토리 영상");
          storyFilmBtn.setAttribute("data-duration", scene.filmDuration || "");
          storyFilmBtn.textContent = "▶ " + (scene.filmTitle || "영상")
            + (scene.filmDuration ? " · " + scene.filmDuration : "") + " 보기";
        } else {
          storyFilmBtn.removeAttribute("data-src");
        }
      }
      storyLinesEl.replaceChildren();
      var list = Array.isArray(scene.lines) ? scene.lines : [];
      for (var i = 0; i < list.length; i += 1) {
        var entry = list[i];
        var line = document.createElement("p");
        line.className = "gd-story-line";
        /* 2026-12-19 — 인물이 줄에 설 수 있는 장면(6장 텃밭의 조조) — {who, text} 이면
           그 인물의 얼굴 사진·이름을 줄 앞에 붙여 보여 준다. 문자열 줄은 예전 그대로. */
        if (entry && typeof entry === "object" && entry.text) {
          line.classList.add("has-who");
          var who = String(entry.who || "");
          var whoInfo = who ? infoForName(who) : null;
          var face = document.createElement("span");
          face.className = "gd-story-face";
          if (whoInfo && whoInfo.photo) {
            var faceImg = document.createElement("img");
            faceImg.src = whoInfo.photo;
            faceImg.alt = who;
            faceImg.decoding = "async";
            faceImg.addEventListener("error", function () {
              this.remove();
            });
            face.append(faceImg);
          } else {
            face.textContent = (whoInfo && whoInfo.initial) || who.slice(0, 1);
          }
          if (who) {
            var whoName = document.createElement("b");
            whoName.className = "gd-story-who";
            whoName.textContent = who;
            line.append(face, whoName);
          }
          var lineText = document.createElement("span");
          lineText.className = "gd-story-text";
          lineText.textContent = fillOwnerTokens(entry.text);
          line.append(lineText);
        } else {
          line.textContent = list[i];
        }
        storyLinesEl.append(line);
      }
      /* 9장 이사회 장면 — 남화노선이 책임을 부인한 직후 녹음기를 처음 재생한다(봉인 해제). */
      if (scene && scene.playRecorder && window.SGBEvidence
        && typeof window.SGBEvidence.playRecorder === "function") {
        try { window.SGBEvidence.playRecorder(); } catch (error) { /* 점검용 */ }
      }
      storyEl.hidden = false;
      showFilm(scene);
      /* 2026-12-25 현민 님 — 창(페이지)마다 버튼 글씨를 따로 줄 수 있다(한 대화를 두 창으로 나눌 때 다음 → 닫기). */
      if (storyGoBtn) storyGoBtn.textContent = scene.button || "계속";
      cardEl.hidden = true;
      if (storyGoBtn) storyGoBtn.focus({ preventScroll: true });
      scheduleStoryFit();
    }

    /* ── 남화노선 전화 장면 (2026-12-21) ───────────────────────────────────
       '아버지의 인연' 4줄이 끝나고(endStory → storyNext {kind:"phone"}) 이어서 뜬다.
       · 주인공 한 명만 세우고(phoneHero), 남화노선 그림·명패는 숨긴다.
       · 지시문 1줄 + 대사 4줄을 한 카드에 한 번에 보여 준다(줄마다 넘기지 않음).
       · 남화노선 대사는 수화기 아이콘 + '남화노선 · 통화 중' 배지 + '수화기 너머 목소리'로 구분.
       · [확인 · 퀘스트로] → 본 것으로 표시하고 닫은 뒤 1장 스토리 제안으로 이어 간다. */
    function hidePhoneScene() {
      if (dialog) dialog.classList.remove("is-phone");
      if (phoneEl) phoneEl.hidden = true;
      if (phoneHero) phoneHero.hidden = true;
    }

    function phoneSceneSeen(business) {
      var state = guideStateOf(business);
      return Boolean(state.seen && state.seen.contractPhone);
    }

    function renderPhoneLines() {
      if (!phoneLinesEl) return;
      phoneLinesEl.replaceChildren();
      for (var i = 0; i < PHONE_SCENE.lines.length; i += 1) {
        var item = PHONE_SCENE.lines[i];
        var row = document.createElement("div");
        row.className = "gd-phone-line " + (item.phone ? "is-voice" : "is-hero");
        row.setAttribute("data-phone-line", String(i + 2));
        var head = document.createElement("div");
        head.className = "gd-phone-line-head";
        if (item.phone) {
          var badge = document.createElement("span");
          badge.className = "gd-phone-voice-badge";
          badge.innerHTML = PHONE_ICON;
          badge.append(document.createTextNode(item.who + " · 통화 중"));
          head.append(badge);
          var note = document.createElement("span");
          note.className = "gd-phone-voice-note";
          var wave = document.createElement("span");
          wave.className = "gd-phone-wave";
          wave.setAttribute("aria-hidden", "true");
          wave.innerHTML = "<i></i><i></i><i></i><i></i>";
          note.append(wave, document.createTextNode("수화기 너머 목소리"));
          head.append(note);
        } else {
          var face = document.createElement("span");
          face.className = "gd-story-face";
          face.textContent = String(item.who || "").slice(0, 1);
          var whoName = document.createElement("b");
          whoName.className = "gd-story-who";
          whoName.textContent = item.who;
          head.append(face, whoName);
        }
        var say = document.createElement("p");
        say.className = "gd-phone-say";
        say.textContent = item.text;
        row.append(head, say);
        phoneLinesEl.append(row);
      }
    }

    /* 화면에 서는 주인공 한 명 — 기존 주인공 아바타(charSVG 전신)를 그대로 쓴다. */
    function paintPhoneHero() {
      if (!phoneHero || !phoneHeroStage || phoneHeroStage.firstElementChild) return;
      if (typeof opts.getProtagonistFigureHtml === "function") {
        try {
          phoneHeroStage.innerHTML = opts.getProtagonistFigureHtml();
          return;
        } catch (error) { /* 아래 대체 그림 */ }
      }
      if (typeof opts.renderMourningProtagonist === "function") {
        try { opts.renderMourningProtagonist(phoneHeroStage); return; } catch (error) { /* 아래 */ }
      }
      if (typeof opts.getProtagonistFaceHtml === "function") {
        try { phoneHeroStage.innerHTML = opts.getProtagonistFaceHtml(); } catch (error) { /* ignore */ }
      }
    }

    function startPhoneScene() {
      var business = getBusiness();
      if (phoneSceneSeen(business)) { close(); return false; }
      build();
      phase = "phone";
      storyScenes = null;
      storyNext = null;
      setFuneralScene(false);
      if (choiceBox) choiceBox.hidden = true;
      if (questTopClose) questTopClose.hidden = true;
      setCornerClose(false);
      if (paybackBox) paybackBox.hidden = true;
      current = { mode: "phone" };
      dialog.classList.remove("is-story", "is-special-ssr", "is-dialogue", "is-quest-accept");
      dialog.classList.add("is-phone");
      tagEl.textContent = "스토리 장면";
      storyEl.hidden = true;
      cardEl.hidden = true;
      if (footEl) footEl.hidden = true;
      renderPhoneLines();
      paintPhoneHero();
      phoneHero.hidden = false;
      phoneEl.hidden = false;
      openDialog();
      if (phoneNextBtn) phoneNextBtn.focus({ preventScroll: true });
      return true;
    }

    function endPhoneScene() {
      if (phase !== "phone") return;
      var business = getBusiness();
      var already = phoneSceneSeen(business);
      if (!already) mark("contractPhone");
      hidePhoneScene();
      close();
      /* [확인 · 퀘스트로] → 퀘스트/스토리 흐름으로 복귀. 아직 1장 스토리 제안을 안 봤으면
         잠깐 뒤 남화노선의 1장 제안('아버지의 유산')을 이어서 띄운다. */
      var state = business ? guideStateOf(business) : null;
      if (!already && state && !state.chapters["1"] && window.setTimeout) {
        window.setTimeout(function () {
          if (isDialogShowing()) return;
          if (isDarkNow()) return;
          offerChapter(1);
        }, 320);
      }
    }

    /* ── 미니 스토리 대화창 (2026-12-20 UI 2단계) ───────────────────────────
       스토리 서브의 서브서브([안내]·[후일담])를 기존 대화창 모양으로 띄운다:
       전신·명패 + {who, text} 말풍선 3~4줄 + [닫기], 삽화는 그 장 장면 그림을 작은 카드로.
       닫히면 그 창이 진짜로 닫힌 뒤 onClosed 를 부른다(quest-story.js 가 처음 1회 보상을 지급). */
    function openMiniStory(payload, onClosed) {
      var paged = Boolean(payload && Array.isArray(payload.pages) && payload.pages.length);
      if (!payload || (!paged && !(Array.isArray(payload.lines) && payload.lines.length))) return false;
      var business = getBusiness();
      build();
      pending = null;
      storyNext = { kind: "miniClose" };
      miniArmed = false;
      miniDone = typeof onClosed === "function" ? onClosed : null;
      var info = infoForName(payload.who || "");
      setCharacter(info);
      /* 2026-12-25 현민 님 — 한 대화를 여러 창(페이지)으로 나눠 보여 줄 수 있다(2장 부동산 · 텃밭 재회).
         pages 가 있으면 페이지마다 한 창이고, 버튼 글씨·윗표식·제목도 페이지마다 따로 쓴다. */
      var scenes = paged ? payload.pages.map(function (page) {
        return {
          title: page.title || payload.title || "",
          kicker: page.kicker || "",
          badge: payload.badge || "",
          lines: (page.lines || []).slice(),
          art: payload.art || "",
          button: page.button || "다음",
          playRecorder: false,
        };
      }) : [{
        title: payload.title || "",
        badge: payload.badge || "",
        lines: payload.lines.slice(),
        art: payload.art || "",
        playRecorder: false,
      }];
      playStory(scenes, info);
      if (payload.kind === "chapterFilm") {
        /* 2026-12-21 — 장 완료 영상 태그는 그 영상이 붙은 장 번호를 따른다(1장 완료 = legacy.mp4). */
        tagEl.textContent = (payload.chapter ? payload.chapter + "장 완료" : "장 완료");
        openDialog();
        return true;
      }
      if (payload.kind === "questFilm") {
        /* 2026-12-22 — 퀘스트 완료 영상(3장 s3-3 하윤 고용 → 하윤 카페 광고 콘티 v2).
           showFilm 이 장면 그림(webp) → mp4 를 재생하고, 파일이 없거나 오류면 clearFilm() 이
           대사(lines)만 보여 주고 그대로 닫힌다. 버튼 글씨는 showFilm(건너뛰기)·clearFilm(계속)이 맡는다. */
        tagEl.textContent = payload.badge || "스토리 장면";
        if (storyKickerEl) storyKickerEl.textContent = "스토리 · " + (payload.kicker || (info ? info.name : ""));
        openDialog();
        return true;
      }
      if (payload.kind === "beat") {
        /* 2026-12-21 — 2장 1회 대화 장면(부동산 '성남 모란' · 텃밭 조조 재회 · 2층 낡은 수첩 발견).
           renderStory 가 줄마다 {who} 얼굴·이름을 붙이고, 닫으면 miniDone(playBeat) 이 비트를 기록한다.
           2026-12-25 — pages 로 나뉜 대화는 renderStory 가 창마다 윗표식·제목·버튼 글씨를 맞춘다. */
        tagEl.textContent = payload.badge || "스토리 장면";
        if (!paged) {
          if (storyKickerEl) storyKickerEl.textContent = "스토리 · " + (payload.kicker || (info ? info.name : ""));
          if (storyGoBtn) storyGoBtn.textContent = payload.button || "닫기";
        }
        openDialog();
        return true;
      }
      tagEl.textContent = payload.kind === "after" ? "미니 스토리 · 후일담" : "미니 스토리 · 안내";
      storyKickerEl.textContent = "미니 스토리 · " + (info ? info.name : "");
      if (storyGoBtn) storyGoBtn.textContent = "닫기";
      if (storyArtWrap && storyArtEl && payload.art) {
        storyArtEl.alt = (payload.title || "") + " 이야기 그림";
      }
      openDialog();
      return true;
    }

    /* 2026-12-21 (#51477) → 2026-12-22 — 가이드 스토리 퀘스트 카드의 [완료].
       조건을 채워 [완료]로 바뀐 버튼을 누를 때만 여기서 보상을 준다(누르기 전에는 아무 보상도 없다).
       스토리 창과 같은 SGBQuestStory.claim 을 쓰고, 받은 뒤 카드를 새 판정으로 다시 그린다.
       장을 다 마져 다음 장이 열렸으면(claim 안의 offerChapter 는 이 창이 열려 있어 막힌다)
       창을 닫고 다음 장 제안을 잇는다. */
    function claimQuestFromCard(quest) {
      var business = getBusiness();
      if (!business || !quest || !window.SGBQuestStory || typeof window.SGBQuestStory.claim !== "function") return false;
      var res = window.SGBQuestStory.claim(quest.id, business);
      if (!res || !res.ok) return false;
      if (typeof window.SGBQuestRefresh === "function") window.SGBQuestRefresh();
      else { save(); try { if (typeof window.SGBSyncStoryHud === "function") window.SGBSyncStoryHud(); } catch (error) { /* 무시 */ } }
      var extra = "";
      if (res.state && res.state.chapter === 13 && quest.id === "s13-5") extra = "스토리 완결!";
      else if (res.moved) extra = res.state.chapter + "장이 열렸습니다";
      if (res.moved > 0 && res.unclaimedSubs > 0) {
        extra += (extra ? " · " : "") + res.unclaimedChapter + "장 미션 " + res.unclaimedSubs
          + "개를 아직 못 받았어요 (지난 숙제에서 받을 수 있어요)";
      }
      var shownChapter = current && current.mode === "quest" ? current.chapter : (quest.chapter || (res.state && res.state.chapter) || 1);
      var wasReview = current && current.mode === "quest" ? Boolean(current.review) : false;
      var refreshCard = function (info) {
        /* 2026-12-21 — 1장 완료 영상 뒤 '2장 · 첫 개업' 타이틀 카드에서 [2장 시작]을 누르면
           startChapter 가 이미 새 장의 스토리 퀘스트 카드를 열어 두었다 — 여기서 닫거나 다시 제안하지 않는다. */
        if (info && info.chapterStarted) return;
        var now = getBusiness();
        if (!now) return;
        if (res.moved > 0 && res.state && res.state.chapter > shownChapter) {
          var nextChapter = res.state.chapter;
          close();
          /* 2026-12-25 현민 님 — 미뤄 둔 장각 '첫 개업' 장면(pendingScenes)이 대기 중이면 3장 장면보다
             먼저 그 장면을 보여 주고, 장면이 닫힐 때 pendingSceneNextChapter 로 다음 장 제안을 이어 연다. */
          var pendNow = now.story && Array.isArray(now.story.pendingScenes) ? now.story.pendingScenes : [];
          /* 2026-12-25 현민 님 — 잠시 내린 장면(scenePaused: 2장 장각 '첫 개업')은 대기열에서 걷어 내고
             다음 장(3장) 제안으로 바로 이어 간다 — presentation().scene 이 null 이면 내린 장면. */
          if (pendNow.length) {
            var pendKeep = pendNow.filter(function (key) {
              var p2 = chapterPresentation(Math.floor(Number(key) || 0), now);
              return Boolean(p2 && p2.scene && Array.isArray(p2.scene.lines) && p2.scene.lines.length);
            });
            if (pendKeep.length !== pendNow.length) {
              now.story.pendingScenes = pendKeep;
              try { save(); } catch (error) { /* 다음 저장에서 */ }
              pendNow = pendKeep;
            }
          }
          if (pendNow.length && typeof window.SGBGuide === "object" && window.SGBGuide.active
            && typeof window.SGBGuide.active.showPendingScene === "function") {
            try { window.SGBGuide.active.showPendingScene(0); } catch (error) { /* 아래 기존 흐름 */ }
            return;
          }
          if (window.setTimeout) window.setTimeout(function () {
            var openedNext = offerChapter(nextChapter);
            /* 2026-12-26 현민 님 — 이미 2장을 시작해 둔 저장본(테스트 이동으로 1장을 다시 거쳐 오는 경우)에서
               '제 2장' 타이틀 카드도 이미 봤으면, 1장 완료 뒤 아무 창도 안 뜨던 것을 2장 스토리 퀘스트 카드라도 열게.
               (타이틀 카드를 아직 안 봤으면 위 offerChapter(2) 가 타이틀 카드를 띄우고 true.) */
            if (!openedNext && nextChapter === 2 && !isDialogShowing()) reviewChapter(nextChapter);
          }, 300);
          return;
        }
        var pres = chapterPresentation(shownChapter, now);
        if (!pres) { close(); return; }
        renderQuest(pres, infoForName(pres.guide || GUIDE_NAME), wasReview);
        openDialog();
      };
      if (typeof window.SGBShowQuestPopup === "function") {
        window.SGBShowQuestPopup({
          badge: "스토리 퀘스트",
          title: quest.title,
          rewards: res.told || "보상 지급 완료",
          /* 2026-12-22 (#54496 · #54508) — 뽑기권·유품·조조 합류 같은 아이템/인물 보상은 팝업 중앙에 크게 */
          rewardItems: res.rewardItems || [],
          extra: extra,
          onClose: function () {
            var notice = res.clearNotice;
            if (notice && notice.show && typeof window.SGBQuestStory.showChapterClear === "function") {
              window.SGBQuestStory.showChapterClear(business, notice, refreshCard);
              return;
            }
            /* 2026-12-22 — s3-3 '하윤 고용' 완료 영상(하윤 카페 광고 콘티 v2). 다 본 뒤에 카드로 돌아온다. */
            var afterEndScene = function () {
              if (window.SGBQuestStory && typeof window.SGBQuestStory.showQuestFilm === "function"
                && window.SGBQuestStory.showQuestFilm(quest.id, business, refreshCard)) return;
              refreshCard();
            };
            /* 2026-12-26 — 퀘스트 완료 컷신(endScene: 5장 s5-1 시장 조우 3컷)이 있으면 한 번 먼저 보여 준다. */
            if (window.SGBQuestStory && typeof window.SGBQuestStory.showQuestEndScene === "function"
              && window.SGBQuestStory.showQuestEndScene(quest.id, business, afterEndScene)) return;
            afterEndScene();
          },
        });
      } else refreshCard();
      return true;
    }

    /* 2026-12-30 (c2-1230 · 현민 님 "2/2만 5화 수락 카드 전으로") — 1장 5화 s1-9 '일잘하는 직원 뽑기
       너무 어려워' 수락 카드가 열리기 직전에 노식 한 줄(LINES.openHands)을 먼저 보여 준다.
       · 원래 '첫걸음 길잡이' LINES.open 의 2번째 줄이던 말이다(1/2 짝은 open 에 그대로).
       · 한 번만(guide.seen.openHands). 말풍선을 닫으면(다음) 그때 수락 카드를 그려 연다. */
    function showOpenHandsLine(next) {
      var business = getBusiness();
      if (!business || !LINES.openHands || !POINT_SPEAKER.openHands) return false;
      build();
      var ok = beginGuideLines("openHands", null, null);
      if (!ok) return false;
      miniArmed = false;
      miniDone = typeof next === "function" ? next : null;
      if (dialog && !dialog.open) openDialog();
      return true;
    }

    function renderQuest(pres, info, review) {
      /* 1장 5화(s1-9) 수락 카드 직전 — 노식 한 줄을 먼저 띄우고, 닫히면 이 카드를 이어서 그린다.
         (말풍선이 이미 떠 있는 오퍼·장면 화면에서는 띄우지 않는다 — 모드가 quest 일 때만.) */
      var preQuests = Array.isArray(pres && pres.quests) ? pres.quests : [];
      var preNext = null;
      for (var pqi = 0; pqi < preQuests.length; pqi += 1) {
        if (!preQuests[pqi].cleared) { preNext = preQuests[pqi]; break; }
      }
      // 4장 2화 수락 직전, 2층 커피 매장에서 노식·주인공·조조가 경매 소식을 나눈다.
      // 이전 시안을 본 저장본도 아직 수락 전이라면 수정된 장면을 한 번 볼 수 있다.
      if (preNext && preNext.id === "s4-2" && !preNext.started && !preNext.locked) {
        var lotBiz = getBusiness();
        if (lotBiz && !guideStateOf(lotBiz).seen.lotForSaleCafeV2) {
          mark("lotForSaleCafeV2");
          storyNext = {kind: "chapter", chapter: pres.n, review: review};
          if (playStory([{
            char: "노식", badge: "스토리 · 4장", title: "2층 커피 매장 · 경매에 나온 옆 땅",
            art: "assets/interiors/cafe.webp", cafeCast: true,
            lines: [
              {who: "노식", text: "아까워. 돈만 있었어도…"},
              {who: "주인공", text: "거긴 저희 아버님도 눈여겨본 땅인데요."},
              {who: "조조", text: "우리 건물 옆 부지면 정말 알짜 땅인데."},
              {who: "노식", text: "그러게. 그 땅이 이렇게 싼 가격에 경매에 나온다고? 아깝다, 아까워…"}
            ],
            button: "다음"
          }], info)) return;
          storyNext = null;
        }
      }
      if (preNext && preNext.id === "s1-9") {
        var preBiz = getBusiness();
        var preSeen = preBiz ? guideStateOf(preBiz).seen : null;
        if (preSeen && !preSeen.openHands && !isDarkNow()) {
          mark("openHands");
          var afterHands = function () {
            var nowBiz = getBusiness();
            if (!nowBiz) return;
            var againPres = chapterPresentation(pres.n, nowBiz) || pres;
            var againInfo = infoForName(againPres.guide || GUIDE_NAME);
            build();
            pending = null;
            storyNext = null;
            setCharacter(againInfo);
            renderQuest(againPres, againInfo, review);
            openDialog();
          };
          if (showOpenHandsLine(afterHands)) return;
        }
      }
      placeDialogueAction(info);
      hidePhoneScene();
      setFuneralScene(false);
      phase = "quest";
      miniDone = null;
      if (paybackBox) paybackBox.hidden = true;
      current = { mode: "quest", chapter: pres.n, review: Boolean(review) };
      dialog.classList.remove("is-story", "is-dialogue", "is-tour");
      /* 2026-12-30 (c2-1230) — 퀘스트 수락 카드 모드(C-2 모던 소프트 UI): 가운데 정렬 · 블루 dim · 화이트 카드. */
      dialog.classList.add("is-quest-accept");
      tagEl.textContent = "스토리 퀘스트";
      storyEl.hidden = true;
      cardEl.hidden = false;
      choiceBox.hidden = true;
      questBox.hidden = false;
      questTopClose.hidden = false;
      setCornerClose(true);
      footEl.hidden = true;
      lineEl.hidden = false;
      stepEl.textContent = pres.n + "장";
      /* 2026-12-19 현민 님 — 가이드 밑 '스토리 창 열기' 버튼이 헷갈린다며 [닫기]로 바꿔 달라 하셨다.
         새 장 제시(review=false)든 다시 짚기(review=true)든 같은 [닫기] 버튼이다. */
      nextBtn.textContent = "닫기";
      questBox.replaceChildren();

      /* 2026-12-25 현민 님 — [스페셜] 조조의 합류(s2-4) 카드는 안내자를 노식 대신 조조로 세우고
         금밋 SSR 카드로 꾸민다(다른 장·일반 퀘스트 카드는 그대로). */
      var questList = Array.isArray(pres.quests) ? pres.quests : [];
      var leadQuest = null;
      for (var lq = 0; lq < questList.length; lq += 1) {
        if (!questList[lq].cleared) { leadQuest = questList[lq]; break; }
      }
      /* 2026-12-25 현민 님 — 이 차례의 퀘스트에 따로 적은 안내자 대사가 있으면 장 부제(pres.line) 대신 보여 준다.
         (3장 s3-4 — 2026-12-31 '광고 모델 문의'로 바뀌며 서하 대사도 "사장님, 하윤 님 광고 문의도 한번 해 보면 어때요? …")
         나머지 퀘스트·장 카드에는 장 부제('매출에 불이 켜진다.') 그대로. */
      lineEl.textContent = (leadQuest && leadQuest.line) || pres.line || "";
      var ssrQuest = Boolean(leadQuest && leadQuest.id === "s2-4");
      if (ssrQuest) {
        info = infoForName("조조");
        setCharacter(info);
        dialog.classList.add("is-special-ssr");
      } else if (dialog.classList.contains("is-special-ssr")) {
        dialog.classList.remove("is-special-ssr");
        setCharacter(info || infoForName(GUIDE_NAME));
      }

      /* ep 칩('2화')와 제목('1호점의 불')은 episodeTitle("2화 · 1호점의 불")에서 나눈다. */
      var epFull = leadQuest ? (leadQuest.episodeTitle || leadQuest.title) : "이번 장 완료";
      var epLabel = "";
      var epCut = epFull.indexOf(" · ");
      if (epCut > 0) epLabel = epFull.slice(0, epCut);

      /* 2026-12-30 (c2-1230) — C-2 모던 소프트 헤더: 작은 둥근 얼굴(28px) + '퀘스트' 알약 + 오른쪽 장 표시.
         화수 칩('2화')과 전문 장 이름(.gd-quest-chapter)은 테스트·스크린리더용으로만 남긴다. */
      var qhead = document.createElement("div");
      qhead.className = "gd-quest-head";
      var epRow = document.createElement("div");
      epRow.className = "gd-mission-ep";
      var avEl = document.createElement("span");
      avEl.className = "gd-mission-av";
      avEl.setAttribute("aria-hidden", "true");
      var avInfo = info || currentCharInfo || {};
      if (avInfo.photo) {
        var avImg = document.createElement("img");
        avImg.src = avInfo.photo;
        avImg.alt = "";
        avImg.decoding = "async";
        avEl.append(avImg);
      } else {
        avEl.textContent = avInfo.initial || String(avInfo.name || "").slice(0, 1) || "퀘";
      }
      var qPill = document.createElement("span");
      qPill.className = "gd-mission-pill";
      qPill.textContent = "퀘스트";
      /* 헤더 오른쪽 — 현재 장 이름('1장 · 아버지의 유산'). (테스트가 읽는 클래스·글자는 그대로) */
      var qtitle = document.createElement("b");
      qtitle.className = "gd-quest-name";
      qtitle.textContent = pres.n + "장 · " + pres.title;
      var qwho = document.createElement("small");
      qwho.className = "gd-quest-chapter";
      qwho.textContent = epFull;
      epRow.append(avEl, qPill, qtitle);
      qhead.append(epRow);
      if (epLabel) {
        var epChip = document.createElement("span");
        epChip.className = "gd-mission-epchip";
        epChip.textContent = epLabel;
        qhead.append(epChip);
      }
      qhead.append(qwho);
      if (pres.gate && pres.gate.ok === false) {
        var gateNote = document.createElement("p");
        gateNote.className = "gd-gate-note";
        gateNote.textContent = pres.gate.text;
        qhead.append(gateNote);
      }
      questBox.append(qhead);

      var list = Array.isArray(pres.quests) ? pres.quests : [];
      /* 2026-12-24 현민 님 — 이 장의 퀘스트를 한꺼번에 다 띄우지 않고, 지금 진행할
         첫 미완료 퀘스트 하나만 보여 준다. [완료]하면 다시 그려서 다음 퀘스트 하나가 이어진다. */
      var currentQuest = null;
      for (var qi = 0; qi < list.length; qi += 1) {
        if (!list[qi].cleared) { currentQuest = list[qi]; break; }
      }
      if (!currentQuest) {
        var emptyNote = document.createElement("p");
        emptyNote.className = "gd-quest-empty";
        emptyNote.textContent = "이 장의 스토리 퀘스트를 모두 마쳤습니다.";
        questBox.append(emptyNote);
        var emptyBtns = document.createElement("div");
        emptyBtns.className = "gd-mission-btns";
        var emptyLater = document.createElement("button");
        emptyLater.type = "button";
        emptyLater.className = "gd-mission-later";
        emptyLater.textContent = "나중에";
        emptyLater.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); finishQuest(); });
        emptyBtns.append(emptyLater);
        questBox.append(emptyBtns);
      }
      var visibleQuests = currentQuest ? [currentQuest] : [];
      for (var i = 0; i < visibleQuests.length; i += 1) {
        /* 2026-12-22 — var → let: 아래 [완료] 클릭 핸들러가 루프의 마지막 항목(s3-7)을
           가리켜 앞 항목(s3-1 등)을 눌렀을 때 'locked'로 조용히 실패했던 버그 수정. */
        let q = visibleQuests[i];
        var row = document.createElement("div");
        /* 2026-12-21 (#51369) — 같은 장 메인 quests[] 순차 진행: 앞선 항목을 아직 깨지 않았으면
           잠김(locked). 제목·설명은 그대로 보이고 [수락]/[반환] 버튼만 비활성으로 둔다.
           2026-12-22 현민 님 — 캐릭터 옆 항목 버튼은 [수락]부터 시작한다. [수락]을 누르면 그때부터
           그 항목을 할 화면이 열려 진행되고(지금의 [이동]과 같은 동작), 조건을 채우면 [완료]로 바뀐다.
           [완료]를 누를 때만 보상(현금·경험치·뽑기권·합류)이 들어온다. */
        row.className = "gd-quest-row" + (q.cleared ? " done" : q.locked ? " locked" : q.ready ? " ready" : "");
        row.setAttribute("data-quest-id", q.id || "");
        row.setAttribute("data-quest-locked", q.locked ? "1" : "0");
        row.setAttribute("data-quest-ready", q.ready ? "1" : "0");
        /* 2026-12-30 (c2-1230) — C-2 모던 소프트 카드 본문: 제목 · 설명 · 목표 진행 한 줄 · 보상 타일 · 버튼 줄.
           (B-2 의 두루마리·붉은 '수락' 도장은 걷어 냈다 — 클릭 손맛은 소리·진동만 남긴다.) */
        var actionBtn = null;
        var qFull = q.episodeTitle || q.title;
        var qTitleText = qFull;
        var qCut = qFull.indexOf(" · ");
        if (qCut > 0) qTitleText = qFull.slice(qCut + 3);
        var isPaybackRow = q.pay > 0 && q.kind === "returnMoney";
        var willStart = !q.cleared && !q.locked && !q.started;
        var willGoAccept = !q.cleared && !q.locked && !q.ready && !willStart
          && typeof opts.openPanel === "function" && !!q.go && !isPaybackRow;

        var topRow = document.createElement("div");
        topRow.className = "gd-mission-top";
        var title = document.createElement("b");
        title.className = "gd-mission-title";
        title.textContent = qTitleText;
        /* 2026-12-24 현민 님 — 특별 퀘스트(조조의 합류)는 제목 파란색 + 작은 [스페셜] 배지. */
        if (q.special) {
          title.classList.add("is-special");
          var spPill = document.createElement("span");
          spPill.className = "special-pill";
          spPill.textContent = "스페셜";
          title.prepend(spPill);
        }
        topRow.append(title);
        row.append(topRow);

        /* 목표 — 설명(맨 위) → '목표 · 진행 표시' 한 줄 → 진행 막대 → (다중 조건 체크리스트) */
        var goalSec = document.createElement("div");
        goalSec.className = "gd-mission-sec gd-mission-goal-sec";
        if (q.desc) {
          var desc = document.createElement("p");
          desc.className = "gd-mission-goal";
          desc.textContent = q.desc;
          goalSec.append(desc);
        }
        var condItems = Array.isArray(q.condItems) && q.condItems.length > 1 ? q.condItems : null;
        var condText = String(q.cond || "");
        var condDisplay = condText.replace(/^조건\s*·\s*/, "");
        var condRow = document.createElement("div");
        condRow.className = "gd-mission-cond";
        var goalLbl = document.createElement("span");
        goalLbl.className = "gd-mission-lbl";
        goalLbl.textContent = "목표";
        var condBox = document.createElement("span");
        condBox.className = "gd-mission-box";
        condBox.setAttribute("aria-hidden", "true");
        condRow.append(goalLbl, condBox);
        if (condDisplay) {
          var condTxt = document.createElement("span");
          condTxt.className = "gd-mission-condtxt" + (condItems && !q.locked ? " gd-mission-sr" : "");
          condTxt.textContent = condDisplay;
          condRow.append(condTxt);
        }
        var doneCnt = 0;
        if (condItems) {
          condItems.forEach(function (it) { if (it.done) doneCnt += 1; });
          /* 다중 조건이면 오른쪽에 '완료 n / m' 을 보여 준다. */
          var progCount = document.createElement("b");
          progCount.className = "gd-mission-prog";
          progCount.textContent = doneCnt + " / " + condItems.length;
          condRow.append(progCount);
        }
        var pct = 0;
        if (q.cleared || q.ready) pct = 100;
        else if (condItems) pct = Math.round(doneCnt / condItems.length * 100);
        else {
          var ratio = condText.match(/(\d+)\s*\/\s*(\d+)/);
          if (ratio && Number(ratio[2]) > 0) pct = Math.max(0, Math.min(100, Math.round(Number(ratio[1]) / Number(ratio[2]) * 100)));
        }
        var barEl = document.createElement("span");
        barEl.className = "gd-mission-bar";
        var barFill = document.createElement("i");
        barFill.style.width = pct + "%";
        barEl.append(barFill);
        goalSec.append(condRow, barEl);
        if (condItems) {
          var condListEl = document.createElement("ul");
          condListEl.className = "nq-cond-list gd-quest-cond";
          condListEl.setAttribute("data-cond-list", "1");
          condListEl.setAttribute("aria-label", q.title + " 완료 조건");
          condItems.forEach(function (it) {
            var li = document.createElement("li");
            li.className = "nq-cond-item gd-quest-cond-item" + (it.done ? " is-done" : "")
              + (!q.locked && !it.done ? " is-cond-pulse" : "");
            li.setAttribute("data-cond-done", it.done ? "1" : "0");
            var mark = document.createElement("span");
            mark.className = "nq-cond-mark gd-quest-cond-mark";
            mark.setAttribute("aria-hidden", "true");
            mark.textContent = it.done ? "✓" : "○";
            var textEl = document.createElement("span");
            textEl.className = "nq-cond-text gd-quest-cond-text";
            textEl.textContent = it.label || "";
            li.append(mark, textEl);
            if (!it.done && it.progress) {
              var prog = document.createElement("span");
              prog.className = "nq-cond-progress gd-quest-cond-progress";
              prog.textContent = "(" + it.progress + ")";
              li.append(prog);
            }
            if (q.started && !q.locked && !q.ready && !q.cleared && typeof opts.openPanel === "function") {
              window.SGBQuestStory.bindConditionText?.(li, it, function (key, options) {
                if (dialog.open) dialog.close();
                opts.openPanel(key, options);
              });
            }
            condListEl.append(li);
          });
          goalSec.append(condListEl);
        }
        row.append(goalSec);

        /* 보상 미리보기 칸 — q.reward 문구를 현금·경험치·뽑기권 타일로 나눠 보여 준다. */
        var rewardParts = c2RewardParts(q.reward);
        if (rewardParts.length) {
          var rwSec = document.createElement("div");
          rwSec.className = "gd-mission-sec gd-mission-rw-sec";
          var rwLbl = document.createElement("span");
          rwLbl.className = "gd-mission-lbl is-navy gd-mission-sr";
          rwLbl.textContent = "보상 미리보기";
          var rwRow = document.createElement("div");
          rwRow.className = "gd-mission-rw";
          var rwIcons = {
            cash: rewardIconSvg("cash", "gd"),
            exp: rewardIconSvg("exp", "gd"),
            ticket: rewardIconSvg("ticket", "gd"),
            other: rewardIconSvg("other", "gd")
          };
          rewardParts.slice(0, 4).forEach(function (part) {
            var item = document.createElement("div");
            item.className = "gd-mission-rwitem";
            var ic = document.createElement("span");
            ic.className = "gd-mission-rwic";
            ic.setAttribute("aria-hidden", "true");
            ic.innerHTML = rwIcons[part.kind] || rwIcons.other;
            var txt = document.createElement("span");
            txt.className = "gd-mission-rwtxt";
            /* C-2 타일 — 작은 이름(현금) 위, 굵은 값(30만원) 아래. */
            var nm = document.createElement("small");
            nm.textContent = part.kind === "other" ? "보상" : part.name;
            var val = document.createElement("b");
            val.textContent = part.kind === "other" ? part.name : (part.value || "");
            txt.append(nm, val);
            item.append(ic, txt);
            rwRow.append(item);
          });
          rwSec.append(rwLbl, rwRow);
          row.append(rwSec);
        }
        var rewardEcho = document.createElement("small");
        rewardEcho.className = "gd-mission-reward-full gd-mission-sr";
        rewardEcho.textContent = q.reward || "";
        row.append(rewardEcho);
        /* [수락] — 알겠습니다로 닫아 버리지 않고, 그 항목을 할 수 있는 화면을 바로 연다.
           두 항목의 버튼이 같은 세로줄에 서도록 오른쪽 위에 고정한다(2026-12-18).
           2026-12-22 현민 님 "이동이 아니라 수락이라고 돼 있어 갖고 수락 누르면 그때부터 진행" —
           버튼 이름을 [이동]에서 [수락]으로 바꾼다(동작은 그대로 그 화면을 연다). */
        if (!q.cleared && !q.locked && !q.started) {
          var startBtn=document.createElement("button");
          /* 2027-01-01 — 1장 프롤로그(s1-0)는 에너지 없이 [▶ 스토리 시작] — 에메랄드·민트 특별 버튼. */
          var prologueQuest = q.prologue === true;
          startBtn.type="button"; startBtn.className="gd-quest-go " + (prologueQuest ? "is-story-start" : "is-accept-pulse");
          startBtn.textContent = prologueQuest ? "▶ 스토리 시작" : "시작 · ⚡5";
          startBtn.setAttribute("data-quest-start",q.id);
          startBtn.addEventListener("click",function(event){
            event.preventDefault(); event.stopPropagation();
            var result=window.SGBQuestStory.startQuest(q.id,getBusiness());
            if(!result.ok){
              if (result.reason === "energy") {
                /* 2027-01-01 (#72458 · #72470) — 가이드 스토리 카드 [시작 · ⚡5] 에서도 같은 에너지 부족 팝업. */
                if (window.SGBEnergy && typeof window.SGBEnergy.showEnergyShort === "function") window.SGBEnergy.showEnergyShort(getBusiness(), 5);
                else window.SGBEnergy.notice();
                startBtn.textContent="에너지 5개 필요";
              }
              return;
            }
            /* 2026-12-30 (c2-1230) — 부드러운 '톡' 소리 + 짧은 진동([15]). 시각적 도장 찍힘은 없앴다. */
            c2TapSound();
            c2Vibrate([15]);
            /* 2027-01-01 — 프롤로그 [▶ 스토리 시작]: 이 창을 닫고 남화노선 첫 만남(계약 장면)을 연다. */
            if (prologueQuest) {
              save();
              closeThenRun(function () { startPrologue(); });
              return;
            }
            var afterStart = function () {
              var updatedBusiness = getBusiness();
              var updated = chapterPresentation(pres.n, updatedBusiness);
              var active = updated && updated.quests.find(function(item) { return item.id === q.id; });
              // 조건을 이미 충족했다면 바로 [완료]로 갱신하고, 아니면 실제 퀘스트 화면을 연다.
              // 반환/상환과 스토리 장면은 기존 확인 과정을 유지한다.
              if (active && !active.ready && !active.pay && active.go && active.go !== "story"
                && typeof opts.openPanel === "function") {
                if (q.id === "s1-3" && updatedBusiness.story) updatedBusiness.story.storeAskDismissed = true;
                save();
                /* 2026-12-29 — [수락] 경로도 section 옵션(은행 예금/투자/대출·프로필 스탯/유품 등)을 넘겨
                   해당 카드로 스크롤하고, s9-2 는 행사 섭외(event 모드)로 보낸다. */
                var startRoute = {panel: active.go, options: null};
                try {
                  if (window.SGBQuestStory && typeof window.SGBQuestStory.questAcceptRoute === "function") {
                    startRoute = window.SGBQuestStory.questAcceptRoute(q.id, updatedBusiness) || startRoute;
                  }
                } catch (error) { /* 라우트 실패 시 기존 go 그대로 */ }
                /* 2026-12-30 (c2-1230) — 대사창이 완전히 닫힌 뒤에 연다(첫 화면이 스토리 비트면 비트가 온전히 뜨게). */
                closeThenRun(function () { opts.openPanel(startRoute.panel || active.go, startRoute.options || undefined); });
                return;
              }
              save();
              if (updated) { renderQuest(updated, infoForName(updated.guide || GUIDE_NAME), review); openDialog(); }
            };
            /* 2026-12-26 현민 님 — 5장 퀘스트([수락])는 시작 직후 그 퀘스트의 짧은 장면(startScene — 장각의 시비 등)을
               한 번 보여 주고 이어 간다. 장면이 없는 퀘스트는 예전처럼 바로 이어진다. */
            if (window.SGBQuestStory && typeof window.SGBQuestStory.startScene === "function"
              && window.SGBQuestStory.startScene(q.id, getBusiness(), afterStart)) return;
            afterStart();
          });
          actionBtn = startBtn;
        } else if (!q.cleared && q.ready) {
          var claimBtn = document.createElement("button");
          claimBtn.type = "button";
          claimBtn.className = "gd-quest-go is-claim";
          claimBtn.textContent = "완료";
          claimBtn.setAttribute("data-claim", q.id);
          claimBtn.setAttribute("aria-label", q.title + " 완료");
          claimBtn.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            claimQuestFromCard(q);
          });
          actionBtn = claimBtn;
        } else if (typeof opts.openPanel === "function" && q.go && !q.cleared) {
          var goBtn = document.createElement("button");
          goBtn.type = "button";
          goBtn.className = "gd-quest-go" + (q.locked ? " is-locked" : "");
          /* 11장 3,000만 원 반환 — [수락] 대신 [반환]. 은행 화면으로 넘어가지 않고 이 자리에서 남화노선이 받는다. */
          var isPayback = q.pay > 0 && q.kind === "returnMoney";
          goBtn.textContent = q.locked ? "잠김" : (isPayback ? "반환" : "수락");
          goBtn.setAttribute("data-go", q.go);
          /* 2026-12-24 현민 님 — '빚 8,000만 원의 시작' 완료 뒤 1장 '1호점의 불' [수락] 버튼을 깜빡여 시선을 끈다.
             [수락]을 누르면 남화노선 가이드와 함께 거둔다(storeAskDismissed). */
          var storeAskActive = false;
          if (q.id === "s1-3") {
            var askBiz = getBusiness();
            var askStory = askBiz && askBiz.story;
            var askCleared = askStory && Array.isArray(askStory.cleared) ? askStory.cleared : [];
            storeAskActive = Boolean(askStory && (Number(askStory.chapter) || 1) === 1
              && askCleared.indexOf("s1-1") >= 0 && askCleared.indexOf("s1-3") < 0
              && askStory.storeAskDismissed !== true);
            if (storeAskActive) goBtn.classList.add("is-accept-pulse");
          }
          /* 2026-12-24 현민 님 — 진행 가능한 [수락] 버튼은 모두 깜빡여 시선을 끈다([완료]는 is-claim). */
          if (!q.locked && !isPayback) goBtn.classList.add("is-accept-pulse");
          /* 2026-12-29 — [반환](s11-1)도 원래 색을 유지한 옅은 금빛 펄스로 깜빡인다. */
          if (!q.locked && isPayback) goBtn.classList.add("is-payback-pulse");
          if (isPayback) goBtn.setAttribute("data-pay", q.id);
          goBtn.setAttribute("aria-label", q.locked ? q.title + " 잠김" : (isPayback ? q.title + " 직접 하기" : q.title + " 수락"));
          if (q.locked) goBtn.disabled = true;
          goBtn.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (this.disabled) return;
            var payId = this.getAttribute("data-pay");
            if (payId) { openPayback(payId); return; }
            var key = this.getAttribute("data-go");
            if (!key || typeof opts.openPanel !== "function") return;
            /* 2026-12-30 (c2-1230) — 부드러운 '톡' 소리 + 짧은 진동([15]). 시각적 도장 찍힘은 없앴다. */
            c2TapSound();
            c2Vibrate([15]);
            /* 1호점의 불 [수락] → 남화노선 가이드·[수락] 깜빡임을 거둔다. */
            if (storeAskActive) {
              var askNow = getBusiness();
              if (askNow && askNow.story) askNow.story.storeAskDismissed = true;
              try { save(); } catch (error) { /* 저장 실패는 다음 저장에서 */ }
            }
            /* 2026-12-29 — [수락] 경로에 section 옵션을 넘기고 s9-2 는 행사 섭외로 보낸다. */
            var goRoute = {panel: key, options: null};
            try {
              if (window.SGBQuestStory && typeof window.SGBQuestStory.questAcceptRoute === "function") {
                goRoute = window.SGBQuestStory.questAcceptRoute(q.id, getBusiness()) || goRoute;
              }
            } catch (error) { /* 라우트 실패 시 기존 go 그대로 */ }
            /* 2026-12-30 (c2-1230) — 대사창이 완전히 닫힌 뒤에 연다(첫 화면이 스토리 비트면 비트가 온전히 뜨게). */
            closeThenRun(function () { opts.openPanel(goRoute.panel || key, goRoute.options || undefined); });
          });
          actionBtn = goBtn;
        }
        /* 버튼 줄 — DOM 순서는 [주 버튼] → [나중에] (기존 테스트가 row 의 첫 button 을 누른다),
           화면에는 row-reverse 로 [나중에] 왼쪽 · [주 버튼] 오른쪽. */
        var btnsBox = document.createElement("div");
        btnsBox.className = "gd-mission-btns";
        if (actionBtn) btnsBox.append(actionBtn);
        var laterBtn = document.createElement("button");
        laterBtn.type = "button";
        laterBtn.className = "gd-mission-later";
        laterBtn.textContent = "나중에";
        laterBtn.setAttribute("aria-label", "퀘스트 카드 닫기");
        laterBtn.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); finishQuest(); });
        btnsBox.append(laterBtn);
        row.append(btnsBox);
        questBox.append(row);
      }
      var focusTarget = (questBox && questBox.querySelector(".gd-quest-go:not(:disabled)")) || (questBox && questBox.querySelector(".gd-mission-later")) || questTopClose;
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }

    /* ── 돈을 내는 스토리 항목 — 인물이 서서 직접 받는다 (2026-12-18) ────────
       현민 님: "이동을 누르면은 아마 노선이 떠서 직접 반환할 수 있게 좀 해 봐."
       · 11장 3,000만 원 반환은 은행 화면이 아니라 남화노선이 이 자리에 서서 [3,000만 원 반환]을 받는다.
       · 누르면 quest-story.js 의 claim 이 그 자리에서 처리하고, 보상 팝업과 흑화 대사가 이어진다. */
    function moneyText(amount) {
      var value = Math.max(0, Math.round(Number(amount) || 0));
      if (value >= 100000000) return (value / 100000000) + "억원";
      if (value >= 10000) return Math.round(value / 10000) + "만원";
      return value.toLocaleString("ko-KR") + "원";
    }

    function openPayback(id) {
      var business = getBusiness();
      if (!business) return false;
      if (!window.SGBQuestStory || typeof window.SGBQuestStory.payQuestInfo !== "function") return false;
      var info = null;
      try { info = window.SGBQuestStory.payQuestInfo(id, business); } catch (error) { info = null; }
      if (!info) return false;
      /* 2026-12-21 (#51369) — 메인 quests[] 순차 진행: 차례가 안 온 항목은 반환·상환도 열지 않는다. */
      if (info.locked) return false;
      build();
      phase = "payback";
      questTopClose.hidden = true;
      setCornerClose(false);
      miniDone = null;
      current = { mode: "payback", id: id, info: info };
      pending = null;
      storyNext = null;
      dialog.classList.remove("is-story", "is-dialogue", "is-quest-accept");
      setCharacter(guideInfo(isDarkNow()));
      tagEl.textContent = info.kind === "returnMoney" ? "스토리 반환" : "스토리 상환";
      storyEl.hidden = true;
      cardEl.hidden = false;
      choiceBox.hidden = true;
      questBox.hidden = true;
      footEl.hidden = true;
      lineEl.hidden = false;
      lineEl.textContent = info.line;
      paybackBox.hidden = false;
      payBtn.textContent = info.label;
      payBtn.disabled = !info.canPay;
      /* 2026-12-29 — [3,000만 원 반환] 확인 버튼도 옅은 금빛 펄스로 깜빡인다(현금 부족으로 잠겼을 땐 끔). */
      payBtn.classList.toggle("is-payback-pulse", Boolean(info.canPay));
      payNoteEl.textContent = info.canPay ? info.note : info.note + " — 현금이 모자랍니다";
      openDialog();
      if (payBtn && !payBtn.disabled) payBtn.focus({ preventScroll: true });
      return true;
    }

    function confirmPayback() {
      if (!current || current.mode !== "payback") return;
      var info = current.info;
      var business = getBusiness();
      if (!business || !info) return;
      var result = null;
      try {
        result = window.SGBQuestStory && typeof window.SGBQuestStory.claim === "function"
          ? window.SGBQuestStory.claim(info.id, business) : null;
      } catch (error) { result = null; }
      if (!result || !result.ok) {
        var now = getBusiness();
        payNoteEl.textContent = (result && result.reason === "cash")
          ? "현금이 모자랍니다 · 보유 현금 " + moneyText(now && now.cash)
          : (result && result.reason === "cond")
            ? "다른 조건을 먼저 채워 주세요."
            : "지금은 처리할 수 없습니다.";
        return;
      }
      paybackBox.hidden = true;
      /* result.moved 는 넘어간 장 수(1)라 그대로 쓰면 '1장이 열렸습니다'가 된다 — 새 장 번호를 쓴다. */
      var extra = result.moved && result.state && result.state.chapter
        ? result.state.chapter + "장이 열렸습니다" : "";
      if (typeof window.SGBShowQuestPopup === "function") {
        window.SGBShowQuestPopup({
          badge: "스토리 퀘스트",
          title: info.title,
          rewards: result.told || "보상 지급 완료",
          rewardItems: result.rewardItems || [],
          extra: extra,
          /* 2026-12-20 — 11장 마지막 메인(3,000만 원 반환)처럼 환불·상원 창에서 받는 항목도
             보상 팝업을 닫으면 그 장의 완료 화면(장면 그림 모달)을 이어서 띄운다.
             (보통 메인 항목은 quest-story.js 의 팝업 onClose 가 띄우지만,
              돈을 내는 항목은 이 반환 창이 직접 claim 하므로 여기서 잇는다.) */
          onClose: function () {
            var notice = result.clearNotice;
            if (notice && notice.show && window.SGBQuestStory
              && typeof window.SGBQuestStory.showChapterClear === "function") {
              window.SGBQuestStory.showChapterClear(business, notice, function () {
                try { if (typeof window.SGBQuestRefresh === "function") window.SGBQuestRefresh(); } catch (error) { /* 무시 */ }
              });
            }
          },
        });
      }
      try { document.dispatchEvent(new CustomEvent("sgb-payback-done", { detail: { id: info.id } })); } catch (error) { /* 무시 */ }
      refreshChip();
    }

    function renderGuideLines() {
      hidePhoneScene();
      setFuneralScene(current && current.key === "contract");
      phase = "guide";
      questTopClose.hidden = true;
      setCornerClose(false);
      miniDone = null;
      if (paybackBox) paybackBox.hidden = true;
      dialog.classList.remove("is-story", "is-quest-accept", "is-tour");
      /* 2026-12-30 (c2-1230) — 인물 대화 모드: C-2 세이지 글래스 말풍선(하단 고정 · 화이트 78~90% + 블러). */
      dialog.classList.add("is-dialogue");
      tagEl.textContent = (current && LINE_TAGS[current.key]) || "첫걸음 길잡이";
      storyEl.hidden = true;
      cardEl.hidden = false;
      choiceBox.hidden = true;
      questBox.hidden = true;
      footEl.hidden = false;
      lineEl.hidden = false;
    }

    /* ---------- 대사 흐름 ---------- */

    function markChapter(n) {
      var business = getBusiness();
      if (!business) return;
      var state = guideStateOf(business);
      var chapters = Object.assign({}, state.chapters);
      chapters[String(n)] = true;
      var deferred = Object.assign({}, state.deferred);
      delete deferred["ch:" + n];
      business.guide = {
        seen: Object.assign({}, state.seen),
        done: state.done,
        deferred: deferred,
        chapters: chapters,
        updatedAt: Date.now(),
      };
      save();
      refreshChip();
    }

    function beginGuideLines(key, extraLines, finalStory) {
      var business = getBusiness();
      if (!business) return false;
      var state = guideStateOf(business);
      var darkNow = isDarkNow();
      /* 2026-12-20 — 지점 대사는 그 지점의 길잡이(POINT_SPEAKER)가 말한다.
         contract 만 남화노선, 나머지 지점은 노식. 흑화 뒤에도 지점은 남화노선이 나오지 않는다. */
      var speakerName = POINT_SPEAKER[key];
      var helperSpeaks = Boolean(speakerName && speakerName !== GUIDE_NAME);
      var body = helperSpeaks ? LINES[key]
        : ((darkNow && DARK_LINES[key]) ? DARK_LINES[key] : LINES[key]);
      if (!body || !body.length) return false;
      /* 이번 지점은 아직 저장 전에 보여 주므로(trigger가 먼저 mark한다) 지금 지점을 다시 넣어 센다. */
      var unseen = POINTS.filter(function (point) { return point === key || !state.seen[point]; });
      var lines = body.concat(extraLines || []);
      /* 이번이 마지막 지점이면 작별 인사를 덧붙이고 초반 가이드를 끝낸다. */
      var closing = unseen.length === 1 && unseen[0] === key;
      if (closing) lines = lines.concat(CLOSING);

      pending = null;
      storyNext = null;
      setCharacter(helperSpeaks ? storyCharInfo(speakerName, business) : guideInfo(darkNow));
      current = { mode: "guide", key: key, lines: lines, index: 0, finalStory: finalStory };
      renderGuideLines();
      paintLine();
      openDialog();
      if (nextBtn) nextBtn.focus({ preventScroll: true });
      return true;
    }

    /* ---------- 선택(스토리 받기 / 나중에 미루기) ---------- */

    function infoForName(name) {
      /* 2026-12-19 — 남화노선이 흑화 뒤(8장 반환 이후) 9장을 맡을 때는 흑화 그림·명패로 세운다. */
      if (!name || name === GUIDE_NAME) return guideInfo(isDarkNow());
      /* 2026-12-19 — 대사 줄의 화자가 STORY_CHARS 에 없는 인물(주인공 등)이면 남화노선 사진을 빌려 주지 않는다. 이름 첫 글자만 세운다. */
      if (!STORY_CHARS[name]) return { name: name, note: "", figure: "", photo: "", sd: "", framed: false, initial: String(name).slice(0, 1), offer: "", isGuide: false };
      return storyCharInfo(name, getBusiness());
    }

    /* 2026-12-21 — 주인공 이름 치환(2장 3번 조조 "혹시 {owner}이니?").
       게임의 실제 이름은 index.html state.charName 이고 opts.getPlayer 로 받는다(없으면 저장본·HUD 명패 순서로 읽는다). */
    function ownerName() {
      var name = "";
      try {
        if (typeof opts.getPlayer === "function") {
          var player = opts.getPlayer() || {};
          name = String(player.charName || "").trim();
        }
      } catch (error) { name = ""; }
      if (!name) {
        try {
          var saved = JSON.parse(window.localStorage.getItem("sgb_beta_profile") || "null");
          if (saved && typeof saved.charName === "string") name = saved.charName.trim();
        } catch (error) { /* 아래 HUD 명패로 */ }
      }
      if (!name) {
        var hud = document.getElementById("profileName");
        if (hud) name = String(hud.textContent || "").replace(/\s*\(건물주\)\s*$/, "").trim();
      }
      return name || "주인공";
    }
    function fillOwnerTokens(text) {
      return String(text == null ? "" : text).replace(/\{owner\}/g, ownerName());
    }

    function openOffer(offer) {
      var business = getBusiness();
      if (!business) return false;
      /* 2026-12-18 저녁 새 기획 — 흑화(9장 이전 반전) 뒤에도 8장 선전포고·9장 마지막 이사회의
         스토리 장면은 장이 넘어갈 때 그대로 보여 준다. 막는 것은 초반 지점(point) 제안뿐이다. */
      if (isDarkNow() && !(offer && offer.kind === "chapter")) return false;
      var info = null;
      var line = "";
      var normalized = null;
      if (offer && offer.kind === "point") {
        var st = STORY[offer.key];
        if (!st) return false;
        info = infoForName(st.char);
        line = st.offer || info.offer || "";
        normalized = { kind: "point", key: offer.key, line: line };
      } else if (offer && offer.kind === "chapter") {
        var pres = chapterPresentation(offer.chapter, business);
        if (!pres) return false;
        /* 12장 이사회는 지분 18.5% 이상일 때만 연다 — 15.5%에서는 장면도 열리지 않는다. */
        if (pres.gate && pres.gate.ok === false) return false;
        info = infoForName(pres.guide || GUIDE_NAME);
        line = pres.offer || info.offer || "";
        normalized = { kind: "chapter", chapter: pres.n, line: line };
      } else {
        return false;
      }
      build();
      pending = normalized;
      storyNext = null;
      renderOffer(normalized, info);
      return true;
    }

    function acceptOffer() {
      if (!pending) return;
      var business = getBusiness();
      if (!business) return;
      var offer = pending;
      pending = null;
      if (offer.kind === "point") {
        mark(offer.key);
        var st = STORY[offer.key];
        if (!st) { close(); return; }
        /* 이 스토리로 합류하는 인물 — join 이 있는 항목만 창이 닫힐 때 비용 0으로 들어온다.
           (2026-12-19 — 서하·노식 항목의 join 을 거둬 지금은 해당 항목이 없다.) */
        if (st.join) pendingJoin = { name: st.join.name, role: st.join.role };
        /* chapter 가 적힌 항목만 그 장을 본 것으로 표시한다(3장 건너뛰기 방지로 지금은 없음). */
        if (st.chapter) markChapter(st.chapter);
        /* 첫 계약은 남화노선의 독백을 마친 후 '아버지의 인연'으로 끝낸다. */
        if (offer.key === "contract" && beginGuideLines(offer.key, null, st)) return;
        storyNext = st.afterStory === "close" ? { kind: "close", point: offer.key } : { kind: "guide", key: offer.key };
        playStory(storyScenesOf(st), infoForName(st.char));
      } else if (offer.kind === "chapter") {
        var presOff = chapterPresentation(offer.chapter, business);
        if (!presOff) { markChapter(offer.chapter); close(); return; }
        /* 2026-12-25 현민 님 — 처음 시작하는 장이면 타이틀 카드(제 N장 · 제목 · 부제)를 먼저 띄운다.
           2026-12-26 — 2장(titleCard 예외)도 같은 타이틀 카드를 쓴다. */
        if (chapterTitlePending(business, offer.chapter)) {
          markChapterTitleSeen(offer.chapter);
          if (showChapterTitleCard(offer.chapter, function () { openAcceptedChapter(offer.chapter); })) return;
        }
        openAcceptedChapter(offer.chapter);
      }
    }

    /* [스토리 받기]로 장 제안을 수락한 뒤 — 그 장을 본 것으로 남기고 장면(또는 카드)을 연다. */
    function openAcceptedChapter(chapterN) {
      var business = getBusiness();
      if (!business) return;
      markChapter(chapterN);
      var pres = chapterPresentation(chapterN, business);
      if (!pres) { close(); return; }
      storyNext = { kind: "chapter", chapter: chapterN };
      /* 2026-12-21 — 장면을 중반(sceneAt)으로 미뤄 둔 장(2장)은 시작할 때 장면을 틀지 않고
         바로 그 장의 스토리 퀘스트 카드로 간다. 장각 장면은 s2-6 보상 수령 뒤에 1회 뜨다. */
      /* 2026-12-25 현민 님 — 잠시 내린 장면(scenePaused: 2장 첫 개업)도 장면 없이 바로 카드로. */
      if (pres.sceneAt || pres.scenePaused || !pres.scene) {
        storyNext = null;
        renderQuest(pres, infoForName(pres.guide || GUIDE_NAME));
        openDialog();
        return;
      }
      playStory(chapterSceneList(pres), infoForName(pres.guide || GUIDE_NAME));
    }

    function deferOffer() {
      if (!pending) return;
      var business = getBusiness();
      if (!business) return;
      var state = guideStateOf(business);
      var deferred = Object.assign({}, state.deferred);
      if (pending.kind === "point") {
        var st = STORY[pending.key];
        deferred[pending.key] = {
          kind: "point", key: pending.key, char: st ? st.char : GUIDE_NAME, at: Date.now(),
        };
      } else if (pending.kind === "chapter") {
        var pres = chapterPresentation(pending.chapter, business);
        deferred["ch:" + pending.chapter] = {
          kind: "chapter", chapter: pending.chapter,
          char: pres ? pres.guide : GUIDE_NAME, at: Date.now(),
        };
      }
      /* 본 것으로 처리하지 않는다 — seen/chapters 는 그대로 두고 deferred 에만 남긴다. */
      business.guide = {
        seen: Object.assign({}, state.seen),
        done: state.done,
        deferred: deferred,
        chapters: Object.assign({}, state.chapters),
        updatedAt: Date.now(),
      };
      save();
      pending = null;
      storyNext = null;
      close();
      refreshChip();
    }

    /* 2026-12-21 (#51452·#51465) — 노식을 점장 코인으로 뽑은 뒤, 개업 직후 막아 둔
       '첫 매장' 스토리 제안(첫 매장의 문 → 가게 문을 열다 · 구인 공고)을 이어서 띄운다.
       2026-12-29 — 면접 장면 삭제 뒤에는 startNosikCoinFilm 이 이 함수로 'open' 제안을 잇는다. */
    function queueOpenAfterNosik() {
      var business = getBusiness();
      if (!business || isDarkNow()) return false;
      var state = guideStateOf(business);
      if (state.seen.open) return false;
      if (!nosikOpenStoryReady(business)) return false;
      nextAfterClose = { kind: "point", key: "open" };
      return true;
    }

    function endStory() {
      clearFilm();
      if (phase !== "story") return;
      /* 여러 장면이면 다음 장면을 한 장만 보여 준다 — 누를 때마다 하나씩. */
      if (storyScenes && storyScenes.index < storyScenes.list.length - 1) {
        storyScenes.index += 1;
        renderStory(storyScenes.list[storyScenes.index], storyScenes.info);
        return;
      }
      storyScenes = null;
      if (!storyNext) return;
      var next = storyNext;
      storyNext = null;
      if (next.kind === "guide") {
        /* 스토리 장면이 끝나면 그 지점의 길잡이 대사로 이어진다. */
        beginGuideLines(next.key, null);
      } else if (next.kind === "close") {
        if (next.point === "openSeoha" && !openSeohaSeen()) mark(next.point);
        close();
      } else if (next.kind === "miniClose") {
        /* 미니 스토리 — 마지막 창의 버튼([닫기]·[다음])으로 끝까지 마쳤으니 close 이벤트가
           보상 지급(onClosed)을 이어 부른다. (2026-12-30 — 여기서만 miniArmed 를 켠다.) */
        miniArmed = true;
        close();
      } else if (next.kind === "chapterStart") {
        /* 2026-12-24 — '남화노선에게 전화' · 1장 '스토리 제안' 을 거치지 않고 바로 1장 장면으로. */
        if (!startChapterScene(next.chapter)) close();
      } else if (next.kind === "chapter") {
        var business = getBusiness();
        var pres = chapterPresentation(next.chapter, business);
        if (!pres) { close(); return; }
        /* 2026-12-29 현민 님 — 1장 시작 화면('아버지의 유산') [계속] 뒤에 남화노선 방문·부조금 대사
           ('아버지의 인연' 두 창)를 이어 띄운다. 그 두 창이 끝나면 storyNext {kind:"chapter"} 로
           다시 이 갈래로 돌아와 '아버님 부조금 3,000만 원' 안내 → 1장 스토리 퀘스트 카드로 이어진다. */
        if (next.chapter === 1 && afterChapterStory === "contract") {
          afterChapterStory = "";
          storyNext = { kind: "chapter", chapter: 1 };
          if (playStory(storyScenesOf(STORY.contract), infoForName(STORY.contract.char))) return;
          storyNext = null;
        }
        var showChapterCard = function () {
          var now = getBusiness();
          var cardPres = chapterPresentation(next.chapter, now) || pres;
          renderQuest(cardPres, infoForName(cardPres.guide || GUIDE_NAME), next.review);
        };
        /* 2026-12-25 현민 님 — 1장 '아버지의 유산' 장면([계속]) 직후, 남화노선의 아버님 부조금 3,000만 원
           안내 창을 1회 띄운 뒤 [확인]을 누르면 1장 스토리 퀘스트 카드로 이어진다.
           시작 현금에 이미 들어 있는 돈이라 현금은 건드리지 않는다(이중 지급 없음). */
        if (next.chapter === 1 && showNamhwaSupportNotice(business, showChapterCard)) return;
        showChapterCard();
      }
    }

    function finishQuest() {
      /* 2026-12-19 현민 님 — [닫기]는 창을 닫기만 한다. 스토리 창을 자동으로 이어서 열지 않는다. */
      close();
    }

    /* ---------- 노식 점장 배치 뒤 — 잠깐의 휴식 → 입구 노크 · 서하 (2026-12-19 현민 님) ---------- */

    function openSeohaSeen() {
      var business = getBusiness();
      if (!business) return true;
      var state = guideStateOf(business);
      return Boolean(state.seen.openSeoha);
    }

    /* 노식이 어느 매장(층·부지)의 점장 자리에 앉아 있는가. */
    function wonsuIsManager(business) {
      if (!business) return false;
      var i;
      var floors = Array.isArray(business.floors) ? business.floors : [];
      for (i = 0; i < floors.length; i += 1) {
        if (floors[i] && floors[i].manager === "노식") return true;
      }
      var lots = Array.isArray(business.lots) ? business.lots : [];
      for (i = 0; i < lots.length; i += 1) {
        if (lots[i] && lots[i].manager === "노식") return true;
      }
      return false;
    }

    function seohaIsStaff(business) {
      return Array.isArray(business && business.namedStaff) && business.namedStaff.some(function (person) {
        return person && person.name === "서하";
      });
    }
    function seohaIntroEligible(business) {
      /* 2026-12-21 (story-1221c) — 서하 영상(openSeoha)은 '서하가 실제로 알바(namedStaff)로 들어온 뒤'에만.
         예전에는 노식이 점장 자리에 앉기만 해도(wonsuIsManager) 무료 합류 + 영상이 자동으로 떴는데,
         새 1장 흐름(노식 배치 보상 → 직원 뽑기 코인 → 첫 직원 뽑기 확정으로 서하)과 겹치지 않게 거둔다.
         서하는 이제 직원 뽑기(management.js storySeoha)로만 namedStaff 에 들어온다. */
      return seohaIsStaff(business);
    }

    /* 다른 창·팝업이 떠 있는가 — 닫힌 뒤에 여유를 두고 연다. (가이드 창 자신도 포함) */
    function otherLayerShowing() {
      if (isDialogShowing()) return true;
      if (document.querySelector("dialog[open]")) return true;
      /* A backdrop inside an already closed panel can remain in the DOM. Only rendered layers can block this scene. */
      return Array.from(document.querySelectorAll(
        ".sgb-quest-pop-backdrop, .sgb-clear-pop-backdrop, .sgb-bank-start-backdrop, .int-picker, .sgb-draw-stage"
      )).some(function (layer) {
        return !layer.closest("[hidden]") && layer.getClientRects().length > 0 &&
          window.getComputedStyle(layer).visibility === "visible";
      });
    }

    function startOpenSeoha() {
      var business = getBusiness();
      if (!business) return false;
      var st = STORY.openSeoha;
      if (!st) return false;
      if (openSeohaSeen()) return false;
      /* 2026-12-21 (story-1221c) — 서하는 직원 뽑기 확정으로 이미 namedStaff 에 들어와 있다.
         예전처럼 여기서 무료 합류(joinStoryStaff)하지 않는다(중복·자동 합류 방지). */
      if (!seohaIsStaff(business)) return false;
      build();
      miniDone = null;
      pending = null;
      storyNext = { kind: "close", point: "openSeoha" };
      var info = infoForName(st.char);
      setCharacter(info);
      if (!playStory(storyScenesOf(st), info)) return false;
      openDialog();
      return dialog.open;
    }

    function tryShowAfterManager() {
      var business = getBusiness();
      if (!business) return false;
      if (isDarkNow() || openSeohaSeen() || !seohaIntroEligible(business)) { afterManagerBlockedAt = 0; return false; }
      /* 다른 창·팝업이 열려 있으면 — 100ms 마다 보고 있다가, 완전히 닫힌 뒤 500ms 여유를 두고 연다. */
      if (otherLayerShowing()) {
        afterManagerBlockedAt = Date.now();
        afterManagerTimer = window.setTimeout(function () {
          afterManagerTimer = 0;
          tryShowAfterManager();
        }, 100);
        return false;
      }
      if (afterManagerBlockedAt) {
        var since = Date.now() - afterManagerBlockedAt;
        if (since < 500) {
          afterManagerTimer = window.setTimeout(function () {
            afterManagerTimer = 0;
            tryShowAfterManager();
          }, 500 - since);
          return false;
        }
        afterManagerBlockedAt = 0;
      }
      return startOpenSeoha();
    }

    /* 노식 점장 배치 알림 · 기존 저장본 안전 확인 — 둘 다 같은 입구. 배치가 없으면 아무 일도 없다. */
    function scheduleAfterManager(delay) {
      /* 2026-12-24 현민 님 — '서하 등장(첫 알바 지원)' 장면 자동 팝업 제거.
         서하 인사는 s1-9 '직원 이라쓰고 가족이라 읽는다' 완료 뒤(seohaGreet)로 옮겼고,
         seoha-apply 영상은 '지난 이야기'의 지난 영상에서만 본다. */
      return false;
    }

    /* ---------- 1장 완료 뒤 짧은 인물 대사 대기열 (2026-12-21 · story-1221c) ----------
       quest-story.js claim 이 business.story.pendingLines 에 넣어 둔 키를, 다른 창·팝업이
       모두 닫힌 뒤 500ms 여유를 두고 맨 앞부터 하나씩 꺼내 보여 준다.
       · "nosikAlbaAsk" → 노식: "알바생 한 명이 필요할 것 같네요." (s1-8 노식 점장 배치 완료)
       · "seohaPlaced"  → 2026-12-25 현민 님 "그냥 빼줘" — 대사째 지웠다. 옛 저장본의 대기열에 남아 있어도 건너뛴다. */
    var pendingLineTimer = 0;
    var pendingLineBlockedAt = 0;
    function pendingLineQueue(business) {
      var story = business && business.story;
      return story && Array.isArray(story.pendingLines) ? story.pendingLines : [];
    }
    function tryShowPendingLine() {
      var business = getBusiness();
      if (!business) return false;
      var queue = pendingLineQueue(business);
      if (!queue.length) { pendingLineBlockedAt = 0; return false; }
      if (isDarkNow()) return false;
      var key = queue[0];
      /* 2026-12-24 현민 님 — s1-8 뒤 '스토리 대사'(nosikAlbaAsk) 팝업은 중복이라 뺐다.
         2026-12-25 현민 님 — s1-10 뒤 서하 '스토리 대사'(seohaPlaced)도 지웠다.
         이미 대기열에 남아 있는 옛 저장본도 건너뛰고 다음 대기열을 본다. */
      if (key === "nosikAlbaAsk" || key === "seohaPlaced" || !LINES[key] || !POINT_SPEAKER[key]) {
        business.story.pendingLines = queue.slice(1);
        save();
        return tryShowPendingLine();
      }
      if (otherLayerShowing()) {
        pendingLineBlockedAt = Date.now();
        pendingLineTimer = window.setTimeout(function () {
          pendingLineTimer = 0;
          tryShowPendingLine();
        }, 100);
        return false;
      }
      if (pendingLineBlockedAt) {
        var since = Date.now() - pendingLineBlockedAt;
        if (since < 500) {
          pendingLineTimer = window.setTimeout(function () {
            pendingLineTimer = 0;
            tryShowPendingLine();
          }, 500 - since);
          return false;
        }
        pendingLineBlockedAt = 0;
      }
      /* 보여 줄 대사는 먼저 대기열에서 빼고 저장한다 — 같은 대사가 두 번 나오지 않게. */
      business.story.pendingLines = queue.slice(1);
      save();
      return show(key);
    }
    function schedulePendingLine(delay) {
      if (pendingLineTimer) return true;
      var business = getBusiness();
      if (!business || !pendingLineQueue(business).length) return false;
      pendingLineTimer = window.setTimeout(function () {
        pendingLineTimer = 0;
        tryShowPendingLine();
      }, Math.max(0, Number(delay) || 0));
      return true;
    }

    /* ---------- 2장 중반 장면 대기열 (2026-12-21 · story-1221g) ----------
       quest-story.js claim 이 s2-6('2층에 조조·직원 배치') 보상을 주면 business.story.pendingScenes 에 "2" 를
       넣어 둔다. 다른 창·팝업이 모두 닫힌 뒤 500ms 여유를 두고, 그 장의 scene(장각 '첫 개업')을
       1회 보여 주고 sceneShown["2"]=true 로 남긴다. */
    var pendingSceneTimer = 0;
    var pendingSceneBlockedAt = 0;
    /* 2026-12-25 현민 님 — 미뤄 둔 장면(2장 장각 '첫 개업')을 닫으면 이어서 제안할 다음 장 번호. */
    var pendingSceneNextChapter = 0;
    function pendingSceneQueue(business) {
      var story = business && business.story;
      return story && Array.isArray(story.pendingScenes) ? story.pendingScenes : [];
    }
    function tryShowPendingScene() {
      var business = getBusiness();
      if (!business) return false;
      var queue = pendingSceneQueue(business);
      if (!queue.length) { pendingSceneBlockedAt = 0; return false; }
      var key = queue[0];
      var num = Math.floor(Number(key) || 0);
      var pres = num > 0 ? chapterPresentation(num, business) : null;
      if (!pres || !pres.scene || !Array.isArray(pres.scene.lines) || !pres.scene.lines.length) {
        business.story.pendingScenes = queue.slice(1);
        save();
        return tryShowPendingScene();
      }
      if (otherLayerShowing()) {
        pendingSceneBlockedAt = Date.now();
        pendingSceneTimer = window.setTimeout(function () {
          pendingSceneTimer = 0;
          tryShowPendingScene();
        }, 100);
        return false;
      }
      if (pendingSceneBlockedAt) {
        var since = Date.now() - pendingSceneBlockedAt;
        if (since < 500) {
          pendingSceneTimer = window.setTimeout(function () {
            pendingSceneTimer = 0;
            tryShowPendingScene();
          }, 500 - since);
          return false;
        }
        pendingSceneBlockedAt = 0;
      }
      /* 먼저 대기열에서 빼고 본 기록을 저장한다 — 같은 장면이 두 번 나오지 않게. */
      business.story.pendingScenes = queue.slice(1);
      if (!business.story.sceneShown || typeof business.story.sceneShown !== "object" || Array.isArray(business.story.sceneShown)) {
        business.story.sceneShown = {};
      }
      business.story.sceneShown[key] = true;
      save();
      function showDialogue() {
        build();
        pending = null;
        storyNext = { kind: "close" };
        miniDone = null;
        pendingSceneNextChapter = num + 1;
        var info = infoForName(pres.guide || GUIDE_NAME);
        setCharacter(info);
        if (!playStory([pres.scene], info)) return false;
        openDialog();
        return dialog.open;
      }
      /* 2026-12-24 현민 님 — 2장 중반 장각 '첫 개업' 실사 영상(janggak-1222.mp4) 자동 재생 제거.
         장면 카드(그림·대사)만 보여 주고, 영상은 '지난 이야기'의 지난 영상에서 다시 본다. */
      return showDialogue();
    }
    function schedulePendingScene(delay) {
      if (pendingSceneTimer) return true;
      var business = getBusiness();
      if (!business || !pendingSceneQueue(business).length) return false;
      pendingSceneTimer = window.setTimeout(function () {
        pendingSceneTimer = 0;
        tryShowPendingScene();
      }, Math.max(0, Number(delay) || 0));
      return true;
    }

    /* ---------- 스토리 합류 · 이어지는 제안 (2026-12-18) ---------- */

    /* 창이 닫힐 때 한 번만 — join 이 있는 스토리 항목의 인물을 비용 0으로 합류시킨다.
       실제 합류는 management.js 의 joinStoryStaff 가 맡는다(현금 차감 없음).
       2026-12-19 → 2026-12-22 — 예전에는 이 창이 닫힐 때마다 SGBHire.ensureStoryJoin 이
       서하·노식을 3장 진입 때 자동 합류시켰다. 이제 자동 합류는 없다(현민 님 "받기 버튼 누르기 전까지는
       보상이 안 들어오게") — ensureStoryJoin 은 이미 명단에 있는 사람의 earlyJoin 표시만 맞춘다. */
    function flushJoin() {
      var business = getBusiness();
      if (!business) return false;
      var result = null;
      if (pendingJoin) {
        var join = pendingJoin;
        pendingJoin = null;
        var fn = typeof opts.joinStoryStaff === "function" ? opts.joinStoryStaff
          : (window.SGBHire && typeof window.SGBHire.joinStoryStaff === "function" ? window.SGBHire.joinStoryStaff : null);
        if (typeof fn === "function") {
          try { result = fn(join.name, join.role); } catch (error) { result = null; }
        }
      }
      if (window.SGBHire && typeof window.SGBHire.ensureStoryJoin === "function") {
        try { window.SGBHire.ensureStoryJoin(business); } catch (error) { /* 다음 닫힘에서 다시 확인 */ }
      }
      refreshChip();
      return result;
    }

    /* 2026-12-29 현민 님 — "이장면 삭제해줘": 노식 '첫 점장 면접' 장면은 띄우지 않는다.
       입구(management.js 점장 코인 뽑기 직후 · index.html go("main"))는 그대로 불리므로
       장면 대신 본 기록(seen.openManager = true)만 남기고, 개업 뒤로 미뤄 둔 '첫 매장의 문'(open)
       제안을 이어서 띄운다(queueOpenAfterNosik → nextAfterClose → scheduleNextOffer).
       · seen.openManager 는 s1-2 '첫번째 점장'(nosikInterview) 완료 조건과 nosikOpenStoryReady 가 본다.
       · 이미 본 기록이 있으면 아무 일도 하지 않는다(같은 제안이 두 번 뜨지 않게). */
    function startNosikCoinFilm() {
      var business = getBusiness();
      if (!business || business.story?.nosikCoinDraw !== true) return false;
      if (guideStateOf(business).seen.openManager) return false;
      mark("openManager");
      if (!queueOpenAfterNosik()) return true;
      var showNext = function () {
        var next = nextAfterClose;
        nextAfterClose = null;
        if (next) scheduleNextOffer(next, 0);
      };
      if (window.setTimeout) window.setTimeout(showNext, 260);
      else showNext();
      return true;
    }

    function scheduleNextOffer(next, tries) {
      if (!next || next.kind !== "point") return false;
      var business = getBusiness();
      if (!business) return false;
      if (isDarkNow()) return false;
      var state = guideStateOf(business);
      if (state.seen[next.key]) return false;
      if (isDialogShowing()) {
        if ((tries || 0) < 8 && window.setTimeout) {
          window.setTimeout(function () { scheduleNextOffer(next, (tries || 0) + 1); }, 350);
        }
        return false;
      }
      return openOffer(next);
    }

    /* ---------- 등장 ---------- */
    function show(key, extraLines) {
      build();
      return beginGuideLines(key, extraLines);
    }

    /* 다른 창(건물 관리·부지·채용·뽑기 무대·스토리 창)이 떠 있어도 그 위에 겹쳐 뜨게 한다 —
       <dialog>는 나중에 연 것이 가장 위에 앉아서, 가이드를 닫으면 원래 창이 그대로 남는다.
       지점을 미뤄 두면 놓칠 수 있어 대기열은 두지 않았다. */
    function trigger(key) {
      if (key !== "managerDraw" && OFFER_ORDER.indexOf(key) < 0) return false;
      var business = getBusiness();
      if (!business) return false;
      var state = guideStateOf(business);
      if (isDialogShowing()) return false;
      if (state.seen[key]) return false;
      /* 2026-12-21 (#51452·#51465) — 첫 매장 개업 직후에는 노식의 '첫 매장을 여셨군요' 제안과
         '가게 문을 열다' 장면을 띄우지 않는다. 노식(점장) 뽑기 뒤로 미룬다. */
      if (key === "open" && !isDarkNow() && !nosikOpenStoryReady(business)) return false;

      /* 첫 채용과 첫 점장 뽑기가 겹치면 같은 대화에서 작별 인사 전에 안내한다.
         점장 뽑기는 스토리 장면 없이 기존처럼 가이드 대사만 보여 준다. */
      if (key === "managerDraw") {
        var firstHire = !state.done && !state.seen.hire;
        mark(key, firstHire);
        /* 2026-12-24 현민 님 — 첫 점장 뽑기(부점장) 뒤 노식 장면은 1페이지(본문+도움말)만. */
        return firstHire ? show("hire") : show(key);
      }
      if (state.done) return false;

      /* 흑화 뒤에는 스토리 장면을 절대 붙이지 않는다 — 예전처럼 흑화 대사만. */
      if (isDarkNow()) {
        mark(key);
        return show(key);
      }
      /* 가이드 지점 — 그 지점의 스토리 인물이 서서 '스토리 받기 / 나중에 미루기'를 묻는다.
         '나중에 미루기'를 누르면 본 것으로 처리하지 않으므로 다음에 이 지점이 다시 뜰 때 또 묻는다. */
      return openOffer({ kind: "point", key: key });
    }

    /* ---------- 2027-01-01 — 하진 시작 버튼 가이드 투어 (새 게임 첫 진입 7컷) ----------
       새 게임 complete() 뒤 하태후 은행 안내 [확인]을 누르면 시작한다(business.guide.seen.startTour 로 1회).
       좌우 메뉴 자동 접힘을 멈추고 펼쳐 둔 채, 안내 대상 버튼을 차례로 is-tour-glow 로 강조한다.
       1/7 인사 · 2/7 스토리 · 3/7 메인 퀘스트 · 4/7 서브 퀘스트 · 5/7 1층 미분양 · 6/7 직원 뽑기 · 7/7 마무리 인사.
       마지막 컷 [확인]으로 끝나며 — 여기서는 남화노선 첫 만남을 절대 띄우지 않는다(스토리 창의 [▶ 스토리 시작] 몫).
       text 안의 \n 은 줄바꿈, red 는 별도 줄(빨간 강조)로 그린다. */
    var TOUR_CUTS = [
      /* 1 / 7 — 첫 인사 (강조 버튼 없음) */
      { sel: [],
        text: "안녕하세요, 초보 건물주분. 건물주가 되신 것을 축하해요.\n저는 이 건물의 전 건물주인 하진이라고 합니다." },
      /* 2 / 7 — 왼쪽 맨 위 스토리 버튼 */
      { sel: [".hs.side-story[data-nav=\"story\"]"],
        text: "왼쪽 제일 위의 버튼은 **스토리 퀘스트**를 진행할 수 있는 **스토리 퀘스트** 버튼이에요.\n게임의 처음부터 끝까지 많은 보상이 있을 테니 무엇을 해야 될지 모를 때는 스토리부터 진행하는 걸 추천드립니다." },
      /* 3 / 7 — 메인 퀘스트 */
      { sel: [".hs.side-quest[data-nav=\"quest\"]"],
        text: "그 아래 **퀘스트** 버튼에서는 경영 수업(메인 퀘스트)과 일일 퀘스트를 챙길 수 있어요." },
      /* 4 / 7 — 서브 퀘스트 */
      { sel: [".hs.side-story[data-nav=\"story\"]"],
        text: "스토리 창 안 **'이번 장 항목'**을 펼치면 서브 퀘스트 3가지도 따로 확인할 수 있어요." },
      /* 5 / 7 — 가운데 1층 미분양 (마지막 줄 빨간 강조) */
      { sel: ["#s-main .hs.floor1[data-interior=\"1\"]"],
        text: "이곳이 건물주분의 매출을 책임질 건물의 매장을 들일 수 있는 층 버튼입니다.\n직접 누르셔도 되고 우측에 건물관리로 들어가셔도 되니 이용하실 때 참고하세요.",
        red: "첫 개업인 1층은 관리가 편한 편의점으로 고정되어 있어요. 이 점 참고해 주세요." },
      /* 6 / 7 — 점장·직원 뽑기 */
      { sel: [".nav-btn.nav-hire-mgr[data-nav=\"hire\"]", ".nav-btn.nav-staffhire[data-nav=\"staffHire\"]"],
        text: "아래 **점장 채용 · 직원 채용**에서 점장과 알바를 뽑아 매장에 배치하면 준비 끝이에요. 편하게 둘러보세요." },
      /* 7 / 7 — 마무리 인사 (강조 버튼 없음) */
      { sel: [],
        text: "건물주가 되신 걸 다시 한번 축하드립니다. 이번 생에선 삼국지의 장수들과 건물주로서 살아보는 꿈같은 경험을 즐겨 보세요." },
    ];

    function clearTourGlow() {
      for (var gi = 0; gi < tourGlowEls.length; gi += 1) {
        if (tourGlowEls[gi] && tourGlowEls[gi].classList) tourGlowEls[gi].classList.remove("is-tour-glow");
      }
      tourGlowEls = [];
    }

    function resumeTourMenus() {
      if (typeof opts.resumeSideMenus === "function") {
        try { opts.resumeSideMenus(); } catch (error) { /* 메뉴 자동 접힘 재가동 실패는 무시 */ }
      }
    }

    /* **강조** 표시를 <strong> 으로 바꾼다 — 나머지는 글자 그대로. \n 은 <br> 줄바꿈. */
    function renderTourLine(el, text) {
      el.replaceChildren();
      var lines = String(text || "").split("\n");
      for (var li = 0; li < lines.length; li += 1) {
        if (li > 0) el.append(document.createElement("br"));
        var parts = lines[li].split(/(\*\*[^*]+\*\*)/g);
        for (var pi = 0; pi < parts.length; pi += 1) {
          var part = parts[pi];
          if (!part) continue;
          if (part.length > 4 && part.slice(0, 2) === "**" && part.slice(-2) === "**") {
            var strong = document.createElement("strong");
            strong.className = "gd-tour-em";
            strong.textContent = part.slice(2, -2);
            el.append(strong);
          } else {
            el.append(document.createTextNode(part));
          }
        }
      }
    }

    function applyTourCut() {
      if (!tour) return;
      var cut = TOUR_CUTS[tour.index];
      if (!cut) return;
      clearTourGlow();
      var sels = cut.sel || [];
      for (var si = 0; si < sels.length; si += 1) {
        var target = null;
        try { target = document.querySelector(sels[si]); } catch (error) { target = null; }
        if (target) {
          target.classList.add("is-tour-glow");
          tourGlowEls.push(target);
        }
      }
      renderTourCard();
    }

    function renderTourCard() {
      if (!tour) return;
      var cut = TOUR_CUTS[tour.index];
      if (!cut) return;
      build();
      hidePhoneScene();
      setFuneralScene(false);
      phase = "tour";
      questTopClose.hidden = true;
      setCornerClose(false);
      miniDone = null;
      if (paybackBox) paybackBox.hidden = true;
      current = { mode: "tour", index: tour.index };
      dialog.classList.remove("is-story", "is-special-ssr", "is-dialogue", "is-quest-accept");
      dialog.classList.add("is-tour");
      setCharacter(infoForName("하진"));
      tagEl.textContent = "첫걸음 길잡이";
      storyEl.hidden = true;
      cardEl.hidden = false;
      choiceBox.hidden = true;
      questBox.hidden = true;
      footEl.hidden = false;
      lineEl.hidden = false;
      renderTourLine(lineEl, cut.text);
      if (cut.red) {
        lineEl.append(document.createElement("br"));
        var redLine = document.createElement("span");
        redLine.className = "gd-tour-red";
        redLine.textContent = cut.red;
        lineEl.append(redLine);
      }
      stepEl.replaceChildren();
      var total = TOUR_CUTS.length;
      for (var di = 0; di < total; di += 1) {
        var dot = document.createElement("i");
        dot.className = "gd-dot" + (di === tour.index ? " on" : "");
        dot.setAttribute("aria-hidden", "true");
        stepEl.append(dot);
      }
      stepEl.append(document.createTextNode((tour.index + 1) + " / " + total));
      nextBtn.textContent = tour.index >= total - 1 ? "확인" : "다음";
      openDialog();
      if (nextBtn) nextBtn.focus({ preventScroll: true });
    }

    function advanceTour() {
      if (!tour) return;
      if (tour.index >= TOUR_CUTS.length - 1) { finishButtonTour(); return; }
      tour.index += 1;
      applyTourCut();
    }

    function notifyTourFinish() {
      if (typeof opts.onTourFinish === "function") {
        try { opts.onTourFinish(); } catch (error) { /* 투어 뒤 스토리 안내 실패는 무시 */ }
      }
    }

    function finishButtonTour() {
      clearTourGlow();
      tour = null;
      tourEndedByFinish = true;
      if (dialog && dialog.open) {
        /* is-tour 는 close 이벤트가 정리한다 — 그때 메뉴 자동 접힘을 다시 켜고 onTourFinish 를 부른다. */
        close();
      } else {
        dialog.classList.remove("is-tour");
        resumeTourMenus();
        if (tourEndedByFinish) {
          tourEndedByFinish = false;
          notifyTourFinish();
        }
      }
    }

    function startButtonTour() {
      var business = getBusiness();
      if (!business) return false;
      var state = guideStateOf(business);
      if (state.seen.startTour) return false;
      if (isDialogShowing()) return false;
      /* 자동 접힘을 멈추고 좌우 메뉴를 펼쳐 둔다 — 다섯 컷의 강조 버튼이 화면에 그대로 보이게. */
      if (typeof opts.pauseSideMenus === "function") {
        try { opts.pauseSideMenus(); } catch (error) { /* 메뉴 일시 정지는 실패해도 투어는 진행 */ }
      }
      mark("startTour");
      build();
      tour = { index: 0 };
      applyTourCut();
      return true;
    }

    /* [▶ 스토리 시작] — 1장 프롤로그 뒤 남화노선 첫 만남(계약 장면)을 연다.
       기존 trigger("contract") 경로 그대로: 제안 → 대사 → 1장 타이틀 → '아버지의 유산' →
       '아버지의 인연' → '아버님 부조금 3,000만 원' → 1장 스토리 퀘스트 카드. */
    function startPrologue() {
      var business = getBusiness();
      if (!business) return false;
      var state = guideStateOf(business);
      if (state.seen.contract) return false;
      return trigger("contract");
    }

    /* 스토리 퀘스트 장이 넘어갔을 때 — 그 장의 인물이 서서 스토리 장면 → 스토리 퀘스트를 준다.
       이미 그 장의 인물을 봤거나(state.chapters) 대화창이 떠 있으면 아무것도 하지 않는다.
       2026-12-18 저녁: 흑화 뒤에도 8·9장 장면은 보여 준다(위 openOffer 처럼 chapter 제안은 허용). */
    function offerChapter(n) {
      var business = getBusiness();
      if (!business) return false;
      if (isDialogShowing()) return false;
      var num = Math.floor(Number(n) || 0);
      if (num < 1) return false;
      var pres = chapterPresentation(num, business);
      if (!pres) return false;
      var state = guideStateOf(business);
      /* 2026-12-26 현민 님 — 2장도 새 챕터 타이틀 카드('제 2장 · 첫 개업')로 시작한다.
         ① 이미 2장을 본 저장본(테스트 이동으로 1장을 다시 거쳐 2장으로 오는 경우 · 예전 2장 전용 카드만 본 저장본)이어도
            제 2장 타이틀 카드를 아직 안 봤으면 카드를 먼저 띄우고 2장 스토리 퀘스트 카드로 이어 간다.
            (예전에는 이미 본 장이면 여기서 false 로 끝나 1장 완료 뒤 아무 전환 화면이 없었다.) */
      if (state.chapters[String(num)]) {
        if (num === 2 && chapterTitlePending(business, num)) return startChapterScene(num);
        return false;
      }
      /* 2026-12-20 — 12장 진입 직후: 이사회 게이트(지분 18.5%)보다 등록된 오프닝(openingScene)을 먼저 1회 띄운다. */
      if (pres.openingScene && !pres.openingSeen && window.SGBQuestStory
        && typeof window.SGBQuestStory.playOpeningScene === "function") {
        var openedBefore = false;
        try {
          openedBefore = window.SGBQuestStory.playOpeningScene(business, num, function () { offerChapter(num); });
        } catch (error) { openedBefore = false; }
        if (openedBefore) return true;
      }
      /* 2026-12-24 현민 님 — 1장 남화노선 '스토리 제안'("이야기가 하나 있네. 잠깐 듣게.") 화면을
         빼고, 바로 1장 장면('아버지의 유산')을 띄운다. 다음 단계는 1장 스토리 퀘스트 카드. */
      if (num === 1) {
        /* 2027-01-01 — 1장 우회 가드: 남화노선 첫 계약 장면을 아직 안 봤고 프롤로그(s1-0)도 끝나지 않았으면
           장면으로 직행하지 않고 남화노선 첫 만남 제안(자네가 이 건물 주인인가?…)으로 보낸다. */
        var storyNow = business.story && typeof business.story === "object" ? business.story : {};
        var clearedNow = Array.isArray(storyNow.cleared) ? storyNow.cleared : [];
        if (!state.seen.contract && clearedNow.indexOf("s1-0") < 0) return openOffer({ kind: "point", key: "contract" });
        return startChapterScene(num);
      }
      /* 2026-12-26 현민 님 — 2장은 '스토리 제안' 화면 없이 바로 '제 2장 · 첫 개업' 타이틀 카드를 먼저 띄우고
         2장 스토리 퀘스트 카드로 이어진다 (장각 '첫 개업' 장면은 scenePaused 로 잠시 내려 둔 상태). */
      if (num === 2) return startChapterScene(num);
      /* 2026-12-24 현민 님 — "이장면 이미 서하가 일하고 있는데 중복돼 없애줘".
         서하가 안내하는 장(3장 건물의 부활·8장 동네 잔치)은 서하가 이미 매장에서 일하는 시점이다.
         장마다 따로 쓴 제안 한 줄(pres.offer)이 없으면 openOffer 가 STORY_CHARS.서하.offer
         ("있잖아, 이 가게에서 일하게 해 줄래? 첫 알바로." — 첫 알바 지원 때의 말)로 대신 채웠고,
         그래서 3장 진입 때 '스토리 제안' 화면에 그 말이 다시 떴다.
         → 서하가 안내하는 장은 제안 화면을 건너뛰고 바로 그 장의 장면부터 연다
           (다음 단계는 그 장 스토리 퀘스트 카드). 1·2장과 장 완료·퀘스트 흐름은 그대로다. */
      if (pres.guide === "서하") return startChapterScene(num);
      return openOffer({ kind: "chapter", chapter: num });
    }

    /* 2026-12-24 현민 님 — 1장 장면('아버지의 유산')을 스토리 제안 화면 없이 바로 연다.
       [계속]을 누르면 storyNext {kind:"chapter"} 로 1장 스토리 퀘스트 카드가 이어진다.
       ('남화노선에게 전화' 장면 뒤 offerChapter(1) · 스토리 창 [이동] · 미뤄 둔 1장 제안이 같은 길) */
    /* 첫 부조금 안내와 함께 새 게임의 미지급 지원금만 한 번 지급한다. */
    function showNamhwaSupportNotice(business, after) {
      if (!business) return false;
      if (!business.story || typeof business.story !== "object" || Array.isArray(business.story)) business.story = {};
      var story = business.story;
      if (story.namhwaSupportNotice === true) return false;
      if (typeof window.SGBShowChapterClear !== "function") return false;
      story.namhwaSupportNotice = true;
      if (business.pendingNamhwaSupport > 0) {
        business.cash = (Number(business.cash) || 0) + Number(business.pendingNamhwaSupport);
        business.pendingNamhwaSupport = 0;
      }
      save();
      window.SGBShowChapterClear({
        badge: "남화노선",
        title: "아버님 부조금 3,000만 원",
        line: "남화노선으로부터 아버님 부조금으로 3,000만 원을 받았습니다. 은행 대출 5,000만 원과 합쳐 빚 8,000만 원으로 시작합니다.",
        /* 2026-12-26 현민 님 — 제목·본문의 금액 금색 강조, 확인 버튼은 콤팩트 가운데 정렬. */
        highlight: "3,000만 원",
        compactButton: true,
        button: "확인",
        onClose: function () { if (typeof after === "function") after(); },
      });
      return true;
    }
    /* ── 2026-12-25 현민 님 — 매 장 시작 타이틀 카드 ─────────────────────────────
       "매 장 시작할때 몇 장 무슨 주제로 시작한다 이런거 띄어줄래?"
       장이 처음 시작될 때(장 진입 장면이 열리기 직전) 다크 네이비·골드 톤 타이틀 카드를 약 2.2초 띄우고
       부드럽게 페이드아웃하며 원래 흐름(after)으로 넘어간다. 화면을 누르면 즉시 넘어간다.
       같은 장은 두 번 띄우지 않는다 — business.story.titleSeen[키].
       2026-12-26 현민 님 — 2장도 다른 장과 같은 이 타이틀 카드로 시작한다(예전 2장 전용 카드 폐기).
       다만 예전에 2장 전용 카드('2장 · 첫 개업')를 본 기록 titleSeen["2"] 가 남아 있는 저장본은
       새 카드를 본 게 아니므로, 2장만 "2-intro" 키로 따로 남긴다 — 그래서 2장을 이미 지나온
       저장본에서도 1장 완료 → 2장 전환 때 '제 2장 · 첫 개업' 카드가 한 번 뜬다. */
    var CHAPTER_TITLE_MS = 2200;
    var chapterTitleTimer = 0;
    function chapterTitleSeenKey(n) {
      return Math.floor(Number(n) || 0) === 2 ? "2-intro" : String(Math.floor(Number(n) || 0));
    }
    function chapterTitlePending(business, n) {
      var story = business && business.story;
      var seen = story && story.titleSeen && typeof story.titleSeen === "object" ? story.titleSeen : {};
      return seen[chapterTitleSeenKey(n)] !== true;
    }
    function markChapterTitleSeen(n) {
      var business = getBusiness();
      if (!business) return;
      if (!business.story || typeof business.story !== "object") business.story = {};
      if (!business.story.titleSeen || typeof business.story.titleSeen !== "object" || Array.isArray(business.story.titleSeen)) {
        business.story.titleSeen = {};
      }
      business.story.titleSeen[chapterTitleSeenKey(n)] = true;
      try { save(); } catch (error) { /* 다음 저장에서 */ }
    }
    function showChapterTitleCard(n, after) {
      var business = getBusiness();
      var pres = business ? chapterPresentation(n, business) : null;
      if (!pres) { if (typeof after === "function") after(); return false; }
      var old = document.getElementById("sgbChapterIntro");
      if (old) old.remove();
      var dlg = document.createElement("dialog");
      dlg.id = "sgbChapterIntro";
      dlg.className = "sgb-chapter-intro";
      dlg.setAttribute("aria-label", "제 " + pres.n + "장 " + (pres.title || ""));
      var card = document.createElement("div");
      card.className = "sgb-chapter-intro-card";
      var num = document.createElement("span");
      num.className = "sgb-chapter-intro-num";
      num.textContent = "제 " + pres.n + "장";
      var rule = document.createElement("i");
      rule.className = "sgb-chapter-intro-rule";
      rule.setAttribute("aria-hidden", "true");
      var title = document.createElement("h2");
      title.className = "sgb-chapter-intro-title";
      title.textContent = pres.title || "";
      var line = document.createElement("p");
      line.className = "sgb-chapter-intro-line";
      line.textContent = pres.line || "";
      var skip = document.createElement("span");
      skip.className = "sgb-chapter-intro-skip";
      skip.textContent = "화면을 누르면 넘어가요";
      card.append(num, rule, title, line, skip);
      dlg.append(card);
      document.body.append(dlg);
      try { dlg.showModal(); } catch (error) { dlg.setAttribute("open", ""); }
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        window.clearTimeout(chapterTitleTimer);
        chapterTitleTimer = 0;
        dlg.classList.add("is-out");
        window.setTimeout(function () {
          try { if (dlg.open) dlg.close(); } catch (error) { /* 무시 */ }
          if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
          if (typeof after === "function") after();
        }, 300);
      };
      dlg.addEventListener("click", finish);
      dlg.addEventListener("cancel", function (event) { event.preventDefault(); finish(); });
      chapterTitleTimer = window.setTimeout(finish, CHAPTER_TITLE_MS);
      return true;
    }
    function startChapterScene(n) {
      var business = getBusiness();
      if (!business) return false;
      var pres = chapterPresentation(n, business);
      if (!pres) return false;
      /* 2026-12-25 현민 님 — 처음 시작하는 장이면 타이틀 카드를 먼저 띄운 뒤 이어서 장면을 연다. */
      if (chapterTitlePending(business, n)) {
        markChapterTitleSeen(n);
        if (showChapterTitleCard(n, function () { startChapterScene(n); })) return true;
      }
      build();
      pending = null;
      miniDone = null;
      storyNext = { kind: "chapter", chapter: n };
      markChapter(n);
      var info = infoForName(pres.guide || GUIDE_NAME);
      setCharacter(info);
      var scenes = pres.scenePaused ? [] : chapterSceneList(pres);
      /* 2026-12-26 현민 님 — 장면을 잠시 내린 장(2장 장각 '첫 개업')은 타이틀 카드 뒤
         장면 없이 바로 그 장의 스토리 퀘스트 카드로 간다.
         (2026-12-27 — 4장 '낡은 수첩'은 새 장면을 되살렸으므로 이제 scenePaused 가 아니다.) */
      if (!scenes.length) {
        storyNext = null;
        /* markChapter 뒤에 pres 를 다시 읽는다 — '이 장의 장면을 봤는가(chapterSeen)' 같은 조건(4장 s4-1 등)이
           방금 참이 돼 바로 [완료]로 보이게. */
        pres = chapterPresentation(n, business) || pres;
        renderQuest(pres, info);
        openDialog();
        return dialog.open;
      }
      if (!playStory(scenes, info)) { close(); return false; }
      openDialog();
      return dialog.open;
    }

    /* ---------- 2장 중반 스토리 비트 대화 (2026-12-21 · 2장 7단계 새 흐름) ----------
       management.js open() 이 화면을 열 때 showBeatForPanel(key) 를 부른다.
       quest-story.js pendingBeatFor(key, business) 가 돌려준 1회 대화(부동산 · 텃밭 · 명물 관리)를
       guide 대화창(gd-story)으로 띄우고, 닫히면 story.beats[key]=true 로 남긴 뒤(redirect 면 화면 전환). */
    function playBeat(payload, after) {
      var business = getBusiness();
      if (!business || !payload) return false;
      var info = infoForName(payload.who || "");
      return openMiniStory({
        kind: "beat", who: payload.who || "", title: payload.title || "", badge: payload.badge || "",
        kicker: payload.kicker || (info ? info.name : ""), art: payload.art || "",
        lines: payload.lines.slice(), pages: payload.pages || null,
      }, function () {
        var now = getBusiness();
        if (!now) return;
        try {
          if (window.SGBQuestStory && typeof window.SGBQuestStory.noteBeat === "function") {
            window.SGBQuestStory.noteBeat(payload.key, now);
          }
        } catch (error) { /* 다음에 다시 */ }
        if (typeof window.SGBQuestSave === "function") { try { window.SGBQuestSave(); } catch (error) { /* 무시 */ } }
        else { save(); }
        /* 2027-01-01 (estate-qdone-0101) — 부동산(s2-2 estateMoran) · 텃밭 재회(s2-3 jojoReunion)처럼
           대화만으로 끝나는 퀘스트는 대화를 마친 그 자리에서 완료 처리하고 보상 팝업(완료 화면)을 띄운다.
           부동산·지도(market) · 텃밭 관리(garden) 화면은 열지 않는다(메뉴로 직접 열 때는 그대로 열림). */
        if (payload.completeAfter && window.SGBQuestStory
          && typeof window.SGBQuestStory.completeBeatQuest === "function") {
          try { if (window.SGBQuestStory.completeBeatQuest(payload.key, now)) return; } catch (error) { /* 아래 기존 흐름 */ }
        }
        if (payload.redirect && typeof opts.openPanel === "function") {
          try { opts.openPanel(payload.redirect); } catch (error) { /* 무시 */ }
        } else if (typeof after === "function") {
          /* 2026-12-29 — 대화가 끝난 뒤에만 패널을 연다(대화 도중 뒤에 패널이 깔려 보이지 않게). */
          try { after(); } catch (error) { /* 무시 */ }
        }
      });
    }
    /* 2026-12-29 — management.open() 이 대기 중인 1회 대화 비트를 패널보다 먼저 띄우고,
       대화가 끝나면 after() 로 그 패널을 연다. */
    function playBeatForPanel(panelKey, after, preset) {
      var business = getBusiness();
      if (!business) return false;
      var payload = preset || null;
      if (!payload) {
        if (!panelKey || !window.SGBQuestStory || typeof window.SGBQuestStory.pendingBeatFor !== "function") return false;
        try { payload = window.SGBQuestStory.pendingBeatFor(panelKey, business); } catch (error) { payload = null; }
      }
      if (!payload) return false;
      return playBeat(payload, after);
    }
    var beatTimer = 0;
    var beatQueued = "";
    function beatLayersBlocking() {
      if (isDialogShowing()) return true;
      if (document.querySelector("#sgbStorySceneBackdrop, #sgbChapterTitleBackdrop, #sgbChapterClearBackdrop")) return true;
      return Array.from(document.querySelectorAll(
        ".sgb-quest-pop-backdrop, .sgb-clear-pop-backdrop, .sgb-bank-start-backdrop, .sgb-draw-stage"
      )).some(function (layer) {
        return !layer.closest("[hidden]") && layer.getClientRects().length > 0 &&
          window.getComputedStyle(layer).visibility === "visible";
      });
    }
    function showBeatForPanel(panelKey) {
      if (!panelKey || !window.SGBQuestStory || typeof window.SGBQuestStory.pendingBeatFor !== "function") return false;
      beatQueued = panelKey;
      if (beatTimer) return true;
      var attempt = function () {
        beatTimer = 0;
        var key = beatQueued;
        beatQueued = "";
        var business = getBusiness();
        if (!business) return false;
        /* 다른 팝업(퀘스트 완료 창·장면 모달 등)이 떠 있으면 잠시 뒤 다시 본다. 패널(betaPanel)은 열린 채로 둔다. */
        if (beatLayersBlocking()) {
          beatQueued = key;
          beatTimer = window.setTimeout(attempt, 160);
          return false;
        }
        var payload = null;
        try { payload = window.SGBQuestStory.pendingBeatFor(key, business); } catch (error) { payload = null; }
        if (!payload) return false;
        return playBeat(payload);
      };
      beatTimer = window.setTimeout(attempt, 240);
      return true;
    }

    /* 2026-12-21 — 1장 완료 영상 뒤 '2장 · 첫 개업' 전환 타이틀 카드의 [2장 시작].
       그 장을 본 것으로 남기고, 장면(sceneAt 으로 미뤄 둔 2장 장각 '첫 개업')은 건너뛰어
       바로 그 장의 스토리 퀘스트 카드를 연다. */
    function startChapter(n) {
      var business = getBusiness();
      if (!business) return false;
      var num = Math.floor(Number(n) || 0);
      if (num < 1) return false;
      var pres = chapterPresentation(num, business);
      if (!pres) return false;
      /* 2026-12-25 현민 님 — 처음 시작하는 장이면 타이틀 카드를 먼저 띄운 뒤 장의 스토리 퀘스트 카드를 연다.
         2026-12-26 — 2장도 다른 장과 같은 챕터 타이틀 카드를 쓴다(예전 titleCard 예외 없앰). */
      if (chapterTitlePending(business, num)) {
        markChapterTitleSeen(num);
        if (showChapterTitleCard(num, function () { startChapter(num); })) return true;
      }
      build();
      pending = null;
      storyNext = null;
      miniDone = null;
      markChapter(num);
      var info = infoForName(pres.guide || GUIDE_NAME);
      setCharacter(info);
      renderQuest(pres, info);
      openDialog();
      return true;
    }

    /* 이미 본 장의 인물 다시 짚기 — 장면을 처음부터 다시 틀지 않고, 그 장의 인물이
       메인 화면에 서서 한 줄(그 장의 line)과 이 장의 스토리 퀘스트 항목을 보여 준다. */
    function reviewChapter(n) {
      var business = getBusiness();
      if (!business) return false;
      if (isDialogShowing()) return false;
      var num = Math.floor(Number(n) || 0);
      if (num < 1) return false;
      var pres = chapterPresentation(num, business);
      if (!pres) return false;
      /* 2026-12-26 현민 님 — '제 N장' 챕터 타이틀 카드를 아직 안 본 장이면 퀘스트 카드보다 먼저 타이틀 카드를 띄운다.
         (2장을 예전에 지나온 저장본 · 테스트 이동으로 1장을 다시 거쳐 2장으로 돌아온 경우 등) */
      if (chapterTitlePending(business, num)) {
        markChapterTitleSeen(num);
        if (showChapterTitleCard(num, function () { reviewChapter(num); })) return true;
      }
      build();
      pending = null;
      storyNext = null;
      miniDone = null;
      /* 2026-12-19 — 다시 짚기(reviewChapter)는 renderOffer·renderStory 를 거치지 않고 바로 renderQuest 로
         들어와 명패(nameEl·noteEl)가 기본값(남화노선)에 머물렀다 — 9장에서 이름은 남화노선, 문구는
         '조조가 주는 스토리 퀘스트'처럼 어긋났다. 인물을 그 장의 안내자로 먼저 세운다. */
      setCharacter(infoForName(pres.guide || GUIDE_NAME));
      renderQuest(pres, infoForName(pres.guide || GUIDE_NAME), true);
      openDialog();
      return true;
    }

    /* 스토리 창(management.js renderStory)의 [이동] 버튼 — 창을 닫은 뒤 메인에서 그 장의 인물이 말을 건다.
       · 장면을 아직 안 봤으면: 기존 offerChapter 그대로(스토리 제안 → 스토리 장면 → 스토리 퀘스트).
       · 이미 본 장이면: 장면을 다시 틀지 않고 reviewChapter(인물이 이 장의 항목을 다시 짚는다). */
    function chapterFromStory(n) {
      var business = getBusiness();
      if (!business) return false;
      if (isDialogShowing()) return false;
      var num = Math.floor(Number(n) || 0);
      if (num < 1) return false;
      var state = guideStateOf(business);
      if (!state.chapters[String(num)]) {
        var pres = chapterPresentation(num, business);
        /* 2026-12-20 — 12장 오프닝은 이사회 게이트보다 먼저 — 아직 안 봤으면 먼저 띄운다. */
        if (pres && pres.openingScene && !pres.openingSeen && window.SGBQuestStory
          && typeof window.SGBQuestStory.playOpeningScene === "function") {
          var openedNow = false;
          try {
            openedNow = window.SGBQuestStory.playOpeningScene(business, num, function () { chapterFromStory(num); });
          } catch (error) { openedNow = false; }
          if (openedNow) return true;
        }
        /* 12장 이사회가 아직 열리지 않으면(지분 18.5% 미만) 장면 대신 조건과 항목을 다시 짚어 준다. */
        if (pres && pres.gate && pres.gate.ok === false) return reviewChapter(num);
        return offerChapter(num);
      }
      return reviewChapter(num);
    }

    /* 미뤄 둔 스토리가 있으면 그 인물이 다시 나타나 같은 선택을 묻는다.
       (상단 칩 · 스토리 창을 열 때 · 테스트에서 직접 호출) */
    function reofferPending() {
      var business = getBusiness();
      if (!business) return false;
      if (isDarkNow() || isDialogShowing()) return false;
      var state = guideStateOf(business);
      var ids = Object.keys(state.deferred);
      if (!ids.length) return false;
      ids.sort(function (a, b) {
        var ia = OFFER_ORDER.indexOf(a);
        var ib = OFFER_ORDER.indexOf(b);
        if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        var ca = Number(state.deferred[a] && state.deferred[a].chapter) || 0;
        var cb = Number(state.deferred[b] && state.deferred[b].chapter) || 0;
        return ca - cb;
      });
      for (var i = 0; i < ids.length; i += 1) {
        var item = state.deferred[ids[i]];
        if (!item) continue;
        if (item.kind === "chapter") {
          var num = Number(item.chapter) || 0;
          if (num > 0 && !state.chapters[String(num)]) {
            if (offerChapter(num)) return true;
          }
        } else {
          var key = item.key || ids[i];
          if (OFFER_ORDER.indexOf(key) >= 0 && !state.seen[key]) {
            if (openOffer({ kind: "point", key: key })) return true;
          }
        }
      }
      refreshChip();
      return false;
    }

    /* 미뤄 둔 스토리 — 어느 화면에서든(게임 화면 위 고정 칩) 이어 볼 수 있게.
       <dialog> 가 열려 있으면 그 창이 위(top layer)에 앉으므로 가려진다 — 창을 닫으면 다시 보인다. */
    function ensureChip() {
      if (chipEl) return chipEl;
      chipEl = document.createElement("button");
      chipEl.type = "button";
      chipEl.id = "gdDeferredChip";
      chipEl.className = "gd-deferred-chip";
      chipEl.hidden = true;
      chipEl.setAttribute("aria-label", "미뤄 둔 스토리 이어보기");
      var icon = document.createElement("span");
      icon.className = "gd-deferred-ic";
      icon.textContent = "📖";
      var label = document.createElement("span");
      label.className = "gd-deferred-tx";
      label.textContent = "미뤄 둔 스토리";
      chipWhoEl = document.createElement("b");
      chipWhoEl.className = "gd-deferred-who";
      chipWhoEl.textContent = "";
      var go = document.createElement("span");
      go.className = "gd-deferred-go";
      go.textContent = "이어보기";
      chipEl.append(icon, label, chipWhoEl, go);
      chipEl.addEventListener("click", function (event) {
        event.preventDefault();
        if (!reofferPending()) refreshChip();
      });
      document.body.append(chipEl);
      return chipEl;
    }

    function refreshChip() {
      if (!chipEl && !document.body) return;
      ensureChip();
      var business = getBusiness();
      var showChip = false;
      var who = "";
      if (business && !isDarkNow()) {
        var state = guideStateOf(business);
        var ids = Object.keys(state.deferred);
        ids.sort(function (a, b) {
          var ca = Number(state.deferred[a] && state.deferred[a].chapter) || 0;
          var cb = Number(state.deferred[b] && state.deferred[b].chapter) || 0;
          var ia = OFFER_ORDER.indexOf(a);
          var ib = OFFER_ORDER.indexOf(b);
          if (ia >= 0 && ib >= 0) return ia - ib;
          if (ia >= 0) return -1;
          if (ib >= 0) return 1;
          return ca - cb;
        });
        for (var i = 0; i < ids.length; i += 1) {
          var item = state.deferred[ids[i]];
          if (!item) continue;
          /* 2026-12-29 — 지점은 지금 제안 순서(OFFER_ORDER)에 있는 것만 이어보기로 본다(삭제된 openManager 등 제외). */
          var alive = item.kind === "chapter"
            ? !state.chapters[String(item.chapter)]
            : (OFFER_ORDER.indexOf(item.key || ids[i]) >= 0 && !state.seen[item.key || ids[i]]);
          if (alive) { showChip = true; who = item.char || GUIDE_NAME; break; }
        }
      }
      if (isDialogShowing()) showChip = false;
      chipEl.hidden = !showChip;
      if (showChip && chipWhoEl) chipWhoEl.textContent = who;
    }

    /* 본 지점을 저장본에 남긴다 — 한 번 본 가이드는 다시 나오지 않는다.
       미뤄 둔 기록(deferred)·이미 준 장(chapters)은 그대로 두고 지금 칸만 바꾼다. */
    function mark(key, firstHire) {
      var business = getBusiness();
      if (!business) return;
      var state = guideStateOf(business);
      var seen = Object.assign({}, state.seen);
      var deferred = Object.assign({}, state.deferred);
      if (firstHire) seen.hire = true;
      seen[key] = true;
      delete deferred[key];
      var done = state.done || POINTS.every(function (point) { return Boolean(seen[point]); });
      business.guide = {
        seen: seen,
        done: done,
        deferred: deferred,
        chapters: Object.assign({}, state.chapters),
        updatedAt: Date.now(),
      };
      save();
      refreshChip();
    }

    /* 테스트용 — 스토리 장면을 다시 보게 한다(현민 님 요청: 테스트 방법 하나).
       window.SGBGuide.resetStoryTest() 를 부르면 지점 seen·deferred·chapters 가 비고 done 도 false 가 된다.
       흑화 여부(business.story.namhwaDark)는 건드리지 않으니 함께 풀려면 SGBStory.setNamhwaDark(false). */
    function resetStoryTest(options) {
      var business = getBusiness();
      if (!business) return null;
      var keepChapters = Boolean(options && options.keepChapters);
      var prev = guideStateOf(business);
      business.guide = {
        seen: {},
        done: false,
        deferred: {},
        chapters: keepChapters ? Object.assign({}, prev.chapters) : {},
        updatedAt: Date.now(),
      };
      save();
      refreshChip();
      return guideStateOf(business);
    }

    /* ── 2026-12-24 현민 님 — 스토리 퀘스트 자동 열림 ─────────────────────────
       "스토리 퀘스트는 완료돼면 스토리 퀘스트 창이 열리게 해줄래 혹시 중간에 이벤트성 대사가 나오면
        대사나 상호작용 다 끝난후에 퀘스트창 열리게 해줘"
       · 지금 장의 첫 미완료 스토리 항목(quest-story.js autoTarget)이 '완료 가능(ready)'이 되거나,
         [완료]로 보상받아 다음 항목으로 넘어가면 스토리 퀘스트 카드(reviewChapter → renderQuest)를 저절로 연다.
       · 단, 이벤트성 대사·장면(스토리 제안·장면·길잡이 대사·미니 스토리·비트·대기열의 pendingLines/pendingScenes),
         보상 팝업·장 완료 화면·타이틀 카드·스탯 선택 창·뽑기 결과 무대·레벨업 팝업 같은 상호작용이
         떠 있거나 줄 서 있으면, 모두 닫히고 STORY_AUTO_IDLE_MS 만큼 잠잠해진 뒤에 연다.
       · 관리 패널(betaPanel)은 예외다 — 그 화면 안에서 조건을 채운 직후에도 바로 열려 [완료]를 누를 수 있게
         (단, 패널 안 입력칸에 글자를 치고 있는 동안은 기다린다).
       · 이미 스토리 카드가 열려 있으면 중복으로 다시 그리거나 깜빡이지 않는다.
       · 그 장의 장면(chapters[n])을 아직 안 봤으면 기존 장 제시(offerChapter → 장면 → 카드)에 맡긴다.
       1~12장 공용 — 어느 장이든 이 하나의 훅만 탄다. */
    var STORY_AUTO_POLL_MS = 240;
    var STORY_AUTO_IDLE_MS = 520;
    var storyAutoTimer = 0;
    var storyAutoLast = null;      /* 마지막으로 본 { chapter, id, ready, chapterSeen, clearedCount } */
    var storyAutoPending = null;   /* { chapter, id, reason: ready | next | initial } — 열기를 기다리는 카드 */
    var storyAutoBlockedAt = 0;    /* 마지막으로 상호작용에 막혔던 시각 */
    var storyAutoOpened = null;    /* 이 훅이 마지막으로 연 카드 */
    var storyAutoOpenCount = 0;
    var storyAutoMuted = {};       /* 사용자가 직접 닫은 항목은 같은 항목에 대해 다시 열지 않는다 */
    var storyAutoRetry = 0;

    function storyAutoDomBlocked() {
      if (typeof document === "undefined") return true;
      var main = document.getElementById("s-main");
      if (!main || !main.classList.contains("is-active")) return true;
      var dialogs = document.querySelectorAll("dialog[open]");
      for (var i = 0; i < dialogs.length; i += 1) {
        var dl = dialogs[i];
        if (!dl || typeof dl.getClientRects !== "function") { return true; }
        if (!dl.getClientRects().length) continue;
        /* 작업 패널(betaPanel)은 대기하지 않는다 — 그 안에서 조건을 채우면 바로 카드가 뜨게. */
        if (dl.id === "betaPanel") {
          var active = document.activeElement;
          if (active && dl.contains(active) && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return true;
          continue;
        }
        return true;
      }
      var overlays = document.querySelectorAll(
        ".sgb-quest-pop-backdrop, .sgb-clear-pop-backdrop, .sgb-bank-start-backdrop, .fm-modal:not([hidden]), .int-picker, #sheetWrap.on"
      );
      for (var j = 0; j < overlays.length; j += 1) {
        var ov = overlays[j];
        if (ov && typeof ov.getClientRects === "function" && ov.getClientRects().length) return true;
      }
      /* 뽑기 레버가 돌기 시작해 결과 무대(draw-reveal)가 열리기 전 440ms 구간도 기다린다. */
      var drawing = document.querySelector("#betaPanel .staff-draw-machine.is-drawing, #betaPanel .staff-draw.is-lever");
      if (drawing && typeof drawing.getClientRects === "function" && drawing.getClientRects().length) return true;
      /* 2026-12-31 — 3장 s3-4 '광고 모델 문의': [광고 협찬] 결과 화면(광고 대박 등 .influencer-verdict)을
         보는 동안에는 완료 카드를 띄우지 않고, [확인]으로 결과를 닫은 뒤에 카드를 연다. */
      var adResult = document.querySelector("#betaPanel .influencer-verdict");
      if (adResult && typeof adResult.getClientRects === "function" && adResult.getClientRects().length) return true;
      return false;
    }

    function storyAutoEventQueued(business) {
      /* 아직 창이 열리기 전 타이머·대기열 구간도 '이벤트성 대사가 나올 예정'으로 보고 기다린다. */
      if (beatQueued || beatTimer) return true;
      if (pendingLineTimer || pendingSceneTimer) return true;
      if (afterManagerTimer) return true;
      if (nextAfterClose) return true;
      var story = business && business.story;
      if (story) {
        if (Array.isArray(story.pendingLines) && story.pendingLines.length) return true;
        if (Array.isArray(story.pendingScenes) && story.pendingScenes.length) return true;
      }
      if (window.SGBLevelPopupQueue) {
        try {
          if (typeof SGBLevelPopupQueue.active === "function" && SGBLevelPopupQueue.active() === "stats") return true;
          if (typeof SGBLevelPopupQueue.pending === "function" && SGBLevelPopupQueue.pending().length) return true;
        } catch (error) { /* 레벨업 큐 확인 실패는 무시 */ }
      }
      return false;
    }

    function storyAutoTick() {
      var business = getBusiness();
      if (!business || !window.SGBQuestStory || typeof window.SGBQuestStory.autoTarget !== "function") return;
      var target = null;
      try { target = window.SGBQuestStory.autoTarget(business); } catch (error) { target = null; }
      if (!target) return;
      var cur = { chapter: Number(target.chapter) || 0, id: target.id || "", ready: Boolean(target.ready),
        chapterSeen: Boolean(target.chapterSeen), clearedCount: Number(target.clearedCount) || 0 };
      var prev = storyAutoLast;
      storyAutoLast = cur;
      if (!cur.id) { storyAutoPending = null; return; }
      /* 이미 스토리 카드가 열려 있으면 그 카드가 현재 항목을 보여 주고 있다 — 중복으로 열지 않는다. */
      if (dialog && dialog.open && phase === "quest" && current && current.mode === "quest") {
        storyAutoPending = null;
        storyAutoRetry = 0;
        return;
      }
      /* 장면을 아직 안 본 장이면 기존 장 제시(offerChapter → 장면 → 카드)에 맡긴다. */
      if (!cur.chapterSeen) { storyAutoPending = null; return; }
      var key = cur.chapter + ":" + cur.id;
      var sameQuest = Boolean(prev && prev.chapter === cur.chapter && prev.id === cur.id);
      var becameReady = cur.ready && !(sameQuest && prev && prev.ready);
      var changedQuest = Boolean(prev && prev.id && !sameQuest);
      var initial = !prev;
      if (becameReady || changedQuest || (initial && cur.ready)) {
        if (!storyAutoMuted[key]) {
          storyAutoPending = { chapter: cur.chapter, id: cur.id,
            reason: changedQuest ? "next" : (becameReady ? "ready" : "initial") };
          storyAutoRetry = 0;
        }
      }
      if (!storyAutoPending) return;
      if (storyAutoDomBlocked() || storyAutoEventQueued(business)) {
        storyAutoBlockedAt = Date.now();
        return;
      }
      if (storyAutoBlockedAt) {
        var since = Date.now() - storyAutoBlockedAt;
        if (since < STORY_AUTO_IDLE_MS) return;
        storyAutoBlockedAt = 0;
      }
      var want = storyAutoPending;
      storyAutoPending = null;
      storyAutoOpened = { chapter: want.chapter, id: want.id, reason: want.reason };
      storyAutoOpenCount += 1;
      var opened = false;
      try { opened = reviewChapter(want.chapter); } catch (error) { opened = false; }
      if (!opened) {
        storyAutoRetry += 1;
        if (storyAutoRetry <= 3) { storyAutoPending = want; storyAutoBlockedAt = Date.now(); }
        else { storyAutoRetry = 0; }
      }
    }

    var api = {
      trigger: trigger,
      show: show,
      close: close,
      /* 흑화 전환 — story.js 의 setNamhwaDark 만 부른다. 그림·명패·대사가 함께 바뀐다. */
      setDark: function (on) {
        dark = Boolean(on);
        if (dark && dialog && dialog.open && phase && phase !== "guide") close();
        applyDark();
        refreshChip();
        return dark;
      },
      isDark: function () { return isDarkNow(); },
      state: function () { return guideStateOf(getBusiness()); },
      lines: LINES,
      darkLines: DARK_LINES,
      closing: CLOSING,
      points: POINTS.slice(),
      name: GUIDE_NAME,
      story: STORY,
      storyChars: STORY_CHARS,
      phoneScene: PHONE_SCENE,
      offerChapter: offerChapter,
      startButtonTour: startButtonTour,
      startPrologue: startPrologue,
      startChapter: startChapter,
      reviewChapter: reviewChapter,
      chapterFromStory: chapterFromStory,
      showMiniStory: openMiniStory,
      /* 2장 중반 장면 대기열 — quest-story.js claim 이 부른다. */
      showPendingScene: function (delay) { return schedulePendingScene(delay); },
      /* 2장 1회 대화 비트 — management.js open() 이 화면을 열 때 부른다. */
      showBeatForPanel: showBeatForPanel,
      playBeatForPanel: playBeatForPanel,
      openPayback: openPayback,
      reofferPending: reofferPending,
      resetStoryTest: resetStoryTest,
      /* 노식 점장 배치 훅 · 기존 저장본 안전 확인 — management.js/interior.js 가 부른다. */
      startNosikCoinFilm: startNosikCoinFilm,
      /* 2026-12-24 현민 님 — 퀘스트 완료 직후 한 줄 '스토리 대사'(예: s1-9 뒤 서하 첫 인사)를
         바로 띄우고, 닫히면 onClosed 를 부른다. 다른 창 위에 겹쳐 뜼으며 닫으면 그 창으로 돌아간다. */
      showLine: function (key, onClosed) {
        var business = getBusiness();
        if (!business || !LINES[key] || !POINT_SPEAKER[key]) return false;
        build();
        var ok = beginGuideLines(key, null, null);
        if (!ok) return false;
        miniArmed = false;
        miniDone = typeof onClosed === "function" ? onClosed : null;
        if (dialog && !dialog.open) openDialog();
        return true;
      },
      /* 2026-12-21 (story-1221c) — 서하 영상은 직원 뽑기 확정(management.js storySeoha) 직후에만
         이 입구로 연다. 노식 점장 배치 직후 자동 재생은 거두었다(notifyWonsuPlaced 는 무동작). */
      startSeohaCoinFilm: function () {
        /* 2026-12-24 현민 님 — 서하 등장(seoha-apply) 장면 자동 팝업 제거. '지난 이야기'에서만 본다. */
        return false;
      },
      notifyWonsuPlaced: function () { return false; },
      ensureOpenSeoha: function () { return false; },
      /* 1장 완료 뒤 짧은 인물 대사 대사열 — quest-story.js claim 이 부른다. */
      showPendingLine: function (delay) { return schedulePendingLine(delay); },
      refreshChip: refreshChip,
      getBusiness: getBusiness,
      save: save,
      /* 2026-12-24 — 스토리 퀘스트 자동 열림 상태·수동 점검(검증용). */
      storyAuto: {
        status: function () { return { last: storyAutoLast, pending: storyAutoPending, opened: storyAutoOpened,
          count: storyAutoOpenCount, blockedAt: storyAutoBlockedAt, muted: Object.assign({}, storyAutoMuted) }; },
        tick: storyAutoTick,
        idleMs: STORY_AUTO_IDLE_MS
      },
    };
    window.SGBGuide.active = api;
    if (!storyAutoTimer && window.setInterval) storyAutoTimer = window.setInterval(storyAutoTick, STORY_AUTO_POLL_MS);
    refreshChip();
    return api;
  }

  window.SGBGuide = {
    create: createGuide,
    GUIDE_NAME: GUIDE_NAME,
    POINTS: POINTS,
    LINES: LINES,
    DARK_LINES: DARK_LINES,
    CLOSING: CLOSING,
    STORY: STORY,
    STORY_CHARS: STORY_CHARS,
    PHONE_SCENE: PHONE_SCENE,
    /* 뽑기·채용·스카우트 풀에서 빼야 하는 이름 — characters.js 의 목록과 같은 곳을 본다. */
    isGuideOnly: function (name) {
      return typeof isGuideOnlyCharacter === "function"
        ? isGuideOnlyCharacter(name)
        : name === GUIDE_NAME;
    },
    /* 전역 별칭 — 지금 살아 있는 가이드 창(createGuide 가 만든 하나)에 잇는다. */
    active: null,
    offerChapter: function (n) {
      return window.SGBGuide.active ? window.SGBGuide.active.offerChapter(n) : false;
    },
    /* 2027-01-01 — 새 게임 시작 버튼 투어(하진 5컷) · [▶ 스토리 시작] 프롤로그 입구 */
    startButtonTour: function () {
      return window.SGBGuide.active ? window.SGBGuide.active.startButtonTour() : false;
    },
    startPrologue: function () {
      return window.SGBGuide.active ? window.SGBGuide.active.startPrologue() : false;
    },
    /* 스토리 창의 [이동] — 그 장의 인물을 메인 화면에 세운다(2026-12-18). */
    chapterFromStory: function (n) {
      return window.SGBGuide.active ? window.SGBGuide.active.chapterFromStory(n) : false;
    },
    /* 서브서브 미니 스토리 대화창 — quest-story.js 의 showMiniStory 가 부른다. */
    showMiniStory: function (payload, onClosed) {
      return window.SGBGuide.active && typeof window.SGBGuide.active.showMiniStory === "function"
        ? window.SGBGuide.active.showMiniStory(payload, onClosed) : false;
    },
    /* 돈을 내는 스토리 항목(11장 3,000만 원 반환) — 인물이 서서 직접 받는 창을 연다(2026-12-18). */
    payback: function (id) {
      return window.SGBGuide.active && typeof window.SGBGuide.active.openPayback === "function"
        ? window.SGBGuide.active.openPayback(id) : false;
    },
    reofferPending: function () {
      return window.SGBGuide.active ? window.SGBGuide.active.reofferPending() : false;
    },
    resetStoryTest: function (options) {
      return window.SGBGuide.active ? window.SGBGuide.active.resetStoryTest(options) : null;
    },
    refreshChip: function () {
      if (window.SGBGuide.active) window.SGBGuide.active.refreshChip();
    },
  };
})();
