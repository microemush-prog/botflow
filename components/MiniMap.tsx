import React from 'react';
import { LayoutedGraph, NodeType } from '../types';

interface MiniMapProps {
  graph: LayoutedGraph;
  viewBox: { x: number; y: number; w: number; h: number };
}

const getNodeColor = (type: NodeType) => {
  switch (type) {
    case NodeType.TRIGGER: return '#10b981'; // emerald-500
    case NodeType.ROUTER: return '#8b5cf6'; // violet-500
    case NodeType.AGENT: return '#3b82f6'; // blue-500
    case NodeType.TOOL: return '#f97316'; // orange-500
    case NodeType.PROCESSOR: return '#06b6d4'; // cyan-500
    case NodeType.OUTPUT: return '#d946ef'; // fuchsia-500
    case NodeType.ERROR: return '#ef4444'; // red-500
    default: return '#6b7280'; // gray-500
  }
};

const MiniMap: React.FC<MiniMapProps> = ({ graph, viewBox }) => {
  const mapWidth = 200;
  // Ensure we don't divide by zero
  const graphW = Math.max(graph.width, 1);
  const graphH = Math.max(graph.height, 1);
  const scale = mapWidth / graphW; 
  const mapHeight = graphH * scale;

  return (
    <div className="absolute bottom-6 right-6 w-[200px] bg-gray-900/90 border border-gray-700 shadow-2xl rounded-lg overflow-hidden z-20 pointer-events-none backdrop-blur-sm">
      <div className="relative w-full h-full">
        <svg width="100%" height={mapHeight} viewBox={`0 0 ${graphW} ${graphH}`}>
          <rect width="100%" height="100%" fill="#0f172a" opacity="0.8" />
          
          {/* Edges */}
          {graph.edges.map((e) => {
            const s = graph.nodes.find((n) => n.id === e.source);
            const t = graph.nodes.find((n) => n.id === e.target);
            if (!s || !t) return null;
            return (
              <line
                key={e.id}
                x1={s.x}
                y1={s.y} 
                x2={t.x}
                y2={t.y}
                stroke="#475569"
                strokeWidth={20} 
                strokeOpacity={0.5}
              />
            );
          })}
  
          {/* Nodes */}
          {graph.nodes.map((n) => (
            <rect
              key={n.id}
              x={n.x - n.width / 2}
              y={n.y - n.height / 2}
              width={n.width}
              height={n.height}
              fill={getNodeColor(n.type)}
              rx={n.height / 2} 
              opacity={0.9}
            />
          ))}
  
          {/* Viewport Indicator */}
          <rect
            x={viewBox.x}
            y={viewBox.y}
            width={viewBox.w}
            height={viewBox.h}
            fill="transparent"
            stroke="white"
            strokeWidth={15 / scale} // Make stroke consistent visually
            vectorEffect="non-scaling-stroke" // Alternative if supported, but manual scaling is fine
            strokeOpacity={0.8}
          />
        </svg>
      </div>
    </div>
  );
};

export default MiniMap;