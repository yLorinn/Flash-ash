
import React, { useEffect, useState } from 'react';
import { ViewState, User } from '../types';
import { LayoutDashboard, MessageSquare, Target, Award, PlayCircle, Settings, Lock, User as UserIcon, Bell, Clock, CalendarDays } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isPremium: boolean;
  msRemaining: number; // Precision timer
  user: User;
}

const NavItem = ({ icon: Icon, label, active, onClick, locked }: any) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full p-2 transition-all duration-300 ${
      active ? 'text-brand translate-y-[-2px]' : 'text-txtMuted hover:text-txt'
    }`}
  >
    <div className={`relative p-1 rounded-xl ${active ? 'bg-brand/10' : ''}`}>
      <Icon size={24} strokeWidth={active ? 2.5 : 2} />
      {locked && <div className="absolute -top-1 -right-1 bg-brand text-black text-[8px] font-bold px-1 rounded-full">PRO</div>}
    </div>
    <span className="text-[10px] mt-1 font-medium">{label}</span>
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView, isPremium, msRemaining, user }) => {
  const [timeLeft, setTimeLeft] = useState('');

  // Update timer every minute for days/hours, or every second if low
  useEffect(() => {
      const updateTimer = () => {
          if (isPremium) return;
          if (msRemaining <= 0) {
              setTimeLeft('EXPIRADO');
              return;
          }

          const hours = Math.floor(msRemaining / (1000 * 60 * 60));
          const days = Math.floor(hours / 24);
          
          if (days > 1) {
              setTimeLeft(`${days} dias restantes`);
          } else {
              const mins = Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60));
              setTimeLeft(`${hours}h ${mins}m`);
          }
      };
      
      updateTimer();
      const interval = setInterval(updateTimer, 60000); // Check every minute
      return () => clearInterval(interval);
  }, [msRemaining, isPremium]);

  const isExpired = !isPremium && msRemaining <= 0;

  return (
    <div className="flex flex-col h-full bg-background text-txt overflow-hidden w-full relative transition-colors duration-300 sm:border-x sm:border-borderDim sm:shadow-2xl">
      
      {/* Vibrant Header - Mercado Pago Style */}
      <div className="bg-brand text-black pt-safe-top pb-6 px-6 rounded-b-[2rem] shadow-lg z-20 relative overflow-hidden transition-colors duration-300 shrink-0">
         {/* Abstract bubbles for texture */}
         <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white/20 rounded-full blur-2xl pointer-events-none"></div>
         <div className="absolute bottom-[-10%] left-[-10%] w-24 h-24 bg-orange-400/20 rounded-full blur-xl pointer-events-none"></div>

         <div className="flex items-center justify-between relative z-10 pt-4">
            <div className="flex items-center gap-3">
                <div 
                    onClick={() => !isExpired && setView('profile')} 
                    className="w-12 h-12 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform border-2 border-black/10 overflow-hidden bg-black/5"
                >
                    {user.avatar ? (
                        <img src={user.avatar} alt="Perfil" className="w-full h-full object-cover" />
                    ) : (
                        <UserIcon size={24} className="text-black/70" />
                    )}
                </div>
                <div>
                    <h1 className="text-sm font-bold opacity-70 leading-none mb-0.5">Olá, {user.name.split(' ')[0]}</h1>
                    <div className="font-black text-xl tracking-tight flex items-center gap-1">
                        FLASH<span className="text-white drop-shadow-md">¢</span>ASH
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-3">
                {!isPremium && (
                    <button onClick={() => setView('paywall')} className={`flex flex-col items-end px-3 py-1.5 rounded-xl shadow-md ${isExpired ? 'bg-red-600 text-white animate-pulse' : 'bg-black text-brand'}`}>
                        <span className="text-[10px] font-medium opacity-80 uppercase tracking-wider">
                            {isExpired ? 'Bloqueado' : 'Teste Grátis'}
                        </span>
                        <div className="text-xs font-bold flex items-center gap-1">
                            {isExpired ? <Lock size={10} /> : <Clock size={10} />}
                            {timeLeft}
                        </div>
                    </button>
                )}
                {isPremium && (
                    <button className="relative p-2">
                        <Bell size={24} className="text-black/80" />
                        <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-brand"></div>
                    </button>
                )}
            </div>
         </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative bg-background -mt-4 pt-6 z-10 transition-colors duration-300">
        {children}
      </main>

      {/* Bottom Navigation - Hidden if Expired */}
      {!isExpired && currentView !== 'paywall' && (
          <nav className="flex justify-around items-center bg-surface border-t border-borderDim pb-safe pt-2 px-2 z-30 rounded-t-2xl shadow-[0_-5px_20px_rgba(0,0,0,0.1)] transition-colors duration-300 shrink-0">
            <NavItem 
                icon={LayoutDashboard} 
                label="Início" 
                active={currentView === 'dashboard'} 
                onClick={() => setView('dashboard')} 
            />
            <NavItem 
                icon={CalendarDays} 
                label="Calendário" 
                active={currentView === 'calendar'} 
                onClick={() => setView('calendar')} 
            />
            <NavItem 
                icon={MessageSquare} 
                label="Mentor" 
                active={currentView === 'chat'} 
                onClick={() => setView('chat')} 
            />
            <NavItem 
                icon={Award} 
                label="Conquistas" 
                active={currentView === 'gamification'} 
                onClick={() => setView('gamification')} 
            />
            <NavItem 
                icon={PlayCircle} 
                label="Aprender" 
                active={currentView === 'education'} 
                onClick={() => setView('education')} 
            />
          </nav>
      )}
    </div>
  );
};
