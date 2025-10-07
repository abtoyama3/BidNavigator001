'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Bell, 
  BellOff, 
  ArrowLeft,
  Settings,
  CheckCircle,
  AlertCircle,
  Send,
  TestTube
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

interface EmailSettings {
  search_notifications: boolean;
  routine_work_notifications: boolean;
  weekly_digest: boolean;
}

export default function EmailSettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<EmailSettings>({
    search_notifications: true,
    routine_work_notifications: true,
    weekly_digest: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // 設定の読み込み
  const loadSettings = async () => {
    if (!user) return;
    
    try {
      const response = await fetch(`/api/email-settings?userId=${user.id}`);
      const data = await response.json();
      
      if (data.success) {
        setSettings(data.settings);
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '設定の読み込みに失敗しました' });
    }
  };

  // 設定の保存
  const saveSettings = async () => {
    if (!user) return;
    
    setIsLoading(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/email-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          settings,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '設定の保存に失敗しました' });
    } finally {
      setIsLoading(false);
    }
  };

  // テストメールの送信
  const sendTestEmail = async () => {
    if (!user) return;
    
    setIsLoading(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/send-search-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userEmail: user.email,
          userName: user.user_metadata?.username || 'テストユーザー',
          searchQuery: 'テスト検索',
          results: [
            {
              name: 'テスト案件1 - Webアプリケーション開発',
              work: 'システム開発',
              dep: '情報システム部',
              gove: 'テスト発注機関',
              prefe: '東京都',
              biddate: new Date().toISOString(),
              cont: 'これはテスト用の案件です。React、Node.jsを使用したモダンなWebアプリケーションの開発を行います。実際の案件ではありません。',
              skey: 'Webアプリ,React,Node.js',
              link1: 'https://example.com/tender1',
              link2: 'https://example.com/tender1-detail',
            },
            {
              name: 'テスト案件2 - モバイルアプリ開発',
              work: 'モバイルアプリ開発',
              dep: 'デジタル推進部',
              gove: 'テスト発注機関2',
              prefe: '大阪府',
              biddate: new Date().toISOString(),
              cont: 'これもテスト用の案件です。iOS・Android向けのネイティブアプリ開発。Swift、Kotlinを使用した開発経験が必要です。実際の案件ではありません。',
              skey: 'モバイルアプリ,iOS,Android,Swift,Kotlin',
              link1: 'https://example.com/tender2',
              link2: 'https://example.com/tender2-detail',
            },
            {
              name: 'テスト案件3 - AI・機械学習システム',
              work: 'AI・機械学習',
              dep: '研究開発部',
              gove: 'テスト発注機関3',
              prefe: '神奈川県',
              biddate: new Date().toISOString(),
              cont: 'Python、TensorFlowを使用した機械学習モデルの開発と実装。データサイエンスの知識が必要です。実際の案件ではありません。',
              skey: 'AI,機械学習,Python,TensorFlow,データサイエンス',
              link1: 'https://example.com/tender3',
              link2: 'https://example.com/tender3-detail',
            },
          ],
          searchUrl: `${window.location.origin}/search`,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setMessage({ type: 'success', text: 'テストメールを送信しました。Google Spreadsheetのリンクも含まれています。' });
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'テストメールの送信に失敗しました' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [user]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/profile"
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>プロフィールに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                    メール設定
                  </h1>
                  <p className="text-xs text-gray-600 font-medium">通知設定とメール配信の管理</p>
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
            className="max-w-4xl mx-auto space-y-8"
          >
            {/* ヘッダー */}
            <div className="text-center">
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                メール通知設定
              </h2>
              <p className="text-xl text-gray-700">
                検索結果やルーティンワークの通知設定を管理できます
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
              {/* 通知設定 */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md"
              >
                <div className="flex items-center space-x-2 mb-6">
                  <Settings className="w-6 h-6 text-cyan-400" />
                  <h3 className="text-xl font-semibold text-gray-900">通知設定</h3>
                </div>
                
                <div className="space-y-6">
                  {/* 検索結果通知 */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <Bell className="w-5 h-5 text-green-400" />
                      <div>
                        <h4 className="text-gray-900 font-medium">検索結果通知</h4>
                        <p className="text-sm text-gray-600">検索実行時にメールで通知</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.search_notifications}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          search_notifications: e.target.checked
                        }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>

                  {/* ルーティンワーク通知 */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <Bell className="w-5 h-5 text-blue-400" />
                      <div>
                        <h4 className="text-gray-900 font-medium">ルーティンワーク通知</h4>
                        <p className="text-sm text-gray-600">定期実行完了時にメールで通知</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.routine_work_notifications}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          routine_work_notifications: e.target.checked
                        }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                    </label>
                  </div>

                  {/* 週次ダイジェスト */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <Bell className="w-5 h-5 text-purple-400" />
                      <div>
                        <h4 className="text-gray-900 font-medium">週次ダイジェスト</h4>
                        <p className="text-sm text-gray-600">週1回のサマリーメール</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.weekly_digest}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          weekly_digest: e.target.checked
                        }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                    </label>
                  </div>
                </div>
              </motion.div>

              {/* テスト機能 */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md"
              >
                <div className="flex items-center space-x-2 mb-6">
                  <TestTube className="w-6 h-6 text-purple-400" />
                  <h3 className="text-xl font-semibold text-gray-900">テスト機能</h3>
                </div>
                
                <div className="space-y-6">
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                      <div>
                        <h4 className="text-yellow-800 font-medium mb-2">テストメール送信</h4>
                        <p className="text-sm text-yellow-700">
                          現在の設定でテストメールを送信して、メール配信が正常に動作するか確認できます。
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={sendTestEmail}
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>送信中...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>テストメールを送信</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </div>

            {/* 保存ボタン */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-center"
            >
              <button
                onClick={saveSettings}
                disabled={isLoading}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-3 rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>保存中...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>設定を保存</span>
                  </>
                )}
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
