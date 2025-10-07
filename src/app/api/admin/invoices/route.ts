import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 請求書一覧を取得
    const { data: invoices, error: invoicesError } = await supabase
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
      .order('created_at', { ascending: false });

    if (invoicesError) {
      throw invoicesError;
    }

    // データを整形
    const formattedInvoices = invoices.map(invoice => ({
      id: invoice.id,
      invoice_number: invoice.invoice_number,
      agent_id: invoice.agent_id,
      agent_name: invoice.agents.name,
      agent_company: invoice.agents.company_name,
      agent_email: invoice.agents.email,
      total_amount: invoice.total_amount,
      commission_amount: invoice.commission_amount,
      net_amount: invoice.net_amount,
      status: invoice.status,
      issue_date: invoice.issue_date,
      due_date: invoice.due_date,
      paid_date: invoice.paid_date,
      created_at: invoice.created_at,
      items: invoice.invoice_items || []
    }));

    return NextResponse.json({
      success: true,
      invoices: formattedInvoices
    });

  } catch (error) {
    console.error('請求書一覧取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '請求書一覧の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    if (action === 'create') {
      // 新しい請求書を作成
      const invoiceNumber = `INV-${Date.now()}`;
      
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber,
          agent_id: null, // 後で設定
          total_amount: 0,
          commission_amount: 0,
          net_amount: 0,
          status: 'draft',
          issue_date: new Date().toISOString(),
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30日後
        })
        .select()
        .single();

      if (invoiceError) {
        throw invoiceError;
      }

      return NextResponse.json({
        success: true,
        invoice
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    );

  } catch (error) {
    console.error('請求書作成エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '請求書の作成に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
