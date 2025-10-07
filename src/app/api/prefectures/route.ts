import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { adminClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          error: 'Supabase not initialized'
        },
        { status: 500 }
      );
    }

    const { data: prefectureMaster, error: dbError } = await supabase
      .from('prefectures')
      .select('*')
      .order('id');

    if (dbError) {
      console.error('都道府県マスタ取得エラー:', dbError);
      return NextResponse.json(
        {
          success: false,
          error: '都道府県マスタの取得に失敗しました',
          details: dbError.message
        },
        { status: 500 }
      );
    }

    // Algoliaから都道府県の案件数を取得
    let facetHits: any[] = [];
    try {
      const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
      const result = await index.searchForFacetValues('prefe_text', '', {
        maxFacetHits: 100
      });
      facetHits = result.facetHits || [];
    } catch (algoliaError) {
      console.error('Algolia検索エラー:', algoliaError);
      // Algoliaが利用できない場合は、案件数を0として処理
      facetHits = [];
    }

    // 都道府県マスタと案件数を結合
    const prefectures = prefectureMaster.map(pref => {
      const facetHit = facetHits.find((facet: any) => facet.value === pref.name);
      return {
        name: pref.name,
        region: pref.region,
        count: facetHit ? facetHit.count : 0
      };
    }).sort((a, b) => a.name.localeCompare(b.name, 'ja'));

    return NextResponse.json({
      success: true,
      prefectures
    });

  } catch (error) {
    console.error('都道府県データ取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '都道府県データの取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
