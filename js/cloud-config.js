/* ============================================================
   cloud-config.js — 应用公有的云服务连接参数
   来源：workbuddy_cloud_service activate 返回的 publicConfig
   这些是「面向终端用户」的公开值，不含任何服务端密钥。
   endpoint 与发布域名一致，服务端按 Origin 精确匹配。
   ============================================================ */
window.WB_PUBLIC_CONFIG = {
  endpoint: 'https://cross-border-ai-workspace.app.workbuddy.host',
  oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
  publishableKey: 'wbpk_blFnVzCdKURFjJz3vJuQoR_CpLKSyorRuR6D9IwksdqaQwFghQPOzCT'
};
