import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // 全データを取得してprefe_textの値を確認
    const result = await index.search('', {
      hitsPerPage: 1000,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });

    // prefe_textの値を集計
    const prefectureCounts: { [key: string]: number } = {};
    result.hits.forEach((hit: any) => {
      const prefecture = hit.prefe_text;
      if (prefecture) {
        prefectureCounts[prefecture] = (prefectureCounts[prefecture] || 0) + 1;
      }
    });

    // 件数の多い順にソート
    const sortedPrefectures = Object.entries(prefectureCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20); // 上位20件

    return NextResponse.json({
      success: true,
      totalHits: result.nbHits,
      prefectureCounts: sortedPrefectures,
      sampleHits: result.hits.slice(0, 5).map((hit: any) => ({
        name: hit.name_text,
        prefecture: hit.prefe_text
      }))
    });

  } catch (error) {
    console.error('確認エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}