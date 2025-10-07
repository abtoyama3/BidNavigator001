import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    console.log('user_keywordsテーブル作成開始（シンプル版）...');

    // まずテーブルが存在するかチェック
    const { data: tables, error: tableListError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'user_keywords');

    if (tableListError) {
      console.error('テーブル一覧取得エラー:', tableListError);
      return NextResponse.json({
        success: false,
        error: 'テーブル一覧の取得に失敗しました',
        details: tableListError.message
      }, { status: 500 });
    }

    if (tables && tables.length > 0) {
      console.log('user_keywordsテーブルは既に存在します');
      return NextResponse.json({
        success: true,
        message: 'user_keywordsテーブルは既に存在します',
        tableExists: true
      });
    }

    // テーブルが存在しない場合は、手動でSupabaseダッシュボードで作成する必要があります
    console.log('user_keywordsテーブルが存在しません。手動で作成してください。');

    return NextResponse.json({
      success: false,
      error: 'user_keywordsテーブルが存在しません',
      message: 'Supabaseダッシュボードで以下のSQLを実行してください',
      sql: `
        CREATE TABLE public.user_keywords (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id TEXT NOT NULL,
          keywords TEXT[] DEFAULT '{}',
          not_keywords TEXT[] DEFAULT '{}',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX idx_user_keywords_user_id ON public.user_keywords(user_id);
        CREATE INDEX idx_user_keywords_created_at ON public.user_keywords(created_at);
        
        ALTER TABLE public.user_keywords ENABLE ROW LEVEL SECURITY;
        
        CREATE POLICY "Enable all access for user_keywords" ON public.user_keywords
          FOR ALL USING (true);
      `
    });

  } catch (error) {
    console.error('テーブル作成チェック中にエラーが発生しました:', error);
    return NextResponse.json({
      success: false,
      error: 'テーブル作成チェック中にエラーが発生しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

