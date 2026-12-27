/* ===== 曙光聖殿 2.0 — 3 年核心引擎（數值公式、8 英雄共享、裝備半血緩衝、3 階連開寶箱、雙軌存檔、農場、大富翁、60fps 畫布） ===== */
window.DawnApp = (function () {
  const D = window.DAWN_DATA;
  const SAVE_KEY = 'DAWN_SANCTUARY_V2_3YR';
  const PRE_GM_KEY = 'DAWN_SANCTUARY_V2_PREGM';
  const SESSION_START = Date.now();

  const defaultState = () => ({
    name: '曙光行者',
    gems: 120,
    totalGems: 120,
    lv: 1,
    exp: 0,
    shards: 0,
    stage: 1,
    maxStage: 1,
    stageKills: 0,
    monsterHp: 44,
    monsterMaxHp: 44,
    autoTapLv: 0,
    activeHero: 0,
    heroLvs: [1, 0, 0, 0, 0, 0, 0, 0],
    equipLvs: { head: 1, eye: 1, core: 1, charm: 1 },
    farmEra: 1,
    farmBonusMins: 0,
    farmLastHarvest: Date.now(),
    monoPos: 0,
    monoCash: 500,
    monoOwned: {},
    monoCombo: 0,
    monoLaps: 0,
    monoLegacyPct: 0,
    gamesPlayed: 0,
    purifyCount: 0,
    purifyToday: 0,
    greenCycles: 0,
    visitedPages: {},
    pageLastVisit: {},
    staySecLife: 0,
    stayNextLife: 15,
    lastSaveTs: Date.now()
  });

  let S = defaultState();
  let quoteIdx = 0, currentTab = 'tab-home';
  let chestHoldTimer = null, battleSprites = {}, battleFlashes = [];

  function toast(msg) {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast-pill';
    el.textContent = msg;
    wrap.appendChild(el);
    while (wrap.children.length > 2) wrap.removeChild(wrap.firstChild);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 2250);
  }

  /* ---- 3-Year Exact Math Formulas ---- */
  function getMonsterMaxHp(st) { return Math.floor(40 * Math.pow(1.12, st)); }
  function getStageDrop(st) {
    const base = Math.floor(3 + st * 1.2 + Math.log10(st + 1) * 8);
    const scavLv = S.heroLvs[6] || 0;
    const scavMult = scavLv > 0 ? (1 + (scavLv * 0.008) * (scavLv >= 31 ? 1.8 : 1)) : 1;
    const eyeMult = 1 + (S.equipLvs.eye - 1) * 0.06;
    return Math.max(3, Math.floor(base * scavMult * eyeMult));
  }
  function getCostCut() { return S.heroLvs[2] > 0 ? 0.92 : 1.0; }
  function getHeroCost(lv) { return Math.max(10, Math.floor(20 * Math.pow(1.11, lv) * getCostCut())); }
  function getEquipCost(lv) { return Math.max(15, Math.floor(22 * Math.pow(1.11, lv) * getCostCut())); }

  function getTotalHeroLv() { return S.heroLvs.reduce((a, b) => a + b, 0); }
  function getGreenInfo() {
    const step = Math.min(70, 1 + Math.floor(S.maxStage / 4) + Math.floor(getTotalHeroLv() / 15) + S.greenCycles * 3);
    const major = Math.ceil(step / 10);
    const minor = ((step - 1) % 10) + 1;
    return { step, major, minor, label: `🌱 綠化 ${major}-${minor}・${D.GREEN_NAMES[major - 1]}` };
  }

  function getOnlineMins() { return Math.floor((Date.now() - SESSION_START) / 60000); }

  function getPower(simHeroIdx = -1, simEquipId = null) {
    const hLvs = S.heroLvs.slice();
    if (simHeroIdx >= 0) hLvs[simHeroIdx]++;
    const eq = Object.assign({}, S.equipLvs);
    if (simEquipId) eq[simEquipId]++;

    const mainLv = Math.max(1, hLvs[S.activeHero] || 1);
    const mainBase = Math.floor(10 * Math.pow(1.095, mainLv));
    // Cross-hero shared contribution (40% of other unlocked heroes' power)
    let sharedBase = 0;
    hLvs.forEach((lv, i) => {
      if (i !== S.activeHero && lv > 0) sharedBase += Math.floor(10 * Math.pow(1.095, lv) * 0.40);
    });
    const dawnAmp = hLvs[7] > 0 ? 1.2 : 1.0;
    const onlinePct = hLvs[7] > 0 ? Math.min(100, getOnlineMins()) : 0;
    const linxiPct = hLvs[0] > 0 ? 10 : 0;
    const eqHeadMult = 1 + eq.head * 0.10;
    const brainMult = 1 + Math.min(1.5, S.gamesPlayed * 0.02);
    const total = Math.floor((mainBase + sharedBase * dawnAmp) * (1 + (linxiPct + onlinePct) / 100) * eqHeadMult * brainMult);
    return Math.max(10, total);
  }

  function checkHeroUnlocks() {
    const g = getGreenInfo().step;
    let newly = false;
    D.HEROES.forEach((h, i) => {
      if (S.heroLvs[i] > 0) return;
      const ok = h.unlockType === 'free'
        || (h.unlockType === 'totalGems' && S.totalGems >= h.unlockVal)
        || (h.unlockType === 'maxStage' && S.maxStage >= h.unlockVal)
        || (h.unlockType === 'gamesPlayed' && S.gamesPlayed >= h.unlockVal)
        || (h.unlockType === 'monoLaps' && S.monoLaps >= h.unlockVal)
        || (h.unlockType === 'greenStep' && g >= h.unlockVal);
      if (ok) {
        S.heroLvs[i] = 1;
        newly = true;
        toast(`🌟 新夥伴加入：${h.name}（永久共享詞條已生效）`);
        window.DawnAudio?.chime('win');
      }
    });
    return newly;
  }

  function addGems(n, silent = false) {
    const v = Math.max(0, Math.floor(n));
    if (!v) return;
    S.gems += v;
    S.totalGems += v;
    checkHeroUnlocks();
    if (!silent) updateHUD();
  }

  function grantComfort(reason) {
    const base = 5 + Math.floor(S.lv * 0.5);
    const mult = (S.heroLvs[4] > 0 ? 1.3 : 1.0) * (1 + (S.equipLvs.charm - 1) * 0.08);
    const amt = Math.max(5, Math.floor(base * mult));
    addGems(amt);
    S.farmBonusMins += 5;
    const q = D.COMFORT_QUOTES[Math.floor(Math.random() * D.COMFORT_QUOTES.length)];
    window.DawnAudio?.chime('soft');
    toast(`💛 ${reason}｜暖心補給 +${amt}💎`);
    return { amt, quote: q };
  }

  /* ---- Battle & Auto-Idle ---- */
  function recalcMonster(reset = true) {
    S.monsterMaxHp = getMonsterMaxHp(S.stage);
    if (reset || S.monsterHp <= 0 || S.monsterHp > S.monsterMaxHp) S.monsterHp = S.monsterMaxHp;
  }

  function dealDamage(dmg, manual = false) {
    const critChance = 0.12 + (S.heroLvs[5] > 0 ? 0.10 : 0);
    const isCrit = Math.random() < critChance;
    const critMult = S.heroLvs[5] > 0 ? 1.85 : 1.5;
    const finalDmg = Math.max(1, Math.floor(dmg * (isCrit ? critMult : 1)));
    S.monsterHp -= finalDmg;
    if (manual) battleFlashes.push({ t: 1, txt: (isCrit ? '☀️暴擊 -' : '-') + finalDmg, crit: isCrit });

    if (S.monsterHp <= 0) {
      const drop = getStageDrop(S.stage);
      addGems(drop, true);
      S.exp += 10 + S.stage * 2;
      S.stageKills++;
      if (S.stage >= S.maxStage && S.stageKills >= 5) {
        S.maxStage = S.stage + 1;
        S.stageKills = 0;
        if (S.maxStage % 10 === 0) S.greenCycles++;
      }
      checkLevelUp();
      recalcMonster(true);
      if (manual) {
        window.DawnAudio?.chime('soft');
        toast(`✨ 淨化完成！+${drop}💎（第 ${S.stage} 關）`);
      }
    }
    updateHUD();
  }

  function checkLevelUp() {
    let need = Math.floor(100 * Math.pow(S.lv, 1.45));
    while (S.exp >= need) {
      S.exp -= need;
      S.lv++;
      need = Math.floor(100 * Math.pow(S.lv, 1.45));
      toast(`🎉 聖殿晉升 Lv.${S.lv}！`);
    }
  }

  function changeStage(delta) {
    const next = S.stage + delta;
    if (next < 1 || next > S.maxStage) {
      if (delta > 0) toast(`🌱 打滿 5 隻即解鎖第 ${S.stage + 1} 關（目前 ${S.stageKills}/5）`);
      return;
    }
    S.stage = next;
    recalcMonster(true);
    updateHUD();
    renderBattlePanel();
  }

  function buyAutoTap() {
    const cost = Math.floor(80 * Math.pow(1.45, S.autoTapLv));
    if (S.gems < cost) return toast(`💡 還差 ${cost - S.gems}💎 解鎖自動連發`);
    if (S.autoTapLv > 0 && cost > S.gems * 0.5) return toast('🛡️ 半血緩衝保護：保留一半結晶更安心');
    S.gems -= cost;
    S.autoTapLv++;
    window.DawnAudio?.chime('win');
    toast(`⚡ 自動減壓連發升至 Lv.${S.autoTapLv}（+${S.autoTapLv} 次/秒）`);
    updateHUD(); renderBattlePanel();
  }

  /* ---- Hero & Equipment Upgrades (50% Half-Blood Buffer + Before/After Delta) ---- */
  function selectHero(idx) {
    if (S.heroLvs[idx] <= 0) return toast(`🔒 達成「${D.HEROES[idx].unlockTxt}」即免費解鎖`);
    S.activeHero = idx;
    toast(`🌟 已切換主戰夥伴：${D.HEROES[idx].name}`);
    updateHUD(); renderHeroes();
  }

  function upgradeHero(idx) {
    if (S.heroLvs[idx] <= 0) return toast(`🔒 達成「${D.HEROES[idx].unlockTxt}」即解鎖`);
    const cost = getHeroCost(S.heroLvs[idx]);
    if (S.gems < cost) return toast(`💡 還差 ${cost - S.gems}💎`);
    if (S.heroLvs[idx] > 3 && cost > S.gems * 0.5) return toast('🛡️ 半血緩衝保護：每次最多花 50% 結晶');
    const before = getPower();
    S.gems -= cost;
    S.heroLvs[idx]++;
    const after = getPower();
    window.DawnAudio?.chime('win');
    toast(`⬆️ ${D.HEROES[idx].name} Lv.${S.heroLvs[idx]}｜共鳴力 ${before} ➔ ${after} (+${after - before})`);
    updateHUD(); renderHeroes();
  }

  function upgradeEquip(id) {
    const lv = S.equipLvs[id] || 1;
    const cost = getEquipCost(lv);
    if (S.gems < cost) return toast(`💡 還差 ${cost - S.gems}💎`);
    if (lv > 3 && cost > S.gems * 0.5) return toast('🛡️ 半血緩衝保護：保留一半餘糧');
    const before = getPower();
    S.gems -= cost;
    S.equipLvs[id] = lv + 1;
    const after = getPower();
    window.DawnAudio?.chime('win');
    toast(`🛡️ 強化成功 Lv.${lv + 1}｜總共鳴力 ${before} ➔ ${after}`);
    updateHUD(); renderEquip();
  }

  /* ---- 3-Tier No-Cooldown Hold-to-Open Chests (85% EV Anti-Inflation) ---- */
  function openChest(id) {
    const ch = D.CHESTS.find(c => c.id === id);
    if (!ch) return;
    if (S.gems < ch.cost) { stopChestHold(); return toast(`💡 還差 ${ch.cost - S.gems}💎`); }
    S.gems -= ch.cost;
    const r = Math.random();
    const critBoost = S.heroLvs[3] > 0 ? 0.06 : 0;
    let outTxt = '';
    if (r < ch.equipRate) {
      const slot = D.EQUIP_SLOTS[Math.floor(Math.random() * D.EQUIP_SLOTS.length)];
      S.equipLvs[slot.id]++;
      outTxt = `✨ 閃光出裝！${slot.name} 直接 +1 級（現 Lv.${S.equipLvs[slot.id]}）`;
      window.DawnAudio?.chime('win');
    } else if (r < ch.equipRate + 0.25 + critBoost) {
      const gain = ch.hiMin + Math.floor(Math.random() * (ch.hiMax - ch.hiMin + 1));
      addGems(gain, true);
      outTxt = `🎉 暴擊回本！獲得 +${gain}💎（淨賺 +${gain - ch.cost}💎）`;
      window.DawnAudio?.chime('chest');
    } else {
      const gain = ch.lowMin + Math.floor(Math.random() * (ch.lowMax - ch.lowMin + 1));
      const sh = ch.shardBase + Math.floor(Math.random() * 3);
      addGems(gain, true);
      S.shards += sh;
      outTxt = `📦 開出 +${gain}💎 ＋ 強化碎片 +${sh}（碎片總計 ${S.shards}）`;
      window.DawnAudio?.chime('chest');
    }
    const feed = document.getElementById('chestFeed');
    if (feed) feed.innerHTML = `<span class="delta-pill">${outTxt}</span>｜餘額 <b>${S.gems.toLocaleString()}💎</b>`;
    updateHUD();
  }
  function startChestHold(id) {
    openChest(id);
    stopChestHold();
    chestHoldTimer = setInterval(() => openChest(id), 220);
  }
  function stopChestHold() { if (chestHoldTimer) { clearInterval(chestHoldTimer); chestHoldTimer = null; } }

  /* ---- Noise Purifier (情緒樹洞 -> Golden Stardust -> +15m Farm Growth) ---- */
  function purifyWorry() {
    const inp = document.getElementById('purifyInput');
    const txt = (inp?.value || '').trim();
    if (!txt) return toast('💛 哪怕只寫一個字或句號，我都會幫你化成星塵');
    inp.value = '';
    S.purifyCount++;
    S.farmBonusMins += 15;
    addGems(15, true);
    spawnStardustBurst();
    window.DawnAudio?.chime('win');
    toast('✨ 煩惱已化作金色星塵飄散｜生態艙加速 +15 分鐘、+15💎');
    updateHUD(); renderFarm();
  }

  function spawnStardustBurst() {
    const c = document.getElementById('stardustCanvas');
    if (!c) return;
    c.width = c.offsetWidth || 320; c.height = c.offsetHeight || 120;
    const ctx = c.getContext('2d');
    const pts = Array.from({ length: 42 }, () => ({
      x: c.width * (0.2 + Math.random() * 0.6), y: c.height * 0.6,
      vx: (Math.random() - 0.5) * 2.4, vy: -1 - Math.random() * 2.2,
      a: 1, r: 1.5 + Math.random() * 2.5
    }));
    let frames = 0;
    function step() {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.a -= 0.022;
        if (p.a > 0) {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253,230,138,${p.a})`; ctx.fill();
        }
      });
      if (++frames < 50) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, c.width, c.height);
    }
    requestAnimationFrame(step);
  }

  /* ---- Eco-Farm (10 Eras, Never Withers, 7-Day Offline) ---- */
  function harvestFarm() {
    const era = D.FARM_ERAS[Math.min(D.FARM_ERAS.length - 1, S.farmEra - 1)];
    const mins = Math.min(10080, Math.floor((Date.now() - S.farmLastHarvest) / 60000) + S.farmBonusMins);
    const cycles = Math.max(1, Math.floor(mins / 10));
    const offMult = S.heroLvs[1] > 0 ? 1.15 : 1.0;
    const gain = Math.floor(era.yield * cycles * offMult);
    S.farmLastHarvest = Date.now();
    S.farmBonusMins = 0;
    addGems(gain);
    window.DawnAudio?.chime('win');
    toast(`🌾 收成 ${era.name}：+${gain.toLocaleString()}💎（作物永不枯萎）`);
    renderFarm();
  }
  function upgradeFarmEra() {
    if (S.farmEra >= D.FARM_ERAS.length) return toast('🌅 已達永恆曙光紀元！');
    const next = D.FARM_ERAS[S.farmEra];
    if (S.lv < next.reqLv) return toast(`🌱 聖殿達 Lv.${next.reqLv} 解鎖「${next.name}」`);
    S.farmEra++;
    window.DawnAudio?.chime('win');
    toast(`🎉 生態艙演進至 Era ${S.farmEra}：${next.name}！`);
    renderFarm(); updateHUD();
  }

  /* ---- Grassland Monopoly (Center Cash + Consecutive Buy Combo + Cross-Run Legacy) ---- */
  const MONO_TILES = [
    { name: "🌅 曙光起點", price: 0, rent: 0 }, { name: "🌿 苔蘚苗圃", price: 80, rent: 24 },
    { name: "💧 清泉蓄站", price: 110, rent: 32 }, { name: "☀️ 晨光風車", price: 140, rent: 42 },
    { name: "🎁 補給驛站", price: 0, rent: 0 }, { name: "🏡 暖心木屋", price: 180, rent: 54 },
    { name: "🌸 花海溫室", price: 220, rent: 68 }, { name: "🕯️ 微光燈塔", price: 260, rent: 82 },
    { name: "💎 水晶泉眼", price: 0, rent: 0 }, { name: "🌾 豐收穀倉", price: 300, rent: 95 },
    { name: "🕊️ 平安廣場", price: 360, rent: 115 }, { name: "🏛️ 曙光聖殿", price: 420, rent: 140 }
  ];
  function rollMonopoly() {
    const dice = 1 + Math.floor(Math.random() * 6);
    const prev = S.monoPos;
    S.monoPos = (S.monoPos + dice) % MONO_TILES.length;
    if (S.monoPos < prev) {
      S.monoLaps++;
      const lapBonus = Math.floor(150 * (1 + S.monoLegacyPct / 100));
      S.monoCash += lapBonus;
      addGems(25 + S.monoLaps * 5, true);
      toast(`🎲 過圈第 ${S.monoLaps} 圈！+${lapBonus} 金幣、+${25 + S.monoLaps * 5}💎`);
    }
    const tile = MONO_TILES[S.monoPos];
    if (tile.price === 0) {
      S.monoCash += 90;
      toast(`🎲 擲出 ${dice} ➔ ${tile.name}（補給 +90 金幣）`);
    } else if (S.monoOwned[S.monoPos]) {
      const inc = Math.floor(tile.rent * (1 + S.monoCombo * 0.12));
      S.monoCash += inc;
      toast(`🎲 擲出 ${dice} ➔ 回到自家 ${tile.name}，收息 +${inc} 金幣`);
    } else {
      toast(`🎲 擲出 ${dice} ➔ 抵達 ${tile.name}（可購買觸發連購 Combo）`);
    }
    window.DawnAudio?.chime('soft');
    updateHUD(); renderMonopoly();
  }
  function buyMonopolyTile() {
    const tile = MONO_TILES[S.monoPos];
    if (!tile || tile.price === 0 || S.monoOwned[S.monoPos]) return toast('ℹ️ 此格已擁有或為驛站');
    if (S.monoCash < tile.price) return toast(`💡 金幣不足（需 ${tile.price}）`);
    S.monoCash -= tile.price;
    S.monoOwned[S.monoPos] = true;
    S.monoCombo++;
    const comboMult = 1 + Math.min(0.6, 0.10 * S.monoCombo) * (S.heroLvs[4] > 0 ? 1.5 : 1);
    const gemBonus = Math.floor(12 * comboMult);
    addGems(gemBonus, true);
    window.DawnAudio?.chime('win');
    toast(`🏡 連購 ×${S.monoCombo}！買入 ${tile.name}，額外獎勵 +${gemBonus}💎`);
    // If all 9 buyable lands owned -> bank legacy contract for next run!
    if (Object.keys(S.monoOwned).length >= 9) {
      S.monoLegacyPct += 15;
      S.monoOwned = {};
      S.monoCash += 600;
      toast(`🌟 全城綠化完成！跨局「塔城契約」永久 +15% 收益並開啟新巡迴`);
    }
    updateHUD(); renderMonopoly();
  }

  /* ---- 7-Day Offline & Dual-Track Save ---- */
  function claimOffline() {
    const sec = Math.min(604800, Math.max(10, Math.floor((Date.now() - S.lastSaveTs) / 1000)));
    const offMult = (S.heroLvs[1] > 0 ? 1.15 : 1.0) * (1 + (S.equipLvs.charm - 1) * 0.08);
    const gain = Math.max(20, Math.floor((sec / 60) * (2.5 + S.lv * 0.6) * offMult));
    S.lastSaveTs = Date.now();
    addGems(gain);
    window.DawnAudio?.chime('win');
    toast(`🎁 領取 7 日離線守護補給：+${gain.toLocaleString()}💎`);
    saveLocal(); renderHomeExtras();
  }

  const Save = {
    encode(o) { return 'DAWN2_' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); },
    decode(s) {
      if (!s || !s.startsWith('DAWN2_')) return null;
      try { return JSON.parse(decodeURIComponent(escape(atob(s.slice(6))))); } catch (e) { return null; }
    },
    saveLocal() { try { localStorage.setItem(SAVE_KEY, this.encode(S)); } catch (e) {} },
    loadLocal() {
      try {
        const d = this.decode(localStorage.getItem(SAVE_KEY));
        if (d) S = Object.assign(defaultState(), d);
      } catch (e) {}
    },
    copyText(txt) {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).catch(() => this.fbCopy(txt));
      else this.fbCopy(txt);
    },
    fbCopy(txt) {
      const ta = document.createElement('textarea'); ta.value = txt;
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    },
    copyCode() {
      this.saveLocal();
      this.copyText(this.encode(S));
      window.DawnAudio?.chime('soft');
      toast('✅ 存檔碼已自動複製剪貼簿（免 Cookie 不怕清洗）');
    },
    shareCode() {
      const code = this.encode(S);
      this.copyText(code);
      if (navigator.share) navigator.share({ title: '曙光聖殿 2.0 存檔碼', text: code }).catch(() => {});
      else toast('📤 存檔碼已複製，可直接貼上分享給自己');
    },
    downloadTxt() {
      const blob = new Blob([this.encode(S)], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `曙光聖殿存檔_${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      toast('📄 已下載 .txt 存檔備份');
    },
    restoreCode() {
      const inp = document.getElementById('restoreInp');
      const val = (inp?.value || '').trim();
      if (!val) return toast('⚠️ 請先貼上存檔碼');
      const up = val.toUpperCase();
      const clean = up.replace(/^\*/, '');
      const clearInp = () => { if (inp) inp.value = ''; };
      const backupBeforeSecret = () => {
        try {
          if (!localStorage.getItem(PRE_GM_KEY)) {
            localStorage.setItem(PRE_GM_KEY, this.encode(S));
          }
        } catch (e) {}
      };
      if (up === 'GT20271001') {
        backupBeforeSecret();
        S.gems += 50000; S.totalGems += 50000;
        S.lv = Math.max(S.lv, 50);
        S.maxStage = Math.max(S.maxStage, 140);
        S.stage = Math.max(S.stage, 140);
        checkHeroUnlocks(); this.saveLocal(); recalcMonster(false); refreshAll(); clearInp();
        window.DawnAudio?.chime('win');
        return toast('✨ 已套用中階進度狀態');
      }
      if (up === 'GT20271002') {
        backupBeforeSecret();
        S.gems += 500000; S.totalGems += 500000;
        S.lv = Math.max(S.lv, 120);
        S.maxStage = Math.max(S.maxStage, 350);
        S.stage = Math.max(S.stage, 350);
        checkHeroUnlocks(); this.saveLocal(); recalcMonster(false); refreshAll(); clearInp();
        window.DawnAudio?.chime('win');
        return toast('🌟 已套用全滿進度狀態');
      }
      if (up === 'GREATRESET') {
        try {
          const prev = localStorage.getItem(PRE_GM_KEY);
          const d = prev ? this.decode(prev) : null;
          S = d ? Object.assign(defaultState(), d) : defaultState();
          localStorage.removeItem(PRE_GM_KEY);
        } catch (e) {
          S = defaultState();
        }
        this.saveLocal(); recalcMonster(false); refreshAll(); clearInp();
        window.DawnAudio?.chime('win');
        return toast('⏪ 已完整還原初始／原檔進度');
      }
      if (clean === 'GTMILLION' || clean === 'GTBILLION' || clean === 'GTTRILLION') {
        const amtMap = { GTMILLION: 1e6, GTBILLION: 1e9, GTTRILLION: 1e12 };
        const addAmt = amtMap[clean];
        S.gems += addAmt; S.totalGems += addAmt;
        this.saveLocal(); refreshAll(); clearInp();
        window.DawnAudio?.chime('win');
        return toast(`💎 已注入 ${addAmt.toLocaleString()} 鑽石`);
      }
      const d = this.decode(val);
      if (!d) return toast('⚠️ 存檔碼格式不正確，請確認完整貼上');
      S = Object.assign(defaultState(), d);
      this.saveLocal(); recalcMonster(false); refreshAll(); clearInp();
      window.DawnAudio?.chime('win');
      toast('🎉 進度已成功還原！');
    }
  };
  function saveLocal() { Save.saveLocal(); }

  /* ---- Navigation & First-Visit / Infinite Stay Rewards ---- */
  function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === tabId));

    const now = Date.now();
    if (!S.visitedPages[tabId]) {
      S.visitedPages[tabId] = now;
      S.pageLastVisit[tabId] = now;
      addGems(1000, true);
      window.DawnAudio?.chime('win');
      toast('🌟 首次到訪記念：獲得 +1,000 希望結晶！');
    } else if (tabId === 'tab-life' && (now - (S.pageLastVisit[tabId] || 0)) >= 60000) {
      S.pageLastVisit[tabId] = now;
      addGems(500, true);
      window.DawnAudio?.chime('soft');
      toast('⏳ 重訪《生死記錄儀》記念：+500 希望結晶');
    }
    refreshAll();
  }

  /* ---- Renderers ---- */
  function updateHUD() {
    const g = getGreenInfo();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('hudGems', S.gems.toLocaleString());
    set('hudLv', 'Lv.' + S.lv);
    set('hudPower', getPower().toLocaleString());
    set('hudSync', Math.min(100, 54 + S.lv) + '%');
    set('hudGreen', g.label);
    const stageHint = S.stage < S.maxStage ? '已可按 ＋ 進下關' : `${Math.min(5, S.stageKills)}/5 進下關`;
    set('miniName', `負面雜訊體 Lv.${S.stage}（${stageHint}）`);
    set('miniHp', `${Math.max(0, S.monsterHp).toLocaleString()} / ${S.monsterMaxHp.toLocaleString()}`);
    const pct = Math.max(0, Math.min(100, (S.monsterHp / S.monsterMaxHp) * 100));
    const bar = document.getElementById('miniHpBar');
    if (bar) bar.style.width = pct + '%';
  }

  function renderHomeExtras() {
    const inp = document.getElementById('nameInp');
    if (inp && document.activeElement !== inp) inp.value = S.name;
    const mins = Math.min(10080, Math.floor((Date.now() - S.lastSaveTs) / 60000));
    const el = document.getElementById('offlineTxt');
    if (el) el.textContent = `已累積 ${mins} 分鐘（上限 7 日 10,080 分）`;
  }

  function renderHeroes() {
    const box = document.getElementById('heroList');
    if (!box) return;
    box.innerHTML = D.HEROES.map((h, i) => {
      const lv = S.heroLvs[i];
      const unlocked = lv > 0;
      const cost = getHeroCost(Math.max(1, lv));
      const nextP = unlocked ? getPower(i) : 0;
      const curP = getPower();
      const ava = h.img
        ? `<img class="hero-ava" src="${h.img}" alt="${h.name}">`
        : `<div class="hero-ava">${h.icon}</div>`;
      return `<div class="hero-card ${S.activeHero === i ? 'active-hero' : ''}">
        <div class="row">
          ${ava}
          <div style="flex:1;min-width:0">
            <div style="font-weight:800;font-size:13.5px;color:var(--gold-hi)">${h.name} ${unlocked ? `Lv.${lv}` : '🔒'}</div>
            <div class="sub-txt">${h.role}</div>
            <span class="delta-pill">共享：${h.passiveTxt}</span>
          </div>
        </div>
        <div class="sub-txt" style="font-size:11.5px">${h.quote}</div>
        <div class="row" style="margin-top:2px">
          ${unlocked
            ? `<button class="btn-warm" style="flex:1" onclick="DawnApp.selectHero(${i})">${S.activeHero === i ? '✅ 出戰中' : '設為主戰'}</button>
               <button class="btn-em" style="flex:1.4" onclick="DawnApp.upgradeHero(${i})">升級 ${cost}💎 (+${nextP - curP})</button>`
            : `<div class="sub-txt" style="color:var(--peach);font-weight:700">解鎖條件：${h.unlockTxt}</div>`}
        </div>
      </div>`;
    }).join('');
  }

  function renderEquip() {
    const box = document.getElementById('equipList');
    if (!box) return;
    const activeH = D.HEROES[S.activeHero];
    const center = document.getElementById('equipHeroCenter');
    if (center) {
      center.innerHTML = `${activeH.img ? `<img class="hero-ava" style="width:62px;height:62px" src="${activeH.img}">` : `<div class="hero-ava" style="width:62px;height:62px;font-size:30px">${activeH.icon}</div>`}
        <div><div style="font-weight:800;color:var(--gold-hi)">${activeH.name} Lv.${S.heroLvs[S.activeHero]}</div>
        <div class="sub-txt">總共鳴力 <b>${getPower().toLocaleString()}</b>｜碎片 <b>${S.shards}</b>｜半血緩衝保護中</div></div>`;
    }
    box.innerHTML = D.EQUIP_SLOTS.map(s => {
      const lv = S.equipLvs[s.id] || 1;
      const cost = getEquipCost(lv);
      const diff = getPower(-1, s.id) - getPower();
      return `<div class="hero-card">
        <div class="row" style="justify-content:space-between">
          <div><b>${s.icon} ${s.name} Lv.${lv}</b><div class="sub-txt">${s.desc}</div></div>
          <button class="btn-em" onclick="DawnApp.upgradeEquip('${s.id}')">強化 ${cost}💎${diff > 0 ? ` (+${diff})` : ''}</button>
        </div>
      </div>`;
    }).join('');
    const cb = document.getElementById('chestGrid');
    if (cb) {
      cb.innerHTML = D.CHESTS.map(c => `<button class="btn-warm" onpointerdown="DawnApp.startChestHold('${c.id}')" onpointerup="DawnApp.stopChestHold()" onpointerleave="DawnApp.stopChestHold()">
        <div style="font-size:20px">${c.icon}</div>
        <div style="font-weight:800;font-size:12.5px">${c.name}</div>
        <div style="font-size:11px;color:var(--sub)">${c.cost}💎 按住連開</div>
      </button>`).join('');
    }
  }

  function renderBattlePanel() {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('battleStageTxt', `第 ${S.stage} 關`);
    set('battleMaxTxt', `最高解鎖：第 ${S.maxStage} 關｜掉鑽 ${getStageDrop(S.stage)}💎`);
    const autoCost = Math.floor(80 * Math.pow(1.45, S.autoTapLv));
    set('autoTapBtn', `⚡ 自動連發 Lv.${S.autoTapLv} (${autoCost}💎)`);
  }

  function renderFarm() {
    const era = D.FARM_ERAS[Math.min(D.FARM_ERAS.length - 1, S.farmEra - 1)];
    const next = D.FARM_ERAS[S.farmEra];
    const box = document.getElementById('farmEraBox');
    if (box) {
      box.innerHTML = `<div style="font-size:28px">${era.icon} Era ${era.era}・${era.name}</div>
        <div class="sub-txt">${era.desc}｜每 10 分產出 <b>${era.yield.toLocaleString()}💎</b>（星塵加速累積 +${S.farmBonusMins} 分）</div>
        <div class="row" style="margin-top:8px">
          <button class="btn-em" style="flex:1" onclick="DawnApp.harvestFarm()">🌾 一鍵收成</button>
          ${next ? `<button class="btn-warm" style="flex:1" onclick="DawnApp.upgradeFarmEra()">演進 Era ${next.era} (Lv.${next.reqLv})</button>` : '<span class="delta-pill">已達終極紀元</span>'}
        </div>`;
    }
  }

  function renderMonopoly() {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('monoCash', S.monoCash.toLocaleString());
    set('monoCombo', `×${S.monoCombo} 連購`);
    set('monoLaps', `第 ${S.monoLaps} 圈｜契約 +${S.monoLegacyPct}%`);
    const grid = document.getElementById('monoGrid');
    if (grid) {
      grid.innerHTML = MONO_TILES.map((t, i) => `<div class="mono-tile ${S.monoPos === i ? 'here' : ''} ${S.monoOwned[i] ? 'owned' : ''}">
        <div>${t.name}</div>
        <div style="font-size:10.5px;color:var(--sub)">${t.price ? (S.monoOwned[i] ? '✅ 已綠化' : t.price + '金') : '驛站'}</div>
      </div>`).join('');
    }
  }

  function renderRank() {
    const box = document.getElementById('rankBox');
    if (!box) return;
    const g = getGreenInfo();
    box.innerHTML = `<div class="grid2">
      <div class="hero-card"><div class="sub-txt">綠化進度</div><b>${g.step} / 70 階</b></div>
      <div class="hero-card"><div class="sub-txt">完成腦力特訓</div><b>${S.gamesPlayed} 局</b></div>
      <div class="hero-card"><div class="sub-txt">雜訊淨化次數</div><b>${S.purifyCount} 次</b></div>
      <div class="hero-card"><div class="sub-txt">大富翁過圈</div><b>${S.monoLaps} 圈</b></div>
    </div>`;
  }

  function refreshAll() {
    updateHUD(); renderHomeExtras(); renderHeroes(); renderEquip();
    renderBattlePanel(); renderFarm(); renderMonopoly(); renderRank();
  }

  /* ---- 60fps Particle & Battle Canvas ---- */
  function startCanvases() {
    // 1. Background warm gold-emerald floating motes
    const bgc = document.getElementById('bgCanvas');
    if (bgc) {
      const ctx = bgc.getContext('2d');
      const resize = () => { bgc.width = window.innerWidth; bgc.height = window.innerHeight; };
      resize(); window.addEventListener('resize', resize);
      const pts = Array.from({ length: 32 }, () => ({
        x: Math.random() * bgc.width, y: Math.random() * bgc.height,
        r: 1.4 + Math.random() * 2.2, vy: -0.18 - Math.random() * 0.35,
        a: 0.25 + Math.random() * 0.55, g: Math.random() < 0.38
      }));
      function bgLoop() {
        ctx.clearRect(0, 0, bgc.width, bgc.height);
        pts.forEach(p => {
          p.y += p.vy;
          if (p.y < -8) { p.y = bgc.height + 8; p.x = Math.random() * bgc.width; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.g ? `rgba(52,211,153,${p.a})` : `rgba(253,230,138,${p.a})`;
          ctx.fill();
        });
        requestAnimationFrame(bgLoop);
      }
      requestAnimationFrame(bgLoop);
    }

    // 2. 60fps Battle Canvas with real 2027 WebP Hero & Boss sprites
    [['h7', './assets/hero7_scavenger.webp'], ['h8', './assets/hero8_dawnwalker.webp'],
     ['b1', './assets/boss1_wraith.webp'], ['b2', './assets/boss2_dragon.webp']].forEach(([k, u]) => {
      const im = new Image(); im.src = u; battleSprites[k] = im;
    });
    const bc = document.getElementById('battleCanvas');
    if (bc) {
      const bctx = bc.getContext('2d');
      let t = 0;
      function bLoop() {
        t += 0.05;
        if (currentTab === 'tab-battle') {
          const w = bc.width = bc.offsetWidth || 340;
          const h = bc.height = bc.offsetHeight || 175;
          const grd = bctx.createLinearGradient(0, 0, w, h);
          grd.addColorStop(0, '#1c120b'); grd.addColorStop(0.55, '#2b1b0f'); grd.addColorStop(1, '#064e3b');
          bctx.fillStyle = grd; bctx.fillRect(0, 0, w, h);

          // Ground aura
          bctx.fillStyle = 'rgba(245,158,11,0.16)';
          bctx.fillRect(0, h - 26, w, 26);

          // Draw Hero & Boss circular 2027 art crests with smooth idle bob
          const heroImg = S.activeHero === 6 ? battleSprites.h7 : battleSprites.h8;
          const bossImg = S.stage % 2 === 0 ? battleSprites.b2 : battleSprites.b1;
          drawCrest(bctx, heroImg, w * 0.24, h * 0.52 + Math.sin(t) * 4, 42, '#fde68a');
          drawCrest(bctx, bossImg, w * 0.76, h * 0.52 + Math.cos(t * 1.2) * 5, 46, '#fb923c');

          // Dawn beam between hero and boss
          bctx.strokeStyle = `rgba(253,230,138,${0.35 + 0.3 * Math.sin(t * 2)})`;
          bctx.lineWidth = 3;
          bctx.beginPath(); bctx.moveTo(w * 0.34, h * 0.52); bctx.lineTo(w * 0.65, h * 0.52); bctx.stroke();

          // Damage popups
          battleFlashes = battleFlashes.filter(f => f.t > 0);
          battleFlashes.forEach(f => {
            bctx.font = f.crit ? 'bold 16px sans-serif' : 'bold 13px sans-serif';
            bctx.fillStyle = f.crit ? `rgba(253,224,71,${f.t})` : `rgba(52,211,153,${f.t})`;
            bctx.fillText(f.txt, w * 0.68, h * 0.35 - (1 - f.t) * 28);
            f.t -= 0.03;
          });
        }
        requestAnimationFrame(bLoop);
      }
      requestAnimationFrame(bLoop);
    }
  }

  function drawCrest(c, img, cx, cy, r, ring) {
    c.save();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip();
    if (img && img.complete && img.naturalWidth > 0) c.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    else { c.fillStyle = ring; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
    c.restore();
    c.strokeStyle = ring; c.lineWidth = 2.5;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  }

  function init() {
    Save.loadLocal();
    checkHeroUnlocks();
    recalcMonster(false);
    window.DawnAudio?.init();
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.addEventListener('click', () => switchTab(b.dataset.tab));
    });
    startCanvases();
    refreshAll();
    window.DawnGames?.init();

    // 1-second silent idle battle + infinite Life/Death Recorder stay rewards
    setInterval(() => {
      const autoHits = 1 + S.autoTapLv;
      dealDamage(Math.floor(getPower() * 0.45 * autoHits), false);
      if (currentTab === 'tab-life') {
        S.staySecLife++;
        const el = document.getElementById('lifeStayTxt');
        if (el) el.textContent = `已靜心停留 ${S.staySecLife} 秒｜下次獎賞：${S.stayNextLife} 秒`;
        if (S.staySecLife >= S.stayNextLife) {
          const bonus = 100 + Math.floor(S.stayNextLife * 0.5);
          addGems(bonus, true);
          S.stayNextLife = S.stayNextLife === 15 ? 30 : S.stayNextLife + 30;
          window.DawnAudio?.chime('soft');
          toast(`⏳ 靜心停留記念（${S.staySecLife} 秒）：+${bonus}💎`);
          updateHUD();
        }
      }
    }, 1000);

    setInterval(() => Save.saveLocal(), 10000);
  }

  return {
    init, toast, addGems, grantComfort, switchTab, refreshAll,
    getState: () => S,
    quickLaunch: () => { switchTab('tab-battle'); dealDamage(getPower(), true); toast('🌅 今日啟航！自動淨化已啟動'); },
    saveName: () => {
      const v = (document.getElementById('nameInp')?.value || '').trim();
      if (v) { S.name = v; Save.saveLocal(); toast(`✨ 歡迎回來，${S.name} 指揮官`); }
    },
    nextQuote: () => {
      quoteIdx = (quoteIdx + 1) % D.QUOTES.length;
      const e = document.getElementById('radioTxt');
      if (e) e.textContent = D.QUOTES[quoteIdx];
    },
    hitManual: () => dealDamage(Math.max(2, Math.floor(getPower() * 0.6)), true),
    changeStage, buyAutoTap, selectHero, upgradeHero, upgradeEquip,
    startChestHold, stopChestHold, purifyWorry, harvestFarm, upgradeFarmEra,
    rollMonopoly, buyMonopolyTile, claimOffline, Save,
    recordGameWin: (baseGems, label) => {
      S.gamesPlayed++;
      const mult = 1 + (S.equipLvs.core - 1) * 0.08;
      const gain = Math.floor(baseGems * mult);
      addGems(gain);
      S.exp += 25;
      checkLevelUp();
      window.DawnAudio?.chime('win');
      toast(`🎉 ${label}完成！獲得 +${gain}💎（已累計 ${S.gamesPlayed} 局）`);
      refreshAll();
    }
  };
})();
window.addEventListener('DOMContentLoaded', () => window.DawnApp.init());
