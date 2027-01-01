/* =========================================================================
   부지 소형 건물 — 가게 밖(외부) 화면 · 가게 안(내부) 화면
   -------------------------------------------------------------------------
   · 2026-12-01 현민 님 통화: "나머지 UI도 … 카페 같은 거, 상점도 좀 만들어야",
     이어서 "내부 화면도 같은 화풍으로".
   · 1F 편의점 등 층별 매장 내부(interior.js)와 같은 껍데기(.int-dialog)를 쓰고,
     무대 배경만 건물마다 다른 그림이다.
   · 2026-12-14 현민 님 "왼쪽 부지 점장 1명·직원 1명 배치 추가"
     → 부지 상점도 점장 1명·직원 1명을 둘 수 있다. 이 팝업 윗줄에 점장·직원 카드를 두어
       배치된 사람을 바로 보고, [배치/변경]으로 그 자리에서 바꾸고, [상태]로 레벨·매출
       상태창을 연다. 아무도 붙이지 않은 상점은 지금처럼 무인 운영으로 돈다.
       배치·해제는 management.js의 SGBLotStaff(같은 저장본·같은 규칙)을 통한다.
   · 2026-12-14 현민 님 (같은 날 이어서)
       "왼쪽부지 첫화면은 외부에서 점장 직원 둘이 가게 안에 들어갔다 나왔다 하면서
        일하는 모습 보여주고 그앞에 시민 지나가는 모습으로 바꿔주고 가게 누르면
        지금처럼 안에 보이게 만들어줘"
       "지금은 캐릭터랑 배경 그림이 안맞아서 그렇게 바꿔보게"
       "내부화면 보일때는 캐릭터 안나오게 해주고"
     → 팝업의 첫 화면(view = exterior)을 **가게 밖**으로 바꾼다. 배경 그림(메인 화면의
       3D 카툰 거리, main-3d-toon-clean.webp)에서 왼쪽 부지 둘레만 잘라 무대로 쓰고,
       그 위에 가게 그림(ext-{업종}.webp)·상점 앞 돌길·잔디등·접지 그림자를 메인 화면과
       같은 자리·같은 크기로 다시 앉힌다. 배치된 점장·직원은 가게 문으로 들어갔다
       나왔다 하며 일하고(머리 위 이름표·가끔 말풍선), 앞 보도로 시민이 좌우로 지나간다.
       가게 그림을 누르거나 무대 오른쪽 위 [가게 안 보기]를 누르면 예전의 **가게 안**
       (interior) 화면으로 바뀐다 — 안에서는 점장·부점장·직원·손님 캐릭터를 **하나도**
       그리지 않고 인테리어 그림만 깔끔하게 보여 준다(사진풍 인테리어 위에 SD 캐릭터가
       서 있으면 그림이 안 맞아 보이던 것을 현민 님이 짚었다).
       안 → 밖으로 돌아오는 [← 가게 밖] 버튼도 무대 오른쪽 위에 둔다.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------- 건물 그림 (가게 밖) ----------
     assets/lot/ext-{id}.webp — 높이 640px로 맞춘 투명 webp. 자리·크기는 메인 화면
     (lots.js SITES[0] · ART)과 **같은 값**이라, 팝업의 가게 그림이 메인 화면의 그 건물과
     같은 비율로 선다. */
  var EXT = {
    foodtruck: {src: "assets/lot/ext-foodtruck.webp", w: 722},
    icecream: {src: "assets/lot/ext-icecream.webp", w: 557},
    cafe: {src: "assets/lot/ext-cafe.webp", w: 576},
    photo: {src: "assets/lot/ext-photo.webp", w: 588},
    locker: {src: "assets/lot/ext-locker.webp", w: 805},
    delivery: {src: "assets/lot/ext-delivery.webp", w: 730},
  };
  var EXT_H = 640;

  /* ---------- 가게 안 그림 (2026-12-14부터 캐릭터 없이 그림만) ---------- */
  var INTERIOR = {
    foodtruck: "assets/lot/int-foodtruck.webp",
    icecream: "assets/lot/int-icecream.webp",
    cafe: "assets/lot/int-cafe.webp",
    photo: "assets/lot/int-photo.webp",
    locker: "assets/lot/int-locker.webp",
    delivery: "assets/lot/int-delivery.webp",
  };

  /* ---------- 무대 자리 ----------
     메인 배경 그림(1670×941)에서 왼쪽 부지 둘레만 3:2로 잘라 쓴다(무대가 3:2라 딱 맞는다).
     무대 안의 모든 좌표(%)는 이 상자에 대한 값이다. 배경 그림은 조금도 손대지 않고,
     같은 그림을 확대해 그 위에 가게·길·사람을 메인 화면과 같은 자리에 다시 얹는다.
       · 건물 자리(ART)·잔디 터(PAD)·돌길(WALKWAY)·잔디등(LAMPS)은 lots.js의 SITES[0]·
         PATH와 같은 픽셀 값이다. 메인 쪽 자리를 고치면 여기도 같이 고친다. */
  var SCENE = {x0: 120, y0: 396, w: 343, h: 228.667};
  var BG = "assets/main-3d-toon-clean.webp";
  var BG_W = 1670, BG_H = 941;
  var ART = {x0: 203.2, x1: 396.9, y0: 404.5, y1: 588, cx: 300};
  var PAD = {x0: 170, x1: 418, y0: 480, y1: 609};
  var WALKWAY = {w: 46, top: 556, h: 100, src: "assets/lot/lot-path.webp"};
  var LAMPS = [
    {dx: -23.0, foot: 602, h: 15},
    {dx: 24.0, foot: 606, h: 15},
    {dx: -27.0, foot: 647, h: 18},
    {dx: 28.0, foot: 650, h: 18},
  ];
  var LAMP_SRC = "assets/lot/lot-gardenlamp-off.webp";
  var LAMP_ASPECT = 112 / 200;
  var GROUND_SRC = "assets/lot/lot-ground-0.webp";

  /* 업종별 문 자리(건물 그림 가로에 대한 비율) — lots.js PATH.door와 같은 값 */
  var DOOR = {foodtruck: 0.665, icecream: 0.835, cafe: 0.582, photo: 0.578,
              locker: 0.5, delivery: 0.596};

  /* ---------- 사람 ----------
     · 점장·직원(CREW) : 가게 문 앞에서 일하다 문으로 들어갔다 잠시 뒤 나온다.
       그림은 장수 SD(assets/sd/{이름}.webp)·직원 후보 그림 한 장이라 걷는 동작 대신
       살짝 오르내리며 걷고, 문에서 서서히 사라져 들어간 것처럼 보인다.
     · 시민(CITIZEN) : 메인 화면 손님과 같은 4칸 걷기 그림(assets/sd/lot/cust-0N-sheet).
     높이는 모두 메인 그림(1670×941) 픽셀 기준 — 무대가 3:2로 잘린 만큼 %로 바꿔 쓴다. */
  /* 발 높이·키(그림 1670×941 px) — 점장·직원은 가게 밑동(588) 바로 앞 잔뒤에 서고,
     시민은 그보다 조금 뒤(가게 쪽)로 지나간다. 앞의 낮은 담(600) 위로 발이 올라가지
     않도록 모두 598 안쪽에 둔다. */
  var CREW_FOOT = 597;
  var CREW_H = 77;
  /* 걷는 속도 — 메인 화면 손님의 3.4%/s(그림 1670px 기준 = 56.8px/s)를 무대 폭(SCENE.w)
     기준 %로 바꿨다. 점장·직원은 짐을 나르듯 조금 느릿하게 걷는다. */
  var CREW_SPEED = 48 / 343 * 100;
  var CITIZEN_FOOT = [583, 591];
  var CITIZEN_H = 71;
  var CITIZEN_SPEED = 56.8 / 343 * 100;
  var CITIZEN_SETS = ["cust-01", "cust-02", "cust-03", "cust-04", "cust-05", "cust-06"];
  var STAFF_FALLBACK = "assets/ambient/citizen-2.webp";

  /* 점장·직원이 문 앞에서 하는 짧은 대사 */
  var CREW_LINES = {
    cafe: ["커피 나갑니다~", "원두 채우고 올게요", "주문 확인했어요"],
    foodtruck: ["떡볶이 금방 나가요", "재료 채우고 올게요", "포장이요~"],
    icecream: ["아이스크림 채우고 올게요", "한 통 더 꺼낼게요", "잠깐만요~"],
    photo: ["필름 갈고 올게요", "사진 나왔습니다", "한 장 더 찍어 드릴게요"],
    locker: ["짐 정리하고 올게요", "3번 칸 비웠습니다", "잠깐 확인하고 올게요"],
    delivery: ["주문 하나 나갑니다", "배달통 채우고 올게요", "바로 나갈게요"],
  };
  var CITIZEN_LINES = ["여기 커피 맛있더라", "저녁 뭐 먹지", "오늘 날씨 좋네", "좀 비싼데?"];

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 무대 가로/세로 기준 비율 — 높이 %를 폭 %로 바꿀 때 쓴다(무대는 3:2). */
  var BASEPX_W = 1670, BASEPX_H = 941;

  var node = function (tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  function won(amount) {
    if (typeof formatWon === "function") return formatWon(amount);
    return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list, avoid) {
    var pool = list.filter(function (v) { return v !== avoid; });
    if (!pool.length) pool = list;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* 그림 픽셀 → 무대 % */
  function px(x) { return (x - SCENE.x0) / SCENE.w * 100; }
  function py(y) { return (y - SCENE.y0) / SCENE.h * 100; }
  function pw(w) { return w / SCENE.w * 100; }
  function ph(h) { return h / SCENE.h * 100; }
  function bottomAt(y) { return 100 - py(y); }

  /* 건물 그림 상자 — 메인 화면과 같은 자리 */
  function buildingBox(defId) {
    var art = EXT[defId] || EXT.cafe;
    var h = ART.y1 - ART.y0;
    var w = h * art.w / EXT_H;
    return {left: ART.cx - w / 2, top: ART.y1 - h, w: w, h: h, base: ART.y1, src: art.src};
  }
  function doorPx(defId) {
    var box = buildingBox(defId);
    var k = DOOR[defId] !== undefined ? DOOR[defId] : 0.5;
    return box.left + box.w * k;
  }

  function createLotInterior(config) {
    var getBusiness = config.getBusiness;
    var buildingName = config.getBuildingName || function () { return "내 건물"; };
    var openEstate = config.openEstate || function () {};
    var openStaffPanel = config.openStaffPanel || null;

    /* 2026-12-29 (qpulse-1229) — 진행 중인 메인 퀘스트 판정(부지 내부 퀘스트 깜빡임용). */
    function questPulse(id) {
      try {
        return Boolean(window.SGBQuestStory && typeof window.SGBQuestStory.pulseActive === "function"
          && window.SGBQuestStory.pulseActive(getBusiness(), id));
      } catch (error) { return false; }
    }

    var dialog = node("dialog", "int-dialog lot-int");
    dialog.setAttribute("aria-label", "부지 소형 건물");
    var panel = node("div", "int-panel");
    var head = node("header", "int-head");
    var heading = node("div", "int-heading");
    var lvBadge = node("span", "int-lv", "부지");
    var titleBox = node("div", "int-title-box");
    var titleText = node("h2", "", "부지 · 소형 건물");
    /* [자동 배치][닫기]가 윗줄에 서면서 좁은 화면(390)에서는 긴 건물 이름이
       "텃밭 테이…"처럼 잘렸다 — 한 줄 말줄임 대신 두 줄로 접어 이름을 다 보여 준다(2026-12-14). */
    titleText.style.whiteSpace = "normal";
    titleText.style.overflow = "visible";
    titleText.style.textOverflow = "clip";
    titleText.style.wordBreak = "keep-all";
    var subText = node("small", "", "");
    subText.style.whiteSpace = "normal";
    subText.style.overflow = "visible";
    subText.style.textOverflow = "clip";
    subText.style.wordBreak = "keep-all";
    titleBox.append(titleText, subText);
    heading.append(lvBadge, titleBox);
    var closeForm = document.createElement("form");
    closeForm.method = "dialog";
    var closeButton = node("button", "int-close int-exit", "닫기");
    closeButton.type = "submit";
    /* 층 매장 내부(interior.js)와 같은 [자동 배치] — 빈 점장·직원 자리만 채운다.
       2026-12-14 현민 님 "왼쪽 부지도 직원 점장 자동 배치 버튼 만들어줘". */
    var autoButton = node("button", "int-close int-auto", "자동 배치");
    autoButton.type = "button";
    autoButton.setAttribute("data-lot-auto", "");
    autoButton.style.marginRight = "10px";
    autoButton.style.whiteSpace = "nowrap";
    autoButton.addEventListener("click", function () {
      var sgb = api();
      if (!sgb || typeof sgb.autoAssign !== "function") return;
      var result = sgb.autoAssign(lotIndex) || {};
      pickFor = "";
      autoNotice = result.message ? {text: result.message, bad: !result.ok} : null;
      build();
    });
    closeForm.style.display = "flex";
    closeForm.style.alignItems = "center";
    closeForm.append(autoButton, closeButton);
    head.append(heading, closeForm);

    var body = node("div", "int-body");
    panel.append(head, body);
    dialog.append(panel);
    document.body.append(dialog);

    var lotIndex = 0;
    var view = "exterior";      /* exterior = 가게 밖(첫 화면) · interior = 가게 안 */
    var stageEl = null;
    var raf = 0;
    var last = 0;
    var actors = [];
    var bubbles = [];
    var bubbleLayer = null;
    var nextBubble = 0;
    var pickFor = "";
    var autoNotice = null;   // [자동 배치] 뒤 한 줄 안내 {text, bad}

    dialog.addEventListener("close", function () {
      stopLoop();
      actors = [];
      bubbles = [];
      bubbleLayer = null;
      stageEl = null;
      pickFor = "";
      autoNotice = null;
      view = "exterior";
    });

    function stopLoop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      nextBubble = 0;
    }
    function startLoop() {
      stopLoop();
      raf = window.requestAnimationFrame(tick);
    }

    function api() {
      return window.SGBLotStaff || null;
    }
    function staffState() {
      var sgb = api();
      if (!sgb || typeof sgb.state !== "function") return null;
      var state = sgb.state(lotIndex);
      return state && state.built ? state : null;
    }

    function lotOf(business) {
      return business && Array.isArray(business.lots) ? business.lots[lotIndex] || null : null;
    }
    function defOf(lot) {
      return (typeof lotBuildingDef === "function") ? lotBuildingDef(lot) : null;
    }
    function has(index) {
      var business = getBusiness();
      var lot = business && business.lots ? business.lots[index] : null;
      return Boolean(defOf(lot));
    }

    function open(index) {
      var business = getBusiness();
      if (!business) return;
      lotIndex = Number(index) || 0;
      pickFor = "";
      autoNotice = null;
      view = "exterior";       /* 열 때는 늘 가게 밖부터 */
      build();
      if (!dialog.open) dialog.showModal();
    }

    /* ---------- 사람 카드 ----------
       점장·직원 한 칸. 얼굴 · 이름 · Lv. · [배치/변경] · [상태].
       사람이 없으면 이름 자리에 "미배치", 상태 버튼은 숨긴다. */
    function staffCard(role, person, kind, state) {
      var card = node("div", "lot-staff-card is-" + kind);
      var face = node("span", "lot-staff-face");
      if (person && person.image) {
        var img = document.createElement("img");
        img.src = person.image;
        img.alt = "";
        img.decoding = "async";
        img.draggable = false;
        img.addEventListener("error", function () { img.remove(); face.textContent = "–"; });
        face.append(img);
      } else {
        face.textContent = person && person.name ? person.name.slice(0, 1) : "–";
      }
      var info = node("span", "lot-staff-body");
      var label = role + (person && person.level ? " · Lv." + person.level : "");
      var title = "미배치";
      if (person) title = person.name || (person.anonymous ? "알바 " + person.anonymous + "명" : "미배치");
      info.append(node("b", "", title));
      info.append(node("small", "", person
        ? (person.anonymous ? "알바 " + person.anonymous + "명 · 이름 없이 배치" : label)
        : (kind === "staff" ? "직원 1명까지 배치" : "점장 1명까지 배치")));
      card.append(face, info);

      var acts = node("span", "lot-staff-acts");
      var pickButton = node("button", "beta-action lot-staff-pickBtn",
        person ? "변경" : "배치");
      pickButton.type = "button";
      pickButton.setAttribute("data-lot-staff-pick", kind);
      pickButton.setAttribute("aria-expanded", String(pickFor === kind));
      pickButton.setAttribute("aria-label", role + (person ? " 변경" : " 배치") + " — 후보 열기");
      /* 2026-12-29 (qpulse-1229) — 4장 s4-5 '확장 매장 점장 임명' 진행 중: 부지 점장이 비어 있으면 [배치] 펄스. */
      if (kind === "manager" && !person && questPulse("s4-5")) {
        pickButton.classList.add("is-qpulse");
        window.requestAnimationFrame(function () {
          if (pickButton.isConnected) pickButton.scrollIntoView({ block: "nearest" });
        });
      }
      pickButton.addEventListener("click", function () {
        pickFor = pickFor === kind ? "" : kind;
        build();
      });
      acts.append(pickButton);
      if (person && person.name) {
        var statusButton = node("button", "lot-staff-status", "상태");
        statusButton.type = "button";
        statusButton.setAttribute("data-lot-staff-status", person.name);
        statusButton.setAttribute("aria-label", person.name + " Lv." + (person.level || 1) + " 상태창 열기");
        statusButton.addEventListener("click", function () {
          var sgb = api();
          if (sgb && typeof sgb.openStatus === "function") sgb.openStatus(person.name);
        });
        acts.append(statusButton);
      }
      card.append(acts);
      void state;
      return card;
    }

    /* 후보 목록 — 점장은 내가 뽑은 장수, 직원은 대기 직원·알바. 맨 위 "미배치"로 해제. */
    function staffPicker(kind, state) {
      var list = node("div", "lot-staff-pick");
      list.setAttribute("role", "group");
      list.setAttribute("aria-label", (kind === "manager" ? "점장" : "직원") + " 후보");
      var options = kind === "manager"
        ? [{name: "", label: "미배치", image: "", note: "점장 자리를 비웁니다"}]
          .concat(state.managerCandidates.map(function (person) {
            return {name: person.name, label: person.name, image: person.image,
              note: "Lv." + person.level + (person.here ? " · 지금 이 자리" : (person.garden ? " · " + person.garden : ""))};
          }))
        : [{name: "", label: "미배치", image: "", note: "직원 자리를 비웁니다"}]
          .concat(state.staffCandidates.map(function (person) {
            return {name: person.name, label: person.name || "알바 1명",
              image: person.image,
              note: person.anonymous ? "이름 없이 배치"
                : (person.here ? "Lv." + person.level + " · 지금 이 자리" : "Lv." + person.level)};
          }));
      if (options.length === 1) {
        list.append(node("small", "lot-staff-empty",
          kind === "manager" ? "아직 채용한 점장이 없습니다 — 점장 채용에서 장수를 뽑으세요."
            : "대기 중인 직원·알바가 없습니다 — 직원 채용에서 사람을 뽑으세요."));
      }
      options.forEach(function (option) {
        var row = node("button", "lot-staff-option");
        row.type = "button";
        row.setAttribute("data-lot-staff-choice", kind);
        row.setAttribute("data-lot-staff-name", option.name);
        var face = node("span", "lot-staff-face is-small");
        if (option.image) {
          var img = document.createElement("img");
          img.src = option.image;
          img.alt = "";
          img.decoding = "async";
          img.draggable = false;
          img.addEventListener("error", function () { img.remove(); face.textContent = "–"; });
          face.append(img);
        } else {
          face.textContent = option.name ? option.name.slice(0, 1) : "–";
        }
        var text = node("span", "lot-staff-body");
        text.append(node("b", "", option.label));
        text.append(node("small", "", option.note));
        row.append(face, text);
        row.addEventListener("click", function () {
          var sgb = api();
          if (!sgb) return;
          var result = kind === "manager"
            ? sgb.setManager(lotIndex, option.name)
            : sgb.setStaff(lotIndex, option.name);
          if (result && result.ok) {
            pickFor = "";
            autoNotice = null;
          } else if (result && result.reason === "slot") {
            pickFor = "";
          } else if (result && result.reason === "character") {
            pickFor = "";
          }
          build();
        });
        list.append(row);
      });
      return list;
    }

    function build() {
      var business = getBusiness();
      var lot = lotOf(business);
      var def = defOf(lot);
      body.replaceChildren();
      actors = [];
      bubbles = [];
      bubbleLayer = null;
      stopLoop();
      stageEl = null;
      if (!def) {
        titleText.textContent = "부지 · 빈 땅";
        subText.textContent = buildingName() + " 옆 부지";
        autoButton.hidden = true;
        var intr = lotIntruder();
        if (intr) {
          titleText.textContent = "왼쪽 부지 · 장사 지역";
          stageEl = node("div", "int-stage lot-int-stage is-ext");
          buildGround(stageEl);
          placeIntruder(stageEl, intr);
          body.append(stageEl);
        } else {
          body.append(node("p", "int-status", "이 부지에는 아직 건물이 없습니다."));
        }
        return;
      }
      var state = staffState();
      autoButton.hidden = false;
      autoButton.disabled = !state;
      var manager = state && state.manager ? state.manager : null;
      var staff = state && state.staff ? state.staff : null;
      var staffCount = state ? state.staffCount : 0;
      var income = state ? state.income
        : ((typeof lotIncomeAmount === "function") ? lotIncomeAmount(business, lot) : def.income);
      var side = lotIndex === 0 ? "왼쪽" : "오른쪽";
      var crewLine = manager
        ? "점장 " + manager.name + (staffCount ? " · 직원 " + staffCount + "명" : " · 직원 없음")
        : (staffCount ? "무인 운영 · 직원 " + staffCount + "명" : "무인 운영 중");
      titleText.textContent = side + " 부지 · " + def.name;
      /* "정산 +2,046원/회"가 두 줄로 접힐 때 숫자가 따로 떨어지지 않게 끊지 않는 칸을 넣는다. */
      subText.textContent = crewLine + " · 정산\u00A0+" + won(income) + "/회";
      dialog.setAttribute("aria-label", side + " 부지 " + def.name + " · " + viewName());

      /* 사람 줄 — 점장·직원 카드와 후보 목록 (SGBLotStaff가 없으면 예전처럼 무인 표시만) */
      if (state) {
        var staffBlock = node("div", "lot-staff-block");
        var staffHead = node("div", "lot-staff-head");
        staffHead.append(node("b", "", "매장 인력"));
        staffHead.append(node("small", "", "점장 1명 · 직원 " + state.slots + "명까지 · 부점장 없음"));
        if (lotIndex === 0 && config.openStaffDraw) {
          var draw = node("select", "int-assignment-draw lot-staff-draw");
          draw.setAttribute("aria-label", "직원 또는 점장 새로 뽑기");
          var prompt = node("option", "", "새로 뽑기");
          prompt.value = "";
          prompt.hidden = prompt.disabled = prompt.selected = true;
          var worker = node("option", "", "직원 새로 뽑기");
          worker.value = "staffHire";
          var managerOption = node("option", "", "점장 새로 뽑기");
          managerOption.value = "hire";
          draw.append(prompt, worker, managerOption);
          draw.addEventListener("change", function () {
            var key = draw.value;
            if (key !== "staffHire" && key !== "hire") return;
            dialog.close();
            config.openStaffDraw(key);
          });
          staffHead.append(draw);
        }
        staffBlock.append(staffHead);
        var staffRow = node("div", "lot-staff-row");
        staffRow.append(staffCard("점장", manager, "manager", state));
        staffRow.append(staffCard("직원", staff, "staff", state));
        staffBlock.append(staffRow);
        if (pickFor) staffBlock.append(staffPicker(pickFor, state));
        if (autoNotice) {
          var notice = node("p", "int-status lot-auto-notice", autoNotice.text);
          if (autoNotice.bad) notice.classList.add("bad");
          notice.style.margin = "2px 0 0";
          staffBlock.append(notice);
        }
        body.append(staffBlock);
      }

      /* 정산 줄 */
      var row = node("div", "int-pop lot-int-pop");
      var chip = node("span", "lot-chip", manager ? "점장 운영" : "무인 운영");
      var pay = node("span", "lot-pay");
      pay.append(node("b", "", "정산 +" + won(income)),
        node("i", "", " / 회 · " + (typeof salesIntervalText === "function" ? salesIntervalText() : "5초") + "마다"));
      var note = node("span", "lot-auto");
      if (state && manager) {
        var bonus = state.incomeNoStaff > 0
          ? Math.max(0, Math.round((state.income / state.incomeNoStaff - 1) * 1000) / 10) : 0;
        note.textContent = bonus > 0
          ? "인력 보너스 +" + bonus + "% (레벨·사기)"
          : (state.manager.level > 1 ? "Lv." + state.manager.level + " · 레벨 보너스 반영 중"
            : "Lv.1 · 레벨이 오르면 정산이 늘어납니다");
      } else if (state && staffCount) {
        note.textContent = "점장 없이 직원만으로 돌아갑니다";
      } else {
        note.textContent = "점장·직원 없이 스스로 돌아갑니다";
      }
      row.append(chip, pay, note);
      body.append(row);

      /* 무대 — 가게 밖(exterior) / 가게 안(interior) */
      var stage = node("div", "int-stage lot-int-stage");
      body.append(stage);
      stageEl = stage;
      curDef = def;
      curState = state;
      curManager = manager;
      curStaff = staff;
      curIncome = income;
      renderStage();

      /* 아래 카드 — 건물 설명과 부동산·직원 관리로 가는 길 */
      var cards = node("div", "int-cards lot-int-cards");
      var info = node("div", "lot-int-info");
      info.append(node("b", "", def.trait || ""));
      info.append(node("small", "", "건설비 " + won(def.cost) + " · 부지 1칸에 한 채 · 점장 1명·직원 1명 배치 가능"));
      cards.append(info);
      var actions = node("div", "lot-int-actions");
      var estate = node("button", "beta-action lot-int-estate", "부동산 관리 · 교체·철거");
      estate.type = "button";
      estate.addEventListener("click", function () {
        dialog.close();
        openEstate(lotIndex);
      });
      actions.append(estate);
      if (openStaffPanel) {
        var staffButton = node("button", "beta-action lot-int-staff", "직원 관리");
        staffButton.type = "button";
        staffButton.addEventListener("click", function () {
          var sgb = api();
          var label = (sgb && typeof sgb.label === "function" ? sgb.label(lotIndex) : side + " 부지")
            + " · " + def.name;
          dialog.close();
          openStaffPanel(label);
        });
        actions.append(staffButton);
      }
      cards.append(actions);
      body.append(cards);

      if (view === "exterior") startLoop();
    }

    /* build()가 잡아 둔 지금 상점 — 무대를 다시 그릴 때 쓴다. */
    var curDef = null, curState = null, curManager = null, curStaff = null, curIncome = 0;

    function viewName() {
      return view === "exterior" ? "가게 밖" : "가게 안";
    }

    function setView(next) {
      if (view === next) return;
      view = next;
      if (dialog.open) {
        dialog.setAttribute("aria-label",
          (lotIndex === 0 ? "왼쪽" : "오른쪽") + " 부지 " + (curDef ? curDef.name : "") + " · " + viewName());
      }
      renderStage();
    }

    /* ================= 무대 ================= */
    function renderStage() {
      var stage = stageEl;
      if (!stage) return;
      stopLoop();
      actors = [];
      bubbles = [];
      bubbleLayer = null;
      stage.replaceChildren();
      stage.classList.toggle("is-ext", view === "exterior");
      stage.classList.toggle("is-int", view === "interior");
      stage.style.backgroundImage = "";
      if (!curDef) return;
      if (view === "interior") buildInteriorStage(stage);
      else buildExteriorStage(stage);
    }

    /* ---------- 가게 안 ----------
       2026-12-14 현민 님 "내부화면 보일때는 캐릭터 안나오게 해주고".
       인테리어 그림 한 장만 깔고, 점장·부점장·직원·손님 스프라이트도 말풍선도 없다. */
    function buildInteriorStage(stage) {
      stage.style.backgroundImage = "url('" + (INTERIOR[curDef.id] || INTERIOR.cafe) + "')";
      stage.setAttribute("aria-label", curDef.name + " 가게 안 — 인테리어");
      stage.append(node("span", "le-chip le-chip-in", "가게 안"));
      stage.append(viewButton("← 가게 밖으로", "exterior", "가게 밖으로 나가기"));
    }

    /* ---------- 가게 밖 ---------- */
    function lotIntruder() {
      var api = window.SGBStoryIntruders;
      return lotIndex === 0 && api ? api.atLot(getBusiness())[0] : null;
    }

    function placeIntruder(stage, intr) {
      if (!intr) return;
      var actor = node("button", "lot-angry");
      actor.type = "button";
      actor.setAttribute("aria-label", intr.who + " 내쫓기 · " + intr.note);
      actor.dataset.intruderKey = intr.key;
      var turn = node("span", "lot-angry-turn");
      var img = node("img");
      img.src = intr.sprite;
      img.alt = "";
      img.draggable = false;
      turn.append(img);
      var mood = node("span", "lot-angry-mood");
      mood.setAttribute("aria-hidden", "true");
      mood.innerHTML =
        '<svg viewBox="0 0 32 32"><path fill="#ffda30" stroke="#a84407" d="M19 1 5 18h9l-3 13 16-20h-9z"/></svg>' +
        '<svg viewBox="0 0 32 32"><path fill="#45445e" stroke="#282443" d="M7 24a6 6 0 0 1-1-12 8 8 0 0 1 15-3 6 6 0 0 1 7 6 5 5 0 0 1-2 9Z"/><path stroke="#a1a4c5" fill="none" d="M9 13q2-7 9-4"/><path stroke="#69b9ff" d="m10 26-2 4m9-4-2 4m9-4-2 4"/></svg>' +
        '<svg viewBox="0 0 32 32" fill="#f52219"><path d="M11 5Q11 1 16 1T21 5L19 20H13Z"/><circle cx="16" cy="26" r="4"/></svg>';
      var tag = node("span", "lot-angry-tag", intr.who + " · " + intr.short);
      actor.append(turn, mood, tag);
      actor.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (actor.disabled) return;
        actor.disabled = true;
        if (!window.SGBStoryIntruders.openBanish(getBusiness(), intr.key, function () {
          if (dialog.open && stageEl === stage) build();
        })) actor.disabled = false;
      });
      stage.append(actor);
    }

    function buildGround(stage) {
      /* ① 배경 — 메인 배경 그림을 확대해 왼쪽 부지 둘레만 보이게 자른다. */
      var scene = node("div", "le-scene");
      scene.style.width = (BG_W / SCENE.w * 100) + "%";
      scene.style.height = (BG_H / SCENE.h * 100) + "%";
      scene.style.left = (-SCENE.x0 / SCENE.w * 100) + "%";
      scene.style.top = (-SCENE.y0 / SCENE.h * 100) + "%";
      var bg = document.createElement("img");
      bg.src = BG;
      bg.alt = "";
      bg.decoding = "async";
      bg.draggable = false;
      scene.append(bg);
      stage.append(scene);

      /* ② 잔디 터 — 배경에 인쇄된 초록 "부지 매입" 간판을 덮는다(메인 화면과 같은 패치). */
      var pad = node("span", "le-pad");
      pad.style.left = px(PAD.x0) + "%";
      pad.style.top = py(PAD.y0) + "%";
      pad.style.width = pw(PAD.x1 - PAD.x0) + "%";
      pad.style.height = ph(PAD.y1 - PAD.y0) + "%";
      pad.style.backgroundImage = "url('" + GROUND_SRC + "')";
      stage.append(pad);

    }

    function buildExteriorStage(stage) {
      stage.setAttribute("aria-label", curDef.name + " 가게 밖 — 점장·직원이 일하고 시민이 지나갑니다");
      var box = buildingBox(curDef.id);
      buildGround(stage);
      placeIntruder(stage, lotIntruder());
      /* ③ 상점 앞 돌길 — 문에서 앞 보도까지. 건물 그림 아래에 깔린다. */
      var path = node("span", "le-path");
      path.style.left = px(doorPx(curDef.id) - WALKWAY.w / 2) + "%";
      path.style.top = py(WALKWAY.top) + "%";
      path.style.width = pw(WALKWAY.w) + "%";
      path.style.height = ph(WALKWAY.h) + "%";
      path.style.backgroundImage = "url('" + WALKWAY.src + "')";
      stage.append(path);

      /* ④ 가게 그림 + 발밑 접지 그림자 */
      var bld = document.createElement("img");
      bld.className = "le-bld";
      bld.src = box.src;
      bld.alt = "";
      bld.decoding = "async";
      bld.draggable = false;
      bld.style.left = px(box.left) + "%";
      bld.style.top = py(box.top) + "%";
      bld.style.width = pw(box.w) + "%";
      bld.style.height = ph(box.h) + "%";
      stage.append(bld);

      var contact = node("span", "le-contact");
      contact.style.left = px(ART.cx - box.w * 0.55) + "%";
      contact.style.width = pw(box.w * 1.1) + "%";
      contact.style.bottom = bottomAt(ART.y1 - box.h * 0.02) + "%";
      contact.style.height = ph(box.h * 0.11) + "%";
      stage.append(contact);

      /* 밑동을 따라 잔디가 살짝 겹치는 띠는 여기서는 넣지 않는다 — 무대가 1:1보다
         크게 확대돼 그 띠(480×9)가 가로로 눌리며 글자처럼 얼룩져 보였다(2026-12-14).
         접지 그림자만으로도 건물이 잔디에 앉은 느낌이 난다. */

      /* ⑤ 낮은 잔디등 4개 — 낮 그림(꺼진 등)만 쓴다(팝업에는 밤 모드가 없다). */
      var door = doorPx(curDef.id);
      LAMPS.forEach(function (spot) {
        var wpx = spot.h * LAMP_ASPECT;
        var lamp = node("span", "le-lamp");
        lamp.style.left = px(door + spot.dx - wpx / 2) + "%";
        lamp.style.bottom = bottomAt(spot.foot) + "%";
        lamp.style.width = pw(wpx) + "%";
        lamp.style.height = ph(spot.h) + "%";
        lamp.style.backgroundImage = "url('" + LAMP_SRC + "')";
        stage.append(lamp);
      });

      /* ⑥ 사람 레이어 — 점장·직원은 문 앞, 시민은 그보다 살짝 앞/뒤 보도로 */
      var crewLayer = node("div", "le-layer le-crew-layer");
      var citizenLayer = node("div", "le-layer le-citizen-layer");
      stage.append(crewLayer, citizenLayer);

      /* ⑦ 말풍선 레이어 — 사람 위 */
      bubbleLayer = node("div", "lot-bubble-layer");
      bubbleLayer.setAttribute("aria-hidden", "true");
      stage.append(bubbleLayer);

      /* ⑧ 가게 그림을 누르면 가게 안 — 건물 위에 투명한 버튼을 덮는다. */
      var doorBtn = node("button", "le-door");
      doorBtn.type = "button";
      doorBtn.setAttribute("data-lot-view", "interior");
      doorBtn.setAttribute("aria-label", curDef.name + " 가게 안으로 들어가기");
      doorBtn.style.left = px(box.left - 4) + "%";
      doorBtn.style.top = py(box.top - 2) + "%";
      doorBtn.style.width = pw(box.w + 8) + "%";
      doorBtn.style.height = ph(box.h + 12) + "%";
      doorBtn.addEventListener("click", function () { setView("interior"); });
      stage.append(doorBtn);

      /* ⑨ 무대 위 표시 — 왼쪽 위 운영 표찰, 오른쪽 위 [가게 안 보기] */
      var ribbon = node("div", "lot-int-ribbon");
      ribbon.append(node("b", "", curManager ? "점장 운영" : "무인 운영"),
        node("i", "", curManager ? curManager.name + " 점장"
          : (curState && curState.staffCount ? "직원 " + curState.staffCount + "명 근무" : "직원 없이 24시간")));
      stage.append(ribbon);
      stage.append(viewButton("가게 안으로 →", "interior", "가게 안으로 들어가기"));

      /* ⑩ 사람 세우기 */
      placeCrew(crewLayer, "manager", curManager);
      if (curStaff && (curStaff.name || curStaff.anonymous)) placeCrew(crewLayer, "staff", curStaff);
      placeCitizen(citizenLayer, 0);
      placeCitizen(citizenLayer, 1);

      if (reduce.matches) {
        /* 움직임 줄이기 — 문 앞에 서 있는 모습 한 장면만 남긴다. */
        actors.forEach(function (a) { a.el.classList.remove("walking"); });
        var spot = actorAt("crew");
        if (spot) spawnBubble(pick(CREW_LINES[curDef.id] || CITIZEN_LINES), spot.x, headY(spot));
      }
    }

    function viewButton(label, target, aria) {
      var btn = node("button", "le-view", label);
      btn.type = "button";
      btn.setAttribute("data-lot-view", target);
      btn.setAttribute("aria-label", aria || label);
      btn.addEventListener("click", function () { setView(target); });
      return btn;
    }

    /* ---------- 사람 만들기 ---------- */
    function crewSprite(kind, person) {
      if (kind === "manager" && person && person.name) {
        return "assets/sd/" + encodeURIComponent(person.name) + ".webp";
      }
      if (person && person.image) return person.image;
      return STAFF_FALLBACK;
    }

    function placeCrew(host, kind, person) {
      if (!person) return;
      /* 좌표는 모두 무대 % — 문 자리(그림 px)를 %로 바꿔 쓴다. */
      var door = px(doorPx(curDef.id));
      var reach = pw(buildingBox(curDef.id).w * 0.17);
      var el = node("div", "le-person is-crew");
      el.setAttribute("data-role", kind);
      el.style.height = ph(CREW_H) + "%";
      el.style.bottom = bottomAt(CREW_FOOT) + "%";
      var flip = node("div", "le-flip");
      var img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.draggable = false;
      img.src = crewSprite(kind, person);
      img.addEventListener("error", function () { img.remove(); });
      flip.append(img);
      /* SD 액세서리 — 부지 상점 점장·직원 그림(.le-flip) 위에 같은 규칙으로 겹친다 (2026-12-19) */
      if (person.name && window.SGBAccessories) window.SGBAccessories.attach(flip, person.name);
      el.append(flip);
      var part = kind === "staff" && (!person.name || window.SGBRankUp.grade(person.name) === 1);
      var role = kind === "manager" ? "점장" : part ? "알바" : "직원";
      el.append(node("small", "le-tag crew-badge " + (part ? "part" : kind),
        role + (person.name ? " · " + person.name : "")));
      host.append(el);
      /* 자리 — 점장은 문 왼쪽, 직원은 문 오른쪽. 들어갔다 나오면 늘 제자리로 돌아온다.
         문 바로 앞을 비워 두어(1.3칸) 가게 입구가 사람에 가리지 않게 한다. */
      var side = kind === "manager" ? -1 : 1;
      var home = door + reach * 1.3 * side;
      var actor = {
        kind: "crew", role: kind, el: el, flip: flip, img: img,
        x: home, door: door, reach: reach, home: home,
        bottom: bottomAt(CREW_FOOT), h: ph(CREW_H),
        state: "work", t: 0, until: rand(1.2, 3.4), dir: side,
        name: person.name || "",
      };
      setX(actor, actor.x);
      face(actor, side > 0 ? 1 : -1);
      actors.push(actor);
      return actor;
    }

    function placeCitizen(host, index) {
      var el = node("div", "le-person is-citizen");
      var box = node("div", "le-frame");
      var strip = node("div", "le-strip");
      box.append(strip);
      el.append(box);
      host.append(el);
      var actor = {
        kind: "citizen", index: index, el: el, strip: strip, img: null,
        x: 50, bottom: bottomAt(CITIZEN_FOOT[index]), h: ph(CITIZEN_H),
        state: "wait", t: -(index ? rand(2.4, 6.0) : rand(0.4, 2.2)), dir: 1, key: "",
      };
      el.style.height = actor.h + "%";
      el.style.bottom = actor.bottom + "%";
      if (reduce.matches) {
        actor.x = index === 0 ? 26 : 74;
        dressCitizen(actor, CITIZEN_SETS[index]);
        setX(actor, actor.x);
        face(actor, index === 0 ? 1 : -1);
        actor.state = "off";
      } else {
        el.classList.add("is-off");
      }
      actors.push(actor);
      return actor;
    }

    function dressCitizen(actor, key) {
      actor.key = key;
      actor.strip.style.width = "400%";
      actor.strip.style.backgroundImage = "url('assets/sd/lot/" + key + "-sheet.webp')";
      /* 높이 %를 폭 %로 — 무대가 3:2라 같은 %라도 세로가 가로의 2/3다. */
      actor.el.style.width = (actor.h * (BASEPX_H / BASEPX_W) * (260 / 400)) + "%";
      actor.el.classList.toggle("flip", actor.dir < 0);
    }

    function setX(actor, x) {
      actor.x = x;
      actor.el.style.left = x + "%";
    }
    function face(actor, dir) {
      actor.dir = dir;
      if (actor.flip) actor.flip.classList.toggle("flip", dir < 0);
      else actor.el.classList.toggle("flip", dir < 0);
    }
    function walking(actor, on) {
      var want = Boolean(on) && !reduce.matches;
      actor.el.classList.toggle("walking", want);
    }
    function show(actor, on) {
      actor.el.classList.toggle("is-off", !on);
    }
    function headY(actor) {
      /* 말풍선 아래 모서리를 머리 위 이름표보다 높게 둔다. */
      return Math.max(5, 100 - (actor.bottom + actor.h) - (actor.kind === "crew" ? 13 : 7));
    }
    function actorAt(kind) {
      for (var i = 0; i < actors.length; i += 1) {
        if (actors[i].kind === kind && !actors[i].el.classList.contains("is-off")) return actors[i];
      }
      return null;
    }

    /* ---------- 점장·직원 걸음 ----------
       일하다(work) → 문으로(toDoor) → 문에서 사라짐(fade) → 안(inside) →
       문에서 나와(out) → 다른 자리에서 다시 일한다(work). */
    function stepCrew(a, dt) {
      a.t += dt;
      if (a.state === "work") {
        if (a.t >= a.until) {
          a.state = "toDoor";
          a.t = 0;
          face(a, a.door >= a.x ? 1 : -1);
          walking(a, true);
        }
      } else if (a.state === "toDoor") {
        setX(a, a.x + CREW_SPEED * dt * a.dir);
        if ((a.dir > 0 && a.x >= a.door) || (a.dir < 0 && a.x <= a.door)) {
          setX(a, a.door);
          walking(a, false);
          a.state = "fade";
          a.t = 0;
        }
      } else if (a.state === "fade") {
        a.el.style.opacity = String(Math.max(0, 1 - a.t / 0.24));
        if (a.t >= 0.24) {
          a.el.style.opacity = "";
          show(a, false);
          a.state = "inside";
          a.t = 0;
          a.until = rand(2.0, 4.4);
        }
      } else if (a.state === "inside") {
        if (a.t >= a.until) {
          var out = a.home >= a.door ? 1 : -1;
          setX(a, a.door);
          show(a, true);
          a.el.style.opacity = "0";
          face(a, out);
          walking(a, true);
          a.goal = a.home + a.reach * 0.14 * rand(-1, 1);
          a.state = "out";
          a.t = 0;
        }
      } else if (a.state === "out") {
        a.el.style.opacity = String(Math.min(1, a.t / 0.22));
        setX(a, a.x + CREW_SPEED * dt * a.dir);
        if ((a.dir > 0 && a.x >= a.goal) || (a.dir < 0 && a.x <= a.goal)) {
          setX(a, a.goal);
          walking(a, false);
          a.el.style.opacity = "";
          a.state = "work";
          a.t = 0;
          a.until = rand(2.6, 6.0);
        }
      }
    }

    /* ---------- 시민 걷기 ----------
       보도 한쪽에서 들어와 반대쪽으로 지나가고, 잠시 뒤 반대쪽에서 다시 들어온다. */
    function stepCitizen(a, dt) {
      a.t += dt;
      if (a.state === "walk") {
        setX(a, a.x + (a.speed || CITIZEN_SPEED) * dt * a.dir);
        if (a.t < 0.28) a.el.style.opacity = String(a.t / 0.28);
        else if (a.t > a.until - 0.28) a.el.style.opacity = String(Math.max(0, (a.until - a.t) / 0.28));
        if ((a.dir > 0 && a.x >= 104) || (a.dir < 0 && a.x <= -4) || a.t >= a.until) {
          show(a, false);
          a.el.style.opacity = "";
          a.state = "wait";
          a.t = -rand(1.6, 5.5);
          walking(a, false);
        }
      } else if (a.state === "wait") {
        if (a.t >= 0) {
          var fromLeft = Math.random() < 0.5;
          dressCitizen(a, pick(CITIZEN_SETS, a.key));
          setX(a, fromLeft ? -3 : 103);
          face(a, fromLeft ? 1 : -1);
          /* 두 시민이 같은 박자로 나란히 걷지 않게 사람마다 걷는 속도를 조금씩 다르게. */
          a.speed = CITIZEN_SPEED * rand(0.84, 1.16);
          a.bottom = bottomAt(CITIZEN_FOOT[a.index] + rand(-2, 2));
          a.el.style.bottom = a.bottom + "%";
          show(a, true);
          a.el.style.opacity = "0";
          walking(a, true);
          a.state = "walk";
          a.t = 0;
          a.until = rand(16, 26);
        }
      }
    }

    /* ---------- 말풍선 ---------- */
    function spawnBubble(text, xPct, yPct) {
      if (!bubbleLayer) return null;
      var el = node("div", "lot-bubble", text);
      var center = Math.max(20, Math.min(80, xPct + (xPct < 50 ? 6 : -6)));
      el.style.left = center + "%";
      el.style.setProperty("--speech-tail", center > xPct ? "25%" : "75%");
      el.style.top = yPct + "%";
      bubbleLayer.append(el);
      var rec = {el: el};
      bubbles.push(rec);
      window.setTimeout(function () {
        rec.el.classList.add("out");
        window.setTimeout(function () {
          if (rec.el.parentNode) rec.el.parentNode.removeChild(rec.el);
          bubbles = bubbles.filter(function (b) { return b !== rec; });
        }, 240);
      }, rand(1500, 2400));
      return rec;
    }

    function scheduleBubbles(now) {
      if (reduce.matches || !bubbleLayer) return;
      var working = actors.filter(function (a) {
        return a.kind === "crew" && a.state === "work" && !a.el.classList.contains("is-off");
      });
      if (!working.length) { nextBubble = 0; return; }
      if (!nextBubble) { nextBubble = now + rand(1600, 3600); return; }
      if (now < nextBubble) return;
      nextBubble = now + rand(4600, 9000);
      if (bubbles.length) return;
      /* 문 앞에서 서서 일하는 점장·직원만 말한다 — 걷는 시민에게 말풍선을 달면
         말풍선만 제자리에 남아 사람과 따로 떠 보인다. 둘 다 가게 안에 있으면 조용히 둔다. */
      var who = pick(working);
      var lines = CREW_LINES[curDef.id] || CITIZEN_LINES;
      spawnBubble(pick(lines), who.x, headY(who));
    }

    /* ---------- 한 프레임 ---------- */
    function tick(now) {
      raf = window.requestAnimationFrame(tick);
      if (!last) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden || reduce.matches) return;
      for (var i = 0; i < actors.length; i += 1) {
        if (actors[i].kind === "crew") stepCrew(actors[i], dt);
        else stepCitizen(actors[i], dt);
      }
      scheduleBubbles(now);
    }

    return {open: open, close: function () { if (dialog.open) dialog.close(); }, has: has,
            isOpen: function () { return dialog.open; },
            view: function () { return view; },
            setView: setView};
  }

  window.createLotInterior = createLotInterior;
})();
