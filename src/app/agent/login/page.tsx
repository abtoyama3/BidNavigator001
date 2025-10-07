'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ArrowRight, AlertCircle } from 'lucide-react';

export default function AgentLoginPage() {
  const router = useRouter();
  const [agentCode, setAgentCode] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!agentCode.trim()) {
      setError('代理店コードを入力してください');
      return;
    }

    if (!password.trim()) {
      setError('パスワードを入力してください');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // 代理店ログインAPIを呼び出し
      const response = await fetch('/api/agent/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent_code: agentCode.toUpperCase(),
          password: password
        }),
      });

      const data = await response.json();

      if (data.success) {
        // JWTトークンをセッションストレージに保存
        sessionStorage.setItem('agentToken', data.token);
        sessionStorage.setItem('agentCode', data.agent.agent_code);
        sessionStorage.setItem('agentInfo', JSON.stringify(data.agent));
        
        router.push(`/agent/dashboard?code=${data.agent.agent_code}`);
      } else {
        setError(data.error || 'ログインに失敗しました');
      }
    } catch (error) {
      console.error('代理店ログインエラー:', error);
      setError('ログインに失敗しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">代理店ログイン</h1>
          <p className="text-gray-600">代理店コードとパスワードを入力してダッシュボードにアクセスしてください</p>
        </div>

        {/* ログインフォーム */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* エラーメッセージ */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
                <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            )}

            {/* 代理店コード入力 */}
            <div>
              <label htmlFor="agentCode" className="block text-sm font-medium text-gray-700 mb-2">
                代理店コード
              </label>
              <input
                type="text"
                id="agentCode"
                value={agentCode}
                onChange={(e) => setAgentCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg font-mono tracking-wider"
                placeholder="例: AGENT001"
                disabled={isLoading}
              />
            </div>

            {/* パスワード入力 */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                パスワード
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="パスワードを入力"
                disabled={isLoading}
              />
            </div>

            {/* ログインボタン */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  ログイン中...
                </>
              ) : (
                <>
                  <span>ダッシュボードにアクセス</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* テスト用のヒント */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-yellow-800 mb-2">テスト用認証情報:</h3>
          <div className="text-xs text-yellow-700 space-y-1">
            <p>• コード: AGENT001 / パスワード: password123</p>
            <p>• コード: AGENT002 / パスワード: password123</p>
            <p>• コード: AGENT003 / パスワード: password123</p>
          </div>
        </div>

        {/* フッター */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            代理店コードをお持ちでない場合は、管理者にお問い合わせください。
          </p>
        </div>
      </div>
    </div>
  );
}
