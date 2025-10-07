import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // テスト1: 引用符あり
    const test1 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:"東京都"']]
    });

    // テスト2: 引用符なし
    const test2 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都']]
    });

    // テスト3: filtersパラメータ
    const test3 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"東京都"'
    });

    // テスト4: filtersパラメータ（引用符なし）
    const test4 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:東京都'
    });

    return NextResponse.json({
      success: true,
      tests: [
        {
          name: 'facetFilters（引用符あり）',
          nbHits: test1.nbHits,
          hits: test1.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
        },
        {
          name: 'facetFilters（引用符なし）',
          nbHits: test2.nbHits,
          hits: test2.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
        },
        {
          name: 'filters（引用符あり）',
          nbHits: test3.nbHits,
          hits: test3.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
        },
        {
          name: 'filters（引用符なし）',
          nbHits: test4.nbHits,
          hits: test4.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
        }
      ]
    });

  } catch (error) {
    console.error('テストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
