import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'test-user-id';

    console.log('Debug User Keywords - User ID:', userId);

    // ユーザーのキーワードを取得
    const { data: userKeywords, error: keywordsError } = await supabase
      .from('user_keywords')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (keywordsError) {
      console.error('User keywords fetch error:', keywordsError);
      return NextResponse.json({
        success: false,
        error: 'ユーザーキーワードの取得に失敗しました',
        details: keywordsError.message
      }, { status: 500 });
    }

    console.log('User Keywords Data:', userKeywords);

    // 最新のレコードを取得
    const latestRecord = userKeywords?.[0];
    
    if (!latestRecord) {
      return NextResponse.json({
        success: true,
        message: 'ユーザーキーワードが見つかりません',
        data: {
          keywords: [],
          notKeywords: [],
          totalKeywords: 0,
          totalNotKeywords: 0
        }
      });
    }

    return NextResponse.json({
      success: true,
      message: 'ユーザーキーワードを取得しました',
      data: {
        keywords: latestRecord.keywords || [],
        notKeywords: latestRecord.not_keywords || [],
        totalKeywords: (latestRecord.keywords || []).length,
        totalNotKeywords: (latestRecord.not_keywords || []).length,
        createdAt: latestRecord.created_at,
        recordId: latestRecord.id
      },
      allRecords: userKeywords
    });

  } catch (error) {
    console.error('Debug User Keywords Error:', error);
    return NextResponse.json({
      success: false,
      error: 'デバッグ中にエラーが発生しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

