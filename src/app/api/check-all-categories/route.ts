import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 全レコードを取得してカテゴリを確認
    const { data: allData, error } = await supabase
      .from('taxonomy_data')
      .select('category_name, subcategory_name, field_name')
      .order('category_name, subcategory_name, field_name');

    if (error) {
      throw error;
    }

    // カテゴリごとの集計
    const categoryCount = {};
    const subcategoryCount = {};
    const fieldCount = {};

    allData.forEach(item => {
      const { category_name, subcategory_name, field_name } = item;
      
      // カテゴリの集計
      categoryCount[category_name] = (categoryCount[category_name] || 0) + 1;
      
      // サブカテゴリの集計
      const subKey = `${category_name}/${subcategory_name}`;
      subcategoryCount[subKey] = (subcategoryCount[subKey] || 0) + 1;
      
      // フィールドの集計
      const fieldKey = `${category_name}/${subcategory_name}/${field_name}`;
      fieldCount[fieldKey] = (fieldCount[fieldKey] || 0) + 1;
    });

    // ユニークなカテゴリ、サブカテゴリ、フィールドを取得
    const uniqueCategories = [...new Set(allData.map(item => item.category_name))];
    const uniqueSubcategories = [...new Set(allData.map(item => `${item.category_name}/${item.subcategory_name}`))];
    const uniqueFields = [...new Set(allData.map(item => `${item.category_name}/${item.subcategory_name}/${item.field_name}`))];

    return NextResponse.json({
      success: true,
      totalRecords: allData.length,
      uniqueCategories,
      uniqueSubcategories,
      uniqueFields,
      categoryCount,
      subcategoryCount,
      fieldCount,
      sampleData: allData.slice(0, 10) // 最初の10件
    });

  } catch (error) {
    console.error('Check all categories error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to check categories',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

