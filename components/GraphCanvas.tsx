import React, { useMemo, useRef, useState, useEffect } from 'react';
import { LayoutedGraph, GraphNode } from '../types';
import WorkflowNode from './WorkflowNode';
import MiniMap from './MiniMap';
import { Plus, Minus, Maximize } from 'lucide-react';

interface GraphCanvasProps {
  graph: LayoutedGraph;
  selectedNodeId: string | null;
  activeNodeId?: string | null;
  validationErrors?: Record<string, string[]>;
  onNodeSelect: (node: GraphNode) => void;
}

const GraphCanvas: React.FC<GraphCanvasProps> = ({ graph, selectedNodeId, activeNodeId, validationErrors = {}, onNodeSelect }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Transform State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 });

  // Initial center logic
  useEffect(() => {
    if (containerRef.current && graph.width > 0) {
       const { clientWidth, clientHeight } = containerRef.current;
       setContainerSize({ w: clientWidth, h: clientHeight });
       
       // Center graph initially
       const initialZoom = 0.8; 
       const x = (clientWidth - graph.width * initialZoom) / 2;
       const y = (clientHeight - graph.height * initialZoom) / 2;
       
       setPan({ x, y });
       setZoom(initialZoom);
    }
  }, [graph]);

  // Update container size on resize
  useEffect(() => {
      const updateSize = () => {
          if (containerRef.current) {
              setContainerSize({ 
                  w: containerRef.current.clientWidth, 
                  h: containerRef.current.clientHeight 
              });
          }
      };
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Mouse Handlers for Panning
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag with left click
    if (e.button === 0) {
        setIsDragging(true);
        lastMousePos.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        setPan(p => ({ x: p.x + dx, y: p.y + dy }));
        lastMousePos.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  // Wheel Handler for Zooming
  const handleWheel = (e: React.WheelEvent) => {
    const sensitivity = 0.001;
    const delta = -e.deltaY * sensitivity;
    const newZoom = Math.min(Math.max(0.1, zoom + delta), 4);
    
    if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // Calculate new pan to keep mouse position fixed relative to graph content
        const graphX = (mouseX - pan.x) / zoom;
        const graphY = (mouseY - pan.y) / zoom;
        
        setPan({
            x: mouseX - graphX * newZoom,
            y: mouseY - graphY * newZoom
        });
        setZoom(newZoom);
    }
  };

  // Control Actions
  const zoomIn = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      const newZoom = Math.min(zoom * 1.2, 4);
      // Zoom towards center
      const centerX = clientWidth / 2;
      const centerY = clientHeight / 2;
      const graphX = (centerX - pan.x) / zoom;
      const graphY = (centerY - pan.y) / zoom;
      
      setPan({
          x: centerX - graphX * newZoom,
          y: centerY - graphY * newZoom
      });
      setZoom(newZoom);
  };

  const zoomOut = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      const newZoom = Math.max(zoom / 1.2, 0.1);
      const centerX = clientWidth / 2;
      const centerY = clientHeight / 2;
      const graphX = (centerX - pan.x) / zoom;
      const graphY = (centerY - pan.y) / zoom;

      setPan({
          x: centerX - graphX * newZoom,
          y: centerY - graphY * newZoom
      });
      setZoom(newZoom);
  };

  const fitView = () => {
      if (containerRef.current) {
         const { clientWidth, clientHeight } = containerRef.current;
         const padding = 50;
         // Avoid division by zero
         const gW = Math.max(graph.width, 1);
         const gH = Math.max(graph.height, 1);
         
         const wRatio = (clientWidth - padding * 2) / gW;
         const hRatio = (clientHeight - padding * 2) / gH;
         const newZoom = Math.min(wRatio, hRatio, 1); // Max zoom 1 for fit view
         
         const x = (clientWidth - gW * newZoom) / 2;
         const y = (clientHeight - gH * newZoom) / 2;
         
         setZoom(newZoom);
         setPan({ x, y });
      }
  };

  // Calculate edges path
  const renderEdges = useMemo(() => {
    return graph.edges.map((edge) => {
      const source = graph.nodes.find((n) => n.id === edge.source);
      const target = graph.nodes.find((n) => n.id === edge.target);

      if (!source || !target) return null;

      // Draw curve from bottom of source to top of target
      const sx = source.x;
      const sy = source.y + source.height / 2;
      const tx = target.x;
      const ty = target.y - target.height / 2;

      // Cubic Bezier control points
      const c1x = sx;
      const c1y = sy + 50; // Control point 1 (down)
      const c2x = tx;
      const c2y = ty - 50; // Control point 2 (up)

      const pathData = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;

      const isSelected = selectedNodeId === source.id || selectedNodeId === target.id;
      // Also highlight edge if it connects from the active node, could be cool, but maybe distracting
      const isActive = activeNodeId === source.id;

      return (
        <g key={edge.id}>
            <path
            d={pathData}
            fill="none"
            stroke={isActive ? "#34d399" : isSelected ? "#60a5fa" : "#475569"}
            strokeWidth={isActive || isSelected ? 3 : 2}
            className="transition-colors duration-300"
            />
            {(edge.animated || isActive) && (
                 <path
                 d={pathData}
                 fill="none"
                 stroke={isActive ? "#86efac" : isSelected ? "#93c5fd" : "#94a3b8"}
                 strokeWidth={2}
                 strokeDasharray="5,5"
                 className="animate-dash opacity-60"
                 />
            )}
            {edge.label && (
                <text
                    x={(sx + tx) / 2}
                    y={(sy + ty) / 2}
                    fill={isActive ? "#86efac" : isSelected ? "#e2e8f0" : "#94a3b8"}
                    fontSize={10}
                    textAnchor="middle"
                    dy={-5}
                    className="bg-black"
                >
                    {edge.label}
                </text>
            )}
        </g>
      );
    });
  }, [graph, selectedNodeId, activeNodeId]);

  // MiniMap Viewport Calc
  const miniMapViewBox = {
      x: -pan.x / zoom,
      y: -pan.y / zoom,
      w: containerSize.w / zoom,
      h: containerSize.h / zoom
  };

  return (
    <div 
        className="relative w-full h-full rounded-lg shadow-inner bg-gray-950/50 overflow-hidden select-none"
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      
      {/* MiniMap Overlay */}
      <MiniMap graph={graph} viewBox={miniMapViewBox} />

      {/* Controls */}
      <div className="absolute bottom-6 left-6 flex flex-col gap-2 z-30">
          <button 
            onClick={zoomIn} 
            className="p-2 bg-gray-800 text-white rounded-lg shadow-lg hover:bg-gray-700 transition-colors border border-gray-700 active:bg-gray-600"
            title="Zoom In"
          >
             <Plus size={20} />
          </button>
          <button 
            onClick={zoomOut} 
            className="p-2 bg-gray-800 text-white rounded-lg shadow-lg hover:bg-gray-700 transition-colors border border-gray-700 active:bg-gray-600"
            title="Zoom Out"
          >
             <Minus size={20} />
          </button>
          <button 
            onClick={fitView} 
            className="p-2 bg-gray-800 text-white rounded-lg shadow-lg hover:bg-gray-700 transition-colors border border-gray-700 active:bg-gray-600" 
            title="Fit View"
          >
             <Maximize size={20} />
          </button>
      </div>

      {/* Zoom Level Indicator */}
      <div className="absolute top-4 right-4 text-xs text-gray-500 bg-black/40 px-2 py-1 rounded pointer-events-none backdrop-blur-sm z-20">
          {Math.round(zoom * 100)}%
      </div>

      {/* Transformed Content */}
      <div 
        style={{ 
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            width: graph.width, 
            height: graph.height,
            position: 'absolute',
            top: 0,
            left: 0,
            willChange: 'transform'
        }}
      >
        <svg 
            className="absolute top-0 left-0 overflow-visible pointer-events-none"
            width={graph.width}
            height={graph.height}
        >
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
                </marker>
            </defs>
            {renderEdges}
        </svg>
        
        {graph.nodes.map((node) => (
            <WorkflowNode
                key={node.id}
                node={node}
                selected={selectedNodeId === node.id}
                active={activeNodeId === node.id}
                errors={validationErrors[node.id]}
                onSelect={onNodeSelect}
            />
        ))}
      </div>
    </div>
  );
};

export default GraphCanvas;