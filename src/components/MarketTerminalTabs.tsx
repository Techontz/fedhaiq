/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { getAssetById } from '../utils/marketData';
import { Activity, Percent, BrainCircuit, ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/sound';

export default function MarketTerminalTabs() {
  const { activeAsset, marketPrice } = useTradeStore();
  const [activeTab, setActiveTab] = useState<'ai' | 'depth' | 'sentiment'>('ai');

  const meta = useMemo(() => getAssetById(activeAsset), [activeAsset]);
  const decimals = meta.decimals;

  // 1. Order Book State
  const [orderBook, setOrderBook] = useState<{ bids: { price: number; amount: number }[]; asks: { price: number; amount: number }[] }>({ bids: [], asks: [] });

  // 2. Sentiment State
  const [sentiment, setSentiment] = useState({ bullish: 62, bearish: 31, neutral: 7 });

  // 3. AI Analysis State
  const [aiData, setAiData] = useState({
    recommendation: 'STRONG BUY',
    confidence: 88,
    risk: 'LOW',
    momentum: 'BULLISH EXTENSION',
    volatility: 'HIGH',
    probability: 89,
    expectedProfit: '85% - 95%',
    duration: '3 - 5s'
  });

  // Handle continuous updates and resets on asset change
  useEffect(() => {
    // Initial generator
    const generateStats = () => {
      // Order book bids and asks
      const bids = Array.from({ length: 5 }, (_, i) => {
        const offset = (i + 1) * (meta.spread * 0.8) + (Math.random() * meta.spread * 0.2);
        return {
          price: marketPrice - offset,
          amount: 0.1 + Math.random() * 5.2
        };
      });

      const asks = Array.from({ length: 5 }, (_, i) => {
        const offset = (i + 1) * (meta.spread * 0.8) + (Math.random() * meta.spread * 0.2);
        return {
          price: marketPrice + offset,
          amount: 0.1 + Math.random() * 5.2
        };
      }).sort((a, b) => b.price - a.price); // Asks high to low

      setOrderBook({ bids, asks });

      // Market Sentiment
      const bullish = 45 + Math.floor(Math.random() * 35);
      const bearish = 90 - bullish + Math.floor(Math.random() * 8);
      const neutral = Math.max(1, 100 - bullish - bearish);
      setSentiment({ bullish, bearish, neutral });

      // AI Analysis
      const signalType = bullish > 65 ? 'STRONG BUY' : bullish > 50 ? 'BUY' : bearish > 65 ? 'STRONG SELL' : 'SELL';
      setAiData({
        recommendation: signalType,
        confidence: 70 + Math.floor(Math.random() * 25),
        risk: meta.id.startsWith('R_') ? 'HIGH' : 'MEDIUM',
        momentum: bullish > bearish ? 'ACCELERATING UP' : 'DIVERGING DOWN',
        volatility: meta.id.startsWith('R_') ? 'HIGH (CRITICAL)' : 'NORMAL',
        probability: 72 + Math.floor(Math.random() * 20),
        expectedProfit: `+${(90 + Math.random() * 15).toFixed(0)}% EST`,
        duration: '3 - 5s'
      });
    };

    generateStats();

    // Continuous ticking
    const interval = setInterval(() => {
      setOrderBook(prev => {
        const delta = meta.spread * 0.15;
        return {
          bids: prev.bids.map(b => ({
            price: marketPrice - (marketPrice - b.price > 0 ? (marketPrice - b.price) : delta),
            amount: Math.max(0.05, b.amount + (Math.random() - 0.5) * 0.4)
          })),
          asks: prev.asks.map(a => ({
            price: marketPrice + (a.price - marketPrice > 0 ? (a.price - marketPrice) : delta),
            amount: Math.max(0.05, a.amount + (Math.random() - 0.5) * 0.4)
          })).sort((a, b) => b.price - a.price)
        };
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [activeAsset, marketPrice, meta]);

  return (
    <div className="bg-card-dark border border-border-dark rounded-[3px] overflow-hidden select-none">
      {/* Header Tabs */}
      <div className="flex border-b border-border-dark/80 bg-bg-dark/60 p-1 gap-1">
        <button
          onClick={() => { sound.playClick(); setActiveTab('ai'); }}
          className={`flex-1 py-2 text-[10px] font-mono font-bold uppercase tracking-wider rounded-[2px] cursor-pointer transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'ai' ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white hover:bg-card-dark/40'
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>AI Recommendations</span>
        </button>

        <button
          onClick={() => { sound.playClick(); setActiveTab('depth'); }}
          className={`flex-1 py-2 text-[10px] font-mono font-bold uppercase tracking-wider rounded-[2px] cursor-pointer transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'depth' ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white hover:bg-card-dark/40'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Order Book</span>
        </button>

        <button
          onClick={() => { sound.playClick(); setActiveTab('sentiment'); }}
          className={`flex-1 py-2 text-[10px] font-mono font-bold uppercase tracking-wider rounded-[2px] cursor-pointer transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'sentiment' ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white hover:bg-card-dark/40'
          }`}
        >
          <Percent className="w-3.5 h-3.5" />
          <span>Sentiment</span>
        </button>
      </div>

      {/* Tabs Content */}
      <div className="p-4 bg-card-dark min-h-[160px]">
        {activeTab === 'ai' && (
          <div>
            {/* Mobile Stacked Card Rows */}
            <div className="block sm:hidden space-y-2">
              {/* Recommendation Row */}
              <div className="bg-bg-dark border border-border-dark/80 p-3 rounded-[3px] flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">Recommendation</span>
                <span className={`text-xs font-black uppercase tracking-wide px-2 py-0.5 rounded-[2px] ${
                  aiData.recommendation.includes('BUY') ? 'bg-green-accent/10 text-green-accent border border-green-accent/20' : 'bg-red-accent/10 text-red-accent border border-red-accent/20'
                }`}>
                  {aiData.recommendation}
                </span>
              </div>
              
              {/* Confidence Row */}
              <div className="bg-bg-dark border border-border-dark/80 p-3 rounded-[3px] flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">Confidence</span>
                <span className="text-xs font-mono font-bold text-white">{aiData.confidence}%</span>
              </div>

              {/* Risk Factor Row */}
              <div className="bg-bg-dark border border-border-dark/80 p-3 rounded-[3px] flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">Risk Factor</span>
                <span className={`text-xs font-mono font-bold uppercase ${
                  aiData.risk === 'HIGH' ? 'text-red-accent' : 'text-green-accent'
                }`}>
                  {aiData.risk} RISK
                </span>
              </div>

              {/* Momentum Row */}
              <div className="bg-bg-dark border border-border-dark/80 p-3 rounded-[3px] flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">Trend / Momentum</span>
                <span className="text-xs font-mono font-bold text-white truncate max-w-[180px]">{aiData.momentum}</span>
              </div>

              {/* Expected Profit Row */}
              <div className="bg-bg-dark border border-border-dark/80 p-3 rounded-[3px] flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">Expected Profit</span>
                <span className="text-xs font-mono font-bold text-green-accent">{aiData.expectedProfit}</span>
              </div>

              {/* Estimated Duration Row */}
              <div className="bg-bg-dark border border-border-dark/80 p-3 rounded-[3px] flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">Est. Duration</span>
                <span className="text-xs font-mono font-bold text-white">{aiData.duration}</span>
              </div>

              {/* Volatility Row */}
              <div className="bg-bg-dark border border-border-dark/80 p-3 rounded-[3px] flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">Implied Volatility</span>
                <span className="text-xs font-mono font-bold text-orange-accent">{aiData.volatility}</span>
              </div>
            </div>

            {/* Desktop Grid Layout */}
            <div className="hidden sm:grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Main recommendation */}
              <div className="col-span-2 bg-bg-dark border border-border-dark p-3 rounded-[2px] flex flex-col justify-between">
                <div>
                  <span className="text-[8px] font-mono text-gray-500 uppercase block">AI Signals Recommendation</span>
                  <span className={`text-sm font-black tracking-wide block mt-1 ${
                    aiData.recommendation.includes('BUY') ? 'text-green-accent' : 'text-red-accent'
                  }`}>
                    {aiData.recommendation}
                  </span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-border-dark/60 flex items-center justify-between">
                  <span className="text-[9px] text-gray-400 font-mono">CONFIDENCE:</span>
                  <span className="text-xs font-mono font-bold text-white">{aiData.confidence}%</span>
                </div>
              </div>

              {/* Quick stats bento tiles */}
              <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                <span className="text-[8px] text-gray-500 uppercase block">Expected Win Rate</span>
                <span className="text-sm font-bold text-white block mt-1">{aiData.probability}%</span>
                <span className="text-[8px] text-green-accent block mt-1">PROBABILITY EXCELLENT</span>
              </div>

              <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                <span className="text-[8px] text-gray-500 uppercase block">Est Profit / Trade</span>
                <span className="text-sm font-bold text-white block mt-1">{aiData.expectedProfit}</span>
                <span className="text-[8px] text-gray-500 block mt-1">DURATION: {aiData.duration}</span>
              </div>

              <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                <span className="text-[8px] text-gray-500 uppercase block">Market Momentum</span>
                <span className="text-[10px] font-bold text-white block mt-1.5 truncate">{aiData.momentum}</span>
              </div>

              <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                <span className="text-[8px] text-gray-500 uppercase block">Implied Volatility</span>
                <span className="text-[10px] font-bold text-orange-accent block mt-1.5">{aiData.volatility}</span>
              </div>

              <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                <span className="text-[8px] text-gray-500 uppercase block">Est Risk Factor</span>
                <span className={`text-[10px] font-bold block mt-1.5 ${aiData.risk === 'HIGH' ? 'text-red-accent' : 'text-green-accent'}`}>
                  {aiData.risk} RISK
                </span>
              </div>

              <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                <span className="text-[8px] text-gray-500 uppercase block">Signal Freshness</span>
                <span className="text-[10px] font-bold text-gray-400 block mt-1.5 animate-pulse">LIVE ANALYZING</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'depth' && (
          <div className="grid grid-cols-2 gap-4">
            {/* Ask / Sell Side (Red) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[8px] font-mono text-gray-500 uppercase pb-1 border-b border-border-dark/40">
                <span>Ask Price</span>
                <span>Size (Contracts)</span>
              </div>
              <div className="space-y-1">
                {orderBook.asks.map((ask, idx) => (
                  <div key={idx} className="relative flex justify-between items-center text-[10px] font-mono h-5 overflow-hidden">
                    {/* Visual depth bar bg overlay */}
                    <div 
                      className="absolute right-0 top-0 bottom-0 bg-red-accent/5 transition-all duration-500" 
                      style={{ width: `${Math.min(100, (ask.amount / 6) * 100)}%` }} 
                    />
                    <span className="text-red-accent font-semibold relative z-10">{ask.price.toFixed(decimals)}</span>
                    <span className="text-gray-300 relative z-10">{ask.amount.toFixed(3)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bid / Buy Side (Green) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[8px] font-mono text-gray-500 uppercase pb-1 border-b border-border-dark/40">
                <span>Bid Price</span>
                <span>Size (Contracts)</span>
              </div>
              <div className="space-y-1">
                {orderBook.bids.map((bid, idx) => (
                  <div key={idx} className="relative flex justify-between items-center text-[10px] font-mono h-5 overflow-hidden">
                    {/* Visual depth bar bg overlay */}
                    <div 
                      className="absolute left-0 top-0 bottom-0 bg-green-accent/5 transition-all duration-500" 
                      style={{ width: `${Math.min(100, (bid.amount / 6) * 100)}%` }} 
                    />
                    <span className="text-green-accent font-semibold relative z-10">{bid.price.toFixed(decimals)}</span>
                    <span className="text-gray-300 relative z-10">{bid.amount.toFixed(3)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sentiment' && (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="text-center">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Consensus Index Sentiment</span>
              <span className="text-xs text-gray-500 font-mono mt-0.5 block">Aggregating 1,200 simulated public order books</span>
            </div>

            {/* Triple Gauge Segment Bar */}
            <div className="w-full max-w-md h-3.5 bg-bg-dark rounded-[2px] overflow-hidden flex">
              <div className="bg-green-accent h-full flex items-center justify-center transition-all duration-500" style={{ width: `${sentiment.bullish}%` }} />
              <div className="bg-gray-600 h-full flex items-center justify-center transition-all duration-500" style={{ width: `${sentiment.neutral}%` }} />
              <div className="bg-red-accent h-full flex items-center justify-center transition-all duration-500" style={{ width: `${sentiment.bearish}%` }} />
            </div>

            {/* Labels and values */}
            <div className="flex justify-between w-full max-w-md font-mono text-[10px] pt-1">
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-green-accent" />
                <span className="text-gray-400">BULLS:</span>
                <span className="text-green-accent font-bold">{sentiment.bullish}%</span>
              </div>

              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-gray-500" />
                <span className="text-gray-400">NEUTRAL:</span>
                <span className="text-gray-300 font-bold">{sentiment.neutral}%</span>
              </div>

              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-red-accent" />
                <span className="text-gray-400">BEARS:</span>
                <span className="text-red-accent font-bold">{sentiment.bearish}%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
