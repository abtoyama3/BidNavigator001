import { NextRequest, NextResponse } from 'next/server';

// Algolia設定（動的インポート）
let client: any = null;
let index: any = null;

async function getAlgoliaClient() {
  if (client) return { client, index };
  
  try {
    const algoliaModule = await import('algoliasearch');
    let algoliasearch;
    
    // 正しいインポート方法を試す
    if (typeof algoliaModule.algoliasearch === 'function') {
      algoliasearch = algoliaModule.algoliasearch;
    } else if (typeof algoliaModule.default === 'function') {
      algoliasearch = algoliaModule.default;
    } else {
      throw new Error('algoliasearch function not found');
    }
    
    client = algoliasearch(
      process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || '',
      process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY || ''
    );
    
    index = client.initIndex(process.env.NEXT_PUBLIC_ALGOLIA_INDEX || 'bidnavigater');
    
    return { client, index };
  } catch (error) {
    console.error('Algolia client initialization error:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { query, keywords, notKeywords, threshold } = await request.json();

    console.log('Algolia検索リクエスト:', { query, keywords, notKeywords, threshold });

    // 環境変数の確認
    if (!process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || !process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY) {
      console.error('Algolia環境変数が設定されていません:', {
        ALGOLIA_APP_ID: !!process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
        ALGOLIA_SEARCH_API_KEY: !!process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY
      });
      return NextResponse.json({
        success: false,
        error: 'Algolia設定が不完全です。環境変数を確認してください。'
      }, { status: 500 });
    }

    // 検索パラメータを構築
    const searchParams = {
      query: query || '*',
      hitsPerPage: 200,
      filters: '',
      optionalFilters: [] as string[],
      sumOrFiltersScores: true,
      queryLanguages: ['ja']
    };

    // キーワードフィルターを追加（個別検索）
    if (keywords && keywords.length > 0) {
      // 各キーワードを個別に検索
      const keywordFilters = keywords.map((keyword: string) => `keywords:${keyword}`);
      searchParams.optionalFilters.push(...keywordFilters);
    }

    // NOTキーワードフィルターを追加（すべてのキーワードに適用）
    if (notKeywords && notKeywords.length > 0) {
      // NOTキーワードを個別に追加（各キーワードの検索に適用される）
      const notKeywordFilters = notKeywords.map((keyword: string) => `-keywords:${keyword}`);
      searchParams.optionalFilters.push(...notKeywordFilters);
    }

    // スコア閾値フィルタリングはフロントエンドで実行するため、バックエンドでは削除
    // if (threshold && threshold > 0) {
    //   searchParams.optionalFilters.push(`score >= ${threshold}`);
    // }

    console.log('Algolia検索パラメータ:', {
      query: searchParams.query,
      hitsPerPage: searchParams.hitsPerPage,
      keywordCount: keywords ? keywords.length : 0,
      notKeywordCount: notKeywords ? notKeywords.length : 0,
      optionalFiltersCount: searchParams.optionalFilters.length,
      threshold: threshold
    });

    // Algoliaクライアントを取得
    const { index: algoliaIndex } = await getAlgoliaClient();
    
    // Algolia検索を実行
    const { hits } = await algoliaIndex.search(query || '*', searchParams);

    // デバッグ用：最初の数件の生データをログ出力
    console.log('Algolia生データ（最初の3件）:', hits.slice(0, 3).map((hit: any) => ({
      objectID: hit.objectID,
      keys: Object.keys(hit),
      sample: hit
    })));

    // 結果を整形（指定された項目のみ表示）
    const results = hits.map((hit: any) => {
      // デバッグ用：各hitの構造をログ出力
      console.log('Hit構造分析:', {
        objectID: hit.objectID,
        keys: Object.keys(hit),
        name_text: hit.name_text,
        prefe_text: hit.prefe_text,
        gove_text: hit.gove_text,
        work_text: hit.work_text,
        dep_text: hit.dep_text,
        number_text: hit.number_text
      });

      return {
        prefe: hit.prefe_text || '',
        gove: hit.gove_text || '',
        number: hit.number_text || '',
        work: hit.work_text || '',
        name: hit.name_text || hit.objectID || 'タイトル不明',
        dep: hit.dep_text || '',
        score: hit.score || 0,
        objectID: hit.objectID,
        // 追加のフィールドも含める
        biddate: hit.biddate_text || '',
        enddate: hit.enddate_text || '',
        cont: hit.cont_text || '',
        link1: hit.link1_text || '',
        link2: hit.link2_text || '',
        prf_gov: hit.prf_gov_text || '',
        skey: hit.skey_text || '',
        ...hit
      };
    });

    // 重複排除（objectIDで重複を判定）
    const uniqueResults = results.filter((result, index, self) => {
      // 同じobjectIDの場合は重複とみなす
      return index === self.findIndex(r => r.objectID === result.objectID);
    });

    // スコア順でソート（個別検索のためスコアが重要）
    uniqueResults.sort((a, b) => (b.score || 0) - (a.score || 0));

    console.log('Algolia検索結果:', {
      originalHits: hits.length,
      uniqueResults: uniqueResults.length,
      duplicatesRemoved: hits.length - uniqueResults.length,
      keywordCount: keywords ? keywords.length : 0
    });

    return NextResponse.json({
      success: true,
      results: uniqueResults,
      totalHits: uniqueResults.length,
      originalHits: hits.length,
      keywordCount: keywords ? keywords.length : 0
    });

  } catch (error) {
    console.error('Algolia検索エラー:', error);
    
    // エラーの詳細を分析
    let errorMessage = '検索に失敗しました';
    let errorDetails = 'Unknown error';
    
    if (error instanceof Error) {
      errorDetails = error.message;
      
      // 特定のエラーメッセージを分析
      if (error.message.includes('Invalid API key')) {
        errorMessage = 'Algolia APIキーが無効です';
      } else if (error.message.includes('Index not found')) {
        errorMessage = 'Algoliaインデックスが見つかりません';
      } else if (error.message.includes('Invalid query')) {
        errorMessage = '検索クエリが無効です';
      } else if (error.message.includes('Rate limit')) {
        errorMessage = 'APIレート制限に達しました';
      }
    }
    
    return NextResponse.json({
      success: false,
      error: errorMessage,
      details: errorDetails,
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
