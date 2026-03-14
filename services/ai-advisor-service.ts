import OpenAI from 'openai';
import { env } from '@/lib/env';

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

export interface AdvisorInput {
  question: string;
  monthlyIncome: number;
  monthlyExpense: number;
  savings: number;
  creditScore: number;
}

function buildFallbackAdvisorResponse(input: AdvisorInput) {
  const savingsRate = input.monthlyIncome > 0 ? Math.round((input.savings / input.monthlyIncome) * 100) : 0;
  const expenseRate = input.monthlyIncome > 0 ? Math.round((input.monthlyExpense / input.monthlyIncome) * 100) : 0;

  const tips: string[] = [];

  if (expenseRate > 70) {
    tips.push('Reduce discretionary spend by 8-12% this month to improve cash buffer.');
  } else {
    tips.push('Maintain current expense discipline and continue monthly category reviews.');
  }

  if (input.creditScore < 700) {
    tips.push('Keep credit utilization below 30% and avoid missed due dates for the next 90 days.');
  } else {
    tips.push('Preserve your score by keeping utilization under 25% and spacing new credit applications.');
  }

  if (savingsRate < 25) {
    tips.push('Automate a fixed transfer right after salary credit to raise savings consistency.');
  } else {
    tips.push('Increase long-term allocation while maintaining emergency fund coverage.');
  }

  return JSON.stringify({
    summary: 'Generated with temporary AI quota limits.',
    riskAnalysis: `Expense ratio is ${expenseRate}% and savings ratio is ${savingsRate}%. Credit score is ${input.creditScore}.`,
    improvementTips: tips,
    savingsPlan: 'Set a recurring auto-transfer and target an additional 5-8% savings over the next 2 cycles.',
  });
}

export async function generateAdvisorResponse(input: AdvisorInput) {
  const prompt = [
    'Act as a financial advisor.',
    'Analyze:',
    '- Income',
    '- Expenses',
    '- Savings',
    '- Credit score',
    'Return JSON with keys: summary, riskAnalysis, improvementTips, savingsPlan.',
    `Data: income=${input.monthlyIncome}, expense=${input.monthlyExpense}, savings=${input.savings}, creditScore=${input.creditScore}`,
    `User question: ${input.question}`,
  ].join('\n');

  try {
    const completion = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are a precise financial wellness advisor. Keep recommendations actionable.' },
        { role: 'user', content: prompt },
      ],
    });

    return completion.choices[0]?.message?.content ?? '{"summary":"No response generated"}';
  } catch (error) {
    // Graceful degradation: keep advisor usable when OpenAI quota is temporarily exhausted.
    if (error instanceof OpenAI.APIError && (error.status === 429 || error.code === 'insufficient_quota')) {
      console.warn('OpenAI quota exceeded. Returning fallback advisor response.');
      return buildFallbackAdvisorResponse(input);
    }

    throw error;
  }
}
