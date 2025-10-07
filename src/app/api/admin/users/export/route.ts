import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import * as XLSX from 'xlsx';

export async function POST(request: NextRequest) {
  try {
    const { userIds } = await request.json();

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // ユーザーデータを取得
    let query = supabase
      .from('user_profiles')
      .select(`
        *,
        user_subscriptions (
          id,
          status,
          billing_cycle,
          current_period_start,
          current_period_end
        ),
        payment_history (
          id,
          amount,
          payment_method,
          payment_status,
          payment_date
        )
      `)
      .order('created_at', { ascending: false });

    if (userIds && userIds.length > 0) {
      query = query.in('user_id', userIds);
    }

    const { data: profiles, error: profilesError } = await query;

    if (profilesError) {
      throw profilesError;
    }

    // 契約情報を取得
    const { data: contracts, error: contractsError } = await supabase
      .from('contracts')
      .select(`
        id,
        customer_email,
        selling_price,
        commission_rate,
        agents!inner (
          name
        )
      `);

    if (contractsError) {
      console.error('契約情報の取得に失敗:', contractsError);
    }

    // 契約情報をマップ
    const contractMap = new Map();
    if (contracts) {
      contracts.forEach(contract => {
        contractMap.set(contract.customer_email, {
          id: contract.id,
          agent_name: contract.agents.name,
          selling_price: contract.selling_price,
          commission_rate: contract.commission_rate
        });
      });
    }

    // Excel用のデータを準備
    const excelData = profiles.map(profile => {
      const subscription = profile.user_subscriptions?.[0];
      const latestPayment = profile.payment_history?.[0];
      const contract = contractMap.get(profile.email);

      return {
        'ユーザーID': profile.user_id,
        'メールアドレス': profile.email,
        'ユーザー名': profile.username,
        '会社名': profile.company_name,
        '部署': profile.department || '',
        '会社URL': profile.company_url || '',
        '得意分野': profile.expertise_areas?.join(', ') || '',
        '登録日': new Date(profile.created_at).toLocaleDateString('ja-JP'),
        'サブスクリプションステータス': subscription?.status || '未設定',
        '請求サイクル': subscription?.billing_cycle || '',
        '有効期限開始': subscription?.current_period_start ? new Date(subscription.current_period_start).toLocaleDateString('ja-JP') : '',
        '有効期限終了': subscription?.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString('ja-JP') : '',
        '最新決済金額': latestPayment?.amount || 0,
        '決済方法': latestPayment?.payment_method || '',
        '決済ステータス': latestPayment?.payment_status || '',
        '最新決済日': latestPayment?.payment_date ? new Date(latestPayment.payment_date).toLocaleDateString('ja-JP') : '',
        '登録方法': contract ? '代理店経由' : 'ダイレクト',
        '代理店名': contract?.agent_name || '',
        '販売価格': contract?.selling_price || '',
        '手数料率': contract?.commission_rate || ''
      };
    });

    // Excelファイルを生成
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'ユーザー一覧');

    // 列幅を設定
    const columnWidths = [
      { wch: 20 }, // ユーザーID
      { wch: 25 }, // メールアドレス
      { wch: 15 }, // ユーザー名
      { wch: 20 }, // 会社名
      { wch: 15 }, // 部署
      { wch: 30 }, // 会社URL
      { wch: 30 }, // 得意分野
      { wch: 12 }, // 登録日
      { wch: 15 }, // サブスクリプションステータス
      { wch: 12 }, // 請求サイクル
      { wch: 12 }, // 有効期限開始
      { wch: 12 }, // 有効期限終了
      { wch: 12 }, // 最新決済金額
      { wch: 15 }, // 決済方法
      { wch: 12 }, // 決済ステータス
      { wch: 12 }, // 最新決済日
      { wch: 12 }, // 登録方法
      { wch: 15 }, // 代理店名
      { wch: 12 }, // 販売価格
      { wch: 10 }  // 手数料率
    ];
    worksheet['!cols'] = columnWidths;

    // バイナリデータを生成
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // レスポンスを返す
    return new NextResponse(excelBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="users_${new Date().toISOString().split('T')[0]}.xlsx"`,
        'Content-Length': excelBuffer.length.toString()
      }
    });

  } catch (error) {
    console.error('Excel出力エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Excel出力に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
