import React from 'react';
import { Lightbulb, Power, Zap, Ban, RefreshCw, Layers } from 'lucide-react';
import { RelayState, ControlMode } from '../types';

interface RelayControlProps {
  relays: RelayState[];
  activeMode: ControlMode;
  onToggleRelay: (id: number) => void;
  onSetAllRelays: (state: boolean) => void;
  onActivateVariasi: (mode: ControlMode) => void;
  onStopVariasi: () => void;
}

export const RelayControl: React.FC<RelayControlProps> = ({
  relays,
  activeMode,
  onToggleRelay,
  onSetAllRelays,
  onActivateVariasi,
  onStopVariasi,
}) => {
  return (
    <div id="relay-control-panel" className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col h-full justify-between transition-all duration-200">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xs uppercase tracking-widest text-[#6D5EF5] font-bold">RELAY CONTROLLER</h3>
            <p className="text-[11px] text-slate-400 font-medium whitespace-pre-line">Toggle specific power channels or initiate automatic light sequences</p>
          </div>
          
          {/* Active Mode Badge Container */}
          <div className="flex items-center gap-2">
            {activeMode === 'variasi1' && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-violet-50 border border-violet-100 text-violet-600 rounded-lg text-[10px] font-bold uppercase tracking-wider animate-pulse">
                <RefreshCw className="w-3 h-3 animate-spin" />
                V1 ACTIVE
              </span>
            )}
            {activeMode === 'variasi2' && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg text-[10px] font-bold uppercase tracking-wider animate-pulse">
                <Layers className="w-3 h-3 animate-bounce" />
                V2 ACTIVE
              </span>
            )}
            {activeMode === 'manual' && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                MANUAL CONTROL
              </span>
            )}
          </div>
        </div>

        {/* 4 Lightbulbs Cards - Clean Minimalism slider toggles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {relays.map((relay) => {
            return (
              <button
                key={relay.id}
                id={`btn-relay-${relay.id}`}
                onClick={() => onToggleRelay(relay.id)}
                className={`group flex flex-col justify-between p-4 rounded-2xl border-2 transition-all duration-300 text-left cursor-pointer h-32 select-none ${
                  relay.isOn
                    ? 'border-[#6D5EF5] bg-white'
                    : 'border-slate-100 hover:border-[#6D5EF5]/35 bg-[#FAF9FF] hover:bg-white'
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <div className={`p-2.2 rounded-xl transition-colors duration-300 ${relay.isOn ? 'bg-[#6D5EF5] text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <Lightbulb className={`w-4.5 h-4.5 transition-transform group-hover:scale-110 duration-200 ${relay.isOn ? 'fill-current' : ''}`} />
                  </div>
                  
                  {/* Sliding Toggle Pill */}
                  <div className={`w-9 h-5.2 rounded-full relative transition-colors duration-200 ${relay.isOn ? 'bg-[#6D5EF5]' : 'bg-slate-200'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 shadow-sm ${relay.isOn ? 'right-0.5' : 'left-0.5'}`} />
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-slate-800 text-xs sm:text-sm tracking-tight">{relay.name}</h4>
                  <p className="text-[10px] text-[#6D5EF5] font-bold mt-0.5 uppercase tracking-wide">{relay.pin}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Global Control Bar */}
      <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* On/Off Defaults */}
        <div>
          <h4 className="text-[10px] font-bold text-slate-450 tracking-widest uppercase mb-2.5 text-left">Master Switch</h4>
          <div className="flex gap-2">
            <button
              id="btn-all-on"
              onClick={() => onSetAllRelays(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.2 rounded-xl bg-[#6D5EF5] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C4EE0] hover:scale-[1.02] cursor-pointer transition-all active:scale-95 shadow-sm shadow-[#6D5EF5]/15"
            >
              <Power className="w-3.5 h-3.5" />
              ALL ON
            </button>
            <button
              id="btn-all-off"
              onClick={() => onSetAllRelays(false)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.2 rounded-xl bg-slate-100 text-slate-650 border border-slate-200 text-xs font-bold uppercase tracking-wider hover:bg-slate-200 hover:scale-[1.02] cursor-pointer transition-all active:scale-95"
            >
              <Ban className="w-3.5 h-3.5" />
              ALL OFF
            </button>
          </div>
        </div>

        {/* Variasi Modes controls */}
        <div>
          <h4 className="text-[10px] font-bold text-slate-455 tracking-widest uppercase mb-2.5 text-left">Animate Channels</h4>
          <div className="grid grid-cols-3 gap-2">
            <button
              id="btn-variasi-1"
              onClick={() => onActivateVariasi('variasi1')}
              className={`inline-flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold uppercase tracking-wide border transition-all cursor-pointer ${
                activeMode === 'variasi1'
                  ? 'bg-[#6D5EF5] border-[#6D5EF5] text-white'
                  : 'bg-[#FAF9FF] border-slate-200 text-slate-600 hover:bg-white hover:border-[#6D5EF5]/30'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 mb-0.5 ${activeMode === 'variasi1' ? 'animate-spin' : ''}`} />
              Variasi 1
            </button>
            <button
              id="btn-variasi-2"
              onClick={() => onActivateVariasi('variasi2')}
              className={`inline-flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold uppercase tracking-wide border transition-all cursor-pointer ${
                activeMode === 'variasi2'
                  ? 'bg-[#6D5EF5] border-[#6D5EF5] text-white'
                  : 'bg-[#FAF9FF] border-slate-200 text-slate-600 hover:bg-white hover:border-[#6D5EF5]/30'
              }`}
            >
              <Layers className={`w-3.5 h-3.5 mb-0.5 ${activeMode === 'variasi2' ? 'animate-bounce' : ''}`} />
              Variasi 2
            </button>
            <button
              id="btn-stop-variasi"
              onClick={() => onStopVariasi()}
              disabled={activeMode === 'manual'}
              className={`inline-flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold uppercase tracking-wide border transition-all ${
                activeMode === 'manual'
                  ? 'bg-slate-100 border-transparent text-slate-300 cursor-not-allowed'
                  : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100 hover:text-rose-700 cursor-pointer'
              }`}
            >
              <Zap className="w-3.5 h-3.5 mb-0.5" />
              STOP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
