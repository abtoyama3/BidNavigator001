import { NextRequest, NextResponse } from 'next/server';
import { adminClient, createReplicaIndexes } from '@/lib/algolia-config';

export async function POST(request: NextRequest) {
  try {
    console.log('Algolia設定の更新を開始...');
    
    // レプリカインデックスの作成と設定の更新
    await createReplicaIndexes();
    
    console.log('Algolia設定の更新が完了しました');
    
    return NextResponse.json({
      success: true,
      message: 'Algolia設定の更新が完了しました'
    });
    
  } catch (error) {
    console.error('Algolia設定の更新エラー:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー'
    }, { status: 500 });
  }
}
