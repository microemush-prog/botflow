import React, { useState, useEffect, useRef } from 'react';
import { X, Rocket, Code, Terminal, Copy, Check, AlertTriangle, Loader, CloudLightning, FileText } from 'lucide-react';
import { GraphData } from '../types';
import { Theme } from '../constants';
import { generateBotCode, DEPLOYMENT_LOGS } from '../services/deployService';
import { twMerge } from 'tailwind-merge';

interface DeployModalProps {
  isOpen: boolean;
  onClose: () => void;
  graph: GraphData;
  validationErrors: Record<string, string[]>;
  theme: Theme;
}

const DeployModal: React.FC<DeployModalProps> = ({ isOpen, onClose, graph, validationErrors, theme }) => {
  const [activeTab, setActiveTab] = useState<'cloud' | 'code'>('code');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [language, setLanguage] = useState<'python' | 'typescript' | 'text'>('python');
  const [copied, setCopied] = useState(false);

  // Deployment Simulation State
  const [isDeploying, setIsDeploying] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [deployComplete, setDeployComplete] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Handle Code Generation
  useEffect(() => {
    if (isOpen && activeTab === 'code' && !generatedCode) {
      handleGenerateCode();
    }
  }, [isOpen, activeTab]);

  // Re-generate when language changes
  useEffect(() => {
      if(isOpen && activeTab === 'code') {
          handleGenerateCode();
      }
  }, [language]);

  const handleGenerateCode = async () => {
    setIsGenerating(true);
    const code = await generateBotCode(graph, language);
    setGeneratedCode(code);
    setIsGenerating(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handle Cloud Deployment Simulation
  const startDeployment = () => {
    setIsDeploying(true);
    setLogs([]);
    setProgress(0);
    setDeployComplete(false);

    let currentLog = 0;
    const totalLogs = DEPLOYMENT_LOGS.length;
    
    const interval = setInterval(() => {
      if (currentLog >= totalLogs) {
        clearInterval(interval);
        setDeployComplete(true);
        setIsDeploying(false);
        return;
      }

      // Safer check before accessing array
      const logEntry = DEPLOYMENT_LOGS[currentLog];
      if (logEntry) {
          setLogs(prev => [...prev, logEntry]);
      }
      
      setProgress(((currentLog + 1) / totalLogs) * 100);
      currentLog++;
      
      if (logEndRef.current) {
        logEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 800);
  };

  if (!isOpen) return null;

  const hasErrors = Object.keys(validationErrors).length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
          <div className="flex items-center gap-3">
            <div className={twMerge("p-2 rounded-lg", theme.button)}>
              <Rocket className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Deploy System</h2>
              <p className="text-xs text-gray-400">Production build and export</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
            {/* Sidebar Tabs */}
            <div className="w-48 border-r border-gray-800 bg-gray-900/50 p-4 flex flex-col gap-2">
                <button
                    onClick={() => setActiveTab('code')}
                    className={twMerge(
                        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                        activeTab === 'code' 
                            ? `bg-gray-800 text-white border border-gray-700` 
                            : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                    )}
                >
                    <Code size={16} />
                    Export
                </button>
                <button
                    onClick={() => setActiveTab('cloud')}
                    className={twMerge(
                        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                        activeTab === 'cloud' 
                            ? `bg-gray-800 text-white border border-gray-700` 
                            : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                    )}
                >
                    <CloudLightning size={16} />
                    Cloud Deploy
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-gray-950 p-6 overflow-y-auto relative">
                
                {hasErrors && (
                    <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="text-red-400 shrink-0 mt-0.5" size={20} />
                        <div>
                            <h3 className="text-red-400 font-bold text-sm">Validation Issues Detected</h3>
                            <p className="text-red-200/70 text-xs mt-1">
                                Your workflow has {Object.keys(validationErrors).length} critical issues. 
                                Deployment may fail or produce unexpected results.
                            </p>
                        </div>
                    </div>
                )}

                {activeTab === 'code' && (
                    <div className="h-full flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-4">
                                <h3 className="text-lg font-semibold text-white">
                                    {language === 'text' ? 'Workflow Description' : 'Generated Code'}
                                </h3>
                                <div className="flex bg-gray-800 rounded-lg p-0.5 border border-gray-700">
                                    <button 
                                        onClick={() => setLanguage('python')}
                                        className={twMerge("px-3 py-1 text-xs rounded-md transition-colors", language === 'python' ? "bg-gray-700 text-white" : "text-gray-400")}
                                    >
                                        Python
                                    </button>
                                    <button 
                                        onClick={() => setLanguage('typescript')}
                                        className={twMerge("px-3 py-1 text-xs rounded-md transition-colors", language === 'typescript' ? "bg-gray-700 text-white" : "text-gray-400")}
                                    >
                                        TS
                                    </button>
                                    <button 
                                        onClick={() => setLanguage('text')}
                                        className={twMerge("px-3 py-1 text-xs rounded-md transition-colors flex items-center gap-1", language === 'text' ? "bg-gray-700 text-white" : "text-gray-400")}
                                    >
                                        <FileText size={10} /> Text
                                    </button>
                                </div>
                            </div>
                            <button 
                                onClick={handleCopy}
                                className="flex items-center gap-2 text-xs text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg border border-gray-700 transition-all"
                            >
                                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                {copied ? 'Copied!' : 'Copy to Clipboard'}
                            </button>
                        </div>

                        <div className="flex-1 relative rounded-xl overflow-hidden border border-gray-800 bg-[#0d1117]">
                            {isGenerating ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 gap-3">
                                    <Loader className="animate-spin" size={32} />
                                    <span className="text-sm">Generating {language === 'text' ? 'description' : 'code'} with Gemini...</span>
                                </div>
                            ) : (
                                <textarea 
                                    readOnly
                                    value={generatedCode}
                                    className="w-full h-full p-4 bg-transparent text-xs font-mono text-gray-300 resize-none outline-none custom-scrollbar selection:bg-blue-500/30"
                                    spellCheck={false}
                                />
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'cloud' && (
                    <div className="h-full flex flex-col max-w-2xl mx-auto justify-center">
                        {!isDeploying && !deployComplete ? (
                            <div className="text-center space-y-6">
                                <div className="w-24 h-24 bg-gray-800 rounded-full mx-auto flex items-center justify-center relative">
                                    <div className="absolute inset-0 rounded-full border-2 border-gray-700 border-dashed animate-spin-slow"></div>
                                    <Rocket size={40} className={theme.text} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">Ready to Deploy</h3>
                                    <p className="text-gray-400 text-sm mt-2 max-w-md mx-auto">
                                        This will verify your workflow, package the agent logic, and deploy a serverless instance to the cloud.
                                    </p>
                                </div>
                                <button 
                                    onClick={startDeployment}
                                    disabled={hasErrors}
                                    className={twMerge(
                                        "px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all hover:scale-105 flex items-center gap-2 mx-auto",
                                        hasErrors ? "bg-gray-700 cursor-not-allowed opacity-50" : theme.button,
                                        !hasErrors && theme.buttonHover,
                                        !hasErrors && `shadow-${theme.accent}-500/20`
                                    )}
                                >
                                    <CloudLightning size={18} />
                                    {hasErrors ? 'Fix Errors to Deploy' : 'Launch to Production'}
                                </button>
                            </div>
                        ) : (
                            <div className="bg-black rounded-xl border border-gray-800 p-0 overflow-hidden flex flex-col shadow-2xl h-[400px]">
                                <div className="bg-gray-900 px-4 py-2 border-b border-gray-800 flex items-center gap-2">
                                    <Terminal size={14} className="text-gray-500" />
                                    <span className="text-xs font-mono text-gray-400">deploy-log.txt</span>
                                </div>
                                <div className="flex-1 p-4 font-mono text-xs space-y-2 overflow-y-auto custom-scrollbar" ref={logEndRef}>
                                    {logs.map((log, i) => (
                                        <div key={i} className="flex gap-2 animate-in slide-in-from-left-2 duration-100">
                                            <span className="text-gray-600">[{new Date().toLocaleTimeString()}]</span>
                                            {/* Defensive check: log?.includes ensures we don't crash on undefined */}
                                            <span className={log?.includes("Error") ? "text-red-400" : log?.includes("successful") ? "text-emerald-400" : "text-gray-300"}>
                                                {log}
                                            </span>
                                        </div>
                                    ))}
                                    {isDeploying && (
                                        <div className="flex gap-2 items-center text-gray-500 mt-2">
                                            <span className="w-2 h-4 bg-gray-500 animate-pulse block"></span>
                                        </div>
                                    )}
                                </div>
                                {deployComplete && (
                                    <div className="bg-emerald-900/20 border-t border-emerald-900/50 p-4 flex justify-between items-center">
                                        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                                            <Check size={16} />
                                            Deployment Successful
                                        </div>
                                        <button 
                                            onClick={() => window.open('https://t.me', '_blank')}
                                            className="text-xs text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg transition-colors"
                                        >
                                            Open Bot
                                        </button>
                                    </div>
                                )}
                                {isDeploying && (
                                    <div className="h-1 w-full bg-gray-800">
                                        <div 
                                            className={twMerge("h-full transition-all duration-300", `bg-${theme.accent}-500`)} 
                                            style={{ width: `${progress}%` }} 
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

            </div>
        </div>
      </div>
    </div>
  );
};

export default DeployModal;