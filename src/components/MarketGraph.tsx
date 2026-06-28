/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { ASSETS_LIST, getAssetById, DECIMALS_MAP } from '../utils/marketData';
import { ChevronDown, Search, Activity, ChartBar, Star, ShieldAlert, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/sound';

export default function MarketGraph() {
  const { 
    marketPrice, 
    priceHistory, 
    marketTrend, 
    activeAsset, 
    setAsset, 
    activeTrade,
    takeProfit,
    stopLoss
  } = useTradeStore();

  const [chartType, setChartType] = useState<'candle' | 'line'>('candle');
  const [showAssetDropdown, setShowAssetDropdown] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Find min and max for scaling
  const highs = priceHistory.map(h => h.high);
  const lows = priceHistory.map(h => h.low);
  const minPrice = priceHistory.length > 0 ? Math.min(...lows) * 0.9997 : 100;
  const maxPrice = priceHistory.length > 0 ? Math.max(...highs) * 1.0003 : 200;
  const priceRange = maxPrice - minPrice || 1;

  // Chart coordinates
  const width = 600;
  const height = 230;
  const paddingRight = 65;
  const chartWidth = width - paddingRight;

  const getX = (index: number) => {
    if (priceHistory.length <= 1) return 0;
    return (index / (priceHistory.length - 1)) * chartWidth;
  };

  const getY = (price: number) => {
    const ratio = (price - minPrice) / priceRange;
    return height - 15 - ratio * (height - 30);
  };

  const currentMeta = useMemo(() => getAssetById(activeAsset), [activeAsset]);
  const decimals = currentMeta.decimals;

  // Compute stats
  const spread = currentMeta.spread;
  const bid = marketPrice - spread / 2;
  const ask = marketPrice + spread / 2;
  const changePercent = ((marketPrice - currentMeta.basePrice) / currentMeta.basePrice) * 100;

  // Dropdown filtering
  const filteredAssets = useMemo(() => {
    return ASSETS_LIST.filter(asset => {
      const matchesCategory = selectedCategory === 'All' || asset.category === selectedCategory;
      const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            asset.id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // SVG drawing paths
  const linePoints = priceHistory.map((h, i) => `${getX(i)},${getY(h.price)}`).join(' ');
  const areaPoints = priceHistory.length > 0 
    ? `${getX(0)},${height - 15} ` + linePoints + ` ${getX(priceHistory.length - 1)},${height - 15}`
    : '';

  const selectAssetItem = (id: string) => {
    sound.playClick();
    setAsset(id);
    setShowAssetDropdown(false);
    setSearchQuery('');
  };

  return (
    <div className="bg-card-dark border border-border-dark p-3.5 rounded-[3px] select-none relative">
      {/* 1. Header & Live Quotes Banner */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 mb-3 border-b border-border-dark/70">
        
        {/* Asset Selector Trigger */}
        <div className="relative">
          <button
            onClick={() => { sound.playClick(); setShowAssetDropdown(!showAssetDropdown); }}
            className="flex items-center space-x-2 bg-bg-dark border border-border-dark hover:border-gray-500 px-3 py-1.5 rounded-[3px] text-white transition-all cursor-pointer"
          >
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-mono uppercase tracking-widest text-primary-blue font-bold">{currentMeta.category}</span>
              <span className="text-xs font-bold font-sans tracking-wide flex items-center space-x-1">
                <span>{currentMeta.name}</span>
                <span className="text-[10px] font-mono text-gray-400 bg-bg-dark border border-border-dark px-1.5 py-0.5 rounded-[2px] ml-1.5">{currentMeta.id}</span>
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {/* Interactive Bento Market Selector Modal */}
          <AnimatePresence>
            {showAssetDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowAssetDropdown(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 mt-2 w-[340px] sm:w-[420px] bg-card-dark border border-border-dark rounded-[3px] shadow-2xl z-50 overflow-hidden"
                >
                  {/* Category Tabs */}
                  <div className="flex overflow-x-auto bg-bg-dark border-b border-border-dark/80 p-1 gap-1">
                    {['All', 'Forex', 'Crypto', 'Commodities', 'Indices', 'Synthetic Indices'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider whitespace-nowrap rounded-[2px] cursor-pointer ${
                          selectedCategory === cat ? 'bg-primary-blue text-white' : 'text-gray-400 hover:text-white hover:bg-card-dark/40'
                        }`}
                      >
                        {cat === 'Synthetic Indices' ? 'SYNTHETICS' : cat}
                      </button>
                    ))}
                  </div>

                  {/* Search input */}
                  <div className="p-2 border-b border-border-dark/60 flex items-center space-x-2 bg-bg-dark/30">
                    <Search className="w-3.5 h-3.5 text-gray-500" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search asset, code or class..."
                      className="w-full bg-transparent text-xs text-white outline-none border-none placeholder-gray-500"
                    />
                  </div>

                  {/* Assets Grid */}
                  <div className="max-h-64 overflow-y-auto divide-y divide-border-dark/40">
                    {filteredAssets.length === 0 ? (
                      <div className="py-8 text-center text-gray-500 text-xs font-mono">No matching assets found</div>
                    ) : (
                      filteredAssets.map((asset) => {
                        const isSelected = activeAsset === asset.id;
                        return (
                          <div
                            key={asset.id}
                            onClick={() => selectAssetItem(asset.id)}
                            className={`p-2.5 flex items-center justify-between hover:bg-bg-dark transition-colors cursor-pointer ${
                              isSelected ? 'bg-bg-dark/60' : ''
                            }`}
                          >
                            <div className="flex flex-col text-left">
                              <span className="text-xs font-bold text-white flex items-center">
                                {asset.name}
                                {isSelected && <Check className="w-3 h-3 text-green-accent ml-1.5" />}
                              </span>
                              <span className="text-[9px] font-mono text-gray-400">{asset.category} • {asset.id}</span>
                            </div>
                            <div className="flex flex-col text-right font-mono text-xs">
                              <span className="text-white font-semibold">
                                {asset.basePrice.toLocaleString('en-US', { minimumFractionDigits: asset.decimals })}
                              </span>
                              <span className="text-[9px] text-gray-500">SPREAD: {asset.spread}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Live Metrics Ticker Grid */}
        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-6 gap-2 text-left font-mono select-none w-full xl:w-auto">
          {/* Bid Quote */}
          <div className="bg-bg-dark/40 border border-border-dark/55 px-2 py-1 rounded-[2.5px]">
            <div className="text-[7.5px] tracking-wider text-gray-500 uppercase">BID</div>
            <div className="text-[11px] font-bold text-gray-200 mt-0.5">{bid.toFixed(decimals)}</div>
          </div>
          {/* Ask Quote */}
          <div className="bg-bg-dark/40 border border-border-dark/55 px-2 py-1 rounded-[2.5px]">
            <div className="text-[7.5px] tracking-wider text-gray-500 uppercase">ASK</div>
            <div className="text-[11px] font-bold text-gray-200 mt-0.5">{ask.toFixed(decimals)}</div>
          </div>
          {/* Spread */}
          <div className="bg-bg-dark/40 border border-border-dark/55 px-2 py-1 rounded-[2.5px]">
            <div className="text-[7.5px] tracking-wider text-gray-500 uppercase">SPREAD</div>
            <div className="text-[11px] font-bold text-gray-400 mt-0.5">{spread}</div>
          </div>
          {/* 24h Change */}
          <div className="bg-bg-dark/40 border border-border-dark/55 px-2 py-1 rounded-[2.5px]">
            <div className="text-[7.5px] tracking-wider text-gray-500 uppercase">24H CHG</div>
            <div className={`text-[11px] font-bold mt-0.5 ${changePercent >= 0 ? 'text-green-accent' : 'text-red-accent'}`}>
              {changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
            </div>
          </div>
          {/* High / Low */}
          <div className="bg-bg-dark/40 border border-border-dark/55 px-2 py-1 rounded-[2.5px] col-span-2 xs:col-span-1 sm:col-span-1">
            <div className="text-[7.5px] tracking-wider text-gray-500 uppercase">24H HIGH / LOW</div>
            <div className="text-[10px] font-bold text-gray-300 mt-0.5 truncate">
              <span className="text-green-accent">{Math.max(currentMeta.basePrice * 1.015, ...highs).toFixed(decimals)}</span>
              <span className="text-gray-600 px-0.5">/</span>
              <span className="text-red-accent">{Math.min(currentMeta.basePrice * 0.982, ...lows).toFixed(decimals)}</span>
            </div>
          </div>
          {/* Market Status */}
          <div className="bg-bg-dark/40 border border-border-dark/55 px-2 py-1 rounded-[2.5px] col-span-2 xs:col-span-1 sm:col-span-1">
            <div className="text-[7.5px] tracking-wider text-gray-500 uppercase">STATUS</div>
            <div className="text-[11px] font-bold text-green-accent flex items-center space-x-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-accent animate-pulse" />
              <span>{currentMeta.status}</span>
            </div>
          </div>
        </div>

        {/* Chart View Toggle controls */}
        <div className="flex items-center bg-bg-dark border border-border-dark p-0.5 rounded-[3px] self-end xl:self-center">
          <button
            onClick={() => { sound.playClick(); setChartType('candle'); }}
            className={`p-1 rounded-[2px] transition-all cursor-pointer ${
              chartType === 'candle' ? 'bg-primary-blue text-white' : 'text-gray-500 hover:text-white'
            }`}
            title="Candlestick"
          >
            <ChartBar className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => { sound.playClick(); setChartType('line'); }}
            className={`p-1 rounded-[2px] transition-all cursor-pointer ${
              chartType === 'line' ? 'bg-primary-blue text-white' : 'text-gray-500 hover:text-white'
            }`}
            title="Line"
          >
            <Activity className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Main SVG Chart Plotting stage */}
      <div className="relative h-[210px] xs:h-[230px] sm:h-[260px] md:h-[280px] lg:h-[300px] w-full bg-bg-dark overflow-hidden">
        
        {/* Right price margin scale */}
        <div className="absolute inset-y-0 right-0 w-[65px] border-l border-border-dark/60 bg-bg-dark/80 flex flex-col justify-between py-3.5 text-right pr-1.5 font-mono text-[9px] text-gray-500 z-10 pointer-events-none">
          <span>{maxPrice.toFixed(decimals)}</span>
          <span>{((maxPrice + minPrice) / 2).toFixed(decimals)}</span>
          <span>{minPrice.toFixed(decimals)}</span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5B6CFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#5B6CFF" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Dotted horizontal alignment guidelines */}
          <line x1="0" y1={height * 0.25} x2={chartWidth} y2={height * 0.25} stroke="#272B35" strokeDasharray="3,3" strokeWidth="0.5" />
          <line x1="0" y1={height * 0.5} x2={chartWidth} y2={height * 0.5} stroke="#272B35" strokeDasharray="3,3" strokeWidth="0.5" />
          <line x1="0" y1={height * 0.75} x2={chartWidth} y2={height * 0.75} stroke="#272B35" strokeDasharray="3,3" strokeWidth="0.5" />
          
          <line x1={chartWidth * 0.25} y1="0" x2={chartWidth * 0.25} y2={height} stroke="#272B35" strokeDasharray="3,3" strokeWidth="0.5" />
          <line x1={chartWidth * 0.5} y1="0" x2={chartWidth * 0.5} y2={height} stroke="#272B35" strokeDasharray="3,3" strokeWidth="0.5" />
          <line x1={chartWidth * 0.75} y1="0" x2={chartWidth * 0.75} y2={height} stroke="#272B35" strokeDasharray="3,3" strokeWidth="0.5" />

          {priceHistory.length > 1 && (
            <>
              {/* Plot 1: Line View */}
              {chartType === 'line' && (
                <>
                  <path d={`M ${areaPoints}`} fill="url(#chartGradient)" />
                  <path d={`M ${linePoints}`} fill="none" stroke="#5B6CFF" strokeWidth="1.5" />
                </>
              )}

              {/* Plot 2: Candlestick View */}
              {chartType === 'candle' && priceHistory.map((candle, idx) => {
                const x = getX(idx);
                const openY = getY(candle.open);
                const closeY = getY(candle.close);
                const highY = getY(candle.high);
                const lowY = getY(candle.low);
                
                const isBullish = candle.close >= candle.open;
                const candleColor = isBullish ? '#16C784' : '#EA3943';
                const bodyWidth = Math.max(2.5, Math.min(6, (chartWidth / priceHistory.length) * 0.65));

                return (
                  <g key={idx}>
                    <line x1={x} y1={highY} x2={x} y2={lowY} stroke={candleColor} strokeWidth="1" />
                    <rect
                      x={x - bodyWidth / 2}
                      y={Math.min(openY, closeY)}
                      width={bodyWidth}
                      height={Math.max(1.5, Math.abs(openY - closeY))}
                      fill={candleColor}
                    />
                  </g>
                );
              })}

              {/* Take Profit (TP) Overlays */}
              {takeProfit && !isNaN(parseFloat(takeProfit)) && (
                <g>
                  <line 
                    x1="0" y1={getY(marketPrice + parseFloat(takeProfit) / (activeTrade ? activeTrade.multiplier : 10))}
                    x2={chartWidth} y2={getY(marketPrice + parseFloat(takeProfit) / (activeTrade ? activeTrade.multiplier : 10))}
                    stroke="#16C784" strokeWidth="0.75" strokeDasharray="2,4"
                  />
                  <text x="5" y={getY(marketPrice + parseFloat(takeProfit) / (activeTrade ? activeTrade.multiplier : 10)) - 3} fill="#16C784" fontSize="7" fontFamily="monospace" fontWeight="bold">TP GUIDELINE</text>
                </g>
              )}

              {/* Stop Loss (SL) Overlays */}
              {stopLoss && !isNaN(parseFloat(stopLoss)) && (
                <g>
                  <line 
                    x1="0" y1={getY(marketPrice - parseFloat(stopLoss) / (activeTrade ? activeTrade.multiplier : 10))}
                    x2={chartWidth} y2={getY(marketPrice - parseFloat(stopLoss) / (activeTrade ? activeTrade.multiplier : 10))}
                    stroke="#EA3943" strokeWidth="0.75" strokeDasharray="2,4"
                  />
                  <text x="5" y={getY(marketPrice - parseFloat(stopLoss) / (activeTrade ? activeTrade.multiplier : 10)) - 3} fill="#EA3943" fontSize="7" fontFamily="monospace" fontWeight="bold">SL GUIDELINE</text>
                </g>
              )}

              {/* Active Position / Live Trade Indicators (pulsing markers, direction guidelines) */}
              {activeTrade && activeTrade.phase === 'active' && (
                <g>
                  <line
                    x1="0"
                    y1={getY(activeTrade.entryPrice)}
                    x2={chartWidth}
                    y2={getY(activeTrade.entryPrice)}
                    stroke="#FF8A00"
                    strokeWidth="1.2"
                    strokeDasharray="4,3"
                  />

                  {/* Entry node */}
                  <circle
                    cx={getX(activeTrade.entryIndex !== undefined ? activeTrade.entryIndex : Math.max(0, priceHistory.length - 4))}
                    cy={getY(activeTrade.entryPrice)}
                    r="4"
                    fill="#FF8A00"
                  />

                  {/* Connected trajectory vector */}
                  <line
                    x1={getX(activeTrade.entryIndex !== undefined ? activeTrade.entryIndex : Math.max(0, priceHistory.length - 4))}
                    y1={getY(activeTrade.entryPrice)}
                    x2={getX(priceHistory.length - 1)}
                    y2={getY(activeTrade.currentPrice)}
                    stroke={activeTrade.liveProfit >= 0 ? '#16C784' : '#EA3943'}
                    strokeWidth="1.75"
                  />

                  {/* Glowing execution tracker nodes */}
                  <circle
                    cx={getX(priceHistory.length - 1)}
                    cy={getY(activeTrade.currentPrice)}
                    r="4.5"
                    fill={activeTrade.liveProfit >= 0 ? '#16C784' : '#EA3943'}
                  />
                  <circle
                    cx={getX(priceHistory.length - 1)}
                    cy={getY(activeTrade.currentPrice)}
                    r="8"
                    fill="none"
                    stroke={activeTrade.liveProfit >= 0 ? '#16C784' : '#EA3943'}
                    strokeWidth="1"
                    className="animate-ping"
                  />

                  {/* Floating position tag */}
                  <g>
                    <rect
                      x="10"
                      y={Math.max(4, getY(activeTrade.entryPrice) - 8)}
                      width="105"
                      height="16"
                      fill="#151924"
                      stroke="#FF8A00"
                      strokeWidth="1"
                      rx="1"
                    />
                    <text
                      x="15"
                      y={Math.max(4, getY(activeTrade.entryPrice) - 8) + 11}
                      fill="#FF8A00"
                      fontFamily="monospace"
                      fontSize="8"
                      fontWeight="bold"
                    >
                      {activeTrade.direction.toUpperCase()} POS @ {activeTrade.entryPrice.toFixed(decimals)}
                    </text>
                  </g>
                </g>
              )}

              {/* High-frequency price line */}
              {priceHistory.length > 0 && (
                <g>
                  <line
                    x1="0"
                    y1={getY(marketPrice)}
                    x2={chartWidth}
                    y2={getY(marketPrice)}
                    stroke={marketTrend === 'up' ? '#16C784' : '#EA3943'}
                    strokeDasharray="2,2"
                    strokeWidth="0.75"
                  />
                  <circle
                    cx={getX(priceHistory.length - 1)}
                    cy={getY(marketPrice)}
                    r="3.5"
                    fill={marketTrend === 'up' ? '#16C784' : '#EA3943'}
                  />
                  <circle
                    cx={getX(priceHistory.length - 1)}
                    cy={getY(marketPrice)}
                    r="7"
                    fill="none"
                    stroke={marketTrend === 'up' ? '#16C784' : '#EA3943'}
                    strokeWidth="1.5"
                    className="animate-ping"
                  />
                </g>
              )}
            </>
          )}
        </svg>

        {/* Live overlay price scale tag */}
        {priceHistory.length > 0 && (
          <div
            className="absolute right-0 pr-1.5 flex items-center justify-end z-20 pointer-events-none"
            style={{
              top: `${Math.min(height - 24, Math.max(4, getY(marketPrice) - 10))}px`,
              width: `${paddingRight}px`,
            }}
          >
            <div className={`px-1 py-0.5 rounded-[1px] font-mono text-[9px] font-bold text-bg-dark flex items-center ${
              marketTrend === 'up' ? 'bg-green-accent' : 'bg-red-accent'
            }`}>
              {marketPrice.toFixed(decimals)}
            </div>
          </div>
        )}
      </div>

      {/* Ticker bottom row info details */}
      <div className="grid grid-cols-3 gap-1 pt-2.5 mt-2.5 border-t border-border-dark/50 text-center select-none font-mono text-[9px] text-gray-500">
        <div>
          <span>ASSET INDEX: </span>
          <span className="text-gray-300 font-bold">{currentMeta.id}</span>
        </div>
        <div>
          <span>24H VOLUME: </span>
          <span className="text-gray-300 font-bold">{currentMeta.volume24h}</span>
        </div>
        <div>
          <span>CATEGORY: </span>
          <span className="text-primary-blue font-bold tracking-wider">{currentMeta.category}</span>
        </div>
      </div>
    </div>
  );
}
