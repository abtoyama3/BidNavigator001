import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

// Google Drive API設定
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

// JWT認証の設定
const createJWT = () => {
  const credentials = {
    type: 'service_account',
    project_id: process.env.GOOGLE_DRIVE_PROJECT_ID,
    private_key_id: process.env.GOOGLE_DRIVE_PRIVATE_KEY_ID,
    private_key: process.env.GOOGLE_DRIVE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    client_email: process.env.GOOGLE_DRIVE_CLIENT_EMAIL,
    client_id: process.env.GOOGLE_DRIVE_CLIENT_ID,
    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    token_uri: 'https://oauth2.googleapis.com/token',
    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
    client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.GOOGLE_DRIVE_CLIENT_EMAIL}`,
  };

  return new JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: SCOPES,
  });
};

// Google Drive APIクライアントの作成
export const getDriveClient = () => {
  const auth = createJWT();
  return google.drive({ version: 'v3', auth });
};

// ファイルをGoogle Driveにアップロード
export const uploadToGoogleDrive = async (
  fileName: string,
  fileContent: string | Buffer,
  mimeType: string = 'text/csv',
  folderId?: string
) => {
  try {
    const drive = getDriveClient();
    
    const fileMetadata = {
      name: fileName,
      parents: folderId ? [folderId] : [process.env.GOOGLE_DRIVE_FOLDER_ID!],
    };

    const media = {
      mimeType,
      body: fileContent,
    };

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media,
      fields: 'id,name,webViewLink,webContentLink',
    });

    return {
      success: true,
      fileId: response.data.id,
      fileName: response.data.name,
      webViewLink: response.data.webViewLink,
      webContentLink: response.data.webContentLink,
    };
  } catch (error) {
    console.error('Google Driveアップロードエラー:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// CSVファイルの生成
export const generateCSV = (data: any[], headers: string[]) => {
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header] || '';
      // CSVの値をエスケープ
      if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',')
  );
  
  return [csvHeaders, ...csvRows].join('\n');
};

// 検索結果をGoogle Spreadsheetとしてアップロード
export const uploadSearchResultsToSpreadsheet = async (results: {
  searchQuery: string;
  results: any[];
  timestamp: string;
  userEmail?: string;
}) => {
  try {
    const fileName = `検索結果_${results.searchQuery}_${results.timestamp.replace(/[:.]/g, '-')}.csv`;
    
    // CSVデータの生成（日本語ヘッダー）
    const headers = [
      '案件名',
      '業務名',
      '所管',
      '内容',
      '入札期限',
      '都道府県',
      '発注機関',
      'キーワード',
      '詳細URL1',
      '詳細URL2',
    ];
    
    const csvData = results.results.map(result => [
      result.name || '',
      result.work || '',
      result.dep || '',
      result.cont || '',
      result.biddate || '',
      result.prefe || '',
      result.gove || '',
      result.skey || '',
      result.link1 || '',
      result.link2 || '',
    ]);
    
    const csvContent = generateCSV([...csvData], headers);
    
    // Google Driveにアップロード
    const uploadResult = await uploadToGoogleDrive(
      fileName,
      csvContent,
      'text/csv'
    );
    
    if (uploadResult.success) {
      // ファイルを共有可能に設定
      await shareFile(uploadResult.fileId!);
      
      // データベースにアップロード記録を保存
      const { supabase } = await import('@/lib/supabase');
      
      const { error } = await supabase
        .from('search_result_uploads')
        .insert({
          file_name: fileName,
          file_id: uploadResult.fileId,
          web_view_link: uploadResult.webViewLink,
          search_query: results.searchQuery,
          result_count: results.results.length,
          user_email: results.userEmail,
          created_at: new Date().toISOString(),
        });
      
      if (error) {
        console.error('アップロード記録の保存に失敗:', error);
      }
    }
    
    return uploadResult;
  } catch (error) {
    console.error('検索結果のスプレッドシートアップロードに失敗:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// ルーティンワーク結果のアップロード
export const uploadRoutineWorkResults = async (results: {
  searchQuery: string;
  results: any[];
  timestamp: string;
  userEmail?: string;
}) => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    const fileName = `入札情報検索結果_${timestamp}.csv`;
    
    // CSVデータの生成（日本語ヘッダー）
    const headers = [
      '案件名',
      '業務名',
      '所管',
      '内容',
      '入札期限',
      '都道府県',
      '発注機関',
      'キーワード',
      '詳細URL1',
      '詳細URL2',
      '都道府県・発注機関',
    ];
    
    const csvData = results.results.map(result => [
      result.name || '',
      result.work || '',
      result.dep || '',
      result.cont || '',
      result.biddate ? new Date(result.biddate).toLocaleDateString('ja-JP') : '',
      result.prefe || '',
      result.gove || '',
      Array.isArray(result.skey) ? result.skey.join(', ') : (result.skey || ''),
      result.link1 || '',
      result.link2 || '',
      result.prf_gov || '',
    ]);
    
    const csvContent = generateCSV(csvData, headers);
    
    // Google Driveにアップロード
    const uploadResult = await uploadToGoogleDrive(
      fileName,
      csvContent,
      'text/csv'
    );
    
    if (uploadResult.success) {
      // ファイルを共有可能に設定
      await shareFile(uploadResult.fileId!);
      
      // データベースにアップロード記録を保存
      const { supabase } = await import('@/lib/supabase');
      
      const { error } = await supabase
        .from('routine_work_uploads')
        .insert({
          file_name: fileName,
          file_id: uploadResult.fileId,
          web_view_link: uploadResult.webViewLink,
          search_query: results.searchQuery,
          result_count: results.results.length,
          user_email: results.userEmail,
          created_at: new Date().toISOString(),
        });
      
      if (error) {
        console.error('アップロード記録の保存に失敗:', error);
      }
    }
    
    return uploadResult;
  } catch (error) {
    console.error('ルーティンワーク結果のアップロードに失敗:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// ファイルの共有設定
export const shareFile = async (fileId: string, email?: string) => {
  try {
    const drive = getDriveClient();
    
    const permission = {
      type: email ? 'user' : 'anyone',
      role: 'reader',
      ...(email && { emailAddress: email }),
    };
    
    const response = await drive.permissions.create({
      fileId,
      requestBody: permission,
    });
    
    return {
      success: true,
      permissionId: response.data.id,
    };
  } catch (error) {
    console.error('ファイル共有設定エラー:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// フォルダの作成
export const createFolder = async (folderName: string, parentFolderId?: string) => {
  try {
    const drive = getDriveClient();
    
    const fileMetadata = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: parentFolderId ? [parentFolderId] : [process.env.GOOGLE_DRIVE_FOLDER_ID!],
    };
    
    const response = await drive.files.create({
      requestBody: fileMetadata,
      fields: 'id,name,webViewLink',
    });
    
    return {
      success: true,
      folderId: response.data.id,
      folderName: response.data.name,
      webViewLink: response.data.webViewLink,
    };
  } catch (error) {
    console.error('フォルダ作成エラー:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};
