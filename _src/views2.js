/* ============================================================
   德罗心「引爆台」Web 原型 V2 · 视图（中）
   04 AI 营销策划 · 内容生产台 · 样本与选题 · 内容资产
   ============================================================ */

/* ---------------- 预审规则（AI 只提示，不签字） ---------------- */
const RE_EXTREME = /最好吃|最佳|最棒|顶级|绝对|全网第一|销量第一|第一品牌/g;
const RE_CLAIM = /低糖|0\s*蔗糖|零糖|无蔗糖|治愈|养生|减肥/g;
function issueListOf(v){
  const text = String((v && v.title) || '') + '\n' + String((v && v.body) || '');
  const out = [];
  const ext = text.match(RE_EXTREME);
  if (ext && ext.length) {
    const u = Array.from(new Set(ext)).map(x => '「' + esc(x) + '」').join('、');
    out.push({ level: 'red', key: 'extreme', msg: '命中极限词 ' + ext.length + ' 处：<b>' + u + '</b>。广告法禁止绝对化用语，须改写为具体感受或事实描述。' });
  } else out.push({ level: 'grn', msg: '未发现极限词（最好吃 / 最佳 / 绝对等）' });
  const cl = text.match(RE_CLAIM);
  if (cl && cl.length) {
    const u = Array.from(new Set(cl)).map(x => '「' + esc(x) + '」').join('、');
    out.push({ level: 'red', key: 'claim', msg: '命中功效 / 成分宣称 ' + cl.length + ' 处：<b>' + u + '</b>。德罗心当前无检测报告凭证，不得使用该类表述。' });
  } else out.push({ level: 'grn', msg: '未发现未挂凭证的功效 / 成分宣称' });
  if (/待品牌确认|以品牌确认为准|以品牌官方信息为准|品牌确认为准|待确认/.test(text)) out.push({ level: 'grn', msg: '品牌待确认信息已留白或标注（价格 / 门店 / 到手日等）' });
  else out.push({ level: 'yel', key: 'fact', msg: '未标注「待品牌确认」：到手日、门店、库存、价格等品牌内部信息，请留白或写「以品牌确认为准」。' });
  return out;
}
function pcheckScore(c){
  const is = issueListOf(curVer(c));
  const red = is.filter(i => i.level === 'red').length, yel = is.filter(i => i.level === 'yel').length;
  return Math.max(0, 100 - 35 * red - 10 * yel);
}
function precheckHTML(c, opts){
  const o = opts || {};
  const is = issueListOf(curVer(c));
  const html = is.map(i => {
    const lv = i.level === 'red' ? 'red' : (i.level === 'yel' ? 'yel' : 'grn');
    const mark = lv === 'grn' ? '✓' : '!';
    const fix = (o.fix !== false && i.key) ? '<span class="fix" data-act="studio-fix" data-arg="' + i.key + '">' + icon('spark', 11) + ' 采纳 AI 改法</span>' : '';
    return '<div class="issue"><span class="lv ' + lv + '">' + mark + '</span><div class="ib"><p>' + i.msg + '</p>' + fix + '</div></div>';
  }).join('');
  return { html, issues: is };
}
function applyAllFixes(v){
  const fixE = s => String(s || '').replace(/最好吃/g, '奶香浓').replace(/最佳/g, '更合适').replace(/最棒/g, '不错').replace(/顶级/g, '优选').replace(/绝对/g, '确实');
  const fixC = s => String(s || '').replace(/低糖配方吃多了也不怕/g, '奶油轻盈，入口不腻（配方信息待品牌确认）').replace(/低糖|0\s*蔗糖|零糖|无蔗糖/g, '轻盈奶油').replace(/治愈/g, '被安慰').replace(/养生/g, '日常').replace(/减肥/g, '轻负担');
  v.title = fixC(fixE(v.title)); v.body = fixC(fixE(v.body));
}
function proofChips(c){
  const cd = state.cards.find(x => c.sourceLabel && c.sourceLabel.indexOf(x.id) >= 0);
  let items;
  if (cd) items = [['预售价 ¥' + cd.price, 'leaf', '预售卡已拍板'], ['规格 ' + cd.spec, 'leaf', '预售卡已拍板'], ['首批 ' + cd.batch + ' 份', 'leaf', '产能待确认'], ['到手日 待品牌确认', 'honey', ''], ['检测报告 无', 'red', '不得宣称低糖 / 0 蔗糖']];
  else items = [['价格 待品牌确认', 'honey', ''], ['规格 待品牌确认', 'honey', ''], ['门店信息 待品牌确认', 'honey', ''], ['检测报告 无', 'red', '不得宣称低糖 / 0 蔗糖']];
  return items.map(it => '<span class="tag ' + it[1] + '"' + (it[2] ? ' title="' + esc(it[2]) + '"' : '') + '>' + esc(it[0]) + '</span>').join('');
}

/* ---------------- AI 营销策划 ---------------- */
const GOAL_META = {
  '预售转化': { aud: '22–30 岁杭州女生 · 平安夜 / 圣诞有送礼或自拍需求', point: '把「限定 + 小份 + 先订先得」说清楚，评论区留「预售」' },
  '种草蓄水': { aud: '18–28 岁甜品爱好者 · 爱拍照打卡', point: '把季节感与「冬天第一口」的期待讲出来，弱化促销' },
  '节点打卡': { aud: '同城情侣 / 闺蜜 · 平安夜出片需求', point: '给一个具体时间建议 + 一个具体拍照机位' },
  '口碑测评': { aud: '对奶油 / 甜度敏感的谨慎型用户', point: '先给结论，再给两个具体感受依据' }
};
function planSeeds(){
  const out = [];
  state.cards.filter(c => c.status === '已立项').forEach(c => out.push({ key: 'card:' + c.id, kind: 'card', id: c.id, title: c.name + ' · 预售卡 ' + c.id, meta: '预售卡 · ¥' + c.price + ' · ' + c.spec + ' · 首批 ' + c.batch + ' 份 · ' + c.period + ' · 到手日待品牌确认' }));
  state.topics.filter(t => t.status === '待策划').forEach(t => out.push({ key: 'topic:' + t.id, kind: 'topic', id: t.id, title: t.short + ' · ' + t.title, meta: '爆点卡 ' + t.id + ' · 走 A 现货快线 · 热度 ' + t.heat + ' · 窗口余 ' + t.remain + ' 天' }));
  state.pool.filter(p => p.status === '待策划').forEach(p => out.push({ key: 'pool:' + p.id, kind: 'pool', id: p.id, title: p.title, meta: '选题池 ' + p.id + ' · ' + p.from }));
  return out;
}
const ASSET_TYPES = { fact: '品牌事实资料', idea: '创意想法', ref: '参考素材', brand: '品牌规范' };
const ASSET_TYPE_CLS = { fact: 'leaf', idea: 'honey', ref: 'blue', brand: 'deep' };
const ASSET_CATS = ['产品实拍', '包装', '产品细节', '产品资料', '营销想法', '活动构思', '竞品图片', '参考笔记', '案例链接', '参考文件', '品牌介绍', 'Logo', '视觉规范'];
const ASSET_TYPE_META = {
  fact:  { label: '品牌事实资料', hint: '可作为产品卖点事实来源', tone: 'leaf',  cats: ['产品实拍', '包装', '产品细节', '产品资料'] },
  idea:  { label: '创意想法',     hint: '营销想法与活动构思',     tone: 'honey', cats: ['营销想法', '活动构思'] },
  ref:   { label: '参考素材',     hint: '仅借表达与构图，不作事实', tone: 'blue',  cats: ['竞品图片', '参考笔记', '案例链接', '参考文件'] },
  brand: { label: '品牌规范',     hint: '品牌介绍、Logo 与视觉规范', tone: 'deep', cats: ['品牌介绍', 'Logo', '视觉规范'] }
};
const ASSET_CAT_GROUPS = [
  ['品牌事实 · 产品与资料', ASSET_TYPE_META.fact.cats],
  ['创意想法 · 主题与构思', ASSET_TYPE_META.idea.cats],
  ['参考素材 · 竞品与案例', ASSET_TYPE_META.ref.cats],
  ['品牌规范 · 标识与视觉', ASSET_TYPE_META.brand.cats]
];
function assetGuardHTML(type){
  const t = ASSET_TYPE_META[type] || ASSET_TYPE_META.ref;
  const map = {
    fact: '<b>事实来源已标记：</b>请只填写品牌已确认的名称、规格、价格与卖点；生成方案时会逐条列出事实来源。',
    ref:  '<b>事实边界：</b>竞品图片、参考笔记与案例链接只借表达与构图参考，<b>不会自动识别为德罗心真实产品</b>，也不进入产品事实。',
    idea: '<b>意图参考：</b>创意想法用于理解主题与语气，不会被当作品牌已确认的产品事实。',
    brand:'<b>品牌规范：</b>Logo 与视觉规范用于统一视觉表达，产品事实仍需单独标记为「品牌事实资料」。'
  };
  return '<div class="asset-guard ' + t.tone + '" id="assetGuard">' + icon(type === 'fact' ? 'checkCircle' : 'alert', 13) + '<div>' + (map[type] || map.ref) + '</div></div>';
}
function assetFilesHTML(files){
  const fs = files || [];
  if (!fs.length) return '';
  return '<div class="dz-files">' + fs.map((f, i) => {
    const isImg = /^image\//.test(f.type || '');
    const thumb = isImg && f.src ? '<img src="' + f.src + '" alt="">' : icon('file', 14);
    const kb = f.size ? (f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB') : '';
    return '<div class="dz-file"><span class="dz-fthumb' + (isImg ? '' : ' txt') + '">' + thumb + '</span>'
      + '<span class="dz-fname" title="' + esc(f.name) + '">' + esc(f.name) + '</span>'
      + (kb ? '<span class="dz-fsize">' + kb + '</span>' : '')
      + '<button type="button" class="dz-fdel" data-act="asset-file-del" data-arg="' + i + '" aria-label="移除 ' + esc(f.name) + '">' + icon('x', 12) + '</button></div>';
  }).join('') + '</div><button type="button" class="dz-clear" data-act="asset-file-clear">清空已选文件</button>';
}
function assetTypePickerHTML(type){
  return '<div class="field"><label>素材类型标记<em>*</em></label>'
    + '<div class="type-picker" id="assetTypePicker" role="radiogroup" aria-label="素材类型标记">'
    + Object.keys(ASSET_TYPE_META).map(k => {
      const m = ASSET_TYPE_META[k], on = k === type;
      return '<button type="button" class="type-opt ' + m.tone + (on ? ' on' : '') + '" data-act="asset-type" data-arg="' + k + '" role="radio" aria-checked="' + on + '">'
        + '<span class="to-dot"></span><span class="to-txt"><b>' + m.label + '</b><small>' + m.hint + '</small></span><span class="to-check">' + icon('check', 10) + '</span></button>';
    }).join('')
    + '</div><input type="hidden" id="assetType" value="' + type + '"></div>';
}
function assetCatSelectHTML(cat){
  return '<div class="field"><label>细分类别</label><div class="ui-select"><select id="assetCat">'
    + ASSET_CAT_GROUPS.map(g => '<optgroup label="' + g[0] + '">' + g[1].map(c => '<option' + (c === cat ? ' selected' : '') + '>' + c + '</option>').join('') + '</optgroup>').join('')
    + '</select><span class="ui-select-arrow">' + icon('chevronDown', 14) + '</span></div></div>';
}
function assetDropzoneHTML(files){
  return '<div class="field" style="margin-top:12px"><label>图片或文件（可多选）</label>'
    + '<div class="dropzone' + (files && files.length ? ' has-files' : '') + '" id="assetDrop" data-act="asset-drop" role="button" tabindex="0" aria-label="选择或拖拽文件">'
    + '<input type="file" id="assetFile" multiple accept="image/*,.pdf,.doc,.docx,.md,.txt" hidden>'
    + '<div class="dz-icon">' + icon('upload', 19) + '</div>'
    + '<div class="dz-copy"><b>点击选择，或把文件拖到这里</b><span>支持 JPG / PNG / PDF / Word / TXT / MD，可多选</span></div>'
    + '<span class="dz-cta">浏览文件</span>'
    + '</div><div id="assetFileList">' + assetFilesHTML(files) + '</div></div>';
}
function assetPickerHTML(mode){
  const d = state.assetDraft || { type: 'ref', cat: '参考笔记', files: [] };
  const isFile = mode === 'file';
  return assetTypePickerHTML(d.type)
    + '<div class="grid2" style="margin-top:12px">'
    + (isFile
      ? assetCatSelectHTML(d.cat) + '<div class="field"><label>文件来源</label><div class="dz-source">' + icon('shield', 13) + '<span>本地上传 · 仅浏览器内预览</span></div></div>'
      : '<div class="field"><label>名称<em>*</em></label><input class="inp" id="assetName" placeholder="例如：草莓奶油杯已确认卖点 / 竞品参考笔记"></div>' + assetCatSelectHTML(d.cat))
    + '</div>'
    + (isFile ? assetDropzoneHTML(d.files)
      : '<div class="field" style="margin-top:11px"><label>链接或资料内容</label><textarea class="inp" id="assetNote" rows="3" placeholder="粘贴案例链接、已确认产品名称 / 规格 / 卖点，或你的创意描述"></textarea></div>')
    + '<div id="assetGuardSlot" style="margin-top:11px">' + assetGuardHTML(d.type) + '</div>';
}
const ASSIST_QUICKS = ['优化标题', '增强情绪感染力', '减少广告感', '突出产品卖点', '优化正文结构', '缩短内容', '优化标签', '优化封面'];
const ASSIST_SCOPES = [['whole', '整篇内容'], ['title', '仅标题'], ['body', '仅正文'], ['selection', '正文选中段落'], ['tags', '标签'], ['cover', '封面']];
const ASSIST_SCOPE_NAME = ASSIST_SCOPES.reduce((o, x) => (o[x[0]] = x[1], o), {});

function planAssetsHTML(){
  const list = state.planAssets || [];
  if (!list.length) return '<div class="asset-empty">暂无素材。所有素材均为可选项，没有素材也可以直接生成策划方案。</div>';
  return '<div class="asset-list">' + list.map(a => {
    const thumb = a.kind === 'image' && a.src
      ? '<button class="asset-thumb" data-act="plan-asset-preview" data-arg="' + a.id + '" title="预览">' + (a.src.indexOf('data:image') === 0 ? '<img src="' + a.src + '" alt="' + esc(a.name) + '">' : icon('file', 16)) + '</button>'
      : '<button class="asset-thumb txt" data-act="plan-asset-preview" data-arg="' + a.id + '" title="预览">' + icon(a.kind === 'link' ? 'link' : 'file', 16) + '</button>';
    const factNote = a.type === 'fact' ? '<span class="tag leaf">可作事实来源</span>' : (a.type === 'ref' ? '<span class="tag honey">不作产品事实</span>' : '');
    return '<div class="asset-item">' + thumb
      + '<div class="asset-meta"><b>' + esc(a.name) + '</b><div class="asset-tags"><span class="tag ' + (ASSET_TYPE_CLS[a.type] || 'gray') + '">' + esc(ASSET_TYPES[a.type] || a.type) + '</span><span class="tag gray">' + esc(a.cat) + '</span>' + factNote + '</div></div>'
      + '<button class="asset-del" data-act="plan-asset-del" data-arg="' + a.id + '" title="删除素材" aria-label="删除素材">' + icon('x', 12) + '</button></div>';
  }).join('') + '</div>';
}
function planIntentOf(text){
  const s = String(text || '');
  return {
    noPrice: /不要写价格|不写价格|去掉价格|隐去价格|不出现价格/.test(s),
    gift: /送礼|礼物|伴手礼|送人/.test(s),
    photo: /拍照|机位|出片|构图|拍摄/.test(s),
    short: /简短|缩短|精简|简洁|不要太长/.test(s),
    natural: /自然|不像广告|广告感|口语|生活化/.test(s),
    emotion: /情绪|氛围|感染力|温暖/.test(s),
    evaluate: /测评|对比|怎么选|攻略/.test(s)
  };
}
function buildPlan(seed, goal, opts){
  const o = opts || {};
  const brief = String(o.brief || '').trim();
  const feedback = String(o.feedback || '').trim();
  const intent = planIntentOf(brief + ' ' + feedback);
  const assets = state.planAssets || [];
  const factAssets = assets.filter(a => a.type === 'fact');
  const refAssets = assets.filter(a => a.type === 'ref');
  const ideaAssets = assets.filter(a => a.type === 'idea');
  const brandAssets = assets.filter(a => a.type === 'brand');
  const gm = GOAL_META[goal] || GOAL_META['预售转化'];
  const c = seed.kind === 'card' ? state.cards.find(x => x.id === seed.id) : null;
  const t = seed.kind === 'topic' ? state.topics.find(x => x.id === seed.id) : null;
  const p = seed.kind === 'pool' ? state.pool.find(x => x.id === seed.id) : null;
  const nm = c ? c.name.split(' · ')[0] : (seed.title.split('｜')[0] || seed.title).trim();
  const redlines = ['不用「最好吃 / 最佳 / 绝对」等极限词，改用具体口感与场景描述', '不用未挂检测报告的「低糖 / 0 蔗糖」等成分或功效宣称', '到手日、门店地址与营业时间、库存与产能统一写「以品牌确认为准」', '不编造销量、价格、库存或门店数量'];
  if (refAssets.length) redlines.push('已附 ' + refAssets.length + ' 份参考素材（竞品图片 / 参考笔记 / 案例等）：只作表达与构图参考，绝不识别为德罗心真实产品，也不进入产品事实');
  const factList = [];
  if (c) factList.push({ txt: '预售价 ¥' + c.price + ' · ' + c.spec + ' · 预售期 ' + c.period + ' · 首批 ' + c.batch + ' 份', src: '预售卡 ' + c.id + '（已拍板）' });
  factAssets.forEach(a => factList.push({ txt: (a.note || a.text || a.name).slice(0, 160), src: '品牌事实资料《' + a.name + '》' }));
  if (!factList.length) factList.push({ txt: '价格 · 规格 · 门店 · 库存等待品牌确认，不写具体数字', src: '待品牌确认 · 暂无已确认品牌事实资料' });
  const factText = factList.map(x => x.txt).join('；');
  const factSourceText = factList.map(x => x.txt + '〔来源：' + x.src + '〕').join('；');
  const srcLabel = c ? '预售卡 ' + c.id : ((t ? '爆点卡 ' + t.id : '选题池 ' + (p ? p.id : '')) + ' · ' + seed.title);
  const goalTheme = intent.gift ? '把「一份心意」讲具体：送出场景 + 一个可确认的理由，不堆促销词'
    : (intent.photo ? '给一个具体机位与光线建议，让「出片」成为分享理由，事实留白'
      : (intent.natural ? '用日常口吻讲一个真实瞬间，弱化叫卖，让产品自然出现在场景里'
        : (intent.emotion ? '用冬日温暖的具体细节带出情绪，再落到可确认的产品事实'
          : gm.point)));
  const audience = intent.gift ? '22–30 岁杭州女生 · 有节日送礼 / 伴手礼需求，看重体面与不踩雷'
    : (intent.evaluate ? '对奶油 / 甜度敏感的谨慎型用户 · 先看结论再决定'
      : gm.aud);
  const insight = intent.emotion
    ? '天气转冷后，用户更想要「被照顾到」的小确幸：不是被推销，而是有人替她把下班后的那一口甜安排好；情绪来自具体场景，不来自夸张形容词。'
    : (intent.gift
      ? '送礼用户最怕「看着好看、送出没话说」：需要一个能自然讲出口的理由，以及不踩雷的体面感；价格与到手安排必须确认后才写。'
      : '用户刷到甜品笔记时，先判断「是不是我此刻想要的」，再判断「会不会踩雷」：用具体场景与可核对的事实降低决策成本，比堆形容词更有效。');
  const ideas = ideaAssets.map(a => a.note || a.text || a.name).join('；');
  const creative = (ideas ? '用户创意：' + ideas + '。' : '') + (intent.short
    ? '短平快结构：一句场景切入 + 一条事实 + 一句互动，不铺长段。'
    : (intent.natural ? '日记式口吻：一个真实下午 + 两个具体感受 + 一句留白式提问，避免「开启 / 限时 / 先订」等叫卖句。'
      : (intent.evaluate ? '先给主观结论，再给分量 / 场景 / 口味三条依据，结尾提问收集真实反馈。'
        : '「场景 + 一个具体理由」切入，正文只写已确认事实与可公开体验，门店与价格留待品牌确认。')));
  const xhsForm = intent.short ? '小红书图文 · 3–4 图（封面 + 2 张细节 + 1 张场景）'
    : (intent.photo ? '小红书图文 · 5–6 图（封面机位示范 + 细节特写 + 包装一角）'
      : '小红书图文 · 4–6 图（封面场景 + 产品特写 + 包装 / 氛围）');
  const titles = ['「' + nm + '」｜' + (intent.gift ? '送出去有话说的一份心意' : '冬天里一个具体的理由'),
    (intent.evaluate ? nm + '怎么选｜先给结论，再给 3 个依据' : '下班顺路带走 ' + nm + '｜一个人也吃得完'),
    (intent.photo ? '窗边逆光这样拍 ' + nm + '｜机位与光线都给你' : nm + '｜把今天过得甜一点，不写没确认的数字')];
  const visual = intent.photo
    ? '窗边自然逆光，主体占画面 1/2；俯拍带包装盒一角，暖色灯串做虚化背景；参考素材仅借构图与光线，不挪用他人产品图。'
    : (intent.natural ? '生活化桌面随手拍：暖白自然光、木头或布面纹理，少摆拍；品牌规范以官方 Logo / 色调为准，不自行改标。'
      : '冰川蓝白 + 暖光点缀，产品实物居中、留出呼吸感；品牌名称与 Logo 使用官方素材，海报内价格 / 规格不进入文案事实。');
  const conversion = goal === '预售转化' ? (intent.noPrice ? '评论区留「预售」，人工确认后再回复；正文不写价格与到手日' : '评论区留「预售」，人工确认后回复；到手日与门店信息不写死')
    : (goal === '种草蓄水' ? '收藏 + 评论区聊场景，不引导站外交易' : (goal === '节点打卡' ? '评论区晒同款机位，带动同城自然互动' : '评论区收集真实口味反馈，沉淀口碑'));
  let kv, angles;
  if (c) {
    kv = [
      ['策划来源', '预售卡 ' + c.id + ' · ' + c.name + '（已拍板）'],
      ['目标人群', gm.aud],
      ['核心沟通点', gm.point],
      ['品牌事实', '预售价 ¥' + c.price + ' · ' + c.spec + ' · 预售期 ' + c.period + ' · 首批 ' + c.batch + ' 份'],
      ['待品牌确认', '到手日 · 门店自提信息 · 库存与余量'],
      ['禁止表述', '极限词；未挂检测报告的成分 / 功效宣称']
    ];
    const b1 = [nm + '预售开启：' + c.spec + '，预售价 ¥' + c.price + '，预售期 ' + c.period + '。首批 ' + c.batch + ' 份，先订先得；到手日以品牌确认为准。', '', '先给结论：奶油入口轻盈，草莓是当季的，甜度偏清爽，一个人吃完也不腻。', '', '三个具体感受：', '1. 奶油：入口轻，不齁甜', '2. 草莓：当季鲜果，酸甜刚好', '3. 分量：' + c.spec + '，一个人吃完刚好', '', '评论区留「预售」，确认后回复你。'].join('\n');
    const b2 = ['平安夜不想人挤人？下班顺路把 ' + nm + ' 带回家。', '', c.spec + '，预售价 ¥' + c.price + '，预售期 ' + c.period + '，到手日以品牌确认为准。', '', '窗边逆光 + 灯串做背景，杯子举到胸口高度，拍完趁新鲜吃。', '门店地址与营业时间以品牌官方信息为准（待品牌确认）。', '', '评论区说说你的平安夜安排。'].join('\n');
    const b3 = [nm + '预售进行中：' + c.period + '，单份 ' + c.spec + '，预售价 ¥' + c.price + '。', '', '首批 ' + c.batch + ' 份，订完即止；到手日以品牌确认为准，不承诺具体到达日期。', '', '想订的朋友评论区留「预售」，我们按顺序回复确认。'].join('\n');
    angles = [
      { name: '测评体', fmt: '图文 · 6 图', title: nm + '｜先给口感结论，再讲 3 个具体感受', desc: '先结论后依据：奶油、草莓、甜度三层描述；正文前半段放规格、预售价与预售期，到手日写「以品牌确认为准」。', tags: ['#' + nm, '#德罗心', '#预售'], extra: '口感为主观体验；避开极限词与成分宣称', body: b1 },
      { name: '场景体', fmt: '图文 · 4–6 图', title: '平安夜自拍｜' + nm + '单杯装，一个人也吃得完', desc: '平安夜窗边 + 灯串背景，突出单杯装的分量与随手拍氛围；引导评论区聊平安夜安排。', tags: ['#平安夜', '#' + nm, '#德罗心'], extra: '门店地址、营业时间只写「以品牌确认为准」', body: b2 },
      { name: '转化体', fmt: '图文 · 4 图', title: nm + '预售｜' + c.period + ' 限时开订，先订先得', desc: '明确预售价、预售期、首批量；引导评论区留「预售」，确认后回复；不承诺具体到手日期。', tags: ['#' + nm, '#预售', '#德罗心'], extra: '不写「保证到手」「当天送达」等承诺', body: b3 }
    ];
  } else {
    kv = [
      ['策划来源', (t ? '爆点卡 ' + t.id : '选题池 ' + p.id) + ' · ' + seed.title],
      ['目标人群', gm.aud],
      ['核心沟通点', gm.point],
      ['品牌事实', '价格 · 规格 · 门店 · 库存等待品牌确认，不写具体数字'],
      ['内容素材', t ? '公开信号 ' + t.evidence.length + ' 条 · 窗口 ' + t.window : p.from],
      ['禁止表述', '极限词；未挂检测报告的成分 / 功效宣称；未确认的门店信息']
    ];
    const b1 = [seed.title, '', '天冷了，想吃点甜的不用等节日。' + nm + '，适合下班顺路自提，也适合周末和朋友分着吃。', '', '价格、规格与门店信息以品牌确认为准（待品牌确认）；是否在售与库存，以品牌官方公告为准。', '', '评论区告诉我：你会和谁一起吃？'].join('\n');
    const b2 = [nm + '怎么选？先给结论：小份更适合一个人吃完，也更适合拍照。', '', '三个依据：', '1. 分量：小份不浪费，拍照也好看', '2. 场景：冬天节日多，随手带一份刚好', '3. 口味：以当季食材为主，换季有新鲜感', '', '具体价格、规格与在售门店以品牌确认为准（待品牌确认），不写未确认的数字。', '', '评论区说说你想试哪个口味。'].join('\n');
    const b3 = [seed.title, '', '01 怎么选：按人数选分量，一个人吃选小份', '02 怎么拍：窗边逆光 + 灯光做背景，主体占画面一半', '03 怎么带走：自提门店、营业时间与是否在售以品牌确认为准（待品牌确认）', '', '价格与预售信息以品牌确认为准，本文不写未确认的门店信息。', '', '先收藏，出门前再看一遍。'].join('\n');
    angles = [
      { name: '场景体', fmt: '图文 · 4–6 图', title: seed.title, desc: '用「场景 + 一个具体理由」切入，正文只写可公开确认的体验，门店与价格留待品牌确认。', tags: ['#' + nm, '#德罗心', '#杭州甜品'], extra: '不写未确认的价格、门店与库存', body: b1 },
      { name: '测评体', fmt: '图文 · 6 图', title: nm + '怎么选｜先给结论，再给 3 个依据', desc: '把「怎么选」拆成分量、场景、口味三点，减少决策成本；结尾用提问引导评论。', tags: ['#' + nm, '#德罗心', '#测评'], extra: '结论用主观体验表述，不做功效承诺', body: b2 },
      { name: '攻略体', fmt: '图文 · 5 图', title: seed.title.split('｜')[0] + '｜一篇讲清怎么选、怎么拍、怎么带走', desc: '攻略结构：01 怎么选 / 02 怎么拍 / 03 怎么带走；适合收藏转发，评论区可收集真实提问。', tags: ['#' + nm, '#攻略', '#德罗心'], extra: '门店营业时间、地址一律以品牌确认为准', body: b3 }
    ];
  }
  kv = kv.map(r => r[0] === '目标人群' ? ['目标人群', audience] : (r[0] === '核心沟通点' ? ['核心沟通点', goalTheme] : (r[0] === '品牌事实' ? ['品牌事实', factText] : r)));
  kv.push(['事实来源', factSourceText]);
  if (brief) kv.push(['用户想法', brief]);
  if (feedback) kv.push(['修改意见', feedback]);
  if (assets.length) kv.push(['参考与输入', '品牌事实资料 ' + factAssets.length + ' · 创意想法 ' + ideaAssets.length + ' · 参考素材 ' + refAssets.length + ' · 品牌规范 ' + brandAssets.length]);
  if (c) {
    angles[0].desc = angles[0].desc.replace('正文前半段放规格、预售价与预售期', intent.noPrice ? '正文不写价格' : '正文前半段放规格、预售价与预售期');
    angles[1].title = (intent.gift ? '送礼不踩雷｜' : '平安夜自拍｜') + nm + '单杯装，一个人也吃得完';
  }
  const sections = [
    ['核心营销主题', goalTheme + (brief ? '（结合你的想法：「' + brief.slice(0, 60) + '」）' : '')],
    ['目标人群', audience],
    ['消费需求和情绪洞察', insight],
    ['产品卖点及其事实来源', factSourceText],
    ['内容创意方向', creative],
    ['小红书内容形式', xhsForm],
    ['标题和选题建议', titles.join('｜')],
    ['视觉风格建议', visual + (brandAssets.length ? '（已附品牌规范 ' + brandAssets.length + ' 份，以官方规范为准）' : '')],
    ['转化目标', conversion],
    ['风险提醒和待确认信息', redlines.join('；') + '；待确认：到手日、门店地址与营业时间、库存与余量' + (refAssets.length ? '；参考素材不代表德罗心真实产品' : '')]
  ];
  return { seedKey: seed.key, goal, kv, angles, redlines, sections, brief, feedback, factList, refCount: refAssets.length, rev: o.rev || 1 };
}
function contentBodyFromPlan(seed, angle){
  if (angle && angle.body) return angle.body;
  return '（正文待撰写）\n\n价格、规格与门店信息以品牌确认为准（待品牌确认）。';
}

RENDER.plan = function(){
  const seeds = planSeeds();
  if (!seeds.some(s => s.key === state.planKey)) { state.planKey = seeds.length ? seeds[0].key : null; state.plan = null; }
  const seed = seeds.find(s => s.key === state.planKey) || null;
  const hasPlan = state.plan && state.plan.key === state.planKey;
  const goals = ['预售转化', '种草蓄水', '节点打卡', '口碑测评'];
  const confirmed = hasPlan && !!state.plan.confirmed;
  const assets = state.planAssets || [];

  const seedHTML = seeds.length ? seeds.map(s => '<button class="seed' + (s.key === state.planKey ? ' on' : '') + '" data-act="plan-seed" data-arg="' + s.key + '"><span class="sd"></span><div><b>' + esc(s.title) + '</b><span>' + esc(s.meta) + '</span></div></button>').join('')
    : '<div class="empty"><b>还没有可策划的来源</b>先在机会决策里走 C 路并立项生成预售卡，或到样本与选题里把选题加入选题池。</div>';

  const assetCard = '<div class="card pad plan-input-card"><div class="section-h"><h3>策划输入与参考素材</h3><span>INPUT</span><em>' + assets.length + ' 份 · 全可选</em></div>'
    + '<p class="small muted" style="line-height:1.6">补充产品图片 / 资料、用户创意、参考素材与品牌规范，帮助 AI 理解你的意图。上传后请标记类型与分类。</p>'
    + '<div class="asset-bar">' + btn(icon('plus', 12) + ' 上传图片 / 文件', 'ghost sm', 'plan-asset-open', 'file') + btn(icon('link', 12) + ' 添加资料 / 链接', 'ghost sm', 'plan-asset-open', 'text') + '</div>'
    + planAssetsHTML()
    + '<div class="note warn" style="margin-top:9px">' + icon('alert', 12) + '<div><b>事实来源约束：</b>只有「品牌事实资料」与已拍板预售卡可作为产品事实；竞品图片、参考笔记、案例链接等「参考素材」只借表达与构图，<b>不会自动识别为德罗心真实产品</b>。</div></div>'
    + '<div class="field" style="margin-top:10px"><label>补充你的策划想法和要求</label><textarea class="inp ta" data-plan-input="brief" rows="3" placeholder="用自然语言告诉 AI 想要什么效果，例如：突出送礼场景、不要写价格、照片要窗边逆光、语气自然一点…">' + esc(state.planBrief || '') + '</textarea></div></div>';

  let planHTML;
  if (!hasPlan) {
    planHTML = '<div class="empty"><b>还没有生成策划方案</b>选好来源与目标后，点「生成策划方案」：AI 结合你的输入给出十项策划内容、3 个内容角度与红线提醒，人工确认后才能进入内容生产。</div>';
  } else {
    const pl = state.plan.plan;
    const secHTML = pl.sections.map(r => '<div class="prow"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div>').join('');
    const angHTML = pl.angles.map((a, i) => '<div class="plan-angle"><div class="pa-h"><span class="no">0' + (i + 1) + '</span><b>' + esc(a.name) + '</b><span class="fmt">' + esc(a.fmt) + '</span></div><div class="pa-t">' + esc(a.title) + '</div><div class="pa-d">' + esc(a.desc) + '</div><div class="pa-f">' + a.tags.map(t => '<span class="tag blue">' + esc(t) + '</span>').join('') + (a.extra ? '<span class="tag honey">注意：' + esc(a.extra) + '</span>' : '') + '</div><div class="row wrap" style="margin-top:4px;gap:8px">' + btn('生成初稿并进生产台 ' + icon('arrowRight', 13), 'primary sm', 'plan-to-studio', i, confirmed ? '' : 'disabled') + '<span class="small muted">' + (confirmed ? '生成 M-xx · V1 草稿；可人工编辑后再送审' : '需先人工确认策划方案') + '</span></div></div>').join('');
    const hist = (state.plan.history || []).length > 1 ? '<button class="link" data-act="plan-history">查看修改记录 (' + state.plan.history.length + ')</button>' : '';
    planHTML = '<div class="plan-top"><div class="row wrap" style="gap:7px;align-items:center"><span class="tag blue mono">方案 V' + (state.plan.rev || 1) + '</span>'
      + (confirmed ? '<span class="tag leaf">已人工确认 · ' + esc(state.plan.confirmedAt || '') + '</span>' : '<span class="tag honey">待人工确认</span>')
      + (pl.feedback ? '<span class="small muted">最近意见：' + esc(pl.feedback.slice(0, 42)) + '</span>' : '')
      + hist + '</div>'
      + '<div class="row wrap" style="gap:8px;margin-top:9px">' + (confirmed ? btn('已确认方案', 'subtle sm', null, null, 'disabled') : btn(icon('checkCircle', 13) + ' 人工确认方案', 'primary sm', 'plan-confirm')) + '<span class="small muted">确认后才可生成初稿进入内容生产</span></div></div>'
      + '<div class="section-h" style="margin-bottom:6px"><h3>策划方案输出</h3><span>AI PLAN · 10 ITEMS</span><em>AI 生成 · 人工采用</em></div>'
      + '<div class="plan-kv">' + secHTML + '</div>'
      + '<div class="divider"></div><div class="section-h" style="margin-bottom:8px"><h3>3 个内容角度</h3><span>ANGLES</span><em>一期只做小红书图文</em></div><div class="stack">' + angHTML + '</div>'
      + '<div class="note warn" style="margin-top:11px">' + icon('alert', 13) + '<div><b>红线提醒：</b>' + pl.redlines.map(esc).join('；') + '。</div></div>'
      + '<div class="plan-feedback"><div class="field"><label>针对方案的修改意见（AI 重新生成）</label><textarea class="inp ta" data-plan-input="feedback" rows="2" placeholder="例如：更突出送礼场景 / 不要写价格 / 增加拍照机位建议 / 语气更自然">' + esc(state.planFeedback || '') + '</textarea></div>'
      + '<div class="row wrap" style="gap:8px;margin-top:8px">' + btn(icon('spark', 13) + ' 按意见重新生成方案', 'ghost sm', 'plan-revise') + '<span class="small muted">重新生成后需再次人工确认；原方案保留在修改记录中</span></div></div>';
  }

  return pageHead('04 · 内容策划与生产 <em>/ AI 营销策划</em>', 'AI 营销策划', '先选来源与目标，再补充产品资料、创意与参考素材；AI 理解你的意图协作策划，人工确认后才进入内容生产。', btn('样本与选题 ' + (SAMPLES.length + state.pool.length), 'ghost sm', null, null, 'data-go="research"') + btn('内容资产 ' + state.contents.length, 'ghost sm', null, null, 'data-go="assets"'))
    + tabs('content', 'plan', '可策划来源 ' + seeds.length + ' 个 · 一期平台：小红书图文 · 目标：' + esc(state.planGoal))
    + '<div class="plan-grid">'
    + '<div class="plan-left"><div class="card pad"><div class="section-h"><h3>策划来源</h3><span>SOURCE</span><em>' + seeds.length + ' 个</em></div><p class="small muted" style="margin-bottom:4px;line-height:1.6">只从「已立项预售卡 / 待策划爆点 / 待策划选题」取材；不存在来源的品牌数据一律标注「待品牌确认」。</p><div class="seed-list">' + seedHTML + '</div>'
    + '<div class="note" style="margin-top:12px">' + icon('info', 13) + '<div>还没有合适来源？去 <span class="link" data-go="research">样本与选题</span> 把爆款结构转成选题，或去 <span class="link" data-go="topics" data-arg="board">爆点池看板</span> 认领爆点并分流。</div></div></div>'
    + assetCard + '</div>'
    + '<div class="card pad"><div class="section-h"><h3>策划方案</h3><span>AI PLAN</span><em>协作生成 · 人工确认</em></div>'
    + '<div class="row wrap" style="gap:9px;align-items:flex-end"><div class="field" style="max-width:220px;flex:1"><label>营销目标</label><select class="sel" data-sel="plan-goal" style="height:34px;width:100%">' + goals.map(g => '<option' + (state.planGoal === g ? ' selected' : '') + '>' + g + '</option>').join('') + '</select></div>' + btn(icon('spark', 14) + ' 生成策划方案', 'primary', 'plan-gen', null) + '<span class="small muted" style="line-height:1.5">来源：' + (seed ? esc(seed.title) : '—') + '</span></div>'
    + '<div style="margin-top:13px">' + planHTML + '</div></div>'
    + '</div>';
};

/* ---------------- 内容生产台 ---------------- */
function studioList(selId){
  const rows = state.contents.filter(c => c.status !== '已发布');
  if (!rows.length) return '<div class="empty" style="border:0;background:none"><b>没有生产中的稿子</b>可从选题新建内容，或修订已发布内容。</div>';
  return rows.map(c => '<button class="citem' + (c.id === selId ? ' on' : '') + '" data-act="studio-pick" data-arg="' + c.id + '"><b>' + esc(curVer(c).title) + '</b><div class="cm">' + statusTag(c.status) + '<span class="mono">' + c.id + ' · V' + c.cur + '</span><span>' + ('封面 ' + (COVER_NAMES[c.cover] || '—')) + '</span></div></button>').join('');
}
function assistHTML(c){
  const scope = state.assistScope || 'whole';
  const sel = state.assistSel;
  const assets = state.assistAssets || [];
  const quicks = ASSIST_QUICKS.map(q => '<button class="quick-chip' + ((state.assistInstr || '').indexOf(q) >= 0 ? ' on' : '') + '" data-act="assist-quick" data-arg="' + esc(q) + '">' + esc(q) + '</button>').join('');
  const scopes = ASSIST_SCOPES.map(s => '<button class="scope-pill' + (scope === s[0] ? ' on' : '') + '" data-act="assist-scope" data-arg="' + s[0] + '">' + esc(s[1]) + '</button>').join('');
  const assetChips = assets.map(a => '<span class="assist-asset"><span class="tag ' + (ASSET_TYPE_CLS[a.type] || 'gray') + '">' + esc(ASSET_TYPES[a.type] || a.type) + '</span> ' + esc(a.name) + '<button data-act="assist-asset-del" data-arg="' + a.id + '" title="移除">' + icon('x', 10) + '</button></span>').join('');
  return '<div class="assist" id="aiAssist"><div class="assist-h"><b>' + icon('spark', 14) + ' AI 修改与优化助手</b><span>CO-CREATE</span><em>先预览，不自动覆盖当前内容</em></div>'
    + '<div class="field"><label>告诉我怎么改（自然语言）</label><textarea class="inp ta" id="aiInstr" data-assist="instr" rows="3" placeholder="例如：标题不够吸引人，请重新写 / 正文太像广告，改得自然一点 / 开头缺乏吸引力，增强情绪感染力 / 保留原意，缩短正文 / 不要夸大产品效果 / 参考新上传的图片，重新调整封面">' + esc(state.assistInstr || '') + '</textarea></div>'
    + '<div class="assist-quick">' + quicks + '</div>'
    + '<div class="assist-scope"><span>修改范围</span><div class="row wrap" style="gap:6px">' + scopes + '</div></div>'
    + (sel && sel.text ? '<div class="assist-sel">' + icon('check', 12) + ' 已选中正文第 ' + sel.start + '–' + sel.end + ' 字：「' + esc(sel.text.slice(0, 46)) + (sel.text.length > 46 ? '…' : '') + '」，提交后仅改该段</div>' : (scope === 'selection' ? '<div class="assist-sel warn">请先在上方正文中拖选一段文字，再提交修改；其他内容保持不变。</div>' : ''))
    + '<div class="assist-assets"><button class="link" data-act="assist-asset-open">' + icon('plus', 11) + ' 补充参考图片 / 素材后再次修改</button>' + (assets.length ? '<div class="row wrap" style="gap:6px;margin-top:6px">' + assetChips + '</div>' : '<span class="small muted"> · 仅作风格 / 封面参考，不自动成为产品事实</span>') + '</div>'
    + '<div class="procbar" id="aiProc" hidden>' + icon('spark', 13) + ' AI 正在理解你的修改意见与范围，生成预览…</div>'
    + '<div class="row wrap" style="gap:8px;margin-top:9px">' + btn(icon('spark', 13) + ' 生成修改预览', 'primary sm', 'assist-preview', c.id) + '<span class="small muted">采用后生成新版本，原版本与审核记录均保留</span></div></div>';
}
function versionRowsHTML(c){
  return c.versions.slice().reverse().map(x => {
    const isCur = x.v === c.cur;
    const vr = x.review || null;
    const st = isCur ? statusTag(c.status) : (vr && vr.status ? tag('历史 · ' + vr.status, 'gray') : tag('历史版本', 'gray'));
    return '<div class="vrow' + (isCur ? ' on' : '') + '"><div class="vrow-top"><span class="vno">V' + x.v + '</span>' + st + (isCur ? '<span class="tag blue">当前</span>' : '')
      + '<span class="vt">' + esc(x.time || '') + '</span><span class="vact"><button class="link" data-act="ver-diff" data-arg="' + c.id + '|' + x.v + '">对比</button>'
      + (isCur ? '' : '<button class="link" data-act="ver-restore" data-arg="' + c.id + '|' + x.v + '">恢复</button>') + '</span></div>'
      + '<div class="vrow-meta">' + (x.request ? '<span>修改意见：' + esc(x.request) + '</span>' : '') + (x.scope ? '<span>修改范围：' + esc(ASSIST_SCOPE_NAME[x.scope] || x.scope) + '</span>' : '')
      + (x.summary ? '<span>AI 摘要：' + esc(x.summary) + '</span>' : '') + (x.note ? '<span>' + esc(x.note) + '</span>' : '')
      + (vr && vr.no ? '<span>绑定回执：' + esc(vr.no) + (vr.valid ? '（有效）' : '（已失效）') + '</span>' : '') + '</div></div>';
  }).join('');
}
function studioEditor(c){
  const v = curVer(c);
  const pc = precheckHTML(c);
  const reds = pc.issues.filter(i => i.level === 'red').length;
  const dis = reds > 0 || c.status === '审核中' || c.status === '已发布';
  const lockMsg = c.status === '审核中' ? '审核中：修改会撤回送审，需重新提交' : (c.status === '已发布' ? '已发布：请点「修订已发布内容」新建草稿；原回执将失效，仅作历史凭据' : (reds ? '还有 ' + reds + ' 项红色问题待处理，改完才可送审' : '预审无红色问题，可提交审核'));
  const covs = [0, 1, 2].map(i => '<button class="' + (c.cover === i ? 'on' : '') + '" data-act="cover-set" data-arg="' + i + '" aria-pressed="' + (c.cover === i) + '"><img src="' + IMG[i] + '" alt="' + COVER_NAMES[i] + ' 封面示意"><span>' + COVER_NAMES[i] + '</span></button>').join('');
  return '<div class="card editor"><div class="ed-top"><b>内容编辑</b><span class="tag blue mono" id="edVer">V' + c.cur + '</span><span id="edStatus">' + statusTag(c.status) + '</span><span class="r">' + btn(icon('save', 13) + ' 保存版本', 'ghost sm', 'save-version', c.id) + btn('提交审核 ' + icon('arrowRight', 13), 'primary sm', 'submit-review', c.id, dis ? 'disabled' : '') + '</span></div>'
    + '<div class="meta-line"><span class="id">' + c.id + '</span><span class="sep">·</span><span>来源：' + esc(c.sourceLabel || '人工新建') + '</span><span class="sep">·</span><span>' + (c.submittedBy ? '提交人 ' + esc(c.submittedBy) + ' · ' + esc(c.submittedAt || '') : '尚未提交审核') + '</span></div>'
    + assistHTML(c)
    + '<div class="ed-lab">标题 TITLE <span class="sp"></span><span class="muted" style="font-weight:600;letter-spacing:0;text-transform:none">人工可改 · 改后需重新送审</span></div>'
    + '<textarea class="ed-title" data-cf="title" rows="2" aria-label="标题">' + esc(v.title) + '</textarea>'
    + '<div class="ed-lab">正文 BODY <span class="sp"></span><span class="muted" style="font-weight:600;letter-spacing:0;text-transform:none">选中段落可仅改该段</span></div>'
    + '<textarea class="ed-body" data-cf="body" aria-label="正文">' + esc(v.body) + '</textarea>'
    + '<div class="ed-lab">标签 TAGS</div>'
    + '<input class="ed-tags" data-cf="tags" value="' + esc(v.tags) + '" aria-label="标签">'
    + '<div class="ed-lab">封面 COVER <span class="sp"></span><span class="muted" style="font-weight:600;letter-spacing:0;text-transform:none">演示素材：品牌公开海报，仅作版式示意；海报内价格 / 规格不进入文案事实</span></div>'
    + '<div class="ed-cover">' + covs + '</div>'
    + '<div class="ed-foot">' + btn(icon('spark', 13) + ' AI 改写为新版本', 'ghost sm', 'ai-rewrite', c.id) + '<span class="lockmsg" id="edLock">' + lockMsg + '</span></div>'
    + '<div class="ed-lab">版本历史 VERSIONS <span class="sp"></span><span class="muted" style="font-weight:600;letter-spacing:0;text-transform:none">每次修改均生成新版本 · 审核与回执只认 V' + c.cur + '</span></div>'
    + '<div class="versions" id="edVersions">' + versionRowsHTML(c) + '</div>'
    + '</div>';
}
RENDER.studio = function(){
  const prod = state.contents.filter(x => x.status !== '已发布');
  if (!prod.length || !prod.some(x => x.id === state.contentId)) state.contentId = (prod[0] || state.contents[0]).id;
  const c = content(state.contentId);
  const pubN = state.contents.filter(x => x.status === '已发布').length;
  const pc = precheckHTML(c);
  const reds = pc.issues.filter(i => i.level === 'red').length;
  const yels = pc.issues.filter(i => i.level === 'yel').length;
  const n = s => state.contents.filter(x => x.status === s).length;
  const right = '<div class="card pcheck pcheck-wrap"><div class="pcheck-h"><b>AI 预审 · 只给建议</b><span class="r">PRE-CHECK</span></div><p class="small muted" style="margin-top:4px;line-height:1.6">只提示风险，不替代法务与运营签字；红色项改完才可提交审核。</p><div id="pcheckList">' + pc.html + '</div><div class="proof"><b>品牌事实凭证（待确认项不写死）</b><div class="pchips">' + proofChips(c) + '</div></div><div class="pscore">可送审度（' + (reds ? '红 ' + reds + (yels ? ' · 黄 ' + yels : '') : (yels ? '黄 ' + yels : '无红项')) + '）<b id="edScore">' + pcheckScore(c) + '</b></div></div>';
  return pageHead('04 · 内容策划与生产 <em>/ 内容生产</em>', '内容生产台', '与 AI 多轮协作：用自然语言或快捷选项指定修改范围，生成预览后再采用为新版本；AI 预审只提示风险，人工签字才算通过。', btn('内容资产 ' + state.contents.length, 'ghost sm', null, null, 'data-go="assets"'))
    + tabs('content', 'studio', '草稿 ' + n('草稿') + ' · 审核中 ' + n('审核中') + ' · 已通过 ' + n('已通过') + ' · 已发布 ' + n('已发布'))
    + '<div class="studio">'
    + '<div class="card clist"><div class="clist-h"><b>生产中内容</b><span>' + prod.length + ' 篇</span></div>' + studioList(c.id) + '<div style="padding:10px 12px;display:flex;flex-direction:column;gap:6px">' + btn(icon('plus', 13) + ' 从选题新建内容', 'ghost sm block', 'studio-new', null) + btn('修订已发布内容 · ' + pubN + ' 篇', 'subtle sm block', 'revise-open', null, pubN ? '' : 'disabled') + '</div></div>'
    + studioEditor(c)
    + right
    + '</div>'
    + '<div class="note" style="margin-top:12px">' + icon('info', 13) + '<div><b>版本与审核绑定：</b>每次 AI 修改 / 人工保存都新建版本，原版本与审核结果归档保留，不自动继承；提交审核时绑定当前版本与内容哈希，改动后回到草稿并让旧回执失效，关联排期自动置「待重审」。<b>已发布内容</b>不在生产台直接编辑：查看原文 / 版本 / 回执去「内容资产库」，需要改动时点「修订已发布内容」显式新建草稿，原回执失效并仅作历史凭据，历史发布记录不变。</div></div>';
};

/* ---------------- 样本与选题 ---------------- */
RENDER.research = function(){
  if (state.resTab !== 'pool') state.resTab = 'samples';
  const sub = '<div class="vtabs"><button class="vtab' + (state.resTab === 'samples' ? ' on' : '') + '" data-act="res-tab" data-arg="samples"><span class="vl">01</span>爆款样本拆解 <span class="vl">' + SAMPLES.length + '</span></button><button class="vtab' + (state.resTab === 'pool' ? ' on' : '') + '" data-act="res-tab" data-arg="pool"><span class="vl">02</span>选题池 <span class="vl">' + state.pool.length + '</span></button></div>';
  let body;
  if (state.resTab === 'samples') {
    const cards = SAMPLES.map(s => '<div class="card pad" style="display:flex;flex-direction:column;gap:8px">'
      + '<div class="row" style="gap:6px">' + tag(esc(s.kind), 'blue') + '<span class="mono small muted" style="margin-left:auto">' + s.id + '</span></div>'
      + '<div class="serif strong" style="font-size:16px;line-height:1.45;letter-spacing:.005em">' + esc(s.title) + '</div>'
      + '<div class="small muted">' + esc(s.author) + ' · 赞 ' + s.likes + ' · 藏 ' + s.saves + ' · 评 ' + s.comments + '</div>'
      + '<ul style="display:flex;flex-direction:column;gap:4px">' + s.teardown.slice(0, 3).map((x, i) => '<li class="small" style="display:flex;gap:6px;color:var(--mid);line-height:1.6"><b class="mono" style="color:var(--blue-deep);flex:none">0' + (i + 1) + '</b><span>' + esc(x) + '</span></li>').join('') + '</ul>'
      + '<div class="note" style="display:block;font-size:11px;line-height:1.6"><b>可复用：</b>' + esc(s.reuse) + '</div>'
      + '<div class="note warn" style="font-size:11px;line-height:1.6">' + icon('alert', 12) + '<div><b>风险：</b>' + esc(s.risk) + '</div></div>'
      + '<div class="row wrap" style="gap:6px;margin-top:auto;padding-top:4px">' + btn('完整拆解', 'ghost xs', 'sample-open', s.id) + btn('加入选题池', 'ghost xs', 'sample-to-pool', s.id) + btn('用此选题策划', 'subtle xs', 'sample-to-plan', s.id) + '</div></div>').join('');
    body = '<div class="bgrid">' + cards + '</div>'
      + '<div class="note" style="margin-top:13px">' + icon('info', 13) + '<div><b>样本只借结构，不抄内容：</b>样本来自公开爆款笔记（演示样本）；拆解用于学习标题结构、封面构图与正文节奏，不照搬文案、图片或他人的口感结论。涉及门店与营业时间的，一律以品牌确认信息为准。</div></div>';
  } else {
    const rows = state.pool.map(p => '<tr><td class="num">' + p.id + '</td><td class="main-c">' + esc(p.title) + '</td><td>' + esc(p.from) + '</td><td>' + tag(p.status, p.status === '已策划' ? 'leaf' : 'honey') + '</td><td>' + (p.status === '待策划' ? btn('去策划 ' + icon('arrowRight', 12), 'subtle xs', 'pool-plan', p.id) : '<span class="small muted">已进入策划 / 生产</span>') + '</td></tr>').join('');
    body = '<div class="tbl-wrap" style="margin-top:13px"><table class="tbl"><thead><tr><th>编号</th><th>选题（只写角度与来源）</th><th>来源线索</th><th>状态</th><th>下一步</th></tr></thead><tbody>' + (rows || '<tr><td colspan="5"><div class="empty" style="border:0;background:none"><b>选题池还是空的</b>从「爆款样本拆解」里把可复用的结构加入选题池。</div></td></tr>') + '</tbody></table><div class="tbl-foot"><span>选题不写价格 / 门店 / 库存；具体品牌事实在策划与生产阶段由人工补齐或标注「待品牌确认」。</span><span>共 ' + state.pool.length + ' 条</span></div></div>'
      + '<div class="note" style="margin-top:13px">' + icon('info', 13) + '<div>「待策划」的选题会出现在 AI 营销策划的来源列表里；策划生成 3 个角度后，选一个生成内容初稿进入生产台。</div></div>';
  }
  return pageHead('04 · 内容策划与生产 <em>/ 样本与选题</em>', '爆款样本与选题池', '先看外部公开爆款怎么写的，再把可复用的结构变成自己的选题；样本只用于结构研究，不照搬文案与图片。', btn(icon('plus', 13) + ' 新增选题', 'ghost sm', 'pool-new-open', null))
    + tabs('content', 'research', '样本 ' + SAMPLES.length + ' 篇（公开）· 选题池 ' + state.pool.length + ' 条（待策划 ' + state.pool.filter(p => p.status === '待策划').length + '）')
    + sub + body;
};

/* ---------------- 内容资产 ---------------- */
RENDER.assets = function(){
  const af = state.assetF || 'all';
  const pubRes = computeHomeKpis(new Date(), state);
  const pubList = pubRes.publishedList || [];
  const nSt = s => state.contents.filter(c => c.status === s).length;
  const AF = [['all', '全部', state.contents.length + Math.max(0, pubList.length - state.contents.filter(c => c.status === '已发布').length)], ['草稿', '草稿', nSt('草稿')], ['审核中', '审核中', nSt('审核中')], ['已通过', '已通过', nSt('已通过')], ['已发布', '已发布', pubList.length]];
  const filterBar = '<div class="filters">' + AF.map(f => '<button class="fchip' + (af === f[0] ? ' on' : '') + '" data-act="asset-filter" data-arg="' + f[0] + '">' + f[1] + ' <b>' + f[2] + '</b></button>').join('') + '<span class="sp"></span><span class="small muted">' + (af === '已发布' ? '仅统计小红书平台确认发布成功的笔记 · 本月 ' + pubRes.cards.find(c => c.key === 'published').metrics.month + ' 篇 · 本周 ' + pubRes.cards.find(c => c.key === 'published').metrics.week + ' 篇' : '按当前状态筛选内容资产') + '</span></div>';
  if (af === '已发布') {
    const prows = pubList.map(p => {
      const realC = state.contents.find(x => x.id === p.contentId && x.status === '已发布');
      const acts = btn('发布记录', 'subtle xs', 'pub-record', p.contentId) + (realC ? btn('新建修订', 'ghost xs', 'revise-open', realC.id) : '');
      return '<tr><td class="num">' + esc(p.contentId) + '</td><td class="main-c">' + esc(p.title) + '<span class="sub2">发布账号：' + esc(p.account) + ' · 操作人 ' + esc(p.operator || '—') + '</span></td><td>' + tag('已发布', 'leaf') + '</td><td class="small">小红书平台确认成功</td><td>' + (p.receipt ? '<span class="tag out mono">' + esc(p.receipt) + '</span>' : '<span class="small muted">平台回执已登记</span>') + '</td><td class="small muted mono">' + kpiFmtDT(p.publishedAt) + '</td><td><div class="row" style="gap:5px">' + acts + '</div></td></tr>';
    }).join('');
    return pageHead('04 · 内容策划与生产 <em>/ 内容资产</em>', '内容资产库', '已按「已发布」筛选：仅展示平台确认发布成功的内容；已生成、待审核、待发布或发布失败的内容均不计入。', btn(icon('plus', 13) + ' 去生产台', 'ghost sm', null, null, 'data-go="studio"'))
      + tabs('content', 'assets', '已发布 ' + pubList.length + ' 篇（本月 ' + pubRes.cards.find(c => c.key === 'published').metrics.month + ' · 本周 ' + pubRes.cards.find(c => c.key === 'published').metrics.week + '） · 演示数据，含历史发布归档')
      + filterBar
      + '<div class="tbl-wrap" style="margin-top:13px"><table class="tbl"><thead><tr><th>编号</th><th>标题（已发布）</th><th>状态</th><th>发布平台</th><th>回执 / 凭据</th><th>发布时间</th><th>操作</th></tr></thead><tbody>' + (prows || '<tr><td colspan="7"><div class="empty" style="border:0;background:none"><b>暂无已发布内容</b>数据不足时如实显示，不编造发布量。</div></td></tr>') + '</tbody></table><div class="tbl-foot"><span>统计口径：平台确认发布成功计入；本周（周一起）与本月按实际日期动态计算。</span><span>演示数据 · 非真实经营</span></div></div>';
  }
  const rows = state.contents.filter(c => af === 'all' || c.status === af).map(c => {
    const v = curVer(c); const r = c.receipt;
    let rc;
    if (r && r.valid) rc = tag(r.no, 'leaf') + '<span class="sub2">绑定 V' + r.version + ' · 至 ' + esc(r.expire) + '</span>';
    else if (r) rc = tag(r.no + ' 已失效', 'red') + '<span class="sub2">V' + r.version + ' 修改后失效</span>';
    else rc = '<span class="small muted">—</span>';
    const hasPub = state.publish.some(p => p.contentId === c.id);
    const acts = (c.status === '已发布' ? btn('新建修订', 'ghost xs', 'revise-open', c.id) : btn('编辑', 'ghost xs', null, null, 'data-go="studio" data-arg="' + c.id + '"'))
      + (c.status === '审核中' ? btn('看审核', 'subtle xs', 'go-review', c.id) : btn('看审核', 'ghost xs', 'go-review', c.id))
      + (hasPub ? btn('看复盘', 'ghost xs', null, null, 'data-go="retro" data-arg="' + c.id + '"') : '');
    return '<tr><td class="num">' + c.id + '</td><td class="main-c">' + esc(v.title) + '<span class="sub2">V' + v.v + ' / 共 ' + c.versions.length + ' 个版本 · 最近 ' + esc(v.time || '') + '</span></td><td>' + statusTag(c.status) + '</td><td class="small">' + esc(c.sourceLabel || '人工新建') + '</td><td>' + rc + '</td><td class="small muted">' + esc(v.time || '—') + '</td><td><div class="row" style="gap:5px">' + acts + '</div></td></tr>';
  }).join('');
  const n = s => state.contents.filter(c => c.status === s).length;
  return pageHead('04 · 内容策划与生产 <em>/ 内容资产</em>', '内容资产库', '每篇内容的版本、来源、审核回执与发布状态集中在这里；旧版本与失效回执保留可追溯，不会被覆盖。', btn(icon('plus', 13) + ' 去生产台', 'ghost sm', null, null, 'data-go="studio"'))
    + tabs('content', 'assets', '共 ' + state.contents.length + ' 篇 · 草稿 ' + n('草稿') + ' · 审核中 ' + n('审核中') + ' · 已通过 ' + n('已通过') + ' · 已发布 ' + pubList.length)
    + filterBar
    + '<div class="tbl-wrap" style="margin-top:13px"><table class="tbl"><thead><tr><th>编号</th><th>标题（当前版本）</th><th>状态</th><th>来源</th><th>审核回执</th><th>最近更新</th><th>操作</th></tr></thead><tbody>' + (rows || '<tr><td colspan="7"><div class="empty" style="border:0;background:none"><b>还没有内容</b>从 AI 营销策划或内容生产台新建。</div></td></tr>') + '</tbody></table><div class="tbl-foot"><span>回执只在有效期内可用于排期与发布登记；修改内容后旧回执自动失效。</span><span>演示数据 · 非真实经营</span></div></div>'
    + '<div class="note" style="margin-top:13px">' + icon('info', 13) + '<div><b>为什么保留旧版本：</b>审核、回执与发布记录都绑定到具体版本；改稿不会抹掉历史。未发布内容点「编辑」回生产台；<b>已发布内容保持只读</b>，点「新建修订」显式生成新草稿，原回执失效但历史发布记录不变。点「看审核」查看双签与回执，点「看复盘」查看效果快照与复盘结论。</div></div>';
};
