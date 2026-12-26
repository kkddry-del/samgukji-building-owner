/* =========================================================================
   배경 그룹 간판 — 군웅·촉·위·오 (2026-12-11 네 번째 손질: 투명 클릭판)
   -------------------------------------------------------------------------
   현민 님(2026-12-11 12:11) "그렇게 해줘 투명클릭판"
   → 간판 그림은 배경 이미지(assets/main-3d-toon-clean.webp) 안에 직접 그려 넣고,
     화면에는 **투명한 클릭 영역만** 얹는다. 눈에 보이는 판·글자·휘장은 더 이상 DOM에 없다.
   · 자리(box)는 배경에 그린 판과 1:1이고, 누르기 쉽도록 4px만 넉넉히 잡았다.
   · 오그룹만 두 자리를 쓴다:
       - 오른쪽 메뉴가 펼쳐져 있을 때(기본) → 메뉴 왼쪽에 그려 둔 간판(box)
       - 20초 무입력으로 메뉴가 스스로 접혀 오그룹 건물이 드러나면 → 건물 위 인쇄된
         간판(alt)으로 옮겨 가고, 메뉴 왼쪽 간판은 패치(group-o-gap)가 원래 그림으로 덮는다.
   · 명단은 이미 있는 라이벌 명단(rivalGroups/rivalBoard)을 그대로 쓴다 — 새 인물을
     지어내지 않고, 매출·경쟁 수치도 건드리지 않는다. 표시만 한다.
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  if (!frame) return;

  var FRAME_W = 1670, FRAME_H = 941;

  /* 간판 자리 — 배경 그림(1670×941)에 **그려 넣은 판 그대로**의 자리다.
     (자리·크기를 여기서 바꾸면 클릭 영역만 그림과 어긋난다. 배경을 고칠 때 함께 고칠 것.) */
  var SIGNS = [
    /* box = 배경 그림에 그려 넣은 판의 자리(1670×941 기준) + 누르기 쉽게 4px 여유.
       plate = 그 판의 **바깥 테두리까지** 잰 자리 — 밤 조명판(assets/sign-night/*.webp)을
               같은 자리에 얹는 데 쓴다(자산도 이 자리에서 잘랐다). */
    {faction: "군웅", name: "군웅그룹", color: "#a98cf0", deep: "#4b32a8",
     box: {x0: 149, y0: 199, x1: 323, y1: 251}, emblem: "banner",
     plate: {x0: 151, y0: 200, x1: 316, y1: 253}, plateKey: "gunung"},
    {faction: "촉", name: "촉그룹", color: "#5ec98a", deep: "#156b3b",
     box: {x0: 387, y0: 199, x1: 525, y1: 256}, emblem: "mountain",
     plate: {x0: 388, y0: 202, x1: 524, y1: 253}, plateKey: "chok"},
    {faction: "위", name: "위그룹", color: "#74c6ee", deep: "#0d4f86",
     box: {x0: 1216, y0: 203, x1: 1355, y1: 259}, emblem: "fortress",
     plate: {x0: 1212, y0: 205, x1: 1352, y1: 253}, plateKey: "wi"},
    /* 오그룹 — 메뉴 왼쪽에 그려 둔 간판(기본). 메뉴가 접히면 건물 위 인쇄된 간판(alt)으로.
       2026-12-14 현민 님 "뒤에 오그룹 간판만 디자인이 다르게 보이는데 다른간판들 처럼
       디자인 비슷하게 해줄수 있을까" → 군웅·촉·위와 같은 판·글자 결로 다시 그렸다. */
    {faction: "오", name: "오그룹", color: "#f0b264", deep: "#8a4b06",
     box: {x0: 1355, y0: 213, x1: 1442, y1: 266},
     alt: {x0: 1481, y0: 215, x1: 1605, y1: 267}, emblem: "wave",
     plate: {x0: 1359, y0: 216, x1: 1439, y1: 269}, plateKey: "o-left",
     plateAlt: {x0: 1485, y0: 218, x1: 1601, y1: 269}, plateAltKey: "o-alt"}
  ];

  /* 밤 조명판 자산에 넣어 둔 투명 여백(px, 1670×941 기준) — 자산을 자를 때 판 둘레 4px을
     함께 담았다. 화면에 얹을 때 그만큼 넓혀 놓아야 판이 그려진 자리에 정확히 앉는다. */
  var PLATE_MARGIN = 4;
  var NAMHWA_SIGN = {faction: "남화 막걸리", name: "남화그룹", color: "#4c9d8e", deep: "#145b55", emblem: "rice",
    org: [["남화노선", "회장"], ["장각", "사장"], ["장보", "영업·현장 관리 이사"], ["장량", "자금·회계 이사"], ["황보숭", "인사과장"]]};

  /* 휘장 — 글자 대신 도형 문양(24×24). 그룹 색으로 채운다. */
  var EMBLEMS = {
    rice: '<path d="M12 21V6m0 9C6 15 4 11 4 8c4 0 8 3 8 7m0 2c5 0 8-4 8-7-4 0-8 3-8 7m0-7c-3-1-4-4-3-7 3 1 4 4 3 7m0 2c4-1 6-4 6-7-4 0-6 4-6 7" stroke="currentColor" stroke-width="1.45" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    fortress: '<path d="M4 20V9h3V6h3v3h4V6h3v3h3v11Z"/><path d="M9.5 20v-5h5v5" fill="#0a1526"/>',
    mountain: '<path d="M2 19 9 8l4.2 6.2L16 10l6 9Z"/><path d="M9 8l2.6 3.9" stroke="#0a1526" stroke-width="1.4"/>',
    wave: '<path d="M2 15c2.6-3.4 5.2-3.4 7.8 0S15.4 18.4 18 15s4-3.4 4-3.4v4c-2.6 3.4-5.2 3.4-7.8 0S9.4 12.2 6.8 15.6 2 19 2 19Z"/><circle cx="17.4" cy="7.4" r="2.6"/>',
    /* 군웅 — 교차한 쌍검은 작게 줄이면 '×'(닫기)로 읽혀서 깃발(군기)로 바꿨다. */
    banner: '<path d="M4.2 3h2.2v18H4.2z"/><path d="M7 4.2h12.6l-2.6 3.9 2.6 3.9H7z"/>'
  };

  var panel = document.getElementById("groupPanel");
  var titleEl = document.getElementById("groupPanelTitle");
  var bodyEl = document.getElementById("groupPanelBody");
  var business = null;
  var openFaction = "";

  function won(amount) {
    if (typeof formatWon === "function") return formatWon(amount);
    return Number(amount).toLocaleString("ko-KR") + "원";
  }
  function shortWon(amount) {
    var n = Number(amount) || 0;
    if (n >= 100_000_000) return (n / 100_000_000).toFixed(n % 100_000_000 ? 1 : 0) + "억";
    if (n >= 10_000) return Math.round(n / 10_000).toLocaleString("ko-KR") + "만";
    return n.toLocaleString("ko-KR");
  }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function signOf(faction) {
    if (faction === NAMHWA_SIGN.faction) return NAMHWA_SIGN;
    return SIGNS.filter(function (s) { return s.faction === faction; })[0] || null;
  }
  function pct(value, of) {
    return (value / of * 100) + "%";
  }
  /* #rrggbb → rgba(...,a) — 판 번짐·테두리에 쓴다(color-mix 미지원 웹뷰 대비). */
  /* #rrggbb → "r,g,b" — 밤 조명의 rgba(var(--gs-rgb), a)에 쓴다. */
  function rgbTriple(hex) {
    var v = String(hex).replace("#", "");
    if (v.length === 3) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    var n = parseInt(v, 16) || 0;
    return ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255);
  }
  function hexAlpha(hex, alpha) {
    var v = String(hex).replace("#", "");
    if (v.length === 3) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    var n = parseInt(v, 16) || 0;
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  }
  function emblemSVG(kind) {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
      + (EMBLEMS[kind] || "") + "</svg>";
  }

  /* 그 세력의 건물·사람·매출 — rivalGroups/rivalBoard(management.js)에서 그대로 가져온다. */
  function groupOf(faction) {
    if (faction === NAMHWA_SIGN.faction) {
      var headquarters = {key: "namhwa-hq", name: "남화 막걸리 본사", owner: "남화노선", sales: 16000000};
      return {buildings: [headquarters], sales: headquarters.sales, owner: {name: headquarters.owner, rival: headquarters}, namhwa: true};
    }
    var board = typeof rivalBoard === "function" && business ? rivalBoard(business) : [];
    var buildings = board.filter(function (rival) { return rival && rival.faction === faction; });
    var sales = buildings.reduce(function (sum, rival) { return sum + (Number(rival.sales) || 0); }, 0);
    var main = buildings.find(function (rival) { return rival.landmark; }) || buildings[0];
    var owner = main && main.owner ? {name: main.owner, rival: main} : null;
    return {buildings: buildings, sales: sales, owner: owner};
  }

  function rankOf(faction) {
    var facts = ["위", "촉", "오", "군웅"];
    var list = facts.map(function (name) {
      return {faction: name, sales: groupOf(name).sales};
    }).sort(function (a, b) { return b.sales - a.sales; });
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].faction === faction) return {rank: i + 1, total: list.length};
    }
    return null;
  }

  function faceNode(name, size) {
    var face = el("span", "grp-face" + (size ? " is-" + size : "") + (name === "남화노선" ? " is-chairman-s" : ""));
    /* 남화노선은 세로 전신 대신 얼굴 크롭(4:5) — 원형 액자에서 정수리가 잘리지 않는다. */
    var namhwaDark = Boolean(business && business.story && business.story.namhwaDark);
    var path = name === "남화노선"
      ? (namhwaDark ? "assets/guide/남화노선_흑화_얼굴.webp" : "assets/guide/남화노선_얼굴.webp")
      : (typeof portraitPath === "function" ? portraitPath(name) : "");
    if (!path) {
      var lists = [
        typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : [],
        typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : [],
        typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : [],
        typeof CITIZENS_EXTRA !== "undefined" ? CITIZENS_EXTRA : [],
        typeof STAFF_CHARACTERS !== "undefined" ? STAFF_CHARACTERS : [],
        typeof PART_TIME_CHARACTERS !== "undefined" ? PART_TIME_CHARACTERS : []
      ];
      for (var i = 0; i < lists.length && !path; i += 1) {
        var found = lists[i].find(function (entry) { return entry && entry.name === name; });
        if (found) path = found.portraitImage || found.sdImage || "";
      }
    }
    var art = !path && size === "worker" && typeof rivalEmployeeIllustration === "function" ? rivalEmployeeIllustration(name) : null;
    if (art) path = art.portraitImage;
    if (path) {
      var img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.src = path;
      img.addEventListener("error", function () { face.textContent = name.slice(0, 1); });
      face.append(img);
    } else {
      face.textContent = name.slice(0, 1);
    }
    return face;
  }

  function render() {
    if (!panel || !titleEl || !bodyEl) return;
    var sign = signOf(openFaction);
    if (!sign) return;
    var info = groupOf(sign.faction);
    var rank = info.namhwa ? null : rankOf(sign.faction);

    panel.style.setProperty("--grp", sign.color);
    panel.style.setProperty("--grp-deep", sign.deep);
    titleEl.textContent = sign.name;

    bodyEl.textContent = "";

    /* ① 세력 카드 — 세력명(+색 띠·휘장) → ② 건물주 → ③ 하루 매출 → ④ 직원 */
    var card = el("section", "grp-card-main");

    var head = el("div", "grp-hero");
    var mark = el("span", "grp-mark");
    mark.innerHTML = emblemSVG(sign.emblem);
    var names = el("div", "grp-hero-text");
    names.append(el("b", "grp-hero-name", info.namhwa ? "남화 막걸리" : sign.faction + " 세력"));
    names.append(el("small", "grp-hero-sub", (info.namhwa ? "합정 · 본사 " : "경쟁 그룹 · 건물 ") + info.buildings.length + "채"));
    head.append(mark, names);
    card.append(head);
    card.append(el("i", "grp-band"));

    /* ② 건물주 */
    var owner = info.owner;
    var ownerBox = el("div", "grp-owner");
    if (owner) {
      ownerBox.append(faceNode(owner.name, "lg"));
      var who = el("div", "grp-who");
      who.append(el("small", "grp-role", info.namhwa ? "회장" : "건물주"));
      who.append(el("b", "", owner.name));
      who.append(el("small", "", owner.rival && owner.rival.name ? owner.rival.name : sign.name));
      ownerBox.append(who);
    } else {
      ownerBox.append(el("p", "grp-note", "아직 이 세력의 건물주가 없습니다."));
    }
    card.append(ownerBox);

    /* ③ 매출 */
    var sales = el("div", "grp-sales");
    sales.append(el("span", "grp-sales-label", "하루 매출"));
    sales.append(el("b", "", shortWon(info.sales) + "원"));
    if (rank) sales.append(el("span", "grp-rank", "4개 그룹 중 " + rank.rank + "위"));
    card.append(sales);

    bodyEl.append(card);

    /* ④ 건물별 계통도 — 같은 세력이라도 다른 건물의 인력을 한 사람의 부하처럼 표시하지 않는다. */
    var orgHead = el("div", "grp-sec-head");
    orgHead.append(el("h3", "", "계통도"));
    bodyEl.append(orgHead);
    var org = el("section", "grp-org");
    org.setAttribute("aria-label", sign.name + " 계통도");
    function cardOf(name, role) {
      var row = el("li", "grp-org-member");
      row.setAttribute("data-group-person", name);
      row.append(faceNode(name, role === "직원" ? "worker" : ""));
      var who = el("span", "grp-org-person");
      who.append(el("b", "", name), el("small", "", role));
      row.append(who);
      var story = window.SGBQuestStory;
      if (info.namhwa && name === "황보숭" && story && story.namhwaHwangPending && story.namhwaHwangPending(business)) {
        row.setAttribute("role", "button");
        row.setAttribute("aria-label", "황보숭 찾기");
        row.tabIndex = 0;
        row.style.cursor = "pointer";
        row.style.outline = "2px solid #d6b75d";
        row.style.outlineOffset = "2px";
        who.append(el("small", "", "퀘스트 · 찾기"));
        var meet = function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (story.findNamhwaHwang(business)) {
            // 저장으로 화면이 다시 그려진 뒤, 계통도는 유지하고 완료 여부를 알려 준다.
            render();
          }
        };
        row.addEventListener("click", meet);
        row.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") meet(event);
        });
      } else if (info.namhwa && name === "황보숭" && business && business.story && business.story.namhwaHwangFound) {
        who.append(el("small", "", "✓ 찾기 완료"));
      }
      return row;
    }
    function tier(label, role, people, emptyText) {
      var section = el("section", "grp-org-tier");
      var title = el("h4");
      title.append(el("span", "", label), el("small", "", people.length + "명"));
      section.append(title);
      if (!people.length) {
        section.append(el("p", "grp-org-empty", emptyText));
        return section;
      }
      var list = el("ul", "grp-org-grid" + (people.length > 1 ? " is-branch" : ""));
      people.forEach(function (person) { list.append(Array.isArray(person) ? cardOf(person[0], person[1]) : cardOf(person, role)); });
      section.append(list);
      return section;
    }
    info.buildings.forEach(function (rival) {
      var chart = el("article", "grp-org-building");
      chart.setAttribute("data-group-building", rival.key || rival.name || "");
      chart.append(el("h4", "grp-org-building-name", rival.name || sign.name));
      if (info.namhwa) {
        var members = NAMHWA_SIGN.org;
        /* 2026-12-21 #51502 — 남화 막걸리 본사는 회장·사장·임원(고정) 아래
           점장 2명(CHARACTERS 장수) → 일반 직원·알바 10명(직원 뽑기 풀) 순서로 보여 준다. */
        var namhwaManagers = typeof namhwaManagerNames === "function" ? namhwaManagerNames(business) : [];
        var namhwaWorkers = typeof namhwaWorkerNames === "function" ? namhwaWorkerNames(business) : [];
        chart.append(tier("회장", "회장", members.slice(0, 1), ""),
          tier("사장", "사장", members.slice(1, 2), ""),
          tier("소속 임직원", "직원", members.slice(2), ""),
          tier("점장", "점장", namhwaManagers, "소속 점장 없음"),
          tier("직원", "직원", namhwaWorkers, "소속 직원 없음"));
        org.append(chart);
        return;
      }
      var owners = rival.owner ? [rival.owner] : [];
      var managers = typeof rivalStaffNames === "function" ? rivalStaffNames(rival) : (rival.staff || []);
      var workers = typeof rivalWorkerNames === "function" ? rivalWorkerNames(rival) : (rival.workers || []);
      chart.append(tier("건물주", "건물주", owners, "등록된 건물주 없음"),
        tier("소속 점장", "점장", managers, "소속 점장 없음"),
        tier("직원", "직원", workers, "소속 직원 없음"));
      org.append(chart);
    });
    if (!info.buildings.length) org.append(el("p", "grp-org-empty", "등록된 건물이 없습니다."));
    bodyEl.append(org);

    /* 건물 목록 */
    if (info.buildings.length) {
      var bHead = el("div", "grp-sec-head");
      bHead.append(el("b", "", "이 세력의 건물"));
      bHead.append(el("small", "", info.buildings.length + "채"));
      bodyEl.append(bHead);
      var blist = el("div", "grp-buildings");
      info.buildings.forEach(function (rival) {
        var row = el("div", "grp-building");
        row.append(el("b", "", rival.name || sign.name));
        row.append(el("span", "", shortWon(rival.sales) + "원 / 하루"));
        blist.append(row);
      });
      bodyEl.append(blist);
    }

  }

  function open(faction) {
    if (!panel) return;
    openFaction = faction;
    render();
    if (!panel.open) panel.showModal();
  }

  /* 패치 두 장 — 오른쪽 메뉴 상태에 따라 오그룹 간판이 한 자리에만 보이게 한다.
     · group-o-erase : 메뉴가 펼쳐졌을 때. 메뉴 **뒤**에 인쇄된 오그룹 간판이
                       버튼 사이 틈으로 비치지 않게 하늘·건물로 덮는다.
     · group-o-gap   : 메뉴가 접혔을 때(건물 위 간판이 드러날 때). 메뉴 왼쪽에 그려 둔
                       간판 자리를 원래 그림 픽셀로 되돌려, 두 개가 동시에 보이지 않게. */
  (function () {
    var erase = document.createElement("span");
    erase.className = "street-patch group-o-erase";
    erase.setAttribute("aria-hidden", "true");
    erase.style.left = (1466 / FRAME_W * 100) + "%";
    erase.style.top = (200 / FRAME_H * 100) + "%";
    erase.style.width = ((1618 - 1466) / FRAME_W * 100) + "%";
    erase.style.height = ((280 - 200) / FRAME_H * 100) + "%";
    erase.style.backgroundImage = "url(assets/lot/group-o-erase.webp)";
    frame.append(erase);

    var gap = document.createElement("span");
    gap.className = "street-patch group-o-gap";
    gap.setAttribute("aria-hidden", "true");
    gap.style.left = (1352 / FRAME_W * 100) + "%";
    gap.style.top = (196 / FRAME_H * 100) + "%";
    gap.style.width = ((1484 - 1352) / FRAME_W * 100) + "%";
    gap.style.height = ((290 - 196) / FRAME_H * 100) + "%";
    gap.style.backgroundImage = "url(assets/lot/group-o-gap-clean.webp)";
    frame.append(gap);
  })();

  /* ---------- 밤 조명판 ----------
     2026-12-14 현민 님 "야간에 위촉오군웅 건물 간판이 깨져 보이는데 그것도 수정해줄래"
     "밝게해서 조명 들어오듯이 바꿔주고"
     · 깨져 보이던 까닭은 둘이다. ① 밤 연출(.night-city)의 '켜진 창' 작은 불빛이 간판
       글자 위에 그대로 찍혀 글자가 얼룩처럼 뚫려 보였고, ② 간판이 배경과 함께
       어두워져(brightness .63) 글자 대비가 죽었다.
     · 그래서 배경 그림의 판을 그대로 오려 밝게 되살린 자산(assets/sign-night/*.webp)을
       같은 자리에 얹는다. 얹는 순간 창 불빛은 판 아래로 가려지고, 판은 불이 들어온
       것처럼 배경보다 밝게 떠오른다(빛은 street.css가 판 테두리 바깥으로만 두른다).
     · 낮에는 display:none — 배경 그림 한 픽셀도 바뀌지 않는다.
     · 오그룹은 두 자리(메뉴 왼쪽 · 건물 위)를 오간다(자세한 규칙은 street.css).
     · 배경 그림(assets/main-3d-toon-clean.webp)을 다시 그리면 판 자리가 달라지므로
       SIGNS.plate와 assets/sign-night/*.webp도 그 자리에서 다시 잘라야 한다. */
  function plateNode(rect, key, color, faction, variant) {
    var plate = document.createElement("i");
    plate.className = "night-sign-plate";
    plate.setAttribute("aria-hidden", "true");
    plate.setAttribute("data-group", variant || faction);
    plate.style.left = pct(rect.x0 - PLATE_MARGIN, FRAME_W);
    plate.style.top = pct(rect.y0 - PLATE_MARGIN, FRAME_H);
    plate.style.width = pct(rect.x1 - rect.x0 + PLATE_MARGIN * 2, FRAME_W);
    plate.style.height = pct(rect.y1 - rect.y0 + PLATE_MARGIN * 2, FRAME_H);
    plate.style.setProperty("--gs-rgb", rgbTriple(color));
    plate.style.backgroundImage = "url(assets/sign-night/" + key + ".webp)";
    frame.append(plate);
    return plate;
  }

  SIGNS.forEach(function (sign) {
    if (sign.plate) plateNode(sign.plate, sign.plateKey, sign.color, sign.faction, "");
    if (sign.plateAlt) plateNode(sign.plateAlt, sign.plateAltKey, sign.color, sign.faction, "o-alt");
  });

  /* 투명 클릭판 — 눈에 보이는 것은 아무것도 없다. 배경 그림의 간판 자리와 1:1. */
  SIGNS.forEach(function (sign) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "group-sign";
    btn.setAttribute("data-group", sign.faction);
    btn.setAttribute("aria-label", sign.name + " · 건물주·하루 매출·계통도 보기");
    btn.style.setProperty("--gs-x", pct(sign.box.x0, FRAME_W));
    btn.style.setProperty("--gs-y", pct(sign.box.y0, FRAME_H));
    btn.style.setProperty("--gs-w", pct(sign.box.x1 - sign.box.x0, FRAME_W));
    btn.style.setProperty("--gs-h", pct(sign.box.y1 - sign.box.y0, FRAME_H));
    if (sign.alt) {
      btn.style.setProperty("--gs-x2", pct(sign.alt.x0, FRAME_W));
      btn.style.setProperty("--gs-y2", pct(sign.alt.y0, FRAME_H));
      btn.style.setProperty("--gs-w2", pct(sign.alt.x1 - sign.alt.x0, FRAME_W));
      btn.style.setProperty("--gs-h2", pct(sign.alt.y1 - sign.alt.y0, FRAME_H));
    }
    btn.style.setProperty("--grp", sign.color);
    btn.style.setProperty("--grp-deep", sign.deep);
    /* 밤 조명(street.css)이 쓰는 rgb 성분 */
    btn.style.setProperty("--gs-rgb", rgbTriple(sign.color));
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      open(sign.faction);
    });
    frame.append(btn);
  });

  var hq = frame.querySelector(".namhwa-hq");
  var hqSign = hq && hq.querySelector("[data-namhwa-group-sign]");
  function syncHeadquarters() {
    var story = window.SGBQuestStory;
    var pending = Boolean(story && story.namhwaVisitPending && story.namhwaVisitPending(business));
    var hwangPending = Boolean(story && story.namhwaHwangPending && story.namhwaHwangPending(business));
    if (hq) hq.classList.toggle("is-visit-target", pending || hwangPending);
    if (hqSign) hqSign.setAttribute("aria-label", !pending ? (hwangPending ? "남화그룹 · 황보숭 찾기" : "남화그룹 · 본사 계통도 보기")
      : story.namhwaLobbyActive(business) ? "남화그룹 · 1층 로비로 가기" : "남화 본사 찾아가기 · 퀘스트 완료하기");
    return pending;
  }
  if (hq) {
    hq.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (syncHeadquarters()) {
        var story = window.SGBQuestStory;
        if (story.namhwaLobbyActive(business)) story.openNamhwaLobby(business, syncHeadquarters);
        else window.SGBOpenPanel("story");
        return;
      }
      open(NAMHWA_SIGN.faction);
    });
  }

  /* 게임 상태가 바뀔 때마다 index.html renderMain이 불러 준다. */
  function sync(next) {
    business = next || business;
    syncHeadquarters();
    if (panel && panel.open) render();
  }

  window.SGBGroupSigns = {sync: sync, open: open, signs: SIGNS};
})();
