/* =========================================================================
   《삼국지 건물주》 소리 — 배경음악 · 환경음 · 효과음 (audio.js)
   -------------------------------------------------------------------------
   · 화면(로그인·계약서·메인)과 매장 내부·이벤트 패널을 0.4초마다 살펴
     지금 장면에 맞는 소리를 고른다. 장면이 바뀌면 2초 크로스페이드.
   · 브라우저 정책 때문에 소리는 첫 탭(포인터·키보드)에서 열린다.
   · 볼륨: 배경음악 -0.4dB · 환경음 -4.7dB · 효과음 -2.9dB (마스터 100% = 2.0배, -2dB 리미터 통과)
   · 음소거 버튼과 볼륨은 오른쪽 아래 구석(메인에서는 오른쪽 세로 메뉴 아래)에 있고,
     설정(톱니) 메뉴 안에도 같은 조절기가 있다. 설정은 localStorage에 남는다.

   재즈는 장면별로 합성한다. 환경음과 효과음 파일은 assets/audio/ 아래에 있고, 브라우저가 ogg를 못 읽으면 mp3로 받는다.
   ========================================================================= */
(function () {
  "use strict";

  var BASE = "assets/audio/";
  var PREF_KEY = "sgb_audio_v1";
  var CAT = { bgm: 0.95, amb: 0.58, sfx: 0.72 };      /* -0.4dB · -4.7dB · -2.9dB */
  var MASTER_MAX = 2.0;
  var FADE = 2.0;

  /* ---------- 장면별 소리 목록 ----------
     bgm: 배경음악 파일 하나
     amb: [파일, 이 장면에서의 상대 크기] 여러 겹
     sfx: 가끔씩 터뜨릴 효과음, gap: [최소초, 최대초] 간격 */
  var SCENES = {
    title: {                                   /* 로그인 · 사장 생성 · 계약서 */
      bgm: "bgm-title"
    },
    main: {                                    /* 도심 거리 */
      bgm: "bgm-main",
      amb: [["amb-crowd", 0.55], ["amb-birds", 0.40], ["amb-traffic", 0.80]],
      sfx: ["sfx-horn"], gap: [16, 38]
    },
    store: {                                   /* 1층 편의점 — 손님 웅성거림 포함 */
      bgm: "bgm-store",
      amb: [["amb-store", 0.85], ["amb-fridge", 0.55], ["amb-crowd", 0.70]],
      sfx: ["sfx-beep", "sfx-bag", "sfx-door", "sfx-beep", "sfx-kettle"], gap: [6, 13]
    },
    cafe: {                                    /* 2층 카페 — 손님 웅성거림 포함 */
      bgm: "bgm-cafe",
      amb: [["amb-cafe", 0.90], ["amb-crowd", 0.60]],
      sfx: ["sfx-espresso", "sfx-cup", "sfx-frother"], gap: [7, 15]
    },
    office: {                                  /* 광고회사 매장 · 건물주실 — 은은한 웅성거림 */
      bgm: "bgm-office",
      amb: [["amb-office", 0.80], ["amb-crowd", 0.35]],
      sfx: ["sfx-keyboard", "sfx-paper"], gap: [8, 17]
    },
    restaurant: {                              /* 배달 전문점(식당) — 주방 + 손님 웅성거림 */
      bgm: "bgm-restaurant",
      amb: [["amb-kitchen", 0.85], ["amb-crowd", 0.70]],
      sfx: ["sfx-fry", "sfx-water", "sfx-dishes", "sfx-knife", "sfx-ding"], gap: [5, 11]
    },
    event: {                                   /* 삼국 페스티벌 · 인터뷰 */
      bgm: "bgm-event",
      amb: [["amb-cheer", 0.90]],
      sfx: [], gap: [10, 20]
    }
  };

  // 장면별 테마: 박자, 이조(반음), 코드 진행, 선율, 음색(피아노/비브라폰/기타).
  var themes = {
    title:[72,0,0,0,0], create:[76,2,1,2,1], contract:[70,-2,2,3,0],
    main:[82,0,1,1,0], settings:[68,0,3,5,2], group:[75,1,2,4,0],
    store:[86,2,0,3,2], cafe:[74,-2,1,4,0], office:[72,3,3,0,0],
    restaurant:[84,-1,2,1,2], bakery:[80,1,0,2,0], pub:[83,-3,3,3,2],
    pc:[82,2,2,4,1], gym:[88,0,1,3,0], study:[66,-1,0,5,0],
    pet:[84,3,0,1,1], pharmacy:[72,1,1,5,2], beauty:[78,-2,3,2,1],
    boss:[71,-3,2,5,0], event:[88,2,1,0,1], booking:[83,2,2,3,1],
    quest:[80,0,2,2,1], story:[68,-2,3,4,0], shop:[84,-1,1,0,2],
    staff:[79,2,3,1,0], hire:[82,1,2,0,2], staffHire:[85,0,0,4,1],
    building:[76,-1,3,3,0], estate:[74,3,2,2,2], map:[81,0,0,5,2],
    catalog:[75,-3,1,2,1], revenue:[73,2,0,0,0], ads:[82,-2,0,1,2],
    relic:[72,0,3,4,1], interview:[78,-1,2,0,0], profile:[71,2,1,4,2],
    ingredients:[84,1,3,1,2], garden:[76,3,1,5,1], closet:[78,0,0,2,2],
    status:[72,2,2,1,0], bank:[70,-3,0,3,0], alley:[82,1,1,4,2]
  };
  var menus = {
    "퀘스트":"quest","스토리":"story","상점":"shop","직원 관리":"staff",
    "점장 채용":"hire","직원 채용":"staffHire","건물 관리":"building",
    "부동산":"estate","부동산 • 지도":"map","행사·이벤트":"event","행사 섭외":"booking",
    "캐릭터 도감":"catalog","매출 관리":"revenue","광고모델 섭외":"ads",
    "명물 관리":"relic","인터뷰 전화":"interview","내 프로필":"profile",
    "식자재 구입":"ingredients","텃밭 관리":"garden","내 옷장":"closet",
    "직원 상태창":"status","은행":"bank","동네 상권":"alley"
  };
  var rooms = {
    "스터디카페":"study","카페":"cafe","건물주 사무실":"boss","광고회사":"office",
    "베이커리":"bakery","치킨":"pub","PC방":"pc","헬스":"gym","펫샵":"pet",
    "약국":"pharmacy","뷰티":"beauty","배달":"restaurant","식당":"restaurant","사무실":"office"
  };
  var ambience = { study:"cafe", bakery:"cafe", boss:"office", pub:"restaurant",
    pc:"store", gym:"store", pet:"store", pharmacy:"store", beauty:"store", booking:"event" };
  Object.keys(themes).forEach(function (key) {
    SCENES[key] = Object.assign({}, SCENES[ambience[key] || key], {bgm:"jazz-" + key});
  });

  // 16마디를 한 번 합성하고 잔향을 첫 부분에 겹쳐 끊김 없이 반복한다.
  var recentMusic = new Map(), waiting = new Map(), jazzWorker;
  function loadJazz(key) {
    if (recentMusic.has(key)) return Promise.resolve(recentMusic.get(key));
    if (waiting.has(key)) return waiting.get(key).promise;
    if (!jazzWorker) {
      jazzWorker = new Worker("cafe-jazz.js?v=1219a");
      jazzWorker.onmessage = function (e) {
        var data = e.data, task = waiting.get(data.key);
        waiting.delete(data.key);
        try {
          var buf = ctx.createBuffer(1, data.mix.length, 16000);
          buf.getChannelData(0).set(data.mix);
          if (recentMusic.size >= 3) recentMusic.delete(recentMusic.keys().next().value);
          recentMusic.set(data.key,buf);
          task.resolve(buf);
        } catch (err) { task.reject(err); }
      };
      jazzWorker.onerror = function (err) {
        jazzWorker.terminate();
        jazzWorker = null;
        waiting.forEach(function (task) { task.reject(err); });
        waiting.clear();
      };
    }
    var task = {};
    task.promise = new Promise(function (resolve,reject) {
      task.resolve = resolve;
      task.reject = reject;
    });
    jazzWorker.postMessage({key:key,spec:themes[key]});
    waiting.set(key,task);
    return task.promise;
  }

  /* ---------- 설정 ---------- */
  var prefs = readPrefs();

  function readPrefs() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem(PREF_KEY) || "{}") || {}; } catch (e) { p = {}; }
    return {
      muted: !!p.muted,
      vol: (typeof p.vol === "number" && isFinite(p.vol)) ? Math.max(0, Math.min(100, Math.round(p.vol))) : 100
    };
  }
  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  /* ---------- 오디오 그래프 ---------- */
  var ctx = null, master = null, limiter = null, unlocked = false;
  var buffers = {}, pending = {};
  var layers = [];
  var sceneName = null;
  var sfxTimer = 0, busTimer = 0, busState = "", busAt = 0;

  var oggOk = (function () {
    try {
      var a = document.createElement("audio");
      return !!(a.canPlayType && a.canPlayType('audio/ogg; codecs="vorbis"'));
    } catch (e) { return false; }
  })();

  function masterLevel() {
    return prefs.muted ? 0 : (prefs.vol / 100) * MASTER_MAX;
  }

  function loadBuffer(name) {
    if (buffers[name]) return Promise.resolve(buffers[name]);
    if (pending[name]) return pending[name];
    if (!ctx) return Promise.resolve(null);
    if (name.indexOf("jazz-") === 0) {
      var key = name.slice(5);
      return Promise.resolve().then(function () { return loadJazz(key); }).catch(function (err) {
        console.warn("[audio] 재즈 합성 실패",err);
        var fallback = ambience[key] || (["title","main","store","cafe","office","restaurant","event"].includes(key) ? key : "main");
        return loadBuffer("bgm-" + fallback);
      });
    }
    var url = BASE + name + (oggOk ? ".ogg" : ".mp3");
    pending[name] = fetch(url, { cache: "force-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error(url + " " + r.status);
        return r.arrayBuffer();
      })
      .then(function (ab) {
        return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); });
      })
      .then(function (buf) {
        buffers[name] = buf;
        delete pending[name];
        return buf;
      })
      .catch(function (err) {
        delete pending[name];
        if (window.console) console.warn("[audio] " + name + " 불러오기 실패:", err && err.message);
        return null;
      });
    return pending[name];
  }

  /* 겹 하나(배경음악 또는 환경음)를 띄운다 */
  function startLayer(name, cat, level, fade) {
    var layer = { name: name, gain: ctx.createGain(), src: null, dead: false };
    layer.gain.gain.value = 0;
    layer.gain.connect(master);
    var target = CAT[cat] * level;
    loadBuffer(name).then(function (buf) {
      if (!buf || layer.dead || !ctx) return;
      var s = ctx.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      s.connect(layer.gain);
      s.start();
      layer.src = s;
      var now = ctx.currentTime;
      layer.gain.gain.cancelScheduledValues(now);
      layer.gain.gain.setValueAtTime(layer.gain.gain.value, now);
      layer.gain.gain.linearRampToValueAtTime(target, now + fade);
    });
    return layer;
  }

  function fadeOutLayer(layer) {
    if (!layer || layer.dead) return;
    layer.dead = true;
    if (!ctx) return;
    var now = ctx.currentTime;
    var g = layer.gain.gain;
    var held = g.value;
    g.cancelScheduledValues(now);
    g.setValueAtTime(held, now);
    g.linearRampToValueAtTime(0, now + FADE);
    var src = layer.src;
    window.setTimeout(function () {
      try { if (src) src.stop(); } catch (e) {}
      try { layer.gain.disconnect(); } catch (e) {}
    }, (FADE + 0.2) * 1000);
  }

  /* 효과음 한 번 */
  function playSfx(name, opts) {
    if (!ctx || prefs.muted || document.hidden) return;
    var extra = (opts && opts.gain) || 1;
    loadBuffer(name).then(function (buf) {
      if (!buf || !ctx) return;
      var s = ctx.createBufferSource();
      s.buffer = buf;
      var g = ctx.createGain();
      g.gain.value = CAT.sfx * extra * (0.85 + Math.random() * 0.3);
      s.connect(g);
      g.connect(master);
      s.start();
      s.onended = function () { try { g.disconnect(); } catch (e) {} };
    });
  }

  /* ---------- 장면 ---------- */
  function applyScene(name) {
    var def = SCENES[name] || SCENES.title;
    window.clearTimeout(sfxTimer);
    layers.forEach(fadeOutLayer);
    layers = [];
    if (def.bgm) layers.push(startLayer(def.bgm, "bgm", 1, FADE));
    (def.amb || []).forEach(function (p) { layers.push(startLayer(p[0], "amb", p[1], FADE)); });
    if (def.sfx && def.sfx.length) scheduleSfx(def.sfx, def.gap || [8, 16]);
    if (name === "main") startBusWatch(); else stopBusWatch();
  }

  function scheduleSfx(list, gap) {
    var lo = Math.max(2, gap[0]), hi = Math.max(lo + 1, gap[1]);
    sfxTimer = window.setTimeout(function () {
      if (!sceneName || document.hidden) { scheduleSfx(list, gap); return; }
      playSfx(list[Math.floor(Math.random() * list.length)]);
      scheduleSfx(list, gap);
    }, (lo + Math.random() * (hi - lo)) * 1000);
  }

  function setScene(name) {
    name = name || "title";
    if (name === sceneName) return;
    sceneName = name;
    if (!ctx) return;                 /* 첫 탭에서 unlocked 뒤 applyScene이 돈다 */
    applyScene(name);
  }

  /* 버스가 정류장에 들어올 때 지나가는 소리 — ambient.js의 버스 상태를 본다 */
  function startBusWatch() {
    if (busTimer) return;
    busTimer = window.setInterval(function () {
      var s = null;
      try { s = window.SGBAmbient && window.SGBAmbient.snapshot && window.SGBAmbient.snapshot(); } catch (e) {}
      if (!s || !s.bus) return;
      var st = s.bus.state;
      if (st === busState) return;
      busState = st;
      if ((st === "brake" || st === "run") && s.bus.x > 85 && Date.now() - busAt > 20000) {
        busAt = Date.now();
        playSfx("sfx-bus", { gain: 0.9 });
      }
    }, 500);
  }
  function stopBusWatch() {
    if (busTimer) { window.clearInterval(busTimer); busTimer = 0; }
    busState = "";
  }

  /* ---------- 지금 장면 판별 ---------- */
  function activeScreen() {
    var ids = ["s-login", "s-create", "s-contract", "s-main"];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && el.classList.contains("is-active")) return ids[i].slice(2);
    }
    return "login";
  }

  function interiorScene() {
    var d = document.querySelector("dialog.int-dialog") || document.getElementById("int-dialog");
    if (!d || !d.open) return null;
    var h = d.querySelector(".int-head h2");
    var txt = h ? h.textContent : "";
    if (/미분양|비어/.test(txt)) return null;
    var room = Object.keys(rooms).find(function (label) { return txt.includes(label); });
    return room ? rooms[room] : "store";
  }

  function currentScene() {
    var panel = document.getElementById("betaPanel");
    var group = document.getElementById("groupPanel");
    var settings = document.getElementById("sheetWrap");
    var title = document.getElementById("panelTitle");
    var interior = interiorScene();
    if (panel && panel.open && (!interior || panel.contains(document.activeElement))) {
      return (title && menus[title.textContent.trim()]) || "main";
    }
    if (interior) return interior;
    if (group && group.open) return "group";
    if (settings && settings.classList.contains("on")) return "settings";
    var screen = activeScreen();
    return screen === "login" ? "title" : screen;
  }

  /* ---------- 첫 탭에서 소리 열기 ---------- */
  function unlock() {
    if (ctx) {
      if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { return; }
    master = ctx.createGain();
    master.gain.value = masterLevel();
    /* 소리를 키우면서 찢어지지 않게 마지막에 리미터를 둔다 */
    try {
      var lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -2;
      lim.knee.value = 0;
      lim.ratio.value = 20;
      lim.attack.value = 0.003;
      lim.release.value = 0.25;
      master.connect(lim);
      lim.connect(ctx.destination);
      limiter = lim;
    } catch (e) {
      master.connect(ctx.destination);
    }
    unlocked = true;
    applyScene(sceneName || currentScene());
    /* 열리자마자 계약서 화면이면 종이 넘기는 소리 */
    if (activeScreen() === "contract") playSfx("sfx-paper");
  }

  ["pointerdown", "touchstart", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, function once(e) {
      if (unlocked) return;
      /* 로그인 버튼처럼 앱이 직접 누르는 곳에서도 열리도록 캡처 단계에서 받는다 */
      if (e && e.type === "keydown" && (e.key === "Tab" || e.key === "Shift")) return;
      unlock();
    }, { capture: true, passive: true });
  });

  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { try { ctx.suspend(); } catch (e) {} }
    else { try { ctx.resume(); } catch (e) {} }
  });

  /* ---------- 음소거 버튼 ---------- */
  var btn = null;

  function iconSVG(muted) {
    if (muted) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.4h3.4L12 5.4v13.2L7.4 14.6H4z"/><path d="M16 9.6l4.6 4.8M20.6 9.6L16 14.4"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.4h3.4L12 5.4v13.2L7.4 14.6H4z"/><path d="M15.2 9.1a4 4 0 0 1 0 5.8"/><path d="M17.8 6.6a7.4 7.4 0 0 1 0 10.8"/></svg>';
  }

  function syncButton() {
    if (!btn) return;
    btn.innerHTML = iconSVG(prefs.muted);
    btn.setAttribute("aria-pressed", prefs.muted ? "true" : "false");
    btn.setAttribute("aria-label", prefs.muted ? "소리 켜기" : "소리 끄기");
    btn.setAttribute("title", prefs.muted ? "소리 켜기" : "소리 끄기");
    btn.classList.toggle("is-muted", prefs.muted);
    var t = document.getElementById("sgbSoundToggle");
    if (t) {
      t.textContent = prefs.muted ? "소리 꺼짐" : "소리 켜짐";
      t.setAttribute("aria-pressed", prefs.muted ? "true" : "false");
      t.classList.toggle("is-muted", prefs.muted);
    }
  }

  function toggleMute() {
    prefs.muted = !prefs.muted;
    savePrefs();
    if (!unlocked) unlock();
    applyMaster();
    syncButton();
  }

  function applyMaster() {
    if (!ctx || !master) return;
    var now = ctx.currentTime;
    var g = master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(masterLevel(), now + 0.25);
  }

  function setVolume(v) {
    prefs.vol = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
    savePrefs();
    if (prefs.muted && prefs.vol > 0) prefs.muted = false;
    applyMaster();
    syncButton();
    var r = document.getElementById("sgbVolume");
    if (r && Number(r.value) !== prefs.vol) r.value = String(prefs.vol);
  }

  function makeButton() {
    if (btn) return;
    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "sgbMute";
    btn.className = "sgb-mute";
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleMute();
    });
    document.body.appendChild(btn);
    syncButton();
  }

  /* 팝업(매장 내부·관리 패널)이 열려 있으면 그 대화상자 안으로 옮겨 맨 위 층에 둔다 */
  function hostDialog() {
    var d = document.querySelector("dialog.int-dialog");
    if (d && d.open) return d;
    var p = document.getElementById("betaPanel");
    if (p && p.open) return p;
    return null;
  }

  /* 메인 화면에서만 오른쪽 세로 메뉴 아래 빈 자리에 표시하고, 매장 내부·관리 패널·다른 화면에서는 숨긴다 */
  function placeButton() {
    if (!btn) return;
    var host = hostDialog();
    var frame = document.querySelector("#s-main .frame");
    var onMain = frame && document.getElementById("s-main") &&
      document.getElementById("s-main").classList.contains("is-active");
    if (host || !onMain) {
      btn.hidden = true;
      btn.style.display = "none";
      if (btn.parentNode !== document.body) document.body.appendChild(btn);
      return;
    }
    btn.hidden = false;
    btn.style.display = "";
    if (btn.parentNode !== document.body) document.body.appendChild(btn);
    var vw = window.innerWidth || 360, vh = window.innerHeight || 640;
    var size = Math.max(34, Math.min(52, Math.round(vw * 0.045)));
    if (frame) {
      var r = frame.getBoundingClientRect();
      /* 세로처럼 그림이 작게 들어가는 화면에서는 게임 화면 밖(위 구석)에 둔다 */
      if (r.width > 200 && r.height >= 320) {
        size = Math.max(32, Math.min(56, Math.round(r.width * 0.05)));
        btn.style.left = Math.round(r.right - size - r.width * 0.018) + "px";
        btn.style.top = Math.round(r.bottom - r.height * 0.13 - size) + "px";
        btn.style.width = size + "px";
        btn.style.height = size + "px";
        return;
      }
    }
    btn.style.left = "auto";
    btn.style.right = Math.round(Math.max(10, vw * 0.02)) + "px";
    btn.style.top = Math.round(Math.max(10, vh * 0.02)) + "px";
    btn.style.width = size + "px";
    btn.style.height = size + "px";
  }

  /* ---------- 설정(톱니) 메뉴 안의 소리 조절기 ---------- */
  function makeSheetRow() {
    var sheet = document.querySelector("#sheetWrap .sheet");
    if (!sheet || sheet.querySelector(".sgb-sound")) return;
    var box = document.createElement("div");
    box.className = "sgb-sound";
    box.innerHTML =
      '<h5>소리</h5>' +
      '<div class="sgb-sound-row">' +
        '<button type="button" id="sgbSoundToggle" class="sgb-sound-toggle" aria-pressed="false">소리 켜짐</button>' +
        '<input id="sgbVolume" class="sgb-sound-range" type="range" min="0" max="100" step="1" aria-label="소리 크기">' +
        '<span class="sgb-sound-val" id="sgbVolumeVal">80</span>' +
      '</div>' +
      '<p class="sgb-sound-note">배경음악 · 환경음 · 효과음이 함께 조절됩니다. 설정은 이 기기에 저장됩니다.</p>';
    var note = sheet.querySelector(".note");
    if (note && note.parentNode === sheet) sheet.insertBefore(box, note);
    else sheet.appendChild(box);

    var t = box.querySelector("#sgbSoundToggle");
    var r = box.querySelector("#sgbVolume");
    var v = box.querySelector("#sgbVolumeVal");
    r.value = String(prefs.vol);
    v.textContent = String(prefs.vol);
    t.addEventListener("click", function () { if (!unlocked) unlock(); toggleMute(); });
    r.addEventListener("input", function () {
      setVolume(r.value);
      v.textContent = String(prefs.vol);
    });
    r.addEventListener("change", function () { v.textContent = String(prefs.vol); });
    syncButton();
  }

  /* ---------- 화면을 따라가며 장면 맞추기 ---------- */
  var lastScreen = null;

  function refresh() {
    makeButton();
    makeSheetRow();
    var scr = activeScreen();
    if (scr !== lastScreen) {
      /* 계약서 화면에 들어오면 종이 넘기는 소리 */
      if (scr === "contract" && lastScreen !== null) playSfx("sfx-paper");
      lastScreen = scr;
    }
    var name = currentScene();
    setScene(name);
    placeButton();   /* 손님 유무·악수 연출로 그림 크기가 바뀌어도 따라간다 */
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest("#startBtn")) {
      playSfx("sfx-pen");
    }
  }, true);

  window.addEventListener("resize", placeButton);
  window.addEventListener("orientationchange", function () { window.setTimeout(placeButton, 250); });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      refresh();
      window.setInterval(refresh, 400);
    });
  } else {
    refresh();
    window.setInterval(refresh, 400);
  }

  /* ---------- 바깥에서 쓸 수 있게 ---------- */
  window.SGBAudio = {
    scene: function () { return sceneName; },
    setScene: setScene,
    sfx: playSfx,
    toggleMute: toggleMute,
    setVolume: setVolume,
    prefs: function () { return { muted: prefs.muted, vol: prefs.vol, unlocked: unlocked, context: ctx ? ctx.state : "none" }; },
    ogg: oggOk
  };
})();
