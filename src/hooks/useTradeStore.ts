/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  AccountType, 
  Trade, 
  Transaction, 
  NotificationItem, 
  StrategyId, 
  StrategyMode, 
  TradeDirection,
  MarketState
} from '../types';
import { sound } from '../utils/sound';
import { ASSETS_LIST, INITIAL_PRICE_MAP, DECIMALS_MAP, getAssetById } from '../utils/marketData';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';

export const getTodayDateString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

export const getDailyLimit = (lastDepositAmount: number): number | 'unlimited' => {
  if (lastDepositAmount >= 200) return 'unlimited';
  if (lastDepositAmount >= 100) return 50;
  if (lastDepositAmount >= 50) return 15;
  if (lastDepositAmount >= 20) return 5;
  return 0;
};

// Global state container
interface GlobalState {
  accountType: AccountType;
  demoBalance: number;
  realBalance: number;
  activeTab: 'trade' | 'history' | 'profile';
  strategyMode: StrategyMode;
  selectedStrategy: StrategyId;
  amount: number;
  multiplier: number;
  duration: number;
  takeProfit: string;
  stopLoss: string;
  history: Trade[];
  transactions: Transaction[];
  notifications: NotificationItem[];
  isTrading: boolean;
  tradingPhase: string;
  marketPrice: number;
  priceHistory: { time: string; price: number; open: number; high: number; low: number; close: number }[];
  marketTrend: 'up' | 'down' | 'flat';
  lastDigits: number[];
  activeAsset: string;
  activeTrade: {
    id: string;
    direction: 'buy' | 'sell';
    amount: number;
    multiplier: number;
    entryPrice: number;
    currentPrice: number;
    exitPrice?: number;
    liveProfit: number;
    targetProfit: number;
    phase: 'idle' | 'pre-executing' | 'active' | 'resolved';
    executionStep: string;
    startTime: number;
    duration: number;
    status?: 'won' | 'lost';
    digit?: number;
    entryIndex?: number;
  } | null;
  showTradeResult: Trade | null;
  // Professional Premium settings
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  currency: string;
  language: string;
  autoConfirm: boolean;
  brokerConnected: boolean;
  // NEW ADDITIONS
  showInsufficientFundsModal: { requiredAmount: number; currentBalance: number } | null;
  showDepositModal: boolean;
  hasDeposited: boolean;
  lastDepositAmount: number;
  tradesCountToday: number;
  lastTradeDateString: string;
  tradeLimitResetTime: number;
  showWithdrawModal: 'demo_restriction' | 'no_funds' | 'min_limit' | 'form_and_summary' | 'processing' | 'success' | null;
}

// Load initial state from LocalStorage or defaults
const getInitialState = (): GlobalState => {
  if (typeof window === 'undefined') {
    return {
      accountType: 'demo',
      demoBalance: 1000.00,
      realBalance: 0.00,
      activeTab: 'trade',
      strategyMode: 'ai',
      selectedStrategy: 'matches',
      amount: 10,
      multiplier: 10,
      duration: 5,
      takeProfit: '',
      stopLoss: '',
      history: [],
      transactions: [],
      notifications: [],
      isTrading: false,
      tradingPhase: '',
      marketPrice: INITIAL_PRICE_MAP.R_100,
      priceHistory: [],
      marketTrend: 'flat',
      lastDigits: Array.from({ length: 100 }, () => Math.floor(Math.random() * 10)),
      activeAsset: 'R_100',
      activeTrade: null,
      showTradeResult: null,
      soundEnabled: true,
      notificationsEnabled: true,
      currency: 'USD',
      language: 'English',
      autoConfirm: true,
      brokerConnected: false,
      showInsufficientFundsModal: null,
      showDepositModal: false,
      hasDeposited: false,
      lastDepositAmount: 0,
      tradesCountToday: 0,
      lastTradeDateString: '',
      tradeLimitResetTime: 0,
      showWithdrawModal: null
    };
  }

  const storedDemo = localStorage.getItem('tradex_demo_balance');
  const storedReal = localStorage.getItem('tradex_real_balance');
  const storedHistory = localStorage.getItem('tradex_history');
  const storedTrans = localStorage.getItem('tradex_transactions');
  const storedNotif = localStorage.getItem('tradex_notifications');
  const storedAccountType = localStorage.getItem('tradex_account_type');

  const storedHasDeposited = localStorage.getItem('tradex_has_deposited') === 'true';
  const storedLastDepositAmount = parseFloat(localStorage.getItem('tradex_last_deposit_amount') || '0');
  const storedTradesCountToday = parseInt(localStorage.getItem('tradex_trades_count_today') || '0', 10);
  const storedLastTradeDateString = localStorage.getItem('tradex_last_trade_date_string') || '';
  const storedTradeLimitResetTime =
  parseInt(
  localStorage.getItem('tradex_trade_limit_reset_time') || '0',
  10
  );

  // Settings
  const storedSound = localStorage.getItem('tradex_setting_sound');
  const storedNotifOn = localStorage.getItem('tradex_setting_notif');
  const storedCurrency = localStorage.getItem('tradex_setting_currency');
  const storedLanguage = localStorage.getItem('tradex_setting_language');
  const storedAutoConfirm = localStorage.getItem('tradex_setting_autoconfirm');
  const storedBroker = localStorage.getItem('tradex_setting_broker');

  const history: Trade[] = storedHistory ? JSON.parse(storedHistory) : [];
  const transactions: Transaction[] = storedTrans ? JSON.parse(storedTrans) : [];
  
  const hasPastDeposit = transactions.some(tx => tx.type === 'deposit');
  const lastDepositTx = transactions.filter(tx => tx.type === 'deposit').sort((a, b) => b.timestamp - a.timestamp)[0];
  const initialHasDeposited = storedHasDeposited || hasPastDeposit;
  const initialLastDepositAmount = storedLastDepositAmount || (lastDepositTx ? lastDepositTx.amount : 0);

  const notifications: NotificationItem[] = storedNotif ? JSON.parse(storedNotif) : [
    {
      id: 'init-1',
      type: 'info',
      title: 'Welcome to TradeIQ',
      message: 'Explore the next generation of smart high-speed trading.',
      timestamp: Date.now() - 5000
    }
  ];

  const asset = 'R_100';
  const startPrice = INITIAL_PRICE_MAP[asset];
  
  // Generate initial price history for the graph
  const priceHistory: { time: string; price: number; open: number; high: number; low: number; close: number }[] = [];
  let tempPrice = startPrice - 40;
  for (let i = 0; i < 30; i++) {
    const change = (Math.random() - 0.48) * 12;
    const open = tempPrice;
    const close = tempPrice + change;
    const high = Math.max(open, close) + Math.random() * 4;
    const low = Math.min(open, close) - Math.random() * 4;
    priceHistory.push({
      time: new Date(Date.now() - (30 - i) * 2000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      price: close,
      open,
      high,
      low,
      close
    });
    tempPrice = close;
  }

  return {
    accountType: (storedAccountType as AccountType) || 'demo',
    demoBalance: storedDemo ? parseFloat(storedDemo) : 1000.00,
    realBalance: storedReal ? parseFloat(storedReal) : 0.00,
    activeTab: 'trade',
    strategyMode: 'ai',
    selectedStrategy: 'matches',
    amount: 10,
    multiplier: 10,
    duration: 5,
    takeProfit: '',
    stopLoss: '',
    history,
    transactions,
    notifications,
    isTrading: false,
    tradingPhase: '',
    marketPrice: tempPrice,
    priceHistory,
    marketTrend: 'flat',
    lastDigits: Array.from({ length: 100 }, () => Math.floor(Math.random() * 10)),
    activeAsset: asset,
    activeTrade: null,
    showTradeResult: null,
    soundEnabled: storedSound !== 'false',
    notificationsEnabled: storedNotifOn !== 'false',
    currency: storedCurrency || 'USD',
    language: storedLanguage || 'English',
    autoConfirm: storedAutoConfirm !== 'false',
    brokerConnected: storedBroker === 'true',
    showInsufficientFundsModal: null,
    showDepositModal: false,
    hasDeposited: initialHasDeposited,
    lastDepositAmount: initialLastDepositAmount,
    tradesCountToday: storedTradesCountToday,
    lastTradeDateString: storedLastTradeDateString,
    tradeLimitResetTime: storedTradeLimitResetTime,
    showWithdrawModal: null
  };
};

let globalState = getInitialState();
let activeTradeInterval: any = null;
const listeners = new Set<() => void>();

const emitChange = () => {
  listeners.forEach(listener => listener());
};

const saveState = async () => {
  if (typeof window === 'undefined') return;
  
  // Backup save to LocalStorage
  localStorage.setItem('tradex_account_type', globalState.accountType);
  localStorage.setItem('tradex_demo_balance', globalState.demoBalance.toString());
  localStorage.setItem('tradex_real_balance', globalState.realBalance.toString());
  localStorage.setItem('tradex_history', JSON.stringify(globalState.history));
  localStorage.setItem('tradex_transactions', JSON.stringify(globalState.transactions));
  localStorage.setItem('tradex_notifications', JSON.stringify(globalState.notifications));
  
  localStorage.setItem('tradex_setting_sound', globalState.soundEnabled ? 'true' : 'false');
  localStorage.setItem('tradex_setting_notif', globalState.notificationsEnabled ? 'true' : 'false');
  localStorage.setItem('tradex_setting_currency', globalState.currency);
  localStorage.setItem('tradex_setting_language', globalState.language);
  localStorage.setItem('tradex_setting_autoconfirm', globalState.autoConfirm ? 'true' : 'false');
  localStorage.setItem('tradex_setting_broker', globalState.brokerConnected ? 'true' : 'false');

  localStorage.setItem('tradex_has_deposited', globalState.hasDeposited ? 'true' : 'false');
  localStorage.setItem('tradex_last_deposit_amount', globalState.lastDepositAmount.toString());
  localStorage.setItem('tradex_trades_count_today', globalState.tradesCountToday.toString());
  localStorage.setItem('tradex_last_trade_date_string', globalState.lastTradeDateString);
  localStorage.setItem(
    'tradex_trade_limit_reset_time',
    globalState.tradeLimitResetTime.toString()
    );

  // Firestore Async Save
  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      
      // Calculate Stats
      const wins = globalState.history.filter(t => t.status === 'won');
      const losses = globalState.history.filter(t => t.status === 'lost');
      const total = globalState.history.length;
      const rate = total > 0 ? (wins.length / total) * 100 : 0;
      
      let currentStreak = 0;
      let bestTrade = 0;
      let worstTrade = 0;
      
      // Calculate best, worst, streak from history
      for (let i = globalState.history.length - 1; i >= 0; i--) {
        const t = globalState.history[i];
        if (t.status === 'won') {
          currentStreak++;
        } else {
          currentStreak = 0;
        }
        if (t.profit > bestTrade) bestTrade = t.profit;
        if (t.profit < worstTrade) worstTrade = t.profit;
      }

      const deposits = globalState.transactions.filter(t => t.type === 'deposit' && t.status === 'success');
      const withdrawals = globalState.transactions.filter(t => t.type === 'withdrawal' && t.status === 'success');
      const totalDeposits = deposits.reduce((sum, tx) => sum + tx.amount, 0);
      const totalWithdrawals = withdrawals.reduce((sum, tx) => sum + tx.amount, 0);

      await updateDoc(userDocRef, {
        demoBalance: globalState.demoBalance,
        realBalance: globalState.realBalance,
        totalTrades: total,
        winningTrades: wins.length,
        losingTrades: losses.length,
        winRate: rate,
        currentStreak: currentStreak,
        bestTrade: bestTrade,
        worstTrade: worstTrade,
        totalDeposits: totalDeposits,
        totalWithdrawals: totalWithdrawals,
        lastDepositAmount: globalState.lastDepositAmount,
        tradeLimitResetTime: globalState.tradeLimitResetTime,
        tradesUsedToday: globalState.tradesCountToday,
        soundEnabled: globalState.soundEnabled,
        notificationsEnabled: globalState.notificationsEnabled,
        currency: globalState.currency,
        language: globalState.language,
        history: globalState.history,
        transactions: globalState.transactions,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn("Firestore save skipped/failed (unauthenticated or offline):", err);
    }
  }
};

// Global Store actions
export const store = {
  getState: () => globalState,
  
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  loadFirestoreSession: (data: any) => {
    globalState = {
      ...globalState,
      demoBalance: data.demoBalance !== undefined ? data.demoBalance : 1000.00,
      realBalance: data.realBalance !== undefined ? data.realBalance : 0.00,
      history: data.history || [],
      transactions: data.transactions || [],
      soundEnabled: data.soundEnabled !== undefined ? data.soundEnabled : true,
      notificationsEnabled: data.notificationsEnabled !== undefined ? data.notificationsEnabled : true,
      currency: data.currency || 'USD',
      language: data.language || 'English',
      hasDeposited: data.totalDeposits > 0 || data.lastDepositAmount > 0,
      lastDepositAmount: data.lastDepositAmount || 0,
      tradesCountToday: data.tradesUsedToday || 0,
      tradeLimitResetTime: data.tradeLimitResetTime || 0,
    };
    emitChange();
  },

  clearFirestoreSession: () => {
    globalState = {
      ...globalState,
      demoBalance: 1000.00,
      realBalance: 0.00,
      history: [],
      transactions: [],
      soundEnabled: true,
      notificationsEnabled: true,
      currency: 'USD',
      language: 'English',
      hasDeposited: false,
      lastDepositAmount: 0,
      tradesCountToday: 0,
      tradeLimitResetTime: 0,
    };
    emitChange();
  },

  setAsset: (asset: string) => {
    const startPrice = INITIAL_PRICE_MAP[asset] || 100;
    const decimals = DECIMALS_MAP[asset] || 2;
    const priceHistory: { time: string; price: number; open: number; high: number; low: number; close: number }[] = [];
    let tempPrice = startPrice - (decimals === 5 ? 0.001 : 40);
    
    for (let i = 0; i < 30; i++) {
      const scale = startPrice * 0.0006;
      const change = (Math.random() - 0.48) * scale;
      const open = tempPrice;
      const close = tempPrice + change;
      const high = Math.max(open, close) + Math.random() * (scale * 0.3);
      const low = Math.min(open, close) - Math.random() * (scale * 0.3);
      priceHistory.push({
        time: new Date(Date.now() - (30 - i) * 2000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        price: close,
        open,
        high,
        low,
        close
      });
      tempPrice = close;
    }

    globalState = {
      ...globalState,
      activeAsset: asset,
      marketPrice: tempPrice,
      priceHistory,
    };
    emitChange();
  },

  setAccountType: (type: AccountType) => {
    globalState = { ...globalState, accountType: type };
    saveState();
    emitChange();
    
    store.addNotification(
      'info',
      `Switched to ${type === 'demo' ? 'Demo' : 'Real'} Account`,
      `You are now trading with your ${type === 'demo' ? 'simulated' : 'real money'} balance.`
    );
  },

  setActiveTab: (tab: 'trade' | 'history' | 'profile') => {
    globalState = { ...globalState, activeTab: tab };
    emitChange();
  },

  setStrategyMode: (mode: StrategyMode) => {
    globalState = { ...globalState, strategyMode: mode };
    emitChange();
  },

  setSelectedStrategy: (id: StrategyId) => {
    globalState = { ...globalState, selectedStrategy: id };
    emitChange();
  },

  setTradeSettings: (settings: Partial<Pick<GlobalState, 'amount' | 'multiplier' | 'duration' | 'takeProfit' | 'stopLoss'>>) => {
    globalState = { ...globalState, ...settings };
    emitChange();
  },

  addNotification: (type: NotificationItem['type'], title: string, message: string) => {
    const newNotif: NotificationItem = {
      id: Math.random().toString(36).substring(7),
      type,
      title,
      message,
      timestamp: Date.now()
    };
    globalState = {
      ...globalState,
      notifications: [newNotif, ...globalState.notifications].slice(0, 50)
    };
    saveState();
    emitChange();
  },

  clearNotifications: () => {
    globalState = { ...globalState, notifications: [] };
    saveState();
    emitChange();
  },

  deposit: (amount: number, provider?: string) => {
    if (amount <= 0) return;
    
    const newTx: Transaction = {
      id: 'TX-' + Math.random().toString(36).substring(3, 9).toUpperCase(),
      type: 'deposit',
      amount,
      method: provider ? 'mobile_money' : 'stripe',
      provider,
      status: 'success',
      timestamp: Date.now()
    };

    globalState = {
      ...globalState,
      realBalance: globalState.realBalance + amount,
      transactions: [newTx, ...globalState.transactions],
      hasDeposited: true,
      lastDepositAmount: amount
    };
    saveState();
    emitChange();

    store.addNotification(
      'success',
      'Deposit Successful',
      `Successfully deposited $${amount.toFixed(2)} via ${provider || 'Card (Stripe)'}.`
    );
  },

  withdraw: (amount: number, provider?: string) => {
    const currentBal = globalState.accountType === 'demo' ? globalState.demoBalance : globalState.realBalance;
    if (amount <= 0 || amount > currentBal) {
      store.addNotification('error', 'Withdrawal Failed', 'Insufficient funds or invalid amount.');
      return false;
    }

    const newTx: Transaction = {
      id: 'TX-' + Math.random().toString(36).substring(3, 9).toUpperCase(),
      type: 'withdrawal',
      amount,
      method: provider ? 'mobile_money' : 'stripe',
      provider,
      status: 'success',
      timestamp: Date.now()
    };

    if (globalState.accountType === 'demo') {
      globalState.demoBalance = Math.max(0, globalState.demoBalance - amount);
    } else {
      globalState.realBalance = Math.max(0, globalState.realBalance - amount);
    }

    globalState = {
      ...globalState,
      transactions: [newTx, ...globalState.transactions]
    };
    saveState();
    emitChange();

    store.addNotification(
      'success',
      'Withdrawal Requested',
      `Withdrawn $${amount.toFixed(2)} to ${provider || 'Card (Stripe)'} successfully.`
    );
    return true;
  },

  resetDemoBalance: () => {
    globalState = {
      ...globalState,
      demoBalance: 1000.00
    };
    saveState();
    emitChange();
    store.addNotification('info', 'Demo Balance Reset', 'Your demo account has been credited with $1,000.00.');
  },

  clearHistory: () => {
    globalState = { ...globalState, history: [], transactions: [] };
    saveState();
    emitChange();
    store.addNotification('info', 'Data Cleared', 'Your simulation histories have been cleared.');
  },

  setSettings: (settings: Partial<Pick<GlobalState, 'soundEnabled' | 'notificationsEnabled' | 'currency' | 'language' | 'autoConfirm' | 'brokerConnected'>>) => {
    globalState = { ...globalState, ...settings };
    saveState();
    emitChange();
  },

  closeTradeResult: () => {
    sound.playClick();
    globalState = {
      ...globalState,
      showTradeResult: null
    };
    saveState();
    emitChange();
  },

  setInsufficientFundsModal: (modal: { requiredAmount: number; currentBalance: number } | null) => {
    globalState = {
      ...globalState,
      showInsufficientFundsModal: modal
    };
    emitChange();
  },

  setShowDepositModal: (show: boolean) => {
    globalState = {
      ...globalState,
      showDepositModal: show
    };
    emitChange();
  },

  setWithdrawModal: (modal: 'demo_restriction' | 'no_funds' | 'min_limit' | 'form_and_summary' | 'processing' | 'success' | null) => {
    globalState = {
      ...globalState,
      showWithdrawModal: modal
    };
    emitChange();
  },

  triggerWithdrawFlow: () => {
    sound.playClick();
    if (globalState.accountType === 'demo') {
      globalState = {
        ...globalState,
        showWithdrawModal: 'demo_restriction'
      };
    } else if (!globalState.hasDeposited) {
      globalState = {
        ...globalState,
        showWithdrawModal: 'no_funds'
      };
    } else if (globalState.realBalance < 100) {
      globalState = {
        ...globalState,
        showWithdrawModal: 'min_limit'
      };
    } else {
      globalState = {
        ...globalState,
        showWithdrawModal: 'form_and_summary'
      };
    }
    emitChange();
  },

  executeTrade: async (direction: TradeDirection) => {
    if (globalState.isTrading || globalState.activeTrade) return;

    const cost = globalState.amount;
    const currentBalance = globalState.accountType === 'demo' ? globalState.demoBalance : globalState.realBalance;

    if (globalState.accountType === 'real') {
      const now = Date.now();

    if (
        globalState.tradeLimitResetTime > 0 &&
        now >= globalState.tradeLimitResetTime
    ) {
        globalState.tradesCountToday = 0;
        globalState.tradeLimitResetTime = 0;
    }

    const limit = getDailyLimit(globalState.lastDepositAmount);

    if (
        globalState.hasDeposited &&
        limit !== 'unlimited' &&
        globalState.tradesCountToday >= limit
    ) {
        store.addNotification(
            'error',
            'Limit Reached',
            'Please wait until the countdown finishes.'
        );

        return;
    }

      if (currentBalance < cost) {
        store.setInsufficientFundsModal({
          requiredAmount: cost,
          currentBalance: currentBalance
        });
        return;
      }
    } else {
      if (currentBalance < cost) {
        store.addNotification('error', 'Execution Failed', 'Insufficient balance to complete this trade.');
        return;
      }
    }

    // Deduct cost immediately
    if (globalState.accountType === 'demo') {
      globalState.demoBalance -= cost;
    } else {
      globalState.realBalance -= cost;
      
      globalState.tradesCountToday++;

      const limit = getDailyLimit(globalState.lastDepositAmount);

      if (
          limit !== 'unlimited' &&
          globalState.tradesCountToday >= limit &&
          globalState.tradeLimitResetTime === 0
      ) {
          globalState.tradeLimitResetTime =
              Date.now() + 24 * 60 * 60 * 1000;
      }
    }

    // Sound feedback
    sound.playTradeOpen();

    // Setup activeTrade in pre-execution mode
    const tradeId = 'TR-' + Math.random().toString(36).substring(3, 9).toUpperCase();
    const durationSec = 3 + Math.floor(Math.random() * 3); // 3, 4 or 5 seconds duration!

    globalState = {
      ...globalState,
      isTrading: true,
      tradingPhase: 'Analyzing Market...',
      activeTrade: {
        id: tradeId,
        direction,
        amount: cost,
        multiplier: globalState.multiplier,
        entryPrice: globalState.marketPrice,
        currentPrice: globalState.marketPrice,
        liveProfit: 0,
        targetProfit: 0,
        phase: 'pre-executing',
        executionStep: 'Analyzing Market...',
        startTime: Date.now(),
        duration: durationSec * 1000
      }
    };
    saveState();
    emitChange();

    store.addNotification('info', 'Trade Initiated', `Executing ${direction.toUpperCase()} order on ${globalState.activeAsset}...`);

    // Setup high-speed background ticking for duration of trade
    if (activeTradeInterval) {
      clearInterval(activeTradeInterval);
    }
    activeTradeInterval = setInterval(() => {
      store.tickPrice();
    }, 250);

    // Staggered high-fidelity execution steps (lasts ~1.2s total)
    const steps = [
      'Analyzing Market...',
      'Scanning Liquidity...',
      'Detecting Entry...',
      'Checking Momentum...',
      'Finding Best Price...',
      'Opening Position...'
    ];

    let currentStepIdx = 0;
    const stepInterval = setInterval(() => {
      if (globalState.activeTrade && globalState.activeTrade.phase === 'pre-executing') {
        if (currentStepIdx < steps.length) {
          const nextStep = steps[currentStepIdx];
          globalState.activeTrade.executionStep = nextStep;
          globalState.tradingPhase = nextStep;
          emitChange();
          currentStepIdx++;
        } else {
          clearInterval(stepInterval);
          
          // Determine parameters on transition to Active phase
          const entryPrice = globalState.marketPrice;
          
          let win = false;
          let targetProfit = 0;
          const scaleFactor = cost / 10;

          if (globalState.accountType === 'real') {
            // Real Account Trading Engine
            // Winning Probability: 85–90% Winning Trades (using 88%)
            win = Math.random() < 0.88;

            if (win) {
              // Real Account Profits (Templates + small noise, varying naturally, no repeats)
              let baseProfit = 0;
              const r = Math.random();
              if (r < 0.80) {
                // 80% chance for standard small template profits
                const templates = [0.08, 0.15, 0.22, 0.35, 0.47, 0.63, 0.82, 1.15, 1.84, 2.40];
                const base = templates[Math.floor(Math.random() * templates.length)];
                baseProfit = Math.max(0.01, base + (Math.random() * 0.04 - 0.02));
              } else if (r < 0.95) {
                // 15% chance for occasional template profits
                const templates = [3.20, 4.50];
                const base = templates[Math.floor(Math.random() * templates.length)];
                baseProfit = base + (Math.random() * 0.2 - 0.1);
              } else {
                // 5% chance for very rare template profits $6+
                baseProfit = 6.0 + Math.random() * 4.0;
              }
              targetProfit = baseProfit * scaleFactor;
            } else {
              // Real Account Losses (always small, examples: -$0.05, -$0.12, -$0.28, -$0.44, -$0.73, -$1.15)
              const templates = [0.05, 0.12, 0.28, 0.44, 0.73, 1.15];
              const base = templates[Math.floor(Math.random() * templates.length)];
              const baseLoss = Math.max(0.01, base + (Math.random() * 0.02 - 0.01));
              targetProfit = -baseLoss * scaleFactor;
            }
          } else {
            // Demo account remains completely unchanged
            win = Math.random() < 0.90;

            const rand = Math.random() * 100;
            let baseProfit = 0;

            if (rand < 40) {
              baseProfit = 0.20 + Math.random() * 0.79;
            } else if (rand < 70) {
              baseProfit = 1.00 + Math.random() * 3.99;
            } else if (rand < 90) {
              baseProfit = 5.00 + Math.random() * 14.99;
            } else if (rand < 98) {
              baseProfit = 20.00 + Math.random() * 54.99;
            } else {
              baseProfit = 75.00 + Math.random() * 75.00;
            }

            if (win) {
              targetProfit = baseProfit * scaleFactor;
            } else {
              const losses = [0.18, 0.44, 0.73, 1.10];
              const baseLoss = losses[Math.floor(Math.random() * losses.length)];
              targetProfit = -baseLoss * scaleFactor;
            }
          }

          // Apply multiplier adjustments
          targetProfit = targetProfit * (globalState.multiplier / 10);

          // Apply Stop Loss & Take Profit ceilings if requested
          const tpVal = parseFloat(globalState.takeProfit);
          const slVal = parseFloat(globalState.stopLoss);
          if (win && !isNaN(tpVal) && targetProfit > tpVal) {
            targetProfit = tpVal;
          } else if (!win && !isNaN(slVal) && Math.abs(targetProfit) > slVal) {
            targetProfit = -slVal;
          }

          globalState.activeTrade = {
            ...globalState.activeTrade,
            phase: 'active',
            executionStep: 'Trade Active',
            startTime: Date.now(),
            entryPrice,
            currentPrice: entryPrice,
            targetProfit,
            liveProfit: 0,
            entryIndex: globalState.priceHistory.length - 1
          };
          globalState.tradingPhase = 'Trade Active';
          emitChange();
        }
      } else {
        clearInterval(stepInterval);
      }
    }, 280);
  },

  tickPrice: () => {
    const asset = globalState.activeAsset;
    const current = globalState.marketPrice;
    const decimals = DECIMALS_MAP[asset] !== undefined ? DECIMALS_MAP[asset] : 2;
    
    // Simulate smart noise and micro-movements dynamically scaled for all 20 assets
    let fluctuation = 0;
    if (decimals === 5) {
      fluctuation = (Math.random() - 0.495) * 0.00016;
    } else if (decimals === 3) {
      fluctuation = (Math.random() - 0.495) * 0.045;
    } else {
      // Scale based on the price magnitude of the asset
      const magnitude = Math.max(1, Math.min(150000, current));
      fluctuation = (Math.random() - 0.495) * (magnitude * 0.00065);
    }

    const nextPrice = Math.max(0.00001, current + fluctuation);
    const trend = fluctuation > 0 ? 'up' : fluctuation < 0 ? 'down' : 'flat';
    
    // Resolve digit
    const formatted = nextPrice.toFixed(decimals);
    const resolvedDigit = parseInt(formatted[formatted.length - 1]) || 0;

    // Update digits window
    const newDigits = [resolvedDigit, ...globalState.lastDigits].slice(0, 100);

    // Dynamic price history list updates
    const currentHistory = [...globalState.priceHistory];
    const lastHistoryItem = currentHistory[currentHistory.length - 1];
    
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    // Combine ticks into candles if possible, or just roll the list
    if (currentHistory.length > 40) {
      currentHistory.shift();
    }

    // Build candle representation
    const lastPrice = lastHistoryItem ? lastHistoryItem.price : current;
    const open = lastPrice;
    const close = nextPrice;
    const high = Math.max(open, close) + (asset === 'EURUSD' ? Math.random() * 0.00002 : Math.random() * 2);
    const low = Math.min(open, close) - (asset === 'EURUSD' ? Math.random() * 0.00002 : Math.random() * 2);

    currentHistory.push({
      time: timeStr,
      price: nextPrice,
      open,
      high,
      low,
      close
    });

    globalState = {
      ...globalState,
      marketPrice: nextPrice,
      marketTrend: trend,
      priceHistory: currentHistory,
      lastDigits: newDigits
    };

    // PROCESS THE ACTIVE LIVE TRADE MOVEMENT
    if (globalState.activeTrade && globalState.activeTrade.phase === 'active') {
      const trade = { ...globalState.activeTrade };
      const elapsed = Math.min(1.0, (Date.now() - trade.startTime) / trade.duration);
      trade.currentPrice = nextPrice;

      // Realtime live Profit/Loss calculations based on real price action and targetProfit
      let liveProfit = 0;
      if (elapsed < 1.0) {
        const priceDiff = (trade.direction === 'buy' ? 1 : -1) * (nextPrice - trade.entryPrice);
        const factor = asset === 'EURUSD' ? 10000 : asset === 'BTC' ? 0.1 : 0.05;
        const priceCorrelation = priceDiff * trade.amount * trade.multiplier * factor;

        // Blending current price action correlation with resolved outcome
        liveProfit = (1 - elapsed) * priceCorrelation + elapsed * trade.targetProfit;
        // Jitter to make the visual display tick fast and natural
        liveProfit += (Math.random() - 0.5) * (trade.amount * 0.03);
      } else {
        liveProfit = trade.targetProfit;
      }

      trade.liveProfit = liveProfit;
      globalState.activeTrade = trade;

      // If the trade duration has finished, close and resolve the trade
      if (Date.now() - trade.startTime >= trade.duration) {
        const finalProfit = trade.targetProfit;
        const win = finalProfit > 0;

        // Clear high-frequency ticking interval
        if (activeTradeInterval) {
          clearInterval(activeTradeInterval);
          activeTradeInterval = null;
        }

        // Animate wallet balance update
        if (win) {
          sound.playProfit();
          const returnAmt = trade.amount + finalProfit;
          if (globalState.accountType === 'demo') {
            globalState.demoBalance += returnAmt;
          } else {
            globalState.realBalance += returnAmt;
          }
        } else {
          sound.playLoss();
          const actualLossAmount = Math.abs(finalProfit);
          const refund = trade.amount - actualLossAmount;
          if (refund > 0) {
            if (globalState.accountType === 'demo') {
              globalState.demoBalance += refund;
            } else {
              globalState.realBalance += refund;
            }
          }
        }

        const newTrade: Trade = {
          id: trade.id,
          timestamp: Date.now(),
          strategyId: globalState.selectedStrategy,
          strategyMode: globalState.strategyMode,
          amount: trade.amount,
          multiplier: trade.multiplier,
          duration: Math.round(trade.duration / 1000),
          direction: trade.direction,
          status: win ? 'won' : 'lost',
          profit: finalProfit,
          entryPrice: trade.entryPrice,
          exitPrice: nextPrice,
          digit: resolvedDigit,
          expectedWinPercent: globalState.selectedStrategy === 'differs' ? 88 : globalState.selectedStrategy === 'matches' ? 10 : 50,
          aiConfidence: globalState.strategyMode === 'ai' ? Math.floor(Math.random() * 30) + 65 : undefined,
          accountType: globalState.accountType
        };

        globalState.history = [newTrade, ...globalState.history];
        globalState.showTradeResult = newTrade;
        globalState.activeTrade = null;
        globalState.isTrading = false;

        saveState();

        if (win) {
          store.addNotification(
            'success',
            'Trade Won!',
            `Contract resolved. Profit: +$${finalProfit.toFixed(2)} (Digit: ${resolvedDigit})`
          );
        } else {
          store.addNotification(
            'error',
            'Trade Lost',
            `Contract resolved. Loss: -$${Math.abs(finalProfit).toFixed(2)} (Digit: ${resolvedDigit})`
          );
        }
      }
    }

    emitChange();

    // Random market trend notifications or suggestions
    if (Math.random() < 0.03) {
      const tips = [
        { type: 'info', title: 'Market Alert', msg: `${asset} price breakout pattern detected in progress.` },
        { type: 'warning', title: 'AI Advisory', msg: `AI Bot reports increased volatility. High risk, adjust stop loss.` },
        { type: 'success', title: 'Trend Change', msg: `${asset} shows strong bullish support.` }
      ];
      const tip = tips[Math.floor(Math.random() * tips.length)];
      store.addNotification(tip.type as any, tip.title, tip.msg);
    }
  }

};

// React hook for component integration
export function useTradeStore() {
  const [state, setState] = useState<GlobalState>(globalState);

  useEffect(() => {
    const handleUpdate = () => {
      setState(globalState);
    };

    const unsubscribe = store.subscribe(handleUpdate);
    return () => {
      unsubscribe();
    };
  }, []);

  return {
    ...state,
    setAccountType: store.setAccountType,
    setActiveTab: store.setActiveTab,
    setStrategyMode: store.setStrategyMode,
    setSelectedStrategy: store.setSelectedStrategy,
    setTradeSettings: store.setTradeSettings,
    addNotification: store.addNotification,
    clearNotifications: store.clearNotifications,
    deposit: store.deposit,
    withdraw: store.withdraw,
    executeTrade: store.executeTrade,
    closeTradeResult: store.closeTradeResult,
    resetDemoBalance: store.resetDemoBalance,
    clearHistory: store.clearHistory,
    setAsset: store.setAsset,
    setSettings: store.setSettings,
    setInsufficientFundsModal: store.setInsufficientFundsModal,
    setShowDepositModal: store.setShowDepositModal,
    setWithdrawModal: store.setWithdrawModal,
    triggerWithdrawFlow: store.triggerWithdrawFlow,
  };
}
