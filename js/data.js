/* ============================================================
   AI 知识与内容协作平台 — 业务数据层
   ------------------------------------------------------------
   数据真实性分层（务必如实理解，不要混为一谈）：
   1) 产品事实层 = 真实。产品参数、FAQ、售后保修、包装清单、使用限制
      全部来自 DJI 大疆创新官方公开页面，见 window.DATA_SOURCE.sources，
      采集日期 2026-11-14。每条知识资料带 source / sourceDate / verified。
   2) 企业过程层 = 演练。企业主体、成员、客户工单、订单号、红人档案、
      营销活动、工作记录均为演示业务流程而构造，不代表 DJI 官方系统，
      也不代表任何真实客户或创作者。界面中统一标注「演练数据」。
   3) 本工作台不是 DJI 官方产品，DJI / Osmo Pocket 3 为第三方真实商品，
      仅用作真实产品知识验证样本。
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 真实知识来源（RAG 可追溯的根） ---------- */
  window.DATA_SOURCE = {
    product: 'DJI Osmo Pocket 3',
    brand: 'DJI 大疆创新',
    collectedAt: '2026-11-14',
    statement: '产品参数 / FAQ / 保修期限均引自 DJI 官方公开页面；企业主体、客户、成员、红人与工作记录为演练数据。',
    sources: [
      { id: 'S1', name: 'Osmo Pocket 3 官方产品页', url: 'https://www.dji.com/cn/osmo-pocket-3', use: '核心卖点、影像系统、充电与续航说明、脚注条件' },
      { id: 'S2', name: 'Osmo Pocket 3 技术参数（中文镜像）', url: 'https://www.dji.com/mc/osmo-pocket-3/specs', use: '尺寸重量、传感器、镜头、ISO、录像规格、电池、温度、码流、文件系统' },
      { id: 'S3', name: 'Osmo Pocket 3 Specs（英文镜像）', url: 'https://dji.com/mx/osmo-pocket-3/specs', use: '英文参数对照、Wi-Fi / 蓝牙规格、软件更新保证期限' },
      { id: 'S4', name: 'Osmo Pocket 3 技术支持 / 常见问题', url: 'https://www.dji.com/cn/support/product/osmo-pocket-3', use: '激活、连接手机与电脑、素材导出、16GB 拆分、美颜、慢动作、全景' },
      { id: 'S5', name: 'Support for Osmo Pocket 3（英文 FAQ）', url: 'https://dji.com/uk/support/product/osmo-pocket-3', use: '英文 FAQ、最小对焦距离、D-Log M、息屏录制、RTMP、Audio Zoom、HDMI 限制' },
      { id: 'S6', name: 'Osmo Pocket 3 新手快速攻略', url: 'https://support.dji.com/help/content?customId=zh-cn03400009024', use: '包装清单、充电方式、开关机、按键、云台模式、存储卡要求' },
      { id: 'S7', name: 'DJI 售后服务政策', url: 'https://www.dji.com/ie/mobile/service/policy', use: '主机与配件保修期限' },
      { id: 'S8', name: 'DJI 商城 · Osmo Pocket 3 全能套装', url: 'https://app-store.dji.com/lu/product/osmo-pocket-3-creator-combo', use: '全能套装包装清单与参考零售价' },
      { id: 'S9', name: '手持产品激活说明', url: 'https://support.dji.com/help/content?customId=en-us03400006759', use: 'Osmo Pocket 3 需通过 DJI Mimo app 激活' }
    ]
  };

  /* ---------- 导航：按业务功能分组，所有模块对所有访问者开放 ---------- */
  window.NAV = [
    { group: '工作台概览', icon: 'grid', items: ['dashboard'] },
    { group: '客服与商品内容', icon: 'headset', items: ['service', 'listing'] },
    { group: '营销与海外推广', icon: 'megaphone', items: ['social', 'influencer'] },
    { group: '共享知识资产', icon: 'book', items: ['qa', 'knowledge', 'records'] },
    { group: '质量与优化', icon: 'shield', items: ['quality'] },
    { group: '系统设置', icon: 'settings', items: ['settings'] }
  ];

  /* 岗位档案与角色映射已移除：不区分角色，也没有角色可见性与默认落地页差异。 */

  window.MODULES = {
    dashboard: {
      title: '工作台首页', en: 'Workspace Overview', icon: 'grid',
      desc: '展示跨模块团队待办与全局概览：工单、内容版本、知识库更新与团队动态。',
      tabs: []
    },
    qa: {
      title: 'AI 知识问答', en: 'Knowledge Q&A', icon: 'sparkles',
      desc: '基于真实产品知识切片检索 + 云端大模型的多轮问答，回答带可追溯引用与来源链接。',
      tabs: ['知识问答', '产品知识查询', '企业 SOP 查询', '多语言问答', '历史会话']
    },
    service: {
      title: '客服与售后', en: 'Customer Service', icon: 'headset',
      desc: '客服工单工作空间：客户问题、多轮沟通、真实模型回复草稿与官方知识上下文。',
      tabs: ['客户问题管理', '客服对话工作区', '产品故障排查', '售后政策查询', '回复草稿管理']
    },
    listing: {
      title: 'Listing 内容管理', en: 'Listing Studio', icon: 'file-text',
      desc: '从真实中文产品事实出发，生成并管理多国家 / 多语言 Listing 版本与审核记录。',
      tabs: ['产品档案', 'Listing 内容生成', '标题生成', '五点描述生成', '产品描述生成', '多国家语言版本', '内容审核与版本管理']
    },
    social: {
      title: '社媒与私域运营', en: 'Social & CRM', icon: 'megaphone',
      desc: '营销活动工作空间：中文原稿 → 多语言内容 → 审核 → 渠道发送状态。',
      tabs: ['营销活动管理', '社媒内容生成', '私域客户维护', '新品推广内容', '多语言内容管理']
    },
    influencer: {
      title: '海外推广与红人合作', en: 'Influencer Outreach', icon: 'users',
      desc: '红人档案、公开商务信息整理、多语言邀约与跟进记录（档案为演练数据）。',
      tabs: ['红人档案', '红人信息整理', '商务邀约生成', '多语言邀约', '合作跟进记录']
    },
    knowledge: {
      title: '企业知识库', en: 'Knowledge Base', icon: 'book',
      desc: '真实产品资料的统一沉淀：官方参数、说明书要点、FAQ、排障、保修政策与企业 SOP，含知识切片与来源。',
      tabs: ['全部资料', '产品知识', '产品参数', '说明书', 'FAQ', '故障排查', '售后政策', '品牌资料', '商务合作', '企业 SOP']
    },
    records: {
      title: '我的工作记录', en: 'My Work Log', icon: 'history',
      desc: '汇总各业务模块产生的工作记录，支持筛选、收藏、编辑与恢复历史工作上下文。',
      tabs: ['全部工作记录', '知识问答记录', '客服处理记录', 'Listing 内容记录', '社媒内容记录', '红人合作记录', '收藏内容']
    },
    quality: {
      title: '质量与知识优化', en: 'Quality & Optimization', icon: 'shield',
      desc: 'Badcase、知识缺失、真实检索测试、回答质量检查与 Prompt 版本管理。',
      tabs: ['Badcase 记录', '知识缺失反馈', '知识检索测试', 'AI 回答质量检查', 'Prompt 管理']
    },
    settings: {
      title: '系统设置', en: 'Settings', icon: 'settings',
      desc: '工作区偏好、模型配置、系统基础设置、数据管理、审计与用量、能力边界。',
      tabs: ['个人设置', '模型配置', '系统基础设置', '数据管理', '审计与用量', '能力边界']
    }
  };

  window.COUNTRIES = {
    US: { name: '美国', flag: 'US', lang: 'en', langName: '英语', currency: '$' },
    DE: { name: '德国', flag: 'DE', lang: 'de', langName: '德语', currency: '€' },
    JP: { name: '日本', flag: 'JP', lang: 'ja', langName: '日语', currency: '¥' },
    FR: { name: '法国', flag: 'FR', lang: 'fr', langName: '法语', currency: '€' },
    UK: { name: '英国', flag: 'UK', lang: 'en', langName: '英语', currency: '£' }
  };
  window.LANGS = { zh: '中文', en: 'English', ja: '日本語', de: 'Deutsch', fr: 'Français' };
  window.SERVICE_STATUS = ['待处理', '处理中', '待客户反馈', '待人工确认', '已解决', '已关闭'];
  window.REVIEW_STATUS = ['草稿', '待审核', '已通过', '需修改'];

  /* ---------- 真实卖点的多语言表述（数值均来自官方资料） ---------- */
  window.LOCALIZED = {
    cmos1: { zh: '1 英寸 CMOS 影像传感器', en: '1-inch CMOS sensor', de: '1-Zoll-CMOS-Sensor', ja: '1インチ CMOS センサー', fr: 'Capteur CMOS 1 pouce' },
    video4k120: { zh: '4K/120fps 慢动作录制', en: '4K/120fps slow-motion recording', de: '4K/120-fps-Zeitlupenaufnahme', ja: '4K/120fps スローモーション撮影', fr: 'Ralenti 4K/120 fps' },
    screen2: { zh: '2 英寸旋转触摸屏，556 × 314，700 尼特', en: '2-inch rotatable touchscreen, 556 × 314, 700 nits', de: '2-Zoll-Dreh-Touchscreen, 556 × 314, 700 Nits', ja: '2インチ回転式タッチスクリーン、556 × 314、700 nit', fr: 'Écran tactile rotatif 2 pouces, 556 × 314, 700 nits' },
    gimbal3: { zh: '三轴云台机械增稳，抖动抑制量 ±0.005°', en: '3-axis mechanical gimbal stabilisation, ±0.005° angular vibration range', de: '3-Achsen-Gimbal mit mechanischer Stabilisierung, ±0,005°', ja: '3軸ジンバルメカニカル手ブレ補正、振動抑制 ±0.005°', fr: 'Stabilisation mécanique par nacelle 3 axes, ±0,005°' },
    battery166: { zh: '1300 mAh 电池，最长 166 分钟工作时间', en: '1300 mAh battery, up to 166 minutes operating time', de: '1300-mAh-Akku, bis zu 166 Minuten Betriebszeit', ja: '1300mAh バッテリー、最大 166 分の動作時間', fr: 'Batterie 1300 mAh, jusqu’à 166 minutes d’autonomie' },
    charge16: { zh: '16 分钟充至 80%，32 分钟充满（DJI 65W PD 快充）', en: '16 mins to 80%, 32 mins to 100% with DJI 65W PD charger', de: '16 Min. auf 80 %, 32 Min. auf 100 % mit DJI 65W PD Ladegerät', ja: 'DJI 65W PD 充電器で 16 分で 80%、32 分で 100%', fr: '16 min à 80 %, 32 min à 100 % avec chargeur DJI 65 W PD' },
    focus: { zh: '全像素疾速对焦，最近对焦距离 20 cm', en: 'Full-pixel PDAF, minimum object distance 20 cm', de: 'Vollpixel-Phasenautofokus, Naheinstellgrenze 20 cm', ja: '全画素位相差オートフォーカス、最短撮影距離 20 cm', fr: 'Autofocus à détection de phase pleins pixels, distance minimale 20 cm' },
    dlogm: { zh: '10-bit D-Log M 与 HLG 色彩模式', en: '10-bit D-Log M and HLG colour modes', de: '10-Bit-D-Log-M- und HLG-Farbprofile', ja: '10-bit D-Log M / HLG カラーモード', fr: 'Modes colorimétriques 10 bits D-Log M et HLG' },
    follow6: { zh: '智能跟随 6.0', en: 'ActiveTrack 6.0', de: 'ActiveTrack 6.0', ja: 'アクティブトラック 6.0', fr: 'ActiveTrack 6.0' },
    osmoaudio: { zh: 'DJI OsmoAudio 可直连 2 个 DJI Mic 2 / Mic Mini 发射器', en: 'DJI OsmoAudio connects up to two DJI Mic 2 / Mic Mini transmitters directly', de: 'DJI OsmoAudio verbindet direkt bis zu zwei DJI Mic 2 / Mic Mini Sender', ja: 'DJI OsmoAudio で DJI Mic 2 / Mic Mini 送信機を 2 台まで直接接続', fr: 'DJI OsmoAudio connecte directement jusqu’à deux émetteurs DJI Mic 2 / Mic Mini' },
    weight179: { zh: '179 g，139.7 × 42.2 × 33.5 mm', en: '179 g, 139.7 × 42.2 × 33.5 mm', de: '179 g, 139,7 × 42,2 × 33,5 mm', ja: '179 g、139.7 × 42.2 × 33.5 mm', fr: '179 g, 139,7 × 42,2 × 33,5 mm' },
    sd1tb: { zh: '无内置存储，microSD 卡最大支持 1 TB，文件系统 exFAT', en: 'No built-in storage, microSD up to 1 TB, exFAT file system', de: 'Kein interner Speicher, microSD bis 1 TB, Dateisystem exFAT', ja: '内蔵ストレージなし、microSD 最大 1TB、exFAT', fr: 'Pas de stockage intégré, microSD jusqu’à 1 To, système exFAT' },
    bitrate130: { zh: '视频最大码流 130 Mbps，MP4（H.264 / HEVC）', en: 'Max video bitrate 130 Mbps, MP4 (H.264 / HEVC)', de: 'Max. Video-Bitrate 130 Mbit/s, MP4 (H.264 / HEVC)', ja: '最大ビットレート 130Mbps、MP4（H.264 / HEVC）', fr: 'Débit vidéo max. 130 Mbit/s, MP4 (H.264 / HEVC)' },
    temp040: { zh: '工作温度 0 °C 至 40 °C，充电温度 5 °C 至 45 °C', en: 'Operating 0° to 40° C, charging 5° to 45° C', de: 'Betrieb 0 bis 40 °C, Laden 5 bis 45 °C', ja: '動作温度 0〜40℃、充電温度 5〜45℃', fr: 'Fonctionnement 0 à 40 °C, charge 5 à 45 °C' },
    warranty12: { zh: '主机官方保修 12 个月，自收到商品当日起算', en: '12-month official warranty for the main unit, counted from delivery', de: '12 Monate offizielle Garantie für das Hauptgerät ab Erhalt', ja: '本体のメーカー保証は 12 か月、商品受取日から起算', fr: 'Garantie officielle 12 mois sur l’unité principale, à compter de la réception' },
    mic3: { zh: '3 个麦克风，立体声收音，48 kHz 16-bit AAC', en: 'Three microphones, stereo audio, 48 kHz 16-bit AAC', de: 'Drei Mikrofone, Stereoton, 48 kHz 16-Bit AAC', ja: '3 基のマイク、ステレオ収音、48kHz 16-bit AAC', fr: 'Trois microphones, audio stéréo, AAC 48 kHz 16 bits' },
    beauty: { zh: '智能美颜 2.0（仅视频模式，最高支持 4K/60fps）', en: 'Glamour Effects 2.0 in video mode only, up to 4K/60fps', de: 'Beauty-Effekte 2.0 nur im Videomodus, bis 4K/60 fps', ja: 'ビューティー効果 2.0（動画モードのみ、最大 4K/60fps）', fr: 'Effets beauté 2.0 en mode vidéo uniquement, jusqu’à 4K/60 fps' },
    rtmp: { zh: '支持 RTMP 平台直播，可作 USB 网络摄像头', en: 'RTMP livestreaming and USB webcam mode supported', de: 'RTMP-Livestreaming und USB-Webcam-Modus unterstützt', ja: 'RTMP 配信と USB ウェブカメラモードに対応', fr: 'Diffusion RTMP et mode webcam USB pris en charge' },
    lens20: { zh: '等效焦距 20 mm，f/2.0 光圈，焦点范围 0.2 m 至无穷远', en: '20 mm equivalent focal length, f/2.0 aperture, focus 0.2 m to infinity', de: '20 mm äquivalente Brennweite, Blende f/2.0, Fokus 0,2 m bis unendlich', ja: '等效焦点距離 20mm、F2.0、焦点範囲 0.2m〜無限遠', fr: 'Focale équivalente 20 mm, ouverture f/2.0, mise au point 0,2 m à l’infini' }
  };

  var SRC = {
    product: 'https://www.dji.com/cn/osmo-pocket-3',
    specs: 'https://www.dji.com/mc/osmo-pocket-3/specs',
    specEn: 'https://dji.com/mx/osmo-pocket-3/specs',
    faq: 'https://www.dji.com/cn/support/product/osmo-pocket-3',
    faqEn: 'https://dji.com/uk/support/product/osmo-pocket-3',
    guide: 'https://support.dji.com/help/content?customId=zh-cn03400009024',
    warranty: 'https://www.dji.com/ie/mobile/service/policy',
    combo: 'https://app-store.dji.com/lu/product/osmo-pocket-3-creator-combo'
  };
  var DAY = '2026-11-14';

  /* ---------- 产品档案（真实在售商品；SKU 为工作台内部管理编码，非 DJI 官方货号） ---------- */
  window.SEED = {
    products: [
      {
        id: 'p1', sku: 'DJI-OP3-STD', name: 'DJI Osmo Pocket 3 标准版', nameEn: 'DJI Osmo Pocket 3 (Standard)',
        cat: '口袋云台相机', line: 'Osmo Pocket 系列', color: 'av-blue', launch: '详见官方产品页', owner: '商品资料组（演练）',
        markets: ['US', 'DE', 'JP', 'FR', 'UK'], status: '在售', verified: true, source: SRC.product, sourceDate: DAY,
        price: { US: '以站点实时售价为准', DE: '以站点实时售价为准', JP: '以站点实时售价为准', FR: '以站点实时售价为准', UK: '以站点实时售价为准' },
        specs: [['影像传感器', '1 英寸 CMOS'], ['镜头', '等效焦距 20 mm / f/2.0'], ['最高录像规格', '4K/120fps（仅慢动作模式）'], ['屏幕', '2 英寸 OLED 旋转触摸屏，556 × 314，700 尼特'], ['尺寸', '139.7 × 42.2 × 33.5 mm'], ['重量', '179 g'], ['电池', '1300 mAh / 10.01 Wh / 7.70 V'], ['工作时间', '166 分钟（1080p/24fps、息屏、关闭 Wi-Fi、25 °C）'], ['充电时间', '16 分钟至 80%，32 分钟至 100%（DJI 65W PD）'], ['存储', '无内置存储，microSD 最大 1 TB，exFAT'], ['视频最大码流', '130 Mbps，MP4（H.264 / HEVC）'], ['工作温度', '0 °C 至 40 °C'], ['麦克风', '3 个，立体声 48 kHz 16-bit AAC'], ['主机保修', '12 个月']],
        features: ['cmos1', 'video4k120', 'screen2', 'gimbal3', 'battery166', 'charge16', 'focus', 'weight179', 'sd1tb', 'warranty12'],
        descZh: 'DJI Osmo Pocket 3 采用 1 英寸 CMOS 与三轴云台机械增稳，支持 4K/120fps（仅慢动作模式）与 10-bit D-Log M / HLG。2 英寸旋转屏可快速切换横竖拍，配合全像素疾速对焦与智能跟随 6.0。机身内置 1300 mAh 电池，官方标定工作时间 166 分钟（25 °C、1080p/24fps、关闭 Wi-Fi 且息屏）；使用 DJI 65W PD 快充 16 分钟可充至 80%、32 分钟充满（充电器需另购）。无内置存储，需插入 microSD 卡（最大 1 TB，exFAT）。首次使用需通过 DJI Mimo app 激活。',
        keywords: { US: ['DJI Osmo Pocket 3', '1-inch CMOS gimbal camera', '4K vlog camera'], DE: ['DJI Osmo Pocket 3', '1-Zoll-Gimbal-Kamera', 'Vlog Kamera 4K'], JP: ['DJI Osmo Pocket 3', '1インチ ジンバルカメラ', 'Vlog カメラ'], FR: ['DJI Osmo Pocket 3', 'caméra nacelle 1 pouce', 'caméra vlog 4K'] },
        titles: {
          en: 'DJI Osmo Pocket 3, 1-Inch CMOS 4K/120fps Vlog Camera with 2-Inch Rotatable Touchscreen, 3-Axis Gimbal, ActiveTrack 6.0',
          de: 'DJI Osmo Pocket 3, 1-Zoll-CMOS 4K/120-fps-Vlog-Kamera mit 2-Zoll-Drehdisplay, 3-Achsen-Gimbal, ActiveTrack 6.0',
          ja: 'DJI Osmo Pocket 3 1インチ CMOS 4K/120fps Vlog カメラ 2インチ回転タッチスクリーン 3軸ジンバル アクティブトラック 6.0',
          fr: 'DJI Osmo Pocket 3, caméra vlog 1 pouce 4K/120 fps, écran tactile rotatif 2 pouces, nacelle 3 axes, ActiveTrack 6.0'
        }
      },
      {
        id: 'p2', sku: 'DJI-OP3-COMBO', name: 'DJI Osmo Pocket 3 全能套装', nameEn: 'DJI Osmo Pocket 3 Creator Combo',
        cat: '全能套装', line: 'Osmo Pocket 系列', color: 'av-violet', launch: '详见官方商城', owner: '商品资料组（演练）',
        markets: ['US', 'DE', 'JP', 'FR', 'UK'], status: '在售', verified: true, source: SRC.combo, sourceDate: DAY,
        price: { US: '以站点实时售价为准', DE: '以站点实时售价为准', JP: '以站点实时售价为准', FR: '以站点实时售价为准', UK: '以站点实时售价为准' },
        specs: [['主机', 'Osmo Pocket 3（同标准版）'], ['套装内含', '增广镜、DJI Mic 2 发射器（透明黑）、防风毛套、背夹磁铁'], ['套装内含', '续航手柄、Osmo 迷你三脚架、收纳包、1/4" 螺纹手柄'], ['续航手柄', '满电约为主机增加 62% 续航（1080p/24fps 增加 103 分钟）'], ['收音', 'DJI OsmoAudio 可直连 2 个 DJI Mic 2 / Mic Mini 发射器'], ['参考零售价', '¥3,099（DJI 商城，2026-11-14 采集，非固定定价）'], ['主机保修', '12 个月'], ['配件保修', '手柄 / Mic 2 发射器 12 个月；增广镜 / 三脚架 / 收纳包 3 个月']],
        features: ['osmoaudio', 'screen2', 'cmos1', 'gimbal3', 'battery166', 'warranty12'],
        descZh: '全能套装在标准版基础上增加 Osmo Pocket 3 增广镜、DJI Mic 2 发射器（透明黑）与防风毛套、背夹磁铁、续航手柄、Osmo 迷你三脚架、收纳包。官方说明：满电的续航手柄在 25 °C 实验室条件下约为主机增加 62% 续航（1080p/24fps 增加 103 分钟）；DJI OsmoAudio 可直连 2 个 DJI Mic 2 / Mic Mini 发射器实现双人收音。DJI 商城参考价 ¥3,099（2026-11-14 采集，价格随渠道与活动变化）。',
        keywords: { US: ['DJI Osmo Pocket 3 Creator Combo', 'DJI Mic 2 vlog kit', 'pocket gimbal creator combo'], DE: ['DJI Osmo Pocket 3 Creator Combo', 'Vlog Set mit DJI Mic 2'], JP: ['DJI Osmo Pocket 3 Creator Combo', 'Vlog セット DJI Mic 2'], FR: ['DJI Osmo Pocket 3 Creator Combo', 'kit vlog DJI Mic 2'] },
        titles: {
          en: 'DJI Osmo Pocket 3 Creator Combo, 1-Inch CMOS 4K/120fps Camera with DJI Mic 2 Transmitter, Battery Handle, Wide-Angle Lens and Mini Tripod',
          de: 'DJI Osmo Pocket 3 Creator Combo, 1-Zoll-CMOS Kamera mit DJI Mic 2 Sender, Akkugriff, Weitwinkelobjektiv und Mini-Stativ',
          ja: 'DJI Osmo Pocket 3 Creator Combo 1インチ CMOS 4K/120fps DJI Mic 2 送信機 バッテリーハンドル 広角レンズ ミニ三脚付き',
          fr: 'DJI Osmo Pocket 3 Creator Combo, caméra 1 pouce 4K/120 fps avec émetteur DJI Mic 2, poignée batterie, objectif grand angle et mini-trépied'
        }
      },
      {
        id: 'p3', sku: 'DJI-MIC2-TX', name: 'DJI Mic 2 发射器（透明黑）', nameEn: 'DJI Mic 2 Transmitter (Shadow Black)',
        cat: '官方音频配件', line: 'DJI Mic 系列', color: 'av-cyan', launch: '详见官方商城', owner: '配件资料组（演练）',
        markets: ['US', 'DE', 'JP', 'FR', 'UK'], status: '在售', verified: true, source: SRC.combo, sourceDate: DAY,
        price: { US: '以站点实时售价为准', DE: '以站点实时售价为准', JP: '以站点实时售价为准', FR: '以站点实时售价为准', UK: '以站点实时售价为准' },
        specs: [['适配', 'Osmo Pocket 3 全能套装内含'], ['直连能力', 'DJI OsmoAudio 最多直连 2 个发射器'], ['保修', '12 个月（官方售后服务政策）'], ['配套', '防风毛套、背夹磁铁随套装提供']],
        features: ['osmoaudio', 'mic3', 'warranty12'],
        descZh: 'DJI Mic 2 发射器（透明黑）为 Osmo Pocket 3 全能套装内含配件。官方说明 Pocket 3 通过 DJI OsmoAudio 可直连 2 个 DJI Mic 2 / Mic Mini 发射器，实现双人收音并简化创作装备。按 DJI 售后服务政策，DJI Mic 2 发射器保修 12 个月；防风毛套与背夹磁铁另有不同保修期限（防风毛套无保修期、背夹磁铁 3 个月）。',
        keywords: { US: ['DJI Mic 2 transmitter', 'wireless microphone for Osmo Pocket 3'], DE: ['DJI Mic 2 Sender', 'Funkmikrofon für Osmo Pocket 3'], JP: ['DJI Mic 2 送信機', 'Osmo Pocket 3 ワイヤレスマイク'], FR: ['émetteur DJI Mic 2', 'micro sans fil pour Osmo Pocket 3'] },
        titles: {
          en: 'DJI Mic 2 Transmitter (Shadow Black), Direct Connection to Osmo Pocket 3 via DJI OsmoAudio, 12-Month Official Warranty',
          de: 'DJI Mic 2 Sender (Shadow Black), direkte Verbindung mit Osmo Pocket 3 über DJI OsmoAudio, 12 Monate Garantie',
          ja: 'DJI Mic 2 送信機（シャドウブラック）DJI OsmoAudio で Osmo Pocket 3 に直接接続、メーカー保証 12 か月',
          fr: 'Émetteur DJI Mic 2 (Shadow Black), connexion directe à Osmo Pocket 3 via DJI OsmoAudio, garantie officielle 12 mois'
        }
      },
      {
        id: 'p4', sku: 'DJI-OP3-BH', name: 'Osmo Pocket 3 续航手柄', nameEn: 'Osmo Pocket 3 Battery Handle',
        cat: '官方供电配件', line: 'Osmo Pocket 系列', color: 'av-amber', launch: '详见官方商城', owner: '配件资料组（演练）',
        markets: ['US', 'DE', 'JP', 'FR', 'UK'], status: '在售', verified: true, source: SRC.product, sourceDate: DAY,
        price: { US: '以站点实时售价为准', DE: '以站点实时售价为准', JP: '以站点实时售价为准', FR: '以站点实时售价为准', UK: '以站点实时售价为准' },
        specs: [['续航增益', '满电约增加 62% 续航'], ['测试条件', '25 °C 实验室，1080p/24fps 增加 103 分钟'], ['套装关系', 'Osmo Pocket 3 全能套装内含'], ['保修', '12 个月（官方售后服务政策）']],
        features: ['battery166', 'warranty12', 'weight179'],
        descZh: 'Osmo Pocket 3 续航手柄为全能套装内含配件。官方脚注：在 25 °C 实验室条件下，加装满电的续航手柄可为主机增加约 62% 的续航时间（1080p/24fps 增加 103 分钟），数据仅供参考。按 DJI 售后服务政策，续航手柄保修 12 个月。',
        keywords: { US: ['Osmo Pocket 3 battery handle', 'extended battery grip'], DE: ['Osmo Pocket 3 Akkugriff'], JP: ['Osmo Pocket 3 バッテリーハンドル'], FR: ['poignée batterie Osmo Pocket 3'] },
        titles: {
          en: 'Osmo Pocket 3 Battery Handle, Adds up to 62% Operating Time (103 mins at 1080p/24fps), 12-Month Official Warranty',
          de: 'Osmo Pocket 3 Akkugriff, bis zu 62 % mehr Laufzeit (103 Min. bei 1080p/24 fps), 12 Monate Garantie',
          ja: 'Osmo Pocket 3 バッテリーハンドル 最大 62% の動作時間追加（1080p/24fps で 103 分）、保証 12 か月',
          fr: 'Poignée batterie Osmo Pocket 3, jusqu’à 62 % d’autonomie supplémentaire (103 min en 1080p/24 fps), garantie 12 mois'
        }
      },
      {
        id: 'p5', sku: 'DJI-OP3-WA', name: 'Osmo Pocket 3 增广镜', nameEn: 'Osmo Pocket 3 Wide-Angle Lens',
        cat: '官方光学配件', line: 'Osmo Pocket 系列', color: 'av-green', launch: '详见官方商城', owner: '配件资料组（演练）',
        markets: ['US', 'DE', 'JP', 'FR', 'UK'], status: '在售', verified: true, source: SRC.combo, sourceDate: DAY,
        price: { US: '以站点实时售价为准', DE: '以站点实时售价为准', JP: '以站点实时售价为准', FR: '以站点实时售价为准', UK: '以站点实时售价为准' },
        specs: [['套装关系', 'Osmo Pocket 3 全能套装内含'], ['保修', '3 个月（官方售后服务政策）'], ['说明', '具体光学参数以官方商品页为准，本工作台不推测']],
        features: ['lens20', 'warranty12'],
        descZh: 'Osmo Pocket 3 增广镜为全能套装内含配件，官方包装清单明确列出。按 DJI 售后服务政策，增广镜保修 3 个月。官方公开页面未在本工作台采集范围内给出更细的光学倍率参数，因此此处不填写推测数值，Listing 生成时也不得自行补充。',
        keywords: { US: ['Osmo Pocket 3 wide-angle lens'], DE: ['Osmo Pocket 3 Weitwinkelobjektiv'], JP: ['Osmo Pocket 3 広角レンズ'], FR: ['objectif grand angle Osmo Pocket 3'] },
        titles: {
          en: 'Osmo Pocket 3 Wide-Angle Lens, Official Creator Combo Accessory, 3-Month Official Warranty',
          de: 'Osmo Pocket 3 Weitwinkelobjektiv, offizielles Zubehör des Creator Combo, 3 Monate Garantie',
          ja: 'Osmo Pocket 3 広角レンズ Creator Combo 純正アクセサリー 保証 3 か月',
          fr: 'Objectif grand angle Osmo Pocket 3, accessoire officiel du Creator Combo, garantie 3 mois'
        }
      }
    ],

    /* ---------- 企业知识库：真实官方资料 + 企业内部 SOP（分类已标注） ---------- */
    docs: [
      {
        id: 'd1', title: 'Osmo Pocket 3 产品知识总览', type: '产品知识', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:10', status: '已生效', owner: '知识运营', size: '官方页面摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.product, sourceDate: DAY,
        content: 'DJI Osmo Pocket 3 是一英寸口袋云台相机，采用 1 英寸 CMOS、可快速切换横竖拍的 2 英寸旋转屏，配合全像素疾速对焦与三轴云台机械增稳。\n官方标注：4K/120fps 超高拍摄规格、10-Bit D-Log M & HLG、智能跟随 6.0、智能美颜 2.0、立体声收音与 DJI Mic 2 / Mic Mini 直连。\n重要前提：首次使用需通过 DJI Mimo app 激活；4K/120fps 仅在慢动作模式下支持。\n与 Pocket 2 的官方对比：传感器 1 英寸 vs 1/1.7 英寸；最高录像 4K/120fps vs 4K/60fps；屏幕 2 英寸 OLED 556×314 vs 1 英寸 LCD 240×220；充电 16 分钟充满 80% vs 48 分钟。',
        slices: [
          { id: 'd1-s1', text: 'Osmo Pocket 3 采用 1 英寸 CMOS、2 英寸可旋转触摸屏（556 × 314，700 尼特）与三轴云台机械增稳，支持横竖拍快速切换。', tokens: 52 },
          { id: 'd1-s2', text: '官方卖点：4K/120fps（仅慢动作模式）、10-bit D-Log M 与 HLG、智能跟随 6.0、全像素疾速对焦、智能美颜 2.0。', tokens: 46 },
          { id: 'd1-s3', text: '首次使用必须通过 DJI Mimo app 激活；官方明确 4K/120fps 仅在慢动作模式下支持。', tokens: 34 },
          { id: 'd1-s4', text: '与 Pocket 2 官方对比：1 英寸 vs 1/1.7 英寸 CMOS；4K/120fps vs 4K/60fps；2 英寸 OLED vs 1 英寸 LCD；16 分钟 vs 48 分钟充至 80%。', tokens: 54 }
        ],
        roles: ['客服专员', 'Listing 编辑', '社媒运营', '海外推广', '只读成员']
      },
      {
        id: 'd2', title: 'Osmo Pocket 3 官方技术参数表', type: '产品参数', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:12', status: '已生效', owner: '知识运营', size: '官方参数页摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.specs, sourceDate: DAY,
        content: '通用：尺寸 139.7 × 42.2 × 33.5 mm；重量 179 g；麦克风 3 个；触控屏 2.0 英寸、556 × 314、700 尼特；microSD 最大支持 1 TB。\n相机：1 英寸 CMOS；等效焦距 20 mm，f/2.0；焦点范围 0.2 m 至无穷远；ISO 拍照/录像 50–6400，低光视频 50–16000；电子快门 1/8000–1 s；单张照片约 940 万像素；照片最大 3840 × 2160（16:9）/ 3072 × 3072（1:1）。\n录像：4K 3840×2160@24/25/30/48/50/60fps；慢动作 4K@120fps、2.7K@120fps、1080p@120/240fps；低光视频 4K@24/25/30fps。\n存储与格式：最大码流 130 Mbps；exFAT；JPEG / JPEG+DNG；MP4（H.264 / HEVC）；无内置存储。音频 48 kHz 16-bit AAC。\n电池：Li-ion 1300 mAh / 10.01 Wh / 7.70 V；工作时间 166 分钟（25 °C、1080p/24fps、关闭 Wi-Fi 且息屏）；16 分钟至 80%、32 分钟至 100%（DJI 65W PD，另购）。\n环境：使用 0–40 °C，充电 5–45 °C。连接：Wi-Fi 802.11 a/b/g/n/ac；蓝牙 BLE 5.2 / BR/EDR。官方保证软件更新至 2026/12/31。',
        slices: [
          { id: 'd2-s1', text: '尺寸 139.7 × 42.2 × 33.5 mm，重量 179 g，3 个麦克风，2.0 英寸触控屏 556 × 314 / 700 尼特，microSD 最大 1 TB。', tokens: 52 },
          { id: 'd2-s2', text: '1 英寸 CMOS，等效焦距 20 mm、f/2.0，焦点范围 0.2 m 至无穷远；ISO 拍照与录像 50–6400，低光视频 50–16000。', tokens: 50 },
          { id: 'd2-s3', text: '单张照片约 940 万像素；照片最大 3840 × 2160（16:9）与 3072 × 3072（1:1）；电子快门 1/8000 秒至 1 秒。', tokens: 48 },
          { id: 'd2-s4', text: '普通录影 4K 3840×2160@24/25/30/48/50/60fps；慢动作 4K@120fps、1080p@120/240fps；4K/120fps 仅慢动作模式支持。', tokens: 52 },
          { id: 'd2-s5', text: '电池 1300 mAh / 10.01 Wh / 7.70 V；工作时间 166 分钟（25 °C、1080p/24fps、关闭 Wi-Fi 且息屏）；16 分钟充至 80%、32 分钟充满。', tokens: 54 },
          { id: 'd2-s6', text: '最大码流 130 Mbps；文件系统 exFAT；照片 JPEG / JPEG+DNG；视频 MP4（H.264 / HEVC）；机身无内置存储，必须插 microSD 卡。', tokens: 50 },
          { id: 'd2-s7', text: '工作温度 0 °C 至 40 °C，充电温度 5 °C 至 45 °C；Wi-Fi 802.11 a/b/g/n/ac；蓝牙 BLE 5.2；官方保证软件更新至 2026/12/31。', tokens: 50 },
          { id: 'd2-s8', text: '音频输出 48 kHz 16-bit AAC；云台最大控制转速 180.0°/秒，抖动抑制量 ±0.005°。', tokens: 34 }
        ],
        roles: ['客服专员', 'Listing 编辑', '品牌审核', '只读成员']
      },
      {
        id: 'd3', title: '全能套装与标准版包装清单 / 保修期限', type: '产品参数', productId: 'p2', sku: 'DJI-OP3-COMBO', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:16', status: '已生效', owner: '知识运营', size: '官方商城与政策页摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.combo, sourceDate: DAY,
        content: '标准版包装清单：Osmo Pocket 3 × 1、Type-C to Type-C PD 快充线、保护壳、DJI 手绳、1/4" 螺纹手柄。\n全能套装额外包含：增广镜、DJI Mic 2 发射器（透明黑）、防风毛套、背夹磁铁、续航手柄、Osmo 迷你三脚架、收纳包。\n官方售后服务政策保修期限：Osmo Pocket 3 主机 12 个月；1/4" 螺纹手柄 12 个月；DJI Mic 2 发射器 12 个月；续航手柄 12 个月；迷你三脚架、拓展转接件、磁吸 ND 镜套装、增广镜、美颜柔光镜、保护壳、收纳包、Mic 2 背夹磁铁均为 3 个月；防风毛套、Type-C PD 快充线、DJI 手绳无保修期。\n官方公告：保修期从收到商品当日起开始计算。\n参考零售价（2026-11-14 采集，非固定定价）：京东自营标准版套装 ¥2,599；DJI 商城全能套装 ¥3,099。',
        slices: [
          { id: 'd3-s1', text: '标准版包装清单：主机、Type-C to Type-C PD 快充线、保护壳、DJI 手绳、1/4" 螺纹手柄。', tokens: 36 },
          { id: 'd3-s2', text: '全能套装额外含：增广镜、DJI Mic 2 发射器（透明黑）、防风毛套、背夹磁铁、续航手柄、迷你三脚架、收纳包。', tokens: 44 },
          { id: 'd3-s3', text: '官方保修：主机与 1/4" 螺纹手柄、DJI Mic 2 发射器、续航手柄均 12 个月；增广镜、保护壳、收纳包、迷你三脚架等 3 个月；防风毛套、快充线、手绳无保修期。', tokens: 58 },
          { id: 'd3-s4', text: '官方公告明确保修期自收到商品当日起算；参考零售价（2026-11-14 采集）：标准版套装 ¥2,599、全能套装 ¥3,099。', tokens: 46 }
        ],
        roles: ['客服专员', 'Listing 编辑', '海外推广']
      },
      {
        id: 'd4', title: 'Osmo Pocket 3 Specifications (EN)', type: '说明书', productId: 'p1', sku: 'DJI-OP3-STD', country: 'US', lang: 'en', updated: '2026-11-14 09:20', status: '已生效', owner: '本地化组', size: '官方英文参数页摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.specEn, sourceDate: DAY,
        content: 'General: Dimensions 139.7 × 42.2 × 33.5 mm; Weight 179 g; 3 microphones; Touchscreen 2.0-inch, 556 × 314, 700 nits; microSD up to 1 TB.\nCamera: 1-inch CMOS; 20 mm equivalent, f/2.0; focus 0.2 m to infinity; ISO 50-6400 (photo/video), 50-16000 (low-light video); single shot approx. 9.4 MP; max image 3840 × 2160.\nGimbal: controllable pan -235° to 58°, tilt -120° to 70°, roll -45° to 45°; max controllable speed 180.0°/s; angular vibration range ±0.005°.\nVideo: 4K 3840×2160@24/25/30/48/50/60fps; Slow Motion 4K@120fps, 1080p@120/240fps; max bitrate 130 Mbps; MP4 (H.264/HEVC); exFAT; no built-in storage.\nBattery: 1300 mAh / 10.01 Wh / 7.70 V; operating time 166 mins (25 °C, 1080p/24fps, Wi-Fi off, screen off); 16 mins to 80%, 32 mins to 100% with DJI 65W PD charger (sold separately).\nOperating temperature 0° to 40° C; charging 5° to 45° C. Software updates guaranteed until 2026/12/31.',
        slices: [
          { id: 'd4-s1', text: 'Dimensions 139.7 × 42.2 × 33.5 mm, weight 179 g, 2.0-inch touchscreen 556 × 314 at 700 nits, microSD up to 1 TB.', tokens: 42 },
          { id: 'd4-s2', text: '1-inch CMOS, 20 mm f/2.0 lens, focus 0.2 m to infinity, ISO 50-6400 (low-light video up to 16000), approx. 9.4 MP stills.', tokens: 44 },
          { id: 'd4-s3', text: 'No built-in storage: footage is saved to a microSD card; exFAT, MP4 (H.264/HEVC), max bitrate 130 Mbps.', tokens: 36 },
          { id: 'd4-s4', text: 'Battery 1300 mAh / 10.01 Wh; 166 mins operating time at 25 °C and 1080p/24fps with Wi-Fi and screen off; 16 mins to 80% with DJI 65W PD charger.', tokens: 46 },
          { id: 'd4-s5', text: '4K/120fps is available only in Slow Motion mode; 1080p supports up to 240fps slow motion.', tokens: 28 }
        ],
        roles: ['客服专员', 'Listing 编辑', '本地化', '只读成员']
      },
      {
        id: 'd5', title: 'Osmo Pocket 3 サポート要点（JA）', type: '说明书', productId: 'p1', sku: 'DJI-OP3-STD', country: 'JP', lang: 'ja', updated: '2026-11-14 09:22', status: '已生效', owner: '本地化组', size: '官方 FAQ 本地化', version: 'v1.0', verified: true, kind: 'official-localized', source: SRC.faq, sourceDate: DAY,
        content: '本資料は DJI 公式サポート FAQ に基づく日本語ローカライズです。\n初回使用時は DJI Mimo app でのアクティベーションが必要です。手順：アプリをダウンロード → 本体の電源を入れる → スマートフォンの Bluetooth と Wi-Fi を有効化 → アプリ左上のカメラアイコンから接続 → 画面の指示に従ってアクティベーションを完了。\n本体に内蔵ストレージはありません。撮影素材は microSD カード（最大 1TB、exFAT）に保存されます。書き出しは DJI Mimo app 経由、microSD カードをパソコンに挿入、USB-C ケーブルで接続の 3 通りです。\n動画ファイルは約 16GB に近づくと画質を損なわずに自動分割されます。\n美顔機能は動画モードのみ対応し、写真モードでは使用できません。',
        slices: [
          { id: 'd5-s1', text: '初回使用時は DJI Mimo app でのアクティベーションが必要。Bluetooth と Wi-Fi を有効にし、アプリのカメラアイコンから接続して画面の指示に従う。', tokens: 48 },
          { id: 'd5-s2', text: '本体に内蔵ストレージはなく、素材は microSD カード（最大 1TB、exFAT）に保存される。DJI Mimo app / microSD カード / USB-C 接続の 3 通りで書き出せる。', tokens: 52 },
          { id: 'd5-s3', text: '動画は約 16GB に近づくと画質を損なわず自動分割される。美顔機能は動画モードのみで、写真モードでは使用できない。', tokens: 42 }
        ],
        roles: ['客服专员', '本地化', '只读成员']
      },
      {
        id: 'd6', title: 'Osmo Pocket 3 官方常见问题 FAQ（客服版）', type: 'FAQ', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:26', status: '已生效', owner: '客服中心', size: '官方技术支持页摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.faq, sourceDate: DAY,
        content: 'Q1 如何激活？→ 下载 DJI Mimo app → 长按拍摄键开机 → 开启手机蓝牙与 Wi-Fi → 在 app 首页点相机图标连接 → 按提示完成激活。\nQ2 如何连接手机？→ 开启 Wi-Fi 与蓝牙通过 DJI Mimo 连接（设备控制、固件升级、素材导出）；或在系统设置选择 OTG 有线连接，用 USB-C to USB-C 线连接支持 OTG 的手机导出文件。\nQ3 如何连接电脑？→ USB-C 线连接，支持文件传输与网络摄像头功能。\nQ4 如何导出素材？→ ① DJI Mimo app 导出至手机；② microSD 卡插入电脑；③ USB-C 线连接电脑或支持 OTG 的手机。\nQ5 视频为何被拆分？→ 文件接近 16GB 时无损自动拆分。\nQ6 拍照能用美颜吗？→ 不能，照片模式不支持；视频模式支持（单机或连手机均可），最高 4K/60fps，部分手机因性能仅支持导出 1080p/30fps。\nQ7 支持慢动作吗？→ 支持，最高 1080p/240fps 8 倍慢动作与 4K/120fps 4 倍慢动作。\nQ8 USB-C 口能用 HDMI 线输出实时画面吗？→ 不支持。',
        slices: [
          { id: 'd6-s1', text: '激活五步：下载 DJI Mimo app、长按拍摄键开机、开启手机蓝牙与 Wi-Fi、app 首页点相机图标连接、按提示完成激活。', tokens: 46 },
          { id: 'd6-s2', text: '导出素材三种方式：DJI Mimo app 导出至手机、microSD 卡插入电脑、USB-C 线连接电脑或支持 OTG 的手机。', tokens: 44 },
          { id: 'd6-s3', text: '照片模式不支持美颜；视频模式支持美颜，最高 4K/60fps，部分手机因处理性能仅能导出 1080p/30fps。', tokens: 42 },
          { id: 'd6-s4', text: '视频文件接近 16GB 时会无损自动拆分；慢动作最高支持 1080p/240fps（8 倍）与 4K/120fps（4 倍）。', tokens: 44 },
          { id: 'd6-s5', text: 'USB-C 接口不支持通过 HDMI 线输出实时画面；连接电脑支持文件传输与网络摄像头功能。', tokens: 38 }
        ],
        roles: ['客服专员', '品牌审核', '只读成员']
      },
      {
        id: 'd7', title: '首次使用：激活、充电与存储卡（官方指南）', type: 'FAQ', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:28', status: '已生效', owner: '客服中心', size: '官方新手攻略摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.guide, sourceDate: DAY,
        content: '充电：推荐使用 DJI 65W 便携充电器、DJI 30W USB-C 充电器或支持 PD 快充协议的 USB-C 充电器，搭配包装内 Type-C to Type-C PD 快充线。触发快充会提示「超级快充」，普通充电显示「充电中」。充至 80% 需 16 分钟、充满约 32 分钟（实验室条件，用 DJI 65W PD 快充测得，充电器需另购）。\n开关机：顺时针旋转触摸屏或短按拍摄键开机；长按拍摄键关机。\n按键：机身共两个按键 —— 拍摄按键与五维摇杆。从触摸屏顶部下滑进入控制中心。\n云台模式：默认增稳、俯仰锁定、FPV 三种。\n存储：无内置存储空间，影像存至 microSD 卡，推荐 UHS-I Speed Grade 3 评级的卡。官方推荐型号包括 SanDisk Extreme Pro 32GB V30 A1、Kingston Canvas Go!Plus 系列、Lexar SILVER PLUS microSDXC 系列等。',
        slices: [
          { id: 'd7-s1', text: '推荐 DJI 65W / 30W USB-C 或支持 PD 的充电器搭配包装内 Type-C PD 快充线；16 分钟充至 80%、约 32 分钟充满（充电器另购）。', tokens: 50 },
          { id: 'd7-s2', text: '顺时针旋转触摸屏或短按拍摄键开机，长按拍摄键关机；机身仅拍摄按键与五维摇杆两个按键，顶部下滑进入控制中心。', tokens: 46 },
          { id: 'd7-s3', text: '云台有默认增稳、俯仰锁定、FPV 三种模式。', tokens: 22 },
          { id: 'd7-s4', text: '无内置存储，影像存于 microSD 卡；推荐 UHS-I Speed Grade 3 卡，如 SanDisk Extreme Pro 32GB V30 A1、Kingston Canvas Go!Plus、Lexar SILVER PLUS 系列。', tokens: 52 }
        ],
        roles: ['客服专员', 'Listing 编辑', '只读成员']
      },
      {
        id: 'd8', title: '无法激活 / 连接 DJI Mimo 排查流程', type: '故障排查', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:32', status: '已生效', owner: '技术支持', size: '官方激活与 FAQ 编排', version: 'v1.0', verified: true, kind: 'official', source: SRC.faq, sourceDate: DAY,
        content: '步骤 1 确认已安装官方 DJI Mimo app（扫描相机屏幕提示二维码或应用商店下载）。\n步骤 2 长按拍摄按键开机（或旋转屏幕点亮）。\n步骤 3 手机同时开启蓝牙与 Wi-Fi，不要用仅开 Wi-Fi 的方式连接。\n步骤 4 在 DJI Mimo 首页点击左上角相机图标，选择对应 Wi-Fi 名称后点「连接手机」。\n步骤 5 连接后按 app 提示完成设备激活；激活前部分功能不可用。\n步骤 6 若需导出文件而非设备控制，可在系统设置选择 OTG 有线连接，用 USB-C to USB-C 线连接支持 OTG 的手机。\n说明：以上每一步均来自官方激活指南与技术支持 FAQ，未包含任何未经官方确认的「重置 / 恢复出厂」操作，客服不得自行添加。',
        slices: [
          { id: 'd8-s1', text: '激活前必须同时开启手机蓝牙与 Wi-Fi，并在 DJI Mimo 首页点左上角相机图标选择对应 Wi-Fi 名称连接。', tokens: 44 },
          { id: 'd8-s2', text: '长按拍摄按键开机或旋转屏幕点亮；连接 DJI Mimo 后按 app 提示完成激活，激活前部分功能不可用。', tokens: 42 },
          { id: 'd8-s3', text: '仅需导出文件时可在系统设置选择 OTG 有线连接，用 USB-C to USB-C 线连接支持 OTG 的手机。', tokens: 40 },
          { id: 'd8-s4', text: '官方 FAQ 未提供「恢复出厂」等额外操作，客服不得在回复中自行添加未经官方确认的步骤。', tokens: 40 }
        ],
        roles: ['客服专员', '只读成员']
      },
      {
        id: 'd9', title: '拍摄功能限制与素材导出 FAQ（英文原文）', type: '故障排查', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', lang: 'en', updated: '2026-11-14 09:36', status: '已生效', owner: '技术支持', size: '官方英文 FAQ 摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.faqEn, sourceDate: DAY,
        content: 'Minimum object distance: 20 cm.\nTimelapse modes: Hyperlapse, Timelapse and Motionlapse. Only videos are saved by default; use Pro mode (Video + JPEG / Video + RAW) to keep original images.\nD-Log M captures a wide dynamic range with a flat colour profile; it is not a LUT.\nGlamour Effects is available in video mode only, not photo mode; supports up to 4K/60fps, some phones export only 1080p/30fps.\nSlow motion: up to 1080p/240fps (8x) and 4K/120fps (4x).\nRecording splits automatically near 16 GB without quality loss.\nLivestreaming: RTMP platforms are supported. Screen-off recording can be set to 3 s / 15 s / 30 s / 1 min / 5 mins / 10 mins / never.\nAudio Zoom is enabled by default and activates with zoom changes; internal mic gain adjusts automatically and is not user-customisable, but gain can be customised with a third-party external recording device.\nThe USB-C port cannot output real-time footage via an HDMI cable.\nThe 1-inch sensor is an all-new stacked CMOS, not the same sensor as DJI Air 2S; it supports 4K/120fps uncropped recording in Slow Motion mode and full-pixel PDAF.',
        slices: [
          { id: 'd9-s1', text: 'Minimum object distance is 20 cm; full-pixel PDAF on an all-new 1-inch stacked CMOS (not the DJI Air 2S sensor).', tokens: 40 },
          { id: 'd9-s2', text: 'Glamour Effects works in video mode only (not photo), up to 4K/60fps; some phones export only 1080p/30fps.', tokens: 36 },
          { id: 'd9-s3', text: 'RTMP livestreaming is supported; screen-off recording can be set to 3s/15s/30s/1min/5mins/10mins/never; Audio Zoom is on by default.', tokens: 42 },
          { id: 'd9-s4', text: 'Internal mic gain is automatic and not user-adjustable; gain can be customised only with a third-party external recorder. USB-C cannot output via HDMI.', tokens: 40 },
          { id: 'd9-s5', text: 'D-Log M is a flat, low-contrast profile for post-processing, not a LUT; timelapse saves video by default, use Pro mode for original images.', tokens: 40 }
        ],
        roles: ['客服专员', 'Listing 编辑', '只读成员']
      },
      {
        id: 'd10', title: 'DJI 官方保修期限（主机与配件）', type: '售后政策', productId: 'ALL', sku: 'ALL', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:40', status: '已生效', owner: '法务合规', size: '官方售后政策摘录', version: 'v1.0', verified: true, kind: 'official', source: SRC.warranty, sourceDate: DAY,
        content: '适用产品 Osmo Pocket 3 的官方保修期限：\n· 12 个月：Osmo Pocket 3 主机、1/4" 螺纹手柄、DJI Mic 2 发射器、Osmo Pocket 3 续航手柄。\n· 3 个月：Osmo 迷你三脚架、拓展转接件、磁吸 ND 镜套装、增广镜、美颜柔光镜、保护壳、收纳包、DJI Mic 2 背夹磁铁。\n· 无保修期：DJI Mic 2 防风毛套、Type-C to Type-C PD 快充线、DJI 手绳。\n官方公告：保修期自收到商品当日起开始计算；保修期内因非人为性能故障导致的损坏可享官方无偿维修。\n可选增值服务：DJI Care 随心换（1 年版 2 次低价替换，2 年版 4 次，覆盖进水与跌落，含双向免运费）；具体权益以服务条款为准。\n重要边界：本工作台不复制各电商平台的退货时限与运费规则，订单相关规则一律以客户下单页面与平台政策为准，客服不得引用本知识库之外的数字。',
        slices: [
          { id: 'd10-s1', text: 'Osmo Pocket 3 主机官方保修 12 个月；1/4" 螺纹手柄、DJI Mic 2 发射器、续航手柄同为 12 个月。', tokens: 42 },
          { id: 'd10-s2', text: '增广镜、迷你三脚架、保护壳、收纳包、磁吸 ND 镜套装、美颜柔光镜、背夹磁铁等为 3 个月；防风毛套、PD 快充线、手绳无保修期。', tokens: 52 },
          { id: 'd10-s3', text: '官方公告：保修期从收到商品当日起算，保修期内非人为性能故障可享无偿维修。', tokens: 34 },
          { id: 'd10-s4', text: 'DJI Care 随心换 1 年版 2 次低价替换、2 年版 4 次，覆盖进水与跌落并含双向免运费，具体以服务条款为准。', tokens: 44 },
          { id: 'd10-s5', text: '平台退货时限与运费规则不在本知识库内，一律以客户下单页面与平台政策为准，禁止引用未核实数字。', tokens: 42 }
        ],
        roles: ['客服专员', '品牌审核', '只读成员']
      },
      {
        id: 'd11', title: 'Warranty & Service Facts (EN)', type: '售后政策', productId: 'ALL', sku: 'ALL', country: 'US', lang: 'en', updated: '2026-11-14 09:42', status: '已生效', owner: '法务合规', size: '官方售后政策英文对照', version: 'v1.0', verified: true, kind: 'official', source: SRC.warranty, sourceDate: DAY,
        content: 'Official warranty periods for Osmo Pocket 3: main unit 12 months; 1/4" thread handle, DJI Mic 2 transmitter and Battery Handle 12 months; mini tripod, expansion adapter, magnetic ND filters, wide-angle lens, beauty filter, protective case, carrying bag and DJI Mic 2 magnet 3 months; windscreen, Type-C PD cable and lanyard: no warranty period.\nThe warranty period starts from the date the product is received. DJI Care Refresh is an optional plan covering accidental damage including water damage and collisions, with low-cost replacements and free two-way shipping; terms are governed by the service agreement.\nDo not quote return windows, shipping-fee rules or A-to-z deadlines from this knowledge base: refer the customer to the marketplace order page and the platform policy.',
        slices: [
          { id: 'd11-s1', text: 'Osmo Pocket 3 main unit: 12-month official warranty; Battery Handle and DJI Mic 2 transmitter: 12 months; wide-angle lens and protective case: 3 months.', tokens: 44 },
          { id: 'd11-s2', text: 'The warranty period starts from the date the product is received.', tokens: 20 },
          { id: 'd11-s3', text: 'Do not quote return windows or A-to-z deadlines from this knowledge base; refer to the marketplace order page and platform policy.', tokens: 34 }
        ],
        roles: ['客服专员', '只读成员']
      },
      {
        id: 'd12', title: 'メーカー保証とサポート（JP）', type: '售后政策', productId: 'ALL', sku: 'ALL', country: 'JP', lang: 'ja', updated: '2026-11-14 09:44', status: '已生效', owner: '法务合规', size: '官方政策日本語ローカライズ', version: 'v1.0', verified: true, kind: 'official-localized', source: SRC.warranty, sourceDate: DAY,
        content: '本資料は DJI 公式のアフターサービスポリシーに基づく日本語ローカライズです。\nOsmo Pocket 3 本体のメーカー保証は 12 か月。1/4" ねじハンドル、DJI Mic 2 送信機、バッテリーハンドルも 12 か月です。\n増広レンズ、ミニ三脚、保護ケース、収納バッグ、マグネット ND フィルターなどは 3 か月。ウィンドスクリーン、Type-C PD ケーブル、ハンドストラップに保証期間は設定されていません。\n保証期間は商品を受け取った日から起算されます。\n返品期限や送料の規則は本ナレッジベースに記載しておりません。注文ページおよび販売プラットフォームの規約をご確認ください。',
        slices: [
          { id: 'd12-s1', text: 'Osmo Pocket 3 本体のメーカー保証は 12 か月。1/4" ねじハンドル、DJI Mic 2 送信機、バッテリーハンドルも 12 か月。', tokens: 42 },
          { id: 'd12-s2', text: '増広レンズ・ミニ三脚・保護ケース・収納バッグ等は 3 か月。ウィンドスクリーン・PD ケーブル・ハンドストラップに保証期間はない。', tokens: 44 },
          { id: 'd12-s3', text: '保証期間は商品受取日から起算。返品期限や送料規則は注文ページとプラットフォーム規約を参照してください。', tokens: 40 }
        ],
        roles: ['客服专员', '只读成员']
      },
      {
        id: 'd13', title: '跨境内容品牌与用语规范（企业内部）', type: '品牌资料', productId: 'ALL', sku: 'ALL', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:48', status: '已生效', owner: '品牌部', size: '内部规范', version: 'v2.0', verified: false, kind: 'internal-sop', source: '', sourceDate: DAY,
        content: '本文件为企业内部内容规范，非 DJI 官方文档。\n品牌与型号统一按官方写法：DJI Osmo Pocket 3 / DJI Mic 2 / DJI Mimo，不改写大小写，不添加未经官方确认的型号后缀。\n面向海外的内容不得出现中文字符、中文标点或中文营销口号。\n禁止使用「最」「第一」「100% 安全」等绝对化表述（EU / US 广告合规通用要求）。\n所有数值必须可在知识库官方参数切片中找到；官方未给出的参数（如增广镜光学倍率、防水等级）一律不得推测或补充。\n4K/120fps 必须注明「仅慢动作模式」；166 分钟必须注明测试条件；充电时长必须注明 DJI 65W PD 快充与充电器另购。',
        slices: [
          { id: 'd13-s1', text: '型号按官方写法 DJI Osmo Pocket 3 / DJI Mic 2 / DJI Mimo；海外内容不得出现中文字符或中文标点。', tokens: 40 },
          { id: 'd13-s2', text: '禁止绝对化表述；所有数值必须能在官方参数切片中找到，官方未给出的参数不得推测补充。', tokens: 38 },
          { id: 'd13-s3', text: '4K/120fps 须注明仅慢动作模式；166 分钟须注明测试条件；充电时长须注明 DJI 65W PD 与充电器另购。', tokens: 44 }
        ],
        roles: ['品牌审核', 'Listing 编辑', '社媒运营', '海外推广']
      },
      {
        id: 'd14', title: '红人合作商务条款模板（企业内部）', type: '商务合作', productId: 'ALL', sku: 'ALL', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:50', status: '已生效', owner: '海外推广部', size: '内部规范', version: 'v3.4', verified: false, kind: 'internal-sop', source: '', sourceDate: DAY,
        content: '本文件为企业内部条款模板，非 DJI 官方条款。\n合作形式：固定酬劳 / 佣金分成（CPS）/ 产品置换，三选一或组合。\n交付物：1 条主视频或图文 + 3 条 Story，发布后 30 天内不得删除，授权品牌二次剪辑 6 个月。\n合规要求：必须按平台规则标注 #ad / 有料案件宣伝 / Anzeige / Publicité，禁止绝对化功效表述。\n联系方式：仅使用创作者公开主页列出的商务邮箱，不得抓取或使用私人联系方式；未核实前不得发送邀约。\n产品事实：邀约中引用的参数必须来自官方知识切片，不得引用未公开的销售数据或竞品负面信息。',
        slices: [
          { id: 'd14-s1', text: '仅使用创作者公开主页列出的商务邮箱，禁止抓取私人联系方式；未核实前不得发送邀约。', tokens: 36 },
          { id: 'd14-s2', text: '必须按平台与所在国规则标注 #ad / 有料案件宣伝 / Anzeige / Publicité。', tokens: 32 },
          { id: 'd14-s3', text: '邀约中引用的产品参数必须来自官方知识切片，不得引用未公开销售数据或竞品负面信息。', tokens: 38 }
        ],
        roles: ['海外推广', '品牌审核']
      },
      {
        id: 'd15', title: '海外推广合规须知（EU / US / JP，企业内部）', type: '商务合作', productId: 'ALL', sku: 'ALL', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:52', status: '已生效', owner: '法务合规', size: '内部规范', version: 'v4.1', verified: false, kind: 'internal-sop', source: '', sourceDate: DAY,
        content: '本文件为企业内部合规清单，具体义务以目标国最新法规与平台规则为准。\nEU：遵循 UCPD 与各国广告标识要求，德国需显著标注 Anzeige / Werbung。\nUS：FTC 要求赞助关系清晰披露，#ad 需出现在内容前部而非折叠区。\nJP：景品表示法与ステマ規制，需明示「PR / 提供」。\n数据：不得在邀约中引用未公开的第三方销售数据或竞品负面信息。',
        slices: [
          { id: 'd15-s1', text: 'DE 需显著标注 Anzeige / Werbung；US FTC 要求 #ad 出现在内容前部；JP 需明示 PR / 提供。', tokens: 40 },
          { id: 'd15-s2', text: '邀约中不得引用未公开的第三方销售数据或竞品负面信息；具体义务以目标国最新法规为准。', tokens: 38 }
        ],
        roles: ['海外推广', '品牌审核', '社媒运营']
      },
      {
        id: 'd16', title: '客诉升级 SOP（企业内部）', type: '企业 SOP', productId: 'ALL', sku: 'ALL', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:54', status: '已生效', owner: '客服中心', size: '内部流程', version: 'v5.2', verified: false, kind: 'internal-sop', source: '', sourceDate: DAY,
        content: '本文件为企业内部流程，非 DJI 官方售后流程。\n一级（普通咨询）：客服按知识库标准答复，30 分钟内首次响应。\n二级（产品故障）：执行对应官方排查流程并留存步骤记录，仍无法解决则引导客户通过官方售后渠道处理。\n三级（平台纠纷 / 差评）：2 小时内升级至客服主管，同步品牌部与法务，按平台要求准备材料。\n四级（安全 / 合规 / 大规模投诉）：立即升级至质量负责人，暂停相关内容投放并启动批次追溯。\n所有升级必须在工单中记录「触发条件 + 依据文档 + 处理人」。\n硬性约束：不得在回复中编造平台退货时限、运费承担或赔付承诺，统一引导至订单页面与平台政策。',
        slices: [
          { id: 'd16-s1', text: '二级产品故障：先执行官方排查流程并留存步骤记录，仍无法解决才引导官方售后渠道。', tokens: 38 },
          { id: 'd16-s2', text: '三级平台纠纷：2 小时内升级客服主管，按平台要求准备材料；四级立即升级质量负责人。', tokens: 38 },
          { id: 'd16-s3', text: '不得编造平台退货时限、运费承担或赔付承诺，统一引导至订单页面与平台政策。', tokens: 36 }
        ],
        roles: ['客服专员', '品牌审核']
      },
      {
        id: 'd17', title: '商品资料上架准备 SOP（企业内部）', type: '企业 SOP', productId: 'ALL', sku: 'ALL', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:56', status: '已生效', owner: '运营中心', size: '内部流程', version: 'v3.1', verified: false, kind: 'internal-sop', source: '', sourceDate: DAY,
        content: '本文件为企业内部流程。\nT-14：商品资料组从官方页面采集参数表、使用限制与保修条款，逐条登记来源 URL 与采集日期，状态「待审核」。\nT-10：本地化组完成 EN / DE / JA / FR 说明与 FAQ 翻译，品牌审核核对宣称合规与脚注条件。\nT-7：Listing 编辑基于中文事实源生成各国版本，提交品牌部审核。\nT-3：客服完成 FAQ 与排障培训，抽检 5 条示例问答（含 4K/120fps 与 166 分钟的条件标注）。\nT-0：各站点同步上架，知识库资料状态统一改为「已生效」。',
        slices: [
          { id: 'd17-s1', text: 'T-14 从官方页面采集参数与保修条款并登记来源 URL 与采集日期；T-10 完成四语翻译与宣称合规核对。', tokens: 44 },
          { id: 'd17-s2', text: 'T-7 生成各国 Listing 版本；T-3 客服抽检 5 条问答，须覆盖 4K/120fps 与 166 分钟的测试条件。', tokens: 42 }
        ],
        roles: ['Listing 编辑', '品牌审核', '客服专员']
      },
      {
        id: 'd18', title: '多语言内容审核 SOP（企业内部）', type: '企业 SOP', productId: 'ALL', sku: 'ALL', country: 'ALL', lang: 'zh', updated: '2026-11-14 09:58', status: '已生效', owner: '品牌部', size: '内部流程', version: 'v2.6', verified: false, kind: 'internal-sop', source: '', sourceDate: DAY,
        content: '本文件为企业内部流程。\n审核项 1：目标语言内容不得残留中文字符或中文标点。\n审核项 2：型号、参数数值与中文官方事实源一致，且限定条件（仅慢动作、测试温度、充电器另购）不得省略。\n审核项 3：无绝对化用语、无未验证功效宣称、无官方未给出的参数。\n审核项 4：本地化表达符合目标市场习惯（日期、小数点、货币、敬语）。\n审核项 5：保留版本号、生成人、审核人与审核时间，驳回需填写原因。',
        slices: [
          { id: 'd18-s1', text: '目标语言不得残留中文字符；型号与参数数值须与官方事实源一致，限定条件不得省略。', tokens: 38 },
          { id: 'd18-s2', text: '审核需保留版本号、生成人、审核人、审核时间；驳回必须填写原因。', tokens: 32 }
        ],
        roles: ['品牌审核', 'Listing 编辑', '社媒运营', '海外推广']
      }
    ],

    /* ---------- AI 知识问答历史会话（历史示例，非真实模型调用记录） ---------- */
    qaSessions: [
      {
        id: 'q1', title: '电池容量与 166 分钟的测试条件', type: '产品知识', lang: 'zh', updated: '2026-11-14 10:02', pinned: true, sample: true,
        messages: [
          { role: 'user', text: 'Osmo Pocket 3 电池容量是多少？官方说的 166 分钟续航是在什么条件下测的？', time: '10:00' },
          { role: 'ai', text: '电池为 1300 mAh / 10.01 Wh / 7.70 V 的锂离子电池[1]。\n\n官方标注的工作时间 166 分钟是在 25 °C 室温、录制 1080p/24fps（16:9）、关闭 Wi-Fi 且息屏的实验室条件下测得，仅供参考[2]。因此不能把 166 分钟直接写成「4K 录制可用 166 分钟」。\n\n充电方面，使用 DJI 65W PD 快充（充电器需另购）16 分钟可充至 80%、32 分钟充满[3]。', time: '10:02', refs: ['d2', 'd4', 'd7'], lang: 'zh', sample: true }
        ]
      },
      {
        id: 'q2', title: '4K/120fps は常に使えますか（日本語）', type: '多语言问答', lang: 'ja', updated: '2026-11-14 10:08', pinned: false, sample: true,
        messages: [
          { role: 'user', text: 'Osmo Pocket 3 で 4K/120fps は常に撮影できますか？', time: '10:06' },
          { role: 'ai', text: 'いいえ、4K/120fps はスローモーションモードのみでサポートされています[1]。通常録画は 4K 3840×2160 で 24/25/30/48/50/60fps です[2]。スローモーションでは 1080p/240fps（8 倍）にも対応します[3]。\n\nなお公式注記では、25℃ の実験室条件下で 4K/120fps の単回連続録画は約 22 分（欧州地域は約 18 分）とされています[1]。', time: '10:08', refs: ['d1', 'd2', 'd4'], lang: 'ja', sample: true, zhNote: '中文对照：4K/120fps 仅在慢动作模式下支持；普通录影为 4K 最高 60fps，慢动作另支持 1080p/240fps（8 倍）。官方脚注：25 ℃ 实验室条件下 4K/120fps 单次持续录像约 22 分钟，欧洲地区约 18 分钟。' },
          { role: 'user', text: '英語の商品説明に書くときの注意点は？', time: '10:09' },
          { role: 'ai', text: '必ず「4K/120fps (Slow Motion mode only)」と条件を併記してください[1]。条件を省くと実仕様と異なる表記になり、ブランド審査 SOP の审核项 2 に反します[4]。', time: '10:09', refs: ['d1', 'd13'], lang: 'ja', sample: true, zhNote: '中文对照：英文商品描述必须写成「4K/120fps (Slow Motion mode only)」并保留条件；省略条件会与真实规格不符，违反品牌审核 SOP 的第 2 项。' }
        ]
      },
      {
        id: 'q3', title: '指定英语回答：激活步骤', type: '指定语言回答', lang: 'en', updated: '2026-11-14 10:14', pinned: false, sample: true,
        messages: [
          { role: 'user', text: '用英语回答：客户第一次使用 Osmo Pocket 3，开不了全部功能，应该怎么激活？', time: '10:12' },
          { role: 'ai', text: 'Osmo Pocket 3 must be activated through the DJI Mimo app before first use[1]. Download DJI Mimo, power on the camera by holding the shutter/record button, enable both Bluetooth and Wi-Fi on your phone, tap the camera icon in the upper-left corner of the app home screen, connect to the camera, then follow the in-app prompts to complete activation[2].\n\nIf you only need to export files rather than control the camera, select OTG connection in the system settings and connect the camera to an OTG-capable phone with a USB-C to USB-C cable[2].', time: '10:14', refs: ['d8', 'd6'], lang: 'en', sample: true, zhNote: '中文对照：首次使用需通过 DJI Mimo app 激活。下载 app → 长按拍摄键开机 → 手机同时开启蓝牙与 Wi-Fi → 点 app 首页左上角相机图标连接 → 按提示完成激活。若仅需导出文件，可在系统设置选择 OTG 有线连接并用 USB-C to USB-C 线连接支持 OTG 的手机。' }
        ]
      },
      {
        id: 'q4', title: '保修期查询：主机与增广镜是否一样', type: '企业 SOP', lang: 'zh', updated: '2026-11-14 10:20', pinned: false, sample: true,
        messages: [
          { role: 'user', text: '客户买了全能套装，问主机和增广镜保修期是不是一样？平台退货期限能不能一起告诉他？', time: '10:18' },
          { role: 'ai', text: '不一样。按 DJI 官方售后服务政策：Osmo Pocket 3 主机、1/4" 螺纹手柄、DJI Mic 2 发射器、续航手柄均为 12 个月；增广镜、迷你三脚架、保护壳、收纳包、磁吸 ND 镜套装等为 3 个月；防风毛套、Type-C PD 快充线、DJI 手绳无保修期[1]。保修期自收到商品当日起算[1]。\n\n平台退货时限与运费规则不在本知识库内，按客诉升级 SOP 不得自行编造，应引导客户查看订单页面与平台政策[2]。', time: '10:20', refs: ['d10', 'd16'], lang: 'zh', sample: true }
        ]
      },
      {
        id: 'q5', title: '德语提问 → 中文解释：视频被拆分', type: '多语言问答', lang: 'zh', updated: '2026-11-14 10:26', pinned: false, sample: true,
        messages: [
          { role: 'user', text: 'Warum werden meine Videos automatisch geteilt? (德语提问，请用中文解释)', time: '10:24' },
          { role: 'ai', text: '这是官方设计行为，不是故障：当单个视频文件接近 16 GB 时，Osmo Pocket 3 会自动无损拆分，不损失画质[1]。\n\n给运营的德语建议表述：「Die Aufnahme wird beim Erreichen von ca. 16 GB ohne Qualitätsverlust automatisch geteilt」，不要写成「Fehler / Defekt」（故障）。\n\n如需连续素材，可在后期软件中按顺序拼接；官方未提供关闭该拆分的设置项[1]。', time: '10:26', refs: ['d6'], lang: 'zh', sample: true }
        ]
      }
    ],

    /* ---------- 客服工单（客户 / 订单号 / 平台为演练数据；产品问题与答复依据为真实官方资料） ---------- */
    tickets: [
      {
        id: 't1', code: 'C-2026-1114-042', customer: 'M. Weber', country: 'DE', channel: 'Amazon DE 站内信', productId: 'p1', sku: 'DJI-OP3-STD', practice: true,
        type: '激活失败 · DJI Mimo 连不上', status: '待处理', priority: '高', created: '2026-11-14 08:26', owner: '未分配', orderNo: 'DE-305-8821947',
        suggestion: '按官方激活五步排查（d8）：确认 app 来源 → 开机 → 同时开启蓝牙与 Wi-Fi → app 首页相机图标连接 → 按提示激活。不得添加官方未提供的「恢复出厂」步骤。',
        refs: ['d8', 'd6', 'd1'],
        messages: [
          { from: 'customer', text: 'Guten Tag, ich habe mein Osmo Pocket 3 heute erhalten, aber die Kamera lässt sich nicht vollständig nutzen. Wie aktiviere ich das Gerät?', time: '08:26', lang: 'de', zh: '你好，我今天收到 Osmo Pocket 3，但相机功能不能完整使用。请问要怎么激活设备？' },
          { from: 'agent', text: 'Guten Tag Herr Weber, vielen Dank für Ihre Nachricht. Wir helfen Ihnen gern bei der Aktivierung.', time: '08:41', lang: 'de', zh: 'Weber 先生您好，感谢来信，我们很乐意协助您完成激活。' }
        ],
        draft: 'Guten Tag Herr Weber,\n\nOsmo Pocket 3 muss vor der ersten Nutzung über die DJI Mimo App aktiviert werden. Bitte gehen Sie so vor:\n1. Installieren Sie die DJI Mimo App (QR-Code auf dem Kameradisplay oder App Store).\n2. Schalten Sie die Kamera durch langes Drücken der Auslösetaste ein.\n3. Aktivieren Sie auf Ihrem Smartphone sowohl Bluetooth als auch WLAN.\n4. Tippen Sie in der DJI Mimo App oben links auf das Kamerasymbol und verbinden Sie sich mit der Kamera.\n5. Folgen Sie den Anweisungen in der App, um die Aktivierung abzuschließen.\n\nMöchten Sie nur Dateien exportieren, können Sie in den Systemeinstellungen die OTG-Verbindung wählen und die Kamera per USB-C-Kabel mit einem OTG-fähigen Smartphone verbinden.\n\nMit freundlichen Grüßen\nSupport Team',
        draftLang: 'de', draftZh: 'Weber 先生您好：Osmo Pocket 3 首次使用前需通过 DJI Mimo app 激活。步骤：① 安装 DJI Mimo（扫描相机屏幕二维码或应用商店）；② 长按拍摄键开机；③ 手机同时开启蓝牙与 Wi-Fi；④ 在 app 首页左上角点相机图标连接；⑤ 按 app 提示完成激活。若仅需导出文件，可在系统设置选择 OTG 连接并用 USB-C 线连接支持 OTG 的手机。—— 客服团队',
        timeline: [{ time: '08:26', text: '客户通过 Amazon DE 站内信提交激活问题' }, { time: '08:41', text: '客服已发送首次响应' }, { time: '09:02', text: '依据官方激活 FAQ 生成德语回复草稿（待人工确认）' }]
      },
      {
        id: 't2', code: 'C-2026-1114-038', customer: '佐藤 美咲', country: 'JP', channel: 'Amazon JP 客服', productId: 'p1', sku: 'DJI-OP3-STD', practice: true,
        type: '存储咨询 · 提示无存储', status: '待人工确认', priority: '中', created: '2026-11-14 07:55', owner: '叶青', orderNo: 'JP-503-1192837',
        suggestion: '官方明确「无内置存储」，需插入 microSD 卡（最大 1 TB、exFAT），推荐 UHS-I Speed Grade 3 型号。不要承诺机身可存素材。',
        refs: ['d2', 'd7', 'd5'],
        messages: [
          { from: 'customer', text: '撮影しようとすると「ストレージがありません」と表示されます。本体に保存できないのですか？', time: '07:55', lang: 'ja', zh: '准备拍摄时提示「无存储」。是不能存在机身里吗？' },
          { from: 'agent', text: 'お問い合わせありがとうございます。仕様を確認してご案内いたします。', time: '08:12', lang: 'ja', zh: '感谢咨询，我们确认规格后为您说明。' }
        ],
        draft: '佐藤 様\n\nお問い合わせありがとうございます。Osmo Pocket 3 には本体内置ストレージがなく、撮影素材は microSD カードに保存されます。対応は最大 1TB、ファイルシステムは exFAT です。DJI は UHS-I Speed Grade 3 規格のカードを推奨しております（例：SanDisk Extreme Pro 32GB V30 A1、Kingston Canvas Go!Plus シリーズ）。\n\nカードを装着後、書き出しは DJI Mimo アプリ、microSD カードをパソコンに挿入、または USB-C ケーブル接続のいずれかで行えます。\n\nサポートチーム',
        draftLang: 'ja', draftZh: '佐藤女士：Osmo Pocket 3 机身无内置存储，影像保存在 microSD 卡上，最大支持 1 TB、文件系统 exFAT。官方推荐 UHS-I Speed Grade 3 卡（如 SanDisk Extreme Pro 32GB V30 A1、Kingston Canvas Go!Plus 系列）。装卡后可通过 DJI Mimo app、microSD 卡插入电脑或 USB-C 线连接导出。—— 客服团队',
        timeline: [{ time: '07:55', text: '客户提交存储咨询' }, { time: '08:12', text: '日语客服叶青接入' }, { time: '08:20', text: '依据官方参数表生成日语回复草稿' }, { time: '08:30', text: '标记为待人工确认（涉及配件推荐）' }]
      },
      {
        id: 't3', code: 'C-2026-1113-121', customer: 'E. Thompson', country: 'US', channel: 'Amazon US 站内信', productId: 'p1', sku: 'DJI-OP3-STD', practice: true,
        type: '功能咨询 · 找不到 4K/120fps', status: '处理中', priority: '中', created: '2026-11-13 19:40', owner: '叶青', orderNo: 'US-114-7720361',
        suggestion: '官方明确 4K/120fps 仅慢动作模式支持，普通录影最高 4K/60fps。回复需带条件，不得写成「支持 4K/120fps 常规录制」。',
        refs: ['d1', 'd2', 'd9'],
        messages: [
          { from: 'customer', text: 'I cannot find the 4K/120fps option anywhere in the normal video menu. Is my unit defective?', time: '19:40', lang: 'en', zh: '我在普通录像菜单里找不到 4K/120fps 选项，是机器有问题吗？' },
          { from: 'agent', text: 'Hi Emily, thanks for reaching out. Let us check the official specs for you.', time: '19:52', lang: 'en', zh: 'Emily 你好，感谢来信，我们为您核对官方规格。' },
          { from: 'customer', text: 'I restarted the camera twice. Still no 120fps in normal video.', time: '20:05', lang: 'en', zh: '我重启了两次相机，普通录像里还是没有 120fps。' }
        ],
        draft: 'Hi Emily,\n\nYour camera is working as designed. According to DJI official specifications, 4K/120fps is available only in Slow Motion mode; normal 4K recording supports 24/25/30/48/50/60fps. Slow Motion also supports 1080p/240fps.\n\nPlease switch the shooting mode to Slow Motion to access 4K/120fps. DJI also notes that a single continuous 4K/120fps recording is approximately 22 minutes at 25 °C in laboratory conditions (around 18 minutes in Europe).\n\nBest regards,\nSupport Team',
        draftLang: 'en', draftZh: 'Emily 你好：这是设计如此，不是故障。按 DJI 官方规格，4K/120fps 仅在慢动作模式下支持；普通 4K 录影为 24/25/30/48/50/60fps，慢动作另支持 1080p/240fps。请切换到慢动作模式。官方脚注：25 ℃ 实验室条件下 4K/120fps 单次持续录像约 22 分钟（欧洲约 18 分钟）。—— 客服团队',
        timeline: [{ time: '11-13 19:40', text: '客户提交 4K/120fps 咨询' }, { time: '11-13 19:52', text: '客服首次响应' }, { time: '11-13 20:05', text: '客户追加反馈（已重启两次）' }]
      },
      {
        id: 't4', code: 'C-2026-1113-098', customer: 'C. Laurent', country: 'FR', channel: '邮件', productId: 'p1', sku: 'DJI-OP3-STD', practice: true,
        type: '素材咨询 · 视频被自动拆分', status: '待客户反馈', priority: '低', created: '2026-11-13 14:18', owner: '周敏', orderNo: 'FR-208-4410295',
        suggestion: '官方 FAQ：接近 16 GB 时无损自动拆分。不要描述为故障，也不要承诺可关闭。',
        refs: ['d6', 'd9'],
        messages: [
          { from: 'customer', text: 'Bonjour, mes vidéos sont coupées en plusieurs fichiers. Est-ce un défaut de l’appareil ? Merci.', time: '14:18', lang: 'fr', zh: '你好，我的视频被切成了多个文件，是设备有缺陷吗？谢谢。' },
          { from: 'agent', text: 'Bonjour, nous vérifions ce point avec la documentation officielle.', time: '14:35', lang: 'fr', zh: '您好，我们核对官方说明后回复您。' }
        ],
        draft: 'Bonjour Monsieur Laurent,\n\nIl ne s’agit pas d’un défaut. Selon la FAQ officielle DJI, l’enregistrement est automatiquement divisé sans perte de qualité lorsque le fichier approche 16 Go.\n\nVous pouvez assembler les fichiers dans l’ordre lors du montage. La documentation officielle ne prévoit pas d’option permettant de désactiver cette division.\n\nCordialement,\nSupport Team',
        draftLang: 'fr', draftZh: 'Laurent 先生您好：这不是故障。按 DJI 官方 FAQ，视频文件接近 16 GB 时会自动无损拆分。后期可按顺序拼接，官方文档未提供关闭该拆分的选项。—— 客服团队',
        timeline: [{ time: '11-13 14:18', text: '客户通过邮件咨询视频拆分' }, { time: '11-13 14:35', text: '已回复并核对官方 FAQ' }, { time: '11-13 15:00', text: '状态改为待客户反馈' }]
      },
      {
        id: 't5', code: 'C-2026-1112-076', customer: 'R. Patel', country: 'UK', channel: 'Amazon UK 站内信', productId: 'p2', sku: 'DJI-OP3-COMBO', practice: true,
        type: '配件咨询 · 全能套装清单', status: '已解决', priority: '低', created: '2026-11-12 10:12', owner: '周敏', orderNo: 'UK-402-9930172',
        suggestion: '按官方包装清单核对：全能套装额外含增广镜、DJI Mic 2 发射器、防风毛套、背夹磁铁、续航手柄、迷你三脚架、收纳包。',
        refs: ['d3'],
        messages: [
          { from: 'customer', text: 'Could you confirm what extra accessories come in the Creator Combo compared with the standard version?', time: '10:12', lang: 'en', zh: '能确认全能套装比标准版多哪些配件吗？' },
          { from: 'agent', text: 'Of course, here is the official packing list.', time: '10:30', lang: 'en', zh: '当然，以下是官方包装清单。' }
        ],
        draft: '', draftLang: 'en', draftZh: '',
        timeline: [{ time: '11-12 10:12', text: '客户咨询套装差异' }, { time: '11-12 10:30', text: '按官方清单答复' }, { time: '11-12 11:05', text: '客户确认，工单已解决' }]
      },
      {
        id: 't6', code: 'C-2026-1112-061', customer: 'T. Müller', country: 'DE', channel: 'Amazon DE 站内信', productId: 'p1', sku: 'DJI-OP3-STD', practice: true,
        type: '功能咨询 · 拍照无美颜', status: '已关闭', priority: '低', created: '2026-11-12 09:05', owner: '叶青', orderNo: 'DE-305-8820113',
        suggestion: '官方 FAQ：美颜仅视频模式可用，照片模式不支持。',
        refs: ['d6', 'd9'],
        messages: [
          { from: 'customer', text: 'Warum ist die Verschönerungsfunktion im Fotomodus ausgegraut?', time: '09:05', lang: 'de', zh: '为什么美颜功能在拍照模式下是灰色的？' },
          { from: 'agent', text: 'Wir haben die offiziellen Angaben geprüft und antworten Ihnen.', time: '09:40', lang: 'de', zh: '我们核对了官方说明后回复您。' }
        ],
        draft: '', draftLang: 'de', draftZh: '',
        timeline: [{ time: '11-12 09:05', text: '客户咨询美颜功能' }, { time: '11-12 09:40', text: '按官方 FAQ 答复' }, { time: '11-13 18:10', text: '客户确认，工单关闭' }]
      },
      {
        id: 't7', code: 'C-2026-1114-051', customer: 'A. Rossi', country: 'US', channel: 'TikTok Shop 客服', productId: 'p2', sku: 'DJI-OP3-COMBO', practice: true,
        type: '保修咨询 · 增广镜', status: '待人工确认', priority: '紧急', created: '2026-11-14 09:48', owner: '客服主管', orderNo: 'US-114-7733018',
        suggestion: '按官方政策：主机 12 个月、增广镜 3 个月，保修自收货日起算。不得引用平台退货时限，引导至订单页面。',
        refs: ['d10', 'd16'],
        messages: [
          { from: 'customer', text: 'I opened a dispute. The wide-angle lens from my Creator Combo stopped working and I want to know the warranty period.', time: '09:48', lang: 'en', zh: '我已发起纠纷。全能套装里的增广镜不能用了，想知道保修期多久。' }
        ],
        draft: 'Hi Alessia,\n\nWe are sorry for the trouble. According to the official DJI service policy, the Osmo Pocket 3 main unit carries a 12-month warranty, while the Osmo Pocket 3 Wide-Angle Lens carries a 3-month warranty. The warranty period starts from the date you received the product.\n\nFor return windows and shipping arrangements related to your order, please refer to your marketplace order page and the platform policy. We have escalated your case to our support lead and will assist with the official service channel.\n\nSupport Team',
        draftLang: 'en', draftZh: 'Alessia 你好：非常抱歉带来不便。按 DJI 官方售后政策，Osmo Pocket 3 主机保修 12 个月，Osmo Pocket 3 增广镜保修 3 个月，保修期自收到商品当日起算。订单相关的退货时限与运费安排请以平台订单页面与平台政策为准。我们已将案件升级给客服主管，并会协助走官方服务渠道。—— 客服团队',
        timeline: [{ time: '09:48', text: '客户发起平台纠纷并咨询保修' }, { time: '09:52', text: '按三级升级通知客服主管' }, { time: '10:05', text: '依据官方保修政策生成草稿，等待主管确认' }]
      }
    ],

    /* ---------- 售后政策卡片（只写官方可查证事实，平台规则一律指向订单页） ---------- */
    policies: [
      { country: 'ALL', title: 'DJI 官方保修期限', points: ['主机 / 1/4" 螺纹手柄 / DJI Mic 2 发射器 / 续航手柄：12 个月', '增广镜 / 迷你三脚架 / 保护壳 / 收纳包 / ND 镜：3 个月', '防风毛套 / PD 快充线 / 手绳：无保修期', '保修期自收到商品当日起算'], docId: 'd10' },
      { country: 'US', title: '美国 · 保修与平台规则', points: ['主机官方保修 12 个月', '配件按官方政策分别 12 / 3 个月', '退货时限与运费以订单页面与平台政策为准', '不得引用知识库之外的平台时限'], docId: 'd11' },
      { country: 'DE', title: '德国 · 保修与平台规则', points: ['主机官方保修 12 个月', '德语回复使用官方型号写法与限定条件', '退货与撤回权以订单页面与平台政策为准', '不得承诺赔付或编造时限'], docId: 'd10' },
      { country: 'JP', title: '日本 · メーカー保証', points: ['本体 12 か月、増広レンズ等 3 か月', '保証期間は商品受取日から起算', '返品期限は注文ページとプラットフォーム規約を参照', '公式に記載のない数値は案内しない'], docId: 'd12' },
      { country: 'FR', title: '法国 · 保修与平台规则', points: ['主机官方保修 12 个月', '需以法语提供合同与售后信息', '退货规则以订单页面与平台政策为准', '不得引用未核实数字'], docId: 'd10' },
      { country: 'UK', title: '英国 · 保修与平台规则', points: ['主机官方保修 12 个月', '配件按官方政策分别 12 / 3 个月', '退货规则以订单页面与平台政策为准', '不得引用知识库之外的平台时限'], docId: 'd11' }
    ],

    /* ---------- 排障流程（步骤均来自官方 FAQ） ---------- */
    troubleshooting: [
      { id: 'f1', name: '无法激活 / DJI Mimo 连不上', docId: 'd8', productId: 'p1', rate: '依据官方流程', steps: ['确认已安装官方 DJI Mimo app（相机屏幕二维码或应用商店）', '长按拍摄按键开机或旋转屏幕点亮', '手机同时开启蓝牙与 Wi-Fi', 'app 首页点左上角相机图标并选择对应 Wi-Fi 名称连接', '按 app 提示完成设备激活', '仅导出文件时改用系统设置中的 OTG 有线连接'] },
      { id: 'f2', name: '提示无存储 / 素材无法保存', docId: 'd7', productId: 'p1', rate: '依据官方流程', steps: ['确认机身无内置存储，必须插入 microSD 卡', '确认卡容量不超过 1 TB、文件系统为 exFAT', '使用 UHS-I Speed Grade 3 评级卡（官方推荐型号见 d7）', '导出可用 DJI Mimo app / 读卡器 / USB-C 连接电脑或 OTG 手机'] },
      { id: 'f3', name: '找不到 4K/120fps', docId: 'd9', productId: 'p1', rate: '依据官方流程', steps: ['确认 4K/120fps 仅在慢动作模式下支持', '普通 4K 录影为 24/25/30/48/50/60fps', '切换到慢动作模式后选择 4K/120fps 或 1080p/240fps', '提示 25 °C 实验室单次持续录像约 22 分钟（欧洲约 18 分钟）'] },
      { id: 'f4', name: '视频被拆分 / 美颜不可用', docId: 'd6', productId: 'p1', rate: '依据官方流程', steps: ['接近 16 GB 时自动无损拆分，属官方设计行为', '美颜仅视频模式可用，照片模式不支持', '美颜最高 4K/60fps，部分手机仅导出 1080p/30fps', 'USB-C 口不支持 HDMI 实时输出'] }
    ],

    /* ---------- Listing 版本（数值与限定条件均来自官方事实源） ---------- */
    listingVersions: [
      { id: 'lv1', productId: 'p1', country: 'US', lang: 'en', version: 'v1.2', status: '已通过', author: '许诺', reviewer: '品牌部 · 苏黎', updated: '2026-11-14 10:30', tone: '专业可信', chars: 192, title: 'DJI Osmo Pocket 3, 1-Inch CMOS Vlog Camera with 2-Inch Rotatable Touchscreen, 3-Axis Gimbal, 4K/120fps Slow Motion, ActiveTrack 6.0', bullets: ['1-inch CMOS sensor with full-pixel PDAF and 20 mm f/2.0 lens', '2-inch rotatable OLED touchscreen, 556 × 314, 700 nits, quick switch between landscape and portrait', '3-axis mechanical gimbal with ±0.005° angular vibration range', '4K/120fps recording in Slow Motion mode only; 10-bit D-Log M and HLG', '1300 mAh battery, up to 166 mins operating time at 1080p/24fps (25 °C, Wi-Fi off, screen off)'], description: 'Capture steady, detailed footage with the DJI Osmo Pocket 3. A 1-inch CMOS sensor, 3-axis mechanical gimbal and ActiveTrack 6.0 are packed into a 179 g body measuring 139.7 × 42.2 × 33.5 mm. The 2-inch rotatable touchscreen switches between landscape and portrait. No built-in storage: record to a microSD card up to 1 TB (exFAT).', aplus: 'Module A: 1-inch CMOS / Module B: 3-axis gimbal / Module C: Rotatable screen / Module D: Official spec table with test conditions' },
      { id: 'lv2', productId: 'p1', country: 'DE', lang: 'de', version: 'v1.0', status: '待审核', author: '许诺', reviewer: '待分配', updated: '2026-11-14 10:36', tone: '专业可信', chars: 186, title: 'DJI Osmo Pocket 3, 1-Zoll-CMOS Vlog-Kamera mit 2-Zoll-Drehdisplay, 3-Achsen-Gimbal, 4K/120fps Zeitlupe, ActiveTrack 6.0', bullets: ['1-Zoll-CMOS-Sensor mit Vollpixel-Phasenautofokus und 20-mm-f/2.0-Objektiv', '2-Zoll-OLED-Drehdisplay, 556 × 314, 700 Nits, schneller Wechsel zwischen Quer- und Hochformat', '3-Achsen-Gimbal mit mechanischer Stabilisierung, ±0,005° Vibrationsbereich', '4K/120fps nur im Zeitlupenmodus; 10-Bit D-Log M und HLG', '1300-mAh-Akku, bis zu 166 Minuten Betriebszeit bei 1080p/24fps (25 °C, WLAN aus, Display aus)'], description: 'Der DJI Osmo Pocket 3 kombiniert einen 1-Zoll-CMOS-Sensor, einen 3-Achsen-Gimbal und ActiveTrack 6.0 in einem 179 g leichten Gehäuse (139,7 × 42,2 × 33,5 mm). Das 2-Zoll-Drehdisplay wechselt zwischen Quer- und Hochformat. Kein interner Speicher: Aufzeichnung auf microSD bis 1 TB (exFAT).', aplus: 'Modul A: 1-Zoll-CMOS / B: 3-Achsen-Gimbal / C: Drehdisplay / D: Offizielle Spezifikationen mit Testbedingungen' },
      { id: 'lv3', productId: 'p1', country: 'JP', lang: 'ja', version: 'v1.1', status: '已通过', author: '本地化组', reviewer: '品牌部 · 苏黎', updated: '2026-11-14 10:42', tone: '礼貌细致', chars: 96, title: 'DJI Osmo Pocket 3 1インチ CMOS Vlog カメラ 2インチ回転タッチスクリーン 3軸ジンバル 4K/120fps スローモーション ActiveTrack 6.0', bullets: ['1インチ CMOS センサー、全画素位相差 AF、20mm F2.0 レンズ', '2インチ回転式 OLED タッチスクリーン、556 × 314、700 nit、縦横撮影を素早く切替', '3軸メカニカルジンバル、振動抑制 ±0.005°', '4K/120fps はスローモーションモードのみ、10-bit D-Log M / HLG 対応', '1300mAh バッテリー、最大 166 分（1080p/24fps、25℃、Wi-Fi オフ、画面オフ）'], description: 'DJI Osmo Pocket 3 は 1インチ CMOS センサー、3軸メカニカルジンバル、ActiveTrack 6.0 を 179g の本体（139.7 × 42.2 × 33.5 mm）に搭載。2インチ回転スクリーンで縦横を切り替えられます。本体に内蔵ストレージはなく、microSD カード（最大 1TB、exFAT）に記録します。', aplus: 'モジュール A: 1インチ CMOS / B: 3軸ジンバル / C: 回転スクリーン / D: 公式仕様と測定条件' },
      { id: 'lv4', productId: 'p1', country: 'FR', lang: 'fr', version: 'v0.9', status: '草稿', author: '许诺', reviewer: '—', updated: '2026-11-14 10:48', tone: '生活方式', chars: 184, title: 'DJI Osmo Pocket 3, caméra vlog CMOS 1 pouce, écran tactile rotatif 2 pouces, nacelle 3 axes, ralenti 4K/120 fps, ActiveTrack 6.0', bullets: ['Capteur CMOS 1 pouce avec autofocus pleins pixels et objectif 20 mm f/2.0', 'Écran OLED tactile rotatif 2 pouces, 556 × 314, 700 nits, bascule paysage/portrait', 'Nacelle mécanique 3 axes, plage de vibration angulaire ±0,005°', '4K/120 fps uniquement en mode ralenti ; D-Log M 10 bits et HLG', 'Batterie 1300 mAh, jusqu’à 166 min en 1080p/24 fps (25 °C, Wi-Fi et écran désactivés)'], description: 'Le DJI Osmo Pocket 3 réunit un capteur CMOS 1 pouce, une nacelle mécanique 3 axes et ActiveTrack 6.0 dans un boîtier de 179 g (139,7 × 42,2 × 33,5 mm). Pas de stockage intégré : enregistrement sur carte microSD jusqu’à 1 To (exFAT).', aplus: 'Module A: CMOS 1 pouce / B: Nacelle 3 axes / C: Écran rotatif / D: Spécifications officielles et conditions de mesure' },
      { id: 'lv5', productId: 'p2', country: 'US', lang: 'en', version: 'v1.0', status: '已通过', author: '许诺', reviewer: '品牌部 · 苏黎', updated: '2026-11-14 10:54', tone: '专业可信', chars: 196, title: 'DJI Osmo Pocket 3 Creator Combo, 1-Inch CMOS 4K Vlog Camera with DJI Mic 2 Transmitter, Battery Handle, Wide-Angle Lens and Mini Tripod', bullets: ['Includes DJI Mic 2 transmitter (Shadow Black), windscreen and magnet clip', 'DJI OsmoAudio connects up to two DJI Mic 2 / Mic Mini transmitters directly', 'Battery Handle adds approximately 62% operating time (103 mins at 1080p/24fps, 25 °C lab conditions)', 'Wide-Angle Lens, Osmo Mini Tripod and carrying bag included', 'Main unit 12-month official warranty; accessories 3 or 12 months per official policy'], description: 'The Creator Combo adds the DJI Mic 2 transmitter, Battery Handle, Wide-Angle Lens, Mini Tripod and carrying bag to the Osmo Pocket 3. Two-person audio is available via DJI OsmoAudio, and the Battery Handle extends operating time by about 62% in DJI laboratory testing.', aplus: 'Module A: What is in the box / B: Two-person audio / C: Battery Handle / D: Official warranty periods' },
      { id: 'lv6', productId: 'p2', country: 'DE', lang: 'de', version: 'v0.8', status: '待审核', author: '本地化组', reviewer: '待分配', updated: '2026-11-14 11:00', tone: '专业可信', chars: 178, title: 'DJI Osmo Pocket 3 Creator Combo, 1-Zoll-CMOS Vlog-Kamera mit DJI Mic 2 Sender, Akkugriff, Weitwinkelobjektiv und Mini-Stativ', bullets: ['Enthält DJI Mic 2 Sender (Shadow Black), Windschutz und Magnetclip', 'DJI OsmoAudio verbindet bis zu zwei Sender direkt', 'Akkugriff: ca. 62 % mehr Laufzeit (103 Min. bei 1080p/24fps, 25 °C Laborbedingungen)', 'Weitwinkelobjektiv, Osmo Mini-Stativ und Tasche enthalten', 'Hauptgerät 12 Monate Garantie; Zubehör 3 oder 12 Monate laut offizieller Richtlinie'], description: 'Das Creator Combo ergänzt Osmo Pocket 3 um DJI Mic 2 Sender, Akkugriff, Weitwinkelobjektiv, Mini-Stativ und Tasche. Zwei-Personen-Ton ist über DJI OsmoAudio möglich.', aplus: 'Modul A: Lieferumfang / B: Zwei-Personen-Ton / C: Akkugriff / D: Offizielle Garantiezeiten' },
      { id: 'lv7', productId: 'p3', country: 'US', lang: 'en', version: 'v1.0', status: '已通过', author: '许诺', reviewer: '品牌部 · 苏黎', updated: '2026-11-14 11:04', tone: '专业可信', chars: 148, title: 'DJI Mic 2 Transmitter (Shadow Black), Direct Connection to Osmo Pocket 3 via DJI OsmoAudio, 12-Month Official Warranty', bullets: ['Official accessory included in the Osmo Pocket 3 Creator Combo', 'Connects directly to Osmo Pocket 3 via DJI OsmoAudio', 'Up to two transmitters can be connected for two-person audio', '12-month official warranty for the transmitter', 'Windscreen and magnet clip included in the Creator Combo'], description: 'The DJI Mic 2 Transmitter (Shadow Black) is part of the Osmo Pocket 3 Creator Combo. Via DJI OsmoAudio, Osmo Pocket 3 can connect directly to up to two DJI Mic 2 or Mic Mini transmitters.', aplus: 'Module A: In the box / B: Direct connection / C: Two-person audio / D: Warranty' },
      { id: 'lv8', productId: 'p4', country: 'US', lang: 'en', version: 'v0.7', status: '需修改', author: '许诺', reviewer: '品牌部 · 苏黎', updated: '2026-11-14 11:08', tone: '专业可信', chars: 152, title: 'Osmo Pocket 3 Battery Handle, Adds up to 62% Operating Time (103 mins at 1080p/24fps), 12-Month Official Warranty', bullets: ['Official accessory included in the Osmo Pocket 3 Creator Combo', 'Adds approximately 62% operating time when fully charged', '103 additional minutes at 1080p/24fps in 25 °C laboratory conditions', '12-month official warranty', 'Figures are laboratory reference values from DJI'], description: 'The Osmo Pocket 3 Battery Handle is included in the Creator Combo. In DJI laboratory testing at 25 °C, a fully charged handle added approximately 62% operating time, equivalent to 103 extra minutes at 1080p/24fps.', aplus: 'Module A: In the box / B: Lab test conditions / C: Warranty', reviewComment: '需删除草稿中「全天续航」等未见于官方资料的表述，并明确 62% / 103 分钟为 25 °C 实验室条件参考值。' },
      { id: 'lv9', productId: 'p5', country: 'JP', lang: 'ja', version: 'v0.5', status: '草稿', author: '本地化组', reviewer: '—', updated: '2026-11-14 11:12', tone: '礼貌细致', chars: 92, title: 'Osmo Pocket 3 広角レンズ Creator Combo 純正アクセサリー メーカー保証 3 か月', bullets: ['Osmo Pocket 3 Creator Combo に含まれる純正アクセサリー', 'メーカー保証期間は 3 か月', '光学倍率などの詳細は公式商品ページをご確認ください', '公式に記載のない数値は記載していません'], description: 'Osmo Pocket 3 広角レンズは Creator Combo に含まれる純正アクセサリーです。', aplus: 'モジュール A: 同梱内容 / B: 保証期間' },
      { id: 'lv10', productId: 'p2', country: 'DE', lang: 'de', version: 'v0.6', status: '草稿', author: '本地化组', reviewer: '—', updated: '2026-11-14 11:16', tone: '专业可信', chars: 166, title: 'DJI Osmo Pocket 3 Creator Combo mit DJI Mic 2, Akkugriff und Weitwinkelobjektiv, 1-Zoll-CMOS, 4K/120fps Zeitlupe', bullets: ['1-Zoll-CMOS und 3-Achsen-Gimbal', 'DJI Mic 2 Sender im Lieferumfang', 'Akkugriff mit ca. 62 % mehr Laufzeit (Laborwert)', 'Weitwinkelobjektiv und Mini-Stativ enthalten', '4K/120fps nur im Zeitlupenmodus'], description: 'Das Creator Combo enthält neben der Kamera den DJI Mic 2 Sender, den Akkugriff, das Weitwinkelobjektiv und weiteres Zubehör.', aplus: 'Modul A: Lieferumfang / B: Audio / C: Akku' }
    ],

    /* ---------- 营销活动（演练流程数据；产品事实真实） ---------- */
    campaigns: [
      {
        id: 'c1', name: '新品教育 · 1 英寸与旋转屏', goal: '功能认知与加购', country: 'US', audience: 'Vlog 创作者与旅拍人群', channels: ['Instagram', 'TikTok', '邮件'], status: '进行中', created: '2026-11-10', owner: '社媒组 · 唐可', practice: true,
        draftZh: '口袋里的 1 英寸：DJI Osmo Pocket 3 用 1 英寸 CMOS 与三轴机械增稳拍出稳定画面，2 英寸旋转屏一转就能切竖拍。4K/120fps 需在慢动作模式下使用，别把它写成常规规格。',
        versions: [
          { lang: 'en', status: '已通过', send: '已排期', updated: '11-12 10:20', text: 'A 1-inch sensor in your pocket. DJI Osmo Pocket 3 pairs a 1-inch CMOS with a 3-axis mechanical gimbal for steady footage, and the 2-inch rotatable touchscreen flips to portrait in a second. Note: 4K/120fps is available in Slow Motion mode only.', zh: '口袋里的 1 英寸：Osmo Pocket 3 以 1 英寸 CMOS 搭配三轴机械增稳，2 英寸旋转屏一转切竖拍。注意 4K/120fps 仅慢动作模式支持。' },
          { lang: 'de', status: '待审核', send: '未发送', updated: '11-13 15:40', text: 'Ein 1-Zoll-Sensor für die Hosentasche. Der DJI Osmo Pocket 3 kombiniert einen 1-Zoll-CMOS mit einem 3-Achsen-Gimbal. Das 2-Zoll-Drehdisplay wechselt direkt ins Hochformat. Hinweis: 4K/120 fps nur im Zeitlupenmodus.', zh: '口袋里的 1 英寸：DJI Osmo Pocket 3 将 1 英寸 CMOS 与三轴云台结合，2 英寸旋转屏可直接切竖拍。提示：4K/120fps 仅慢动作模式。' }
        ]
      },
      {
        id: 'c2', name: '全能套装 · 双人收音场景', goal: '套装认知与测评种草', country: 'DE', audience: '访谈 / 双人 Vlog 创作者', channels: ['YouTube Shorts', 'Instagram', 'TikTok'], status: '进行中', created: '2026-11-08', owner: '社媒组 · 唐可', practice: true,
        draftZh: '全能套装内含 DJI Mic 2 发射器，DJI OsmoAudio 可直连 2 个发射器做双人收音；续航手柄在 25 °C 实验室条件下约增加 62% 续航（1080p/24fps 增加 103 分钟）。数字都要带条件。',
        versions: [
          { lang: 'de', status: '已通过', send: '已发送', updated: '11-11 09:15', text: 'Im Creator Combo ist ein DJI Mic 2 Sender enthalten. Über DJI OsmoAudio lassen sich bis zu zwei Sender direkt verbinden. Der Akkugriff liefert unter 25 °C Laborbedingungen ca. 62 % mehr Laufzeit (103 Min. bei 1080p/24fps).', zh: '全能套装含 DJI Mic 2 发射器；DJI OsmoAudio 可直连 2 个发射器；续航手柄在 25 °C 实验室条件下约增加 62% 续航（1080p/24fps 增加 103 分钟）。' },
          { lang: 'en', status: '已通过', send: '已发送', updated: '11-11 09:20', text: 'The Creator Combo includes a DJI Mic 2 transmitter. DJI OsmoAudio connects up to two transmitters directly, and the Battery Handle adds about 62% operating time in 25 °C lab testing (103 mins at 1080p/24fps).', zh: '全能套装含 DJI Mic 2 发射器；DJI OsmoAudio 可直连 2 个发射器；续航手柄在 25 °C 实验室条件下约增加 62% 续航。' },
          { lang: 'ja', status: '草稿', send: '未发送', updated: '11-13 16:02', text: 'Creator Combo には DJI Mic 2 送信機が同梱。DJI OsmoAudio で送信機を 2 台まで直接接続できます。バッテリーハンドルは 25℃ の実験室条件下で約 62% の動作時間追加（1080p/24fps で 103 分）。', zh: '全能套装含 DJI Mic 2 发射器；DJI OsmoAudio 可直连 2 个发射器；续航手柄 25 ℃ 实验室条件下约增加 62% 续航。' }
        ]
      },
      {
        id: 'c3', name: '常见问题答疑 · 激活与存储', goal: '降低售前咨询量', country: 'FR', audience: '新购机用户', channels: ['邮件', 'Facebook', '私域社群'], status: '草稿', created: '2026-11-12', owner: '私域组 · 何嘉', practice: true,
        draftZh: '两个最常见的开箱问题：① 首次使用需通过 DJI Mimo app 激活；② 机身无内置存储，需插入 microSD 卡（最大 1 TB、exFAT），推荐 UHS-I Speed Grade 3。',
        versions: [
          { lang: 'fr', status: '草稿', send: '未发送', updated: '11-12 17:30', text: 'Deux questions fréquentes au déballage : une activation via l’application DJI Mimo est requise avant la première utilisation ; l’appareil n’a pas de stockage intégré et nécessite une carte microSD (jusqu’à 1 To, exFAT), de préférence UHS-I Speed Grade 3.', zh: '开箱两问：首次使用需 DJI Mimo 激活；机身无内置存储，需 microSD 卡（最大 1TB、exFAT），推荐 UHS-I Speed Grade 3。' }
        ]
      },
      {
        id: 'c4', name: '私域会员 · 配件保修提醒', goal: '服务提醒与留存', country: 'US', audience: '全能套装已购用户', channels: ['邮件', '私域社群'], status: '进行中', created: '2026-10-28', owner: '私域组 · 何嘉', practice: true,
        draftZh: '按 DJI 官方售后政策，主机保修 12 个月，增广镜 / 迷你三脚架 / 保护壳 / 收纳包为 3 个月，防风毛套与快充线无保修期。保修期自收货日起算，具体权益以官方服务条款为准。',
        versions: [
          { lang: 'en', status: '已通过', send: '已发送', updated: '10-30 11:00', text: 'Per the official DJI service policy, the Osmo Pocket 3 main unit carries a 12-month warranty, while the Wide-Angle Lens, Mini Tripod, protective case and carrying bag carry 3 months. The windscreen and PD cable have no warranty period. Coverage starts from the delivery date.', zh: '按 DJI 官方政策：主机 12 个月，增广镜 / 三脚架 / 保护壳 / 收纳包 3 个月，防风毛套与快充线无保修期；保修自收货日起算。' }
        ]
      }
    ],

    privateCustomers: [
      { id: 'pc1', name: 'Lena K.', country: 'DE', tier: '高价值会员', product: 'DJI-OP3-STD', lastTouch: '2026-11-05', channel: '邮件', note: '演练档案 · 关注旅拍场景内容' },
      { id: 'pc2', name: '田中 悠', country: 'JP', tier: '活跃会员', product: 'DJI-OP3-COMBO', lastTouch: '2026-11-02', channel: 'LINE 社群', note: '演练档案 · 关注双人收音' },
      { id: 'pc3', name: 'Marcus B.', country: 'US', tier: '高价值会员', product: 'DJI-OP3-COMBO', lastTouch: '2026-10-28', channel: '邮件', note: '演练档案 · 询问过保修期限' },
      { id: 'pc4', name: 'Sophie M.', country: 'FR', tier: '普通会员', product: 'DJI-OP3-WA', lastTouch: '2026-10-19', channel: '邮件', note: '演练档案 · 咨询增广镜' },
      { id: 'pc5', name: 'Chris T.', country: 'UK', tier: '沉睡会员', product: 'DJI-OP3-BH', lastTouch: '2026-08-14', channel: '邮件', note: '演练档案 · 90 天未互动' },
      { id: 'pc6', name: '佐々木 彩', country: 'JP', tier: '活跃会员', product: 'DJI-MIC2-TX', lastTouch: '2026-11-09', channel: 'LINE 社群', note: '演练档案 · 关注访谈收音' }
    ],

    /* ---------- 红人档案（全部为演练档案：人物、主页与邮箱均为示例，不代表真实创作者） ---------- */
    influencers: [
      {
        id: 'i1', name: 'Hanna Berg', handle: '@travelvlog.hanna', platform: 'YouTube', country: 'DE', niche: '旅拍 / Vlog 器材', followers: 128000, followersText: '12.8 万', url: 'https://www.youtube.com/@travelvlog-hanna-example', email: 'business@travelvloghanna.example.com', verified: true, status: '洽谈中', lang: 'de', color: 'av-amber', practice: true,
        note: '演练档案。频道以旅拍器材测评为主，近 3 个月发布过 2 支口袋云台相机对比视频；公开主页列出商务邮箱（示例域名）。',
        recent: '2026-10-28《3 Taschen-Gimbal-Kameras im Test》',
        collabs: [{ date: '2026-11-04', text: '首次邀约已发送（德语），对方回复感兴趣，希望寄样' }, { date: '2026-11-08', text: '寄样地址确认，Osmo Pocket 3 标准版样品已发出' }],
        outreach: {
          de: 'Hallo Hanna,\n\nhier ist Shen Yu vom Content Team. Ich habe mir Ihr Video „3 Taschen-Gimbal-Kameras im Test“ angesehen — besonders der Vergleich zur Stabilisierung bei Bewegung war sehr hilfreich.\n\nDer DJI Osmo Pocket 3 nutzt einen 1-Zoll-CMOS-Sensor und einen 3-Achsen-Gimbal mit mechanischer Stabilisierung; das 2-Zoll-Drehdisplay wechselt direkt ins Hochformat. Wir würden Ihnen gern ein Testgerät ohne Veröffentlichungspflicht zusenden und eine klar gekennzeichnete Kooperation (Anzeige) vorschlagen.\n\nBeste Grüße\nPartnerships Team',
          en: 'Hi Hanna,\n\nI watched your recent comparison of three pocket gimbal cameras — the section on stabilisation while moving was especially useful. The DJI Osmo Pocket 3 combines a 1-inch CMOS sensor with a 3-axis mechanical gimbal and a 2-inch rotatable touchscreen. We would love to send a review unit with no obligation and discuss a clearly disclosed collaboration (#ad).\n\nBest regards,\nPartnerships Team',
          zh: 'Hanna 您好：我们看了您近期《3 款口袋云台相机对比》的视频，关于运动状态下增稳的对比很有参考价值。DJI Osmo Pocket 3 采用 1 英寸 CMOS 与三轴机械增稳，2 英寸旋转屏可直接切竖拍。希望寄送评测样机（无发布义务），并探讨按规范标注广告的合作。'
        },
        followUps: [{ date: '2026-11-16', plan: '确认样品签收，附官方参数页链接与拍摄要点', done: false }, { date: '2026-11-22', plan: '若未回复，发送一次跟进并提供合作条款模板', done: false }],
        owner: '海外推广 · 沈屿'
      },
      {
        id: 'i2', name: 'Marco Reyes', handle: '@techwithmarco', platform: 'YouTube', country: 'US', niche: '消费电子测评', followers: 540000, followersText: '54 万', url: 'https://www.youtube.com/@techwithmarco-example', email: 'partners@techwithmarco.example.com', verified: true, status: '待联系', lang: 'en', color: 'av-blue', practice: true,
        note: '演练档案。3C 器材长测评频道，观众以 25–44 岁为主；近 30 天发布过 2 支 Vlog 相机横评。公开商务邮箱位于频道 About 页（示例域名）。',
        recent: '2026-11-01《Best Vlog Cameras Under $600》',
        collabs: [],
        outreach: {
          en: 'Hi Marco,\n\nYour recent vlog camera roundup was a great watch — especially the part where you checked whether lab-rated battery figures hold up in real use. DJI states up to 166 minutes for the Osmo Pocket 3 at 1080p/24fps with Wi-Fi and screen off at 25 °C, and 4K/120fps only in Slow Motion mode. We would like to offer a review unit and a clearly disclosed sponsored segment (#ad), with full editorial freedom on the verdict.\n\nBest,\nPartnerships Team',
          zh: 'Marco 您好：看了您近期 Vlog 相机横评，关于「实验室续航标称 vs 实际使用」的段落很有启发。DJI 官方标注 Osmo Pocket 3 在 25 °C、1080p/24fps、关闭 Wi-Fi 且息屏条件下最长 166 分钟；4K/120fps 仅慢动作模式支持。希望提供评测样机及按规范标注 #ad 的合作，评测结论完全由您独立判断。'
        },
        followUps: [{ date: '2026-11-15', plan: '发送首封英文邀约，附官方参数页链接与媒体资料包', done: false }],
        owner: '海外推广 · 沈屿'
      },
      {
        id: 'i3', name: 'さくら / Sakura', handle: '@sakura.life', platform: 'TikTok', country: 'JP', niche: '生活方式 / 旅拍', followers: 89000, followersText: '8.9 万', url: 'https://www.tiktok.com/@sakura-life-example', email: 'pr@sakuralife.example.com', verified: true, status: '已合作', lang: 'ja', color: 'av-rose', practice: true,
        note: '演练档案。旅拍与一人生活短视频，日语受众为主。已完成一次 Pocket 3 内容合作，标注「PR」合规。',
        recent: '2026-10-19《旅先の朝を撮る工夫》',
        collabs: [{ date: '2026-09-12', text: '首次合作：Osmo Pocket 3 旅拍短视频 1 条 + Story 3 条，已标注 PR' }, { date: '2026-10-20', text: '效果复盘：播放 21.4 万，引流点击 3,820，已归档（演练指标）' }],
        outreach: {
          ja: 'さくら様\n\nいつも素敵な旅の動画を拝見しています。9 月にご協力いただいた Osmo Pocket 3 の動画は、回転スクリーンで縦横を切り替える場面がとても印象的でした。\n\nCreator Combo の双人收音について、再度ご相談させていただきたくご連絡しました。今回も「PR」表記を徹底し、構成は自由にお任せいたします。\n\nパートナーシップ担当',
          zh: 'Sakura 您好：一直关注您的旅拍视频。9 月合作的 Osmo Pocket 3 内容里，用旋转屏切换横竖拍的镜头令人印象深刻。想就全能套装的双人收音再探讨一次合作，本次同样严格标注「PR」，内容构成完全交由您决定。'
        },
        followUps: [{ date: '2026-11-18', plan: '发送 Creator Combo 合作提案与往期效果数据（演练指标）', done: false }],
        owner: '海外推广 · 沈屿'
      },
      {
        id: 'i4', name: 'Claire Dupont', handle: '@lumiere.claire', platform: 'Instagram', country: 'FR', niche: '影像美学 / 光影', followers: 210000, followersText: '21 万', url: 'https://www.instagram.com/lumiere.claire.example', email: 'collab@lumiereclaire.example.com', verified: true, status: '洽谈中', lang: 'fr', color: 'av-violet', practice: true,
        note: '演练档案。光影与色彩图文账号，适合 10-bit D-Log M / HLG 场景化内容。已核实公开商务邮箱（示例域名）。',
        recent: '2026-10-30《Lumière d’automne en ville》',
        collabs: [{ date: '2026-11-06', text: '发送法语邀约，对方询问样机与报酬形式' }],
        outreach: {
          fr: 'Bonjour Claire,\n\nVotre série « Lumière d’automne en ville » nous a beaucoup plu — le travail sur les contrastes correspond parfaitement au profil 10 bits D-Log M et au HLG du DJI Osmo Pocket 3.\n\nNous serions ravis de vous proposer un partenariat avec mention claire « Publicité » et une totale liberté éditoriale. Souhaitez-vous recevoir un exemplaire et nos conditions ?\n\nBien cordialement,\nPartnerships Team',
          zh: 'Claire 您好：我们很喜欢《城市秋日光影》系列，对对比度的处理与 DJI Osmo Pocket 3 的 10-bit D-Log M / HLG 非常契合。希望探讨一次明确标注「Publicité」的合作，内容创作完全由您主导。是否需要寄送样机与条款？'
        },
        followUps: [{ date: '2026-11-17', plan: '回复报酬形式（固定酬劳 + 产品），发送商务条款模板', done: false }],
        owner: '海外推广 · 沈屿'
      },
      {
        id: 'i5', name: 'Ben Carter', handle: '@trailgear.ben', platform: 'YouTube', country: 'UK', niche: '户外装备 / 徒步', followers: 320000, followersText: '32 万', url: 'https://www.youtube.com/@trailgearben-example', email: '', verified: false, status: '待核实', lang: 'en', color: 'av-green', practice: true,
        note: '演练档案。频道 About 页仅列出表单链接，尚未找到可核实的公开商务邮箱；按商务条款模板，未核实前不发送邀约。',
        recent: '2026-10-12《Ultralight Camera Setup for Long Trails》',
        collabs: [],
        outreach: {},
        followUps: [{ date: '2026-11-16', plan: '人工核实公开商务联系方式，未核实前不发送邀约', done: false }],
        owner: '海外推广 · 沈屿'
      },
      {
        id: 'i6', name: 'Yuki Tanaka', handle: '@gadget.yuki', platform: 'TikTok', country: 'JP', niche: '数码小物 / 开箱', followers: 156000, followersText: '15.6 万', url: 'https://www.tiktok.com/@gadget-yuki-example', email: 'contact@gadgetyuki.example.com', verified: true, status: '暂缓', lang: 'ja', color: 'av-cyan', practice: true,
        note: '演练档案。内容偏快速开箱，与 Pocket 3 匹配度中等；报价高于本季度预算，暂缓。',
        recent: '2026-11-03《小型ジンバルカメラ 3 選》',
        collabs: [{ date: '2026-10-25', text: '收到报价，超出 Q4 预算，标记暂缓' }],
        outreach: {},
        followUps: [{ date: '2027-01-10', plan: 'Q1 预算确认后重新评估', done: false }],
        owner: '海外推广 · 沈屿'
      }
    ],

    /* ---------- 我的工作记录（演练流程数据） ---------- */
    records: [
      { id: 'r1', module: 'listing', type: 'Listing 内容', title: 'Osmo Pocket 3 德国站 Listing v1.0（待审核）', productId: 'p1', sku: 'DJI-OP3-STD', country: 'DE', time: '2026-11-14 10:36', status: '待审核', star: true, author: '许诺', summary: '基于官方中文参数事实生成德语标题与五点描述，保留 4K/120fps 仅慢动作与 166 分钟测试条件。', ctx: { module: 'listing', sub: '内容审核与版本管理', productId: 'p1', versionId: 'lv2' } },
      { id: 'r2', module: 'qa', type: '知识问答', title: '电池容量与 166 分钟的测试条件', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', time: '2026-11-14 10:02', status: '已完成', star: true, author: '我', summary: '检索命中官方参数切片，区分电池容量与实验室续航条件。', ctx: { module: 'qa', sub: '知识问答', sessionId: 'q1' } },
      { id: 'r3', module: 'service', type: '客服处理', title: 'C-2026-1114-042 · 德语激活工单草稿', productId: 'p1', sku: 'DJI-OP3-STD', country: 'DE', time: '2026-11-14 09:02', status: '待人工确认', star: false, author: '我', summary: '按官方激活五步生成德语回复草稿，未添加未经官方确认的重置步骤。', ctx: { module: 'service', sub: '客服对话工作区', ticketId: 't1' } },
      { id: 'r4', module: 'social', type: '社媒内容', title: '新品教育 · 英语版文案', productId: 'p1', sku: 'DJI-OP3-STD', country: 'US', time: '2026-11-12 10:20', status: '已排期', star: false, author: '唐可', summary: '中文原稿生成英语版，标注 4K/120fps 仅慢动作模式。', ctx: { module: 'social', sub: '社媒内容生成', campaignId: 'c1' } },
      { id: 'r5', module: 'influencer', type: '红人合作', title: 'Hanna Berg · 德语邀约与寄样跟进', productId: 'p1', sku: 'DJI-OP3-STD', country: 'DE', time: '2026-11-08 16:30', status: '洽谈中', star: true, author: '沈屿', summary: '演练档案：引用其近期口袋云台相机对比视频，确认寄样地址。', ctx: { module: 'influencer', sub: '合作跟进记录', influencerId: 'i1' } },
      { id: 'r6', module: 'listing', type: 'Listing 内容', title: '续航手柄 美国站 Listing v0.7（需修改）', productId: 'p4', sku: 'DJI-OP3-BH', country: 'US', time: '2026-11-14 11:08', status: '需修改', star: false, author: '许诺', summary: '品牌部驳回：需删除未见于官方资料的表述，并明确 62% / 103 分钟为实验室参考值。', ctx: { module: 'listing', sub: '内容审核与版本管理', productId: 'p4', versionId: 'lv8' } },
      { id: 'r7', module: 'knowledge', type: '知识维护', title: '新增官方激活 FAQ 并采集来源', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', time: '2026-11-14 09:28', status: '已生效', star: false, author: '知识运营', summary: '从 DJI 技术支持页采集激活与导出 FAQ，登记来源 URL 与采集日期，同步 5 条知识切片。', ctx: { module: 'knowledge', sub: 'FAQ', docId: 'd6' } },
      { id: 'r8', module: 'qa', type: '知识问答', title: '德语提问 → 中文解释：视频为何被拆分', productId: 'p1', sku: 'DJI-OP3-STD', country: 'DE', time: '2026-11-14 10:26', status: '已完成', star: false, author: '我', summary: '跨语言理解，答案引用官方 16 GB 无损拆分 FAQ，并给出德语建议话术。', ctx: { module: 'qa', sub: '多语言问答', sessionId: 'q5' } },
      { id: 'r9', module: 'service', type: '客服处理', title: 'C-2026-1114-051 · 增广镜保修三级升级', productId: 'p2', sku: 'DJI-OP3-COMBO', country: 'US', time: '2026-11-14 10:05', status: '待人工确认', star: false, author: '客服主管', summary: '按官方保修政策答复主机 12 个月 / 增广镜 3 个月，平台规则引导至订单页面。', ctx: { module: 'service', sub: '客户问题管理', ticketId: 't7' } },
      { id: 'r10', module: 'social', type: '私域触达', title: '配件保修提醒（英语邮件）', productId: 'p2', sku: 'DJI-OP3-COMBO', country: 'US', time: '2026-10-30 11:00', status: '已发送', star: false, author: '何嘉', summary: '按 DJI 官方售后政策说明主机与配件保修差异。', ctx: { module: 'social', sub: '私域客户维护', campaignId: 'c4' } },
      { id: 'r11', module: 'listing', type: '产品描述', title: '全能套装德国站五点描述本地化', productId: 'p2', sku: 'DJI-OP3-COMBO', country: 'DE', time: '2026-11-14 11:00', status: '待审核', star: false, author: '本地化组', summary: '数值与官方包装清单及保修政策逐项比对。', ctx: { module: 'listing', sub: '五点描述生成', productId: 'p2', versionId: 'lv6' } },
      { id: 'r12', module: 'influencer', type: '商务邀约', title: 'Marco Reyes · 英文邀约草稿', productId: 'p1', sku: 'DJI-OP3-STD', country: 'US', time: '2026-11-14 08:40', status: '草稿', star: false, author: '沈屿', summary: '演练档案：引用其 Vlog 相机横评视频，强调实验室续航条件与慢动作限制。', ctx: { module: 'influencer', sub: '商务邀约生成', influencerId: 'i2' } },
      { id: 'r13', module: 'qa', type: '企业 SOP', title: '保修期查询：主机与增广镜是否一致', productId: 'ALL', sku: 'ALL', country: 'ALL', time: '2026-11-14 10:20', status: '已完成', star: false, author: '我', summary: '引用官方售后政策，并明确平台退货规则不在知识库内。', ctx: { module: 'qa', sub: '企业 SOP 查询', sessionId: 'q4' } },
      { id: 'r14', module: 'quality', type: 'Badcase', title: '英文 Listing 省略「仅慢动作模式」条件', productId: 'p1', sku: 'DJI-OP3-STD', country: 'US', time: '2026-11-13 14:20', status: '处理中', star: false, author: '质检组', summary: '已标记为 Badcase，需在品牌审核 SOP 中强化限定条件校验。', ctx: { module: 'quality', sub: 'Badcase 记录' } },
      { id: 'r15', module: 'knowledge', type: '知识维护', title: '采集官方技术参数表并生成切片', productId: 'p1', sku: 'DJI-OP3-STD', country: 'ALL', time: '2026-11-14 09:12', status: '已生效', star: false, author: '知识运营', summary: '从官方参数页采集并生成 8 条知识切片，逐条登记来源与采集日期。', ctx: { module: 'knowledge', sub: '产品参数', docId: 'd2' } },
      { id: 'r16', module: 'social', type: '社媒内容', title: '全能套装 · 德/英/日三语版本', productId: 'p2', sku: 'DJI-OP3-COMBO', country: 'DE', time: '2026-11-13 16:02', status: '部分发布', star: true, author: '唐可', summary: '德语与英语版已发送，日语版仍为草稿；均带实验室条件标注。', ctx: { module: 'social', sub: '多语言内容管理', campaignId: 'c2' } }
    ],

    /* ---------- 质量与知识优化 ---------- */
    badcases: [
      { id: 'b1', title: '英文 Listing 省略「仅慢动作模式」', module: 'Listing', sku: 'DJI-OP3-STD', country: 'US', type: '事实条件缺失', found: '2026-11-13', status: '处理中', detail: '生成标题写成 4K/120fps 而未注明仅慢动作模式，与官方规格不符。', fix: '在品牌审核 SOP 增加限定条件完整性校验，并在 Prompt 中加入条件必填约束。', owner: '质检组' },
      { id: 'b2', title: '续航数字省略测试条件', module: '社媒与私域', sku: 'DJI-OP3-STD', country: 'DE', type: '事实条件缺失', found: '2026-11-12', status: '已修复', detail: '德语文案写「166 分钟续航」，未注明 25 °C / 1080p/24fps / 关闭 Wi-Fi 且息屏。', fix: '在内容审核 SOP 中增加条件标注检查。', owner: '品牌部' },
      { id: 'b3', title: '把配件保修统一写成 12 个月', module: 'AI 知识问答', sku: 'DJI-OP3-COMBO', country: 'JP', type: '事实表述不精确', found: '2026-11-11', status: '已修复', detail: '早期回答未区分主机 12 个月与增广镜 3 个月。', fix: '在官方保修政策文档中按部件拆分切片，并补充查询样例。', owner: '知识运营' },
      { id: 'b4', title: '引用未核实的红人私人邮箱', module: '红人合作', sku: 'ALL', country: 'DE', type: '合规风险', found: '2026-11-03', status: '已修复', detail: '草稿曾引用非公开来源邮箱，违反商务合作条款模板 d14。', fix: '增加「仅使用公开主页商务邮箱」强约束与核实状态字段。', owner: '法务合规' },
      { id: 'b5', title: '推测增广镜光学倍率', module: 'Listing', sku: 'DJI-OP3-WA', country: 'JP', type: '幻觉风险', found: '2026-11-14', status: '待确认', detail: '官方采集范围内未给出光学倍率，早期草稿曾出现推测数值。', fix: '在产品参数文档中明确「不推测」，并加入合规数值校验。', owner: '知识运营' }
    ],
    gaps: [
      { id: 'g1', question: 'Osmo Pocket 3 是否具备官方标注的防水等级？', module: '客服', count: 12, status: '待补充', submitter: '叶青', date: '2026-11-13', plan: '官方参数页未标注 IP 等级，需由法务确认统一回复口径，禁止推测' },
      { id: 'g2', question: '全能套装各配件的独立零售价', module: 'Listing', count: 7, status: '待补充', submitter: '许诺', date: '2026-11-12', plan: 'DJI 商城按站点浮动，需按站点逐一采集并登记日期，不使用推测价格' },
      { id: 'g3', question: '4K/120fps 连续录制时长各地区差异', module: '客服', count: 9, status: '已补充', submitter: '知识运营', date: '2026-11-14', plan: '已按官方脚注补入：25 °C 约 22 分钟，欧洲地区约 18 分钟' },
      { id: 'g4', question: 'JP 站ステマ規制的具体标注措辞', module: '海外推广', count: 5, status: '待补充', submitter: '沈屿', date: '2026-11-11', plan: '法务补充示例用语至 d15' }
    ],
    retrievalTests: [
      { id: 'rt1', query: 'Osmo Pocket 3 电池容量和续航测试条件', top1: 'd2-s5 · 官方技术参数表', score: 0.94, hit: true, date: '2026-11-14 10:02', tester: '知识运营' },
      { id: 'rt2', query: '4K/120fps 为什么找不到', top1: 'd2-s4 · 官方技术参数表', score: 0.91, hit: true, date: '2026-11-14 10:08', tester: '知识运营' },
      { id: 'rt3', query: '增广镜的光学倍率是多少', top1: 'd3-s2 · 套装清单', score: 0.28, hit: false, date: '2026-11-14 10:31', tester: '知识运营' },
      { id: 'rt4', query: 'How to activate Osmo Pocket 3', top1: 'd8-s1 · 激活排查流程', score: 0.92, hit: true, date: '2026-11-14 10:14', tester: '知识运营' }
    ],
    qualityChecks: [
      { item: '引用资料完整率', value: 96, unit: '%', note: '抽检 50 条问答，48 条给出可追溯引用与官方来源', trend: '+2%' },
      { item: '目标语言正确性', value: 91, unit: '%', note: '母语抽检 EN/DE/JA/FR 各 25 条', trend: '+3%' },
      { item: '参数事实一致性', value: 98, unit: '%', note: '与官方技术参数切片逐项比对', trend: '+1%' },
      { item: '限定条件完整性', value: 89, unit: '%', note: '4K/120fps / 166 分钟 / 充电条件的标注率', trend: '+6%' },
      { item: '合规表述通过率', value: 94, unit: '%', note: '绝对化用语 / 广告标注 / 未核实数值检查', trend: '+3%' }
    ],
    prompts: [
      { id: 'pm1', name: '客服回复草稿 · 多语言', module: '客服与售后', version: 'v5.0', status: '已启用', updated: '2026-11-14', owner: '客服中心', content: '你是跨境内容工作台的客服助手。依据提供的官方知识切片，用 {{target_lang}} 撰写回复：\n1. 只使用知识切片中的事实，不得编造参数、保修期限或平台退货规则；\n2. 按官方排障流程顺序给出可操作步骤，不得添加官方未提供的重置或拆解步骤；\n3. 限定条件（仅慢动作模式、实验室温度、充电器另购）必须一并写出；\n4. 平台退货时限与运费一律引导至订单页面与平台政策；\n5. 不承诺赔付，涉及免责表述需标注待人工确认；\n6. 输出后附一行中文意思对照，供不懂该语种的运营核对。' },
      { id: 'pm2', name: 'Listing Optimizer · Amazon 全要素', module: 'Listing', version: 'v6.0', status: '已启用', updated: '2026-11-18', owner: '内容运营', content: '你是 Amazon Listing Optimizer 编辑，基于 {{product_spec_zh}} 为 {{marketplace}} 站 {{lang}} 生成 {{category}} 类目 Listing。\n1. 品牌与型号按官方写法 DJI Osmo Pocket 3 / DJI Mic 2，不改写大小写；型号与参数数值必须与中文官方事实源一致，不得新增官方未给出的参数；\n2. 4K/120fps 必须注明仅慢动作模式，166 分钟必须注明测试条件；不得出现任何中文字符与中文标点；\n3. 禁止「best / No.1 / 100% safe」等绝对化表述与竞品名；\n4. 标题不超过 {{char_limit}} 字符，前置核心关键词 {{keywords}}，移动端前 70-80 字符需可读；\n5. 五点恰好 5 条 Header: Body 结构，五个角度不重叠，每条连接一个真实使用场景；\n6. 描述按 Problem → Solution → Specifics → Objections → Confidence 展开，不重复五点；\n7. 后台搜索词只放未出现在可见文案中的同义词与场景词，空格分隔，UTF-8 字节数 ≤ {{backend_limit}}；\n8. 同时兼顾 A9/A10 关键词检索与 Rufus 对话式发现，说明本稿能回答哪些买家问题；\n9. 语气 {{tone}}；本次生成范围由界面指定。\n注意：详细的标题 / 五点 / 描述 / 后台词 / 变体子体规则由工作台内置规则常量强制追加，以该规则为准。' },
      { id: 'pm3', name: '知识问答 · 带引用', module: 'AI 知识问答', version: 'v6.0', status: '已启用', updated: '2026-11-14', owner: '知识运营', content: '仅依据检索到的官方知识切片回答，每个事实结论后标注引用编号 [n]。\n若切片不足以回答，明确说明「知识库暂无该信息」并建议补充官方资料，不得推测参数、保修期限或平台规则。\n数值必须带官方限定条件。按 {{answer_lang}} 输出；若与提问语言不同，附中文对照。' },
      { id: 'pm4', name: '红人邀约 · 个性化', module: '红人合作', version: 'v3.0', status: '已启用', updated: '2026-11-14', owner: '沈屿', content: '引用 {{creator_recent_video}} 的具体内容说明匹配理由，禁止模板化开场白。\n仅使用档案中已核实的公开商务邮箱；未核实不得发送邀约。\n产品参数只取自官方知识切片并保留限定条件，不得引用未公开销售数据或竞品负面信息。\n按目标国规则说明广告标注要求。输出 {{lang}} 正文 + 中文意思对照。' },
      { id: 'pm5', name: '社媒多语言改写', module: '社媒与私域', version: 'v3.0', status: '已启用', updated: '2026-11-14', owner: '唐可', content: '将中文原稿改写为 {{lang}}，保留卖点事实与全部限定条件，按目标市场习惯调整语气；\n不得新增官方未给出的数值或宣称；禁止中文残留；输出正文与中文意思对照两栏。' },
      { id: 'pm6', name: '日语客服敬语约束（修复中）', module: '客服与售后', version: 'v1.1', status: '停用', updated: '2026-11-13', owner: '质检组', content: '针对 Badcase：禁止直译中文敬语结构，使用日本客服惯用表达，句尾统一です・ます体；不得把官方未标注的规格写成确定事实。' }
    ],

    /* ---------- 演练业务联系人 / 设置（成员与企业主体均为演练数据） ---------- */
    users: [
      { id: 'u1', name: '沈屿', role: '超级管理员', dept: '运营中心（演练）', email: 'shenyu@team.example.com', status: '启用', last: '2026-11-14 11:20', modules: '全部模块' },
      { id: 'u2', name: '许诺', role: 'Listing 编辑', dept: '商品运营（演练）', email: 'xunuo@team.example.com', status: '启用', last: '2026-11-14 11:08', modules: 'Listing / 知识库 / 工作记录' },
      { id: 'u3', name: '叶青', role: '客服专员', dept: '客服中心（演练）', email: 'yeqing@team.example.com', status: '启用', last: '2026-11-14 10:05', modules: '客服 / 知识问答 / 知识库' },
      { id: 'u4', name: '苏黎', role: '品牌审核', dept: '品牌部（演练）', email: 'suli@team.example.com', status: '启用', last: '2026-11-14 10:48', modules: '质量优化 / Listing / 社媒' },
      { id: 'u5', name: '唐可', role: '社媒运营', dept: '社媒组（演练）', email: 'tangke@team.example.com', status: '启用', last: '2026-11-13 17:30', modules: '社媒 / 私域 / 工作记录' },
      { id: 'u6', name: '陈曦', role: '只读成员', dept: '商品资料组（演练）', email: 'chenxi@team.example.com', status: '停用', last: '2026-10-28 09:12', modules: '知识库（只读）' }
    ],
    settings: {
      profile: { name: '工作区成员', dept: '', email: '', uiLang: '简体中文', answerLang: '跟随提问语言', timezone: 'Asia/Shanghai (GMT+8)', density: '适中' },
      system: { autoSave: true, showRefs: true, mockMark: false, defaultCountry: 'DE', weeklyReport: false, auditTrail: true },
      models: [
        { name: '知识问答主模型', provider: '企业云服务', model: '按「模型配置」实时选择', usage: '知识问答 / 客服草稿', status: '已启用' },
        { name: '多语言内容模型', provider: '企业云服务', model: '按「模型配置」实时选择', usage: 'Listing / 社媒 / 邀约本地化', status: '已启用' },
        { name: '知识检索服务', provider: '应用内检索', model: 'BM25-lite + 别名扩展', usage: '官方知识切片检索', status: '已启用' },
        { name: '文档切片服务', provider: '企业云服务 + 浏览器正文读取', model: '文本正文抽取', usage: '文本类文件解析与切片', status: '已启用' }
      ]
    },
    notifications: [
      { id: 'n1', title: '3 条客服工单待处理', desc: 'C-2026-1114-042 等 · 客服与售后', time: '10 分钟前', module: 'service', unread: true },
      { id: 'n2', title: 'Osmo Pocket 3 德国站 Listing 待审核', desc: 'v1.0 · 提交人许诺', time: '1 小时前', module: 'listing', unread: true },
      { id: 'n3', title: '增广镜保修工单已三级升级', desc: 'C-2026-1114-051 · 需主管确认', time: '2 小时前', module: 'service', unread: true },
      { id: 'n4', title: '知识库新增官方参数表', desc: 'Osmo Pocket 3 技术参数 · 来源已登记', time: '今天 09:12', module: 'knowledge', unread: false },
      { id: 'n5', title: 'Hanna Berg 样品已签收', desc: '德国 · 待安排下一步跟进（演练档案）', time: '11-08 16:30', module: 'influencer', unread: false }
    ],
    activities: [
      { id: 'a1', text: '知识运营从 <b>DJI 官方技术参数页</b> 采集参数并生成 8 条知识切片', time: '2026-11-14 09:12', type: 'g' },
      { id: 'a2', text: '客服中心从 <b>DJI 技术支持 FAQ</b> 补充激活与导出问答', time: '2026-11-14 09:26', type: 'v' },
      { id: 'a3', text: '法务合规按 <b>DJI 售后服务政策</b> 登记主机与配件保修期限', time: '2026-11-14 09:40', type: 'a' },
      { id: 'a4', text: '品牌部更新 <b>多语言内容审核 SOP</b>，新增限定条件完整性检查', time: '2026-11-14 09:58', type: '' },
      { id: 'a5', text: '知识运营将 <b>旧虚构 SKU 资料</b> 全部替换为真实产品资料', time: '2026-11-14 10:00', type: 'v' },
      { id: 'a6', text: '取消进入页与角色区分，导航改为 <b>按业务功能分组</b>，打开链接即可使用全部模块', time: '2026-11-14 11:30', type: 'a' }
    ]
  };

  /* Amazon 类目标题上限：经验默认值，不是 Amazon 官方实时规则源。
     工作台未对接 Amazon 类目规则库，实际上限须在卖家后台按真实类目核实。 */
  window.LISTING_CATEGORIES = [
    { id: 'electronics', name: 'Electronics / 消费电子', titleLimit: 200 },
    { id: 'camera', name: 'Camera & Photo / 影像', titleLimit: 200 },
    { id: 'home', name: 'Home & Kitchen / 家居', titleLimit: 200 },
    { id: 'apparel', name: 'Clothing / 服饰', titleLimit: 150 },
    { id: 'beauty', name: 'Beauty / 美妆', titleLimit: 125 },
    { id: 'toys', name: 'Toys & Games / 玩具', titleLimit: 150 },
    { id: 'other', name: '其他 / 待核实', titleLimit: 200 }
  ];
  window.LISTING_CATEGORY_NOTE = '类目标题字符上限为工作台内置的经验默认值，非 Amazon 官方实时规则；后台搜索词按 249 bytes 上限（建议 235 bytes 缓冲）校验，未按站点差异化。上线前请在 Amazon 卖家后台按实际类目与站点核实。';
  window.LISTING_PROMPT_V6 = {
    id: 'pm2', name: 'Listing Optimizer · Amazon 全要素', module: 'Listing', version: 'v6.0',
    status: '已启用', updated: '2026-11-18', owner: '内容运营',
    content: '你是 Amazon Listing Optimizer 编辑，基于 {{product_spec_zh}} 为 {{marketplace}} 站 {{lang}} 生成 {{category}} 类目 Listing。\n1. 品牌与型号按官方写法 DJI Osmo Pocket 3 / DJI Mic 2，不改写大小写；型号与参数数值必须与中文官方事实源一致，不得新增官方未给出的参数；\n2. 4K/120fps 必须注明仅慢动作模式，166 分钟必须注明测试条件；不得出现任何中文字符与中文标点；\n3. 禁止「best / No.1 / 100% safe」等绝对化表述与竞品名；\n4. 标题不超过 {{char_limit}} 字符，前置核心关键词 {{keywords}}，移动端前 70-80 字符需可读；\n5. 五点恰好 5 条 Header: Body 结构，五个角度不重叠，每条连接一个真实使用场景；\n6. 描述按 Problem → Solution → Specifics → Objections → Confidence 展开，不重复五点；\n7. 后台搜索词只放未出现在可见文案中的同义词与场景词，空格分隔，UTF-8 字节数 ≤ {{backend_limit}}；\n8. 同时兼顾 A9/A10 关键词检索与 Rufus 对话式发现，说明本稿能回答哪些买家问题；\n9. 语气 {{tone}}；本次生成范围由界面指定。\n注意：详细的标题 / 五点 / 描述 / 后台词 / 变体子体规则由工作台内置规则常量强制追加，以该规则为准。'
  };

  /* ---------- 企业版能力边界（已接入 / 真实数据 / 演练数据 / 尚未对接） ---------- */
  window.CAPABILITY = {
    dataSource: '知识库产品参数、FAQ 与保修期限来自 DJI 官方公开页面（window.DATA_SOURCE.sources），采集日期 2026-11-14；企业主体、成员、客户、红人、活动与工作记录为演练数据。',
    implemented: [
      '企业云数据库与共享写入策略：业务实体、审计日志、模型用量',
      '免登录直接进入：打开分享链接即可使用全部模块，本机匿名标识仅用于同步与审计',
      '多人共享业务数据：按对象增量同步 + 定时拉取团队变更',
      '真实模型流式生成：问答 / Listing / 客服 / 社媒 / 邀约 / 文档切片',
      '最小真实 RAG：官方知识切片 → BM25-lite 检索 → 上下文组装 → 模型生成 → 引用与来源回填',
      'Prompt 版本驱动生成、结构化输出与程序化合规校验',
      'Amazon Listing Optimizer 工作流：标题 / 5 条五点 / 描述 / 后台搜索词四段式结构化生成，兼顾 A9/A10 关键词与 Rufus 买家问题，支持变体子体差异化模式',
      'Listing 程序化自检：字符数、UTF-8 字节数、五点结构、禁用字符、促销语、后台词与可见文案重复词、官方事实数值追溯',
      '知识入库：文本类正文抽取 → 模型生成切片 → 写入企业云数据库（原件云存储需账号会话）',
      '按业务功能分组的导航，所有模块与操作对全部访问者开放'
    ],
    mocked: [
      '客服「发送」：只改工单状态与时间线，未真实发出站内信 / 邮件',
      '社媒「标记已发送」：只改发送状态，未调用发布接口',
      '红人「标记已联系」：只改合作状态与跟进记录，未发送邮件',
      '私域触达：只更新最近触达日期',
      '客户 / 订单号 / 红人 / 活动 / 工作记录：演练业务数据，不代表真实主体',
      '历史问答会话：为演示交互预置的示例会话，非真实模型调用记录'
    ],
    missingAI: [
      'Embedding 向量化、向量数据库与重排序（当前为 BM25-lite + 别名扩展）',
      'PDF / DOCX 二进制正文解析与图片 OCR',
      '自动评测集、幻觉率与多语言正确性的量化评测',
      'Amazon 官方类目规则库与实时标题上限、关键词搜索量与 A9/A10 索引验证',
      'Rufus 收录效果的平台侧验证（rufusNotes 为模型自述的可回答问题清单，非实测结果）',
      '母语级人工复核流程自动化（当前在质量模块由人工复核）'
    ],
    missingBackend: [
      'Amazon SP-API / TikTok Shop 商品与消息接口（Listing 只能在界面编辑与保存，不会同步到卖家后台）',
      'Amazon 类目规则文件 references/*.md、brand-context.md 与 products/[ASIN]/product-context.md 的读取（规范以内置规则常量实现，无外部规则文件与真实 ASIN 档案）',
      '邮件、站内信投递与社媒渠道发布 API',
      'DJI 官方系统对接（本工作台不是 DJI 官方产品，仅使用其公开资料作验证样本）',
      '文件原件云存储（需账号会话，当前共享工作区未启用）',
      '企业 SSO / 账号认证与服务端权限分级（当前为免登录共享工作区，不做身份校验）',
      '正式生产环境的备份与容灾',
      '实时定价采集（各站点售价以渠道实时价格为准）'
    ]
  };
})();
