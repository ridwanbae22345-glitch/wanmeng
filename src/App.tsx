import { useState, useEffect, useRef } from 'react';
import { 
  Home, 
  Smartphone, 
  Volume2, 
  VolumeX, 
  Wifi, 
  Cpu, 
  RefreshCw, 
  Layers, 
  Activity, 
  Terminal, 
  Moon, 
  Sun,
  Shield,
  Info
} from 'lucide-react';
import { RelayState, ControlMode, ActivityLog, SmartHomeConfig } from './types';
import { RelayControl } from './components/RelayControl';
import { DhtSensor } from './components/DhtSensor';
import { VoiceController } from './components/VoiceController';
import { ActivityLogs } from './components/ActivityLogs';
import { EspBoard } from './components/EspBoard';
import { ArduinoCodeSnippet } from './components/ArduinoCodeSnippet';

export default function App() {
  // Configured default state variables parsed from user's Arduino code sketch
  const [config, setConfig] = useState<SmartHomeConfig>({
    wifiSsid: 'Wanspt04',
    wifiPass: 'wanku12345',
    botToken: '8967299231:AAG-MjSP19438DUwighEbrV0B2Icwentbvs',
    chatId: '8960223050',
  });

  // Relay states representing the 4 lamps
  const [relays, setRelays] = useState<RelayState[]>([
    { id: 1, name: 'Lampu Kamar (R1)', pin: 'D0', isOn: false },
    { id: 2, name: 'Lampu Teras (R2)', pin: 'D1', isOn: false },
    { id: 3, name: 'Lampu Dapur (R3)', pin: 'D2', isOn: false },
    { id: 4, name: 'Lampu Garasi (R4)', pin: 'D3', isOn: false },
  ]);

  // Operational states
  const [activeMode, setActiveMode] = useState<ControlMode>('manual');
  const [temperature, setTemperature] = useState<number>(27.5);
  const [humidity, setHumidity] = useState<number>(60);
  const [voiceSynthesizer, setVoiceSynthesizer] = useState<boolean>(true);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [wifiConnected, setWifiConnected] = useState<boolean>(true);
  const [botStatus, setBotStatus] = useState<'polling' | 'idle'>('polling');
  
  // Tracking intervals and relay step sequences for simulating Variasi cycles
  const variasiIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const nextStepRef = useRef<number>(0);

  // Helper helper to append logs
  const addLog = (category: ActivityLog['category'], message: string) => {
    const timestamp = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const newLog: ActivityLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp,
      category,
      message,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  // Text-To-Speech audio feedback response
  const speakFeedback = (text: string) => {
    if (!voiceSynthesizer) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Stop outstanding speech
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'id-ID'; // Voice feedback in Indonesian language
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn('Speech synthesis fail:', e);
    }
  };

  // Run dynamic booting logic on start
  useEffect(() => {
    addLog('system', 'Sistem Klien Smart Home diinisialisasi.');
    addLog('system', `Koneksi ke WiFi SSID: "${config.wifiSsid}" berhasil.`);
    addLog('telegram', `Bot Telegram aktif mendengarkan pembaruan. Token: ${config.botToken.substring(0, 10)}...`);
    addLog('sensor', 'Membaca sensor DHT11: Suhu 27.5°C, Kelembapan 60%.');
  }, []);

  // Sync variations loop simulations whenever mode transitions
  useEffect(() => {
    // Clear previous variation timer
    if (variasiIntervalRef.current) {
      clearInterval(variasiIntervalRef.current);
      variasiIntervalRef.current = null;
    }

    if (activeMode === 'variasi1') {
      nextStepRef.current = 0;
      addLog('variasi', 'Animasi Siklus Berantai (Variasi 1) dimulai.');
      
      // Initialise state
      setRelays((prev) => prev.map((r, i) => ({ ...r, isOn: i === 0 })));

      variasiIntervalRef.current = setInterval(() => {
        setRelays((prev) => {
          const currentStep = nextStepRef.current;
          const nextStep = (currentStep + 1) % 4;
          nextStepRef.current = nextStep;

          const updated = prev.map((r, idx) => ({
            ...r,
            isOn: idx === nextStep,
          }));

          addLog('variasi', `Siklus Gerak: R${currentStep + 1} OFF ➜ R${nextStep + 1} ON`);
          return updated;
        });
      }, 1500); // 1.5 seconds cycle interval in simulation for better visibility

    } else if (activeMode === 'variasi2') {
      nextStepRef.current = 0;
      addLog('variasi', 'Animasi Flip-Flop Kembang Api (Variasi 2) dimulai.');

      // Initial state (Odd lights ON, Even OFF)
      setRelays((prev) =>
        prev.map((r, i) => ({ ...r, isOn: i % 2 === 0 }))
      );

      variasiIntervalRef.current = setInterval(() => {
        setRelays((prev) => {
          const isOddTurn = nextStepRef.current === 0;
          nextStepRef.current = isOddTurn ? 1 : 0;

          const updated = prev.map((r, idx) => ({
            ...r,
            isOn: isOddTurn ? idx % 2 === 1 : idx % 2 === 0,
          }));

          addLog(
            'variasi',
            isOddTurn 
              ? 'Flip-flop: Menyalakan R2 & R4, Mematikan R1 & R3'
              : 'Flip-flop: Menyalakan R1 & R3, Mematikan R2 & R4'
          );
          return updated;
        });
      }, 1500);
    }

    return () => {
      if (variasiIntervalRef.current) {
        clearInterval(variasiIntervalRef.current);
      }
    };
  }, [activeMode]);

  // Handler toggling independent relays
  const handleToggleRelay = (id: number) => {
    // Standard Arduino behavior: hitting single click stops Variasi Modes
    let wasInVariation = activeMode !== 'manual';
    setActiveMode('manual');

    setRelays((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const nextState = !r.isOn;
          addLog('manual', `Relay Kampas Lampu ${id} (${r.name}) diubah: ${nextState ? 'ON' : 'OFF'}`);
          speakFeedback(`${r.name} ${nextState ? 'hidup' : 'mati'}`);
          return { ...r, isOn: nextState };
        }
        return r;
      })
    );

    if (wasInVariation) {
      addLog('system', 'Model variasi dihentikan kembali ke kontrol manual.');
    }
  };

  // Handler switching all relays
  const handleSetAllRelays = (state: boolean) => {
    setActiveMode('manual');
    setRelays((prev) =>
      prev.map((r) => ({ ...r, isOn: state }))
    );
    addLog('manual', `Seluruh Lampu dipaksa: ${state ? 'ON' : 'OFF'}`);
    speakFeedback(`Semua lampu ${state ? 'dinyalakan' : 'dimatikan'}`);
  };

  // Activate specific variable cycle
  const handleActivateVariasi = (mode: ControlMode) => {
    setActiveMode(mode);
    speakFeedback(`Menjalankan ${mode === 'variasi1' ? 'variasi satu' : 'variasi dua'}`);
  };

  // Stop current automated loop cycles
  const handleStopVariasi = () => {
    setActiveMode('manual');
    setRelays((prev) => prev.map((r) => ({ ...r, isOn: false })));
    addLog('manual', 'Seluruh relay dimatikan & variasi dihentikan.');
    speakFeedback('Variasi dihentikan, seluruh lampu mati');
  };

  // Callback to log sensor change limits gently
  const handleTempChange = (temp: number) => {
    setTemperature(temp);
    // Log threshold alert triggers
    if (temp > 35) {
      addLog('sensor', `PERINGATAN: Suhu ruangan kritis: ${temp.toFixed(1)}°C!`);
    } else {
      addLog('sensor', `Simulasi Suhu disesuaikan menjadi: ${temp.toFixed(1)}°C`);
    }
  };

  const handleHumidityChange = (hum: number) => {
    setHumidity(hum);
    if (hum > 85) {
      addLog('sensor', `PERINGATAN: Kelembapan udara sangat tinggi: ${hum}%`);
    } else {
      addLog('sensor', `Kelembapan disesuaikan menjadi: ${hum}%`);
    }
  };

  // Parse voice commands and evaluate actions
  const handleVoiceCommand = (commandText: string) => {
    const textLower = commandText.toLowerCase().trim();
    addLog('voice', `Menerima perintah suara: "${commandText}"`);

    // Match matches
    // 1. RELAY 1 CONTROLS
    if (
      textLower.includes('r1 on') || 
      textLower.includes('lampu 1 on') || 
      textLower.includes('nyalakan lampu 1') || 
      textLower.includes('hidupkan lampu 1') ||
      textLower.includes('r1 hidup') ||
      textLower.includes('lampu satu hidup')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 1 ? { ...r, isOn: true } : r));
      addLog('manual', 'Voice Override: Lampu Kamar (R1) dinyalakan');
      speakFeedback('Lampu satu dinyalakan');
      return;
    }
    if (
      textLower.includes('r1 off') || 
      textLower.includes('lampu 1 off') || 
      textLower.includes('matikan lampu 1') ||
      textLower.includes('r1 mati') ||
      textLower.includes('lampu satu mati')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 1 ? { ...r, isOn: false } : r));
      addLog('manual', 'Voice Override: Lampu Kamar (R1) dimatikan');
      speakFeedback('Lampu satu dimatikan');
      return;
    }

    // 2. RELAY 2 CONTROLS
    if (
      textLower.includes('r2 on') || 
      textLower.includes('lampu 2 on') || 
      textLower.includes('nyalakan lampu 2') || 
      textLower.includes('hidupkan lampu 2') ||
      textLower.includes('r2 hidup') ||
      textLower.includes('lampu dua hidup')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 2 ? { ...r, isOn: true } : r));
      addLog('manual', 'Voice Override: Lampu Teras (R2) dinyalakan');
      speakFeedback('Lampu dua dinyalakan');
      return;
    }
    if (
      textLower.includes('r2 off') || 
      textLower.includes('lampu 2 off') || 
      textLower.includes('matikan lampu 2') ||
      textLower.includes('r2 mati') ||
      textLower.includes('lampu dua mati')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 2 ? { ...r, isOn: false } : r));
      addLog('manual', 'Voice Override: Lampu Teras (R2) dimatikan');
      speakFeedback('Lampu dua dimatikan');
      return;
    }

    // 3. RELAY 3 CONTROLS
    if (
      textLower.includes('r3 on') || 
      textLower.includes('lampu 3 on') || 
      textLower.includes('nyalakan lampu 3') || 
      textLower.includes('hidupkan lampu 3') ||
      textLower.includes('r3 hidup') ||
      textLower.includes('lampu tiga hidup')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 3 ? { ...r, isOn: true } : r));
      addLog('manual', 'Voice Override: Lampu Dapur (R3) dinyalakan');
      speakFeedback('Lampu tiga dinyalakan');
      return;
    }
    if (
      textLower.includes('r3 off') || 
      textLower.includes('lampu 3 off') || 
      textLower.includes('matikan lampu 3') ||
      textLower.includes('r3 mati') ||
      textLower.includes('lampu tiga mati')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 3 ? { ...r, isOn: false } : r));
      addLog('manual', 'Voice Override: Lampu Dapur (R3) dimatikan');
      speakFeedback('Lampu tiga dimatikan');
      return;
    }

    // 4. RELAY 4 CONTROLS
    if (
      textLower.includes('r4 on') || 
      textLower.includes('lampu 4 on') || 
      textLower.includes('nyalakan lampu 4') || 
      textLower.includes('hidupkan lampu 4') ||
      textLower.includes('r4 hidup') ||
      textLower.includes('lampu empat hidup')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 4 ? { ...r, isOn: true } : r));
      addLog('manual', 'Voice Override: Lampu Garasi (R4) dinyalakan');
      speakFeedback('Lampu empat dinyalakan');
      return;
    }
    if (
      textLower.includes('r4 off') || 
      textLower.includes('lampu 4 off') || 
      textLower.includes('matikan lampu 4') ||
      textLower.includes('r4 mati') ||
      textLower.includes('lampu empat mati')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => r.id === 4 ? { ...r, isOn: false } : r));
      addLog('manual', 'Voice Override: Lampu Garasi (R4) dimatikan');
      speakFeedback('Lampu empat dimatikan');
      return;
    }

    // 5. MASTER CONTROLS
    if (
      textLower.includes('nyalakan semua') || 
      textLower.includes('hidupkan semua') ||
      textLower.includes('semua on') ||
      textLower.includes('all on')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => ({ ...r, isOn: true })));
      addLog('manual', 'Voice Override: Seluruh relay dinyalakan');
      speakFeedback('Semua lampu dinyalakan');
      return;
    }
    if (
      textLower.includes('matikan semua') || 
      textLower.includes('semua off') ||
      textLower.includes('all off')
    ) {
      setActiveMode('manual');
      setRelays(prev => prev.map(r => ({ ...r, isOn: false })));
      addLog('manual', 'Voice Override: Seluruh relay dimatikan');
      speakFeedback('Semua lampu dimatikan');
      return;
    }

    // 6. VARIASI CYCLE CONTROLS
    if (textLower.includes('variasi 1') || textLower.includes('variasi satu') || textLower.includes('variation 1')) {
      setActiveMode('variasi1');
      speakFeedback('Menyalakan variasi satu');
      return;
    }
    if (textLower.includes('variasi 2') || textLower.includes('variasi dua') || textLower.includes('variation 2')) {
      setActiveMode('variasi2');
      speakFeedback('Menyalakan variasi dua');
      return;
    }
    if (textLower.includes('stop variasi') || textLower.includes('stop variation') || textLower.includes('matikan variasi')) {
      handleStopVariasi();
      return;
    }

    // 7. DHT READING FEEDBACK COMMAND
    if (
      textLower.includes('dht') || 
      textLower.includes('baca dht') || 
      textLower.includes('cek suhu') ||
      textLower.includes('temperature') ||
      textLower.includes('kelembapan')
    ) {
      speakFeedback(`Suhu saat ini ${temperature.toFixed(1)} derajat Celsius, kelembapan ${humidity} persen.`);
      addLog('sensor', `Voice Request: Pelaporan DHT ➜ Suhu ${temperature.toFixed(1)}°C, Kelembanan ${humidity}%`);
      return;
    }

    // 8. STATUS REPORT COMMAND
    if (textLower.includes('status') || textLower.includes('cek status') || textLower.includes('status lampu')) {
      const activeCount = relays.filter(r => r.isOn).length;
      speakFeedback(`Status saat ini: ${activeCount} lampu sedang menyala.`);
      addLog('system', `Voice Request: Menampilkan status relay. (${activeCount} aktif)`);
      return;
    }

    // Command unrecognized feedback
    speakFeedback('Maaf, perintah suara tidak dikenali.');
    addLog('system', `Voice Warning: Perintah "${commandText}" tidak dipetakan ke fungsi.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-[#6D5EF5]/20 selection:text-[#6D5EF5]">
      {/* Premium Header Control Nav */}
      <header id="nav-header" className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6D5EF5]/10 flex items-center justify-center text-[#6D5EF5] shadow-sm">
              <Home className="w-55 h-5.5" />
            </div>
            <div>
              <h1 className="text-md sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                Smart Home Dashboard & Simulator
                <span className="text-[10px] bg-[#6D5EF5]/15 text-[#6D5EF5] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">ESP8266</span>
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">Gerbang kontrol Telegram Bot & Sensor Lingkungan</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Assistant sound outputs switch */}
            <button
              id="btn-toggle-assistant-voice"
              onClick={() => setVoiceSynthesizer(!voiceSynthesizer)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                voiceSynthesizer 
                  ? 'bg-[#6D5EF5]/10 border-[#6D5EF5] text-[#6D5EF5] hover:bg-[#6D5EF5]/15' 
                  : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
              }`}
              title="Aktifkan bantuan suara lisan asisten"
            >
              {voiceSynthesizer ? (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Voice Synthesizer: On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span className="hidden sm:inline">Voice Synthesizer: Off</span>
                </>
              )}
            </button>

            {/* Sim Ping counter */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold rounded-xl">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Ping: 14ms</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Info box */}
        <div className="bg-gradient-to-r from-indigo-50 to-[#6D5EF5]/10 p-4 border border-indigo-100/60 rounded-2xl flex items-start gap-3">
          <Info className="w-5 h-5 text-[#6D5EF5] shrink-0 mt-0.5" />
          <div className="text-xs text-indigo-950">
            <span className="font-bold block mb-0.5">Penjelasan Integrasi Perangkat Fungsional:</span>
            Aplikasi dasbor cerdas ini sepenuhnya sejalan dengan skrip <strong>ESP8266 NodeMCU</strong> pada tab pengaturan di bawah. Anda bisa menyimulasikan pergantian sakelar relay lampu, memindahkan parameter suhu/kelembapan DHT11, menggunakan perintah suara, dan menyalin langsung kode custom untuk diupload langsung ke alat fisik Anda!
          </div>
        </div>

        {/* Dashboard grid panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls section column */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Relays widgets */}
              <div className="md:col-span-2">
                <RelayControl
                  relays={relays}
                  activeMode={activeMode}
                  onToggleRelay={handleToggleRelay}
                  onSetAllRelays={handleSetAllRelays}
                  onActivateVariasi={handleActivateVariasi}
                  onStopVariasi={handleStopVariasi}
                />
              </div>

              {/* DHT Indicators widget */}
              <div className="md:col-span-1">
                <DhtSensor
                  temperature={temperature}
                  humidity={humidity}
                  onTempChange={handleTempChange}
                  onHumidityChange={handleHumidityChange}
                />
              </div>

              {/* Voice Recognitions widget */}
              <div className="md:col-span-1">
                <VoiceController
                  onVoiceCommand={handleVoiceCommand}
                  onAddLog={addLog}
                />
              </div>
            </div>
          </div>

          {/* Right section columns */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Real ESP layout mock */}
            <div className="flex-1">
              <EspBoard
                relays={relays}
                temperature={temperature}
                humidity={humidity}
                wifiConnected={wifiConnected}
                botStatus={botStatus}
                config={config}
              />
            </div>
          </div>
        </div>

        {/* Big terminal logs grid */}
        <div className="grid grid-cols-1 gap-6">
          <ActivityLogs 
            logs={logs} 
            onClearLogs={() => {
              setLogs([]);
              addLog('system', 'Terminal log aktivitas dibersihkan.');
            }} 
          />
        </div>

        {/* Interactive Companion Arduino IDE */}
        <div className="grid grid-cols-1 gap-6">
          <ArduinoCodeSnippet
            config={config}
            onChangeConfig={(newConfig) => {
              setConfig(newConfig);
              addLog('system', 'Konfigurasi perangkat keras diperbarui. Kode custom tergenerasi ulang.');
            }}
          />
        </div>

      </main>

      {/* Styled Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12 text-center text-xs text-slate-400 select-none">
        <p>© 2026 Simfoni Smart Home System. Semua hak dilindungi.</p>
        <p className="mt-1 text-[11px] font-mono text-slate-300">ESP8266 SDK • DHT11 • UniversalTelegramBot</p>
      </footer>
    </div>
  );
}
