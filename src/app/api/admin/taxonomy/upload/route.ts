import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getJobStatus, setJobStatus, JobStatus } from '@/lib/job-status';

// CSVファイルの解析とデータベース形式への変換
function parseCSVToTaxonomyData(csvContent: string) {
  const lines = csvContent.split('\n').filter(line => line.trim());
  if (lines.length <= 1) return [];

  // ヘッダー行も引用符を考慮して解析
  const headerLine = lines[0];
  const headers = [];
  let current = '';
  let inQuotes = false;
  
  for (let j = 0; j < headerLine.length; j++) {
    const char = headerLine[j];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      headers.push(current.trim().replace(/"/g, ''));
      current = '';
    } else {
      current += char;
    }
  }
  headers.push(current.trim().replace(/"/g, ''));
  
  // デバッグ用ログ
  console.log('解析されたヘッダー:', headers);
  
  const records = [];

  // 列インデックスを取得
  const colD = headers.findIndex((h) => /大分類/.test(h));
  const colG = headers.findIndex((h) => /業種/.test(h));
  const colB = headers.findIndex((h) => /分野/.test(h));
  
  console.log('列インデックス - 大分類:', colD, '業種:', colG, '分野:', colB);
  
  // キーワード列を特定（D列または「キーワード」という名前の列）
  let colKw = headers.findIndex((h) => /キーワード/.test(h));
  if (colKw === -1) {
    colKw = 3; // デフォルトでD列
  }
  
  // NOTキーワード列を特定（E列または「NOT」という名前の列）
  let colNotKw = headers.findIndex((h) => /NOT/.test(h));
  if (colNotKw === -1) {
    colNotKw = 4; // デフォルトでE列
  }
  
  console.log('列インデックス - キーワード:', colKw, 'NOT:', colNotKw);
  
  if (colD === -1 || colG === -1 || colB === -1) {
    throw new Error('『大分類』『業種』『分野』列が必要です');
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const cells = [];
    let current = '';
    let inQuotes = false;
    
    // 引用符を考慮したCSV解析
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        cells.push(current.trim().replace(/"/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    cells.push(current.trim().replace(/"/g, ''));
    
    const D = (cells[colD] || "").trim();
    const G = (cells[colG] || "").trim();
    const B = (cells[colB] || "").trim();
    
    if (!D || !G || !B) continue;

    // キーワードの処理（複数の区切り文字に対応）
    const keywordsRaw = (cells[colKw] || "").trim();
    if (keywordsRaw) {
      // セミコロン、カンマ、スラッシュ、全角カンマ、空白で分割
      const keywordList = keywordsRaw.split(/[;、,\s\/]+/).map((x) => x.trim()).filter(Boolean);
      keywordList.forEach((kw) => {
        records.push({
          category_type: 'keyword',
          category_name: D,
          subcategory_name: G,
          field_name: B,
          keyword_value: kw,
          not_keyword_value: null
        });
      });
    }

    // NOTキーワードの処理（複数の区切り文字に対応）
    const notKeywordsRaw = (cells[colNotKw] || "").trim();
    if (notKeywordsRaw) {
      // セミコロン、カンマ、スラッシュ、全角カンマ、空白で分割
      const notKeywordList = notKeywordsRaw.split(/[;、,\s\/]+/).map((x) => x.trim()).filter(Boolean);
      notKeywordList.forEach((kw) => {
        records.push({
          category_type: 'not_keyword',
          category_name: D,
          subcategory_name: G,
          field_name: B,
          keyword_value: null,
          not_keyword_value: kw
        });
      });
    }
  }

  return records;
}

// バッチ処理でデータベースに保存
async function saveToDatabase(records: any[], jobId: string) {
  console.log(`Starting saveToDatabase for job ${jobId} with ${records.length} records`);
  
  if (!supabase) {
    throw new Error('Supabase not initialized');
  }

  let processedRecords = 0;
  const batchSize = 50; // バッチサイズを小さくして安全性を向上

  try {
    // ジョブの状態を更新
    setJobStatus(jobId, {
      status: 'processing',
      progress: 0,
      totalRecords: records.length,
      processedRecords: 0,
      startedAt: new Date().toISOString()
    });
    
    console.log(`Job ${jobId} status set to processing`);

    // 既存データをクリア（カテゴリ別に削除）
    console.log(`Clearing existing data for job ${jobId}`);
    
    // 新しいデータのカテゴリを取得
    const newCategories = [...new Set(records.map(r => r.category_name))];
    console.log(`New categories to process: ${newCategories.join(', ')}`);
    
    // 既存のカテゴリデータを削除
    for (const category of newCategories) {
      const { error: deleteError } = await supabase
        .from('taxonomy_data')
        .delete()
        .eq('category_name', category);
      
      if (deleteError) {
        console.error(`Error deleting category ${category}:`, deleteError);
        throw deleteError;
      }
      console.log(`Deleted existing data for category: ${category}`);
    }
    
    console.log(`Existing data cleared for job ${jobId}`);

    // バッチ処理でレコードを保存
    console.log(`Starting batch processing for job ${jobId}`);
    const failedBatches: number[] = [];
    
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize);
      let retryCount = 0;
      const maxRetries = 3;
      let batchSuccess = false;
      
      while (retryCount < maxRetries && !batchSuccess) {
        try {
          console.log(`Processing batch ${i}-${i + batchSize} for job ${jobId} (attempt ${retryCount + 1})`);
          const { error } = await supabase
            .from('taxonomy_data')
            .insert(batch);

          if (error) {
            console.error(`Batch ${i}-${i + batchSize} error for job ${jobId} (attempt ${retryCount + 1}):`, error);
            
            if (retryCount < maxRetries - 1) {
              console.log(`Retrying batch ${i}-${i + batchSize} in 2 seconds...`);
              await new Promise(resolve => setTimeout(resolve, 2000));
              retryCount++;
              continue;
            } else {
              failedBatches.push(i);
              console.error(`Batch ${i}-${i + batchSize} failed after ${maxRetries} attempts`);
              break;
            }
          }

          processedRecords += batch.length;
          batchSuccess = true;
          console.log(`Batch ${i}-${i + batchSize} completed for job ${jobId}, total processed: ${processedRecords}`);
          
          // 進捗を更新
          const progress = Math.round((processedRecords / records.length) * 100);
          setJobStatus(jobId, {
            status: 'processing',
            progress,
            totalRecords: records.length,
            processedRecords,
            startedAt: new Date().toISOString(),
            failedBatches: failedBatches.length
          });

          // データベースの進捗も更新
          await supabase
            .from('taxonomy_uploads')
            .update({
              processed_records: processedRecords,
              progress: progress,
              status: 'processing',
              failed_batches: failedBatches.length
            })
            .eq('id', jobId);

          // バッチ間の待機時間を増やす
          await new Promise(resolve => setTimeout(resolve, 200));
          
        } catch (batchError) {
          console.error(`Batch ${i}-${i + batchSize} failed (attempt ${retryCount + 1}):`, batchError);
          
          if (retryCount < maxRetries - 1) {
            console.log(`Retrying batch ${i}-${i + batchSize} in 2 seconds...`);
            await new Promise(resolve => setTimeout(resolve, 2000));
            retryCount++;
          } else {
            failedBatches.push(i);
            console.error(`Batch ${i}-${i + batchSize} failed after ${maxRetries} attempts`);
            break;
          }
        }
      }
    }
    
    // 失敗したバッチがある場合の処理
    if (failedBatches.length > 0) {
      console.warn(`Job ${jobId} completed with ${failedBatches.length} failed batches:`, failedBatches);
      setJobStatus(jobId, {
        status: 'completed_with_errors',
        progress: 100,
        totalRecords: records.length,
        processedRecords,
        startedAt: new Date().toISOString(),
        failedBatches: failedBatches.length,
        error: `${failedBatches.length} batches failed to process`
      });
    }

    // 完了状態を更新
    if (failedBatches.length === 0) {
      console.log(`Job ${jobId} completed successfully, processed ${processedRecords} records`);
      setJobStatus(jobId, {
        status: 'completed',
        progress: 100,
        totalRecords: records.length,
        processedRecords,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString()
      });
    }

    // データベースの完了状態も更新
    const finalStatus = failedBatches.length === 0 ? 'completed' : 'completed_with_errors';
    await supabase
      .from('taxonomy_uploads')
      .update({
        processed_records: processedRecords,
        progress: 100,
        status: finalStatus,
        completed_at: new Date().toISOString(),
        failed_batches: failedBatches.length
      })
      .eq('id', jobId);

    return { success: true, processedRecords };
  } catch (error) {
    // エラー状態を更新
    console.error(`Job ${jobId} failed:`, error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    setJobStatus(jobId, {
      status: 'failed',
      progress: Math.round((processedRecords / records.length) * 100),
      totalRecords: records.length,
      processedRecords,
      startedAt: new Date().toISOString(),
      errorMessage,
      error: errorMessage
    });

    // データベースのエラー状態も更新
    await supabase
      .from('taxonomy_uploads')
      .update({
        status: 'failed',
        error_message: errorMessage,
        processed_records: processedRecords,
        progress: Math.round((processedRecords / records.length) * 100)
      })
      .eq('id', jobId);

    throw error;
  }
}

// 分類データアップロードの開始
export async function POST(request: NextRequest) {
  try {
    // 認証チェック（一時的に無効化）
    // const authHeader = request.headers.get('authorization');
    // if (authHeader !== `Bearer ${process.env.ADMIN_SECRET_KEY}`) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // ファイルタイプの検証を緩和
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return NextResponse.json({ error: 'Only CSV files are allowed' }, { status: 400 });
    }

    // ファイル内容を読み取り
    const csvContent = await file.text();
    
    // CSVを解析してデータベース形式に変換
    const records = parseCSVToTaxonomyData(csvContent);
    
    if (records.length === 0) {
      return NextResponse.json({ error: 'No valid records found in CSV' }, { status: 400 });
    }

    // ジョブIDを生成（UUID形式）
    const jobId = crypto.randomUUID();

    // ジョブの初期状態を設定
    setJobStatus(jobId, {
      status: 'pending',
      progress: 0,
      totalRecords: records.length,
      processedRecords: 0,
      startedAt: new Date().toISOString()
    });

    // 既存のジョブをすべて削除してから新しいジョブを保存
    if (supabase) {
      // 既存のジョブをすべて削除
      await supabase
        .from('taxonomy_uploads')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
      
      // 新しいジョブを保存
      await supabase
        .from('taxonomy_uploads')
        .insert({
          id: jobId,
          file_name: file.name,
          file_size: file.size,
          total_records: records.length,
          status: 'pending',
          uploaded_at: new Date().toISOString()
        });
    }

    // バックグラウンドでデータベース保存処理を開始
    saveToDatabase(records, jobId).catch(error => {
      console.error('Background save failed:', error);
      // エラー状態を更新
      setJobStatus(jobId, {
        status: 'failed',
        progress: 0,
        totalRecords: records.length,
        processedRecords: 0,
        startedAt: new Date().toISOString(),
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });
    });

    return NextResponse.json({
      success: true,
      jobId,
      totalRecords: records.length,
      message: 'Taxonomy upload process started'
    });

  } catch (error) {
    console.error('Taxonomy upload error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to start upload process',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// ジョブ一覧取得
export async function GET(request: NextRequest) {
  try {
    // 認証チェック（一時的に無効化）
    // const authHeader = request.headers.get('authorization');
    // if (authHeader !== `Bearer ${process.env.ADMIN_SECRET_KEY}`) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: jobs, error } = await supabase
      .from('taxonomy_uploads')
      .select('*')
      .order('uploaded_at', { ascending: false })
      .limit(1);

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
