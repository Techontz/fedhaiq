/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { Trade } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Download, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Bot, 
  User, 
  Filter, 
  RefreshCw, 
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function HistoryTab() {
  const { history, clearHistory } = useTradeStore();
  const [expandedTradeId, setExpandedTradeId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'won' | 'lost'>('all');
  const [filterMode, setFilterMode] = useState<'all' | 'ai' | 'manual'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all');
  const [sortBy, setSortBy] = useState<'time' | 'profit'>('time');

  // Math stats
  const totalTrades = history.length;
  const wins = history.filter(t => t.status === 'won');
  const losses = history.filter(t => t.status === 'lost');
  const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
  const totalProfit = history.reduce((acc, curr) => acc + curr.profit, 0);

  // Filter & Sort
  const processedTrades = history
    .filter((trade) => {
      const matchSearch = trade.strategyId.toLowerCase().includes(search.toLowerCase()) || 
                          trade.id.toLowerCase().includes(search.toLowerCase());
      const matchType = filterType === 'all' ? true : trade.status === filterType;
      const matchMode = filterMode === 'all' ? true : trade.strategyMode === filterMode;
      
      let matchTime = true;
      const now = Date.now();
      if (timeFilter === 'daily') {
        matchTime = (now - trade.timestamp) <= 24 * 60 * 60 * 1000;
      } else if (timeFilter === 'weekly') {
        matchTime = (now - trade.timestamp) <= 7 * 24 * 60 * 60 * 1000;
      } else if (timeFilter === 'monthly') {
        matchTime = (now - trade.timestamp) <= 30 * 24 * 60 * 60 * 1000;
      }
      
      return matchSearch && matchType && matchMode && matchTime;
    })
    .sort((a, b) => {
      if (sortBy === 'profit') {
        return b.profit - a.profit;
      }
      return b.timestamp - a.timestamp; // default: newest first
    });

  // Client-side CSV export
  const handleExportCSV = () => {
    if (history.length === 0) return;
    
    const headers = 'ID,Timestamp,Strategy,Mode,Amount,Multiplier,Duration,Direction,Status,Profit,EntryPrice,ExitPrice,Digit,AI_Confidence\n';
    const rows = history.map((t) => {
      const date = new Date(t.timestamp).toISOString();
      return `${t.id},${date},${t.strategyId},${t.strategyMode},${t.amount},${t.multiplier},${t.duration},${t.direction},${t.status},${t.profit},${t.entryPrice},${t.exitPrice || ''},${t.digit ?? ''},${t.aiConfidence ?? ''}`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `tradex_history_${Date.now()}.csv`);
    a.click();
  };

  // Build a custom light SVG Area chart representing cumulative profits over time
  const getProfitChartData = () => {
    if (history.length === 0) return [];
    
    // reverse history to go from oldest to newest
    const chronological = [...history].reverse();
    let rollingSum = 0;
    return chronological.map((t, idx) => {
      rollingSum += t.profit;
      return { idx, profit: rollingSum };
    });
  };

  const chartData = getProfitChartData();
  const minC = chartData.length > 0 ? Math.min(...chartData.map(d => d.profit), 0) : 0;
  const maxC = chartData.length > 0 ? Math.max(...chartData.map(d => d.profit), 10) : 10;
  const cRange = maxC - minC || 1;

  const width = 350;
  const height = 90;
  const points = chartData.map((d, i) => {
    const x = (i / (chartData.length - 1)) * width;
    const ratio = (d.profit - minC) / cRange;
    const y = height - 5 - ratio * (height - 10);
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = chartData.length > 0
    ? `0,${height} ` + points + ` ${width},${height}`
    : '';

  return (
    <div className="space-y-3 pb-20 select-none max-w-4xl mx-auto px-2 overflow-x-hidden">
      {/* Historical Performance Stats Card */}
      <div className="bg-card-dark border border-border-dark p-3.5 rounded-[3px] grid grid-cols-3 gap-2 text-center">
        <div>
          <span className="text-[9px] font-mono text-gray-500 uppercase block">Total Net Profit</span>
          <span className={`text-sm font-mono font-bold ${totalProfit >= 0 ? 'text-green-accent' : 'text-red-accent'}`}>
            {totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)}
          </span>
        </div>
        <div>
          <span className="text-[9px] font-mono text-gray-500 uppercase block">Win Ratio</span>
          <span className="text-sm font-mono font-bold text-white">
            {winRate.toFixed(1)}%
          </span>
        </div>
        <div>
          <span className="text-[9px] font-mono text-gray-500 uppercase block">Contracts Run</span>
          <span className="text-sm font-mono font-bold text-primary-blue">
            {totalTrades}
          </span>
        </div>
      </div>

      {/* Cumulative Profit Chart */}
      {chartData.length > 1 && (
        <div className="bg-card-dark border border-border-dark p-3 rounded-[3px]">
          <span className="text-[9px] font-mono text-gray-500 uppercase block mb-1.5">Net Equity Growth (USD)</span>
          <div className="h-[90px] w-full bg-bg-dark rounded-[2px] overflow-hidden relative">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B6CFF" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#5B6CFF" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={`M ${areaPoints}`} fill="url(#growthGrad)" />
              <path d={`M ${points}`} fill="none" stroke="#5B6CFF" strokeWidth="1.5" />
              <line x1="0" y1={height - 5 - ((0 - minC) / cRange) * (height - 10)} x2={width} y2={height - 5 - ((0 - minC) / cRange) * (height - 10)} stroke="#272B35" strokeDasharray="2,2" strokeWidth="0.5" />
            </svg>
            <div className="absolute top-1 left-2 text-[8px] font-mono text-gray-500">PEAK: ${maxC.toFixed(2)}</div>
            <div className="absolute bottom-1 left-2 text-[8px] font-mono text-gray-500">FLOOR: ${minC.toFixed(2)}</div>
          </div>
        </div>
      )}

      {/* Filters and Utilities Bar */}
      <div className="bg-card-dark border border-border-dark p-3 rounded-[3px] space-y-2">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
            <input
              id="history-search"
              type="text"
              placeholder="Search Strategy or contract..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-bg-dark border border-border-dark font-mono text-[11px] text-white pl-8 pr-3 py-1.5 rounded-[2px] focus:outline-none focus:border-primary-blue"
            />
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {/* Type Filter */}
            <select
              id="history-filter-type"
              value={filterType}
              onChange={(e: any) => setFilterType(e.target.value)}
              className="flex-1 min-w-[120px] bg-bg-dark border border-border-dark font-mono text-[10px] text-gray-300 rounded-[2px] px-2 py-1.5 focus:outline-none focus:border-primary-blue"
            >
              <option value="all">ALL TYPE</option>
              <option value="won">WINS ONLY</option>
              <option value="lost">LOSSES ONLY</option>
            </select>

            {/* Mode Filter */}
            <select
              id="history-filter-mode"
              value={filterMode}
              onChange={(e: any) => setFilterMode(e.target.value)}
              className="flex-1 min-w-[120px] bg-bg-dark border border-border-dark font-mono text-[10px] text-gray-300 rounded-[2px] px-2 py-1.5 focus:outline-none focus:border-primary-blue"
            >
              <option value="all">ALL MODE</option>
              <option value="ai">AI BOT ONLY</option>
              <option value="manual">MANUAL ONLY</option>
            </select>

            {/* Time Filter */}
            <select
              id="history-filter-time"
              value={timeFilter}
              onChange={(e: any) => setTimeFilter(e.target.value)}
              className="flex-1 min-w-[120px] bg-bg-dark border border-border-dark font-mono text-[10px] text-gray-300 rounded-[2px] px-2 py-1.5 focus:outline-none focus:border-primary-blue"
            >
              <option value="all">ALL TIME</option>
              <option value="daily">TODAY</option>
              <option value="weekly">THIS WEEK</option>
              <option value="monthly">THIS MONTH</option>
            </select>

            {/* Sort Filter */}
            <select
              id="history-filter-sort"
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="flex-1 min-w-[120px] bg-bg-dark border border-border-dark font-mono text-[10px] text-gray-300 rounded-[2px] px-2 py-1.5 focus:outline-none focus:border-primary-blue"
            >
              <option value="time">NEWEST</option>
              <option value="profit">BEST PAYOUT</option>
            </select>

            <button
              id="history-export-btn"
              onClick={handleExportCSV}
              disabled={history.length === 0}
              className="p-1.5 bg-primary-blue/10 border border-primary-blue/30 text-primary-blue rounded-[2px] hover:bg-primary-blue/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Export Trade History (CSV)"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Contract history list */}
      <div className="space-y-1.5">
        {processedTrades.length === 0 ? (
          <div className="bg-card-dark border border-border-dark py-12 px-4 rounded-[3px] text-center">
            <AlertCircle className="w-6 h-6 text-gray-500 mx-auto mb-2" />
            <p className="text-xs text-gray-400 font-mono">No matching contracts found in database</p>
          </div>
        ) : (
          processedTrades.map((trade) => {
            const isWon = trade.status === 'won';
            
            return (
              <motion.div
                id={`history-item-${trade.id}`}
                key={trade.id}
                layout
                onClick={() => setExpandedTradeId(expandedTradeId === trade.id ? null : trade.id)}
                className={`bg-card-dark border-l-2 ${
                  isWon ? 'border-l-green-accent' : 'border-l-red-accent'
                } border-r border-y border-border-dark p-3 rounded-[3px] flex flex-col gap-2 cursor-pointer hover:bg-bg-dark/40 transition-all`}
              >
                {/* Card Header (Main Metrics) */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    {/* Direction badge */}
                    <span className={`text-[8px] font-mono font-black px-1 py-0.5 rounded-[1px] ${
                      trade.direction === 'buy' ? 'bg-green-accent/10 text-green-accent border border-green-accent/20' : 'bg-red-accent/10 text-red-accent border border-red-accent/20'
                    }`}>
                      {trade.direction.toUpperCase()}
                    </span>
                    {/* Strategy / Market */}
                    <span className="text-xs font-black text-white uppercase tracking-wide">
                      {trade.strategyId.toUpperCase()}
                    </span>
                    {/* Account Type Badge */}
                    <span className={`text-[8px] font-mono px-1 py-0.5 rounded-[1px] ${
                      trade.accountType === 'real' ? 'bg-orange-accent/15 text-orange-accent border border-orange-accent/25' : 'bg-gray-500/10 text-gray-400 border border-border-dark'
                    }`}>
                      {(trade.accountType || 'demo').toUpperCase()}
                    </span>
                  </div>

                  {/* Profit / Loss */}
                  <div className={`text-xs font-mono font-bold ${
                    isWon ? 'text-green-accent' : 'text-red-accent'
                  }`}>
                    {isWon ? '+' : '-'}${Math.abs(trade.profit).toFixed(2)}
                  </div>
                </div>

                {/* Subtitle Info Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left font-mono text-[10px] text-gray-400 bg-bg-dark/45 border border-border-dark/30 p-2 rounded-[2px]">
                  <div>
                    <span className="text-[7.5px] text-gray-500 block uppercase">Entry Price</span>
                    <span className="text-white mt-0.5 block truncate">{trade.entryPrice.toFixed(trade.entryPrice > 10 ? 2 : 5)}</span>
                  </div>
                  <div>
                    <span className="text-[7.5px] text-gray-500 block uppercase">Exit Price</span>
                    <span className="text-white mt-0.5 block truncate">{trade.exitPrice ? trade.exitPrice.toFixed(trade.exitPrice > 10 ? 2 : 5) : 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-[7.5px] text-gray-500 block uppercase">Cost / Duration</span>
                    <span className="text-white mt-0.5 block truncate">${trade.amount} / {trade.duration}s</span>
                  </div>
                </div>

                {/* Always visible footer elements */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[9px] font-mono text-gray-500 pt-0.5">
                  <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-2.5 h-2.5 text-gray-500" />
                      <span>{new Date(trade.timestamp).toLocaleTimeString()}</span>
                    </span>
                    <span>•</span>
                    <span>Digit: <strong className="text-gray-300 font-bold">{trade.digit}</strong></span>
                  </div>
                  
                  {/* Expand / Collapse Indicator */}
                  <span className="text-[8px] text-primary-blue font-bold uppercase tracking-wider">
                    {expandedTradeId === trade.id ? 'Hide details ▲' : 'Show details ▼'}
                  </span>
                </div>

                {/* Expandable Details Container */}
                <AnimatePresence>
                  {expandedTradeId === trade.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="border-t border-border-dark/60 pt-2.5 mt-1 text-[10px] font-mono text-gray-400 space-y-1.5 overflow-hidden"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <span>Contract ID:</span>
                        <span className="text-gray-300 break-all sm:truncate sm:max-w-[150px]">{trade.id}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <span>Execution Mode:</span>
                        <span className="text-gray-300 flex flex-wrap items-center gap-1">
                          {trade.strategyMode === 'ai' ? (
                            <>
                              <Bot className="w-3 h-3 text-primary-blue" />
                              <span className="text-primary-blue">AI Bot ({trade.aiConfidence}% Confidence)</span>
                            </>
                          ) : (
                            <>
                              <User className="w-3 h-3 text-gray-400" />
                              <span>Manual Execution</span>
                            </>
                          )}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <span>Multiplier / Leverage:</span>
                        <span className="text-gray-300">{trade.multiplier}x</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <span>Expected Payout Rate:</span>
                        <span className="text-gray-300">+{trade.expectedWinPercent}% EST</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
      </div>

      {history.length > 0 && (
        <div className="text-center pt-2">
          <button
            onClick={clearHistory}
            className="px-3 py-1 border border-red-accent/20 hover:border-red-accent/40 bg-red-accent/5 hover:bg-red-accent/10 text-red-accent text-[9px] font-mono uppercase tracking-widest rounded-[2px] transition-all"
          >
            Clear Data Warehouse
          </button>
        </div>
      )}
    </div>
  );
}
