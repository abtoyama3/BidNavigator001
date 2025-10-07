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

    // 2. カテゴリ別の詳細分析
    const { data: allData, error: allDataError } = await supabase
      .from('taxonomy_data')
      .select('category_name, subcategory_name, field_name, category_type, keyword_value, not_keyword_value')
      .not('category_name', 'is', null);

    if (allDataError) {
      throw allDataError;
    }

    // カテゴリの分布を計算
    const categoryStats: { [key: string]: { count: number, keywords: number, notKeywords: number, subcategories: Set<string>, fields: Set<string> } } = {};

    allData.forEach((item) => {
      if (!categoryStats[item.category_name]) {
        categoryStats[item.category_name] = {
          count: 0,
          keywords: 0,
          notKeywords: 0,
          subcategories: new Set(),
          fields: new Set()
        };
      }

      categoryStats[item.category_name].count++;
      categoryStats[item.category_name].subcategories.add(item.subcategory_name);
      categoryStats[item.category_name].fields.add(item.field_name);

      if (item.keyword_value) {
        categoryStats[item.category_name].keywords++;
      }
      if (item.not_keyword_value) {
        categoryStats[item.category_name].notKeywords++;
      }
    });

    // 3. 時系列分析（作成日時別）
    const { data: timeData, error: timeError } = await supabase
      .from('taxonomy_data')
      .select('created_at, category_name')
      .order('created_at', { ascending: true })
      .limit(100);

    // 4. データの整合性チェック
    const { data: integrityData, error: integrityError } = await supabase
      .from('taxonomy_data')
      .select('category_name, subcategory_name, field_name, keyword_value, not_keyword_value')
      .or('keyword_value.is.null,and.not_keyword_value.is.null')
      .limit(100);

    return NextResponse.json({
      success: true,
      summary: {
        totalRecords: totalCount,
        totalCategories: Object.keys(categoryStats).length,
        dataIntegrity: {
          recordsWithKeywords: allData.filter(item => item.keyword_value).length,
          recordsWithNotKeywords: allData.filter(item => item.not_keyword_value).length,
          recordsWithBoth: allData.filter(item => item.keyword_value && item.not_keyword_value).length,
          recordsWithNeither: allData.filter(item => !item.keyword_value && !item.not_keyword_value).length
        }
      },
      categoryAnalysis: Object.entries(categoryStats).map(([category, stats]) => ({
        category,
        totalRecords: stats.count,
        keywords: stats.keywords,
        notKeywords: stats.notKeywords,
        subcategories: Array.from(stats.subcategories),
        fields: Array.from(stats.fields),
        keywordRatio: (stats.keywords / stats.count * 100).toFixed(2) + '%',
        notKeywordRatio: (stats.notKeywords / stats.count * 100).toFixed(2) + '%'
      })),
      timeAnalysis: timeData?.slice(0, 10) || [],
      integrityIssues: integrityData?.length || 0
    });

  } catch (error) {
    console.error('Taxonomy analysis error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to analyze taxonomy data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

