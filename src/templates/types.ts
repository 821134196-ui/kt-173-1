import type { JourneyStage, StageCategory, EmotionScore, StageMetrics } from '../types/journey';
import type { Persona } from '../types/persona';

export interface JourneyTemplate {
  id: string;
  name: string;
  category: 'ecommerce' | 'saas' | 'o2o' | 'custom';
  description: string;
  icon: string;
  defaultPersonas: Omit<Persona, 'id'>[];
  stages: Array<{
    name: string;
    category: StageCategory;
    description?: string;
    behaviors: Array<{ description: string; channelIds: string[] }>;
    painPoints: Array<{ description: string; severity: 1 | 2 | 3 | 4 | 5 }>;
    opportunities: Array<{ description: string; impact: 1 | 2 | 3 | 4 | 5 }>;
    emotion: EmotionScore;
    metrics?: StageMetrics;
  }>;
}

export function templateToStages(tpl: JourneyTemplate): JourneyStage[] {
  return tpl.stages.map((s, idx) => ({
    id: '',
    name: s.name,
    category: s.category,
    order: idx,
    description: s.description,
    behaviors: s.behaviors.map((b) => ({
      id: '',
      description: b.description,
      channelIds: b.channelIds,
    })),
    painPoints: s.painPoints.map((p) => ({
      id: '',
      description: p.description,
      severity: p.severity,
    })),
    opportunities: s.opportunities.map((o) => ({
      id: '',
      description: o.description,
      impact: o.impact,
    })),
    emotion: s.emotion,
    metrics: s.metrics,
    commentIds: [],
  }));
}
