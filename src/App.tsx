/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { useTradeStore, store } from './hooks/useTradeStore';
import { AnimatePresence, motion } from 'motion/react';
import TopNav from './components/TopNav';
import BottomNav from './components/BottomNav';
import MarketGraph from './components/MarketGraph';
import DigitStats from './components/DigitStats';
import StrategySelector from './components/StrategySelector';
import TradeSettings from './components/TradeSettings';
import MarketTerminalTabs from './components/MarketTerminalTabs';
import TerminalFeeds from './components/TerminalFeeds';
import HistoryTab from './components/HistoryTab';
import ProfileTab from './components/ProfileTab';
import FundingModals from './components/FundingModals';
import { useAuth } from './context/AuthContext';
import AuthScreens from './components/AuthScreens';

export default function App() {
  const { activeTab, showTradeResult, closeTradeResult } = useTradeStore();
  const { user, loading, emailVerified } = useAuth();

  // Activate the continuous high-speed simulated price feed
  useEffect(() => {
    // Run initial price update ticks
    store.tickPrice();

    const intervalId = setInterval(() => {
      store.tickPrice();
    }, 1200); // realistic high-frequency tick refresh

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-dark text-white flex flex-col justify-center items-center font-sans space-y-4">
        <div className="flex items-end gap-2 h-16">

        {[true,false,true,false,true].map((bull,index)=>(

          <motion.div
            key={index}
            animate={{
              scaleY:[0.6,1.2,0.8,1.1,0.6]
            }}
            transition={{
              duration:1+index*0.15,
              repeat:Infinity,
              ease:"easeInOut"
            }}
            className="flex flex-col items-center"
          >

            <div className={`w-[2px] h-3 ${bull?"bg-green-accent":"bg-red-accent"}`} />

            <div
              className={`w-3 h-7 rounded-sm ${
                bull
                  ? "bg-green-accent"
                  : "bg-red-accent"
              }`}
            />

            <div className={`w-[2px] h-3 ${bull?"bg-green-accent":"bg-red-accent"}`} />

          </motion.div>

        ))}

        </div>
        <p className="text-[10px] font-mono tracking-widest text-gray-500 uppercase">
          INITIALIZING SECURE TRADING ENGINE...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreens />;
  }

  return (
    <div className="min-h-screen bg-bg-dark text-white flex flex-col font-sans pb-16">
      {/* Top Header */}
      <TopNav />

      {/* Main Container */}
      <main className="flex-1 overflow-x-hidden p-3.5 max-w-7xl mx-auto w-full">
        {activeTab === 'trade' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Left/Middle Column on Desktop: Chart + Digit Matrix */}
            <div className="col-span-1 lg:col-span-8 space-y-3.5">
              <MarketGraph />

              <DigitStats />

              {/* BUY/SELL appears immediately */}
              <div className="block lg:hidden">
                <TradeSettings />
              </div>

              <StrategySelector />

              <MarketTerminalTabs />
            </div>

            <div className="hidden lg:block lg:col-span-4">
              <div className="sticky top-20 space-y-3.5">
              <TradeSettings />

              <TerminalFeeds />
            </div>
          </div>
        </div>
        )}

        {activeTab === 'history' && <HistoryTab />}

        {activeTab === 'profile' && <ProfileTab />}
      </main>

      {/* Responsive Floating Bottom Navigation Menu */}
      <BottomNav />

      {/* Premium Trade Result Popup Modal */}
      <AnimatePresence>
        {showTradeResult && (
          <div className="fixed inset-0 bg-bg-dark/90 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-card-dark border border-border-dark p-6 rounded-[3px] w-full max-w-sm text-center relative shadow-2xl"
            >
              {showTradeResult.status === 'won' ? (
                <div className="space-y-4">
                  <div className="w-14 h-14 bg-green-accent/10 border border-green-accent/20 rounded-full flex items-center justify-center mx-auto mb-1">
                    <span className="text-2xl">🎉</span>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-green-accent font-black tracking-widest uppercase block">
                      Contract Resolved
                    </span>
                    <h3 className="text-base font-bold text-white uppercase tracking-wide">
                      Trade Won
                    </h3>
                  </div>

                  <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                    <span className="text-[8px] text-gray-500 uppercase block">Simulated Profit</span>
                    <span className="text-xl font-black text-green-accent block mt-0.5">
                      +${showTradeResult.profit.toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-left font-mono text-[8px] text-gray-400 bg-bg-dark/40 border border-border-dark/60 p-2 rounded-[2px]">
                    <div>
                      <span className="text-gray-600">ENTRY:</span>
                      <span className="text-white block mt-0.5">{showTradeResult.entryPrice.toFixed(showTradeResult.entryPrice > 100 ? 2 : 5)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">EXIT:</span>
                      <span className="text-white block mt-0.5">{showTradeResult.exitPrice.toFixed(showTradeResult.exitPrice > 100 ? 2 : 5)}</span>
                    </div>
                  </div>

                  <button
                    onClick={closeTradeResult}
                    className="w-full bg-green-accent text-bg-dark font-display font-bold py-2 text-[10px] rounded-[2px] hover:opacity-90 uppercase tracking-widest font-mono cursor-pointer transition-all"
                  >
                    Continue Trading
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-14 h-14 bg-red-accent/10 border border-red-accent/20 rounded-full flex items-center justify-center mx-auto mb-1">
                    <span className="text-2xl">📉</span>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-red-accent font-black tracking-widest uppercase block">
                      Contract Resolved
                    </span>
                    <h3 className="text-base font-bold text-white uppercase tracking-wide">
                      Trade Closed
                    </h3>
                  </div>

                  <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] font-mono">
                    <span className="text-[8px] text-gray-500 uppercase block">Simulated Loss</span>
                    <span className="text-xl font-black text-red-accent block mt-0.5">
                      -${Math.abs(showTradeResult.profit).toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-left font-mono text-[8px] text-gray-400 bg-bg-dark/40 border border-border-dark/60 p-2 rounded-[2px]">
                    <div>
                      <span className="text-gray-600">ENTRY:</span>
                      <span className="text-white block mt-0.5">{showTradeResult.entryPrice.toFixed(showTradeResult.entryPrice > 100 ? 2 : 5)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">EXIT:</span>
                      <span className="text-white block mt-0.5">{showTradeResult.exitPrice.toFixed(showTradeResult.exitPrice > 100 ? 2 : 5)}</span>
                    </div>
                  </div>

                  <button
                    onClick={closeTradeResult}
                    className="w-full bg-primary-blue text-white font-display font-bold py-2 text-[10px] rounded-[2px] hover:opacity-90 uppercase tracking-widest font-mono cursor-pointer transition-all"
                  >
                    Continue Trading
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <FundingModals />
    </div>
  );
}
