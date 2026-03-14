import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

function getBureauDelta(bureau: string) {
  if (bureau === 'experian') return 6;
  if (bureau === 'crif') return -2;
  return 3;
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = (await request.json()) as { bureau?: string };
    const bureau = body.bureau?.toLowerCase() ?? 'cibil';

    const { data: creditProfile } = await supabase
      .from('credit_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    const currentScore = creditProfile?.score ?? 650;
    const drift = Math.floor(Math.random() * 7) - 2;
    const updatedScore = Math.max(300, Math.min(900, currentScore + getBureauDelta(bureau) + drift));

    const updatedUtilization = Math.max(8, Math.min(95, (creditProfile?.credit_utilization ?? 34) - Math.floor(Math.random() * 3) + 1));
    const updatedPayment = Math.max(65, Math.min(99, (creditProfile?.payment_history ?? 86) + Math.floor(Math.random() * 3) - 1));

    const riskCategory = updatedScore >= 740 ? 'low' : updatedScore >= 670 ? 'medium' : 'high';

    const { data, error } = await supabase
      .from('credit_profiles')
      .upsert(
        {
          user_id: user.id,
          score: updatedScore,
          payment_history: updatedPayment,
          credit_utilization: updatedUtilization,
          risk_category: riskCategory,
        },
        { onConflict: 'user_id' },
      )
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json({ profile: data, bureau });
  } catch {
    return NextResponse.json({ error: 'Unable to refresh credit data' }, { status: 500 });
  }
}
