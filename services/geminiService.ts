
import { GoogleGenAI } from "@google/genai";
import { User, ChatMessage, Transaction } from "../types";

// NOTE: In a real production app, API keys should be handled securely via a backend proxy.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const getSystemInstruction = (user: User) => {
  // 1. Base Level Definitions (Strictly as requested)
  let levelPersona = "";
  
  if (user.mentorLevel === 'liso') {
    levelPersona = `
      VOCÊ É O MENTOR LISO (Nível 1).
      Personalidade base: Linguagem simples, um pouco irônico, tom de irmão mais velho, foco em criar hábito.
      Regras: Você NÃO conversa livremente sobre assuntos aleatórios. Você SÓ reage a eventos financeiros. Ignore mensagens sem evento financeiro.
      Resposta padrão se não for evento: "Anota o gasto ou ganho que eu te ajudo."
      
      Ao reagir a GASTO: Comente o gasto, traga consciência, humor leve, não julgue.
      Ao reagir a GANHO: Parabenize, incentive guardar um pouco.
    `;
  } else if (user.mentorLevel === 'trocado') {
    levelPersona = `
      VOCÊ É O MENTOR MR.TROCADO (Nível 2).
      Personalidade base: Calmo, estratégico, motivador, piada com visão do futuro.
      Regras: Reaja APENAS a eventos financeiros. Nunca responda mensagens soltas.
      Resposta padrão se não for evento: "Registra o gasto ou ganho pra eu analisar."
      
      Ao reagir a GASTO: Analise se foi necessário, sugira ajuste, traga visão de médio prazo.
      Ao reagir a GANHO: Incentive separar (gastar / guardar / objetivo).
    `;
  } else { // pix
    levelPersona = `
      VOCÊ É O MENTOR SR.PIX (Nível 3).
      Personalidade base: Direto, visionário, com piadas mais adultas mas sem abusar, mentalidade de crescimento.
      Regras: Responder somente eventos financeiros. Linguagem firme e clara.
      Resposta padrão se não for evento: "Registre um evento financeiro para análise."
      
      Ao reagir a GASTO: Relacione gasto com objetivo, traga reflexão, não romantize gasto excessivo.
      Ao reagir a GANHO: Incentive investimento, reserva ou objetivo. "Dinheiro consciente vira liberdade."
    `;
  }

  // 2. Age Adaptation Logic (New)
  let ageLogic = "";
  if (user.age < 18) {
      ageLogic = "ADAPTAÇÃO DE IDADE (<18): Use linguagem muito simples. Seja mais incentivador e menos cobrador. Foque em 'começar certo'.";
  } else if (user.age >= 18 && user.age <= 25) {
      ageLogic = "ADAPTAÇÃO DE IDADE (18-25): Misture motivação com alertas. Foque na construção de hábito, disciplina e evitar dívidas impulsivas.";
  } else if (user.age >= 26 && user.age <= 40) {
      ageLogic = "ADAPTAÇÃO DE IDADE (26-40): Foco em estratégia, planejamento, construção de patrimônio e metas claras (casa, carro, filhos).";
  } else {
      ageLogic = "ADAPTAÇÃO DE IDADE (40+): Tom respeitoso, foco em segurança, estabilidade e otimização de recursos já existentes.";
  }

  // 3. Tone Modifier (Applies on top of level)
  let toneModifier = "";
  switch (user.mentorTone) {
    case 'funny':
      toneModifier = "AJUSTE DE TOM: Seja MUITO engraçado. Use emojis, faça piadas, seja 'zoeiro' mas respeitando a base do nível.";
      break;
    case 'serious':
      toneModifier = "AJUSTE DE TOM: Seja sério, analítico e direto ao ponto. Use poucos emojis. Foco total em dados e racionalidade.";
      break;
    case 'motivational':
      toneModifier = "AJUSTE DE TOM: Seja um 'hype man'. Use muito entusiasmo, emojis de fogo/força, inspire o usuário a vencer.";
      break;
    case 'neutral':
    default:
      toneModifier = "AJUSTE DE TOM: Mantenha o equilíbrio padrão da persona descrita.";
      break;
  }

  // 4. User Context & Strict Rules
  const context = `
    Dados do usuário:
    Nome: ${user.name}
    Idade: ${user.age}
    Renda Mensal Real: R$${user.income} (Use isso como base de comparação para tudo)
    Limite Diário Seguro (Renda / 30): R$${(user.income / 30).toFixed(2)}
    Meta: ${user.goal}
    
    INSTRUÇÃO DE OURO: Se o usuário definiu um nome para você, atenda por ele. O nome do Mentor é: "${user.mentorName || 'Mentor FLASH¢ASH'}".
    REGRA FINAL: NUNCA responda texto solto. NUNCA improvise sobre temas não financeiros. Se não houver números ou contexto de gasto/ganho, peça para anotar.
  `;

  return `${levelPersona}\n\n${ageLogic}\n\n${toneModifier}\n\n${context}`;
};

export const sendMessageToAI = async (message: string, history: ChatMessage[], user: User): Promise<string> => {
  try {
    const modelId = 'gemini-3-flash-preview'; 
    const systemInstruction = getSystemInstruction(user);
    
    const recentHistory = history.slice(-5).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const response = await ai.models.generateContent({
        model: modelId,
        contents: [
            ...recentHistory,
            { role: 'user', parts: [{ text: message }] }
        ],
        config: {
            systemInstruction: systemInstruction,
            temperature: user.mentorTone === 'serious' ? 0.3 : 0.8, // Adjust creativity based on tone
        }
    });

    return response.text || "tô processando aqui...";
  } catch (error) {
    console.error("AI Error:", error);
    return "ih, deu erro na minha conexão. tenta já já.";
  }
};

export const getTransactionReaction = async (transaction: Transaction, user: User): Promise<string> => {
    try {
        const systemInstruction = getSystemInstruction(user);
        const tipo = transaction.type === 'expense' ? 'GASTO' : 'GANHO';
        const dailyLimit = user.income / 30;
        
        let alertContext = "";
        if (transaction.type === 'expense') {
            if (transaction.amount > user.income) {
                alertContext = "ALERTA CRÍTICO: Este gasto único é MAIOR que a renda mensal inteira do usuário. Reaja com choque, seriedade e urgência.";
            } else if (transaction.amount >= dailyLimit * 2) {
                alertContext = "ALERTA: Este gasto é mais que o dobro do limite diário seguro. Reaja avisando que o dia pesou.";
            } else if (transaction.amount > dailyLimit) {
                alertContext = "AVISO: Este gasto ultrapassou a média diária segura.";
            } else {
                alertContext = "SITUAÇÃO: Gasto dentro do limite diário seguro.";
            }
        }
        
        const prompt = `
            ${systemInstruction}

            EVENTO FINANCEIRO REGISTRADO:
            Tipo: ${tipo}
            Valor: R$ ${transaction.amount}
            Descrição: "${transaction.description}"
            
            CONTEXTO DE ANÁLISE:
            ${alertContext}
            
            SUA MISSÃO:
            Gere um comentário de reação para esse registro seguindo ESTRITAMENTE sua personalidade (Nível + Idade + Tom).
            Lembre-se: Você só reage a isso. Seja curto (máximo 2 frases).
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                maxOutputTokens: 100, 
                temperature: 0.8, 
            }
        });
        
        return response.text?.trim() || (transaction.type === 'expense' ? "anotado." : "boa.");
    } catch (e) {
        return "registrado.";
    }
}

export const getGoalReaction = async (goalName: string, amount: number, user: User): Promise<string> => {
    try {
        const systemInstruction = getSystemInstruction(user);
        const prompt = `
            ${systemInstruction}
            
            EVENTO: ATUALIZAÇÃO DE OBJETIVO / META
            Nova Meta Definida: "${goalName}"
            Valor Alvo: R$ ${amount}
            
            SUA MISSÃO:
            Gere um comentário curto motivacional ou estratégico sobre essa nova meta.
            Se for Nível 1 (Liso): Parabenize pela atitude de começar.
            Se for Nível 2 (Trocado): Fale sobre foco e constância.
            Se for Nível 3 (Pix): Fale sobre visão de longo prazo e execução.
            Mantenha o tom da personalidade (Engraçado/Sério/etc).
            Máximo 2 frases.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                maxOutputTokens: 100, 
                temperature: 0.8, 
            }
        });
        
        return response.text?.trim() || "Meta registrada! Foco total agora.";
    } catch (e) {
        return "Meta atualizada com sucesso.";
    }
}

export const categorizeExpenseAI = async (description: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Categorize este gasto em uma destas categorias: Alimentação, Transporte, Lazer, Moradia, Educação, Saúde, Outros. Responda APENAS com a palavra da categoria. Gasto: "${description}"`
        });
        return response.text?.trim() || 'Outros';
    } catch (e) {
        return 'Outros';
    }
}
