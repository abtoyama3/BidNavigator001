// Algoliaに都道府県データをアップロードするスクリプト
const algoliasearch = require('algoliasearch');

// 日本の都道府県データ（47都道府県）
const PREFECTURES = [
  // 北海道・東北地方
  { code: '01', name: '北海道', region: '北海道・東北' },
  { code: '02', name: '青森県', region: '北海道・東北' },
  { code: '03', name: '岩手県', region: '北海道・東北' },
  { code: '04', name: '宮城県', region: '北海道・東北' },
  { code: '05', name: '秋田県', region: '北海道・東北' },
  { code: '06', name: '山形県', region: '北海道・東北' },
  { code: '07', name: '福島県', region: '北海道・東北' },
  
  // 関東地方
  { code: '08', name: '茨城県', region: '関東' },
  { code: '09', name: '栃木県', region: '関東' },
  { code: '10', name: '群馬県', region: '関東' },
  { code: '11', name: '埼玉県', region: '関東' },
  { code: '12', name: '千葉県', region: '関東' },
  { code: '13', name: '東京都', region: '関東' },
  { code: '14', name: '神奈川県', region: '関東' },
  
  // 中部地方
  { code: '15', name: '新潟県', region: '中部' },
  { code: '16', name: '富山県', region: '中部' },
  { code: '17', name: '石川県', region: '中部' },
  { code: '18', name: '福井県', region: '中部' },
  { code: '19', name: '山梨県', region: '中部' },
  { code: '20', name: '長野県', region: '中部' },
  { code: '21', name: '岐阜県', region: '中部' },
  { code: '22', name: '静岡県', region: '中部' },
  { code: '23', name: '愛知県', region: '中部' },
  
  // 近畿地方
  { code: '24', name: '三重県', region: '近畿' },
  { code: '25', name: '滋賀県', region: '近畿' },
  { code: '26', name: '京都府', region: '近畿' },
  { code: '27', name: '大阪府', region: '近畿' },
  { code: '28', name: '兵庫県', region: '近畿' },
  { code: '29', name: '奈良県', region: '近畿' },
  { code: '30', name: '和歌山県', region: '近畿' },
  
  // 中国地方
  { code: '31', name: '鳥取県', region: '中国' },
  { code: '32', name: '島根県', region: '中国' },
  { code: '33', name: '岡山県', region: '中国' },
  { code: '34', name: '広島県', region: '中国' },
  { code: '35', name: '山口県', region: '中国' },
  
  // 四国地方
  { code: '36', name: '徳島県', region: '四国' },
  { code: '37', name: '香川県', region: '四国' },
  { code: '38', name: '愛媛県', region: '四国' },
  { code: '39', name: '高知県', region: '四国' },
  
  // 九州・沖縄地方
  { code: '40', name: '福岡県', region: '九州・沖縄' },
  { code: '41', name: '佐賀県', region: '九州・沖縄' },
  { code: '42', name: '長崎県', region: '九州・沖縄' },
  { code: '43', name: '熊本県', region: '九州・沖縄' },
  { code: '44', name: '大分県', region: '九州・沖縄' },
  { code: '45', name: '宮崎県', region: '九州・沖縄' },
  { code: '46', name: '鹿児島県', region: '九州・沖縄' },
  { code: '47', name: '沖縄県', region: '九州・沖縄' },
];

// 環境変数からAlgoliaの設定を取得
const ALGOLIA_APP_ID = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
const ALGOLIA_ADMIN_KEY = process.env.ALGOLIA_ADMIN_KEY; // 管理用キー（Search-Only Keyではない）
const ALGOLIA_INDEX_NAME = process.env.NEXT_PUBLIC_ALGOLIA_INDEX;

if (!ALGOLIA_APP_ID || !ALGOLIA_ADMIN_KEY || !ALGOLIA_INDEX_NAME) {
  console.error('❌ 環境変数が設定されていません:');
  console.error('NEXT_PUBLIC_ALGOLIA_APP_ID:', !!ALGOLIA_APP_ID);
  console.error('ALGOLIA_ADMIN_KEY:', !!ALGOLIA_ADMIN_KEY);
  console.error('NEXT_PUBLIC_ALGOLIA_INDEX:', !!ALGOLIA_INDEX_NAME);
  process.exit(1);
}

// Algoliaクライアントの初期化
const client = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY);
const index = client.initIndex(ALGOLIA_INDEX_NAME);

async function uploadPrefectures() {
  try {
    console.log('🚀 都道府県データのアップロードを開始...');
    
    // 都道府県データをAlgolia形式に変換
    const records = PREFECTURES.map(prefecture => ({
      objectID: `prefecture_${prefecture.code}`,
      type: 'prefecture',
      prefecture_code: prefecture.code,
      prefecture_name: prefecture.name,
      region: prefecture.region,
      // 検索用のフィールド
      searchable_text: `${prefecture.name} ${prefecture.region}`,
      // フィルタ用のフィールド
      prefe: prefecture.name, // 既存のフィルタと互換性を保つ
    }));

    // バッチでアップロード
    const { taskID } = await index.saveObjects(records);
    console.log(`✅ 都道府県データのアップロード完了 (Task ID: ${taskID})`);
    
    // 設定の更新
    await index.setSettings({
      searchableAttributes: [
        'prefecture_name',
        'region',
        'searchable_text'
      ],
      attributesForFaceting: [
        'searchable(prefe)',
        'searchable(region)'
      ],
      customRanking: [
        'desc(prefecture_code)'
      ]
    });
    
    console.log('✅ インデックス設定の更新完了');
    console.log(`📊 アップロードされた都道府県数: ${records.length}`);
    
  } catch (error) {
    console.error('❌ アップロード中にエラーが発生しました:', error);
    process.exit(1);
  }
}

// スクリプト実行
uploadPrefectures();
