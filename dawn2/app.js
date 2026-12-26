/* ===== DAWN SANCTUARY 2.0 MAIN APP (CONCEPT A / B / A+B SWITCHER + 10-YEAR ECONOMY + INFINITE STAY REWARDS) ===== */
window.DawnApp = (function () {
  const S = JSON.parse(localStorage.getItem('dawn2_state') || 'null') || {
    diamonds: 120,
    greenCycles: 0,
    brainWins: 0,
    staySec: 0,
    stayStep: 0,
    concept: 'AB' // 'A' | 'B' | 'AB'
  };
  function save() { localStorage.setItem('dawn2_state', JSON.stringify(S)); }

  let toastTmr = null;
  function toast(msg) {
    const el = document.getElementById('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastTmr);
    toastTmr = setTimeout(() => el.classList.remove('on'), 2600);
  }

  function paintHud() {
    const d = document.getElementById('hudDia');
    const g = document.getElementById('hudGreen');
    const b = document.getElementById('hudBoost');
    if (d) d.textContent = '💎 ' + S.diamonds.toLocaleString();
    if (g) g.textContent = '🌱 綠化 ' + S.greenCycles + ' 圈';
    if (b) b.textContent = '⚡ 腦力戰力 ×' + (1 + S.brainWins * 0.05).toFixed(2);
  }

  function award(dia, greenAdd, msg) {
    S.diamonds += dia;
    if (greenAdd) { S.greenCycles += greenAdd; S.brainWins += greenAdd; }
    save(); paintHud();
    window.DawnConceptA.setBoost(1 + S.brainWins * 0.05);
    window.DawnAudio.chime('win');
    if (msg) toast(msg);
  }

  function spend(dia) {
    if (S.diamonds < dia) { toast('💎 鑽石仲差 ' + (dia - S.diamonds)); return false; }
    S.diamonds -= dia; save(); paintHud(); return true;
  }

  function switchConcept(mode) {
    S.concept = mode; save();
    document.querySelectorAll('.concept-tab').forEach(b => b.classList.toggle('on', b.dataset.c === mode));
    const root = document.getElementById('mainMount');
    const boost = 1 + S.brainWins * 0.05;
    window.DawnConceptA.stop();

    if (mode === 'A') {
      root.innerHTML = `<div id="slotA"></div>`;
      window.DawnConceptA.mount(document.getElementById('slotA'), boost);
    } else if (mode === 'B') {
      root.innerHTML = `<div id="slotB"></div>`;
      window.DawnConceptB.mount(document.getElementById('slotB'), true);
    } else {
      // Concept A+B Hybrid: Pure One-Handed Sanctuary + Live Seamless 60fps Age-of-War Expedition right underneath!
      root.innerHTML = `<div id="slotB"></div><div id="slotA" style="margin-top:14px"></div>`;
      window.DawnConceptB.mount(document.getElementById('slotB'), false);
      window.DawnConceptA.mount(document.getElementById('slotA'), boost);
    }
    paintHud();
  }

  // Ambient Floating Golden Sun-Motes Canvas
  function startMotes() {
    const cv = document.getElementById('motesCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d');
    let W = cv.width = innerWidth, H = cv.height = innerHeight;
    addEventListener('resize', () => { W = cv.width = innerWidth; H = cv.height = innerHeight; });
    const motes = Array.from({ length: 18 }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 2.2,
      vy: -0.18 - Math.random() * 0.25, vx: (Math.random() - 0.5) * 0.16, a: 0.16 + Math.random() * 0.24
    }));
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      motes.forEach(m => {
        m.x += m.vx; m.y += m.vy;
        if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(254, 240, 138, ${m.a})`; ctx.fill();
      });
      requestAnimationFrame(loop);
    })();
  }

  // Infinite Stay Rewards (15 / 30 / 60 / 90 / 120 / 150... seconds with clear gentle harp chime!)
  const STAY_MARKS = [15, 30, 60, 90, 120];
  setInterval(() => {
    if (document.hidden) return;
    S.staySec++;
    const nextMark = S.stayStep < STAY_MARKS.length ? STAY_MARKS[S.stayStep] : 120 + (S.stayStep - 4) * 30;
    if (S.staySec >= nextMark) {
      S.stayStep++;
      const rew = nextMark <= 15 ? 15 : nextMark <= 30 ? 20 : nextMark <= 60 ? 30 : 40;
      S.diamonds += rew; save(); paintHud();
      window.DawnAudio.chime('reward');
      toast(`⏳ 舒心逗留 ${nextMark} 秒獎勵：💎+${rew}`);
    }
  }, 1000);

  function boot() {
    startMotes();
    window.DawnAudio.init(window.__DAWN2_INTRO__ || '', window.__DAWN2_PLAYLIST__ || []);
    document.querySelectorAll('.concept-tab').forEach(b => {
      b.onclick = () => { window.DawnAudio.chime('tap'); switchConcept(b.dataset.c); };
    });
    switchConcept(S.concept || 'AB');
  }

  window.addEventListener('DOMContentLoaded', boot);
  return { toast, award, spend, switchConcept, state: S };
})();
