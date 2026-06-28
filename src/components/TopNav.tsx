/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { Bell, ShieldAlert, CheckCircle2, Info, AlertTriangle, RotateCcw, X, Volume2, VolumeX, Link, Key, Cpu, Wifi, Menu, ArrowUpRight, ArrowDownRight, Shield, HelpCircle, LogOut, Wallet, History, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/sound';

export default function TopNav() {
  const { 
    accountType, 
    demoBalance, 
    realBalance, 
    setAccountType, 
    resetDemoBalance, 
    notifications,
    clearNotifications,
    brokerConnected,
    setSettings,
    setShowDepositModal,
    triggerWithdrawFlow,
    setActiveTab
  } = useTradeStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [muted, setMuted] = useState(sound.isMuted());
  const [showBrokerModal, setShowBrokerModal] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [brokerId, setBrokerId] = useState('');
  const [brokerPassword, setBrokerPassword] = useState('');

  const activeBalance = accountType === 'demo' ? demoBalance : realBalance;

  const handleToggleSound = () => {
    const nextMuted = !muted;
    sound.setMuted(nextMuted);
    setMuted(nextMuted);
    if (!nextMuted) {
      sound.playClick();
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-green-accent" />;
      case 'error':
        return <ShieldAlert className="w-4 h-4 text-red-accent" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-orange-accent" />;
      default:
        return <Info className="w-4 h-4 text-primary-blue" />;
    }
  };

  const handleConnectBroker = (e: FormEvent) => {
    e.preventDefault();
    setConnecting(true);
    sound.playClick();
    setTimeout(() => {
      setConnecting(false);
      setSettings({ brokerConnected: true });
      setShowBrokerModal(false);
      setBrokerId('');
      setBrokerPassword('');
      useTradeStore().addNotification(
        'success',
        'Broker Connected',
        'Successfully linked broker account! Simulated Live Trading mode enabled.'
      );
    }, 2000);
  };

  const handleDisconnectBroker = () => {
    setSettings({ brokerConnected: false });
    sound.playClick();
  };

  return (
    <>
      {/* Desktop Header (screen width 768px and above) */}
      <header className="hidden md:block relative bg-card-dark border-b border-border-dark px-4 py-3.5 z-40 select-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="bg-primary-blue text-white font-mono text-lg font-black w-7 h-7 flex items-center justify-center rounded-[3px]">
              T
            </div>
            <span className="font-display font-bold tracking-wider text-lg text-white">
              TRADE<span className="text-primary-blue">X</span>
            </span>
          </div>

          {/* Controls Panel */}
          <div className="flex items-center space-x-3 ml-auto">
            {/* Toggle Account Switch */}
            <div className="bg-bg-dark border border-border-dark p-0.5 rounded-[3px] flex items-center">
              <button
                onClick={() => setAccountType('demo')}
                className={`px-3 py-1 text-xs font-semibold tracking-wide rounded-[2px] transition-all duration-200 cursor-pointer ${
                  accountType === 'demo'
                    ? 'bg-primary-blue text-white font-medium shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                DEMO
              </button>
              <button
                onClick={() => setAccountType('real')}
                className={`px-3 py-1 text-xs font-semibold tracking-wide rounded-[2px] transition-all duration-200 cursor-pointer ${
                  accountType === 'real'
                    ? 'bg-orange-accent text-bg-dark font-bold shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                REAL
              </button>
            </div>

            {/* Balance Display */}
            <div className="flex items-center space-x-2 bg-bg-dark border border-border-dark px-3 py-1 rounded-[3px]">
              <span className="text-xs text-gray-500 font-mono">USD</span>
              <motion.span 
                key={activeBalance}
                initial={{ scale: 0.95, opacity: 0.8 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`text-sm font-mono font-bold ${
                  accountType === 'demo' ? 'text-green-accent' : 'text-orange-accent'
                }`}
              >
                ${activeBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </motion.span>
              
              {accountType === 'demo' && (
                <button
                  onClick={resetDemoBalance}
                  title="Reset Demo Balance"
                  className="text-gray-400 hover:text-green-accent transition-colors p-0.5 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Real Account Quick Deposit / Withdraw Buttons */}
            {accountType === 'real' && (
              <div className="flex items-center space-x-1 animate-fade-in">
                <button
                  onClick={() => {
                    sound.playClick();
                    setShowDepositModal(true);
                  }}
                  className="bg-primary-blue hover:bg-primary-blue/90 border border-primary-blue/20 text-white px-2.5 py-1 text-xs font-bold uppercase rounded-[2px] cursor-pointer transition-all font-mono"
                >
                  Deposit
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    triggerWithdrawFlow();
                  }}
                  className="bg-orange-accent hover:opacity-90 text-bg-dark px-2.5 py-1 text-xs font-bold uppercase rounded-[2px] cursor-pointer transition-all font-mono"
                >
                  Withdraw
                </button>
              </div>
            )}

            {/* Sound Toggle Icon */}
            <button
              onClick={handleToggleSound}
              className="p-1.5 rounded-[3px] hover:bg-bg-dark border border-transparent hover:border-border-dark text-gray-400 hover:text-white transition-all duration-200 cursor-pointer"
              title={muted ? "Unmute sounds" : "Mute sounds"}
            >
              {muted ? <VolumeX className="w-4 h-4 text-gray-500" /> : <Volume2 className="w-4 h-4 text-green-accent" />}
            </button>

            {/* Notifications Icon */}
            <div className="relative">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-1.5 rounded-[3px] hover:bg-bg-dark border border-transparent hover:border-border-dark text-gray-400 hover:text-white transition-all duration-200 relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-accent rounded-full animate-ping" />
                )}
              </button>

              {/* Notifications Dropdown Panel */}
              <AnimatePresence>
                {isOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-80 bg-card-dark border border-border-dark rounded-[3px] shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-border-dark flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-300">System Logs</span>
                        <div className="flex items-center space-x-2">
                          {notifications.length > 0 && (
                            <button
                              onClick={clearNotifications}
                              className="text-[10px] text-gray-400 hover:text-red-accent transition-colors uppercase tracking-wider cursor-pointer"
                            >
                              Clear All
                            </button>
                          )}
                          <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white cursor-pointer">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center text-gray-500 text-xs font-mono">
                            No system messages available
                          </div>
                        ) : (
                          <div className="divide-y divide-border-dark">
                            {notifications.map((n) => (
                              <div key={n.id} className="p-3 hover:bg-bg-dark transition-colors flex items-start space-x-2.5">
                                <div className="mt-0.5">{getIcon(n.type)}</div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                                  <span className="text-[9px] text-gray-500 font-mono mt-1 block">
                                    {new Date(n.timestamp).toLocaleTimeString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Header (screen width below 768px only) */}
      <header className="block md:hidden relative bg-card-dark border-b border-border-dark px-4 py-2.5 z-40 select-none">
        <div className="flex flex-col space-y-2.5">
          {/* First Row: Logo, Title, Notification, Hamburger */}
          <div className="flex items-center justify-between">
            {/* Logo and Title */}
            <div className="flex items-center space-x-2">
              <div className="bg-primary-blue text-white font-mono text-base font-black w-6.5 h-6.5 flex items-center justify-center rounded-[3px]">
                T
              </div>
              <span className="font-display font-bold tracking-wider text-base text-white">
                TRADE<span className="text-primary-blue">X</span>
              </span>
            </div>

            {/* Icons Area */}
            <div className="flex items-center space-x-2">
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="p-1.5 rounded-[3px] hover:bg-bg-dark border border-transparent hover:border-border-dark text-gray-400 hover:text-white transition-all duration-200 relative cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-red-accent rounded-full animate-ping" />
                  )}
                </button>

                {/* Notifications Dropdown Panel (on Mobile, absolute right-0 and compact) */}
                <AnimatePresence>
                  {isOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-[270px] bg-card-dark border border-border-dark rounded-[3px] shadow-2xl z-50 overflow-hidden"
                      >
                        <div className="px-3 py-2 border-b border-border-dark flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300">System Logs</span>
                          <div className="flex items-center space-x-2">
                            {notifications.length > 0 && (
                              <button
                                onClick={clearNotifications}
                                className="text-[9px] text-gray-400 hover:text-red-accent transition-colors uppercase tracking-wider cursor-pointer"
                              >
                                Clear All
                              </button>
                            )}
                            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white cursor-pointer">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="max-h-60 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="py-6 text-center text-gray-500 text-xs font-mono">
                              No system messages available
                            </div>
                          ) : (
                            <div className="divide-y divide-border-dark">
                              {notifications.map((n) => (
                                <div key={n.id} className="p-2.5 hover:bg-bg-dark transition-colors flex items-start space-x-2">
                                  <div className="mt-0.5">{getIcon(n.type)}</div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                                    <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                                    <span className="text-[8px] text-gray-500 font-mono mt-1 block">
                                      {new Date(n.timestamp).toLocaleTimeString()}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Hamburger Menu Icon */}
              <button
                onClick={() => {
                  sound.playClick();
                  setIsDrawerOpen(true);
                }}
                className="p-1.5 rounded-[3px] hover:bg-bg-dark border border-transparent hover:border-border-dark text-gray-400 hover:text-white transition-all duration-200 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Second Row: Demo/Real Switch and Balance */}
          <div className="flex items-center justify-between pt-1 border-t border-border-dark/30">
            {/* Demo/Real Switch */}
            <div className="bg-bg-dark border border-border-dark p-0.5 rounded-[3px] flex items-center h-7.5">
              <button
                onClick={() => {
                  sound.playClick();
                  setAccountType('demo');
                }}
                className={`px-3 py-1 text-[10.5px] font-bold tracking-wide rounded-[2px] transition-all duration-200 cursor-pointer h-full flex items-center justify-center ${
                  accountType === 'demo'
                    ? 'bg-primary-blue text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                DEMO
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setAccountType('real');
                }}
                className={`px-3 py-1 text-[10.5px] font-bold tracking-wide rounded-[2px] transition-all duration-200 cursor-pointer h-full flex items-center justify-center ${
                  accountType === 'real'
                    ? 'bg-orange-accent text-bg-dark shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                REAL
              </button>
            </div>

            {/* Balance display */}
            <div className="flex items-center space-x-1.5 bg-bg-dark border border-border-dark px-3 rounded-[3px] h-7.5">
              <span className="text-[9px] text-gray-500 font-mono">USD</span>
              <motion.span 
                key={activeBalance}
                initial={{ scale: 0.95, opacity: 0.8 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`text-xs font-mono font-bold ${
                  accountType === 'demo' ? 'text-green-accent' : 'text-orange-accent'
                }`}
              >
                ${activeBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </motion.span>
              
              {accountType === 'demo' && (
                <button
                  onClick={resetDemoBalance}
                  title="Reset Demo Balance"
                  className="text-gray-400 hover:text-green-accent transition-colors p-0.5 cursor-pointer ml-1"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Slide-In Navigation Drawer for Mobile (screen width below 768px only) */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* Dark blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-bg-dark/80 backdrop-blur-xs z-50 md:hidden"
            />

            {/* Slide-out drawer body */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.22, ease: 'easeOut' }}
              className="fixed inset-y-0 right-0 w-[82%] max-w-[325px] bg-card-dark border-l border-border-dark shadow-2xl z-50 flex flex-col justify-between overflow-y-auto select-none md:hidden pb-safe"
            >
              <div className="p-4 space-y-4">
                {/* Header of Drawer */}
                <div className="flex items-center justify-between border-b border-border-dark pb-3">
                  <div className="flex items-center space-x-2">
                    <div className="bg-primary-blue text-white font-mono text-base font-black w-6.5 h-6.5 flex items-center justify-center rounded-[3px]">
                      T
                    </div>
                    <span className="font-display font-bold tracking-wider text-base text-white">
                      TRADE<span className="text-primary-blue">X</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => {
                      sound.playClick();
                      setIsDrawerOpen(false);
                    }}
                    className="text-gray-400 hover:text-white p-1 rounded-full bg-bg-dark/60 border border-border-dark/50 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Account card inside drawer */}
                {accountType === 'real' ? (
                  <div className="bg-gradient-to-br from-bg-dark to-card-dark border border-orange-accent/25 p-4 rounded-[4px] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-orange-accent/5 rounded-full blur-xl pointer-events-none" />
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono text-orange-accent font-black uppercase tracking-wider bg-orange-accent/10 px-1.5 py-0.5 rounded-[1px] border border-orange-accent/15">
                        Real Account
                      </span>
                      <span className="text-[9px] font-mono text-green-accent flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-accent animate-pulse" />
                        <span>Live Trading</span>
                      </span>
                    </div>
                    <div className="mt-3">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Current Balance</span>
                      <span className="text-xl font-mono font-black text-white mt-0.5 block">
                        ${realBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border-dark/50 grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-400">
                      <div>
                        <span className="text-[8px] text-gray-500 block">TRADING STATUS</span>
                        <span className="text-white font-semibold block mt-0.5">Active</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-gray-500 block">VIP LIMIT</span>
                        <span className="text-white font-semibold block mt-0.5">$10,000/day</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gradient-to-br from-bg-dark to-card-dark border border-primary-blue/25 p-4 rounded-[4px] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-primary-blue/5 rounded-full blur-xl pointer-events-none" />
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono text-primary-blue font-black uppercase tracking-wider bg-primary-blue/10 px-1.5 py-0.5 rounded-[1px] border border-primary-blue/15">
                        Demo Account
                      </span>
                      <span className="text-[9px] font-mono text-green-accent flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-accent animate-pulse" />
                        <span>Simulation Active</span>
                      </span>
                    </div>
                    <div className="mt-3">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Virtual Balance</span>
                      <span className="text-xl font-mono font-black text-white mt-0.5 block">
                        ${demoBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border-dark/50 grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-400">
                      <div>
                        <span className="text-[8px] text-gray-500 block">SIM TYPE</span>
                        <span className="text-white font-semibold block mt-0.5">VIRTUAL</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-gray-500 block">RESETTABLE</span>
                        <span className="text-green-accent font-semibold block mt-0.5">Yes</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsDrawerOpen(false);
                      setShowDepositModal(true);
                    }}
                    className="flex items-center justify-center space-x-1.5 bg-primary-blue hover:bg-primary-blue/90 border border-primary-blue/20 text-white py-2.5 text-xs font-bold uppercase rounded-[3px] cursor-pointer transition-all font-mono shadow-md shadow-primary-blue/10"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Deposit</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsDrawerOpen(false);
                      triggerWithdrawFlow();
                    }}
                    className="flex items-center justify-center space-x-1.5 bg-orange-accent hover:opacity-90 text-bg-dark py-2.5 text-xs font-black uppercase rounded-[3px] cursor-pointer transition-all font-mono shadow-md shadow-orange-accent/15"
                  >
                    <ArrowDownRight className="w-4 h-4" />
                    <span>Withdraw</span>
                  </button>
                </div>

                {/* Drawer Menu Options */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block px-1.5 pb-0.5">
                    Navigation & Features
                  </span>

                  {/* Broker Link Status */}
                  <div className="flex items-center justify-between p-2.5 rounded-[4px] bg-bg-dark/45 border border-border-dark/45">
                    <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                      <Link className="w-4 h-4 text-orange-accent" />
                      <span>Trading Broker</span>
                    </div>
                    {brokerConnected ? (
                      <button
                        onClick={() => {
                          sound.playClick();
                          setIsDrawerOpen(false);
                          handleDisconnectBroker();
                        }}
                        className="text-[9px] bg-red-accent/15 border border-red-accent/30 hover:border-red-accent text-red-accent font-mono font-bold px-1.5 py-0.5 rounded-[2px] transition-all cursor-pointer"
                      >
                        Disconnect
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          sound.playClick();
                          setIsDrawerOpen(false);
                          setShowBrokerModal(true);
                        }}
                        className="text-[9px] bg-orange-accent text-bg-dark font-mono font-black px-1.5 py-0.5 rounded-[2px] hover:opacity-90 transition-all cursor-pointer"
                      >
                        Connect
                      </button>
                    )}
                  </div>

                  {/* Sound Toggle Row */}
                  <button
                    onClick={handleToggleSound}
                    className="w-full flex items-center justify-between p-2.5 rounded-[4px] bg-bg-dark/45 border border-border-dark/45 hover:bg-bg-dark/70 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                      {muted ? <VolumeX className="w-4 h-4 text-gray-500" /> : <Volume2 className="w-4 h-4 text-green-accent" />}
                      <span>Terminal Sounds</span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">
                      {muted ? 'MUTED' : 'ENABLED'}
                    </span>
                  </button>

                  {/* Trade History Item */}
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveTab('history');
                      setIsDrawerOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-[4px] bg-bg-dark/45 border border-border-dark/45 hover:bg-bg-dark/70 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                      <History className="w-4 h-4 text-primary-blue" />
                      <span>Trade History</span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">
                      VIEW ALL
                    </span>
                  </button>

                  {/* Settings Item */}
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveTab('profile');
                      setIsDrawerOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-[4px] bg-bg-dark/45 border border-border-dark/45 hover:bg-bg-dark/70 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                      <Settings className="w-4 h-4 text-gray-400" />
                      <span>Account Settings</span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">
                      MANAGE
                    </span>
                  </button>

                  {/* Limits Information Card Option */}
                  <div className="p-2.5 rounded-[4px] bg-bg-dark/45 border border-border-dark/45 text-left space-y-1.5">
                    <div className="flex items-center space-x-2.5 text-xs text-gray-300">
                      <Shield className="w-4 h-4 text-gray-400" />
                      <span>Trading Limits</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono text-gray-500 pt-1 border-t border-border-dark/40">
                      <div>
                        <span>VIP STATUS:</span>
                        <span className="text-white block font-bold">LVL 5 ACTIVE</span>
                      </div>
                      <div>
                        <span>WITHDRAWAL:</span>
                        <span className="text-orange-accent block font-bold">$10,000/day</span>
                      </div>
                    </div>
                  </div>

                  {/* Help & Support */}
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsDrawerOpen(false);
                      useTradeStore().addNotification('info', 'Help Desk', 'User Manual and guides are accessible via settings panel.');
                    }}
                    className="w-full flex items-center p-2.5 rounded-[4px] bg-bg-dark/45 border border-border-dark/45 hover:bg-bg-dark/70 transition-colors text-left cursor-pointer text-xs text-gray-300"
                  >
                    <HelpCircle className="w-4 h-4 text-gray-400 mr-2.5" />
                    <span>Support & FAQ</span>
                  </button>

                  {/* Reset Demo Balance Row */}
                  {accountType === 'demo' && (
                    <button
                      onClick={() => {
                        sound.playClick();
                        resetDemoBalance();
                        setIsDrawerOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 p-2.5 rounded-[4px] bg-bg-dark/45 border border-border-dark/45 hover:bg-bg-dark/70 transition-colors text-left text-xs text-gray-300 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-green-accent" />
                      <span>Reset Demo Balance</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Drawer Footer (Version & Actions) */}
              <div className="p-4 border-t border-border-dark/60 bg-bg-dark/40 space-y-3">
                <div className="flex items-center justify-between font-mono text-[9px] text-gray-500">
                  <span>TERMINAL VERSION</span>
                  <span>v2.4.1-STABLE</span>
                </div>
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsDrawerOpen(false);
                    clearNotifications();
                    useTradeStore().addNotification('warning', 'Session Reset', 'Successfully cleared notification history!');
                  }}
                  className="w-full py-2 bg-red-accent/10 hover:bg-red-accent/15 border border-red-accent/25 hover:border-red-accent/40 text-red-accent rounded-[3px] text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Clear System Logs</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Terminal Ribbon displaying active account status */}
      <div className="bg-bg-dark border-b border-border-dark px-4 py-1.5 flex flex-wrap gap-y-2 items-center justify-between font-mono text-[9px] text-gray-400 tracking-wider uppercase select-none">
        {accountType === 'demo' ? (
          <>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-green-accent animate-pulse"></span>
              <span className="font-bold text-green-accent">Demo Account Active</span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-300">Virtual Balance: $1,000.00</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1"><Wifi className="w-3 h-3 text-green-accent" /> <span className="text-gray-300">Market Feed: Simulated Live Market</span></span>
              <span className="text-gray-600">|</span>
              <span className="flex items-center space-x-1"><Cpu className="w-3 h-3 text-green-accent" /> <span className="text-gray-300">Execution: Demo Trading Engine</span></span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${brokerConnected ? 'bg-green-accent animate-pulse' : 'bg-red-accent animate-pulse'}`}></span>
              <span className={`font-bold ${brokerConnected ? 'text-green-accent' : 'text-red-accent'}`}>
                {brokerConnected ? 'Broker Connected' : 'Broker Status: Not Connected'}
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-300">Live Balance: ${realBalance.toFixed(2)}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <Wifi className={`w-3 h-3 ${brokerConnected ? 'text-green-accent' : 'text-gray-600'}`} />
                <span className="text-gray-300">Market Feed: {brokerConnected ? 'Live Trading Active' : 'Live Trading Restricted'}</span>
              </span>
              <span className="text-gray-600">|</span>
              {brokerConnected ? (
                <button 
                  onClick={handleDisconnectBroker}
                  className="bg-red-accent/15 border border-red-accent/30 hover:border-red-accent text-red-accent font-bold px-1.5 py-0.5 rounded-[2px] transition-all cursor-pointer"
                >
                  Disconnect Broker
                </button>
              ) : (
                <button 
                  onClick={() => setShowBrokerModal(true)}
                  className="bg-orange-accent text-bg-dark font-bold px-1.5 py-0.5 rounded-[2px] hover:opacity-90 transition-all cursor-pointer"
                >
                  Connect Broker
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Connect Broker Dialog */}
      <AnimatePresence>
        {showBrokerModal && (
          <div className="fixed inset-0 bg-bg-dark/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card-dark border border-border-dark p-5 rounded-[3px] w-full max-w-sm relative"
            >
              <button 
                onClick={() => setShowBrokerModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center space-x-2 mb-4">
                <Link className="w-5 h-5 text-orange-accent" />
                <h3 className="text-sm font-bold tracking-wide uppercase text-white">Link Trading Broker</h3>
              </div>

              <div className="bg-bg-dark border border-border-dark p-3 rounded-[2px] text-[11px] text-gray-400 mb-4 leading-relaxed">
                Connect your brokerage account (Deriv, Binance, Bybit, MT5) to sync real market feeds and enable premium execution.
              </div>

              <form onSubmit={handleConnectBroker} className="space-y-3.5">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Select Broker Platform</label>
                  <select className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white outline-none focus:border-orange-accent">
                    <option value="deriv">Deriv Terminal (Recommended)</option>
                    <option value="binance">Binance Futures API</option>
                    <option value="bybit">Bybit Futures V5</option>
                    <option value="mt5">MetaTrader 5 (MT5 Bridge)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Broker API Key / Login ID</label>
                  <input 
                    type="text" 
                    required
                    value={brokerId}
                    onChange={(e) => setBrokerId(e.target.value)}
                    placeholder="e.g. CR5438209 or API-Key"
                    className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white outline-none focus:border-orange-accent font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Password / Secure Token</label>
                  <input 
                    type="password" 
                    required
                    value={brokerPassword}
                    onChange={(e) => setBrokerPassword(e.target.value)}
                    placeholder="••••••••••••••"
                    className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white outline-none focus:border-orange-accent"
                  />
                </div>

                <button
                  type="submit"
                  disabled={connecting}
                  className="w-full bg-orange-accent text-bg-dark font-bold font-mono py-2 rounded-[2px] hover:opacity-95 text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center space-x-1"
                >
                  {connecting ? (
                    <>
                      <span className="w-3 h-3 border-2 border-bg-dark border-t-transparent rounded-full animate-spin"></span>
                      <span>Linking Broker...</span>
                    </>
                  ) : (
                    <span>Authorize & Connect</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
