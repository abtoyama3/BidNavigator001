import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // 工事＋北海道の検索をテスト
    const searchParams = {
      query: '工事',
      facetFilters: [['prefe_text:北海道']],
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    };

    console.log('送信する検索パラメータ:', JSON.stringify(searchParams, null, 2));

    const result = await index.search(searchParams.query, {
      facetFilters: searchParams.facetFilters,
      hitsPerPage: searchParams.hitsPerPage,
      attributesToRetrieve: searchParams.attributesToRetrieve
    });

    return NextResponse.json({
      success: true,
      searchParams: searchParams,
      result: {
        nbHits: result.nbHits,
        hits: result.hits.map(hit => ({
          name: hit.name_text,
          prefecture: hit.prefe_text
        }))
      }
    });

  } catch (error) {
    console.error('検索クエリデバッグエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}