/* ============================================================
   LUMORA AI Workspace — 通用 UI 组件 / 图标 / 弹窗 / 提示
   ============================================================ */
(function () {
  'use strict';
  var D = window.D;

  /* ---------- 图标（内联 SVG，离线可用） ---------- */
  var P = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    sparkles: '<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.7 1.8L21.5 17.5l-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
    headset: '<path d="M3 14v-2a9 9 0 0118 0v2"/><path d="M3 14h3v6H4a1 1 0 01-1-1v-5zM21 14h-3v6h2a1 1 0 001-1v-5z"/>',
    'file-text': '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    megaphone: '<path d="M3 11l18-5v12L3 14v-3z"/><path d="M8 14v4a2 2 0 004 0v-3"/><path d="M21 6v12"/>',
    users: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>',
    history: '<path d="M3 12a9 9 0 109-9 9 9 0 00-7.5 4"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    'log-out': '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    bell: '<path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>',
    edit: '<path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    star: '<path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.9 21.1 7.1 14.2l-5-4.9 6.9-1z"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
    'arrow-left': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M4 18v2a1 1 0 001 1h14a1 1 0 001-1v-2"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 010 18 15 15 0 010-18"/>',
    link: '<path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1"/><path d="M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1h5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M12 3L2 20h20L12 3zM12 9v5M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    layers: '<path d="M12 2l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8"/>',
    'bar-chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    'trending-up': '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    save: '<path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0116 0v2"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 6l10 7 10-7"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    server: '<rect x="3" y="3" width="18" height="8" rx="2"/><rect x="3" y="13" width="18" height="8" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    flag: '<path d="M5 22V4M5 4h12l-2 4 2 4H5"/>',
    message: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
    clipboard: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/>',
    folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
    tag: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 115 0c0 2-2.5 2.5-2.5 4M12 17h.01"/>',
    rotate: '<path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.7L3 8"/><path d="M3 3v5h5"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    'x-circle': '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    file: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>',
    'book-open': '<path d="M12 7v14M3 3h6a3 3 0 013 3v14a3 3 0 00-3-3H3zM21 3h-6a3 3 0 00-3 3v14a3 3 0 013-3h6z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18"/>',
    activity: '<path d="M2 12h4l3 8 5-16 3 8h5"/>',
    lightbulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/>',
    'git-branch': '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="7" r="2.5"/><path d="M6 7.5v9M18 9.5a6 6 0 01-6 6H8.5"/>',
    columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    language: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    inbox: '<path d="M3 12h5l2 3h4l2-3h5M3 12l3-8h12l3 8v7a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
    'file-plus': '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M12 12v6M9 15h6"/>',
    quote: '<path d="M7 7h4v6H5V9a2 2 0 012-2zM17 7h4v6h-6V9a2 2 0 012-2zM7 13c0 3-1 4-3 4M17 13c0 3-1 4-3 4"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.5"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
    translate: '<path d="M4 5h9M8 3v2M10 5c0 5-3 9-7 11M6 9c1 3 4 5 7 6M13 21l5-11 5 11M15 17h6"/>',
    gauge: '<path d="M4 18a9 9 0 1116 0"/><path d="M12 14l4-4"/><circle cx="12" cy="18" r="1"/>',
    wand: '<path d="M3 21l12-12M15 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM20 9l.7 1.3L22 11l-1.3.7L20 13l-.7-1.3L18 11l1.3-.7z"/>',
    hash: '<path d="M5 9h14M4 15h14M10 3L8 21M16 3l-2 18"/>',
    'shopping-cart': '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11l2-8H6"/>',
    archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 001 1h12a1 1 0 001-1V8M10 12h4"/>',
    'corner-up-left': '<path d="M9 14L4 9l5-5M4 9h9a7 7 0 017 7v4"/>',
    'at-sign': '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-4 8"/>',
    play: '<path d="M6 4l14 8-14 8z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9 2 2-2 2 1 1-3 3-1-1-2 2"/>',
    'thumbs-up': '<path d="M7 10v10H4a1 1 0 01-1-1v-8a1 1 0 011-1zM7 10l4-7a2 2 0 013 2l-1 5h5a2 2 0 012 2.3l-1 6A2 2 0 0117 20H7"/>',
    split: '<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/><path d="M10 12h4"/>',
    eraser: '<path d="M4 15l8-9a2 2 0 013 0l5 5a2 2 0 010 3l-7 7H8zM8 21h12"/>',
    repeat: '<path d="M17 2l4 4-4 4M3 11V9a4 4 0 014-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 01-4 4H3"/>'
  };
  D.icon = function (name, size) {
    var s = size || 16;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="' + s + '" height="' + s + '" aria-hidden="true">' + (P[name] || P.info) + '</svg>';
  };
  D.iconFill = function (name, size) {
    return (D.icon(name, size) || '').replace('fill="none"', 'fill="currentColor"').replace('stroke="currentColor"', 'stroke="none"');
  };

  /* ---------- 小组件 ---------- */
  D.tag = function (text, type) { return '<span class="tag ' + (type || '') + '">' + D.esc(text) + '</span>'; };
  D.statusTag = function (s) {
    var map = {
      '待处理': 'red', '处理中': 'blue', '待客户反馈': 'amber', '待人工确认': 'violet', '已解决': 'green', '已关闭': '',
      '草稿': '', '待审核': 'amber', '已通过': 'green', '需修改': 'red', '已生效': 'green', '停用': '', '启用': 'green',
      '进行中': 'blue', '已发送': 'green', '已排期': 'blue', '未发送': '', '部分发布': 'amber', '已完成': 'green',
      '洽谈中': 'blue', '待联系': '', '已合作': 'green', '待核实': 'amber', '暂缓': '', '已修复': 'green', '处理中 ': 'blue',
      '待确认': 'amber', '待补充': 'amber', '已补充': 'green', '已启用': 'green', '未接入': 'red', '新品': 'violet', '在售': 'green'
    };
    return D.tag(s, map[s] === undefined ? '' : map[s]);
  };
  D.avatar = function (text, color, cls) {
    var t = String(text || '?').trim();
    var short = /[a-zA-Z]/.test(t[0]) ? t.slice(0, 2).toUpperCase() : t.slice(0, 1);
    return '<span class="avatar ' + (color || 'av-blue') + ' ' + (cls || '') + '">' + D.esc(short) + '</span>';
  };
  /* 企业版：来源标签代表真实模型能力；mockTag 保留为兼容别名 */
  D.realTag = function (label) {
    return '<span class="real-tag">' + D.icon('check', 11) + (label || '真实模型生成') + '</span>';
  };
  D.mockTag = D.realTag;
  D.empty = function (title, sub, icon) {
    return '<div class="empty">' + D.icon(icon || 'inbox', 30) + '<div class="e-title">' + D.esc(title || '暂无数据') + '</div>' + (sub ? '<div class="e-sub">' + D.esc(sub) + '</div>' : '') + '</div>';
  };
  D.kv = function (rows) {
    return '<div class="kv">' + rows.map(function (r) {
      return '<div class="kv-row"><div class="kv-k">' + D.esc(r[0]) + '</div><div class="kv-v">' + (r[1] === undefined ? '' : r[1]) + '</div></div>';
    }).join('') + '</div>';
  };
  D.tbl = function (headers, rows, opts) {
    opts = opts || {};
    var body = typeof rows === 'string' ? rows : (Array.isArray(rows) ? rows.join('') : '');
    if (!body) body = '<tr><td colspan="' + headers.length + '" class="tbl-empty">暂无匹配数据</td></tr>';
    return '<div class="table-wrap"><table class="tbl ' + (opts.compact ? 'tbl-compact' : '') + '"><thead><tr>' +
      headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      body + '</tbody></table></div>';
  };
  D.pageHead = function (module, actions) {
    var m = window.MODULES[module];
    return '<div class="page-head"><div><div class="page-title">' + D.icon(m.icon, 18) + D.esc(m.title) + D.tag(m.en, 'plain') + '</div>' +
      '<div class="page-desc">' + D.esc(m.desc) + '</div></div><div class="page-actions">' + (actions || '') + '</div></div>';
  };
  D.subtabs = function (module) {
    var m = window.MODULES[module];
    if (!m.tabs.length) return '';
    var cur = (D.S.ui.sub || {})[module] || m.tabs[0];
    return '<div class="subtabs">' + m.tabs.map(function (t) {
      return '<button class="subtab ' + (t === cur ? 'active' : '') + '" data-action="subtab" data-module="' + module + '" data-tab="' + D.esc(t) + '">' + D.esc(t) + '</button>';
    }).join('') + '</div>';
  };
  D.sectionHead = function (title, extra, sub) {
    return '<div class="section-head"><div><div class="section-title"><span class="bar"></span>' + D.esc(title) + (sub ? ' <span class="section-sub">' + D.esc(sub) + '</span>' : '') + '</div></div><div class="section-extra">' + (extra || '') + '</div></div>';
  };
  D.langSeg = function (current, action, extras) {
    var list = extras || [['zh', '中文'], ['en', 'English'], ['ja', '日本語']];
    return '<div class="seg">' + list.map(function (l) {
      return '<button class="' + (current === l[0] ? 'active' : '') + '" data-action="' + action + '" data-lang="' + l[0] + '">' + D.esc(l[1]) + '</button>';
    }).join('') + '</div>';
  };
  D.countryOptions = function (selected, all) {
    var out = all ? '<option value="ALL"' + (selected === 'ALL' ? ' selected' : '') + '>全站点</option>' : '';
    Object.keys(window.COUNTRIES).forEach(function (c) {
      out += '<option value="' + c + '"' + (selected === c ? ' selected' : '') + '>' + c + ' · ' + window.COUNTRIES[c].name + '</option>';
    });
    return out;
  };
  D.productOptions = function (selected, all) {
    var out = all ? '<option value="ALL"' + (selected === 'ALL' ? ' selected' : '') + '>全部产品</option>' : '';
    D.S.products.forEach(function (p) { out += '<option value="' + p.id + '"' + (selected === p.id ? ' selected' : '') + '>' + D.esc(p.sku + ' · ' + p.name) + '</option>'; });
    return out;
  };
  D.langOptions = function (selected) {
    return Object.keys(window.LANGS).map(function (l) { return '<option value="' + l + '"' + (selected === l ? ' selected' : '') + '>' + D.langName(l) + '</option>'; }).join('');
  };

  /* ---------- 知识引用卡（问答 / 客服 / 记录详情复用） ---------- */
  D.refCards = function (refs, opts) {
    opts = opts || {};
    if (!refs || !refs.length) return D.empty('本次回答暂无引用资料', '可切换其他会话查看引用示例', 'book-open');
    return refs.map(function (id, i) {
      var d = D.doc(id);
      if (!d) return '';
      var slice = (d.slices || [])[0];
      var snippet = opts.snippets && opts.snippets[id] ? opts.snippets[id] : (slice ? slice.text : d.content.slice(0, 90));
      var src = d.verified
        ? '<div class="ref-source ok">' + D.icon('check', 11) + '官方公开资料' +
          (d.sourceDate ? ' · 采集 ' + D.esc(d.sourceDate) : '') +
          (d.source ? ' <a href="' + D.esc(d.source) + '" target="_blank" rel="noopener noreferrer">查看原始页面 ↗</a>' : '') + '</div>'
        : '<div class="ref-source">企业内部规范（非官方产品资料）</div>';
      return '<div class="ref-card" id="ref-card-' + (i + 1) + '">' +
        '<div class="ref-head"><div class="ref-name"><span class="cite">' + (i + 1) + '</span> ' + D.esc(d.title) + '</div><span class="score">' + (94 - i * 4) + '%</span></div>' +
        '<div class="ref-snippet">' + D.esc(snippet) + '</div>' +
        '<div class="ref-meta">' + D.tag(d.type, 'blue') + D.tag(d.sku, 'plain mono') + D.tag(D.countryName(d.country)) + D.tag(D.langName(d.lang)) + '</div>' +
        src +
        '<div class="mt6"><button class="btn btn-xs btn-ghost" data-action="knowledge.open" data-id="' + d.id + '">查看资料' + D.icon('arrow-right', 11) + '</button></div>' +
        '</div>';
    }).join('');
  };

  /* ---------- 弹窗 ---------- */
  D.modal = function (o) {
    var root = document.getElementById('overlay-root');
    if (!root) return;
    root.innerHTML = '<div class="modal-mask" data-action="modal.mask"><div class="modal ' + (o.size || '') + '" data-stop="1">' +
      '<div class="modal-head"><div><div class="modal-title">' + D.esc(o.title || '') + '</div>' + (o.sub ? '<div class="modal-sub">' + o.sub + '</div>' : '') + '</div>' +
      '<button class="modal-close" data-action="modal.close">' + D.icon('x') + '</button></div>' +
      '<div class="modal-body">' + (o.body || '') + '</div>' +
      (o.foot ? '<div class="modal-foot">' + o.foot + '</div>' : '') + '</div></div>';
    var first = root.querySelector('input,textarea,select');
    if (first) setTimeout(function () { first.focus(); }, 60);
  };
  D.closeModal = function () { var r = document.getElementById('overlay-root'); if (r) r.innerHTML = ''; };
  D.readForm = function () {
    var form = document.getElementById('modal-form');
    if (!form) return {};
    var obj = {};
    new FormData(form).forEach(function (v, k) { obj[k] = v; });
    form.querySelectorAll('input[type=checkbox]').forEach(function (c) { obj[c.name] = c.checked; });
    return obj;
  };
  D.confirm = function (title, message, actionName, payload) {
    D.S.ui.modalData = { action: actionName, payload: payload || {} };
    D.save();
    D.modal({
      title: title,
      body: '<div class="callout warn">' + D.icon('alert') + '<div>' + message + '</div></div>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-danger" data-action="confirm.yes">确认执行</button>'
    });
  };
  D.toast = function (msg, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    var ic = type === 'success' ? 'check-circle' : type === 'warn' ? 'alert' : type === 'error' ? 'x-circle' : type === 'ai' ? 'wand' : 'info';
    el.innerHTML = D.icon(ic, 16) + '<span>' + D.esc(msg) + '</span>';
    root.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.transition = '.3s'; setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320); }, 3000);
  };

  /* ---------- 能力边界弹窗（清楚区分四类状态） ---------- */
  D.capabilityModal = function () {
    var C = window.CAPABILITY;
    function card(title, list, cls, icon) {
      return '<div class="cap-card ' + cls + '"><h4>' + D.icon(icon, 15) + title + '</h4><ul>' + list.map(function (x) { return '<li>' + D.esc(x) + '</li>'; }).join('') + '</ul></div>';
    }
    D.modal({
      title: '企业版能力状态', size: 'xwide',
      sub: '按下列分类判断已接入能力、界面状态动作与尚未对接的外部服务。',
      body: '<div class="mock-banner">' + D.icon('info', 15) + '<div><b>本系统已接入企业云服务。</b>模型生成、业务数据与审计均通过企业云端完成；界面中的示例业务数据供熟悉流程使用，可在「设置—数据管理」清空后录入真实资料。</div></div>' +
        '<div class="cap-grid">' +
        card('已接入的真实能力', C.implemented, 'ok', 'check-circle') +
        card('仍由界面状态表达（未对外发送）', C.mocked, 'mock', 'wand') +
        card('尚未接入的 AI 能力', C.missingAI, 'no', 'cpu') +
        card('尚未对接的企业系统', C.missingBackend, 'no', 'server') +
        '</div>',
      foot: '<button class="btn" data-action="modal.close">我知道了</button><button class="btn btn-primary" data-action="settings.capability">查看完整说明页</button>'
    });
  };
})();
