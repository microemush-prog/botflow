import { GraphData, LayoutedGraph, GraphNode } from '../types';
import { NODE_WIDTH as WIDTH, NODE_HEIGHT as HEIGHT, VERTICAL_SPACING as V_GAP, HORIZONTAL_SPACING as H_GAP } from '../constants';

/**
 * A simple hierarchical layout algorithm.
 * Since we can't rely on heavy external libraries like dagre being pre-installed in all environments without npm,
 * we implement a robust level-based layout.
 */
export const calculateLayout = (data: GraphData): LayoutedGraph => {
  const { nodes, edges } = data;
  
  // 1. Build adjacency list and in-degree map
  const adj: Record<string, string[]> = {};
  const inDegree: Record<string, number> = {};
  
  nodes.forEach(n => {
    adj[n.id] = [];
    inDegree[n.id] = 0;
  });
  
  edges.forEach(e => {
    if (adj[e.source]) adj[e.source].push(e.target);
    if (inDegree[e.target] !== undefined) inDegree[e.target]++;
  });

  // 2. Assign levels (BFS)
  // Roots are nodes with in-degree 0. If no roots (cycles), pick the first one.
  let queue: { id: string, level: number }[] = [];
  const roots = nodes.filter(n => inDegree[n.id] === 0);
  
  if (roots.length === 0 && nodes.length > 0) {
    // Fallback for circular graphs: pick first node
    queue.push({ id: nodes[0].id, level: 0 });
  } else {
    queue = roots.map(n => ({ id: n.id, level: 0 }));
  }

  const levels: Record<string, number> = {};
  const maxLevelNodes: Record<number, string[]> = {};
  const visited = new Set<string>();

  while (queue.length > 0) {
    const { id, level } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);

    levels[id] = level;
    if (!maxLevelNodes[level]) maxLevelNodes[level] = [];
    maxLevelNodes[level].push(id);

    // Look at neighbors
    if (adj[id]) {
        adj[id].forEach(neighbor => {
            // Simplified level assignment: just level + 1
            // For a better layout, we might want to ensure a node is deeper than ALL its parents,
            // but for this visualizer, a simple traversal is sufficient.
            queue.push({ id: neighbor, level: level + 1 });
        });
    }
  }

  // Handle disconnected components or missed nodes (cycles)
  nodes.forEach(n => {
    if (!visited.has(n.id)) {
       // Place unvisited nodes at the bottom or separate
       const forcedLevel = Object.keys(maxLevelNodes).length;
       levels[n.id] = forcedLevel;
       if (!maxLevelNodes[forcedLevel]) maxLevelNodes[forcedLevel] = [];
       maxLevelNodes[forcedLevel].push(n.id);
       visited.add(n.id);
    }
  });

  // 3. Position nodes
  const layoutedNodes: GraphNode[] = [];
  let maxGraphWidth = 0;
  
  Object.keys(maxLevelNodes).forEach(lvlKey => {
    const level = parseInt(lvlKey);
    const nodesInLevel = maxLevelNodes[level];
    const levelWidth = nodesInLevel.length * WIDTH + (nodesInLevel.length - 1) * H_GAP;
    maxGraphWidth = Math.max(maxGraphWidth, levelWidth);
    
    let currentX = -(levelWidth / 2); // Center align 0

    nodesInLevel.forEach(nodeId => {
      const originalNode = nodes.find(n => n.id === nodeId)!;
      layoutedNodes.push({
        ...originalNode,
        x: currentX,
        y: level * (HEIGHT + V_GAP),
        width: WIDTH,
        height: HEIGHT
      });
      currentX += WIDTH + H_GAP;
    });
  });

  // Shift all X to be positive for canvas rendering
  const offsetX = maxGraphWidth / 2 + 50; // Padding
  const offsetY = 50; // Padding

  layoutedNodes.forEach(n => {
    n.x += offsetX;
    n.y += offsetY;
  });

  const totalHeight = (Object.keys(maxLevelNodes).length * (HEIGHT + V_GAP)) + 100;

  return {
    nodes: layoutedNodes,
    edges,
    width: maxGraphWidth + 100,
    height: totalHeight
  };
};