'use client'

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ListFilter, Globe, Search, X, Filter, Database, Upload, CheckCircle2, ChevronDown, ChevronRight, Eye, ArrowLeft, Zap, Menu, Edit3, Plus, Trash2, Sparkles, Building2, Link as LinkIcon, Edit, RefreshCw, Download, ChevronUp, BarChart3 } from "lucide-react";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import KeywordStatsChart from '@/components/KeywordStatsChart';

// ---- Minimal styled primitives (依存ゼロの軽量UI) ----
function cx(...cls: (string | false | null | undefined)[]) { return cls.filter(Boolean).join(" "); }
const Button = (p: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "solid"|"outline"|"ghost"; size?: "sm"|"md" }) => {
  const { className, variant = "solid", size = "md", ...rest } = p;
  const base = "inline-flex items-center justify-center rounded-xl transition-colors";
  const pad = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2";
  const style = variant === "solid" ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700" : variant === "outline" ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50";
  return <button className={cx(base, pad, style, className)} {...rest} />;
};
const Card = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("rounded-xl bg-white shadow-md border border-gray-200 hover:border-blue-300", p.className)} />;
const CardHeader = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("px-6 pt-6", p.className)} />;
const CardTitle = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("text-lg font-bold text-gray-900", p.className)} />;
const CardContent = (p: React.HTMLAttributes<HTMLDivElement>) => <div {...p} className={cx("p-6", p.className)} />;
const Input = (p: React.InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx("w-full rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-500 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent", p.className)} />;
const Badge = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cx("inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium", className || "border-cyan-200 bg-cyan-50 text-cyan-700")}>
    {children}
  </span>
);
const Separator = () => <div className="border-t border-gray-200" />;

// ================================
// Utilities & Types
// ================================
function escapeRegExp(str: string) { return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function safeSplitLines(text: string) { return text.replace(/\uFEFF/g, "").replace(/\r?\n/g, "\n").split("\n"); }
function yamlStringify(obj: any){ const i=(n:number)=>" ".repeat(n*2); const r=(o:any,l=0):string=>{ if(Array.isArray(o)) return o.map(x=>`${i(l)}- ${x}`).join("\n"); return Object.entries(o).map(([k,v])=>{ if(Array.isArray(v)) return `${i(l)}${k}:\n${r(v,l+1)}`; if(typeof v==="object"&&v) return `${i(l)}${k}:\n${r(v,l+1)}`; return `${i(l)}${k}: ${String(v)}`; }).join("\n"); }; return r(obj); }

// Tax: 大分類→業種→分野→{keywords: Set, notKeywords: Set}
export type Tax = Record<string, Record<string, Record<string, {keywords: Set<string>, notKeywords: Set<string>}>>>;

/** CSV 仕様：A=大分類, B=業種, C=分野, D=キーワード, E=NOTキーワード（/で区切られる） */
function parseTaxonomy(csv: string): Tax {
  const lines = safeSplitLines(csv).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) throw new Error("CSVが空です");
  const header = lines[0].split(",").map((s) => s.trim());
  
  // 列インデックスを取得
  const colD = header.findIndex((h) => /大分類/.test(h));
  const colG = header.findIndex((h) => /業種/.test(h));
  const colB = header.findIndex((h) => /分野/.test(h));
  
  // キーワード列を特定（D列または「キーワード」という名前の列）
  let colKw = header.findIndex((h) => /キーワード/.test(h));
  if (colKw === -1) {
    // キーワード列が見つからない場合、D列（インデックス3）を使用
    colKw = 3;
  }
  
  // NOTキーワード列を特定（E列または「NOTキーワード」という名前の列）
  let colNotKw = header.findIndex((h) => /NOT.*キーワード/.test(h));
  if (colNotKw === -1) {
    // NOTキーワード列が見つからない場合、E列（インデックス4）を使用
    colNotKw = 4;
  }
  
  if (colD === -1 || colG === -1 || colB === -1) throw new Error("『大分類』『業種』『分野』列が必要です");
  
  
  const tax: Tax = {};
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(",");
    const D = (cells[colD] || "").trim();
    const G = (cells[colG] || "").trim();
    const B = (cells[colB] || "").trim();
    if (!D || !G || !B) continue;
    
    tax[D] = tax[D] || {}; 
    tax[D][G] = tax[D][G] || {}; 
    tax[D][G][B] = tax[D][G][B] || {keywords: new Set<string>(), notKeywords: new Set<string>()};
    
    // D列のキーワードを処理
    const keywordsRaw = (cells[colKw] || "").trim();
    
    if (keywordsRaw) {
      // 複数の区切り文字で分割
      const keywordList = keywordsRaw.split(/[;、,\s]+/).map((x) => x.trim()).filter(Boolean);
      keywordList.forEach((kw) => tax[D][G][B].keywords.add(kw));
    }
    
    // E列のNOTキーワードを処理
    const notKeywordsRaw = (cells[colNotKw] || "").trim();
    
    if (notKeywordsRaw) {
      // /で区切られた複数のNOTキーワードを分割
      const notKeywordList = notKeywordsRaw.split('/').map((x) => x.trim()).filter(Boolean);
      notKeywordList.forEach((kw) => tax[D][G][B].notKeywords.add(kw));
    }
  }
  
  
  
  return tax;
}

// ================================
// Chip & Column Lists
// ================================
function Chip({ active, children, onClick, title, className }: { active?: boolean; children?: React.ReactNode; onClick?: () => void; title?: string; className?: string }){
  return (
    <button title={title} onClick={onClick} className={cx("rounded-full border px-3 py-1 text-sm transition-colors", active? "border-red-200 bg-red-50 text-red-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50", className)}>
      {children}
    </button>
  );
}
function ColumnBox({ title, children, count }: { title: string; children?: React.ReactNode; count?: number }){
  return (
    <div className="rounded-xl border border-slate-200 bg-white/80">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-xl bg-white/90 px-3 py-2 text-sm font-semibold">
        <span>{title}</span>
        {typeof count === 'number' && <Badge className="border-slate-200 bg-slate-50 text-slate-700">{count}</Badge>}
      </div>
      <div className="max-h-72 overflow-auto p-3">{children}</div>
    </div>
  );
}

function Collapse({title, count, children, defaultOpen=false}:{title:string;count?:number;children:React.ReactNode;defaultOpen?:boolean}){
  const [open,setOpen]=useState(defaultOpen);
  return (
    <div className="rounded-lg border border-slate-200 bg-white/70">
      <button onClick={()=>setOpen(o=>!o)} className="flex w-full items-center justify-between px-3 py-2 text-left">
        <div className="flex items-center gap-2"><span className="text-sm font-semibold">{title}</span>{typeof count==='number' && <Badge className="border-slate-200 bg-slate-50 text-slate-700">{count}</Badge>}</div>
        {open? <ChevronDown className="h-4 w-4"/>:<ChevronRight className="h-4 w-4"/>}
      </button>
      {open && <div className="p-3">{children}</div>}
    </div>
  );
}

// ================================
// Wizard：連動UI（大分類→業種→分野→キーワード） + 分野別キーワード表示 + 決定
// ================================
function ProfileWizard({ tax, wizardCategories, setWizardCategories, onDecide, mode = 'new' }: { tax: Tax | null; wizardCategories: any; setWizardCategories: (value: any) => void; onDecide: (payload:{profile:any; yaml:string; precision:any})=>void; mode?: 'new' | 'edit' }){
  const [selK, setSelK] = useState<string[]>([]);
  const [selNK, setSelNK] = useState<string[]>([]); // NOTキーワード選択状態
  const [keywordNotMapping, setKeywordNotMapping] = useState<Record<string, string[]>>({}); // キーワードごとのNOTキーワードマッピング
  
  // AIキーワード提案関連の状態
  const [companyUrl, setCompanyUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiKeywords, setAiKeywords] = useState<any[]>([]);
  const [showAiKeywords, setShowAiKeywords] = useState(false);
  const [popupKeyword, setPopupKeyword] = useState<string | null>(null); // ポップアップで表示するキーワード
  const [analysisSummary, setAnalysisSummary] = useState<any>(null); // 分析サマリー
  const [websiteAnalysis, setWebsiteAnalysis] = useState<any>(null); // ウェブサイト分析結果
  
  // ウィザード用の状態
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [fieldKeywords, setFieldKeywords] = useState<{keywords: string[], notKeywords: string[]} | null>(null);
  const [selectedWizardKeywords, setSelectedWizardKeywords] = useState<string[]>([]);

  // 保存済みキーワード管理用の状態
  const [savedKeywords, setSavedKeywords] = useState<string[]>([]);
  const [savedNotKeywords, setSavedNotKeywords] = useState<string[]>([]);
  const [showSavedKeywords, setShowSavedKeywords] = useState(false);
  const [editingKeyword, setEditingKeyword] = useState<string | null>(null);
  const [editingNotKeyword, setEditingNotKeyword] = useState<string | null>(null);
  
  // キーワードヒット率管理用の状態
  const [keywordHitRates, setKeywordHitRates] = useState<Record<string, {hitRate: number, hitCount: number, searchCount: number, lastSearchDate: string}>>({});
  const [loadingHitRates, setLoadingHitRates] = useState(false);
  
  // 期間別統計管理用の状態
  const [keywordStatsData, setKeywordStatsData] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('1month');
  const [showStats, setShowStats] = useState(false);

  // キーワード数の正しい計算
  const keywordStats = useMemo(() => {
    const aiKeywordTexts = aiKeywords.map((kw: any) => kw.text);
    const selectedKeywords = selK;
    const aiKeywordsInSelected = selectedKeywords.filter((kw: string) => aiKeywordTexts.includes(kw));
    const dataKeywordsInSelected = selectedKeywords.filter((kw: string) => !aiKeywordTexts.includes(kw));
    
    // デバッグログ
    console.log('Keyword Stats Debug:', {
      selK: selectedKeywords,
      aiKeywords: aiKeywordTexts,
      aiKeywordsInSelected,
      dataKeywordsInSelected,
      total: selectedKeywords.length
    });
    
    return {
      total: selectedKeywords.length,
      aiKeywords: aiKeywordsInSelected.length,
      dataKeywords: dataKeywordsInSelected.length
    };
  }, [selK, aiKeywords]);

  const toggle = (list: string[], setList: (v:string[])=>void, v: string) => setList(list.includes(v)? list.filter(x=>x!==v) : [...list, v]);

  // 保存済みキーワードを読み込む
  const loadSavedKeywords = async () => {
    try {
      const response = await fetch('/api/get-user-keywords?userId=test-user-id');
      const data = await response.json();
      
      if (data.success) {
        setSavedKeywords(data.data.keywords || []);
        setSavedNotKeywords(data.data.notKeywords || []);
      }
    } catch (error) {
      console.error('保存済みキーワードの読み込みエラー:', error);
    }
  };

  // キーワードヒット率を読み込む
  const loadKeywordHitRates = async () => {
    setLoadingHitRates(true);
    try {
      const response = await fetch('/api/keyword-hit-rates?userId=test-user-id');
      const data = await response.json();
      
      if (data.hitRates) {
        const hitRatesMap: Record<string, {hitRate: number, hitCount: number, searchCount: number, lastSearchDate: string}> = {};
        data.hitRates.forEach((rate: any) => {
          hitRatesMap[rate.keyword] = {
            hitRate: rate.hit_rate,
            hitCount: rate.hit_count,
            searchCount: rate.search_count,
            lastSearchDate: rate.last_search_date
          };
        });
        setKeywordHitRates(hitRatesMap);
      }
    } catch (error) {
      console.error('キーワードヒット率の読み込みエラー:', error);
    } finally {
      setLoadingHitRates(false);
    }
  };

  // 期間別統計を読み込む
  const loadKeywordStats = async (period: string) => {
    setLoadingStats(true);
    try {
      const response = await fetch(`/api/keyword-hit-rates/stats?userId=test-user-id&period=${period}`);
      const data = await response.json();
      
      if (data.stats) {
        setKeywordStatsData(data.stats);
      }
    } catch (error) {
      console.error('キーワード統計の読み込みエラー:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  // ページ読み込み時に保存済みキーワードとヒット率を読み込む
  useEffect(() => {
    loadSavedKeywords();
    loadKeywordHitRates();
  }, []);

  // 保存済みキーワードが読み込まれたら、現在の選択状態に適用
  useEffect(() => {
    if (savedKeywords.length > 0 || savedNotKeywords.length > 0) {
      setSelK(prev => {
        const newKeywords = Array.from(new Set([...prev, ...savedKeywords]));
        return newKeywords;
      });
      setSelNK(prev => {
        const newNotKeywords = Array.from(new Set([...prev, ...savedNotKeywords]));
        return newNotKeywords;
      });
    }
  }, [savedKeywords, savedNotKeywords]);

  // キーワードを削除
  const removeKeyword = (keyword: string, isNotKeyword: boolean = false) => {
    if (isNotKeyword) {
      setSelNK(prev => prev.filter(k => k !== keyword));
      setSavedNotKeywords(prev => prev.filter(k => k !== keyword));
    } else {
      setSelK(prev => prev.filter(k => k !== keyword));
      setSavedKeywords(prev => prev.filter(k => k !== keyword));
    }
    
    // データベースに保存
    setTimeout(() => {
      saveKeywordsToDatabase(selK, selNK);
    }, 100);
  };

  // キーワードの変更をデータベースに保存
  const saveKeywordsToDatabase = async (keywords: string[], notKeywords: string[]) => {
    try {
      const response = await fetch('/api/save-user-keywords', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 'test-user-id',
          keywords: keywords,
          notKeywords: notKeywords
        }),
      });

      const data = await response.json();
      if (!data.success) {
        console.error('キーワード保存エラー:', data.error);
      }
    } catch (error) {
      console.error('キーワード保存エラー:', error);
    }
  };

  // キーワードを編集
  const editKeyword = (oldKeyword: string, newKeyword: string, isNotKeyword: boolean = false) => {
    if (isNotKeyword) {
      setSelNK(prev => prev.map(k => k === oldKeyword ? newKeyword : k));
      setSavedNotKeywords(prev => prev.map(k => k === oldKeyword ? newKeyword : k));
    } else {
      setSelK(prev => prev.map(k => k === oldKeyword ? newKeyword : k));
      setSavedKeywords(prev => prev.map(k => k === oldKeyword ? newKeyword : k));
    }
    
    // データベースに保存
    setTimeout(() => {
      saveKeywordsToDatabase(selK, selNK);
    }, 100);
  };

  // キーワードを手動追加
  const addKeyword = (keyword: string, isNotKeyword: boolean = false) => {
    if (isNotKeyword) {
      if (!selNK.includes(keyword)) {
        setSelNK(prev => [...prev, keyword]);
        setSavedNotKeywords(prev => [...prev, keyword]);
      }
    } else {
      if (!selK.includes(keyword)) {
        setSelK(prev => [...prev, keyword]);
        setSavedKeywords(prev => [...prev, keyword]);
      }
    }
    
    // データベースに保存
    setTimeout(() => {
      saveKeywordsToDatabase(selK, selNK);
    }, 100);
  };

  // AI提案キーワードが読み込まれたら、デフォルトで全選択
  useEffect(() => {
    if (aiKeywords.length > 0 && selK.length === 0) {
      const aiKeywordTexts = aiKeywords.map(kw => kw.text);
      setSelK(aiKeywordTexts);
    }
  }, [aiKeywords, selK.length]);

  const handleDebugKeywords = async () => {
    try {
      // 現在の状態を表示
      console.log('Current State Debug:', {
        selK: selK,
        selNK: selNK,
        aiKeywords: aiKeywords,
        keywordStats: keywordStats
      });

      // データベースから保存されたキーワードを取得
      const response = await fetch('/api/debug-user-keywords?userId=test-user-id');
      const data = await response.json();
      
      if (data.success) {
        alert(`キーワードデバッグ情報:\n\n` +
          `現在の状態:\n` +
          `- selK: ${selK.length}個\n` +
          `- selNK: ${selNK.length}個\n` +
          `- AI提案: ${aiKeywords.length}個\n\n` +
          `データベース保存済み:\n` +
          `- キーワード: ${data.data.totalKeywords}個\n` +
          `- NOTキーワード: ${data.data.totalNotKeywords}個\n` +
          `- 保存日時: ${data.data.createdAt || 'なし'}\n\n` +
          `詳細はコンソールを確認してください。`);
      } else {
        alert(`デバッグ情報の取得に失敗:\n\nエラー: ${data.error}\n詳細: ${data.details || '詳細情報なし'}`);
      }
    } catch (error) {
      console.error('キーワードデバッグエラー:', error);
      alert('デバッグに失敗しました');
    }
  };

  // ウィザード用の関数（削除済み - ProfilesStudioで管理）

  // ウィザード用の業種・分野を取得する関数
  const getWizardIndustries = () => {
    if (!wizardCategories || !selectedCategory) return [];
    return wizardCategories[selectedCategory]?.industries || [];
  };

  const getWizardFields = () => {
    if (!wizardCategories || !selectedCategory) return [];
    
    // 現在のデータベース構造に基づいて、選択されたカテゴリに関連する分野を取得
    const categoryData = wizardCategories[selectedCategory];
    if (!categoryData || !categoryData.fields) return [];
    
    // すべての分野を表示（現在のデータベース構造では業種と分野の直接的なマッピングがないため）
    return Object.keys(categoryData.fields);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setSelectedIndustry(null);
    setSelectedField(null);
    setFieldKeywords(null);
  };

  const handleIndustrySelect = (industry: string) => {
    setSelectedIndustry(industry);
    setSelectedField(null);
    setFieldKeywords(null);
  };

  const handleFieldSelect = (field: string) => {
    setSelectedField(field);
    if (wizardCategories && selectedCategory) {
      const fieldData = wizardCategories[selectedCategory].fields[field];
      if (fieldData) {
        setFieldKeywords(fieldData);
        
        // AI提案キーワードと重複しないキーワードのみをデフォルトで全選択
        const aiKeywordTexts = aiKeywords.map(kw => kw.text);
        const availableKeywords = fieldData.keywords.filter((keyword: string) => !aiKeywordTexts.includes(keyword));
        setSelectedWizardKeywords(availableKeywords);
        
        // NOTキーワードもデフォルトで全選択
        setSelNK(prev => Array.from(new Set([...prev, ...fieldData.notKeywords])));
      }
    }
  };

  const handleFieldToggle = (field: string) => {
    setSelectedFields(prev => 
      prev.includes(field) 
        ? prev.filter(f => f !== field)
        : [...prev, field]
    );
  };

  // 選択された分野のキーワードを取得
  const getSelectedFieldsKeywords = () => {
    if (!wizardCategories || !selectedCategory || selectedFields.length === 0) {
      return { keywords: [], notKeywords: [] };
    }

    const allKeywords: string[] = [];
    const allNotKeywords: string[] = [];

    selectedFields.forEach(field => {
      const fieldData = wizardCategories[selectedCategory].fields[field];
      if (fieldData) {
        allKeywords.push(...fieldData.keywords);
        allNotKeywords.push(...fieldData.notKeywords);
      }
    });

    return {
      keywords: Array.from(new Set(allKeywords)),
      notKeywords: Array.from(new Set(allNotKeywords))
    };
  };

  const handleWizardKeywordToggle = (keyword: string) => {
    setSelectedWizardKeywords(prev => 
      prev.includes(keyword) 
        ? prev.filter(k => k !== keyword)
        : [...prev, keyword]
    );
  };

  const addWizardKeywordsToProfile = () => {
    if (selectedWizardKeywords.length > 0) {
      setSelK(prev => Array.from(new Set([...prev, ...selectedWizardKeywords])));
      // 選択したキーワードのチェックは保持（クリアしない）
      // setSelectedWizardKeywords([]);  // チェックを保持
      // カテゴリ・業種・分野の選択も保持
    }
  };

  // 古いtaxデータの代わりにwizardCategoriesを使用


  
  // ウィザードカテゴリの読み込みはProfilesStudioで管理
  // キーワードごとのNOTキーワードマッピングから全体のNOTキーワード選択状態を同期
  // キーワードごとのNOTキーワードマッピングから全体のNOTキーワード選択状態を同期
  useEffect(() => {
    const allNotKeywords = Object.values(keywordNotMapping).flat();
    setSelNK(allNotKeywords);
  }, [keywordNotMapping]);


  // AIキーワード提案機能
  const handleAiKeywordSuggestion = async () => {
    if (!companyUrl.trim()) {
      alert('会社URLを入力してください');
      return;
    }

    setIsAnalyzing(true);
    try {
      // 一時的に認証チェックを無効化（テスト用）
      // const { user } = await supabase.auth.getUser();
      // if (!user) {
      //   alert('ログインが必要です');
      //   return;
      // }

      const response = await fetch('/api/ai-keyword-suggestion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyUrl: companyUrl.trim(),
          userId: 'test-user-id' // テスト用の固定ID
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setAiKeywords(data.data.keywords);
        setAnalysisSummary(data.data.analysisSummary);
        setWebsiteAnalysis(data.data.websiteAnalysis);
        setShowAiKeywords(true);
        alert(`AIが${data.data.totalKeywords}個のキーワードを提案しました！`);
      } else {
        // 依存関係がない場合の特別なメッセージ
        if (data.error && data.error.includes('依存関係')) {
          alert('AIキーワード提案機能を使用するには、まず依存関係をインストールしてください。\n\nターミナルで以下のコマンドを実行してください：\nnpm install jsdom axios');
        } else {
          alert(data.error || 'AIキーワード提案に失敗しました');
        }
      }
    } catch (error) {
      console.error('AIキーワード提案エラー:', error);
      alert('AIキーワード提案中にエラーが発生しました');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // AIキーワードを選択に追加
  const addAiKeyword = (keyword: string) => {
    if (!selK.includes(keyword)) {
      setSelK(prev => [...prev, keyword]);
    }
  };


  function buildPrecision(profile:any){
    const arr=(v:any)=>Array.isArray(v)?v:(v?[v]:[]);
    const include_domains=arr(profile.include_domains).filter(Boolean);
    const include_actions=arr(profile.include_actions).filter(Boolean);
    const should=arr(profile.should).filter(Boolean);
    const never=arr(profile.never).filter(Boolean);
    const optionalFilters:string[]=[];
    include_domains.forEach(t=>optionalFilters.push(`domain:${t}<score=2>`));
    include_actions.forEach(t=>optionalFilters.push(`action:${t}<score=3>`));
    should.forEach(t=>optionalFilters.push(`keywords:${t}<score=3>`));
    never.forEach(t=>optionalFilters.push(`-keywords:${t}<score=2>`));
    return { query:"", advancedSyntax:true, queryLanguages:["ja"], indexLanguages:["ja"], optionalFilters, sumOrFiltersScores:true, hitsPerPage:200 };
  }

  const onDecideClick = async () => {
    const profile = { include_domains: [], include_actions: [], should: Array.from(new Set([ ...selK ])), never: selNK, exclude_categories: [], threshold: 3 };
    const yaml = yamlStringify({ profile: "Company", include_domains: [], include_actions: [], should: Array.from(new Set([ ...selK ])), exclude_categories: [], never: selNK, threshold: 3 });
    const precision = buildPrecision(profile);
    (window as any).__PW_PROFILE = profile; (window as any).__PW_YAML = yaml; (window as any).__PW_PRECISION = precision; (window as any).__PW_DECIDED = Date.now();
    
    // キーワードをデータベースに保存
    try {
      const response = await fetch('/api/save-user-keywords', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 'test-user-id', // テスト用の固定ID
          keywords: selK,
          notKeywords: selNK
        }),
      });

      const data = await response.json();
      if (!data.success) {
        console.error('キーワード保存エラー:', data.error);
      }
    } catch (error) {
      console.error('キーワード保存エラー:', error);
    }
    
    onDecide?.({profile,yaml,precision});
    const el = document.getElementById("search-console-anchor");
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg"><ListFilter className="h-5 w-5 text-cyan-500"/> ウィザード（連動表示）</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!wizardCategories ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600">分類データが未読込です。上部ツールバーの「分類データを読み込み」から読み込んでください。</div>
        ) : (
          <>
            
            {/* AIキーワード提案セクション */}
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl p-4 border border-cyan-200">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-cyan-600" />
                <div className="text-sm font-semibold text-cyan-800">AIキーワード提案</div>
                <Badge className="border-cyan-200 bg-cyan-100 text-cyan-700 text-xs">
                  自動分析
                </Badge>
              </div>
              
              <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <Input 
                    placeholder="会社のウェブサイトURLを入力してください（例: https://example.com）" 
                    value={companyUrl} 
                    onChange={(e) => setCompanyUrl(e.target.value)}
                    className="text-sm"
                  />
                </div>
                <Button 
                  onClick={handleAiKeywordSuggestion}
                  disabled={isAnalyzing || !companyUrl.trim()}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      分析中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      AI分析
                    </>
                  )}
                </Button>
                </div>
                
                {companyUrl && !isAnalyzing && (
                  <div className="text-xs text-cyan-600 bg-cyan-100 rounded-lg p-2">
                    💡 ヒント: 会社の公式ウェブサイトのURLを入力すると、AIが事業内容を分析してキーワードを自動提案します
                  </div>
                )}
              </div>
              
              {showAiKeywords && aiKeywords.length > 0 && (
                <div className="mt-4 space-y-4">
                  {/* 詳細分析結果 */}
                  {analysisSummary && (
                    <div className="space-y-4">
                      {/* 基本情報 */}
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                        <div className="flex items-center gap-2 mb-3">
                          <Building2 className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-semibold text-green-800">基本情報</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="font-medium text-green-700">会社名:</span>
                            <span className="ml-2 text-green-600">{analysisSummary.companyName}</span>
                          </div>
                          {analysisSummary.companySize && (
                            <div>
                              <span className="font-medium text-green-700">会社規模:</span>
                              <span className="ml-2 text-green-600">{analysisSummary.companySize}</span>
                            </div>
                          )}
                          {analysisSummary.location && (
                            <div>
                              <span className="font-medium text-green-700">所在地:</span>
                              <span className="ml-2 text-green-600">{analysisSummary.location}</span>
                            </div>
                          )}
                          {analysisSummary.establishedYear && (
                            <div>
                              <span className="font-medium text-green-700">設立年:</span>
                              <span className="ml-2 text-green-600">{analysisSummary.establishedYear}</span>
                            </div>
                          )}
                          {analysisSummary.capital && (
                            <div>
                              <span className="font-medium text-green-700">資本金:</span>
                              <span className="ml-2 text-green-600">{analysisSummary.capital}</span>
                            </div>
                          )}
                          {analysisSummary.employees && (
                            <div>
                              <span className="font-medium text-green-700">従業員数:</span>
                              <span className="ml-2 text-green-600">{analysisSummary.employees}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 事業内容 */}
                      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                        <div className="flex items-center gap-2 mb-3">
                          <Database className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-semibold text-blue-800">事業内容</span>
                        </div>
                        <div className="space-y-3 text-xs">
                          {analysisSummary.businessAreas && analysisSummary.businessAreas.length > 0 && (
                            <div>
                              <span className="font-medium text-blue-700">事業領域:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {analysisSummary.businessAreas.map((area: string, index: number) => (
                                  <Badge key={index} className="border-blue-200 bg-blue-100 text-blue-700">
                                    {area}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {analysisSummary.industries && analysisSummary.industries.length > 0 && (
                            <div>
                              <span className="font-medium text-blue-700">対象業界:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {analysisSummary.industries.map((industry: string, index: number) => (
                                  <Badge key={index} className="border-blue-200 bg-blue-100 text-blue-700">
                                    {industry}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {analysisSummary.mainServices && analysisSummary.mainServices.length > 0 && (
                            <div>
                              <span className="font-medium text-blue-700">主要サービス:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {analysisSummary.mainServices.map((service: string, index: number) => (
                                  <Badge key={index} className="border-blue-200 bg-blue-100 text-blue-700">
                                    {service}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {analysisSummary.matchedIndustries && analysisSummary.matchedIndustries.length > 0 && (
                            <div>
                              <span className="font-medium text-blue-700">マッチした業界:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {analysisSummary.matchedIndustries.map((industry: string, index: number) => (
                                  <Badge key={index} className="border-green-200 bg-green-100 text-green-700">
                                    {industry}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {analysisSummary.relevantKeywords && analysisSummary.relevantKeywords.length > 0 && (
                            <div>
                              <span className="font-medium text-blue-700">関連キーワード（分類データベース）:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {analysisSummary.relevantKeywords.slice(0, 10).map((keyword: string, index: number) => (
                                  <Badge key={index} className="border-orange-200 bg-orange-100 text-orange-700">
                                    {keyword}
                                  </Badge>
                                ))}
                                {analysisSummary.relevantKeywords.length > 10 && (
                                  <Badge className="border-gray-200 bg-gray-100 text-gray-700">
                                    +{analysisSummary.relevantKeywords.length - 10}件
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 技術・専門性 */}
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                        <div className="flex items-center gap-2 mb-3">
                          <Zap className="h-4 w-4 text-purple-600" />
                          <span className="text-sm font-semibold text-purple-800">技術・専門性</span>
                        </div>
                        <div className="space-y-3 text-xs">
                          {analysisSummary.keyTechnologies && analysisSummary.keyTechnologies.length > 0 && (
                            <div>
                              <span className="font-medium text-purple-700">主要技術:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {analysisSummary.keyTechnologies.map((tech: string, index: number) => (
                                  <Badge key={index} className="border-purple-200 bg-purple-100 text-purple-700">
                                    {tech}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {analysisSummary.specialties && analysisSummary.specialties.length > 0 && (
                            <div>
                              <span className="font-medium text-purple-700">専門分野:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {analysisSummary.specialties.map((specialty: string, index: number) => (
                                  <Badge key={index} className="border-purple-200 bg-purple-100 text-purple-700">
                                    {specialty}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>


                      {/* クライアント・プロジェクト */}
                      {(analysisSummary.clients && analysisSummary.clients.length > 0) || (analysisSummary.projects && analysisSummary.projects.length > 0) ? (
                        <div className="bg-gradient-to-r from-indigo-50 to-violet-50 rounded-xl p-4 border border-indigo-200">
                          <div className="flex items-center gap-2 mb-3">
                            <Globe className="h-4 w-4 text-indigo-600" />
                            <span className="text-sm font-semibold text-indigo-800">クライアント・プロジェクト</span>
                          </div>
                          <div className="space-y-3 text-xs">
                            {analysisSummary.clients && analysisSummary.clients.length > 0 && (
                              <div>
                                <span className="font-medium text-indigo-700">主要クライアント:</span>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {analysisSummary.clients.map((client: string, index: number) => (
                                    <Badge key={index} className="border-indigo-200 bg-indigo-100 text-indigo-700">
                                      {client}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            {analysisSummary.projects && analysisSummary.projects.length > 0 && (
                              <div>
                                <span className="font-medium text-indigo-700">主要プロジェクト:</span>
                                <div className="mt-1 space-y-1">
                                  {analysisSummary.projects.map((project: string, index: number) => (
                                    <div key={index} className="text-indigo-600">• {project}</div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {/* AI提案キーワード */}
                <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl p-4 border border-cyan-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-cyan-600" />
                      <span className="text-sm font-semibold text-cyan-800">
                        AI提案キーワード ({aiKeywords.length}個)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                          onClick={() => {
                            // AI提案キーワードを全選択
                            const aiKeywordTexts = aiKeywords.map(kw => kw.text);
                            setSelK(prev => Array.from(new Set([...prev, ...aiKeywordTexts])));
                          }}
                          className="text-xs bg-green-50 border-green-300 text-green-700 hover:bg-green-100"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          全選択
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => {
                            // AI提案キーワードのみを解除
                            const aiKeywordTexts = aiKeywords.map(kw => kw.text);
                            setSelK(prev => prev.filter(kw => !aiKeywordTexts.includes(kw)));
                          }}
                          className="text-xs bg-red-50 border-red-300 text-red-700 hover:bg-red-100"
                        >
                          <X className="h-3 w-3 mr-1" />
                          全解除
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setShowAiKeywords(false)}
                        className="text-xs"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {aiKeywords.map((keyword, index) => (
                        <div key={index} className={`flex items-center justify-between rounded-lg p-2 border ${selK.includes(keyword.text) ? 'bg-green-50 border-green-200' : 'bg-white border-cyan-200'}`}>
                        <div className="flex items-center gap-1 min-w-0 flex-1">
                            <span className={`text-xs truncate ${selK.includes(keyword.text) ? 'text-green-700 font-semibold' : 'text-gray-700'}`} title={keyword.text}>
                            {keyword.text}
                          </span>
                            <div className="flex flex-col gap-0.5">
                          <span className={`text-xs px-1 py-0.5 rounded text-[10px] ${
                            keyword.priority >= 4 ? 'bg-red-100 text-red-700' :
                            keyword.priority >= 3 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {keyword.priority}
                          </span>
                              <button
                                onClick={() => toggle(selK, setSelK, keyword.text)}
                                className={`text-xs px-2 py-1 rounded ${
                                  selK.includes(keyword.text) 
                                    ? 'bg-green-600 text-white' 
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                {selK.includes(keyword.text) ? '選択済み' : '選択'}
                              </button>
                              {keyword.source && (
                                <span className="text-[8px] text-gray-500 truncate" title={keyword.reasoning}>
                                  {keyword.source}
                                </span>
                              )}
                            </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => addAiKeyword(keyword.text)}
                          disabled={selK.includes(keyword.text)}
                          className="text-xs px-1.5 py-0.5 h-5 text-[10px] bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100 disabled:opacity-50"
                        >
                          {selK.includes(keyword.text) ? '✓' : '+'}
                        </Button>
                      </div>
                    ))}
                  </div>
                  
                    {/* 残りのキーワードがある場合の表示 */}
                  {aiKeywords.length > 50 && (
                      <div className="mt-3 text-center">
                        <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-2 border border-gray-200">
                          <div className="font-medium text-gray-700">
                            表示中: 50個 / 全{aiKeywords.length}個
                          </div>
                          <div className="text-gray-500 mt-1">
                            残り {aiKeywords.length - 50} 個のキーワードがあります
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            ※ 全選択ボタンで全てのキーワードを選択できます
                          </div>
                        </div>
                    </div>
                  )}
                  
                  </div>
                </div>
              )}
            </div>

            {/* 保存済みキーワード管理 */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-blue-600" />
                  <div className="text-sm font-semibold text-blue-800">保存済みキーワード管理</div>
                  <Badge className="border-blue-200 bg-blue-100 text-blue-700 text-xs">
                    {savedKeywords.length + savedNotKeywords.length}個
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={loadKeywordHitRates}
                    disabled={loadingHitRates}
                    className="text-xs"
                  >
                    {loadingHitRates ? (
                      <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3 w-3 mr-1" />
                    )}
                    ヒット率更新
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowStats(!showStats);
                      if (!showStats && !keywordStatsData) {
                        loadKeywordStats(selectedPeriod);
                      }
                    }}
                    className="text-xs"
                  >
                    <BarChart3 className="h-3 w-3 mr-1" />
                    統計表示
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSavedKeywords(!showSavedKeywords)}
                    className="text-xs"
                  >
                    {showSavedKeywords ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    {showSavedKeywords ? '閉じる' : '表示'}
                  </Button>
                </div>
              </div>

              {/* 統計表示セクション */}
              {showStats && (
                <div className="space-y-4">
                  {/* 期間選択 */}
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">期間選択:</span>
                    <div className="flex gap-2">
                      {[
                        { value: '1month', label: '1か月' },
                        { value: '3months', label: '3か月' },
                        { value: '6months', label: '半年' },
                        { value: '1year', label: '1年' }
                      ].map((period) => (
                        <button
                          key={period.value}
                          onClick={() => {
                            setSelectedPeriod(period.value);
                            loadKeywordStats(period.value);
                          }}
                          className={`px-3 py-1 text-xs rounded-full transition-colors ${
                            selectedPeriod === period.value
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {period.label}
                        </button>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => loadKeywordStats(selectedPeriod)}
                      disabled={loadingStats}
                      className="text-xs"
                    >
                      {loadingStats ? (
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3 w-3 mr-1" />
                      )}
                      更新
                    </Button>
                  </div>

                  {/* 統計チャート */}
                  {keywordStatsData && (
                    <div className="bg-white rounded-lg border border-gray-200 p-4">
                      <KeywordStatsChart stats={keywordStatsData} loading={loadingStats} />
                    </div>
                  )}
                </div>
              )}

              {showSavedKeywords && (
                <div className="space-y-4">
                  {/* キーワード一覧 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 通常キーワード */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-600">キーワード ({savedKeywords.length}個)</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newKeyword = prompt('新しいキーワードを入力してください:');
                            if (newKeyword && newKeyword.trim()) {
                              addKeyword(newKeyword.trim(), false);
                            }
                          }}
                          className="text-xs px-2 py-1 h-6"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          追加
                        </Button>
                      </div>
                      <div className="max-h-32 overflow-y-auto space-y-1">
                        {savedKeywords.map((keyword, index) => {
                          const hitRate = keywordHitRates[keyword];
                          return (
                            <div key={index} className="flex items-center justify-between bg-white rounded-lg p-2 border border-gray-200">
                              <div className="flex-1">
                                {editingKeyword === keyword ? (
                                  <input
                                    type="text"
                                    defaultValue={keyword}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        const newKeyword = e.currentTarget.value.trim();
                                        if (newKeyword && newKeyword !== keyword) {
                                          editKeyword(keyword, newKeyword, false);
                                        }
                                        setEditingKeyword(null);
                                      } else if (e.key === 'Escape') {
                                        setEditingKeyword(null);
                                      }
                                    }}
                                    onBlur={(e) => {
                                      const newKeyword = e.target.value.trim();
                                      if (newKeyword && newKeyword !== keyword) {
                                        editKeyword(keyword, newKeyword, false);
                                      }
                                      setEditingKeyword(null);
                                    }}
                                    className="text-xs w-full mr-2 px-2 py-1 border border-gray-300 rounded"
                                    autoFocus
                                  />
                                ) : (
                                  <div>
                                    <span className="text-xs text-gray-700 truncate block" title={keyword}>
                                      {keyword}
                                    </span>
                                    {hitRate && (
                                      <div className="flex items-center gap-2 mt-1">
                                        <div className="flex items-center gap-1">
                                          <div className="w-16 bg-gray-200 rounded-full h-1.5">
                                            <div 
                                              className="bg-gradient-to-r from-red-400 to-green-400 h-1.5 rounded-full transition-all duration-300"
                                              style={{ width: `${Math.min((hitRate.hitRate / 20) * 100, 100)}%` }}
                                            />
                                          </div>
                                          <span className="text-xs text-gray-500">
                                            {hitRate.hitRate.toFixed(1)}件/回
                                          </span>
                                        </div>
                                        <span className="text-xs text-gray-400">
                                          ({hitRate.hitCount}/{hitRate.searchCount})
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setEditingKeyword(editingKeyword === keyword ? null : keyword)}
                                  className="text-xs px-1.5 py-0.5 h-5"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => removeKeyword(keyword, false)}
                                  className="text-xs px-1.5 py-0.5 h-5 text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                        {savedKeywords.length === 0 && (
                          <div className="text-xs text-gray-500 text-center py-2">
                            保存済みキーワードがありません
                          </div>
                        )}
                      </div>
                    </div>

                    {/* NOTキーワード */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-600">NOTキーワード ({savedNotKeywords.length}個)</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newKeyword = prompt('新しいNOTキーワードを入力してください:');
                            if (newKeyword && newKeyword.trim()) {
                              addKeyword(newKeyword.trim(), true);
                            }
                          }}
                          className="text-xs px-2 py-1 h-6"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          追加
                        </Button>
                  </div>
                      <div className="max-h-32 overflow-y-auto space-y-1">
                        {savedNotKeywords.map((keyword, index) => (
                          <div key={index} className="flex items-center justify-between bg-white rounded-lg p-2 border border-gray-200">
                            {editingNotKeyword === keyword ? (
                              <input
                                type="text"
                                defaultValue={keyword}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    const newKeyword = e.currentTarget.value.trim();
                                    if (newKeyword && newKeyword !== keyword) {
                                      editKeyword(keyword, newKeyword, true);
                                    }
                                    setEditingNotKeyword(null);
                                  } else if (e.key === 'Escape') {
                                    setEditingNotKeyword(null);
                                  }
                                }}
                                onBlur={(e) => {
                                  const newKeyword = e.target.value.trim();
                                  if (newKeyword && newKeyword !== keyword) {
                                    editKeyword(keyword, newKeyword, true);
                                  }
                                  setEditingNotKeyword(null);
                                }}
                                className="text-xs flex-1 mr-2 px-2 py-1 border border-gray-300 rounded"
                                autoFocus
                              />
                            ) : (
                              <span className="text-xs text-gray-700 flex-1 truncate" title={keyword}>
                                {keyword}
                                </span>
                              )}
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setEditingNotKeyword(editingNotKeyword === keyword ? null : keyword)}
                                className="text-xs px-1.5 py-0.5 h-5"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => removeKeyword(keyword, true)}
                                className="text-xs px-1.5 py-0.5 h-5 text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                        {savedNotKeywords.length === 0 && (
                          <div className="text-xs text-gray-500 text-center py-2">
                            保存済みNOTキーワードがありません
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* アクションボタン */}
                  <div className="flex items-center justify-between pt-2 border-t border-blue-200">
                    <div className="text-xs text-gray-500">
                      現在の選択: {selK.length}個のキーワード, {selNK.length}個のNOTキーワード
                    </div>
                    <div className="flex items-center gap-2">
                              <Button 
                                variant="outline" 
                                size="sm" 
                        onClick={loadSavedKeywords}
                        className="text-xs"
                              >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        再読み込み
                              </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelK([...savedKeywords]);
                          setSelNK([...savedNotKeywords]);
                        }}
                        className="text-xs"
                      >
                        <Download className="h-3 w-3 mr-1" />
                        保存済みを適用
                      </Button>
                    </div>
                  </div>
                </div>
                            )}
                          </div>

            <Separator/>
            
            {/* ウィザード機能 */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
              <div className="flex items-center gap-2 mb-4">
                <Database className="h-5 w-5 text-purple-600" />
                <div className="text-sm font-semibold text-purple-800">キーワードウィザード（分類データから選択）</div>
                <Badge className="border-purple-200 bg-purple-100 text-purple-700 text-xs">
                  手動選択
                </Badge>
              </div>

              {!wizardCategories ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 text-center">
                  ウィザードデータを読み込み中...
                  </div>
                ) : (
                <>
                  {/* 大分類選択 */}
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-gray-600">1. 大分類を選択</div>
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(wizardCategories).map(category => (
                        <Button
                          key={category}
                          variant={selectedCategory === category ? "solid" : "outline"}
                          size="sm"
                          onClick={() => handleCategorySelect(category)}
                          className="text-xs"
                        >
                          {category}
                        </Button>
                        ))}
                      </div>
                  </div>

                  {/* 業種選択 */}
                  {selectedCategory && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-gray-600">2. 業種を選択</div>
                      <div className="flex flex-wrap gap-2">
                        {getWizardIndustries().map((industry: string) => (
                          <Button
                            key={industry}
                            variant={selectedIndustry === industry ? "solid" : "outline"}
                            size="sm"
                            onClick={() => handleIndustrySelect(industry)}
                            className="text-xs"
                          >
                            {industry}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 分野選択 */}
                  {selectedCategory && selectedIndustry && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-gray-600">3. 分野を選択（複数選択可能）</div>
                      <div className="flex flex-wrap gap-2">
                        {getWizardFields().map(field => (
                          <Button
                            key={field}
                            variant={selectedFields.includes(field) ? "solid" : "outline"}
                            size="sm"
                            onClick={() => handleFieldToggle(field)}
                            className="text-xs"
                          >
                            {field}
                          </Button>
                        ))}
              </div>
            </div>
                  )}

                  {/* キーワード表示・選択 */}
                  {selectedFields.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-medium text-gray-600">4. キーワードを選択</div>
                        <div className="flex items-center gap-2">
                              <Button 
                                variant="outline" 
                                size="sm" 
                            onClick={() => {
                              // AI提案キーワードと重複しないキーワードのみを全選択
                              const aiKeywordTexts = aiKeywords.map(kw => kw.text);
                              const availableKeywords = getSelectedFieldsKeywords().keywords.filter(keyword => !aiKeywordTexts.includes(keyword));
                              setSelectedWizardKeywords(availableKeywords);
                            }}
                            className="text-xs"
                          >
                            全選択
                              </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedWizardKeywords([])}
                            className="text-xs"
                          >
                            全解除
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                        {getSelectedFieldsKeywords().keywords
                          .filter(keyword => {
                            // AI提案キーワードと重複するものは非表示
                            const aiKeywordTexts = aiKeywords.map(kw => kw.text);
                            return !aiKeywordTexts.includes(keyword);
                          })
                          .map(keyword => (
                          <div key={keyword} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id={`wizard-${keyword}`}
                              checked={selectedWizardKeywords.includes(keyword)}
                              onChange={() => handleWizardKeywordToggle(keyword)}
                              className="rounded"
                            />
                            <label htmlFor={`wizard-${keyword}`} className="text-xs text-gray-700 cursor-pointer">
                              {keyword}
                            </label>
                          </div>
                        ))}
                      </div>
                      
                      {/* NOTキーワード選択 */}
                      {getSelectedFieldsKeywords().notKeywords.length > 0 && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-xs font-medium text-red-600">NOTキーワード（避けるべき）</div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  // NOTキーワードも全選択
                                  setSelNK(prev => Array.from(new Set([...prev, ...getSelectedFieldsKeywords().notKeywords])));
                                }}
                                className="text-xs"
                              >
                                全選択
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  // この分野のNOTキーワードのみを解除
                                  setSelNK(prev => prev.filter(nk => !getSelectedFieldsKeywords().notKeywords.includes(nk)));
                                }}
                                className="text-xs"
                              >
                                全解除
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                            {getSelectedFieldsKeywords().notKeywords.map(keyword => (
                              <div key={keyword} className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  id={`wizard-not-${keyword}`}
                                  checked={selNK.includes(keyword)}
                                  onChange={() => toggle(selNK, setSelNK, keyword)}
                                  className="rounded"
                                />
                                <label htmlFor={`wizard-not-${keyword}`} className="text-xs text-red-700 cursor-pointer">
                                  {keyword}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 選択したキーワードをプロフィールに追加 */}
                      {selectedWizardKeywords.length > 0 && (
                        <div className="flex items-center gap-2 pt-2">
                          <Button
                            variant="solid"
                            size="sm"
                            onClick={addWizardKeywordsToProfile}
                            className="text-xs"
                          >
                            選択したキーワードを追加 ({selectedWizardKeywords.length}件)
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedWizardKeywords([])}
                            className="text-xs"
                          >
                            選択をクリア
                          </Button>
              </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>


            <Separator/>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
            <div className="flex items-center justify-end gap-3">
              <div className="text-xs text-slate-500">
                選択中：キーワード {keywordStats.total}個（AI提案: {keywordStats.aiKeywords}個、分類データ: {keywordStats.dataKeywords}個）、NOTキーワード {selNK.length}個
                <Button 
                  onClick={handleDebugKeywords}
                  variant="outline"
                  size="sm"
                  className="ml-2 text-xs"
                >
                  デバッグ
                </Button>
              </div>
              <Button onClick={onDecideClick} className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4"/> 決定</Button>
              </div>
            </div>

            {/* NOTキーワード設定ポップアップ */}
            {popupKeyword && (
              <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 p-4">
                <div className="max-h-[80vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <span className="text-red-600">キーワード: {popupKeyword}</span>
                      <span className="text-slate-400">のNOTキーワード設定</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          setKeywordNotMapping(prev => ({
                            ...prev,
                            [popupKeyword]: []
                          }));
                        }}
                      >
                        クリア
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setPopupKeyword(null)}>
                        閉じる
                      </Button>
                    </div>
                  </div>
                  <div className="max-h-[60vh] overflow-auto p-4">
                    <div className="text-sm text-slate-600 mb-3">
                      このキーワードで除外するNOTキーワードを選択してください：
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ================================
// Search Console（案件CSVを指定→プロファイルでスコアリングして表示）
// ================================
function parseDatasetCSV(csv: string){
  const lines = safeSplitLines(csv).filter(Boolean);
  if(lines.length<=1) return [] as any[];
  const header = lines[0].split(",").map(s=>s.trim());
  const rows = [] as any[];
  for(let i=1;i<lines.length;i++){
    const cells = lines[i].split(",");
    const obj:any = {}; header.forEach((h,idx)=> obj[h]=cells[idx]?.trim()||"");
    rows.push(obj);
  }
  return rows;
}

function scoreTitle(title:string, profile:any){
  const N=(s:string)=>(s||"").normalize("NFKC"); const T=N(title);
  const A=(v:any)=>Array.isArray(v)?v:(v?[v]:[]);
  const domains=A(profile?.include_domains||[]).map(N);
  const fields=A(profile?.should||[]).filter((t:string)=>!A(profile?.include_domains||[]).includes(t)).map(N);
  const keywords=A(profile?.should||[]).map(N);
  let score=0; const hits:{kind:string,term:string,pts:number}[]=[];
  const add=(kind:string,term:string,pts:number)=>{hits.push({kind,term,pts}); score+=pts;};
  domains.forEach(t=>{ if(T.includes(t)) add('domain',t,2); });
  fields.forEach(t=>{ if(T.includes(t)) add('field',t,2); });
  const seen=new Set<string>();
  keywords.forEach(t=>{ if(T.includes(t) && !seen.has(t)){ add('keyword',t,3); seen.add(t);} });
  return {score,hits};
}

// SearchConsole component removed - functions are now in ProfilesStudio component

// ================================
// 開発者向け: 隠しビュー（YAML / Precision JSON）
// ================================
function DevOverlay({open,onClose}:{open:boolean;onClose:()=>void}){
  const [yaml,setYaml]=useState<string>("");
  const [precision,setPrecision]=useState<any>({});
  useEffect(()=>{
    if(!open) return; 
    setYaml((window as any).__PW_YAML || "");
    setPrecision((window as any).__PW_PRECISION || {});
  },[open]);
  const copy = async (text:string)=>{ try{ await navigator.clipboard.writeText(text);}catch{} };
  const download = (name:string, text:string)=>{ const blob=new Blob([text],{type:'text/plain'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url); };
  return open? (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-800"><Eye className="h-4 w-4 text-cyan-600"/> Developer Preview</div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={()=>download('profile.yaml', yaml || '')}>YAMLをDL</Button>
            <Button variant="outline" size="sm" onClick={()=>download('precision.json', JSON.stringify(precision,null,2))}>JSONをDL</Button>
            <Button variant="outline" size="sm" onClick={onClose}>閉じる</Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
          <div className="border-r border-gray-200">
            <div className="flex items-center justify-between px-4 py-2 text-xs font-semibold">YAML <Button variant="ghost" size="sm" onClick={()=>copy(yaml||'')}>コピー</Button></div>
            <pre className="m-0 max-h-[70vh] overflow-auto whitespace-pre-wrap break-words px-4 pb-4 text-xs text-gray-800">{yaml || '（未決定）'}</pre>
          </div>
          <div>
            <div className="flex items-center justify-between px-4 py-2 text-xs font-semibold">Precision JSON <Button variant="ghost" size="sm" onClick={()=>copy(JSON.stringify(precision,null,2))}>コピー</Button></div>
            <pre className="m-0 max-h-[70vh] overflow-auto whitespace-pre-wrap break-words px-4 pb-4 text-xs text-gray-800">{JSON.stringify(precision,null,2) || '（未決定）'}</pre>
          </div>
        </div>
      </div>
    </div>
  ): null;
}

// ================================
// Top Toolbar（データベース接続 + 隠しトグル）
// ================================
function TopToolbar({ onLoadFromDB, isLoading, onOpenDev, showGhost }: { onLoadFromDB: () => void; isLoading: boolean; onOpenDev: ()=>void; showGhost:boolean }){
  return (
    <div className="sticky top-0 z-20 mb-3 flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex items-center gap-2 text-sm text-gray-700"><Database className="h-4 w-4"/> データソース：<Badge>データベース</Badge><span className="text-xs text-gray-500">※ 管理画面で分類データをアップロードしてください</span></div>
      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          size="sm"
          onClick={onLoadFromDB}
          disabled={isLoading}
        >
          {isLoading ? 'データ読み込み中...' : 'データベースから読み込み'}
        </Button>
        {showGhost && (
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenDev}
            className="border-cyan-300 text-cyan-700 hover:bg-cyan-50"
          >
            開発者プレビュー
          </Button>
        )}
      </div>
    </div>
  );
}

// ================================
// Root
// ================================
export default function ProfilesStudio(){
  const [tax, setTax] = useState<Tax | null>(null);
  const [wizardCategories, setWizardCategories] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [devOpen,setDevOpen]=useState(false);
  const [showGhost,setShowGhost]=useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // 検索機能の状態
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchStats, setSearchStats] = useState<any>(null);
  const [displayCount, setDisplayCount] = useState(200);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [threshold, setThreshold] = useState(0);

  // 検索機能の関数
  const handleLoadMore = () => {
    setIsLoadingMore(true);
    // 200件ずつ追加表示
    setDisplayCount(prev => prev + 200);
    setTimeout(() => setIsLoadingMore(false), 500);
  };

  const handleAlgoliaSearch = async () => {
    setIsSearching(true);
    setSearchResults([]);
    setSearchStats(null);
    setDisplayCount(200);
    
    try {
      // ユーザーのキーワードを取得
      const keywordsResponse = await fetch('/api/get-user-keywords?userId=test-user-id');
      const keywordsData = await keywordsResponse.json();
      
      const userKeywords = keywordsData.success ? keywordsData.data.keywords : [];
      const userNotKeywords = keywordsData.success ? keywordsData.data.notKeywords : [];
      
      console.log(`キーワードごとの個別検索を開始: ${userKeywords.length}個のキーワード`);
      console.log(`NOTキーワード: ${userNotKeywords.join(', ')}`);
      console.log(`スコア閾値: ${threshold}`);
      
      // キーワードごとに個別検索を実行
      const allSearchResults: any[] = [];
      const searchCommands: Array<{keyword: string, query: string, results: any[], notKeywords: string[]}> = [];
      
      for (const keyword of userKeywords) {
        // NOTキーワードを検索クエリに組み込み
        const notQuery = userNotKeywords.length > 0 
          ? ` ${userNotKeywords.map((notKw: string) => `-${notKw}`).join(' ')}`
          : '';
        
        // 完全一致ではなく部分一致で検索（ダブルクォートを削除）
        const searchQuery = `${keyword}${notQuery}`;
        
        try {
          const response = await fetch('/api/algolia-search', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              query: searchQuery,
              keywords: [keyword],
              notKeywords: userNotKeywords,
              threshold: threshold
            }),
          });
          
          const data = await response.json();
          
          if (data.success) {
            // 結果を配列に追加（重複を避けるためobjectIDでチェック）
            data.results.forEach((result: any) => {
              if (!allSearchResults.find(existing => existing.objectID === result.objectID)) {
                allSearchResults.push(result);
              }
            });
            
            searchCommands.push({
              keyword: keyword,
              query: searchQuery,
              results: data.results,
              notKeywords: userNotKeywords
            });
          } else {
            searchCommands.push({
              keyword: keyword,
              query: searchQuery,
              results: [],
              notKeywords: userNotKeywords
            });
          }
        } catch (error) {
          console.error(`キーワード "${keyword}" の検索エラー:`, error);
          searchCommands.push({
            keyword: keyword,
            query: searchQuery,
            results: [],
            notKeywords: userNotKeywords
          });
        }
      }
      
      // 結果を設定
      setSearchResults(allSearchResults);
      setSearchStats({
        totalHits: allSearchResults.length,
        originalHits: allSearchResults.length,
        keywordCount: userKeywords.length,
        searchCommands: searchCommands,
        successfulKeywords: searchCommands.filter(cmd => cmd.results.length > 0).length,
        failedKeywords: searchCommands.filter(cmd => cmd.results.length === 0).length
      });
      
    } catch (error) {
      console.error('Algolia検索エラー:', error);
      alert('検索に失敗しました');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{ if(e.key==='Alt') setShowGhost(true); if((e.ctrlKey||e.metaKey)&&e.shiftKey&& (e.key.toLowerCase()==='y')) setDevOpen(true); };
    const up=(e:KeyboardEvent)=>{ if(e.key==='Alt') setShowGhost(false); };
    window.addEventListener('keydown',down); window.addEventListener('keyup',up);
    return ()=>{ window.removeEventListener('keydown',down); window.removeEventListener('keyup',up); };
  },[]);

  const handleLoadFromDB = async () => {
    setIsLoading(true);
    try {
      console.log('分類データの読み込みを開始...');
      // ウィザード用のデータを読み込み
      const response = await fetch('/api/taxonomy-wizard');
      console.log('APIレスポンス:', response.status, response.statusText);
      
      const data = await response.json();
      console.log('取得したデータ:', data);
      
      if (data.success) {
        console.log('データの設定中...', data.categories);
        setWizardCategories(data.categories);
        // 古いtaxデータも設定（後方互換性のため）
        setTax(data.categories);
        alert('分類データを正常に読み込みました！');
      } else {
        console.error('APIエラー:', data.error);
        alert(data.error || 'データベースからの読み込みに失敗しました');
      }
    } catch (error) {
      console.error('データ読み込みエラー:', error);
      console.error('エラーの詳細:', {
        name: (error as Error).name,
        message: (error as Error).message,
        stack: (error as Error).stack
      });
      alert(`データベースからの読み込みに失敗しました:\n\nエラー: ${(error as Error).message}\n\n詳細はコンソールを確認してください。`);
    } finally {
      setIsLoading(false);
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
                <ArrowLeft className="w-5 h-5" />
                <span>TOPに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <div className="w-6 h-6 relative">
                      <div className="absolute inset-0 bg-white rounded-sm transform rotate-45"></div>
                      <div className="absolute inset-0 bg-white rounded-sm transform -rotate-45"></div>
                      <div className="absolute inset-1 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-sm transform rotate-45"></div>
                    </div>
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                    BidNavigater
                  </h1>
                  <p className="text-xs text-gray-400 font-medium">入札情報検索プラットフォーム</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-4">
                <Link
                  href="/search"
                  className="text-gray-600 hover:text-cyan-600 transition-colors"
                >
                  入札情報検索
                </Link>
                <Link
                  href="/auth"
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300"
                >
                  ログイン
                </Link>
              </div>
              
              {/* ハンバーガーメニューボタン */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-cyan-600 transition-colors"
                aria-label="メニューを開く"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
          
          {/* モバイルメニュー */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden border-t border-gray-200 bg-white"
            >
              <div className="px-4 py-4 space-y-4">
                <Link
                  href="/search"
                  className="block text-gray-600 hover:text-cyan-600 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  入札情報検索
                </Link>
                <div className="pt-4 border-t border-gray-200">
                  <Link
                    href="/auth"
                    className="block bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 text-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    ログイン
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* ヒーローセクション */}
      <section className="py-12 bg-gradient-to-r from-cyan-50 to-blue-50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
              キーワード登録
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              CSVの階層から選択 → キーワードを大量選択 → <span className="text-cyan-600 font-semibold">決定</span> → 検索結果表示→再考
            </p>
          </motion.div>
        </div>
      </section>

      {/* メインコンテンツ */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <motion.div 
            initial={{ opacity:0, y:8 }} 
            animate={{ opacity:1, y:0 }} 
            transition={{ duration:0.35 }} 
            className="mx-auto max-w-6xl space-y-6"
          >
            <TopToolbar onLoadFromDB={handleLoadFromDB} isLoading={isLoading} onOpenDev={()=>setDevOpen(true)} showGhost={showGhost}/>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Profiles Studio</h2>
                  <p className="text-sm text-gray-600">AIを活用したキーワード設定で、最適な検索結果を実現</p>
                </div>
              </div>
              <div className="bg-cyan-50 border border-cyan-200 px-4 py-2 rounded-lg">
                <span className="text-cyan-700 text-sm font-medium">linked view</span>
              </div>
            </div>

            <ProfileWizard 
              tax={tax} 
              wizardCategories={wizardCategories}
              setWizardCategories={setWizardCategories}
              onDecide={()=>{/* no-op: 状態は window へ格納済み */}}
            />

            {/* Algolia検索セクション */}
            <Card id="search-console-anchor">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg"><Search className="h-5 w-5 text-cyan-500"/> 検索コンソール（案件ファイルを指定）</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Algolia検索 */}
                <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 p-3">
                  <div className="flex items-center gap-2 text-sm text-blue-700"><Search className="h-4 w-4"/> Algolia検索：</div>
                  <Button 
                    onClick={handleAlgoliaSearch}
                    disabled={isSearching}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isSearching ? '検索中...' : '検索開始'}
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
                  <div className="md:col-span-3">
                    <div className="mb-1 text-sm font-semibold text-gray-900">スコア閾値（以上を表示）</div>
                    <Input type="number" min={0} max={50} value={threshold} onChange={e=> setThreshold(parseInt(e.target.value||'0',10))}/>
                  </div>
                  <div className="md:col-span-3 flex items-end justify-end gap-2">
                    <Badge className="border-blue-200 bg-blue-50 text-blue-700">検索結果：{searchResults ? searchResults.length : 0} 件</Badge>
                  </div>
                </div>

                <Separator/>
                
                {/* Algolia検索結果 */}
                {searchResults && searchResults.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-blue-800">Algolia検索結果</h3>
                      <Badge className="border-blue-200 bg-blue-100 text-blue-700">
                        {searchResults ? searchResults.length : 0}件
                      </Badge>
                      <Badge className="border-yellow-200 bg-yellow-100 text-yellow-700">
                        フィルタリング無効（全結果表示）
                      </Badge>
                      {searchStats && searchStats.keywordCount && (
                        <Badge className="border-green-200 bg-green-100 text-green-700">
                          キーワード数: {searchStats.keywordCount}個
                        </Badge>
                      )}
                      {searchStats && searchStats.successfulKeywords !== undefined && (
                        <Badge className="border-purple-200 bg-purple-100 text-purple-700">
                          成功: {searchStats.successfulKeywords}個
                        </Badge>
                      )}
                      {searchStats && searchStats.failedKeywords !== undefined && searchStats.failedKeywords > 0 && (
                        <Badge className="border-red-200 bg-red-100 text-red-700">
                          失敗: {searchStats.failedKeywords}個
                        </Badge>
                      )}
                    </div>
                    
                    {/* 検索コマンド詳細 */}
                    {searchStats && searchStats.searchCommands && searchStats.searchCommands.length > 0 && (
                      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                        <h4 className="text-sm font-semibold text-blue-800 mb-3">実行された検索コマンド詳細</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {searchStats.searchCommands.map((cmd: any, index: number) => (
                            <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-blue-700">#{index + 1}</span>
                                <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                                  {cmd.results.length}件
                                </span>
                              </div>
                              <div className="text-sm font-medium text-gray-800 mb-1">{cmd.keyword}</div>
                              <div className="text-xs text-gray-600 font-mono bg-gray-50 rounded px-2 py-1 mb-2">
                                {cmd.query}
                              </div>
                              {cmd.notKeywords && cmd.notKeywords.length > 0 && (
                                <div className="text-xs text-red-600">
                                  <span className="font-medium">NOT:</span> {cmd.notKeywords.join(', ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      {searchResults && searchResults.slice(0, displayCount).map((result, idx) => (
                        <div key={result.objectID || idx} className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex">
                              <span className="font-semibold text-blue-900 w-16">都道府県:</span>
                              <span className="text-blue-700">{result.prefe || '未設定'}</span>
                            </div>
                            <div className="flex">
                              <span className="font-semibold text-blue-900 w-16">自治体:</span>
                              <span className="text-blue-700">{result.gove || '未設定'}</span>
                            </div>
                            <div className="flex">
                              <span className="font-semibold text-blue-900 w-16">案件番号:</span>
                              <span className="text-blue-700">{result.number || '未設定'}</span>
                            </div>
                            <div className="flex">
                              <span className="font-semibold text-blue-900 w-16">工事種別:</span>
                              <span className="text-blue-700">{result.work || '未設定'}</span>
                            </div>
                            <div className="flex col-span-2">
                              <span className="font-semibold text-blue-900 w-16">案件名:</span>
                              <span className="text-blue-700 flex-1">{result.name || '未設定'}</span>
                            </div>
                            <div className="flex col-span-2">
                              <span className="font-semibold text-blue-900 w-16">担当部署:</span>
                              <span className="text-blue-700 flex-1">{result.dep || '未設定'}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-blue-600 mt-2">
                            <span>スコア: <strong>{result.score || 0}</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* さらに表示ボタン */}
                    {searchResults && searchResults.length > displayCount && (
                      <div className="flex justify-center pt-4">
                        <Button
                          onClick={handleLoadMore}
                          disabled={isLoadingMore}
                          variant="outline"
                          className="border-blue-300 text-blue-700 hover:bg-blue-50"
                        >
                          {isLoadingMore ? '読み込み中...' : `さらに200件表示 (${displayCount}/${searchResults ? searchResults.length : 0})`}
                        </Button>
                      </div>
                    )}
                    
                    <Separator/>
                  </div>
                )}

                {/* 検索結果がない場合のメッセージ */}
                {searchResults && searchResults.length === 0 && !isSearching && (
                  <div className="text-sm text-gray-600 text-center py-8">
                    {searchStats ? (
                      <div>
                        <div className="text-lg font-semibold text-gray-800 mb-2">検索結果がありません</div>
                        <div className="text-gray-600">
                          検索条件に一致する案件が見つかりませんでした。
                        </div>
                        <div className="text-xs text-gray-500 mt-2">
                          キーワードを調整して再検索してください。
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="text-lg font-semibold text-gray-800 mb-2">検索を開始してください</div>
                        <div className="text-gray-600">
                          「検索開始」ボタンをクリックして検索を実行してください。
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
      <DevOverlay open={devOpen} onClose={()=>setDevOpen(false)}/>
    </main>
  );
}
