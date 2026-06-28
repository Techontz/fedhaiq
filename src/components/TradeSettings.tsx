/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { useTradeStore, getDailyLimit } from '../hooks/useTradeStore';
import { TradeDirection } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Settings2, ArrowUpRight, ArrowDownRight, ShieldCheck, HelpCircle, Loader2 } from 'lucide-react';

export default function TradeSettings() {
  const {
    amount,
    multiplier,
    duration,
    takeProfit,
    stopLoss,
    isTrading,
    tradingPhase,
    setTradeSettings,
    executeTrade,
    accountType,
    demoBalance,
    realBalance,
    activeTrade,
    activeAsset,
    hasDeposited,
    lastDepositAmount,
    tradesCountToday,
    tradeLimitResetTime
  } = useTradeStore();

  const limit = getDailyLimit(lastDepositAmount);

  // Force re-render every second
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick(v => v + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const now = Date.now();

  const remaining =
    tradeLimitResetTime > now
      ? tradeLimitResetTime - now
      : 0;

  const isLimitReached =
    limit !== 'unlimited' &&
    tradesCountToday >= limit &&
    remaining > 0;

  const hours = Math.floor(remaining / 3600000);

  const minutes = Math.floor(
    (remaining % 3600000) / 60000
  );

  const seconds = Math.floor(
    (remaining % 60000) / 1000
  );

  const currentBalance = accountType === 'demo' ? demoBalance : realBalance;

  const getDecimals = () => {
    if (activeAsset === 'EURUSD') return 5;
    return 2;
  };

  const handleAmountChange = (val: number) => {
    if (val < 1) return;
    setTradeSettings({ amount: val });
  };

  const handleMultiplierChange = (val: number) => {
    if (val < 1 || val > 100) return;
    setTradeSettings({ multiplier: val });
  };

  const handleDurationChange = (val: number) => {
    if (val < 1) return;
    setTradeSettings({ duration: val });
  };

  const onExecute = (direction: TradeDirection) => {
    if (isTrading) return;
    executeTrade(direction);
  };

  return (
    <div className="bg-card-dark border border-border-dark p-3 rounded-[3px] select-none flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-border-dark">
          <div className="flex items-center space-x-1.5">
            <Settings2 className="w-3.5 h-3.5 text-primary-blue" />
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Risk Management & Sizing</span>
          </div>
          <HelpCircle className="w-3 h-3 text-gray-500 cursor-pointer hover:text-white" />
        </div>

        {/* Amount Input */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono text-gray-500 uppercase">Trade Amount ($)</label>
            <span className="text-[10px] font-mono text-gray-400">Bal: ${currentBalance.toFixed(2)}</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            <button
              id="amount-minus"
              type="button"
              onClick={() => handleAmountChange(amount - 5)}
              className="bg-bg-dark border border-border-dark text-xs text-gray-400 hover:text-white hover:border-gray-500 rounded-[2px] py-1 transition-all"
            >
              -5
            </button>
            <input
              id="amount-input"
              type="number"
              value={amount}
              onChange={(e) => handleAmountChange(parseFloat(e.target.value) || 0)}
              className="col-span-2 bg-bg-dark border border-border-dark text-center font-mono text-xs text-white rounded-[2px] py-1 focus:outline-none focus:border-primary-blue"
            />
            <button
              id="amount-plus"
              type="button"
              onClick={() => handleAmountChange(amount + 5)}
              className="bg-bg-dark border border-border-dark text-xs text-gray-400 hover:text-white hover:border-gray-500 rounded-[2px] py-1 transition-all"
            >
              +5
            </button>
          </div>

          {/* Multiplier / Leverage */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Multiplier</label>
              <span className="text-[10px] font-mono text-primary-blue">x{multiplier}</span>
            </div>
            <div className="grid grid-cols-4 gap-1 text-[9px] font-mono">
              {([5, 10, 20, 50] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleMultiplierChange(m)}
                  className={`border rounded-[2px] py-1 transition-all ${
                    multiplier === m
                      ? 'bg-primary-blue border-primary-blue text-white font-bold'
                      : 'bg-bg-dark border-border-dark text-gray-400 hover:text-white hover:border-gray-500'
                  }`}
                >
                  {m}x
                </button>
              ))}
            </div>
          </div>

          {/* Contract Duration */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Ticks Duration</label>
              <span className="text-[10px] font-mono text-green-accent">{duration} Ticks</span>
            </div>
            <div className="grid grid-cols-4 gap-1 text-[9px] font-mono">
              {([2, 5, 10, 15] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleDurationChange(d)}
                  className={`border rounded-[2px] py-1 transition-all ${
                    duration === d
                      ? 'bg-primary-blue border-primary-blue text-white font-bold'
                      : 'bg-bg-dark border-border-dark text-gray-400 hover:text-white hover:border-gray-500'
                  }`}
                >
                  {d}s
                </button>
              ))}
            </div>
          </div>

          {/* TP & SL row */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-dark/60">
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-gray-500 uppercase">Take Profit ($)</label>
              <input
                id="tp-input"
                type="text"
                placeholder="None"
                value={takeProfit}
                onChange={(e) => setTradeSettings({ takeProfit: e.target.value })}
                className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-1 text-center focus:outline-none focus:border-primary-blue"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-gray-500 uppercase">Stop Loss ($)</label>
              <input
                id="sl-input"
                type="text"
                placeholder="None"
                value={stopLoss}
                onChange={(e) => setTradeSettings({ stopLoss: e.target.value })}
                className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-1 text-center focus:outline-none focus:border-primary-blue"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Buy & Sell Bottom Actions */}
      <div className="mt-4 pt-4 border-t border-border-dark">
        <AnimatePresence mode="wait">
          {activeTrade && activeTrade.phase === 'active' ? (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="bg-bg-dark border border-border-dark rounded-[3px] p-3 flex flex-col justify-between h-[96px] font-mono"
            >
              <div className="flex justify-between items-center text-[10px]">
                <div className="flex items-center space-x-1.5">
                  <span className={`px-1.5 py-0.5 rounded-[1px] font-bold text-[8px] text-bg-dark ${
                    activeTrade.direction === 'buy' ? 'bg-green-accent' : 'bg-red-accent'
                  }`}>
                    {activeTrade.direction.toUpperCase()}
                  </span>
                  <span className="text-gray-400">x{activeTrade.multiplier}</span>
                </div>
                <div className="text-gray-500 text-[8px] animate-pulse">LIVE MONITORING</div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-500">PROFIT/LOSS:</span>
                <span className={`text-sm font-black tracking-tight ${
                  activeTrade.liveProfit >= 0 ? 'text-green-accent' : 'text-red-accent'
                }`}>
                  {activeTrade.liveProfit >= 0 ? '+' : '-'}${Math.abs(activeTrade.liveProfit).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center text-[9px] text-gray-400 border-t border-border-dark/60 pt-1.5">
                <div>
                  <span className="text-gray-600">ENTRY: </span>
                  <span className="text-gray-300 font-semibold">{activeTrade.entryPrice.toFixed(getDecimals())}</span>
                </div>
                <div>
                  <span className="text-gray-600">NOW: </span>
                  <span className="text-gray-300 font-semibold">{activeTrade.currentPrice.toFixed(getDecimals())}</span>
                </div>
              </div>
            </motion.div>
          ) : isTrading ? (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="bg-bg-dark border border-primary-blue/30 rounded-[3px] p-4 flex flex-col items-center justify-center space-y-2 text-center h-[96px]"
            >
              <Loader2 className="w-5 h-5 text-primary-blue animate-spin" />
              <div className="text-[10px] font-mono uppercase tracking-widest text-primary-blue font-bold">
                {tradingPhase}
              </div>
              <span className="text-[8px] font-mono text-gray-500">RESOLVING DEVIATION...</span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 gap-2 h-[96px]"
            >
              {/* Buy Button */}
              <motion.button
                id="execute-buy-btn"
                whileTap={{ scale: 0.96 }}
                disabled={accountType === 'real' && isLimitReached}
                onClick={() => onExecute('buy')}
                className={`font-display font-bold text-sm rounded-[3px] flex flex-col items-center justify-center cursor-pointer shadow-lg hover:shadow-green-accent/10 hover:opacity-95 transition-all duration-200 w-full h-full ${
                  accountType === 'real' && isLimitReached
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed border border-gray-600 shadow-none'
                    : 'bg-green-accent text-bg-dark'
                }`}
              >
                <ArrowUpRight className="w-6 h-6 mb-0.5" />
                <span className="tracking-wider">BUY</span>
                <span className="text-[9px] font-mono opacity-85 font-normal mt-0.5">${amount} CONTRACT</span>
              </motion.button>

              {/* Sell Button */}
              <motion.button
                id="execute-sell-btn"
                whileTap={{ scale: 0.96 }}
                disabled={accountType === 'real' && isLimitReached}
                onClick={() => onExecute('sell')}
                className={`font-display font-bold text-sm rounded-[3px] flex flex-col items-center justify-center cursor-pointer shadow-lg hover:shadow-red-accent/10 hover:opacity-95 transition-all duration-200 w-full h-full ${
                  accountType === 'real' && isLimitReached
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed border border-gray-600 shadow-none'
                    : 'bg-red-accent text-white'
                }`}
              >
                <ArrowDownRight className="w-6 h-6 mb-0.5" />
                <span className="tracking-wider">SELL</span>
                <span className="text-[9px] font-mono opacity-85 font-normal mt-0.5">${amount} CONTRACT</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {accountType === 'real' && hasDeposited && (
          <div className="mt-4 p-2.5 bg-bg-dark border border-border-dark rounded-[2px] space-y-1.5 font-mono text-[10px]">
            <div className="flex justify-between items-center text-gray-500">
              <span className="uppercase tracking-wider">Daily Trade Limit</span>
              <span className="text-white font-bold">
                {limit === 'unlimited' ? 'UNLIMITED' : `${tradesCountToday} / ${limit}`}
              </span>
            </div>
            {limit !== 'unlimited' && (
              <div className="w-full bg-border-dark h-1 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    isLimitReached ? 'bg-red-accent animate-pulse' : 'bg-primary-blue'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      (tradesCountToday / limit) * 100
                    )}%`
                  }}
                />
              </div>
            )}
            {isLimitReached ? (
              <div className="text-[8px] text-red-accent/90 leading-relaxed">
                <>
                  Daily limit reached.

                  <br />

                  Trading unlocks in

                  <br />

                  {hours.toString().padStart(2, '0')}:
                  {minutes.toString().padStart(2, '0')}:
                  {seconds.toString().padStart(2, '0')}
                </>
              </div>
            ) : limit !== 'unlimited' ? (
              <div className="text-[8px] text-gray-500 leading-relaxed">
                {Math.max(0, limit - tradesCountToday)} trades remaining before the 24-hour cooldown starts.
              </div>
            ) : (
              <div className="text-[8px] text-green-accent leading-relaxed">
                Unlimited trading active. Thank you for your VIP premium deposit status!
              </div>
            )}
          </div>
        )}

        <div className="mt-3 flex items-center justify-center space-x-1.5 text-gray-500 font-mono text-[8px] uppercase">
          <ShieldCheck className="w-3 h-3 text-green-accent" />
          <span>Secured high-grade routing protocol</span>
        </div>
      </div>
    </div>
  );
}
