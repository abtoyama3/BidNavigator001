'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Settings, 
  Building2, 
  Sparkles, 
  FileSpreadsheet, 
  Clock, 
  CheckCircle,
  ArrowRight,
  Star,
  Zap,
  Target,
  TrendingUp,
  Menu,
  X
} from 'lucide-react';

export default function Home() {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <main className="min-h-screen bg-white text-gray-900 overflow-hidden">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center space-x-3"
              >
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <div className="w-6 h-6 relative">
                      <div className="absolute inset-0 bg-white rounded-sm transform rotate-45"></div>
                      <div className="absolute inset-0 bg-white rounded-sm transform -rotate-45"></div>
                      <div className="absolute inset-1 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-sm transform rotate-45"></div>
                    </div>
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    BidNavigater
                  </h1>
                  <p className="text-xs text-gray-500 font-medium">入札情報検索プラットフォーム</p>
                </div>
              </motion.div>
              <div className="hidden md:flex space-x-6">
                <Link href="/search" className="text-gray-600 hover:text-cyan-500 transition-colors">
                  入札情報検索
                </Link>
                <Link href="/dashboard" className="text-gray-600 hover:text-cyan-500 transition-colors">
                  ダッシュボード
                </Link>
                <Link href="/profile-wizard" className="text-gray-600 hover:text-cyan-500 transition-colors">
                  キーワード登録
                </Link>
                <Link href="/about" className="text-gray-600 hover:text-cyan-500 transition-colors">
                  会社概要
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  href="/auth"
                  className="text-gray-600 hover:text-cyan-500 transition-colors"
                >
                  ログイン
                </Link>
                <Link
                  href="/auth"
                  className="bg-cyan-100 text-cyan-700 px-4 py-2 rounded-lg hover:bg-cyan-200 transition-all duration-300 transform hover:scale-105"
                >
                  サインイン
                </Link>
              </div>
              
              {/* ハンバーガーメニューボタン */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-cyan-500 transition-colors"
                aria-label="メニューを開く"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
          
          {/* モバイルメニュー */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden border-t border-gray-200 bg-white"
            >
              <div className="px-4 py-4 space-y-4">
                <Link
                  href="/search"
                  className="block text-gray-600 hover:text-cyan-500 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  入札情報検索
                </Link>
                <Link
                  href="/profile-wizard"
                  className="block text-gray-600 hover:text-cyan-500 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  キーワード登録
                </Link>
                <Link
                  href="/about"
                  className="block text-gray-600 hover:text-cyan-500 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  会社概要
                </Link>
                <div className="pt-4 border-t border-gray-200 space-y-3">
                  <Link
                    href="/auth"
                    className="block text-gray-600 hover:text-cyan-500 transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    ログイン
                  </Link>
                  <Link
                    href="/auth"
                    className="block bg-cyan-100 text-cyan-700 px-4 py-2 rounded-lg hover:bg-cyan-200 transition-all duration-300 text-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    サインイン
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* ヒーローセクション */}
      <section className="relative min-h-screen flex items-center justify-center bg-gray-50">
        {/* 背景アニメーション */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-100 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-100 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-50 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 30 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-6xl md:text-8xl font-bold mb-6 text-gray-900 leading-tight">
              BidNavigater
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              AIを活用した次世代入札情報検索プラットフォーム
              <br />
              <span className="text-red-500 font-semibold">関連性の高い案件のみを抽出し、業務効率を最大化</span>
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 30 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <Link
              href="/auth"
              className="group bg-cyan-100 text-cyan-700 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-cyan-200 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
            >
              <span>14日間お試し</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/search"
              className="group border-2 border-cyan-300 text-cyan-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-cyan-50 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
            >
              <Search className="w-5 h-5" />
              <span>今すぐ検索</span>
            </Link>
          </motion.div>

          {/* 特徴セクション */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 30 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto"
          >
            <div className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-cyan-300 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
              <div className="w-16 h-16 bg-cyan-100 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:rotate-12 transition-transform duration-300">
                <Sparkles className="w-8 h-8 text-cyan-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">AIを活用したキーワード選択</h3>
              <p className="text-gray-600 leading-relaxed">
                機械学習アルゴリズムがあなたの業界と業務内容を分析し、最適なキーワードを自動提案。手動設定の手間を大幅に削減します。
              </p>
            </div>

            <div className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-red-300 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
              <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:rotate-12 transition-transform duration-300">
                <Target className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">精度の高い検索結果</h3>
              <p className="text-gray-600 leading-relaxed">
                高度なフィルタリング技術により、関連性の高い案件を精密に選別。見逃しを防ぎながら、効率的な案件発見を実現します。
              </p>
            </div>

            <div className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-cyan-300 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
              <div className="w-16 h-16 bg-cyan-100 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:rotate-12 transition-transform duration-300">
                <FileSpreadsheet className="w-8 h-8 text-cyan-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">時短になるExcel形式での配信</h3>
              <p className="text-gray-600 leading-relaxed">
                検索結果を即座にExcelファイルで出力。既存のワークフローにシームレスに統合し、業務効率を劇的に向上させます。
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 機能セクション */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              主要機能
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              入札情報検索のすべてをワンストップで解決
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-cyan-300 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Search className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">入札情報検索</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                高度な検索フィルターとAI技術を組み合わせた、精度の高い入札案件検索機能
              </p>
              <Link
                href="/search"
                className="inline-flex items-center text-cyan-600 hover:text-cyan-700 font-semibold group-hover:translate-x-2 transition-transform duration-300"
              >
                検索開始
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-cyan-300 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Settings className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">キーワード登録</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                プロフィールウィザードで業種・分野・キーワードを簡単設定。AIが最適な組み合わせを提案
              </p>
              <Link
                href="/profile-wizard"
                className="inline-flex items-center text-cyan-600 hover:text-cyan-700 font-semibold group-hover:translate-x-2 transition-transform duration-300"
              >
                設定開始
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-cyan-300 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Building2 className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">会社概要</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                私たちのミッションとビジョン、そして入札情報検索の未来について
              </p>
              <Link
                href="/about"
                className="inline-flex items-center text-cyan-600 hover:text-cyan-700 font-semibold group-hover:translate-x-2 transition-transform duration-300"
              >
                詳細を見る
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTAセクション */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              今すぐ始めませんか？
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              14日間の無料トライアルで、BidNavigaterの真の価値を体験してください
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/auth"
                className="group bg-cyan-100 text-cyan-700 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-cyan-200 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
              >
                <Star className="w-5 h-5" />
                <span>14日間お試し</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/search"
                className="group border-2 border-cyan-300 text-cyan-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-cyan-50 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
              >
                <Search className="w-5 h-5" />
                <span>デモを見る</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* フッター */}
      <footer className="bg-gray-900 border-t border-gray-200">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* 会社情報 */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <div className="w-6 h-6 relative">
                      <div className="absolute inset-0 bg-white rounded-sm transform rotate-45"></div>
                      <div className="absolute inset-0 bg-white rounded-sm transform -rotate-45"></div>
                      <div className="absolute inset-1 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-sm transform rotate-45"></div>
                    </div>
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <span className="text-xl font-bold text-white">
                    BidNavigater
                  </span>
                  <p className="text-xs text-gray-400 font-medium">入札情報検索プラットフォーム</p>
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">
                AIを活用した次世代入札情報検索プラットフォーム。関連性の高い案件のみを抽出し、業務効率を最大化します。
              </p>
            </div>

            {/* サービス */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">サービス</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/search" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    入札情報検索
                  </Link>
                </li>
                <li>
                  <Link href="/profile-wizard" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    キーワード登録
                  </Link>
                </li>
                <li>
                  <Link href="/auth" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    ユーザー登録
                  </Link>
                </li>
                <li>
                  <Link href="/auth" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    ログイン
                  </Link>
                </li>
              </ul>
            </div>

            {/* サポート */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">サポート</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    会社概要
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    プライバシーポリシー
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    利用規約
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-cyan-400 transition-colors text-sm">
                    お問い合わせ
                  </Link>
                </li>
              </ul>
            </div>

            {/* お問い合わせ */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">お問い合わせ</h3>
              <div className="space-y-2 text-sm text-gray-300">
                <p>📧 info@bidnavigater.com</p>
                <p>📞 03-1234-5678</p>
                <p>🕒 平日 9:00-18:00</p>
                <div className="pt-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center bg-cyan-100 text-cyan-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-cyan-200 transition-all duration-300"
                  >
                    お問い合わせフォーム
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 下部 */}
          <div className="border-t border-gray-700 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-gray-400 text-sm">
                © 2024 BidNavigater. All rights reserved.
              </div>
              <div className="flex space-x-6 text-sm">
                <Link href="/privacy" className="text-gray-400 hover:text-cyan-400 transition-colors">
                  プライバシーポリシー
                </Link>
                <Link href="/terms" className="text-gray-400 hover:text-cyan-400 transition-colors">
                  利用規約
                </Link>
                <Link href="/sitemap" className="text-gray-400 hover:text-cyan-400 transition-colors">
                  サイトマップ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}