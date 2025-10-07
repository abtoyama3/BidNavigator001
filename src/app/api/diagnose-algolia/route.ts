import { NextRequest, NextResponse } from 'next/server';

// Algoliaライブラリの動的インポート
async function getAlgoliaClient() {
  try {
    console.log('Algoliaライブラリのインポート開始...');
    const algoliaModule = await import('algoliasearch');
    console.log('Algolia module:', algoliaModule);
    console.log('Algolia module keys:', Object.keys(algoliaModule));
    
    let algoliasearch;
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
    
    console.log('Algoliaライブラリのインポート成功, type:', typeof algoliasearch);
    return algoliasearch;
  } catch (error) {
    console.error('Algolia library import error:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    });
    throw new Error(`Algoliaライブラリの読み込みに失敗しました: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function GET(request: NextRequest) {
  console.log('=== Algolia詳細診断開始 ===');
  try {
    const results = {
      step1_envVars: {},
      step2_clientInit: null,
      step3_indexInit: null,
      step4_searchTest: null,
      step5_permissions: null
    };

    // Step 1: 環境変数の確認
    console.log('Step 1: 環境変数確認');
    results.step1_envVars = {
      ALGOLIA_APP_ID: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID ? '設定済み' : '未設定',
      ALGOLIA_SEARCH_KEY: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ? '設定済み' : '未設定',
      ALGOLIA_INDEX: process.env.NEXT_PUBLIC_ALGOLIA_INDEX || '未設定',
      APP_ID_VALUE: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
      SEARCH_KEY_VALUE: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ? '***' + process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY.slice(-4) : 'undefined',
      INDEX_VALUE: process.env.NEXT_PUBLIC_ALGOLIA_INDEX
    };

    if (!process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || !process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY) {
      return NextResponse.json({
        success: false,
        error: '環境変数が設定されていません',
        results
      });
    }

    // Step 2: クライアント初期化テスト
    console.log('Step 2: クライアント初期化');
    try {
      console.log('Algolia client initialization with:', {
        appId: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
        searchKey: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ? '***' + process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY.slice(-4) : 'undefined'
      });
      
      // 環境変数の値を直接確認
      const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
      const searchKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY;
      
      if (!appId || !searchKey) {
        throw new Error(`環境変数が不足: APP_ID=${!!appId}, SEARCH_KEY=${!!searchKey}`);
      }
      
      // Algoliaライブラリを動的にインポート
      const algoliasearch = await getAlgoliaClient();
      const client = algoliasearch(appId, searchKey);
      
      console.log('Algolia client created successfully');
      results.step2_clientInit = { success: true, message: 'クライアント初期化成功' };
    } catch (error) {
      console.error('Algolia client initialization error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      
      results.step2_clientInit = { 
        success: false, 
        error: errorMessage,
        stack: errorStack
      };
      
      return NextResponse.json({
        success: false,
        error: 'クライアント初期化に失敗しました',
        details: errorMessage,
        stack: errorStack,
        results
      });
    }

    // Step 3: インデックス初期化テスト
    console.log('Step 3: インデックス初期化');
    try {
      const algoliasearch = await getAlgoliaClient();
      const client = algoliasearch(
        process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
        process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY
      );
      const index = client.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX || 'bidnavigater');
      results.step3_indexInit = { success: true, message: 'インデックス初期化成功' };
    } catch (error) {
      results.step3_indexInit = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
      return NextResponse.json({
        success: false,
        error: 'インデックス初期化に失敗しました',
        results
      });
    }

    // Step 4: 検索テスト
    console.log('Step 4: 検索テスト');
    try {
      const algoliasearch = await getAlgoliaClient();
      const client = algoliasearch(
        process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
        process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY
      );
      const index = client.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX || 'bidnavigater');
      
      const { hits, nbHits } = await index.search('*', {
        hitsPerPage: 1
      });
      
      results.step4_searchTest = { 
        success: true, 
        message: '検索テスト成功',
        totalHits: nbHits,
        sampleHit: hits[0] || null
      };
    } catch (error) {
      results.step4_searchTest = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
      return NextResponse.json({
        success: false,
        error: '検索テストに失敗しました',
        results
      });
    }

    // Step 5: 権限テスト
    console.log('Step 5: 権限テスト');
    try {
      const algoliasearch = await getAlgoliaClient();
      const client = algoliasearch(
        process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
        process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY
      );
      const index = client.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX || 'bidnavigater');
      
      // 異なる検索クエリでテスト
      const testQueries = ['test', '検索', '*'];
      const testResults = [];
      
      for (const query of testQueries) {
        try {
          const { hits } = await index.search(query, { hitsPerPage: 1 });
          testResults.push({ query, success: true, hits: hits.length });
        } catch (error) {
          testResults.push({ 
            query, 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }
      
      results.step5_permissions = { 
        success: true, 
        message: '権限テスト成功',
        testResults
      };
    } catch (error) {
      results.step5_permissions = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }

    return NextResponse.json({
      success: true,
      message: 'Algolia診断完了',
      results
    });

  } catch (error) {
    console.error('Algolia診断エラー:', error);
    return NextResponse.json({
      success: false,
      error: '診断中にエラーが発生しました',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
