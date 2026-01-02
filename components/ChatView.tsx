
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Brain, Search, ExternalLink, Volume2, Globe, Cpu } from 'lucide-react';
import { geminiService } from '../services/gemini';
import { Message } from '../types';

const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: 'Kai OS Kernel v1.0 operational. Neural communication bridge established. How shall we orchestrate your hybrid infrastructure today?',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await geminiService.chatWithThinking(input, history);
      
      const grounding = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const urls = grounding
        .filter((chunk: any) => chunk.web)
        .map((chunk: any) => ({ uri: chunk.web.uri, title: chunk.web.title }));

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || "Kernel exception: Synthesis failed.",
        timestamp: Date.now(),
        groundingUrls: urls.length > 0 ? urls : undefined
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: 'err', role: 'model', text: 'Kernel panic: An error occurred during synthesis.', timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const playTTS = async (text: string) => {
    try {
      const base64Audio = await geminiService.textToSpeech(text);
      if (base64Audio) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const binaryString = atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const dataInt16 = new Int16Array(bytes.buffer);
        const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) {
          channelData[i] = dataInt16[i] / 32768.0;
        }

        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start();
      }
    } catch (e) {
      console.error("TTS failed", e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/40 backdrop-blur-sm">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        {messages.map((m) => (
          <div 
            key={m.id} 
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} group`}
          >
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-2xl ${
              m.role === 'user' 
                ? 'bg-indigo-600/90 text-white rounded-tr-none' 
                : 'bg-slate-900/90 text-slate-100 border border-slate-800/50 rounded-tl-none'
            }`}>
              {m.role === 'model' && (
                <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-widest text-indigo-400">
                  <Cpu size={12} />
                  Kai OS Intelligence
                </div>
              )}
              
              <div className="prose prose-invert prose-sm whitespace-pre-wrap leading-relaxed">
                {m.text}
              </div>

              {m.groundingUrls && (
                <div className="mt-4 pt-3 border-t border-slate-800/50 space-y-2">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">External Telemetry</p>
                  <div className="flex flex-wrap gap-2">
                    {m.groundingUrls.map((link, idx) => (
                      <a 
                        key={idx}
                        href={link.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 bg-slate-800/50 px-2 py-1 rounded border border-slate-700 transition-colors"
                      >
                        <Globe size={10} />
                        {link.title || 'Telemetry'}
                        <ExternalLink size={10} />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-2 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                {m.role === 'model' && (
                  <button 
                    onClick={() => playTTS(m.text)}
                    className="p-1 hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Audio Bridge"
                  >
                    <Volume2 size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-900/90 border border-slate-800/50 rounded-2xl p-4 flex items-center gap-4">
               <div className="flex gap-1">
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                 <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
               </div>
               <span className="text-xs font-mono text-slate-400 uppercase tracking-tighter">Kernel Synthesis...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-slate-950/60 border-t border-slate-900 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500"></div>
          <div className="relative flex items-center gap-3 bg-slate-900 border border-slate-800 p-2 rounded-2xl shadow-2xl">
            <div className="p-2 text-slate-500">
              <Brain size={20} className="text-indigo-500/50" />
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Inject command to Kai OS Kernel..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-slate-100 resize-none max-h-32 min-h-[44px] py-2 font-mono text-sm"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-900/20"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
        <p className="text-center text-[10px] text-slate-600 mt-3 font-medium uppercase tracking-widest font-mono">
          Kai Kernel Architecture • V1.04.LTS
        </p>
      </div>
    </div>
  );
};

export default ChatView;
