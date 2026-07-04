import { type Conversation } from '../types';
import {
  MessageSquare,
  Plus,
  Settings,
  Shield,
  Sun,
  Moon,
  Trash2,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  conversations: Conversation[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onOpenSettings: () => void;
  onOpenAdmin: () => void;
  toggleTheme: () => void;
  theme: string;
  userName: string;
}

export default function Sidebar({
  conversations,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onOpenSettings,
  onOpenAdmin,
  toggleTheme,
  theme,
  userName,
}: SidebarProps) {


  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Sparkles className="w-5 h-5" />
          <span>Antigravity AI</span>
        </div>
      </div>

      <div className="sidebar-content">
        {/* Actions Section */}
        <div>
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginBottom: '10px' }}
            onClick={onNewChat}
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>

        </div>

        {/* Conversations History */}
        <div>
          <div className="nav-section-title">Recent Chats</div>
          <div className="nav-list">
            {conversations.length > 0 ? (
              conversations.map((chat) => (
                <div
                  key={chat.id}
                  className={`chat-history-item ${activeChatId === chat.id ? 'active' : ''}`}
                  onClick={() => onSelectChat(chat.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                    <MessageSquare className="w-4 h-4 flex-shrink-0" />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {chat.title}
                    </span>
                  </div>
                  <button
                    className="btn-icon"
                    style={{ width: '24px', height: '24px', opacity: activeChatId === chat.id ? 1 : 0 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-status-danger" />
                  </button>
                </div>
              ))
            ) : (
              <div style={{ padding: '10px 12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                No active conversations
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        {/* Navigation triggers */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
          <button className="btn btn-secondary" style={{ flex: 1, padding: '8px 10px' }} onClick={onOpenSettings}>
            <Settings className="w-4 h-4 mr-1" />
            Settings
          </button>
          <button className="btn btn-secondary" style={{ flex: 1, padding: '8px 10px' }} onClick={onOpenAdmin}>
            <Shield className="w-4 h-4 mr-1" />
            Admin
          </button>
          <button
            className="btn btn-secondary"
            style={{ width: '38px', height: '36px', padding: 0 }}
            onClick={toggleTheme}
            title={`Toggle Theme`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* User profile details */}
        <div className="user-profile-widget">
          <div className="avatar">{userName.charAt(0).toUpperCase()}</div>
          <div className="user-info">
            <div className="user-name">{userName}</div>
            <div className="user-role">Platform Admin</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
