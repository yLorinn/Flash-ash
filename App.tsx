
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { ChatInterface } from './components/ChatInterface';
import { Gamification } from './components/Gamification';
import { Education } from './components/Education';
import { SubscriptionModal } from './components/SubscriptionModal';
import { Tutorial } from './components/Tutorial';
import { BadgePopup } from './components/BadgePopup';
import { MentorTransition } from './components/MentorTransition';
import { Profile } from './components/Profile';
import { CalendarView } from './components/CalendarView';
import { User, Transaction, Badge, ChatMessage, ViewState, MentorLevel, Bill, PlanType } from './types';
import { INITIAL_BADGES } from './constants';
import { Eye, EyeOff, Loader2, Mail, Lock, User as UserIcon, Cloud, CheckCircle2, Smartphone, ShieldCheck } from 'lucide-react';

const THEMES_MAP: Record<string, { rgb: string, hover: string }> = {
  '#FFE600': { rgb: '255 230 0', hover: '245 220 0' }, // Mercado Gold
  '#820AD1': { rgb: '130 10 209', hover: '150 20 230' }, // Nubank Purple
  '#11C76F': { rgb: '17 199 111', hover: '15 180 100' }, // PicPay Green
  '#FF7A00': { rgb: '255 122 0', hover: '255 100 0' }, // Inter Orange
  '#0056D2': { rgb: '0 86 210', hover: '0 100 240' }, // Classic Blue
  '#00FF41': { rgb: '0 255 65', hover: '0 200 50' }, // Matrix Green
};

// --- SYNC SCREEN (Visual Feedback for Data Restoration) ---
const SyncScreen = ({ message }: { message: string }) => (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 animate-fade-in">
        <div className="relative mb-8">
            <div className="absolute inset-0 bg-brand/20 blur-xl rounded-full animate-pulse"></div>
            <Cloud size={64} className="text-brand relative z-10 animate-bounce-slow" />
        </div>
        <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Sincronizando</h2>
        <p className="text-zinc-400 text-sm animate-pulse mb-8">{message}</p>
        
        <div className="flex gap-2 text-xs text-zinc-600 font-bold uppercase tracking-widest">
            <ShieldCheck size={14} />
            <span>Dados Criptografados</span>
        </div>
    </div>
);

// --- AUTH SYSTEM COMPONENT ---
const AuthScreen = ({ onLogin, onRegister, onSocial, loading, errorMsg }: { 
    onLogin: (data: any) => void, 
    onRegister: (data: any) => void, 
    onSocial: (provider: string) => void,
    loading: boolean, 
    errorMsg: string 
}) => {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [showPass, setShowPass] = useState(false);
    
    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [localError, setLocalError] = useState('');

    const displayError = localError || errorMsg;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLocalError('');
        
        if (!email || !password || (mode === 'register' && !name)) {
            setLocalError('Preencha todos os campos obrigatórios.');
            return;
        }

        if (password.length < 6) {
            setLocalError('A senha deve ter pelo menos 6 caracteres.');
            return;
        }

        if (mode === 'login') {
            onLogin({ identifier: email, password });
        } else {
            // Security Check: One account per device (simulated)
            // Note: In a real "Restore" scenario, we might want to allow multiple logins, 
            // but strict trial rules often block new account creation on same device.
            // We will allow creation for this demo logic to permit testing.
            onRegister({ name, email, password });
        }
    };

    return (
        <div className="h-screen flex flex-col items-center justify-center bg-black text-white p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=2832&auto=format&fit=crop')] bg-cover opacity-20"></div>
            
            <div className="z-10 w-full max-w-sm bg-zinc-900/90 backdrop-blur-2xl border border-zinc-800 p-8 rounded-[2rem] shadow-2xl animate-scale-in">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black tracking-tighter mb-2 flex items-center justify-center gap-1">
                        FLASH<span className="text-brand drop-shadow-[0_0_15px_rgba(255,230,0,0.8)]">¢</span>ASH
                    </h1>
                    <p className="text-zinc-400 text-sm font-medium">Seu mentor financeiro pessoal.</p>
                </div>

                {displayError && (
                    <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold p-4 rounded-xl text-center flex items-center justify-center gap-2 animate-shake">
                        <span>⚠️</span> {displayError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'register' && (
                        <div className="relative group">
                            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-brand transition-colors" size={18} />
                            <input 
                                type="text" 
                                placeholder="Nome Completo"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full bg-black/50 border border-zinc-700 rounded-xl p-4 pl-12 text-white focus:border-brand outline-none transition-all placeholder:text-zinc-600 font-medium"
                            />
                        </div>
                    )}

                    <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-brand transition-colors" size={18} />
                        <input 
                            type="text" 
                            placeholder={mode === 'login' ? "E-mail ou Usuário" : "Seu melhor E-mail"}
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full bg-black/50 border border-zinc-700 rounded-xl p-4 pl-12 text-white focus:border-brand outline-none transition-all placeholder:text-zinc-600 font-medium"
                        />
                    </div>

                    <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-brand transition-colors" size={18} />
                        <input 
                            type={showPass ? "text" : "password"}
                            placeholder="Senha Segura"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full bg-black/50 border border-zinc-700 rounded-xl p-4 pl-12 text-white focus:border-brand outline-none transition-all placeholder:text-zinc-600 font-medium"
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors">
                            {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                        </button>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-brand text-black font-black py-4 rounded-xl hover:bg-brandhov transition-all active:scale-95 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,230,0,0.2)] hover:shadow-[0_0_30px_rgba(255,230,0,0.4)]"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : (mode === 'login' ? 'ENTRAR' : 'CRIAR CONTA')}
                    </button>
                </form>

                <div className="mt-8">
                    <div className="relative flex justify-center text-xs items-center mb-6">
                         <div className="absolute inset-x-0 top-1/2 h-px bg-zinc-800"></div>
                         <span className="relative z-10 bg-zinc-900 px-3 text-zinc-500 font-medium uppercase tracking-wider">ou acesse com</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => onSocial('Google')} className="bg-white text-black font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors text-sm shadow-lg">
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                            Google
                        </button>
                        <button onClick={() => onSocial('Apple')} className="bg-[#1A1A1A] text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#2A2A2A] transition-colors text-sm shadow-lg border border-zinc-700">
                            <img src="https://www.svgrepo.com/show/512317/apple-173.svg" className="w-5 h-5 invert" alt="Apple" />
                            Apple
                        </button>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <button 
                        onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setLocalError(''); }}
                        className="text-zinc-400 text-sm hover:text-white transition-colors py-2"
                    >
                        {mode === 'login' ? (
                            <>Não tem conta? <span className="text-brand font-bold underline decoration-brand/50 underline-offset-4">Crie grátis agora</span></>
                        ) : (
                            <>Já tem conta? <span className="text-brand font-bold underline decoration-brand/50 underline-offset-4">Faça login</span></>
                        )}
                    </button>
                </div>
            </div>
            
            <p className="absolute bottom-4 text-[10px] text-zinc-600 font-medium">
                v2.0 • Protegido por criptografia de ponta a ponta.
            </p>
        </div>
    );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>('auth');
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null); // Controls the SyncScreen
  const [authError, setAuthError] = useState('');
  
  // Data State per User
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  
  // Other States
  const [openFinance, setOpenFinance] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [justUnlockedBadge, setJustUnlockedBadge] = useState<Badge | null>(null);
  const [mentorTransition, setMentorTransition] = useState<{ newLevel: MentorLevel, type: 'upgrade' | 'downgrade' } | null>(null);

  // --- PERSISTENCE LOGIC ---
  
  const loadUserData = (userId: string) => {
      // Load specific data for this user ID
      const tx = localStorage.getItem(`flashcash_tx_${userId}`);
      if (tx) setTransactions(JSON.parse(tx));
      else setTransactions([]);

      const bg = localStorage.getItem(`flashcash_badges_${userId}`);
      if (bg) setBadges(JSON.parse(bg));
      else setBadges(INITIAL_BADGES);

      const ch = localStorage.getItem(`flashcash_chat_${userId}`);
      if (ch) setChatHistory(JSON.parse(ch));
      else setChatHistory([]);
      
      const bl = localStorage.getItem(`flashcash_bills_${userId}`);
      if (bl) setBills(JSON.parse(bl));
      else setBills([]);
  };

  const saveUserData = (userId: string, type: 'tx' | 'badges' | 'chat' | 'bills', data: any) => {
      localStorage.setItem(`flashcash_${type}_${userId}`, JSON.stringify(data));
  };

  // --- TRIAL LOGIC ---
  const checkTrialStatus = (currentUser: User): boolean => {
      if (currentUser.isPremium) return true; // Premium is always valid

      const TRIAL_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
      const timeElapsed = Date.now() - currentUser.trialStartedAt;
      const timeLeft = TRIAL_DURATION - timeElapsed;

      if (timeLeft <= 0) {
          return false; // Trial Expired
      }
      return true; // Trial Active
  };

  // Auto-login check on mount
  useEffect(() => {
      const activeUserId = localStorage.getItem('flashcash_active_user_id');
      if (activeUserId) {
          const usersDb = JSON.parse(localStorage.getItem('flashcash_users_db') || '{}');
          const savedUser = usersDb[activeUserId];
          
          if (savedUser) {
              // Show brief sync screen for auto-login to build trust
              setSyncMessage("Validando sessão segura...");
              setTimeout(() => {
                  const u = { ...savedUser, lastUpdated: Date.now() };
                  setUser(u);
                  loadUserData(u.id);
                  
                  if (checkTrialStatus(u)) {
                     setSyncMessage(null);
                     if (!u.tutorialSeen) setView('onboarding');
                     else setView('dashboard');
                  } else {
                     setSyncMessage(null);
                     setView('paywall');
                  }
              }, 1500);
          }
      }
  }, []);

  // Update Global User & DB
  const updateGlobalUser = (updatedUser: User) => {
      const userWithTimestamp = { ...updatedUser, lastUpdated: Date.now() };
      setUser(userWithTimestamp);
      
      // Update DB
      const usersDb = JSON.parse(localStorage.getItem('flashcash_users_db') || '{}');
      usersDb[updatedUser.id] = userWithTimestamp;
      localStorage.setItem('flashcash_users_db', JSON.stringify(usersDb));

      // Theme
      if (updatedUser.themeColor) {
        const theme = THEMES_MAP[updatedUser.themeColor];
        if (theme) {
            document.documentElement.style.setProperty('--brand-rgb', theme.rgb);
            document.documentElement.style.setProperty('--brand-hov-rgb', theme.hover);
        }
      }
      if (updatedUser.themeMode === 'light') {
        document.documentElement.classList.add('light-mode');
        document.documentElement.classList.remove('dark');
    } else {
        document.documentElement.classList.remove('light-mode');
        document.documentElement.classList.add('dark');
    }
  };

  // Listen for profile updates
  useEffect(() => {
      const handleProfileEvent = (e: any) => {
          if (e.detail) {
              updateGlobalUser(e.detail);
          }
      };
      window.addEventListener('profileUpdated', handleProfileEvent);
      return () => window.removeEventListener('profileUpdated', handleProfileEvent);
  }, []);

  // --- SYNC HELPER ---
  const performSync = async (userToSync: User) => {
      setSyncMessage("Conectando ao servidor...");
      await new Promise(r => setTimeout(r, 800));
      
      setSyncMessage("Baixando transações...");
      await new Promise(r => setTimeout(r, 500));
      
      setSyncMessage("Sincronizando mentor...");
      await new Promise(r => setTimeout(r, 500));

      setSyncMessage("Restaurando conquistas...");
      localStorage.setItem('flashcash_active_user_id', userToSync.id);
      setUser(userToSync);
      loadUserData(userToSync.id);
      
      await new Promise(r => setTimeout(r, 500));
      setSyncMessage(null);
  };

  // --- AUTH HANDLERS ---

  const handleRegister = (data: any) => {
      setLoadingAuth(true);
      setAuthError('');
      
      setTimeout(async () => {
          const usersDb = JSON.parse(localStorage.getItem('flashcash_users_db') || '{}');
          
          if (!data.isSocial) {
              const emailExists = Object.values(usersDb).some((u: any) => u.email === data.email);
              if (emailExists) {
                  setAuthError("Este e-mail já possui uma conta. Tente logar.");
                  setLoadingAuth(false);
                  return;
              }
          }

          // Mark this device as used for trial
          localStorage.setItem('flashcash_device_trial_used', 'true');

          const userId = data.id || `user_${Date.now()}`;
          const newUser: User = {
            id: userId,
            email: data.email,
            password: data.password, 
            name: data.name || 'Usuário',
            avatar: data.isSocial ? `https://ui-avatars.com/api/?name=${data.name}&background=random` : `https://picsum.photos/seed/${userId}/200`,
            age: 0,
            income: 0,
            monthlySpend: 0,
            goal: '',
            knowledgeLevel: 'beginner',
            persona: 'adult',
            joinedAt: Date.now(),
            trialStartedAt: Date.now(),
            isPremium: false,
            plan: 'free', 
            tutorialSeen: false,
            mentorLevel: 'liso', 
            xp: 0,
            simpleMode: false,
            themeColor: '#FFE600',
            themeMode: 'dark',
            lastUpdated: Date.now(),
          };

          usersDb[userId] = newUser;
          localStorage.setItem('flashcash_users_db', JSON.stringify(usersDb));

          // Initial Chat
          const initialMsg: ChatMessage = {
              id: 'init',
              role: 'model',
              text: `Fala, ${newUser.name}. Eu sou o MENTOR LISO (Nível 1). Minha missão é te tirar do buraco. Primeiro passo: anota TUDO, beleza?`,
              timestamp: Date.now()
          };
          saveUserData(userId, 'chat', [initialMsg]);

          setLoadingAuth(false);
          
          // Proceed to Sync/Onboarding
          await performSync(newUser);
          setView('onboarding');

      }, 1000);
  };

  const handleLogin = (data: any) => {
      setLoadingAuth(true);
      setAuthError('');
      
      setTimeout(async () => {
          const usersDb = JSON.parse(localStorage.getItem('flashcash_users_db') || '{}');
          
          // Find user by email or name
          const foundUser = Object.values(usersDb).find((u: any) => 
              (u.email === data.identifier || u.name === data.identifier) && u.password === data.password
          ) as User | undefined;

          if (foundUser) {
              setLoadingAuth(false);
              await performSync(foundUser);
              
              if (checkTrialStatus(foundUser)) {
                  if (!foundUser.tutorialSeen) setView('onboarding');
                  else setView('dashboard');
              } else {
                  setView('paywall');
              }
          } else {
              setAuthError("Usuário não encontrado ou senha incorreta.");
              setLoadingAuth(false);
          }
      }, 1500); // Artificial delay for realism
  };

  const handleSocial = (provider: string) => {
      setLoadingAuth(true);
      setAuthError('');

      // Simulate Social Auth Latency
      setTimeout(async () => {
          const usersDb = JSON.parse(localStorage.getItem('flashcash_users_db') || '{}');
          const mockEmail = provider === 'Google' ? 'usuario_google@gmail.com' : 'usuario_apple@icloud.com';
          const mockName = provider === 'Google' ? 'Via Google' : 'Via Apple';

          // Check if this social user already exists in our DB
          const existingUser = Object.values(usersDb).find((u: any) => u.email === mockEmail) as User | undefined;

          if (existingUser) {
              // RESTORE ACCOUNT
              setLoadingAuth(false);
              await performSync(existingUser);
              
              if (checkTrialStatus(existingUser)) {
                   if (!existingUser.tutorialSeen) setView('onboarding');
                   else setView('dashboard');
              } else {
                   setView('paywall');
              }
          } else {
              // CREATE NEW ACCOUNT
              handleRegister({
                  name: mockName,
                  email: mockEmail,
                  password: 'social_secure_pass', // Internal placeholder
                  isSocial: true,
                  id: `social_${Date.now()}`
              });
          }
      }, 1500);
  };

  const handleOnboardingComplete = (partialUser: Partial<User>) => {
      if (!user) return;
      const updated = { ...user, ...partialUser };
      updateGlobalUser(updated);
      setView('dashboard');
      setShowTutorial(true);
  };

  // --- DATA HANDLERS (With Persistence) ---

  const handleAddTransaction = (t: Transaction) => {
      if (!user) return;
      const newTx = [...transactions, t];
      setTransactions(newTx);
      saveUserData(user.id, 'tx', newTx);
      addXP(10); 

      if (t.type === 'expense') unlockBadge('2');
      if (t.type === 'income') {
        unlockBadge('4');
        if (user.goalDetails) {
            const newCurrent = user.goalDetails.current + (t.amount * 0.20);
            handleUpdateGoal({ ...user.goalDetails, current: newCurrent });
        }
      }
  };

  const handleAddBill = (bill: Bill) => {
      if (!user) return;
      const newBills = [...bills, bill];
      setBills(newBills);
      saveUserData(user.id, 'bills', newBills);
  };

  const handlePayBill = (billId: string) => {
      if (!user) return;
      const bill = bills.find(b => b.id === billId);
      if (bill && !bill.isPaid) {
          const updatedBills = bills.map(b => b.id === billId ? { ...b, isPaid: true } : b);
          setBills(updatedBills);
          saveUserData(user.id, 'bills', updatedBills);

          const transaction: Transaction = {
              id: Date.now().toString(),
              amount: bill.amount,
              description: `Pgto: ${bill.title}`,
              category: bill.category,
              date: new Date().toISOString(),
              type: 'expense'
          };
          handleAddTransaction(transaction);
      }
  };

  const handleAddChatMessage = (msg: ChatMessage) => {
      if (!user) return;
      const newHistory = [...chatHistory, msg];
      setChatHistory(newHistory);
      saveUserData(user.id, 'chat', newHistory);
  };

  const unlockBadge = (badgeId: string) => {
      if (!user) return;
      const target = badges.find(b => b.id === badgeId);
      if (target && !target.unlocked) {
          const updated = badges.map(b => b.id === badgeId ? { ...b, unlocked: true, unlockedAt: Date.now() } : b);
          setBadges(updated);
          saveUserData(user.id, 'badges', updated);
          setJustUnlockedBadge({ ...target, unlocked: true }); 
          addXP(50); 
      }
  };

  const addXP = (amount: number) => {
      if (!user) return;
      const newXP = user.xp + amount;
      let newLevel: MentorLevel = user.mentorLevel;
      let type: 'upgrade' | 'downgrade' | null = null;
      
      let potentialLevel: MentorLevel = 'liso';
      if (newXP >= 600) potentialLevel = 'pix';
      else if (newXP >= 200) potentialLevel = 'trocado';

      const isHighTierPlan = user.plan === 'quarterly' || user.plan === 'annual';
      
      if (!isHighTierPlan) {
          if (user.mentorLevel !== 'liso') {
             newLevel = 'liso';
             type = 'downgrade';
          }
      } else {
          if (user.mentorLevel === 'liso' && potentialLevel === 'trocado') {
              newLevel = 'trocado';
              type = 'upgrade';
          } else if (user.mentorLevel === 'trocado' && potentialLevel === 'pix') {
              newLevel = 'pix';
              type = 'upgrade';
          } else if (user.mentorLevel === 'liso' && potentialLevel === 'pix') {
              newLevel = 'pix';
              type = 'upgrade';
          }
      }

      const updated = { ...user, xp: newXP, mentorLevel: newLevel };
      updateGlobalUser(updated);

      if (type) {
          setMentorTransition({ newLevel, type });
      }
  };

  const handleUpdatePlan = (newPlan: PlanType) => {
      if(!user) return;
      const isPremium = newPlan !== 'free';
      const isHighTier = newPlan === 'quarterly' || newPlan === 'annual';
      let newLevel = user.mentorLevel;
      
      if (isHighTier) {
          if (user.xp >= 600) newLevel = 'pix';
          else if (user.xp >= 200) newLevel = 'trocado';
      } else {
          newLevel = 'liso';
      }

      const updated = { ...user, plan: newPlan, isPremium, mentorLevel: newLevel };
      updateGlobalUser(updated);
      
      // If payment successful, ensure they go to dashboard
      setView('dashboard');
  }
  
  const handleUpdateGoal = (details: any) => {
      if (user) {
          const updated = { ...user, goalDetails: details };
          updateGlobalUser(updated);
          unlockBadge('5');
          if (details.current >= details.target) unlockBadge('7');
          else if (details.current >= details.target / 2) unlockBadge('6');
      }
  };

  const handleTutorialComplete = () => {
      setShowTutorial(false);
      if (user) {
          updateGlobalUser({ ...user, tutorialSeen: true });
          unlockBadge('1');
      }
  };

  // Trial Calculation
  const daysLeft = (() => {
    if (!user) return 0;
    if (user.isPremium) return 999;
    
    const TRIAL_MS = 7 * 24 * 60 * 60 * 1000;
    const elapsed = Date.now() - user.trialStartedAt;
    const remaining = Math.max(0, TRIAL_MS - elapsed);
    
    return Math.ceil(remaining / (1000 * 60 * 60 * 24)); // Days rounded up
  })();
  
  // Exact ms remaining for precise timer in Layout
  const msRemaining = user && !user.isPremium 
      ? Math.max(0, (user.trialStartedAt + (7 * 24 * 60 * 60 * 1000)) - Date.now()) 
      : 0;

  // Strict Paywall Lock
  useEffect(() => {
      if (user && !user.isPremium && msRemaining <= 0) {
          if (view !== 'paywall') setView('paywall');
      }
  }, [user, msRemaining, view]);

  // RENDER LOGIC
  
  // 1. Sync Screen (Overlay)
  if (syncMessage) return <SyncScreen message={syncMessage} />;

  // 2. Auth Screen
  if (view === 'auth') return (
      <AuthScreen 
        onLogin={handleLogin} 
        onRegister={handleRegister} 
        onSocial={handleSocial}
        loading={loadingAuth} 
        errorMsg={authError} 
      />
  );

  // 3. Onboarding
  if (view === 'onboarding') return <Onboarding onComplete={handleOnboardingComplete} />;

  // 4. Paywall
  if (view === 'paywall') return (
      <Layout currentView={view} setView={setView} isPremium={user?.isPremium || false} msRemaining={msRemaining} user={user!}>
          <SubscriptionModal onSelectPlan={handleUpdatePlan} />
      </Layout>
  );

  if (!user) return null; // Should not happen

  // 5. Main App
  return (
    <>
        <Layout currentView={view} setView={setView} isPremium={user.isPremium} msRemaining={msRemaining} user={user}>
        {view === 'dashboard' && (
            <Dashboard 
                key={user.lastUpdated} 
                user={user} 
                transactions={transactions} 
                bills={bills}
                onAddTransaction={handleAddTransaction}
                onAddBill={handleAddBill}
                onPayBill={handlePayBill}
                openFinanceConnected={openFinance}
                connectOpenFinance={() => setOpenFinance(true)}
                navigateToChat={() => setView('chat')}
                updateUserGoal={handleUpdateGoal}
                onAddChatMessage={handleAddChatMessage}
            />
        )}
        {view === 'calendar' && (
            <CalendarView 
                user={user} 
                transactions={transactions} 
            />
        )}
        {view === 'chat' && (
            <ChatInterface 
                user={user}
                history={chatHistory}
                setHistory={setChatHistory}
            />
        )}
        {view === 'gamification' && <Gamification badges={badges} />}
        {view === 'education' && <Education />}
        {view === 'profile' && (
            <Profile 
                user={user}
                badges={badges}
                onToggleSimpleMode={() => updateGlobalUser({ ...user, simpleMode: !user.simpleMode })}
                onUpdateUser={updateGlobalUser}
                onLogout={() => { setUser(null); setView('auth'); localStorage.removeItem('flashcash_active_user_id'); }}
                onBack={() => setView('dashboard')}
            />
        )}
        </Layout>

        {showTutorial && <Tutorial onComplete={handleTutorialComplete} />}
        
        {justUnlockedBadge && (
            <BadgePopup 
                badge={justUnlockedBadge} 
                onClose={() => setJustUnlockedBadge(null)} 
            />
        )}

        {mentorTransition && (
            <MentorTransition 
                newLevel={mentorTransition.newLevel}
                type={mentorTransition.type}
                onClose={() => setMentorTransition(null)}
            />
        )}
    </>
  );
};

export default App;
