import { NextRequest, NextResponse } from 'next/server';
import { analyzeCompanyWebsite, generateKeywords } from '@/lib/ai-keyword-analyzer';

export async function POST(request: NextRequest) {
  try {
    const { companyUrl, userId } = await request.json();

    if (!companyUrl || !userId) {
      return NextResponse.json({
        success: false,
        error: '会社URLとユーザーIDが必要です'
      }, { status: 400 });
    }

    // 会社ウェブサイトの分析
    const websiteAnalysis = await analyzeCompanyWebsite(companyUrl);
    
    if (!websiteAnalysis.success) {
      return NextResponse.json({
        success: false,
        error: websiteAnalysis.error || 'ウェブサイトの分析に失敗しました'
      }, { status: 500 });
    }

    // AIキーワード生成
    const keywordGeneration = await generateKeywords({
      companyInfo: websiteAnalysis.data,
      maxKeywords: 200
    });

    if (!keywordGeneration.success) {
      // エラーメッセージをユーザーフレンドリーに変換
      let errorMessage = keywordGeneration.error || 'キーワード生成に失敗しました';
      
      if (keywordGeneration.error?.includes('OpenAI API error')) {
        errorMessage = 'AIキーワード生成サービスに一時的な問題が発生しています。フォールバック機能を使用しましたが、より良い結果を得るためにOpenAI APIキーの設定をお勧めします。';
      }
      
      return NextResponse.json({
        success: false,
        error: errorMessage,
        details: keywordGeneration.error // デバッグ用の詳細情報
      }, { status: 500 });
    }

    // キーワードをデータベースに保存（一時的に無効化）
    // const { supabase } = await import('@/lib/supabase');
    
    // const keywordsToInsert = keywordGeneration.data.keywords.map((keyword, index) => ({
    //   user_id: userId,
    //   keyword: keyword.text,
    //   category: keyword.category,
    //   priority: keyword.priority,
    //   source: 'ai_suggestion',
    //   confidence_score: keyword.confidence,
    //   created_at: new Date().toISOString(),
    //   updated_at: new Date().toISOString()
    // }));

    // const { error: insertError } = await supabase
    //   .from('user_keywords')
    //   .insert(keywordsToInsert);

    // if (insertError) {
    //   console.error('キーワード保存エラー:', insertError);
    //   return NextResponse.json({
    //     success: false,
    //     error: 'キーワードの保存に失敗しました'
    //   }, { status: 500 });
    // }

    return NextResponse.json({
      success: true,
      data: {
        keywords: keywordGeneration.data.keywords,
        websiteAnalysis: websiteAnalysis.data,
        totalKeywords: keywordGeneration.data.totalKeywords,
        analysisSummary: keywordGeneration.data.analysisSummary
      }
    });

  } catch (error) {
    console.error('AIキーワード提案エラー:', error);
    return NextResponse.json({
      success: false,
      error: 'サーバーエラーが発生しました'
    }, { status: 500 });
  }
}
