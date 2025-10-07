import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// ジョブの状態を管理するためのメモリストレージ（実際の実装ではRedis等を使用）
const jobStatus = new Map<string, {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  totalRecords: number;
  processedRecords: number;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
}>();

// ジョブの進捗状況を取得
export async function GET(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const { jobId } = params;
    
    // 認証チェック
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.ADMIN_SECRET_KEY}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // メモリからジョブの状態を取得
    const job = jobStatus.get(jobId);
    
    if (!job) {
      // データベースからも確認
      if (supabase) {
        const { data: dbJob, error } = await supabase
          .from('algolia_indexing_jobs')
          .select('*')
          .eq('job_id', jobId)
          .single();

        if (error || !dbJob) {
          return NextResponse.json({ error: 'Job not found' }, { status: 404 });
        }

        // データベースの情報を返す
        return NextResponse.json({
          success: true,
          jobId,
          status: dbJob.status,
          progress: dbJob.progress || 0,
          totalRecords: dbJob.total_records,
          processedRecords: dbJob.processed_records || 0,
          startedAt: dbJob.started_at,
          completedAt: dbJob.completed_at,
          errorMessage: dbJob.error_message
        });
      }

      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // データベースの状態も更新
    if (supabase) {
      await supabase
        .from('algolia_indexing_jobs')
        .update({
          status: job.status,
          progress: job.progress,
          processed_records: job.processedRecords,
          completed_at: job.completedAt,
          error_message: job.errorMessage
        })
        .eq('job_id', jobId);
    }

    return NextResponse.json({
      success: true,
      jobId,
      status: job.status,
      progress: job.progress,
      totalRecords: job.totalRecords,
      processedRecords: job.processedRecords,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
      errorMessage: job.errorMessage
    });

  } catch (error) {
    console.error('Job status fetch error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch job status',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
