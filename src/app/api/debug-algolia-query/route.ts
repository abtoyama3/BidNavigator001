import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, filters, testStep } = body;

    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== Algoliaクエリデバッグ ===');
    console.log('テストステップ:', testStep);
    console.log('検索クエリ:', query);
    console.log('フィルタ:', filters);

    const searchParams: any = {
      hitsPerPage: 20,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text', 'organization_text', 'budget_text', 'deadline_text']
    };

    // テストステップに応じてクエリを構築
    if (testStep === 1) {
      // テスト1: 工事のみ
      searchParams.query = '工事';
    } else if (testStep === 2) {
      // テスト2: 工事 AND 東京都
      searchParams.query = '工事';
      searchParams.facetFilters = [['prefe_text:東京都']];
    } else if (testStep === 3) {
      // テスト3: 工事 AND (東京都 OR 千葉県)
      searchParams.query = '工事';
      searchParams.facetFilters = [['prefe_text:東京都', 'prefe_text:千葉県']];
    }

    console.log('送信する検索パラメータ:', JSON.stringify(searchParams, null, 2));

    // 検索実行
    const searchResult = await index.search(searchParams.query, searchParams);

    console.log('検索結果:');
    console.log('- 総件数:', searchResult.nbHits);
    console.log('- 処理時間:', searchResult.processingTimeMS + 'ms');
    console.log('- 実際のクエリ:', searchResult.query);
    console.log('- パラメータ:', searchResult.params);

    // 都道府県の分布を確認
    const facetResult = await index.search('工事', {
      facets: ['prefe_text'],
      hitsPerPage: 0
    });

    console.log('都道府県分布:');
    if (facetResult.facets && facetResult.facets.prefe_text) {
      const prefectureCounts = Object.entries(facetResult.facets.prefe_text)
        .sort(([,a], [,b]) => (b as number) - (a as number))
        .slice(0, 10);
      console.log(prefectureCounts);
    }

    return NextResponse.json({
      success: true,
      testStep,
      searchParams,
      searchResult: {
        nbHits: searchResult.nbHits,
        processingTimeMS: searchResult.processingTimeMS,
        query: searchResult.query,
        params: searchResult.params,
        hits: searchResult.hits.slice(0, 5) // 最初の5件のみ
      },
      prefectureDistribution: facetResult.facets?.prefe_text || {}
    });

  } catch (error) {
    console.error('Algoliaクエリデバッグエラー:', error);
    return NextResponse.json({
      error: 'Algoliaクエリデバッグに失敗しました',
      details: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
