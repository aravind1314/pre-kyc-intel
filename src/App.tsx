import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck, Activity, LineChart, List, Search,
  SlidersHorizontal, MapPin, Laptop, Globe, Pointer, AlertTriangle, Ban, ShieldPlus, CheckCircle2, X, Copy, Info,
  Server, ShieldX, BadgeCheck, Menu
} from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { cn } from './lib/utils';

// --- MOCK DATA ---
const generateMockSessions = () => [
  { id: 'S-88A4-9B', time: '14:32', ip: '192.168.1.44', location: 'Frankfurt, DE', hash: 'a7x9...p2l1', score: 28, volume: 142, details: { canvas: 'Match (142x today)', os: 'Linux / Chrome 114', emulator: 'Headless Chrome Detected', isp: 'DigitalOcean LLC', vpn: 'Datacenter IP', cadence: '0.02ms (Scripted)', copyPaste: 'Yes (100%)' } },
  { id: 'S-22B1-4C', time: '14:31', ip: '45.22.19.1', location: 'Mumbai, IN', hash: 'b3m2...z9k4', score: 85, volume: 1, details: { canvas: 'Unique', os: 'iOS 16.4 / Safari', emulator: 'None', isp: 'Jio Platforms', vpn: 'Residential', cadence: '240ms (Human)', copyPaste: 'No' } },
  { id: 'S-11F9-8X', time: '14:15', ip: '192.168.1.89', location: 'Frankfurt, DE', hash: 'a7x9...p2l1', score: 22, volume: 12, details: { canvas: 'Match (12x today)', os: 'Linux / Chrome 114', emulator: 'Headless Chrome Detected', isp: 'DigitalOcean LLC', vpn: 'Datacenter IP', cadence: '0.02ms (Scripted)', copyPaste: 'Yes (100%)' } },
  { id: 'S-99P2-1A', time: '13:50', ip: '185.10.2.4', location: 'Moscow, RU', hash: 'x1z8...m5q9', score: 12, volume: 305, details: { canvas: 'Match (305x today)', os: 'Unknown OS', emulator: 'Puppeteer API Active', isp: 'M247 Ltd', vpn: 'Known Proxy Node', cadence: '0.00ms (API Injection)', copyPaste: 'N/A' } },
  { id: 'S-44L5-7Y', time: '13:20', ip: '72.14.201.3', location: 'New York, US', hash: 'p4w3...t8j1', score: 92, volume: 1, details: { canvas: 'Unique', os: 'macOS 13.2 / Chrome', emulator: 'None', isp: 'Verizon Fios', vpn: 'Residential', cadence: '310ms (Human)', copyPaste: 'No' } },
  { id: 'S-77K3-2M', time: '12:45', ip: '185.10.2.99', location: 'Moscow, RU', hash: 'x1z8...m5q9', score: 15, volume: 89, details: { canvas: 'Match (89x today)', os: 'Unknown OS', emulator: 'Puppeteer API Active', isp: 'M247 Ltd', vpn: 'Known Proxy Node', cadence: '0.00ms (API Injection)', copyPaste: 'N/A' } },
  { id: 'S-55J8-9L', time: '12:10', ip: '89.144.20.1', location: 'Amsterdam, DE', hash: 'm9n2...b4v1', score: 34, volume: 56, details: { canvas: 'Match (56x today)', os: 'Windows 10 / Firefox', emulator: 'Selenium Detected', isp: 'Hetzner Online', vpn: 'Datacenter', cadence: '0.05ms (Scripted)', copyPaste: 'Yes (100%)' } },
  { id: 'S-33A1-9K', time: '09:15', ip: '103.44.2.1', location: 'Singapore, SG', hash: 'c8k1...l9p2', score: 55, volume: 14, details: { canvas: 'Match (14x today)', os: 'Windows 11 / Edge', emulator: 'None', isp: 'Singtel', vpn: 'Commercial VPN', cadence: '120ms (Human)', copyPaste: 'Yes (40%)' } },
  { id: 'S-66B2-8J', time: '18:45', ip: '201.14.22.9', location: 'Sao Paulo, BR', hash: 'f5j9...q1w3', score: 68, volume: 5, details: { canvas: 'Unique', os: 'Android 13 / Chrome', emulator: 'None', isp: 'Claro', vpn: 'None', cadence: '180ms (Human)', copyPaste: 'No' } },
  { id: 'S-11C3-7H', time: '04:30', ip: '82.11.9.4', location: 'London, UK', hash: 'r2v4...n8m1', score: 45, volume: 32, details: { canvas: 'Match (32x today)', os: 'macOS 12.4 / Safari', emulator: 'None', isp: 'BT Group', vpn: 'Datacenter IP', cadence: '80ms (Suspicious)', copyPaste: 'Yes (80%)' } },
];

// --- GAUGE CHART COMPONENT ---
const TrustScoreRing = ({ score }: { score: number }) => {
  const radius = 64;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
        <circle
          stroke="#f1f5f9"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <motion.circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.1 }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-4xl font-black text-slate-900">{score}</span>
      </div>
    </div>
  );
};

// --- BUBBLE CHART COMPONENT ---
const FraudRingsChart = ({ data, blockThreshold }: { data: any[], blockThreshold: number }) => {
  const [filter, setFilter] = useState('hash');
  const [selectedCluster, setSelectedCluster] = useState<any | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filterOptions = [
    { value: 'hash', label: 'Cluster By: Device Hash' },
    { value: 'ip', label: 'Cluster By: IP Subnet' },
    { value: 'behavior', label: 'Cluster By: Behavior' },
  ];

  const chartData = useMemo(() => {
    const grouped = new Map();

    data.forEach(session => {
      let key = '';
      let displayValue = '';
      if (filter === 'ip') {
        const parts = session.ip.split('.');
        key = `${parts[0]}.${parts[1]}.*.*`;
        displayValue = key;
      } else if (filter === 'behavior') {
        if (session.details.cadence.includes('Scripted')) key = 'Scripted Bot';
        else if (session.details.cadence.includes('API')) key = 'API Injection';
        else key = 'Human';
        displayValue = key;
      } else {
        key = session.hash;
        displayValue = session.hash.substring(0, 8) + '...';
      }

      const [hours, minutes] = session.time.split(':').map(Number);
      const timeNum = hours * 60 + minutes;

      if (!grouped.has(key)) {
        grouped.set(key, {
          ...session,
          clusterKey: key,
          displayValue: displayValue,
          totalVolume: session.volume,
          sumScore: session.score * session.volume,
          sessions: [session],
          timeNums: [timeNum]
        });
      } else {
        const existing = grouped.get(key);
        existing.totalVolume += session.volume;
        existing.sumScore += session.score * session.volume;
        existing.sessions.push(session);
        existing.timeNums.push(timeNum);
      }
    });

    return Array.from(grouped.values()).map((cluster: any, index) => {
      const avgScore = Math.round(cluster.sumScore / cluster.totalVolume);
      let color = avgScore >= 80 ? 'rgba(16, 185, 129, 0.7)' :
                  avgScore > blockThreshold ? 'rgba(245, 158, 11, 0.7)' : 'rgba(239, 68, 68, 0.7)';
      let strokeColor = avgScore >= 80 ? '#10b981' :
                        avgScore > blockThreshold ? '#f59e0b' : '#ef4444';

      const zValue = Math.min(400 + (cluster.totalVolume * 50), 8000);

      const avgTimeNum = Math.round(cluster.timeNums.reduce((a: number, b: number) => a + b, 0) / cluster.timeNums.length);
      const h = Math.floor(avgTimeNum / 60);
      const m = avgTimeNum % 60;
      const avgTimeStr = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

      return {
        x: avgTimeStr, // X-axis is always time
        xNum: avgTimeNum,
        y: avgScore,
        z: zValue,
        sessionData: { 
          ...cluster, 
          score: avgScore, 
          volume: cluster.totalVolume,
          id: `Cluster-${index + 1}`
        },
        fill: color,
        stroke: strokeColor,
      };
    }).sort((a, b) => b.z - a.z);
  }, [data, blockThreshold, filter]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    // In a real app, use a toast here
  };

  let attributeLabel = 'Device Hash';
  if (filter === 'ip') attributeLabel = 'IP Subnet';
  else if (filter === 'behavior') attributeLabel = 'Behavioral Profile';

  const attributeValue = selectedCluster?.displayValue || '';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 md:p-8 w-full h-[500px] md:h-[650px] flex flex-col relative overflow-hidden"
    >
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 z-10">
        <div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <LineChart className="text-blue-600 w-5 h-5" /> Fraud Rings Map
          </h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1">Click on a bubble to inspect and copy cluster attributes.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-xs font-semibold text-slate-500 bg-slate-50 px-3 md:px-4 py-2 rounded-lg border border-slate-100 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-1.5 md:gap-2"><span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-emerald-100 border border-emerald-500"></span> Safe</div>
            <div className="flex items-center gap-1.5 md:gap-2"><span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-amber-100 border border-amber-500"></span> Anomaly</div>
            <div className="flex items-center gap-1.5 md:gap-2"><span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-red-100 border border-red-500"></span> Threat</div>
          </div>
          
          <div className="relative w-full sm:w-auto">
            <div 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center justify-between sm:justify-start gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2 hover:bg-slate-50 transition-colors cursor-pointer shadow-sm w-full sm:w-auto"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="text-slate-500 w-4 h-4" />
                <span className="text-sm font-semibold text-slate-700">
                  {filterOptions.find(o => o.value === filter)?.label}
                </span>
              </div>
              <svg className={cn("fill-current h-4 w-4 text-slate-400 transition-transform", isDropdownOpen ? "rotate-180" : "")} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
            
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute right-0 mt-2 w-full sm:w-56 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50"
                >
                  {filterOptions.map(option => (
                    <div 
                      key={option.value}
                      onClick={() => {
                        setFilter(option.value);
                        setIsDropdownOpen(false);
                      }}
                      className={cn(
                        "px-4 py-3 text-sm font-medium cursor-pointer transition-colors flex items-center justify-between",
                        filter === option.value ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {option.label}
                      {filter === option.value && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      
      <div className="flex-1 relative z-0 min-h-[400px]">
        <ResponsiveContainer width="100%" height="100%" className="focus:outline-none" style={{ outline: 'none' }}>
          <ScatterChart margin={{ top: 20, right: 40, bottom: 20, left: 0 }} style={{ outline: 'none' }}>
            <XAxis 
              type="number" 
              dataKey="xNum" 
              name="Timeline" 
              domain={[0, 1440]}
              ticks={[0, 240, 480, 720, 960, 1200, 1440]}
              tickFormatter={(val) => {
                const h = Math.floor(val / 60);
                const m = val % 60;
                return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
              }}
              tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              dy={10}
            />
            <YAxis 
              type="number" 
              dataKey="y" 
              name="Trust Score" 
              domain={[-10, 110]} 
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              dx={-10}
            />
            <ZAxis type="number" dataKey="z" range={[100, 8000]} name="Volume" />
            <Tooltip cursor={false} content={() => null} />
            <Scatter 
              name="Threat Clusters" 
              data={chartData} 
              activeShape={false}
              onClick={(e) => {
                if (e && e.payload) {
                  const clickedSession = e.payload.sessionData;
                  setSelectedCluster((prev: any) => prev && prev.id === clickedSession.id ? null : clickedSession);
                }
              }}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.fill} 
                  stroke={entry.stroke} 
                  strokeWidth={2} 
                  className="cursor-pointer hover:stroke-[4px] transition-all duration-200 outline-none"
                  style={{ outline: 'none' }}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-start gap-3 text-slate-500 text-sm">
        <Info className="text-blue-500 w-5 h-5 flex-shrink-0 mt-0.5" />
        <p>
          <strong>How to read this map:</strong> The <strong>Size</strong> of each bubble represents the total volume of linked sessions sharing the selected filter attribute.
        </p>
      </div>

      <AnimatePresence>
        {selectedCluster && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-24 right-4 md:right-8 w-[calc(100%-2rem)] md:w-80 bg-slate-900 rounded-xl shadow-2xl border border-slate-700 text-white p-6 z-20"
          >
            <div className="flex justify-between items-start mb-4 border-b border-slate-700 pb-4">
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Selected Cluster</div>
                <div className="text-lg font-mono font-bold text-slate-50">{selectedCluster.id}</div>
              </div>
              <button onClick={() => setSelectedCluster(null)} className="text-slate-400 hover:text-white transition-colors bg-slate-800 p-1.5 rounded-md">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-4 mb-6">
              <div>
                <div className="text-xs text-slate-400 mb-1">Linked Sessions (Volume)</div>
                <div className="text-xl font-black text-blue-400">{selectedCluster.volume}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1">Shared {attributeLabel}</div>
                <div className="flex items-center justify-between bg-slate-800 rounded p-2.5 border border-slate-700">
                  <span className="font-mono text-sm text-red-400 truncate pr-2">{attributeValue}</span>
                  <button onClick={() => handleCopy(attributeValue)} className="text-slate-400 hover:text-white transition-colors flex-shrink-0" title="Copy Attribute">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="text-xs text-slate-400">Cluster Trust Score</div>
                <div className={cn("font-bold", selectedCluster.score < 40 ? 'text-red-400' : selectedCluster.score < 80 ? 'text-amber-400' : 'text-emerald-400')}>
                  {selectedCluster.score}/100
                </div>
              </div>
            </div>

            <button className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2">
              <Ban className="w-4 h-4" /> Blacklist Attribute
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// --- MAIN APP COMPONENT ---
export default function App() {
  const [sessions] = useState(generateMockSessions());
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [blockThreshold, setBlockThreshold] = useState(39);
  const [currentView, setCurrentView] = useState<'table' | 'map'>('table'); 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const totalTraffic = 24592;
  const autoBlocked = 1402 + sessions.filter(s => s.score <= blockThreshold).length;
  const avgScore = 82;

  const handleToggleRow = (id: string) => {
    setSelectedSessionId(prev => prev === id ? null : id);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      
      {/* MOBILE OVERLAY */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={cn(
        "w-64 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 z-50 shadow-sm fixed inset-y-0 left-0 transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-20 flex items-center justify-between px-8 border-b border-slate-100">
          <span className="text-2xl font-black tracking-tighter text-slate-900 flex items-center gap-2">
            <ShieldCheck className="text-blue-600 w-8 h-8" />
            SIGNZY
          </span>
          <button className="md:hidden text-slate-400" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="p-6 space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 mt-2">Intelligence</div>
          
          <button 
            onClick={() => { setCurrentView('table'); setIsMobileMenuOpen(false); }}
            className={cn(
              "w-full flex items-center px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors",
              currentView === 'table' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            )}
          >
            <Activity className={cn("w-5 h-5 mr-3", currentView === 'table' ? 'text-blue-600' : '')} /> Live Telemetry
          </button>
          
          <button 
            onClick={() => { setCurrentView('map'); setIsMobileMenuOpen(false); }}
            className={cn(
              "w-full flex items-center px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors",
              currentView === 'map' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            )}
          >
            <LineChart className={cn("w-5 h-5 mr-3", currentView === 'map' ? 'text-blue-600' : '')} /> Fraud Rings Map
          </button>
          
          <a href="#" className="flex items-center px-4 py-2.5 text-sm font-medium rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors">
            <List className="w-5 h-5 mr-3" /> Audit Logs
          </a>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/50">
        
        {/* HEADER */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-10 flex-shrink-0 z-10">
          <div className="flex items-center gap-3">
            <button 
              className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight truncate">Pre-KYC Fraud Detection</h1>
          </div>
          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-200 w-48 md:w-72 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <Search className="text-slate-400 w-4 h-4" />
              <input type="text" placeholder="Search IPs or Hashes..." className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder-slate-400 focus:ring-0" />
            </div>
            <div className="flex items-center gap-2 text-xs md:text-sm font-semibold text-slate-700 bg-emerald-50 px-3 md:px-4 py-1.5 rounded-full border border-emerald-100 whitespace-nowrap">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="hidden sm:inline">Live Stream</span>
              <span className="sm:hidden">Live</span>
            </div>
          </div>
        </header>

        {/* SCROLLABLE CANVAS */}
        <div className="flex-1 overflow-auto p-4 md:p-10 relative">
          
          {/* MACRO KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 mb-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-100">
                  <Server className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">{totalTraffic.toLocaleString()}</div>
                <div className="text-[10px] lg:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1">Total Network Traffic</div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-4 md:p-6 rounded-2xl border border-red-100 shadow-[0_0_20px_rgba(239,68,68,0.15)] flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -z-10 opacity-50"></div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500 border border-red-100">
                  <ShieldX className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-black text-red-600 tracking-tight">{autoBlocked.toLocaleString()}</div>
                <div className="text-[10px] lg:text-[11px] font-bold text-red-500 uppercase tracking-widest mt-1">Threats Intercepted</div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between sm:col-span-2 lg:col-span-1">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 border border-emerald-100">
                  <BadgeCheck className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">{avgScore}/100</div>
                <div className="text-[10px] lg:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1">Avg Global Trust Score</div>
              </div>
            </motion.div>
          </div>

          {/* GLOBAL POLICY ENGINE */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-[0_0_20px_rgba(37,99,235,0.1)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-0 mb-8">
            <div className="flex items-center gap-4 md:gap-5">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100 flex-shrink-0">
                <SlidersHorizontal className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div>
                <h2 className="text-base md:text-lg font-bold text-slate-900">Global Policy Engine</h2>
                <p className="text-xs md:text-sm text-slate-500 mt-0.5">Adjust the macro Trust Score threshold to automatically block high-risk traffic network-wide.</p>
              </div>
            </div>
            <div className="w-full lg:w-1/3 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between mb-2 items-end">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Critical Block Threshold</span>
                <span className="text-lg font-black text-red-600 leading-none">&le; {blockThreshold}</span>
              </div>
              <input 
                type="range" min="0" max="80" value={blockThreshold}
                onChange={(e) => setBlockThreshold(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-500"
              />
            </div>
          </motion.div>

          {/* DYNAMIC RENDER: TABLE vs MAP */}
          <AnimatePresence mode="wait">
            {currentView === 'table' ? (
              
              /* --- VIEW A: TABLE WITH EXPANDABLE ROWS --- */
              <motion.div 
                key="table"
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden relative"
              >
                <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/80 flex justify-between items-center">
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    Live Traffic Intercepts
                  </h2>
              </div>
              
              <div className="overflow-x-auto pb-4">
                <table className="w-full text-sm whitespace-nowrap min-w-[800px]">
                  <thead className="bg-white text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-4 font-bold uppercase tracking-widest text-[11px] text-center w-32">Timestamp</th>
                      <th className="px-8 py-4 font-bold uppercase tracking-widest text-[11px] text-center">Session ID & Location</th>
                      <th className="px-8 py-4 font-bold uppercase tracking-widest text-[11px] text-center">Device Hash</th>
                      <th className="px-8 py-4 font-bold uppercase tracking-widest text-[11px] text-center w-32">Trust Score</th>
                      <th className="px-8 py-4 font-bold uppercase tracking-widest text-[11px] text-center w-40">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 relative">
                    {sessions.map(session => {
                      const isExpanded = selectedSessionId === session.id;
                      
                      let currentStatus = 'Safe';
                      let statusClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      if (session.score <= blockThreshold) {
                        currentStatus = 'Blocked';
                        statusClasses = 'bg-red-50 text-red-700 border-red-200';
                      } else if (session.score < 80) {
                        currentStatus = 'Review';
                        statusClasses = 'bg-amber-50 text-amber-700 border-amber-200';
                      }

                      return (
                        <React.Fragment key={session.id}>
                          <tr 
                            onClick={() => handleToggleRow(session.id)}
                            className={cn("cursor-pointer transition-all duration-200 group", isExpanded ? 'bg-slate-50' : 'hover:bg-slate-50/50')}
                          >
                            <td className="px-8 py-5 text-slate-500 text-center align-middle font-medium">{session.time}</td>
                            <td className="px-8 py-5 align-middle text-center">
                              <div className="font-mono font-bold text-slate-900">{session.id}</div>
                              <div className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400" /> {session.ip} &middot; {session.location}
                              </div>
                            </td>
                            <td className="px-8 py-5 font-mono text-slate-500 text-xs align-middle text-center">{session.hash}</td>
                            <td className="px-8 py-5 font-black text-slate-900 align-middle text-center text-lg">{session.score}</td>
                            <td className="px-8 py-5 align-middle text-center">
                              <span className={cn("inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border", statusClasses)}>
                                {currentStatus}
                              </span>
                            </td>
                          </tr>
                          
                          {/* EXPANDED ACCORDION PANEL */}
                          <AnimatePresence>
                            {isExpanded && (
                              <tr>
                                <td colSpan={5} className="p-0 border-b border-slate-200">
                                  <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                    className="bg-slate-50 shadow-[inset_0_8px_10px_-10px_rgba(0,0,0,0.05)] overflow-hidden"
                                  >
                                    <div className="px-4 md:px-10 py-4 bg-white border-b border-slate-200 flex justify-between items-center shadow-sm relative z-10">
                                      <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                                        <Search className="w-4 h-4 text-blue-600" />
                                        Investigation Details: <span className="font-mono text-slate-500 ml-1">{session.id}</span>
                                      </h3>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleToggleRow(session.id); }}
                                        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 py-1.5 px-3 rounded-md transition-colors flex items-center shadow-sm"
                                        title="Close Panel"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>

                                    <div className="p-4 md:p-10 space-y-8">
                                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                                          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
                                            <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center"><Laptop className="w-4 h-4" /></div>
                                            <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">Device Intelligence</h4>
                                          </div>
                                          <div className="space-y-4 text-sm">
                                            <div>
                                              <span className="text-slate-500 block text-xs mb-1">Canvas Hash</span>
                                              <span className={cn("font-mono font-medium", session.details.canvas.includes('Match') ? 'text-red-600 bg-red-50 px-2 py-0.5 rounded' : 'text-slate-900')}>{session.details.canvas}</span>
                                            </div>
                                            <div>
                                              <span className="text-slate-500 block text-xs mb-1">Environment</span>
                                              <span className={cn("font-medium", session.details.emulator.includes('None') ? 'text-slate-900' : 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded')}>{session.details.emulator}</span>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                                          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
                                            <div className="w-8 h-8 rounded bg-purple-50 text-purple-600 flex items-center justify-center"><Globe className="w-4 h-4" /></div>
                                            <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">Network & Location</h4>
                                          </div>
                                          <div className="space-y-4 text-sm">
                                            <div>
                                              <span className="text-slate-500 block text-xs mb-1">ISP Type / Masking</span>
                                              <span className={cn("font-medium", session.details.vpn.includes('Residential') ? 'text-slate-900' : 'text-red-600 bg-red-50 px-2 py-0.5 rounded')}>{session.details.vpn}</span>
                                            </div>
                                            <div>
                                              <span className="text-slate-500 block text-xs mb-1">Provider Node</span>
                                              <span className="font-medium text-slate-900">{session.details.isp}</span>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                                          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
                                            <div className="w-8 h-8 rounded bg-orange-50 text-orange-600 flex items-center justify-center"><Pointer className="w-4 h-4" /></div>
                                            <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">Behavioral Patterns</h4>
                                          </div>
                                          <div className="space-y-4 text-sm">
                                            <div>
                                              <span className="text-slate-500 block text-xs mb-1">Typing Cadence Profile</span>
                                              <span className={cn("font-medium", session.details.cadence.includes('Scripted') || session.details.cadence.includes('API') ? 'text-red-600 bg-red-50 px-2 py-0.5 rounded' : 'text-slate-900')}>{session.details.cadence}</span>
                                            </div>
                                            <div>
                                              <span className="text-slate-500 block text-xs mb-1">Clipboard Activity</span>
                                              <span className="font-medium text-slate-900">{session.details.copyPaste}</span>
                                            </div>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        <div className="col-span-1 bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-center items-center">
                                          <TrustScoreRing score={session.score} />
                                          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-4">Trust Score</div>
                                          <p className="text-[11px] text-slate-400 text-center mt-2 max-w-[200px]">Calculated from 200+ silent telemetry signals.</p>
                                        </div>

                                        <div className="col-span-1 lg:col-span-2 bg-slate-900 rounded-xl p-8 shadow-lg flex flex-col justify-center relative overflow-hidden">
                                          <div className="absolute top-0 right-0 p-8 opacity-5">
                                            <AlertTriangle className="w-48 h-48" />
                                          </div>
                                          <div className="relative z-10">
                                            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-2 flex items-center gap-2">
                                              <Activity className="w-4 h-4 text-blue-400" /> Remediation Action Center
                                            </h4>
                                            <p className="text-slate-400 text-sm mb-6">Select immediate action for session {session.id}. This will update global routing rules.</p>
                                            
                                            <div className="flex flex-col sm:flex-row xl:flex-row gap-4 flex-wrap">
                                              <button className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3.5 px-4 rounded-lg text-sm transition-all shadow-[0_4px_14px_0_rgba(239,68,68,0.39)] flex items-center justify-center gap-2 whitespace-nowrap">
                                                <Ban className="w-4 h-4" /> Blacklist Device
                                              </button>
                                              <button className="flex-1 bg-transparent hover:bg-white/10 border border-white/20 text-white font-bold py-3.5 px-4 rounded-lg text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap">
                                                <ShieldPlus className="w-4 h-4" /> Step-Up to OTP
                                              </button>
                                              <button className="flex-1 bg-transparent hover:bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:text-emerald-300 font-bold py-3.5 px-4 rounded-lg text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap">
                                                <CheckCircle2 className="w-4 h-4" /> Force Approve
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </motion.div>
                                </td>
                              </tr>
                            )}
                          </AnimatePresence>
                        </React.Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          ) : (
            /* --- VIEW B: FRAUD RINGS MAP --- */
            <motion.div
              key="map"
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              <FraudRingsChart data={sessions} blockThreshold={blockThreshold} />
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
