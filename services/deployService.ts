import { GoogleGenAI } from "@google/genai";
import { GraphData } from "../types";

const GEMINI_API_KEY = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const generateBotCode = async (graph: GraphData, language: 'python' | 'typescript' | 'text'): Promise<string> => {
  if (!GEMINI_API_KEY) return "# Error: API Key not configured.";

  let langPrompt = "";
  if (language === 'python') langPrompt = "Python (using python-telegram-bot v20+ and asyncio)";
  else if (language === 'typescript') langPrompt = "TypeScript (using grammy.js or telegraf)";
  else langPrompt = "Natural Language (Plain English Text Description)";

  const prompt = `
    You are an expert Telegram Bot Developer and System Architect.
    
    Task: Convert the following Workflow Graph JSON into ${langPrompt}.
    
    Graph Data:
    ${JSON.stringify(graph)}
    
    Requirements:
    ${language === 'text' 
      ? "1. Provide a clear, step-by-step textual walkthrough of the user journey.\n2. Explain the role of each agent and tool.\n3. Describe the logic flow and decision points." 
      : "1. Implement the logic for each node type.\n2. Assume simple keyword matching for Routers.\n3. Use placeholders for Agents/Tools.\n4. Output ONLY the code."
    }
    
    Output ONLY the content (code or text). Do not include markdown backticks.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    let code = response.text || "# No output generated.";
    // Strip markdown
    code = code.replace(/^```(?:python|typescript|javascript|text)?\n/, '').replace(/\n```$/, '');
    return code;
  } catch (error) {
    console.error("Gen Error:", error);
    return `# Error generating content: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
};

export const DEPLOYMENT_LOGS = [
  "Initializing deployment environment...",
  "Verifying graph integrity...",
  "Allocating secure container (Alpine Linux)...",
  "Installing system dependencies...",
  "Installing python-telegram-bot...",
  "Installing langchain...",
  "Installing vector-store-driver...",
  "Compiling workflow graph...",
  "Optimizing router weights...",
  "Provisioning API endpoints...",
  "Setting up webhook listeners...",
  "Deploying to Edge Region (us-east-1)...",
  "Health check passed [200 OK].",
  "Bot is LIVE and listening for updates."
];