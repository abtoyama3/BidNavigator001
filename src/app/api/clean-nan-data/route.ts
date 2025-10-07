import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // "nan" 値を含むレコードを削除
    const { data: deletedRecords, error: deleteError } = await supabase
      .from('taxonomy_data')
      .delete()
      .or('keyword_value.eq.nan,not_keyword_value.eq.nan')
      .select();

    if (deleteError) {
      throw deleteError;
    }

    // 削除されたレコード数を確認
    const deletedCount = deletedRecords?.length || 0;

    return NextResponse.json({
      success: true,
      message: `Successfully cleaned ${deletedCount} records with "nan" values`,
      deletedCount,
      deletedRecords: deletedRecords?.slice(0, 5) // 最初の5件のみ表示
    });

  } catch (error) {
    console.error('Clean nan data error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to clean nan data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

