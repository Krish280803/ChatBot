import React, { useState, useRef, useEffect } from 'react';
import { MODELS } from '../constants/models';
import { type Conversation, type Attachment } from '../types';
import {
  Send,
  Paperclip,
  Mic,
  Copy,
  Check,
  FileText,
  Trash2,
  Sparkles,
  Zap,
  Brain,
  Cpu,
  Terminal,
  Code,
  Globe,
  User
} from 'lucide-react';

interface ChatWorkspaceProps {
  activeChat: Conversation | null;
  selectedModelId: string;
  setSelectedModelId: (id: string) => void;
  compareMode: boolean;
  setCompareMode: (val: boolean) => void;
  onSendMessage: (content: string, attachments?: Attachment[], modelId?: string) => void;
  onStartFirstMessage: (content: string) => void;
}

export default function ChatWorkspace({
  activeChat,
  selectedModelId,
  setSelectedModelId,
  compareMode,
  setCompareMode,
  onSendMessage,
  onStartFirstMessage
}: ChatWorkspaceProps) {
  const [inputValue, setInputValue] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  
  // RAG Ingestion simulation states
  const [ragStatus, setRagStatus] = useState<'idle' | 'parsing' | 'embedded'>('idle');
  const [ragDocName, setRagDocName] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);
  const leftChatEndRef = useRef<HTMLDivElement>(null);
  const rightChatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeModel = MODELS.find((m) => m.id === selectedModelId) || MODELS[0];
  
  // Secondary model for comparison mode
  const [comparisonModelId, setComparisonModelId] = useState(() => {
    const remaining = MODELS.filter((m) => m.id !== selectedModelId);
    return remaining[0]?.id || MODELS[0].id;
  });
  
  const compModel = MODELS.find((m) => m.id === comparisonModelId) || MODELS[1] || MODELS[0];

  // Auto-scroll messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    leftChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    rightChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  // Model selection check
  useEffect(() => {
    if (selectedModelId === comparisonModelId) {
      const remaining = MODELS.filter((m) => m.id !== selectedModelId);
      if (remaining.length > 0) {
        setComparisonModelId(remaining[0].id);
      }
    }
  }, [selectedModelId]);

  const handleSend = () => {
    if (!inputValue.trim() && attachments.length === 0) return;
    
    if (!activeChat) {
      onStartFirstMessage(inputValue);
    } else {
      onSendMessage(inputValue, attachments);
    }

    setInputValue('');
    setAttachments([]);
    setRagStatus('idle');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Mock File Upload (Phase 8 OCR/PDF Analysis)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const newAttachment: Attachment = {
      id: Math.random().toString(36).substring(7),
      name: file.name,
      sizeBytes: file.size,
      type: file.type || 'application/octet-stream',
      url: '#'
    };

    setAttachments((prev) => [...prev, newAttachment]);
    
    // Simulate RAG embeddings pipeline
    setRagDocName(file.name);
    setRagStatus('parsing');
    setTimeout(() => {
      setRagStatus('embedded');
    }, 1800);
  };

  // Mock Voice input (Phase 8 Voice)
  const toggleVoice = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      setTimeout(() => {
        setInputValue((prev) => {
          const suffix = prev ? ' ' : '';
          return prev + suffix + 'Compare the pricing model of Anthropic Claude vs Google Gemini API endpoints.';
        });
        setIsListening(false);
      }, 3000);
    }
  };

  // Copy code helper
  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const getModelIcon = (iconName: string) => {
    switch (iconName) {
      case 'sparkles': return <Sparkles className="w-4 h-4 text-primary" />;
      case 'zap': return <Zap className="w-4 h-4 text-status-warning" />;
      case 'brain': return <Brain className="w-4 h-4 text-status-success" />;
      case 'cpu': return <Cpu className="w-4 h-4 text-accent" />;
      case 'terminal': return <Terminal className="w-4 h-4 text-primary" />;
      default: return <Code className="w-4 h-4 text-text-secondary" />;
    }
  };

  const getProviderBadgeClass = (provider: string) => {
    switch (provider) {
      case 'Google': return 'badge-google';
      case 'OpenAI': return 'badge-openai';
      case 'Anthropic': return 'badge-anthropic';
      case 'Meta': return 'badge-meta';
      default: return 'badge-ollama';
    }
  };

  // Custom Markdown & Codeblock parser (Phase 7 Chat Experience)
  const parseMarkdown = (content: string, messageId: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const lines = part.split('\n');
        const header = lines[0].replace('```', '').trim() || 'code';
        const codeContent = lines.slice(1, -1).join('\n');
        const blockId = `${messageId}-${index}`;

        return (
          <div className="glass-card" style={{ margin: '14px 0', overflow: 'hidden', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }} key={index}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 16px',
                background: 'rgba(0,0,0,0.2)',
                borderBottom: '1px solid var(--border-color)',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)'
              }}
            >
              <span>{header.toUpperCase()}</span>
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.78rem'
                }}
                onClick={() => handleCopyCode(codeContent, blockId)}
              >
                {copiedCodeId === blockId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-status-success" />
                    <span className="text-status-success">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy code</span>
                  </>
                )}
              </button>
            </div>
            <pre style={{ margin: 0, padding: '16px', background: 'rgba(0,0,0,0.15)', overflowX: 'auto' }}>
              <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-primary)' }}>{codeContent}</code>
            </pre>
          </div>
        );
      }

      // Parse line-by-line for headings, lists, and paragraphs
      const lines = part.split('\n');
      return (
        <div key={index}>
          {lines.map((line, lineIdx) => {
            const trimmed = line.trim();

            if (trimmed.startsWith('#### ')) {
              return <h4 key={lineIdx} style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '12px', marginBottom: '6px' }}>{parseInline(trimmed.substring(5))}</h4>;
            }
            if (trimmed.startsWith('### ')) {
              return <h3 key={lineIdx} style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '14px', marginBottom: '8px' }}>{parseInline(trimmed.substring(4))}</h3>;
            }
            if (trimmed.startsWith('## ')) {
              return <h2 key={lineIdx} style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '16px', marginBottom: '10px' }}>{parseInline(trimmed.substring(3))}</h2>;
            }
            if (trimmed.startsWith('# ')) {
              return <h1 key={lineIdx} style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '18px', marginBottom: '12px' }}>{parseInline(trimmed.substring(2))}</h1>;
            }

            if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
              return (
                <ul key={lineIdx} style={{ margin: '4px 0 4px 20px', padding: 0, listStyleType: 'disc' }}>
                  <li style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '4px' }}>
                    {parseInline(trimmed.substring(2))}
                  </li>
                </ul>
              );
            }

            if (trimmed === '') {
              return <div key={lineIdx} style={{ height: '6px' }} />;
            }

            return (
              <p key={lineIdx} style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '8px' }}>
                {parseInline(line)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  // Helper parser for inline bold, italic, and code snippets
  const parseInline = (text: string): React.ReactNode[] => {
    const codeParts = text.split(/(`[^`]+`)/g);
    
    return codeParts.flatMap((part, idx) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return [<code key={`code-${idx}`} style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--accent)' }}>{part.slice(1, -1)}</code>];
      }
      
      const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
      return boldParts.flatMap((bPart, bIdx) => {
        if (bPart.startsWith('**') && bPart.endsWith('**')) {
          return [<strong key={`bold-${idx}-${bIdx}`} style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{bPart.slice(2, -2)}</strong>];
        }
        
        const italicParts = bPart.split(/(\*[^*]+\*)/g);
        return italicParts.map((iPart, iIdx) => {
          if (iPart.startsWith('*') && iPart.endsWith('*')) {
            return <em key={`italic-${idx}-${bIdx}-${iIdx}`} style={{ fontStyle: 'italic' }}>{iPart.slice(1, -1)}</em>;
          }
          return iPart;
        });
      });
    });
  };

  const starterCards = [
    { title: 'Compare Langs', query: 'Compare the advantages of Rust vs Go for high-concurrency microservices, providing code snippets for both.' },
    { title: 'Vector RAG setup', query: 'Provide a step-by-step tutorial on how to implement PostgreSQL pgvector search in a Spring Boot 3 app.' },
    { title: 'UX Glassmorphism', query: 'Write a beautiful CSS snippet for a glassmorphic sidebar component with hover scaling.' },
    { title: 'Data Synthesis', query: 'Act as a financial analyst. Synthesize key takeaways from an income statement and draft an executive email summary.' }
  ];

  return (
    <div className="workspace">
      {/* Workspace Header */}
      <div className="workspace-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', height: '56px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {getModelIcon(activeModel.iconName)}
          <select
            value={selectedModelId}
            onChange={(e) => setSelectedModelId(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.95rem',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                {m.name}
              </option>
            ))}
          </select>
          
          {compareMode && (
            <>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0 8px' }}>vs</span>
              {getModelIcon(compModel.iconName)}
              <select
                value={comparisonModelId}
                onChange={(e) => setComparisonModelId(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {MODELS.filter(m => m.id !== selectedModelId).map((m) => (
                  <option key={m.id} value={m.id} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                    {m.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        {/* Toggles (Split Screen / Compare) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setCompareMode(!compareMode)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: compareMode ? 'var(--primary-light)' : 'transparent',
              border: compareMode ? '1px solid var(--primary-glow)' : '1px solid var(--border-color)',
              color: compareMode ? 'var(--primary)' : 'var(--text-secondary)',
              padding: '6px 12px',
              borderRadius: '16px',
              fontSize: '0.8rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <Globe className="w-3.5 h-3.5" />
            {compareMode ? 'Single Screen' : 'Split Comparison'}
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      {!activeChat ? (
        <div className="chat-container" style={{ justifyContent: 'center' }}>
          <div className="chat-welcome">
            <h1>What can I help you build?</h1>
            <p>Select a model template or enter your own prompts to begin engineering.</p>
            
            <div className="welcome-grid">
              {starterCards.map((card, idx) => (
                <div
                  key={idx}
                  className="glass-card welcome-card glass-card-hover"
                  onClick={() => {
                    setInputValue(card.query);
                  }}
                >
                  <h3>{card.title}</h3>
                  <p>{card.query.substring(0, 75)}...</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : !compareMode ? (
        /* SINGLE CHAT VIEW */
        <div className="chat-container">
          {activeChat.messages.map((msg) => (
            <div key={msg.id} className={`message-row ${msg.role === 'user' ? 'user' : 'assistant'}`}>
              {msg.role === 'assistant' && (
                <div className="message-avatar assistant-avatar">
                  {getModelIcon(MODELS.find(m => m.id === msg.modelId)?.iconName || activeModel.iconName)}
                </div>
              )}
              <div className="message-bubble">
                {msg.role === 'assistant' && (
                  <div className="message-meta">
                    <span>{MODELS.find(m => m.id === msg.modelId)?.name || activeModel.name}</span>
                    <span>•</span>
                    <span>Just now</span>
                  </div>
                )}
                {parseMarkdown(msg.content, msg.id)}
                
                {msg.attachments && msg.attachments.map((att) => (
                  <div key={att.id} className="attachment-badge">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{att.name} ({(att.sizeBytes / 1024).toFixed(1)} KB)</span>
                  </div>
                ))}
              </div>
              {msg.role === 'user' && (
                <div className="message-avatar" style={{ background: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'var(--primary-glow)' }}>
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          
          {/* Simulated typing indicator */}
          {activeChat.messages.length > 0 && activeChat.messages[activeChat.messages.length - 1].role === 'user' && (
            <div className="message-row assistant">
              <div className="message-avatar assistant-avatar">
                {getModelIcon(activeModel.iconName)}
              </div>
              <div className="message-bubble">
                <div className="message-meta">
                  <span>{activeModel.name}</span>
                  <span>•</span>
                  <span className="processing-indicator">Thinking...</span>
                </div>
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      ) : (
        /* COMPARISON MODE SPLIT VIEW (Phase 6 / 7) */
        <div className="comparison-layout">
          {/* LEFT PANE - Model A */}
          <div className="comparison-pane">
            <div className="comparison-pane-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {getModelIcon(activeModel.iconName)}
                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{activeModel.name}</span>
                <span className={`provider-badge ${getProviderBadgeClass(activeModel.provider)}`} style={{ fontSize: '0.65rem' }}>
                  {activeModel.provider}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Latency: {activeModel.latencyMs}ms</span>
                <span>${activeModel.costPer1kTokens}/1k</span>
              </div>
            </div>
            <div className="comparison-pane-messages">
              {activeChat.messages.map((msg) => {
                // If it is user message, render. If it is assistant message, render only if modelId matches Model A
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="message-row user" style={{ maxWidth: '100%' }}>
                      <div className="message-bubble" style={{ padding: '10px 14px', fontSize: '0.9rem' }}>
                        {msg.content}
                      </div>
                    </div>
                  );
                } else if (msg.modelId === activeModel.id) {
                  return (
                    <div key={msg.id} className="message-row assistant" style={{ maxWidth: '100%' }}>
                      <div className="message-bubble" style={{ padding: '10px 14px', fontSize: '0.9rem' }}>
                        {parseMarkdown(msg.content, msg.id)}
                      </div>
                    </div>
                  );
                }
                return null;
              })}
              
              {activeChat.messages.length > 0 && activeChat.messages[activeChat.messages.length - 1].role === 'user' && (
                <div className="message-row assistant">
                  <div className="message-bubble">
                    <span className="processing-indicator" style={{ fontSize: '0.8rem' }}>Generating responses...</span>
                  </div>
                </div>
              )}
              <div ref={leftChatEndRef} />
            </div>
          </div>

          {/* RIGHT PANE - Model B */}
          <div className="comparison-pane">
            <div className="comparison-pane-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {getModelIcon(compModel.iconName)}
                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{compModel.name}</span>
                <span className={`provider-badge ${getProviderBadgeClass(compModel.provider)}`} style={{ fontSize: '0.65rem' }}>
                  {compModel.provider}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Latency: {compModel.latencyMs}ms</span>
                <span>${compModel.costPer1kTokens}/1k</span>
              </div>
            </div>
            <div className="comparison-pane-messages">
              {activeChat.messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="message-row user" style={{ maxWidth: '100%' }}>
                      <div className="message-bubble" style={{ padding: '10px 14px', fontSize: '0.9rem' }}>
                        {msg.content}
                      </div>
                    </div>
                  );
                } else if (msg.modelId === compModel.id) {
                  return (
                    <div key={msg.id} className="message-row assistant" style={{ maxWidth: '100%' }}>
                      <div className="message-bubble" style={{ padding: '10px 14px', fontSize: '0.9rem' }}>
                        {parseMarkdown(msg.content, msg.id)}
                      </div>
                    </div>
                  );
                }
                return null;
              })}
              
              {activeChat.messages.length > 0 && activeChat.messages[activeChat.messages.length - 1].role === 'user' && (
                <div className="message-row assistant">
                  <div className="message-bubble">
                    <span className="processing-indicator" style={{ fontSize: '0.8rem' }}>Generating responses...</span>
                  </div>
                </div>
              )}
              <div ref={rightChatEndRef} />
            </div>
          </div>
        </div>
      )}

      {/* Input Panel */}
      <div className="chat-input-wrapper" style={{ padding: '16px 20px' }}>
        {/* PDF RAG Ingestion Banner */}
        {ragStatus === 'parsing' && (
          <div style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="processing-indicator">●</span>
            <span>Parsing document <b>{ragDocName}</b>...</span>
          </div>
        )}
        {ragStatus === 'embedded' && (
          <div style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--status-success)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check className="w-3.5 h-3.5 text-status-success" />
            <span>Document loaded! You can query <b>{ragDocName}</b>.</span>
          </div>
        )}

        {/* Attachments list above input */}
        {attachments.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '0 8px 8px 8px' }}>
            {attachments.map((att) => (
              <div key={att.id} className="attachment-badge" style={{ margin: 0 }}>
                <FileText className="w-3.5 h-3.5" />
                <span>{att.name}</span>
                <button
                  className="btn-icon"
                  style={{ width: '20px', height: '20px', marginLeft: '6px', padding: 0 }}
                  onClick={() => {
                    setAttachments(attachments.filter(a => a.id !== att.id));
                    setRagStatus('idle');
                  }}
                >
                  <Trash2 className="w-3 text-status-danger" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="chat-input-container" style={{ borderRadius: '24px', padding: '6px 12px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileUpload}
            accept=".pdf,.docx,.xlsx,.txt,.csv,image/*"
          />
          <button
            className="btn-icon"
            title="Attach Document"
            onClick={() => fileInputRef.current?.click()}
            style={{ width: '32px', height: '32px', borderRadius: '50%', color: 'var(--text-muted)' }}
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <button
            className="btn-icon"
            onClick={toggleVoice}
            style={{ width: '32px', height: '32px', borderRadius: '50%', color: isListening ? 'var(--status-danger)' : 'var(--text-muted)' }}
            title={isListening ? 'Listening...' : 'Voice Dictation'}
          >
            <Mic className="w-4 h-4" />
          </button>
          
          <div style={{ width: '1px', height: '20px', background: 'var(--border-color)', margin: '0 4px' }} />
          
          <textarea
            className="chat-textarea"
            placeholder={compareMode ? "Type a prompt for comparison..." : `Message ${activeModel.name}...`}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', resize: 'none', color: 'var(--text-primary)', padding: '6px 4px', height: '36px', minHeight: '36px', maxHeight: '120px', lineHeight: '1.4' }}
          />

          <button
            className="btn btn-primary"
            style={{ width: '32px', height: '32px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            onClick={handleSend}
            disabled={!inputValue.trim() && attachments.length === 0}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
