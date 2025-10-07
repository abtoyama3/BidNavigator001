import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({
        success: false,
        error: 'Supabase not initialized'
      }, { status: 500 });
    }

    // taxonomy_dataテーブルの存在確認
    const { data: taxonomyData, error: taxonomyError } = await supabase
      .from('taxonomy_data')
      .select('count')
      .limit(1);

    // taxonomy_uploadsテーブルの存在確認
    const { data: uploadsData, error: uploadsError } = await supabase
      .from('taxonomy_uploads')
      .select('count')
      .limit(1);

    return NextResponse.json({
      success: true,
      tables: {
        taxonomy_data: {
          exists: !taxonomyError,
          error: taxonomyError?.message
        },
        taxonomy_uploads: {
          exists: !uploadsError,
          error: uploadsError?.message
        }
      }
    });

  } catch (error) {
    console.error('Table check error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to check tables'
    }, { status: 500 });
  }
}

