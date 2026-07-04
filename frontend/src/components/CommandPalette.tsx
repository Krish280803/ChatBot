import React, { useEffect, useState, useRef } from 'react';
import { Search, Plus, Settings, Shield, Sun, Moon, CornerDownLeft } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  onOpenAdmin: () => void;
  toggleTheme: () => void;
  theme: string;
}

interface CommandItem {
  id: string;
  name: string;
  description: string;
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  onNewChat,
  onOpenSettings,
  onOpenAdmin,
  toggleTheme,
  theme,
}: CommandPaletteProps) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const modalRef = useRef<HTMLDivElement>(null);

  const commands: CommandItem[] = [
    {
      id: 'new-chat',
      name: 'Start New Chat',
      description: 'Create a fresh conversation thread',
      shortcut: '⌥N',
      icon: <Plus className="w-4 h-4" />,
      action: () => {
        onNewChat();
        onClose();
      },
    },
    {
      id: 'toggle-theme',
      name: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      description: 'Toggle the system theme',
      shortcut: '⌥T',
      icon: theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
      action: () => {
        toggleTheme();
        onClose();
      },
    },
    {
      id: 'settings',
      name: 'Open Settings',
      description: 'Configure your profile, security, and API keys',
      shortcut: '⌥S',
      icon: <Settings className="w-4 h-4" />,
      action: () => {
        onOpenSettings();
        onClose();
      },
    },
    {
      id: 'admin',
      name: 'Access Admin Dashboard',
      description: 'View system usage, billing, and model metrics',
      shortcut: '⌥A',
      icon: <Shield className="w-4 h-4" />,
      action: () => {
        onOpenAdmin();
        onClose();
      },
    },
  ];

  const filteredCommands = commands.filter((cmd) =>
    cmd.name.toLowerCase().includes(search.toLowerCase()) ||
    cmd.description.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="command-palette-content" ref={modalRef}>
        <div className="palette-search-container">
          <Search className="w-5 h-5 text-muted" />
          <input
            type="text"
            className="palette-search-input"
            placeholder="Type a command or search..."
            autoFocus
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
          />
        </div>
        <div className="palette-results">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd, idx) => (
              <div
                key={cmd.id}
                className={`palette-item ${idx === selectedIndex ? 'selected' : ''}`}
                onClick={cmd.action}
                onMouseEnter={() => setSelectedIndex(idx)}
              >
                <div className="palette-item-content">
                  {cmd.icon}
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{cmd.name}</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{cmd.description}</div>
                  </div>
                </div>
                {cmd.shortcut && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="palette-shortcut">{cmd.shortcut}</span>
                    {idx === selectedIndex && <CornerDownLeft className="w-3.5 h-3.5 text-primary" />}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No commands found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
