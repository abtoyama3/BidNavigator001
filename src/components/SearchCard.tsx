'use client';
import { Highlight, Snippet } from 'react-instantsearch-hooks-web';
import type { Hit as AlgoliaHit } from 'instantsearch.js';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import { optimizeSearchResults } from '@/lib/algolia-config';

interface TenderHit extends AlgoliaHit<Record<string, any>> {
  prefe_text: string;
  gove_text: string;
  number_text?: string;
  work_text?: string;
  name_text: string;
  dep_text?: string;
  cont_text?: string;
  biddate_text?: string;
  skey_text?: string[];
  link1_text?: string;
  link2_text?: string;
  prf_gov_text?: string;
}

export default function SearchCard({ hit }: { hit: TenderHit }) {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // 最適化された検索結果を使用
  const optimizedHit = optimizeSearchResults([hit])[0];
  
  const bid = hit.biddate_text ? new Date(hit.biddate_text) : null;
  const dateStr = optimizedHit?.formattedBiddate || '-';
  
  // 日付の表示（文字列をそのまま表示）
  const biddateStr = hit.biddate_text || '-';
  const enddateStr = hit.enddate_text || '-';

  const toggleFavorite = async () => {
    if (!user || !supabase) return;
    
    setIsLoading(true);
    
    try {
      if (isFavorite) {
        // お気に入りから削除
        const { error } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('tender_id', hit.objectID);
        
        if (error) throw error;
        setIsFavorite(false);
      } else {
        // お気に入りに追加
        const { error } = await supabase
          .from('user_favorites')
          .insert({
            user_id: user.id,
            tender_id: hit.objectID,
            tender_data: hit,
          });
        
        if (error) throw error;
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Favorite toggle error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <article className="h-full bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-blue-300 group overflow-hidden">
      {/* ヘッダー: 案件名と期限 */}
      <div className="p-4 pb-3">
        {/* 案件名 - 横幅いっぱい、読みやすいフォント */}
        <div className="mb-3">
          <h2 className="text-sm font-medium text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">
            <a 
              href={hit.link1_text || '#'}
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label={`案件詳細: ${hit.name_text}`}
              className="block hover:text-blue-600 transition-colors"
              title={hit.name_text}
            >
              <Highlight attribute="name_text" hit={hit} />
            </a>
          </h2>
        </div>
        
        {/* 日付情報 - 公示日と期限 */}
        <div className="space-y-2">
          <div className="px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
            公示: {biddateStr}
          </div>
          <div className="px-2 py-1 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-200">
            期限: {enddateStr}
          </div>
        </div>
      </div>

      {/* メイン情報 */}
      <div className="px-4 pb-3 flex-1">
        {/* 発注者情報 */}
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="text-sm font-medium text-gray-700">{hit.prefe_text}</span>
            <span className="text-sm text-gray-500">•</span>
            <span className="text-sm text-gray-600 truncate" title={hit.gove_text}>{hit.gove_text}</span>
          </div>
        </div>

        {/* 業務種別 */}
        {hit.work_text && (
          <div className="mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              <Highlight attribute="work_text" hit={hit} />
            </span>
          </div>
        )}

        {/* 所管 */}
        {hit.dep_text && (
          <div className="mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 114 0 2 2 0 01-4 0zm8 0a2 2 0 114 0 2 2 0 01-4 0z" clipRule="evenodd" />
              </svg>
              <Highlight attribute="dep_text" hit={hit} />
            </span>
          </div>
        )}

        {/* 案件内容 */}
        {hit.cont_text && (
          <div className="text-xs text-gray-600 leading-relaxed line-clamp-2">
            <Snippet attribute="cont_text" hit={hit} />
          </div>
        )}
      </div>
      
      {/* フッター: アクションボタン */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center gap-2">
          {/* 詳細リンク */}
          {hit.link1_text && (
            <a 
              href={hit.link1_text}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-transparent text-xs font-medium rounded-md text-white bg-blue-400 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              詳細を見る
            </a>
          )}
          
          {/* 関連資料リンク */}
          {hit.link2_text && (
            <a 
              href={hit.link2_text}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              資料
            </a>
          )}
          
          {/* お気に入りボタン */}
          {user ? (
            <button
              onClick={toggleFavorite}
              disabled={isLoading}
              className={`inline-flex items-center justify-center px-3 py-2 border text-xs font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isFavorite
                  ? 'border-red-300 text-red-700 bg-red-50 hover:bg-red-100 focus:ring-red-500'
                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-blue-500'
              }`}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'お気に入りから削除' : 'お気に入りに追加'}
            >
              {isLoading ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : isFavorite ? (
                <>
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  保存済み
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  保存
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => window.location.href = '/auth'}
              className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              保存
            </button>
          )}
        </div>
      </div>
    </article>
  );
}


