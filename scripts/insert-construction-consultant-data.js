const { createClient } = require('@supabase/supabase-js');

// 環境変数を読み込み
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase環境変数が設定されていません');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// 建設コンサルタント業務のデータ
const constructionConsultantData = [
  // 設計・測量・地質調査
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '建築設計', keyword_value: '建築設計', not_keyword_value: '土木設計' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '土木設計', keyword_value: '土木設計', not_keyword_value: '建築設計' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '設備設計', keyword_value: '設備設計', not_keyword_value: '構造設計' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '測量', keyword_value: '測量', not_keyword_value: '設計' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '設計・測量・地質調査', field_name: '地質調査', keyword_value: '地質調査', not_keyword_value: '環境調査' },
  
  // 都市計画・まちづくり
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: '都市計画', keyword_value: '都市計画', not_keyword_value: '農村計画' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: 'まちづくり', keyword_value: 'まちづくり', not_keyword_value: '都市計画' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: '景観計画', keyword_value: '景観計画', not_keyword_value: '交通計画' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '都市計画・まちづくり', field_name: '交通計画', keyword_value: '交通計画', not_keyword_value: '景観計画' },
  
  // 環境・防災
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '環境・防災', field_name: '環境アセスメント', keyword_value: '環境アセスメント', not_keyword_value: '防災計画' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '環境・防災', field_name: '防災計画', keyword_value: '防災計画', not_keyword_value: '環境アセスメント' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: '環境・防災', field_name: '水質調査', keyword_value: '水質調査', not_keyword_value: '大気調査' },
  
  // コンサルティング
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: 'コンサルティング', field_name: '政策立案支援', keyword_value: '政策立案支援', not_keyword_value: '技術支援' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: 'コンサルティング', field_name: '技術支援', keyword_value: '技術支援', not_keyword_value: '政策立案支援' },
  { category_type: '建設コンサルタント業務', category_name: '建設コンサルタント業務', subcategory_name: 'コンサルティング', field_name: '住民参加支援', keyword_value: '住民参加支援', not_keyword_value: '行政支援' }
];

async function insertData() {
  try {
    console.log('建設コンサルタント業務のデータを挿入中...');
    
    const { data, error } = await supabase
      .from('taxonomy_data')
      .insert(constructionConsultantData);

    if (error) {
      console.error('データ挿入エラー:', error);
      return;
    }

    console.log('データ挿入完了:', data);
    console.log(`挿入されたレコード数: ${constructionConsultantData.length}`);
    
  } catch (error) {
    console.error('エラー:', error);
  }
}

insertData();
