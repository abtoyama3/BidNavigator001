import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// プラン一覧取得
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

    const { data: plans, error } = await supabase
      .from('plans')
      .select('*')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('プラン取得エラー:', error);
      if (error.code === 'PGRST205') {
        return NextResponse.json({ 
          error: 'plansテーブルが存在しません。データベースにテーブルを作成してください。',
          details: error.message 
        }, { status: 500 });
      }
      return NextResponse.json({ 
        error: 'プランの取得に失敗しました',
        details: error.message 
      }, { status: 500 });
    }

    return NextResponse.json({ plans });
  } catch (error) {
    console.error('プラン取得エラー:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

// プラン登録
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agent_code, plan_name, service_code, selling_price } = body;

    // バリデーション
    if (!agent_code || !plan_name || !service_code || selling_price === undefined) {
      return NextResponse.json(
        { error: 'agent_code, plan_name, service_code, selling_price は必須です' },
        { status: 400 }
      );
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

    const agent_id = agentCodeToIdMap[agent_code];
    if (!agent_id) {
      return NextResponse.json({ error: 'Invalid agent code' }, { status: 400 });
    }

    if (selling_price < 0) {
      return NextResponse.json(
        { error: '販売価格は0以上である必要があります' },
        { status: 400 }
      );
    }

    // プランを登録
    const { data: plan, error } = await supabase
      .from('plans')
      .insert([
        {
          agent_id,
          plan_name,
          service_code,
          selling_price: parseFloat(selling_price)
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('プラン登録エラー:', error);
      if (error.code === 'PGRST205') {
        return NextResponse.json({ 
          error: 'plansテーブルが存在しません。データベースにテーブルを作成してください。',
          details: error.message 
        }, { status: 500 });
      }
      return NextResponse.json({ 
        error: 'プランの登録に失敗しました',
        details: error.message 
      }, { status: 500 });
    }

    return NextResponse.json({ plan, message: 'プランが正常に登録されました' });
  } catch (error) {
    console.error('プラン登録エラー:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
