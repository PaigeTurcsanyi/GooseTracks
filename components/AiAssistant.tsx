import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Bot, Sparkles } from 'lucide-react';
import { AppData } from '../types';
import { askTheHonk } from '../services/geminiService';

interface AiAssistantProps {
  onClose: () => void;
  data: AppData;
}

interface Message {
  id: string;
  sender: 'user' | 'honk';
  text: string;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ onClose, data }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'honk', text: "HONK! I'm the GooseTracks assistant. What do you want? I'm busy nesting." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Call Gemini
    const responseText = await askTheHonk(input, data);
    
    const botMsg: Message = { id: (Date.now() + 1).toString(), sender: 'honk', text: responseText };
    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center md:items-end md:justify-end md:p-8 bg-black/50 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none md:pointer-events-none">
       <div className="bg-[#1E1E1E] w-full h-full md:w-[400px] md:h-[600px] md:rounded-2xl border border-gray-700 shadow-2xl flex flex-col pointer-events-auto animate-in slide-in-from-bottom-10 fade-in duration-300">
          
          {/* Header */}
          <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-[#252525] md:rounded-t-2xl">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-black">
                   <Bot size={18} />
                </div>
                <div>
                    <h3 className="font-bold text-white">Ask The Honk</h3>
                    <p className="text-xs text-green-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span> Online
                    </p>
                </div>
             </div>
             <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition">
                <X size={20} />
             </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
             {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[80%] rounded-2xl p-3 text-sm leading-relaxed ${
                       msg.sender === 'user' 
                       ? 'bg-blue-600 text-white rounded-br-none' 
                       : 'bg-[#2A2A2A] text-gray-200 rounded-bl-none border border-gray-700'
                   }`}>
                      {msg.text}
                   </div>
                </div>
             ))}
             {isLoading && (
                 <div className="flex justify-start">
                     <div className="bg-[#2A2A2A] p-3 rounded-2xl rounded-bl-none border border-gray-700 flex gap-1">
                         <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                         <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></span>
                         <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
                     </div>
                 </div>
             )}
             <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-700 bg-[#252525] md:rounded-b-2xl">
             <div className="flex gap-2">
                <input 
                  type="text" 
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about your schedule..."
                  className="flex-1 bg-[#121212] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-500 border border-gray-800"
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="p-3 bg-yellow-500 text-black rounded-xl hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                    <Send size={18} />
                </button>
             </div>
          </div>

       </div>
    </div>
  );
};
