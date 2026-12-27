/* ===== 曙光聖殿 2.0 — 全實圖＋主線 5 步留存引導引擎（2026-12-27 重構版） ===== */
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
    totalKills: 0,
    monsterHp: 44,
    monsterMaxHp: 44,
    autoTapLv: 0,
    autoFireOn: true,
    activeHero: 0,
    heroLvs: [1, 0, 0, 0, 0, 0, 0, 0],
    equipLvs: { head: 1, eye: 1, core: 1, charm: 1 },
    ownedArmory: [1, 2, 3, 4],
    activeSet: 'rock',
    journeyStep: 1,
    claimedChapters: {},
    landStage: 1,
    landProg: 0,
    landBlooms: 0,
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
    greenCycles: 0,
    visitedPages: {},
    pageLastVisit: {},
    staySecLife: 0,
    stayNextLife: 15,
    lastComfortTs: 0,
    lastPurifyTs: 0,
    heroComfortGiftTs: {},
    lastSaveTs: Date.now()
  });

  let S = defaultState();
  let currentTab = 'tab-home';
  let chestHoldTimer = null, attackHoldTimer = null, autoFireTimer = null;
  let globalTickTimer = null, saveTickTimer = null;
  let heroSkillCd = 0, myrrhTickSec = 0;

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

  /* ---- Guided Journey (5-Step Newcomer Onboarding + Chapter Quests) ---- */
  function completeJourneyStep(stepNum) {
    if (S.journeyStep !== stepNum) return;
    const st = D.JOURNEY_STEPS[stepNum - 1];
    S.journeyStep = stepNum + 1;
    if (st) {
      addGems(st.reward, true);
      window.DawnAudio?.chime('win');
      toast(`完成主線 ${stepNum}/5：${st.title}（+${st.reward}💎）`);
    }
    renderJourneyBar();
    updateHUD();
  }

  function getActiveChapterQuest() {
    for (const q of D.CHAPTER_QUESTS) {
      if (!S.claimedChapters[q.id]) return q;
    }
    return null;
  }

  function checkChapterQuests() {
    if (S.journeyStep <= 5) return;
    for (const q of D.CHAPTER_QUESTS) {
      if (!S.claimedChapters[q.id] && q.check(S)) {
        S.claimedChapters[q.id] = true;
        addGems(q.reward, true);
        window.DawnAudio?.chime('win');
        toast(`章節達成：${q.title}（+${q.reward}💎）`);
      }
    }
  }

  function renderJourneyBar() {
    const badge = document.getElementById('journeyBadge');
    const title = document.getElementById('journeyTitle');
    const cta = document.getElementById('journeyCta');
    document.querySelectorAll('.guide-pulse').forEach(el => el.classList.remove('guide-pulse'));

    if (S.journeyStep <= 5) {
      const st = D.JOURNEY_STEPS[S.journeyStep - 1];
      if (badge) badge.textContent = `主線 ${st.step}/5`;
      if (title) title.textContent = `${st.title}（獎 +${st.reward}💎）`;
      if (cta) cta.textContent = currentTab === st.tab ? '立即做 ▼' : '前往 ▶';
      if (currentTab === st.tab) {
        const tgt = document.getElementById(st.targetId);
        if (tgt) tgt.classList.add('guide-pulse');
      }
    } else {
      const q = getActiveChapterQuest();
      if (q) {
        if (badge) badge.textContent = '章節路線';
        if (title) title.textContent = `${q.title}（獎 +${q.reward}💎）`;
        if (cta) cta.textContent = '前往 ▶';
      } else {
        if (badge) badge.textContent = '自由探索';
        if (title) title.textContent = `已淨化 ${S.landBlooms} 塊沃土・最高第 ${S.maxStage} 關`;
        if (cta) cta.textContent = '去打怪 ▶';
      }
    }
  }

  function followJourney() {
    if (S.journeyStep <= 5) {
      const st = D.JOURNEY_STEPS[S.journeyStep - 1];
      switchTab(st.tab);
      toast(st.hint);
      setTimeout(() => {
        const tgt = document.getElementById(st.targetId);
        if (tgt) { tgt.classList.add('guide-pulse'); tgt.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      }, 80);
    } else {
      const q = getActiveChapterQuest();
      switchTab(q ? q.tab : 'tab-battle');
    }
  }

  /* ---- Boss 3-Tier Gradient & Formulas ---- */
  function getBossInfo(st) {
    const tierObj = D.BOSS_TIERS.find(t => st >= t.minStage && st <= t.maxStage) || D.BOSS_TIERS[0];
    const mob = tierObj.mobs[(st - 1) % tierObj.mobs.length];
    const bg = D.BATTLE_BGS[(Math.floor((st - 1) / 5)) % D.BATTLE_BGS.length];
    return { tier: tierObj.tier, label: tierObj.label, color: tierObj.color, mob, bg };
  }

  function getSetPieces() {
    const minLv = Math.min(...Object.values(S.equipLvs));
    return minLv >= 4 ? 4 : minLv >= 2 ? 2 : 1;
  }
  function getMonsterMaxHp(st) { return Math.floor(40 * Math.pow(1.12, st)); }
  function getStageDrop(st) {
    const base = Math.floor(3 + st * 1.2 + Math.log10(st + 1) * 8);
    const scavLv = S.heroLvs[6] || 0;
    const scavMult = scavLv > 0 ? (1.20 + (scavLv * 0.008) * (scavLv >= 31 ? 1.8 : 1)) : 1;
    const eyeMult = 1 + (S.equipLvs.eye - 1) * 0.06;
    return Math.max(3, Math.floor(base * scavMult * eyeMult));
  }
  function getCostCut() { return S.heroLvs[2] > 0 ? 0.92 : 1.0; }
  function getHeroCost(lv) { return Math.max(10, Math.floor(20 * Math.pow(1.11, lv) * getCostCut())); }
  function getEquipCost(lv) { return Math.max(15, Math.floor(22 * Math.pow(1.11, lv) * getCostCut())); }
  function getTotalHeroLv() { return S.heroLvs.reduce((a, b) => a + b, 0); }
  function getGreenInfo() {
    const step = Math.min(70, 1 + Math.floor(S.maxStage / 4) + Math.floor(getTotalHeroLv() / 15) + S.greenCycles * 3 + S.landBlooms * 2);
    const major = Math.ceil(step / 10);
    const minor = ((step - 1) % 10) + 1;
    return { step, major, minor, label: `綠化 ${major}-${minor}・${D.GREEN_NAMES[major - 1]}` };
  }
  function getOnlineMins() { return Math.floor((Date.now() - SESSION_START) / 60000); }

  function getPower(simHeroIdx = -1, simEquipId = null) {
    const hLvs = S.heroLvs.slice();
    if (simHeroIdx >= 0) hLvs[simHeroIdx]++;
    const eq = Object.assign({}, S.equipLvs);
    if (simEquipId) eq[simEquipId]++;

    const mainLv = Math.max(1, hLvs[S.activeHero] || 1);
    const mainBase = Math.floor(10 * Math.pow(1.095, mainLv));
    let sharedBase = 0;
    hLvs.forEach((lv, i) => {
      if (i !== S.activeHero && lv > 0) sharedBase += Math.floor(10 * Math.pow(1.095, lv) * 0.40);
    });
    const dawnAmp = hLvs[7] > 0 ? 1.2 : 1.0;
    const onlinePct = hLvs[7] > 0 ? Math.min(100, getOnlineMins()) : 0;
    const linxiPct = hLvs[0] > 0 ? 12 : 0;
    const armoryPct = (S.ownedArmory ? S.ownedArmory.length : 4) * 2;
    const rockSetPct = (S.activeSet === 'rock' && getSetPieces() >= 2) ? 15 : 0;
    const ashSetPct = (S.activeSet === 'ash' && getSetPieces() >= 2) ? 20 : 0;
    const eqHeadMult = 1 + eq.head * 0.10;
    const brainMult = 1 + Math.min(1.5, S.gamesPlayed * 0.02);
    return Math.max(10, Math.floor((mainBase + sharedBase * dawnAmp) * (1 + (linxiPct + onlinePct + rockSetPct + ashSetPct + armoryPct) / 100) * eqHeadMult * brainMult));
  }

  /* ---- 5-Stage Land Purification Loop ---- */
  function touchPurifyLand() {
    advanceLandPurify(2, false);
    addGems(10, true);
    window.DawnAudio?.chime('soft');
    completeJourneyStep(1);
    renderHomeLand();
    renderFarm();
    updateHUD();
  }

  function advanceLandPurify(points = 1, silent = false) {
    const rockBoost = (S.activeSet === 'rock' && getSetPieces() >= 4) ? 1.3 : 1.0;
    const linxiBoost = (S.heroLvs[0] > 0) ? 1.12 : 1.0;
    S.landProg += Math.max(1, Math.round(points * rockBoost * linxiBoost));
    while (S.landProg >= 5) {
      S.landProg -= 5;
      if (S.landStage < 5) {
        S.landStage++;
        const info = D.LAND_STAGES[S.landStage - 1];
        if (!silent) toast(`污染淨化進入第 ${S.landStage} 階：${info.name}`);
      } else {
        S.landBlooms++;
        S.landStage = 1;
        addGems(50, true);
        if (!silent) {
          window.DawnAudio?.chime('win');
          toast(`第 ${S.landBlooms} 塊污染焦土綻放為暖金花海！+50💎`);
        }
      }
    }
    checkChapterQuests();
  }

  function checkHeroUnlocks() {
    const g = getGreenInfo().step;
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
        toast(`新夥伴加入：${h.name}（永久共享加成生效）`);
        window.DawnAudio?.chime('win');
      }
    });
  }

  function addGems(n, silent = false) {
    const v = Math.max(0, Math.floor(n));
    if (!v) return;
    S.gems += v;
    S.totalGems += v;
    checkHeroUnlocks();
    checkChapterQuests();
    if (!silent) updateHUD();
  }

  function grantComfort(reason) {
    S.lastComfortTs = Date.now();
    const base = 5 + Math.floor(S.lv * 0.5);
    const linxiMult = S.heroLvs[0] > 0 ? 1.25 : 1.0;
    const rock4Mult = (S.activeSet === 'rock' && getSetPieces() >= 4) ? 1.25 : 1.0;
    const charmMult = 1 + (S.equipLvs.charm - 1) * 0.08;
    const amt = Math.max(5, Math.floor(base * linxiMult * rock4Mult * charmMult));
    addGems(amt);
    S.farmBonusMins += 5;
    advanceLandPurify(1, true);
    window.DawnAudio?.chime('soft');
    toast(`${reason}｜暖心補給 +${amt}💎`);
    return { amt };
  }

  /* ---- Interactive Hero Comfort Modal (Full Real Portrait) ---- */
  function openComfortModal(heroIdx) {
    const h = D.HEROES[heroIdx] || D.HEROES[0];
    const now = Date.now();
    const hr = new Date().getHours();
    let ctxTag = '日常同行';
    let line = h.comforts[0];
    if (hr >= 0 && hr < 5) { ctxTag = '凌晨守夜陪伴'; line = h.comforts[0]; }
    else if (now - (S.lastComfortTs || 0) < 180000) { ctxTag = '跌倒後即時安慰'; line = h.comforts[1] || h.comforts[0]; }
    else if (now - (S.lastPurifyTs || 0) < 180000) { ctxTag = '情緒樹洞回應'; line = h.comforts[1] || h.comforts[0]; }
    else { line = h.comforts[Math.floor(Math.random() * h.comforts.length)]; }

    const lastGift = S.heroComfortGiftTs[h.code] || 0;
    let giftTxt = '隨時點我，我都喺度陪你傾下偈。';
    if (now - lastGift >= 1800000) {
      S.heroComfortGiftTs[h.code] = now;
      addGems(15, true);
      advanceLandPurify(1, true);
      giftTxt = '收到夥伴暖心小禮：+15💎 與 +1 格淨化進度';
      window.DawnAudio?.chime('soft');
      updateHUD();
    }

    const body = document.getElementById('comfortModalBody');
    const modal = document.getElementById('comfortModal');
    if (body && modal) {
      body.innerHTML = `
        <img class="comfort-portrait" src="${h.anim || h.img}" alt="${h.name}">
        <div class="row" style="justify-content:space-between">
          <div style="font-weight:900;color:var(--gold-hi);font-size:15px">${h.name}</div>
          <span class="delta-pill">${ctxTag}</span>
        </div>
        <div class="radio-card">「${line}」</div>
        <div class="sub-txt"><b>故事：</b>${h.story}</div>
        <div class="sub-txt" style="color:var(--gold-hi)">${giftTxt}</div>
        <button type="button" class="btn-gold" style="padding:8px" onclick="DawnApp.closeComfortModal()">多謝你，我好啲喇</button>
      `;
      modal.classList.add('open');
    }
    completeJourneyStep(4);
  }
  function closeComfortModal() { document.getElementById('comfortModal')?.classList.remove('open'); }

  /* ---- Loot Drop Modal ---- */
  function grantRandomArmoryItem(forceNew = false) {
    if (!Array.isArray(S.ownedArmory)) S.ownedArmory = [1, 2, 3, 4];
    const missing = D.ARMORY_18.filter(x => !S.ownedArmory.includes(x.id));
    if (!missing.length) return null;
    if (!forceNew && Math.random() > 0.35) return null;
    const item = missing[Math.floor(Math.random() * missing.length)];
    S.ownedArmory.push(item.id);
    return item;
  }

  function showLootModal(item, gemsDropped, mobName) {
    const body = document.getElementById('lootModalBody');
    const modal = document.getElementById('lootModal');
    if (!body || !modal) return;
    body.innerHTML = `
      <div style="font-weight:900;color:var(--gold-hi);font-size:15px;text-align:center">淨化成功！擊倒「${mobName}」</div>
      <div class="row" style="background:rgba(6,95,70,0.32);padding:10px;border-radius:11px;border:1px solid var(--emerald)">
        <img class="equip-ico" style="width:58px;height:58px" src="${item.img}" alt="${item.name}">
        <div>
          <div style="font-weight:800;color:var(--gold-hi)">掉落新裝備：${item.name}</div>
          <div class="sub-txt">永久圖鑑加成：${item.bonus}｜同時獲得 +${gemsDropped}💎</div>
        </div>
      </div>
      <button type="button" class="btn-gold" style="padding:8px" onclick="DawnApp.closeLootModal()">收入裝備圖庫</button>
    `;
    modal.classList.add('open');
  }
  function closeLootModal() { document.getElementById('lootModal')?.classList.remove('open'); }

  /* ---- Battle Visual FX & Hold-to-Fire ---- */
  function spawnBattleFx(txt, isCrit) {
    const stage = document.getElementById('rpgStage');
    const bossEl = document.getElementById('battleBossImg');
    const heroEl = document.getElementById('battleHeroImg');
    const beam = document.getElementById('battleBeamFx');
    const fx = document.getElementById('battleFxLayer');
    if (!stage || currentTab !== 'tab-battle') return;

    if (bossEl) { bossEl.classList.add('boss-hit'); setTimeout(() => bossEl.classList.remove('boss-hit'), 95); }
    if (heroEl) { heroEl.classList.add('hero-lunge'); setTimeout(() => heroEl.classList.remove('hero-lunge'), 95); }
    if (beam) { beam.classList.add('fire'); setTimeout(() => beam.classList.remove('fire'), 110); }
    if (fx) {
      const pop = document.createElement('div');
      pop.className = 'dmg-pop' + (isCrit ? ' crit' : '');
      pop.textContent = txt;
      pop.style.right = (14 + Math.random() * 18) + '%';
      pop.style.top = (24 + Math.random() * 20) + '%';
      fx.appendChild(pop);
      setTimeout(() => { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 660);
    }
  }

  function recalcMonster(reset = true) {
    S.monsterMaxHp = getMonsterMaxHp(S.stage);
    if (reset || S.monsterHp <= 0 || S.monsterHp > S.monsterMaxHp) S.monsterHp = S.monsterMaxHp;
  }

  function dealDamage(dmg, manual = false, customLabel = null) {
    const mist2 = (S.activeSet === 'mist' && getSetPieces() >= 2) ? 0.12 : 0;
    const mist4 = (S.activeSet === 'mist' && getSetPieces() >= 4) ? 0.40 : 0;
    const critChance = 0.12 + (S.heroLvs[5] > 0 ? 0.15 : 0) + mist2;
    const isCrit = Math.random() < critChance;
    const critMult = 1.55 + mist4;
    const finalDmg = Math.max(1, Math.floor(dmg * (isCrit ? critMult : 1)));
    S.monsterHp -= finalDmg;
    if (manual || customLabel) {
      spawnBattleFx(customLabel || ((isCrit ? '暴擊 -' : '-') + finalDmg), isCrit || !!customLabel);
    }

    if (S.monsterHp <= 0) {
      const bInfo = getBossInfo(S.stage);
      const drop = getStageDrop(S.stage);
      addGems(drop, true);
      const expMult = S.heroLvs[3] > 0 ? 1.2 : 1.0;
      S.exp += Math.floor((10 + S.stage * 2) * expMult);
      S.stageKills++;
      S.totalKills = (S.totalKills || 0) + 1;
      advanceLandPurify(1, true);
      if (S.stage >= S.maxStage && S.stageKills >= 5) {
        S.maxStage = S.stage + 1;
        S.stageKills = 0;
        if (S.maxStage % 10 === 0) S.greenCycles++;
      }
      checkLevelUp();
      recalcMonster(true);

      const isStep2FirstKill = (S.journeyStep === 2);
      if (isStep2FirstKill) completeJourneyStep(2);
      if (manual) {
        window.DawnAudio?.chime('soft');
        const loot = grantRandomArmoryItem(isStep2FirstKill);
        if (loot && currentTab === 'tab-battle') {
          showLootModal(loot, drop, bInfo.mob.name);
        } else {
          toast(`淨化完成！+${drop}💎（第 ${S.stage} 關）`);
        }
      }
      renderBattlePanel();
      renderEquip();
    }
    updateHUD();
  }

  function castHeroSkill() {
    if (heroSkillCd > 0) return toast(`主動技冷卻中（餘 ${heroSkillCd} 秒）`);
    const h = D.HEROES[S.activeHero] || D.HEROES[0];
    const ash4 = (S.activeSet === 'ash' && getSetPieces() >= 4) ? 1.5 : 1.0;
    const pwr = getPower();
    heroSkillCd = 15;
    const skFx = document.getElementById('skillAnimOverlay');
    if (skFx) {
      skFx.setAttribute('src', (h.id === 1 || h.id === 4) ? './img/anim_skill_heal.webp' : './img/anim_skill_beam.webp');
      skFx.classList.add('show');
      setTimeout(() => skFx.classList.remove('show'), 950);
    }
    if (h.id === 0) { dealDamage(pwr * 2.4 * ash4, true, `${h.skillName}!`); advanceLandPurify(1); }
    else if (h.id === 1) { dealDamage(pwr * 2.2 * ash4, true, `${h.skillName}!`); addGems(20, true); }
    else if (h.id === 2) { dealDamage(pwr * 2.8 * ash4, true, `${h.skillName}!`); }
    else if (h.id === 3) { dealDamage(pwr * 3.0 * ash4, true, `${h.skillName}!`); }
    else if (h.id === 4) { dealDamage(pwr * 2.0 * ash4, true, `${h.skillName}!`); advanceLandPurify(2); S.farmBonusMins += 15; }
    else if (h.id === 5) { dealDamage(pwr * 3.2 * ash4, true, `${h.skillName}!`); }
    else if (h.id === 6) { dealDamage(pwr * 2.6 * ash4, true, `${h.skillName}!`); addGems(getStageDrop(S.stage) * 3, true); }
    else { dealDamage(pwr * 4.0 * ash4, true, `${h.skillName}!`); advanceLandPurify(2); }
    window.DawnAudio?.chime('win');
    toast(`釋放《${h.skillName}》！${h.skillDesc}`);
    renderBattlePanel();
    updateHUD();
  }

  function startHoldAttack(e) {
    if (e && e.preventDefault) e.preventDefault();
    hitManual();
    stopHoldAttack();
    attackHoldTimer = setInterval(() => hitManual(), 140);
  }
  function stopHoldAttack() { if (attackHoldTimer) { clearInterval(attackHoldTimer); attackHoldTimer = null; } }
  function hitManual() { dealDamage(Math.max(2, Math.floor(getPower() * 0.6)), true); }

  function restartAutoFireLoop() {
    if (autoFireTimer) { clearInterval(autoFireTimer); autoFireTimer = null; }
    if (!S.autoFireOn) return;
    const ms = Math.max(160, 420 - S.autoTapLv * 45);
    autoFireTimer = setInterval(() => {
      const showFx = (currentTab === 'tab-battle');
      dealDamage(Math.max(2, Math.floor(getPower() * (0.45 + S.autoTapLv * 0.12))), showFx);
    }, ms);
  }
  function toggleAutoFire() {
    S.autoFireOn = !S.autoFireOn;
    restartAutoFireLoop();
    renderBattlePanel();
    toast(S.autoFireOn ? '⚡ 自動連發已開啟（持續淨化攻擊中）' : '⏸ 自動連發已暫停（可隨時按住手動連發）');
  }

  function checkLevelUp() {
    let need = Math.floor(100 * Math.pow(S.lv, 1.45));
    while (S.exp >= need) {
      S.exp -= need; S.lv++;
      need = Math.floor(100 * Math.pow(S.lv, 1.45));
      toast(`聖殿晉升 Lv.${S.lv}！`);
    }
  }

  function changeStage(delta) {
    const next = S.stage + delta;
    if (next < 1 || next > S.maxStage) {
      if (delta > 0) toast(`打滿 5 隻即解鎖第 ${S.stage + 1} 關（目前 ${S.stageKills}/5）`);
      return;
    }
    S.stage = next;
    recalcMonster(true);
    updateHUD(); renderBattlePanel();
  }

  function buyAutoTap() {
    const cost = Math.floor(80 * Math.pow(1.45, S.autoTapLv));
    if (S.gems < cost) return toast(`還差 ${cost - S.gems}💎 解鎖自動連發`);
    if (S.autoTapLv > 0 && cost > S.gems * 0.5) return toast('半血緩衝保護：保留一半結晶更安心');
    S.gems -= cost; S.autoTapLv++; S.autoFireOn = true;
    restartAutoFireLoop();
    window.DawnAudio?.chime('win');
    toast(`自動連發提速至 Lv.${S.autoTapLv}（已自動開啟）`);
    updateHUD(); renderBattlePanel();
  }

  function selectHero(idx) {
    if (S.heroLvs[idx] <= 0) return toast(`達成「${D.HEROES[idx].unlockTxt}」即免費解鎖`);
    S.activeHero = idx;
    toast(`已切換主戰夥伴：${D.HEROES[idx].name}`);
    updateHUD(); renderHeroes(); renderBattlePanel(); renderEquip();
  }

  function upgradeHero(idx) {
    if (S.heroLvs[idx] <= 0) return toast(`達成「${D.HEROES[idx].unlockTxt}」即解鎖`);
    const cost = getHeroCost(S.heroLvs[idx]);
    if (S.gems < cost) return toast(`還差 ${cost - S.gems}💎`);
    if (S.heroLvs[idx] > 3 && cost > S.gems * 0.5) return toast('半血緩衝保護：每次最多花 50% 結晶');
    const before = getPower();
    S.gems -= cost; S.heroLvs[idx]++;
    const after = getPower();
    window.DawnAudio?.chime('win');
    toast(`${D.HEROES[idx].shortName} Lv.${S.heroLvs[idx]}｜共鳴力 ${before} ➔ ${after} (+${after - before})`);
    updateHUD(); renderHeroes();
  }

  function upgradeEquip(id) {
    const lv = S.equipLvs[id] || 1;
    const cost = getEquipCost(lv);
    if (S.gems < cost) return toast(`還差 ${cost - S.gems}💎`);
    if (lv > 3 && cost > S.gems * 0.5) return toast('半血緩衝保護：保留一半餘糧');
    const before = getPower();
    S.gems -= cost; S.equipLvs[id] = lv + 1;
    const after = getPower();
    window.DawnAudio?.chime('win');
    toast(`強化成功 Lv.${lv + 1}｜總共鳴力 ${before} ➔ ${after}`);
    completeJourneyStep(3);
    checkChapterQuests();
    updateHUD(); renderEquip();
  }

  function selectGearSet(setId) {
    S.activeSet = setId;
    const st = D.GEAR_SETS.find(x => x.id === setId);
    toast(`已切換套裝共鳴：${st?.name || setId}（${getSetPieces()} 件生效）`);
    updateHUD(); renderEquip();
  }

  function openChest(id) {
    const ch = D.CHESTS.find(c => c.id === id);
    if (!ch) return;
    if (S.gems < ch.cost) { stopChestHold(); return toast(`還差 ${ch.cost - S.gems}💎`); }
    S.gems -= ch.cost;
    const r = Math.random();
    let outTxt = '';
    if (r < ch.equipRate) {
      const loot = grantRandomArmoryItem(true);
      if (loot) {
        outTxt = `閃光出裝！解鎖圖鑑裝備【${loot.name}】（${loot.bonus}）`;
      } else {
        const slot = D.EQUIP_SLOTS[Math.floor(Math.random() * D.EQUIP_SLOTS.length)];
        S.equipLvs[slot.id]++;
        outTxt = `閃光強化！${slot.name} 直接 +1 級（現 Lv.${S.equipLvs[slot.id]}）`;
      }
      window.DawnAudio?.chime('win');
    } else if (r < ch.equipRate + 0.28) {
      const gain = ch.hiMin + Math.floor(Math.random() * (ch.hiMax - ch.hiMin + 1));
      addGems(gain, true);
      outTxt = `暴擊回本！獲得 +${gain}💎`;
      window.DawnAudio?.chime('chest');
    } else {
      const gain = ch.lowMin + Math.floor(Math.random() * (ch.lowMax - ch.lowMin + 1));
      const sh = ch.shardBase + Math.floor(Math.random() * 3);
      addGems(gain, true); S.shards += sh;
      outTxt = `開出 +${gain}💎 ＋ 強化碎片 +${sh}`;
      window.DawnAudio?.chime('chest');
    }
    const feed = document.getElementById('chestFeed');
    if (feed) feed.innerHTML = `<span class="delta-pill">${outTxt}</span>｜餘額 <b>${S.gems.toLocaleString()}💎</b>`;
    updateHUD(); renderEquip();
  }
  function startChestHold(id) { openChest(id); stopChestHold(); chestHoldTimer = setInterval(() => openChest(id), 220); }
  function stopChestHold() { if (chestHoldTimer) { clearInterval(chestHoldTimer); chestHoldTimer = null; } }

  function purifyWorry() {
    const inp = document.getElementById('purifyInput');
    const txt = (inp?.value || '').trim();
    if (!txt) return toast('哪怕只寫一個字，我都會幫你化成星塵');
    inp.value = '';
    S.purifyCount++; S.lastPurifyTs = Date.now();
    const myrrhDouble = S.heroLvs[4] > 0 ? 2 : 1;
    S.farmBonusMins += 15 * myrrhDouble;
    addGems(15, true); advanceLandPurify(2, true);
    spawnStardustBurst();
    window.DawnAudio?.chime('win');
    toast(`煩惱已化作金色星塵｜農場 +${15 * myrrhDouble} 分養分、淨化 +2 格`);
    updateHUD(); renderFarm(); renderHomeLand();
  }

  function spawnStardustBurst() {
    const c = document.getElementById('stardustCanvas');
    if (!c) return;
    c.width = c.offsetWidth || 320; c.height = c.offsetHeight || 100;
    const ctx = c.getContext('2d');
    const pts = Array.from({ length: 40 }, () => ({
      x: c.width * (0.2 + Math.random() * 0.6), y: c.height * 0.6,
      vx: (Math.random() - 0.5) * 2.4, vy: -1 - Math.random() * 2.2, a: 1, r: 1.5 + Math.random() * 2.5
    }));
    let frames = 0;
    function step() {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.a -= 0.022;
        if (p.a > 0) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(253,230,138,${p.a})`; ctx.fill(); }
      });
      if (++frames < 50) requestAnimationFrame(step); else ctx.clearRect(0, 0, c.width, c.height);
    }
    requestAnimationFrame(step);
  }

  function harvestFarm() {
    const era = D.FARM_ERAS[Math.min(D.FARM_ERAS.length - 1, S.farmEra - 1)];
    const mins = Math.min(10080, Math.floor((Date.now() - S.farmLastHarvest) / 60000) + S.farmBonusMins);
    const cycles = Math.max(1, Math.floor(mins / 10));
    const myrrhHero = S.heroLvs[4] > 0 ? 1.25 : 1.0;
    const myrrhSet = (S.activeSet === 'myrrh' && getSetPieces() >= 2) ? 1.25 : 1.0;
    const gain = Math.floor(era.yield * cycles * myrrhHero * myrrhSet);
    S.farmLastHarvest = Date.now(); S.farmBonusMins = 0;
    addGems(gain); advanceLandPurify(1, true);
    window.DawnAudio?.chime('win');
    toast(`收成 ${era.name}：+${gain.toLocaleString()}💎`);
    completeJourneyStep(5);
    renderFarm(); renderHomeLand();
  }
  function upgradeFarmEra() {
    if (S.farmEra >= D.FARM_ERAS.length) return toast('已達永恆曙光紀元！');
    const next = D.FARM_ERAS[S.farmEra];
    if (S.lv < next.reqLv) return toast(`聖殿達 Lv.${next.reqLv} 解鎖「${next.name}」`);
    S.farmEra++; window.DawnAudio?.chime('win');
    toast(`生態艙演進至 Era ${S.farmEra}：${next.name}！`);
    renderFarm(); updateHUD();
  }

  const MONO_TILES = [
    { name: "曙光起點", price: 0, rent: 0 }, { name: "苔蘚苗圃", price: 80, rent: 24 },
    { name: "清泉蓄站", price: 110, rent: 32 }, { name: "晨光風車", price: 140, rent: 42 },
    { name: "補給驛站", price: 0, rent: 0 }, { name: "暖心木屋", price: 180, rent: 54 },
    { name: "花海溫室", price: 220, rent: 68 }, { name: "微光燈塔", price: 260, rent: 82 },
    { name: "水晶泉眼", price: 0, rent: 0 }, { name: "豐收穀倉", price: 300, rent: 95 },
    { name: "平安廣場", price: 360, rent: 115 }, { name: "曙光聖殿", price: 420, rent: 140 }
  ];
  function rollMonopoly() {
    const dice = 1 + Math.floor(Math.random() * 6);
    const prev = S.monoPos;
    S.monoPos = (S.monoPos + dice) % MONO_TILES.length;
    if (S.monoPos < prev) {
      S.monoLaps++;
      const lapBonus = Math.floor(150 * (1 + S.monoLegacyPct / 100));
      S.monoCash += lapBonus; addGems(25 + S.monoLaps * 5, true);
      toast(`過圈第 ${S.monoLaps} 圈！+${lapBonus} 金幣、+${25 + S.monoLaps * 5}💎`);
    }
    const tile = MONO_TILES[S.monoPos];
    if (tile.price === 0) { S.monoCash += 90; toast(`擲出 ${dice} ➔ ${tile.name}（+90 金幣）`); }
    else if (S.monoOwned[S.monoPos]) {
      const inc = Math.floor(tile.rent * (1 + S.monoCombo * 0.12));
      S.monoCash += inc; toast(`擲出 ${dice} ➔ 自家 ${tile.name} 收息 +${inc} 金幣`);
    } else { toast(`擲出 ${dice} ➔ ${tile.name}（可買地觸發連購）`); }
    window.DawnAudio?.chime('soft'); updateHUD(); renderMonopoly();
  }
  function buyMonopolyTile() {
    const tile = MONO_TILES[S.monoPos];
    if (!tile || tile.price === 0 || S.monoOwned[S.monoPos]) return toast('此格已擁有或為驛站');
    if (S.monoCash < tile.price) return toast(`金幣不足（需 ${tile.price}）`);
    S.monoCash -= tile.price; S.monoOwned[S.monoPos] = true; S.monoCombo++;
    const comboMult = 1 + Math.min(0.6, 0.10 * S.monoCombo) * (S.heroLvs[5] > 0 ? 1.5 : 1);
    const gemBonus = Math.floor(12 * comboMult);
    addGems(gemBonus, true); advanceLandPurify(1, true);
    window.DawnAudio?.chime('win');
    toast(`連購 ×${S.monoCombo}！買入 ${tile.name}，+${gemBonus}💎`);
    if (Object.keys(S.monoOwned).length >= 9) {
      S.monoLegacyPct += 15; S.monoOwned = {}; S.monoCash += 600;
      toast('全城綠化完成！跨局契約永久 +15% 並開新巡迴');
    }
    checkChapterQuests(); updateHUD(); renderMonopoly();
  }

  function claimOffline() {
    const sec = Math.min(604800, Math.max(10, Math.floor((Date.now() - S.lastSaveTs) / 1000)));
    const sefMult = S.heroLvs[1] > 0 ? 1.15 : 1.0;
    const myrrh4 = (S.activeSet === 'myrrh' && getSetPieces() >= 4) ? 1.2 : 1.0;
    const charmMult = 1 + (S.equipLvs.charm - 1) * 0.08;
    const gain = Math.max(20, Math.floor((sec / 60) * (2.5 + S.lv * 0.6) * sefMult * myrrh4 * charmMult));
    S.lastSaveTs = Date.now(); addGems(gain);
    window.DawnAudio?.chime('win');
    toast(`領取 7 日離線守護補給：+${gain.toLocaleString()}💎`);
    saveLocal(); renderHomeExtras();
  }

  const Save = {
    encode(o) { return 'DAWN2_' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); },
    decode(s) {
      if (!s || !s.startsWith('DAWN2_')) return null;
      try { return JSON.parse(decodeURIComponent(escape(atob(s.slice(6))))); } catch (e) { return null; }
    },
    saveLocal() { try { localStorage.setItem(SAVE_KEY, this.encode(S)); } catch (e) {} },
    loadLocal() { try { const d = this.decode(localStorage.getItem(SAVE_KEY)); if (d) S = Object.assign(defaultState(), d); } catch (e) {} },
    copyText(txt) {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).catch(() => this.fbCopy(txt));
      else this.fbCopy(txt);
    },
    fbCopy(txt) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); },
    copyCode() { this.saveLocal(); this.copyText(this.encode(S)); window.DawnAudio?.chime('soft'); toast('存檔碼已複製剪貼簿'); },
    shareCode() { const code = this.encode(S); this.copyText(code); if (navigator.share) navigator.share({ title: '曙光聖殿 2.0 存檔碼', text: code }).catch(() => {}); else toast('存檔碼已複製，可直接分享給自己'); },
    downloadTxt() { const blob = new Blob([this.encode(S)], { type: 'text/plain;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `曙光聖殿存檔_${new Date().toISOString().slice(0, 10)}.txt`; a.click(); toast('已下載 .txt 存檔備份'); },
    restoreCode() {
      const inp = document.getElementById('restoreInp');
      const val = (inp?.value || '').trim();
      if (!val) return toast('請先貼上存檔碼');
      const up = val.toUpperCase(), clean = up.replace(/^\*/, '');
      const clearInp = () => { if (inp) inp.value = ''; };
      const backupBeforeSecret = () => { try { if (!localStorage.getItem(PRE_GM_KEY)) localStorage.setItem(PRE_GM_KEY, this.encode(S)); } catch (e) {} };
      if (up === 'GT20271001') {
        backupBeforeSecret();
        S.gems += 50000; S.totalGems += 50000; S.lv = Math.max(S.lv, 50); S.maxStage = Math.max(S.maxStage, 140); S.stage = Math.max(S.stage, 140);
        checkHeroUnlocks(); this.saveLocal(); recalcMonster(false); refreshAll(); clearInp(); window.DawnAudio?.chime('win'); return toast('已套用中階進度狀態');
      }
      if (up === 'GT20271002') {
        backupBeforeSecret();
        S.gems += 500000; S.totalGems += 500000; S.lv = Math.max(S.lv, 120); S.maxStage = Math.max(S.maxStage, 350); S.stage = Math.max(S.stage, 350);
        S.ownedArmory = D.ARMORY_18.map(x => x.id);
        checkHeroUnlocks(); this.saveLocal(); recalcMonster(false); refreshAll(); clearInp(); window.DawnAudio?.chime('win'); return toast('已套用全滿進度狀態');
      }
      if (up === 'GREATRESET') {
        try { const prev = localStorage.getItem(PRE_GM_KEY); const d = prev ? this.decode(prev) : null; S = d ? Object.assign(defaultState(), d) : defaultState(); localStorage.removeItem(PRE_GM_KEY); } catch (e) { S = defaultState(); }
        this.saveLocal(); recalcMonster(false); refreshAll(); clearInp(); window.DawnAudio?.chime('win'); return toast('已完整還原原檔進度');
      }
      if (clean === 'GTMILLION' || clean === 'GTBILLION' || clean === 'GTTRILLION') {
        const addAmt = { GTMILLION: 1e6, GTBILLION: 1e9, GTTRILLION: 1e12 }[clean];
        S.gems += addAmt; S.totalGems += addAmt; this.saveLocal(); refreshAll(); clearInp(); window.DawnAudio?.chime('win'); return toast(`已注入 ${addAmt.toLocaleString()} 鑽石`);
      }
      const d = this.decode(val);
      if (!d) return toast('存檔碼格式不正確');
      S = Object.assign(defaultState(), d);
      this.saveLocal(); recalcMonster(false); refreshAll(); clearInp(); window.DawnAudio?.chime('win'); toast('進度已成功還原！');
    }
  };
  function saveLocal() { Save.saveLocal(); }

  function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === tabId));
    const now = Date.now();
    if (!S.visitedPages[tabId]) {
      S.visitedPages[tabId] = now; S.pageLastVisit[tabId] = now;
      if (tabId !== 'tab-home') { addGems(1000, true); window.DawnAudio?.chime('win'); toast('首次到訪記念：+1,000 希望結晶！'); }
    } else if (tabId === 'tab-life' && (now - (S.pageLastVisit[tabId] || 0)) >= 60000) {
      S.pageLastVisit[tabId] = now; addGems(500, true); window.DawnAudio?.chime('soft'); toast('重訪《生死記錄儀》記念：+500💎');
    }
    refreshAll();
  }

  /* ---- Renderers (100% Real Images, Zero Emoji Placeholders) ---- */
  function updateHUD() {
    const g = getGreenInfo(), b = getBossInfo(S.stage);
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('hudGems', S.gems.toLocaleString());
    set('hudLv', 'Lv.' + S.lv);
    set('hudPower', getPower().toLocaleString());
    set('hudLandShort', `${S.landStage}/5 (${S.landProg}/5)`);
    set('hudGreen', g.label);
    const stageHint = S.stage < S.maxStage ? '可按＋進下關' : `${Math.min(5, S.stageKills)}/5`;
    set('miniName', `${b.mob.name} Lv.${S.stage}（${stageHint}）`);
    set('miniHp', `${Math.max(0, S.monsterHp).toLocaleString()} / ${S.monsterMaxHp.toLocaleString()}`);
    const pct = Math.max(0, Math.min(100, (S.monsterHp / S.monsterMaxHp) * 100));
    const bar = document.getElementById('miniHpBar');
    if (bar) bar.style.width = pct + '%';
    set('stageBossHpTxt', `${Math.max(0, S.monsterHp).toLocaleString()} / ${S.monsterMaxHp.toLocaleString()}`);
    const sbar = document.getElementById('stageBossHpBar');
    if (sbar) sbar.style.width = pct + '%';
  }

  function renderHomeLand() {
    const curL = D.LAND_STAGES[S.landStage - 1];
    const img = document.getElementById('homeLandImg');
    if (img && img.getAttribute('src') !== curL.img) img.setAttribute('src', curL.img);
    const t = document.getElementById('homeLandTitle');
    if (t) t.textContent = `第 ${S.landStage}/5 階・${curL.name}（進度 ${S.landProg}/5）`;
    const d = document.getElementById('homeLandDesc');
    if (d) d.textContent = curL.desc;
  }

  function renderHomeExtras() {
    const inp = document.getElementById('nameInp');
    if (inp && document.activeElement !== inp) inp.value = S.name;
    const mins = Math.min(10080, Math.floor((Date.now() - S.lastSaveTs) / 60000));
    const el = document.getElementById('offlineTxt');
    if (el) el.textContent = `離線累積 ${mins} 分`;
  }

  function renderHeroes() {
    const box = document.getElementById('heroList');
    if (!box) return;
    box.innerHTML = D.HEROES.map((h, i) => {
      const lv = S.heroLvs[i], unlocked = lv > 0;
      const cost = getHeroCost(Math.max(1, lv));
      const diff = unlocked ? (getPower(i) - getPower()) : 0;
      return `<div class="hero-card ${S.activeHero === i ? 'active-hero' : ''}" id="heroCard${i}">
        <div class="row">
          <img class="hero-ava-img" src="${h.img}" alt="${h.name}" onclick="DawnApp.openComfortModal(${i})">
          <div style="flex:1;min-width:0;cursor:pointer" onclick="DawnApp.openComfortModal(${i})">
            <div style="font-weight:800;font-size:13px;color:var(--gold-hi)">${h.name} ${unlocked ? `Lv.${lv}` : '未解鎖'}</div>
            <div class="sub-txt">技：《${h.skillName}》</div>
            <div class="sub-txt" style="font-size:10.5px">${h.passiveTxt}</div>
          </div>
        </div>
        <div class="row">
          ${unlocked
            ? `<button type="button" class="btn-warm" style="flex:0.9" onclick="DawnApp.selectHero(${i})">${S.activeHero === i ? '出戰中' : '設為主戰'}</button>
               <button type="button" class="btn-warm" style="flex:0.8" onclick="DawnApp.openComfortModal(${i})">聽安慰</button>
               <button type="button" class="btn-em" style="flex:1.2" onclick="DawnApp.upgradeHero(${i})">升 ${cost}💎 (+${diff})</button>`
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
      center.innerHTML = `<img class="hero-ava-img" style="width:50px;height:60px" src="${activeH.img}" onclick="DawnApp.openComfortModal(${S.activeHero})">
        <div><div style="font-weight:800;color:var(--gold-hi);font-size:13.5px">${activeH.name} Lv.${S.heroLvs[S.activeHero]}</div>
        <div class="sub-txt">總共鳴 <b>${getPower().toLocaleString()}</b>｜碎片 <b>${S.shards}</b>｜套裝激活 <b>${getSetPieces()} 件</b></div></div>`;
    }
    box.innerHTML = D.EQUIP_SLOTS.map((s, idx) => {
      const lv = S.equipLvs[s.id] || 1, cost = getEquipCost(lv);
      const diff = getPower(-1, s.id) - getPower();
      return `<div class="hero-card">
        <div class="row" style="justify-content:space-between">
          <div class="row" style="min-width:0">
            <img class="equip-ico" src="${s.img}" alt="${s.name}">
            <div><b>${s.name} Lv.${lv}</b><div class="sub-txt">${s.passive}｜${s.active}</div></div>
          </div>
          <button type="button" class="btn-em" ${idx === 0 ? 'id="equipFirstUpBtn"' : ''} onclick="DawnApp.upgradeEquip('${s.id}')">強化 ${cost}💎${diff > 0 ? ` (+${diff})` : ''}</button>
        </div>
      </div>`;
    }).join('');

    const sg = document.getElementById('gearSetGrid');
    const pieces = getSetPieces();
    const curSet = D.GEAR_SETS.find(x => x.id === S.activeSet) || D.GEAR_SETS[0];
    const sb = document.getElementById('activeSetBadge');
    if (sb) sb.textContent = `${curSet.name}（${pieces}件）`;
    if (sg) {
      sg.innerHTML = D.GEAR_SETS.map(st => `<button type="button" class="set-card ${S.activeSet === st.id ? 'active-set' : ''}" onclick="DawnApp.selectGearSet('${st.id}')">
        <img class="equip-ico" style="width:36px;height:36px" src="${st.img}" alt="${st.name}">
        <div>
          <div style="font-weight:800;font-size:11.5px;color:var(--gold-hi)">${st.name}</div>
          <div class="sub-txt" style="font-size:10px">2件：${st.req2}</div>
          <div class="sub-txt" style="font-size:10px">4件：${st.req4}</div>
        </div>
      </button>`).join('');
    }

    const ag = document.getElementById('armoryGrid');
    const ac = document.getElementById('armoryCount');
    const owned = Array.isArray(S.ownedArmory) ? S.ownedArmory : [1, 2, 3, 4];
    if (ac) ac.textContent = `${owned.length} / 18（全隊 +${owned.length * 2}%）`;
    if (ag) {
      ag.innerHTML = D.ARMORY_18.map(it => {
        const has = owned.includes(it.id);
        return `<div class="armory-cell ${has ? 'owned' : ''}" title="${it.name}：${it.bonus}">
          <img src="${it.img}" alt="${it.name}">
          <div class="arm-nm">${it.name}</div>
        </div>`;
      }).join('');
    }

    const cb = document.getElementById('chestGrid');
    if (cb) {
      cb.innerHTML = D.CHESTS.map(c => `<button type="button" class="btn-warm" onpointerdown="DawnApp.startChestHold('${c.id}')" onpointerup="DawnApp.stopChestHold()" onpointerleave="DawnApp.stopChestHold()" onpointercancel="DawnApp.stopChestHold()">
        <img class="equip-ico" style="width:34px;height:34px;margin:0 auto 3px" src="${c.img}" alt="${c.name}">
        <div style="font-weight:800;font-size:11.5px">${c.name}</div>
        <div style="font-size:10px;color:var(--sub)">${c.cost}💎 連開</div>
      </button>`).join('');
    }
  }

  function renderBattlePanel() {
    const b = getBossInfo(S.stage);
    const h = D.HEROES[S.activeHero] || D.HEROES[0];
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('battleTierBadge', `T${b.tier}・${b.label}`);
    set('battleStageTxt', `第 ${S.stage} 關`);
    set('stageBossName', `${b.mob.name} Lv.${S.stage}`);
    set('battleHeroName', `${h.shortName} Lv.${S.heroLvs[S.activeHero] || 1}`);
    set('battleBossTag', `T${b.tier} 目標`);
    set('battleMaxTxt', `最高第 ${S.maxStage} 關｜掉鑽 ${getStageDrop(S.stage)}💎｜擊倒 5 隻進下關 (${S.stageKills}/5)`);

    const setSrc = (id, src) => { const el = document.getElementById(id); if (el && el.getAttribute('src') !== src) el.setAttribute('src', src); };
    setSrc('battleBgImg', b.bg);
    setSrc('battleHeroImg', h.anim || h.img);
    setSrc('battleBossImg', b.mob.img);

    const autoCost = Math.floor(80 * Math.pow(1.45, S.autoTapLv));
    set('autoTapBtn', `提速 Lv.${S.autoTapLv} (${autoCost}💎)`);
    const afBtn = document.getElementById('autoFireToggleBtn');
    if (afBtn) {
      afBtn.textContent = S.autoFireOn ? '⚡ 自動連發：開' : '⏸ 自動連發：關';
      afBtn.classList.toggle('auto-on-btn', !!S.autoFireOn);
    }
    const skBtn = document.getElementById('heroSkillBtn');
    if (skBtn) {
      skBtn.disabled = heroSkillCd > 0;
      skBtn.textContent = heroSkillCd > 0 ? `${h.skillName} (${heroSkillCd}s)` : `主動技《${h.skillName}》`;
    }
  }

  function renderFarm() {
    const landBox = document.getElementById('landPurifyBox');
    const bloomEl = document.getElementById('landBloomCount');
    if (bloomEl) bloomEl.textContent = `已綻放 ${S.landBlooms} 塊`;
    if (landBox) {
      const curL = D.LAND_STAGES[S.landStage - 1];
      landBox.innerHTML = `
        <div class="land-banner-wrap">
          <img class="land-banner-img" src="${curL.img}" alt="${curL.name}">
          <div class="land-banner-overlay">
            <div class="land-banner-title">第 ${S.landStage}/5 階・${curL.name}（${S.landProg}/5）</div>
            <div class="land-banner-sub">${curL.desc}</div>
          </div>
        </div>
        <div class="land-steps">
          ${D.LAND_STAGES.map(st => `<div class="land-step ${st.stage < S.landStage ? 'done' : st.stage === S.landStage ? 'now' : ''}">
            <img src="${st.img}" alt="${st.name}">
            <div>${st.stage}.${st.name.slice(0, 3)}</div>
          </div>`).join('')}
        </div>`;
    }
    const era = D.FARM_ERAS[Math.min(D.FARM_ERAS.length - 1, S.farmEra - 1)];
    const next = D.FARM_ERAS[S.farmEra];
    const box = document.getElementById('farmEraBox');
    if (box) {
      box.innerHTML = `
        <div class="land-banner-wrap" style="height:125px;margin-bottom:6px">
          <img class="land-banner-img" src="${era.img}" alt="${era.name}">
          <div class="land-banner-overlay">
            <div class="land-banner-title">Era ${era.era}・${era.name}</div>
            <div class="land-banner-sub">${era.desc}｜每 10 分產 ${era.yield.toLocaleString()}💎（加速 +${S.farmBonusMins} 分）</div>
          </div>
        </div>
        <div class="row">
          <button type="button" class="btn-em" id="farmHarvestBtn" style="flex:1" onclick="DawnApp.harvestFarm()">一鍵收成</button>
          ${next ? `<button type="button" class="btn-warm" style="flex:1" onclick="DawnApp.upgradeFarmEra()">演進 Era ${next.era} (Lv.${next.reqLv})</button>` : '<span class="delta-pill">終極紀元</span>'}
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
        <div style="font-size:10px;color:var(--sub)">${t.price ? (S.monoOwned[i] ? '已綠化' : t.price + '金') : '驛站'}</div>
      </div>`).join('');
    }
  }

  function renderRank() {
    const box = document.getElementById('rankBox');
    if (!box) return;
    const g = getGreenInfo();
    box.innerHTML = `<div class="grid2">
      <div class="hero-card"><div class="sub-txt">綠化進度</div><b>${g.step} / 70 階</b></div>
      <div class="hero-card"><div class="sub-txt">綻放沃土數</div><b>${S.landBlooms} 塊</b></div>
      <div class="hero-card"><div class="sub-txt">收藏裝備圖鑑</div><b>${(S.ownedArmory || []).length} / 18 件</b></div>
      <div class="hero-card"><div class="sub-txt">完成腦力特訓</div><b>${S.gamesPlayed} 局</b></div>
    </div>`;
  }

  function refreshAll() {
    updateHUD(); renderHomeLand(); renderHomeExtras(); renderHeroes(); renderEquip();
    renderBattlePanel(); renderFarm(); renderMonopoly(); renderRank(); renderJourneyBar();
  }

  function startBgParticles() {
    const bgc = document.getElementById('bgCanvas');
    if (!bgc) return;
    const ctx = bgc.getContext('2d');
    const resize = () => { bgc.width = window.innerWidth; bgc.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const pts = Array.from({ length: 24 }, () => ({
      x: Math.random() * bgc.width, y: Math.random() * bgc.height,
      r: 1.4 + Math.random() * 2.1, vy: -0.18 - Math.random() * 0.35,
      a: 0.25 + Math.random() * 0.5, g: Math.random() < 0.38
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

  function init() {
    Save.loadLocal();
    checkHeroUnlocks();
    recalcMonster(false);
    window.DawnAudio?.init();
    document.addEventListener('contextmenu', (e) => {
      if (!e.target || (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA')) e.preventDefault();
    });
    window.addEventListener('pointerup', stopHoldAttack);
    window.addEventListener('touchend', stopHoldAttack);
    window.addEventListener('blur', stopHoldAttack);
    document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    startBgParticles();
    refreshAll();
    window.DawnGames?.init();
    restartAutoFireLoop();

    if (globalTickTimer) clearInterval(globalTickTimer);
    globalTickTimer = setInterval(() => {
      if (!S.autoFireOn) dealDamage(Math.floor(getPower() * 0.25), false);
      if (heroSkillCd > 0) { heroSkillCd--; if (currentTab === 'tab-battle') renderBattlePanel(); }
      myrrhTickSec++;
      if (myrrhTickSec >= 30) {
        myrrhTickSec = 0;
        advanceLandPurify((S.activeSet === 'myrrh' && getSetPieces() >= 4) ? 2 : 1, true);
      }
      if (currentTab === 'tab-life') {
        S.staySecLife++;
        const el = document.getElementById('lifeStayTxt');
        if (el) el.textContent = `已靜心停留 ${S.staySecLife} 秒｜下次獎賞：${S.stayNextLife} 秒`;
        if (S.staySecLife >= S.stayNextLife) {
          const bonus = 100 + Math.floor(S.stayNextLife * 0.5);
          addGems(bonus, true);
          S.stayNextLife = S.stayNextLife === 15 ? 30 : S.stayNextLife + 30;
          window.DawnAudio?.chime('soft'); toast(`靜心停留記念（${S.staySecLife} 秒）：+${bonus}💎`);
          updateHUD();
        }
      }
    }, 1000);

    if (saveTickTimer) clearInterval(saveTickTimer);
    saveTickTimer = setInterval(() => Save.saveLocal(), 10000);
  }

  return {
    init, toast, addGems, grantComfort, switchTab, refreshAll,
    getState: () => S,
    followJourney, touchPurifyLand,
    saveName: () => { const v = (document.getElementById('nameInp')?.value || '').trim(); if (v) { S.name = v; Save.saveLocal(); toast(`歡迎回來，${S.name} 指揮官`); } },
    hitManual, startHoldAttack, stopHoldAttack, toggleAutoFire, castHeroSkill,
    changeStage, buyAutoTap, selectHero, upgradeHero, upgradeEquip, selectGearSet,
    startChestHold, stopChestHold, purifyWorry, harvestFarm, upgradeFarmEra,
    rollMonopoly, buyMonopolyTile, claimOffline, openComfortModal, closeComfortModal, closeLootModal, Save,
    recordGameWin: (baseGems, label) => {
      S.gamesPlayed++;
      const mist4 = (S.activeSet === 'mist' && getSetPieces() >= 4) ? 1.2 : 1.0;
      const gain = Math.floor(baseGems * (1 + (S.equipLvs.core - 1) * 0.08) * mist4);
      addGems(gain); S.exp += Math.floor(25 * (S.heroLvs[3] > 0 ? 1.2 : 1.0));
      advanceLandPurify(1, true); checkLevelUp(); checkChapterQuests();
      window.DawnAudio?.chime('win');
      toast(`${label}完成！獲得 +${gain}💎（累計 ${S.gamesPlayed} 局）`);
      refreshAll();
    }
  };
})();
window.addEventListener('DOMContentLoaded', () => window.DawnApp.init());
