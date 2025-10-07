import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== prf_gov_textフィルタテスト ===');
    console.log('検索クエリ:', query);

    const tests = [];

    // テスト1: prf_gov_textでのフィルタ検索
    const test1 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      filters: 'prf_gov_text:"東京都"'
    });
    tests.push({
      name: 'prf_gov_textフィルタ（東京都）',
      nbHits: test1.nbHits,
      hits: test1.hits.slice(0, 2)
    });

    // テスト2: prf_gov_textでの部分一致検索
    const test2 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      filters: 'prf_gov_text:"東京都豊島区"'
    });
    tests.push({
      name: 'prf_gov_textフィルタ（東京都豊島区）',
      nbHits: test2.nbHits,
      hits: test2.hits.slice(0, 2)
    });

    // テスト3: クエリ内でのprf_gov_text検索
    const test3 = await index.search(`${query} AND prf_gov_text:"東京都"`, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text']
    });
    tests.push({
      name: 'クエリ内prf_gov_text検索（東京都）',
      nbHits: test3.nbHits,
      hits: test3.hits.slice(0, 2)
    });

    // テスト4: クエリ内でのOR検索
    const test4 = await index.search(`${query} AND (prf_gov_text:"東京都" OR prf_gov_text:"千葉県")`, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text']
    });
    tests.push({
      name: 'クエリ内OR検索（東京都 OR 千葉県）',
      nbHits: test4.nbHits,
      hits: test4.hits.slice(0, 2)
    });

    // テスト5: facetFiltersでprf_gov_textを試す
    const test5 = await index.search(query, {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'prf_gov_text'],
      facetFilters: [['prf_gov_text:東京都']]
    });
    tests.push({
      name: 'facetFilters（prf_gov_text:東京都）',
      nbHits: test5.nbHits,
      hits: test5.hits.slice(0, 2)
    });

    return NextResponse.json({
      success: true,
      tests
    });

  } catch (error) {
    console.error('prf_gov_textフィルタテストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
