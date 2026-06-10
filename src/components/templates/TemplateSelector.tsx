import React from 'react';
import * as Icons from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ALL_TEMPLATES } from '../../templates/o2o';
import { templateToStages } from '../../templates/types';
import type { JourneyTemplate } from '../../templates/types';
import { useJourneyStore } from '../../store';

interface TemplateSelectorProps {
  onSelect?: () => void;
}

const iconMap: Record<string, LucideIcon> = {
  ShoppingCart: Icons.ShoppingCart,
  LayoutDashboard: Icons.LayoutDashboard,
  MapPin: Icons.MapPin,
  Sparkles: Icons.Sparkles,
};

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({ onSelect }) => {
  const store = useJourneyStore();

  const applyTemplate = (tpl: JourneyTemplate) => {
    const journeyId = store.createJourney(tpl.name);
    const stages = templateToStages(tpl);
    stages.forEach((s) => {
      store.addStage(journeyId, {
        name: s.name,
        category: s.category,
        description: s.description,
        metrics: s.metrics,
      });
    });
    const journey = store.journeys[journeyId];
    if (journey) {
      journey.stages.forEach((stage, idx) => {
        const tplStage = stages[idx];
        if (!tplStage) return;
        tplStage.behaviors.forEach((b) => store.addBehavior(journeyId, stage.id, b.description, b.channelIds));
        tplStage.painPoints.forEach((p) => store.addPainPoint(journeyId, stage.id, p.description, p.severity));
        tplStage.opportunities.forEach((o) => store.addOpportunity(journeyId, stage.id, o.description, o.impact));
        store.setEmotionScore(journeyId, stage.id, tplStage.emotion);
        if (tplStage.metrics) store.setStageMetrics(journeyId, stage.id, tplStage.metrics);
      });
    }
    tpl.defaultPersonas.forEach((p) => store.addPersona(p));
    onSelect?.();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col items-center justify-center p-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">用户旅程地图编辑器</h1>
        <p className="text-slate-500">选择一个模板快速开始，或创建空白旅程</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl w-full mb-8">
        {ALL_TEMPLATES.map((tpl) => {
          const IconComponent = iconMap[tpl.icon] ?? Icons.Sparkles;
          return (
            <button
              key={tpl.id}
              onClick={() => applyTemplate(tpl)}
              className="text-left bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-lg hover:border-indigo-300 hover:-translate-y-1 transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <IconComponent size={24} />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-1">{tpl.name}</h3>
              <p className="text-sm text-slate-500 mb-4">{tpl.description}</p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{tpl.stages.length} 个阶段</span>
                <span>{tpl.defaultPersonas.length} 个用户画像</span>
              </div>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => {
          store.createJourney('我的用户旅程');
          onSelect?.();
        }}
        className="px-8 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors font-medium"
      >
        从空白开始
      </button>
    </div>
  );
};
