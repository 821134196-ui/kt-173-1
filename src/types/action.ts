export type ActionItemId = string;
export type ActionStatus = 'todo' | 'in_progress' | 'done' | 'blocked';
export type ActionPriority = 'low' | 'medium' | 'high' | 'critical';

export interface ActionItem {
  id: ActionItemId;
  title: string;
  description?: string;
  assignee?: string;
  status: ActionStatus;
  priority: ActionPriority;
  dueDate?: number;
  linkedOpportunityId?: string;
  linkedStageId?: string;
  createdAt: number;
  updatedAt: number;
}
