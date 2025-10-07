import algoliasearch from 'algoliasearch/lite';

// Algolia設定
export const algoliaConfig = {
  appId: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID!,
  searchKey: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY!,
  adminKey: process.env.ALGOLIA_ADMIN_KEY!, // サーバーサイド用
  indexName: process.env.NEXT_PUBLIC_ALGOLIA_INDEX!,
};

// 検索クライアント（フロントエンド用）
export const searchClient = algoliasearch(
  algoliaConfig.appId,
  algoliaConfig.searchKey
);

// 管理クライアント（サーバーサイド用）
export const adminClient = algoliasearch(
  algoliaConfig.appId,
  algoliaConfig.adminKey
);

// インデックス設定
export const indexSettings = {
  // メインインデックスの設定
  main: {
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
  },
  
  // レプリカインデックスの設定
  replicas: {
    biddate_desc: {
      // 入札期限の降順（新しい順）
      customRanking: ['desc(biddate_text)'],
      searchableAttributes: [
        'name_text',
        'work_text', 
        'dep_text',
        'cont_text',
        'prefe_text',
        'gove_text',
        'skey_text',
      ],
      attributesForFaceting: [
        'searchable(prefe_text)',
        'searchable(gove_text)',
        'searchable(work_text)',
        'searchable(dep_text)',
      ],
      advancedSyntax: true,        // OR検索を有効にする
    },
    biddate_asc: {
      // 入札期限の昇順（古い順）
      customRanking: ['asc(biddate_text)'],
      searchableAttributes: [
        'name_text',
        'work_text',
        'dep_text', 
        'cont_text',
        'prefe_text',
        'gove_text',
        'skey_text',
      ],
      attributesForFaceting: [
        'searchable(prefe_text)',
        'searchable(gove_text)',
        'searchable(work_text)',
        'searchable(dep_text)',
      ],
      advancedSyntax: true,        // OR検索を有効にする
    },
  },
};

// インデックス名の取得
export const getIndexName = (replica?: 'biddate_desc' | 'biddate_asc') => {
  const baseName = algoliaConfig.indexName;
  return replica ? `${baseName}_${replica}` : baseName;
};

// レプリカインデックスの作成
export const createReplicaIndexes = async () => {
  try {
    const mainIndex = adminClient.initIndex(algoliaConfig.indexName);
    
    // メインインデックスの設定を適用
    await mainIndex.setSettings(indexSettings.main);
    
    // レプリカインデックスの作成
    for (const [replicaName, settings] of Object.entries(indexSettings.replicas)) {
      const replicaIndexName = `${algoliaConfig.indexName}_${replicaName}`;
      const replicaIndex = adminClient.initIndex(replicaIndexName);
      
      // レプリカとして設定
      await mainIndex.setSettings({
        replicas: [
          ...(await mainIndex.getSettings()).replicas || [],
          replicaIndexName
        ]
      });
      
      // レプリカの設定を適用
      await replicaIndex.setSettings(settings);
      
      console.log(`レプリカインデックス ${replicaIndexName} を作成しました`);
    }
    
    console.log('Algolia検索の最適化が完了しました');
  } catch (error) {
    console.error('レプリカインデックスの作成に失敗しました:', error);
    throw error;
  }
};

// 検索結果の最適化
export const optimizeSearchResults = (hits: any[]) => {
  return hits.map(hit => ({
    ...hit,
    // 入札期限のフォーマット
    formattedBiddate: hit.biddate_text ? new Date(hit.biddate_text).toLocaleDateString('ja-JP') : '未設定',
    // 関連度スコアの正規化
    normalizedScore: hit._score ? Math.round(hit._score * 100) / 100 : 0,
    // キーワードのハイライト用配列
    keywords: hit.skey_text || [],
  }));
};
