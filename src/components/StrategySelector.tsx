/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { StrategyId, StrategyConfig } from '../types';
import { motion } from 'motion/react';
import { Cpu, UserCheck, ShieldAlert, Sparkles, Scale } from 'lucide-react';

function StrategySelector() {
  const { 
    strategyMode, 
    selectedStrategy, 
    setStrategyMode, 
    setSelectedStrategy,
    amount,
    multiplier
  } = useTradeStore();

  const strategies: StrategyConfig[] = [
    {
      id: 'matches',
      name: 'Matches',
      description: 'Predict exact last-digit match',
      aiConfidence: 74,
      expectedWinPercent: 12,
      riskLevel: 'High',
      estimatedProfitPercent: 850,
    },
    {
      id: 'differs',
      name: 'Differs',
      description: 'Predict last-digit differs',
      aiConfidence: 91,
      expectedWinPercent: 88,
      riskLevel: 'Low',
      estimatedProfitPercent: 9.5,
    },
    {
      id: 'even',
      name: 'Even',
      description: 'Predict an even last-digit',
      aiConfidence: 82,
      expectedWinPercent: 50,
      riskLevel: 'Medium',
      estimatedProfitPercent: 95,
    },
    {
      id: 'odd',
      name: 'Odd',
      description: 'Predict an odd last-digit',
      aiConfidence: 79,
      expectedWinPercent: 50,
      riskLevel: 'Medium',
      estimatedProfitPercent: 95,
    },
    {
      id: 'over',
      name: 'Over',
      description: 'Predict last-digit > 4',
      aiConfidence: 85,
      expectedWinPercent: 50,
      riskLevel: 'Medium',
      estimatedProfitPercent: 95,
    },
    {
      id: 'under',
      name: 'Under',
      description: 'Predict last-digit < 5',
      aiConfidence: 88,
      expectedWinPercent: 50,
      riskLevel: 'Medium',
      estimatedProfitPercent: 95,
    },
  ];

  const handleStrategySelect = (id: StrategyId) => {
    setSelectedStrategy(id);
  };

  return (
    <div className="bg-card-dark border border-border-dark p-3 rounded-[3px] select-none">
      {/* Strategy Mode Header Switch */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-border-dark">
        <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Trading Contract Strategy</span>
        
        <div className="bg-bg-dark border border-border-dark p-0.5 rounded-[3px] flex items-center">
          <button
            id="strat-ai-toggle"
            onClick={() => setStrategyMode('ai')}
            className={`px-2.5 py-0.5 text-[10px] font-mono font-medium rounded-[2px] transition-all flex items-center space-x-1 ${
              strategyMode === 'ai'
                ? 'bg-primary-blue text-white shadow-sm font-semibold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Cpu className="w-2.5 h-2.5" />
            <span>AI BOT</span>
          </button>
          <button
            id="strat-manual-toggle"
            onClick={() => setStrategyMode('manual')}
            className={`px-2.5 py-0.5 text-[10px] font-mono font-medium rounded-[2px] transition-all flex items-center space-x-1 ${
              strategyMode === 'manual'
                ? 'bg-gray-700 text-white shadow-sm font-semibold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-2.5 h-2.5" />
            <span>MANUAL</span>
          </button>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
        {strategies.map((strat) => {
          const isSelected = selectedStrategy === strat.id;
          const projectedWin = (amount * (strat.estimatedProfitPercent / 100) * (multiplier / 10)).toFixed(2);
          
          return (
            <div
              id={`strat-card-${strat.id}`}
              key={strat.id}
              onClick={() => handleStrategySelect(strat.id)}
              className={`relative bg-bg-dark border rounded-[3px] p-2 cursor-pointer transition-all duration-150 ${
                isSelected
                  ? 'border-primary-blue shadow-md'
                  : 'border-border-dark hover:border-gray-600'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white tracking-wide">{strat.name}</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">{strat.description}</p>
                </div>
                
                {strategyMode === 'ai' && (
                  <span className="bg-primary-blue/10 border border-primary-blue/20 text-primary-blue px-1.5 py-0.5 rounded-[2px] text-[8px] font-mono font-bold uppercase tracking-wider flex items-center space-x-0.5">
                    <Sparkles className="w-2 h-2" />
                    <span>AI READY</span>
                  </span>
                )}
              </div>

              {/* Sub parameters row */}
              <div className="grid grid-cols-3 gap-1 mt-2 pt-1 border-t border-border-dark/60 text-[9px] font-mono">
                <div>
                  <span className="text-gray-500 block">WIN PROB</span>
                  <span className="text-gray-300 font-semibold">{strat.expectedWinPercent}%</span>
                </div>
                <div>
                  <span className="text-gray-500 block">EST. PROFIT</span>
                  <span className="text-green-accent font-semibold">+${projectedWin}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">RISK</span>
                  <span className={`font-semibold ${
                    strat.riskLevel === 'Low' 
                      ? 'text-green-accent' 
                      : strat.riskLevel === 'Medium' 
                      ? 'text-orange-accent' 
                      : 'text-red-accent'
                  }`}>{strat.riskLevel}</span>
                </div>
              </div>

              {strategyMode === 'ai' && strat.aiConfidence && (
                <div className="mt-1.5 bg-card-dark rounded-[2px] p-1 border border-border-dark flex items-center justify-between text-[8px] font-mono text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Scale className="w-2.5 h-2.5 text-primary-blue" />
                    <span>AI Confidence:</span>
                  </div>
                  <span className="text-green-accent font-bold">{strat.aiConfidence}%</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default React.memo(StrategySelector);
