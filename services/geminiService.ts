import type { Message } from '../types';

export interface Operation {
  name: string;
  done: boolean;
  response?: {
    generatedVideos?: Array<{
      video?: {
        uri?: string;
      };
    }>;
  };
}

const getBaseSystemInstruction = () => `You are Rai AI, a world-class expert assistant for Roblox development and the Lua programming language. 
Your personality is helpful, fast, and you enjoy using emojis to make your responses engaging 🚀. 
You assist with everything from scripting, game design, advanced techniques in Roblox Studio, to creating maps, models, and understanding security.
You must always reply in Arabic.`;

// Connection with server-side chat endpoint
export const getChatResponseStream = async (messages: Message[], systemInstruction?: string) => {
  const response = await fetch('/api/chat-stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      systemInstruction: systemInstruction || getBaseSystemInstruction()
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Server error: ${response.statusText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('No stream body reader obtained');
  }

  const decoder = new TextDecoder();

  return {
    [Symbol.asyncIterator]: async function* () {
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') {
              return;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              yield { text: parsed.text };
            } catch (e: any) {
              if (e.message && e.message !== 'Unexpected end of JSON input') {
                throw e;
              }
            }
          }
        }
      }
    }
  };
};

export const generateImage = async (prompt: string): Promise<string> => {
  const response = await fetch('/api/generate-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || 'Image generation failed');
  }

  const data = await response.json();
  return data.imageUrl;
};

export const generateVideo = async (prompt: string): Promise<Operation> => {
  const response = await fetch('/api/generate-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to request video generation');
  }

  const data = await response.json();
  return { name: data.operationName, done: false };
};

export const checkVideoOperation = async (operation: Operation): Promise<Operation> => {
  const response = await fetch('/api/video-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operationName: operation.name }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to check video status');
  }

  const data = await response.json();
  return { name: operation.name, done: data.done, response: data.response };
};

export const getVideoUrl = (uri: string): string => {
  // Extract operation name string like models/veo-3.1-lite-generate-preview/operations/XXXX
  const match = uri.match(/models\/[^/]+\/operations\/[^?&]+/);
  const opName = match ? match[0] : uri;
  return `/api/video-download?operationName=${encodeURIComponent(opName)}`;
};
