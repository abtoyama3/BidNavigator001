'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  FileText,
  User,
  Building2,
  Mail,
  Phone,
  Globe,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { CreateContractRequest, CONTRACT_TYPE_LABELS, PLAN_TYPE_LABELS, PLAN_PRICING } from '@/lib/types/agent';

export default function NewContractPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [agentCode, setAgentCode] = useState<string>('');
  const [formData, setFormData] = useState<CreateContractRequest>({
    agent_id: '550e8400-e29b-41d4-a716-446655440000', // 仮の代理店ID
    customer_email: '',
    customer_name: '',
    company_name: '',
    contract_type: 'phone',
    plan_type: 'standard',
    selling_price: 40000, // デフォルトは基本価格
    commission_rate: 0, // 代理店の手数料率（APIから取得）
    privacy_accepted: false,
    terms_accepted: false
  });

  const [accountInfo, setAccountInfo] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // 代理店コードの確認
  useEffect(() => {
    const code = searchParams.get('code') || sessionStorage.getItem('agentCode');
    if (!code) {
      router.push('/agent/login');
      return;
    }
    setAgentCode(code);
  }, [searchParams, router]);

  const handleInputChange = (field: keyof CreateContractRequest, value: string | number) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      
      // プランタイプが変更された場合、販売価格を基本価格に自動設定
      if (field === 'plan_type') {
        const selectedPlan = PLAN_PRICING[value as keyof typeof PLAN_PRICING];
        newData.selling_price = selectedPlan.base_price;
      }
      
      return newData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    // パスワード確認
    if (accountInfo.password !== accountInfo.confirmPassword) {
      setMessage({ type: 'error', text: 'パスワードが一致しません。' });
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/agent/contracts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          agent_code: agentCode,
          account_info: accountInfo
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: '契約を作成し、招待メールを送信しました。' 
        });
        
        // フォームをリセット
        setFormData({
          agent_id: '550e8400-e29b-41d4-a716-446655440000',
          customer_email: '',
          customer_name: '',
          company_name: '',
          contract_type: 'phone',
          plan_type: 'standard',
          selling_price: 40000,
          commission_rate: 0,
          privacy_accepted: false,
          terms_accepted: false
        });
        
        // 3秒後にダッシュボードに戻る
        setTimeout(() => {
          router.push(`/agent/dashboard?code=${agentCode}`);
        }, 3000);
      } else {
        setMessage({ 
          type: 'error', 
          text: data.error || '契約の作成に失敗しました。' 
        });
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: '契約の作成に失敗しました。' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedPlan = PLAN_PRICING[formData.plan_type];

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href={`/agent/dashboard?code=${agentCode}`}
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>ダッシュボードに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    新規契約作成
                  </h1>
                  <p className="text-xs text-gray-500 font-medium">顧客との契約を締結</p>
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
            className="max-w-4xl mx-auto"
          >
            {/* メッセージ表示 */}
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border mb-6 ${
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

            <div className="max-w-4xl mx-auto">
              {/* 契約フォーム */}
                <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">契約情報</h2>
                  
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 顧客情報 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                        <User className="w-5 h-5" />
                        <span>顧客情報</span>
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            顧客名 *
                          </label>
                          <input
                            type="text"
                            value={formData.customer_name}
                            onChange={(e) => handleInputChange('customer_name', e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="田中太郎"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            会社名
                          </label>
                          <input
                            type="text"
                            value={formData.company_name}
                            onChange={(e) => handleInputChange('company_name', e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="株式会社サンプル"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          メールアドレス *
                        </label>
                        <input
                          type="email"
                          value={formData.customer_email}
                          onChange={(e) => handleInputChange('customer_email', e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="customer@example.com"
                          required
                        />
                      </div>
                    </div>

                    {/* 契約種別 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                        <Building2 className="w-5 h-5" />
                        <span>契約種別</span>
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {(['phone', 'email', 'web'] as const).map((type) => (
                          <label
                            key={type}
                            className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 ${
                              formData.contract_type === type
                                ? 'bg-blue-50 border-blue-500 text-blue-700'
                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name="contract_type"
                              value={type}
                              checked={formData.contract_type === type}
                              onChange={(e) => handleInputChange('contract_type', e.target.value)}
                              className="sr-only"
                            />
                            <div className="flex items-center space-x-2">
                              {type === 'phone' && <Phone className="w-5 h-5" />}
                              {type === 'email' && <Mail className="w-5 h-5" />}
                              {type === 'web' && <Globe className="w-5 h-5" />}
                              <span className="font-medium">{CONTRACT_TYPE_LABELS[type]}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* 料金設定 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-gray-900">料金設定</h3>
                      
                      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              プランタイプ
                            </label>
                            <select
                              value={formData.plan_type}
                              onChange={(e) => handleInputChange('plan_type', e.target.value)}
                              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              {Object.entries(PLAN_TYPE_LABELS).map(([key, label]) => (
                                <option key={key} value={key} className="bg-white text-gray-900">
                                  {label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              販売価格（¥{selectedPlan.min_price.toLocaleString()} - ¥{selectedPlan.base_price.toLocaleString()}）
                            </label>
                            <input
                              type="number"
                              value={formData.selling_price}
                              onChange={(e) => handleInputChange('selling_price', parseInt(e.target.value) || 0)}
                              min={selectedPlan.min_price}
                              max={selectedPlan.base_price}
                              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              基本価格: ¥{selectedPlan.base_price.toLocaleString()} / 最低価格: ¥{selectedPlan.min_price.toLocaleString()}
                            </p>
                          </div>
                          
                        </div>
                      </div>
                      
                      {/* プラン詳細 */}
                      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                        <h4 className="text-lg font-medium text-gray-900 mb-4">
                          {PLAN_TYPE_LABELS[formData.plan_type]}プラン
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedPlan.features.map((feature, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span className="text-gray-700">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* アカウント情報 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-gray-900">アカウント情報（顧客登録用）</h3>
                      
                      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              ユーザー名
                            </label>
                            <input
                              type="text"
                              value={accountInfo.username}
                              onChange={(e) => setAccountInfo(prev => ({ ...prev, username: e.target.value }))}
                              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="顧客のユーザー名"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              パスワード
                            </label>
                            <input
                              type="password"
                              value={accountInfo.password}
                              onChange={(e) => setAccountInfo(prev => ({ ...prev, password: e.target.value }))}
                              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="顧客のパスワード"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              パスワード確認
                            </label>
                            <input
                              type="password"
                              value={accountInfo.confirmPassword}
                              onChange={(e) => setAccountInfo(prev => ({ ...prev, confirmPassword: e.target.value }))}
                              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="パスワードを再入力"
                            />
                          </div>
                        </div>
                        
                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <div className="flex items-start space-x-2">
                            <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                            <div className="text-sm text-blue-800">
                              <p className="font-medium">アカウント情報について</p>
                              <p className="mt-1">
                                これらの情報は顧客のアカウント登録時に自動入力されます。
                                顧客は後でパスワードを変更することができます。
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 同意事項 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-gray-900">同意事項</h3>
                      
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
                                className="text-blue-600 hover:text-blue-700 text-sm underline"
                              >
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
                                className="text-blue-600 hover:text-blue-700 text-sm underline"
                              >
                                利用規約を確認する
                              </Link>
                            </div>
                          </div>
                        </label>
                      </div>
                      
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-start space-x-2">
                          <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                          <div className="text-sm text-yellow-800">
                            <p className="font-medium">重要な注意事項</p>
                            <p className="mt-1">
                              代理店として契約を作成する際は、顧客がプライバシーポリシーと利用規約に
                              同意していることを確認してください。顧客は招待メールからアクセスした際に
                              再度同意を求められます。
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 送信ボタン */}
                    <button
                      type="submit"
                      disabled={isSubmitting || !formData.privacy_accepted || !formData.terms_accepted}
                      className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>作成中...</span>
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4" />
                          <span>契約を作成して招待メールを送信</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
