const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabaseクライアントの初期化
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabaseの環境変数が設定されていません');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupPrefectures() {
  try {
    console.log('都道府県データのセットアップを開始...');
    
    // 都道府県データの読み込み
    const prefecturesData = [
      // 北海道・東北地方
      { name: '北海道', region: '北海道' },
      { name: '青森県', region: '東北' },
      { name: '岩手県', region: '東北' },
      { name: '宮城県', region: '東北' },
      { name: '秋田県', region: '東北' },
      { name: '山形県', region: '東北' },
      { name: '福島県', region: '東北' },
      
      // 関東地方
      { name: '茨城県', region: '関東' },
      { name: '栃木県', region: '関東' },
      { name: '群馬県', region: '関東' },
      { name: '埼玉県', region: '関東' },
      { name: '千葉県', region: '関東' },
      { name: '東京都', region: '関東' },
      { name: '神奈川県', region: '関東' },
      
      // 中部地方
      { name: '新潟県', region: '中部' },
      { name: '富山県', region: '中部' },
      { name: '石川県', region: '中部' },
      { name: '福井県', region: '中部' },
      { name: '山梨県', region: '中部' },
      { name: '長野県', region: '中部' },
      { name: '岐阜県', region: '中部' },
      { name: '静岡県', region: '中部' },
      { name: '愛知県', region: '中部' },
      
      // 近畿地方
      { name: '三重県', region: '近畿' },
      { name: '滋賀県', region: '近畿' },
      { name: '京都府', region: '近畿' },
      { name: '大阪府', region: '近畿' },
      { name: '兵庫県', region: '近畿' },
      { name: '奈良県', region: '近畿' },
      { name: '和歌山県', region: '近畿' },
      
      // 中国地方
      { name: '鳥取県', region: '中国' },
      { name: '島根県', region: '中国' },
      { name: '岡山県', region: '中国' },
      { name: '広島県', region: '中国' },
      { name: '山口県', region: '中国' },
      
      // 四国地方
      { name: '徳島県', region: '四国' },
      { name: '香川県', region: '四国' },
      { name: '愛媛県', region: '四国' },
      { name: '高知県', region: '四国' },
      
      // 九州・沖縄地方
      { name: '福岡県', region: '九州・沖縄' },
      { name: '佐賀県', region: '九州・沖縄' },
      { name: '長崎県', region: '九州・沖縄' },
      { name: '熊本県', region: '九州・沖縄' },
      { name: '大分県', region: '九州・沖縄' },
      { name: '宮崎県', region: '九州・沖縄' },
      { name: '鹿児島県', region: '九州・沖縄' },
      { name: '沖縄県', region: '九州・沖縄' }
    ];
    
    // 既存の都道府県データを削除
    console.log('既存の都道府県データを削除中...');
    const { error: deleteError } = await supabase
      .from('prefectures')
      .delete()
      .neq('id', 0); // すべてのレコードを削除
    
    if (deleteError) {
      console.error('都道府県データの削除エラー:', deleteError);
      throw deleteError;
    }
    
    // 都道府県データを挿入
    console.log('都道府県データを挿入中...');
    const { data, error } = await supabase
      .from('prefectures')
      .insert(prefecturesData);
    
    if (error) {
      console.error('都道府県データの挿入エラー:', error);
      throw error;
    }
    
    console.log(`都道府県データの挿入が完了しました: ${prefecturesData.length}件`);
    
    // 挿入されたデータを確認
    const { data: insertedData, error: selectError } = await supabase
      .from('prefectures')
      .select('*')
      .order('id');
    
    if (selectError) {
      console.error('都道府県データの確認エラー:', selectError);
      throw selectError;
    }
    
    console.log('挿入された都道府県データ:');
    insertedData.forEach(pref => {
      console.log(`  ${pref.id}: ${pref.name} (${pref.region})`);
    });
    
    console.log('都道府県データのセットアップが完了しました');
    
  } catch (error) {
    console.error('都道府県データのセットアップエラー:', error);
    process.exit(1);
  }
}

// スクリプト実行
setupPrefectures();
