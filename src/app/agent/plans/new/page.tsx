'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, AlertCircle, CheckCircle } from 'lucide-react';

interface PlanFormData {
  plan_name: string;
  service_code: string;
  selling_price: string;
}

export default function NewPlanPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [agentCode, setAgentCode] = useState<string>('');
  const [formData, setFormData] = useState<PlanFormData>({
    plan_name: '',
    service_code: '',
    selling_price: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 代理店コードの確認
  useEffect(() => {
    const code = searchParams.get('code') || sessionStorage.getItem('agentCode');
    if (!code) {
      router.push('/agent/login');
      return;
    }
    setAgentCode(code);
  }, [searchParams, router]);

  const handleInputChange = (field: keyof PlanFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentCode) return;
    
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/agent/plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent_code: agentCode,
          ...formData,
          selling_price: parseFloat(formData.selling_price)
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'プランが正常に登録されました' });
        // フォームをリセット
        setFormData({
          plan_name: '',
          service_code: '',
          selling_price: ''
        });
        // 3秒後にダッシュボードに戻る
        setTimeout(() => {
          router.push(`/agent/dashboard?code=${agentCode}`);
        }, 3000);
      } else {
        setMessage({ type: 'error', text: result.error || 'プランの登録に失敗しました' });
      }
    } catch (error) {
      console.error('プラン登録エラー:', error);
      setMessage({ type: 'error', text: 'サーバーエラーが発生しました' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* ナビゲーションバー */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.push(`/agent/dashboard?code=${agentCode}`)}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                ダッシュボードに戻る
              </button>
            </div>
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">プラン登録</h1>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* メッセージ表示 */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="h-5 w-5 mr-2" />
            ) : (
              <AlertCircle className="h-5 w-5 mr-2" />
            )}
            {message.text}
          </div>
        )}

        {/* フォーム */}
        <div className="bg-white shadow-lg rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">新しいプランの登録</h2>
            <p className="mt-1 text-sm text-gray-600">
              プランの詳細情報を入力してください
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
            {/* プラン名 */}
            <div>
              <label htmlFor="plan_name" className="block text-sm font-medium text-gray-700 mb-2">
                プラン名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="plan_name"
                value={formData.plan_name}
                onChange={(e) => handleInputChange('plan_name', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="例: ベーシックプラン"
                required
              />
            </div>

            {/* サービスコード */}
            <div>
              <label htmlFor="service_code" className="block text-sm font-medium text-gray-700 mb-2">
                サービスコード <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="service_code"
                value={formData.service_code}
                onChange={(e) => handleInputChange('service_code', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="例: BASIC-001"
                required
              />
            </div>

            {/* 販売価格 */}
            <div>
              <label htmlFor="selling_price" className="block text-sm font-medium text-gray-700 mb-2">
                販売価格 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="selling_price"
                  value={formData.selling_price}
                  onChange={(e) => handleInputChange('selling_price', e.target.value)}
                  className="w-full px-3 py-2 pl-8 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                  min="0"
                  step="0.01"
                  required
                />
                <span className="absolute left-3 top-2 text-gray-500">¥</span>
              </div>
            </div>

            {/* ボタン */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => router.push(`/agent/dashboard?code=${agentCode}`)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    登録中...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    プランを登録
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
