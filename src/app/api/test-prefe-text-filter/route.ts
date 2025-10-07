import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== prefe_textフィルタテスト ===');
    console.log('検索クエリ:', query);

    const tests = [];

    // テスト1: フィルタなし（ベースライン）
    const test1 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });
    tests.push({
      name: 'フィルタなし（ベースライン）',
      nbHits: test1.nbHits,
      hits: test1.hits.slice(0, 2)
    });

    // テスト2: prefe_textでの単一フィルタ
    const test2 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都']]
    });
    tests.push({
      name: 'prefe_textフィルタ（東京都）',
      nbHits: test2.nbHits,
      hits: test2.hits.slice(0, 2)
    });

    // テスト3: prefe_textでのOR検索
    const test3 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都', 'prefe_text:千葉県']]
    });
    tests.push({
      name: 'prefe_text OR検索（東京都 OR 千葉県）',
      nbHits: test3.nbHits,
      hits: test3.hits.slice(0, 2)
    });

    // テスト4: 特殊法人でのテスト
    const test4 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:特殊法人 ']]
    });
    tests.push({
      name: 'prefe_textフィルタ（特殊法人、末尾スペースあり）',
      nbHits: test4.nbHits,
      hits: test4.hits.slice(0, 2)
    });

    // テスト5: 行政執行法人でのテスト
    const test5 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:行政執行法人']]
    });
    tests.push({
      name: 'prefe_textフィルタ（行政執行法人）',
      nbHits: test5.nbHits,
      hits: test5.hits.slice(0, 2)
    });

    // テスト6: 複数機関のOR検索
    const test6 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都', 'prefe_text:行政執行法人']]
    });
    tests.push({
      name: 'prefe_text OR検索（東京都 OR 行政執行法人）',
      nbHits: test6.nbHits,
      hits: test6.hits.slice(0, 2)
    });

    // テスト7: ファセットの値を確認
    const facetResult = await index.search(query, {
      facets: ['prefe_text'],
      hitsPerPage: 0
    });

    const facetValues = facetResult.facets?.prefe_text || {};
    const sortedFacets = Object.entries(facetValues)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 10);

    tests.push({
      name: 'prefe_textファセット値（上位10件）',
      facetValues: sortedFacets
    });

    return NextResponse.json({
      success: true,
      tests
    });

  } catch (error) {
    console.error('prefe_textフィルタテストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
