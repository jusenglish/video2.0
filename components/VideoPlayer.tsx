import React, { useRef, useEffect } from 'react';
import { GeneratedVideo } from '../types';
import { IconDownload } from './Icons';

interface VideoPlayerProps {
  video: GeneratedVideo;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ video }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(e => console.log("Autoplay prevented:", e));
    }
  }, [video.url]);

  return (
    <div className="flex flex-col gap-4 animate-in fade-in zoom-in duration-500">
      <div className="relative rounded-xl overflow-hidden bg-black shadow-2xl shadow-cyan-900/10 border border-gray-800 group">
        <video
          ref={videoRef}
          className="w-full h-auto max-h-[70vh] object-contain mx-auto"
          controls
          loop
          playsInline
          src={video.url}
        >
          Your browser does not support the video tag.
        </video>
        
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
           <a 
            href={video.url} 
            download={`cineveo-${video.id}.mp4`}
            className="flex items-center gap-2 bg-black/60 hover:bg-black/80 backdrop-blur text-white px-4 py-2 rounded-full border border-white/10 transition-colors text-sm font-medium"
          >
            <IconDownload className="w-4 h-4" />
            Download MP4
          </a>
        </div>
      </div>
      
      <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4">
        <h3 className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-1">Prompt</h3>
        <p className="text-gray-200 text-sm leading-relaxed">{video.prompt}</p>
        <div className="flex gap-4 mt-3 border-t border-gray-800 pt-3">
             <div>
                <span className="text-gray-500 text-xs block">Resolution</span>
                <span className="text-gray-300 text-sm">{video.resolution}</span>
             </div>
             <div>
                <span className="text-gray-500 text-xs block">Ratio</span>
                <span className="text-gray-300 text-sm">{video.aspectRatio}</span>
             </div>
             <div>
                <span className="text-gray-500 text-xs block">Model</span>
                <span className="text-gray-300 text-sm">{video.model.replace('veo-3.1-', '')}</span>
             </div>
        </div>
      </div>
    </div>
  );
};