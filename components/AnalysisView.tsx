
import React, { useState } from 'react';
import { BrainCircuit, Upload, FileVideo, FileSearch, Sparkles, AlertCircle } from 'lucide-react';
import { geminiService } from '../services/gemini';

const AnalysisView: React.FC = () => {
  const [prompt, setPrompt] = useState('Analyze this media for key insights, patterns, and technical details.');
  const [media, setMedia] = useState<{data: string, type: string, isVideo: boolean} | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setMedia({ data: base64, type: file.type, isVideo });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!media || isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      const response = await geminiService.analyzeMedia(prompt, [{ data: media.data, mimeType: media.type }], media.isVideo);
      setAnalysisResult(response.text || "Synthesis returned empty.");
    } catch (e) {
      console.error(e);
      setAnalysisResult("An error occurred during multi-modal analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-8 space-y-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-8">
        <header className="flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20">
            <BrainCircuit className="text-amber-500" size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Intelligence Suite</h2>
            <p className="text-slate-400 text-sm">Deep analysis of complex media using Gemini 3.0 Pro.</p>
          </div>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Upload and Config */}
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Target Media</label>
                <div className="relative border-2 border-dashed border-slate-700 rounded-2xl p-8 hover:border-amber-500 transition-all cursor-pointer group bg-slate-800/20">
                  <input 
                    type="file" 
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                    onChange={handleFileUpload} 
                    accept="image/*,video/*"
                  />
                  {media ? (
                    <div className="space-y-3 text-center">
                      {media.isVideo ? (
                        <FileVideo size={48} className="mx-auto text-amber-400" />
                      ) : (
                        <img src={`data:${media.type};base64,${media.data}`} className="w-full h-48 object-cover rounded-xl" alt="To analyze" />
                      )}
                      <p className="text-xs font-mono text-emerald-400">Media Loaded: {media.type}</p>
                    </div>
                  ) : (
                    <div className="text-center space-y-3">
                      <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto group-hover:bg-slate-700">
                        <Upload size={24} className="text-slate-400 group-hover:text-white" />
                      </div>
                      <div className="text-sm font-medium">Upload Image or Video</div>
                      <p className="text-xs text-slate-500">Supports PNG, JPG, WEBP, MP4, WebM</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Query Parameters</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm text-slate-200 focus:ring-2 focus:ring-amber-500 outline-none h-32"
                  placeholder="What specifically should OmniPath analyze?"
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !media}
                className="w-full py-4 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
              >
                {isAnalyzing ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Sparkles size={18} />}
                {isAnalyzing ? 'Extracting Insights...' : 'Execute Analysis'}
              </button>
            </div>
          </div>

          {/* Results Area */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col min-h-[400px]">
             <div className="flex items-center justify-between mb-4">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                 <FileSearch size={14} /> Analysis Report
               </label>
               {analysisResult && (
                 <div className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] rounded border border-emerald-500/20 font-bold uppercase">
                   Verified by Gemini 3.0 Pro
                 </div>
               )}
             </div>

             <div className="flex-1 overflow-y-auto bg-slate-950/50 rounded-2xl p-6 border border-slate-800/50">
               {isAnalyzing ? (
                 <div className="space-y-4 animate-pulse">
                   <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                   <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                   <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                   <div className="h-4 bg-slate-800 rounded w-2/3"></div>
                   <div className="h-4 bg-slate-800 rounded w-full"></div>
                 </div>
               ) : analysisResult ? (
                 <div className="prose prose-invert prose-sm whitespace-pre-wrap">
                   {analysisResult}
                 </div>
               ) : (
                 <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center gap-4">
                   <AlertCircle size={48} className="opacity-20" />
                   <p className="text-sm">Upload media and trigger the analysis to see professional grade insights here.</p>
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
