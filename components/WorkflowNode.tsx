import React from 'react';
import { GraphNode, NodeType } from '../types';
import { Bot, Share2, Database, MessageSquare, Zap, AlertTriangle, Cpu, User, AlertCircle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface WorkflowNodeProps {
  node: GraphNode;
  selected: boolean;
  active?: boolean;
  errors?: string[];
  onSelect: (node: GraphNode) => void;
}

const WorkflowNode: React.FC<WorkflowNodeProps> = ({ node, selected, active, errors, onSelect }) => {
  
  const getIcon = () => {
    switch (node.type) {
      case NodeType.TRIGGER: return <MessageSquare size={18} />;
      case NodeType.ROUTER: return <Share2 size={18} />;
      case NodeType.AGENT: return <Bot size={18} />;
      case NodeType.TOOL: return <Database size={18} />;
      case NodeType.PROCESSOR: return <Cpu size={18} />;
      case NodeType.OUTPUT: return <Zap size={18} />;
      case NodeType.ERROR: return <AlertTriangle size={18} />;
      default: return <Bot size={18} />;
    }
  };

  const hasErrors = errors && errors.length > 0;

  const getColorClasses = () => {
    if (hasErrors) return 'border-red-500 bg-red-900/30 text-red-100 shadow-[0_0_15px_rgba(239,68,68,0.3)]';

    switch (node.type) {
      case NodeType.TRIGGER: return 'border-emerald-500 bg-emerald-900/30 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.3)]';
      case NodeType.ROUTER: return 'border-violet-500 bg-violet-900/30 text-violet-100 shadow-[0_0_15px_rgba(139,92,246,0.3)]';
      case NodeType.AGENT: return 'border-blue-500 bg-blue-900/30 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.3)]';
      case NodeType.TOOL: return 'border-orange-500 bg-orange-900/30 text-orange-100 shadow-[0_0_15px_rgba(249,115,22,0.3)]';
      case NodeType.PROCESSOR: return 'border-cyan-500 bg-cyan-900/30 text-cyan-100 shadow-[0_0_15px_rgba(6,182,212,0.3)]';
      case NodeType.OUTPUT: return 'border-fuchsia-500 bg-fuchsia-900/30 text-fuchsia-100 shadow-[0_0_15px_rgba(217,70,239,0.3)]';
      case NodeType.ERROR: return 'border-red-500 bg-red-900/30 text-red-100 shadow-[0_0_15px_rgba(239,68,68,0.3)]';
      default: return 'border-gray-500 bg-gray-800 text-gray-100';
    }
  };

  return (
    <div
      onClick={(e) => {
          e.stopPropagation();
          onSelect(node);
      }}
      onMouseDown={(e) => {
          e.stopPropagation(); // Prevent panning start
      }}
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        width: node.width,
        height: node.height,
        transform: 'translate(-50%, -50%)', // Center based on coord
      }}
      className={twMerge(
        'rounded-xl border-2 flex flex-col items-center justify-center p-2 cursor-pointer transition-all duration-300 backdrop-blur-md relative',
        getColorClasses(),
        selected ? 'ring-4 ring-white/20 scale-105 z-20' : 'hover:scale-105 z-10',
        active ? 'ring-4 ring-green-400 shadow-[0_0_30px_rgba(74,222,128,0.6)] z-30 scale-110' : ''
      )}
    >
      {/* Error Badge */}
      {hasErrors && (
          <div className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 shadow-lg border border-red-400 z-40 animate-pulse">
              <AlertCircle size={14} />
          </div>
      )}

      <div className="flex items-center gap-2 mb-1">
        {getIcon()}
        <span className="font-bold text-xs uppercase tracking-wider opacity-80">{node.type}</span>
      </div>
      <div className="font-semibold text-sm text-center leading-tight truncate w-full px-2">
        {node.label}
      </div>
      {/* Badge indicators */}
      <div className="flex gap-1 mt-1">
        {node.async && <span className="text-[9px] bg-black/40 px-1 rounded text-gray-300">ASYNC</span>}
        {node.humanInLoop && <span className="text-[9px] bg-black/40 px-1 rounded text-yellow-300 flex items-center gap-0.5"><User size={8}/> HITL</span>}
      </div>
    </div>
  );
};

export default WorkflowNode;