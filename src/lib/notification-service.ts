import { supabase } from './supabase';

export interface NotificationData {
  user_id?: string;
  agent_id?: string;
  contract_id?: string;
  type: string;
  title: string;
  message: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  metadata?: Record<string, any>;
}

export interface ContractNotificationData {
  contract_id: string;
  customer_email: string;
  customer_name: string;
  agent_name: string;
  agent_company: string;
  plan_type: string;
  selling_price: number;
  contract_type: string;
}

/**
 * 通知を作成する
 */
export async function createNotification(data: NotificationData) {
  try {
    if (!supabase) {
      throw new Error('Supabase not initialized');
    }

    const { data: notification, error } = await supabase
      .from('notifications')
      .insert([{
        user_id: data.user_id || null,
        agent_id: data.agent_id || null,
        contract_id: data.contract_id || null,
        type: data.type,
        title: data.title,
        message: data.message,
        priority: data.priority || 'normal',
        metadata: data.metadata || null,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) {
      console.error('通知作成エラー:', error);
      throw error;
    }

    return notification;
  } catch (error) {
    console.error('通知作成に失敗:', error);
    throw error;
  }
}

/**
 * 新規契約の通知を作成する
 */
export async function createContractNotification(contractData: ContractNotificationData) {
  try {
    // 代理店への通知
    const agentNotification = await createNotification({
      agent_id: contractData.contract_id, // 実際の実装では代理店IDを取得
      contract_id: contractData.contract_id,
      type: 'contract_created',
      title: '新規契約が作成されました',
      message: `${contractData.customer_name}様（${contractData.customer_email}）との新規契約が作成されました。プラン: ${contractData.plan_type}, 金額: ¥${contractData.selling_price.toLocaleString()}`,
      priority: 'high',
      metadata: {
        customer_name: contractData.customer_name,
        customer_email: contractData.customer_email,
        plan_type: contractData.plan_type,
        selling_price: contractData.selling_price,
        contract_type: contractData.contract_type
      }
    });

    // 顧客への通知（メール送信）
    await sendContractEmailNotification(contractData);

    return agentNotification;
  } catch (error) {
    console.error('契約通知作成に失敗:', error);
    throw error;
  }
}

/**
 * 契約に関するメール通知を送信する
 */
async function sendContractEmailNotification(contractData: ContractNotificationData) {
  try {
    // メール送信APIを呼び出し
    const response = await fetch('/api/send-notification-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'contract_created',
        to: contractData.customer_email,
        customer_name: contractData.customer_name,
        agent_name: contractData.agent_name,
        agent_company: contractData.agent_company,
        plan_type: contractData.plan_type,
        selling_price: contractData.selling_price,
        contract_type: contractData.contract_type
      }),
    });

    if (!response.ok) {
      throw new Error(`メール送信に失敗: ${response.statusText}`);
    }

    console.log('契約通知メールを送信しました:', contractData.customer_email);
  } catch (error) {
    console.error('メール通知送信に失敗:', error);
    // メール送信失敗でも通知作成は続行
  }
}

/**
 * ユーザーの未読通知を取得する
 */
export async function getUnreadNotifications(userId: string) {
  try {
    if (!supabase) {
      throw new Error('Supabase not initialized');
    }

    const { data: notifications, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('通知取得エラー:', error);
      throw error;
    }

    return notifications || [];
  } catch (error) {
    console.error('通知取得に失敗:', error);
    throw error;
  }
}

/**
 * 通知を既読にする
 */
export async function markNotificationAsRead(notificationId: string) {
  try {
    if (!supabase) {
      throw new Error('Supabase not initialized');
    }

    const { error } = await supabase
      .from('notifications')
      .update({ 
        is_read: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', notificationId);

    if (error) {
      console.error('通知既読更新エラー:', error);
      throw error;
    }

    return true;
  } catch (error) {
    console.error('通知既読更新に失敗:', error);
    throw error;
  }
}

/**
 * 代理店の未読通知を取得する
 */
export async function getAgentUnreadNotifications(agentCode: string) {
  try {
    if (!supabase) {
      throw new Error('Supabase not initialized');
    }

    // 代理店IDを取得
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('id')
      .eq('agent_code', agentCode)
      .single();

    if (agentError || !agent) {
      throw new Error('代理店が見つかりません');
    }

    const { data: notifications, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('agent_id', agent.id)
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('代理店通知取得エラー:', error);
      throw error;
    }

    return notifications || [];
  } catch (error) {
    console.error('代理店通知取得に失敗:', error);
    throw error;
  }
}
