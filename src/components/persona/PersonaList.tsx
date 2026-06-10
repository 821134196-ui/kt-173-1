import React, { useState } from 'react';
import { UserPlus, X, Check, Edit3 } from 'lucide-react';
import type { Persona } from '../../types/persona';
import { useJourneyStore } from '../../store';

interface PersonaListProps {
  compact?: boolean;
}

const COLORS = ['#6366f1', '#ec4899', '#22c55e', '#f59e0b', '#0ea5e9', '#ef4444', '#8b5cf6', '#14b8a6'];

export const PersonaList: React.FC<PersonaListProps> = ({ compact = false }) => {
  const store = useJourneyStore();
  const personas = Object.values(store.personas);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    age: '',
    occupation: '',
    description: '',
    goals: '',
    frustrations: '',
    color: COLORS[0],
  });

  const resetForm = () => {
    setForm({ name: '', age: '', occupation: '', description: '', goals: '', frustrations: '', color: COLORS[(personas.length + 1) % COLORS.length] });
  };

  const submit = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      store.updatePersona(editingId, {
        name: form.name.trim(),
        age: form.age.trim() || undefined,
        occupation: form.occupation.trim() || undefined,
        description: form.description.trim(),
        goals: form.goals.split('\n').map((s) => s.trim()).filter(Boolean),
        frustrations: form.frustrations.split('\n').map((s) => s.trim()).filter(Boolean),
        color: form.color,
      });
      setEditingId(null);
    } else {
      store.addPersona({
        name: form.name.trim(),
        age: form.age.trim() || undefined,
        occupation: form.occupation.trim() || undefined,
        description: form.description.trim(),
        goals: form.goals.split('\n').map((s) => s.trim()).filter(Boolean),
        frustrations: form.frustrations.split('\n').map((s) => s.trim()).filter(Boolean),
        color: form.color,
      });
    }
    resetForm();
    setShowAdd(false);
  };

  const startEdit = (p: Persona) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      age: p.age ?? '',
      occupation: p.occupation ?? '',
      description: p.description,
      goals: p.goals.join('\n'),
      frustrations: p.frustrations.join('\n'),
      color: p.color,
    });
    setShowAdd(true);
  };

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {personas.map((p) => {
          const active = store.activePersonaIds.includes(p.id);
          return (
            <button
              key={p.id}
              onClick={() => store.toggleActivePersona(p.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                active ? 'text-white shadow-sm' : 'text-slate-600 bg-slate-100 hover:bg-slate-200'
              }`}
              style={active ? { backgroundColor: p.color } : {}}
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                style={{ backgroundColor: active ? 'rgba(255,255,255,0.25)' : p.color, color: 'white' }}
              >
                {p.name.charAt(0)}
              </span>
              {p.name}
            </button>
          );
        })}
        <button
          onClick={() => { resetForm(); setEditingId(null); setShowAdd(true); }}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs text-slate-500 border border-dashed border-slate-300 hover:border-indigo-400 hover:text-indigo-500 transition-colors"
        >
          <UserPlus size={12} /> 添加
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {personas.map((p) => {
        const active = store.activePersonaIds.includes(p.id);
        return (
          <div
            key={p.id}
            className={`p-3 rounded-lg border transition-all ${
              active ? 'border-2 shadow-sm' : 'border-slate-200 hover:border-slate-300'
            }`}
            style={active ? { borderColor: p.color } : {}}
          >
            <div className="flex items-start justify-between">
              <button
                onClick={() => store.toggleActivePersona(p.id)}
                className="flex items-center gap-2 text-left"
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: p.color }}
                >
                  {p.name.charAt(0)}
                </span>
                <div>
                  <div className="text-sm font-semibold text-slate-800">{p.name}</div>
                  {(p.age || p.occupation) && (
                    <div className="text-xs text-slate-500">
                      {[p.age, p.occupation].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </div>
              </button>
              <div className="flex items-center gap-1">
                <button onClick={() => startEdit(p)} className="p-1 text-slate-400 hover:text-indigo-500">
                  <Edit3 size={14} />
                </button>
                <button onClick={() => store.deletePersona(p.id)} className="p-1 text-slate-400 hover:text-red-500">
                  <X size={14} />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600 mt-2">{p.description}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {p.goals.length > 0 && (
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">目标</div>
                  <ul className="text-xs text-emerald-700">
                    {p.goals.slice(0, 2).map((g, i) => <li key={i}>• {g}</li>)}
                  </ul>
                </div>
              )}
              {p.frustrations.length > 0 && (
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">痛点</div>
                  <ul className="text-xs text-red-700">
                    {p.frustrations.slice(0, 2).map((g, i) => <li key={i}>• {g}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {showAdd ? (
        <div className="p-3 rounded-lg border border-indigo-200 bg-indigo-50/30 space-y-2">
          <div className="text-xs font-medium text-indigo-700">{editingId ? '编辑' : '新增'}用户画像</div>
          <div className="grid grid-cols-3 gap-2">
            <input placeholder="姓名" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="col-span-1 text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400" />
            <input placeholder="年龄段" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="col-span-1 text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400" />
            <input placeholder="职业" value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })}
              className="col-span-1 text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400" />
          </div>
          <textarea placeholder="简要描述" rows={1} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400" />
          <textarea placeholder="目标（每行一个）" rows={2} value={form.goals}
            onChange={(e) => setForm({ ...form, goals: e.target.value })}
            className="w-full text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400" />
          <textarea placeholder="痛点（每行一个）" rows={2} value={form.frustrations}
            onChange={(e) => setForm({ ...form, frustrations: e.target.value })}
            className="w-full text-xs px-2 py-1 border border-slate-200 rounded outline-none focus:border-indigo-400" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">颜色:</span>
            {COLORS.map((c) => (
              <button key={c} onClick={() => setForm({ ...form, color: c })}
                className={`w-5 h-5 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-1 ring-slate-400' : ''}`}
                style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={submit} className="flex-1 text-xs py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700">
              <Check size={12} className="inline" /> {editingId ? '保存' : '添加'}
            </button>
            <button onClick={() => { setShowAdd(false); setEditingId(null); resetForm(); }}
              className="flex-1 text-xs py-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300">
              取消
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => { resetForm(); setEditingId(null); setShowAdd(true); }}
          className="w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-xs text-slate-500 hover:border-indigo-400 hover:text-indigo-500 transition-colors flex items-center justify-center gap-1"
        >
          <UserPlus size={14} /> 添加用户画像
        </button>
      )}
    </div>
  );
};
