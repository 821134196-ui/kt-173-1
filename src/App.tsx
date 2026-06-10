import React, { useRef, useState } from 'react';
import { Edit3, Users, Layers } from 'lucide-react';
import { useJourneyStore } from './store';
import { JourneyCanvas } from './components/canvas';
import { EmotionCurve } from './components/emotion';
import { MetricsOverlay } from './components/metrics';
import { PersonaList } from './components/persona';
import { CommentPanel, VersionHistory } from './components/collaboration';
import { ActionItemList } from './components/actions';
import { ExportToolbar } from './components/export';
import { TemplateSelector } from './components/templates';

type SidebarTab = 'persona' | 'actions' | 'comments' | 'versions';

const App: React.FC = () => {
  const store = useJourneyStore();
  const journey = store.getCurrentJourney();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('persona');
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(journey?.name ?? '');

  if (!journey) {
    return <TemplateSelector />;
  }

  const saveName = () => {
    if (nameValue.trim()) {
      store.updateJourney(journey.id, { name: nameValue.trim() });
    } else {
      setNameValue(journey.name);
    }
    setEditingName(false);
  };

  const sidebarTabs: { key: SidebarTab; label: string; icon: React.ReactNode }[] = [
    { key: 'persona', label: '用户画像', icon: <Users size={14} /> },
    { key: 'actions', label: '行动项', icon: <Layers size={14} /> },
    { key: 'comments', label: '评论', icon: <Edit3 size={14} /> },
    { key: 'versions', label: '版本', icon: <Edit3 size={14} /> },
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
              J
            </div>
            {editingName ? (
              <div className="flex items-center gap-1">
                <input
                  autoFocus
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && saveName()}
                  onBlur={saveName}
                  className="text-lg font-semibold px-2 py-0.5 border border-indigo-300 rounded outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            ) : (
              <button onClick={() => { setNameValue(journey.name); setEditingName(true); }} className="text-left">
                <h1 className="text-lg font-semibold text-slate-800 hover:text-indigo-600 transition-colors inline-flex items-center gap-1">
                  {journey.name}
                  <Edit3 size={14} className="text-slate-400 opacity-0 group-hover:opacity-100" />
                </h1>
              </button>
            )}
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <PersonaList compact />
        </div>
        <div className="flex items-center gap-3">
          <ExportToolbar targetRef={canvasRef as React.RefObject<HTMLElement>} filename={journey.name} />
          <button
            onClick={() => store.setCurrentJourney('')}
            className="text-xs text-slate-500 hover:text-indigo-600 transition-colors"
          >
            切换模板
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Canvas area */}
        <div ref={canvasRef} className="flex-1 flex flex-col overflow-hidden">
          <JourneyCanvas journey={journey} channels={store.channels} canvasRef={canvasRef as any} />

          {/* Bottom panels */}
          <div className="border-t border-slate-200 bg-white p-4 space-y-4 overflow-y-auto">
            <EmotionCurve stages={journey.stages} personas={Object.values(store.personas)} width={Math.max(900, (journey.stages.length + 1) * 200)} />
            <MetricsOverlay stages={journey.stages} journeyId={journey.id} />
          </div>
        </div>

        {/* Right sidebar */}
        <aside className="w-80 border-l border-slate-200 bg-white flex flex-col">
          <div className="flex border-b border-slate-200">
            {sidebarTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSidebarTab(tab.key)}
                className={`flex-1 py-2.5 text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors ${
                  sidebarTab === tab.key
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {sidebarTab === 'persona' && <PersonaList />}
            {sidebarTab === 'actions' && <ActionItemList />}
            {sidebarTab === 'comments' && <CommentPanel journeyId={journey.id} />}
            {sidebarTab === 'versions' && <VersionHistory journeyId={journey.id} />}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default App;
