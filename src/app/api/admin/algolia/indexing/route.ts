import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { adminClient } from '@/lib/algolia-config';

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

// CSVファイルの解析とAlgolia形式への変換
function parseCSVToAlgoliaFormat(csvContent: string) {
  const lines = csvContent.split('\n').filter(line => line.trim());
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const records = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    if (values.length !== headers.length) continue;

    const record: any = {
      objectID: `bid_${Date.now()}_${i}`, // 一意のID
    };

    // ヘッダーに基づいてレコードを構築
    headers.forEach((header, index) => {
      const value = values[index];
      
      // 日本語ヘッダーを英語フィールド名にマッピング
      switch (header) {
        case '案件名':
        case 'name':
          record.name = value;
          break;
        case '業務名':
        case 'work':
          record.work = value;
          break;
        case '所管':
        case 'dep':
          record.dep = value;
          break;
        case '内容':
        case 'cont':
          record.cont = value;
          break;
        case '入札期限':
        case 'biddate':
          record.biddate = value;
          break;
        case '都道府県':
        case 'prefe':
          record.prefe = value;
          break;
        case '発注機関':
        case 'gove':
          record.gove = value;
          break;
        case 'キーワード':
        case 'skey':
          record.skey = value ? value.split(/[,、]/).map(k => k.trim()).filter(Boolean) : [];
          break;
        case '詳細URL1':
        case 'link1':
          record.link1 = value;
          break;
        case '詳細URL2':
        case 'link2':
          record.link2 = value;
          break;
        case '都道府県・発注機関':
        case 'prf_gov':
          record.prf_gov = value;
          break;
        default:
          // その他のフィールドはそのまま追加
          record[header.toLowerCase().replace(/\s+/g, '_')] = value;
      }
    });

    // 必須フィールドのチェック
    if (record.name || record.work) {
      records.push(record);
    }
  }

  return records;
}

// バッチ処理でAlgoliaにインデックス
async function indexToAlgolia(records: any[], jobId: string) {
  // 環境変数の確認
  console.log('Algolia環境変数チェック:');
  console.log('ALGOLIA_APP_ID:', process.env.NEXT_PUBLIC_ALGOLIA_APP_ID ? '設定済み' : '未設定');
  console.log('ALGOLIA_ADMIN_KEY:', process.env.ALGOLIA_ADMIN_KEY ? '設定済み' : '未設定');
  console.log('ALGOLIA_INDEX:', process.env.NEXT_PUBLIC_ALGOLIA_INDEX ? '設定済み' : '未設定');
  
  if (!process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || !process.env.ALGOLIA_ADMIN_KEY || !process.env.NEXT_PUBLIC_ALGOLIA_INDEX) {
    throw new Error('Algolia環境変数が設定されていません');
  }
  
  const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
  const batchSize = 100; // バッチサイズ
  let processedRecords = 0;

  try {
    // ジョブの状態を更新
    jobStatus.set(jobId, {
      status: 'processing',
      progress: 0,
      totalRecords: records.length,
      processedRecords: 0,
      startedAt: new Date().toISOString()
    });

    // バッチ処理でレコードをインデックス
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize);
      
      try {
        console.log(`Processing batch ${i}-${i + batchSize} for job ${jobId}`);
        await index.saveObjects(batch);
        processedRecords += batch.length;
        
        // 進捗を更新
        const progress = Math.round((processedRecords / records.length) * 100);
        jobStatus.set(jobId, {
          ...jobStatus.get(jobId)!,
          progress,
          processedRecords
        });

        console.log(`Batch ${i}-${i + batchSize} completed. Progress: ${progress}% (${processedRecords}/${records.length})`);

        // 少し待機（API制限を避けるため）
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (batchError) {
        console.error(`Batch ${i}-${i + batchSize} failed:`, batchError);
        throw batchError;
      }
    }

    // 完了状態を更新
    jobStatus.set(jobId, {
      ...jobStatus.get(jobId)!,
      status: 'completed',
      progress: 100,
      completedAt: new Date().toISOString()
    });

    return { success: true, processedRecords };
  } catch (error) {
    // エラー状態を更新
    jobStatus.set(jobId, {
      ...jobStatus.get(jobId)!,
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : 'Unknown error'
    });

    throw error;
  }
}

// インデックス処理の開始
export async function POST(request: NextRequest) {
  try {
    // 認証チェック（管理者権限が必要）
    const authHeader = request.headers.get('authorization');
    const expectedAuth = `Bearer ${process.env.ADMIN_SECRET_KEY}`;
    
    console.log('認証チェック:');
    console.log('受信したAuthorization:', authHeader ? '設定済み' : '未設定');
    console.log('期待するAuthorization:', process.env.ADMIN_SECRET_KEY ? '設定済み' : '未設定');
    
    if (!authHeader || authHeader !== expectedAuth) {
      console.log('認証失敗:', { authHeader, expectedAuth });
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.type !== 'text/csv') {
      return NextResponse.json({ error: 'Only CSV files are allowed' }, { status: 400 });
    }

    // ファイル内容を読み取り
    const csvContent = await file.text();
    
    // CSVを解析してAlgolia形式に変換
    const records = parseCSVToAlgoliaFormat(csvContent);
    
    if (records.length === 0) {
      return NextResponse.json({ error: 'No valid records found in CSV' }, { status: 400 });
    }

    // ジョブIDを生成
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // ジョブの初期状態を設定
    jobStatus.set(jobId, {
      status: 'pending',
      progress: 0,
      totalRecords: records.length,
      processedRecords: 0,
      startedAt: new Date().toISOString()
    });

    // データベースにジョブ記録を保存
    if (supabase) {
      await supabase
        .from('algolia_indexing_jobs')
        .insert({
          job_id: jobId,
          file_name: file.name,
          file_size: file.size,
          total_records: records.length,
          status: 'pending',
          started_at: new Date().toISOString()
        });
    }

    // 同期でインデックス処理を開始（小さいデータセットの場合）
    if (records.length <= 1000) {
      try {
        console.log(`Starting synchronous indexing for job ${jobId} with ${records.length} records`);
        const result = await indexToAlgolia(records, jobId);
        
        return NextResponse.json({
          success: true,
          jobId,
          totalRecords: records.length,
          processedRecords: result.processedRecords,
          message: 'Indexing process completed'
        });
      } catch (error) {
        console.error('Synchronous indexing failed:', error);
        return NextResponse.json({
          success: false,
          error: 'Indexing process failed',
          details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
      }
    } else {
      // 大きいデータセットの場合はバックグラウンド処理
      console.log(`Starting background indexing for job ${jobId} with ${records.length} records`);
      indexToAlgolia(records, jobId).catch(error => {
        console.error('Background indexing failed:', error);
        // エラー状態を更新
        jobStatus.set(jobId, {
          ...jobStatus.get(jobId)!,
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error'
        });
      });

      return NextResponse.json({
        success: true,
        jobId,
        totalRecords: records.length,
        message: 'Indexing process started (background)'
      });
    }

  } catch (error) {
    console.error('Indexing error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to start indexing process',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// ジョブ一覧取得
export async function GET(request: NextRequest) {
  try {
    // 認証チェック
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.ADMIN_SECRET_KEY}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: jobs, error } = await supabase
      .from('algolia_indexing_jobs')
      .select('*')
      .order('started_at', { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      jobs
    });

  } catch (error) {
    console.error('Jobs fetch error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch jobs',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
