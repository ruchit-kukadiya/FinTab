import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { goalSchema } from '@/lib/validations/schemas';
import { GoalRepository } from '@/services/repositories/goal-repository';

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = goalSchema.parse(await request.json());

    const repo = new GoalRepository(supabase);
    const { data, error } = await repo.create({
      user_id: user.id,
      goal_type: payload.goalType,
      target_amount: payload.targetAmount,
      current_amount: payload.currentAmount,
      deadline: payload.deadline,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ goal: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

