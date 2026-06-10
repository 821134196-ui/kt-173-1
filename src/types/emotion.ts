export type EmotionScore = {
  value: -3 | -2 | -1 | 0 | 1 | 2 | 3;
  note?: string;
  isPeak?: boolean;
  isEnd?: boolean;
};

export interface EmotionPoint {
  stageId: string;
  stageName: string;
  score: EmotionScore;
  order: number;
}
