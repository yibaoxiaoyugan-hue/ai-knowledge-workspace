/* ============================================================
   LUMORA AI Workspace — 状态层 / 持久化 / 遗留模型生成器
   企业版已由 cloud.js 接管：真实模型调用、云数据库同步、认证与审计。
   本文件保留的 mock* 函数仅为早期形态验证阶段遗留，当前生成入口不再调用它们。
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'lumora_ai_workspace_demo_v1';
  var D = window.D = window.D || {};
  D.handlers = {};
  D.views = {};
  D.on = function (name, fn) { D.handlers[name] = fn; };
  D.view = function (name, fn) { D.views[name] = fn; };

  /* ---------- 工具 ---------- */
  D.esc = function (s) {
    if (s === undefined || s === null) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  D.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  D.uid = function (p) { return (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  D.pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  D.now = function () {
    var d = new Date();
    return d.getFullYear() + '-' + D.pad(d.getMonth() + 1) + '-' + D.pad(d.getDate()) + ' ' + D.pad(d.getHours()) + ':' + D.pad(d.getMinutes());
  };
  D.shortNow = function () { var d = new Date(); return D.pad(d.getMonth() + 1) + '-' + D.pad(d.getDate()) + ' ' + D.pad(d.getHours()) + ':' + D.pad(d.getMinutes()); };
  D.langName = function (l) { return (window.LANGS || {})[l] || l; };
  D.countryName = function (c) { return c === 'ALL' ? '全站点' : ((window.COUNTRIES[c] || {}).name || c); };
  D.flag = function (c) { return '<span class="tag plain mono">' + D.esc(c) + '</span>'; };
  D.byId = function (arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; };
  D.product = function (id) { return D.byId(D.S.products, id); };
  D.doc = function (id) { return D.byId(D.S.docs, id); };
  D.ticket = function (id) { return D.byId(D.S.tickets, id); };
  D.version = function (id) { return D.byId(D.S.listingVersions, id); };
  D.campaign = function (id) { return D.byId(D.S.campaigns, id); };
  D.influencer = function (id) { return D.byId(D.S.influencers, id); };
  D.record = function (id) { return D.byId(D.S.records, id); };
  D.productName = function (id) { var p = D.product(id); return p ? p.name : '全产品'; };
  D.skuOf = function (id) { var p = D.product(id); return p ? p.sku : 'ALL'; };

  /* ---------- 默认 UI 状态 ---------- */
  function defaultUI() {
    return {
      module: 'dashboard',
      sub: {
        qa: '知识问答', service: '客服对话工作区', listing: 'Listing 内容生成', social: '营销活动管理',
        influencer: '红人档案', knowledge: '全部资料', records: '全部工作记录', quality: 'Badcase 记录', settings: '个人设置'
      },
      qa: { sessionId: 'q1', lang: 'zh', search: '', showZh: true },
      service: { ticketId: 't1', status: '全部', q: '' },
      listing: { productId: 'p1', country: 'US', tab: 'title', versionId: 'lv1', compareId: '', filterProduct: 'all', detailId: '' },
      social: { campaignId: 'c1', lang: 'en' },
      influencer: { influencerId: 'i1', lang: 'de', q: '' },
      knowledge: { docId: 'd1', q: '', type: '全部资料', upload: null },
      records: { module: 'all', product: 'all', time: 'all', q: '', starOnly: false, detailId: '' },
      quality: { q: '', testQuery: '', testResult: null },
      settings: { sub: '个人设置' },
      drafts: {},
      modal: null,
      modalData: {},
      popover: null,
      globalSearch: '',
      searchResults: null,
      toastSeq: 0
    };
  }

  /* ---------- 加载 / 保存 ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && obj.products && obj.docs && obj.ui) return obj;
      }
    } catch (e) { /* file:// 或隐私模式下 localStorage 不可用，退化为内存状态 */ }
    var seed = D.clone(window.SEED);
    seed.ui = defaultUI();
    return seed;
  }
  D.S = load();
  D.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(D.S)); } catch (e) { /* 内存态继续可用 */ }
  };
  D.reset = function () {
    try { localStorage.removeItem(KEY); } catch (e) { }
    D.S = D.clone(window.SEED);
    D.S.ui = defaultUI();
    D.save();
  };
  D.defaultUI = defaultUI;

  /* ---------- UI 状态 / 草稿 ---------- */
  D.setUI = function (path, value) {
    var parts = path.split('.'), cur = D.S.ui;
    for (var i = 0; i < parts.length - 1; i++) { if (!cur[parts[i]]) cur[parts[i]] = {}; cur = cur[parts[i]]; }
    cur[parts[parts.length - 1]] = value;
    D.save();
  };
  D.getUI = function (path, fallback) {
    var parts = path.split('.'), cur = D.S.ui;
    for (var i = 0; i < parts.length; i++) { if (cur == null) return fallback; cur = cur[parts[i]]; }
    return cur === undefined ? fallback : cur;
  };
  D.draft = function (key, fallback) {
    var v = D.S.ui.drafts[key];
    return v === undefined ? (fallback === undefined ? '' : fallback) : v;
  };
  D.setDraft = function (key, value) { D.S.ui.drafts[key] = value; D.save(); };
  D.clearDraft = function (key) { delete D.S.ui.drafts[key]; D.save(); };

  /* ---------- 业务写入 ---------- */
  D.addRecord = function (r) {
    var rec = {
      id: D.uid('r'), module: r.module || 'qa', type: r.type || '工作记录',
      title: r.title || '未命名记录', productId: r.productId || 'ALL', sku: r.sku || D.skuOf(r.productId),
      country: r.country || 'ALL', time: D.now(), status: r.status || '已完成', star: false,
      author: r.author || D.S.settings.profile.name, summary: r.summary || '',
      ctx: r.ctx || { module: r.module || 'dashboard' }
    };
    D.S.records.unshift(rec);
    D.save();
    return rec;
  };
  D.logActivity = function (text, type) {
    D.S.activities.unshift({ id: D.uid('a'), text: text, time: D.now(), type: type || '' });
    if (D.S.activities.length > 30) D.S.activities.length = 30;
    D.save();
  };

  /* ---------- 兼容存根：企业版不再使用模拟生成 ---------------------------------
     旧 Demo 阶段这里曾有一整套基于虚构 SKU 与虚构参数的模板生成器。企业版已把
     全部生成入口替换为 js/cloud.js 的 D.ai.* 与 D.retrieve()，知识库也已换成
     DJI 官方公开资料。为避免任何调用路径重新产出「编造的产品参数」，这里只保留
     同名兼容函数：不生成业务内容，只返回明确的停用提示或空结构。
     ------------------------------------------------------------------------- */
  var DISABLED = '（该模拟入口已停用：企业版统一使用云端模型 + 真实知识检索，不会生成未经事实源核对的内容）';
  D.mockAnswer = function (question, lang) {
    return { text: DISABLED, refs: [], lang: lang || 'zh', zhNote: '', mock: false };
  };
  D.mockListing = function () {
    return { title: '', bullets: [], description: '', aplus: '', note: DISABLED };
  };
  D.mockSocial = function () { return { text: '', zh: '', note: DISABLED }; };
  D.mockOutreach = function () { return { text: '', zh: '', note: DISABLED }; };
  D.mockRetrieve = function (query) {
    // 检索测试若走到这里，委托到真实检索，绝不返回伪造分数
    return (typeof D.retrieve === 'function')
      ? D.retrieve(query, 4).map(function (h) {
          var d = D.doc(h.docId) || { title: h.docTitle, sku: h.sku, type: h.type };
          return { doc: d, slice: { id: h.sliceId, text: h.text }, score: h.score };
        })
      : [];
  };
  D.mockParse = function (file) {
    // 文件解析统一走 js/cloud.js 的 D.uploadKnowledge / D.ai.parseDoc
    return { name: (file && file.name) || '未命名文件', size: (file && file.size) || 0,
      mime: (file && file.type) || '未知类型', lang: 'zh', country: 'ALL', sku: 'ALL',
      type: '产品知识', mock: false, date: D.now(), slices: [], note: DISABLED };
  };

})();
