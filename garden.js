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
    stage.setAttribute("aria-label", "호숫가 텃밭. 밭을 누르면 심을 작물을 고를 수 있어요.");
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
    const badge = make("div", "gd-feedback", "밭을 눌러 다가가 봐");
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
    }
    const cursor = make("div", "gd-destination");
    cursor.hidden = true;
    stage.insertBefore(cursor, player);
    const floats = make("div", "gd-floats");
    floats.setAttribute("aria-hidden", "true");
    stage.append(floats);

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
    let driving = false;
    /* 이동 중 미세한 보빙 — 차체 전체(운전자·적재물)가 같이 움직인다 */
    function setDriving(on) {
      if (driving === on) return;
      driving = on;
      tractor.classList.toggle("is-driving", on);
    }
    function patrolAt(elapsed) {
      const CYCLE = 13000, DRIVE = 9800;
      const c = elapsed % CYCLE, n = Math.floor(elapsed / CYCLE);
      if (c > DRIVE) return null;
      const q = c / DRIVE, rev = n % 2 === 1;
      return {x: rev ? W + 90 - q * (W + 180) : -90 + q * (W + 180), rev: rev};
    }

    /* ---------- 수확 연출 ---------- */
    let mission = null;
    function bedByN(n) { return BEDS[n - 1]; }

    /* 마차의 수확물 — 밭에 도착한 순간(적재 시점)에 올리고, 창고에 넣으면 비운다 */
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

    function buildLegs(from, bed) {
      const legs = [];
      let cur = {x: from.x, y: from.y};
      const push = to => {
        const d = Math.hypot(to.x - cur.x, to.y - cur.y);
        if (d < 4) return;
        legs.push({from: cur, to: to, dur: Math.max(280, d / 0.30)});
        cur = to;
      };
      push({x: PATH_X, y: cur.y});
      push({x: PATH_X, y: bed.spot[1]});
      push({x: bed.spot[0], y: bed.spot[1]});
      return legs;
    }

    function startHarvest(bed) {
      if (mission) return;
      const idx = bed.n - 1;
      const plot = plots[idx];
      if (!plot) return;
      const g = growthOf(plot, Date.now());
      if (!g || g.stage < 3) return;
      const result = api.harvestPlot ? api.harvestPlot(idx, g.crop.units) : null;
      if (!result || !result.ok) {
        badge.textContent = "지금은 수확할 수 없어";
        return;
      }
      plots[idx] = null;
      const hasDriver = Boolean(assignedDriver);
      const back = buildLegs({x: bed.spot[0], y: bed.spot[1]}, {spot: [PATH_X, 566]});
      const legs = hasDriver ? buildLegs({x: tractorX, y: tractorY}, bed) : [];
      const travel = legs.reduce((s, l) => s + l.dur, 0);
      mission = {
        bed: bed, since: performance.now(), driver: hasDriver, units: result.units,
        crop: g.crop.name, cropKey: plot.crop, legs: legs, back: back, travel: travel,
        work: 1500, cut: false, icon: cropSrc(plot.crop, 3), loaded: false,
      };
      tractor.classList.add("is-mission");
      bedChips[bed.n - 1].classList.add("is-mission");
      badge.textContent = hasDriver
        ? "경운기 직원이 " + g.crop.name + "를 거두러 가요"
        : "직접 " + g.crop.name + "를 거뒀어요";
      renderCard(bed);
    }

    function finishMission() {
      if (!mission) return;
      const m = mission;
      if (!m.cut) cutNow(m);
      mission = null;
      unloadCart();
      tractor.classList.remove("is-mission");
      bedChips[m.bed.n - 1].classList.remove("is-mission");
      patrolOrigin = 0;
      tractor.hidden = !assignedDriver;
      badge.textContent = m.units + "개를 수확했어 — 식자재 창고에 넣었어";
      if (cardBed === m.bed) renderCard(m.bed);
      refreshBeds();
      refreshHarvest(m.cropKey);
    }

    function paintMission(now) {
      const m = mission;
      const el = now - m.since;
      if (!m.driver) {
        if (!m.cut && el > 260) cutNow(m);
        if (el > 1250) finishMission();
        return;
      }
      let t = el, x, y, rev = false;
      if (t < m.travel) {
        setDriving(true);
        for (const leg of m.legs) {
          if (t <= leg.dur) {
            const q = t / leg.dur;
            x = leg.from.x + (leg.to.x - leg.from.x) * q;
            y = leg.from.y + (leg.to.y - leg.from.y) * q;
            rev = leg.to.x < leg.from.x - 0.5;
            t = -1;
            break;
          }
          t -= leg.dur;
        }
        if (t >= 0) { x = m.bed.spot[0]; y = m.bed.spot[1]; }
      } else if (t < m.travel + m.work) {
        setDriving(false);
        x = m.bed.spot[0]; y = m.bed.spot[1];
        rev = m.bed.spot[0] < PATH_X;
        if (!m.loaded) { m.loaded = true; loadCart(m); }
        if (!m.cut && t > m.travel + 420) cutNow(m);
        tractor.classList.add("is-working");
      } else {
        tractor.classList.remove("is-working");
        let u = t - m.travel - m.work;
        x = m.bed.spot[0]; y = m.bed.spot[1];
        for (const leg of m.back) {
          if (u <= leg.dur) {
            const q = u / leg.dur;
            x = leg.from.x + (leg.to.x - leg.from.x) * q;
            y = leg.from.y + (leg.to.y - leg.from.y) * q;
            rev = leg.to.x < leg.from.x - 0.5;
            u = -1;
            break;
          }
          u -= leg.dur;
        }
        if (u >= 0) { finishMission(); return; }
      }
      if (t >= m.travel + m.work) setDriving(true);
      tractorX = x; tractorY = y;
      tractor.classList.remove("is-off");
      place(tractor, x, y);
      tractor.style.setProperty("--flip", rev ? -1 : 1);
    }

    /* ---------- 장면 프레임 ---------- */
    function paintAmbient(now) {
      if (!ambientOrigin) ambientOrigin = now;
      const elapsed = now - ambientOrigin;
      if (!fieldActor.hidden) {
        let at = reduced ? 0 : elapsed % cycle, stop = pacing[0];
        for (const p of pacing) {
          if (at < p.wait + p.walk) { stop = p; break; }
          at -= p.wait + p.walk;
        }
        const moving = !reduced && at >= stop.wait;
        const q = moving ? Math.min(1, (at - stop.wait) / stop.walk) : 0;
        const wx = stop.x + (stop.next.x - stop.x) * q, wy = stop.y + (stop.next.y - stop.y) * q;
        place(fieldActor, wx, wy);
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
          tractor.hidden = false;
          setDriving(true);
          tractorX = p.x; tractorY = 566;
          place(tractor, p.x, 566);
          tractor.style.setProperty("--flip", p.rev ? -1 : 1);
        }
      } else if (assignedDriver && reduced) {
        tractor.hidden = false;
        setDriving(false);
        tractorX = W * 0.78; tractorY = 566;
        place(tractor, tractorX, 566);
      } else {
        tractor.hidden = true;
        setDriving(false);
      }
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
      const move = {ArrowUp: [0, -40], ArrowDown: [0, 40], ArrowLeft: [-46, 0], ArrowRight: [46, 0]}[e.key];
      if (!move || e.target !== stage) return;
      e.preventDefault();
      closeCard();
      walk(project(pos[0] + move[0], pos[1] + move[1]));
    });

    /* ---------- 밭 상태 그리기 ---------- */
    let plots = [null, null, null, null];
    function readPlots() {
      const list = api.readPlots ? api.readPlots() : [];
      plots = [0, 1, 2, 3].map(i => {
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
        walk(bed.walk, bed.n + "번 밭 앞에 도착했어", () => openCard(bed));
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
    let cardBed = null;
    let cardTimer = 0;

    cardClose.addEventListener("click", () => closeCard());

    function openCard(bed) {
      cardBed = bed;
      card.hidden = false;
      bedChips.forEach((chip, i) => chip.classList.toggle("is-focus", i === bed.n - 1));
      renderCard(bed);
      card.scrollIntoView({block: "nearest"});
      if (cardTimer) clearInterval(cardTimer);
      cardTimer = setInterval(() => {
        if (!cardBed || card.hidden) return;
        const plot = plots[cardBed.n - 1];
        if (!plot) return;
        const before = cardBody.dataset.stage;
        const g = growthOf(plot, Date.now());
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
      bedChips.forEach(chip => chip.classList.remove("is-focus"));
      if (cardTimer) { clearInterval(cardTimer); cardTimer = 0; }
    }

    function renderCard(bed) {
      cardTitle.textContent = bed.n + "번 밭";
      cardSky.textContent = skyLabel(stage.dataset.sky) + " · 호숫가 텃밭";
      cardBody.replaceChildren();
      const plot = plots[bed.n - 1];

      if (mission && mission.bed.n === bed.n) {
        cardBody.dataset.mode = "working";
        const wrap = make("div", "gd-working");
        const art = make("img", "gd-working-art");
        art.src = mission.icon; art.alt = "";
        const txt = make("div", "gd-working-txt");
        txt.append(make("b", "", mission.driver ? "경운기 직원이 거두는 중" : "거두는 중"),
          make("small", "", mission.crop + "를 수확해 식자재 창고에 넣어요"));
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
            const r = api.plantPlot ? api.plantPlot(bed.n - 1, key) : null;
            if (!r || !r.ok) { badge.textContent = "지금은 심을 수 없어"; return; }
            readPlots();
            refreshBeds();
            badge.textContent = bed.n + "번 밭에 " + c.name + " 모종을 심었어";
            renderCard(bed);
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
      head.append(make("b", "", g.crop.name), make("span", "gd-tag", STAGE_NAME[g.stage]));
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
      harvest.addEventListener("click", () => startHarvest(bed));
      actions.append(harvest);
      cardBody.append(live, actions);
      paintLive(bed, g);
    }

    function paintLive(bed, g) {
      const fill = cardBody.querySelector('[data-role="live-fill"]');
      if (!fill) return;
      const art = cardBody.querySelector('[data-role="live-art"]');
      const left = cardBody.querySelector('[data-role="live-left"]');
      const btn = cardBody.querySelector(".gd-harvest");
      const tag = cardBody.querySelector(".gd-tag");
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
    for (let i = 0; i < 2; i++) {
      const label = make("label", "gd-slot");
      const select = make("select");
      select.dataset.gardenSlot = String(i);
      select.setAttribute("aria-label", i === 0 ? "경운기 직원" : "밭일 직원");
      label.append(make("span", "", i === 0 ? "경운기" : "밭일"), select);
      slots.append(label);
      selects.push(select);
      select.addEventListener("change", () => { api.setSlot(i, select.value); refreshCrew(); });
    }
    const note = make("p", "gd-crew-note");
    crew.append(header, slots, note);
    function refreshCrew() {
      const {choices, assigned} = api.readCrew();
      count.textContent = `${assigned.filter(Boolean).length} / 2명`;
      note.textContent = choices.length
        ? "경운기 직원이 있으면 수확할 때 경운기가 밭으로 와요."
        : "대기 중인 직원이 없어. 직원 채용이나 매장 배치를 먼저 확인해 봐.";
      selects.forEach((sel, i) => {
        sel.replaceChildren(new Option("미배치", ""));
        for (const person of choices) { if (person.name !== assigned[1 - i]) sel.add(new Option(person.name, person.name)); }
        sel.value = assigned[i] || "";
        const person = choices.find(x => x.name === sel.value);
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

    /* ---------- 조립 ---------- */
    view.append(stage, harvestStrip, badge, card);
    const scene = make("div", "gd-layout");
    scene.append(view, crew);
    root.append(scene);
    readPlots();
    refreshBeds();
    refreshCrew();
    refreshHarvest();
    ambientRaf = requestAnimationFrame(paintAmbient);

    /* 시간대는 1분마다 다시 본다 — ambient.js의 밤 판정과 같은 규칙 */
    const skyTimer = setInterval(() => {
      const k = skyNow();
      if (k !== stage.dataset.sky) {
        stage.dataset.sky = k;
        if (cardBed) cardSky.textContent = skyLabel(k) + " · 호숫가 텃밭";
      }
    }, 60000);

    /* 자라는 모습은 10초마다 한 번 다시 그린다(단계가 바뀌면 즉시) */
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
    };
  }

  return {mount};
})();
