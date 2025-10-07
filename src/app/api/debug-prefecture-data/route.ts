import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = adminClient.initIndex(indexName);

    // サンプルデータを取得
    const searchResult = await index.search('', {
      hitsPerPage: 10,
      attributesToRetrieve: ['prefe_text', 'prefecture', 'name_text']
    });

    // 都道府県の分布を計算
    const prefectureCounts: { [key: string]: number } = {};
    searchResult.hits.forEach((hit: any) => {
      const prefecture = hit.prefe_text || hit.prefecture;
      if (prefecture) {
        prefectureCounts[prefecture] = (prefectureCounts[prefecture] || 0) + 1;
      }
    });

    return NextResponse.json({
      success: true,
      totalHits: searchResult.nbHits,
      sampleHits: searchResult.hits.map((hit: any) => ({
        objectID: hit.objectID,
        name_text: hit.name_text,
        prefe_text: hit.prefe_text,
        prefecture: hit.prefecture
      })),
      prefectureCounts: Object.entries(prefectureCounts).map(([value, count]) => ({
        value,
        count
      }))
    });

  } catch (error) {
    console.error('デバッグエラー:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'デバッグに失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
