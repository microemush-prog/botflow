export enum NodeType {
  TRIGGER = 'TRIGGER',
  ROUTER = 'ROUTER',
  AGENT = 'AGENT',
  TOOL = 'TOOL',
  PROCESSOR = 'PROCESSOR',
  OUTPUT = 'OUTPUT',
  ERROR = 'ERROR'
}

export interface NodeData {
  id: string;
  type: NodeType;
  label: string;
  description?: string;
  async?: boolean;
  humanInLoop?: boolean;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
}

export interface GraphNode extends NodeData {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GraphData {
  nodes: NodeData[];
  edges: EdgeData[];
}

export interface LayoutedGraph {
  nodes: GraphNode[];
  edges: EdgeData[];
  width: number;
  height: number;
}

export interface SimulationResponse {
  path: string[];
  response: string;
}
