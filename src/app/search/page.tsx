'use client';
import { useState, useEffect } from 'react';
import {
  InstantSearch,
  Hits,
  SearchBox,
  Pagination,
  SortBy,
  Stats,
  RefinementList,
  Configure,
  useStats,
  useHits,
  useRefinementList,
  useInstantSearch
} from 'react-instantsearch-hooks-web';
import { Hit as AlgoliaHit } from 'instantsearch.js';
import SearchCard from '@/components/SearchCard';
import { searchClient, getIndexName, optimizeSearchResults } from '@/lib/algolia-config';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  ArrowLeft, 
  MapPin, 
  Calendar,
  SortAsc,
  Zap,
  Target,
  Sparkles,
  Menu,
  X
} from 'lucide-react';
import Link from 'next/link';

// searchClientは algolia-config.ts からインポート

// カスタム統計コンポーネント
function CustomStats() {
  const { nbHits, processingTimeMS } = useStats();
  const { hits } = useHits();
  
  return (
    <div className="text-sm text-gray-600 font-medium">
      検索結果: {nbHits?.toLocaleString() || 0}件 | 処理時間: {processingTimeMS || 0}ms
    </div>
  );
}


export default function SearchPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedPrefectures, setSelectedPrefectures] = useState<string[]>([]);
  const [prefectures, setPrefectures] = useState<Array<{name: string, region: string, count: number}>>([]);

  // 都道府県データを取得
  useEffect(() => {
    const fetchPrefectures = async () => {
      try {
        const response = await fetch('/api/prefectures');
        const data = await response.json();
        if (data.success) {
          setPrefectures(data.prefectures);
        }
      } catch (error) {
        console.error('都道府県データの取得に失敗しました:', error);
      }
    };

    fetchPrefectures();
  }, []);

  // デバッグ用：選択された都道府県をログ出力
  useEffect(() => {
    if (selectedPrefectures.length > 0) {
      console.log('選択された都道府県:', selectedPrefectures);
      console.log('フィルタ形式:', selectedPrefectures.map(pref => `prefe_text:${pref}`));
    }
  }, [selectedPrefectures]);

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
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <div className="w-6 h-6 relative">
                      <div className="absolute inset-0 bg-white rounded-sm transform rotate-45"></div>
                      <div className="absolute inset-0 bg-white rounded-sm transform -rotate-45"></div>
                      <div className="absolute inset-1 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-sm transform rotate-45"></div>
                    </div>
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                    BidNavigater
                  </h1>
                  <p className="text-xs text-gray-400 font-medium">入札情報検索プラットフォーム</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-4">
                <Link
                  href="/profile-wizard"
                  className="text-gray-600 hover:text-cyan-600 transition-colors"
                >
                  キーワード登録
                </Link>
                <Link
                  href="/auth"
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300"
                >
                  ログイン
                </Link>
              </div>
              
              {/* ハンバーガーメニューボタン */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-cyan-600 transition-colors"
                aria-label="メニューを開く"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
          
          {/* モバイルメニュー */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden border-t border-gray-200 bg-white"
            >
              <div className="px-4 py-4 space-y-4">
                <Link
                  href="/profile-wizard"
                  className="block text-gray-600 hover:text-cyan-600 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  キーワード登録
                </Link>
                <div className="pt-4 border-t border-white/10">
                  <Link
                    href="/auth"
                    className="block bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 text-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    ログイン
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* ヒーローセクション */}
      <section className="py-12 bg-gradient-to-r from-cyan-50 to-blue-50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
              入札情報検索
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              AIを活用した精密な検索で、あなたに最適な入札案件を見つけましょう
            </p>
          </motion.div>
        </div>
      </section>

      {/* 検索エリア */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          
          <InstantSearch
            searchClient={searchClient}
            indexName={getIndexName()}
          >
            <Configure 
              facetFilters={selectedPrefectures.length > 0 
                ? [selectedPrefectures.map(pref => `prefe_text:${pref}`)]
                : undefined
              }
            />
            
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* 左ペイン: フィルタ */}
              <aside className="lg:col-span-3 space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md"
                >
                  <div className="flex items-center space-x-2 mb-4">
                    <Search className="w-5 h-5 text-cyan-500" />
                    <h3 className="text-lg font-semibold text-gray-900">検索条件</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <SearchBox 
                      placeholder="案件名・業務名・所管などで検索" 
                    classNames={{
                      root: 'w-full',
                      form: 'relative',
                      input: 'w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent',
                      submit: 'absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500',
                      reset: 'absolute right-10 top-1/2 transform -translate-y-1/2 text-gray-500'
                    }}
                    />
                    
                    <CustomStats />
                  </div>
                </motion.div>

                {/* 都道府県フィルタ */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md"
                >
                  <div className="flex items-center space-x-2 mb-4">
                    <MapPin className="w-5 h-5 text-cyan-500" />
                    <h3 className="text-lg font-semibold text-gray-900">都道府県</h3>
                  </div>
                  
                  <div className="space-y-3">
                    {/* カスタム都道府県フィルタ */}
                    <div className="space-y-2">
                      <div className="text-sm text-gray-600 mb-2">
                        都道府県を選択してください:
                      </div>
                      
                      {/* 都道府県一覧（エリア別） */}
                      <div className="max-h-60 overflow-y-auto">
                        {['北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州・沖縄', 'その他', '国'].map(region => {
                          const regionPrefectures = prefectures
                            .filter(p => p.region === region)
                            .sort((a, b) => a.name.localeCompare(b.name, 'ja'));
                          
                          if (regionPrefectures.length === 0) return null;
                          
                          return (
                            <div key={region} className="mb-4">
                              <h4 className="text-sm font-semibold text-gray-700 mb-2 border-b border-gray-200 pb-1">
                                {region}
                              </h4>
                              <div className="grid grid-cols-2 gap-2">
                                {regionPrefectures.map(prefecture => (
                                  <label key={prefecture.name} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                                    <input
                                      type="checkbox"
                                      checked={selectedPrefectures.includes(prefecture.name)}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedPrefectures([...selectedPrefectures, prefecture.name]);
                                        } else {
                                          setSelectedPrefectures(selectedPrefectures.filter(p => p !== prefecture.name));
                                        }
                                      }}
                                      className="w-4 h-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500 bg-white"
                                    />
                                    <span className="text-sm text-gray-900 font-medium">{prefecture.name}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      {/* 選択中の都道府県 */}
                      {selectedPrefectures.length > 0 && (
                        <div className="mt-3">
                          <div className="text-xs text-gray-500 mb-1">選択中:</div>
                          <div className="flex flex-wrap gap-1">
                            {selectedPrefectures.map(prefecture => (
                              <span
                                key={prefecture}
                                className="inline-flex items-center space-x-1 bg-cyan-100 text-cyan-700 px-2 py-1 rounded-lg text-xs"
                              >
                                <span>{prefecture}</span>
                                <button
                                  onClick={() => setSelectedPrefectures(selectedPrefectures.filter(p => p !== prefecture))}
                                  className="hover:text-cyan-900"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
                
                {/* 並び替え */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md"
                >
                  <div className="flex items-center space-x-2 mb-4">
                    <SortAsc className="w-5 h-5 text-cyan-500" />
                    <h3 className="text-lg font-semibold text-gray-900">並び替え</h3>
                  </div>
                  
                  <SortBy
                    items={[
                      { label: '関連度', value: getIndexName() },
                      { label: '入札期限が新しい', value: getIndexName('biddate_desc') },
                      { label: '入札期限が古い', value: getIndexName('biddate_asc') },
                    ]}
                    classNames={{
                      root: 'w-full',
                      select: 'w-full bg-white border border-gray-300 rounded-xl px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm'
                    }}
                  />
                </motion.div>
              </aside>

              {/* 右ペイン: カード一覧 */}
              <main className="lg:col-span-9">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="space-y-6"
                >
                  <Hits 
                    hitComponent={SearchCard as any}
                    classNames={{
                      root: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6',
                      list: 'contents',
                      item: 'contents'
                    }}
                  />
                  
                  <div className="flex justify-center mt-8">
                    <Pagination 
                      showFirst 
                      showLast 
                    classNames={{
                      root: 'flex items-center space-x-2',
                      list: 'flex items-center space-x-2',
                      item: 'rounded-lg',
                      link: 'px-4 py-2 bg-gray-100 text-gray-700 hover:bg-cyan-100 hover:text-cyan-700 transition-colors rounded-lg',
                      selectedItem: 'bg-cyan-100 text-cyan-700',
                      disabledItem: 'opacity-50 cursor-not-allowed'
                    }}
                    />
                  </div>
                </motion.div>
              </main>
            </div>
          </InstantSearch>
        </div>
      </section>
    </main>
  );
}
