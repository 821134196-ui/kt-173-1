import React, { useRef, useState } from 'react';
import { BarChart3, Upload, TrendingDown, TrendingUp, Clock, Users } from 'lucide-react';
import type { JourneyStage } from '../../types/journey';
import { useJourneyStore } from '../../store';

interface MetricsOverlayProps {
  stages: JourneyStage[];
  journeyId: string;
}

export const MetricsOverlay: React.FC<MetricsOverlayProps> = ({ stages, journeyId }) => {
  const store = useJourneyStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const sortedStages = [...stages].sort((a, b) => a.order - b.order);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result ?? '');
      store.importMetricsCSV(journeyId, text);
    };
    reader.readAsText(file);
    if (fileRef.current) fileRef.current.value = '';
  };

  const selectedStage = sortedStages.find((s) => s.id === selectedStageId) ?? null;

  const updateMetric = (key: keyof NonNullable<JourneyStage['metrics']>, value: string) => {
    if (!selectedStage) return;
    const num = value === '' ? undefined : Number(value);
    const metrics = { ...(selectedStage.metrics ?? {}) };
    if (num === undefined) {
      delete (metrics as any)[key];
    } else {
      (metrics as any)[key] = num;
    }
    store.setStageMetrics(journeyId, selectedStage.id, metrics);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 size={16} className="text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-700">数据指标叠加</h3>
        </div>
        <label className="cursor-pointer inline-flex items-center gap-1 text-xs px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors">
          <Upload size={12} />
          导入 CSV
          <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
        </label>
      </div>

      <div className="overflow-x-auto journey-canvas-scroll">
        <div className="flex gap-3 min-w-max">
          {sortedStages.map((stage) => {
            const m = stage.metrics ?? {};
            const active = selectedStageId === stage.id;
            return (
              <button
                key={stage.id}
                onClick={() => setSelectedStageId(active ? null : stage.id)}
                className={`flex-shrink-0 w-40 text-left rounded-lg border p-3 transition-all ${
                  active ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-medium text-slate-600 mb-2 truncate">{stage.name}</div>
                <div className="space-y-1.5">
                  {m.conversionRate !== undefined && (
                    <div className="flex items-center gap-1 text-xs">
                      <TrendingUp size={11} className="text-emerald-500" />
                      <span className="text-slate-500">转化</span>
                      <span className="ml-auto font-semibold text-emerald-600">{m.conversionRate}%</span>
                    </div>
                  )}
                  {m.dropOffRate !== undefined && (
                    <div className="flex items-center gap-1 text-xs">
                      <TrendingDown size={11} className="text-red-500" />
                      <span className="text-slate-500">流失</span>
                      <span className="ml-auto font-semibold text-red-600">{m.dropOffRate}%</span>
                    </div>
                  )}
                  {m.avgDurationMinutes !== undefined && (
                    <div className="flex items-center gap-1 text-xs">
                      <Clock size={11} className="text-amber-500" />
                      <span className="text-slate-500">耗时</span>
                      <span className="ml-auto font-semibold text-amber-600">
                        {m.avgDurationMinutes >= 1440
                          ? `${(m.avgDurationMinutes / 1440).toFixed(1)}d`
                          : m.avgDurationMinutes >= 60
                          ? `${(m.avgDurationMinutes / 60).toFixed(1)}h`
                          : `${m.avgDurationMinutes}m`}
                      </span>
                    </div>
                  )}
                  {m.userCount !== undefined && (
                    <div className="flex items-center gap-1 text-xs">
                      <Users size={11} className="text-blue-500" />
                      <span className="text-slate-500">用户</span>
                      <span className="ml-auto font-semibold text-blue-600">{m.userCount.toLocaleString()}</span>
                    </div>
                  )}
                  {!m.conversionRate && !m.dropOffRate && !m.avgDurationMinutes && !m.userCount && (
                    <div className="text-xs text-slate-400 italic">暂无数据</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedStage && (
        <div className="mt-4 p-3 bg-slate-50 rounded-lg space-y-2">
          <div className="text-xs font-medium text-slate-600">编辑「{selectedStage.name}」指标：</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div>
              <label className="text-xs text-slate-500 block mb-1">转化率 (%)</label>
              <input
                type="number"
                value={selectedStage.metrics?.conversionRate ?? ''}
                onChange={(e) => updateMetric('conversionRate', e.target.value)}
                className="w-full text-sm px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">流失率 (%)</label>
              <input
                type="number"
                value={selectedStage.metrics?.dropOffRate ?? ''}
                onChange={(e) => updateMetric('dropOffRate', e.target.value)}
                className="w-full text-sm px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">耗时 (分钟)</label>
              <input
                type="number"
                value={selectedStage.metrics?.avgDurationMinutes ?? ''}
                onChange={(e) => updateMetric('avgDurationMinutes', e.target.value)}
                className="w-full text-sm px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">用户数</label>
              <input
                type="number"
                value={selectedStage.metrics?.userCount ?? ''}
                onChange={(e) => updateMetric('userCount', e.target.value)}
                className="w-full text-sm px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400"
              />
            </div>
          </div>
          <div className="text-xs text-slate-400">
            CSV 格式首行：阶段名称,转化率,流失率,耗时,用户数（中文/英文字段均可识别）
          </div>
        </div>
      )}
    </div>
  );
};
