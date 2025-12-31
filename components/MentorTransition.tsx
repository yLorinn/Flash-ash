import React from 'react';
import { MentorLevel } from '../types';
import { TrendingUp, TrendingDown, CheckCircle } from 'lucide-react';

interface MentorTransitionProps {
  newLevel: MentorLevel;
  type: 'upgrade' | 'downgrade';
  onClose: () => void;
}

export const MentorTransition: React.FC<MentorTransitionProps> = ({ newLevel, type, onClose }) => {
  const getLevelInfo = (level: MentorLevel) => {
    switch (level) {
      case 'liso': return { name: 'LISO', icon: '🥴', color: 'text-yellow-500', desc: 'Voltamos para o básico. Vamos focar em anotar tudo.' };
      case 'trocado': return { name: 'TROCADO', icon: '🧐', color: 'text-blue-400', desc: 'Boa! Você está pegando o ritmo. Organização é poder.' };
      case 'pix': return { name: 'PIX', icon: '🦁', color: 'text-neon', desc: 'Nível máximo. Agora o jogo é estratégia e multiplicação.' };
    }
  };

  const info = getLevelInfo(newLevel);

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-700 w-full max-w-sm rounded-3xl p-8 text-center shadow-2xl">
        <div className={`w-24 h-24 mx-auto mb-6 rounded-full bg-zinc-800 flex items-center justify-center text-5xl border-4 ${type === 'upgrade' ? 'border-neon' : 'border-red-500'}`}>
          {info.icon}
        </div>

        <div className="flex items-center justify-center gap-2 mb-2">
            {type === 'upgrade' ? <TrendingUp className="text-neon" /> : <TrendingDown className="text-red-500" />}
            <span className={`font-bold uppercase tracking-wide ${type === 'upgrade' ? 'text-neon' : 'text-red-500'}`}>
                {type === 'upgrade' ? 'Evolução de Mentor' : 'Ajuste de Nível'}
            </span>
        </div>

        <h2 className="text-3xl font-black text-white mb-2">{info.name}</h2>
        <p className="text-zinc-400 mb-8">{info.desc}</p>

        <button 
            onClick={onClose}
            className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-zinc-200 transition-colors"
        >
            Entendido
        </button>
      </div>
    </div>
  );
};
