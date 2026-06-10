export type ChannelId = string;

export type ChannelCategory =
  | 'digital'
  | 'physical'
  | 'social'
  | 'service'
  | 'advertising'
  | 'custom';

export interface Channel {
  id: ChannelId;
  name: string;
  category: ChannelCategory;
  icon: string;
  color: string;
  description?: string;
  isCustom?: boolean;
}

export const DEFAULT_CHANNELS: Channel[] = [
  { id: 'ch-website', name: '官网', category: 'digital', icon: 'Globe', color: '#3b82f6' },
  { id: 'ch-mobile-app', name: '移动 App', category: 'digital', icon: 'Smartphone', color: '#8b5cf6' },
  { id: 'ch-wechat', name: '微信', category: 'social', icon: 'MessageCircle', color: '#22c55e' },
  { id: 'ch-email', name: '邮件', category: 'digital', icon: 'Mail', color: '#f59e0b' },
  { id: 'ch-search', name: '搜索引擎', category: 'digital', icon: 'Search', color: '#6366f1' },
  { id: 'ch-social-media', name: '社交媒体', category: 'social', icon: 'Share2', color: '#ec4899' },
  { id: 'ch-ad-display', name: '展示广告', category: 'advertising', icon: 'MonitorPlay', color: '#ef4444' },
  { id: 'ch-store', name: '线下门店', category: 'physical', icon: 'Store', color: '#14b8a6' },
  { id: 'ch-call-center', name: '客服热线', category: 'service', icon: 'Phone', color: '#0ea5e9' },
  { id: 'ch-live-chat', name: '在线客服', category: 'service', icon: 'MessageSquare', color: '#a855f7' },
];
