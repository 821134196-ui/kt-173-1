import type { JourneyTemplate } from './types';

export const ECOMMERCE_TEMPLATE: JourneyTemplate = {
  id: 'tpl-ecommerce',
  name: '电商购物旅程',
  category: 'ecommerce',
  description: '典型电商平台用户从发现商品到成为忠实用户的完整旅程',
  icon: 'ShoppingCart',
  defaultPersonas: [
    {
      name: '理性小王',
      description: '28岁白领，价格敏感，喜欢比价和看评价',
      age: '25-30',
      occupation: '互联网运营',
      goals: ['买到性价比高的商品', '避免踩坑'],
      frustrations: ['虚假评价太多', '价格波动大'],
      color: '#3b82f6',
    },
    {
      name: '冲动小李',
      description: '22岁学生，容易被种草和直播吸引',
      age: '20-25',
      occupation: '大学生',
      goals: ['发现有趣新品', '社交分享'],
      frustrations: ['物流太慢', '退货麻烦'],
      color: '#ec4899',
    },
  ],
  stages: [
    {
      name: '需求触发',
      category: 'awareness',
      description: '用户产生购买需求的场景',
      behaviors: [
        { description: '社交媒体刷到种草内容', channelIds: ['ch-social-media'] },
        { description: '朋友推荐', channelIds: ['ch-wechat'] },
        { description: '搜索解决方案', channelIds: ['ch-search'] },
      ],
      painPoints: [{ description: '不知道什么产品好', severity: 3 }],
      opportunities: [{ description: 'KOL 内容种草投放', impact: 4 }],
      emotion: { value: 1 },
      metrics: { userCount: 10000, avgDurationMinutes: 30 },
    },
    {
      name: '浏览比较',
      category: 'consideration',
      description: '在平台内浏览商品、对比筛选',
      behaviors: [
        { description: '浏览商品列表', channelIds: ['ch-website', 'ch-mobile-app'] },
        { description: '查看商品详情', channelIds: ['ch-mobile-app'] },
        { description: '阅读用户评价', channelIds: ['ch-mobile-app'] },
      ],
      painPoints: [
        { description: '商品太多选择困难', severity: 3 },
        { description: '评价真假难辨', severity: 4 },
      ],
      opportunities: [
        { description: '智能推荐优化', impact: 5 },
        { description: '评价可信度标识', impact: 4 },
      ],
      emotion: { value: 0, isPeak: false },
      metrics: { conversionRate: 45, avgDurationMinutes: 15, userCount: 4500 },
    },
    {
      name: '下单支付',
      category: 'purchase',
      description: '加入购物车并完成支付',
      behaviors: [
        { description: '加入购物车', channelIds: ['ch-mobile-app'] },
        { description: '使用优惠券', channelIds: ['ch-mobile-app'] },
        { description: '完成支付', channelIds: ['ch-mobile-app'] },
      ],
      painPoints: [
        { description: '结算流程步骤多', severity: 2 },
        { description: '优惠券使用规则复杂', severity: 3 },
      ],
      opportunities: [
        { description: '简化结算流程', impact: 4 },
        { description: '优惠自动计算展示', impact: 3 },
      ],
      emotion: { value: 2, isPeak: true },
      metrics: { conversionRate: 65, dropOffRate: 20, avgDurationMinutes: 5, userCount: 2925 },
    },
    {
      name: '等待收货',
      category: 'retention',
      description: '支付完成到收到商品期间',
      behaviors: [
        { description: '查看物流进度', channelIds: ['ch-mobile-app'] },
        { description: '客服咨询物流', channelIds: ['ch-live-chat'] },
      ],
      painPoints: [
        { description: '物流信息更新不及时', severity: 3 },
        { description: '等待时间长', severity: 2 },
      ],
      opportunities: [{ description: '物流节点主动推送', impact: 3 }],
      emotion: { value: -1 },
      metrics: { avgDurationMinutes: 2880, userCount: 2340 },
    },
    {
      name: '体验评价',
      category: 'advocacy',
      description: '收到商品后使用和评价',
      behaviors: [
        { description: '开箱体验', channelIds: ['ch-mobile-app'] },
        { description: '写评价晒单', channelIds: ['ch-mobile-app', 'ch-social-media'] },
        { description: '售后咨询', channelIds: ['ch-call-center'] },
      ],
      painPoints: [{ description: '售后流程繁琐', severity: 3 }],
      opportunities: [
        { description: '晒单激励机制', impact: 4 },
        { description: '一键退换货', impact: 5 },
      ],
      emotion: { value: 2, isEnd: true },
      metrics: { conversionRate: 25, dropOffRate: 15, userCount: 585 },
    },
  ],
};
