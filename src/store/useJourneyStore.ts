import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  JourneyMap,
  JourneyStage,
  StageId,
  PainPoint,
  Opportunity,
  UserBehavior,
  StageCategory,
  EmotionScore,
  StageMetrics,
} from '../types/journey';
import type { Channel, ChannelId } from '../types/channel';
import { DEFAULT_CHANNELS } from '../types/channel';
import type { Persona, PersonaId } from '../types/persona';
import type { Comment, CommentId, JourneyVersion } from '../types/collaboration';
import type { ActionItem, ActionItemId } from '../types/action';

export interface JourneyStore {
  journeys: Record<string, JourneyMap>;
  currentJourneyId: string | null;
  channels: Channel[];
  personas: Record<PersonaId, Persona>;
  comments: Record<CommentId, Comment>;
  versions: Record<string, JourneyVersion[]>;
  actionItems: Record<ActionItemId, ActionItem>;
  activePersonaIds: PersonaId[];
  selectedStageId: StageId | null;

  getCurrentJourney: () => JourneyMap | null;
  setCurrentJourney: (id: string) => void;
  createJourney: (name: string, template?: JourneyMap) => string;
  updateJourney: (id: string, patch: Partial<JourneyMap>) => void;
  deleteJourney: (id: string) => void;

  addStage: (journeyId: string, stage: Partial<JourneyStage> & { name: string; category: StageCategory }) => StageId;
  updateStage: (journeyId: string, stageId: StageId, patch: Partial<JourneyStage>) => void;
  deleteStage: (journeyId: string, stageId: StageId) => void;
  reorderStages: (journeyId: string, stageIds: StageId[]) => void;
  selectStage: (stageId: StageId | null) => void;

  addBehavior: (journeyId: string, stageId: StageId, description: string, channelIds: ChannelId[]) => string;
  updateBehavior: (journeyId: string, stageId: StageId, behaviorId: string, patch: Partial<UserBehavior>) => void;
  deleteBehavior: (journeyId: string, stageId: StageId, behaviorId: string) => void;

  addPainPoint: (journeyId: string, stageId: StageId, description: string, severity: PainPoint['severity']) => string;
  updatePainPoint: (journeyId: string, stageId: StageId, painId: string, patch: Partial<PainPoint>) => void;
  deletePainPoint: (journeyId: string, stageId: StageId, painId: string) => void;

  addOpportunity: (journeyId: string, stageId: StageId, description: string, impact: Opportunity['impact']) => string;
  updateOpportunity: (journeyId: string, stageId: StageId, oppId: string, patch: Partial<Opportunity>) => void;
  deleteOpportunity: (journeyId: string, stageId: StageId, oppId: string) => void;

  setEmotionScore: (journeyId: string, stageId: StageId, score: EmotionScore) => void;
  setStageMetrics: (journeyId: string, stageId: StageId, metrics: StageMetrics) => void;
  importMetricsCSV: (journeyId: string, csvText: string) => void;

  addChannel: (channel: Omit<Channel, 'id'>) => ChannelId;
  updateChannel: (channelId: ChannelId, patch: Partial<Channel>) => void;
  deleteChannel: (channelId: ChannelId) => void;

  addPersona: (persona: Omit<Persona, 'id'>) => PersonaId;
  updatePersona: (personaId: PersonaId, patch: Partial<Persona>) => void;
  deletePersona: (personaId: PersonaId) => void;
  toggleActivePersona: (personaId: PersonaId) => void;

  addComment: (targetType: Comment['targetType'], targetId: string, author: string, content: string) => CommentId;
  resolveComment: (commentId: CommentId) => void;

  createVersion: (journeyId: string, label?: string, changeSummary?: string) => string;
  restoreVersion: (journeyId: string, versionId: string) => void;

  createActionItem: (data: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>) => ActionItemId;
  updateActionItem: (id: ActionItemId, patch: Partial<ActionItem>) => void;
  deleteActionItem: (id: ActionItemId) => void;
  opportunityToAction: (journeyId: string, stageId: StageId, opportunityId: string, assignee?: string) => ActionItemId;
}

const createInitialState = (): Partial<JourneyStore> => ({
  journeys: {},
  currentJourneyId: null,
  channels: [...DEFAULT_CHANNELS],
  personas: {},
  comments: {},
  versions: {},
  actionItems: {},
  activePersonaIds: [],
  selectedStageId: null,
});

export const useJourneyStore = create<JourneyStore>((set, get) => ({
  ...(createInitialState() as JourneyStore),

  getCurrentJourney: () => {
    const { journeys, currentJourneyId } = get();
    return currentJourneyId ? journeys[currentJourneyId] ?? null : null;
  },

  setCurrentJourney: (id) => set({ currentJourneyId: id }),

  createJourney: (name, template) => {
    const id = uuidv4();
    const now = Date.now();
    const stages = template?.stages.map((s) => ({ ...s, id: uuidv4() })) ?? [];
    const newJourney: JourneyMap = {
      id,
      name,
      personaIds: template?.personaIds ?? [],
      stages,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      journeys: { ...state.journeys, [id]: newJourney },
      currentJourneyId: id,
    }));
    return id;
  },

  updateJourney: (id, patch) =>
    set((state) => {
      const j = state.journeys[id];
      if (!j) return {};
      return {
        journeys: { ...state.journeys, [id]: { ...j, ...patch, updatedAt: Date.now() } },
      };
    }),

  deleteJourney: (id) =>
    set((state) => {
      const { [id]: _removed, ...rest } = state.journeys;
      return {
        journeys: rest,
        currentJourneyId: state.currentJourneyId === id ? null : state.currentJourneyId,
      };
    }),

  addStage: (journeyId, stage) => {
    const id = uuidv4();
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const order = stage.order ?? j.stages.length;
      const newStage: JourneyStage = {
        id,
        name: stage.name,
        category: stage.category,
        order,
        description: stage.description,
        behaviors: [],
        painPoints: [],
        opportunities: [],
        emotion: { value: 0 },
        commentIds: [],
        metrics: stage.metrics,
      };
      const stages = [...j.stages, newStage].sort((a, b) => a.order - b.order);
      return {
        journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } },
      };
    });
    return id;
  },

  updateStage: (journeyId, stageId, patch) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) => (s.id === stageId ? { ...s, ...patch } : s));
      return {
        journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } },
      };
    }),

  deleteStage: (journeyId, stageId) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.filter((s) => s.id !== stageId).map((s, i) => ({ ...s, order: i }));
      return {
        journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } },
        selectedStageId: state.selectedStageId === stageId ? null : state.selectedStageId,
      };
    }),

  reorderStages: (journeyId, stageIds) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = stageIds.map((id, i) => {
        const s = j.stages.find((x) => x.id === id);
        return s ? { ...s, order: i } : null;
      }).filter((s): s is JourneyStage => s !== null);
      return {
        journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } },
      };
    }),

  selectStage: (stageId) => set({ selectedStageId: stageId }),

  addBehavior: (journeyId, stageId, description, channelIds) => {
    const id = uuidv4();
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId
          ? { ...s, behaviors: [...s.behaviors, { id, description, channelIds }] }
          : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    });
    return id;
  },

  updateBehavior: (journeyId, stageId, behaviorId, patch) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId
          ? { ...s, behaviors: s.behaviors.map((b) => (b.id === behaviorId ? { ...b, ...patch } : b)) }
          : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  deleteBehavior: (journeyId, stageId, behaviorId) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId ? { ...s, behaviors: s.behaviors.filter((b) => b.id !== behaviorId) } : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  addPainPoint: (journeyId, stageId, description, severity) => {
    const id = uuidv4();
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId ? { ...s, painPoints: [...s.painPoints, { id, description, severity }] } : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    });
    return id;
  },

  updatePainPoint: (journeyId, stageId, painId, patch) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId
          ? { ...s, painPoints: s.painPoints.map((p) => (p.id === painId ? { ...p, ...patch } : p)) }
          : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  deletePainPoint: (journeyId, stageId, painId) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId ? { ...s, painPoints: s.painPoints.filter((p) => p.id !== painId) } : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  addOpportunity: (journeyId, stageId, description, impact) => {
    const id = uuidv4();
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId ? { ...s, opportunities: [...s.opportunities, { id, description, impact }] } : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    });
    return id;
  },

  updateOpportunity: (journeyId, stageId, oppId, patch) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId
          ? { ...s, opportunities: s.opportunities.map((o) => (o.id === oppId ? { ...o, ...patch } : o)) }
          : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  deleteOpportunity: (journeyId, stageId, oppId) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) =>
        s.id === stageId ? { ...s, opportunities: s.opportunities.filter((o) => o.id !== oppId) } : s
      );
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  setEmotionScore: (journeyId, stageId, score) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) => (s.id === stageId ? { ...s, emotion: score } : s));
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  setStageMetrics: (journeyId, stageId, metrics) =>
    set((state) => {
      const j = state.journeys[journeyId];
      if (!j) return {};
      const stages = j.stages.map((s) => (s.id === stageId ? { ...s, metrics } : s));
      return { journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } } };
    }),

  importMetricsCSV: (journeyId, csvText) => {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) return;
    const headers = lines[0].split(',').map((h) => h.trim());
    const j = get().journeys[journeyId];
    if (!j) return;
    const stages = [...j.stages];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim());
      const stageIdx = stages.findIndex((s) => s.name === values[0]);
      if (stageIdx === -1) continue;
      const metrics: StageMetrics = { ...stages[stageIdx].metrics };
      headers.forEach((h, idx) => {
        const v = values[idx];
        if (!v) return;
        const num = Number(v);
        if (h.toLowerCase().includes('转化') || h.toLowerCase().includes('conversion')) {
          metrics.conversionRate = isNaN(num) ? undefined : num;
        } else if (h.toLowerCase().includes('流失') || h.toLowerCase().includes('drop')) {
          metrics.dropOffRate = isNaN(num) ? undefined : num;
        } else if (h.toLowerCase().includes('耗时') || h.toLowerCase().includes('duration')) {
          metrics.avgDurationMinutes = isNaN(num) ? undefined : num;
        } else if (h.toLowerCase().includes('用户') || h.toLowerCase().includes('user')) {
          metrics.userCount = isNaN(num) ? undefined : num;
        }
      });
      stages[stageIdx] = { ...stages[stageIdx], metrics };
    }
    set((state) => ({
      journeys: { ...state.journeys, [journeyId]: { ...j, stages, updatedAt: Date.now() } },
    }));
  },

  addChannel: (channel) => {
    const id = `ch-custom-${uuidv4().slice(0, 8)}`;
    set((state) => ({
      channels: [...state.channels, { ...channel, id, isCustom: true }],
    }));
    return id;
  },

  updateChannel: (channelId, patch) =>
    set((state) => ({
      channels: state.channels.map((c) => (c.id === channelId ? { ...c, ...patch } : c)),
    })),

  deleteChannel: (channelId) =>
    set((state) => ({
      channels: state.channels.filter((c) => c.id !== channelId),
    })),

  addPersona: (persona) => {
    const id = uuidv4();
    set((state) => ({
      personas: { ...state.personas, [id]: { ...persona, id } },
      activePersonaIds: [...state.activePersonaIds, id],
    }));
    return id;
  },

  updatePersona: (personaId, patch) =>
    set((state) => {
      const p = state.personas[personaId];
      if (!p) return {};
      return { personas: { ...state.personas, [personaId]: { ...p, ...patch } } };
    }),

  deletePersona: (personaId) =>
    set((state) => {
      const { [personaId]: _removed, ...rest } = state.personas;
      return {
        personas: rest,
        activePersonaIds: state.activePersonaIds.filter((id) => id !== personaId),
      };
    }),

  toggleActivePersona: (personaId) =>
    set((state) => ({
      activePersonaIds: state.activePersonaIds.includes(personaId)
        ? state.activePersonaIds.filter((id) => id !== personaId)
        : [...state.activePersonaIds, personaId],
    })),

  addComment: (targetType, targetId, author, content) => {
    const id = uuidv4();
    const now = Date.now();
    set((state) => ({
      comments: {
        ...state.comments,
        [id]: { id, targetType, targetId, author, content, createdAt: now, resolved: false },
      },
    }));
    return id;
  },

  resolveComment: (commentId) =>
    set((state) => {
      const c = state.comments[commentId];
      if (!c) return {};
      return { comments: { ...state.comments, [commentId]: { ...c, resolved: true } } };
    }),

  createVersion: (journeyId, label, changeSummary) => {
    const id = uuidv4();
    const j = get().journeys[journeyId];
    if (!j) return '';
    const versions = get().versions[journeyId] ?? [];
    const version: JourneyVersion = {
      id,
      version: versions.length + 1,
      label,
      snapshot: JSON.stringify(j),
      createdAt: Date.now(),
      createdBy: '当前用户',
      changeSummary,
    };
    set((state) => ({
      versions: { ...state.versions, [journeyId]: [...versions, version] },
    }));
    return id;
  },

  restoreVersion: (journeyId, versionId) => {
    const versions = get().versions[journeyId] ?? [];
    const v = versions.find((x) => x.id === versionId);
    if (!v) return;
    const restored = JSON.parse(v.snapshot) as JourneyMap;
    set((state) => ({
      journeys: { ...state.journeys, [journeyId]: { ...restored, updatedAt: Date.now() } },
    }));
  },

  createActionItem: (data) => {
    const id = uuidv4();
    const now = Date.now();
    set((state) => ({
      actionItems: { ...state.actionItems, [id]: { ...data, id, createdAt: now, updatedAt: now } },
    }));
    return id;
  },

  updateActionItem: (id, patch) =>
    set((state) => {
      const item = state.actionItems[id];
      if (!item) return {};
      return {
        actionItems: { ...state.actionItems, [id]: { ...item, ...patch, updatedAt: Date.now() } },
      };
    }),

  deleteActionItem: (id) =>
    set((state) => {
      const { [id]: _removed, ...rest } = state.actionItems;
      return { actionItems: rest };
    }),

  opportunityToAction: (journeyId, stageId, opportunityId, assignee) => {
    const j = get().journeys[journeyId];
    if (!j) return '';
    const stage = j.stages.find((s) => s.id === stageId);
    const opp = stage?.opportunities.find((o) => o.id === opportunityId);
    if (!opp) return '';
    const actionId = uuidv4();
    const now = Date.now();
    const item: ActionItem = {
      id: actionId,
      title: opp.description,
      description: `从机会点转化：${opp.description}`,
      status: 'todo',
      priority: opp.impact >= 4 ? 'high' : opp.impact === 3 ? 'medium' : 'low',
      assignee,
      linkedOpportunityId: opportunityId,
      linkedStageId: stageId,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => {
      const journey = state.journeys[journeyId];
      if (!journey) return {};
      const stages = journey.stages.map((s) =>
        s.id === stageId
          ? {
              ...s,
              opportunities: s.opportunities.map((o) =>
                o.id === opportunityId ? { ...o, linkedActionItemId: actionId } : o
              ),
            }
          : s
      );
      return {
        actionItems: { ...state.actionItems, [actionId]: item },
        journeys: { ...state.journeys, [journeyId]: { ...journey, stages } },
      };
    });
    return actionId;
  },
}));
