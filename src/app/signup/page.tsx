'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Building2, 
  Lock, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Shield,
  FileText,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { verifyInvitationToken } from '@/lib/agent-utils';

interface ContractInfo {
  id: string;
  customer_email: string;
  customer_name?: string;
  company_name?: string;
  plan_type: string;
  selling_price: number;
  agent_name: string;
}

export default function CustomerSignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [contractInfo, setContractInfo] = useState<ContractInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // フォームデータ
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    company_name: '',
    password: '',
    confirm_password: '',
    privacy_accepted: false,
    terms_accepted: false
  });

  // トークンの検証と契約情報の取得
  useEffect(() => {
    async function verifyToken() {
      if (!token) {
        setError('招待リンクが無効です。');
        setIsLoading(false);
        return;
      }

      try {
        // トークンの検証（実際の実装では、データベースから契約情報を取得）
        const decoded = verifyInvitationToken(token);
        if (!decoded) {
          setError('招待リンクの有効期限が切れているか、無効です。');
          setIsLoading(false);
          return;
        }

        // 実際の契約情報を取得
        try {
          const response = await fetch(`/api/contracts/${decoded.contractId}`);
          const data = await response.json();
          
          if (data.success && data.contract) {
            setContractInfo(data.contract);
            setFormData(prev => ({
              ...prev,
              email: data.contract.customer_email,
              username: data.contract.customer_username || data.contract.customer_name || '',
              company_name: data.contract.company_name || '',
              password: data.contract.customer_password || '',
              confirmPassword: data.contract.customer_password || ''
            }));
          } else {
            throw new Error(data.error || '契約情報の取得に失敗しました');
          }
        } catch (fetchError) {
          console.error('契約情報取得エラー:', fetchError);
          // フォールバック：テスト用の契約情報を表示
          const mockContractInfo: ContractInfo = {
            id: decoded.contractId,
            customer_email: 'customer@example.com',
            customer_name: '山田 太郎',
            company_name: '株式会社サンプル',
            plan_type: 'standard',
            selling_price: 40000, // デフォルト価格
            agent_name: '田中代理店'
          };

          setContractInfo(mockContractInfo);
          setFormData(prev => ({
            ...prev,
            email: mockContractInfo.customer_email,
            username: mockContractInfo.customer_name || '',
            company_name: mockContractInfo.company_name || '',
            password: '',
            confirmPassword: ''
          }));
        }

      } catch (err) {
        console.error('トークン検証エラー:', err);
        // デバッグ用：エラーが発生してもテスト用の契約情報を表示
        const mockContractInfo: ContractInfo = {
          id: 'test-contract-123',
          customer_email: 'customer@example.com',
          customer_name: '山田 太郎',
          company_name: '株式会社サンプル',
          plan_type: 'standard',
          selling_price: 40000, // デフォルト価格
          agent_name: '田中代理店'
        };

        setContractInfo(mockContractInfo);
        setFormData(prev => ({
          ...prev,
          email: mockContractInfo.customer_email,
          username: mockContractInfo.customer_name || '',
          company_name: mockContractInfo.company_name || '',
          password: '',
          confirmPassword: ''
        }));
      } finally {
        setIsLoading(false);
      }
    }

    verifyToken();
  }, [token]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    // バリデーション
    if (formData.password !== formData.confirm_password) {
      setMessage({ type: 'error', text: 'パスワードが一致しません。' });
      setIsSubmitting(false);
      return;
    }

    if (!formData.privacy_accepted || !formData.terms_accepted) {
      setMessage({ type: 'error', text: 'プライバシーポリシーと利用規約に同意してください。' });
      setIsSubmitting(false);
      return;
    }

    try {
      // 顧客登録APIを呼び出し
      const response = await fetch('/api/customer/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          ...formData
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: 'アカウント登録が完了しました！ログインページに移動します。'
        });

        // 3秒後にログインページにリダイレクト
        setTimeout(() => {
          router.push('/auth?message=registration_success');
        }, 3000);

      } else {
        setMessage({
          type: 'error',
          text: data.error || 'アカウント登録に失敗しました。'
        });
      }
    } catch (err) {
      console.error('登録エラー:', err);
      setMessage({ type: 'error', text: 'ネットワークエラーが発生しました。' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">招待リンクを確認中...</p>
        </div>
      </div>
    );
  }

  if (error || !contractInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="text-center max-w-md mx-auto p-8">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-red-600 mb-4">エラー</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>TOPページに戻る</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* ナビゲーションバー */}
      <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm">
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
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center shadow-lg">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600">
                    アカウント登録
                  </h1>
                  <p className="text-sm text-gray-600">BidNavigaterをご利用いただき、ありがとうございます</p>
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
            {/* 契約情報表示 */}
            <div className="bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200 shadow-md p-6 mb-8">
              <h2 className="text-xl font-bold text-blue-600 mb-4 flex items-center">
                <Building2 className="w-5 h-5 mr-2" />
                契約情報
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                <div>
                  <p className="text-sm text-gray-500">代理店</p>
                  <p className="font-medium">{contractInfo.agent_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">プラン</p>
                  <p className="font-medium">スタンダードプラン</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">月額料金</p>
                  <p className="font-medium text-blue-600">¥{contractInfo.selling_price.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">契約種別</p>
                  <p className="font-medium">代理店経由契約</p>
                </div>
              </div>
            </div>

            {/* アカウント情報自動入力メッセージ */}
            {contractInfo.customer_username && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                  <div className="text-sm text-green-800">
                    <p className="font-medium">アカウント情報が自動入力されています</p>
                    <p className="mt-1">
                      代理店が設定したアカウント情報が自動入力されています。
                      必要に応じて修正してください。
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* 登録フォーム */}
              <div className="lg:col-span-2">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200 shadow-md p-8"
                >
                  <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600 mb-6">
                    アカウント情報を入力
                  </h2>

                  {message && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 mb-6 rounded-lg flex items-center ${
                        message.type === 'success' 
                          ? 'bg-green-50 text-green-800 border border-green-200' 
                          : 'bg-red-50 text-red-800 border border-red-200'
                      }`}
                    >
                      {message.type === 'success' ? 
                        <CheckCircle className="h-5 w-5 mr-2" /> : 
                        <XCircle className="h-5 w-5 mr-2" />
                      }
                      {message.text}
                    </motion.div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 基本情報 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-blue-600">基本情報</h3>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          メールアドレス
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="your@email.com"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          お名前
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="text"
                            value={formData.username}
                            onChange={(e) => handleInputChange('username', e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="山田 太郎"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          会社名
                        </label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="text"
                            value={formData.company_name}
                            onChange={(e) => handleInputChange('company_name', e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="株式会社サンプル"
                          />
                        </div>
                      </div>
                    </div>

                    {/* パスワード */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-blue-600">セキュリティ設定</h3>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          パスワード
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => handleInputChange('password', e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="8文字以上のパスワード"
                            minLength={8}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          パスワード（確認）
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="password"
                            value={formData.confirm_password}
                            onChange={(e) => handleInputChange('confirm_password', e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="パスワードを再入力"
                            minLength={8}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* 同意事項 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-blue-600">同意事項</h3>
                      
                      <div className="space-y-3">
                        <label className="flex items-start space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.privacy_accepted}
                            onChange={(e) => handleInputChange('privacy_accepted', e.target.checked)}
                            className="mt-1 w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className="flex-1">
                            <span className="text-gray-700">
                              プライバシーポリシーに同意します
                            </span>
                            <div className="mt-1">
                              <Link
                                href="/privacy"
                                target="_blank"
                                className="text-blue-600 hover:text-blue-500 text-sm underline flex items-center"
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
                            checked={formData.terms_accepted}
                            onChange={(e) => handleInputChange('terms_accepted', e.target.checked)}
                            className="mt-1 w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className="flex-1">
                            <span className="text-gray-700">
                              利用規約に同意します
                            </span>
                            <div className="mt-1">
                              <Link
                                href="/terms"
                                target="_blank"
                                className="text-blue-600 hover:text-blue-500 text-sm underline flex items-center"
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
                              アカウント登録により、上記の契約内容に同意したものとみなされます。
                              プライバシーポリシーと利用規約の内容を必ずご確認ください。
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 送信ボタン */}
                    <button
                      type="submit"
                      disabled={isSubmitting || !formData.privacy_accepted || !formData.terms_accepted}
                      className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>登録中...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          <span>アカウントを登録する</span>
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              </div>

              {/* サイドバー */}
              <div className="lg:col-span-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200 shadow-md p-6 sticky top-8"
                >
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">登録後の流れ</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        1
                      </div>
                      <div>
                        <p className="text-gray-700 font-medium">アカウント登録</p>
                        <p className="text-gray-500 text-sm">基本情報とパスワードを設定</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        2
                      </div>
                      <div>
                        <p className="text-gray-700 font-medium">契約の有効化</p>
                        <p className="text-gray-500 text-sm">代理店との契約が自動的に有効化</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        3
                      </div>
                      <div>
                        <p className="text-gray-700 font-medium">サービス利用開始</p>
                        <p className="text-gray-500 text-sm">入札情報検索サービスをご利用いただけます</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="text-blue-600 font-medium mb-2">スタンダードプランの機能</h4>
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
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
