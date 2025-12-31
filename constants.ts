import { Badge } from './types';
import { BookOpen, PiggyBank, Target, TrendingUp, Wallet, Award, CreditCard, Lock, ShieldCheck } from 'lucide-react';

export const PLANS = {
  monthly: {
    price: 19.90,
    firstMonth: 9.90,
    link: 'https://pay.kiwify.com.br/mhODzoV'
  },
  quarterly: {
    price: 49.90,
    firstMonth: 29.90,
    link: 'https://pay.kiwify.com.br/jKqjeip'
  },
  annual: {
    price: 169.00,
    firstMonth: 127.00,
    link: 'https://pay.kiwify.com.br/jEburBr'
  }
};

export const INITIAL_BADGES: Badge[] = [
  // Start
  { id: '1', name: 'Início da Jornada', icon: '🚀', description: 'Criou sua conta no FLASH¢ASH.', unlocked: true, category: 'streak' },
  
  // Savings / Action
  { id: '2', name: 'Primeiro Registro', icon: '📝', description: 'Registrou o primeiro gasto.', unlocked: false, category: 'savings' },
  { id: '3', name: 'Mão de Vaca', icon: '🤐', description: 'Ficou 1 dia sem gastar nada.', unlocked: false, category: 'savings' },
  { id: '4', name: 'Investidor Jr.', icon: '📈', description: 'Registrou uma entrada de dinheiro.', unlocked: false, category: 'savings' },
  
  // Goals
  { id: '5', name: 'Foco Total', icon: '🎯', description: 'Definiu um Objetivo Grande.', unlocked: false, category: 'savings' },
  { id: '6', name: 'Meio Caminho', icon: '🏃', description: 'Atingiu 50% do seu objetivo.', unlocked: false, category: 'savings' },
  { id: '7', name: 'Conquistador', icon: '🏆', description: 'Concluiu um objetivo financeiro.', unlocked: false, category: 'savings' },

  // Education
  { id: '8', name: 'Curioso', icon: '👀', description: 'Assistiu 1 vídeo educativo.', unlocked: false, category: 'learning' },
  { id: '9', name: 'Sábio', icon: '🧠', description: 'Assistiu a 3 vídeos educativos.', unlocked: false, category: 'learning' },

  // Streaks
  { id: '10', name: 'Disciplina de Ferro', icon: '⛓️', description: 'Entrou no app 7 dias seguidos.', unlocked: false, category: 'streak' },
  { id: '11', name: 'Lenda Urbana', icon: '👑', description: '30 dias de controle total.', unlocked: false, category: 'streak' },
];

export const VIDEOS = [
  { id: '1', title: 'A Regra 50/30/20', thumbnail: 'https://picsum.photos/300/180?random=1', duration: '10:05' },
  { id: '2', title: 'Como sair das dívidas', thumbnail: 'https://picsum.photos/300/180?random=2', duration: '15:30' },
  { id: '3', title: 'Começando a investir', thumbnail: 'https://picsum.photos/300/180?random=3', duration: '08:45' },
  { id: '4', title: 'Mentalidade Milionária', thumbnail: 'https://picsum.photos/300/180?random=4', duration: '12:20' },
];

export const DEFAULT_CATEGORIES = ['Alimentação', 'Transporte', 'Lazer', 'Moradia', 'Educação', 'Saúde', 'Outros'];

export const BIG_GOALS = [
  { name: 'Reserva de Emergência', amount: 3000, months: 6 },
  { name: 'iPhone Novo', amount: 5000, months: 10 },
  { name: 'Viagem dos Sonhos', amount: 10000, months: 12 },
  { name: 'Limpar Nome', amount: 2000, months: 4 },
];
