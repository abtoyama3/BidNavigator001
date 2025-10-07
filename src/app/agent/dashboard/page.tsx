'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Users, 
  FileText, 
  DollarSign, 
  TrendingUp,
  Plus,
  Eye,
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Globe,
  Package,
  LogOut,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { AgentDashboard, Contract, CONTRACT_TYPE_LABELS, PLAN_TYPE_LABELS, CONTRACT_STATUS_LABELS } from '@/lib/types/agent';

export default function AgentDashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [dashboard, setDashboard] = useState<AgentDashboard | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [agentCode, setAgentCode] = useState<string>('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // 代理店認証の確認とログイン状態チェック
  useEffect(() => {
    const token = sessionStorage.getItem('agentToken');
    const code = searchParams.get('code') || sessionStorage.getItem('agentCode');
    
    if (!token || !code) {
      router.push('/agent/login');
      return;
    }
    
    // JWTトークンの有効性を確認（簡単な検証）
    try {
      const agentInfo = sessionStorage.getItem('agentInfo');
      if (agentInfo) {
        const agent = JSON.parse(agentInfo);
        setAgentCode(agent.agent_code);
      } else {
        setAgentCode(code);
      }
    } catch (error) {
      console.error('トークン検証エラー:', error);
      router.push('/agent/login');
    }
  }, [searchParams, router]);

  // ダッシュボードデータの読み込み
  const loadDashboard = async () => {
    if (!agentCode) return;
    
    try {
      // 代理店コードベースでダッシュボードデータを取得
      const response = await fetch(`/api/agent/dashboard?agent_code=${agentCode}`);
      const data = await response.json();
      
      if (data.success) {
        setDashboard(data.dashboard);
      }
    } catch (error) {
      console.error('ダッシュボードデータの読み込みに失敗:', error);
    }
  };

  // 契約一覧の読み込み
  const loadContracts = async () => {
    if (!agentCode) return;
    
    try {
      const statusParam = selectedStatus ? `&status=${selectedStatus}` : '';
      
      const response = await fetch(`/api/agent/contracts?agent_code=${agentCode}${statusParam}`);
      const data = await response.json();
      
      if (data.success) {
        setContracts(data.contracts);
      }
    } catch (error) {
      console.error('契約一覧の読み込みに失敗:', error);
    }
  };

  useEffect(() => {
    if (agentCode) {
      const loadData = async () => {
        setIsLoading(true);
        await Promise.all([loadDashboard(), loadContracts()]);
        setIsLoading(false);
      };
      
      loadData();
    }
  }, [agentCode, selectedStatus]);

  // ログアウト機能
  const handleLogout = () => {
    sessionStorage.removeItem('agentToken');
    sessionStorage.removeItem('agentCode');
    sessionStorage.removeItem('agentInfo');
    router.push('/agent/login');
  };

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-500/20';
      case 'pending': return 'text-yellow-400 bg-yellow-500/20';
      case 'suspended': return 'text-red-400 bg-red-500/20';
      case 'cancelled': return 'text-gray-400 bg-gray-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>TOPに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  代理店ダッシュボード
                </h1>
                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-500">契約管理と売上分析</p>
                  {agentCode && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-mono">
                      {agentCode}
                    </span>
                  )}
                </div>
              </div>
            </div>
            </div>
            
            <div className="flex space-x-3">
              <Link
                href={`/agent/contracts/new?code=${agentCode}`}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>新規契約</span>
              </Link>
              <Link
                href={`/agent/plans/new?code=${agentCode}`}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Package className="w-4 h-4" />
                <span>プラン登録</span>
              </Link>
              <Link
                href={`/agent/plans?code=${agentCode}`}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
              >
                <Package className="w-4 h-4" />
                <span>プラン一覧</span>
              </Link>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <LogOut className="w-4 h-4" />
                <span>ログアウト</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* メインコンテンツ */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl mx-auto space-y-8"
          >
            {/* 統計カード */}
            {dashboard && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">総契約数</p>
                      <p className="text-3xl font-bold text-gray-900">{dashboard.total_contracts}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">アクティブ契約</p>
                      <p className="text-3xl font-bold text-gray-900">{dashboard.active_contracts}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">月次売上</p>
                      <p className="text-3xl font-bold text-gray-900">{formatCurrency(dashboard.monthly_revenue)}</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-yellow-600" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">月次手数料</p>
                      <p className="text-3xl font-bold text-gray-900">{formatCurrency(dashboard.monthly_commission)}</p>
                    </div>
                    <FileText className="w-8 h-8 text-purple-600" />
                  </div>
                </motion.div>
              </div>
            )}

            {/* 契約一覧 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">契約一覧</h2>
                
                <div className="flex items-center space-x-4">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">すべて</option>
                    <option value="pending">契約待ち</option>
                    <option value="active">アクティブ</option>
                    <option value="suspended">一時停止</option>
                    <option value="cancelled">キャンセル</option>
                  </select>
                </div>
              </div>

              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-500 mt-2">読み込み中...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-gray-600">顧客名</th>
                        <th className="text-left py-3 px-4 text-gray-600">プラン</th>
                        <th className="text-left py-3 px-4 text-gray-600">契約種別</th>
                        <th className="text-left py-3 px-4 text-gray-600">販売価格</th>
                        <th className="text-left py-3 px-4 text-gray-600">手数料率</th>
                        <th className="text-left py-3 px-4 text-gray-600">手数料額</th>
                        <th className="text-left py-3 px-4 text-gray-600">ステータス</th>
                        <th className="text-left py-3 px-4 text-gray-600">契約日</th>
                        <th className="text-left py-3 px-4 text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contracts.map((contract) => (
                        <tr key={contract.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-gray-900 font-medium">{contract.customer_name || '未設定'}</p>
                              <p className="text-sm text-gray-500">{contract.customer_email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">
                              {PLAN_TYPE_LABELS[contract.plan_type]}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-1">
                              {contract.contract_type === 'phone' && <Phone className="w-4 h-4 text-gray-500" />}
                              {contract.contract_type === 'email' && <Mail className="w-4 h-4 text-gray-500" />}
                              {contract.contract_type === 'web' && <Globe className="w-4 h-4 text-gray-500" />}
                              <span className="text-gray-700">{CONTRACT_TYPE_LABELS[contract.contract_type]}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-900">{formatCurrency(contract.selling_price)}</td>
                          <td className="py-3 px-4 text-gray-900">{contract.commission_rate}%</td>
                          <td className="py-3 px-4 text-gray-900">{formatCurrency(contract.commission_amount)}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded text-sm ${getStatusColor(contract.status)}`}>
                              {CONTRACT_STATUS_LABELS[contract.status]}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600">
                            {contract.contract_date ? new Date(contract.contract_date).toLocaleDateString('ja-JP') : '-'}
                          </td>
                          <td className="py-3 px-4">
                            <button className="text-blue-600 hover:text-blue-700 transition-colors">
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {contracts.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">契約がありません</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ログアウト確認モーダル */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <AlertCircle className="w-6 h-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">ログアウトの確認</h3>
            </div>
            <p className="text-gray-600 mb-6">
              代理店ダッシュボードからログアウトしますか？
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                ログアウト
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
