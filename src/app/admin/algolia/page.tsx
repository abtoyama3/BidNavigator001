'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  ArrowLeft,
  Zap,
  Database,
  BarChart3
} from 'lucide-react';
import Link from 'next/link';

interface AlgoliaSettings {
  searchableAttributes: string[];
  attributesForFaceting: string[];
  customRanking: string[];
  replicas: string[];
  hitsPerPage: number;
}

export default function AlgoliaAdminPage() {
  const [settings, setSettings] = useState<AlgoliaSettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // 現在の設定を取得
  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/algolia-setup');
      const data = await response.json();
      
      if (data.success) {
        setSettings(data.settings);
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '設定の取得に失敗しました' });
    }
  };

  // レプリカインデックスの作成
  const setupAlgolia = async () => {
    setIsLoading(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/algolia-setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_SECRET_KEY || 'dev-key'}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        await fetchSettings(); // 設定を再取得
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Algolia設定に失敗しました' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>TOPに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Database className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                    Algolia管理
                  </h1>
                  <p className="text-xs text-gray-600 font-medium">検索エンジンの設定と最適化</p>
                </div>
              </div>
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
            className="max-w-6xl mx-auto space-y-8"
          >
            {/* ヘッダー */}
            <div className="text-center">
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                Algolia検索最適化
              </h2>
              <p className="text-xl text-gray-700">
                検索エンジンの設定を最適化して、より精度の高い検索結果を提供します
              </p>
            </div>

            {/* メッセージ表示 */}
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border ${
                  message.type === 'success' 
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div className="flex items-center space-x-2">
                  {message.type === 'success' ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <AlertCircle className="w-5 h-5" />
                  )}
                  <span>{message.text}</span>
                </div>
              </motion.div>
            )}

            {/* 設定カード */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 現在の設定 */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md"
              >
                <div className="flex items-center space-x-2 mb-4">
                  <BarChart3 className="w-6 h-6 text-cyan-500" />
                  <h3 className="text-xl font-semibold text-gray-900">現在の設定</h3>
                </div>
                
                {settings ? (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">検索可能属性</h4>
                      <div className="flex flex-wrap gap-2">
                        {settings.searchableAttributes?.map((attr, index) => (
                          <span key={index} className="px-2 py-1 bg-cyan-100 text-cyan-800 rounded text-xs">
                            {attr}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">ファセット属性</h4>
                      <div className="flex flex-wrap gap-2">
                        {settings.attributesForFaceting?.map((attr, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                            {attr}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">レプリカインデックス</h4>
                      <div className="flex flex-wrap gap-2">
                        {settings.replicas?.map((replica, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                            {replica}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-600">設定を読み込み中...</div>
                )}
              </motion.div>

              {/* 最適化アクション */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md"
              >
                <div className="flex items-center space-x-2 mb-4">
                  <Settings className="w-6 h-6 text-purple-500" />
                  <h3 className="text-xl font-semibold text-gray-900">最適化設定</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">実装される機能</h4>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>レプリカインデックス（入札期限順）の作成</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>カスタムランキングの設定</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>検索可能属性の最適化</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>ファセット検索の改善</span>
                      </li>
                    </ul>
                  </div>
                  
                  <button
                    onClick={setupAlgolia}
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>設定中...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Algolia最適化を実行</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </div>

            {/* 注意事項 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-yellow-50 border border-yellow-200 rounded-xl p-4"
            >
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="text-yellow-800 font-medium mb-2">注意事項</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• この操作はAlgoliaの設定を変更します</li>
                    <li>• 本番環境では十分にテストしてから実行してください</li>
                    <li>• 設定変更には数分かかる場合があります</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
