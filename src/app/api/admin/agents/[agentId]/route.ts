import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// 代理店詳細取得
export async function GET(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params;
    
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: agent, error } = await supabase
      .from('agents')
      .select('*')
      .eq('id', agentId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: '代理店が見つかりません' }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json({
      success: true,
      agent
    });

  } catch (error) {
    console.error('代理店詳細取得エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '代理店の取得に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// 代理店情報更新
export async function PUT(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params;
    const data = await request.json();
    
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // バリデーション
    if (data.commission_rate !== undefined && (data.commission_rate < 0 || data.commission_rate > 100)) {
      return NextResponse.json({ 
        error: 'Commission rate must be between 0 and 100' 
      }, { status: 400 });
    }

    // 代理店情報更新
    const { data: agent, error } = await supabase
      .from('agents')
      .update({
        ...data,
        updated_at: new Date().toISOString()
      })
      .eq('id', agentId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: '代理店が見つかりません' }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json({
      success: true,
      agent
    });

  } catch (error) {
    console.error('代理店更新エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '代理店の更新に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// 代理店削除（論理削除）
export async function DELETE(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params;
    
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 代理店ステータスをinactiveに変更
    const { data: agent, error } = await supabase
      .from('agents')
      .update({
        status: 'inactive',
        updated_at: new Date().toISOString()
      })
      .eq('id', agentId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: '代理店が見つかりません' }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: '代理店を削除しました'
    });

  } catch (error) {
    console.error('代理店削除エラー:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '代理店の削除に失敗しました',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
