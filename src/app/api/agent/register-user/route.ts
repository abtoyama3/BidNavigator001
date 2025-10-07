import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      username, 
      email, 
      password, 
      confirmPassword,
      agent_code,
      company_name,
      contact_person,
      phone,
      address
    } = body;

    // バリデーション
    if (!username || !email || !password || !confirmPassword || !agent_code) {
      return NextResponse.json(
        { error: 'ユーザー名、メール、パスワード、代理店コードは必須です' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'パスワードが一致しません' },
        { status: 400 }
      );
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 代理店コードの存在確認
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('id, agent_code, name, company_name')
      .eq('agent_code', agent_code)
      .single();

    if (agentError || !agent) {
      return NextResponse.json(
        { error: '無効な代理店コードです' },
        { status: 400 }
      );
    }

    // メールアドレスの重複確認
    const { data: existingUser, error: userCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return NextResponse.json(
        { error: 'このメールアドレスは既に登録されています' },
        { status: 400 }
      );
    }

    // パスワードのハッシュ化
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // ユーザー作成
    const { data: newUser, error: userError } = await supabase
      .from('users')
      .insert([
        {
          username,
          email,
          password_hash: passwordHash,
          agent_code: agent_code,
          company_name: company_name || null,
          contact_person: contact_person || null,
          phone: phone || null,
          address: address || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (userError) {
      console.error('ユーザー作成エラー:', userError);
      return NextResponse.json(
        { error: 'ユーザーの作成に失敗しました' },
        { status: 500 }
      );
    }

    // 代理店のユーザー数を更新（オプション）
    try {
      await supabase
        .from('agents')
        .update({ 
          user_count: supabase.sql`user_count + 1`,
          updated_at: new Date().toISOString()
        })
        .eq('agent_code', agent_code);
    } catch (updateError) {
      console.error('代理店ユーザー数更新エラー:', updateError);
      // エラーでもユーザー作成は成功とする
    }

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        agent_code: newUser.agent_code,
        company_name: newUser.company_name,
        created_at: newUser.created_at
      },
      agent: {
        id: agent.id,
        name: agent.name,
        company_name: agent.company_name
      }
    });

  } catch (error) {
    console.error('代理店ユーザー登録エラー:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'ユーザー登録に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
