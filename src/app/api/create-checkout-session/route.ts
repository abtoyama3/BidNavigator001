import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { priceId, userId, billingCycle, userData, isSignUp } = await request.json();

    if (!priceId) {
      return NextResponse.json({ error: 'Missing priceId' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    let customerEmail: string;
    let metadata: any = {};

    if (isSignUp && userData) {
      // 新規登録の場合
      customerEmail = userData.email;
      metadata = {
        isSignUp: 'true',
        userData: JSON.stringify(userData),
        billingCycle: billingCycle || 'monthly',
      };
    } else {
      // 既存ユーザーの場合
      if (!userId || !billingCycle) {
        return NextResponse.json({ error: 'Missing required parameters for existing user' }, { status: 400 });
      }

      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('email, username')
        .eq('user_id', userId)
        .single();

      if (profileError || !profile) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      customerEmail = profile.email;
      metadata = {
        userId,
        billingCycle,
      };
    }

    // Stripe Checkout Sessionを作成
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/cancel`,
      customer_email: customerEmail,
      metadata,
    });

    return NextResponse.json({ sessionId: session.id });

  } catch (error) {
    console.error('Checkout session creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


