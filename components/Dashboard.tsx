
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { User, Transaction, ChatMessage, Bill } from '../types';
import { categorizeExpenseAI, getTransactionReaction, getGoalReaction } from '../services/geminiService';
import { Plus, Target, MessageSquare, ChevronRight, TrendingUp, TrendingDown, Wallet, Calendar, CheckCircle2, AlertCircle, Clock, Bot, X } from 'lucide-react';
import { BIG_GOALS } from '../constants';

interface DashboardProps {
  user: User;
  transactions: Transaction[];
  bills: Bill[];
  onAddTransaction: (t: Transaction) => void;
  onAddBill: (b: Bill) => void;
  onPayBill: (id: string) => void;
  openFinanceConnected: boolean;
  connectOpenFinance: () => void;
  navigateToChat: () => void;
  updateUserGoal: (details: any) => void;
  onAddChatMessage: (msg: ChatMessage) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
    user, 
    transactions,
    bills,
    onAddTransaction,
    onAddBill,
    onPayBill,
    navigateToChat,
    updateUserGoal,
    onAddChatMessage
}) => {
  // UI STATE ONLY (No User Data Duplication)
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  
  // Forms State
  const [newAmount, setNewAmount] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [loadingCategory, setLoadingCategory] = useState(false);
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  
  const [billName, setBillName] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDay, setBillDay] = useState('');

  const [customGoalName, setCustomGoalName] = useState('');
  const [customGoalAmount, setCustomGoalAmount] = useState('');
  
  const [mentorReaction, setMentorReaction] = useState<string | null>(null);

  // DERIVED DATA (Calculated on the fly from props - SOURCE OF TRUTH)
  const currentGoalAmount = user.goalDetails?.current || 0;
  const targetGoalAmount = user.goalDetails?.target || 1000;
  const progressPercent = Math.min(100, Math.max(0, (currentGoalAmount / targetGoalAmount) * 100));
  
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // --- Keyboard Shortcuts ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        // Global Shortcuts (only if no modal is open)
        if (!showAddModal && !showBillModal && !showGoalModal) {
            // Check if typing in a normal input
            if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

            if (e.key === '+' || e.key === '=') { 
                e.preventDefault();
                setTransactionType('income');
                setShowAddModal(true);
            }
            if (e.key === '-') {
                e.preventDefault();
                setTransactionType('expense');
                setShowAddModal(true);
            }
        }

        // Modal Shortcuts
        if (showAddModal) {
            if (e.key === 'Escape') setShowAddModal(false);
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                handleAddTransaction();
            }
        }
        if (showBillModal && e.key === 'Escape') setShowBillModal(false);
        if (showGoalModal && e.key === 'Escape') setShowGoalModal(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAddModal, showBillModal, showGoalModal, newAmount, newDesc]);

  const handleAddTransaction = async () => {
    if (!newAmount || !newDesc) return;
    
    setLoadingCategory(true);
    let category = 'Entrada';
    
    if (transactionType === 'expense') {
        category = await categorizeExpenseAI(newDesc);
    }
    
    const amount = parseFloat(newAmount);

    const transaction: Transaction = {
        id: Date.now().toString(),
        amount: amount,
        description: newDesc,
        category: category,
        date: new Date().toISOString(),
        type: transactionType
    };

    const userMsgText = transactionType === 'expense' 
        ? `Registrei um gasto de R$ ${amount} com ${newDesc}.`
        : `Registrei um ganho de R$ ${amount} (${newDesc}).`;
        
    const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text: userMsgText,
        timestamp: Date.now()
    };
    onAddChatMessage(userMsg);

    onAddTransaction(transaction);
    setLoadingCategory(false);
    setShowAddModal(false);
    
    // Trigger Mentor Reaction
    getReaction(transaction);

    setNewAmount('');
    setNewDesc('');
  };

  const handleAddBill = async () => {
      if(!billName || !billAmount || !billDay) return;
      const amount = parseFloat(billAmount);
      const day = parseInt(billDay);

      const category = await categorizeExpenseAI(billName);

      const newBill: Bill = {
          id: Date.now().toString(),
          title: billName,
          amount: amount,
          dueDay: day,
          isPaid: false,
          category: category
      };
      
      onAddBill(newBill);
      setShowBillModal(false);
      setBillName('');
      setBillAmount('');
      setBillDay('');
  };

  const getReaction = async (t: Transaction) => {
      setMentorReaction("Analisando registro...");
      const reactionText = await getTransactionReaction(t, user);
      
      // Update Chat History in Background
      const chatMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: reactionText,
          timestamp: Date.now()
      };
      onAddChatMessage(chatMsg);
      
      // Show Notification
      setMentorReaction(reactionText);
      setTimeout(() => setMentorReaction(null), 8000); // 8 seconds display
  };
  
  const getGoalUpdateReaction = async (name: string, amount: number) => {
      setMentorReaction("Analisando nova meta...");
      const reactionText = await getGoalReaction(name, amount, user);
      
       // Update Chat History in Background
       const chatMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: reactionText,
          timestamp: Date.now()
      };
      onAddChatMessage(chatMsg);
      
      // Show Notification
      setMentorReaction(reactionText);
      setTimeout(() => setMentorReaction(null), 8000);
  }

  const handleSetGoal = (name: string, amount: number, months: number) => {
      updateUserGoal({
          target: amount,
          current: 0,
          deadline: new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000).toISOString()
      });
      setShowGoalModal(false);
      getGoalUpdateReaction(name, amount);
  };

  const handleSetCustomGoal = () => {
      if(!customGoalName || !customGoalAmount) return;
      const amount = parseFloat(customGoalAmount);
      updateUserGoal({
        target: amount,
        current: 0,
        deadline: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    setShowGoalModal(false);
    getGoalUpdateReaction(customGoalName, amount);
  }

  const getBillStatus = (bill: Bill) => {
      if(bill.isPaid) return { label: 'PAGO', color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle2 };
      
      const today = new Date();
      const currentDay = today.getDate();
      
      if(currentDay > bill.dueDay) return { label: 'ATRASADO', color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertCircle };
      if(bill.dueDay - currentDay <= 3 && bill.dueDay >= currentDay) return { label: 'VENCE LOGO', color: 'text-yellow-500', bg: 'bg-yellow-500/10', icon: Clock };
      
      return { label: `DIA ${bill.dueDay}`, color: 'text-txtMuted', bg: 'bg-surfaceHighlight', icon: Calendar };
  };

  const mentorAvatar = user.mentorAvatar;

  return (
    <div className="p-6 space-y-6 pb-32">
      
      {/* 0. Header with Balance (Rich Mode only) */}
      {!user.simpleMode && (
         <div className="flex justify-between items-center bg-surface p-6 rounded-3xl shadow-lg border border-borderDim transition-colors">
             <div>
                 <p className="text-txtMuted text-xs uppercase font-bold tracking-wider mb-1">Saldo Total</p>
                 <h2 className="text-4xl font-black text-txt tracking-tight transition-colors">R$ {balance.toFixed(2)}</h2>
             </div>
             <div className="flex flex-col gap-2">
                <div className="bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 border border-green-500/20">
                    <TrendingUp size={12}/> R$ {totalIncome.toFixed(0)}
                </div>
                <div className="bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 border border-red-500/20">
                    <TrendingDown size={12}/> R$ {totalExpense.toFixed(0)}
                </div>
             </div>
         </div>
      )}

      {/* 1. Hero: Active Goal */}
      <section>
        <div className="flex justify-between items-end mb-3">
            <h2 className="text-txtMuted text-sm font-bold uppercase tracking-wide">
                {user.simpleMode ? 'Seu Objetivo' : 'Minha Meta'}
            </h2>
            <button onClick={() => setShowGoalModal(true)} className="text-brand text-xs font-bold hover:underline uppercase">
                {user.goalDetails ? 'Editar' : 'Criar'}
            </button>
        </div>
        
        <div className="bg-surface border border-borderDim rounded-3xl p-6 relative overflow-hidden shadow-lg group transition-colors">
            {!user.goalDetails ? (
                <div className="text-center py-6 flex flex-col items-center">
                    <div className="w-12 h-12 bg-brand/20 rounded-full flex items-center justify-center mb-3 text-brand">
                        <Target size={24} />
                    </div>
                    <p className="text-txt font-bold mb-3">O que você quer conquistar?</p>
                    <button 
                        onClick={() => setShowGoalModal(true)}
                        className="bg-brand text-black px-6 py-3 rounded-full font-bold text-sm hover:bg-brandhov transition-colors"
                    >
                        Definir Meta Agora
                    </button>
                </div>
            ) : (
                <>
                    <div className="flex justify-between items-start mb-6 relative z-10">
                        <div>
                            {/* READING DIRECTLY FROM USER PROP */}
                            <h3 className="text-2xl font-black text-txt leading-tight transition-colors">{user.goal}</h3>
                            {!user.simpleMode && (
                                <p className="text-txtMuted text-xs mt-1 font-medium bg-background inline-block px-2 py-1 rounded-lg">
                                    Até {new Date(user.goalDetails.deadline).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                        <div className="bg-brand/10 p-3 rounded-2xl border border-brand/20">
                             <Target className="text-brand" size={24} />
                        </div>
                    </div>

                    <div className="relative z-10">
                        <div className="flex justify-between text-sm font-bold mb-2">
                            <span className="text-txt">R$ {currentGoalAmount.toFixed(0)}</span>
                            <span className="text-txtMuted">de R$ {targetGoalAmount.toFixed(0)}</span>
                        </div>
                        <div className="h-4 bg-background rounded-full overflow-hidden border border-borderDim p-0.5">
                            <div 
                                className="h-full bg-brand rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,230,0,0.5)]" 
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                        {progressPercent >= 100 && (
                            <div className="mt-4 bg-brand text-black p-3 rounded-xl text-center font-bold text-sm animate-bounce">
                                🏆 Meta Batida! Parabéns!
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
      </section>

      {/* 2. Main Actions */}
      <section className="grid grid-cols-2 gap-4">
        <button 
            onClick={() => { setTransactionType('expense'); setShowAddModal(true); }}
            className="col-span-1 bg-surface hover:bg-surfaceHighlight border border-borderDim transition-all p-5 rounded-[2rem] flex flex-col items-center justify-center gap-3 h-36 group shadow-md"
        >
            <div className="bg-red-500 w-12 h-12 rounded-2xl rotate-3 group-hover:rotate-6 transition-transform flex items-center justify-center text-white shadow-lg shadow-red-500/20">
                <TrendingDown size={24} strokeWidth={3} />
            </div>
            <div className="text-center">
                <span className="block text-txt font-bold text-lg">Gastei</span>
                <span className="block text-xs text-txtMuted font-medium">(Tecla -)</span>
            </div>
        </button>

        <button 
            onClick={() => { setTransactionType('income'); setShowAddModal(true); }}
            className="col-span-1 bg-surface hover:bg-surfaceHighlight border border-borderDim transition-all p-5 rounded-[2rem] flex flex-col items-center justify-center gap-3 h-36 group shadow-md"
        >
            <div className="bg-green-500 w-12 h-12 rounded-2xl -rotate-3 group-hover:-rotate-6 transition-transform flex items-center justify-center text-white shadow-lg shadow-green-500/20">
                <TrendingUp size={24} strokeWidth={3} />
            </div>
            <div className="text-center">
                <span className="block text-txt font-bold text-lg">Ganhei</span>
                <span className="block text-xs text-txtMuted font-medium">(Tecla +)</span>
            </div>
        </button>
      </section>

      {/* 3. Bills */}
      <section>
          <div className="flex justify-between items-end mb-3">
            <h2 className="text-txtMuted text-sm font-bold uppercase tracking-wide">
                Contas Fixas
            </h2>
            <button onClick={() => setShowBillModal(true)} className="text-brand text-xs font-bold hover:underline uppercase flex items-center gap-1">
                <Plus size={12}/> Adicionar
            </button>
        </div>
        
        {bills.length === 0 ? (
            <div className="bg-surface border border-borderDim rounded-3xl p-6 text-center text-txtMuted">
                <p className="text-sm">Nenhuma conta fixa cadastrada.</p>
                <button onClick={() => setShowBillModal(true)} className="mt-2 text-brand text-xs font-bold">Cadastrar Aluguel, Net, Luz...</button>
            </div>
        ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar snap-x">
                {bills.sort((a,b) => a.dueDay - b.dueDay).map((bill) => {
                    const status = getBillStatus(bill);
                    return (
                        <div key={bill.id} className={`snap-center shrink-0 w-40 bg-surface border border-borderDim p-4 rounded-3xl flex flex-col justify-between h-44 relative overflow-hidden group hover:border-brand/50 transition-colors`}>
                            <div className={`absolute top-3 right-3 ${status.bg} ${status.color} px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1`}>
                                <status.icon size={10} /> {status.label}
                            </div>
                            
                            <div className="mt-6">
                                <h4 className="font-bold text-txt text-lg leading-tight truncate">{bill.title}</h4>
                                <p className="text-txtMuted text-xs mt-1">Dia {bill.dueDay}</p>
                            </div>

                            <div className="mt-auto">
                                <p className="text-txt font-bold mb-2">R$ {bill.amount}</p>
                                {bill.isPaid ? (
                                    <div className="w-full bg-green-500/10 text-green-500 text-center py-2 rounded-xl text-xs font-bold border border-green-500/20">
                                        Pago
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => onPayBill(bill.id)}
                                        className="w-full bg-brand text-black py-2 rounded-xl text-xs font-bold hover:bg-brandhov transition-colors"
                                    >
                                        Pagar
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
      </section>

      {/* Mentor Link */}
      <button 
          onClick={navigateToChat}
          className="w-full bg-blue-600/10 border border-blue-500/20 p-4 rounded-2xl flex items-center justify-between group hover:bg-blue-600/20 transition-colors relative overflow-hidden"
      >
          {/* Subtle Background Glow */}
          <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors" />
          
          <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/20 overflow-hidden border-2 border-blue-400/30">
                {mentorAvatar ? (
                    <img src={mentorAvatar} alt="Mentor" className="w-full h-full object-cover" />
                ) : (
                    <Bot size={24} className="text-white" />
                )}
              </div>
              <div className="text-left">
                  <span className="block text-blue-600 dark:text-blue-100 font-bold text-lg">{user.mentorName || 'Mentor AI'}</span>
                  <span className="text-blue-500/70 text-xs font-medium uppercase tracking-wider flex items-center gap-1">
                     Nível {user.mentorLevel}
                  </span>
              </div>
          </div>
          <ChevronRight className="text-blue-500 relative z-10" />
      </button>

      {/* Transactions */}
      <section>
        <h3 className="text-txtMuted text-sm font-bold uppercase tracking-wide mb-4 pl-2">
            Movimentações
        </h3>
        {transactions.length === 0 ? (
            <div className="text-center py-10 text-txtMuted bg-surface rounded-3xl border border-borderDim border-dashed">
                <Wallet className="mx-auto mb-2 opacity-50" />
                Nada por enquanto.
            </div>
        ) : (
            <div className="space-y-3">
                {transactions.slice(user.simpleMode ? -3 : -5).reverse().map((t) => {
                    const dateObj = new Date(t.date);
                    const dateFormatted = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                    const timeFormatted = dateObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                    return (
                        <div key={t.id} className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-borderDim hover:border-brand/30 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg ${t.type === 'expense' ? 'bg-background text-red-500' : 'bg-green-500/10 text-green-500'}`}>
                                    {t.type === 'expense' ? '💸' : '💰'}
                                </div>
                                <div>
                                    <span className="font-bold text-txt block text-sm">{t.description}</span>
                                    <div className="flex items-center gap-1.5 text-[10px] text-txtMuted mt-0.5">
                                        <span>{dateFormatted} • {timeFormatted}</span>
                                        {!user.simpleMode && (
                                            <>
                                                <span className="opacity-50">|</span>
                                                <span className="uppercase font-bold tracking-wider">{t.category}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <span className={`font-bold ${t.type === 'expense' ? 'text-txt' : 'text-green-500'}`}>
                                {t.type === 'expense' ? '-' : '+'} R$ {t.amount.toFixed(2)}
                            </span>
                        </div>
                    );
                })}
            </div>
        )}
      </section>

      {/* Modals (Portals) */}
      {showAddModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-end justify-center sm:items-center">
            <div 
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity" 
                onClick={() => setShowAddModal(false)}
            />
            <div className="relative bg-surface w-full max-w-md rounded-t-[2rem] sm:rounded-[2.5rem] shadow-2xl flex flex-col max-h-[90vh] sm:max-h-[80vh] animate-slide-up mx-auto overflow-hidden">
                <div className="flex justify-between items-center p-6 pb-2 shrink-0 border-b border-borderDim/10 bg-surface z-10">
                    <h3 className="text-2xl font-black text-txt">
                        {transactionType === 'expense' ? '💸 Nova Despesa' : '💰 Nova Receita'}
                    </h3>
                    <button onClick={() => setShowAddModal(false)} className="bg-background p-2 rounded-full text-txtMuted hover:text-txt">
                        <Plus size={24} className="rotate-45" />
                    </button>
                </div>
                <div className="p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar bg-surface">
                    <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl text-blue-200 text-xs mb-2 flex items-center gap-2">
                        <span className="bg-blue-500 text-black font-bold px-1.5 rounded text-[10px]">DICA</span>
                        Ctrl + Enter salva rápido.
                    </div>
                    <div>
                        <label className="text-xs text-txtMuted uppercase font-bold ml-4 mb-1 block">Valor</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-txtMuted font-bold text-xl">R$</span>
                            <input 
                                type="number" 
                                placeholder="0,00" 
                                value={newAmount}
                                onChange={e => setNewAmount(e.target.value)}
                                className="w-full bg-background border border-borderDim rounded-2xl p-4 pl-12 text-txt text-3xl font-bold focus:border-brand outline-none placeholder-txtMuted appearance-none"
                                autoFocus
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-txtMuted uppercase font-bold ml-4 mb-1 block">Descrição</label>
                        <input 
                            type="text" 
                            placeholder={transactionType === 'expense' ? "Ex: Mercado, Uber" : "Ex: Salário, Freela"}
                            value={newDesc}
                            onChange={e => setNewDesc(e.target.value)}
                            className="w-full bg-background border border-borderDim rounded-2xl p-4 text-txt text-lg outline-none focus:border-brand"
                        />
                    </div>
                    <div className="h-4"></div>
                </div>
                <div className="p-6 pt-4 bg-surface border-t border-borderDim/10 shrink-0 pb-10 sm:pb-6 z-10">
                    <button 
                        onClick={handleAddTransaction} 
                        disabled={loadingCategory || !newAmount}
                        className={`w-full py-4 rounded-2xl font-black text-lg transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2 ${
                            transactionType === 'income' 
                            ? 'bg-green-500 hover:bg-green-400 text-white shadow-green-500/20' 
                            : 'bg-brand hover:bg-brandhov text-black shadow-brand/20'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {loadingCategory ? (
                             <span>Processando...</span>
                        ) : (
                             <>
                                {transactionType === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                {transactionType === 'income' ? 'Confirmar Ganho' : 'Confirmar Gasto'}
                             </>
                        )}
                    </button>
                </div>
            </div>
        </div>,
        document.body
      )}

      {showBillModal && createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity" onClick={() => setShowBillModal(false)} />
             <div className="relative bg-surface w-full max-w-md p-6 rounded-[2rem] border border-borderDim space-y-4 animate-scale-in max-h-[90vh] overflow-y-auto mx-auto shadow-2xl">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-2xl font-black text-txt flex items-center gap-2">
                        <Calendar className="text-brand" /> Nova Conta Fixa
                    </h3>
                    <button onClick={() => setShowBillModal(false)} className="text-txtMuted hover:text-txt">
                        <Plus size={24} className="rotate-45" />
                    </button>
                </div>
                <p className="text-txtMuted text-sm mb-4">Adicione contas que se repetem todo mês.</p>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs text-txtMuted uppercase font-bold ml-2 mb-1 block">Nome da Conta</label>
                        <input 
                            type="text" 
                            placeholder="Ex: Netflix, Aluguel" 
                            value={billName}
                            onChange={e => setBillName(e.target.value)}
                            className="w-full bg-background border border-borderDim rounded-xl p-3 text-txt text-lg focus:border-brand outline-none"
                        />
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="text-xs text-txtMuted uppercase font-bold ml-2 mb-1 block">Valor</label>
                            <input 
                                type="number" 
                                placeholder="0.00" 
                                value={billAmount}
                                onChange={e => setBillAmount(e.target.value)}
                                className="w-full bg-background border border-borderDim rounded-xl p-3 text-txt text-lg focus:border-brand outline-none"
                            />
                        </div>
                        <div className="w-1/3">
                            <label className="text-xs text-txtMuted uppercase font-bold ml-2 mb-1 block">Dia Venc.</label>
                            <input 
                                type="number" 
                                placeholder="5" 
                                max="31"
                                min="1"
                                value={billDay}
                                onChange={e => setBillDay(e.target.value)}
                                className="w-full bg-background border border-borderDim rounded-xl p-3 text-txt text-lg focus:border-brand outline-none text-center"
                            />
                        </div>
                    </div>
                    <button 
                        onClick={handleAddBill}
                        disabled={!billName || !billAmount || !billDay}
                        className="w-full bg-brand text-black font-bold py-3 rounded-xl hover:bg-brandhov transition-colors mt-2"
                    >
                        Salvar Conta Fixa
                    </button>
                </div>
             </div>
          </div>,
          document.body
      )}

      {showGoalModal && createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
             <div 
                 className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity" 
                 onClick={() => setShowGoalModal(false)}
             />
             <div className="relative bg-surface w-full max-w-md p-6 rounded-[2rem] border border-borderDim space-y-4 animate-scale-in max-h-[90vh] overflow-y-auto mx-auto shadow-2xl">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-brand/20 rounded-full flex items-center justify-center mx-auto mb-3 text-brand">
                        <Target size={32} />
                    </div>
                    <h3 className="text-2xl font-black text-txt">Escolha sua Missão</h3>
                    <p className="text-txtMuted text-sm">Metas grandes trazem resultados grandes.</p>
                </div>

                <div className="space-y-4 mb-6 bg-background p-4 rounded-2xl border border-borderDim">
                    <h4 className="text-xs text-txtMuted uppercase font-bold">Criar Personalizada</h4>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Nome (Ex: PS5)" 
                            value={customGoalName}
                            onChange={e => setCustomGoalName(e.target.value)}
                            className="flex-1 bg-surface border border-borderDim rounded-xl p-3 text-txt text-sm focus:border-brand outline-none"
                        />
                        <input 
                            type="number" 
                            placeholder="Valor" 
                            value={customGoalAmount}
                            onChange={e => setCustomGoalAmount(e.target.value)}
                            className="w-24 bg-surface border border-borderDim rounded-xl p-3 text-txt text-sm focus:border-brand outline-none"
                        />
                    </div>
                    <button 
                        onClick={handleSetCustomGoal}
                        disabled={!customGoalName || !customGoalAmount}
                        className="w-full bg-surfaceHighlight text-txt font-bold py-3 rounded-xl hover:brightness-110 disabled:opacity-50"
                    >
                        Criar Meta Própria
                    </button>
                </div>

                <div className="grid gap-3">
                    <h4 className="text-xs text-txtMuted uppercase font-bold pl-2">Sugestões Populares</h4>
                    {BIG_GOALS.map((g, i) => (
                        <button 
                            key={i}
                            onClick={() => handleSetGoal(g.name, g.amount, g.months)}
                            className="bg-background border border-borderDim hover:border-brand p-4 rounded-2xl text-left flex justify-between items-center group transition-all"
                        >
                            <div>
                                <span className="block text-txt font-bold group-hover:text-brand">{g.name}</span>
                                <span className="text-txtMuted text-xs">R$ {g.amount.toLocaleString()} em {g.months} meses</span>
                            </div>
                            <ChevronRight size={16} className="text-txtMuted group-hover:text-brand" />
                        </button>
                    ))}
                    <button onClick={() => setShowGoalModal(false)} className="p-4 text-center text-txtMuted hover:text-txt text-sm font-bold">Cancelar</button>
                </div>
             </div>
          </div>,
          document.body
      )}

      {mentorReaction && createPortal(
          <div 
             className="fixed top-4 left-4 right-4 z-[9999] animate-slide-up"
          >
              <div 
                className="bg-zinc-900/95 backdrop-blur-xl border border-white/10 p-4 rounded-3xl shadow-2xl flex items-center gap-4 max-w-md mx-auto ring-1 ring-white/5 relative overflow-hidden group cursor-pointer"
                onClick={navigateToChat}
              >
                  {/* Close Button */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); setMentorReaction(null); }}
                    className="absolute top-2 right-2 p-1 text-zinc-500 hover:text-white bg-black/20 rounded-full z-20"
                  >
                      <X size={14} />
                  </button>

                  <div className="w-12 h-12 rounded-full bg-black overflow-hidden border-2 border-brand shrink-0 relative shadow-[0_0_15px_rgba(255,230,0,0.3)]">
                      {mentorAvatar ? (
                          <img src={mentorAvatar} alt="Mentor" className="w-full h-full object-cover" />
                      ) : (
                          <div className="w-full h-full flex items-center justify-center text-white"><Bot /></div>
                      )}
                  </div>
                  <div className="flex-1 min-w-0 pr-6">
                      <div className="flex justify-between items-center mb-1">
                        <p className="font-bold text-sm text-white truncate">{user.mentorName || 'Mentor FLASH¢ASH'}</p>
                        <span className="text-[10px] text-neon bg-neon/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider">AGORA</span>
                      </div>
                      <p className="text-zinc-300 text-xs leading-tight line-clamp-2 italic opacity-90">"{mentorReaction}"</p>
                      <p className="text-[10px] text-brand font-bold mt-2 flex items-center gap-1 group-hover:underline">
                          Toque para conversar <ChevronRight size={10} />
                      </p>
                  </div>
              </div>
          </div>,
          document.body
      )}
    </div>
  );
};
