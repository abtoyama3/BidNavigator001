import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = adminClient.initIndex(indexName);

    console.log('=== Algoliaインデックス設定確認 ===');

    // 現在の設定を取得
    const settings = await index.getSettings();
    
    console.log('現在の設定:');
    console.log('- searchableAttributes:', settings.searchableAttributes);
    console.log('- attributesForFaceting:', settings.attributesForFaceting);
    console.log('- attributesToRetrieve:', settings.attributesToRetrieve);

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

    return NextResponse.json({
      success: true,
      settings: {
        searchableAttributes: settings.searchableAttributes,
        attributesForFaceting: settings.attributesForFaceting,
        attributesToRetrieve: settings.attributesToRetrieve
      },
      facetValues: facetResult.facets?.prefe_text || {}
    });

  } catch (error) {
    console.error('インデックス設定確認エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
