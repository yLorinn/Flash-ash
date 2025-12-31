
import React from 'react';
import { PLANS } from '../constants';
import { Check, ShieldCheck, Zap, Star, Lock, AlertTriangle } from 'lucide-react';
import { PlanType } from '../types';

interface SubscriptionModalProps {
    onSelectPlan?: (plan: PlanType) => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ onSelectPlan }) => {
  return (
    <div className="h-full bg-black flex flex-col p-6 overflow-y-auto pb-24 custom-scrollbar">
      
      {/* Alert Header if displayed in Paywall mode implying urgency usually */}
      <div className="text-center mb-6 mt-2">
        <h1 className="text-3xl font-black mb-1 text-white tracking-tight">Evolua seu jogo.</h1>
        <p className="text-zinc-400 text-sm">Escolha como você quer ser mentorado.</p>
      </div>

      <div className="space-y-5">
        
        {/* Monthly - "Pra Testar" */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 relative grayscale transition-all hover:grayscale-0">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-base font-bold text-zinc-300">Mensal — Pra testar</h3>
                    <div className="flex items-baseline gap-1 my-1">
                        <span className="text-xl font-bold text-white">R$ {PLANS.monthly.firstMonth}</span>
                        <span className="text-[10px] text-zinc-500">/1º mês</span>
                    </div>
                </div>
            </div>
            
            <ul className="mt-3 space-y-2">
                <li className="flex items-center gap-2 text-xs text-zinc-500">
                    <Check size={14} /> Apenas Mentor Liso (Nível 1)
                </li>
                <li className="flex items-center gap-2 text-xs text-zinc-500">
                    <Lock size={14} className="text-zinc-700" /> <span className="line-through decoration-zinc-700">Sem personalização</span>
                </li>
            </ul>

            <div className="mt-4">
                <a 
                    href={PLANS.monthly.link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block w-full text-center bg-zinc-800 hover:bg-zinc-700 text-zinc-300 py-2.5 rounded-xl text-sm font-bold transition-colors"
                >
                    Assinar Mensal
                </a>
                {onSelectPlan && (
                    <button onClick={() => onSelectPlan('monthly')} className="w-full mt-2 text-[10px] text-zinc-600 underline">
                        Simular Compra (Demo)
                    </button>
                )}
            </div>
        </div>

        {/* Quarterly - "Experiência Completa" (HIGHLIGHT) */}
        <div className="bg-zinc-900 border-2 border-neon rounded-2xl p-6 relative shadow-[0_0_30px_-10px_rgba(0,255,65,0.2)] transform scale-105 z-10">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-neon text-black text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-lg">
                <Star size={10} fill="black" /> Recomendado
            </div>
            
            <div className="text-center mb-4 pt-2">
                <h3 className="text-lg font-black text-white leading-tight">Plano Trimestral</h3>
                <p className="text-neon text-xs font-bold uppercase tracking-wide mb-2">Experiência Completa</p>
                <p className="text-xs text-zinc-400 italic">"Pra quem decidiu levar o dinheiro a sério."</p>
            </div>

            <div className="flex justify-center items-baseline gap-1 mb-4 border-b border-white/10 pb-4">
                <span className="text-sm text-zinc-500 line-through">R$ {PLANS.quarterly.price}</span>
                <span className="text-3xl font-black text-white">R$ {PLANS.quarterly.firstMonth}</span>
                <span className="text-xs text-zinc-400">/1º tri</span>
            </div>
            
            <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-3 text-sm text-zinc-200">
                    <div className="bg-neon/10 p-1 rounded-full shrink-0"><Check size={12} className="text-neon" strokeWidth={3} /></div>
                    <span className="font-medium">Evolução dos mentores <br/><span className="text-[10px] text-zinc-500 font-bold uppercase">(Liso → Trocado → Pix)</span></span>
                </li>
                <li className="flex items-start gap-3 text-sm text-zinc-200">
                    <div className="bg-neon/10 p-1 rounded-full shrink-0"><Check size={12} className="text-neon" strokeWidth={3} /></div>
                    <span className="font-medium">Personalização total <br/><span className="text-[10px] text-zinc-500">(Foto e Personalidade)</span></span>
                </li>
                <li className="flex items-start gap-3 text-sm text-zinc-200">
                    <div className="bg-neon/10 p-1 rounded-full shrink-0"><Check size={12} className="text-neon" strokeWidth={3} /></div>
                    <span className="font-medium">Análises mais inteligentes</span>
                </li>
            </ul>

            <div className="space-y-3">
                <a 
                    href={PLANS.quarterly.link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block w-full text-center bg-neon hover:bg-neonhov text-black py-4 rounded-xl font-black text-base shadow-lg shadow-neon/20 transition-all hover:scale-[1.02]"
                >
                    Começar Mudança Agora
                </a>
                <p className="text-[10px] text-center text-zinc-500">
                    Menos que um café por semana pra controlar seu dinheiro.
                </p>
                {onSelectPlan && (
                    <button onClick={() => onSelectPlan('quarterly')} className="w-full text-[10px] text-zinc-600 underline">
                        Simular Compra (Demo)
                    </button>
                )}
            </div>
        </div>

        {/* Annual - "Elite" */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 relative">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-bold text-white">Anual — Elite</h3>
                <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded border border-zinc-700">Maior economia</span>
            </div>
            
            <p className="text-xs text-zinc-500 mb-3">"Pra quem já entendeu o jogo."</p>

            <div className="flex items-baseline gap-1 mb-4">
                <span className="text-xl font-bold text-white">R$ {PLANS.annual.firstMonth}</span>
                <span className="text-[10px] text-zinc-400">/ano</span>
            </div>

             <div className="mt-2">
                <a 
                    href={PLANS.annual.link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block w-full text-center bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-xl font-bold transition-colors text-sm"
                >
                    Assinar Anual
                </a>
                {onSelectPlan && (
                    <button onClick={() => onSelectPlan('annual')} className="w-full mt-2 text-[10px] text-zinc-600 underline">
                        Simular Compra (Demo)
                    </button>
                )}
            </div>
        </div>
      </div>

      <div className="mt-8 bg-zinc-900/30 p-4 rounded-xl space-y-3 border border-zinc-800/50">
        <div className="flex items-center gap-3">
            <ShieldCheck className="text-zinc-500" size={16} />
            <span className="text-xs text-zinc-400">Pagamento 100% seguro via Kiwify</span>
        </div>
        <div className="flex items-center gap-3">
            <Zap className="text-zinc-500" size={16} />
            <span className="text-xs text-zinc-400">Acesso imediato ao Mentor</span>
        </div>
      </div>
    </div>
  );
};
