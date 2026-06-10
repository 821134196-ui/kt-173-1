import type { ChannelId } from './channel';
import type { EmotionScore } from './emotion';
import type { StageMetrics } from './metrics';
import type { CommentId } from './collaboration';
import type { ActionItemId } from './action';

export type { EmotionScore, StageMetrics };

export type StageId = string;

export type StageCategory =
  | 'awareness'
  | 'consideration'
  | 'purchase'
  | 'retention'
  | 'advocacy'
  | 'custom';

export interface PainPoint {
  id: string;
  description: string;
  severity: 1 | 2 | 3 | 4 | 5;
}

export interface Opportunity {
  id: string;
  description: string;
  impact: 1 | 2 | 3 | 4 | 5;
  linkedActionItemId?: ActionItemId;
}

export interface UserBehavior {
  id: string;
  description: string;
  channelIds: ChannelId[];
}

export interface JourneyStage {
  id: StageId;
  name: string;
  category: StageCategory;
  order: number;
  description?: string;
  behaviors: UserBehavior[];
  painPoints: PainPoint[];
  opportunities: Opportunity[];
  emotion: EmotionScore;
  metrics?: StageMetrics;
  commentIds: CommentId[];
}

export interface JourneyMap {
  id: string;
  name: string;
  description?: string;
  personaIds: string[];
  stages: JourneyStage[];
  createdAt: number;
  updatedAt: number;
}
