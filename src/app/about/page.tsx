'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { 
  ArrowLeft,
  Zap,
  Target,
  Users,
  Lightbulb,
  Shield,
  TrendingUp,
  Globe,
  Heart,
  Award,
  CheckCircle,
  Menu,
  X
} from 'lucide-react';

export default function AboutPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <Link href="/" className="flex items-center space-x-3">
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
              </Link>
              <div className="hidden md:flex space-x-6">
                <Link href="/search" className="text-gray-600 hover:text-cyan-500 transition-colors">
                  入札情報検索
                </Link>
                <Link href="/profile-wizard" className="text-gray-600 hover:text-cyan-500 transition-colors">
                  キーワード登録
                </Link>
                <Link href="/about" className="text-cyan-600 font-semibold">
                  会社概要
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-4">
                {user ? (
                  <>
                    <Link
                      href="/profile"
                      className="text-gray-600 hover:text-cyan-500 transition-colors"
                    >
                      プロフィール
                    </Link>
                    <button
                      onClick={() => router.push('/auth')}
                      className="bg-cyan-100 text-cyan-700 px-4 py-2 rounded-lg hover:bg-cyan-200 transition-all duration-300 transform hover:scale-105"
                    >
                      ログアウト
                    </button>
                  </>
                ) : (
                  <div className="flex items-center space-x-3">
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
                )}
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
                  className="block text-cyan-600 font-semibold py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  会社概要
                </Link>
                <div className="pt-4 border-t border-gray-200 space-y-3">
                  {user ? (
                    <>
                      <Link
                        href="/profile"
                        className="block text-gray-600 hover:text-cyan-500 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        プロフィール
                      </Link>
                      <button
                        onClick={() => {
                          router.push('/auth');
                          setIsMobileMenuOpen(false);
                        }}
                        className="block w-full bg-cyan-100 text-cyan-700 px-4 py-2 rounded-lg hover:bg-cyan-200 transition-all duration-300 text-center"
                      >
                        ログアウト
                      </button>
                    </>
                  ) : (
                    <>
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
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* ヒーローセクション */}
      <section className="relative py-20">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              会社概要
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              入札情報検索の未来を切り拓く、革新的なテクノロジーカンパニー
            </p>
          </motion.div>
        </div>
      </section>

      {/* ミッション・ビジョン */}
      <section className="py-20 bg-gradient-to-r from-cyan-50 to-blue-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="bg-white rounded-xl p-8 border border-gray-200 hover:border-blue-300 shadow-md"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-6 text-cyan-600">ミッション</h2>
              <p className="text-gray-700 leading-relaxed text-lg">
                入札情報検索の複雑さを解消し、企業が本当に必要な案件に集中できる環境を提供することで、
                日本の公共調達市場の効率化と透明性向上に貢献します。
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="bg-white rounded-xl p-8 border border-gray-200 hover:border-blue-300 shadow-md"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center mb-6">
                <Lightbulb className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-6 text-purple-600">ビジョン</h2>
              <p className="text-gray-700 leading-relaxed text-lg">
                AI技術を活用した次世代入札情報プラットフォームとして、
                世界中の企業が公平かつ効率的に公共調達に参加できる未来を実現します。
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 価値観 */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              私たちの価値観
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              サービス開発の根幹となる5つの価値観
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                icon: Shield,
                title: "透明性",
                description: "すべてのプロセスを透明にし、ユーザーに信頼されるサービスを提供します。",
                color: "from-blue-400 to-cyan-500"
              },
              {
                icon: Users,
                title: "ユーザー中心",
                description: "常にユーザーの視点に立ち、真に価値のある機能を開発します。",
                color: "from-green-400 to-emerald-500"
              },
              {
                icon: TrendingUp,
                title: "継続的改善",
                description: "フィードバックを積極的に取り入れ、サービスを継続的に向上させます。",
                color: "from-purple-400 to-pink-500"
              },
              {
                icon: Globe,
                title: "イノベーション",
                description: "最新技術を活用し、業界の常識を覆す革新的なソリューションを提供します。",
                color: "from-orange-400 to-red-500"
              },
              {
                icon: Heart,
                title: "社会貢献",
                description: "公共調達の効率化を通じて、社会全体の利益向上に貢献します。",
                color: "from-pink-400 to-rose-500"
              },
              {
                icon: Award,
                title: "品質追求",
                description: "最高品質のサービス提供を目指し、妥協のない開発を続けます。",
                color: "from-yellow-400 to-orange-500"
              }
            ].map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md transition-all duration-300"
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${value.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{value.title}</h3>
                <p className="text-gray-700 leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* チーム */}
      <section className="py-20 bg-gradient-to-r from-cyan-50 to-blue-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              チーム
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              多様な専門性を持つメンバーが、革新的なソリューションを創造します
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                name: "AI・機械学習エンジニア",
                description: "最新のAI技術を活用した検索アルゴリズムの開発を担当",
                expertise: "機械学習、自然言語処理、検索技術"
              },
              {
                name: "フロントエンドエンジニア",
                description: "ユーザー体験を重視した直感的なインターフェースを設計",
                expertise: "React、Next.js、UI/UXデザイン"
              },
              {
                name: "バックエンドエンジニア",
                description: "スケーラブルで安全なシステムアーキテクチャを構築",
                expertise: "Node.js、データベース設計、API開発"
              },
              {
                name: "データサイエンティスト",
                description: "入札データの分析と洞察の抽出により、サービス価値を向上",
                expertise: "データ分析、統計学、ビジネスインテリジェンス"
              },
              {
                name: "プロダクトマネージャー",
                description: "ユーザーニーズの深い理解に基づくプロダクト戦略を立案",
                expertise: "プロダクト戦略、ユーザーリサーチ、市場分析"
              },
              {
                name: "デザイナー",
                description: "美しく使いやすいデザインで、複雑な機能を直感的に提供",
                expertise: "UI/UXデザイン、ビジュアルデザイン、プロトタイピング"
              }
            ].map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md transition-all duration-300"
              >
                <h3 className="text-xl font-bold mb-3 text-cyan-600">{member.name}</h3>
                <p className="text-gray-700 mb-4 leading-relaxed">{member.description}</p>
                <div className="text-sm text-gray-600">
                  <span className="font-semibold">専門分野:</span> {member.expertise}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 技術スタック */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              技術スタック
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              最新のテクノロジーを活用した、高性能で安全なプラットフォーム
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              { name: "Next.js", category: "フロントエンド" },
              { name: "React", category: "フロントエンド" },
              { name: "TypeScript", category: "言語" },
              { name: "Tailwind CSS", category: "スタイリング" },
              { name: "Supabase", category: "データベース" },
              { name: "Algolia", category: "検索エンジン" },
              { name: "Stripe", category: "決済" },
              { name: "Vercel", category: "ホスティング" }
            ].map((tech, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group bg-white rounded-xl p-4 border border-gray-200 hover:border-blue-300 shadow-md transition-all duration-300 text-center"
              >
                <div className="text-lg font-semibold text-gray-900 mb-1">{tech.name}</div>
                <div className="text-sm text-gray-600">{tech.category}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTAセクション */}
      <section className="py-20 bg-gradient-to-r from-cyan-50 to-blue-50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              一緒に未来を創りませんか？
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              革新的な入札情報検索プラットフォームの開発に参加し、業界の未来を共に切り拓きましょう
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/auth"
                className="group bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-cyan-500/25 flex items-center space-x-2"
              >
                <CheckCircle className="w-5 h-5" />
                <span>14日間お試し</span>
              </Link>
              <Link
                href="/search"
                className="group border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
              >
                <span>デモを見る</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* フッター */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                BidNavigater
              </span>
            </div>
            <div className="text-gray-600 text-sm">
              © 2024 BidNavigater. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}


