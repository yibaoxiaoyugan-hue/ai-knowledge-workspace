/* ============================================================
   app.js — 路由 / 全局布局 / 事件委托 / 通用动作
   ============================================================ */
(function () {
  'use strict';
  var D = window.D, E = D.esc;
  var saveTimer = null;

  /* ---------- UI 状态兼容（老数据补齐字段） ---------- */
  function ensureUI() {
    var def = D.defaultUI();
    Object.keys(def).forEach(function (k) { if (D.S.ui[k] === undefined) D.S.ui[k] = def[k]; });
    Object.keys(def.sub).forEach(function (k) { if (!D.S.ui.sub[k]) D.S.ui.sub[k] = def.sub[k]; });
    ['qa', 'service', 'listing', 'social', 'influencer', 'knowledge', 'records', 'quality', 'settings'].forEach(function (m) {
      if (!D.S.ui[m]) D.S.ui[m] = {};
      Object.keys(def[m] || {}).forEach(function (k) { if (D.S.ui[m][k] === undefined) D.S.ui[m][k] = def[m][k]; });
    });
    if (!D.S.ui.drafts) D.S.ui.drafts = {};
    if (!D.S.settings) D.S.settings = D.clone(window.SEED.settings);
    if (!D.S.ui.popover) D.S.ui.popover = null;
  }

  /* ---------- 侧栏：按业务功能分组，所有模块一律可见 ---------- */
  function sidebar() {
    var cur = D.S.ui.module;
    var openTickets = D.S.tickets.filter(function (t) { return ['待处理', '处理中', '待客户反馈', '待人工确认'].indexOf(t.status) >= 0; }).length;
    var pendingV = D.S.listingVersions.filter(function (v) { return v.status === '待审核'; }).length;
    var openBadcases = D.S.badcases.filter(function (b) { return b.status !== '已修复'; }).length;
    var badges = { service: { n: openTickets, cls: 'warn' }, listing: { n: pendingV, cls: '' }, quality: { n: openBadcases, cls: '' } };
    var groups = window.NAV.map(function (g) {
      var items = (g.items || []).filter(function (id) { return !!window.MODULES[id]; });
      if (!items.length) return '';
      return '<div class="nav-group"><span>' + E(g.group) + '</span></div>' + items.map(function (id) {
        var m = window.MODULES[id], b = badges[id];
        return '<div class="nav-item ' + (cur === id ? 'active' : '') + '" data-action="nav" data-module="' + id + '">' +
          '<span class="ni-icon">' + D.icon(m.icon, 16) + '</span><span>' + E(m.title) + '</span>' +
          (b && b.n ? '<span class="ni-badge ' + b.cls + '">' + b.n + '</span>' : '') + '</div>';
      }).join('');
    }).join('');
    return '<aside class="sidebar"><div class="brand"><div class="brand-mark">L</div><div class="brand-txt">' +
      '<div class="brand-name">LUMORA AI Workspace</div><div class="brand-sub">真实产品知识 · 共享协作工作台</div></div></div>' +
      '<div class="nav-scroll">' + groups + '</div>' +
      '<div class="side-foot"><div class="side-demo" data-action="capability.open"><div class="side-demo-top">' + D.icon('shield', 13) + '企业版 · 数据与能力状态</div>' +
      '<p>知识库产品参数 / FAQ / 保修来自 DJI 官方公开资料；点击查看来源与已接 / 未接清单。</p></div></div></aside>';
  }

  /* ---------- 顶栏 ---------- */
  function topbar() {
    var m = window.MODULES[D.S.ui.module] || window.MODULES.dashboard;
    var p = D.S.settings.profile;
    var unread = D.S.notifications.filter(function (n) { return n.unread; }).length;
    var pop = D.S.ui.popover;
    return '<header class="topbar"><div class="crumb"><span>工作空间</span><span class="sep">/</span><b>' + E(m.title) + '</b></div>' +
      '<div class="top-search">' + D.icon('search', 15) +
      '<input class="input" id="gs-input" placeholder="全局搜索：产品 / 资料 / 工单 / 红人 / 记录" autocomplete="off" value="' + E(D.S.ui.globalSearch || '') + '"/>' +
      '<div id="gs-pop"></div></div>' +
      '<div class="top-actions" style="position:relative">' +
      '<span class="sync-chip ok" id="sync-chip" data-action="sync.now" title="点击立即同步团队成员的变更"><span class="sync-dot"></span>已连接</span>' +
      '<span class="ent-pill">' + D.icon('shield', 12) + '企业版</span>' +
      '<button class="icon-btn" data-action="pop.notif" title="通知">' + D.icon('bell', 17) + (unread ? '<span class="notif-dot"></span>' : '') + '</button>' +
      '<div class="user-chip" data-action="pop.user">' + D.avatar(p.name, 'av-blue', 'sm') +
      '<div><div class="u-name">' + E(p.name) + '</div><div class="u-role">共享工作区</div></div>' + D.icon('chevron-down', 13) + '</div>' +
      (pop === 'notif' ? notifPop() : '') + (pop === 'user' ? userPop() : '') +
      '</div></header>';
  }
  function notifPop() {
    return '<div class="popover right wide"><div class="pop-head"><span>通知中心</span><button class="btn btn-xs btn-ghost" data-action="notif.readAll">全部标为已读</button></div>' +
      D.S.notifications.slice(0, 6).map(function (n) {
        return '<div class="pop-item" data-action="notif.open" data-module="' + n.module + '"><div class="flex between center"><div class="pi-title">' + (n.unread ? '<span class="dot" style="background:#ef4444;margin-right:6px"></span>' : '') + E(n.title) + '</div><span class="tiny faint">' + E(n.time) + '</span></div><div class="pi-sub">' + E(n.desc) + '</div></div>';
      }).join('') + '<div class="pop-foot" data-action="nav" data-module="records">查看全部工作记录 →</div></div>';
  }
  function userPop() {
    var p = D.S.settings.profile;
    return '<div class="popover right"><div class="pop-head"><span>共享工作区 · 免登录</span></div>' +
      '<div style="padding:12px 13px;border-bottom:1px solid var(--line-soft)"><div class="flex g8 center">' + D.avatar(p.name, 'av-blue') + '<div><div class="strong small">' + E(p.name) + '</div><div class="tiny faint mono">' + E((D.me && D.me.id) || '本机标识') + '</div><div class="tiny faint mt4">本机标识仅用于同步与审计，不是账号</div></div></div></div>' +
      '<div class="pop-item" data-action="settings.profile">工作区偏好</div>' +
      '<div class="pop-item" data-action="nav" data-module="settings">系统设置</div>' +
      '<div class="pop-item" data-action="capability.open">系统能力状态</div>' +
      '<div class="pop-item" data-action="sync.now">立即同步团队数据</div></div>';
  }

  /* ---------- 全局搜索结果 ---------- */
  function globalResults(q) {
    q = (q || '').trim().toLowerCase();
    if (!q) return [];
    var out = [];
    D.S.products.forEach(function (p) { if ((p.name + p.sku + p.nameEn).toLowerCase().indexOf(q) >= 0) out.push({ kind: 'product', id: p.id, title: p.name, sub: '产品档案 · ' + p.sku, icon: 'box' }); });
    D.S.docs.forEach(function (d) { if ((d.title + d.sku + d.type).toLowerCase().indexOf(q) >= 0) out.push({ kind: 'doc', id: d.id, title: d.title, sub: '知识资料 · ' + d.sku + ' · ' + d.type, icon: 'file-text' }); });
    D.S.tickets.forEach(function (t) { if ((t.code + t.customer + t.sku + t.type).toLowerCase().indexOf(q) >= 0) out.push({ kind: 'ticket', id: t.id, title: t.code + ' · ' + t.customer, sub: '客服工单 · ' + t.sku + ' · ' + t.status, icon: 'headset' }); });
    D.S.influencers.forEach(function (x) { if ((x.name + x.handle + x.niche).toLowerCase().indexOf(q) >= 0) out.push({ kind: 'influencer', id: x.id, title: x.name + ' ' + x.handle, sub: '红人档案 · ' + x.platform + ' · ' + x.country, icon: 'users' }); });
    D.S.campaigns.forEach(function (c) { if ((c.name + c.goal).toLowerCase().indexOf(q) >= 0) out.push({ kind: 'campaign', id: c.id, title: c.name, sub: '营销活动 · ' + c.country, icon: 'megaphone' }); });
    D.S.listingVersions.forEach(function (v) { if ((v.title + v.country + v.version).toLowerCase().indexOf(q) >= 0) out.push({ kind: 'version', id: v.id, title: D.productName(v.productId) + ' · ' + v.country + ' ' + v.version, sub: 'Listing 版本 · ' + D.langName(v.lang), icon: 'layers' }); });
    D.S.records.forEach(function (r) { if ((r.title + r.summary + r.sku).toLowerCase().indexOf(q) >= 0) out.push({ kind: 'record', id: r.id, title: r.title, sub: '工作记录 · ' + r.time, icon: 'history' }); });
    return out.slice(0, 9);
  }
  function paintGlobalResults(q) {
    var box = document.getElementById('gs-pop'); if (!box) return;
    var list = globalResults(q);
    if (!q.trim()) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="popover wide" style="top:calc(100% + 6px);left:0">' +
      '<div class="pop-head"><span>全局搜索结果</span><span class="tiny faint">' + list.length + ' 条</span></div>' +
      (list.length ? list.map(function (r) {
        return '<div class="pop-item" data-action="global.result" data-kind="' + r.kind + '" data-id="' + r.id + '"><div class="flex g8 center"><span style="color:var(--blue-600)">' + D.icon(r.icon, 14) + '</span><div><div class="pi-title">' + E(r.title) + '</div><div class="pi-sub">' + E(r.sub) + '</div></div></div></div>';
      }).join('') : '<div class="pop-item"><div class="pi-sub">没有匹配结果，试试产品型号或 SKU</div></div>') + '</div>';
  }

  /* ---------- 渲染 ---------- */
  D.render = function () {
    ensureUI();
    D.closeModal();
    var module = window.MODULES[D.S.ui.module] ? D.S.ui.module : 'dashboard';
    D.S.ui.module = module;
    var body = D.views[module] ? D.views[module]() : D.empty('页面开发中', '该模块暂未实现');
    if (D.finalize) body = D.finalize(body);
    document.getElementById('app').innerHTML = '<div class="app-shell">' + sidebar() +
      '<div class="main">' + topbar() + '<main class="view">' + body + '</main></div></div>';
    document.title = (window.MODULES[module].title) + ' · LUMORA AI Workspace';
    if (D.S.ui.globalSearch) paintGlobalResults(D.S.ui.globalSearch);
    if (D.afterRender) D.afterRender();
  };

  /* ---------- 跳转 ---------- */
  D.go = function (module, sub, patch) {
    if (!window.MODULES[module]) module = 'dashboard';
    D.S.ui.module = module;
    if (sub) D.S.ui.sub[module] = sub;
    if (patch) {
      if (!D.S.ui[module]) D.S.ui[module] = {};
      Object.keys(patch).forEach(function (k) { D.S.ui[module][k] = patch[k]; });
    }
    D.S.ui.popover = null;
    if (D.lastCompliance) D.lastCompliance = null;
    D.save();
    try { history.replaceState(null, '', '#/' + module); } catch (e) { /* file:// 下忽略 */ }
    D.render();
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
  };

  /* ---------- 通用动作 ---------- */
  D.on('nav', function (el) { D.go(el.dataset.module); });
  D.on('subtab', function (el) {
    var m = el.dataset.module, t = el.dataset.tab;
    D.S.ui.sub[m] = t;
    if (m === 'knowledge') { D.S.ui.knowledge.type = t; D.S.ui.knowledge.q = ''; }
    if (m === 'records' && D.S.ui.records) { D.S.ui.records.starOnly = false; }
    if (m === 'listing' && t !== '产品档案') D.S.ui.listing.detailId = '';
    D.save(); D.render();
  });
  D.on('modal.close', function () { D.closeModal(); });
  D.on('modal.mask', function () { D.closeModal(); });
  D.on('confirm.yes', function () {
    var data = D.S.ui.modalData || {};
    var fn = D.handlers[data.action];
    if (fn) fn(null, null, data.payload || {});
    else { D.closeModal(); D.render(); }
  });
  D.on('capability.open', function () { D.closeModal(); D.capabilityModal(); });
  D.on('settings.capability', function () { D.closeModal(); D.go('settings', '能力边界'); });
  D.on('settings.profile', function () { D.go('settings', '个人设置'); });
  D.on('copy.text', function (el) {
    var text = el.dataset.text || '';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
      else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); }
      D.toast('已复制到剪贴板：' + (text.length > 32 ? text.slice(0, 32) + '…' : text), 'success');
    } catch (e) { D.toast('复制失败，请手动选择', 'error'); }
  });
  D.on('knowledge.open', function (el) {
    var d = D.doc(el.dataset.id);
    var type = d ? d.type : '全部资料';
    D.go('knowledge', type, { docId: el.dataset.id, type: type, q: '' });
  });
  D.on('records.open', function (el) { if (D.handlers['rec.open']) D.handlers['rec.open'](el); });
  D.on('pop.notif', function () { D.S.ui.popover = D.S.ui.popover === 'notif' ? null : 'notif'; D.save(); D.render(); });
  D.on('pop.user', function () { D.S.ui.popover = D.S.ui.popover === 'user' ? null : 'user'; D.save(); D.render(); });
  D.on('notif.readAll', function () { D.S.notifications.forEach(function (n) { n.unread = false; }); D.save(); D.render(); D.toast('通知已全部标为已读'); });
  D.on('notif.open', function (el) { D.go(el.dataset.module); });
  D.on('global.result', function (el) {
    var kind = el.dataset.kind, id = el.dataset.id;
    D.S.ui.globalSearch = ''; D.S.ui.popover = null;
    if (kind === 'product') { D.S.ui.listing.detailId = id; D.go('listing', '产品档案', { detailId: id, productId: id }); }
    else if (kind === 'doc') { var d = D.doc(id); D.go('knowledge', d ? d.type : '全部资料', { docId: id, type: d ? d.type : '全部资料', q: '' }); }
    else if (kind === 'ticket') D.go('service', '客服对话工作区', { ticketId: id, status: '全部' });
    else if (kind === 'influencer') D.go('influencer', '红人档案', { influencerId: id });
    else if (kind === 'campaign') D.go('social', '营销活动管理', { campaignId: id });
    else if (kind === 'version') { if (D.handlers['listing.loadVersion']) D.handlers['listing.loadVersion']({ dataset: { id: id } }); }
    else if (kind === 'record') { D.render(); if (D.handlers['rec.open']) D.handlers['rec.open']({ dataset: { id: id } }); }
    D.toast('已从全局搜索跳转到对应工作区', 'success');
  });

  /* ---------- 输入绑定 ---------- */
  var UI_BINDS = {
    'qa.search': ['qa', 'search'], 'service.q': ['service', 'q'], 'knowledge.q': ['knowledge', 'q'],
    'records.q': ['records', 'q'], 'influencer.q': ['influencer', 'q']
  };
  function applyBind(key, value) {
    if (UI_BINDS[key]) { if (!D.S.ui[UI_BINDS[key][0]]) D.S.ui[UI_BINDS[key][0]] = {}; D.S.ui[UI_BINDS[key][0]][UI_BINDS[key][1]] = value; }
    else D.S.ui.drafts[key] = value;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { D.save(); }, 220);
  }

  /* ---------- 事件委托 ---------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!el) {
      var pop = document.querySelector('.popover');
      if (pop && D.S.ui.popover) { pop.remove(); D.S.ui.popover = null; D.save(); }
      var gs = document.getElementById('gs-pop'); if (gs && !ev.target.closest('.top-search')) gs.innerHTML = '';
      return;
    }
    var name = el.dataset.action;
    if (name === 'modal.mask') { if (ev.target === el) D.closeModal(); return; }
    var fn = D.handlers[name];
    if (fn) {
      if (el.tagName !== 'A') ev.preventDefault();
      try { fn(el, ev); }
      catch (err) { console.error('[action error] ' + name, err); D.toast('操作出错：' + err.message, 'error'); }
    }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target.closest('[data-change]');
    if (!el) return;
    var fn = D.handlers[el.dataset.action];
    if (fn) { try { fn(el, ev); } catch (err) { console.error('[change error] ' + el.dataset.action, err); D.toast('操作出错：' + err.message, 'error'); } }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'gs-input') {
      D.S.ui.globalSearch = t.value;
      paintGlobalResults(t.value);
      clearTimeout(saveTimer); saveTimer = setTimeout(D.save, 250);
      return;
    }
    if (t.dataset && t.dataset.bind) applyBind(t.dataset.bind, t.value);
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { D.closeModal(); var gs = document.getElementById('gs-pop'); if (gs) gs.innerHTML = ''; return; }
    if (ev.key !== 'Enter') return;
    var t = ev.target;
    if (!t || !t.dataset) return;
    if (t.dataset.bind === 'qa.input' && (ev.ctrlKey || ev.metaKey)) {
      ev.preventDefault(); if (D.handlers['qa.send']) D.handlers['qa.send'](); return;
    }
    if (t.dataset.enter === '1') {
      ev.preventDefault();
      var fn = D.handlers[t.dataset.action];
      if (fn) fn(t, ev);
    }
    if (t.id === 'gs-input') {
      var first = document.querySelector('#gs-pop [data-action="global.result"]');
      if (first) { ev.preventDefault(); first.click(); }
    }
  });

  document.addEventListener('submit', function (ev) {
    if (!ev.target || ev.target.id !== 'modal-form') return;
    ev.preventDefault();
    var btn = document.querySelector('.modal-foot .btn-primary[data-action]');
    if (btn) { var fn = D.handlers[btn.dataset.action]; if (fn) fn(btn, ev, D.readForm()); }
  });

  window.addEventListener('hashchange', function () {
    var h = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (h && window.MODULES[h] && h !== D.S.ui.module) { D.S.ui.module = h; D.save(); D.render(); }
  });

  /* ---------- 启动 ---------- */
  var h = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (h && window.MODULES[h]) D.S.ui.module = h;
  ensureUI();
  if (typeof D.boot === 'function') D.boot();
  else { D.save(); D.render(); }
  console.log('%c LUMORA · Enterprise ', 'background:#1d4ed8;color:#fff;padding:3px 8px;border-radius:4px', '企业云端工作区已启动。');
})();
