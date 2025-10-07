import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

interface AdminRegisterUserData {
  email: string;
  password: string;
  username: string;
  company_name: string;
  department?: string;
  company_url?: string;
  expertise_areas?: string[];
  subscription_plan_id?: string;
  subscription_status?: 'active' | 'trial' | 'inactive';
  subscription_start_date?: string;
  subscription_end_date?: string;
}

export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase not initialized' },
        { status: 500 }
      );
    }

    const userData: AdminRegisterUserData = await request.json();

    // 必須フィールドの検証
    if (!userData.email || !userData.password || !userData.username || !userData.company_name) {
      return NextResponse.json(
        { error: 'Missing required fields: email, password, username, company_name' },
        { status: 400 }
      );
    }

    // メールアドレスの重複チェック
    const { data: existingUser } = await supabase
      .from('user_profiles')
      .select('email')
      .eq('email', userData.email)
      .single();

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Supabase Authでユーザーを作成
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true, // メール確認をスキップ
    });

    if (authError) {
      console.error('Auth user creation error:', authError);
      return NextResponse.json(
        { error: 'Failed to create user account' },
        { status: 500 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: 'User creation failed' },
        { status: 500 }
      );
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
      return NextResponse.json(
        { error: 'Failed to create user profile' },
        { status: 500 }
      );
    }

    // サブスクリプション情報がある場合は作成
    if (userData.subscription_plan_id) {
      const { error: subscriptionError } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: authData.user.id,
          plan_id: userData.subscription_plan_id,
          status: userData.subscription_status || 'active',
          billing_cycle: 'monthly', // 代理店経由の場合は月額固定
          current_period_start: userData.subscription_start_date || new Date().toISOString(),
          current_period_end: userData.subscription_end_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30日後
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

      if (subscriptionError) {
        console.error('Subscription creation error:', subscriptionError);
        // エラーログは出力するが、ユーザー作成は成功とする
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: userData.email,
        username: userData.username,
        company_name: userData.company_name,
      },
      message: 'User registered successfully'
    });

  } catch (error) {
    console.error('Admin user registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
