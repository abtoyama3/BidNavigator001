import { NextRequest, NextResponse } from 'next/server';
import { sendContactEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const {
      name,
      email,
      company,
      subject,
      category,
      message,
      phone
    } = await request.json();

    // バリデーション
    if (!name || !email || !subject || !category || !message) {
      return NextResponse.json({
        success: false,
        error: '必須項目が入力されていません'
      }, { status: 400 });
    }

    // メールアドレスの形式チェック
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({
        success: false,
        error: '正しいメールアドレスを入力してください'
      }, { status: 400 });
    }

    // お問い合わせメールを送信
    try {
      await sendContactEmail({
        name,
        email,
        company: company || '',
        phone: phone || '',
        subject,
        category,
        message,
        timestamp: new Date().toISOString()
      });

      return NextResponse.json({
        success: true,
        message: 'お問い合わせを受け付けました'
      });

    } catch (emailError) {
      console.error('お問い合わせメール送信エラー:', emailError);
      return NextResponse.json({
        success: false,
        error: 'メール送信に失敗しました。しばらく時間をおいて再度お試しください。'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('お問い合わせ処理エラー:', error);
    return NextResponse.json({
      success: false,
      error: 'サーバーエラーが発生しました'
    }, { status: 500 });
  }
}
