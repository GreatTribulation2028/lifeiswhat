/* ===== 曙光聖殿 2.0 — 3 年精算資料庫（2026-12-27 定本：8 大正名人物、Boss 3 階梯度、5 階淨化閉環、4 大套裝共鳴、7 款科研小遊戲） ===== */
window.DAWN_DATA = {
  HEROES: [
    {
      id: 0, code: "H01", name: "林曦・心靈建築師", shortName: "林曦", icon: "🏛️",
      img: "./img/hero_H01.webp", fallbackImg: "",
      unlockType: "free", unlockVal: 0, unlockTxt: "開局解鎖",
      role: "心靈建築師・築牆護盾",
      passiveTxt: "建築／綠化／淨化速度 +12%，失敗安慰獎 +25%",
      pType: "builder", pVal: 12,
      skillName: "磐石之基",
      skillDesc: "築起暖金護盾，淨化腳下 1 格污染並造成 2.4× 共鳴衝擊",
      story: "曾用盡積蓄為家人起屋卻在經濟崩盤中爛尾背債。直到一晚在廢墟避雨，明白只要肯執起第一塊未碎的磚，心就不會真正倒塌。",
      quote: "「今日砌唔到一堵牆唔緊要，我哋淨係放好呢一塊磚就夠。坐低抖下，風吹唔入嚟。」",
      comforts: [
        "今日砌唔到一堵牆唔緊要，我哋淨係放好呢一塊磚就夠。坐低抖下，風吹唔入嚟。",
        "你冇輸，你只係行到好攰。棟屋塌過，唔代表你唔值得再有一個家。"
      ]
    },
    {
      id: 1, code: "H02", name: "瑟芙・靈魂樂師", shortName: "瑟芙", icon: "🪈",
      img: "./img/hero_H02.webp", fallbackImg: "",
      unlockType: "totalGems", unlockVal: 500, unlockTxt: "累計 500 💎",
      role: "靈魂樂師・靜水安息",
      passiveTxt: "小遊戲容錯 +1.5 秒，7 日離線收成 +15%",
      pType: "offlinePct", pVal: 15,
      skillName: "靜水安息",
      skillDesc: "奏出金綠弦波，回復士氣並造成 2.2× 舒緩震盪＋額外 +20💎",
      story: "曾經歷失眠、焦慮與至親離別，最痛時連一句「加油」都覺得太重。後來學會用極輕極慢的琴聲，靜靜陪人從黑夜呼吸到天光。",
      quote: "「凌晨三點未瞓得著？唔使逼自己即刻好返，聽完呢十秒琴聲，我陪你等天光。」",
      comforts: [
        "凌晨三點未瞓得著？唔使逼自己即刻好返，聽完呢十秒琴聲，我陪你等天光。",
        "喊出嚟唔係軟弱，係你個心終於肯放低啲重擔。"
      ]
    },
    {
      id: 2, code: "H03", name: "羅恩・生命守望者", shortName: "羅恩", icon: "🛡️",
      img: "./img/hero_H03.webp", fallbackImg: "",
      unlockType: "maxStage", unlockVal: 12, unlockTxt: "推至第 12 關",
      role: "生命守望者・穩守防線",
      passiveTxt: "強化減費 -8%，全隊基礎防禦與抗性 +15%",
      pType: "costCutPct", pVal: 8,
      skillName: "谷中守望",
      skillDesc: "舉起古銅大盾反彈震波，造成 2.8× 守望反擊並觸發半血保護",
      story: "曾做生意信錯人被拖糧騙清袋，最懂一個人頂住成頭家、有苦自己吞的窒息感。走過死蔭幽谷後，把自己練成一道沉默可靠的盾。",
      quote: "「辛苦你頂咗咁耐。今日唔使你一個人硬撐，呢段路我企前面，你行後面抖啖氣。」",
      comforts: [
        "辛苦你頂咗咁耐。今日唔使你一個人硬撐，呢段路我企前面，你行後面抖啖氣。",
        "蝕咗嘅錢同時間好痛，但我睇到你仲企喺度——只要條命喺、個心未死，就仲有翻身嘅一日。"
      ]
    },
    {
      id: 3, code: "H04", name: "艾妲・大賢者婆婆", shortName: "艾妲", icon: "📜",
      img: "./img/hero_H04.webp", fallbackImg: "",
      unlockType: "gamesPlayed", unlockVal: 8, unlockTxt: "完成 8 局訓練",
      role: "大賢者婆婆・古卷微言",
      passiveTxt: "小遊戲與生死記錄儀經驗 +20%，每日長輩暖心紅包",
      pType: "expPct", pVal: 20,
      skillName: "古卷微言",
      skillDesc: "展開泛黃古羊皮卷釋放溫厚金光，大幅破甲並造成 3.0× 淨化傷害",
      story: "歷經半世紀風霜、深明長者獨居孤寂，每日在晨曦露台沏一壺熱茶，捧著泛黃古羊皮卷笑說：你今日的苦，從來冇被忘記。",
      quote: "「返嚟啦？飲啖熱茶先，唔使急住講自己做得唔夠好。你今日肯行入嚟，已經好叻。」",
      comforts: [
        "返嚟啦？飲啖熱茶先，唔使急住講自己做得唔夠好。你今日肯行入嚟，已經好叻。",
        "婆婆活到七十歲先明白，最黑嗰段夜路，往往係為咗教你認出邊盞燈先係真光。"
      ]
    },
    {
      id: 4, code: "H05", name: "恩雅・光之沒藥師", shortName: "恩雅", icon: "🌿",
      img: "./img/hero_H05.webp", fallbackImg: "",
      unlockType: "monoLaps", unlockVal: 3, unlockTxt: "大富翁過圈 3 次",
      role: "光之沒藥師・沒藥裹傷",
      passiveTxt: "溫室農場產出 +25%，情緒樹洞轉化養分雙倍",
      pType: "farmPct", pVal: 25,
      skillName: "沒藥裹傷",
      skillDesc: "灑出暖金沒藥清霧，加速淨化 2 格污染並送 +15 分鐘農場養分",
      story: "曾被言語刺傷，後來在廢墟溫室學會從最苦澀的沒藥樹脂提煉溫潤止痛香膏：最深的苦澀經過陽光，能成為醫治別人的藥。",
      quote: "「呢啲冇人睇見嘅內傷最痛，我幫你敷少少暖沒藥膏，今日唔好再責怪自己喇。」",
      comforts: [
        "呢啲冇人睇見嘅內傷最痛，我幫你敷少少暖沒藥膏，今日唔好再責怪自己喇。",
        "就算塊地以前俾人糟質到寸草不生，只要肯慢慢淋水、淨化，總有一日會開返花。"
      ]
    },
    {
      id: 5, code: "H06", name: "祁洛・心之護航員", shortName: "祁洛", icon: "🧭",
      img: "./img/hero_H06.webp", fallbackImg: "",
      unlockType: "greenStep", unlockVal: 12, unlockTxt: "綠化達 2-2 階",
      role: "心之護航員・破霧引航",
      passiveTxt: "打怪暴擊率 +15%，大富翁連購 Combo 收益提升",
      pType: "critRate", pVal: 15,
      skillName: "破霧引航",
      skillDesc: "以復古指南針鎖定弱點，斬出 3.2× 必爆破霧連擊",
      story: "十幾歲時被焦慮資訊轟炸到腦袋一片空白。直到有人遞來簡單指南針：唔使睇晒成條路，睇清前面三步就夠。",
      quote: "「個腦太亂唔知點算？唔緊要，我同你一齊刪走晒啲雜音，今日淨係做眼前呢一件細事。」",
      comforts: [
        "個腦太亂唔知點算？唔緊要，我同你一齊刪走晒啲雜音，今日淨係做眼前呢一件細事。",
        "你冇迷路，只係霧太大。跟住我盞燈，行慢啲都唔會甩隊。"
      ]
    },
    {
      id: 6, code: "H07", name: "阿拾・廢墟聚光者", shortName: "阿拾", icon: "🏮",
      img: "./img/hero_H07.webp", fallbackImg: "./assets/hero7_scavenger.webp",
      unlockType: "maxStage", unlockVal: 45, unlockTxt: "推至第 45 關",
      role: "廢墟聚光者・聚沙成光",
      passiveTxt: "全遊戲掉鑽 +20%（隨等級滾雪球放大）",
      pType: "scavenger", pVal: 0.8,
      skillName: "聚沙成光",
      skillDesc: "匯聚場上微光化作金綠光潮，造成 2.6× 傷害並額外掉落 3× 結晶",
      story: "曾做過最卑微的散工、覺得自己兩手空空。但把廢墟的碎玻璃與半支蠟燭擦亮後，竟照亮了整條街：沒有一個生命是多餘的。",
      quote: "「我以前都覺得自己乜都冇，但原來每日執起一粒微光，半年之後回頭望，已經係一片星海。」",
      comforts: [
        "我以前都覺得自己乜都冇，但原來每日執起一粒微光，半年之後回頭望，已經係一片星海。",
        "你手頭上剩低嘅一切，唔係垃圾，係重新開始嘅本錢。"
      ]
    },
    {
      id: 7, code: "H08", name: "晏川・破碎重生者", shortName: "晏川", icon: "🔥",
      img: "./img/hero_H08.webp", fallbackImg: "./assets/hero8_dawnwalker.webp",
      unlockType: "greenStep", unlockVal: 25, unlockTxt: "綠化達 3-5 階",
      role: "破碎重生者・灰燼重燃",
      passiveTxt: "對 Boss 傷害 +20%，在線共鳴每分鐘 +1%（上限 +100%）",
      pType: "dawnwalker", pVal: 1,
      skillName: "灰燼重燃",
      skillDesc: "長燈杖插入污染大地燃起破曉火柱，造成 4.0× 巨額破甲並淨化 2 格焦土",
      story: "曾跌落最深谷底以為無得救，卻在最黑夜裡遇見一道不定罪、只叫他重新做人的光。今日他提燈守在邊境，接住所有自覺太遲的靈魂。",
      quote: "「唔好同自己講太遲。我由比呢度更黑嘅地方爬返出嚟，你今日肯伸手，就一定仲有得救。」",
      comforts: [
        "唔好同自己講太遲。我由比呢度更黑嘅地方爬返出嚟，你今日肯伸手，就一定仲有得救。",
        "過去嘅疤痕唔係羞恥，係證明你冇俾黑夜吞噬嘅印記。行啦，我陪你重新嚟過。"
      ]
    }
  ],

  /* 4 大裝備槽（附獨立主被動詞條） */
  EQUIP_SLOTS: [
    { id: "head",  name: "磐石築牆冠", icon: "🏛️", passive: "全隊算力 +10%/級", active: "主動：築牆護盾" },
    { id: "eye",   name: "古卷金書籤", icon: "🔖", passive: "記數字 +0.2s & 掉鑽 +6%/級", active: "被動：解題提示省半" },
    { id: "core",  name: "沒藥琉璃盞", icon: "🧪", passive: "小遊戲獎鑽 +8%/級", active: "被動：每 30 秒淨化 1 格污染" },
    { id: "charm", name: "聚光古銅燈", icon: "🏮", passive: "失敗安慰與離線 +8%/級", active: "被動：連擊額外掉鑽" }
  ],

  /* 4 大套裝共鳴（2 件／4 件觸發） */
  GEAR_SETS: [
    { id: "rock",  name: "磐石築牆套", icon: "🏛️", req2: "基礎共鳴 +15%", req4: "淨化進度速度 +30%・失敗補給 +25%" },
    { id: "myrrh", name: "靜水沒藥套", icon: "🌿", req2: "農場產出 +25%", req4: "自動淨化 +1 格/30s・離線收成 +20%" },
    { id: "mist",  name: "破霧引航套", icon: "🧭", req2: "暴擊率 +12%",   req4: "暴擊傷害 +40%・小遊戲獎鑽 +20%" },
    { id: "ash",   name: "灰燼重生套", icon: "🔥", req2: "Boss 傷害 +20%", req4: "主動技傷害 +50%・低谷回歸雙倍祝福" }
  ],

  /* Boss 3 階段梯度（關 1-20 嚴禁人形 Boss！） */
  BOSS_TIERS: [
    {
      tier: 1, minStage: 1, maxStage: 20, label: "前期・純非人形污染異常體", color: "#94a3b8",
      mobs: [
        { name: "焦灰蟲群", icon: "🪲", img: "./img/boss_t1_01.webp" },
        { name: "鏽蝕荊棘團", icon: "🥀", img: "./img/boss_t1_02.webp" },
        { name: "暗霧碎石塊", icon: "🪨", img: "./img/boss_t1_03.webp" },
        { name: "焦油淤泥怪", icon: "🫧", img: "./img/boss_t1_04.webp" },
        { name: "破損舊機骸", icon: "⚙️", img: "./img/boss_t1_05.webp" }
      ]
    },
    {
      tier: 2, minStage: 21, maxStage: 50, label: "中期・巨型污染構造體", color: "#fb923c",
      mobs: [
        { name: "焦銅鏽龍", icon: "🐉", img: "./img/boss_t2_01.webp", fallbackImg: "./assets/boss2_dragon.webp" },
        { name: "廢墟石巨像", icon: "🗿", img: "./img/boss_t2_02.webp" },
        { name: "晦暗鐘塔獸", icon: "🔔", img: "./img/boss_t2_03.webp" },
        { name: "焦土沙蠍機甲", icon: "🦂", img: "./img/boss_t2_04.webp" }
      ]
    },
    {
      tier: 3, minStage: 51, maxStage: 9999, label: "後期・高階守門執政體", color: "#f59e0b",
      mobs: [
        { name: "晦暗執政殘影", icon: "👁️", img: "./img/boss_t3_01.webp", fallbackImg: "./assets/boss1_wraith.webp" },
        { name: "焦土守門執政者", icon: "⚔️", img: "./img/boss_t3_02.webp" },
        { name: "虛無高塔主宰", icon: "👑", img: "./img/boss_t3_03.webp" }
      ]
    }
  ],

  /* 污染之地 ➔ 淨化過程 5 階視覺閉環 */
  LAND_STAGES: [
    { stage: 1, name: "焦黑鏽蝕污染土", icon: "🌑", color: "#57534e", img: "./img/land_stage_1.webp", desc: "荒涼焦土正等待第一滴清泉與微光" },
    { stage: 2, name: "裂縫滲出清泉",   icon: "💧", color: "#38bdf8", img: "./img/land_stage_2.webp", desc: "乾裂地縫湧出微溫活水，鏽氣開始鬆動" },
    { stage: 3, name: "殘留黑霧消散",   icon: "🌤️", color: "#a3e635", img: "./img/land_stage_3.webp", desc: "沉重霧霾漸漸退散，空氣恢復清朗" },
    { stage: 4, name: "嫩芽破土而出",   icon: "🌱", color: "#34d399", img: "./img/land_stage_4.webp", desc: "第一批翠綠嫩芽在暖風中站起來" },
    { stage: 5, name: "暖金沃土開花",   icon: "🌻", color: "#fde68a", img: "./img/land_stage_5.webp", desc: "整片焦土化作金綠花海，迎來新一輪豐收！" }
  ],

  CHESTS: [
    { id: "bronze",  name: "青銅微光箱", cost: 50,   icon: "📦", evTxt: "50💎｜20~80💎 + 碎片/裝備",
      lowMin: 20, lowMax: 45, hiMin: 55, hiMax: 80, equipRate: 0.05, shardBase: 2 },
    { id: "emerald", name: "翡翠生機箱", cost: 300,  icon: "🎁", evTxt: "300💎｜150~500💎 + 精良裝備",
      lowMin: 150, lowMax: 260, hiMin: 350, hiMax: 500, equipRate: 0.10, shardBase: 8 },
    { id: "dawn",    name: "晨曦聖殿箱", cost: 1500, icon: "👑", evTxt: "1,500💎｜800~2,500💎 + 史詩裝備",
      lowMin: 800, lowMax: 1300, hiMin: 1800, hiMax: 2500, equipRate: 0.10, shardBase: 28 }
  ],

  FARM_ERAS: [
    { era: 1, name: "石器求生時代", reqLv: 1,  yield: 5,     icon: "🌱", desc: "灰暗廢墟中的第一株綠芽" },
    { era: 2, name: "螢光苔蘚時代", reqLv: 5,  yield: 15,    icon: "🍀", desc: "地下避難所亮起溫暖微光" },
    { era: 3, name: "蒸氣水培時代", reqLv: 15, yield: 45,    icon: "🌾", desc: "暖黃燈管與溫柔水氣滋潤" },
    { era: 4, name: "風力綠洲時代", reqLv: 30, yield: 120,   icon: "🌻", desc: "廢墟屋頂出現風車與花海" },
    { era: 5, name: "太陽能溫室時代", reqLv: 55, yield: 350, icon: "☀️", desc: "陽光穿透穹頂、蝴蝶飛舞" },
    { era: 6, name: "機械共生時代", reqLv: 90, yield: 900,   icon: "🦌", desc: "溫馴機械鹿與發光巨樹" },
    { era: 7, name: "雲端浮空花園", reqLv: 140, yield: 2500, icon: "🌈", desc: "城市升空俯瞰金色雲海" },
    { era: 8, name: "極光地熱聖殿", reqLv: 200, yield: 6500, icon: "🏔️", desc: "永夜中的暖泉與七彩極光" },
    { era: 9, name: "星光方舟溫室", reqLv: 280, yield: 18000,icon: "✨", desc: "群光環繞的生態方舟" },
    { era: 10,name: "永恆曙光紀元", reqLv: 380, yield: 50000,icon: "🌅", desc: "萬物復甦，焦土盡成花園" }
  ],

  GREEN_NAMES: ["微光初現", "嫩芽破土", "晨露滋潤", "清泉匯流", "百花齊放", "林海生機", "萬象曙光"],

  /* 7 款科研實證小遊戲（已按 Post 實測移除掃雷） */
  SCI_GAMES: [
    { id: "digit",  name: "記數字",     icon: "🔢", tag: "工作記憶",
      basis: "George Miller 組塊化記憶 (Chunking) & Baddeley 工作記憶模型",
      desc: "先按開始才出題，輸入後按 Enter 即交卷；溫和激活前額葉語音迴路。" },
    { id: "pearls", name: "光珠十九粒", icon: "🟡", tag: "5層金字塔 ×3.5獎",
      basis: "倫敦塔測驗 (Tower of London) 執行功能與前瞻性規劃",
      desc: "5 層金字塔 19 粒光珠，每次點選 1 粒（最多選 3 粒）再取走；勝出獎勵 ×3.5 倍。" },
    { id: "match",  name: "湊數字",     icon: "🧩", tag: "緊湊篩選",
      basis: "Treisman 特徵整合理論 & 空間工作記憶 (5 格暫存倉)",
      desc: "緊湊版面挑出兩個相同數字消除，善用 5 格暫存倉減輕資訊疲勞。" },
    { id: "arrows", name: "射擊箭嘴",   icon: "🎯", tag: "8發速戰",
      basis: "Eriksen 側抑制任務 (Flanker Task) & 西蒙效應 (Simon Effect)",
      desc: "首關 8 發輕快起步，專注中間方向箭嘴，強化衝突監控與專注力。" },
    { id: "flash",  name: "數字閃擊",   icon: "⚡", tag: "處理速度",
      basis: "有用視野 (UFOV) & 視覺處理速度研究（NIH ACTIVE 長者認知指引）",
      desc: "依序輕點 1 至 N，零倒數壓力保持手眼協調。" },
    { id: "mole",   name: "溫柔打地鼠", icon: "☁️", tag: "純淨減壓",
      basis: "視覺追蹤與溫和行動回饋範式",
      desc: "純粹點散烏雲化作陽光（10 次過關），無小花懲罰，零挫敗舒壓。" },
    { id: "iq",     name: "瑞文 IQ",    icon: "🧠", tag: "流體智力",
      basis: "John Raven 瑞文氏標準漸進矩陣測驗 (Raven's Progressive Matrices)",
      desc: "不考死記硬背、不問學歷，發掘圖形規律與抽象推理火花。" }
  ],

  QUOTES: [
    "【第 47 號避難所】今晚風好大，但望住溫室盞暖黃燈，突然覺得自己唔係一個人。",
    "【林曦・心靈建築師】今日砌唔到一堵牆唔緊要，我哋放好呢一塊磚就夠。",
    "【瑟芙・靈魂樂師】凌晨未瞓得著？唔使逼自己即刻好返，我陪你等天光。",
    "【羅恩・生命守望者】辛苦你頂咗咁耐，呢段路我企前面，你行後面抖啖氣。",
    "【艾妲・大賢者婆婆】飲啖熱茶先，你今日肯行入嚟，已經好叻。",
    "【恩雅・光之沒藥師】就算塊地以前寸草不生，只要肯慢慢淨化，總會開返花。",
    "【祁洛・心之護航員】唔使睇晒成條路，跟住盞燈行好前面三步就夠。",
    "【阿拾・廢墟聚光者】每日執起一粒微光，半年之後回頭望，已經係一片星海。",
    "【晏川・破碎重生者】唔好同自己講太遲，你今日肯伸手，就一定仲有得救。"
  ],

  COMFORT_QUOTES: [
    "指揮官，停一停只是提醒你該喘口氣了。在這裡，你不需要永遠完美。",
    "大腦偶爾超載很正常，拿著這份暖心補給包，去看看剛發芽的植物吧。",
    "今天狀態不好不代表你不好。你願意打開這頁，就已經很勇敢了。",
    "失敗在這裡沒有任何代價，反而會變成滋養花朵的養分。"
  ]
};
