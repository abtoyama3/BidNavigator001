import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 全カテゴリを取得
    const { data: allCategories, error: allCategoriesError } = await supabase
      .from('taxonomy_data')
      .select('category_name')
      .order('category_name');

    if (allCategoriesError) {
      throw allCategoriesError;
    }

    // カテゴリの重複を除去
    const uniqueCategories = [...new Set(allCategories.map(item => item.category_name))];

    // 各カテゴリのサブカテゴリを取得
    const categoryDetails = {};
    for (const category of uniqueCategories) {
      const { data: subcategories, error: subcategoriesError } = await supabase
        .from('taxonomy_data')
        .select('subcategory_name')
        .eq('category_name', category)
        .order('subcategory_name');

      if (subcategoriesError) {
        throw subcategoriesError;
      }

      const uniqueSubcategories = [...new Set(subcategories.map(item => item.subcategory_name))];
      categoryDetails[category] = uniqueSubcategories;
    }

    return NextResponse.json({
      success: true,
      totalCategories: uniqueCategories.length,
      categories: uniqueCategories,
      categoryDetails
    });

  } catch (error) {
    console.error('Debug categories error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch categories',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

