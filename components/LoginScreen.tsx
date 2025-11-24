import React, { useState } from 'react';
import { Send, Bot, Shield, CheckCircle2 } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = () => {
    setIsLoading(true);
    // Simulate network request/auth delay
    setTimeout(() => {
      onLogin();
    }, 1200);
  };

  return (
    <div className="h-screen w-full bg-[#0d1117] flex items-center justify-center relative overflow-hidden font-sans">
      {/* Background Glow Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse-slow" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-[120px] animate-pulse-slow" />
      
      {/* Login Card */}
      <div className="z-10 bg-gray-900/80 backdrop-blur-xl border border-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full flex flex-col items-center text-center relative overflow-hidden">
        
        {/* Decoration Line */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />

        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 mb-6 rotate-3 transform transition-transform hover:rotate-6">
            <Bot className="text-white" size={32} />
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">Welcome to BotFlow</h1>
        <p className="text-gray-400 text-sm mb-8 leading-relaxed">
            Sign in to design, simulate, and deploy intelligent multi-agent Telegram bots.
        </p>

        <button 
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full bg-[#24A1DE] hover:bg-[#208bbf] disabled:bg-[#24A1DE]/70 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20 group relative overflow-hidden"
        >
            {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <>
                    <Send size={20} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                    <span>Continue with Telegram</span>
                </>
            )}
        </button>

        <div className="mt-8 grid grid-cols-2 gap-4 w-full">
            <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 flex flex-col items-center gap-1">
                <Shield size={16} className="text-emerald-400" />
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Secure</span>
            </div>
            <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 flex flex-col items-center gap-1">
                <CheckCircle2 size={16} className="text-blue-400" />
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Verified</span>
            </div>
        </div>

        <p className="mt-6 text-[10px] text-gray-600">
            By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;