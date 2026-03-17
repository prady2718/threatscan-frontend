import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeContext, LangContext, TRANSLATIONS } from '../App';

export default function Home() {
  const navigate = useNavigate();
  const { theme } = useContext(ThemeContext);
  const { lang }  = useContext(LangContext);
  const t = TRANSLATIONS[lang];

  const features = [
    { icon: '✉', title: t.emailScan,    desc: t.emailDesc,    path: '/scan/email', color: 'var(--red)' },
    { icon: '⛓', title: t.urlScan,      desc: t.urlDesc,      path: '/scan/url',   color: 'var(--red)' },
    { icon: '◉', title: t.deepfake,     desc: t.deepfakeDesc, path: '/scan/media', color: 'var(--red)' },
  ];

  const stats = [
    { n: '95',   l: t.statEngines  },
    { n: '99%',  l: t.statAccuracy },
    { n: '3',    l: t.statModels   },
    { n: 'LIVE', l: t.statStatus   },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <div style={{
        borderBottom: 'var(--bdr)',
        padding: '80px 60px 60px',
        background: 'var(--bg)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Grid bg decoration */}
        <div style={{
          position: 'absolute', inset: 0, opacity: .03,
          backgroundImage: 'linear-gradient(var(--fg) 1px, transparent 1px), linear-gradient(90deg, var(--fg) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }}/>

        <div style={{ maxWidth: 700, position: 'relative' }}>
          <div style={{
            fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700,
            letterSpacing: '.18em', textTransform: 'uppercase',
            color: 'var(--red)', marginBottom: 20,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{ width: 8, height: 8, background: 'var(--red)', borderRadius: '50%', animation: 'blink 2s infinite' }}/>
            {t.heroTag}
          </div>
          <h1 style={{
            fontFamily: 'var(--mono)', fontSize: 'clamp(36px,6vw,72px)',
            fontWeight: 700, lineHeight: .9, letterSpacing: '-.02em',
            color: 'var(--fg)', marginBottom: 24,
          }}>
            THREAT<br/>
            <span style={{ color: 'var(--red)' }}>SCAN</span>
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-muted)', lineHeight: 1.7, maxWidth: 500, marginBottom: 36 }}>
            {t.heroDesc}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/scan/email')} style={{ fontSize: 12 }}>
              {t.startScanning} →
            </button>
            <button className="btn btn-ghost" onClick={() => navigate('/dashboard')} style={{ fontSize: 12 }}>
              {t.viewDashboard}
            </button>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="stat-row">
        {stats.map(s => (
          <div className="stat-box" key={s.l}>
            <span className="stat-n red">{s.n}</span>
            <span className="stat-l">{s.l}</span>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <div style={{ padding: '48px 60px', borderBottom: 'var(--bdr)' }}>
        <div className="pg-eyebrow">{t.scanTools}</div>
        <div className="pg-title" style={{ marginBottom: 32 }}>{t.whatWeDo}</div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0, border: 'var(--bdr)', boxShadow: '4px 4px 0 var(--shadow)' }}>
          {features.map((f, i) => (
            <div
              key={f.path}
              onClick={() => navigate(f.path)}
              style={{
                padding: '32px 28px',
                background: 'var(--bg2)',
                borderRight: i < features.length - 1 ? 'var(--bdr)' : 'none',
                cursor: 'pointer',
                transition: 'background .12s, transform .12s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg3)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg2)'; }}
            >
              <div style={{
                width: 48, height: 48, border: '2px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, marginBottom: 16, color: 'var(--text-muted)',
                background: 'var(--bg)',
              }}>{f.icon}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700, color: 'var(--fg)', marginBottom: 8 }}>
                {f.title}
              </div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)', lineHeight: 1.7 }}>
                {f.desc}
              </div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--red)', marginTop: 16 }}>
                {t.runScan} →
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ padding: '48px 60px' }}>
        <div className="pg-eyebrow">{t.howItWorks}</div>
        <div className="pg-title" style={{ marginBottom: 32 }}>{t.pipeline}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0, border: 'var(--bdr)', boxShadow: '4px 4px 0 var(--shadow)' }}>
          {[
            ['01', t.step1Title, t.step1Desc],
            ['02', t.step2Title, t.step2Desc],
            ['03', t.step3Title, t.step3Desc],
            ['04', t.step4Title, t.step4Desc],
          ].map(([n, title, desc], i, arr) => (
            <div key={n} style={{
              padding: '24px 22px',
              background: 'var(--bg)',
              borderRight: i < arr.length - 1 ? 'var(--bdr)' : 'none',
            }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700, color: 'var(--red)', marginBottom: 10, lineHeight: 1 }}>{n}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700, color: 'var(--fg)', marginBottom: 6 }}>{title}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-dim)', lineHeight: 1.7 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
