import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function GET(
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
          email,
          address,
          phone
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

    // PDFを生成
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4サイズ
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const { width, height } = page.getSize();
    const margin = 50;
    let yPosition = height - margin;

    // ヘッダー
    page.drawText('BidNavigater', {
      x: margin,
      y: yPosition,
      size: 24,
      font: boldFont,
      color: rgb(0.2, 0.6, 0.8)
    });

    yPosition -= 30;

    page.drawText('請求書', {
      x: margin,
      y: yPosition,
      size: 20,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    yPosition -= 40;

    // 請求書情報
    page.drawText(`請求書番号: ${invoice.invoice_number}`, {
      x: margin,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    page.drawText(`発行日: ${new Date(invoice.issue_date).toLocaleDateString('ja-JP')}`, {
      x: margin,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    page.drawText(`支払い期限: ${new Date(invoice.due_date).toLocaleDateString('ja-JP')}`, {
      x: margin,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    yPosition -= 40;

    // 代理店情報
    page.drawText('請求先', {
      x: margin,
      y: yPosition,
      size: 14,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    page.drawText(invoice.agents.company_name, {
      x: margin,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    yPosition -= 15;

    page.drawText(invoice.agents.name, {
      x: margin,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    yPosition -= 15;

    page.drawText(invoice.agents.email, {
      x: margin,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    yPosition -= 40;

    // 明細テーブル
    page.drawText('明細', {
      x: margin,
      y: yPosition,
      size: 14,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    yPosition -= 30;

    // テーブルヘッダー
    const tableY = yPosition;
    const col1 = margin;
    const col2 = margin + 200;
    const col3 = margin + 350;
    const col4 = margin + 450;

    page.drawText('顧客名', {
      x: col1,
      y: tableY,
      size: 10,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    page.drawText('サービス期間', {
      x: col2,
      y: tableY,
      size: 10,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    page.drawText('説明', {
      x: col3,
      y: tableY,
      size: 10,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    page.drawText('金額', {
      x: col4,
      y: tableY,
      size: 10,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    // 明細行
    invoice.invoice_items.forEach((item: any) => {
      page.drawText(item.customer_name, {
        x: col1,
        y: yPosition,
        size: 10,
        font: font,
        color: rgb(0, 0, 0)
      });

      page.drawText(
        `${new Date(item.service_period_start).toLocaleDateString('ja-JP')} - ${new Date(item.service_period_end).toLocaleDateString('ja-JP')}`,
        {
          x: col2,
          y: yPosition,
          size: 10,
          font: font,
          color: rgb(0, 0, 0)
        }
      );

      page.drawText(item.description, {
        x: col3,
        y: yPosition,
        size: 10,
        font: font,
        color: rgb(0, 0, 0)
      });

      page.drawText(`¥${item.amount.toLocaleString()}`, {
        x: col4,
        y: yPosition,
        size: 10,
        font: font,
        color: rgb(0, 0, 0)
      });

      yPosition -= 15;
    });

    yPosition -= 20;

    // 合計
    page.drawText('合計金額', {
      x: col3,
      y: yPosition,
      size: 12,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    page.drawText(`¥${invoice.total_amount.toLocaleString()}`, {
      x: col4,
      y: yPosition,
      size: 12,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    page.drawText('手数料', {
      x: col3,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    page.drawText(`¥${invoice.commission_amount.toLocaleString()}`, {
      x: col4,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    page.drawText('純利益', {
      x: col3,
      y: yPosition,
      size: 12,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    page.drawText(`¥${invoice.net_amount.toLocaleString()}`, {
      x: col4,
      y: yPosition,
      size: 12,
      font: boldFont,
      color: rgb(0, 0, 0)
    });

    // PDFをバイト配列に変換
    const pdfBytes = await pdfDoc.save();

    // レスポンスを返す
    return new NextResponse(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice_${invoice.invoice_number}.pdf"`,
        'Content-Length': pdfBytes.length.toString()
      }
    });

  } catch (error) {
    console.error('PDF生成エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'PDF生成に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
