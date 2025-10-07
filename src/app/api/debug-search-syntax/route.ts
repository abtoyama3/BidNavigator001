import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    const tests = [];
    
    // テスト1: 基本的な検索
    const test1 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });
    tests.push({
      name: '基本検索（工事）',
      params: { query: '工事' },
      nbHits: test1.nbHits,
      hits: test1.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
    });

    // テスト2: facetFilters（単一値）
    const test2 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都']]
    });
    tests.push({
      name: 'facetFilters（単一値）',
      params: { query: '工事', facetFilters: [['prefe_text:東京都']] },
      nbHits: test2.nbHits,
      hits: test2.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
    });

    // テスト3: facetFilters（複数値、OR検索）
    const test3 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:東京都', 'prefe_text:千葉県']]
    });
    tests.push({
      name: 'facetFilters（複数値、OR）',
      params: { query: '工事', facetFilters: [['prefe_text:東京都', 'prefe_text:千葉県']] },
      nbHits: test3.nbHits,
      hits: test3.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
    });

    // テスト4: filters（OR検索）
    const test4 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:"東京都" OR prefe_text:"千葉県"'
    });
    tests.push({
      name: 'filters（OR検索）',
      params: { query: '工事', filters: 'prefe_text:"東京都" OR prefe_text:"千葉県"' },
      nbHits: test4.nbHits,
      hits: test4.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
    });

    // テスト5: filters（引用符なし）
    const test5 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      filters: 'prefe_text:東京都 OR prefe_text:千葉県'
    });
    tests.push({
      name: 'filters（引用符なし）',
      params: { query: '工事', filters: 'prefe_text:東京都 OR prefe_text:千葉県' },
      nbHits: test5.nbHits,
      hits: test5.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
    });

    // テスト6: 実際に存在する値でテスト
    const test6 = await index.search('工事', {
      hitsPerPage: 3,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text'],
      facetFilters: [['prefe_text:株式会社']]
    });
    tests.push({
      name: 'facetFilters（株式会社）',
      params: { query: '工事', facetFilters: [['prefe_text:株式会社']] },
      nbHits: test6.nbHits,
      hits: test6.hits.map(hit => ({ name: hit.name_text, prefecture: hit.prefe_text }))
    });

    return NextResponse.json({
      success: true,
      tests: tests
    });

  } catch (error) {
    console.error('検索構文テストエラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
