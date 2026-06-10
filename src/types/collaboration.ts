export type CommentId = string;
export type VersionId = string;

export interface Comment {
  id: CommentId;
  author: string;
  content: string;
  createdAt: number;
  resolved?: boolean;
  targetType: 'stage' | 'journey' | 'painpoint' | 'opportunity';
  targetId: string;
}

export interface JourneyVersion {
  id: VersionId;
  version: number;
  label?: string;
  snapshot: string;
  createdAt: number;
  createdBy: string;
  changeSummary?: string;
}
