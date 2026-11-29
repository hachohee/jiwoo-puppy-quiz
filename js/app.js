/* 🎮 지우의 강아지 잡기 — 게임 진행 */
(function () {
  'use strict';

  const { CATEGORIES, RARITY, PUPPIES, QUESTIONS, BY_ID, PUPPY_BY_ID } = window.DATA;
  const SAVE_KEY = 'jiwooPuppy.v1';
  const LEVEL_STEP = 80;
  const LEVEL_TITLES = ['새싹 산책러', '간식 탐험가', '꼬리 흔들기 달인', '강아지 친구', '도감 수집가', '멍멍 박사', '전설의 친구'];

  /* ---------------- 저장 ---------------- */
  const DEFAULT_STATE = {
    xp: 0, treats: 0, caught: {}, wrong: {}, muted: false,
    answered: 0, correct: 0, recent: [], newIds: []
  };

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const s = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(raw));
      if (!s.caught || typeof s.caught !== 'object') s.caught = {};
      if (!s.wrong || typeof s.wrong !== 'object') s.wrong = {};
      if (!Array.isArray(s.recent)) s.recent = [];
      if (!Array.isArray(s.newIds)) s.newIds = [];
      return s;
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* 저장 공간이 없어도 게임은 계속 */ }
  }

  let state = load();

  /* ---------------- DOM ---------------- */
  const $ = (id) => document.getElementById(id);
  const screens = {
    home: $('screen-home'), category: $('screen-category'), encounter: $('screen-encounter'),
    quiz: $('screen-quiz'), result: $('screen-result'), dex: $('screen-dex'), review: $('screen-review')
  };
  let currentScreen = 'home';

  function showScreen(name) {
    Object.keys(screens).forEach(k => screens[k].classList.toggle('active', k === name));
    currentScreen = name;
    $('btn-back').hidden = (name === 'home');
    $('screens').scrollTop = 0;
    window.scrollTo(0, 0);
  }

  /* ---------------- 공용 ---------------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function catOf(id) { return CATEGORIES.find(c => c.id === id) || CATEGORIES[0]; }
  function levelOf(xp) { return Math.floor(xp / LEVEL_STEP) + 1; }
  function caughtCount() { return Object.keys(state.caught).length; }

  let toastTimer = null;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2100);
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    const lv = levelOf(state.xp);
    const into = state.xp % LEVEL_STEP;
    $('lv-badge').textContent = 'Lv.' + lv;
    $('lv-title').textContent = LEVEL_TITLES[Math.min(lv - 1, LEVEL_TITLES.length - 1)];
    $('xp-fill').style.width = Math.round((into / LEVEL_STEP) * 100) + '%';
    $('xp-text').textContent = into + ' / ' + LEVEL_STEP + ' XP';
    $('treat-text').textContent = '🦴 ' + state.treats;
    $('dex-pill').textContent = '🐾 ' + caughtCount() + '/' + PUPPIES.length;
    $('dex-badge').textContent = caughtCount();
    const wc = Object.keys(state.wrong).length;
    $('wrong-badge').textContent = wc;
    $('btn-review').style.opacity = wc ? '1' : '.65';
    $('btn-mute').textContent = state.muted ? '🔇' : '🔊';
    renderPeek();
  }

  function renderPeek() {
    const el = $('peek');
    if (!el) return;
    const caughtList = shuffle(PUPPIES.filter(p => state.caught[p.id])).slice(0, 1);
    const want = 4 - caughtList.length;
    const pool = shuffle(PUPPIES.filter(p => !state.caught[p.id])).slice(0, want);
    const list = caughtList.concat(pool).slice(0, 4);
    el.innerHTML = list.map(p => {
      const has = !!state.caught[p.id];
      return `<div class="peek-card${has ? ' got' : ''}">
        <div class="peek-art">${has ? window.PupArt.pupSVG(p) : window.PupArt.pupSVG(p, { silhouette: true })}</div>
        <span>${has ? escapeHtml(p.name) : '???'}</span>
      </div>`;
    }).join('');
  }

  /* ---------------- 강아지 고르기 ---------------- */
  function pickPuppy(excludeId) {
    const caughtN = caughtCount();
    const pool = PUPPIES.filter(p => p.id !== excludeId);
    const weights = pool.map(p => {
      const isCaught = !!state.caught[p.id];
      if (p.rarity === 'legend') {
        if (caughtN < 5) return 0;
        return isCaught ? 0.6 : 1.8;
      }
      if (isCaught) return 1;
      return p.rarity === 'special' ? 3 : 5;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return pool[Math.floor(Math.random() * pool.length)];
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  /* ---------------- 세션 ---------------- */
  let session = null;

  function buildPool(cat) {
    let pool = QUESTIONS.filter(q => !q.boss && (cat ? q.cat === cat : true));
    // 최근에 낸 문제는 뒤로 미루기
    const recent = state.recent || [];
    pool = pool.filter(q => recent.indexOf(q.id) === -1);
    if (pool.length < 6) pool = QUESTIONS.filter(q => !q.boss && (cat ? q.cat === cat : true));
    return shuffle(pool);
  }

  function startAdventure(catId) {
    const puppy = pickPuppy(null);
    const need = RARITY[puppy.rarity].need;
    session = {
      puppy, cat: catId || null, need, correct: 0, asked: 0,
      maxQ: need + 1, mode: 'adventure',
      pool: puppy.rarity === 'legend' ? shuffle(QUESTIONS.filter(q => q.boss)) : buildPool(catId),
      askedIds: [], current: null, gained: 0
    };
    if (!session.pool.length) session.pool = shuffle(QUESTIONS.filter(q => !q.boss));
    renderEncounter();
    showScreen('encounter');
  }

  function renderEncounter() {
    const p = session.puppy;
    const r = RARITY[p.rarity];
    $('enc-art').innerHTML = window.PupArt.pupSVG(p);
    $('enc-speech').textContent = p.hello;
    $('enc-name').textContent = p.name;
    $('enc-personality').textContent = p.personality;
    const tag = $('enc-rarity');
    tag.textContent = r.stars + ' ' + r.name;
    tag.className = 'rarity-tag ' + p.rarity;
    const already = !!state.caught[p.id];
    $('enc-need-row').innerHTML = already
      ? `이미 친구가 된 강아지예요! <span class="hearts">💖💖</span>`
      : `친구가 되려면 문제 <b>${session.need}개</b>를 맞혀요! <span class="hearts">🦴 문제를 맞히면 간식을 줄 수 있어요</span>`;
    $('btn-enc-start').textContent = already ? '🦴 또 놀아 주기' : '🦴 간식 주며 인사하기';
    if (p.rarity === 'legend' && !already) {
      $('btn-enc-start').textContent = '👑 보스 문제 도전하기';
    }
  }

  /* ---------------- 퀴즈 ---------------- */
  function nextQuestion() {
    const s = session;
    let q = null;
    // 같은 세션에서 같은 문제는 내지 않기
    for (let i = 0; i < s.pool.length; i++) {
      const cand = s.pool[i];
      if (s.askedIds.indexOf(cand.id) === -1) { q = cand; s.pool.splice(i, 1); break; }
    }
    if (!q) {
      q = QUESTIONS.filter(x => !x.boss)[Math.floor(Math.random() * QUESTIONS.filter(x => !x.boss).length)];
    }
    s.askedIds.push(q.id);
    s.current = q;
    renderQuiz(q);
    showScreen('quiz');
  }

  function renderQuiz(q) {
    const p = session.puppy;
    const c = catOf(q.cat);
    $('quiz-pup').innerHTML = window.PupArt.pupSVG(p);
    $('quiz-pup-name').textContent = session.mode === 'review' ? '복습 도우미 골든' : p.name;

    if (session.mode === 'review') {
      $('q-step').textContent = `${session.asked + 1} / ${session.total}`;
      $('quiz-meter').innerHTML = '';
    } else {
      $('q-step').textContent = `${session.asked + 1} / ${session.maxQ}`;
      $('quiz-meter').innerHTML = Array.from({ length: session.need }, (_, i) =>
        `<div class="seg${i < session.correct ? ' full' : ''}"></div>`).join('');
    }

    const chip = $('q-chip');
    chip.textContent = `${c.emoji} ${c.name}`;
    chip.style.background = c.soft;
    chip.style.color = c.color;
    $('q-text').textContent = q.q;

    const sp = $('q-speak');
    if (q.speak) { sp.hidden = false; sp.onclick = () => { window.SFX.pop(); window.speak(q.speak); }; }
    else sp.hidden = true;

    const opts = $('q-opts');
    opts.innerHTML = '';
    const letters = ['가', '나', '다', '라'];
    shuffle(q.opts).forEach((text, i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.type = 'button';
      b.innerHTML = `<span class="dot">${letters[i]}</span><span class="otx"></span>`;
      b.querySelector('.otx').textContent = text;
      b.dataset.val = text;
      b.onclick = () => answer(b, text);
      opts.appendChild(b);
    });

    $('feedback').hidden = true;
    $('feedback').scrollIntoView({ block: 'nearest' });
    session.answeredThis = false;
  }

  function answer(btn, val) {
    if (session.answeredThis) return;
    session.answeredThis = true;
    const q = session.current;
    const ok = val === q.a;
    const buttons = Array.from($('q-opts').children);
    buttons.forEach(b => {
      b.disabled = true;
      if (b.dataset.val === q.a) b.classList.add('good');
      else if (b === btn) b.classList.add('bad');
      else b.classList.add('dim');
    });

    state.answered++;
    if (ok) {
      state.correct++;
      session.correct++;
      state.treats += 1;
      session.treatsGained = (session.treatsGained || 0) + 1;
      state.xp += 8;
      session.gained += 8;
      window.SFX.correct();
      flyTreat(btn);
      if (session.mode !== 'review') {
        const segs = $('quiz-meter').children;
        if (segs[session.correct - 1]) segs[session.correct - 1].classList.add('full');
      } else {
        // 복습에서 맞히면 오답 목록에서 지우기
        delete state.wrong[q.id];
      }
    } else {
      window.SFX.wrong();
      state.wrong[q.id] = { count: (state.wrong[q.id] ? state.wrong[q.id].count : 0) + 1, at: Date.now() };
    }

    // 최근 문제 기억
    state.recent = [q.id].concat((state.recent || []).filter(x => x !== q.id)).slice(0, 24);
    save();

    const fb = $('feedback');
    fb.hidden = false;
    const title = $('fb-title');
    title.className = 'fb-title ' + (ok ? 'good' : 'bad');
    title.textContent = ok ? '🎉 정답이에요! 간식 하나 획득!' : `💛 아쉬워요! 정답은 "${q.a}"`;
    $('fb-why').textContent = q.why;

    const next = $('btn-next');
    if (session.mode === 'review') {
      const last = session.asked + 1 >= session.total;
      next.textContent = last ? '복습 끝내기 🎉' : '다음 ➜';
    } else if (session.correct >= session.need) {
      next.textContent = '친구가 되었어요! 🎉';
    } else if (session.asked + 1 >= session.maxQ) {
      next.textContent = '결과 보기';
    } else {
      next.textContent = '다음 ➜';
    }
    session.asked++;
    fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function flyTreat(fromEl) {
    if (!fromEl) return;
    const rect = fromEl.getBoundingClientRect();
    const el = document.createElement('span');
    el.className = 'fly-treat';
    el.textContent = Math.random() < 0.5 ? '🦴' : '💖';
    el.style.left = (rect.left + rect.width / 2 - 14) + 'px';
    el.style.top = (rect.top + rect.height / 2 - 14) + 'px';
    el.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  function onNext() {
    const s = session;
    if (s.mode === 'review') {
      if (s.asked >= s.total) { finishReview(); }
      else { nextReviewQuestion(); }
      return;
    }
    if (s.correct >= s.need) { finishCatch(); return; }
    if (s.asked >= s.maxQ) { finishShy(); return; }
    nextQuestion();
  }

  /* ---------------- 포획 성공 ---------------- */
  function finishCatch() {
    const p = session.puppy;
    const r = RARITY[p.rarity];
    const first = !state.caught[p.id];
    const bonus = p.rarity === 'legend' ? 80 : p.rarity === 'special' ? 45 : 30;
    const lvBefore = levelOf(state.xp);
    const treatsGiven = (session.treatsGained || 0) + 3;
    state.xp += bonus;
    session.gained += bonus;
    state.treats += 3;
    if (first) {
      state.caught[p.id] = { n: 1, at: Date.now() };
      if (state.newIds.indexOf(p.id) === -1) state.newIds.push(p.id);
    } else {
      state.caught[p.id].n = (state.caught[p.id].n || 1) + 1;
    }
    const lvAfter = levelOf(state.xp);
    save();

    $('res-burst').textContent = first ? '🎉' : '💞';
    $('res-title').textContent = first ? '잡았다! 친구가 되었어요!' : '또 만났다!';
    $('res-art').innerHTML = window.PupArt.pupSVG(p);
    $('res-name').textContent = `${r.stars} ${p.name}`;
    $('res-desc').textContent = first ? p.desc : `이미 친구지만 또 만나서 반가워요! ${p.personality} ${p.name}가 꼬리를 흔들어요.`;
    $('res-rewards').innerHTML =
      `<span class="reward">✨ +${session.gained} XP</span>` +
      `<span class="reward">🦴 +${treatsGiven} 간식</span>` +
      (first ? `<span class="reward">📖 도감 등록!</span>` : `<span class="reward">💖 친구 ${state.caught[p.id].n}번째</span>`);

    $('btn-res-dex').hidden = false;
    $('btn-res-again').textContent = '또 만나러 가기';
    showScreen('result');
    window.SFX.fanfare();
    confettiBurst(first ? 140 : 70);
    if (lvAfter > lvBefore) {
      setTimeout(() => {
        toast(`🎊 레벨 업! Lv.${lvAfter} ${LEVEL_TITLES[Math.min(lvAfter - 1, LEVEL_TITLES.length - 1)]}`);
        window.SFX.levelup();
      }, 700);
    }
    renderHome();
  }

  /* ---------------- 도망(아직 부끄러움) ---------------- */
  function finishShy() {
    const p = session.puppy;
    $('res-burst').textContent = '🌱';
    $('res-title').textContent = `${p.name}가 아직 부끄러워해요`;
    $('res-art').innerHTML = window.PupArt.pupSVG(p);
    $('res-name').textContent = p.personality;
    $('res-desc').textContent = `${p.name}가 "다음에 또 놀자!" 하고 손을 흔들었어요. 틀린 문제는 📝 오답에서 다시 볼 수 있어요. 다시 도전하면 꼭 친구가 될 수 있어요!`;
    $('res-rewards').innerHTML = session.gained > 0
      ? `<span class="reward">✨ +${session.gained} XP</span><span class="reward">📝 오답 저장됨</span>`
      : `<span class="reward">🌱 천천히 해도 괜찮아요</span><span class="reward">📝 오답 저장됨</span>`;
    $('btn-res-dex').hidden = true;
    $('btn-res-again').textContent = '한 번 더 도전하기 🦴';
    showScreen('result');
    window.SFX.shy();
    save();
    renderHome();
  }

  /* ---------------- 복습 ---------------- */
  let reviewSession = null;

  function renderReview() {
    const ids = Object.keys(state.wrong);
    const list = $('review-list');
    $('review-sub').textContent = ids.length
      ? `틀린 문제 ${ids.length}개를 다시 맞히면 목록에서 사라져요!`
      : '지금은 틀린 문제가 없어요. 멋져요!';
    if (!ids.length) {
      list.innerHTML = `<div class="review-empty">🎉 오답이 하나도 없어요!<br>새로운 강아지를 만나러 갈까요?</div>`;
      $('btn-review-start').disabled = true;
      $('btn-review-start').textContent = '다시 풀 문제가 없어요';
      return;
    }
    $('btn-review-start').disabled = false;
    $('btn-review-start').textContent = `${ids.length}문제 다시 풀기`;
    list.innerHTML = ids.slice(0, 30).map((id, i) => {
      const q = BY_ID[id];
      if (!q) return '';
      const c = catOf(q.cat);
      return `<div class="review-item">
        <span class="n">${i + 1}</span>
        <div><div>${escapeHtml(q.q)}</div><small>${c.emoji} ${c.name} · 정답: ${escapeHtml(q.a)}</small></div>
      </div>`;
    }).join('');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function startReview() {
    const ids = shuffle(Object.keys(state.wrong)).slice(0, 8);
    if (!ids.length) return;
    reviewSession = { ids, idx: 0, right: 0 };
    session = {
      puppy: PUPPY_BY_ID.golden, cat: null, need: 0, correct: 0, asked: 0,
      maxQ: ids.length, total: ids.length, mode: 'review',
      pool: ids.map(id => BY_ID[id]).filter(Boolean), askedIds: [], current: null, gained: 0
    };
    nextReviewQuestion();
  }

  function nextReviewQuestion() {
    const s = session;
    const q = s.pool[s.asked];
    if (!q) { finishReview(); return; }
    s.current = q;
    s.askedIds.push(q.id);
    renderQuiz(q);
    showScreen('quiz');
  }

  function finishReview() {
    const right = Math.max(0, session.total - Object.keys(state.wrong).length);
    $('res-burst').textContent = '🎉';
    $('res-title').textContent = '복습 완료!';
    $('res-art').innerHTML = window.PupArt.pupSVG(PUPPY_BY_ID.golden);
    $('res-name').textContent = right > 0 ? `${right}문제를 더 맞혔어요!` : '끝까지 해냈어요!';
    $('res-desc').textContent = Object.keys(state.wrong).length
      ? `아직 ${Object.keys(state.wrong).length}개가 남았어요. 📝 오답에서 다시 도전할 수 있어요.`
      : '오답을 모두 해결했어요! 정말 대단해요 🎊';
    $('res-rewards').innerHTML = `<span class="reward">✨ +${session.gained} XP</span>`;
    $('btn-res-dex').hidden = false;
    $('btn-res-again').textContent = '또 만나러 가기';
    showScreen('result');
    window.SFX.fanfare();
    confettiBurst(100);
    save();
    renderHome();
  }

  /* ---------------- 도감 ---------------- */
  function renderDex() {
    const order = { common: 0, special: 1, legend: 2 };
    const sorted = PUPPIES.slice().sort((a, b) => order[a.rarity] - order[b.rarity]);
    $('dex-progress').textContent = `${caughtCount()} / ${PUPPIES.length}`;
    const allDone = caughtCount() === PUPPIES.length;
    $('dex-complete').hidden = !allDone;
    const legend = Object.keys(RARITY).map(k => {
      const r = RARITY[k];
      return `<span style="background:${r.soft};color:${r.color}">${r.stars} ${r.name}</span>`;
    }).join('');
    $('dex-legend').innerHTML = legend;

    $('dex-grid').innerHTML = sorted.map(p => {
      const got = !!state.caught[p.id];
      const isNew = state.newIds.indexOf(p.id) !== -1;
      return `<button class="dex-card${got ? '' : ' locked'}${p.rarity === 'legend' ? ' legend-card' : ''}" data-pup="${p.id}">
        <div class="art">${got ? window.PupArt.pupSVG(p) : window.PupArt.pupSVG(p, { silhouette: true })}</div>
        <span class="nm">${got ? escapeHtml(p.name) : '???'}</span>
        <span class="rt">${RARITY[p.rarity].stars}</span>
        ${got && state.caught[p.id].n > 1 ? `<span class="count">×${state.caught[p.id].n}</span>` : ''}
        ${isNew ? '<span class="new-tag">NEW</span>' : ''}
      </button>`;
    }).join('');

    Array.from($('dex-grid').children).forEach(el => {
      el.onclick = () => {
        window.SFX.pop();
        openPuppy(el.dataset.pup);
      };
    });
    // NEW 표시는 한 번 본 것으로 처리
    state.newIds = [];
    save();
  }

  function openPuppy(id) {
    const p = PUPPY_BY_ID[id];
    if (!p) return;
    const got = !!state.caught[p.id];
    const r = RARITY[p.rarity];
    const body = $('sheet-body');
    if (got) {
      body.innerHTML = `
        <div class="sheet-art">${window.PupArt.pupSVG(p)}</div>
        <h3 class="sheet-name">${escapeHtml(p.name)}</h3>
        <p class="sheet-en">${escapeHtml(p.en)}</p>
        <span class="sheet-badge" style="background:${r.soft};color:${r.color}">${r.stars} ${r.name} · ${escapeHtml(p.personality)}</span>
        <p class="sheet-desc">${escapeHtml(p.desc)}</p>
        <p class="sheet-meta">만난 횟수 ${state.caught[p.id].n}번 · 친구가 된 날 ${new Date(state.caught[p.id].at).toLocaleDateString('ko-KR')}</p>`;
    } else {
      body.innerHTML = `
        <div class="sheet-art">${window.PupArt.pupSVG(p, { silhouette: true })}</div>
        <h3 class="sheet-name">???</h3>
        <p class="sheet-en">${r.stars} ${r.name} 강아지</p>
        <span class="sheet-badge" style="background:${r.soft};color:${r.color}">아직 만나지 못했어요</span>
        <p class="sheet-desc">문제를 풀고 간식을 주면 이 강아지가 나타날지도 몰라요!</p>`;
    }
    $('sheet').hidden = false;
  }

  function closeSheet() { $('sheet').hidden = true; }

  /* ---------------- 색종이 ---------------- */
  const canvas = $('confetti');
  const ctx = canvas.getContext('2d');
  let parts = [];
  let rafId = null;

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', sizeCanvas);

  const CONF_COLORS = ['#FF9C86', '#FFD05C', '#7FD8B4', '#7FC2F2', '#B69CF3', '#FFB3C7', '#FFE89A'];

  function confettiBurst(n) {
    sizeCanvas();
    const r = canvas.getBoundingClientRect();
    for (let i = 0; i < (n || 100); i++) {
      parts.push({
        x: r.width / 2 + (Math.random() - 0.5) * r.width * 0.5,
        y: r.height * 0.32 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 10 - 3,
        g: 0.24 + Math.random() * 0.12,
        s: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)],
        life: 1
      });
    }
    if (!rafId) rafId = requestAnimationFrame(drawConfetti);
  }

  function drawConfetti() {
    const r = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);
    parts.forEach(p => {
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.006;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    });
    parts = parts.filter(p => p.life > 0 && p.y < r.height + 40);
    if (parts.length) rafId = requestAnimationFrame(drawConfetti);
    else { rafId = null; ctx.clearRect(0, 0, r.width, r.height); }
  }

  /* ---------------- 이벤트 연결 ---------------- */
  function bind() {
    $('btn-mute').onclick = () => {
      state.muted = !state.muted;
      window.SFX.setMuted(state.muted);
      $('btn-mute').textContent = state.muted ? '🔇' : '🔊';
      save();
      if (!state.muted) window.SFX.pop();
      toast(state.muted ? '소리를 껐어요 🔇' : '소리를 켰어요 🔊');
    };

    $('btn-back').onclick = () => {
      window.SFX.tap();
      if (currentScreen === 'quiz' && session && session.mode === 'review') { showScreen('review'); renderReview(); return; }
      if (currentScreen === 'result') { showScreen('home'); renderHome(); return; }
      showScreen('home'); renderHome();
    };

    $('btn-adventure').onclick = () => { window.SFX.tap(); startAdventure(null); };
    $('btn-category').onclick = () => { window.SFX.tap(); renderCategory(); showScreen('category'); };

    $('cat-grid').onclick = null;
    $('btn-cat-random').onclick = () => { window.SFX.tap(); startAdventure(null); };
    $('btn-cat-cancel').onclick = () => { showScreen('home'); };

    $('btn-enc-start').onclick = () => { window.SFX.pop(); session.correct = 0; session.asked = 0; nextQuestion(); };
    $('btn-enc-skip').onclick = () => {
      window.SFX.tap();
      const old = session.puppy.id;
      const puppy = pickPuppy(old);
      const need = RARITY[puppy.rarity].need;
      session = {
        puppy, cat: session.cat, need, correct: 0, asked: 0, maxQ: need + 1, mode: 'adventure',
        pool: puppy.rarity === 'legend' ? shuffle(QUESTIONS.filter(q => q.boss)) : buildPool(session.cat),
        askedIds: [], current: null, gained: 0
      };
      renderEncounter();
    };

    $('btn-next').onclick = () => { window.SFX.pop(); onNext(); };

    $('btn-res-again').onclick = () => {
      window.SFX.tap();
      if (session && session.mode === 'review') { startAdventure(null); return; }
      if (session && session.correct >= session.need) { startAdventure(session.cat); return; }
      // 부끄러웠던 강아지에게 재도전
      const p = session.puppy;
      const need = RARITY[p.rarity].need;
      session = {
        puppy: p, cat: session.cat, need, correct: 0, asked: 0, maxQ: need + 1, mode: 'adventure',
        pool: p.rarity === 'legend' ? shuffle(QUESTIONS.filter(q => q.boss)) : buildPool(session.cat),
        askedIds: [], current: null, gained: 0
      };
      renderEncounter();
      showScreen('encounter');
    };
    $('btn-res-dex').onclick = () => { window.SFX.tap(); renderDex(); showScreen('dex'); };

    $('btn-dex').onclick = () => { window.SFX.tap(); renderDex(); showScreen('dex'); };
    $('btn-dex-home').onclick = () => { showScreen('home'); renderHome(); };

    $('btn-review').onclick = () => { window.SFX.tap(); renderReview(); showScreen('review'); };
    $('btn-review-start').onclick = () => { window.SFX.pop(); startReview(); };
    $('btn-review-home').onclick = () => { showScreen('home'); renderHome(); };

    $('sheet-bg').onclick = closeSheet;
    $('sheet-close').onclick = closeSheet;

    document.addEventListener('keydown', (e) => {
      if (currentScreen !== 'quiz') return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx > -1) {
        const b = $('q-opts').children[idx];
        if (b && !b.disabled) b.click();
      }
      if (e.key === 'Enter' && !$('feedback').hidden) $('btn-next').click();
    });
  }

  function renderCategory() {
    $('cat-grid').innerHTML = CATEGORIES.map(c => {
      const n = QUESTIONS.filter(q => q.cat === c.id && !q.boss).length;
      return `<button class="cat-card" data-cat="${c.id}" style="background:${c.soft}">
        <span class="emo">${c.emoji}</span>
        <b style="color:${c.color}">${c.name}</b>
        <span>${c.desc}<br>문제 ${n}개</span>
      </button>`;
    }).join('');
    Array.from($('cat-grid').children).forEach(el => {
      el.onclick = () => { window.SFX.tap(); startAdventure(el.dataset.cat); };
    });
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    window.SFX.setMuted(!!state.muted);
    $('hero-art').innerHTML = window.PupArt.pupSVG(PUPPY_BY_ID.golden, { plain: false });
    bind();
    renderHome();
    renderCategory();
    sizeCanvas();
    // 첫 터치에서 오디오 잠금 해제 (모바일)
    document.addEventListener('pointerdown', () => window.SFX.unlock(), { once: true });

    // 오프라인(PWA) 지원
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    window.__jiwooGame = { state, pickPuppy, get session() { return session; } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
