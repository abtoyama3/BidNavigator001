'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Eye, 
  ArrowLeft,
  Download,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import { 
  searchResultsEmailTemplate, 
  routineWorkCompletionEmailTemplate,
  weeklyDigestEmailTemplate 
} from '@/lib/email-templates';

export default function EmailPreviewPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<'search' | 'routine' | 'digest'>('search');
  const [isLoading, setIsLoading] = useState(false);

  // サンプルデータ
  const sampleData = {
    search: {
      userName: "田中太郎",
      searchQuery: "システム開発",
      results: [
        {
          name: "Webアプリケーション開発業務",
          gove: "東京都庁",
          prefe: "東京都",
          biddate: "2024-02-15",
          cont: "既存システムの改修及び新機能追加に関する業務。React、Node.jsを使用したモダンなWebアプリケーションの開発を行います。"
        },
        {
          name: "モバイルアプリ開発",
          gove: "大阪府庁",
          prefe: "大阪府",
          biddate: "2024-02-20",
          cont: "iOS・Android向けのネイティブアプリ開発。Swift、Kotlinを使用した開発経験が必要です。"
        },
        {
          name: "AI・機械学習システム構築",
          gove: "神奈川県庁",
          prefe: "神奈川県",
          biddate: "2024-02-25",
          cont: "Python、TensorFlowを使用した機械学習モデルの開発と実装。データサイエンスの知識が必要です。"
        }
      ],
      totalCount: 15,
      searchUrl: "https://biddnavigater.com/search"
    },
    routine: {
      userName: "田中太郎",
      searchQuery: "システム開発",
      resultCount: 25,
      fileUrl: "https://drive.google.com/file/example"
    },
    digest: {
      userName: "田中太郎",
      weeklyStats: {
        totalSearches: 12,
        totalResults: 150,
        topKeywords: ["システム開発", "Webアプリ", "モバイルアプリ", "AI", "機械学習"],
        newTenders: 8
      },
      recentTenders: [
        {
          name: "クラウドインフラ構築",
          gove: "福岡県庁",
          prefe: "福岡県",
          biddate: "2024-02-28",
          cont: "AWS、Azureを使用したクラウドインフラの設計・構築業務。"
        },
        {
          name: "データベース設計・構築",
          gove: "愛知県庁",
          prefe: "愛知県",
          biddate: "2024-03-01",
          cont: "PostgreSQL、MySQLを使用したデータベースの設計・構築。"
        }
      ]
    }
  };

  const generatePreview = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const downloadHTML = () => {
    let html = '';
    switch (selectedTemplate) {
      case 'search':
        html = searchResultsEmailTemplate(sampleData.search);
        break;
      case 'routine':
        html = routineWorkCompletionEmailTemplate(sampleData.routine);
        break;
      case 'digest':
        html = weeklyDigestEmailTemplate(sampleData.digest);
        break;
    }

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTemplate}-email-template.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getPreviewHTML = () => {
    switch (selectedTemplate) {
      case 'search':
        return searchResultsEmailTemplate(sampleData.search);
      case 'routine':
        return routineWorkCompletionEmailTemplate(sampleData.routine);
      case 'digest':
        return weeklyDigestEmailTemplate(sampleData.digest);
      default:
        return '';
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/admin"
                className="flex items-center space-x-2 text-gray-300 hover:text-cyan-400 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>管理画面に戻る</span>
              </Link>
              <div className="w-px h-6 bg-white/20"></div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                    メールテンプレートプレビュー
                  </h1>
                  <p className="text-xs text-gray-400 font-medium">HTMLメールテンプレートの確認</p>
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
            className="max-w-7xl mx-auto"
          >
            {/* ヘッダー */}
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                美しいHTMLメールテンプレート
              </h2>
              <p className="text-xl text-gray-300">
                モダンで美しいデザインのメールテンプレートをプレビューできます
              </p>
            </div>

            {/* テンプレート選択 */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* サイドバー */}
              <div className="lg:col-span-1">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                  <h3 className="text-lg font-semibold text-white mb-4">テンプレート選択</h3>
                  
                  <div className="space-y-3">
                    <button
                      onClick={() => setSelectedTemplate('search')}
                      className={`w-full text-left p-3 rounded-xl transition-all duration-300 ${
                        selectedTemplate === 'search'
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4" />
                        <span className="font-medium">検索結果通知</span>
                      </div>
                      <p className="text-xs mt-1 opacity-80">検索実行時の通知メール</p>
                    </button>

                    <button
                      onClick={() => setSelectedTemplate('routine')}
                      className={`w-full text-left p-3 rounded-xl transition-all duration-300 ${
                        selectedTemplate === 'routine'
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <RefreshCw className="w-4 h-4" />
                        <span className="font-medium">ルーティンワーク完了</span>
                      </div>
                      <p className="text-xs mt-1 opacity-80">定期実行完了の通知</p>
                    </button>

                    <button
                      onClick={() => setSelectedTemplate('digest')}
                      className={`w-full text-left p-3 rounded-xl transition-all duration-300 ${
                        selectedTemplate === 'digest'
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <Eye className="w-4 h-4" />
                        <span className="font-medium">週次ダイジェスト</span>
                      </div>
                      <p className="text-xs mt-1 opacity-80">週1回のサマリーメール</p>
                    </button>
                  </div>

                  <div className="mt-6 pt-6 border-t border-white/20">
                    <button
                      onClick={downloadHTML}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-2 rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all duration-300 flex items-center justify-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>HTMLをダウンロード</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* プレビューエリア */}
              <div className="lg:col-span-3">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">プレビュー</h3>
                    <button
                      onClick={generatePreview}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 flex items-center space-x-2 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>生成中...</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          <span>プレビュー更新</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* メールプレビュー */}
                  <div className="bg-white rounded-xl overflow-hidden shadow-2xl">
                    <div className="h-96 overflow-y-auto">
                      <iframe
                        srcDoc={getPreviewHTML()}
                        className="w-full h-full border-0"
                        title="Email Preview"
                      />
                    </div>
                  </div>

                  {/* テンプレート情報 */}
                  <div className="mt-6 p-4 bg-white/5 rounded-xl">
                    <h4 className="text-white font-medium mb-2">テンプレート情報</h4>
                    <div className="text-sm text-gray-300 space-y-1">
                      {selectedTemplate === 'search' && (
                        <>
                          <p>• 検索結果を美しく表示</p>
                          <p>• レスポンシブデザイン対応</p>
                          <p>• アニメーション効果付き</p>
                          <p>• モバイル最適化済み</p>
                        </>
                      )}
                      {selectedTemplate === 'routine' && (
                        <>
                          <p>• 完了を祝う緑のテーマ</p>
                          <p>• 統計カードで視覚的に表示</p>
                          <p>• ファイルダウンロードリンク</p>
                          <p>• 成功を表現するアニメーション</p>
                        </>
                      )}
                      {selectedTemplate === 'digest' && (
                        <>
                          <p>• 週間統計を美しく表示</p>
                          <p>• キーワードタグ表示</p>
                          <p>• 最近の案件カード</p>
                          <p>• データビジュアライゼーション</p>
                        </>
                      )}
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
