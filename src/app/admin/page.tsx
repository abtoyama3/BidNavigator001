'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users,
  FileText,
  Settings,
  Plus,
  Eye,
  Edit,
  Trash2,
  Search,
  Filter,
  Database
} from 'lucide-react';
import Link from 'next/link';

interface Agent {
  id: string;
  name: string;
  email: string;
  company_name: string;
  commission_rate: number;
  status: 'active' | 'suspended' | 'inactive';
  created_at: string;
}

export default function AdminPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const response = await fetch('/api/admin/agents');
      const data = await response.json();
      
      if (data.success) {
        setAgents(data.agents);
      }
    } catch (error) {
      console.error('代理店一覧の取得に失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         agent.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         agent.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || agent.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'suspended':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'inactive':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'アクティブ';
      case 'suspended':
        return '一時停止';
      case 'inactive':
        return '非アクティブ';
      default:
        return status;
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="flex items-center space-x-2 text-gray-600 hover:text-cyan-600 transition-colors"
              >
                <span>← TOPに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    管理画面
                  </h1>
                  <p className="text-sm text-gray-600">システム管理</p>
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">総代理店数</p>
                    <p className="text-3xl font-bold text-gray-900">{agents.length}</p>
                  </div>
                  <Users className="w-8 h-8 text-cyan-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">アクティブ代理店</p>
                    <p className="text-3xl font-bold text-green-600">
                      {agents.filter(a => a.status === 'active').length}
                    </p>
                  </div>
                  <FileText className="w-8 h-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">平均手数料率</p>
                    <p className="text-3xl font-bold text-purple-600">
                      {agents.length > 0 
                        ? (agents.reduce((sum, a) => sum + a.commission_rate, 0) / agents.length).toFixed(1)
                        : '0'
                      }%
                    </p>
                  </div>
                  <Settings className="w-8 h-8 text-purple-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">ユーザー管理</p>
                    <p className="text-3xl font-bold text-gray-900">管理</p>
                  </div>
                  <Users className="w-8 h-8 text-cyan-500" />
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/users"
                    className="text-cyan-600 hover:text-cyan-500 text-sm font-medium transition-colors"
                  >
                    ユーザー管理 →
                  </Link>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">請求書管理</p>
                    <p className="text-3xl font-bold text-gray-900">管理</p>
                  </div>
                  <FileText className="w-8 h-8 text-cyan-500" />
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/invoices"
                    className="text-cyan-600 hover:text-cyan-500 text-sm font-medium transition-colors"
                  >
                    請求書管理 →
                  </Link>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Algoliaインデックス</p>
                    <p className="text-3xl font-bold text-gray-900">管理</p>
                  </div>
                  <Database className="w-8 h-8 text-cyan-500" />
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/algolia/indexing"
                    className="text-cyan-600 hover:text-cyan-500 text-sm font-medium transition-colors"
                  >
                    インデックス管理 →
                  </Link>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">分類データ</p>
                    <p className="text-3xl font-bold text-gray-900">管理</p>
                  </div>
                  <Database className="w-8 h-8 text-purple-500" />
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/taxonomy/upload"
                    className="text-purple-600 hover:text-purple-500 text-sm font-medium transition-colors"
                  >
                    分類データ管理 →
                  </Link>
                </div>
              </div>
            </div>

            {/* 代理店管理 */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">代理店管理</h2>
                <Link
                  href="/admin/agents/register"
                  className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300"
                >
                  <Plus className="w-4 h-4" />
                  <span>新規登録</span>
                </Link>
              </div>

              {/* 検索・フィルター */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="代理店名、会社名、メールアドレスで検索..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-lg pl-10 pr-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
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
                    <option value="all">すべて</option>
                    <option value="active">アクティブ</option>
                    <option value="suspended">一時停止</option>
                    <option value="inactive">非アクティブ</option>
                  </select>
                </div>
              </div>

              {/* 代理店一覧 */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">代理店名</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">会社名</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">メール</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">手数料率</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">ステータス</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">登録日</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAgents.map((agent) => (
                        <tr key={agent.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-900 font-medium">{agent.name}</td>
                          <td className="py-3 px-4 text-gray-600">{agent.company_name}</td>
                          <td className="py-3 px-4 text-gray-600">{agent.email}</td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{agent.commission_rate}%</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(agent.status)}`}>
                              {getStatusLabel(agent.status)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600 text-sm">
                            {new Date(agent.created_at).toLocaleDateString('ja-JP')}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 text-cyan-600 hover:text-cyan-500 transition-colors">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-1 text-yellow-600 hover:text-yellow-500 transition-colors">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button className="p-1 text-red-600 hover:text-red-500 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {filteredAgents.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                      代理店が見つかりませんでした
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
