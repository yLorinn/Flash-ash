import React from 'react';
import { Badge } from '../types';
import { Lock } from 'lucide-react';

interface GamificationProps {
  badges: Badge[];
}

export const Gamification: React.FC<GamificationProps> = ({ badges }) => {
  const unlockedCount = badges.filter(b => b.unlocked).length;

  return (
    <div className="p-4 pb-32">
      <div className="mb-8 text-center pt-4">
        <h2 className="text-3xl font-bold mb-2 tracking-tight">Sala de Troféus</h2>
        <p className="text-zinc-400 text-sm mb-4">Sua evolução financeira registrada.</p>
        <div className="inline-block bg-zinc-900 border border-neon/30 px-6 py-2 rounded-full text-sm text-neon font-bold shadow-lg shadow-neon/10">
            {unlockedCount} / {badges.length} Conquistas
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {badges.map((badge) => (
            <div 
                key={badge.id}
                className={`aspect-square relative p-2 rounded-2xl border flex flex-col items-center justify-center text-center transition-all duration-300 ${
                    badge.unlocked 
                    ? 'bg-zinc-900/80 border-neon/40 shadow-[0_0_10px_-2px_rgba(0,255,65,0.2)]' 
                    : 'bg-zinc-950 border-zinc-900 opacity-40 grayscale'
                }`}
            >
                <div className={`text-3xl mb-2 ${badge.unlocked ? 'animate-bounce-slow' : ''}`}>
                    {badge.icon}
                </div>
                <h3 className={`font-bold text-[10px] leading-tight ${badge.unlocked ? 'text-white' : 'text-zinc-500'}`}>
                    {badge.name}
                </h3>
                
                {!badge.unlocked && (
                    <div className="absolute top-1 right-1 text-zinc-600">
                        <Lock size={10} />
                    </div>
                )}
            </div>
        ))}
      </div>
      
      {/* List view details */}
      <div className="mt-8 space-y-2">
         <h3 className="text-xs font-bold text-zinc-500 uppercase ml-2">Detalhes</h3>
         {badges.map(b => (
             <div key={b.id} className={`flex items-center gap-3 p-3 rounded-xl border ${b.unlocked ? 'bg-zinc-900 border-zinc-800' : 'bg-transparent border-transparent opacity-50'}`}>
                 <span className="text-xl">{b.icon}</span>
                 <div>
                     <p className="text-xs font-bold text-white">{b.name}</p>
                     <p className="text-[10px] text-zinc-400">{b.description}</p>
                 </div>
             </div>
         ))}
      </div>
    </div>
  );
};
