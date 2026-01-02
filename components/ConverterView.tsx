import React, { useState } from 'react';
import { Code2, ArrowRightLeft, UploadCloud, Zap, Download, Copy, RefreshCcw, FileType, CheckCircle } from 'lucide-react';
import { geminiService } from '../services/gemini';

const ConverterView: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [target, setTarget] = useState('Python');
  const [sourceType, setSourceType] = useState('Auto-Detect');
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleConvert = async () => {
    if (!input.trim() || isProcessing) return;
    setIsProcessing(true);
    try {
      const result = await geminiService.convertContent(input, target, sourceType);
      setOutput(result || 'Conversion failed.');
    } catch (e) {
      console.error(e);
      setOutput('Error: Logic synchronization failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setInput(text);
      setSourceType(file.name.split('.').pop()?.toUpperCase() || 'Binary');
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const targets = ['Python', 'C++', 'Java', 'JSON', 'YAML', 'C#', 'Bash', 'Rust', 'Go', 'Binary Hex'];

  return (
    <div className="h-full flex flex-col p-6 lg:p-10 gap-8 overflow-y-auto bg-black relative">
      <div className="max-w-7xl mx-auto w-full space-y-8 relative z-10">
        <header className="flex items-center justify-between border-b border-red-900/40 pb-6">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-red-600 shadow-[0_0_30px_rgba(255,0,0,0.5)] transform -skew-x-12">
              <Code2 className="text-white transform skew-x-12" size={36} />
            </div>
            <div>
              <h2 className="text-4xl font-black rog-font italic tracking-tighter">LOGIC FORGE</h2>
              <div className="flex items-center gap-3">
                <span className="w-8 h-[2px] bg-red-600"></span>
                <p className="text-red-500 text-[10px] font-black uppercase tracking-[0.4em] rog-font">Transmutation System v1.4</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={() => {setInput(''); setOutput('');}} className="p-3 bg-[#111] border border-[#222] text-gray-400 hover:text-red-600 transition-all hover:shadow-[0_0_10px_rgba(255,0,0,0.2)]">
               <RefreshCcw size={20} />
             </button>
          </div>
        </header>

        <div className="grid lg:grid-cols-2 gap-2 p-1 bg-[#1a1a1a]">
          {/* Input Panel */}
          <div className={`bg-[#050505] border border-[#222] p-8 flex flex-col space-y-6 transition-all ${dragActive ? 'border-red-600 ring-2 ring-red-600/20' : ''}`} onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}>
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                 <div className="w-2 h-2 bg-red-600 shadow-[0_0_5px_red]"></div>
                 <span className="text-[11px] font-black text-gray-400 rog-font tracking-widest uppercase italic">Neural Input Feed</span>
               </div>
               <div className="relative cursor-pointer group">
                  <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <div className="flex items-center gap-3 text-[10px] font-black text-white hover:text-red-400 transition-all bg-red-600 px-4 py-2 rog-font italic shadow-[0_0_15px_rgba(255,0,0,0.3)]">
                    <UploadCloud size={14} /> INJECT OBJECT
                  </div>
               </div>
            </div>
            
            <div className="relative flex-1 group">
               <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full min-h-[400px] bg-[#020202] border border-[#1a1a1a] p-8 text-sm font-mono text-gray-400 focus:border-red-600 outline-none transition-all resize-none selection:bg-red-600"
                placeholder="Paste code, JSON, or drag-and-drop file here..."
               />
               {dragActive && (
                 <div className="absolute inset-0 bg-red-600/10 backdrop-blur-[2px] border-2 border-red-600 border-dashed flex flex-col items-center justify-center pointer-events-none">
                    <FileType size={48} className="text-red-600 animate-bounce mb-2" />
                    <span className="text-sm font-black rog-font text-red-600 tracking-widest">RELEASE TO INJECT</span>
                 </div>
               )}
            </div>

            <div className="flex gap-4">
               <div className="flex-1 flex items-center bg-[#0d0d0d] border border-[#222]">
                  <span className="px-3 text-[9px] font-black text-gray-600 rog-font">SRC:</span>
                  <select 
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value)}
                    className="flex-1 bg-transparent p-4 text-xs font-bold text-red-500 rog-font outline-none cursor-pointer appearance-none"
                  >
                    <option>Auto-Detect</option>
                    <option>Python</option>
                    <option>JSON</option>
                    <option>Binary/Hex</option>
                    <option>C++</option>
                  </select>
               </div>
               <button
                onClick={handleConvert}
                disabled={isProcessing || !input.trim()}
                className="px-10 bg-red-600 hover:bg-red-500 disabled:bg-[#1a1a1a] disabled:text-gray-700 text-white font-black rog-font tracking-widest text-sm py-4 transition-all flex items-center justify-center gap-3 shadow-[0_0_25px_rgba(255,0,0,0.3)] italic"
              >
                {isProcessing ? <RefreshCcw size={18} className="animate-spin" /> : <Zap size={18} />}
                FORGE
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="bg-[#050505] border border-[#222] p-8 flex flex-col space-y-6">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                 <div className="w-2 h-2 bg-red-600 shadow-[0_0_5px_red]"></div>
                 <span className="text-[11px] font-black text-gray-400 rog-font tracking-widest uppercase italic">Synthesized Object</span>
               </div>
               <div className="flex gap-3">
                  <button onClick={() => {navigator.clipboard.writeText(output);}} className="flex items-center gap-2 p-2 px-4 bg-[#111] border border-[#222] text-[9px] font-bold text-gray-400 hover:text-white transition-all rog-font">
                    <Copy size={12} /> COPY_BUFFER
                  </button>
               </div>
            </div>

            <div className="flex-1 min-h-[400px] bg-[#020202] border border-[#1a1a1a] p-0 relative overflow-hidden">
               <textarea
                  readOnly
                  value={output}
                  className="w-full h-full bg-transparent p-8 text-sm font-mono text-red-500/90 outline-none resize-none leading-relaxed"
                  placeholder="Logic manifestation pending..."
               />
               {isProcessing && (
                 <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center">
                    <div className="text-center space-y-4">
                       <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                       <div className="text-[10px] font-black rog-font animate-pulse tracking-[0.5em] text-red-600">DECODING VECTORS</div>
                    </div>
                 </div>
               )}
               {!isProcessing && output && (
                 <div className="absolute bottom-4 right-4 animate-bounce">
                    <CheckCircle size={20} className="text-emerald-500" />
                 </div>
               )}
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="flex items-center bg-[#0d0d0d] border border-[#222]">
                  <span className="px-3 text-[9px] font-black text-gray-600 rog-font">TARGET:</span>
                  <select 
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="flex-1 bg-transparent p-4 text-xs font-bold text-white rog-font outline-none cursor-pointer appearance-none"
                  >
                    {targets.map(t => <option key={t} value={t} className="bg-black">{t}</option>)}
                  </select>
               </div>
               <button 
                onClick={() => {/* Download */}}
                className="bg-[#111] border border-[#222] hover:border-red-600/50 text-gray-500 hover:text-white transition-all flex items-center justify-center gap-3 rog-font text-[10px] font-black italic uppercase"
               >
                 <Download size={16} /> EXPORT_BINARY
               </button>
            </div>
          </div>
        </div>

        <footer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
           <StatusBit label="Engine State" value="Z1 EXTREME" color="text-red-600" glow />
           <StatusBit label="Core Clock" value="5.1 GHz" color="text-white" />
           <StatusBit label="Logic Buffer" value="128MB HYPER" color="text-gray-400" />
           <StatusBit label="Neural Sync" value="PEAK_99%" color="text-emerald-500" glow />
        </footer>
      </div>
    </div>
  );
};

const StatusBit = ({ label, value, color, glow }: any) => (
  <div className={`bg-[#080808] border border-[#1a1a1a] p-5 flex flex-col gap-1 transition-all hover:bg-[#0c0c0c] ${glow ? 'hover:border-red-600/30' : ''}`}>
    <span className="text-[8px] font-black text-gray-600 rog-font uppercase tracking-[0.3em]">{label}</span>
    <span className={`text-sm font-black rog-font italic ${color} ${glow ? 'shadow-[0_0_10px_rgba(255,0,0,0.1)]' : ''}`}>{value}</span>
  </div>
);

export default ConverterView;