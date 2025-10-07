import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('=== Algoliaインポートテスト開始 ===');
    
    // Step 1: 環境変数確認
    console.log('Step 1: 環境変数確認');
    const envCheck = {
      ALGOLIA_APP_ID: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID ? '設定済み' : '未設定',
      ALGOLIA_SEARCH_KEY: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ? '設定済み' : '未設定',
      ALGOLIA_INDEX: process.env.NEXT_PUBLIC_ALGOLIA_INDEX || '未設定'
    };
    console.log('環境変数:', envCheck);

    if (!process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || !process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY) {
      return NextResponse.json({
        success: false,
        error: '環境変数が設定されていません',
        envCheck
      });
    }

    // Step 2: ライブラリインポートテスト
    console.log('Step 2: ライブラリインポートテスト');
    let algoliasearch;
    try {
      const algoliaModule = await import('algoliasearch');
      console.log('Algolia module:', algoliaModule);
      console.log('Algolia module keys:', Object.keys(algoliaModule));
      
      // 正しいインポート方法を試す
      if (typeof algoliaModule.algoliasearch === 'function') {
        algoliasearch = algoliaModule.algoliasearch;
        console.log('Using algoliasearch from module.algoliasearch');
      } else if (typeof algoliaModule.default === 'function') {
        algoliasearch = algoliaModule.default;
        console.log('Using algoliasearch from module.default');
      } else if (typeof algoliaModule === 'function') {
        algoliasearch = algoliaModule;
        console.log('Using algoliasearch as direct function');
      } else {
        throw new Error(`algoliasearch function not found. Available keys: ${Object.keys(algoliaModule).join(', ')}`);
      }
      
      console.log('Algoliaライブラリインポート成功, type:', typeof algoliasearch);
    } catch (importError) {
      console.error('Algoliaライブラリインポートエラー:', importError);
      return NextResponse.json({
        success: false,
        error: 'Algoliaライブラリのインポートに失敗しました',
        details: importError instanceof Error ? importError.message : 'Unknown error',
        envCheck
      });
    }

    // Step 3: クライアント初期化テスト
    console.log('Step 3: クライアント初期化テスト');
    let client;
    try {
      client = algoliasearch(
        process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
        process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY
      );
      console.log('Algoliaクライアント初期化成功');
    } catch (clientError) {
      console.error('Algoliaクライアント初期化エラー:', clientError);
      return NextResponse.json({
        success: false,
        error: 'Algoliaクライアントの初期化に失敗しました',
        details: clientError instanceof Error ? clientError.message : 'Unknown error',
        envCheck
      });
    }

    // Step 4: インデックス初期化テスト
    console.log('Step 4: インデックス初期化テスト');
    let index;
    try {
      index = client.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX || 'bidnavigater');
      console.log('Algoliaインデックス初期化成功');
    } catch (indexError) {
      console.error('Algoliaインデックス初期化エラー:', indexError);
      return NextResponse.json({
        success: false,
        error: 'Algoliaインデックスの初期化に失敗しました',
        details: indexError instanceof Error ? indexError.message : 'Unknown error',
        envCheck
      });
    }

    // Step 5: 簡単な検索テスト
    console.log('Step 5: 簡単な検索テスト');
    try {
      const { hits, nbHits } = await index.search('*', {
        hitsPerPage: 1
      });
      console.log('Algolia検索テスト成功:', { hits: hits.length, nbHits });
      
      return NextResponse.json({
        success: true,
        message: 'Algoliaインポートテスト成功',
        envCheck,
        testResults: {
          totalHits: nbHits,
          sampleHit: hits[0] || null
        }
      });
    } catch (searchError) {
      console.error('Algolia検索テストエラー:', searchError);
      return NextResponse.json({
        success: false,
        error: 'Algolia検索テストに失敗しました',
        details: searchError instanceof Error ? searchError.message : 'Unknown error',
        envCheck
      });
    }

  } catch (error) {
    console.error('Algoliaインポートテスト全体エラー:', error);
    return NextResponse.json({
      success: false,
      error: 'テスト中に予期しないエラーが発生しました',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
