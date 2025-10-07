import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 1. 全レコード数を取得
    const { count: totalCount, error: countError } = await supabase
      .from('taxonomy_data')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      throw countError;
    }

    // 2. カテゴリ別の詳細分布を取得
    const { data: categoryData, error: categoryError } = await supabase
      .from('taxonomy_data')
      .select('category_name, subcategory_name, field_name, category_type')
      .not('category_name', 'is', null);

    if (categoryError) {
      throw categoryError;
    }

    // カテゴリの分布を計算
    const categoryDistribution: { [key: string]: number } = {};
    const subcategoryDistribution: { [key: string]: number } = {};
    const fieldDistribution: { [key: string]: number } = {};
    const typeDistribution: { [key: string]: number } = {};

    categoryData.forEach((item) => {
      // カテゴリ分布
      categoryDistribution[item.category_name] = (categoryDistribution[item.category_name] || 0) + 1;
      
      // サブカテゴリ分布
      const subKey = `${item.category_name}/${item.subcategory_name}`;
      subcategoryDistribution[subKey] = (subcategoryDistribution[subKey] || 0) + 1;
      
      // フィールド分布
      const fieldKey = `${item.category_name}/${item.subcategory_name}/${item.field_name}`;
      fieldDistribution[fieldKey] = (fieldDistribution[fieldKey] || 0) + 1;
      
      // タイプ分布
      typeDistribution[item.category_type] = (typeDistribution[item.category_type] || 0) + 1;
    });

    // 3. キーワードとNOTキーワードの分布を取得
    const { data: keywordData, error: keywordError } = await supabase
      .from('taxonomy_data')
      .select('keyword_value, not_keyword_value')
      .not('keyword_value', 'is', null)
      .limit(100);

    const { data: notKeywordData, error: notKeywordError } = await supabase
      .from('taxonomy_data')
      .select('keyword_value, not_keyword_value')
      .not('not_keyword_value', 'is', null)
      .limit(100);

    // 4. 最新のレコードを取得
    const { data: latestData, error: latestError } = await supabase
      .from('taxonomy_data')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    return NextResponse.json({
      success: true,
      summary: {
        totalRecords: totalCount,
        categoryCount: Object.keys(categoryDistribution).length,
        subcategoryCount: Object.keys(subcategoryDistribution).length,
        fieldCount: Object.keys(fieldDistribution).length
      },
      distributions: {
        categories: categoryDistribution,
        subcategories: Object.entries(subcategoryDistribution)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 20),
        fields: Object.entries(fieldDistribution)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 20),
        types: typeDistribution
      },
      samples: {
        keywords: keywordData?.slice(0, 10) || [],
        notKeywords: notKeywordData?.slice(0, 10) || [],
        latest: latestData || []
      }
    });

  } catch (error) {
    console.error('Taxonomy detailed fetch error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch detailed taxonomy data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

