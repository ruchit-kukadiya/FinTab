import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, currency = 'INR', locale = 'en-IN') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function getFinancialHealthScore(payload: {
  savings: number;
  income: number;
  expense: number;
  creditScore: number;
}) {
  const savingsRatio = payload.income > 0 ? payload.savings / payload.income : 0;
  const expenseRatio = payload.income > 0 ? payload.expense / payload.income : 1;
  const creditNormalized = Math.min(Math.max((payload.creditScore - 300) / 550, 0), 1);

  const score = Math.round(
    100 *
      (0.4 * creditNormalized +
        0.35 * Math.min(Math.max(savingsRatio, 0), 1) +
        0.25 * (1 - Math.min(expenseRatio, 1))),
  );

  return Math.max(0, Math.min(100, score));
}

export function getRiskScore(payload: {
  creditScore: number;
  savingsRatio: number;
  expenseRatio: number;
  alertsCount: number;
  overdueGoals: number;
}) {
  const creditRisk = 1 - Math.min(Math.max((payload.creditScore - 300) / 550, 0), 1);
  const savingsRisk = 1 - Math.min(Math.max(payload.savingsRatio, 0), 1);
  const expenseRisk = Math.min(Math.max(payload.expenseRatio, 0), 1);
  const alertRisk = Math.min(payload.alertsCount / 8, 1);
  const goalRisk = Math.min(payload.overdueGoals / 4, 1);

  const score = Math.round(100 * (0.35 * creditRisk + 0.2 * savingsRisk + 0.2 * expenseRisk + 0.15 * alertRisk + 0.1 * goalRisk));
  return Math.max(0, Math.min(100, score));
}

export function getUnifiedFinancialHealthScore(payload: {
  creditScore: number;
  riskScore: number;
  savingsRatio: number;
  goalsCompletion: number;
}) {
  const credit = Math.min(Math.max((payload.creditScore - 300) / 550, 0), 1);
  const riskInversion = 1 - Math.min(Math.max(payload.riskScore / 100, 0), 1);
  const savings = Math.min(Math.max(payload.savingsRatio, 0), 1);
  const goals = Math.min(Math.max(payload.goalsCompletion, 0), 1);

  const score = Math.round(100 * (0.35 * credit + 0.25 * riskInversion + 0.2 * savings + 0.2 * goals));
  return Math.max(0, Math.min(100, score));
}
