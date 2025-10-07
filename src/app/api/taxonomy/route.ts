import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 分類データを取得
export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 全データを取得するためにページネーションを使用
    let allData = [];
    let from = 0;
    const limit = 1000;
    let hasMore = true;

    while (hasMore) {
      const { data: batchData, error } = await supabase
        .from('taxonomy_data')
        .select('*')
        .order('category_name, subcategory_name, field_name')
        .range(from, from + limit - 1);

      if (error) {
        throw error;
      }

      if (batchData && batchData.length > 0) {
        allData = [...allData, ...batchData];
        from += limit;
        hasMore = batchData.length === limit;
      } else {
        hasMore = false;
      }
    }

    const taxonomyData = allData;

    // データを階層構造に変換（taxonomy-wizardと同じ構造）
    const categories: { [key: string]: { industries: string[], fields: { [key: string]: { keywords: string[], notKeywords: string[] } } } } = {};

    taxonomyData.forEach((item) => {
      const { category_name, subcategory_name, field_name, keyword_value, not_keyword_value } = item;

      if (!categories[category_name]) {
        categories[category_name] = {
          industries: [],
          fields: {}
        };
      }

      // 業種（サブカテゴリ）を追加（重複を避ける）
      if (!categories[category_name].industries.includes(subcategory_name)) {
        categories[category_name].industries.push(subcategory_name);
      }

      // 分野（フィールド）を追加
      if (!categories[category_name].fields[field_name]) {
        categories[category_name].fields[field_name] = {
          keywords: [],
          notKeywords: []
        };
      }

      if (keyword_value) {
        categories[category_name].fields[field_name].keywords.push(keyword_value);
      }
      if (not_keyword_value) {
        categories[category_name].fields[field_name].notKeywords.push(not_keyword_value);
      }
    });

    // 重複を削除
    Object.keys(categories).forEach(category => {
      categories[category].industries = [...new Set(categories[category].industries)];
      Object.keys(categories[category].fields).forEach(field => {
        categories[category].fields[field].keywords = [...new Set(categories[category].fields[field].keywords)];
        categories[category].fields[field].notKeywords = [...new Set(categories[category].fields[field].notKeywords)];
      });
    });

    return NextResponse.json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('Taxonomy fetch error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch taxonomy data',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
