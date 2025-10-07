'use client'

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, BarChart3, Target, Calendar, Activity } from 'lucide-react';

// Minimal styled primitives
function cx(...cls: (string | false | null | undefined)[]) { return cls.filter(Boolean).join(" "); }
const Card = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("rounded-xl bg-white shadow-md border border-gray-200 hover:border-blue-300", p.className)} />;
const CardHeader = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("px-6 pt-6", p.className)} />;
const CardTitle = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("text-lg font-bold text-gray-900", p.className)} />;
const CardContent = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("p-6", p.className)} />;

interface KeywordStats {
  period: string;
  startDate: string;
  endDate: string;
  totalKeywords: number;
  totalSearches: number;
  totalHits: number;
  averageHitRate: number;
  topPerformingKeywords: Array<{
    keyword: string;
    hitRate: number; // 平均ヒット数（件/回）
    hitCount: number;
    searchCount: number;
    lastSearchDate: string;
  }>;
  lowPerformingKeywords: Array<{
    keyword: string;
    hitRate: number; // 平均ヒット数（件/回）
    hitCount: number;
    searchCount: number;
    lastSearchDate: string;
  }>;
  hitRateDistribution: {
    excellent: number;
    good: number;
    average: number;
    poor: number;
  };
  monthlyTrend: Array<{
    month: string;
    totalKeywords: number;
    totalSearches: number;
    totalHits: number;
    averageHitRate: number;
    hitRate: number; // 平均ヒット数（件/回）
  }>;
}

interface KeywordStatsChartProps {
  stats: KeywordStats;
  loading?: boolean;
}

export default function KeywordStatsChart({ stats, loading = false }: KeywordStatsChartProps) {
  if (loading) {
    return (
      <Card>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const periodLabels = {
    '1month': '過去1か月',
    '3months': '過去3か月',
    '6months': '過去半年',
    '1year': '過去1年'
  };

  const getHitRateColor = (hitRate: number) => {
    if (hitRate >= 0.8) return 'text-green-600 bg-green-50 border-green-200';
    if (hitRate >= 0.5) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (hitRate >= 0.2) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getHitRateLabel = (hitRate: number) => {
    if (hitRate >= 0.8) return '優秀';
    if (hitRate >= 0.5) return '良好';
    if (hitRate >= 0.2) return '普通';
    return '要改善';
  };

  return (
    <div className="space-y-6">
      {/* 期間ヘッダー */}
      <div className="text-center">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          {periodLabels[stats.period as keyof typeof periodLabels]}の統計
        </h3>
        <p className="text-sm text-gray-600">
          {new Date(stats.startDate).toLocaleDateString('ja-JP')} ～ {new Date(stats.endDate).toLocaleDateString('ja-JP')}
        </p>
      </div>

      {/* 基本統計 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            基本統計
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.totalKeywords}</div>
              <div className="text-sm text-gray-600">キーワード数</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.totalSearches}</div>
              <div className="text-sm text-gray-600">検索回数</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats.totalHits}</div>
              <div className="text-sm text-gray-600">ヒット数</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {stats.averageHitRate.toFixed(1)}件/回
              </div>
              <div className="text-sm text-gray-600">平均ヒット数</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ヒット率分布 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-green-600" />
            平均ヒット数分布
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-xl font-bold text-green-600">{stats.hitRateDistribution.excellent}</div>
              <div className="text-sm text-gray-600">優秀 (10件/回以上)</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-xl font-bold text-blue-600">{stats.hitRateDistribution.good}</div>
              <div className="text-sm text-gray-600">良好 (5-9件/回)</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-xl font-bold text-yellow-600">{stats.hitRateDistribution.average}</div>
              <div className="text-sm text-gray-600">普通 (1-4件/回)</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="text-xl font-bold text-red-600">{stats.hitRateDistribution.poor}</div>
              <div className="text-sm text-gray-600">要改善 (1件/回未満)</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* トップパフォーマンスキーワード */}
      {stats.topPerformingKeywords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              高パフォーマンスキーワード
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topPerformingKeywords.map((keyword, index) => (
                <motion.div
                  key={keyword.keyword}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{keyword.keyword}</div>
                    <div className="text-sm text-gray-500">
                      {keyword.hitCount}件 / {keyword.searchCount}回検索
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((keyword.hitRate / 20) * 100, 100)}%` }}
                      />
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">
                        {keyword.hitRate.toFixed(1)}件/回
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 低パフォーマンスキーワード */}
      {stats.lowPerformingKeywords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              要改善キーワード
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.lowPerformingKeywords.map((keyword, index) => (
                <motion.div
                  key={keyword.keyword}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{keyword.keyword}</div>
                    <div className="text-sm text-gray-500">
                      {keyword.hitCount}件 / {keyword.searchCount}回検索
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-red-400 to-red-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((keyword.hitRate / 20) * 100, 100)}%` }}
                      />
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-red-600">
                        {keyword.hitRate.toFixed(1)}件/回
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 月別トレンド */}
      {stats.monthlyTrend.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              月別トレンド
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.monthlyTrend.map((month, index) => (
                <motion.div
                  key={month.month}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">
                      {month.month.replace('-', '年')}月
                    </div>
                    <div className="text-sm text-gray-500">
                      {month.totalKeywords}キーワード / {month.totalSearches}回検索
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm text-gray-500">平均ヒット数</div>
                      <div className="font-bold text-purple-600">
                        {month.hitRate.toFixed(1)}件/回
                      </div>
                    </div>
                    <div className="w-24 bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-purple-400 to-blue-400 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((month.hitRate / 20) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
