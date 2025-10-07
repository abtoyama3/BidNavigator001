'use client';

import React, { useEffect, useState } from 'react';

// シンプルなUIコンポーネント
const Card = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={`rounded-xl bg-white shadow-md border border-gray-200 ${p.className || ''}`} />;
const CardHeader = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={`px-6 pt-6 ${p.className || ''}`} />;
const CardTitle = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={`text-lg font-bold text-gray-900 ${p.className || ''}`} />;
const CardContent = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={`p-6 ${p.className || ''}`} />;
const Button = (p: React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const { className, ...rest } = p;
  return <button className={`inline-flex items-center justify-center rounded-xl px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700 transition-colors disabled:opacity-50 ${className || ''}`} {...rest} />;
};

interface AlgoliaStats {
  totalRecords: number;
  sampleRecords: Array<{
    name: string;
    prefecture: string;
    government: string;
    workType: string;
    bidDate: string;
  }>;
  keywordTests: Array<{
    keyword: string;
    hitCount: number;
  }>;
  notKeywordTests: Array<{
    keyword: string;
    hitCount: number;
  }>;
  indexName: string;
  timestamp: string;
}

export default function AlgoliaStatsPage() {
  const [stats, setStats] = useState<AlgoliaStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/algolia-stats');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch stats');
      }
      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Algolia統計情報</h1>
            <p className="mt-2 text-gray-600">入札案件データの統計と検索テスト</p>
          </div>
          <Button onClick={fetchStats} disabled={loading}>
            {loading ? '読み込み中...' : '再読み込み'}
          </Button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            <p className="font-semibold">エラー</p>
            <p>{error}</p>
          </div>
        )}

        {stats && (
          <div className="space-y-6">
            {/* 基本情報 */}
            <Card>
              <CardHeader>
                <CardTitle>基本情報</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">総レコード数</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.totalRecords.toLocaleString()}件</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">インデックス名</p>
                    <p className="text-lg font-semibold text-gray-900">{stats.indexName}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">取得日時</p>
                    <p className="text-sm text-gray-900">{new Date(stats.timestamp).toLocaleString('ja-JP')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* キーワード検索テスト */}
            <Card>
              <CardHeader>
                <CardTitle>キーワード検索テスト</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stats.keywordTests.map((test) => (
                    <div key={test.keyword} className="flex items-center justify-between border-b border-gray-100 py-2">
                      <span className="font-mono text-sm text-gray-700">&quot;{test.keyword}&quot;</span>
                      <span className="font-semibold text-blue-600">{test.hitCount.toLocaleString()}件</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* NOT検索テスト */}
            <Card>
              <CardHeader>
                <CardTitle>NOT検索テスト（-工事）</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stats.notKeywordTests.map((test) => (
                    <div key={test.keyword} className="flex items-center justify-between border-b border-gray-100 py-2">
                      <span className="font-mono text-sm text-gray-700">&quot;{test.keyword}&quot;</span>
                      <span className="font-semibold text-blue-600">{test.hitCount.toLocaleString()}件</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* サンプルデータ */}
            <Card>
              <CardHeader>
                <CardTitle>サンプルデータ（最新20件）</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b-2 border-gray-200 bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left font-semibold text-gray-700">案件名</th>
                        <th className="px-4 py-2 text-left font-semibold text-gray-700">都道府県</th>
                        <th className="px-4 py-2 text-left font-semibold text-gray-700">自治体</th>
                        <th className="px-4 py-2 text-left font-semibold text-gray-700">業務種別</th>
                        <th className="px-4 py-2 text-left font-semibold text-gray-700">入札日</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.sampleRecords.map((record, idx) => (
                        <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-900">{record.name}</td>
                          <td className="px-4 py-2 text-gray-700">{record.prefecture}</td>
                          <td className="px-4 py-2 text-gray-700">{record.government}</td>
                          <td className="px-4 py-2 text-gray-600">{record.workType}</td>
                          <td className="px-4 py-2 text-gray-600">{record.bidDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

