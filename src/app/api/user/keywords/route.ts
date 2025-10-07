import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// ユーザーのキーワード一覧を取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: keywords, error } = await supabase
      .from('user_keywords')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      keywords
    });

  } catch (error) {
    console.error('User keywords fetch error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch user keywords',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// ユーザーのキーワードを保存（一括更新）
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keywords, user_id } = body;

    if (!user_id) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    if (!keywords || !Array.isArray(keywords)) {
      return NextResponse.json({ error: 'keywords array is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 既存のキーワードを削除
    const { error: deleteError } = await supabase
      .from('user_keywords')
      .delete()
      .eq('user_id', user_id);

    if (deleteError) {
      throw deleteError;
    }

    // 新しいキーワードを挿入
    if (keywords.length > 0) {
      const keywordsToInsert = keywords.map(kw => ({
        user_id,
        keyword_type: kw.keyword_type,
        keyword_value: kw.keyword_value,
        parent_keyword_id: kw.parent_keyword_id || null
      }));

      const { error: insertError } = await supabase
        .from('user_keywords')
        .insert(keywordsToInsert);

      if (insertError) {
        throw insertError;
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Keywords saved successfully'
    });

  } catch (error) {
    console.error('User keywords save error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to save user keywords',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
