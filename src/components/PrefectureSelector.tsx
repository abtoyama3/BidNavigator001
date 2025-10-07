'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Check, Search } from 'lucide-react';

interface Prefecture {
  name: string;
  region: string;
  count: number;
}

interface PrefectureSelectorProps {
  selectedPrefectures: string[];
  onSelectionChange: (prefectures: string[]) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function PrefectureSelector({
  selectedPrefectures,
  onSelectionChange,
  isOpen,
  onClose
}: PrefectureSelectorProps) {
  const [prefectures, setPrefectures] = useState<Prefecture[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // 都道府県データの取得
  useEffect(() => {
    async function fetchPrefectures() {
      try {
        const response = await fetch('/api/prefectures');
        const data = await response.json();
        
        if (data.success) {
          setPrefectures(data.prefectures);
        } else {
          console.error('都道府県データの取得に失敗:', data.error);
        }
      } catch (error) {
        console.error('都道府県データの取得エラー:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchPrefectures();
  }, []);

  // 検索フィルタ
  const filteredPrefectures = prefectures.filter(prefecture =>
    prefecture.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prefecture.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 地方別にグループ化
  const groupedPrefectures = filteredPrefectures.reduce((groups, prefecture) => {
    const region = prefecture.region;
    if (!groups[region]) {
      groups[region] = [];
    }
    groups[region].push(prefecture);
    return groups;
  }, {} as Record<string, Prefecture[]>);

  // 都道府県の選択/解除
  const togglePrefecture = (prefectureName: string) => {
    const newSelection = selectedPrefectures.includes(prefectureName)
      ? selectedPrefectures.filter(name => name !== prefectureName)
      : [...selectedPrefectures, prefectureName];
    
    onSelectionChange(newSelection);
  };

  // 全選択/全解除
  const toggleAll = () => {
    if (selectedPrefectures.length === filteredPrefectures.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(filteredPrefectures.map(p => p.name));
    }
  };

  // 選択をクリア
  const clearSelection = () => {
    onSelectionChange([]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* オーバーレイ */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          
          {/* ポップアップ */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 md:inset-8 lg:inset-16 xl:inset-32 bg-slate-900/95 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl z-50 flex flex-col"
          >
            {/* ヘッダー */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center space-x-3">
                <MapPin className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-semibold text-white">都道府県を選択</h2>
                {selectedPrefectures.length > 0 && (
                  <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm border border-purple-400/30">
                    {selectedPrefectures.length}件選択中
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* 検索バーとアクション */}
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="都道府県を検索..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/10 border border-white/30 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={toggleAll}
                  className="px-4 py-3 bg-purple-500/20 border border-purple-400/30 text-purple-300 rounded-xl hover:bg-purple-500/30 transition-colors text-sm font-medium"
                >
                  {selectedPrefectures.length === filteredPrefectures.length ? '全解除' : '全選択'}
                </button>
                <button
                  onClick={clearSelection}
                  className="px-4 py-3 bg-gray-500/20 border border-gray-400/30 text-gray-300 rounded-xl hover:bg-gray-500/30 transition-colors text-sm font-medium"
                >
                  クリア
                </button>
              </div>
            </div>

            {/* 都道府県リスト */}
            <div className="flex-1 overflow-y-auto p-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400 mx-auto"></div>
                  <p className="text-gray-400 mt-4">読み込み中...</p>
                </div>
              ) : filteredPrefectures.length === 0 ? (
                <div className="text-center py-12">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">該当する都道府県が見つかりません</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(groupedPrefectures).map(([region, regionPrefectures]) => (
                    <div key={region}>
                      <h4 className="text-sm font-semibold text-purple-300 mb-3 border-b border-purple-400/30 pb-2">
                        {region}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {regionPrefectures.map((prefecture) => (
                          <label
                            key={prefecture.name}
                            className={`flex items-center space-x-3 p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:bg-white/5 ${
                              selectedPrefectures.includes(prefecture.name)
                                ? 'bg-purple-500/20 border-purple-400/50'
                                : 'bg-white/5 border-white/20 hover:border-white/30'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={selectedPrefectures.includes(prefecture.name)}
                              onChange={() => togglePrefecture(prefecture.name)}
                              className="sr-only"
                            />
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              selectedPrefectures.includes(prefecture.name)
                                ? 'bg-purple-500 border-purple-500'
                                : 'border-white/30'
                            }`}>
                              {selectedPrefectures.includes(prefecture.name) && (
                                <Check className="w-3 h-3 text-white" />
                              )}
                            </div>
                            <div className="flex-1">
                              <span className="text-white font-medium">{prefecture.name}</span>
                              <span className="text-gray-400 text-sm ml-2">({prefecture.count}件)</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* フッター */}
            <div className="p-6 border-t border-white/10">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">
                  {selectedPrefectures.length > 0 ? (
                    <>選択中: {selectedPrefectures.join(', ')}</>
                  ) : (
                    '都道府県を選択してください'
                  )}
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={onClose}
                    className="px-6 py-3 bg-white/10 border border-white/30 text-white rounded-xl hover:bg-white/20 transition-colors"
                  >
                    キャンセル
                  </button>
                  <button
                    onClick={onClose}
                    className="px-6 py-3 bg-purple-500 border border-purple-400 text-white rounded-xl hover:bg-purple-600 transition-colors"
                  >
                    適用 ({selectedPrefectures.length})
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
