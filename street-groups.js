/* =========================================================================
   배경 그룹 간판 — 군웅·촉·위 (2026-12-11)
   -------------------------------------------------------------------------
   현민 님 통화: "뒤에 보면 … 간판 있잖아. 간판 눌렀을 때 그 아래서 누가 일하는지
   보이게 해줄 수 있어?" → "그리고 거기에 매출도 같이 보이게."
   · 화면 뒤 원경에 그려진 세 간판(군웅 그룹 · 촉그룹 · 위그룹) 위에 투명 클릭판을 얹고,
     누르면 그 세력에서 일하는 사람(건물주·점장)과 그룹 매출을 패널로 보여 준다.
   · 명단은 이미 있는 라이벌 명단(rivalGroups)을 그대로 쓴다 — 새 인물을 지어내지 않고,
     매출·경쟁 수치도 건드리지 않는다. 표시만 한다.
   · 매출은 그 세력 건물의 하루 매출(RIVAL_SLOTS[].sales 합)이고, 내 건물의 오늘 매출과
     나란히 놓아 비교가 되게 했다. 값은 회차마다 고정이라 닫았다 열어도 같다.
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  if (!frame) return;

  var FRAME_W = 1670, FRAME_H = 941;

  /* 간판 자리 — 배경 그림에서 잰 값. 원경이라 그림보다 조금 넉넉히 잡았다. */
  var SIGNS = [
    {faction: "군웅", name: "군웅 그룹", box: {x0: 141, y0: 194, x1: 324, y1: 256}},
    {faction: "촉", name: "촉그룹", box: {x0: 384, y0: 194, x1: 536, y1: 258}},
    {faction: "위", name: "위그룹", box: {x0: 1179, y0: 192, x1: 1291, y1: 258}},
  ];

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

  /* 그 세력의 건물·사람·매출 — rivalGroups/rivalBoard(management.js)에서 그대로 가져온다. */
  function groupOf(faction) {
    var groups = typeof rivalGroups === "function" && business ? rivalGroups(business) : [];
    var group = groups.filter(function (g) { return g.faction === faction; })[0] || null;
    var board = typeof rivalBoard === "function" && business ? rivalBoard(business) : [];
    var buildings = board.filter(function (rival) { return rival && rival.faction === faction; });
    var sales = buildings.reduce(function (sum, rival) { return sum + (Number(rival.sales) || 0); }, 0);
    return {group: group, buildings: buildings, sales: sales};
  }

  function rankOf(faction) {
    var facts = ["위", "촉", "오", "군웅"];
    var list = facts.map(function (name) {
      var info = groupOf(name);
      return {faction: name, sales: info.sales};
    }).sort(function (a, b) { return b.sales - a.sales; });
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].faction === faction) return {rank: i + 1, total: list.length, best: list[0].sales};
    }
    return null;
  }

  function faceNode(name) {
    var face = el("span", "grp-face");
    var path = typeof portraitPath === "function" ? portraitPath(name) : "";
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
    var sign = SIGNS.filter(function (s) { return s.faction === openFaction; })[0];
    if (!sign) return;
    var bossName = (business && business.buildingName) || "";
    titleEl.textContent = sign.name;

    bodyEl.textContent = "";
    var info = groupOf(sign.faction);
    var members = info.group ? info.group.members : [];

    var head = el("div", "grp-head-line");
    head.append(el("span", "grp-badge", "세력 · " + sign.faction));
    if (bossName) head.append(el("small", "", "우리 건물: " + bossName));
    bodyEl.append(head);

    /* 매출 — 그룹 건물의 하루 매출 합. 내 건물의 오늘 매출과 나란히. */
    var sales = el("div", "grp-sales");
    sales.append(el("b", "", shortWon(info.sales) + "원"));
    sales.append(el("small", "", "하루 매출 · 건물 " + info.buildings.length + "채"));
    var rank = rankOf(sign.faction);
    if (rank) sales.append(el("span", "grp-rank", "4개 그룹 중 " + rank.rank + "위"));
    bodyEl.append(sales);

    if (typeof salesTodayAmount === "function" && business) {
      bodyEl.append(el("p", "grp-note",
        "내 건물 오늘 매출 " + shortWon(salesTodayAmount(business)) + "원 · 이 그룹은 하루 "
        + shortWon(info.sales) + "원을 법니다."));
    } else {
      bodyEl.append(el("p", "grp-note", "이 그룹은 하루 " + shortWon(info.sales) + "원을 법니다."));
    }

    var list = el("div", "grp-list");
    if (!members.length) {
      list.append(el("p", "grp-note", "아직 이 그룹에서 일하는 사람이 없습니다."));
    }
    members.forEach(function (member) {
      var card = el("div", "grp-card");
      card.append(faceNode(member.name));
      var who = el("div", "grp-who");
      who.append(el("b", "", member.name));
      var rival = member.rival || {};
      var person = typeof CHARACTERS !== "undefined"
        ? CHARACTERS.filter(function (c) { return c && c.name === member.name; })[0] : null;
      var role = person && person.role && typeof roleText === "function" ? roleText(person.role) : "";
      who.append(el("small", "", (role ? role + " · " : "") + (rival.name || sign.name)));
      card.append(who);
      var post = el("span", "grp-post" + (member.post === "건물주" ? "" : " is-staff"), member.post);
      card.append(post);
      list.append(card);
    });
    bodyEl.append(list);
    bodyEl.append(el("p", "grp-note",
      "이 명단은 지금 회차의 경쟁 그룹 명단 그대로입니다 — 채용·매출 계산은 바뀌지 않습니다."));
  }

  function open(faction) {
    if (!panel) return;
    openFaction = faction;
    render();
    if (!panel.open) panel.showModal();
  }

  /* 간판 클릭판 */
  SIGNS.forEach(function (sign) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "group-sign";
    btn.setAttribute("data-group", sign.faction);
    btn.setAttribute("aria-label", sign.name + " · 소속 직원과 매출 보기");
    btn.style.left = (sign.box.x0 / FRAME_W * 100) + "%";
    btn.style.top = (sign.box.y0 / FRAME_H * 100) + "%";
    btn.style.width = ((sign.box.x1 - sign.box.x0) / FRAME_W * 100) + "%";
    btn.style.height = ((sign.box.y1 - sign.box.y0) / FRAME_H * 100) + "%";
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      open(sign.faction);
    });
    frame.append(btn);
  });

  /* 게임 상태가 바뀔 때마다 index.html renderMain이 불러 준다. */
  function sync(next) {
    business = next || business;
    if (panel && panel.open) render();
  }

  window.SGBGroupSigns = {sync: sync, open: open, signs: SIGNS};
})();
