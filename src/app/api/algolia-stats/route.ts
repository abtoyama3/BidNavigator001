import { NextResponse } from 'next/server';
import algoliasearch from 'algoliasearch';

export async function GET() {
  try {
    const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
    const apiKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY || process.env.ALGOLIA_ADMIN_KEY;
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX;

    if (!appId || !apiKey || !indexName) {
      return NextResponse.json(
        { error: 'Algolia環境変数が設定されていません' },
        { status: 500 }
      );
    }

    const client = algoliasearch(appId, apiKey);
    const index = client.initIndex(indexName);

    // 統計情報を取得
    console.log('Algolia統計情報取得開始');

    // 1. 全件数を取得（空クエリで検索）
    const emptySearchResult = await index.search('', {
      hitsPerPage: 0,
      attributesToRetrieve: [],
    });

    const totalRecords = emptySearchResult.nbHits;
    console.log(`総レコード数: ${totalRecords}`);

    // 2. サンプルデータを取得（最初の20件）
    const sampleResult = await index.search('', {
      hitsPerPage: 20,
      attributesToRetrieve: ['name_text', 'prefe_text', 'gove_text', 'work_text', 'biddate_text'],
    });

    const sampleRecords = sampleResult.hits.map((hit: { name?: string; prefe?: string; gove?: string; work_type?: string; biddate?: string }) => ({
      name: hit.name_text,
      prefecture: hit.prefe_text,
      government: hit.gove_text,
      workType: hit.work_text,
      bidDate: hit.biddate_text,
    }));

    // 3. 特定キーワードでの検索テスト
    const testKeywords = ['計画策定', '都市計画', '調査', '設計', '長寿命化'];
    const keywordTests = [];

    for (const keyword of testKeywords) {
      const result = await index.search(`"${keyword}"`, {
        hitsPerPage: 0,
        attributesToRetrieve: [],
      });
      keywordTests.push({
        keyword,
        hitCount: result.nbHits,
      });
      console.log(`キーワード「${keyword}」: ${result.nbHits}件`);
    }

    // 4. NOT検索のテスト
    const notKeywordTests = [];
    for (const keyword of testKeywords) {
      const result = await index.search(`"${keyword}" -工事`, {
        hitsPerPage: 0,
        attributesToRetrieve: [],
      });
      notKeywordTests.push({
        keyword: `${keyword} -工事`,
        hitCount: result.nbHits,
      });
      console.log(`キーワード「${keyword} -工事」: ${result.nbHits}件`);
    }

    const stats = {
      totalRecords,
      sampleRecords,
      keywordTests,
      notKeywordTests,
      indexName,
      timestamp: new Date().toISOString(),
    };

    console.log('Algolia統計情報取得完了:', stats);

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Algolia統計情報取得エラー:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Algolia統計情報の取得に失敗しました', details: errorMessage },
      { status: 500 }
    );
  }
}

