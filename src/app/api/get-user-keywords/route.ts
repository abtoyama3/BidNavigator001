import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ 
        success: false, 
        error: 'ユーザーIDが指定されていません' 
      }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ 
        success: false, 
        error: 'Supabase not initialized' 
      }, { status: 500 });
    }

    // ユーザーのキーワードを取得
    const { data, error } = await supabase
      .from('user_keywords')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // データが見つからない場合
        return NextResponse.json({
          success: true,
          data: {
            keywords: [],
            notKeywords: []
          }
        });
      }
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: {
        keywords: data.keywords || [],
        notKeywords: data.not_keywords || []
      }
    });

  } catch (error) {
    console.error('キーワード取得エラー:', error);
    return NextResponse.json({
      success: false,
      error: 'キーワードの取得に失敗しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

