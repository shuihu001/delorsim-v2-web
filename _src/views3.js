/* ============================================================
   德罗心「引爆台」Web 原型 V2 · 视图（下）
   05 内容审核 · 排期与发布 · 效果与复盘 · 06 AI 商业价值
   ============================================================ */

/* ---------------- 审核 / 回执 ---------------- */
function signsOf(c){
  const s = (c && c.sign) || { legal: null, ops: null };
  const bound = x => x ? (!x.version || x.version === c.cur ? x : null) : null;
  return { legal: bound(s.legal), ops: bound(s.ops) };
}

function receiptHTML(c){
  const r = c.receipt; const v = curVer(c); const sg = signsOf(c);
  if (!r) {
    return `<div class="receipt"><div class="rc-top"><b>审核回执</b>${tag('未生成', 'honey')}</div>
      <div class="rc-no"><span class="rno" style="color:var(--sub)">—</span><span>双签齐全后自动生成</span></div>
      <div class="rc-rows">
        <div class="rc-row"><span>绑定版本</span><b>V${c.cur}（当前）</b></div>
        <div class="rc-row"><span>法务签字</span><b>${sg.legal ? '陈律 · ' + esc(sg.legal.time) : '待签'}</b></div>
        <div class="rc-row"><span>运营签字</span><b>${sg.ops ? '书航 · ' + esc(sg.ops.time) : '待签'}</b></div>
        <div class="rc-row"><span>有效期</span><b>签发后 72 小时</b></div>
      </div>
      <div class="rc-note">回执绑定提交版本与内容哈希，用于排期与发布登记；任一签字缺失都不会生成回执。AI 预审只提示风险，不进签字链。</div>
    </div>`;
  }
  if (!r.valid) {
    return `<div class="receipt invalid"><div class="rc-top"><b>审核回执</b>${tag('已失效', 'red')}</div>
      <div class="rc-no"><span class="rno" style="color:var(--berry-deep);text-decoration:line-through">${esc(r.no)}</span><span>原绑定 V${r.version}</span></div>
      <div class="rc-rows">
        <div class="rc-row"><span>失效原因</span><b>${esc(r.revoked || '内容被修改')}</b></div>
        <div class="rc-row"><span>失效时间</span><b>${esc(r.revokedAt || '—')}</b></div>
        <div class="rc-row"><span>原签发 / 有效期至</span><b>${esc(r.issued)} / ${esc(r.expire)}</b></div>
        <div class="rc-row"><span>原内容哈希</span><b class="hash">${esc(r.hash)}</b></div>
      </div>
      <div class="rc-note">旧回执保留可追溯，但已不能用于排期或发布登记；关联排期已自动置为「待重审」。${c.status === '审核中' ? '当前 V' + c.cur + ' 审核中，重新双签后生成新回执。' : '当前 V' + c.cur + ' 为草稿，需重新提交审核并双签。'}</div>
      <div class="rc-acts">${c.status === '已发布' ? btn('新建修订', 'primary sm', 'revise-open', c.id) : btn('去生产台修改', 'primary sm', null, null, 'data-go="studio" data-arg="' + c.id + '"')}${c.status === '审核中' ? '<span class="small muted" style="align-self:center">留在审核页完成双签</span>' : ''}</div>
    </div>`;
  }
  const sch = state.schedule.find(s => s.contentId === c.id && s.status !== '已发布');
  const pub = state.publish.find(p => p.contentId === c.id);
  let acts = '';
  if (pub || c.status === '已发布') acts = btn('看效果与复盘 ' + icon('arrowRight', 13), 'primary sm', null, null, 'data-go="retro" data-arg="' + c.id + '"') + (pub ? '' : btn('去排期与发布', 'ghost sm', null, null, 'data-go="schedule"'));
  else if (sch && sch.status === '已排期') acts = btn('去排期与发布页', 'primary sm', null, null, 'data-go="schedule"') + btn('改排期', 'ghost sm', 'arrange-open', c.id);
  else if (sch && sch.status === '待排期') acts = btn('安排发布排期', 'primary sm', 'arrange-open', c.id);
  else acts = btn('安排发布排期', 'primary sm', 'arrange-open', c.id);
  return `<div class="receipt valid"><div class="rc-top"><b>审核回执</b>${tag('有效', 'leaf')}</div>
    <div class="rc-no"><span class="rno">${esc(r.no)}</span><span>绑定 V${r.version}${r.version === c.cur ? '（当前版本）' : '（当前为 V' + c.cur + '）'}</span></div>
    <div class="rc-rows">
      <div class="rc-row"><span>内容</span><b>「${esc(v.title)}」</b></div>
      <div class="rc-row"><span>内容哈希</span><b class="hash">${esc(r.hash)}</b></div>
      <div class="rc-row"><span>签发</span><b>法务 陈律 + 运营 书航 · ${esc(r.issued)}</b></div>
      <div class="rc-row"><span>有效期至</span><b>${esc(r.expire)}（72 小时）</b></div>
    </div>
    <div class="rc-note">有效期内可用于排期与发布登记。只要修改标题 / 正文 / 标签 / 封面，本回执立即失效，关联排期自动变「待重审」。</div>
    <div class="rc-acts">${acts}</div>
  </div>`;
}
function reviewSteps(c){
  const sg = signsOf(c); const both = !!(sg.legal && sg.ops);
  const r = c.receipt; const valid = !!(r && r.valid);
  const pub = state.publish.find(p => p.contentId === c.id);
  const sch = state.schedule.find(s => s.contentId === c.id);
  const s1 = c.status === '草稿' ? 'on' : 'done';
  const s2 = both ? 'done' : (c.status === '审核中' ? 'on' : 'idle');
  const s3 = valid ? 'done' : (both ? 'on' : 'idle');
  const s4 = pub ? 'done' : ((valid && sch) ? 'on' : 'idle');
  return [
    [s1, '1', '提交当前版本', c.status === '草稿' ? 'V' + c.cur + ' 草稿待提交' : 'V' + c.cur + ' · ' + (c.submittedBy || '林予') + ' 提交'],
    [s2, '2', '法务 + 运营双签', both ? '陈律 ✓ · 书航 ✓' : ('法务' + (sg.legal ? '✓' : '待签') + ' · 运营' + (sg.ops ? '✓' : '待签'))],
    [s3, '3', '生成审核回执', valid ? r.no + ' · 至 ' + r.expire : (r ? r.no + ' 已失效' : (both ? '待生成' : '双签齐全后生成'))],
    [s4, '4', '排期与人工发布', pub ? '已登记 · ' + pub.id + ' · V' + pub.version : (sch ? (sch.status === '待重审' ? '排期待重审' : (sch.status === '已排期' ? '已排期 ' + (sch.time || '') : '待排期')) : (valid ? '可去排期' : '回执有效后可排期'))]
  ];
}
RENDER.review = function(){
  if (!content(state.reviewId)) {
    const inReview = state.contents.find(c => c.status === '审核中');
    state.reviewId = (inReview || state.contents[0]).id;
  }
  const c = content(state.reviewId); const v = curVer(c); const sg = signsOf(c);
  const pc = precheckHTML(c, { fix: false });
  const reds = pc.issues.filter(i => i.level === 'red').length;
  const canSign = c.status === '审核中' && reds === 0;

  const listHTML = state.contents.map(x => {
    const r = x.receipt;
    return `<button class="ritem${x.id === c.id ? ' on' : ''}" data-act="review-pick" data-arg="${x.id}"><b>${esc(curVer(x).title)}</b><div class="rm">${statusTag(x.status)}<span class="mono">${x.id} · V${x.cur}</span>${r ? (r.valid ? tag('回执有效', 'leaf') : tag('回执失效', 'red')) : ''}</div></button>`;
  }).join('');

  let statusNote = '';
  if (c.status === '审核中') statusNote = '<div class="note blue" style="margin-top:9px">' + icon('info', 13) + '<div><b>正在审核：</b>' + (sg.legal && sg.ops ? '法务与运营两签已齐，回执已生成。' : '法务与运营两签齐全后自动生成回执；签字绑定当前版本 V' + c.cur + '。') + '此时回生产台改内容会撤回送审。</div></div>';
  else if (c.status === '草稿') statusNote = '<div class="note warn" style="margin-top:9px">' + icon('alert', 13) + '<div><b>当前是草稿：</b>先到生产台提交审核，才能在这里双签。 ' + btn('去生产台提交审核', 'subtle xs', null, null, 'data-go="studio" data-arg="' + c.id + '"') + '</div></div>';
  else if (c.status === '已通过') statusNote = '<div class="note leaf" style="margin-top:9px">' + icon('checkCircle', 13) + '<div><b>已通过：</b>回执有效，可去排期。若修改内容，回执会立即失效并需重新双签。</div></div>';
  else if (c.status === '已发布') statusNote = '<div class="note" style="margin-top:9px">' + icon('info', 13) + '<div><b>已发布：</b>历史双签与回执保留；如要修改，请点「新建修订」显式生成草稿版本并重新走审核，原回执失效，发布记录不变。</div></div>';

  const roleNote = state.role === '运营' ? '可签运营位；签完可在左下角切到「法务」演示另一方签字' : (state.role === '法务' ? '可签法务位；签完可切回「运营」补签' : '产品经理不参与审核签字；切换左下角角色可演示');
  const signCard = `<div class="card signcard"><div class="section-h" style="margin-bottom:0"><h3>双签 · 绑定 V${c.cur}</h3><span>APPROVAL</span><em>两份签字齐全才出回执</em></div>
    <div class="signers">
      <div class="signer${sg.legal ? ' done' : ''}"><span class="si">法</span><div class="sb"><b>法务合规 · 陈律</b><span>${sg.legal ? '已签 · ' + esc(sg.legal.time) : '待签字 · 审核版本 V' + c.cur}</span></div>${sg.legal ? tag('已签', 'leaf') : `<button class="btn xs ${state.role === '法务' && canSign ? 'primary' : 'ghost'}" data-act="sign-legal" data-arg="${c.id}" ${canSign ? '' : 'disabled'}>法务签字</button>`}</div>
      <div class="signer${sg.ops ? ' done' : ''}"><span class="si">运</span><div class="sb"><b>运营负责人 · 书航</b><span>${sg.ops ? '已签 · ' + esc(sg.ops.time) : '待签字 · 审核版本 V' + c.cur}</span></div>${sg.ops ? tag('已签', 'leaf') : `<button class="btn xs ${state.role === '运营' && canSign ? 'primary' : 'ghost'}" data-act="sign-ops" data-arg="${c.id}" ${canSign ? '' : 'disabled'}>运营签字</button>`}</div>
    </div>
    <div class="small muted" style="margin-top:9px;line-height:1.65">当前角色：<b class="strong">${state.role}</b>（${ROLE_HINT[state.role]}）。${roleNote}。${reds ? '当前版本仍有红色问题，暂不能签字。' : ''}</div>
    ${statusNote}
  </div>`;

  const st = reviewSteps(c);
  const stepsHTML = '<div class="steps">' + st.map(s => `<div class="step${s[0] === 'done' ? ' done' : (s[0] === 'on' ? ' on' : '')}"><span class="sn">${s[0] === 'done' ? icon('check', 11) : s[1]}</span><div><b>${s[2]}</b><small>${esc(s[3])}</small></div></div>`).join('<span class="arr">→</span>') + '</div>';

  return pageHead('05 · 审核发布与复盘 <em>/ 内容审核</em>', '内容审核与双签', '审批必须绑定具体版本：法务 + 运营双签齐全才生成回执；签字后只要内容被修改，旧回执立即失效，关联排期自动变「待重审」。', btn('排期与发布 →', 'ghost sm', null, null, 'data-go="schedule"'))
    + tabs('review', 'review', '审核中 ' + state.contents.filter(x => x.status === '审核中').length + ' 篇 · 回执有效 ' + state.contents.filter(x => x.receipt && x.receipt.valid).length + ' 篇 · 回执失效 ' + state.contents.filter(x => x.receipt && !x.receipt.valid).length + ' 篇')
    + '<div class="review">'
    + '<div class="card rlist"><div class="clist-h"><b>内容列表</b><span>' + state.contents.length + ' 篇</span></div>' + listHTML + '</div>'
    + '<div class="rev-main">'
    + '<div class="card rev-doc"><div class="row wrap" style="gap:6px"><span class="tag blue mono">' + c.id + ' · V' + c.cur + '</span>' + statusTag(c.status) + '<span class="small muted">' + esc(c.sourceLabel || '人工新建') + '</span><span class="sp"></span>' + (c.status === '已发布' ? btn('新建修订', 'ghost xs', 'revise-open', c.id) : btn('去生产台编辑', 'ghost xs', null, null, 'data-go="studio" data-arg="' + c.id + '"')) + '</div>'
    + '<div class="rev-title">' + esc(v.title) + '</div><div class="rev-body">' + esc(v.body) + '</div><div class="rev-tags">' + esc(v.tags) + '</div>'
    + '<div class="meta-line"><span>版本说明：' + esc(v.note || '—') + ' · ' + esc(v.time || '') + '</span><span class="sep">·</span><span class="id">哈希 ' + hashOf(v.title + '|' + v.body + '|' + v.tags) + '</span>' + (c.submittedBy ? '<span class="sep">·</span><span>提交人 ' + esc(c.submittedBy) + ' · ' + esc(c.submittedAt || '') + '</span>' : '') + '</div>'
    + '<div class="divider"></div><div class="pcheck-h" style="margin-bottom:1px"><b>AI 预审摘要</b><span class="r">PRE-CHECK · 只提示风险，不替代签字</span></div>' + pc.html + '</div>'
    + stepsHTML
    + '<div class="rev-cols">' + signCard + receiptHTML(c) + '</div>'
    + '</div></div>';
};

/* ---------------- 排期与发布（人工发布） ---------------- */
RENDER.schedule = function(){
  const order = { '待重审': 0, '待排期': 1, '已排期': 2, '已发布': 3 };
  const items = schedItems().slice().sort((a, b) => order[a.status] - order[b.status]);
  const rowsHTML = items.map(r => {
    const c = content(r.contentId); if (!c) return '';
    const v = curVer(c);
    const rcValid = !!(c.receipt && c.receipt.valid && r.receipt && c.receipt.no === r.receipt);
    let rc;
    if (!r.receipt) rc = '<span class="small muted">—</span>';
    else if (r.status === '待重审' || (c.receipt && c.receipt.no === r.receipt && !c.receipt.valid)) rc = tag(esc(r.receipt) + ' 已失效', 'red') + '<span class="sub2">回执失效 · 需重新审核</span>';
    else rc = '<span class="tag out mono">' + esc(r.receipt) + '</span>' + (rcValid ? ' ' + tag('有效', 'leaf') : '');
    let act;
    if (r.status === '待重审') act = btn('去重新审核', 'subtle xs', null, null, 'data-go="review" data-arg="' + c.id + '"');
    else if (r.status === '待排期') act = btn('安排排期', 'primary xs', 'arrange-open', c.id);
    else if (r.status === '已排期') act = btn('登记发布', 'primary xs', 'publish-open', r.id) + btn('改排期', 'ghost xs', 'arrange-open', c.id);
    else act = btn('看效果复盘', 'ghost xs', null, null, 'data-go="retro" data-arg="' + c.id + '"');
    return '<tr><td class="main-c">' + esc(v.title) + '<span class="sub2">' + c.id + ' · V' + c.cur + (r.virtual ? ' · 回执已出 · 尚未排期' : '') + '</span></td><td class="small">' + esc(r.account || '德罗心官方号') + '</td><td class="num" style="font-size:11.5px">' + (r.time ? esc(r.time) : '<span class="small muted" style="font-family:var(--sans);font-weight:500">待排期</span>') + '</td><td>' + statusTag(r.status) + '</td><td>' + rc + '</td><td><div class="row" style="gap:5px">' + act + '</div></td></tr>';
  }).join('');
  const pRows = state.publish.map(p => {
    const c = content(p.contentId); const v = c ? curVer(c) : null;
    return '<tr><td class="num">' + p.id + '</td><td class="main-c">' + esc(v ? v.title : '—') + '<span class="sub2">' + p.contentId + ' · 发布时版本 V' + p.version + '</span></td><td class="small">' + esc(p.time) + '</td><td class="small">' + esc(p.account) + '</td><td><span class="tag out mono">' + esc(p.receipt) + '</span></td><td><span class="mono small">' + esc(String(p.link).replace(/^https?:\/\//, '').slice(0, 30)) + '</span></td><td class="small">' + esc(p.operator) + '</td><td>' + btn('看效果复盘', 'ghost xs', null, null, 'data-go="retro" data-arg="' + p.contentId + '"') + '</td></tr>';
  }).join('');

  return pageHead('05 · 审核发布与复盘 <em>/ 排期与发布</em>', '排期与发布登记', '一期只做人工发布：系统负责排期、校验回执与登记发布事实；不代发、不自动发布，也不回填成交或销售额。', btn('内容审核 →', 'ghost sm', null, null, 'data-go="review"'))
    + tabs('review', 'schedule', '待重审 ' + items.filter(r => r.status === '待重审').length + ' · 待排期 ' + items.filter(r => r.status === '待排期').length + ' · 已排期 ' + items.filter(r => r.status === '已排期').length + ' · 发布记录 ' + state.publish.length + ' 条')
    + '<div class="section-h" style="margin-top:15px"><h3>发布排期</h3><span>SCHEDULE</span><em>排期前校验回执有效；到期后由运营在小红书手动发布，再回来登记</em></div>'
    + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>内容</th><th>发布账号</th><th>排期时间</th><th>状态</th><th>审核回执</th><th>操作</th></tr></thead><tbody>'
    + (rowsHTML || '<tr><td colspan="6"><div class="empty" style="border:0;background:none"><b>还没有排期</b>内容双签生成回执后，会在这里出现「待排期」。</div></td></tr>')
    + '</tbody></table><div class="tbl-foot"><span>回执失效时排期自动置「待重审」；系统不会按排期自动发帖。</span><span>演示数据 · 非真实经营</span></div></div>'
    + '<div class="section-h rec-card" style="margin-top:20px"><h3>发布记录</h3><span>PUBLISH LOG</span><em>人工登记的事实：实际发布时间、账号、链接、操作人与回执</em></div>'
    + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>记录号</th><th>内容 / 发布版本</th><th>实际发布时间</th><th>账号</th><th>回执</th><th>发布链接（演示）</th><th>操作人</th><th>下一步</th></tr></thead><tbody>'
    + (pRows || '<tr><td colspan="8"><div class="empty" style="border:0;background:none"><b>还没有发布记录</b>在排期行点「登记发布」，填上链接与实际发布时间。</div></td></tr>')
    + '</tbody></table><div class="tbl-foot"><span>发布记录绑定发布时的版本与回执；之后修改内容不会改写历史记录。</span><span>共 ' + state.publish.length + ' 条</span></div></div>'
    + '<div class="note" style="margin-top:13px">' + icon('info', 13) + '<div><b>为什么不自动发布：</b>一期账号授权与自动发布能力均未接入，系统不展示「自动发布 / 定时发帖」等假象；发布后只登记真实链接与时间，成交、销售额、毛利不在此记录。</div></div>';
};

/* ---------------- 效果与复盘 ---------------- */
function retroChart(snaps){
  const latest = snaps[0], first = snaps[snaps.length - 1];
  const defs = [['曝光', 'views'], ['点赞', 'likes'], ['收藏', 'saves'], ['评论', 'comments']];
  const groups = defs.map(d => {
    const a = first[d[1]] || 0, b = latest[d[1]] || 0;
    const mx = Math.max(a, b, 1);
    return '<div class="eff-g"><div class="eff-bars" style="height:82px"><i class="a" style="height:' + Math.max(3, Math.round(a / mx * 78)) + 'px" title="首次 ' + fmtN(a) + '"></i><i class="b" style="height:' + Math.max(3, Math.round(b / mx * 78)) + 'px" title="最近 ' + fmtN(b) + '"></i></div><span class="el">' + d[0] + '</span></div>';
  }).join('');
  return '<div class="eff-chart">' + groups + '</div><div class="eff-note">浅色 = 首次采集（' + esc(first.time || '') + '）· 深色 = 最近采集（' + esc(latest.time || '') + '）；每组按自身最大值等比，只说明前后变化，不代表销售额或利润。</div>';
}
RENDER.retro = function(){
  const pubList = state.contents.filter(c => state.publish.some(p => p.contentId === c.id) || (state.effects[c.id] && state.effects[c.id].length) || c.status === '已发布');
  if (!content(state.retroId) || !pubList.some(c => c.id === state.retroId)) state.retroId = pubList.length ? pubList[0].id : null;
  if (!pubList.length) {
    return pageHead('05 · 审核发布与复盘 <em>/ 效果与复盘</em>', '效果记录与复盘', '只记录小红书公开互动数据（曝光、点赞、收藏、评论）；成交、销售额、毛利未接入，不展示也不估算。')
      + tabs('review', 'retro', '已发布 0 篇')
      + '<div class="empty" style="margin-top:16px"><b>还没有已发布的内容</b>先在「排期与发布」登记一条人工发布事实，再回来录入效果快照。<div style="margin-top:10px">' + btn('去排期与发布', 'primary sm', null, null, 'data-go="schedule"') + '</div></div>';
  }
  const c = content(state.retroId); const v = curVer(c);
  const listHTML = pubList.map(x => '<button class="ritem' + (x.id === c.id ? ' on' : '') + '" data-act="retro-pick" data-arg="' + x.id + '"><b>' + esc(curVer(x).title) + '</b><div class="rm">' + statusTag(x.status === '已发布' ? '已发布' : x.status) + '<span class="mono">' + x.id + ' · V' + x.cur + '</span>' + ((state.effects[x.id] && state.effects[x.id].length) ? '<span class="tag blue">快照 ' + state.effects[x.id].length + '</span>' : '') + '</div></button>').join('');
  const pubs = state.publish.filter(p => p.contentId === c.id);
  const pubRows = pubs.length ? pubs.map(p => '<div class="rc-row"><span>' + p.id + ' · 发布 V' + p.version + '</span><b>' + esc(p.time) + ' · ' + esc(p.account) + ' · 回执 ' + esc(p.receipt) + '</b></div><div class="rc-row"><span>链接（演示）</span><b class="hash">' + esc(String(p.link).replace(/^https?:\/\//, '')) + '</b></div><div class="rc-row"><span>操作人</span><b>' + esc(p.operator) + '</b></div>').join('') : '<div class="rc-row"><span>发布记录</span><b style="color:var(--honey-deep)">暂无 · 请先登记人工发布事实</b></div>';
  const snaps = (state.effects[c.id] || []).slice();
  const retro = state.retro[c.id];

  let effBody;
  if (!snaps.length) {
    effBody = '<div class="empty"><b>还没有效果快照</b>发布后 24h / 72h 各采一次公开互动数据（曝光、点赞、收藏、评论），才能看变化。<div style="margin-top:10px">' + btn(icon('plus', 13) + ' 录入第一条快照', 'primary sm', 'effect-open', c.id) + '</div></div>';
  } else {
    const latest = snaps[0], first = snaps[snaps.length - 1];
    const kpi = (label, key) => {
      const cur = latest[key] || 0;
      let delta = '<span>首次采集</span>';
      if (snaps.length >= 2) { const d = cur - (first[key] || 0); delta = '<span>' + (d >= 0 ? '较首次 +' : '较首次 ') + fmtN(d) + '</span>'; }
      return '<div class="eff-kpi"><small>' + label + '</small><b>' + fmtN(cur) + '</b>' + delta + '</div>';
    };
    const kpis = '<div class="eff-kpis">' + kpi('曝光', 'views') + kpi('点赞', 'likes') + kpi('收藏', 'saves') + kpi('评论', 'comments') + '</div>';
    const chart = snaps.length >= 2 ? retroChart(snaps) : '<div class="note blue" style="margin-top:10px">' + icon('info', 13) + '<div><b>目前只有 1 次快照</b>（' + esc(latest.time || '') + '）。过 24 小时再采一次，这里才显示前后对比；不以单次数据判断成败，也不补画趋势。</div></div>';
    effBody = kpis + chart + '<div class="row wrap" style="gap:7px;margin-top:11px">' + btn(icon('plus', 13) + ' 再录一次快照', 'subtle sm', 'effect-open', c.id) + '<span class="small muted">共 ' + snaps.length + ' 次采集；最近 ' + esc(latest.time || '') + '</span></div>';
  }

  return pageHead('05 · 审核发布与复盘 <em>/ 效果与复盘</em>', '效果记录与复盘', '只记录小红书公开互动数据（曝光、点赞、收藏、评论）；成交、销售额、毛利未接入，不展示也不估算。复盘结论回写下一轮选题，不改历史数据。', btn('排期与发布 →', 'ghost sm', null, null, 'data-go="schedule"'))
    + tabs('review', 'retro', '已发布 / 有数据 ' + pubList.length + ' 篇 · 已复盘 ' + Object.keys(state.retro || {}).length + ' 篇')
    + '<div class="retro-grid">'
    + '<div class="card rlist"><div class="clist-h"><b>已发布内容</b><span>' + pubList.length + ' 篇</span></div>' + listHTML + '</div>'
    + '<div class="rev-main">'
    + '<div class="card rev-doc"><div class="row wrap" style="gap:6px">' + statusTag(c.status === '已发布' ? '已发布' : c.status) + '<span class="tag blue mono">' + c.id + ' · V' + c.cur + '</span><span class="small muted">' + esc(c.sourceLabel || '人工新建') + '</span><span class="sp"></span>' + (c.status === '已发布' ? btn('新建修订', 'ghost xs', 'revise-open', c.id) : btn('打开生产台', 'ghost xs', null, null, 'data-go="studio" data-arg="' + c.id + '"')) + '</div>'
    + '<div class="rev-title">' + esc(v.title) + '</div><div class="rev-body">' + esc(v.body) + '</div><div class="rev-tags">' + esc(v.tags) + '</div>'
    + '<div class="divider"></div><div class="section-h" style="margin-bottom:4px"><h3>发布事实</h3><span>PUBLISH FACT</span><em>绑定发布时版本与回执</em></div><div class="rc-rows">' + pubRows + '</div></div>'
    + '<div class="card pad"><div class="section-h" style="margin-bottom:0"><h3>效果快照 · 公开互动数据</h3><span>EFFECT</span><em>只记录曝光 / 赞 / 藏 / 评，不记录成交与金额</em></div><div style="margin-top:10px">' + effBody + '</div></div>'
    + '<div class="card pad retro-card"><div class="section-h" style="margin-bottom:8px"><h3>复盘结论</h3><span>RETROSPECTIVE</span><em>' + (retro ? '已保存 · ' + esc(retro.time) : '尚未保存') + '</em></div>'
    + '<div class="retro-box" style="margin-top:0"><textarea id="retroText" placeholder="有效的点 / 下次改进 / 待确认事项…&#10;例如：标题里的场景词带来点击，下次保留；门店营业时间未确认，暂不写具体时段。">' + esc(retro ? retro.text : '') + '</textarea></div>'
    + '<div class="row wrap" style="gap:8px;margin-top:10px">' + btn(icon('save', 13) + ' 保存复盘', 'primary sm', 'retro-save', c.id) + '<span class="small muted">结论会回到下一轮选题与策划，不修改历史快照。</span></div></div>'
    + '</div></div>'
    + '<div class="note" style="margin-top:13px">' + icon('info', 13) + '<div><b>口径提醒：</b>互动高不等于卖得好。曝光 / 赞 / 藏 / 评只反映内容在公开平台的反馈；成交笔数、销售额、毛利与 ROI 属于品牌经营数据，未接入前不记录、不估算、不归因给单篇内容。</div></div>';
};

/* ---------------- 06 AI 商业价值 ---------------- */
function vmCard(id, o){
  o = o || {};
  const m = METRICS[id];
  const locked = !!m.locked;
  const val = o.val != null ? o.val : m.val;
  const unit = o.unit != null ? o.unit : (m.unit || '');
  const tagHTML = o.tag ? '<span class="vtag" style="background:' + (o.tagBg || 'var(--honey-soft)') + ';color:' + (o.tagFg || 'var(--honey-deep)') + '">' + o.tag + '</span>' : '';
  const pct = (o.pct == null) ? null : o.pct;
  return '<button class="vm' + (locked ? ' locked' : '') + '" data-act="open-metric" data-arg="' + id + '" aria-label="查看 ' + esc(m.name) + ' 的口径与样本">'
    + '<span class="vmk">' + (locked ? icon('lock', 12) : '') + esc(m.name) + tagHTML + '<span class="info">口径 →</span></span>'
    + '<span class="vmv"><b class="' + (locked ? 'lock' : '') + '">' + esc(val) + '</b>' + (unit ? '<small>' + esc(unit) + '</small>' : '') + '</span>'
    + '<span class="vms">' + (o.sub || '') + '</span>'
    + (pct != null ? '<span class="vmb"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></span>' : '')
    + '</button>';
}
function vchart(vals, labels){
  const max = Math.max.apply(null, vals.concat([1]));
  const peak = vals.indexOf(max);
  return '<div class="vchart">' + vals.map((v, i) => '<div class="vcol"><span class="vv">' + v + '</span><i class="vb' + (i === peak ? ' hi' : '') + '" style="height:' + (Math.round(v / max * 78) + 4) + 'px"></i><span class="vd">' + esc(labels[i] || '') + '</span></div>').join('') + '</div>';
}
function vlockRows(rows){
  return '<div class="vlock-list">' + rows.map(r => '<div class="vlock-row"><span>' + r[0] + '</span><span class="small muted">' + r[1] + '</span><span class="tag ' + (r[3] || 'honey') + '" style="margin-left:auto">' + r[2] + '</span></div>').join('') + '</div>';
}
function valuePanel(tab){
  if (tab === 'A') {
    const vms = vmCard('inc_sales', { sub: '依赖：订单明细（金额 / 时间 / 渠道）与退款' })
      + vmCard('inc_profit', { sub: '依赖：订单 + 商品成本（原料 / 包装）同口径' })
      + vmCard('inc_op', { sub: '依赖：渠道费用、活动投入与增量毛利' })
      + vmCard('sys_roi', { sub: '增量利润与系统投入均未核算，不出 ROI 数字' });
    const locks = vlockRows([
      ['订单明细（金额 / 时间 / 渠道）', '增量销售额', '待接入'],
      ['退款 / 取消 / 活动日历', '净额口径，剥离同期促销', '待接入'],
      ['商品成本（原料 / 包装）', '增量毛利', '待接入'],
      ['渠道费用（投放 / 佣金）', '增量利润', '待接入'],
      ['活动投入（折扣 / 赠品）', '增量利润', '待接入'],
      ['系统与人力投入', '系统 ROI 分母', '待录入']
    ]);
    return '<div class="vlead">' + icon('lock', 13) + '<span><b>A 商业增量价值 · 这一层回答「带来了多少生意」。</b> 一期未接入订单、成本与费用数据，四项全部显示「待测算」——不用 0 代替，不估算金额，也不画无数据的趋势。</span></div>'
      + '<div class="vgrid four">' + vms + '</div>'
      + '<div class="vtwo">'
      + '<div class="card pad"><div class="section-h"><h3>待接入数据清单</h3><span>DATA REQUIRED</span><em>接入后按公式自动测算</em></div>' + locks + '<div class="note" style="margin-top:11px">' + icon('info', 13) + '<div>单价、成本、渠道费用均属品牌内部数据；系统不猜测、不套用行业均值。</div></div></div>'
      + '<div class="card pad"><div class="section-h"><h3>计算公式</h3><span>FORMULA</span><em>口径已定义，等数据</em></div>'
      + '<div class="formula">增量销售额 = Σ（有 AI 建议期渠道销售额 − 可比基线期销售额）</div>'
      + '<div class="formula" style="margin-top:8px">增量毛利 = 增量销售额 − 增量商品成本（同口径）</div>'
      + '<div class="formula" style="margin-top:8px">增量利润 = 增量毛利 − 增量渠道费用 − 增量活动投入</div>'
      + '<div class="formula" style="margin-top:8px">系统 ROI = 增量利润 ÷ 系统投入（工具 + 人力 + 内容成本）</div>'
      + '<div class="note warn" style="margin-top:11px">' + icon('alert', 13) + '<div><b>接入前不展示：</b>任何金额、ROI、增幅或趋势图；接入后需同时标注归因窗口（建议默认 7 天，待品牌确认）与归因限制：无法把订单单独归因给单篇内容。</div></div></div>'
      + '</div>';
  }
  if (tab === 'B') {
    const vms = vmCard('opp_rec', { sub: '近 12 周进入评估、去重后给出明确建议（A / B / C / D）' })
      + vmCard('opp_adopt', { pct: 41.7, sub: '5 / 12 · 认领并确认分流（含改道）' })
      + vmCard('opp_eff', { pct: 60, sub: '3 / 5 · 已验证 3 条，样本不足', tag: '样本不足' })
      + vmCard('opp_hit', { pct: 66.7, sub: '2 / 3 · 仅 3 条到期，样本不足', tag: '样本不足' })
      + vmCard('opp_high', { pct: 80, sub: '4 / 5 · 高潜已验证 5 条，样本不足', tag: '样本不足' })
      + vmCard('opp_miss', { pct: 10, sub: '1 / 10 · 越低越好；人工补录有效 1 条' });
    const verifyRows = VERIFY_ROWS.map(r => '<tr><td class="main-c">' + esc(r.opp) + '</td><td style="white-space:nowrap"><span class="mono" style="font-weight:700;color:var(--ink)">' + esc(r.ai) + ' → ' + esc(r.human.replace(/^[A-D] · /, '')) + '</span></td><td>' + tag(r.verify, r.verify === '已验证' ? 'leaf' : (r.verify === '未命中' ? 'gray' : 'honey')) + '</td><td class="small">' + esc(r.result) + '<span class="sub2">' + esc(r.note) + '</span></td></tr>').join('');
    return '<div class="vlead">' + icon('target', 13) + '<span><b>B 市场机会判断价值 · 这一层回答「AI 有没有帮我们更快找到对的机会」。</b> 近 12 周推荐 12 个、人工采纳 5 个、有效率 60%；多项验证样本不足 5 条，只作参考，不写「有效」。</span></div>'
      + '<div class="vgrid">' + vms + '</div>'
      + '<div class="vtwo">'
      + '<div class="card pad"><div class="section-h"><h3>近 4 周 AI 推荐机会（个）</h3><span>WEEKLY RECOMMENDED</span><em>四周合计 12 个 · 演示样本</em></div>' + vchart([2, 3, 4, 3], ['第 47 周', '第 48 周', '第 49 周', '第 50 周'])
      + '<div class="vlegend"><span><i style="background:var(--blue)"></i>峰值周</span><span><i style="background:var(--soft);border:1px solid var(--line2)"></i>其他周</span><span>柱高 = 当周新增推荐机会数</span></div>'
      + '<div class="note blue" style="margin-top:10px">' + icon('info', 13) + '<div>「推荐机会」按爆点卡去重计数：同一爆点被多次评估只计 1 条；未认领的机会也计入推荐数，是否采纳另算。</div></div></div>'
      + '<div class="card pad"><div class="section-h"><h3>预测验证记录</h3><span>VERIFICATION</span><em>' + VERIFY_ROWS.length + ' 条演示记录</em></div>'
      + '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>机会</th><th>AI → 人工决策</th><th>验证</th><th>结果 / 备注</th></tr></thead><tbody>' + verifyRows + '</tbody></table><div class="tbl-foot"><span>未到期预测不进分母；样本 &lt; 5 条不写「有效」。</span><span>演示数据</span></div></div></div>'
      + '</div>'
      + '<div class="note" style="margin-top:12px">' + icon('info', 13) + '<div><b>为什么把采纳率与有效率分开：</b>采纳率反映运营是否采用 AI 建议；有效率 / 命中率反映被采纳且到验证窗口的机会里，结果是否与预测一致。两者样本都小，需持续记录才能下结论。</div></div>';
  }
  if (tab === 'C') {
    const vms = vmCard('eff_gain', { pct: 66.7, sub: '1 − 14 / 42 分钟；人工 n=12 · AI n=9（演示）' })
      + vmCard('eff_manual', { val: '42', unit: '分钟 / 次', sub: '不用系统时的基线：看趋势、看竞品、写选题' })
      + vmCard('eff_ai', { val: '14', unit: '分钟 / 次', sub: '在系统给出的结构上核对、改稿、提交' })
      + vmCard('eff_out', { val: '2.4', unit: '篇 / 周', sub: '通过审核并排期的内容 ÷ 人数 ÷ 周数（6 周均值）' })
      + vmCard('eff_adopt', { pct: 66.7, sub: '6 / 9 · 保留核心结构并通过审核' })
      + vmCard('eff_rework', { pct: 22.2, sub: '2 / 9 · 越低越好；送审后被退回修改' });
    return '<div class="vlead">' + icon('clock', 13) + '<span><b>C 员工效率提升价值 · 这一层回答「省了多少时间」。</b> 人工基线 42 分钟 / 次，AI 协作 14 分钟 / 次，效率提升 66.7%；样本来自演示的人工记录与任务时间戳。</span></div>'
      + '<div class="vgrid">' + vms + '</div>'
      + '<div class="vtwo">'
      + '<div class="card pad"><div class="section-h"><h3>人工基线 vs AI 协作（分钟 / 次）</h3><span>COMPARE</span><em>一次研究到初稿</em></div>'
      + '<div class="compare-row"><span class="cl">人工基线</span><div class="ct"><i style="width:100%;background:var(--line2)"></i><em>42 分钟</em></div><span class="cv">42</span><span class="cn">n=12</span></div>'
      + '<div class="compare-row"><span class="cl">AI 协作</span><div class="ct"><i style="width:33%;background:var(--blue)"></i><em>14 分钟</em></div><span class="cv">14</span><span class="cn">n=9</span></div>'
      + '<div class="compare-row"><span class="cl">节省</span><div class="ct"><i style="width:67%;background:var(--leaf)"></i><em>28 分钟 / 次</em></div><span class="cv">28</span><span class="cn">分钟 / 次</span></div>'
      + '<div class="note leaf" style="margin-top:11px">' + icon('checkCircle', 13) + '<div><b>节省 28 分钟 / 次（效率提升 66.7%）。</b> 口径为 1 − AI 协作耗时 ÷ 人工基线耗时；样本量小，仅用于验证口径，不代表长期稳定值。</div></div></div>'
      + '<div class="card pad"><div class="section-h"><h3>AI 协作耗时 · 近 4 周（分钟 / 次）</h3><span>WEEKLY</span><em>越短越好</em></div>' + vchart([16, 15, 12, 13], ['第 47 周', '第 48 周', '第 49 周', '第 50 周'])
      + '<div class="vlegend"><span><i style="background:var(--blue)"></i>峰值周</span><span><i style="background:var(--soft);border:1px solid var(--line2)"></i>其他周</span><span>对照基线 42 分钟 / 次</span></div>'
      + '<div class="note" style="margin-top:10px">' + icon('info', 13) + '<div>耗时为从选题研究开始到初稿提交的人工协作时长，不含 AI 生成等待时间（秒级）。</div></div></div>'
      + '</div>';
  }
  /* D */
  const vms = vmCard('rel_trace', { pct: 100, sub: '42 / 42 · 每条结论可回到原始公开信号或确认人' })
    + vmCard('rel_succ', { pct: 95.2, sub: '40 / 42 · 近 7 天 AI 任务一次成功返回' })
    + vmCard('rel_full', { pct: 78, sub: '品牌内部字段未接入，按不完整计', tag: '有缺口' })
    + vmCard('rel_err', { val: '0', unit: '起', sub: '近 12 周 · 经复核确认：无编造 SKU / 价格 / 销量 / 功效结论' })
    + vmCard('rel_log', { pct: 80, sub: '4 / 5 · 1 条到期预测待补录结果与原因', tag: '1 条待补录' });
  return '<div class="vlead">' + icon('shield', 13) + '<span><b>D 系统可靠性与质量保障 · 这一层回答「AI 的输出能不能被信任」。</b> 证据可追溯 100%、AI 任务成功 95.2%、数据完整率 78%（品牌内部字段待接入），重大品牌事实错误 0 起。</span></div>'
    + '<div class="vgrid">' + vms + '</div>'
    + '<div class="vtwo">'
    + '<div class="card pad"><div class="section-h"><h3>AI 任务成功率 · 近 4 周（%）</h3><span>RELIABILITY</span><em>越低越要排查失败任务</em></div>' + vchart([90, 93.5, 97.6, 95.2], ['第 47 周', '第 48 周', '第 49 周', '第 50 周'])
    + '<div class="vlegend"><span><i style="background:var(--blue)"></i>峰值周</span><span><i style="background:var(--soft);border:1px solid var(--line2)"></i>其他周</span><span>任务 = 爆点摘要 / 评估 / 策划 / 初稿 / 预审</span></div>'
    + '<div class="note" style="margin-top:10px">' + icon('info', 13) + '<div>近 7 天 42 次任务成功 40 次、失败 2 次均已人工补做并留痕；失败不会静默跳过。</div></div></div>'
    + '<div class="card pad"><div class="section-h"><h3>数据完整性缺口</h3><span>DATA GAPS</span><em>未接入 = 不完整，不计 100%</em></div>'
    + vlockRows([
      ['品牌 SKU 与规格库', '无法判断现有产品能否承接', '待接入'],
      ['门店库存与在售', '不判断「有没有货」', '待接入'],
      ['供应链产能', '不承诺可接单量', '待接入'],
      ['成本与毛利', '商业增量全部「待测算」', '待接入'],
      ['门店地址与营业时间', '内容只写「以品牌确认为准」', '待品牌确认'],
      ['1 条到期预测验证记录', '结果 + 原因待运营补录', '待补录']
    ])
    + '<div class="note warn" style="margin-top:11px">' + icon('alert', 13) + '<div><b>质量控制规则：</b>AI 不给未接入的字段编造数字；预审拦截无凭证宣称；每条判断附来源；失败任务保留记录并人工补做。</div></div></div>'
    + '</div>';
}
RENDER.value = function(){
  const K = [
    { id: 'inc_profit', label: '商业增量毛利', val: '待测算', unit: '', locked: true, sub: '订单 / 成本 / 费用未接入；不估算、不显示 ¥0', more: '看口径与待接入数据 →' },
    { id: 'opp_adopt', label: '机会采纳率', val: '41.7%', unit: '5 / 12', locked: false, sub: '人工认领并确认分流（含改道）占 AI 推荐机会', more: '看口径与样本 →' },
    { id: 'eff_adopt', label: '内容初稿采用率', val: '66.7%', unit: '6 / 9', locked: false, sub: 'AI 初稿经人工编辑后保留核心结构并通过', more: '看口径与样本 →' },
    { id: 'rel_trace', label: '证据可追溯率', val: '100%', unit: '42 / 42', locked: false, sub: '每条结论可回到公开信号或已确认资料', more: '看口径与样本 →' }
  ];
  const kpiHTML = K.map(k => '<div class="kpi click' + (k.locked ? ' locked' : '') + '" data-act="open-metric" data-arg="' + k.id + '" role="button" tabindex="0" aria-label="查看「' + k.label + '」指标口径"><div class="kk">' + (k.locked ? icon('lock', 12) : '') + k.label + '</div><div class="kv"><b class="' + (k.locked ? 'lock' : '') + '">' + k.val + '</b>' + (k.unit ? '<small>' + k.unit + '</small>' : '') + '</div><div class="ks">' + k.sub + '</div><span class="more">' + k.more + '</span></div>').join('');
  const vtabs = [['A', '商业增量价值', '生意'], ['B', '市场机会判断价值', '机会'], ['C', '员工效率提升价值', '效率'], ['D', '系统可靠性与质量保障', '可靠']].map(t => '<button class="vtab' + (state.vtab === t[0] ? ' on' : '') + '" data-act="vtab" data-arg="' + t[0] + '"><span class="vl">' + t[0] + '</span>' + t[1] + '</button>').join('');
  return pageHead('06 · AI VALUE', 'AI 商业价值', '用四层看 AI 的价值：A 商业增量（待测算）、B 市场机会判断、C 员工效率提升、D 系统可靠性与质量保障。所有数字为演示样本，点击任一指标看定义、公式与样本明细。', '<span class="demo">演示样本 · 非真实经营</span>')
    + '<div class="kpi-row">' + kpiHTML + '</div>'
    + '<div class="vtabs">' + vtabs + '</div>'
    + '<div class="vpanel">' + valuePanel(state.vtab) + '</div>'
    + '<div class="note" style="margin-top:14px">' + icon('info', 13) + '<div><b>价值口径说明：</b>所有指标均为演示样本（样本量小），仅用于验证口径与展示方式，不代表德罗心真实经营结果。商业增量四项在订单 / 成本 / 费用接入前一律「待测算」；预测类指标必须同时展示验证状态与样本量，样本不足时不写「有效」；点击任一卡片可查看定义、计算公式、数据来源与样本明细。</div></div>';
};
