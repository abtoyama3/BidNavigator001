'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings,
  Search,
  User,
  Bell,
  Shield,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('keywords');

  const settingsItems = [
    {
      id: 'keywords',
      title: 'キーワード管理',
      description: '検索キーワードとNOTキーワードの設定',
      icon: Search,
      href: '/settings/keywords'
    },
    {
      id: 'profile',
      title: 'プロフィール設定',
      description: 'アカウント情報の変更',
      icon: User,
      href: '/settings/profile'
    },
    {
      id: 'notifications',
      title: '通知設定',
      description: 'メール通知の設定',
      icon: Bell,
      href: '/settings/notifications'
    },
    {
      id: 'security',
      title: 'セキュリティ',
      description: 'パスワード変更とセキュリティ設定',
      icon: Shield,
      href: '/settings/security'
    }
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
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
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Settings className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    設定
                  </h1>
                  <p className="text-xs text-gray-600 font-medium">アカウントとアプリケーション設定</p>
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
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">設定メニュー</h2>
              
              <div className="space-y-4">
                {settingsItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="block"
                    >
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center">
                            <Icon className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-gray-900 font-medium">{item.title}</h3>
                            <p className="text-sm text-gray-600">{item.description}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
