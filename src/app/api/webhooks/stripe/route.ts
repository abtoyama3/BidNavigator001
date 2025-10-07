import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (!supabase) {
    return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const isSignUp = session.metadata?.isSignUp === 'true';
        const userDataStr = session.metadata?.userData;
        const userId = session.metadata?.userId;
        const billingCycle = session.metadata?.billingCycle;

        if (isSignUp && userDataStr) {
          // 新規登録の場合
          const userData = JSON.parse(userDataStr);
          
          // Supabase Authでユーザーを作成
          const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: userData.email,
            password: userData.password,
            email_confirm: true,
          });

          if (authError) {
            console.error('Auth user creation error:', authError);
            break;
          }

          if (!authData.user) {
            console.error('User creation failed');
            break;
          }

          // ユーザープロフィールを作成
          const { error: profileError } = await supabase
            .from('user_profiles')
            .insert({
              user_id: authData.user.id,
              email: userData.email,
              username: userData.username,
              company_name: userData.company_name,
              department: userData.department,
              company_url: userData.company_url,
              expertise_areas: userData.expertise_areas || [],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });

          if (profileError) {
            console.error('Profile creation error:', profileError);
            // 作成されたユーザーを削除
            await supabase.auth.admin.deleteUser(authData.user.id);
            break;
          }

          // サブスクリプション情報を保存
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          );

          const price = await stripe.prices.retrieve(subscription.items.data[0].price.id);
          const product = await stripe.products.retrieve(price.product as string);

          // 1年後の有効期限を計算
          const oneYearLater = new Date();
          oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

          const { error: subError } = await supabase
            .from('user_subscriptions')
            .insert({
              user_id: authData.user.id,
              plan_id: product.id,
              status: 'active',
              billing_cycle: billingCycle || 'monthly',
              current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
              current_period_end: oneYearLater.toISOString(), // 1年後の有効期限
              stripe_subscription_id: subscription.id,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });

          if (subError) {
            console.error('Subscription creation error:', subError);
          }

          // 支払い履歴を保存
          const { error: paymentError } = await supabase
            .from('payment_history')
            .insert({
              user_id: authData.user.id,
              amount: price.unit_amount || 0,
              currency: price.currency,
              payment_method: 'stripe',
              stripe_payment_intent_id: session.payment_intent as string,
              payment_status: 'completed',
              payment_date: new Date().toISOString(),
            });

          if (paymentError) {
            console.error('Payment history creation error:', paymentError);
          }

          console.log('New user registered successfully:', authData.user.id);
          break;
        }

        // 既存ユーザーの場合
        if (!userId || !billingCycle) {
          console.error('Missing metadata in checkout session');
          break;
        }

        // サブスクリプションを取得
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );

        // プランを取得
        const price = await stripe.prices.retrieve(subscription.items.data[0].price.id);
        const product = await stripe.products.retrieve(price.product as string);

        // データベースにサブスクリプションを保存
        const { error: subError } = await supabase
          .from('user_subscriptions')
          .insert({
            user_id: userId,
            plan_id: product.id, // 実際の実装ではプランIDをマッピング
            status: 'active',
            billing_cycle: billingCycle,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            stripe_subscription_id: subscription.id,
          });

        if (subError) {
          console.error('Subscription creation error:', subError);
        }

        // 支払い履歴を保存
        const { error: paymentError } = await supabase
          .from('payment_history')
          .insert({
            user_id: userId,
            amount: price.unit_amount || 0,
            currency: price.currency,
            payment_method: 'stripe',
            stripe_payment_intent_id: session.payment_intent as string,
            payment_status: 'completed',
            payment_date: new Date().toISOString(),
          });

        if (paymentError) {
          console.error('Payment history creation error:', paymentError);
        }

        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = invoice.subscription as string;

        // サブスクリプションを取得
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const userId = subscription.metadata?.userId;

        if (!userId) {
          console.error('Missing userId in subscription metadata');
          break;
        }

        // 支払い履歴を保存
        const { error: paymentError } = await supabase
          .from('payment_history')
          .insert({
            user_id: userId,
            amount: invoice.amount_paid,
            currency: invoice.currency,
            payment_method: 'stripe',
            stripe_payment_intent_id: invoice.payment_intent as string,
            payment_status: 'completed',
            payment_date: new Date().toISOString(),
          });

        if (paymentError) {
          console.error('Payment history creation error:', paymentError);
        }

        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId;

        if (!userId) {
          console.error('Missing userId in subscription metadata');
          break;
        }

        // サブスクリプションを無効化
        const { error: subError } = await supabase
          .from('user_subscriptions')
          .update({ status: 'cancelled' })
          .eq('stripe_subscription_id', subscription.id);

        if (subError) {
          console.error('Subscription cancellation error:', subError);
        }

        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}


