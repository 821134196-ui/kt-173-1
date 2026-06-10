import React, { useState } from 'react';
import { History, Plus, RotateCcw } from 'lucide-react';
import { useJourneyStore } from '../../store';

interface VersionHistoryProps {
  journeyId: string;
}

function formatTime(ts: number) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

export const VersionHistory: React.FC<VersionHistoryProps> = ({ journeyId }) => {
  const store = useJourneyStore();
  const versions = store.versions[journeyId] ?? [];
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState('');
  const [summary, setSummary] = useState('');

  const create = () => {
    store.createVersion(journeyId, label.trim() || undefined, summary.trim() || undefined);
    setLabel('');
    setSummary('');
    setShowAdd(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History size={16} className="text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-700">版本历史</h3>
          <span className="text-xs text-slate-400">({versions.length})</span>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="text-xs px-2 py-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 transition-colors inline-flex items-center gap-1"
        >
          <Plus size={12} /> 快照
        </button>
      </div>

      {showAdd && (
        <div className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-200 space-y-2">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="版本标签（如 v1.2 初稿）"
            className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded outline-none focus:border-indigo-400"
          />
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="变更说明（可选）"
            rows={2}
            className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded outline-none focus:border-indigo-400"
          />
          <div className="flex gap-2">
            <button onClick={create} className="flex-1 text-xs py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700">保存版本</button>
            <button onClick={() => setShowAdd(false)} className="flex-1 text-xs py-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300">取消</button>
          </div>
        </div>
      )}

      <div className="space-y-1.5 max-h-48 overflow-y-auto journey-canvas-scroll">
        {versions.length === 0 && (
          <div className="text-xs text-slate-400 text-center py-4 italic">暂无历史版本</div>
        )}
        {[...versions].reverse().map((v) => (
          <div key={v.id} className="flex items-start justify-between p-2 rounded border border-slate-100 hover:bg-slate-50 group">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-700">v{v.version}</span>
                {v.label && <span className="text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{v.label}</span>}
                <span className="text-[10px] text-slate-400">{formatTime(v.createdAt)}</span>
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">{v.createdBy}</div>
              {v.changeSummary && <div className="text-xs text-slate-600 mt-1">{v.changeSummary}</div>}
            </div>
            <button
              onClick={() => store.restoreVersion(journeyId, v.id)}
              className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-indigo-600 transition-all"
              title="恢复到此版本"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
