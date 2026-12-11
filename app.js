(function(){
const D = window.CQ_DATA;
const MARK = ["A","B","C","D","E"];
const view = document.getElementById("view");
const esc = s => String(s).replace(/[&<>"]/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));

/* ---------- 問題の下ごしらえ（IDと、選択肢の並びを固定シャッフル） ---------- */
function hash(s){let h=2166136261;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){return()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ALL = [], STAGES = [];
D.chapters.forEach(ch => ch.stages.forEach((st, si) => {
  st.chapter = ch; st.no = ch.no + "-" + (si+1);
  st.qs.forEach((q, qi) => {
    q.id = st.id + "-" + (qi+1); q.stage = st;
    const keep = q.k || q.c.length < 3 || q.c.every(c => /\d/.test(c));
    let order = q.c.map((_, i) => i);
    if (!keep) { const r = rng(hash(q.id)); for (let i = order.length-1; i > 0; i--) { const j = Math.floor(r()*(i+1)); [order[i], order[j]] = [order[j], order[i]]; } }
    q.choices = order.map(i => q.c[i]); q.ans = order.indexOf(q.a);
    ALL.push(q);
  });
  STAGES.push(st);
}));
const partOf = id => D.parts.find(p => p.id === id);

/* ---------- 記録（この端末のブラウザに保存） ---------- */
const KEY = "chanelquiz-v1";
let S = { best:{}, wrong:{}, answered:0, correct:0, part:"item" };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch(e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} };
const cleared = st => { const b = S.best[st.id]; return b !== undefined && b/st.qs.length >= 0.8; };
const perfect = st => S.best[st.id] === st.qs.length;

/* ---------- 図（オリジナルのイラスト。実物の写真やロゴの複製ではありません） ---------- */
const INK = "currentColor", GOLD = "#c9a24a";
const ART = {
  "bag-inside": () => `<svg viewBox="0 0 340 220" role="img" aria-label="フラップを開けたバッグの内側の図">
    <rect x="40" y="80" width="260" height="128" rx="10" fill="var(--surface)" stroke="${INK}" stroke-width="2"/>
    <path d="M40 84 L62 16 H278 L300 84" fill="var(--sunk)" stroke="${INK}" stroke-width="2"/>
    <text x="170" y="48" font-size="13" text-anchor="middle" fill="${INK}">フラップ（開けた状態）</text>
    <rect x="100" y="100" width="140" height="62" rx="6" fill="none" stroke="${INK}" stroke-dasharray="5 4" stroke-width="1.6"/>
    <text x="170" y="122" font-size="12" text-anchor="middle" fill="${INK}">内ポケット</text>
    <rect x="200" y="140" width="26" height="13" fill="#fff" stroke="${INK}" stroke-width="1"/>
    <circle cx="213" cy="146" r="17" fill="none" stroke="#c0392b" stroke-width="2.5"/>
    <text x="248" y="134" font-size="11" fill="#c0392b">① ポケットの奥</text>
    <rect x="48" y="186" width="20" height="11" fill="#fff" stroke="${INK}" stroke-width="1"/>
    <circle cx="58" cy="191" r="14" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="3 2"/>
    <text x="78" y="202" font-size="11" fill="#c0392b">② 古い個体は底の隅や革タブ</text>
  </svg>`,
  "plate": () => `<svg viewBox="0 0 340 196" role="img" aria-label="金属プレートの説明図">
    <rect x="90" y="24" width="160" height="96" rx="5" fill="${GOLD}" stroke="#8a6a20" stroke-width="2"/>
    <rect x="94" y="28" width="152" height="88" rx="3" fill="none" stroke="#fff" stroke-opacity=".5"/>
    <circle cx="170" cy="54" r="14" fill="none" stroke="#5c4510" stroke-width="2.2"/><circle cx="170" cy="54" r="5" fill="#5c4510"/>
    <text x="170" y="98" font-size="16" text-anchor="middle" fill="#3b2c08" font-family="monospace" letter-spacing="2">A＊＊＊＊＊＊＊</text>
    <line x1="90" y1="132" x2="250" y2="132" stroke="${INK}"/><line x1="90" y1="127" x2="90" y2="137" stroke="${INK}"/><line x1="250" y1="127" x2="250" y2="137" stroke="${INK}"/>
    <text x="170" y="150" font-size="12" text-anchor="middle" fill="${INK}">幅 約3cm</text>
    <text x="256" y="58" font-size="10.5" fill="${INK}">← マーク</text>
    <text x="256" y="96" font-size="10.5" fill="${INK}">← 英字で</text><text x="268" y="110" font-size="10.5" fill="${INK}">始まる8桁</text>
    <text x="170" y="170" font-size="10.5" text-anchor="middle" fill="var(--muted)">色は外側の金具と同じ・NFCチップ内蔵</text><text x="170" y="185" font-size="10.5" text-anchor="middle" fill="var(--muted)">（チップは店舗の専用端末でのみ読める）</text>
  </svg>`,
  "sticker": () => `<svg viewBox="0 0 340 250" role="img" aria-label="1998年ごろから2021年のシリアルシールの説明図">
    <rect x="70" y="30" width="200" height="86" rx="3" fill="#fff" stroke="#999" stroke-width="1.4"/>
    <rect x="70" y="30" width="200" height="86" rx="3" fill="#cfe3f5" fill-opacity=".25"/>
    <rect x="80" y="38" width="10" height="70" fill="#222"/>
    <rect x="102" y="56" width="120" height="32" fill="none" stroke="#999" stroke-dasharray="3 3"/>
    <text x="162" y="79" font-size="18" text-anchor="middle" fill="#111" font-family="monospace">＊＊＊＊＊＊＊＊</text>
    <path d="M232 44 l14 14 M246 44 l-14 14" stroke="#999" stroke-width="1.5"/>
    <text x="258" y="108" font-size="8" text-anchor="end" fill="#111" letter-spacing="1">BRAND</text>
    <g fill="${GOLD}">${[0,1,2,3,4,5,6,7,8,9].map(i=>`<circle cx="${100+i*16}" cy="${112}" r="1.3"/>`).join("")}</g>
    <g font-size="11" fill="${INK}">
      <text x="40" y="142">① 左に濃い縦ライン</text><text x="40" y="160">② 数字の周りに四角い切れ目</text>
      <text x="40" y="178">③ 「×」の切れ目（剥がすと破れる）</text><text x="40" y="196">④ 右にブランドの文字</text>
      <text x="40" y="214">⑤ 透明フィルム・下に細かい金ラメ</text><text x="40" y="232">⑥ ブラックライトで光る</text>
    </g>
  </svg>`,
  "sticker-eras": () => `<svg viewBox="0 0 340 170" role="img" aria-label="年代ごとのシリアルの形の比較図">
    <g font-size="10" fill="${INK}" text-anchor="middle">
      <rect x="10" y="30" width="72" height="40" fill="#fff" stroke="#999"/><text x="46" y="55" font-family="monospace" fill="#111">＊＊＊＊＊＊</text>
      <text x="46" y="88">1984〜86年ごろ</text><text x="46" y="102">6桁・無地</text>
      <rect x="92" y="30" width="72" height="40" fill="#fff" stroke="#999"/><rect x="96" y="34" width="5" height="32" fill="#222"/><text x="132" y="55" font-family="monospace" fill="#111">＊＊＊＊＊＊＊</text>
      <text x="128" y="88">1986〜2005年ごろ</text><text x="128" y="102">7桁</text>
      <rect x="174" y="30" width="72" height="40" fill="#fff" stroke="#999"/><rect x="178" y="34" width="5" height="32" fill="#222"/><text x="214" y="55" font-family="monospace" fill="#111">＊＊＊＊＊＊＊＊</text>
      <text x="210" y="88">2005〜2021年ごろ</text><text x="210" y="102">8桁</text>
      <rect x="258" y="30" width="72" height="40" rx="3" fill="${GOLD}" stroke="#8a6a20"/><circle cx="294" cy="42" r="6" fill="none" stroke="#5c4510" stroke-width="1.5"/><text x="294" y="63" font-family="monospace" fill="#3b2c08">A＊＊＊＊＊＊＊</text>
      <text x="294" y="88">2021年ごろ〜</text><text x="294" y="102">金属プレート</text>
    </g>
    <text x="170" y="140" font-size="11" text-anchor="middle" fill="var(--muted)">1980年代半ばより前の本物にはシールがない</text>
    <text x="170" y="158" font-size="11" text-anchor="middle" fill="var(--muted)">年代はシャネル公式の発表ではなく目安</text>
  </svg>`,
  "card": () => `<svg viewBox="0 0 340 236" role="img" aria-label="ギャランティカードの説明図">
    <rect x="60" y="20" width="220" height="132" rx="8" fill="#111" stroke="${GOLD}" stroke-width="3"/>
    <circle cx="250" cy="46" r="14" fill="#2a2a2a" stroke="#888"/><circle cx="250" cy="46" r="6" fill="none" stroke="#555"/>
    <text x="80" y="58" font-size="11" fill="#fff" letter-spacing="1">CERTIFICATE</text>
    <rect x="76" y="66" width="120" height="2" fill="#444"/><rect x="76" y="74" width="90" height="2" fill="#444"/>
    <text x="80" y="118" font-size="20" fill="${GOLD}" font-family="monospace">＊＊＊＊＊＊＊＊</text>
    <g font-size="11" fill="${INK}">
      <text x="40" y="172">① 黒地に白文字・縁は金色</text><text x="40" y="190">② 番号は金色（本体と同じ番号）</text>
      <text x="40" y="208">③ 右上の丸に透かし（角度で見え隠れ）</text><text x="40" y="226">④ 2021年5月ごろ廃止</text>
    </g>
  </svg>`,
  "screw": () => `<svg viewBox="0 0 340 160" role="img" aria-label="マイナスネジとプラスネジとトルクスネジの比較図">
    <g><circle cx="70" cy="62" r="32" fill="${GOLD}" stroke="#8a6a20" stroke-width="2"/><rect x="42" y="57" width="56" height="10" rx="2" fill="#5c4510"/></g>
    <g><circle cx="170" cy="62" r="32" fill="${GOLD}" stroke="#8a6a20" stroke-width="2"/><path d="M170 40 l5 13 13 -4 -8 11 8 11 -13 -4 -5 13 -5 -13 -13 4 8 -11 -8 -11 13 4z" fill="#5c4510"/></g>
    <g><circle cx="270" cy="62" r="32" fill="#bbb" stroke="#777" stroke-width="2"/><rect x="242" y="57" width="56" height="10" rx="2" fill="#555"/><rect x="265" y="34" width="10" height="56" rx="2" fill="#555"/></g>
    <g font-size="12.5" text-anchor="middle" fill="${INK}"><text x="70" y="118">マイナスネジ</text><text x="170" y="118">トルクス（星形）</text><text x="270" y="118">プラスネジ</text></g>
    <g font-size="11" text-anchor="middle"><text x="70" y="136" fill="var(--ok)">基本はこれ</text><text x="170" y="136" fill="var(--ok)">一部モデル</text><text x="270" y="136" fill="var(--ng)">要注意</text></g>
  </svg>`,
  "turnlock-back": () => `<svg viewBox="0 0 340 182" role="img" aria-label="ターンロックの裏側の説明図">
    <rect x="80" y="20" width="180" height="90" rx="10" fill="${GOLD}" stroke="#8a6a20" stroke-width="2"/>
    <circle cx="100" cy="65" r="9" fill="#d9b860" stroke="#8a6a20"/><rect x="93" y="63" width="14" height="4" fill="#5c4510"/>
    <circle cx="240" cy="65" r="9" fill="#d9b860" stroke="#8a6a20"/><rect x="233" y="63" width="14" height="4" fill="#5c4510"/>
    <text x="143" y="70" font-size="11" text-anchor="middle" fill="#3b2c08">CHANEL</text>
    <text x="203" y="70" font-size="11" text-anchor="middle" fill="#3b2c08">PARIS</text>
    <g font-size="11" fill="${INK}"><text x="40" y="134">① 左にCHANEL・右にPARIS</text><text x="40" y="152">② マイナスネジ2本で留める</text>
    <text x="40" y="170">③ ネジが浮く・ロックが傾くのは要注意</text></g>
  </svg>`,
  "inner-logo": () => `<svg viewBox="0 0 340 200" role="img" aria-label="内側のロゴ刻印の位置の説明図">
    <rect x="40" y="14" width="260" height="120" rx="8" fill="#e9e2d6" stroke="#b8ad9b"/>
    <circle cx="150" cy="44" r="16" fill="none" stroke="#8a6a20" stroke-width="3"/><circle cx="190" cy="44" r="16" fill="none" stroke="#8a6a20" stroke-width="3"/>
    <text x="170" y="96" font-size="17" text-anchor="middle" fill="#8a6a20" letter-spacing="3">BRAND</text>
    <text x="170" y="116" font-size="9" text-anchor="middle" fill="#8a6a20" letter-spacing="1">MADE IN FRANCE</text>
    <line x1="230" y1="60" x2="230" y2="82" stroke="#c0392b" stroke-width="1.5"/><text x="236" y="76" font-size="10" fill="#c0392b">約1.5cm</text>
    <line x1="134" y1="26" x2="206" y2="26" stroke="#c0392b" stroke-width="1.5"/><text x="210" y="24" font-size="10" fill="#c0392b">マークの幅 約3.3cm</text>
    <g font-size="10.5" fill="${INK}"><text x="20" y="156">① マークの約1.5cm下にロゴの文字</text><text x="20" y="174">② 偽物は金が緑がかる・文字が細い・間隔が不揃い</text></g>
    <text x="20" y="192" font-size="9.5" fill="var(--muted)">※マークは位置を示す説明用の図です</text>
  </svg>`,
  "acc-plate": () => `<svg viewBox="0 0 340 190" role="img" aria-label="アクセサリーの刻印プレートの説明図">
    <g text-anchor="middle">
      <ellipse cx="58" cy="60" rx="34" ry="24" fill="${GOLD}" stroke="#8a6a20"/><text x="58" y="57" font-size="8" fill="#3b2c08">BRAND</text><text x="58" y="69" font-size="7" fill="#3b2c08">MADE IN FRANCE</text>
      <text x="58" y="102" font-size="10.5" fill="${INK}">丸型プレート</text><text x="58" y="117" font-size="9" fill="var(--muted)">1954〜85年ごろ</text>
      <ellipse cx="170" cy="60" rx="24" ry="16" fill="${GOLD}" stroke="#8a6a20"/><text x="170" y="64" font-size="10" fill="#3b2c08">2 5</text>
      <text x="170" y="102" font-size="10.5" fill="${INK}">豆プレート</text><text x="170" y="117" font-size="9" fill="var(--muted)">1986〜92年ごろ</text><text x="170" y="130" font-size="9" fill="var(--muted)">（21〜27）</text>
      <rect x="247" y="40" width="70" height="38" rx="6" fill="${GOLD}" stroke="#8a6a20"/><text x="282" y="56" font-size="11" fill="#3b2c08">97 A</text><text x="282" y="70" font-size="7" fill="#3b2c08">MADE IN FRANCE</text>
      <text x="282" y="102" font-size="10.5" fill="${INK}">シーズン</text><text x="282" y="117" font-size="9" fill="var(--muted)">1993年ごろ〜</text>
    </g>
    <g font-size="11" fill="${INK}"><text x="20" y="156">A＝秋冬　P＝春夏　C＝クルーズ</text><text x="20" y="176">2010年代以降は「D20C」のように英字＋年＋シーズン</text></g>
  </svg>`,
  "coco-crush": () => `<svg viewBox="0 0 340 170" role="img" aria-label="ココクラッシュのリングの刻印位置の説明図">
    <ellipse cx="120" cy="72" rx="78" ry="46" fill="none" stroke="${GOLD}" stroke-width="18"/>
    <ellipse cx="120" cy="72" rx="69" ry="38" fill="none" stroke="#8a6a20" stroke-width="1"/>
    <text x="120" y="80" font-size="10" text-anchor="middle" fill="#8a6a20" letter-spacing="1">BRAND 750 ＊＊＊＊ 52</text>
    <g font-size="11" fill="${INK}"><text x="215" y="50">リングの内側に</text><text x="215" y="66">・ブランド名</text><text x="215" y="82">・750（18金）</text><text x="215" y="98">・個体番号</text><text x="215" y="114">・サイズ</text></g>
    <text x="170" y="152" font-size="11" text-anchor="middle" fill="var(--ng)">「96P」のようなシーズン記号は入らない</text>
  </svg>`
};
const PH = window.CQ_PHOTOS || {};
const credit = p => `写真：${esc(p.by)}／${esc(p.lic)}（${esc(p.site||"Wikimedia Commons")}）`;
function photo(key){ const p = PH[key]; if (!p) return ""; return `<figure class="ph"><button class="zimg plain" data-zoom="${key}" aria-label="写真を拡大"><img src="${p.f}" alt="問題の写真" loading="lazy" decoding="async"></button><figcaption>${credit(p)}</figcaption></figure>`; }
function miniPhoto(key){ const p = PH[key]; if (!p) return ""; return `<figure class="ph mini" data-zoom="${key}" style="cursor:zoom-in"><img src="${p.f}" alt="${esc(p.n)}の写真" loading="lazy" decoding="async"><figcaption><b>実物の写真：${esc(p.n)}</b>${credit(p)}</figcaption></figure>`; }
function zoom(key){
  const p = PH[key]; if (!p) return;
  const d = document.createElement("div"); d.className = "lightbox"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","写真の拡大");
  d.innerHTML = `<figure><img src="${p.f}" alt=""><figcaption>${credit(p)}</figcaption></figure><button class="btn sub" aria-label="閉じる">閉じる</button>`;
  const close = () => { d.remove(); document.removeEventListener("keydown", ek); };
  const ek = e => { if (e.key === "Escape") close(); };
  d.onclick = close; document.addEventListener("keydown", ek);
  document.body.appendChild(d); d.querySelector("button").focus();
}
const LN = window.CQ_LINKS || {};
function links(keys){ if (!keys || !keys.length) return ""; return `<div class="links"><b>実物の写真を見る（外部サイト）</b>${keys.filter(k => LN[k]).map(k => `<a href="${esc(LN[k][1])}" target="_blank" rel="noopener">${esc(LN[k][0])} ↗</a>`).join("")}</div>`; }
function figure(key){ return key && ART[key] ? `<div class="fig">${ART[key]()}<small>図はイメージのイラストです</small></div>` : ""; }

/* ---------- 画面：ホーム ---------- */
function stars(n){return `<span class="stars" aria-label="難易度${n}">${"★".repeat(n)}<i>${"★".repeat(3-n)}</i></span>`}
function home(part){
  if (part) { S.part = part; save(); }
  setNav("home");
  const P = partOf(S.part) || D.parts[0];
  const CH = D.chapters.filter(c => c.part === P.id);
  const PST = STAGES.filter(st => st.chapter.part === P.id);
  const total = PST.length, done = PST.filter(cleared).length;
  const wrongN = Object.keys(S.wrong).filter(id => ALL.some(q => q.id === id)).length;
  const rate = S.answered ? Math.round(S.correct/S.answered*100) : null;
  let h = `<div class="parts" role="tablist" aria-label="編の切り替え">${D.parts.map(p => { const ps = STAGES.filter(s => s.chapter.part === p.id); return `<button data-part="${p.id}" aria-pressed="${p.id===P.id}"><b>${esc(p.name)}</b><span>${esc(p.sub)}</span><span>クリア ${ps.filter(cleared).length}/${ps.length}</span></button>`; }).join("")}</div>`;
  h += `<section class="panel" aria-label="これまでの記録">
    <div class="prog-top"><span>${esc(P.name)}のクリア</span><b>${done} / ${total}</b></div>
    <div class="bar"><i style="width:${total?done/total*100:0}%"></i></div>
    <div class="prog-row"><span>全体の正答率 ${rate===null?"—":rate+"％"}（これまで${S.answered}問）</span></div>
    <div class="row"><button class="btn sub" id="go-wrong" ${wrongN?"":"disabled"}>苦手を復習 ${wrongN}問</button>
      <button class="btn sub" id="go-mix">${esc(P.name)}からランダム10問</button></div>
    <button class="linkbtn reset" id="reset">記録をリセットする</button><div id="confirm"></div>
  </section>`;
  h += `<details class="guide" ${S.answered?"":"open"}><summary>はじめての方へ（使い方）</summary><ol>
    <li><b>「商品編」</b>はバッグ・財布・アクセサリーのラインと、シリアルや刻印の場所。<b>「真贋編」</b>は真贋の取り方です。上のボタンで切り替えます。</li>
    <li><b>「4択で挑戦」</b>で問題を解きます。8割以上正解でクリア。答えるたびに解説が出ます。</li>
    <li><b>「一問一答」</b>は答えを思い浮かべてからめくる暗記用です。まちがえた問題は「苦手を復習」にたまります。</li>
    <li><b>「写真編」</b>は実物の写真を見て答えるステージです。写真はタップすると大きくなります。</li>
    <li><b>「早見表」</b>でシリアルの年代表や位置をまとめて見られます。年代は公式ではなく<b>目安</b>です。</li></ol></details>`;
  const next = PST.find(st => !cleared(st));
  if (next) h += `<section class="next" aria-label="次のおすすめ"><div><small>${done?"次はここから":"まずはここから"}</small><b>STAGE ${next.no}　${esc(next.title)}</b><span>${lab(next.chapter)}「${esc(next.chapter.title)}」・${next.qs.length}問</span></div><button class="btn" data-quiz="${next.id}">はじめる</button></section>`;
  h += `<nav class="toc" aria-label="章へ移動">${CH.map(c => `<a href="#ch-${c.id}" class="${c.stages.every(cleared)?"done":""}">${lab(c)}<span>${esc(c.short)}</span></a>`).join("")}</nav>`;
  CH.forEach(ch => {
    const cd = ch.stages.filter(cleared).length, nq = ch.stages.reduce((a, s) => a + s.qs.length, 0), fn = Math.min(15, nq);
    h += `<section class="chapter" id="ch-${ch.id}"><div class="ch-head"><span class="ch-no">${lab(ch)}</span><h2>${esc(ch.title)}</h2><span class="meta">クリア ${cd}/${ch.stages.length}</span></div>`;
    ch.stages.forEach(st => {
      const b = S.best[st.id];
      const badge = b===undefined ? `<span class="badge">未挑戦</span>` : perfect(st) ? `<span class="badge perfect">全問正解</span>` : cleared(st) ? `<span class="badge clear">クリア ${b}/${st.qs.length}</span>` : `<span class="badge">最高 ${b}/${st.qs.length}</span>`;
      h += `<div class="stage ${cleared(st)?"done":""} ${st===next?"is-next":""}"><div class="st-no"><small>STAGE</small><b>${st.no}</b></div>
        <div class="st-body"><h3>${esc(st.title)}</h3><div class="st-meta">${stars(st.star)}<span>${st.qs.length}問</span>${badge}</div></div>
        <div class="st-act"><button class="btn" data-quiz="${st.id}">4択で挑戦</button><button class="btn sub" data-card="${st.id}">一問一答</button></div></div>`;
    });
    h += `<div class="stage final"><div class="st-no"><small>FINAL</small><b>${ch.no}</b></div>
      <div class="st-body"><h3>${lab(ch)} 総仕上げテスト</h3><div class="st-meta">${stars(3)}<span>章全体からランダム${fn}問</span>${S.best["final-"+ch.id]!==undefined?`<span class="badge">最高 ${S.best["final-"+ch.id]}/${fn}</span>`:""}</div></div>
      <div class="st-act"><button class="btn" data-final="${ch.id}">挑戦する</button></div></div></section>`;
  });
  view.innerHTML = h;
  view.querySelectorAll("[data-part]").forEach(b => b.onclick = () => home(b.dataset.part));
  view.querySelectorAll("[data-quiz]").forEach(b => b.onclick = () => startStage(b.dataset.quiz, "quiz"));
  view.querySelectorAll("[data-card]").forEach(b => b.onclick = () => startStage(b.dataset.card, "card"));
  view.querySelectorAll("[data-final]").forEach(b => b.onclick = () => { const ch = D.chapters.find(c => c.id === b.dataset.final); const pool = ALL.filter(q => q.stage.chapter === ch); play({title:`${lab(ch)} 総仕上げテスト`, qs:pick(pool,15), key:"final-"+ch.id, mode:"quiz"}); });
  const gw = document.getElementById("go-wrong"); if (gw) gw.onclick = () => play({title:"苦手の復習", qs:shuffle(ALL.filter(q => S.wrong[q.id])), mode:"quiz", review:true});
  document.getElementById("go-mix").onclick = () => play({title:`${P.name} ランダム10問`, qs:pick(ALL.filter(q => q.stage.chapter.part === P.id),10), mode:"quiz"});
  document.getElementById("reset").onclick = () => {
    document.getElementById("confirm").innerHTML = `<div class="confirm"><span>この端末のクリア記録・正答率・苦手リストをすべて消します。元に戻せません。</span><div class="row"><button class="btn sub" id="rs-no">やめる</button><button class="btn" id="rs-yes">すべて消す</button></div></div>`;
    document.getElementById("rs-no").onclick = () => { document.getElementById("confirm").innerHTML = ""; };
    document.getElementById("rs-yes").onclick = () => { S = { best:{}, wrong:{}, answered:0, correct:0, part:S.part }; save(); home(); };
  };
  window.scrollTo(0, 0);
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick = (a, n) => shuffle(a).slice(0, n);
function startStage(id, mode){ const st = STAGES.find(s => s.id === id); play({title:`STAGE ${st.no} ${st.title}`, qs:shuffle(st.qs), key:st.id, stage:st, mode}); }

/* ---------- 画面：出題 ---------- */
function play(run){
  run.i = 0; run.score = 0; run.streak = 0; run.missed = [];
  (run.mode === "card" ? cardStep : quizStep)(run);
}
function header(run){
  return `<div class="playbar"><button class="linkbtn" id="quit">← やめる</button><span class="ttl">${esc(run.title)}</span><span class="count">${run.i+1} / ${run.qs.length}</span></div>
  <div class="bar"><i style="width:${run.i/run.qs.length*100}%"></i></div>`;
}
function bindQuit(){ document.getElementById("quit").onclick = () => home(); }
/* 解説の中の用語をタップで説明（用語集から） */
const GL = window.CQ_GLOSSARY || [];
const GLMAP = {}; GL.forEach((g, i) => { const w = g.t.replace(/（.*?）/g, ""); if (w.length >= 2 && !/^\d+$/.test(w)) GLMAP[w] = i; });
const GLRE = Object.keys(GLMAP).length ? new RegExp(Object.keys(GLMAP).sort((a,b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g") : null;
function linkTerms(text){
  const t = esc(text); if (!GLRE) return t; const used = new Set();
  return t.replace(GLRE, m => { const i = GLMAP[m]; if (used.has(i) || used.size >= 3) return m; used.add(i); return `<button class="tl" data-gl="${i}">${m}</button>`; });
}
view.addEventListener("click", e => { const z = e.target.closest("[data-zoom]"); if (z) { e.preventDefault(); zoom(z.dataset.zoom); } });
view.addEventListener("click", e => { const b = e.target.closest(".tl"); if (!b) return; const box = b.closest(".explain, .card"); const g = GL[b.dataset.gl]; let pop = box.querySelector(".gl-pop"); if (pop && pop.dataset.gl === b.dataset.gl) { pop.remove(); return; } if (!pop) { pop = document.createElement("div"); pop.className = "gl-pop"; b.closest("p").after(pop); } pop.dataset.gl = b.dataset.gl; pop.innerHTML = `<b>${esc(g.t)}</b>${esc(g.d)}`; });
function explainHTML(q){
  return `<p>${linkTerms(q.e)}</p>${figure(q.img)}${q.ph?"":miniPhoto(q.ep)}${links(q.ln)}${q.tip?`<div class="tip"><b>買取の現場メモ</b>${esc(q.tip)}</div>`:""}<div class="src">${esc(partOf(q.stage.chapter.part).name)}・${esc(q.stage.chapter.title)}</div>`;
}
function quizStep(run){
  if (run.i >= run.qs.length) return result(run);
  const q = run.qs[run.i];
  view.innerHTML = header(run) + `<section class="card"><div class="qlabel">第${run.i+1}問${run.streak>=3?`<span class="streak">${run.streak}問連続正解中</span>`:""}</div>
    <p class="q">${esc(q.q)}</p>${photo(q.ph)}
    <div class="choices">${q.choices.map((c,i)=>`<button class="choice" data-i="${i}"><span class="k">${MARK[i]}</span><span>${esc(c)}</span></button>`).join("")}</div>
    <div id="fb"></div></section>`;
  bindQuit();
  const btns = [...view.querySelectorAll(".choice")];
  const answer = pk => {
    if (btns[0].disabled) return;
    const ok = pk === q.ans;
    S.answered++; if (ok) { S.correct++; run.score++; run.streak++; if (run.review) delete S.wrong[q.id]; } else { S.wrong[q.id] = 1; run.streak = 0; run.missed.push(q); }
    save();
    btns.forEach((b, i) => { b.disabled = true; if (i === q.ans) b.classList.add("correct"); else if (i === pk) b.classList.add("wrong"); else b.classList.add("dim"); });
    document.getElementById("fb").innerHTML = `<div class="explain"><div class="verdict ${ok?"ok":"ng"}">${ok?"正解！":"ざんねん…"}</div>
      ${ok?"":`<div class="answer">正解は ${MARK[q.ans]}．${esc(q.choices[q.ans])}</div>`}${explainHTML(q)}
      <div class="row"><button class="btn" id="next">${run.i+1<run.qs.length?"次の問題へ":"結果を見る"}</button></div></div>`;
    const nx = document.getElementById("next"); nx.focus({preventScroll:true}); nx.scrollIntoView({block:"nearest",behavior:"smooth"});
    nx.onclick = () => { run.i++; quizStep(run); };
  };
  btns.forEach((b, i) => b.onclick = () => answer(i));
  keyHandler = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= btns.length) answer(n-1); };
}
function cardStep(run){
  if (run.i >= run.qs.length) return result(run);
  const q = run.qs[run.i];
  view.innerHTML = header(run) + `<section class="card"><div class="qlabel">一問一答・第${run.i+1}問</div>
    <p class="q">${esc(q.q)}</p>${photo(q.ph)}
    ${/どれ|どっち|入らない|正しい|どう|は？$/.test(q.q)?`<div class="hintc">${q.choices.map(c=>`<span>${esc(c)}</span>`).join("")}</div>`:""}
    <div id="back"><button class="btn" id="flip" style="width:100%">答えを見る</button><p class="flip-hint">頭の中で答えてから、ボタンを押してください</p></div></section>`;
  bindQuit();
  const flip = () => {
    document.getElementById("back").innerHTML = `<div class="reveal explain"><div class="answer" style="font-size:22px">答え：${esc(q.choices[q.ans])}</div>${explainHTML(q)}
      <div class="row"><button class="btn sub" id="no">まだ覚えていない</button><button class="btn" id="yes">覚えた</button></div></div>`;
    const go = ok => { S.answered++; if (ok) { S.correct++; run.score++; delete S.wrong[q.id]; } else { S.wrong[q.id] = 1; run.missed.push(q); } save(); run.i++; cardStep(run); };
    document.getElementById("yes").onclick = () => go(true);
    document.getElementById("no").onclick = () => go(false);
    document.getElementById("yes").focus({preventScroll:true});
  };
  document.getElementById("flip").onclick = flip;
  keyHandler = e => { if (e.key === " " || e.key === "Enter") { if (document.getElementById("flip")) { e.preventDefault(); flip(); } } };
}
let keyHandler = null;
document.addEventListener("keydown", e => { if (keyHandler && !e.repeat) keyHandler(e); });

/* ---------- 画面：結果 ---------- */
function result(run){
  keyHandler = null;
  const n = run.qs.length, s = run.score, pct = n ? s/n : 0;
  if (run.key && run.mode === "quiz" && (S.best[run.key] === undefined || s > S.best[run.key])) { S.best[run.key] = s; save(); }
  const card = run.mode === "card";
  const msg = card ? `覚えた問題 ${s}問。「まだ」の問題は「苦手を復習」から何度でも出題できます。`
    : pct === 1 ? "パーフェクト！ このステージは完璧です。" : pct >= 0.8 ? "合格！ ステージクリアです。" : "あと少し。80％以上正解でクリアです。";
  const idx = run.stage ? STAGES.indexOf(run.stage) : -1, next = idx >= 0 ? STAGES[idx+1] : null;
  const g = Math.min(n, 15);
  view.innerHTML = `<section class="card result"><div class="qlabel">${esc(run.title)}</div>
    <div class="score">${s}<small> / ${n}</small></div>
    <div class="gems" aria-hidden="true">${Array.from({length:g},(_,i)=>`<span class="${i < Math.round(s/n*g) ? "on" : ""}" style="animation-delay:${i*60}ms"></span>`).join("")}</div>
    <p class="rmsg">${msg}</p>
    <div class="row" style="width:100%">${!card && pct>=0.8 && next ? `<button class="btn" id="r-next">次のステージへ</button>` : `<button class="btn" id="r-again">もう一度</button>`}${run.missed.length && run.missed.length < n ? `<button class="btn sub" id="r-miss">まちがえた${run.missed.length}問だけ</button>` : ""}<button class="btn sub" id="r-home">ステージ一覧へ</button></div>
    ${run.missed.length ? `<div class="missed"><h3>${card?"まだの問題":"まちがえた問題"}（${run.missed.length}）</h3>${run.missed.map(q=>`<div class="miss">${esc(q.q)}<br><b>答え：${esc(q.choices[q.ans])}</b></div>`).join("")}</div>` : ""}
  </section>`;
  const nx = document.getElementById("r-next"); if (nx) nx.onclick = () => { if (next.chapter.part !== S.part) { S.part = next.chapter.part; save(); } startStage(next.id, "quiz"); };
  const ag = document.getElementById("r-again"); if (ag) ag.onclick = () => play(Object.assign(run, {qs: run.stage ? shuffle(run.stage.qs) : run.review ? shuffle(ALL.filter(q => S.wrong[q.id])) : shuffle(run.qs)}));
  document.getElementById("r-home").onclick = () => home();
  const rm = document.getElementById("r-miss"); if (rm) rm.onclick = () => play({title: run.title + "（まちがえた問題）", qs: shuffle(run.missed), mode: run.mode, review: true});
  window.scrollTo(0, 0);
}

/* ---------- 画面：問題集 ---------- */
function book(chId){
  setNav("book");
  const chs = chId === "all" || !chId ? D.chapters : D.chapters.filter(c => c.id === chId);
  let h = `<div class="book-ctl noprint"><button class="btn ${!chId||chId==="all"?"":"sub"}" data-ch="all">すべて</button>${D.chapters.map(c=>`<button class="btn ${chId===c.id?"":"sub"}" data-ch="${c.id}">${lab(c)}</button>`).join("")}</div>
    <p class="note noprint">ブラウザの印刷機能で紙にも出せます。</p><div class="book">`;
  chs.forEach(ch => {
    h += `<section class="bchapter"><div class="ch-head"><span class="ch-no">${lab(ch)}</span><h2>${esc(ch.title)}</h2><span class="meta">${esc(partOf(ch.part).name)}</span></div>`;
    ch.stages.forEach(st => {
      h += `<div class="bstage" style="margin-top:18px"><h3>STAGE ${st.no}　${esc(st.title)}　<span class="stars">${"★".repeat(st.star)}</span></h3>
        ${st.qs.map((q,i)=>`<div class="bq"><p>問${i+1}．${esc(q.q)}</p>${q.ph&&PH[q.ph]?`<div class="fig"><img src="${PH[q.ph].f}" alt="" loading="lazy"></div>`:""}<ol>${q.choices.map((c,j)=>`<li>${MARK[j]}．${esc(c)}</li>`).join("")}</ol></div>`).join("")}
        <div class="ans"><h4>解答・解説</h4><ol>${st.qs.map(q=>`<li><b>${MARK[q.ans]}</b>（${esc(q.choices[q.ans])}）　${esc(q.e)}${q.tip?`<br><span style="color:var(--tip)">現場メモ：${esc(q.tip)}</span>`:""}</li>`).join("")}</ol></div></div>`;
    });
    h += `</section>`;
  });
  view.innerHTML = h + `</div>`;
  view.querySelectorAll("[data-ch]").forEach(b => b.onclick = () => book(b.dataset.ch));
  window.scrollTo(0, 0);
}

/* ---------- 画面：用語集 ---------- */
function glossary(){
  setNav("glos");
  const G = GL.slice().sort((a,b) => a.y.localeCompare(b.y, "ja"));
  view.innerHTML = `<label for="gq" class="note">言葉や読みがなで探せます（${G.length}語）</label><input id="gq" class="glos-search" type="search" placeholder="例：ターンロック、NFC、クルーズ" autocomplete="off"><div class="glos" id="gl"></div>`;
  const render = k => {
    const kw = k.trim().toLowerCase();
    const hit = G.filter(g => !kw || (g.t+g.y+g.d).toLowerCase().includes(kw));
    document.getElementById("gl").innerHTML = hit.length ? hit.map(g => `<div class="term"><h3>${esc(g.t)}</h3><p>${esc(g.d)}</p></div>`).join("") : `<p class="note">「${esc(k)}」に当てはまる言葉はありません。</p>`;
  };
  const inp = document.getElementById("gq"); inp.oninput = () => render(inp.value); render("");
  window.scrollTo(0, 0);
}

/* ---------- 画面：早見表 ---------- */
const tbl = (head, rows) => `<div class="tscroll"><table class="tbl"><thead><tr>${head.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
function ref(){
  setNav("ref");
  view.innerHTML = `<section class="panel ref"><h2 style="font-size:20px">早見表</h2><p class="note" style="margin:0">年代はシャネル公式の発表ではなく、中古販売店の解説をもとにした<b>目安</b>です。出典によって1〜2年ずれることがあります。</p></section>
  <section class="ref"><h3>シリアルの桁数と時代</h3>${figure("sticker-eras")}${tbl(["時代（目安）","形式","ポイント"],[
    ["1980年代半ばより前","シールなし","この時代の本物にはシールがない"],
    ["1984〜1986年ごろ","6桁","白地に黒数字の無地シール"],
    ["1986〜2005年ごろ","7桁","先頭1桁で年の目安"],
    ["2005〜2021年ごろ","8桁","先頭2桁で年の目安（10番台〜）"],
    ["2021年ごろ〜","英字始まり8桁（金属プレート）","製造年は分からない。カード廃止"]])}</section>
  <section class="ref"><h3>先頭の数字と製造年（目安）</h3>${tbl(["先頭","年","先頭","年"],[
    ["0","1986〜1988","15","2011"],["1","1989〜1991","16","2012"],["2","1991〜1994","17","2012〜2013"],["3","1994〜1996","18","2013〜2014"],
    ["4","1996〜1997","19","2014"],["5","1997〜1999","20","2014〜2015"],["6","2000〜2002","21","2015〜2016"],["7","2002〜2003","22","2016〜2017"],
    ["8","2003〜2004","23","2017"],["9","2004〜2005","24","2017〜2018"],["10","2005〜2006","25","2018"],["11","2006〜2008","26","2018〜2019"],
    ["12","2008〜2009","27〜29","2019"],["13","2009〜2010","30","2020"],["14","2010〜2011","31〜32","2021ごろ（最後のシール）"]])}<p class="note">表はRebagの整理による目安です。</p>${links(["serial","seal","card","plate"])}</section>
  <section class="ref"><h3>シリアルの場所</h3>${figure("bag-inside")}${tbl(["商品","シール時代（〜2021年ごろ）","プレート時代（2021年ごろ〜）"],[
    ["マトラッセ（11.12・2.55）","内ポケットの奥、内側の背面・側面の裏地。古い個体は底の隅や革タブ","内側の背面寄りの裏地"],
    ["ボーイシャネル","内側背面（内ポケット）や内側のマチ付近","フラップ側の内ポケット"],
    ["WOC","内側フラップの革、カードスロット付近の裏地","ファスナー付きポケットの中"],
    ["トート（GST・ドーヴィル等）","メイン収納の裏地、側面の縫い目付近や革タブの下","内側の裏地"],
    ["財布","内側の右下や札入れ・ポケットの奥","プレートではなく英数字のシール"],
    ["カードケース等","カードスロットの裏（奥）","英数字のシール"],
    ["アクセサリー","シールなし（刻印）","同左"]])}</section>
  <section class="ref"><h3>アクセサリーの刻印と年代</h3>${tbl(["年代（目安）","刻印","例"],[
    ["1954〜1985年ごろ","直接刻印、丸型・長方形プレート","年・シーズンなし"],["1986〜1992年ごろ","豆プレート","21〜27の数字コード"],
    ["1993〜1999年ごろ","年の下2桁＋シーズン","97A"],["2000年代","同上","02P、05A、08C"],["2010年代以降","英字＋年＋シーズン","D20C（先頭の英字は年代と無関係）"]])}
    ${figure("acc-plate")}${links(["acc","accyear","crush"])}<p class="note">A＝秋冬、P＝春夏、C＝クルーズ。ファインジュエリー（ココ クラッシュ等）にはシーズン記号は入りません。</p></section>
  <section class="ref"><h3>シール・カード・プレートの見た目</h3>${figure("sticker")}${figure("card")}${figure("plate")}</section>
  <section class="ref"><h3>金具と内側の刻印</h3>${figure("turnlock-back")}${figure("screw")}${figure("inner-logo")}${links(["matelasse","legit"])}</section>
  <section class="ref"><h3>バッグの主なライン</h3>${tbl(["ライン","登場","特徴"],[
    ["2.55","1955年2月","マドモアゼルロック、オールチェーン"],["クラシック 11.12","1983年","CCターンロック、革を編み込んだチェーン（A01112）"],
    ["ボーイシャネル","2011-12年秋冬","角ばった金具、太いチェーン"],["シャネル 19","2019年","大きめキルティング、3色ミックスチェーン"],
    ["シャネル 22","2022年","巾着型ホーボー、文字ロゴのチャーム"],["シャネル 25","2025年","ポケット2つの柔らかいホーボー"],
    ["カンボンライン","2004年","大きなココマーク、2トーン"],["ドーヴィル","2012年","キャンバスのトート"],["ガブリエル","2017年","持ち方を変えられるホーボー"]])}</section>`;
  window.scrollTo(0, 0);
}

/* ---------- 画面：出典 ---------- */
function sources(){
  setNav("src");
  view.innerHTML = `<section class="panel srcs"><h2 style="font-size:20px">出典・注意事項</h2>
    <p class="note" style="margin:0">問題は下の公開情報をもとに作成しました。シャネル公式は年代表や見分け方の詳細を公表していないため、年代や数値は中古販売店などの解説による目安です。実際の真贋判断は、複数のポイントと専門家の確認で行ってください。図はオリジナルのイメージイラストです。</p>
    <ul>${(window.CQ_SOURCES||[]).map(([n,u]) => `<li>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`:esc(n)}</li>`).join("")}</ul></section>
    <section class="panel"><h2 style="font-size:20px">写真の出典</h2><p class="note" style="margin:0">写真は自由に利用できるライセンス（CC）で公開されている Wikimedia Commons と Flickr の写真です。表示のため縮小・トリミングしています。シャネル社とは関係のない撮影者による写真です。</p></section>
    <div class="credits">${Object.keys(PH).map(k => { const p = PH[k]; return `<div class="credit"><img src="${p.f}" alt="${esc(p.n)}" loading="lazy" decoding="async"><div><b>${esc(p.n)}</b>撮影：${esc(p.by)}<br>ライセンス：<a href="${esc(p.lu)}" target="_blank" rel="noopener">${esc(p.lic)}</a><br><a href="${esc(p.src)}" target="_blank" rel="noopener">元の写真を見る</a></div></div>`; }).join("")}</div>`;
  window.scrollTo(0, 0);
}

function setNav(which){ ["home","ref","glos","book","src"].forEach(k => document.getElementById("nav-"+k).setAttribute("aria-pressed", which===k)); keyHandler = null; }
function lab(ch){ return ch.label || `第${ch.no}章`; }
document.getElementById("nav-home").onclick = () => home();
document.getElementById("nav-ref").onclick = ref;
document.getElementById("nav-book").onclick = () => book("all");
document.getElementById("nav-glos").onclick = glossary;
document.getElementById("nav-src").onclick = sources;
document.getElementById("foot").textContent = `収録：${ALL.length}問・${STAGES.length}ステージ（${D.updated}更新）。記録はこの端末のブラウザに保存されます。年代は公式ではなく目安です。写真は Wikimedia Commons・Flickr のCC写真（出典は「出典」ページに掲載）、図はイメージのイラストです。`;
home();
})();
