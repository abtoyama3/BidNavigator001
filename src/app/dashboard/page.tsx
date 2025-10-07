'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
  Search,
  Star,
  Clock,
  TrendingUp,
  Target,
  Bell,
  FileSpreadsheet,
  Calendar,
  BarChart3,
  Users,
  Building2,
  Settings,
  Plus,
  Eye,
  Download,
  Filter,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Zap,
  User
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  totalSearches: number;
  totalFavorites: number;
  totalKeywords: number;
  recentHits: number;
  monthlyHits: number;
  hitRate: number;
}

interface RecentSearch {
  id: string;
  query: string;
  results_count: number;
  created_at: string;
}

interface RecentFavorite {
  id: string;
  title: string;
  company_name: string;
  created_at: string;
}

interface KeywordStats {
  keyword: string;
  hit_count: number;
  last_hit: string;
}

interface SubscriptionInfo {
  status: string;
  plan: string;
  current_period_end: string;
  billing_cycle: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [recentFavorites, setRecentFavorites] = useState<RecentFavorite[]>([]);
  const [keywordStats, setKeywordStats] = useState<KeywordStats[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);

  useEffect(() => {
    // デモ用: 認証チェックを一時的に無効化
    // if (!authLoading && !user) {
    //   router.push('/auth');
    //   return;
    // }

    // デモ用: モックデータを表示
    if (!user) {
      setStats({
        totalSearches: 25,
        totalFavorites: 8,
        totalKeywords: 5,
        recentHits: 12,
        monthlyHits: 45,
        hitRate: 78
      });
      
      // モック検索履歴
      setRecentSearches([
        {
          id: '1',
          query: '工事 東京都',
          results_count: 15,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          query: 'システム開発 大阪府',
          results_count: 8,
          created_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: '3',
          query: 'コンサルティング 神奈川県',
          results_count: 12,
          created_at: new Date(Date.now() - 172800000).toISOString()
        }
      ]);
      
      // モックお気に入り
      setRecentFavorites([
        {
          id: '1',
          title: '東京都庁舎改修工事',
          company_name: '東京都',
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          title: '大阪市役所システム更新',
          company_name: '大阪市',
          created_at: new Date(Date.now() - 86400000).toISOString()
        }
      ]);
      
      // モックキーワード統計
      setKeywordStats([
        { keyword: '工事', hit_count: 15, last_hit: new Date().toISOString() },
        { keyword: 'システム開発', hit_count: 8, last_hit: new Date(Date.now() - 86400000).toISOString() },
        { keyword: 'コンサルティング', hit_count: 12, last_hit: new Date(Date.now() - 172800000).toISOString() }
      ]);
      
      // モックサブスクリプション
      setSubscription({
        status: 'active',
        plan: 'standard',
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        billing_cycle: 'monthly'
      });
      
      setLoading(false);
      return;
    }

    if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading, router]);

  const fetchDashboardData = async () => {
    if (!supabase || !user) return;

    try {
      // 統計データを取得
      const [searchHistoryResult, favoritesResult, keywordsResult, subscriptionResult] = await Promise.all([
        supabase
          .from('user_search_history')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('user_favorites')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5),
        
        supabase
          .from('user_keywords')
          .select('*')
          .eq('user_id', user.id),
        
        supabase
          .from('user_subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .single()
      ]);

      // 統計を計算
      const searchHistory = searchHistoryResult.data || [];
      const favorites = favoritesResult.data || [];
      const keywords = keywordsResult.data || [];
      const subscriptionData = subscriptionResult.data;

      // 今月のヒット数を計算
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const monthlyHits = searchHistory.filter(search => {
        const searchDate = new Date(search.created_at);
        return searchDate.getMonth() === currentMonth && searchDate.getFullYear() === currentYear;
      }).reduce((sum, search) => sum + (search.results_count || 0), 0);

      // 最近7日間のヒット数を計算
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentHits = searchHistory.filter(search => 
        new Date(search.created_at) >= sevenDaysAgo
      ).reduce((sum, search) => sum + (search.results_count || 0), 0);

      // ヒット率を計算
      const totalSearches = searchHistory.length;
      const successfulSearches = searchHistory.filter(search => (search.results_count || 0) > 0).length;
      const hitRate = totalSearches > 0 ? (successfulSearches / totalSearches) * 100 : 0;

      setStats({
        totalSearches,
        totalFavorites: favorites.length,
        totalKeywords: keywords.length,
        recentHits,
        monthlyHits,
        hitRate: Math.round(hitRate)
      });

      setRecentSearches(searchHistory.slice(0, 5));
      setRecentFavorites(favorites);

      // キーワード統計を計算
      const keywordStatsData = keywords.map(keyword => ({
        keyword: keyword.keyword,
        hit_count: searchHistory.filter(search => 
          search.query?.toLowerCase().includes(keyword.keyword.toLowerCase())
        ).length,
        last_hit: searchHistory.find(search => 
          search.query?.toLowerCase().includes(keyword.keyword.toLowerCase())
        )?.created_at || ''
      }));

      setKeywordStats(keywordStatsData);

      if (subscriptionData) {
        setSubscription({
          status: subscriptionData.status,
          plan: subscriptionData.plan_id,
          current_period_end: subscriptionData.current_period_end,
          billing_cycle: subscriptionData.billing_cycle
        });
      }

    } catch (error) {
      console.error('ダッシュボードデータの取得に失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSubscriptionStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'past_due':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getSubscriptionStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'アクティブ';
      case 'past_due':
        return '支払い遅延';
      case 'cancelled':
        return 'キャンセル';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 text-gray-900">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    ダッシュボード
                  </h1>
                  <p className="text-sm text-gray-600">BidNavigaterの利用状況</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/search"
                className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>検索</span>
              </Link>
              <Link
                href="/settings"
                className="flex items-center space-x-2 text-gray-600 hover:text-cyan-600 transition-colors"
              >
                <Settings className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* メインコンテンツ */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl mx-auto"
          >
            {/* ウェルカムメッセージ */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                おかえりなさい、{user?.user_metadata?.username || 'デモユーザー'}さん
              </h2>
              <p className="text-gray-600">
                今日も入札情報の検索をお手伝いします
              </p>
              {!user && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-800 text-sm">
                    <strong>デモモード:</strong> 現在はサンプルデータを表示しています。実際の利用にはログインが必要です。
                  </p>
                </div>
              )}
            </div>

            {/* 統計カード */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">総検索回数</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.totalSearches || 0}</p>
                  </div>
                  <Search className="w-8 h-8 text-cyan-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">お気に入り</p>
                    <p className="text-3xl font-bold text-green-600">{stats?.totalFavorites || 0}</p>
                  </div>
                  <Star className="w-8 h-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">今月のヒット</p>
                    <p className="text-3xl font-bold text-blue-600">{stats?.monthlyHits || 0}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">ヒット率</p>
                    <p className="text-3xl font-bold text-purple-600">{stats?.hitRate || 0}%</p>
                  </div>
                  <Target className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* 左カラム */}
              <div className="lg:col-span-2 space-y-8">
                {/* クイックアクション */}
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">クイックアクション</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Link
                      href="/search"
                      className="flex items-center space-x-3 p-4 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition-colors"
                    >
                      <Search className="w-6 h-6 text-cyan-600" />
                      <div>
                        <p className="font-medium text-gray-900">新規検索</p>
                        <p className="text-sm text-gray-600">入札情報を検索</p>
                      </div>
                    </Link>
                    
                    <Link
                      href="/settings/keywords"
                      className="flex items-center space-x-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                    >
                      <Target className="w-6 h-6 text-green-600" />
                      <div>
                        <p className="font-medium text-gray-900">キーワード管理</p>
                        <p className="text-sm text-gray-600">検索キーワードを設定</p>
                      </div>
                    </Link>
                    
                    <Link
                      href="/favorites"
                      className="flex items-center space-x-3 p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors"
                    >
                      <Star className="w-6 h-6 text-yellow-600" />
                      <div>
                        <p className="font-medium text-gray-900">お気に入り</p>
                        <p className="text-sm text-gray-600">保存した案件を確認</p>
                      </div>
                    </Link>
                    
                    <Link
                      href="/profile"
                      className="flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                    >
                      <User className="w-6 h-6 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">プロフィール</p>
                        <p className="text-sm text-gray-600">アカウント情報を編集</p>
                      </div>
                    </Link>
                  </div>
                </div>

                {/* 最近の検索履歴 */}
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">最近の検索履歴</h3>
                    <Link
                      href="/search"
                      className="text-cyan-600 hover:text-cyan-500 text-sm font-medium transition-colors"
                    >
                      すべて表示 →
                    </Link>
                  </div>
                  
                  {recentSearches.length > 0 ? (
                    <div className="space-y-3">
                      {recentSearches.map((search) => (
                        <div key={search.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{search.query}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(search.created_at).toLocaleDateString('ja-JP')} - {search.results_count}件
                            </p>
                          </div>
                          <Link
                            href={`/search?q=${encodeURIComponent(search.query)}`}
                            className="text-cyan-600 hover:text-cyan-500 transition-colors"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>まだ検索履歴がありません</p>
                      <Link
                        href="/search"
                        className="text-cyan-600 hover:text-cyan-500 font-medium"
                      >
                        最初の検索を始める
                      </Link>
                    </div>
                  )}
                </div>

                {/* 最近のお気に入り */}
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">最近のお気に入り</h3>
                    <Link
                      href="/favorites"
                      className="text-cyan-600 hover:text-cyan-500 text-sm font-medium transition-colors"
                    >
                      すべて表示 →
                    </Link>
                  </div>
                  
                  {recentFavorites.length > 0 ? (
                    <div className="space-y-3">
                      {recentFavorites.map((favorite) => (
                        <div key={favorite.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 line-clamp-1">{favorite.title}</p>
                            <p className="text-sm text-gray-600">{favorite.company_name}</p>
                          </div>
                          <Star className="w-4 h-4 text-yellow-500" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <Star className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>お気に入りがありません</p>
                      <Link
                        href="/search"
                        className="text-cyan-600 hover:text-cyan-500 font-medium"
                      >
                        検索して案件を保存
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* 右カラム */}
              <div className="space-y-8">
                {/* サブスクリプション状況 */}
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">サブスクリプション</h3>
                  
                  {subscription ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">ステータス</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSubscriptionStatusColor(subscription.status)}`}>
                          {getSubscriptionStatusLabel(subscription.status)}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">プラン</span>
                        <span className="text-sm font-medium text-gray-900">{subscription.plan}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">請求サイクル</span>
                        <span className="text-sm font-medium text-gray-900">
                          {subscription.billing_cycle === 'yearly' ? '年額' : '月額'}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">有効期限</span>
                        <span className="text-sm font-medium text-gray-900">
                          {new Date(subscription.current_period_end).toLocaleDateString('ja-JP')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-400">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">アクティブなサブスクリプションがありません</p>
                    </div>
                  )}
                </div>

                {/* キーワード統計 */}
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">キーワード統計</h3>
                    <Link
                      href="/settings/keywords"
                      className="text-cyan-600 hover:text-cyan-500 text-sm font-medium transition-colors"
                    >
                      管理 →
                    </Link>
                  </div>
                  
                  {keywordStats.length > 0 ? (
                    <div className="space-y-3">
                      {keywordStats.slice(0, 5).map((keyword, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{keyword.keyword}</p>
                            <p className="text-xs text-gray-600">{keyword.hit_count}回ヒット</p>
                          </div>
                          <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-400">
                      <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">キーワードが登録されていません</p>
                    </div>
                  )}
                </div>

                {/* 利用状況 */}
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">今週の利用状況</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">検索回数</span>
                      <span className="text-sm font-medium text-gray-900">{stats?.totalSearches || 0}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">ヒット数</span>
                      <span className="text-sm font-medium text-gray-900">{stats?.recentHits || 0}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">お気に入り追加</span>
                      <span className="text-sm font-medium text-gray-900">{stats?.totalFavorites || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
