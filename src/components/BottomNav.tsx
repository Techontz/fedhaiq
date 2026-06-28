/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useTradeStore } from '../hooks/useTradeStore';
import { Landmark, History, User } from 'lucide-react';
import { motion } from 'motion/react';

export default function BottomNav() {
  const { activeTab, setActiveTab } = useTradeStore();

  const tabs = [
    { id: 'trade' as const, label: 'Trade', icon: Landmark },
    { id: 'history' as const, label: 'History', icon: History },
    { id: 'profile' as const, label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card-dark border-t border-border-dark px-4 py-2 z-40 select-none shadow-xl">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              id={`tab-btn-${tab.id}`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative py-1.5 px-6 flex flex-col items-center space-y-1 focus:outline-none group transition-all"
            >
              <div className="relative">
                <IconComponent
                  className={`w-4 h-4 transition-colors duration-200 ${
                    isActive ? 'text-primary-blue' : 'text-gray-400 group-hover:text-white'
                  }`}
                />
                {isActive && (
                  <motion.div
                    layoutId="active-dot"
                    className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-primary-blue rounded-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </div>
              <span
                className={`text-[10px] font-mono tracking-wider transition-colors duration-200 uppercase ${
                  isActive ? 'text-primary-blue font-bold' : 'text-gray-400 group-hover:text-white'
                }`}
              >
                {tab.label}
              </span>
              
              {isActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute bottom-0 left-2 right-2 h-[2px] bg-primary-blue rounded-[1px]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
