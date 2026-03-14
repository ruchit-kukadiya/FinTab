import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '../types/database';

const seedEnv = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

const env = seedEnv.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
});

async function main() {
  const admin = createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const email = 'ruchit.kukadiya@bacancy.com';
  const password = 'password123';
  const pan = 'ABCDE1234F';

  const userRes = await admin.auth.admin.listUsers();
  const existing = userRes.data.users.find((u) => u.email === email);

  let userId = existing?.id;

  if (!userId) {
    const created = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (created.error || !created.data.user) {
      throw new Error(created.error?.message ?? 'Failed to create demo user');
    }

    userId = created.data.user.id;
  }

  await admin.from('profiles').upsert(
    {
      user_id: userId,
      full_name: 'Ruchit Kukadiya',
      income_range: '₹50k - ₹1L',
      financial_goal: 'Build resilient emergency and investment habits',
      risk_level: 'low',
    },
    { onConflict: 'user_id' },
  );

  await admin.from('financial_accounts').upsert(
    {
      user_id: userId,
      monthly_income: 85000,
      monthly_expense: 52000,
      savings: 180000,
      credit_score: 742,
    },
    { onConflict: 'user_id' },
  );

  await admin.from('credit_profiles').upsert(
    {
      user_id: userId,
      score: 742,
      payment_history: 95,
      credit_utilization: 24,
      risk_category: 'low',
    },
    { onConflict: 'user_id' },
  );

  await admin.from('ai_conversations').delete().eq('user_id', userId);
  await admin.from('alerts').delete().eq('user_id', userId);
  await admin.from('goals').delete().eq('user_id', userId);
  await admin.from('identity_documents').delete().eq('user_id', userId);

  await admin.from('identity_documents').insert({
    user_id: userId,
    document_type: 'pan',
    file_url: `pan://${pan}`,
    verification_status: 'verified',
  });

  await admin.from('ai_conversations').insert([
    {
      user_id: userId,
      question: 'How should I rebalance my budget this month?',
      response:
        'Your spending increased in discretionary categories. Shift 8% into automated savings and maintain utilization below 30% to preserve score momentum.',
    },
    {
      user_id: userId,
      question: 'What should I focus on to improve my financial health score?',
      response:
        'Maintain repayment consistency, cap non-essential spending, and top up your emergency fund to 4 months of expenses for stronger resilience.',
    },
  ]);

  await admin.from('alerts').insert([
    {
      user_id: userId,
      type: 'Spending trend',
      message: 'Spending increased 12% this month',
      severity: 'medium',
    },
    {
      user_id: userId,
      type: 'Credit improvement',
      message: 'Credit utilization improved',
      severity: 'low',
    },
    {
      user_id: userId,
      type: 'AI recommendation',
      message: 'AI suggests increasing savings by 8%',
      severity: 'medium',
    },
  ]);

  await admin.from('goals').insert([
    {
      user_id: userId,
      goal_type: 'Emergency fund',
      target_amount: 300000,
      current_amount: 180000,
      deadline: '2026-12-31',
    },
    {
      user_id: userId,
      goal_type: 'New laptop fund',
      target_amount: 120000,
      current_amount: 45000,
      deadline: '2026-10-31',
    },
    {
      user_id: userId,
      goal_type: 'Investment goal',
      target_amount: 250000,
      current_amount: 65000,
      deadline: '2027-03-31',
    },
  ]);

  console.log('Seed complete: ruchit.kukadiya@bacancy.com / password123');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
