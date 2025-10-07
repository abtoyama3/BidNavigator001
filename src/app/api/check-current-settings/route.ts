import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // 現在の設定を取得
    const settings = await index.getSettings();
    
    // ファセット検索をテスト
    let facetTest = null;
    try {
      const facetResult = await index.searchForFacetValues('prefe_text', '', {
        maxFacetHits: 5
      });
      facetTest = {
        success: true,
        facetHits: facetResult.facetHits?.slice(0, 5) || []
      };
    } catch (facetError) {
      facetTest = {
        success: false,
        error: facetError instanceof Error ? facetError.message : '不明なエラー'
      };
    }

    return NextResponse.json({
      success: true,
      currentSettings: {
        attributesForFaceting: settings.attributesForFaceting || [],
        searchableAttributes: settings.searchableAttributes || [],
        advancedSyntax: settings.advancedSyntax
      },
      facetTest: facetTest
    });

  } catch (error) {
    console.error('設定確認エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
