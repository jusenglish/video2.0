import React from 'react';
import { GeneratedVideo } from '../types';
import { IconTrash, IconPlay } from './Icons';

interface HistorySidebarProps {
  history: GeneratedVideo[];
  onSelect: (video: GeneratedVideo) => void;
  onDelete: (id: string) => void;
  currentId?: string;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ history, onSelect, onDelete, currentId }) => {
  return (
    <div className="w-full lg:w-80 border-l border-gray-800 bg-gray-950 p-4 flex flex-col h-full overflow-hidden">
      <h2 className="text-lg font-bold mb-4 text-gray-200 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
        Studio History
      </h2>
      
      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {history.length === 0 ? (
          <div className="text-gray-500 text-sm italic text-center py-10">
            No videos generated yet.
          </div>
        ) : (
          history.map((video) => (
            <div 
              key={video.id} 
              className={`group relative rounded-lg border p-3 transition-all cursor-pointer ${
                currentId === video.id 
                  ? 'bg-gray-800 border-cyan-500/50' 
                  : 'bg-gray-900 border-gray-800 hover:border-gray-700 hover:bg-gray-850'
              }`}
              onClick={() => onSelect(video)}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 font-mono mb-1">
                    {new Date(video.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-sm text-gray-200 line-clamp-2 leading-relaxed">
                    {video.prompt}
                  </p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-[10px] uppercase tracking-wider bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded border border-gray-700">
                      {video.resolution}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded border border-gray-700">
                      {video.aspectRatio}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(video.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-all"
                >
                  <IconTrash className="w-4 h-4" />
                </button>
              </div>
              
              {/* Active Indicator */}
              {currentId === video.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500 rounded-l-lg"></div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};