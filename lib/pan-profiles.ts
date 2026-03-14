export interface PanProfile {
  pan: string;
  legalName: string;
  creditScore: number;
  risk: 'low' | 'medium' | 'high';
  savingsRatio: number;
  debtRatio: number;
  paymentHistory: number;
  utilization: number;
  monthlyIncome: number;
}

export const PAN_PROFILES: Record<string, PanProfile> = {
  ABCDE1234F: {
    pan: 'ABCDE1234F',
    legalName: 'Ruchit Kukadiya',
    creditScore: 742,
    risk: 'low',
    savingsRatio: 32,
    debtRatio: 18,
    paymentHistory: 95,
    utilization: 24,
    monthlyIncome: 85000,
  },
  PQRSX5678K: {
    pan: 'PQRSX5678K',
    legalName: 'Aarav Shah',
    creditScore: 618,
    risk: 'medium',
    savingsRatio: 18,
    debtRatio: 41,
    paymentHistory: 78,
    utilization: 49,
    monthlyIncome: 62000,
  },
};

export function normalizePan(value: string) {
  return value.trim().toUpperCase();
}

export function getPanProfile(pan: string) {
  return PAN_PROFILES[normalizePan(pan)] ?? null;
}

export function isValidPan(pan: string) {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(normalizePan(pan));
}
