import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const runId = searchParams.get('runId');
    
    if (!runId) {
      return NextResponse.json({ error: 'runId is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    // 実行レコードを取得
    const { data: runData, error: runError } = await supabase
      .from('routine_work_runs')
      .select('*')
      .eq('id', runId)
      .single();

    if (runError) {
      console.error('Error fetching run data:', runError);
      return NextResponse.json({ error: 'Run not found' }, { status: 404 });
    }

    // ユーザー結果を取得
    const { data: userResults, error: userResultsError } = await supabase
      .from('user_routine_results')
      .select('*')
      .eq('run_id', runId);

    if (userResultsError) {
      console.error('Error fetching user results:', userResultsError);
      return NextResponse.json({ error: 'User results not found' }, { status: 404 });
    }

    // キーワードヒット率を取得
    const { data: hitRates, error: hitRatesError } = await supabase
      .from('keyword_hit_rates')
      .select('*')
      .order('created_at', { ascending: false });

    if (hitRatesError) {
      console.error('Error fetching hit rates:', hitRatesError);
    }

    return NextResponse.json({
      success: true,
      runData,
      userResults,
      hitRates: hitRates || []
    });

  } catch (error) {
    console.error('Routine work results error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
