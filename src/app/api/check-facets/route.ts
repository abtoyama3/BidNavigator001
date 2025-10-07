import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== ファセット値確認 ===');

    // ファセットの値を確認
    const facetResult = await index.search('', {
      facets: ['prefe_text'],
      hitsPerPage: 0
    });

    console.log('prefe_textファセットの値:');
    if (facetResult.facets && facetResult.facets.prefe_text) {
      const facetValues = Object.entries(facetResult.facets.prefe_text)
        .sort(([,a], [,b]) => (b as number) - (a as number))
        .slice(0, 20);
      console.log(facetValues);
    } else {
      console.log('prefe_textファセットが見つかりません');
    }

    // 実際のデータから都道府県の値を抽出
    const dataResult = await index.search('工事', {
      hitsPerPage: 100,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });

    const prefectureValues = new Set<string>();
    dataResult.hits.forEach((hit: any) => {
      if (hit.prefe_text) {
        prefectureValues.add(hit.prefe_text);
      }
    });

    console.log('実際のデータから抽出された都道府県値:');
    Array.from(prefectureValues).sort().forEach(value => {
      console.log(`  "${value}"`);
    });

    return NextResponse.json({
      success: true,
      facetValues: facetResult.facets?.prefe_text || {},
      actualValues: Array.from(prefectureValues).sort(),
      sampleHits: dataResult.hits.slice(0, 10).map((hit: any) => ({
        objectID: hit.objectID,
        name: hit.name_text,
        prefecture: hit.prefe_text
      }))
    });

  } catch (error) {
    console.error('ファセット確認エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
