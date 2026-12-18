/* ============================================================
   enterprise.js — 把生成入口与设置页接入真实企业能力
   依赖：data / store / ui / cloud / views-*（本文件在它们之后加载）
   ============================================================ */
(function () {
  'use strict';
  var D = window.D, E = D.esc;
  var pendingUpload = null;

  D.aiBusy = false;
  D.lastCompliance = null;
  D.membersCache = [];
  D.auditCache = [];
  D.usageCache = [];
  D.usageStats = { calls: 0, tokens: 0, failed: 0 };

  /* 弹窗内容同样走企业版文案替换 */
  var baseModal = D.modal;
  D.modal = function (o) {
    if (o && D.finalize) {
      ['title', 'sub', 'body', 'foot'].forEach(function (k) {
        if (o[k]) o[k] = D.finalize(o[k]);
      });
    }
    return baseModal(o);
  };

  function meName() { return D.me ? D.me.name : (D.S.settings.profile.name || '成员'); }
  function fail(e, scene) {
    D.aiLog(scene || '模型调用', '', null, 'error', (e && e.error && e.error.code) || 'unknown');
    D.toast(D.llmError(e), 'error');
  }
  function busy(scene, text) {
    if (D.aiBusy) { D.toast('已有生成任务进行中，请等待完成后再试', 'warn'); return false; }
    D.aiBusy = true; D.aiWorking(text);
    return true;
  }
  function done() { D.aiBusy = false; D.aiDone(); }

  /* ==========================================================
     一、AI 知识问答：真实模型 + 知识切片检索 + 流式输出 + 引用回填
     ========================================================== */
  function liveBubble(aiIdx) {
    var list = document.querySelectorAll('#qa-chat .msg.ai .bubble');
    var el = list[aiIdx >= 0 ? aiIdx : list.length - 1];
    if (el) el.classList.add('streaming');
    return el;
  }
  function scrollChat() { var c = document.getElementById('qa-chat'); if (c) c.scrollTop = c.scrollHeight; }

  D.on('qa.send', async function () {
    var q = (D.draft('qa.input') || '').trim();
    if (!q) { D.toast('请先输入问题，或点击上方快捷提问', 'warn'); return; }
    if (!busy('qa', '正在检索企业知识库并生成回答…')) return;
    var s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId);
    if (!s) { D.handlers['qa.new'](); s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId); }
    var lang = D.S.ui.qa.answerLang || D.S.ui.qa.lang || 'zh';
    var hist = s.messages.slice(-8).map(function (m) { return { role: m.role, text: m.text }; });
    var m = { role: 'ai', text: '', time: D.now().slice(11), refs: [], lang: lang, mock: false, zhNote: '', pending: true, model: '' };
    s.messages.push({ role: 'user', text: q, time: D.now().slice(11), lang: lang });
    s.messages.push(m);
    if (s.messages.length === 2) { s.title = q.slice(0, 18) + (q.length > 18 ? '…' : ''); s.type = /SOP|流程|升级/.test(q) ? '企业 SOP' : (lang !== 'zh' ? '多语言问答' : '产品知识'); }
    s.lang = lang; s.updated = D.now();
    D.clearDraft('qa.input');
    D.save(); D.render();
    var bubble = liveBubble(-1);
    if (bubble) bubble.textContent = '正在检索知识切片…';
    try {
      var ans = await D.ai.answer(q, lang, hist, function (delta) {
        m.text += delta;
        if (bubble) { bubble.textContent = m.text; scrollChat(); }
      });
      m.text = ans.text; m.refs = ans.refs; m.lang = ans.lang; m.model = ans.model;
      m.zhNote = D.S.ui.qa.showZh ? ans.zhNote : '';
      delete m.pending;
      D.addRecord({ module: 'qa', type: '知识问答', title: s.title, productId: /全能套装|combo|creator|续航手柄/i.test(q) ? 'p2' : /增广镜|wide.?angle|光学/i.test(q) ? 'p5' : /mic\s*2|发射器|transmitter/i.test(q) ? 'p3' : /pocket|osmo|op3|电池|4k|激活|存储/i.test(q) ? 'p1' : 'ALL', status: '已完成', summary: '真实模型生成 · 模型 ' + ans.model + ' · 引用 ' + ans.refs.length + ' 份知识资料 · 回答语言 ' + D.langName(lang), ctx: { module: 'qa', sub: '知识问答', sessionId: s.id } });
      D.audit('AI 知识问答', s.id, '引用 ' + ans.refs.length + ' 份资料 · 模型 ' + ans.model);
      D.save(); D.render(); scrollChat();
      D.toast('已由云端模型生成回答，引用 ' + ans.refs.length + ' 份知识资料', 'ai');
    } catch (e) {
      m.text = '生成失败：' + D.llmError(e) + '\n\n请检查「设置 — 模型配置」中的模型是否可用，或点击重新生成。';
      m.refs = []; delete m.pending;
      fail(e, '知识问答');
      D.save(); D.render();
    } finally { done(); }
  });

  D.on('qa.regenerate', async function (el) {
    var s = D.byId(D.S.qaSessions, D.S.ui.qa.sessionId); if (!s) return;
    var idx = parseInt(el.dataset.idx, 10), m = s.messages[idx]; if (!m || m.role !== 'ai') return;
    var q = '';
    for (var i = idx - 1; i >= 0; i--) if (s.messages[i].role === 'user') { q = s.messages[i].text; break; }
    if (!q) { D.toast('找不到对应的提问', 'warn'); return; }
    if (!busy('qa', '正在重新生成回答…')) return;
    var lang = D.S.ui.qa.answerLang || m.lang || 'zh';
    var hist = s.messages.slice(0, idx).slice(-8).filter(function (x) { return !x.pending; }).map(function (x) { return { role: x.role, text: x.text }; });
    var aiIdx = s.messages.slice(0, idx).filter(function (x) { return x.role === 'ai'; }).length;
    m.text = ''; m.pending = true;
    D.save(); D.render();
    var bubble = liveBubble(aiIdx);
    try {
      var ans = await D.ai.answer(q, lang, hist, function (delta) {
        m.text += delta;
        if (bubble) { bubble.textContent = m.text; scrollChat(); }
      });
      m.text = ans.text; m.refs = ans.refs; m.lang = ans.lang; m.model = ans.model;
      m.zhNote = D.S.ui.qa.showZh ? ans.zhNote : '';
      m.regen = (m.regen || 1) + 1; m.time = D.now().slice(11);
      delete m.pending;
      s.updated = D.now(); D.save(); D.render();
      D.audit('重新生成回答', s.id, '第 ' + m.regen + ' 次 · 模型 ' + ans.model);
      D.toast('已由模型重新生成（第 ' + m.regen + ' 次）', 'ai');
    } catch (e) {
      m.text = '重新生成失败：' + D.llmError(e); delete m.pending;
      fail(e, '知识问答'); D.save(); D.render();
    } finally { done(); }
  });

  /* ==========================================================
     二、客服草稿：真实模型 + 工单上下文 + 政策/排障 + 合规校验
     ========================================================== */
  D.on('service.regenDraft', async function () {
    var t = D.ticket(D.S.ui.service.ticketId); if (!t) return;
    if (!busy('service', '正在按工单上下文生成外语回复草稿…')) return;
    var key = 'service.draft.' + t.id;
    try {
      var res = await D.ai.service(t);
      D.setDraft(key, res.text);
      t.draftZh = res.zh || '';
      t.draftRefs = res.refs || [];
      t.aiModel = res.model;
      D.lastCompliance = D.compliance.check(res.text, { lang: t.draftLang, country: t.country, product: D.product(t.productId) });
      t.complianceIssues = D.lastCompliance.issues.length;
      t.timeline.push({ time: D.shortNow(), text: '由云端模型生成 ' + D.langName(t.draftLang) + ' 回复草稿（需人工确认）' });
      D.addRecord({ module: 'service', type: '客服处理', title: t.code + ' · 模型生成 ' + D.langName(t.draftLang) + ' 草稿', productId: t.productId, country: t.country, status: '待人工确认', summary: '模型 ' + res.model + ' · 程序化校验 ' + (D.lastCompliance.ok ? '通过' : '发现 ' + D.lastCompliance.issues.length + ' 项问题'), ctx: { module: 'service', sub: '回复草稿管理', ticketId: t.id } });
      D.audit('生成客服草稿', t.code, '模型 ' + res.model);
      D.save(); D.render();
      D.toast('模型已生成草稿，程序化校验' + (D.lastCompliance.ok ? '通过' : '发现 ' + D.lastCompliance.issues.length + ' 项问题，请查看顶部提示'), D.lastCompliance.ok ? 'ai' : 'warn');
    } catch (e) { fail(e, '客服草稿'); }
    finally { done(); }
  });

  /* ==========================================================
     三、Listing / 社媒 / 红人邀约：真实结构化生成 + 合规校验
     ========================================================== */
  /* Listing Optimizer：真实模型生成四段式内容 + Rufus 说明 + 程序化自检。
     views-content.js 与这里的 handler 都委托本函数，不再有两套生成逻辑。 */
  D.generateListing = async function () {
    var u = D.S.ui.listing, o = D.listingOptions();
    var p = D.product(u.productId); if (!p) { D.toast('请先选择产品 SKU', 'warn'); return; }
    D.listingCfg().kw = o.kw;
    if (!busy('listing', '模型正在生成 ' + o.country + ' 站 ' + D.langName(o.lang) + ' 完整 Listing…')) return;
    try {
      var g = await D.ai.listing(p, o.country, o.lang, o.tone, o.kw, o.types, o);
      var only = {
        '仅标题': ['title'], '仅五点描述': ['bullets'], '仅产品描述': ['description'],
        '仅 A+ 内容': ['aplus'], '仅后台搜索词': ['backendTerms']
      }[o.types];
      var keys = only || ['title', 'bullets', 'description', 'aplus', 'backendTerms'];
      keys.forEach(function (k) {
        var target = k === 'backendTerms' ? 'backend' : k;
        D.setDraft(D.listingEdKey(target), k === 'bullets' ? (g.bullets || []).join('\n') : (g[k] || ''));
      });
      u.lastResult = {
        at: D.now(), model: g.model, productId: p.id, country: o.country, refs: g.refs || [],
        rufusNotes: g.rufusNotes || [], complianceNotes: g.complianceNotes || [],
        backendNotes: g.backendNotes || [], differentiationNotes: g.differentiationNotes || []
      };
      var audit = D.listingAudit(D.listingCurrentDoc(), {
        titleLimit: o.titleLimit, kw: o.kw, lang: o.lang, country: o.country, product: p
      });
      D.lastListingAudit = audit;
      D.lastCompliance = audit.compliance;
      u.generatedAt = D.now();
      D.addRecord({ module: 'listing', type: 'Listing 内容', title: p.name + ' · ' + o.country + ' 站完整 Listing 生成', productId: p.id, country: o.country, status: '草稿', summary: '模型 ' + g.model + ' · 标题 ' + audit.stats.titleChars + '/' + o.titleLimit + ' 字符 · 后台词 ' + audit.stats.backendBytes + '/249 bytes · 自检 ' + (audit.ok ? '通过' : audit.errors + ' 项不通过'), ctx: { module: 'listing', sub: 'Listing 内容生成', productId: p.id } });
      D.audit('生成 Listing 内容', p.sku + '/' + o.country, '模型 ' + g.model + ' · Listing Optimizer ' + o.category);
      D.save(); D.render();
      D.toast('已生成 ' + o.country + ' / ' + D.langName(o.lang) + ' 完整 Listing，自检' + (audit.ok ? (audit.warns ? '通过（' + audit.warns + ' 项待确认）' : '通过') : audit.errors + ' 项不通过，见自检面板'), audit.ok ? 'ai' : 'warn');
    } catch (e) { fail(e, 'Listing 生成'); }
    finally { done(); }
  };
  D.on('listing.generate', function () { return D.generateListing(); });

  D.on('social.generate', async function () {
    var u = D.S.ui.social, c = D.campaign(u.campaignId); if (!c) return;
    var key = 'social.draft.' + c.id;
    var zh = D.draft(key, c.draftZh); c.draftZh = zh; D.clearDraft(key);
    if (!zh.trim()) { D.toast('请先填写中文原稿', 'warn'); return; }
    var p = D.S.products.find(function (x) { return zh.indexOf(x.name) >= 0; }) || D.product('p1');
    if (!busy('social', '模型正在把中文原稿改写为 ' + D.langName(u.lang) + '…')) return;
    try {
      var g = await D.ai.social(c, u.lang, p);
      D.lastCompliance = D.compliance.check(g.text, { lang: u.lang, country: c.country, product: p });
      var exist = c.versions.find(function (v) { return v.lang === u.lang; });
      if (exist) { exist.text = g.text; exist.zh = g.zh; exist.status = '草稿'; exist.send = '未发送'; exist.updated = D.shortNow(); }
      else c.versions.push({ lang: u.lang, status: '草稿', send: '未发送', updated: D.shortNow(), text: g.text, zh: g.zh });
      D.addRecord({ module: 'social', type: '社媒内容', title: c.name + ' · ' + D.langName(u.lang) + ' 版本生成', productId: p.id, country: c.country, status: '草稿', summary: '模型 ' + g.model + ' 忠实改写中文原稿 · 含中文意思对照', ctx: { module: 'social', sub: '多语言内容管理', campaignId: c.id } });
      D.audit('生成社媒内容', c.name, '语言 ' + D.langName(u.lang) + ' · 模型 ' + g.model);
      D.save(); D.render();
      D.toast('已由模型生成 ' + D.langName(u.lang) + ' 版本', 'ai');
    } catch (e) { fail(e, '社媒改写'); }
    finally { done(); }
  });

  function matchProduct(inf) {
    var n = String((inf && inf.niche || '') + ' ' + (inf && inf.name || '')).toLowerCase();
    if (/续航|电池|battery|电源/.test(n)) return D.product('p4') || D.product('p1');
    if (/套装|combo|creator|配件/.test(n)) return D.product('p2') || D.product('p1');
    if (/收音|麦克风|mic|audio|访谈/.test(n)) return D.product('p3') || D.product('p1');
    return D.product('p1');
  }
  D.on('infl.generate', async function () {
    var u = D.S.ui.influencer, inf = D.influencer(u.influencerId); if (!inf) return;
    if (!inf.verified) { D.toast('该红人公开商务联系方式尚未核实，请先核实后再生成邀约', 'warn'); return; }
    var p = matchProduct(inf);
    if (!busy('influencer', '模型正在撰写 ' + D.langName(u.lang) + ' 个性化邀约…')) return;
    try {
      var g = await D.ai.outreach(inf, u.lang, p);
      D.setDraft('infl.outreach.' + inf.id + '.' + u.lang, g.text);
      if (!inf.outreach) inf.outreach = {};
      inf.outreach[u.lang] = g.text; inf.outreach.zh = g.zh;
      D.lastCompliance = D.compliance.check(g.text, { lang: u.lang, country: inf.country, purpose: 'advertisement' });
      D.addRecord({ module: 'influencer', type: '商务邀约', title: inf.name + ' · ' + D.langName(u.lang) + ' 邀约草稿生成', productId: p.id, country: inf.country, status: '草稿', summary: '模型 ' + g.model + ' 引用近期内容《' + (inf.recent || '') + '》说明匹配理由', ctx: { module: 'influencer', sub: '多语言邀约', influencerId: inf.id } });
      D.audit('生成红人邀约', inf.name, '语言 ' + D.langName(u.lang) + ' · 模型 ' + g.model);
      D.save(); D.render();
      D.toast('已由模型生成 ' + D.langName(u.lang) + ' 邀约草稿', 'ai');
    } catch (e) { fail(e, '红人邀约'); }
    finally { done(); }
  });

  /* ==========================================================
     四、知识库：真实文件上传 + 正文抽取 + 模型生成知识切片
     ========================================================== */
  function uploadModal(p) {
    var stored = !!p.storageUploaded;
    var storeNote = stored
      ? '原件已存入企业云存储：' + E(p.storagePath) + '。'
      : '原件未存入云存储（当前为无账号会话的共享工作区，仅正文与切片入库）。';
    var preview = p.slices.length
      ? p.slices.map(function (s) { return '<div class="slice"><div class="slice-head"><span class="mono">' + E(s.id) + ' · ' + s.tokens + ' tokens</span></div><div class="slice-body">' + E(s.text) + '</div></div>'; }).join('')
      : '<div class="callout warn">' + D.icon('alert', 14) + '<div>未从文件中读取到正文。PDF / DOCX 等二进制文件在浏览器端不做解析' + (stored ? '（原件已存入企业云存储）' : '，且当前共享工作区未启用原件云存储，不会保留原件') + '。请在加入知识库后，把正文粘贴到文档编辑区，再由模型生成知识切片。</div></div>';
    D.modal({
      title: '上传资料 · 真实解析结果', size: 'wide',
      sub: stored ? '文件已上传到企业云存储；文本类文件直接抽取正文并切分。' : '当前共享工作区未启用原件云存储；文本类文件读取正文并生成知识切片，正文与切片写入企业云数据库。',
      body: '<div class="real-banner"><span class="rb-icon">' + D.icon('check', 15) + '</span><div><b>文件解析结果</b>：' + storeNote + '下方切片' + (p.parsedText ? '来自文件真实正文' : '为空，需补充正文') + '，确认后以草稿状态加入知识库，需人工复核后才可生效。</div></div>' +
        (stored ? '' : '<div class="callout warn mb12">' + D.icon('alert', 13) + '<div>' + E(p.storageNote || '原件云存储需要账号会话，当前共享工作区未启用。') + '</div></div>') +
        '<div class="file-row">' + D.icon('file-text', 18) + '<div class="grow"><div class="strong small">' + E(p.name) + '</div><div class="tiny faint">' + (p.size / 1024).toFixed(1) + ' KB · ' + E(p.mime || '未知类型') + ' · 上传于 ' + E(p.date) + '</div></div>' + D.tag(stored ? '原件已上传' : '仅解析正文', stored ? 'green' : 'blue') + '</div>' +
        '<div class="form-grid g4 mt14">' + D.kv([['识别语言', D.langName(p.lang)], ['推断站点', p.country], ['关联 SKU', '<span class="mono">' + E(p.sku) + '</span>'], ['知识分类', D.tag(p.type, 'blue')]]) + '</div>' +
        '<div class="section-title tiny mt16 mb8">知识切片预览（' + p.slices.length + ' 条）</div>' + preview +
        '<div class="callout warn mt10">' + D.icon('alert', 13) + '<div>确认加入后将以<b>草稿</b>状态写入知识库，需人工复核参数与分类后才可标记为「已生效」。</div></div>',
      foot: '<button class="btn" data-action="modal.close">取消</button>' +
        (p.content && p.content.trim() ? '<button class="btn btn-ai" data-action="kb.parse.ai">' + D.icon('sparkles', 12) + '用模型重生成切片</button>' : '') +
        '<button class="btn btn-primary" data-action="kb.parse.submit">确认加入知识库</button>'
    });
  }
  D.on('kb.file', async function (el) {
    var f = el.files && el.files[0]; if (!f) return;
    el.value = '';
    D.aiWorking('正在读取文件正文并生成知识切片…');
    try {
      var parsed = await D.uploadKnowledge(f);
      pendingUpload = parsed;
      D.S.ui.knowledge.upload = {
        name: parsed.name, size: parsed.size, mime: parsed.mime, lang: parsed.lang, country: parsed.country,
        sku: parsed.sku, type: parsed.type, date: parsed.date, slices: parsed.slices.slice(0, 8),
        storagePath: parsed.storagePath, storageUploaded: parsed.storageUploaded,
        storageNote: parsed.storageNote || '', real: true
      };
      D.save(); uploadModal(parsed);
      D.audit('上传知识资料', parsed.name, parsed.storageUploaded ? '企业云存储 ' + parsed.storagePath : '仅正文与切片入库（原件云存储未启用）');
    } catch (e) { D.toast('上传失败：' + D.errMsg(e), 'error'); }
    finally { D.aiDone(); }
  });
  D.on('kb.parse.ai', async function () {
    if (!pendingUpload || !pendingUpload.content || !pendingUpload.content.trim()) { D.toast('没有可解析的正文', 'warn'); return; }
    if (!busy('parse', '模型正在依据文档正文生成知识切片…')) return;
    try {
      var slices = await D.ai.parseDoc(pendingUpload.content, { name: pendingUpload.name });
      if (slices.length) pendingUpload.slices = slices;
      D.S.ui.knowledge.upload.slices = pendingUpload.slices.slice(0, 8);
      D.save(); uploadModal(pendingUpload);
      D.toast('已由模型生成 ' + slices.length + ' 条知识切片', 'ai');
    } catch (e) { fail(e, '文档切片'); }
    finally { done(); }
  });
  D.on('kb.parse.submit', function () {
    var p = pendingUpload || D.S.ui.knowledge.upload; if (!p) { D.closeModal(); return; }
    var prod = D.S.products.find(function (x) { return x.sku === p.sku; });
    var doc = {
      id: D.uid('d'), title: p.name.replace(/\.[^.]+$/, ''), type: p.type,
      productId: prod ? prod.id : 'ALL', sku: p.sku, country: p.country, lang: p.lang,
      updated: D.now(), status: '草稿', owner: meName(), size: (p.size / 1024).toFixed(1) + ' KB', version: 'v1.0',
      storagePath: p.storagePath || '',
      content: p.content && p.content.trim() ? p.content.slice(0, 120000) :
        '【待补充正文】' + (p.storageUploaded ? '文件原件已存入企业云存储：' + (p.storagePath || '') + '。' : '当前共享工作区未启用原件云存储，未保留文件原件。') + '\n浏览器不解析 PDF / DOCX 等二进制正文，请在此处粘贴文档正文后，使用「用模型重生成切片」。',
      slices: (p.slices || []).map(function (s) { return { id: s.id, text: s.text, tokens: s.tokens }; }),
      roles: ['客服', 'Listing 编辑', '本地化组']
    };
    D.S.docs.unshift(doc);
    D.S.ui.knowledge.docId = doc.id; D.S.ui.knowledge.type = '全部资料'; D.S.ui.knowledge.upload = null;
    pendingUpload = null;
    D.logActivity('上传了 <b>' + E(doc.title) + '</b> 并生成 ' + doc.slices.length + ' 个知识切片（草稿）', 'v');
    D.addRecord({ module: 'knowledge', type: '知识维护', title: doc.title + ' · 上传并解析', productId: doc.productId, country: doc.country, status: '草稿', summary: (p.storageUploaded ? '文件已存入企业云存储' : '已读取正文（原件云存储未启用）') + '，生成 ' + doc.slices.length + ' 条知识切片，待人工复核', ctx: { module: 'knowledge', sub: '全部资料', docId: doc.id } });
    D.audit('加入知识库', doc.id, doc.title + ' · ' + doc.slices.length + ' 条切片');
    D.closeModal(); D.save(); D.render(); D.toast('资料已以「草稿」状态加入知识库', 'success');
  });

  /* ==========================================================
     五、知识检索测试：真实 BM25-lite（基于知识切片，不再随机打分）
     ========================================================== */
  function realRetrieve(q) {
    var hits = D.retrieve(q, 4);
    var top = hits.length ? hits[0].score : 1;
    var results = hits.map(function (h) {
      var d = D.doc(h.docId) || { title: h.docTitle, sku: h.sku, type: h.type };
      return { doc: d, slice: { id: h.sliceId, text: h.text }, score: Math.min(0.98, Math.max(0.06, (h.score / (top || 1)) * 0.92)) };
    });
    return { query: q, results: results, hit: results.length > 0, date: D.now(), real: true };
  }
  D.on('qa.retrieve.run', function () {
    var q = (D.draft('quality.testQuery', '') || '').trim() || 'Osmo Pocket 3 电池容量和续航条件';
    D.S.ui.quality.testQuery = q;
    D.S.ui.quality.testResult = realRetrieve(q);
    D.save(); D.render();
    D.toast('已完成知识切片检索：命中 ' + D.S.ui.quality.testResult.results.length + ' 条', 'ai');
  });
  D.on('qa.retrieve.quick', function (el) {
    var q = el.dataset.q;
    D.setDraft('quality.testQuery', q);
    D.S.ui.quality.testQuery = q;
    D.S.ui.quality.testResult = realRetrieve(q);
    D.save(); D.render();
  });
  D.on('qa.retrieve.save', function () {
    var r = D.S.ui.quality.testResult; if (!r || !r.results.length) { D.toast('当前检索没有命中切片，无法保存测试记录', 'warn'); return; }
    var first = r.results[0];
    D.S.retrievalTests.unshift({ id: D.uid('rt'), query: r.query, top1: first.slice.id + ' · ' + first.doc.title, score: +first.score.toFixed(2), hit: r.hit, date: D.now(), tester: meName() });
    D.addRecord({ module: 'quality', type: '检索测试', title: '知识检索测试：' + r.query, productId: 'ALL', country: 'ALL', status: r.hit ? '已完成' : '待补充', summary: 'BM25-lite 检索 Top1 相关度 ' + first.score.toFixed(2), ctx: { module: 'quality', sub: '知识检索测试' } });
    D.save(); D.render(); D.toast('测试记录已保存并写入工作记录', 'success');
  });

  /* ==========================================================
     六、企业管理数据（审计 / 模型用量）
     ========================================================== */
  D.loadAdminData = async function () {
    var jobs = [
      D.auditRows(60).then(function (x) { D.auditCache = x; }).catch(function () { D.auditCache = []; }),
      D.usageRows(60).then(function (x) { D.usageCache = x; }).catch(function () { D.usageCache = []; }),
      D.usageSummary().then(function (x) { D.usageStats = x; }).catch(function () { })
    ];
    await Promise.all(jobs);
    if (D.ready && D.S.ui.module === 'settings') D.render();
    return true;
  };

  /* ==========================================================
     七、系统设置：模型、数据、审计、能力边界
     ========================================================== */
  function profileView() {
    var p = D.S.settings.profile;
    return '<div class="split left-wide"><div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('user') + '工作区偏好</div></div>' +
      '<div class="panel-body"><form id="profile-form" class="form-grid g2">' +
      '<div class="field"><label class="field-label">显示名称（用于审计标记，可留空）</label><input class="input" name="name" value="' + E(p.name) + '" maxlength="24"></div>' +
      '<div class="field"><label class="field-label">本机标识（自动生成）</label><input class="input mono" value="' + E((D.me && D.me.id) || '—') + '" disabled></div>' +
      '<div class="field"><label class="field-label">界面语言</label><input class="input" value="简体中文" disabled></div>' +
      '<div class="field"><label class="field-label">时区</label><input class="input" value="Asia/Shanghai (GMT+8)" disabled></div>' +
      '</form><div class="mt14"><button class="btn btn-primary" data-action="set.profile.save">' + D.icon('save', 13) + '保存显示名称</button></div>' +
      '<div class="callout info mt12">' + D.icon('info', 13) + '<div>打开分享链接即可进入工作区，<b>无需姓名、岗位、邮箱或验证码</b>。显示名称只保存在本机，用于审计与用量记录，不参与任何权限判断。</div></div></div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('shield') + '当前工作区</div></div><div class="panel-body">' +
      D.kv([['当前显示名称', E(p.name)], ['本机标识', '<span class="mono">' + E((D.me && D.me.id) || '—') + '</span>'], ['准入方式', '免登录 · 打开分享链接直接进入'], ['可见模块', '全部模块，所有操作开放'], ['数据范围', '全企业共享业务数据'], ['同步状态', D.tag(D.syncInfo.error ? '同步失败' : '已连接企业云端', D.syncInfo.error ? 'red' : 'green')], ['标识持久化', D.tag('本机记住，刷新保持稳定', 'green')]]) +
      '<div class="mt14"><button class="btn" data-action="sync.now">' + D.icon('refresh', 13) + '立即同步团队数据</button></div>' +
      '<div class="callout warn mt12">' + D.icon('alert', 13) + '<div><b>准入边界</b>：本工作区不校验身份，拿到分享链接的人都可查看与修改全部业务数据；请勿录入真实敏感数据。</div></div></div></div></div>';
  }
  /* 成员与角色管理已移除：工作区不再区分角色，也不再维护成员档案。 */
  function modelsView() {
    var cur = D.pickModel();
    var rows = D.models.map(function (m) {
      return '<tr><td><div class="strong small">' + E(m.name || m.id) + '</div><div class="tiny faint mono">' + E(m.id) + '</div></td>' +
        '<td>' + E(m.provider || '平台托管') + '</td><td class="tiny">' + E(m.description || '—') + '</td>' +
        '<td>' + D.tag(m.disabled === true ? '不可选' : '可用', m.disabled === true ? 'red' : 'green') + '</td>' +
        '<td>' + (cur === m.id ? D.tag('当前使用', 'blue') : '<button class="btn btn-xs btn-primary" data-action="model.select" data-id="' + E(m.id) + '">设为默认</button>') + '</td></tr>';
    }).join('');
    return '<div class="real-banner"><span class="rb-icon">' + D.icon('cpu', 15) + '</span><div><b>真实模型已接入</b>：模型由企业云端通道免密钥调用，本页列出的是平台实际可用模型。问答、客服草稿、Listing、社媒改写、红人邀约、文档切片全部调用此处选中的模型，调用记录写入「审计与用量」。</div></div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('cpu') + '可用模型 <span class="panel-sub">共 ' + D.models.length + ' 个</span></div>' +
      '<div class="panel-actions"><button class="btn btn-sm" data-action="model.refresh">' + D.icon('refresh', 12) + '刷新列表</button></div></div>' +
      (D.models.length ? D.tbl(['模型', '服务商', '说明', '状态', '操作'], rows) : '<div class="panel-body">' + D.empty('暂无可用模型', '请检查企业云服务状态后刷新', 'cpu') + '</div>') + '</div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('settings') + '生成参数</div></div><div class="panel-body">' +
      D.kv([['默认模型', '<span class="mono">' + E(cur || '未选择') + '</span>'], ['问答 / 客服温度', '0.2 / 0.3（偏事实，降低发挥）'], ['Listing / 社媒温度', '0.5 / 0.6'], ['红人邀约温度', '0.7'], ['上下文窗口', '最近 8 轮对话 + Top5 知识切片'], ['结构化输出', 'JSON 对象，解析失败自动降级为文本提取'], ['Prompt 来源', '质量与知识优化 → Prompt 管理（停用则使用内置兜底）']]) +
      '</div></div>';
  }
  function systemView() {
    var s = D.S.settings.system;
    function sw(label, key, hint) {
      return '<div class="flex between center" style="padding:10px 0;border-bottom:1px dashed var(--line-soft)"><div><div class="small strong">' + label + '</div><div class="tiny faint">' + hint + '</div></div>' +
        '<label class="switch"><input type="checkbox" data-action="set.system.toggle" data-key="' + key + '" data-change="1"' + (s[key] ? ' checked' : '') + '><i></i></label></div>';
    }
    var sInfo = D.syncInfo;
    return '<div class="split left-wide"><div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('sliders') + '系统基础设置</div></div><div class="panel-body">' +
      sw('自动保存编辑内容', 'autoSave', '输入框内容实时写入本机草稿，并同步到企业云端') +
      sw('显示知识引用', 'showRefs', 'AI 回答右侧展示引用资料与知识切片') +
      sw('记录操作审计', 'auditTrail', '业务操作写入企业审计日志，全员可查') +
      sw('每周质量报告', 'weeklyReport', '报告服务尚未对接') +
      '<div class="field mt16"><label class="field-label">默认目标站点</label><select class="select" data-action="set.system.country" data-change="1">' + D.countryOptions(s.defaultCountry) + '</select></div>' +
      '<div class="mt16 flex g8"><button class="btn btn-primary" data-action="set.system.save">' + D.icon('save', 13) + '保存设置</button>' +
      '<button class="btn" data-action="sync.now">' + D.icon('refresh', 13) + '立即同步团队数据</button></div></div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('database') + '企业数据状态</div></div><div class="panel-body">' +
      D.kv([['业务数据存储', '企业云数据库（多人共享）'], ['同步方式', '按对象增量写入 + 12 秒轮询团队变更'], ['最近同步', E(sInfo.last || '尚未产生变更')], ['同步状态', D.tag(sInfo.error ? '异常：' + E(sInfo.error) : '正常', sInfo.error ? 'red' : 'green')], ['本机缓存', '离线兜底，不作为事实源'], ['知识资料', D.S.docs.length + ' 份'], ['工作记录', D.S.records.length + ' 条'], ['Listing 版本', D.S.listingVersions.length + ' 个'], ['原件云存储', '需账号会话，当前共享工作区未启用']]) +
      '<div class="callout info mt12">' + D.icon('info', 13) + '<div>业务数据保存在企业云端，换设备或换浏览器进入后仍可继续工作；本机缓存仅用于离线兜底与界面偏好。</div></div></div></div></div>';
  }
  function dataView() {
    return '<div class="split left-wide"><div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('database') + '数据管理</div></div><div class="panel-body">' +
      '<div class="callout info mb12">' + D.icon('info', 14) + '<div><b>数据真实性分层</b>：产品档案、参数、FAQ、保修期限来自 DJI 官方公开页面（见下方来源清单，采集 ' + E((window.DATA_SOURCE || {}).collectedAt || '') + '）；企业主体、成员、客户工单、订单号、红人档案与营销活动是演练业务数据，不代表真实主体。正式启用前请一键清空演练业务数据，再录入企业自己的资料。</div></div>' +
      '<div class="data-actions">' +
      '<button class="btn btn-primary" data-action="data.export">' + D.icon('download', 13) + '导出全量业务数据（JSON）</button>' +
      '<button class="btn" data-action="data.sample">' + D.icon('rotate', 13) + '重新载入官方知识库</button>' +
      '<button class="btn btn-danger" data-action="data.clear">' + D.icon('trash', 13) + '清空演练业务数据，正式启用</button></div>' +
      '<div class="callout warn mt14">' + D.icon('alert', 13) + '<div><b>清空业务数据会删除企业云端全部业务实体且不可撤销</b>；成员、审计日志与模型用量记录保留。建议先导出备份。</div></div>' +
      '</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('layers') + '当前数据规模</div></div><div class="panel-body">' +
      D.kv([['产品档案', D.S.products.length + ' 个'], ['知识资料', D.S.docs.length + ' 份'], ['客服工单', D.S.tickets.length + ' 条'], ['Listing 版本', D.S.listingVersions.length + ' 个'], ['营销活动', D.S.campaigns.length + ' 个'], ['红人档案', D.S.influencers.length + ' 个'], ['工作记录', D.S.records.length + ' 条'], ['Badcase', D.S.badcases.length + ' 条']]) +
      '</div></div></div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('book-open') + '官方知识来源（可逐条核对）</div>' +
      D.tag(((window.DATA_SOURCE || {}).sources || []).length + ' 个来源', 'green') + '</div>' +
      '<div class="panel-body">' + ((window.DATA_SOURCE || {}).sources || []).map(function (s) {
        return '<div class="src-row"><a href="' + E(s.url) + '" target="_blank" rel="noopener noreferrer">' + E(s.name) + ' ↗</a>' +
          '<div class="tiny faint">' + E(s.use) + '</div></div>';
      }).join('') + '<div class="callout info mt12">' + D.icon('shield', 13) + '<div>' + E((window.DATA_SOURCE || {}).statement || '') + '</div></div></div></div>';
  }
  function auditView() {
    var ar = D.auditCache.map(function (a) {
      return '<tr><td class="tiny faint">' + E(String(a.created_at || '').replace('T', ' ').slice(0, 19)) + '</td><td>' + E(a.actor_name || '—') + '</td><td>' + E(a.action) + '</td><td class="tiny">' + E(a.target || '—') + '</td><td class="tiny faint">' + E(a.detail || '') + '</td></tr>';
    }).join('');
    var ur = D.usageCache.map(function (a) {
      return '<tr><td class="tiny faint">' + E(String(a.created_at || '').replace('T', ' ').slice(0, 19)) + '</td><td>' + E(a.actor_name || '—') + '</td><td>' + E(a.scene || '—') + '</td><td class="mono tiny">' + E(a.model_id || '—') + '</td><td class="mono">' + ((a.prompt_tokens || 0) + (a.completion_tokens || 0)) + '</td><td>' + D.tag(a.status === 'ok' ? '成功' : '失败', a.status === 'ok' ? 'green' : 'red') + '</td></tr>';
    }).join('');
    return '<div class="grid-3 mb14">' +
      '<div class="card"><div class="tiny faint">模型调用次数</div><div class="kpi-val">' + D.usageStats.calls + '</div></div>' +
      '<div class="card"><div class="tiny faint">累计 Token</div><div class="kpi-val">' + D.usageStats.tokens.toLocaleString() + '</div></div>' +
      '<div class="card"><div class="tiny faint">失败调用</div><div class="kpi-val">' + D.usageStats.failed + '</div></div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('activity') + '模型调用与用量</div><div class="panel-actions"><button class="btn btn-sm" data-action="audit.refresh">' + D.icon('refresh', 12) + '刷新</button></div></div>' +
      (ur ? D.tbl(['时间', '成员', '场景', '模型', 'Token', '结果'], ur) : '<div class="panel-body tiny faint">暂无模型调用记录</div>') + '</div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('shield') + '操作审计日志</div>' + D.tag('全员可见', 'blue') + '</div>' +
      (ar ? D.tbl(['时间', '操作人', '动作', '对象', '说明'], ar) : '<div class="panel-body tiny faint">暂无审计记录</div>') + '</div>';
  }
  function capabilityView() {
    function card(title, list, cls, icon) {
      return '<div class="cap-card ' + cls + '"><h4>' + D.icon(icon, 15) + title + '</h4><ul>' + list.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul></div>';
    }
    return '<div class="real-banner"><span class="rb-icon">' + D.icon('check', 15) + '</span><div><b>企业版能力状态</b>：已接入企业云数据库、真实大模型调用、基于官方知识切片的最小 RAG、知识入库与审计；准入已简化为打开分享链接直接进入，不需要姓名、岗位、邮箱、验证码或账号校验，也不区分角色。<b>产品参数 / FAQ / 保修来自 DJI 官方公开资料</b>（' + E((window.DATA_SOURCE || {}).collectedAt || '') + ' 采集，见「设置 — 数据管理」来源清单）；企业主体、客户、红人、活动与工作记录为演练数据。下表列出仍由界面状态表达、尚未对接外部服务的边界。</div></div>' +
      '<div class="cap-grid mt14">' +
      card('已接入的真实能力', [
        '真实业务数据：DJI Osmo Pocket 3 官方参数 / FAQ / 保修，逐条登记来源与采集日期',
        '最小真实 RAG：切片检索 → 上下文组装 → 模型生成 → 引用与来源回填',
        '企业云数据库与共享写入策略（业务实体、审计日志、模型用量）',
        '免登录直接进入：全部模块开放，本机匿名标识仅用于同步与审计',
        '按业务功能分组的导航，所有模块与操作对全部访问者开放',
        '多人共享业务数据：按对象增量同步 + 定时拉取团队变更',
        '真实模型流式生成：问答 / Listing / 客服 / 社媒 / 邀约 / 文档切片',
        'BM25-lite 知识切片检索 + 引用回填 + Prompt 版本驱动生成',
        '程序化合规校验：中文残留 / 绝对化用语 / 参数数值一致性',
        'Amazon Listing Optimizer：标题 / 5 条五点 / 描述 / 后台搜索词结构化生成，兼顾 A9/A10 关键词与 Rufus 买家问题，支持变体子体差异化模式',
        'Listing 程序化自检：字符数、UTF-8 字节数、五点结构、禁用字符、促销语、后台词重复词与官方事实追溯',
        '知识入库：文本类正文抽取 → 模型生成切片 → 写入企业云数据库（原件云存储需账号会话）'
      ], 'ok', 'check-circle') +
      card('仍由界面状态表达（未对外发送）', [
        '客服「发送」：只改工单状态与时间线，未真实发出站内信 / 邮件',
        '社媒「标记已发送」：只改发送状态，未调用发布接口',
        '红人「标记已联系」：只改合作状态与跟进记录，未发送邮件',
        '私域触达：只更新最近触达日期',
        '示例客户追问：用于体验多轮对话的界面动作'
      ], 'mock', 'wand') +
      card('尚未接入的平台能力', [
        'Embedding 向量化、向量数据库与重排序（当前为 BM25-lite）',
        'PDF / DOCX 二进制正文解析与 OCR',
        '文件原件云存储（需账号会话，当前共享工作区未启用）',
        '自动评测集、幻觉率与多语言正确性的量化评测',
        'Amazon 官方类目规则库与实时标题上限、关键词搜索量、A9/A10 索引与 Rufus 收录效果验证',
        '规范中的 references/*.md、brand-context.md、products/[ASIN]/product-context.md 文件读取（当前以内置规则常量实现，无真实 ASIN 档案）'
      ], 'no', 'cpu') +
      card('尚未对接的企业系统', [
        'Amazon SP-API / TikTok Shop 平台商品与消息接口',
        '邮件与站内信投递、社媒渠道发布 API',
        '企业 SSO / 账号认证与服务端权限分级（当前为免登录共享工作区，不做身份校验）',
        '正式生产环境的备份与容灾'
      ], 'no', 'server') +
      '</div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('shield') + '责任边界</div></div><div class="panel-body">' +
      D.kv([['模型输出', '视为草稿，外发前必须人工确认'], ['事实一致性', '参数以企业知识库中文资料为准，程序化校验给出提示但不替代人工复核'], ['知识资料', '上传后为「草稿」，需人工复核才可标记「已生效」'], ['内容审核', '由使用者在模块内人工确认，前端不强制角色'], ['删除业务数据', '不可撤销，执行前请先导出备份'], ['准入边界', '凭分享链接即可进入并使用全部模块，请勿录入真实敏感数据']]) +
      '</div></div>';
  }

  D.view('settings', function () {
    var sub = D.S.ui.sub.settings;
    // 旧版本地缓存可能残留「成员与角色」子页，自动纠正为个人设置
    if (sub === '成员与角色') { sub = '个人设置'; D.S.ui.sub.settings = sub; }
    var body = sub === '模型配置' ? modelsView() :
      sub === '系统基础设置' ? systemView() : sub === '数据管理' ? dataView() :
      sub === '审计与用量' ? auditView() : sub === '能力边界' ? capabilityView() : profileView();
    var actions = '<button class="btn btn-sm" data-action="audit.refresh">' + D.icon('refresh', 13) + '刷新管理数据</button>' +
      '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力状态</button>';
    return D.pageHead('settings', actions) + D.subtabs('settings') + body;
  });

  D.capabilityModal = function () {
    D.modal({
      title: '企业版系统能力状态', size: 'xwide',
      sub: '已接入的真实能力 / 仍由界面状态表达的动作 / 尚未对接的服务。',
      body: capabilityView(),
      foot: '<button class="btn" data-action="modal.close">我知道了</button><button class="btn btn-primary" data-action="settings.capability">查看完整说明页</button>'
    });
  };

  /* ---------- 设置与管理动作 ---------- */
  D.on('set.profile.save', function () {
    var form = document.getElementById('profile-form'); if (!form) return;
    var obj = {}; new FormData(form).forEach(function (v, k) { obj[k] = v; });
    var name = String(obj.name || '').trim().slice(0, 24) || '工作区成员';
    D.S.settings.profile.name = name;
    D.me.name = name;
    if (typeof D.updateIdentity === 'function') D.updateIdentity({ name: name });
    D.audit('更新显示名称', D.me.id, name);
    D.save(); D.render();
    D.toast('显示名称已保存在本机', 'success');
  });
  D.on('audit.refresh', async function () { await D.loadAdminData(); D.render(); D.toast('管理数据已刷新', 'success'); });
  D.on('model.select', function (el) {
    D.S.settings.system.modelId = el.dataset.id;
    D.save(); D.render(); D.toast('默认模型已切换为 ' + el.dataset.id, 'success');
  });
  D.on('model.refresh', async function () { await D.loadModels(); D.render(); D.toast('模型列表已刷新', 'success'); });
  D.on('data.export', function () { D.exportData(); D.toast('业务数据已导出', 'success'); });
  D.on('data.sample', function () {
    D.confirm('重新载入官方知识库', '将用 DJI Osmo Pocket 3 官方公开资料知识库与一套演练业务数据覆盖当前企业云端的全部业务实体（产品、资料、工单、版本、活动、红人、记录等）。当前数据会丢失，建议先导出备份。', 'data.sample.yes', {});
  });
  D.on('data.sample.yes', async function () {
    D.closeModal();
    try { await D.loadSample(); D.toast('官方知识库与演练业务数据已重新载入企业云端', 'success'); }
    catch (e) { D.toast('载入失败：' + D.errMsg(e), 'error'); }
  });
  D.on('data.clear', function () {
    D.confirm('清空业务数据 · 不可撤销', '将删除企业云端全部业务实体（产品、知识资料、工单、Listing 版本、活动、红人、工作记录等），成员、审计日志与模型用量保留。此操作不可撤销，请先导出备份。', 'data.clear.yes', {});
  });
  D.on('data.clear.yes', async function () {
    D.closeModal();
    try { await D.clearWorkspace(); D.toast('业务数据已清空，可开始录入真实企业数据', 'success'); }
    catch (e) { D.toast('清空失败：' + D.errMsg(e), 'error'); }
  });
  D.on('set.reset', function () { D.handlers['data.clear'](); });
  D.on('set.reset.yes', function () { D.handlers['data.clear.yes'](); });
  D.on('set.system.toggle', function (el) { D.S.settings.system[el.dataset.key] = el.checked; D.save(); D.toast('设置已更新', 'success'); });
  D.on('set.system.country', function (el) { D.S.settings.system.defaultCountry = el.value; D.save(); D.render(); });
  D.on('set.system.save', function () { D.save(); D.toast('系统设置已保存到企业云端', 'success'); });
  D.on('set.user.new', function () {
    D.modal({
      title: '让同事进入工作区', size: 'wide',
      body: '<div class="callout info mb12">' + D.icon('info', 14) + '<div>把本应用的分享链接发给同事即可。<b>不需要姓名、岗位、邮箱、验证码，也不需要创建账号</b>：对方打开后直接进入同一份企业云端工作区，改动会同步给所有人。</div></div>' +
        D.kv([['第一步', '复制本应用的分享链接'], ['第二步', '发给同事'], ['第三步', '对方打开即进入工作台，可直接使用全部模块']]) +
        '<div class="callout warn mt12">' + D.icon('alert', 13) + '<div><b>准入边界</b>：本工作区不校验身份，拿到链接的人都可查看与修改全部业务数据；请勿录入真实敏感数据。</div></div>',
      foot: '<button class="btn btn-primary" data-action="modal.close">我知道了</button>'
    });
  });
  D.on('set.user.submit', function () { D.closeModal(); D.toast('同事打开分享链接即可直接进入，无需创建账号', 'success'); });
  D.on('set.user.toggle', function () { D.toast('工作区已取消角色与成员管理', 'success'); });
  D.on('auth.signout', async function () { await D.signOut(); });
  D.on('sync.now', async function () {
    try { await D.pullNow(); await D.pushNow(); D.render(); }
    catch (e) { D.toast('同步失败：' + D.errMsg(e), 'error'); }
  });
})();
