import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = adminClient.initIndex(indexName);

    // 現在の設定を取得
    const currentSettings = await index.getSettings();
    console.log('現在の設定:', JSON.stringify(currentSettings, null, 2));

    // prefe_textをattributesForFacetingに追加
    const updatedSettings = {
      ...currentSettings,
      attributesForFaceting: [
        ...(currentSettings.attributesForFaceting || []),
        'searchable(prefe_text)'
      ].filter((attr, index, arr) => arr.indexOf(attr) === index) // 重複を除去
    };

    console.log('更新する設定:', JSON.stringify(updatedSettings, null, 2));

    // 設定を更新
    await index.setSettings(updatedSettings);

    return NextResponse.json({
      success: true,
      message: 'prefe_textをattributesForFacetingに追加しました',
      updatedSettings: updatedSettings.attributesForFaceting
    });

  } catch (error) {
    console.error('Algolia設定更新エラー:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Algolia設定の更新に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
