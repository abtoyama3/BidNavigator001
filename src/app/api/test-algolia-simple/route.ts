import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    // 環境変数の確認
    const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
    const searchKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY;
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX;

    console.log('Algolia環境変数:');
    console.log('APP_ID:', appId ? '設定済み' : '未設定');
    console.log('SEARCH_KEY:', searchKey ? '設定済み' : '未設定');
    console.log('INDEX_NAME:', indexName || '未設定');

    if (!appId || !searchKey || !indexName) {
      return NextResponse.json({
        error: 'Algolia環境変数が設定されていません',
        appId: !!appId,
        searchKey: !!searchKey,
        indexName: !!indexName
      }, { status: 500 });
    }

    // シンプルな検索テスト
    const index = searchClient.initIndex(indexName);
    
    // インデックスの設定を取得
    const settings = await index.getSettings();
    console.log('インデックス設定:', settings);

    // 簡単な検索を実行
    const searchResult = await index.search('工事', {
      hitsPerPage: 5,
      attributesToRetrieve: ['objectID', 'name_text', 'prefe_text']
    });

    console.log('検索結果:', searchResult);

    return NextResponse.json({
      success: true,
      indexName,
      settings: {
        searchableAttributes: settings.searchableAttributes,
        attributesForFaceting: settings.attributesForFaceting,
        hitsPerPage: settings.hitsPerPage
      },
      searchResult: {
        nbHits: searchResult.nbHits,
        hits: searchResult.hits,
        processingTimeMS: searchResult.processingTimeMS
      }
    });

  } catch (error) {
    console.error('Algoliaテストエラー:', error);
    return NextResponse.json({
      error: 'Algoliaテストに失敗しました',
      details: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
