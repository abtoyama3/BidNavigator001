import nodemailer from 'nodemailer';
import { 
  contactEmailTemplate,
  routineWorkCompletionEmailTemplate,
  weeklyDigestEmailTemplate
} from './email-templates';
// import { uploadSearchResultsToSpreadsheet } from './google-drive'; // Temporarily disabled due to disk space

// メール設定
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

// メール送信の基本関数
export const sendEmail = async (options: {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  attachments?: Array<{
    filename: string;
    content: string | Buffer;
    contentType?: string;
  }>;
}) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
      attachments: options.attachments,
    };
    
    const result = await transporter.sendMail(mailOptions);
    
    return {
      success: true,
      messageId: result.messageId,
    };
  } catch (error) {
    console.error('メール送信エラー:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// 検索結果通知メールの送信（Google Spreadsheetリンク付き）
export const sendSearchResultsNotification = async (options: {
  userEmail: string;
  userName: string;
  searchQuery: string;
  results: Array<{
    name?: string;
    gove?: string;
    prefe?: string;
    biddate?: string;
    cont?: string;
  }>;
  totalCount: number;
  searchUrl: string;
  spreadsheetUrl?: string;
}) => {
  const { userEmail, userName, searchQuery, results, totalCount, searchUrl, spreadsheetUrl } = options;
  
  const subject = `【BidNavigater】検索結果通知 - ${searchQuery}`;
  
  // Google Spreadsheetのリンクを生成（一時的に無効化）
  const finalSpreadsheetUrl = spreadsheetUrl;
  // if (!finalSpreadsheetUrl) {
  //   // 検索結果をGoogle Spreadsheetに保存
  //   const { uploadSearchResultsToSpreadsheet } = await import('@/lib/google-drive');
  //   const uploadResult = await uploadSearchResultsToSpreadsheet({
  //     searchQuery,
  //     results,
  //     timestamp: new Date().toISOString(),
  //     userEmail,
  //   });
    
  //   if (uploadResult.success) {
  //     finalSpreadsheetUrl = uploadResult.webViewLink;
  //   }
  // }
  
  const text = `
BidNavigater 検索結果通知

${userName}さん、こんにちは！

検索が完了いたしました。結果をお知らせします。

【検索情報】
検索クエリ: ${searchQuery}
検索日時: ${new Date().toLocaleString('ja-JP')}
結果件数: ${totalCount}件

【検索結果サマリー】
${results.slice(0, 5).map((result, index) => `
${index + 1}. ${result.name || '案件名なし'}
   発注機関: ${result.gove || '不明'}
   都道府県: ${result.prefe || '不明'}
   入札期限: ${result.biddate ? new Date(result.biddate).toLocaleDateString('ja-JP') : '不明'}
   内容: ${result.cont ? result.cont.substring(0, 150) + '...' : '詳細情報なし'}
`).join('')}

${results.length > 5 ? `他に ${results.length - 5} 件の案件があります` : ''}

【詳細データ】
検索結果の詳細データは以下のGoogle Spreadsheetでご確認いただけます：
${finalSpreadsheetUrl || 'スプレッドシート機能は一時的に無効化されています。'}

【Web検索結果】
ブラウザで検索結果を確認: ${searchUrl}

【お問い合わせ】
ご質問やご不明な点がございましたら、お気軽にお問い合わせください。

---
BidNavigater
https://biddnavigater.com
  `;
  
  return await sendEmail({
    to: userEmail,
    subject,
    text,
  });
};

// ルーティンワーク完了通知メール
export const sendRoutineWorkCompletionNotification = async (options: {
  userEmail: string;
  userName: string;
  searchQuery: string;
  resultCount: number;
  fileUrl?: string;
}) => {
  const { userEmail, userName, searchQuery, resultCount, fileUrl } = options;
  
  const subject = `【BidNavigater】ルーティンワーク完了通知 - ${searchQuery}`;
  
  const html = routineWorkCompletionEmailTemplate({
    name: userName,
    processedUsers: 1,
    successfulSearches: resultCount,
    totalSearches: resultCount,
    timestamp: new Date().toLocaleString('ja-JP'),
  });
  
  const text = `
BidNavigater ルーティンワーク完了通知

検索クエリ: ${searchQuery}
完了日時: ${new Date().toLocaleString('ja-JP')}
見つかった案件数: ${resultCount}件

${fileUrl ? `結果ファイル: ${fileUrl}` : ''}

---
BidNavigater
  `;
  
  return await sendEmail({
    to: userEmail,
    subject,
    html,
    text,
  });
};

// 週次ダイジェストメールの送信
export const sendWeeklyDigest = async (options: {
  userEmail: string;
  userName: string;
  weeklyStats: {
    totalSearches: number;
    totalResults: number;
    topKeywords: string[];
    newTenders: number;
  };
  recentTenders: Array<{
    name?: string;
    gove?: string;
    prefe?: string;
    biddate?: string;
    cont?: string;
  }>;
}) => {
  const { userEmail, userName, weeklyStats, recentTenders } = options;
  
  const subject = `【BidNavigater】週次ダイジェスト - ${new Date().toLocaleDateString('ja-JP')}`;
  
  const html = weeklyDigestEmailTemplate({
    name: userName,
    weeklyStats: {
      totalSearches: weeklyStats.totalSearches,
      totalHits: weeklyStats.totalResults,
      topKeywords: weeklyStats.topKeywords.map(kw => ({ keyword: kw, hits: 0 }))
    },
    period: new Date().toLocaleDateString('ja-JP'),
  });
  
  const text = `
BidNavigater 週次ダイジェスト

${userName}さん、今週もお疲れ様でした！

【今週の統計】
- 検索実行回数: ${weeklyStats.totalSearches}回
- 見つかった案件数: ${weeklyStats.totalResults}件
- 新規案件数: ${weeklyStats.newTenders}件

【人気キーワード】
${weeklyStats.topKeywords.join(', ')}

【最近の注目案件】
${recentTenders.slice(0, 3).map((tender, index) => `
${index + 1}. ${tender.name || '案件名なし'}
   発注機関: ${tender.gove || '不明'}
   都道府県: ${tender.prefe || '不明'}
   入札期限: ${tender.biddate ? new Date(tender.biddate).toLocaleDateString('ja-JP') : '不明'}
`).join('')}

詳細検索: ${process.env.NEXT_PUBLIC_APP_URL}/search

---
BidNavigater
  `;
  
  return await sendEmail({
    to: userEmail,
    subject,
    html,
    text,
  });
};

// 代理店招待メールの送信
export const sendAgentInvitationEmail = async (options: {
  contract_id: string;
  customer_email: string;
  customer_name?: string;
  agent_name: string;
  invitation_url: string;
  plan_type: string;
  monthly_fee: number;
}) => {
  const { customer_email, customer_name, agent_name, invitation_url, plan_type, monthly_fee } = options;
  
  const subject = `【BidNavigater】アカウント登録のご案内 - ${agent_name}様より`;
  
  const text = `
BidNavigater アカウント登録のご案内

${customer_name || 'お客様'}、こんにちは！

${agent_name}様より、BidNavigaterのご利用契約をいただき、ありがとうございます。

【契約内容】
プラン: ${plan_type}
月額料金: ¥${monthly_fee.toLocaleString()}
契約日: ${new Date().toLocaleString('ja-JP')}

【次のステップ】
以下のURLからアカウント登録を行ってください：

${invitation_url}

※このリンクは7日間有効です。
※リンクをクリックして、お客様ご自身でアカウント登録を行ってください。

【登録手順】
1. 上記URLをクリック
2. プライバシーポリシーと利用規約を確認
3. 基本情報（お名前、会社名等）を入力
4. パスワードを設定
5. プライバシーポリシーと利用規約に同意
6. 登録完了

【サポート】
ご不明な点がございましたら、以下までお問い合わせください：
- 代理店: ${agent_name}
- BidNavigaterサポート: support@biddnavigater.com

【サービス内容】
- 入札情報の高速検索
- キーワード登録による自動通知
- Google Spreadsheetでの結果管理
- メール通知機能

ご登録をお待ちしております。

---
BidNavigater
https://biddnavigater.com
  `;
  
  return await sendEmail({
    to: customer_email,
    subject,
    text,
  });
};

// お問い合わせメール送信
export const sendContactEmail = async (contactData: {
  name: string;
  email: string;
  company: string;
  phone: string;
  subject: string;
  category: string;
  message: string;
  timestamp: string;
}) => {
  try {
    const transporter = createTransporter();
    
    // カテゴリの日本語名を取得
    const categoryLabels: { [key: string]: string } = {
      general: '一般的なお問い合わせ',
      technical: '技術的な問題',
      billing: '料金・請求について',
      feature: '機能追加のご要望',
      partnership: 'パートナーシップ',
      other: 'その他'
    };

    const categoryLabel = categoryLabels[contactData.category] || contactData.category;

    // 管理者宛てメール
    const adminEmail = {
      to: process.env.ADMIN_EMAIL || 'admin@bidnavigater.com',
      subject: `【お問い合わせ】${contactData.subject}`,
      html: contactEmailTemplate({
        type: 'admin',
        name: contactData.name,
        email: contactData.email,
        company: contactData.company,
        phone: contactData.phone,
        subject: contactData.subject,
        category: categoryLabel,
        message: contactData.message,
        timestamp: contactData.timestamp
      })
    };

    // ユーザー宛て確認メール
    const userEmail = {
      to: contactData.email,
      subject: '【BidNavigater】お問い合わせを受け付けました',
      html: contactEmailTemplate({
        type: 'user',
        name: contactData.name,
        email: contactData.email,
        company: contactData.company,
        phone: contactData.phone,
        subject: contactData.subject,
        category: categoryLabel,
        message: contactData.message,
        timestamp: contactData.timestamp
      })
    };

    // メール送信
    await transporter.sendMail(adminEmail);
    await transporter.sendMail(userEmail);

    return { success: true };
  } catch (error) {
    console.error('お問い合わせメール送信エラー:', error);
    throw error;
  }
};

// メール配信設定の更新
export const updateEmailSettings = async (userId: string, settings: {
  searchNotifications: boolean;
  routineWorkNotifications: boolean;
  weeklyDigest: boolean;
}) => {
  try {
    const { supabase } = await import('@/lib/supabase');
    
    const { error } = await supabase
      .from('user_email_settings')
      .upsert({
        user_id: userId,
        search_notifications: settings.searchNotifications,
        routine_work_notifications: settings.routineWorkNotifications,
        weekly_digest: settings.weeklyDigest,
        updated_at: new Date().toISOString(),
      });
    
    if (error) {
      throw error;
    }
    
    return { success: true };
  } catch (error) {
    console.error('メール設定更新エラー:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// 契約通知メール送信
export const sendContractNotificationEmail = async (options: {
  customer_email: string;
  customer_name: string;
  agent_name: string;
  agent_company: string;
  plan_type: string;
  selling_price: number;
  contract_type: string;
}) => {
  try {
    const contractTypeLabels: { [key: string]: string } = {
      'online': 'オンライン',
      'phone': '電話',
      'offline': '対面'
    };

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">新規契約のご案内</h2>
        <p>${options.customer_name}様</p>
        <p>この度は、${options.agent_company}のサービスにお申し込みいただき、誠にありがとうございます。</p>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>契約詳細</h3>
          <p><strong>代理店:</strong> ${options.agent_name}（${options.agent_company}）</p>
          <p><strong>プラン:</strong> ${options.plan_type}</p>
          <p><strong>月額料金:</strong> ¥${options.selling_price.toLocaleString()}</p>
          <p><strong>契約方法:</strong> ${contractTypeLabels[options.contract_type] || options.contract_type}</p>
          <p><strong>契約日:</strong> ${new Date().toLocaleDateString('ja-JP')}</p>
        </div>
        
        <h3>今後の流れ</h3>
        <ol>
          <li>サービス開始の準備を進めさせていただきます</li>
          <li>初回請求書を送付いたします</li>
          <li>サービス開始のご案内をお送りします</li>
        </ol>
        
        <p>ご不明な点やご質問がございましたら、お気軽に${options.agent_name}までお問い合わせください。</p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="font-size: 12px; color: #6b7280;">
          このメールは自動送信されています。<br>
          ${options.agent_company} | ${options.agent_name}
        </p>
      </div>
    `;

    return await sendEmail({
      to: options.customer_email,
      subject: `新規契約のご案内 - ${options.plan_type}`,
      html,
    });
  } catch (error) {
    console.error('契約通知メール送信エラー:', error);
    throw error;
  }
};
