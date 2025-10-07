import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // ユーザープロフィールを取得
    const { data: profiles, error: profilesError } = await supabase
      .from('user_profiles')
      .select(`
        *,
        user_subscriptions (
          id,
          status,
          billing_cycle,
          current_period_start,
          current_period_end
        ),
        payment_history (
          id,
          amount,
          payment_method,
          payment_status,
          payment_date
        )
      `)
      .order('created_at', { ascending: false });

    if (profilesError) {
      throw profilesError;
    }

    // 契約情報を取得（代理店経由のユーザーのみ）
    const { data: contracts, error: contractsError } = await supabase
      .from('contracts')
      .select(`
        id,
        customer_email,
        selling_price,
        commission_rate,
        agents!inner (
          name
        )
      `);

    if (contractsError) {
      console.error('契約情報の取得に失敗:', contractsError);
    }

    // 契約情報をマップ
    const contractMap = new Map();
    if (contracts) {
      contracts.forEach(contract => {
        contractMap.set(contract.customer_email, {
          id: contract.id,
          agent_name: contract.agents.name,
          selling_price: contract.selling_price,
          commission_rate: contract.commission_rate
        });
      });
    }

    // データを結合
    const users = profiles.map(profile => ({
      id: profile.user_id,
      email: profile.email,
      username: profile.username,
      company_name: profile.company_name,
      department: profile.department,
      company_url: profile.company_url,
      expertise_areas: profile.expertise_areas || [],
      created_at: profile.created_at,
      subscription: profile.user_subscriptions?.[0] || null,
      payment_history: profile.payment_history || [],
      contract: contractMap.get(profile.email) || null
    }));

    return NextResponse.json({
      success: true,
      users
    });

  } catch (error) {
    console.error('ユーザー一覧取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'ユーザー一覧の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
