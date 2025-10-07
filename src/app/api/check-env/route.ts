import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // 環境変数の確認
    const envVars = {
      NODE_ENV: process.env.NODE_ENV,
      ALGOLIA_APP_ID: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID ? '設定済み' : '未設定',
      ALGOLIA_SEARCH_API_KEY: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ? '設定済み' : '未設定',
      ALGOLIA_INDEX_NAME: process.env.NEXT_PUBLIC_ALGOLIA_INDEX || '未設定',
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ? '設定済み' : '未設定',
      SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ? '設定済み' : '未設定',
      SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '設定済み' : '未設定',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? '設定済み' : '未設定'
    };

    console.log('Environment Variables Check:', envVars);

    return NextResponse.json({
      success: true,
      message: '環境変数の確認結果',
      data: envVars,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Environment Check Error:', error);
    return NextResponse.json({
      success: false,
      error: '環境変数の確認中にエラーが発生しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
