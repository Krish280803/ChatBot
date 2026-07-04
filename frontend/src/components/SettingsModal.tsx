import { useState } from 'react';
import { X, User, Key, Shield, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  setUserName: (name: string) => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  userName,
  setUserName,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'api' | 'security'>('profile');
  const [tempName, setTempName] = useState(userName);
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('GEMINI_API_KEY') || '');
  const [openaiKey, setOpenaiKey] = useState(() => localStorage.getItem('OPENAI_API_KEY') || '');
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUserName(tempName);
    triggerSuccess();
  };

  const handleSaveKeys = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('GEMINI_API_KEY', geminiKey);
    localStorage.setItem('OPENAI_API_KEY', openaiKey);
    triggerSuccess();
  };

  const triggerSuccess = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <h2 style={{ fontSize: '1.25rem' }}>System Settings</h2>
          <button className="btn-icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="modal-body">
          <div className="settings-tabs">
            <button
              className={`settings-tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User className="w-4 h-4 inline-block mr-2" />
              Profile
            </button>
            <button
              className={`settings-tab ${activeTab === 'api' ? 'active' : ''}`}
              onClick={() => setActiveTab('api')}
            >
              <Key className="w-4 h-4 inline-block mr-2" />
              API Keys
            </button>
            <button
              className={`settings-tab ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <Shield className="w-4 h-4 inline-block mr-2" />
              Security
            </button>
          </div>

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 500 }}>
                  Display Name
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="Enter name"
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 500 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-input"
                  value="srikrishna@desktop-platform.com"
                  disabled
                  style={{ opacity: 0.6, cursor: 'not-allowed' }}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                  Email configuration is locked by domain administrator.
                </span>
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', marginTop: '8px' }}>
                {savedSuccess ? <Check className="w-4 h-4" /> : 'Save Profile'}
              </button>
            </form>
          )}

          {activeTab === 'api' && (
            <form onSubmit={handleSaveKeys} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 500 }}>
                  Google Gemini API Key
                </label>
                <input
                  type="password"
                  className="form-input"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIzaSy..."
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 500 }}>
                  OpenAI API Key
                </label>
                <input
                  type="password"
                  className="form-input"
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="sk-proj-..."
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', marginTop: '8px' }}>
                {savedSuccess ? <Check className="w-4 h-4" /> : 'Save API Keys'}
              </button>
            </form>
          )}

          {activeTab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>Multi-Factor Authentication (MFA)</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Secure your account with an OTP authenticator app
                  </div>
                </div>
                <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px' }}>
                  <input
                    type="checkbox"
                    checked={mfaEnabled}
                    onChange={(e) => {
                      setMfaEnabled(e.target.checked);
                      triggerSuccess();
                    }}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0, left: 0, right: 0, bottom: 0,
                      backgroundColor: mfaEnabled ? 'var(--primary)' : 'var(--border-color)',
                      transition: '.4s',
                      borderRadius: '34px'
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        content: '""',
                        height: '18px', width: '18px',
                        left: mfaEnabled ? '22px' : '3px',
                        bottom: '3px',
                        backgroundColor: 'white',
                        transition: '.4s',
                        borderRadius: '50%'
                      }}
                    />
                  </span>
                </label>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <div style={{ fontWeight: 500, fontSize: '0.95rem', marginBottom: '8px' }}>Active Access Role</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span className="provider-badge badge-google">USER</span>
                  <span className="provider-badge badge-openai">ADMIN</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
