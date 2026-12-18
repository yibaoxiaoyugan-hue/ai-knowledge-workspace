/* ============================================================
   views-manage.js — 企业知识库 / 我的工作记录 / 质量与知识优化 / 系统设置
   ============================================================ */
(function () {
  'use strict';
  var D = window.D, E = D.esc;
  var KB_TYPES = ['产品知识', '产品参数', '说明书', 'FAQ', '故障排查', '售后政策', '品牌资料', '商务合作', '企业 SOP'];

  /* ==================== 企业知识库 ==================== */
  function kbCategoryTree() {
    var cur = D.S.ui.knowledge.type || '全部资料';
    var items = [['全部资料', D.S.docs.length, 'layers']].concat(KB_TYPES.map(function (t) {
      return [t, D.S.docs.filter(function (d) { return d.type === t; }).length, 'folder'];
    }));
    return '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('book') + '知识分类</div>' + D.tag(D.S.docs.length + ' 份', 'blue') + '</div>' +
      '<div class="pane-body flush" style="padding:8px 0">' + items.map(function (x) {
        return '<div class="list-item ' + (cur === x[0] ? 'active' : '') + '" style="padding:8px 13px" data-action="kb.cat" data-cat="' + E(x[0]) + '">' +
          '<div class="li-top"><div class="flex g8 center"><span style="color:var(--blue-600)">' + D.icon(x[2], 13) + '</span><span class="li-title" style="font-weight:550">' + E(x[0]) + '</span></div><span class="tiny faint">' + x[1] + '</span></div></div>';
      }).join('') + '</div>' +
      '<div class="pane-body" style="border-top:1px solid var(--line-soft)"><div class="section-title tiny mb8">资料状态</div>' +
      ['已生效', '待审核', '草稿'].map(function (s) {
        var n = D.S.docs.filter(function (d) { return d.status === s; }).length;
        return '<div class="mini-stat"><span>' + s + '</span><b>' + n + ' 份</b></div>';
      }).join('') +
      '<div class="callout info mt12" style="font-size:11px;padding:9px">' + D.icon('info', 13) + '<div>知识切片共 <b>' + D.S.docs.reduce(function (a, d) { return a + d.slices.length; }, 0) + '</b> 条，被问答、客服、Listing 审核与红人邀约共同引用。</div></div></div></div>';
  }
  function kbTable() {
    var u = D.S.ui.knowledge, q = (u.q || '').toLowerCase();
    var sub = D.S.ui.sub.knowledge;
    var type = (sub && sub !== '全部资料' && KB_TYPES.indexOf(sub) >= 0) ? sub : (u.type || '全部资料');
    var arr = D.S.docs.filter(function (d) {
      if (type !== '全部资料' && d.type !== type) return false;
      if (q && (d.title + d.sku + d.owner + d.type).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var rows = arr.map(function (d) {
      return '<tr class="clickable ' + (d.id === u.docId ? 'active' : '') + '" data-action="kb.open" data-id="' + d.id + '"><td><div class="flex g8 center">' +
        '<span style="color:var(--blue-600)">' + D.icon('file-text', 14) + '</span><div><span class="primary">' + E(d.title) + '</span><div class="sub">' + E(d.size) + ' · ' + E(d.version) + '</div></div></div></td>' +
        '<td>' + E(D.productName(d.productId)) + '</td><td class="mono tiny">' + E(d.sku) + '</td><td>' + D.tag(d.country, 'blue') + '</td><td>' + D.langName(d.lang) + '</td>' +
        '<td>' + D.tag(d.type, 'violet') + '</td><td>' + D.statusTag(d.status) + '</td><td class="tiny faint nowrap">' + E(d.updated) + '</td>' +
        '<td class="text-right"><div class="tbl-actions"><button class="btn btn-xs" data-action="kb.edit" data-id="' + d.id + '">' + D.icon('edit', 11) + '</button>' +
        '<button class="btn btn-xs btn-danger" data-action="kb.delete" data-id="' + d.id + '">' + D.icon('trash', 11) + '</button></div></td></tr>';
    }).join('');
    return '<div class="filter-bar"><input class="input search" placeholder="搜索文件名称 / SKU / 维护人…" value="' + E(u.q || '') + '" data-bind="knowledge.q" data-action="kb.search" data-enter="1"/>' +
      '<button class="btn btn-sm" data-action="kb.search">' + D.icon('search', 13) + '搜索</button>' +
      '<select class="select" data-action="kb.statusFilter" data-change="1"><option value="全部">全部状态</option><option value="已生效">已生效</option><option value="待审核">待审核</option><option value="草稿">草稿</option></select>' +
      '<span class="spacer"></span><span class="tiny faint">共 ' + arr.length + ' 份资料</span>' +
      '<button class="btn btn-sm btn-primary" data-action="kb.upload">' + D.icon('upload', 13) + '上传资料</button>' +
      '<input type="file" id="kb-file" class="hidden" data-action="kb.file" data-change="1" accept=".pdf,.doc,.docx,.txt,.md,.xlsx"/></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('folder') + E(type) + ' <span class="panel-sub">点击资料查看文档内容、知识切片与适用业务</span></div>' +
      '<div class="panel-actions">' + D.realTag('知识切片 · 参与检索') + '</div></div>' + D.tbl(['文件名称', '所属产品', 'SKU', '国家', '语言', '知识分类', '状态', '更新时间', ''], rows, { compact: true }) + '</div>';
  }
  function kbDetail() {
    var d = D.doc(D.S.ui.knowledge.docId) || D.S.docs[0];
    if (!d) return '';
    D.S.ui.knowledge.docId = d.id;
    return '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('file-text') + '资料详情 · ' + E(d.title) + '</div>' +
      '<div class="panel-actions">' + D.statusTag(d.status) + '<button class="btn btn-xs" data-action="kb.edit" data-id="' + d.id + '">' + D.icon('edit', 11) + '编辑</button>' +
      '<button class="btn btn-xs btn-danger" data-action="kb.delete" data-id="' + d.id + '">' + D.icon('trash', 11) + '删除</button>' +
      '<button class="btn btn-xs" data-action="kb.related" data-id="' + d.id + '">查看被引用情况</button></div></div>' +
      '<div class="panel-body"><div class="split c2"><div>' +
      '<div class="section-title tiny mb8">文件基本信息</div>' +
      D.kv([['文件名称', E(d.title)], ['知识分类', D.tag(d.type, 'violet')], ['所属产品', E(D.productName(d.productId))], ['SKU', '<span class="mono">' + E(d.sku) + '</span>'], ['国家 / 语言', D.countryName(d.country) + ' / ' + D.langName(d.lang)], ['版本 / 大小', E(d.version + ' · ' + d.size)], ['维护人', E(d.owner)], ['更新时间', E(d.updated)], ['处理状态', D.statusTag(d.status)]]) +
      '<div class="section-title tiny mt16 mb8">文档内容</div>' +
      '<div class="callout" style="font-size:11.8px;white-space:pre-wrap;line-height:1.8">' + E(d.content) + '</div>' +
      '<div class="section-title tiny mt16 mb8">适用业务</div><div class="chips">' + d.roles.map(function (r) { return D.tag(r, 'blue'); }).join('') + '</div>' +
      '<div class="section-title tiny mt16 mb8">关联产品</div>' + (d.productId === 'ALL' ? '<span class="tiny faint">全产品线通用资料</span>' : '<div class="flex g8 center">' + D.avatar(D.skuOf(d.productId).slice(4), (D.product(d.productId) || {}).color || 'av-blue', 'sm') + '<button class="btn btn-xs" data-action="product.open" data-id="' + d.productId + '">' + E(D.productName(d.productId)) + ' →</button></div>') +
      '</div><div><div class="section-title tiny mb8">知识切片（' + d.slices.length + ' 条）<span class="section-sub">由模型生成，点击可查看全文</span></div>' +
      d.slices.map(function (s) {
        return '<div class="slice" data-action="kb.slice" data-doc="' + d.id + '" data-slice="' + s.id + '" style="cursor:pointer"><div class="slice-head"><span class="mono">' + E(s.id) + ' · ' + s.tokens + ' tokens</span><span class="link tiny">查看全文 →</span></div><div class="slice-body">' + E(s.text) + '</div></div>';
      }).join('') +
      '<div class="callout ai mt10">' + D.icon('wand', 13) + '<div>切片由模型按文档正文生成并参与 BM25-lite 检索；向量化、动态召回与重排序尚未接入。</div></div>' +
      '</div></div></div></div>';
  }
  D.view('knowledge', function () {
    return D.pageHead('knowledge', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="kb.upload">' + D.icon('upload', 14) + '上传资料</button>') +
      D.subtabs('knowledge') +
      '<div class="mock-banner">' + D.icon('wand', 15) + '<div><b>企业版知识管理</b>：文本类文件读取正文后由模型生成知识切片并参与检索；文档、切片、状态与工作记录写入企业数据库。<b>未启用</b>：原件云存储（需账号会话）；<b>尚未接入</b>：PDF / DOCX 二进制解析、OCR 与向量检索。</div></div>' +
      '<div class="split left-narrow">' + kbCategoryTree() + '<div style="min-width:0">' + kbTable() + kbDetail() + '</div></div>';
  });
  D.on('kb.cat', function (el) { D.S.ui.knowledge.type = el.dataset.cat; D.S.ui.sub.knowledge = el.dataset.cat; D.save(); D.render(); });
  D.on('kb.search', function () { D.save(); D.render(); });
  D.on('kb.statusFilter', function (el) { D.S.ui.knowledge.statusFilter = el.value; D.save(); D.render(); });
  D.on('kb.open', function (el) { D.S.ui.knowledge.docId = el.dataset.id; D.save(); D.render(); setTimeout(function () { var p = document.querySelectorAll('.panel'); if (p.length) p[p.length - 1].scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30); });
  D.on('kb.upload', function () { var f = document.getElementById('kb-file'); if (f) f.click(); });
  D.on('kb.file', function (el) {
    var f = el.files && el.files[0];
    if (!f) return;
    var parsed = D.mockParse(f);
    D.S.ui.knowledge.upload = parsed; D.save();
    D.modal({
      title: '上传资料 · 解析与切片预览', size: 'wide',
      sub: '文本类文件抽取正文后由模型生成知识切片；PDF / DOCX 二进制解析尚未接入。',
      body: '<div class="mock-banner">' + D.icon('alert', 15) + '<div><b>文件解析说明</b>：文本类文件已在浏览器读取正文，下方切片由模型按正文生成；正文与切片写入企业云数据库。当前共享工作区未启用原件云存储（需账号会话），PDF / DOCX 等二进制文件需人工补充正文。</div></div>' +
        '<div class="file-row">' + D.icon('file-text', 18) + '<div class="grow"><div class="strong small">' + E(parsed.name) + '</div><div class="tiny faint">' + (parsed.size / 1024).toFixed(1) + ' KB · ' + E(parsed.mime || '未知类型') + ' · 上传于 ' + E(parsed.date) + '</div></div>' + D.realTag('文件解析') + '</div>' +
        '<div class="form-grid g4 mt14">' + D.kv([['识别语言', D.langName(parsed.lang)], ['推断站点', parsed.country], ['关联 SKU', '<span class="mono">' + E(parsed.sku) + '</span>'], ['知识分类', D.tag(parsed.type, 'blue')]]) + '</div>' +
        '<div class="section-title tiny mt16 mb8">知识切片预览 · 参与检索（' + parsed.slices.length + ' 条）</div>' +
        parsed.slices.map(function (s) { return '<div class="slice"><div class="slice-head"><span class="mono">' + E(s.id) + ' · ' + s.tokens + ' tokens</span></div><div class="slice-body">' + E(s.text) + '</div></div>'; }).join('') +
        '<div class="callout warn mt10">' + D.icon('alert', 13) + '<div>确认加入后，将以<b>草稿</b>状态写入知识库，需人工复核参数与分类后才可标记为「已生效」。</div></div>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="kb.parse.submit">确认加入知识库</button>'
    });
    el.value = '';
  });
  D.on('kb.parse.submit', function () {
    var p = D.S.ui.knowledge.upload; if (!p) { D.closeModal(); return; }
    var doc = {
      id: D.uid('d'), title: p.name.replace(/\.[^.]+$/, ''), type: p.type,
      productId: (D.S.products.find(function (x) { return x.sku === p.sku; }) || {}).id || 'ALL',
      sku: p.sku, country: p.country, lang: p.lang, updated: D.now(), status: '草稿',
      owner: D.S.settings.profile.name, size: (p.size / 1024).toFixed(1) + ' KB', version: 'v1.0',
      content: '【待补充正文】该文件暂未抽取到正文，请人工录入产品事实后再由模型生成知识切片：\n\n· 识别语言：' + D.langName(p.lang) + '\n· 推断站点：' + p.country + '\n· 关联 SKU：' + p.sku + '\n· 建议分类：' + p.type,
      slices: p.slices.map(function (s) { return { id: s.id, text: s.text, tokens: s.tokens }; }),
      roles: ['客服', 'Listing 编辑', '本地化组']
    };
    D.S.docs.unshift(doc);
    D.S.ui.knowledge.docId = doc.id; D.S.ui.knowledge.type = '全部资料'; D.S.ui.knowledge.upload = null;
    D.logActivity('上传了 <b>' + E(doc.title) + '</b> 并生成 ' + doc.slices.length + ' 个知识切片（草稿）', 'v');
    D.addRecord({ module: 'knowledge', type: '知识维护', title: doc.title + ' · 上传并生成切片', productId: doc.productId, country: doc.country, status: '草稿', summary: '上传文件后生成文件解析结果与知识切片，待人工复核', ctx: { module: 'knowledge', sub: '全部资料', docId: doc.id } });
    D.closeModal(); D.save(); D.render(); D.toast('资料已以「草稿」状态加入知识库（文件解析）', 'ai');
  });
  D.on('kb.edit', function (el) {
    var d = D.doc(el.dataset.id); if (!d) return;
    D.modal({
      title: '编辑知识资料', size: 'wide',
      body: '<form id="modal-form" class="form-grid g2">' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">文件名称</label><input class="input" name="title" value="' + E(d.title) + '" required></div>' +
        '<div class="field"><label class="field-label">知识分类</label><select class="select" name="type">' + KB_TYPES.map(function (t) { return '<option' + (d.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">关联产品</label><select class="select" name="productId"><option value="ALL"' + (d.productId === 'ALL' ? ' selected' : '') + '>全产品线</option>' + D.productOptions(d.productId) + '</select></div>' +
        '<div class="field"><label class="field-label">国家 / 站点</label><select class="select" name="country">' + D.countryOptions(d.country, true) + '</select></div>' +
        '<div class="field"><label class="field-label">语言</label><select class="select" name="lang">' + Object.keys(window.LANGS).map(function (l) { return '<option value="' + l + '"' + (d.lang === l ? ' selected' : '') + '>' + D.langName(l) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">处理状态</label><select class="select" name="status">' + ['草稿', '待审核', '已生效'].map(function (s) { return '<option' + (d.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">维护人</label><input class="input" name="owner" value="' + E(d.owner) + '"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">文档内容</label><textarea class="textarea" style="min-height:130px" name="content">' + E(d.content) + '</textarea></div>' +
        '</form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="kb.edit.submit" data-id="' + d.id + '">保存修改</button>'
    });
  });
  D.on('kb.edit.submit', function (el, ev, form) {
    var d = D.doc(el.dataset.id); if (!d) return;
    d.title = form.title; d.type = form.type; d.productId = form.productId; d.sku = form.productId === 'ALL' ? 'ALL' : D.skuOf(form.productId);
    d.country = form.country; d.lang = form.lang; d.status = form.status; d.owner = form.owner; d.content = form.content; d.updated = D.now();
    D.logActivity('更新了 <b>' + E(d.title) + '</b>（' + E(d.status) + '）', 'g');
    D.addRecord({ module: 'knowledge', type: '知识维护', title: d.title + ' · 资料已编辑', productId: d.productId, country: d.country, status: d.status, summary: '人工编辑文档基本信息与内容', ctx: { module: 'knowledge', sub: d.type, docId: d.id } });
    D.closeModal(); D.save(); D.render(); D.toast('资料已更新并写入工作记录', 'success');
  });
  D.on('kb.delete', function (el) {
    var d = D.doc(el.dataset.id); if (!d) return;
    D.confirm('删除知识资料', '将删除《' + E(d.title) + '》及其 ' + d.slices.length + ' 条知识切片。此操作不可撤销，并会写入审计日志。', 'kb.delete.yes', { id: d.id });
  });
  D.on('kb.delete.yes', function (el, ev, payload) {
    var d = D.doc(payload.id); if (!d) { D.closeModal(); return; }
    D.S.docs = D.S.docs.filter(function (x) { return x.id !== d.id; });
    D.S.ui.knowledge.docId = (D.S.docs[0] || {}).id || '';
    D.closeModal(); D.save(); D.render(); D.toast('资料已删除', 'success');
  });
  D.on('kb.slice', function (el) {
    var d = D.doc(el.dataset.doc), s = (d.slices || []).find(function (x) { return x.id === el.dataset.slice; });
    if (!s) return;
    D.modal({
      title: '知识切片 · ' + s.id, size: 'wide', sub: '来源：' + E(d.title) + ' · ' + E(d.sku),
      body: '<div class="callout ai mb12">' + D.icon('wand', 14) + '<div>切片文本来自企业知识库并参与检索；Embedding 与向量数据库尚未接入。</div></div>' +
        '<div class="slice" style="cursor:default"><div class="slice-head"><span class="mono">' + E(s.id) + ' · ' + s.tokens + ' tokens</span>' + D.tag(d.type, 'blue') + '</div><div class="slice-body" style="font-size:12.5px">' + E(s.text) + '</div></div>' +
        '<div class="section-title tiny mt16 mb8">来源文档信息</div>' + D.kv([['文件名称', E(d.title)], ['SKU', E(d.sku)], ['国家 / 语言', D.countryName(d.country) + ' / ' + D.langName(d.lang)], ['状态', D.statusTag(d.status)], ['更新时间', E(d.updated)]]),
      foot: '<button class="btn" data-action="modal.close">关闭</button><button class="btn btn-primary" data-action="kb.open" data-id="' + d.id + '">查看完整文档</button>'
    });
  });
  D.on('kb.related', function (el) {
    var d = D.doc(el.dataset.id); if (!d) return;
    var qa = D.S.qaSessions.filter(function (s) { return s.messages.some(function (m) { return (m.refs || []).indexOf(d.id) >= 0; }); });
    var tickets = D.S.tickets.filter(function (t) { return t.refs.indexOf(d.id) >= 0; });
    var records = D.S.records.filter(function (r) { return r.ctx && (r.ctx.docId === d.id || r.summary.indexOf(d.title) >= 0); });
    D.modal({
      title: '知识资料被引用情况 · ' + d.title, size: 'wide',
      sub: '同一份知识资料被多个业务模块复用，体现统一知识体系。',
      body: '<div class="grid-3 mb14">' + [['知识问答会话', qa.length, 'sparkles'], ['客服工单', tickets.length, 'headset'], ['工作记录', records.length, 'history']].map(function (x) {
        return '<div class="card" style="padding:12px"><div class="flex g8 center"><span style="color:var(--blue-600)">' + D.icon(x[2], 15) + '</span><span class="tiny muted">' + x[0] + '</span></div><div class="kpi-val" style="font-size:22px;margin-top:6px">' + x[1] + '</div></div>';
      }).join('') + '</div>' +
        D.sectionHead('引用该资料的知识问答', '') + (qa.length ? qa.map(function (s) { return '<div class="list-item"><div class="li-title">' + E(s.title) + '</div><div class="li-meta">' + E(s.updated) + ' · ' + E(s.type) + '</div></div>'; }).join('') : D.empty('暂无问答引用')) +
        D.sectionHead('引用该资料的客服工单', '') + (tickets.length ? tickets.map(function (t) { return '<div class="list-item" data-action="service.open" data-id="' + t.id + '"><div class="li-title mono">' + E(t.code) + '</div><div class="li-meta">' + E(t.customer) + ' · ' + E(t.type) + ' · ' + E(t.status) + '</div></div>'; }).join('') : D.empty('暂无工单引用')),
      foot: '<button class="btn btn-primary" data-action="modal.close">关闭</button>'
    });
  });

  /* ==================== 我的工作记录 ==================== */
  function recFiltered() {
    var u = D.S.ui.records, sub = D.S.ui.sub.records;
    var moduleMap = { '知识问答记录': 'qa', '客服处理记录': 'service', 'Listing 内容记录': 'listing', '社媒内容记录': 'social', '红人合作记录': 'influencer' };
    var m = moduleMap[sub] || u.module || 'all';
    var q = (u.q || '').toLowerCase();
    var now = Date.now();
    return D.S.records.filter(function (r) {
      if (m !== 'all' && r.module !== m) return false;
      if (u.product !== 'all' && r.productId !== u.product) return false;
      if (u.starOnly && !r.star) return false;
      if (sub === '收藏内容' && !r.star) return false;
      if (q && (r.title + r.summary + r.sku + r.type).toLowerCase().indexOf(q) < 0) return false;
      if (u.time !== 'all') {
        var t = new Date(r.time.replace(/-/g, '/')).getTime();
        var days = parseInt(u.time, 10);
        if (now - t > days * 86400000) return false;
      }
      return true;
    });
  }
  function recTable() {
    var arr = recFiltered();
    var rows = arr.map(function (r) {
      return '<tr class="clickable" data-action="rec.open" data-id="' + r.id + '"><td><div class="flex g8 center">' +
        '<span style="color:var(--blue-600)">' + D.icon(window.MODULES[r.module] ? window.MODULES[r.module].icon : 'file', 14) + '</span>' +
        '<div style="min-width:0"><span class="primary">' + E(r.title) + '</span><div class="sub truncate-2" style="max-width:360px">' + E(r.summary) + '</div></div></div></td>' +
        '<td>' + D.tag(r.type, 'blue') + '</td><td>' + D.tag(window.MODULES[r.module] ? window.MODULES[r.module].title : r.module) + '</td>' +
        '<td class="mono tiny">' + E(r.sku) + '</td><td>' + D.tag(r.country) + '</td><td>' + D.statusTag(r.status) + '</td>' +
        '<td class="tiny faint nowrap">' + E(r.time) + '</td>' +
        '<td class="text-right"><div class="tbl-actions">' +
        '<button class="btn btn-xs btn-ghost" data-action="rec.star" data-id="' + r.id + '" title="收藏">' + (r.star ? '<span style="color:#d97706">' + D.icon('star', 13) + '</span>' : D.icon('star', 13)) + '</button>' +
        '<button class="btn btn-xs" data-action="rec.restore" data-id="' + r.id + '">' + D.icon('rotate', 11) + '恢复</button>' +
        '<button class="btn btn-xs" data-action="rec.edit" data-id="' + r.id + '">' + D.icon('edit', 11) + '</button>' +
        '<button class="btn btn-xs btn-danger" data-action="rec.delete" data-id="' + r.id + '">' + D.icon('trash', 11) + '</button></div></td></tr>';
    }).join('');
    return '<div class="filter-bar">' +
      '<input class="input search" placeholder="搜索标题 / 摘要 / SKU…" value="' + E(D.S.ui.records.q || '') + '" data-bind="records.q" data-action="rec.search" data-enter="1"/>' +
      '<select class="select" data-action="rec.filter" data-field="module" data-change="1">' + [['all', '全部模块'], ['qa', '知识问答'], ['service', '客服处理'], ['listing', 'Listing 内容'], ['social', '社媒内容'], ['influencer', '红人合作'], ['knowledge', '知识维护'], ['quality', '质量优化']].map(function (x) { return '<option value="' + x[0] + '"' + (D.S.ui.records.module === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<select class="select" data-action="rec.filter" data-field="product" data-change="1"><option value="all">全部产品</option>' + D.S.products.map(function (p) { return '<option value="' + p.id + '"' + (D.S.ui.records.product === p.id ? ' selected' : '') + '>' + E(p.name) + '</option>'; }).join('') + '</select>' +
      '<select class="select" data-action="rec.filter" data-field="time" data-change="1">' + [['all', '全部时间'], ['7', '近 7 天'], ['30', '近 30 天'], ['365', '近 1 年']].map(function (x) { return '<option value="' + x[0] + '"' + (D.S.ui.records.time === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-sm" data-action="rec.starFilter">' + D.icon('star', 12) + (D.S.ui.records.starOnly ? '仅收藏 ✓' : '仅收藏') + '</button>' +
      '<button class="btn btn-sm" data-action="rec.search">' + D.icon('search', 13) + '搜索</button><span class="spacer"></span>' +
      '<button class="btn btn-sm btn-primary" data-action="rec.new">' + D.icon('plus', 13) + '新增记录</button></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('history') + '工作记录 <span class="panel-sub">共 ' + arr.length + ' 条 · 来自 8 个业务模块</span></div>' +
      '<div class="panel-actions"><span class="tiny faint">' + D.S.records.filter(function (r) { return r.star; }).length + ' 条已收藏</span></div></div>' +
      D.tbl(['工作记录', '类型', '所属模块', 'SKU', '国家', '状态', '时间', ''], rows, { compact: true }) + '</div>';
  }
  D.view('records', function () {
    return D.pageHead('records', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="rec.new">' + D.icon('plus', 14) + '新增记录</button>') +
      D.subtabs('records') +
      '<div class="mock-banner">' + D.icon('history', 15) + '<div><b>统一工作记录</b>：汇总各业务模块产生的操作结果，支持筛选、搜索、收藏、编辑、删除与<b>恢复历史工作上下文</b>（跳回原模块并还原选中项）。记录写入企业云数据库，团队成员共享。</div></div>' + recTable();
  });
  D.on('rec.filter', function (el) {
    D.S.ui.records[el.dataset.field] = el.value;
    if (el.dataset.field === 'module') D.S.ui.sub.records = '全部工作记录';
    D.save(); D.render();
  });
  D.on('rec.search', function () { D.save(); D.render(); });
  D.on('rec.starFilter', function () { D.S.ui.records.starOnly = !D.S.ui.records.starOnly; D.save(); D.render(); });
  D.on('rec.star', function (el) {
    var r = D.record(el.dataset.id); if (!r) return;
    r.star = !r.star; D.save(); D.render(); D.toast(r.star ? '已加入收藏' : '已取消收藏');
  });
  D.on('rec.open', function (el) {
    var r = D.record(el.dataset.id); if (!r) return;
    D.modal({
      title: r.title, size: 'wide', sub: r.type + ' · ' + (window.MODULES[r.module] ? window.MODULES[r.module].title : r.module) + ' · ' + r.time,
      body: '<div class="grid-2 mb14">' + D.kv([['所属模块', D.tag(window.MODULES[r.module] ? window.MODULES[r.module].title : r.module, 'blue')], ['关联产品', E(D.productName(r.productId))], ['SKU', '<span class="mono">' + E(r.sku) + '</span>'], ['国家 / 站点', D.countryName(r.country)], ['状态', D.statusTag(r.status)], ['操作人', E(r.author)], ['收藏', r.star ? D.tag('已收藏', 'amber') : D.tag('未收藏')]]) +
        '<div><div class="section-title tiny mb8">工作上下文（可恢复）</div><div class="callout info" style="font-size:11.5px">' + D.icon('rotate', 13) + '<div>点击「恢复工作上下文」将跳转回 <b>' + E(window.MODULES[(r.ctx || {}).module] ? window.MODULES[r.ctx.module].title : '工作台') + '</b>' + ((r.ctx || {}).sub ? ' · ' + E(r.ctx.sub) : '') + '，并还原当时的产品 / 工单 / 版本 / 会话选中项。</div></div>' +
        '<pre class="mono tiny mt10" style="background:var(--surface-2);padding:10px;border-radius:8px;white-space:pre-wrap">' + E(JSON.stringify(r.ctx || {}, null, 2)) + '</pre></div></div>' +
        '<div class="section-title tiny mb8">记录摘要</div><div class="callout" style="font-size:12px">' + E(r.summary) + '</div>',
      foot: '<button class="btn" data-action="rec.edit" data-id="' + r.id + '">' + D.icon('edit', 12) + '编辑</button><button class="btn btn-danger" data-action="rec.delete" data-id="' + r.id + '">删除</button><span class="spacer"></span><button class="btn btn-primary" data-action="rec.restore" data-id="' + r.id + '">' + D.icon('rotate', 12) + '恢复工作上下文</button>'
    });
  });
  D.on('rec.restore', function (el, ev, payload) {
    var r = D.record((payload && payload.id) || el.dataset.id); if (!r) return;
    var ctx = r.ctx || {}, patch = {};
    ['productId', 'versionId', 'ticketId', 'sessionId', 'campaignId', 'influencerId', 'docId', 'flowId'].forEach(function (k) { if (ctx[k]) patch[k] = ctx[k]; });
    D.closeModal();
    D.go(ctx.module || 'dashboard', ctx.sub, patch);
    D.toast('已恢复历史工作上下文：' + (window.MODULES[ctx.module] ? window.MODULES[ctx.module].title : '工作台'), 'success');
  });
  D.on('rec.new', function () {
    D.modal({
      title: '新增工作记录',
      body: '<form id="modal-form" class="form-grid g2">' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">记录标题</label><input class="input" name="title" value="Osmo Pocket 3 客服话术整理" required></div>' +
        '<div class="field"><label class="field-label">所属模块</label><select class="select" name="module">' + ['qa', 'service', 'listing', 'social', 'influencer', 'knowledge', 'quality'].map(function (m) { return '<option value="' + m + '">' + window.MODULES[m].title + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">关联产品</label><select class="select" name="productId"><option value="ALL">全产品线</option>' + D.S.products.map(function (p) { return '<option value="' + p.id + '">' + E(p.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">国家 / 站点</label><select class="select" name="country">' + D.countryOptions('ALL', true) + '</select></div>' +
        '<div class="field"><label class="field-label">状态</label><select class="select" name="status"><option>草稿</option><option>待审核</option><option>已完成</option></select></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">记录摘要</label><textarea class="textarea" name="summary">手动新增的工作记录，用于补充人工工作痕迹。</textarea></div>' +
        '</form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="rec.new.submit">保存记录</button>'
    });
  });
  D.on('rec.new.submit', function (el, ev, form) {
    D.addRecord({ module: form.module, type: '手动记录', title: form.title, productId: form.productId, country: form.country, status: form.status, summary: form.summary, ctx: { module: form.module, sub: window.MODULES[form.module].tabs[0] || '' } });
    D.closeModal(); D.render(); D.toast('工作记录已新增', 'success');
  });
  D.on('rec.edit', function (el) {
    var r = D.record(el.dataset.id); if (!r) return;
    D.modal({
      title: '编辑工作记录',
      body: '<form id="modal-form" class="form-grid g2"><div class="field" style="grid-column:1/-1"><label class="field-label">记录标题</label><input class="input" name="title" value="' + E(r.title) + '" required></div>' +
        '<div class="field"><label class="field-label">状态</label><select class="select" name="status">' + ['草稿', '待审核', '已完成', '待人工确认', '已发送', '需修改'].map(function (s) { return '<option' + (r.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">国家 / 站点</label><select class="select" name="country">' + D.countryOptions(r.country, true) + '</select></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">记录摘要</label><textarea class="textarea" name="summary">' + E(r.summary) + '</textarea></div></form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="rec.edit.submit" data-id="' + r.id + '">保存修改</button>'
    });
  });
  D.on('rec.edit.submit', function (el, ev, form) {
    var r = D.record(el.dataset.id); if (!r) return;
    r.title = form.title; r.status = form.status; r.country = form.country; r.summary = form.summary;
    D.closeModal(); D.save(); D.render(); D.toast('工作记录已更新', 'success');
  });
  D.on('rec.delete', function (el) {
    var r = D.record(el.dataset.id); if (!r) return;
    D.confirm('删除工作记录', '将删除「' + E(r.title) + '」。该记录保存的工作上下文也会一并移除。', 'rec.delete.yes', { id: r.id });
  });
  D.on('rec.delete.yes', function (el, ev, payload) {
    D.S.records = D.S.records.filter(function (x) { return x.id !== payload.id; });
    D.closeModal(); D.save(); D.render(); D.toast('工作记录已删除', 'success');
  });

  /* ==================== 质量与知识优化 ==================== */
  function badcaseView() {
    var rows = D.S.badcases.map(function (b) {
      return '<tr><td><span class="primary">' + E(b.title) + '</span><div class="sub truncate-2" style="max-width:340px">' + E(b.detail) + '</div></td>' +
        '<td>' + D.tag(b.module, 'blue') + '</td><td class="mono tiny">' + E(b.sku) + '</td><td>' + D.tag(b.country) + '</td><td>' + D.tag(b.type, 'amber') + '</td>' +
        '<td>' + D.statusTag(b.status) + '</td><td class="tiny faint">' + E(b.found) + '</td>' +
        '<td class="text-right"><select class="select" style="width:100px;height:26px;min-height:26px;padding:2px 22px 2px 6px;font-size:11px" data-action="qa.badcase.status" data-id="' + b.id + '" data-change="1">' + ['待确认', '处理中', '已修复'].map(function (s) { return '<option' + (b.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td></tr>';
    }).join('');
    return '<div class="filter-bar"><span class="spacer"></span><button class="btn btn-sm btn-primary" data-action="qa.badcase.new">' + D.icon('plus', 13) + '登记 Badcase</button></div>' +
      '<div class="grid-3 mb14">' + [['待确认', 'amber'], ['处理中', 'blue'], ['已修复', 'green']].map(function (x) {
        return '<div class="card" style="padding:12px"><div class="flex between center"><span class="tiny muted">' + x[0] + '</span>' + D.tag(x[0], x[1]) + '</div><div class="kpi-val" style="font-size:22px;margin-top:6px">' + D.S.badcases.filter(function (b) { return b.status === x[0]; }).length + '<small>条</small></div></div>';
      }).join('') + '</div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('alert') + 'Badcase 记录 <span class="panel-sub">问题 → 归因 → 修复措施 → 对应 Prompt / 知识补充</span></div></div>' +
      D.tbl(['问题描述', '模块', 'SKU', '国家', '问题类型', '处理状态', '发现日期', '状态流转'], rows) + '</div>' +
      '<div class="callout info mt14">' + D.icon('lightbulb', 14) + '<div>每条 Badcase 都对应具体修复动作（补充知识切片或调整 Prompt），可点击「已修复」类记录查看修复措施。<button class="btn btn-xs btn-ghost" data-action="qa.badcase.fixList">查看修复措施汇总 →</button></div></div>';
  }
  function gapView() {
    return '<div class="filter-bar"><span class="spacer"></span><button class="btn btn-sm btn-primary" data-action="qa.gap.new">' + D.icon('plus', 13) + '提交知识缺失反馈</button></div>' +
      '<div class="notice-strip">' + D.icon('info', 15) + '<div>知识缺失来自检索未命中与人工反馈，补充后会回流到企业知识库并更新切片，形成闭环。</div></div>' +
      '<div class="grid-2">' + D.S.gaps.map(function (g) {
        return '<div class="card"><div class="flex between center mb8"><span class="strong small">' + E(g.question) + '</span>' + D.statusTag(g.status) + '</div>' +
          '<div class="tiny muted">提交人 ' + E(g.submitter) + ' · ' + E(g.date) + ' · 累计检索未命中 <b>' + g.count + '</b> 次 · 模块 ' + E(g.module) + '</div>' +
          '<div class="callout info mt10" style="font-size:11.5px;padding:8px 10px">' + D.icon('clipboard', 13) + '<div><b>补充计划</b>：' + E(g.plan) + '</div></div>' +
          '<div class="flex g6 mt10"><button class="btn btn-xs" data-action="qa.gap.status" data-id="' + g.id + '">' + (g.status === '已补充' ? '标记待补充' : '标记已补充') + '</button>' +
          '<button class="btn btn-xs" data-action="nav" data-module="knowledge">' + D.icon('arrow-right', 10) + '前往知识库补充</button></div></div>';
      }).join('') + '</div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('rotate') + '知识回流闭环</div></div><div class="panel-body"><div class="status-flow">' +
      ['用户提问 / 客服工单', '检索未命中', '登记知识缺失', '产品部补充资料', '生成新切片', '更新 Prompt', '复测检索', '关闭闭环'].map(function (s, i) {
        return '<span class="sf ' + (i < 4 ? 'done' : '') + '">' + s + '</span>' + (i < 7 ? '<span class="faint tiny">→</span>' : '');
      }).join('') + '</div></div></div>';
  }
  function retrievalView() {
    var u = D.S.ui.quality;
    var result = u.testResult;
    var q = D.draft('quality.testQuery', u.testQuery || 'Osmo Pocket 3 电池容量和续航条件');
    var resultHtml = result ? '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('search') + '知识检索命中结果 <span class="panel-sub">查询：' + E(result.query) + '</span></div>' +
      '<div class="panel-actions">' + (result.hit ? D.tag('命中', 'green') : D.tag('未命中 / 需补充知识', 'red')) + D.realTag('BM25 相关度') + '</div></div>' +
      '<div class="panel-body">' + result.results.map(function (r, i) {
        return '<div class="slice"><div class="slice-head"><span class="mono">#' + (i + 1) + ' · ' + E(r.slice.id) + ' · ' + E(r.doc.title) + '</span>' +
          '<span class="score">相关度 ' + r.score.toFixed(2) + '</span></div><div class="slice-body">' + E(r.slice.text) + '</div>' +
          '<div class="ref-meta mt6">' + D.tag(r.doc.type, 'blue') + D.tag(r.doc.sku, 'plain mono') + '<span class="progress" style="width:120px"><i style="width:' + (r.score * 100) + '%"></i></span></div></div>';
      }).join('') +
      '<div class="flex between center mt10"><div class="tiny faint">检索基于企业知识库切片的 BM25-lite 打分；Embedding / 向量库 / 重排序尚未接入。</div>' +
      '<button class="btn btn-sm btn-primary" data-action="qa.retrieve.save">' + D.icon('save', 12) + '保存测试记录</button></div></div></div>' : '';
    return '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('search') + '知识检索测试</div>' + D.realTag('知识检索') + '</div>' +
      '<div class="panel-body"><div class="callout ai mb12">' + D.icon('wand', 14) + '<div>输入问题后对企业知识库全部切片执行 BM25-lite 打分，返回 Top-K 命中与相关度，用于验证「知识是否可被找到」。向量检索与重排序尚未接入。</div></div>' +
      '<div class="inline-fields"><div class="field grow"><label class="field-label">测试问题</label><input class="input" value="' + E(q) + '" data-bind="quality.testQuery" placeholder="例如：Osmo Pocket 3 电池容量 / 4K/120fps 为什么找不到"/></div>' +
      '<button class="btn btn-ai" data-action="qa.retrieve.run">' + D.icon('play', 13) + '运行知识检索</button></div>' +
      '<div class="chips mt10">' + ['Osmo Pocket 3 电池容量和续航条件', '4K/120fps 为什么找不到', '首次使用如何激活', '主机和增广镜保修期分别是多久'].map(function (x) { return '<span class="chip" data-action="qa.retrieve.quick" data-q="' + E(x) + '">' + E(x) + '</span>'; }).join('') + '</div></div></div>' + resultHtml +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('history') + '历史检索测试记录</div></div>' +
      D.tbl(['测试问题', 'Top1 命中', '相关度', '是否命中', '测试时间', '测试人'], D.S.retrievalTests.map(function (t) {
        return '<tr><td><span class="primary">' + E(t.query) + '</span></td><td class="tiny">' + E(t.top1) + '</td><td class="mono">' + t.score + '</td>' +
          '<td>' + (t.hit ? D.tag('命中', 'green') : D.tag('未命中', 'red')) + '</td><td class="tiny faint">' + E(t.date) + '</td><td>' + E(t.tester) + '</td></tr>';
      }).join('')) + '</div>';
  }
  function qualityCheckView() {
    return '<div class="notice-strip">' + D.icon('info', 15) + '<div>下列指标为<b>人工评估的示例数据</b>，非模型自动评测结果；自动评测集与量化服务尚未接入。</div></div>' +
      '<div class="grid-3">' + D.S.qualityChecks.map(function (c) {
        var pct = c.unit === '%' ? c.value : Math.max(6, 100 - c.value * 8);
        return '<div class="card"><div class="flex between center"><span class="tiny muted">' + E(c.item) + '</span>' + D.tag(c.trend, c.trend.indexOf('-') === 0 ? 'green' : 'green') + '</div>' +
          '<div class="kpi-val" style="font-size:25px;margin-top:8px">' + c.value + '<small>' + c.unit + '</small></div>' +
          '<div class="progress mt10 ' + (c.value < 60 ? 'a' : 'g') + '"><i style="width:' + pct + '%"></i></div>' +
          '<div class="tiny faint mt8">' + E(c.note) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('clipboard') + '人工抽检明细（示例）</div><div class="panel-actions"><button class="btn btn-xs" data-action="qa.check.detail">查看抽检规则</button></div></div>' +
      D.tbl(['抽检批次', '范围', '样本量', '引用完整', '语言正确', '事实一致', '结论'], [
        ['2026-W45', '知识问答 · EN/DE/JA/FR', '50 条', '47 条', '44 条', '49 条', D.tag('通过', 'green')],
        ['2026-W45', '客服草稿 · DE/JA/EN', '40 条', '38 条', '35 条', '39 条', D.tag('需改进', 'amber')],
        ['2026-W44', 'Listing · US/DE/JP', '30 条', '29 条', '27 条', '30 条', D.tag('通过', 'green')],
        ['2026-W44', '红人邀约 · DE/EN/JA', '20 条', '19 条', '18 条', '20 条', D.tag('通过', 'green')]
      ].map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('')) + '</div>';
  }
  function promptView() {
    var rows = D.S.prompts.map(function (p) {
      return '<tr><td><span class="primary">' + E(p.name) + '</span><div class="sub truncate-2" style="max-width:380px">' + E(p.content.slice(0, 88)) + '…</div></td>' +
        '<td>' + D.tag(p.module, 'blue') + '</td><td class="mono">' + E(p.version) + '</td><td>' + D.statusTag(p.status) + '</td>' +
        '<td>' + E(p.owner) + '</td><td class="tiny faint">' + E(p.updated) + '</td>' +
        '<td class="text-right"><div class="tbl-actions"><button class="btn btn-xs" data-action="qa.prompt.view" data-id="' + p.id + '">查看</button>' +
        '<button class="btn btn-xs" data-action="qa.prompt.edit" data-id="' + p.id + '">' + D.icon('edit', 11) + '</button>' +
        '<button class="btn btn-xs" data-action="qa.prompt.copy" data-id="' + p.id + '">' + D.icon('copy', 11) + '</button>' +
        '<button class="btn btn-xs" data-action="qa.prompt.toggle" data-id="' + p.id + '">' + (p.status === '已启用' ? '停用' : '启用') + '</button></div></td></tr>';
    }).join('');
    return '<div class="filter-bar"><span class="spacer"></span><button class="btn btn-sm btn-primary" data-action="qa.prompt.new">' + D.icon('plus', 13) + '新增 Prompt 模板</button></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('clipboard') + 'Prompt 版本管理</div><div class="panel-actions"><span class="tiny faint">模板直接驱动真实模型调用，停用后使用内置兜底</span></div></div>' +
      D.tbl(['模板名称', '适用模块', '版本', '状态', '维护人', '更新时间', ''], rows) + '</div>' +
      '<div class="callout ai mt14">' + D.icon('wand', 14) + '<div>Prompt 模板直接驱动真实模型调用，约束输出格式与合规要求（如禁用绝对化表述、必须附中文对照）；模型 Token 用量写入「审计与用量」。版本灰度发布尚未接入。</div></div>';
  }
  D.view('quality', function () {
    var sub = D.S.ui.sub.quality;
    var body = sub === '知识缺失反馈' ? gapView() : sub === '知识检索测试' ? retrievalView() : sub === 'AI 回答质量检查' ? qualityCheckView() : sub === 'Prompt 管理' ? promptView() : badcaseView();
    return D.pageHead('quality', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="qa.badcase.new">' + D.icon('plus', 14) + '登记问题</button>') +
      D.subtabs('quality') +
      '<div class="mock-banner">' + D.icon('wand', 15) + '<div><b>企业版质量治理</b>：Badcase 与知识缺失登记、状态流转、Prompt 版本编辑写入企业数据库；检索测试调用真实 BM25-lite 知识切片检索。<b>尚未接入</b>：自动评测集与量化指标服务，看板数值为人工评估示例。</div></div>' + body;
  });
  D.on('qa.badcase.status', function (el) {
    var b = D.byId(D.S.badcases, el.dataset.id); if (!b) return;
    b.status = el.value; D.save(); D.render(); D.toast('Badcase 状态已更新为「' + el.value + '」');
  });
  D.on('qa.badcase.new', function () {
    D.modal({
      title: '登记 Badcase',
      body: '<form id="modal-form" class="form-grid g2"><div class="field" style="grid-column:1/-1"><label class="field-label">问题描述</label><input class="input" name="title" value="法语回复中出现英语句式" required></div>' +
        '<div class="field"><label class="field-label">所属模块</label><select class="select" name="module"><option>客服与售后</option><option>AI 知识问答</option><option>Listing</option><option>社媒与私域</option><option>红人合作</option></select></div>' +
        '<div class="field"><label class="field-label">问题类型</label><select class="select" name="type"><option>语言不自然</option><option>中文残留</option><option>事实表述不精确</option><option>合规风险</option><option>流程遗漏</option></select></div>' +
        '<div class="field"><label class="field-label">关联 SKU</label><select class="select" name="sku"><option value="ALL">全产品</option>' + D.S.products.map(function (p) { return '<option value="' + p.sku + '">' + E(p.sku) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">国家</label><select class="select" name="country">' + D.countryOptions('ALL', true) + '</select></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">问题详情</label><textarea class="textarea" name="detail">母语审核发现目标语言内容混入其他语言表达，需补充样本并调整约束。</textarea></div></form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="qa.badcase.submit">登记</button>'
    });
  });
  D.on('qa.badcase.submit', function (el, ev, form) {
    D.S.badcases.unshift({ id: D.uid('b'), title: form.title, module: form.module, sku: form.sku, country: form.country, type: form.type, found: D.now().slice(0, 10), status: '待确认', detail: form.detail, fix: '待制定', owner: D.S.settings.profile.name });
    D.closeModal(); D.save(); D.render(); D.toast('Badcase 已登记', 'success');
  });
  D.on('qa.badcase.fixList', function () {
    D.modal({ title: 'Badcase 修复措施汇总', size: 'wide', body: D.S.badcases.map(function (b) { return '<div class="slice"><div class="slice-head"><span class="strong small">' + E(b.title) + '</span>' + D.statusTag(b.status) + '</div><div class="slice-body"><b>归因</b>：' + E(b.detail) + '<br><b>修复</b>：' + E(b.fix) + '</div></div>'; }).join(''), foot: '<button class="btn btn-primary" data-action="modal.close">关闭</button>' });
  });
  D.on('qa.gap.status', function (el) {
    var g = D.byId(D.S.gaps, el.dataset.id); if (!g) return;
    g.status = g.status === '已补充' ? '待补充' : '已补充'; D.save(); D.render(); D.toast('知识缺失状态已更新');
  });
  D.on('qa.gap.new', function () {
    D.modal({
      title: '提交知识缺失反馈',
      body: '<form id="modal-form" class="form-grid g2"><div class="field" style="grid-column:1/-1"><label class="field-label">未被回答的问题</label><input class="input" name="question" value="Osmo Pocket 3 是否具备官方标注的防水等级？" required></div>' +
        '<div class="field"><label class="field-label">来源模块</label><select class="select" name="module"><option>客服</option><option>知识问答</option><option>Listing</option><option>海外推广</option></select></div>' +
        '<div class="field"><label class="field-label">累计未命中次数</label><input class="input" type="number" name="count" value="3"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">建议补充计划</label><input class="input" name="plan" value="产品部确认电源规格后写入参数表并生成切片"></div></form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="qa.gap.submit">提交反馈</button>'
    });
  });
  D.on('qa.gap.submit', function (el, ev, form) {
    D.S.gaps.unshift({ id: D.uid('g'), question: form.question, module: form.module, count: parseInt(form.count || '1', 10), status: '待补充', submitter: D.S.settings.profile.name, date: D.now().slice(0, 10), plan: form.plan });
    D.closeModal(); D.save(); D.render(); D.toast('知识缺失反馈已提交', 'success');
  });
  D.on('qa.retrieve.run', function () {
    var q = (D.draft('quality.testQuery', '') || '').trim() || 'Osmo Pocket 3 电池容量和续航条件';
    D.S.ui.quality.testQuery = q;
    D.S.ui.quality.testResult = D.mockRetrieve(q);
    D.save(); D.render(); D.toast('已完成知识检索', 'ai');
  });
  D.on('qa.retrieve.quick', function (el) { D.setDraft('quality.testQuery', el.dataset.q); D.S.ui.quality.testQuery = el.dataset.q; D.S.ui.quality.testResult = D.mockRetrieve(el.dataset.q); D.save(); D.render(); });
  D.on('qa.retrieve.save', function () {
    var r = D.S.ui.quality.testResult; if (!r) return;
    D.S.retrievalTests.unshift({ id: D.uid('rt'), query: r.query, top1: r.results[0].slice.id + ' · ' + r.results[0].doc.title, score: +r.results[0].score.toFixed(2), hit: r.hit, date: D.now(), tester: D.S.settings.profile.name });
    D.addRecord({ module: 'quality', type: '检索测试', title: '知识检索测试：' + r.query, productId: 'ALL', country: 'ALL', status: r.hit ? '已完成' : '待补充', summary: 'BM25-lite 检索 Top1 相关度 ' + r.results[0].score.toFixed(2) + (r.hit ? '，命中' : '，未命中需补充知识'), ctx: { module: 'quality', sub: '知识检索测试' } });
    D.save(); D.render(); D.toast('测试记录已保存并写入工作记录', 'success');
  });
  D.on('qa.check.detail', function () {
    D.modal({ title: '人工抽检规则', size: 'wide', body: '<div class="callout info mb12">' + D.icon('info', 14) + '<div>以下为人工抽检规则，自动评测服务尚未接入。</div></div>' + D.S.qualityChecks.map(function (c) { return '<div class="slice"><div class="slice-head"><span class="strong small">' + E(c.item) + ' · ' + c.value + c.unit + '</span></div><div class="slice-body">' + E(c.note) + '</div></div>'; }).join(''), foot: '<button class="btn btn-primary" data-action="modal.close">关闭</button>' });
  });
  D.on('qa.prompt.view', function (el) {
    var p = D.byId(D.S.prompts, el.dataset.id); if (!p) return;
    D.modal({ title: p.name, size: 'wide', sub: p.module + ' · ' + p.version + ' · ' + p.status, body: '<pre style="white-space:pre-wrap;font-family:inherit;font-size:12.5px;line-height:1.8;background:var(--surface-2);padding:14px;border-radius:9px">' + E(p.content) + '</pre>' + '<div class="callout ai mt12">' + D.icon('wand', 13) + '<div>该模板直接驱动真实模型调用，修改后即时生效。</div></div>', foot: '<button class="btn btn-primary" data-action="modal.close">关闭</button>' });
  });
  D.on('qa.prompt.new', function () {
    D.modal({
      title: '新增 Prompt 模板',
      body: '<form id="modal-form" class="form-grid g2"><div class="field" style="grid-column:1/-1"><label class="field-label">模板名称</label><input class="input" name="name" value="售后政策答复 · 多语言" required></div>' +
        '<div class="field"><label class="field-label">适用模块</label><select class="select" name="module"><option>客服与售后</option><option>AI 知识问答</option><option>Listing</option><option>社媒与私域</option><option>红人合作</option></select></div>' +
        '<div class="field"><label class="field-label">版本</label><input class="input" name="version" value="v1.0"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">Prompt 内容</label><textarea class="textarea" style="min-height:140px" name="content">仅依据检索到的政策片段回答，按站点区分时效与法律依据；输出 {{target_lang}} 正文并附中文意思对照。</textarea></div></form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="qa.prompt.submit">保存模板</button>'
    });
  });
  D.on('qa.prompt.submit', function (el, ev, form) {
    D.S.prompts.unshift({ id: D.uid('pm'), name: form.name, module: form.module, version: form.version || 'v1.0', status: '草稿', updated: D.now().slice(0, 10), owner: D.S.settings.profile.name, content: form.content });
    D.closeModal(); D.save(); D.render(); D.toast('Prompt 模板已新增', 'success');
  });
  D.on('qa.prompt.edit', function (el) {
    var p = D.byId(D.S.prompts, el.dataset.id); if (!p) return;
    D.modal({ title: '编辑 Prompt · ' + p.name, size: 'wide', body: '<form id="modal-form"><div class="field mb12"><label class="field-label">模板名称</label><input class="input" name="name" value="' + E(p.name) + '"></div><div class="field"><label class="field-label">Prompt 内容</label><textarea class="textarea" style="min-height:180px" name="content">' + E(p.content) + '</textarea></div></form>', foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="qa.prompt.edit.submit" data-id="' + p.id + '">保存</button>' });
  });
  D.on('qa.prompt.edit.submit', function (el, ev, form) {
    var p = D.byId(D.S.prompts, el.dataset.id); if (!p) return;
    p.name = form.name; p.content = form.content; p.updated = D.now().slice(0, 10);
    D.closeModal(); D.save(); D.render(); D.toast('Prompt 已更新', 'success');
  });
  D.on('qa.prompt.toggle', function (el) {
    var p = D.byId(D.S.prompts, el.dataset.id); if (!p) return;
    p.status = p.status === '已启用' ? '停用' : '已启用'; D.save(); D.render(); D.toast('模板已' + p.status);
  });
  D.on('qa.prompt.copy', function (el) {
    var p = D.byId(D.S.prompts, el.dataset.id); if (!p) return;
    D.handlers['copy.text']({ dataset: { text: p.content } });
  });

  /* 系统设置视图与设置动作统一由 enterprise.js 提供（免登录共享工作区，不区分角色）。 */

})();
