
import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Settings, 
  Cpu, 
  Globe, 
  ShieldCheck, 
  Zap, 
  FileCode, 
  Download, 
  Layers, 
  Smartphone, 
  CloudLightning,
  Box,
  Monitor,
  Activity,
  // Fix: Added missing RefreshCcw import
  RefreshCcw
} from 'lucide-react';
import { geminiService } from '../services/gemini';

const KernelView: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([
    "[INIT] Kai OS Kernel ROG Ultra starting...",
    "[BOOT] Loading Hybrid Integration modules: Win11, Linux, Android, Azure",
    "[SUBSYSTEM] WSL2 environment: PEAK_SYNC_READY",
    "[SUBSYSTEM] Android Debug Bridge: CONNECTED",
    "[CLOUD] Azure Resource Manager connected via AI Bridge",
    "[READY] Z1 Extreme mode active. Overclock parameters stable."
  ]);
  const [command, setCommand] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isoGenerated, setIsoGenerated] = useState(false);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-20));
  };

  const handleCommand = async () => {
    if (!command.trim() || isProcessing) return;
    const cmd = command.toLowerCase();
    setCommand('');
    setIsProcessing(true);
    addLog(`USER_EXEC: ${cmd}`);

    try {
      const prompt = `Act as the Kai OS System Kernel ROG Edition. Technical implementation for: ${cmd}`;
      const response = await geminiService.chatWithThinking(prompt);
      addLog(`KERNEL_RESPONSE: ${response.text?.substring(0, 100)}...`);
      if (cmd.includes('build iso') || cmd.includes('export')) {
        generateISO();
      }
    } catch (e) {
      addLog("ERROR: Kernel failure during command execution.");
    } finally {
      setIsProcessing(false);
    }
  };

  const generateISO = () => {
    addLog("COMPILING: Gathering ROG Kernel definitions...");
    addLog("MODULE: Injecting Hybrid Firmware V2.4...");
    setTimeout(() => {
      setIsoGenerated(true);
      addLog("SUCCESS: KAI_OS_ULTRA_ROG.iso manifest generated.");
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col p-6 lg:p-10 gap-10 overflow-y-auto bg-black relative">
      {/* Background Skeleton Wireframe */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
        <div className="absolute top-10 right-10 w-96 h-96 border border-red-600 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 border border-blue-600 rounded-full blur-3xl"></div>
        <div className="w-full h-full rog-diagonal-bg"></div>
      </div>

      <div className="max-w-7xl mx-auto w-full space-y-10 relative z-10">
        <div className="grid lg:grid-cols-3 gap-10">
          
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-[#050505] border border-[#1a1a1a] p-8 space-y-10 shadow-2xl relative aura-border">
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-600 rotate-45 shadow-[0_0_15px_red]"></div>
              
              <h3 className="text-[11px] font-black text-white uppercase tracking-[0.4em] rog-font flex items-center gap-4">
                <Settings size={16} className="text-red-600 animate-spin-slow" />
                SYSTEM NODES
              </h3>
              
              <div className="space-y-4">
                <NodeItem icon={Monitor} label="Windows 11" status="OVERCLOCK_ACTIVE" color="text-red-600" />
                <NodeItem icon={Layers} label="Linux (WSL3)" status="NATIVE_KVM_LTS" color="text-red-600" />
                <NodeItem icon={Smartphone} label="Android Feed" status="SUBSYS_SYNC" color="text-red-600" />
                <NodeItem icon={CloudLightning} label="Azure Fabric" status="PEAK_CONNECT" color="text-red-600" />
              </div>

              <div className="pt-8 border-t border-[#1a1a1a]">
                <button 
                  onClick={generateISO}
                  disabled={isoGenerated}
                  className={`w-full py-5 text-xs font-black rog-font tracking-[0.3em] transition-all italic flex items-center justify-center gap-3 ${
                    isoGenerated 
                      ? 'bg-emerald-600/10 text-emerald-500 border border-emerald-500/30' 
                      : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_30px_rgba(255,0,0,0.4)]'
                  }`}
                >
                  {isoGenerated ? 'KERNEL DEPLOYED' : 'FLASH_FIRMWARE_ISO'}
                  {isoGenerated ? <ShieldCheck size={18} /> : <Download size={18} />}
                </button>
              </div>
            </div>

            <div className="bg-[#050505] border border-[#1a1a1a] p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-600/10 border border-red-600/30">
                    <Cpu className="text-red-600" size={28} />
                  </div>
                  <div>
                    <div className="text-[9px] font-black text-gray-600 rog-font uppercase tracking-widest">Z1 Extreme Output</div>
                    <div className="text-2xl font-black text-white rog-font italic">12.4 TFLOPS</div>
                  </div>
                </div>
                <Activity size={20} className="text-red-600 animate-pulse" />
              </div>
              <div className="w-full h-1.5 bg-[#1a1a1a] overflow-hidden">
                <div className="h-full bg-red-600 w-3/4 shadow-[0_0_15px_red] relative">
                   <div className="absolute inset-0 bg-white/20 animate-[scanline_1s_infinite]"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col h-[650px] bg-black border border-[#1a1a1a] shadow-3xl overflow-hidden aura-border">
            <div className="bg-[#050505] px-8 py-4 border-b border-[#1a1a1a] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-red-600 shadow-[0_0_10px_red]"></div>
                <span className="text-[11px] font-black text-white rog-font tracking-[0.2em] uppercase italic">KAI_OS_TERMINAL_PEAK</span>
              </div>
              <Terminal size={16} className="text-red-600" />
            </div>
            
            <div className="flex-1 p-10 font-mono text-[11px] overflow-y-auto space-y-3 text-gray-500 selection:bg-red-600 selection:text-white">
              {logs.map((log, i) => (
                <div key={i} className={log.includes('USER_EXEC') ? 'text-white font-black border-l-4 border-red-600 pl-4 py-1 bg-red-600/5' : ''}>
                  <span className="text-red-600 mr-2 opacity-70">>></span>
                  {log}
                </div>
              ))}
              {isProcessing && (
                <div className="flex items-center gap-4 text-red-600 font-black rog-font animate-pulse">
                  <RefreshCcw size={14} className="animate-spin" />
                  <span>[NEURAL_ENGINE_COMPUTING]</span> Synchronizing kernel drivers...
                </div>
              )}
            </div>

            <div className="p-8 bg-[#030303] border-t border-[#1a1a1a] flex items-center gap-6">
              <span className="text-red-600 font-black rog-font text-lg">❯</span>
              <input 
                type="text"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCommand()}
                placeholder="SYSTEM_CMD_INJECTOR..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-white font-mono text-base placeholder:text-gray-800"
              />
              <Zap size={22} className="text-red-600 cursor-pointer hover:scale-125 transition-transform" onClick={handleCommand} />
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .animate-spin-slow { animation: spin 10s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

const NodeItem = ({ icon: Icon, label, status, color }: any) => (
  <div className="flex items-center justify-between p-5 border border-transparent hover:border-red-600/40 hover:bg-red-600/5 transition-all cursor-pointer relative group">
    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
    <div className="flex items-center gap-4">
      <div className={`p-2 bg-[#111] border border-[#222] ${color}`}>
        <Icon size={20} />
      </div>
      <span className="text-[12px] font-black text-gray-200 rog-font tracking-[0.2em]">{label}</span>
    </div>
    <span className="text-[9px] font-black text-gray-600 bg-black px-4 py-1.5 border border-[#1a1a1a] group-hover:border-red-600 group-hover:text-red-500 rog-font uppercase transition-all">
      {status}
    </span>
  </div>
);

export default KernelView;
