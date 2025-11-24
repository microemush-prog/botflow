import React from 'react';
import { X, Bot, Share2, Database, Cpu, Heart } from 'lucide-react';

interface AboutModalProps {
  onClose: () => void;
}

const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 sticky top-0 bg-gray-900 z-10">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bot className="text-blue-500" />
            About BotFlow
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-gray-300">
          
          <section>
            <p className="text-lg leading-relaxed">
              <strong>BotFlow Designer</strong> is a visual prototyping tool for multi-agent Telegram bots. 
              It allows developers to architect complex conversation flows, assign specialized agents, and 
              simulate interactions before writing a single line of production code.
            </p>
          </section>

          <section>
            <h3 className="text-lg font-bold text-white mb-3">Core Components</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 flex gap-3">
                <div className="p-2 bg-emerald-900/30 rounded text-emerald-400 h-fit"><Share2 size={18}/></div>
                <div>
                  <h4 className="font-bold text-emerald-400 text-sm">Router Agents</h4>
                  <p className="text-xs text-gray-400 mt-1">Classify user intent and direct traffic to specialized sub-agents.</p>
                </div>
              </div>
              <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 flex gap-3">
                <div className="p-2 bg-blue-900/30 rounded text-blue-400 h-fit"><Bot size={18}/></div>
                <div>
                  <h4 className="font-bold text-blue-400 text-sm">Specialized Agents</h4>
                  <p className="text-xs text-gray-400 mt-1">Handle specific domains like FAQ, Scheduling, or Research.</p>
                </div>
              </div>
              <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 flex gap-3">
                <div className="p-2 bg-orange-900/30 rounded text-orange-400 h-fit"><Database size={18}/></div>
                <div>
                  <h4 className="font-bold text-orange-400 text-sm">Tools</h4>
                  <p className="text-xs text-gray-400 mt-1">External APIs, Vector DBs, or RAG systems used by agents.</p>
                </div>
              </div>
              <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 flex gap-3">
                <div className="p-2 bg-cyan-900/30 rounded text-cyan-400 h-fit"><Cpu size={18}/></div>
                <div>
                  <h4 className="font-bold text-cyan-400 text-sm">Processors</h4>
                  <p className="text-xs text-gray-400 mt-1">Data transformation and response formatting logic.</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-lg font-bold text-white mb-2">Powered by AI</h3>
            <p className="text-sm text-gray-400">
              This application utilizes <strong>Google Gemini</strong> to:
            </p>
            <ul className="list-disc list-inside text-sm text-gray-400 mt-2 space-y-1 ml-2">
              <li>Analyze node roles and suggest implementation details.</li>
              <li>Simulate user interactions through the graph.</li>
              <li>Re-architect the workflow based on natural language prompts.</li>
            </ul>
          </section>

          <section className="pt-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-500">
            <span>Version 1.0.0 (Preview)</span>
            <span className="flex items-center gap-1">Made with <Heart size={10} className="text-red-500 fill-red-500"/> for Developers</span>
          </section>

        </div>
      </div>
    </div>
  );
};

export default AboutModal;