import { Plan } from './types';

export const INVESTMENT_PLANS: Plan[] = [
  { id: 1, name: 'Plan Débutant', price: 3500, dailyReturn: 400 },
  { id: 2, name: 'Plan Bronze', price: 8000, dailyReturn: 1000 },
  { id: 3, name: 'Plan Argent', price: 15000, dailyReturn: 1800 },
  { id: 4, name: 'Plan Or', price: 20000, dailyReturn: 2500 },
  { id: 5, name: 'Plan Platine', price: 30000, dailyReturn: 3800 },
  { id: 6, name: 'Plan Diamant', price: 80000, dailyReturn: 20000 },
  { id: 7, name: 'Plan Elite', price: 100000, dailyReturn: 50000 },
  { id: 11, name: 'Plan Ultime', price: 300000, dailyReturn: 100000 },
];

export const APP_CONFIG = {
  minDeposit: 3000,
  signupBonus: 500,
  minWithdraw: 1000,
  withdrawFeePercent: 15,
  withdrawHours: { start: 9, end: 17 },
  referralRates: {
    level1: 0.20,
    level2: 0.03,
    level3: 0.02
  }
};