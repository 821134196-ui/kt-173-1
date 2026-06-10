import React, { useState } from 'react';
import { ClipboardList, Plus, X, Edit3, Check } from 'lucide-react';
import type { ActionStatus, ActionPriority } from '../../types/action';
import { useJourneyStore } from '../../store';

const STATUS_LABELS: Record<ActionStatus, { label: string; color: string }> = {
  todo: { label: '待办', color: 'bg-slate-100 text-slate-700' },
  in_progress: { label: '进行中', color: 'bg-blue-100 text-blue-700' },
  done: { label: '已完成', color: 'bg-emerald-100 text-emerald-700' },
  blocked: { label: '阻塞', color: 'bg-red-100 text-red-700' },
};

const PRIORITY_LABELS: Record<ActionPriority, { label: string; color: string }> = {
  low: { label: '低', color: 'text-slate-500' },
  medium: { label: '中', color: 'text-amber-600' },
  high: { label: '高', color: 'text-orange-600' },
  critical: { label: '紧急', color: 'text-red-600' },
};

export const ActionItemList: React.FC = () => {
  const store = useJourneyStore();
  const items = Object.values(store.actionItems).sort((a, b) => b.updatedAt - a.updatedAt);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ActionStatus | 'all'>('all');
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignee: '',
    status: 'todo' as ActionStatus,
    priority: 'medium' as ActionPriority,
  });

  const filtered = filter === 'all' ? items : items.filter((i) => i.status === filter);

  const resetForm = () => setForm({ title: '', description: '', assignee: '', status: 'todo', priority: 'medium' });

  const submit = () => {
    if (!form.title.trim()) return;
    if (editingId) {
      store.updateActionItem(editingId, { ...form, title: form.title.trim() });
      setEditingId(null);
    } else {
      store.createActionItem({ ...form, title: form.title.trim() });
    }
    resetForm();
    setShowAdd(false);
  };

  const startEdit = (id: string) => {
    const it = store.actionItems[id];
    if (!it) return;
    setEditingId(id);
    setForm({
      title: it.title,
      description: it.description ?? '',
      assignee: it.assignee ?? '',
      status: it.status,
      priority: it.priority,
    });
    setShowAdd(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardList size={16} className="text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-700">行动项</h3>
          <span className="text-xs text-slate-400">({items.length})</span>
        </div>
        <div className="flex items-center gap-1">
          {(['all', 'todo', 'in_progress', 'done', 'blocked'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-[10px] px-1.5 py-0.5 rounded ${
                filter === s ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {s === 'all' ? '全部' : STATUS_LABELS[s].label}
            </button>
          ))}
          <button
            onClick={() => { resetForm(); setEditingId(null); setShowAdd(true); }}
            className="ml-1 text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 inline-flex items-center gap-0.5"
          >
            <Plus size={12} />
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto journey-canvas-scroll">
        {filtered.length === 0 && (
          <div className="text-xs text-slate-400 text-center py-6 italic">
            {items.length === 0 ? '暂无行动项，可从机会点一键转化' : '此状态下暂无任务'}
          </div>
        )}
        {filtered.map((it) => {
          const stage = store.getCurrentJourney()?.stages.find((s) => s.id === it.linkedStageId);
          return (
            <div key={it.id} className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 group">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${STATUS_LABELS[it.status].color}`}>
                      {STATUS_LABELS[it.status].label}
                    </span>
                    <span className={`text-[10px] font-semibold ${PRIORITY_LABELS[it.priority].color}`}>
                      {PRIORITY_LABELS[it.priority].label}优先
                    </span>
                    {stage && (
                      <span className="text-[10px] text-slate-400">· {stage.name}</span>
                    )}
                  </div>
                  <div className={`text-sm mt-1 ${it.status === 'done' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                    {it.title}
                  </div>
                  {it.description && (
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{it.description}</div>
                  )}
                  {it.assignee && (
                    <div className="text-[10px] text-slate-400 mt-1">负责人: {it.assignee}</div>
                  )}
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => startEdit(it.id)} className="p-1 text-slate-400 hover:text-indigo-500">
                    <Edit3 size={12} />
                  </button>
                  <button onClick={() => store.deleteActionItem(it.id)} className="p-1 text-slate-400 hover:text-red-500">
                    <X size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-200 space-y-2">
          <div className="text-xs font-medium text-indigo-700">{editingId ? '编辑' : '新增'}行动项</div>
          <input placeholder="标题" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded outline-none focus:border-indigo-400" />
          <textarea placeholder="详细描述" rows={2} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded outline-none focus:border-indigo-400" />
          <div className="grid grid-cols-4 gap-2">
            <input placeholder="负责人" value={form.assignee}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
              className="col-span-2 text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ActionStatus })}
              className="text-xs px-1 border border-slate-200 rounded outline-none">
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as ActionPriority })}
              className="text-xs px-1 border border-slate-200 rounded outline-none">
              {Object.entries(PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={submit} className="flex-1 text-xs py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 inline-flex items-center justify-center gap-1">
              <Check size={12} /> {editingId ? '保存' : '添加'}
            </button>
            <button onClick={() => { setShowAdd(false); setEditingId(null); resetForm(); }}
              className="flex-1 text-xs py-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300">
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
