'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, CreditCard, User, Mail, Building2, Lock, XCircle, Loader2, Shield, FileText, AlertTriangle, Link as LinkIcon } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { motion } from 'framer-motion';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyUrl, setCompanyUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedPlan] = useState<string>('price_basic'); // デフォルトでベーシックプラン
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const { signIn, signUp } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // 登録成功メッセージの表示
  useEffect(() => {
    const message = searchParams.get('message');
    if (message === 'registration_success') {
      setSuccessMessage('アカウント登録が完了しました！ログインしてください。');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('パスワードが一致しません');
        setLoading(false);
        return;
      }

      if (!privacyAccepted || !termsAccepted) {
        setError('プライバシーポリシーと利用規約に同意してください');
        setLoading(false);
        return;
      }


      // Stripe決済ありの登録
      await handleStripeSignUp();
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        setError(error.message);
              } else {
                router.push('/dashboard');
              }
    }

    setLoading(false);
  };

  const handleStripeSignUp = async () => {
    try {
      // 一時的にユーザー情報をセッションストレージに保存
      const userData = {
        email,
        password,
        username,
        company_name: companyName,
        companyUrl: companyUrl,
      };

      sessionStorage.setItem('pendingUserData', JSON.stringify(userData));

      // Stripe Checkout Sessionを作成
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: selectedPlan,
          userData: userData,
          isSignUp: true,
        }),
      });

      const { sessionId, error } = await response.json();

      if (error) {
        throw new Error(error);
      }

      const stripe = await stripePromise;
      if (!stripe) {
        throw new Error('Stripe not loaded');
      }

      const { error: stripeError } = await stripe.redirectToCheckout({
        sessionId,
      });

      if (stripeError) {
        throw stripeError;
      }

    } catch (error: any) {
      setError(error.message || '決済の開始に失敗しました');
      sessionStorage.removeItem('pendingUserData');
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="flex items-center space-x-2 text-gray-600 hover:text-cyan-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>TOPに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    {isSignUp ? 'アカウント作成' : 'ログイン'}
                  </h1>
                  <p className="text-sm text-gray-600">
                    {isSignUp ? 'BidNavigaterをご利用いただき、ありがとうございます' : 'アカウントにログイン'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* メインコンテンツ */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            {/* メッセージ表示 */}
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 mb-6 rounded-lg flex items-center bg-green-100 text-green-700 border border-green-200"
              >
                <CheckCircle className="h-5 w-5 mr-2" />
                {successMessage}
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 mb-6 rounded-lg flex items-center bg-red-100 text-red-700 border border-red-200"
              >
                <XCircle className="h-5 w-5 mr-2" />
                {error}
              </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* 登録フォーム */}
              <div className="lg:col-span-2">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-white rounded-xl p-8 border border-gray-200 hover:border-blue-300 shadow-md"
                >
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-6">
                    {isSignUp ? 'アカウント情報を入力' : 'ログイン情報を入力'}
                  </h2>

                  <div className="text-center mb-6">
                    <p className="text-sm text-gray-600">
                      {isSignUp ? (
                        <>
                          既にアカウントをお持ちの方は{' '}
                          <button
                            onClick={() => setIsSignUp(false)}
                            className="font-medium text-cyan-600 hover:text-cyan-500 transition-colors"
                          >
                            こちらからログイン
                          </button>
                        </>
                      ) : (
                        <>
                          アカウントをお持ちでない方は{' '}
                          <button
                            onClick={() => setIsSignUp(true)}
                            className="font-medium text-cyan-600 hover:text-cyan-500 transition-colors"
                          >
                            こちらから新規登録
                          </button>
                        </>
                      )}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 基本情報 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-cyan-600">基本情報</h3>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          メールアドレス
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            placeholder="your@email.com"
                            required
                          />
                        </div>
                      </div>

                      {isSignUp && (
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            お名前
                          </label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="text"
                              value={username}
                              onChange={(e) => setUsername(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                              placeholder="山田 太郎"
                              required
                            />
                          </div>
                        </div>
                      )}

                      {isSignUp && (
                        <>
                          <div>
                            <label className="block text-gray-700 text-sm font-medium mb-2">
                              会社名
                            </label>
                            <div className="relative">
                              <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                                placeholder="株式会社サンプル"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-gray-700 text-sm font-medium mb-2">
                              会社ウェブサイトURL
                              <span className="text-xs text-gray-500 ml-1">（AIキーワード提案に使用）</span>
                            </label>
                            <div className="relative">
                              <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type="url"
                                value={companyUrl}
                                onChange={(e) => setCompanyUrl(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                                placeholder="https://example.com"
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* パスワード */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-cyan-600">セキュリティ設定</h3>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          パスワード
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                            placeholder="8文字以上のパスワード"
                            minLength={8}
                            required
                          />
                        </div>
                      </div>

                      {isSignUp && (
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            パスワード（確認）
                          </label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="password"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                              placeholder="パスワードを再入力"
                              minLength={8}
                              required
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {isSignUp && (
                      <>
                        {/* 同意事項 */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-medium text-cyan-600">同意事項</h3>
                          
                          <div className="space-y-3">
                            <label className="flex items-start space-x-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={privacyAccepted}
                                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                                className="mt-1 w-4 h-4 text-cyan-600 bg-white border-gray-300 rounded focus:ring-cyan-500"
                              />
                              <div className="flex-1">
                                <span className="text-gray-700">
                                  プライバシーポリシーに同意します
                                </span>
                                <div className="mt-1">
                                  <Link
                                    href="/privacy"
                                    target="_blank"
                                    className="text-cyan-600 hover:text-cyan-500 text-sm underline flex items-center"
                                  >
                                    <Shield className="w-3 h-3 mr-1" />
                                    プライバシーポリシーを確認する
                                  </Link>
                                </div>
                              </div>
                            </label>
                            
                            <label className="flex items-start space-x-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={termsAccepted}
                                onChange={(e) => setTermsAccepted(e.target.checked)}
                                className="mt-1 w-4 h-4 text-cyan-600 bg-white border-gray-300 rounded focus:ring-cyan-500"
                              />
                              <div className="flex-1">
                                <span className="text-gray-700">
                                  利用規約に同意します
                                </span>
                                <div className="mt-1">
                                  <Link
                                    href="/terms"
                                    target="_blank"
                                    className="text-cyan-600 hover:text-cyan-500 text-sm underline flex items-center"
                                  >
                                    <FileText className="w-3 h-3 mr-1" />
                                    利用規約を確認する
                                  </Link>
                                </div>
                              </div>
                            </label>
                          </div>
                          
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <div className="flex items-start space-x-2">
                              <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                              <div className="text-sm text-yellow-800">
                                <p className="font-medium">重要な注意事項</p>
                                <p className="mt-1">
                                  アカウント登録により、プライバシーポリシーと利用規約の内容に同意したものとみなされます。
                                  内容を必ずご確認ください。
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* 送信ボタン */}
                    <button
                      type="submit"
                      disabled={loading || (isSignUp && (!privacyAccepted || !termsAccepted))}
                      className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>{isSignUp ? '登録中...' : 'ログイン中...'}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          <span>{isSignUp ? 'アカウント作成' : 'ログイン'}</span>
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              </div>

              {/* サイドバー */}
              {isSignUp && (
                <div className="lg:col-span-1">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md sticky top-8"
                  >
                    <h3 className="text-lg font-semibold text-cyan-600 mb-4">登録後の流れ</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          1
                        </div>
                        <div>
                          <p className="text-gray-700 font-medium">アカウント登録</p>
                          <p className="text-gray-500 text-sm">基本情報とパスワードを設定</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          2
                        </div>
                        <div>
                          <p className="text-gray-700 font-medium">サービス利用開始</p>
                          <p className="text-gray-500 text-sm">入札情報検索サービスをご利用いただけます</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
                      <h4 className="text-cyan-600 font-medium mb-2">サービスの機能</h4>
                      <ul className="space-y-1 text-sm text-gray-600">
                        <li>• 入札情報の高速検索</li>
                        <li>• キーワード登録による自動検索</li>
                        <li>• Google Spreadsheetでの結果管理</li>
                        <li>• メール通知機能</li>
                        <li>• ヒット率表示機能</li>
                        <li>• キーワード登録サポート</li>
                      </ul>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}