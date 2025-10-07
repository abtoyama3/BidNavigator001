import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 建設コンサルタント業務のデータを追加
export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 建設コンサルタント業務のデータ
    const constructionConsultantData = [
      // 設計・測量・地質調査
      { category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '建築設計', keyword_value: '建築設計', not_keyword_value: '土木設計' },
      { category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '土木設計', keyword_value: '土木設計', not_keyword_value: '建築設計' },
      { category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '設備設計', keyword_value: '設備設計', not_keyword_value: '構造設計' },
      { category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '測量', keyword_value: '測量', not_keyword_value: '設計' },
      { category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '地質調査', keyword_value: '地質調査', not_keyword_value: '環境調査' },
      
      // 都市計画・まちづくり
      { category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: '都市計画', keyword_value: '都市計画', not_keyword_value: '農村計画' },
      { category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: 'まちづくり', keyword_value: 'まちづくり', not_keyword_value: '都市計画' },
      { category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: '景観計画', keyword_value: '景観計画', not_keyword_value: '交通計画' },
      { category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: '交通計画', keyword_value: '交通計画', not_keyword_value: '景観計画' },
      
      // 環境・防災
      { category_name: '建設コンサルタント業務', subcategory_name: '環境・防災', field_name: '環境アセスメント', keyword_value: '環境アセスメント', not_keyword_value: '防災計画' },
      { category_name: '建設コンサルタント業務', subcategory_name: '環境・防災', field_name: '防災計画', keyword_value: '防災計画', not_keyword_value: '環境アセスメント' },
      { category_name: '建設コンサルタント業務', subcategory_name: '環境・防災', field_name: '水質調査', keyword_value: '水質調査', not_keyword_value: '大気調査' },
      
      // コンサルティング
      { category_name: '建設コンサルタント業務', subcategory_name: 'コンサルティング', field_name: '政策立案支援', keyword_value: '政策立案支援', not_keyword_value: '技術支援' },
      { category_name: '建設コンサルタント業務', subcategory_name: 'コンサルティング', field_name: '技術支援', keyword_value: '技術支援', not_keyword_value: '政策立案支援' },
      { category_name: '建設コンサルタント業務', subcategory_name: 'コンサルティング', field_name: '住民参加支援', keyword_value: '住民参加支援', not_keyword_value: '行政支援' }
    ];

    // データを挿入
    const { data, error } = await supabase
      .from('taxonomy_data')
      .insert(constructionConsultantData);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: '建設コンサルタント業務のデータを追加しました',
      insertedCount: constructionConsultantData.length
    });

  } catch (error) {
    console.error('Construction consultant data insertion error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to add construction consultant data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

