import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // ファセット検索をテスト
    const facetResult = await index.searchForFacetValues('prefe_text', '', {
      maxFacetHits: 10
    });

    return NextResponse.json({
      success: true,
      facetHits: facetResult.facetHits?.slice(0, 10) || [],
      totalFacetHits: facetResult.facetHits?.length || 0
    });

  } catch (error) {
    console.error('ファセット検索テストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}