export interface Plan {
  id: number;
  name: string;
  price: number;
  dailyReturn: number;
  duration?: number; // Infinite/undefined usually implies distinct logic, but generic here
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'user' | 'admin';
  balance: number;
  referralCode: string;
  referrerId?: string;
  investments: Investment[];
  joinDate: string;
}

export interface Investment {
  id: string;
  planId: number;
  startDate: string;
  lastClaimDate: string;
  totalEarned: number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'deposit' | 'withdrawal' | 'earning' | 'bonus' | 'investment';
  amount: number;
  date: string;
  status: 'pending' | 'completed' | 'rejected';
  method?: string; // T-Money, Flooz
}

export enum AppView {
  LANDING = 'LANDING',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  DASHBOARD = 'DASHBOARD',
  ADMIN = 'ADMIN'
}