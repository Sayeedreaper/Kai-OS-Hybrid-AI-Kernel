
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Mic, MicOff, Volume2, Radio, Activity } from 'lucide-react';

const LiveView: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [status, setStatus] = useState<'Idle' | 'Connecting' | 'Live'>('Idle');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = async () => {
    setStatus('Connecting');
    try {
      // Use API key directly from environment
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const inCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('Live');
            setIsActive(true);
            const source = inCtx.createMediaStreamSource(stream);
            const scriptProcessor = inCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              // CRITICAL: Ensure sendRealtimeInput is called after session promise resolves
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inCtx.destination);
          },
          onmessage: async (message: any) => {
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              const buf = await decodeAudioData(decode(audioData), outCtx, 24000, 1);
              const src = outCtx.createBufferSource();
              src.buffer = buf;
              src.connect(outCtx.destination);
              // Gapless playback using nextStartTime cursor
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              src.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buf.duration;
              sourcesRef.current.add(src);
              src.onended = () => sourcesRef.current.delete(src);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.outputTranscription) {
              const t = message.serverContent.outputTranscription.text;
              setTranscription(prev => [...prev.slice(-4), `Model: ${t}`]);
            }
            if (message.serverContent?.inputTranscription) {
              const t = message.serverContent.inputTranscription.text;
              setTranscription(prev => [...prev.slice(-4), `You: ${t}`]);
            }
          },
          onerror: (e) => console.error("Live API Error", e),
          onclose: () => {
            setIsActive(false);
            setStatus('Idle');
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: 'You are OmniPath, a super-intelligent companion. Speak naturally and concisely.',
          outputAudioTranscription: {},
          inputAudioTranscription: {}
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setStatus('Idle');
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    setIsActive(false);
    setStatus('Idle');
    setTranscription([]);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center bg-slate-900/20 p-8">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl relative overflow-hidden">
        {/* Glow Effect */}
        <div className={`absolute -top-24 -left-24 w-64 h-64 rounded-full blur-[100px] transition-all duration-1000 ${isActive ? 'bg-emerald-500/20' : 'bg-slate-700/10'}`}></div>
        <div className={`absolute -bottom-24 -right-24 w-64 h-64 rounded-full blur-[100px] transition-all duration-1000 ${isActive ? 'bg-blue-500/20' : 'bg-slate-700/10'}`}></div>

        <div className="relative z-10 flex flex-col items-center gap-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
              OmniPath Live Voice
            </h3>
            <p className="text-slate-400 text-sm mt-1 uppercase tracking-widest font-mono">
              Status: {status}
            </p>
          </div>

          <div className="flex items-center gap-4 py-8">
            <div className={`w-32 h-32 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
              isActive 
                ? 'border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)] animate-pulse' 
                : 'border-slate-700'
            }`}>
              <button
                onClick={isActive ? stopSession : startSession}
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                  isActive 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {isActive ? <MicOff size={40} /> : <Mic size={40} />}
              </button>
            </div>
          </div>

          <div className="w-full space-y-3 min-h-[160px] bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
            {transcription.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm italic">
                <Radio className="mb-2 opacity-30" size={24} />
                Click the microphone to start conversation...
              </div>
            ) : (
              transcription.map((t, i) => (
                <div key={i} className={`text-sm ${t.startsWith('You') ? 'text-slate-400' : 'text-blue-400 font-medium'}`}>
                  {t}
                </div>
              ))
            )}
            {isActive && (
              <div className="flex justify-center pt-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1 bg-emerald-500 rounded-full animate-[bounce_1s_infinite]" 
                      style={{ height: `${Math.random() * 20 + 5}px`, animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30 text-center">
              <Activity size={20} className="mx-auto text-blue-400 mb-1" />
              <div className="text-[10px] uppercase font-bold text-slate-500">Latency</div>
              <div className="text-sm font-mono">~180ms</div>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30 text-center">
              <Volume2 size={20} className="mx-auto text-emerald-400 mb-1" />
              <div className="text-[10px] uppercase font-bold text-slate-500">Audio</div>
              <div className="text-sm font-mono">24kHz PCM</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveView;
