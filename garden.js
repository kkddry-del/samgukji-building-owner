"use strict";

/* ------------------------------------------------------------------
   호숫가 텃밭 — 3D 카툰 장면 (2026-12-09 현민 님)
   · 배경은 assets/garden/garden-bg.webp 한 장(1536×912 → 960×570 좌표계).
     잔디·흙길·호숫가·나무·울타리·밭 4구획의 나무 테두리가 모두 그림 안에 있다.
   · 밭 4구획의 흙 자리(BEDS[].quad)는 그 그림에서 잰 좌표다. 작물은 그 안에만 선다.
   · 캐릭터는 지금처럼 api.playerMarkup(SVG)·assets/sd/*.webp(SD)을 그대로 쓴다.
   · 시간대(새벽·낮·저녁·밤)는 ambient.js와 같은 서울 시각 규칙(18~6시 = 밤)을
     그대로 쓰고, 낮 안에서만 빛을 나눈다 — stage[data-sky].
   · 작물 6종 × 성장 3단계는 assets/garden/crop-*-s*.webp.
   ------------------------------------------------------------------ */

window.SGBGarden = (() => {
  const W = 960, H = 570, PATH_X = 480, PATH_Y = 304;

  /* 밭 4구획 — 그림에서 잰 흙 영역. [뒤왼, 뒤오른, 앞오른, 앞왼]
     walk: 그 밭 앞에 서는 자리(흙길·잔디) · spot: 경운기가 밭 옆 길에 붙는 자리 */
  const BEDS = [
    {n: 1, quad: [[167, 197], [392, 190], [398, 275], [163, 282]], walk: [250, 318], spot: [430, 258]},
    {n: 2, quad: [[545, 205], [775, 189], [787, 259], [552, 278]], walk: [660, 316], spot: [532, 256]},
    {n: 3, quad: [[125, 331], [374, 322], [382, 481], [111, 490]], walk: [248, 534], spot: [426, 452]},
    {n: 4, quad: [[554, 325], [814, 312], [823, 495], [557, 504]], walk: [680, 534], spot: [534, 450]},
  ];

  /* 작물 6종 — min(실제 경과 분) · h(다 자랐을 때 화면 높이 px) · units(수확 → 창고 채소·과일) */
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

  /* ---------- 뽑아 둔 비서 — business.secretary에 앉힌 그 비서 ----------
     현민 님 2026-12-12: "텃밭에도 비서 같이 따라가게 해주고."
     시장(market.js)·사무실·매장(interior.js)과 같은 저장 형태({name, kind:"general"|"normal", sprite})와
     같은 그림(장수는 assets/sd/{이름}.webp, 일반인은 그 스프라이트)을 그대로 쓴다.
     비서가 없으면 null → 텃밭에는 지금과 똑같이 사장 혼자 다닌다. */
  function characterOf(name) {
    if (typeof CHARACTERS === "undefined" || !Array.isArray(CHARACTERS)) return null;
    return CHARACTERS.find(entry => entry && entry.name === name) || null;
  }

  /* 일반인 비서의 그림 — 저장된 sprite가 없을 때 이름으로 후보 풀에서 찾는다 */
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

  /* 밭 안의 한 지점 — t: 뒤(0)→앞(1), u: 왼(0)→오른(1) */
  function onQuad(quad, t, u) {
    const [a, b, c, d] = quad;
    const back = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const front = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u];
    return [back[0] + (front[0] - back[0]) * t, back[1] + (front[1] - back[1]) * t];
  }
  const PLANT_ROWS = [{t: 0.36, u: [0.18, 0.5, 0.82]}, {t: 0.74, u: [0.18, 0.5, 0.82]}];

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
  function growthOf(plot, now) {
    const crop = plot && CROPS[plot.crop];
    if (!crop) return null;
    const ms = crop.min * 60000;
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

  function mount(root, api) {
    const stage = make("div", "gd-stage");
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", "호숫가 텃밭. 밭을 누르면 심을 작물을 고를 수 있고, 왼쪽 아래 나무통을 누르면 지금 가진 작물을 볼 수 있어요.");
    stage.dataset.sky = skyNow();

    const bg = make("img", "gd-bg");
    bg.src = "assets/garden/garden-bg.webp";
    bg.alt = "";
    bg.decoding = "async";
    const tint = make("div", "gd-tint");
    tint.setAttribute("aria-hidden", "true");
    const lamps = make("div", "gd-lamps");
    lamps.setAttribute("aria-hidden", "true");
    const glow = make("div", "gd-glow");
    glow.setAttribute("aria-hidden", "true");
    stage.append(bg, tint, lamps, glow);
    const hud = make("div", "gd-hud");
    hud.append(make("b", "", "호숫가 텃밭"), make("small", "", "도심 속 네 구획"));
    stage.append(hud);

    const place = (n, x, y) => {
      n.style.left = x / W * 100 + "%";
      n.style.top = y / H * 100 + "%";
    };

    /* ---------- 밭 4구획 ---------- */
    const bedButtons = [], bedChips = [], plantBoxes = [];
    for (const bed of BEDS) {
      const xs = bed.quad.map(p => p[0]), ys = bed.quad.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);

      const plants = make("div", "gd-plants");
      plants.setAttribute("aria-hidden", "true");
      plantBoxes.push(plants);
      stage.append(plants);

      const btn = make("button", "gd-bed");
      btn.type = "button";
      btn.style.left = (x0 / W) * 100 + "%";
      btn.style.top = (y0 / H) * 100 + "%";
      btn.style.width = ((x1 - x0) / W) * 100 + "%";
      btn.style.height = ((y1 - y0) / H) * 100 + "%";
      btn.style.clipPath = "polygon(" + bed.quad.map(([x, y]) =>
        ((x - x0) / (x1 - x0) * 100).toFixed(1) + "% " + ((y - y0) / (y1 - y0) * 100).toFixed(1) + "%").join(",") + ")";
      btn.dataset.plot = String(bed.n);
      stage.append(btn);
      bedButtons.push(btn);

      const chip = make("span", "gd-chip");
      chip.style.left = ((x0 + x1) / 2 / W) * 100 + "%";
      chip.style.top = (y1 / H) * 100 + "%";
      stage.append(chip);
      bedChips.push(chip);
    }

    /* ---------- 플레이어 ---------- */
    const player = make("div", "gd-actor gd-player");
    const feet = make("div", "gd-feet"), art = make("div", "gd-art");
    art.innerHTML = api.playerMarkup || '<span class="gd-avatar-fallback">나</span>';
    player.append(feet, art);
    stage.append(player);

    /* ---------- 뽑은 비서 동행 ----------
       시장(market.js)과 같은 규칙을 960×570 무대에 맞춘 값.
       · 늘 사장의 왼쪽 곁, 한박자(시간상수 0.28초 ≈ 자리 잡기 0.8초) 늦게 따라온다.
       · 걷는 동안 간격을 조금 더 벌리고, 사장 몸 앞(오른쪽)으로는 나가지 않는다.
       · 사장(5)보다 한 겹 뒤(z 4) — 밭일 직원·경운기와 같은 겹이라, 겹칠 때는 그쪽이 앞에 선다.
       · 비서가 없으면 이 블록을 통째로 건너뛰어 지금과 똑같이 사장 혼자 다닌다. */
    const SEC_BEAT = 0.28;     /* 한박자 — 사장 걸음을 따라붙는 시간상수(초) */
    const SEC_GAP = 66;        /* 멈춰 있을 때 사장 중심에서 왼쪽으로 이만큼(디자인 px) */
    const SEC_GAP_SWING = 26;  /* 빨리 걸을수록 더 벌린다 */
    const SEC_GAP_MIN = 56;    /* 좁은 구간에서도 이만큼은 띄운다 */
    const SEC_GAP_MAX = 96;    /* 방향을 바꿔도 이보다 멀어지지 않게 */
    const SEC_SPEED = 430;     /* 비서 걸음 — 사장(330)보다 조금 빨라 한박자 뒤에 자리로 돌아온다 */
    const SEC_EDGE = 76;       /* 무대 왼쪽 끝 — 비서 몸과 이름표가 잘리지 않게(반폭 약 30 · 이름표 반폭 약 68) */
    const SEC_TOP = 190;       /* 무대 위아래로도 밖으로 나가지 않게 */
    const SEC_BOTTOM = 560;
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
      /* 그림 파일이 없으면 이름표만 떠 있는 빈 사람을 남기지 않고 동행을 접는다 */
      secImg.addEventListener("error", () => { secEl.hidden = true; secState = null; });
      const secTag = make("span", "gd-sec-name");
      secTag.append(make("i", "gd-sec-dot"), document.createTextNode("비서 · " + secretary.name));
      secFlip.append(make("span", "gd-feet"), secImg);
      secEl.append(secFlip, secTag);
      stage.append(secEl);
      /* 사장은 늘 무대 아래쪽 길 가운데(PATH_X, 548)에서 시작한다 — 그 왼쪽 곁에 세워 둔다 */
      const startX = Math.max(SEC_EDGE, PATH_X - SEC_GAP);
      secState = {
        x: startX, y: 548,
        lagX: PATH_X, lagY: 548, prevX: PATH_X, prevY: 548,
        smoothVX: 0, smoothVY: 0, facing: 1,
      };
      secEl.style.left = (startX / W * 100).toFixed(3) + "%";
      secEl.style.top = (548 / H * 100).toFixed(3) + "%";
    }

    /* 비서 한 걸음 — 사장의 왼쪽 곁 자리로 따라간다.
       lagX·lagY: 사장 위치를 한박자 늦게 따라가는 목표점 → 방향을 바꾸거나 멈추면
       한 템포 뒤에 왼쪽 자리로 돌아온다. 텃밭은 세로길도 있어 x·y를 함께 따라간다. */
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
      secEl.style.left = (secState.x / W * 100).toFixed(3) + "%";
      secEl.style.top = (secState.y / H * 100).toFixed(3) + "%";
      secEl.classList.toggle("is-walk", walking);
      secEl.classList.toggle("is-left", secState.facing < 0);
    }

    /* ---------- 경운기(3D 카툰 스프라이트) + 운전자 + 마차 적재물 ---------- */
    const tractor = make("div", "gd-tractor");
    tractor.setAttribute("aria-hidden", "true");
    const rig = make("span", "gd-tractor-rig");
    const tractorImg = make("img", "gd-tractor-img");
    tractorImg.src = "assets/garden/tractor.webp";
    tractorImg.alt = "";
    /* 마차 적재함에 쌓이는 수확물 — 수확 미션에서 밭에 도착할 때 채운다 */
    const cartLoad = make("span", "gd-cart-load");
    const cartPieces = [0, 1, 2, 3].map(() => {
      const im = make("img");
      im.alt = "";
      im.hidden = true;
      cartLoad.append(im);
      return im;
    });
    /* 운전자는 트랙터 그림보다 앞에, 좌석·차체 그림 두 장은 그 위에 겹쳐 하반신과
       적재물 아래쪽을 가린다 — 트랙터.webp에서 같은 자리 픽셀을 그대로 다시 그리는 방식 */
    const driver = make("img", "gd-driver-img");
    driver.alt = "";
    const cartMask = make("img", "gd-cart-mask");
    cartMask.src = tractorImg.src; cartMask.alt = "";
    const seatMask = make("img", "gd-seat-mask");
    seatMask.src = tractorImg.src; seatMask.alt = "";
    const driverName = make("span", "gd-driver-name");
    rig.append(tractorImg, cartLoad, driver, cartMask, seatMask);
    tractor.append(rig, driverName);
    stage.append(tractor);

    /* ---------- 밭일 직원 ---------- */
    const toolMarkup = [
      '<svg viewBox="0 0 32 26"><path fill="none" stroke="#285355" stroke-width="2.5" d="M9 13Q8 3 18 4q6 0 6 8M24 15l6-5"/><path d="M10 12h13l2 10H8Z" fill="#68a5a2" stroke="#285355" stroke-width="1.6"/><path d="m24 15 5-8 2 1-4 9" fill="#9cc3ae" stroke="#285355" stroke-width="1.4"/><path d="M28 7h4" stroke="#285355" stroke-width="2"/></svg>',
      '<svg viewBox="0 0 32 29"><path d="M7 25 24 5" stroke="#65422b" stroke-width="4" stroke-linecap="round"/><path d="M7 25 24 5" stroke="#d5a05f" stroke-width="2" stroke-linecap="round"/><path d="m19 4 9-2 3 5-9 2Z" fill="#99a9aa" stroke="#435459" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    ];
    const cartMarkup = '<svg viewBox="0 0 60 40"><path d="m17 24-14-6m16 11L3 22" stroke="#654831" stroke-width="2.7" stroke-linecap="round"/><path d="M14 14h42l-5 18H20Z" fill="#bd8753" stroke="#654831" stroke-width="2"/><path d="M20 22h31m-27 5h25" stroke="#e9ad68" stroke-width="1.4"/><path d="M20 14c-1-10 7-12 14-3 3-9 12-9 18 3" fill="#77a957" stroke="#516e44" stroke-width="1.6"/><circle cx="30" cy="14" r="4" fill="#e7934f"/><circle cx="43" cy="13" r="3.5" fill="#df734d"/><circle cx="41" cy="32" r="6" fill="#524936"/><circle cx="41" cy="32" r="2.2" fill="#d4ab6e"/></svg>';
    const fieldActor = make("div", "gd-actor gd-worker");
    const figure = make("span", "gd-worker-figure");
    const tool = make("span", "gd-worker-tool");
    const cart = make("span", "gd-worker-cart");
    const workerImg = make("img", "gd-worker-img");
    workerImg.alt = "";
    tool.setAttribute("aria-hidden", "true");
    cart.setAttribute("aria-hidden", "true");
    cart.innerHTML = cartMarkup;
    figure.append(workerImg, tool, cart, make("i", "gd-work-fx"));
    const fieldName = make("span", "gd-worker-name");
    fieldActor.append(make("div", "gd-feet"), figure, fieldName);
    fieldActor.hidden = true;
    stage.append(fieldActor);

    /* ---------- 도착 표시·말풍선·수확 숫자 ---------- */
    /* 처음 한 줄에 나무통도 알려 준다 — 누르면 가진 작물 창이 뜬다(2026-12-15) */
    const badge = make("div", "gd-feedback", "밭을 눌러 다가가 봐 · 왼쪽 아래 나무통을 누르면 가진 작물이 보여");
    badge.setAttribute("aria-live", "polite");
    /* 장면 바로 아래: 지금까지 수확한 작물 띠 — business.gardenHarvest를 그대로 보여 준다 */
    const harvestStrip = make("div", "gd-harvest-strip");
    const harvestTitle = make("span", "gd-harvest-title", "수확한 작물");
    const harvestList = make("span", "gd-harvest-list");
    harvestStrip.append(harvestTitle, harvestList);
    harvestStrip.hidden = typeof api.readHarvest !== "function";
    let harvestNewTimer = 0;
    function refreshHarvest(highlightKey) {
      if (typeof api.readHarvest !== "function") { harvestStrip.hidden = true; return; }
      let got = null;
      try { got = api.readHarvest(); } catch { got = null; }
      const entries = Object.entries(got && typeof got === "object" ? got : {})
        .filter(([key, n]) => CROPS[key] && Number(n) > 0);
      harvestList.replaceChildren();
      if (!entries.length) {
        harvestList.append(make("span", "gd-harvest-empty", "아직 수확한 작물이 없어"));
        return;
      }
      for (const [key, n] of entries) {
        const item = make("span", "gd-harvest-item");
        const img = make("img");
        img.src = cropSrc(key, 3); img.alt = "";
        item.append(img, make("span", "", CROPS[key].name), make("b", "", String(Math.floor(Number(n)))));
        if (key === highlightKey) item.classList.add("is-new");
        harvestList.append(item);
      }
      if (harvestNewTimer) clearTimeout(harvestNewTimer);
      if (highlightKey) harvestNewTimer = setTimeout(() => {
        harvestList.querySelectorAll(".is-new").forEach(el => el.classList.remove("is-new"));
        harvestNewTimer = 0;
      }, 1700);
      /* 보유 작물 창을 열어 둔 채 수확했으면 숫자를 그 자리에서 갱신한다 */
      if (cropOpen) renderCropSheet();
    }
    const cursor = make("div", "gd-destination");
    cursor.hidden = true;
    stage.insertBefore(cursor, player);
    const floats = make("div", "gd-floats");
    floats.setAttribute("aria-hidden", "true");
    stage.append(floats);

    /* ---------- 좌측 아래 나무 상자 ----------
       배경 그림(garden-bg.webp)에 이미 그려진 나무 상자와 같은 자리에 겹쳐 두고,
       그 위에 수확물 아이콘만 얹어 '상자 안에 쌓인' 것처럼 보이게 한다. */
    const crate = make("div", "gd-crate");
    crate.setAttribute("aria-hidden", "true");
    const cratePile = make("div", "gd-crate-pile");
    const crateHeap = make("div", "gd-crate-heap");
    const crateCount = make("span", "gd-crate-count");
    crateCount.hidden = true;
    const cratePuff = make("i", "gd-crate-puff");
    crate.append(cratePile, crateHeap, crateCount, cratePuff);
    stage.append(crate);

    /* ---------- 나무통을 누르면 보유 작물 창 (2026-12-15 현민 님) ----------
       "그 나무통 안에 있는 작물을 누르면 내가 가지고 있는 현재 작물들이 보이게 해줘. 창으로 뜨게."
       · 상자 그림은 그대로 두고 같은 자리에 투명한 버튼을 얹어 누를 수 있게 한다.
       · 창은 무대 안이 아니라 화면 가운데 모달(<dialog>)로 띄운다 — 텃밭 무대는 390에서
         204px뿐이라 작물 6칸을 담으면 잘린다. 초반 가이드(guide.js)와 같은 방식이라
         패널 위에 겹쳐 뜨고, Esc·바깥 누르기·✕로 닫힌다.
       · 숫자는 business.gardenHarvest(작물별 보유량 — 수확할 때마다 늘고 명물 제작에 쓰인다)를
         그대로 읽는다. */
    const crateHit = make("button", "gd-crate-hit");
    crateHit.type = "button";
    crateHit.dataset.crate = "1";
    crateHit.setAttribute("aria-label", "나무통 · 내가 가진 작물 보기");
    stage.append(crateHit);

    const cropDialog = make("dialog", "gd-crop-dialog");
    cropDialog.setAttribute("aria-labelledby", "gdCropName");
    const cropHead = make("div", "gd-crop-head");
    const cropClose = make("button", "gd-crop-close", "✕");
    cropClose.type = "button";
    cropClose.setAttribute("aria-label", "닫기");
    const cropTitle = make("b", "", "보유 작물");
    cropTitle.id = "gdCropName";
    cropHead.append(cropTitle, make("small", "gd-crop-sub", "식자재 창고 · 채소·과일"), cropClose);
    const cropGrid = make("div", "gd-crop-grid");
    const cropFoot = make("p", "gd-crop-foot");
    cropDialog.append(cropHead, cropGrid, cropFoot);
    document.body.append(cropDialog);
    let cropOpen = false;

    /* 보유량 — api.readHarvest()가 business.gardenHarvest에서 0보다 큰 값만 돌려준다 */
    function readStock() {
      if (typeof api.readHarvest !== "function") return {};
      let got = null;
      try { got = api.readHarvest(); } catch { got = null; }
      return got && typeof got === "object" ? got : {};
    }

    function renderCropSheet() {
      const got = readStock();
      let total = 0, kinds = 0;
      cropGrid.replaceChildren();
      for (const key of ORDER) {
        const n = Math.max(0, Math.floor(Number(got[key]) || 0));
        total += n;
        if (n > 0) kinds++;
        const cell = make("div", "gd-crop-cell");
        cell.dataset.crop = key;
        if (!n) cell.classList.add("is-empty");
        const img = make("img");
        img.src = cropSrc(key, 3);
        img.alt = "";
        img.decoding = "async";
        const num = make("span", "gd-crop-num");
        num.append(make("b", "", String(n)), make("small", "", "개"));
        cell.append(img, make("span", "gd-crop-name", CROPS[key].name), num);
        cropGrid.append(cell);
      }
      cropFoot.replaceChildren(
        make("b", "", total ? kinds + "종 · 모두 " + total + "개" : "아직 가진 작물이 없어"),
        make("small", "", total
          ? "수확할 때마다 나무통에 쌓이고, 식자재 창고(채소·과일)에도 함께 들어가요"
          : "밭을 눌러 작물을 심고 수확해 봐"));
    }

    function openCropSheet() {
      closeCard();
      renderCropSheet();
      cropOpen = true;
      if (typeof cropDialog.showModal === "function") {
        if (!cropDialog.open) cropDialog.showModal();
      } else cropDialog.setAttribute("open", "");
      cropClose.focus({preventScroll: true});
    }
    function hideCropSheet(refocus) {
      cropOpen = false;
      if (cropDialog.open) cropDialog.close();
      if (refocus) crateHit.focus({preventScroll: true});
    }
    crateHit.addEventListener("click", e => { e.stopPropagation(); openCropSheet(); });
    cropClose.addEventListener("click", () => hideCropSheet(true));
    /* 바깥(backdrop) 누르기 — native dialog는 바깥 클릭이 dialog 자신으로 온다 */
    cropDialog.addEventListener("click", e => { if (e.target === cropDialog) hideCropSheet(true); });
    cropDialog.addEventListener("cancel", e => { e.preventDefault(); hideCropSheet(true); });
    cropDialog.addEventListener("close", () => { cropOpen = false; });

    /* ---------- 밭일 직원 순찰 ---------- */
    /* 새 배경의 흙길: 가로길 y≈305, 세로길 x≈480 — 밭 위를 걷지 않게 길만 따라간다. */
    const route = [
      {x: 186, y: 308, wait: 2200, task: "water"},
      {x: 762, y: 306, wait: 2000, task: "hoe"},
      {x: 484, y: 372, wait: 900, task: "cart"},
      {x: 484, y: 524, wait: 1200, task: "cart"},
    ];
    const pacing = route.map((p, i) => {
      const next = route[(i + 1) % route.length];
      return {...p, next, walk: Math.max(420, Math.hypot(p.x - next.x, p.y - next.y) / (p.task === "cart" ? 116 : 160) * 1000)};
    });
    const cycle = pacing.reduce((sum, p) => sum + p.wait + p.walk, 0);
    let ambientRaf = 0, ambientOrigin = 0;
    let pos = [PATH_X, 548], target = pos, queue = [], last = 0, raf = 0, goalLabel = "";
    let arrive = null;
    let assignedDriver = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- 경운기 순찰 ---------- */
    let patrolOrigin = 0;
    let tractorX = -90, tractorY = 566;
    let tractorRev = false, turnTimer = 0;
    let driving = false;
    /* 이동 중 미세한 보빙 — 차체 전체(운전자·적재물)가 같이 움직인다 */
    function setDriving(on) {
      if (driving === on) return;
      driving = on;
      tractor.classList.toggle("is-driving", on);
    }
    /* 방향을 바꿀 때 — 짧게 접혔다 펴지는 한 번의 회전 */
    function pulseTurn() {
      if (reduced) return;
      tractor.classList.add("is-turning");
      clearTimeout(turnTimer);
      turnTimer = setTimeout(() => tractor.classList.remove("is-turning"), 280);
    }
    /* 순찰은 왼쪽 아래 상자 앞(PATROL_X0)에서 돌아 나간다 — 상자를 가리지 않게 */
    function patrolAt(elapsed) {
      const c = elapsed % PATROL_CYCLE, n = Math.floor(elapsed / PATROL_CYCLE);
      if (c > PATROL_DRIVE) return null;
      const q = c / PATROL_DRIVE, rev = n % 2 === 1, span = W + 90 - PATROL_X0;
      return {x: rev ? W + 90 - q * span : PATROL_X0 + q * span, rev: rev};
    }

    /* ---------- 수확 연출 ----------
       수확을 누르면 ① 경운기와 밭일 직원이 밭으로 가 ② 밭에서 거둬 마차 적재함에 싣고
       ③ 왼쪽 아래 나무 상자로 옮겨 부어 ④ 상자 안에 차곡차곡 쌓인다. (2026-12-12 현민 님) */
    let mission = null;
    function bedByN(n) { return BEDS[n - 1]; }

    /* 좌측 아래 상자 — 그림에서 잰 좌표(960×570). .gd-crate CSS가 같은 자리에 놓인다. */
    const BOX_MAX = 10;            /* 시각적으로 담는 아이콘 수 — 넘으면 오른쪽 배지로 */
    const BOX_MOUTH = [88, 508];   /* 상자 입구 한가운데 — 부은 수확물이 떨어지는 자리 */
    const BOX_SPOT = [300, 548];   /* 경운기가 상자 오른쪽에 서는 자리 */
    const BOX_HELPER = [196, 556]; /* 직원이 상자 옆에서 같이 붓는 자리 */
    const WORKER_HOME = [484, 524]; /* 부은 뒤 직원이 돌아가 순찰을 잇는 아래쪽 길 */
    const PATROL_CYCLE = 13000, PATROL_DRIVE = 9800, PATROL_X0 = 250;
    const boxIcons = [];           /* 상자에 담긴 작물 키(최대 BOX_MAX개) */
    let boxTotal = 0;              /* 수확 누계(개) — 배지는 이 수 */

    const sumDur = list => list.reduce((s, leg) => s + leg.dur, 0);

    /* 상자 그리기 — 처음 5개는 입구 안쪽(앞벽에 잘림), 나머지는 입구 위로 수북이 */
    function paintCrate(fresh, delay) {
      cratePile.replaceChildren();
      crateHeap.replaceChildren();
      boxIcons.forEach((key, i) => {
        const im = make("img", "gd-crate-crop");
        im.src = cropSrc(key, 3);
        im.alt = "";
        const at = fresh ? fresh.indexOf(i) : -1;
        if (at >= 0) {
          im.classList.add("is-new");
          im.style.animationDelay = ((delay || 0) + at * 90) + "ms";
        }
        (i < 5 ? cratePile : crateHeap).append(im);
      });
      crateCount.hidden = boxTotal <= BOX_MAX;
      crateCount.textContent = boxTotal > BOX_MAX ? "×" + boxTotal : "";
    }

    /* 수확물을 상자에 담는다 — units개만큼(최대 5개) 아이콘을 늘린다 */
    function fillBox(cropKey, units, delay) {
      const add = Math.max(1, Math.min(5, Math.floor(Number(units) || 1)));
      boxTotal += add;
      const fresh = [];
      for (let i = 0; i < add && boxIcons.length < BOX_MAX; i++) {
        fresh.push(boxIcons.length);
        boxIcons.push(cropKey);
      }
      paintCrate(fresh, delay);
    }

    /* 저장된 gardenHarvest(작물별 수확 누계)만큼 상자를 채워 둔 채로 다시 연다 */
    function restoreCrate() {
      const got = typeof api.readHarvest === "function" ? api.readHarvest() : {};
      boxIcons.length = 0;
      boxTotal = 0;
      for (const [key, n] of Object.entries(got && typeof got === "object" ? got : {})) {
        if (!CROPS[key]) continue;
        const c = Math.max(0, Math.floor(Number(n) || 0));
        boxTotal += c;
        for (let i = 0; i < c && boxIcons.length < BOX_MAX; i++) boxIcons.push(key);
      }
      paintCrate();
    }

    /* 적재함(또는 밭)에서 상자로 수확물이 날아간다 */
    function flyToCrate(from, icon, delay) {
      if (reduced) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const el = make("img", "gd-fly");
      el.src = icon;
      el.alt = "";
      el.style.left = from[0] / W * 100 + "%";
      el.style.top = from[1] / H * 100 + "%";
      el.style.setProperty("--dx", ((BOX_MOUTH[0] - from[0]) / W * rect.width).toFixed(1) + "px");
      el.style.setProperty("--dy", ((BOX_MOUTH[1] - from[1]) / H * rect.height).toFixed(1) + "px");
      el.style.animationDelay = (delay || 0) + "ms";
      floats.append(el);
      setTimeout(() => el.remove(), 780 + (delay || 0));
    }

    function puffCrate() {
      if (reduced) return;
      cratePuff.classList.remove("is-puff");
      void cratePuff.offsetWidth;
      cratePuff.classList.add("is-puff");
    }

    /* 마차의 수확물 — 밭에 도착한 순간(적재 시점)에 올리고, 상자에 부으면 비운다 */
    function loadCart(m) {
      const show = Math.min(4, Math.max(2, (Number(m.units) || 1) + 1));
      cartPieces.forEach((im, i) => {
        im.src = m.icon;
        im.hidden = i >= show;
      });
      cartLoad.classList.remove("is-dumping");
      cartLoad.classList.add("is-loaded");
    }
    function unloadCart() {
      if (!cartLoad.classList.contains("is-loaded")) return;
      cartLoad.classList.remove("is-loaded");
      cartLoad.classList.add("is-dumping");
      setTimeout(() => {
        cartLoad.classList.remove("is-dumping");
        cartPieces.forEach(im => { im.hidden = true; });
      }, 360);
    }

    function cutNow(m) {
      m.cut = true;
      const bed = m.bed;
      clearBed(bed.n);
      pileFloat(bed, "+" + m.units + " 채소·과일");
      bedButtons[bed.n - 1].classList.add("is-picked");
      setTimeout(() => bedButtons[bed.n - 1].classList.remove("is-picked"), 900);
    }

    /* 흙길(가로 y≈304, 세로 x≈480)만 따라가는 이동 경로 */
    function legs(from, to) {
      const list = [];
      let cur = {x: from.x, y: from.y};
      const push = pt => {
        const d = Math.hypot(pt.x - cur.x, pt.y - cur.y);
        if (d < 4) return;
        list.push({from: {x: cur.x, y: cur.y}, to: {x: pt.x, y: pt.y}, dur: Math.max(260, d / 0.32)});
        cur = pt;
      };
      push({x: PATH_X, y: cur.y});
      push({x: PATH_X, y: to.y});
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

    let workerX = route[0].x, workerY = route[0].y;
    function placeTractor(x, y, rev) {
      tractorX = x; tractorY = y;
      tractor.hidden = false;
      tractor.classList.remove("is-off");
      place(tractor, x, y);
      if (rev !== tractorRev) { tractorRev = rev; pulseTurn(); }
      tractor.style.setProperty("--flip", rev ? -1 : 1);
    }
    function placeWorker(x, y, opts) {
      const o = opts || {};
      workerX = x; workerY = y;
      place(fieldActor, x, y);
      fieldActor.dataset.phase = o.moving ? "walk" : "work";
      fieldActor.classList.toggle("is-left", Boolean(o.left));
      const task = o.task || "hoe";
      if (fieldActor.dataset.task !== task) {
        fieldActor.dataset.task = task;
        tool.innerHTML = toolMarkup[task === "water" ? 0 : 1];
        tool.hidden = false;
        cart.hidden = true;
      }
    }
    /* 수확이 끝난 직원이 서 있는 자리에서 순찰을 이어 가게 시각을 맞춘다 */
    function syncWorkerPatrol(now) {
      if (fieldActor.hidden) return;
      let acc = 0, bestAt = 0, bd = Infinity;
      for (const p of pacing) {
        const d = Math.hypot(p.x - workerX, p.y - workerY);
        if (d < bd) { bd = d; bestAt = acc; }
        acc += p.wait + p.walk;
      }
      ambientOrigin = now - bestAt;
    }

    function startHarvest(bed, automatic = false) {
      if (mission) return;
      const idx = bed.n - 1;
      const plot = plots[idx];
      if (!plot) return;
      const g = growthOf(plot, Date.now());
      if (!g || g.stage < 3) return;
      const result = api.harvestPlot ? api.harvestPlot(idx, g.crop.units, automatic) : null;
      if (!result || !result.ok) {
        badge.textContent = "지금은 수확할 수 없어";
        return;
      }
      plots[idx] = null;
      const hasDriver = Boolean(assignedDriver);
      const hasHelper = !fieldActor.hidden;
      const scene = {
        bed: bed, nextCrop: CROPS[result.nextCrop]?.name, repeat: result.repeat, units: result.units, crop: g.crop.name, cropKey: plot.crop,
        icon: cropSrc(plot.crop, 3), driver: hasDriver, helper: hasHelper,
        cut: false, loaded: false, dumped: false,
      };

      /* 움직임 줄이기 — 연출 없이 바로 거둬 상자에 담는다 */
      if (reduced) {
        completeHarvest(scene, performance.now());
        return;
      }

      const tractorLegs = hasDriver ? legs({x: tractorX, y: tractorY}, {x: bed.spot[0], y: bed.spot[1]}) : [];
      const boxLegs = hasDriver ? legs({x: bed.spot[0], y: bed.spot[1]}, {x: BOX_SPOT[0], y: BOX_SPOT[1]}) : [];
      const leaveLegs = hasDriver ? legs({x: BOX_SPOT[0], y: BOX_SPOT[1]}, {x: W + 150, y: 566}) : [];
      /* 직원은 밭 앞자리에 서서 같이 거두고, 이어 상자 옆으로 걸어간다 */
      const bedHelper = [bed.walk[0], bed.walk[1]];
      const helperLegs = hasHelper ? legs({x: workerX, y: workerY}, {x: bedHelper[0], y: bedHelper[1]}) : [];
      const helperBoxLegs = hasHelper ? legs({x: bedHelper[0], y: bedHelper[1]}, {x: BOX_HELPER[0], y: BOX_HELPER[1]}) : [];
      /* 상자에 다 부은 뒤에는 순찰 길(아래쪽 길)로 돌아간다 — 순찰이 튀지 않게 */
      const helperBackLegs = hasHelper ? legs({x: BOX_HELPER[0], y: BOX_HELPER[1]}, {x: WORKER_HOME[0], y: WORKER_HOME[1]}) : [];

      const travel = Math.max(sumDur(tractorLegs), sumDur(helperLegs));
      const backDur = sumDur(helperBackLegs);
      Object.assign(scene, {
        since: performance.now(),
        travel: travel,
        work: hasDriver ? 1300 : (hasHelper ? 1000 : 480),
        toBox: Math.max(sumDur(boxLegs), sumDur(helperBoxLegs)),
        dump: 760,
        leave: hasDriver ? 1150 : backDur,
        cutAt: (hasDriver || hasHelper) ? travel + 420 : 260,
        tractorLegs: tractorLegs, boxLegs: boxLegs, leaveLegs: leaveLegs,
        helperLegs: helperLegs, helperBoxLegs: helperBoxLegs, helperBackLegs: helperBackLegs,
        bedHelper: bedHelper,
      });
      mission = scene;

      tractor.classList.add("is-mission");
      bedChips[bed.n - 1].classList.add("is-mission");
      badge.textContent = hasDriver
        ? (hasHelper ? "경운기와 직원이 " : "경운기가 ") + g.crop.name + "를 거둬 상자에 담으러 가요"
        : (hasHelper ? "직원이 " + g.crop.name + "를 거둬 상자에 담으러 가요" : "직접 " + g.crop.name + "를 거뒬어요");
      if (cardSlot && cardSlot.bed === bed) renderCard(cardSlot);
    }

    /* 밭에서 거둔 수확물을 상자에 붓는다 — 마차를 비우고 상자에 쌓는다 */
    function dumpIntoBox(m) {
      if (m.dumped) return;
      m.dumped = true;
      unloadCart();
      puffCrate();
      /* 날아가는 시작점 — 적재함이 있으면 마차 자리, 없으면 밭 앞자리 */
      const from = m.driver ? [BOX_SPOT[0] - 56, BOX_SPOT[1] - 44] : [m.bed.walk[0], m.bed.walk[1]];
      const n = Math.max(1, Math.min(5, Math.floor(Number(m.units) || 1)));
      for (let i = 0; i < n; i++) flyToCrate(from, m.icon, 60 + i * 80);
      fillBox(m.cropKey, m.units, 340 + n * 80);
    }

    /* 수확 마무리 — 창고·밭·띠·카드 갱신 */
    function completeHarvest(m, now) {
      if (!m.cut) cutNow(m);
      if (!m.dumped) dumpIntoBox(m);
      tractor.classList.remove("is-mission", "is-working");
      setDriving(false);
      bedChips[m.bed.n - 1].classList.remove("is-mission");
      if (m.driver) {
        /* 지금 자리에서 순찰을 이어 가게 시각을 맞춘다(오른쪽으로 나가면 오른쪽부터 다시 온다) */
        patrolOrigin = now - clamp((tractorX - PATROL_X0) / (W + 90 - PATROL_X0), 0, 1) * PATROL_DRIVE;
      }
      tractor.hidden = !assignedDriver;
      if (m.helper) syncWorkerPatrol(now);
      badge.textContent = m.crop + " " + m.units + "개를 거둬 상자에 담았어 — 식자재 창고에 넣었어";
      readPlots();
      if (m.repeat) badge.textContent = m.crop + " " + m.units + "개 수확 · " + m.nextCrop + " 심기 완료";
      if (cardSlot && cardSlot.bed === m.bed) renderCard(cardSlot);
      refreshBeds();
      refreshHarvest(m.cropKey);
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
      const t1 = m.travel, t2 = t1 + m.work, t3 = t2 + m.toBox, t4 = t3 + m.dump, t5 = t4 + m.leave;

      if (!m.cut && el >= m.cutAt) cutNow(m);

      if (m.driver) {
        if (el < t1) {
          const p = atLegs(m.tractorLegs, el);
          setDriving(true);
          if (p) placeTractor(p.x, p.y, p.rev);
        } else if (el < t2) {
          /* ② 밭에 도착 — 적재함에 수확물을 싣는다 */
          setDriving(false);
          placeTractor(m.bed.spot[0], m.bed.spot[1], m.bed.spot[0] < PATH_X);
          tractor.classList.add("is-working");
          if (!m.loaded) { m.loaded = true; loadCart(m); }
        } else if (el < t3) {
          /* ③ 상자로 이동 */
          tractor.classList.remove("is-working");
          setDriving(true);
          const p = atLegs(m.boxLegs, el - t2);
          if (p) placeTractor(p.x, p.y, p.rev);
          else placeTractor(BOX_SPOT[0], BOX_SPOT[1], true);
        } else if (el < t4) {
          /* ④ 상자 옆에 돌아서서 붓는다 — 마차가 상자 쪽(왼쪽)을 향하게 */
          setDriving(false);
          if (!m.dumped) {
            placeTractor(BOX_SPOT[0], BOX_SPOT[1], false);
            dumpIntoBox(m);
          }
          tractor.classList.add("is-working");
        } else if (el < t5) {
          tractor.classList.remove("is-working");
          setDriving(true);
          const p = atLegs(m.leaveLegs, el - t4);
          if (p) placeTractor(p.x, p.y, p.rev);
        } else {
          finishMission(now);
          return;
        }
      } else if (el >= t3) {
        if (!m.dumped) dumpIntoBox(m);
        if (el >= t5) { finishMission(now); return; }
      }

      /* 밭일 직원 — 경운기와 같은 순서로 밭 → 상자 */
      if (m.helper) {
        const w1 = sumDur(m.helperLegs), w2 = w1 + m.work, w3 = w2 + sumDur(m.helperBoxLegs);
        if (el < w1) {
          const p = atLegs(m.helperLegs, el) || {x: m.bedHelper[0], y: m.bedHelper[1], rev: true};
          placeWorker(p.x, p.y, {moving: true, left: p.rev});
        } else if (el < w2) {
          placeWorker(m.bedHelper[0], m.bedHelper[1], {left: m.bedHelper[0] > m.bed.spot[0]});
        } else if (el < w3) {
          const p = atLegs(m.helperBoxLegs, el - w2) || {x: BOX_HELPER[0], y: BOX_HELPER[1], rev: true};
          placeWorker(p.x, p.y, {moving: true, left: p.rev});
        } else if (el < t4 + sumDur(m.helperBackLegs)) {
          /* 부은 뒤 순찰 길로 걸어 돌아간다 */
          const p = atLegs(m.helperBackLegs, el - t4) || {x: WORKER_HOME[0], y: WORKER_HOME[1], rev: true};
          placeWorker(p.x, p.y, {moving: true, left: p.rev});
        } else {
          placeWorker(WORKER_HOME[0], WORKER_HOME[1], {left: true});
        }
      }
    }

    /* ---------- 장면 프레임 ---------- */
    function paintAmbient(now) {
      if (!ambientOrigin) ambientOrigin = now;
      const elapsed = now - ambientOrigin;
      if (!fieldActor.hidden && !mission) {
        let at = reduced ? 0 : elapsed % cycle, stop = pacing[0];
        for (const p of pacing) {
          if (at < p.wait + p.walk) { stop = p; break; }
          at -= p.wait + p.walk;
        }
        const moving = !reduced && at >= stop.wait;
        const q = moving ? Math.min(1, (at - stop.wait) / stop.walk) : 0;
        const wx = stop.x + (stop.next.x - stop.x) * q, wy = stop.y + (stop.next.y - stop.y) * q;
        place(fieldActor, wx, wy);
        workerX = wx; workerY = wy;
        fieldActor.dataset.phase = moving ? "walk" : "work";
        fieldActor.classList.toggle("is-left", moving ? stop.next.x < stop.x : stop.task !== "hoe");
        if (fieldActor.dataset.task !== stop.task) {
          fieldActor.dataset.task = stop.task;
          tool.innerHTML = stop.task === "cart" ? "" : toolMarkup[stop.task === "water" ? 0 : 1];
          tool.hidden = stop.task === "cart";
          cart.hidden = stop.task !== "cart";
        }
      }
      if (mission) {
        paintMission(now);
      } else if (assignedDriver && !reduced) {
        patrolOrigin = patrolOrigin || now;
        const p = patrolAt(now - patrolOrigin);
        if (!p) {
          tractor.hidden = true;
          setDriving(false);
        } else {
          setDriving(true);
          placeTractor(p.x, 566, p.rev);
        }
      } else if (assignedDriver && reduced) {
        tractor.hidden = false;
        setDriving(false);
        placeTractor(W * 0.78, 566, false);
      } else {
        tractor.hidden = true;
        setDriving(false);
      }
      /* 비서 — 사장과 같은 프레임 루프에서 한 걸음만 더 계산한다(별도 rAF 없음) */
      stepSecretary(now);
      ambientRaf = requestAnimationFrame(paintAmbient);
    }

    /* ---------- 걷기 ---------- */
    function paint() {
      place(player, pos[0], pos[1]);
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
    /* 바닥 클릭 → 흙길을 따라간다. 세로길(PATH_X)과 가로길(PATH_Y) 중 가까운 쪽. */
    function project(x, y) {
      const v = [PATH_X, clamp(y, 196, 548)], h = [clamp(x, 120, 840), PATH_Y];
      return Math.hypot(x - v[0], y - v[1]) <= Math.hypot(x - h[0], y - h[1]) ? v : h;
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
      queue = (Math.abs(pos[0] - goal[0]) < 1.5 || Math.abs(pos[1] - goal[1]) < 1.5) ? [[goal[0], goal[1]]] : [[PATH_X, PATH_Y], [goal[0], goal[1]]];
      target = queue.shift();
      place(cursor, goal[0], goal[1]);
      cursor.hidden = false;
      player.classList.add("is-moving");
      raf = requestAnimationFrame(step);
    }
    paint();

    stage.addEventListener("click", e => {
      if (e.target.closest("button")) return;
      closeCard();
      const rect = stage.getBoundingClientRect();
      walk(project((e.clientX - rect.left) / rect.width * W, (e.clientY - rect.top) / rect.height * H));
    });
    stage.addEventListener("keydown", e => {
      if (cropOpen) return;
      const move = {ArrowUp: [0, -40], ArrowDown: [0, 40], ArrowLeft: [-46, 0], ArrowRight: [46, 0]}[e.key];
      if (!move || e.target !== stage) return;
      e.preventDefault();
      closeCard();
      walk(project(pos[0] + move[0], pos[1] + move[1]));
    });

    /* ---------- 밭 상태 그리기 ----------
       · plots[0~3] = 장면의 밭 4구획, plots[4…] = 부동산에서 사거나 빌린 근처 땅의 밭칸.
       · 근처 땅 목록은 management.js가 api.readLand()로 넘긴다(저장본 business.nearbyLand). */
    const LAND_START = BEDS.length;
    const landSlots = typeof api.readLand === "function" ? (api.readLand() || []) : [];
    let plots = [];
    function readPlots() {
      const list = api.readPlots ? api.readPlots() : [];
      /* 목록 길이를 그대로 따른다 — 근처 땅 칸은 4번 뒤 아무 자리(예: 5·8·12)에나 붙을 수 있다. */
      const total = Math.max(Array.isArray(list) ? list.length : 0, LAND_START + landSlots.length);
      plots = Array.from({length: total}, (_, i) => {
        const p = Array.isArray(list) ? list[i] : null;
        return p && CROPS[p.crop] && Number.isFinite(Number(p.plantedAt))
          ? {crop: p.crop, plantedAt: Number(p.plantedAt)} : null;
      });
    }
    function clearBed(n) {
      plantBoxes[n - 1].replaceChildren();
    }
    function drawBed(n) {
      const bed = bedByN(n), box = plantBoxes[n - 1], plot = plots[n - 1];
      box.replaceChildren();
      if (!plot) return;
      const g = growthOf(plot, Date.now());
      if (!g) return;
      for (const row of PLANT_ROWS) {
        for (const u of row.u) {
          const [x, y] = onQuad(bed.quad, row.t, u);
          const img = make("img", "gd-plant");
          img.src = cropSrc(plot.crop, g.stage);
          img.alt = "";
          img.style.left = (x / W) * 100 + "%";
          img.style.top = (y / H) * 100 + "%";
          img.style.height = (g.crop.h * g.scale / H) * 100 + "%";
          img.dataset.stage = String(g.stage);
          if (g.stage === 3) img.classList.add("is-ready");
          box.append(img);
        }
      }
    }
    function chipText(n) {
      const plot = plots[n - 1];
      if (!plot) return n + "번 · 비었어";
      const g = growthOf(plot, Date.now());
      return n + "번 · " + g.crop.name + (g.stage === 3 ? " · 수확!" : "");
    }
    function refreshBeds() {
      for (const bed of BEDS) {
        drawBed(bed.n);
        bedChips[bed.n - 1].textContent = chipText(bed.n);
        bedChips[bed.n - 1].classList.toggle("is-ready", plots[bed.n - 1] && growthOf(plots[bed.n - 1], Date.now()).stage === 3);
        bedButtons[bed.n - 1].setAttribute("aria-label", chipText(bed.n) + " · 눌러서 다가가기");
      }
    }
    for (const bed of BEDS) {
      bedButtons[bed.n - 1].addEventListener("click", e => {
        e.stopPropagation();
        closeCard();
        walk(bed.walk, bed.n + "번 밭 앞에 도착했어", () => openCard(bedSlot(bed)));
      });
    }

    /* ---------- 밭 카드(작물 고르기 / 수확) ---------- */
    const view = make("div", "gd-view");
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
    /* 카드가 지금 그리고 있는 칸 — {index, bed} (장면의 밭) 또는 {index, landName, plotNo} (근처 땅). */
    let cardSlot = null;
    let cardTimer = 0;

    const bedSlot = bed => ({index: bed.n - 1, bed: bed, landName: "", plotNo: 0});
    const landSlot = slot => ({index: slot.index, bed: null, landName: slot.landName, plotNo: slot.plotNo, usable: slot.usable, state: slot.state});
    const slotTitle = slot => slot.bed ? slot.bed.n + "번 밭" : slot.landName + " " + slot.plotNo + "번";
    const slotSub = slot => skyLabel(stage.dataset.sky) + (slot.bed ? " · 호숫가 텃밭" : " · 근처 들논");

    cardClose.addEventListener("click", () => closeCard());

    function openCard(slot) {
      cardSlot = slot;
      card.hidden = false;
      bedChips.forEach((chip, i) => chip.classList.toggle("is-focus", Boolean(slot.bed) && i === slot.bed.n - 1));
      landTiles.forEach(tile => tile.classList.toggle("is-focus", tile.dataset.bed === String(slot.index)));
      renderCard(slot);
      card.scrollIntoView({block: "nearest"});
      if (cardTimer) clearInterval(cardTimer);
      cardTimer = setInterval(() => {
        if (!cardSlot || card.hidden) return;
        const plot = plots[cardSlot.index];
        if (!plot) return;
        const before = cardBody.dataset.stage;
        const g = growthOf(plot, Date.now());
        if (!g) return;
        if (String(g.stage) !== before) {
          if (cardSlot.bed) { drawBed(cardSlot.bed.n); refreshBeds(); }
          else paintLand();
          renderCard(cardSlot);
        } else {
          paintLive(cardSlot, g);
        }
      }, 1000);
    }
    function closeCard() {
      card.hidden = true;
      cardSlot = null;
      bedChips.forEach(chip => chip.classList.remove("is-focus"));
      landTiles.forEach(tile => tile.classList.remove("is-focus"));
      if (cardTimer) { clearInterval(cardTimer); cardTimer = 0; }
    }

    function renderCard(slot) {
      cardTitle.textContent = slotTitle(slot);
      cardSky.textContent = slotSub(slot);
      cardBody.replaceChildren();
      const plot = plots[slot.index];
      const locked = slot.bed ? false : !slot.usable;

      if (locked) {
        /* 임대 기간이 끝난 땅 — 밭이 잠겨 있다. 부동산에서 한 달 연장하면 다시 쓴다. */
        cardBody.dataset.mode = "locked";
        cardBody.append(make("p", "gd-ask", "임대 기간이 끝나 이 밭은 잠겨 있어"));
        cardBody.append(make("p", "gd-note", "부동산 창의 [한 달 연장]을 누르면 다시 심고 거둘 수 있어요."));
        return;
      }

      if (slot.bed && mission && mission.bed.n === slot.bed.n) {
        cardBody.dataset.mode = "working";
        const wrap = make("div", "gd-working");
        const art = make("img", "gd-working-art");
        art.src = mission.icon; art.alt = "";
        const txt = make("div", "gd-working-txt");
        txt.append(make("b", "", mission.driver
            ? (mission.helper ? "경운기와 직원이 거두는 중" : "경운기가 거두는 중")
            : (mission.helper ? "직원이 거두는 중" : "거두는 중")),
          make("small", "", mission.crop + "를 거둬 왼쪽 아래 상자에 담고, 식자재 창고에도 넣어요"));
        const skip = make("button", "gd-skip", "건너뛰기");
        skip.type = "button";
        skip.addEventListener("click", () => finishMission());
        wrap.append(art, txt, skip);
        cardBody.append(wrap);
        return;
      }
      if (!plot) {
        cardBody.dataset.mode = "seed";
        cardBody.append(make("p", "gd-ask", "이 밭에 무엇을 심을까?"));
        const grid = make("div", "gd-seeds");
        for (const key of ORDER) {
          const c = CROPS[key];
          const b = make("button", "gd-seed");
          b.type = "button";
          b.dataset.crop = key;
          const img = make("img");
          img.src = cropSrc(key, 3); img.alt = "";
          const nm = make("b", "", c.name);
          const meta = make("small", "", c.min + "분 · 채소 " + c.units);
          b.append(img, nm, meta);
          b.addEventListener("click", () => {
            const r = api.plantPlot ? api.plantPlot(slot.index, key) : null;
            if (!r || !r.ok) {
              badge.textContent = r && r.reason === "lease"
                ? "임대 기간이 끝나 심을 수 없어 — 부동산에서 연장해 줘" : "지금은 심을 수 없어";
              return;
            }
            readPlots();
            if (slot.bed) refreshBeds(); else paintLand();
            badge.textContent = slotTitle(slot) + "에 " + c.name + " 모종을 심었어";
            renderCard(slot);
          });
          grid.append(b);
        }
        cardBody.append(grid);
        cardBody.append(make("p", "gd-note", "심고 " + CROPS[ORDER[0]].min + "~" + Math.max(...ORDER.map(k => CROPS[k].min)) + "분 뒤에 다 자라요. 수확하면 식자재 창고(채소·과일)에 쌓여요."));
        return;
      }
      const g = growthOf(plot, Date.now());
      cardBody.dataset.mode = "live";
      cardBody.dataset.stage = String(g.stage);
      const live = make("div", "gd-live");
      const artBox = make("div", "gd-live-art");
      const art = make("img", "gd-live-art-img");
      art.dataset.role = "live-art";
      art.src = cropSrc(plot.crop, g.stage); art.alt = "";
      artBox.append(art);
      const info = make("div", "gd-live-info");
      const head = make("div", "gd-live-head");
      head.append(make("b", "", g.crop.name), make("span", "gd-crop-tag", STAGE_NAME[g.stage]));
      const bar = make("div", "gd-bar");
      const fill = make("i");
      fill.dataset.role = "live-fill";
      bar.append(fill);
      const left = make("small", "gd-left");
      left.dataset.role = "live-left";
      const bonus = make("small", "gd-bonus", "수확하면 채소·과일 " + g.crop.units + "개");
      info.append(head, bar, left, bonus);
      live.append(artBox, info);
      const actions = make("div", "gd-live-actions");
      const harvest = make("button", "gd-harvest", g.stage === 3 ? "수확하기" : "다 자라면 수확");
      harvest.type = "button";
      harvest.disabled = g.stage !== 3;
      harvest.addEventListener("click", () => {
        if (slot.bed) startHarvest(slot.bed);
        else harvestLand(slot);
      });
      if (api.readCrew().assigned.some(Boolean)) {
        const label = make("label", "gd-next-seed", "다음 작물 ");
        const select = make("select");
        for (const key of ORDER) select.add(new Option(CROPS[key].name, key));
        select.value = api.seedFor(slot.index, plot.crop);
        select.addEventListener("change", () => api.setSeed(slot.index, select.value));
        label.append(select);
        actions.append(label);
      }
      actions.append(harvest);
      cardBody.append(live, actions);
      paintLive(slot, g);
    }

    function paintLive(slot, g) {
      const fill = cardBody.querySelector('[data-role="live-fill"]');
      if (!fill) return;
      const art = cardBody.querySelector('[data-role="live-art"]');
      const left = cardBody.querySelector('[data-role="live-left"]');
      const btn = cardBody.querySelector(".gd-harvest");
      const tag = cardBody.querySelector(".gd-crop-tag");
      fill.style.width = Math.round(g.t * 100) + "%";
      if (left) left.textContent = g.stage === 3 ? "다 자랐어 — 지금 수확할 수 있어" : leftText(g.left);
      if (tag) tag.textContent = STAGE_NAME[g.stage];
      if (btn) {
        btn.disabled = g.stage !== 3;
        btn.textContent = g.stage === 3 ? "수확하기" : "다 자라면 수확";
      }
    }

    /* ---------- 수확 숫자 ---------- */
    function pileFloat(bed, text) {
      const [x, y] = bed.walk;
      const el = make("span", "gd-float", text);
      el.style.left = (x / W) * 100 + "%";
      el.style.top = (y / H) * 100 + "%";
      floats.append(el);
      setTimeout(() => el.remove(), 1700);
    }

    /* ---------- 직원 2슬롯 ---------- */
    const crew = make("section", "gd-crew");
    const header = make("div", "gd-crew-head");
    const count = make("span", "gd-crew-count");
    header.append(make("h3", "", "텃밭 직원"), count);
    const slots = make("div", "gd-slots"), selects = [];
    const optionsBox = make("div", "gd-options");
    const auto = make("button", "gd-auto", "직원 자동 배치");
    auto.type = "button";
    const note = make("p", "gd-crew-note", "직원 1명 · 자동 심기 (수확은 직접)\n직원 2명 · 자동 심기와 자동 수확\n빈 밭에는 상추를 심어요. 밭을 눌러 다음 작물을 고르세요.");
    let expanded = -1;
    function showFace(button, person) {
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
    for (let i = 0; i < 2; i++) {
      const label = make("div", "gd-slot");
      const select = make("button","gd-choice");
      select.type = "button";
      select.dataset.gardenSlot = String(i);
      label.append(make("span", "", i === 0 ? "경운기" : "밭일"), select);
      slots.append(label);
      selects.push(select);
      select.addEventListener("click", () => { expanded = expanded === i ? -1 : i; refreshCrew(); });
    }
    auto.addEventListener("click", () => {
      const added = api.autoAssign();
      expanded = -1;
      refreshCrew();
      badge.textContent = added ? "텃밭 직원 " + added + "명 배치 완료" :
        api.readCrew().assigned.every(Boolean) ? "두 자리 모두 배치됐어" : "대기 중인 직원이 없어";
    });
    crew.append(header, slots, optionsBox, auto, note);
    function refreshCrew() {
      const {choices, assigned} = api.readCrew();
      const n = assigned.filter(Boolean).length;
      count.textContent = n + "/2명 · " + ["수동", "자동 심기", "자동 심기·수확"][n];
      if (n && api.autoPlant()) {
        readPlots();
        refreshBeds();
      }
      if (cardSlot && !mission) renderCard(cardSlot);
      optionsBox.hidden = expanded < 0;
      optionsBox.replaceChildren();
      if (expanded >= 0) {
        const slot = expanded;
        for (const p of [null, ...choices.filter(x => x.name !== assigned[1-slot])]) {
          const option = make("button","gd-choice");
          option.type = "button";
          showFace(option,p);
          option.setAttribute("aria-pressed", String((p?.name || "") === assigned[slot]));
          option.addEventListener("click", () => {
            api.setSlot(slot, p?.name || "");
            expanded = -1;
            refreshCrew();
            selects[slot].focus({preventScroll:true});
          });
          optionsBox.append(option);
        }
      }
      selects.forEach((sel, i) => {
        const person = choices.find(x => x.name === assigned[i]);
        showFace(sel, person);
        sel.append(make("span", "", expanded === i ? "▴" : "▾"));
        sel.setAttribute("aria-expanded", String(expanded === i));
        sel.setAttribute("aria-label", (i ? "밭일" : "경운기") + " 직원 선택 · " + (person?.name || "미배치"));
        if (i === 0) {
          assignedDriver = Boolean(person);
          if (person) { driver.src = person.image || ""; driverName.textContent = person.name; }
          tractor.classList.toggle("is-off", !assignedDriver);
        } else {
          fieldActor.hidden = !person;
          if (person) { workerImg.src = person.image || ""; fieldName.textContent = person.name; }
        }
      });
    }

    /* ---------- 근처 땅의 밭칸 (2026-12-15 현민 님) ----------
       부동상에서 사거나 빈 땅은 장면(호숫가 텃밭) 밖에 있다 — 그림에 그려진 밭은 네 구획뿐이라
       새 칸은 장면 아래 「내 들논」 띠에 흙·이랑 타일로 이어 붙인다. 타일을 누르면 장면 밭과
       같은 카드가 열려 심기·수확을 똑같이 한다(management.js api.readLand / plantPlot / harvestPlot). */
    const landBox = make("section", "gd-lands");
    landBox.hidden = !landSlots.length;
    const landHead = make("div", "gd-lands-head");
    const landCount = make("span", "gd-lands-count");
    landHead.append(make("b", "", "내 들논"), make("small", "", "부동상에서 빌리거나 산 땅"), landCount);
    const landGrid = make("div", "gd-lands-grid");
    landBox.append(landHead, landGrid,
      make("p", "gd-lands-note", "타일을 누르면 심고 거둘 수 있어요. 임대 기간이 끝나면 잠기고, 부동상에서 한 달 연장하면 다시 씁니다."));
    const landTiles = landSlots.map(slot => {
      const tile = make("button", "gd-land");
      tile.type = "button";
      tile.dataset.bed = String(slot.index);
      if (slot.kind === "논" || slot.kind === "논밭") tile.classList.add("is-paddy");
      const soil = make("span", "gd-land-soil");
      soil.append(make("i", "gd-land-furrow"));
      const crop = make("img", "gd-land-crop");
      crop.alt = "";
      crop.decoding = "async";
      crop.hidden = true;
      const plus = make("span", "gd-land-plus");
      soil.append(crop, plus);
      tile.append(soil,
        make("b", "gd-land-name", slot.landName + " " + slot.plotNo + "번"),
        make("small", "gd-land-state", "빈 밭"));
      tile.gdSlot = slot;
      tile.gdCrop = crop;
      tile.gdState = tile.lastElementChild;
      tile.gdPlus = plus;
      tile.addEventListener("click", () => {
        if (!slot.usable) {
          badge.textContent = "임대 기간이 끝나 잠긴 밭이야 — 부동산에서 한 달 연장하면 다시 써";
          return;
        }
        openCard(landSlot(slot));
        card.scrollIntoView({block: "nearest"});
      });
      landGrid.append(tile);
      return tile;
    });

    /* 타일 다시 그리기 — 빈 밭 / 자라는 중 / 다 자랐어 / 임대 만료 */
    function paintLand() {
      if (!landTiles.length) return;
      let usable = 0;
      for (const tile of landTiles) {
        const slot = tile.gdSlot;
        const plot = plots[slot.index];
        const locked = !slot.usable;
        if (!locked) usable++;
        const g = plot ? growthOf(plot, Date.now()) : null;
        tile.classList.toggle("is-locked", locked);
        tile.classList.toggle("is-ready", Boolean(g && g.stage === 3 && !locked));
        if (g) {
          tile.gdCrop.hidden = false;
          tile.gdCrop.dataset.stage = String(g.stage);
          tile.gdCrop.src = cropSrc(plot.crop, g.stage);
        } else {
          tile.gdCrop.hidden = true;
          tile.gdCrop.removeAttribute("src");
        }
        const stateText = locked ? "임대 만료 · 연장 필요"
          : g ? (g.stage === 3 ? g.crop.name + " · 다 자랐어" : g.crop.name + " · " + leftText(g.left))
            : "빈 밭";
        if (tile.gdState.textContent !== stateText) tile.gdState.textContent = stateText;
        tile.setAttribute("aria-label", slot.landName + " " + slot.plotNo + "번 · " + stateText);
      }
      const text = usable + "/" + landTiles.length + "칸";
      if (landCount.textContent !== text) landCount.textContent = text;
    }

    /* 근처 땅은 장면 밖이라 경운기·직원이 가지 않는다 — 누르면 바로 거둔다. */
    function flashLand(tile, text) {
      if (!tile) return;
      const plus = tile.gdPlus;
      plus.textContent = text;
      plus.classList.remove("is-on");
      void plus.offsetWidth;
      plus.classList.add("is-on");
    }

    function harvestLand(slot, automatic = false) {
      const plot = plots[slot.index];
      if (!plot) return;
      const g = growthOf(plot, Date.now());
      if (!g || g.stage < 3) return;
      const result = api.harvestPlot ? api.harvestPlot(slot.index, g.crop.units, automatic) : null;
      if (!result || !result.ok) {
        badge.textContent = result && result.reason === "lease" ? "임대 기간이 끝나 못 거둬" : "지금은 거둘 수 없어";
        return;
      }
      readPlots();
      paintLand();
      if (cardSlot && cardSlot.index === slot.index) renderCard(cardSlot);
      fillBox(plot.crop, result.units, 0);
      puffCrate();
      refreshHarvest(plot.crop);
      flashLand(landTiles.find(tile => tile.gdSlot.index === slot.index), "+" + result.units);
      badge.textContent = slotTitle(slot) + "에서 " + g.crop.name + " " + result.units + "개를 거뒀이";
    }

    /* ---------- 조립 ---------- */
    view.append(stage, harvestStrip, landBox, badge, card);
    const scene = make("div", "gd-layout");
    scene.append(view, crew);
    root.append(scene);
    readPlots();
    refreshBeds();
    paintLand();
    refreshCrew();
    refreshHarvest();
    restoreCrate();
    ambientRaf = requestAnimationFrame(paintAmbient);

    /* 시간대는 1분마다 다시 본다 — ambient.js의 밤 판정과 같은 규칙 */
    const skyTimer = setInterval(() => {
      const k = skyNow();
      if (k !== stage.dataset.sky) {
        stage.dataset.sky = k;
        if (cardSlot) cardSky.textContent = slotSub(cardSlot);
      }
    }, 60000);

    /* 자라는 모습은 10초마다 한 번 다시 그린다(단계가 바뀌면 즉시) */
    const autoTimer = setInterval(() => {
      if (mission || !assignedDriver || fieldActor.hidden) return;
      const ready = BEDS.find(b => growthOf(plots[b.n - 1], Date.now())?.stage === 3);
      if (ready) { startHarvest(ready, true); return; }
      /* 근처 땅의 밭칸도 같은 규칙으로 거둔다 — 장면 밭이 없을 때만, 다 자란 칸부터.
         (경운기·직원이 가지 않는 자리라 연출 없이 바로 담는다. 직원 2명이어야 자동 수확) */
      const landReady = landTiles.find(tile => !tile.classList.contains("is-locked")
        && plots[tile.gdSlot.index] && growthOf(plots[tile.gdSlot.index], Date.now())?.stage === 3);
      if (landReady) harvestLand(landSlot(landReady.gdSlot), true);
    }, 1000);
    /* 근처 땅의 밭칸 — 1초마다 상태 글자를 다시 쓴다(남은 시간). 직원이 자동으로 거둬 가도
       여기서 바로 알아채 타일이 실제 저장본과 어긋나지 않는다. */
    const landTimer = setInterval(() => {
      if (!landTiles.length) return;
      const before = JSON.stringify(plots.slice(LAND_START));
      readPlots();
      paintLand();
      if (JSON.stringify(plots.slice(LAND_START)) !== before && cardSlot && !cardSlot.bed) renderCard(cardSlot);
    }, 1000);
    const growTimer = setInterval(() => {
      for (const bed of BEDS) {
        const plot = plots[bed.n - 1];
        if (!plot) continue;
        const box = plantBoxes[bed.n - 1];
        const first = box.firstElementChild;
        const g = growthOf(plot, Date.now());
        if (!g) continue;
        if (!first || first.dataset.stage !== String(g.stage) || box.dataset.scale !== String(g.scale.toFixed(2))) {
          box.dataset.scale = String(g.scale.toFixed(2));
          drawBed(bed.n);
          bedChips[bed.n - 1].textContent = chipText(bed.n);
        }
      }
    }, 10000);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ambientRaf) cancelAnimationFrame(ambientRaf);
      if (cardTimer) clearInterval(cardTimer);
      clearInterval(skyTimer);
      clearInterval(growTimer);
      clearInterval(autoTimer);
      clearInterval(landTimer);
      /* 보유 작물 창은 body에 붙는다 — 텃밭을 닫으면 같이 걷어낸다 */
      if (cropDialog.open) cropDialog.close();
      cropDialog.remove();
    };
  }

  return {mount, growthOf, isCrop: key => ORDER.includes(key)};
})();
