/* ============================================================
   views-content.js — Listing 内容管理 / 社媒与私域 / 红人合作
   ============================================================ */
(function () {
  'use strict';
  var D = window.D, E = D.esc;
  var TABS = [['title', 'Listing 标题'], ['bullets', '五点描述'], ['description', '产品描述'], ['aplus', 'A+ 内容'], ['backend', '后台搜索词']];
  function cfg() {
    if (!D.S.ui.listing.cfg) D.S.ui.listing.cfg = { tone: '专业可信', kw: '', types: '全部内容', lang: 'auto', category: 'electronics', brandRegistered: '未知', variation: '关' };
    var c = D.S.ui.listing.cfg;
    if (!c.category) c.category = 'electronics';
    if (!c.brandRegistered) c.brandRegistered = '未知';
    if (!c.variation) c.variation = '关';
    return c;
  }
  function edKey(tab) { return 'listing.ed.' + D.S.ui.listing.productId + '.' + D.S.ui.listing.country + '.' + tab; }
  /* 企业版生成入口复用同一份配置与编辑键，避免两处逻辑漂移 */
  D.listingCfg = cfg;
  D.listingEdKey = edKey;
  function category() {
    var arr = window.LISTING_CATEGORIES || [];
    return arr.filter(function (x) { return x.id === cfg().category; })[0] || arr[0] || { id: 'other', name: '其他 / 待核实', titleLimit: 200 };
  }
  /* 生成、自检、版本保存共用同一份站点 / 类目 / 变体参数 */
  D.listingOptions = function () {
    var c = cfg(), u = D.S.ui.listing, cat = category();
    var lang = c.lang === 'auto' ? ((window.COUNTRIES[u.country] || {}).lang || 'en') : c.lang;
    var o = {
      country: u.country, lang: lang, category: cat.name, categoryId: cat.id,
      titleLimit: Number(cat.titleLimit) || 200, backendLimit: 249,
      kw: D.draft('listing.cfg.kw', c.kw || ''), tone: c.tone || '专业可信',
      types: c.types || '全部内容', brandRegistered: c.brandRegistered || '未知', variation: null
    };
    if (c.variation === '开') {
      o.variation = {
        parent: D.draft('listing.cfg.vParent', ''), child: D.draft('listing.cfg.vChild', ''),
        confirmed: D.draft('listing.cfg.vConfirmed', ''), shared: D.draft('listing.cfg.vShared', '')
      };
    }
    return o;
  };
  function currentDoc() {
    return {
      title: D.draft(edKey('title'), fallbackText('title')),
      bullets: D.draft(edKey('bullets'), fallbackText('bullets')).split('\n').filter(function (x) { return x.trim(); }),
      description: D.draft(edKey('description'), fallbackText('description')),
      aplus: D.draft(edKey('aplus'), fallbackText('aplus')),
      backendTerms: D.draft(edKey('backend'), fallbackText('backend'))
    };
  }
  D.listingCurrentDoc = currentDoc;
  function currentVersion() {
    var u = D.S.ui.listing;
    var arr = D.S.listingVersions.filter(function (v) { return v.productId === u.productId && v.country === u.country; });
    return arr[0] || null;
  }
  function fallbackText(tab) {
    var v = currentVersion(), p = D.product(D.S.ui.listing.productId), c = D.S.ui.listing.country;
    var lang = (window.COUNTRIES[c] || {}).lang || 'en';
    if (v) {
      if (tab === 'bullets') return (v.bullets || []).join('\n');
      return v[tab] || '';
    }
    if (tab === 'title') return (p.titles[lang] || p.titles.en);
    if (tab === 'bullets') return p.features.map(function (k) { return window.LOCALIZED[k][lang] || window.LOCALIZED[k].zh; }).join('\n');
    if (tab === 'description') return p.descZh;
    if (tab === 'backend') return (v && v.backend) || '';
    return '模块 A：品牌故事 / 模块 B：卖点图解 / 模块 C：三步使用指引 / 模块 D：参数对比表';
  }
  function zhSource(tab) {
    var p = D.product(D.S.ui.listing.productId);
    if (!p) return '';
    if (tab === 'title') return '【中文基础资料】\n产品：' + p.name + '\n型号：' + p.sku + '\n品类：' + p.cat + '\n核心关键词：' + (p.keywords.US || []).join(' / ') + '\n\n说明：中文资料为生成源，目标语言版本需保持型号与参数数值一致，且不得出现中文字符。';
    if (tab === 'bullets') return p.features.map(function (k, i) { return (i + 1) + '. ' + window.LOCALIZED[k].zh; }).join('\n');
    if (tab === 'description') return p.descZh;
    if (tab === 'backend') return '【后台搜索词构建规则】\n· 只收录标题 / 五点 / 描述中未出现的同义词、使用场景词、常见误拼' +
      (D.S.ui.listing.country === 'US' ? '（US 站可补西语同义词）' : '') +
      '\n· 单个空格分隔，无逗号与标点；UTF-8 字节数 ≤ 249（建议 ≤235）\n· 不含竞品名、ASIN / UPC、主观词与重复词\n\n右侧为模型生成的后台词，下方「合规自检」会实时计算字节数。';
    return '模块 A：品牌故事（LUMORA 品牌定位）\n模块 B：核心卖点图解（' + p.features.length + ' 项）\n模块 C：三步使用指引\n模块 D：与同产品线机型的参数对比表\n\n中文结构说明用于运营理解，实际 A+ 内容需输出目标语言。';
  }

  function listingConfig() {
    var u = D.S.ui.listing, c = cfg(), p = D.product(u.productId), o = D.listingOptions();
    var lang = (window.COUNTRIES[u.country] || {}).lang || 'en';
    var catOptions = (window.LISTING_CATEGORIES || []).map(function (x) {
      return '<option value="' + x.id + '"' + (c.category === x.id ? ' selected' : '') + '>' + E(x.name) + ' · ' + x.titleLimit + ' 字符</option>';
    }).join('');
    var variationOpen = c.variation === '开';
    return '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('sliders') + '生成配置 <span class="panel-sub">Amazon Listing Optimizer · 标题 / 五点 / 描述 / 后台词</span></div>' +
      '<div class="panel-actions">' + D.realTag('真实模型生成') + '</div></div>' +
      '<div class="panel-body"><div class="form-grid g4">' +
      '<div class="field"><label class="field-label">产品 SKU</label><select class="select" data-action="listing.setProduct" data-change="1">' + D.productOptions(u.productId) + '</select></div>' +
      '<div class="field"><label class="field-label">目标国家 / 站点</label><select class="select" data-action="listing.setCountry" data-change="1">' + D.countryOptions(u.country) + '</select></div>' +
      '<div class="field"><label class="field-label">目标语言</label><select class="select" data-action="listing.setLang" data-change="1"><option value="auto"' + (c.lang === 'auto' ? ' selected' : '') + '>跟随国家（' + D.langName(lang) + '）</option>' + Object.keys(window.LANGS).filter(function (l) { return l !== 'zh'; }).map(function (l) { return '<option value="' + l + '"' + (c.lang === l ? ' selected' : '') + '>' + D.langName(l) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="field-label">Amazon 类目（决定标题上限）</label><select class="select" data-action="listing.setCategory" data-change="1">' + catOptions + '</select></div>' +
      '</div><div class="form-grid g4 mt12">' +
      '<div class="field"><label class="field-label">语气与风格</label><select class="select" data-action="listing.setTone" data-change="1">' + ['专业可信', '年轻活力', '礼貌细致', '生活方式'].map(function (x) { return '<option' + (c.tone === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="field-label">品牌注册（A+ 资格）</label><select class="select" data-action="listing.setBrandReg" data-change="1">' + ['未知', '是', '否'].map(function (x) { return '<option' + (c.brandRegistered === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="field" style="grid-column:span 2"><label class="field-label">核心关键词（逗号分隔，第一个为主关键词）</label><input class="input" placeholder="例如：osmo pocket 3, gimbal camera, vlog camera" value="' + E(c.kw || '') + '" data-bind="listing.cfg.kw"/></div>' +
      '</div><div class="form-grid g4 mt12">' +
      '<div class="field"><label class="field-label">目标内容类型</label><select class="select" data-action="listing.setTypes" data-change="1">' + ['全部内容', '仅标题', '仅五点描述', '仅产品描述', '仅 A+ 内容', '仅后台搜索词'].map(function (x) { return '<option' + (c.types === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="field-label">变体子体差异化</label><select class="select" data-action="listing.setVariation" data-change="1"><option' + (c.variation === '关' ? ' selected' : '') + '>关</option><option' + (variationOpen ? ' selected' : '') + '>开</option></select></div>' +
      '<div class="field" style="grid-column:span 2"><label class="field-label">&nbsp;</label><button class="btn btn-ai btn-block" data-action="listing.generate">' + D.icon('wand', 14) + '生成完整 Listing</button></div>' +
      '</div>' +
      (variationOpen ? '<div class="lst-variation mt12"><div class="section-title tiny mb8">变体子体差异化 · 只填写已确认事实</div>' +
        '<div class="form-grid g2">' +
        '<div class="field"><label class="field-label">父体 SKU / ASIN</label><input class="input" placeholder="例如：DJI-OP3-STD（未确认请留空）" value="' + E(D.draft('listing.cfg.vParent', '')) + '" data-bind="listing.cfg.vParent"/></div>' +
        '<div class="field"><label class="field-label">本稿子体 SKU / ASIN</label><input class="input" placeholder="例如：DJI-OP3-COMBO" value="' + E(D.draft('listing.cfg.vChild', '')) + '" data-bind="listing.cfg.vChild"/></div>' +
        '<div class="field"><label class="field-label">已确认的子体差异字段（set_name / shape / count / capacity 等）</label><textarea class="textarea" style="min-height:62px" placeholder="只写已在产品资料中核实的字段，例如：set_name=Creator Combo；未确认的字段一律不写" data-bind="listing.cfg.vConfirmed">' + E(D.draft('listing.cfg.vConfirmed', '')) + '</textarea></div>' +
        '<div class="field"><label class="field-label">全家族共用的构造 / 材质是否已确认一致</label><textarea class="textarea" style="min-height:62px" placeholder="未确认请写明「未确认」，此时第 2、3 条五点不得沿用家族断言" data-bind="listing.cfg.vShared">' + E(D.draft('listing.cfg.vShared', '')) + '</textarea></div>' +
        '</div><div class="tiny faint mt8">未确认字段视为未知，不会写成确定事实；模型会在「变体说明」里列出仍待确认项。</div></div>' : '') +
      '<div class="callout info mt12">' + D.icon('box', 14) + '<div><b>规则来源</b>：标题 ≤ ' + o.titleLimit + ' 字符（' + E(o.category) + '）、五点 5 条合计 ≤1000 bytes、描述 ≤2000 字符、后台词 ≤249 bytes。以上为工作台内置的经验默认值，' +
        '非 Amazon 官方实时规则；<b>规范自带的 references/*.md、brand-context.md、product-context.md 并不存在于本工作台</b>，规则以内置常量实现。<button class="btn btn-xs btn-ghost" data-action="capability.open">查看能力边界 →</button></div></div>' +
      '<div class="callout info mt8">' + D.icon('file-text', 14) + '<div><b>中文产品基础资料</b>：' + E(p.descZh.slice(0, 118)) + '… <button class="btn btn-xs btn-ghost" data-action="product.open" data-id="' + p.id + '">查看完整产品档案 →</button></div></div>' +
      '</div></div>';
  }

  function listingEditor() {
    var u = D.S.ui.listing, tab = u.tab, p = D.product(u.productId), c = D.S.ui.listing.country;
    var lang = (window.COUNTRIES[c] || {}).lang || 'en';
    var v = currentVersion();
    var val = D.draft(edKey(tab), fallbackText(tab));
    var tabsHtml = TABS.map(function (t) { return '<button class="subtab ' + (t[0] === tab ? 'active' : '') + '" data-action="listing.setTab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    var gen = u.generatedAt ? '<div class="mock-banner" style="margin-bottom:10px">' + D.icon('wand', 14) + '<div>最近一次模型生成：' + E(u.generatedAt) + ' · 语气「' + E(cfg().tone) + '」· 关键词 ' + (cfg().kw ? E(cfg().kw) : '未填写') + '。<b>生成内容可直接人工编辑</b>，保存后形成新版本。</div></div>' : '';
    return '<div class="panel"><div class="panel-head" style="padding-bottom:0;border-bottom:0"><div class="panel-title">' + D.icon('columns') + '内容生成结果 <span class="panel-sub">左：中文基础资料 ｜ 右：' + E(D.langName(lang)) + ' 目标内容</span></div>' +
      '<div class="panel-actions">' + D.tag(c + ' · ' + D.langName(lang), 'blue') + '</div></div>' +
      '<div class="subtabs" style="margin:0 14px 12px">' + tabsHtml + '</div>' +
      '<div class="panel-body" style="padding-top:0">' + gen +
      '<div class="diff"><div class="diff-col"><div class="diff-col-head"><span>原始中文内容 · ' + E(TABS.filter(function (t) { return t[0] === tab; })[0][1]) + '</span>' + D.tag('知识库来源', 'plain') + '</div>' +
      '<div class="diff-col-body">' + E(zhSource(tab)) + '</div></div>' +
      '<div class="diff-col diff-new"><div class="diff-col-head"><span>目标语言内容 · ' + E(D.langName(lang)) + '（可编辑）</span>' + D.realTag('模型生成') + '</div>' +
      '<div class="editor-box" style="border:0;border-radius:0"><div class="editor-bar"><span>面向 ' + c + ' 站，禁止出现中文字符</span><span>' + (val || '').length + ' 字符' +
      (tab === 'backend' ? ' · 下方自检显示 UTF-8 字节数' : '') + (tab === 'title' ? ' / ' + D.listingOptions().titleLimit + ' 上限' : '') + (tab === 'bullets' ? ' · 规范要求恰好 5 行' : '') + '</span></div>' +
      '<textarea class="textarea" style="min-height:170px" data-bind="' + edKey(tab) + '">' + E(val) + '</textarea></div></div></div>' +
      '<div class="flex between center mt12 wrap g8"><div class="flex g8 center wrap">' + D.realTag('真实模型生成') + '<span class="tiny faint">内容来源：' + E(p.sku) + ' 中文资料 + 目标站点参数表</span></div>' +
      '<div class="flex g6"><button class="btn btn-sm" data-action="listing.compare">' + D.icon('split', 12) + '版本对比</button>' +
      '<button class="btn btn-sm" data-action="listing.submitReview">' + D.icon('send', 12) + '提交审核</button>' +
      '<button class="btn btn-sm btn-primary" data-action="listing.saveVersion">' + D.icon('save', 12) + '保存新版本</button></div></div>' +
      '</div></div>';
  }

  function listingAuditPanel() {
    var o = D.listingOptions(), u = D.S.ui.listing;
    var res = D.listingAudit(currentDoc(), {
      titleLimit: o.titleLimit, kw: o.kw, lang: o.lang, country: o.country,
      product: D.product(u.productId)
    });
    D.lastListingAudit = res;
    var hasDraft = ['title', 'bullets', 'description', 'aplus', 'backend'].some(function (k) { return D.S.ui.drafts[edKey(k)] !== undefined; });
    var fromSeed = !hasDraft && !u.lastResult;
    return '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('shield') + 'Listing 程序化自检 <span class="panel-sub">随编辑实时更新 · 真实计算字符数与 UTF-8 字节数</span></div>' +
      '<div class="panel-actions">' + (res.ok ? D.tag(res.warns ? (res.warns + ' 项待确认') : '全部通过', res.warns ? 'amber' : 'green') : D.tag(res.errors + ' 项不通过', 'red')) + '</div></div>' +
      '<div class="panel-body">' + (fromSeed ? '<div class="lst-note">' + D.icon('info', 13) + '<div><b>当前编辑区为产品档案中的预置示例版本</b>，并非按 Listing Optimizer 规范生成，因此下方自检结果不代表新规范的输出质量。点击「生成完整 Listing」后即对新稿实时自检。</div></div>' : '') +
      D.listingAuditHtml(res) + '</div></div>';
  }
  function listingResultPanel() {
    var u = D.S.ui.listing, r = u.lastResult;
    // 切换产品 / 站点后不展示上一个 SKU 的模型说明
    if (r && (r.productId !== u.productId || r.country !== u.country)) r = null;
    if (!r) return '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('sparkles') + 'Rufus 覆盖与模型说明</div></div>' +
      '<div class="panel-body"><div class="tiny faint">尚未生成。点击「生成完整 Listing」后，这里会展示模型自述的买家问题覆盖、合规提醒、后台词口径与变体差异化说明。</div></div></div>';
    function block(title, arr, note) {
      if (!arr || !arr.length) return '';
      return '<div class="lst-result-block"><div class="section-title tiny mb6">' + title + '</div><ul>' + arr.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul>' + (note ? '<div class="tiny faint mt6">' + note + '</div>' : '') + '</div>';
    }
    return '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('sparkles') + 'Rufus 覆盖与模型说明 <span class="panel-sub">模型 ' + E(r.model || '—') + ' · ' + E(r.at || '') + '</span></div>' +
      '<div class="panel-actions">' + D.tag('模型自述，需人工确认', 'amber') + '</div></div>' +
      '<div class="panel-body"><div class="lst-result-grid">' +
      block('可回答的买家问题（Rufus 优化）', r.rufusNotes, '这是模型对自身文案可回答问题清单的自述，不是 Amazon 收录或排序效果的实测结果。') +
      block('合规与待确认事项', r.complianceNotes) +
      block('后台搜索词口径', r.backendNotes) +
      block('变体子体差异化说明', r.differentiationNotes, '未确认的构造、材质、配件与容量不得写成确定事实。') +
      '</div>' + (r.refs && r.refs.length ? '<div class="tiny faint mt10">本次生成检索到的官方知识切片：' + r.refs.map(E).join('、') + '（事实来源可在知识库核对）</div>' : '') +
      '</div></div>';
  }

  function listingSide() {
    var u = D.S.ui.listing, p = D.product(u.productId);
    var all = D.S.listingVersions.filter(function (v) { return v.productId === u.productId; });
    var v = currentVersion();
    var rows = all.map(function (x) {
      return '<div class="list-item ' + (x.id === u.versionId ? 'active' : '') + '" data-action="listing.loadVersion" data-id="' + x.id + '">' +
        '<div class="li-top"><div class="li-title">' + D.tag(x.country, 'blue') + ' ' + E(x.lang.toUpperCase()) + ' · ' + E(x.version) + '</div>' + D.statusTag(x.status) + '</div>' +
        '<div class="li-meta"><span>' + E(x.updated) + '</span><span>' + E(x.author) + '</span><span>' + E(x.chars || 0) + ' 字符</span></div>' +
        '<div class="li-desc truncate-2">' + E(x.title) + '</div></div>';
    }).join('') || D.empty('该产品暂无版本', '点击「生成内容」后保存第一个版本', 'file-text');
    return '<div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('layers') + '该产品的国家版本</div>' + D.tag(all.length + ' 个版本', 'blue') + '</div>' +
      '<div style="padding:10px;border-bottom:1px solid var(--line-soft)"><div class="grid-2" style="gap:6px">' + ['US', 'DE', 'JP', 'FR', 'UK'].map(function (c) {
        var n = all.filter(function (x) { return x.country === c; }).length;
        return '<button class="btn btn-sm ' + (u.country === c ? 'btn-primary' : '') + '" data-action="listing.setCountry" data-country="' + c + '">' + c + ' <span class="tiny">(' + n + ')</span></button>';
      }).join('') + '</div></div>' +
      '<div class="pane-scroll" style="max-height:340px">' + rows + '</div>' +
      '<div class="pane-body" style="border-top:1px solid var(--line-soft)"><div class="section-title tiny mb8">当前站点版本状态</div>' +
      (v ? D.kv([['版本', E(v.version)], ['审核状态', D.statusTag(v.status)], ['提交人', E(v.author)], ['审核人', E(v.reviewer || '—')], ['更新时间', E(v.updated)], ['审核意见', v.reviewComment ? '<span style="color:var(--red)">' + E(v.reviewComment) + '</span>' : '<span class="faint">无</span>']]) : '<div class="tiny faint">当前国家尚无版本，保存后生成。</div>') +
      '<div class="flex g6 mt10 wrap">' + (v ? '<button class="btn btn-xs" data-action="listing.reviewPass">' + D.icon('check', 11) + '通过</button><button class="btn btn-xs btn-danger" data-action="listing.reviewReject">' + D.icon('x', 11) + '驳回</button>' : '') +
      '<button class="btn btn-xs" data-action="listing.allVersions">' + D.icon('history', 11) + '版本管理</button></div></div></div>';
  }

  function productGrid() {
    return '<div class="notice-strip">' + D.icon('box', 15) + '<div>产品档案是各业务模块的统一入口：点击产品可查看参数、关联知识资料、各国 Listing 版本与工作记录。</div></div>' +
      '<div class="grid-3">' + D.S.products.map(function (p) {
        var n = D.S.listingVersions.filter(function (v) { return v.productId === p.id; }).length;
        var docs = D.S.docs.filter(function (d) { return d.productId === p.id; }).length;
        return '<div class="card card-hover" data-action="product.open" data-id="' + p.id + '"><div class="flex g10 center mb10">' + D.avatar(p.sku.slice(4), p.color, 'lg') +
          '<div class="grow"><div class="strong mid">' + E(p.name) + '</div><div class="tiny faint mono">' + E(p.sku) + ' · ' + E(p.nameEn) + '</div></div>' + D.statusTag(p.status) + '</div>' +
          '<div class="tiny muted truncate-2">' + E(p.descZh.slice(0, 76)) + '…</div>' +
          '<div class="chips mt10">' + D.tag(p.cat) + D.tag(p.line) + D.tag(p.markets.length + ' 个站点') + '</div>' +
          '<div class="flex between center mt12" style="border-top:1px solid var(--line-soft);padding-top:9px"><span class="tiny faint">' + n + ' 个 Listing 版本 · ' + docs + ' 份知识资料</span><span class="tiny link">查看详情 →</span></div></div>';
      }).join('') + '</div>';
  }

  function productDetail() {
    var id = D.S.ui.listing.detailId || D.S.products[0].id, p = D.product(id);
    if (!p) return productGrid();
    var versions = D.S.listingVersions.filter(function (v) { return v.productId === id; });
    var docs = D.S.docs.filter(function (d) { return d.productId === id; });
    var recs = D.S.records.filter(function (r) { return r.productId === id; });
    return '<div class="flex between center mb14 wrap g8"><button class="btn btn-sm" data-action="listing.backProducts">' + D.icon('arrow-left', 13) + '返回产品档案列表</button>' +
      '<div class="flex g6"><button class="btn btn-sm" data-action="listing.useProduct">' + D.icon('wand', 13) + '用该产品生成 Listing</button>' +
      '<button class="btn btn-sm" data-action="nav" data-module="knowledge">查看关联知识 ' + D.icon('arrow-right', 12) + '</button></div></div>' +
      '<div class="panel mb14"><div class="panel-body"><div class="flex g14 center wrap">' + D.avatar(p.sku.slice(4), p.color, 'lg') +
      '<div class="grow"><div class="page-title" style="font-size:17px">' + E(p.name) + ' ' + D.statusTag(p.status) + '</div>' +
      '<div class="tiny faint mono mt4">' + E(p.sku) + ' · ' + E(p.nameEn) + ' · ' + E(p.cat) + ' / ' + E(p.line) + ' · 上市 ' + E(p.launch) + ' · 负责人 ' + E(p.owner) + '</div></div>' +
      '<div class="chips">' + p.markets.map(function (c) { return D.tag(c + ' ' + p.price[c], 'blue'); }).join('') + '</div></div></div></div>' +
      '<div class="split c2 mb14"><div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('list') + '产品参数（中文基础资料）</div></div><div class="panel-body">' + D.kv(p.specs.map(function (s) { return [s[0], E(s[1])]; })) + '</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('globe') + '多站点标题与关键词</div></div><div class="panel-body">' +
      Object.keys(p.titles).map(function (l) { return '<div class="mb10"><div class="flex g6 center mb4">' + D.tag(D.langName(l), 'blue') + '<span class="tiny faint">' + ((p.keywords[({ en: 'US', de: 'DE', ja: 'JP', fr: 'FR' })[l]] || []).join(' / ')) + '</span></div><div class="tiny muted truncate-2">' + E(p.titles[l]) + '</div></div>'; }).join('') + '</div></div></div>' +
      '<div class="split c2"><div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('layers') + '各国 Listing 版本（' + versions.length + '）</div></div>' +
      (versions.length ? D.tbl(['国家', '语言', '版本', '状态', '更新时间'], versions.map(function (v) {
        return '<tr class="clickable" data-action="listing.loadVersion" data-id="' + v.id + '"><td>' + D.tag(v.country, 'blue') + '</td><td>' + D.langName(v.lang) + '</td><td class="mono">' + v.version + '</td><td>' + D.statusTag(v.status) + '</td><td class="tiny faint">' + E(v.updated) + '</td></tr>';
      })) : D.empty('暂无 Listing 版本')) + '</div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('book-open') + '关联知识资料（' + docs.length + '）</div></div>' +
      '<div class="panel-body flush">' + docs.map(function (d) {
        return '<div class="list-item" data-action="knowledge.open" data-id="' + d.id + '"><div class="li-top"><div class="li-title">' + E(d.title) + '</div>' + D.tag(d.type, 'blue') + '</div><div class="li-meta"><span>' + E(d.updated) + '</span><span>' + d.slices.length + ' 个切片</span><span>' + E(d.owner) + '</span></div></div>';
      }).join('') + '</div></div></div>' +
      '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('history') + '相关工作记录</div></div>' +
      D.tbl(['记录', '模块', '状态', '时间'], recs.slice(0, 6).map(function (r) {
        return '<tr class="clickable" data-action="records.open" data-id="' + r.id + '"><td><span class="primary">' + E(r.title) + '</span></td><td>' + D.tag(window.MODULES[r.module].title, 'blue') + '</td><td>' + D.statusTag(r.status) + '</td><td class="tiny faint">' + E(r.time) + '</td></tr>';
      })) + '</div>';
  }

  function versionMatrix() {
    var rows = D.S.products.map(function (p) {
      return '<tr><td><span class="primary">' + E(p.name) + '</span><div class="sub mono">' + p.sku + '</div></td>' +
        ['US', 'DE', 'JP', 'FR', 'UK'].map(function (c) {
          var v = D.S.listingVersions.find(function (x) { return x.productId === p.id && x.country === c; });
          var cls = v ? (v.status === '已通过' ? 'done' : v.status === '待审核' ? 'review' : 'draft') : 'none';
          var label = v ? v.version + ' · ' + v.status : '未创建';
          return '<td><span class="matrix-cell ' + cls + '" data-action="listing.matrixCell" data-product="' + p.id + '" data-country="' + c + '">' + E(label) + '</span></td>';
        }).join('') + '</tr>';
    }).join('');
    return '<div class="notice-strip">' + D.icon('globe', 15) + '<div>一个产品可拥有多个国家的独立 Listing 版本。点击格子可切换到该国家的内容生成工作区。</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('columns') + '产品 × 国家 版本矩阵</div><div class="panel-actions">' +
      '<span class="tiny faint flex g6 center"><span class="dot" style="background:#16a34a"></span>已通过</span><span class="tiny faint flex g6 center"><span class="dot" style="background:#d97706"></span>待审核</span><span class="tiny faint flex g6 center"><span class="dot" style="background:#3b82f6"></span>草稿/需修改</span><span class="tiny faint flex g6 center"><span class="dot" style="background:#cbd5e1"></span>未创建</span></div></div>' +
      '<div class="panel-body"><table class="matrix"><thead><tr><th>产品</th><th>US · 英语</th><th>DE · 德语</th><th>JP · 日语</th><th>FR · 法语</th><th>UK · 英语</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="grid-3 mt14">' + ['US', 'DE', 'JP', 'FR', 'UK'].slice(0, 3).map(function (c) {
        var n = D.S.listingVersions.filter(function (v) { return v.country === c; }).length;
        return '<div class="card"><div class="flex between center"><span class="strong small">' + c + ' · ' + D.countryName(c) + '</span>' + D.tag(D.langName((window.COUNTRIES[c] || {}).lang)) + '</div><div class="kpi-val" style="font-size:22px;margin-top:8px">' + n + '<small>个版本</small></div><div class="tiny faint mt6">覆盖 ' + new Set(D.S.listingVersions.filter(function (v) { return v.country === c; }).map(function (v) { return v.productId; })).size + ' 个产品</div></div>';
      }).join('') + '</div>';
  }

  function reviewView() {
    var pending = D.S.listingVersions.filter(function (v) { return v.status === '待审核' || v.status === '需修改'; });
    var rows = D.S.listingVersions.slice().sort(function (a, b) { return b.updated.localeCompare(a.updated); }).map(function (v) {
      return '<tr><td><span class="primary">' + E(D.productName(v.productId)) + '</span><div class="sub mono">' + E(v.productId) + '</div></td>' +
        '<td>' + D.tag(v.country, 'blue') + ' ' + D.langName(v.lang) + '</td><td class="mono">' + E(v.version) + '</td><td>' + D.statusTag(v.status) + '</td>' +
        '<td>' + E(v.author) + '<div class="sub">' + E(v.reviewer || '—') + '</div></td><td class="tiny faint nowrap">' + E(v.updated) + '</td>' +
        '<td class="text-right"><div class="tbl-actions"><button class="btn btn-xs" data-action="listing.loadVersion" data-id="' + v.id + '">查看</button>' +
        '<button class="btn btn-xs" data-action="listing.compare" data-id="' + v.id + '">对比</button>' +
        '<button class="btn btn-xs btn-primary" data-action="listing.reviewPass" data-id="' + v.id + '">通过</button></div></td></tr>';
    }).join('');
    return '<div class="grid-3 mb14">' +
      [['待审核', pending.filter(function (v) { return v.status === '待审核'; }).length, 'amber'], ['需修改', pending.filter(function (v) { return v.status === '需修改'; }).length, 'red'], ['已通过', D.S.listingVersions.filter(function (v) { return v.status === '已通过'; }).length, 'green']].map(function (x) {
        return '<div class="card" style="padding:12px"><div class="flex between center"><span class="tiny muted">' + x[0] + '</span>' + D.tag(x[0], x[2]) + '</div><div class="kpi-val" style="font-size:23px;margin-top:6px">' + x[1] + '<small>条</small></div></div>';
      }).join('') + '</div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('clipboard') + '内容审核队列与版本管理</div><div class="panel-actions"><button class="btn btn-xs" data-action="listing.compare">' + D.icon('split', 11) + '打开版本对比</button></div></div>' +
      D.tbl(['产品', '国家 / 语言', '版本', '审核状态', '提交人 / 审核人', '更新时间', ''], rows) + '</div>' +
      '<div class="callout info mt14">' + D.icon('book-open', 14) + '<div>审核依据：企业知识库《多语言内容审核 SOP》（d18）与《品牌视觉与用语规范》（d13）—— 无中文残留、参数一致、无绝对化表述、保留版本与审核记录。' +
      '<button class="btn btn-xs btn-ghost" data-action="knowledge.open" data-id="d18">查看 SOP →</button></div></div>';
  }

  D.view('listing', function () {
    var sub = D.S.ui.sub.listing;
    var body;
    if (sub === '产品档案') body = D.S.ui.listing.detailId ? productDetail() : productGrid();
    else if (sub === '多国家语言版本') body = versionMatrix();
    else if (sub === '内容审核与版本管理') body = reviewView();
    else {
      if (['标题生成', '五点描述生成', '产品描述生成'].indexOf(sub) >= 0) {
        var t = sub === '标题生成' ? 'title' : sub === '五点描述生成' ? 'bullets' : 'description';
        if (D.S.ui.listing.tab !== t) D.S.ui.listing.tab = t;
      }
      body = listingConfig() + '<div class="split left-wide mt14">' + listingEditor() + listingSide() + '</div>' +
        listingAuditPanel() + listingResultPanel() +
        '<div class="panel mt14"><div class="panel-head"><div class="panel-title">' + D.icon('history') + '版本历史与审核记录</div><div class="panel-actions"><span class="tiny faint">同一产品在不同国家拥有独立版本</span></div></div>' +
        D.tbl(['国家', '语言', '版本', '标题', '审核状态', '提交人', '更新时间'], D.S.listingVersions.filter(function (v) { return v.productId === D.S.ui.listing.productId; }).map(function (v) {
          return '<tr class="clickable" data-action="listing.loadVersion" data-id="' + v.id + '"><td>' + D.tag(v.country, 'blue') + '</td><td>' + D.langName(v.lang) + '</td><td class="mono">' + E(v.version) + '</td>' +
            '<td style="max-width:340px"><div class="truncate-2">' + E(v.title) + '</div></td><td>' + D.statusTag(v.status) + '</td><td>' + E(v.author) + '</td><td class="tiny faint nowrap">' + E(v.updated) + '</td></tr>';
        })) + '</div>';
    }
    return D.pageHead('listing', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="listing.saveVersion">' + D.icon('save', 14) + '保存新版本</button>') +
      D.subtabs('listing') +
      '<div class="mock-banner">' + D.icon('wand', 15) + '<div><b>企业版 Listing Optimizer</b>：云端模型按「官方产品事实 + 类目 + 站点 + 关键词 + 变体差异」生成标题 / 五点 / 描述 / 后台搜索词，并给出 Rufus 买家问题覆盖说明；程序化自检实时计算字符数、UTF-8 字节数与结构合规性。规则为工作台内置常量，<b>不是 Amazon 官方规则库</b>，生成结果仅存为本工作台版本，<b>不会同步到卖家后台</b>，外发前须人工复核。</div></div>' + body;
  });

  D.on('listing.setProduct', function (el) { D.S.ui.listing.productId = el.value; D.S.ui.listing.versionId = ''; D.save(); D.render(); });
  D.on('listing.setCountry', function (el, ev) {
    var c = el.value !== undefined ? el.value : el.dataset.country;
    D.S.ui.listing.country = c; D.save(); D.render();
  });
  D.on('listing.setLang', function (el) { cfg().lang = el.value; D.save(); D.render(); });
  D.on('listing.setTone', function (el) { cfg().tone = el.value; D.save(); D.render(); D.toast('语气风格已设为「' + el.value + '」，下次生成生效'); });
  D.on('listing.setTypes', function (el) { cfg().types = el.value; D.save(); });
  D.on('listing.setCategory', function (el) { cfg().category = el.value; D.save(); D.render(); D.toast('类目已设为「' + el.options[el.selectedIndex].text + '」，标题上限随之变化'); });
  D.on('listing.setBrandReg', function (el) { cfg().brandRegistered = el.value; D.save(); D.render(); });
  D.on('listing.setVariation', function (el) { cfg().variation = el.value; D.save(); D.render(); });
  D.on('listing.setTab', function (el) { D.S.ui.listing.tab = el.dataset.tab; D.save(); D.render(); });
  /* 旧 Demo 的模拟生成器已停用：无论加载顺序如何，生成按钮只走真实模型链路 */
  D.on('listing.generate', function () {
    if (D.generateListing) return D.generateListing();
    D.toast('生成能力未加载，请刷新页面后重试', 'warn');
  });
  D.on('listing.saveVersion', function () {
    var u = D.S.ui.listing, p = D.product(u.productId), c = u.country;
    var vals = {};
    ['title', 'bullets', 'description', 'aplus', 'backend'].forEach(function (k) { vals[k] = D.draft(edKey(k), fallbackText(k)); });
    if (!vals.title.trim()) { D.toast('标题为空，无法保存版本', 'warn'); return; }
    var count = D.S.listingVersions.filter(function (v) { return v.productId === u.productId && v.country === c; }).length;
    var v = {
      id: D.uid('lv'), productId: u.productId, country: c,
      lang: cfg().lang === 'auto' ? ((window.COUNTRIES[c] || {}).lang || 'en') : cfg().lang,
      version: 'v' + (count + 1) + '.0', status: '草稿', author: D.S.settings.profile.name, reviewer: '—',
      updated: D.now(), tone: cfg().tone, chars: vals.title.length,
      title: vals.title, bullets: vals.bullets.split('\n').filter(Boolean), description: vals.description, aplus: vals.aplus,
      backend: vals.backend,
      audit: D.lastListingAudit ? { ok: D.lastListingAudit.ok, errors: D.lastListingAudit.errors, warns: D.lastListingAudit.warns, stats: D.lastListingAudit.stats } : null,
      rufusNotes: (D.S.ui.listing.lastResult || {}).rufusNotes || []
    };
    D.S.listingVersions.unshift(v);
    u.versionId = v.id;
    D.addRecord({ module: 'listing', type: 'Listing 内容', title: p.name + ' · ' + c + ' 站 ' + v.version + ' 已保存', productId: p.id, country: c, status: '草稿', summary: '人工编辑后保存的新版本 · ' + D.langName(v.lang) + ' · 语气「' + cfg().tone + '」', ctx: { module: 'listing', sub: '内容审核与版本管理', productId: p.id, versionId: v.id } });
    D.logActivity('保存了 <b>' + E(p.name) + ' ' + c + ' 站 ' + v.version + '</b> Listing 版本', 'v');
    D.save(); D.render(); D.toast('已保存为 ' + v.version + '，并写入工作记录', 'success');
  });
  D.on('listing.submitReview', function () {
    var v = currentVersion();
    if (!v) { D.toast('请先保存一个版本再提交审核', 'warn'); return; }
    v.status = '待审核'; v.reviewer = D.S.settings.profile.name + '（工作区审核）'; v.updated = D.now();
    D.addRecord({ module: 'listing', type: 'Listing 内容', title: D.productName(v.productId) + ' ' + v.country + ' 站 ' + v.version + ' 提交审核', productId: v.productId, country: v.country, status: '待审核', summary: '提交品牌部审核', ctx: { module: 'listing', sub: '内容审核与版本管理', versionId: v.id } });
    D.save(); D.render(); D.toast('已提交品牌部审核（界面状态变更）', 'success');
  });
  D.on('listing.reviewPass', function (el) {
    var v = el.dataset.id ? D.version(el.dataset.id) : currentVersion();
    if (!v) { D.toast('请先选择版本', 'warn'); return; }
    v.status = '已通过'; v.reviewer = D.S.settings.profile.name + '（品牌审核）'; v.updated = D.now(); delete v.reviewComment;
    D.save(); D.render(); D.toast(v.version + ' 审核已通过', 'success');
  });
  D.on('listing.reviewReject', function () {
    var v = currentVersion(); if (!v) return;
    D.modal({
      title: '驳回版本 · ' + v.version,
      body: '<form id="modal-form"><div class="field"><label class="field-label">驳回原因（必填，写入版本记录）</label><textarea class="textarea" name="reason" required>存在未验证功效表述或中文残留，请按品牌用语规范 d13 修订。</textarea></div></form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-danger" data-action="listing.reject.submit">确认驳回</button>'
    });
  });
  D.on('listing.reject.submit', function (el, ev, form) {
    var v = currentVersion(); if (!v) return;
    v.status = '需修改'; v.reviewComment = form.reason || '未填写原因'; v.updated = D.now();
    D.addRecord({ module: 'listing', type: 'Listing 内容', title: D.productName(v.productId) + ' ' + v.country + ' 站 ' + v.version + ' 审核驳回', productId: v.productId, country: v.country, status: '需修改', summary: v.reviewComment, ctx: { module: 'listing', sub: '内容审核与版本管理', versionId: v.id } });
    D.closeModal(); D.save(); D.render(); D.toast('已驳回并记录原因', 'warn');
  });
  D.on('listing.loadVersion', function (el) {
    var v = D.version(el.dataset.id); if (!v) return;
    var u = D.S.ui.listing;
    u.productId = v.productId; u.country = v.country; u.versionId = v.id;
    D.setDraft(edKey('title'), v.title);
    D.setDraft(edKey('bullets'), (v.bullets || []).join('\n'));
    D.setDraft(edKey('description'), v.description);
    D.setDraft(edKey('aplus'), v.aplus);
    D.setDraft(edKey('backend'), v.backend || '');
    D.S.ui.sub.listing = 'Listing 内容生成';
    D.save(); D.render(); D.toast('已载入 ' + v.country + ' 站 ' + v.version + ' 到编辑区');
  });
  D.on('listing.compare', function (el) {
    var u = D.S.ui.listing;
    var list = D.S.listingVersions.filter(function (v) { return v.productId === u.productId; });
    if (!list.length) { D.toast('该产品暂无可对比的版本', 'warn'); return; }
    var cur = el.dataset.id ? D.version(el.dataset.id) : (currentVersion() || list[0]);
    var other = list.find(function (v) { return v.id !== cur.id; }) || cur;
    function col(v, label) {
      return '<div class="diff-col"><div class="diff-col-head"><span>' + E(label) + ' · ' + E(v.version) + ' · ' + v.country + '</span>' + D.statusTag(v.status) + '</div>' +
        '<div class="diff-col-body"><b>标题</b>\n' + E(v.title) + '\n\n<b>五点描述</b>\n' + E((v.bullets || []).join('\n')) + '\n\n<b>产品描述</b>\n' + E(v.description) + '</div></div>';
    }
    D.modal({
      title: '版本对比 · ' + D.productName(u.productId), size: 'xwide',
      sub: '同一产品的不同国家 / 不同版本内容对照，便于人工审核参数一致性与本地化表达。',
      body: '<div class="form-grid g2 mb12"><div class="field"><label class="field-label">对比版本 A</label><select class="select"><option>' + E(cur.country + ' · ' + cur.version + ' · ' + cur.lang) + '</option></select></div>' +
        '<div class="field"><label class="field-label">对比版本 B</label><select class="select"><option>' + E(other.country + ' · ' + other.version + ' · ' + other.lang) + '</option></select></div></div>' +
        '<div class="diff">' + col(cur, '版本 A') + col(other, '版本 B') + '</div>' +
        '<div class="callout info mt12">' + D.icon('info', 14) + '<div>下列为已保存到企业数据库的版本快照，可用于追溯每次修改与审核结论。</div></div>',
      foot: '<button class="btn btn-primary" data-action="modal.close">关闭对比</button>'
    });
  });
  D.on('listing.allVersions', function () { D.S.ui.sub.listing = '内容审核与版本管理'; D.save(); D.render(); });
  D.on('listing.matrixCell', function (el) {
    D.S.ui.listing.productId = el.dataset.product; D.S.ui.listing.country = el.dataset.country;
    D.S.ui.sub.listing = 'Listing 内容生成'; D.save(); D.render();
    D.toast('已切换到 ' + el.dataset.country + ' 站内容生成工作区');
  });
  D.on('product.open', function (el) { D.S.ui.listing.detailId = el.dataset.id; D.S.ui.sub.listing = '产品档案'; D.go('listing', '产品档案'); });
  D.on('listing.backProducts', function () { D.S.ui.listing.detailId = ''; D.save(); D.render(); });
  D.on('listing.useProduct', function () {
    var id = D.S.ui.listing.detailId || D.S.products[0].id;
    D.S.ui.listing.productId = id; D.S.ui.sub.listing = 'Listing 内容生成'; D.save(); D.render();
    D.toast('已载入该产品，可开始生成 Listing');
  });

  /* ==================== 社媒与私域运营 ==================== */
  function campaignList() {
    var cur = D.S.ui.social.campaignId;
    return D.S.campaigns.map(function (c) {
      return '<div class="list-item ' + (c.id === cur ? 'active' : '') + '" data-action="social.open" data-id="' + c.id + '">' +
        '<div class="li-top"><div class="li-title">' + E(c.name) + '</div>' + D.statusTag(c.status) + '</div>' +
        '<div class="li-desc">' + E(c.goal) + ' · ' + E(c.audience) + '</div>' +
        '<div class="li-meta">' + D.tag(c.country, 'blue') + '<span>' + c.versions.length + ' 个语言版本</span><span>' + E(c.created) + '</span></div>' +
        '<div class="chips mt6">' + c.channels.map(function (x) { return D.tag(x, 'plain'); }).join('') + '</div></div>';
    }).join('');
  }
  function campaignDetail(focusGenerate) {
    var u = D.S.ui.social, c = D.campaign(u.campaignId) || D.S.campaigns[0];
    if (!c) return D.empty('暂无活动', '点击「创建营销活动」新建', 'megaphone');
    D.S.ui.social.campaignId = c.id;
    var draftKey = 'social.draft.' + c.id;
    var zh = D.draft(draftKey, c.draftZh);
    var versions = c.versions.map(function (v, i) {
      var key = 'social.v.' + c.id + '.' + v.lang;
      var text = D.draft(key, v.text);
      return '<div class="ref-card"><div class="ref-head"><div class="ref-name">' + D.tag(D.langName(v.lang), 'blue') + ' ' + D.langName(v.lang) + ' 版本</div>' +
        '<div class="flex g6 center">' + D.statusTag(v.status) + D.tag(v.send, v.send === '已发送' ? 'green' : v.send === '已排期' ? 'blue' : '') + '</div></div>' +
        '<div class="editor-box mt8"><div class="editor-bar"><span>面向 ' + c.country + ' 站 · 无中文字符</span><span>' + text.length + ' 字符</span></div>' +
        '<textarea class="textarea" style="min-height:88px" data-bind="' + key + '">' + E(text) + '</textarea></div>' +
        '<div class="callout info mt8" style="font-size:11px;padding:8px 10px">' + D.icon('language', 13) + '<div><b>中文意思对照</b>：' + E(v.zh || c.draftZh.slice(0, 70)) + '</div></div>' +
        '<div class="flex between center mt8 wrap g6"><div class="flex g6 wrap">' +
        '<select class="select" style="width:104px;height:27px;min-height:27px;padding:3px 24px 3px 8px;font-size:11px" data-action="social.setVersionStatus" data-idx="' + i + '" data-change="1">' + window.REVIEW_STATUS.map(function (s) { return '<option' + (v.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
        '<select class="select" style="width:104px;height:27px;min-height:27px;padding:3px 24px 3px 8px;font-size:11px" data-action="social.setSendStatus" data-idx="' + i + '" data-change="1">' + ['未发送', '已排期', '已发送'].map(function (s) { return '<option' + (v.send === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
        '<span class="tiny faint">' + E(v.updated) + '</span></div>' +
        '<div class="flex g6"><button class="btn btn-xs" data-action="social.saveVersion" data-idx="' + i + '">' + D.icon('save', 11) + '保存版本</button>' +
        '<button class="btn btn-xs" data-action="social.sendVersion" data-idx="' + i + '">' + D.icon('send', 11) + '标记发送</button></div></div></div>';
    }).join('') || D.empty('暂无多语言版本', '点击下方生成按钮创建', 'globe');

    return '<div class="split left-narrow"><div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('megaphone') + '营销活动</div><button class="btn btn-xs btn-primary" data-action="social.new">' + D.icon('plus', 11) + '创建</button></div>' +
      '<div class="pane-body flush">' + campaignList() + '</div><div class="pane-foot"><span class="tiny faint">共 ' + D.S.campaigns.length + ' 个活动</span></div></div>' +
      '<div class="flex col g14" style="min-width:0">' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('target') + E(c.name) + ' <span class="panel-sub">' + E(c.goal) + '</span></div>' +
      '<div class="panel-actions">' + D.statusTag(c.status) + D.tag(c.country, 'blue') + '<span class="tiny faint">' + E(c.owner) + '</span></div></div>' +
      '<div class="panel-body"><div class="form-grid g4">' +
      D.kv([['活动目的', E(c.goal)], ['目标国家', D.countryName(c.country)], ['目标客户群', E(c.audience)], ['发布渠道', c.channels.join(' / ')]]) + '</div>' +
      '<div class="field mt12"><label class="field-label">中文原稿（生成来源，可编辑保存）</label><textarea class="textarea" style="min-height:76px" data-bind="' + draftKey + '">' + E(zh) + '</textarea></div>' +
      '<div class="flex between center mt10 wrap g8"><div class="flex g8 center wrap">' +
      '<select class="select" style="width:150px" data-action="social.setLang" data-change="1">' + ['en', 'de', 'ja', 'fr'].map(function (l) { return '<option value="' + l + '"' + (u.lang === l ? ' selected' : '') + '>目标：' + D.langName(l) + '</option>'; }).join('') + '</select>' +
      D.realTag('真实模型生成') + '</div>' +
      '<div class="flex g6"><button class="btn btn-sm" data-action="social.saveDraft">' + D.icon('save', 12) + '保存中文原稿</button>' +
      '<button class="btn btn-sm btn-ai" data-action="social.generate">' + D.icon('wand', 12) + '生成多语言内容</button></div></div></div></div>' +
      (focusGenerate ? '<div class="callout ai">' + D.icon('wand', 14) + '<div><b>内容生成工作区</b>：修改中文原稿 → 选择目标语言 → 生成 → 人工编辑 → 保存版本 → 提交审核 → 标记发送。每一步都会沉淀到工作记录。</div></div>' : '') +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('globe') + '多语言内容与版本 <span class="panel-sub">' + c.versions.length + ' 个语言版本</span></div>' +
      '<div class="panel-actions"><button class="btn btn-xs" data-action="social.matrix">' + D.icon('columns', 11) + '多语言矩阵</button></div></div>' +
      '<div class="panel-body">' + versions + '</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('history') + '活动工作记录</div></div><div class="panel-body"><div class="timeline">' +
      D.S.records.filter(function (r) { return r.module === 'social' && r.ctx && r.ctx.campaignId === c.id; }).concat([{ title: '活动创建', time: c.created, summary: c.owner }]).map(function (r) {
        return '<div class="tl-item"><span class="tl-dot v"></span><div class="tl-body"><b>' + E(r.title) + '</b> · ' + E(r.summary || '') + '</div><div class="tl-time">' + E(r.time) + '</div></div>';
      }).join('') + '</div></div></div>' +
      '</div></div>';
  }
  function privateCustomers() {
    var rows = D.S.privateCustomers.map(function (x) {
      return '<tr><td><div class="flex g8 center">' + D.avatar(x.name, 'av-blue', 'sm') + '<span class="primary">' + E(x.name) + '</span></div></td>' +
        '<td>' + D.tag(x.country, 'blue') + '</td><td>' + D.tag(x.tier, x.tier === '高价值会员' ? 'green' : x.tier === '沉睡会员' ? 'red' : '') + '</td>' +
        '<td class="mono tiny">' + E(x.product) + '</td><td>' + E(x.channel) + '</td><td class="tiny faint">' + E(x.lastTouch) + '</td>' +
        '<td class="tiny muted">' + E(x.note) + '</td><td class="text-right"><button class="btn btn-xs" data-action="social.touch" data-id="' + x.id + '">记录触达</button></td></tr>';
    }).join('');
    return '<div class="notice-strip">' + D.icon('users', 15) + '<div>私域客户维护按会员分层与最近触达时间管理，触达记录写入企业数据库，但尚未对接邮件 / 消息真实投递服务。</div></div>' +
      '<div class="grid-4 mb14">' + ['高价值会员', '活跃会员', '普通会员', '沉睡会员'].map(function (t) {
        var n = D.S.privateCustomers.filter(function (x) { return x.tier === t; }).length;
        return '<div class="card" style="padding:12px"><div class="tiny muted">' + t + '</div><div class="kpi-val" style="font-size:22px;margin-top:5px">' + n + '<small>人</small></div></div>';
      }).join('') + '</div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('users') + '私域客户分层与触达记录</div><div class="panel-actions"><span class="tiny faint">共 ' + D.S.privateCustomers.length + ' 位</span></div></div>' +
      D.tbl(['客户', '国家', '会员层级', '已购产品', '触达渠道', '最近触达', '备注', ''], rows) + '</div>';
  }
  function newProductCampaigns() {
    return '<div class="notice-strip">' + D.icon('zap', 15) + '<div>新品推广内容模板：基于产品档案自动生成推广要点，运营可一键带入营销活动。</div></div>' +
      '<div class="grid-2">' + D.S.products.filter(function (p) { return p.status === '新品' || p.id === 'p1'; }).map(function (p) {
        return '<div class="card"><div class="flex g10 center mb10">' + D.avatar(p.sku.slice(4), p.color) + '<div class="grow"><span class="strong small">' + E(p.name) + '</span><div class="tiny faint mono">' + p.sku + '</div></div>' + D.statusTag(p.status) + '</div>' +
          '<div class="section-title tiny mb6">推广要点（中文原稿）</div>' +
          '<div class="callout info" style="font-size:11.5px">' + D.icon('lightbulb', 13) + '<div>' + E(p.descZh.slice(0, 105)) + '…</div></div>' +
          '<div class="section-title tiny mt10 mb6">核心卖点</div><div class="chips">' + p.features.map(function (k) { return D.tag(window.LOCALIZED[k].zh); }).join('') + '</div>' +
          '<div class="flex g6 mt12"><button class="btn btn-sm btn-ai" data-action="social.fromProduct" data-id="' + p.id + '">' + D.icon('wand', 12) + '生成推广内容</button>' +
          '<button class="btn btn-sm" data-action="product.open" data-id="' + p.id + '">产品档案</button></div></div>';
      }).join('') + '</div>';
  }
  function socialMatrix() {
    var rows = [];
    D.S.campaigns.forEach(function (c) {
      ['en', 'de', 'ja', 'fr'].forEach(function (l) {
        var v = c.versions.find(function (x) { return x.lang === l; });
        rows.push('<tr><td><span class="primary">' + E(c.name) + '</span><div class="sub">' + E(c.country) + ' · ' + E(c.goal) + '</div></td>' +
          '<td>' + D.tag(D.langName(l), 'blue') + '</td><td>' + (v ? D.statusTag(v.status) : D.tag('未生成')) + '</td><td>' + (v ? D.tag(v.send, v.send === '已发送' ? 'green' : '') : '—') + '</td>' +
          '<td class="tiny muted" style="max-width:360px"><div class="truncate-2">' + E(v ? v.text : '—') + '</div></td>' +
          '<td class="text-right"><button class="btn btn-xs" data-action="social.open" data-id="' + c.id + '">编辑</button></td></tr>');
      });
    });
    return '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('columns') + '多语言内容矩阵 <span class="panel-sub">活动 × 语言 × 审核 × 发送状态</span></div>' +
      '<div class="panel-actions"><button class="btn btn-xs" data-action="social.back">' + D.icon('arrow-left', 11) + '返回活动工作区</button></div></div>' +
      D.tbl(['营销活动', '语言', '审核状态', '发送状态', '内容摘要', ''], rows) + '</div>';
  }
  D.view('social', function () {
    var sub = D.S.ui.sub.social;
    var body = sub === '私域客户维护' ? privateCustomers() : sub === '新品推广内容' ? newProductCampaigns() : sub === '多语言内容管理' ? socialMatrix() : campaignDetail(sub === '社媒内容生成');
    return D.pageHead('social', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="social.new">' + D.icon('plus', 14) + '创建营销活动</button>') +
      D.subtabs('social') +
      '<div class="mock-banner">' + D.icon('wand', 15) + '<div><b>企业版社媒内容生产</b>：多语言文案由云端模型基于中文原稿生成并附中文意思对照；活动创建、版本保存、审核与发送状态流转写入企业数据库。<b>尚未对接</b>：社媒渠道发布 API。</div></div>' + body;
  });
  D.on('social.open', function (el) { D.S.ui.social.campaignId = el.dataset.id; D.S.ui.sub.social = '营销活动管理'; D.save(); D.render(); });
  D.on('social.setLang', function (el) { D.S.ui.social.lang = el.value; D.save(); D.render(); });
  D.on('social.saveDraft', function () {
    var c = D.campaign(D.S.ui.social.campaignId); if (!c) return;
    var key = 'social.draft.' + c.id;
    c.draftZh = D.draft(key, c.draftZh); D.clearDraft(key);
    D.save(); D.render(); D.toast('中文原稿已保存', 'success');
  });
  D.on('social.generate', function () {
    var u = D.S.ui.social, c = D.campaign(u.campaignId); if (!c) return;
    var key = 'social.draft.' + c.id;
    var zh = D.draft(key, c.draftZh); c.draftZh = zh; D.clearDraft(key);
    var p = D.S.products.find(function (x) { return zh.indexOf(x.name) >= 0; }) || D.product('p1');
    var g = D.mockSocial(c, u.lang, p);
    var exist = c.versions.find(function (v) { return v.lang === u.lang; });
    if (exist) { exist.text = g.text; exist.zh = g.zh; exist.status = '草稿'; exist.send = '未发送'; exist.updated = D.shortNow(); }
    else c.versions.push({ lang: u.lang, status: '草稿', send: '未发送', updated: D.shortNow(), text: g.text, zh: g.zh });
    D.addRecord({ module: 'social', type: '社媒内容', title: c.name + ' · ' + D.langName(u.lang) + ' 版本生成', productId: p.id, country: c.country, status: '草稿', summary: '由中文原稿模型生成目标语言内容，含中文意思对照', ctx: { module: 'social', sub: '多语言内容管理', campaignId: c.id } });
    D.save(); D.render(); D.toast('已生成 ' + D.langName(u.lang) + ' 版本', 'ai');
  });
  D.on('social.saveVersion', function (el) {
    var c = D.campaign(D.S.ui.social.campaignId); if (!c) return;
    var i = parseInt(el.dataset.idx, 10), v = c.versions[i]; if (!v) return;
    var key = 'social.v.' + c.id + '.' + v.lang;
    v.text = D.draft(key, v.text); D.clearDraft(key); v.updated = D.shortNow();
    D.addRecord({ module: 'social', type: '社媒内容', title: c.name + ' · ' + D.langName(v.lang) + ' 版本已保存', productId: 'ALL', country: c.country, status: v.status, summary: '人工编辑后保存内容版本', ctx: { module: 'social', sub: '营销活动管理', campaignId: c.id } });
    D.save(); D.render(); D.toast('内容版本已保存并写入工作记录', 'success');
  });
  D.on('social.setVersionStatus', function (el) {
    var c = D.campaign(D.S.ui.social.campaignId); if (!c) return;
    c.versions[parseInt(el.dataset.idx, 10)].status = el.value; D.save(); D.render(); D.toast('审核状态已更新为「' + el.value + '」');
  });
  D.on('social.setSendStatus', function (el) {
    var c = D.campaign(D.S.ui.social.campaignId); if (!c) return;
    c.versions[parseInt(el.dataset.idx, 10)].send = el.value; D.save(); D.render(); D.toast('发送状态已更新（仅界面状态）');
  });
  D.on('social.sendVersion', function (el) {
    var c = D.campaign(D.S.ui.social.campaignId); if (!c) return;
    var v = c.versions[parseInt(el.dataset.idx, 10)]; if (!v) return;
    v.send = '已发送'; v.updated = D.shortNow();
    D.addRecord({ module: 'social', type: '社媒内容', title: c.name + ' · ' + D.langName(v.lang) + ' 标记已发送', productId: 'ALL', country: c.country, status: '已发送', summary: '界面状态变更，尚未对接社媒发布 API', ctx: { module: 'social', sub: '多语言内容管理', campaignId: c.id } });
    D.save(); D.render(); D.toast('已标记为已发送（未真实发布到平台）', 'ai');
  });
  D.on('social.new', function () {
    D.modal({
      title: '创建营销活动', sub: '创建后进入活动工作区，可继续生成多语言内容',
      body: '<form id="modal-form" class="form-grid g2">' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">活动名称</label><input class="input" name="name" value="旅拍场景 · Osmo Pocket 3 内容投放" required></div>' +
        '<div class="field"><label class="field-label">活动目的</label><input class="input" name="goal" value="新品引流与加购"></div>' +
        '<div class="field"><label class="field-label">目标国家</label><select class="select" name="country">' + ['US', 'DE', 'JP', 'FR', 'UK'].map(function (c) { return '<option value="' + c + '">' + c + ' · ' + D.countryName(c) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">目标客户群</label><input class="input" name="audience" value="25–40 岁通勤与户外人群"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">发布渠道（逗号分隔）</label><input class="input" name="channels" value="Instagram,TikTok,邮件"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">中文原稿</label><textarea class="textarea" name="draftZh" required>口袋里的 1 英寸：DJI Osmo Pocket 3 以 1 英寸 CMOS 与三轴机械增稳拍出稳定画面，2 英寸旋转屏一转即可切换横竖拍。4K/120fps 仅慢动作模式支持，不要写成常规规格。</textarea></div>' +
        '</form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="social.new.submit">创建活动</button>'
    });
  });
  D.on('social.new.submit', function (el, ev, form) {
    var c = {
      id: D.uid('c'), name: form.name, goal: form.goal, country: form.country, audience: form.audience,
      channels: (form.channels || '邮件').split(/[,，]/).map(function (x) { return x.trim(); }).filter(Boolean),
      status: '草稿', created: D.now().slice(0, 10), owner: D.S.settings.profile.name + ' · 社媒组',
      draftZh: form.draftZh, versions: []
    };
    D.S.campaigns.unshift(c);
    D.S.ui.social.campaignId = c.id; D.S.ui.sub.social = '社媒内容生成';
    D.addRecord({ module: 'social', type: '社媒内容', title: c.name + ' · 活动已创建', productId: 'ALL', country: c.country, status: '草稿', summary: '新建营销活动，等待生成多语言内容', ctx: { module: 'social', sub: '营销活动管理', campaignId: c.id } });
    D.closeModal(); D.save(); D.render(); D.toast('营销活动已创建，可生成多语言内容', 'success');
  });
  D.on('social.touch', function (el) {
    var x = D.byId(D.S.privateCustomers, el.dataset.id); if (!x) return;
    x.lastTouch = D.now().slice(0, 10);
    D.addRecord({ module: 'social', type: '私域触达', title: x.name + ' · 私域触达记录', productId: 'ALL', country: x.country, status: '已完成', summary: '通过 ' + x.channel + ' 记录一次触达（仅状态变更，未对外投递）', ctx: { module: 'social', sub: '私域客户维护' } });
    D.save(); D.render(); D.toast('已记录一次触达（仅状态变更，未对外投递）', 'ai');
  });
  D.on('social.fromProduct', function (el) {
    var p = D.product(el.dataset.id);
    D.setDraft('social.new.draft', p.descZh);
    D.S.ui.social.productHint = p.id;
    D.handlers['social.new']();
    var f = document.querySelector('#modal-form [name=draftZh]');
    if (f) f.value = p.descZh;
    var n = document.querySelector('#modal-form [name=name]');
    if (n) n.value = p.name + ' · 新品推广';
  });
  D.on('social.matrix', function () { D.S.ui.sub.social = '多语言内容管理'; D.save(); D.render(); });
  D.on('social.back', function () { D.S.ui.sub.social = '营销活动管理'; D.save(); D.render(); });

  /* ==================== 海外推广与红人合作 ==================== */
  function influencerList() {
    var u = D.S.ui.influencer, q = (u.q || '').toLowerCase();
    return D.S.influencers.filter(function (x) {
      return !q || (x.name + x.handle + x.niche + x.platform).toLowerCase().indexOf(q) >= 0;
    }).map(function (x) {
      return '<div class="list-item ' + (x.id === u.influencerId ? 'active' : '') + '" data-action="infl.open" data-id="' + x.id + '">' +
        '<div class="li-top"><div class="flex g8 center grow">' + D.avatar(x.name, x.color, 'sm') + '<div class="li-title">' + E(x.name) + '</div></div>' + D.statusTag(x.status) + '</div>' +
        '<div class="li-desc">' + E(x.handle) + ' · ' + E(x.niche) + '</div>' +
        '<div class="li-meta">' + D.tag(x.platform, 'blue') + D.tag(x.country) + '<span>' + E(x.followersText) + ' 粉丝</span></div></div>';
    }).join('') || D.empty('没有匹配的红人', '调整搜索词', 'search');
  }
  function outreachEditor(inf) {
    var u = D.S.ui.influencer, lang = u.lang;
    var key = 'infl.outreach.' + inf.id + '.' + lang;
    var val = D.draft(key, (inf.outreach || {})[lang] || '');
    var langs = ['de', 'en', 'ja', 'fr', 'zh'].map(function (l) { return '<button class="subtab ' + (lang === l ? 'active' : '') + '" data-action="infl.setLang" data-lang="' + l + '">' + D.langName(l) + '</button>'; }).join('');
    var zhNote = lang !== 'zh' ? '<div class="callout info mt8" style="font-size:11px">' + D.icon('language', 13) + '<div><b>中文意思对照</b>：' + E((inf.outreach || {}).zh || '引用红人近期内容说明匹配理由，提出寄送评测样机（无发布义务），说明广告标注要求与评测独立性，并询问是否需要参数表与条款。') + '</div></div>' : '';
    return '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('mail') + '多语言商务邀约草稿</div>' +
      '<div class="panel-actions">' + D.realTag('模型生成 · 可编辑') + '</div></div>' +
      '<div class="subtabs" style="margin:0 14px 12px">' + langs + '</div>' +
      '<div class="panel-body" style="padding-top:0">' +
      (val ? '<div class="editor-box"><div class="editor-bar"><span>目标语言：' + D.langName(lang) + ' · ' + (lang === 'de' ? '需标注 Anzeige' : lang === 'ja' ? '需标注 PR' : lang === 'fr' ? '需标注 Publicité' : lang === 'en' ? '需标注 #ad' : '内部对照用') + '</span><span>' + val.length + ' 字符</span></div>' +
        '<textarea class="textarea" style="min-height:190px" data-bind="' + key + '">' + E(val) + '</textarea></div>' : '<div class="empty">' + D.icon('mail', 28) + '<div class="e-title">该语言暂无邀约草稿</div><div class="e-sub">点击下方「生成邀约」按目标语言创建</div></div>') +
      zhNote +
      '<div class="flex between center mt10 wrap g8"><div class="tiny faint">' + D.icon('info', 12) + ' 仅使用公开主页列出的商务联系方式；邀约需引用具体视频说明匹配理由。</div>' +
      '<div class="flex g6"><button class="btn btn-sm" data-action="infl.generate">' + D.icon('wand', 12) + '生成邀约</button>' +
      '<button class="btn btn-sm" data-action="infl.saveOutreach">' + D.icon('save', 12) + '保存草稿</button>' +
      '<button class="btn btn-sm btn-primary" data-action="infl.markSent">' + D.icon('send', 12) + '标记已发送</button></div></div>' +
      '</div></div>';
  }
  function influencerDetail() {
    var u = D.S.ui.influencer, inf = D.influencer(u.influencerId) || D.S.influencers[0];
    if (!inf) return D.empty('暂无红人档案', '点击「新增红人」创建', 'users');
    D.S.ui.influencer.influencerId = inf.id;
    var p = /mic|收音|访谈|audio/i.test(inf.recent) ? 'p3' : /combo|套装|续航|battery/i.test(inf.recent) ? 'p2' : /広角|wide|レンズ|lens/i.test(inf.recent) ? 'p5' : 'p1';
    return '<div class="split left-narrow"><div class="pane"><div class="pane-head"><div class="pane-title">' + D.icon('users') + '红人列表</div><button class="btn btn-xs btn-primary" data-action="infl.new">' + D.icon('plus', 11) + '新增</button></div>' +
      '<div style="padding:9px 10px;border-bottom:1px solid var(--line-soft)"><input class="input" style="height:30px;min-height:30px" placeholder="搜索名称 / 平台 / 领域…" value="' + E(D.S.ui.influencer.q || '') + '" data-bind="influencer.q" data-action="infl.search" data-enter="1"/></div>' +
      '<div class="pane-scroll">' + influencerList() + '</div><div class="pane-foot"><span class="tiny faint">共 ' + D.S.influencers.length + ' 位 · 仅公开信息</span></div></div>' +
      '<div class="flex col g14" style="min-width:0">' +
      '<div class="panel"><div class="panel-body"><div class="flex g14 center wrap">' + D.avatar(inf.name, inf.color, 'lg') +
      '<div class="grow" style="min-width:220px"><div class="page-title" style="font-size:17px">' + E(inf.name) + ' ' + D.statusTag(inf.status) + '</div>' +
      '<div class="tiny faint mt4">' + E(inf.handle) + ' · ' + E(inf.platform) + ' · ' + E(D.countryName(inf.country)) + ' · ' + E(inf.niche) + '</div>' +
      '<div class="flex g8 center mt8 wrap">' + D.tag(inf.followersText + ' 粉丝', 'blue') + (inf.practice ? D.tag('演练档案 · 联系方式为占位值', 'amber') : (inf.verified ? D.tag('公开商务邮箱已核实', 'green') : D.tag('待核实公开联系方式', 'amber'))) + D.tag('负责人 ' + E(inf.owner), 'plain') + '</div></div>' +
      '<div class="flex col g6"><a class="btn btn-sm" href="' + E(inf.url) + '" target="_blank" rel="noopener">' + D.icon('external', 12) + '公开主页</a>' +
      (inf.email ? '<button class="btn btn-sm" data-action="copy.text" data-text="' + E(inf.email) + '">' + D.icon('copy', 12) + '复制商务邮箱</button>' : '') +
      (inf.verified ? '' : '<button class="btn btn-sm btn-outline" data-action="infl.verify">标记已核实</button>') + '</div></div>' +
      '<div class="grid-4 mt14" style="gap:10px">' +
      '<div><div class="tiny faint">平台</div><div class="strong small mt4">' + E(inf.platform) + '</div></div>' +
      '<div><div class="tiny faint">国家 / 语言</div><div class="strong small mt4">' + E(inf.country) + ' · ' + D.langName(inf.lang) + '</div></div>' +
      '<div><div class="tiny faint">已核实公开商务邮箱</div><div class="strong small mt4 mono">' + E(inf.email || '未找到') + '</div></div>' +
      '<div><div class="tiny faint">近期内容</div><div class="strong small mt4 truncate-2">' + E(inf.recent || '—') + '</div></div>' +
      '</div><div class="callout info mt12">' + D.icon('info', 14) + '<div>' + E(inf.note) + '</div></div></div></div>' +
      '<div class="split c2">' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('history') + '合作记录</div><button class="btn btn-xs" data-action="infl.followView">' + D.icon('calendar', 11) + '跟进计划</button></div>' +
      '<div class="panel-body"><div class="timeline">' + (inf.collabs.length ? inf.collabs.map(function (x) {
        return '<div class="tl-item"><span class="tl-dot g"></span><div class="tl-body">' + E(x.text) + '</div><div class="tl-time">' + E(x.date) + '</div></div>';
      }).join('') : '<div class="tiny faint">暂无合作记录，可先发送邀约。</div>') + '</div></div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('calendar') + '下一步跟进计划</div><button class="btn btn-xs btn-primary" data-action="infl.addFollow">' + D.icon('plus', 11) + '新增</button></div>' +
      '<div class="panel-body">' + inf.followUps.map(function (f, i) {
        return '<div class="list-item" style="padding:8px 0"><div class="li-top"><div class="li-title" style="white-space:normal">' + E(f.plan) + '</div>' + (f.done ? D.tag('已完成', 'green') : D.tag('待执行', 'amber')) + '</div>' +
          '<div class="li-meta"><span>' + E(f.date) + '</span><button class="btn btn-xs btn-ghost" data-action="infl.followDone" data-idx="' + i + '">' + (f.done ? '标记未完成' : '标记完成') + '</button></div></div>';
      }).join('') + '</div></div></div>' +
      outreachEditor(inf) +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('link') + '关联产品与知识资料</div></div><div class="panel-body"><div class="grid-2" style="gap:10px">' +
      '<div class="ref-card" style="margin:0"><div class="ref-name">关联产品</div><div class="mt8 flex g8 center">' + D.avatar(D.skuOf(p).slice(4), (D.product(p) || {}).color || 'av-blue', 'sm') + '<span class="small strong">' + E(D.productName(p)) + '</span></div>' +
      '<div class="tiny faint mono mt6">' + E(D.skuOf(p)) + '</div><button class="btn btn-xs mt8" data-action="product.open" data-id="' + p + '">查看产品档案 →</button></div>' +
      '<div class="ref-card" style="margin:0"><div class="ref-name">合作合规依据</div><div class="mt8 tiny muted">《红人合作商务条款模板》d14、《海外推广合规须知》d15、《品牌用语规范》d13</div>' +
      '<button class="btn btn-xs mt8" data-action="knowledge.open" data-id="d14">查看条款 →</button></div></div></div></div>' +
      '</div></div>';
  }
  function influencerTable() {
    var rows = D.S.influencers.map(function (x) {
      return '<tr class="clickable" data-action="infl.open" data-id="' + x.id + '"><td><div class="flex g8 center">' + D.avatar(x.name, x.color, 'sm') + '<div><span class="primary">' + E(x.name) + '</span><div class="sub">' + E(x.handle) + '</div></div></div></td>' +
        '<td>' + D.tag(x.platform, 'blue') + '</td><td>' + D.tag(x.country) + '</td><td>' + E(x.niche) + '</td><td>' + E(x.followersText) + '</td>' +
        '<td class="mono tiny">' + E(x.email || '未登记') + '</td><td>' + (x.practice ? D.tag('演练占位', 'plain') : (x.verified ? D.tag('已核实', 'green') : D.tag('待核实', 'amber'))) + '</td>' +
        '<td>' + D.statusTag(x.status) + '</td><td class="text-right"><a class="btn btn-xs" href="' + E(x.url) + '" target="_blank" rel="noopener">' + D.icon('external', 11) + '</a></td></tr>';
    }).join('');
    return '<div class="notice-strip">' + D.icon('shield', 15) + '<div>红人档案为演练样本：主页链接与商务邮箱均为 .example 占位值，不代表真实公开信息。正式使用时只登记已在公开主页核实的联系方式，系统不提供私人联系方式抓取能力。</div></div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('users') + '红人信息整理</div><div class="panel-actions"><button class="btn btn-xs btn-primary" data-action="infl.new">' + D.icon('plus', 11) + '新增红人</button></div></div>' +
      D.tbl(['红人 / 主页', '平台', '国家', '内容领域', '粉丝量', '公开商务邮箱', '核实状态', '合作状态', ''], rows) + '</div>';
  }
  function followView() {
    var rows = [];
    D.S.influencers.forEach(function (x) {
      x.followUps.forEach(function (f, i) {
        rows.push('<tr><td><span class="primary">' + E(x.name) + '</span><div class="sub mono">' + E(x.handle) + '</div></td><td>' + D.tag(x.country, 'blue') + '</td>' +
          '<td>' + E(f.date) + '</td><td>' + E(f.plan) + '</td><td>' + (f.done ? D.tag('已完成', 'green') : D.tag('待执行', 'amber')) + '</td>' +
          '<td class="text-right"><button class="btn btn-xs" data-action="infl.followDone" data-id="' + x.id + '" data-idx="' + i + '">切换状态</button></td></tr>');
      });
    });
    return '<div class="panel"><div class="panel-head"><div class="panel-title">' + D.icon('calendar') + '全部合作跟进记录</div><div class="panel-actions"><span class="tiny faint">共 ' + rows.length + ' 条计划</span></div></div>' +
      D.tbl(['红人', '国家', '计划日期', '跟进内容', '状态', ''], rows) + '</div>' +
      '<div class="callout info mt14">' + D.icon('info', 14) + '<div>跟进计划写入企业云数据库；尚未对接日历、邮件与提醒服务。</div></div>';
  }
  D.view('influencer', function () {
    var sub = D.S.ui.sub.influencer;
    var body = sub === '红人信息整理' ? influencerTable() : sub === '合作跟进记录' ? followView() : influencerDetail();
    var focusNote = '';
    if (sub === '商务邀约生成') focusNote = '<div class="notice-strip">' + D.icon('mail', 15) + '<div><b>商务邀约生成视图</b>：在下方「多语言商务邀约草稿」中选择目标语言 → 生成邀约（引用红人近期内容）→ 人工编辑 → 保存草稿。未核实的公开联系方式不允许生成。</div></div>';
    else if (sub === '多语言邀约') focusNote = '<div class="notice-strip">' + D.icon('globe', 15) + '<div><b>多语言邀约视图</b>：DE / EN / JA / FR / 中文 五个语言页签各自独立保存；每条外文邀约都附中文意思对照，面向创作者的正文不含中文。</div></div>';
    else if (sub === '红人档案') focusNote = '<div class="notice-strip">' + D.icon('users', 15) + '<div><b>红人档案视图</b>：左侧列表切换红人，右侧同步展示基本资料、合作记录、跟进计划、多语言邀约与关联产品资料。</div></div>';
    return D.pageHead('influencer', '<button class="btn btn-sm" data-action="capability.open">' + D.icon('info', 14) + '能力边界</button><button class="btn btn-sm btn-primary" data-action="infl.new">' + D.icon('plus', 14) + '新增红人档案</button>') +
      D.subtabs('influencer') +
      '<div class="mock-banner">' + D.icon('wand', 15) + '<div><b>企业版商务邀约</b>：多语言邀约由云端模型按红人公开内容生成；档案、草稿、跟进计划写入企业数据库。<b>尚未对接</b>：邮件真实投递与平台数据抓取；联系方式仅登记公开主页已核实项。</div></div>' + focusNote + body;
  });
  D.on('infl.open', function (el) { D.S.ui.influencer.influencerId = el.dataset.id; D.S.ui.sub.influencer = '红人档案'; D.save(); D.render(); });
  D.on('infl.search', function () { D.save(); D.render(); });
  D.on('infl.setLang', function (el) { D.S.ui.influencer.lang = el.dataset.lang; D.save(); D.render(); });
  D.on('infl.generate', function () {
    var u = D.S.ui.influencer, inf = D.influencer(u.influencerId); if (!inf) return;
    if (!inf.verified) { D.toast('该红人公开商务联系方式尚未核实，请先核实后再生成邀约', 'warn'); return; }
    var p = D.product('p1');
    var g = D.mockOutreach(inf, u.lang, p);
    D.setDraft('infl.outreach.' + inf.id + '.' + u.lang, g.text);
    if (!inf.outreach) inf.outreach = {};
    inf.outreach[u.lang] = g.text;
    if (!inf.outreach.zh) inf.outreach.zh = g.zh;
    D.addRecord({ module: 'influencer', type: '商务邀约', title: inf.name + ' · ' + D.langName(u.lang) + ' 邀约草稿生成', productId: p.id, country: inf.country, status: '草稿', summary: '引用近期内容《' + (inf.recent || '') + '》说明匹配理由（模型生成结果）', ctx: { module: 'influencer', sub: '多语言邀约', influencerId: inf.id } });
    D.save(); D.render(); D.toast('已生成 ' + D.langName(u.lang) + ' 邀约草稿', 'ai');
  });
  D.on('infl.saveOutreach', function () {
    var u = D.S.ui.influencer, inf = D.influencer(u.influencerId); if (!inf) return;
    var key = 'infl.outreach.' + inf.id + '.' + u.lang;
    var v = D.draft(key, '');
    if (!v.trim()) { D.toast('草稿为空，请先生成邀约', 'warn'); return; }
    if (!inf.outreach) inf.outreach = {};
    inf.outreach[u.lang] = v; D.clearDraft(key);
    D.addRecord({ module: 'influencer', type: '商务邀约', title: inf.name + ' · ' + D.langName(u.lang) + ' 邀约已保存', productId: 'ALL', country: inf.country, status: '草稿', summary: '人工编辑后的邀约草稿', ctx: { module: 'influencer', sub: '多语言邀约', influencerId: inf.id } });
    D.save(); D.render(); D.toast('邀约草稿已保存', 'success');
  });
  D.on('infl.markSent', function () {
    var u = D.S.ui.influencer, inf = D.influencer(u.influencerId); if (!inf) return;
    var key = 'infl.outreach.' + inf.id + '.' + u.lang;
    if (!D.draft(key, (inf.outreach || {})[u.lang] || '').trim()) { D.toast('请先生成并保存邀约草稿', 'warn'); return; }
    inf.status = '洽谈中';
    inf.collabs.unshift({ date: D.now().slice(0, 10), text: '标记已发送 ' + D.langName(u.lang) + ' 邀约（仅状态变更，未对外投递）' });
    D.addRecord({ module: 'influencer', type: '商务邀约', title: inf.name + ' · 邀约标记已发送', productId: 'ALL', country: inf.country, status: '洽谈中', summary: '界面状态变更，尚未对接邮件投递服务', ctx: { module: 'influencer', sub: '合作跟进记录', influencerId: inf.id } });
    D.save(); D.render(); D.toast('已标记为已发送（未对外投递）', 'ai');
  });
  D.on('infl.verify', function () {
    var inf = D.influencer(D.S.ui.influencer.influencerId); if (!inf) return;
    inf.verified = true; D.save(); D.render(); D.toast('已标记公开商务联系方式为「已核实」', 'success');
  });
  D.on('infl.followDone', function (el) {
    var inf = D.influencer(el.dataset.id || D.S.ui.influencer.influencerId); if (!inf) return;
    var f = inf.followUps[parseInt(el.dataset.idx, 10)]; if (!f) return;
    f.done = !f.done; D.save(); D.render(); D.toast('跟进计划已标记为' + (f.done ? '已完成' : '待执行'));
  });
  D.on('infl.addFollow', function () {
    D.modal({
      title: '新增跟进计划',
      body: '<form id="modal-form" class="form-grid g2"><div class="field" style="grid-column:1/-1"><label class="field-label">计划日期</label><input class="input" type="date" name="date" value="2026-11-20"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">跟进内容</label><textarea class="textarea" name="plan" required>确认样品签收情况，发送产品资料与拍摄要点</textarea></div></form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="infl.addFollow.submit">保存计划</button>'
    });
  });
  D.on('infl.addFollow.submit', function (el, ev, form) {
    var inf = D.influencer(D.S.ui.influencer.influencerId); if (!inf) return;
    inf.followUps.push({ date: form.date, plan: form.plan, done: false });
    D.closeModal(); D.save(); D.render(); D.toast('跟进计划已新增', 'success');
  });
  D.on('infl.followView', function () { D.S.ui.sub.influencer = '合作跟进记录'; D.save(); D.render(); });
  D.on('infl.new', function () {
    D.modal({
      title: '新增红人档案', sub: '仅登记公开主页信息与已核实的公开商务联系方式',
      body: '<form id="modal-form" class="form-grid g2">' +
        '<div class="field"><label class="field-label">红人名称</label><input class="input" name="name" value="Lena Fischer" required></div>' +
        '<div class="field"><label class="field-label">主页账号</label><input class="input" name="handle" value="@lena.outdoor"></div>' +
        '<div class="field"><label class="field-label">平台</label><select class="select" name="platform"><option>YouTube</option><option>TikTok</option><option>Instagram</option></select></div>' +
        '<div class="field"><label class="field-label">所属国家</label><select class="select" name="country">' + ['DE', 'US', 'JP', 'FR', 'UK'].map(function (c) { return '<option value="' + c + '">' + c + ' · ' + D.countryName(c) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">内容领域</label><input class="input" name="niche" value="旅拍 / Vlog 器材"></div>' +
        '<div class="field"><label class="field-label">粉丝量</label><input class="input" name="followers" type="number" value="76000"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">公开主页链接</label><input class="input" name="url" value="https://www.youtube.com/@lena-outdoor-example"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">已核实的公开商务邮箱（留空表示待核实）</label><input class="input" name="email" placeholder="business@example.com"></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="field-label">近期内容 / 备注</label><textarea class="textarea" name="recent">2026-10-30《Camping Coffee Setup》</textarea></div>' +
        '</form>',
      foot: '<button class="btn" data-action="modal.close">取消</button><button class="btn btn-primary" data-action="infl.new.submit">创建档案</button>'
    });
  });
  D.on('infl.new.submit', function (el, ev, form) {
    var c = form.country;
    var x = {
      id: D.uid('i'), name: form.name, handle: form.handle || '@new', platform: form.platform, country: c,
      niche: form.niche || '—', followers: parseInt(form.followers || '0', 10),
      followersText: (parseInt(form.followers || '0', 10) / 10000).toFixed(1) + ' 万',
      url: form.url || '#', email: form.email || '', verified: !!form.email, status: '待联系',
      lang: (window.COUNTRIES[c] || {}).lang || 'en', color: 'av-blue', note: form.recent || '新建档案，待补充公开信息。',
      recent: form.recent || '', collabs: [], outreach: {}, followUps: [{ date: '2026-11-18', plan: '核实公开商务联系方式并发送首封邀约', done: false }], owner: D.S.settings.profile.name
    };
    D.S.influencers.unshift(x);
    D.S.ui.influencer.influencerId = x.id; D.S.ui.sub.influencer = '红人档案';
    D.addRecord({ module: 'influencer', type: '红人合作', title: x.name + ' · 红人档案已创建', productId: 'ALL', country: c, status: '待联系', summary: '手动新增红人档案（仅公开信息）', ctx: { module: 'influencer', sub: '红人档案', influencerId: x.id } });
    D.closeModal(); D.save(); D.render(); D.toast('红人档案已创建', 'success');
  });
})();
