/* =========================================================================
   부지 소형 건물 내부 — 부동산 패널이 아니라 매장 안을 보는 팝업
   -------------------------------------------------------------------------
   · 2026-12-01 현민 님 통화: "나머지 UI도 … 카페 같은 거, 상점도 좀 만들어야",
     이어서 "내부 화면도 같은 화풍으로".
   · 1F 편의점 등 층별 매장 내부(interior.js)와 같은 껍데기(.int-dialog)를 쓰고,
     무대 배경만 건물마다 다른 그림(assets/lot/int-{id}.webp)이다.
   · 2026-12-14 현민 님 "왼쪽 부지 점장 1명·직원 1명 배치 추가"
     → 부지 상점도 점장 1명·직원 1명을 둘 수 있다. 이 팝업 윗줄에 점장·직원 카드를 두어
       배치된 사람을 바로 보고, [배치/변경]으로 그 자리에서 바꾸고, [상태]로 레벨·매출
       상태창을 연다. 아무도 붙이지 않은 상점은 지금처럼 무인 운영으로 돈다.
       배치·해제는 management.js의 SGBLotStaff(같은 저장본·같은 규칙)를 통한다.
   · 안에서 손님 SD가 천천히 걸어 다니고, 배달 전문점은 라이더가 쉬는 모습과
     오토바이·배달통이 함께 있다.
   ========================================================================= */
(function () {
  "use strict";

  var INTERIOR = {
    foodtruck: "assets/lot/int-foodtruck.webp",
    icecream: "assets/lot/int-icecream.webp",
    cafe: "assets/lot/int-cafe.webp",
    photo: "assets/lot/int-photo.webp",
    locker: "assets/lot/int-locker.webp",
    delivery: "assets/lot/int-delivery.webp",
  };
  /* 안에서 걷는 손님 — 건물마다 두 명씩, 발 높이와 걸음 범위를 다르게 */
  var INSIDE = {
    foodtruck: [{key: "cust-02", x: 26, base: 92, h: 30, span: [16, 40]},
                {key: "cust-03", x: 62, base: 84, h: 26, span: [52, 74]}],
    icecream: [{key: "cust-06", x: 30, base: 92, h: 30, span: [18, 46]},
               {key: "cust-01", x: 66, base: 86, h: 27, span: [54, 78]}],
    cafe: [{key: "cust-03", x: 24, base: 94, h: 32, span: [14, 44]},
           {key: "cust-04", x: 70, base: 88, h: 28, span: [58, 82]}],
    photo: [{key: "cust-06", x: 32, base: 92, h: 31, span: [20, 48]},
            {key: "cust-02", x: 68, base: 86, h: 27, span: [56, 80]}],
    locker: [{key: "cust-05", x: 28, base: 92, h: 31, span: [16, 44]},
             {key: "cust-01", x: 64, base: 86, h: 27, span: [52, 78]}],
    delivery: [{key: "cust-05", x: 34, base: 93, h: 30, span: [22, 46]}],
  };
  var RIDER_POSE = {
    delivery: {key: "a", pose: "carry", x: 62, base: 88, h: 30},
  };
  /* 배치된 점장·직원도 매장 안에 서 있는다 — 손님과 구분되게 계산대 쪽에 세운다.
     점장은 카운터(오른쪽), 직원은 문 쪽(왼쪽). */
  var CREW_SPOT = {
    manager: {x: 74, base: 90, h: 29},
    staff: {x: 20, base: 88, h: 27},
  };

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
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

  function createLotInterior(config) {
    var getBusiness = config.getBusiness;
    var buildingName = config.getBuildingName || function () { return "내 건물"; };
    var openEstate = config.openEstate || function () {};
    var openStaffPanel = config.openStaffPanel || null;

    var dialog = node("dialog", "int-dialog lot-int");
    dialog.setAttribute("aria-label", "부지 소형 건물 내부");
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
    var closeButton = node("button", "int-close", "닫기");
    closeButton.type = "submit";
    /* 층 매장 내부(interior.js)와 같은 [자동 배치] — 빈 점장·직원 자리만 채운다.
       2026-12-14 현민 님 "왼쪽 부지도 직원 점장 자동 배치 버튼 만들어줘". */
    var autoButton = node("button", "int-close", "자동 배치");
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
    var stageEl = null;
    var raf = 0;
    var last = 0;
    var actors = [];
    var pickFor = "";
    var autoNotice = null;   // [자동 배치] 뒤 한 줄 안내 {text, bad}

    dialog.addEventListener("close", function () {
      stopLoop();
      actors = [];
      stageEl = null;
      pickFor = "";
      autoNotice = null;
    });

    function stopLoop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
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
              note: "Lv." + person.level + (person.here ? " · 지금 이 자리" : "")};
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
      stageEl = null;
      if (!def) {
        titleText.textContent = "부지 · 빈 땅";
        subText.textContent = buildingName() + " 옆 부지";
        autoButton.hidden = true;
        body.append(node("p", "int-status", "이 부지에는 아직 건물이 없습니다."));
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
      dialog.setAttribute("aria-label", side + " 부지 " + def.name + " 내부");

      /* 사람 줄 — 점장·직원 카드와 후보 목록 (SGBLotStaff가 없으면 예전처럼 무인 표시만) */
      if (state) {
        var staffBlock = node("div", "lot-staff-block");
        var staffHead = node("div", "lot-staff-head");
        staffHead.append(node("b", "", "매장 인력"));
        staffHead.append(node("small", "", "점장 1명 · 직원 " + state.slots + "명까지 · 부점장 없음"));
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

      /* 무대 */
      var stage = node("div", "int-stage lot-int-stage");
      stage.style.backgroundImage = "url('" + (INTERIOR[def.id] || INTERIOR.cafe) + "')";
      var figures = node("div", "int-figures");
      stage.append(figures);
      var ribbon = node("div", "lot-int-ribbon");
      ribbon.append(node("b", "", manager ? "점장 운영" : "무인 운영"),
        node("i", "", manager ? manager.name + " 점장"
          : (staffCount ? "직원 " + staffCount + "명 근무" : "직원 없이 24시간")));
      stage.append(ribbon);
      body.append(stage);
      stageEl = stage;

      (INSIDE[def.id] || []).forEach(function (spot, i) {
        makeActor(figures, spot.key + "-sheet", spot.x, spot.base, spot.h, spot.span, i);
      });
      var pose = RIDER_POSE[def.id];
      if (pose) {
        var el = node("div", "lot-int-actor is-still");
        var frameBox = node("div", "lot-int-frame");
        var art = node("div", "lot-int-strip");
        art.style.backgroundImage = "url('assets/sd/lot/rider-" + pose.key + "-" + pose.pose + ".webp')";
        art.style.width = "100%";
        frameBox.append(art);
        el.append(frameBox);
        el.style.left = pose.x + "%";
        el.style.bottom = (100 - pose.base) + "%";
        el.style.height = pose.h + "%";
        figures.append(el);
      }
      /* 배치된 점장·직원은 손님과 구분되는 자리에 선다(걷지 않는다). */
      if (manager) crewFigure(figures, "manager", manager);
      if (staff && staff.name) crewFigure(figures, "staff", staff);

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

      startLoop();
    }

    /* 배치된 점장·직원 그림 — 층 매장 내부처럼 서 있는 SD 한 장을 계산대·문 쪽에 세우고
       머리 위에 작은 이름표를 단다(걷지 않는다 — 손님과 구분된다).
       장수는 assets/sd/{이름}.webp, 이름 있는 직원은 후보 그림(assets/ambient/* · assets/sd-normal/*). */
    function crewFigure(host, kind, person) {
      var spot = CREW_SPOT[kind];
      if (!spot) return;
      var el = node("div", "lot-int-crew is-" + kind);
      el.style.left = spot.x + "%";
      el.style.bottom = (100 - spot.base) + "%";
      el.style.height = spot.h + "%";
      var img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.draggable = false;
      img.src = kind === "manager"
        ? "assets/sd/" + encodeURIComponent(person.name) + ".webp"
        : (person.image || "assets/ambient/citizen-1.webp");
      img.addEventListener("error", function () { el.remove(); });
      el.append(img);
      el.append(node("small", "lot-crew-tag", (kind === "manager" ? "점장 " : "직원 ") + person.name));
      host.append(el);
    }

    function makeActor(host, sheet, x, base, h, span, seed) {
      var el = node("div", "lot-int-actor");
      var frameBox = node("div", "lot-int-frame");
      var art = node("div", "lot-int-strip");
      art.style.backgroundImage = "url('assets/sd/lot/" + sheet + ".webp')";
      frameBox.append(art);
      el.append(frameBox);
      el.style.height = h + "%";
      el.style.left = x + "%";
      el.style.bottom = (100 - base) + "%";
      host.append(el);
      var actor = {
        el: el, art: art, x: x, base: base, dir: seed % 2 ? -1 : 1,
        span: span, speed: 1.6 + (seed % 3) * 0.5, t: 0,
      };
      if (reduce.matches) el.classList.remove("walking");
      else el.classList.add("walking");
      actors.push(actor);
    }

    function tick(now) {
      raf = window.requestAnimationFrame(tick);
      if (!last) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden || reduce.matches) return;
      actors.forEach(function (a) {
        a.x += a.speed * dt * a.dir;
        if (a.x > a.span[1]) { a.x = a.span[1]; a.dir = -1; }
        if (a.x < a.span[0]) { a.x = a.span[0]; a.dir = 1; }
        a.el.style.left = a.x + "%";
        a.el.classList.toggle("flip", a.dir < 0);
      });
    }

    return {open: open, close: function () { if (dialog.open) dialog.close(); }, has: has,
            isOpen: function () { return dialog.open; }};
  }

  window.createLotInterior = createLotInterior;
})();
