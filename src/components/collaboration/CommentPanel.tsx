import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle } from 'lucide-react';
import { useJourneyStore } from '../../store';

interface CommentPanelProps {
  journeyId: string;
}

function formatTime(ts: number) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

export const CommentPanel: React.FC<CommentPanelProps> = ({ journeyId }) => {
  const store = useJourneyStore();
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [filter, setFilter] = useState<'all' | 'unresolved'>('all');

  const comments = Object.values(store.comments)
    .filter((c) => c.targetType === 'journey' && c.targetId === journeyId)
    .filter((c) => (filter === 'unresolved' ? !c.resolved : true))
    .sort((a, b) => b.createdAt - a.createdAt);

  const submit = () => {
    if (!author.trim() || !content.trim()) return;
    store.addComment('journey', journeyId, author.trim(), content.trim());
    setContent('');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-700">评论协作</h3>
          <span className="text-xs text-slate-400">({comments.length})</span>
        </div>
        <div className="flex gap-1 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 rounded ${filter === 'all' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-slate-100'}`}
          >全部</button>
          <button
            onClick={() => setFilter('unresolved')}
            className={`px-2 py-0.5 rounded ${filter === 'unresolved' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-slate-100'}`}
          >未解决</button>
        </div>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto journey-canvas-scroll">
        {comments.length === 0 && (
          <div className="text-xs text-slate-400 text-center py-6 italic">暂无评论，来一条？</div>
        )}
        {comments.map((c) => (
          <div
            key={c.id}
            className={`p-2.5 rounded-lg border text-xs ${
              c.resolved ? 'bg-slate-50 border-slate-200 opacity-70' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-700">{c.author}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-400">{formatTime(c.createdAt)}</span>
                {c.resolved && (
                  <span className="inline-flex items-center gap-0.5 text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                    <CheckCircle size={10} /> 已解决
                  </span>
                )}
              </div>
              {!c.resolved && (
                <button
                  onClick={() => store.resolveComment(c.id)}
                  className="text-[10px] text-emerald-600 hover:text-emerald-700"
                >
                  标记解决
                </button>
              )}
            </div>
            <p className="text-slate-600 leading-relaxed">{c.content}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-100">
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="你的名字"
          className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-400"
        />
        <div className="flex gap-2">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="写下你的想法..."
            className="flex-1 text-xs px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-400"
          />
          <button
            onClick={submit}
            className="px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-1"
          >
            <Send size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};
