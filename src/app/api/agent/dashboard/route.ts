import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAgentDashboard } from '@/lib/agent-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentCode = searchParams.get('agent_code');
    
    if (!agentCode) {
      return NextResponse.json({ error: 'agent_code is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 代理店コードからagent_idを取得（実際の実装ではagentsテーブルから取得）
    // ここでは簡単なマッピングを使用
    const agentCodeToIdMap: { [key: string]: string } = {
      'AGENT001': '550e8400-e29b-41d4-a716-446655440000',
      'AGENT002': '550e8400-e29b-41d4-a716-446655440001',
      'AGENT003': '550e8400-e29b-41d4-a716-446655440002'
    };

    const agentId = agentCodeToIdMap[agentCode];
    if (!agentId) {
      return NextResponse.json({ error: 'Invalid agent code' }, { status: 400 });
    }

    // 代理店ダッシュボードデータを取得
    const dashboard = await getAgentDashboard(agentId);
    
    if (!dashboard) {
      return NextResponse.json({ 
        success: false, 
        error: 'ダッシュボードデータの取得に失敗しました' 
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      dashboard
    });

  } catch (error) {
    console.error('代理店ダッシュボード取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'ダッシュボードデータの取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
