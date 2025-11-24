import { NodeType, GraphData } from './types';

export const INITIAL_GRAPH_DATA: GraphData = {
  nodes: [
    { id: '1', type: NodeType.TRIGGER, label: 'User Input', description: 'Incoming Telegram Message' },
    { id: '2', type: NodeType.ROUTER, label: 'Router Agent', description: 'Classifies intent (Support, Schedule, Research)' },
    
    // Level 2: Agents
    { id: '3a', type: NodeType.AGENT, label: 'FAQ Agent', description: 'Handles common questions', async: true },
    { id: '3b', type: NodeType.AGENT, label: 'Calendar Agent', description: 'Manages scheduling', humanInLoop: true },
    { id: '3c', type: NodeType.AGENT, label: 'Research Agent', description: 'Deep dive topics', async: true },
    
    // Level 3: Tools
    { id: '4a', type: NodeType.TOOL, label: 'Vector DB', description: 'RAG Knowledge Base' },
    { id: '4b', type: NodeType.TOOL, label: 'Google Calendar API', description: 'Check/Book slots' },
    { id: '4c', type: NodeType.TOOL, label: 'Web Search', description: 'Google Search API' },
    
    // Level 4: Response
    { id: '5', type: NodeType.PROCESSOR, label: 'Response Gen', description: 'Formats final answer' },
    
    // Level 5: Output
    { id: '6', type: NodeType.OUTPUT, label: 'Telegram Reply', description: 'Send message to user' },
    
    // Error Handling
    { id: '7', type: NodeType.ERROR, label: 'Error Handler', description: 'Fallback for timeouts/failures' }
  ],
  edges: [
    { id: 'e1-2', source: '1', target: '2', animated: true },
    
    { id: 'e2-3a', source: '2', target: '3a', label: 'intent: support' },
    { id: 'e2-3b', source: '2', target: '3b', label: 'intent: schedule' },
    { id: 'e2-3c', source: '2', target: '3c', label: 'intent: research' },
    
    { id: 'e3a-4a', source: '3a', target: '4a' },
    { id: 'e3b-4b', source: '3b', target: '4b' },
    { id: 'e3c-4c', source: '3c', target: '4c' },
    
    { id: 'e4a-5', source: '4a', target: '5' },
    { id: 'e4b-5', source: '4b', target: '5' },
    { id: 'e4c-5', source: '4c', target: '5' },
    
    // Direct responses from agents if tools aren't strictly intermediate in visualization
    { id: 'e3a-5', source: '3a', target: '5', label: 'direct' },
    
    { id: 'e5-6', source: '5', target: '6', animated: true },
    
    { id: 'e2-7', source: '2', target: '7', label: 'unknown' },
    { id: 'e7-6', source: '7', target: '6' }
  ]
};

export const NODE_WIDTH = 180;
export const NODE_HEIGHT = 80;
export const VERTICAL_SPACING = 120;
export const HORIZONTAL_SPACING = 50;

export interface Theme {
  id: string;
  label: string;
  from: string;
  via: string;
  to: string;
  accent: string;
  text: string;
  button: string;
  buttonHover: string;
}

export const THEMES: Record<string, Theme> = {
  default: { 
    id: 'default',
    label: 'Cyberpunk', 
    from: 'from-gray-900', 
    via: 'via-gray-950', 
    to: 'to-black', 
    accent: 'blue',
    text: 'text-blue-500',
    button: 'bg-blue-600',
    buttonHover: 'hover:bg-blue-500'
  },
  ocean: { 
    id: 'ocean',
    label: 'Deep Ocean', 
    from: 'from-cyan-900', 
    via: 'via-slate-950', 
    to: 'to-black', 
    accent: 'cyan', 
    text: 'text-cyan-400',
    button: 'bg-cyan-600',
    buttonHover: 'hover:bg-cyan-500'
  },
  forest: { 
    id: 'forest',
    label: 'Dark Forest', 
    from: 'from-emerald-900', 
    via: 'via-gray-950', 
    to: 'to-black', 
    accent: 'emerald', 
    text: 'text-emerald-500',
    button: 'bg-emerald-600',
    buttonHover: 'hover:bg-emerald-500'
  },
  sunset: { 
    id: 'sunset',
    label: 'Sunset', 
    from: 'from-orange-900', 
    via: 'via-stone-950', 
    to: 'to-black', 
    accent: 'orange', 
    text: 'text-orange-500',
    button: 'bg-orange-600',
    buttonHover: 'hover:bg-orange-500'
  },
  royal: { 
    id: 'royal',
    label: 'Royal', 
    from: 'from-violet-900', 
    via: 'via-gray-950', 
    to: 'to-black', 
    accent: 'violet', 
    text: 'text-violet-500',
    button: 'bg-violet-600',
    buttonHover: 'hover:bg-violet-500'
  },
};