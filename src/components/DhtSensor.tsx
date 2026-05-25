import React from 'react';
import { Thermometer, Droplets } from 'lucide-react';

interface DhtSensorProps {
  temperature: number;
  humidity: number;
  onTempChange: (temp: number) => void;
  onHumidityChange: (hum: number) => void;
}

export const DhtSensor: React.FC<DhtSensorProps> = ({
  temperature,
  humidity,
  onTempChange,
  onHumidityChange,
}) => {
  // Determine comfort status based on temperature and humidity
  const getComfortStatus = () => {
    if (temperature > 32) return { text: 'Suhu Sangat Panas', color: 'text-rose-500 bg-rose-50 border-rose-200' };
    if (temperature < 18) return { text: 'Suhu Sangat Dingin', color: 'text-blue-500 bg-blue-50 border-blue-200' };
    if (humidity > 75) return { text: 'Kelembapan Tinggi', color: 'text-amber-500 bg-amber-50 border-amber-200' };
    return { text: 'Kondisi Ideal', color: 'text-emerald-500 bg-emerald-50 border-emerald-200' };
  };

  const status = getComfortStatus();

  return (
    <div id="dht-sensor-panel" className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col h-full justify-between transition-all duration-200">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-xs uppercase tracking-widest text-[#6D5EF5] font-bold">DHT11 SENSOR</h3>
            <p className="text-[11px] text-slate-400 font-medium">Real-time room telemetry</p>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border ${status.color}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {status.text}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Temperature Widget - styled exactly like the mockup */}
          <div className="bg-[#FAF9FF] border border-slate-100 p-5 rounded-2xl flex flex-col justify-between relative group hover:border-[#6D5EF5]/30 transition-all duration-300">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-2">TEMPERATURE</p>
              <h2 className="text-3xl font-light text-slate-800 tracking-tight">
                {temperature.toFixed(1)}
                <span className="text-sm text-slate-400 font-medium">°C</span>
              </h2>
            </div>
            <div className="absolute right-4 bottom-4 w-9 h-9 rounded-full bg-orange-100/60 text-orange-500 flex items-center justify-center transition-transform group-hover:scale-105">
              <Thermometer className="w-4.5 h-4.5" />
            </div>
          </div>

          {/* Humidity Widget - styled exactly like the mockup */}
          <div className="bg-[#FAF9FF] border border-slate-100 p-5 rounded-2xl flex flex-col justify-between relative group hover:border-[#6D5EF5]/30 transition-all duration-300">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-2">HUMIDITY</p>
              <h2 className="text-3xl font-light text-slate-800 tracking-tight">
                {humidity.toFixed(0)}
                <span className="text-sm text-slate-400 font-medium">%</span>
              </h2>
            </div>
            <div className="absolute right-4 bottom-4 w-9 h-9 rounded-full bg-blue-100/60 text-blue-500 flex items-center justify-center transition-transform group-hover:scale-105">
              <Droplets className="w-4.5 h-4.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Simulator Controls */}
      <div className="pt-4 border-t border-slate-100">
        <h4 className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-3">Simulate DHT Inputs</h4>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
              <span>Suhu Ruangan ({temperature}°C)</span>
              <span className="font-mono text-slate-450 font-bold">0°C - 50°C</span>
            </div>
            <input
              id="slider-temperature"
              type="range"
              min="0"
              max="50"
              step="0.5"
              value={temperature}
              onChange={(e) => onTempChange(parseFloat(e.target.value))}
              className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#6D5EF5]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
              <span>Kelembapan Udara ({humidity}%)</span>
              <span className="font-mono text-slate-450 font-bold">10% - 100%</span>
            </div>
            <input
              id="slider-humidity"
              type="range"
              min="10"
              max="100"
              step="1"
              value={humidity}
              onChange={(e) => onHumidityChange(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#6D5EF5]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
