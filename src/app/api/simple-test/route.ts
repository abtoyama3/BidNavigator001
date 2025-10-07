import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('Simple test API called');
    
    // 環境変数の基本確認
    const envCheck = {
      NODE_ENV: process.env.NODE_ENV,
      ALGOLIA_APP_ID: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID ? '設定済み' : '未設定',
      ALGOLIA_SEARCH_KEY: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ? '設定済み' : '未設定',
      ALGOLIA_INDEX: process.env.NEXT_PUBLIC_ALGOLIA_INDEX || '未設定'
    };

    console.log('Environment check:', envCheck);

    return NextResponse.json({
      success: true,
      message: 'シンプルテスト成功',
      timestamp: new Date().toISOString(),
      envCheck
    });

  } catch (error) {
    console.error('Simple test error:', error);
    return NextResponse.json({
      success: false,
      error: 'シンプルテスト失敗',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}