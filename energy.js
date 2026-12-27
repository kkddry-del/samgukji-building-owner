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
  w.SGBEnergy={MAX,STEP,state,spend,begin,started,exchange,notice,actionCost,payAction,runAction};
})(typeof window !== 'undefined' ? window : globalThis);
