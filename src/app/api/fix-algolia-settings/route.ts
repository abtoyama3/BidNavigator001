import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const index = adminClient.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX!);
    
    // インデックス設定を更新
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
      customRanking: [
        'desc(biddate_text)',      // 入札期限の降順（新しい順）
        'asc(biddate_text)',       // 入札期限の昇順（古い順）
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
      advancedSyntax: true,        // OR検索を有効にする
    };

    await index.setSettings(settings);

    // 設定を確認
    const updatedSettings = await index.getSettings();

    return NextResponse.json({
      success: true,
      message: 'Algolia設定を更新しました',
      settings: {
        attributesForFaceting: updatedSettings.attributesForFaceting,
        searchableAttributes: updatedSettings.searchableAttributes,
        advancedSyntax: updatedSettings.advancedSyntax
      }
    });

  } catch (error) {
    console.error('設定更新エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}