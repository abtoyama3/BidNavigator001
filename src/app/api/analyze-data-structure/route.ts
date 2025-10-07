import { NextRequest, NextResponse } from 'next/server';
import { searchClient } from '@/lib/algolia-config';

export async function GET(request: NextRequest) {
  try {
    const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX!;
    const index = searchClient.initIndex(indexName);

    console.log('=== データ構造分析 ===');

    // 実際のデータを取得
    const result = await index.search('工事', {
      hitsPerPage: 10,
      attributesToRetrieve: ['*'] // すべてのフィールドを取得
    });

    console.log('取得したデータの構造:');
    if (result.hits.length > 0) {
      const firstHit = result.hits[0] as any;
      console.log('最初のレコードのフィールド:');
      Object.keys(firstHit).forEach(key => {
        console.log(`  ${key}: ${typeof firstHit[key]} = "${firstHit[key]}"`);
      });
    }

    // 都道府県関連のフィールドを探す
    const prefectureFields = new Set<string>();
    result.hits.forEach((hit: any) => {
      Object.keys(hit).forEach(key => {
        if (key.toLowerCase().includes('pref') || 
            key.toLowerCase().includes('都') || 
            key.toLowerCase().includes('県') ||
            key.toLowerCase().includes('府')) {
          prefectureFields.add(key);
        }
      });
    });

    console.log('都道府県関連のフィールド:');
    Array.from(prefectureFields).forEach(field => {
      console.log(`  ${field}`);
    });

    // 各都道府県関連フィールドの値を確認
    const fieldValues: any = {};
    Array.from(prefectureFields).forEach(field => {
      const values = new Set<string>();
      result.hits.forEach((hit: any) => {
        if (hit[field]) {
          values.add(hit[field]);
        }
      });
      fieldValues[field] = Array.from(values).sort();
    });

    return NextResponse.json({
      success: true,
      totalHits: result.nbHits,
      sampleHit: result.hits[0] || {},
      allFields: result.hits.length > 0 ? Object.keys(result.hits[0] as any) : [],
      prefectureFields: Array.from(prefectureFields),
      fieldValues
    });

  } catch (error) {
    console.error('データ構造分析エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
