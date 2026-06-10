import type { JourneyTemplate } from './types';

export const SAAS_TEMPLATE: JourneyTemplate = {
  id: 'tpl-saas',
  name: 'SaaS 产品订阅旅程',
  category: 'saas',
  description: 'B2B SaaS 产品从线索获取到客户续费增购的完整生命周期',
  icon: 'LayoutDashboard',
  defaultPersonas: [
    {
      name: '采购决策者',
      description: '中型企业技术负责人，关注 ROI 和集成能力',
      age: '35-45',
      occupation: '技术总监',
      goals: ['解决业务痛点', '控制成本', '团队好上手'],
      frustrations: ['销售过度承诺', '产品上手难', '价格不透明'],
      color: '#6366f1',
    },
    {
      name: '一线使用者',
      description: '产品最终用户，关注体验和效率',
      age: '25-35',
      occupation: '产品经理',
      goals: ['提高工作效率', '减少重复劳动'],
      frustrations: ['功能复杂', '培训不足', '响应慢'],
      color: '#22c55e',
    },
  ],
  stages: [
    {
      name: '认知发现',
      category: 'awareness',
      description: '潜在客户了解到产品存在',
      behaviors: [
        { description: '行业文章/案例阅读', channelIds: ['ch-search', 'ch-social-media'] },
        { description: '参加线上/线下活动', channelIds: ['ch-ad-display'] },
        { description: '同行推荐', channelIds: ['ch-wechat'] },
      ],
      painPoints: [{ description: '不知道有合适的解决方案', severity: 3 }],
      opportunities: [{ description: 'SEO 内容营销', impact: 4 }],
      emotion: { value: 1 },
      metrics: { userCount: 5000, avgDurationMinutes: 60 },
    },
    {
      name: '调研评估',
      category: 'consideration',
      description: '深入了解产品，对比竞品',
      behaviors: [
        { description: '浏览官网产品介绍', channelIds: ['ch-website'] },
        { description: '申请 Demo/试用', channelIds: ['ch-website', 'ch-live-chat'] },
        { description: '和销售沟通需求', channelIds: ['ch-call-center', 'ch-wechat'] },
      ],
      painPoints: [
        { description: '产品功能介绍太笼统', severity: 3 },
        { description: '试用流程复杂', severity: 4 },
      ],
      opportunities: [
        { description: '交互式产品演示', impact: 5 },
        { description: '一键开通试用', impact: 4 },
      ],
      emotion: { value: 0 },
      metrics: { conversionRate: 30, avgDurationMinutes: 120, userCount: 1500 },
    },
    {
      name: '采购决策',
      category: 'purchase',
      description: '内部审批、商务谈判、合同签订',
      behaviors: [
        { description: '内部汇报争取预算', channelIds: ['ch-email'] },
        { description: '商务谈判', channelIds: ['ch-call-center', 'ch-email'] },
        { description: '合同签署', channelIds: ['ch-email'] },
      ],
      painPoints: [
        { description: '审批流程长', severity: 3 },
        { description: '价格谈判耗时', severity: 2 },
      ],
      opportunities: [
        { description: '提供 ROI 测算工具', impact: 3 },
        { description: '标准合同模板', impact: 2 },
      ],
      emotion: { value: 1, isPeak: true },
      metrics: { conversionRate: 50, dropOffRate: 25, avgDurationMinutes: 4320, userCount: 750 },
    },
    {
      name: '上手使用',
      category: 'retention',
      description: '账号开通、培训、团队推广',
      behaviors: [
        { description: '账号设置与团队配置', channelIds: ['ch-website'] },
        { description: '新手引导与培训', channelIds: ['ch-live-chat', 'ch-email'] },
        { description: '遇到问题找客服', channelIds: ['ch-live-chat', 'ch-call-center'] },
      ],
      painPoints: [
        { description: '上手曲线陡峭', severity: 4 },
        { description: '团队推广困难', severity: 3 },
      ],
      opportunities: [
        { description: '优化新手引导', impact: 5 },
        { description: '客户成功经理 1v1', impact: 4 },
      ],
      emotion: { value: -2 },
      metrics: { dropOffRate: 30, avgDurationMinutes: 2880, userCount: 525 },
    },
    {
      name: '续费增购',
      category: 'advocacy',
      description: '使用成熟期，续费或升级',
      behaviors: [
        { description: '日常深度使用', channelIds: ['ch-website'] },
        { description: '客户成功定期回访', channelIds: ['ch-call-center', 'ch-wechat'] },
        { description: '推荐给其他团队', channelIds: ['ch-wechat'] },
      ],
      painPoints: [{ description: '新功能学习成本', severity: 2 }],
      opportunities: [
        { description: '使用数据报告主动推送', impact: 4 },
        { description: '老客户推荐激励', impact: 3 },
      ],
      emotion: { value: 3, isEnd: true },
      metrics: { conversionRate: 75, userCount: 394 },
    },
  ],
};
