
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Onboarding } from './components/Onboarding';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { ImageGenerator } from './components/ImageGenerator';
import { VideoGenerator } from './components/VideoGenerator';
import { CodeHelper } from './components/CodeHelper';
import { useLocalStorage } from './hooks/useLocalStorage'; // Used for active session ID only
import type { User, ChatSession, Feature, Message } from './types';
import { FeatureType } from './types';
import { v4 as uuidv4 } from 'uuid';
import { MenuIcon, XIcon } from './components/icons/Icons';

const App: React.FC = () => {
  // We manage user and sessions with standard state to allow switching profiles based on email
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  
  // We keep active session ID in local storage for convenience, but it resets if user changes
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Effect: Try to auto-login if there was a previous session
  useEffect(() => {
    const lastEmail = localStorage.getItem('devo-last-email');
    if (lastEmail) {
      loadUserData(lastEmail);
    }
  }, []);

  // Effect: Save data whenever user or sessions change
  useEffect(() => {
    if (user && user.email) {
      const dataToSave = {
        user: user,
        sessions: sessions
      };
      localStorage.setItem(`devo-data-${user.email}`, JSON.stringify(dataToSave));
      localStorage.setItem('devo-last-email', user.email);
    }
  }, [user, sessions]);

  const loadUserData = (email: string) => {
    try {
      const savedData = localStorage.getItem(`devo-data-${email}`);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setUser(parsed.user);
        setSessions(parsed.sessions || []);
      }
    } catch (e) {
      console.error("Failed to load user data", e);
    }
  };

  const activeSession = useMemo(() => {
    return sessions.find(s => s.id === activeSessionId) || null;
  }, [sessions, activeSessionId]);

  const handleLogin = (name: string, gender: string, email: string) => {
    const storageKey = `devo-data-${email}`;
    const existingData = localStorage.getItem(storageKey);

    if (existingData) {
      // Restore existing user
      try {
        const parsed = JSON.parse(existingData);
        // Update name/gender but keep the email and history
        const updatedUser = { ...parsed.user, name, gender, email };
        setUser(updatedUser);
        setSessions(parsed.sessions || []);
        // Set active session to the last one if exists
        if (parsed.sessions && parsed.sessions.length > 0) {
            setActiveSessionId(parsed.sessions[0].id);
        }
      } catch (e) {
        console.error("Error parsing existing data", e);
        // Fallback if data is corrupt
        setupNewUser(name, gender, email);
      }
    } else {
      // Create new user
      setupNewUser(name, gender, email);
    }
  };

  const setupNewUser = (name: string, gender: string, email: string) => {
    const newUser = { name, gender, email };
    setUser(newUser);
    setSessions([]);
    // Immediately create a first session
    const newSession: ChatSession = {
        id: uuidv4(),
        title: `New Chat Session`,
        messages: [],
        feature: FeatureType.Chat,
        createdAt: new Date().toISOString(),
    };
    setSessions([newSession]);
    setActiveSessionId(newSession.id);
  };
  
  const createNewSession = (feature: Feature) => {
    const newSession: ChatSession = {
      id: uuidv4(),
      title: `New ${feature} Session`,
      messages: [],
      feature: feature,
      createdAt: new Date().toISOString(),
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setSidebarOpen(false);
  };

  const selectSession = (id: string) => {
    setActiveSessionId(id);
    setSidebarOpen(false);
  };

  const updateSessionMessages = useCallback((sessionId: string, newMessages: Message[]) => {
    setSessions(prev =>
      prev.map(s => {
        if (s.id === sessionId) {
          // Update title with first user message if it's a new chat
          const userMessages = newMessages.filter(m => m.role === 'user');
          const needsTitleUpdate = s.title.startsWith('New ') && userMessages.length > 0;
          const newTitle = needsTitleUpdate ? userMessages[0].text.substring(0, 30) + '...' : s.title;
          return { ...s, messages: newMessages, title: newTitle };
        }
        return s;
      })
    );
  }, [setSessions]);

  const handleLogout = () => {
      localStorage.removeItem('devo-last-email');
      setUser(null);
      setSessions([]);
      setActiveSessionId(null);
  };

  const renderFeature = () => {
    if (!activeSession) return (
        <div className="flex flex-col items-center justify-center h-full text-green-200">
            <h2 className="text-2xl">Welcome, {user?.name}!</h2>
            <p className="mt-2 text-green-400">Select a chat or start a new one from the sidebar.</p>
        </div>
    );

    switch (activeSession.feature) {
      case FeatureType.Image:
        return <ImageGenerator session={activeSession} onMessagesUpdate={updateSessionMessages} />;
      case FeatureType.Video:
        return <VideoGenerator session={activeSession} onMessagesUpdate={updateSessionMessages} />;
      case FeatureType.Code:
        return <CodeHelper session={activeSession} onMessagesUpdate={updateSessionMessages} />;
      case FeatureType.Chat:
      default:
        return <ChatView session={activeSession} onMessagesUpdate={updateSessionMessages} />;
    }
  };

  if (!user) {
    return <Onboarding onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen w-full bg-[#12221c] text-green-100">
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onNewSession={createNewSession}
        onSelectSession={selectSession}
      />
      
      {/* Logout / User Info Helper (Desktop) */}
      <div className="hidden md:block absolute top-4 right-4 z-20">
          <div className="flex items-center gap-2 bg-green-900/50 p-2 rounded-lg border border-green-800">
              <span className="text-xs text-green-300">{user.email}</span>
              <button onClick={handleLogout} className="text-xs bg-red-900/50 hover:bg-red-800 text-red-200 px-2 py-1 rounded">Logout</button>
          </div>
      </div>

      <main className="flex-1 flex flex-col h-screen relative">
        <div className="absolute top-4 left-4 z-20 md:hidden">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-md bg-green-800/50 hover:bg-green-700/70">
            {sidebarOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
        {renderFeature()}
      </main>
    </div>
  );
};

export default App;