import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== 正しい構文テスト ===');
    console.log('検索クエリ:', query);

    const tests = [];

    // テスト1: フィルタなし（ベースライン）
    const test1 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });
    tests.push({
      name: 'フィルタなし（ベースライン）',
      params: {},
      nbHits: test1.nbHits,
      hits: test1.hits.slice(0, 2)
    });

    // テスト2: facetFilters（単一値）
    const test2 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都']]
    });
    tests.push({
      name: 'facetFilters（単一値）',
      params: { facetFilters: [['prefe_text:東京都']] },
      nbHits: test2.nbHits,
      hits: test2.hits.slice(0, 2)
    });

    // テスト3: facetFilters（複数値、OR検索）
    const test3 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都', 'prefe_text:千葉県']]
    });
    tests.push({
      name: 'facetFilters（複数値、OR）',
      params: { facetFilters: [['prefe_text:東京都', 'prefe_text:千葉県']] },
      nbHits: test3.nbHits,
      hits: test3.hits.slice(0, 2)
    });

    // テスト4: filters（単一値、引用符なし）
    const test4 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:東京都'
    });
    tests.push({
      name: 'filters（単一値、引用符なし）',
      params: { filters: 'prefe_text:東京都' },
      nbHits: test4.nbHits,
      hits: test4.hits.slice(0, 2)
    });

    // テスト5: filters（単一値、引用符あり）
    const test5 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"東京都"'
    });
    tests.push({
      name: 'filters（単一値、引用符あり）',
      params: { filters: 'prefe_text:"東京都"' },
      nbHits: test5.nbHits,
      hits: test5.hits.slice(0, 2)
    });

    // テスト6: filters（OR検索、引用符なし）
    const test6 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:東京都 OR prefe_text:千葉県'
    });
    tests.push({
      name: 'filters（OR検索、引用符なし）',
      params: { filters: 'prefe_text:東京都 OR prefe_text:千葉県' },
      nbHits: test6.nbHits,
      hits: test6.hits.slice(0, 2)
    });

    // テスト7: filters（OR検索、引用符あり）
    const test7 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"東京都" OR prefe_text:"千葉県"'
    });
    tests.push({
      name: 'filters（OR検索、引用符あり）',
      params: { filters: 'prefe_text:"東京都" OR prefe_text:"千葉県"' },
      nbHits: test7.nbHits,
      hits: test7.hits.slice(0, 2)
    });

    // テスト8: filters（OR検索、括弧あり）
    const test8 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: '(prefe_text:"東京都" OR prefe_text:"千葉県")'
    });
    tests.push({
      name: 'filters（OR検索、括弧あり）',
      params: { filters: '(prefe_text:"東京都" OR prefe_text:"千葉県")' },
      nbHits: test8.nbHits,
      hits: test8.hits.slice(0, 2)
    });

    // テスト9: 実際に存在する都道府県でテスト
    const test9 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:特殊法人 ']]
    });
    tests.push({
      name: 'facetFilters（特殊法人、末尾スペースあり）',
      params: { facetFilters: [['prefe_text:特殊法人 ']] },
      nbHits: test9.nbHits,
      hits: test9.hits.slice(0, 2)
    });

    // テスト10: 特殊法人のfiltersテスト
    const test10 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"特殊法人 "'
    });
    tests.push({
      name: 'filters（特殊法人、末尾スペースあり）',
      params: { filters: 'prefe_text:"特殊法人 "' },
      nbHits: test10.nbHits,
      hits: test10.hits.slice(0, 2)
    });

    return NextResponse.json({
      success: true,
      tests
    });

  } catch (error) {
    console.error('構文テストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
