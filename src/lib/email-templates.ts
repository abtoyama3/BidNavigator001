// バックアップファイル - email-templates.tsの内容をコピー
export const welcomeEmailTemplate = (name: string, verificationLink: string) => {
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>BidNavigater アカウント確認</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>BidNavigater</h1>
        </div>
        <div class="content">
            <h2>アカウント確認のお願い</h2>
            <p>${name}さん、BidNavigaterにご登録いただき、ありがとうございます。</p>
            <p>アカウントを有効化するために、以下のボタンをクリックしてください：</p>
            <p style="text-align: center;">
                <a href="${verificationLink}" class="button">アカウントを確認する</a>
            </p>
            <p>このリンクは24時間で期限切れになります。</p>
            <p>もしこのメールに心当たりがない場合は、このメールを無視してください。</p>
        </div>
        <div class="footer">
            <p>© 2024 BidNavigater. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
  `;
};

// お問い合わせメールテンプレート
export const contactEmailTemplate = (options: {
  type: 'admin' | 'user';
  name: string;
  email: string;
  company: string;
  phone: string;
  subject: string;
  category: string;
  message: string;
  timestamp: string;
}) => {
  const { type, name, email, company, phone, subject, category, message, timestamp } = options;
  
  const isAdmin = type === 'admin';
  const title = isAdmin ? '【お問い合わせ受付】' : '【お問い合わせ確認】';
  const greeting = isAdmin ? '新しいお問い合わせが届きました' : `${name}さん、お問い合わせありがとうございます`;
  
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .info-table td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
        .info-table td:first-child { font-weight: bold; width: 120px; }
        .message-box { background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #2563eb; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${title}</h1>
        </div>
        <div class="content">
            <h2>${greeting}</h2>
            
            <table class="info-table">
                <tr><td>お名前</td><td>${name}</td></tr>
                <tr><td>メールアドレス</td><td>${email}</td></tr>
                <tr><td>会社名</td><td>${company}</td></tr>
                <tr><td>電話番号</td><td>${phone}</td></tr>
                <tr><td>件名</td><td>${subject}</td></tr>
                <tr><td>カテゴリ</td><td>${category}</td></tr>
                <tr><td>送信日時</td><td>${timestamp}</td></tr>
            </table>
            
            <h3>お問い合わせ内容</h3>
            <div class="message-box">
                ${message.replace(/\n/g, '<br>')}
            </div>
            
            ${!isAdmin ? '<p>内容を確認いたしましたら、改めてご連絡いたします。</p>' : ''}
        </div>
        <div class="footer">
            <p>© 2024 BidNavigater. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
  `;
};

// ルーティンワーク完了メールテンプレート
export const routineWorkCompletionEmailTemplate = (options: {
  name: string;
  processedUsers: number;
  successfulSearches: number;
  totalSearches: number;
  timestamp: string;
}) => {
  const { name, processedUsers, successfulSearches, totalSearches, timestamp } = options;
  
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>ルーティンワーク完了通知</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .stats-box { background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #2563eb; margin: 15px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>ルーティンワーク完了</h1>
        </div>
        <div class="content">
            <h2>${name}さん、ルーティンワークが完了しました</h2>
            
            <div class="stats-box">
                <h3>処理結果</h3>
                <p><strong>処理ユーザー数:</strong> ${processedUsers}名</p>
                <p><strong>成功検索数:</strong> ${successfulSearches}件</p>
                <p><strong>総検索数:</strong> ${totalSearches}件</p>
                <p><strong>完了時刻:</strong> ${timestamp}</p>
            </div>
            
            <p>すべてのユーザーのキーワード検索が正常に完了しました。</p>
        </div>
        <div class="footer">
            <p>© 2024 BidNavigater. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
  `;
};

// 週次ダイジェストメールテンプレート
export const weeklyDigestEmailTemplate = (options: {
  name: string;
  weeklyStats: {
    totalSearches: number;
    totalHits: number;
    topKeywords: Array<{keyword: string; hits: number}>;
  };
  period: string;
}) => {
  const { name, weeklyStats, period } = options;
  
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>週次レポート - BidNavigater</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .stats-box { background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #2563eb; margin: 15px 0; }
        .keyword-item { padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>週次レポート</h1>
        </div>
        <div class="content">
            <h2>${name}さん、${period}の週次レポートです</h2>
            
            <div class="stats-box">
                <h3>今週の統計</h3>
                <p><strong>総検索数:</strong> ${weeklyStats.totalSearches}件</p>
                <p><strong>総ヒット数:</strong> ${weeklyStats.totalHits}件</p>
            </div>
            
            <div class="stats-box">
                <h3>トップキーワード</h3>
                ${weeklyStats.topKeywords.map(kw => 
                  `<div class="keyword-item">
                    <strong>${kw.keyword}</strong> - ${kw.hits}件
                  </div>`
                ).join('')}
            </div>
        </div>
        <div class="footer">
            <p>© 2024 BidNavigater. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
  `;
};