/* ===== DAWN 2.0 DUAL-DECK STRICT-MUTEX ORCHESTRAL AUDIO (0%–150%, ±5%, DEFAULT 50%, ZERO OVERLAP, ZERO SYNTH) ===== */
window.DawnAudio = (function () {
  const state = {
    vol: 50,
    loopMode: 'seq', // 'seq' | 'single'
    trackIdx: 0,
    playing: false,
    userStopped: false,
    rewardSfx: true,
    activeDeck: 'none', // 'none' | 'intro' | 'list'
    unlocked: false,
    playlist: []
  };

  const audIntro = new Audio();
  audIntro.loop = true;
  audIntro.preload = 'auto';

  const audList = new Audio();
  audList.preload = 'auto';
  audList.crossOrigin = 'anonymous';

  let ctx = null, gainNode = null, compNode = null;

  function ensureCtx() {
    if (ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      gainNode = ctx.createGain();
      gainNode.gain.value = state.vol / 100;
      compNode = ctx.createDynamicsCompressor();
      compNode.threshold.value = -1.0;
      compNode.knee.value = 6;
      compNode.ratio.value = 18;
      gainNode.connect(compNode);
      compNode.connect(ctx.destination);
      ctx.createMediaElementSource(audIntro).connect(gainNode);
      ctx.createMediaElementSource(audList).connect(gainNode);
    } catch (_) {
      audIntro.volume = Math.min(1, state.vol / 100);
      audList.volume = Math.min(1, state.vol / 100);
    }
  }

  function applyGain() {
    const g = Math.max(0, Math.min(1.5, state.vol / 100));
    if (gainNode && ctx) gainNode.gain.setTargetAtTime(g, ctx.currentTime, 0.02);
    else { audIntro.volume = Math.min(1, g); audList.volume = Math.min(1, g); }
    syncUI();
  }

  function stopAll(byUser) {
    try { audIntro.pause(); } catch (_) {}
    try { audList.pause(); } catch (_) {}
    state.activeDeck = 'none';
    state.playing = false;
    if (byUser) state.userStopped = true;
    syncUI();
  }

  function startIntro() {
    if (state.userStopped || state.activeDeck === 'list' || !audIntro.src) return;
    ensureCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    try { audList.pause(); } catch (_) {}
    state.activeDeck = 'intro';
    state.playing = true;
    applyGain();
    audIntro.play().catch(() => {});
    syncUI();
  }

  function playTrack(idx) {
    if (!state.playlist.length) { startIntro(); return; }
    state.userStopped = false;
    state.trackIdx = ((idx % state.playlist.length) + state.playlist.length) % state.playlist.length;
    ensureCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    const tr = state.playlist[state.trackIdx];
    audList.loop = (state.loopMode === 'single');
    if (audList.dataset.tid !== tr.id) { audList.src = tr.src; audList.dataset.tid = tr.id; }
    audList.play().then(() => {
      // STRICT MUTEX: Pause embedded intro the exact millisecond playlist starts!
      try { audIntro.pause(); audIntro.currentTime = 0; } catch (_) {}
      state.activeDeck = 'list';
      state.playing = true;
      applyGain();
      syncUI();
    }).catch(() => startIntro());
  }

  audList.addEventListener('ended', () => {
    if (state.userStopped) return;
    if (state.loopMode === 'single') { audList.currentTime = 0; audList.play().catch(() => {}); }
    else playTrack(state.trackIdx + 1);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { try { audIntro.pause(); audList.pause(); } catch (_) {} }
    else if (!state.userStopped && state.playing) {
      if (state.activeDeck === 'list') audList.play().catch(() => {});
      else if (state.activeDeck === 'intro') audIntro.play().catch(() => {});
    }
  });

  function chime(kind) {
    if (kind === 'reward' && !state.rewardSfx) return;
    try {
      ensureCtx();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const notes = kind === 'win'    ? [523.25, 659.25, 783.99, 1046.5]
                  : kind === 'impact' ? [150, 300]
                  : kind === 'tap'    ? [480]
                  : [523.25, 659.25, 783.99];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = kind === 'impact' ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(kind === 'impact' ? f * (0.94 + Math.random() * 0.12) : f, now + i * 0.05);
        const peak = kind === 'tap' ? 0.06 : (kind === 'impact' ? 0.18 : 0.14);
        g.gain.setValueAtTime(0.0001, now + i * 0.05);
        g.gain.exponentialRampToValueAtTime(peak, now + i * 0.05 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + (kind === 'tap' ? 0.06 : 0.28));
        o.connect(g); g.connect(ctx.destination);
        o.start(now + i * 0.05); o.stop(now + i * 0.05 + 0.30);
      });
    } catch (_) {}
  }

  function syncUI() {
    const sel = document.getElementById('audSel');
    const bp = document.getElementById('audPlay');
    const bl = document.getElementById('audLoop');
    const bv = document.getElementById('audVolTxt');
    const br = document.getElementById('audRewSfx');
    if (sel) sel.value = String(state.trackIdx);
    if (bp) { bp.textContent = state.playing ? '⏸ 停播' : '▶ 播放'; bp.classList.toggle('on', state.playing); }
    if (bl) { bl.textContent = state.loopMode === 'single' ? '↻ 單曲' : '⇄ 連播'; bl.classList.toggle('on', state.loopMode === 'single'); }
    if (bv) bv.textContent = state.vol + '%';
    if (br) { br.textContent = state.rewardSfx ? '🔔 獎音' : '🔕 靜音'; br.classList.toggle('on', state.rewardSfx); }
  }

  function init(introDataUri, playlistArr) {
    state.playlist = playlistArr || [];
    if (introDataUri) audIntro.src = introDataUri;
    const sel = document.getElementById('audSel');
    if (sel) {
      sel.innerHTML = state.playlist.map((t, i) => `<option value="${i}">${t.name}</option>`).join('');
      sel.onchange = () => playTrack(+sel.value);
    }
    const bp = document.getElementById('audPlay');
    if (bp) bp.onclick = () => { if (state.playing) stopAll(true); else { state.userStopped = false; playTrack(state.trackIdx); } };
    const bl = document.getElementById('audLoop');
    if (bl) bl.onclick = () => { state.loopMode = state.loopMode === 'seq' ? 'single' : 'seq'; audList.loop = (state.loopMode === 'single'); syncUI(); };
    const vm = document.getElementById('audVolM');
    if (vm) vm.onclick = () => { state.vol = Math.max(0, state.vol - 5); applyGain(); };
    const vp = document.getElementById('audVolP');
    if (vp) vp.onclick = () => { state.vol = Math.min(150, state.vol + 5); applyGain(); };
    const br = document.getElementById('audRewSfx');
    if (br) br.onclick = () => { state.rewardSfx = !state.rewardSfx; syncUI(); if (state.rewardSfx) chime('reward'); };

    // Instant Zero-Delay Unlock on First Tap Anywhere
    window.addEventListener('pointerdown', () => {
      if (state.unlocked || state.userStopped) return;
      state.unlocked = true;
      startIntro();
      if (state.playlist.length) {
        const tr = state.playlist[state.trackIdx];
        audList.src = tr.src; audList.dataset.tid = tr.id;
        audList.addEventListener('canplaythrough', () => {
          if (!state.userStopped && state.activeDeck === 'intro') playTrack(state.trackIdx);
        }, { once: true });
        audList.load();
      }
    }, { once: true, passive: true });
    syncUI();
  }

  return { init, chime, stopAll, playTrack, state };
})();
