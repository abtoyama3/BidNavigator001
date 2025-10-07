import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // テスト1: 東京都のみ
    const test1 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都']]
    });

    // テスト2: 千葉県のみ
    const test2 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:千葉県']]
    });

    // テスト3: 東京都 OR 千葉県
    const test3 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都', 'prefe_text:千葉県']]
    });

    // テスト4: 特殊法人
    const test4 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:特殊法人']]
    });

    return NextResponse.json({
      success: true,
      tests: [
        {
          name: '東京都のみ',
          nbHits: test1.nbHits,
          hits: test1.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
        },
        {
          name: '千葉県のみ',
          nbHits: test2.nbHits,
          hits: test2.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
        },
        {
          name: '東京都 OR 千葉県',
          nbHits: test3.nbHits,
          hits: test3.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
        },
        {
          name: '特殊法人',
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
