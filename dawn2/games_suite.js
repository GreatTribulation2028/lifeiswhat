/* ===== 曙光聖殿 2.0 — 7 款科研實證腦力特訓小遊戲（Post 實測痛點全修復：先按開始+Enter、5層金字塔19粒單點、緊湊湊數字、箭嘴8發、去小花、去掃雷） ===== */
window.DawnGames = (function () {
  const D = window.DAWN_DATA;
  let activeId = 'digit', lvl = 1, activeTimers = [];

  function clearTimers() { activeTimers.forEach(id => { clearTimeout(id); clearInterval(id); }); activeTimers = []; }
  function later(fn, ms) { const id = setTimeout(fn, ms); activeTimers.push(id); return id; }

  function renderMenu() {
    const m = document.getElementById('gameMenu');
    if (!m) return;
    m.innerHTML = D.SCI_GAMES.map(g => `<button type="button" class="game-pill ${g.id === activeId ? 'active' : ''}" onclick="DawnGames.select('${g.id}')">
      <span>${g.icon} ${g.name}</span>
    </button>`).join('');
  }

  function select(id) {
    clearTimers();
    activeId = id;
    renderMenu();
    launch();
  }

  function stepLvl(d) {
    lvl = Math.max(1, lvl + d);
    const el = document.getElementById('gameLvlTxt');
    if (el) el.textContent = `第 ${lvl} 關`;
    launch();
  }

  function mountShell(title, bodyHtml) {
    const g = D.SCI_GAMES.find(x => x.id === activeId);
    const arena = document.getElementById('gameArena');
    const sci = document.getElementById('gameSciBox');
    const lvEl = document.getElementById('gameLvlTxt');
    if (lvEl) lvEl.textContent = `第 ${lvl} 關`;
    if (arena) arena.innerHTML = `<div style="font-weight:800;color:var(--gold-hi);font-size:13.5px;text-align:center">${title}</div>${bodyHtml}`;
    if (sci && g) {
      sci.innerHTML = `<b>🔬 ${g.basis}</b>｜${g.desc}`;
    }
  }

  function launch() {
    clearTimers();
    if (activeId === 'digit') return runDigit();
    if (activeId === 'pearls') return runPearls();
    if (activeId === 'match') return runMatch();
    if (activeId === 'arrows') return runArrows();
    if (activeId === 'flash') return runFlash();
    if (activeId === 'mole') return runMole();
    if (activeId === 'iq') return runIQ();
  }

  /* 1. 記數字（必須先按開始，作答支援 Enter 提交） */
  function runDigit() {
    let round = 1;
    function showStart() {
      clearTimers();
      mountShell(`🔢 記數字（第 ${lvl} 關・共 3 回合）`, `
        <div class="sub-txt" style="text-align:center">準備好才按開始，看清數字後按「已記好」或等時間到即可輸入（支援 Enter 提交）。</div>
        <button type="button" class="btn-gold" style="max-width:220px" id="digStartBtn">▶ 開始記數字</button>
      `);
      document.getElementById('digStartBtn').onclick = nextRound;
    }
    function nextRound() {
      const len = Math.min(8, 3 + Math.floor((lvl - 1) / 2) + (round - 1));
      const seq = Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');
      const S = DawnApp.getState();
      const eyeBonus = ((S.equipLvs.eye || 1) - 1) * 200;
      const sefBonus = (S.heroLvs[1] > 0) ? 1500 : 0; // H02 瑟芙支援 +1.5s
      const waitMs = 2000 + len * 350 + eyeBonus + sefBonus;
      let asked = false;
      function showInput() {
        if (asked) return; asked = true; clearTimers();
        mountShell(`🔢 記數字（第 ${round}/3 回合）`, `
          <div class="row" style="width:100%;max-width:280px">
            <input id="digInp" class="inp" inputmode="numeric" autocomplete="off" placeholder="輸入 ${len} 位數字（按 Enter）">
            <button type="button" class="btn-em" id="digSub">提交</button>
          </div>
        `);
        const inp = document.getElementById('digInp');
        const submit = () => {
          const val = (inp.value || '').trim();
          if (!val) return;
          if (val === seq) {
            if (round >= 3) { DawnApp.recordGameWin(28 + lvl * 5, '記數字'); lvl++; launch(); }
            else { round++; DawnApp.toast(`✅ 第 ${round - 1} 回合正確！`); nextRound(); }
          } else {
            DawnApp.grantComfort(`答案是 ${seq}`);
            nextRound();
          }
        };
        document.getElementById('digSub').onclick = submit;
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
        setTimeout(() => inp.focus(), 40);
      }
      mountShell(`🔢 記數字（第 ${round}/3 回合）`, `
        <div style="font-size:30px;letter-spacing:6px;font-weight:900;color:var(--gold-hi)">${seq}</div>
        <button type="button" class="btn-gold" style="max-width:210px;padding:8px 10px;font-size:13.5px" id="digReady">✅ 已記好，立即作答</button>
      `);
      document.getElementById('digReady').onclick = showInput;
      later(showInput, waitMs);
    }
    showStart();
  }

  /* 2. 光珠十九粒（5 層金字塔 1+3+4+5+6=19，每次點 1 粒自由選取 1–3 粒，勝出 ×3.5 獎） */
  function runPearls() {
    const PYRAMID = [[0], [1,2,3], [4,5,6,7], [8,9,10,11,12], [13,14,15,16,17,18]];
    const gone = new Set();
    const picked = new Set();

    function draw() {
      const left = 19 - gone.size;
      const rowsHtml = PYRAMID.map(row => `<div class="pyramid-row">${
        row.map(id => {
          const isGone = gone.has(id);
          const isSel = picked.has(id);
          return `<button type="button" class="pearl ${isGone ? 'gone' : ''} ${isSel ? 'sel' : ''}" data-id="${id}">${id + 1}</button>`;
        }).join('')
      }</div>`).join('');

      mountShell(`🟡 5 層光珠金字塔（餘 ${left} 粒｜點 1–3 粒再取走）`, `
        <div class="pyramid-wrap">${rowsHtml}</div>
        <div class="row" style="width:100%;max-width:260px">
          <button type="button" class="btn-warm" style="flex:0.8" id="pearlClr" ${picked.size ? '' : 'disabled'}>重選</button>
          <button type="button" class="btn-em" style="flex:1.6" id="pearlGo" ${picked.size ? '' : 'disabled'}>取走已選 ${picked.size} 粒</button>
        </div>
      `);

      document.querySelectorAll('#gameArena .pearl:not(.gone)').forEach(b => {
        b.onclick = () => {
          const id = Number(b.dataset.id);
          if (picked.has(id)) {
            picked.delete(id);
          } else {
            if (picked.size >= 3) return DawnApp.toast('💡 每回合最多揀 3 粒光珠');
            picked.add(id);
          }
          window.DawnAudio?.chime('soft');
          draw();
        };
      });

      document.getElementById('pearlClr').onclick = () => { picked.clear(); draw(); };
      document.getElementById('pearlGo').onclick = () => {
        if (!picked.size) return;
        const take = picked.size;
        picked.forEach(id => gone.add(id));
        picked.clear();

        let rem = [];
        for (let i = 0; i < 19; i++) if (!gone.has(i)) rem.push(i);
        if (rem.length <= 0) {
          DawnApp.recordGameWin(Math.floor((30 + lvl * 6) * 3.5), '光珠十九粒 ×3.5倍獎');
          lvl++; return launch();
        }
        // Gentle AI reply
        const aiCount = rem.length <= 3 ? Math.max(1, rem.length - 1) : ((rem.length - 1) % 4 || (1 + Math.floor(Math.random() * 2)));
        const actualAi = Math.min(rem.length, Math.max(1, Math.min(3, aiCount)));
        for (let k = 0; k < actualAi; k++) gone.add(rem[rem.length - 1 - k]);
        const leftNow = 19 - gone.size;
        if (leftNow <= 0) {
          DawnApp.grantComfort('差一步就贏了，領安慰獎再試');
          return runPearls();
        }
        DawnApp.toast(`✨ 你取 ${take} 粒，對手取 ${actualAi} 粒，餘 ${leftNow} 粒`);
        draw();
      };
    }
    draw();
  }

  /* 3. 緊湊湊數字（4×3 緊湊格＋5 格暫存倉，消 5 組過關） */
  function runMatch() {
    const pool = [1,2,3,4,5,6,1,2,3,4,5,6].sort(() => Math.random() - 0.5);
    let tray = [], cleared = 0;
    function draw() {
      mountShell(`🧩 湊數字（已消 ${cleared}/5 組｜兩同即消）`, `
        <div class="match-grid">
          ${pool.map((n, i) => n ? `<button type="button" class="match-tile" data-i="${i}">${n}</button>` : `<div class="match-tile empty"></div>`).join('')}
        </div>
        <div class="tray-row">
          ${Array.from({ length: 5 }, (_, i) => `<div class="tray-slot">${tray[i] || ''}</div>`).join('')}
        </div>
      `);
      document.querySelectorAll('#gameArena [data-i]').forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.i), v = pool[i];
          pool[i] = 0;
          const dup = tray.indexOf(v);
          if (dup >= 0) {
            tray.splice(dup, 1); cleared++;
            window.DawnAudio?.chime('soft');
            if (cleared >= 5) { DawnApp.recordGameWin(26 + lvl * 5, '湊數字'); lvl++; return launch(); }
          } else {
            tray.push(v);
            if (tray.length >= 5) { DawnApp.grantComfort('暫存倉滿了，清空重來'); return runMatch(); }
          }
          draw();
        };
      });
    }
    draw();
  }

  /* 4. 射擊箭嘴（已砍至 8 發輕快起步） */
  function runArrows() {
    const dirs = ['⬅️', '⬆️', '⬇️', '➡️'];
    const targetCount = Math.min(16, 8 + (lvl - 1));
    let hits = 0, cur = 0;
    function next() {
      cur = Math.floor(Math.random() * 4);
      const flank = dirs[Math.floor(Math.random() * 4)];
      mountShell(`🎯 射擊箭嘴（命中 ${hits}/${targetCount}｜射中間方向）`, `
        <div style="font-size:26px;letter-spacing:8px">${flank} <span style="font-size:36px;filter:drop-shadow(0 0 8px #fde68a)">${dirs[cur]}</span> ${flank}</div>
        <div class="grid4-tight" style="width:100%;max-width:270px">
          ${dirs.map((d, i) => `<button type="button" class="btn-em" style="font-size:20px;padding:8px" data-d="${i}">${d}</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('#gameArena [data-d]').forEach(b => {
        b.onclick = () => {
          if (Number(b.dataset.d) === cur) {
            hits++; window.DawnAudio?.chime('soft');
            if (hits >= targetCount) { DawnApp.recordGameWin(28 + lvl * 5, '射擊箭嘴'); lvl++; return launch(); }
            next();
          } else { DawnApp.grantComfort('差一點命中，穩住再射'); next(); }
        };
      });
    }
    next();
  }

  /* 5. 數字閃擊（依序輕點 1 ➔ N，無倒數壓力） */
  function runFlash() {
    const count = Math.min(10, 5 + Math.floor((lvl - 1) / 2));
    const nums = Array.from({ length: count }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    let expect = 1;
    function draw() {
      mountShell(`⚡ 數字閃擊（依序輕點 1 ➔ ${count}｜下一個：${expect}）`, `
        <div class="pearl-row">
          ${nums.map(n => `<button type="button" class="pearl ${n < expect ? 'gone' : ''}" data-n="${n}" style="width:42px;height:42px;font-size:16px">${n}</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('#gameArena [data-n]').forEach(b => {
        b.onclick = () => {
          const n = Number(b.dataset.n);
          if (n === expect) {
            expect++; window.DawnAudio?.chime('soft');
            if (expect > count) { DawnApp.recordGameWin(25 + lvl * 5, '數字閃擊'); lvl++; return launch(); }
            draw();
          } else { DawnApp.toast(`💡 下一個是數字 ${expect}，慢慢來`); }
        };
      });
    }
    draw();
  }

  /* 6. 溫柔打地鼠（已去小花懲罰！純淨點散烏雲 10 次過關） */
  function runMole() {
    let hits = 0, cloudIdx = 0;
    function draw() {
      cloudIdx = Math.floor(Math.random() * 9);
      mountShell(`☁️ 溫柔打地鼠（點散 ☁️ 烏雲化陽光 ${hits}/10）`, `
        <div class="grid3" style="width:100%;max-width:225px">
          ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="mine-cell" style="width:100%;height:48px;font-size:22px" data-i="${i}">${i === cloudIdx ? '☁️' : '🌱'}</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('#gameArena [data-i]').forEach(b => {
        b.onclick = () => {
          if (Number(b.dataset.i) === cloudIdx) {
            hits++; window.DawnAudio?.chime('soft');
            if (hits >= 10) { DawnApp.recordGameWin(26 + lvl * 5, '溫柔打地鼠'); lvl++; return launch(); }
            draw();
          }
        };
      });
    }
    draw();
  }

  /* 7. 瑞文 IQ 漸進矩陣推理 */
  function runIQ() {
    const qs = [
      { prompt: '🌕 ➔ 🌓 ➔ 🌑 ｜ ☀️ ➔ 🌤️ ➔ ？', opts: ['🌥️', '🌕', '🔥', '🌱'], ans: 0 },
      { prompt: '2, 5, 9, 14, ？', opts: ['18', '20', '21', '19'], ans: 1 },
      { prompt: '▲ △ ▲ ｜ ● ○ ● ｜ ■ □ ？', opts: ['●', '■', '△', '□'], ans: 1 },
      { prompt: '3, 6, 12, 24, ？', opts: ['36', '42', '48', '54'], ans: 2 },
      { prompt: '1, 4, 9, 16, ？', opts: ['20', '24', '25', '30'], ans: 2 }
    ];
    const q = qs[(lvl - 1) % qs.length];
    mountShell(`🧠 瑞文 IQ 矩陣推理（第 ${lvl} 題）`, `
      <div style="font-size:18px;font-weight:800;color:var(--gold-hi);text-align:center">${q.prompt}</div>
      <div class="grid2" style="width:100%;max-width:250px">
        ${q.opts.map((o, i) => `<button type="button" class="btn-em" style="font-size:17px" data-o="${i}">${o}</button>`).join('')}
      </div>
    `);
    document.querySelectorAll('#gameArena [data-o]').forEach(b => {
      b.onclick = () => {
        if (Number(b.dataset.o) === q.ans) {
          DawnApp.recordGameWin(35 + lvl * 6, '瑞文 IQ 矩陣'); lvl++; launch();
        } else {
          DawnApp.grantComfort('換個角度再觀察規律');
        }
      };
    });
  }

  function init() { renderMenu(); launch(); }
  return { init, select, stepLvl };
})();
