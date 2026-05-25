import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, HelpCircle, Send, Play } from 'lucide-react';

interface VoiceControllerProps {
  onVoiceCommand: (commandText: string) => void;
  onAddLog: (category: 'voice' | 'system', message: string) => void;
}

export const VoiceController: React.FC<VoiceControllerProps> = ({
  onVoiceCommand,
  onAddLog,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [simText, setSimText] = useState('');
  const [showTips, setShowTips] = useState(false);

  const recognitionRef = useRef<any>(null);

  // Suggested commands in Indonesian and English
  const commandTips = [
    { text: 'Nyalakan Lampu 1', info: 'Mengaktifkan Relay 1' },
    { text: 'Matikan Lampu 2', info: 'Mematikan Relay 2' },
    { text: 'Nyalakan Semua', info: 'Mengaktifkan seluruh relay' },
    { text: 'Matikan Semua', info: 'Mematikan seluruh relay' },
    { text: 'Variasi Satu', info: 'Menyalakan mode siklus otomatis' },
    { text: 'Stop Variasi', info: 'Menghentikan mode animasi otomatis' },
    { text: 'Baca DHT', info: 'Mendapatkan info suhu ruangan' },
    { text: 'Status Lampu', info: 'Cek kondisi aktif seluruh relay' },
  ];

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'id-ID';

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('');
      setInterimTranscript('');
      onAddLog('system', 'Voice Recognition: Mulai mendengarkan suara...');
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event);
      setIsListening(false);
      onAddLog('system', `Pemberitahuan suara: Tidak dapat mendengar (${event.error})`);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      setInterimTranscript(interim);
      if (final) {
        setTranscript(final);
        onVoiceCommand(final);
      }
    };

    recognitionRef.current = recognition;
  }, []);

  const toggleListening = () => {
    if (!isSupported) return;

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const handleSimulatedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simText.trim()) return;
    onVoiceCommand(simText.trim());
    setSimText('');
  };

  const executeSimulatedPreset = (txt: string) => {
    onVoiceCommand(txt);
  };

  return (
    <div id="voice-control-panel" className="bg-[#6D5EF5] text-white rounded-2xl p-6 shadow-lg shadow-[#6D5EF5]/20 flex flex-col h-full justify-between transition-all duration-300">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs uppercase tracking-widest text-white/80 font-bold">VOICE CONTROLLER</h3>
            <p className="text-[11px] text-white/70 font-medium">Speak or simulate modern voice automation</p>
          </div>
          <button
            id="btn-toggle-tips"
            onClick={() => setShowTips(!showTips)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Daftar Perintah"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Browser compatibility helper tag */}
        {!isSupported && (
          <div className="mb-4 p-3 bg-white/10 border border-white/15 text-white text-[11px] rounded-xl">
            <p className="font-bold">Device Speech API not supported</p>
            <p className="mt-0.5 opacity-85">Type commands manually below to simulate voice activation.</p>
          </div>
        )}

        {/* Interactive soundwave display */}
        {isListening ? (
          <div className="flex flex-col items-center justify-center py-5 bg-white/10 rounded-2xl border border-white/10 mb-4 transition-all">
            <p className="text-white text-[10px] font-bold uppercase tracking-widest mb-3 animate-pulse">LISTENING TO VOICE...</p>
            <div className="flex items-end justify-center gap-1.5 h-10 mb-3">
              <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.1s] h-3" />
              <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.3s] h-8" />
              <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.2s] h-5" />
              <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.4s] h-9" />
              <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.1s] h-4" />
              <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.3s] h-7" />
              <span className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite_0.5s] h-2" />
            </div>
            <p className="text-white/90 font-medium italic text-xs text-center px-4 max-w-xs truncate">
              {interimTranscript || transcript || '"Katakan sesuatu..."'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-5 bg-white/5 rounded-2xl border border-white/5 mb-4">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-2.5 text-white/60">
              <MicOff className="w-5 h-5" />
            </div>
            <p className="text-[11px] text-white/70 font-semibold text-center">Microphone Offline</p>
          </div>
        )}

        {/* Command Tips Drawer */}
        {showTips && (
          <div className="mb-4 bg-white/10 border border-white/5 rounded-xl p-3 transition-all duration-350">
            <h4 className="text-[10px] font-bold text-white uppercase tracking-widest mb-2 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              VOICE COMMANDS PRESETS:
            </h4>
            <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto pr-1">
              {commandTips.map((tip, i) => (
                <button
                  key={i}
                  onClick={() => executeSimulatedPreset(tip.text)}
                  className="flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 text-left transition-all cursor-pointer group"
                >
                  <div>
                    <span className="text-xs font-bold text-white block">{tip.text}</span>
                    <span className="text-[9px] text-white/60 block mt-0.5">{tip.info}</span>
                  </div>
                  <Play className="w-2.5 h-2.5 text-white/30 group-hover:text-white transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
        {/* Toggle Listening button */}
        {isSupported && (
          <button
            id="btn-voice-trigger"
            onClick={toggleListening}
            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                : 'bg-white text-[#6D5EF5] hover:bg-white/90 active:scale-98'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-3.5 h-3.5" />
                Stop Listening
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                Start Voice Control
              </>
            )}
          </button>
        )}

        {/* Simulated command input */}
        <form onSubmit={handleSimulatedSubmit} id="voice-simulator-form" className="flex gap-2">
          <input
            id="input-sim-voice"
            type="text"
            value={simText}
            onChange={(e) => setSimText(e.target.value)}
            placeholder='Simulate Voice Input, e.g. "lampu 1 on"'
            className="flex-1 bg-white/10 border border-white/10 placeholder-white/50 text-xs rounded-xl px-3.5 py-2.2 focus:outline-none focus:border-white focus:bg-white/20 text-white transition-colors"
          />
          <button
            id="btn-sim-voice-submit"
            type="submit"
            className="px-3.5 py-2.2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all cursor-pointer"
            title="Kirim Simulasi Suara"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
