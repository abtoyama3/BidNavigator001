'use client';
import { useState } from 'react';
import {
  InstantSearch,
  Hits,
  SearchBox,
  Configure,
  useStats,
  useHits,
  useRefinementList
} from 'react-instantsearch-hooks-web';
import { searchClient, getIndexName } from '@/lib/algolia-config';

// カスタム統計コンポーネント
function CustomStats() {
  const { nbHits, processingTimeMS } = useStats();
  
  console.log('CustomStats - nbHits:', nbHits, 'processingTimeMS:', processingTimeMS);
  
  return (
    <div className="text-lg font-bold text-blue-600 mb-4">
      検索結果: {nbHits?.toLocaleString() || 0}件 | 処理時間: {processingTimeMS || 0}ms
    </div>
  );
}

// 案件データ表示コンポーネント
function CaseList() {
  const { hits } = useHits();
  
  console.log('CaseList - hits:', hits);
  
  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-3">案件データ（最大10件表示）</h3>
      <div className="text-sm text-gray-600 mb-2">
        取得件数: {hits.length}件
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {hits.slice(0, 10).map((hit: any, index: number) => (
          <div key={hit.objectID || index} className="p-3 bg-gray-50 rounded border">
            <div className="text-sm">
              <div className="font-semibold text-gray-800 mb-1">
                {hit.name_text || hit.name || '案件名なし'}
              </div>
              <div className="text-gray-600">
                <div>都道府県: {hit.prefe_text || hit.prefecture || '不明'}</div>
                <div>発注者: {hit.organization_text || hit.organization || '不明'}</div>
                <div>予算: {hit.budget_text || hit.budget || '不明'}</div>
                <div>締切: {hit.deadline_text || hit.deadline || '不明'}</div>
              </div>
            </div>
          </div>
        ))}
        {hits.length === 0 && (
          <div className="text-gray-500 text-center py-4">
            検索結果がありません
          </div>
        )}
      </div>
    </div>
  );
}

// 都道府県フィルタコンポーネント
function PrefectureFilter() {
  const { items, refine } = useRefinementList({
    attribute: 'prefe_text',
    operator: 'or'
  });

  console.log('PrefectureFilter items:', items);

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-3">都道府県フィルタ</h3>
      <div className="text-sm text-gray-600 mb-2">
        利用可能な都道府県: {items.length}件
      </div>
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {items.map((item) => (
          <label key={item.value} className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={item.isRefined}
              onChange={() => {
                console.log('Refining:', item.value, 'Current state:', item.isRefined);
                refine(item.value);
              }}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm">
              {item.label || item.value} ({item.count}件)
            </span>
          </label>
        ))}
        {items.length === 0 && (
          <div className="text-gray-500 text-sm">
            都道府県データが見つかりません
          </div>
        )}
      </div>
    </div>
  );
}

export default function TestAlgoliaPage() {
  const [testStep, setTestStep] = useState(1);
  const [debugResult, setDebugResult] = useState<any>(null);

  const runTest = async (step: number) => {
    setTestStep(step);
    
    // デバッグ用のAPIを呼び出し
    try {
      const response = await fetch('/api/debug-algolia-query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: '工事',
          testStep: step
        })
      });
      
      const result = await response.json();
      setDebugResult(result);
      console.log('デバッグ結果:', result);
    } catch (error) {
      console.error('デバッグAPI呼び出しエラー:', error);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Algolia検索テスト</h1>
        
        {/* テストボタン */}
        <div className="mb-8 space-x-4">
          <button
            onClick={() => runTest(1)}
            className={`px-4 py-2 rounded ${
              testStep === 1 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            テスト1: 工事
          </button>
          <button
            onClick={() => runTest(2)}
            className={`px-4 py-2 rounded ${
              testStep === 2 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            テスト2: 工事 AND 東京都
          </button>
          <button
            onClick={() => runTest(3)}
            className={`px-4 py-2 rounded ${
              testStep === 3 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            テスト3: 工事 AND (東京都 OR 千葉県)
          </button>
        </div>

        {/* テスト説明 */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h2 className="font-semibold mb-2">現在のテスト:</h2>
          {testStep === 1 && (
            <p>検索条件: 「工事」で固定検索</p>
          )}
          {testStep === 2 && (
            <p>検索条件: 「工事」+ 東京都フィルタ</p>
          )}
          {testStep === 3 && (
            <p>検索条件: 「工事」+ 東京都と千葉県のORフィルタ</p>
          )}
        </div>

        <InstantSearch
          searchClient={searchClient}
          indexName={getIndexName()}
        >
          <Configure 
            query="工事"
            hitsPerPage={20}
            attributesToRetrieve={['objectID', 'name_text', 'prefe_text', 'organization_text', 'budget_text', 'deadline_text']}
          />
          
          <div className="bg-white p-6 rounded-lg shadow">
            <CustomStats />
            
            {testStep >= 2 && <PrefectureFilter />}
            
            <CaseList />
            
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-3">検索設定詳細</h3>
              <div className="text-sm text-gray-600">
                <p>インデックス名: {getIndexName()}</p>
                <p>検索クエリ: 工事（固定）</p>
                <p>テストステップ: {testStep}</p>
                {testStep >= 2 && <p>都道府県フィルタ: 有効</p>}
                {testStep === 3 && <p>OR検索: 東京都 OR 千葉県</p>}
              </div>
            </div>

            {debugResult && (
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-yellow-800">デバッグ結果</h3>
                <div className="text-sm space-y-2">
                  <div>
                    <strong>送信パラメータ:</strong>
                    <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                      {JSON.stringify(debugResult.searchParams, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <strong>検索結果:</strong>
                    <ul className="ml-4">
                      <li>総件数: {debugResult.searchResult.nbHits}件</li>
                      <li>処理時間: {debugResult.searchResult.processingTimeMS}ms</li>
                      <li>実際のクエリ: {debugResult.searchResult.query}</li>
                    </ul>
                  </div>
                  {Object.keys(debugResult.prefectureDistribution).length > 0 && (
                    <div>
                      <strong>都道府県分布（上位10件）:</strong>
                      <ul className="ml-4 text-xs">
                        {Object.entries(debugResult.prefectureDistribution)
                          .sort(([,a], [,b]) => (b as number) - (a as number))
                          .slice(0, 10)
                          .map(([pref, count]) => (
                            <li key={pref}>{pref}: {count}件</li>
                          ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </InstantSearch>
      </div>
    </main>
  );
}
