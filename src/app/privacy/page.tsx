'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Shield, FileText, Calendar, User } from 'lucide-react';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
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
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    プライバシーポリシー
                  </h1>
                  <p className="text-sm text-gray-500">個人情報の取り扱いについて</p>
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
            className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-8"
          >
            {/* 更新情報 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-blue-900">最終更新日</span>
              </div>
              <p className="text-blue-800">2024年9月23日</p>
            </div>

            {/* プライバシーポリシー内容 */}
            <div className="prose prose-lg max-w-none">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <FileText className="w-6 h-6 mr-3 text-blue-600" />
                1. 基本方針
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                BidNavigater（以下「当サービス」）は、お客様の個人情報の保護を重要な責務と考え、
                個人情報の保護に関する法律（個人情報保護法）その他の関連法令を遵守し、
                適切な取り扱いを行います。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <User className="w-6 h-6 mr-3 text-blue-600" />
                2. 収集する個人情報
              </h2>
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">当サービスが収集する個人情報</h3>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>氏名、メールアドレス、電話番号</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>会社名、部署名、役職</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>検索キーワード、検索履歴</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>アクセスログ、IPアドレス、ブラウザ情報</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>支払い情報（クレジットカード情報は第三者決済サービスで管理）</span>
                  </li>
                </ul>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">3. 個人情報の利用目的</h2>
              <div className="space-y-4 text-gray-700">
                <p>当サービスは、収集した個人情報を以下の目的で利用します：</p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>入札情報検索サービスの提供</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>キーワード登録による自動通知機能の提供</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>サービス利用状況の分析・改善</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>お客様サポートの提供</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>料金請求・支払い処理</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>法的義務の履行</span>
                  </li>
                </ul>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">4. 個人情報の第三者提供</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                当サービスは、法令に基づく場合を除き、お客様の同意なく個人情報を第三者に提供することはありません。
                ただし、以下の場合は例外とします：
              </p>
              <ul className="space-y-2 ml-6 text-gray-700">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>法令に基づく場合</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>人の生命、身体または財産の保護のために必要がある場合</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>公衆衛生の向上または児童の健全な育成の推進のために特に必要がある場合</span>
                </li>
              </ul>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">5. 個人情報の安全管理</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                当サービスは、個人情報の漏洩、滅失または毀損の防止その他の個人情報の安全管理のために必要かつ適切な措置を講じます。
                具体的には、以下の対策を実施しています：
              </p>
              <ul className="space-y-2 ml-6 text-gray-700">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>SSL/TLS暗号化通信の採用</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>アクセス制御とログ監視</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>定期的なセキュリティ監査</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>従業員への個人情報保護研修の実施</span>
                </li>
              </ul>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">6. お客様の権利</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                お客様は、当サービスが保有する個人情報について、以下の権利を有します：
              </p>
              <ul className="space-y-2 ml-6 text-gray-700">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>個人情報の開示請求</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>個人情報の訂正・追加・削除請求</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>個人情報の利用停止・消去請求</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span>個人情報の第三者提供の停止請求</span>
                </li>
              </ul>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">7. お問い合わせ</h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 mb-4">
                  個人情報の取り扱いに関するお問い合わせは、以下までご連絡ください：
                </p>
                <div className="space-y-2 text-gray-700">
                  <p><strong>サービス名:</strong> BidNavigater</p>
                  <p><strong>メールアドレス:</strong> privacy@biddnavigater.com</p>
                  <p><strong>受付時間:</strong> 平日 9:00-18:00</p>
                </div>
              </div>

              <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>注意:</strong> 本プライバシーポリシーは、法令の改正や当サービスの変更に伴い、
                  予告なく変更される場合があります。変更後のプライバシーポリシーは、
                  当サービス上に掲載した時点で効力を生じるものとします。
                </p>
              </div>

              {/* 戻るボタン */}
              <div className="mt-8 flex justify-center">
                <button
                  onClick={() => {
                    // 画面を閉じる
                    window.close();
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>閉じる</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
