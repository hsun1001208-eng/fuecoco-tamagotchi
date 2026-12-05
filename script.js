(() => {
  'use strict';
  const KEY = 'fuecoco-v1';
  const MAX_OFFLINE_MIN = 480;   // 離線最多結算 8 小時
  const MAX_POOPS = 4;
  const RATE = {                  // 每分鐘變化量
    awake:  { hunger: -0.6, energy: -0.4, mood: -0.3 },
    asleep: { hunger: -0.15, energy: 2.0, mood: 0 }
  };
  const FOODS = {
    berry: { hunger: 18, mood: 4,  poop: 0 },
    curry: { hunger: 32, mood: 10, poop: 0.35 },
    feast: { hunger: 50, mood: 14, poop: 0.7 }
  };

  const $ = s => document.querySelector(s);
  const app = $('#app'), pet = $('#pet'), msgEl = $('#msg'), poopsEl = $('#poops'), fx = $('#fx');
  const menu = $('#menu'), bSleep = $('#bSleep'), bFeed = $('#bFeed'), cnt = $('#cnt');
  const clamp = v => Math.max(0, Math.min(100, v));
  const rnd = (a, b) => a + Math.random() * (b - a);

  const fresh = () => ({ hunger: 80, mood: 80, energy: 90, aff: 0, sleeping: false, poops: [], last: Date.now(), nextPoop: Date.now() + rnd(2, 4) * 60000 });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = fresh(); }

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  /* ---------- 時間推進 ---------- */
  function advance(min) {
    const r = S.sleeping ? RATE.asleep : RATE.awake;
    let moodDrop = r.mood;
    if (!S.sleeping) {
      moodDrop -= S.poops.length * 0.25;
      if (S.hunger < 20) moodDrop -= 0.3;
      if (S.energy < 15) moodDrop -= 0.3;
    }
    S.hunger = clamp(S.hunger + r.hunger * min);
    S.energy = clamp(S.energy + r.energy * min);
    S.mood = clamp(S.mood + moodDrop * min);
    if (S.sleeping && S.energy >= 100) { wake(true); }
  }

  function catchUp() {
    const now = Date.now();
    const min = Math.min((now - S.last) / 60000, MAX_OFFLINE_MIN);
    S.last = now;
    if (min <= 0) return;
    advance(min);
    if (!S.sleeping) {
      const n = Math.min(MAX_POOPS - S.poops.length, Math.floor(min / 4));
      for (let i = 0; i < n; i++) addPoop(true);
    }
  }

  /* ---------- 便便 ---------- */
  function addPoop(silent) {
    if (S.poops.length >= MAX_POOPS) return;
    S.poops.push({ id: Date.now() + Math.random(), x: rnd(8, 82), y: rnd(58, 88) });
    S.nextPoop = Date.now() + rnd(3, 6) * 60000;
    if (!silent) say('有便便，點一下清掉牠。');
  }
  function renderPoops() {
    const have = new Set([...poopsEl.children].map(e => e.dataset.id));
    S.poops.forEach(p => {
      if (have.has(String(p.id))) return;
      const b = document.createElement('button');
      b.className = 'poop'; b.dataset.id = p.id; b.setAttribute('aria-label', '清理便便');
      b.style.left = p.x + '%'; b.style.top = p.y + '%';
      b.innerHTML = '<i></i>';
      b.addEventListener('click', () => clearPoop(p.id, b));
      poopsEl.appendChild(b);
    });
    const ids = new Set(S.poops.map(p => String(p.id)));
    [...poopsEl.children].forEach(e => { if (!ids.has(e.dataset.id) && !e.classList.contains('gone')) e.remove(); });
    cnt.hidden = !S.poops.length; cnt.textContent = S.poops.length;
  }
  function clearPoop(id, el) {
    S.poops = S.poops.filter(p => p.id !== id);
    el.classList.add('gone'); setTimeout(() => el.remove(), 300);
    S.mood = clamp(S.mood + 3);
    cnt.hidden = !S.poops.length; cnt.textContent = S.poops.length;
    say(S.poops.length ? '還有便便。' : '乾淨了，心情變好了。');
    update(); save();
  }

  /* ---------- 互動 ---------- */
  let petAt = 0;
  pet.addEventListener('click', e => {
    if (S.sleeping) return say('噓，牠正在睡覺。');
    const now = Date.now(); if (now - petAt < 350) return; petAt = now;
    S.aff++; S.mood = clamp(S.mood + 4);
    pet.classList.remove('bounce'); void pet.offsetWidth; pet.classList.add('bounce');
    const r = pet.getBoundingClientRect(), f = fx.getBoundingClientRect();
    for (let i = 0; i < 3; i++) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      h.setAttribute('class', 'heart'); h.innerHTML = '<use href="#i-heart"/>';
      h.style.left = (r.left - f.left + r.width * rnd(.3, .7)) + 'px';
      h.style.top = (r.top - f.top + r.height * rnd(.05, .3)) + 'px';
      h.style.animationDelay = i * 120 + 'ms';
      fx.appendChild(h); setTimeout(() => h.remove(), 1600);
    }
    say(['呆呆地笑了。', '尾巴晃了一下。', '牠很開心。'][Math.floor(Math.random() * 3)]);
    update(); save();
  });

  bFeed.addEventListener('click', () => {
    if (S.sleeping) return say('牠在睡覺，等醒來再餵。');
    menu.hidden = !menu.hidden;
  });
  menu.addEventListener('click', e => {
    const btn = e.target.closest('[data-food]'); if (!btn) return;
    const f = FOODS[btn.dataset.food];
    menu.hidden = true;
    if (S.hunger >= 97) return say('吃不下了，肚子已經很飽。');
    S.hunger = clamp(S.hunger + f.hunger); S.mood = clamp(S.mood + f.mood);
    if (Math.random() < f.poop) S.nextPoop = Math.min(S.nextPoop, Date.now() + 25000);
    pet.classList.add('eat'); setTimeout(() => pet.classList.remove('eat'), 1300);
    say('大口吃下去了。');
    update(); save();
  });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('#menu,#bFeed')) menu.hidden = true; });

  $('#bClean').addEventListener('click', () => {
    if (!S.poops.length) return say('現在很乾淨。');
    const n = S.poops.length;
    S.poops = []; S.mood = clamp(S.mood + 3 * n);
    [...poopsEl.children].forEach(el => { el.classList.add('gone'); setTimeout(() => el.remove(), 300); });
    cnt.hidden = true; say('全部清乾淨了。'); update(); save();
  });

  bSleep.addEventListener('click', () => S.sleeping ? wake(false) : sleep());
  function sleep() { S.sleeping = true; menu.hidden = true; say('晚安，呆火鱷睡著了。'); update(); save(); }
  function wake(auto) {
    S.sleeping = false;
    if (!auto && S.energy < 50) { S.mood = clamp(S.mood - 6); say('還沒睡飽，有點不高興。'); }
    else say(auto ? '睡飽了，天亮了。' : '早安。');
    update(); save();
  }

  /* ---------- 畫面 ---------- */
  let msgTimer;
  function say(t) {
    msgEl.textContent = t; msgEl.style.opacity = 1;
    clearTimeout(msgTimer); msgTimer = setTimeout(idleMsg, 4000);
  }
  function idleMsg() {
    let t = '今天也慢悠悠的。';
    if (S.sleeping) t = '睡眠中，體力恢復中。';
    else if (S.hunger < 25) t = '肚子餓了。';
    else if (S.poops.length >= 2) t = '周圍有點髒。';
    else if (S.energy < 20) t = '好想睡。';
    else if (S.mood < 30) t = '看起來沒精神，摸摸牠吧。';
    else if (S.mood > 80) t = '心情很好。';
    msgEl.textContent = t;
  }

  function update() {
    ['hunger', 'mood', 'energy'].forEach(k => {
      const el = $(`.stat[data-k=${k}]`);
      el.querySelector('b').style.width = S[k] + '%';
      el.classList.toggle('low', S[k] < 20);
    });
    $('#bond').textContent = '親密度 Lv.' + (1 + Math.floor(S.aff / 20));
    app.classList.toggle('night', S.sleeping);
    app.classList.toggle('asleep', S.sleeping);
    document.querySelector('meta[name=theme-color]').content = S.sleeping ? '#1a2145' : '#d8eef0';
    pet.classList.toggle('sleep', S.sleeping);
    pet.classList.toggle('sad', !S.sleeping && (S.mood < 30 || S.hunger < 20));
    pet.classList.toggle('happy', !S.sleeping && !(S.mood < 30 || S.hunger < 20));
    bSleep.querySelector('span').textContent = S.sleeping ? '起床' : '睡覺';
    bSleep.querySelector('use').setAttribute('href', S.sleeping ? '#i-sun' : '#i-moon');
    bFeed.disabled = S.sleeping; $('#bClean').disabled = S.sleeping;
    renderPoops();
  }

  /* ---------- 主迴圈 ---------- */
  let ticks = 0;
  function tick() {
    const now = Date.now();
    advance((now - S.last) / 60000); S.last = now;
    if (!S.sleeping && now >= S.nextPoop) addPoop(false);
    if (++ticks % 5 === 0) save();
    if (ticks % 6 === 0 && !msgTimer) idleMsg();
    update();
  }

  catchUp(); update(); idleMsg(); save();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { catchUp(); update(); } });
  window.addEventListener('pagehide', save);
})();
