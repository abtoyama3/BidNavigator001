import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, prefectures } = body;

    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== OR検索テスト ===');
    console.log('検索クエリ:', query);
    console.log('選択都道府県:', prefectures);

    // テスト1: フィルタなし
    const test1 = await index.search(query, {
      hitsPerPage: 5,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });

    // テスト2: facetFilters（AND検索）
    const test2 = await index.search(query, {
      hitsPerPage: 5,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都']]
    });

    // テスト3: filters（OR検索）
    const test3 = await index.search(query, {
      hitsPerPage: 5,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"東京都"'
    });

    // テスト4: 複数都道府県のOR検索
    const test4 = await index.search(query, {
      hitsPerPage: 5,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: '(prefe_text:"東京都" OR prefe_text:"千葉県")'
    });

    // テスト5: advancedSyntaxを使用したOR検索
    const test5 = await index.search(query, {
      hitsPerPage: 5,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"東京都" OR prefe_text:"千葉県"',
      advancedSyntax: true
    });

    return NextResponse.json({
      success: true,
      tests: {
        noFilter: {
          description: 'フィルタなし',
          nbHits: test1.nbHits,
          hits: test1.hits.slice(0, 3)
        },
        facetFilters: {
          description: 'facetFilters（AND検索）',
          nbHits: test2.nbHits,
          hits: test2.hits.slice(0, 3)
        },
        filters: {
          description: 'filters（OR検索）',
          nbHits: test3.nbHits,
          hits: test3.hits.slice(0, 3)
        },
        multipleFilters: {
          description: '複数都道府県のOR検索',
          nbHits: test4.nbHits,
          hits: test4.hits.slice(0, 3)
        },
        advancedSyntax: {
          description: 'advancedSyntaxを使用したOR検索',
          nbHits: test5.nbHits,
          hits: test5.hits.slice(0, 3)
        }
      }
    });

  } catch (error) {
    console.error('OR検索テストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
