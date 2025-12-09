/**
 * Anthropic API client for Claude AI integration
 */

import Anthropic from "@anthropic-ai/sdk";

function getAnthropicApiKey(): string {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error("ANTHROPIC_API_KEY is not set in environment variables");
  }
  return key;
}

// Lazy initialization of Anthropic client
let anthropicInstance: Anthropic | null = null;

function getAnthropicClient(): Anthropic {
  if (!anthropicInstance) {
    anthropicInstance = new Anthropic({
      apiKey: getAnthropicApiKey(),
    });
  }
  return anthropicInstance;
}

export const anthropic = {
  messages: {
    create: async (params: any) => {
      const client = getAnthropicClient();
      return client.messages.create(params);
    },
  },
};

export const MODEL = "claude-sonnet-4-20250514";

/**
 * Message structure for Anthropic API
 */
export interface AnthropicMessage {
  role: "user" | "assistant";
  content: string | Array<{ type: string; [key: string]: any }>;
}

/**
 * Tool definition structure
 */
export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: string;
    properties: Record<string, any>;
    required?: string[];
  };
}

/**
 * Calls Anthropic API with messages and optional tools
 */
export async function callAnthropicAPI(
  messages: AnthropicMessage[],
  tools?: ToolDefinition[],
  systemPrompt?: string
) {
  try {
    const params: any = {
      model: MODEL,
      max_tokens: 4096,
      messages: messages as any,
    };

    if (systemPrompt) {
      params.system = systemPrompt;
    }

    if (tools && tools.length > 0) {
      params.tools = tools;
    }

    const response = await anthropic.messages.create(params);
    return response;
  } catch (error: any) {
    console.error("Anthropic API error:", error);
    throw new Error(
      error.message || "Failed to call Anthropic API"
    );
  }
}

