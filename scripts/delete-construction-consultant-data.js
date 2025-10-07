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

async function deleteData() {
  try {
    console.log('建設コンサルタント業務のデータを削除中...');
    
    const { data, error } = await supabase
      .from('taxonomy_data')
      .delete()
      .eq('category_name', '建設コンサルタント業務');

    if (error) {
      console.error('データ削除エラー:', error);
      return;
    }

    console.log('データ削除完了:', data);
    console.log('建設コンサルタント業務のデータを削除しました');
    
  } catch (error) {
    console.error('エラー:', error);
  }
}

deleteData();

