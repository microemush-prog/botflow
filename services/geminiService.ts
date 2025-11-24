import { GoogleGenAI, Type } from "@google/genai";
import { GraphData, NodeType, SimulationResponse } from "../types";

const GEMINI_API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

const cleanJson = (text: string): string => {
  if (!text) return "{}";
  let cleaned = text.trim();
  // Remove markdown code blocks if present (more robust regex)
  if (cleaned.includes("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
  }
  return cleaned;
};

export const analyzeNode = async (nodeLabel: string, nodeDescription: string, context: string): Promise<string> => {
  if (!GEMINI_API_KEY) return "Gemini API Key not found. Please configure your environment.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Context: Use the following Telegram Bot workflow context: "${context}".
        Task: Explain the role of the agent/node labeled "${nodeLabel}" with description "${nodeDescription}". 
        Keep it concise (under 50 words), professional, and focused on system architecture.
      `,
    });
    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Analysis service temporarily unavailable.";
  }
};

export const suggestWorkflowModification = async (currentGraph: GraphData, userPrompt: string): Promise<GraphData | null> => {
  if (!GEMINI_API_KEY) {
      console.error("API Key missing");
      return null;
  }

  const systemPrompt = `
    You are a System Architect for Telegram Bots. 
    You have a JSON representation of a workflow graph.
    
    Current Nodes: ${JSON.stringify(currentGraph.nodes.map(n => ({id: n.id, label: n.label, type: n.type})))}
    
    User Request: "${userPrompt}"

    Task: Return a JSON object containing the NEW full graph structure (nodes and edges).
    
    Rules:
    1. Maintain existing IDs where possible to preserve context.
    2. Generate unique IDs for new nodes.
    3. 'type' MUST be one of: TRIGGER, ROUTER, AGENT, TOOL, PROCESSOR, OUTPUT, ERROR.
    4. Connect new nodes logically. 
    5. Ensure the graph starts with a TRIGGER and ends with OUTPUT or ERROR where appropriate.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                nodes: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            type: { type: Type.STRING, enum: Object.values(NodeType) },
                            label: { type: Type.STRING },
                            description: { type: Type.STRING },
                            async: { type: Type.BOOLEAN },
                            humanInLoop: { type: Type.BOOLEAN }
                        },
                        required: ["id", "type", "label"]
                    }
                },
                edges: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            source: { type: Type.STRING },
                            target: { type: Type.STRING },
                            label: { type: Type.STRING },
                            animated: { type: Type.BOOLEAN }
                        },
                        required: ["id", "source", "target"]
                    }
                }
            }
        }
      }
    });
    
    const text = cleanJson(response.text || "");
    if (!text) return null;
    
    const newGraph = JSON.parse(text) as GraphData;
    return newGraph;
  } catch (error) {
    console.error("Gemini Modification Error:", error);
    return null;
  }
};

export const runSimulation = async (graph: GraphData, userInput: string): Promise<SimulationResponse | null> => {
  if (!GEMINI_API_KEY) return null;

  const systemPrompt = `
    You are a workflow execution engine for a Telegram Bot.
    
    Graph Structure:
    ${JSON.stringify(graph)}

    User Input: "${userInput}"

    Task:
    1. Identify the Trigger node.
    2. Simulate the traversal path through the graph based on the user input and the node/edge logic.
       - If a Router is encountered, choose the single most relevant edge based on the edge label and user intent.
    3. Generate a realistic final response that the 'Output' node would send.

    Return JSON matching: { path: string[], response: string }
    The 'path' array MUST contain the IDs of the nodes visited in order, starting from the Trigger.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                path: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                },
                response: { type: Type.STRING }
            }
        }
      }
    });

    const text = cleanJson(response.text || "");
    if (!text) return null;
    return JSON.parse(text) as SimulationResponse;
  } catch (e) {
    console.error("Simulation Error", e);
    return null;
  }
};