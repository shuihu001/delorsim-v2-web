/* ============================================================
   首页顶部四张 KPI 卡片：数据层 + 指标统计规则（与展示分离）
   - HOME_KPI_META：四卡业务定义（顺序：市场感知 → 趋势洞察 → 内容成果 → 团队执行）
   - buildHomeKpiData(now)：可替换为后端 API 的数据结构（演示数据）
   - HOME_KPI_RULES：纯函数指标统计规则，输入原始数据与当前时间，输出指标
   - computeHomeKpis(now)：组件唯一消费入口
   ============================================================ */
const HOME_KPI_META = [
  {
    key: 'signal', role: '市场感知', title: '今日新增市场信号', unit: '条', icon: 'radar', theme: 'blue', themeName: '冰川蓝',
    tag: '实时感知', meaning: '展示系统当天新发现的有效市场情报信号，包括小红书内容、美团商品动态、消费者需求变化、热门产品讨论等。',
    rules: ['只统计当天首次发现的有效市场信号', '按去重键去重，不重复计算相同内容', '区分今日新增信号与历史累计采集量', '数据不足时如实显示，不允许编造'],
    goLabel: '市场情报与爆点 · 信号池（定位今日新增）'
  },
  {
    key: 'trend', role: '趋势洞察', title: 'AI发现热门趋势', unit: '个', icon: 'zap', theme: 'violet', themeName: '星云紫',
    tag: 'AI 聚类', meaning: '展示 AI 从市场信号中识别出的、具有增长潜力的热门趋势，由多条有效市场信号聚类形成。',
    rules: ['热门趋势须基于 ≥2 条有效信号聚类识别', '新增趋势指当天首次进入有效监测的趋势', '强信号须具备 ≥3 条公开数据证据', '普通关键词或单篇内容不认定为热门趋势'],
    goLabel: '市场情报与爆点 · 自动定位热门趋势'
  },
  {
    key: 'published', role: '内容成果', title: '已发布内容', unit: '篇', icon: 'send', theme: 'green', themeName: '翡翠绿',
    tag: '平台确认', meaning: '展示内容团队实际成功发布到小红书的笔记数量。',
    rules: ['只统计平台确认发布成功的内容', '已生成 / 待审核 / 待发布 / 发布失败均不计入', '本周（周一起）与本月按实际日期动态计算', '不将生成量或送审量当作发布量'],
    goLabel: '内容策划与生产 · 内容资产（筛选「已发布」）'
  },
  {
    key: 'task', role: '团队执行', title: '团队待办事项', unit: '项', icon: 'clipboard', theme: 'amber', themeName: '香槟橙',
    tag: '执行跟踪', meaning: '展示当前团队需要处理的全部有效任务，点击进入团队任务处理面板查看负责人、截止时间与状态。',
    rules: ['只统计尚未完成、尚未关闭的有效任务', '同一任务只统计一次（按任务 ID 去重）', '展示任务名称、负责人、截止时间和当前状态', '截止时间已过的任务以「已逾期」醒目标记'],
    goLabel: '团队任务处理面板'
  }
];

function kpiPad2(n){ return String(n).padStart(2, '0'); }
function kpiDayStart(d){ const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function kpiWeekStart(d){ const s = kpiDayStart(d); s.setDate(s.getDate() - ((s.getDay() + 6) % 7)); return s; }
function kpiMonthStart(d){ const x = new Date(d); x.setDate(1); x.setHours(0, 0, 0, 0); return x; }
function kpiFmtDT(ms){ const d = new Date(ms); return kpiPad2(d.getMonth() + 1) + '-' + kpiPad2(d.getDate()) + ' ' + kpiPad2(d.getHours()) + ':' + kpiPad2(d.getMinutes()); }
function kpiSameDay(a, b){ return kpiDayStart(new Date(a)).getTime() === kpiDayStart(new Date(b)).getTime(); }

/* 模拟原始数据源（结构与后端 API 对齐；明确标记演示数据） */
function kpiParseStamp(s, now){
  const m = String(s || '').match(/(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2})/);
  if (!m) return now.getTime();
  const d = new Date(now.getFullYear(), +m[1] - 1, +m[2], +m[3], +m[4], 0, 0);
  if (d.getTime() > now.getTime() + 3600e3) d.setFullYear(d.getFullYear() - 1);
  return d.getTime();
}
function buildHomeKpiData(now, st){
  const nowD = now ? new Date(now) : new Date();
  const nowMs = nowD.getTime();
  const todayStart = kpiDayStart(nowD).getTime();
  const yStart = todayStart - 864e5;
  const weekStart = kpiWeekStart(nowD).getTime();
  const monthStart = kpiMonthStart(nowD).getTime();

  /* 1. 市场信号原始流（含 1 条重复去重键，验证不重复计数；共 12 条今日唯一有效信号） */
  const sigSeeds = [
    ['xhs', '小红书内容', '「初雪蛋糕 4 寸」话题 24h 新增笔记环比 +38%，评论追问单杯分量', 'BP-1223-007'],
    ['meituan', '美团商品动态', '同商圈 3 公里内「圣诞限定 4 寸」上新 2 款，公开月售区间上移', 'BP-1223-007'],
    ['need', '消费者需求变化', '评论区高频提问从「好不好吃」转向「几个人吃 / 会不会腻」', 'BP-1223-005'],
    ['talk', '热门产品讨论', '「草莓奶油杯」单杯装讨论量上升，鲜奶油与当季草莓为高频词', 'BP-1223-002'],
    ['xhs', '小红书内容', '「树桩蛋糕」同城打卡笔记 3 天新增 60+ 篇，收藏率走高', 'BP-1223-004'],
    ['meituan', '美团商品动态', '公开菜单页「低糖巴斯克」提及「0 蔗糖」（需检测报告核实）', 'BP-1223-003'],
    ['need', '消费者需求变化', '平安夜下班后自提需求增加，「顺路带走」类关键词搜索上升', 'BP-1223-007'],
    ['talk', '热门产品讨论', '跨年聚会场景下「2 寸 / 小份多人拼」讨论热度抬升', 'BP-1223-006'],
    ['xhs', '小红书内容', '窗边逆光 + 灯串背景的蛋糕拍照模板被多篇笔记复用', 'BP-1223-007'],
    ['meituan', '美团商品动态', '周边竞品晚市时段「圣诞礼盒」库存状态变动频繁', 'BP-1223-006'],
    ['need', '消费者需求变化', '「一人食甜点」相关搜索词在午后时段集中出现', 'BP-1223-005'],
    ['talk', '热门产品讨论', '「初雪氛围感」拍照姿势合集互动增速高于同品类均值', 'BP-1223-004']
  ];
  const span = Math.max(nowMs - todayStart, 60e3);
  const todayFeed = sigSeeds.map((s, i) => ({
    id: 'SG-T-' + kpiPad2(i + 1), dedupeKey: 'sig:' + s[3] + ':' + (i % 6), channel: s[1], title: s[2], to: s[3],
    valid: true, firstSeenAt: todayStart + span * (i + 0.5) / sigSeeds.length
  }));
  /* 让前 6 条各自独立、后 6 条唯一（修正 dedupeKey 保证恰好 12 个唯一键），并追加 1 条完全重复记录验证去重 */
  todayFeed.forEach((x, i) => { x.dedupeKey = 'sig-dedupe-' + (i + 1); });
  todayFeed.push(Object.assign({}, todayFeed[2], { id: 'SG-T-DUP', firstSeenAt: todayFeed[2].firstSeenAt + 1000 }));
  const yesterdayFeed = Array.from({ length: 8 }, (_, i) => ({
    id: 'SG-Y-' + (i + 1), dedupeKey: 'sig-y-' + (i + 1), channel: sigSeeds[i][1], title: sigSeeds[i][0] + '昨日信号样本 ' + (i + 1),
    to: sigSeeds[i][3], valid: true, firstSeenAt: yStart + 3600e3 * (8 + i)
  }));
  const trackedTrends = ['初雪蛋糕', '圣诞限定 4 寸', '草莓季鲜果', '生日蛋糕分量', '轻负担低糖', '跨年聚会场景', '树桩造型打卡', '小份单杯甜点', '节日礼赠需求', '冬季治愈下午茶'].map((n, i) => ({ id: 'TRK-' + (i + 1), name: n }));

  /* 2. 热门趋势候选（含 2 个不满足条件的候选：单信号关键词 / 无聚类依据，规则层剔除） */
  const trendCandidates = [
    { id: 'HT-01', name: '初雪 × 平安夜 4 寸打卡潮', topicId: 'BP-1223-007', fresh: true, strong: true, firstSeenAt: todayStart + span * 0.25,
      signalIds: ['SG-T-01', 'SG-T-02', 'SG-T-07', 'SG-T-09'], sources: ['小红书公开话题页', '美团公开商品页', '天气与日历公开数据'],
      related: ['「初雪蛋糕」相关笔记 7 天 +120%', '同商圈「圣诞限定 4 寸」上新', '12-24 夜间降雪概率高'],
      basis: '内容热 + 交易热 + 日历天气三路信号同向增长，近 24h 新增信号 4 条且窗口收窄至 5 天。' },
    { id: 'HT-02', name: '圣诞限定小树桩 / 树桩蛋糕打卡', topicId: 'BP-1223-004', fresh: false, strong: true, firstSeenAt: todayStart - 864e5 * 2,
      signalIds: ['SG-T-05', 'SG-T-12', 'SIG-COMP-04'], sources: ['小红书同城样本', '竞品公开上新页'],
      related: ['话题「树桩蛋糕」3 天新增 60+ 篇', '竞品圣诞树桩蛋糕上新带动到店'],
      basis: '多篇同城笔记共同指向「求地址 / 不排队」需求，公开证据 ≥3 条，属于强信号聚类。' },
    { id: 'HT-03', name: '草莓季单杯奶油甜点轻负担', topicId: 'BP-1223-002', fresh: true, strong: false, firstSeenAt: todayStart + span * 0.4,
      signalIds: ['SG-T-04', 'SIG-XHS-STRAW'], sources: ['小红书话题页', '竞品公开商品详情页'],
      related: ['「草莓奶油杯」月售 620（演示竞品）', '鲜奶油 / 当季草莓卖点讨论'],
      basis: '2 条以上独立内容信号与商品信号交叉验证，但公开数据证据尚未达强信号阈值。' },
    { id: 'HT-04', name: '跨年小份 / 2 寸多人拼单', topicId: 'BP-1223-006', fresh: false, strong: false, firstSeenAt: todayStart - 864e5,
      signalIds: ['SG-T-08', 'SIG-CAL-NY'], sources: ['公开日历节点', '小红书评论聚合'],
      related: ['跨年聚会场景与倒数节点', '评论出现「2 寸」「小份」高频词'],
      basis: '由日历节点信号与评论需求信号聚合，非单一关键词，窗口延续至元旦。' },
    { id: 'HT-05', name: '下班顺路自提 / 一人食分量明确', topicId: 'BP-1223-005', fresh: true, strong: false, firstSeenAt: todayStart + span * 0.6,
      signalIds: ['SG-T-03', 'SG-T-11', 'SIG-NEED-SOLO'], sources: ['公开搜索联想', '评论区高频提问聚合'],
      related: ['生日蛋糕「几个人吃」提问高频', '「一人食甜点」午后搜索集中'],
      basis: '今日首次进入有效监测；由消费需求变化信号聚类，与分量决策痛点一致。' },
    { id: 'HT-06', name: '轻负担下午茶与配方透明关注', topicId: 'BP-1223-003', fresh: false, strong: false, firstSeenAt: todayStart - 864e5 * 3,
      signalIds: ['SG-T-06', 'SIG-COMP-BSQ'], sources: ['美团公开商品页', '小红书公开笔记'],
      related: ['同城「低糖巴斯克」公开月售 410', '消费者对甜度与配料的关注'],
      basis: '两条独立公开渠道信号聚类；涉及成分功效表述须以检测报告核实。' },
    /* 以下两个候选不满足热门趋势门槛，用于验证统计规则 */
    { id: 'HT-CAND-1', name: '孤立热词「网红同款」', topicId: 'BP-1223-001', fresh: true, strong: false, firstSeenAt: todayStart,
      signalIds: ['SG-SINGLE-ONLY'], sources: ['单篇笔记标题'], related: ['单篇笔记出现热词'], basis: '仅 1 条信号，未形成多信号聚类，不计入热门趋势。' },
    { id: 'HT-CAND-2', name: '无效聚类候选（已标记排除）', topicId: 'BP-1223-009', fresh: false, strong: false, clusterValid: false, firstSeenAt: todayStart - 864e5,
      signalIds: ['SG-X-1', 'SG-X-2'], sources: ['重复转载样本'], related: [], basis: '同源重复内容聚类，已排除。' }
  ];

  /* 3. 已发布记录（18 篇平台确认成功；6 篇落在本周、18 篇落在本月；混入非发布成功状态验证排除规则） */
  const weekSpan = Math.max(nowMs - weekStart, 60e3);
  const weekTimes = Array.from({ length: 6 }, (_, i) => weekStart + weekSpan * (i + 0.6) / 6);
  const earlySpan = Math.max(weekStart - monthStart, 60e3);
  const monthTimes = weekStart > monthStart
    ? Array.from({ length: 12 }, (_, i) => monthStart + earlySpan * (i + 0.5) / 12)
    : Array.from({ length: 12 }, (_, i) => weekStart + weekSpan * (i + 6.6) / 18);
  const pubTitles = [
    '初雪氛围感｜4 寸小蛋糕拍照姿势 3 个', '圣诞树桩蛋糕｜门店打卡不排队攻略', '冬天第一杯草莓｜奶油与草莓比例实测',
    '平安夜自提攻略｜下班顺路带走不排队', '跨年蛋糕怎么选｜4–6 人分量参考', '小份甜点的快乐｜一个人也要好好吃',
    '杭州甜品地图｜滨江周末探店路线', '动物奶油 vs 混合奶油｜口感差别实测', '生日蛋糕尺寸对照｜6 寸到底够几人',
    '圣诞礼盒开箱｜送朋友不出错的搭配', '草莓季隐藏吃法｜加一份燕麦脆', '圣诞餐桌氛围感｜低成本布置清单',
    '周末下午茶｜三款经典口味盲测', '门店自提全流程｜从下单到拿到手', '初雪天和蛋糕更配｜窗边拍照参数', '奶油脑袋集合｜这周吃了 5 家对比',
    '跨年倒数派对｜小蛋糕摆台灵感', '冬季限定口味盘点｜哪一款最值得买'
  ];
  const publishedRaw = pubTitles.map((title, i) => ({
    id: 'PB-DEMO-' + kpiPad2(i + 1), contentId: i === 0 ? 'M-05' : (i === 1 ? 'M-04' : 'M-H' + kpiPad2(i + 1)),
    title, account: '德罗心官方号', platformStatus: '发布成功', publishedAt: i < 6 ? weekTimes[i] : monthTimes[i - 6],
    operator: i % 2 ? '书航' : '林予', link: 'https://xhslink.com/delorsim/demo-' + (i + 1), receipt: 'RC-1223-' + (i < 2 ? (i === 0 ? '002' : '003') : '8' + kpiPad2(i)), isDemoArchive: i >= 2
  }));
  publishedRaw.push(
    { id: 'PB-FAIL-1', contentId: 'M-FAIL-1', title: '发布失败草稿（不应计入）', platformStatus: '发布失败', publishedAt: weekStart + 3600e3 },
    { id: 'PB-WAIT-1', contentId: 'M-WAIT-1', title: '待发布排期（不应计入）', platformStatus: '待发布', publishedAt: weekStart + 7200e3 }
  );

  /* 4. 团队待办任务（8 项未完成未关闭；另含 1 项已关闭与 1 条重复 ID 验证去重；2 项已逾期） */
  const taskRaw = [
    { id: 'TK-01', title: '初雪蛋糕爆点认领与四路分流确认', owner: '林予', status: '待认领', dueAt: nowMs + 3 * 3600e3, goPage: 'topic', goArg: 'BP-1223-007' },
    { id: 'TK-02', title: '竞品圣诞限定 4 寸信号复核与认领', owner: '周茉', status: '待认领', dueAt: nowMs + 6 * 3600e3, goPage: 'topics', goArg: 'f:待认领' },
    { id: 'TK-03', title: '跨年小份蛋糕爆点认领并判断窗口', owner: '王笛', status: '待认领', dueAt: nowMs + 26 * 3600e3, goPage: 'topic', goArg: 'BP-1223-006' },
    { id: 'TK-04', title: 'M-02 平安夜打卡笔记法务合规审核', owner: '陈律', status: '待审核', dueAt: nowMs + 5 * 3600e3, goPage: 'review', goArg: 'M-02' },
    { id: 'TK-05', title: '圣诞礼盒预售卖点事实来源审核', owner: '陈律', status: '待审核', dueAt: nowMs - 26 * 3600e3, goPage: 'review' },
    { id: 'TK-06', title: '草莓奶油杯 V2 运营终审确认', owner: '书航', status: '待审核', dueAt: nowMs + 2 * 3600e3, goPage: 'review', goArg: 'M-03' },
    { id: 'TK-07', title: 'M-03 平安夜预热排期到点发布登记', owner: '林予', status: '待发布', dueAt: nowMs + 8 * 3600e3, goPage: 'schedule' },
    { id: 'TK-08', title: 'M-05 初雪氛围感二次分发发布', owner: '王笛', status: '待发布', dueAt: nowMs - 2 * 3600e3, goPage: 'schedule' },
    { id: 'TK-DONE-1', title: '已完成任务（不应计入）', owner: '林予', status: '已完成', closed: true, dueAt: nowMs - 864e5, goPage: 'topics' },
    { id: 'TK-01', title: '重复任务记录（同一 ID 不重复计数）', owner: '林予', status: '待认领', dueAt: nowMs + 3 * 3600e3, goPage: 'topic', goArg: 'BP-1223-007' }
  ];

  /* 会话内新增的已发布登记合并进同一数据源（按 contentId 去重，失败/待发布不计入） */
  if (st && Array.isArray(st.publish)) {
    st.publish.forEach(p => {
      if (!p || publishedRaw.some(r => r.contentId === p.contentId)) return;
      const c = (st.contents || []).find(x => x.id === p.contentId);
      const v = c && c.versions && c.versions.length ? (c.versions.find(x => x.v === c.cur) || c.versions[c.versions.length - 1]) : null;
      publishedRaw.push({
        id: p.id, contentId: p.contentId, title: v ? v.title : (p.contentId + ' 已发布笔记'), account: p.account || '德罗心官方号',
        platformStatus: '发布成功', publishedAt: kpiParseStamp(p.time, nowD), operator: p.operator || '书航', link: p.link || '', receipt: p.receipt || '', isSession: true
      });
    });
  }

  return {
    meta: { isDemo: true, label: '演示数据', generatedAt: nowMs, source: 'demo-local' },
    signalFeed: todayFeed.concat(yesterdayFeed),
    trackedTrends,
    trendCandidates,
    publishedRaw,
    taskRaw
  };
}

/* 指标统计规则（纯函数，与展示分离；后端接入后仅需替换数据源） */
const HOME_KPI_RULES = {
  signal(data, now){
    const nowD = new Date(now);
    const todayStart = kpiDayStart(nowD).getTime();
    const tmrStart = todayStart + 864e5;
    const yStart = todayStart - 864e5;
    const inRange = (t, a, b) => t >= a && t < b;
    const seen = new Set();
    const todayList = [];
    (data.signalFeed || []).forEach(s => {
      if (!s || s.valid === false || s.firstSeenAt < todayStart || s.firstSeenAt >= tmrStart || seen.has(s.dedupeKey)) return;
      seen.add(s.dedupeKey); todayList.push(s);
    });
    const ySeen = new Set();
    (data.signalFeed || []).forEach(s => {
      if (!s || s.valid === false || s.firstSeenAt < yStart || s.firstSeenAt >= todayStart || ySeen.has(s.dedupeKey)) return;
      ySeen.add(s.dedupeKey);
    });
    const yCount = ySeen.size;
    const diff = todayList.length - yCount;
    const tracked = (data.trackedTrends || []).length;
    return {
      value: todayList.length, unit: '条',
      list: todayList,
      diffText: diff > 0 ? '+' + diff : String(diff),
      metrics: { today: todayList.length, yesterday: yCount, diff, trackedTrends: tracked },
      noteParts: [
        { t: '较昨日 ' }, { t: diff >= 0 ? '+' + diff : String(diff), cls: 'up' }, { t: ' · 累计追踪 ' + tracked + ' 个趋势' }
      ]
    };
  },
  trend(data, now){
    const nowD = new Date(now);
    const todayStart = kpiDayStart(nowD).getTime();
    const tmrStart = todayStart + 864e5;
    const seen = new Set();
    const hotList = [];
    (data.trendCandidates || []).forEach(t => {
      const sigs = Array.isArray(t.signalIds) ? Array.from(new Set(t.signalIds)) : [];
      /* 热门趋势必须基于 ≥2 条有效信号聚类，且未被排除 */
      if (!t || t.clusterValid === false || sigs.length < 2 || seen.has(t.id)) return;
      seen.add(t.id);
      const strongOk = !!t.strong && sigs.length >= 3;
      const freshOk = !!t.fresh && t.firstSeenAt >= todayStart && t.firstSeenAt < tmrStart;
      hotList.push(Object.assign({}, t, { signalCount: sigs.length, strongOk, freshOk }));
    });
    const newCount = hotList.filter(t => t.freshOk).length;
    const strongCount = hotList.filter(t => t.strongOk).length;
    return {
      value: hotList.length, unit: '个', list: hotList,
      metrics: { hot: hotList.length, fresh: newCount, strong: strongCount },
      noteParts: [{ t: '新增 ' }, { t: String(newCount), cls: 'strong', }, { t: ' 个 · 强信号 ' }, { t: String(strongCount), cls: 'strong' }, { t: ' 个' }]
    };
  },
  published(data, now){
    const nowD = new Date(now);
    const monthStart = kpiMonthStart(nowD).getTime();
    const nextMonth = new Date(nowD.getFullYear(), nowD.getMonth() + 1, 1, 0, 0, 0, 0).getTime();
    const weekStart = kpiWeekStart(nowD).getTime();
    const nextWeek = weekStart + 7 * 864e5;
    const seen = new Set();
    const okList = [];
    (data.publishedRaw || []).forEach(r => {
      if (!r || r.platformStatus !== '发布成功' || !r.publishedAt || seen.has(r.contentId)) return;
      seen.add(r.contentId); okList.push(r);
    });
    const monthList = okList.filter(r => r.publishedAt >= monthStart && r.publishedAt < nextMonth);
    const weekList = okList.filter(r => r.publishedAt >= weekStart && r.publishedAt < nextWeek);
    return {
      value: okList.length, unit: '篇', list: okList,
      metrics: { total: okList.length, month: monthList.length, week: weekList.length, monthStart, weekStart },
      noteParts: [
        { t: '本月发布 ' }, { t: String(monthList.length), cls: 'ok' }, { t: ' 篇 · 本周 ' }, { t: String(weekList.length), cls: 'ok' }, { t: ' 篇' }
      ]
    };
  },
  task(data, now){
    const nowMs = new Date(now).getTime();
    const seen = new Set();
    const openList = [];
    (data.taskRaw || []).forEach(t => {
      if (!t || t.closed || t.status === '已完成' || t.status === '已关闭' || seen.has(t.id)) return;
      seen.add(t.id); openList.push(t);
    });
    openList.sort((a, b) => ((a.dueAt < nowMs ? 0 : 1) - (b.dueAt < nowMs ? 0 : 1)) || a.dueAt - b.dueAt);
    const cnt = s => openList.filter(t => t.status === s).length;
    const c1 = cnt('待认领'), c2 = cnt('待审核'), c3 = cnt('待发布');
    const overdue = openList.filter(t => t.dueAt < nowMs).length;
    return {
      value: openList.length, unit: '项', list: openList,
      metrics: { total: openList.length, claim: c1, review: c2, publish: c3, overdue },
      noteParts: [{ t: '待认领 ' }, { t: String(c1), cls: 'warn' }, { t: ' · 待审核 ' }, { t: String(c2), cls: 'warn' }, { t: ' · 待发布 ' }, { t: String(c3), cls: 'warn' }]
    };
  }
};

function computeHomeKpis(now, st){
  const nowD = now ? new Date(now) : new Date();
  const data = buildHomeKpiData(nowD, st);
  const pubList = HOME_KPI_RULES.published(data, nowD).list.slice().sort((a, b) => b.publishedAt - a.publishedAt);
  return {
    meta: data.meta,
    publishedList: pubList,
    cards: HOME_KPI_META.map(m => {
      const r = HOME_KPI_RULES[m.key](data, nowD);
      return Object.assign({}, m, r);
    }),
    raw: data
  };
}
