import React, { useState } from 'react';
import { User } from '../types';
import { ArrowRight, Check, DollarSign } from 'lucide-react';

interface OnboardingProps {
  onComplete: (userPartial: Partial<User>) => void;
}

const STEPS = [
  // Basics
  { id: 'age', question: 'Qual a sua idade?', type: 'number', suffix: 'anos' },
  { id: 'income', question: 'Qual sua renda mensal aproximada?', type: 'currency', prefix: 'R$' },
  { id: 'spend', question: 'Quanto você gasta por mês?', type: 'currency', prefix: 'R$' },
  { id: 'goal', question: 'Qual seu principal objetivo hoje?', type: 'select', options: ['Sair das Dívidas', 'Comprar um Carro/Casa', 'Aposentadoria', 'Reserva de Emergência', 'Viajar'] },
  { id: 'knowledge', question: 'Seu nível de conhecimento financeiro:', type: 'select', options: ['Iniciante (Não sei nada)', 'Intermediário (Me viro)', 'Avançado (Invisto)'] },
  
  // Deep Dive (New Questions)
  { id: 'debt', question: 'Você possui dívidas atualmente?', type: 'select', options: ['Sim, muitas', 'Sim, mas controladas', 'Não, zero dívidas'] },
  { id: 'investments', question: 'Você já investe seu dinheiro?', type: 'select', options: ['Ainda não', 'Poupança apenas', 'Renda Fixa/CDB', 'Ações/FIIs/Cripto'] },
  { id: 'emergency', question: 'Você tem reserva de emergência?', type: 'select', options: ['Não tenho', 'Tenho para 1 mês', 'Tenho para 3+ meses'] },
  { id: 'impulse', question: 'Você compra por impulso?', type: 'select', options: ['Sempre 😅', 'Às vezes', 'Raramente', 'Nunca'] },
  { id: 'retirement', question: 'Já pensa na aposentadoria?', type: 'select', options: ['Ainda não', 'Sim, mas não comecei', 'Sim, já contribuo'] },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<any>({});
  const [inputValue, setInputValue] = useState('');

  const handleNext = () => {
    const currentStep = STEPS[step];
    let newData = { ...data, [currentStep.id]: inputValue };
    
    if (currentStep.type === 'number' || currentStep.type === 'currency') {
        newData[currentStep.id] = parseFloat(inputValue.replace(/[^0-9.]/g, ''));
    }

    setData(newData);
    setInputValue('');

    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      // Calculate persona based on expanded data
      let persona: 'young' | 'adult' | 'mature' = 'adult';
      const age = parseInt(newData.age);
      if (age < 25) persona = 'young';
      else if (age > 45) persona = 'mature';

      const knowledgeMap: Record<string, string> = {
          'Iniciante (Não sei nada)': 'beginner',
          'Intermediário (Me viro)': 'intermediate',
          'Avançado (Invisto)': 'advanced'
      };

      // We could use the extra data (debt, investments) to fine-tune the mentor later
      // For now, pass core data
      onComplete({
        age: age,
        income: newData.income,
        monthlySpend: newData.spend,
        goal: newData.goal,
        knowledgeLevel: knowledgeMap[newData.knowledge.split(' ')[0]] as any || 'beginner',
        persona: persona,
        themeColor: '#FFE600' // Default Yellow
      });
    }
  };

  const currentQ = STEPS[step];

  return (
    <div className="h-screen flex flex-col justify-center px-8 bg-black text-white relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] bg-brand/10 rounded-full blur-[100px]" />
      
      <div className="relative z-10">
        <div className="mb-8">
            <div className="h-1 w-full bg-zinc-800 rounded-full mb-8">
                <div 
                    className="h-1 bg-brand transition-all duration-500 ease-out" 
                    style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                />
            </div>
            <span className="text-brand font-bold text-xs uppercase tracking-widest mb-2 block">Pergunta {step + 1}/{STEPS.length}</span>
            <h2 className="text-3xl font-bold mb-2 tracking-tight leading-tight">{currentQ.question}</h2>
        </div>

        <div className="mb-8">
            {currentQ.type === 'select' ? (
                <div className="space-y-3">
                    {currentQ.options?.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => setInputValue(opt)}
                            className={`w-full p-4 rounded-xl border text-left transition-all ${
                                inputValue === opt 
                                ? 'border-brand bg-brand/10 text-white shadow-[0_0_15px_-5px_var(--brand-rgb)]' 
                                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-600'
                            }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            ) : (
                <div className="relative">
                    {currentQ.prefix && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">{currentQ.prefix}</span>}
                    <input
                        type={currentQ.type === 'currency' || currentQ.type === 'number' ? 'number' : 'text'}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        className={`w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-xl text-white focus:outline-none focus:border-brand transition-colors ${currentQ.prefix ? 'pl-12' : ''}`}
                        placeholder={currentQ.type === 'currency' ? '0.00' : ''}
                        autoFocus
                    />
                    {currentQ.suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500">{currentQ.suffix}</span>}
                </div>
            )}
        </div>

        <button
            onClick={handleNext}
            disabled={!inputValue}
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                inputValue ? 'bg-brand text-black hover:bg-brandhov transform hover:scale-[1.02]' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
        >
            {step === STEPS.length - 1 ? 'Finalizar Quiz' : 'Continuar'} <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};
