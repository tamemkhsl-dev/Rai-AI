
import React, { useState } from 'react';
import { Logo } from './Logo';
import type { ChatSession, Feature } from '../types';
import { FeatureType } from '../types';
import { ChatIcon, PlusIcon, CodeIcon, ImageIcon, VideoIcon } from './icons/Icons';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewSession: (feature: Feature) => void;
  onSelectSession: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, sessions, activeSessionId, onNewSession, onSelectSession }) => {
    const [showNewChatOptions, setShowNewChatOptions] = useState(false);
    
    const featureOptions = [
        { type: FeatureType.Chat, icon: <ChatIcon className="w-5 h-5" />, label: "دردشة" },
        { type: FeatureType.Image, icon: <ImageIcon className="w-5 h-5" />, label: "تصميم صور" },
        { type: FeatureType.Video, icon: <VideoIcon className="w-5 h-5" />, label: "تصميم فيديو" },
        { type: FeatureType.Code, icon: <CodeIcon className="w-5 h-5" />, label: "مساعد برمجي" },
    ];
    
  return (
    <>
      <div className={`fixed inset-0 bg-black/60 z-30 md:hidden ${isOpen ? 'block' : 'hidden'}`} onClick={() => setIsOpen(false)}></div>
      <aside className={`absolute md:relative z-40 flex flex-col w-72 bg-[#1a2e26] h-full transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="p-4 border-b border-green-800/50">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          <h3 className="px-2 py-1 text-xs font-semibold text-green-400 uppercase tracking-wider">الدردشات السابقة</h3>
          <ul className="mt-2 space-y-1">
            {sessions.map(session => (
              <li key={session.id}>
                <button
                  onClick={() => onSelectSession(session.id)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md flex items-center gap-3 transition-colors ${
                    activeSessionId === session.id
                      ? 'bg-green-700/50 text-green-100'
                      : 'text-green-300 hover:bg-green-800/40'
                  }`}
                >
                  <ChatIcon className="w-4 h-4" />
                  <span className="truncate flex-1">{session.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 mt-auto border-t border-green-800/50 relative">
          {showNewChatOptions && (
            <div className="absolute bottom-full right-4 mb-2 w-56 bg-[#213e34] border border-green-700 rounded-lg shadow-xl p-2 space-y-1">
                {featureOptions.map(opt => (
                     <button
                        key={opt.type}
                        onClick={() => {
                            onNewSession(opt.type);
                            setShowNewChatOptions(false);
                        }}
                        className="w-full flex items-center gap-3 text-left px-3 py-2 text-sm rounded-md text-green-200 hover:bg-green-700/50"
                     >
                        {opt.icon}
                        {opt.label}
                    </button>
                ))}
            </div>
          )}
          <button
            onClick={() => setShowNewChatOptions(prev => !prev)}
            className="flex items-center justify-center w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            إنشاء دردشة جديدة
          </button>
        </div>
      </aside>
    </>
  );
};
