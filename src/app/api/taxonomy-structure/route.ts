import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 全レコード数を取得
    const { count: totalCount, error: countError } = await supabase
      .from('taxonomy_data')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      throw countError;
    }

    // カテゴリ別の分布を取得
    const { data: categoryData, error: categoryError } = await supabase
      .from('taxonomy_data')
      .select('category_name')
      .not('category_name', 'is', null);

    if (categoryError) {
      throw categoryError;
    }

    // カテゴリの分布を計算
    const categoryDistribution: { [key: string]: number } = {};
    categoryData.forEach((item) => {
      const category = item.category_name;
      categoryDistribution[category] = (categoryDistribution[category] || 0) + 1;
    });

    // サブカテゴリ別の分布を取得（上位10件）
    const { data: subcategoryData, error: subcategoryError } = await supabase
      .from('taxonomy_data')
      .select('category_name, subcategory_name')
      .not('category_name', 'is', null)
      .not('subcategory_name', 'is', null)
      .limit(100);

    if (subcategoryError) {
      throw subcategoryError;
    }

    // サブカテゴリの分布を計算
    const subcategoryDistribution: { [key: string]: number } = {};
    subcategoryData.forEach((item) => {
      const key = `${item.category_name}/${item.subcategory_name}`;
      subcategoryDistribution[key] = (subcategoryDistribution[key] || 0) + 1;
    });

    // サンプルデータを取得（各カテゴリから5件ずつ）
    const { data: sampleData, error: sampleError } = await supabase
      .from('taxonomy_data')
      .select('*')
      .limit(50);

    if (sampleError) {
      throw sampleError;
    }

    return NextResponse.json({
      success: true,
      totalRecords: totalCount,
      categoryDistribution,
      subcategoryDistribution: Object.entries(subcategoryDistribution)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 20),
      sampleData: sampleData.slice(0, 10)
    });

  } catch (error) {
    console.error('Taxonomy structure fetch error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch taxonomy structure',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

