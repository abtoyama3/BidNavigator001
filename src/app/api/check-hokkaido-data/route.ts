import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // 北海道を含むデータを検索
    const result = await index.search('北海道', {
      hitsPerPage: 10,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });

    // 北海道の正確な値を確認
    const hokkaidoHits = result.hits.filter((hit: any) => 
      hit.prefe_text && hit.prefe_text.includes('北海道')
    );

    return NextResponse.json({
      success: true,
      totalHits: result.nbHits,
      hokkaidoHits: hokkaidoHits.map(hit => ({
        name: hit.name_text,
        prefecture: hit.prefe_text,
        prefectureLength: hit.prefe_text?.length,
        prefectureBytes: hit.prefe_text ? Buffer.from(hit.prefe_text).toString('hex') : null
      }))
    });

  } catch (error) {
    console.error('北海道データ確認エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
