'use client'

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, RefreshCw, CheckCircle2, AlertCircle, Clock, Database, BarChart3 } from 'lucide-react';
import KeywordStatsChart from '@/components/KeywordStatsChart';

// Minimal styled primitives
function cx(...cls: (string | false | null | undefined)[]) { return cls.filter(Boolean).join(" "); }
const Button = (p: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "solid"|"outline"|"ghost"; size?: "sm"|"md" }) => {
  const { className, variant = "solid", size = "md", ...rest } = p;
  const base = "inline-flex items-center justify-center rounded-xl transition-colors";
  const pad = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2";
  const style = variant === "solid" ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700" : variant === "outline" ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50";
  return <button className={cx(base, pad, style, className)} {...rest} />;
};
const Card = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("rounded-xl bg-white shadow-md border border-gray-200 hover:border-blue-300", p.className)} />;
const CardHeader = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("px-6 pt-6", p.className)} />;
const CardTitle = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("text-lg font-bold text-gray-900", p.className)} />;
const CardContent = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("p-6", p.className)} />;

interface TestResult {
  id: string;
  status: 'running' | 'completed' | 'failed';
  startTime: string;
  endTime?: string;
  processedUsers?: number;
  totalUsers?: number;
  errorMessage?: string;
  keywordHitRates?: Array<{
    keyword: string;
    hitRate: number;
    hitCount: number;
    searchCount: number;
  }>;
  runId?: string;
  searchResults?: Array<{
    keyword: string;
    query: string;
    results: any[];
  }>;
}

export default function RoutineWorkTestPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [loadingHitRates, setLoadingHitRates] = useState(false);
  const [keywordStatsData, setKeywordStatsData] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('1month');
  const [showStats, setShowStats] = useState(false);
  const [loadingResults, setLoadingResults] = useState(false);

  const runRoutineWorkTest = async () => {
    setIsRunning(true);
    const testId = `test_${Date.now()}`;
    const startTime = new Date().toISOString();
    
    // テスト開始を記録
    setTestResults(prev => [...prev, {
      id: testId,
      status: 'running',
      startTime,
    }]);

    try {
      const authToken = 'your_routine_work_secret_key';
      console.log('認証トークン:', authToken);
      
      const response = await fetch('/api/routine-work', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
      });

      const result = await response.json();
      
      if (response.ok) {
        // 成功
        setTestResults(prev => prev.map(test => 
          test.id === testId 
            ? {
                ...test,
                status: 'completed',
                endTime: new Date().toISOString(),
                processedUsers: result.processedUsers,
                totalUsers: result.processedUsers,
                runId: result.runId,
              }
            : test
        ));
      } else {
        // エラー
        setTestResults(prev => prev.map(test => 
          test.id === testId 
            ? {
                ...test,
                status: 'failed',
                endTime: new Date().toISOString(),
                errorMessage: result.error || 'Unknown error',
              }
            : test
        ));
      }
    } catch (error) {
      // ネットワークエラー
      setTestResults(prev => prev.map(test => 
        test.id === testId 
          ? {
              ...test,
              status: 'failed',
              endTime: new Date().toISOString(),
              errorMessage: error instanceof Error ? error.message : 'Network error',
            }
          : test
      ));
    } finally {
      setIsRunning(false);
    }
  };

  const loadKeywordHitRates = async () => {
    setLoadingHitRates(true);
    try {
      const response = await fetch('/api/keyword-hit-rates?userId=test-user-id');
      const data = await response.json();
      
      if (data.hitRates) {
        // 最新のテスト結果にヒット率を追加
        setTestResults(prev => prev.map((test, index) => 
          index === prev.length - 1 
            ? {
                ...test,
                keywordHitRates: data.hitRates.map((rate: any) => ({
                  keyword: rate.keyword,
                  hitRate: rate.hit_rate,
                  hitCount: rate.hit_count,
                  searchCount: rate.search_count,
                }))
              }
            : test
        ));
      }
    } catch (error) {
      console.error('キーワードヒット率の読み込みエラー:', error);
    } finally {
      setLoadingHitRates(false);
    }
  };

  const loadKeywordStats = async (period: string) => {
    setLoadingStats(true);
    try {
      const response = await fetch(`/api/keyword-hit-rates/stats?userId=test-user-id&period=${period}`);
      const data = await response.json();
      
      if (data.stats) {
        setKeywordStatsData(data.stats);
      }
    } catch (error: any) {
      console.error('キーワード統計の読み込みエラー:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadSearchResults = async (testId: string, runId: string) => {
    setLoadingResults(true);
    try {
      const response = await fetch(`/api/routine-work-results?runId=${runId}`);
      const data = await response.json();
      
      if (data.success && data.userResults && data.userResults.length > 0) {
        const userResult = data.userResults[0];
        const searchCommands = userResult.search_commands || [];
        
        setTestResults(prev => prev.map(test => 
          test.id === testId 
            ? {
                ...test,
                searchResults: searchCommands,
              }
            : test
        ));
      }
    } catch (error) {
      console.error('検索結果の読み込みエラー:', error);
    } finally {
      setLoadingResults(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return '実行中';
      case 'completed':
        return '完了';
      case 'failed':
        return '失敗';
      default:
        return '待機中';
    }
  };

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const duration = end.getTime() - start.getTime();
    return `${Math.round(duration / 1000)}秒`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ルーティンワーク機能テスト</h1>
          <p className="text-gray-600">キーワードヒット率の記録機能をテストできます</p>
        </div>

        {/* テスト実行ボタン */}
        <Card className="mb-6">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">テスト実行</h2>
                <p className="text-sm text-gray-600">
                  ルーティンワーク機能を実行して、キーワードヒット率を記録します
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={loadKeywordHitRates}
                  disabled={loadingHitRates}
                  variant="outline"
                  size="sm"
                >
                  {loadingHitRates ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <BarChart3 className="h-4 w-4 mr-2" />
                  )}
                  ヒット率確認
                </Button>
                <Button
                  onClick={runRoutineWorkTest}
                  disabled={isRunning}
                  size="md"
                >
                  {isRunning ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  {isRunning ? '実行中...' : 'テスト実行'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* テスト結果一覧 */}
        {testResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>テスト結果履歴</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {testResults.map((result, index) => (
                  <motion.div
                    key={result.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(result.status)}
                        <span className="font-medium text-gray-900">
                          {getStatusText(result.status)}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(result.startTime).toLocaleString('ja-JP')}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        実行時間: {formatDuration(result.startTime, result.endTime)}
                      </div>
                    </div>

                    {result.status === 'completed' && result.processedUsers !== undefined && (
                      <div className="mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Database className="h-4 w-4" />
                          <span>処理済みユーザー: {result.processedUsers}人</span>
                        </div>
                      </div>
                    )}

                    {result.status === 'failed' && result.errorMessage && (
                      <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-red-700">
                          <AlertCircle className="h-4 w-4" />
                          <span>エラー: {result.errorMessage}</span>
                        </div>
                      </div>
                    )}

                    {result.keywordHitRates && result.keywordHitRates.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">キーワード平均ヒット数</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {result.keywordHitRates.map((rate, rateIndex) => (
                            <div key={rateIndex} className="bg-white p-3 rounded-lg border border-gray-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-gray-800 truncate" title={rate.keyword}>
                                  {rate.keyword}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {rate.hitRate.toFixed(1)}件/回
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                                <div 
                                  className="bg-gradient-to-r from-red-400 to-green-400 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${Math.min((rate.hitRate / 20) * 100, 100)}%` }}
                                />
                              </div>
                              <div className="text-xs text-gray-500">
                                {rate.hitCount}件 / {rate.searchCount}回検索
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 検索結果表示 */}
                    {result.status === 'completed' && result.runId && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-gray-700">検索結果詳細</h4>
                          {!result.searchResults && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => loadSearchResults(result.id, result.runId!)}
                              disabled={loadingResults}
                            >
                              {loadingResults ? (
                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                              ) : (
                                <Database className="h-3 w-3 mr-1" />
                              )}
                              検索結果を表示
                            </Button>
                          )}
                        </div>
                        
                        {result.searchResults && (
                          <div className="space-y-3">
                            {result.searchResults.map((searchResult, index) => (
                              <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-medium text-gray-800">
                                    キーワード: {searchResult.keyword}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {searchResult.results.length}件
                                  </span>
                                </div>
                                <div className="text-xs text-gray-600 mb-2">
                                  検索クエリ: {searchResult.query}
                                </div>
                                
                                {searchResult.results.length > 0 ? (
                                  <div className="space-y-2 max-h-40 overflow-y-auto">
                                    {searchResult.results.slice(0, 5).map((hit: any, hitIndex: number) => (
                                      <div key={hitIndex} className="p-2 bg-gray-50 rounded text-xs">
                                        <div className="font-medium text-gray-800">
                                          {hit.name_text || hit.name || '案件名なし'}
                                        </div>
                                        <div className="text-gray-600">
                                          発注機関: {hit.gove_text || hit.gove || '不明'}
                                        </div>
                                        <div className="text-gray-600">
                                          都道府県: {hit.prefe_text || hit.prefe || '不明'}
                                        </div>
                                        {hit.biddate_text && (
                                          <div className="text-gray-600">
                                            入札期限: {new Date(hit.biddate_text).toLocaleDateString('ja-JP')}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                    {searchResult.results.length > 5 && (
                                      <div className="text-xs text-gray-500 text-center">
                                        他 {searchResult.results.length - 5} 件...
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="text-xs text-gray-500 text-center py-2">
                                    検索結果なし
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 期間別統計表示 */}
        <Card className="mt-6">
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">期間別統計表示</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowStats(!showStats);
                  if (!showStats && !keywordStatsData) {
                    loadKeywordStats(selectedPeriod);
                  }
                }}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                {showStats ? '統計を閉じる' : '統計を表示'}
              </Button>
            </div>

            {showStats && (
              <div className="space-y-4">
                {/* 期間選択 */}
                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">期間選択:</span>
                  <div className="flex gap-2">
                    {[
                      { value: '1month', label: '1か月' },
                      { value: '3months', label: '3か月' },
                      { value: '6months', label: '半年' },
                      { value: '1year', label: '1年' }
                    ].map((period) => (
                      <button
                        key={period.value}
                        onClick={() => {
                          setSelectedPeriod(period.value);
                          loadKeywordStats(period.value);
                        }}
                        className={`px-3 py-1 text-xs rounded-full transition-colors ${
                          selectedPeriod === period.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {period.label}
                      </button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => loadKeywordStats(selectedPeriod)}
                    disabled={loadingStats}
                    className="text-xs"
                  >
                    {loadingStats ? (
                      <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3 w-3 mr-1" />
                    )}
                    更新
                  </Button>
                </div>

                {/* 統計チャート */}
                {keywordStatsData && (
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <KeywordStatsChart stats={keywordStatsData} loading={loadingStats} />
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 説明 */}
        <Card className="mt-6">
          <CardContent>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">機能説明</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>• <strong>テスト実行:</strong> ルーティンワーク機能を実行し、キーワードヒット率を記録します</p>
              <p>• <strong>ヒット率確認:</strong> 最新のキーワードヒット率データを取得・表示します</p>
              <p>• <strong>平均ヒット数表示:</strong> 各キーワードの検索1回あたりの平均ヒット数を表示します</p>
              <p>• <strong>期間別統計:</strong> 1か月、3か月、半年、1年の期間別でキーワード統計を表示します</p>
              <p>• <strong>データベース:</strong> キーワードヒット率は自動的にデータベースに保存されます</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
