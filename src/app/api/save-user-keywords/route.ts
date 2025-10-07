import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { userId, keywords, notKeywords } = await request.json();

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

    // ユーザーのキーワードを保存
    const { error } = await supabase
      .from('user_keywords')
      .upsert({
        user_id: userId,
        keywords: keywords || [],
        not_keywords: notKeywords || [],
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: 'キーワードを保存しました'
    });

  } catch (error) {
    console.error('キーワード保存エラー:', error);
    return NextResponse.json({
      success: false,
      error: 'キーワードの保存に失敗しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

