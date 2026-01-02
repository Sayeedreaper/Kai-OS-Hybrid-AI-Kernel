import React, { useState, useEffect, useCallback } from 'react';
import { 
  MessageSquare, 
  Mic, 
  Cpu, 
  Video, 
  Image as ImageIcon, 
  Menu,
  X,
  Settings,
  Briefcase,
  Terminal,
  Cloud,
  Box,
  Monitor,
  Code2,
  Zap,
  Power,
  UploadCloud,
  Layers,
  Activity
} from 'lucide-react';
import ChatView from './components/ChatView';
import LiveView from './components/LiveView';
import CreationView from './components/CreationView';
import AnalysisView from './components/AnalysisView';
import BusinessView from './components/BusinessView';
import VideoGenView from './components/VideoGenView';
import KernelView from './components/KernelView';
import ConverterView from './components/ConverterView';
import { AppView } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('kernel');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const checkApiKey = async () => {
      // @ts-ignore
      if (window.aistudio?.hasSelectedApiKey) {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      } else {
        setHasApiKey(true);
      }
    };
    checkApiKey();
  }, []);

  const handleOpenKey = async () => {
    // @ts-ignore
    if (window.aistudio?.openSelectKey) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const navItems = [
    { id: 'kernel', label: 'SYSTEM KERNEL', icon: Cpu, color: 'text-red-600' },
    { id: 'converter', label: 'LOGIC FORGE', icon: Code2, color: 'text-red-500' },
    { id: 'chat', label: 'NEURAL CHAT', icon: MessageSquare, color: 'text-red-400' },
    { id: 'live', label: 'AURA LINK', icon: Mic, color: 'text-red-400' },
    { id: 'creation', label: 'SYNTH PIXELS', icon: ImageIcon, color: 'text-red-400' },
    { id: 'video', label: 'CINEMA ENGINE', icon: Video, color: 'text-red-400' },
    { id: 'business', label: 'POLYMATH HUB', icon: Briefcase, color: 'text-red-400' },
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      // Logic for handling dropped files - automatically move to converter or analysis
      const file = files[0];
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        setActiveView('analysis');
      } else {
        setActiveView('converter');
      }
      // Future: Pass file data to views via global state or context
      console.log("File dropped into Kai Kernel:", file.name);
    }
  };

  return (
    <div className="flex h-screen bg-black overflow-hidden text-white selection:bg-red-600/60">
      {/* ROG Side Navigation */}
      <aside 
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } transition-all duration-500 ease-in-out bg-[#050505] border-r border-[#1a1a1a] flex flex-col z-20 shadow-[8px_0_30px_rgba(0,0,0,1)] relative`}
      >
        {/* RGB Sidebar Accent */}
        <div className="absolute top-0 right-0 bottom-0 w-[1px] aura-border opacity-50"></div>

        <div className="p-6 flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-600 flex items-center justify-center shadow-[0_0_20px_rgba(255,0,0,0.5)] transform rotate-45">
                <Power className="w-6 h-6 text-white animate-pulse transform -rotate-45" />
              </div>
              <span className="font-black text-2xl tracking-tighter rog-font italic">
                KAI <span className="text-red-600">OS</span>
              </span>
            </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-[#111] rounded-sm transition-all border border-transparent hover:border-red-600/50 ml-auto"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-3 mt-10 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as AppView)}
              className={`w-full flex items-center gap-4 p-4 transition-all duration-300 group relative ${
                activeView === item.id 
                  ? 'bg-red-600 text-white shadow-[inset_0_0_15px_rgba(0,0,0,0.4)]' 
                  : 'text-gray-500 hover:bg-[#0c0c0c] hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeView === item.id ? 'text-white' : item.color} group-hover:scale-110 transition-transform`} />
              {sidebarOpen && <span className="font-bold text-[10px] tracking-[0.2em] rog-font">{item.label}</span>}
              {activeView === item.id && (
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-white shadow-[0_0_15px_white]"></div>
              )}
            </button>
          ))}
        </nav>

        {/* Drag & Drop Neural Feed Area */}
        {sidebarOpen && (
          <div className="p-3 mb-2 px-4">
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                isDragging ? 'border-red-600 bg-red-600/10 shadow-[0_0_20px_rgba(255,0,0,0.2)]' : 'border-[#1a1a1a] bg-[#080808] hover:border-red-600/30'
              }`}
            >
              <UploadCloud size={24} className={isDragging ? 'text-red-600 animate-bounce' : 'text-gray-600'} />
              <div className="text-[8px] font-black rog-font text-center tracking-widest text-gray-500">NEURAL FEED DRAG/DROP</div>
            </div>
          </div>
        )}

        <div className="p-4 border-t border-[#1a1a1a] bg-[#020202]">
          {!hasApiKey ? (
            <button 
              onClick={handleOpenKey}
              className="w-full py-4 bg-red-600 hover:bg-red-500 text-xs font-black transition-all rog-font tracking-tighter shadow-[0_0_25px_rgba(255,0,0,0.3)] flex items-center justify-center gap-2"
            >
              <Activity size={16} />
              {sidebarOpen ? 'OVERCLOCK ENGINE' : <Settings size={18} className="mx-auto" />}
            </button>
          ) : (
            <div className="flex items-center gap-3 px-2 py-1">
              <div className="relative">
                <div className="w-3 h-3 bg-red-600 animate-ping absolute inset-0" />
                <div className="w-3 h-3 bg-red-600 relative" />
              </div>
              {sidebarOpen && (
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-red-600 uppercase tracking-widest rog-font">Z1 EXTREME ACTIVE</span>
                  <span className="text-[10px] text-gray-400 font-mono font-bold">STABLE_32GB_LPDDR5X</span>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* ROG Main Surface */}
      <main className="flex-1 relative flex flex-col bg-[#020202]">
        <header className="h-16 border-b border-[#1a1a1a] bg-[#050505] flex items-center justify-between px-8 z-10 relative">
          {/* Top RGB bar accent */}
          <div className="absolute top-0 left-0 right-0 h-[1px] aura-border opacity-30"></div>
          
          <div className="flex items-center gap-4">
            <h2 className="text-[10px] font-black text-white flex items-center gap-3 rog-font tracking-[0.3em]">
              <Zap size={14} className="text-red-600" />
              {navItems.find(i => i.id === activeView)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-3 px-4 py-1.5 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-red-600/30 transition-colors">
                <Cloud size={14} className="text-red-600" />
                <span className="text-[9px] font-bold text-gray-500 rog-font">AZURE_FABRIC</span>
             </div>
             <div className="flex items-center gap-3 px-4 py-1.5 bg-[#0a0a0a] border border-[#1a1a1a] hover:border-red-600/30 transition-colors">
                <Layers size={14} className="text-red-600" />
                <span className="text-[9px] font-bold text-gray-500 rog-font">HYBRID_KERNEL</span>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,0,0,0.02),_transparent)] pointer-events-none"></div>
          {activeView === 'chat' && <ChatView />}
          {activeView === 'live' && <LiveView />}
          {activeView === 'creation' && <CreationView />}
          {activeView === 'analysis' && <AnalysisView />}
          {activeView === 'business' && <BusinessView />}
          {activeView === 'video' && <VideoGenView />}
          {activeView === 'kernel' && <KernelView />}
          {activeView === 'converter' && <ConverterView />}
        </div>
      </main>
    </div>
  );
};

export default App;