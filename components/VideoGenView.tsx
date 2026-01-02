
import React, { useState } from 'react';
import { Video, Film, Play, Sparkles, Monitor, Tablet, Download, Trash2, ImageIcon } from 'lucide-react';
import { geminiService } from '../services/gemini';

const VideoGenView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [uploadedImage, setUploadedImage] = useState<{data: string, type: string} | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setVideoUrl(null);
    try {
      const url = await geminiService.generateVideo(prompt, aspectRatio, uploadedImage ? { data: uploadedImage.data, mimeType: uploadedImage.type } : undefined);
      if (url) setVideoUrl(url);
    } catch (e) {
      console.error(e);
      alert("Video generation failed. Please ensure you have a valid billing-enabled API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setUploadedImage({ data: base64, type: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="h-full flex flex-col p-8 space-y-8 bg-slate-950 overflow-y-auto">
      <div className="max-w-5xl mx-auto w-full space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-rose-500 font-bold uppercase tracking-widest text-xs">
              <Film size={14} /> Cinema Synthesis
            </div>
            <h2 className="text-3xl font-black">Veo Video Engine</h2>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setAspectRatio('16:9')}
              className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 ${aspectRatio === '16:9' ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-900/20' : 'border-slate-800 text-slate-500 hover:text-slate-300'}`}
            >
              <Monitor size={14} /> 16:9 Landscape
            </button>
            <button 
              onClick={() => setAspectRatio('9:16')}
              className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 ${aspectRatio === '9:16' ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-900/20' : 'border-slate-800 text-slate-500 hover:text-slate-300'}`}
            >
              <Tablet size={14} /> 9:16 Portrait
            </button>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Story Prompt</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm text-slate-200 focus:ring-2 focus:ring-rose-500 outline-none h-40 resize-none"
                  placeholder="Describe a vivid cinematic scene. E.g., 'A neon futuristic Tokyo street with rain reflecting neon signs, 4k cinematic style...'"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Initial Frame (Optional)</label>
                <div className="relative border-2 border-dashed border-slate-800 rounded-2xl p-4 hover:border-rose-500/50 transition-all cursor-pointer bg-slate-800/20">
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} accept="image/*" />
                  {uploadedImage ? (
                    <div className="relative">
                      <img src={`data:${uploadedImage.type};base64,${uploadedImage.data}`} className="w-full h-32 object-cover rounded-xl" alt="Ref" />
                      <button onClick={(e) => { e.stopPropagation(); setUploadedImage(null); }} className="absolute top-2 right-2 p-1 bg-red-500 rounded-full text-white">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-4 space-y-2">
                      <ImageIcon className="mx-auto text-slate-600" size={24} />
                      <div className="text-[10px] text-slate-500">Add an image to guide the first frame</div>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                  isGenerating 
                    ? 'bg-slate-800 text-slate-600 cursor-wait' 
                    : 'bg-rose-600 hover:bg-rose-500 text-white shadow-xl shadow-rose-900/30'
                }`}
              >
                {isGenerating ? (
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <Sparkles size={18} />
                )}
                {isGenerating ? 'Synthesizing Cinema...' : 'Generate 1080p Video'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2">
             <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex items-center justify-center min-h-[500px] relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent pointer-events-none"></div>
               {isGenerating ? (
                 <div className="text-center space-y-6 max-w-md px-6">
                    <div className="w-20 h-20 mx-auto bg-rose-600/20 rounded-full flex items-center justify-center animate-pulse">
                      <Film size={40} className="text-rose-500" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xl font-bold">Dreaming in Silicon...</p>
                      <p className="text-slate-400 text-sm leading-relaxed">The Veo engine is currently weaving your frames. This complex synthesis typically takes 60-120 seconds.</p>
                    </div>
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500 animate-[loading_10s_ease-in-out_infinite]" style={{width: '60%'}}></div>
                    </div>
                 </div>
               ) : videoUrl ? (
                 <div className="w-full flex flex-col items-center gap-4">
                   <video 
                     src={videoUrl} 
                     controls 
                     className={`rounded-2xl border border-slate-800 shadow-2xl max-w-full max-h-[70vh] ${aspectRatio === '9:16' ? 'aspect-[9/16] w-auto h-full' : 'aspect-video w-full'}`}
                     autoPlay
                     loop
                   />
                   <a 
                     href={videoUrl} 
                     download="veo-cinematic.mp4"
                     className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-full flex items-center gap-2 text-sm font-bold transition-all"
                   >
                     <Download size={16} /> Save Masterpiece
                   </a>
                 </div>
               ) : (
                 <div className="text-center space-y-4">
                   <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto border border-slate-700">
                     <Play size={24} className="text-slate-600" />
                   </div>
                   <p className="text-slate-500 font-medium">Ready for your prompt. Output will be generated in 1080p high fidelity.</p>
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default VideoGenView;
