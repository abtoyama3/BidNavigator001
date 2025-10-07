import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

interface AgentRegistrationData {
  name: string;
  email: string;
  phone?: string;
  company_name: string;
  address?: string;
  commission_rate: number;
  notes?: string;
}

// 代理店登録
export async function POST(request: NextRequest) {
  try {
    const data: AgentRegistrationData = await request.json();
    
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // バリデーション
    if (!data.name || !data.email || !data.company_name) {
      return NextResponse.json({ 
        error: 'Required fields: name, email, company_name' 
      }, { status: 400 });
    }

    if (data.commission_rate < 0 || data.commission_rate > 100) {
      return NextResponse.json({ 
        error: 'Commission rate must be between 0 and 100' 
      }, { status: 400 });
    }

    // メールアドレスの重複チェック
    const { data: existingAgent, error: checkError } = await supabase
      .from('agents')
      .select('id')
      .eq('email', data.email)
      .single();

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows found
      throw checkError;
    }

    if (existingAgent) {
      return NextResponse.json({ 
        error: 'このメールアドレスは既に登録されています' 
      }, { status: 400 });
    }

    // 代理店登録
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .insert({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        company_name: data.company_name,
        address: data.address || null,
        commission_rate: data.commission_rate,
        notes: data.notes || null,
        status: 'active'
      })
      .select()
      .single();

    if (agentError) {
      throw agentError;
    }

    return NextResponse.json({
      success: true,
      agent: {
        id: agent.id,
        name: agent.name,
        email: agent.email,
        company_name: agent.company_name,
        commission_rate: agent.commission_rate,
        status: agent.status
      }
    });

  } catch (error) {
    console.error('代理店登録エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '代理店の登録に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// 代理店一覧取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    let query = supabase
      .from('agents')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data: agents, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      agents
    });

  } catch (error) {
    console.error('代理店一覧取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '代理店一覧の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
