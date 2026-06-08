
import React, { useState, useRef, useEffect } from 'react';
import { generateImage } from '../services/geminiService';
import type { ChatSession, Message } from '../types';
import { SendIcon, ImageIcon, UserIcon } from './icons/Icons';

interface ImageGeneratorProps {
  session: ChatSession;
  onMessagesUpdate: (sessionId: string, messages: Message[]) => void;
}

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({ session, onMessagesUpdate }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages]);
  
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    const userMessage: Message = { role: 'user', text: prompt };
    onMessagesUpdate(session.id, [...session.messages, userMessage]);
    
    try {
      const imageUrl = await generateImage(prompt);
      const modelMessage: Message = { role: 'model', text: `Here is the image for: "${prompt}"`, imageUrl: imageUrl };
      onMessagesUpdate(session.id, [...session.messages, userMessage, modelMessage]);
    } catch (error) {
      console.error("Image generation failed", error);
      const errorMessage: Message = { role: 'model', text: "Sorry, I couldn't generate the image. Please try another prompt." };
      onMessagesUpdate(session.id, [...session.messages, userMessage, errorMessage]);
    } finally {
      setPrompt('');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#12221c]">
        <header className="p-4 border-b border-green-800/50 text-lg font-semibold text-green-300 bg-[#1a2e26]">
           🎨 Image Design
        </header>
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {session.messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center flex-shrink-0"><ImageIcon className="w-5 h-5" /></div>}
              <div className={`max-w-xl p-3 rounded-xl ${msg.role === 'user' ? 'bg-green-700' : 'bg-green-800/60'}`}>
                <p>{msg.text}</p>
                {msg.imageUrl && (
                  <img src={msg.imageUrl} alt={msg.text} className="mt-2 rounded-lg max-w-sm" />
                )}
              </div>
              {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center flex-shrink-0"><UserIcon className="w-5 h-5 text-white" /></div>}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center flex-shrink-0"><ImageIcon className="w-5 h-5" /></div>
              <div className="p-3 rounded-xl bg-green-800/60">
                 <p> conjuring up an image for you... 🎨</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-green-800/50 bg-[#1a2e26]">
            <form onSubmit={handleGenerate} className="flex items-center gap-2">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the image you want to create..."
                    className="flex-1 w-full px-4 py-2 bg-green-900/50 border border-green-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-200 placeholder-green-400/70"
                />
                <button
                    type="submit"
                    disabled={isLoading || !prompt.trim()}
                    className="p-2 rounded-full bg-green-600 hover:bg-green-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <SendIcon className="w-5 h-5" />
                </button>
            </form>
        </div>
    </div>
  );
};
