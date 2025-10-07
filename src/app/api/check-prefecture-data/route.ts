import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    // 都道府県の分布を確認
    const facetResult = await index.search('工事', {
      facets: ['prefe_text'],
      hitsPerPage: 0
    });

    console.log('都道府県分布:', facetResult.facets?.prefe_text);

    // 実際のデータサンプルを取得
    const sampleResult = await index.search('工事', {
      hitsPerPage: 10,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });

    console.log('サンプルデータ:', sampleResult.hits);

    return NextResponse.json({
      success: true,
      prefectureDistribution: facetResult.facets?.prefe_text || {},
      sampleData: sampleResult.hits,
      totalHits: sampleResult.nbHits
    });

  } catch (error) {
    console.error('都道府県データ確認エラー:', error);
    return NextResponse.json({
      error: '都道府県データ確認に失敗しました',
      details: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
