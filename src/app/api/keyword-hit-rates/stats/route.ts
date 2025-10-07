import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 期間別キーワードヒット率統計の取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const period = searchParams.get('period') || '1month'; // 1month, 3months, 6months, 1year

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 期間に応じた日付を計算
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case '1month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        break;
      case '3months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        break;
      case '6months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
        break;
      case '1year':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        break;
      default:
        return NextResponse.json({ error: 'Invalid period. Use: 1month, 3months, 6months, 1year' }, { status: 400 });
    }

    // 期間内のキーワードヒット率データを取得
    const { data: hitRates, error } = await supabase
      .from('keyword_hit_rates')
      .select('*')
      .eq('user_id', userId)
      .gte('last_search_date', startDate.toISOString())
      .order('hit_rate', { ascending: false });

    if (error) {
      console.error('キーワードヒット率統計取得エラー:', error);
      return NextResponse.json({ error: 'キーワードヒット率統計の取得に失敗しました' }, { status: 500 });
    }

    // 統計データを計算
    const stats = {
      period,
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
      totalKeywords: hitRates.length,
      totalSearches: hitRates.reduce((sum, rate) => sum + rate.search_count, 0),
      totalHits: hitRates.reduce((sum, rate) => sum + rate.hit_count, 0),
      averageHitRate: hitRates.length > 0 
        ? hitRates.reduce((sum, rate) => sum + rate.hit_rate, 0) / hitRates.length 
        : 0,
      topPerformingKeywords: hitRates
        .filter(rate => rate.search_count >= 3) // 3回以上検索されたキーワードのみ
        .slice(0, 10)
        .map(rate => ({
          keyword: rate.keyword,
          hitRate: rate.hit_rate,
          hitCount: rate.hit_count,
          searchCount: rate.search_count,
          lastSearchDate: rate.last_search_date
        })),
      lowPerformingKeywords: hitRates
        .filter(rate => rate.search_count >= 3 && rate.hit_rate < 1.0) // 平均ヒット数1件/回未満
        .slice(0, 10)
        .map(rate => ({
          keyword: rate.keyword,
          hitRate: rate.hit_rate,
          hitCount: rate.hit_count,
          searchCount: rate.search_count,
          lastSearchDate: rate.last_search_date
        })),
      hitRateDistribution: {
        excellent: hitRates.filter(rate => rate.hit_rate >= 10.0).length, // 10件/回以上
        good: hitRates.filter(rate => rate.hit_rate >= 5.0 && rate.hit_rate < 10.0).length, // 5-9件/回
        average: hitRates.filter(rate => rate.hit_rate >= 1.0 && rate.hit_rate < 5.0).length, // 1-4件/回
        poor: hitRates.filter(rate => rate.hit_rate < 1.0).length // 1件/回未満
      },
      monthlyTrend: await getMonthlyTrend(userId, startDate, now)
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('キーワードヒット率統計APIエラー:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

// 月別トレンドデータを取得
async function getMonthlyTrend(userId: string, startDate: Date, endDate: Date) {
  try {
    const { data: monthlyData, error } = await supabase
      .from('keyword_hit_rates')
      .select('last_search_date, hit_rate, search_count, hit_count')
      .eq('user_id', userId)
      .gte('last_search_date', startDate.toISOString())
      .lte('last_search_date', endDate.toISOString())
      .order('last_search_date', { ascending: true });

    if (error) {
      console.error('月別トレンド取得エラー:', error);
      return [];
    }

    // 月別にデータをグループ化
    const monthlyGroups: { [key: string]: any[] } = {};
    
    monthlyData.forEach(rate => {
      const date = new Date(rate.last_search_date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyGroups[monthKey]) {
        monthlyGroups[monthKey] = [];
      }
      monthlyGroups[monthKey].push(rate);
    });

    // 各月の統計を計算
    const trend = Object.entries(monthlyGroups).map(([month, rates]) => {
      const totalSearches = rates.reduce((sum, rate) => sum + rate.search_count, 0);
      const totalHits = rates.reduce((sum, rate) => sum + rate.hit_count, 0);
      const averageHitRate = rates.reduce((sum, rate) => sum + rate.hit_rate, 0) / rates.length;
      
      return {
        month,
        totalKeywords: rates.length,
        totalSearches,
        totalHits,
        averageHitRate,
        hitRate: totalSearches > 0 ? totalHits / totalSearches : 0
      };
    });

    return trend.sort((a, b) => a.month.localeCompare(b.month));
  } catch (error) {
    console.error('月別トレンド計算エラー:', error);
    return [];
  }
}
