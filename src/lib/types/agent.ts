// 代理店契約システムの型定義

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company_name: string;
  commission_rate: number; // 手数料率（%）
  status: 'active' | 'suspended' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Contract {
  id: string;
  agent_id: string;
  customer_email: string;
  customer_name?: string;
  company_name?: string;
  contract_type: 'phone' | 'email' | 'web';
  plan_type: 'standard';
  base_price: number; // 基本価格（4万円）
  selling_price: number; // 販売価格（値引き後）
  commission_rate: number; // 代理店の手数料率（%）
  commission_amount: number; // 手数料額
  status: 'pending' | 'active' | 'suspended' | 'cancelled';
  privacy_accepted: boolean;
  terms_accepted: boolean;
  contract_date?: string;
  invitation_sent_at?: string;
  customer_registered_at?: string;
  created_at: string;
  updated_at: string;
}

export interface InvitationToken {
  id: string;
  contract_id: string;
  token: string;
  expires_at: string;
  used_at?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  contract_id: string;
  agent_id: string;
  amount: number;
  commission_amount: number;
  net_amount: number; // 純収益（手数料差し引き後）
  payment_method: 'credit_card' | 'bank_transfer' | 'other';
  payment_date: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  stripe_payment_intent_id?: string;
  created_at: string;
}

export interface AgentDashboard {
  agent_id: string;
  agent_name: string;
  company_name: string;
  total_contracts: number;
  active_contracts: number;
  pending_contracts: number;
  monthly_revenue: number;
  monthly_commission: number;
  avg_commission: number;
}

// 契約作成リクエスト
export interface CreateContractRequest {
  agent_id: string;
  customer_email: string;
  customer_name?: string;
  company_name?: string;
  contract_type: 'phone' | 'email' | 'web';
  plan_type: 'standard';
  selling_price: number; // 販売価格（値引き後）
  commission_rate: number; // 代理店の手数料率（%）
  privacy_accepted: boolean;
  terms_accepted: boolean;
  contract_date?: string;
}

// 招待メール送信リクエスト
export interface SendInvitationRequest {
  contract_id: string;
  customer_email: string;
  customer_name?: string;
  agent_name: string;
}

// 顧客登録リクエスト（招待トークン使用）
export interface CustomerRegistrationRequest {
  token: string;
  customer_name: string;
  company_name?: string;
  password: string;
  confirm_password: string;
}

// 料金プラン設定
export const PLAN_PRICING = {
  standard: {
    base_price: 40000, // 基本価格（月額4万円）
    min_price: 30000,  // 最低価格（値引き後3万円）
    features: [
      '入札情報の高速検索',
      'キーワード登録による自動通知',
      'Google Spreadsheetでの結果管理',
      'メール通知機能',
      'ルーティンワーク機能',
      '優先サポート'
    ]
  }
} as const;

// デフォルト手数料率（代理店によって異なる）
export const DEFAULT_COMMISSION_RATE = 20.0; // 20%

// 契約種別の表示名
export const CONTRACT_TYPE_LABELS = {
  phone: '電話契約',
  email: 'メール契約',
  web: 'ネット契約'
} as const;

// プラン種別の表示名
export const PLAN_TYPE_LABELS = {
  standard: 'スタンダード'
} as const;

// ステータスの表示名
export const CONTRACT_STATUS_LABELS = {
  pending: '契約待ち',
  active: 'アクティブ',
  suspended: '一時停止',
  cancelled: 'キャンセル'
} as const;
