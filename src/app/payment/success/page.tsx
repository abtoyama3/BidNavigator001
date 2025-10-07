'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { CheckCircle, ArrowRight, User } from 'lucide-react';

export default function PaymentSuccessPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn } = useAuth();

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      setError('セッションIDが見つかりません');
      setLoading(false);
      return;
    }

    // セッションストレージからユーザー情報を取得
    const pendingUserData = sessionStorage.getItem('pendingUserData');
    if (pendingUserData) {
      setIsNewUser(true);
      sessionStorage.removeItem('pendingUserData');
    }

    // 少し待ってから自動ログインを試行
    const timer = setTimeout(async () => {
      if (isNewUser && pendingUserData) {
        try {
          const userData = JSON.parse(pendingUserData);
          const { error } = await signIn(userData.email, userData.password);
          if (error) {
            console.error('Auto login failed:', error);
            // 自動ログインに失敗してもエラーは表示しない（手動ログインを促す）
          } else {
            // 新規ユーザーの場合、AIキーワード提案を自動実行
            if (userData.companyUrl) {
              try {
                await fetch('/api/ai-keyword-suggestion', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    companyUrl: userData.companyUrl,
                    userId: userData.id || 'new_user'
                  }),
                });
                console.log('AIキーワード提案を自動実行しました');
              } catch (error) {
                console.error('AIキーワード提案エラー:', error);
              }
            }
          }
        } catch (error) {
          console.error('Auto login error:', error);
        }
      }
      setLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [searchParams, isNewUser, signIn]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">決済処理を確認中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl p-8 shadow-md border border-gray-200 text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">エラーが発生しました</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
          >
            トップページに戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-xl p-8 shadow-md border border-gray-200 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          決済が完了しました！
        </h1>
        
        <p className="text-gray-600 mb-6">
          {isNewUser 
            ? 'アカウントの作成と決済が正常に完了しました。キーワード登録に進んでください。'
            : 'サブスクリプションの更新が完了しました。'
          }
        </p>

        <div className="space-y-3">
          {isNewUser ? (
            <>
              <Link
                href="/profile-wizard"
                className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-colors"
              >
                <User className="w-5 h-5 mr-2" />
                キーワード登録に進む
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link
                href="/search"
                className="w-full inline-flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                検索機能を試す
              </Link>
            </>
          ) : (
            <Link
              href="/dashboard"
              className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-colors"
            >
              ダッシュボードに戻る
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            ご不明な点がございましたら、サポートまでお問い合わせください。
          </p>
        </div>
      </div>
    </div>
  );
}
