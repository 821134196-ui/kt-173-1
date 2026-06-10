import React, { useState } from 'react';
import { AlertTriangle, Lightbulb, Plus, Trash2, User, Edit3, Check, X } from 'lucide-react';
import type { JourneyStage, StageCategory } from '../../types/journey';
import type { Channel } from '../../types/channel';
import { ChannelBadge } from './ChannelBadge';
import { useJourneyStore } from '../../store';

interface StageCardProps {
  stage: JourneyStage;
  channels: Channel[];
  journeyId: string;
  isSelected: boolean;
  onSelect: () => void;
}

const CATEGORY_COLORS: Record<StageCategory, string> = {
  awareness: 'from-blue-500 to-blue-400',
  consideration: 'from-purple-500 to-purple-400',
  purchase: 'from-emerald-500 to-emerald-400',
  retention: 'from-amber-500 to-amber-400',
  advocacy: 'from-rose-500 to-rose-400',
  custom: 'from-slate-500 to-slate-400',
};

const CATEGORY_LABELS: Record<StageCategory, string> = {
  awareness: '认知',
  consideration: '考虑',
  purchase: '购买',
  retention: '留存',
  advocacy: '推荐',
  custom: '自定义',
};

export const StageCard: React.FC<StageCardProps> = ({ stage, channels, journeyId, isSelected, onSelect }) => {
  const store = useJourneyStore();
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(stage.name);
  const [newBehavior, setNewBehavior] = useState('');
  const [newPain, setNewPain] = useState('');
  const [newOpp, setNewOpp] = useState('');
  const [painSeverity, setPainSeverity] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [oppImpact, setOppImpact] = useState<1 | 2 | 3 | 4 | 5>(3);

  const channelMap = Object.fromEntries(channels.map((c) => [c.id, c]));

  const saveName = () => {
    if (nameValue.trim()) {
      store.updateStage(journeyId, stage.id, { name: nameValue.trim() });
    } else {
      setNameValue(stage.name);
    }
    setEditingName(false);
  };

  const addBehavior = () => {
    if (!newBehavior.trim()) return;
    store.addBehavior(journeyId, stage.id, newBehavior.trim(), []);
    setNewBehavior('');
  };

  const addPainPoint = () => {
    if (!newPain.trim()) return;
    store.addPainPoint(journeyId, stage.id, newPain.trim(), painSeverity);
    setNewPain('');
  };

  const addOpportunity = () => {
    if (!newOpp.trim()) return;
    store.addOpportunity(journeyId, stage.id, newOpp.trim(), oppImpact);
    setNewOpp('');
  };

  return (
    <div
      onClick={onSelect}
      className={`stage-card flex-shrink-0 w-72 rounded-xl bg-white shadow-md border-2 overflow-hidden cursor-pointer ${
        isSelected ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-transparent'
      }`}
    >
      <div className={`bg-gradient-to-r ${CATEGORY_COLORS[stage.category]} px-4 py-3 text-white`}>
        <div className="flex items-center justify-between">
          <span className="text-xs opacity-80">{CATEGORY_LABELS[stage.category]}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              store.deleteStage(journeyId, stage.id);
            }}
            className="opacity-60 hover:opacity-100 transition-opacity"
          >
            <Trash2 size={14} />
          </button>
        </div>
        {editingName ? (
          <div className="flex items-center gap-1 mt-1">
            <input
              autoFocus
              value={nameValue}
              onChange={(e) => setNameValue(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.key === 'Enter' && saveName()}
              className="flex-1 bg-white/20 rounded px-2 py-0.5 text-white placeholder-white/50 outline-none"
            />
            <button onClick={(e) => { e.stopPropagation(); saveName(); }} className="p-0.5"><Check size={14} /></button>
            <button onClick={(e) => { e.stopPropagation(); setEditingName(false); setNameValue(stage.name); }} className="p-0.5"><X size={14} /></button>
          </div>
        ) : (
          <div className="flex items-center justify-between mt-0.5">
            <h3 className="text-lg font-semibold">{stage.name}</h3>
            <button
              onClick={(e) => { e.stopPropagation(); setEditingName(true); }}
              className="opacity-60 hover:opacity-100 transition-opacity"
            >
              <Edit3 size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="p-4 space-y-4 max-h-[520px] overflow-y-auto journey-canvas-scroll">
        {stage.description && (
          <p className="text-sm text-slate-500">{stage.description}</p>
        )}

        <div>
          <div className="flex items-center gap-1 text-xs font-medium text-slate-600 mb-2">
            <User size={12} /> 用户行为
          </div>
          <ul className="space-y-1.5">
            {stage.behaviors.map((b) => (
              <li key={b.id} className="flex items-start gap-2 group">
                <span className="text-xs text-slate-700 flex-1">• {b.description}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); store.deleteBehavior(journeyId, stage.id, b.id); }}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"
                >
                  <X size={12} />
                </button>
              </li>
            ))}
            {stage.behaviors.some((b) => b.channelIds.length > 0) && (
              <li className="flex flex-wrap gap-1 pt-1">
                {Array.from(new Set(stage.behaviors.flatMap((b) => b.channelIds))).map((cid) =>
                  channelMap[cid] ? <ChannelBadge key={cid} channel={channelMap[cid]} size="sm" /> : null
                )}
              </li>
            )}
          </ul>
          <div className="mt-2 flex gap-1">
            <input
              value={newBehavior}
              onChange={(e) => setNewBehavior(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.key === 'Enter' && addBehavior()}
              placeholder="添加行为..."
              className="flex-1 text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400"
            />
            <button
              onClick={(e) => { e.stopPropagation(); addBehavior(); }}
              className="text-xs px-2 bg-slate-100 hover:bg-slate-200 rounded"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1 text-xs font-medium text-red-600 mb-2">
            <AlertTriangle size={12} /> 痛点
          </div>
          <ul className="space-y-1.5">
            {stage.painPoints.map((p) => (
              <li key={p.id} className="flex items-start gap-2 group bg-red-50 rounded px-2 py-1">
                <span className="text-xs flex-1 text-red-800">{p.description}</span>
                <span className="text-xs text-red-500">{'★'.repeat(p.severity)}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); store.deletePainPoint(journeyId, stage.id, p.id); }}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition-opacity"
                >
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 space-y-1">
            <div className="flex gap-1">
              <input
                value={newPain}
                onChange={(e) => setNewPain(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.key === 'Enter' && addPainPoint()}
                placeholder="添加痛点..."
                className="flex-1 text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-red-400"
              />
              <select
                value={painSeverity}
                onChange={(e) => setPainSeverity(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                onClick={(e) => e.stopPropagation()}
                className="text-xs px-1 border border-slate-200 rounded"
              >
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}★</option>)}
              </select>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1 text-xs font-medium text-emerald-600 mb-2">
            <Lightbulb size={12} /> 机会点
          </div>
          <ul className="space-y-1.5">
            {stage.opportunities.map((o) => (
              <li key={o.id} className="flex items-start gap-2 group bg-emerald-50 rounded px-2 py-1">
                <span className="text-xs flex-1 text-emerald-800">{o.description}</span>
                <span className="text-xs text-emerald-500">{'★'.repeat(o.impact)}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    store.opportunityToAction(journeyId, stage.id, o.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-emerald-600 hover:text-emerald-700 transition-opacity text-xs"
                  title="转为行动项"
                >
                  → 行动
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); store.deleteOpportunity(journeyId, stage.id, o.id); }}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition-opacity"
                >
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 space-y-1">
            <div className="flex gap-1">
              <input
                value={newOpp}
                onChange={(e) => setNewOpp(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.key === 'Enter' && addOpportunity()}
                placeholder="添加机会点..."
                className="flex-1 text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-emerald-400"
              />
              <select
                value={oppImpact}
                onChange={(e) => setOppImpact(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                onClick={(e) => e.stopPropagation()}
                className="text-xs px-1 border border-slate-200 rounded"
              >
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}★</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
