import { NextRequest, NextResponse } from 'next/server';
import { sendContractNotificationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      type,
      to,
      customer_name,
      agent_name,
      agent_company,
      plan_type,
      selling_price,
      contract_type
    } = body;

    if (!type || !to) {
      return NextResponse.json(
        { error: '通知タイプと送信先メールアドレスは必須です' },
        { status: 400 }
      );
    }

    // 契約作成通知の場合
    if (type === 'contract_created') {
      await sendContractNotificationEmail({
        customer_email: to,
        customer_name: customer_name || 'お客様',
        agent_name: agent_name || '代理店',
        agent_company: agent_company || '代理店',
        plan_type: plan_type || '標準プラン',
        selling_price: selling_price || 0,
        contract_type: contract_type || 'online'
      });

      return NextResponse.json({
        success: true,
        message: '契約通知メールを送信しました'
      });
    }

    return NextResponse.json(
      { error: 'サポートされていない通知タイプです' },
      { status: 400 }
    );

  } catch (error) {
    console.error('通知メール送信エラー:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'メール送信に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
