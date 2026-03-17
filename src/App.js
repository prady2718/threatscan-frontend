import React, { useEffect, useState, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import EmailScan from './pages/EmailScan';
import UrlScan from './pages/UrlScan';
import MediaScan from './pages/MediaScan';
import History from './pages/History';
import './App.css';

// ── Contexts ──────────────────────────────────────────────────────────────────
export const ThemeContext = createContext({ theme: 'dark', toggleTheme: () => {} });
export const LangContext  = createContext({ lang: 'en', setLang: () => {} });

// ── Translations ──────────────────────────────────────────────────────────────
export const TRANSLATIONS = {
  en: {
    heroTag:      'Cybersecurity Intelligence Platform',
    heroDesc:     'Detect phishing emails, malicious URLs, deepfakes and AI-generated threats using machine learning and 95+ threat engines.',
    startScanning:'Start Scanning',
    viewDashboard:'View Dashboard',
    statEngines:  'VT Engines',
    statAccuracy: 'Accuracy',
    statModels:   'ML Models',
    statStatus:   'Status',
    scanTools:    'Scan Tools',
    whatWeDo:     'What we detect',
    emailScan:    'Email Scan',
    urlScan:      'URL Scan',
    deepfake:     'Deepfake Detect',
    emailDesc:    'Upload .eml — phishing, spoofing, AI detection',
    urlDesc:      'Paste URL — VirusTotal 95 engines',
    deepfakeDesc: 'Upload image/video — Hive AI detection',
    runScan:      'Run scan',
    howItWorks:   'How it works',
    pipeline:     'Detection Pipeline',
    step1Title:   'Upload',
    step1Desc:    'Upload email, URL or media file',
    step2Title:   'Analyze',
    step2Desc:    'ML models + rule engine run in parallel',
    step3Title:   'Cross-check',
    step3Desc:    '95 VirusTotal engines + Hive AI',
    step4Title:   'Report',
    step4Desc:    'Risk level, confidence score, recommendation',
    dashboard:    'Dashboard',
    history:      'History',
    overview:     'Overview',
    records:      'Records',
    active:       'ACTIVE',
    analyst:      'Analyst',
    admin:        'Admin',
    allSystems:   'All systems operational',
  },
  hi: {
    heroTag:      'साइबर सुरक्षा इंटेलिजेंस प्लेटफॉर्म',
    heroDesc:     'मशीन लर्निंग और 95+ थ्रेट इंजन का उपयोग करके फ़िशिंग ईमेल, दुर्भावनापूर्ण URL, डीपफेक और AI-जेनरेटेड खतरों का पता लगाएं।',
    startScanning:'स्कैन शुरू करें',
    viewDashboard:'डैशबोर्ड देखें',
    statEngines:  'VT इंजन',
    statAccuracy: 'सटीकता',
    statModels:   'ML मॉडल',
    statStatus:   'स्थिति',
    scanTools:    'स्कैन टूल्स',
    whatWeDo:     'हम क्या पहचानते हैं',
    emailScan:    'ईमेल स्कैन',
    urlScan:      'URL स्कैन',
    deepfake:     'डीपफेक जांच',
    emailDesc:    '.eml अपलोड करें — फ़िशिंग, स्पूफिंग, AI जांच',
    urlDesc:      'URL डालें — VirusTotal 95 इंजन',
    deepfakeDesc: 'इमेज/वीडियो अपलोड — Hive AI जांच',
    runScan:      'स्कैन करें',
    howItWorks:   'यह कैसे काम करता है',
    pipeline:     'डिटेक्शन पाइपलाइन',
    step1Title:   'अपलोड',
    step1Desc:    'ईमेल, URL या मीडिया फ़ाइल अपलोड करें',
    step2Title:   'विश्लेषण',
    step2Desc:    'ML मॉडल + नियम इंजन समानांतर में चलते हैं',
    step3Title:   'क्रॉस-चेक',
    step3Desc:    '95 VirusTotal इंजन + Hive AI',
    step4Title:   'रिपोर्ट',
    step4Desc:    'जोखिम स्तर, विश्वास स्कोर, सिफारिश',
    dashboard:    'डैशबोर्ड',
    history:      'इतिहास',
    overview:     'अवलोकन',
    records:      'रिकॉर्ड',
    active:       'सक्रिय',
    analyst:      'विश्लेषक',
    admin:        'व्यवस्थापक',
    allSystems:   'सभी सिस्टम चालू',
  }
};

// ── Clock ────────────────────────────────────────────────────────────────────
function Clock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tb-time">{time}</span>;
}

// ── Crumb map ────────────────────────────────────────────────────────────────
const CRUMB_MAP = {
  '/':           'HOME',
  '/dashboard':  'DASHBOARD',
  '/scan/email': 'EMAIL SCAN',
  '/scan/url':   'URL SCAN',
  '/scan/media': 'DEEPFAKE DETECT',
  '/history':    'HISTORY',
};

// ── Shell ────────────────────────────────────────────────────────────────────
function Shell() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { lang, setLang }      = useContext(LangContext);
  const t = TRANSLATIONS[lang];

  const navGroups = [
    { section: t.overview, links: [
      { to: '/',           label: 'Home',          icon: '⬡' },
      { to: '/dashboard',  label: t.dashboard,     icon: '▦' },
    ]},
    { section: t.scanTools, links: [
      { to: '/scan/email', label: t.emailScan,     icon: '✉' },
      { to: '/scan/url',   label: t.urlScan,       icon: '⛓' },
      { to: '/scan/media', label: t.deepfake,      icon: '◉' },
    ]},
    { section: t.records,  links: [
      { to: '/history',    label: t.history,       icon: '≡' },
    ]},
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo" onClick={() => navigate('/')}>
          <span className="logo-text">THREATSCAN</span>
          <span className="logo-tag">Threat Intelligence</span>
          <div className="logo-live">
            <div className="live-dot"/>
            <span>{t.active}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map(g => (
            <React.Fragment key={g.section}>
              <div className="nav-section">{g.section}</div>
              {g.links.map(l => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  <span><span className="nav-icon">{l.icon}</span>{l.label}</span>
                </NavLink>
              ))}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-row">
            <div className="user-sq">TS</div>
            <div>
              <div className="user-nm">{t.analyst}</div>
              <div className="user-rl">{t.admin}</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="body-col">
        <header className="topbar">
          <div className="tb-crumb">
            <span>THREATSCAN</span>
            <span className="tb-sep">/</span>
            <span className="tb-cur">{CRUMB_MAP[location.pathname] || 'PAGE'}</span>
          </div>
          <div className="tb-right">
            <Clock />
            {/* Language toggle */}
            <button
              className="tb-btn"
              onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')}
              title="Toggle language"
            >
              {lang === 'en' ? 'हिंदी' : 'ENG'}
            </button>
            {/* Theme toggle */}
            <button
              className="tb-btn"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </header>

        <div className="main-content">
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/dashboard"   element={<Dashboard />} />
            <Route path="/scan/email"  element={<EmailScan />} />
            <Route path="/scan/url"    element={<UrlScan />} />
            <Route path="/scan/media"  element={<MediaScan />} />
            <Route path="/history"     element={<History />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

// ── App root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [lang,  setLang]  = useState(() => localStorage.getItem('lang')  || 'en');

  const toggleTheme = () => setTheme(t => {
    const next = t === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    return next;
  });

  const handleSetLang = fn => setLang(prev => {
    const next = typeof fn === 'function' ? fn(prev) : fn;
    localStorage.setItem('lang', next);
    return next;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LangContext.Provider value={{ lang, setLang: handleSetLang }}>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </LangContext.Provider>
    </ThemeContext.Provider>
  );
}
