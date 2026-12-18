/* ============================================================
   cloud.js — 企业级能力层
   免登录直接接入 / 云端多人同步 / 真实模型 / 知识检索 / 合规校验 / 审计
   业务数据由全企业共享；界面状态与草稿按浏览器本地隔离。
   准入：打开分享链接直接进入，不需要姓名、岗位、邮箱或验证码，也不区分角色。
   本机只保存一个匿名标识，用于同步冲突判断与审计 / 用量标记，不是账号。
   ============================================================ */
(function () {
  'use strict';
  var D = window.D, E = D.esc;
  var CFG = window.WB_PUBLIC_CONFIG || {};
  var LKEY = 'lumora_enterprise_v2';

  /* ---------- 云客户端（整个应用只初始化一次） ---------- */
  var cloud = null;
  try {
    if (!window.WorkBuddyCloud || !CFG.endpoint || !CFG.publishableKey) throw new Error('云服务组件未能加载');
    cloud = window.WorkBuddyCloud.createWorkBuddyCloud({
      endpoint: CFG.endpoint,
      oauthRelayBaseUrl: CFG.oauthRelayBaseUrl,
      publishableKey: CFG.publishableKey
    });
  } catch (e) {
    document.getElementById('app').innerHTML =
      '<div style="max-width:560px;margin:16vh auto;font:15px/1.7 system-ui;color:#1e293b;padding:32px;border:1px solid #e2e8f0;border-radius:14px">' +
      '<h2 style="margin:0 0 12px;font-size:20px">无法连接企业云服务</h2>' +
      '<p>云端组件加载失败，请检查网络连接后刷新页面。</p><p style="color:#64748b;font-size:13px">诊断信息：' + E(e.message) + '</p></div>';
    return;
  }
  D.cloud = cloud;
  D.me = null;
  D.ready = false;
  D.models = [];
  D.syncInfo = { state: 'idle', last: '', error: '', pushing: false };

  /* ---------- 访问方式：免登录共享工作区，不再区分角色 ----------
     所有模块与所有操作对所有访问者开放。下列接口保留为兼容层，
     但内部不再做任何角色判断；本机匿名标识只用于同步与审计标记。 */
  D.can = function () { return true; };
  D.visibleModules = function () { return Object.keys(window.MODULES || {}); };
  // 岗位 / 角色相关接口已整体移除；下列两个兼容接口不再做任何角色判断。

  /* ---------- 通用错误文案 ---------- */
  function errMsg(e, fallback) {
    if (!e) return fallback || '操作失败';
    if (typeof e === 'string') return e;
    return e.message || (e.error && e.error.message) || fallback || '操作失败';
  }
  D.errMsg = errMsg;
  function llmError(e) {
    var code = (e && e.error && e.error.code) || '';
    if (code.indexOf('auth_') === 0) return '模型通道鉴权失败，请刷新页面重新登录后重试';
    if (code.indexOf('quota_') === 0) return '模型调用额度已用尽或触发限流，请稍后再试';
    if (code.indexOf('request_') === 0) return '模型参数不匹配，请在「设置 — 模型配置」切换模型';
    if (code.indexOf('gateway_') === 0 || code.indexOf('model_') === 0) return '模型服务暂时不可用，请点击重新生成';
    return errMsg(e, '模型调用失败，请重试');
  }
  D.llmError = llmError;

  /* ---------- 视图外壳 ---------- */
  function shell(html) { document.getElementById('app').innerHTML = html; }
  D.showLoading = function (txt) {
    shell('<div class="auth-wrap"><div class="auth-card auth-loading"><div class="auth-brand"><div class="brand-mark">L</div>' +
      '<div><div class="brand-name">LUMORA AI Workspace</div><div class="brand-sub">跨境电商 AI 知识与内容协作平台</div></div></div>' +
      '<div class="spinner"></div><div class="auth-hint">' + E(txt || '正在连接企业工作台…') + '</div></div></div>');
  };
  D.showFatal = function (title, msg, action) {
    shell('<div class="auth-wrap"><div class="auth-card"><h1 class="auth-title">' + E(title) + '</h1>' +
      '<p class="auth-desc">' + E(msg) + '</p>' +
      '<button class="btn btn-primary btn-block" id="fatal-retry">' + E(action || '重试') + '</button></div></div>');
    var b = document.getElementById('fatal-retry');
    if (b) b.onclick = function () { D.boot(); };
  };

  /* ---------- 本机匿名标识：不是账号，不参与权限判断 ----------
     只用于区分同步写入方、审计与模型用量标记；刷新后保持稳定。 */
  var IKEY = 'lumora_workspace_guest_v4';
  // 旧版（姓名 + 岗位）身份缓存不再使用，清理一次避免残留误导
  try { localStorage.removeItem('lumora_member_v3'); } catch (e) { }

  function jparse(raw) { try { return JSON.parse(raw) || {}; } catch (e) { return {}; } }
  function rand8() {
    var c = '0123456789abcdefghijklmnopqrstuvwxyz', out = '';
    for (var i = 0; i < 8; i++) out += c[Math.floor(Math.random() * c.length)];
    return out;
  }
  function loadIdentity() {
    try {
      var o = jparse(localStorage.getItem(IKEY));
      if (o && o.id) return o;
    } catch (e) { }
    return null;
  }
  function saveIdentity(o) { try { localStorage.setItem(IKEY, JSON.stringify(o)); } catch (e) { } }
  D.updateIdentity = function (patch) {
    var o = loadIdentity() || {};
    Object.keys(patch || {}).forEach(function (k) { o[k] = patch[k]; });
    saveIdentity(o);
    return o;
  };

  /* 进入页已移除：打开链接即由 D.boot() 直接进入工作区，无需任何选择。 */

  /* 成员档案与角色授权已取消：不再写入云端 profiles。
     审计与用量只记录本机匿名标识与显示名称，二者都不参与权限判断。 */

  /* ---------- 审计与模型用量 ---------- */
  D.audit = async function (action, target, detail) {
    if (!D.me || !D.ready) return;
    try {
      await cloud.database.from('audit_log').insert({
        actor_id: D.me.id, actor_name: D.me.name, action: String(action || '').slice(0, 120),
        target: String(target || '').slice(0, 200), detail: String(detail || '').slice(0, 600)
      });
    } catch (e) { /* 审计失败不阻断业务 */ }
  };
  D.aiLog = async function (scene, model, usage, status, code) {
    if (!D.me) return;
    try {
      await cloud.database.from('ai_usage').insert({
        actor_id: D.me.id, actor_name: D.me.name, scene: scene, model_id: model || '',
        prompt_tokens: (usage && usage.prompt_tokens) || 0,
        completion_tokens: (usage && usage.completion_tokens) || 0,
        status: status, error_code: (code || '').slice(0, 80)
      });
    } catch (e) { /* 用量记录失败不阻断业务 */ }
  };

  /* ---------- 业务数据同步 ---------- */
  var COLLECTIONS = ['products', 'docs', 'qaSessions', 'tickets', 'policies', 'troubleshooting',
    'listingVersions', 'campaigns', 'privateCustomers', 'influencers', 'records', 'badcases',
    'gaps', 'retrievalTests', 'qualityChecks', 'prompts', 'users', 'notifications', 'activities', 'settings'];
  var ARRAYS = COLLECTIONS.filter(function (c) { return c !== 'settings'; });
  // 业务数据版本：产品事实层改为 DJI 官方公开资料后，旧版虚构演练数据必须整体替换。
  // 版本写入 __meta/schema，可在云数据库里直接核对当前工作区用的是哪一版知识库。
  var DATA_VERSION = 'official-dji-osmo-pocket3-2026-11-14';
  D.DATA_VERSION = DATA_VERSION;
  var lastSnapshot = null, lastPullAt = null, pushTimer = null, pullTimer = null;

  function ensureIds() {
    ARRAYS.forEach(function (c) {
      var arr = D.S[c]; if (!Array.isArray(arr)) { D.S[c] = []; return; }
      arr.forEach(function (o, i) { if (!o || typeof o !== 'object') return; if (!o.id) o.id = c + '-' + (i + 1); });
    });
  }
  function localProfile() {
    return {
      name: D.me ? D.me.name : '工作区成员', dept: '', email: '', memberId: D.me ? D.me.id : '',
      uiLang: '简体中文', answerLang: '跟随提问语言', timezone: 'Asia/Shanghai (GMT+8)', density: '适中'
    };
  }
  function serializeData(c, obj) {
    var d = D.clone(obj || {});
    if (c === 'settings') { delete d.profile; }
    return d;
  }
  function snapshot() {
    var out = {};
    ARRAYS.forEach(function (c) {
      (D.S[c] || []).forEach(function (o) { if (o && o.id) out[c + '|' + o.id] = JSON.stringify(serializeData(c, o)); });
    });
    out['settings|main'] = JSON.stringify(serializeData('settings', D.S.settings));
    return out;
  }
  function findObj(c, id) { return c === 'settings' ? D.S.settings : D.byId(D.S[c] || [], id); }
  function splitKey(k) { var i = k.indexOf('|'); return { c: k.slice(0, i), id: k.slice(i + 1) }; }

  D.saveLocal = function () {
    try { localStorage.setItem(LKEY, JSON.stringify(D.S)); } catch (e) { /* 隐私模式退化为内存态 */ }
  };
  function restoreLocalUI() {
    try {
      var raw = localStorage.getItem(LKEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && o.ui) D.S.ui = o.ui;
    } catch (e) { /* 忽略损坏的本地缓存 */ }
  }

  function applyRows(rows) {
    var by = {};
    rows.forEach(function (r) {
      if (COLLECTIONS.indexOf(r.collection) < 0) return;
      (by[r.collection] = by[r.collection] || []).push(r);
    });
    ARRAYS.forEach(function (c) {
      var rs = by[c] || [];
      rs.sort(function (a, b) { return ((a.data && a.data.__ord) || 0) - ((b.data && b.data.__ord) || 0); });
      D.S[c] = rs.map(function (r) { return r.data; });
    });
    if (by.settings && by.settings.length) {
      var s = D.clone(by.settings[0].data || {});
      s.system = s.system || (window.SEED.settings.system);
      s.models = s.models || (window.SEED.settings.models);
      s.profile = localProfile();
      D.S.settings = s;
    }
    ensureIds();
  }
  function upsertLocal(r) {
    var c = r.collection, d = r.data;
    if (!d) return false;
    if (c === 'settings') {
      var s = D.clone(d); s.profile = localProfile(); D.S.settings = s; return true;
    }
    if (ARRAYS.indexOf(c) < 0) return false;
    var arr = D.S[c] || (D.S[c] = []);
    var idx = -1;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === r.entity_id) { idx = i; break; }
    if (d.__ord === undefined) d.__ord = -Date.now();
    if (idx >= 0) arr[idx] = d; else arr.unshift(d);
    arr.sort(function (a, b) { return (a.__ord || 0) - (b.__ord || 0); });
    return true;
  }

  async function seedCloud() {
    // 唯一事实源：当前内置官方知识库。旧 Demo 曾在本地缓存里存过虚构产品数据，
    // 若浏览器残留该缓存，绝不能把它写回企业云端覆盖真实产品资料。
    var fresh = D.clone(window.SEED);
    ARRAYS.forEach(function (c) { D.S[c] = D.clone(fresh[c] || []); });
    D.S.settings = D.clone(fresh.settings);
    D.S.settings.profile = localProfile();
    ensureIds();
    var rows = [];
    ARRAYS.forEach(function (c) {
      (D.S[c] || []).forEach(function (o, i) {
        if (o.__ord === undefined) o.__ord = i;
        rows.push({ collection: c, entity_id: o.id, data: serializeData(c, o), updated_at: new Date().toISOString(), updated_by: D.me.id });
      });
    });
    rows.push({ collection: 'settings', entity_id: 'main', data: serializeData('settings', D.S.settings), updated_at: new Date().toISOString(), updated_by: D.me.id });
    var stamp = new Date().toISOString();
    rows.push({ collection: '__meta', entity_id: 'init', data: { at: D.now(), by: D.me.name }, updated_at: stamp, updated_by: D.me.id });
    rows.push({ collection: '__meta', entity_id: 'schema', data: { version: DATA_VERSION, product: (window.DATA_SOURCE || {}).product || '', at: D.now() }, updated_at: stamp, updated_by: D.me.id });
    for (var i = 0; i < rows.length; i += 40) {
      var res = await cloud.database.from('workspace_entities').upsert(rows.slice(i, i + 40), { onConflict: 'collection,entity_id' });
      if (res.error) throw new Error(errMsg(res.error, '初始化企业数据失败'));
    }
    applyRows(rows);
    await D.audit('载入官方知识库', 'workspace_entities', '共 ' + rows.length + ' 条业务实体，产品事实来自 DJI 官方公开资料，数据版本 ' + DATA_VERSION);
  }

  D.syncInit = async function () {
    ensureIds();
    var r = await cloud.database.from('workspace_entities')
      .select('collection,entity_id,data,updated_at,updated_by').limit(5000);
    if (r.error) throw new Error(errMsg(r.error, '读取企业数据失败'));
    if (!r.data || !r.data.length) {
      await seedCloud();
    } else {
      // 旧版本（虚构产品事实）云端实体必须整体替换，不能与新官方知识库混用。
      // 检测到旧版业务实体时整体重建，保证云端只保留当前官方知识库版本。
      var metaRow = null, hasBusiness = false;
      r.data.forEach(function (row) {
        if (row.collection === '__meta' && row.entity_id === 'schema') metaRow = row;
        if (COLLECTIONS.indexOf(row.collection) >= 0) hasBusiness = true;
      });
      var cloudVersion = metaRow && metaRow.data && metaRow.data.version;
      if (hasBusiness && cloudVersion !== DATA_VERSION) {
        var del = await cloud.database.from('workspace_entities').delete().gte('collection', 'a');
        if (del.error) throw new Error(errMsg(del.error, '清理旧版业务数据失败'));
        D.S = D.clone(window.SEED);
        D.S.ui = D.defaultUI();
        D.S.settings.profile = localProfile();
        ensureIds();
        await seedCloud();
        await D.audit('升级业务数据版本', 'workspace_entities', '旧版虚构产品数据已替换为 DJI 官方公开资料知识库，版本 ' + DATA_VERSION);
        lastSnapshot = snapshot();
        lastPullAt = new Date(Date.now() - 1500).toISOString();
        D.saveLocal();
        return;
      }
      applyRows(r.data);
    }
    D.S.settings.profile = localProfile();
    lastSnapshot = snapshot();
    lastPullAt = new Date(Date.now() - 1500).toISOString();
    D.saveLocal();
  };

  function schedulePush() {
    if (!D.ready || !D.me) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushDiff, 550);
  }
  async function pushDiff() {
    if (!D.ready || D.syncInfo.pushing || !D.me) return;
    var cur = snapshot(), prev = lastSnapshot || {};
    var upserts = [], deletes = [];
    Object.keys(cur).forEach(function (k) { if (prev[k] !== cur[k]) upserts.push(k); });
    Object.keys(prev).forEach(function (k) { if (!(k in cur)) deletes.push(k); });
    if (!upserts.length && !deletes.length) return;
    D.syncInfo.pushing = true; D.syncInfo.state = 'syncing'; paintSync();
    try {
      var stamp = new Date().toISOString();
      var rows = upserts.map(function (k) {
        var p = splitKey(k), obj = findObj(p.c, p.id);
        if (obj && obj.__ord === undefined) obj.__ord = -Date.now();
        return { collection: p.c, entity_id: p.id, data: serializeData(p.c, obj), updated_at: stamp, updated_by: D.me.id };
      });
      for (var i = 0; i < rows.length; i += 30) {
        var res = await cloud.database.from('workspace_entities').upsert(rows.slice(i, i + 30), { onConflict: 'collection,entity_id' });
        if (res.error) throw new Error(errMsg(res.error, '保存失败：没有写入权限或网络异常'));
      }
      for (var j = 0; j < deletes.length; j++) {
        var q = splitKey(deletes[j]);
        var del = await cloud.database.from('workspace_entities').delete().eq('collection', q.c).eq('entity_id', q.id);
        if (del.error) throw new Error('删除业务数据失败：' + errMsg(del.error));
      }
      lastSnapshot = snapshot();
      D.syncInfo.state = 'ok'; D.syncInfo.last = D.now(); D.syncInfo.error = '';
      lastPullAt = new Date(Date.now() - 1500).toISOString();
    } catch (e) {
      D.syncInfo.state = 'error'; D.syncInfo.error = errMsg(e);
      D.toast('云端保存失败：' + D.syncInfo.error, 'error');
    } finally {
      D.syncInfo.pushing = false; paintSync();
    }
  }
  D.pushNow = pushDiff;

  function isEditing() {
    var a = document.activeElement;
    return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable);
  }
  async function pullRemote() {
    if (!D.ready || D.syncInfo.pushing || !D.me) return;
    try {
      var r = await cloud.database.from('workspace_entities')
        .select('collection,entity_id,data,updated_at,updated_by')
        .gt('updated_at', lastPullAt).limit(1000);
      lastPullAt = new Date().toISOString();
      if (r.error || !r.data || !r.data.length) return;
      var pending = {};
      var cur = snapshot(), prev = lastSnapshot || {};
      Object.keys(cur).forEach(function (k) { if (prev[k] !== cur[k]) pending[k] = true; });
      var changed = 0;
      r.data.forEach(function (row) {
        var key = row.collection + '|' + row.entity_id;
        if (pending[key] || row.updated_by === D.me.id) return;
        if (upsertLocal(row)) changed++;
      });
      if (!changed) return;
      lastSnapshot = snapshot(); D.saveLocal();
      if (!isEditing()) D.render();
      else D.toast('同事更新了 ' + changed + ' 条业务数据，输入结束后会自动刷新', 'ai');
    } catch (e) { /* 轮询失败静默，下次再试 */ }
  }
  function startPull() { clearInterval(pullTimer); pullTimer = setInterval(pullRemote, 12000); }
  D.pullNow = async function () {
    lastPullAt = new Date(Date.now() - 60000).toISOString();
    await pullRemote();
    D.toast('已同步团队成员的最新变更', 'success');
  };

  function paintSync() {
    var el = document.getElementById('sync-chip');
    if (!el) return;
    var s = D.syncInfo;
    var map = { idle: ['已连接', 'ok'], syncing: ['同步中…', 'busy'], ok: ['已同步 ' + (s.last || ''), 'ok'], error: ['同步失败', 'err'] };
    var m = map[s.state] || map.idle;
    el.className = 'sync-chip ' + m[1];
    el.innerHTML = '<span class="sync-dot"></span>' + E(m[0]);
  }
  D.paintSync = paintSync;

  /* ---------- 保存：本地即时 + 云端增量 ---------- */
  var baseSave = D.save;
  D.save = function () {
    D.saveLocal();
    schedulePush();
  };
  D.saveLocalOnly = function () { D.saveLocal(); };
  D.baseSave = baseSave;

  /* ---------- 模型 ---------- */
  D.loadModels = async function () {
    try {
      var r = await cloud.llm.models.list();
      var list = Array.isArray(r) ? r : (r && Array.isArray(r.data) ? r.data : []);
      D.models = list.filter(function (m) {
        if (!m || m.disabled === true || m.enabled === false) return false;
        // 图像 / 视频模型不提供对话能力，不列入可选范围
        return !/(image|video|kling|t2i|i2i)/i.test(String(m.id || ''));
      });
    } catch (e) { D.models = []; }
    return D.models;
  };
  D.pickModel = function () {
    var chosen = D.S.settings && D.S.settings.system && D.S.settings.system.modelId;
    if (chosen && D.models.some(function (m) { return m.id === chosen; })) return chosen;
    if (!D.models.length) return '';
    var prefer = ['auto', 'fast-model', 'balanced-model', 'hy4free', 'hunyuan-chat'];
    for (var i = 0; i < prefer.length; i++) {
      var hit = D.models.find(function (m) { return m.id === prefer[i]; });
      if (hit) return hit.id;
    }
    return D.models[0].id;
  };

  /* ---------- Prompt：由「质量与知识优化」模块真正驱动 ---------- */
  var PROMPT_MAP = { qa: 'pm3', listing: 'pm2', service: 'pm1', social: 'pm5', influencer: 'pm4', parse: 'pm3' };

  /* Listing Optimizer 规则常量。
     来源：用户提供的 listing-optimizer 工作流文本，内置为工作台规则；
     不是 Amazon 官方实时规则库，也未加载其 references/*.md（这些文件不在本项目中）。
     类目上限、后台词字节上限均为可配置的经验默认值，需在卖家后台按实际类目核实。 */
  var LISTING_RULES = [
    '你是 Amazon Listing 内容编辑。目标：同时兼顾 A9/A10 关键词检索与 Rufus 对话式发现，输出可直接人工复核的合规文案。',
    '【事实纪律】只能使用下方「产品事实」和「官方知识切片」中的信息。目标受众、差异化卖点、材质、密封结构、配件、容量、认证等若未给出，一律视为未知：不得编造、不得套用示例（矩形/方形/组合、玻璃保鲜盒等均为示例，不是本产品事实），并在 complianceNotes 中列为待确认。不得出现竞品品牌名。',
    '【标题】结构 [Brand] [Primary Keyword Phrase], [Key Feature], [Secondary Feature] - [Size/Count/Variant]；不超过 {{title_limit}} 字符；核心信息放在前 70-80 字符（移动端优先）；主关键词位于前 80 字符内；包含品牌；禁用 ! $ ? _ { } ^ ¬ ¦；任何单词重复不得超过 2 次；禁止促销与主观表述（best / #1 / free shipping / sale / guaranteed）；不要全大写；每个实词首字母大写；至少回答一个买家隐含问题。',
    '【五点】恰好 5 条，每条为 "Header: Body" 格式，五个角度互不重叠：1 主要收益与使用场景、2 品质与材料、3 易用与维护、4 包含物与具体规格数字、5 适用人群与信任信号。每条把功能连接到买家可识别的真实使用场景；自然融入 2-3 个关键词；单条少于 200 字符，5 条合计少于 1000 bytes；禁止 emoji、™ ® € 等特殊符号、全大写、句末句号、保证/退款话术、竞品名；不得与标题重复信息。',
    '【描述】不超过 {{description_limit}} 字符；按 Problem → Solution → Specifics → Objections → Confidence 五步展开，短段落（每段 2-3 句）；不得逐字重复五点；补充标题与五点未覆盖的次要长尾词与使用场景；纯文本，无 HTML 标签、URL、价格、评价或促销承诺；处理该类目最常见的 1-2 个买家疑虑；{{aplus_note}}。',
    '【后台搜索词】只收录未出现在标题/五点/描述中的词：同义词、替代表达、使用场景词、常见误拼{{spanish_note}}；按搜索价值从高到低排列；单个空格分隔，无逗号、无标点、无重复词、无竞品名、无 ASIN/UPC、无主观词；UTF-8 字节数不超过 {{backend_limit}}（建议控制在 235 以内留出安全余量），在 backendNotes 中自行说明字节口径。',
    '【Rufus 优化】每个段落都要能回答买家的一个具体问题（是什么、适合谁、什么时候用、和什么兼容、有什么限制），在 rufusNotes 中逐条列出本稿可回答的买家问题及所在位置；不要虚构 Amazon 的排序效果数据。',
    '{{variation_block}}',
    '【输出】只返回一个 JSON 对象，字段：title(字符串)、bullets(恰好 5 条字符串数组)、description(字符串)、aplus(字符串)、backendTerms(字符串)、rufusNotes(字符串数组)、complianceNotes(字符串数组)、backendNotes(字符串数组)、differentiationNotes(字符串数组)。目标语言正文内不得出现中文字符；合规与说明类字段可用中文。'
  ].join('\n');
  var PROMPT_FALLBACK = {
    qa: '仅依据提供的知识片段回答，每个事实结论后标注引用编号 [n]。片段不足时明确说明「知识库暂无该信息」，不得推测。',
    listing: '按工作台内置的 Amazon Listing Optimizer 规则生成 {{country}} 站 {{lang}} 标题、5 条五点、产品描述、A+ 模块与后台搜索词，并返回 Rufus 与合规说明；参数数值必须与中文官方事实源一致，正文禁止中文字符与绝对化表述。',
    service: '依据知识片段按排障流程撰写客户回复，只使用片段中的事实，不承诺赔付，免责表述标注待人工确认。',
    social: '将中文原稿改写为目标语言，保留卖点事实，按目标市场习惯调整语气，禁止中文残留。',
    influencer: '引用红人近期内容说明匹配理由，禁止模板化开场白，仅使用已核实的公开商务联系方式。',
    parse: '依据文档正文生成结构化知识切片，不要编造原文没有的参数。'
  };
  D.promptFor = function (scene) {
    var p = D.byId(D.S.prompts || [], PROMPT_MAP[scene]);
    if (p && p.status !== '停用' && p.content) return p.content;
    return PROMPT_FALLBACK[scene] || '你是企业知识助手，请准确、简洁地回答。';
  };
  D.fillPrompt = function (tpl, vars) {
    return String(tpl).replace(/\{\{(\w+)\}\}/g, function (_, k) { return vars[k] === undefined ? '' : String(vars[k]); });
  };

  /* ---------- 最小真实 RAG：官方知识切片 → BM25-lite + 别名扩展 → 上下文 ---------- */
  function tokenize(s) {
    var out = [], t = String(s || '').toLowerCase();
    (t.match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g) || []).forEach(function (w) { if (w.length > 1) out.push(w); });
    (String(s || '').match(/[\u4e00-\u9fa5]+/g) || []).forEach(function (seg) {
      if (seg.length === 1) { out.push(seg); return; }
      for (var i = 0; i < seg.length - 1; i++) out.push(seg.slice(i, i + 2));
    });
    return out;
  }
  // 中英文 / 简称 → 官方标准术语。仅用于查询扩展，不改写知识切片，避免污染事实源。
  var RAG_ALIAS = [
    { re: /(pocket\s*3|op3|osmo|大疆|dji|口袋云台|灵眸)/i, add: 'Osmo Pocket 3 官方 参数 1 英寸 CMOS' },
    { re: /(电池|电量|续航|battery|mAh|充电|快充|charge)/i, add: '1300 mAh 166 分钟 工作时间 16 分钟 80% 32 分钟 100% 65W PD' },
    { re: /(4k|120fps|240fps|慢动作|slow motion|帧率|fps)/i, add: '4K/120fps 仅慢动作模式 1080p/240fps 8 倍 22 分钟 18 分钟' },
    { re: /(保修|保証|保固|warranty|garantie|售后|policy)/i, add: '主机 12 个月 增广镜 3 个月 保修期 自收到商品当日起算 DJI Care' },
    { re: /(激活|激活不了|activate|activation|mimo|连不上|连接手机|配对)/i, add: 'DJI Mimo app 激活 蓝牙 Wi-Fi OTG USB-C 网络摄像头' },
    { re: /(存储|内存|sd|microsd|素材|导出|export|exfat|拆分|16\s?gb)/i, add: '无内置存储 microSD 1TB exFAT 16GB 无损拆分 UHS-I Speed Grade 3' },
    { re: /(尺寸|重量|weight|dimension|克|毫米|mm)/i, add: '179 g 139.7 42.2 33.5 mm 尺寸 重量' },
    { re: /(屏幕|screen|display|旋转屏|触摸屏|横竖)/i, add: '2 英寸 旋转触摸屏 556 314 700 尼特 OLED' },
    { re: /(传感器|sensor|cmos|画质|像素|iso|对焦|镜头)/i, add: '1 英寸 CMOS 940 万像素 ISO 50-6400 全像素疾速对焦 20 mm f/2.0' },
    { re: /(美颜|glamour|beauty|拍照|照片模式)/i, add: '美颜 仅视频模式 4K/60fps 1080p/30fps 照片模式不支持' },
    { re: /(套装|combo|creator|配件|清单|包装|mic\s*2|收音)/i, add: '全能套装 DJI Mic 2 发射器 增广镜 续航手柄 迷你三脚架 收纳包 DJI OsmoAudio' },
    { re: /(直播|livestream|rtmp|摄像头|webcam|息屏|audio zoom|hdmi)/i, add: 'RTMP 直播 网络摄像头 息屏录制 Audio Zoom HDMI 不支持' },
    { re: /(云台|gimbal|增稳|防抖|跟随|activetrack)/i, add: '三轴云台机械增稳 抖动抑制量 ±0.005° 智能跟随 6.0 180.0°/秒' },
    { re: /(温度|temperature|工作温度|d-log|log|hlg|色彩)/i, add: '工作温度 0 至 40 °C 充电 5 至 45 °C 10-bit D-Log M HLG' }
  ];
  D.ragTrace = null;
  D.retrieve = function (query, topK) {
    topK = topK || 5;
    var q = String(query || '');
    var slices = [];
    (D.S.docs || []).forEach(function (d) {
      var ss = (d.slices || []).slice();
      if (!ss.length && d.content) {
        String(d.content).split(/\n+/).filter(function (x) { return x.trim().length > 8; }).slice(0, 6)
          .forEach(function (x, i) { ss.push({ id: d.id + '-auto' + i, text: x.slice(0, 200) }); });
      }
      ss.forEach(function (s) {
        slices.push({ docId: d.id, docTitle: d.title, sku: d.sku, type: d.type, country: d.country,
          lang: d.lang, sliceId: s.id, text: s.text || '', score: 0,
          source: d.source || '', sourceDate: d.sourceDate || '', verified: !!d.verified, kind: d.kind || '' });
      });
    });
    if (!slices.length) { D.ragTrace = { query: q, at: new Date().toISOString(), aliases: [], hits: [] }; return []; }
    var qt = tokenize(q);
    var matched = [], extra = '';
    RAG_ALIAS.forEach(function (a) { if (a.re.test(q)) { matched.push(a.add); extra += ' ' + a.add; } });
    var et = tokenize(extra);
    var N = slices.length, df = {}, tf = [];
    slices.forEach(function (s) {
      var toks = tokenize(s.docTitle + ' ' + s.text);
      var m = {}; toks.forEach(function (t) { m[t] = (m[t] || 0) + 1; });
      Object.keys(m).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
      tf.push(m);
    });
    function weight(i, term, factor) {
      var f = tf[i][term] || 0;
      if (!f) return 0;
      var idf = Math.log(1 + (N - (df[term] || 1) + 0.5) / ((df[term] || 1) + 0.5));
      return factor * idf * (f * 2.2) / (f + 1.2);
    }
    slices.forEach(function (s, i) {
      var score = 0;
      qt.forEach(function (t) { score += weight(i, t, 1); });
      et.forEach(function (t) { score += weight(i, t, 0.42); });
      if ((s.docTitle || '').toLowerCase().indexOf(q.toLowerCase()) >= 0) score += 1.2;
      // 官方来源加权只对「实际命中查询词」的切片生效；否则无关问题会被全部召回，
      // 模型将收到不相关上下文，违背「检索不到就如实说明」的约束。
      if (score > 0 && s.verified) score += 0.15;
      s.score = score;
    });
    var hits = slices.filter(function (s) { return s.score > 0; })
      .sort(function (a, b) { return b.score - a.score; }).slice(0, topK);
    D.ragTrace = {
      query: q, at: new Date().toISOString(),
      aliases: matched, sliceCount: slices.length, topK: topK, hits: hits
    };
    return hits;
  };
  D.refScores = {};
  D.refContext = function (hits) {
    if (!hits.length) return '（本次检索未命中知识切片；请如实说明知识库暂无该信息，不要推测）';
    return hits.map(function (h, i) {
      return '[' + (i + 1) + '] 资料《' + h.docTitle + '》 SKU=' + h.sku + ' 分类=' + h.type +
        ' 片段=' + h.sliceId + ' 来源=' + (h.source || '企业内部规范') +
        (h.sourceDate ? ' 采集日期=' + h.sourceDate : '') + '\n' + h.text;
    }).join('\n\n');
  };
  D.ragTraceHtml = function () {
    var t = D.ragTrace;
    if (!t) return '';
    if (!t.hits.length) return '<div class="rag-trace empty">本次检索未命中知识切片，模型应回答「知识库暂无该信息」。</div>';
    return '<div class="rag-trace"><div class="rt-head">' +
      '<b>本次检索链路（可核对）</b><span>切片库 ' + (t.sliceCount || 0) + ' 条 · 召回 Top ' + t.hits.length +
      (t.aliases && t.aliases.length ? ' · 别名扩展 ' + t.aliases.length + ' 组' : '') + '</span></div>' +
      t.hits.map(function (h, i) {
        return '<div class="rt-row"><span class="rt-idx">' + (i + 1) + '</span><div class="rt-main">' +
          '<div class="rt-title">' + E(h.docTitle) + ' <span class="mono tiny faint">' + E(h.sliceId) + '</span>' +
          (h.verified ? '<span class="rt-src ok">官方来源</span>' : '<span class="rt-src">内部规范</span>') +
          '<span class="rt-score">得分 ' + h.score.toFixed(2) + '</span></div>' +
          '<div class="rt-text">' + E(h.text) + '</div>' +
          (h.source ? '<a class="rt-link" href="' + E(h.source) + '" target="_blank" rel="noopener noreferrer">查看官方来源 ↗</a>' :
            '<span class="rt-link muted">企业内部文档，无外部来源</span>') +
          '</div></div>';
      }).join('') + '</div>';
  };
  D.refIdsFrom = function (hits, text) {
    var used = {}, out = [];
    String(text || '').replace(/\[(\d+)\]/g, function (_, n) { used[n] = true; return ''; });
    hits.forEach(function (h, i) {
      if (used[i + 1] && out.indexOf(h.docId) < 0) out.push(h.docId);
      D.refScores[h.docId] = Math.min(98, Math.round(62 + h.score * 9));
    });
    if (!out.length) hits.slice(0, 3).forEach(function (h) { if (out.indexOf(h.docId) < 0) out.push(h.docId); });
    return out;
  };

  /* ---------- 真实模型调用 ---------- */
  D.ai = {};
  D.ai.chat = async function (opts) {
    var model = D.pickModel();
    if (!model) throw new Error('暂无可用模型，请前往「设置 — 模型配置」查看模型列表');
    var payload = {
      model: model,
      messages: [{ role: 'system', content: opts.system || 'You are a helpful assistant. Be concise and helpful.' }]
        .concat(opts.messages || []),
      stream: true,
      stream_options: { include_usage: true },
      temperature: opts.temperature === undefined ? 0.4 : opts.temperature
    };
    if (opts.json) payload.response_format = { type: 'json_object' };
    if (opts.conversationId) payload.conversationId = opts.conversationId;
    if (opts.signal) payload.signal = opts.signal;
    var text = '', usage = null;
    var stream = cloud.llm.chat.completions.create(payload);
    for await (var chunk of stream) {
      var ch = chunk && chunk.choices && chunk.choices[0];
      var delta = ch && ch.delta;
      if (delta && delta.content) { text += delta.content; if (opts.onDelta) opts.onDelta(delta.content); }
      if (chunk && chunk.usage) usage = chunk.usage;
    }
    return { text: text, usage: usage, model: model };
  };
  D.ai.json = async function (opts) {
    var res;
    try { res = await D.ai.chat(Object.assign({}, opts, { json: true })); }
    catch (e) {
      if ((e && e.error && e.error.code || '').indexOf('auth_') === 0 ||
          (e && e.error && e.error.code || '').indexOf('quota_') === 0) throw e;
      res = await D.ai.chat(Object.assign({}, opts, { json: false }));
    }
    var t = (res.text || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var start = t.indexOf('{'), end = t.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('模型未返回结构化结果，请重试');
    try { return { data: JSON.parse(t.slice(start, end + 1)), usage: res.usage, model: res.model }; }
    catch (e) { throw new Error('结构化结果解析失败，请重试或切换模型'); }
  };
  D.ai.answer = async function (question, lang, history, onDelta) {
    var hits = D.retrieve(question, 5);
    var sys = D.fillPrompt(D.promptFor('qa'), { answer_lang: D.langName(lang) }) +
      '\n\n【硬性约束】\n· 只能使用下列知识片段中的事实；不得编造参数、政策或日期。\n' +
      '· 每个事实结论后标注引用编号 [n]，编号对应下方片段序号。\n' +
      '· 回答语言：' + D.langName(lang) + '。若回答语言不是中文，正文之后另起一段以「中文对照：」给出中文意思。\n' +
      '· 片段不足时明确写「知识库暂无该信息」，并建议补充资料，不要推测。\n' +
      '· 不要输出任何中文到外文正文内部。\n\n【检索到的知识片段】\n' + D.refContext(hits);
    var msgs = (history || []).slice(-8).map(function (m) {
      return { role: m.role === 'ai' ? 'assistant' : 'user', content: m.text };
    });
    msgs.push({ role: 'user', content: question });
    var res = await D.ai.chat({ system: sys, messages: msgs, temperature: 0.2, onDelta: onDelta, conversationId: 'qa-' + (D.S.ui.qa.sessionId || 's') });
    await D.aiLog('知识问答', res.model, res.usage, 'ok');
    var parts = String(res.text || '').split(/中文对照[：:]/);
    return { text: parts[0].trim(), zhNote: parts.length > 1 ? parts.slice(1).join('中文对照：').trim() : '',
      refs: D.refIdsFrom(hits, res.text), lang: lang, hits: hits, model: res.model };
  };
  D.ai.listing = async function (p, country, lang, tone, kw, types, opt) {
    opt = opt || {};
    var facts = [];
    (p.specs || []).forEach(function (r) { if (Array.isArray(r)) facts.push(r.join('：')); });
    (p.features || []).forEach(function (f) {
      var l = window.LOCALIZED && window.LOCALIZED[f];
      if (l && l.zh) facts.push(l.zh);
    });
    // 事实源补上官方知识切片（真实检索，不是固定塞入），让标题/五点里的限定条件可追溯
    var hits = D.retrieve((p.name || '') + ' ' + (p.sku || '') + ' ' + (kw || ''), 4);
    var titleLimit = Number(opt.titleLimit) || 200;
    var backendLimit = 249, descriptionLimit = 2000;
    var variation = opt.variation || null;
    var variationBlock = variation ? [
      '【变体子体差异化模式】本稿只针对子体 ' + (variation.child || '未填写') + '，父体 ' + (variation.parent || '未填写') + '。',
      '· 已确认的子体属性（只可使用这些字段）：' + (variation.confirmed || '无') + '；未列出的 set_name / shape / count / capacity 一律视为未知。',
      '· 共用构造确认为：' + (variation.shared || '未确认') + '。仅当材质与结构确实全家族一致时，第 2、3 条五点才可沿用家族表述，否则必须在 complianceNotes 中标注待确认并避免断言。',
      '· 第 4 条五点必须完全子体化，写出已确认的规格/数量差异及由该差异真实支撑的收益；第 1、5 条使用场景贴合该子体定位；描述必须去掉父体继承措辞，按该子体重写价值主张。',
      '· 后台词只保留适用于该子体的词，剔除其他子体专属词。在 differentiationNotes 写明：沿用了哪些家族表述、新增了哪些子体角度、仍待确认哪些事实。'
    ].join('\n') : '【变体】本次为单品模式，不涉及变体子体差异化。';

    var ruleVars = {
      title_limit: titleLimit, description_limit: descriptionLimit, backend_limit: backendLimit,
      country: country, lang: D.langName(lang),
      aplus_note: opt.brandRegistered === '是'
        ? '该卖家已品牌注册：在 aplus 字段给出 A+ Content 模块方案，并说明描述供检索、A+ 供转化'
        : (opt.brandRegistered === '否' ? '该卖家未品牌注册，不要假设可发布 A+ Content，aplus 字段留空并说明原因' : '品牌注册状态未知，不要假设可发布 A+ Content，须在 complianceNotes 标注待确认'),
      spanish_note: country === 'US' ? '、US 站常用西班牙语同义词（仅在确属同义词时加入）' : '',
      variation_block: variationBlock
    };
    var sys = D.fillPrompt(D.promptFor('listing'), {
      product_spec_zh: (p.descZh || p.name) + '\n参数表：\n' + facts.join('\n'),
      country: country, lang: D.langName(lang), char_limit: titleLimit,
      category: opt.category || '未指定类目', keywords: kw || '未提供', marketplace: country,
      tone: tone || '专业可信', backend_limit: backendLimit
    }) + '\n\n【产品事实（唯一数值来源）】\n' + (p.descZh || p.name) + '\n参数表：\n' + facts.join('\n') +
      '\n\n【检索到的官方知识切片】\n' + D.refContext(hits) +
      '\n\n【站点与任务参数】目标语言 ' + D.langName(lang) + '；站点 ' + country + '；类目 ' + (opt.category || '未指定') +
      '（标题上限 ' + titleLimit + ' 字符）；语气 ' + (tone || '专业可信') + '；核心关键词 ' + (kw || '未提供') +
      '；本次生成范围 ' + (types || '全部内容') + '。\n' +
      '· 目标语言正文不得出现任何中文字符或中文标点；所有数值必须来自上方事实或官方切片，不得新增、换算或省略单位。\n' +
      '· 遵守当地广告与平台用语规范，禁止健康功效承诺、绝对化表述、赔付承诺与竞品名。\n' +
      '\n【Amazon Listing Optimizer 强制规则（工作台内置，优先于上方模板）】\n' + D.fillPrompt(LISTING_RULES, ruleVars);
    var res = await D.ai.json({ system: sys, messages: [{ role: 'user', content: '请为 SKU ' + p.sku + ' 生成 ' + country + ' 站 ' + D.langName(lang) + ' 的完整 Listing，按强制规则只返回 JSON 对象。' }], temperature: 0.5 });
    await D.aiLog('Listing 生成', res.model, res.usage, 'ok');
    function arr(k) { return Array.isArray(res.data[k]) ? res.data[k].map(String).filter(Boolean) : []; }
    return {
      title: String(res.data.title || ''), bullets: arr('bullets'),
      description: String(res.data.description || ''), aplus: String(res.data.aplus || ''),
      backendTerms: String(res.data.backendTerms || ''),
      rufusNotes: arr('rufusNotes'), complianceNotes: arr('complianceNotes'),
      backendNotes: arr('backendNotes'), differentiationNotes: arr('differentiationNotes'),
      refs: hits.slice(0, 4).map(function (h) { return h.docId; }), model: res.model
    };
  };
  D.ai.service = async function (t, onDelta) {
    var p = D.product(t.productId) || {};
    var pol = (D.S.policies || []).filter(function (x) { return x.country === t.country || x.country === 'ALL'; });
    var flow = (D.S.troubleshooting || []).filter(function (x) { return (x.productId || 'ALL') === t.productId || x.productId === 'ALL'; });
    var hits = D.retrieve(t.type + ' ' + (t.messages || []).map(function (m) { return m.text; }).join(' '), 4);
    var sys = D.fillPrompt(D.promptFor('service'), { target_lang: D.langName(t.draftLang || 'en') }) +
      '\n\n【工单上下文】\n客户问题：' + (t.messages || []).filter(function (m) { return m.from === 'customer'; }).map(function (m) { return m.text; }).join(' / ') +
      '\n产品：' + (p.name || t.sku) + '\n' +
      '\n【售后政策】\n' + (pol.length ? pol.map(function (x) { return x.title + '：' + (x.points || []).join('；'); }).join('\n') : '无') +
      '\n【排障流程】\n' + (flow.length ? flow.map(function (x) { return x.name + '：' + (x.steps || []).join(' → '); }).join('\n') : '无') +
      '\n【知识片段】\n' + D.refContext(hits) +
      '\n\n只返回 JSON 对象：{"text":"面向客户的外语回复正文","zh":"中文意思对照"}。外语正文内不得出现中文。';
    var res = await D.ai.json({ system: sys, messages: [{ role: 'user', content: '请起草回复，语种 ' + D.langName(t.draftLang || 'en') }], temperature: 0.3, onDelta: onDelta });
    await D.aiLog('客服草稿', res.model, res.usage, 'ok');
    return { text: String(res.data.text || ''), zh: String(res.data.zh || ''), refs: hits.slice(0, 3).map(function (h) { return h.docId; }), model: res.model };
  };
  D.ai.social = async function (campaign, lang, product) {
    var sys = D.fillPrompt(D.promptFor('social'), { lang: D.langName(lang) }) +
      '\n\n【硬性约束】\n· 忠实改写下方中文原稿的语义与卖点，不新增事实与数值。\n' +
      '· 目标市场：' + campaign.country + '；渠道：' + (campaign.channels || []).join(' / ') + '；客群：' + (campaign.audience || '') + '。\n' +
      '· 正文不得含中文字符。只返回 JSON：{"text":"目标语言正文","zh":"中文意思对照"}。' +
      (product ? '\n· 关联产品：' + product.name + '（' + product.sku + '）。' : '');
    var res = await D.ai.json({ system: sys, messages: [{ role: 'user', content: '中文原稿：\n' + (campaign.draftZh || campaign.goal || '') }], temperature: 0.6 });
    await D.aiLog('社媒改写', res.model, res.usage, 'ok');
    return { text: String(res.data.text || ''), zh: String(res.data.zh || ''), model: res.model };
  };
  D.ai.outreach = async function (inf, lang, product) {
    var sys = D.fillPrompt(D.promptFor('influencer'), {
      creator_recent_video: inf.recent || '', lang: D.langName(lang)
    }) + '\n\n【硬性约束】\n· 引用红人近期内容《' + (inf.recent || '') + '》的具体点说明匹配理由，禁止模板化开场白。\n' +
      '· 只能使用档案中已核实的公开商务联系方式，不得索要隐私信息。\n' +
      '· 按 ' + inf.country + ' 的规则说明广告标注要求（如 #ad / Anzeige / PR）。\n' +
      '· 产品：' + (product ? product.name + '（' + product.sku + '）' : '待定') + '，参数只取自下方事实。\n' +
      '· 正文不得含中文字符。只返回 JSON：{"text":"邀约正文","zh":"中文意思对照"}。';
    var res = await D.ai.json({ system: sys, messages: [{ role: 'user', content: '红人：' + inf.name + ' / ' + inf.platform + ' / ' + inf.niche + ' / ' + inf.country }], temperature: 0.7 });
    await D.aiLog('红人邀约', res.model, res.usage, 'ok');
    return { text: String(res.data.text || ''), zh: String(res.data.zh || ''), model: res.model };
  };

  /* ---------- 程序化合规校验 ---------- */
  D.compliance = {};
  D.compliance.check = function (text, opt) {
    opt = opt || {};
    var issues = [], t = String(text || '');
    if (!t.trim()) return { ok: false, issues: [{ level: 'warn', msg: '内容为空' }] };
    if (opt.lang && opt.lang !== 'zh' && /[\u4e00-\u9fa5]/.test(t)) {
      issues.push({ level: 'error', msg: '目标语言正文含中文字符（' + (t.match(/[\u4e00-\u9fa5]/g) || []).length + ' 处），外发前必须清除' });
    }
    var absolutes = /\b(best|no\.?\s?1|100%\s?(safe|guaranteed)|guaranteed|cure|miracle|top[- ]?rated)\b|最(好|强|优|佳)|第一品牌|绝对安全|永久|包治|彻底治愈/gi;
    var hit = t.match(absolutes);
    if (hit) issues.push({ level: 'error', msg: '含绝对化或功效承诺用语：' + Array.from(new Set(hit)).slice(0, 4).join('、') });
    if (opt.product) {
      var fact = JSON.stringify(opt.product.specs || []) + ' ' + (opt.product.descZh || '') + ' ' + JSON.stringify(opt.product.titles || {});
      // 事实源扩展到全部「官方来源」知识切片，参数与限定条件都能被程序化核对
      (D.S.docs || []).forEach(function (d) {
        if (!d.verified) return;
        fact += ' ' + (d.content || '') + ' ' + (d.slices || []).map(function (s) { return s.text || ''; }).join(' ');
      });
      var nums = t.match(/\d+(?:[.,]\d+)?\s*(?:fps|nits|Mbps|GB|TB|GHz|MHz|ml|bar|mAh|mm|cm|kg|W|w|g|°C|℃|°|%|个月|年|小时|分钟|英寸|万像素|尼特)/gi) || [];
      var unknown = nums.filter(function (n) {
        var v = n.replace(/\s/g, '').toLowerCase();
        return fact.toLowerCase().indexOf(v.replace(/[\s,]/g, '')) < 0;
      });
      if (unknown.length) issues.push({ level: 'warn', msg: '以下数值未在官方事实源中找到，请人工核实：' + Array.from(new Set(unknown)).slice(0, 5).join('、') });
    }
    // 限定条件完整性：官方参数必须带条件，否则视为高风险
    if (/\b4k\/120\s?fps|4k\s?120/i.test(t) && !/slow\s?motion|慢动作|zeitlupe|ralenti/i.test(t)) {
      issues.push({ level: 'warn', msg: '提到 4K/120fps 但未注明「仅慢动作模式」，请补充官方限定条件' });
    }
    if (/\b166\s?(分钟|mins?|min\b)/i.test(t) && !/1080p\/24|25\s?°?\s?c|wi-?fi|息屏|screen off|labor/i.test(t)) {
      issues.push({ level: 'warn', msg: '提到 166 分钟续航但未注明官方测试条件（25 °C / 1080p/24fps / 关闭 Wi-Fi 且息屏）' });
    }
    if (opt.country === 'DE' && /advertis|werbung/i.test(opt.purpose || '')) {
      issues.push({ level: 'warn', msg: '德国站合作内容需标注 Anzeige / Werbung' });
    }
    return { ok: !issues.some(function (i) { return i.level === 'error'; }), issues: issues };
  };
  D.compliance.html = function (res) {
    if (!res) return '';
    if (!res.issues.length) return '<div class="compliance ok">' + D.icon('check', 14) + '程序化校验通过：无中文残留、无绝对化用语、参数可追溯</div>';
    return '<div class="compliance ' + (res.ok ? 'warn' : 'bad') + '"><b>程序化校验 ' + (res.ok ? '提示' : '未通过') + '</b>' +
      res.issues.map(function (i) { return '<div class="ci ' + i.level + '">· ' + E(i.msg) + '</div>'; }).join('') + '</div>';
  };

  /* ---------- Listing Optimizer 程序化自检：真实计算字符数 / UTF-8 字节数 / 结构规则 ---------- */
  function utf8Bytes(s) {
    var t;
    try { t = encodeURIComponent(String(s == null ? '' : s)); }
    catch (e) { return String(s == null ? '' : s).length; }
    return t.replace(/%[0-9A-F]{2}/gi, 'x').length;
  }
  var BAN_CHARS = /[!$?_{}^¬¦]/;
  var PROMO = /\b(best|no\.?\s?1|#1|100%\s?safe|guaranteed|guarantee|free shipping|sale|amazing|top[- ]?rated|miracle|cure)\b|免费|包邮|第一品牌|最好|绝对/gi;
  var STOPWORDS = { a: 1, an: 1, the: 1, and: 1, or: 1, for: 1, with: 1, to: 1, in: 1, of: 1, on: 1, is: 1, at: 1, by: 1, your: 1, and1: 1 };
  function words(s) {
    return (String(s || '').toLowerCase().match(/[a-z][a-z0-9'-]*/g) || []).filter(function (w) { return !STOPWORDS[w]; });
  }
  D.listingAudit = function (doc, opt) {
    doc = doc || {}; opt = opt || {};
    var title = String(doc.title || ''), bullets = Array.isArray(doc.bullets) ? doc.bullets.map(String).filter(function (b) { return b.trim(); }) : [];
    var desc = String(doc.description || ''), backend = String(doc.backendTerms || '');
    var titleLimit = Number(opt.titleLimit) || 200, backendLimit = 249, descLimit = 2000;
    var checks = [];
    function add(level, section, msg) { checks.push({ level: level, section: section, msg: msg }); }
    var visible = [title, bullets.join('\n'), desc, String(doc.aplus || '')].join('\n');

    /* 标题 */
    if (!title.trim()) add('error', '标题', '标题为空');
    if (title.length > titleLimit) add('error', '标题', '标题 ' + title.length + ' 字符，超过当前类目上限 ' + titleLimit + ' 字符');
    else add('ok', '标题', title.length + ' / ' + titleLimit + ' 字符（移动端前 70-80 字符请人工确认）');
    var primary = String(opt.kw || '').split(/[,，]/)[0].trim().toLowerCase();
    if (!primary) add('warn', '标题', '未提供核心关键词，无法检查「主关键词位于前 80 字符」');
    else if (title.toLowerCase().slice(0, 80).indexOf(primary) < 0) add('warn', '标题', '主关键词「' + primary + '」不在标题前 80 字符内');
    if (BAN_CHARS.test(title)) add('error', '标题', '含平台禁用字符（! $ ? _ { } ^ ¬ ¦）：' + (title.match(new RegExp(BAN_CHARS.source, 'g')) || []).join(' '));
    if (/[\u4e00-\u9fa5]/.test(title)) add('error', '标题', '标题含中文字符');
    var promoTitle = title.match(PROMO);
    if (promoTitle) add('error', '标题', '含促销 / 绝对化表述：' + Array.from(new Set(promoTitle)).slice(0, 4).join('、'));
    var dup = {}, repeated = [];
    words(title).forEach(function (w) { dup[w] = (dup[w] || 0) + 1; if (dup[w] === 3) repeated.push(w); });
    if (repeated.length) add('warn', '标题', '以下单词重复超过 2 次：' + repeated.slice(0, 4).join('、'));
    if (/\b[A-Z]{4,}\s+[A-Z]{4,}/.test(title)) add('warn', '标题', '出现连续全大写单词，建议改为首字母大写');

    /* 五点 */
    if (bullets.length !== 5) add('error', '五点', '当前 ' + bullets.length + ' 条，规范要求恰好 5 条');
    var bulletBytes = bullets.map(function (b) { return utf8Bytes(b); }).reduce(function (a, b) { return a + b; }, 0);
    if (bulletBytes > 1000) add('warn', '五点', '五点合计 ' + bulletBytes + ' bytes，超过建议的 1000 bytes 索引上限');
    else add('ok', '五点', bullets.length + ' 条 · 合计 ' + bulletBytes + ' / 1000 bytes');
    bullets.forEach(function (b, i) {
      var n = i + 1;
      var colon = b.indexOf(':');
      if (colon < 1 || colon > 60) add('warn', '五点', '第 ' + n + ' 条缺少 "Header: Body" 结构（冒号前需为简短小标题）');
      if (b.length > 200) add('warn', '五点', '第 ' + n + ' 条 ' + b.length + ' 字符，超过单条 200 字符建议值');
      if (/[.!?]\s*$/.test(b)) add('warn', '五点', '第 ' + n + ' 条句末带句号，规范建议不加句末标点');
      if (/[™®€\uD800-\uDBFF]/.test(b)) add('warn', '五点', '第 ' + n + ' 条含特殊符号或 emoji');
      var pb = b.match(PROMO);
      if (pb) add('error', '五点', '第 ' + n + ' 条含促销 / 保证类表述：' + Array.from(new Set(pb)).slice(0, 3).join('、'));
      if (/\b(refund|money back|warranty claim|guarantee)\b/i.test(b)) add('warn', '五点', '第 ' + n + ' 条出现退款 / 保证话术，Amazon 禁止在五点中承诺');
    });

    /* 描述 */
    if (!desc.trim()) add('warn', '描述', '产品描述为空');
    else if (desc.length > descLimit) add('error', '描述', '描述 ' + desc.length + ' 字符，超过 2000 字符上限');
    else add('ok', '描述', desc.length + ' / 2000 字符');
    if (/<[a-z\/][^>]*>/i.test(desc)) add('error', '描述', '描述含 HTML 标签，Amazon 描述要求纯文本');
    if (/(https?:\/\/|www\.)/i.test(desc)) add('error', '描述', '描述含 URL');
    if (/([$€£¥]\s?\d|\bprice\b)/i.test(desc)) add('warn', '描述', '描述疑似含价格或定价表述');
    bullets.forEach(function (b, i) {
      var head = b.slice(0, 40).trim();
      if (head.length > 24 && desc.indexOf(head) >= 0) add('warn', '描述', '描述逐字复用了第 ' + (i + 1) + ' 条五点的开头，规范要求扩展而非重复');
    });

    /* 后台搜索词 */
    var bb = utf8Bytes(backend);
    if (!backend.trim()) add('warn', '后台词', '后台搜索词为空，模型可能未返回该字段');
    else if (bb > backendLimit) add('error', '后台词', '后台词 ' + bb + ' bytes，超过 ' + backendLimit + ' bytes 上限');
    else if (bb > 235) add('warn', '后台词', '后台词 ' + bb + ' bytes，已超过建议的 235 bytes 安全余量（上限 ' + backendLimit + '）');
    else add('ok', '后台词', bb + ' / ' + backendLimit + ' bytes（建议 ≤235）');
    if (/[,;.!?"']/.test(backend)) add('error', '后台词', '后台词含逗号或标点，规范要求仅用单个空格分隔');
    if (/\bB0[A-Z0-9]{8}\b/.test(backend) || /\b\d{12}\b/.test(backend)) add('error', '后台词', '后台词含 ASIN / UPC');
    var pbk = backend.match(PROMO);
    if (pbk) add('error', '后台词', '后台词含主观 / 促销词：' + Array.from(new Set(pbk)).slice(0, 3).join('、'));
    var seen = {}, dupBack = [];
    words(backend).forEach(function (w) { if (seen[w]) dupBack.push(w); seen[w] = 1; });
    if (dupBack.length) add('warn', '后台词', '后台词重复：' + Array.from(new Set(dupBack)).slice(0, 4).join('、'));
    var visibleWords = {}, overlap = [];
    words(visible).forEach(function (w) { visibleWords[w] = 1; });
    words(backend).forEach(function (w) { if (visibleWords[w] && overlap.indexOf(w) < 0) overlap.push(w); });
    if (overlap.length) add('warn', '后台词', '与可见文案重复（浪费字节）：' + overlap.slice(0, 5).join('、'));
    if (opt.country === 'US') add('info', '后台词', 'US 站可补充西语同义词与常见误拼，但需人工确认词形是否准确');

    /* 复用既有事实 / 语言 / 绝对化校验 */
    var comp = D.compliance.check(visible, { lang: opt.lang, country: opt.country, product: opt.product });
    comp.issues.forEach(function (i) { add(i.level, '合规', i.msg); });
    if (!comp.issues.length) add('ok', '合规', '无中文残留、无绝对化用语、参数可追溯');

    var errors = checks.filter(function (c) { return c.level === 'error'; }).length;
    var warns = checks.filter(function (c) { return c.level === 'warn'; }).length;
    return {
      ok: errors === 0, errors: errors, warns: warns, checks: checks, compliance: comp,
      stats: {
        titleChars: title.length, titleLimit: titleLimit, bulletCount: bullets.length,
        bulletBytes: bulletBytes, descriptionChars: desc.length, backendBytes: bb, backendLimit: backendLimit
      }
    };
  };
  D.listingAuditHtml = function (res) {
    if (!res) return '<div class="lst-audit-empty">点击「生成内容」或编辑下方文案后，这里会显示实时自检结果。</div>';
    var s = res.stats;
    var stats = '<div class="lst-stats">' + [
      ['标题', s.titleChars + ' / ' + s.titleLimit + ' 字符'],
      ['五点', s.bulletCount + ' 条 · ' + s.bulletBytes + ' / 1000 bytes'],
      ['描述', s.descriptionChars + ' / 2000 字符'],
      ['后台词', s.backendBytes + ' / ' + s.backendLimit + ' bytes']
    ].map(function (x) { return '<div class="lst-stat"><span>' + x[0] + '</span><b>' + E(x[1]) + '</b></div>'; }).join('') + '</div>';
    var order = { error: 0, warn: 1, info: 2, ok: 3 };
    var rows = res.checks.slice().sort(function (a, b) { return order[a.level] - order[b.level]; }).map(function (c) {
      if (c.level === 'ok') return '';
      var label = { error: '不通过', warn: '待确认', info: '提示' }[c.level];
      return '<div class="lst-check ' + c.level + '"><span class="lst-ck-tag">' + label + '</span><span class="lst-ck-sec">' + E(c.section) + '</span><span>' + E(c.msg) + '</span></div>';
    }).join('');
    return stats + '<div class="lst-checks">' + (rows || '<div class="lst-check ok"><span class="lst-ck-tag">通过</span><span>结构、字数与字节自检全部通过</span></div>') + '</div>' +
      '<div class="lst-note">' + D.icon('info', 13) + '<div><b>规则来源与边界</b>：以上为工作台内置的 Listing Optimizer 工作流规则与程序化计算（字符数、UTF-8 字节数、结构、禁语、与可见文案重复词），由真实模型生成内容后本地校验；类目标题上限为经验默认值、非 Amazon 官方实时规则，A9/A10 索引与 Rufus 收录效果未做任何平台侧验证，上线前须在卖家后台按实际类目核实。</div></div>';
  };

  /* 定向升级 Listing Prompt：只更新 pm2 一条实体，不重建 / 不清空业务数据 */
  D.upgradeListingPrompt = function () {
    var tpl = window.LISTING_PROMPT_V6;
    if (!tpl || !D.S.prompts) return false;
    var p = D.byId(D.S.prompts, 'pm2');
    if (p && p.version === tpl.version) return false;
    if (!p) D.S.prompts.push(D.clone(tpl));
    else Object.keys(tpl).forEach(function (k) { p[k] = tpl[k]; });
    D.save();
    return true;
  };

  /* ---------- 数据管理 ---------- */
  D.exportData = function () {
    var out = { exportedAt: new Date().toISOString(), workspace: 'LUMORA AI Workspace' };
    COLLECTIONS.forEach(function (c) { out[c] = D.S[c]; });
    var blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lumora-workspace-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    D.audit('导出企业数据', 'workspace', '导出全部业务集合为 JSON');
  };
  D.clearWorkspace = async function () {
    lastSnapshot = {};
    var r = await cloud.database.from('workspace_entities').delete().gte('collection', 'a').select('collection,entity_id');
    if (r.error) throw new Error(errMsg(r.error, '清空失败'));
    ARRAYS.forEach(function (c) { D.S[c] = []; });
    D.S.settings = D.clone(window.SEED.settings); D.S.settings.profile = localProfile();
    D.S.ui = D.defaultUI();
    lastSnapshot = snapshot(); D.saveLocal();
    await D.audit('清空业务数据', 'workspace_entities', '正式启用空工作台，移除全部示例业务实体');
    D.render();
  };
  D.loadSample = async function () {
    var seed = D.clone(window.SEED);
    ARRAYS.forEach(function (c, ci) { (seed[c] || []).forEach(function (o, i) { o.__ord = i; }); D.S[c] = seed[c] || []; });
    D.S.settings = seed.settings; D.S.settings.profile = localProfile(); D.S.ui = D.defaultUI();
    ensureIds();
    var cleared = await cloud.database.from('workspace_entities').delete().gte('collection', 'a');
    if (cleared.error) throw new Error(errMsg(cleared.error, '清除旧业务实体失败'));
    lastSnapshot = {};
    await pushDiff();
    await D.audit('载入知识库', 'workspace_entities', '载入 DJI 官方公开资料知识库与演练业务数据');
    D.render();
  };

  /* ---------- 动态文案兜底：规范化运行时拼接的提示文本 ---------- */
  var REPL = [
    ['模拟结果 · 未接入真实模型', '真实模型生成'],
    ['生成结果为模拟', '真实模型生成'],
    ['模拟 AI 结果', '真实模型生成'],
    ['模拟生成', '模型生成'],
    ['模拟草稿', 'AI 草稿'],
    ['模拟解析', '文件解析'],
    ['模拟检索', '知识检索'],
    ['模拟回答', '模型回答'],
    ['模拟发送', '标记已发送'],
    ['模拟结果', '模型生成结果'],
    ['（模拟）', '（状态变更）'],
    ['本 Demo', '本系统'],
    ['Demo 数据', '示例业务数据'],
    ['演示数据', '示例业务数据'],
    ['未接入真实模型与后端', '已接入企业云端服务'],
    ['未接入服务端数据库', '已写入企业云数据库'],
    ['未接入真实模型调用', '已驱动真实模型调用']
  ];
  D.finalize = function (html) {
    var s = String(html || '');
    REPL.forEach(function (p) { s = s.split(p[0]).join(p[1]); });
    return s;
  };
  D.afterRender = function () {
    paintSync();
    var bs = document.querySelectorAll('.mock-banner');
    Array.prototype.forEach.call(bs, function (el) {
      el.className = 'real-banner';
      var ic = el.querySelector('svg');
      if (ic && ic.parentNode && !ic.parentNode.classList.contains('rb-icon')) {
        var sp = document.createElement('span');
        sp.className = 'rb-icon';
        ic.parentNode.insertBefore(sp, ic);
        sp.appendChild(ic);
      }
    });
    var foot = document.querySelector('.qa-footnote');
    if (foot) foot.textContent = '按 Ctrl + Enter 快速发送 · 回答由云端模型结合企业知识库生成，引用可追溯';
    if (D.lastCompliance && ['listing', 'social', 'influencer', 'service'].indexOf(D.S.ui.module) >= 0) {
      var view = document.querySelector('.view');
      if (view) {
        var box = document.createElement('div');
        box.innerHTML = D.compliance.html(D.lastCompliance);
        view.insertBefore(box.firstChild, view.firstChild);
      }
    }
  };

  /* ---------- 动作守卫：角色限制已取消，只保留审计记录 ---------- */
  var WRITE_ACTIONS = /^(qa\.(send|regenerate|new|delete|session|qaSave)|listing\.(generate|saveVersion|submitReview|approve|reject|loadVersion|new)|social\.(generate|save|new|touch|status|send)|infl\.(generate|save|send|verify|follow|new)|service\.(setStatus|saveDraft|regenDraft|addCustomer|send|clearDraft|new)|kb\.(parse\.submit|edit\.submit|delete|status|publish)|rec\.(new|edit|del|star|restore)|set\.|qa\.badcase\.|qa\.gap\.|qa\.retrieve\.|qa\.prompt\.)/;
  D.guard = function () { return true; };
  function wrapHandler(name, fn) {
    return function () {
      if (WRITE_ACTIONS.test(name)) D.audit(name, '', '共享工作区的业务操作');
      try {
        var r = fn.apply(this, arguments);
        if (r && typeof r.catch === 'function') r.catch(function (e) {
          console.error('[action] ' + name, e);
          D.toast('操作失败：' + errMsg(e), 'error');
        });
        return r;
      } catch (e) { console.error('[action] ' + name, e); D.toast('操作失败：' + errMsg(e), 'error'); }
    };
  }
  Object.keys(D.handlers).forEach(function (n) { D.handlers[n] = wrapHandler(n, D.handlers[n]); });
  var baseOn = D.on;
  D.on = function (name, fn) { baseOn(name, wrapHandler(name, fn)); };

  /* ---------- 引用卡：显示真实检索得分 ---------- */
  var baseRefCards = D.refCards;
  D.refCards = function (refs, opts) {
    var html = String(baseRefCards(refs, opts));
    var i = 0;
    return html.replace(/class="score">\d+%/g, function () {
      var id = (refs || [])[i++];
      return 'class="score">' + (D.refScores[id] || 88) + '%';
    });
  };

  /* ---------- 生成中的全局状态条（放在 #app 之外，重绘不会冲掉） ---------- */
  D.aiWorking = function (text) {
    var root = document.getElementById('ai-working-root'); if (!root) return;
    root.innerHTML = '<div class="ai-working"><span class="ai-spin"></span><span>' + E(text || '模型正在生成…') + '</span></div>';
  };
  D.aiDone = function () { var root = document.getElementById('ai-working-root'); if (root) root.innerHTML = ''; };

  /* ---------- 知识入库：正文抽取 + 知识切片（原件云存储需账号会话） ---------- */
  var TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|html?|log|xml|yaml|yml)$/i;
  var MAX_UPLOAD = 10 * 1024 * 1024;
  function inferMeta(name) {
    var lower = String(name || '').toLowerCase();
    var lang = /ja|jp|日本|日本語/.test(lower) ? 'ja' : /de|deutsch|德国|德语|deu/.test(lower) ? 'de' : /fr|fran|法国|法语/.test(lower) ? 'fr' : /en|eng|英语/.test(lower) ? 'en' : 'zh';
    var country = lang === 'ja' ? 'JP' : lang === 'de' ? 'DE' : lang === 'fr' ? 'FR' : 'US';
    var skuHit = name.match(/DJI-OP3-(?:STD|COMBO|BH|WA)|DJI-MIC2-TX|OP3|MIC2|POCKET\s?3/i);
    var skuMap = { OP3: 'DJI-OP3-STD', 'POCKET3': 'DJI-OP3-STD', MIC2: 'DJI-MIC2-TX' };
    var raw = skuHit ? skuHit[0].toUpperCase().replace(/\s/g, '') : 'ALL';
    var sku = skuMap[raw] || (raw.indexOf('DJI-') === 0 ? raw : (raw ? 'DJI-OP3-STD' : 'ALL'));
    var type = /faq|问答|常见问题/.test(lower) ? 'FAQ' : /说明书|manual|取扱/.test(lower) ? '说明书' :
      /参数|spec|datenblatt/.test(lower) ? '产品参数' : /政策|policy|richtlinie/.test(lower) ? '售后政策' :
      /排查|troubleshoot|故障/.test(lower) ? '故障排查' : /sop|流程|规范/.test(lower) ? '企业 SOP' : '产品知识';
    return { lang: lang, country: country, sku: sku, type: type };
  }
  function chunkText(text, max) {
    var paras = String(text || '').split(/\n\s*\n|\r\n\s*\r\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var out = [], buf = '';
    paras.forEach(function (p) {
      if ((buf + '\n' + p).length > (max || 240) && buf) { out.push(buf); buf = ''; }
      if (p.length > (max || 240) * 1.6) {
        for (var i = 0; i < p.length; i += (max || 240)) out.push(p.slice(i, i + (max || 240)));
      } else buf = buf ? buf + '\n' + p : p;
    });
    if (buf) out.push(buf);
    return out.slice(0, 24).map(function (t, i) {
      return { id: 's' + (i + 1), text: t, tokens: Math.max(12, Math.round(t.length / 2)) };
    });
  }
  // 原件云存储需要账号会话；免登录共享工作区下自动降级，仅探测一次避免重复失败请求
  var storageAvailable = null;
  D.uploadKnowledge = async function (file) {
    if (!file) throw new Error('未选择文件');
    if (file.size > MAX_UPLOAD) throw new Error('文件超过 10 MB，请拆分后再上传');
    if (!D.me || !D.ready) throw new Error('工作区尚未连接完成，请稍后重试');
    var meta = inferMeta(file.name || '');
    var safe = String(file.name || 'file').replace(/[^A-Za-z0-9._\-\u4e00-\u9fa5]/g, '_').slice(-80);
    var path = cloud.storage.sharedPath(D.me.id, 'knowledge/' + Date.now() + '-' + safe);
    var storageUploaded = false, storageNote = '';
    if (storageAvailable === false) {
      storageNote = '原件云存储需要账号会话，当前共享工作区未启用；仅正文与知识切片入库。';
    } else {
      try {
        var up = await cloud.storage.upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
        if (up && up.error) throw new Error(errMsg(up.error, '文件上传失败'));
        storageUploaded = true;
        storageAvailable = true;
      } catch (e) {
        storageAvailable = false;
        storageNote = '原件未上传到云存储（' + errMsg(e, '当前共享工作区未启用原件云存储') + '）；仅正文与知识切片入库。';
      }
    }
    var text = '', parsedText = false;
    if (TEXT_EXT.test(file.name || '')) {
      try { text = (await file.text()).slice(0, 120000); parsedText = true; } catch (e) { text = ''; }
    }
    var slices = parsedText && text.trim() ? chunkText(text) : [];
    return {
      name: file.name || '未命名文件', size: file.size || 0, mime: file.type || '未知类型',
      lang: meta.lang, country: meta.country, sku: meta.sku, type: meta.type,
      date: D.now(), slices: slices, content: text, parsedText: parsedText,
      storagePath: storageUploaded ? path : '', storageUploaded: storageUploaded,
      storageNote: storageNote, real: true
    };
  };
  D.ai.parseDoc = async function (text, meta) {
    var sys = D.fillPrompt(D.promptFor('parse'), {}) +
      '\n\n依据下方文档正文，抽取 4~8 条可独立检索的知识切片。每条必须是原文事实，不得改写数值、不得编造。' +
      '只返回 JSON：{"slices":[{"text":"切片正文（不超过 160 字）"}]}。\n\n【文档正文】\n' + String(text || '').slice(0, 16000);
    var res = await D.ai.json({ system: sys, messages: [{ role: 'user', content: '请生成知识切片，文档：' + (meta && meta.name || '') }], temperature: 0.2 });
    await D.aiLog('文档切片', res.model, res.usage, 'ok');
    var arr = Array.isArray(res.data.slices) ? res.data.slices : [];
    return arr.filter(function (s) { return s && String(s.text || '').trim(); }).slice(0, 8).map(function (s, i) {
      var t = String(s.text).trim();
      return { id: 'ai' + (i + 1), text: t, tokens: Math.max(12, Math.round(t.length / 2)) };
    });
  };

  /* ---------- 成员、审计、用量 ---------- */
  D.members = async function () {
    var r = await cloud.database.from('profiles').select('user_id,name,email,role,dept,status,created_at').order('created_at', { ascending: true }).limit(200);
    if (r.error) throw new Error(errMsg(r.error, '读取成员列表失败'));
    return r.data || [];
  };
  D.setMember = async function (userId, patch) {
    var r = await cloud.database.from('profiles').update(patch).eq('user_id', userId).select();
    if (r.error) throw new Error(errMsg(r.error, '更新成员失败'));
    if (!r.data || !r.data.length) throw new Error('未找到对应的云端档案');
    return r.data[0];
  };
  D.auditRows = async function (limit) {
    var r = await cloud.database.from('audit_log').select('actor_name,action,target,detail,created_at').order('created_at', { ascending: false }).limit(limit || 60);
    if (r.error) throw new Error(errMsg(r.error, '读取审计日志失败'));
    return r.data || [];
  };
  D.usageRows = async function (limit) {
    var r = await cloud.database.from('ai_usage').select('actor_name,scene,model_id,prompt_tokens,completion_tokens,status,created_at').order('created_at', { ascending: false }).limit(limit || 60);
    if (r.error) throw new Error(errMsg(r.error, '读取模型用量失败'));
    return r.data || [];
  };
  D.usageSummary = async function () {
    var r = await cloud.database.from('ai_usage').select('scene,prompt_tokens,completion_tokens,status').limit(1000);
    if (r.error) return { calls: 0, tokens: 0, failed: 0 };
    var rows = r.data || [];
    return {
      calls: rows.length,
      tokens: rows.reduce(function (a, x) { return a + (x.prompt_tokens || 0) + (x.completion_tokens || 0); }, 0),
      failed: rows.filter(function (x) { return x.status !== 'ok'; }).length
    };
  };

  /* ---------- 启动：打开链接直接进入，不再有进入页 ---------- */
  D.boot = async function () {
    D.ready = false;
    var identity = loadIdentity();
    if (!identity) {
      var deviceId = rand8();
      identity = { id: 'guest-' + deviceId, name: '工作区成员', deviceId: deviceId };
      saveIdentity(identity);
    }
    try {
      D.showLoading('正在连接企业工作台…');
      D.me = { id: identity.id, name: identity.name || '工作区成员', status: 'active' };
      D.showLoading('正在加载企业数据与模型配置…');
      restoreLocalUI();
      await D.loadModels();
      await D.syncInit();
      if (!window.MODULES[D.S.ui.module]) D.S.ui.module = 'dashboard';
      D.saveLocal();
      D.ready = true;
      D.S.ui.popover = null;
      if (D.upgradeListingPrompt()) {
        D.audit('升级 Listing Prompt', 'pm2', '接入 Amazon Listing Optimizer 规范 ' + window.LISTING_PROMPT_V6.version + '，仅更新该条 Prompt 实体');
        D.render();
      }
      D.render();
      startPull();
      if (typeof D.loadAdminData === 'function') D.loadAdminData().catch(function (e) { console.warn('[admin-data]', e); });
      console.log('%c LUMORA · Workspace ', 'background:#1d4ed8;color:#fff;padding:3px 8px;border-radius:4px',
        '云端数据、真实模型与知识检索已就绪；免登录直接进入，不区分角色。');
    } catch (e) {
      console.error('[boot]', e);
      D.showFatal('无法连接企业工作台', errMsg(e, '云服务连接失败') + '。请检查网络后重试。', '重新连接');
    }
  };
  // 兼容旧入口：共享工作区没有登录态，也就没有退出动作
  D.signOut = async function () { D.toast('当前为免登录共享工作区，无需退出', 'success'); };
})();
