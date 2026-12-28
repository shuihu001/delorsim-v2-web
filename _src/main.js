/* ============================================================
   德罗心「引爆台」Web 原型 V2 · 状态与交互
   ============================================================ */
const clone = o => JSON.parse(JSON.stringify(o));
const ROLE_HINT = { '运营': '可认领 · 可分流 · 可签字 · 可发布', '产品经理': '可拍板立项 / 搁置', '法务': '可做法务签字' };

function initialState(){
  const contents = clone(CONTENT_SEED);
  contents.forEach(c => { c.sign = { legal: null, ops: null }; c.receipt = null; });
  const byId = id => contents.find(c => c.id === id);
  byId('M-03').sign = clone(SIGN_M03); byId('M-03').receipt = clone(RECEIPT_M03);
  byId('M-04').sign = clone(SIGN_M04); byId('M-04').receipt = clone(RECEIPT_M04);
  byId('M-05').sign = clone(SIGN_M05); byId('M-05').receipt = clone(RECEIPT_M05);
  return {
    page: 'home', role: '运营', arg: null,
    topics: clone(TOPIC_SEED),
    rd: clone(RD_SEED),
    cards: clone(CARD_SEED),
    contents,
    schedule: clone(SCHEDULE_SEED),
    publish: clone(PUBLISH_SEED),
    effects: clone(EFFECTS_SEED),
    retro: clone(RETRO_SEED),
    pool: clone(POOL_SEED),
    topicId: null, rdId: null, contentId: null, reviewId: null, retroId: null,
    pickRoute: {}, planKey: null, plan: null, planGoal: '预售转化',
    planAssets: [], planBrief: '', planFeedback: '',
    assetDraft: { mode: 'file', type: 'ref', cat: '参考笔记', files: [] },
    assistInstr: '', assistScope: 'whole', assistSel: null, assistAssets: [], assistDraft: null,
    poolF: 'all', poolQ: '', poolView: 'card', sigSrc: 'all', sigQ: '', resTab: 'samples', vtab: 'A',
    assetF: 'all', sigToday: false, poolHot: false, homeKpiMode: 'ready', taskFilter: 'all',
    homeRange: '7', homeTrendPick: 0, aiPaused: false, theme: 'sky',
    seq: { ps: 2, rd: 3, rc: 6, m: 6, sc: 4, pb: 121, tp: 6, asset: 1 }
  };
}
let state = initialState();
state.topicId = null;

/* ---------------- helpers ---------------- */
function content(id){ return state.contents.find(c => c.id === id); }
function card(id){ return state.cards.find(c => c.id === id); }
function curVer(c){ return c.versions.find(v => v.v === c.cur) || c.versions[c.versions.length - 1]; }
function ts(){ const d = new Date(); const p = n => String(n).padStart(2, '0'); return '12-23 ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
function hashOf(s){ let h1 = 2166136261, h2 = 5381; for (let i = 0; i < s.length; i++){ h1 = (h1 ^ s.charCodeAt(i)) * 16777619 >>> 0; h2 = ((h2 << 5) + h2 + s.charCodeAt(i)) >>> 0; } return h1.toString(16).slice(0, 4) + '…' + h2.toString(16).slice(0, 4); }
function toast(msg, type){
  const box = document.getElementById('toasts'); if (!box) return;
  const d = document.createElement('div'); d.className = 'toast ' + (type || '');
  d.innerHTML = `${icon(type === 'warn' ? 'alert' : (type === 'ok' ? 'checkCircle' : 'info'), 14)}<span>${msg}</span>`;
  box.appendChild(d);
  setTimeout(() => { d.style.opacity = '0'; d.style.transition = 'opacity .25s'; setTimeout(() => d.remove(), 280); }, 3600);
}
function closeOverlay(){ const l = document.getElementById('layer'); if (l) l.innerHTML = ''; }
function openModal(o){
  const l = document.getElementById('layer');
  l.innerHTML = `<div class="mask" data-act="close-overlay"></div>
  <div class="modal-wrap" data-act="modal-bg">
    <div class="modal ${o.wide ? 'wide' : ''}" role="dialog" aria-modal="true">
      <div class="mh"><div class="grow">${o.cap ? `<div class="cap">${o.cap}</div>` : ''}<h3>${o.title}</h3>${o.sub ? `<p>${o.sub}</p>` : ''}</div><button class="x" data-act="close-overlay" aria-label="关闭">${icon('x', 14)}</button></div>
      <div class="mb">${o.body || ''}</div>
      ${o.footer ? `<div class="mf">${o.footer}</div>` : ''}
    </div>
  </div>`;
}
function renderAssetFiles(){
  const d = state.assetDraft; if (!d) return;
  const box = document.getElementById('assetFileList'); if (box) box.innerHTML = assetFilesHTML(d.files);
  const dz = document.getElementById('assetDrop'); if (dz) dz.classList.toggle('has-files', d.files.length > 0);
}
function ingestFiles(list){
  const d = state.assetDraft; if (!d) return;
  Array.from(list || []).forEach(f => {
    const item = { name: f.name, type: f.type || '', size: f.size || 0, file: f, src: '' };
    if (/^image\//.test(item.type)) {
      const r = new FileReader();
      r.onload = () => { item.src = r.result; renderAssetFiles(); };
      r.readAsDataURL(f);
    }
    d.files.push(item);
  });
  renderAssetFiles();
}
function assetDraftItems(){
  return (state.assetDraft && state.assetDraft.files || []).map(it => new Promise(res => {
    if (it.src) return res({ name: it.name, kind: 'image', src: it.src });
    if (!/^image\//.test(it.type || '')) return res({ name: it.name, kind: 'file', src: '' });
    const r = new FileReader();
    r.onload = () => res({ name: it.name, kind: 'image', src: r.result });
    r.onerror = () => res({ name: it.name, kind: 'file', src: '' });
    r.readAsDataURL(it.file);
  }));
}
function openDrawer(o){
  const l = document.getElementById('layer');
  l.innerHTML = `<div class="mask" data-act="close-overlay"></div>
  <aside class="drawer ${o.wide ? 'wide' : ''}" role="dialog" aria-modal="true">
    <div class="dh"><div class="grow">${o.cap ? `<div class="cap">${o.cap}</div>` : ''}<h3>${o.title}</h3>${o.sub ? `<p>${o.sub}</p>` : ''}</div><button class="x" data-act="close-overlay" aria-label="关闭">${icon('x', 14)}</button></div>
    <div class="db">${o.body || ''}</div>
  </aside>`;
}

/* ---------------- schedule / receipt helpers ---------------- */
function schedItems(){
  const rows = state.schedule.map(s => ({ ...s, virtual: false }));
  state.contents.forEach(c => {
    if (c.receipt && c.receipt.valid && !rows.some(r => r.contentId === c.id)) {
      rows.push({ id: null, contentId: c.id, time: null, account: '德罗心官方号', status: '待排期', receipt: c.receipt.no, virtual: true });
    }
  });
  return rows;
}
function revokeReceipt(c, reason){
  if (!(c.receipt && c.receipt.valid)) return null;
  c.receipt.valid = false; c.receipt.revoked = reason; c.receipt.revokedAt = ts();
  state.schedule.forEach(s => { if (s.contentId === c.id && s.status !== '已发布') s.status = '待重审'; });
  return c.receipt.no;
}
function issueReceipt(c){
  const no = 'RC-1223-' + String(state.seq.rc++).padStart(3, '0');
  const v = curVer(c);
  const d = new Date(Date.now() + 72 * 3600e3); const p = n => String(n).padStart(2, '0');
  const exp = p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  c.receipt = { no, version: c.cur, hash: hashOf(v.title + '|' + v.body + '|' + v.tags), valid: true, issued: ts(), expire: exp };
  c.status = '已通过';
  const sc = state.schedule.find(s => s.contentId === c.id && s.status === '待重审');
  if (sc) { sc.status = '待排期'; sc.receipt = no; sc.time = null; }
  return no;
}
function ensureRd(t){
  const ex = state.rd.find(r => r.topicId === t.id);
  if (ex) { if (ex.status === '已关闭') { ex.status = '待拍板'; ex.reason = null; } return ex; }
  if (state.cards.some(c => c.topicId === t.id)) return null;
  const r = { id: 'RD-0' + (state.seq.rd++), topicId: t.id, name: t.title, dir: t.short + ' · 方向待评估', ref: '建议 C · 来自爆点 ' + t.id, status: '待拍板', card: null, draft: { name: t.title, flavor: '', spec: '', price: '', batch: '', period: '' } };
  state.rd.push(r); return r;
}

/* ---------------- shell ---------------- */
const NAV = [
  { ws: 'home', page: 'home', icon: 'radar', label: '指挥中心' },
  { ws: 'intel', page: 'topics', icon: 'signal', label: '市场情报与爆点' },
  { ws: 'chance', page: 'rd', icon: 'target', label: '机会决策' },
  { ws: 'content', page: 'studio', icon: 'pen', label: '内容策划与生产' },
  { ws: 'review', page: 'review', icon: 'shield', label: '审核发布与复盘' },
  { ws: 'value', page: 'value', icon: 'chart', label: 'AI 商业价值' }
];
function renderSidebar(){
  const ws = PAGE_META[state.page].ws;
  const cnt = {
    intel: state.topics.filter(t => t.status === '待认领').length,
    chance: state.rd.filter(r => r.status === '待拍板').length,
    content: state.contents.filter(c => ['草稿','审核中'].includes(c.status)).length,
    review: state.contents.filter(c => c.status === '审核中').length
  };
  document.getElementById('sidebar').innerHTML = `
    <div class="brand"><img src="__IMG_LOGO__" alt="德罗心"><div><b>引爆台</b><span>德罗心 · DELORSIM</span></div></div>
    <div class="nav-g">工作台</div>
    ${NAV.map(n => `<button class="nav ${ws === n.ws ? 'active' : ''}" data-go="${n.page}">${icon(n.icon, 16)}<span class="nm">${n.label}</span>${cnt[n.ws] ? `<span class="cnt ${n.ws === 'review' ? 'warn' : ''}">${cnt[n.ws]}</span>` : ''}</button>`).join('')}
    <div class="side-foot">
      <button class="side-set" data-act="open-settings">${icon('settings', 15)}<span>系统设置</span></button>
      <div class="role">
        <div class="role-k">当前演示角色</div>
        <div class="role-v">${state.role}<small>${ROLE_HINT[state.role]}</small></div>
        <div class="role-sw">${['运营','产品经理','法务'].map(r => `<button class="${state.role === r ? 'on' : ''}" data-act="role-set" data-arg="${r}">${r}</button>`).join('')}</div>
      </div>
    </div>`;
}
function mobileNavHTML(){
  const ws = PAGE_META[state.page].ws;
  const cnt = {
    intel: state.topics.filter(t => t.status === '待认领').length,
    chance: state.rd.filter(r => r.status === '待拍板').length,
    content: state.contents.filter(c => ['草稿','审核中'].includes(c.status)).length,
    review: state.contents.filter(c => c.status === '审核中').length
  };
  return '<div class="mnav-hd"><img src="__IMG_LOGO__" alt="德罗心"><div><b>引爆台</b><span>德罗心 · DELORSIM</span></div><button class="x" data-act="close-overlay" aria-label="关闭导航">' + icon('x', 15) + '</button></div>'
    + '<div class="mnav-b"><div class="nav-g">工作台</div>'
    + NAV.map(n => `<button class="nav ${ws === n.ws ? 'active' : ''}" data-go="${n.page}">${icon(n.icon, 17)}<span class="nm">${n.label}</span>${cnt[n.ws] ? `<span class="cnt ${n.ws === 'review' ? 'warn' : ''}">${cnt[n.ws]}</span>` : ''}</button>`).join('')
    + '<div class="side-foot"><button class="side-set" data-act="open-settings">' + icon('settings', 15) + '<span>系统设置</span></button>'
    + '<div class="role"><div class="role-k">当前演示角色</div><div class="role-v">' + state.role + '<small>' + ROLE_HINT[state.role] + '</small></div>'
    + '<div class="role-sw">' + ['运营','产品经理','法务'].map(r => `<button class="${state.role === r ? 'on' : ''}" data-act="role-set" data-arg="${r}">${r}</button>`).join('') + '</div></div></div></div>';
}
function openTeamTasksDrawer(filter){
  state.taskFilter = filter || 'all';
  openDrawer({
    wide: true, cap: 'TEAM TASKS · 团队执行', title: '团队任务处理',
    sub: '查看任务名称、负责人、截止时间与当前状态；逾期任务优先并红色标记（演示数据）。',
    body: homeTeamTasksHTML(state.taskFilter)
  });
}
function renderTopbar(){
  const meta = PAGE_META[state.page] || PAGE_META.home; const ws = WS[meta.ws];
  if (state.page === 'home'){ document.getElementById('topbar').innerHTML = homeTopbarHTML(); return; }
  const first = { home: 'home', intel: 'topics', chance: 'rd', content: 'plan', review: 'review', value: 'value' }[meta.ws];
  document.getElementById('topbar').innerHTML = `
    <button class="m-menu" type="button" data-act="m-menu" aria-label="打开导航">${icon('menu', 18)}</button>
    <div class="crumb"><b class="cw" data-go="home">引爆台</b><i>/</i><span class="cw" data-go="${first}">${ws.no} ${ws.name}</span><i>/</i><b>${meta.title}</b></div>
    <div class="top-r">
      <span class="sync"><i></i>公开信号已同步 · 12-23 09:40</span>
      <button class="theme-btn" type="button" data-act="theme-open" title="切换德罗心品牌主题色"><i class="theme-dot"></i><span>${THEMES.get(HOME_THEME).name}</span></button>
      <span class="demo">演示数据 · 非真实经营</span>
      <button class="avatar" data-act="open-settings" title="系统设置 / 数据接入状态">${state.role.slice(0, 1)}</button>
    </div>`;
}
function render(){
  if (!PAGE_META[state.page]) state.page = 'home';
  renderSidebar(); renderTopbar();
  const view = document.getElementById('view');
  const isHome = state.page === 'home';
  view.classList.toggle('home-mode', isHome);
  try { view.innerHTML = (RENDER[state.page] || RENDER.home)(); }
  catch (err) { console.error(err); view.innerHTML = `<div class="empty"><b>页面渲染异常</b>${esc(String(err && err.message || err))}</div>`; }
  if (typeof HOME3D !== 'undefined'){
    try { if (isHome && !document.querySelector('#view .empty')) HOME3D.mount(); else HOME3D.dispose(); } catch (e){ console.warn(e); }
  }
  document.title = (PAGE_META[state.page] || {}).title + ' · 德罗心引爆台 V2';
}
function go(page, arg){
  if (page === 'opps') { page = 'topics'; state.poolView = 'board'; }
  if (!PAGE_META[page]) page = 'home';
  closeOverlay();
  if (page === 'signals') state.sigToday = (arguments.length > 1 && arg === 'today');
  if (page === 'topics') state.poolHot = (arguments.length > 1 && arg === 'hot');
  if (page === 'assets') {
    if (arguments.length > 1 && (arg === 'pub' || arg === '已发布')) state.assetF = '已发布';
    else if (arguments.length > 1 && ['all', '草稿', '审核中', '已通过'].indexOf(String(arg)) >= 0) state.assetF = String(arg);
    else state.assetF = 'all';
  }
  if (arguments.length > 1 && arg != null && arg !== '') {
    if (page === 'topic') state.topicId = arg;
    else if (page === 'rd') state.rdId = arg;
    else if (page === 'studio') {
      const cc = content(arg);
      if (cc && cc.status === '已发布') {
        state.contentId = (state.contents.find(x => x.status !== '已发布') || cc).id;
        toast('已发布内容不在生产台直接编辑，请点「新建修订」', 'warn');
      } else state.contentId = arg;
    }
    else if (page === 'review') state.reviewId = arg;
    else if (page === 'retro') state.retroId = arg;
    else if (page === 'plan') { if (state.planKey !== arg) state.plan = null; state.planKey = arg; }
    else if (page === 'research') state.resTab = arg;
    else if (page === 'topics') {
      if (String(arg).indexOf('f:') === 0) { state.poolF = String(arg).slice(2); state.poolView = 'card'; }
      else state.poolView = arg === 'board' ? 'board' : 'card';
    }
  }
  state.page = page;
  if (location.hash !== '#/' + page) history.replaceState(null, '', '#/' + page);
  render();
  const m = document.getElementById('main'); if (m) m.scrollTop = 0;
}

/* ---------------- studio helpers ---------------- */
function archiveVersionReview(c){
  const v = curVer(c); if (!v) return;
  if (v.review) return;
  const sg = signsOf(c);
  if (c.receipt || sg.legal || sg.ops || c.status === '已发布') {
    v.review = { status: c.status, sign: clone(sg), receipt: c.receipt ? clone(c.receipt) : null, no: c.receipt ? c.receipt.no : null, valid: !!(c.receipt && c.receipt.valid) };
  }
}
function markEdited(c){
  let msg = '';
  const v = curVer(c);
  archiveVersionReview(c);
  if (c.status === '已发布') {
    const nv = { v: v.v + 1, title: v.title, body: v.body, tags: v.tags, note: '基于已发布 V' + v.v + ' 新建修订', time: ts() };
    const no = (c.receipt && c.receipt.valid) ? revokeReceipt(c, '基于已发布 V' + v.v + ' 修改并新建草稿 V' + nv.v + '：原回执仅作 V' + v.v + ' 历史凭据') : null;
    c.versions.push(nv); c.cur = nv.v; c.status = '草稿'; c.sign = { legal: null, ops: null };
    msg = '已基于已发布版本新建草稿 V' + nv.v + '；历史发布记录不变' + (no ? '，原回执 ' + no + ' 已失效（仅作 V' + v.v + ' 历史凭据）' : '');
  } else if (c.status === '已通过' || c.status === '审核中') {
    c.status = '草稿'; c.sign = { legal: null, ops: null };
    if (c.receipt && c.receipt.valid) {
      const no = revokeReceipt(c, 'V' + c.receipt.version + ' 内容被修改（标题 / 正文 / 标签 / 封面）');
      msg = '内容已修改：原回执 ' + no + ' 失效，关联排期置「待重审」，需重新提交审核';
    } else {
      msg = '内容已修改：已撤回送审，需重新提交审核';
    }
  }
  return msg;
}
function refreshStudio(c){
  const pc = precheckHTML(c);
  const st = document.getElementById('edStatus'); if (st) st.innerHTML = statusTag(c.status);
  const vv = document.getElementById('edVer'); if (vv) vv.textContent = 'V' + c.cur;
  const pl = document.getElementById('pcheckList'); if (pl) pl.innerHTML = pc.html;
  const sc = document.getElementById('edScore'); if (sc) sc.textContent = pcheckScore(c);
  const lk = document.getElementById('edLock');
  if (lk) {
    const reds = pc.issues.filter(i => i.level === 'red').length;
    lk.textContent = c.status === '已发布' ? '已发布：请点「修订已发布内容」新建草稿；原回执将失效，仅作历史凭据' : (c.status === '审核中' ? '审核中：修改会撤回送审，需重新提交' : (reds ? '还有 ' + reds + ' 项红色问题待处理，改完才可送审' : '预审无红色问题，可提交审核'));
  }
  const sb = document.querySelector('[data-act="submit-review"]');
  if (sb) sb.disabled = !(pc.issues.filter(i => i.level === 'red').length === 0 && c.status !== '审核中' && c.status !== '已发布');
  const vv2 = document.getElementById('edVersions'); if (vv2) vv2.innerHTML = versionRowsHTML(c);
}
function onStudioInput(t){
  const c = content(state.contentId); if (!c) return;
  const msg = markEdited(c);
  const v = curVer(c); v[t.dataset.cf] = t.value;
  refreshStudio(c);
  if (msg) toast(msg, 'warn');
}
function applyFix(c, key){
  const v = curVer(c);
  if (key === 'extreme') {
    v.title = v.title.replace(/最好吃/g, '奶香浓').replace(/最佳/g, '更合适').replace(/最棒/g, '不错').replace(/顶级/g, '优选').replace(/绝对/g, '确实');
    v.body = v.body.replace(/最好吃/g, '奶香浓').replace(/最佳/g, '更合适').replace(/最棒/g, '不错').replace(/顶级/g, '优选').replace(/绝对/g, '确实');
  } else if (key === 'claim') {
    v.title = v.title.replace(/低糖|0\s*蔗糖|零糖|无蔗糖|治愈|养生|减肥/g, '轻盈');
    v.body = v.body.replace(/低糖配方吃多了也不怕/g, '奶油轻盈，入口不腻（配方信息待品牌确认）').replace(/低糖|0\s*蔗糖|零糖|无蔗糖/g, '轻盈奶油').replace(/治愈/g, '被安慰').replace(/养生/g, '日常').replace(/减肥/g, '轻负担');
  }
}
function commitAiVersion(c, draft, opts){
  const o = opts || {};
  if (!c || c.status === '已发布') { toast('已发布内容不能直接覆盖：请先点「修订已发布内容」新建草稿', 'warn'); return null; }
  const msg = markEdited(c);
  const base = curVer(c);
  const nv = clone(base);
  delete nv.review;
  nv.v = base.v + 1;
  nv.title = draft.title != null ? draft.title : base.title;
  nv.body = draft.body != null ? draft.body : base.body;
  nv.tags = draft.tags != null ? draft.tags : base.tags;
  nv.cover = draft.cover != null ? draft.cover : base.cover;
  nv.time = ts();
  nv.request = o.request || 'AI 合规改写';
  nv.scope = o.scope || 'whole';
  nv.summary = o.summary || '替换极限词、移除未挂凭证的功效表述';
  nv.note = o.note || ('AI 修改：' + nv.summary);
  nv.status = '草稿';
  c.versions.push(nv); c.cur = nv.v;
  c.status = '草稿'; c.sign = { legal: null, ops: null };
  render();
  toast('已生成 V' + nv.v + '：' + nv.summary + '；原版本与审核结果保留，新版本需重新送审' + (msg ? '（' + msg + '）' : ''), 'ok');
  return nv;
}
function aiRewrite(c){
  if (!c) return;
  const base = curVer(c);
  const draft = { title: base.title, body: base.body, tags: base.tags, cover: base.cover };
  applyAllFixes(draft);
  commitAiVersion(c, draft, { request: 'AI 预审合规改写', scope: 'whole', summary: '替换极限词、移除未挂凭证的功效表述' });
}
function buildAiDraft(c, instr, scope, sel){
  const base = curVer(c);
  const d = { title: base.title, body: base.body, tags: base.tags, cover: base.cover };
  const t = String(instr || '').trim();
  const sum = [];
  const assets = state.assistAssets || [];
  const hasImg = assets.some(a => a.kind === 'image');
  const nm = (c.sourceLabel || '').split('·').pop().trim() || '这款甜品';
  const want = k => t.indexOf(k) >= 0;
  const any = (...ks) => ks.some(want);
  const applyTo = (s, fn) => {
    if (scope === 'selection' && sel && sel.text && s === base.body && s.indexOf(sel.text) >= 0) {
      return s.replace(sel.text, fn(sel.text));
    }
    return fn(s);
  };
  if (any('标题', '吸引人', '重新写') || scope === 'title') {
    const old = d.title;
    const core = old.split('｜')[0].replace(/（修订）|预售｜.*$/g, '').trim() || nm;
    d.title = any('情绪', '感染力') ? core + '｜下班后的那口甜，替你留着了'
      : (any('送礼', '礼物') ? core + '｜送出去有话说的一份心意'
        : core + '｜冬天里一个具体的理由，先别急着划走');
    sum.push('重写标题，改用具体场景与情绪切入，不含极限词');
  }
  if (any('情绪', '感染力', '开头')) {
    const lead = any('送礼', '礼物') ? '想送一份不踩雷的甜，其实不用想太复杂。'
      : '下班路上天已经暗了，手心里那点温热，刚好把今天收个尾。';
    d.body = applyTo(d.body, s => {
      const parts = s.split('\n\n');
      if (parts[0] && parts[0].indexOf('下班') < 0 && parts[0].indexOf('想送') < 0) { parts.unshift(lead); return parts.join('\n\n'); }
      return lead + '\n' + s;
    });
    sum.push('增强开头情绪感染力，用日常场景替代直白推销');
  }
  if (any('广告感', '自然', '不像广告', '口语')) {
    d.body = applyTo(d.body, s => s.replace(/预售开启|限时开订|先订先得|立即下单|不容错过/g, '这次准备了')
      .replace(/评论区留「预售」，确认后回复你/g, '想了解的话，评论区说一声就好'));
    sum.push('弱化叫卖句，改为自然口吻');
  }
  if (any('卖点', '产品优势')) {
    const fact = (state.planAssets || []).filter(a => a.type === 'fact').map(a => a.note || a.text || a.name).join('；');
    const cd = state.cards.find(x => (c.sourceLabel || '').indexOf(x.id) >= 0);
    const bullet = fact ? '已确认产品信息：' + fact + '（以品牌确认为准）'
      : (cd ? '已确认产品信息：' + cd.spec + '，预售价 ¥' + cd.price + '，预售期 ' + cd.period + '；到手日以品牌确认为准。' : '产品信息以品牌确认为准（价格、规格、门店与库存待确认）。');
    d.body = applyTo(d.body, s => s + '\n\n' + bullet);
    sum.push('补充可核对的产品卖点，并标注事实来源 / 待确认边界');
  }
  if (any('结构', '分段')) {
    d.body = applyTo(d.body, s => {
      const lines = s.split('\n').filter(x => x.trim());
      if (lines.length < 3) return s;
      return [lines[0], '', '01 ' + (lines[1] || ''), '02 ' + (lines[2] || ''), '', lines.slice(3).join('\n')].filter((x, i, arr) => !(x === '' && arr[i - 1] === '')).join('\n');
    });
    sum.push('优化正文结构为「结论 + 分点依据 + 互动」');
  }
  if (any('缩短', '精简', '保留原意')) {
    d.body = applyTo(d.body, s => {
      const ps = s.split('\n\n').filter(x => x.trim());
      if (ps.length <= 2) return s.split('\n').slice(0, 3).join('\n') + (s.indexOf('以品牌确认为准') >= 0 ? '\n\n价格与门店信息以品牌确认为准。' : '');
      return [ps[0], ps[ps.length - 1]].join('\n\n');
    });
    sum.push('保留原意与事实标注，缩短正文篇幅');
  }
  if (any('夸大', '功效', '不要夸大', '极限词')) {
    applyAllFixes(d);
    sum.push('移除未证实功效宣称与绝对化表述');
  }
  if (any('标签') || scope === 'tags') {
    const tags = Array.from(new Set(String(d.tags || '').split(/\s+/).filter(Boolean)));
    if (!tags.some(x => x.indexOf('#德罗心') >= 0)) tags.push('#德罗心');
    if (!tags.some(x => x.indexOf('#杭州甜品') >= 0)) tags.push('#杭州甜品');
    d.tags = tags.slice(0, 6).join(' ');
    sum.push('优化标签组合，去重并补充品牌与同城标签');
  }
  if (any('封面', '图片', '参考新上传') || scope === 'cover') {
    d.cover = (Number(d.cover || 0) + 1) % 3;
    sum.push(hasImg ? '参考新上传图片调整封面方向（仅借风格 / 构图，不自动认定为产品实拍）' : '调整封面版式示意');
  }
  if (scope === 'selection' && sel && sel.text) {
    let one = sel.text;
    if (any('情绪', '感染力')) one = '把这一刻的温柔留住：' + one;
    else if (any('广告感', '自然')) one = one.replace(/预售开启|限时|先订先得/g, '这次准备了');
    else if (any('缩短', '精简')) one = one.split(/[。！？]/).filter(Boolean).slice(0, 1).join('。') + '。';
    else one = one.replace(/最好吃|最佳|绝对/g, '很合适');
    d.body = base.body.replace(sel.text, one);
    sum.push('仅修改正文选中段落，其余内容保持不变');
  }
  applyAllFixes(d);
  if (base.body.indexOf('以品牌确认为准') >= 0 && d.body.indexOf('以品牌确认为准') < 0 && d.body.indexOf('待品牌确认') < 0) d.body += '\n\n价格、规格与门店信息以品牌确认为准（待品牌确认）。';
  if (!sum.length) sum.push('按你的意见做轻量润色，保留原有事实与红线边界');
  return { ...d, summary: sum.join('；') };
}
function openAiPreview(c, d){
  state.assistDraft = { contentId: c.id, baseV: c.cur, ...d };
  const row = (k, oldV, newV) => oldV === newV ? '' : '<div class="diff-row"><b>' + k + '</b><div class="diff-cols"><div class="diff-old"><span>原 V' + c.cur + '</span><p>' + esc(oldV) + '</p></div><div class="diff-new"><span>预览 V' + (c.cur + 1) + '</span><p>' + esc(newV) + '</p></div></div></div>';
  const base = curVer(c);
  const diffs = row('标题', base.title, d.title) + row('正文', base.body, d.body) + row('标签', base.tags, d.tags) + row('封面', COVER_NAMES[base.cover] || '—', COVER_NAMES[d.cover] || '—');
  openModal({
    cap: 'AI CHANGE PREVIEW', title: '修改预览 · V' + c.cur + ' → V' + (c.cur + 1), wide: true,
    sub: '先预览，不自动覆盖当前内容；采用后生成新版本，原版本与审核结果保留，新版本需重新送审。',
    body: '<div class="assist-summary"><span class="tag blue">' + esc(ASSIST_SCOPE_NAME[state.assistScope] || '整篇内容') + '</span><span>' + esc(d.request || '未填写具体意见') + '</span></div>'
      + '<div class="note" style="margin:9px 0">' + icon('spark', 13) + '<div><b>AI 修改摘要：</b>' + esc(d.summary) + '</div></div>'
      + (diffs || '<div class="small muted">本次未产生文本差异，可补充更具体的修改意见。</div>'),
    footer: '<button class="btn ghost" data-act="assist-discard">放弃</button><button class="btn ghost" data-act="assist-continue">继续修改</button><button class="btn primary" data-act="assist-adopt">采用为新版本</button>'
  });
}
function addPoolFromSample(s){
  let p = state.pool.find(x => x.title === s.pool || x.from.indexOf(s.author) >= 0);
  if (p) return { p, existed: true };
  p = { id: 'TP-' + String(state.seq.tp++).padStart(2, '0'), title: s.pool, from: '爆款样本 ' + s.id + ' · ' + s.author, status: '待策划' };
  state.pool.unshift(p);
  return { p, existed: false };
}

/* ---------------- actions ---------------- */
const ACTS = {
  'close-overlay': () => closeOverlay(),
  'm-menu': () => {
    const l = document.getElementById('layer');
    l.innerHTML = '<div class="mask" data-act="close-overlay"></div><aside class="drawer mnav" role="dialog" aria-modal="true">' + mobileNavHTML() + '</aside>';
  },
  'theme-open': () => {
    const cur = HOME_THEME;
    openModal({
      cap: 'DELORSIM COLOUR SYSTEM · V1.0', title: '主题色 · 德罗心品牌四套配方',
      sub: '同一套品牌色阶，按场景切换配方；红=红线、绿=通过、蜂蜜=等待的语义不变。',
      body: '<div class="theme-list">' + THEMES.order.map(id => {
        const t = THEMES.get(id);
        return '<button type="button" class="theme-opt' + (cur === id ? ' on' : '') + '" data-act="theme-set" data-arg="' + id + '">'
          + '<div class="to-h"><span class="to-sw">' + t.swatches.map(c => '<i style="background:' + c + '"></i>').join('') + '</span>'
          + '<b>' + t.name + '</b><span class="to-usage">' + t.usage + '</span></div>'
          + '<div class="to-en">' + t.en + '</div><p>' + t.desc + '</p>'
          + (cur === id ? '<span class="to-check">✓ 当前使用</span>' : '') + '</button>';
      }).join('') + '</div>'
        + '<div class="note" style="margin-top:11px">' + icon('info', 13) + '<div>配色来源：《德罗心品牌色系 v1.0》四套官方配方（Recipe 01–04）。选择会同步到全部 13 个页面与首页 3D 感知星图，并记住上次选择。</div></div>',
      footer: '<span class="small muted">品牌色系 v1.0 · 60/30/10</span><span class="sp" style="flex:1"></span><button class="btn primary" data-act="close-overlay">完成</button>'
    });
  },
  'theme-set': (el, arg) => {
    const t = applyTheme(arg);
    state.theme = t.id;
    closeOverlay(); render();
    toast('已切换主题「' + t.name + '」· ' + t.usage + '（品牌色系 v1.0）', 'ok');
  },
  'modal-bg': (el, arg, e) => { if (e && e.target === el) closeOverlay(); },
  'toast': (el, arg) => toast(esc(arg || '已处理（示例）'), 'ok'),
  'role-set': (el, arg) => {
    state.role = arg; render();
    const mnav = document.querySelector('.mnav');
    if (mnav) mnav.innerHTML = mobileNavHTML();
    toast('已切换为「' + arg + '」视角（演示）：' + ROLE_HINT[arg], 'ok');
  },
  /* --- 首页（AI 市场指挥中心） --- */
  'home-status': () => {
    if (typeof HOME3D !== 'undefined' && HOME3D.mode === 'fallback'){ toast('当前环境 WebGL 不可用：已显示静态降级星图，节点仍可悬停与点击', 'warn'); return; }
    state.aiPaused = !state.aiPaused;
    if (typeof HOME3D !== 'undefined') HOME3D.setPaused(state.aiPaused);
    else { const pill = document.querySelector('.ht-status'); if (pill){ pill.classList.toggle('pause', state.aiPaused); const tx = pill.querySelector('span'); if (tx) tx.textContent = state.aiPaused ? 'AI 感知已暂停' : 'AI 感知运行中'; } }
    toast(state.aiPaused ? '已暂停星图动态（AI 感知待命）；节点仍可拖动查看' : '已恢复星图动态（AI 感知运行中）', state.aiPaused ? 'warn' : 'ok');
  },
  'home-bell': () => {
    const tasks = homeTasks();
    openDrawer({
      cap: 'MESSAGES · 待处理提醒', title: '消息与提醒', sub: tasks.length ? ('共 ' + tasks.length + ' 项待处理 · 点击任一条进入对应页面') : '当前没有待处理提醒',
      body: homeTaskListHTML() + '<div class="note" style="margin-top:12px">' + icon('info', 13) + '<div><b>提醒口径：</b>只汇总当前演示状态下的真实待办（待认领 / 待分流 / 待拍板 / 红项草稿 / 待双签 / 待人工发布 / 待重审），不推送虚构消息。</div></div>'
    });
  },
  'home-user': () => {
    openModal({
      cap: 'PROFILE · 个人与角色', title: '书航 · 当前视角「' + state.role + '」', sub: '演示角色决定可以执行的动作；真实系统按账号权限分配。',
      body: '<div class="profile-roles">' + ['运营', '产品经理', '法务'].map(r => '<button type="button" class="profile-role' + (state.role === r ? ' on' : '') + '" data-act="home-role" data-arg="' + r + '"><b>' + r + '</b><small>' + ROLE_HINT[r] + '</small></button>').join('') + '</div>'
        + '<div class="note" style="margin-top:11px">' + icon('info', 13) + '<div>角色互斥：运营与法务不可互签；只有产品经理可以拍板立项 / 搁置。切换后首页会按新角色提示当前可拍板的研发事项。</div></div>',
      footer: '<button class="btn ghost" data-act="open-settings">' + icon('settings', 13) + ' 系统设置与数据接入</button><span class="sp" style="flex:1"></span><button class="btn primary" data-act="close-overlay">完成</button>'
    });
  },
  'home-role': (el, arg) => {
    state.role = arg; closeOverlay(); render();
    toast('已切换为「' + arg + '」视角（演示）：' + ROLE_HINT[arg], 'ok');
  },
  'home-kpi': (el, arg) => {
    if (arg === 'signal' || arg === 'trends') { go('signals', 'today'); toast('已定位「市场情报与爆点 · 信号池」今日新增信号', 'ok'); return; }
    if (arg === 'trend' || arg === 'topics') { go('topics', 'hot'); toast('已自动定位 AI 发现的热门趋势（含来源与分析依据）', 'ok'); return; }
    if (arg === 'published' || arg === 'opps') { go('assets', 'pub'); toast('已进入内容资产并筛选「已发布」笔记', 'ok'); return; }
    if (arg === 'task' || arg === 'tasks'){ openTeamTasksDrawer('all'); return; }
  },
  'home-kpi-retry': () => { state.homeKpiMode = 'ready'; render(); toast('四张指标卡片已重新加载（演示数据）', 'ok'); },
  'pool-hot': () => { state.poolHot = !state.poolHot; state.poolView = 'card'; render(); },
  'sig-today': () => { state.sigToday = !state.sigToday; render(); },
  'asset-filter': (el, arg) => { state.assetF = arg || 'all'; render(); },
  'task-filter': (el, arg) => { state.taskFilter = arg || 'all'; openTeamTasksDrawer(state.taskFilter); },
  'team-task-go': (el, arg) => {
    const tc = computeHomeKpis(new Date(), state).cards.find(c => c.key === 'task');
    const t = (tc.list || []).find(x => x.id === arg); if (!t) return;
    go(t.goPage, t.goArg || null);
    toast('正在处理任务：' + t.title, 'ok');
  },
  'pub-record': (el, arg) => {
    const p = (computeHomeKpis(new Date(), state).publishedList || []).find(x => x.contentId === arg); if (!p) return;
    openModal({
      cap: 'PUBLISH RECORD', title: '发布记录 · ' + p.contentId,
      sub: '仅平台确认发布成功的笔记计入「已发布内容」指标（演示数据）。',
      body: '<div class="plan-kv">'
        + '<div class="prow"><b>笔记标题</b><span>' + esc(p.title) + '</span></div>'
        + '<div class="prow"><b>发布账号</b><span>' + esc(p.account) + '</span></div>'
        + '<div class="prow"><b>发布时间</b><span>' + kpiFmtDT(p.publishedAt) + '</span></div>'
        + '<div class="prow"><b>平台状态</b><span>平台确认发布成功 · 已发布</span></div>'
        + '<div class="prow"><b>操作人</b><span>' + esc(p.operator || '—') + '</span></div>'
        + '<div class="prow"><b>审核回执</b><span>' + esc(p.receipt || '历史归档凭据') + '</span></div>'
        + (p.link ? '<div class="prow"><b>笔记链接</b><span class="mono small">' + esc(p.link) + '</span></div>' : '')
        + '</div>',
      footer: '<button class="btn primary" data-act="close-overlay">知道了</button>'
    });
  },
  'home-stage': (el, arg) => {
    const st = homeStageCounts()[+arg]; if (!st) return;
    go(st.go, st.arg);
  },
  'home-range': (el, arg) => {
    const n = +arg === 30 ? 30 : (+arg === 14 ? 14 : 7);
    state.homeRange = String(n); state.homeTrendPick = 0;
    const box = document.getElementById('homeTrendCard'); if (box) box.innerHTML = homeTrendCardHTML();
  },
  'home-trend-pick': (el, arg) => {
    const n = +(state.homeRange || 7); const i = +arg;
    if (isNaN(i) || i < 0 || i >= n) return;
    state.homeTrendPick = i;
    const box = document.getElementById('homeTrendCard'); if (box) box.innerHTML = homeTrendCardHTML();
  },
  'home-keydate': (el, arg) => {
    const n = +(state.homeRange || 7); const i = homeDateLabels(n).indexOf(arg);
    if (i < 0) return;
    state.homeTrendPick = i;
    const box = document.getElementById('homeTrendCard'); if (box) box.innerHTML = homeTrendCardHTML();
  },
  'open-settings': () => {
    openModal({
      cap: 'WORKSPACE SETTINGS', title: '系统设置', sub: '演示角色、数据接入状态与重置。所有数据均为演示样本，不代表德罗心真实经营情况。', wide: true,
      body: `<div class="drawer-sec" style="margin-top:0"><h4>演示角色与权限</h4>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>角色</th><th>能做什么</th><th>限制</th></tr></thead><tbody>
          <tr><td class="main-c">运营</td><td>认领爆点、四路分流、写策划与内容、提交审核、运营签字、排期、登记发布、复盘</td><td>不能拍板立项 / 搁置</td></tr>
          <tr><td class="main-c">产品经理</td><td>在研发评估拍板立项或搁置、填写预售卡六项</td><td>不能签法务字、不能登记发布</td></tr>
          <tr><td class="main-c">法务</td><td>对当前版本做法务签字</td><td>不能拍板、不能分流与发布</td></tr>
        </tbody></table></div>
        <p style="margin-top:7px;font-size:11px;color:var(--sub);line-height:1.6">同一人可切换角色演示；签字绑定具体版本。两份签字齐全才生成回执；AI 预审只给建议，不进签字链。</p></div>
        <div class="drawer-sec"><h4>品牌数据接入状态</h4>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>数据</th><th>状态</th><th>系统表现</th></tr></thead><tbody>
          ${[['品牌 SKU 与规格库', '待接入', '涉及 SKU / 规格的判断显示「待品牌确认」'], ['门店库存与在售', '待接入', '不判断「有没有货」'], ['供应链产能', '待接入', '不承诺可接单量'], ['真实订单与销售', '待接入', '商业增量全部「待测算」'], ['成本与毛利', '待接入', '不显示 ROI、不估算毛利'], ['门店地址与营业时间', '待品牌确认', '内容里只写「以品牌确认为准」']].map(r => `<tr><td class="main-c">${r[0]}</td><td>${tag(r[1], 'honey')}</td><td>${r[2]}</td></tr>`).join('')}
        </tbody></table></div>
        <p style="margin-top:7px;font-size:11px;color:var(--sub);line-height:1.6">一期只分析公开市场信息与人工提供的公开样本；AI 不生成未确认的品牌经营结论。</p></div>
        <div class="note" style="margin-top:10px">${icon('info', 13)}<div><b>演示说明：</b>本原型为单 HTML 文件，无后端；刷新页面会回到初始演示数据。可按首页「AI 今日行动建议」一路点击，走通：信号 → 爆点 → 评估 → 认领 → 分流 → 策划 → 内容 → 审核 → 排期 → 人工发布 → 效果 → 复盘。</div></div>`,
      footer: `<button class="btn ghost" data-act="reset-demo">${icon('refresh', 13)} 重置演示数据</button><span class="sp" style="flex:1"></span><button class="btn primary" data-act="close-overlay">关闭</button>`
    });
  },
  'reset-demo': () => { closeOverlay(); state = initialState(); state.topicId = null; location.hash = ''; go('home'); toast('演示数据已重置', 'ok'); },

  /* --- 爆点池 / 信号池 --- */
  'pool-filter': (el, arg) => { state.poolF = arg; state.poolHot = false; render(); },
  'pool-view': (el, arg) => { state.poolView = arg === 'board' ? 'board' : 'card'; render(); },
  'sig-filter': (el, arg) => { state.sigSrc = arg; state.sigToday = false; render(); },
  'res-tab': (el, arg) => { state.resTab = arg; render(); },
  'vtab': (el, arg) => { state.vtab = arg; render(); },
  'topic-claim': (el, arg) => {
    const t = state.topics.find(x => x.id === arg); if (!t || t.status !== '待认领') return;
    t.owner = '书航'; t.status = '待分流';
    t.logs.unshift({ t: ts(), who: '运营 · 书航', txt: '认领爆点' });
    const picked = state.pickRoute[t.id];
    render();
    toast(picked ? '已认领；已预选 ' + picked + ' 路，点「确认分流」记录' : '已认领，下一步选择分流路径（A / B / C / D）', 'ok');
  },
  'topic-ignore': (el, arg) => {
    const t = state.topics.find(x => x.id === arg); if (!t) return;
    if (t.status === '已忽略') { toast('该爆点已忽略'); return; }
    openModal({
      cap: 'IGNORE TOPIC', title: '忽略爆点 · ' + esc(t.title), sub: '忽略后不进入管线，但记录原因，后续可追溯。', wide: false,
      body: `<div class="note" style="margin-bottom:11px">${icon('info', 13)}<div>证据会保留在池中；忽略不会删除任何信号。窗口与热度变化时，如重新关注可由运营改道恢复（演示中重置即可）。</div></div>
        <div class="field"><label>忽略原因<em>*</em></label><textarea class="inp" id="ignoreReason" placeholder="例如：窗口太短，本周没有承接计划；或证据仅来自单一竞品，先观察。"></textarea><div class="errmsg" id="ignoreErr">请填写忽略原因。</div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="topic-ignore-submit" data-arg="${t.id}">确认忽略</button>`
    });
  },
  'topic-ignore-submit': (el, arg) => {
    const t = state.topics.find(x => x.id === arg); const inp = document.getElementById('ignoreReason'); const reason = (inp ? inp.value : '').trim();
    if (!reason) { const e = document.getElementById('ignoreErr'); if (e) e.classList.add('on'); if (inp) inp.classList.add('err'); return; }
    t.status = '已忽略'; if (!t.owner) t.owner = '书航';
    t.logs.unshift({ t: ts(), who: '运营 · 书航', txt: '忽略爆点；原因：' + esc(reason) });
    closeOverlay(); render(); toast('已忽略该爆点，并记录原因', 'ok');
  },
  'pick-route': (el, arg) => {
    const p = String(arg || '').split('|'); const t = state.topics.find(x => x.id === p[0]); if (!t) return;
    if (t.status === '已忽略') { toast('已忽略的爆点不可分流', 'warn'); return; }
    state.pickRoute[t.id] = p[1]; render();
  },
  'route-confirm': (el, arg) => {
    const t = state.topics.find(x => x.id === arg); if (!t) return;
    const route = state.pickRoute[t.id];
    if (t.status === '待认领') { toast('请先认领爆点，再确认分流', 'warn'); return; }
    if (!route) { toast('请先点选一条分流路径', 'warn'); return; }
    if (t.route === route) { toast('当前已是该路径；如需调整请改选另一条', 'warn'); return; }
    const prev = t.route, changed = !!prev && prev !== route, deviation = route !== t.sug;
    const need = changed || deviation;
    const notes = {
      A: 'A 路记录的是「走现货快线」的意向；SKU、库存与产能须由品牌确认后才能执行，系统不承诺现在可接。',
      B: 'B 路走线下：登记分流结果与供应链处理备注即可，一期不设独立页面。',
      C: '确认后这条推荐进入研发评估，由产品经理拍板立项或搁置；系统不定价、不定产能。',
      D: 'D 路先观察：记录原因，窗口或热度变化时到期提醒复查。'
    };
    openModal({
      cap: 'ROUTE CONFIRMATION', title: (changed ? '改道为 ' : '确认分流 · ') + route + ' · ' + ROUTES[route].name,
      sub: changed ? '原路径与改道原因都会写入处理记录；下游按新路径流转。' : '确认后写入分流记录，并按路径进入下一步。', wide: true,
      body: `<div class="grid3" style="margin-bottom:11px">
          <div class="kv"><small>AI 建议</small><b>${t.sug} · ${ROUTES[t.sug].name}</b></div>
          <div class="kv"><small>本次确认</small><b style="color:${deviation ? 'var(--honey-deep)' : 'var(--blue-deep)'}">${route} · ${ROUTES[route].name}${deviation ? '（改道）' : '（与建议一致）'}</b></div>
          <div class="kv"><small>窗口</small><b>${esc(t.window)} · 余 ${t.remain} 天</b></div>
        </div>
        <div class="note ${route === 'A' ? 'warn' : 'blue'}" style="margin-bottom:11px">${icon('info', 13)}<div>${notes[route]}</div></div>
        <div class="field"><label>分流依据 / ${changed ? '改道原因' : '确认说明'} ${need ? '<em>*</em>' : ''}</label>
          <textarea class="inp" id="routeReason" placeholder="${need ? '请写明：看到了什么、为什么走这条路' : '可补充你的判断依据'}">${need ? '' : esc('按 AI 建议分流；品牌 SKU、库存与产能待确认后再执行。')}</textarea>
          <div class="hint">${changed ? '原路径 ' + prev + ' · ' + ROUTES[prev].name + ' 会保留在处理记录里。' : 'AI 建议仅供参考，最终由运营确认并负责。'}</div>
          <div class="errmsg" id="routeErr">改道或偏离 AI 建议时，请填写原因。</div>
        </div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="route-submit" data-arg="${t.id}|${route}">${changed ? '确认改道' : '确认分流'}</button>`
    });
  },
  'route-submit': (el, arg) => {
    const p = String(arg || '').split('|'); const t = state.topics.find(x => x.id === p[0]); const route = p[1]; if (!t) return;
    const prev = t.route, changed = !!prev && prev !== route, deviation = route !== t.sug;
    const ta = document.getElementById('routeReason'); const reason = (ta ? ta.value : '').trim();
    if ((changed || deviation) && !reason) { const e = document.getElementById('routeErr'); if (e) e.classList.add('on'); if (ta) ta.classList.add('err'); return; }
    applyRoute(t, route, reason || '按 AI 建议分流；品牌内部信息待确认。');
    closeOverlay(); render();
    toast(changed ? '已改道为 ' + route + ' · ' + ROUTES[route].name + '，原建议保留' : '已确认分流 ' + route + ' · ' + ROUTES[route].name, 'ok');
  },

  /* --- 研发评估 --- */
  'rd-select': (el, arg) => { state.rdId = arg; render(); },
  'rd-jump': (el, arg) => {
    const t = state.topics.find(x => x.id === arg); if (!t) return;
    const r = state.rd.find(x => x.topicId === t.id);
    if (r) { state.rdId = r.id; go('rd'); } else { const c = state.cards.find(x => x.topicId === t.id); if (c) { state.planKey = 'card:' + c.id; state.plan = null; go('plan'); } }
  },
  'plan-card': (el, arg) => { const c = card(arg); if (!c) { toast('还没有对应的预售卡', 'warn'); return; } state.planKey = 'card:' + c.id; state.plan = null; go('plan'); },
  'rd-approve-open': (el, arg) => {
    const r = state.rd.find(x => x.id === arg); if (!r) return;
    if (state.role !== '产品经理') { toast('仅产品经理可拍板：请先在左下角切换为「产品经理」', 'warn'); return; }
    const d = r.draft, labels = { name: '品名', flavor: '口味', spec: '规格', price: '定价', batch: '首批量', period: '预售期' };
    const missing = ['name','flavor','spec','price','batch','period'].filter(k => !String(d[k] || '').trim());
    const err = document.getElementById('rdErr');
    if (missing.length) {
      if (err) err.classList.add('on');
      const first = document.querySelector('[data-rd-field="' + missing[0] + '"]'); if (first) first.focus();
      toast('六项缺一不可：还缺 ' + missing.map(k => labels[k]).join('、'), 'warn'); return;
    }
    openModal({
      cap: 'R&D DECISION · 产品经理拍板', title: '立项并生成预售卡 · ' + esc(r.name), sub: '确认后生成预售卡号，锁定预售价、预售期与到手日状态；到手日保持「待品牌确认」。', wide: true,
      body: `<div class="grid3" style="margin-bottom:11px">
          <div class="kv"><small>品名</small><b>${esc(d.name)}</b></div>
          <div class="kv"><small>口味</small><b>${esc(d.flavor)}</b></div>
          <div class="kv"><small>规格</small><b>${esc(d.spec)}</b></div>
          <div class="kv"><small>定价</small><b class="mono">¥${esc(d.price)}</b></div>
          <div class="kv"><small>首批量</small><b class="mono">${esc(d.batch)}</b></div>
          <div class="kv"><small>预售期</small><b>${esc(d.period)}</b></div>
        </div>
        <div class="ps-lock">${icon('lock', 13)} 到手日（品牌确认）<b>待品牌确认 · 不可手填</b></div>
        <div class="note" style="margin-top:11px">${icon('info', 13)}<div>立项后：① 生成预售卡 <b>PS-1223-00${state.seq.ps}</b>；② 该爆点进入「已立项」；③ 下游策划与内容可读取预售价、预售期，到手日一律显示待品牌确认。</div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">返回修改</button><button class="btn primary" data-act="rd-approve-submit" data-arg="${r.id}">确认立项并生成预售卡</button>`
    });
  },
  'rd-approve-submit': (el, arg) => {
    if (state.role !== '产品经理') { toast('仅产品经理可拍板', 'warn'); return; }
    const r = state.rd.find(x => x.id === arg); if (!r || r.status !== '待拍板') { toast('该方向已处理', 'warn'); return; }
    const d = r.draft;
    if (['name','flavor','spec','price','batch','period'].some(k => !String(d[k] || '').trim())) { toast('六项缺一不可，请补齐', 'warn'); closeOverlay(); render(); return; }
    const id = 'PS-1223-00' + state.seq.ps; state.seq.ps++;
    const c = { id, topicId: r.topicId, name: d.name.trim(), flavor: d.flavor.trim(), spec: d.spec.trim(), price: String(d.price).replace(/[¥￥\s]/g, ''), batch: String(d.batch).replace(/[^\d]/g, ''), period: d.period.trim(), arrive: '待品牌确认', status: '已立项', by: '产品经理', time: ts() };
    state.cards.unshift(c); r.status = '已立项'; r.card = id; r.time = ts(); r.reason = null; state.rdId = r.id;
    const t = state.topics.find(x => x.id === r.topicId);
    if (t) { t.status = '已立项'; t.logs.unshift({ t: ts(), who: '产品经理', txt: '拍板立项，生成预售卡 <b>' + id + '</b>；到手日保持「待品牌确认」' }); }
    closeOverlay(); render(); toast('已立项：预售卡 ' + id + ' 已生成；到手日保持「待品牌确认」', 'ok');
  },
  'rd-shelve-open': (el, arg) => {
    const r = state.rd.find(x => x.id === arg); if (!r) return;
    if (state.role !== '产品经理') { toast('仅产品经理可决定搁置：请先切换为「产品经理」', 'warn'); return; }
    openModal({
      cap: 'R&D DECISION · 暂不立项', title: '搁置 · ' + esc(r.name), sub: '搁置进入备选池：保留方向与原因，窗口或热度变化时可重新评估。',
      body: `<div class="field"><label>搁置原因<em>*</em></label><textarea class="inp" id="shelveReason" placeholder="例如：首批量与产能需供应链确认；卖点缺少检测报告，暂不立项。"></textarea><div class="errmsg" id="shelveErr">请填写搁置原因。</div></div>
        <div class="note" style="margin-top:10px">${icon('info', 13)}<div>搁置不等于淘汰：不生成预售卡、不触发下游内容；原因写入记录，后续可重新评估。</div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="rd-shelve-submit" data-arg="${r.id}">确认搁置</button>`
    });
  },
  'rd-shelve-submit': (el, arg) => {
    const r = state.rd.find(x => x.id === arg); if (!r) return;
    if (state.role !== '产品经理') { toast('仅产品经理可搁置', 'warn'); return; }
    const ta = document.getElementById('shelveReason'); const reason = (ta ? ta.value : '').trim();
    if (!reason) { const e = document.getElementById('shelveErr'); if (e) e.classList.add('on'); if (ta) ta.classList.add('err'); return; }
    r.status = '已搁置'; r.reason = reason; r.time = ts();
    const t = state.topics.find(x => x.id === r.topicId);
    if (t) { t.status = '已搁置'; t.logs.unshift({ t: ts(), who: '产品经理', txt: '搁置研发评估；原因：' + esc(reason) }); }
    closeOverlay(); render(); toast('已搁置并记录原因；方向保留在备选池', 'ok');
  },

  /* --- 素材弹窗公共组件 --- */
  'asset-type': (el, arg) => {
    const d = state.assetDraft; if (!d) return;
    const m = ASSET_TYPE_META[arg] || ASSET_TYPE_META.ref;
    d.type = arg; d.cat = m.cats[0];
    const hidden = document.getElementById('assetType'); if (hidden) hidden.value = arg;
    document.querySelectorAll('#assetTypePicker .type-opt').forEach(b => {
      const on = b.dataset.arg === arg;
      b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
    });
    const sel = document.getElementById('assetCat'); if (sel) sel.value = d.cat;
    const slot = document.getElementById('assetGuardSlot'); if (slot) slot.innerHTML = assetGuardHTML(arg);
  },
  'asset-drop': (el, arg, e) => {
    if (e && e.target && e.target.id === 'assetFile') return;
    const inp = document.getElementById('assetFile'); if (inp) inp.click();
  },
  'asset-file-del': (el, arg) => {
    const d = state.assetDraft; if (!d) return;
    d.files.splice(Number(arg), 1); renderAssetFiles();
  },
  'asset-file-clear': () => {
    const d = state.assetDraft; if (!d) return;
    d.files = []; renderAssetFiles();
  },

  /* --- 策划：输入与参考素材 --- */
  'plan-asset-open': (el, arg) => {
    const mode = arg === 'file' ? 'file' : 'text';
    const type = mode === 'file' ? 'ref' : 'idea';
    state.assetDraft = { mode, type, cat: ASSET_TYPE_META[type].cats[0], files: [] };
    openModal({
      cap: 'PLAN INPUT', title: mode === 'file' ? '上传产品图片 / 参考文件' : '添加产品资料 / 参考链接',
      sub: '先标记素材类型，再选择分类；只有「品牌事实资料」可作为产品事实来源，竞品图片与参考素材不会识别为德罗心真实产品。',
      body: assetPickerHTML(mode),
      footer: '<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="plan-asset-add" data-arg="' + arg + '">确认添加</button>'
    });
  },
  'plan-asset-add': (el, arg) => {
    const isFile = arg === 'file';
    const type = ((document.getElementById('assetType') || {}).value) || (state.assetDraft && state.assetDraft.type) || 'ref';
    const cat = ((document.getElementById('assetCat') || {}).value) || (state.assetDraft && state.assetDraft.cat) || '参考笔记';
    const add = items => {
      items.forEach(it => state.planAssets.push({ id: 'A-' + String(state.seq.asset++).padStart(2, '0'), type, cat, ...it, time: ts() }));
      state.assetDraft = { mode: isFile ? 'file' : 'text', type, cat, files: [] };
      closeOverlay(); render();
      toast('已添加 ' + items.length + ' 份「' + ASSET_TYPES[type] + '」素材；类型与事实边界已标记', 'ok');
    };
    if (isFile) {
      const files = (state.assetDraft && state.assetDraft.files) || [];
      if (!files.length) { toast('请先选择图片或文件', 'warn'); return; }
      Promise.all(assetDraftItems()).then(add);
    } else {
      const name = ((document.getElementById('assetName') || {}).value || '').trim();
      const note = ((document.getElementById('assetNote') || {}).value || '').trim();
      if (!name) { toast('请填写素材名称', 'warn'); return; }
      const isLink = /^https?:\/\//i.test(note);
      add([{ name, kind: isLink ? 'link' : 'text', text: note, src: '' }]);
    }
  },
  'plan-asset-preview': (el, arg) => {
    const a = (state.planAssets || []).find(x => x.id === arg); if (!a) return;
    const guard = a.type === 'fact' ? '<b>事实归属：</b>已标记为品牌事实资料，可作为产品卖点的事实来源。'
      : (a.type === 'ref' ? '<b>事实边界：</b>参考素材仅作表达与构图参考，<b>不会自动识别为德罗心真实产品</b>，也不进入产品事实。'
        : '<b>事实边界：</b>' + ASSET_TYPES[a.type] + '，仅用于理解意图与风格，不自动成为产品事实。');
    openModal({
      cap: 'ASSET PREVIEW', title: esc(a.name), sub: ASSET_TYPES[a.type] + ' · ' + a.cat + ' · ' + esc(a.time || ''),
      body: (a.kind === 'image' && a.src ? '<div class="asset-preview-img"><img src="' + a.src + '" alt="' + esc(a.name) + '"></div>'
        : '<div class="note" style="margin-bottom:10px">' + icon(a.kind === 'link' ? 'link' : 'file', 13) + '<div><b>' + (a.kind === 'link' ? '参考链接 / 资料' : '资料内容') + '：</b>' + esc(a.text || '（无文本内容）') + '</div></div>')
        + '<div class="note warn">' + icon('alert', 13) + '<div>' + guard + '</div></div>',
      footer: '<button class="btn ghost" data-act="close-overlay">关闭</button>'
    });
  },
  'plan-asset-del': (el, arg) => {
    state.planAssets = (state.planAssets || []).filter(x => x.id !== arg);
    render(); toast('已删除素材（不影响已生成的策划方案；可重新生成）', 'ok');
  },

  /* --- 策划：协同生成与人工确认 --- */
  'plan-seed': (el, arg) => { state.planKey = arg; state.plan = null; render(); },
  'plan-gen': () => {
    const seeds = planSeeds(); const seed = seeds.find(s => s.key === state.planKey) || seeds[0]; if (!seed) { toast('请先选择来源', 'warn'); return; }
    const sel = document.querySelector('[data-sel="plan-goal"]'); const goal = sel ? sel.value : (state.planGoal || '预售转化');
    state.planGoal = goal;
    const pl = buildPlan(seed, goal, { brief: state.planBrief });
    state.plan = { key: seed.key, goal, rev: 1, confirmed: false, confirmedAt: null, plan: pl, history: [{ rev: 1, time: ts(), brief: state.planBrief || '', feedback: '', status: 'AI 生成 · 待人工确认' }] };
    render(); toast('AI 已结合来源与你的输入生成策划方案（10 项输出 + 3 个角度）；请人工确认后再进生产', 'ok');
  },
  'plan-revise': () => {
    if (!state.plan) { toast('请先生成策划方案', 'warn'); return; }
    const ta = document.querySelector('[data-plan-input="feedback"]');
    const fb = (ta ? ta.value : (state.planFeedback || '')).trim();
    state.planFeedback = fb;
    if (!fb) { toast('请先填写针对方案的修改意见', 'warn'); return; }
    const seeds = planSeeds(); const seed = seeds.find(s => s.key === state.plan.key); if (!seed) return;
    const rev = (state.plan.rev || 1) + 1;
    state.plan.history = state.plan.history || [];
    state.plan.history.push({ rev: state.plan.rev || 1, time: ts(), brief: state.planBrief || '', feedback: state.plan.plan.feedback || '', status: state.plan.confirmed ? '已人工确认' : '待人工确认' });
    const pl = buildPlan(seed, state.plan.goal, { brief: state.planBrief, feedback: fb, rev });
    state.plan = { ...state.plan, rev, confirmed: false, confirmedAt: null, plan: pl, history: [...state.plan.history, { rev, time: ts(), brief: state.planBrief || '', feedback: fb, status: '按意见重生成 · 待人工确认' }] };
    render(); toast('AI 已按你的意见重新生成方案 V' + rev + '；原方案保留在修改记录，需再次人工确认', 'ok');
  },
  'plan-history': () => {
    if (!state.plan) return;
    const rows = (state.plan.history || []).slice().reverse().map(h => '<tr><td class="num">V' + h.rev + '</td><td class="small">' + esc(h.time) + '</td><td class="small">' + esc(h.brief || '—') + '</td><td class="small">' + esc(h.feedback || '—') + '</td><td class="small">' + esc(h.status) + '</td></tr>').join('');
    openModal({
      cap: 'PLAN HISTORY', title: '策划方案修改记录', sub: '每次生成与按意见重生成都留痕，人工确认状态不会自动继承到新方案。', wide: true,
      body: '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>方案</th><th>时间</th><th>策划想法</th><th>修改意见</th><th>状态</th></tr></thead><tbody>' + rows + '</tbody></table></div>',
      footer: '<button class="btn ghost" data-act="close-overlay">关闭</button>'
    });
  },
  'plan-confirm': () => {
    if (!state.plan) return;
    state.plan.confirmed = true; state.plan.confirmedAt = ts();
    state.plan.history = (state.plan.history || []).map(h => h.rev === state.plan.rev ? { ...h, status: '已人工确认' } : h);
    render(); toast('已人工确认方案 V' + state.plan.rev + '；现在可以选择内容角度生成初稿进入生产台', 'ok');
  },
  'plan-to-studio': (el, arg) => {
    const idx = Number(arg); if (!state.plan) return;
    if (!state.plan.confirmed) { toast('策划方案需先经人工确认，才能进入内容生产', 'warn'); return; }
    const seeds = planSeeds(); const seed = seeds.find(s => s.key === state.plan.key); const angle = state.plan.plan.angles[idx]; if (!seed || !angle) return;
    const id = 'M-' + String(state.seq.m++).padStart(2, '0');
    const body = contentBodyFromPlan(seed, angle);
    let label = '';
    if (seed.kind === 'card') { const c = card(seed.id); label = '预售卡 ' + seed.id + ' · ' + (c ? c.name : seed.title); }
    else if (seed.kind === 'topic') label = '爆点卡 ' + seed.id + ' · ' + seed.title;
    else label = '选题池 ' + seed.id + ' · ' + seed.title;
    const c = { id, cover: seed.kind === 'card' ? 1 : 0, status: '草稿', sourceLabel: label, cur: 1, versions: [{ v: 1, time: ts(), note: 'AI 初稿 · 来自已确认策划方案 V' + state.plan.rev, request: '按已确认策划方案生成初稿', scope: 'whole', summary: '按策划方案角度生成初稿，未确认品牌信息留白', title: angle.title, body, tags: angle.tags.join(' ') }], sign: { legal: null, ops: null }, receipt: null };
    state.contents.unshift(c); state.contentId = id; state.plan = null;
    go('studio', id); toast('已生成内容初稿 ' + id + ' · V1；可人工编辑或与 AI 多轮协作后再送审', 'ok');
  },

  /* --- 生产台 --- */
  'studio-pick': (el, arg) => { state.contentId = arg; render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; },
  'revise-open': (el, arg) => {
    if (arg) return ACTS['revise-confirm'](el, arg);
    const pubs = state.contents.filter(c => c.status === '已发布');
    if (!pubs.length) { toast('当前没有已发布内容可修订', 'warn'); return; }
    openModal({
      cap: 'REVISE PUBLISHED', title: '修订已发布内容', sub: '已发布内容只读保存在内容资产库与发布记录中；改动须显式新建草稿，原回执将失效，历史发布记录不变。', wide: true,
      body: `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>编号</th><th>标题（已发布版本）</th><th>状态 / 回执</th><th>操作</th></tr></thead><tbody>${pubs.map(c => {
        const v = curVer(c); const r = c.receipt;
        return `<tr><td class="num">${c.id}</td><td class="main-c">${esc(v.title)}<span class="sub2">V${v.v} · 最近 ${esc(v.time || '')}</span></td><td>${statusTag(c.status)}${r ? '<span class="sub2">' + esc(r.no) + (r.valid ? ' · 有效' : ' · 已失效') + '</span>' : ''}</td><td>${btn('新建修订', 'subtle xs', 'revise-confirm', c.id)}</td></tr>`;
      }).join('')}</tbody></table></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button>`
    });
  },
  'revise-confirm': (el, arg) => {
    const c = content(arg); if (!c || c.status !== '已发布') return;
    const v = curVer(c); const r = c.receipt;
    openModal({
      cap: 'NEW REVISION', title: '基于 ' + c.id + ' V' + v.v + ' 新建修订草稿', sub: '确认后进入生产台编辑 V' + (v.v + 1) + '；历史发布记录与原版本不覆盖。',
      body: `<div class="note warn" style="margin-bottom:11px">${icon('alert', 13)}<div><b>审批影响：</b>${r && r.valid ? '当前有效回执 ' + esc(r.no) + ' 将立即失效，仅作 V' + v.v + ' 历史凭据，关联排期与发布需重新走审核。' : '当前无有效回执；新建草稿后需重新提交审核与双签。'}历史发布记录仍绑定 V${v.v}。</div></div>
        <div class="grid2"><div class="kv"><small>已发布版本</small><b>V${v.v}</b></div><div class="kv"><small>新建草稿</small><b>V${v.v + 1}</b></div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="revise-submit" data-arg="${c.id}">确认新建修订</button>`
    });
  },
  'revise-submit': (el, arg) => {
    const c = content(arg); if (!c || c.status !== '已发布') return;
    const v = curVer(c);
    const nv = { v: v.v + 1, title: v.title, body: v.body, tags: v.tags, note: '基于已发布 V' + v.v + ' 新建修订', time: ts() };
    const no = (c.receipt && c.receipt.valid) ? revokeReceipt(c, '基于已发布 V' + v.v + ' 新建修订 V' + nv.v + '：原回执仅作 V' + v.v + ' 历史凭据') : null;
    c.versions.push(nv); c.cur = nv.v; c.status = '草稿'; c.sign = { legal: null, ops: null };
    closeOverlay(); go('studio', c.id);
    toast('已基于 ' + c.id + ' V' + v.v + ' 新建草稿 V' + nv.v + '；历史发布记录不变' + (no ? '，原回执 ' + no + ' 已失效（仅作 V' + v.v + ' 历史凭据）' : ''), 'ok');
  },
  'cover-set': (el, arg) => {
    const c = content(state.contentId); if (!c) return;
    const msg = markEdited(c); c.cover = Number(arg); render(); if (msg) toast(msg, 'warn');
  },
  'studio-fix': (el, arg) => {
    const c = content(state.contentId); if (!c) return;
    const msg = markEdited(c); applyFix(c, arg); render();
    toast(msg || '已采纳 AI 改法；可继续编辑并提交审核', msg ? 'warn' : 'ok');
  },
  'ai-rewrite': (el, arg) => { const c = content(arg); if (!c) return; aiRewrite(c); },
  'save-version': (el, arg) => {
    const c = content(arg); if (!c) return;
    markEdited(c);
    const base = curVer(c); const nv = clone(base); delete nv.review; nv.v = base.v + 1; nv.note = '人工保存快照'; nv.time = ts(); nv.status = '草稿';
    c.versions.push(nv); c.cur = nv.v; c.status = '草稿'; c.sign = { legal: null, ops: null };
    render(); toast('已保存为 V' + nv.v + '；旧版本与审核结果保留，审核仍以提交版本为准', 'ok');
  },

  /* --- AI 修改与优化助手 --- */
  'assist-quick': (el, arg) => {
    const ta = document.getElementById('aiInstr');
    const cur = (ta ? ta.value : (state.assistInstr || '')).trim();
    const next = cur.indexOf(arg) >= 0 ? cur : (cur ? cur + '；' + arg : arg);
    state.assistInstr = next;
    if (ta) { ta.value = next; ta.focus(); }
    document.querySelectorAll('#aiAssist .quick-chip').forEach(b => b.classList.toggle('on', b.dataset.arg === arg));
    toast('已填入「' + arg + '」，可继续补充要求后生成预览', 'ok');
  },
  'assist-scope': (el, arg) => {
    state.assistScope = arg;
    document.querySelectorAll('#aiAssist .scope-pill').forEach(b => b.classList.toggle('on', b.dataset.arg === arg));
    render();
    if (arg === 'selection') toast('请在正文中拖选一段文字，提交后仅修改选中段落', 'ok');
  },
  'assist-asset-open': () => {
    state.assetDraft = { mode: 'file', type: 'ref', cat: '参考笔记', files: [] };
    openModal({
      cap: 'ASSIST REFERENCE', title: '补充参考图片 / 素材', sub: '可在修改前补传产品实拍、包装或参考图；新素材仅作风格与封面参考，不自动成为产品事实。',
      body: assetPickerHTML('file'),
      footer: '<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="assist-asset-add">添加素材</button>'
    });
  },
  'assist-asset-add': () => {
    const files = (state.assetDraft && state.assetDraft.files) || [];
    if (!files.length) { toast('请先选择图片或文件', 'warn'); return; }
    const type = ((document.getElementById('assetType') || {}).value) || (state.assetDraft && state.assetDraft.type) || 'ref';
    const cat = ((document.getElementById('assetCat') || {}).value) || (state.assetDraft && state.assetDraft.cat) || '参考笔记';
    Promise.all(assetDraftItems()).then(rows => {
      const items = rows.map(it => ({ id: 'A-' + String(state.seq.asset++).padStart(2, '0'), type, cat, ...it, time: ts() }));
      state.assistAssets = (state.assistAssets || []).concat(items);
      state.assetDraft = { mode: 'file', type: 'ref', cat: '参考笔记', files: [] };
      if (items.some(x => x.kind === 'image')) state.assistInstr = ((state.assistInstr || '').trim() ? state.assistInstr.trim() + '；' : '') + '参考新上传的图片，重新调整封面';
      closeOverlay(); render(); toast('已补充 ' + items.length + ' 份参考素材，可再次提交修改', 'ok');
    });
  },
  'assist-asset-del': (el, arg) => { state.assistAssets = (state.assistAssets || []).filter(x => x.id !== arg); render(); },
  'assist-preview': (el, arg) => {
    const c = content(arg || state.contentId); if (!c) return;
    if (c.status === '已发布') { toast('已发布内容不能直接覆盖：请先点「修订已发布内容」新建草稿', 'warn'); return; }
    const ta = document.getElementById('aiInstr');
    const instr = (ta ? ta.value : (state.assistInstr || '')).trim();
    state.assistInstr = instr;
    if (!instr) { toast('请先填写修改意见，或点一个快捷修改选项', 'warn'); return; }
    const scope = state.assistScope || 'whole';
    if (scope === 'selection' && !(state.assistSel && state.assistSel.text)) { toast('请先在正文中拖选一段文字，再提交局部修改', 'warn'); return; }
    const proc = document.getElementById('aiProc'); if (proc) proc.hidden = false;
    const btnEl = document.querySelector('[data-act="assist-preview"]'); if (btnEl) btnEl.disabled = true;
    setTimeout(() => {
      const d = buildAiDraft(c, instr, scope, state.assistSel);
      d.request = instr; d.scope = scope;
      if (proc) proc.hidden = true;
      if (btnEl) btnEl.disabled = false;
      state.assistDraft = null;
      openAiPreview(c, d);
    }, 260);
  },
  'assist-adopt': () => {
    const d = state.assistDraft; if (!d) return;
    const c = content(d.contentId); if (!c) return;
    const nv = commitAiVersion(c, d, { request: d.request, scope: d.scope, summary: d.summary });
    state.assistDraft = null;
    state.assistSel = null;
    closeOverlay();
    if (nv) state.assistInstr = '';
  },
  'assist-continue': () => {
    const d = state.assistDraft;
    closeOverlay();
    state.assistDraft = null;
    if (d) toast('已放弃本次预览，当前内容未变；可继续调整意见后再次生成', 'ok');
    const ta = document.getElementById('aiInstr'); if (ta) ta.focus();
  },
  'assist-discard': () => { state.assistDraft = null; closeOverlay(); toast('已放弃新版本，当前内容与原版本均不变', 'ok'); },

  /* --- 版本对比与恢复 --- */
  'ver-diff': (el, arg) => {
    const [id, vno] = String(arg || '').split('|');
    const c = content(id); const old = c && c.versions.find(x => x.v === Number(vno)); if (!c || !old) return;
    const cur = curVer(c);
    const row = (k, a, b) => a === b ? '<div class="diff-row same"><b>' + k + '</b><span class="small muted">无差异</span></div>'
      : '<div class="diff-row"><b>' + k + '</b><div class="diff-cols"><div class="diff-old"><span>V' + old.v + '</span><p>' + esc(a) + '</p></div><div class="diff-new"><span>当前 V' + cur.v + '</span><p>' + esc(b) + '</p></div></div></div>';
    openModal({
      cap: 'VERSION DIFF', title: c.id + ' · V' + old.v + ' 与当前 V' + cur.v + ' 对比', wide: true,
      sub: '查看修改差异；恢复历史版本会生成新版本，不覆盖现有版本，且需重新送审。',
      body: '<div class="note" style="margin-bottom:9px">' + icon('info', 13) + '<div><b>V' + old.v + '：</b>' + esc(old.note || '历史版本') + (old.summary ? ' · ' + esc(old.summary) : '') + ' · ' + esc(old.time || '') + ' · ' + (old.review && old.review.status ? '审核归档：' + esc(old.review.status) : '无审核归档') + '</div></div>'
        + row('标题', old.title, cur.title) + row('正文', old.body, cur.body) + row('标签', old.tags, cur.tags) + row('封面', COVER_NAMES[old.cover] || '—', COVER_NAMES[cur.cover] || '—'),
      footer: '<button class="btn ghost" data-act="close-overlay">关闭</button>' + (old.v === cur.v ? '' : '<button class="btn primary" data-act="ver-restore" data-arg="' + c.id + '|' + old.v + '">恢复 V' + old.v + ' 为新版本</button>')
    });
  },
  'ver-restore': (el, arg) => {
    const [id, vno] = String(arg || '').split('|');
    const c = content(id); const old = c && c.versions.find(x => x.v === Number(vno)); if (!c || !old) return;
    if (c.status === '已发布') { toast('已发布内容不能直接覆盖：请先点「修订已发布内容」新建草稿', 'warn'); return; }
    const d = { title: old.title, body: old.body, tags: old.tags, cover: old.cover };
    const nv = commitAiVersion(c, d, { request: '恢复历史版本 V' + old.v, scope: 'whole', summary: '内容取自 V' + old.v + '，生成新版本，原版本与审核记录均保留', note: '恢复历史版本 V' + old.v });
    closeOverlay();
    if (nv) toast('已基于 V' + old.v + ' 恢复为新版本 V' + nv.v + '；当前版本与历史版本均保留，需重新送审', 'ok');
  },
  'submit-review': (el, arg) => {
    const c = content(arg) || content(state.contentId); if (!c) return;
    const issues = issueListOf(curVer(c)); const reds = issues.filter(i => i.level === 'red').length;
    if (reds > 0) { toast('还有 ' + reds + ' 项红色问题未处理，改完才能送审', 'warn'); return; }
    if (c.status === '审核中') { toast('这篇内容已在审核中', 'warn'); return; }
    if (c.status === '已发布') { toast('已发布内容不可直接送审：请先点「修订已发布内容」新建草稿版本', 'warn'); return; }
    archiveVersionReview(c);
    if (c.receipt && c.receipt.valid) revokeReceipt(c, '重新送审');
    c.receipt = null; c.status = '审核中'; c.sign = { legal: null, ops: null }; c.submittedBy = '林予'; c.submittedAt = ts();
    go('review', c.id);
    toast('已提交审核：绑定当前版本 V' + c.cur + '（提交人 林予）；等待法务与运营双签', 'ok');
  },
  'studio-new': () => {
    openModal({
      cap: 'NEW CONTENT', title: '从选题新建内容', sub: '先起标题与正文；品牌价格、门店、库存等待确认信息，不要写死。',
      body: `<div class="field"><label>来源选题</label><select class="inp" id="newPool">${state.pool.map(p => `<option value="${p.id}">${esc(p.title)}（${p.status}）</option>`).join('')}</select></div>
        <div class="field" style="margin-top:10px"><label>标题<em>*</em></label><input class="inp" id="newTitle" placeholder="例如：平安夜自提攻略｜下班顺路带走"><div class="errmsg" id="newErr">请填写标题。</div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="studio-new-submit">创建草稿</button>`
    });
  },
  'studio-new-submit': () => {
    const tEl = document.getElementById('newTitle'); const title = (tEl ? tEl.value : '').trim();
    if (!title) { const e = document.getElementById('newErr'); if (e) e.classList.add('on'); if (tEl) tEl.classList.add('err'); return; }
    const sel = document.getElementById('newPool'); const p = state.pool.find(x => x.id === (sel ? sel.value : '')) || state.pool[0];
    const id = 'M-' + String(state.seq.m++).padStart(2, '0');
    const c = { id, cover: 0, status: '草稿', sourceLabel: p ? '选题池 ' + p.id + ' · ' + p.title : '人工新建', cur: 1, versions: [{ v: 1, time: ts(), note: '人工新建草稿', title, body: '在这里写下正文。\n\n（提示：品牌价格、门店、库存等待确认信息，不要在文案里写死。）', tags: '#德罗心' }], sign: { legal: null, ops: null }, receipt: null };
    state.contents.unshift(c); closeOverlay(); go('studio', id); toast('已创建草稿 ' + id + ' · V1', 'ok');
  },

  /* --- 样本 / 选题池 --- */
  'sample-open': (el, arg) => {
    const s = SAMPLES.find(x => x.id === arg); if (!s) return;
    openDrawer({
      cap: 'SAMPLE TEARDOWN · ' + s.id, title: s.title, sub: '来源：' + s.author + ' · 公开笔记（演示样本）· 赞 ' + s.likes + ' / 藏 ' + s.saves + ' / 评 ' + s.comments,
      body: `<div class="drawer-sec" style="margin-top:0"><h4>结构拆解</h4><div class="plan-kv">${s.teardown.map((t, i) => `<div class="prow"><b>0${i + 1}</b><span>${esc(t)}</span></div>`).join('')}</div></div>
        <div class="drawer-sec"><h4>可复用的写法</h4><p>${esc(s.reuse)}</p></div>
        <div class="drawer-sec"><h4>风险提醒</h4><div class="note warn">${icon('alert', 13)}<div>${esc(s.risk)}</div></div></div>
        <div class="row" style="margin-top:14px;gap:8px"><button class="btn ghost" data-act="sample-to-pool" data-arg="${s.id}">加入选题池</button><button class="btn primary" data-act="sample-to-plan" data-arg="${s.id}">用此选题策划 ${icon('arrowRight', 13)}</button></div>`
    });
  },
  'sample-to-pool': (el, arg) => {
    const s = SAMPLES.find(x => x.id === arg); if (!s) return;
    const r = addPoolFromSample(s);
    toast(r.existed ? '这个选题已经在选题池里了' : '已加入选题池 ' + r.p.id + '（待策划）', 'ok');
    render();
  },
  'sample-to-plan': (el, arg) => {
    const s = SAMPLES.find(x => x.id === arg); if (!s) return;
    const r = addPoolFromSample(s); state.planKey = 'pool:' + r.p.id; state.plan = null; go('plan');
  },
  'pool-plan': (el, arg) => { state.planKey = 'pool:' + arg; state.plan = null; go('plan'); },
  'pool-new-open': () => {
    openModal({
      cap: 'NEW TOPIC', title: '新增选题', sub: '选题只描述内容角度与来源，不写未确认的品牌事实。',
      body: `<div class="field"><label>选题名称<em>*</em></label><input class="inp" id="poolTitle" placeholder="例如：平安夜加班族｜下班 30 分钟自提路线"><div class="errmsg" id="poolErr">请填写选题名称。</div></div>
        <div class="field" style="margin-top:10px"><label>来源</label><input class="inp" id="poolFrom" placeholder="例如：评论区提问 / 竞品公开笔记 / 运营灵感"></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="pool-new-submit">加入选题池</button>`
    });
  },
  'pool-new-submit': () => {
    const tEl = document.getElementById('poolTitle'); const title = (tEl ? tEl.value : '').trim();
    if (!title) { const e = document.getElementById('poolErr'); if (e) e.classList.add('on'); if (tEl) tEl.classList.add('err'); return; }
    const fEl = document.getElementById('poolFrom'); const from = (fEl ? fEl.value : '').trim() || '运营补充';
    const p = { id: 'TP-' + String(state.seq.tp++).padStart(2, '0'), title, from, status: '待策划' };
    state.pool.unshift(p); closeOverlay(); state.resTab = 'pool'; render(); toast('已加入选题池：' + p.id + '（待策划）', 'ok');
  },
  'go-review': (el, arg) => go('review', arg),

  /* --- 审核 --- */
  'review-pick': (el, arg) => { state.reviewId = arg; render(); },
  'sign-legal': (el, arg) => {
    const c = content(arg); if (!c) return;
    if (state.role !== '法务') { toast('仅法务可签：请先在左下角切换为「法务」', 'warn'); return; }
    if (c.status !== '审核中') { toast('当前内容不是「审核中」，请先在内容生产提交审核', 'warn'); return; }
    if (issueListOf(curVer(c)).some(i => i.level === 'red')) { toast('仍有红色问题未处理，不能签字', 'warn'); return; }
    const sg = signsOf(c); if (sg.legal) return;
    if (!c.sign) c.sign = { legal: null, ops: null };
    c.sign.legal = { by: '陈律', time: ts(), version: c.cur };
    afterSign(c, '法务');
  },
  'sign-ops': (el, arg) => {
    const c = content(arg); if (!c) return;
    if (state.role !== '运营') { toast('仅运营负责人可签：请先在左下角切换为「运营」', 'warn'); return; }
    if (c.status !== '审核中') { toast('当前内容不是「审核中」，请先在内容生产提交审核', 'warn'); return; }
    if (issueListOf(curVer(c)).some(i => i.level === 'red')) { toast('仍有红色问题未处理，不能签字', 'warn'); return; }
    const sg = signsOf(c); if (sg.ops) return;
    if (!c.sign) c.sign = { legal: null, ops: null };
    c.sign.ops = { by: '书航', time: ts(), version: c.cur };
    afterSign(c, '运营负责人');
  },

  /* --- 排期 / 发布 --- */
  'arrange-open': (el, arg) => {
    const c = content(arg); if (!c) return;
    if (!(c.receipt && c.receipt.valid)) { toast('没有有效回执，不能排期；请先完成审核双签', 'warn'); return; }
    const item = state.schedule.find(s => s.contentId === c.id && s.status !== '已发布');
    const v = curVer(c);
    openModal({
      cap: 'SCHEDULE · 排期', title: '安排发布排期', sub: esc(v.title) + ' · V' + c.cur + ' · 回执 ' + c.receipt.no + '（有效）',
      body: `<div class="grid2">
          <div class="field"><label>排期时间<em>*</em></label><input class="inp" id="arrTime" value="${esc((item && item.time) || '12-24 18:00')}" placeholder="例如 12-24 18:00"><div class="errmsg" id="arrErr">请填写排期时间。</div></div>
          <div class="field"><label>发布账号</label><select class="inp" id="arrAccount">${['德罗心官方号', '德罗心杭州滨江店（示例）'].map(a => `<option ${item && item.account === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
        </div>
        <div class="field" style="margin-top:10px"><label>备注</label><input class="inp" id="arrNote" value="${esc((item && item.note) || '')}" placeholder="例如：平安夜前一天傍晚发布"></div>
        <div class="note" style="margin-top:11px">${icon('info', 13)}<div><b>系统只排期，不自动发帖。</b>到点后由运营在小红书手动发布，再回来「登记发布」。回执失效时该排期会自动变成「待重审」。</div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="arrange-submit" data-arg="${c.id}">确认排期</button>`
    });
  },
  'arrange-submit': (el, arg) => {
    const c = content(arg); if (!c) return;
    if (!(c.receipt && c.receipt.valid)) { toast('回执无效，不能排期', 'warn'); closeOverlay(); render(); return; }
    const tEl = document.getElementById('arrTime'); const time = (tEl ? tEl.value : '').trim();
    if (!time) { const e = document.getElementById('arrErr'); if (e) e.classList.add('on'); if (tEl) tEl.classList.add('err'); return; }
    const account = (document.getElementById('arrAccount') || {}).value || '德罗心官方号';
    const note = ((document.getElementById('arrNote') || {}).value || '').trim();
    let item = state.schedule.find(s => s.contentId === c.id && s.status !== '已发布');
    if (item) { item.time = time; item.account = account; item.note = note; item.status = '已排期'; item.receipt = c.receipt.no; }
    else { state.schedule.push({ id: 'SC-0' + state.seq.sc++, contentId: c.id, time, account, status: '已排期', receipt: c.receipt.no, note }); }
    closeOverlay(); render(); toast('已排期：' + esc(time) + ' · ' + esc(account) + '；到点人工发布后回来登记', 'ok');
  },
  'publish-open': (el, arg) => {
    const item = state.schedule.find(s => s.id === arg); if (!item) return;
    const c = content(item.contentId); if (!c) return;
    if (item.status !== '已排期') { toast(item.status === '待重审' ? '回执已失效，需重新审核并排期' : '请先安排排期', 'warn'); return; }
    if (!(c.receipt && c.receipt.valid)) { toast('回执无效，不能登记发布', 'warn'); return; }
    const v = curVer(c);
    openModal({
      cap: 'PUBLISH LOG · 人工发布登记', title: '登记发布事实', sub: esc(v.title) + ' · V' + c.cur + ' · 回执 ' + c.receipt.no + '（有效）· 账号 ' + esc(item.account || '德罗心官方号'),
      body: `<div class="field"><label>发布链接<em>*</em></label><input class="inp" id="pubLink" placeholder="https://xhslink.com/…（笔记发布后复制）"><div class="errmsg" id="pubErr">请填写真实的发布链接（演示输入任意链接即可）。</div></div>
        <div class="grid2" style="margin-top:10px">
          <div class="field"><label>实际发布时间</label><input class="inp" id="pubTime" value="${esc(item.time || '12-23 18:30')}"></div>
          <div class="field"><label>操作人</label><input class="inp" id="pubOp" value="林予"></div>
        </div>
        <div class="note" style="margin-top:11px">${icon('info', 13)}<div>一期为<b>人工发布</b>：系统不代发、不自动排程。登记后进入效果记录与复盘；发布记录绑定发布时的版本与回执。</div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="publish-submit" data-arg="${item.id}">确认已发布并登记</button>`
    });
  },
  'publish-submit': (el, arg) => {
    const item = state.schedule.find(s => s.id === arg); if (!item) return;
    const c = content(item.contentId); if (!c) return;
    if (!(c.receipt && c.receipt.valid) || item.status === '待重审') { toast('回执已失效：请重新审核后再排期与发布', 'warn'); closeOverlay(); render(); return; }
    const lEl = document.getElementById('pubLink'); const link = (lEl ? lEl.value : '').trim();
    if (!link) { const e = document.getElementById('pubErr'); if (e) e.classList.add('on'); if (lEl) lEl.classList.add('err'); return; }
    const time = ((document.getElementById('pubTime') || {}).value || item.time || '12-23 18:30').trim();
    const op = ((document.getElementById('pubOp') || {}).value || '林予').trim();
    item.status = '已发布';
    c.status = '已发布';
    const rec = { id: 'PB-' + (state.seq.pb++), contentId: c.id, version: c.cur, time, account: item.account || '德罗心官方号', link, operator: op, receipt: c.receipt.no };
    state.publish.unshift(rec);
    if (!state.effects[c.id]) state.effects[c.id] = [];
    closeOverlay(); state.retroId = c.id; go('retro', c.id);
    toast('发布事实已登记（V' + c.cur + ' · ' + esc(item.account || '德罗心官方号') + '）；下一步记录效果快照', 'ok');
  },

  /* --- 效果与复盘 --- */
  'retro-pick': (el, arg) => { state.retroId = arg; render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; },
  'retro-save': (el, arg) => {
    const c = content(arg); if (!c) return;
    const ta = document.getElementById('retroText'); const text = (ta ? ta.value : '').trim();
    if (!text) { toast('请先写下复盘结论（哪怕一句）', 'warn'); if (ta) ta.focus(); return; }
    state.retro[c.id] = { text, time: ts() }; render(); toast('复盘已保存；结论回到下一轮选题与策划，不改历史数据', 'ok');
  },
  'effect-open': (el, arg) => {
    const c = content(arg); if (!c) return;
    openModal({
      cap: 'EFFECT SNAPSHOT · 效果快照', title: '录入效果快照', sub: esc(curVer(c).title) + ' · 只记录小红书公开互动数据（演示）',
      body: `<div class="grid2">
          <div class="field"><label>采集时间</label><input class="inp" id="effTime" value="12-23 09:00"></div>
          <div class="field"><label>曝光<em>*</em></label><input class="inp" id="effViews" inputmode="numeric" placeholder="例如 32840"><div class="errmsg" id="effErr">曝光需为大于 0 的数字。</div></div>
          <div class="field"><label>点赞</label><input class="inp" id="effLikes" inputmode="numeric" placeholder="0"></div>
          <div class="field"><label>收藏</label><input class="inp" id="effSaves" inputmode="numeric" placeholder="0"></div>
          <div class="field"><label>评论</label><input class="inp" id="effComments" inputmode="numeric" placeholder="0"></div>
        </div>
        <div class="note warn" style="margin-top:11px">${icon('info', 13)}<div><b>不记录：</b>成交笔数、销售额、毛利、ROI —— 这些属于品牌经营数据，未接入也无法归因给单篇内容。互动高不等于卖得好。</div></div>`,
      footer: `<button class="btn ghost" data-act="close-overlay">取消</button><button class="btn primary" data-act="effect-submit" data-arg="${c.id}">保存效果快照</button>`
    });
  },
  'effect-submit': (el, arg) => {
    const c = content(arg); if (!c) return;
    const num = id => { const v = parseInt(((document.getElementById(id) || {}).value || '0').replace(/[^\d]/g, ''), 10); return isNaN(v) ? 0 : Math.max(0, v); };
    const views = num('effViews');
    if (!views) { const e = document.getElementById('effErr'); if (e) e.classList.add('on'); const v = document.getElementById('effViews'); if (v) v.classList.add('err'); return; }
    const snap = { time: ((document.getElementById('effTime') || {}).value || ts()).trim(), views, likes: num('effLikes'), saves: num('effSaves'), comments: num('effComments') };
    if (!state.effects[c.id]) state.effects[c.id] = [];
    state.effects[c.id].unshift(snap); closeOverlay(); render(); toast('已记录效果快照（' + esc(snap.time) + '）；可再次采集对比前后变化', 'ok');
  },

  /* --- 价值指标口径 --- */
  'open-metric': (el, arg) => {
    const m = METRICS[arg]; if (!m) return;
    openDrawer({
      cap: 'METRIC DEFINITION · 价值指标口径', title: esc(m.name), sub: '演示样本 · 非德罗心真实经营数据',
      body: `<div class="drawer-sec" style="margin-top:0"><h4>当前值</h4><div class="rc-no"><span class="rno" style="${m.locked ? 'color:var(--sub)' : ''}">${esc(m.val)}</span><span>${esc(m.unit || '')}${m.sample && m.sample !== '—' ? ' · ' + esc(m.sample) : ''}</span></div></div>
        <div class="drawer-sec"><h4>定义</h4><p>${esc(m.def)}</p></div>
        <div class="drawer-sec"><h4>计算口径</h4><div class="formula">${esc(m.formula)}</div></div>
        <div class="drawer-sec"><h4>数据来源与样本</h4><div class="drawer-kv"><div class="kv"><small>数据来源</small><b>${esc(m.source)}</b></div><div class="kv"><small>样本量</small><b>${esc(m.sample)}</b></div></div></div>
        ${m.rows ? `<div class="drawer-sec"><h4>样本明细</h4><div class="tbl-wrap"><table class="tbl">${m.rows.map(r => `<tr><td class="main-c">${esc(r[0])}</td><td class="num" style="white-space:nowrap">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></div>${m.more ? `<p class="small muted" style="margin-top:6px">${esc(m.more)}</p>` : ''}</div>` : ''}
        <div class="drawer-sec"><div class="note ${m.locked ? 'warn' : 'blue'}">${icon('info', 13)}<div>${m.locked ? '<b>为什么是「待测算」：</b>经营数据未接入，系统不显示 0 元、不估算金额，也不虚构趋势。接入后按上式计算并标注归因限制。' : '<b>读数注意：</b>样本量小（演示），用于验证指标口径与展示方式，不代表德罗心真实经营结果；样本不足时不写「有效」。'}</div></div></div>
        <div class="row" style="margin-top:14px"><button class="btn ghost" data-go="value">${icon('arrowLeft', 13)} 返回 AI 商业价值</button></div>`
    });
  }
};

function applyRoute(t, route, reason){
  const prev = t.route, changed = !!prev && prev !== route;
  if (!t.owner) t.owner = '书航';
  t.route = route; state.pickRoute[t.id] = route;
  const txt = changed
    ? '改道为 <b>' + route + ' · ' + ROUTES[route].name + '</b>（原 ' + prev + ' · ' + ROUTES[prev].name + '；AI 建议 ' + t.sug + '）；原因：' + esc(reason)
    : '确认分流 <b>' + route + ' · ' + ROUTES[route].name + '</b>' + (route !== t.sug ? '（偏离 AI 建议 ' + t.sug + '，记改道）' : '（与 AI 建议一致）') + '；依据：' + esc(reason);
  t.logs.unshift({ t: ts(), who: '运营 · 书航', txt });
  const rd = state.rd.find(r => r.topicId === t.id && r.status === '待拍板');
  if (route === 'A') { t.status = '待策划'; if (rd) { rd.status = '已关闭'; rd.reason = '分流改道离开 C 路'; } }
  else if (route === 'B') { t.status = '线下处理'; if (rd) { rd.status = '已关闭'; rd.reason = '分流改道离开 C 路'; } }
  else if (route === 'C') { t.status = '待研发评估'; ensureRd(t); }
  else if (route === 'D') { t.status = '观察中'; if (rd) { rd.status = '已关闭'; rd.reason = '分流改道离开 C 路'; } }
}
function afterSign(c, who){
  const sg = signsOf(c);
  if (sg.legal && sg.ops && !(c.receipt && c.receipt.valid)) {
    const no = issueReceipt(c);
    render();
    toast(who + '签字完成：双签齐全，已生成回执 ' + no + '（绑定 V' + c.receipt.version + '）', 'ok');
  } else {
    render();
    toast(who + '已签字；等待另一位签字人', 'ok');
  }
}

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  const actEl = e.target.closest('[data-act]');
  if (actEl) {
    const act = actEl.dataset.act;
    if (act === 'modal-bg') { if (e.target === actEl) closeOverlay(); return; }
    const fn = ACTS[act];
    if (fn) { e.preventDefault(); fn(actEl, actEl.dataset.arg, e); return; }
  }
  const goEl = e.target.closest('[data-go]');
  if (goEl) { e.preventDefault(); go(goEl.dataset.go, goEl.dataset.arg); }
});
function captureBodySelection(t){
  if (!t || !t.classList || !t.classList.contains('ed-body')) return;
  const a = t.selectionStart, b = t.selectionEnd;
  if (a == null || b == null || b <= a) { state.assistSel = null; return; }
  state.assistSel = { start: a, end: b, text: t.value.slice(a, b) };
  const box = document.querySelector('#aiAssist .assist-sel');
  if (box && state.assistScope === 'selection') {
    box.classList.remove('warn');
    box.innerHTML = icon('check', 12) + ' 已选中正文第 ' + a + '–' + b + ' 字：「' + esc(state.assistSel.text.slice(0, 46)) + (state.assistSel.text.length > 46 ? '…' : '') + '」，提交后仅改该段';
  }
}
document.addEventListener('mouseup', e => captureBodySelection(e.target));
document.addEventListener('keyup', e => captureBodySelection(e.target));
document.addEventListener('select', e => captureBodySelection(e.target));
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.cf) { onStudioInput(t); return; }
  if (t.dataset && t.dataset.planInput) { if (t.dataset.planInput === 'brief') state.planBrief = t.value; else state.planFeedback = t.value; return; }
  if (t.dataset && t.dataset.assist === 'instr') { state.assistInstr = t.value; return; }
  if (t.dataset && t.dataset.rdField) {
    const r = state.rd.find(x => x.id === state.rdId);
    if (r) { r.draft[t.dataset.rdField] = t.value; const err = document.getElementById('rdErr'); if (err) err.classList.remove('on'); t.classList.remove('err'); }
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.filter === 'sigq') { state.sigQ = t.value.trim(); render(); return; }
  if (t.dataset && t.dataset.filter === 'poolq') { state.poolQ = t.value.trim(); render(); return; }
  if (t.dataset && t.dataset.sel === 'plan-goal') { state.planGoal = t.value; state.plan = null; render(); return; }
  if (t.id === 'assetFile') { ingestFiles(t.files); t.value = ''; return; }
});
document.addEventListener('dragover', e => {
  const dz = e.target && e.target.closest && e.target.closest('#assetDrop');
  if (dz) { e.preventDefault(); dz.classList.add('over'); }
});
document.addEventListener('dragleave', e => {
  const dz = e.target && e.target.closest && e.target.closest('#assetDrop');
  if (dz && (!e.relatedTarget || !dz.contains(e.relatedTarget))) dz.classList.remove('over');
});
document.addEventListener('drop', e => {
  const dz = e.target && e.target.closest && e.target.closest('#assetDrop');
  if (dz) { e.preventDefault(); dz.classList.remove('over'); ingestFiles(e.dataTransfer && e.dataTransfer.files); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const l = document.getElementById('layer');
    if (l && l.innerHTML) closeOverlay();
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.id === 'assetDrop') {
    e.preventDefault(); ACTS['asset-drop'](e.target, null, e);
  }
});
window.addEventListener('hashchange', () => {
  const id = (location.hash || '').replace('#/', '');
  if ((id === 'opps' || PAGE_META[id]) && id !== state.page) go(id);
});

/* ---------------- boot ---------------- */
(function boot(){
  try { const saved = localStorage.getItem('delorsim-theme'); if (saved && THEMES.get(saved)) { state.theme = saved; applyTheme(saved, false); } else applyTheme('sky', false); }
  catch (e){ applyTheme('sky', false); }
  const h = (location.hash || '').replace('#/', '');
  if (h === 'opps') { state.poolView = 'board'; state.page = 'topics'; }
  else if (PAGE_META[h]) state.page = h;
  const kq = new URLSearchParams(location.search).get('kpi');
  if (['loading', 'empty', 'error'].indexOf(kq) >= 0) state.homeKpiMode = kq;
  render();
})();
