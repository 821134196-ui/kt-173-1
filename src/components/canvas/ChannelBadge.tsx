import React from 'react';
import * as Icons from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Channel } from '../../types/channel';

interface ChannelBadgeProps {
  channel: Channel;
  size?: 'sm' | 'md';
  onClick?: () => void;
}

const iconMap: Record<string, LucideIcon> = {
  Globe: Icons.Globe,
  Smartphone: Icons.Smartphone,
  MessageCircle: Icons.MessageCircle,
  Mail: Icons.Mail,
  Search: Icons.Search,
  Share2: Icons.Share2,
  MonitorPlay: Icons.MonitorPlay,
  Store: Icons.Store,
  Phone: Icons.Phone,
  MessageSquare: Icons.MessageSquare,
  Radio: Icons.Radio,
  Tv: Icons.Tv,
  Users: Icons.Users,
  FileText: Icons.FileText,
};

export const ChannelBadge: React.FC<ChannelBadgeProps> = ({ channel, size = 'sm', onClick }) => {
  const IconComponent = iconMap[channel.icon] ?? Icons.Circle;
  const padding = size === 'sm' ? 'px-2 py-0.5' : 'px-3 py-1';
  const iconSize = size === 'sm' ? 12 : 16;
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 ${padding} rounded-full ${textSize} font-medium transition-all ${
        onClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
      }`}
      style={{ backgroundColor: `${channel.color}15`, color: channel.color }}
    >
      <IconComponent size={iconSize} />
      <span>{channel.name}</span>
    </button>
  );
};
