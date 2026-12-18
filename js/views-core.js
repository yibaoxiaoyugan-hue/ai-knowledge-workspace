/* ============================================================
   views-core.js — 工作台首页 / AI 知识问答 / 客服与售后
   ============================================================ */
(function () {
  'use strict';
  var D = window.D, E = D.esc;

  function flowSvg() {
    var nodes = [
      { x: 250, id: 'qa', t: 'AI 知识问答', s: '引用资料 · 多语言' },
      { x: 415, id: 'service', t: '客服与售后', s: '排障 · 回复草稿' },
      { x: 580, id: 'listing', t: 'Listing 内容', s: '多国家版本' },
      { x: 745, id: 'social', t: '社媒与私域', s: '多语言内容' },
      { x: 910, id: 'influencer', t: '红人合作', s: '邀约 · 跟进' }
    ];
    var lines = nodes.map(function (n) {
      return '<path d="M190 125 C 220 125, 215 ' + (n.y || 120) + ', ' + n.x + ' 120" stroke="#bfdbfe" stroke-width="1.6" fill="none"/>' +
        '<line x1="' + (n.x + 75) + '" y1="155" x2="' + (n.x + 75) + '" y2="188" stroke="#dbeafe" stroke-width="1.4" stroke-dasharray="3 3"/>';
    }).join('');
    var boxes = nodes.map(function (n) {
      return '<g data-action="nav" data-module="' + n.id + '" style="cursor:pointer">' +
        '<rect x="' + n.x + '" y="85" width="150" height="70" rx="9" fill="#fff" stroke="#bfdbfe" stroke-width="1.4"/>' +
        '<rect x="' + n.x + '" y="85" width="4" height="70" rx="2" fill="#3b82f6"/>' +
        '<text x="' + (n.x + 14) + '" y="113" font-size="12.5" font-weight="650" fill="#0f172a">' + n.t + '</text>' +
        '<text x="' + (n.x + 14) + '" y="133" font-size="10.5" fill="#64748b">' + n.s + '</text></g>';
    }).join('');
    return '<div class="flow-wrap"><svg viewBox="0 0 1075 250" width="100%" height="230" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8 z" fill="#93c5fd"/></marker></defs>' +
      lines + boxes +
      '<g data-action="nav" data-module="knowledge" style="cursor:pointer">' +
      '<rect x="10" y="80" width="180" height="90" rx="11" fill="#1d4ed8"/>' +
      '<text x="100" y="115" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">企业产品知识库</text>' +
      '<text x="100" y="137" text-anchor="middle" font-size="11" fill="#dbeafe">' + D.S.docs.length + ' 份资料 · 9 类 · 知识切片</text>' +
      '<text x="100" y="154" text-anchor="middle" font-size="10.5" fill="#bfdbfe">参数 / 说明书 / FAQ / 政策 / SOP</text></g>' +
      '<rect x="250" y="188" width="810" height="42" rx="9" fill="#eff6ff" stroke="#bfdbfe"/>' +
      '<text x="655" y="214" text-anchor="middle" font-size="12" font-weight="650" fill="#1e40af">工作记录 · 版本与审核记录 · 质量优化（Badcase / 知识缺失 / 检索测试）</text>' +
      '<path d="M250 209 C 180 209, 100 209, 100 175" stroke="#7c3aed" stroke-width="1.6" stroke-dasharray="5 4" fill="none" marker-end="url(#arrow)"/>' +
      '<text x="108" y="196" font-size="10" fill="#6d28d9">知识回流：补充缺失资料 → 更新切片 → 修正 Prompt</text>' +
      '</svg></div>';
  }

  /* ==================== 工作台首页 ==================== */
  D.view('dashboard', function () {
    var S = D.S;
    var openTickets = S.tickets.filter(function (t) { return ['待处理', '处理中', '待客户反馈', '待人工确认'].indexOf(t.status) >= 0; });
    var pendingVersions = S.listingVersions.filter(function (v) { return v.status === '待审核'; });
    var qaCount = 38 + Math.max(0, S.qaSessions.length - 5) * 3;
    var genCount = 24 + Math.max(0, S.listingVersions.length - 10) + Math.max(0, S.campaigns.length - 4) + Math.max(0, S.influencers.length - 6);

    var kpis = [
      { label: '今日知识问答', val: qaCount, unit: '次', foot: '较昨日 <span class="trend-up">+12%</span> · 引用完整率 94%', icon: 'sparkles', cls: 'v' },
      { label: '内容生成数量', val: genCount, unit: '条', foot: 'Listing / 社媒 / 邀约 / 客服草稿', icon: 'file-text', cls: '' },
      { label: '待处理客服问题', val: openTickets.length, unit: '单', foot: '其中 <b>2</b> 单需人工确认 · 1 单紧急', icon: 'headset', cls: 'a' },
      { label: '知识库资料', val: S.docs.length, unit: '份', foot: '覆盖 5 个站点 · 4 种语言', icon: 'book', cls: 'g' }
    ].map(function (k) {
      return '<div class="kpi"><div class="kpi-top"><div class="kpi-label">' + k.label + '</div><div class="kpi-icon ' + k.cls + '">' + D.icon(k.icon) + '</div></div>' +
        '<div class="kpi-val">' + k.val + '<small>' + k.unit + '</small></div><div class="kpi-foot">' + k.foot + '</div></div>';
    }).join('');

    // 团队待办：不再按角色拆分，所有访问者看到同一份跨模块待办
    var ptItems = [];
    function ptItem(mod, icon, title, meta, tag) {
      ptItems.push('<div class="pt-item" data-action="nav" data-module="' + mod + '">' +
        '<span class="pt-ic">' + D.icon(icon, 14) + '</span><div class="grow"><div class="strong small">' + E(title) + '</div>' +
        '<div class="tiny faint">' + E(meta) + '</div></div>' + D.tag(tag, 'blue') + '</div>');
    }
    S.tickets.filter(function (t) { return ['待处理', '待人工确认', '处理中'].indexOf(t.status) >= 0; }).slice(0, 3)
      .forEach(function (t) { ptItem('service', 'headset', t.code + ' · ' + t.type, D.countryName(t.country) + ' / ' + t.sku + ' · ' + t.status, t.priority); });
    S.listingVersions.filter(function (v) { return ['待审核', '需修改'].indexOf(v.status) >= 0; }).slice(0, 3)
      .forEach(function (v) { ptItem('listing', 'file-text', D.productName(v.productId) + ' · ' + v.country + ' 站 ' + v.version, '提交人 ' + v.author + ' · ' + v.status, v.status); });
    S.campaigns.filter(function (c) { return ['草稿', '进行中'].indexOf(c.status) >= 0; }).slice(0, 2)
      .forEach(function (c) { ptItem('social', 'megaphone', c.name, D.countryName(c.country) + ' · ' + c.versions.length + ' 个语言版本 · ' + c.status, c.status); });
    S.influencers.filter(function (x) { return ['待核实', '洽谈中', '待联系'].indexOf(x.status) >= 0; }).slice(0, 2)
      .forEach(function (x) { ptItem('influencer', 'users', x.name + ' · ' + x.platform, x.niche + ' · ' + x.status + '（演练档案）', x.status); });
    S.badcases.filter(function (b) { return b.status !== '已修复'; }).slice(0, 2)
      .forEach(function (b) { ptItem('quality', 'shield', b.title, b.type + ' · ' + b.status, b.status); });
    var teamPanel = '<div class="pt-wrap"><div class="pt-head">' + D.icon('inbox', 15) +
      '<div class="grow"><b>团队待办 · 跨模块</b><div class="tiny faint">工单、内容版本、活动、红人与质量问题统一汇总，所有成员共用一份</div></div>' +
      '<button class="btn btn-xs btn-primary" data-action="nav" data-module="records">查看全部工作记录 →</button></div>' +
      '<div class="pt-list">' + (ptItems.length ? ptItems.join('') : '<div class="tiny faint">当前暂无待办；可查看共享知识与团队产出。</div>') + '</div>' +
      '<div class="pt-foot">知识库产品参数 / FAQ / 保修来自 DJI 官方公开资料（采集 ' + E((window.DATA_SOURCE || {}).collectedAt || '') + '）；客户、红人与工作记录为演练数据。</div></div>';

    var bars = [32, 41, 37, 52, 48, 61, 56], bars2 = [18, 22, 26, 31, 28, 38, 34];
    var days = ['11-04', '11-05', '11-06', '11-07', '11-08', '11-09', '11-10'];
    var max = 70;
    var barHtml = bars.map(function (v, i) {
      return '<div class="bar-col"><div style="display:flex;gap:3px;align-items:flex-end;width:100%;justify-content:center;height:100%">' +
        '<div class="bar-fill" style="height:' + (v / max * 100) + '%"></div>' +
        '<div class="bar-fill alt" style="height:' + (bars2[i] / max * 100) + '%"></div></div>' +
        '<div class="bar-lbl">' + days[i] + '</div></div>';
    }).join('');
    var distHtml = [['AI 知识问答', 38, '#3b82f6', 'qa'], ['客服与售后', 18, '#0e7490', 'service'], ['Listing 内容', 12, '#6366f1', 'listing'], ['社媒与私域', 9, '#7c3aed', 'social'], ['红人合作', 5, '#d97706', 'influencer']].map(function (x) {
      return '<div class="mini-stat" data-action="nav" data-module="' + x[3] + '" style="cursor:pointer"><span class="flex g6 center">' + D.icon(window.MODULES[x[3]].icon, 12) + E(x[0]) + '</span>' +
        '<span class="flex g8 center"><span class="progress" style="width:120px"><i style="width:' + (x[1] / 40 * 100) + '%;background:' + x[2] + '"></i></span><b>' + x[1] + '</b></span></div>';
    }).join('');

    var tasks = [];
    openTickets.slice(0, 3).forEach(function (t) {
      tasks.push({ icon: 'headset', color: 'av-blue', title: t.code + ' · ' + t.customer + ' · ' + t.type, sub: D.countryName(t.country) + ' / ' + t.sku + ' · ' + t.created.slice(5), tag: t.status, tagCls: t.priority === '紧急' ? 'red' : 'amber', module: 'service', sub2: '客服对话工作区', patch: { ticketId: t.id } });
    });
    pendingVersions.slice(0, 2).forEach(function (v) {
      tasks.push({ icon: 'file-text', color: 'av-violet', title: D.productName(v.productId) + ' · ' + v.country + ' 站 ' + v.version + ' 待审核', sub: '提交人 ' + v.author + ' · ' + v.updated.slice(5), tag: '待审核', tagCls: 'amber', module: 'listing', sub2: '内容审核与版本管理', patch: { productId: v.productId, versionId: v.id } });
    });
    tasks.push({ icon: 'users', color: 'av-green', title: 'Hanna Berg · 样品已签收，待确认下一步（演练档案）', sub: '红人合作 · 11-08 16:30', tag: '跟进', tagCls: 'blue', module: 'influencer', sub2: '合作跟进记录', patch: { influencerId: 'i1' } });
    tasks.push({ icon: 'alert', color: 'av-amber', title: '官方防水等级标注缺失 · 待法务确认口径', sub: '12 次检索未命中 · 禁止推测参数', tag: '待补充', tagCls: 'amber', module: 'quality', sub2: '知识缺失反馈', patch: {} });

    var taskHtml = tasks.map(function (t) {
      return '<div class="list-item" data-action="dashboard.task" data-module="' + t.module + '" data-sub="' + E(t.sub2) + '" data-patch="' + E(JSON.stringify(t.patch)) + '">' +
        '<div class="li-top"><div class="flex g8 center grow"><span class="avatar sm ' + t.color + '">' + D.icon(t.icon, 12) + '</span><div class="grow"><div class="li-title">' + E(t.title) + '</div><div class="li-meta">' + E(t.sub) + '</div></div></div><span class="tag ' + t.tagCls + '">' + E(t.tag) + '</span></div></div>';
    }).join('');

    var recents = [
      { m: 'qa', icon: 'sparkles', t: 'AI 知识问答', s: '多轮问答 · 知识引用', time: '10 分钟前', c: 'av-violet' },
      { m: 'listing', icon: 'file-text', t: 'Listing 内容管理', s: '多国家版本 · 审核', time: '1 小时前', c: 'av-blue' },
      { m: 'service', icon: 'headset', t: '客服与售后', s: '工单 · 回复草稿', time: '2 小时前', c: 'av-cyan' },
      { m: 'knowledge', icon: 'book', t: '企业知识库', s: '资料 · 知识切片', time: '昨天', c: 'av-green' },
      { m: 'social', icon: 'megaphone', t: '社媒与私域运营', s: '活动 · 多语言内容', time: '昨天', c: 'av-amber' },
      { m: 'influencer', icon: 'users', t: '海外推广与红人', s: '邀约 · 跟进记录', time: '11-08', c: 'av-rose' }
    ].map(function (r) {
      return '<div class="card card-hover" data-action="nav" data-module="' + r.m + '" style="padding:12px;display:flex;gap:10px;align-items:center">' +
        '<span class="avatar ' + r.c + '">' + D.icon(r.icon, 15) + '</span><div class="grow" style="min-width:0"><div class="strong small ellipsis">' + r.t + '</div><div class="tiny faint ellipsis mt4">' + r.s + '</div></div><span class="tiny faint nowrap">' + r.time + '</span></div>';
    }).join('');

    var recentContent = S.listingVersions.slice().sort(function (a, b) { return b.updated.localeCompare(a.updated); }).slice(0, 3).map(function (v) {
      return { icon: 'file-text', title: D.productName(v.productId) + ' · ' + v.country + ' 站 ' + v.version, sub: D.langName(v.lang) + ' · ' + v.author + ' · ' + v.updated, tag: v.status, m: 'listing', id: v.productId };
    });
    var c2 = S.campaigns.find(function (c) { return c.id === 'c2'; });
    if (c2) recentContent.push({ icon: 'megaphone', title: c2.name + ' · 多语言内容', sub: '3 个语言版本 · ' + c2.owner, tag: c2.status, m: 'social', id: c2.id });
    recentContent.push({ icon: 'users', title: 'Marco Reyes · Pocket 3 英文邀约（演练档案）', sub: '引用近期横评视频 · 沈屿', tag: '草稿', m: 'influencer', id: 'i2' });
    var contentHtml = recentContent.map(function (r) {
      return '<div class="list-item" data-action="dashboard.content" data-module="' + r.m + '" data-id="' + r.id + '"><div class="li-top"><div class="flex g8 center grow">' +
        '<span class="avatar sm av-slate">' + D.icon(r.icon, 12) + '</span><div class="grow"><div class="li-title">' + E(r.title) + '</div><div class="li-meta">' + E(r.sub) + '</div></div></div>' + D.statusTag(r.tag) + '</div></div>';
    }).join('');

    var qaHtml = S.qaSessions.slice(0, 5).map(function (s) {
      return '<div class="list-item" data-action="qa.open" data-id="' + s.id + '"><div class="li-top"><div class="grow"><div class="li-title">' + E(s.title) + '</div>' +
        '<div class="li-meta">' + D.tag(s.type, 'blue') + D.tag(D.langName(s.lang)) + '<span>' + s.updated + '</span></div></div>' + D.icon('chevron-right', 13) + '</div></div>';
    }).join('');

    var recRows = S.records.slice(0, 6).map(function (r) {
      return '<tr class="clickable" data-action="records.open" data-id="' + r.id + '"><td><span class="primary">' + E(r.title) + '</span></td>' +
        '<td>' + D.tag(window.MODULES[r.module] ? window.MODULES[r.module].title : r.module, 'blue') + '</td>' +
        '<td class="mono tiny">' + E(r.sku) + '</td><td>' + D.statusTag(r.status) + '</td><td class="tiny faint nowrap">' + E(r.time.slice(5)) + '</td></tr>';
    }).join('');

    var typeCount = {};
    S.docs.forEach(function (d) { typeCount[d.type] = (typeCount[d.type] || 0) + 1; });
    var typeHtml = Object.keys(typeCount).map(function (k) {
      return '<div class="mini-stat"><span>' + E(k) + '</span><span class="flex g8 center"><span class="progress" style="width:90px"><i style="width:' + (typeCount[k] / 4 * 100) + '%"></i></span><b>' + typeCount[k] + '</b></span></div>';
    }).join('');

    var actHtml = S.activities.slice(0, 5).map(function (a) {
      return '<div class="tl-item"><span class="tl-dot ' + (a.type || '') + '"></span><div class="tl-body">' + a.text + '</div><div class="tl-time">' + E(a.time) + '</div></div>';
    }).join('');

    return D.pageHead('dashboard', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="nav" data-module="qa">' + D.icon('sparkles', 14) + '开始提问</button>') +
      '<div class="hero"><h2>共享工作台 · 今日概览 ✦</h2>' +
      '<p>今天有 <b>' + openTickets.length + '</b> 个客服工单待跟进、<b>' + pendingVersions.length + '</b> 条 Listing 待审核。所有业务模块共用同一份产品知识库，生成内容会自动沉淀为工作记录与版本。</p>' +
      '<div class="hero-chips"><span class="hero-chip" data-action="nav" data-module="qa">发起知识问答</span><span class="hero-chip" data-action="nav" data-module="service">处理客服工单</span><span class="hero-chip" data-action="nav" data-module="listing">生成 Listing</span><span class="hero-chip" data-action="nav" data-module="records">查看工作记录</span></div>' +
      '<div class="hero-side">2026-11-14<b>真实产品知识验证</b>DJI Osmo Pocket 3 · 5 个演练站点</div></div>' +
      '<div class="kpi-grid mt16">' + kpis + '</div>' + teamPanel +

      '<div class="split left-wide mt16"><div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('bar-chart') + '今日工作概览 <span class="panel-sub">近 7 天趋势</span></div>' +
      '<div class="panel-actions"><span class="tiny faint flex g6 center"><span class="dot" style="background:#3b82f6"></span>知识问答</span><span class="tiny faint flex g6 center"><span class="dot" style="background:#a78bfa"></span>内容生成</span></div></div>' +
      '<div class="panel-body"><div class="bars">' + barHtml + '</div>' +
      '<div class="grid-3 mt16" style="gap:10px">' +
      '<div class="callout info" style="padding:9px">' + D.icon('check-circle', 14) + '<div>知识引用完整率 <b>94%</b><br><span class="tiny">抽检 50 条问答</span></div></div>' +
      '<div class="callout ai" style="padding:9px">' + D.icon('globe', 14) + '<div>多语言覆盖 <b>4 种</b><br><span class="tiny">EN / DE / JA / FR</span></div></div>' +
      '<div class="callout warn" style="padding:9px">' + D.icon('clock', 14) + '<div>待审核内容 <b>' + pendingVersions.length + '</b> 条<br><span class="tiny">品牌部处理中</span></div></div>' +
      '</div>' +
      '<div class="section-head mt16" style="margin-bottom:6px"><div class="section-title tiny">各模块今日产出分布 <span class="section-sub">同一份知识库支撑 5 类业务工作</span></div><span class="tiny faint">点击可进入模块</span></div>' +
      distHtml +
      '</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('inbox') + '待处理任务</div><div class="panel-actions"><span class="tag blue">' + tasks.length + ' 项</span></div></div>' +
      '<div class="panel-body flush">' + taskHtml + '</div>' +
      '<div class="panel-foot"><span class="tiny faint">点击任务可跳转到对应工作区并还原上下文</span><button class="btn btn-xs" data-action="nav" data-module="records">全部记录 ' + D.icon('arrow-right', 11) + '</button></div></div></div>' +

      '<div class="panel mt16"><div class="panel-head"><div class="panel-title">' + D.icon('git-branch') + '知识库与各业务模块的关联 <span class="panel-sub">同一份产品档案 / 知识资料 / 工作记录贯穿全流程</span></div>' +
      '<div class="panel-actions"><button class="btn btn-xs" data-action="nav" data-module="knowledge">进入知识库 ' + D.icon('arrow-right', 11) + '</button></div></div>' +
      '<div class="panel-body tight">' + flowSvg() + '</div></div>' +

      '<div class="grid-3 mt16">' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('grid') + '最近使用的模块</div></div><div class="panel-body"><div class="grid-2" style="gap:9px">' + recents + '</div></div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('file-text') + '最近生成的内容</div><div class="panel-actions"><button class="btn btn-xs" data-action="nav" data-module="records">查看全部</button></div></div><div class="panel-body flush">' + contentHtml + '</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('sparkles') + '最近知识问答</div><div class="panel-actions"><button class="btn btn-xs" data-action="nav" data-module="qa">进入问答</button></div></div><div class="panel-body flush">' + qaHtml + '</div></div>' +
      '</div>' +

      '<div class="split c2 mt16">' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('history') + '最近工作记录</div><div class="panel-actions"><button class="btn btn-xs" data-action="nav" data-module="records">全部记录 ' + D.icon('arrow-right', 11) + '</button></div></div>' +
      D.tbl(['工作记录', '所属模块', 'SKU', '状态', '时间'], recRows, { compact: true }) + '</div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('book') + '知识库资料概览</div><div class="panel-actions"><span class="tag green">' + S.docs.length + ' 份已生效</span></div></div>' +
      '<div class="panel-body"><div class="grid-2" style="gap:8px 24px"><div>' + typeHtml + '</div><div><div class="section-title tiny mb8">知识库更新动态</div><div class="timeline">' + actHtml + '</div></div></div></div></div>' +
      '</div>';
  });

  D.on('dashboard.task', function (el) {
    var patch = {};
    try { patch = JSON.parse(el.dataset.patch || '{}'); } catch (e) { }
    D.go(el.dataset.module, el.dataset.sub, patch);
    D.toast('已跳转到 ' + window.MODULES[el.dataset.module].title + ' 并还原工作上下文', 'success');
  });
  D.on('dashboard.content', function (el) {
    var m = el.dataset.module, id = el.dataset.id;
    if (m === 'listing') D.go('listing', 'Listing 内容生成', { productId: id });
    else if (m === 'social') D.go('social', '营销活动管理', { campaignId: id });
    else D.go('influencer', '红人档案', { influencerId: id });
  });

  /* ==================== AI 知识问答 ==================== */
  function citeText(t) {
    return E(t).replace(/\[(\d+)\]/g, '<span class="cite" data-action="qa.gotoRef" data-n="$1">$1</span>');
  }
  function sessionList(filter) {
    var q = (D.S.ui.qa.search || '').toLowerCase();
    return D.S.qaSessions.filter(function (s) {
      if (filter && filter !== '全部' && s.type !== filter) return false;
      if (q && (s.title + s.messages.map(function (m) { return m.text; }).join('')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function qaWorkspace(typeFilter, topExtra) {
    var ui = D.S.ui.qa, sid = ui.sessionId;
    var s = D.byId(D.S.qaSessions, sid) || D.S.qaSessions[0];
    if (!s) {
      return '<div class="panel">' + D.empty('还没有会话', '点击「新建对话」开始', 'message') + '</div>';
    }
    D.S.ui.qa.sessionId = s.id;
    var list = sessionList(typeFilter).map(function (x) {
      return '<div class="list-item ' + (x.id === s.id ? 'active' : '') + '" data-action="qa.open" data-id="' + x.id + '">' +
        '<div class="li-top"><div class="li-title">' + E(x.title) + '</div>' + (x.pinned ? D.icon('star', 12) : '') + '</div>' +
        '<div class="li-meta">' + D.tag(x.type, 'blue') + D.tag(D.langName(x.lang)) + '</div>' +
        '<div class="li-desc truncate-2">' + E(x.messages[x.messages.length - 1].text.slice(0, 52)) + '…</div>' +
        '<div class="li-meta mt4"><span>' + E(x.updated) + '</span><span>' + x.messages.length + ' 条消息</span></div></div>';
    }).join('') || D.empty('没有匹配的会话', '试试其他关键词', 'search');

    var msgs = s.messages.map(function (m, idx) {
      if (m.role === 'user') {
        return '<div class="msg user"><span class="msg-avatar">我</span><div class="msg-body"><div class="bubble">' + E(m.text) + '</div>' +
          '<div class="msg-meta"><span>' + E(m.time) + '</span>' + (m.lang ? D.tag(D.langName(m.lang), 'plain') : '') + '</div></div></div>';
      }
      var note = (m.zhNote && !m.__hideZh) ? '<div class="callout info mt8" style="font-size:11.5px">' + D.icon('language', 14) + '<div><b>中文意思对照</b><br>' + E(m.zhNote) + '</div></div>' : '';
      return '<div class="msg ai"><span class="msg-avatar">AI</span><div class="msg-body" style="min-width:0;flex:1">' +
        '<div class="bubble">' + citeText(m.text) + '</div>' +
        '<div class="msg-meta"><span>' + E(m.time) + '</span>' + D.tag(D.langName(m.lang || 'zh') + '回答') + D.realTag() +
        '<span>引用 ' + (m.refs || []).length + ' 份资料</span>' + (m.regen ? '<span>第 ' + m.regen + ' 次生成</span>' : '') + '</div>' +
        note +
        '<div class="msg-tools"><button class="btn btn-xs" data-action="qa.copy" data-idx="' + idx + '">' + D.icon('copy', 11) + '复制回答</button>' +
        '<button class="btn btn-xs" data-action="qa.regenerate" data-idx="' + idx + '">' + D.icon('refresh', 11) + '重新生成</button>' +
        '<button class="btn btn-xs" data-action="qa.saveRecord" data-idx="' + idx + '">' + D.icon('save', 11) + '存入工作记录</button>' +
        '<button class="btn btn-xs" data-action="qa.toggleZh" data-idx="' + idx + '">' + D.icon('language', 11) + '中文对照</button></div></div></div>';
    }).join('');

    var lastAI = null;
    for (var i = s.messages.length - 1; i >= 0; i--) if (s.messages[i].role === 'ai') { lastAI = s.messages[i]; break; }

    var quick = [
      'Osmo Pocket 3 电池容量和 166 分钟的测试条件？',
      '4K/120fps 为什么在普通录像里找不到？',
      '首次使用怎么激活？DJI Mimo 连不上怎么办？',
      '用英语说明机身存储与素材导出方式',
      '主机和增广镜的保修期分别是多久？'
    ].map(function (q) { return '<button data-action="qa.quick" data-q="' + E(q) + '">' + E(q) + '</button>'; }).join('');

    var answerLang = D.S.ui.qa.answerLang || ui.lang || 'zh';
    var extraLangs = '<select class="select" style="width:132px;height:28px;min-height:28px;padding:3px 25px 3px 8px;font-size:11.5px" data-action="qa.setAnswerLang" data-change="1">' +
      Object.keys(window.LANGS).map(function (l) { return '<option value="' + l + '"' + (answerLang === l ? ' selected' : '') + '>指定：' + D.langName(l) + '</option>'; }).join('') + '</select>';

    return (topExtra || '') +
      '<div class="split c3 workspace-height">' +
      '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('message') + '历史会话</div><button class="btn btn-xs btn-primary" data-action="qa.new">' + D.icon('plus', 11) + '新建</button></div>' +
      '<div style="padding:9px 10px;border-bottom:1px solid var(--line-soft)"><div class="flex g6"><input class="input" style="height:30px;min-height:30px" placeholder="搜索会话内容…" value="' + E(D.S.ui.qa.search || '') + '" data-bind="qa.search" data-action="qa.search" data-enter="1"/>' +
      '<button class="btn btn-sm" data-action="qa.search">' + D.icon('search', 12) + '</button></div></div>' +
      '<div class="pane-scroll">' + list + '</div>' +
      '<div class="pane-foot"><span class="tiny faint">共 ' + D.S.qaSessions.length + ' 个会话 · 团队共享</span><button class="btn btn-xs" data-action="qa.history">全部历史 ' + D.icon('arrow-right', 11) + '</button></div></div>' +

      '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('sparkles') + E(s.title) + ' <span class="panel-sub">' + E(s.type) + '</span></div>' +
      '<div class="panel-actions">' + D.langSeg(ui.lang, 'qa.setLang') + extraLangs + '</div></div>' +
      '<div class="chat" id="qa-chat">' + msgs + '</div>' +
      '<div class="composer"><div class="quick-q">' + quick + '</div>' +
      '<div class="composer-box"><textarea class="textarea" placeholder="输入问题，例如：Osmo Pocket 3 的电池容量是多少？支持中文 / English / 日本語 提问…" data-bind="qa.input">' + E(D.draft('qa.input')) + '</textarea>' +
      '<div class="composer-actions"><div class="flex g8 center wrap"><span class="tiny faint">回答语言：' + D.langName(answerLang) + '</span>' + D.realTag('真实模型生成') +
      (D.S.ui.qa.showZh ? '<button class="btn btn-xs btn-ghost" data-action="qa.toggleZhGlobal">' + D.icon('check', 11) + '中文对照已开启</button>' : '<button class="btn btn-xs btn-ghost" data-action="qa.toggleZhGlobal">中文对照已关闭</button>') + '</div>' +
      '<div class="flex g6"><button class="btn btn-sm" data-action="qa.clearInput">' + D.icon('eraser', 12) + '清空</button>' +
      '<button class="btn btn-sm btn-ai" data-action="qa.send">' + D.icon('send', 12) + '发送</button></div></div></div>' +
      '<div class="tiny faint mt6">按 Ctrl + Enter 快速发送 · 回答由云端模型结合企业知识库生成，引用可追溯</div></div></div>' +

      '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('book-open') + '本次回答引用的知识资料</div>' + D.tag(lastAI ? (lastAI.refs || []).length + ' 条' : '0 条', 'blue') + '</div>' +
      '<div class="pane-body pane-scroll" id="qa-refs">' +
      '<div class="callout ai mb12">' + D.icon('info', 14) + '<div>引用条目来自知识库的<b>真实知识切片</b>，含资料名称、片段、SKU、分类与官方来源链接。回答中的每个 [n] 都可定位到这里。</div></div>' +
      (typeof D.ragTraceHtml === 'function' && D.ragTrace
        ? '<details class="rag-details"><summary>本次检索明细 · ' + (D.ragTrace.hits && D.ragTrace.hits.length
            ? '命中 ' + D.ragTrace.hits.length + ' 条切片' : '未命中切片') + '（点击展开逐条核对）</summary>' + D.ragTraceHtml() + '</details>'
        : '') +
      D.refCards(lastAI ? lastAI.refs : []) + '</div>' +
      '<div class="pane-foot"><span class="tiny faint">引用来自真实知识切片检索</span><button class="btn btn-xs" data-action="qa.gotoKnowledge">查看知识库 ' + D.icon('arrow-right', 11) + '</button></div></div>' +
      '</div>';
  }

  function qaHistoryTable() {
    var q = (D.S.ui.qa.search || '').toLowerCase();
    var rows = D.S.qaSessions.filter(function (s) { return !q || (s.title + s.type).toLowerCase().indexOf(q) >= 0; }).map(function (s) {
      return '<tr class="clickable" data-action="qa.open" data-id="' + s.id + '"><td><span class="primary">' + E(s.title) + '</span><div class="sub">' + E(s.messages[0].text.slice(0, 46)) + '…</div></td>' +
        '<td>' + D.tag(s.type, 'blue') + '</td><td>' + D.tag(D.langName(s.lang)) + '</td><td>' + s.messages.length + ' 条</td>' +
        '<td>' + (s.messages.some(function (m) { return m.refs && m.refs.length; }) ? D.tag('含引用', 'green') : D.tag('无引用')) + '</td>' +
        '<td class="tiny faint nowrap">' + E(s.updated) + '</td>' +
        '<td class="text-right"><div class="tbl-actions"><button class="btn btn-xs" data-action="qa.open" data-id="' + s.id + '">打开</button><button class="btn btn-xs btn-danger" data-action="qa.delete" data-id="' + s.id + '">' + D.icon('trash', 11) + '</button></div></td></tr>';
    }).join('');
    return '<div class="filter-bar"><input class="input search" placeholder="搜索会话标题…" value="' + E(D.S.ui.qa.search || '') + '" data-bind="qa.search"/>' +
      '<button class="btn btn-sm" data-action="qa.search">' + D.icon('search', 13) + '搜索</button><span class="spacer"></span><button class="btn btn-sm btn-primary" data-action="qa.new">' + D.icon('plus', 13) + '新建对话</button></div>' +
      '<div class="panel">' + D.tbl(['会话标题', '类型', '回答语言', '消息数', '引用', '更新时间', ''], rows) + '</div>';
  }

  D.view('qa', function () {
    var sub = D.S.ui.sub.qa;
    var extra = '';
    var filter = '全部';
    if (sub === '产品知识查询') {
      filter = '产品知识';
      extra = '<div class="notice-strip">' + D.icon('box', 15) + '<div><b>产品知识查询</b>：仅展示产品知识类会话。右侧「产品参数速查」可直接跳到知识库参数表。</div>' +
        '<button class="btn btn-xs" data-action="knowledge.open" data-id="d2">打开官方技术参数表</button></div>' +
        '<div class="grid-4 mb14">' + D.S.products.slice(0, 4).map(function (p) {
          return '<div class="card card-hover" data-action="qa.askProduct" data-id="' + p.id + '"><div class="flex g8 center mb6">' + D.avatar(p.sku.slice(4), p.color, 'sm') + '<span class="strong small">' + E(p.name) + '</span></div><div class="tiny faint mono">' + p.sku + '</div><div class="tiny muted mt6 truncate-2">' + E(p.descZh.slice(0, 58)) + '…</div></div>';
        }).join('') + '</div>';
    } else if (sub === '企业 SOP 查询') {
      filter = '企业 SOP';
      extra = '<div class="notice-strip">' + D.icon('clipboard', 15) + '<div><b>企业 SOP 查询</b>：可快速查询客诉升级、新品上架、多语言审核三类 SOP 摘要。</div></div>' +
        '<div class="grid-3 mb14">' + ['d16', 'd17', 'd18'].map(function (id) {
          var d = D.doc(id);
          return '<div class="card card-hover" data-action="knowledge.open" data-id="' + id + '"><div class="flex g8 center mb6">' + D.icon('clipboard', 15) + '<span class="strong small">' + E(d.title) + '</span></div><div class="tiny muted truncate-3">' + E(d.content.slice(0, 92)) + '…</div><div class="tiny link mt8">查看 SOP 全文 →</div></div>';
        }).join('') + '</div>';
    } else if (sub === '多语言问答') {
      filter = '多语言问答';
      extra = '<div class="notice-strip">' + D.icon('globe', 15) + '<div><b>多语言问答</b>：面向海外的内容一律使用目标语言，平台额外提供中文意思对照供不懂外语的运营核对。</div></div>' +
        '<div class="grid-4 mb14">' + [['ja', '日本語', '日语提问 · 日语回答'], ['en', 'English', '英语提问 · 英语回答'], ['de', 'Deutsch', '德语提问 · 中文解释'], ['fr', 'Français', '法语回答 · 中文对照']].map(function (l) {
          return '<div class="card" style="padding:11px"><div class="flex between center"><span class="strong small">' + l[1] + '</span>' + D.tag(l[0], 'blue') + '</div><div class="tiny faint mt6">' + l[2] + '</div><button class="btn btn-xs mt8" data-action="qa.langCase" data-lang="' + l[0] + '">体验该语言案例</button></div>';
        }).join('') + '</div>';
    }
    var body = sub === '历史会话' ? qaHistoryTable() : qaWorkspace(filter, extra);
    return D.pageHead('qa', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="qa.new">' + D.icon('plus', 14) + '新建对话</button>') +
      D.subtabs('qa') +
      '<div class="mock-banner">' + D.icon('wand', 15) + '<div><b>企业版知识问答</b>：回答由云端大模型结合企业知识库切片检索生成，引用资料、相关度与 Prompt 版本均可追溯；多轮对话、语言切换、引用联动、复制与存入工作记录全部写入企业数据库。</div></div>' + body;
  });

  D.on('qa.new', function () {
    var s = { id: D.uid('q'), title: '新会话', type: '产品知识', lang: D.S.ui.qa.lang || 'zh', updated: D.now(), pinned: false, messages: [] };
    D.S.qaSessions.unshift(s);
    D.S.ui.qa.sessionId = s.id;
    D.S.ui.sub.qa = '知识问答';
    D.clearDraft('qa.input');
    D.save(); D.render();
    D.toast('已新建对话，输入问题即可体验多轮问答', 'success');
  });
  D.on('qa.open', function (el) {
    D.S.ui.qa.sessionId = el.dataset.id;
    if (D.S.ui.sub.qa === '历史会话') D.S.ui.sub.qa = '知识问答';
    D.save(); D.render();
    setTimeout(function () { var c = document.getElementById('qa-chat'); if (c) c.scrollTop = c.scrollHeight; }, 30);
  });
  D.on('qa.history', function () { D.S.ui.sub.qa = '历史会话'; D.save(); D.render(); });
  D.on('qa.search', function () { D.save(); D.render(); });
  D.on('qa.setLang', function (el) { D.S.ui.qa.lang = el.dataset.lang; D.S.ui.qa.answerLang = el.dataset.lang; D.save(); D.render(); D.toast('回答语言已切换为 ' + D.langName(el.dataset.lang)); });
  D.on('qa.setAnswerLang', function (el) { D.S.ui.qa.answerLang = el.value; D.save(); D.render(); D.toast('已指定回答语言：' + D.langName(el.value)); });
  D.on('qa.quick', function (el) { D.setDraft('qa.input', el.dataset.q); D.render(); setTimeout(function () { var t = document.querySelector('[data-bind="qa.input"]'); if (t) t.focus(); }, 30); });
  D.on('qa.clearInput', function () { D.clearDraft('qa.input'); D.render(); });
  D.on('qa.send', function () {
    var q = (D.draft('qa.input') || '').trim();
    if (!q) { D.toast('请先输入问题，或点击上方快捷提问', 'warn'); return; }
    var s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId);
    if (!s) { D.handlers['qa.new'](); s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId); }
    var lang = D.S.ui.qa.answerLang || D.S.ui.qa.lang || 'zh';
    var ans = D.mockAnswer(q, lang);
    s.messages.push({ role: 'user', text: q, time: D.now().slice(11), lang: lang });
    s.messages.push({ role: 'ai', text: ans.text, time: D.now().slice(11), refs: ans.refs, lang: ans.lang, mock: true, zhNote: D.S.ui.qa.showZh ? ans.zhNote : '' });
    if (s.messages.length === 2) { s.title = q.slice(0, 18) + (q.length > 18 ? '…' : ''); s.type = /SOP|流程|升级/.test(q) ? '企业 SOP' : (lang !== 'zh' ? '多语言问答' : '产品知识'); }
    s.lang = lang; s.updated = D.now();
    D.clearDraft('qa.input');
    D.addRecord({ module: 'qa', type: '知识问答', title: s.title, productId: /全能套装|combo|creator|续航手柄/i.test(q) ? 'p2' : /增广镜|wide.?angle|光学/i.test(q) ? 'p5' : /mic\s*2|发射器|transmitter/i.test(q) ? 'p3' : /pocket|osmo|op3|电池|4k|激活|存储/i.test(q) ? 'p1' : 'ALL', status: '已完成', summary: '模型回答 · 引用 ' + ans.refs.length + ' 份知识资料 · 回答语言 ' + D.langName(lang), ctx: { module: 'qa', sub: '知识问答', sessionId: s.id } });
    D.save(); D.render();
    setTimeout(function () { var c = document.getElementById('qa-chat'); if (c) c.scrollTop = c.scrollHeight; }, 30);
    D.toast('已生成模型回答并关联 ' + ans.refs.length + ' 份知识资料', 'ai');
  });
  D.on('qa.regenerate', function (el) {
    var s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId); if (!s) return;
    var idx = parseInt(el.dataset.idx, 10), m = s.messages[idx]; if (!m || m.role !== 'ai') return;
    var q = '';
    for (var i = idx - 1; i >= 0; i--) if (s.messages[i].role === 'user') { q = s.messages[i].text; break; }
    var lang = D.S.ui.qa.answerLang || m.lang || 'zh';
    var ans = D.mockAnswer(q, lang);
    m.text = ans.text + '\n\n【本次为重新生成】以上为同一问题的另一种表述，仍基于相同知识切片，未调用真实模型。';
    m.refs = ans.refs; m.regen = (m.regen || 1) + 1; m.time = D.now().slice(11);
    s.updated = D.now(); D.save(); D.render(); D.toast('已重新生成模型回答（第 ' + m.regen + ' 次）', 'ai');
  });
  D.on('qa.copy', function (el) {
    var s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId); if (!s) return;
    var m = s.messages[parseInt(el.dataset.idx, 10)]; if (!m) return;
    var text = m.text;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
      else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); }
      D.toast('回答已复制到剪贴板', 'success');
    } catch (e) { D.toast('复制失败，请手动选择文本', 'error'); }
  });
  D.on('qa.gotoRef', function (el) {
    var n = parseInt(el.dataset.n, 10);
    var card = document.getElementById('ref-card-' + n);
    if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.classList.add('flash'); setTimeout(function () { card.classList.remove('flash'); }, 1400); }
    else D.toast('该引用编号暂无对应资料', 'warn');
  });
  D.on('qa.toggleZh', function (el) {
    var s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId); if (!s) return;
    var m = s.messages[parseInt(el.dataset.idx, 10)]; if (!m || m.role !== 'ai') return;
    if (!m.zhNote) { m.zhNote = '中文意思对照：' + m.text.replace(/\[\d+\]/g, '').replace(/\n/g, ' ').slice(0, 120) + '…（由模型生成，供运营核对语义）'; }
    else if (m.__hideZh) { delete m.__hideZh; } else { m.__hideZh = true; }
    D.save(); D.render();
  });
  D.on('qa.toggleZhGlobal', function () { D.S.ui.qa.showZh = !D.S.ui.qa.showZh; D.save(); D.render(); D.toast('中文对照已' + (D.S.ui.qa.showZh ? '开启' : '关闭')); });
  D.on('qa.saveRecord', function (el) {
    var s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId); if (!s) return;
    var m = s.messages[parseInt(el.dataset.idx, 10)];
    D.addRecord({ module: 'qa', type: '知识问答', title: s.title + ' · 回答摘录', productId: 'ALL', status: '已完成', summary: '人工收藏的回答 · 引用 ' + ((m && m.refs || []).length) + ' 份资料', ctx: { module: 'qa', sub: '知识问答', sessionId: s.id } });
    D.toast('已存入「我的工作记录」', 'success');
  });
  D.on('qa.delete', function (el, ev, payload) {
    var id = payload && payload.id ? payload.id : el.dataset.id;
    D.S.qaSessions = D.S.qaSessions.filter(function (s) { return s.id !== id; });
    if (D.S.ui.qa.sessionId === id) D.S.ui.qa.sessionId = (D.S.qaSessions[0] || {}).id || '';
    D.save(); D.closeModal(); D.render(); D.toast('会话已删除', 'success');
  });
  D.on('qa.gotoKnowledge', function () { D.go('knowledge', '全部资料'); });
  D.on('qa.askProduct', function (el) {
    var p = D.product(el.dataset.id);
    D.setDraft('qa.input', p.name + '（' + p.sku + '）的核心参数与保修期是多少？多语言 Listing 需要保持哪些数值一致？');
    D.S.ui.sub.qa = '知识问答'; D.save(); D.render();
  });
  D.on('qa.langCase', function (el) {
    var l = el.dataset.lang;
    var map = { ja: 'q2', en: 'q3', de: 'q5', fr: 'q3' };
    D.S.ui.qa.sessionId = map[l] || 'q1'; D.S.ui.qa.answerLang = l; D.S.ui.qa.lang = l;
    D.S.ui.sub.qa = '多语言问答'; D.save(); D.render();
    D.toast('已打开' + D.langName(l) + '案例，可查看中文意思对照');
  });

  /* ==================== 客服与售后 ==================== */
  function ticketList() {
    var ui = D.S.ui.service;
    var q = (ui.q || '').toLowerCase();
    var arr = D.S.tickets.filter(function (t) {
      if (ui.status !== '全部' && t.status !== ui.status) return false;
      if (q && (t.code + t.customer + t.sku + t.type).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    return arr.map(function (t) {
      return '<div class="list-item ' + (t.id === ui.ticketId ? 'active' : '') + '" data-action="service.open" data-id="' + t.id + '">' +
        '<div class="li-top"><div class="li-title mono">' + E(t.code) + '</div>' + D.statusTag(t.status) + '</div>' +
        '<div class="li-desc">' + E(t.customer) + ' · ' + E(t.type) + '</div>' +
        '<div class="li-meta">' + D.tag(t.country, 'blue') + '<span class="mono">' + E(t.sku) + '</span><span>' + E(t.created.slice(5)) + '</span></div>' +
        (t.priority === '紧急' ? '<div class="mt6">' + D.tag('紧急 · 三级升级', 'red') + '</div>' : '') + '</div>';
    }).join('') || D.empty('没有匹配的工单', '调整搜索词或状态筛选', 'inbox');
  }
  function serviceWorkspace() {
    var ui = D.S.ui.service;
    var t = D.ticket(ui.ticketId) || D.S.tickets[0];
    if (!t) return D.empty('暂无工单', '点击「新建工单」创建', 'inbox');
    D.S.ui.service.ticketId = t.id;
    var p = D.product(t.productId);
    var msgs = t.messages.map(function (m) {
      var isC = m.from === 'customer';
      var zh = m.zh ? '<div class="tiny faint mt6" style="border-top:1px dashed var(--line);padding-top:5px">中文意思：' + E(m.zh) + '</div>' : '';
      var mock = m.mock ? ' ' + D.realTag('AI 草稿') : '';
      var bg = isC ? 'linear-gradient(135deg,#22d3ee,#0e7490)' : m.from === 'ai' ? 'linear-gradient(135deg,#a78bfa,#6d28d9)' : 'linear-gradient(135deg,#94a3b8,#475569)';
      return '<div class="msg ' + (isC ? '' : 'user') + '" style="' + (isC ? '' : 'flex-direction:row') + '">' +
        '<span class="msg-avatar" style="border-radius:8px;background:' + bg + '">' + (isC ? '客' : m.from === 'ai' ? 'AI' : '服') + '</span>' +
        '<div class="msg-body"><div class="bubble" style="background:' + (isC ? '#fff' : m.from === 'ai' ? '#f5f3ff' : '#eff6ff') + ';color:var(--ink-700);border:1px solid var(--line);border-radius:11px">' + E(m.text) + zh + '</div>' +
        '<div class="msg-meta"><span>' + E(m.time) + '</span>' + (m.lang ? D.tag(D.langName(m.lang)) : '') + mock + '</div></div></div>';
    }).join('');

    var flow = D.S.troubleshooting.find(function (f) { return f.docId === t.refs[0]; }) || D.S.troubleshooting[0];
    var policy = D.S.policies.find(function (x) { return x.country === t.country; }) || D.S.policies[1];
    var draftKey = 'service.draft.' + t.id;
    var draftText = D.draft(draftKey, t.draft || '');

    return '<div class="split c3-wide workspace-height">' +
      '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('inbox') + '客户问题列表</div><button class="btn btn-xs btn-primary" data-action="service.new">' + D.icon('plus', 11) + '新建</button></div>' +
      '<div style="padding:9px 10px;border-bottom:1px solid var(--line-soft)" class="flex col g6">' +
      '<input class="input" style="height:30px;min-height:30px" placeholder="搜索客户编号 / SKU…" value="' + E(D.S.ui.service.q || '') + '" data-bind="service.q" data-enter="1" data-action="service.search"/>' +
      '<select class="select" style="height:30px;min-height:30px" data-action="service.statusFilter" data-change="1">' + ['全部'].concat(window.SERVICE_STATUS).map(function (s) { return '<option value="' + s + '"' + (D.S.ui.service.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="pane-scroll">' + ticketList() + '</div><div class="pane-foot"><span class="tiny faint">共 ' + D.S.tickets.length + ' 个工单 · 6 种处理状态</span></div></div>' +

      '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('message') + E(t.code) + '<span class="panel-sub">' + E(t.customer) + ' · ' + E(t.channel) + '</span></div>' +
      '<div class="panel-actions">' + D.tag(t.priority === '紧急' ? '紧急' : t.priority, t.priority === '紧急' ? 'red' : '') +
      '<select class="select" style="width:124px;height:28px;min-height:28px;padding:3px 25px 3px 8px;font-size:11.5px" data-action="service.setStatus" data-change="1">' +
      window.SERVICE_STATUS.map(function (s) { return '<option value="' + s + '"' + (t.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="chat" id="service-chat" style="gap:13px">' + msgs + '</div>' +
      '<div class="composer" style="padding:11px 13px">' +
      '<div class="flex between center mb8"><div class="flex g8 center"><span class="section-title" style="font-size:12px">' + D.icon('sparkles', 14) + 'AI 回复草稿</span>' + D.realTag('模型生成 · 需人工确认') + '</div>' +
      '<div class="flex g6"><button class="btn btn-xs" data-action="service.regenDraft">' + D.icon('refresh', 11) + '重新生成</button>' +
      '<button class="btn btn-xs" data-action="service.showZh">' + D.icon('language', 11) + '中文对照</button></div></div>' +
      '<div class="editor-box"><div class="editor-bar"><span>目标语言：' + D.langName(t.draftLang || 'en') + ' · 面向客户，请勿夹入中文</span><span>' + draftText.length + ' 字符</span></div>' +
      '<textarea class="textarea" data-bind="' + draftKey + '" placeholder="AI 回复草稿将显示在这里，可直接人工修改…">' + E(draftText) + '</textarea></div>' +
      '<div class="flex between center mt8 wrap g8"><div class="tiny faint">' + D.icon('info', 12) + ' 保存后写入工单草稿；「发送给客户」仅改变界面状态，不会真实外发。</div>' +
      '<div class="flex g6"><button class="btn btn-sm" data-action="service.addCustomer">' + D.icon('message', 12) + '记录客户追问</button>' +
      '<button class="btn btn-sm" data-action="service.saveDraft">' + D.icon('save', 12) + '保存回复</button>' +
      '<button class="btn btn-sm btn-primary" data-action="service.sendDraft">' + D.icon('send', 12) + '标记已发送（状态变更）</button></div></div></div></div>' +

      '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('book-open') + '业务知识上下文</div>' + D.tag(t.country, 'blue') + '</div>' +
      '<div class="pane-body pane-scroll">' +
      '<div class="section-title tiny mb8">产品信息</div>' +
      '<div class="ref-card"><div class="ref-head"><div class="ref-name">' + E(p ? p.name : '—') + '</div></div>' +
      '<div class="ref-meta mt6">' + D.tag(t.sku, 'plain mono') + D.tag(p ? p.cat : '') + D.tag(t.country) + '</div>' +
      '<div class="mt8 tiny muted truncate-3">' + E(p ? p.descZh : '') + '</div>' +
      '<button class="btn btn-xs mt8" data-action="product.open" data-id="' + t.productId + '">查看产品档案 ' + D.icon('arrow-right', 10) + '</button></div>' +

      '<div class="section-title tiny mt16 mb8">故障排查流程</div>' +
      '<div class="ref-card"><div class="ref-head"><div class="ref-name">' + E(flow.name) + '</div>' + D.tag(flow.rate, 'green') + '</div>' +
      '<div class="steps mt6">' + flow.steps.slice(0, 4).map(function (s, i) { return '<div class="step"><span class="step-num">' + (i + 1) + '</span><div class="step-body">' + E(s) + '</div></div>'; }).join('') + '</div>' +
      '<button class="btn btn-xs mt8" data-action="service.flow" data-id="' + flow.id + '">完整流程 ' + D.icon('arrow-right', 10) + '</button></div>' +

      '<div class="section-title tiny mt16 mb8">售后政策（' + E(t.country) + '）</div>' +
      '<div class="ref-card"><div class="ref-name">' + E(policy.title) + '</div><ul class="mt8">' + policy.points.map(function (x) { return '<li class="tiny muted" style="padding:3px 0 3px 12px;position:relative"><span style="position:absolute;left:0;color:var(--blue-500)">·</span>' + E(x) + '</li>'; }).join('') + '</ul>' +
      '<button class="btn btn-xs mt8" data-action="knowledge.open" data-id="' + policy.docId + '">查看政策原文</button></div>' +

      '<div class="section-title tiny mt16 mb8">相关知识引用</div>' + D.refCards(t.refs.slice(0, 3)) +

      '<div class="section-title tiny mt16 mb8">AI 处理建议</div>' +
      '<div class="callout ai">' + D.icon('lightbulb', 14) + '<div>' + E(t.suggestion) + '<div class="mt6">' + D.realTag('建议来自知识库与 SOP') + '</div></div></div>' +

      '<div class="section-title tiny mt16 mb8">工单时间线</div><div class="timeline">' + t.timeline.map(function (x) { return '<div class="tl-item"><span class="tl-dot"></span><div class="tl-body">' + E(x.text) + '</div><div class="tl-time">' + E(x.time) + '</div></div>'; }).join('') + '</div>' +
      '</div></div></div>';
  }

  function serviceTable() {
    var rows = D.S.tickets.map(function (t) {
      return '<tr class="clickable" data-action="service.open" data-id="' + t.id + '"><td><span class="primary mono">' + E(t.code) + '</span></td>' +
        '<td>' + E(t.customer) + '<div class="sub">' + E(t.channel) + '</div></td><td>' + D.tag(t.country, 'blue') + '</td><td class="mono tiny">' + E(t.sku) + '</td>' +
        '<td>' + E(t.type) + '</td><td>' + D.statusTag(t.status) + '</td><td>' + (t.priority === '紧急' ? D.tag('紧急', 'red') : D.tag(t.priority)) + '</td>' +
        '<td class="tiny faint nowrap">' + E(t.created) + '</td></tr>';
    }).join('');
    return '<div class="filter-bar"><input class="input search" placeholder="搜索客户编号 / SKU…" value="' + E(D.S.ui.service.q || '') + '" data-bind="service.q"/>' +
      '<select class="select" data-action="service.statusFilter" data-change="1">' + ['全部'].concat(window.SERVICE_STATUS).map(function (s) { return '<option value="' + s + '"' + (D.S.ui.service.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-sm" data-action="service.search">' + D.icon('search', 13) + '搜索</button><span class="spacer"></span><button class="btn btn-sm btn-primary" data-action="service.new">' + D.icon('plus', 13) + '新建工单</button></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('inbox') + '客户问题管理</div><div class="panel-actions"><span class="tiny faint">点击任意行进入客服对话工作区</span></div></div>' + D.tbl(['客户编号', '客户 / 渠道', '国家', 'SKU', '问题类型', '处理状态', '优先级', '创建时间'], rows) + '</div>' +
      '<div class="grid-3 mt14">' + window.SERVICE_STATUS.map(function (s) {
        var n = D.S.tickets.filter(function (t) { return t.status === s; }).length;
        return '<div class="card" style="padding:11px"><div class="flex between center"><span class="tiny muted">' + s + '</span>' + D.statusTag(s) + '</div><div class="kpi-val" style="font-size:21px;margin-top:6px">' + n + '<small>单</small></div></div>';
      }).join('') + '</div>';
  }

  function serviceFlows() {
    var cur = D.S.ui.service.flowId || 'f1';
    var f = D.byId(D.S.troubleshooting, cur) || D.S.troubleshooting[0];
    return '<div class="split left-narrow"><div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('git-branch') + '排查流程库</div>' + D.tag(D.S.troubleshooting.length + ' 套', 'blue') + '</div>' +
      '<div class="pane-body flush">' + D.S.troubleshooting.map(function (x) {
        return '<div class="list-item ' + (x.id === f.id ? 'active' : '') + '" data-action="service.flow" data-id="' + x.id + '"><div class="li-top"><div class="li-title">' + E(x.name) + '</div>' + D.tag(x.rate, 'green') + '</div><div class="li-meta mono">' + E(x.docId) + ' · ' + D.productName(x.productId) + '</div></div>';
      }).join('') + '</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('clipboard') + E(f.name) + ' <span class="panel-sub">依据知识文档 ' + E(f.docId) + '</span></div><div class="panel-actions"><button class="btn btn-xs" data-action="knowledge.open" data-id="' + f.docId + '">查看原文 ' + D.icon('arrow-right', 10) + '</button></div></div>' +
      '<div class="panel-body"><div class="callout info mb14">' + D.icon('info', 14) + '<div>客服需按顺序执行并留存每一步记录；全部失败后才可出具 RMA。该流程同时被 AI 知识问答与客服右侧「业务知识上下文」引用。</div></div>' +
      '<div class="steps">' + f.steps.map(function (s, i) { return '<div class="step"><span class="step-num">' + (i + 1) + '</span><div class="step-body"><b>步骤 ' + (i + 1) + '</b> · ' + E(s) + '</div></div>'; }).join('') + '</div>' +
      '<div class="mt16">' + D.sectionHead('关联工单', '<span class="tiny faint">点击可进入对话工作区</span>') +
      D.S.tickets.filter(function (t) { return t.refs.indexOf(f.docId) >= 0; }).map(function (t) {
        return '<div class="list-item" data-action="service.open" data-id="' + t.id + '"><div class="li-top"><div class="li-title mono">' + E(t.code) + '</div>' + D.statusTag(t.status) + '</div><div class="li-meta">' + E(t.customer) + ' · ' + E(t.type) + '</div></div>';
      }).join('') + '</div></div></div></div>';
  }

  function servicePolicies() {
    return '<div class="notice-strip">' + D.icon('globe', 15) + '<div>售后政策按站点分别维护，客服工作区右侧会根据工单国家自动引用对应政策；下列卡片与知识库文档一一对应。</div></div>' +
      '<div class="grid-3">' + D.S.policies.map(function (p) {
        return '<div class="card"><div class="flex between center mb10"><div class="flex g8 center">' + D.tag(p.country, 'blue') + '<span class="strong small">' + E(p.title) + '</span></div>' + D.icon('book-open', 15) + '</div>' +
          '<ul>' + p.points.map(function (x) { return '<li class="tiny muted" style="padding:4px 0 4px 13px;position:relative"><span style="position:absolute;left:0;color:var(--blue-500)">·</span>' + E(x) + '</li>'; }).join('') + '</ul>' +
          '<div class="flex between center mt12"><span class="tiny faint mono">' + E(p.docId) + '</span><button class="btn btn-xs" data-action="knowledge.open" data-id="' + p.docId + '">查看文档</button></div></div>';
      }).join('') + '</div>';
  }

  function serviceDrafts() {
    var rows = D.S.tickets.filter(function (t) { return t.draft; }).map(function (t) {
      return '<tr><td><span class="primary mono">' + E(t.code) + '</span></td><td>' + E(t.customer) + '</td><td>' + D.tag(D.langName(t.draftLang), 'blue') + '</td>' +
        '<td class="tiny muted" style="max-width:320px"><div class="truncate-2">' + E(t.draft.slice(0, 90)) + '</div></td><td>' + D.statusTag(t.status) + '</td>' +
        '<td class="text-right"><div class="tbl-actions"><button class="btn btn-xs" data-action="service.open" data-id="' + t.id + '">编辑</button>' +
        '<button class="btn btn-xs" data-action="service.showZh" data-id="' + t.id + '">中文对照</button>' +
        '<button class="btn btn-xs btn-danger" data-action="service.clearDraft" data-id="' + t.id + '">清空</button></div></td></tr>';
    }).join('');
    return '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('clipboard') + '回复草稿管理</div><div class="panel-actions">' + D.realTag('草稿由模型生成') + '</div></div>' +
      D.tbl(['工单编号', '客户', '草稿语言', '草稿内容', '工单状态', ''], rows) + '</div>' +
      '<div class="callout warn mt14">' + D.icon('alert', 14) + '<div>所有草稿均需人工确认后才可对外发送。平台当前不提供真实邮件 / 站内信投递能力，「发送」仅改变工单状态。</div></div>';
  }

  D.view('service', function () {
    var sub = D.S.ui.sub.service;
    var body = sub === '客户问题管理' ? serviceTable() : sub === '产品故障排查' ? serviceFlows() : sub === '售后政策查询' ? servicePolicies() : sub === '回复草稿管理' ? serviceDrafts() : serviceWorkspace();
    return D.pageHead('service', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="service.new">' + D.icon('plus', 14) + '新建工单</button>') +
      D.subtabs('service') +
      '<div class="mock-banner">' + D.icon('wand', 15) + '<div><b>企业版客服工作空间</b>：产品参数、FAQ 与保修政策来自 DJI 官方公开资料；客户消息、工单与订单号为演练业务数据。回复草稿由云端模型结合官方售后政策与排障知识生成，状态流转、草稿编辑、多轮追问与引用联动写入企业数据库。<b>尚未对接</b>：站内信 / 邮件真实投递。</div></div>' + body;
  });

  D.on('service.open', function (el) {
    D.S.ui.service.ticketId = el.dataset.id;
    D.S.ui.sub.service = '客服对话工作区';
    D.save(); D.render();
    setTimeout(function () { var c = document.getElementById('service-chat'); if (c) c.scrollTop = c.scrollHeight; }, 30);
  });
  D.on('service.search', function () { D.save(); D.render(); });
  D.on('service.statusFilter', function (el) { D.S.ui.service.status = el.value; D.save(); D.render(); });
  D.on('service.setStatus', function (el) {
    var t = D.ticket(D.S.ui.service.ticketId); if (!t) return;
    t.status = el.value;
    t.timeline.push({ time: D.shortNow(), text: '状态变更为「' + el.value + '」（操作人：' + D.S.settings.profile.name + '）' });
    D.addRecord({ module: 'service', type: '客服处理', title: t.code + ' · 状态更新为' + el.value, productId: t.productId, country: t.country, status: el.value, summary: '工单状态流转 · ' + t.customer + ' · ' + t.type, ctx: { module: 'service', sub: '客服对话工作区', ticketId: t.id } });
    D.save(); D.render(); D.toast('工单状态已更新为「' + el.value + '」', 'success');
  });
  D.on('service.saveDraft', function () {
    var t = D.ticket(D.S.ui.service.ticketId); if (!t) return;
    var key = 'service.draft.' + t.id;
    var v = D.draft(key, t.draft);
    t.draft = v; D.clearDraft(key);
    t.timeline.push({ time: D.shortNow(), text: '人工修改并保存 ' + D.langName(t.draftLang) + ' 回复草稿' });
    D.addRecord({ module: 'service', type: '客服处理', title: t.code + ' · ' + D.langName(t.draftLang) + '回复草稿已保存', productId: t.productId, country: t.country, status: '待人工确认', summary: '人工编辑后的回复草稿，待确认后发送', ctx: { module: 'service', sub: '回复草稿管理', ticketId: t.id } });
    D.save(); D.render(); D.toast('回复草稿已保存到工单', 'success');
  });
  D.on('service.regenDraft', function () {
    var t = D.ticket(D.S.ui.service.ticketId); if (!t) return;
    var key = 'service.draft.' + t.id;
    var opener = { de: 'Vielen Dank für Ihre Nachricht. ', en: 'Thank you for reaching out to us. ', ja: 'お問い合わせいただきありがとうございます。', fr: 'Merci de nous avoir contactés. ' }[t.draftLang] || '';
    D.setDraft(key, opener + t.draft.replace(/^(Guten Tag[^\n]*|Hi [^\n]*|Bonjour[^\n]*|佐藤[^\n]*)\n+/, '') + '\n\n【重新生成说明】本次基于同一工单上下文重新组织草稿，由云端模型生成。');
    D.save(); D.render(); D.toast('已重新生成AI 草稿，请人工核对后保存', 'ai');
  });
  D.on('service.sendDraft', function () {
    var t = D.ticket(D.S.ui.service.ticketId); if (!t) return;
    var key = 'service.draft.' + t.id;
    var v = D.draft(key, t.draft || '').trim();
    if (!v) { D.toast('草稿为空，无法发送', 'warn'); return; }
    t.messages.push({ from: 'agent', text: v, time: D.shortNow(), lang: t.draftLang });
    t.status = '待客户反馈';
    t.timeline.push({ time: D.shortNow(), text: '标记回复已发送（仅界面状态变更，未对外投递）' });
    D.clearDraft(key);
    D.addRecord({ module: 'service', type: '客服处理', title: t.code + ' · 回复已发送（状态变更）', productId: t.productId, country: t.country, status: '待客户反馈', summary: '仅业务状态变更，邮件 / 站内信投递尚未对接', ctx: { module: 'service', sub: '客服对话工作区', ticketId: t.id } });
    D.save(); D.render(); D.toast('已标记已发送并更新为「待客户反馈」（未对外投递）', 'ai');
    setTimeout(function () { var c = document.getElementById('service-chat'); if (c) c.scrollTop = c.scrollHeight; }, 30);
  });
  var followUps = [
    { text: 'Danke, ich habe den Tank neu eingesetzt. Es kommt immer noch nichts.', zh: '谢谢，我重新装了水箱，还是不出液。', lang: 'de' },
    { text: 'I tried holding the Bluetooth button, but the light never flashes.', zh: '我试着长按蓝牙键了，但指示灯一直不闪。', lang: 'en' },
    { text: '空運転も試しましたが、やはり出ません。交換は可能ですか？', zh: '空循环也试过了，还是不出液，可以换新吗？', lang: 'ja' },
    { text: 'Merci, voici mon numéro de commande : FR-208-4410295.', zh: '谢谢，这是我的订单号：FR-208-4410295。', lang: 'fr' }
  ];
  D.on('service.addCustomer', function () {
    var t = D.ticket(D.S.ui.service.ticketId); if (!t) return;
    var f = followUps.find(function (x) { return x.lang === t.draftLang; }) || followUps[1];
    t.messages.push({ from: 'customer', text: f.text, zh: f.zh, lang: f.lang, time: D.shortNow() });
    t.timeline.push({ time: D.shortNow(), text: '客户追加追问（示例）' });
    D.save(); D.render(); D.toast('已追加一轮客户追问，可继续修改草稿回复', 'success');
    setTimeout(function () { var c = document.getElementById('service-chat'); if (c) c.scrollTop = c.scrollHeight; }, 30);
  });
  D.on('service.showZh', function () {
    var t = D.ticket(D.S.ui.service.ticketId); if (!t) return;
    D.modal({
      title: '中文意思对照 · ' + t.code, size: 'wide',
      sub: '面向客户的外语内容不含中文；下方中文仅提供给运营核对语义。',
      body: '<div class="diff"><div class="diff-col"><div class="diff-col-head"><span>目标语言正文（' + D.langName(t.draftLang) + '）</span>' + D.realTag('AI 草稿') + '</div><div class="diff-col-body">' + E(D.draft('service.draft.' + t.id, t.draft || '')) + '</div></div>' +
        '<div class="diff-col"><div class="diff-col-head"><span>中文意思对照</span></div><div class="diff-col-body">' + E(t.draftZh || '暂无中文对照') + '</div></div></div>',
      foot: '<button class="btn btn-primary" data-action="modal.close">关闭</button>'
    });
  });
  D.on('service.flow', function (el) { D.S.ui.service.flowId = el.dataset.id; D.S.ui.sub.service = '产品故障排查'; D.save(); D.render(); });
  D.on('service.clearDraft', function (el, ev, payload) {
    var id = payload && payload.id ? payload.id : el.dataset.id;
    var t = D.ticket(id); if (!t) return;
    t.draft = ''; D.clearDraft('service.draft.' + id); D.save(); D.closeModal(); D.render(); D.toast('草稿已清空', 'success');
  });
  D.on('service.new', function () {
    D.modal({
      title: '新建客服工单', sub: '创建后可在对话工作区继续处理',
      body: '<form id="modal-form" class="form-grid g2">' +
        '<div class="field"><label class="field-label">客户名称</label><input class="input" name="customer" value="L. Fischer" required></div>' +
        '<div class="field"><label class="field-label">国家 / 站点</label><select class="select" name="country">' + ['DE', 'US', 'JP', 'FR', 'UK'].map(function (c) { return '<option value="' + c + '">' + c + ' · ' + D.countryName(c) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">产品 SKU</label><select class="select" name="productId">' + D.productOptions('p1') + '</select></div>' +
        '<div class="field"><label class="field-label">问题类型</label><select class="select" name="type"><option>激活失败 · DJI Mimo 连不上</option><option>存储咨询 · 提示无存储</option><option>功能咨询 · 找不到 4K/120fps</option><option>素材咨询 · 视频被自动拆分</option><option>保修咨询 · 配件期限</option></select></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">客户问题（原文）</label><textarea class="textarea" name="question" placeholder="可粘贴外语原文…">Guten Tag, mein Gerät funktioniert nicht mehr. Können Sie helfen?</textarea></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">中文意思（供运营核对）</label><input class="input" name="zh" value="您好，我的设备无法正常工作，可以帮忙吗？"></div>' +
        '</form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="service.new.submit">创建工单</button>'
    });
  });
  D.on('service.new.submit', function (el, ev, form) {
    var p = D.product(form.productId) || D.S.products[0];
    var c = form.country, lang = (window.COUNTRIES[c] || {}).lang || 'en';
    var t = {
      id: D.uid('t'), code: 'C-2026-' + Date.now().toString().slice(-6), customer: form.customer || '新客户', country: c,
      channel: '手动创建', productId: p.id, sku: p.sku, type: form.type, status: '待处理', priority: '中',
      created: D.now(), owner: '未分配', orderNo: '—', suggestion: '新工单：请先从知识库检索对应排障流程与售后政策，再生成回复草稿。',
      refs: p.id === 'p1' ? ['d8', 'd10', 'd2'] : ['d1'],
      messages: [{ from: 'customer', text: form.question || '（未填写）', zh: form.zh || '', lang: lang, time: D.now().slice(11) }],
      draft: '', draftLang: lang, draftZh: '',
      timeline: [{ time: D.shortNow(), text: '工单由 ' + D.S.settings.profile.name + ' 手动创建' }]
    };
    D.S.tickets.unshift(t);
    D.S.ui.service.ticketId = t.id; D.S.ui.service.status = '全部'; D.S.ui.sub.service = '客服对话工作区';
    D.addRecord({ module: 'service', type: '客服处理', title: t.code + ' · 新建工单', productId: p.id, country: c, status: '待处理', summary: '手动创建客户问题工单', ctx: { module: 'service', sub: '客服对话工作区', ticketId: t.id } });
    D.closeModal(); D.save(); D.render(); D.toast('工单已创建并进入对话工作区', 'success');
  });
})();
