import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agent_code, password } = body;

    // バリデーション
    if (!agent_code || !password) {
      return NextResponse.json(
        { error: '代理店コードとパスワードは必須です' },
        { status: 400 }
      );
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 代理店情報を取得
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('*')
      .eq('agent_code', agent_code)
      .single();

    if (agentError || !agent) {
      return NextResponse.json(
        { error: '代理店コードまたはパスワードが正しくありません' },
        { status: 401 }
      );
    }

    // パスワード検証
    const isPasswordValid = await bcrypt.compare(password, agent.password_hash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: '代理店コードまたはパスワードが正しくありません' },
        { status: 401 }
      );
    }

    // JWTトークン生成
    const token = jwt.sign(
      { 
        agent_id: agent.id,
        agent_code: agent.agent_code,
        name: agent.name,
        company_name: agent.company_name
      },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: '24h' }
    );

    // 最終ログイン時刻を更新
    await supabase
      .from('agents')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', agent.id);

    return NextResponse.json({
      success: true,
      token,
      agent: {
        id: agent.id,
        agent_code: agent.agent_code,
        name: agent.name,
        company_name: agent.company_name,
        email: agent.email
      }
    });

  } catch (error) {
    console.error('代理店ログインエラー:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'ログインに失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
