import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 1. アップロード履歴を確認
    const { data: uploadHistory, error: uploadError } = await supabase
      .from('taxonomy_uploads')
      .select('*')
      .order('uploaded_at', { ascending: false })
      .limit(10);

    if (uploadError) {
      console.error('Upload history error:', uploadError);
    }

    // 2. データベースの制限を確認
    const { data: limitData, error: limitError } = await supabase
      .from('taxonomy_data')
      .select('*', { count: 'exact', head: true });

    // 3. 最新のレコードの詳細を確認
    const { data: latestRecords, error: latestError } = await supabase
      .from('taxonomy_data')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    // 4. カテゴリ別の実際の分布を確認
    const { data: categoryData, error: categoryError } = await supabase
      .from('taxonomy_data')
      .select('category_name, created_at')
      .not('category_name', 'is', null)
      .order('created_at', { ascending: true });

    // 5. エラーレコードを確認
    const { data: errorRecords, error: errorRecordsError } = await supabase
      .from('taxonomy_data')
      .select('*')
      .or('keyword_value.eq.nan,not_keyword_value.eq.nan')
      .limit(10);

    // 6. データベースのメタデータを確認
    const { data: metaData, error: metaError } = await supabase
      .from('taxonomy_data')
      .select('id, created_at, updated_at')
      .order('created_at', { ascending: false })
      .limit(1);

    return NextResponse.json({
      success: true,
      uploadHistory: uploadHistory || [],
      databaseLimits: {
        totalRecords: limitData?.length || 0,
        count: limitData?.length || 0
      },
      latestRecords: latestRecords || [],
      categoryTimeline: categoryData?.map(item => ({
        category: item.category_name,
        created_at: item.created_at
      })) || [],
      errorRecords: errorRecords || [],
      metadata: metaData || [],
      errors: {
        upload: uploadError?.message,
        limit: limitError?.message,
        latest: latestError?.message,
        category: categoryError?.message,
        errorRecords: errorRecordsError?.message,
        meta: metaError?.message
      }
    });

  } catch (error) {
    console.error('Debug upload error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to debug upload',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

