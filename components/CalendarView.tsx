
import React, { useState, useMemo } from 'react';
import { Transaction, User } from '../types';
import { ChevronLeft, ChevronRight, X, AlertTriangle, CheckCircle2, TrendingDown, TrendingUp, Bell, Zap, ShieldAlert } from 'lucide-react';
import { createPortal } from 'react-dom';

interface CalendarViewProps {
  user: User;
  transactions: Transaction[];
}

interface DayData {
  dateStr: string;
  day: number;
  income: number;
  expense: number;
  transactions: Transaction[];
  hasActivity: boolean;
  isToday: boolean;
  isFuture: boolean;
  
  // Status flags
  isCritical: boolean;
  isWarning: boolean;
  isImpossible: boolean; // Over monthly income
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const CalendarView: React.FC<CalendarViewProps> = ({ user, transactions }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);

  // Helper to get consistent date string (YYYY-MM-DD)
  const toDateStr = (d: Date) => d.toISOString().split('T')[0];

  // STRICT CALCULATION: Daily Safe Limit = Monthly Income / 30
  const dailySafeLimit = useMemo(() => {
     return user.income > 0 ? user.income / 30 : 0;
  }, [user.income]);

  // Generate Month Data
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
    
    const days: (DayData | null)[] = [];
    
    // Empty slots for start of month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    const todayStr = toDateStr(new Date());

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateStr = toDateStr(date);
      
      const dayTxs = transactions.filter(t => toDateStr(new Date(t.date)) === dateStr);
      const income = dayTxs.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
      const expense = dayTxs.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
      
      // LOGIC: Based on Income/30
      const isImpossible = user.income > 0 && expense > user.income;
      const isCritical = !isImpossible && dailySafeLimit > 0 && expense >= (dailySafeLimit * 2);
      const isWarning = !isImpossible && !isCritical && dailySafeLimit > 0 && expense > dailySafeLimit;

      days.push({
        dateStr,
        day: i,
        income,
        expense,
        transactions: dayTxs,
        hasActivity: dayTxs.length > 0,
        isToday: dateStr === todayStr,
        isFuture: date > new Date(),
        isImpossible,
        isCritical,
        isWarning
      });
    }

    return days;
  }, [currentDate, transactions, dailySafeLimit, user.income]);

  const changeMonth = (delta: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentDate(newDate);
  };

  const getDayMentorMessage = (data: DayData) => {
      if (!data.hasActivity) {
          if (data.isFuture) return "Futuro em branco. Planeje-se!";
          return "Hoje você não registrou nada. Esqueceu ou economizou?";
      }
      if (data.income > 0 && data.expense === 0) return "Dia de lucro puro! 💰 O melhor tipo de dia.";

      // Income Logic
      if (data.isImpossible) return "ALERTA MÁXIMO ⚠️: Você gastou mais que sua renda mensal inteira hoje. Pare agora.";
      if (data.isCritical) return "Dia Crítico 🛑: Gastou o dobro do limite diário sugerido. Cuidado extremo.";
      if (data.isWarning) return "Atenção ⚠️: Você ultrapassou a média diária da sua renda.";
      
      return "Dia Controlado 👌. Gastos dentro do limite da sua renda.";
  };

  return (
    <div className="p-6 pb-24 h-full flex flex-col animate-fade-in">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-txt">
              {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-2">
              <button onClick={() => changeMonth(-1)} className="p-2 bg-surface rounded-full border border-borderDim hover:text-brand"><ChevronLeft size={20} /></button>
              <button onClick={() => changeMonth(1)} className="p-2 bg-surface rounded-full border border-borderDim hover:text-brand"><ChevronRight size={20} /></button>
          </div>
      </div>

      {/* Info Context */}
      <div className="mb-4 bg-surfaceHighlight/50 p-3 rounded-xl border border-borderDim text-[10px] text-txtMuted flex items-center justify-between">
          <span>Renda Base: <b className="text-txt">R$ {user.income.toFixed(2)}</b></span>
          <span>Limite Diário Sugerido: <b className="text-brand">R$ {dailySafeLimit.toFixed(2)}</b></span>
      </div>

      {/* Stats Summary for Month */}
      <div className="grid grid-cols-2 gap-3 mb-6">
           <div className="bg-surface p-3 rounded-xl border border-borderDim flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 font-bold text-xs">
                   {calendarDays.filter(d => d?.income && d.income > 0).length}
               </div>
               <div>
                   <p className="text-[10px] text-txtMuted uppercase font-bold">Dias de Ganho</p>
               </div>
           </div>
           <div className="bg-surface p-3 rounded-xl border border-borderDim flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 font-bold text-xs">
                   {calendarDays.filter(d => d?.expense && d.expense > 0).length}
               </div>
               <div>
                   <p className="text-[10px] text-txtMuted uppercase font-bold">Dias de Gasto</p>
               </div>
           </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2 mb-2">
          {WEEKDAYS.map(day => (
              <div key={day} className="text-center text-xs text-txtMuted font-bold uppercase py-2">
                  {day}
              </div>
          ))}
      </div>
      
      <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((dayData, i) => {
              if (!dayData) return <div key={`empty-${i}`} className="aspect-square" />;
              
              return (
                  <button
                      key={dayData.dateStr}
                      onClick={() => setSelectedDay(dayData)}
                      className={`aspect-square rounded-xl border relative flex flex-col items-center justify-start pt-2 transition-all active:scale-95 ${
                          dayData.isToday 
                          ? 'border-brand bg-brand/5 shadow-[0_0_10px_rgba(255,230,0,0.1)]' 
                          : 'border-transparent bg-surface hover:bg-surfaceHighlight hover:border-borderDim'
                      }`}
                  >
                      <span className={`text-xs font-bold ${dayData.isToday ? 'text-brand' : 'text-txt'}`}>
                          {dayData.day}
                      </span>

                      {/* Indicators */}
                      <div className="flex gap-1 mt-2">
                          {dayData.income > 0 && (
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                          )}
                          {dayData.expense > 0 && (
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                  dayData.isImpossible ? 'bg-purple-600 animate-pulse' :
                                  dayData.isCritical ? 'bg-red-600 animate-pulse' : 
                                  dayData.isWarning ? 'bg-orange-500' : 
                                  'bg-red-500'
                              }`}></div>
                          )}
                      </div>

                      {/* Markers */}
                      {!dayData.hasActivity && !dayData.isFuture && (
                          <div className="absolute bottom-1 right-1 opacity-20 text-txtMuted">
                              <Bell size={10} />
                          </div>
                      )}
                      
                      {dayData.isImpossible && (
                          <div className="absolute top-1 right-1 text-purple-500">
                              <ShieldAlert size={8} />
                          </div>
                      )}
                      
                      {!dayData.isImpossible && dayData.isCritical && (
                          <div className="absolute top-1 right-1 text-red-500">
                              <AlertTriangle size={8} />
                          </div>
                      )}
                  </button>
              );
          })}
      </div>

      {/* Bottom Sheet Detail Modal */}
      {selectedDay && createPortal(
          <div className="fixed inset-0 z-[9999] flex items-end justify-center sm:items-center">
             <div 
                 className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity" 
                 onClick={() => setSelectedDay(null)}
             />
             <div className="relative bg-surface w-full max-w-md rounded-t-[2rem] sm:rounded-[2.5rem] shadow-2xl flex flex-col max-h-[80vh] animate-slide-up mx-auto overflow-hidden border-t border-borderDim">
                 
                 {/* Drag Handle */}
                 <div className="w-full flex justify-center pt-3 pb-1">
                     <div className="w-12 h-1.5 bg-zinc-700 rounded-full opacity-50"></div>
                 </div>

                 <div className="p-6">
                     <div className="flex justify-between items-start mb-6">
                         <div>
                             <h3 className="text-3xl font-black text-txt">
                                 {selectedDay.day} <span className="text-lg font-medium text-txtMuted capitalize">de {currentDate.toLocaleDateString('pt-BR', { month: 'long' })}</span>
                             </h3>
                             <p className={`text-sm font-bold mt-1 flex items-center gap-2 ${
                                 selectedDay.isImpossible ? 'text-purple-500' :
                                 selectedDay.isCritical ? 'text-red-500' :
                                 selectedDay.isWarning ? 'text-orange-500' :
                                 'text-brand'
                             }`}>
                                 {getDayMentorMessage(selectedDay)}
                             </p>
                         </div>
                         <button onClick={() => setSelectedDay(null)} className="p-2 bg-background rounded-full text-txtMuted hover:text-txt">
                             <X size={20} />
                         </button>
                     </div>

                     {/* Day Totals */}
                     <div className="grid grid-cols-2 gap-4 mb-6">
                         <div className="bg-background p-4 rounded-2xl border border-borderDim">
                             <span className="text-xs text-txtMuted font-bold uppercase block mb-1">Entrou</span>
                             <span className="text-xl font-bold text-green-500 flex items-center gap-1">
                                 <TrendingUp size={16} /> R$ {selectedDay.income.toFixed(2)}
                             </span>
                         </div>
                         <div className="bg-background p-4 rounded-2xl border border-borderDim">
                             <span className="text-xs text-txtMuted font-bold uppercase block mb-1">Saiu</span>
                             <span className="text-xl font-bold text-red-500 flex items-center gap-1">
                                 <TrendingDown size={16} /> R$ {selectedDay.expense.toFixed(2)}
                             </span>
                         </div>
                     </div>
                     
                     {/* Daily Limit Comparison (Visual Bar) */}
                     {selectedDay.expense > 0 && (
                         <div className="mb-6 bg-background p-4 rounded-2xl border border-borderDim">
                             <div className="flex justify-between text-xs font-bold mb-2">
                                 <span className="text-txtMuted">Gasto do Dia</span>
                                 <span className="text-txtMuted">Limite Sugerido (R$ {dailySafeLimit.toFixed(0)})</span>
                             </div>
                             <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
                                 <div 
                                     className={`h-full rounded-full ${
                                         selectedDay.isImpossible ? 'bg-purple-600' :
                                         selectedDay.isCritical ? 'bg-red-600' :
                                         selectedDay.isWarning ? 'bg-orange-500' :
                                         'bg-green-500'
                                     }`}
                                     style={{ width: `${Math.min(100, (selectedDay.expense / (dailySafeLimit || 1)) * 100)}%` }}
                                 />
                             </div>
                             <p className="text-[10px] text-center mt-2 text-txtMuted">
                                 {selectedDay.expense > dailySafeLimit ? 'Você ultrapassou o teto diário da sua renda.' : 'Você está dentro do teto diário da sua renda.'}
                             </p>
                         </div>
                     )}

                     {/* Transactions List */}
                     <div className="space-y-3">
                         <h4 className="text-xs text-txtMuted font-bold uppercase pl-1">Extrato do Dia</h4>
                         {selectedDay.transactions.length === 0 ? (
                             <div className="text-center py-8 text-zinc-500 bg-background rounded-2xl border border-dashed border-zinc-800">
                                 <Bell className="mx-auto mb-2 opacity-50" />
                                 Nada registrado neste dia.
                             </div>
                         ) : (
                             selectedDay.transactions.map((t) => (
                                 <div key={t.id} className="flex items-center justify-between bg-background p-4 rounded-xl border border-borderDim">
                                     <div>
                                         <p className="font-bold text-txt text-sm">{t.description}</p>
                                         <p className="text-[10px] text-txtMuted uppercase">{t.category} • {new Date(t.date).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</p>
                                     </div>
                                     <span className={`font-bold text-sm ${t.type === 'expense' ? 'text-txt' : 'text-green-500'}`}>
                                         {t.type === 'expense' ? '-' : '+'} R$ {t.amount.toFixed(2)}
                                     </span>
                                 </div>
                             ))
                         )}
                     </div>
                 </div>
                 
                 <div className="p-6 pt-0">
                     <button onClick={() => setSelectedDay(null)} className="w-full bg-surfaceHighlight text-txt font-bold py-4 rounded-xl hover:bg-borderDim transition-colors">
                         Fechar Detalhes
                     </button>
                 </div>
             </div>
          </div>,
          document.body
      )}
    </div>
  );
};
