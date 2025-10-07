import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 環境変数が設定されていない場合はエラーハンドリング
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase環境変数が設定されていません。フリー検索機能は制限されます。');
}

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// 都道府県データの型定義
export interface Prefecture {
  id: number;
  code: string;
  name: string;
  region: string;
  created_at: string;
  updated_at: string;
}

// 都道府県データを取得する関数
export async function getPrefectures(): Promise<Prefecture[]> {
  if (!supabase) {
    console.warn('Supabaseが初期化されていません');
    return [];
  }

  const { data, error } = await supabase
    .from('prefectures')
    .select('*')
    .order('code', { ascending: true });

  if (error) {
    console.error('都道府県データの取得エラー:', error);
    throw error;
  }

  return data || [];
}

// 地域別に都道府県を取得する関数
export async function getPrefecturesByRegion(): Promise<Record<string, Prefecture[]>> {
  const prefectures = await getPrefectures();
  
  return prefectures.reduce((acc, prefecture) => {
    if (!acc[prefecture.region]) {
      acc[prefecture.region] = [];
    }
    acc[prefecture.region].push(prefecture);
    return acc;
  }, {} as Record<string, Prefecture[]>);
}

// 都道府県名で検索する関数
export async function searchPrefectures(query: string): Promise<Prefecture[]> {
  if (!supabase) {
    console.warn('Supabaseが初期化されていません');
    return [];
  }

  const { data, error } = await supabase
    .from('prefectures')
    .select('*')
    .ilike('name', `%${query}%`)
    .order('code', { ascending: true });

  if (error) {
    console.error('都道府県検索エラー:', error);
    throw error;
  }

  return data || [];
}
