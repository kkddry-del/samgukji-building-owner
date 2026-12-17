/* =========================================================================
   초반 가이드 — 남화노선 (2026-12-15)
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
   ========================================================================= */
(function () {
  "use strict";

  var GUIDE_NAME = "남화노선";
  /* 명패 아래 한 줄 (2026-12-15 현민 님) — "캐릭터 설명란에 '어디 어디 그 회사 회장'이라고
     적어주고, 그리고 주인공 멘토라는 말도." → 회사 이름은 내가 정하되(남화그룹), 주인공의
     멘토라는 말을 넣는다. 아버지의 옛 친구라는 설정도 한 줄 안에서 같이 읽히게 둔다. */
  var GUIDE_NOTE = "남화막걸리 회장 · 아버지의 옛 친구 · 주인공의 멘토";

  /* 그림 — 대화에 서는 전신(assets/guide/)과 명패 사진 틀에서 바뀌는 SD(assets/sd/).
     SD는 장수 SD와 같은 규격(높이 256px·투명)이고, 사진↔SD 토글은 직원 상태창과
     같은 staff-status.css 의 .sst-photo 규칙을 그대로 쓴다. */
  var FIGURE_SRC = "assets/guide/" + encodeURIComponent(GUIDE_NAME) + ".webp";
  var SD_SRC = "assets/sd/" + encodeURIComponent(GUIDE_NAME) + ".webp";

  /* 흑화(반전 뒤) 그림 — 같은 인물의 두 번째 모습(2026-12-16). STORY 와 연결은
     아직 없다. story.js 의 SGBStory.setNamhwaDark(true) 가 setDark 를 부르면
     그때만 전신·명패 사진·SD·명패 한 줄이 아래 흑화판으로 바뀐다. */
  var FIGURE_DARK_SRC = "assets/guide/" + encodeURIComponent(GUIDE_NAME + "_흑화") + ".webp";
  var SD_DARK_SRC = "assets/sd/" + encodeURIComponent(GUIDE_NAME + "_흑화") + ".webp";
  var GUIDE_NOTE_DARK = "남화막걸리 회장";

  var POINTS = ["contract", "office", "open", "lot", "hire"];

  /* ---------- 대사 — 고칠 곳은 여기 한 곳 ----------
     회장님 말투(하게체)로 짧게. 아버지 친구라는 설정은 contract 첫 줄에서 한 번만 암시한다. */
  var LINES = {
    contract: [
      "여기 앉아서 도장 찍는 걸, 내가 서른 해 넘게 지켜봤네.",
      "자네 아버지가 몇 번이나 자랑하던 소리였어. 아들놈이 사장이 된다고.",
      "오늘부터 이 건물은 자네 이름일세. 서두르지 말고, 하나씩만 제대로 하게.",
    ],
    office: [
      "사장실은 넓을 필요 없네. 여기서 내리는 결정이 크면 되는 거지.",
      "빈 층부터 채우게. 빈 자리는 금방 소문이 나는 법일세.",
    ],
    open: [
      "첫 매장은 문 여는 순간이 제일 어렵지. …잘했네.",
      "파는 물건보다, 다시 올 손님을 남기는 장사가 오래 가네.",
    ],
    lot: [
      "부지 하나 얻는 건 판을 넓히는 일이지. 옆 건물 눈치도 보면서 사게.",
      "작게 세우고 크게 굴리게. 나도 그렇게 시작했네.",
    ],
    managerDraw: [
      "너무 많은 사람을 거느리는 것은 그만큼의 소비도 따른다네.",
      "많은 사람을 직원으로 데리고 있으면 쓰든 안 쓰든 월급이 계속 나가니 그 점 유의하게.",
    ],
    hire: [
      "사람을 들일 땐 실력만 보지 말게. 그 사람이 어디서 무엇을 배웠는지를 보게.",
      "월급은 아끼지 말고 자리는 아껴 주게. 다 먹고살러 온 사람들일세.",
    ],
  };

  /* 마지막 지점에서만 덧붙는 작별 인사 — 초반 구간이 여기서 끝난다. */
  var CLOSING = [
    "내 볼일은 여기까지네. 아버지 친구 노릇도 이쯤이면 충분하지.",
    "돈이 급해도, 이 건물에 건 이름은 팔지 말게. …그럼, 잘해 보게나.",
  ];

  /* ---------- 흑화 대사 — 반전 뒤에만 쓰는 말 ----------
     노션 「메인 게임 시나리오」 5·6장의 확정 흐름과 대사 초안을 여기에 옮겼다.
     지금은 아무도 부르지 않는다(반전 전에는 화면·대사·도감 어디에도 안 나온다).
     story.js 가 setDark(true) 를 부르면 show(key) 가 같은 지점에서 이 대사를 고른다. */
  var DARK_LINES = {
    /* 반전 장면 — 아버지의 유품 세 가지를 다 모은 뒤 */
    reversal: [
      "결국 알게 되었군.",
      "……어디까지 알아낸 건가?",
      "그래. 자네도 결국 아버지를 닮았군. 그렇다면 어디 한번 해보게.",
    ],
    /* 1억 원을 돌려주는 장면 — 채무 상환이 아니라 관계 단절 */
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
    /* 초반 다섯 지점을 흑화 상태에서 다시 지나갈 때(스토리 재시작·회상용) */
    contract: [
      "그 서명이 자네 아버지 목을 매단 서명이었지.",
      "빌린 돈은 갚게. 내 회사 몫은 내가 정하게.",
    ],
    office: [
      "사장실은 넓을 필요 없네. 내 눈에 띄지 않게 앉게.",
    ],
    open: [
      "문을 여는 건 쉽지. 문제는 닫히지 않게 하는 일이지.",
    ],
    lot: [
      "부지 하나로 판이 바뀌진 않네. 땅은 내가 더 많이 가졌으니까.",
    ],
    managerDraw: [
      "사람을 사 모으는군. 월급은 감당할 수 있겠나?",
    ],
    hire: [
      "사람을 들일 땐 어디서 무엇을 배웠는지 보게. 그게 자네의 약점일세.",
    ],
  };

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

  function guideStateOf(business) {
    var raw = business && business.guide;
    var saved = raw && typeof raw === "object" && raw.seen && typeof raw.seen === "object" ? raw.seen : null;
    var seen = saved ? saved : inferSeen(business);
    var allSeen = POINTS.every(function (key) { return Boolean(seen[key]); });
    return {
      seen: seen,
      done: Boolean(raw && raw.done) || allSeen,
      legacy: !saved,
    };
  }

  function createGuide(options) {
    var opts = options || {};
    var getBusiness = typeof opts.getBusiness === "function" ? opts.getBusiness : function () { return null; };
    var save = typeof opts.save === "function" ? opts.save : function () {};

    var dialog = null;
    var figure = null;
    var photoArt = null;
    var photoSd = null;
    var photoTap = null;
    var photoBadge = null;
    var nameEl = null;
    var noteEl = null;
    var lineEl = null;
    var stepEl = null;
    var nextBtn = null;

    var current = null;      /* { key, lines, index } */
    var sdView = false;
    var dark = false;        /* 흑화 전환 — 지금은 아무도 true 로 바꾸지 않는다 */

    /* ---------- 화면 만들기 ---------- */
    function build() {
      if (dialog) return dialog;
      dialog = document.createElement("dialog");
      dialog.className = "gd-dialog";
      dialog.id = "guideDialog";
      dialog.setAttribute("aria-labelledby", "gdGuideName");

      var scene = document.createElement("div");
      scene.className = "gd-scene";

      /* 초반 가이드 표식 — 화면 맨 위에 조용히 얹는다. */
      var tag = document.createElement("span");
      tag.className = "gd-tag";
      tag.textContent = "첫걸음 길잡이";
      scene.append(tag);

      var figureWrap = document.createElement("div");
      figureWrap.className = "gd-figure";
      figure = document.createElement("img");
      figure.src = FIGURE_SRC;
      figure.alt = GUIDE_NAME;
      figure.decoding = "async";
      figureWrap.append(figure);
      scene.append(figureWrap);

      var card = document.createElement("div");
      card.className = "gd-card";

      var head = document.createElement("div");
      head.className = "gd-head";

      /* 명패 사진 — 직원 상태창과 같은 틀·같은 규칙. 누르면 SD, 다시 누르면 사진. */
      var photo = document.createElement("div");
      photo.className = "sst-photo gd-photo";
      photoArt = document.createElement("div");
      photoArt.className = "sst-photo-art";
      var photoImg = document.createElement("img");
      photoImg.src = FIGURE_SRC;
      photoImg.alt = GUIDE_NAME + " 사진";
      photoImg.decoding = "async";
      photoArt.append(photoImg);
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
      photo.append(photoArt, photoSd, photoTap);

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
      card.append(head);

      lineEl = document.createElement("p");
      lineEl.className = "gd-line";
      lineEl.setAttribute("aria-live", "polite");
      card.append(lineEl);

      var foot = document.createElement("div");
      foot.className = "gd-foot";
      stepEl = document.createElement("span");
      stepEl.className = "gd-step";
      nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "gd-next";
      nextBtn.textContent = "다음";
      nextBtn.addEventListener("click", advance);
      foot.append(stepEl, nextBtn);
      card.append(foot);

      scene.append(card);
      dialog.append(scene);

      /* 배경·인물·카드 탭은 한 줄씩 진행하고, 버튼과 사진은 고유 동작만 처리한다. */
      dialog.addEventListener("click", function (event) {
        event.stopPropagation();
        if (event.target.closest("button")) return;
        advance();
      });
      dialog.addEventListener("cancel", function (event) {
        event.preventDefault();
        close();
      });
      dialog.addEventListener("close", function () {
        current = null;
      });

      document.body.append(dialog);
      applyDark();
      return dialog;
    }

    /* 흑화 그림·명패로 바꾼다 — 그림이 아직 안 만들어졌으면 빌드할 때 한 번 더 적용된다. */
    function applyDark() {
      if (dialog) dialog.classList.toggle("is-dark", dark);
      if (noteEl) noteEl.textContent = dark ? GUIDE_NOTE_DARK : GUIDE_NOTE;
      if (figure) figure.src = dark ? FIGURE_DARK_SRC : FIGURE_SRC;
      if (photoArt) {
        var art = photoArt.querySelector("img");
        if (art) art.src = dark ? FIGURE_DARK_SRC : FIGURE_SRC;
      }
      if (photoSd) photoSd.src = dark ? SD_DARK_SRC : SD_SRC;
    }

    function toggleSd() {
      sdView = !sdView;
      photoArt.hidden = sdView;
      photoSd.hidden = !sdView;
      photoTap.closest(".sst-photo").classList.toggle("is-sd", sdView);
      photoTap.setAttribute("aria-pressed", String(sdView));
      photoTap.setAttribute("aria-label", GUIDE_NAME + (sdView ? " 원래 사진 보기" : " SD 캐릭터 보기"));
      photoBadge.textContent = sdView ? "사진" : "SD";
    }

    function paintLine() {
      if (!current) return;
      lineEl.textContent = current.lines[current.index];
      stepEl.textContent = (current.index + 1) + " / " + current.lines.length;
      nextBtn.textContent = current.index >= current.lines.length - 1 ? "알겠습니다" : "다음";
    }

    function advance() {
      if (!current) return;
      if (current.index >= current.lines.length - 1) {
        close();
        return;
      }
      current.index += 1;
      paintLine();
    }

    function close() {
      if (!dialog || !dialog.open) { current = null; return; }
      dialog.classList.remove("is-on");
      /* 접히는 동안 그림이 남지 않게 잠깐 뒤에 닫는다(모션 줄이기면 바로). */
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) { dialog.close(); return; }
      window.setTimeout(function () { if (dialog.open) dialog.close(); }, 180);
    }

    /* ---------- 등장 ---------- */
    function show(key, extraLines) {
      build();
      var body = (dark && DARK_LINES[key]) ? DARK_LINES[key] : LINES[key];
      if (!body || !body.length) return false;
      var state = guideStateOf(getBusiness());
      /* 이번 지점은 아직 저장 전에 보여 주므로(trigger가 먼저 mark한다) 지금 지점을 다시 넣어 센다. */
      var unseen = POINTS.filter(function (point) { return point === key || !state.seen[point]; });
      var lines = body.concat(extraLines || []);
      /* 이번이 마지막 지점이면 작별 인사를 덧붙이고 초반 가이드를 끝낸다. */
      var closing = unseen.length === 1 && unseen[0] === key;
      if (closing) lines = lines.concat(CLOSING);

      current = { key: key, lines: lines, index: 0 };
      sdView = false;
      photoArt.hidden = false;
      photoSd.hidden = true;
      photoTap.closest(".sst-photo").classList.remove("is-sd");
      photoTap.setAttribute("aria-pressed", "false");
      photoTap.setAttribute("aria-label", GUIDE_NAME + " SD 캐릭터 보기");
      photoBadge.textContent = "SD";
      paintLine();

      if (!dialog.open) dialog.showModal();
      dialog.classList.add("is-on");
      if (nextBtn) nextBtn.focus({ preventScroll: true });
      return true;
    }

    /* 다른 창(건물 관리·부지·채용·뽑기 무대)이 떠 있어도 그 위에 겹쳐 뜨게 한다 —
       <dialog>는 나중에 연 것이 가장 위에 앉아서, 가이드를 닫으면 원래 창이 그대로 남는다.
       지점을 미뤄 두면 놓칠 수 있어 대기열은 두지 않았다. */
    function trigger(key) {
      if (key !== "managerDraw" && POINTS.indexOf(key) < 0) return false;
      var business = getBusiness();
      if (!business) return false;
      var state = guideStateOf(business);
      if (dialog && dialog.open) return false;
      if (state.seen[key]) return false;
      // 첫 채용과 첫 점장 뽑기가 겹치면 같은 대화에서 작별 인사 전에 안내한다.
      if (key === "managerDraw") {
        var firstHire = !state.done && !state.seen.hire;
        mark(key, firstHire);
        return firstHire ? show("hire", LINES.managerDraw) : show(key);
      }
      if (state.done) return false;
      mark(key);
      return show(key);
    }

    /* 본 지점을 저장본에 남긴다 — 한 번 본 가이드는 다시 나오지 않는다. */
    function mark(key, firstHire) {
      var business = getBusiness();
      if (!business) return;
      var state = guideStateOf(business);
      var seen = Object.assign({}, state.seen);
      if (firstHire) seen.hire = true;
      seen[key] = true;
      var done = state.done || POINTS.every(function (point) { return Boolean(seen[point]); });
      business.guide = { seen: seen, done: done, updatedAt: Date.now() };
      save();
    }

    return {
      trigger: trigger,
      show: show,
      close: close,
      /* 흑화 전환 — story.js 의 setNamhwaDark 만 부른다. 그림·명패·대사가 함께 바뀐다. */
      setDark: function (on) {
        dark = Boolean(on);
        applyDark();
        return dark;
      },
      isDark: function () { return dark; },
      state: function () { return guideStateOf(getBusiness()); },
      lines: LINES,
      darkLines: DARK_LINES,
      closing: CLOSING,
      points: POINTS.slice(),
      name: GUIDE_NAME,
    };
  }

  window.SGBGuide = {
    create: createGuide,
    GUIDE_NAME: GUIDE_NAME,
    POINTS: POINTS,
    LINES: LINES,
    DARK_LINES: DARK_LINES,
    CLOSING: CLOSING,
    /* 뽑기·채용·스카우트 풀에서 빼야 하는 이름 — characters.js 의 목록과 같은 곳을 본다. */
    isGuideOnly: function (name) {
      return typeof isGuideOnlyCharacter === "function"
        ? isGuideOnlyCharacter(name)
        : name === GUIDE_NAME;
    },
  };
})();
