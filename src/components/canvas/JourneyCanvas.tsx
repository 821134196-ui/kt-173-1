import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { JourneyMap } from '../../types/journey';
import type { Channel } from '../../types/channel';
import type { StageCategory } from '../../types/journey';
import { StageCard } from './StageCard';
import { useJourneyStore } from '../../store';

interface JourneyCanvasProps {
  journey: JourneyMap;
  channels: Channel[];
  canvasRef?: React.RefObject<HTMLDivElement>;
}

const CATEGORY_OPTIONS: { value: StageCategory; label: string }[] = [
  { value: 'awareness', label: '认知' },
  { value: 'consideration', label: '考虑' },
  { value: 'purchase', label: '购买' },
  { value: 'retention', label: '留存' },
  { value: 'advocacy', label: '推荐' },
  { value: 'custom', label: '自定义' },
];

export const JourneyCanvas: React.FC<JourneyCanvasProps> = ({ journey, channels, canvasRef }) => {
  const store = useJourneyStore();
  const [newStageName, setNewStageName] = useState('');
  const [newStageCategory, setNewStageCategory] = useState<StageCategory>('custom');
  const [showAddStage, setShowAddStage] = useState(false);

  const addStage = () => {
    if (!newStageName.trim()) return;
    store.addStage(journey.id, { name: newStageName.trim(), category: newStageCategory });
    setNewStageName('');
    setShowAddStage(false);
  };

  const sortedStages = [...journey.stages].sort((a, b) => a.order - b.order);

  return (
    <div
      ref={canvasRef}
      className="flex-1 overflow-x-auto journey-canvas-scroll bg-gradient-to-b from-slate-50 to-white p-6"
    >
      <div className="flex items-start gap-4 min-w-max">
        {sortedStages.map((stage) => (
          <StageCard
            key={stage.id}
            stage={stage}
            channels={channels}
            journeyId={journey.id}
            isSelected={store.selectedStageId === stage.id}
            onSelect={() => store.selectStage(stage.id)}
          />
        ))}

        {showAddStage ? (
          <div className="flex-shrink-0 w-72 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-4">
            <div className="space-y-3">
              <input
                autoFocus
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addStage()}
                placeholder="阶段名称..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-indigo-500"
              />
              <select
                value={newStageCategory}
                onChange={(e) => setNewStageCategory(e.target.value as StageCategory)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-indigo-500"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  onClick={addStage}
                  className="flex-1 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  添加
                </button>
                <button
                  onClick={() => setShowAddStage(false)}
                  className="flex-1 py-2 bg-slate-200 text-slate-700 text-sm rounded-lg hover:bg-slate-300 transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddStage(true)}
            className="flex-shrink-0 w-72 h-32 rounded-xl border-2 border-dashed border-slate-300 bg-white/50 hover:bg-indigo-50 hover:border-indigo-400 flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 transition-all"
          >
            <Plus size={28} />
            <span className="text-sm mt-2">添加阶段</span>
          </button>
        )}
      </div>
    </div>
  );
};
