import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { scanUrl } from '../api';

const STEPS = ['RESOLVING DOMAIN…','QUERYING VIRUSTOTAL…','ANALYZING 95 ENGINES…','COMPUTING RISK SCORE…'];

export default function UrlScan() {
  const [url, setUrl]         = useState('');
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState('');
  const navigate  = useNavigate();
  const stepTimer = useRef(null);

  const handleScan = async () => {
    if (!url.trim()) return;
    setLoading(true); setError(''); setResult(null); setStepIdx(0);
    stepTimer.current = setInterval(() => setStepIdx(i => Math.min(i+1, STEPS.length-1)), 1500);
    try {
      const res = await scanUrl(url.trim());
      setResult(res.data);
    } catch(e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      clearInterval(stepTimer.current);
      setLoading(false);
    }
  };

  const lvlClass  = r => r==='HIGH'?'high-col':r==='MEDIUM'?'med-col':r==='LOW'?'low-col':'safe-col';
  const isMal     = result?.label === 'MALICIOUS';

  return (
    <div className="fade-in" style={{ maxWidth: 900, margin: '0 auto', padding: '40px 40px' }}>

      {/* Header */}
      <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
      <div className="pg-eyebrow">Scan Tools</div>
      <div className="pg-title">URL Scan</div>
      <div className="pg-sub">Check any URL against VirusTotal's 95 threat intelligence engines.</div>

      {/* Input */}
      <div className="field">
        <label className="field-label">URL to scan</label>
        <div style={{ display:'flex', gap:10 }}>
          <input
            className="input"
            style={{ flex:1 }}
            placeholder="https://suspicious-domain.com/login"
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key==='Enter' && handleScan()}
          />
          <button className="btn btn-primary" onClick={handleScan} disabled={!url.trim()||loading}>
            {loading ? 'Scanning…' : 'Scan URL →'}
          </button>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {/* Animation */}
      {loading && (
        <div className="scan-anim on">
          <div className="scan-rings">
            <div className="sr"/><div className="sr"/><div className="sr"/>
            <div className="sr-core">⛓</div>
          </div>
          <div className="scan-label">{STEPS[stepIdx]}</div>
          <div className="prog-wrap"><div className="prog-bar" key={stepIdx}/></div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="fade-in">

          {/* Threat hero */}
          <div className="threat-hero">
            <div className="th-level">
              <div className="th-lv-tag">Risk Level</div>
              <div className={`th-lv-word ${lvlClass(result.riskLevel)}`}>{result.riskLevel}</div>
            </div>
            <div className="th-body">
              <div className="th-body-title">{result.label}</div>
              <div className="th-body-desc" style={{ fontFamily:'var(--mono)', fontSize:11, wordBreak:'break-all', color:'#555' }}>
                {result.url}
              </div>
            </div>
            <div className="th-conf">
              <div className="conf-n">{(result.confidence*100).toFixed(0)}%</div>
              <div className="conf-l">Confidence</div>
            </div>
          </div>

          {/* Engine results */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', border:'3px solid #222', boxShadow:'4px 4px 0 #1a1a1a', marginBottom:18, background:'#222' }}>
            <div style={{ background:'#111', padding:22 }}>
              <div className="rg-head">VirusTotal Results</div>
              <div className="ir">
                <span className="ir-k">Malicious</span>
                <span className={`ir-v ${result.engineResults?.virusTotal?.malicious>0?'bad':'ok'}`}>
                  {result.engineResults?.virusTotal?.malicious} engines
                </span>
              </div>
              <div className="ir">
                <span className="ir-k">Suspicious</span>
                <span className={`ir-v ${result.engineResults?.virusTotal?.suspicious>0?'warn':'ok'}`}>
                  {result.engineResults?.virusTotal?.suspicious} engines
                </span>
              </div>
              <div className="ir">
                <span className="ir-k">Total</span>
                <span className="ir-v">{result.engineResults?.virusTotal?.total} engines</span>
              </div>
              <div className="ir">
                <span className="ir-k">Verdict</span>
                <span className={`ir-v ${isMal?'bad':'ok'}`}>{result.label}</span>
              </div>
            </div>
            <div style={{ background:'#111', padding:22, borderLeft:'3px solid #222' }}>
              <div className="rg-head">Risk Assessment</div>
              <div className="ir">
                <span className="ir-k">Risk Level</span>
                <span className={`ir-v ${lvlClass(result.riskLevel)}`}>{result.riskLevel}</span>
              </div>
              <div className="ir">
                <span className="ir-k">Confidence</span>
                <span className="ir-v">{(result.confidence*100).toFixed(1)}%</span>
              </div>
              <div style={{ marginTop:14 }}>
                <div style={{ fontFamily:'var(--mono)', fontSize:9, letterSpacing:'.1em', textTransform:'uppercase', color:'#333', marginBottom:6 }}>
                  Score bar
                </div>
                <div className="conf-bar-track" style={{ height:6 }}>
                  <div className="conf-bar-fill" style={{
                    width:(result.confidence*100)+'%',
                    background: result.riskLevel==='HIGH'?'var(--red)':result.riskLevel==='SAFE'?'var(--green)':'#444'
                  }}/>
                </div>
              </div>
            </div>
          </div>

          {/* Why box */}
          {result.explanation?.length>0 && (
            <div className={`why-box${!isMal?' safe':''}`}>
              <div className={`why-head${!isMal?' safe':''}`}>
                {isMal ? 'Why it\'s malicious' : 'Why it\'s safe'}
              </div>
              <div className="why-steps">
                {result.explanation.map((e,i) => (
                  <div className="why-step" key={i}>
                    <span className="why-num">{String(i+1).padStart(2,'0')}</span>
                    <span className="why-text">{e}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendation */}
          <div className="rec">
            <div className="rec-head">Recommendation</div>
            <div className="rec-body">{result.recommendation}</div>
          </div>

          {/* Thresholds info */}
          <div style={{ border:'3px solid #222', background:'#111', padding:20, boxShadow:'4px 4px 0 #1a1a1a' }}>
            <div className="rg-head">Detection Thresholds</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
              {[['0 engines','SAFE','var(--green)'],['1-2 engines','LOW','#444'],['3-5 engines','MEDIUM','#666'],['6+ engines','HIGH','var(--red)']].map(([e,r,c])=>(
                <div key={r} style={{ textAlign:'center', padding:'12px 0', borderLeft:'3px solid #1a1a1a' }}>
                  <div style={{ fontFamily:'var(--mono)', fontSize:9, color:'#333', marginBottom:6 }}>{e}</div>
                  <div style={{ fontFamily:'var(--mono)', fontSize:16, fontWeight:700, color:c }}>{r}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
