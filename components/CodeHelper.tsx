
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { ChatSession, Message } from '../types';
import { getChatResponseStream } from '../services/geminiService';
import { SendIcon, MicIcon, UserIcon, CodeIcon } from './icons/Icons';
// @ts-ignore
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

interface CodeHelperProps {
  session: ChatSession;
  onMessagesUpdate: (sessionId: string, messages: Message[]) => void;
}

const codeSystemInstruction = `You are Rai AI, a senior software architect specializing in game development with Roblox and Lua, as well as web and app development.
You provide expert-level code, project structures, and step-by-step guides.
You can create Roblox maps, models, files, scripts, and entire games.
Your responses should be technical, precise, and include code snippets formatted in markdown.
You must always reply in Arabic, but code blocks must be in their original language.`;

export const CodeHelper: React.FC<CodeHelperProps> = ({ session, onMessagesUpdate }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages]);

  useEffect(() => {
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'ar-SA';
      recognitionRef.current.onresult = (event: any) => {
        setInput(Array.from(event.results).map((r: any) => r[0].transcript).join(''));
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const handleMicClick = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const newUserMessage: Message = { role: 'user', text: input };
    const updatedMessages = [...session.messages, newUserMessage];
    onMessagesUpdate(session.id, updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      const stream = await getChatResponseStream(updatedMessages, codeSystemInstruction);
      let newBotMessage: Message = { role: 'model', text: '' };
      onMessagesUpdate(session.id, [...updatedMessages, newBotMessage]);

      for await (const chunk of stream) {
        newBotMessage.text += chunk.text;
        onMessagesUpdate(session.id, [...updatedMessages, { ...newBotMessage }]);
      }
    } catch (error) {
      console.error('Error getting code response:', error);
      const errorMessage: Message = { role: 'model', text: 'Sorry, an error occurred while generating code.' };
      onMessagesUpdate(session.id, [...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, session, onMessagesUpdate]);
  
  return (
     <div className="flex flex-col h-full bg-[#12221c]">
        <header className="p-4 border-b border-green-800/50 text-lg font-semibold text-green-300 bg-[#1a2e26]">
            🧑‍💻 App/Game Coder
        </header>
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
            {session.messages.map((msg, index) => (
                <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                    {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center flex-shrink-0"><CodeIcon className="w-5 h-5" /></div>}
                    <div className={`max-w-3xl p-3 rounded-xl whitespace-pre-wrap ${msg.role === 'user' ? 'bg-green-700' : 'bg-green-800/60'}`}>
                        {msg.text}
                    </div>
                    {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center flex-shrink-0"><UserIcon className="w-5 h-5 text-white" /></div>}
                </div>
            ))}
             {isLoading && session.messages[session.messages.length -1].role === 'user' && (
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center flex-shrink-0"><CodeIcon className="w-5 h-5" /></div>
                    <div className="max-w-xl p-3 rounded-xl bg-green-800/60">
                        <div className="flex items-center gap-2 text-green-300">
                           <span>Compiling...</span>
                        </div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-green-800/50 bg-[#1a2e26]">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe the app, script, or game you want to build..."
                    className="flex-1 w-full px-4 py-2 bg-green-900/50 border border-green-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-200 placeholder-green-400/70 font-mono text-sm"
                />
                <button
                    type="button"
                    onClick={handleMicClick}
                    className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-green-700 hover:bg-green-600'}`}
                >
                    <MicIcon className="w-5 h-5" />
                </button>
                <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="p-2 rounded-full bg-green-600 hover:bg-green-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <SendIcon className="w-5 h-5" />
                </button>
            </form>
        </div>
    </div>
  );
};
