/* Persistent player energy and shop exchange. No server or real-money billing changes. */
(function (w) {
  'use strict';
  const MAX = 150, STEP = 5 * 60 * 1000;
  const time = n => Number.isFinite(n) ? n : Date.now();
  const clamp = (x, max) => Math.min(max, Math.max(0, Math.floor(Number(x) || 0)));
  function state(b, now) {
    if (!b) return null;
    now = time(now);
    if (!b.energyState || typeof b.energyState !== 'object') b.energyState = {value: MAX, at: now, started: {}};
    const e = b.energyState;
    e.value = clamp(e.value, MAX);
    if (!e.started || typeof e.started !== 'object' || Array.isArray(e.started)) e.started = {};
    if (!Number.isFinite(e.at) || e.at > now || e.at <= 0) e.at = now;
    if (e.value >= MAX) e.at = now;
    else {
      const n = Math.floor((now - e.at) / STEP);
      if (n > 0) { e.value = Math.min(MAX, e.value + n); e.at = e.value === MAX ? now : e.at + n * STEP; }
    }
    return e;
  }
  function spend(b, n, now) {
    now = time(now); const e = state(b, now);
    if (!e || !Number.isInteger(n) || n < 0 || e.value < n) return false;
    if (e.value === MAX) e.at = now;
    e.value -= n; return true;
  }
  function begin(b, id, now) {
    const e = state(b, now);
    if (!e || !id) return {ok:false};
    if (e.started[id] === true) return {ok:true, already:true};
    if (!spend(b, 5, now)) return {ok:false, reason:'energy'};
    e.started[id] = true; return {ok:true};
  }
  function started(b, id) { const e=state(b); return !!(e && e.started[id] === true); }
  function exchange(b, qty, price, now) {
    now=time(now); const e=state(b, now);
    if (!e || ![10,50,100].includes(qty) || price !== qty / 10) return {ok:false, reason:'pack'};
    const d=Math.max(0,Math.floor(Number(b.diamonds)||0));
    if (e.value + qty > MAX) return {ok:false, reason:'cap'};
    if (d < price) return {ok:false, reason:'diamonds'};
    b.diamonds=d-price; e.value+=qty;
    if (e.value === MAX) e.at=now;
    return {ok:true, value:e.value, diamonds:b.diamonds};
  }
  function notice() {
    const el=typeof document !== 'undefined' && document.getElementById('toast');
    if (el) {
      el.textContent='에너지가 부족합니다 · 5분마다 1개 회복';
      el.classList.add('on'); w.clearTimeout(w.__sgbEnergyToast);
      w.__sgbEnergyToast=w.setTimeout(()=>el.classList.remove('on'),3200);
    }
  }
  /* ── 2027-01-01 (#72458 · #72470 · #72483) — 에너지·다이아 부족 공용 팝업 ─────────────────────────
     에너지·다이아가 모자랄 때 눈에 띄는 카드 팝업을 띄운다. 디자인·동작은 두 종류가 완전히 같다.
     · 제목   에너지 → "현재 에너지가 부족합니다." / 다이아 → "다이아가 부족합니다."
     · 보조   작은 다른 색(틸블루) 글씨 — 에너지: 필요·보유 칩 + 자연 회복까지 남은 시간,
              다이아: 필요·보유·부족 개수 칩.
     · 버튼   [에너지 충전]·[닫기] / [다이아 구매]·[닫기] — 충전·구매는 팝업을 닫고 상점의 해당 탭을 연다.
     · Esc · 바깥 클릭 · [닫기] 는 팝업만 닫는다(열려 있던 창·화면은 그대로). */
  function rechargeText(b, need, now) {
    const nowMs = time(now);
    const e = state(b, nowMs);
    if (!e) return '';
    const gap = Math.max(1, Math.floor(Number(need) || 1)) - e.value;
    if (gap <= 0) return '';
    /* 다음 에너지는 e.at + STEP 마다 1개씩 온다 — gap 개를 채우려면 e.at + gap*STEP 까지 남은 시간. */
    const ms = Math.max(0, e.at + gap * STEP - nowMs);
    const mins = Math.max(1, Math.ceil(ms / 60000));
    const span = mins < 60 ? mins + '분' : Math.floor(mins / 60) + '시간' + (mins % 60 ? ' ' + (mins % 60) + '분' : '');
    return '약 ' + span + ' 후에 자동으로 충전됩니다.';
  }
  function openShopCategory(category, otherDialog) {
    const doc = w.document;
    /* 상점(#betaPanel)이 아닌 다른 대화상자(가이드 카드 창 등)에서 열었으면 그 창은 닫고 상점만 남긴다. */
    if (otherDialog && otherDialog.tagName === 'DIALOG' && otherDialog.id !== 'betaPanel' && typeof otherDialog.close === 'function') {
      try { otherDialog.close(); } catch (err) {}
    }
    if (typeof w.SGBOpenPanel === 'function') {
      w.SGBOpenPanel('shop', {category: category});
      /* 화면을 갈아끼우면서 포커스가 사라지면 대화상자 첫 버튼(닫기)에 파란 포커스 테두리가 남는다 — 포커스를 비운다. */
      const ae = doc && doc.activeElement;
      if (ae && ae !== doc.body && typeof ae.blur === 'function') { try { ae.blur(); } catch (err) {} }
      return true;
    }
    return false;
  }
  function showShortagePopup(opts) {
    opts = opts || {};
    const doc = w.document;
    if (!doc || !doc.body) return null;
    const prev = doc.getElementById('sgbShortageBackdrop');
    if (prev) prev.remove();
    const kind = opts.kind === 'diamond' ? 'diamond' : 'energy';
    const isEnergy = kind === 'energy';
    const business = opts.business && typeof opts.business === 'object' ? opts.business : null;
    const need = Math.max(0, Math.floor(Number(opts.need) || 0));
    let have = Number.isFinite(Number(opts.have)) ? Math.max(0, Math.floor(Number(opts.have))) : null;
    if (have === null) have = business ? (isEnergy ? state(business).value : Math.max(0, Math.floor(Number(business.diamonds) || 0))) : 0;
    const mark = isEnergy ? '⚡' : '◆';
    const fmt = n => Math.floor(Number(n) || 0).toLocaleString('ko-KR');
    const create = (tag, cls, text) => {
      const el = doc.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = text;
      return el;
    };
    const backdrop = create('div', 'sgb-short-backdrop is-' + kind);
    backdrop.id = 'sgbShortageBackdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'sgbShortTitle');
    backdrop.setAttribute('aria-describedby', 'sgbShortSub');
    const pop = create('div', 'sgb-short-pop is-' + kind);
    pop.setAttribute('data-short-kind', kind);
    pop.setAttribute('tabindex', '-1');
    const ico = create('span', 'sgb-short-ico', mark);
    ico.setAttribute('aria-hidden', 'true');
    const title = create('h3', 'sgb-short-title', isEnergy ? '현재 에너지가 부족합니다.' : '다이아가 부족합니다.');
    title.id = 'sgbShortTitle';
    const sub = create('p', 'sgb-short-sub', isEnergy
      ? '필요 ' + mark + fmt(need) + ' · 보유 ' + mark + fmt(have)
      : '필요 ' + mark + fmt(need) + ' · 보유 ' + mark + fmt(have) + ' (' + mark + fmt(Math.max(0, need - have)) + ' 부족)');
    sub.id = 'sgbShortSub';
    pop.append(ico, title, sub);
    if (isEnergy) {
      const timerText = rechargeText(business, need, Date.now());
      if (timerText) pop.append(create('p', 'sgb-short-timer', timerText));
    }
    const actions = create('div', 'sgb-short-actions');
    const go = create('button', 'sgb-short-btn is-go', opts.actionLabel || (isEnergy ? '에너지 충전' : '다이아 구매'));
    go.type = 'button';
    go.setAttribute('data-short-action', kind);
    const closeBtn = create('button', 'sgb-short-btn is-close', '닫기');
    closeBtn.type = 'button';
    closeBtn.setAttribute('data-short-close', kind);
    actions.append(go, closeBtn);
    pop.append(actions);
    backdrop.append(pop);
    const openDialogs = doc.querySelectorAll('dialog[open]');
    const hostDialog = openDialogs.length ? openDialogs[openDialogs.length - 1] : null;
    const prevFocus = doc.activeElement;
    let closed = false;
    function teardown() {
      if (closed) return;
      closed = true;
      doc.removeEventListener('keydown', onKey, true);
      if (hostDialog) hostDialog.removeEventListener('cancel', onCancel);
      backdrop.remove();
      if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus({preventScroll: true}); } catch (err) {}
      }
    }
    function onCancel(e) {
      /* Esc — 팝업만 닫고 열려 있던 창(스토리·가이드·상점)은 그대로 둔다. */
      e.preventDefault();
      e.stopPropagation();
      teardown();
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        teardown();
      }
    }
    go.addEventListener('click', function () {
      const host = hostDialog;
      teardown();
      if (typeof opts.onAction === 'function') { opts.onAction(); return; }
      openShopCategory(opts.category || (isEnergy ? '에너지 충전' : '다이아 충전'), host);
    });
    closeBtn.addEventListener('click', function () { teardown(); });
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) teardown(); });
    doc.addEventListener('keydown', onKey, true);
    if (hostDialog) hostDialog.addEventListener('cancel', onCancel);
    (hostDialog || doc.body).append(backdrop);
    /* 카드 자체에 초점을 둔다 — 버튼에 초점이 가면 파란 포커스 테두리가 생겨 디자인이 지저분해진다.
       키보드 Tab 으로는 두 버튼에 그대로 닿는다. */
    try { pop.focus({preventScroll: true}); } catch (err) {}
    return backdrop;
  }
  function showEnergyShort(business, need) {
    return showShortagePopup({kind: 'energy', need: need === undefined ? 5 : need, business: business});
  }
  function showDiamondShort(business, need, have) {
    return showShortagePopup({kind: 'diamond', need: need, business: business, have: have});
  }
  function actionCost(b, context) {
    const story=w.SGBQuestStory;
    const active=story && story.autoTarget && story.autoTarget(b);
    if (active && started(b,active.id) && context && story.presentation) {
      const p=story.presentation(active.chapter,b);
      const q=p && p.quests && p.quests.find(x=>x.id===active.id);
      if(q && (Array.isArray(context)?context.includes(q.go):q.go===context)) return 0;
    }
    return 1;
  }
  function payAction(b, context) {
    if (!b) return false;
    if (!actionCost(b,context)) return true;
    if (!spend(b,1)) { notice(); return false; }
    return true;
  }
  // Guard synchronous UI operations: a no-op (validation failure, merely opening a dialog)
  // never spends a point. The caller persists the confirmed mutation and any refund.
  function runAction(b,context,fn,save) {
    if(!b) return fn();
    const serialize=()=>JSON.stringify(b,(key,v)=>key==="energyState"?undefined:v);
    const old=state(b).value;
    if(!payAction(b,context)) return;
    const before=serialize();
    try { return fn(); } finally {
      const e=state(b);
      if(serialize()===before && e.value<old) { e.value=old; if(old===MAX)e.at=Date.now(); }
      if(typeof save==="function") save();
    }
  }
  w.SGBEnergy={MAX,STEP,state,spend,begin,started,exchange,notice,actionCost,payAction,runAction,
    rechargeText,showShortagePopup,showEnergyShort,showDiamondShort};
  w.SGBShowShortagePopup=showShortagePopup;
})(typeof window !== 'undefined' ? window : globalThis);
