import { z } from 'zod';

export const onboardingSchema = z.object({
  fullName: z.string().min(2),
  incomeRange: z.string().min(1),
  financialGoal: z.string().min(3),
  riskLevel: z.enum(['low', 'medium', 'high']),
  monthlyIncome: z.coerce.number().min(0),
  monthlyExpense: z.coerce.number().min(0),
  savings: z.coerce.number().min(0),
  creditScore: z.coerce.number().min(300).max(850),
});

export const goalSchema = z.object({
  goalType: z.string().min(2),
  targetAmount: z.coerce.number().min(1),
  currentAmount: z.coerce.number().min(0).default(0),
  deadline: z.string().min(1),
});

export const advisorSchema = z.object({
  question: z.string().min(5),
});

export const identityUploadSchema = z.object({
  documentType: z.enum(['pan', 'aadhaar', 'selfie']),
});

export const updateGoalSchema = z.object({
  goalType: z.string().min(2).optional(),
  currentAmount: z.coerce.number().min(0).optional(),
  targetAmount: z.coerce.number().min(1).optional(),
  deadline: z.string().optional(),
});
