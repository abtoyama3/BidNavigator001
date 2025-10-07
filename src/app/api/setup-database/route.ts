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

    // taxonomy_dataテーブルを作成
    const { error: createTableError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS taxonomy_data (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          category_type VARCHAR(50) NOT NULL,
          category_name VARCHAR(255) NOT NULL,
          subcategory_name VARCHAR(255) NOT NULL,
          field_name VARCHAR(255) NOT NULL,
          keyword_value TEXT,
          not_keyword_value TEXT,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        );
      `
    });

    if (createTableError) {
      console.error('Table creation error:', createTableError);
      return NextResponse.json({
        success: false,
        error: 'Failed to create taxonomy_data table'
      }, { status: 500 });
    }

    // インデックスを作成
    const { error: indexError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE INDEX IF NOT EXISTS idx_taxonomy_data_category_type ON taxonomy_data(category_type);
        CREATE INDEX IF NOT EXISTS idx_taxonomy_data_category_name ON taxonomy_data(category_name);
        CREATE INDEX IF NOT EXISTS idx_taxonomy_data_subcategory_name ON taxonomy_data(subcategory_name);
        CREATE INDEX IF NOT EXISTS idx_taxonomy_data_field_name ON taxonomy_data(field_name);
      `
    });

    if (indexError) {
      console.error('Index creation error:', indexError);
      // インデックス作成エラーは致命的ではないので続行
    }

    return NextResponse.json({
      success: true,
      message: 'Database tables created successfully'
    });

  } catch (error) {
    console.error('Database setup error:', error);
    return NextResponse.json({
      success: false,
      error: 'Database setup failed'
    }, { status: 500 });
  }
}

