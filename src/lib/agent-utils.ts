import jwt from 'jsonwebtoken';
import { supabase } from '@/lib/supabase';

// 招待トークンの生成
export const generateInvitationToken = (contractId: string): string => {
  return jwt.sign(
    { 
      contractId, 
      type: 'agent_invitation',
      iat: Math.floor(Date.now() / 1000)
    },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
};

// 招待トークンの検証
export const verifyInvitationToken = (token: string): { contractId: string; valid: boolean } => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    if (decoded.type !== 'agent_invitation' || !decoded.contractId) {
      return { contractId: '', valid: false };
    }

    return { contractId: decoded.contractId, valid: true };
  } catch (error) {
    return { contractId: '', valid: false };
  }
};

// 契約情報の取得
export const getContractByToken = async (token: string) => {
  if (!supabase) return null;

  try {
    const { contractId, valid } = verifyInvitationToken(token);
    
    if (!valid) {
      return null;
    }

    const { data: contract, error } = await supabase
      .from('contracts')
      .select(`
        *,
        agents (
          name,
          company_name,
          email
        )
      `)
      .eq('id', contractId)
      .single();

    if (error || !contract) {
      return null;
    }

    return contract;
  } catch (error) {
    console.error('契約情報の取得に失敗:', error);
    return null;
  }
};

// 招待トークンの使用済みマーク
export const markTokenAsUsed = async (token: string) => {
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from('invitation_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('token', token);

    return !error;
  } catch (error) {
    console.error('トークンの使用済みマークに失敗:', error);
    return false;
  }
};

// 契約をアクティブ化
export const activateContract = async (contractId: string, customerUserId: string) => {
  if (!supabase) return false;

  try {
    const { data, error } = await supabase
      .from('contracts')
      .update({
        status: 'active',
        customer_registered_at: new Date().toISOString(),
        customer_user_id: customerUserId
      })
      .eq('id', contractId)
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('契約のアクティブ化に失敗:', error);
    return false;
  }
};

// 顧客登録完了時の処理
export const completeCustomerRegistration = async (contractId: string, userId: string) => {
  if (!supabase) return false;

  try {
    // 契約ステータスをアクティブに更新
    const { error: contractError } = await supabase
      .from('contracts')
      .update({ 
        status: 'active',
        customer_registered_at: new Date().toISOString()
      })
      .eq('id', contractId);

    if (contractError) {
      throw contractError;
    }

    // ユーザープロフィールに契約情報を関連付け
    const { error: profileError } = await supabase
      .from('user_profiles')
      .update({
        contract_id: contractId,
        plan_type: 'premium', // 契約に基づくプラン設定
        subscription_status: 'active'
      })
      .eq('user_id', userId);

    if (profileError) {
      console.error('ユーザープロフィールの更新に失敗:', profileError);
    }

    return true;
  } catch (error) {
    console.error('顧客登録完了処理に失敗:', error);
    return false;
  }
};

// 代理店ダッシュボードデータの取得
export const getAgentDashboard = async (agentId: string) => {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('agent_dashboard')
      .select('*')
      .eq('agent_id', agentId)
      .single();

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error('代理店ダッシュボードデータの取得に失敗:', error);
    return null;
  }
};

// 月次支払いの生成
export const generateMonthlyPayment = async (contractId: string) => {
  if (!supabase) return null;

  try {
    // 契約情報を取得
    const { data: contract, error: contractError } = await supabase
      .from('contracts')
      .select('*')
      .eq('id', contractId)
      .single();

    if (contractError || !contract) {
      throw contractError;
    }

    // 支払いレコードを作成
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        contract_id: contractId,
        agent_id: contract.agent_id,
        amount: contract.monthly_fee,
        commission_amount: contract.commission_amount,
        net_amount: contract.monthly_fee - contract.commission_amount,
        payment_method: 'credit_card', // デフォルト
        payment_date: new Date().toISOString(),
        status: 'pending'
      })
      .select()
      .single();

    if (paymentError) {
      throw paymentError;
    }

    return payment;
  } catch (error) {
    console.error('月次支払いの生成に失敗:', error);
    return null;
  }
};

// 契約のキャンセル
export const cancelContract = async (contractId: string, reason?: string) => {
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from('contracts')
      .update({ 
        status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('id', contractId);

    if (error) {
      throw error;
    }

    // 関連するユーザープロフィールも更新
    await supabase
      .from('user_profiles')
      .update({
        subscription_status: 'cancelled'
      })
      .eq('contract_id', contractId);

    return true;
  } catch (error) {
    console.error('契約のキャンセルに失敗:', error);
    return false;
  }
};
