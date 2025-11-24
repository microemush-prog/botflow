import React, { useState, useRef, useEffect } from 'react';
import { Send, Play, Bot, User, Loader } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
}

interface SimulationPanelProps {
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
  messages: Message[];
}

const SimulationPanel: React.FC<SimulationPanelProps> = ({ onSendMessage, isProcessing, messages }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900/50 border-r border-gray-800">
      <div className="p-4 border-b border-gray-800 flex items-center gap-2 bg-emerald-900/10">
        <Play size={18} className="text-emerald-400 fill-emerald-400/20" />
        <h2 className="text-emerald-400 font-semibold">Live Simulation</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-10 text-sm">
            <p className="mb-2">System Ready.</p>
            <p>Type a message to start the simulation trail.</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-600' : 'bg-emerald-600'}`}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600/20 text-blue-100 rounded-tr-none border border-blue-500/30' 
                : 'bg-emerald-600/20 text-emerald-100 rounded-tl-none border border-emerald-500/30'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {isProcessing && (
          <div className="flex gap-3">
             <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center shrink-0 animate-pulse">
                <Bot size={14} />
             </div>
             <div className="bg-emerald-600/10 text-emerald-100 rounded-2xl rounded-tl-none px-4 py-2 text-sm border border-emerald-500/20 flex items-center gap-2">
                <Loader size={12} className="animate-spin" />
                <span>Tracing execution path...</span>
             </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-800 bg-gray-900/80">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isProcessing ? "Processing..." : "Type a message..."}
            disabled={isProcessing}
            className="w-full bg-gray-950 border border-gray-700 rounded-full py-2.5 pl-4 pr-12 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-gray-200 placeholder-gray-600 disabled:opacity-50 transition-colors"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="absolute right-1 top-1 p-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 rounded-full text-white transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default SimulationPanel;
