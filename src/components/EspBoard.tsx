import React from 'react';
import { Wifi, Cpu, Smartphone, RefreshCw, Layers, Shield, Zap } from 'lucide-react';
import { RelayState, SmartHomeConfig } from '../types';

interface EspBoardProps {
  relays: RelayState[];
  temperature: number;
  humidity: number;
  wifiConnected: boolean;
  botStatus: 'polling' | 'idle';
  config: SmartHomeConfig;
}

export const EspBoard: React.FC<EspBoardProps> = ({
  relays,
  temperature,
  humidity,
  wifiConnected,
  botStatus,
  config,
}) => {
  return (
    <div id="esp8266-hardware-simulation" className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-bold text-slate-800 tracking-wider uppercase">Skema Board ESP8266 & Modul</h3>
            <p className="text-[11px] text-slate-500">Visualisasi sambungan pin mikrokontroler</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase ${wifiConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
              <Wifi className="w-3 h-3" />
              {wifiConnected ? 'WiFi OK' : 'WiFi Offline'}
            </span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase ${botStatus === 'polling' ? 'bg-sky-100 text-sky-800' : 'bg-slate-200 text-slate-700'}`}>
              <Smartphone className={`w-3 h-3 ${botStatus === 'polling' ? 'animate-pulse' : ''}`} />
              Bot OK
            </span>
          </div>
        </div>

        {/* The Circuit Board Mockup */}
        <div className="relative bg-slate-900 border border-slate-800 rounded-xl p-5 mb-5 flex flex-col items-center">
          {/* Grid background for blueprint style */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:14px_24px] opacity-25 rounded-xl pointer-events-none" />

          {/* ESP8266 Chip */}
          <div className="relative bg-[#0d1527] border-2 border-slate-700 rounded-lg p-4 w-40 flex flex-col items-center shadow-lg z-10 select-none">
            {/* Antenna pattern */}
            <div className="w-full h-8 bg-slate-950 border border-slate-800 rounded flex flex-col justify-around p-1 mb-3">
              <span className="w-full h-[1px] bg-amber-600/50" />
              <span className="w-4/5 h-[1px] bg-amber-600/50 mx-auto" />
              <span className="w-1/2 h-[1px] bg-amber-600/50 mx-auto" />
            </div>

            {/* Shield Chip Case */}
            <div className="bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 w-32 py-2 rounded flex flex-col items-center text-center shadow-md relative">
              <span className="absolute top-1 left-2 font-mono text-[6px] text-slate-400">ESP-12F</span>
              <Cpu className="w-6 h-6 text-[#6D5EF5] mb-1" />
              <span className="font-mono text-[9px] text-[#6D5EF5] font-semibold tracking-widest">ESP8266</span>
              <span className="font-mono text-[6px] text-slate-400">WiFi SoC MCU</span>
            </div>

            {/* Pins on left and right side */}
            <div className="absolute top-12 -left-1.5 flex flex-col gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="w-1.5 h-1 bg-amber-500 rounded-l" />
              ))}
            </div>
            <div className="absolute top-12 -right-1.5 flex flex-col gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="w-1.5 h-1 bg-amber-500 rounded-r" />
              ))}
            </div>
          </div>

          {/* Connecting Wires (SVG Lines with pulsing flow) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {/* Wire to DHT */}
            <path d="M 120 160 L 50 160 L 50 65" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 4" className="animate-[dash_5s_linear_infinite]" />
            {/* Wires to Relays */}
            <path d="M 280 160 L 350 160" fill="none" stroke="#6D5EF5" strokeWidth="1.5" />
          </svg>

          {/* Module Nodes Linked */}
          <div className="w-full flex justify-between items-center mt-6 z-10 gap-2">
            {/* DHT11 Module representation */}
            <div className="bg-slate-950 border border-emerald-900 rounded-lg p-2.5 w-[110px] text-center flex flex-col items-center shadow-xl">
              <span className="font-mono text-[8px] text-emerald-400 font-bold uppercase mb-1">Pin D4 (DHT11)</span>
              <div className="w-8 h-8 bg-emerald-950/40 border border-emerald-800 rounded-md flex items-center justify-center text-emerald-400 font-bold text-xs mb-1">
                DHT
              </div>
              <span className="font-mono text-[9px] text-slate-300">{temperature}°C | {humidity}%</span>
            </div>

            {/* Spark Relay Indicators */}
            <div className="bg-slate-950 border border-indigo-900 rounded-lg p-2.5 flex-1 flex flex-col items-center justify-center shadow-xl">
              <span className="font-mono text-[8px] text-indigo-400 font-bold uppercase mb-1.5">MAPPING RELAY (D0-D3)</span>
              <div className="flex gap-1.5 justify-center w-full">
                {relays.map((relay, index) => (
                  <div
                    key={relay.id}
                    className={`flex-1 flex flex-col items-center py-1 rounded relative border transition-all ${
                      relay.isOn
                        ? 'border-[#6D5EF5] bg-[#6D5EF5]/15 text-[#6D5EF5]'
                        : 'border-slate-800 bg-slate-900 text-slate-500'
                    }`}
                  >
                    <span className="text-[7px] font-mono leading-none font-bold">R{relay.id}</span>
                    <Zap className={`w-3 h-3 my-0.5 ${relay.isOn ? 'fill-[#6D5EF5] animate-pulse' : ''}`} />
                    <span className="text-[6px] font-mono uppercase">{relay.isOn ? 'ON' : 'OFF'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Network metadata box */}
      <div className="bg-white border border-slate-200/60 rounded-xl p-3.5 space-y-2">
        <h4 className="text-[10px] font-bold text-slate-700 tracking-wider uppercase">Konfigurasi Aktif (ESP8266)</h4>
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <div className="p-1.5 bg-slate-50 rounded">
            <span className="block text-slate-400 text-[8px] uppercase">SSID WiFi</span>
            <span className="text-slate-700 font-semibold truncate block">{config.wifiSsid}</span>
          </div>
          <div className="p-1.5 bg-slate-50 rounded">
            <span className="block text-slate-400 text-[8px] uppercase">WiFi Password</span>
            <span className="text-slate-700 font-semibold truncate block">{config.wifiPass ? '••••••••' : 'Tidak diatur'}</span>
          </div>
          <div className="p-1.5 bg-slate-50 rounded">
            <span className="block text-slate-400 text-[8px] uppercase">Telegram Token</span>
            <span className="text-slate-700 font-semibold truncate block">{config.botToken ? `${config.botToken.substring(0, 8)}...` : 'Belum Ada'}</span>
          </div>
          <div className="p-1.5 bg-slate-50 rounded">
            <span className="block text-slate-400 text-[8px] uppercase">Chat ID Target</span>
            <span className="text-slate-700 font-semibold truncate block">{config.chatId}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
