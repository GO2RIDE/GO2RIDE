
import React, { useState, useEffect, useRef } from 'react';
import { getAISupportResponse } from '../services/gemini';
import { Role } from '../types';

interface AISupportProps {
  userRole: Role;
}

const AISupport: React.FC<AISupportProps> = ({ userRole }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: `Marhaba! Salam! I am your GO2RIDE AI Specialist. How can I help you today? Speak to me in Darija, Arabic, French, English, or any language you prefer!` }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const quickActions = [
    { label: "💰 Payout Status", text: "How do I withdraw my earnings?" },
    { label: "🚗 Luxury Upgrade", text: "How do I qualify for GO Premium/Luxury?" },
    { label: "📦 Delivery Partners", text: "Which stores can I order from?" },
    { label: "🛡️ Safety Features", text: "Tell me about the SOS and Safety Center." }
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    const msg = text || inputText;
    if (!msg.trim()) return;

    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setInputText('');
    setIsTyping(true);

    const response = await getAISupportResponse(msg, userRole, messages);
    
    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'model', text: response }]);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-[140] w-14 h-14 bg-emerald-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all border-4 border-white/20 ring-8 ring-emerald-500/10 group overflow-hidden"
      >
        <span className="text-2xl group-hover:rotate-12 transition-transform">🎧</span>
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </button>

      {/* Support Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[150] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md h-[80vh] sm:h-[600px] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
            
            {/* Header */}
            <div className="bg-emerald-700 p-5 text-white flex justify-between items-center relative">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-white to-emerald-400 opacity-20"></div>
               <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center text-2xl">🤖</div>
                  <div>
                    <h3 className="font-black text-lg tracking-tight">24/7 Support</h3>
                    <div className="flex items-center space-x-1.5">
                       <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                       <p className="text-[10px] font-black uppercase opacity-60 tracking-[0.2em]">Multilingual AI</p>
                    </div>
                  </div>
               </div>
               <button onClick={() => setIsOpen(false)} className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-black hover:bg-white/20 transition-colors">×</button>
            </div>

            {/* Chat Body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/50 scrollbar-hide">
               {messages.map((msg, idx) => (
                 <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm font-bold shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-emerald-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                 </div>
               ))}
               {isTyping && (
                 <div className="flex justify-start">
                    <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 flex space-x-1">
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></div>
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
                    </div>
                 </div>
               )}
            </div>

            {/* Quick Actions Carousel */}
            {messages.length < 3 && !isTyping && (
              <div className="p-3 bg-white border-t border-gray-50 flex space-x-2 overflow-x-auto scrollbar-hide px-5">
                {quickActions.map((action, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleSend(action.text)}
                    className="flex-shrink-0 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase px-4 py-2.5 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition-all"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input Area */}
            <div className="p-5 bg-white border-t border-gray-100 flex items-center space-x-3">
               <input 
                type="text" 
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend('')}
                placeholder="Talk to me / Hder m3aya..."
                className="flex-1 bg-gray-50 border-2 border-gray-50 rounded-2xl py-4 px-5 text-sm font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner"
               />
               <button 
                onClick={() => handleSend('')}
                disabled={!inputText.trim() || isTyping}
                className="w-14 h-14 bg-emerald-600 text-white rounded-2xl shadow-xl flex items-center justify-center disabled:opacity-40 active:scale-90 transition-all"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-90" viewBox="0 0 20 20" fill="currentColor">
                   <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                 </svg>
               </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AISupport;
