import { GraphData, NodeType } from '../types';

export const validateGraph = (data: GraphData): Record<string, string[]> => {
  const errors: Record<string, string[]> = {};
  const { nodes, edges } = data;

  const outgoing = new Map<string, number>();
  const incoming = new Map<string, number>();

  // Initialize counts
  nodes.forEach(n => {
    outgoing.set(n.id, 0);
    incoming.set(n.id, 0);
  });

  // Calculate degrees
  edges.forEach(e => {
    outgoing.set(e.source, (outgoing.get(e.source) || 0) + 1);
    incoming.set(e.target, (incoming.get(e.target) || 0) + 1);
  });

  // Validate each node
  nodes.forEach(node => {
    const nodeErrors: string[] = [];

    // Check Description
    if (!node.description || node.description.trim().length === 0) {
      nodeErrors.push("Description is missing");
    }

    // Check Connectivity
    const inCount = incoming.get(node.id) || 0;
    const outCount = outgoing.get(node.id) || 0;

    switch (node.type) {
      case NodeType.TRIGGER:
        if (outCount === 0) nodeErrors.push("Trigger has no outgoing path");
        if (inCount > 0) nodeErrors.push("Trigger should be a starting point");
        break;
      
      case NodeType.OUTPUT:
      case NodeType.ERROR:
        if (inCount === 0) nodeErrors.push("Unreachable end node");
        // Allow outgoing edges for loops, recovery flows, or post-processing
        break;
      
      default:
        // Intermediate nodes (ROUTER, AGENT, TOOL, PROCESSOR)
        if (inCount === 0) nodeErrors.push("Node is unreachable");
        if (outCount === 0) nodeErrors.push("Dead end (no outgoing connections)");
        break;
    }

    if (nodeErrors.length > 0) {
      errors[node.id] = nodeErrors;
    }
  });

  return errors;
};