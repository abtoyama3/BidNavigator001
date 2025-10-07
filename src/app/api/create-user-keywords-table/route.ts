import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    console.log('user_keywordsテーブル作成開始...');

    // テーブル作成SQL
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS public.user_keywords (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id TEXT NOT NULL,
        keywords TEXT[] DEFAULT '{}',
        not_keywords TEXT[] DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;

    // インデックス作成SQL
    const createIndexSQL = `
      CREATE INDEX IF NOT EXISTS idx_user_keywords_user_id ON public.user_keywords(user_id);
      CREATE INDEX IF NOT EXISTS idx_user_keywords_created_at ON public.user_keywords(created_at);
    `;

    // RLS有効化SQL
    const enableRLSSQL = `
      ALTER TABLE public.user_keywords ENABLE ROW LEVEL SECURITY;
    `;

    // ポリシー作成SQL
    const createPolicySQL = `
      CREATE POLICY "Enable all access for user_keywords" ON public.user_keywords
        FOR ALL USING (true);
    `;

    // トリガー関数作成SQL
    const createTriggerFunctionSQL = `
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `;

    // トリガー作成SQL
    const createTriggerSQL = `
      CREATE TRIGGER update_user_keywords_updated_at 
        BEFORE UPDATE ON public.user_keywords 
        FOR EACH ROW 
        EXECUTE FUNCTION update_updated_at_column();
    `;

    // SQLを順次実行
    const { error: tableError } = await supabase.rpc('exec_sql', { sql: createTableSQL });
    if (tableError) {
      console.error('テーブル作成エラー:', tableError);
      return NextResponse.json({
        success: false,
        error: 'テーブル作成に失敗しました',
        details: tableError.message
      }, { status: 500 });
    }

    const { error: indexError } = await supabase.rpc('exec_sql', { sql: createIndexSQL });
    if (indexError) {
      console.error('インデックス作成エラー:', indexError);
    }

    const { error: rlsError } = await supabase.rpc('exec_sql', { sql: enableRLSSQL });
    if (rlsError) {
      console.error('RLS有効化エラー:', rlsError);
    }

    const { error: policyError } = await supabase.rpc('exec_sql', { sql: createPolicySQL });
    if (policyError) {
      console.error('ポリシー作成エラー:', policyError);
    }

    const { error: functionError } = await supabase.rpc('exec_sql', { sql: createTriggerFunctionSQL });
    if (functionError) {
      console.error('トリガー関数作成エラー:', functionError);
    }

    const { error: triggerError } = await supabase.rpc('exec_sql', { sql: createTriggerSQL });
    if (triggerError) {
      console.error('トリガー作成エラー:', triggerError);
    }

    console.log('user_keywordsテーブル作成完了');

    return NextResponse.json({
      success: true,
      message: 'user_keywordsテーブルが正常に作成されました',
      results: {
        table: !tableError,
        indexes: !indexError,
        rls: !rlsError,
        policy: !policyError,
        triggerFunction: !functionError,
        trigger: !triggerError
      }
    });

  } catch (error) {
    console.error('テーブル作成中にエラーが発生しました:', error);
    return NextResponse.json({
      success: false,
      error: 'テーブル作成中にエラーが発生しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

