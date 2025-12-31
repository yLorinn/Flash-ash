import React, { useEffect, useState } from 'react';
import { Badge } from '../types';
import { X } from 'lucide-react';

interface BadgePopupProps {
  badge: Badge;
  onClose: () => void;
}

export const BadgePopup: React.FC<BadgePopupProps> = ({ badge, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Entrance animation
    setTimeout(() => setVisible(true), 100);
    // Auto close after 4 seconds
    const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300); // Wait for exit animation
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
         style={{ opacity: visible ? 1 : 0 }}>
      
      {/* Confetti / Glow Effect Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-neon/20 rounded-full blur-[100px] animate-pulse"></div>
      </div>

      <div 
        className={`bg-zinc-900 border-2 border-neon p-8 rounded-3xl flex flex-col items-center text-center max-w-sm w-full relative shadow-[0_0_50px_rgba(0,255,65,0.3)] transform transition-all duration-500 cubic-bezier(0.175, 0.885, 0.32, 1.275) ${visible ? 'scale-100 translate-y-0' : 'scale-50 translate-y-20'}`}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
            <X size={24} />
        </button>

        <div className="text-sm font-bold text-neon tracking-widest uppercase mb-4 animate-pulse">
            Nova Conquista Desbloqueada!
        </div>

        <div className="text-8xl mb-6 animate-bounce-slow filter drop-shadow-[0_0_15px_rgba(0,255,65,0.5)]">
            {badge.icon}
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">{badge.name}</h2>
        <p className="text-zinc-400 leading-relaxed">{badge.description}</p>
        
        <div className="mt-8 w-full">
            <button 
                onClick={onClose}
                className="w-full bg-neon text-black font-bold py-3 rounded-xl hover:bg-neonhov transition-colors"
            >
                Continuar
            </button>
        </div>
      </div>
    </div>
  );
};
