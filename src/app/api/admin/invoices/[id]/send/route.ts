import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { sendInvoiceEmail } from '@/lib/email';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const invoiceId = params.id;

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 請求書情報を取得
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .select(`
        *,
        agents!inner (
          name,
          company_name,
          email
        ),
        invoice_items (
          id,
          customer_name,
          customer_email,
          service_period_start,
          service_period_end,
          amount,
          description
        )
      `)
      .eq('id', invoiceId)
      .single();

    if (invoiceError) {
      throw invoiceError;
    }

    if (!invoice) {
      return NextResponse.json(
        { success: false, error: '請求書が見つかりません' },
        { status: 404 }
      );
    }

    if (invoice.status !== 'draft') {
      return NextResponse.json(
        { success: false, error: '下書きの請求書のみ送信できます' },
        { status: 400 }
      );
    }

    // 請求書を送信済みに更新
    const { error: updateError } = await supabase
      .from('invoices')
      .update({ 
        status: 'sent',
        sent_at: new Date().toISOString()
      })
      .eq('id', invoiceId);

    if (updateError) {
      throw updateError;
    }

    // メール送信
    try {
      await sendInvoiceEmail({
        invoice_id: invoice.id,
        invoice_number: invoice.invoice_number,
        agent_email: invoice.agents.email,
        agent_name: invoice.agents.name,
        agent_company: invoice.agents.company_name,
        total_amount: invoice.total_amount,
        due_date: invoice.due_date,
        invoice_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/invoices/${invoice.id}/view`
      });
    } catch (emailError) {
      console.error('請求書メールの送信に失敗:', emailError);
      // メール送信失敗でもステータスは更新済みなので続行
    }

    return NextResponse.json({
      success: true,
      message: '請求書を送信しました'
    });

  } catch (error) {
    console.error('請求書送信エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '請求書の送信に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
