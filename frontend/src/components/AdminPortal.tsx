import { Activity, Shield, Users, DollarSign, Database, ArrowLeft } from 'lucide-react';

interface AdminPortalProps {
  onClose: () => void;
}

export default function AdminPortal({ onClose }: AdminPortalProps) {
  const stats = [
    { title: 'Total Tokens Used', value: '4.82 M', sub: '+12.4% vs yesterday', trend: 'up', icon: <Activity className="w-5 h-5 text-primary" /> },
    { title: 'Active Users', value: '84', sub: '12 sessions idle', trend: 'up', icon: <Users className="w-5 h-5 text-secondary" /> },
    { title: 'Model API Spending', value: '$14.28', sub: 'Budget threshold: $150', trend: 'down', icon: <DollarSign className="w-5 h-5 text-status-success" /> },
    { title: 'RAG Embeddings', value: '14,802', sub: 'Vector index updated 4m ago', trend: 'up', icon: <Database className="w-5 h-5 text-accent" /> },
  ];

  const modelMetrics = [
    { name: 'Gemini 1.5 Flash', requests: 1240, avgLatency: '118ms', cost: '$0.37', efficiency: '98%' },
    { name: 'Gemini 1.5 Pro', requests: 380, avgLatency: '372ms', cost: '$2.66', efficiency: '94%' },
    { name: 'Claude 3.5 Sonnet', requests: 490, avgLatency: '418ms', cost: '$7.35', efficiency: '91%' },
    { name: 'GPT-4o', requests: 310, avgLatency: '344ms', cost: '$3.10', efficiency: '93%' },
    { name: 'GPT-4o Mini', requests: 810, avgLatency: '142ms', cost: '$0.12', efficiency: '97%' },
  ];

  const auditLogs = [
    { timestamp: '17:21:40', user: 'Sophia (Dev)', action: 'System Prompt Template update', status: 'SUCCESS' },
    { timestamp: '17:15:22', user: 'Alex (Strategy)', action: 'PDF Context Vector Upload', status: 'SUCCESS' },
    { timestamp: '17:08:11', user: 'Marcus (Admin)', action: 'MFA Configuration Lock toggle', status: 'SUCCESS' },
    { timestamp: '16:54:33', user: 'Sophia (Dev)', action: 'Compare model thread start', status: 'SUCCESS' },
    { timestamp: '16:32:05', user: 'Alex (Strategy)', action: 'Export session report to PDF', status: 'SUCCESS' },
  ];

  return (
    <div className="admin-container fade-in">
      <div className="admin-header">
        <button
          className="btn btn-secondary"
          onClick={onClose}
          style={{ marginBottom: '16px', display: 'inline-flex', alignItems: 'center' }}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Workspace
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Shield className="w-8 h-8 text-primary" />
          <div>
            <h1>Admin Control Panel</h1>
            <p>Monitor platform statistics, model consumption metrics, and security audit logs.</p>
          </div>
        </div>
      </div>

      <div className="admin-grid">
        {stats.map((st, idx) => (
          <div className="glass-card stat-card" key={idx}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <span className="stat-card-title">{st.title}</span>
              {st.icon}
            </div>
            <div className="stat-card-value">{st.value}</div>
            <div className={`stat-card-sub ${st.trend === 'up' ? 'trend-up' : 'trend-down'}`}>
              {st.sub}
            </div>
          </div>
        ))}
      </div>

      <div className="admin-layout-two-col">
        <div className="glass-card admin-card">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Model Execution Metrics
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '10px' }}>Model Name</th>
                <th style={{ padding: '10px' }}>Invocations</th>
                <th style={{ padding: '10px' }}>Avg Latency</th>
                <th style={{ padding: '10px' }}>Accumulated Cost</th>
                <th style={{ padding: '10px' }}>Accuracy Rate</th>
              </tr>
            </thead>
            <tbody>
              {modelMetrics.map((model, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '12px 10px', fontWeight: 500, color: 'var(--text-primary)' }}>{model.name}</td>
                  <td style={{ padding: '12px 10px', color: 'var(--text-secondary)' }}>{model.requests}</td>
                  <td style={{ padding: '12px 10px', color: 'var(--text-secondary)' }}>{model.avgLatency}</td>
                  <td style={{ padding: '12px 10px', color: 'var(--text-secondary)' }}>{model.cost}</td>
                  <td style={{ padding: '12px 10px', color: 'var(--status-success)', fontWeight: 500 }}>{model.efficiency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-card admin-card">
          <h3 style={{ marginBottom: '16px' }}>System Audit Logs</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {auditLogs.map((log, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', borderBottom: idx !== auditLogs.length - 1 ? '1px solid var(--border-color)' : '', paddingBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    [{log.timestamp}]
                  </span>
                  <span className="provider-badge badge-google" style={{ fontSize: '0.65rem' }}>
                    {log.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                  {log.action}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Triggered by: {log.user}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
