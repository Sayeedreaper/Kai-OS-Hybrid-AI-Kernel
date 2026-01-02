
import React, { useState } from 'react';
import { Briefcase, FileText, Zap, Lightbulb, PenTool, CheckCircle2, Sparkles } from 'lucide-react';
import { geminiService } from '../services/gemini';

const BusinessView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cv' | 'essay' | 'ideas'>('cv');
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim() || isLoading) return;
    setIsLoading(true);
    try {
      let prompt = '';
      if (activeTab === 'cv') {
        prompt = `Generate a high-end professional curriculum vitae or business presentation outline based on these details: ${input}. Make it polished, modern, and high-impact.`;
      } else if (activeTab === 'essay') {
        prompt = `Build a profound, multi-layered essay summarized into one very powerful near-single sentence about: ${input}. Focus on polymathic depth.`;
      } else if (activeTab === 'ideas') {
        prompt = `Propose 3 innovative, professional business ideas we need in the world right now that solve significant problems, related to: ${input}.`;
      }

      const res = await geminiService.chatWithThinking(prompt);
      setResult(res.text || "");
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'cv', label: 'Auto CV/Preso', icon: Briefcase, color: 'text-cyan-400' },
    { id: 'essay', label: 'Micro Essays', icon: PenTool, color: 'text-purple-400' },
    { id: 'ideas', label: 'Idea Forge', icon: Lightbulb, color: 'text-amber-400' },
  ];

  return (
    <div className="h-full flex flex-col p-8 items-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black overflow-y-auto">
      <div className="max-w-4xl w-full space-y-12">
        <header className="text-center space-y-2">
          <h2 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-amber-500">
            Polymath Business Studio
          </h2>
          <p className="text-slate-400">Advanced professional synthesis for the global stage.</p>
        </header>

        <div className="flex justify-center gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl border transition-all ${
                activeTab === tab.id 
                  ? 'bg-slate-800 border-slate-600 shadow-xl ring-2 ring-slate-700/50' 
                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              <tab.icon size={20} className={activeTab === tab.id ? tab.color : 'text-slate-600'} />
              <span className="font-bold text-sm">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 space-y-6 shadow-2xl">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Zap size={18} className="text-cyan-400" /> Input Parameters
            </h3>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-6 text-slate-200 focus:ring-2 focus:ring-cyan-500 outline-none h-48 resize-none text-sm leading-relaxed"
              placeholder={
                activeTab === 'cv' ? "List your experience, skills, and the target role..." : 
                activeTab === 'essay' ? "What theme or subject should the essay address?" : 
                "What industries or problems are you interested in?"
              }
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !input.trim()}
              className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 disabled:from-slate-800 disabled:to-slate-900 text-white rounded-2xl font-bold shadow-2xl shadow-cyan-900/20 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Sparkles size={18} />}
              Generate Synthesis
            </button>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 space-y-6 shadow-2xl min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-400" /> Result
              </h3>
              {result && (
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(result);
                    alert("Copied to clipboard!");
                  }}
                  className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white"
                >
                  Copy Content
                </button>
              )}
            </div>
            
            <div className="flex-1 bg-slate-950/50 rounded-2xl p-6 border border-slate-800/50 overflow-y-auto">
              {isLoading ? (
                <div className="space-y-4">
                  <div className="h-2 bg-slate-800 rounded w-full animate-pulse"></div>
                  <div className="h-2 bg-slate-800 rounded w-5/6 animate-pulse"></div>
                  <div className="h-2 bg-slate-800 rounded w-full animate-pulse"></div>
                </div>
              ) : result ? (
                <div className={`prose prose-invert prose-sm ${activeTab === 'essay' ? 'text-xl font-serif italic text-center py-10 leading-relaxed' : ''}`}>
                  {result}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-600 text-sm italic text-center px-4">
                  Synthesis results will appear here after you provide the seed parameters.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessView;
