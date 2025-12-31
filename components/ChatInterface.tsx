
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, User } from '../types';
import { sendMessageToAI } from '../services/geminiService';
import { Send, Bot, User as UserIcon } from 'lucide-react';

interface ChatProps {
  user: User;
  history: ChatMessage[];
  setHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export const ChatInterface: React.FC<ChatProps> = ({ user, history, setHistory }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text: input,
        timestamp: Date.now()
    };

    setHistory(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const responseText = await sendMessageToAI(input, history, user);

    const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
    };

    setHistory(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
      }
  };

  const mentorName = user.mentorName || 'Mentor FLASH¢ASH';
  // Fallback to bot icon if no custom avatar
  const hasCustomAvatar = !!user.mentorAvatar;

  return (
    <div className="flex flex-col h-full bg-[#0b141a]"> {/* WhatsApp Dark Background colorish */}
      {/* Header */}
      <div className="p-3 bg-zinc-900 border-b border-zinc-800 flex items-center gap-3 shadow-md z-10">
        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-white border border-zinc-700 overflow-hidden">
            {hasCustomAvatar ? (
                <img src={user.mentorAvatar} alt="Mentor" className="w-full h-full object-cover" />
            ) : (
                <Bot size={24} className="text-neon" />
            )}
        </div>
        <div>
            <h3 className="font-bold text-white text-sm">{mentorName}</h3>
            <p className="text-[10px] text-neon flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-neon rounded-full animate-pulse"></span>
                Online • {user.mentorLevel.toUpperCase()}
            </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative" ref={scrollRef}>
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
            style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")' }}>
        </div>

        {/* Intro Message */}
        {history.length === 0 && (
            <div className="flex justify-center mb-8">
                <div className="bg-zinc-900 text-zinc-400 text-xs px-4 py-2 rounded-lg shadow-sm border border-zinc-800 text-center max-w-[80%]">
                    🔒 As mensagens são protegidas. Converse com {mentorName} para organizar finanças.
                </div>
            </div>
        )}

        {history.map((msg) => (
            <div 
                key={msg.id} 
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
                {msg.role === 'model' && hasCustomAvatar && (
                     <div className="w-6 h-6 rounded-full overflow-hidden mr-2 mt-1 shrink-0 border border-white/10">
                         <img src={user.mentorAvatar} alt="Mentor" className="w-full h-full object-cover" />
                     </div>
                )}
                <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm relative shadow-md ${
                    msg.role === 'user' 
                    ? 'bg-[#005c4b] text-white rounded-tr-none' 
                    : 'bg-zinc-800 text-white rounded-tl-none'
                }`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span className="text-[10px] text-zinc-400 block text-right mt-1 opacity-70">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
            </div>
        ))}

        {loading && (
            <div className="flex justify-start w-full items-end">
                 {hasCustomAvatar && (
                     <div className="w-6 h-6 rounded-full overflow-hidden mr-2 shrink-0 border border-white/10">
                         <img src={user.mentorAvatar} alt="Mentor" className="w-full h-full object-cover" />
                     </div>
                 )}
                 <div className="bg-zinc-800 text-white px-4 py-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                    <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce delay-100"></span>
                    <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce delay-200"></span>
                 </div>
            </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 bg-zinc-900 border-t border-zinc-800 flex items-center gap-2">
        <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Digite uma mensagem..."
            className="flex-1 bg-zinc-800 border-none rounded-full px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-neon placeholder-zinc-500"
        />
        <button 
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-12 h-12 bg-neon rounded-full flex items-center justify-center text-black hover:bg-neonhov transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <Send size={20} className="ml-1" />
        </button>
      </div>
    </div>
  );
};
