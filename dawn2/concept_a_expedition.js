/* ===== CONCEPT A: 60FPS AGE-OF-WAR HORIZONTAL SANCTUARY EXPEDITION (ZERO OLD CODE, ZERO MOSAIC GIFS) ===== */
window.DawnConceptA = (function () {
  let rafId = null, running = false;
  let stage = 1, energy = 60, maxEnergy = 100, beamCharge = 0;
  let allyBaseHp = 300, allyBaseMax = 300;
  let foeBaseHp = 260, foeBaseMax = 260;
  let allies = [], foes = [], sparks = [], pops = [];
  let bloomPct = 0.18, shakeT = 0, hitstopUntil = 0, spawnTimer = 0, lastTs = 0;
  let brainBoost = 1.0;
  // Preload real 2027 illustrated Hero & Boss sprites for Concept A 60fps Canvas (ZERO flat stick-blocks!)
  const sprites = {};
  [['h7','./assets/hero7_scavenger.webp'],['h8','./assets/hero8_dawnwalker.webp'],
   ['b1','./assets/boss1_wraith.webp'],['b2','./assets/boss2_dragon.webp']].forEach(([k,s]) => {
    const im = new Image(); im.src = s; sprites[k] = im;
  });
  function drawCrestSprite(c, img, cx, cy, r, ringCol, isFlash) {
    c.save();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip();
    if (img && img.complete && img.naturalWidth > 0) c.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    else { c.fillStyle = ringCol; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
    if (isFlash) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
    c.restore();
    c.strokeStyle = isFlash ? '#ffffff' : ringCol; c.lineWidth = 2.5;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  }

  function resetStage(newStage, autoStart) {
    stage = Math.max(1, newStage);
    allyBaseMax = 300 + (stage - 1) * 35; allyBaseHp = allyBaseMax;
    foeBaseMax  = 240 + (stage - 1) * 65; foeBaseHp  = foeBaseMax;
    energy = 65; beamCharge = 25; bloomPct = 0.18;
    allies = []; foes = []; sparks = []; pops = [];
    spawnTimer = 0;
    if (autoStart) { summonAlly('guard', true); summonFoe(); }
    syncUI();
  }

  function summonAlly(type, free) {
    const defs = {
      guard:  { cost: 20, hp: 75,  atk: 14, spd: 34, rng: 26, col: '#fde68a', cloak: '#b45309', name: '拾光守衛' },
      healer: { cost: 30, hp: 65,  atk: 10, spd: 28, rng: 56, col: '#6ee7b7', cloak: '#065f46', name: '翡翠治癒', heal: 8 },
      lancer: { cost: 45, hp: 110, atk: 24, spd: 46, rng: 34, col: '#fdba74', cloak: '#c2410c', name: '重光槍騎' }
    };
    const d = defs[type]; if (!d) return;
    if (!free) {
      if (energy < d.cost) { window.DawnApp.toast('☀️ 光能仲差 ' + Math.ceil(d.cost - energy)); return; }
      energy -= d.cost;
    }
    allies.push({
      x: 56, y: 0, hp: Math.round(d.hp * brainBoost), maxHp: Math.round(d.hp * brainBoost),
      atk: Math.round(d.atk * brainBoost), spd: d.spd, rng: d.rng, cd: 0,
      col: d.col, cloak: d.cloak, heal: d.heal || 0, phase: Math.random() * 6, flash: 0
    });
    window.DawnAudio.chime('tap');
    syncUI();
  }

  function castDawnBeam() {
    if (beamCharge < 100) { window.DawnApp.toast('☀️ 聖殿光砲充能中：' + Math.floor(beamCharge) + '%'); return; }
    beamCharge = 0; shakeT = 10; hitstopUntil = performance.now() + 75;
    window.DawnAudio.chime('win');
    foes.forEach(f => {
      const dmg = Math.round((48 + stage * 10) * brainBoost);
      f.hp -= dmg; f.flash = 140;
      addPop(f.x, 120, '☀️ -' + dmg, '#fde047');
      addSparks(f.x, 140, 14, '#fde047');
    });
    foeBaseHp = Math.max(0, foeBaseHp - Math.round(35 * brainBoost));
    addSparks(320, 130, 22, '#fde68a');
    syncUI();
  }

  function summonFoe() {
    const heavy = Math.random() < 0.32;
    const hp = Math.round((heavy ? 95 : 58) * (1 + (stage - 1) * 0.16));
    const atk = Math.round((heavy ? 14 : 9) * (1 + (stage - 1) * 0.12));
    foes.push({
      x: 0, hp, maxHp: hp, atk, spd: heavy ? 22 : 30, rng: 26, cd: 0,
      heavy, phase: Math.random() * 6, flash: 0
    });
  }

  function addSparks(x, y, cnt, col) {
    for (let i = 0; i < cnt; i++) {
      const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 110;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 35, life: 1, col });
    }
  }
  function addPop(x, y, txt, col) { pops.push({ x, y, txt, col, life: 1 }); }

  function step(ts) {
    if (!running) return;
    const cv = document.getElementById('aowCanvas');
    if (!cv) { rafId = requestAnimationFrame(step); return; }
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;

    const W = cv.width = cv.clientWidth || 440;
    const H = cv.height = cv.clientHeight || 220;
    const groundY = H - 46;

    if (ts >= hitstopUntil) {
      energy = Math.min(maxEnergy, energy + dt * 11.5);
      beamCharge = Math.min(100, beamCharge + dt * 9.5);
      spawnTimer += dt;
      const foeInterval = Math.max(2.1, 4.4 - stage * 0.12);
      if (spawnTimer >= foeInterval && foes.length < 7) {
        spawnTimer = 0; summonFoe();
        foes[foes.length - 1].x = W - 58;
      }

      // Update Allies
      allies.forEach(a => {
        a.phase += dt * 7; a.cd = Math.max(0, a.cd - dt); a.flash = Math.max(0, a.flash - dt * 1000);
        if (a.heal && a.cd <= 0) {
          allies.forEach(al => { if (al.hp < al.maxHp) al.hp = Math.min(al.maxHp, al.hp + a.heal); });
        }
        const target = foes.find(f => f.x - a.x <= a.rng && f.x >= a.x - 10);
        if (target) {
          if (a.cd <= 0) {
            a.cd = 0.85; target.hp -= a.atk; target.flash = 90; shakeT = Math.max(shakeT, 3);
            window.DawnAudio.chime('impact');
            addSparks(target.x, groundY - 22, 6, a.col);
            addPop(target.x, groundY - 42, '-' + a.atk, a.col);
          }
        } else if (W - 54 - a.x <= a.rng) {
          if (a.cd <= 0) {
            a.cd = 0.9; foeBaseHp = Math.max(0, foeBaseHp - a.atk); shakeT = Math.max(shakeT, 5);
            addSparks(W - 44, groundY - 34, 8, '#fde047');
            addPop(W - 50, groundY - 62, '-' + a.atk, '#fde047');
          }
        } else {
          a.x += a.spd * dt;
        }
      });

      // Update Foes
      foes.forEach(f => {
        if (f.x <= 0) f.x = W - 58;
        f.phase += dt * 6; f.cd = Math.max(0, f.cd - dt); f.flash = Math.max(0, f.flash - dt * 1000);
        const target = allies.find(a => f.x - a.x <= f.rng && a.x <= f.x + 10);
        if (target) {
          if (f.cd <= 0) { f.cd = 1.0; target.hp -= f.atk; target.flash = 90; }
        } else if (f.x - 54 <= f.rng) {
          if (f.cd <= 0) { f.cd = 1.1; allyBaseHp = Math.max(0, allyBaseHp - f.atk); }
        } else {
          f.x -= f.spd * dt;
        }
      });

      // Remove defeated & reward
      const deadFoes = foes.filter(f => f.hp <= 0);
      deadFoes.forEach(f => {
        addSparks(f.x, groundY - 20, 14, '#34d399');
        energy = Math.min(maxEnergy, energy + 8);
        beamCharge = Math.min(100, beamCharge + 10);
      });
      foes = foes.filter(f => f.hp > 0);
      allies = allies.filter(a => a.hp > 0);

      // Bloom frontline smoothly
      const frontX = allies.reduce((m, a) => Math.max(m, a.x), 60);
      const targetBloom = Math.max(0.16, Math.min(0.96, frontX / W));
      bloomPct += (targetBloom - bloomPct) * dt * 2.2;

      // Victory / Gentle Comfort Retry
      if (foeBaseHp <= 0) {
        const diaRew = Math.round(28 + stage * 6); // 10-year balanced curve (NOT 1,000,000 in 5 min!)
        window.DawnApp.award(diaRew, 1, `🌅 遠征第 ${stage} 關凱旋！綠化盛放｜💎+${diaRew}`);
        resetStage(stage + 1, true);
      } else if (allyBaseHp <= 0) {
        window.DawnApp.award(10, 0, '🌿 聖殿休整重聚（安慰禮 💎+10），光能已充滿！');
        resetStage(stage, true);
      }
    }

    // Draw 60fps Warm Sanctuary Canvas
    const c = cv.getContext('2d');
    c.save();
    if (shakeT > 0.2) {
      c.translate((Math.random() - 0.5) * shakeT, (Math.random() - 0.5) * shakeT * 0.6);
      shakeT *= 0.84;
    }
    // Warm Dawn Sky Gradient
    const sky = c.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#3a2214'); sky.addColorStop(0.55, '#7c3f1d'); sky.addColorStop(1, '#d97706');
    c.fillStyle = sky; c.fillRect(0, 0, W, groundY);

    // Rising Sun Halo
    const sun = c.createRadialGradient(W * 0.35, groundY - 12, 8, W * 0.35, groundY - 12, W * 0.45);
    sun.addColorStop(0, 'rgba(254,240,138,0.55)'); sun.addColorStop(1, 'rgba(254,240,138,0)');
    c.fillStyle = sun; c.fillRect(0, 0, W, groundY);

    // Ground: Arid Ruins on right -> Living Emerald Meadow blooming from left!
    c.fillStyle = '#3b2c22'; c.fillRect(0, groundY, W, H - groundY);
    const bloomW = W * bloomPct;
    const gr = c.createLinearGradient(0, groundY, bloomW, groundY);
    gr.addColorStop(0, '#047857'); gr.addColorStop(0.8, '#10b981'); gr.addColorStop(1, '#34d399');
    c.fillStyle = gr; c.fillRect(0, groundY, bloomW, H - groundY);
    // Tiny wildflowers on bloomed grass
    for (let x = 22; x < bloomW - 14; x += 32) {
      c.fillStyle = '#fef08a'; c.beginPath(); c.arc(x, groundY + 12 + (x % 9), 2.3, 0, Math.PI * 2); c.fill();
    }

    // Left Sanctuary Spire Tower
    c.fillStyle = '#fef3c7'; c.fillRect(14, groundY - 82, 34, 82);
    c.fillStyle = '#f59e0b'; c.beginPath(); c.moveTo(10, groundY - 82); c.lineTo(31, groundY - 116); c.lineTo(52, groundY - 82); c.fill();
    drawBar(c, 10, groundY - 126, 46, allyBaseHp / allyBaseMax, '#34d399');

    // Right Shadow Monolith
    c.fillStyle = '#29201c'; c.fillRect(W - 48, groundY - 78, 34, 78);
    c.fillStyle = '#991b1b'; c.beginPath(); c.moveTo(W - 52, groundY - 78); c.lineTo(W - 31, groundY - 110); c.lineTo(W - 10, groundY - 78); c.fill();
    drawBar(c, W - 56, groundY - 120, 46, foeBaseHp / foeBaseMax, '#fb7185');

    // Draw Smooth Animated Allies with Real Illustrated 2027 Hero Sprites
    allies.forEach(a => {
      const bob = Math.abs(Math.sin(a.phase)) * 4;
      const im = a.heal ? sprites.h7 : sprites.h8;
      drawCrestSprite(c, im, a.x, groundY - 22 - bob, 19, a.col, a.flash > 0);
      drawBar(c, a.x - 16, groundY - 48 - bob, 32, a.hp / a.maxHp, '#34d399');
    });

    // Draw Smooth Animated Foes with Real Illustrated 2027 Boss Sprites
    foes.forEach(f => {
      const bob = Math.abs(Math.sin(f.phase)) * 3.5;
      const r = f.heavy ? 23 : 18;
      const im = f.heavy ? sprites.b2 : sprites.b1;
      drawCrestSprite(c, im, f.x, groundY - r - 3 - bob, r, '#fb7185', f.flash > 0);
      drawBar(c, f.x - 16, groundY - r * 2 - 12 - bob, 32, f.hp / f.maxHp, '#fb7185');
    });

    // Sparks & Floating Damage Pops
    sparks = sparks.filter(p => p.life > 0.05);
    sparks.forEach(p => {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt * 2.4;
      c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.col;
      c.beginPath(); c.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2); c.fill();
    });
    c.globalAlpha = 1;
    pops = pops.filter(p => p.life > 0.05);
    pops.forEach(p => {
      p.y -= 36 * dt; p.life -= dt * 1.4;
      c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.col; c.font = 'bold 14px sans-serif';
      c.fillText(p.txt, p.x - 14, p.y);
    });
    c.globalAlpha = 1;
    c.restore();

    const enEl = document.getElementById('aowEnergy');
    if (enEl) enEl.textContent = `☀️ 光能 ${Math.floor(energy)}/${maxEnergy}｜聖砲 ${Math.floor(beamCharge)}%`;
    rafId = requestAnimationFrame(step);
  }

  function drawBar(c, x, y, w, ratio, col) {
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x, y, w, 5);
    c.fillStyle = col; c.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), 5);
  }

  function syncUI() {
    const st = document.getElementById('aowStageTxt');
    if (st) st.textContent = `第 ${stage} 關`;
  }

  function mount(containerEl, boostVal) {
    brainBoost = boostVal || 1.0;
    containerEl.innerHTML = `
      <div class="glass aow-wrap">
        <div class="aow-head">
          <div>
            <b style="font-size:15.5px;color:#fde68a">⚔️ 概念 A｜橫向 2.5D 聖殿遠征（60fps）</b>
            <div id="aowEnergy" style="font-size:12px;color:#e6d5bf;margin-top:2px">☀️ 光能 65/100｜聖砲 25%</div>
          </div>
          <div class="stepper">
            <button type="button" id="aowStM">−</button>
            <span id="aowStageTxt">第 ${stage} 關</span>
            <button type="button" id="aowStP">＋</button>
          </div>
        </div>
        <canvas id="aowCanvas"></canvas>
        <div class="aow-controls">
          <button type="button" class="btn" id="aowU1">🛡️ 拾光守衛<br>20 光能</button>
          <button type="button" class="btn emerald" id="aowU2">🌿 翡翠治癒<br>30 光能</button>
          <button type="button" class="btn" id="aowU3">🔥 重光槍騎<br>45 光能</button>
          <button type="button" class="btn gold" id="aowBeam">☀️ 曙光聖砲<br>100% 施放</button>
        </div>
        <div class="sci-badge">
          🌱 <b>即時綠化互動＋腦力連動</b>：隨前線推進，廢墟即時化為盛花草原；無 20 關上限（隨時按 − / ＋ 自由調無限關數），且每贏 1 局腦力特訓皆永久增強遠征軍戰力！
        </div>
      </div>`;
    document.getElementById('aowU1').onclick = () => summonAlly('guard');
    document.getElementById('aowU2').onclick = () => summonAlly('healer');
    document.getElementById('aowU3').onclick = () => summonAlly('lancer');
    document.getElementById('aowBeam').onclick = () => castDawnBeam();
    document.getElementById('aowStM').onclick = () => resetStage(Math.max(1, stage - 1), true);
    document.getElementById('aowStP').onclick = () => resetStage(stage + 1, true);
    if (!running) {
      running = true; lastTs = 0; resetStage(stage, true);
      rafId = requestAnimationFrame(step);
    } else syncUI();
  }

  function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); }
  function setBoost(v) { brainBoost = v; }

  return { mount, stop, resetStage, summonAlly, setBoost };
})();
