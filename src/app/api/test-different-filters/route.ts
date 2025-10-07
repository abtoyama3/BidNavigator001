import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, prefectures } = body;

    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== 異なるフィルタ構文のテスト ===');
    console.log('検索クエリ:', query);
    console.log('都道府県:', prefectures);

    const tests = [];

    // テスト1: facetFilters（AND検索）
    const test1 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:愛媛県']]
    });
    tests.push({
      name: 'facetFilters（単一）',
      params: { facetFilters: [['prefe_text:愛媛県']] },
      nbHits: test1.nbHits,
      hits: test1.hits.slice(0, 2)
    });

    // テスト2: facetFilters（複数、OR検索）
    const test2 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:愛媛県', 'prefe_text:鳥取県']]
    });
    tests.push({
      name: 'facetFilters（複数、OR）',
      params: { facetFilters: [['prefe_text:愛媛県', 'prefe_text:鳥取県']] },
      nbHits: test2.nbHits,
      hits: test2.hits.slice(0, 2)
    });

    // テスト3: filters（単一）
    const test3 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"愛媛県"'
    });
    tests.push({
      name: 'filters（単一）',
      params: { filters: 'prefe_text:"愛媛県"' },
      nbHits: test3.nbHits,
      hits: test3.hits.slice(0, 2)
    });

    // テスト4: filters（OR、括弧なし）
    const test4 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"愛媛県" OR prefe_text:"鳥取県"'
    });
    tests.push({
      name: 'filters（OR、括弧なし）',
      params: { filters: 'prefe_text:"愛媛県" OR prefe_text:"鳥取県"' },
      nbHits: test4.nbHits,
      hits: test4.hits.slice(0, 2)
    });

    // テスト5: filters（OR、括弧あり）
    const test5 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: '(prefe_text:"愛媛県" OR prefe_text:"鳥取県")'
    });
    tests.push({
      name: 'filters（OR、括弧あり）',
      params: { filters: '(prefe_text:"愛媛県" OR prefe_text:"鳥取県")' },
      nbHits: test5.nbHits,
      hits: test5.hits.slice(0, 2)
    });

    // テスト6: filters（OR、advancedSyntax）
    const test6 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"愛媛県" OR prefe_text:"鳥取県"',
      advancedSyntax: true
    });
    tests.push({
      name: 'filters（OR、advancedSyntax）',
      params: { filters: 'prefe_text:"愛媛県" OR prefe_text:"鳥取県"', advancedSyntax: true },
      nbHits: test6.nbHits,
      hits: test6.hits.slice(0, 2)
    });

    // テスト7: クエリ内でのOR検索
    const test7 = await index.search('工事 AND (prefe_text:"愛媛県" OR prefe_text:"鳥取県")', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      advancedSyntax: true
    });
    tests.push({
      name: 'クエリ内OR検索',
      params: { query: '工事 AND (prefe_text:"愛媛県" OR prefe_text:"鳥取県")', advancedSyntax: true },
      nbHits: test7.nbHits,
      hits: test7.hits.slice(0, 2)
    });

    return NextResponse.json({
      success: true,
      tests
    });

  } catch (error) {
    console.error('フィルタ構文テストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
