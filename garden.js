"use strict";

/* ------------------------------------------------------------------
   호숫가 텃밭 — 2열 × 4행 밭 8칸 (2026-12-16 현민 님)
   · 배경은 assets/garden/garden8.webp 한 장 — 호수·정자·벚나무·울타리·흙길이
     모두 그림 안에 있고, 그 위에 흙 두둑(soil8.webp)을 2열 × 4행으로 놓는다.
     밭에는 나무 테두리·액자·카드가 없다 — 흙이랑만으로 칸을 구분한다.
     칸마다 따로 된 그림·액자 카드는 없다. 화면은 처음부터 끝까지 이어진 한 텃밭이다.
   · 1번 칸은 처음부터 갖고 시작하고, 나머지 칸은 빈 터에 뜬 ＋ 버튼으로
     매입(영구)하거나 임대(보증금 + 매달 임대료)해 하나씩 늘린다.
     사지 않은 칸은 밭 그림 없이 잔디 그대로다 — 다음에 살 한 칸에만 점선 빈 터와 ＋가 뜬다.
   · 수확물을 모으는 나무통은 화면 왼쪽 위(첫 줄 밭 왼쪽)에 있다.
   · 밭마다 일하는 사람이 한 명씩 서서 호미질·물주기를 한다(밭일꾼). 텃밭 직원을
     배치하면 이름표를 단 직원이 통로를 오가며 순찰하고, 수확할 때는 경운기와 함께 거둔다.
   · 시간대(새벽·낮·저녁·밤)는 ambient.js와 같은 서울 시각 규칙(18~6시 = 밤)을 쓴다.
   · 작물 6종 × 성장 3단계는 assets/garden/crop-*-s*.webp.
   ------------------------------------------------------------------ */

window.SGBGarden = (() => {
  /* ---------- 무대 좌표 — 배경 그림 1024×1536 ---------- */
  const W = 1024, WORLD_H = 864;
  const ROWS = 2, COLS = 2, MAX_BEDS = ROWS * COLS;

  /* 밭 그림(bed8.webp 822×474, 1배 좌표 411×237) — 그림 안에서 흙이 놓인 네 귀퉁이 */
  const SPRITE = {w: 411, h: 237};
  const SOIL = [[14, 10], [397, 10], [395, 227], [16, 227]];

  /* 칸마다 놓는 자리 — 깊이에 따라 조금씩 커진다(먼 줄이 작다) */
  const PLACE = [
    {cx: 336, cy: 458, s: 0.62}, {cx: 751, cy: 458, s: 0.62},
    {cx: 261, cy: 688, s: 0.78}, {cx: 761, cy: 688, s: 0.78},
    {cx: 245, cy: 940, s: 0.90}, {cx: 778, cy: 940, s: 0.90},
    {cx: 235, cy: 1268, s: 1.06}, {cx: 790, cy: 1268, s: 1.06},
  ];
  /* 줄 앞 흙길 — 캐릭터가 걷는 길(밭을 밟지 않는다) */
  const LANES = [578, 805];
  const PATH_X = 504;                  /* 가운데 세로 흙길 */

  const CRATE_AT = [26, 430];          /* 수확 나무통 — 왼쪽 위 */
  const CRATE_W = 132;
  const TRACTOR_PARK = [600, 578];     /* 경운기 주차 자리(첫 줄 흙길, 가운데 길 오른쪽) */
  const PLAYER_START = [PATH_X, 640];

  /* 작물 6종 — min(실제 경과 분) · h(다 자랐을 때 화면 높이) · units(수확 → 창고 채소·과일) */
  const CROPS = {
    lettuce:    {name: "상추",  min: 6,  h: 46, units: 1},
    tomato:     {name: "토마토", min: 15, h: 78, units: 2},
    chili:      {name: "고추",  min: 9,  h: 66, units: 1},
    cucumber:   {name: "오이",  min: 12, h: 66, units: 1},
    cabbage:    {name: "배추",  min: 18, h: 54, units: 2},
    strawberry: {name: "딸기",  min: 24, h: 46, units: 2},
  };
  const ORDER = ["lettuce", "tomato", "chili", "cucumber", "cabbage", "strawberry"];
  const STAGE_NAME = ["", "새싹", "자라는 중", "다 자랐어"];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const make = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value != null) n.textContent = value;
    return n;
  };
  const cropSrc = (key, stage) => "assets/garden/crop-" + key + "-s" + stage + ".webp";
  const won = n => new Intl.NumberFormat("ko-KR").format(Math.max(0, Math.round(Number(n) || 0))) + "원";

  /* 깊이 — 무대 아래쪽(가까운 곳)일수록 사람이 크다 */
  const depth = y => clamp(0.62 + 0.40 * (y - 380) / 1060, 0.60, 1.04);

  /* ---------- 밭 한 칸의 자리 ---------- */
  function bedAt(n) {
    const p = PLACE[n - 1];
    const col = (n - 1) % COLS, row = Math.floor((n - 1) / COLS);
    const w = SPRITE.w * p.s, h = SPRITE.h * p.s;
    const left = p.cx - w / 2, top = p.cy - h / 2, bottom = top + h;
    const quad = SOIL.map(([x, y]) => [left + x * p.s, top + y * p.s]);
    const lane = LANES[row];
    return {
      n: n, row: row, col: col, s: p.s, cx: p.cx,
      left: left, top: top, w: w, h: h, bottom: bottom,
      quad: quad,
      lane: lane,
      walk: [p.cx + (col === 0 ? 26 : -26), Math.min(bottom + 24 * p.s, lane - 16)],
      spot: [p.cx + (col === 0 ? w * 0.52 + 46 * p.s : -w * 0.52 - 46 * p.s), lane - 8],
      home: [left + w * 0.16, bottom + 6 * p.s],
      hand: [left + w * (col === 0 ? 0.09 : 0.91), bottom + 6 * p.s],
      plus: [p.cx, top + h * 0.5],
      tagR: SIGN_R[n - 1],
      tagY: SIGN_Y[row % ROWS],
    };
  }
  /* 밭 이름 푯말 자리 — 2027-01-01 현민 님 2차
     "지금 밭위에 있는 느낌이야 밭 위쪽 우측으로 자리 옮겨 주고 크기는 더 작게 1/2로 줄여줘"
     · 각 밭의 흙 윗변 오른쪽 끝에 꽂는다 — 푯말 상자의 '오른쪽 끝 x(SIGN_R)'와 '위쪽 y(SIGN_Y)'를 맞춘다.
       보드 아래 끝은 흙 윗변에 맞고, 말뚝은 그 선을 넘어 흙 속으로 내려간다.
     · SIGN_R(무대 1024 기준): 밭 1·2·3·4의 흙 윗변 오른쪽 끝. 1번 450, 2번 845, 3번 412, 4번 880.
       밭 그림은 기울어져 있어 윗변이 아래보다 바깥으로 벌어지는데, 그 기울인 그림의 끝(1번 478·2번 849·
       3번 439·4번 885)을 재었다. 모서리에서 왼쪽 열은 28px·27px, 오른쪽 열은 4px·5px 안쪽 —
       3번은 가운데 통로를 걷는 주인공·비서·직원을 가리지 않게, 2·4번은 오른쪽 작물 줄과 말뚝이 닿지 않게 조금 당겼다.
       두 밭 모두 같은 열 안에서 같은 안쪽 거리라, 앞줄 푯말이 뒷줄보다 왼쪽 열은 38px 왼쪽, 오른쪽 열은 35px
       오른쪽으로 — 두 열 모두 밭 원근만큼 바깥으로 벌어져 일관된다.
     · SIGN_Y: 윗줄 350, 아랫줄 564 — 줄마다 같은 y라 좌우 푯말의 수평 정렬이 맞는다.
     · 상태 배지는 푯말 왼쪽에 나란히 붙는다(.gd-chip). */
  const SIGN_R = [450, 845, 412, 880];
  const SIGN_Y = [350, 564];
  const BEDS = Array.from({length: MAX_BEDS}, (_, i) => bedAt(i + 1));
  const bedByN = n => BEDS[n - 1];

  /* 밭 안의 한 지점 — t: 뒤(0)→앞(1), u: 왼(0)→오른(1) */
  function onQuad(quad, t, u) {
    const [a, b, c, d] = quad;
    const back = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const front = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u];
    return [back[0] + (front[0] - back[0]) * t, back[1] + (front[1] - back[1]) * t];
  }
  const PLANT_ROWS = [{t: 0.34, u: [0.18, 0.5, 0.82]}, {t: 0.76, u: [0.18, 0.5, 0.82]}];

  /* 서울 시각 — ambient.js와 같은 규칙. 18시~6시가 밤, 그 안에서만 낮 빛을 나눈다. */
  const seoulHour = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23"});
  function skyNow() {
    const h = Number(seoulHour.format(new Date()));
    if (h >= 18 || h < 6) return "night";
    if (h < 8) return "dawn";
    if (h >= 17) return "dusk";
    return "day";
  }
  function skyLabel(k) {
    return {dawn: "이른 아침", day: "한낮", dusk: "해질녘", night: "밤"}[k] || "";
  }

  /* 자란 정도 → 단계(1 새싹 / 2 자람 / 3 다 자람)와 크기 */
  function growthOf(plot, now, speed = 1) {
    const crop = plot && CROPS[plot.crop];
    if (!crop) return null;
    const ms = Math.max(10000, Math.round((crop.min * 60000) / Math.max(1, Number(speed) || 1)));
    const raw = now - Number(plot.plantedAt);
    const t = clamp(raw / ms, 0, 1);
    const stage = t >= 1 ? 3 : (t >= 0.45 ? 2 : 1);
    const scale = stage === 3 ? 1
      : stage === 2 ? 0.62 + 0.34 * ((t - 0.45) / 0.55)
      : 0.44 + 0.10 * (t / 0.45);
    return {crop: crop, t: t, stage: stage, scale: scale, left: Math.max(0, ms - Math.max(0, raw))};
  }

  function leftText(ms) {
    const sec = Math.ceil(ms / 1000);
    if (sec <= 0) return "다 자랐어";
    if (sec < 60) return sec + "초 남음";
    const m = Math.floor(sec / 60), s = sec % 60;
    if (m < 60) return s ? m + "분 " + s + "초 남음" : m + "분 남음";
    const h = Math.floor(m / 60), mm = m % 60;
    return mm ? h + "시간 " + mm + "분 남음" : h + "시간 남음";
  }

  /* ---------- 뽑아 둔 비서 — business.secretary에 앉힌 그 비서 ---------- */
  function characterOf(name) {
    if (typeof CHARACTERS === "undefined" || !Array.isArray(CHARACTERS)) return null;
    return CHARACTERS.find(entry => entry && entry.name === name) || null;
  }
  function normalSpriteOf(name) {
    if (!name) return "";
    const peds = window.SGBPed && Array.isArray(window.SGBPed.characters) ? window.SGBPed.characters : [];
    const ped = peds.find(entry => entry && entry.name === name && entry.sprite);
    if (ped) return ped.sprite;
    const pools = [
      typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : null,
      typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : null,
      typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : null,
      window.CITIZENS_EXTRA || null,
    ];
    for (const pool of pools) {
      if (!Array.isArray(pool)) continue;
      const person = pool.find(entry => entry && entry.name === name);
      if (!person) continue;
      const image = person.sdImage || person.portraitImage || person.image || "";
      if (image) return image;
    }
    return "";
  }
  function readSecretary(business) {
    if (!business || typeof business !== "object") return null;
    const raw = business.secretary;
    if (!raw) return null;
    const name = (typeof raw === "string" ? raw : String(raw.name || "")).trim();
    if (!name) return null;
    const person = characterOf(name);
    let kind = (typeof raw === "object" && raw.kind) || (person ? "general" : "normal");
    if (kind !== "general" && kind !== "normal") kind = person ? "general" : "normal";
    if (kind === "general" && !person) kind = "normal";
    let sprite = kind === "normal" ? String((typeof raw === "object" && raw.sprite) || "") : "";
    if (kind === "normal" && !sprite) sprite = normalSpriteOf(name);
    if (kind === "normal" && !sprite) return null;
    return {name: name, kind: kind, sprite: sprite};
  }
  function secretarySpritePath(sec) {
    if (!sec) return "";
    if (sec.kind === "general") return "assets/sd/" + encodeURIComponent(sec.name) + ".webp";
    const path = String(sec.sprite || "");
    if (!path) return "";
    return /^(assets\/|https?:|data:)/.test(path) ? path : "assets/ambient/" + path;
  }

  /* 밭일꾼 기본 그림 — 밭마다 한 명씩 서는 사람들(직원을 배치하지 않아도 텃밭이 비지 않게) */
  const HAND_SPRITES = Array.from({length: 10}, (_, i) => "assets/ambient/ped-normal-" + String(i + 1).padStart(2, "0") + ".webp");

  const places = ["성남", "분당"];
  function mount(root, source) {
    let active = -1, dispose;
    /* 2027-01-01 현민 님 — 7장 6화 '분당 텃밭 1칸 매입' [수락] 처럼 열 때 탭을 지정할 수 있다(source.region: 0 성남 · 1 분당). */
    const initialRegion = Number(source && source.region) === 1 ? 1 : 0;
    const host = make("div", "gd-region");
    root.append(host);
    function visit(region) {
      if (active === region) return;
      dispose?.();
      host.replaceChildren();
      active = region;
      host.dataset.region = String(region);
      const start = region * MAX_BEDS, slot = region * 4;
      const local = list => list.slice(start, start + MAX_BEDS);
      const api = {
        ...source,
        readAllBeds: () => source.readBeds(),
        readAllPlots: () => source.readPlots(),
        allSeedFor: (i, key) => source.seedFor(i, key),
        readBeds: () => local(source.readBeds()),
        readPlots: () => local(source.readPlots()),
        seedFor: (i, key) => source.seedFor(start + i, key),
        setSeed: (i, key) => source.setSeed(start + i, key),
        plantPlot: (i, key) => source.plantPlot(start + i, key),
        harvestPlot: (i, units, auto) => source.harvestPlot(start + i, units, auto),
        buyBed: (kind, i) => source.buyBed(kind, start + i),
        autoAssign: () => source.autoAssign(region),
        autoAssignPlan: () => (source.autoAssignPlan ? source.autoAssignPlan(region) : null),
        setSlot: (i, name) => source.setSlot(slot + i, name, true),
        readSpeed: () => (source.readSpeed ? source.readSpeed(region) : 1),
        readAllSpeed: i => (source.readSpeed ? source.readSpeed(Math.floor(i / MAX_BEDS)) : 1),
        readCrew() {
          const crew = source.readCrew();
          const assigned = crew.assigned.slice(slot, slot + 4);
          const other = crew.assigned.slice(4 - slot, 8 - slot);
          return {assigned, other, choices:crew.choices, canAuto:Boolean(assigned[0] && assigned[1])};
        },
        tendOther() {
          const other = 1 - region;
          if (!source.readCrew().ready[other]) return false;
          source.autoPlant();
          const list = source.readPlots();
          const sp = source.readSpeed ? source.readSpeed(other) : 1;
          const i = list.findIndex((p, n) => Math.floor(n / MAX_BEDS) === other && p && growthOf(p, Date.now(), sp)?.stage === 3);
          return i >= 0 && source.harvestPlot(i, null, true).ok;
        }
      };
      dispose = mountRegion(host, api, region, visit);
    }
    visit(initialRegion);
    return () => { dispose?.(); host.remove(); };
  }

  function mountRegion(root, api, region, visit) {
    /* ---------- 화면 뼈대 ---------- */
    const view = make("div", "gd-view");
    const bar = make("div", "gd-bar");
    const barTitle = make("b", "", places[region] + " 텃밭");
    const barCount = make("span", "gd-bar-count", "");
    const barSky = make("span", "gd-bar-sky", "");
    bar.append(barTitle, barCount, barSky);

    const viewport = make("div", "gd-viewport");
    viewport.tabIndex = 0;
    viewport.setAttribute("aria-label", "텃밭. 밭을 누르면 심을 작물을 고를 수 있어요.");
    const world = make("div", "gd-world");
    world.dataset.sky = skyNow();
    viewport.append(world);

    /* ---------- 배경 — 이어진 한 장 ---------- */
    const bg = make("img", "gd-bg");
    bg.src = "assets/garden/garden8.webp";
    bg.alt = "";
    bg.decoding = "async";
    world.append(bg);
    const tint = make("div", "gd-tint");
    tint.setAttribute("aria-hidden", "true");
    world.append(tint);

    const place = (el, x, y) => {
      if (x != null) el.style.left = x / W * 100 + "%";
      if (y != null) el.style.top = y / WORLD_H * 100 + "%";
    };
    /* 사람 크기 — 발끝이 딛는 y에 따라 깊이만큼 키운다 */
    const setTall = (el, worldPx) => { el.style.height = worldPx / WORLD_H * 100 + "%"; };

    /* ---------- 밭 8칸 ---------- */
    const cells = [], plantBoxes = [], chips = [], tags = [], plusBtns = [], nextBtns = [], soloBtns = [];
    for (const bed of BEDS) {
      const cell = make("div", "gd-cell");
      cell.style.left = bed.left / W * 100 + "%";
      cell.style.top = bed.top / WORLD_H * 100 + "%";
      cell.style.width = bed.w / W * 100 + "%";
      cell.style.height = bed.h / WORLD_H * 100 + "%";

      const art = make("img", "gd-bed-art");
      art.alt = "";
      art.decoding = "async";
      art.src = "assets/garden/soil8.webp";

      const lot = make("div", "gd-lot");
      lot.setAttribute("aria-hidden", "true");
      lot.append(make("span", "gd-lot-txt", "빈 터"));

      const btn = make("button", "gd-bed");
      btn.type = "button";
      btn.dataset.plot = String(bed.n);
      const xs = bed.quad.map(p => p[0]), ys = bed.quad.map(p => p[1]);
      const qx0 = Math.min(...xs), qy0 = Math.min(...ys);
      btn.style.left = (qx0 - bed.left) / bed.w * 100 + "%";
      btn.style.top = (qy0 - bed.top) / bed.h * 100 + "%";
      btn.style.width = (Math.max(...xs) - qx0) / bed.w * 100 + "%";
      btn.style.height = (Math.max(...ys) - qy0) / bed.h * 100 + "%";
      btn.style.clipPath = "polygon(" + bed.quad.map(([x, y]) =>
        ((x - qx0) / (Math.max(...xs) - qx0) * 100).toFixed(1) + "% " +
        ((y - qy0) / (Math.max(...ys) - qy0) * 100).toFixed(1) + "%").join(",") + ")";

      /* 푯말 + 상태 배지 — 푯말 상자의 오른쪽 끝(tagR)을 각 밭의 위쪽 우측 기준선에 맞춘다.
         배지는 CSS로 푯말 왼쪽에 나란히 붙는다 */
      const sign = make("span", "gd-sign" + (bed.row === 1 ? " is-bottom-row" : ""));
      sign.style.right = ((bed.left + bed.w) - bed.tagR) / bed.w * 100 + "%";
      sign.style.top = (bed.tagY - bed.top) / bed.h * 100 + "%";
      const tag = make("span", "gd-bed-tag");
      const plus = make("button", "gd-plus");
      plus.type = "button";
      plus.hidden = true;
      plus.style.left = (bed.plus[0] - bed.left) / bed.w * 100 + "%";
      plus.style.top = (bed.plus[1] - bed.top) / bed.h * 100 + "%";
      plus.append(make("span", "gd-plus-mark", "+"), make("span", "gd-plus-txt", "부지 사기 · 임대"));
      const plants = make("div", "gd-plants");
      plants.setAttribute("aria-hidden", "true");
      const chip = make("span", "gd-chip");
      sign.append(tag, chip);
      /* 밭 아래쪽 가장자리의 '다음 작물' 배지 — 누르면 이 밭의 다음 작물 고르기 팝업이 뜬다 */
      const nextBtn = make("button", "gd-next");
      nextBtn.type = "button";
      nextBtn.hidden = true;
      const nextBtnImg = make("img");
      nextBtnImg.alt = "";
      nextBtn.append(nextBtnImg, make("span", "gd-next-txt"));
      /* 2026-12-26 현민 님 — 직원·점장이 없는 구역은 주인공이 직접 재배한다.
         빈 밭 위에는 [씨 뿌리기], 다 자란 밭 위에는 [수확하기] 버튼을 띄운다.
         (점장 2명 자동 조가 있으면 숨기고 기존 자동 심기·자동 수확 그대로) */
      const soloBtn = make("button", "gd-solo-btn");
      soloBtn.type = "button";
      soloBtn.hidden = true;
      soloBtn.dataset.soloBed = String(bed.n);
      soloBtn.style.left = (bed.plus[0] - bed.left) / bed.w * 100 + "%";
      soloBtn.style.top = (bed.plus[1] - bed.top) / bed.h * 100 + "%";
      cell.append(art, lot, plants, btn, sign, plus, nextBtn, soloBtn);
      world.append(cell);
      cells.push({cell, art, lot, sign, tag, plus, btn, plants, chip, next: nextBtn, solo: soloBtn, bed});
      plantBoxes.push(plants);
      chips.push(chip);
      tags.push(tag);
      plusBtns.push(plus);
      nextBtns.push(nextBtn);
      soloBtns.push(soloBtn);
      nextBtn.addEventListener("click", e => {
        e.stopPropagation();
        openNextDialog(bed);
      });
      plus.addEventListener("click", e => {
        e.stopPropagation();
        openBuy(bed.n);
      });
      soloBtn.addEventListener("click", e => {
        e.stopPropagation();
        if (!beds[bed.n - 1].owned) return;
        const plot = plots[bed.n - 1];
        if (!plot) {
          /* 빈 밭 — 주인공이 직접 작물을 골라 씨를 뿌린다(씨앗값 과금은 기존 plantPlot 그대로) */
          closeCard();
          openPlantDialog(bed);
          return;
        }
        const g = growthOf(plot, Date.now(), api.readSpeed());
        if (g && g.stage === 3) {
          /* 다 자란 밭 — 주인공이 직접 눌러 수확한다(자동 수확·자동 이어 심기 없음) */
          closeCard();
          startHarvest(bed);
        }
      });
      btn.addEventListener("click", e => {
        e.stopPropagation();
        closeCard();
        /* 2026-12-18 현민 님 — 밭 찍고 주인공이 가까이 가면 아래 버튼 안 눌러도 바로 작물 바꾸기 창 */
        walk(bed.walk, bed.n + "번 밭 앞에 도착했어", () => {
          if (!beds[bed.n - 1].owned) return;
          /* 2026-12-26 — 직원·점장 없음 구역은 다가가도 '다음 작물' 팝업을 띄우지 않는다.
             아래 밭 카드에서 바로 씨를 뿌리거나(빈 밭) 수확한다(다 자란 밭). */
          if (isManualRegion()) return;
          openNextDialog(bed);
        });
        openCard(bed);
      });
    }

    /* ---------- 수확물 나무통 — 왼쪽 위 ---------- */
    const crate = make("button", "gd-crate");
    crate.type = "button";
    crate.setAttribute("aria-label", "공동 창고 수확물 보기");
    crate.setAttribute("aria-haspopup", "dialog");
    crate.style.cssText = "padding:0;border:0;background:none;box-shadow:none;cursor:pointer;touch-action:manipulation";
    crate.style.left = CRATE_AT[0] / W * 100 + "%";
    crate.style.top = CRATE_AT[1] / WORLD_H * 100 + "%";
    crate.style.width = CRATE_W / W * 100 + "%";
    const crateImg = make("img", "gd-crate-img");
    crateImg.src = "assets/garden/garden-crate.webp";
    crateImg.alt = "";
    crateImg.decoding = "async";
    const crateCount = make("span", "gd-crate-count");
    const cratePuff = make("i", "gd-crate-puff");
    cratePuff.setAttribute("aria-hidden", "true");
    crate.append(crateImg, crateCount, cratePuff);
    world.append(crate);

    /* ---------- 플레이어 ---------- */
    const player = make("div", "gd-actor gd-player");
    const feet = make("div", "gd-feet"), art2 = make("div", "gd-art");
    art2.innerHTML = api.playerMarkup || '<span class="gd-avatar-fallback">나</span>';
    player.append(feet, art2);
    world.append(player);

    /* ---------- 6장 '반갑지 않은 손님' — 텃밭의 장량·장보 (2026-12-26 현민 님) ----------
       s6-5 '텃밭의 형제들'이 진행 중(수락~퇴치)일 때만 텃밭에 나타난다. 각자 누르면 [퇴치].
       남아 있는 사람 수만큼 모든 매장 매출 -10% · 텃밭 수확 -25% — management.js storyIntruderMultiplier ·
       storyHarvestMultiplier 가 SGBStoryIntruders 판정을 그대로 쓴다. */
    const intruderApi = window.SGBStoryIntruders;
    const gardenIntruders = (intruderApi && typeof intruderApi.atGarden === "function" && api.business)
      ? (intruderApi.atGarden(api.business) || []) : [];
    const INTRUDER_SPOT = { "장량": [120, 578], "장보": [900, 586] };
    gardenIntruders.forEach(intr => {
      const spot = INTRUDER_SPOT[intr.who] || [512, 640];
      const btn = make("button", "gd-intruder");
      btn.type = "button";
      btn.dataset.intruderKey = intr.key;
      btn.setAttribute("aria-label", intr.who + " 내쫓기 · " + intr.note);
      const img = make("img", "gd-intruder-img");
      img.src = intr.sprite;
      img.alt = "";
      img.decoding = "async";
      const tag = make("span", "gd-intruder-tag", intr.tag);
      const loss = make("span", "gd-intruder-loss", intr.short);
      btn.append(img, tag, loss);
      place(btn, spot[0], spot[1]);
      setTall(btn, 132 * depth(spot[1]));
      btn.addEventListener("click", e => {
        e.stopPropagation();
        if (!window.SGBStoryIntruders || typeof window.SGBStoryIntruders.openBanish !== "function") return;
        window.SGBStoryIntruders.openBanish(api.business, intr.key, () => {
          /* 퇴치 완료 — 텃밭 화면을 다시 그려 남은 사람·수확 배율·매출을 바로 맞춘다. */
          if (typeof window.SGBRefreshOpenPanel === "function") window.SGBRefreshOpenPanel();
          else btn.remove();
        });
      });
      world.append(btn);
    });

    /* ---------- 뽑은 비서 동행 ---------- */
    const SEC_BEAT = 0.28, SEC_GAP = 58, SEC_GAP_SWING = 22, SEC_GAP_MIN = 46, SEC_GAP_MAX = 82;
    const SEC_SPEED = 380, SEC_EDGE = 58, SEC_TOP = 360, SEC_BOTTOM = WORLD_H - 40;
    const secretary = readSecretary(api.business);
    const secEl = secretary ? make("div", "gd-actor gd-sec") : null;
    let secState = null;
    let secLast = 0;
    if (secEl) {
      secEl.setAttribute("aria-hidden", "true");
      const secFlip = make("span", "gd-sec-flip");
      const secImg = make("img", "gd-sec-img");
      secImg.src = secretarySpritePath(secretary);
      secImg.alt = "";
      secImg.decoding = "async";
      secImg.addEventListener("error", () => { secEl.hidden = true; secState = null; });
      const secTag = make("span", "gd-sec-name");
      secTag.append(make("i", "gd-sec-dot"), document.createTextNode("비서 · " + secretary.name));
      secFlip.append(make("span", "gd-feet"), secImg);
      /* SD 액세서리 — 텃밭을 같이 걷는 비서 그림 위에 겹친다 (2026-12-19) */
      if (window.SGBAccessories) window.SGBAccessories.attach(secFlip, secretary.name, {fit: true});
      secEl.append(secFlip, secTag);
      world.append(secEl);
      const startX = Math.max(SEC_EDGE, PLAYER_START[0] - SEC_GAP);
      secState = {
        x: startX, y: PLAYER_START[1],
        lagX: PLAYER_START[0], lagY: PLAYER_START[1], prevX: PLAYER_START[0], prevY: PLAYER_START[1],
        smoothVX: 0, smoothVY: 0, facing: 1,
      };
      place(secEl, startX, PLAYER_START[1]);
      setTall(secEl, 118 * depth(PLAYER_START[1]));
    }

    let pos = [PLAYER_START[0], PLAYER_START[1]], target = pos, queue = [], last = 0, raf = 0, goalLabel = "";
    let arrive = null;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function stepSecretary(now) {
      if (!secState) return;
      const dt = Math.min(.05, secLast ? (now - secLast) / 1000 : .016);
      secLast = now;
      const beat = 1 - Math.exp(-dt / SEC_BEAT);
      secState.lagX += (pos[0] - secState.lagX) * beat;
      secState.lagY += (pos[1] - secState.lagY) * beat;
      const vx = (pos[0] - secState.prevX) / Math.max(dt, .0001);
      const vy = (pos[1] - secState.prevY) / Math.max(dt, .0001);
      secState.prevX = pos[0]; secState.prevY = pos[1];
      secState.smoothVX += (vx - secState.smoothVX) * beat;
      secState.smoothVY += (vy - secState.smoothVY) * beat;
      const speed = Math.min(Math.hypot(secState.smoothVX, secState.smoothVY), 420);
      const gap = clamp(SEC_GAP + speed / 330 * SEC_GAP_SWING, SEC_GAP_MIN, SEC_GAP_MAX);
      const low = Math.max(SEC_EDGE, pos[0] - SEC_GAP_MAX);
      const high = pos[0] - SEC_GAP_MIN;
      const tx = clamp(secState.lagX - gap, low, Math.max(low, high));
      const ty = clamp(secState.lagY, SEC_TOP, SEC_BOTTOM);
      let walking = false;
      if (reduced) {
        secState.x = tx; secState.y = ty;
      } else {
        const dx = tx - secState.x, dy = ty - secState.y, dist = Math.hypot(dx, dy);
        const stepLen = SEC_SPEED * dt;
        if (dist <= stepLen) { secState.x = tx; secState.y = ty; }
        else { secState.x += dx / dist * stepLen; secState.y += dy / dist * stepLen; }
        walking = dist > 1.2;
        if (dx < -0.3) secState.facing = -1;
        else if (dx > 0.3) secState.facing = 1;
      }
      place(secEl, secState.x, secState.y);
      setTall(secEl, 118 * depth(secState.y));
      secEl.classList.toggle("is-walk", walking);
      secEl.classList.toggle("is-left", secState.facing < 0);
    }

    /* ---------- 경운기(3D 카툰 스프라이트) + 운전자 ---------- */
    /* ---------- 밭일 직원(배치한 직원 — 통로 순찰·수확 도우미) ---------- */
    const toolMarkup = [
      '<svg viewBox="0 0 32 26"><path fill="none" stroke="#285355" stroke-width="2.5" d="M9 13Q8 3 18 4q6 0 6 8M24 15l6-5"/><path d="M10 12h13l2 10H8Z" fill="#68a5a2" stroke="#285355" stroke-width="1.6"/><path d="m24 15 5-8 2 1-4 9" fill="#9cc3ae" stroke="#285355" stroke-width="1.4"/><path d="M28 7h4" stroke="#285355" stroke-width="2"/></svg>',
      '<svg viewBox="0 0 32 29"><path d="M7 25 24 5" stroke="#65422b" stroke-width="4" stroke-linecap="round"/><path d="M7 25 24 5" stroke="#d5a05f" stroke-width="2" stroke-linecap="round"/><path d="m19 4 9-2 3 5-9 2Z" fill="#99a9aa" stroke="#435459" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    ];
    /* ---------- 도착 표시·말풍선·수확 숫자 ---------- */
    const cursor = make("div", "gd-destination");
    cursor.hidden = true;
    world.append(cursor);
    const floats = make("div", "gd-floats");
    floats.setAttribute("aria-hidden", "true");
    world.append(floats);

    /* ---------- 상태 띠·카드 ---------- */
    const strip = make("div", "gd-harvest-strip");
    const stripTitle = make("span", "gd-harvest-title", "공동 창고 · 수확한 작물");
    const stripList = make("span", "gd-harvest-list");
    strip.append(stripTitle, stripList);
    strip.hidden = typeof api.readHarvest !== "function";
    const badge = make("div", "gd-feedback", "밭을 눌러 다가가 봐");
    badge.setAttribute("aria-live", "polite");

    /* ---------- 밭 칸 사기(매입·임대) 창 ---------- */
    const buy = make("div", "gd-buy");
    buy.hidden = true;
    const buyCard = make("div", "gd-buy-card");
    buyCard.setAttribute("role", "dialog");
    buyCard.setAttribute("aria-label", "밭 칸 사기");
    const buyTitle = make("b", "gd-buy-title", "");
    const buySub = make("p", "gd-buy-sub", "");
    const buyBuy = make("button", "gd-buy-opt");
    buyBuy.type = "button";
    buyBuy.dataset.kind = "buy";
    const buyRent = make("button", "gd-buy-opt");
    buyRent.type = "button";
    buyRent.dataset.kind = "rent";
    const buyNote = make("p", "gd-buy-note", "");
    const buyClose = make("button", "gd-buy-close", "닫기");
    buyClose.type = "button";
    buyCard.append(buyTitle, buySub, buyBuy, buyRent, buyNote, buyClose);
    buy.append(buyCard);
    view.append(buy);

    /* ---------- 밭 카드 ---------- */
    const card = make("div", "gd-card");
    card.hidden = true;
    const cardHead = make("div", "gd-card-head");
    const cardTitle = make("b", "", "밭");
    const cardSky = make("small", "gd-card-sky");
    const cardClose = make("button", "gd-card-close", "닫기");
    cardClose.type = "button";
    cardHead.append(cardTitle, cardSky, cardClose);
    const cardBody = make("div", "gd-card-body");
    card.append(cardHead, cardBody);
    let cardBed = null;
    let cardTimer = 0;

    /* ---------- 다음 작물 고르기 팝업 (밭 위 배지·밭 카드의 '다음 작물' 버튼이 연다) ----------
       제목에 지역과 밭 번호를 적어 두어 어느 밭을 바꾸는 중인지 헷갈리지 않게 한다.
       작물 카드(아이콘·이름·성장/수확 정보)를 2열로 한눈에 보여 주고, 고르면 바로 저장하고 닫는다. */
    const nextDialog = make("dialog", "gd-next-dialog");
    nextDialog.setAttribute("aria-label", "다음 작물 고르기");
    const nextCard = make("div", "gd-next-card");
    const nextHead = make("div", "gd-next-head");
    const nextTitle = make("b", "gd-next-title", "");
    const nextX = make("button", "gd-next-x", "✕");
    nextX.type = "button";
    nextX.setAttribute("aria-label", "닫기");
    nextHead.append(nextTitle, nextX);
    const nextSub = make("p", "gd-next-sub", "");
    const nextGrid = make("div", "gd-next-grid");
    const nextFoot = make("p", "gd-next-foot", "");
    const nextClose = make("button", "gd-next-close", "닫기");
    nextClose.type = "button";
    nextCard.append(nextHead, nextSub, nextGrid, nextFoot, nextClose);
    nextDialog.append(nextCard);
    view.append(nextDialog);
    let nextBedN = 0;
    let cropDialogMode = "next";   /* "next" = 다음 작물 예약 · "plant" = 빈 밭에 직접 씨 뿌리기 */

    function closeNextDialog() {
      nextBedN = 0;
      if (nextDialog.open) nextDialog.close();
    }
    nextX.addEventListener("click", closeNextDialog);
    nextClose.addEventListener("click", closeNextDialog);
    nextDialog.addEventListener("click", e => { if (e.target === nextDialog) closeNextDialog(); });
    nextDialog.addEventListener("close", () => { nextBedN = 0; });

    function chooseNext(key) {
      const n = nextBedN;
      if (!n || !CROPS[key]) return;
      if (cropDialogMode === "plant") { plantDirect(n, key); return; }
      api.setSeed(n - 1, key);
      readPlots();
      refreshBeds();
      if (cardBed && cardBed.n === n) renderCard(cardBed);
      const curKey = plots[n - 1] ? plots[n - 1].crop : "";
      badge.textContent = places[region] + " " + n + "번 밭 다음 작물 → " + CROPS[key].name
        + (curKey === key ? " (지금 작물 그대로)" : "");
      closeNextDialog();
    }

    /* 2026-12-26 현민 님 — 빈 밭에 주인공이 직접 씨 뿌리기.
       씨앗값 차감·장부(gardenCostLedger)·에너지 판정은 기존 api.plantPlot 하나가 그대로 처리한다. */
    function plantDirect(n, key) {
      const c = CROPS[key];
      const r = api.plantPlot ? api.plantPlot(n - 1, key) : null;
      if (!r || !r.ok) {
        let msg = "지금은 심을 수 없어";
        if (r && r.reason === "cash") msg = "씨앗값이 모자라요 — " + won(r.need) + " 더 필요해요";
        else if (r && r.reason === "energy") msg = "에너지가 부족해요";
        else if (r && r.reason === "planted") msg = "이미 자라는 작물이 있어요";
        nextFoot.textContent = msg;
        badge.textContent = msg;
        return;
      }
      readPlots();
      refreshBeds();
      paintSoloAll();
      closeNextDialog();
      badge.textContent = n + "번 밭에 " + c.name + " 씨를 뿌렸어 · 씨앗값 " + won(r.cost) + " 차감";
      pileFloat(bedByN(n), c.name + " 씨 뿌림");
      if (cardBed && cardBed.n === n) renderCard(cardBed);
    }

    function openNextDialog(bed) { openCropDialog(bed, "next"); }
    function openPlantDialog(bed) { openCropDialog(bed, "plant"); }

    function openCropDialog(bed, mode) {
      if (!beds[bed.n - 1].owned) return;
      if (cardBed && cardBed.n !== bed.n) closeCard();
      nextBedN = bed.n;
      cropDialogMode = mode === "plant" ? "plant" : "next";
      const planting = cropDialogMode === "plant";
      const idx = bed.n - 1, plot = plots[idx], curKey = plot ? plot.crop : "", nextKey = nextSeedOf(idx);
      if (planting) {
        nextTitle.textContent = places[region] + " · " + bed.n + "번 밭 — 씨 뿌리기";
        nextDialog.setAttribute("aria-label", nextTitle.textContent);
        nextSub.textContent = "빈 밭이에요 · 직접 심을 작물을 골라 씨를 뿌려요";
        nextFoot.textContent = "씨를 뿌리면 바로 심어지고 씨앗값이 현금에서 빠져요. 다 자라면 밭 위 [수확하기]를 눌러 직접 수확해요.";
      } else {
        nextTitle.textContent = places[region] + " · " + bed.n + "번 밭 — 다음 작물 고르기";
        nextDialog.setAttribute("aria-label", nextTitle.textContent);
        nextSub.textContent = plot
          ? "지금 자라는 작물: " + CROPS[curKey].name + " · 수확이 끝나면 이 밭에 심을 작물을 골라요"
          : "빈 밭이에요 · 이 밭에 다음으로 심을 작물을 골라요";
        const crewNow = api.readCrew();
        nextFoot.textContent = (crewNow.assigned.some(Boolean)
          ? "작물을 고르면 바로 저장돼요. 배치된 직원이 수확을 마치면 이 밭에 고른 작물을 이어 심어요."
          : "작물을 고르면 바로 저장돼요. 수확 뒤 자동으로 이어 심으려면 텃밭 직원을 배치해 주세요.")
          + " 심을 때마다 씨앗값이 들어요.";
      }
      nextGrid.replaceChildren();
      const cashForPlant = planting ? cashNow() : 0;
      for (const key of ORDER) {
        const c = CROPS[key];
        const opt = make("button", "gd-next-opt");
        opt.type = "button";
        opt.dataset.crop = key;
        const on = !planting && key === nextKey;
        opt.classList.toggle("is-on", on);
        opt.classList.toggle("is-short", planting && cashForPlant < seedCostOf(key));
        opt.setAttribute("aria-pressed", String(on));
        const img = make("img");
        img.src = cropSrc(key, 3); img.alt = "";
        const txt = make("span", "gd-next-opt-txt");
        const nameRow = make("span", "gd-next-opt-name");
        nameRow.append(document.createTextNode(c.name));
        if (!planting && key === curKey) nameRow.append(make("i", "gd-next-cur", "지금 자람"));
        const perHour = Math.round(c.units * 60 / c.min * 10) / 10;
        txt.append(nameRow,
          make("small", "gd-next-opt-info", c.min + "분 · 수확 " + c.units + "개"),
          make("small", "gd-next-opt-info", "시간당 " + perHour + "개"),
          make("small", "gd-next-opt-info gd-next-opt-cost", "씨앗 " + won(seedCostOf(key))));
        const check = make("span", "gd-next-opt-check", "✓");
        check.setAttribute("aria-hidden", "true");
        opt.append(img, txt, check);
        opt.addEventListener("click", () => chooseNext(key));
        nextGrid.append(opt);
      }
      if (typeof nextDialog.showModal === "function") {
        if (!nextDialog.open) nextDialog.showModal();
      } else {
        nextDialog.setAttribute("open", "");
      }
      nextDialog.scrollTop = 0;
    }

    /* ---------- 화면 조립 ---------- */
    const nav = make("div", "gd-land-nav");
    const navBtns = places.map((place, i) => {
      const btn = make("button", "", place);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(i === region));
      btn.addEventListener("click", () => visit(i));
      nav.append(btn);
      return btn;
    });
    /* ---------- 텃밭 아래 8부지 한 줄 요약 (2026-12-18 현민 님) ----------
       성남 4칸 + 분당 4칸 = 8개 부지 전체를 한 줄로 작게 보여 주고,
       각 밭의 현재 작물 그림 + 다음 바뀔 작물 그림을 같이 표시한다. */
    const miniBeds = make("div", "gd-mini-beds");
    miniBeds.setAttribute("aria-label", "성남·분당 8개 밭 작물 현황");
    const miniSlots = Array.from({ length: MAX_BEDS * places.length }, (_, gi) => {
      const rIdx = Math.floor(gi / MAX_BEDS), localIdx = gi % MAX_BEDS;
      const bed = BEDS[localIdx];
      const slot = make("button", "gd-mini-bed");
      slot.type = "button";
      slot.classList.toggle("is-here", rIdx === region);
      const shortPlace = places[rIdx].slice(0, 1);
      const num = make("span", "gd-mini-num", shortPlace + bed.n);
      const icons = make("span", "gd-mini-icons");
      slot.append(num, icons);
      slot.addEventListener("click", e => {
        e.stopPropagation();
        if (rIdx !== region) { visit(rIdx); return; }
        if (!beds[localIdx].owned) { openBuy(bed.n); return; }
        closeCard();
        walk(bed.walk, bed.n + "번 밭 앞에 도착했어", () => {
          if (!beds[localIdx].owned) return;
          if (isManualRegion()) return;
          openNextDialog(bed);
        });
        openCard(bed);
      });
      miniBeds.append(slot);
      return { slot, icons, rIdx, localIdx };
    });
    function paintMiniSlot(localI) {
      const allBeds = typeof api.readAllBeds === "function" ? api.readAllBeds() : beds;
      const allPlots = typeof api.readAllPlots === "function" ? api.readAllPlots() : plots;
      /* 8칸 전체를 한꺼번에 최신 상태로 그린다 */
      const indices = localI == null
        ? miniSlots.map((_, k) => k)
        : [region * MAX_BEDS + localI, (1 - region) * MAX_BEDS + localI].filter(k => k >= 0 && k < miniSlots.length);
      for (const gi of indices) {
        const slot = miniSlots[gi];
        if (!slot) continue;
        const st = allBeds[gi] || { owned: false };
        const plot = allPlots[gi] || null;
        const nextKey = typeof api.allSeedFor === "function"
          ? api.allSeedFor(gi, plot ? plot.crop : undefined)
          : nextSeedOf(slot.localIdx);
        /* 2026-12-26 — 지금 보는 구역이 직원 없음(수동 재배)이면 자동 이어 심기가 없으니 '다음 작물' 화살표도 빠진다 */
        const manualSlot = slot.rIdx === region && isManualRegion();
        const hasChange = !manualSlot && Boolean(st.owned && nextKey && (!plot || nextKey !== plot.crop));
        slot.slot.classList.toggle("is-owned", Boolean(st.owned));
        slot.slot.classList.toggle("is-empty", Boolean(st.owned && !plot));
        slot.slot.classList.toggle("has-next", hasChange);
        slot.icons.replaceChildren();
        if (!st.owned) {
          slot.icons.append(make("span", "gd-mini-lock", "+"));
          slot.slot.setAttribute("aria-label", places[slot.rIdx] + " " + (slot.localIdx + 1) + "번 밭 미보유");
          continue;
        }
        if (plot) {
          const curImg = make("img", "gd-mini-cur");
          curImg.src = cropSrc(plot.crop, 3);
          curImg.alt = CROPS[plot.crop].name;
          slot.icons.append(curImg);
        } else {
          slot.icons.append(make("span", "gd-mini-blank", "빈밭"));
        }
        if (hasChange) {
          const arr = make("span", "gd-mini-arrow", "→");
          const nxtImg = make("img", "gd-mini-next");
          nxtImg.src = cropSrc(nextKey, 3);
          nxtImg.alt = CROPS[nextKey].name;
          slot.icons.append(arr, nxtImg);
        }
        slot.slot.setAttribute("aria-label", places[slot.rIdx] + " " + (slot.localIdx + 1) + "번 밭 · "
          + (plot ? "재배 중 " + CROPS[plot.crop].name : "빈 밭")
          + (hasChange ? " · 다음 작물 " + CROPS[nextKey].name : ""));
      }
    }
    /* 2026-12-26 현민 님 — 직원·점장이 없는 구역 안내 띠 */
    const soloHint = make("p", "gd-solo-hint", "직원 없음 · 직접 씨 뿌리고 다 자라면 직접 수확해요");
    soloHint.dataset.soloHint = "1";
    soloHint.hidden = true;
    view.append(nav, bar, strip, viewport, soloHint, miniBeds, badge, card);
    const scene = make("div", "gd-layout");
    scene.append(view);
    root.append(scene);

    /* ---------- 칸 상태 그리기 ---------- */
    let beds = new Array(MAX_BEDS).fill(null).map(() => ({owned: false, kind: ""}));
    let plots = new Array(MAX_BEDS).fill(null);
    function readBeds() {
      const list = typeof api.readBeds === "function" ? api.readBeds() : [];
      beds = BEDS.map((bed, i) => {
        const b = Array.isArray(list) ? list[i] : null;
        return b && b.owned ? {owned: true, kind: b.kind || "buy"} : {owned: false, kind: ""};
      });
    }
    function readPlots() {
      const list = api.readPlots ? api.readPlots() : [];
      plots = BEDS.map((bed, i) => {
        const p = Array.isArray(list) ? list[i] : null;
        return p && CROPS[p.crop] && Number.isFinite(Number(p.plantedAt))
          ? {crop: p.crop, plantedAt: Number(p.plantedAt)} : null;
      });
    }
    const costInfo = typeof api.costs === "function" ? api.costs() : {buy: 0, deposit: 0, rent: 0};
    /* 2026-12-26 현민 님 — 작물별 씨앗값(심을 때마다 현금에서 빠진다). 기준표는 management.js의 GARDEN_SEED_COST 하나. */
    const seedCostOf = key => (typeof api.seedCost === "function" ? Math.max(0, Math.round(Number(api.seedCost(key)) || 0)) : 0);
    const cashNow = () => (typeof api.readCash === "function" ? Math.max(0, Math.round(Number(api.readCash()) || 0)) : 0);
    function kindLabel(kind) {
      return kind === "rent" ? "임대" : "부지";
    }

    /* ---------- 2026-12-26 현민 님 — 직원·점장이 없는 구역은 주인공이 직접 재배 ----------
       "텃밭에서 직원이 없어도 주인공이 직접 재배 할수 있게 해줘 대신 씨도 직접 뿌리고
        다자라면 수확도 본인이 하게" · "점장 두명 두면 그대로 자동인건 유지하고"
       · 자동 농사는 구역마다 점장 2명(경운기·밭일)이 다 배치돼야 켜진다(api.readCrew().canAuto).
       · 그 조가 없는 구역(수동 구역)은 빈 밭 → [씨 뿌리기](직접 작물 선택 → plantPlot),
         다 자란 밭 → [수확하기](직접 눌러 수확) 버튼을 밭 위에 띄운다.
         자동 수확·자동 이어 심기는 하지 않는다. 직원이 배치된 구역은 기존 자동 그대로다. */
    function isManualRegion() {
      const crewNow = api.readCrew();
      return !crewNow.canAuto;
    }
    /* 2026-12-29 (qpulse-1229) — 진행 중인 텃밭 퀘스트(s2-4 앞 단계 · s7-4 · s8-1)의
       다음 행동(밭 매입·임대 / 작물 심기 / 점장·직원 배치) 하나에만 깜빡임을 켠다. */
    function gardenPulseState() {
      const out = {buyPulse: false, buyKind: "", growPulse: false, managerPulse: false, staffPulse: false, regionPulse: -1};
      const pq = id => (typeof api.questPulse === "function" && api.questPulse(id));
      const s24 = pq("s2-4"), s74 = pq("s7-4"), s81 = pq("s8-1"), s76 = pq("s7-6");
      if (!s24 && !s74 && !s81 && !s76) return out;
      if (s24) {
        const gc = typeof api.gardenCrewProgress === "function"
          ? api.gardenCrewProgress({grow: 2, rent: 2, managers: 2, staff: 1}) : null;
        if (gc) {
          if (gc.rent < gc.needRent) { out.buyPulse = true; out.buyKind = "rent"; }
          else if (!gc.autoOn) out.managerPulse = true;
          else if (gc.grown < gc.needGrow) out.growPulse = true;
          else if (!gc.staffOk) out.staffPulse = true;
        }
      }
      if (s74) {
        const ownedNow = beds.filter(b => b.owned).length;
        if (ownedNow < 6) { out.buyPulse = true; if (!out.buyKind) out.buyKind = "any"; }
      }
      if (s81) {
        const gj = typeof api.gardenJojoState === "function" ? api.gardenJojoState() : null;
        if (gj) {
          if (gj.remaining > 0) { out.buyPulse = true; out.buyKind = "buy"; }
          else if (!gj.autoOn) out.managerPulse = true;
        }
      }
      if (s76) {
        /* 2027-01-01 현민 님 — 7장 6화 '분당 텃밭 1칸 매입': 분당 탭을 보고 있으면 빈 터 [+]·[매입]이,
           성남 탭을 보고 있으면 분당 탭 버튼이 깜빡인다. */
        if (region === 1) {
          if (beds.some(b => !b.owned)) { out.buyPulse = true; if (!out.buyKind) out.buyKind = "buy"; }
        } else {
          out.regionPulse = 1;
        }
      }
      return out;
    }
    function paintSolo(i) {
      const btn = soloBtns[i];
      if (!btn) return;
      const st = beds[i], plot = plots[i];
      let mode = "";
      if (st.owned && isManualRegion() && !(mission && mission.bed && mission.bed.n === i + 1)) {
        if (!plot) mode = "plant";
        else {
          const g = growthOf(plot, Date.now(), api.readSpeed());
          if (g && g.stage === 3) mode = "harvest";
        }
      }
      btn.hidden = !mode;
      btn.dataset.mode = mode;
      /* 2026-12-29 (qpulse-1229) — s2-4 작물 2곳 심기 단계: 직접 [씨 뿌리기] 버튼 펄스. */
      if (mode === "plant") btn.classList.toggle("is-qpulse", gardenPulseState().growPulse);
      else btn.classList.remove("is-qpulse");
      if (mode === "plant") {
        btn.textContent = "씨 뿌리기";
        btn.setAttribute("aria-label", places[region] + " " + (i + 1) + "번 밭 직접 씨 뿌리기");
      } else if (mode === "harvest") {
        btn.textContent = "수확하기";
        btn.setAttribute("aria-label", places[region] + " " + (i + 1) + "번 밭 " + CROPS[plot.crop].name + " 직접 수확하기");
      } else {
        btn.removeAttribute("aria-label");
      }
    }
    function paintSoloAll() {
      for (let i = 0; i < MAX_BEDS; i++) paintSolo(i);
    }

    /* ---------- 밭마다 '다음 작물' ----------
       business.gardenSeeds[i]에 예약된 다음 작물(api.seedFor)이 있으면 그것, 없으면 지금 자라는 작물을
       이어 심는다. 빈 밭이면 직원이 자동으로 심을 첫 작물(기본 상추)이다.
       밭 칸 아래쪽 배지에 그대로 보여 주고, 누르면 그 밭 전용 고르기 팝업이 뜬다. */
    function nextSeedOf(i) {
      const plot = plots[i];
      const fallback = plot ? plot.crop : "lettuce";
      const key = api.seedFor(i, fallback);
      return CROPS[key] ? key : fallback;
    }
    function nextIsChange(i) {
      const plot = plots[i];
      return Boolean(plot) && nextSeedOf(i) !== plot.crop;
    }
    function nextLabelOf(i) {
      const plot = plots[i], key = nextSeedOf(i), name = CROPS[key].name;
      if (plot && key !== plot.crop) return "→ 다음: " + name;
      if (plot) return "다음: " + name + "(유지)";
      return "다음: " + name;
    }
    function paintNext(i) {
      const el = nextBtns[i], bed = BEDS[i], st = beds[i];
      /* 2026-12-26 — 직원 없는 구역은 자동 이어 심기가 없으므로 '다음 작물' 배지를 숨긴다 */
      el.hidden = !st.owned || isManualRegion();
      if (!st.owned) return;
      const key = nextSeedOf(i), change = nextIsChange(i), plot = plots[i];
      el.classList.toggle("is-change", change);
      el.classList.toggle("is-same", !change);
      el.firstElementChild.src = cropSrc(key, 3);
      el.lastElementChild.textContent = nextLabelOf(i);
      el.setAttribute("aria-label", places[region] + " " + bed.n + "번 밭 다음 작물=" + CROPS[key].name
        + (change ? " (지금 " + CROPS[plot.crop].name + " 자라는 중)" : plot ? " (지금 작물과 같음)" : "")
        + " · 눌러서 바꾸기");
      paintMiniSlot(i);
    }
    function refreshCells() {
      const owned = beds.filter(b => b.owned).length;
      const rent = beds.filter(b => b.owned && b.kind === "rent").length;
      const gp = gardenPulseState();
      /* 2027-01-01 — 7장 6화 '분당 텃밭 1칸 매입': 성남 탭을 보고 있으면 '분당' 탭 버튼이 깜빡인다. */
      navBtns.forEach((btn, i) => btn.classList.toggle("is-qpulse", gp.regionPulse === i && i !== region));
      barCount.textContent = owned + "/" + MAX_BEDS + "칸"
        + (rent ? " · 임대 " + rent + "칸 매달 " + won(rent * costInfo.rent)
                : " · 한 칸 " + won(costInfo.buy) + "부터");
      BEDS.forEach((bed, i) => {
        const c = cells[i], st = beds[i];
        c.cell.classList.toggle("is-owned", st.owned);
        c.cell.classList.toggle("is-empty", !st.owned);
        c.art.hidden = !st.owned;
        c.btn.hidden = !st.owned;
        c.plus.hidden = st.owned || beds.slice(0, i).some(b => !b.owned);
        /* 2026-12-29 (qpulse-1229) — s2-4 밭 임대 · s7-4 텃밭 6칸 · s8-1 텃밭 추가 매입: 빈 터 [+] 펄스. */
        c.plus.classList.toggle("is-qpulse", !c.plus.hidden && gp.buyPulse);
        /* s2-4 작물 심기 단계: 빈 밭 칸 펄스 */
        c.btn.classList.toggle("is-qpulse", Boolean(st.owned && gp.growPulse && !plots[i]));
        c.lot.hidden = st.owned || beds.slice(0, i).some(b => !b.owned);
        c.tag.hidden = !st.owned;
        c.tag.textContent = kindLabel(st.kind) + " " + bed.n;
        c.tag.dataset.kind = st.owned ? st.kind : "";
        c.chip.hidden = !st.owned;
        c.next.hidden = !st.owned;
      });
      BEDS.forEach((bed, i) => paintNext(i));
    }

    /* ---------- 밭 위 작물 ---------- */
    function clearBed(n) {
      plantBoxes[n - 1].replaceChildren();
    }
    function drawBed(n) {
      const bed = bedByN(n), box = plantBoxes[n - 1], plot = plots[n - 1];
      box.replaceChildren();
      if (!plot || !beds[n - 1].owned) return;
      const g = growthOf(plot, Date.now(), api.readSpeed());
      if (!g) return;
      for (const row of PLANT_ROWS) {
        for (const u of row.u) {
          const [x, y] = onQuad(bed.quad, row.t, u);
          const img = make("img", "gd-plant");
          img.src = cropSrc(plot.crop, g.stage);
          img.alt = "";
          img.style.left = (x - bed.left) / bed.w * 100 + "%";
          img.style.top = (y - bed.top) / bed.h * 100 + "%";
          img.style.height = (g.crop.h * g.scale * bed.s / bed.h) * 100 + "%";
          img.dataset.stage = String(g.stage);
          if (g.stage === 3) img.classList.add("is-ready");
          box.append(img);
        }
      }
    }
    function chipText(n) {
      const plot = plots[n - 1];
      if (!plot) return "비었어";
      const g = growthOf(plot, Date.now(), api.readSpeed());
      if (!g) return "비었어";
      return g.crop.name + (g.stage === 3 ? " · 수확!" : " · 자라는 중");
    }
    function refreshBeds() {
      BEDS.forEach(bed => {
        paintNext(bed.n - 1);
        paintSolo(bed.n - 1);
        if (!beds[bed.n - 1].owned) { plantBoxes[bed.n - 1].replaceChildren(); paintMiniSlot(bed.n - 1); return; }
        drawBed(bed.n);
        const plot = plots[bed.n - 1];
        chips[bed.n - 1].textContent = chipText(bed.n);
        chips[bed.n - 1].classList.toggle("is-ready", Boolean(plot && growthOf(plot, Date.now(), api.readSpeed()).stage === 3));
        paintMiniSlot(bed.n - 1);
        cells[bed.n - 1].btn.setAttribute("aria-label",
          kindLabel(beds[bed.n - 1].kind) + " " + bed.n + " · " + chipText(bed.n) + " · 눌러서 다가가기");
      });
    }

    /* ---------- 수확물 띠·나무통 ---------- */
    const storage = make("dialog", "gd-storage");
    storage.setAttribute("aria-label", "공동 창고");
    storage.style.cssText = "margin:auto;padding:0;border:0;border-radius:18px;width:min(88vw,340px);max-height:85dvh;overflow:auto;background:transparent";
    const storageTitle = make("b", "gd-buy-title");
    /* 2026-12-25 현민 님 — 공동 창고를 나무 상자 모양으로, 작물은 한 줄에 두 개씩. */
    const storageList = make("div", "gd-crate-grid");
    storageList.style.cssText = "display:grid;gap:6px";
    const storageClose = make("button", "gd-buy-close", "닫기");
    storageClose.type = "button";
    const storageCard = make("div", "gd-buy-card gd-crate-card");
    storageCard.style.boxSizing = "border-box";
    storageCard.append(storageTitle, storageList, storageClose);
    storage.append(storageCard);
    view.append(storage);
    storageClose.addEventListener("click", () => storage.close());
    storage.addEventListener("click", e => { if (e.target === storage) storage.close(); });
    crate.addEventListener("click", e => {
      e.stopPropagation();
      closeCard();
      storage.showModal();
      refreshHarvest();
    });

    let harvestNewTimer = 0;
    function refreshHarvest(highlightKey) {
      if (typeof api.readHarvest !== "function") { strip.hidden = true; return; }
      let got = null;
      try { got = api.readHarvest(); } catch { got = null; }
      const entries = Object.entries(got && typeof got === "object" ? got : {})
        .filter(([key, n]) => CROPS[key] && Number(n) > 0);
      stripList.replaceChildren();
      if (!entries.length) {
        stripList.append(make("span", "gd-harvest-empty", "아직 수확한 작물이 없어"));
      } else {
        for (const [key, n] of entries) {
          /* 2026-12-25 현민 님 — 칩을 '[작물 사진] × 10'처럼 이름을 빼고 컴팩트하게 해 한 줄에 더 많이 보이게.
             작물 이름은 툴팁(title)과 aria-label 로 남긴다. */
          const item = make("span", "gd-harvest-item");
          const img = make("img");
          img.src = cropSrc(key, 3); img.alt = "";
          const count = Math.floor(Number(n));
          item.title = CROPS[key].name + " " + count.toLocaleString("ko-KR") + "개";
          item.setAttribute("aria-label", CROPS[key].name + " " + count.toLocaleString("ko-KR") + "개");
          /* 2026-12-25 현민 님 — 상단 칩 줄은 ': 10' 표기로(공동 창고 상자 팝업은 '× 고추 10개' 그대로). */
          item.append(img, make("b", "gd-harvest-count", ": " + count.toLocaleString("ko-KR")));
          if (key === highlightKey) item.classList.add("is-new");
          stripList.append(item);
        }
        if (harvestNewTimer) clearTimeout(harvestNewTimer);
        if (highlightKey) harvestNewTimer = setTimeout(() => {
          stripList.querySelectorAll(".is-new").forEach(el => el.classList.remove("is-new"));
          harvestNewTimer = 0;
        }, 1700);
      }
      const total = entries.reduce((s, [, n]) => s + Math.floor(Number(n) || 0), 0);
      if (storage.open) {
        storageTitle.textContent = "공동 창고 · 총 " + total.toLocaleString("ko-KR") + "개";
        /* 2026-12-25 현민 님 — 나무 상자 안에 한 줄 두 개씩 '× 고추 10개'(앞에 작물 아이콘) 형식으로 보여 준다. */
        if (!entries.length) {
          storageList.replaceChildren(make("span", "gd-harvest-empty gd-crate-empty", "아직 수확한 작물이 없어"));
        } else {
          storageList.replaceChildren(...entries.map(([key, n]) => {
            const cell = make("div", "gd-crate-item");
            const icon = make("img", "gd-crate-icon");
            icon.src = cropSrc(key, 3); icon.alt = "";
            cell.append(icon, make("span", "gd-crate-text",
              "× " + CROPS[key].name + " " + Math.floor(Number(n)).toLocaleString("ko-KR") + "개"));
            return cell;
          }));
        }
      }
      crateCount.hidden = total <= 0;
      crateCount.textContent = total > 0 ? "×" + total : "";
    }

    const CRATE_MOUTH = [CRATE_AT[0] + CRATE_W * 0.5, CRATE_AT[1] + CRATE_W * 0.42];
    function flyToCrate(from, icon, delay) {
      if (reduced) return;
      const rect = world.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const el = make("img", "gd-fly");
      el.src = icon;
      el.alt = "";
      place(el, from[0], from[1]);
      el.style.setProperty("--dx", ((CRATE_MOUTH[0] - from[0]) / W * rect.width).toFixed(1) + "px");
      el.style.setProperty("--dy", ((CRATE_MOUTH[1] - from[1]) / WORLD_H * rect.height).toFixed(1) + "px");
      el.style.animationDelay = (delay || 0) + "ms";
      floats.append(el);
      setTimeout(() => el.remove(), 820 + (delay || 0));
    }
    function puffCrate() {
      if (reduced) return;
      cratePuff.classList.remove("is-puff");
      void cratePuff.offsetWidth;
      cratePuff.classList.add("is-puff");
    }

    /* ---------- 걷기 ---------- */
    function paint() {
      place(player, pos[0], pos[1]);
      setTall(player, 154 * depth(pos[1]));
      player.dataset.x = pos[0].toFixed(1);
      player.dataset.y = pos[1].toFixed(1);
    }
    function step(now) {
      const dt = Math.min(.042, (now - (last || now)) / 1000); last = now;
      const dx = target[0] - pos[0], dy = target[1] - pos[1], dist = Math.hypot(dx, dy);
      if (dist <= Math.max(1, dt * 330)) {
        pos = target; paint();
        if (queue.length) { target = queue.shift(); }
        else {
          player.classList.remove("is-moving"); cursor.hidden = true; raf = 0; last = 0;
          if (goalLabel) badge.textContent = goalLabel;
          const fn = arrive; arrive = null;
          if (fn) fn();
          return;
        }
      } else {
        pos = [pos[0] + dx / dist * dt * 330, pos[1] + dy / dist * dt * 330];
        paint();
        if (Math.abs(dx) > 4) player.classList.toggle("is-left", dx < 0);
      }
      raf = requestAnimationFrame(step);
    }
    const laneYs = LANES.slice();
    /* 통로로만 걷는다 — 가운데 세로 통로(PATH_X)와 줄 앞 가로 통로 중 가까운 쪽 */
    function project(x, y) {
      const v = [PATH_X, clamp(y, 360, WORLD_H - 30)];
      let best = null, bd = Infinity;
      for (const ly of laneYs) {
        const h = [clamp(x, 60, W - 60), ly];
        const d = Math.hypot(x - h[0], y - h[1]);
        if (d < bd) { bd = d; best = h; }
      }
      return Math.hypot(x - v[0], y - v[1]) <= bd ? v : best;
    }
    function walk(goal, label, done) {
      goalLabel = label || "";
      arrive = done || null;
      if (raf) cancelAnimationFrame(raf);
      last = 0;
      if (reduced) {
        pos = [goal[0], goal[1]]; paint(); cursor.hidden = true;
        player.classList.remove("is-moving");
        if (goalLabel) badge.textContent = goalLabel;
        const fn = arrive; arrive = null;
        if (fn) fn();
        return;
      }
      const sameLane = laneYs.some(ly => Math.abs(ly - pos[1]) < 2 && Math.abs(ly - goal[1]) < 2);
      queue = sameLane ? [[goal[0], goal[1]]] : [[PATH_X, pos[1]], [PATH_X, goal[1]], [goal[0], goal[1]]];
      target = queue.shift();
      place(cursor, goal[0], goal[1]);
      cursor.hidden = false;
      player.classList.add("is-moving");
      raf = requestAnimationFrame(step);
    }
    paint();

    world.addEventListener("click", e => {
      if (e.target.closest("button")) return;
      closeCard();
      const rect = world.getBoundingClientRect();
      walk(project((e.clientX - rect.left) / rect.width * W, (e.clientY - rect.top) / rect.height * WORLD_H));
    });
    viewport.addEventListener("keydown", e => {
      const move = {ArrowUp: [0, -40], ArrowDown: [0, 40], ArrowLeft: [-46, 0], ArrowRight: [46, 0]}[e.key];
      if (!move || e.target !== viewport) return;
      e.preventDefault();
      closeCard();
      walk(project(pos[0] + move[0], pos[1] + move[1]));
    });

    /* ---------- 칸 사기(매입·임대) ---------- */
    let buyBedN = 0;
    function openBuy(n) {
      buyBedN = n;
      buy.hidden = false;
      /* 2026-12-19 — 조조 퀘스트를 채우는 추가 매입(2027-01-02부터 1칸)은 칸당 3,000만 원(api.costs() 가 알려 준다).
         카드를 열 때마다 새로 읽어야 합류 뒤·조건 칸을 채운 뒤의 기본값(1,500만 원)으로 바로 돌아간다. */
      const costs = typeof api.costs === "function" ? api.costs() : costInfo;
      const cash = typeof api.readCash === "function" ? api.readCash() : 0;
      buyTitle.textContent = n + "번 밭 · 빈 터";
      buySub.textContent = "지금 보유 현금 " + won(cash) + " · 사면 바로 밭이 생겨요";
      buyBuy.replaceChildren(
        make("i", "", "매입"),
        make("b", "", won(costs.buy)),
        make("small", "", costs.jojo ? "조조 합류 조건 칸 — 칸당 " + won(costs.buy) : "한 번 내면 계속 내 밭이에요"));
      buyRent.replaceChildren(
        make("i", "", "임대"),
        make("b", "", "보증금 " + won(costs.deposit)),
        make("small", "", "매달 " + won(costs.rent) + " 임대료가 나가요"));
      const short = cash < Math.min(costs.buy, costs.deposit);
      buyBuy.disabled = cash < costs.buy;
      buyRent.disabled = cash < costs.deposit;
      const shortNote = short ? "현금이 모자라요 — " + won(Math.min(costs.buy, costs.deposit) - cash) + " 더 필요해요" : "";
      if (costs.jojo) {
        const need = Math.max(0, Number(costs.jojoNeed) || 0);
        const remain = Math.max(0, need - (Number(costs.jojoBought) || 0));
        buyNote.textContent = (shortNote ? shortNote + " · " : "")
          + "조조 합류 조건 · 텃밭 " + need + "칸 추가 매입 (" + remain + "칸 남음 · 칸당 " + won(costs.buy) + ")"
          + " · 임대한 밭은 세지 않아요";
      } else {
        buyNote.textContent = shortNote || "임대한 밭은 매달 임대료가 나가요. 임대료는 달마다 정산에서 빠져요.";
      }
      buyCard.classList.toggle("is-short", short);
      buyBuy.classList.toggle("is-short", cash < costs.buy);
      buyRent.classList.toggle("is-short", cash < costs.deposit);
      /* 2026-12-29 (qpulse-1229) — 진행 중인 텃밭 퀘스트가 보는 방법(임대/매입)만 펄스. */
      const gp = gardenPulseState();
      buyBuy.classList.toggle("is-qpulse", gp.buyPulse && (gp.buyKind === "any" || gp.buyKind === "buy"));
      buyRent.classList.toggle("is-qpulse", gp.buyPulse && (gp.buyKind === "any" || gp.buyKind === "rent"));
    }
    function closeBuy() {
      buy.hidden = true;
      buyBedN = 0;
    }
    function roundBuy(kind) {
      if (!buyBedN) return;
      const r = typeof api.buyBed === "function" ? api.buyBed(kind, buyBedN - 1) : null;
      if (!r || !r.ok) {
        if (r && r.reason === "cash") badge.textContent = "현금이 모자라요 — " + won(r.need) + " 더 필요해요";
        else if (r && r.reason === "full") badge.textContent = "밭을 더 만들 수 없어 (최대 " + MAX_BEDS + "칸)";
        else badge.textContent = "지금은 밭을 만들 수 없어";
        return;
      }
      const n = buyBedN;
      closeBuy();
      readPlots(); readBeds();
      refreshCells(); refreshBeds(); refreshCrew();
      badge.textContent = n + "번 " + (r.kind === "rent" ? "밭을 빌렸어" : "밭을 샀어") + " · " + won(r.cost) + " 나갔어";
      pileFloat(bedByN(n), r.kind === "rent" ? "임대 완료" : "매입 완료");
      const cell = cells[n - 1].cell;
      cell.classList.add("is-new");
      setTimeout(() => cell.classList.remove("is-new"), 900);
      /* 2027-01-01 현민 님 — 예전에는 cell.scrollIntoView 가 1024×864 장면 상자(.gd-world)의
         숨은 스크롤까지 움직여 배경을 위로 밀어 올렸고, 그 아래 초록색 빈 띠가 드러났다.
         장면 상자가 아닌 바깥 패널만 움직이게 viewport 기준으로 스크롤한다. */
      viewport.scrollIntoView({block: "center", behavior: reduced ? "auto" : "smooth"});
      if (cardBed === bedByN(n)) renderCard(bedByN(n));
    }
    buyBuy.addEventListener("click", () => roundBuy("buy"));
    buyRent.addEventListener("click", () => roundBuy("rent"));
    buyClose.addEventListener("click", () => closeBuy());
    buy.addEventListener("click", e => { if (e.target === buy) closeBuy(); });

    /* ---------- 밭 카드 ---------- */
    cardClose.addEventListener("click", () => closeCard());
    function openCard(bed) {
      if (!beds[bed.n - 1].owned) { openBuy(bed.n); return; }
      cardBed = bed;
      card.hidden = false;
      chips.forEach((chip, i) => chip.classList.toggle("is-focus", i === bed.n - 1));
      renderCard(bed);
      card.scrollIntoView({block: "nearest"});
      if (cardTimer) clearInterval(cardTimer);
      cardTimer = setInterval(() => {
        if (!cardBed || card.hidden) return;
        const plot = plots[cardBed.n - 1];
        if (!plot) return;
        const before = cardBody.dataset.stage;
        const g = growthOf(plot, Date.now(), api.readSpeed());
        if (!g) return;
        if (String(g.stage) !== before) {
          drawBed(cardBed.n);
          refreshBeds();
          renderCard(cardBed);
        } else {
          paintLive(cardBed, g);
        }
      }, 1000);
    }
    function closeCard() {
      card.hidden = true;
      cardBed = null;
      chips.forEach(chip => chip.classList.remove("is-focus"));
      if (cardTimer) { clearInterval(cardTimer); cardTimer = 0; }
    }

    function renderCard(bed) {
      const st = beds[bed.n - 1];
      cardTitle.textContent = bed.n + "번 " + (st.kind === "rent" ? "임대 밭" : "부지");
      cardSky.textContent = skyLabel(world.dataset.sky) + " · 텃밭";
      cardBody.replaceChildren();
      const plot = plots[bed.n - 1];

      if (mission && mission.bed.n === bed.n) {
        cardBody.dataset.mode = "working";
        const wrap = make("div", "gd-working");
        const artEl = make("img", "gd-working-art");
        artEl.src = mission.icon; artEl.alt = "";
        const txt = make("div", "gd-working-txt");
        txt.append(make("b", "", mission.driver
            ? (mission.helper ? "경운기와 직원이 거두는 중" : "경운기가 거두는 중")
            : (mission.helper ? "직원이 거두는 중" : "거두는 중")),
          make("small", "", mission.crop + "를 거둬 왼쪽 위 나무통에 담고, 식자재 창고에도 넣어요"));
        const skip = make("button", "gd-skip", "건너뛰기");
        skip.type = "button";
        skip.addEventListener("click", () => finishMission());
        wrap.append(artEl, txt, skip);
        cardBody.append(wrap);
        return;
      }
      if (!plot) {
        cardBody.dataset.mode = "seed";
        cardBody.append(make("p", "gd-ask", isManualRegion() ? "이 밭에 어떤 씨를 뿌릴까?" : "이 밭에 무엇을 심을까?"));
        const cashHere = cashNow();
        const grid = make("div", "gd-seeds");
        for (const key of ORDER) {
          const c = CROPS[key];
          const seedCost = seedCostOf(key);
          const b = make("button", "gd-seed");
          b.type = "button";
          b.dataset.crop = key;
          b.classList.toggle("is-short", cashHere < seedCost);
          const img = make("img");
          img.src = cropSrc(key, 3); img.alt = "";
          b.append(img, make("b", "", c.name), make("small", "", c.min + "분 · 채소 " + c.units),
            make("small", "gd-seed-cost", "씨앗 " + won(seedCost)));
          b.setAttribute("aria-label", c.name + " 심기 · " + c.min + "분 · 채소 " + c.units + "개 · 씨앗 " + won(seedCost));
          b.addEventListener("click", () => {
            const r = api.plantPlot ? api.plantPlot(bed.n - 1, key) : null;
            if (!r || !r.ok) {
              /* 2026-12-26 현민 님 — 씨앗값이 모자라면 심어지지 않고 그 자리에서 알린다. */
              if (r && r.reason === "cash") badge.textContent = "씨앗값이 모자라요 — " + won(r.need) + " 더 필요해요";
              else if (r && r.reason === "energy") badge.textContent = "에너지가 부족해요";
              else badge.textContent = "지금은 심을 수 없어";
              return;
            }
            readPlots();
            refreshBeds();
            badge.textContent = bed.n + "번 밭에 " + c.name + (isManualRegion() ? " 씨를 뿌렸어" : " 모종을 심었어") + " · 씨앗값 " + won(r.cost) + " 차감";
            renderCard(bed);
          });
          grid.append(b);
        }
        cardBody.append(grid);
        if (isManualRegion()) cardBody.append(make("p", "gd-note gd-solo-note", "직원 없음 · 직접 씨 뿌리고 다 자라면 직접 수확해요"));
        cardBody.append(make("p", "gd-note", "심고 " + CROPS[ORDER[0]].min + "~" + Math.max(...ORDER.map(k => CROPS[k].min)) + "분 뒤에 다 자라요. 수확하면 식자재 창고(채소·과일)에 쌓여요."));
        cardBody.append(make("p", "gd-note gd-seed-cash", "보유 현금 " + won(cashHere) + " · 씨앗값은 심을 때마다 빠져요"));
        if (st.kind === "rent") cardBody.append(make("p", "gd-note gd-rent-note", "임대한 밭이에요 · 매달 임대료 " + won(costInfo.rent) + "이 정산에서 나가요"));
        return;
      }
      const g = growthOf(plot, Date.now(), api.readSpeed());
      cardBody.dataset.mode = "live";
      cardBody.dataset.stage = String(g.stage);
      const live = make("div", "gd-live");
      const artBox = make("div", "gd-live-art");
      const artImg = make("img", "gd-live-art-img");
      artImg.dataset.role = "live-art";
      artImg.src = cropSrc(plot.crop, g.stage); artImg.alt = "";
      artBox.append(artImg);
      const info = make("div", "gd-live-info");
      const head = make("div", "gd-live-head");
      head.append(make("b", "", g.crop.name), make("span", "gd-tag", STAGE_NAME[g.stage]));
      const barEl = make("div", "gd-bar");
      const fill = make("i");
      fill.dataset.role = "live-fill";
      barEl.append(fill);
      const left = make("small", "gd-left");
      left.dataset.role = "live-left";
      info.append(head, barEl, left, make("small", "gd-bonus", "수확하면 채소·과일 " + g.crop.units + "개"));
      live.append(artBox, info);
      const actions = make("div", "gd-live-actions");
      const harvest = make("button", "gd-harvest", g.stage === 3 ? "수확하기" : "다 자라면 수확");
      harvest.type = "button";
      harvest.disabled = g.stage !== 3;
      harvest.addEventListener("click", () => startHarvest(bed));
      const nextKey = nextSeedOf(bed.n - 1);
      const nextRow = make("button", "gd-next-row");
      nextRow.type = "button";
      const nextRowImg = make("img");
      nextRowImg.alt = "";
      nextRowImg.src = cropSrc(nextKey, 3);
      nextRow.append(
        make("span", "gd-next-row-k", "다음 작물"),
        nextRowImg,
        make("b", "gd-next-row-name", CROPS[nextKey].name + (nextKey === plot.crop ? " (유지)" : "")),
        make("span", "gd-next-row-go", "바꾸기 ▾"));
      nextRow.setAttribute("aria-label",
        places[region] + " " + bed.n + "번 밭 다음 작물 " + CROPS[nextKey].name + " · 눌러서 바꾸기");
      nextRow.addEventListener("click", () => openNextDialog(bed));
      /* 2026-12-26 — 직원 없는 구역(수동)은 '다음 작물' 없이 [수확하기] 하나만 보여 준다 */
      if (isManualRegion()) actions.append(harvest);
      else actions.append(nextRow, harvest);
      cardBody.append(live, actions);
      if (isManualRegion()) cardBody.append(make("p", "gd-note gd-solo-note", "직원 없음 · 다 자라면 [수확하기]를 눌러 직접 수확해요 (자동 수확·이어 심기 없음)"));
      paintLive(bed, g);
      if (st.kind === "rent") cardBody.append(make("p", "gd-note gd-rent-note", "임대한 밭이에요 · 매달 임대료 " + won(costInfo.rent) + "이 정산에서 나가요"));
    }

    function paintLive(bed, g) {
      const fill = cardBody.querySelector('[data-role="live-fill"]');
      if (!fill) return;
      const artImg = cardBody.querySelector('[data-role="live-art"]');
      const left = cardBody.querySelector('[data-role="live-left"]');
      const btn = cardBody.querySelector(".gd-harvest");
      const tag = cardBody.querySelector(".gd-tag");
      fill.style.width = Math.round(g.t * 100) + "%";
      if (artImg && artImg.dataset.stage !== String(g.stage)) {
        artImg.dataset.stage = String(g.stage);
        artImg.src = cropSrc(Object.keys(CROPS).find(k => CROPS[k].name === g.crop.name), g.stage);
      }
      if (left) left.textContent = g.stage === 3 ? "다 자랐어 — 지금 수확할 수 있어" : leftText(g.left);
      if (tag) tag.textContent = STAGE_NAME[g.stage];
      if (btn) {
        btn.disabled = g.stage !== 3;
        btn.textContent = g.stage === 3 ? "수확하기" : "다 자라면 수확";
      }
    }

    /* ---------- 수확 숫자 ---------- */
    function pileFloat(bed, text) {
      const el = make("span", "gd-float", text);
      place(el, bed.walk[0], bed.bottom - 30 * bed.s);
      floats.append(el);
      setTimeout(() => el.remove(), 1700);
    }

    /* ---------- 수확 연출 ----------
       경운기·직원이 밭으로 가 → 거둔다 → 수확물이 왼쪽 위 나무통으로 날아간다 → 제자리로. */
    let mission = null;
    function makeTeam(team) {
      const tractor = make("div", "gd-tractor");
      tractor.setAttribute("aria-hidden", "true");
      const rig = make("span", "gd-tractor-rig");
      const tractorImg = make("img", "gd-tractor-img");
      tractorImg.src = "assets/garden/tractor.webp";
      tractorImg.alt = "";
      const driver = make("img", "gd-driver-img");
      driver.alt = "";
      const cartMask = make("img", "gd-cart-mask");
      cartMask.src = tractorImg.src; cartMask.alt = "";
      const seatMask = make("img", "gd-seat-mask");
      seatMask.src = tractorImg.src; seatMask.alt = "";
      const driverName = make("span", "gd-driver-name");
      rig.append(tractorImg, driver, cartMask, seatMask);
      tractor.append(rig, driverName);
      world.append(tractor);

      const fieldActor = make("div", "gd-actor gd-worker");
      const figure = make("span", "gd-worker-figure");
      const tool = make("span", "gd-worker-tool");
      const workerImg = make("img", "gd-worker-img");
      workerImg.alt = "";
      tool.setAttribute("aria-hidden", "true");
      figure.append(workerImg, tool, make("i", "gd-work-fx"));
      const fieldName = make("span", "gd-worker-name");
      fieldActor.append(make("div", "gd-feet"), figure, fieldName);
      fieldActor.hidden = true;
      world.append(fieldActor);

      let assignedDriver = false;
      let tractorPark = [TRACTOR_PARK[0], LANES[team * 2]];
      let tractorDepth = 1;
      let workerHome = [PLAYER_START[0] + 90, LANES[team * 2]];

      const sumDur = list => list.reduce((s, leg) => s + leg.dur, 0);
      function legs(from, to) {
        const list = [];
        let cur = {x: from.x, y: from.y};
        const push = pt => {
          const d = Math.hypot(pt.x - cur.x, pt.y - cur.y);
          if (d < 3) return;
          list.push({from: {x: cur.x, y: cur.y}, to: {x: pt.x, y: pt.y}, dur: clamp(d / 0.5, 220, 2400)});
          cur = pt;
        };
        if (Math.abs(cur.x - PATH_X) > 3) push({x: PATH_X, y: cur.y});
        if (Math.abs(cur.y - to.y) > 3) push({x: PATH_X, y: to.y});
        push({x: to.x, y: to.y});
        return list;
      }
      function atLegs(list, t) {
        for (const leg of list) {
          if (t <= leg.dur) {
            const q = Math.max(0, t) / leg.dur;
            return {
              x: leg.from.x + (leg.to.x - leg.from.x) * q,
              y: leg.from.y + (leg.to.y - leg.from.y) * q,
              rev: leg.to.x < leg.from.x - 0.5,
            };
          }
          t -= leg.dur;
        }
        return null;
      }
      let tractorAt = null;
      function placeTractor(x, y, rev) {
        tractorAt = [x, y];
        tractor.hidden = false;
        place(tractor, x, y);
        tractorDepth = depth(y);
        tractor.style.width = 190 * tractorDepth / W * 100 + "%";
        tractor.style.setProperty("--flip", rev ? -1 : 1);
      }
      let workerAt = [workerHome[0], workerHome[1]];
      function placeWorker(x, y, opts) {
        const o = opts || {};
        workerAt = [x, y];
        place(fieldActor, x, y);
        setTall(fieldActor, 124 * depth(y));
        fieldActor.dataset.phase = o.moving ? "walk" : "work";
        fieldActor.classList.toggle("is-left", Boolean(o.left));
        if (fieldActor.dataset.task !== "hoe") {
          fieldActor.dataset.task = "hoe";
          tool.innerHTML = toolMarkup[o.water ? 0 : 1];
        }
      }
      function setDriving(on) { tractor.classList.toggle("is-driving", on); }

      function cutNow(m) {
        m.cut = true;
        clearBed(m.bed.n);
        pileFloat(m.bed, "+" + m.units + " 채소·과일");
        cells[m.bed.n - 1].btn.classList.add("is-picked");
        setTimeout(() => cells[m.bed.n - 1].btn.classList.remove("is-picked"), 900);
      }
      function dumpIntoBox(m) {
        if (m.dumped) return;
        m.dumped = true;
        puffCrate();
        const from = [m.bed.cx, m.bed.bottom - 20 * m.bed.s];
        const n = Math.max(1, Math.min(5, Math.floor(Number(m.units) || 1)));
        for (let i = 0; i < n; i++) flyToCrate(from, m.icon, 60 + i * 80);
      }
      function completeHarvest(m, now) {
        if (!m.cut) cutNow(m);
        if (!m.dumped) dumpIntoBox(m);
        setDriving(false);
        tractor.classList.remove("is-mission", "is-working");
        chips[m.bed.n - 1].classList.remove("is-mission");
        if (m.driver) { tractor.hidden = !assignedDriver; if (assignedDriver) placeTractor(tractorPark[0], tractorPark[1], true); }
        badge.textContent = m.crop + " " + m.units + "개를 거둬 나무통에 담았어 — 식자재 창고에 넣었어";
        readPlots();
        if (m.repeat) badge.textContent = m.crop + " " + m.units + "개 수확 · " + m.nextCrop + " 심기 완료"
          + (m.seedCost ? " (씨앗값 " + won(m.seedCost) + " 차감)" : "");
        else if (m.replantBlockedCash) badge.textContent = m.crop + " " + m.units + "개 수확 · 씨앗값이 모자라 " + m.nextCrop + " 이어 심기 못 했어요";
        else if (!beds[m.bed.n - 1].owned) badge.textContent = m.crop + " " + m.units + "개 수확";
        if (cardBed === m.bed) renderCard(m.bed);
        refreshBeds();
        refreshHarvest(m.cropKey);
        if (m.helper) placeWorker(workerHome[0], workerHome[1], {left: true});
        ambientOrigin = now;
      }
      function finishMission(now) {
        if (!mission) return;
        const m = mission;
        mission = null;
        completeHarvest(m, now || performance.now());
      }
      function paintMission(now) {
        const m = mission;
        const el = now - m.since;
        const t1 = m.travel, t2 = t1 + m.work, t3 = t2 + m.toBox, t4 = t3 + m.dump;
        if (!m.cut && el >= m.cutAt) cutNow(m);
        if (m.driver) {
          if (el < t1) {
            const p = atLegs(m.tractorLegs, el);
            setDriving(true);
            if (p) placeTractor(p.x, p.y, p.rev);
          } else if (el < t2) {
            setDriving(false);
            placeTractor(m.bed.spot[0], m.bed.spot[1], m.bed.spot[0] < PATH_X);
            tractor.classList.add("is-working");
          } else if (el < t3) {
            tractor.classList.remove("is-working");
          } else if (el < t4) {
            if (!m.dumped) dumpIntoBox(m);
          } else {
            finishMission(now);
            return;
          }
        } else if (el >= t3) {
          if (!m.dumped) dumpIntoBox(m);
          if (el >= t4) { finishMission(now); return; }
        }
        if (m.helper) {
          const w1 = sumDur(m.helperLegs), w2 = w1 + m.work;
          if (el < w1) {
            const p = atLegs(m.helperLegs, el) || {x: m.bed.walk[0], y: m.bed.walk[1], rev: true};
            placeWorker(p.x, p.y, {moving: true, left: p.rev});
          } else if (el < w2) {
            placeWorker(m.bed.walk[0], m.bed.walk[1], {left: m.bed.col === 1, water: true});
          }
        }
      }

      function startHarvest(bed, automatic = false) {
        if (mission) return;
        const idx = bed.n - 1;
        const plot = plots[idx];
        if (!plot) return;
        const g = growthOf(plot, Date.now(), api.readSpeed());
        if (!g || g.stage < 3) return;
        const result = api.harvestPlot ? api.harvestPlot(idx, g.crop.units, automatic) : null;
        if (!result || !result.ok) {
          badge.textContent = automatic ? "자동 수확을 할 수 없어"
            : (result && result.reason === "energy" ? "에너지가 부족해요" : "지금은 수확할 수 없어");
          return;
        }
        plots[idx] = null;
        paintSolo(idx);
        const hasDriver = Boolean(assignedDriver);
        const hasHelper = !fieldActor.hidden;
        const scene = {
          bed: bed, nextCrop: CROPS[result.nextCrop]?.name, repeat: result.repeat,
          replantBlockedCash: Boolean(result.replantBlockedCash), seedCost: Math.max(0, Math.round(Number(result.seedCost) || 0)),
          units: result.units, crop: g.crop.name, cropKey: plot.crop,
          icon: cropSrc(plot.crop, 3), driver: hasDriver, helper: hasHelper,
          cut: false, loaded: false, dumped: false,
        };
        if (reduced) { completeHarvest(scene, performance.now()); return; }
        const tractorLegs = hasDriver ? legs({x: tractorAt ? tractorAt[0] : tractorPark[0], y: tractorAt ? tractorAt[1] : tractorPark[1]}, {x: bed.spot[0], y: bed.spot[1]}) : [];
        const helperLegs = hasHelper ? legs({x: workerAt[0], y: workerAt[1]}, {x: bed.walk[0], y: bed.walk[1]}) : [];
        const travel = Math.max(sumDur(tractorLegs), sumDur(helperLegs));
        Object.assign(scene, {
          since: performance.now(),
          travel: travel,
          work: hasDriver ? 1300 : (hasHelper ? 1000 : 480),
          toBox: 420,
          dump: 760,
          cutAt: (hasDriver || hasHelper) ? travel + 420 : 260,
          tractorLegs: tractorLegs, helperLegs: helperLegs,
        });
        scene.team = team;
        mission = scene;
        tractor.classList.add("is-mission");
        chips[bed.n - 1].classList.add("is-mission");
        badge.textContent = hasDriver
          ? (hasHelper ? "경운기와 직원이 " : "경운기가 ") + g.crop.name + "를 거둬 나무통에 담으러 가요"
          : (hasHelper ? "직원이 " + g.crop.name + "를 거둬 나무통에 담으러 갈게요" : "직접 " + g.crop.name + "를 거뒀어");
        if (cardBed === bed) renderCard(cardBed);
      }

      /* ---------- 밭일 직원 순찰 ---------- */
      /* 배치한 직원이 각 줄 앞 통로를 한 줄씩 오가며 호미질·물주기를 한다. 미션 중에는 멈춘다. */
      const patrolLanes = LANES.slice(team * 2, team * 2 + 2).map((y, i) => y - 18);
      const PATROL_WALK = 5200, PATROL_PAUSE = 900;
      function paintWorkerPatrol(now) {
        const span = PATROL_WALK + PATROL_PAUSE;
        const total = patrolLanes.length * span;
        const t = ((now - (ambientOrigin || now)) % total + total) % total;
        const idx = Math.min(patrolLanes.length - 1, Math.floor(t / span));
        const phase = t - idx * span;
        const forward = idx % 2 === 0;
        const q = Math.min(1, phase / PATROL_WALK);
        const x = forward ? 150 + q * 700 : 860 - q * 700;
        const y = patrolLanes[idx];
        const walking = phase < PATROL_WALK;
        placeWorker(x, y, {moving: walking, left: !forward, water: idx % 3 === 1});
      }

      function paintIdle(now) {
        if (mission?.team === team) return;
        if (assignedDriver) {
          tractor.hidden = false;
          setDriving(false);
          placeTractor(tractorPark[0], tractorPark[1], true);
        } else {
          placeTractor(...tractorPark, true);
        }
        if (!fieldActor.hidden) paintWorkerPatrol(now);
      }

      function assign(i, person) {
        if (i === 0) {
          assignedDriver = Boolean(person);
          driver.hidden = driverName.hidden = !person;
          if (person) { driver.src = person.image || ""; driverName.textContent = person.name; }
          tractor.classList.toggle("is-off", !assignedDriver);
        } else if (i === 1) {
          fieldActor.hidden = !person;
          if (person) {
            workerImg.src = person.image || "";
            fieldName.textContent = person.name;
            /* SD 액세서리 — 밭일 직원 그림(.gd-worker-figure) 위에 겹친다 (2026-12-19) */
            if (person.name && window.SGBAccessories) window.SGBAccessories.attach(figure, person.name, {fit: true});
          } else if (window.SGBAccessories) {
            figure.removeAttribute("data-acc-name");
            figure.removeAttribute("data-acc-fit");
            var oldAcc = figure.querySelector(":scope > .acc-layer");
            if (oldAcc) oldAcc.remove();
          }
        }
      }
      return {assign, startHarvest, paintIdle, paintMission};
    }
    const teams = [makeTeam(0)];
    function startHarvest(bed, automatic = false) {
      teams[0].startHarvest(bed, automatic);
    }
    let ambientRaf = 0, ambientOrigin = 0;
    function paintAmbient(now) {
      if (!ambientOrigin) ambientOrigin = now;
      teams.forEach(team => team.paintIdle(now));
      if (mission) teams[mission.team].paintMission(now);
      stepSecretary(now);
      ambientRaf = requestAnimationFrame(paintAmbient);
    }
    ambientRaf = requestAnimationFrame(paintAmbient);

    /* ---------- 직원 — 한 조 2명(경운기·밭일), 밭 4칸마다 한 조 ---------- */
    const crew = make("section", "gd-crew");
    const header = make("div", "gd-crew-head");
    const count = make("span", "gd-crew-count");
    /* refreshCrew() 는 roundBuy 등에서 auto 보다 먼저 불릴 수 있어 var + null 확인을 쓴다(2026-12-26). */
    var auto = make("button", "gd-auto", "직원 자동 배치");
    var autoBtn = auto;   /* refreshCrew 안에는 같은 이름의 지역 변수(let auto)가 있어 버튼은 autoBtn 으로 가리킨다 */
    auto.type = "button";
    const closeForm = root.closest("#betaPanel")?.querySelector(".panel-head > form[method='dialog']");
    const headerRight = make("div", "gd-crew-right");
    if (closeForm) {
      auto.style.display = "inline-flex";
      auto.style.margin = "0 6px 0 0";
      auto.style.whiteSpace = "nowrap";
      closeForm.prepend(auto);
    } else {
      headerRight.append(auto);
    }
    headerRight.append(count);
    header.append(make("h3", "", "텃밭 직원"), headerRight);
    const slots = make("div", "gd-slots"), selects = [];
    const optionsBox = make("div", "gd-options");
    const candidates = make("div", "gd-candidates");
    const draw = make("button", "gd-staff-draw");
    draw.type = "button";
    draw.addEventListener("click", () => window.SGBOpenPanel(draw.value));
    optionsBox.append(candidates, draw);
    const notice = make("p", "gd-crew-notice");
    const note = make("p", "gd-crew-note");
    let expanded = -1;
    function showFace(button, person) {
      /* 2026-12-27 현민 님 — 미배치(빈) 칸과 배치된 칸이 같은 색이라 혼동된다는 요청으로
         빈 상태 클래스를 붙여 색을 구분한다(배치 전/후 선택 목록의 is-clear·is-candidate 와 함께). */
      button.classList.toggle("is-empty", !person);
      const avatar = make("span", "gd-avatar", person ? person.name[0] : "–");
      if (person?.image) {
        const img = make("img");
        img.alt = "";
        img.onerror = () => { avatar.textContent = person.name[0]; };
        img.src = person.image;
        avatar.replaceChildren(img);
      }
      button.replaceChildren(avatar, make("span", "gd-worker-name", person?.name || "미배치"));
    }
    for (let t = 0; t < 1; t++) {
      const team = make("div", "gd-team");
      team.append(make("span", "gd-team-label", places[region]));
      const row = make("div", "gd-team-slots");
      const roleNames = ["점장 1 · 경운기", "점장 2 · 밭일", "직원 1 · 물주기", "직원 2 · 거름주기"];
      for (let s = 0; s < 4; s++) {
        const i = t * 4 + s;
        const label = make("div", "gd-slot");
        const select = make("button", "gd-choice");
        select.type = "button";
        select.dataset.gardenSlot = String(i);
        label.append(make("span", "gd-role", roleNames[s]), select);
        row.append(label);
        selects.push(select);
        select.addEventListener("click", () => { expanded = expanded === i ? -1 : i; refreshCrew(); });
      }
      team.append(row);
      slots.append(team);
    }
    auto.addEventListener("click", () => {
      /* 2026-12-25 현민 님 — 빈 점장 자리(경운기·밭일)는 있는데 넣을 수 있는 대기 점장이 0명이면
         바로 배치하지 않고 '점장 모집' 확인 팝업을 띄운다(닫기 → 그대로, 확인 → 점장 채용 화면). */
      const plan = api.autoAssignPlan ? api.autoAssignPlan() : null;
      if (plan && plan.openManagerSlots > 0 && plan.freeManagers === 0) {
        expanded = -1;
        refreshCrew();
        if (typeof api.promptNoManager === "function") api.promptNoManager();
        return;
      }
      const added = api.autoAssign();
      expanded = -1;
      refreshCrew();
      badge.textContent = added ? "텃밭 직원 " + added + "명 배치 완료" :
        api.readCrew().assigned.every(Boolean) ? "네 자리 모두 배치됐어" : "대기 중인 직원이 없어";
    });
    crew.append(header, slots, optionsBox, notice, note);
    scene.append(crew);

    function refreshCrew() {
      const data = api.readCrew();
      const {choices, assigned} = data;
      const staff = assigned.filter(Boolean).length;
      const sp = api.readSpeed ? api.readSpeed() : 1;
      /* 2026-12-26 현민 님 — 2장 s2-4 '조조의 합류' 마지막 조건(일하는 직원 1명 이상 두기)만 남았을 때
         이 화면의 대기 직원이 있으면 [직원 자동 배치] 버튼과 첫 빈 직원 칸(물주기·거름주기)을
         깜빡인다. 직원을 배치해 조건이 끝나면(또는 다른 화면이면) 바로 꺼진다. */
      const s24Step = (autoBtn && typeof api.s24StaffStep === "function") ? api.s24StaffStep() : "";
      const freeStaffNow = choices.filter(x => x.kind === "staff" && !assigned.includes(x.name)).length;
      const gp = gardenPulseState();
      const staffPulse = Boolean(autoBtn) && (s24Step === "garden" || gp.staffPulse) && data.canAuto && freeStaffNow > 0;
      const freeManagerNow = choices.filter(x => x.kind === "manager" && !assigned.includes(x.name)).length;
      const managerPulse = Boolean(autoBtn) && gp.managerPulse && !data.canAuto && freeManagerNow > 0;
      if (autoBtn) autoBtn.classList.toggle("is-quest-pulse", staffPulse || managerPulse);
      let emptyStaffSlot = -1;
      if (staffPulse) for (let i = 2; i < 4; i++) if (!assigned[i]) { emptyStaffSlot = i; break; }
      let emptyManagerSlot = -1;
      if (managerPulse) for (let i = 0; i < 2; i++) if (!assigned[i]) { emptyManagerSlot = i; break; }
      /* 2026-12-25 — 점장 2명이면 기본(×1), 직원 1명 ×1.125(+12.5%) · 직원 2명 ×1.25(+25%). */
      const speedText = v => "×" + String(Math.round(Number(v) * 1000) / 1000);
      count.textContent = staff + "/4명 · " + speedText(sp);
      note.textContent = "동네당 점장 2명(경운기·밭일) + 직원 2명(물주기·거름주기)을 둘 수 있어요. 점장 2명이면 자동 심기·수확이 켜지고, 직원이 있으면 최대 25% 빨라져요 (현재 "
        + speedText(sp) + " · 최대 ×1.25).";
      const enough = data.canAuto && beds.some(b => b.owned);
      /* 2026-12-26 현민 님 — 자동 심기도 씨앗값을 낸다. 돈이 모자라 멈춘 칸이 있으면 바로 알린다. */
      let auto = null;
      if (enough) auto = api.autoPlant ? api.autoPlant() : null;
      if (auto && auto.planted) {
        readPlots();
        refreshBeds();
      }
      const blocked = auto && auto.blockedCash ? auto.blockedCash : 0;
      const autoMissing = [0, 1].filter(idx => !assigned[idx]).length;
      const manualNow = !data.canAuto;
      const hasBed = beds.some(b => b.owned);
      /* 2026-12-26 현민 님 — 직원·점장이 한 명도 없는 구역은 안내 띠로
         “직원 없음 · 직접 씨 뿌리고 다 자라면 직접 수확해요”를 띄우고,
         점장은 있지만 모자라 자동이 꺼진 경우만 경고를 남긴다. */
      const hintText = !hasBed ? ""
        : staff === 0 ? "직원 없음 · 직접 씨 뿌리고 다 자라면 직접 수확해요"
        : manualNow ? "자동 농사 꺼짐(점장 " + autoMissing + "명 더 필요) · 직접 씨 뿌리고 다 자라면 직접 수확해요"
        : "";
      soloHint.textContent = hintText;
      soloHint.hidden = !hintText;
      notice.textContent = !enough
        ? (!hasBed ? places[region] + "에서 밭을 임대하거나 구매하세요."
          : staff === 0 ? "" : "자동 농사에 점장 " + autoMissing + "명이 더 필요해요.")
        : blocked ? "씨앗값이 모자라 자동 심기가 " + blocked + "칸 멈췄어요 — 현금 " + won(cashNow()) + " · 씨앗값은 심을 때마다 빠져요"
        : "";
      notice.hidden = !notice.textContent;
      crew.classList.toggle("is-short", Boolean(blocked) || (!enough && staff > 0));
      paintSoloAll();
      BEDS.forEach(bed => paintNext(bed.n - 1));
      if (cardBed && !mission) renderCard(cardBed);
      optionsBox.hidden = expanded < 0;
      candidates.replaceChildren();
      if (expanded >= 0) {
        const slot = expanded;
        const wantKind = slot < 2 ? "manager" : "staff";
        draw.textContent = wantKind === "manager" ? "점장 새로 뽑기" : "직원 새로 뽑기";
        draw.value = wantKind === "manager" ? "hire" : "staffHire";
        for (const p of [null, ...choices.filter(x => x.kind === wantKind && !assigned.includes(x.name))]) {
          const option = make("button", "gd-choice");
          option.type = "button";
          /* 2026-12-27 — 열린 목록에서 '미배치'(해제) 항목과 배치할 후보를 색으로 구분한다. */
          option.classList.add(p === null ? "is-clear" : "is-candidate");
          showFace(option, p);
          if (p && data.other.includes(p.name)) option.append(make("small", "", places[1 - region] + "에서 이동"));
          option.setAttribute("aria-pressed", String((p?.name || "") === assigned[slot]));
          option.addEventListener("click", () => {
            api.setSlot(slot, p?.name || "");
            expanded = -1;
            refreshCrew();
            selects[slot].focus({preventScroll: true});
          });
          candidates.append(option);
        }
      }
      selects.forEach((sel, i) => {
        const person = choices.find(x => x.name === assigned[i]);
        showFace(sel, person);
        if (sel.parentElement) sel.parentElement.classList.toggle("is-quest-pulse",
          (staffPulse && i === emptyStaffSlot) || (managerPulse && i === emptyManagerSlot));
        sel.append(make("span", "", expanded === i ? "▴" : "▾"));
        sel.setAttribute("aria-expanded", String(expanded === i));
        sel.setAttribute("aria-label", (i % 2 ? "밭일" : "경운기") + " 직원 선택 · " + (person?.name || "미배치"));
        if (i < 2) teams[0].assign(i, person);
      });
    }

    /* ---------- 첫 그리기 ---------- */
    readBeds();
    readPlots();
    refreshCells();
    refreshBeds();
    refreshCrew();
    refreshHarvest();

    /* ---------- 시간대 ---------- */
    const skyTimer = setInterval(() => {
      const k = skyNow();
      if (k !== world.dataset.sky) {
        world.dataset.sky = k;
        barSky.textContent = skyLabel(k);
        if (cardBed) cardSky.textContent = skyLabel(k) + " · 텃밭";
      }
    }, 60000);
    barSky.textContent = skyLabel(world.dataset.sky);

    /* ---------- 자라는 모습 ---------- */
    const growTimer = setInterval(() => {
      BEDS.forEach(bed => {
        const plot = plots[bed.n - 1];
        if (!plot || !beds[bed.n - 1].owned) return;
        const box = plantBoxes[bed.n - 1];
        const first = box.firstElementChild;
        const g = growthOf(plot, Date.now(), api.readSpeed());
        if (!g) return;
        if (!first || first.dataset.stage !== String(g.stage) || box.dataset.scale !== String(g.scale.toFixed(2))) {
          box.dataset.scale = String(g.scale.toFixed(2));
          drawBed(bed.n);
          chips[bed.n - 1].textContent = chipText(bed.n);
          chips[bed.n - 1].classList.toggle("is-ready", g.stage === 3);
          paintSolo(bed.n - 1);
        }
      });
    }, 10000);

    /* ---------- 직원 자동 수확 ---------- */
    const autoTimer = setInterval(() => {
      if (isManualRegion()) paintSoloAll();
      if (api.tendOther()) refreshHarvest();
      if (mission) return;
      const crewNow = api.readCrew();
      if (!crewNow.canAuto) return;
      /* 2026-12-26 현민 님 — 자동 심기가 씨앗값이 모자라 멈춰 있으면 이 화면에서도 바로 알린다. */
      let shortKey = "";
      for (let i = 0; i < beds.length; i++) {
        if (!beds[i].owned || plots[i]) continue;
        const key = nextSeedOf(i);
        const cost = seedCostOf(key);
        if (cost > 0 && cashNow() < cost) { shortKey = key; break; }
      }
      if (shortKey) {
        const text = "씨앗값이 모자라 자동 심기가 멈췄어요 — 현금 " + won(cashNow()) + " · 씨앗값은 심을 때마다 빠져요";
        if (notice.hidden || notice.textContent !== text) {
          notice.hidden = false;
          notice.textContent = text;
          crew.classList.add("is-short");
        }
      } else if (!notice.hidden && notice.textContent.indexOf("씨앗값이 모자라") === 0) {
        refreshCrew();
      }
      const ready = BEDS.find(bed => beds[bed.n - 1].owned && growthOf(plots[bed.n - 1], Date.now(), api.readSpeed())?.stage === 3);
      if (ready) startHarvest(ready, true);
    }, 1000);

    return () => {
      auto.remove();
      if (raf) cancelAnimationFrame(raf);
      if (ambientRaf) cancelAnimationFrame(ambientRaf);
      if (cardTimer) clearInterval(cardTimer);
      clearInterval(skyTimer);
      clearInterval(growTimer);
      clearInterval(autoTimer);
      if (nextDialog.open) nextDialog.close();
    };
  }

  return {mount, growthOf, isCrop: key => ORDER.includes(key), maxBeds: MAX_BEDS * 2,
    /* 2027-01-01 — 시장의 '내 보유 작물' 판매 패널이 읽는 작물 목록(키·이름·다 자란 그림). */
    crops: ORDER.map(key => ({key, name: CROPS[key].name, icon: cropSrc(key, 3)}))};
})();
