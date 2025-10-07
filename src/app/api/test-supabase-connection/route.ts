import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          error: 'Supabase not initialized'
        },
        { status: 500 }
      );
    }

    // 既存のテーブル一覧を取得
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (tablesError) {
      console.error('テーブル一覧取得エラー:', tablesError);
      return NextResponse.json(
        {
          success: false,
          error: 'テーブル一覧の取得に失敗しました',
          details: tablesError.message
        },
        { status: 500 }
      );
    }

    // profilesテーブルが存在するかテスト
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);

    return NextResponse.json({
      success: true,
      tables: tables?.map(t => t.table_name) || [],
      profilesTableExists: !profilesError,
      profilesError: profilesError?.message || null
    });

  } catch (error) {
    console.error('Supabase接続テストエラー:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Supabase接続テストに失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
