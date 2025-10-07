'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload,
  Database,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
  FileText,
  Clock,
  BarChart3,
  Settings,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

interface IndexingJob {
  id: string;
  fileName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  totalRecords: number;
  processedRecords: number;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
}

export default function AlgoliaIndexingPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [jobs, setJobs] = useState<IndexingJob[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setSelectedFile(file);
      setMessage(null);
    } else {
      setMessage({ type: 'error', text: 'CSVファイルを選択してください。' });
    }
  };

  const startIndexing = async () => {
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'ファイルを選択してください。' });
      return;
    }

    setIsProcessing(true);
    setMessage(null);

    // 新しいジョブを作成
    const newJob: IndexingJob = {
      id: Date.now().toString(),
      fileName: selectedFile.name,
      status: 'pending',
      progress: 0,
      totalRecords: 0,
      processedRecords: 0,
      startedAt: new Date().toISOString()
    };

    setJobs(prev => [newJob, ...prev]);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch('/api/admin/algolia/indexing', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_SECRET_KEY || 'admin_secret_key'}`
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        if (data.processedRecords) {
          // 同期処理で完了した場合
          setMessage({ type: 'success', text: `インデックス処理が完了しました。${data.processedRecords}件のレコードを処理しました。` });
          
          setJobs(prev => prev.map(job => 
            job.id === newJob.id 
              ? { 
                  ...job, 
                  status: 'completed', 
                  totalRecords: data.totalRecords,
                  processedRecords: data.processedRecords,
                  progress: 100,
                  completedAt: new Date().toISOString()
                }
              : job
          ));
        } else {
          // バックグラウンド処理の場合
          setMessage({ type: 'success', text: 'インデックス処理を開始しました。' });
          
          // ジョブの状態を更新
          setJobs(prev => prev.map(job => 
            job.id === newJob.id 
              ? { ...job, status: 'processing', totalRecords: data.totalRecords }
              : job
          ));

          // プログレス監視を開始
          monitorProgress(newJob.id);
        }
      } else {
        setMessage({ type: 'error', text: data.error || 'インデックス処理の開始に失敗しました。' });
        setJobs(prev => prev.map(job => 
          job.id === newJob.id 
            ? { ...job, status: 'failed', errorMessage: data.error }
            : job
        ));
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'インデックス処理の開始に失敗しました。' });
      setJobs(prev => prev.map(job => 
        job.id === newJob.id 
          ? { ...job, status: 'failed', errorMessage: 'Network error' }
          : job
      ));
    } finally {
      setIsProcessing(false);
    }
  };

  const monitorProgress = async (jobId: string) => {
    const checkProgress = async () => {
      try {
        const response = await fetch(`/api/admin/algolia/indexing/${jobId}/status`, {
          headers: {
            'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_SECRET_KEY || 'admin_secret_key'}`
          }
        });
        const data = await response.json();

        if (data.success) {
          setJobs(prev => prev.map(job => 
            job.id === jobId 
              ? { 
                  ...job, 
                  progress: data.progress,
                  processedRecords: data.processedRecords,
                  status: data.status,
                  completedAt: data.completedAt
                }
              : job
          ));

          // 処理中の場合、継続して監視
          if (data.status === 'processing') {
            setTimeout(checkProgress, 2000);
          }
        }
      } catch (error) {
        console.error('Progress monitoring error:', error);
      }
    };

    checkProgress();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'processing':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待機中';
      case 'processing':
        return '処理中';
      case 'completed':
        return '完了';
      case 'failed':
        return '失敗';
      default:
        return '不明';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30';
      case 'processing':
        return 'bg-blue-500/20 text-blue-300 border-blue-400/30';
      case 'completed':
        return 'bg-green-500/20 text-green-300 border-green-400/30';
      case 'failed':
        return 'bg-red-500/20 text-red-300 border-red-400/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-400/30';
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="relative z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/admin"
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>管理画面に戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Database className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                    Algoliaインデックス
                  </h1>
                  <p className="text-xs text-gray-600 font-medium">入札案件データの登録</p>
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
            className="max-w-6xl mx-auto"
          >
            {/* メッセージ表示 */}
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border mb-6 ${
                  message.type === 'success' 
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div className="flex items-center space-x-2">
                  {message.type === 'success' ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <AlertCircle className="w-5 h-5" />
                  )}
                  <span>{message.text}</span>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* ファイルアップロード */}
              <div className="lg:col-span-1">
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center space-x-2">
                    <Upload className="w-5 h-5" />
                    <span>ファイルアップロード</span>
                  </h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        入札案件CSVファイル
                      </label>
                      <div
                        className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {selectedFile ? (
                          <div className="space-y-2">
                            <FileText className="w-8 h-8 text-cyan-400 mx-auto" />
                            <p className="text-gray-900 font-medium">{selectedFile.name}</p>
                            <p className="text-sm text-gray-600">
                              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                            <p className="text-gray-700">CSVファイルを選択</p>
                            <p className="text-sm text-gray-500">またはドラッグ&ドロップ</p>
                          </div>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>

                    <button
                      onClick={startIndexing}
                      disabled={!selectedFile || isProcessing}
                      className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                    >
                      {isProcessing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>処理中...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>インデックス開始</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* 処理情報 */}
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <div className="flex items-start space-x-2">
                      <Settings className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium mb-1">処理について</p>
                        <ul className="space-y-1 text-xs">
                          <li>• CSVファイルを解析してAlgoliaに登録</li>
                          <li>• バックグラウンドで処理を実行</li>
                          <li>• 進捗はリアルタイムで更新</li>
                          <li>• エラーが発生した場合は詳細を表示</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 処理履歴 */}
              <div className="lg:col-span-2">
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-gray-200 shadow-md">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5" />
                    <span>処理履歴</span>
                  </h2>

                  {jobs.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>まだ処理履歴がありません</p>
                      <p className="text-sm">ファイルをアップロードしてインデックス処理を開始してください</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {jobs.map((job) => (
                        <div
                          key={job.id}
                          className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              {getStatusIcon(job.status)}
                              <div>
                                <p className="text-gray-900 font-medium">{job.fileName}</p>
                                <p className="text-sm text-gray-600">
                                  {job.startedAt && new Date(job.startedAt).toLocaleString('ja-JP')}
                                </p>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(job.status)}`}>
                              {getStatusText(job.status)}
                            </span>
                          </div>

                          {job.status === 'processing' && (
                            <div className="mb-3">
                              <div className="flex justify-between text-sm text-gray-700 mb-1">
                                <span>進捗</span>
                                <span>{job.processedRecords} / {job.totalRecords}</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${job.progress}%` }}
                                ></div>
                              </div>
                            </div>
                          )}

                          {job.status === 'completed' && (
                            <div className="text-sm text-green-800">
                              <p>✅ {job.totalRecords}件のレコードを正常にインデックスしました</p>
                              {job.completedAt && (
                                <p className="text-xs text-gray-600 mt-1">
                                  完了: {new Date(job.completedAt).toLocaleString('ja-JP')}
                                </p>
                              )}
                            </div>
                          )}

                          {job.status === 'failed' && (
                            <div className="text-sm text-red-800">
                              <p>❌ インデックス処理に失敗しました</p>
                              {job.errorMessage && (
                                <p className="text-xs text-gray-600 mt-1">
                                  エラー: {job.errorMessage}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
