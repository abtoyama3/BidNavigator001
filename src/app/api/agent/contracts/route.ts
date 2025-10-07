import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { CreateContractRequest, PLAN_PRICING } from '@/lib/types/agent';
import { sendAgentInvitationEmail } from '@/lib/email';

// 契約作成
export async function POST(request: NextRequest) {
  try {
    const requestData = await request.json();
    const { account_info, agent_code, ...data }: CreateContractRequest & { account_info?: { username: string; password: string; confirmPassword: string }; agent_code?: string } = requestData;
    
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

    const agentId = agent_code ? agentCodeToIdMap[agent_code] : data.agent_id;
    if (!agentId) {
      return NextResponse.json({ error: 'Invalid agent code or agent_id' }, { status: 400 });
    }

    // バリデーション
    if (!agentId || !data.customer_email || !data.contract_type || !data.plan_type) {
      return NextResponse.json({ 
        error: 'Required fields: agent_code (or agent_id), customer_email, contract_type, plan_type' 
      }, { status: 400 });
    }

    if (!data.privacy_accepted || !data.terms_accepted) {
      return NextResponse.json({ 
        error: 'Privacy policy and terms must be accepted' 
      }, { status: 400 });
    }

    if (!data.selling_price || data.selling_price < PLAN_PRICING.standard.min_price || data.selling_price > PLAN_PRICING.standard.base_price) {
      return NextResponse.json({ 
        error: `Selling price must be between ${PLAN_PRICING.standard.min_price} and ${PLAN_PRICING.standard.base_price}` 
      }, { status: 400 });
    }

    if (!data.commission_rate || data.commission_rate < 0 || data.commission_rate > 100) {
      return NextResponse.json({ 
        error: 'Commission rate must be between 0 and 100' 
      }, { status: 400 });
    }

    // 料金計算
    const basePrice = PLAN_PRICING.standard.base_price;
    const sellingPrice = data.selling_price;
    const commissionAmount = Math.round(sellingPrice * data.commission_rate / 100);

    // 契約作成
    const { data: contract, error: contractError } = await supabase
      .from('contracts')
      .insert({
        agent_id: agentId,
        customer_email: data.customer_email,
        customer_name: data.customer_name,
        company_name: data.company_name,
        contract_type: data.contract_type,
        plan_type: data.plan_type,
        base_price: basePrice,
        selling_price: sellingPrice,
        commission_rate: data.commission_rate,
        commission_amount: commissionAmount,
        privacy_accepted: data.privacy_accepted,
        terms_accepted: data.terms_accepted,
        contract_date: data.contract_date || new Date().toISOString(),
        status: 'pending',
        // アカウント情報を保存
        customer_username: account_info?.username || null,
        customer_password: account_info?.password || null
      })
      .select()
      .single();

    if (contractError) {
      throw contractError;
    }

    // 招待トークン生成
    const { generateInvitationToken } = await import('@/lib/agent-utils');
    const token = generateInvitationToken(contract.id);

    // 招待トークンをデータベースに保存
    const { error: tokenError } = await supabase
      .from('invitation_tokens')
      .insert({
        contract_id: contract.id,
        token: token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7日後
      });

    if (tokenError) {
      console.error('招待トークンの保存に失敗:', tokenError);
    }

    // 代理店情報を取得
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('name, company_name')
      .eq('id', agentId)
      .single();

    if (agentError) {
      console.error('代理店情報の取得に失敗:', agentError);
    }

    // 招待メール送信
    try {
      await sendAgentInvitationEmail({
        contract_id: contract.id,
        customer_email: data.customer_email,
        customer_name: data.customer_name,
        agent_name: agent?.name || '代理店',
        invitation_url: `${process.env.NEXT_PUBLIC_APP_URL}/signup?token=${token}`,
        plan_type: data.plan_type,
        monthly_fee: sellingPrice
      });

      // 招待送信日時を更新
      await supabase
        .from('contracts')
        .update({ invitation_sent_at: new Date().toISOString() })
        .eq('id', contract.id);

         } catch (emailError) {
           console.error('招待メールの送信に失敗:', emailError);
           // メール送信失敗でも契約は作成済みなので続行
         }

         // 契約通知を作成
         try {
           const { createContractNotification } = await import('@/lib/notification-service');
           await createContractNotification({
             contract_id: contract.id,
             customer_email: data.customer_email,
             customer_name: data.customer_name || 'お客様',
             agent_name: agent?.name || '代理店',
             agent_company: agent?.company_name || '代理店',
             plan_type: data.plan_type,
             selling_price: sellingPrice,
             contract_type: data.contract_type
           });
         } catch (notificationError) {
           console.error('契約通知の作成に失敗:', notificationError);
           // 通知失敗でも契約は作成済みなので続行
         }

         return NextResponse.json({
           success: true,
           contract: {
             id: contract.id,
             status: contract.status,
             invitation_sent: true,
             invitation_url: `${process.env.NEXT_PUBLIC_APP_URL}/signup?token=${token}`
           }
         });

  } catch (error) {
    console.error('契約作成エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '契約の作成に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// 契約一覧取得（代理店用）
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentCode = searchParams.get('agent_code');
    const status = searchParams.get('status');
    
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

    let query = supabase
      .from('contracts')
      .select('*')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data: contracts, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      contracts
    });

  } catch (error) {
    console.error('契約一覧取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '契約一覧の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
