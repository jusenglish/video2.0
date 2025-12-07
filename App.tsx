import React, { useState, useEffect, useRef } from 'react';
import { generateVideo } from './services/videoService';
import { GeneratedVideo, GenerationStatus, VideoConfig, ApiKeyStatus } from './types';
import { DEFAULT_PROMPT, LOADING_MESSAGES, MODEL_OPTIONS, ASPECT_RATIOS, RESOLUTIONS } from './constants';
import { IconFilm, IconSparkles, IconKey } from './components/Icons';
import { HistorySidebar } from './components/HistorySidebar';
import { VideoPlayer } from './components/VideoPlayer';

// Mock window.aistudio type removed to avoid conflict with global type

export default function App() {
  const [apiKeyStatus, setApiKeyStatus] = useState<ApiKeyStatus>({ hasKey: false, checking: true });
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [config, setConfig] = useState<VideoConfig>({
    model: MODEL_OPTIONS[0].value,
    aspectRatio: '16:9',
    resolution: '1080p'
  });
  
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const [history, setHistory] = useState<GeneratedVideo[]>([]);
  const [currentVideo, setCurrentVideo] = useState<GeneratedVideo | null>(null);

  // Poll for loading messages
  useEffect(() => {
    let interval: any;
    if (status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING) {
      interval = setInterval(() => {
        setLoadingMsgIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [status]);

  // Check API Key on mount
  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    setApiKeyStatus(prev => ({ ...prev, checking: true }));
    try {
      const aistudio = (window as any).aistudio;
      if (aistudio) {
        const hasKey = await aistudio.hasSelectedApiKey();
        setApiKeyStatus({ hasKey, checking: false });
      } else {
        // Fallback for dev/testing outside of Project IDX environment if needed
        // Assuming false if window.aistudio is missing, forcing user to see the button but it might fail
        console.warn("window.aistudio not found. Assuming no key.");
        setApiKeyStatus({ hasKey: false, checking: false });
      }
    } catch (e) {
      console.error("Error checking API key:", e);
      setApiKeyStatus({ hasKey: false, checking: false });
    }
  };

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      try {
        await aistudio.openSelectKey();
        // Assume success after dialog close logic (as per instructions race condition mitigation)
        setApiKeyStatus({ hasKey: true, checking: false });
      } catch (e) {
        console.error("Error selecting API key:", e);
        setError("Failed to select API key. Please try again.");
      }
    } else {
      setError("AI Studio environment not detected.");
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setStatus(GenerationStatus.GENERATING);
    setError(null);
    setLoadingMsgIndex(0);

    try {
      // Re-verify key exists before generating to be safe
      const aistudio = (window as any).aistudio;
      if (aistudio && !(await aistudio.hasSelectedApiKey())) {
          await aistudio.openSelectKey();
      }

      const videoUrl = await generateVideo(prompt, config);
      
      const newVideo: GeneratedVideo = {
        id: crypto.randomUUID(),
        url: videoUrl,
        prompt: prompt,
        timestamp: Date.now(),
        model: config.model,
        resolution: config.resolution,
        aspectRatio: config.aspectRatio
      };

      setHistory(prev => [newVideo, ...prev]);
      setCurrentVideo(newVideo);
      setStatus(GenerationStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setStatus(GenerationStatus.ERROR);
      if (err.message && err.message.includes("Requested entity was not found")) {
         setError("API Key invalid or expired. Please select a key again.");
         setApiKeyStatus({ hasKey: false, checking: false });
      } else {
         setError(err.message || "An unexpected error occurred.");
      }
    }
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(v => v.id !== id));
    if (currentVideo?.id === id) {
      setCurrentVideo(null);
      setStatus(GenerationStatus.IDLE);
    }
  };

  return (
    <div className="flex h-screen bg-black text-white selection:bg-cyan-500/30 overflow-hidden">
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth">
        
        {/* Header */}
        <header className="sticky top-0 z-20 bg-black/80 backdrop-blur-md border-b border-gray-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-gradient-to-tr from-cyan-600 to-blue-600 rounded-lg shadow-lg shadow-cyan-900/20">
               <IconFilm className="w-6 h-6 text-white" />
             </div>
             <div>
                <h1 className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                  CineVeo Studio
                </h1>
                <p className="text-xs text-gray-500">Powered by Google Veo</p>
             </div>
          </div>

          <div className="flex items-center gap-4">
             {/* API Key Status */}
             {!apiKeyStatus.hasKey && !apiKeyStatus.checking && (
                <button 
                  onClick={handleSelectKey}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-amber-400 hover:bg-amber-300 rounded-full transition-colors animate-pulse"
                >
                  <IconKey className="w-4 h-4" />
                  Select API Key (Required)
                </button>
             )}
              {apiKeyStatus.hasKey && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs text-green-400">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  API Key Active
                </div>
              )}
             <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:text-cyan-400 transition-colors">
               Billing Info
             </a>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
          
          {/* Input Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            
            {/* Form */}
            <div className="lg:col-span-5 space-y-6">
               <div className="space-y-2">
                 <label className="text-sm font-medium text-gray-300 ml-1">Prompt</label>
                 <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full h-48 bg-gray-900 border border-gray-700 rounded-xl p-4 text-sm leading-relaxed text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all resize-none placeholder-gray-600"
                    placeholder="Describe your video scene in detail..."
                    disabled={status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING}
                 />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wide ml-1">Resolution</label>
                    <div className="relative">
                      <select 
                        value={config.resolution}
                        onChange={(e) => setConfig({...config, resolution: e.target.value as any})}
                        className="w-full appearance-none bg-gray-900 border border-gray-700 text-gray-300 text-sm rounded-lg p-3 pr-8 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        disabled={status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING}
                      >
                        {RESOLUTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wide ml-1">Aspect Ratio</label>
                    <div className="relative">
                      <select 
                        value={config.aspectRatio}
                        onChange={(e) => setConfig({...config, aspectRatio: e.target.value as any})}
                        className="w-full appearance-none bg-gray-900 border border-gray-700 text-gray-300 text-sm rounded-lg p-3 pr-8 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        disabled={status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING}
                      >
                        {ASPECT_RATIOS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </select>
                       <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>
               </div>

                <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wide ml-1">Model</label>
                    <div className="relative">
                      <select 
                        value={config.model}
                        onChange={(e) => setConfig({...config, model: e.target.value})}
                        className="w-full appearance-none bg-gray-900 border border-gray-700 text-gray-300 text-sm rounded-lg p-3 pr-8 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        disabled={status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING}
                      >
                        {MODEL_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </select>
                       <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
               </div>

               <button
                  onClick={apiKeyStatus.hasKey ? handleGenerate : handleSelectKey}
                  disabled={status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING}
                  className={`w-full py-4 rounded-xl font-bold text-base tracking-wide flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] ${
                    status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : apiKeyStatus.hasKey 
                        ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-900/40' 
                        : 'bg-amber-500 hover:bg-amber-400 text-black'
                  }`}
               >
                 {status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING ? (
                   <>
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      Generating...
                   </>
                 ) : !apiKeyStatus.hasKey ? (
                   <>
                     <IconKey className="w-5 h-5" />
                     Select API Key to Start
                   </>
                 ) : (
                   <>
                     <IconSparkles className="w-5 h-5" />
                     Generate Video
                   </>
                 )}
               </button>
               
               {error && (
                 <div className="p-4 bg-red-900/20 border border-red-800/50 rounded-lg text-red-400 text-sm">
                   {error}
                 </div>
               )}
            </div>

            {/* Display Section */}
            <div className="lg:col-span-7 flex flex-col items-center justify-start min-h-[400px]">
              
              {/* Generating State */}
              {(status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING) && (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900/30 rounded-2xl border border-gray-800 border-dashed animate-pulse p-12">
                   <div className="relative w-24 h-24 mb-8">
                     <div className="absolute inset-0 border-t-4 border-cyan-500 rounded-full animate-spin"></div>
                     <div className="absolute inset-2 border-r-4 border-blue-500 rounded-full animate-spin-slow"></div>
                     <div className="absolute inset-4 border-b-4 border-purple-500 rounded-full animate-spin"></div>
                   </div>
                   <h3 className="text-2xl font-light text-white mb-2 tracking-widest uppercase">Creating</h3>
                   <p className="text-cyan-400 font-mono text-sm animate-pulse text-center max-w-xs">
                     {LOADING_MESSAGES[loadingMsgIndex]}
                   </p>
                </div>
              )}

              {/* Idle / Empty State */}
              {status === GenerationStatus.IDLE && !currentVideo && !error && (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900/30 rounded-2xl border border-gray-800 border-dashed p-12 text-center text-gray-500">
                  <IconFilm className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg font-medium">Ready to create</p>
                  <p className="text-sm mt-2 max-w-sm">
                    Enter a prompt and configure your settings to generate a new video.
                  </p>
                </div>
              )}

              {/* Success / Result State */}
              {currentVideo && status !== GenerationStatus.GENERATING && status !== GenerationStatus.POLLING && (
                 <div className="w-full">
                   <VideoPlayer video={currentVideo} />
                 </div>
              )}

            </div>
          </div>
        </main>
      </div>

      {/* Sidebar History */}
      <HistorySidebar 
        history={history} 
        onSelect={(video) => setCurrentVideo(video)} 
        onDelete={handleDelete}
        currentId={currentVideo?.id}
      />

    </div>
  );
}