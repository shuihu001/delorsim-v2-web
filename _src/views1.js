/* ============================================================
   德罗心「引爆台」Web 原型 V2 · 视图（上）
   helpers · 01 指挥中心 · 02 情报与爆点 · 03 机会决策
   ============================================================ */
const ICONS = {
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l5.2-5.2"/>',
  signal: '<path d="M4.5 18.5a11 11 0 0 1 15 0"/><path d="M7.5 15.2a7 7 0 0 1 9 0"/><path d="M10.2 12a3.2 3.2 0 0 1 3.6 0"/><circle cx="12" cy="9" r="1"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  pen: '<path d="M4 20l4.5-1L20 7.5 16.5 4 5 15.5z"/><path d="M14.5 6l3.5 3.5"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 7.8-7 10-4-2.2-7-5.5-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-4M12 16V7M17 16v-7"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8.2 12.3l2.6 2.6 5-5.2"/>',
  alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  layers: '<path d="M12 4l8 4.5-8 4.5-8-4.5z"/><path d="M4 13l8 4.5 8-4.5"/>',
  box: '<path d="M4 7.5L12 4l8 3.5v9L12 20l-8-3.5z"/><path d="M4 7.5L12 11l8-3.5M12 11v9"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.6 3.8-5.4 7.5-5.4s6.7 1.8 7.5 5.4"/>',
  bell: '<path d="M6 9.8a6 6 0 0 1 12 0c0 4 1.6 5.4 2.2 6.2H3.8C4.4 15.2 6 13.8 6 9.8z"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  upload: '<path d="M12 16V4"/><path d="M7.5 8.5L12 4l4.5 4.5"/><path d="M4 15.5v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  zap: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  send: '<path d="M21 3L10.5 13.5"/><path d="M21 3l-6.8 18-3.7-7.5L3 9.8z"/>',
  clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5V2.8h6v1.7"/><path d="M9 10.5h6M9 14.5h6M9 18h3.5"/>'
};
function icon(name, size){
  const s = size || 16;
  return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.info) + '</svg>';
}
function esc(s){
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function stripTags(s){ return String(s == null ? '' : s).replace(/<[^>]+>/g, ''); }
function fmtN(n){ return Number(n || 0).toLocaleString('en-US'); }
function tag(text, cls, attrs){ return '<span class="tag ' + (cls || 'gray') + '"' + (attrs ? ' ' + attrs : '') + '>' + text + '</span>'; }
function srcTag(s){ const m = SRC[s]; return m ? tag(m.name, m.cls) : tag(esc(s), 'gray'); }
function srcTags(arr){ return (arr || []).map(srcTag).join(' '); }

const STATUS_CLS = { '草稿': 'gray', '审核中': 'honey', '已通过': 'leaf', '已发布': 'deep', '已排期': 'blue', '待重审': 'red', '待排期': 'honey', '待认领': 'blue', '待分流': 'honey', '待研发评估': 'deep', '待策划': 'leaf', '已立项': 'leaf', '已搁置': 'gray', '已忽略': 'gray', '观察中': 'honey', '线下处理': 'blue', '待拍板': 'honey', '已关闭': 'gray', '待验证': 'honey', '已验证': 'leaf', '未命中': 'gray' };
function statusTag(s){ return tag(esc(s), STATUS_CLS[s] || 'gray'); }
const GRADE_CLS = { '高潜': 'dark', '增长': 'blue', '预测': 'deep', '热': 'honey' };
function gradeTag(g){ return g ? tag(esc(g), GRADE_CLS[g] || 'blue') : ''; }

function pageHead(eyebrow, title, sub, right){
  const plain = stripTags(title);
  return '<div class="phead"><div><div class="eyebrow">' + eyebrow + '</div><h1 class="h1' + (plain.length > 17 ? ' long' : '') + '">' + title + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' + (right ? '<div class="phead-r">' + right + '</div>' : '') + '</div>';
}
function tabs(wsKey, cur, extra){
  const ws = WS[wsKey]; if (!ws || !ws.tabs || !ws.tabs.length) return '';
  return '<div class="wtabs">' + ws.tabs.map(t => {
    const n = tabCount(t.page);
    return '<button class="wtab' + (cur === t.page ? ' on' : '') + '" data-go="' + t.page + '">' + t.label + (n ? '<span class="n">' + n + '</span>' : '') + '</button>';
  }).join('') + (extra ? '<span class="wt-r">' + extra + '</span>' : '') + '</div>';
}
function btn(label, cls, act, arg, attrs){
  return '<button class="btn ' + (cls || 'ghost') + '"' + (act ? ' data-act="' + act + '"' : '') + (arg != null && arg !== '' ? ' data-arg="' + esc(String(arg)) + '"' : '') + (attrs ? ' ' + attrs : '') + '>' + label + '</button>';
}
function tabCount(page){
  switch (page) {
    case 'topics': return state.topics.filter(t => t.status !== '已忽略').length;
    case 'signals': return SIGNALS.length;
    case 'rd': return state.rd.filter(r => r.status === '待拍板').length;
    case 'plan': return planSeeds().length;
    case 'studio': return state.contents.length;
    case 'research': return SAMPLES.length + state.pool.length;
    case 'assets': return state.contents.length;
    case 'review': return state.contents.filter(c => c.status === '审核中').length;
    case 'schedule': return schedItems().filter(r => r.status !== '已发布').length;
    case 'retro': return state.contents.filter(c => state.publish.some(p => p.contentId === c.id) || (state.effects[c.id] && state.effects[c.id].length)).length;
    default: return 0;
  }
}

const RENDER = {};

/* ---------------- 01 市场指挥中心（V2 首页专项） ---------------- */
const HOME_TRENDS = [
  { name: '情绪消费趋势', desc: '平安夜 × 初雪的情绪共鸣', topics: ['BP-1223-007', 'BP-1223-004'], fresh: true },
  { name: '节日礼赠需求', desc: '跨年与元旦的礼盒 / 聚会场景', topics: ['BP-1223-006'], fresh: false },
  { name: '治愈系消费增长', desc: '轻负担下午茶需求', topics: ['BP-1223-003'], fresh: false },
  { name: '冬季内容热点', desc: '草莓季与初雪话题内容', topics: ['BP-1223-002', 'BP-1223-007'], fresh: false },
  { name: '新兴消费偏好', desc: '小份 / 单杯 / 分量明确', topics: ['BP-1223-005', 'BP-1223-006'], fresh: true }
];
const TOPIC_TREND = { 'BP-1223-007': '情绪消费趋势', 'BP-1223-004': '平安夜打卡热', 'BP-1223-002': '冬季内容热点', 'BP-1223-005': '新兴消费偏好', 'BP-1223-006': '节日礼赠需求', 'BP-1223-003': '治愈系消费增长' };
const HOME_KEYDATES = [
  { md: '12-24', name: '平安夜', cal: 2, note: '初雪 × 平安夜叠加，窗口收窄' },
  { md: '12-25', name: '圣诞', cal: 1, note: '节日当天，内容需提前排期' },
  { md: '12-31', name: '跨年', cal: 2, note: '跨年倒数 + 聚会场景' },
  { md: '01-01', name: '元旦', cal: 1, note: '假期首日，礼赠与打卡延续' }
];
const HOME_BASE_UTC = Date.UTC(2026, 11, 24);
const HOME_FB_POS = [[56, 20], [80, 34], [83, 62], [62, 82], [40, 72], [35, 40]];
let HOME_NODE_STATUS = THEMES.sky.nodeStatusHex;
function setHomeNodeStatus(map){ HOME_NODE_STATUS = map; }
function homeActive(){ return state.topics.filter(t => t.status !== '已忽略'); }
function homeNodeTopics(){ return homeActive().slice().sort((a, b) => b.heat - a.heat).slice(0, 6); }
function homePad2(n){ return String(n).padStart(2, '0'); }
function homeDateLabel(i){ const d = new Date(HOME_BASE_UTC + i * 864e5); return homePad2(d.getUTCMonth() + 1) + '-' + homePad2(d.getUTCDate()); }
function homeWeekday(i){ return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][new Date(HOME_BASE_UTC + i * 864e5).getUTCDay()]; }
function homeDateLabels(days){ const a = []; for (let i = 0; i < days; i++) a.push(homeDateLabel(i)); return a; }

/* 演示估算：窗口内仍有效的爆点卡 + 每日预计新增（日常信号水位 1 + 公开日历节点） */
function homeSeries(days){
  const active = homeActive(); const out = [];
  for (let i = 0; i < days; i++){
    const label = homeDateLabel(i);
    const kd = HOME_KEYDATES.find(k => k.md === label) || null;
    const cover = active.filter(t => t.remain > i).length;
    const add = 1 + (kd ? kd.cal : 0);
    out.push({ i, label, weekday: homeWeekday(i), cover, add, cal: kd ? kd.cal : 0, potential: cover + add, key: kd });
  }
  return out;
}

function homeTasks(){
  const out = []; const active = homeActive();
  active.filter(t => t.status === '待认领').forEach(t => out.push({ kind: '认领', icon: 'signal', t: t.short + ' · 待认领爆点', s: '热度 ' + t.heat + ' · 窗口余 ' + t.remain + ' 天 · AI 建议 ' + t.sug + ' · ' + ROUTES[t.sug].name, go: 'topic', arg: t.id }));
  active.filter(t => t.status === '待分流').forEach(t => out.push({ kind: '分流', icon: 'target', t: t.short + ' · 已认领待确认分流', s: (t.owner ? '认领人 ' + t.owner + ' · ' : '') + 'AI 建议 ' + t.sug, go: 'topic', arg: t.id }));
  state.rd.filter(r => r.status === '待拍板').forEach(r => out.push({ kind: '拍板', icon: 'box', t: r.name + ' · 研发待拍板', s: '补齐六项后由产品经理立项 / 搁置（当前拍板人：' + state.role + '）', go: 'rd', arg: r.id }));
  state.contents.filter(c => c.status === '草稿').forEach(c => {
    const reds = issueListOf(curVer(c)).filter(i => i.level === 'red').length;
    if (reds) out.push({ kind: '改稿', icon: 'pen', t: c.id + ' 草稿有 ' + reds + ' 项红色问题', s: '改完才能提交审核 · 审核绑定当前版本', go: 'studio', arg: c.id });
  });
  state.contents.filter(c => c.status === '审核中').forEach(c => {
    const sg = signsOf(c);
    if (!(sg.legal && sg.ops)) out.push({ kind: '签字', icon: 'shield', t: c.id + ' 待法务 / 运营双签', s: '法务' + (sg.legal ? '已签' : '待签') + ' · 运营' + (sg.ops ? '已签' : '待签'), go: 'review', arg: c.id });
  });
  state.schedule.filter(s => s.status === '已排期').forEach(s => out.push({ kind: '发布', icon: 'clock', t: '排期到点 · 人工发布登记', s: (s.time || '—') + ' · ' + (s.account || '德罗心官方号'), go: 'schedule', arg: null }));
  state.schedule.filter(s => s.status === '待重审').forEach(s => { const cc = content(s.contentId); out.push({ kind: '重审', icon: 'alert', t: '排期回退 · 待重新送审', s: (cc ? cc.id : s.contentId) + ' 回执失效，需重新双签', go: 'review', arg: s.contentId }); });
  return out;
}

function homeStats(){
  const active = homeActive();
  const trends = HOME_TRENDS.filter(tr => tr.topics.some(id => { const tt = state.topics.find(x => x.id === id); return tt && tt.status !== '已忽略'; }));
  const freshTrends = trends.filter(tr => tr.fresh).length;
  const freshTopics = active.filter(t => t.fresh).length;
  const pend = active.filter(t => t.status === '待认领').length;
  const high = active.filter(t => t.grade === '高潜' || t.grade === '增长');
  const highEval = high.filter(t => ['待认领', '待分流', '待研发评估'].includes(t.status)).length;
  const projects = active.filter(t => t.status === '已立项' || t.status === '待策划').length;
  const tasks = homeTasks();
  const kc = {}; tasks.forEach(k => { kc[k.kind] = (kc[k.kind] || 0) + 1; });
  const taskBrief = ['认领', '拍板', '改稿', '签字', '发布', '重审', '分流'].filter(k => kc[k]).map(k => k + ' ' + kc[k]).join(' · ') || '当前无待办';
  return { trends: trends.length, freshTrends, freshTopics, active: active.length, pend, high: high.length, highEval, projects, tasks, taskBrief };
}

function homeTopbarHTML(){
  const nt = homeTasks().length;
  const paused = !!state.aiPaused;
  return '<button class="m-menu" type="button" data-act="m-menu" aria-label="打开导航">' + icon('menu', 18) + '</button>'
    + '<div class="ht-l"><b>德罗心 AI 市场指挥中心</b><span>DeLuoSim AI Market Command Center</span></div>'
    + '<div class="ht-r">'
    + '<button class="theme-btn" type="button" data-act="theme-open" title="切换德罗心品牌主题色"><i class="theme-dot"></i><span>' + esc(THEMES.get(HOME_THEME).name) + '</span></button>'
    + '<button class="ht-status' + (paused ? ' pause' : '') + '" type="button" data-act="home-status" title="点击暂停 / 恢复星图动态"><i></i><span>' + (paused ? 'AI 感知已暂停' : 'AI 感知运行中') + '</span><em>最近更新 12-23 09:40</em></button>'
    + '<span class="demo">演示数据</span>'
    + '<button class="ht-ico" type="button" data-act="home-bell" aria-label="消息通知" title="待处理提醒">' + icon('bell', 15) + (nt ? '<i class="n">' + nt + '</i>' : '') + '</button>'
    + '<button class="ht-user" type="button" data-act="home-user" title="个人与角色"><span class="avatar">书</span><span class="hu-t"><b>书航</b><small>' + esc(state.role) + '</small></span>' + icon('chevronDown', 12) + '</button>'
    + '</div>';
}

function homeKpiHTML(){
  const mode = state.homeKpiMode || 'ready';
  if (mode === 'loading') {
    return [0, 1, 2, 3].map(() => '<div class="hkpi hkpi-blue is-loading" aria-busy="true">'
      + '<span class="hkpi-top"><span class="hkpi-sk sq"></span><span class="hkpi-sk tag"></span></span>'
      + '<span class="hkpi-sk num"></span><span class="hkpi-sk lbl"></span><span class="hkpi-sk sub"></span></div>').join('');
  }
  if (mode === 'error') {
    return HOME_KPI_META.map(m => '<button class="hkpi hkpi-' + m.theme + ' is-error" type="button" data-act="home-kpi-retry" data-arg="' + m.key + '" aria-label="' + m.title + ' 加载失败，点击重试">'
      + '<span class="hkpi-top"><span class="hkpi-ic">' + icon('alert', 18) + '</span><span class="hkpi-tag err"><i></i>加载失败</span></span>'
      + '<span class="hkpi-v"><b>—</b></span><span class="hkpi-l">' + m.title + '</span>'
      + '<span class="hkpi-foot"><span class="hkpi-n">数据加载失败 · 点击重试</span><span class="hkpi-go">' + icon('refresh', 14) + '</span></span></button>').join('');
  }
  const res = computeHomeKpis(new Date(), state);
  const cards = mode === 'empty'
    ? res.cards.map(c => Object.assign({}, c, { value: 0, noteParts: [{ t: '暂无有效数据 · 如实显示' }] }))
    : res.cards;
  return cards.map(k => {
    const noteHtml = k.noteParts.map(p => '<span class="np ' + (p.cls || '') + '">' + esc(p.t) + '</span>').join('');
    const tip = '<span class="hkpi-tip" role="tooltip"><span class="kt-h"><b>指标说明与统计口径</b><em>' + esc(res.meta.label) + '</em></span>'
      + '<span class="kt-m">' + esc(k.meaning) + '</span>'
      + '<span class="kt-r">' + k.rules.map(r => '<span>' + esc(r) + '</span>').join('') + '</span>'
      + '<span class="kt-go">点击前往：' + esc(k.goLabel) + '</span></span>';
    return '<button class="hkpi hkpi-' + k.theme + '" type="button" data-act="home-kpi" data-arg="' + k.key + '" aria-label="' + k.title + ' ' + k.value + ' ' + k.unit + '">'
      + '<span class="hkpi-top"><span class="hkpi-ic">' + icon(k.icon, 18) + '</span><span class="hkpi-tag"><i></i>' + k.tag + '</span></span>'
      + '<span class="hkpi-v"><b>' + k.value + '</b><em>' + k.unit + '</em></span>'
      + '<span class="hkpi-l">' + k.title + '</span>'
      + '<span class="hkpi-foot"><span class="hkpi-n">' + noteHtml + '</span><span class="hkpi-go">' + icon('arrowRight', 14) + '</span></span>'
      + tip + '</button>';
  }).join('');
}

/* 卡片2跳转目标：市场情报与爆点（爆点池内自动定位 AI 热门趋势） */
function homeHotTrendsHTML(){
  const card = computeHomeKpis(new Date(), state).cards.find(c => c.key === 'trend');
  const list = card.list || [];
  const items = list.map(t => '<div class="card hott-card">'
    + '<div class="ht-top"><b>' + esc(t.name) + '</b><span class="sp"></span>'
    + (t.freshOk ? '<span class="tag blue">今日新增</span>' : '') + (t.strongOk ? '<span class="tag leaf">强信号</span>' : '<span class="tag gray">普通聚类</span>') + '</div>'
    + '<div class="ht-meta">聚类信号证据 <b>' + t.signalCount + '</b> 条 · 归属爆点 ' + esc(t.topicId) + '</div>'
    + '<div class="ht-sec"><em>相关内容</em><ul>' + t.related.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul></div>'
    + '<div class="ht-sec"><em>数据来源</em><p>' + t.sources.map(s => '<span class="tag out">' + esc(s) + '</span>').join(' ') + '</p></div>'
    + '<div class="ht-sec"><em>分析依据</em><p class="ht-basis">' + esc(t.basis) + '</p></div>'
    + '<div class="ht-foot"><span class="small muted">每个趋势均可追溯公开来源与聚类依据</span><button type="button" class="btn subtle xs" data-go="topic" data-arg="' + t.topicId + '">查看爆点详情 ' + icon('arrowRight', 12) + '</button></div>'
    + '</div>').join('');
  return '<div class="hott-wrap" data-hot-trends="1">'
    + '<div class="note blue" style="margin-top:12px">' + icon('zap', 14) + '<div><b>已自动定位 AI 热门趋势：</b>当前 ' + list.length + ' 个热门趋势（新增 ' + card.metrics.fresh + ' 个 · 强信号 ' + card.metrics.strong + ' 个），全部基于 ≥2 条有效信号聚类；单篇笔记或孤立关键词不计入。<button type="button" class="link-btn" data-act="pool-hot">查看全部爆点</button></div></div>'
    + '<div class="hott-grid">' + items + '</div></div>';
}

/* 卡片4跳转：团队任务处理面板（任务名称 / 负责人 / 截止时间 / 当前状态 / 逾期提示） */
function homeTeamTasksHTML(filter){
  const f = filter || state.taskFilter || 'all';
  const card = computeHomeKpis(new Date(), state).cards.find(c => c.key === 'task');
  const all = card.list || [];
  const nowMs = Date.now();
  const cnt = s => all.filter(t => t.status === s).length;
  const od = all.filter(t => t.dueAt < nowMs);
  const chips = [
    ['all', '全部', all.length], ['待认领', '待认领', cnt('待认领')], ['待审核', '待审核', cnt('待审核')],
    ['待发布', '待发布', cnt('待发布')], ['overdue', '已逾期', od.length]
  ].map(c => '<button type="button" class="fchip' + (f === c[0] ? ' on' : '') + '" data-act="task-filter" data-arg="' + c[0] + '">' + c[1] + ' <b>' + c[2] + '</b></button>').join('');
  const rows = all.filter(t => f === 'all' ? true : (f === 'overdue' ? t.dueAt < nowMs : t.status === f));
  const stCls = { '待认领': 'blue', '待审核': 'honey', '待发布': 'leaf' };
  const html = rows.map(t => {
    const late = t.dueAt < nowMs;
    return '<button type="button" class="team-task' + (late ? ' late' : '') + '" data-act="team-task-go" data-arg="' + t.id + '">'
      + '<span class="tt-main"><b>' + esc(t.title) + '</b><span class="tt-meta"><span>' + icon('user', 11) + ' 负责人：' + esc(t.owner) + '</span><span class="tt-due">' + icon('clock', 11) + ' 截止 ' + kpiFmtDT(t.dueAt) + '</span></span></span>'
      + '<span class="tt-side">' + tag(t.status, stCls[t.status] || 'gray') + (late ? '<span class="tag red tt-od">已逾期</span>' : '') + icon('arrowRight', 13) + '</span></button>';
  }).join('');
  return '<div class="filters" style="margin-top:0">' + chips + '</div>'
    + '<div class="team-task-list" style="margin-top:11px">' + (html || '<div class="empty" style="padding:24px"><b>该分类下暂无待办</b>只统计未完成、未关闭的有效任务。</div>') + '</div>'
    + '<div class="note" style="margin-top:12px">' + icon('info', 13) + '<div><b>统计口径（演示数据）：</b>只统计尚未完成、尚未关闭的任务，按任务 ID 去重；当前有效待办 <b>' + all.length + '</b> 项（待认领 ' + card.metrics.claim + ' · 待审核 ' + card.metrics.review + ' · 待发布 ' + card.metrics.publish + '），其中逾期 <b>' + card.metrics.overdue + '</b> 项以红色标出。点击任务进入对应业务页面处理。</div></div>';
}

function homeTipHTML(t){
  const st = HOME_NODE_STATUS[t.status] || { hex: '#2A6C9F', label: t.status };
  const srcs = t.src.map(k => SRC[k] ? SRC[k].name : k).join(' · ');
  return '<div class="ht-tip-k"><i style="background:' + st.hex + '"></i>' + esc(TOPIC_TREND[t.id] || '市场趋势') + ' · ' + esc(st.label) + '</div>'
    + '<b>' + esc(t.title) + '</b>'
    + '<div class="ht-tip-m"><span>热度 <b>' + t.heat + '</b></span><span>窗口余 <b>' + t.remain + '</b> 天</span><span>公开证据 <b>' + t.evidence.length + '</b> 条</span></div>'
    + '<p>来源：' + esc(srcs) + ' · AI 建议 ' + t.sug + ' ' + esc(ROUTES[t.sug].name) + '</p>'
    + '<small>点击查看爆点详情 →</small>';
}

function homeHeroHTML(){
  const nodes = homeNodeTopics();
  const labels = nodes.map((t, i) => {
    const p = HOME_FB_POS[i] || [60, 50];
    const st = HOME_NODE_STATUS[t.status] || { hex: '#2A6C9F' };
    const dot = t.grade === '高潜' ? 'var(--gold)' : st.hex;
    return '<button class="hero-label" type="button" data-go="topic" data-arg="' + t.id + '" data-node="' + t.id + '" style="left:' + p[0] + '%;top:' + p[1] + '%"><i style="background:' + dot + '"></i><span>' + esc(TOPIC_TREND[t.id] || t.short) + '</span><b>' + t.heat + '</b></button>';
  }).join('');
  const vis = nodes.filter(t => t.status !== '已忽略').length;
  return '<section class="hero" id="homeHero" aria-label="AI 市场感知星图">'
    + '<div class="hero-bg" aria-hidden="true"></div>'
    + '<div class="hero-stage" id="heroStage"></div>'
    + '<div class="hero-fallback" aria-hidden="true"><div class="fb-orb" data-go="topics" role="button" aria-label="进入市场情报总览"><img src="__IMG_LOGO_MARK__" alt="德罗心"></div></div>'
    + '<div class="hero-copy">'
    + '<div class="hero-eyebrow">DELORSIM · AI MARKET SENSE</div>'
    + '<h2>AI 市场感知星图</h2>'
    + '<p>未来趋势 · 消费热点 · 潜在爆点</p>'
    + '<div class="hero-sub">AI 持续读取公开市场信号，把趋势、需求与潜在爆点放到同一张空间感知图上；每个节点都可追溯到公开来源。</div>'
    + '<button class="btn primary hero-cta" type="button" data-go="topics">' + icon('spark', 14) + ' 让 AI 发现下一个增长机会</button>'
    + '</div>'
    + '<div class="hero-labels" id="heroLabels">' + labels + '</div>'
    + '<div class="hero-tip" id="heroTip" hidden></div>'
    + '<div class="hero-foot"><div class="hero-legend"><span><i class="lg-dot d1"></i>待认领</span><span><i class="lg-dot d2"></i>评估中</span><span><i class="lg-dot d3"></i>已立项</span><span><i class="lg-dot d4"></i>高潜机会</span><span class="lg-note">节点大小 = 外部热度 · 共 ' + vis + ' 个在途节点</span></div>'
    + '<div class="hero-hint">' + icon('radar', 12) + '拖动旋转 · 悬停查看依据 · 点击星核进入市场情报</div></div>'
    + '</section>';
}

function homeStageCounts(){
  const active = homeActive();
  return [
    { n: active.filter(t => t.status === '待认领').length, l: '待认领', s: '公开信号合并成爆点卡，等认领', go: 'topics', arg: 'f:待认领' },
    { n: active.filter(t => t.status === '待分流' || t.status === '待研发评估').length, l: '待评估', s: '确认四路分流 / 研发待拍板', go: 'rd', arg: null },
    { n: active.filter(t => t.status === '待策划' || t.status === '已立项').length, l: '待出方案', s: '进入 AI 营销策划生成角度', go: 'plan', arg: null },
    { n: state.contents.filter(c => c.status === '审核中' || c.status === '已通过').length, l: '待审核 / 待投放', s: '双签回执 → 排期 → 人工发布', go: 'review', arg: null }
  ];
}

const HOME_STAGE_THEMES = ['hkpi-blue', 'hkpi-violet', 'hkpi-green', 'hkpi-amber'];
function homePipeHTML(){
  const st = homeStageCounts(); const total = st.reduce((s, x) => s + x.n, 0);
  return '<div class="hpipe hglass hkpi-blue">'
    + '<div class="hpipe-h"><span class="hcard-tt"><span class="hglass-ic hpipe-ic">' + icon('layers', 17) + '</span><h3>爆点机会管线</h3><span class="hpipe-en">OPPORTUNITY PIPELINE</span></span>'
    + '<span class="more hpipe-more" data-go="topics" data-arg="board">查看机会看板 →</span></div>'
    + '<div class="hpipe-note">在途 <b>' + total + '</b> 个关键卡点 · 认领 / 分流 / 拍板 / 排期 / 发布均需人工确认，系统不自动推进。</div>'
    + '<div class="hstages">' + st.map((x, i) => '<button type="button" class="hstage hg-stage ' + HOME_STAGE_THEMES[i] + (x.n ? '' : ' zero') + '" data-act="home-stage" data-arg="' + i + '"><span class="hs-n">' + x.n + '</span><span class="hs-b"><b>' + x.l + '</b><small>' + esc(x.s) + '</small></span></button>').join('') + '</div></div>';
}

function homeTrendCardHTML(){
  const days = +(state.homeRange || 7);
  const series = homeSeries(days);
  let pickI = state.homeTrendPick == null ? 0 : +state.homeTrendPick;
  if (isNaN(pickI) || pickI < 0 || pickI >= days) pickI = 0;
  const pick = series[pickI];
  let peakI = 0; series.forEach((d, i) => { if (d.potential > series[peakI].potential) peakI = i; });
  const peak = series[peakI];
  const first = series[0].potential, last = series[days - 1].potential;
  const dir = last < first ? '冲高后回落' : (last > first ? '逐步走高' : '基本持平');
  const addPeak = series.reduce((m, d) => Math.max(m, d.add), 0);
  const keyDates = series.filter(d => d.key);
  const W = 640, H = 112, pl = 30, pr = 14, pt = 8, pb = 18;
  const pw = W - pl - pr, ph = H - pt - pb;
  const maxV = Math.max(4, Math.max.apply(null, series.map(d => d.potential)));
  const yMax = Math.ceil(maxV / 2) * 2;
  const X = i => pl + (days === 1 ? pw / 2 : i * pw / (days - 1));
  const Y = v => pt + ph - (v / yMax) * ph;
  const linePts = series.map((d, i) => X(i).toFixed(1) + ',' + Y(d.potential).toFixed(1)).join(' ');
  const areaPath = 'M' + X(0).toFixed(1) + ',' + (pt + ph) + ' L' + series.map((d, i) => X(i).toFixed(1) + ',' + Y(d.potential).toFixed(1)).join(' L') + ' L' + X(days - 1).toFixed(1) + ',' + (pt + ph) + ' Z';
  let grid = '';
  for (let g = 0; g <= 4; g++){
    const v = yMax * g / 4; const y = Y(v);
    grid += '<line x1="' + pl + '" y1="' + y.toFixed(1) + '" x2="' + (W - pr) + '" y2="' + y.toFixed(1) + '" stroke="var(--line-soft)" stroke-width="1"' + (g === 0 ? '' : ' stroke-dasharray="2 4"') + '/>'
      + (g === 0 ? '' : '<text class="hchart-y" x="' + (pl - 7) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end">' + (Math.round(v * 10) / 10) + '</text>');
  }
  const bw = Math.max(3, Math.min(9, pw / days * 0.34));
  const bars = series.map((d, i) => '<rect x="' + (X(i) - bw / 2).toFixed(1) + '" y="' + Y(d.add).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, (pt + ph) - Y(d.add)).toFixed(1) + '" rx="2" fill="var(--line2)" opacity="' + (i === pickI ? '.95' : '.62') + '"/>').join('');
  const labelStep = days <= 7 ? 1 : (days <= 14 ? 2 : 5);
  const xlabels = series.map((d, i) => (i % labelStep === 0 || i === days - 1) ? '<text class="hchart-x" x="' + X(i).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle"' + (i === pickI ? ' fill="var(--blue-deep)" font-weight="700"' : '') + '>' + d.label + '</text>' : '').join('');
  const dots = series.map((d, i) => '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(d.potential).toFixed(1) + '" r="' + (i === pickI ? 4.4 : (days <= 7 ? 2.6 : 2)) + '" fill="' + (i === pickI ? 'var(--blue-deep)' : 'var(--surface)') + '" stroke="var(--blue)" stroke-width="' + (i === pickI ? 2.2 : 1.6) + '"/>').join('');
  const hits = series.map((d, i) => '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(d.potential).toFixed(1) + '" r="' + Math.max(8, Math.min(13, pw / days / 2)).toFixed(1) + '" fill="transparent" data-act="home-trend-pick" data-arg="' + i + '" style="cursor:pointer"><title>' + d.label + ' ' + d.weekday + '：窗口内 ' + d.cover + ' 张 + 预计新增 ' + d.add + ' 张 = 潜在 ' + d.potential + ' 张' + (d.key ? '（' + d.key.name + '）' : '') + '</title></circle>').join('');
  const pickLine = pick.key ? '<line x1="' + X(pickI).toFixed(1) + '" y1="' + pt + '" x2="' + X(pickI).toFixed(1) + '" y2="' + (pt + ph) + '" stroke="var(--sky)" stroke-width="1" stroke-dasharray="3 4"/>' : '';
  const aria = '未来 ' + days + ' 天潜在爆点趋势：峰值 ' + peak.label + ' ' + peak.potential + ' 个，' + dir;
  const svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria) + '">'
    + '<defs><linearGradient id="htArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky)" stop-opacity=".42"/><stop offset="1" stop-color="#8AB7E3" stop-opacity=".03"/></linearGradient></defs>'
    + grid + bars + pickLine
    + '<path d="' + areaPath + '" fill="url(#htArea)"/>'
    + '<polyline points="' + linePts + '" fill="none" stroke="var(--blue)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>'
    + dots + xlabels + hits + '</svg>';
  const detail = '<div class="htrend-detail"><b>' + pick.label + ' ' + pick.weekday + (pick.key ? ' · ' + pick.key.name : '') + '</b><span class="bd">窗口内 ' + pick.cover + ' 张</span><span>+</span><span class="bd">预计新增 ' + pick.add + ' 张</span><span>=</span><span>潜在 <b>' + pick.potential + '</b> 个</span>' + (pick.key ? '<span class="muted">· ' + esc(pick.key.note) + '</span>' : '') + '</div>';
  const keys = keyDates.length ? '<div class="hkeys"><span class="hk2">重要日期</span>' + keyDates.map(d => '<button type="button" class="hkey' + (d.label === pick.label ? ' on' : '') + '" data-act="home-keydate" data-arg="' + d.label + '"><i></i>' + d.label + ' ' + esc(d.key.name) + '</button>').join('') + '</div>' : '';
  return '<div class="hcard-h"><div class="hcard-tt"><span class="hglass-ic">' + icon('chart', 16) + '</span><h3>未来爆点趋势</h3><span class="hk">NEXT HOTSPOTS · 演示估算</span></div><div class="hseg" role="group" aria-label="时间范围">' + [7, 14, 30].map(n => '<button type="button" class="' + (days === n ? 'on' : '') + '" data-act="home-range" data-arg="' + n + '" aria-pressed="' + (days === n) + '">' + n + ' 天</button>').join('') + '</div></div>'
    + '<div class="htrend-sum"><div class="hts-i"><small>峰值</small><b>' + peak.potential + '<small>个</small></b></div><div class="hts-i"><small>峰值日期</small><em>' + peak.label + ' ' + peak.weekday + '</em></div><div class="hts-i"><small>走势</small><em>' + dir + '</em></div><div class="hts-i"><small>预计新增峰值</small><b>' + addPeak + '<small>张 / 日</small></b></div></div>'
    + '<div class="htrend-chart">' + svg + '</div><div class="htrend-info">' + detail + keys + '</div>'
    + '<div class="hcard-foot">口径：窗口内有效爆点卡（' + homeActive().length + ' 张）+ 每日预计新增（日常水位 1 + 公开日历节点）；演示估算，不是销量预测。</div>';
}

function homeOppsHTML(){
  const active = homeActive();
  const list = active.slice().sort((a, b) => {
    const ga = a.grade === '高潜' ? 0 : (a.grade === '增长' ? 1 : 2), gb = b.grade === '高潜' ? 0 : (b.grade === '增长' ? 1 : 2);
    return ga - gb || b.heat - a.heat;
  }).slice(0, 3);
  const rows = list.map((t, i) => {
    const gcls = t.grade === '高潜' ? 'honey' : (t.grade === '增长' ? 'blue' : 'deep');
    return '<button type="button" class="hopp" data-go="topic" data-arg="' + t.id + '">'
      + '<div class="hopp-top"><span class="hopp-rk">0' + (i + 1) + '</span>' + tag(esc(TOPIC_TREND[t.id] || '市场趋势'), 'blue') + '<span class="tag ' + gcls + '">' + esc(t.grade) + '机会</span>' + statusTag(t.status) + '<span class="ar">' + icon('arrowRight', 13) + '</span></div>'
      + '<h4>' + esc(t.title) + '</h4><p>' + esc(t.sugWhy) + '</p>'
      + '<div class="hopp-m"><span>AI 建议 <b>' + t.sug + ' · ' + ROUTES[t.sug].name + '</b></span><span>·</span><span>热度 <b>' + t.heat + '</b></span><span>·</span><span>窗口余 <b>' + t.remain + '</b> 天</span><span>·</span><span>' + t.evidence.length + ' 条公开证据</span></div></button>';
  }).join('');
  return '<div class="hcard-h"><div class="hcard-tt"><span class="hglass-ic">' + icon('spark', 16) + '</span><h3>高潜商业机会</h3><span class="hk">OPPORTUNITY RADAR</span></div><button type="button" class="more" data-go="topics" data-arg="board">全部机会 ' + active.length + ' 张 →</button></div>'
    + '<div class="hopp-list">' + (rows || '<div class="empty" style="padding:20px"><b>暂无高潜机会</b>可去爆点池查看全部。</div>') + '</div>';
}

function homeTaskListHTML(){
  const tasks = homeTasks();
  if (!tasks.length) return '<div class="empty" style="padding:22px"><b>暂无待处理任务</b>去爆点池看看新的公开信号。</div>';
  return '<div class="htask-list">' + tasks.map(k => '<button type="button" class="htask" data-go="' + k.go + '"' + (k.arg ? ' data-arg="' + k.arg + '"' : '') + '><span class="tk-i">' + icon(k.icon, 13) + '</span><span class="tk-t"><b>' + esc(k.t) + '</b><small>' + esc(k.s) + '</small></span><span class="tk-go">' + icon('arrowRight', 12) + '</span></button>').join('') + '</div>';
}

RENDER.home = function(){
  return '<div class="home">'
    + '<div class="home-sky" aria-hidden="true"><span class="sky-cloud c1"></span><span class="sky-cloud c2"></span><span class="sky-cloud c3"></span><span class="sky-beam"></span></div>'
    + '<section class="home-kpis" aria-label="核心市场指标">' + homeKpiHTML() + '</section>'
    + homeHeroHTML()
    + homePipeHTML()
    + '<div class="hbottom"><section class="hcard hglass hkpi-violet" id="homeTrendCard" aria-label="未来爆点趋势">' + homeTrendCardHTML() + '</section><section class="hcard hglass hkpi-amber" id="homeOppsCard" aria-label="高潜商业机会">' + homeOppsHTML() + '</section></div>'
    + '<div class="home-disclaim">' + icon('info', 13) + '<span>演示数据：趋势主题、热度、窗口与节点均为公开信息或人工样本的估计值，不是销量预测；品牌 SKU、库存、产能与经营数据一律「待接入 / 待品牌确认」，商业增量全部「待测算」。</span></div>'
    + '</div>';
};

/* ---------------- 02 爆点池 ---------------- */
function poolList(){
  const q = (state.poolQ || '').trim().toLowerCase();
  return state.topics.filter(t => {
    if (state.poolF !== 'all' && t.status !== state.poolF) return false;
    if (!q) return true;
    const hay = [t.id, t.title, t.short, t.why, t.sugWhy, t.grade, t.status, t.route || ''].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  });
}
RENDER.topics = function(){
  const srcN = { xhs: 0, comp: 0, algo: 0 };
  SIGNALS.forEach(s => { srcN[s.src]++; });
  const activeN = state.topics.filter(t => t.status !== '已忽略').length;
  const F = [['all', '全部'], ['待认领', '待认领'], ['待分流', '待分流'], ['待研发评估', '待研发评估'], ['已立项', '已立项'], ['已忽略', '已忽略']];
  const hotN = computeHomeKpis(new Date(), state).cards.find(c => c.key === 'trend').value;
  const chips = '<button class="fchip' + (state.poolHot ? ' on' : '') + '" data-act="pool-hot" data-arg="1">' + icon('zap', 12) + ' AI 热门趋势 <b>' + hotN + '</b></button>' + F.map(f => {
    const n = f[0] === 'all' ? state.topics.length : state.topics.filter(t => t.status === f[0]).length;
    return '<button class="fchip' + (!state.poolHot && state.poolF === f[0] ? ' on' : '') + '" data-act="pool-filter" data-arg="' + f[0] + '">' + f[1] + ' <b>' + n + '</b></button>';
  }).join('');
  const list = poolList();
  const cards = list.map(t => {
    const ev = t.evidence.slice(0, 2).map(e => '<li><b>' + SRC[e.s].name + '</b><span>' + esc(stripTags(e.text)) + '</span></li>').join('');
    const route = t.route || null;
    const cls = route ? (ROUTES[route].cls) : (ROUTES[t.sug].cls);
    let split;
    if (t.status === '已忽略') split = '<div class="split gray" style="background:var(--mist);color:var(--sub)"><span>已忽略</span>不计入管线</div>';
    else if (route && route !== t.sug) split = '<div class="split ' + cls + '"><span>已改道 ' + route + '</span>' + ROUTES[route].name + '（AI 原建议 ' + t.sug + '）</div>';
    else if (route) split = '<div class="split ' + cls + '"><span>' + (t.status === '待认领' ? 'AI 建议 ' : '分流 ') + route + '</span>' + ROUTES[route].name + '</div>';
    else split = '<div class="split ' + cls + '"><span>AI 建议 ' + t.sug + '</span>' + ROUTES[t.sug].name + '</div>';
    let action = '';
    if (t.status === '待认领') action = btn('认领', 'subtle xs', 'topic-claim', t.id) + btn('忽略', 'ghost xs', 'topic-ignore', t.id);
    else if (t.status === '待分流') action = '<span class="link" data-go="topic" data-arg="' + t.id + '">去确认分流 →</span>';
    else if (t.status === '待研发评估') action = btn('去研发评估', 'subtle xs', 'rd-jump', t.id);
    else if (t.status === '待策划') action = btn('去策划', 'subtle xs', null, null, 'data-go="plan" data-arg="topic:' + t.id + '"');
    else if (t.status === '已立项') { const cd = state.cards.find(c => c.topicId === t.id); action = cd ? btn('去策划', 'subtle xs', 'plan-card', cd.id) : '<span class="done">已立项</span>'; }
    else if (t.status === '观察中') action = '<span class="link" data-go="topic" data-arg="' + t.id + '">看观察记录 →</span>';
    else if (t.status === '线下处理') action = '<span class="done">线下处理中</span>';
    else if (t.status === '已搁置') action = '<span class="done">已搁置</span>';
    else action = '<span class="done">已忽略</span>';
    return '<div class="bc card' + (t.key ? ' key' : '') + '" data-go="topic" data-arg="' + t.id + '">'
      + '<div class="bc-top">' + srcTags(t.src) + gradeTag(t.grade) + '<span class="win' + (t.remain <= 4 ? ' hot' : '') + '">' + esc(t.window) + ' · 余 ' + t.remain + ' 天</span></div>'
      + '<h3>' + esc(t.title) + '</h3>'
      + '<ul class="ev">' + ev + '</ul>'
      + split
      + '<div class="bc-foot"><span class="heat">热度<b>' + t.heat + '</b></span>' + statusTag(t.status) + '<span class="sp"></span>' + action + '</div>'
      + '</div>';
  }).join('');
  const grid = cards || '<div class="empty" style="grid-column:1/-1"><b>没有符合条件的爆点</b>试试切换状态筛选，或清空搜索关键词。</div>';

  const isBoard = state.poolView === 'board';
  const seg = '<div class="seg" role="group" aria-label="切换视图">'
    + '<button class="seg-b' + (!isBoard ? ' on' : '') + '" data-act="pool-view" data-arg="card" aria-pressed="' + (!isBoard) + '">卡片视图</button>'
    + '<button class="seg-b' + (isBoard ? ' on' : '') + '" data-act="pool-view" data-arg="board" aria-pressed="' + isBoard + '">看板视图</button></div>';
  const head = pageHead('02 · 市场情报与爆点 <em>/ 爆点池</em>', '爆点池', isBoard
      ? '同一个爆点池的阶段看板：待认领 → 已认领待分流 → 研发评估中 → 已决策，用来看整体推进卡在哪。'
      : '把公开信号合并成可决策的爆点卡：每条判断都能追溯到公开来源；品牌内部信息一律标注「待品牌确认」。',
      seg + btn('看信号池 ' + SIGNALS.length + ' 条 →', 'ghost sm', null, null, 'data-go="signals"'))
    + tabs('intel', 'topics', '去重后 ' + activeN + ' 张爆点卡 · 信号 ' + SIGNALS.length + ' 条 · 最近合并 12-23 08:40');
  if (isBoard) return head + poolBoardHTML();
  return head
    + '<div class="card srcband">'
    + ['xhs', 'comp', 'algo'].map(k => '<div class="src"><span class="sq" style="background:' + SRC[k].color + '"></span><div><b>' + SRC[k].name + '</b><span>' + ({ xhs: '内容热 · 话题 / 搜索', comp: '交易热 · 公开菜单 / 详情页', algo: '日历热 · 节点 / 天气 / 回看' })[k] + '</span></div><em>' + srcN[k] + '<small>条</small></em></div>').join('')
    + '<div class="total"><span>去重合并后</span><b><strong>' + activeN + '</strong>张爆点卡</b></div>'
    + '</div>'
    + '<div class="filters">' + chips + '<span class="sp"></span><label class="search">' + icon('search', 13) + '<input type="search" data-filter="poolq" value="' + esc(state.poolQ) + '" placeholder="搜爆点 / 品类 / 状态（回车）" aria-label="搜索爆点"></label></div>'
    + (state.poolHot ? homeHotTrendsHTML() : '<div class="bgrid">' + grid + '</div>')
    + '<div class="note" style="margin-top:14px">' + icon('info', 13) + '<div><b>合并规则：</b>同一品类、同一时间窗内的多条公开信号，去重合并为 1 张爆点卡；热度 / 证据强度 / 窗口可行性为 AI 估计，不代表销量或利润。点击卡片可看证据链、AI 评估与四路分流；想看阶段推进，切到「看板视图」。</div></div>';
};

/* ---------------- 02 信号池 ---------------- */
RENDER.signals = function(){
  const q = (state.sigQ || '').trim().toLowerCase();
  const srcs = [['all', '全部来源'], ['xhs', '小红书'], ['comp', '竞品'], ['algo', '算法 / 日历']];
  const todaySigCard = computeHomeKpis(new Date(), state).cards.find(c => c.key === 'signal');
  const chips = '<button class="fchip' + (state.sigToday ? ' on' : '') + '" data-act="sig-today">' + icon('radar', 12) + ' 今日新增 <b>' + todaySigCard.value + '</b></button>' + srcs.map(s => {
    const n = s[0] === 'all' ? SIGNALS.length : SIGNALS.filter(x => x.src === s[0]).length;
    return '<button class="fchip' + (!state.sigToday && state.sigSrc === s[0] ? ' on' : '') + '" data-act="sig-filter" data-arg="' + s[0] + '">' + s[1] + ' <b>' + n + '</b></button>';
  }).join('');
  if (state.sigToday) {
    const chCls = { '小红书内容': 'red', '美团商品动态': 'honey', '消费者需求变化': 'leaf', '热门产品讨论': 'blue' };
    const tRows = todaySigCard.list.filter(s => !q || (s.title + s.channel + s.to).toLowerCase().indexOf(q) >= 0).map(s =>
      '<div class="sig-row" data-go="topic" data-arg="' + s.to + '" style="cursor:pointer">'
      + '<div>' + tag(s.channel, chCls[s.channel] || 'blue') + '</div>'
      + '<div><div class="st">' + esc(s.title) + '</div><div class="sm">今日首次发现 · 已按去重键去重（演示数据）</div></div>'
      + '<div class="small muted">有效市场信号<br>' + kpiFmtDT(s.firstSeenAt) + '</div>'
      + '<div><span class="tag out mono">' + esc(s.to) + '</span></div>'
      + '<div>' + tag('今日新增', 'blue') + '</div></div>').join('');
    return pageHead('02 · 市场情报与爆点 <em>/ 信号池 · 今日新增</em>', '信号池', '已定位今日首次发现的有效市场信号：只统计当天首次发现且去重后的信号，与历史累计采集量区分。')
      + tabs('intel', 'signals', '今日新增 ' + todaySigCard.value + ' 条 · 较昨日 ' + todaySigCard.diffText + ' · 累计追踪 ' + todaySigCard.metrics.trackedTrends + ' 个趋势 · 演示数据')
      + '<div class="filters">' + chips + '<span class="sp"></span><label class="search">' + icon('search', 13) + '<input type="search" data-filter="sigq" value="' + esc(state.sigQ) + '" placeholder="搜今日信号 / 渠道（回车）" aria-label="搜索今日信号"></label></div>'
      + '<div class="sig-list"><div class="sig-head"><span>信号渠道</span><span>信号内容（公开信息）</span><span>统计口径 · 发现时间</span><span>归属爆点</span><span>标记</span></div>'
      + (tRows || '<div class="empty" style="border:0;border-radius:0"><b>今日暂无符合条件的新增信号</b>数据不足时如实显示；可切换「全部来源」查看历史信号。</div>') + '</div>'
      + '<div class="note" style="margin-top:13px">' + icon('info', 13) + '<div><b>今日新增口径：</b>只统计当天首次发现的有效市场信号（小红书内容、美团商品动态、消费者需求变化、热门产品讨论），按去重键去重，不重复计入相同内容。点击任一行查看归属爆点详情。</div></div>';
  }
  const list = SIGNALS.filter(s => (state.sigSrc === 'all' || s.src === state.sigSrc) && (!q || (s.title + s.meta + s.type + s.to).toLowerCase().indexOf(q) >= 0));
  const rows = list.map(s => '<div class="sig-row" data-go="topic" data-arg="' + s.to + '" style="cursor:pointer">'
    + '<div>' + srcTag(s.src) + '</div>'
    + '<div><div class="st">' + esc(s.title) + '</div><div class="sm">' + esc(s.meta) + '</div></div>'
    + '<div class="small muted">' + esc(s.type) + '<br>' + esc(s.time) + '</div>'
    + '<div><span class="tag out mono">' + esc(s.to) + '</span></div>'
    + '<div>' + (s.strength ? tag(s.strength, 'leaf') : '<span class="small muted">一般</span>') + '</div>'
    + '</div>').join('');
  return pageHead('02 · 市场情报与爆点 <em>/ 信号池</em>', '信号池', '每一条公开信号都保留来源与采集时间；信号只说明外部在发生什么，不替品牌判断「能不能接」。')
    + tabs('intel', 'signals', '公开信号 ' + SIGNALS.length + ' 条 · 已归并到 ' + new Set(SIGNALS.map(s => s.to)).size + ' 张爆点卡')
    + '<div class="filters">' + chips + '<span class="sp"></span><label class="search">' + icon('search', 13) + '<input type="search" data-filter="sigq" value="' + esc(state.sigQ) + '" placeholder="搜信号 / 品类 / 爆点编号（回车）" aria-label="搜索信号"></label></div>'
    + '<div class="sig-list"><div class="sig-head"><span>来源</span><span>信号内容（公开信息）</span><span>类型 · 采集</span><span>归属爆点</span><span>强度</span></div>'
    + (rows || '<div class="empty" style="border:0;border-radius:0"><b>没有符合条件的信号</b>换个关键词或来源再试。</div>') + '</div>'
    + '<div class="note" style="margin-top:13px">' + icon('info', 13) + '<div>信号来自公开话题页、公开搜索趋势、公开日历与天气、竞品公开菜单 / 详情页（演示样本）；不包含订单、库存、成本等品牌内部数据。点击任一行进入归属爆点卡。</div></div>';
};

/* ---------------- 02 爆点详情 ---------------- */
RENDER.topic = function(){
  let t = state.topics.find(x => x.id === state.topicId);
  if (!t) { t = state.topics.find(x => x.status !== '已忽略') || state.topics[0]; state.topicId = t.id; }
  const a = t.assess;
  const score = Math.round(a.heat * 0.4 + a.ev * 0.35 + a.win * 0.25);
  const cur = state.pickRoute[t.id] || t.route || null;
  const rd = state.rd.find(r => r.topicId === t.id && r.status === '待拍板') || state.rd.find(r => r.topicId === t.id);
  const cd = state.cards.find(c => c.topicId === t.id);
  const decided = ['待策划', '待研发评估', '已立项', '观察中', '线下处理', '已搁置'].indexOf(t.status) >= 0;

  const evHTML = t.evidence.map(e => '<div class="evrow">' + srcTag(e.s) + '<div class="evtxt"><p>' + e.text + '</p><small>' + esc(e.meta) + '</small></div></div>').join('');
  const logsHTML = t.logs.map(l => '<div class="logrow"><span class="lt">' + esc(l.t) + '</span><div><b>' + esc(l.who) + '</b> ' + l.txt + '</div></div>').join('');

  const dim = (name, v) => '<div class="dim"><span class="dn">' + name + '</span><div class="dt"><i style="width:' + v + '%"></i></div><span class="dv">' + v + '</span></div>';
  const fitTag = '<div class="dim unknown"><span class="dn">品牌承接</span><div class="dt"></div><span class="dv">待确认</span></div>';
  const fitWhy = t.title.indexOf('低糖') >= 0 ? '待检测报告' : '待品牌确认';

  const ropts = ['A', 'B', 'C', 'D'].map(k => '<button class="ropt' + (t.sug === k ? ' sug' : '') + (cur === k ? ' cur' : '') + '" data-act="pick-route" data-arg="' + t.id + '|' + k + '" aria-pressed="' + (cur === k) + '"><span class="rl">' + k + '</span><span><b>' + ROUTES[k].name + '</b><span>' + ROUTES[k].desc + '</span></span>' + (t.sug === k ? '<span class="sugtag">AI 建议</span>' : '') + '<span class="tick">' + icon('check', 9) + '</span></button>').join('');

  let actions = '';
  if (t.status === '待认领') {
    actions = btn('认领爆点', 'primary', 'topic-claim', t.id) + btn('忽略', 'ghost', 'topic-ignore', t.id) + '<span class="small muted">认领后由你确认分流路径；AI 建议仅供参考。</span>';
  } else if (t.status === '待分流') {
    actions = btn('确认分流' + (cur ? ' · ' + cur + ' ' + ROUTES[cur].name : ''), 'primary', 'route-confirm', t.id, cur ? '' : 'disabled') + btn('忽略', 'ghost', 'topic-ignore', t.id) + (cur ? '' : '<span class="small muted">先在上面点选一条路径</span>');
  } else if (decided) {
    actions = btn('改道 / 调整路径', 'ghost sm', 'route-confirm', t.id) + '<span class="small muted">改道需填写原因，原路径保留在处理记录里。</span>';
  }

  let next = '';
  if (t.status === '待策划') next = '<div class="nextline"><b>下一步：AI 营销策划</b><span>走 A 现货快线，把爆点变成策划方案与内容选题。</span><span class="sp"></span><button class="btn subtle xs" data-go="plan" data-arg="topic:' + t.id + '">去策划 →</button></div>';
  else if (t.status === '已立项') next = '<div class="nextline"><b>已立项：预售卡 ' + (cd ? cd.id : '—') + '</b><span>' + (cd ? esc(cd.name) + ' · 定价 ¥' + esc(cd.price) + ' · 首批 ' + esc(cd.batch) + ' 份 · 到手日待品牌确认' : '') + '</span><span class="sp"></span>' + (cd ? '<button class="btn subtle xs" data-act="plan-card" data-arg="' + cd.id + '">去策划 →</button>' : '') + '</div>';
  else if (t.status === '待研发评估') next = '<div class="nextline"><b>下一步：研发评估</b><span>' + (rd ? rd.id + ' 待产品经理拍板（' + (rd.status === '待拍板' ? '待拍板' : rd.status) + '）' : '等待进入研发队列') + '</span><span class="sp"></span><button class="btn subtle xs" data-act="rd-jump" data-arg="' + t.id + '">去研发评估 →</button></div>';
  else if (t.status === '观察中') next = '<div class="nextline"><b>观察中</b><span>窗口到期（' + esc(t.window.split('→')[1] || t.window) + '）前复查热度；回暖或窗口变化可改道。</span></div>';
  else if (t.status === '线下处理') next = '<div class="nextline"><b>B 路 · 线下处理</b><span>一期不设独立页面，由供应链线下确认产能与交付；结果可在此改道。</span></div>';
  else if (t.status === '已搁置') next = '<div class="nextline"><b>已搁置</b><span>方向保留在备选池；窗口或热度变化时可重新评估并改道。</span></div>';
  else if (t.status === '已忽略') next = '<div class="nextline"><b>已忽略</b><span>不计入机会管线；原因保留在处理记录中，可追溯。</span></div>';

  return pageHead('02 · 市场情报与爆点 <em>/ 爆点详情</em>', esc(t.title), '', btn(icon('arrowLeft', 13) + ' 返回爆点池', 'ghost sm', null, null, 'data-go="topics"'))
    + '<div class="meta-line">' + srcTags(t.src) + gradeTag(t.grade) + statusTag(t.status) + '<span class="sep">·</span><span class="id">' + t.id + '</span><span class="sep">·</span><span>窗口 ' + esc(t.window) + '（余 ' + t.remain + ' 天）</span><span class="sep">·</span><span>' + (t.owner ? '负责人 ' + esc(t.owner) : '尚未认领') + '</span></div>'
    + '<div class="p2">'
    + '<div class="stack">'
    + '<div class="card evcard"><div class="evhead"><b>证据链 · 公开来源</b><span>共 ' + t.evidence.length + ' 条 · 均可回溯</span></div>' + evHTML + '<div class="note" style="margin:11px 0 12px">' + icon('info', 13) + '<div>证据只说明外部公开信号；德罗心是否具备承接条件（SKU / 库存 / 产能 / 门店）属于品牌内部信息，需品牌确认，系统不臆测。</div></div></div>'
    + '<div class="card wincard"><div class="win-top"><b>窗口与热度</b><span>公开热度随时间衰减</span><em>' + t.heat + '<small>/100</small></em></div><div class="winbar"><i style="width:' + t.heat + '%"></i></div><div class="win-note">' + esc(t.window) + ' · 剩余 ' + t.remain + ' 天。' + (t.remain <= 3 ? '<b style="color:var(--honey-deep)">窗口很短：</b>若今天不能确认承接，建议 D 观察。' : (t.remain <= 5 ? '窗口偏紧：确认承接条件后尽快启动，物料与排期都要前置。' : '窗口相对充裕：可先确认承接条件，再决定走 A 还是 C。')) + '</div></div>'
    + '<div class="card pad"><div class="section-h"><h3>处理记录</h3><span>LOG</span><em>' + t.logs.length + ' 条</em></div><div class="loglist">' + logsHTML + '</div></div>'
    + '</div>'
    + '<div class="stack">'
    + '<div class="card assess"><div class="assess-top"><b>AI 机会评估</b><div class="r"><em>' + score + '<small style="font:600 10px var(--sans);color:var(--sub)"> / 100</small></em><small>综合分（演示）</small></div></div>'
    + dim('外部热度', a.heat) + dim('证据强度', a.ev) + dim('窗口可行', a.win) + fitTag
    + '<div class="assess-why"><b>主要依据：</b>' + t.why + ' <b>' + fitWhy + '：</b>品牌承接项为未知，不计入综合分。</div>'
    + '<div class="assess-foot">评分只用于排序与解释，不是销量或成交概率预测；样本为公开信息，不代表德罗心真实经营结果。</div></div>'
    + '<div class="card routecard"><div class="routecard-h"><b>分流决策 · 四路</b><span>ROUTE</span></div><p>AI 建议 <b>' + t.sug + ' · ' + ROUTES[t.sug].name + '</b>：' + esc(t.sugWhy) + '</p>'
    + '<div class="qline"><span class="qn">Q1</span><div class="qb"><div class="qt">现有产品（SKU）能直接承接吗？</div><div class="qa">系统未接入品牌 SKU 库，不判断有没有对应规格；询问品牌前一律视为未知。</div></div>' + tag('待品牌确认', 'honey') + '</div>'
    + '<div class="qline"><span class="qn">Q2</span><div class="qb"><div class="qt">库存 / 产能 / 门店接得住吗？</div><div class="qa">库存、供应链产能、门店是否在售均为品牌内部信息，未接入、不承诺可接单量。</div></div>' + tag('待品牌确认', 'honey') + '</div>'
    + '<div class="qline"><span class="qn">Q3</span><div class="qb"><div class="qt">窗口来得及吗？</div><div class="qa">按公开信号的热度窗口估算，剩余 ' + t.remain + ' 天。</div></div>' + (t.remain >= 5 ? tag('来得及 · 余 ' + t.remain + ' 天', 'leaf') : (t.remain >= 3 ? tag('偏紧 · 余 ' + t.remain + ' 天', 'honey') : tag('很短 · 余 ' + t.remain + ' 天', 'red'))) + '</div>'
    + '<div class="qline"><span class="qn">Q4</span><div class="qb"><div class="qt">卖点有凭证 / 有合规风险吗？</div><div class="qa">' + (t.title.indexOf('低糖') >= 0 || t.why.indexOf('低糖') >= 0 ? '竞品以「低糖 / 0 蔗糖」带动销量，德罗心无检测报告凭证，不能照搬该宣称。' : '当前仅为场景与品类信号，未涉及功效或成分宣称；内容中不得新增无凭证宣称。') + '</div></div>' + (t.title.indexOf('低糖') >= 0 || t.why.indexOf('低糖') >= 0 ? tag('需检测报告', 'honey') : tag('暂未发现', 'gray')) + '</div>'
    + '<div class="route-opts">' + ropts + '</div>'
    + '<div class="route-actions">' + actions + '</div>'
    + next
    + '<div class="small muted" style="margin-top:9px;line-height:1.6">AI 建议仅供参考，最终由运营确认并负责；改道或偏离 AI 建议时必须填写原因，并写入处理记录。</div>'
    + '</div></div></div>';
};

/* ---------------- 爆点池 · 看板视图（原「机会管线」已合并进爆点池） ---------------- */
function poolBoardHTML(){
  const cols = [
    { label: '待认领', dot: '#2A6C9F', items: state.topics.filter(t => t.status === '待认领') },
    { label: '已认领 · 待分流', dot: '#A8771B', items: state.topics.filter(t => t.status === '待分流') },
    { label: '研发评估中', dot: '#1E5580', items: state.topics.filter(t => t.status === '待研发评估') },
    { label: '已决策', dot: '#38745A', items: state.topics.filter(t => ['待策划', '已立项', '观察中', '线下处理', '已搁置'].indexOf(t.status) >= 0) }
  ];
  const board = cols.map(col => {
    const items = col.items.map(t => {
      const rd = state.rd.find(r => r.topicId === t.id);
      const cd = state.cards.find(c => c.topicId === t.id);
      let sub = '', act = '';
      if (t.status === '待认领') { sub = 'AI 建议 ' + t.sug + ' · ' + ROUTES[t.sug].name + ' · 热度 ' + t.heat + ' · 窗口余 ' + t.remain + ' 天'; act = btn('认领', 'subtle xs', 'topic-claim', t.id) + '<span class="link" style="margin-left:auto" data-go="topic" data-arg="' + t.id + '">看评估 →</span>'; }
      else if (t.status === '待分流') { sub = '已认领 · 待确认分流' + (state.pickRoute[t.id] ? '（预选 ' + state.pickRoute[t.id] + '）' : '') + '；AI 建议 ' + t.sug; act = btn('去确认分流', 'subtle xs', null, null, 'data-go="topic" data-arg="' + t.id + '"'); }
      else if (t.status === '待研发评估') { sub = '已分流 C · ' + (rd ? rd.id + ' ' + rd.status : '待进入研发队列'); act = btn(rd && rd.status === '待拍板' ? '去拍板' : '去研发评估', 'subtle xs', 'rd-jump', t.id); }
      else if (t.status === '待策划') { sub = '走 A 现货快线 · 待策划'; act = btn('去策划', 'subtle xs', null, null, 'data-go="plan" data-arg="topic:' + t.id + '"'); }
      else if (t.status === '已立项') { sub = '已立项' + (cd ? ' · 预售卡 ' + cd.id : ''); act = cd ? btn('去策划', 'subtle xs', 'plan-card', cd.id) : ''; }
      else if (t.status === '已搁置') { sub = '已搁置 · ' + (rd && rd.reason ? esc(rd.reason) : '原因见记录'); act = ''; }
      else if (t.status === '观察中') { sub = 'D · 观察中，到期复查（' + esc(t.window.split('→')[1] || t.window) + '）'; act = ''; }
      else if (t.status === '线下处理') { sub = 'B · 线下处理，供应链确认产能中'; act = ''; }
      return '<div class="ocard" data-go="topic" data-arg="' + t.id + '"><div class="row" style="gap:5px">' + srcTags(t.src) + gradeTag(t.grade) + '</div><b>' + esc(t.title) + '</b><div class="om">' + statusTag(t.status) + (t.route && t.route !== t.sug ? '<span class="tag honey">已改道 ' + t.route + '</span>' : '') + '</div><div class="os">' + sub + '</div>' + (act ? '<div class="row" style="gap:6px;margin-top:7px">' + act + '</div>' : '') + '</div>';
    }).join('');
    return '<div class="bcol"><div class="bcol-h"><span class="bd" style="background:' + col.dot + '"></span>' + col.label + '<span class="n">' + col.items.length + '</span></div>' + (items || '<div class="oempty">暂无</div>') + '</div>';
  }).join('');

  const routeKv = ['A', 'B', 'C', 'D'].map(k => '<div class="kv"><small>' + k + ' · ' + ROUTES[k].name + '</small><b style="font-size:12px;font-weight:700;line-height:1.55">' + ROUTES[k].desc + '</b></div>').join('');
  const waiting = state.topics.filter(t => ['待认领', '待分流', '待研发评估'].indexOf(t.status) >= 0).length;
  const done = state.topics.filter(t => ['待策划', '已立项', '观察中', '线下处理', '已搁置'].indexOf(t.status) >= 0).length;

  const pending = state.rd.filter(r => r.status === '待拍板').length;
  return '<div class="board-bar"><span class="small muted">进行中 <b>' + waiting + ' 张</b> · 已决策 <b>' + done + ' 张</b> · 已忽略 <b>' + state.topics.filter(t => t.status === '已忽略').length + ' 张</b> · 与「卡片视图」是同一批爆点卡，只是按阶段排</span><span class="sp"></span>' + btn('研发评估 ' + pending + ' 项待拍板 →', 'ghost sm', null, null, 'data-go="rd"') + '</div>'
    + '<div class="board">' + board + '</div>'
    + '<div class="card pad" style="margin-top:13px"><div class="section-h"><h3>四路分流口径</h3><span>ROUTING RULES</span><em>AI 只给建议，运营确认并负责</em></div><div class="grid4">' + routeKv + '</div></div>'
    + '<div class="note" style="margin-top:12px">' + icon('info', 13) + '<div><b>不假设承接能力：</b>品牌 SKU、门店库存与供应链产能尚未接入，系统不会默认德罗心「有货可接」；A / B 路执行前须由品牌确认，C 路由产品经理拍板。点击任一卡片进入爆点详情。</div></div>';
}

/* ---------------- 03 研发评估 ---------------- */
RENDER.rd = function(){
  if (!state.rdId || !state.rd.some(r => r.id === state.rdId)) {
    const first = state.rd.find(r => r.status === '待拍板') || state.rd[0];
    state.rdId = first ? first.id : null;
  }
  const r = state.rd.find(x => x.id === state.rdId);
  const queue = state.rd.slice().sort((a, b) => (a.status === '待拍板' ? 0 : 1) - (b.status === '待拍板' ? 0 : 1));
  const qHTML = queue.map(x => {
    const t = state.topics.find(y => y.id === x.topicId);
    return '<div class="qi' + (r && x.id === r.id ? ' on' : '') + '" data-act="rd-select" data-arg="' + x.id + '"><div class="qi-main"><div class="qi-top">' + statusTag(x.status === '已关闭' ? '已关闭' : x.status) + (x.card ? '<span class="tag blue mono">' + x.card + '</span>' : '') + '<span class="win">' + (t ? '窗口余 ' + t.remain + ' 天' : '') + '</span></div><h4>' + esc(x.name) + '</h4><p><b>方向</b> ' + esc(x.dir) + '</p><p style="margin-top:2px">' + esc(x.ref) + '</p>' + (x.reason ? '<p style="margin-top:4px;color:var(--honey-deep)">原因：' + esc(x.reason) + '</p>' : '') + '</div></div>';
  }).join('');

  let right = '';
  if (!r) {
    right = '<div class="empty"><b>暂无待评估方向</b>当爆点经四路分流选择 C 研发评估时，会在这里出现待拍板方向。</div>';
  } else if (r.status === '待拍板') {
    const t = state.topics.find(y => y.id === r.topicId);
    const d = r.draft;
    const risk = (r.name + r.dir).indexOf('低糖') >= 0 || r.name.indexOf('巴斯克') >= 0
      ? '<div class="note warn" style="margin-top:11px">' + icon('alert', 13) + '<div><b>卖点风险：</b>竞品以「低糖 / 0 蔗糖」带动销量，但德罗心当前无检测报告凭证，立项后<b>不得使用该宣称</b>；建议改用「轻负担下午茶」场景角度，由运营在内容侧把关。</div></div>' : '';
    right = '<div class="card presale"><div class="ps-top">' + tag('待拍板', 'honey') + tag('预售卡草稿', 'blue') + '<span class="sp"></span><span class="small muted mono">' + r.id + ' · 关联 ' + (t ? t.id : '—') + '</span></div>'
      + '<div class="ps-title">' + esc(r.name) + '</div>'
      + '<p class="sub" style="margin-top:4px;font-size:12px">' + esc(r.dir) + '；' + esc(r.ref) + '</p>'
      + '<div class="ps-fields">'
      + '<div class="ps-f"><label>品名</label><input class="inp" data-rd-field="name" value="' + esc(d.name) + '" placeholder="待填写"></div>'
      + '<div class="ps-f"><label>口味</label><input class="inp" data-rd-field="flavor" value="' + esc(d.flavor) + '" placeholder="待填写"></div>'
      + '<div class="ps-f"><label>规格</label><input class="inp" data-rd-field="spec" value="' + esc(d.spec) + '" placeholder="例如 4 寸 / 单只"></div>'
      + '<div class="ps-f"><label>定价（元）</label><input class="inp" data-rd-field="price" inputmode="decimal" value="' + esc(d.price) + '" placeholder="待填写，例如 58"></div>'
      + '<div class="ps-f"><label>首批量（份）</label><input class="inp" data-rd-field="batch" inputmode="numeric" value="' + esc(d.batch) + '" placeholder="待填写，例如 100"></div>'
      + '<div class="ps-f"><label>预售期</label><input class="inp" data-rd-field="period" value="' + esc(d.period) + '" placeholder="例如 12-28 → 01-02"></div>'
      + '<div class="ps-lock">' + icon('lock', 13) + '到手日（品牌确认）<b>待品牌确认 · 不可手填</b></div>'
      + '</div>'
      + '<div class="errmsg" id="rdErr">六项缺一不可：请补齐品名、口味、规格、定价、首批量、预售期后再拍板。</div>'
      + risk
      + '<div class="ps-foot">' + btn(icon('check', 14) + ' 拍板立项', 'primary', 'rd-approve-open', r.id) + btn('暂不立项 / 搁置', 'ghost', 'rd-shelve-open', r.id) + '<span class="small muted" style="margin-left:auto">当前角色：' + state.role + (state.role !== '产品经理' ? '（需切换为产品经理）' : '') + '</span></div>'
      + '<div class="ps-note">拍板后生成预售卡号 PS-1223-00' + state.seq.ps + '；到手日保持「待品牌确认」。定价与首批量由产品经理人工判断，系统不给出建议价、不承诺产能。' + (t ? ' 上游爆点：<span class="link" data-go="topic" data-arg="' + t.id + '">' + t.id + ' →</span>' : '') + '</div>'
      + '</div>';
  } else if (r.status === '已立项') {
    const cd = state.cards.find(c => c.id === r.card);
    const vals = cd ? [
      ['品名', esc(cd.name)], ['口味', esc(cd.flavor)], ['规格', esc(cd.spec)], ['定价', '¥' + esc(cd.price)], ['首批量', esc(cd.batch) + ' 份'], ['预售期', esc(cd.period)], ['到手日', '<span style="color:var(--honey-deep)">' + esc(cd.arrive) + '</span>'], ['拍板人', esc(cd.by) + ' · ' + esc(cd.time)]
    ].map(x => '<div class="kv"><small>' + x[0] + '</small><b>' + x[1] + '</b></div>').join('') : '';
    right = '<div class="card presale"><div class="ps-top">' + tag('已立项', 'leaf') + (cd ? '<span class="tag blue mono">' + cd.id + '</span>' : '') + '<span class="sp"></span><span class="small muted mono">' + r.id + '</span></div><div class="ps-title">' + esc(cd ? cd.name : r.name) + '</div><div class="grid4" style="margin-top:12px">' + vals + '</div><div class="ps-foot">' + btn('去策划预售内容 →', 'primary', cd ? 'plan-card' : null, cd ? cd.id : null, cd ? '' : 'disabled') + btn('回机会看板', 'ghost', null, null, 'data-go="topics" data-arg="board"') + '</div><div class="ps-note">预售卡已生成：后续策划与内容只能引用此处已拍板的价格、规格、预售期；到手日保持「待品牌确认」，首批量与产能须品牌确认。</div></div>';
  } else if (r.status === '已搁置') {
    right = '<div class="card presale"><div class="ps-top">' + tag('已搁置', 'gray') + '<span class="sp"></span><span class="small muted mono">' + r.id + '</span></div><div class="ps-title">' + esc(r.name) + '</div><div class="note warn" style="margin-top:11px">' + icon('info', 13) + '<div><b>搁置原因：</b>' + esc(r.reason || '—') + '（' + esc(r.time || '') + '）</div></div><div class="ps-note">搁置不等于淘汰：不生成预售卡、不触发下游内容；原因已写入记录，窗口或热度变化时可重置演示后重新评估。</div><div class="ps-foot">' + btn('回机会看板', 'ghost', null, null, 'data-go="topics" data-arg="board"') + '</div></div>';
  } else {
    const t = state.topics.find(y => y.id === r.topicId);
    right = '<div class="card presale"><div class="ps-top">' + tag('已关闭', 'gray') + '<span class="sp"></span><span class="small muted mono">' + r.id + '</span></div><div class="ps-title">' + esc(r.name) + '</div><div class="note" style="margin-top:11px">' + icon('info', 13) + '<div><b>已关闭：</b>' + esc(r.reason || '上游分流已离开 C 路') + '。该方向不再占用研发队列。</div></div>' + (t ? '<div class="ps-foot"><span class="link" data-go="topic" data-arg="' + t.id + '">查看上游爆点 ' + t.id + ' →</span></div>' : '') + '</div>';
  }

  return pageHead('03 · 机会决策 <em>/ 研发评估</em>', '研发评估与立项', 'AI 只给方向建议，拍板由产品经理负责：六项信息补齐才可立项并生成预售卡；到手日保持「待品牌确认」。', btn('看机会看板 →', 'ghost sm', null, null, 'data-go="topics" data-arg="board"'))
    + tabs('chance', 'rd', '待拍板 ' + state.rd.filter(x => x.status === '待拍板').length + ' 项 · 已立项 ' + state.rd.filter(x => x.status === '已立项').length + ' 项 · 已搁置 ' + state.rd.filter(x => x.status === '已搁置').length + ' 项')
    + '<div class="p3"><div class="card"><div class="qhead"><b>AI 推荐立项队列</b><span>按机会与窗口排序 · 点击切换</span></div>' + (qHTML || '<div class="oempty">暂无研发方向</div>') + '<div class="note" style="margin:11px 13px">' + icon('info', 13) + '<div>队列中的方向来自 C 路分流；已关闭 / 已搁置保留可追溯。若改道离开 C 路，对应待拍板方向会自动关闭。</div></div></div><div>' + right + '</div></div>';
};
