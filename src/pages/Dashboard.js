import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../api';

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getDashboardStats()
      .then(r => setStats(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const riskClass = r => r === 'HIGH' ? 'high-col' : r === 'MEDIUM' ? 'med-col' : r === 'LOW' ? 'low-col' : 'safe-col';

  return (
    <div className="fade-in">
      {/* Stat row */}
      <div className="stat-row">
        <div className="stat-box">
          <span className="stat-n">{loading ? '—' : stats?.totalScans ?? 0}</span>
          <span className="stat-l">Total scans</span>
        </div>
        <div className="stat-box">
          <span className="stat-n red">{loading ? '—' : stats?.maliciousFound ?? 0}</span>
          <span className="stat-l">Threats found</span>
        </div>
        <div className="stat-box">
          <span className="stat-n grn">{loading ? '—' : stats?.safeFound ?? 0}</span>
          <span className="stat-l">Clean scans</span>
        </div>
        <div className="stat-box">
          <span className="stat-n">{loading ? '—' : stats?.highRisk ?? 0}</span>
          <span className="stat-l">High risk</span>
        </div>
      </div>

      {/* Dash body */}
      <div className="dash-body">
        {/* Left — activity */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="panel-head">
            <span className="panel-title">Recent Activity</span>
            <span className="panel-meta">Updates after each scan</span>
          </div>

          {error && <div className="error-box" style={{ margin: 16 }}>{error}</div>}

          {loading ? (
            <div className="empty-state">
              <div className="empty-icon">⬡</div>
              <div className="empty-title">Loading...</div>
            </div>
          ) : !stats?.recentScans?.length ? (
            <div className="empty-state">
              <div className="empty-icon">⬡</div>
              <div className="empty-title">No scans yet</div>
              <div className="empty-sub">Run an Email, URL or Deepfake scan — results will appear here.</div>
            </div>
          ) : (
            <div>
              {stats.recentScans.map(s => (
                <div className="act-row" key={s.scanId}>
                  <span className="act-type">{s.type}</span>
                  <span className="act-label">{s.inputSummary || '—'}</span>
                  <span className={`badge badge-${s.label.toLowerCase()}`}>{s.label}</span>
                  <span className={`badge badge-${s.riskLevel.toLowerCase()}`}>{s.riskLevel}</span>
                  <span className="act-time">{new Date(s.scannedAt).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right — scan CTAs */}
        <div className="dash-right">
          <div className="panel-head"><span className="panel-title">Where to Scan?</span></div>
          <div className="scan-cta">
            <div className="scan-cta-inner">
              <div className="cta-label">Choose a scan type</div>
              <div className="cta-card" onClick={() => navigate('/scan/email')}>
                <div className="cta-left">
                  <div className="cta-ib">✉</div>
                  <div>
                    <div className="cta-name">Email Scan</div>
                    <div className="cta-desc">Upload .eml — phishing, spoofing, AI detection</div>
                  </div>
                </div>
                <span className="cta-arrow">→</span>
              </div>
              <div className="cta-card" onClick={() => navigate('/scan/url')}>
                <div className="cta-left">
                  <div className="cta-ib">⛓</div>
                  <div>
                    <div className="cta-name">URL Scan</div>
                    <div className="cta-desc">Paste any URL — VirusTotal, 95 engines</div>
                  </div>
                </div>
                <span className="cta-arrow">→</span>
              </div>
              <div className="cta-card" onClick={() => navigate('/scan/media')}>
                <div className="cta-left">
                  <div className="cta-ib">◉</div>
                  <div>
                    <div className="cta-name">Deepfake Detect</div>
                    <div className="cta-desc">Upload image/video — Hive AI detection</div>
                  </div>
                </div>
                <span className="cta-arrow">→</span>
              </div>
            </div>
            <div className="legend-row">
              <div className="legend-item"><div className="legend-sq" style={{ background: 'var(--red)' }} /><span>HIGH</span></div>
              <div className="legend-item"><div className="legend-sq" style={{ background: '#333' }} /><span>MED</span></div>
              <div className="legend-item"><div className="legend-sq" style={{ background: '#1a1a1a' }} /><span>LOW</span></div>
              <div className="legend-item"><div className="legend-sq" style={{ background: 'var(--green)' }} /><span>SAFE</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
