/* ===== DAWN SANCTUARY 2.0 — ZERO-OVERLAP STRICT-MUTEX AUDIO ENGINE =====
   - 12 deduplicated -18 LUFS orchestral/flute MP3 tracks + embedded 17s Bamboo Flute zero-delay intro
   - Strict singleton mutex: ZERO track overlap, stop pauses ALL
   - Volume 0%..150% (±5% buttons, default 50%) via WebAudio GainNode + DynamicsCompressor
   - Independent toggles for BGM, Reward SFX, and Chest SFX
*/
window.DawnAudio = (function () {
  const TRACKS = window.__DAWN2_PLAYLIST__ || window.__DAWN2_TRACKS__ || [];
  let ctx = null, gainNode = null, compNode = null;
  let introEl = null, trackEl = null;
  let playing = false, singleLoop = false, idx = 0, vol = 50;
  let rewSfxOn = true, chestSfxOn = true, autoStarted = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        compNode = ctx.createDynamicsCompressor();
        compNode.threshold.value = -16; compNode.ratio.value = 4;
        gainNode = ctx.createGain();
        gainNode.gain.value = vol / 100;
        compNode.connect(gainNode);
        gainNode.connect(ctx.destination);
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function wireEl(el) {
    ensureCtx();
    if (ctx && !el.__wired) {
      try {
        const src = ctx.createMediaElementSource(el);
        src.connect(compNode);
        el.__wired = true;
      } catch (e) {}
    }
    el.volume = ctx ? 1 : Math.min(1, vol / 100);
  }

  function stopAllDecks() {
    [introEl, trackEl].forEach(el => {
      if (el) { try { el.pause(); el.currentTime = 0; } catch (e) {} }
    });
  }

  function syncUI() {
    const pb = document.getElementById('audPlay');
    const lb = document.getElementById('audLoop');
    const vt = document.getElementById('audVolTxt');
    const rb = document.getElementById('audRewSfx');
    const cb = document.getElementById('audChestSfx');
    const sel = document.getElementById('audSel');
    if (pb) pb.textContent = playing ? '⏸ 暫停' : '▶ 播放';
    if (lb) lb.textContent = singleLoop ? '🔂 單曲' : '⇄ 連播';
    if (vt) vt.textContent = vol + '%';
    if (rb) rb.classList.toggle('off', !rewSfxOn);
    if (cb) cb.classList.toggle('off', !chestSfxOn);
    if (sel && sel.value !== String(idx)) sel.value = String(idx);
  }

  function playTrack(i) {
    if (!TRACKS.length) return;
    idx = (i + TRACKS.length) % TRACKS.length;
    stopAllDecks(); // STRICT MUTEX: kill intro & any previous track first
    if (!trackEl) {
      trackEl = new Audio();
      trackEl.crossOrigin = 'anonymous';
      trackEl.addEventListener('ended', () => {
        if (!playing) return;
        playTrack(singleLoop ? idx : idx + 1);
      });
    }
    trackEl.src = TRACKS[idx].src || TRACKS[idx].url;
    wireEl(trackEl);
    playing = true;
    trackEl.play().catch(() => {
      // Offline fallback to embedded 17s Bamboo Flute intro
      playIntroOnly();
    });
    syncUI();
  }

  function playIntroOnly() {
    if (!window.__DAWN2_INTRO__) return;
    stopAllDecks();
    if (!introEl) {
      introEl = new Audio(window.__DAWN2_INTRO__);
      introEl.loop = true;
    }
    wireEl(introEl);
    playing = true;
    introEl.play().catch(() => { playing = false; syncUI(); });
    syncUI();
  }

  function startSeamless() {
    if (playing) return;
    // Play zero-delay embedded intro immediately, then hand off cleanly to track 0 when ready
    playIntroOnly();
    if (TRACKS.length) {
      const probe = new Audio();
      probe.crossOrigin = 'anonymous';
      probe.preload = 'auto';
      probe.src = TRACKS[idx].src || TRACKS[idx].url;
      probe.addEventListener('canplaythrough', () => {
        if (!playing) return;
        playTrack(idx);
      }, { once: true });
    }
  }

  function togglePlay() {
    if (playing) {
      playing = false;
      stopAllDecks();
      syncUI();
    } else {
      playTrack(idx);
    }
  }

  function toggleLoop() { singleLoop = !singleLoop; syncUI(); }

  function changeVol(delta) {
    vol = Math.max(0, Math.min(150, vol + delta));
    if (gainNode && ctx) gainNode.gain.setTargetAtTime(vol / 100, ctx.currentTime, 0.04);
    if (!ctx) {
      if (introEl) introEl.volume = Math.min(1, vol / 100);
      if (trackEl) trackEl.volume = Math.min(1, vol / 100);
    }
    syncUI();
  }

  function chime(kind) {
    if (kind === 'chest' && !chestSfxOn) return;
    if (kind !== 'chest' && !rewSfxOn) return;
    if (vol <= 0) return;
    ensureCtx();
    if (!ctx) return;
    const notes = kind === 'win' ? [523.25, 659.25, 783.99]
                : kind === 'chest' ? [440, 554.37, 659.25]
                : kind === 'soft' ? [392, 440]
                : [523.25, 659.25];
    notes.forEach((f, n) => {
      try {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const lp = ctx.createBiquadFilter();
        o.type = 'sine'; o.frequency.value = f;
        lp.type = 'lowpass'; lp.frequency.value = 1100;
        const t = ctx.currentTime + n * 0.085;
        const peak = 0.09 * Math.min(1.5, vol / 100);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        o.connect(lp); lp.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.38);
      } catch (e) {}
    });
  }

  function init() {
    const sel = document.getElementById('audSel');
    if (sel) {
      sel.innerHTML = TRACKS.map((t, i) => `<option value="${i}">${i + 1}. ${t.name}</option>`).join('');
      sel.addEventListener('change', () => playTrack(Number(sel.value)));
    }
    document.getElementById('audPlay')?.addEventListener('click', togglePlay);
    document.getElementById('audLoop')?.addEventListener('click', toggleLoop);
    document.getElementById('audVolM')?.addEventListener('click', () => changeVol(-5));
    document.getElementById('audVolP')?.addEventListener('click', () => changeVol(5));
    document.getElementById('audRewSfx')?.addEventListener('click', () => {
      rewSfxOn = !rewSfxOn; syncUI();
      window.DawnApp?.toast(rewSfxOn ? '🔔 已開啟柔和獎勵音' : '🔕 已關閉獎勵音');
    });
    document.getElementById('audChestSfx')?.addEventListener('click', () => {
      chestSfxOn = !chestSfxOn; syncUI();
      window.DawnApp?.toast(chestSfxOn ? '🎁 已開啟寶箱音效' : '🔇 已靜音寶箱');
    });
    // Wake music seamlessly on first user gesture (no volume drag required)
    document.addEventListener('pointerdown', () => {
      if (!autoStarted) { autoStarted = true; startSeamless(); }
    }, { once: true });
    syncUI();
  }

  return { init, playTrack, togglePlay, toggleLoop, changeVol, chime, stopAllDecks, getTrackCount: () => TRACKS.length };
})();
