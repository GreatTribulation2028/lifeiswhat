/* ===== 曙光聖殿 2.0 — 3 年精算資料庫：8 大角色、10 生態時代、3 階寶箱、8 科研文案、30 治癒語錄 ===== */
window.DAWN_DATA = {
  HEROES: [
    { id: 0, name: "晨曦引路人・林曦", icon: "🌅", img: "", unlockType: "free", unlockVal: 0, unlockTxt: "開局解鎖",
      role: "均衡核心・基礎算力", passiveTxt: "全隊基礎算力 +10%", pType: "powerPct", pVal: 10,
      story: "曾經歷金融海嘯失去一切的建築師，如今在廢墟點亮第一盞燈。",
      quote: "「別怕走得慢，只要方向是向著光，每一步都算數。」" },
    { id: 1, name: "溫室守望者・陳伯", icon: "🌿", img: "", unlockType: "totalGems", unlockVal: 500, unlockTxt: "累計 500 💎",
      role: "離線守護・生態加速", passiveTxt: "7 日離線收益 +15%", pType: "offlinePct", pVal: 15,
      story: "獨居多年的退休花匠，最懂孤苦長者的沉默與等待。",
      quote: "「你去忙你的，累了就回來。這裏的草木和我，永遠替你留著門。」" },
    { id: 2, name: "算盤精算師・婉儀", icon: "🧮", img: "", unlockType: "maxStage", unlockVal: 15, unlockTxt: "推至第 15 關",
      role: "減費專家・財務止損", passiveTxt: "全隊升級消耗 -8%", pType: "costCutPct", pVal: 8,
      story: "曾被借錢不還陷入債務深淵的會計師，重新掌控人生帳本。",
      quote: "「過去的壞帳就讓它過去吧，每一分努力都只存進你心裏。」" },
    { id: 3, name: "安神調音師・子軒", icon: "🪈", img: "", unlockType: "gamesPlayed", unlockVal: 10, unlockTxt: "完成 10 局訓練",
      role: "寶箱福星・舒緩焦慮", passiveTxt: "寶箱暴擊率 +12%", pType: "chestCrit", pVal: 12,
      story: "裁員潮中患上失眠的前樂團長笛手，用音樂安撫人心。",
      quote: "「呼吸放慢一點，你不需要時刻緊繃，也能被世界溫柔對待。」" },
    { id: 4, name: "防詐盾牌手・阿傑", icon: "🛡️", img: "", unlockType: "monoLaps", unlockVal: 5, unlockTxt: "大富翁過圈 5 次",
      role: "連購加成・安慰翻倍", passiveTxt: "失敗暖心安慰獎 +30%", pType: "comfortPct", pVal: 30,
      story: "曾經歷電騙積蓄歸零的程式員，如今成為守護他人的防線。",
      quote: "「跌倒不是你的錯，是風太大。拿著補給，我們重新站起來。」" },
    { id: 5, name: "家園修復師・秀英姐", icon: "🏡", img: "", unlockType: "greenStep", unlockVal: 15, unlockTxt: "綠化達 2-5 階",
      role: "暖陽暴擊・重建家園", passiveTxt: "全隊暴擊倍率 +25%", pType: "critDmg", pVal: 25,
      story: "經歷家庭決裂後獨自撫養孩子、在社區重拾笑容的母親。",
      quote: "「就算舊的屋簷塌了，我們依然可以用雙手蓋出更溫暖的家。」" },
    { id: 6, name: "廢墟聚光者者・阿拾", icon: "✨", img: "./assets/hero7_scavenger.webp", unlockType: "maxStage", unlockVal: 60, unlockTxt: "推至第 60 關",
      role: "廢墟聚光者・前弱後強財富引擎", passiveTxt: "掉鑽 +(等級×0.8)%", pType: "scavenger", pVal: 0.8,
      story: "被拖糧欠薪仍在寒冬撿拾微光的勞動者，Lv.31 起迎來幾何財富逆轉。",
      quote: "「別人眼裏的廢鐵，只要肯擦亮，就是無價的黃金。」" },
    { id: 7, name: "破碎重生者・明哲", icon: "🔦", img: "./assets/hero8_dawnwalker.webp", unlockType: "greenStep", unlockVal: 31, unlockTxt: "綠化達 4-1 階",
      role: "更生新生・終極在線共鳴", passiveTxt: "在線每分鐘 +1% 戰力（上限+100%）", pType: "dawnwalker", pVal: 1,
      story: "曾被冤枉入獄走出高牆的更生人士，在曙光找到接納與新生。",
      quote: "「高牆關得住身體，關不住向往光明的靈魂。過去不定義你。」" }
  ],

  EQUIP_SLOTS: [
    { id: "head", name: "晨曦共振頭環", icon: "👑", desc: "全隊算力 +10%/級" },
    { id: "eye",  name: "專注晨光目鏡", icon: "🥽", desc: "記數字 +0.2s & 掉鑽 +6%/級" },
    { id: "core", name: "記憶星核晶片", icon: "💠", desc: "小遊戲獎鑽 +8%/級" },
    { id: "charm",name: "暖心守護護符", icon: "🍀", desc: "失敗安慰與離線 +8%/級" }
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
    { era: 9, name: "戴森星光方舟", reqLv: 280, yield: 18000,icon: "🌟", desc: "群星環繞的宇宙生態方舟" },
    { era: 10,name: "永恆曙光紀元", reqLv: 380, yield: 50000,icon: "🌅", desc: "萬物復甦，解鎖星塵共鳴" }
  ],

  GREEN_NAMES: ["微光初現", "嫩芽破土", "晨露滋潤", "清泉匯流", "百花齊放", "林海生機", "萬象曙光"],

  SCI_GAMES: [
    { id: "digit",   name: "記數字",     icon: "🔢", tag: "工作記憶",
      basis: "George Miller 組塊化記憶 (Chunking) & Baddeley 工作記憶模型",
      desc: "溫和激活前額葉語音迴路，緩解長期壓力導致的記憶超載；可按「已記好即答」免呆等。" },
    { id: "pearls",  name: "光珠十九粒", icon: "🟡", tag: "序列規劃 ×3.5獎",
      basis: "倫敦塔測驗 (Tower of London) 執行功能與前瞻性規劃",
      desc: "點任意粒自動連選左邊（1–3 粒），預演兩步助大腦跳出焦慮直覺；勝出獎勵 ×3.5 倍。" },
    { id: "match",   name: "湊數字",     icon: "🧩", tag: "視覺篩選",
      basis: "Treisman 特徵整合理論 & 空間工作記憶 (5 格暫存倉)",
      desc: "多層重疊挑出兩個相同數字消除，善用 5 格暫存倉，減輕日常資訊過載疲勞。" },
    { id: "arrows",  name: "射擊箭嘴",   icon: "🎯", tag: "反應抑制",
      basis: "Eriksen 側抑制任務 (Flanker Task) & 西蒙效應 (Simon Effect)",
      desc: "首關 12 發起步，帶爽快射擊打擊感，強化前扣帶皮層衝突監控力。" },
    { id: "flash",   name: "數字閃擊",   icon: "⚡", tag: "處理速度",
      basis: "有用視野 (UFOV) & 視覺處理速度研究（NIH ACTIVE 長者認知指引）",
      desc: "溫柔版斬生果手感，按順序輕點 5–7 個數字，無倒數壓力保持手眼協調。" },
    { id: "mole",    name: "溫柔打地鼠", icon: "🐾", tag: "選擇注意",
      basis: "神經心理學 Go/No-Go 行動與抑制範式",
      desc: "點散烏雲雜訊（10 次過關），忍住不點保護小花，訓練情緒與衝動自我調節。" },
    { id: "mine",    name: "友善掃雷",   icon: "🌼", tag: "演繹推理",
      basis: "演繹推理與 Csikszentmihalyi 心流狀態 (Flow State)",
      desc: "保證第一步永不踩雷，首關附提示；專注眼前小方格讓外界煩惱自然暫停。" },
    { id: "iq",      name: "瑞文 IQ",    icon: "🧠", tag: "流體智力",
      basis: "John Raven 瑞文氏標準漸進矩陣測驗 (Raven's Progressive Matrices)",
      desc: "不考死記硬背、不問學歷，測量你與生俱來的圖形規律與抽象推理火花。" }
  ],

  QUOTES: [
    "【第 47 號避難所】今晚風好大，但望住溫室盞暖黃燈，突然覺得自己唔係一個人。",
    "【無名旅人】如果你今日覺得好攰、咩都做唔到，唔緊要㗎，喺度坐低唞下，我陪你。",
    "【第 108 號觀察站】以前總係驚自己唔夠叻；嚟到廢墟先明白，只要仲呼吸，就已經贏咗。",
    "【星塵號殘骸】我將所有唔開心嘅事都寫低化成星塵，原來個心真係會輕咗少少。",
    "【北方燈塔】唔好因為一次答錯就否定自己，連超級電腦都有需要重啟嘅時候。",
    "【地下植物園】今日棵苔蘚大咗一毫米。世界好似好崩壞，但總有細微嘅嘢正慢慢變好。",
    "【舊時代圖書館】孤獨唔係一種病，只係靈魂需要安靜整理嘅空間。呢度永遠歡迎你。",
    "【沿海哨站】海浪聲好平靜，希望收到呢段電波嘅你，今晚可以瞓個好覺。",
    "【第 12 號氣象台】落雨天唔代表世界末日，只係個天需要喊一場。喊完太陽會出返嚟。",
    "【流浪機械犬】汪！（牠在螢幕角落蹭了蹭，為你留下一顆暖金色希望結晶。）",
    "【深夜電台 DJ】凌晨未瞓嘅指揮官，辛苦你啦。今日嘅煩惱就交俾聽日嘅自己啦。",
    "【高塔守望者】我喺高處望到你點亮嘅燈火啦，好靚，多謝你冇放棄。",
    "【荒原廢墟聚光者】執到一塊完好嘅鏡片，入面映住一個好努力生活嘅人，就係你。",
    "【時間膠囊】三年後嘅你，一定會多謝今日喺低潮入面依然願意行多一步嘅自己。",
    "【第 89 號溫室】植物唔會因為隔離棵花開得快而焦慮，佢哋只會按住自己節奏生長。"
  ],

  COMFORT_QUOTES: [
    "指揮官，停一停只是提醒你該喘口氣了。在這裡，你不需要永遠完美。",
    "大腦偶爾超載很正常，拿著這份暖心補給包，去看看剛發芽的植物吧。",
    "今天狀態不好不代表你不好。你願意打開這頁，就已經很勇敢了。",
    "失敗在這裡沒有任何代價，反而會變成滋養花朵的養分。"
  ]
};
