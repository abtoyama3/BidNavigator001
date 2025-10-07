import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({
        success: false,
        error: 'Supabase not initialized'
      }, { status: 500 });
    }

    // テスト用のサンプルデータ
    const testData = [
      // IT関連
      {
        category_type: 'keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'Web開発',
        keyword_value: 'システム開発',
        not_keyword_value: null
      },
      {
        category_type: 'keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'Web開発',
        keyword_value: 'Web開発',
        not_keyword_value: null
      },
      {
        category_type: 'keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'Web開発',
        keyword_value: 'アプリ開発',
        not_keyword_value: null
      },
      {
        category_type: 'not_keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'Web開発',
        keyword_value: null,
        not_keyword_value: '保守'
      },
      {
        category_type: 'not_keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'Web開発',
        keyword_value: null,
        not_keyword_value: '運用'
      },
      // データベース関連
      {
        category_type: 'keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'データベース',
        keyword_value: 'データベース設計',
        not_keyword_value: null
      },
      {
        category_type: 'keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'データベース',
        keyword_value: 'SQL',
        not_keyword_value: null
      },
      {
        category_type: 'keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'データベース',
        keyword_value: 'MySQL',
        not_keyword_value: null
      },
      {
        category_type: 'not_keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'データベース',
        keyword_value: null,
        not_keyword_value: 'Oracle'
      },
      {
        category_type: 'not_keyword',
        category_name: 'IT',
        subcategory_name: 'システム開発',
        field_name: 'データベース',
        keyword_value: null,
        not_keyword_value: 'PostgreSQL'
      },
      // 建設関連
      {
        category_type: 'keyword',
        category_name: '建設',
        subcategory_name: '土木工事',
        field_name: '道路工事',
        keyword_value: '道路工事',
        not_keyword_value: null
      },
      {
        category_type: 'keyword',
        category_name: '建設',
        subcategory_name: '土木工事',
        field_name: '道路工事',
        keyword_value: '舗装',
        not_keyword_value: null
      },
      {
        category_type: 'keyword',
        category_name: '建設',
        subcategory_name: '土木工事',
        field_name: '道路工事',
        keyword_value: 'アスファルト',
        not_keyword_value: null
      },
      {
        category_type: 'not_keyword',
        category_name: '建設',
        subcategory_name: '土木工事',
        field_name: '道路工事',
        keyword_value: null,
        not_keyword_value: '橋梁'
      },
      {
        category_type: 'not_keyword',
        category_name: '建設',
        subcategory_name: '土木工事',
        field_name: '道路工事',
        keyword_value: null,
        not_keyword_value: 'トンネル'
      }
    ];

    // 既存データをクリア
    console.log('Clearing existing taxonomy data...');
    const { error: deleteError } = await supabase
      .from('taxonomy_data')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');

    if (deleteError) {
      console.error('Delete error:', deleteError);
      return NextResponse.json({
        success: false,
        error: 'Failed to clear existing data',
        details: deleteError.message
      }, { status: 500 });
    }

    console.log('Existing data cleared successfully');

    // テストデータを挿入
    console.log('Inserting test data...');
    const { error: insertError } = await supabase
      .from('taxonomy_data')
      .insert(testData);

    if (insertError) {
      console.error('Insert error:', insertError);
      return NextResponse.json({
        success: false,
        error: 'Failed to insert test data',
        details: insertError.message
      }, { status: 500 });
    }

    console.log('Test data inserted successfully');

    return NextResponse.json({
      success: true,
      message: 'Test data created successfully',
      recordCount: testData.length
    });

  } catch (error) {
    console.error('Test data creation error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create test data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

