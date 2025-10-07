import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyInvitationToken, activateContract } from '@/lib/agent-utils';

export async function POST(request: NextRequest) {
  try {
    const { token, email, username, company_name, password, confirm_password } = await request.json();

    // バリデーション
    if (!token || !email || !username || !password || !confirm_password) {
      return NextResponse.json({ error: '必須フィールドが不足しています' }, { status: 400 });
    }

    if (password !== confirm_password) {
      return NextResponse.json({ error: 'パスワードが一致しません' }, { status: 400 });
    }

    // トークンの検証
    const { contractId, valid } = verifyInvitationToken(token);
    if (!valid) {
      return NextResponse.json({ error: '無効または期限切れのトークンです' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 契約情報を取得
    const { data: contract, error: contractError } = await supabase
      .from('contracts')
      .select('*')
      .eq('id', contractId)
      .single();

    if (contractError || !contract) {
      return NextResponse.json({ error: '契約情報が見つかりません' }, { status: 404 });
    }

    // 顧客のSupabaseアカウントを作成
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          company_name: company_name || contract.company_name,
        }
      }
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    // 契約をアクティブ化
    const contractResult = await activateContract(contractId, authData.user?.id || '');
    if (!contractResult) {
      console.error('契約のアクティブ化に失敗');
      // エラーをログに記録するが、登録は成功とする
    }

    // 招待トークンを使用済みにマーク
    await supabase
      .from('invitation_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('contract_id', contractId);

    return NextResponse.json({
      success: true,
      message: 'アカウント登録が完了しました',
      user: authData.user
    });

  } catch (error) {
    console.error('顧客登録APIエラー:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}