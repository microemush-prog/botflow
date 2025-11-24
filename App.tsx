import React, { useState, useEffect, useCallback } from 'react';
import { INITIAL_GRAPH_DATA, THEMES, Theme } from './constants';
import { GraphData, LayoutedGraph, GraphNode, NodeType } from './types';
import { calculateLayout } from './services/layoutService';
import { analyzeNode, suggestWorkflowModification, runSimulation } from './services/geminiService';
import { validateGraph } from './services/validationService';
import GraphCanvas from './components/GraphCanvas';
import SimulationPanel from './components/SimulationPanel';
import LoginScreen from './components/LoginScreen';
import AboutModal from './components/AboutModal';
import ThemeSelector from './components/ThemeSelector';
import DeployModal from './components/DeployModal';
import { Bot, Wand2, RefreshCw, XCircle, Info, Activity, Zap, Play, PenTool, BookOpen, ExternalLink, RotateCcw, AlertTriangle, LogOut, Rocket, HelpCircle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface ChatMessage {
    id: string;
    role: 'user' | 'bot';
    text: string;
}

const getNodeDocs = (node: GraphNode) => {
  // Specific documentation for FAQ Agent as requested
  if (node.label === 'FAQ Agent') {
    return { title: "Agent System Design", url: "https://lilianweng.github.io/posts/2023-06-23-agent/" };
  }

  switch (node.type) {
    case NodeType.TRIGGER: return { title: "Telegram Updates API", url: "https://core.telegram.org/bots/api#getting-updates" };
    case NodeType.ROUTER: return { title: "Semantic Routing Patterns", url: "https://python.langchain.com/docs/expression_language/how_to/routing" };
    case NodeType.AGENT: return { title: "Agent System Design", url: "https://lilianweng.github.io/posts/2023-06-23-agent/" };
    case NodeType.TOOL: return { title: "Tool Use & Function Calling", url: "https://platform.openai.com/docs/guides/function-calling" };
    case NodeType.PROCESSOR: return { title: "Data Transformation", url: "https://en.wikipedia.org/wiki/Data_processing" };
    case NodeType.OUTPUT: return { title: "Telegram SendMessage", url: "https://core.telegram.org/bots/api#sendmessage" };
    case NodeType.ERROR: return { title: "Error Handling Patterns", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling" };
    default: return { title: "Bot Developer Docs", url: "https://core.telegram.org/bots/api" };
  }
};

const App: React.FC = () => {
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [graphData, setGraphData] = useState<GraphData>(INITIAL_GRAPH_DATA);
  const [layoutedGraph, setLayoutedGraph] = useState<LayoutedGraph | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});
  
  // Theme State
  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES.default);
  const [showAbout, setShowAbout] = useState(false);
  const [showDeploy, setShowDeploy] = useState(false);

  // Mode State
  const [isSimulationMode, setIsSimulationMode] = useState(false);

  // Simulation State
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  // Gemini Interaction States
  const [analysisText, setAnalysisText] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Initialize Layout & Validation
  useEffect(() => {
    const layout = calculateLayout(graphData);
    setLayoutedGraph(layout);
    
    // Run validation
    const errors = validateGraph(graphData);
    setValidationErrors(errors);
  }, [graphData]);

  // Handle Node Selection & Analysis
  const handleNodeSelect = useCallback(async (node: GraphNode) => {
    if (isSimulationMode) return; // Disable selection in sim mode
    setSelectedNode(node);
    setAnalysisText(''); // Clear previous
    setIsAnalyzing(true);
    
    // Auto-analyze with Gemini
    const text = await analyzeNode(
        node.label, 
        node.description || '', 
        JSON.stringify(graphData.nodes.map(n => n.label))
    );
    setAnalysisText(text);
    setIsAnalyzing(false);
  }, [graphData, isSimulationMode]);

  // Handle AI Workflow Update
  const handleModifyWorkflow = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    const newGraph = await suggestWorkflowModification(graphData, prompt);
    if (newGraph) {
      setGraphData(newGraph);
      setSelectedNode(null); // Reset selection
      setPrompt('');
    } else {
      alert("Unable to generate workflow update. Please check your API key or try a different prompt.");
    }
    setIsGenerating(false);
  };

  const handleResetGraph = () => {
    if(window.confirm("Reset workflow to default state? All changes will be lost.")) {
      setGraphData(INITIAL_GRAPH_DATA);
      setSelectedNode(null);
      setPrompt('');
    }
  };

  // Handle Simulation
  const handleSimulationMessage = async (text: string) => {
      const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text };
      setChatMessages(prev => [...prev, userMsg]);
      setIsSimulating(true);

      const result = await runSimulation(graphData, text);
      
      if (result) {
          // Animate Path
          for (const nodeId of result.path) {
              setActiveNodeId(nodeId);
              await new Promise(r => setTimeout(r, 800)); // Delay for visual effect
          }
          setActiveNodeId(null);

          const botMsg: ChatMessage = { 
              id: (Date.now() + 1).toString(), 
              role: 'bot', 
              text: result.response 
          };
          setChatMessages(prev => [...prev, botMsg]);
      } else {
          const errorMsg: ChatMessage = {
              id: Date.now().toString(),
              role: 'bot',
              text: "Simulation failed. Please ensure your API Key is configured and the network is accessible."
          };
          setChatMessages(prev => [...prev, errorMsg]);
      }

      setIsSimulating(false);
  };

  // Render Login Screen if not logged in
  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  const docs = selectedNode ? getNodeDocs(selectedNode) : null;
  const currentErrors = selectedNode ? validationErrors[selectedNode.id] : [];
  const errorCount = Object.keys(validationErrors).length;

  return (
    <div className={twMerge(
        "flex flex-col h-screen w-full font-sans selection:bg-opacity-30",
        `selection:bg-${currentTheme.accent}-500`,
        currentTheme.id === 'default' ? 'bg-gray-950' : '' // Fallback
    )}>
      
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
      
      <DeployModal 
        isOpen={showDeploy} 
        onClose={() => setShowDeploy(false)} 
        graph={graphData} 
        validationErrors={validationErrors}
        theme={currentTheme}
      />

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-30">
        <div className="flex items-center gap-3">
            <div className={twMerge(
                "p-2 rounded-lg shadow-lg transition-colors duration-500",
                currentTheme.button,
                `shadow-${currentTheme.accent}-500/20`
            )}>
                <Activity className="text-white" size={24} />
            </div>
            <div>
                <h1 className="text-xl font-bold text-white tracking-tight">BotFlow Designer</h1>
                <p className="text-xs text-gray-400 font-medium">Telegram Multi-Agent Orchestrator Preview</p>
            </div>
        </div>

        {/* Mode Switcher */}
        <div className="bg-gray-800 p-1 rounded-lg flex gap-1 border border-gray-700">
            <button
                onClick={() => setIsSimulationMode(false)}
                className={twMerge(
                    "px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all duration-300",
                    !isSimulationMode 
                      ? `${currentTheme.button} text-white shadow-lg` 
                      : "text-gray-400 hover:text-white"
                )}
            >
                <PenTool size={14} /> Design
            </button>
            <button
                onClick={() => {
                    setIsSimulationMode(true);
                    setSelectedNode(null); // Clear selection when entering sim
                }}
                className={twMerge(
                    "px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all duration-300",
                    isSimulationMode 
                      ? `bg-emerald-600 text-white shadow-lg` 
                      : "text-gray-400 hover:text-white"
                )}
            >
                <Play size={14} /> Run
            </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
             {/* Status Indicator */}
            <div className="hidden md:flex text-sm text-gray-500">
                {errorCount > 0 && !isSimulationMode ? (
                    <span className="flex items-center gap-1 text-red-400 animate-pulse font-medium">
                        <AlertTriangle size={14} /> {errorCount} Issues Found
                    </span>
                ) : (
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> System Online</span>
                )}
            </div>

            <div className="h-6 w-px bg-gray-700 mx-2 hidden md:block"></div>

            {/* Deploy Button */}
            <button 
                onClick={() => setShowDeploy(true)}
                className={twMerge(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white transition-all shadow-lg hover:scale-105",
                    currentTheme.button,
                    `shadow-${currentTheme.accent}-500/20`
                )}
                title="Deploy System"
            >
                <Rocket size={16} />
                <span className="hidden md:inline">Deploy</span>
            </button>

            <ThemeSelector currentTheme={currentTheme} onThemeChange={setCurrentTheme} />
            
            <button 
                onClick={() => setShowAbout(true)}
                className="p-2 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg transition-colors"
                title="About"
            >
                <HelpCircle size={20} />
            </button>
            
            <button 
                onClick={() => setIsLoggedIn(false)}
                className="p-2 hover:bg-red-900/30 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
                title="Log Out"
            >
                <LogOut size={20} />
            </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden">
        
        {/* Left Panel: Controls OR Simulation */}
        <aside className="w-80 border-r border-gray-800 bg-gray-900/30 flex flex-col shrink-0 overflow-y-auto relative transition-all duration-300">
            {isSimulationMode ? (
                <SimulationPanel 
                    onSendMessage={handleSimulationMessage}
                    isProcessing={isSimulating}
                    messages={chatMessages}
                />
            ) : (
                <div className="p-4 flex flex-col gap-6">
                    {/* AI Generator Box */}
                    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 shadow-xl">
                        <div className={twMerge("flex items-center justify-between mb-3 transition-colors", currentTheme.text)}>
                            <div className="flex items-center gap-2 font-semibold">
                                <Wand2 size={18} />
                                <h2>AI Architect</h2>
                            </div>
                            <button 
                                onClick={handleResetGraph}
                                className="p-1 hover:bg-gray-700 rounded text-gray-500 hover:text-gray-300 transition-colors"
                                title="Reset Workflow"
                            >
                                <RotateCcw size={14} />
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 mb-3">
                            Describe changes to your bot's logic. Gemini will restructure the agents.
                        </p>
                        <textarea 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g. 'Add a sentiment analysis agent before the router'"
                            className={twMerge(
                                "w-full bg-gray-950 border border-gray-700 rounded-lg p-3 text-sm outline-none resize-none h-24 text-gray-200 placeholder-gray-600 transition-colors",
                                `focus:border-${currentTheme.accent}-500 focus:ring-1 focus:ring-${currentTheme.accent}-500`
                            )}
                        />
                        <button 
                            onClick={handleModifyWorkflow}
                            disabled={isGenerating || !prompt}
                            className={twMerge(
                                "mt-3 w-full text-white font-medium py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-sm shadow-lg",
                                isGenerating ? "bg-gray-700" : currentTheme.button,
                                !isGenerating && currentTheme.buttonHover,
                                `shadow-${currentTheme.accent}-900/20`
                            )}
                        >
                            {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Zap size={16} />}
                            {isGenerating ? 'Designing...' : 'Update Workflow'}
                        </button>
                    </div>

                    {/* Legend */}
                    <div className="space-y-3">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Node Types</h3>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> Trigger</div>
                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-violet-500"></span> Router</div>
                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-500"></span> Agent</div>
                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-orange-500"></span> Tool</div>
                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-fuchsia-500"></span> Output</div>
                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500"></span> Error</div>
                        </div>
                    </div>

                    {/* Stats (Mock) */}
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-800">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Bot Stats</h3>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-400">Agents</span>
                            <span className="font-mono">{graphData.nodes.filter(n => n.type === 'AGENT').length}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-400">Tools</span>
                            <span className="font-mono">{graphData.nodes.filter(n => n.type === 'TOOL').length}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Est. Latency</span>
                            <span className="font-mono text-emerald-400">~1.2s</span>
                        </div>
                    </div>
                </div>
            )}
        </aside>

        {/* Center: Graph Canvas */}
        <div className={twMerge(
            "flex-1 relative overflow-hidden flex flex-col transition-colors duration-700",
            "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))]",
            currentTheme.from,
            currentTheme.via,
            currentTheme.to
        )}>
            <div className="flex-1 p-4 relative">
                 {layoutedGraph ? (
                    <GraphCanvas 
                        graph={layoutedGraph} 
                        selectedNodeId={selectedNode?.id || null} 
                        activeNodeId={activeNodeId}
                        validationErrors={validationErrors}
                        onNodeSelect={handleNodeSelect} 
                    />
                 ) : (
                    <div className="flex items-center justify-center h-full text-gray-500 animate-pulse">Initializing Layout Engine...</div>
                 )}
            </div>
            
             {/* Floating Hint */}
             <div className="absolute bottom-6 left-6 text-xs text-gray-600 bg-gray-900/80 px-3 py-1 rounded-full border border-gray-800 pointer-events-none">
                {isSimulationMode ? 'Simulation Mode Active' : 'Auto-Layout: Hierarchical (Dagre-lite)'}
            </div>
        </div>

        {/* Right Panel: Inspector (Hidden in Sim Mode) */}
        {selectedNode && !isSimulationMode && (
            <aside className={twMerge(
                "w-80 border-l border-gray-800 bg-gray-900/90 backdrop-blur-md absolute right-0 top-0 h-full shadow-2xl z-40 p-6 flex flex-col transform transition-transform duration-300 ease-out border-l-2",
                `border-l-${currentTheme.accent}-500/20`
            )}>
                <button 
                    onClick={() => setSelectedNode(null)}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white"
                >
                    <XCircle size={20}/>
                </button>

                <div className="mb-6">
                    <div className={twMerge(
                        "inline-block px-2 py-1 rounded text-[10px] font-bold border mb-2",
                        `bg-${currentTheme.accent}-900/50 text-${currentTheme.accent}-300 border-${currentTheme.accent}-800`
                    )}>
                        {selectedNode.type}
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-1">{selectedNode.label}</h2>
                    <p className="text-sm text-gray-400">{selectedNode.description}</p>
                </div>

                <div className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                    
                    {/* Validation Errors */}
                    {currentErrors && currentErrors.length > 0 && (
                         <div className="bg-red-950/40 border border-red-500/50 rounded-lg p-3 animate-pulse-slow">
                             <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                                <AlertTriangle size={12}/> Configuration Issues
                             </h3>
                             <ul className="list-disc list-inside text-xs text-red-200 space-y-1">
                                {currentErrors.map((err, i) => <li key={i}>{err}</li>)}
                             </ul>
                         </div>
                    )}

                    {/* Node Properties */}
                    <div className="space-y-3">
                         <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                            <Info size={12}/> Configuration
                         </h3>
                         <div className="bg-gray-950 rounded-lg p-3 border border-gray-800 text-sm space-y-2">
                             <div className="flex justify-between">
                                <span className="text-gray-400">ID</span>
                                <span className="font-mono text-gray-200">{selectedNode.id}</span>
                             </div>
                             <div className="flex justify-between">
                                <span className="text-gray-400">Async</span>
                                <span className={selectedNode.async ? "text-emerald-400" : "text-gray-600"}>{selectedNode.async ? 'Enabled' : 'Disabled'}</span>
                             </div>
                             <div className="flex justify-between">
                                <span className="text-gray-400">Human Review</span>
                                <span className={selectedNode.humanInLoop ? "text-yellow-400" : "text-gray-600"}>{selectedNode.humanInLoop ? 'Required' : 'None'}</span>
                             </div>
                         </div>
                    </div>

                    {/* Documentation Reference */}
                    {docs && (
                        <div className="space-y-3">
                                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <BookOpen size={12}/> Documentation
                                </h3>
                                <a 
                                href={docs.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="block bg-gray-950 hover:bg-gray-800 rounded-lg p-3 border border-gray-800 transition-colors group relative overflow-hidden"
                                >
                                    <div className={twMerge(
                                        "absolute inset-0 transition-colors",
                                        `bg-${currentTheme.accent}-500/5 group-hover:bg-${currentTheme.accent}-500/10`
                                    )} />
                                    <div className="flex items-center justify-between relative z-10">
                                    <span className={twMerge(
                                        "text-sm font-medium truncate pr-2 transition-colors",
                                        currentTheme.text,
                                        `group-hover:text-${currentTheme.accent}-300`
                                    )}>{docs.title}</span>
                                    <ExternalLink size={14} className="text-gray-600 group-hover:text-gray-300 shrink-0" />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 relative z-10 truncate">View external reference</p>
                                </a>
                        </div>
                    )}

                    {/* Gemini Analysis */}
                    <div>
                         <h3 className={twMerge(
                             "text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-3",
                             currentTheme.text
                         )}>
                            <Bot size={12}/> AI Analysis
                         </h3>
                         <div className={twMerge(
                             "bg-gradient-to-br from-gray-900 rounded-lg p-4 border min-h-[100px] relative",
                             `to-${currentTheme.accent}-900/10`,
                             `border-${currentTheme.accent}-900/30`
                         )}>
                             {isAnalyzing ? (
                                 <div className="flex items-center gap-2 text-sm text-gray-400 animate-pulse">
                                     <RefreshCw className="animate-spin" size={14}/> Analyzing agent role...
                                 </div>
                             ) : (
                                 <p className="text-sm text-gray-300 leading-relaxed italic">
                                     "{analysisText || 'Select a node to analyze.'}"
                                 </p>
                             )}
                             <div className="absolute -bottom-2 -right-2 opacity-10">
                                 <Bot size={64} />
                             </div>
                         </div>
                    </div>
                </div>
            </aside>
        )}
      </main>
    </div>
  );
};

export default App;