import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 同意記録の作成
export async function POST(request: NextRequest) {
  try {
    const { 
      userId, 
      contractId, 
      consentType, 
      version, 
      ipAddress, 
      userAgent 
    } = await request.json();

    if (!userId || !contractId || !consentType || !version) {
      return NextResponse.json({ 
        error: 'Required fields: userId, contractId, consentType, version' 
      }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 同意記録を作成
    const { data: consentRecord, error } = await supabase
      .from('consent_records')
      .insert({
        user_id: userId,
        contract_id: contractId,
        consent_type: consentType,
        version: version,
        ip_address: ipAddress,
        user_agent: userAgent,
        consented_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      consentRecord
    });

  } catch (error) {
    console.error('同意記録作成エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '同意記録の作成に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// 同意履歴の取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const contractId = searchParams.get('contract_id');
    const consentType = searchParams.get('consent_type');
    
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    let query = supabase
      .from('consent_records')
      .select('*')
      .order('consented_at', { ascending: false });

    if (userId) {
      query = query.eq('user_id', userId);
    }
    if (contractId) {
      query = query.eq('contract_id', contractId);
    }
    if (consentType) {
      query = query.eq('consent_type', consentType);
    }

    const { data: consentRecords, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      consentRecords
    });

  } catch (error) {
    console.error('同意履歴取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '同意履歴の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
