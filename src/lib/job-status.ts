// ジョブの状態を管理するためのメモリストレージ
// 実際の実装ではRedis等を使用することを推奨

export interface JobStatus {
  status: 'pending' | 'processing' | 'completed' | 'completed_with_errors' | 'failed';
  progress: number;
  totalRecords: number;
  processedRecords: number;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
  failedBatches?: number;
  error?: string;
}

// グローバルなMapとして定義（サーバーサイドでのみ使用）
declare global {
  let jobStatus: Map<string, JobStatus> | undefined;
}

// ジョブステータスを取得または初期化
export function getJobStatus(): Map<string, JobStatus> {
  if (!global.jobStatus) {
    global.jobStatus = new Map<string, JobStatus>();
  }
  return global.jobStatus;
}

// ジョブステータスを設定
export function setJobStatus(jobId: string, status: JobStatus): void {
  const jobStatus = getJobStatus();
  jobStatus.set(jobId, status);
}

// ジョブステータスを取得
export function getJobStatusById(jobId: string): JobStatus | undefined {
  const jobStatus = getJobStatus();
  return jobStatus.get(jobId);
}

// ジョブステータスを削除
export function deleteJobStatus(jobId: string): void {
  const jobStatus = getJobStatus();
  jobStatus.delete(jobId);
}

