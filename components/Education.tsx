import React from 'react';
import { VIDEOS } from '../constants';
import { Play } from 'lucide-react';

export const Education: React.FC = () => {
  return (
    <div className="p-4 pb-24 space-y-6">
      <h2 className="text-2xl font-bold">Aprenda</h2>
      <p className="text-zinc-400 text-sm -mt-4">Domine o dinheiro com aulas rápidas.</p>

      <div className="space-y-4">
        {VIDEOS.map((video) => (
            <div key={video.id} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors cursor-pointer group">
                <div className="relative aspect-video bg-black">
                    <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 bg-black/60 backdrop-blur rounded-full flex items-center justify-center text-white border border-white/20 group-hover:scale-110 transition-transform">
                            <Play size={20} fill="white" />
                        </div>
                    </div>
                    <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-2 py-1 rounded">
                        {video.duration}
                    </span>
                </div>
                <div className="p-4">
                    <h3 className="font-bold text-white group-hover:text-neon transition-colors">{video.title}</h3>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded font-bold uppercase">YouTube</span>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};
