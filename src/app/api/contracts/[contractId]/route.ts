import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 契約情報を取得
export async function GET(
  request: NextRequest,
  { params }: { params: { contractId: string } }
) {
  try {
    const { contractId } = params;

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 契約情報を取得
    const { data: contract, error } = await supabase
      .from('contracts')
      .select(`
        id,
        customer_email,
        customer_name,
        company_name,
        plan_type,
        selling_price,
        customer_username,
        customer_password,
        agent_id,
        agents (
          name
        )
      `)
      .eq('id', contractId)
      .single();

    if (error) {
      console.error('契約情報取得エラー:', error);
      return NextResponse.json({ error: '契約情報が見つかりません' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      contract: {
        id: contract.id,
        customer_email: contract.customer_email,
        customer_name: contract.customer_name,
        company_name: contract.company_name,
        plan_type: contract.plan_type,
        selling_price: contract.selling_price,
        customer_username: contract.customer_username,
        customer_password: contract.customer_password,
        agent_name: contract.agents?.name || '代理店'
      }
    });
  } catch (error) {
    console.error('契約情報取得APIエラー:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
