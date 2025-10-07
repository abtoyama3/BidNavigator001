import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // インデックス設定を取得
    const settings = await index.getSettings();
    
    // ファセット検索をテスト
    const facetResult = await index.searchForFacetValues('prefe_text', '', {
      maxFacetHits: 10
    });

    return NextResponse.json({
      success: true,
      settings: {
        attributesForFaceting: settings.attributesForFaceting,
        searchableAttributes: settings.searchableAttributes
      },
      facetResult: {
        facetHits: facetResult.facetHits?.slice(0, 10) || []
      }
    });

  } catch (error) {
    console.error('設定確認エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
