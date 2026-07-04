import { useState, useEffect } from 'react';
import { useTheme } from './hooks/useTheme';
import { MODELS } from './constants/models';
import { type Conversation, type Message, type Attachment } from './types';
import { getMockAIResponse } from './utils/mockResponse';
import { streamAIResponse } from './utils/api';
import Sidebar from './components/Sidebar';
import ChatWorkspace from './components/ChatWorkspace';
import SettingsModal from './components/SettingsModal';
import AdminPortal from './components/AdminPortal';
import CommandPalette from './components/CommandPalette';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [activePage, setActivePage] = useState<'chat' | 'admin'>('chat');
  const [userName, setUserName] = useState('Srikrishna');
  const [selectedModelId, setSelectedModelId] = useState('gemini-1.5-pro');
  const [compareMode, setCompareMode] = useState(false);

  // Modals visibility
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Seed initial conversations history so it is interactive on load
  const [conversations, setConversations] = useState<Conversation[]>(() => [
    {
      id: 'chat-1',
      title: 'PostgreSQL pgvector in Spring',
      createdAt: new Date().toLocaleTimeString(),
      activeModelId: 'gemini-1.5-pro',
      messages: [
        {
          id: 'msg-1',
          role: 'user',
          content: 'How do I configure postgres pgvector with Spring Boot 3?',
          timestamp: '17:08:11'
        },
        {
          id: 'msg-2',
          role: 'assistant',
          content: getMockAIResponse('How do I configure postgres pgvector with Spring Boot 3?', MODELS[0]),
          timestamp: '17:08:13',
          modelId: 'gemini-1.5-pro'
        }
      ]
    },
    {
      id: 'chat-2',
      title: 'Rust vs Go concurrency',
      createdAt: new Date().toLocaleTimeString(),
      activeModelId: 'claude-3-5-sonnet',
      messages: [
        {
          id: 'msg-3',
          role: 'user',
          content: 'Compare Rust vs Go concurrency model',
          timestamp: '16:32:01'
        },
        {
          id: 'msg-4',
          role: 'assistant',
          content: getMockAIResponse('Compare Rust vs Go concurrency model', MODELS[2]),
          timestamp: '16:32:05',
          modelId: 'claude-3-5-sonnet'
        }
      ]
    }
  ]);

  const [activeChatId, setActiveChatId] = useState<string | null>('chat-1');

  // Keyboard Shortcuts (Phase 2 & 3)
  useEffect(() => {
    const handleGlobalShortcuts = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdKey = isMac ? e.metaKey : e.ctrlKey;

      // Cmd+K / Ctrl+K - Command Palette
      if (cmdKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }

      // Alt+N - New Chat
      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewChat();
      }

      // Alt+S - Settings
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setSettingsOpen((prev) => !prev);
      }

      // Alt+A - Admin
      if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setActivePage((prev) => (prev === 'chat' ? 'admin' : 'chat'));
      }

      // Alt+T - Theme Toggle
      if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, [theme]);

  const handleSelectChat = (id: string) => {
    setActivePage('chat');
    setActiveChatId(id);
  };

  const handleNewChat = () => {
    const newId = `chat-${Math.random().toString(36).substring(7)}`;
    const newChat: Conversation = {
      id: newId,
      title: 'New Conversation',
      createdAt: new Date().toLocaleTimeString(),
      activeModelId: selectedModelId,
      messages: []
    };
    setConversations((prev) => [newChat, ...prev]);
    setActiveChatId(newId);
    setActivePage('chat');
  };

  const handleDeleteChat = (id: string) => {
    setConversations((prev) => prev.filter((chat) => chat.id !== id));
    if (activeChatId === id) {
      setActiveChatId(conversations[1]?.id || null);
    }
  };

  const activeChat = conversations.find((chat) => chat.id === activeChatId) || null;

  // Handle Send Message (includes streaming simulation)
  const handleSendMessage = (content: string, attachments?: Attachment[]) => {
    if (!activeChatId) return;

    const userMsg: Message = {
      id: `msg-${Math.random().toString(36).substring(7)}`,
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString().substring(0, 5),
      attachments
    };

    // Update messages local array
    setConversations((prev) =>
      prev.map((chat) => {
        if (chat.id === activeChatId) {
          const updatedMsgs = [...chat.messages, userMsg];
          // Update title if it was named default
          const title = chat.title === 'New Conversation' ? content.substring(0, 24) + (content.length > 24 ? '...' : '') : chat.title;
          return { ...chat, messages: updatedMsgs, title };
        }
        return chat;
      })
    );

    const primaryModel = MODELS.find((m) => m.id === selectedModelId) || MODELS[0];
    const useRAG = !!(attachments && attachments.length > 0);

    if (!compareMode) {
      // 1. Create assistant placeholder message
      const assistantMsgId = `msg-stream-${Math.random().toString(36).substring(7)}`;
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString().substring(0, 5),
        modelId: selectedModelId
      };

      setConversations((prev) =>
        prev.map((chat) => {
          if (chat.id === activeChatId) {
            return { ...chat, messages: [...chat.messages, assistantMsg] };
          }
          return chat;
        })
      );

      // 2. Trigger stream response
      streamAIResponse(
        content,
        primaryModel,
        useRAG,
        (chunk) => {
          setConversations((prev) =>
            prev.map((chat) => {
              if (chat.id === activeChatId) {
                return {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: m.content + chunk } : m
                  )
                };
              }
              return chat;
            })
          );
        },
        (meta) => {
          console.log("Model response meta details: ", meta);
        },
        (fullText) => {
          setConversations((prev) =>
            prev.map((chat) => {
              if (chat.id === activeChatId) {
                return {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: fullText } : m
                  )
                };
              }
              return chat;
            })
          );
        },
        (err) => {
          console.error("Stream generation failed: ", err);
        }
      );
    } else {
      // 1. Create two assistant placeholders for side-by-side streams
      const compModelId = MODELS.filter(m => m.id !== selectedModelId)[0]?.id || MODELS[0].id;
      const compModel = MODELS.find(m => m.id === compModelId) || MODELS[1] || MODELS[0];

      const msgAId = `msg-stream-a-${Math.random().toString(36).substring(7)}`;
      const msgBId = `msg-stream-b-${Math.random().toString(36).substring(7)}`;

      const msgA: Message = {
        id: msgAId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString().substring(0, 5),
        modelId: primaryModel.id
      };

      const msgB: Message = {
        id: msgBId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString().substring(0, 5),
        modelId: compModel.id
      };

      setConversations((prev) =>
        prev.map((chat) => {
          if (chat.id === activeChatId) {
            return { ...chat, messages: [...chat.messages, msgA, msgB] };
          }
          return chat;
        })
      );

      // 2. Stream from Primary Model (A)
      streamAIResponse(
        content,
        primaryModel,
        useRAG,
        (chunk) => {
          setConversations((prev) =>
            prev.map((chat) => {
              if (chat.id === activeChatId) {
                return {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === msgAId ? { ...m, content: m.content + chunk } : m
                  )
                };
              }
              return chat;
            })
          );
        },
        () => {},
        (fullText) => {
          setConversations((prev) =>
            prev.map((chat) => {
              if (chat.id === activeChatId) {
                return {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === msgAId ? { ...m, content: fullText } : m
                  )
                };
              }
              return chat;
            })
          );
        },
        (err) => console.error("Model A failed", err)
      );

      // 3. Stream from Comparison Model (B)
      streamAIResponse(
        content,
        compModel,
        useRAG,
        (chunk) => {
          setConversations((prev) =>
            prev.map((chat) => {
              if (chat.id === activeChatId) {
                return {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === msgBId ? { ...m, content: m.content + chunk } : m
                  )
                };
              }
              return chat;
            })
          );
        },
        () => {},
        (fullText) => {
          setConversations((prev) =>
            prev.map((chat) => {
              if (chat.id === activeChatId) {
                return {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === msgBId ? { ...m, content: fullText } : m
                  )
                };
              }
              return chat;
            })
          );
        },
        (err) => console.error("Model B failed", err)
      );
    }
  };

  const handleStartFirstMessage = (content: string) => {
    if (!activeChatId) {
      handleNewChat();
    }
    // We send message directly to active session
    setTimeout(() => {
      handleSendMessage(content);
    }, 50);
  };

  return (
    <>
      {/* Dynamic Blur Orbs */}
      <div className="blur-orb blur-orb-1"></div>
      <div className="blur-orb blur-orb-2"></div>

      <Sidebar
        conversations={conversations}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAdmin={() => setActivePage('admin')}
        toggleTheme={toggleTheme}
        theme={theme}
        userName={userName}
      />

      {activePage === 'chat' ? (
        <ChatWorkspace
          activeChat={activeChat}
          selectedModelId={selectedModelId}
          setSelectedModelId={setSelectedModelId}
          compareMode={compareMode}
          setCompareMode={setCompareMode}
          onSendMessage={handleSendMessage}
          onStartFirstMessage={handleStartFirstMessage}
        />
      ) : (
        <AdminPortal onClose={() => setActivePage('chat')} />
      )}

      {/* Settings Modal overlay */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        userName={userName}
        setUserName={setUserName}
      />

      {/* Command Palette overlay */}
      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNewChat={handleNewChat}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAdmin={() => setActivePage('admin')}
        toggleTheme={toggleTheme}
        theme={theme}
      />
    </>
  );
}
