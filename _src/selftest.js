/* 自测脚本：在浏览器中跑核心流程，结果写入 #testout */
(function(){
  const out = [];
  function ok(name, cond, extra){ out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra != null && extra !== '' ? ' :: ' + extra : '')); }
  function step(name, fn){
    try { fn(); } catch (e) { out.push('FAIL [step] ' + name + ' threw: ' + (e && e.message) + (e && e.stack ? ' @ ' + e.stack.split('\n').slice(1, 3).join(' | ') : '')); }
  }
  function clean(s){ return String(s || '').replace(/<[^>]+>/g, ''); }
  function noErr(name){
    const html = document.getElementById('view').innerHTML;
    ok(name + ' 渲染无异常', html.indexOf('页面渲染异常') < 0 && html.length > 150, 'len=' + html.length);
  }
  function reset(){ state = initialState(); state.topicId = null; applyTheme('sky', false); closeOverlay(); go('home'); }

  /* 1. 逐页渲染 */
  step('13 个页面逐一渲染', () => {
    reset();
    const pages = Object.keys(PAGE_META);
    ok('页面数量 13', pages.length === 13, pages.length);
    pages.forEach(p => { go(p); noErr(p); });
  });

  /* 2. 首页（V2 指挥中心专项） */
  step('首页：KPI / 3D 星图 / 管线 / 趋势 / 高潜机会', () => {
    reset();
    const html = document.getElementById('view').innerHTML;
    ok('首页为 home-mode 容器', document.getElementById('view').classList.contains('home-mode') && !!document.querySelector('#view .home'));
    const kpis = Array.prototype.map.call(document.querySelectorAll('.hkpi .hkpi-v b'), el => el.textContent.trim()).join(',');
    const kNames = Array.prototype.map.call(document.querySelectorAll('.hkpi .hkpi-l'), el => el.textContent.trim()).join('→');
    ok('四张玻璃卡片定义：今日新增市场信号 / AI发现热门趋势 / 已发布内容 / 团队待办事项（12,6,18,8）',
      document.querySelectorAll('.hkpi').length === 4 && kpis === '12,6,18,8' && kNames === '今日新增市场信号→AI发现热门趋势→已发布内容→团队待办事项', kpis + ' | ' + kNames);
    const kNotes = Array.prototype.map.call(document.querySelectorAll('.hkpi .hkpi-n'), el => el.textContent.trim()).join('|');
    ok('KPI 辅助信息为官方指定文案', kNotes === '较昨日 +4 · 累计追踪 10 个趋势|新增 3 个 · 强信号 2 个|本月发布 18 篇 · 本周 6 篇|待认领 3 · 待审核 3 · 待发布 2', kNotes);
    ok('KPI 毛玻璃材质与四色主题类齐备', ['hkpi-blue', 'hkpi-violet', 'hkpi-green', 'hkpi-amber'].every(c => document.querySelector('.hkpi.' + c)) && /blur\(/.test(getComputedStyle(document.querySelector('.hkpi')).backdropFilter || getComputedStyle(document.querySelector('.hkpi')).webkitBackdropFilter || ''), getComputedStyle(document.querySelector('.hkpi')).backdropFilter);
    ok('KPI 悬停浮层含指标说明、统计口径与演示数据标记', document.querySelectorAll('.hkpi-tip').length === 4 && document.querySelector('.hkpi-tip').textContent.indexOf('指标说明') >= 0 && document.querySelector('.hkpi-tip').textContent.indexOf('统计口径') >= 0 && document.querySelector('.hkpi-tip').textContent.indexOf('演示数据') >= 0);
    const glassCards = document.querySelectorAll('#view .hglass');
    const gcs = glassCards.length ? getComputedStyle(glassCards[0]) : null;
    ok('首页下方三块卡片统一高级毛玻璃材质（管线 22px、趋势/机会 18px 与 KPI 同材质）',
      glassCards.length === 3 && document.querySelector('.hpipe.hglass.hkpi-blue') && document.querySelector('#homeTrendCard.hglass.hkpi-violet') && document.querySelector('#homeOppsCard.hglass.hkpi-amber')
      && /blur\(20px\)/.test(gcs.backdropFilter || gcs.webkitBackdropFilter || '') && gcs.borderRadius === '22px'
      && getComputedStyle(document.getElementById('homeTrendCard')).borderRadius === '18px'
      && getComputedStyle(document.getElementById('homeOppsCard')).borderRadius === '18px',
      glassCards.length + ' | ' + (gcs && (gcs.backdropFilter + ' / ' + gcs.borderRadius)));
    ok('下方卡片含玻璃图标徽章、四色阶段微玻璃卡与玻璃机会条目',
      document.querySelectorAll('.hglass .hglass-ic').length === 3 && document.querySelectorAll('.hstage.hg-stage.hkpi-blue,.hstage.hg-stage.hkpi-violet,.hstage.hg-stage.hkpi-green,.hstage.hg-stage.hkpi-amber').length === 4 && document.querySelectorAll('.hglass .hopp').length === 3);
    ok('星图容器与 6 个趋势节点标签', !!document.getElementById('homeHero') && !!document.getElementById('heroStage') && document.querySelectorAll('#heroLabels .hero-label').length === 6, document.querySelectorAll('#heroLabels .hero-label').length);
    ok('3D 模块已挂载（webgl 或静态降级）', typeof HOME3D !== 'undefined' && (HOME3D.mode === 'webgl' || HOME3D.mode === 'fallback'), HOME3D && HOME3D.mode);
    if (HOME3D.mode === 'webgl') ok('WebGL 画布已创建且尺寸有效', !!document.querySelector('#heroStage canvas') && document.querySelector('#heroStage canvas').width > 100, document.querySelector('#heroStage canvas') && document.querySelector('#heroStage canvas').width);
    else ok('降级模式暴露 .hero.no3d 与静态星图', document.getElementById('homeHero').classList.contains('no3d') && !!document.querySelector('.hero-fallback .fb-orb'), HOME3D.mode);
    const lbl = document.querySelector('#heroLabels .hero-label');
    lbl.dispatchEvent(new MouseEvent('mouseenter'));
    const tip = document.getElementById('heroTip');
    ok('悬停节点显示趋势 / 热度 / 来源摘要浮层', !!tip && !tip.hidden && tip.textContent.indexOf('热度') >= 0 && tip.textContent.indexOf('来源') >= 0 && tip.textContent.indexOf('点击查看爆点详情') >= 0, tip && tip.textContent.slice(0, 40));
    lbl.dispatchEvent(new MouseEvent('mouseleave'));
    ok('移出节点浮层隐藏', tip.hidden === true);
    const stages = Array.prototype.map.call(document.querySelectorAll('.hstage .hs-n'), el => el.textContent.trim()).join(',');
    ok('爆点机会管线 4 阶段：3 / 2 / 1 / 2', document.querySelectorAll('.hstage').length === 4 && stages === '3,2,1,2', stages);
    const pipe = document.querySelector('.hpipe');
    const pcs = getComputedStyle(pipe);
    ok('管线标题两行：中文标题 + 英文标签 + 右侧入口，第二行人工确认说明',
      document.querySelector('.hpipe-h h3').textContent === '爆点机会管线'
      && document.querySelector('.hpipe-en').textContent === 'OPPORTUNITY PIPELINE'
      && document.querySelector('.hpipe-more').textContent.indexOf('查看机会看板') >= 0
      && document.querySelector('.hpipe-note').textContent.indexOf('在途 8 个关键卡点 · 认领 / 分流 / 拍板 / 排期 / 发布均需人工确认，系统不自动推进。') >= 0,
      document.querySelector('.hpipe-note').textContent.trim());
    ok('管线外层轻盈毛玻璃面板：22px 圆角 / 20px 模糊 / 单层白描边',
      pcs.borderRadius === '22px' && /blur\(20px\)/.test(pcs.backdropFilter || pcs.webkitBackdropFilter || '') && pcs.borderTopWidth === '1px',
      pcs.borderRadius + ' | ' + (pcs.backdropFilter || pcs.webkitBackdropFilter));
    const srects = Array.prototype.map.call(document.querySelectorAll('.hstage'), el => el.getBoundingClientRect());
    const ncs = getComputedStyle(document.querySelector('.hg-stage .hs-n'));
    ok('四阶段等宽等高、26px 玻璃数字容器与四色主题类齐备',
      srects.every(r => Math.abs(r.width - srects[0].width) < 1 && Math.abs(r.height - srects[0].height) < 1)
      && ncs.fontSize === '26px' && ['hkpi-blue', 'hkpi-violet', 'hkpi-green', 'hkpi-amber'].every((c, i) => document.querySelectorAll('.hstage')[i].classList.contains(c)),
      Math.round(srects[0].width) + 'x' + Math.round(srects[0].height) + ' | ' + ncs.fontSize);
    const sNames = Array.prototype.map.call(document.querySelectorAll('.hstage .hs-b b'), el => el.textContent.trim()).join('→');
    const sDescs = Array.prototype.map.call(document.querySelectorAll('.hstage .hs-b small'), el => el.textContent.trim()).join('|');
    ok('四阶段名称与说明文案完整保留',
      sNames === '待认领→待评估→待出方案→待审核 / 待投放'
      && sDescs === '公开信号合并成爆点卡，等认领|确认四路分流 / 研发待拍板|进入 AI 营销策划生成角度|双签回执 → 排期 → 人工发布',
      sDescs);
    const gap = parseFloat(getComputedStyle(document.querySelector('.hpipe .hstages')).columnGap);
    ok('流程箭头落在卡片之间留白区，不压边框', gap >= 18 && parseFloat(getComputedStyle(document.querySelector('.hstage:not(:last-child)'), ':after').right) <= -gap / 2,
      'gap=' + gap);
    ok('趋势默认 7 天、7 个数据点、SVG 折线/面积图', document.querySelectorAll('.hseg button').length === 3 && document.querySelector('.hseg button.on').textContent.indexOf('7 天') >= 0 && document.querySelectorAll('.htrend-chart circle[data-act="home-trend-pick"]').length === 7 && !!document.querySelector('.htrend-chart svg polyline') && !!document.querySelector('.htrend-chart svg path'), document.querySelectorAll('.htrend-chart circle[data-act="home-trend-pick"]').length);
    ok('趋势摘要含峰值 / 走势 / 预计新增峰值', html.indexOf('峰值日期') >= 0 && html.indexOf('冲高后回落') >= 0 && html.indexOf('预计新增峰值') >= 0 && html.indexOf('重要日期') >= 0);
    ok('高潜机会 3 张，首张为初雪 × 平安夜', document.querySelectorAll('.hopp').length === 3 && document.querySelector('.hopp h4').textContent.indexOf('初雪') >= 0, document.querySelector('.hopp h4') && document.querySelector('.hopp h4').textContent);
    ok('首页不出现虚构金额 / ROI 数字', !/¥\s?\d|ROI\s?\d|增量毛利\s?\d|\d+\s?元/.test(clean(html)));
    ok('首页标注演示数据与待接入口径', html.indexOf('演示数据') >= 0 && html.indexOf('待测算') >= 0 && html.indexOf('待接入') >= 0);

    // 趋势范围切换 / 关键日期 / 点选
    ACTS['home-range'](null, '14');
    ok('切到 14 天：14 个数据点且状态保存', state.homeRange === '14' && document.querySelectorAll('.htrend-chart circle[data-act="home-trend-pick"]').length === 14, document.querySelectorAll('.htrend-chart circle[data-act="home-trend-pick"]').length);
    ACTS['home-keydate'](null, '12-31');
    ok('点重要日期 12-31 定位到跨年（第 8 天）并显示明细', state.homeTrendPick === 7 && document.querySelector('.htrend-detail').textContent.indexOf('跨年') >= 0 && document.querySelector('.htrend-detail').textContent.indexOf('窗口内 1 张') >= 0, state.homeTrendPick + ' / ' + document.querySelector('.htrend-detail').textContent.slice(0, 60));
    ACTS['home-range'](null, '30');
    ok('切到 30 天：30 个数据点且重置选中', state.homeRange === '30' && state.homeTrendPick === 0 && document.querySelectorAll('.htrend-chart circle[data-act="home-trend-pick"]').length === 30);
    ACTS['home-trend-pick'](null, '8');
    ok('点击数据点更新明细与高亮', state.homeTrendPick === 8 && document.querySelector('.htrend-detail').textContent.indexOf('01-01') >= 0 && document.querySelectorAll('.htrend-chart circle.on').length === 0, state.homeTrendPick);
    ACTS['home-range'](null, '7');
    ok('切回 7 天', state.homeRange === '7' && document.querySelectorAll('.htrend-chart circle[data-act="home-trend-pick"]').length === 7);

    // 四张新指标卡片点击跳转（自动携带筛选条件）
    reset(); ACTS['home-kpi'](null, 'signal');
    ok('卡片1 今日新增市场信号 → 市场情报与爆点·信号池今日新增视图（12 行）',
      state.page === 'signals' && state.sigToday === true && document.querySelectorAll('#view .sig-list .sig-row').length === 12, state.page + '/' + document.querySelectorAll('#view .sig-list .sig-row').length);
    reset(); ACTS['home-kpi'](null, 'trend');
    ok('卡片2 AI发现热门趋势 → 市场情报与爆点自动定位 6 个热门趋势',
      state.page === 'topics' && state.poolHot === true && document.querySelectorAll('#view [data-hot-trends] .hott-card').length === 6, state.page + '/' + document.querySelectorAll('#view .hott-card').length);
    ok('热门趋势展示相关内容、数据来源与分析依据',
      document.querySelector('#view .hott-card').textContent.indexOf('相关内容') >= 0 && document.querySelector('#view .hott-card').textContent.indexOf('数据来源') >= 0 && document.querySelector('#view .hott-card').textContent.indexOf('分析依据') >= 0);
    reset(); ACTS['home-kpi'](null, 'published');
    ok('卡片3 已发布内容 → 内容策划与生产·内容资产默认筛选「已发布」（18 行）',
      state.page === 'assets' && state.assetF === '已发布' && document.querySelectorAll('#view tbody tr').length === 18, state.page + '/' + state.assetF + '/' + document.querySelectorAll('#view tbody tr').length);
    ok('已发布筛选列表不含发布失败或待发布记录', document.getElementById('view').textContent.indexOf('发布失败草稿') < 0 && document.getElementById('view').textContent.indexOf('待发布排期（') < 0);
    reset(); ACTS['home-kpi'](null, 'task');
    ok('卡片4 团队待办事项 → 团队任务处理面板列出 8 项（含名称/负责人/截止/状态）',
      document.querySelectorAll('#layer .team-task').length === 8 && document.querySelector('#layer .tt-meta').textContent.indexOf('负责人') >= 0 && document.querySelector('#layer .tt-meta').textContent.indexOf('截止') >= 0, document.querySelectorAll('#layer .team-task').length);
    ok('任务面板逾期任务醒目标记',
      document.querySelectorAll('#layer .team-task .tt-od').length >= 1 && document.querySelectorAll('#layer .team-task.late').length >= 1, document.querySelectorAll('#layer .tt-od').length);
    ACTS['task-filter'](null, '待审核');
    ok('任务面板筛选「待审核」显示 3 项', document.querySelectorAll('#layer .team-task').length === 3 && state.taskFilter === '待审核');
    ACTS['task-filter'](null, 'all');
    closeOverlay(); render();
    ACTS['home-stage'](null, '0');
    ok('管线待认领 → 爆点池且筛选=待认领', state.page === 'topics' && state.poolF === '待认领' && state.poolView === 'card', state.page + '/' + state.poolF);
    reset(); ACTS['home-stage'](null, '1');
    ok('管线待评估 → 研发评估', state.page === 'rd');
    reset(); ACTS['home-user']();
    ok('个人入口弹窗含角色切换与系统设置入口', !!document.querySelector('#layer .profile-role') && !!document.querySelector('#layer [data-act="open-settings"]') && !!document.querySelector('#layer [data-act="home-role"]'));
    ACTS['home-role'](null, '产品经理');
    ok('弹窗内切角色生效并关闭', state.role === '产品经理' && !document.querySelector('#layer .modal') && document.querySelector('.hu-t small').textContent === '产品经理');
    reset();
  });

  /* 3. 主线 A：爆点 → 认领 → 分流 → 策划 → 生产 → 双签 → 排期 → 发布 → 效果 → 复盘 */
  step('主线 A 全流程', () => {
    reset();
    go('topic', 'BP-1223-007');
    const t = () => state.topics.find(x => x.id === 'BP-1223-007');
    ACTS['pick-route'](null, 'BP-1223-007|A'); render();
    ACTS['topic-claim'](null, 'BP-1223-007');
    ok('认领后状态=待分流', t().status === '待分流', t().status);
    ACTS['route-confirm'](null, 'BP-1223-007');
    ok('分流确认弹窗打开', !!document.getElementById('routeReason'));
    ACTS['route-submit'](null, 'BP-1223-007|A');
    ok('确认分流 A → 待策划', t().status === '待策划' && t().route === 'A', t().status);
    closeOverlay();
    go('plan', 'topic:BP-1223-007');
    ok('策划来源命中爆点', planSeeds().some(s => s.key === 'topic:BP-1223-007'));
    ACTS['plan-gen']();
    ok('生成策划方案含 3 个角度', !!(state.plan && state.plan.plan.angles.length === 3));
    const a0 = state.plan.plan.angles[0];
    ok('方案初稿无红线问题', issueListOf({ title: a0.title, body: a0.body }).filter(i => i.level === 'red').length === 0, JSON.stringify(issueListOf({ title: a0.title, body: a0.body }).filter(i => i.level !== 'grn').map(i => i.key)));
    ACTS['plan-confirm']();
    ACTS['plan-to-studio'](null, '0');
    const id = state.contentId; const c = content(id);
    ok('生成初稿并进入生产台', state.page === 'studio' && !!c && c.status === '草稿' && c.versions.length === 1, id + ' ' + (c && c.status));
    ok('预审可送审度=100', pcheckScore(c) === 100, pcheckScore(c));
    ACTS['submit-review'](null, id);
    ok('提交审核 → 审核中 / 跳审核页', c.status === '审核中' && state.page === 'review', c.status + ' page=' + state.page);
    ACTS['role-set'](null, '法务');
    ACTS['sign-legal'](null, id);
    ok('法务单签后无回执', !c.receipt && c.status === '审核中', String(c.receipt));
    ACTS['role-set'](null, '运营');
    ACTS['sign-ops'](null, id);
    ok('双签齐 → 回执有效', !!(c.receipt && c.receipt.valid) && c.status === '已通过', c.receipt && c.receipt.no);
    const rcNo = c.receipt.no;
    go('schedule');
    let sItem = schedItems().find(r => r.contentId === id);
    ok('排期表出现待排期行', !!sItem && sItem.status === '待排期', sItem && sItem.status);
    ACTS['arrange-open'](null, id);
    document.getElementById('arrTime').value = '12-24 20:00'; document.getElementById('arrNote').value = '平安夜';
    ACTS['arrange-submit'](null, id);
    sItem = schedItems().find(r => r.contentId === id);
    ok('已排期且绑定回执', !!sItem && sItem.status === '已排期' && sItem.time === '12-24 20:00' && sItem.receipt === rcNo, JSON.stringify(sItem && { st: sItem.status, time: sItem.time, rc: sItem.receipt, id: sItem.id }));
    const sid = sItem.id;
    ACTS['publish-open'](null, sid);
    ACTS['publish-submit'](null, sid);
    ok('发布登记空链接被拦截', state.publish.every(p => p.contentId !== id));
    document.getElementById('pubLink').value = 'https://xhslink.com/delorsim/demo07';
    document.getElementById('pubTime').value = '12-24 20:05';
    ACTS['publish-submit'](null, sid);
    const pub = state.publish.find(p => p.contentId === id);
    const s2 = state.schedule.find(x => x.id === sid);
    ok('发布登记成功 → 已发布 / 跳复盘', !!pub && c.status === '已发布' && state.page === 'retro' && s2.status === '已发布', (pub && pub.id) + ' c=' + c.status + ' page=' + state.page + ' sc=' + s2.status);
    ACTS['effect-open'](null, id);
    document.getElementById('effViews').value = '5200'; document.getElementById('effLikes').value = '410'; document.getElementById('effSaves').value = '160'; document.getElementById('effComments').value = '37';
    ACTS['effect-submit'](null, id);
    ok('录入第一条效果快照', state.effects[id].length === 1, state.effects[id].length);
    ok('单次快照不画趋势（提示再采一次）', document.getElementById('view').innerHTML.indexOf('目前只有 1 次快照') >= 0 && document.querySelectorAll('.eff-chart').length === 0);
    ACTS['effect-open'](null, id);
    document.getElementById('effViews').value = '12800'; document.getElementById('effLikes').value = '960'; document.getElementById('effSaves').value = '420'; document.getElementById('effComments').value = '88';
    ACTS['effect-submit'](null, id);
    ok('录入第二条 → 出现前后对比图', state.effects[id].length === 2 && document.querySelectorAll('.eff-chart .eff-g').length === 4, state.effects[id].length);
    document.getElementById('retroText').value = '有效的点：场景词带来收藏；下次改进：首图换产品特写。';
    ACTS['retro-save'](null, id);
    ok('保存复盘', !!(state.retro[id] && state.retro[id].text.indexOf('有效的点') >= 0));
    ok('复盘页无虚构金额', !/销售额 ¥|毛利 ¥|ROI \d/.test(clean(document.getElementById('view').innerHTML)));
  });

  /* 4. 版本绑定：改已通过内容 → 回执失效 → 重签 */
  step('版本绑定与回执失效', () => {
    reset();
    go('studio', 'M-03');
    const c = content('M-03'); const oldRc = c.receipt.no;
    ok('M-03 初始回执有效且绑定 V2', c.receipt.valid && c.receipt.version === 2, c.receipt.no);
    onStudioInput({ dataset: { cf: 'title' }, value: '草莓奶油杯预售开启｜冬至第一口草莓，先订先得' });
    ok('改标题 → 草稿 / 旧回执失效', c.status === '草稿' && c.receipt.valid === false, c.status + ' valid=' + c.receipt.valid);
    const sc = state.schedule.find(s => s.contentId === 'M-03');
    ok('关联排期置待重审', sc.status === '待重审', sc.status);
    ok('失效原因含「内容被修改」', /内容被修改/.test(c.receipt.revoked || ''), c.receipt.revoked);
    go('review', 'M-03');
    ok('审核页显示失效回执', document.getElementById('view').innerHTML.indexOf('已失效') >= 0 && document.querySelector('.receipt.invalid') != null);
    ACTS['submit-review'](null, 'M-03');
    ok('重新提交审核 → 审核中', c.status === '审核中', c.status);
    ACTS['role-set'](null, '法务'); ACTS['sign-legal'](null, 'M-03'); ACTS['role-set'](null, '运营'); ACTS['sign-ops'](null, 'M-03');
    ok('重新双签 → 新回执有效且号不同', !!(c.receipt && c.receipt.valid) && c.receipt.no !== oldRc, (c.receipt && c.receipt.no) + ' vs ' + oldRc);
    ok('新回执绑定当前版本', c.receipt.version === c.cur, 'v=' + c.receipt.version + ' cur=' + c.cur);
    ok('排期从待重审变回待排期', sc.status === '待排期' && sc.receipt === c.receipt.no, sc.status + ' rc=' + sc.receipt);
  });

  /* 5. 角色校验 */
  step('角色校验：非产品经理不能拍板 / 非对应角色不能签字', () => {
    reset();
    go('rd', 'RD-01');
    ACTS['rd-approve-open'](null, 'RD-01');
    ok('运营角色不能拍板（无弹窗）', !document.querySelector('.modal'), '');
    go('review', 'M-02');
    const before = JSON.stringify(signsOf(content('M-02')));
    ACTS['sign-legal'](null, 'M-02');
    ok('运营角色点法务签字被拦截', JSON.stringify(signsOf(content('M-02'))) === before && !content('M-02').sign.legal, '');
    ACTS['sign-ops'](null, 'M-02');
    ok('运营签字成功', !!content('M-02').sign.ops && !content('M-02').receipt, '');
    ACTS['role-set'](null, '产品经理');
    ACTS['sign-legal'](null, 'M-02');
    ok('产品经理不能签法务字', !content('M-02').sign.legal, '');
  });

  /* 6. 研发评估 */
  step('研发评估：六项校验 / 拍板 / 搁置', () => {
    reset();
    go('rd', 'RD-01');
    ACTS['role-set'](null, '产品经理');
    ACTS['rd-approve-open'](null, 'RD-01');
    ok('六项不全被拦截（无弹窗 + 红色提示）', !document.querySelector('.modal') && !!document.querySelector('#rdErr.on'), '');
    const fill = (f, v) => { const el = document.querySelector('[data-rd-field="' + f + '"]'); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    fill('price', '58'); fill('batch', '120');
    ACTS['rd-approve-open'](null, 'RD-01');
    ok('补齐后打开拍板确认弹窗', !!document.querySelector('.modal') && document.querySelector('.modal').innerHTML.indexOf('PS-1223-002') >= 0);
    ACTS['rd-approve-submit'](null, 'RD-01');
    const r1 = state.rd.find(r => r.id === 'RD-01'); const t6 = state.topics.find(x => x.id === 'BP-1223-006');
    const cd = state.cards[0];
    ok('立项生成预售卡 PS-1223-002', r1.status === '已立项' && r1.card === 'PS-1223-002' && cd.id === 'PS-1223-002' && cd.price === '58' && cd.batch === '120', cd.id + ' ¥' + cd.price + ' ×' + cd.batch);
    ok('到手日锁定「待品牌确认」', cd.arrive === '待品牌确认');
    ok('爆点状态 → 已立项', t6.status === '已立项', t6.status);
    ok('策划来源出现新预售卡', planSeeds().some(s => s.key === 'card:PS-1223-002'));
    render();
    ok('研发页展示已立项卡片', document.getElementById('view').innerHTML.indexOf('PS-1223-002') >= 0 && document.getElementById('view').innerHTML.indexOf('待品牌确认') >= 0);
    go('rd', 'RD-02');
    ACTS['rd-shelve-open'](null, 'RD-02');
    ACTS['rd-shelve-submit'](null, 'RD-02');
    ok('搁置原因为空被拦截', !!document.querySelector('#shelveErr.on') && state.rd.find(r => r.id === 'RD-02').status === '待拍板');
    document.getElementById('shelveReason').value = '卖点缺检测报告，首批量待供应链确认';
    ACTS['rd-shelve-submit'](null, 'RD-02');
    const r2 = state.rd.find(r => r.id === 'RD-02'); const t3 = state.topics.find(x => x.id === 'BP-1223-003');
    ok('搁置写入原因且爆点已搁置', r2.status === '已搁置' && /检测报告/.test(r2.reason) && t3.status === '已搁置', r2.status + '/' + t3.status);
    ok('搁置不生成预售卡', !state.cards.some(x => x.topicId === 'BP-1223-003'));
  });

  /* 7. 分流校验 / 改道 / 忽略 */
  step('分流校验 / 改道 / 忽略', () => {
    reset();
    go('topic', 'BP-1223-005');
    const t = () => state.topics.find(x => x.id === 'BP-1223-005');
    ACTS['topic-claim'](null, 'BP-1223-005'); render();
    ACTS['pick-route'](null, 'BP-1223-005|D'); render();
    ACTS['route-confirm'](null, 'BP-1223-005');
    document.getElementById('routeReason').value = '';
    ACTS['route-submit'](null, 'BP-1223-005|D');
    ok('偏离 AI 建议且未填原因被拦截', t().status === '待分流' && !!document.querySelector('#routeErr.on'), t().status);
    document.getElementById('routeReason').value = '证据只来自单一来源，窗口短，先观察';
    ACTS['route-submit'](null, 'BP-1223-005|D');
    ok('填原因后走 D → 观察中', t().status === '观察中' && t().route === 'D' && t().logs[0].txt.indexOf('偏离 AI 建议 A') >= 0, t().status + ' | ' + clean(t().logs[0].txt));
    go('topic', 'BP-1223-005');
    ACTS['pick-route'](null, 'BP-1223-005|A'); render();
    ACTS['route-confirm'](null, 'BP-1223-005');
    ok('改道确认弹窗打开', !!document.getElementById('routeReason'));
    document.getElementById('routeReason').value = '';
    ACTS['route-submit'](null, 'BP-1223-005|A');
    ok('改道未填原因被拦截', t().status === '观察中', t().status);
    document.getElementById('routeReason').value = '门店确认可接 6 寸现价款';
    ACTS['route-submit'](null, 'BP-1223-005|A');
    ok('改道成功 → 待策划且记录改道', t().status === '待策划' && t().route === 'A' && t().logs[0].txt.indexOf('改道为') >= 0, t().status + ' | ' + clean(t().logs[0].txt));
    go('topics');
    ACTS['topic-ignore'](null, 'BP-1223-004');
    ACTS['topic-ignore-submit'](null, 'BP-1223-004');
    ok('忽略原因为空被拦截', state.topics.find(x => x.id === 'BP-1223-004').status === '待认领');
    document.getElementById('ignoreReason').value = '只剩 3 天，本周没有物料排期';
    ACTS['topic-ignore-submit'](null, 'BP-1223-004');
    ok('填原因后已忽略', state.topics.find(x => x.id === 'BP-1223-004').status === '已忽略');
    ok('忽略后仍保留证据与记录', state.topics.find(x => x.id === 'BP-1223-004').evidence.length === 2 && state.topics.find(x => x.id === 'BP-1223-004').logs[0].txt.indexOf('忽略爆点') >= 0);
  });

  /* 8. 生产台预审与改写 */
  step('生产台：预审红项 → 采纳改法 → AI 改写新版本', () => {
    reset();
    go('studio', 'M-01');
    const c = content('M-01');
    const reds = issueListOf(curVer(c)).filter(i => i.level === 'red');
    ok('M-01 初始 2 个红项（极限词 + 功效宣称）', reds.length === 2 && reds.map(i => i.key).join(',') === 'extreme,claim', reds.map(i => i.key).join(','));
    ok('初始可送审度 30', pcheckScore(c) === 30, pcheckScore(c));
    ok('提交按钮初始禁用', document.querySelector('[data-act="submit-review"]').disabled === true);
    ACTS['studio-fix'](null, 'extreme');
    ok('采纳极限词改法 → 剩 1 红项', issueListOf(curVer(c)).filter(i => i.level === 'red').length === 1 && curVer(c).body.indexOf('奶香浓') >= 0);
    ACTS['studio-fix'](null, 'claim');
    ok('采纳宣称改法 → 无红项 / 100 分', issueListOf(curVer(c)).filter(i => i.level === 'red').length === 0 && pcheckScore(c) === 100, pcheckScore(c));
    ok('改写后不再含「最好吃 / 低糖」', !/最好吃|低糖/.test(curVer(c).title + curVer(c).body));
    render();
    ok('提交按钮变为可用', document.querySelector('[data-act="submit-review"]').disabled === false);
    const before = c.versions.length; const bc = c.cur;
    ACTS['ai-rewrite'](null, 'M-01');
    ok('AI 改写生成新版本并保留旧版本', c.versions.length === before + 1 && c.cur === bc + 1, 'cur=' + c.cur + ' len=' + c.versions.length);
    onStudioInput({ dataset: { cf: 'tags' }, value: '#草莓奶油杯 #德罗心 #冬日限定' });
    ok('标签写回当前版本', curVer(c).tags.indexOf('冬日限定') >= 0);
    ok('版本历史保留旧版', c.versions.length >= 2);
    // 方案 A：已发布内容不进生产台列表，需显式发起修订
    go('studio');
    ok('生产台左栏仅 3 篇未发布，不含 M-04 / M-05', document.querySelectorAll('#view .clist .citem').length === 3 && !document.querySelector('#view .clist .citem[data-arg="M-04"]') && !document.querySelector('#view .clist .citem[data-arg="M-05"]'), document.querySelectorAll('#view .clist .citem').length);
    ok('存在「修订已发布内容 · 2 篇」入口', !!document.querySelector('[data-act="revise-open"]') && document.querySelector('[data-act="revise-open"]').textContent.indexOf('2 篇') >= 0);
    const c4 = content('M-04'); const oldReceipt = c4.receipt && c4.receipt.no;
    ACTS['revise-open'](null, null);
    ok('修订列表列出 2 篇已发布内容', document.querySelectorAll('#layer .tbl tbody tr').length === 2 && !!document.querySelector('#layer [data-act="revise-confirm"][data-arg="M-04"]'));
    ACTS['revise-confirm'](null, 'M-04');
    ok('确认弹窗写明回执失效与历史不变', document.getElementById('layer').innerHTML.indexOf(oldReceipt) >= 0 && document.getElementById('layer').innerHTML.indexOf('历史发布记录仍绑定 V1') >= 0);
    ACTS['close-overlay']();
    ok('取消修订不改变数据', c4.status === '已发布' && c4.cur === 1 && c4.receipt.valid === true);
    go('studio', 'M-04');
    ok('旧链接直接传已发布 id 不会进编辑区', state.contentId !== 'M-04' && content('M-04').status === '已发布');
    ACTS['revise-open'](null, 'M-04');
    ACTS['revise-submit'](null, 'M-04');
    ok('显式修订 → 新建 V2 草稿并跳生产台', c4.status === '草稿' && c4.cur === 2 && c4.versions.length === 2 && c4.versions[0].title.indexOf('修订') < 0 && state.page === 'studio' && state.contentId === 'M-04', c4.status + ' cur=' + c4.cur + ' len=' + c4.versions.length);
    ok('历史发布记录仍绑定 V1', state.publish.find(p => p.contentId === 'M-04').version === 1);
    ok('旧回执仍在但已失效，仅作 V1 历史凭据', c4.receipt && c4.receipt.valid === false && c4.receipt.version === 1 && c4.receipt.revoked.indexOf('历史凭据') >= 0, c4.receipt && c4.receipt.no);
    onStudioInput({ dataset: { cf: 'title' }, value: '圣诞树桩蛋糕｜门店打卡不排队攻略（修订）' });
    ok('修订草稿可继续编辑', curVer(c4).title.indexOf('（修订）') >= 0);
  });

  /* 9. 样本 / 选题 / 新建内容 / 资产 / 指标口径 */
  step('样本与选题 / 新建内容 / 资产 / 指标口径', () => {
    reset();
    go('research');
    const tpBefore = state.pool.length;
    ACTS['sample-to-plan'](null, 'S-02');
    ok('样本转选题并进入策划', state.page === 'plan' && state.pool.length === tpBefore + 1 && state.planKey === 'pool:' + state.pool[0].id, state.planKey);
    ACTS['plan-gen']();
    ok('选题策划生成 3 个角度', !!state.plan && state.plan.plan.angles.length === 3);
    ACTS['plan-confirm']();
    ACTS['plan-to-studio'](null, '1');
    const c = content(state.contentId);
    ok('选题策划生成内容初稿', !!c && c.status === '草稿' && c.versions[0].body.indexOf('品牌确认') >= 0, c && c.id);
    ACTS['studio-new']();
    document.getElementById('newTitle').value = '圣诞周｜门店自提小贴士';
    ACTS['studio-new-submit']();
    ok('新建内容成功', state.contents.length === 7 && curVer(state.contents[0]).title === '圣诞周｜门店自提小贴士', state.contents[0].id);
    go('research', 'pool');
    ACTS['pool-new-open']();
    document.getElementById('poolTitle').value = '跨年蛋糕｜和谁一起倒数';
    ACTS['pool-new-submit']();
    ok('新增选题进池（待策划）', state.pool[0].title === '跨年蛋糕｜和谁一起倒数' && state.pool[0].status === '待策划');
    go('assets');
    ok('内容资产页渲染 7 篇', document.getElementById('view').innerHTML.indexOf('内容资产库') >= 0 && document.querySelectorAll('.tbl tbody tr').length === 7, document.querySelectorAll('.tbl tbody tr').length);
    go('value');
    ['A', 'B', 'C', 'D'].forEach(k => {
      ACTS['vtab'](null, k);
      const html = document.getElementById('view').innerHTML;
      ok('价值标签页 ' + k + ' 渲染', html.indexOf('页面渲染异常') < 0 && document.querySelectorAll('.vm').length >= 4, 'vm=' + document.querySelectorAll('.vm').length);
    });
    ACTS['vtab'](null, 'A');
    const aHtml = document.getElementById('view').innerHTML;
    ok('A 层四项全部待测算 / 不显示金额', document.querySelectorAll('.vm.locked').length === 4 && Array.from(document.querySelectorAll('.vm .vmv b')).every(b => b.textContent === '待测算') && !/¥\s?\d{2,}/.test(clean(aHtml)), Array.from(document.querySelectorAll('.vm .vmv b')).map(b => b.textContent).join(','));
    ACTS['open-metric'](null, 'inc_profit');
    ok('指标口径抽屉打开', !!document.querySelector('.drawer') && document.querySelector('.drawer').innerHTML.indexOf('待测算') >= 0 && document.querySelector('.drawer').innerHTML.indexOf('待接入') >= 0);
    closeOverlay();
    ACTS['open-metric'](null, 'opp_adopt');
    ok('口径抽屉含公式 / 样本 / 明细', document.querySelector('.drawer').innerHTML.indexOf('人工采纳机会数') >= 0 && document.querySelector('.drawer').innerHTML.indexOf('样本明细') >= 0);
    closeOverlay();
    ACTS['vtab'](null, 'B');
    ok('B 层验证表存在且标注样本不足', document.getElementById('view').innerHTML.indexOf('样本不足') >= 0 && document.querySelectorAll('.tbl tbody tr').length === VERIFY_ROWS.length);
    ACTS['open-settings']();
    ok('系统设置弹窗含数据接入状态', !!document.querySelector('.modal') && document.querySelector('.modal').innerHTML.indexOf('品牌数据接入状态') >= 0);
    closeOverlay();
  });

  /* 10. 筛选 / 搜索 / 重置 */
  step('筛选、搜索与重置', () => {
    reset();
    state.poolF = '待认领'; go('topics');
    ok('爆点池筛选「待认领」= 3 张', document.querySelectorAll('.bgrid .bc').length === 3, document.querySelectorAll('.bgrid .bc').length);
    state.poolF = 'all'; state.poolQ = '草莓'; render();
    ok('搜索「草莓」命中 1 张', document.querySelectorAll('.bgrid .bc').length === 1 && document.querySelector('.bgrid .bc').innerHTML.indexOf('草莓奶油杯') >= 0, document.querySelectorAll('.bgrid .bc').length);
    state.poolQ = '不存在关键词'; render();
    ok('无结果有空状态', !!document.querySelector('.bgrid .empty'));
    state.poolQ = '';
    go('signals');
    state.sigSrc = 'comp'; render();
    ok('信号池筛选竞品 = 4 条', document.querySelectorAll('.sig-row').length === 4, document.querySelectorAll('.sig-row').length);
    state.sigSrc = 'all'; render();
    ok('信号池全部 = 10 条', document.querySelectorAll('.sig-row').length === 10, document.querySelectorAll('.sig-row').length);
    ACTS['reset-demo']();
    ok('重置演示数据', state.pool.length === POOL_SEED.length && state.contents.length === CONTENT_SEED.length && state.seq.pb === 121 && state.page === 'home', state.pool.length + '/' + state.contents.length + ' page=' + state.page);
  });

  /* 11. 爆点池视图切换（原「机会管线」并入看板视图） */
  step('爆点池：卡片 / 看板视图合并', () => {
    reset();
    go('topics');
    ok('默认卡片视图 6 张卡', document.querySelectorAll('.bgrid .bc').length === 6 && !document.querySelector('.board'), document.querySelectorAll('.bgrid .bc').length);
    ok('视图切换按钮存在', document.querySelectorAll('.seg .seg-b').length === 2 && document.querySelector('.seg-b.on').textContent === '卡片视图');
    ACTS['pool-view'](null, 'board');
    ok('看板视图四列 6 张卡', document.querySelectorAll('.board .bcol').length === 4 && document.querySelectorAll('.board .bcol .ocard').length === 6, document.querySelectorAll('.board .bcol').length + '/' + document.querySelectorAll('.board .bcol .ocard').length);
    ok('看板保留四路分流口径与待拍板入口', document.getElementById('view').innerHTML.indexOf('四路分流口径') >= 0 && !!document.querySelector('.board-bar [data-go="rd"]'));
    ok('看板页只有 1 个 h1，不再重复页面标题', document.querySelectorAll('#view .h1').length === 1);
    ok('看板高亮按钮为看板视图', document.querySelector('.seg-b.on').textContent === '看板视图');
    go('opps');
    ok('旧链接 #/opps 兼容 → 爆点池看板', state.page === 'topics' && state.poolView === 'board', state.page + '/' + state.poolView);
    go('rd');
    ok('研发评估入口指向爆点池看板', !!document.querySelector('.phead-r [data-go="topics"][data-arg="board"]') && document.querySelectorAll('.qi').length >= 1);
    ok('导航「机会决策」直接到研发评估', !!document.querySelector('.nav.active') && document.querySelector('.nav.active').textContent.indexOf('机会决策') >= 0 && state.page === 'rd');
    go('topics', 'card');
    ok('带参数 card 切回卡片视图', state.poolView === 'card' && document.querySelectorAll('.bgrid .bc').length === 6);
    ok('页面地图不含 opps', !PAGE_META.opps && Object.keys(PAGE_META).length === 13);
  });

  /* 12. 主题色切换（德罗心品牌色系 v1.0 四套配方） */
  step('主题色切换：品牌四套配方 + 3D 星图联动', () => {
    reset();
    const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
    ok('默认为晴空日常配方', HOME_THEME === 'sky' && css('--blue') === '#2A6C9F' && css('--w') === '#FFFFFF', HOME_THEME + '/' + css('--blue'));
    ok('首页顶栏有主题切换入口', !!document.querySelector('.ht-r .theme-btn') && document.querySelector('.ht-r .theme-btn').textContent.indexOf('晴空日常') >= 0);
    ACTS['theme-open']();
    const opts = document.querySelectorAll('.theme-opt');
    ok('主题弹窗列出 4 套官方配方', opts.length === 4 && ['晴空日常', '草莓季', '喫茶店', '夜色数据屏'].every(n => document.getElementById('layer').textContent.indexOf(n) >= 0), opts.length);
    ok('当前配方高亮', opts.length === 4 && opts[0].classList.contains('on') && !opts[1].classList.contains('on'));
    ACTS['theme-set'](null, 'berry');
    ok('草莓季配方生效（奶油白底 + 草莓红行动）', HOME_THEME === 'berry' && css('--blue') === '#C22F3D' && css('--w') === '#FCF6E6', HOME_THEME + '/' + css('--blue'));
    ok('草莓季节点状态色随主题切换', HOME_NODE_STATUS['待认领'].hex === '#CD6579' && document.querySelectorAll('#heroLabels .hero-label').length === 6, HOME_NODE_STATUS['待认领'].hex);
    ok('草莓季 3D 星图保持挂载', HOME3D.mode === 'webgl' ? !!document.querySelector('#heroStage canvas') : !!document.querySelector('.hero.no3d .fb-orb'), HOME3D.mode);
    ACTS['theme-set'](null, 'tea');
    ok('喫茶店配方生效（深叶主操作）', HOME_THEME === 'tea' && css('--blue') === '#2A5B46' && css('--soft') === '#E3F0E9', HOME_THEME + '/' + css('--blue'));
    ACTS['theme-set'](null, 'night');
    ok('夜色数据屏配方生效（深蓝底 + 晴空蓝发光）', HOME_THEME === 'night' && css('--blue') === '#8AB7E3' && css('--surface-rgb') === '15,47,77' && css('--on-primary') === '#122130', HOME_THEME + '/' + css('--surface-rgb'));
    const lbl = document.querySelector('#heroLabels .hero-label:nth-child(2)');
    lbl && lbl.dispatchEvent(new MouseEvent('mouseenter'));
    const tip = document.getElementById('heroTip');
    ok('夜色主题下悬停浮层仍可用', !!tip && !tip.hidden && tip.textContent.indexOf('热度') >= 0 && tip.textContent.indexOf('来源') >= 0);
    ACTS['theme-set'](null, 'sky');
    ok('切回晴空日常并记住选择', HOME_THEME === 'sky' && css('--blue') === '#2A6C9F' && localStorage.getItem('delorsim-theme') === 'sky', HOME_THEME + '/' + localStorage.getItem('delorsim-theme'));
    ok('夜色切回浅色后无深色阴影/标签底色残留', css('--hero-txt-shadow').indexOf('255,255,255') >= 0 && css('--hero-label-bg').indexOf('15,47,77') < 0 && getComputedStyle(document.querySelector('.hero-copy h2')).textShadow.indexOf('255, 255, 255') >= 0, css('--hero-txt-shadow') + ' / ' + css('--hero-label-bg'));
    go('topics');
    ok('非首页顶栏同样有主题入口', !!document.querySelector('.top-r .theme-btn'));
    go('home');
  });

  /* 12. 协同策划：输入与参考素材 + 十项输出 + 人工确认 */
  step('AI 营销策划：参考素材、事实来源、自然语言与人工确认', () => {
    reset();
    go('plan');
    ok('存在「策划输入与参考素材」区与 4 类类型标记', !!document.querySelector('.plan-input-card') && !!document.querySelector('[data-plan-input="brief"]') && ['品牌事实资料', '创意想法', '参考素材', '品牌规范'].every(n => Object.values(ASSET_TYPES).indexOf(n) >= 0));
    ACTS['plan-asset-open'](null, 'file');
    ok('上传弹窗使用类型卡片 + 自定义下拉 + 拖拽区', document.querySelectorAll('#assetTypePicker .type-opt').length === 4 && !!document.querySelector('.ui-select #assetCat') && !!document.querySelector('#assetDrop') && document.getElementById('assetFile').hidden === true && !document.querySelector('input.inp[type="file"]'));
    ok('默认参考素材提示事实边界', document.getElementById('assetGuard').textContent.indexOf('不会自动识别为德罗心真实产品') >= 0);
    ACTS['asset-type'](null, 'fact');
    ok('切换为品牌事实资料时分类与事实提示联动', document.getElementById('assetType').value === 'fact' && document.getElementById('assetCat').value === '产品实拍' && document.getElementById('assetGuard').textContent.indexOf('事实来源已标记') >= 0);
    state.assetDraft.files = [{ name:'实拍.jpg', type:'image/jpeg', size:2048, src:'' }, { name:'说明.pdf', type:'application/pdf', size:4096, src:'' }];
    renderAssetFiles();
    ok('拖拽上传区显示已选文件与移除入口', document.querySelectorAll('#assetFileList .dz-file').length === 2);
    ACTS['asset-file-del'](null, '1');
    ok('可单个移除已选文件', state.assetDraft.files.length === 1 && document.querySelectorAll('#assetFileList .dz-file').length === 1);
    ACTS['asset-file-clear']();
    ok('可清空已选文件', state.assetDraft.files.length === 0 && !document.querySelector('#assetFileList .dz-file'));
    ACTS['close-overlay']();
    state.planBrief = '突出送礼场景，不要太广告感';
    ACTS['plan-gen']();
    ok('无素材时可直接生成策划方案', !!state.plan && state.plan.plan.sections.length === 10);
    ok('方案输出覆盖 10 项要求', ['核心营销主题', '目标人群', '消费需求和情绪洞察', '产品卖点及其事实来源', '内容创意方向', '小红书内容形式', '标题和选题建议', '视觉风格建议', '转化目标', '风险提醒和待确认信息'].every(n => state.plan.plan.sections.some(r => r[0] === n)));
    ok('用户自然语言想法进入方案主题', state.plan.plan.sections[0][1].indexOf('结合你的想法') >= 0 && (state.plan.plan.sections[3][1].indexOf('来源：') >= 0 || state.plan.plan.sections[3][1].indexOf('待品牌确认') >= 0), state.plan.plan.sections[0][1].slice(0, 70) + ' || ' + state.plan.plan.sections[3][1]);
    state.planAssets.push({ id: 'A-T1', type: 'fact', cat: '产品资料', name: '已确认卖点', kind: 'text', text: '草莓奶油杯单杯 320g，奶油轻盈', time: ts() });
    state.planAssets.push({ id: 'A-T2', type: 'ref', cat: '竞品图片', name: '竞品参考图', kind: 'image', src: '', time: ts() });
    render();
    ok('素材带类型标记与分类，且区分事实/参考', document.querySelectorAll('.plan-input-card .asset-item').length === 2 && document.querySelector('.plan-input-card').textContent.indexOf('可作事实来源') >= 0 && document.querySelector('.plan-input-card').textContent.indexOf('不作产品事实') >= 0);
    ACTS['plan-asset-preview'](null, 'A-T2');
    ok('参考素材预览明确不识别为德罗心真实产品', document.getElementById('layer').textContent.indexOf('不会自动识别为德罗心真实产品') >= 0);
    ACTS['close-overlay']();
    ACTS['plan-gen']();
    ok('事实来源只取品牌事实资料，参考素材不进入事实', state.plan.plan.sections[3][1].indexOf('品牌事实资料《已确认卖点》') >= 0 && state.plan.plan.sections[3][1].indexOf('竞品参考图') < 0 && state.plan.plan.redlines.some(r => r.indexOf('参考素材') >= 0));
    ACTS['plan-asset-del'](null, 'A-T2');
    ok('素材可删除', state.planAssets.length === 1 && !document.querySelector('[data-act="plan-asset-del"][data-arg="A-T2"]'));
    ok('未确认方案时禁止进入内容生产', !state.plan.confirmed && document.querySelector('[data-act="plan-to-studio"]').disabled === true);
    const n0 = state.contents.length;
    ACTS['plan-to-studio'](null, '0');
    ok('未确认直接调用也不生成内容', state.contents.length === n0);
    state.planFeedback = '不要写价格，增加拍照机位建议';
    document.querySelector('[data-plan-input="feedback"]').value = state.planFeedback;
    ACTS['plan-revise']();
    ok('按修改意见重生成方案 V2 并留痕', state.plan.rev === 2 && !state.plan.confirmed && state.plan.history.length === 3 && state.plan.plan.feedback.indexOf('不要写价格') >= 0);
    ok('修改意见影响方案输出', state.plan.plan.sections[7][1].indexOf('逆光') >= 0 && state.plan.plan.sections[8][1].indexOf('不写价格') >= 0, state.plan.plan.sections[7][1] + ' || ' + state.plan.plan.sections[8][1]);
    ACTS['plan-history']();
    ok('可查看策划方案修改记录', document.querySelectorAll('#layer .tbl tbody tr').length === 3);
    ACTS['close-overlay']();
    ACTS['plan-confirm']();
    ok('人工确认后解锁进入内容生产', state.plan.confirmed && !document.querySelector('[data-act="plan-to-studio"]').disabled);
    ACTS['plan-to-studio'](null, '0');
    ok('确认后成功生成 V1 初稿进入生产台', state.page === 'studio' && state.contents.length === n0 + 1 && content(state.contentId).versions[0].v === 1);
  });

  /* 13. 内容生产：AI 修改助手、局部修改、版本管理与审核联动 */
  step('内容生产：AI 助手多轮协作、版本对比与审核重置', () => {
    reset();
    go('studio', 'M-01');
    const c = content('M-01');
    ok('AI 修改意见输入框易找到', !!document.getElementById('aiInstr') && !!document.querySelector('[data-act="assist-preview"]'));
    ok('8 个快捷修改选项与 6 种修改范围齐全', document.querySelectorAll('#aiAssist .quick-chip').length === 8 && document.querySelectorAll('#aiAssist .scope-pill').length === 6);
    state.assistInstr = '标题不够吸引人，请重新写；正文太像广告，改得自然一点';
    document.getElementById('aiInstr').value = state.assistInstr;
    state.assistScope = 'whole';
    const v1 = clone(curVer(c));
    ACTS['assist-preview'](null, 'M-01');
    ok('提交后显示 AI 处理状态', document.getElementById('aiProc') && document.getElementById('aiProc').hidden === false, document.getElementById('aiProc') ? String(document.getElementById('aiProc').hidden) : 'null');
    const d = buildAiDraft(c, state.assistInstr, 'whole', null);
    d.request = state.assistInstr; d.scope = 'whole';
    openAiPreview(c, d);
    ok('生成结果先预览，不自动覆盖当前内容', !!state.assistDraft && curVer(c).title === v1.title && curVer(c).body === v1.body && document.getElementById('layer').textContent.indexOf('修改预览') >= 0);
    ACTS['assist-continue']();
    ok('可选择继续修改且不改动内容', !state.assistDraft && curVer(c).title === v1.title);
    openAiPreview(c, d);
    ACTS['assist-adopt']();
    const nv = curVer(c);
    ok('采用后生成新版本 V2，原版本不覆盖', c.cur === 2 && c.versions.length === 2 && c.versions[0].title === v1.title && nv.title !== v1.title, 'cur=' + c.cur + ' len=' + c.versions.length + ' v1=' + v1.title + ' nv=' + nv.title);
    ok('版本记录含意见/范围/摘要/时间/状态', nv.request.indexOf('标题不够吸引人') >= 0 && nv.scope === 'whole' && !!nv.summary && !!nv.time && nv.status === '草稿');
    state.assistScope = 'selection';
    const body = curVer(c).body;
    state.assistSel = { start: 0, end: body.split('\n')[0].length, text: body.split('\n')[0] };
    state.assistInstr = '增强情绪感染力';
    const d2 = buildAiDraft(c, state.assistInstr, 'selection', state.assistSel);
    const replaced = '把这一刻的温柔留住：' + state.assistSel.text;
    const rpos = d2.body.indexOf(replaced);
    ok('正文选中段落仅改该段，其他内容不变', rpos >= 0 && d2.body.slice(rpos + replaced.length) === body.slice(state.assistSel.end), d2.body.slice(0, 60));
    openAiPreview(c, { ...d2, request: state.assistInstr, scope: 'selection' });
    ACTS['assist-adopt']();
    ok('局部修改生成 V3 且记录范围', c.cur === 3 && curVer(c).scope === 'selection');
    ACTS['ver-diff'](null, 'M-01|1');
    ok('版本对比弹窗展示差异与恢复入口', document.getElementById('layer').textContent.indexOf('V1 与当前 V3 对比') >= 0 && !!document.querySelector('[data-act="ver-restore"][data-arg="M-01|1"]'));
    ACTS['ver-restore'](null, 'M-01|1');
    ok('恢复历史版本生成 V4 不覆盖现有版本', c.cur === 4 && c.versions.length === 4 && curVer(c).title === v1.title && c.versions[2].body !== v1.body, 'cur=' + c.cur + ' len=' + c.versions.length + ' curTitle=' + curVer(c).title);
    // 审核联动：已通过内容修改 → 审核状态重置、原版本审核归档、新版本不继承
    const c3 = content('M-03'); const oldSign = clone(c3.sign);
    ACTS['submit-review'](null, 'M-03');
    ok('M-03 重新送审绑定当前版本', c3.status === '审核中' && !c3.sign.legal && !c3.sign.ops);
    state.assistInstr = '优化标签'; state.assistScope = 'tags';
    openAiPreview(c3, { ...buildAiDraft(c3, state.assistInstr, 'tags', null), request: state.assistInstr, scope: 'tags' });
    ACTS['assist-adopt']();
    ok('审核中内容 AI 修改后状态重置为草稿、签字清空', c3.status === '草稿' && !c3.sign.legal && !c3.sign.ops && (!c3.receipt || c3.receipt.valid === false), 'status=' + c3.status + ' receipt=' + (c3.receipt && c3.receipt.valid));
    ok('原版本审核结果归档保留，不自动继承到新版本', c3.versions[c3.versions.length - 2].review && c3.versions[c3.versions.length - 2].review.sign.legal.by === oldSign.legal.by && !curVer(c3).review, 'len=' + c3.versions.length + ' prevRev=' + JSON.stringify(c3.versions[c3.versions.length - 2].review && c3.versions[c3.versions.length - 2].review.sign) + ' curRev=' + JSON.stringify(curVer(c3).review));
    ACTS['submit-review'](null, 'M-03');
    ACTS['role-set'](null, '法务');
    ACTS['sign-legal'](null, 'M-03');
    ok('新签字绑定具体新版本', c3.sign.legal.version === c3.cur);
    // 已发布内容不得直接覆盖
    const c4 = content('M-04');
    ACTS['assist-preview'](null, 'M-04');
    ok('已发布内容不可直接 AI 修改覆盖', c4.cur === 1 && c4.versions.length === 1);
  });

  /* 14. 移动端导航与适配 */
  step('移动端导航抽屉与响应式组件', () => {
    reset();
    go('home');
    ok('首页顶栏提供移动端菜单入口', !!document.querySelector('#topbar .m-menu[data-act="m-menu"]'));
    ACTS['m-menu']();
    ok('移动端菜单打开完整工作台导航', document.querySelectorAll('.mnav .nav').length === 6 && !!document.querySelector('.mnav .role-sw'));
    ACTS['role-set'](null, '产品经理');
    ok('抽屉内角色切换后菜单保持可用并同步高亮', !!document.querySelector('.mnav .role-sw button.on') && document.querySelector('.mnav .role-sw button.on').textContent === '产品经理');
    document.querySelector('.mnav .nav[data-go="studio"]').click();
    ok('点抽屉导航跳转并自动关闭抽屉', state.page === 'studio' && !document.querySelector('.mnav'));
    ok('非首页顶栏同样有移动端菜单入口', !!document.querySelector('#topbar .m-menu[data-act="m-menu"]'));
  });

  /* 首页四卡数据规则与状态（与展示分离） */
  step('首页四卡：统计规则分离 / 动态周月 / 去重与排除 / 四种数据状态', () => {
    reset();
    const t1 = new Date(2026, 11, 24, 10, 30).getTime();
    const c1 = computeHomeKpis(t1);
    const byKey = k => c1.cards.find(x => x.key === k);
    ok('信号规则：去重键与有效性过滤生效（13 条今日原始流→12 条）', byKey('signal').metrics.today === 12 && byKey('signal').metrics.yesterday === 8 && byKey('signal').metrics.diff === 4 && byKey('signal').metrics.trackedTrends === 10);
    ok('热门趋势规则：剔除单信号关键词与无效聚类（8 候选→6 趋势）', byKey('trend').metrics.hot === 6 && byKey('trend').metrics.fresh === 3 && byKey('trend').metrics.strong === 2 && byKey('trend').list.every(x => x.signalCount >= 2));
    ok('发布规则：剔除发布失败/待发布并按平台成功统计', byKey('published').metrics.total === 18 && byKey('published').list.every(x => x.platformStatus === '发布成功'));
    const pm = byKey('published').metrics;
    ok('周/月动态日期边界正确（本周周一起、本月 1 号起）', pm.week === 6 && pm.month === 18 && pm.weekStart === kpiWeekStart(new Date(t1)).getTime() && pm.monthStart === kpiMonthStart(new Date(t1)).getTime());
    /* 换一个月份测试动态计算：2027-03-10（周三），周一起点为 03-08 */
    const t2 = new Date(2027, 2, 10, 12, 0).getTime();
    const p2 = computeHomeKpis(t2).cards.find(x => x.key === 'published').metrics;
    ok('跨月动态重算本周/本月数据', p2.month === 18 && p2.week === 6 && p2.monthStart === kpiMonthStart(new Date(t2)).getTime());
    ok('任务规则：剔除已关闭并按 ID 去重，识别 2 项逾期', byKey('task').metrics.total === 8 && byKey('task').metrics.claim === 3 && byKey('task').metrics.review === 3 && byKey('task').metrics.publish === 2 && byKey('task').metrics.overdue === 2);

    state.homeKpiMode = 'loading'; render();
    ok('加载中状态渲染骨架屏', document.querySelectorAll('#view .hkpi.is-loading[aria-busy="true"]').length === 4);
    state.homeKpiMode = 'empty'; render();
    ok('空数据状态如实显示 0 与提示', Array.prototype.every.call(document.querySelectorAll('#view .hkpi .hkpi-v b'), b => b.textContent === '0') && document.getElementById('view').textContent.indexOf('暂无有效数据') >= 0);
    state.homeKpiMode = 'error'; render();
    ok('加载失败状态渲染错误卡片与重试入口', document.querySelectorAll('#view .hkpi.is-error').length === 4 && !!document.querySelector('#view [data-act="home-kpi-retry"]'));
    ACTS['home-kpi-retry'](null, 'signal');
    ok('重试恢复就绪状态且 3D/管线/趋势区域未受影响', state.homeKpiMode === 'ready' && document.querySelectorAll('#view .hkpi-v b')[0].textContent === '12' && !!document.getElementById('homeHero') && !!document.getElementById('homeTrendCard'));

    /* 普通导航进入目标页时自动复位上下文筛选 */
    go('topics', 'hot'); go('signals');
    ok('普通进入信号池不残留今日筛选', state.page === 'signals' && state.sigToday === false);
    go('assets');
    ok('普通进入内容资产不残留已发布筛选', state.page === 'assets' && state.assetF === 'all' && document.querySelectorAll('#view tbody tr').length === state.contents.length);
    reset();
  });

  const fails = out.filter(x => x.indexOf('FAIL ') === 0);
  out.unshift('SUMMARY total=' + out.filter(x => x.indexOf('PASS ') === 0 || x.indexOf('FAIL ') === 0).length + ' pass=' + out.filter(x => x.indexOf('PASS ') === 0).length + ' fail=' + fails.length);
  const pre = document.createElement('pre'); pre.id = 'testout'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
  document.title = 'TESTOUT ' + (fails.length ? 'FAIL' : 'PASS');
})();
