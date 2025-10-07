'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText,
  Search,
  Filter,
  Download,
  Plus,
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
  DollarSign,
  Receipt
} from 'lucide-react';
import Link from 'next/link';

interface Invoice {
  id: string;
  invoice_number: string;
  agent_id: string;
  agent_name: string;
  agent_company: string;
  agent_email: string;
  total_amount: number;
  commission_amount: number;
  net_amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  issue_date: string;
  due_date: string;
  paid_date?: string;
  created_at: string;
  items: InvoiceItem[];
}

interface InvoiceItem {
  id: string;
  invoice_id: string;
  customer_name: string;
  customer_email: string;
  service_period_start: string;
  service_period_end: string;
  amount: number;
  description: string;
}

export default function InvoiceManagementPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await fetch('/api/admin/invoices');
      const data = await response.json();
      
      if (data.success) {
        setInvoices(data.invoices);
      }
    } catch (error) {
      console.error('請求書一覧の取得に失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.agent_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.agent_company.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'sent':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'paid':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'overdue':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'cancelled':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft':
        return '下書き';
      case 'sent':
        return '送信済み';
      case 'paid':
        return '支払い済み';
      case 'overdue':
        return '支払い遅延';
      case 'cancelled':
        return 'キャンセル';
      default:
        return status;
    }
  };

  const handleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoices(prev => 
      prev.includes(invoiceId) 
        ? prev.filter(id => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  const handleSelectAll = () => {
    if (selectedInvoices.length === filteredInvoices.length) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(filteredInvoices.map(invoice => invoice.id));
    }
  };

  const handleCreateInvoice = async () => {
    try {
      const response = await fetch('/api/admin/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'create'
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // 請求書作成画面にリダイレクト
        window.location.href = `/admin/invoices/${data.invoice.id}/edit`;
      }
    } catch (error) {
      console.error('請求書の作成に失敗:', error);
    }
  };

  const handleSendInvoice = async (invoiceId: string) => {
    try {
      const response = await fetch(`/api/admin/invoices/${invoiceId}/send`, {
        method: 'POST',
      });

      const data = await response.json();
      
      if (data.success) {
        fetchInvoices(); // 一覧を更新
      }
    } catch (error) {
      console.error('請求書の送信に失敗:', error);
    }
  };

  const handleDownloadPDF = async (invoiceId: string) => {
    try {
      const response = await fetch(`/api/admin/invoices/${invoiceId}/pdf`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice_${invoiceId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('PDF出力に失敗:', error);
    }
  };

  const totalInvoices = invoices.length;
  const draftInvoices = invoices.filter(i => i.status === 'draft').length;
  const sentInvoices = invoices.filter(i => i.status === 'sent').length;
  const paidInvoices = invoices.filter(i => i.status === 'paid').length;
  const overdueInvoices = invoices.filter(i => i.status === 'overdue').length;
  const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.total_amount, 0);
  const paidAmount = invoices.filter(i => i.status === 'paid').reduce((sum, invoice) => sum + invoice.total_amount, 0);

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
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    請求書管理
                  </h1>
                  <p className="text-sm text-gray-600">代理店への請求書発行と管理</p>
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
            <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">総請求書数</p>
                    <p className="text-3xl font-bold text-gray-900">{totalInvoices}</p>
                  </div>
                  <Receipt className="w-8 h-8 text-cyan-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">下書き</p>
                    <p className="text-3xl font-bold text-gray-600">{draftInvoices}</p>
                  </div>
                  <FileText className="w-8 h-8 text-gray-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">送信済み</p>
                    <p className="text-3xl font-bold text-blue-600">{sentInvoices}</p>
                  </div>
                  <Mail className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">支払い済み</p>
                    <p className="text-3xl font-bold text-green-600">{paidInvoices}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">支払い遅延</p>
                    <p className="text-3xl font-bold text-red-600">{overdueInvoices}</p>
                  </div>
                  <AlertCircle className="w-8 h-8 text-red-500" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">総請求額</p>
                    <p className="text-3xl font-bold text-purple-600">¥{totalAmount.toLocaleString()}</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            {/* 請求書管理 */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-blue-300 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">請求書一覧</h2>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleCreateInvoice}
                    className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>新規請求書作成</span>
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
                      placeholder="請求書番号、代理店名、会社名で検索..."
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
                    <option value="draft">下書き</option>
                    <option value="sent">送信済み</option>
                    <option value="paid">支払い済み</option>
                    <option value="overdue">支払い遅延</option>
                    <option value="cancelled">キャンセル</option>
                  </select>
                </div>
              </div>

              {/* 請求書一覧 */}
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
                            checked={selectedInvoices.length === filteredInvoices.length && filteredInvoices.length > 0}
                            onChange={handleSelectAll}
                            className="w-4 h-4 text-cyan-600 bg-white border-gray-300 rounded focus:ring-cyan-500"
                          />
                        </th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">請求書番号</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">代理店情報</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">請求金額</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">ステータス</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">発行日</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">支払い期限</th>
                        <th className="text-left py-3 px-4 text-gray-600 font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInvoices.map((invoice) => (
                        <tr key={invoice.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <input
                              type="checkbox"
                              checked={selectedInvoices.includes(invoice.id)}
                              onChange={() => handleSelectInvoice(invoice.id)}
                              className="w-4 h-4 text-cyan-600 bg-white border-gray-300 rounded focus:ring-cyan-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{invoice.invoice_number}</p>
                              <p className="text-sm text-gray-600">{invoice.items.length}件の明細</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{invoice.agent_name}</p>
                              <p className="text-sm text-gray-600">{invoice.agent_company}</p>
                              <p className="text-xs text-gray-500">{invoice.agent_email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">¥{invoice.total_amount.toLocaleString()}</p>
                              <p className="text-sm text-gray-600">
                                手数料: ¥{invoice.commission_amount.toLocaleString()}
                              </p>
                              <p className="text-sm text-gray-600">
                                純利益: ¥{invoice.net_amount.toLocaleString()}
                              </p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(invoice.status)}`}>
                              {getStatusLabel(invoice.status)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600 text-sm">
                            {new Date(invoice.issue_date).toLocaleDateString('ja-JP')}
                          </td>
                          <td className="py-3 px-4 text-gray-600 text-sm">
                            {new Date(invoice.due_date).toLocaleDateString('ja-JP')}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => handleDownloadPDF(invoice.id)}
                                className="p-1 text-cyan-600 hover:text-cyan-500 transition-colors"
                                title="PDF出力"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button className="p-1 text-blue-600 hover:text-blue-500 transition-colors" title="詳細表示">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-1 text-yellow-600 hover:text-yellow-500 transition-colors" title="編集">
                                <Edit className="w-4 h-4" />
                              </button>
                              {invoice.status === 'draft' && (
                                <button 
                                  onClick={() => handleSendInvoice(invoice.id)}
                                  className="p-1 text-green-600 hover:text-green-500 transition-colors"
                                  title="送信"
                                >
                                  <Mail className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {filteredInvoices.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                      請求書が見つかりませんでした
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
