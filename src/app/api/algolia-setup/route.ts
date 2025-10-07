import { NextRequest, NextResponse } from 'next/server';
import { createReplicaIndexes, adminClient, algoliaConfig } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    // 管理者権限の確認（本番環境では適切な認証を実装）
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.ADMIN_SECRET_KEY}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // レプリカインデックスの作成
    await createReplicaIndexes();

    return NextResponse.json({ 
      success: true, 
      message: 'Algolia検索の最適化が完了しました',
      indexes: {
        main: algoliaConfig.indexName,
        replicas: [
          `${algoliaConfig.indexName}_biddate_desc`,
          `${algoliaConfig.indexName}_biddate_asc`
        ]
      }
    });

  } catch (error) {
    console.error('Algolia設定エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Algolia設定に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // 現在のインデックス設定を取得
    const mainIndex = adminClient.initIndex(algoliaConfig.indexName);
    const settings = await mainIndex.getSettings();
    
    return NextResponse.json({
      success: true,
      settings: {
        searchableAttributes: settings.searchableAttributes,
        attributesForFaceting: settings.attributesForFaceting,
        customRanking: settings.customRanking,
        replicas: settings.replicas,
        hitsPerPage: settings.hitsPerPage,
      }
    });

  } catch (error) {
    console.error('Algolia設定取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Algolia設定の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
