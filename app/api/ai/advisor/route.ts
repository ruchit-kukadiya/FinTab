import { NextResponse } from 'next/server';
import { advisorSchema } from '@/lib/validations/schemas';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { FinancialAccountRepository } from '@/services/repositories/financial-account-repository';
import { ConversationRepository } from '@/services/repositories/conversation-repository';
import { generateAdvisorResponse } from '@/services/ai-advisor-service';

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = advisorSchema.parse(await request.json());
    const accountRepo = new FinancialAccountRepository(supabase);
    const accountRes = await accountRepo.getByUserId(user.id);

    const account = accountRes.data ?? {
      monthly_income: 0,
      monthly_expense: 0,
      savings: 0,
      credit_score: 300,
    };

    const response = await generateAdvisorResponse({
      question: payload.question,
      monthlyIncome: account.monthly_income,
      monthlyExpense: account.monthly_expense,
      savings: account.savings,
      creditScore: account.credit_score,
    });

    const conversationRepo = new ConversationRepository(supabase);
    await conversationRepo.create({ user_id: user.id, question: payload.question, response });

    return NextResponse.json({ response });
  } catch (error) {
    console.error('AI advisor error', error);
    return NextResponse.json({ error: 'Failed to process advisor request' }, { status: 500 });
  }
}
