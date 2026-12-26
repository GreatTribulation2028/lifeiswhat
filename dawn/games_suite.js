/* ===== 曙光聖殿 2.0 — 8 款科研實證腦力特訓小遊戲（零挫敗、首關極易、含真實神經科學依據） ===== */
window.DawnGames = (function () {
  const D = window.DAWN_DATA;
  let activeId = 'digit', lvl = 1, activeTimers = [];

  function clearTimers() { activeTimers.forEach(id => { clearTimeout(id); clearInterval(id); }); activeTimers = []; }
  function later(fn, ms) { const id = setTimeout(fn, ms); activeTimers.push(id); return id; }

  function renderMenu() {
    const m = document.getElementById('gameMenu');
    if (!m) return;
    m.innerHTML = D.SCI_GAMES.map(g => `<button class="btn-warm ${g.id === activeId ? '' : 'dim'}" style="${g.id === activeId ? 'border-color:var(--emerald);background:rgba(6,95,70,0.5)' : ''}" onclick="DawnGames.select('${g.id}')">
      <div>${g.icon} ${g.name}</div>
      <div style="font-size:10.5px;color:var(--sub)">${g.tag}</div>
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
    if (arena) arena.innerHTML = `<div style="font-weight:800;color:var(--gold-hi);font-size:14px">${title}</div>${bodyHtml}`;
    if (sci && g) {
      sci.innerHTML = `<b>🔬 科學依據（${g.basis}）</b><br>${g.desc}<br><span style="color:var(--gold-hi)">越後越難｜失敗零扣分並送暖心補給包</span>`;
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
    if (activeId === 'mine') return runMine();
    if (activeId === 'iq') return runIQ();
  }

  /* 1. 記數字（3 拍速戰＋「已記好即答」掣） */
  function runDigit() {
    let round = 1;
    function nextRound() {
      const len = Math.min(8, 3 + Math.floor((lvl - 1) / 2) + (round - 1));
      const seq = Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');
      const eyeBonus = ((DawnApp.getState().equipLvs.eye || 1) - 1) * 200;
      const waitMs = 1800 + len * 350 + eyeBonus;
      let asked = false;
      function showInput() {
        if (asked) return; asked = true; clearTimers();
        mountShell(`🔢 記數字（第 ${round}/3 回合）`, `
          <div class="row" style="width:100%;max-width:280px">
            <input id="digInp" class="inp" inputmode="numeric" placeholder="輸入剛才的 ${len} 位數字">
            <button class="btn-em" id="digSub">提交</button>
          </div>
        `);
        document.getElementById('digSub').onclick = () => {
          const val = (document.getElementById('digInp').value || '').trim();
          if (val === seq) {
            if (round >= 3) { DawnApp.recordGameWin(28 + lvl * 5, '記數字'); lvl++; launch(); }
            else { round++; DawnApp.toast(`✅ 第 ${round - 1} 回合正確！`); nextRound(); }
          } else {
            DawnApp.grantComfort(`答案是 ${seq}`);
            nextRound();
          }
        };
      }
      mountShell(`🔢 記數字（第 ${round}/3 回合）`, `
        <div style="font-size:32px;letter-spacing:6px;font-weight:900;color:var(--gold-hi)">${seq}</div>
        <button class="btn-gold" style="max-width:220px" id="digReady">✅ 已記好，立即作答</button>
      `);
      document.getElementById('digReady').onclick = showInput;
      later(showInput, waitMs);
    }
    nextRound();
  }

  /* 2. 光珠十九粒（點任意粒自動連選左邊 1-3 粒，勝出 ×3.5 獎） */
  function runPearls() {
    let left = 19, selCount = 0;
    function draw() {
      const pearlsHtml = Array.from({ length: 19 }, (_, i) => {
        const gone = i >= left;
        const sel = !gone && i < selCount;
        return `<button class="pearl ${gone ? 'gone' : ''} ${sel ? 'sel' : ''}" data-i="${i}">${i + 1}</button>`;
      }).join('');
      mountShell(`🟡 光珠十九粒（剩餘 ${left} 粒｜點第 1–3 粒自動連選左邊）`, `
        <div class="pearl-row">${pearlsHtml}</div>
        <button class="btn-em" id="pearlGo" ${selCount ? '' : 'disabled'}>取走 ${selCount || 1} 粒光珠</button>
      `);
      document.querySelectorAll('.pearl:not(.gone)').forEach(b => {
        b.onclick = () => {
          const idx = Number(b.dataset.i);
          selCount = Math.min(3, Math.min(left, idx + 1));
          draw();
        };
      });
      document.getElementById('pearlGo').onclick = () => {
        const take = Math.max(1, Math.min(3, selCount || 1));
        left -= take; selCount = 0;
        if (left <= 0) {
          DawnApp.recordGameWin(Math.floor((30 + lvl * 6) * 3.5), '光珠十九粒 ×3.5倍獎');
          lvl++; return launch();
        }
        // Gentle AI reply
        const aiTake = left <= 3 ? Math.max(1, left - 1) : ((left - 1) % 4 || (1 + Math.floor(Math.random() * 2)));
        const actualAi = Math.min(left, Math.max(1, Math.min(3, aiTake)));
        left -= actualAi;
        if (left <= 0) {
          DawnApp.grantComfort('差一步就贏了，領安慰獎再來');
          return runPearls();
        }
        DawnApp.toast(`✨ 你取 ${take} 粒，對手取 ${actualAi} 粒，餘 ${left} 粒`);
        draw();
      };
    }
    draw();
  }

  /* 3. 湊數字（兩同即消＋5 格暫存倉，完成 5 次過關） */
  function runMatch() {
    const pool = [1,2,3,4,5,6,1,2,3,4,5,6].sort(() => Math.random() - 0.5);
    let tray = [], cleared = 0;
    function draw() {
      mountShell(`🧩 湊數字（已消 ${cleared}/5 組｜5 格暫存倉）`, `
        <div class="grid4" style="width:100%;max-width:260px">
          ${pool.map((n, i) => n ? `<button class="btn-warm" style="font-size:18px" data-i="${i}">${n}</button>` : `<div style="height:40px"></div>`).join('')}
        </div>
        <div class="row" style="margin-top:6px">
          ${Array.from({ length: 5 }, (_, i) => `<div class="mine-cell open" style="width:38px;height:38px">${tray[i] || ''}</div>`).join('')}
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

  /* 4. 射擊箭嘴（首關 12 發起步＋射擊打擊感） */
  function runArrows() {
    const dirs = ['⬅️', '⬆️', '⬇️', '➡️'];
    const targetCount = 12 + (lvl - 1) * 2;
    let hits = 0, cur = 0;
    function next() {
      cur = Math.floor(Math.random() * 4);
      const flank = dirs[Math.floor(Math.random() * 4)];
      mountShell(`🎯 射擊箭嘴（命中 ${hits}/${targetCount}｜射中間方向）`, `
        <div style="font-size:28px;letter-spacing:8px">${flank} <span style="font-size:38px;filter:drop-shadow(0 0 8px #fde68a)">${dirs[cur]}</span> ${flank}</div>
        <div class="grid4" style="width:100%;max-width:280px">
          ${dirs.map((d, i) => `<button class="btn-em" style="font-size:20px" data-d="${i}">${d}</button>`).join('')}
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

  /* 5. 數字閃擊（溫柔斬生果手感，5–7 個起步，零倒數壓力） */
  function runFlash() {
    const count = Math.min(10, 5 + Math.floor((lvl - 1) / 2));
    const nums = Array.from({ length: count }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    let expect = 1;
    function draw() {
      mountShell(`⚡ 數字閃擊（依序輕點 1 ➔ ${count}｜下一個：${expect}）`, `
        <div class="pearl-row">
          ${nums.map(n => `<button class="pearl ${n < expect ? 'gone' : ''}" data-n="${n}" style="width:46px;height:46px;font-size:17px">${n}</button>`).join('')}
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

  /* 6. 溫柔打地鼠（10 次過關，Go/No-Go 保護小花） */
  function runMole() {
    let hits = 0, cloudIdx = 0, flowerIdx = 1;
    function draw() {
      cloudIdx = Math.floor(Math.random() * 9);
      flowerIdx = (cloudIdx + 1 + Math.floor(Math.random() * 7)) % 9;
      mountShell(`🐾 溫柔打地鼠（點散 ☁️ 烏雲 ${hits}/10｜勿點 🌸 小花）`, `
        <div class="grid3" style="width:100%;max-width:240px">
          ${Array.from({ length: 9 }, (_, i) => `<button class="mine-cell" style="width:100%;height:56px;font-size:24px" data-i="${i}">${i === cloudIdx ? '☁️' : i === flowerIdx ? '🌸' : '🌱'}</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('#gameArena [data-i]').forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.i);
          if (i === cloudIdx) {
            hits++; window.DawnAudio?.chime('soft');
            if (hits >= 10) { DawnApp.recordGameWin(26 + lvl * 5, '溫柔打地鼠'); lvl++; return launch(); }
            draw();
          } else if (i === flowerIdx) {
            DawnApp.grantComfort('不小心碰到小花，幫它澆點水'); draw();
          }
        };
      });
    }
    draw();
  }

  /* 7. 友善掃雷（保證第一步永不踩雷＋耗鑽遞增 Tips） */
  function runMine() {
    const N = 4, minesCount = Math.min(5, 2 + Math.floor((lvl - 1) / 2));
    let mines = new Set(), opened = new Set(), firstClick = true, tipUses = 0;

    function placeMines(safeIdx) {
      mines.clear();
      while (mines.size < minesCount) {
        const r = Math.floor(Math.random() * (N * N));
        if (r !== safeIdx) mines.add(r);
      }
    }
    function adj(i) {
      const r = Math.floor(i / N), c = i % N;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && mines.has(nr * N + nc)) cnt++;
      }
      return cnt;
    }
    function draw() {
      const tipCost = 10 + tipUses * 10;
      mountShell(`🌼 友善掃雷（4×4｜${minesCount} 顆霧雷｜首步 100% 安全）`, `
        <div class="mine-grid" style="grid-template-columns:repeat(${N},44px)">
          ${Array.from({ length: N * N }, (_, i) => {
            const isOpen = opened.has(i);
            return `<button class="mine-cell ${isOpen ? 'open' : ''}" data-i="${i}">${isOpen ? (adj(i) || '🌼') : '？'}</button>`;
          }).join('')}
        </div>
        <button class="btn-warm" id="mineTip">💡 友善提示（${tipCost}💎 開 1 格安全格）</button>
      `);
      document.querySelectorAll('#gameArena [data-i]').forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.i);
          if (opened.has(i)) return;
          if (firstClick) { firstClick = false; placeMines(i); }
          if (mines.has(i)) {
            DawnApp.grantComfort('踩到柔霧了，換一局安全重開');
            return runMine();
          }
          opened.add(i); window.DawnAudio?.chime('soft');
          if (opened.size >= N * N - minesCount) {
            DawnApp.recordGameWin(32 + lvl * 6, '友善掃雷'); lvl++; return launch();
          }
          draw();
        };
      });
      document.getElementById('mineTip').onclick = () => {
        const S = DawnApp.getState();
        if (S.gems < tipCost) return DawnApp.toast(`💡 還差 ${tipCost - S.gems}💎`);
        S.gems -= tipCost; tipUses++;
        if (firstClick) { firstClick = false; placeMines(0); }
        for (let i = 0; i < N * N; i++) {
          if (!opened.has(i) && !mines.has(i)) { opened.add(i); break; }
        }
        DawnApp.refreshAll();
        if (opened.size >= N * N - minesCount) { DawnApp.recordGameWin(32 + lvl * 6, '友善掃雷'); lvl++; return launch(); }
        draw();
      };
    }
    draw();
  }

  /* 8. 瑞文 IQ 漸進矩陣推理 */
  function runIQ() {
    const qs = [
      { prompt: '🌕 ➔ 🌓 ➔ 🌑 ｜ ☀️ ➔ 🌤️ ➔ ？', opts: ['🌥️', '🌕', '🔥', '🌱'], ans: 0 },
      { prompt: '2, 5, 9, 14, ？', opts: ['18', '20', '21', '19'], ans: 1 },
      { prompt: '▲ △ ▲ ｜ ● ○ ● ｜ ■ □ ？', opts: ['●', '■', '△', '□'], ans: 1 },
      { prompt: '3, 6, 12, 24, ？', opts: ['36', '42', '48', '54'], ans: 2 }
    ];
    const q = qs[(lvl - 1) % qs.length];
    mountShell(`🧠 瑞文 IQ 矩陣推理（第 ${lvl} 題）`, `
      <div style="font-size:20px;font-weight:800;color:var(--gold-hi);text-align:center">${q.prompt}</div>
      <div class="grid2" style="width:100%;max-width:260px">
        ${q.opts.map((o, i) => `<button class="btn-em" style="font-size:18px" data-o="${i}">${o}</button>`).join('')}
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
