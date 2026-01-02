
import React, { useState } from 'react';
import { ImageIcon, Layers, Download, Sparkles, Wand2, Maximize2, Ratio } from 'lucide-react';
import { geminiService } from '../services/gemini';
import { AspectRatio, ImageSize } from '../types';

const CreationView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE_16_9);
  const [imageSize, setImageSize] = useState<ImageSize>(ImageSize.K1);
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [uploadedImage, setUploadedImage] = useState<{data: string, type: string} | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      let result;
      if (mode === 'create') {
        result = await geminiService.generateImage(prompt, aspectRatio, imageSize);
      } else if (uploadedImage) {
        result = await geminiService.editImage(prompt, uploadedImage.data, uploadedImage.type);
      }
      if (result) setResultImage(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setUploadedImage({ data: base64, type: file.type });
        setMode('edit');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row bg-slate-900/30">
      {/* Controls */}
      <div className="w-full lg:w-96 p-6 border-r border-slate-800 bg-slate-900/60 flex flex-col gap-6 overflow-y-auto">
        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Creation Mode</label>
          <div className="flex p-1 bg-slate-800 rounded-xl">
            <button 
              onClick={() => setMode('create')}
              className={`flex-1 py-2 text-sm rounded-lg transition-all ${mode === 'create' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Generate New
            </button>
            <button 
              onClick={() => setMode('edit')}
              className={`flex-1 py-2 text-sm rounded-lg transition-all ${mode === 'edit' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Edit Image
            </button>
          </div>
        </div>

        {mode === 'edit' && (
          <div className="space-y-4">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Source Image</label>
            <div className="relative group cursor-pointer border-2 border-dashed border-slate-700 rounded-2xl p-4 hover:border-purple-500 transition-colors">
              <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} accept="image/*" />
              {uploadedImage ? (
                <img src={`data:${uploadedImage.type};base64,${uploadedImage.data}`} className="w-full h-32 object-cover rounded-lg" alt="Upload" />
              ) : (
                <div className="flex flex-col items-center justify-center h-32 text-slate-500">
                  <ImageIcon size={32} className="mb-2" />
                  <span className="text-xs">Drop image here or click</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Visual Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none resize-none h-32"
            placeholder={mode === 'create' ? "Describe the masterpiece..." : "Describe the edits (e.g. 'Add a blue neon glow')"}
          />
        </div>

        {mode === 'create' && (
          <>
            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <Ratio size={14} /> Aspect Ratio
              </label>
              <div className="grid grid-cols-4 gap-2">
                {Object.values(AspectRatio).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-1 text-[10px] rounded border ${aspectRatio === ratio ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-700 text-slate-400'}`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <Maximize2 size={14} /> Intelligence Level (Size)
              </label>
              <div className="flex gap-2">
                {Object.values(ImageSize).map((size) => (
                  <button
                    key={size}
                    onClick={() => setImageSize(size)}
                    className={`flex-1 py-1 text-[10px] rounded border ${imageSize === size ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-slate-700 text-slate-400'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all shadow-xl ${
            isGenerating 
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
              : mode === 'create' 
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20' 
                : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/20'
          }`}
        >
          {isGenerating ? (
            <div className="w-5 h-5 border-2 border-slate-400 border-t-white rounded-full animate-spin" />
          ) : (
            <Sparkles size={18} />
          )}
          {isGenerating ? 'Synthesizing...' : mode === 'create' ? 'Generate Manifestation' : 'Refine Manifestation'}
        </button>
      </div>

      {/* Result Canvas */}
      <div className="flex-1 p-8 flex items-center justify-center relative bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
        {isGenerating ? (
          <div className="text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <Wand2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-400 animate-pulse" size={32} />
            </div>
            <p className="text-slate-400 font-mono text-xs uppercase tracking-widest animate-pulse">Constructing visual reality...</p>
          </div>
        ) : resultImage ? (
          <div className="relative group max-w-full max-h-full">
             <img 
               src={resultImage} 
               className="rounded-3xl shadow-2xl border border-slate-700 max-w-full max-h-[80vh] object-contain bg-slate-800"
               alt="Generated Result"
             />
             <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all flex gap-2">
               <a 
                 href={resultImage} 
                 download="omnipath-creation.png"
                 className="p-3 bg-black/60 backdrop-blur-md rounded-xl text-white hover:bg-black/80"
               >
                 <Download size={20} />
               </a>
             </div>
          </div>
        ) : (
          <div className="text-center text-slate-600 max-w-sm space-y-4">
            <ImageIcon size={64} className="mx-auto opacity-20" />
            <p className="text-lg font-medium">The canvas of your mind is waiting.</p>
            <p className="text-sm">Describe a vision to the left and watch it manifest using Nano Banana Pro's ultra-high fidelity engine.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreationView;
