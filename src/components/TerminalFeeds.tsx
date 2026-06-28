/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { ASSETS_LIST } from '../utils/marketData';
import { Newspaper, BellRing, Terminal, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FeedItem {
  id: string;
  type: 'buy' | 'sell' | 'news';
  message: string;
  timestamp: string;
}

export default function TerminalFeeds() {
  const { activeAsset } = useTradeStore();
  const [feed, setFeed] = useState<FeedItem[]>([]);

  // Sample static templates to construct dynamic bulletins
  const newsTemplates = [
    'gains momentum on positive economic indicators.',
    'breaks key resistance level, bullish pressure intensifies.',
    'retraces to daily moving average as volatility decreases.',
    'liquidity spikes in Asian trading session on high volume.',
    'analysts expect minor consolidation before next breakout.',
    'reaches high of the week as retail demand skyrockets.',
    'risk premium spikes, short sellers exit position.'
  ];

  const globalBuyers = ['AlphaTrader', 'CryptoNaut', 'Bybit_User', 'ForexProX', 'SynthBot_01', 'QuantScalper', 'FX_Sniper'];

  useEffect(() => {
    // Bootstrap initial list
    const initialFeed: FeedItem[] = Array.from({ length: 4 }, (_, i) => {
      const asset = ASSETS_LIST[Math.floor(Math.random() * ASSETS_LIST.length)];
      const isNews = Math.random() < 0.5;
      
      if (isNews) {
        return {
          id: `feed-init-${i}`,
          type: 'news',
          message: `📰 MARKET NEWS: ${asset.name} (${asset.id}) ${newsTemplates[Math.floor(Math.random() * newsTemplates.length)]}`,
          timestamp: new Date(Date.now() - (4 - i) * 15000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };
      } else {
        const direction = Math.random() < 0.5 ? 'buy' : 'sell';
        const user = globalBuyers[Math.floor(Math.random() * globalBuyers.length)];
        return {
          id: `feed-init-${i}`,
          type: direction,
          message: `⚡ ORDER: ${user} executed ${direction.toUpperCase()} on ${asset.id} @ ${asset.basePrice.toLocaleString('en-US')}`,
          timestamp: new Date(Date.now() - (4 - i) * 15000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };
      }
    });

    setFeed(initialFeed);

    // Dynamic rotation intervals
    const interval = setInterval(() => {
      const asset = ASSETS_LIST[Math.floor(Math.random() * ASSETS_LIST.length)];
      const isNews = Math.random() < 0.45;
      let newMsg = '';
      let type: 'buy' | 'sell' | 'news' = 'news';

      if (isNews) {
        newMsg = `📰 NEWS: ${asset.name} (${asset.id}) ${newsTemplates[Math.floor(Math.random() * newsTemplates.length)]}`;
        type = 'news';
      } else {
        const direction = Math.random() < 0.5 ? 'buy' : 'sell';
        const user = globalBuyers[Math.floor(Math.random() * globalBuyers.length)];
        newMsg = `⚡ ORDER: ${user} placed ${direction.toUpperCase()} on ${asset.id} @ ${(asset.basePrice * (1 + (Math.random() - 0.5) * 0.02)).toLocaleString('en-US', { maximumFractionDigits: asset.decimals })}`;
        type = direction;
      }

      const newItem: FeedItem = {
        id: `feed-${Math.random().toString(36).substring(3, 8)}`,
        type,
        message: newMsg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      setFeed(prev => [newItem, ...prev.slice(0, 7)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card-dark border border-border-dark rounded-[3px] p-3 select-none">
      {/* Feed Title */}
      <div className="flex items-center space-x-1.5 pb-2 border-b border-border-dark/60 mb-2">
        <Terminal className="w-3.5 h-3.5 text-primary-blue" />
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-300">Live Global Terminal Activity</span>
      </div>

      {/* Scrolling Stream Window */}
      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {feed.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-[9.5px] font-mono leading-relaxed p-1.5 rounded-[2px] bg-bg-dark/40 border border-border-dark/30 flex items-start justify-between space-x-2"
            >
              <div className="flex items-start space-x-1.5 min-w-0">
                <span className="mt-0.5 shrink-0">
                  {item.type === 'news' ? (
                    <Newspaper className="w-3 h-3 text-orange-accent" />
                  ) : item.type === 'buy' ? (
                    <Activity className="w-3 h-3 text-green-accent" />
                  ) : (
                    <Activity className="w-3 h-3 text-red-accent" />
                  )}
                </span>
                <span className={`truncate ${
                  item.type === 'news' ? 'text-gray-300' : item.type === 'buy' ? 'text-green-accent/85' : 'text-red-accent/85'
                }`}>
                  {item.message}
                </span>
              </div>
              <span className="text-gray-600 shrink-0 text-[8px]">{item.timestamp}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
