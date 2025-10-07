import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    console.log('テーブル修正チェック開始...');

    // 環境変数の確認
    const envCheck = {
      SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ? '設定済み' : '未設定',
      SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '設定済み' : '未設定',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? '設定済み' : '未設定'
    };

    console.log('環境変数チェック:', envCheck);

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({
        success: false,
        error: '環境変数が設定されていません',
        envCheck,
        message: '以下の手順でテーブルを修正してください：\n\n' +
          '1. Supabaseダッシュボードにログイン\n' +
          '2. SQL Editorを開く\n' +
          '3. scripts/fix-user-keywords-table.sqlの内容を実行\n\n' +
          'または、.env.localファイルを作成して環境変数を設定してください。'
      });
    }

    // Supabaseクライアントを動的にインポート
    const { createClient } = await import('@supabase/supabase-js');
    
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // テーブルの存在確認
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
        details: tableListError.message,
        envCheck
      });
    }

    if (tables && tables.length > 0) {
      // テーブルが存在する場合、ユニーク制約を確認
      const { data: constraints, error: constraintError } = await supabase
        .from('information_schema.table_constraints')
        .select('constraint_name, constraint_type')
        .eq('table_schema', 'public')
        .eq('table_name', 'user_keywords')
        .eq('constraint_type', 'UNIQUE');

      if (constraintError) {
        console.error('制約確認エラー:', constraintError);
        return NextResponse.json({
          success: false,
          error: '制約の確認に失敗しました',
          details: constraintError.message,
          envCheck
        });
      }

      if (constraints && constraints.length > 0) {
        console.log('user_keywordsテーブルは既に正しく設定されています');
        return NextResponse.json({
          success: true,
          message: 'user_keywordsテーブルは既に正しく設定されています',
          tableExists: true,
          envCheck
        });
      } else {
        // ユニーク制約がない場合は修正が必要
        console.log('user_keywordsテーブルにユニーク制約がありません');
        return NextResponse.json({
          success: false,
          error: 'user_keywordsテーブルにユニーク制約がありません',
          message: 'Supabaseダッシュボードで以下のSQLを実行してください',
          sql: `
            -- 既存のテーブルを削除（データがある場合は注意）
            DROP TABLE IF EXISTS public.user_keywords;
            
            -- テーブルを再作成（user_idにユニーク制約を追加）
            CREATE TABLE public.user_keywords (
              id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
              user_id TEXT NOT NULL UNIQUE,
              keywords TEXT[] DEFAULT '{}',
              not_keywords TEXT[] DEFAULT '{}',
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
            
            -- インデックスを作成
            CREATE INDEX idx_user_keywords_user_id ON public.user_keywords(user_id);
            CREATE INDEX idx_user_keywords_created_at ON public.user_keywords(created_at);
            
            -- RLS (Row Level Security) を有効化
            ALTER TABLE public.user_keywords ENABLE ROW LEVEL SECURITY;
            
            -- ポリシーを作成（全ユーザーが読み書き可能）
            CREATE POLICY "Enable all access for user_keywords" ON public.user_keywords
              FOR ALL USING (true);
            
            -- 更新日時を自動更新するトリガー関数を作成
            CREATE OR REPLACE FUNCTION update_updated_at_column()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.updated_at = NOW();
                RETURN NEW;
            END;
            $$ language 'plpgsql';
            
            -- トリガーを作成
            CREATE TRIGGER update_user_keywords_updated_at 
              BEFORE UPDATE ON public.user_keywords 
              FOR EACH ROW 
              EXECUTE FUNCTION update_updated_at_column();
          `,
          envCheck
        });
      }
    } else {
      // テーブルが存在しない場合は作成が必要
      console.log('user_keywordsテーブルが存在しません');
      return NextResponse.json({
        success: false,
        error: 'user_keywordsテーブルが存在しません',
        message: 'Supabaseダッシュボードで以下のSQLを実行してください',
        sql: `
          CREATE TABLE public.user_keywords (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id TEXT NOT NULL UNIQUE,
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
        `,
        envCheck
      });
    }

  } catch (error) {
    console.error('テーブル修正チェック中にエラーが発生しました:', error);
    return NextResponse.json({
      success: false,
      error: 'テーブル修正チェック中にエラーが発生しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

