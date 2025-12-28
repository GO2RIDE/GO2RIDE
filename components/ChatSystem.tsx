
import React, { useState, useEffect, useRef } from 'react';
import { Role, ChatMessage } from '../types';

interface ChatSystemProps {
  isOpen: boolean;
  onClose: () => void;
  senderRole: Role;
  receiverName: string;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

const ChatSystem: React.FC<ChatSystemProps> = ({ isOpen, onClose, senderRole, receiverName, messages, onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xl flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-md h-[80vh] sm:h-[600px] sm:rounded-[3rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom">
        <div className="bg-emerald-600 p-6 text-white flex justify-between items-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-white/20"></div>
          <div className="flex items-center space-x-4">
             <button onClick={onClose} className="text-2xl font-black">←</button>
             <div>
                <h3 className="font-black text-lg">{receiverName}</h3>
                <p className="text-[8px] font-black uppercase tracking-widest opacity-60">Handshake Encryption Active</p>
             </div>
          </div>
          <div className="flex items-center space-x-1.5 bg-white/10 px-3 py-1 rounded-full">
             <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
             <span className="text-[8px] font-black uppercase">Live</span>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30 scrollbar-hide">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.senderRole === senderRole ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm font-bold shadow-xl ${
                msg.senderRole === senderRole ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
              }`}>
                {msg.text}
                <div className={`text-[8px] mt-2 opacity-40 ${msg.senderRole === senderRole ? 'text-right' : 'text-left'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 bg-white border-t border-gray-100 flex items-center space-x-4">
          <button 
            onMouseDown={() => setIsRecording(true)}
            onMouseUp={() => setIsRecording(false)}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all shadow-xl ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600'}`}
          >
            🎤
          </button>
          <input 
            type="text" value={inputText} onChange={e => setInputText(e.target.value)} 
            placeholder="Type or use Voice Darija..."
            className="flex-1 bg-gray-50 border-2 border-transparent focus:border-emerald-500 rounded-[1.5rem] py-4 px-6 text-sm font-bold outline-none transition-all shadow-inner" 
          />
          <button onClick={() => { if (inputText.trim()) { onSendMessage(inputText); setInputText(''); } }} className="w-14 h-14 bg-emerald-600 text-white rounded-2xl shadow-xl flex items-center justify-center active:scale-90 transition-all">
            🚀
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSystem;
