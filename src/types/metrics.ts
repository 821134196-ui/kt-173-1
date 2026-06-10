export interface StageMetrics {
  conversionRate?: number;
  dropOffRate?: number;
  avgDurationMinutes?: number;
  userCount?: number;
  custom?: Record<string, number | string>;
}

export interface MetricsDataPoint {
  stageId: string;
  stageName: string;
  metrics: StageMetrics;
}
