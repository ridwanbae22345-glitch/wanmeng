import React, { useState } from 'react';
import { Terminal, Trash2, Download, Search } from 'lucide-react';
import { ActivityLog, LogCategory } from '../types';

interface ActivityLogsProps {
  logs: ActivityLog[];
  onClearLogs: () => void;
}

export const ActivityLogs: React.FC<ActivityLogsProps> = ({ logs, onClearLogs }) => {
  const [filter, setFilter] = useState<LogCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const getCategoryColor = (category: LogCategory) => {
    switch (category) {
      case 'system':
        return 'bg-slate-400';
      case 'manual':
        return 'bg-[#6D5EF5]';
      case 'voice':
        return 'bg-amber-500';
      case 'sensor':
        return 'bg-emerald-500';
      case 'variasi':
        return 'bg-indigo-550';
      case 'telegram':
        return 'bg-sky-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getCategoryLabel = (category: LogCategory) => {
    switch (category) {
      case 'system':
        return 'System';
      case 'manual':
        return 'Manual';
      case 'voice':
        return 'Voice';
      case 'sensor':
        return 'Sensor';
      case 'variasi':
        return 'Sequence';
      case 'telegram':
        return 'Telegram';
      default:
        return 'General';
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesFilter = filter === 'all' || log.category === filter;
    const matchesSearch = log.message.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const exportLogs = () => {
    const content = logs
      .map((log) => `[${log.timestamp}] [${log.category.toUpperCase()}] ${log.message}`)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smarthome_logs_${new Date().toISOString().substring(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="activity-logs-panel" className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col h-[525px] justify-between transition-all duration-200">
      {/* Header section with tools */}
      <div className="flex flex-col gap-4 pb-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#6D5EF5]/10 text-[#6D5EF5] rounded-xl">
              <Terminal className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-widest text-[#6D5EF5] font-bold">ACTIVITY LOGS</h3>
              <p className="text-[11px] text-slate-400 font-medium font-sans">Automated activity and connection history</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              id="btn-export-logs"
              onClick={exportLogs}
              title="Download Log txt"
              disabled={logs.length === 0}
              className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-550 border border-slate-200/60 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              id="btn-clear-logs"
              onClick={onClearLogs}
              title="Hapus Semua Log"
              disabled={logs.length === 0}
              className="p-2 rounded-lg bg-slate-50 hover:bg-rose-50 border border-slate-200/60 hover:border-rose-200 text-slate-400 hover:text-rose-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Filters and search line */}
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Search bar */}
          <div className="relative flex-1">
            <input
              id="input-search-logs"
              type="text"
              placeholder="Filter logs by keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#6D5EF5] focus:bg-white transition-all"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Filtering tabs */}
          <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0 shrink-0 select-none">
            {(['all', 'manual', 'voice', 'sensor', 'telegram', 'system'] as const).map((cat) => (
              <button
                key={cat}
                id={`btn-filter-log-${cat}`}
                onClick={() => setFilter(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                  filter === cat
                    ? 'bg-[#6D5EF5] text-white'
                    : 'bg-slate-50 text-slate-450 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modern minimal list rows styled exactly like the mockup */}
      <div className="flex-1 overflow-y-auto mt-4 pr-1 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-200 text-xs text-left">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
            <Terminal className="w-8 h-8 opacity-30 mb-2 whitespace-pre-wrap" />
            <p className="font-semibold text-[11px] uppercase tracking-wider">No Activity Logged</p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex gap-3 items-start hover:bg-slate-50/50 p-1 rounded-lg transition-colors">
              {/* Nice colored dot for categories like mockup */}
              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${getCategoryColor(log.category)}`} />
              
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-800 leading-tight">{log.message}</p>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  via {getCategoryLabel(log.category)} Bot • {log.timestamp}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer statistics indicator */}
      <div className="pt-3 border-t border-slate-100 mt-4 text-[10px] text-slate-450 font-medium flex justify-between items-center shrink-0">
        <span>Menampilkan {filteredLogs.length} dari {logs.length} total baris log</span>
        <span className="uppercase tracking-widest text-[#6D5EF5] font-bold">● Live Sync</span>
      </div>
    </div>
  );
};
