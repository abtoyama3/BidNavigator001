const algoliasearch = require('algoliasearch');
require('dotenv').config({ path: '.env.local' });

// Algolia設定
const algoliaConfig = {
  appId: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  adminKey: process.env.ALGOLIA_ADMIN_KEY,
  indexName: process.env.NEXT_PUBLIC_ALGOLIA_INDEX,
};

async function setupAlgolia() {
  if (!algoliaConfig.appId || !algoliaConfig.adminKey || !algoliaConfig.indexName) {
    console.error('Algolia環境変数が設定されていません');
    console.log('必要な環境変数:');
    console.log('- NEXT_PUBLIC_ALGOLIA_APP_ID:', algoliaConfig.appId ? '設定済み' : '未設定');
    console.log('- ALGOLIA_ADMIN_KEY:', algoliaConfig.adminKey ? '設定済み' : '未設定');
    console.log('- NEXT_PUBLIC_ALGOLIA_INDEX:', algoliaConfig.indexName ? '設定済み' : '未設定');
    process.exit(1);
  }

  const adminClient = algoliasearch(algoliaConfig.appId, algoliaConfig.adminKey);
  const index = adminClient.initIndex(algoliaConfig.indexName);

  try {
    console.log('Algoliaインデックス設定を開始...');

    // 現在の設定を確認
    const currentSettings = await index.getSettings();
    console.log('現在の設定:', JSON.stringify(currentSettings, null, 2));

    // 新しい設定を適用
    const newSettings = {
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

    await index.setSettings(newSettings);
    console.log('Algoliaインデックス設定が完了しました');

    // 設定を確認
    const updatedSettings = await index.getSettings();
    console.log('更新後の設定:', JSON.stringify(updatedSettings, null, 2));

    // テスト検索
    const testSearch = await index.search('工事', { hitsPerPage: 3 });
    console.log('テスト検索結果:', {
      nbHits: testSearch.nbHits,
      hits: testSearch.hits.map(hit => ({
        name: hit.name_text,
        prefe: hit.prefe_text,
        work: hit.work_text
      }))
    });

  } catch (error) {
    console.error('Algolia設定エラー:', error);
    process.exit(1);
  }
}

// スクリプト実行
setupAlgolia();
