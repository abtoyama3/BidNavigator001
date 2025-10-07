import { NextRequest, NextResponse } from 'next/server';
import { sendSearchResultsNotification } from '@/lib/email';

export async function POST(request: NextRequest) {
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
