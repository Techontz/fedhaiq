/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent, useEffect } from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/sound';
import { 
  User, 
  Mail, 
  MapPin, 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  CheckCircle2, 
  TrendingUp,
  Cpu,
  Trophy,
  History,
  CreditCard,
  PhoneCall,
  Loader2,
  ChevronDown,
  LogOut,
  Edit3,
  Check,
  Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfileTab() {
  const { 
    accountType, 
    demoBalance, 
    realBalance, 
    history, 
    transactions,
    deposit, 
    withdraw,
    soundEnabled,
    notificationsEnabled,
    currency,
    language,
    autoConfirm,
    setSettings,
    resetDemoBalance,
    clearHistory,
    setShowDepositModal,
    triggerWithdrawFlow
  } = useTradeStore();

  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const { userData, logout, updateProfileData } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editFullName, setEditFullName] = useState(userData?.fullName || '');
  const [editUsername, setEditUsername] = useState(userData?.username || '');
  const [editCountry, setEditCountry] = useState(userData?.country || 'Global');
  const [savingProfile, setSavingProfile] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (userData) {
      setEditFullName(userData.fullName);
      setEditUsername(userData.username);
      setEditCountry(userData.country || 'Global');
    }
  }, [userData]);

  const [activeModal, setActiveModal] = useState<'deposit' | 'withdraw' | null>(null);
  
  // Deposit and withdraw form states
  const [method, setMethod] = useState<'stripe' | 'mobile_money'>('mobile_money');
  const [provider, setProvider] = useState('M-Pesa');
  const [amount, setAmount] = useState('100');
  const [phone, setPhone] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Predefined deposit amounts & steps
  const PREDEFINED_DEPOSITS = [20, 50, 100, 200, 500, 1000, 2000, 5000];
  const [depositStep, setDepositStep] = useState<'form' | 'confirming' | 'processing' | 'success'>('form');
  const [processingText, setProcessingText] = useState('Preparing payment...');
  const [prevBalance, setPrevBalance] = useState(0);
  const [displayBalance, setDisplayBalance] = useState(0);

  // Trigger audio feedback and open modals
  const triggerDepositModal = () => {
    sound.playClick();
    setShowDepositModal(true);
  };

  const triggerWithdrawModal = () => {
    sound.playClick();
    triggerWithdrawFlow();
  };

  // Animate the balance count-up effect
  useEffect(() => {
    if (activeModal === 'deposit' && depositStep === 'success') {
      const start = prevBalance;
      const end = prevBalance + parseFloat(amount);
      const duration = 1500; // ms
      const startTime = performance.now();
      
      let animId: number;
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = start + (end - start) * ease;
        setDisplayBalance(current);
        
        if (progress < 1) {
          animId = requestAnimationFrame(tick);
        } else {
          setDisplayBalance(end);
        }
      };
      
      animId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(animId);
    }
  }, [depositStep, activeModal, prevBalance, amount]);

  // Calculate statistics from the history
  const totalTrades = history.length;
  const wins = history.filter(t => t.status === 'won');
  const losses = history.filter(t => t.status === 'lost');
  const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
  
  const bestTrade = history.length > 0 ? Math.max(...history.map(t => t.profit)) : 0;
  const worstTrade = history.length > 0 ? Math.min(...history.map(t => t.profit)) : 0;
  
  const totalNet = history.reduce((acc, curr) => acc + curr.profit, 0);

  // Compute current winning streak from history
  let currentStreak = 0;
  for (let i = 0; i < history.length; i++) {
    if (history[i].status === 'won') {
      currentStreak++;
    } else {
      break;
    }
  }

  const handleDepositNext = (e: FormEvent) => {
    e.preventDefault();
    sound.playClick();
    const numAmt = parseFloat(amount);
    // Strict enforcement of minimum deposit limit $20
    if (isNaN(numAmt) || numAmt < 20) return;
    setDepositStep('confirming');
  };

  const startDepositProcess = () => {
    sound.playClick();
    setPrevBalance(realBalance);
    setDepositStep('processing');
    setProcessingText('Preparing payment...');
    
    setTimeout(() => {
      setProcessingText('Confirming...');
    }, 750);
    
    setTimeout(() => {
      setProcessingText('Processing payment...');
    }, 1500);
    
    setTimeout(() => {
      setProcessingText('Deposit Successful');
    }, 2250);

    setTimeout(() => {
      const numAmt = parseFloat(amount);
      deposit(numAmt, method === 'mobile_money' ? provider : undefined);
      sound.playDepositSuccess();
      setDepositStep('success');
    }, 3000);
  };

  const handleWithdrawSubmit = (e: FormEvent) => {
    e.preventDefault();
    sound.playClick();
    const numAmt = parseFloat(amount);
    if (isNaN(numAmt) || numAmt <= 0) return;

    const res = withdraw(numAmt, method === 'mobile_money' ? provider : undefined);
    if (res) {
      sound.playTradeOpen(); // Subtle sound feedback
      setSuccessMsg(`Withdrawal of $${numAmt.toFixed(2)} processed successfully!`);
      setTimeout(() => {
        setSuccessMsg('');
        setActiveModal(null);
      }, 2000);
    }
  };

  return (
    <div className="space-y-4 pb-20 select-none max-w-xl mx-auto px-1">
      {/* Profile Info Header */}
      <div className="bg-card-dark border border-border-dark p-4 rounded-[3px] relative">
        {/* Logout and Edit buttons in top corner */}
        <div className="absolute top-4 right-4 flex items-center space-x-2">
          {!isEditing ? (
            <button
              onClick={() => {
                sound.playClick();
                setIsEditing(true);
              }}
              className="p-1.5 bg-bg-dark border border-border-dark hover:border-gray-500 rounded-[2px] text-gray-400 hover:text-white transition-all cursor-pointer flex items-center space-x-1 text-[10px] font-mono uppercase font-semibold"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit Profile</span>
            </button>
          ) : (
            <div className="flex space-x-1.5">
              <button
                disabled={savingProfile}
                onClick={async () => {
                  sound.playClick();
                  setSavingProfile(true);
                  try {
                    await updateProfileData({
                      fullName: editFullName,
                      username: editUsername,
                      country: editCountry
                    });
                    setIsEditing(false);
                  } catch (err) {
                    console.error("Failed to save profile:", err);
                  } finally {
                    setSavingProfile(false);
                  }
                }}
                className="p-1.5 bg-green-accent border border-green-accent/30 text-bg-dark rounded-[2px] hover:opacity-95 transition-all cursor-pointer flex items-center space-x-1 text-[10px] font-mono uppercase font-black"
              >
                {savingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Save</span>
              </button>
              <button
                disabled={savingProfile}
                onClick={() => {
                  sound.playClick();
                  setIsEditing(false);
                  if (userData) {
                    setEditFullName(userData.fullName);
                    setEditUsername(userData.username);
                    setEditCountry(userData.country || 'Global');
                  }
                }}
                className="p-1.5 bg-bg-dark border border-border-dark text-gray-400 hover:text-white rounded-[2px] hover:border-gray-500 transition-all cursor-pointer text-[10px] font-mono uppercase font-semibold"
              >
                Cancel
              </button>
            </div>
          )}
          
          <button
            onClick={() => {
              sound.playClick();
              setShowLogoutDialog(true);
            }}
            className="p-1.5 bg-red-accent/10 border border-red-accent/25 hover:border-red-accent/50 text-red-accent hover:text-red-400 rounded-[2px] transition-all cursor-pointer flex items-center space-x-1 text-[10px] font-mono uppercase font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

        {/* Header content */}
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-primary-blue/15 border border-primary-blue/30 rounded-full flex items-center justify-center text-primary-blue font-display text-lg font-bold shrink-0">
            {userData?.fullName ? userData.fullName.slice(0, 2).toUpperCase() : 'TX'}
          </div>
          
          <div className="flex-1 pr-24">
            {!isEditing ? (
              <div className="space-y-1">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <h3 className="text-sm font-bold text-white font-display">
                    {userData?.fullName || 'Simulated Trader'}
                  </h3>
                  <span className="bg-primary-blue/10 border border-primary-blue/20 text-primary-blue px-1.5 py-0.5 rounded-[2px] text-[8px] font-mono font-bold uppercase tracking-wider">
                    @{userData?.username || 'trader'}
                  </span>
                </div>
                
                <div className="flex flex-col space-y-1 text-[10px] font-mono text-gray-400">
                  <span className="flex items-center space-x-1.5">
                    <Mail className="w-3 h-3 text-gray-500" />
                    <span className="text-gray-300">{userData?.email || 'name@domain.com'}</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <MapPin className="w-3 h-3 text-gray-500" />
                    <span>{userData?.country || 'United Kingdom (UK)'}</span>
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 font-mono">
                <div className="space-y-1">
                  <label className="text-[8px] uppercase text-gray-500 tracking-wider">Full Name</label>
                  <input
                    type="text"
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="w-full bg-bg-dark border border-border-dark text-white rounded-[2px] px-2 py-1 text-xs focus:outline-none focus:border-primary-blue"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] uppercase text-gray-500 tracking-wider">Username</label>
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="w-full bg-bg-dark border border-border-dark text-white rounded-[2px] px-2 py-1 text-xs focus:outline-none focus:border-primary-blue"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] uppercase text-gray-500 tracking-wider">Country</label>
                  <input
                    type="text"
                    value={editCountry}
                    onChange={(e) => setEditCountry(e.target.value)}
                    className="w-full bg-bg-dark border border-border-dark text-white rounded-[2px] px-2 py-1 text-xs focus:outline-none focus:border-primary-blue"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Segment */}
      <div className="bg-card-dark border border-border-dark p-4 rounded-[3px] grid grid-cols-2 gap-4">
        <div>
          <span className="text-[10px] font-mono text-gray-500 uppercase flex items-center space-x-1">
            <Wallet className="w-3 h-3" />
            <span>Real Cash Balance</span>
          </span>
          <span className="text-lg font-mono font-black text-orange-accent block mt-1">
            ${realBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <button
            id="profile-deposit-trigger"
            onClick={triggerDepositModal}
            className="mt-3 w-full bg-primary-blue text-white text-xs font-bold py-1.5 rounded-[2px] hover:bg-primary-blue/90 transition-all flex items-center justify-center space-x-1"
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            <span>DEPOSIT</span>
          </button>
        </div>

        <div>
          <span className="text-[10px] font-mono text-gray-500 uppercase flex items-center space-x-1">
            <Wallet className="w-3 h-3 text-green-accent" />
            <span>Demo Balance</span>
          </span>
          <span className="text-lg font-mono font-black text-green-accent block mt-1">
            ${demoBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <button
            id="profile-withdraw-trigger"
            onClick={triggerWithdrawModal}
            className="mt-3 w-full bg-transparent border border-border-dark text-gray-300 text-xs font-bold py-1.5 rounded-[2px] hover:border-gray-500 transition-all flex items-center justify-center space-x-1"
          >
            <ArrowDownCircle className="w-3.5 h-3.5 text-gray-400" />
            <span>WITHDRAW</span>
          </button>
        </div>
      </div>

      {/* Analytics Statistics Block */}
      <div className="bg-card-dark border border-border-dark p-4 rounded-[3px] space-y-3.5">
        <span className="text-[10px] font-mono uppercase tracking-wider text-gray-300 font-bold block">
          Performance Analytics
        </span>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Win Rate */}
          <div className="bg-bg-dark border border-border-dark/60 p-2.5 rounded-[2px] flex items-center justify-between">
            <div>
              <span className="text-[8px] font-mono text-gray-500 block uppercase">Win Rate</span>
              <span className="text-xs font-mono font-bold text-white">{winRate.toFixed(1)}%</span>
            </div>
            <Trophy className="w-5 h-5 text-green-accent opacity-75" />
          </div>

          {/* Win / Loss Record */}
          <div className="bg-bg-dark border border-border-dark/60 p-2.5 rounded-[2px] flex items-center justify-between">
            <div>
              <span className="text-[8px] font-mono text-gray-500 block uppercase">Wins / Losses</span>
              <span className="text-xs font-mono font-bold text-white">
                <span className="text-green-accent">{wins.length}W</span>
                <span className="text-gray-600 px-1">/</span>
                <span className="text-red-accent">{losses.length}L</span>
              </span>
            </div>
            <CheckCircle2 className="w-5 h-5 text-primary-blue opacity-75" />
          </div>

          {/* Net Profit */}
          <div className="bg-bg-dark border border-border-dark/60 p-2.5 rounded-[2px] flex items-center justify-between">
            <div>
              <span className="text-[8px] font-mono text-gray-500 block uppercase">Net Profit (USD)</span>
              <span className={`text-xs font-mono font-bold ${totalNet >= 0 ? 'text-green-accent' : 'text-red-accent'}`}>
                {totalNet >= 0 ? '+' : ''}${totalNet.toFixed(2)}
              </span>
            </div>
            <TrendingUp className={`w-5 h-5 ${totalNet >= 0 ? 'text-green-accent' : 'text-red-accent'} opacity-75`} />
          </div>

          {/* Winning Streak */}
          <div className="bg-bg-dark border border-border-dark/60 p-2.5 rounded-[2px] flex items-center justify-between">
            <div>
              <span className="text-[8px] font-mono text-gray-500 block uppercase">Win Streak</span>
              <span className="text-xs font-mono font-bold text-white">
                {currentStreak} {currentStreak === 1 ? 'Trade' : 'Trades'}
              </span>
            </div>
            <span className="text-xs font-bold text-orange-accent">🔥</span>
          </div>

          {/* Best Trade */}
          <div className="bg-bg-dark border border-border-dark/60 p-2.5 rounded-[2px] flex items-center justify-between">
            <div>
              <span className="text-[8px] font-mono text-gray-500 block uppercase">Best contract payout</span>
              <span className="text-xs font-mono font-bold text-green-accent">+${bestTrade.toFixed(2)}</span>
            </div>
            <ArrowUpCircle className="w-5 h-5 text-green-accent opacity-75" />
          </div>

          {/* Worst Trade */}
          <div className="bg-bg-dark border border-border-dark/60 p-2.5 rounded-[2px] flex items-center justify-between">
            <div>
              <span className="text-[8px] font-mono text-gray-500 block uppercase">Worst contract loss</span>
              <span className="text-xs font-mono font-bold text-red-accent">-${Math.abs(worstTrade).toFixed(2)}</span>
            </div>
            <ArrowDownCircle className="w-5 h-5 text-red-accent opacity-75" />
          </div>
        </div>
      </div>

      {/* Account Details & Limits Card */}
      <div className="bg-card-dark border border-border-dark p-4 rounded-[3px] space-y-3.5">
        <span className="text-[10px] font-mono uppercase tracking-wider text-gray-300 font-bold block">
          Account Status & Limits
        </span>

        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="p-2.5 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-[8px] text-gray-500 block uppercase">VIP Tier & Level</span>
            <span className="text-white font-bold block mt-0.5">Tier 1 (Level 5)</span>
          </div>

          <div className="p-2.5 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-[8px] text-gray-500 block uppercase">Active Time</span>
            <span className="text-white font-bold block mt-0.5">
              {Math.max(1, Math.ceil(totalTrades * 0.12))} days active
            </span>
          </div>

          <div className="p-2.5 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-[8px] text-gray-500 block uppercase">Daily Withdrawal Limit</span>
            <span className="text-white font-bold block mt-0.5">$10,000 USD</span>
          </div>

          <div className="p-2.5 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-[8px] text-gray-500 block uppercase">Daily Deposit Limit</span>
            <span className="text-green-accent font-bold block mt-0.5">UNLIMITED</span>
          </div>
        </div>
      </div>

      {/* Settings Card */}
      <div className="bg-card-dark border border-border-dark p-4 rounded-[3px] space-y-4">
        <span className="text-[10px] font-mono uppercase tracking-wider text-gray-300 font-bold block">
          Terminal Preferences & System Settings
        </span>

        <div className="space-y-3 font-mono text-xs">
          {/* Audio Feed Switch */}
          <div className="flex items-center justify-between p-2 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-gray-400">Audio Feedback / Sounds</span>
            <button
              onClick={() => {
                sound.playClick();
                setSettings({ soundEnabled: !soundEnabled });
              }}
              className={`px-3 py-1 text-[10px] uppercase font-bold rounded-[2px] transition-all cursor-pointer ${
                soundEnabled ? 'bg-green-accent text-bg-dark' : 'bg-transparent border border-border-dark text-gray-500'
              }`}
            >
              {soundEnabled ? 'ACTIVE' : 'MUTED'}
            </button>
          </div>

          {/* Toast Notification Switch */}
          <div className="flex items-center justify-between p-2 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-gray-400">Dynamic Toast Notifications</span>
            <button
              onClick={() => {
                sound.playClick();
                setSettings({ notificationsEnabled: !notificationsEnabled });
              }}
              className={`px-3 py-1 text-[10px] uppercase font-bold rounded-[2px] transition-all cursor-pointer ${
                notificationsEnabled ? 'bg-green-accent text-bg-dark' : 'bg-transparent border border-border-dark text-gray-500'
              }`}
            >
              {notificationsEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          {/* Auto Trade Switch */}
          <div className="flex items-center justify-between p-2 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-gray-400">Auto Trade Confirmation</span>
            <button
              onClick={() => {
                sound.playClick();
                setSettings({ autoConfirm: !autoConfirm });
              }}
              className={`px-3 py-1 text-[10px] uppercase font-bold rounded-[2px] transition-all cursor-pointer ${
                autoConfirm ? 'bg-green-accent text-bg-dark' : 'bg-transparent border border-border-dark text-gray-500'
              }`}
            >
              {autoConfirm ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          {/* Theme selection */}
          <div className="flex items-center justify-between p-2 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-gray-400">Terminal Theme</span>
            <span className="text-[10px] text-primary-blue font-bold tracking-widest uppercase">
              DARK THEME ONLY
            </span>
          </div>

          {/* Currency dropdown */}
          <div className="flex items-center justify-between p-2 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-gray-400">Display Currency</span>
            <select
              value={currency}
              onChange={(e) => {
                sound.playClick();
                setSettings({ currency: e.target.value });
              }}
              className="bg-bg-dark border border-border-dark text-[10px] text-gray-300 rounded-[2px] px-2 py-1 focus:outline-none focus:border-primary-blue font-bold"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>

          {/* Language dropdown */}
          <div className="flex items-center justify-between p-2 rounded-[2px] bg-bg-dark/40 border border-border-dark/40">
            <span className="text-gray-400">System Language</span>
            <select
              value={language}
              onChange={(e) => {
                sound.playClick();
                setSettings({ language: e.target.value });
              }}
              className="bg-bg-dark border border-border-dark text-[10px] text-gray-300 rounded-[2px] px-2 py-1 focus:outline-none focus:border-primary-blue font-bold"
            >
              <option value="EN">English</option>
              <option value="ES">Español</option>
              <option value="FR">Français</option>
              <option value="ZH">中文</option>
              <option value="DE">Deutsch</option>
            </select>
          </div>
        </div>

        {/* Danger zone hard resets */}
        <div className="pt-3.5 border-t border-border-dark/60 grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset your Demo Balance to $1,000.00?')) {
                sound.playClick();
                resetDemoBalance();
              }
            }}
            className="py-1.5 border border-red-accent/15 bg-red-accent/5 hover:bg-red-accent/10 hover:border-red-accent/30 text-red-accent text-[9px] font-mono font-bold uppercase tracking-wider rounded-[2px] transition-all cursor-pointer"
          >
            Reset Demo Account
          </button>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to permanently clear all trading history logs?')) {
                sound.playClick();
                clearHistory();
              }
            }}
            className="py-1.5 border border-red-accent/15 bg-red-accent/5 hover:bg-red-accent/10 hover:border-red-accent/30 text-red-accent text-[9px] font-mono font-bold uppercase tracking-wider rounded-[2px] transition-all cursor-pointer"
          >
            Reset Trade History
          </button>
        </div>
      </div>

      {/* Deposit & Withdrawal Modal Panels */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 bg-bg-dark/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className="bg-card-dark border border-border-dark rounded-[3px] p-5 w-full max-w-sm relative"
            >
              {activeModal === 'deposit' ? (
                <div>
                  {/* --- DEPOSIT FLOW --- */}
                  {depositStep === 'form' && (
                    <form onSubmit={handleDepositNext} className="space-y-4">
                      <h4 className="text-xs font-bold text-white font-display uppercase tracking-widest text-center border-b border-border-dark pb-2 mb-2">
                        Simulated Deposit Gateway
                      </h4>

                      {/* Payment selection tabs */}
                      <div className="grid grid-cols-2 gap-1.5 p-0.5 bg-bg-dark border border-border-dark rounded-[3px]">
                      <button
                          type="button"
                          onClick={() => { sound.playClick(); setMethod('mobile_money'); }}
                          className={`py-1.5 text-[10px] font-mono uppercase rounded-[2px] flex items-center justify-center space-x-1.5 ${
                            method === 'mobile_money' ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Mobile Money</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => { sound.playClick(); setMethod('stripe'); }}
                          className={`py-1.5 text-[10px] font-mono uppercase rounded-[2px] flex items-center justify-center space-x-1.5 ${
                            method === 'stripe' ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Credit Card</span>
                        </button>
                      
                      </div>

                      {/* Provider selection for Mobile Money */}
                      {method === 'mobile_money' && (
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-gray-500 uppercase">Provider</label>
                          <select
                            value={provider}
                            onChange={(e) => { sound.playClick(); setProvider(e.target.value); }}
                            className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-1.5 focus:outline-none focus:border-primary-blue"
                          >
                            {['M-Pesa', 'Airtel Money', 'Tigo Pesa', 'HaloPesa', 'Mixx by Yas'].map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Stripe Card Details */}
                      {method === 'stripe' && (
                          <div className="space-y-3">

                              <div>
                                  <label className="text-[9px] font-mono text-gray-500 uppercase">
                                      Card Holder Name
                                  </label>

                                  <input
                                      type="text"
                                      required
                                      placeholder="John Smith"
                                      className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-white text-xs focus:border-primary-blue outline-none"
                                  />
                              </div>

                              <div>
                                  <label className="text-[9px] font-mono text-gray-500 uppercase">
                                      Card Number
                                  </label>

                                  <input
                                      type="text"
                                      required
                                      maxLength={19}
                                      placeholder="4242 4242 4242 4242"
                                      className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-white text-xs focus:border-primary-blue outline-none"
                                  />
                              </div>

                              <div className="grid grid-cols-2 gap-2">

                                  <div>
                                      <label className="text-[9px] font-mono text-gray-500 uppercase">
                                          Expiry
                                      </label>

                                      <input
                                          type="text"
                                          required
                                          placeholder="MM/YY"
                                          maxLength={5}
                                          className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-white text-xs"
                                      />
                                  </div>

                                  <div>
                                      <label className="text-[9px] font-mono text-gray-500 uppercase">
                                          CVV
                                      </label>

                                      <input
                                          type="password"
                                          required
                                          maxLength={4}
                                          placeholder="123"
                                          className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-white text-xs"
                                      />
                                  </div>

                              </div>

                          </div>
                      )}
                      
                      {/* Amount Dropdown */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-gray-500 uppercase block mb-0.5">
                          Select Predefined Amount (USD)
                        </label>
                        <div className="relative">
                          <select
                            id="deposit-predefined-select"
                            value={amount}
                            onChange={(e) => { sound.playClick(); setAmount(e.target.value); }}
                            className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-2 pr-8 appearance-none focus:outline-none focus:border-primary-blue"
                          >
                            {PREDEFINED_DEPOSITS.map((val) => (
                              <option key={val} value={val}>${val.toLocaleString()}</option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2.5 pointer-events-none" />
                        </div>

                        {/* Amount selection pill items */}
                        <div className="grid grid-cols-4 gap-1 pt-1">
                          {PREDEFINED_DEPOSITS.map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => { sound.playClick(); setAmount(val.toString()); }}
                              className={`py-1 text-[10px] font-mono rounded-[2px] border transition-all ${
                                amount === val.toString()
                                  ? 'bg-primary-blue/15 border-primary-blue text-primary-blue font-bold'
                                  : 'bg-bg-dark/40 border-border-dark text-gray-400 hover:border-gray-600 hover:text-white'
                              }`}
                            >
                              ${val}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Phone number for mobile money */}
                      {method === 'mobile_money' && (
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-gray-500 uppercase">Phone Number</label>
                          <input
                            id="modal-phone-input"
                            type="tel"
                            required
                            placeholder="+254 700 000 000"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-1.5 focus:outline-none focus:border-primary-blue"
                          />
                        </div>
                      )}

                      {/* Limit Guidelines Warning Note */}
                      <div className="bg-primary-blue/5 border border-primary-blue/10 p-2 rounded-[2px] text-center">
                        <p className="text-[10px] font-mono text-primary-blue font-bold tracking-wider uppercase">
                          Minimum Deposit: $20
                        </p>
                        <p className="text-[8px] text-gray-400 font-sans mt-0.5 leading-normal">
                          Only predefined amounts are supported. Under any circumstance, deposits below $20 are rejected.
                        </p>
                      </div>

                      {/* Control buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => { sound.playClick(); setActiveModal(null); }}
                          className="bg-transparent border border-border-dark text-gray-400 text-xs py-1.5 rounded-[2px] hover:text-white font-mono"
                        >
                          CANCEL
                        </button>
                        <button
                          type="submit"
                          className="bg-primary-blue text-white text-xs font-bold py-1.5 rounded-[2px] hover:bg-primary-blue/90 font-mono"
                        >
                          NEXT
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Confirmation step */}
                  {depositStep === 'confirming' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-white font-display uppercase tracking-widest text-center border-b border-border-dark pb-2 mb-2">
                        Confirm Deposit Order
                      </h4>

                      <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3.5 space-y-2.5 font-mono text-xs">
                        <div className="flex justify-between items-center text-gray-400">
                          <span>Deposit Value:</span>
                          <span className="text-white font-bold">${parseFloat(amount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-gray-400">
                          <span>Method:</span>
                          <span className="text-white uppercase">
                            {method === 'stripe' ? 'Credit Card (Stripe)' : `Mobile Money (${provider})`}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-gray-400">
                          <span>Processing Fee:</span>
                          <span className="text-green-accent font-semibold">$0.00 (FREE)</span>
                        </div>
                        <div className="border-t border-border-dark/60 pt-2 flex justify-between items-center text-sm font-bold text-white">
                          <span>Total to Pay:</span>
                          <span className="text-orange-accent">${parseFloat(amount).toFixed(2)}</span>
                        </div>
                      </div>

                      <p className="text-[9px] text-gray-400 leading-normal text-center">
                        🔒 Virtuality secured. Your bank account will NOT be charged. Clicking below initiates simulated gateway communication.
                      </p>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => { sound.playClick(); setDepositStep('form'); }}
                          className="bg-transparent border border-border-dark text-gray-400 text-xs py-1.5 rounded-[2px] hover:text-white font-mono"
                        >
                          BACK
                        </button>
                        <button
                          type="button"
                          onClick={startDepositProcess}
                          className="bg-green-accent text-bg-dark text-xs font-bold py-1.5 rounded-[2px] hover:bg-green-accent/90 font-mono"
                        >
                          CONFIRM & PAY
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Processing animation */}
                  {depositStep === 'processing' && (
                    <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <Loader2 className="w-12 h-12 text-primary-blue animate-spin" />
                        <span className="absolute w-2 h-2 bg-green-accent rounded-full animate-ping" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-mono text-white tracking-widest uppercase font-bold animate-pulse">
                          {processingText}
                        </p>
                        <p className="text-[9px] text-gray-500 font-sans">Simulating electronic clearing...</p>
                      </div>
                    </div>
                  )}

                  {/* Premium success modal with rolling counter */}
                  {depositStep === 'success' && (
                    <div className="text-center space-y-5 py-4">
                      <div className="w-14 h-14 bg-green-accent/10 border border-green-accent/20 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8 text-green-accent" />
                      </div>

                      <div>
                        <h4 className="text-md font-bold text-green-accent font-display tracking-wide uppercase">
                          ✅ Deposit Successful
                        </h4>
                        <p className="text-2xl font-mono font-black text-white mt-1.5">
                          +${parseFloat(amount).toFixed(2)} Added
                        </p>
                      </div>

                      <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3 text-center">
                        <span className="text-[9px] font-mono text-gray-500 uppercase block">Current Balance</span>
                        <span className="text-lg font-mono font-black text-orange-accent block mt-1">
                          ${displayBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => { sound.playClick(); setActiveModal(null); }}
                        className="w-full bg-primary-blue text-white text-xs font-bold py-2 rounded-[2px] hover:bg-primary-blue/90 uppercase tracking-widest font-mono"
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* --- WITHDRAW FLOW --- */
                <div>
                  <h4 className="text-xs font-bold text-white font-display uppercase tracking-widest text-center border-b border-border-dark pb-2 mb-2">
                    Withdrawal Gateway
                  </h4>

                  {successMsg ? (
                    <div className="py-8 flex flex-col items-center justify-center text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-green-accent animate-bounce" />
                      <p className="text-xs font-mono text-white">{successMsg}</p>
                    </div>
                  ) : (
                    <form onSubmit={handleWithdrawSubmit} className="space-y-4">
                      {/* Payment selection tabs */}
                      <div className="grid grid-cols-2 gap-1.5 p-0.5 bg-bg-dark border border-border-dark rounded-[3px]">
                      <button
                          type="button"
                          onClick={() => { sound.playClick(); setMethod('mobile_money'); }}
                          className={`py-1.5 text-[10px] font-mono uppercase rounded-[2px] flex items-center justify-center space-x-1.5 ${
                            method === 'mobile_money' ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Mobile Money</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { sound.playClick(); setMethod('stripe'); }}
                          className={`py-1.5 text-[10px] font-mono uppercase rounded-[2px] flex items-center justify-center space-x-1.5 ${
                            method === 'stripe' ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Credit Card</span>
                        </button>
                        
                      </div>

                      {/* Provider selection for Mobile Money */}
                      {method === 'mobile_money' && (
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-gray-500 uppercase">Provider</label>
                          <select
                            value={provider}
                            onChange={(e) => { sound.playClick(); setProvider(e.target.value); }}
                            className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-1.5 focus:outline-none focus:border-primary-blue"
                          >
                            {['M-Pesa', 'Airtel Money', 'Tigo Pesa', 'HaloPesa', 'Mixx by Yas'].map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Amount Field */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-gray-500 uppercase">Amount (USD)</label>
                        <input
                          id="modal-amount-input"
                          type="number"
                          required
                          min="10"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-2 focus:outline-none focus:border-primary-blue"
                        />
                      </div>

                      {/* Optional mobile phone number */}
                      {method === 'mobile_money' && (
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-gray-500 uppercase">Phone Number</label>
                          <input
                            id="modal-phone-input"
                            type="tel"
                            required
                            placeholder="+254 700 000 000"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-1.5 focus:outline-none focus:border-primary-blue"
                          />
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => { sound.playClick(); setActiveModal(null); }}
                          className="bg-transparent border border-border-dark text-gray-400 text-xs py-1.5 rounded-[2px] hover:text-white font-mono"
                        >
                          CANCEL
                        </button>
                        <button
                          id="modal-submit-btn"
                          type="submit"
                          className="bg-primary-blue text-white text-xs font-bold py-1.5 rounded-[2px] hover:bg-primary-blue/90 font-mono"
                        >
                          WITHDRAW
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showLogoutDialog && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-sm mx-4 rounded-md border border-border-dark bg-card-dark overflow-hidden shadow-2xl"
            >

              {/* Header */}
              <div className="p-6 border-b border-border-dark text-center">

                <div className="mx-auto w-14 h-14 rounded-full bg-red-accent/10 border border-red-accent/20 flex items-center justify-center">
                  <LogOut className="w-7 h-7 text-red-accent" />
                </div>

                <h2 className="mt-4 text-lg font-bold text-white">
                  Sign Out
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Are you sure you want to logout from your trading account?
                </p>

              </div>

              {/* Buttons */}

              <div className="grid grid-cols-2 gap-3 p-5">

                <button
                  onClick={() => {
                    sound.playClick();
                    setShowLogoutDialog(false);
                  }}
                  className="py-2 rounded-md border border-border-dark bg-bg-dark text-gray-300 hover:border-gray-500 transition"
                >
                  Cancel
                </button>

                <button
                  disabled={loggingOut}
                  onClick={async () => {
                    sound.playClick();

                    setLoggingOut(true);

                    try {
                      await logout();
                    } finally {
                      setLoggingOut(false);
                      setShowLogoutDialog(false);
                    }
                  }}
                  className="py-2 rounded-md bg-red-accent text-white hover:opacity-90 transition disabled:opacity-60 flex justify-center items-center gap-2"
                >
                  {loggingOut ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Signing Out...
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4" />
                      Logout
                    </>
                  )}
                </button>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
