import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // 東京都を含むデータを検索
    const result = await index.search('東京都', {
      hitsPerPage: 10,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });

    // 東京都の正確な値を確認
    const tokyoHits = result.hits.filter((hit: any) => 
      hit.prefe_text && hit.prefe_text.includes('東京')
    );

    return NextResponse.json({
      success: true,
      totalHits: result.nbHits,
      tokyoHits: tokyoHits.map(hit => ({
        name: hit.name_text,
        prefecture: hit.prefe_text,
        prefectureLength: hit.prefe_text?.length,
        prefectureBytes: hit.prefe_text ? Buffer.from(hit.prefe_text).toString('hex') : null
      }))
    });

  } catch (error) {
    console.error('東京データ確認エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
