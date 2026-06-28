/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useTradeStore } from '../hooks/useTradeStore';
import { motion } from 'motion/react';
import { Percent, Cpu } from 'lucide-react';

export default function DigitStats() {
  const { lastDigits } = useTradeStore();

  // Calculate occurrences and probabilities on-the-fly from the rolling 100 digit window
  const total = lastDigits.length || 1;
  const counts = Array(10).fill(0);
  
  lastDigits.forEach(digit => {
    if (digit >= 0 && digit <= 9) {
      counts[digit]++;
    }
  });

  const stats = counts.map((count, index) => {
    const probability = (count / total) * 100;
    return {
      digit: index,
      percentage: probability,
      count
    };
  });

  // Highlight highest and lowest probabilities for high-end professional analytical presentation
  const percentages = stats.map(s => s.percentage);
  const maxPct = Math.max(...percentages);
  const minPct = Math.min(...percentages);

  return (
    <div className="bg-card-dark border border-border-dark p-3 rounded-[3px] select-none">
      <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-border-dark">
        <div className="flex items-center space-x-1.5">
          <Cpu className="w-3.5 h-3.5 text-primary-blue" />
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
            Real-time Digit Analysis
          </span>
        </div>
        <div className="flex items-center space-x-2 text-[9px] font-mono text-gray-500">
          <span className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 bg-green-accent rounded-full" />
            <span>HOT</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 bg-red-accent rounded-full" />
            <span>COLD</span>
          </span>
        </div>
      </div>

      {/* Grid of digits */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
        {stats.map((item) => {
          const isHot = item.percentage === maxPct;
          const isCold = item.percentage === minPct;
          
          let ringColor = 'border-border-dark';
          let textColor = 'text-white';
          let barColor = 'bg-primary-blue';
          
          if (isHot) {
            ringColor = 'border-green-accent/40';
            textColor = 'text-green-accent font-bold';
            barColor = 'bg-green-accent';
          } else if (isCold) {
            ringColor = 'border-red-accent/40';
            textColor = 'text-red-accent font-bold';
            barColor = 'bg-red-accent';
          }

          return (
            <div
              key={item.digit}
              className={`bg-bg-dark border ${ringColor} p-1.5 sm:p-2 rounded-[2px] flex flex-col items-center justify-between h-[65px] transition-all`}
            >
              {/* Digit Label */}
              <span className={`text-xs font-mono font-medium ${textColor}`}>
                {item.digit}
              </span>

              {/* Progress bar */}
              <div className="w-full h-1 bg-border-dark rounded-[1px] overflow-hidden my-1 relative">
                <motion.div
                  className={`absolute left-0 top-0 bottom-0 ${barColor}`}
                  initial={{ width: '0%' }}
                  animate={{ width: `${item.percentage}%` }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                />
              </div>

              {/* Probability percentage */}
              <span className="text-[9px] font-mono text-gray-400 mt-0.5">
                {item.percentage.toFixed(0)}%
              </span>
            </div>
          );
        })}
      </div>
      
      <div className="mt-2 text-right">
        <span className="text-[8px] font-mono text-gray-500 uppercase tracking-wider">
          Sample Window: Rolling 100 ticks
        </span>
      </div>
    </div>
  );
}
