import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== 最終OR検索テスト ===');
    console.log('検索クエリ:', query);

    const tests = [];

    // テスト1: 東京都のみ
    const test1 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      facetFilters: [['prf_gov_text:東京都']]
    });
    tests.push({
      name: '東京都のみ',
      nbHits: test1.nbHits,
      hits: test1.hits.slice(0, 2)
    });

    // テスト2: 千葉県のみ
    const test2 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      facetFilters: [['prf_gov_text:千葉県']]
    });
    tests.push({
      name: '千葉県のみ',
      nbHits: test2.nbHits,
      hits: test2.hits.slice(0, 2)
    });

    // テスト3: 東京都 OR 千葉県
    const test3 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      facetFilters: [['prf_gov_text:東京都', 'prf_gov_text:千葉県']]
    });
    tests.push({
      name: '東京都 OR 千葉県',
      nbHits: test3.nbHits,
      hits: test3.hits.slice(0, 2)
    });

    // テスト4: 特殊法人
    const test4 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      facetFilters: [['prf_gov_text:特殊法人']]
    });
    tests.push({
      name: '特殊法人',
      nbHits: test4.nbHits,
      hits: test4.hits.slice(0, 2)
    });

    // テスト5: 東京都 OR 特殊法人
    const test5 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      facetFilters: [['prf_gov_text:東京都', 'prf_gov_text:特殊法人']]
    });
    tests.push({
      name: '東京都 OR 特殊法人',
      nbHits: test5.nbHits,
      hits: test5.hits.slice(0, 2)
    });

    return NextResponse.json({
      success: true,
      tests
    });

  } catch (error) {
    console.error('最終OR検索テストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
