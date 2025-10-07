import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 同意の撤回
export async function POST(request: NextRequest) {
  try {
    const { userId, contractId, consentType } = await request.json();

    if (!userId || !contractId || !consentType) {
      return NextResponse.json({ 
        error: 'Required fields: userId, contractId, consentType' 
      }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 最新の同意記録を取得
    const { data: latestConsent, error: fetchError } = await supabase
      .from('consent_records')
      .select('*')
      .eq('user_id', userId)
      .eq('contract_id', contractId)
      .eq('consent_type', consentType)
      .is('revoked_at', null)
      .order('consented_at', { ascending: false })
      .limit(1)
      .single();

    if (fetchError) {
      throw fetchError;
    }

    if (!latestConsent) {
      return NextResponse.json({ 
        error: '同意記録が見つかりません' 
      }, { status: 404 });
    }

    // 同意を撤回
    const { error: revokeError } = await supabase
      .from('consent_records')
      .update({ 
        revoked_at: new Date().toISOString() 
      })
      .eq('id', latestConsent.id);

    if (revokeError) {
      throw revokeError;
    }

    return NextResponse.json({
      success: true,
      message: '同意を撤回しました'
    });

  } catch (error) {
    console.error('同意撤回エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '同意の撤回に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
