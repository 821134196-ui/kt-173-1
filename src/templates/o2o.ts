import type { JourneyTemplate } from './types';
import { ECOMMERCE_TEMPLATE } from './ecommerce';
import { SAAS_TEMPLATE } from './saas';

export const O2O_TEMPLATE: JourneyTemplate = {
  id: 'tpl-o2o',
  name: 'O2O 本地生活旅程',
  category: 'o2o',
  description: '餐饮、到店服务等线上引流线下体验的典型旅程',
  icon: 'MapPin',
  defaultPersonas: [
    {
      name: '美食达人',
      description: '爱吃爱玩，喜欢探店分享，价格敏感度中等',
      age: '22-30',
      occupation: '自由职业',
      goals: ['发现新奇好吃的店', '拍照打卡发朋友圈'],
      frustrations: ['排队太久', '实际和图片不符'],
      color: '#f59e0b',
    },
    {
      name: '家庭主妇',
      description: '带娃家庭聚餐，关注性价比和儿童友好',
      age: '30-40',
      occupation: '全职妈妈',
      goals: ['家人吃得开心', '划算方便'],
      frustrations: ['预约流程麻烦', '儿童餐选择少'],
      color: '#14b8a6',
    },
  ],
  stages: [
    {
      name: '发现种草',
      category: 'awareness',
      description: '通过各种渠道了解到门店',
      behaviors: [
        { description: '刷短视频被种草', channelIds: ['ch-social-media'] },
        { description: '朋友推荐餐厅', channelIds: ['ch-wechat'] },
        { description: '路过门店看到招牌', channelIds: ['ch-store'] },
      ],
      painPoints: [{ description: '不知道附近有什么好吃的', severity: 2 }],
      opportunities: [{ description: '本地生活平台 KOL 探店', impact: 5 }],
      emotion: { value: 2 },
      metrics: { userCount: 8000, avgDurationMinutes: 20 },
    },
    {
      name: '选店决策',
      category: 'consideration',
      description: '在平台上浏览、对比、筛选门店',
      behaviors: [
        { description: '按评分距离筛选', channelIds: ['ch-mobile-app'] },
        { description: '看评价和图片', channelIds: ['ch-mobile-app'] },
        { description: '比较团购套餐', channelIds: ['ch-mobile-app'] },
      ],
      painPoints: [
        { description: '评价刷单刷分', severity: 4 },
        { description: '套餐内容描述不清晰', severity: 3 },
      ],
      opportunities: [
        { description: '真实食客短视频展示', impact: 4 },
        { description: '套餐图文详情优化', impact: 3 },
      ],
      emotion: { value: 1 },
      metrics: { conversionRate: 50, avgDurationMinutes: 10, userCount: 4000 },
    },
    {
      name: '预约下单',
      category: 'purchase',
      description: '线上购买团购券、预约座位',
      behaviors: [
        { description: '购买团购券/代金券', channelIds: ['ch-mobile-app'] },
        { description: '电话/在线预约', channelIds: ['ch-call-center', 'ch-live-chat'] },
      ],
      painPoints: [
        { description: '预约困难热门时段订不到', severity: 3 },
        { description: '退款规则不友好', severity: 4 },
      ],
      opportunities: [
        { description: '智能排队叫号系统', impact: 4 },
        { description: '随时退过期退保障', impact: 5 },
      ],
      emotion: { value: 2, isPeak: true },
      metrics: { conversionRate: 70, dropOffRate: 10, avgDurationMinutes: 3, userCount: 2800 },
    },
    {
      name: '到店体验',
      category: 'retention',
      description: '到店消费的全过程体验',
      behaviors: [
        { description: '排队等位', channelIds: ['ch-store'] },
        { description: '点餐用餐', channelIds: ['ch-store'] },
        { description: '核销团购券', channelIds: ['ch-store', 'ch-mobile-app'] },
      ],
      painPoints: [
        { description: '等位时间长且无聊', severity: 3 },
        { description: '服务态度不一致', severity: 3 },
      ],
      opportunities: [
        { description: '等位零食/小游戏', impact: 3 },
        { description: 'SOP 服务培训', impact: 4 },
      ],
      emotion: { value: 0 },
      metrics: { avgDurationMinutes: 90, userCount: 2520 },
    },
    {
      name: '评价复购',
      category: 'advocacy',
      description: '餐后评价、分享、复购',
      behaviors: [
        { description: '写评价打分', channelIds: ['ch-mobile-app'] },
        { description: '朋友圈/小红书分享', channelIds: ['ch-social-media'] },
        { description: '再次购买', channelIds: ['ch-mobile-app'] },
      ],
      painPoints: [{ description: '写评价麻烦没动力', severity: 2 }],
      opportunities: [
        { description: '评价返券激励', impact: 4 },
        { description: '会员储值复购优惠', impact: 4 },
      ],
      emotion: { value: 2, isEnd: true },
      metrics: { conversionRate: 40, dropOffRate: 35, userCount: 1008 },
    },
  ],
};

export const ALL_TEMPLATES = [ECOMMERCE_TEMPLATE, SAAS_TEMPLATE, O2O_TEMPLATE];
