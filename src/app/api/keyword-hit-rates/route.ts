import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// キーワードヒット率の取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: hitRates, error } = await supabase
      .from('keyword_hit_rates')
      .select('*')
      .eq('user_id', userId)
      .order('hit_rate', { ascending: false });

    if (error) {
      console.error('キーワードヒット率取得エラー:', error);
      return NextResponse.json({ error: 'キーワードヒット率の取得に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({ hitRates });
  } catch (error) {
    console.error('キーワードヒット率取得APIエラー:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

// キーワードヒット率の更新
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, keyword, hitCount, searchCount } = body;

    if (!userId || !keyword || hitCount === undefined || searchCount === undefined) {
      return NextResponse.json({ error: 'userId, keyword, hitCount, searchCount は必須です' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 既存のレコードを取得または新規作成
    const { data: existingRecord, error: fetchError } = await supabase
      .from('keyword_hit_rates')
      .select('*')
      .eq('user_id', userId)
      .eq('keyword', keyword)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('既存レコード取得エラー:', fetchError);
      return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 });
    }

    const newHitCount = existingRecord ? existingRecord.hit_count + hitCount : hitCount;
    const newSearchCount = existingRecord ? existingRecord.search_count + searchCount : searchCount;

    if (existingRecord) {
      // 既存レコードを更新
      const { data, error } = await supabase
        .from('keyword_hit_rates')
        .update({
          hit_count: newHitCount,
          search_count: newSearchCount,
          last_search_date: new Date().toISOString()
        })
        .eq('id', existingRecord.id)
        .select()
        .single();

      if (error) {
        console.error('キーワードヒット率更新エラー:', error);
        return NextResponse.json({ error: 'キーワードヒット率の更新に失敗しました' }, { status: 500 });
      }

      return NextResponse.json({ success: true, hitRate: data });
    } else {
      // 新規レコードを作成
      const { data, error } = await supabase
        .from('keyword_hit_rates')
        .insert({
          user_id: userId,
          keyword,
          hit_count: newHitCount,
          search_count: newSearchCount,
          last_search_date: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('キーワードヒット率作成エラー:', error);
        return NextResponse.json({ error: 'キーワードヒット率の作成に失敗しました' }, { status: 500 });
      }

      return NextResponse.json({ success: true, hitRate: data });
    }
  } catch (error) {
    console.error('キーワードヒット率更新APIエラー:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
