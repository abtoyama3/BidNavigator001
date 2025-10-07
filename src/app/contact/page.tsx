'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
  User,
  MessageSquare,
  Building2,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

interface ContactFormData {
  name: string;
  email: string;
  company: string;
  subject: string;
  category: string;
  message: string;
  phone?: string;
}

export default function ContactPage() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    company: '',
    subject: '',
    category: '',
    message: '',
    phone: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleInputChange = (field: keyof ContactFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: 'お問い合わせを受け付けました。内容を確認次第、担当者よりご連絡いたします。' 
        });
        
        // フォームをリセット
        setFormData({
          name: '',
          email: '',
          company: '',
          subject: '',
          category: '',
          message: '',
          phone: ''
        });
      } else {
        setMessage({ 
          type: 'error', 
          text: data.error || 'お問い合わせの送信に失敗しました。しばらく時間をおいて再度お試しください。' 
        });
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: 'ネットワークエラーが発生しました。しばらく時間をおいて再度お試しください。' 
      });
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'general', label: '一般的なお問い合わせ' },
    { value: 'technical', label: '技術的な問題' },
    { value: 'billing', label: '料金・請求について' },
    { value: 'feature', label: '機能追加のご要望' },
    { value: 'partnership', label: 'パートナーシップ' },
    { value: 'other', label: 'その他' }
  ];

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
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    お問い合わせ
                  </h1>
                  <p className="text-sm text-gray-600">ご質問・ご要望をお気軽にお寄せください</p>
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
            className="max-w-6xl mx-auto"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* 左カラム - お問い合わせフォーム */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl p-8 border border-gray-200 hover:border-blue-300 shadow-md">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">お問い合わせフォーム</h2>
                  
                  {/* メッセージ表示 */}
                  {message && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 mb-6 rounded-lg flex items-center ${
                        message.type === 'success' 
                          ? 'bg-green-100 text-green-700 border border-green-200'
                          : 'bg-red-100 text-red-700 border border-red-200'
                      }`}
                    >
                      {message.type === 'success' ? (
                        <CheckCircle className="h-5 w-5 mr-2" />
                      ) : (
                        <AlertCircle className="h-5 w-5 mr-2" />
                      )}
                      {message.text}
                    </motion.div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 基本情報 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-cyan-600">基本情報</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            お名前 <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="text"
                              value={formData.name}
                              onChange={(e) => handleInputChange('name', e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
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
                              value={formData.company}
                              onChange={(e) => handleInputChange('company', e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                              placeholder="株式会社サンプル"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            メールアドレス <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="email"
                              value={formData.email}
                              onChange={(e) => handleInputChange('email', e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                              placeholder="your@email.com"
                              required
                            />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            電話番号
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => handleInputChange('phone', e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                              placeholder="03-1234-5678"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* お問い合わせ内容 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-cyan-600">お問い合わせ内容</h3>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          カテゴリ <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.category}
                          onChange={(e) => handleInputChange('category', e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          required
                        >
                          <option value="">カテゴリを選択してください</option>
                          {categories.map((category) => (
                            <option key={category.value} value={category.value}>
                              {category.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          件名 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.subject}
                          onChange={(e) => handleInputChange('subject', e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          placeholder="お問い合わせの件名を入力してください"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          メッセージ <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <MessageSquare className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                          <textarea
                            value={formData.message}
                            onChange={(e) => handleInputChange('message', e.target.value)}
                            rows={6}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 resize-none"
                            placeholder="お問い合わせ内容を詳しくお書きください"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* 送信ボタン */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span>送信中...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5" />
                          <span>お問い合わせを送信</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* 右カラム - 連絡先情報 */}
              <div className="lg:col-span-1">
                <div className="space-y-6">
                  {/* 連絡先情報 */}
                  <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">連絡先情報</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <Mail className="w-5 h-5 text-cyan-500 mt-1" />
                        <div>
                          <p className="font-medium text-gray-900">メール</p>
                          <p className="text-gray-600">support@bidnavigater.com</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <Phone className="w-5 h-5 text-cyan-500 mt-1" />
                        <div>
                          <p className="font-medium text-gray-900">電話</p>
                          <p className="text-gray-600">03-1234-5678</p>
                          <p className="text-sm text-gray-500">平日 9:00-18:00</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <MapPin className="w-5 h-5 text-cyan-500 mt-1" />
                        <div>
                          <p className="font-medium text-gray-900">住所</p>
                          <p className="text-gray-600">
                            〒100-0001<br />
                            東京都千代田区千代田1-1-1<br />
                            BidNavigaterビル 5F
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <Clock className="w-5 h-5 text-cyan-500 mt-1" />
                        <div>
                          <p className="font-medium text-gray-900">営業時間</p>
                          <p className="text-gray-600">平日 9:00-18:00</p>
                          <p className="text-sm text-gray-500">土日祝日は休業</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* よくある質問 */}
                  <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">よくある質問</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">Q. 料金プランについて</p>
                        <p className="text-gray-600 text-sm">A. 月額4万円のスタンダードプランをご用意しています。</p>
                      </div>
                      
                      <div>
                        <p className="font-medium text-gray-900 text-sm">Q. 無料トライアルはありますか？</p>
                        <p className="text-gray-600 text-sm">A. 14日間の無料トライアルをご利用いただけます。</p>
                      </div>
                      
                      <div>
                        <p className="font-medium text-gray-900 text-sm">Q. サポート体制は？</p>
                        <p className="text-gray-600 text-sm">A. 平日9:00-18:00にメール・電話サポートを提供しています。</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <Link
                        href="/faq"
                        className="text-cyan-600 hover:text-cyan-500 text-sm font-medium transition-colors"
                      >
                        よくある質問をもっと見る →
                      </Link>
                    </div>
                  </div>

                  {/* レスポンス時間 */}
                  <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl p-6 border border-cyan-200">
                    <h3 className="text-lg font-semibold text-cyan-800 mb-2">お問い合わせへの回答</h3>
                    <p className="text-cyan-700 text-sm">
                      お問い合わせいただいた内容には、原則として2営業日以内にご回答いたします。
                      緊急の場合は、お電話にてお問い合わせください。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
