import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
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

    // まず、既存のテーブルを確認
    const { data: existingTables, error: tablesError } = await supabase
      .rpc('exec_sql', {
        sql: `
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'prefectures'
        `
      });

    if (tablesError) {
      console.error('テーブル確認エラー:', tablesError);
      // exec_sqlが使えない場合は、直接テーブル作成を試行
    }

    // テーブルが存在しない場合は作成
    const { error: createError } = await supabase
      .rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS prefectures (
            id SERIAL PRIMARY KEY,
            name VARCHAR(50) NOT NULL UNIQUE,
            region VARCHAR(20) NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      });

    if (createError) {
      console.error('テーブル作成エラー:', createError);
      return NextResponse.json(
        {
          success: false,
          error: 'テーブルの作成に失敗しました',
          details: createError.message,
          suggestion: 'Supabaseのダッシュボードで手動でテーブルを作成してください。SQL: CREATE TABLE prefectures (id SERIAL PRIMARY KEY, name VARCHAR(50) NOT NULL UNIQUE, region VARCHAR(20) NOT NULL, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());'
        },
        { status: 500 }
      );
    }

    // 都道府県データを挿入
    const prefectureData = [
      // 北海道
      { name: '北海道', region: '北海道' },
      
      // 東北
      { name: '青森県', region: '東北' },
      { name: '岩手県', region: '東北' },
      { name: '宮城県', region: '東北' },
      { name: '秋田県', region: '東北' },
      { name: '山形県', region: '東北' },
      { name: '福島県', region: '東北' },
      
      // 関東
      { name: '茨城県', region: '関東' },
      { name: '栃木県', region: '関東' },
      { name: '群馬県', region: '関東' },
      { name: '埼玉県', region: '関東' },
      { name: '千葉県', region: '関東' },
      { name: '東京都', region: '関東' },
      { name: '神奈川県', region: '関東' },
      
      // 中部
      { name: '新潟県', region: '中部' },
      { name: '富山県', region: '中部' },
      { name: '石川県', region: '中部' },
      { name: '福井県', region: '中部' },
      { name: '山梨県', region: '中部' },
      { name: '長野県', region: '中部' },
      { name: '岐阜県', region: '中部' },
      { name: '静岡県', region: '中部' },
      { name: '愛知県', region: '中部' },
      
      // 近畿
      { name: '三重県', region: '近畿' },
      { name: '滋賀県', region: '近畿' },
      { name: '京都府', region: '近畿' },
      { name: '大阪府', region: '近畿' },
      { name: '兵庫県', region: '近畿' },
      { name: '奈良県', region: '近畿' },
      { name: '和歌山県', region: '近畿' },
      
      // 中国
      { name: '鳥取県', region: '中国' },
      { name: '島根県', region: '中国' },
      { name: '岡山県', region: '中国' },
      { name: '広島県', region: '中国' },
      { name: '山口県', region: '中国' },
      
      // 四国
      { name: '徳島県', region: '四国' },
      { name: '香川県', region: '四国' },
      { name: '愛媛県', region: '四国' },
      { name: '高知県', region: '四国' },
      
      // 九州・沖縄
      { name: '福岡県', region: '九州・沖縄' },
      { name: '佐賀県', region: '九州・沖縄' },
      { name: '長崎県', region: '九州・沖縄' },
      { name: '熊本県', region: '九州・沖縄' },
      { name: '大分県', region: '九州・沖縄' },
      { name: '宮崎県', region: '九州・沖縄' },
      { name: '鹿児島県', region: '九州・沖縄' },
      { name: '沖縄県', region: '九州・沖縄' },
      
      // その他の機関
      { name: '特別地方公共団体', region: 'その他' },
      { name: '特殊法人', region: 'その他' },
      { name: '国土交通省', region: '国' },
      { name: '日本国', region: '国' },
      { name: '内閣府沖縄総合事務局', region: '国' },
      { name: '防衛省', region: '国' },
      { name: '農林水産省', region: '国' },
      { name: '行政執行法人', region: 'その他' },
      { name: '国立研究開発法人', region: 'その他' },
      { name: '独立行政法人', region: 'その他' },
      { name: '地方共同法人', region: 'その他' },
      { name: '公益財団法人', region: 'その他' },
      { name: '公法人', region: 'その他' },
      { name: '地方独立行政法人', region: 'その他' },
      { name: '指定都市高速道路公社', region: 'その他' },
      { name: '地方道路公社', region: 'その他' },
      { name: '株式会社', region: 'その他' },
      { name: '国立高等専門学校機構', region: 'その他' },
      { name: '地域医療機能推進機構', region: 'その他' }
    ];

    const { error: insertError } = await supabase
      .from('prefectures')
      .upsert(prefectureData, { onConflict: 'name' });

    if (insertError) {
      console.error('データ挿入エラー:', insertError);
      return NextResponse.json(
        {
          success: false,
          error: 'データの挿入に失敗しました',
          details: insertError.message,
          suggestion: 'テーブルが作成されていない可能性があります。Supabaseのダッシュボードで手動でテーブルを作成してください。'
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '都道府県テーブルとデータの作成が完了しました',
      insertedCount: prefectureData.length
    });

  } catch (error) {
    console.error('都道府県テーブル作成エラー:', error);
    return NextResponse.json(
      {
        success: false,
        error: '都道府県テーブルの作成に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}