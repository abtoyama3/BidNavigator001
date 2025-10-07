import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { updateEmailSettings, sendSearchResultsNotification } from '@/lib/email';

// メール設定の取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('user_email_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw error;
    }

    return NextResponse.json({
      success: true,
      settings: data || {
        search_notifications: true,
        routine_work_notifications: true,
        weekly_digest: false,
      }
    });

  } catch (error) {
    console.error('メール設定取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'メール設定の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// メール設定の更新
export async function POST(request: NextRequest) {
  try {
    const { userId, settings } = await request.json();
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (!settings) {
      return NextResponse.json({ error: 'Settings are required' }, { status: 400 });
    }

    const result = await updateEmailSettings(userId, settings);
    
    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'メール設定を更新しました' 
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: result.error 
        }, 
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('メール設定更新エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'メール設定の更新に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// 検索結果通知の送信（テスト用）
export async function PUT(request: NextRequest) {
  try {
    const { userEmail, userName, searchQuery, results, searchUrl } = await request.json();
    
    if (!userEmail || !userName || !searchQuery || !results) {
      return NextResponse.json({ 
        error: 'Required fields: userEmail, userName, searchQuery, results' 
      }, { status: 400 });
    }

    const result = await sendSearchResultsNotification({
      userEmail,
      userName,
      searchQuery,
      results,
      totalCount: results.length,
      searchUrl: searchUrl || `${process.env.NEXT_PUBLIC_APP_URL}/search`,
    });
    
    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: '検索結果通知を送信しました',
        messageId: result.messageId
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: result.error 
        }, 
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('検索結果通知送信エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '検索結果通知の送信に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
