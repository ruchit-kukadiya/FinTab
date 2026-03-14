import { GoalsManager } from '@/features/goals/goals-manager';
import { getCurrentUser } from '@/lib/auth';
import { GoalRepository } from '@/services/repositories/goal-repository';

export default async function GoalsPage() {
  const { user, supabase } = await getCurrentUser();
  const repo = new GoalRepository(supabase);
  const { data } = await repo.listByUserId(user.id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Goals Tracking</h1>
        <p className="text-sm text-muted-foreground">Financial planning tools for short and long-term outcomes.</p>
      </div>
      <GoalsManager initialGoals={data ?? []} />
    </div>
  );
}
