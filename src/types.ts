/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AccountType = 'demo' | 'real';

export type StrategyId = 'matches' | 'differs' | 'even' | 'odd' | 'over' | 'under';

export type TradeDirection = 'buy' | 'sell';

export type TradeStatus = 'pending' | 'won' | 'lost';

export type StrategyMode = 'ai' | 'manual';

export interface StrategyConfig {
  id: StrategyId;
  name: string;
  description: string;
  aiConfidence?: number;
  expectedWinPercent: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  estimatedProfitPercent: number;
}

export interface Trade {
  id: string;
  timestamp: number;
  strategyId: StrategyId;
  strategyMode: StrategyMode;
  amount: number;
  multiplier: number;
  duration: number; // in seconds
  takeProfit?: number;
  stopLoss?: number;
  direction: TradeDirection;
  status: TradeStatus;
  profit: number;
  entryPrice: number;
  exitPrice?: number;
  digit?: number; // last digit that resolved the trade
  expectedWinPercent: number;
  aiConfidence?: number;
  accountType?: AccountType;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  method: 'stripe' | 'mobile_money';
  provider?: string; // M-Pesa, Airtel Money, etc.
  status: 'pending' | 'success' | 'failed';
  timestamp: number;
}

export interface MarketState {
  currentPrice: number;
  changePercent: number;
  trend: 'up' | 'down' | 'flat';
  high24h: number;
  low24h: number;
  lastDigits: number[]; // last 100 digits to calculate probabilites
}

export interface NotificationItem {
  id: string;
  type: 'info' | 'success' | 'error' | 'warning';
  title: string;
  message: string;
  timestamp: number;
}

export interface ProfileStats {
  winRate: number;
  totalTrades: number;
  totalWins: number;
  totalLosses: number;
  profit: number;
  loss: number;
  bestTrade: number;
  worstTrade: number;
}
