import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';

interface TutorialProps {
  onComplete: () => void;
}

const STEPS = [
  {
    title: "Bem-vindo ao Controle",
    text: "O FLASH¢ASH é feito para ser simples. Nada de planilhas chatas. Vamos aprender o básico?",
    icon: "👋"
  },
  {
    title: "Registre Gastos",
    text: "Comprou um café? Pagou um boleto? Toque em 'Registrar Gasto'. Leva 5 segundos.",
    icon: "💸"
  },
  {
    title: "Foque no Objetivo",
    text: "Sua meta principal fica sempre no topo. Acompanhe a barra verde encher até a conquista.",
    icon: "🎯"
  },
  {
    title: "Fale com o Mentor",
    text: "Dúvidas? Toque no chat. Nossa IA ajuda você a decidir se deve ou não gastar.",
    icon: "💬"
  }
];

export const Tutorial: React.FC<TutorialProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-sm rounded-3xl p-8 text-center relative shadow-2xl shadow-neon/10">
        <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 border border-zinc-700">
            {STEPS[step].icon}
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-3">{STEPS[step].title}</h2>
        <p className="text-zinc-400 leading-relaxed mb-8">{STEPS[step].text}</p>

        <div className="flex gap-2 justify-center mb-8">
            {STEPS.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === step ? 'bg-neon' : 'bg-zinc-800'}`} />
            ))}
        </div>

        <button 
            onClick={handleNext}
            className="w-full bg-neon text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-neonhov transition-colors"
        >
            {step === STEPS.length - 1 ? 'Começar Jornada' : 'Entendi'} <ArrowRight size={20} />
        </button>

        {step < STEPS.length - 1 && (
            <button onClick={onComplete} className="mt-4 text-xs text-zinc-600 font-medium hover:text-zinc-400">
                Pular Tutorial
            </button>
        )}
      </div>
    </div>
  );
};
