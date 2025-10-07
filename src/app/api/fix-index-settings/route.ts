import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = adminClient.initIndex(indexName);

    console.log('=== Algoliaインデックス設定修正 ===');

    // 正しい設定を適用
    const settings = {
      searchableAttributes: [
        'name_text',           // 案件名
        'work_text',           // 業務名
        'dep_text',            // 所管
        'cont_text',           // 内容
        'prefe_text',          // 都道府県
        'gove_text',           // 発注機関
        'skey_text',           // キーワード
      ],
      attributesForFaceting: [
        'searchable(prefe_text)',  // 都道府県でフィルタリング
        'searchable(gove_text)',   // 発注機関でフィルタリング
        'searchable(work_text)',   // 業務名でフィルタリング
        'searchable(dep_text)',    // 所管でフィルタリング
      ],
      attributesToRetrieve: [
        'objectID',
        'name_text',
        'work_text',
        'dep_text',
        'cont_text',
        'biddate_text',
        'prefe_text',
        'gove_text',
        'skey_text',
        'link1_text',
        'link2_text',
        'prf_gov_text',
      ],
      hitsPerPage: 20,
      maxValuesPerFacet: 100,
    };

    console.log('設定を適用中...');
    await index.setSettings(settings);
    
    console.log('設定が適用されました');

    // 設定の確認
    const updatedSettings = await index.getSettings();
    console.log('更新された設定:');
    console.log('- attributesForFaceting:', updatedSettings.attributesForFaceting);

    return NextResponse.json({
      success: true,
      message: 'インデックス設定が更新されました',
      settings: {
        attributesForFaceting: updatedSettings.attributesForFaceting
      }
    });

  } catch (error) {
    console.error('インデックス設定修正エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
