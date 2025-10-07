'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Settings,
  Database,
  Filter
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

interface UserKeyword {
  id: string;
  keyword_type: 'keyword' | 'not_keyword' | 'industry' | 'field';
  keyword_value: string;
  parent_keyword_id?: string;
}

interface TaxonomyData {
  [category: string]: {
    [subcategory: string]: {
      [field: string]: {
        keywords: string[];
        notKeywords: string[];
      };
    };
  };
}

export default function UserKeywordManagementPage() {
  const { user } = useAuth();
  const [userKeywords, setUserKeywords] = useState<UserKeyword[]>([]);
  const [taxonomyData, setTaxonomyData] = useState<TaxonomyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [editingKeyword, setEditingKeyword] = useState<string | null>(null);
  const [newKeywordValue, setNewKeywordValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [selectedField, setSelectedField] = useState<string>('');

  // ユーザーのキーワードを取得
  const fetchUserKeywords = async () => {
    if (!user) return;

    try {
      const response = await fetch('/api/user/keywords');
      const data = await response.json();
      
      if (data.success) {
        setUserKeywords(data.keywords);
      } else {
        setMessage({ type: 'error', text: data.error || 'キーワードの取得に失敗しました' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'キーワードの取得に失敗しました' });
    }
  };

  // 分類データを取得
  const fetchTaxonomyData = async () => {
    try {
      const response = await fetch('/api/taxonomy');
      const data = await response.json();
      
      if (data.success) {
        setTaxonomyData(data.taxonomy);
      } else {
        setMessage({ type: 'error', text: data.error || '分類データの取得に失敗しました' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '分類データの取得に失敗しました' });
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchUserKeywords(), fetchTaxonomyData()]);
      setIsLoading(false);
    };

    loadData();
  }, [user]);

  // キーワードの保存
  const saveKeywords = async () => {
    if (!user) return;

    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/user/keywords', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords: userKeywords
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'キーワードを保存しました' });
        setEditingKeyword(null);
        setNewKeywordValue('');
      } else {
        setMessage({ type: 'error', text: data.error || 'キーワードの保存に失敗しました' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'キーワードの保存に失敗しました' });
    } finally {
      setIsSaving(false);
    }
  };

  // キーワードの削除
  const deleteKeyword = (keywordId: string) => {
    setUserKeywords(prev => prev.filter(kw => kw.id !== keywordId));
  };

  // キーワードの編集開始
  const startEditing = (keyword: UserKeyword) => {
    setEditingKeyword(keyword.id);
    setNewKeywordValue(keyword.keyword_value);
  };

  // キーワードの編集保存
  const saveEditing = () => {
    if (!editingKeyword || !newKeywordValue.trim()) return;

    setUserKeywords(prev => prev.map(kw => 
      kw.id === editingKeyword 
        ? { ...kw, keyword_value: newKeywordValue.trim() }
        : kw
    ));

    setEditingKeyword(null);
    setNewKeywordValue('');
  };

  // キーワードの編集キャンセル
  const cancelEditing = () => {
    setEditingKeyword(null);
    setNewKeywordValue('');
  };

  // 新しいキーワードの追加
  const addKeyword = (type: 'keyword' | 'not_keyword', value: string) => {
    if (!value.trim()) return;

    const newKeyword: UserKeyword = {
      id: `temp_${Date.now()}`,
      keyword_type: type,
      keyword_value: value.trim()
    };

    setUserKeywords(prev => [...prev, newKeyword]);
  };

  // 分類データからキーワードを追加
  const addFromTaxonomy = (type: 'keyword' | 'not_keyword', value: string) => {
    if (!value.trim()) return;

    // 既に存在するかチェック
    const exists = userKeywords.some(kw => 
      kw.keyword_type === type && kw.keyword_value === value.trim()
    );

    if (!exists) {
      addKeyword(type, value);
    }
  };

  // フィルタリングされたキーワード
  const filteredKeywords = userKeywords.filter(kw => {
    const matchesSearch = kw.keyword_value.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = !selectedCategory || kw.keyword_type === selectedCategory;
    return matchesSearch && matchesType;
  });

  // 分類データのオプション
  const categoryOptions = taxonomyData ? Object.keys(taxonomyData) : [];
  const subcategoryOptions = taxonomyData && selectedCategory ? Object.keys(taxonomyData[selectedCategory]) : [];
  const fieldOptions = taxonomyData && selectedCategory && selectedSubcategory ? Object.keys(taxonomyData[selectedCategory][selectedSubcategory]) : [];

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/settings"
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>設定に戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Search className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    キーワード管理
                  </h1>
                  <p className="text-xs text-gray-600 font-medium">検索キーワードの設定・編集</p>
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
            className="max-w-6xl mx-auto"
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* キーワード一覧 */}
              <div className="lg:col-span-2">
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                      <Search className="w-5 h-5" />
                      <span>登録済みキーワード</span>
                    </h2>
                    <button
                      onClick={saveKeywords}
                      disabled={isSaving}
                      className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-cyan-700 transition-all duration-300 disabled:opacity-50"
                    >
                      {isSaving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>保存中...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>保存</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* 検索・フィルター */}
                  <div className="mb-6 space-y-4">
                    <div className="flex space-x-4">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="キーワードを検索..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-white border border-gray-300 rounded-xl px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">すべてのタイプ</option>
                        <option value="keyword">キーワード</option>
                        <option value="not_keyword">NOTキーワード</option>
                        <option value="industry">業種</option>
                        <option value="field">分野</option>
                      </select>
                    </div>
                  </div>

                  {/* キーワード一覧 */}
                  <div className="space-y-3">
                    {filteredKeywords.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>キーワードが登録されていません</p>
                        <p className="text-sm">右側の分類データからキーワードを追加してください</p>
                      </div>
                    ) : (
                      filteredKeywords.map((keyword) => (
                        <div
                          key={keyword.id}
                          className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              {editingKeyword === keyword.id ? (
                                <div className="flex items-center space-x-2">
                                  <input
                                    type="text"
                                    value={newKeywordValue}
                                    onChange={(e) => setNewKeywordValue(e.target.value)}
                                    className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-1 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    autoFocus
                                  />
                                  <button
                                    onClick={saveEditing}
                                    className="p-1 text-green-600 hover:text-green-500"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={cancelEditing}
                                    className="p-1 text-red-600 hover:text-red-500"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <div>
                                  <div className="flex items-center space-x-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      keyword.keyword_type === 'keyword' ? 'bg-blue-100 text-blue-700' :
                                      keyword.keyword_type === 'not_keyword' ? 'bg-red-100 text-red-700' :
                                      keyword.keyword_type === 'industry' ? 'bg-green-100 text-green-700' :
                                      'bg-purple-100 text-purple-700'
                                    }`}>
                                      {keyword.keyword_type === 'keyword' ? 'キーワード' :
                                       keyword.keyword_type === 'not_keyword' ? 'NOTキーワード' :
                                       keyword.keyword_type === 'industry' ? '業種' : '分野'}
                                    </span>
                                    <span className="text-gray-900 font-medium">{keyword.keyword_value}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                            {editingKeyword !== keyword.id && (
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => startEditing(keyword)}
                                  className="p-2 text-blue-600 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteKeyword(keyword.id)}
                                  className="p-2 text-red-600 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* 分類データ参照 */}
              <div className="lg:col-span-1">
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center space-x-2">
                    <Database className="w-5 h-5" />
                    <span>分類データ参照</span>
                  </h2>

                  {!taxonomyData ? (
                    <div className="text-center py-8 text-gray-500">
                      <Database className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">分類データを読み込み中...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* カテゴリ選択 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">大分類</label>
                        <select
                          value={selectedCategory}
                          onChange={(e) => {
                            setSelectedCategory(e.target.value);
                            setSelectedSubcategory('');
                            setSelectedField('');
                          }}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">選択してください</option>
                          {categoryOptions.map(category => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </select>
                      </div>

                      {/* サブカテゴリ選択 */}
                      {selectedCategory && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">業種</label>
                          <select
                            value={selectedSubcategory}
                            onChange={(e) => {
                              setSelectedSubcategory(e.target.value);
                              setSelectedField('');
                            }}
                            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">選択してください</option>
                            {subcategoryOptions.map(subcategory => (
                              <option key={subcategory} value={subcategory}>{subcategory}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* フィールド選択 */}
                      {selectedSubcategory && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">分野</label>
                          <select
                            value={selectedField}
                            onChange={(e) => setSelectedField(e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">選択してください</option>
                            {fieldOptions.map(field => (
                              <option key={field} value={field}>{field}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* キーワード一覧 */}
                      {selectedField && taxonomyData[selectedCategory][selectedSubcategory][selectedField] && (
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-sm font-medium text-gray-700 mb-2">キーワード</h3>
                            <div className="space-y-1">
                              {taxonomyData[selectedCategory][selectedSubcategory][selectedField].keywords.map((keyword, index) => (
                                <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-2">
                                  <span className="text-gray-900 text-sm">{keyword}</span>
                                  <button
                                    onClick={() => addFromTaxonomy('keyword', keyword)}
                                    className="p-1 text-blue-600 hover:text-blue-500"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h3 className="text-sm font-medium text-gray-700 mb-2">NOTキーワード</h3>
                            <div className="space-y-1">
                              {taxonomyData[selectedCategory][selectedSubcategory][selectedField].notKeywords.map((keyword, index) => (
                                <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-2">
                                  <span className="text-gray-900 text-sm">{keyword}</span>
                                  <button
                                    onClick={() => addFromTaxonomy('not_keyword', keyword)}
                                    className="p-1 text-red-600 hover:text-red-500"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
