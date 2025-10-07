'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Calendar,
  CreditCard,
  Building2,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserCheck,
  UserX
} from 'lucide-react';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  username: string;
  company_name: string;
  department?: string;
  company_url?: string;
  expertise_areas: string[];
  created_at: string;
  subscription?: {
    id: string;
    status: string;
    billing_cycle: string;
    current_period_start: string;
    current_period_end: string;
  };
  payment_history?: {
    id: string;
    amount: number;
    payment_method: string;
    payment_status: string;
    payment_date: string;
  }[];
  contract?: {
    id: string;
    agent_name: string;
    selling_price: number;
    commission_rate: number;
  };
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [registrationTypeFilter, setRegistrationTypeFilter] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error('ユーザー一覧の取得に失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && user.subscription?.status === 'active') ||
                         (statusFilter === 'inactive' && (!user.subscription || user.subscription.status !== 'active'));
    
    const matchesRegistrationType = registrationTypeFilter === 'all' ||
                                  (registrationTypeFilter === 'direct' && !user.contract) ||
                                  (registrationTypeFilter === 'agent' && user.contract);
    
    return matchesSearch && matchesStatus && matchesRegistrationType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'past_due':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'アクティブ';
      case 'inactive':
        return '非アクティブ';
      case 'cancelled':
        return 'キャンセル';
      case 'past_due':
        return '支払い遅延';
      default:
        return status;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'stripe':
        return 'クレジットカード';
      case 'invoice':
        return '請求書';
      case 'bank_transfer':
        return '銀行振込';
      default:
        return method;
    }
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const handleExportExcel = async () => {
    try {
      const response = await fetch('/api/admin/users/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userIds: selectedUsers.length > 0 ? selectedUsers : filteredUsers.map(u => u.id)
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `users_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Excel出力に失敗:', error);
    }
  };

  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.subscription?.status === 'active').length;
  const directUsers = users.filter(u => !u.contract).length;
  const agentUsers = users.filter(u => u.contract).length;

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/admin"
                className="flex items-center space-x-2 text-gray-600 hover:text-cyan-600 transition-colors"
              >
                <span>← 管理画面に戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    ユーザー管理
                  </h1>
                  <p className="text-sm text-gray-600">ユーザー情報と決済履歴の管理</p>
                </div>
              </div>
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
            className="max-w-7xl mx-auto"
          >
            {/* 統計カード */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">総ユーザー数</p>
                    <p className="text-3xl font-bold text-gray-900">{totalUsers}</p>
                  </div>
                  <Users className="w-8 h-8 text-cyan-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">アクティブユーザー</p>
                    <p className="text-3xl font-bold text-green-600">{activeUsers}</p>
                  </div>
                  <UserCheck className="w-8 h-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">ダイレクト登録</p>
                    <p className="text-3xl font-bold text-blue-600">{directUsers}</p>
                  </div>
                  <UserX className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">代理店経由</p>
                    <p className="text-3xl font-bold text-purple-600">{agentUsers}</p>
                  </div>
                  <Building2 className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            {/* ユーザー管理 */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">ユーザー一覧</h2>
                <div className="flex items-center space-x-4">
                  {selectedUsers.length > 0 && (
                    <button
                      onClick={handleExportExcel}
                      className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>選択したユーザーをExcel出力</span>
                    </button>
                  )}
                  <button
                    onClick={handleExportExcel}
                    className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>全ユーザーをExcel出力</span>
                  </button>
                </div>
              </div>

              {/* 検索・フィルター */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="メールアドレス、ユーザー名、会社名で検索..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  >
                    <option value="all">すべてのステータス</option>
                    <option value="active">アクティブ</option>
                    <option value="inactive">非アクティブ</option>
                  </select>
                  
                  <select
                    value={registrationTypeFilter}
                    onChange={(e) => setRegistrationTypeFilter(e.target.value)}
                    className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  >
                    <option value="all">すべての登録方法</option>
                    <option value="direct">ダイレクト登録</option>
                    <option value="agent">代理店経由</option>
                  </select>
                </div>
              </div>

              {/* ユーザー一覧 */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                            onChange={handleSelectAll}
                            className="w-4 h-4 text-cyan-600 bg-white border-gray-300 rounded focus:ring-cyan-500"
                          />
                        </th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">ユーザー情報</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">会社情報</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">サブスクリプション</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">決済履歴</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">登録日</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <input
                              type="checkbox"
                              checked={selectedUsers.includes(user.id)}
                              onChange={() => handleSelectUser(user.id)}
                              className="w-4 h-4 text-cyan-600 bg-white border-gray-300 rounded focus:ring-cyan-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{user.username}</p>
                              <p className="text-sm text-gray-600">{user.email}</p>
                              {user.contract && (
                                <p className="text-xs text-purple-600 mt-1">
                                  代理店: {user.contract.agent_name}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-gray-900">{user.company_name}</p>
                              {user.department && (
                                <p className="text-sm text-gray-600">{user.department}</p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {user.subscription ? (
                              <div>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(user.subscription.status)}`}>
                                  {getStatusLabel(user.subscription.status)}
                                </span>
                                <p className="text-xs text-gray-600 mt-1">
                                  {user.subscription.billing_cycle === 'yearly' ? '年額' : '月額'}
                                </p>
                                <p className="text-xs text-gray-600">
                                  期限: {new Date(user.subscription.current_period_end).toLocaleDateString('ja-JP')}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-sm">未設定</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {user.payment_history && user.payment_history.length > 0 ? (
                              <div>
                                <p className="text-sm text-gray-900">
                                  ¥{user.payment_history[0].amount.toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-600">
                                  {getPaymentMethodLabel(user.payment_history[0].payment_method)}
                                </p>
                                <p className="text-xs text-gray-600">
                                  {new Date(user.payment_history[0].payment_date).toLocaleDateString('ja-JP')}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-sm">なし</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-gray-600 text-sm">
                            {new Date(user.created_at).toLocaleDateString('ja-JP')}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 text-cyan-600 hover:text-cyan-500 transition-colors">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-1 text-yellow-600 hover:text-yellow-500 transition-colors">
                                <Edit className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {filteredUsers.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                      ユーザーが見つかりませんでした
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
