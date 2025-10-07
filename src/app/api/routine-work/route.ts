import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { searchClient } from '@/lib/algolia-config';
import { uploadRoutineWorkResults } from '@/lib/google-drive';
import { sendRoutineWorkCompletionNotification } from '@/lib/email';

// searchClientは algolia-config.ts からインポート

export async function POST(request: NextRequest) {
  try {
    console.log('Routine work API called');
    
    // 認証チェック（管理者権限が必要）
    const authHeader = request.headers.get('authorization');
    const expectedSecret = process.env.ROUTINE_WORK_SECRET || 'test-secret-key';
    
    if (authHeader !== `Bearer ${expectedSecret}`) {
      console.log('認証エラー:', { 
        received: authHeader, 
        expected: `Bearer ${expectedSecret}`,
        envVar: process.env.ROUTINE_WORK_SECRET 
      });
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!supabase) {
      console.log('Supabase not initialized');
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    console.log('Starting routine work process');

    // ルーティンワーク実行レコードを作成
    console.log('Creating routine work run record');
    const runId = `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const { data: runData, error: runError } = await supabase
      .from('routine_work_runs')
      .insert({
        run_id: runId,
        status: 'running',
        total_users: 0,
        processed_users: 0,
        failed_users: [], // 配列として定義
        run_date: new Date().toISOString().split('T')[0], // run_dateカラムを使用
      })
      .select()
      .single();

    if (runError) {
      console.error('Error creating run record:', runError);
      throw runError;
    }
    
    console.log('Run record created:', runData);

    // テスト用: user_keywordsテーブルから直接ユーザーを取得
    console.log('Fetching user keywords data');
    const { data: userKeywordsData, error: userKeywordsError } = await supabase
      .from('user_keywords')
      .select('user_id, keywords, not_keywords');

    if (userKeywordsError) {
      console.error('Error fetching user keywords:', userKeywordsError);
      throw userKeywordsError;
    }
    
    console.log('User keywords data:', userKeywordsData);

    // テストユーザーを作成（実際の運用では profiles テーブルから取得）
    const users = userKeywordsData?.map((uk: any) => ({
      id: uk.user_id,
      username: `User-${uk.user_id}`,
      email: `test-${uk.user_id}@example.com`,
      user_keywords: uk
    })) || [];

    // 実行レコードを更新
    await supabase
      .from('routine_work_runs')
      .update({ total_users: users.length })
      .eq('id', runData.id);

    // 各ユーザーに対して検索を実行
    for (const user of users) {
      try {
        // ユーザーのキーワードを整理（user_keywordsテーブルの構造に対応）
        // user_keywordsテーブルはkeywordsとnot_keywordsの配列として保存されている
        const keywords = user.user_keywords?.keywords || [];
        const notKeywords = user.user_keywords?.not_keywords || [];

        // キーワードごとに個別検索を実行（各キーワードで独立した検索コマンドを作成）
        const allSearchResults: any[] = [];
        const searchCommands: Array<{keyword: string, query: string, results: any[]}> = [];
        
        for (const keyword of keywords) {
          // NOTキーワードを検索クエリに組み込み
          const notQuery = notKeywords.length > 0 
            ? ` ${notKeywords.map(notKw => ` -${notKw}`).join('')}`
            : '';
          
          const searchQuery = `"${keyword}"${notQuery}`;
          
          try {
            console.log(`キーワード "${keyword}" の検索コマンドを実行中: ${searchQuery}`);
            console.log('Algolia環境変数チェック:', {
              appId: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID ? '設定済み' : '未設定',
              searchKey: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY ? '設定済み' : '未設定',
              indexName: process.env.NEXT_PUBLIC_ALGOLIA_INDEX ? '設定済み' : '未設定'
            });
            
            const searchResults = await searchClient.search([
              {
                indexName: process.env.NEXT_PUBLIC_ALGOLIA_INDEX!,
                query: searchQuery,
                hitsPerPage: 100,
                attributesToRetrieve: [
                  'objectID',
                  'name_text',
                  'work_text',
                  'dep_text',
                  'cont_text',
                  'biddate_text',
                  'prefe_text',
                  'gove_text',
                  'skey_text',
                  'link1_text',
                  'link2_text',
                  'prf_gov_text'
                ]
              }
            ]);

            const hits = searchResults.results[0]?.hits || [];
            console.log(`Algolia検索結果: ${hits.length}件のヒット`);
            if (hits.length > 0) {
              console.log('最初の検索結果サンプル:', hits[0]);
            }
            
        // 各キーワードの検索結果を記録
        searchCommands.push({
          keyword: keyword,
          query: searchQuery,
          results: hits
        });
        
        // キーワードヒット率を記録
        try {
          console.log(`キーワードヒット率を記録中: ${keyword} - ${hits.length}件`);
          await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'}/api/keyword-hit-rates`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: user.id,
              keyword: keyword,
              hitCount: hits.length,
              searchCount: 1
            }),
          });
          console.log(`キーワードヒット率記録完了: ${keyword}`);
        } catch (hitRateError) {
          console.error(`キーワードヒット率記録エラー for keyword "${keyword}":`, hitRateError);
        }
        
        // 重複を避けるため、objectIDで管理
        const newHits = hits.filter((hit: any) => 
          !allSearchResults.some(existing => existing.objectID === hit.objectID)
        );
        
        allSearchResults.push(...newHits);
        
        console.log(`キーワード "${keyword}" の検索完了: ${hits.length}件の結果`);
          } catch (searchError) {
            console.error(`Search error for keyword "${keyword}":`, searchError);
            
            // エラーが発生したキーワードも記録
            searchCommands.push({
              keyword: keyword,
              query: searchQuery,
              results: []
            });
            
            // エラーが発生したキーワードのヒット率も記録（0件）
            try {
              await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'}/api/keyword-hit-rates`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  userId: user.id,
                  keyword: keyword,
                  hitCount: 0,
                  searchCount: 1
                }),
              });
            } catch (hitRateError) {
              console.error(`キーワードヒット率記録エラー for keyword "${keyword}":`, hitRateError);
            }
          }
        }
        
        // 検索コマンドの詳細をログ出力
        console.log(`ユーザー ${user.username} の検索コマンド一覧:`);
        searchCommands.forEach((cmd, index) => {
          console.log(`  ${index + 1}. キーワード: "${cmd.keyword}"`);
          console.log(`     クエリ: "${cmd.query}"`);
          console.log(`     結果数: ${cmd.results.length}件`);
        });

        // 結果を入札期限でソート（新しい順）
        const filteredHits = allSearchResults.sort((a, b) => {
          const dateA = new Date(a.biddate_text || '1900-01-01');
          const dateB = new Date(b.biddate_text || '1900-01-01');
          return dateB.getTime() - dateA.getTime();
        });

        // Google Driveにアップロード（一時的に無効化）
        const uploadResult = { success: false, webViewLink: null };
        // const uploadResult = await uploadRoutineWorkResults({
        //   searchQuery: keywords.join(' '),
        //   results: filteredHits,
        //   timestamp: new Date().toISOString(),
        //   userEmail: user.email,
        // });

        // 結果をデータベースに保存（検索コマンド情報も含める）
        await supabase
          .from('user_routine_results')
          .insert({
            run_id: runData.id,
            user_id: user.id,
            search_results_count: filteredHits.length,
            excel_file_path: uploadResult.success ? uploadResult.webViewLink : null,
            email_sent: false,
            search_commands: searchCommands, // 各キーワードの検索コマンド情報を保存
            total_keywords: keywords.length,
            successful_keywords: searchCommands.filter(cmd => cmd.results.length > 0).length,
            failed_keywords: searchCommands.filter(cmd => cmd.results.length === 0).length,
          });

        // メール通知を送信（一時的に無効化）
        // if (uploadResult.success) {
        //   await sendRoutineWorkCompletionNotification({
        //     userEmail: user.email,
        //     userName: user.username,
        //     searchQuery: keywords.join(' '),
        //     resultCount: filteredHits.length,
        //     fileUrl: uploadResult.webViewLink,
        //     searchCommands: searchCommands, // 検索コマンドの詳細情報を追加
        //     totalKeywords: keywords.length,
        //     successfulKeywords: searchCommands.filter(cmd => cmd.results.length > 0).length,
        //     failedKeywords: searchCommands.filter(cmd => cmd.results.length === 0).length,
        //   });

        //   // メール送信フラグを更新
        //   await supabase
        //     .from('user_routine_results')
        //     .update({ email_sent: true })
        //     .eq('run_id', runData.id)
        //     .eq('user_id', user.id);
        // }

        // 実行レコードを更新
        await supabase
          .from('routine_work_runs')
          .update({ processed_users: runData.processed_users + 1 })
          .eq('id', runData.id);

      } catch (userError) {
        console.error(`User ${user.id} processing error:`, userError);
        
        // エラーを記録
        await supabase
          .from('user_routine_results')
          .insert({
            run_id: runData.id,
            user_id: user.id,
            search_results_count: 0,
            error_message: userError instanceof Error ? userError.message : 'Unknown error',
          });

        // 失敗カウントを更新
        await supabase
          .from('routine_work_runs')
          .update({ 
            failed_users: [...(runData.failed_users || []), user.id],
            processed_users: (runData.processed_users || 0) + 1
          })
          .eq('id', runData.id);
      }
    }

    // 実行完了
    await supabase
      .from('routine_work_runs')
      .update({ 
        status: 'completed'
      })
      .eq('id', runData.id);

    return NextResponse.json({ 
      success: true, 
      runId: runData.id,
      processedUsers: users.length 
    });

  } catch (error) {
    console.error('Routine work error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      }, 
      { status: 500 }
    );
  }
}

// 不要な関数を削除（Google Drive連携は lib/google-drive.ts で実装済み）


