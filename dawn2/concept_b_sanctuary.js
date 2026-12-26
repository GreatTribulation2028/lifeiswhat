/* ===== CONCEPT B: PURE ONE-HANDED HOPE SANCTUARY + 4 REBUILT EVIDENCE-BASED ZERO-FRUSTRATION GAMES ===== */
window.DawnConceptB = (function () {
  const stageMap = { pearls: 1, mines: 1, tmt: 1, iq: 1 };
  let activeGame = 'pearls';

  const GAMES_META = {
    pearls: {
      title: '✨ 光珠十九粒（精緻版）',
      sub: '點任一光珠自動選左邊・勝出 3.5 倍獎',
      sci: '📚 <b>認知科學根據</b>：組合博弈前瞻規劃（Nim 數理對策），鍛鍊前額葉「抑制衝動＋多步推演」能力，無計時壓力。'
    },
    mines: {
      title: '🌿 友善曙光掃雷',
      sub: '綠葉示範格零失落・遞增 Tips 輔助',
      sci: '📚 <b>認知科學根據</b>：對準 <b>NIH/NIA ACTIVE 試驗（N=2,832，10 年追蹤）</b>之「空間約束演繹推理」維度，首關極友善零挫敗。'
    },
    tmt: {
      title: '🌟 路徑連連看 (TMT)',
      sub: '1→2→3 或 1→A→2→B 溫和連點',
      sci: '📚 <b>認知科學根據</b>：源自神經心理學標準 <b>Trail Making Test（TMT Part A/B）</b>，訓練視覺搜尋速度與大腦靈活切換。'
    },
    iq: {
      title: '🎓 瑞文圖形 IQ（入門）',
      sub: '3×3 非語言幾何推理・附清晰解析',
      sci: '📚 <b>認知科學根據</b>：採用國際公認 <b>Raven\'s Progressive Matrices（瑞文漸進矩陣）</b>非語言流體智力架構，不受學歷語言限制。'
    }
  };

  function renderGameHost(hostEl, gameKey) {
    activeGame = gameKey || activeGame;
    const meta = GAMES_META[activeGame];
    const lv = stageMap[activeGame] || 1;
    hostEl.innerHTML = `
      <div class="glass stage-box">
        <div class="aow-head">
          <div>
            <b style="font-size:16px;color:#fde68a">${meta.title}</b>
            <div style="font-size:12px;color:#e6d5bf">${meta.sub}</div>
          </div>
          <div class="stepper">
            <button type="button" id="bStM">−</button>
            <span id="bStTxt">第 ${lv} 關</span>
            <button type="button" id="bStP">＋</button>
          </div>
        </div>
        <div id="bStageBody"></div>
        <div class="sci-badge">${meta.sci}</div>
      </div>`;
    document.getElementById('bStM').onclick = () => { stageMap[activeGame] = Math.max(1, stageMap[activeGame] - 1); renderGameHost(hostEl, activeGame); };
    document.getElementById('bStP').onclick = () => { stageMap[activeGame] = stageMap[activeGame] + 1; renderGameHost(hostEl, activeGame); };

    const body = document.getElementById('bStageBody');
    if (activeGame === 'pearls') runPearls(body, lv, hostEl);
    else if (activeGame === 'mines') runMines(body, lv, hostEl);
    else if (activeGame === 'tmt') runTMT(body, lv, hostEl);
    else runRavenIQ(body, lv, hostEl);
  }

  /* 1) Rebuilt Gorgeous Sanctuary Pearls 19-Beads (Auto-Select Left + 3.5x Win Bonus) */
  function runPearls(el, lv, hostEl) {
    let piles = [1, 2, 4, 5, 7], selRow = -1, selCnt = 0, over = false;
    function paint() {
      el.innerHTML = `
        <div style="font-size:12px;color:#fef3c7;margin-bottom:6px">點任何一顆光珠即自動選中左邊全部；留最後一顆俾對手即勝！</div>
        ${piles.map((cnt, r) => `<div class="pearl-row">
          <span style="width:32px;font-size:11.5px;color:#e6d5bf">第${r+1}行</span>
          <div style="display:flex;gap:7px;flex-wrap:wrap">
            ${Array.from({ length: cnt }, (_, c) => `<button type="button" class="pearl ${(r===selRow && c<selCnt)?'sel':''}" data-r="${r}" data-c="${c}">${c+1}</button>`).join('')}
          </div>
        </div>`).join('')}
        <button type="button" class="btn ${selCnt>0?'gold':'ghost'}" id="pTake" style="width:100%;margin-top:8px">
          ${selCnt>0 ? `✨ 取走第 ${selRow+1} 行左起 ${selCnt} 顆光珠` : '請點選任何一顆光珠'}
        </button>`;
      el.querySelectorAll('.pearl').forEach(b => b.onclick = () => {
        if (over) return;
        selRow = +b.dataset.r; selCnt = +b.dataset.c + 1;
        window.DawnAudio.chime('tap'); paint();
      });
      document.getElementById('pTake').onclick = () => {
        if (over || selRow < 0 || selCnt <= 0) return;
        piles[selRow] -= selCnt; selRow = -1; selCnt = 0;
        const rem = piles.reduce((a, b) => a + b, 0);
        if (rem === 0) {
          over = true; window.DawnApp.award(12, 0, '🌿 呢局差少少（安慰禮 💎+12），再試一局！');
          setTimeout(() => renderGameHost(hostEl, 'pearls'), 900); return;
        }
        if (rem === 1) {
          over = true; stageMap.pearls++;
          window.DawnApp.award(70, 1, '🏆 光珠十九粒完勝（3.5 倍獎 💎+70・綠化+1）！');
          setTimeout(() => renderGameHost(hostEl, 'pearls'), 900); return;
        }
        paint();
        setTimeout(() => {
          const valid = piles.map((v, i) => ({ v, i })).filter(x => x.v > 0);
          const pick = valid[Math.floor(Math.random() * valid.length)];
          const take = Math.max(1, Math.min(pick.v, 1 + Math.floor(Math.random() * Math.min(2, pick.v))));
          piles[pick.i] -= take;
          if (piles.reduce((a, b) => a + b, 0) === 0) {
            over = true; stageMap.pearls++;
            window.DawnApp.award(70, 1, '🏆 對手取走最後一珠，你贏（3.5 倍 💎+70）！');
            setTimeout(() => renderGameHost(hostEl, 'pearls'), 900); return;
          }
          paint();
        }, 380);
      };
    }
    paint();
  }

  /* 2) Super-Friendly Zero-Frustration Dawn Minesweeper (Stage 1: 3x3 with only 1 mine + safe starter!) */
  function runMines(el, lv, hostEl) {
    const N = lv === 1 ? 3 : 4;
    const mineCnt = lv === 1 ? 1 : Math.min(4, 1 + lv);
    const mines = new Set(), open = new Set();
    while (mines.size < mineCnt) { const p = Math.floor(Math.random() * N * N); if (p !== 0) mines.add(p); }
    let tips = 0, over = false;
    const around = (i) => {
      const r = Math.floor(i / N), c = i % N; let k = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && mines.has(nr * N + nc)) k++;
      }
      return k;
    };
    function paint() {
      const tipCost = 15 * Math.pow(2, tips);
      el.innerHTML = `
        <div style="font-size:12px;color:#fef3c7;margin-bottom:6px">${lv===1?'🌿 新手友善第 1 關（僅 1 粒雷）：左上綠葉格保證安全！':'第 '+lv+' 關（'+mineCnt+' 粒雷），隨時可用 Tips 排雷零壓力。'}</div>
        <div class="mine-grid" style="grid-template-columns:repeat(${N},1fr)">
          ${Array.from({ length: N * N }, (_, i) => {
            const isO = open.has(i), isDemo = (i === 0 && !isO && lv === 1);
            return `<button type="button" class="mine-cell ${isO?'open':(isDemo?'safe-demo':'')}" data-m="${i}">
              ${isO ? (mines.has(i) ? '💥' : (around(i) || '🌿')) : (isDemo ? '安全' : '✦')}
            </button>`;
          }).join('')}
        </div>
        <button type="button" class="btn emerald" id="mTip" style="width:100%">💡 Tips 揭一格安全格（${tipCost} 鑽）</button>`;
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
        if (over) return;
        const i = +b.dataset.m; if (open.has(i)) return;
        open.add(i);
        if (mines.has(i)) {
          over = true; paint();
          window.DawnApp.award(10, 0, '🌿 唔緊要（安慰禮 💎+10），即刻再開一盤輕鬆過！');
          setTimeout(() => renderGameHost(hostEl, 'mines'), 950); return;
        }
        window.DawnAudio.chime('tap');
        if (open.size >= N * N - mineCnt) {
          over = true; stageMap.mines++;
          window.DawnApp.award(35 + lv * 5, 1, `🌿 友善掃雷第 ${lv} 關全清！💎+${35 + lv * 5}`);
          setTimeout(() => renderGameHost(hostEl, 'mines'), 850); return;
        }
        paint();
      });
      document.getElementById('mTip').onclick = () => {
        const cost = 15 * Math.pow(2, tips);
        if (!window.DawnApp.spend(cost)) return;
        const safe = Array.from({ length: N * N }, (_, i) => i).find(i => !open.has(i) && !mines.has(i));
        if (safe != null) { open.add(safe); tips++; }
        if (open.size >= N * N - mineCnt) {
          over = true; stageMap.mines++;
          window.DawnApp.award(35 + lv * 5, 1, `🌿 友善掃雷全清！💎+${35 + lv * 5}`);
          setTimeout(() => renderGameHost(hostEl, 'mines'), 800); return;
        }
        paint();
      };
    }
    paint();
  }

  /* 3) Trail Making Test (TMT A/B) */
  function runTMT(el, lv, hostEl) {
    const seq = lv === 1 ? ['1','2','3','4','5','6','7','8'] : ['1','A','2','B','3','C','4','D'];
    const items = seq.map((v, i) => ({ v, i })).sort(() => Math.random() - 0.5);
    let cur = 0;
    function paint() {
      el.innerHTML = `
        <div style="font-size:13px;color:#fde68a;font-weight:800;margin-bottom:6px">依序輕點下一個：【 ${seq[cur]} 】（${lv===1?'TMT-A 順序':'TMT-B 交替'}）</div>
        <div class="tmt-grid">
          ${items.map(o => `<button type="button" class="tmt-orb ${o.i<cur?'done':''}" data-t="${o.i}">${o.v}</button>`).join('')}
        </div>`;
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
        if (+b.dataset.t === cur) {
          cur++; window.DawnAudio.chime('tap');
          if (cur >= seq.length) {
            stageMap.tmt++;
            window.DawnApp.award(32 + lv * 5, 1, `🌟 路徑連連看過關！💎+${32 + lv * 5}`);
            setTimeout(() => renderGameHost(hostEl, 'tmt'), 750); return;
          }
          paint();
        }
      });
    }
    paint();
  }

  /* 4) Gentle Raven 3x3 Pattern IQ */
  function runRavenIQ(el, lv, hostEl) {
    const qs = [
      { rule: '每行圓點數目遞增 +1（1 → 2 → 3）', cells: [1,2,3, 1,2,3, 2,3,null], ans: 4, opts: [2,3,4,5], type: 'dots' },
      { rule: '每行箭頭順時針轉 90°', cells: [0,90,180, 90,180,270, 180,270,null], ans: 0, opts: [0,90,180,270], type: 'rot' },
      { rule: '每行三種聖殿圖騰各出現一次', cells: ['c','s','t', 's','t','c', 't','c',null], ans: 's', opts: ['c','s','t','d'], type: 'shape' }
    ];
    let qi = (lv - 1) % qs.length;
    const p = qs[qi];
    function svg(type, v) {
      if (v === null) return '<span style="font-size:26px;color:#fde68a;font-weight:900">?</span>';
      if (type === 'dots') {
        const pts = [[23,23],[13,13],[33,33],[33,13],[13,33]];
        return `<svg width="46" height="46">${pts.slice(0, v).map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4.8" fill="#fde68a"/>`).join('')}</svg>`;
      }
      if (type === 'rot') return `<svg width="46" height="46"><g transform="rotate(${v} 23 23)"><line x1="23" y1="36" x2="23" y2="10" stroke="#34d399" stroke-width="4" stroke-linecap="round"/><polygon points="23,6 15,18 31,18" fill="#fde68a"/></g></svg>`;
      if (v === 'c') return '<svg width="46" height="46"><circle cx="23" cy="23" r="13" fill="none" stroke="#34d399" stroke-width="4"/></svg>';
      if (v === 's') return '<svg width="46" height="46"><rect x="10" y="10" width="26" height="26" fill="none" stroke="#fde68a" stroke-width="4"/></svg>';
      if (v === 't') return '<svg width="46" height="46"><polygon points="23,8 37,35 9,35" fill="none" stroke="#fb923c" stroke-width="4"/></svg>';
      return '<svg width="46" height="46"><polygon points="23,7 38,23 23,39 8,23" fill="none" stroke="#fcd34d" stroke-width="4"/></svg>';
    }
    el.innerHTML = `
      <div class="iq-matrix">${p.cells.map(c => `<div class="iq-cell">${svg(p.type, c)}</div>`).join('')}</div>
      <div style="font-size:12px;color:#e6d5bf;text-align:center">選出最適合「?」格嘅圖形：</div>
      <div class="iq-opts">${p.opts.map((o, i) => `<button type="button" class="iq-opt" data-iq="${i}">${svg(p.type, o)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-iq]').forEach(b => b.onclick = () => {
      const ok = p.opts[+b.dataset.iq] === p.ans;
      stageMap.iq++;
      window.DawnApp.award(ok ? 45 : 15, ok ? 1 : 0, (ok ? '🎓 答對！規律：' : '💡 規律提示：') + p.rule);
      setTimeout(() => renderGameHost(hostEl, 'iq'), 950);
    });
  }

  function mount(containerEl, autoStartGame) {
    containerEl.innerHTML = `
      <div class="hero-space">
        <div class="kicker">DAWN SANCTUARY 2.0 · 2027 EDITION</div>
        <h1>曙光腦力特訓</h1>
        <p>在廢墟之中，鍛煉大腦</p>
      </div>
      <button type="button" class="btn gold wide" id="bLaunchBtn">今日啟航</button>
      <div class="game-pills">
        <button type="button" class="game-card" data-gk="pearls"><b>✨ 光珠十九粒</b><small>精緻光珠・左選 3.5 倍</small></button>
        <button type="button" class="game-card em" data-gk="mines"><b>🌿 友善掃雷</b><small>綠葉示範・零失落上手</small></button>
        <button type="button" class="game-card em" data-gk="tmt"><b>🌟 路徑連連看</b><small>TMT 神經心理學訓練</small></button>
        <button type="button" class="game-card" data-gk="iq"><b>🎓 瑞文 IQ 推理</b><small>3×3 非語言幾何矩陣</small></button>
      </div>
      <div id="bActiveHost"></div>`;
    const host = document.getElementById('bActiveHost');
    containerEl.querySelectorAll('[data-gk]').forEach(b => b.onclick = () => {
      window.DawnAudio.chime('tap');
      renderGameHost(host, b.dataset.gk);
      host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    // Tapping 今日啟航 IMMEDIATELY auto-starts the next gentle game (NO extra menu prompt!)
    document.getElementById('bLaunchBtn').onclick = () => {
      const order = ['pearls', 'mines', 'tmt', 'iq'];
      const next = order[(order.indexOf(activeGame) + 1) % order.length];
      window.DawnAudio.chime('win');
      renderGameHost(host, next);
      host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    if (autoStartGame) renderGameHost(host, activeGame);
  }

  return { mount, renderGameHost };
})();
