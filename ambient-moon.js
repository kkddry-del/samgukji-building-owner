/* =========================================================================
   메인 화면 밤하늘 — 실제 달(월령 반영) · 은은한 달빛 · 잔잔한 별
   -------------------------------------------------------------------------
   2026-12-29 현민 님 통화: "응 근데 배경이랑 어울리게 실제 모습 같아야돼",
   "은은하게 빛나게", "너무 크지 않게", "이쁘게".

   1) 달 에셋 — assets/ambient/moon-full.webp (512×512 RGBA, 36KB).
      실제 보름달 사진풍(크레이터·달의 바다 질감)을 검은 배경에서 원반만
      안티앨리어싱해 잘라낸 것. 검은 테두리·만화 외곽선이 없다.
   2) 월령 — 실제 천문 삭일 2026-12-09 00:52 UTC(USNO) 기준,
      삭망월 평균 29.53058867일로 지금(서울 시간 기준 현재 시각)의 월령
      φ ∈ [0,1)을 계산한다.
        조명 비율 = (1 − cos 2πφ) / 2
        밝은 쪽 = φ<0.5 이면 오른쪽(차오름), φ≥0.5 이면 왼쪽(기움).
        조명 경계선(terminator)은 반지름 R, 가로 반지름 |cos 2πφ|·R 인
        타원 호 — 실제 타원 궤도 투영으로 보이는 곡선 그대로 그린다.
      어두운 면은 완전히 까맣게 자르지 않고, 푸른 회색으로 가라앉힌 지구조
      (earthshine)를 10%만 남겨 밤하늘에 옅게 녹아든다. (2026-12-29 살짝 더 옅게)
   3) 자리·크기 — 390×219.8 프레임 기준 가운데 (313, 32)px, 지름 20px
      (5.13cqw). 상단 자원 바·세력 배지·좌우 메뉴·5층 증축 옥상과 모두
      떨어진 빈 하늘(그 자리는 예전 납작한 원형 달이 있던 자리에서 살짝
      내렸다).
   4) 별 14개 — 1.1~2.0px, 3.4~5.8초 엇박자 반짝임. 모두 증축 0층과 5층
      어느 쪽에서도 UI·옥상과 겹치지 않는 하늘 빈 자리에만 둔다.
   5) 밤(#s-main.is-night)에만 보인다 — CSS가 낮에는 display:none.
      레이어 전체 pointer-events:none.

   테스트 훅: window.SGBMoon
     · setPhase(0..1 | null) — 월령 강제 지정 / null 이면 실제 날짜 월령
     · phase() · computePhase(ms|Date) · refresh()
     · state() — 지금 월령·조명 비율·보임 여부·달/별 사각형
     · stars() · moonRect() · haloRect() · whenReady()
   ========================================================================= */
(function () {
  "use strict";

  var main = document.getElementById("s-main");
  var host = document.getElementById("ambientLayer");
  if (!main || !host) return;
  if (host.querySelector(".sgb-moon-sky")) return;

  /* ---------- 1. 실제 월령 ------------------------------------------------ */
  var REF_NEW_MOON_MS = Date.UTC(2026, 11, 9, 0, 52, 0); /* 2026-12-09 00:52 UTC (USNO) */
  var SYNODIC_DAYS = 29.53058867;
  var REFRESH_MS = 5 * 60 * 1000;

  function computePhase(ts) {
    var t = ts == null ? Date.now() : (ts instanceof Date ? ts.getTime() : Number(ts));
    var days = (t - REF_NEW_MOON_MS) / 86400000;
    var p = days / SYNODIC_DAYS;
    p = p - Math.floor(p);
    return p;
  }
  function illumination(p) {
    return (1 - Math.cos(2 * Math.PI * p)) / 2;
  }
  function phaseName(p) {
    if (p < 0.02 || p > 0.98) return "삭(신월)";
    if (p < 0.23) return "초승달";
    if (p < 0.27) return "상현달";
    if (p < 0.48) return "차오르는 볼록달";
    if (p <= 0.52) return "보름달";
    if (p < 0.73) return "기우는 볼록달";
    if (p < 0.77) return "하현달";
    return "그믐달";
  }

  /* ---------- 2. 배치 (390px 기준 px → %) -------------------------------- */
  var W0 = 390, H0 = 219.8;
  /* 달 가운데 (313, 32)px · 지름 20px @390 — 상단 바·배지·메뉴·5층 옥상과
     사방 3px 이상 떨어진 하늘 빈 자리. */
  var MOON = { x: 313, y: 32, d: 20 };

  /* 잔잔한 별 13개 — 390×219.8 프레임의 하늘 빈 자리(px).
     증축 0층(2층)과 5층(옥상 ef-roofcap x 122~276 · y 14~63) 어느 쪽에서도
     상단 바·배지·좌우 메뉴·옥상과 겹치지 않는 자리만 골랐다.
     [x, y, 지름(px), 반짝임 주기(s), 시작 지연(s), 최소 op, 최대 op] */
  var STARS = [
    /* 달 주변 — 오른쪽 하늘 빈 자리 (x 277~340 · y 19~47) */
    [281.5, 24.3, 1.40, 4.6, -1.3, 0.20, 0.74],
    [333.5, 23.8, 1.70, 5.4, -2.9, 0.18, 0.78],
    [279.5, 43.0, 1.20, 3.8, -0.6, 0.16, 0.62],
    [335.5, 39.0, 1.30, 5.0, -3.7, 0.18, 0.70],
    [300.0, 44.4, 1.50, 4.1, -2.1, 0.22, 0.76],
    [327.0, 44.6, 1.20, 5.7, -4.4, 0.16, 0.64],
    [291.0, 32.5, 1.15, 3.6, -1.9, 0.16, 0.58],
    /* 왼쪽 하늘 빈 자리 (프로필 아래 · 촉 그룹 배지 위) */
    [41.0, 39.5, 1.60, 4.9, -3.1, 0.20, 0.72],
    [55.0, 41.5, 1.20, 3.5, -1.7, 0.16, 0.60],
    [70.0, 37.5, 1.85, 5.2, -0.9, 0.20, 0.78],
    [84.0, 42.4, 1.35, 4.2, -2.5, 0.18, 0.66],
    /* 직원 칸 아래 · 5층 옥상 왼쪽 좁은 빈 하늘 */
    [111.0, 34.0, 1.70, 5.6, -1.0, 0.18, 0.70],
    [116.5, 41.0, 1.15, 3.9, -3.3, 0.16, 0.60]
  ];

  /* ---------- 3. DOM ------------------------------------------------------ */
  var layer = document.createElement("div");
  layer.className = "sgb-moon-sky";
  layer.id = "sgbMoonSky";
  layer.setAttribute("aria-hidden", "true");

  var moon = document.createElement("div");
  moon.className = "sgb-moon";
  moon.style.setProperty("--mx", (MOON.x / W0 * 100).toFixed(3) + "%");
  moon.style.setProperty("--my", (MOON.y / H0 * 100).toFixed(3) + "%");
  moon.style.setProperty("--md", (MOON.d / W0 * 100).toFixed(4) + "cqw");

  var halo = document.createElement("i");
  halo.className = "sgb-moon-halo";

  var S = 512;
  var canvas = document.createElement("canvas");
  canvas.className = "sgb-moon-disc";
  canvas.width = S; canvas.height = S;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "밤하늘의 달");

  moon.appendChild(halo);
  moon.appendChild(canvas);
  layer.appendChild(moon);

  var starEls = [];
  STARS.forEach(function (s, i) {
    var el = document.createElement("i");
    el.className = "sgb-star";
    el.setAttribute("data-star", String(i + 1));
    el.style.setProperty("--sx", (s[0] / W0 * 100).toFixed(3) + "%");
    el.style.setProperty("--sy", (s[1] / H0 * 100).toFixed(3) + "%");
    el.style.setProperty("--ss", (s[2] / W0 * 100).toFixed(4) + "cqw");
    el.style.setProperty("--sdur", s[3].toFixed(2) + "s");
    el.style.setProperty("--sdelay", s[4].toFixed(2) + "s");
    el.style.setProperty("--smin", s[5].toFixed(2));
    el.style.setProperty("--smax", s[6].toFixed(2));
    el.style.setProperty("--sbase", ((s[5] + s[6]) / 2).toFixed(2));
    layer.appendChild(el);
    starEls.push(el);
  });

  host.appendChild(layer);

  /* ---------- 4. 달 캔버스 그리기 ----------------------------------------- */
  /* 에셋의 달 원반은 512 캔버스의 96%(반지름 245.76px)를 채운다 */
  var CX = 256, CY = 256, R = 245.76;

  var ctx = canvas.getContext("2d");
  var maskC = document.createElement("canvas"); maskC.width = maskC.height = S;
  var mctx = maskC.getContext("2d");
  var litC = document.createElement("canvas"); litC.width = litC.height = S;
  var lctx = litC.getContext("2d");

  var moonImg = null;
  var earthC = null;
  var imgDone = false;
  var manualPhase = null;
  var lastRealPhase = null;
  var readyResolvers = [];

  /* 조명 경계선(terminator) 경로 — 실제 달 위상곡선.
     φ<0.5 (차오름): 오른쪽이 밝다. 경계 x = k·√(R²−y²), k = cos 2πφ.
     φ≥0.5 (기움):   왼쪽이 밝다. 경계 x = −k·√(R²−y²). */
  function traceLit(c, phase) {
    var k = Math.cos(2 * Math.PI * phase);
    var waxing = phase < 0.5;
    var e = 1e-4; /* 정확히 0·반달일 때 rx 0 예외 방지 */
    c.beginPath();
    if (waxing) {
      c.arc(CX, CY, R, -Math.PI / 2, Math.PI / 2, false);          /* 위 → 오른쪽 림 → 아래 */
      if (k >= 0) c.ellipse(CX, CY, Math.max(k, e) * R, R, 0, Math.PI / 2, -Math.PI / 2, true);   /* 타원 오른쪽 호: 아래 → 위 */
      else c.ellipse(CX, CY, Math.max(-k, e) * R, R, 0, Math.PI / 2, Math.PI * 1.5, false);       /* 타원 왼쪽 호: 아래 → 위 */
    } else {
      c.arc(CX, CY, R, -Math.PI / 2, Math.PI / 2, true);           /* 위 → 왼쪽 림 → 아래 */
      var kk = -k;
      if (kk >= 0) c.ellipse(CX, CY, Math.max(kk, e) * R, R, 0, Math.PI / 2, -Math.PI / 2, true);
      else c.ellipse(CX, CY, Math.max(-kk, e) * R, R, 0, Math.PI / 2, Math.PI * 1.5, false);
    }
    c.closePath();
  }

  function buildEarthshine() {
    earthC = document.createElement("canvas");
    earthC.width = earthC.height = S;
    var e = earthC.getContext("2d");
    e.drawImage(moonImg, 0, 0);
    e.globalCompositeOperation = "source-atop";   /* 달 원반 안쪽만 */
    e.fillStyle = "rgba(62, 88, 134, 0.62)";      /* 밤하늘에 녹아드는 푸른 회색 — 살짝 더 옅게 */
    e.fillRect(0, 0, S, S);
    e.globalCompositeOperation = "source-over";
  }

  function drawFallbackLit(c) {
    /* 에셋 로드 실패 시에도 위상은 그대로 보이도록 단순 아이보리 원반 */
    var g = c.createRadialGradient(CX - R * 0.18, CY - R * 0.2, R * 0.1, CX, CY, R);
    g.addColorStop(0, "#f4ecd6");
    g.addColorStop(0.72, "#d9cfb4");
    g.addColorStop(1, "#a89f88");
    c.fillStyle = g;
    c.beginPath();
    c.arc(CX, CY, R, 0, Math.PI * 2);
    c.fill();
  }

  function render() {
    var p = currentPhase();
    ctx.clearRect(0, 0, S, S);

    /* ① 어두운 면 — 아주 옅은 지구조(earthshine) 10% */
    if (earthC) {
      ctx.globalAlpha = 0.10;
      ctx.drawImage(earthC, 0, 0);
      ctx.globalAlpha = 1;
    } else if (!moonImg) {
      ctx.globalAlpha = 0.16;
      drawFallbackLit(ctx);
      ctx.globalAlpha = 1;
    }

    /* ② 밝은 면 마스크 — 경계는 1.5px(512 기준)만 부드럽게 */
    mctx.clearRect(0, 0, S, S);
    traceLit(mctx, p);
    mctx.fillStyle = "#ffffff";
    mctx.fill();

    /* ③ 달 사진 × 마스크 */
    lctx.globalCompositeOperation = "source-over";
    lctx.filter = "none";
    lctx.clearRect(0, 0, S, S);
    if (moonImg) lctx.drawImage(moonImg, 0, 0);
    else drawFallbackLit(lctx);

    lctx.globalCompositeOperation = "destination-in";
    lctx.save();
    try { lctx.filter = "blur(1.5px)"; } catch (err) {}
    lctx.drawImage(maskC, 0, 0);
    lctx.restore();
    lctx.filter = "none";
    lctx.globalCompositeOperation = "source-over";

    ctx.drawImage(litC, 0, 0);

    canvas.setAttribute("data-phase", p.toFixed(4));
    canvas.setAttribute("data-lit", illumination(p).toFixed(3));
  }

  function currentPhase() {
    if (manualPhase != null) return manualPhase;
    return computePhase(Date.now());
  }

  /* ---------- 5. 에셋 로드 ------------------------------------------------- */
  moonImg = new Image();
  moonImg.decoding = "async";
  moonImg.onload = function () {
    imgDone = true;
    try { buildEarthshine(); } catch (err) { earthC = null; }
    render();
    while (readyResolvers.length) readyResolvers.shift()(true);
  };
  moonImg.onerror = function () {
    imgDone = true;
    moonImg = null;
    render();
    while (readyResolvers.length) readyResolvers.shift()(false);
  };
  moonImg.src = "assets/ambient/moon-full.webp";

  render(); /* 에셋 오기 전에도 위상 모양은 바로 그려 둔다 */

  /* 실제 날짜 월령은 5분마다 다시 본다(달이 조금씩 차고 기므로) */
  setInterval(function () {
    if (manualPhase != null) return;
    var p = computePhase(Date.now());
    if (lastRealPhase == null || Math.abs(p - lastRealPhase) > 1e-6) {
      lastRealPhase = p;
      render();
    }
  }, REFRESH_MS);

  /* ---------- 6. 테스트·디버그 훅 ----------------------------------------- */
  function relRect(el) {
    var fr = host.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    return {
      x: +(r.left - fr.left).toFixed(2), y: +(r.top - fr.top).toFixed(2),
      w: +r.width.toFixed(2), h: +r.height.toFixed(2)
    };
  }
  function absRect(el) {
    var r = el.getBoundingClientRect();
    return { x: +r.left.toFixed(2), y: +r.top.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
  }

  window.SGBMoon = {
    REF_NEW_MOON_UTC: "2026-12-09T00:52:00Z",
    SYNODIC_DAYS: SYNODIC_DAYS,
    computePhase: computePhase,
    illumination: illumination,
    phaseName: phaseName,
    phase: function () { return currentPhase(); },
    usingReal: function () { return manualPhase == null; },
    setPhase: function (p) {
      if (p == null || p === "" || (typeof p === "number" && isNaN(p))) {
        manualPhase = null;
        lastRealPhase = computePhase(Date.now());
      } else {
        var v = Number(p);
        v = v - Math.floor(v);
        if (v >= 1) v = 0;
        manualPhase = v;
      }
      render();
      return currentPhase();
    },
    refresh: function () { if (manualPhase == null) lastRealPhase = computePhase(Date.now()); render(); return currentPhase(); },
    moonRect: function () { return relRect(moon); },
    haloRect: function () { return relRect(halo); },
    discRect: function () { return relRect(canvas); },
    stars: function () {
      return starEls.map(function (el, i) {
        return {
          i: i + 1,
          x: STARS[i][0], y: STARS[i][1], size: STARS[i][2],
          dur: STARS[i][3], delay: STARS[i][4],
          rect: relRect(el), abs: absRect(el),
          opacity: +parseFloat(getComputedStyle(el).opacity).toFixed(3)
        };
      });
    },
    state: function () {
      var cs = getComputedStyle(layer);
      var p = currentPhase();
      return {
        ready: imgDone && !!moonImg,
        night: main.classList.contains("is-night"),
        visible: cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.01,
        display: cs.display,
        opacity: +parseFloat(cs.opacity).toFixed(3),
        pointerEvents: cs.pointerEvents,
        source: manualPhase == null ? "real" : "manual",
        phase: +p.toFixed(5),
        illumination: +illumination(p).toFixed(4),
        name: phaseName(p),
        moon: relRect(moon),
        halo: relRect(halo),
        moonAbs: absRect(moon),
        haloAbs: absRect(halo),
        haloOpacity: +parseFloat(getComputedStyle(halo).opacity).toFixed(3),
        haloBlend: getComputedStyle(halo).mixBlendMode,
        starCount: starEls.length,
        stars: starEls.map(function (el, i) { return relRect(el); }),
        starsAbs: starEls.map(absRect),
        asset: "assets/ambient/moon-full.webp"
      };
    },
    whenReady: function () {
      if (imgDone) return Promise.resolve(!!moonImg);
      return new Promise(function (res) { readyResolvers.push(res); });
    }
  };
})();
