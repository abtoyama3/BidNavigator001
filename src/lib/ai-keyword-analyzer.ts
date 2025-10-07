// 動的インポートを使用するため、静的インポートを削除

// ユーティリティ関数
function getCharacterLength(text: string): number {
  if (!text) return 0;
  // 全角文字を2文字、半角文字を1文字として計算
  return Array.from(text).reduce((length, char) => {
    return length + (char.match(/[^\x00-\x7F]/) ? 2 : 1);
  }, 0);
}

function isWithinLengthLimit(text: string, maxLength: number = 16): boolean {
  return getCharacterLength(text) <= maxLength;
}

function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function validateCompanyInfo(companyInfo: Partial<CompanyInfo> & { maxKeywords?: number }): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!companyInfo.companyName || companyInfo.companyName.trim().length === 0) {
    errors.push('会社名が入力されていません');
  }
  
  if (companyInfo.url && !validateUrl(companyInfo.url)) {
    errors.push('URLの形式が正しくありません');
  }
  
  if (companyInfo.maxKeywords && (companyInfo.maxKeywords < 1 || companyInfo.maxKeywords > 200)) {
    errors.push('キーワード数は1-200の範囲で指定してください');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

function sanitizeText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\r\n\t]+/g, ' ') // 改行・タブを空白に変換
    .replace(/\s+/g, ' ') // 連続する空白を1つに
    .trim();
}

interface CompanyInfo {
  companyName: string;
  businessDescription: string;
  services: string[];
  industries: string[];
  achievements: string[];
  technologies: string[];
  keywords: string[];
  url: string;
  // 追加の会社情報
  companySize?: string;
  location?: string;
  establishedYear?: string;
  capital?: string;
  employees?: string;
  businessAreas?: string[];
  specialties?: string[];
  certifications?: string[];
  awards?: string[];
  clients?: string[];
  projects?: string[];
  news?: string[];
  contactInfo?: {
    address?: string;
    phone?: string;
    email?: string;
  };
}

interface KeywordSuggestion {
  text: string;
  category: 'business' | 'technology' | 'industry' | 'service' | 'location' | 'project_type' | 'certification' | 'award' | 'client' | 'project' | 'news' | 'company' | 'achievement' | 'specialty';
  priority: number; // 1-5 (5が最高)
  confidence: number; // 0-1
  source?: string; // キーワードの出典
  reasoning?: string; // なぜこのキーワードが選ばれたかの理由
}

interface KeywordGenerationResult {
  success: boolean;
  data?: {
    keywords: KeywordSuggestion[];
    totalKeywords: number;
    analysisSummary: {
      companyName: string;
      businessAreas: string[];
      keyTechnologies: string[];
      mainServices: string[];
      targetIndustries: string[];
      industries: string[];
      achievements: string[];
      specialties: string[];
      certifications: string[];
      awards: string[];
      clients: string[];
      projects: string[];
      companySize?: string;
      location?: string;
      establishedYear?: string;
      capital?: string;
      employees?: string;
    };
  };
  error?: string;
}

interface WebsiteAnalysisResult {
  success: boolean;
  data?: CompanyInfo;
  error?: string;
}

// 会社概要ページを探す関数
async function findAboutPage(baseUrl: string, document: Document): Promise<string | null> {
  const aboutKeywords = [
    'about', 'company', 'profile', 'overview', 'history', 'mission', 'vision',
    '会社概要', '企業概要', '会社案内', '企業案内', 'プロフィール', '概要',
    '私たちについて', '企業情報', '会社情報', '事業概要', '企業理念'
  ];

  // リンクを探す
  const links = document.querySelectorAll('a[href]');
  for (const link of links) {
    const href = link.getAttribute('href');
    const text = link.textContent?.toLowerCase() || '';
    
    if (href) {
      // 相対URLを絶対URLに変換
      let fullUrl: string;
      if (href.startsWith('http')) {
        fullUrl = href;
      } else if (href.startsWith('/')) {
        const base = new URL(baseUrl);
        fullUrl = `${base.protocol}//${base.host}${href}`;
      } else {
        const base = new URL(baseUrl);
        fullUrl = `${base.protocol}//${base.host}/${href}`;
      }

      // キーワードが含まれているかチェック
      const isAboutPage = aboutKeywords.some(keyword => 
        text.includes(keyword) || href.toLowerCase().includes(keyword)
      );

      if (isAboutPage) {
        console.log(`Found potential about page: ${fullUrl} (text: ${text})`);
        return fullUrl;
      }
    }
  }

  return null;
}

// ログレベル定義
enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

// キャッシュインターフェース
interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

// シンプルなインメモリキャッシュ
class SimpleCache {
  private cache = new Map<string, CacheItem<any>>();
  private readonly defaultTtl = 5 * 60 * 1000; // 5分

  set<T>(key: string, data: T, ttl: number = this.defaultTtl): void {
    const now = Date.now();
    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + ttl
    });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

// グローバルキャッシュインスタンス
const cache = new SimpleCache();

// 分類データの型定義
interface TaxonomyData {
  [category: string]: {
    [subcategory: string]: {
      [field: string]: {
        keywords: string[];
        notKeywords: string[];
      };
    };
  };
}

// ウィザード用の分類データ構造
interface WizardCategory {
  name: string;
  industries: string[];
}

interface WizardIndustry {
  name: string;
  fields: string[];
}

interface WizardField {
  name: string;
  keywords: string[];
  notKeywords: string[];
}

// 分類データを取得する関数
async function getTaxonomyData(): Promise<TaxonomyData | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001';
    const response = await fetch(`${baseUrl}/api/taxonomy`);
    const data = await response.json();
    
    if (data.success && data.taxonomy) {
      return data.taxonomy;
    }
    
    return null;
  } catch (error) {
    log(LogLevel.ERROR, '分類データ取得エラー', { error: error instanceof Error ? error.message : String(error) });
    return null;
  }
}

// 企業の業界・分野に基づいて関連するキーワードを抽出する関数
function extractRelevantKeywordsFromTaxonomy(
  companyInfo: CompanyInfo, 
  taxonomy: TaxonomyData
): { keywords: KeywordSuggestion[], notKeywords: string[], matchedIndustries: string[] } {
  const keywords: KeywordSuggestion[] = [];
  const notKeywords: string[] = [];
  const matchedIndustries: string[] = [];
  
  if (!taxonomy) {
    return { keywords, notKeywords, matchedIndustries };
  }

  // 企業の業界・分野から関連する分類データを検索
  const relevantFields: string[] = [];
  
  // 業界から関連分野を検索（優先度：高）
  if (companyInfo.industries && companyInfo.industries.length > 0) {
    companyInfo.industries.forEach(industry => {
      let industryMatched = false;
      
      // 1. カテゴリレベルでマッチング
      Object.keys(taxonomy).forEach(category => {
        if (category.includes(industry) || industry.includes(category)) {
          // カテゴリがマッチした場合、そのカテゴリのすべての分野を追加
          Object.keys(taxonomy[category]).forEach(subcategory => {
            Object.keys(taxonomy[category][subcategory]).forEach(field => {
              relevantFields.push(`${category}/${subcategory}/${field}`);
            });
          });
          if (!industryMatched) {
            matchedIndustries.push(industry);
            industryMatched = true;
          }
        }
      });
      
      // 2. サブカテゴリレベルでマッチング
      if (!industryMatched) {
        Object.keys(taxonomy).forEach(category => {
          Object.keys(taxonomy[category]).forEach(subcategory => {
            if (subcategory.includes(industry) || industry.includes(subcategory)) {
              Object.keys(taxonomy[category][subcategory]).forEach(field => {
                relevantFields.push(`${category}/${subcategory}/${field}`);
              });
              if (!industryMatched) {
                matchedIndustries.push(industry);
                industryMatched = true;
              }
            }
          });
        });
      }
      
      // 3. フィールドレベルでマッチング
      if (!industryMatched) {
        Object.keys(taxonomy).forEach(category => {
          Object.keys(taxonomy[category]).forEach(subcategory => {
            Object.keys(taxonomy[category][subcategory]).forEach(field => {
              if (field.includes(industry) || industry.includes(field)) {
                relevantFields.push(`${category}/${subcategory}/${field}`);
                if (!industryMatched) {
                  matchedIndustries.push(industry);
                  industryMatched = true;
                }
              }
            });
          });
        });
      }
    });
  }

  // 事業内容から関連分野を検索（優先度：中）
  if (companyInfo.businessDescription) {
    const businessText = companyInfo.businessDescription.toLowerCase();
    
    // キーワードマッピング（事業内容のキーワードから分類データのカテゴリを推測）
    const keywordMappings: { [key: string]: string[] } = {
      'まちづくり': ['建設', 'IT'],
      '都市計画': ['建設', 'IT'],
      'コンサルタント': ['建設', 'IT', '製造'],
      'コンサルティング': ['建設', 'IT', '製造'],
      '行政': ['IT', '建設'],
      '政策': ['IT', '建設'],
      '住民': ['建設', 'IT'],
      '計画': ['建設', 'IT', '製造'],
      '設計': ['建設', 'IT', '製造'],
      'システム': ['IT'],
      '開発': ['IT', '製造'],
      '構築': ['IT', '建設'],
      '運用': ['IT', '製造'],
      '保守': ['IT', '製造'],
      'データ': ['IT'],
      'web': ['IT'],
      'アプリ': ['IT'],
      'サーバー': ['IT'],
      'データベース': ['IT'],
      '機械': ['製造'],
      '工作': ['製造'],
      '製造': ['製造'],
      '工事': ['建設'],
      '建築': ['建設'],
      '土木': ['建設'],
      '道路': ['建設'],
      '住宅': ['建設'],
      '測量': ['建設'],
      '地質': ['建設'],
      '設備': ['建設']
    };
    
    // キーワードマッピングに基づいてカテゴリを検索
    Object.keys(keywordMappings).forEach(keyword => {
      if (businessText.includes(keyword)) {
        keywordMappings[keyword].forEach((category: string) => {
          if (taxonomy[category]) {
            Object.keys(taxonomy[category]).forEach(subcategory => {
              Object.keys(taxonomy[category][subcategory]).forEach(field => {
                relevantFields.push(`${category}/${subcategory}/${field}`);
              });
            });
          }
        });
      }
    });
    
    // 従来のマッチングも実行
    Object.keys(taxonomy).forEach(category => {
      Object.keys(taxonomy[category]).forEach(subcategory => {
        Object.keys(taxonomy[category][subcategory]).forEach(field => {
          // 事業内容に分野名が含まれているかチェック
          if (businessText.includes(field.toLowerCase()) || 
              businessText.includes(subcategory.toLowerCase()) ||
              businessText.includes(category.toLowerCase())) {
            relevantFields.push(`${category}/${subcategory}/${field}`);
          }
        });
      });
    });
  }

  // 重複を除去
  const uniqueFields = Array.from(new Set(relevantFields));

  // 関連分野のキーワードを抽出
  uniqueFields.forEach(fieldPath => {
    const [category, subcategory, field] = fieldPath.split('/');
    const fieldData = taxonomy[category]?.[subcategory]?.[field];
    
    if (fieldData) {
      // キーワードを追加（業界マッチング時は優先度を上げる）
      const isIndustryMatched = matchedIndustries.some(industry => 
        field.includes(industry) || industry.includes(field)
      );
      
      fieldData.keywords.forEach(keyword => {
        keywords.push({
          text: keyword,
          category: 'business',
          priority: isIndustryMatched ? 9 : 8, // 業界マッチング時は優先度9
          confidence: isIndustryMatched ? 0.9 : 0.8, // 業界マッチング時は信頼度0.9
          source: '分類データベース',
          reasoning: `${category}/${subcategory}/${field}から抽出されたキーワード${isIndustryMatched ? '（業界マッチング）' : ''}`
        });
      });

      // NOTキーワードを追加
      fieldData.notKeywords.forEach(notKeyword => {
        notKeywords.push(notKeyword);
      });
    }
  });

  // 重複を除去
  const uniqueKeywords = Array.from(new Set(keywords.map(k => k.text)))
    .map(text => keywords.find(k => k.text === text)!);

  log(LogLevel.INFO, '分類データから抽出されたキーワード詳細', {
    totalKeywords: uniqueKeywords.length,
    matchedIndustries: matchedIndustries,
    relevantFields: uniqueFields,
    sampleKeywords: uniqueKeywords.slice(0, 5)
  });

  return { 
    keywords: uniqueKeywords, 
    notKeywords: Array.from(new Set(notKeywords)),
    matchedIndustries: matchedIndustries
  };
}

// ログ関数
function log(level: LogLevel, message: string, data?: any): void {
  const timestamp = new Date().toISOString();
  const levelNames = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
  
  if (level >= LogLevel.INFO) {
    console.log(`[${timestamp}] [${levelNames[level]}] ${message}`);
    if (data) {
      console.log(data);
    }
  }
}

// 会社ウェブサイトの分析
export async function analyzeCompanyWebsite(url: string): Promise<WebsiteAnalysisResult> {
  const startTime = Date.now();
  
  try {
    // 入力値の検証
    if (!url || typeof url !== 'string') {
      return {
        success: false,
        error: 'URLが指定されていません'
      };
    }

    // 依存関係のチェック
    if (typeof require === 'undefined') {
      log(LogLevel.WARN, 'Node.js環境ではありません');
      return {
        success: false,
        error: 'Node.js環境で実行してください'
      };
    }

    // URLの検証
    if (!validateUrl(normalizedUrl)) {
      log(LogLevel.ERROR, '無効なURL形式', { url, normalizedUrl });
      return {
        success: false,
        error: 'URLの形式が正しくありません'
      };
    }

    log(LogLevel.INFO, 'ウェブサイト分析開始', { url: normalizedUrl });
    
    // 動的インポートで依存関係を読み込み
    const axios = (await import('axios')).default;
    const { JSDOM } = await import('jsdom');
    
    // メインページの取得（リトライ機能付き）
    let mainResponse: any;
    let retryCount = 0;
    const maxRetries = 3;
    
    while (retryCount < maxRetries) {
      try {
        mainResponse = await axios.get(normalizedUrl, {
          timeout: 15000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          },
          validateStatus: (status) => status < 500 // 5xxエラーはリトライ対象
        });
        break;
      } catch (error) {
        retryCount++;
        const errorMessage = error instanceof Error ? error.message : String(error);
        log(LogLevel.WARN, `ページ取得失敗 (${retryCount}/${maxRetries})`, { error: errorMessage });
        
        if (retryCount >= maxRetries) {
          throw error;
        }
        
        // 指数バックオフ
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
      }
    }

    const mainHtml = mainResponse.data;
    const mainDom = new JSDOM(mainHtml);
    const mainDocument = mainDom.window.document;

    // 会社概要ページを探す
    const aboutPageUrl = await findAboutPage(normalizedUrl, mainDocument);
    let document = mainDocument;
    
    if (aboutPageUrl && aboutPageUrl !== normalizedUrl) {
      try {
        console.log(`Found about page: ${aboutPageUrl}`);
        const aboutResponse = await axios.get(aboutPageUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
        const aboutDom = new JSDOM(aboutResponse.data);
        document = aboutDom.window.document;
        console.log('Using about page for analysis');
      } catch (error) {
        console.log('Failed to fetch about page, using main page:', error);
      }
    }

    // 基本情報の抽出
    const companyName = extractCompanyName(document);
    const businessDescription = extractBusinessDescription(document);
    const services = extractServices(document);
    const industries = extractIndustries(document);
    const achievements = extractAchievements(document);
    const technologies = extractTechnologies(document);
    const projects = extractProjects(document);
    const news = extractNews(document);
    const clients = extractClients(document);
    const specialties = extractSpecialties(document);
    const certifications = extractCertifications(document);
    const awards = extractAwards(document);
    
    // 抽出された情報をログに出力
    const extractedInfo = {
      companyName,
      businessDescription: sanitizeText(businessDescription),
      services: services.slice(0, 10), // 最初の10件のみログ出力
      industries,
      achievements: achievements.slice(0, 10),
      technologies: technologies.slice(0, 10),
      projects: projects.slice(0, 10),
      news: news.slice(0, 5),
      clients: clients.slice(0, 10),
      specialties,
      certifications,
      awards
    };
    
    log(LogLevel.INFO, 'ウェブサイトから抽出された情報', extractedInfo);
    
    // コンサルティング業務の本質を捉えた事業内容分析
    const enhancedBusinessAreas = await analyzeConsultingBusiness({
      projects,
      achievements,
      services,
      businessDescription,
      technologies,
      specialties,
      clients,
      companyName
    });
    
    // 会社情報の構築
    const companyInfo: CompanyInfo = {
      companyName,
      businessDescription,
      services,
      industries: enhancedBusinessAreas.industries,
      achievements,
      technologies,
      keywords: extractKeywords(document),
      url: normalizedUrl,
      // 追加情報の抽出
      companySize: extractCompanySize(document),
      location: extractLocation(document),
      establishedYear: extractEstablishedYear(document),
      capital: extractCapital(document),
      employees: extractEmployees(document),
      businessAreas: enhancedBusinessAreas.businessAreas,
      specialties: enhancedBusinessAreas.specialties,
      certifications,
      awards,
      clients,
      projects,
      news,
      contactInfo: extractContactInfo(document)
    };

    const result = {
      success: true,
      data: companyInfo
    };

    // 結果をキャッシュに保存（10分間）
    cache.set(cacheKey, result, 10 * 60 * 1000);

    const processingTime = Date.now() - startTime;
    log(LogLevel.INFO, 'ウェブサイト分析完了', { 
      processingTime: `${processingTime}ms`,
      url: normalizedUrl,
      extractedFields: Object.keys(extractedInfo).length,
      cacheSize: cache.size()
    });

    return result;

  } catch (error) {
    const processingTime = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : String(error);
    log(LogLevel.ERROR, 'ウェブサイト分析エラー', { 
      error: errorMessage,
      processingTime: `${processingTime}ms`,
      url: url
    });
    
    // 依存関係がない場合のフォールバック
    if (error instanceof Error && error.message.includes('Cannot resolve module')) {
      return {
        success: false,
        error: '必要な依存関係（jsdom, axios）がインストールされていません。npm install jsdom axios を実行してください。'
      };
    }
    
    // ネットワークエラーの場合
    if (error instanceof Error && (error.message.includes('timeout') || error.message.includes('ECONNREFUSED'))) {
      return {
        success: false,
        error: 'ウェブサイトにアクセスできません。URLが正しいか、サイトが利用可能かご確認ください。'
      };
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// AIキーワード生成
export async function generateKeywords(options: {
  companyInfo: CompanyInfo;
  maxKeywords: number;
}): Promise<KeywordGenerationResult> {
  const startTime = Date.now();
  
  try {
    const { companyInfo, maxKeywords } = options;
    
    // 入力値の検証
    const validation = validateCompanyInfo({ 
      ...companyInfo, 
      maxKeywords 
    });
    
    if (!validation.isValid) {
      log(LogLevel.ERROR, '入力値検証エラー', { errors: validation.errors });
      return {
        success: false,
        error: `入力値に問題があります: ${validation.errors.join(', ')}`
      };
    }
    
    // キャッシュチェック
    const cacheKey = `keywords_${companyInfo.companyName}_${maxKeywords}`;
    const cachedResult = cache.get<KeywordGenerationResult>(cacheKey);
    if (cachedResult) {
      log(LogLevel.INFO, 'キャッシュからキーワード結果を取得', { 
        companyName: companyInfo.companyName,
        maxKeywords 
      });
      return cachedResult;
    }

    log(LogLevel.INFO, 'キーワード生成開始', { 
      companyName: companyInfo.companyName,
      maxKeywords 
    });
    
    // AIにキーワード生成を依頼
    log(LogLevel.INFO, 'AIにキーワード生成を依頼中...');
    const aiKeywords = await generateKeywordsWithAI(companyInfo, maxKeywords);
    log(LogLevel.INFO, 'AIから生成されたキーワード', { 
      count: aiKeywords.length,
      keywords: aiKeywords.slice(0, 10) // 最初の10件のみログ出力
    });

    // 分類データを取得して分析サマリーに含める
    const taxonomy = await getTaxonomyData();
    let taxonomyKeywords: string[] = [];
    let matchedIndustries: string[] = [];
    
    if (taxonomy) {
      const taxonomyResult = extractRelevantKeywordsFromTaxonomy(companyInfo, taxonomy);
      taxonomyKeywords = taxonomyResult.keywords.map(k => k.text);
      matchedIndustries = taxonomyResult.matchedIndustries;
    }

    // 分析サマリーの生成
    const analysisSummary = {
      companyName: companyInfo.companyName,
      businessAreas: companyInfo.businessAreas || companyInfo.industries,
      keyTechnologies: companyInfo.technologies.slice(0, 10),
      mainServices: companyInfo.services.slice(0, 10),
      targetIndustries: companyInfo.industries.slice(0, 10),
      industries: companyInfo.industries,
      achievements: companyInfo.achievements.slice(0, 15),
      specialties: companyInfo.specialties || [],
      certifications: companyInfo.certifications || [],
      awards: companyInfo.awards || [],
      clients: companyInfo.clients || [],
      projects: companyInfo.projects || [],
      companySize: companyInfo.companySize,
      location: companyInfo.location,
      establishedYear: companyInfo.establishedYear,
      capital: companyInfo.capital,
      employees: companyInfo.employees,
      // 分類データから抽出された情報を追加
      relevantKeywords: taxonomyKeywords,
      matchedIndustries: matchedIndustries
    };

    const result = {
      success: true,
      data: {
        keywords: aiKeywords,
        totalKeywords: aiKeywords.length,
        analysisSummary
      }
    };

    // 結果をキャッシュに保存（30分間）
    cache.set(cacheKey, result, 30 * 60 * 1000);

    const processingTime = Date.now() - startTime;
    log(LogLevel.INFO, 'キーワード生成完了', { 
      processingTime: `${processingTime}ms`,
      totalKeywords: aiKeywords.length,
      companyName: companyInfo.companyName,
      cacheSize: cache.size()
    });

    return result;

  } catch (error) {
    const processingTime = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : String(error);
    log(LogLevel.ERROR, 'キーワード生成エラー', { 
      error: errorMessage,
      processingTime: `${processingTime}ms`,
      companyName: options?.companyInfo?.companyName
    });
    
    // OpenAI APIエラーの詳細処理
    if (error instanceof Error && error.message.includes('OpenAI API error')) {
      return {
        success: false,
        error: 'AIキーワード生成サービスに一時的な問題が発生しています。しばらく時間をおいて再度お試しください。'
      };
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// URL正規化
function normalizeUrl(url: string): string {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return `https://${url}`;
  }
  return url;
}

// 会社名抽出
function extractCompanyName(document: Document): string {
  // タイトルタグから抽出
  const title = document.querySelector('title')?.textContent || '';
  
  // h1タグから抽出
  const h1 = document.querySelector('h1')?.textContent || '';
  
  // メタタグから抽出
  const metaTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
  
  // 最も適切な会社名を選択
  const candidates = [title, h1, metaTitle].filter(name => name && name.length > 0);
  
  if (candidates.length === 0) return '会社名不明';
  
  // 最も短く、適切な名前を選択
  return candidates.reduce((shortest, current) => 
    current.length < shortest.length ? current : shortest
  ).trim();
}

// 事業内容抽出（コンサルティング業務に特化）
function extractBusinessDescription(document: Document): string {
  // コンサルティング業務に関連するセレクターを優先
  const consultingSelectors = [
    // メタ情報
    'meta[name="description"]',
    'meta[property="og:description"]',
    
    // 会社概要・事業内容関連
    '.company-description',
    '.about-us',
    '.business-description',
    '.company-overview',
    '.corporate-profile',
    'section[class*="about"]',
    'section[class*="company"]',
    'section[class*="business"]',
    'div[class*="description"]',
    'div[class*="overview"]',
    
    // コンサルティング業務関連
    '.consulting-services',
    '.advisory-services',
    '.business-solutions',
    '[class*="consulting"]',
    '[class*="advisory"]',
    '[class*="solution"]',
    
    // 見出し
    'h1', 'h2', 'h3'
  ];

  // コンサルティング業務を示すキーワード
  const consultingKeywords = [
    'コンサルティング', 'コンサル', 'アドバイザリー', 'アドバイザー',
    '戦略', '経営', '業務改善', '企画', '計画', '策定', '調査',
    '分析', '診断', '評価', '提案', '支援', 'サポート', '研修',
    '教育', '育成', '人材', '組織', '運営', '管理', '最適化',
    '効率化', 'デジタル化', 'DX', 'システム化', 'IT化', '情報化',
    'データ活用', 'AI活用', 'プロジェクト', '実績', '事例',
    'ソリューション', 'サービス', '業務', '事業', '分野', '業界'
  ];

  for (const selector of consultingSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = element.textContent || element.getAttribute('content') || '';
      if (text.length > 50 && text.length < 1000) {
        // コンサルティング業務に関連するキーワードが含まれているかチェック
        const isConsultingRelated = consultingKeywords.some(keyword => 
          text.includes(keyword)
        );
        
        if (isConsultingRelated) {
          console.log(`Business description found with selector ${selector}:`, text.substring(0, 100) + '...');
        return text.trim();
        }
      }
    }
  }

  // フォールバック: コンサルティング関連の段落を探す
  const paragraphs = Array.from(document.querySelectorAll('p'));
  for (const p of paragraphs) {
    const text = p.textContent?.trim() || '';
    if (text.length > 50 && text.length < 1000) {
      const isConsultingRelated = consultingKeywords.some(keyword => 
        text.includes(keyword)
      );
      
      if (isConsultingRelated) {
        console.log('Business description fallback (consulting-related):', text.substring(0, 100) + '...');
        return text;
      }
    }
  }

  console.log('No consulting business description found');
  return '';
}

// コンサルティング業務内容抽出（実績・プロジェクトを実現するサービス）
function extractServices(document: Document): string[] {
  const services: string[] = [];
  
  // コンサルティング業務に関連するセレクター
  const consultingSelectors = [
    // 業務内容・サービス関連
    '.service', '.services', '.business-area', '.work-area', '.solution',
    '[class*="service"]', '[class*="business"]', '[class*="solution"]',
    '[class*="consulting"]', '[class*="advisory"]',
    
    // 実績・プロジェクト関連
    '.project', '.projects', '.case-study', '.case-studies', '.achievement',
    '[class*="project"]', '[class*="case"]', '[class*="achievement"]',
    '[class*="portfolio"]', '[class*="experience"]',
    
    // 専門分野・業界関連
    '.expertise', '.specialty', '.industry', '.sector',
    '[class*="expertise"]', '[class*="specialty"]', '[class*="industry"]',
    
    // 見出し
    'h2', 'h3', 'h4'
  ];

  // 除外する不適切なキーワード
  const excludeKeywords = [
    'お問い合わせ', 'contact', 'topics', '技術レポート', 'レポート',
    'ニュース', 'news', 'イベント', 'event', '採用', 'recruit',
    'サイトマップ', 'プライバシー', 'privacy', 'cookie',
    '利用規約', 'terms', 'フッター', 'ヘッダー', 'メニュー',
    'ログイン', 'login', 'サインアップ', 'signup', '検索',
    '会社概要', '概要', 'about', 'アクセス', 'access',
    'ホーム', 'home', 'トップ', 'top', 'メイン', 'main',
    'ダウンロード', 'download', '資料請求', '資料ダウンロード',
    'お知らせ', 'announcement', '更新情報', 'update'
  ];

  // コンサルティング業務を示すキーワード
  const consultingKeywords = [
    'コンサルティング', 'コンサル', 'アドバイザリー', 'アドバイザー',
    '戦略', '経営', '業務改善', '企画', '計画', '策定', '調査',
    '分析', '診断', '評価', '提案', '支援', 'サポート', '研修',
    '教育', '育成', '人材', '組織', '運営', '管理', '最適化',
    '効率化', 'デジタル化', 'DX', 'システム化', 'IT化', '情報化',
    'データ活用', 'AI活用', 'プロジェクト', '実績', '事例',
    'ソリューション', 'サービス', '業務', '事業', '分野', '業界'
  ];

  consultingSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      const text = element.textContent?.trim();
      if (text && text.length > 5 && text.length < 200) {
        // 不適切なキーワードを除外
        const isExcluded = excludeKeywords.some(keyword => 
          text.toLowerCase().includes(keyword.toLowerCase())
        );
        
        // コンサルティング業務に関連するキーワードが含まれているかチェック
        const isConsultingRelated = consultingKeywords.some(keyword => 
          text.includes(keyword)
        );
        
        if (!isExcluded && isConsultingRelated) {
        services.push(text);
        }
      }
    });
  });

  // 重複を削除し、上位20件を返す
  const uniqueServices = Array.from(new Set(services)).slice(0, 20);
  console.log('Extracted consulting services:', uniqueServices);
  return uniqueServices;
}

// 業界抽出
function extractIndustries(document: Document): string[] {
  const industries: string[] = [];
  
  const industryKeywords = [
    '建設', 'IT', 'システム', 'ソフトウェア', 'ハードウェア', '通信', '電気', '機械',
    '化学', '食品', '医療', '福祉', '教育', '金融', '保険', '不動産', '運輸', '物流',
    '製造', '加工', '販売', 'サービス', 'コンサルティング', '設計', '施工', '保守',
    'メンテナンス', 'リニューアル', '改修', '新築', '開発', '研究', '調査', '分析'
  ];

  const text = document.body.textContent || '';
  
  industryKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      industries.push(keyword);
    }
  });

  return Array.from(new Set(industries));
}

// 実績抽出
// 実績・受賞歴抽出（実際のコンサルティング業務の実績・受賞歴）
function extractAchievements(document: Document): string[] {
  const achievements: string[] = [];
  
  // 実績・受賞歴に関連するセレクター
  const achievementSelectors = [
    // 実績・受賞歴関連
    '.achievement', '.achievements', '.award', '.awards', '.recognition',
    '.honor', '.success', '.milestone', '.case-study', '.case-studies',
    '[class*="achievement"]', '[class*="award"]', '[class*="success"]',
    '[class*="milestone"]', '[class*="case"]', '[class*="recognition"]',
    
    // プロジェクト・事例関連
    '.project', '.projects', '.portfolio', '.work-history', '.experience',
    '[class*="project"]', '[class*="portfolio"]', '[class*="experience"]',
    
    // 見出し
    'h2', 'h3', 'h4'
  ];

  // 除外するキーワード（登録番号や無意味な内容）
  const excludeKeywords = [
    // 登録番号・ID関連
    '登録', '登録番号', 'ID', 'No.', 'No:', '番号', 'コード', 'code',
    'registration', 'number', 'id', 'no', 'code',
    
    // 無意味な内容
    'お問い合わせ', 'contact', 'topics', 'ニュース', 'news',
    'イベント', 'event', '採用', 'recruit', 'サイトマップ',
    'プライバシー', 'privacy', '利用規約', 'terms',
    'ホーム', 'home', 'トップ', 'top', 'メイン', 'main',
    'ダウンロード', 'download', '資料請求', 'お知らせ',
    'announcement', '更新情報', 'update'
  ];

  // 実績・受賞歴を示すキーワード
  const achievementKeywords = [
    // 実績・受賞
    '実績', '受賞', '表彰', '認定', '認証', '資格', '成功',
    'achievement', 'award', 'recognition', 'success', 'honor',
    
    // コンサルティング業務関連
    'コンサルティング', 'コンサル', 'アドバイザリー', '戦略', '経営',
    '業務改善', '企画', '計画', '調査', '分析', '診断', '評価',
    '提案', '支援', 'サポート', '研修', '教育', '育成',
    'プロジェクト', '事例', 'ケース', 'ソリューション',
    
    // 業界・分野
    'IT', 'デジタル', 'システム', '情報', 'データ', 'AI',
    '人材', '組織', '人事', '財務', '会計', '法務',
    'マーケティング', '環境', '防災', '福祉', '医療', '教育',
    'DX', 'デジタル化', '最適化', '効率化'
  ];

  achievementSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      const text = element.textContent?.trim();
      if (text && text.length > 10 && text.length < 500) {
        // 除外キーワードをチェック
        const isExcluded = excludeKeywords.some(keyword => 
          text.toLowerCase().includes(keyword.toLowerCase())
        );
        
        // 実績・受賞歴を示すキーワードが含まれているかチェック
        const isAchievementRelated = achievementKeywords.some(keyword => 
          text.includes(keyword)
        );
        
        if (!isExcluded && isAchievementRelated) {
        achievements.push(text);
        }
      }
    });
  });

  const uniqueAchievements = Array.from(new Set(achievements)).slice(0, 15);
  console.log('Extracted consulting achievements/awards:', uniqueAchievements);
  return uniqueAchievements;
}

// 技術抽出
function extractTechnologies(document: Document): string[] {
  const technologies: string[] = [];
  
  const techKeywords = [
    'AI', '人工知能', '機械学習', '深層学習', 'Python', 'Java', 'JavaScript', 'React',
    'Vue', 'Angular', 'Node.js', 'PHP', 'Ruby', 'Go', 'Rust', 'C++', 'C#', 'Swift',
    'Kotlin', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'クラウド', 'データベース',
    'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'API', 'REST', 'GraphQL',
    'マイクロサービス', 'DevOps', 'CI/CD', 'Git', 'Linux', 'Windows', 'macOS',
    'Google', '検索', '検索エンジン', '検索技術', 'アルゴリズム', 'データ分析',
    'ビッグデータ', 'マシンラーニング', '自然言語処理', '画像認識'
  ];

  const text = document.body.textContent || '';
  
  techKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      technologies.push(keyword);
    }
  });

  const uniqueTechnologies = Array.from(new Set(technologies));
  console.log('Extracted technologies:', uniqueTechnologies);
  return uniqueTechnologies;
}

// キーワード抽出
function extractKeywords(document: Document): string[] {
  const keywords: string[] = [];
  
  // メタキーワードから抽出
  const metaKeywords = document.querySelector('meta[name="keywords"]')?.getAttribute('content');
  if (metaKeywords) {
    keywords.push(...metaKeywords.split(',').map(k => k.trim()));
  }

  // 見出しタグから抽出
  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  headings.forEach(heading => {
    const text = heading.textContent?.trim();
    if (text && text.length > 2 && text.length < 50) {
      keywords.push(text);
    }
  });

  return Array.from(new Set(keywords)).slice(0, 30);
}

// 会社名からキーワード生成
function generateKeywordsFromCompanyName(companyName: string): KeywordSuggestion[] {
  if (!companyName) return [];
  
  const keywords: KeywordSuggestion[] = [];
  
  // 会社名から重要なキーワードを抽出（自社名は除外）
  const companyKeywords = [
    'コンサルティング', 'コンサル', 'アドバイザリー', 'アドバイザー', 'ソリューション', 'サービス',
    'システム', 'IT', 'デジタル', 'DX', 'AI', 'データ', '分析', 'ビッグデータ',
    '戦略', '経営', '業務改善', '効率化', '最適化', '変革', 'デジタル化',
    '企画', '計画', '調査', '研究', '開発', '構築', '導入', '設計',
    '運用', '保守', '管理', '支援', '研修', '教育', '育成', '人材',
    '組織', '人事', '財務', '会計', '法務', 'マーケティング', 'PR',
    '環境', 'SDGs', 'ESG', '防災', '福祉', '医療', '健康', '介護',
    '教育', '文化', 'スポーツ', '観光', '農業', '林業', '水産業'
  ];
  
  companyKeywords.forEach(keyword => {
    if (companyName.includes(keyword) && getCharacterLength(keyword) <= 16) {
      keywords.push({
        text: keyword,
        category: 'company',
        priority: 2,
        confidence: 0.6,
        source: 'company_name',
        reasoning: `会社名から抽出: ${keyword}`
      });
    }
  });

  return keywords;
}

// 事業内容からキーワード生成
function generateKeywordsFromBusinessDescription(description: string): KeywordSuggestion[] {
  if (!description) {
    console.log('事業内容が空です');
    return [];
  }
  
  console.log('事業内容:', description);
  const keywords: KeywordSuggestion[] = [];
  
  // 事業内容から重要な単語を抽出
  const words = description.split(/[\s、。！？\n\r]+/).filter(word => 
    word.length > 1 && 
    word.length < 30 && 
    !word.match(/^[0-9]+$/) && // 数字のみは除外
    !word.match(/^[a-zA-Z]+$/) && // 英字のみは除外
    !word.includes('http') && // URLは除外
    !word.includes('@') && // メールアドレスは除外
    !word.includes('www') && // ウェブサイトは除外
    !word.includes('株式会社') && // 会社名は除外
    !word.includes('有限会社') && // 会社名は除外
    !word.includes('合同会社') && // 会社名は除外
    !word.includes('合資会社') && // 会社名は除外
    !word.includes('合名会社') // 会社名は除外
  );

  console.log('抽出された単語:', words);

  words.forEach(word => {
    if (isWithinLengthLimit(word)) {
      keywords.push({
        text: word,
        category: 'business',
        priority: 6,
        confidence: 0.8,
        source: '事業内容',
        reasoning: `事業内容から抽出: ${word}`
      });
    }
  });

  console.log('事業内容から生成されたキーワード:', keywords.length, keywords);
  return keywords;
}

// サービスからキーワード生成
function generateKeywordsFromServices(services: string[]): KeywordSuggestion[] {
  console.log('サービス一覧:', services);
  const keywords: KeywordSuggestion[] = [];
  
  services.forEach(service => {
    console.log('処理中のサービス:', service);
    // サービス内容から重要な単語を抽出
    const words = service.split(/[\s、。！？\n\r]+/).filter(word => 
      word.length > 1 && 
      word.length < 30 && 
      !word.match(/^[0-9]+$/) && // 数字のみは除外
      !word.match(/^[a-zA-Z]+$/) && // 英字のみは除外
      !word.includes('http') && // URLは除外
      !word.includes('@') && // メールアドレスは除外
      !word.includes('www') && // ウェブサイトは除外
      !word.includes('株式会社') && // 会社名は除外
      !word.includes('有限会社') && // 会社名は除外
      !word.includes('合同会社') && // 会社名は除外
      !word.includes('合資会社') && // 会社名は除外
      !word.includes('合名会社') // 会社名は除外
    );

    console.log('サービスから抽出された単語:', words);

    words.forEach(word => {
      if (isWithinLengthLimit(word)) {
      keywords.push({
          text: word,
        category: 'service',
          priority: 7,
          confidence: 0.9,
          source: 'サービス',
          reasoning: `サービスから抽出: ${word}`
        });
      }
    });
  });

  console.log('サービスから生成されたキーワード:', keywords.length, keywords);
  return keywords;
}

// 業界からキーワード生成
function generateKeywordsFromIndustries(industries: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  industries.forEach(industry => {
    // 業界名から重要な単語を抽出
    const words = industry.split(/[\s、。！？\n\r]+/).filter(word => 
      word.length > 1 && 
      word.length < 20 && 
      !word.match(/^[0-9]+$/) && // 数字のみは除外
      !word.match(/^[a-zA-Z]+$/) && // 英字のみは除外
      !word.includes('http') && // URLは除外
      !word.includes('@') && // メールアドレスは除外
      !word.includes('www') // ウェブサイトは除外
    );

    words.forEach(word => {
      if (isWithinLengthLimit(word)) {
    keywords.push({
          text: word,
      category: 'industry',
          priority: 5,
          confidence: 0.8,
          source: '業界',
          reasoning: `業界から抽出: ${word}`
        });
      }
    });
  });

  return keywords;
}

// 実績からキーワード生成
function generateKeywordsFromAchievements(achievements: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  achievements.forEach(achievement => {
    // 実績から重要なキーワードを抽出
    const words = achievement.split(/[\s、。！？\n\r]+/).filter(word => 
      word.length > 1 && 
      word.length < 20 && 
      !word.match(/^[0-9]+$/) && // 数字のみは除外
      !word.match(/^[a-zA-Z]+$/) && // 英字のみは除外
      !word.includes('http') && // URLは除外
      !word.includes('@') && // メールアドレスは除外
      !word.includes('www') // ウェブサイトは除外
    );

    words.forEach(word => {
      if (isWithinLengthLimit(word)) {
        keywords.push({
          text: word,
          category: 'achievement',
          priority: 6,
          confidence: 0.8,
          source: '実績',
          reasoning: `実績から抽出: ${word}`
        });
      }
    });
  });

  return keywords;
}

// 技術からキーワード生成
function generateKeywordsFromTechnologies(technologies: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  technologies.forEach(tech => {
    // 技術名から重要な単語を抽出
    const words = tech.split(/[\s、。！？\n\r]+/).filter(word => 
      word.length > 1 && 
      word.length < 20 && 
      !word.match(/^[0-9]+$/) && // 数字のみは除外
      !word.match(/^[a-zA-Z]+$/) && // 英字のみは除外
      !word.includes('http') && // URLは除外
      !word.includes('@') && // メールアドレスは除外
      !word.includes('www') // ウェブサイトは除外
    );

    words.forEach(word => {
      if (isWithinLengthLimit(word)) {
    keywords.push({
          text: word,
      category: 'technology',
          priority: 6,
          confidence: 0.9,
          source: '技術',
          reasoning: `技術から抽出: ${word}`
        });
      }
    });
  });

  return keywords;
}

// 認証・資格からキーワード生成
function generateKeywordsFromCertifications(certifications: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  certifications.forEach(cert => {
    if (getCharacterLength(cert) > 1 && isWithinLengthLimit(cert)) {
      keywords.push({
        text: cert,
        category: 'certification',
      priority: 4,
        confidence: 0.8,
        source: 'certification',
        reasoning: '認証・資格情報から抽出'
      });
    }
  });
  
  return keywords;
}

// 受賞歴からキーワード生成
function generateKeywordsFromAwards(awards: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  awards.forEach(award => {
    if (award.length > 5 && award.length < 200) {
      // 受賞歴から重要なキーワードを抽出
      const words = award.split(/[\s、。！？]+/);
      words.forEach(word => {
        if (getCharacterLength(word) > 1 && isWithinLengthLimit(word)) {
          keywords.push({
            text: word,
            category: 'award',
            priority: 3,
            confidence: 0.6,
            source: 'award',
            reasoning: '受賞歴から抽出'
          });
        }
      });
    }
  });
  
  return keywords;
}

// クライアントからキーワード生成
function generateKeywordsFromClients(clients: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  clients.forEach(client => {
    if (getCharacterLength(client) > 1 && isWithinLengthLimit(client)) {
      keywords.push({
        text: client,
        category: 'client',
        priority: 3,
        confidence: 0.7,
        source: 'client',
        reasoning: '主要クライアント情報から抽出'
      });
    }
  });
  
  return keywords;
}

// プロジェクトからキーワード生成
function generateKeywordsFromProjects(projects: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  projects.forEach(project => {
    if (project.length > 10 && project.length < 200) {
      // プロジェクトから重要なキーワードを抽出
      const words = project.split(/[\s、。！？]+/);
      words.forEach(word => {
        if (getCharacterLength(word) > 1 && isWithinLengthLimit(word)) {
          keywords.push({
            text: word,
            category: 'project',
            priority: 4,
            confidence: 0.7,
            source: 'project',
            reasoning: 'プロジェクト実績から抽出'
          });
        }
      });
    }
  });
  
  return keywords;
}

// ニュースからキーワード生成
function generateKeywordsFromNews(news: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  news.forEach(item => {
    if (item.length > 10 && item.length < 200) {
      // ニュースから重要なキーワードを抽出
      const words = item.split(/[\s、。！？]+/);
      words.forEach(word => {
        if (getCharacterLength(word) > 1 && isWithinLengthLimit(word)) {
          keywords.push({
            text: word,
            category: 'news',
            priority: 2,
            confidence: 0.5,
            source: 'news',
            reasoning: 'ニュース・お知らせから抽出'
          });
        }
      });
    }
  });
  
  return keywords;
}

// 専門分野からキーワード生成
function generateKeywordsFromSpecialties(specialties: string[]): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  
  specialties.forEach(specialty => {
    // 専門分野から重要な単語を抽出
    const words = specialty.split(/[\s、。！？\n\r]+/).filter(word => 
      word.length > 1 && 
      word.length < 20 && 
      !word.match(/^[0-9]+$/) && // 数字のみは除外
      !word.match(/^[a-zA-Z]+$/) && // 英字のみは除外
      !word.includes('http') && // URLは除外
      !word.includes('@') && // メールアドレスは除外
      !word.includes('www') // ウェブサイトは除外
    );

    words.forEach(word => {
      if (isWithinLengthLimit(word)) {
        keywords.push({
          text: word,
          category: 'specialty',
          priority: 8,
          confidence: 0.9,
          source: '専門分野',
          reasoning: `専門分野から抽出: ${word}`
        });
      }
    });
  });

  return keywords;
}

// 一般的な入札関連キーワード
function generateGeneralBiddingKeywords(): KeywordSuggestion[] {
  return [
    { text: 'システム開発', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'ソフトウェア開発', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'Web開発', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'アプリ開発', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'システム構築', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'システム運用', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: '保守・運用', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'システム保守', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'インフラ構築', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'ネットワーク構築', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'データベース設計', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'システム設計', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: '要件定義', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'プロジェクト管理', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: '品質管理', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'テスト', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'デバッグ', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'リリース', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'デプロイ', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: '監視', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'ログ分析', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' },
    { text: 'パフォーマンス改善', category: 'service', priority: 3, confidence: 0.6, source: 'general', reasoning: '一般的な入札関連キーワード' }
  ];
}

// 会社規模抽出
function extractCompanySize(document: Document): string {
  const sizeKeywords = ['従業員数', '社員数', 'スタッフ数', '人員', '規模'];
  const text = document.body.textContent || '';
  
  for (const keyword of sizeKeywords) {
    const regex = new RegExp(`${keyword}[：:]([^\\n\\r]{1,50})`, 'i');
    const match = text.match(regex);
    if (match) {
      return match[1].trim();
    }
  }
  
  return '';
}

// 所在地抽出
function extractLocation(document: Document): string {
  const locationSelectors = [
    'meta[name="geo.region"]',
    'meta[name="geo.placename"]',
    '.address',
    '.location',
    '[class*="address"]',
    '[class*="location"]'
  ];
  
  for (const selector of locationSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = element.textContent || element.getAttribute('content') || '';
      if (text.length > 5 && text.length < 100) {
        return text.trim();
      }
    }
  }
  
  return '';
}

// 設立年抽出
function extractEstablishedYear(document: Document): string {
  const yearKeywords = ['設立', '創業', '創立', '設立年', '創業年'];
  const text = document.body.textContent || '';
  
  for (const keyword of yearKeywords) {
    const regex = new RegExp(`${keyword}[：:](\\d{4})年?`, 'i');
    const match = text.match(regex);
    if (match) {
      return match[1];
    }
  }
  
  return '';
}

// 資本金抽出
function extractCapital(document: Document): string {
  const capitalKeywords = ['資本金', '資本', '出資金'];
  const text = document.body.textContent || '';
  
  for (const keyword of capitalKeywords) {
    const regex = new RegExp(`${keyword}[：:]([^\\n\\r]{1,50})`, 'i');
    const match = text.match(regex);
    if (match) {
      return match[1].trim();
    }
  }
  
  return '';
}

// 従業員数抽出
function extractEmployees(document: Document): string {
  const employeeKeywords = ['従業員数', '社員数', 'スタッフ数', '人員'];
  const text = document.body.textContent || '';
  
  for (const keyword of employeeKeywords) {
    const regex = new RegExp(`${keyword}[：:]([^\\n\\r]{1,50})`, 'i');
    const match = text.match(regex);
    if (match) {
      return match[1].trim();
    }
  }
  
  return '';
}

// 事業領域抽出
function extractBusinessAreas(document: Document): string[] {
  const areas: string[] = [];
  
  const areaSelectors = [
    '.business-area',
    '.work-area',
    '.service-area',
    '[class*="business"]',
    '[class*="work"]',
    '[class*="service"]'
  ];
  
  areaSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      const text = element.textContent?.trim();
      if (text && text.length > 5 && text.length < 100) {
        areas.push(text);
      }
    });
  });
  
  return Array.from(new Set(areas)).slice(0, 15);
}

// 専門分野抽出
function extractSpecialties(document: Document): string[] {
  const specialties: string[] = [];
  
  const specialtyKeywords = [
    '専門', '特化', '得意', '強み', '特徴', '専門分野', '得意分野',
    'specialty', 'expertise', 'strength', 'feature'
  ];
  
  const text = document.body.textContent || '';
  
  specialtyKeywords.forEach(keyword => {
    const regex = new RegExp(`${keyword}[：:]([^\\n\\r]{1,100})`, 'gi');
    const matches = text.match(regex);
    if (matches) {
      matches.forEach(match => {
        const content = match.replace(new RegExp(keyword + '[：:]', 'gi'), '').trim();
        if (content.length > 2 && content.length < 50) {
          specialties.push(content);
        }
      });
    }
  });
  
  return Array.from(new Set(specialties)).slice(0, 20);
}

// 認証・資格抽出
function extractCertifications(document: Document): string[] {
  const certifications: string[] = [];
  
  const certKeywords = [
    'ISO', 'JIS', '認証', '資格', 'ライセンス', '認定', '登録',
    'certification', 'license', 'accreditation'
  ];
  
  const text = document.body.textContent || '';
  
  certKeywords.forEach(keyword => {
    const regex = new RegExp(`(${keyword}[^\\n\\r]{0,50})`, 'gi');
    const matches = text.match(regex);
    if (matches) {
      matches.forEach(match => {
        const content = match.trim();
        if (content.length > 3 && content.length < 100) {
          certifications.push(content);
        }
      });
    }
  });
  
  return Array.from(new Set(certifications)).slice(0, 15);
}

// 受賞歴抽出
// 受賞歴抽出（実際のコンサルティング業務の受賞歴）
function extractAwards(document: Document): string[] {
  const awards: string[] = [];
  
  // 受賞歴に関連するセレクター（認証・資格は除外）
  const awardSelectors = [
    '.award', '.awards', '.achievement', '.achievements', '.recognition',
    '.honor', '.success', '.milestone',
    '[class*="award"]', '[class*="achievement"]', '[class*="recognition"]',
    '[class*="honor"]', '[class*="success"]', '[class*="milestone"]',
    'h2', 'h3', 'h4'
  ];

  // 除外するキーワード（登録番号、認証・資格、無意味な内容）
  const excludeKeywords = [
    // 登録番号・ID関連
    '登録', '登録番号', 'ID', 'No.', 'No:', '番号', 'コード', 'code',
    'registration', 'number', 'id', 'no', 'code',
    
    // 認証・資格関連（受賞歴ではない）
    '認証', '資格', 'ライセンス', '認定', 'ISO', 'JIS', 'certification',
    'license', 'accreditation', 'qualification',
    
    // 無意味な内容
    'お問い合わせ', 'contact', 'topics', 'ニュース', 'news',
    'イベント', 'event', '採用', 'recruit', 'サイトマップ',
    'プライバシー', 'privacy', '利用規約', 'terms',
    'ホーム', 'home', 'トップ', 'top', 'メイン', 'main',
    'ダウンロード', 'download', '資料請求', 'お知らせ',
    'announcement', '更新情報', 'update'
  ];

  // 受賞歴を示すキーワード（認証・資格は除外）
  const awardKeywords = [
    // 受賞・表彰
    '受賞', '表彰', '成功', '優秀',
    'award', 'recognition', 'honor', 'success', 'excellence',
    'achievement',
    
    // コンサルティング業務関連
    'コンサルティング', 'コンサル', 'アドバイザリー', '戦略', '経営',
    '業務改善', '企画', '計画', '調査', '分析', '診断', '評価',
    '提案', '支援', 'サポート', '研修', '教育', '育成',
    'プロジェクト', '事例', 'ケース', 'ソリューション',
    
    // 業界・分野
    'IT', 'デジタル', 'システム', '情報', 'データ', 'AI',
    '人材', '組織', '人事', '財務', '会計', '法務',
    'マーケティング', '環境', '防災', '福祉', '医療', '教育',
    'DX', 'デジタル化', '最適化', '効率化'
  ];
  
  awardSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      const text = element.textContent?.trim();
      if (text && text.length > 5 && text.length < 500) {
        // 除外キーワードをチェック
        const isExcluded = excludeKeywords.some(keyword => 
          text.toLowerCase().includes(keyword.toLowerCase())
        );
        
        // 受賞歴を示すキーワードが含まれているかチェック
        const isAwardRelated = awardKeywords.some(keyword => 
          text.includes(keyword)
        );
        
        if (!isExcluded && isAwardRelated) {
          awards.push(text);
        }
      }
    });
  });

  const uniqueAwards = Array.from(new Set(awards)).slice(0, 10);
  console.log('Extracted consulting awards/recognition:', uniqueAwards);
  return uniqueAwards;
}

// 主要クライアント抽出
function extractClients(document: Document): string[] {
  const clients: string[] = [];
  
  const clientSelectors = [
    '.client',
    '.customer',
    '.partner',
    '[class*="client"]',
    '[class*="customer"]',
    '[class*="partner"]'
  ];
  
  clientSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      const text = element.textContent?.trim();
      if (text && text.length > 2 && text.length < 100) {
        clients.push(text);
      }
    });
  });
  
  return Array.from(new Set(clients)).slice(0, 20);
}

// プロジェクト抽出
function extractProjects(document: Document): string[] {
  const projects: string[] = [];
  
  const projectSelectors = [
    '.project',
    '.case-study',
    '.portfolio',
    '.work',
    '[class*="project"]',
    '[class*="case"]',
    '[class*="portfolio"]'
  ];
  
  projectSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      const text = element.textContent?.trim();
      if (text && text.length > 10 && text.length < 200) {
        projects.push(text);
      }
    });
  });
  
  return Array.from(new Set(projects)).slice(0, 15);
}

// ニュース・お知らせ抽出
function extractNews(document: Document): string[] {
  const news: string[] = [];
  
  const newsSelectors = [
    '.news',
    '.announcement',
    '.press-release',
    '[class*="news"]',
    '[class*="announcement"]',
    '[class*="press"]'
  ];
  
  newsSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      const text = element.textContent?.trim();
      if (text && text.length > 10 && text.length < 200) {
        news.push(text);
      }
    });
  });
  
  return Array.from(new Set(news)).slice(0, 10);
}

// プロジェクト、実績、業務内容から事業内容を分析
async function analyzeBusinessAreasFromContent(content: {
  projects: string[];
  achievements: string[];
  services: string[];
  businessDescription: string;
  technologies: string[];
  specialties: string[];
  clients: string[];
}): Promise<{
  industries: string[];
  businessAreas: string[];
  specialties: string[];
}> {
  try {
    // すべてのテキストを結合
    const allText = [
      ...content.projects,
      ...content.achievements,
      ...content.services,
      content.businessDescription,
      ...content.technologies,
      ...content.specialties,
      ...content.clients
    ].join(' ');

    // データベースの分類データを取得して参考にする
    const taxonomyData = await getTaxonomyData();
    const taxonomyContext = taxonomyData ? 
      `\n\n参考となる分類データ:\n${JSON.stringify(taxonomyData, null, 2)}` : '';

    // GPT-4を使用して事業内容を分析
    const analysisPrompt = `
以下の会社の情報から、正確な事業内容、業界、専門分野を分析してください。

プロジェクト実績: ${content.projects.join(', ')}
主要実績: ${content.achievements.join(', ')}
サービス: ${content.services.join(', ')}
事業説明: ${content.businessDescription}
技術: ${content.technologies.join(', ')}
専門分野: ${content.specialties.join(', ')}
クライアント: ${content.clients.join(', ')}${taxonomyContext}

以下の形式でJSONで回答してください：
{
  "industries": ["業界1", "業界2", "業界3"],
  "businessAreas": ["事業領域1", "事業領域2", "事業領域3"],
  "specialties": ["専門分野1", "専門分野2", "専門分野3"]
}

注意：
- 実際の内容に基づいて正確に分析してください
- 推測ではなく、提供された情報から確実に判断できるもののみを含めてください
- 参考となる分類データがある場合は、それに基づいて分析してください
- 各配列は最大5項目まで
- 日本語で回答してください
`;

    // OpenAI APIキーのチェック
    if (!process.env.OPENAI_API_KEY) {
      console.log('OpenAI API key not found, using fallback analysis');
      return fallbackBusinessAnalysis(content);
    }

    // OpenAI APIを使用（GPT-4）
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview', // GPT-4を使用（GPT-5は未リリース）
        messages: [
          {
            role: 'system',
            content: 'あなたは企業の事業内容を正確に分析する専門家です。提供された情報から、実際の事業内容、業界、専門分野を客観的に分析してください。分析したら全国の入札案件情報を企業が検索するための必要十分なキーワードを提案してください。キーワードは意味のある単語にしてください。必要十分な数２００件を超えないようになるべく多く提案してください。'
          },
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      console.log(`OpenAI API error: ${response.status}, using fallback analysis`);
      return fallbackBusinessAnalysis(content);
    }

    const data = await response.json();
    const analysisResult = JSON.parse(data.choices[0].message.content);

    return {
      industries: analysisResult.industries || [],
      businessAreas: analysisResult.businessAreas || [],
      specialties: analysisResult.specialties || []
    };

  } catch (error) {
    console.error('Business analysis error:', error);
    
    // フォールバック: キーワードベースの分析
    return fallbackBusinessAnalysis(content);
  }
}


// コンサルティング業務の本質を捉えた事業内容分析
async function analyzeConsultingBusiness(content: {
  projects: string[];
  achievements: string[];
  services: string[];
  businessDescription: string;
  technologies: string[];
  specialties: string[];
  clients: string[];
  companyName: string;
}): Promise<{
  industries: string[];
  businessAreas: string[];
  specialties: string[];
}> {
  const allText = [
    ...(content.projects || []),
    ...(content.achievements || []),
    ...(content.services || []),
    content.businessDescription || '',
    ...(content.technologies || []),
    ...(content.specialties || []),
    ...(content.clients || []),
    content.companyName || ''
  ].filter(text => text && typeof text === 'string').join(' ').toLowerCase();

  console.log('=== コンサルティング業務分析 ===');
  console.log('分析対象テキスト:', allText.substring(0, 300) + '...');

  // コンサルティング業務の特徴を分析
  const consultingKeywords = [
    'コンサルティング', 'コンサル', 'アドバイザリー', 'アドバイザー', '戦略', '経営', '業務改善',
    '企画', '計画', '策定', '調査', '分析', '診断', '評価', '提案', '支援', 'サポート',
    '研修', '教育', '育成', '人材', '組織', '運営', '管理', '最適化', '効率化',
    'デジタル化', 'DX', 'システム化', 'IT化', '情報化', 'データ活用', 'AI活用'
  ];

  const governmentKeywords = [
    '自治体', '地方自治体', '市役所', '区役所', '町役場', '村役場', '都道府県', '市区町村',
    '行政', '公共', '公的', '官公庁', '政府', '国', '省庁', '庁', '局', '部', '課',
    '住民', '市民', '町民', '村民', '県民', 'サービス', '行政サービス', '公共サービス'
  ];

  const businessDomainKeywords = {
    'IT・デジタル化': ['IT', 'デジタル', 'システム', 'ソフトウェア', 'アプリ', 'web', 'データ', 'AI', '人工知能', 'クラウド', 'DX'],
    '人材・組織': ['人材', '組織', '人事', '研修', '教育', '育成', '採用', '評価', '制度', '体制'],
    '経営・戦略': ['経営', '戦略', '計画', '企画', '方針', '目標', 'KPI', 'ROI', '効率化', '最適化'],
    '業務改善': ['業務改善', 'プロセス', 'ワークフロー', '効率化', '標準化', '自動化', 'BPR', '改善'],
    '財務・会計': ['財務', '会計', '予算', '決算', '資金', 'コスト', '収益', '支出', '管理'],
    '法務・コンプライアンス': ['法務', 'コンプライアンス', '法令', '規制', 'リスク', '監査', 'チェック'],
    'マーケティング・PR': ['マーケティング', 'PR', '広報', '宣伝', 'ブランディング', 'イメージ', '認知度'],
    '環境・SDGs': ['環境', 'SDGs', '持続可能性', 'ESG', 'カーボンニュートラル', '再生可能エネルギー'],
    '防災・危機管理': ['防災', '危機管理', 'BCP', '災害', '安全', 'セキュリティ', 'リスク管理'],
    '福祉・医療': ['福祉', '医療', '健康', '介護', '高齢者', '障害者', '子育て', '支援'],
    '教育・文化': ['教育', '文化', 'スポーツ', '生涯学習', '学校', '図書館', '博物館', '文化施設'],
    '都市計画・インフラ': ['都市計画', 'インフラ', '道路', '橋', '上下水道', '電気', 'ガス', '通信'],
    '観光・地域振興': ['観光', '地域振興', 'まちづくり', '活性化', 'イベント', '交流', '移住'],
    '農業・林業・水産業': ['農業', '林業', '水産業', '農林水産', '食料', '生産', '加工', '流通']
  };

  // コンサルティング業務の判定
  const isConsulting = consultingKeywords.some(keyword => allText.includes(keyword));
  console.log('コンサルティング業務の判定:', isConsulting);

  // 自治体向け業務の判定
  const isGovernment = governmentKeywords.some(keyword => allText.includes(keyword));
  console.log('自治体向け業務の判定:', isGovernment);

  // 業界分析（コンサルティング業務に特化）
  const industries: string[] = [];
  if (isConsulting) {
    industries.push('コンサルティング業');
  }
  if (isGovernment) {
    industries.push('自治体向けコンサルティング');
  }

  // 事業領域分析（業務ドメインに基づく）
  const businessAreas: string[] = [];
  Object.entries(businessDomainKeywords).forEach(([domain, keywords]) => {
    const matchedKeywords = keywords.filter(keyword => allText.includes(keyword));
    if (matchedKeywords.length > 0) {
      console.log(`事業領域マッチ: ${domain} (${matchedKeywords.join(', ')})`);
      businessAreas.push(domain);
    }
  });

  // 専門分野分析（より具体的な専門性）
  const specialties: string[] = [];
  const specialtyKeywords = {
    '戦略コンサルティング': ['戦略', '企画', '計画', '方針', '目標設定'],
    '業務改善コンサルティング': ['業務改善', 'プロセス', '効率化', '最適化', 'BPR'],
    'IT・DXコンサルティング': ['IT', 'デジタル', 'DX', 'システム', 'AI', 'データ活用'],
    '人材・組織コンサルティング': ['人材', '組織', '人事', '研修', '育成', '制度設計'],
    '財務・会計コンサルティング': ['財務', '会計', '予算', '資金', 'コスト管理'],
    '法務・コンプライアンスコンサルティング': ['法務', 'コンプライアンス', '法令', 'リスク管理'],
    'マーケティング・PRコンサルティング': ['マーケティング', 'PR', '広報', 'ブランディング'],
    '環境・SDGsコンサルティング': ['環境', 'SDGs', '持続可能性', 'ESG'],
    '防災・危機管理コンサルティング': ['防災', '危機管理', 'BCP', '安全', 'セキュリティ'],
    '自治体経営コンサルティング': ['自治体', '行政', '公共', '住民サービス', '行政改革']
  };

  Object.entries(specialtyKeywords).forEach(([specialty, keywords]) => {
    const matchedKeywords = keywords.filter(keyword => allText.includes(keyword));
    if (matchedKeywords.length > 0) {
      console.log(`専門分野マッチ: ${specialty} (${matchedKeywords.join(', ')})`);
      specialties.push(specialty);
    }
  });

  // 結果が空の場合はデフォルト値を設定
  if (industries.length === 0) {
    industries.push('コンサルティング業');
  }
  if (businessAreas.length === 0) {
    businessAreas.push('経営・戦略');
  }
  if (specialties.length === 0) {
    specialties.push('総合コンサルティング');
  }

  console.log('分析結果:', { industries, businessAreas, specialties });

  return {
    industries: industries.slice(0, 5),
    businessAreas: businessAreas.slice(0, 5),
    specialties: specialties.slice(0, 5)
  };
}

// データベースの分類データを使用した事業内容分析（旧版）
async function analyzeBusinessAreasWithTaxonomy(content: {
  projects: string[];
  achievements: string[];
  services: string[];
  businessDescription: string;
  technologies: string[];
  specialties: string[];
  clients: string[];
}): Promise<{
  industries: string[];
  businessAreas: string[];
  specialties: string[];
}> {
    const allText = [
      ...(content.projects || []),
      ...(content.achievements || []),
      ...(content.services || []),
      content.businessDescription || '',
      ...(content.technologies || []),
      ...(content.specialties || []),
      ...(content.clients || [])
    ].filter(text => text && typeof text === 'string').join(' ').toLowerCase();

  console.log('Analyzing text:', allText.substring(0, 200) + '...');

  // データベースから分類データを取得
  const taxonomyData = await getTaxonomyData();
  
  if (!taxonomyData) {
    console.log('Taxonomy data not available, using fallback analysis');
    return fallbackBusinessAnalysis(content);
  }

  console.log('Taxonomy data structure:', Object.keys(taxonomyData));

  const industries: string[] = [];
  const businessAreas: string[] = [];
  const specialties: string[] = [];

  // 分類データから業界・事業領域を分析
  Object.entries(taxonomyData).forEach(([category, subcategories]: [string, any]) => {
    console.log(`Checking category: ${category}`);
    
    // 大分類（業界）の分析
    if (isTextMatchingCategory(allText, category, subcategories)) {
      console.log(`Matched industry: ${category}`);
      industries.push(category);
    }

    // 業種（事業領域）の分析
    Object.entries(subcategories).forEach(([subcategory, fields]: [string, any]) => {
      console.log(`Checking subcategory: ${subcategory}`);
      
      if (isTextMatchingSubcategory(allText, subcategory, fields)) {
        console.log(`Matched business area: ${subcategory}`);
        businessAreas.push(subcategory);
      }

      // 分野（専門分野）の分析
      Object.entries(fields).forEach(([field, keywords]: [string, any]) => {
        console.log(`Checking field: ${field}`);
        
        if (isTextMatchingField(allText, field, keywords)) {
          console.log(`Matched specialty: ${field}`);
          specialties.push(field);
        }
      });
    });
  });

  console.log('Analysis results:', { industries, businessAreas, specialties });

  // 結果が空の場合はフォールバック分析を使用
  if (industries.length === 0 && businessAreas.length === 0 && specialties.length === 0) {
    console.log('No matches found, using fallback analysis');
    return fallbackBusinessAnalysis(content);
  }

  return {
    industries: Array.from(new Set(industries)).slice(0, 5),
    businessAreas: Array.from(new Set(businessAreas)).slice(0, 5),
    specialties: Array.from(new Set(specialties)).slice(0, 5)
  };
}

// テキストがカテゴリにマッチするかチェック
function isTextMatchingCategory(text: string, category: string, subcategories: any): boolean {
  // カテゴリ名自体をチェック
  if (category && typeof category === 'string' && text.includes(category.toLowerCase())) {
    console.log(`Category name match: ${category}`);
    return true;
  }

  // サブカテゴリのキーワードをチェック
  let matchCount = 0;
  const matchedKeywords: string[] = [];
  
  Object.values(subcategories).forEach((fields: any) => {
    Object.values(fields).forEach((keywords: any) => {
      if (keywords.keywords && Array.isArray(keywords.keywords)) {
        keywords.keywords.forEach((keyword: string) => {
          if (keyword && typeof keyword === 'string' && text.includes(keyword.toLowerCase())) {
            matchCount++;
            matchedKeywords.push(keyword);
          }
        });
      }
    });
  });

  console.log(`Category ${category}: ${matchCount} matches, keywords: ${matchedKeywords.join(', ')}`);
  return matchCount >= 2; // 2つ以上のキーワードがマッチした場合
}

// テキストがサブカテゴリにマッチするかチェック
function isTextMatchingSubcategory(text: string, subcategory: string, fields: any): boolean {
  // サブカテゴリ名自体をチェック
  if (subcategory && typeof subcategory === 'string' && text.includes(subcategory.toLowerCase())) {
    console.log(`Subcategory name match: ${subcategory}`);
    return true;
  }

  // フィールドのキーワードをチェック
  let matchCount = 0;
  const matchedKeywords: string[] = [];
  
  Object.values(fields).forEach((keywords: any) => {
    if (keywords.keywords && Array.isArray(keywords.keywords)) {
      keywords.keywords.forEach((keyword: string) => {
        if (keyword && typeof keyword === 'string' && text.includes(keyword.toLowerCase())) {
          matchCount++;
          matchedKeywords.push(keyword);
        }
      });
    }
  });

  console.log(`Subcategory ${subcategory}: ${matchCount} matches, keywords: ${matchedKeywords.join(', ')}`);
  return matchCount >= 1; // 1つ以上のキーワードがマッチした場合
}

// テキストがフィールドにマッチするかチェック
function isTextMatchingField(text: string, field: string, keywords: any): boolean {
  // フィールド名自体をチェック
  if (field && typeof field === 'string' && text.includes(field.toLowerCase())) {
    console.log(`Field name match: ${field}`);
    return true;
  }

  // キーワードをチェック
  if (keywords.keywords && Array.isArray(keywords.keywords)) {
    const matchedKeywords = keywords.keywords.filter((keyword: string) => 
      keyword && typeof keyword === 'string' && text.includes(keyword.toLowerCase())
    );
    
    if (matchedKeywords.length > 0) {
      console.log(`Field ${field}: matched keywords: ${matchedKeywords.join(', ')}`);
      return true;
    }
  }

  return false;
}

// フォールバック分析（キーワードベース）
function fallbackBusinessAnalysis(content: {
  projects: string[];
  achievements: string[];
  services: string[];
  businessDescription: string;
  technologies: string[];
  specialties: string[];
  clients: string[];
}): {
  industries: string[];
  businessAreas: string[];
  specialties: string[];
} {
    const allText = [
      ...(content.projects || []),
      ...(content.achievements || []),
      ...(content.services || []),
      content.businessDescription || '',
      ...(content.technologies || []),
      ...(content.specialties || []),
      ...(content.clients || [])
    ].filter(text => text && typeof text === 'string').join(' ').toLowerCase();

  // 基本的な業界キーワードマッピング（フォールバック用）
  const industryKeywords = {
    'IT・ソフトウェア': ['システム', 'ソフトウェア', 'アプリ', 'web', 'it', 'ict', 'デジタル', 'ai', '人工知能', 'データ', 'クラウド', 'プログラミング', '開発', 'エンジニア', 'テクノロジー', 'コンピュータ', 'インターネット', 'モバイル', 'アプリケーション'],
    '建設・土木': ['建設', '土木', '建築', '工事', '施工', '設計', 'コンサルティング', 'インフラ', '道路', '橋梁', 'トンネル', '住宅', 'ビル', '建物', '土木工事', '建築工事', '設計事務所'],
    '製造業': ['製造', '生産', '工場', '機械', '部品', '素材', '加工', '組立', '品質管理', '産業', 'メーカー', '製品', 'ハードウェア', '電子部品', '金属', 'プラスチック'],
    '金融・保険': ['金融', '銀行', '保険', '証券', '投資', '融資', '資産運用', 'クレジット', 'ローン', 'ファイナンス', '資産管理', '金融機関', '投資銀行', '保険会社'],
    '医療・福祉': ['医療', '病院', '福祉', '介護', '健康', '治療', '診療', '医療機器', '医薬品', '看護', 'リハビリ', 'クリニック', '診断', '手術', '医療技術'],
    '教育': ['教育', '学校', '学習', '研修', '講座', '資格', '大学', '大学院', '専門学校', 'eラーニング', 'オンライン教育', '教材', '指導', '講師', '教育機関'],
    '小売・流通': ['小売', '販売', '流通', '店舗', 'ec', '通販', 'マーケティング', 'ショップ', '百貨店', 'スーパー', 'コンビニ', 'オンラインショップ', 'eコマース', '商品', '顧客'],
    '運輸・物流': ['運輸', '物流', '配送', '倉庫', 'トラック', '船舶', '航空', '貨物', '輸送', '配送業', '倉庫業', '運送業', '海運', '空運', '陸運'],
    'エネルギー': ['エネルギー', '電力', 'ガス', '石油', '太陽光', '風力', '原子力', '発電', '送電', '配電', '再生可能エネルギー', '化石燃料', '電力会社', 'ガス会社'],
    '不動産': ['不動産', '土地', '建物', '賃貸', '売買', '開発', '管理', 'マンション', 'オフィス', '商業施設', '住宅', '土地開発', '不動産会社', '仲介']
  };

  // 基本的な事業領域キーワードマッピング（フォールバック用）
  const businessAreaKeywords = {
    'システム開発': ['システム開発', 'web開発', 'アプリ開発', 'ソフトウェア開発', 'プログラミング', 'システム設計', 'アーキテクチャ', 'フロントエンド', 'バックエンド', 'フルスタック', 'モバイルアプリ', 'webアプリケーション'],
    'コンサルティング': ['コンサルティング', 'アドバイザリー', '戦略', '経営', '業務改善', '経営コンサル', '戦略コンサル', 'itコンサル', '業務コンサル', 'アドバイザー', 'コンサルタント'],
    'データ分析・AI': ['データ分析', 'ビッグデータ', 'ai', '人工知能', '機械学習', '統計', '分析', 'データサイエンス', '深層学習', '自然言語処理', '画像認識', '予測分析'],
    'マーケティング・広告': ['マーケティング', '広告', '宣伝', 'pr', 'ブランディング', 'sns', 'デジタルマーケティング', 'webマーケティング', 'seo', 'sem', 'コンテンツマーケティング', 'ソーシャルメディア'],
    '人材・教育': ['人材', '教育', '研修', '採用', '育成', '資格', '人材派遣', '人材紹介', '人材開発', 'eラーニング', 'オンライン教育', '企業研修', 'スキルアップ'],
    '研究開発': ['研究', '開発', 'r&d', '技術開発', '新技術', 'イノベーション', '研究開発', '技術革新', 'プロトタイプ', '実験', '特許', '技術移転'],
    '製造・生産': ['製造', '生産', '加工', '組立', '品質管理', '工場', '製造業', '生産管理', '品質保証', '製造技術', '生産ライン', '工業製品'],
    '販売・流通': ['販売', '流通', '小売', 'ec', 'マーケット', 'チャネル', '販売業', '小売業', 'eコマース', 'オンライン販売', '店舗運営', '商品管理'],
    '保守・運用': ['保守', '運用', 'メンテナンス', 'サポート', '管理', '監視', '保守点検', 'システム運用', 'インフラ運用', 'ヘルプデスク', '技術サポート'],
    '設計・エンジニアリング': ['設計', 'エンジニアリング', 'cad', '設計事務所', '構造設計', '機械設計', '電気設計', '建築設計', '土木設計', 'プロダクトデザイン'],
    '建設・施工': ['建設', '施工', '工事', '建築工事', '土木工事', 'インフラ工事', '建設業', '施工管理', '現場管理', '工事管理', '建設コンサル'],
    '金融・保険': ['金融', '保険', '銀行', '証券', '投資', '資産運用', '金融商品', '保険商品', 'ローン', '融資', '資産管理', 'リスク管理'],
    '医療・ヘルスケア': ['医療', 'ヘルスケア', '医療機器', '医薬品', '診断', '治療', '医療技術', '医療情報', '医療システム', '健康管理', '予防医学'],
    'エネルギー・環境': ['エネルギー', '環境', '電力', '再生可能エネルギー', '省エネ', '環境技術', '環境コンサル', '環境測定', '環境保護', '持続可能性'],
    '物流・運輸': ['物流', '運輸', '配送', '倉庫', '輸送', '物流管理', 'サプライチェーン', '在庫管理', '配送管理', '物流システム']
  };

  // 業界分析
  const industries: string[] = [];
  Object.entries(industryKeywords).forEach(([industry, keywords]) => {
    const matchedKeywords = keywords.filter(keyword => allText.includes(keyword));
    if (matchedKeywords.length > 0) {
      console.log(`Fallback industry match: ${industry} (${matchedKeywords.join(', ')})`);
      industries.push(industry);
    }
  });

  // 事業領域分析
  const businessAreas: string[] = [];
  Object.entries(businessAreaKeywords).forEach(([area, keywords]) => {
    const matchedKeywords = keywords.filter(keyword => allText.includes(keyword));
    if (matchedKeywords.length > 0) {
      console.log(`Fallback business area match: ${area} (${matchedKeywords.join(', ')})`);
      businessAreas.push(area);
    }
  });

  // 専門分野は元のspecialtiesを使用
  const specialties = content.specialties || [];

  console.log('Fallback analysis results:', { industries, businessAreas, specialties });

  return {
    industries: industries.slice(0, 5),
    businessAreas: businessAreas.slice(0, 5),
    specialties: specialties.slice(0, 5)
  };
}

// AIにキーワード生成を依頼する関数
async function generateKeywordsWithAI(companyInfo: CompanyInfo, maxKeywords: number): Promise<KeywordSuggestion[]> {
  log(LogLevel.INFO, 'AI キーワード生成開始', { 
    companyName: companyInfo.companyName,
    maxKeywords 
  });
  
  if (!process.env.OPENAI_API_KEY) {
    log(LogLevel.WARN, 'OpenAI API key not found, using fallback keywords');
    return await generateFallbackKeywords(companyInfo);
  }

  try {
    // 分類データを取得
    const taxonomy = await getTaxonomyData();
    let taxonomyKeywords: KeywordSuggestion[] = [];
    let taxonomyNotKeywords: string[] = [];
    let matchedIndustries: string[] = [];
    
    if (taxonomy) {
      const taxonomyResult = extractRelevantKeywordsFromTaxonomy(companyInfo, taxonomy);
      taxonomyKeywords = taxonomyResult.keywords;
      taxonomyNotKeywords = taxonomyResult.notKeywords;
      matchedIndustries = taxonomyResult.matchedIndustries;
      
      log(LogLevel.INFO, '分類データから抽出されたキーワード', {
        keywordCount: taxonomyKeywords.length,
        notKeywordCount: taxonomyNotKeywords.length,
        matchedIndustries: matchedIndustries,
        sampleKeywords: taxonomyKeywords.slice(0, 5)
      });
    }

    const companyData = {
      companyName: companyInfo.companyName || '不明',
      businessDescription: companyInfo.businessDescription || '不明',
      services: companyInfo.services || [],
      industries: companyInfo.industries || [],
      achievements: companyInfo.achievements || [],
      technologies: companyInfo.technologies || [],
      specialties: companyInfo.specialties || [],
      certifications: companyInfo.certifications || [],
      awards: companyInfo.awards || [],
      clients: companyInfo.clients || [],
      projects: companyInfo.projects || [],
      news: companyInfo.news || [],
      // 分類データから抽出されたキーワードを追加
      relevantKeywords: taxonomyKeywords.map(k => k.text),
      relevantNotKeywords: taxonomyNotKeywords,
      matchedIndustries: matchedIndustries
    };

    log(LogLevel.DEBUG, '送信する企業データ', companyData);

    // 改善されたAIプロンプト
         const systemPrompt = `あなたは日本の自治体政策分析の専門家です。企業情報を分析して、自治体が現在抱えている課題や政策に基づいた入札案件検索キーワードを生成してください。

         【重要な制約】
         1. 全角8文字以内、半角16文字以内の制限を厳守
         2. 「戦略」「経営」「企画」「計画」「策定」「調査」「分析」「診断」「評価」「提案」「支援」「サポート」「研修」「教育」「育成」「人材」「組織」「運営」「管理」「最適化」「効率化」「デジタル化」「DX」「プロジェクト」「実績」「事例」「ソリューション」「サービス」「業務」「事業」「分野」「業界」などの2字熟語は避ける
         3. 自治体の具体的な政策や課題解決策を表すキーワードを生成
         4. 最低100件、可能であれば200件近くのキーワードを生成する

         【キーワード生成方針】
         1. 自治体の現在の課題（人口減少、高齢化、地域格差、防災、環境問題など）から逆算
         2. 企業の事業内容から自治体の政策ニーズに合致する具体的な解決策を推測
         3. 地方創生、SDGs、デジタル化、防災・減災、環境対策などの政策キーワードを重視
         4. 「＊＊教育」「＊＊人材育成」「＊＊推進」「＊＊対策」「＊＊整備」「＊＊創出」「＊＊更新」「＊＊維持」「＊＊改修」「＊＊整備」「＊＊運営」「＊＊管理」などの政策実現手段を表す表現を使用
         5. できるだけ多くのキーワードを生成し、多角的な視点から企業の可能性をカバーする

         【自治体の主要課題と政策例】
         - 地方創生：地域活性化、移住促進、産業振興、観光振興、まちづくり、地域ブランド、特産品開発、イベント開催、交流人口増加
         - 人口減少：子育て支援、高齢者福祉、移住定住促進、空き家対策、若者定住、結婚支援、出産支援
         - デジタル化：デジタル庁連携、DX推進、情報基盤整備、オンライン手続き、AI活用、データ活用、スマートシティ
         - 防災・減災：BCP策定、災害対応、避難所運営、ハザードマップ、防災訓練、災害情報発信、避難路整備
         - 環境・SDGs：カーボンニュートラル、再生可能エネルギー、循環型社会、プラスチック削減、生物多様性、自然保護
         - インフラ老朽化：インフラ更新、メンテナンス、スマートインフラ、耐震化、バリアフリー化、省エネ化

         【自治体が管理するインフラ・施設（コンサルティング対象）】
         - 道路・交通：道路整備、交通安全、信号制御、駐車場管理、バス停整備、自転車道整備
         - 橋・トンネル：橋梁点検、トンネル管理、耐震診断、補修工事
         - 公園・緑地：公園設計、遊具管理、植栽管理、芝生管理、花壇整備、樹木剪定
         - スポーツ施設：体育館運営、野球場管理、競技場整備、プール管理、テニスコート、グラウンド
         - 学校施設：校舎管理、体育館、グラウンド、プール、図書館、特別教室
         - 公共施設：市役所、福祉施設、ホール、公民館、図書館、博物館、美術館
         - 環境施設：ごみ処理施設、リサイクル施設、下水処理場、浄水場
         - 防災施設：避難所、防災倉庫、消防施設、災害対策本部
         - 観光施設：観光案内所、宿泊施設、レストラン、土産物店、案内板
         - 農林水産：農地整備、山林管理、漁港整備、特産品開発、ブランド化
         - 都市計画：土地利用、開発許可、景観形成、街路整備、地区計画
         - 福祉・医療：介護施設、保育所、医療機関、健康センター、デイサービス
         - 文化・教育：文化施設、生涯学習、図書館、公民館、イベント企画
         - 商工・産業：商店街活性化、工業団地、創業支援、企業誘致、特産品開発
         - 情報・通信：情報基盤、IT活用、デジタル化、オンライン化、データ管理

         【入札案件でよく見るキーワードパターン】
         - ＊＊計画策定、＊＊基本計画、＊＊実施計画、＊＊推進計画、＊＊整備計画
         - ＊＊調査、＊＊現況調査、＊＊需要調査、＊＊意識調査、＊＊アンケート調査
         - ＊＊検討、＊＊検証、＊＊検討業務、＊＊可能性調査、＊＊事前調査
         - ＊＊支援、＊＊推進支援、＊＊定住支援、＊＊創業支援、＊＊就労支援
         - ＊＊整備、＊＊施設整備、＊＊環境整備、＊＊基盤整備、＊＊体制整備
         - ＊＊運営、＊＊管理運営、＊＊維持管理、＊＊更新、＊＊改修、＊＊リニューアル
         - ＊＊創出、＊＊雇用創出、＊＊交流創出、＊＊価値創出、＊＊機会創出
         - ＊＊促進、＊＊移住促進、＊＊観光促進、＊＊交流促進、＊＊定住促進
         - ＊＊振興、＊＊産業振興、＊＊観光振興、＊＊地域振興、＊＊文化振興
         - ＊＊対策、＊＊空き家対策、＊＊少子化対策、＊＊高齢化対策、＊＊防災対策`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `以下の企業情報を分析し、自治体が現在抱えている課題や政策ニーズに基づいた入札案件検索キーワードを最低100件、可能であれば200件近くのキーワードを生成してください。

【企業情報】
会社名: ${companyData.companyName}
事業内容: ${sanitizeText(companyData.businessDescription)}
サービス: ${companyData.services.slice(0, 10).join(', ')}
業界: ${companyData.industries.join(', ')}
実績: ${companyData.achievements.slice(0, 10).join(', ')}
技術: ${companyData.technologies.slice(0, 10).join(', ')}
専門分野: ${companyData.specialties.slice(0, 5).join(', ')}
受賞歴: ${companyData.awards?.slice(0, 5).join(', ') || 'なし'}
主要クライアント: ${companyData.clients?.slice(0, 5).join(', ') || 'なし'}
プロジェクト: ${companyData.projects?.slice(0, 5).join(', ') || 'なし'}

【分類データベースから抽出された関連キーワード】
マッチした業界: ${companyData.matchedIndustries.length > 0 ? companyData.matchedIndustries.join(', ') : 'なし'}
関連キーワード: ${companyData.relevantKeywords.length > 0 ? companyData.relevantKeywords.join(', ') : 'なし'}
避けるべきキーワード: ${companyData.relevantNotKeywords.length > 0 ? companyData.relevantNotKeywords.join(', ') : 'なし'}

【重要】マッチした業界のキーワードは必ず提案キーワードに含めてください。これらは企業の業界特性に基づいた高精度なキーワードです。

【分析のポイント】
1. この企業が自治体のどのような課題解決に貢献できるかを多角的に考える
2. 自治体の現在の政策（地方創生、SDGs、デジタル化、防災、環境対策など）との関連性を詳細に分析
3. 企業の強みから自治体が求める具体的な解決策を幅広く推測
4. 自治体が管理する全てのインフラ・施設を対象にキーワードを生成
5. 避けるべきキーワード：「戦略」「経営」「企画」「計画」「調査」「分析」「支援」「教育」「人材」「組織」「管理」「DX」「プロジェクト」「実績」「サービス」など
6. 推奨するキーワード：「＊＊推進」「＊＊対策」「＊＊整備」「＊＊創出」「＊＊振興」「＊＊支援」「＊＊教育」「＊＊人材育成」「＊＊更新」「＊＊改修」「＊＊運営」「＊＊維持」など
7. 最低100件、可能であれば200件近くのキーワードを生成し、企業の可能性を極めて幅広くカバーしてください

【分析指示】
1. 企業の実際の事業内容・実績から受注可能性を多角的に判断
2. 自治体が実際に発注する案件名に含まれるキーワードを重視
3. 企業の強みを活かせる具体的な業務内容を特定
4. 入札案件名に実際に出現する表現を採用
5. 道路・橋・トンネル以外の公園・スポーツ施設・学校・公共施設・環境施設・観光施設・農林水産・都市計画・福祉・医療・文化・教育・商工・産業・情報通信などの幅広い分野を対象にする
6. メンテナンス・更新・改修・運営・管理などの継続的な業務も含める
7. 地方創生・人口減少対策・デジタル化・防災・環境・インフラ老朽化などの課題解決策を網羅的に考える
8. 入札案件でよく見るキーワードパターン（＊＊計画策定、＊＊調査、＊＊検討、＊＊支援、＊＊整備、＊＊運営、＊＊創出、＊＊促進、＊＊振興、＊＊対策など）を活用する

【回答形式】
以下のJSON形式で回答してください。必ず完全なJSONを返し、途中で切れないようにしてください：
{
  "analysis": "企業の強みと専門性の分析結果（100文字以内）",
  "targetProjects": "受注可能な入札案件の種類（50文字以内）",
  "keywords": [
    {
      "text": "キーワード（全角8文字以内）",
      "category": "business|technology|industry|service|location|project_type|certification|award|client|project|news",
      "priority": 1-10,
      "confidence": 0.1-1.0,
      "source": "事業内容|サービス|実績|技術|専門分野|受賞歴|クライアント|プロジェクト",
      "reasoning": "選定理由（30文字以内）"
    }
  ]
}

重要：上記のJSONは完全な形式で終了し、途中で切れないようにしてください。

【制約事項】
- キーワードは全角8文字以内、半角16文字以内
- 業種名（コンサルティング業など）は避ける
- 技術用語より業務内容を重視
- 自治体がよく使う表現を採用
- 最大150件を提案（確実に完全なJSONを生成するため）`
          }
        ],
        temperature: 0.3,
        max_tokens: 3000
      })
    });

    if (!response.ok) {
      console.error(`OpenAI API error: ${response.status}`);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    log(LogLevel.DEBUG, 'OpenAI API レスポンス', data);
    
    let content = data.choices[0].message.content;
    log(LogLevel.DEBUG, 'AI レスポンス内容', content);
    
    // マークダウンコードブロックを除去
    content = content.replace(/```json\s*/g, '').replace(/```\s*$/g, '').trim();
    
    // JSONの完全性をチェック
    if (!content.startsWith('{') || !content.endsWith('}')) {
      log(LogLevel.WARN, 'JSONが不完全です', { 
        startsWithBrace: content.startsWith('{'),
        endsWithBrace: content.endsWith('}'),
        contentLength: content.length,
        lastChars: content.slice(-50)
      });
      
    // 不完全なJSONを修復を試行
    if (content.startsWith('{') && !content.endsWith('}')) {
      // 最後の不完全なオブジェクトを閉じる
      const lastCompleteBrace = content.lastIndexOf('}');
      if (lastCompleteBrace > 0) {
        content = content.substring(0, lastCompleteBrace + 1);
        log(LogLevel.INFO, 'JSONを修復しました', { 
          originalLength: content.length,
          repairedLength: content.length
        });
      }
    }
    
    // より詳細なJSON修復を試行
    try {
      // 配列の最後の要素の後にカンマが不足している場合を修復
      if (content.includes('"keywords": [')) {
        // keywords配列の終了を探す
        const keywordsStart = content.indexOf('"keywords": [');
        const keywordsEnd = content.lastIndexOf(']');
        
        if (keywordsStart !== -1 && keywordsEnd !== -1 && keywordsEnd > keywordsStart) {
          const keywordsContent = content.substring(keywordsStart + 13, keywordsEnd);
          
          // 最後の要素の後にカンマが不足している場合を修復
          if (keywordsContent.trim().endsWith('}') && !keywordsContent.trim().endsWith('},')) {
            // 最後の要素の後にカンマを追加
            const lastBraceIndex = keywordsContent.lastIndexOf('}');
            if (lastBraceIndex !== -1) {
              const beforeLastBrace = keywordsContent.substring(0, lastBraceIndex);
              const afterLastBrace = keywordsContent.substring(lastBraceIndex);
              const fixedKeywordsContent = beforeLastBrace + afterLastBrace.replace('}', '},');
              
              content = content.replace(
                content.substring(keywordsStart + 13, keywordsEnd),
                fixedKeywordsContent
              );
              
              log(LogLevel.INFO, 'keywords配列のカンマを修復しました');
            }
          }
        }
      }
      
      // より包括的なJSON修復
      // 1. 不完全な配列の修復
      if (content.includes('"keywords": [') && !content.includes('"keywords": []')) {
        // 配列が完全に閉じられていない場合
        const arrayStart = content.indexOf('"keywords": [');
        const arrayEnd = content.lastIndexOf(']');
        
        if (arrayStart !== -1 && arrayEnd !== -1) {
          const arrayContent = content.substring(arrayStart + 13, arrayEnd);
          
          // 最後の要素が不完全な場合を修復
          if (arrayContent.trim() && !arrayContent.trim().endsWith('}') && !arrayContent.trim().endsWith('},')) {
            // 最後の不完全な要素を削除
            const lines = arrayContent.split('\n');
            const fixedLines = [];
            let braceCount = 0;
            let inObject = false;
            
            for (let i = 0; i < lines.length; i++) {
              const line = lines[i];
              if (line.includes('{')) {
                inObject = true;
                braceCount = 1;
                fixedLines.push(line);
              } else if (inObject) {
                if (line.includes('}')) {
                  braceCount--;
                  if (braceCount === 0) {
                    fixedLines.push(line);
                    inObject = false;
                  }
                } else {
                  fixedLines.push(line);
                }
              } else {
                fixedLines.push(line);
              }
            }
            
            const fixedArrayContent = fixedLines.join('\n');
            content = content.replace(arrayContent, fixedArrayContent);
            log(LogLevel.INFO, '不完全な配列要素を修復しました');
          }
        }
      }
      
    } catch (repairError) {
      log(LogLevel.WARN, 'JSON修復中にエラー', { error: repairError });
    }
    
    // 最終的なJSON修復：不足している閉じ括弧を追加
    if (content.startsWith('{') && !content.endsWith('}')) {
      // 開き括弧と閉じ括弧の数をカウント
      const openBraces = (content.match(/\{/g) || []).length;
      const closeBraces = (content.match(/\}/g) || []).length;
      const openBrackets = (content.match(/\[/g) || []).length;
      const closeBrackets = (content.match(/\]/g) || []).length;
      
      // 不足している閉じ括弧を追加
      let fixedContent = content;
      for (let i = 0; i < (openBrackets - closeBrackets); i++) {
        fixedContent += ']';
      }
      for (let i = 0; i < (openBraces - closeBraces); i++) {
        fixedContent += '}';
      }
      
      if (fixedContent !== content) {
        content = fixedContent;
        log(LogLevel.INFO, '不足している閉じ括弧を追加しました', {
          openBraces,
          closeBraces,
          openBrackets,
          closeBrackets
        });
      }
    }
    }
    
    try {
      const result = JSON.parse(content);
      log(LogLevel.INFO, 'AI分析結果', { 
        analysis: result.analysis,
        targetProjects: result.targetProjects,
        keywordCount: result.keywords?.length || 0
      });
      
      // AIがキーワードを生成していない場合はエラーを投げる
      if (!result.keywords || result.keywords.length === 0) {
        log(LogLevel.ERROR, 'AIがキーワードを生成していません', { result });
        throw new Error('AIがキーワードを生成できませんでした');
      }
      
      // キーワードの品質チェック
      const validKeywords = result.keywords.filter((keyword: any) => 
        keyword.text && 
        typeof keyword.text === 'string' && 
        isWithinLengthLimit(keyword.text) &&
        keyword.text.trim().length > 0
      );
      
      if (validKeywords.length === 0) {
        log(LogLevel.ERROR, '有効なキーワードが生成されませんでした', { keywords: result.keywords });
        throw new Error('有効なキーワードが生成されませんでした');
      }
      
      log(LogLevel.INFO, 'キーワード品質チェック完了', { 
        original: result.keywords.length,
        valid: validKeywords.length 
      });
      
      return validKeywords;
    } catch (parseError) {
      const parseErrorMessage = parseError instanceof Error ? parseError.message : String(parseError);
      log(LogLevel.ERROR, 'JSON パースエラー', { 
        error: parseErrorMessage,
        content: content.substring(0, 500) + '...',
        contentLength: content.length,
        startsWithBrace: content.startsWith('{'),
        endsWithBrace: content.endsWith('}'),
        lastChars: content.slice(-100)
      });
      throw new Error('AIのレスポンスをパースできませんでした');
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    log(LogLevel.ERROR, 'AI キーワード生成エラー', { 
      error: errorMessage,
      companyName: companyInfo.companyName
    });
    
    // OpenAI APIエラーの場合はフォールバック機能を使用
    if (errorMessage.includes('OpenAI API error')) {
      log(LogLevel.WARN, 'OpenAI APIエラーのため、フォールバック機能を使用します', {
        error: errorMessage,
        companyName: companyInfo.companyName
      });
      
             // フォールバック機能でキーワードを生成
             const fallbackKeywords = await generateFallbackKeywords(companyInfo);
      
      if (fallbackKeywords.length === 0) {
        throw new Error('フォールバック機能でもキーワードを生成できませんでした。企業情報が不足している可能性があります。');
      }
      
      return fallbackKeywords;
    }
    
    throw error;
  }
}

// フォールバック用のキーワード生成（企業情報に基づく分析）
async function generateFallbackKeywords(companyInfo: CompanyInfo): Promise<KeywordSuggestion[]> {
  log(LogLevel.INFO, 'フォールバックキーワード生成開始', { 
    companyName: companyInfo.companyName 
  });
  const keywords: KeywordSuggestion[] = [];

  // 分類データを取得して活用
  const taxonomy = await getTaxonomyData();
  if (taxonomy) {
    const taxonomyResult = extractRelevantKeywordsFromTaxonomy(companyInfo, taxonomy);
    keywords.push(...taxonomyResult.keywords);
    
    log(LogLevel.INFO, '分類データから抽出されたフォールバックキーワード', {
      keywordCount: taxonomyResult.keywords.length,
      notKeywordCount: taxonomyResult.notKeywords.length,
      matchedIndustries: taxonomyResult.matchedIndustries,
      sampleKeywords: taxonomyResult.keywords.slice(0, 5)
    });
  }
  
  // 企業情報から自治体の課題と政策に基づいたキーワードを生成
  if (companyInfo.businessDescription) {
    const businessText = companyInfo.businessDescription;
    
    // 地方創生関連のキーワード抽出
    if (businessText.includes('まちづくり') || businessText.includes('都市計画')) {
      keywords.push({
        text: '地方創生推進',
        category: 'business',
        priority: 9,
        confidence: 0.9,
        source: '企業事業内容分析',
        reasoning: 'まちづくり・都市計画から地方創生政策関連'
      });
      
      keywords.push({
        text: '地域活性化',
        category: 'business',
        priority: 8,
        confidence: 0.8,
        source: '企業事業内容分析',
        reasoning: '地域振興政策関連'
      });
      
      keywords.push({
        text: '住民参加型',
        category: 'business',
        priority: 7,
        confidence: 0.7,
        source: '企業事業内容分析',
        reasoning: '住民参加によるまちづくりから'
      });
    }
    
    // 行政・政策立案関連
    if (businessText.includes('行政') || businessText.includes('政策')) {
      keywords.push({
        text: '政策立案支援',
        category: 'service',
        priority: 9,
        confidence: 0.9,
        source: '企業事業内容分析',
        reasoning: '行政への政策立案支援から'
      });
      
      keywords.push({
        text: '自治体DX',
        category: 'technology',
        priority: 8,
        confidence: 0.8,
        source: '企業事業内容分析',
        reasoning: '自治体のデジタル化推進から'
      });
    }
  }
  
  // 業界・専門分野から政策関連キーワードを抽出
  if (companyInfo.industries && companyInfo.industries.length > 0) {
    companyInfo.industries.forEach(industry => {
      if (industry.includes('建設') || industry.includes('設計')) {
        keywords.push({
          text: 'インフラ整備',
          category: 'business',
          priority: 8,
          confidence: 0.8,
          source: '業界分析',
          reasoning: '建設・設計業界からインフラ整備政策関連'
        });
        
        keywords.push({
          text: '防災対策',
          category: 'business',
          priority: 7,
          confidence: 0.7,
          source: '業界分析',
          reasoning: '建設業界から防災・減災政策関連'
        });
      }
      
      if (industry.includes('研究')) {
        keywords.push({
          text: 'イノベーション創出',
          category: 'business',
          priority: 8,
          confidence: 0.8,
          source: '業界分析',
          reasoning: '研究業界からイノベーション政策関連'
        });
        
        keywords.push({
          text: '産学官連携',
          category: 'business',
          priority: 7,
          confidence: 0.7,
          source: '業界分析',
          reasoning: '研究業界から産学官連携政策関連'
        });
      }
    });
  }
  
  // 認証・資格から政策関連キーワードを抽出
  if (companyInfo.certifications && companyInfo.certifications.length > 0) {
    const hasISOCert = companyInfo.certifications.some(cert => cert.includes('ISO') || cert.includes('JIS'));
    if (hasISOCert) {
      keywords.push({
        text: '品質管理',
        category: 'business',
        priority: 6,
        confidence: 0.6,
        source: '認証分析',
        reasoning: 'ISO/JIS認証から品質管理政策関連'
      });
    }
    
    const hasGovernmentReg = companyInfo.certifications.some(cert => 
      cert.includes('知事') || cert.includes('登録')
    );
    if (hasGovernmentReg) {
      keywords.push({
        text: '公的調達',
        category: 'business',
        priority: 7,
        confidence: 0.7,
        source: '認証分析',
        reasoning: '公的登録から公的調達政策関連'
      });
    }
  }
  
  // 一般的な自治体政策キーワードを追加（100件目標のため）
  const commonPolicyKeywords: KeywordSuggestion[] = [
    // 人口減少対策
    { text: '子育て支援', category: 'business', priority: 8, confidence: 0.8, source: '一般的政策', reasoning: '人口減少対策として' },
    { text: '高齢者福祉', category: 'business', priority: 8, confidence: 0.8, source: '一般的政策', reasoning: '高齢化対策として' },
    { text: '空き家対策', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '人口減少対策として' },
    { text: '若者定住', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '人口減少対策として' },
    { text: '結婚支援', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '人口減少対策として' },
    { text: '出産支援', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '人口減少対策として' },

    // 防災・減災
    { text: 'BCP策定', category: 'business', priority: 8, confidence: 0.8, source: '一般的政策', reasoning: '防災対策として' },
    { text: '災害対応', category: 'business', priority: 8, confidence: 0.8, source: '一般的政策', reasoning: '防災対策として' },
    { text: '避難所運営', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '防災対策として' },
    { text: 'ハザードマップ', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '防災対策として' },
    { text: '防災訓練', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '防災対策として' },
    { text: '災害情報', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '防災対策として' },
    { text: '避難路整備', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '防災対策として' },

    // 環境・SDGs
    { text: 'カーボンニュートラル', category: 'business', priority: 8, confidence: 0.8, source: '一般的政策', reasoning: '環境対策として' },
    { text: '再生可能エネルギー', category: 'business', priority: 8, confidence: 0.8, source: '一般的政策', reasoning: '環境対策として' },
    { text: '循環型社会', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '環境対策として' },
    { text: 'プラスチック削減', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '環境対策として' },
    { text: '生物多様性', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '環境対策として' },
    { text: '自然保護', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '環境対策として' },

    // インフラ・施設管理
    { text: '学校施設', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '公共施設', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '福祉施設', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '文化施設', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '観光施設', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '環境施設', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '農地整備', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '山林管理', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: 'インフラ管理として' },
    { text: '漁港整備', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: 'インフラ管理として' },

    // 都市計画・まちづくり
    { text: '土地利用', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '都市計画として' },
    { text: '開発許可', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '都市計画として' },
    { text: '景観形成', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '都市計画として' },
    { text: '街路整備', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '都市計画として' },
    { text: '地区計画', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '都市計画として' },

    // 福祉・医療
    { text: '介護施設', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '福祉政策として' },
    { text: '保育所', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '福祉政策として' },
    { text: '医療機関', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '医療政策として' },
    { text: '健康センター', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '医療政策として' },
    { text: 'デイサービス', category: 'service', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '福祉政策として' },

    // 文化・教育
    { text: '文化施設', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '文化政策として' },
    { text: '生涯学習', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '教育政策として' },
    { text: '図書館', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '文化政策として' },
    { text: '公民館', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '文化政策として' },
    { text: 'イベント企画', category: 'service', priority: 5, confidence: 0.5, source: '一般的政策', reasoning: '文化政策として' },

    // 商工・産業
    { text: '商店街活性化', category: 'business', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '商工政策として' },
    { text: '工業団地', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '商工政策として' },
    { text: '創業支援', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '商工政策として' },
    { text: '企業誘致', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '商工政策として' },
    { text: '特産品開発', category: 'business', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '商工政策として' },

    // 情報・通信
    { text: '情報基盤', category: 'technology', priority: 7, confidence: 0.7, source: '一般的政策', reasoning: '情報政策として' },
    { text: 'IT活用', category: 'technology', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '情報政策として' },
    { text: 'デジタル化', category: 'technology', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '情報政策として' },
    { text: 'オンライン化', category: 'technology', priority: 6, confidence: 0.6, source: '一般的政策', reasoning: '情報政策として' },
    { text: 'データ管理', category: 'technology', priority: 5, confidence: 0.5, source: '一般的政策', reasoning: '情報政策として' },

    // 入札案件でよく見るキーワードパターン
    { text: '計画策定', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '基本計画', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '実施計画', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '推進計画', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '整備計画', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '現況調査', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '需要調査', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '意識調査', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: 'アンケート調査', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '検討業務', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '検証業務', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '可能性調査', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '事前調査', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '推進支援', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '定住支援', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '就労支援', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '施設整備', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '環境整備', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '基盤整備', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '体制整備', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '管理運営', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '維持管理', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '更新業務', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '改修業務', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: 'リニューアル', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '雇用創出', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '価値創出', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '機会創出', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '移住促進', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '観光促進', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '交流促進', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '産業振興', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '文化振興', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '空き家対策', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '少子化対策', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' },
    { text: '高齢化対策', category: 'business', priority: 7, confidence: 0.7, source: '入札案件名頻出', reasoning: '入札案件名に頻出する業務種別' }
  ];

  keywords.push(...commonPolicyKeywords);
  
  // 重複を除去
  const uniqueKeywords = Array.from(new Set(keywords.map(k => k.text)))
    .map(text => keywords.find(k => k.text === text)!);
  
  log(LogLevel.INFO, 'フォールバックキーワード生成完了', { 
    count: uniqueKeywords.length,
    totalGenerated: keywords.length,
    duplicateRemoved: keywords.length - uniqueKeywords.length,
    sampleKeywords: uniqueKeywords.slice(0, 10) // 最初の10件のみログ出力
  });
  
  return uniqueKeywords;
}

// 連絡先情報抽出
function extractContactInfo(document: Document): { address?: string; phone?: string; email?: string } {
  const contactInfo: { address?: string; phone?: string; email?: string } = {};
  
  // 住所抽出
  const addressSelectors = ['.address', '.location', '[class*="address"]'];
  for (const selector of addressSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = element.textContent?.trim();
      if (text && text.length > 10) {
        contactInfo.address = text;
        break;
      }
    }
  }
  
  // 電話番号抽出
  const phoneRegex = /(\d{2,4}-\d{2,4}-\d{4}|\d{10,11})/g;
  const text = document.body.textContent || '';
  const phoneMatch = text.match(phoneRegex);
  if (phoneMatch) {
    contactInfo.phone = phoneMatch[0];
  }
  
  // メールアドレス抽出
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  const emailMatch = text.match(emailRegex);
  if (emailMatch) {
    contactInfo.email = emailMatch[0];
  }
  
  return contactInfo;
}

// 重複除去
function deduplicateKeywords(keywords: KeywordSuggestion[]): KeywordSuggestion[] {
  const seen = new Set<string>();
  const unique: KeywordSuggestion[] = [];
  
  keywords.forEach(keyword => {
    const key = (keyword.text || '').toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(keyword);
    }
  });
  
  return unique;
}

// キャッシュ管理関数
export function clearCache(): void {
  cache.clear();
  log(LogLevel.INFO, 'キャッシュをクリアしました');
}

export function getCacheSize(): number {
  return cache.size();
}

export function getCacheStats(): { size: number; timestamp: string } {
  return {
    size: cache.size(),
    timestamp: new Date().toISOString()
  };
}
