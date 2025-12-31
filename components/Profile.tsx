
import React, { useState, useRef, useEffect } from 'react';
import { User, MentorTone, MentorLevel, Badge } from '../types';
import { Settings, LogOut, ToggleLeft, ToggleRight, User as UserIcon, Save, Edit2, Palette, Image as ImageIcon, RefreshCcw, Check, Moon, Sun, Bot, Sparkles, Smile, Zap, Meh, Brain, Lock, DollarSign } from 'lucide-react';

interface ProfileProps {
  user: User;
  badges: Badge[]; // Added badges prop to check for unlocks
  onToggleSimpleMode: () => void;
  onUpdateUser: (u: User) => void;
  onLogout: () => void;
  onBack: () => void;
}

const THEMES = [
  { name: 'Mercado Gold', color: '#FFE600', rgb: '255 230 0', hover: '245 220 0' },
  { name: 'Nubank Purple', color: '#820AD1', rgb: '130 10 209', hover: '150 20 230' },
  { name: 'PicPay Green', color: '#11C76F', rgb: '17 199 111', hover: '15 180 100' },
  { name: 'Inter Orange', color: '#FF7A00', rgb: '255 122 0', hover: '255 100 0' },
  { name: 'Classic Blue', color: '#0056D2', rgb: '0 86 210', hover: '0 100 240' },
  { name: 'Matrix Green', color: '#00FF41', rgb: '0 255 65', hover: '0 200 50' },
];

const PRESET_AVATARS = [
    'https://api.dicebear.com/7.x/bottts/svg?seed=Flash',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Cash',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Mentor',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Jasper'
];

export const Profile: React.FC<ProfileProps> = ({ user, badges, onToggleSimpleMode, onUpdateUser, onLogout, onBack }) => {
  const [activeTab, setActiveTab] = useState<'settings' | 'mentor'>('settings');
  
  // User Profile State
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(user.name);
  const [tempIncome, setTempIncome] = useState(user.income.toString()); // Income State
  const [showAvatarInput, setShowAvatarInput] = useState(false);
  const [tempAvatar, setTempAvatar] = useState(user.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mentor Customization State
  const [mentorName, setMentorName] = useState(user.mentorName || 'Mentor FLASH¢ASH');
  const [mentorAvatar, setMentorAvatar] = useState(user.mentorAvatar || PRESET_AVATARS[0]);
  const [mentorTone, setMentorTone] = useState<MentorTone>(user.mentorTone || 'neutral');
  const [showMentorAvatarInput, setShowMentorAvatarInput] = useState(false);

  // Save Income when blurring input or explicit save
  const handleSaveIncome = () => {
      const newIncome = parseFloat(tempIncome.replace(/[^0-9.]/g, ''));
      if (!isNaN(newIncome)) {
          handleSave({ income: newIncome });
      }
  };

  const handleSave = (updates: Partial<User>) => {
      const updatedUser = { ...user, ...updates };
      onUpdateUser(updatedUser);
      window.dispatchEvent(new CustomEvent('profileUpdated', { detail: updatedUser }));
      
      setEditingName(false);
      setShowAvatarInput(false);
      setShowMentorAvatarInput(false);
  };

  const randomizeAvatar = (setFunc: (s: string) => void) => {
      const randomId = Math.floor(Math.random() * 1000);
      const newUrl = `https://picsum.photos/seed/${randomId}/200`;
      setFunc(newUrl);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, setFunc: (s: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFunc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resetMentor = () => {
      setMentorName('Mentor FLASH¢ASH');
      setMentorAvatar(PRESET_AVATARS[0]);
      setMentorTone('neutral');
      handleSave({ 
          mentorName: 'Mentor FLASH¢ASH', 
          mentorAvatar: PRESET_AVATARS[0], 
          mentorTone: 'neutral' 
      });
  };

  // Logic to check unlocked tones
  const isToneLocked = (tone: string) => {
      if (tone === 'motivational') {
          // Requires 7-day streak (Badge ID 10)
          const badge = badges.find(b => b.id === '10');
          return !badge?.unlocked;
      }
      if (tone === 'serious') {
          // Requires 1 goal completed (Badge ID 7)
          const badge = badges.find(b => b.id === '7');
          return !badge?.unlocked;
      }
      return false; // Funny and Neutral are always open
  };

  const getLockReason = (tone: string) => {
      if (tone === 'motivational') return "Desbloqueie 'Disciplina de Ferro' (7 dias)";
      if (tone === 'serious') return "Desbloqueie 'Conquistador' (1 Meta)";
      return "";
  };

  const getPreviewText = (level: MentorLevel, tone: MentorTone) => {
      const baseMap = {
          liso: {
              neutral: "Anota esse gasto aí, senão o bolso chora.",
              funny: "Gastou com besteira de novo? 😅 O gerente do banco tá rindo, eu tô chorando.",
              serious: "Registre o gasto de R$ 50. Precisamos monitorar o fluxo.",
              motivational: "Boa! Anotou o gasto. É assim que se constrói o império! 🔥"
          },
          trocado: {
              neutral: "Analisei aqui. Esse gasto cabe no orçamento, mas cuidado.",
              funny: "Lá se vai o dinheiro do café... ☕ Segura a emoção, investidor!",
              serious: "Impacto de 2% na meta mensal. Mantenha a disciplina.",
              motivational: "Foco na meta! Cada centavo economizado é um passo pra liberdade! 🚀"
          },
          pix: {
              neutral: "Evento financeiro processado. Impacto irrelevante no longo prazo.",
              funny: "Isso aí é troco de bala pra quem tá construindo patrimônio. 😎",
              serious: "Transação efetuada. ROI do seu dia segue positivo.",
              motivational: "Visão de águia! 🦅 Dinheiro consciente constrói legado."
          }
      };
      return baseMap[level][tone];
  };

  const renderSettings = () => (
      <div className="space-y-6 animate-fade-in">
        {/* Profile Header & Edit */}
        <div className="bg-surface p-6 rounded-3xl border border-borderDim relative overflow-hidden group shadow-lg">
            <div className="absolute top-0 left-0 w-full h-2 bg-brand"></div>
            
            <div className="flex flex-col items-center text-center">
                <div className="relative mb-4">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-brand shadow-xl bg-background">
                        <img src={tempAvatar} alt="Avatar" className="w-full h-full object-cover" />
                    </div>
                    <button 
                        onClick={() => setShowAvatarInput(!showAvatarInput)}
                        className="absolute bottom-0 right-0 bg-surface p-2 rounded-full border border-borderDim text-txt hover:bg-brand hover:text-black transition-colors"
                    >
                        <Edit2 size={14} />
                    </button>
                </div>

                {showAvatarInput && (
                    <div className="w-full mb-4 space-y-2 bg-background p-3 rounded-xl border border-borderDim animate-fade-in">
                        <input 
                            type="text" 
                            value={tempAvatar}
                            onChange={(e) => setTempAvatar(e.target.value)}
                            placeholder="URL da imagem..."
                            className="w-full bg-surface border border-borderDim rounded-lg p-2 text-xs text-txt focus:border-brand outline-none"
                        />
                        <input 
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => handleFileSelect(e, setTempAvatar)}
                        />
                        <div className="flex gap-2">
                            <button onClick={() => randomizeAvatar(setTempAvatar)} className="flex-1 bg-surfaceHighlight text-txt text-xs py-2 rounded-lg flex items-center justify-center gap-1 hover:brightness-110">
                                <RefreshCcw size={12} /> Gerar
                            </button>
                            <button onClick={() => fileInputRef.current?.click()} className="flex-1 bg-surfaceHighlight text-txt text-xs py-2 rounded-lg flex items-center justify-center gap-1 hover:brightness-110">
                                <ImageIcon size={12} /> Galeria
                            </button>
                        </div>
                        <button onClick={() => handleSave({ avatar: tempAvatar })} className="w-full bg-brand text-black text-xs py-2 rounded-lg font-bold hover:bg-brandhov mt-1">
                            Salvar Foto
                        </button>
                    </div>
                )}

                {editingName ? (
                    <div className="flex items-center gap-2 w-full max-w-[200px]">
                        <input 
                            type="text" 
                            value={tempName} 
                            onChange={(e) => setTempName(e.target.value)}
                            className="w-full bg-transparent border-b border-brand text-center text-xl font-bold text-txt outline-none pb-1"
                            autoFocus
                        />
                        <button onClick={() => handleSave({ name: tempName })} className="text-brand"><Check size={20} /></button>
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <h3 className="text-2xl font-bold text-txt">{user.name}</h3>
                        <button onClick={() => setEditingName(true)} className="text-txtMuted hover:text-txt"><Edit2 size={14} /></button>
                    </div>
                )}
                
                <div className="flex items-center gap-2 mt-2">
                    <span className={`text-[10px] font-bold px-3 py-1 rounded-full text-black bg-brand shadow-[0_0_10px_var(--brand-rgb)] shadow-brand/40`}>
                        Nível {user.mentorLevel.toUpperCase()}
                    </span>
                    <span className="text-xs text-txtMuted">Membro desde {new Date(user.joinedAt).getFullYear()}</span>
                </div>
                {/* Plan Badge */}
                <div className="mt-2">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                        user.plan === 'quarterly' || user.plan === 'annual' ? 'border-neon text-neon' : 'border-zinc-700 text-zinc-500'
                    }`}>
                        Plano {user.plan === 'free' ? 'Grátis' : user.plan === 'monthly' ? 'Mensal' : user.plan === 'quarterly' ? 'Trimestral' : 'Anual'}
                    </span>
                </div>
            </div>
        </div>
        
        {/* Income Settings */}
        <div className="bg-surface p-4 rounded-xl border border-borderDim shadow-sm">
            <h3 className="text-xs font-bold text-txtMuted uppercase mb-2 flex items-center gap-1">
                <DollarSign size={14} /> Minha Renda Mensal
            </h3>
            <p className="text-[10px] text-zinc-500 mb-3">
                Usamos isso para calcular seu limite diário seguro e definir os alertas do calendário.
            </p>
            <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-txtMuted font-bold">R$</span>
                <input 
                    type="number"
                    value={tempIncome}
                    onChange={(e) => setTempIncome(e.target.value)}
                    onBlur={handleSaveIncome}
                    className="w-full bg-background border border-borderDim rounded-xl p-3 pl-10 text-txt font-bold outline-none focus:border-brand"
                    placeholder="0.00"
                />
                <button onClick={handleSaveIncome} className="absolute right-2 top-1/2 -translate-y-1/2 bg-surfaceHighlight p-1.5 rounded-lg text-brand hover:bg-brand/10">
                    <Check size={16} />
                </button>
            </div>
        </div>

        {/* Theme & Colors */}
        <div className="space-y-4">
            <h3 className="text-sm font-bold text-txtMuted uppercase mb-3 flex items-center gap-2">
                <Palette size={16} /> Aparência
            </h3>

            <button 
                onClick={() => handleSave({ themeMode: user.themeMode === 'light' ? 'dark' : 'light' })}
                className="w-full flex items-center justify-between bg-surface p-4 rounded-xl border border-borderDim hover:border-brand transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-surfaceHighlight rounded-lg text-txt">
                        {user.themeMode === 'light' ? <Sun size={20} /> : <Moon size={20} />}
                    </div>
                    <div className="text-left">
                        <p className="font-bold text-txt">Modo {user.themeMode === 'light' ? 'Claro' : 'Escuro'}</p>
                        <p className="text-xs text-txtMuted">Alterne entre dia e noite.</p>
                    </div>
                </div>
                <div className={`text-brand`}>
                    {user.themeMode === 'light' ? <ToggleLeft size={32} className="text-txtMuted" /> : <ToggleRight size={32} />}
                </div>
            </button>

            <div className="bg-surface p-4 rounded-xl border border-borderDim">
                <p className="text-xs text-txtMuted mb-3">Cor de destaque:</p>
                <div className="flex flex-wrap gap-4 justify-center">
                    {THEMES.map((theme) => (
                        <button
                            key={theme.name}
                            onClick={() => handleSave({ themeColor: theme.color })}
                            className={`w-12 h-12 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center ${
                                user.themeColor === theme.color 
                                ? 'ring-4 ring-offset-2 ring-offset-surface ring-brand' 
                                : ''
                            }`}
                            style={{ backgroundColor: theme.color }}
                            title={theme.name}
                        >
                            {user.themeColor === theme.color && <Check size={20} className="text-black/50" />}
                        </button>
                    ))}
                </div>
            </div>
        </div>

        <div className="flex items-center justify-between bg-surface p-4 rounded-xl border border-borderDim">
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-surfaceHighlight rounded-lg">
                    {user.simpleMode ? <ToggleRight size={20} className="text-brand" /> : <ToggleLeft size={20} className="text-txtMuted" />}
                  </div>
                  <div>
                      <p className="font-bold text-txt">Modo Zen</p>
                      <p className="text-xs text-txtMuted">Interface minimalista.</p>
                  </div>
              </div>
              <button onClick={() => {
                  onToggleSimpleMode();
                  handleSave({ simpleMode: !user.simpleMode });
              }} className={`text-sm font-bold ${user.simpleMode ? 'text-brand' : 'text-txtMuted'}`}>
                  {user.simpleMode ? 'ATIVADO' : 'DESATIVADO'}
              </button>
          </div>

        <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 text-red-500 py-4 hover:bg-red-500/10 rounded-xl transition-colors border border-red-500/20">
            <LogOut size={20} />
            Sair da conta
        </button>
      </div>
  );

  const isTierLocked = user.plan === 'free' || user.plan === 'monthly';

  const renderMentorCustomization = () => (
      <div className="space-y-6 animate-fade-in relative">
          
          {isTierLocked && (
              <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 rounded-3xl border border-zinc-800 animate-fade-in">
                  <div className="bg-zinc-900 p-4 rounded-full mb-4 border border-zinc-700 shadow-2xl">
                      <Lock size={32} className="text-zinc-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Recurso Premium</h3>
                  <p className="text-zinc-300 text-sm mb-6 max-w-[250px]">
                      Evolua seus mentores e personalize sua experiência desbloqueando o plano <span className="text-neon font-bold">Trimestral</span> ou <span className="text-neon font-bold">Anual</span>.
                  </p>
                  <p className="text-[10px] text-zinc-500 mb-6">Disponível apenas para Investidores Elite.</p>
              </div>
          )}

          {/* Mentor Header Preview */}
          <div className={`bg-surface p-6 rounded-3xl border border-borderDim text-center relative overflow-hidden transition-all ${isTierLocked ? 'blur-sm opacity-50 pointer-events-none' : ''}`}>
             <div className="absolute top-0 right-0 p-3 opacity-10"><Bot size={100} /></div>
             
             <div className="relative z-10">
                 <div className="w-24 h-24 mx-auto bg-background rounded-full border-4 border-brand mb-4 overflow-hidden relative group">
                     <img src={mentorAvatar} alt="Mentor" className="w-full h-full object-cover" />
                     <button 
                        onClick={() => setShowMentorAvatarInput(!showMentorAvatarInput)}
                        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                     >
                         <Edit2 className="text-white" />
                     </button>
                 </div>

                 {showMentorAvatarInput && (
                    <div className="mb-4 bg-background p-3 rounded-xl border border-borderDim">
                         <p className="text-xs text-txtMuted mb-2">Cole um link ou escolha abaixo:</p>
                         <input 
                            type="text" 
                            value={mentorAvatar} 
                            onChange={(e) => setMentorAvatar(e.target.value)}
                            className="w-full bg-surface border border-borderDim rounded p-2 text-xs mb-2"
                            placeholder="URL..."
                         />
                         <div className="flex gap-2 justify-center mb-2 overflow-x-auto pb-2">
                             {PRESET_AVATARS.map((url, i) => (
                                 <button key={i} onClick={() => setMentorAvatar(url)} className="w-8 h-8 rounded-full overflow-hidden border hover:border-brand shrink-0">
                                     <img src={url} className="w-full h-full" />
                                 </button>
                             ))}
                         </div>
                         <button onClick={() => setShowMentorAvatarInput(false)} className="text-xs text-brand font-bold">Fechar</button>
                    </div>
                 )}

                 <input 
                    type="text" 
                    value={mentorName} 
                    onChange={(e) => setMentorName(e.target.value)}
                    className="bg-transparent text-center text-xl font-black text-txt outline-none border-b border-transparent focus:border-brand w-full"
                 />
                 <p className="text-xs text-txtMuted mt-1">Nível atual: <span className="text-brand font-bold uppercase">{user.mentorLevel}</span></p>
             </div>
          </div>

          {/* Tone Selection */}
          <div className={`space-y-3 ${isTierLocked ? 'blur-sm opacity-50 pointer-events-none' : ''}`}>
              <h3 className="text-sm font-bold text-txtMuted uppercase">Personalidade</h3>
              <div className="grid grid-cols-2 gap-3">
                  {[
                      { id: 'neutral', label: 'Neutro', icon: Meh, desc: 'Equilibrado e direto.' },
                      { id: 'funny', label: 'Engraçado', icon: Smile, desc: 'Zoeiro e leve.' },
                      { id: 'serious', label: 'Sério', icon: Brain, desc: 'Foco total em dados.' },
                      { id: 'motivational', label: 'Motivador', icon: Zap, desc: 'Energia alta.' },
                  ].map((t) => {
                      const locked = isToneLocked(t.id);
                      return (
                        <button
                            key={t.id}
                            onClick={() => !locked && setMentorTone(t.id as MentorTone)}
                            disabled={locked}
                            className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden ${
                                mentorTone === t.id 
                                ? 'bg-brand text-black border-brand shadow-lg transform scale-[1.02]' 
                                : locked
                                    ? 'bg-zinc-900 border-zinc-800 opacity-60 cursor-not-allowed'
                                    : 'bg-surface border-borderDim text-txtMuted hover:border-brand/50'
                            }`}
                        >
                            {locked && (
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center p-2 text-center backdrop-blur-[1px] z-10">
                                    <Lock size={16} className="text-zinc-400 mb-1" />
                                    <span className="text-[8px] font-bold text-zinc-300">{getLockReason(t.id)}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-2 mb-1">
                                <t.icon size={18} />
                                <span className="font-bold text-sm">{t.label}</span>
                            </div>
                            <p className={`text-[10px] ${mentorTone === t.id ? 'text-black/70' : 'text-zinc-500'}`}>{t.desc}</p>
                        </button>
                      );
                  })}
              </div>
          </div>

          {/* Live Preview */}
          <div className={`bg-[#0b141a] p-4 rounded-xl border border-zinc-800 ${isTierLocked ? 'blur-sm opacity-50 pointer-events-none' : ''}`}>
              <h3 className="text-[10px] text-zinc-500 uppercase font-bold mb-3 flex items-center gap-1">
                  <Sparkles size={10} /> Pré-visualização da Resposta
              </h3>
              <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-700 shrink-0">
                      <img src={mentorAvatar} className="w-full h-full object-cover" />
                  </div>
                  <div className="bg-zinc-800 text-white p-3 rounded-2xl rounded-tl-none text-sm leading-relaxed shadow-md">
                      {getPreviewText(user.mentorLevel, mentorTone)}
                      <span className="block text-[10px] text-zinc-500 text-right mt-1">Agora</span>
                  </div>
              </div>
          </div>

          <div className={`flex gap-3 pt-4 ${isTierLocked ? 'blur-sm opacity-50 pointer-events-none' : ''}`}>
              <button 
                onClick={resetMentor} 
                className="flex-1 py-3 rounded-xl border border-red-500/30 text-red-500 font-bold text-sm hover:bg-red-500/10 transition-colors"
              >
                  Resetar Padrão
              </button>
              <button 
                onClick={() => handleSave({ mentorName, mentorAvatar, mentorTone })} 
                className="flex-[2] py-3 rounded-xl bg-brand text-black font-bold text-sm hover:bg-brandhov transition-colors shadow-lg shadow-brand/20"
              >
                  Salvar Personalização
              </button>
          </div>
      </div>
  );

  return (
    <div className="p-6 pb-24 space-y-6 animate-slide-up bg-background min-h-screen">
      <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-txt">Perfil</h2>
          <button onClick={onBack} className="text-txtMuted hover:text-txt font-medium">Voltar</button>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-surface border border-borderDim rounded-xl">
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'settings' ? 'bg-background text-txt shadow-sm' : 'text-txtMuted hover:text-txt'}`}
          >
              Geral
          </button>
          <button 
            onClick={() => setActiveTab('mentor')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-1 ${activeTab === 'mentor' ? 'bg-background text-txt shadow-sm' : 'text-txtMuted hover:text-txt'}`}
          >
              <Bot size={14} /> Mentor
          </button>
      </div>

      {activeTab === 'settings' ? renderSettings() : renderMentorCustomization()}
    </div>
  );
};
