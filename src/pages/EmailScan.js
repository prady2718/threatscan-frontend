import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { scanEmail } from '../api';

const STEPS = ['PARSING EMAIL HEADERS…','RUNNING PHISHING MODEL…','DETECTING AI CONTENT…','SCANNING URLS…'];

function ScanAnim({ step }) {
  return (
    <div className="scan-anim on">
      <div className="scan-rings">
        <div className="sr"/><div className="sr"/><div className="sr"/>
        <div className="sr-core">✉</div>
      </div>
      <div className="scan-label">{step}</div>
      <div className="prog-wrap"><div className="prog-bar" key={step}/></div>
    </div>
  );
}

function WhyBox({ items, isSafe }) {
  const filtered = items?.filter(e =>
    !e.includes('ML service') && !e.includes('service error') &&
    !e.includes('score:') && !e.includes('Retry') && !e.includes('Automated detection')
  ) || [];
  if (!filtered.length) return null;
  return (
    <div className={`why-box${isSafe?' safe':''}`}>
      <div className={`why-head${isSafe?' safe':''}`}>
        {isSafe ? 'Why it\'s safe' : 'Why it\'s malicious'}
      </div>
      <div className="why-steps">
        {filtered.map((item,i) => (
          <div className="why-step" key={i}>
            <span className="why-num">{String(i+1).padStart(2,'0')}</span>
            <span className="why-text">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function UrlSummary({ urls }) {
  if (!urls?.length) return null;
  const mal  = urls.filter(u => u.label==='MALICIOUS');
  const ipv6 = urls.filter(u => u.url?.includes('[0000')||u.url?.includes('[::'));
  return (
    <div style={{ border:'3px solid #222', background:'#111', padding:22, boxShadow:'4px 4px 0 #1a1a1a', marginBottom:18 }}>
      <div className="rg-head">URL Analysis — {urls.length} URLs found</div>
      <div style={{ display:'flex', gap:32, marginBottom:16 }}>
        {[['TOTAL',urls.length,'#e8e4de'],['MALICIOUS',mal.length,'var(--red)'],['IPv6 HIDDEN',ipv6.length,'var(--red)'],['CLEAN',urls.length-mal.length-ipv6.length,'var(--green)']].map(([l,v,c])=>(
          <div key={l}>
            <div style={{ fontFamily:'var(--mono)', fontSize:28, fontWeight:700, color:v>0&&l!=='CLEAN'?c:'#e8e4de', lineHeight:1 }}>{v}</div>
            <div style={{ fontFamily:'var(--mono)', fontSize:9, letterSpacing:'.12em', textTransform:'uppercase', color:'#444', marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>
      {ipv6.map((u,i) => (
        <div className="ind ind-hi" key={i}>
          <span className="ind-mk">!</span>
          <span style={{ fontFamily:'var(--mono)', fontSize:10 }}>IPv6 obfuscated: {u.url?.substring(0,80)}…</span>
        </div>
      ))}
      {mal.filter(u=>!u.url?.includes('[0000')).map((u,i)=>(
        <div className="ind ind-hi" key={i}>
          <span className="ind-mk">!</span>
          <span style={{ fontFamily:'var(--mono)', fontSize:10 }}>{u.url} — {u.maliciousEngines}/{u.totalEngines} engines</span>
        </div>
      ))}
      {!mal.length && !ipv6.length && (
        <div className="ind ind-inf">
          <span className="ind-mk">i</span>
          <span>No URLs flagged by VirusTotal. New phishing URLs may not yet be in threat databases.</span>
        </div>
      )}
    </div>
  );
}

export default function EmailScan() {
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState('');
  const [drag, setDrag]       = useState(false);
  const inputRef  = useRef();
  const stepTimer = useRef(null);
  const navigate  = useNavigate();

  const handleFile = f => {
    if (f?.name.endsWith('.eml')) { setFile(f); setResult(null); setError(''); }
    else setError('Only .eml files accepted.');
  };

  const handleScan = async () => {
    if (!file) return;
    setLoading(true); setError(''); setResult(null); setStepIdx(0);
    stepTimer.current = setInterval(() => setStepIdx(i => Math.min(i+1, STEPS.length-1)), 2000);
    try {
      const res = await scanEmail(file);
      setResult(res.data);
    } catch(e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      clearInterval(stepTimer.current);
      setLoading(false);
    }
  };

  const isMalicious = result?.phishingResult?.label === 'MALICIOUS';
  const lvlClass    = r => r==='HIGH'?'high-col':r==='MEDIUM'?'med-col':r==='LOW'?'low-col':'safe-col';

  return (
    <div className="fade-in" style={{ maxWidth:900, margin:'0 auto', padding:'40px 40px' }}>
      <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
      <div className="pg-eyebrow">Scan Tools</div>
      <div className="pg-title">Email Scan</div>
      <div className="pg-sub">Upload an .eml file — phishing detection, AI analysis, URL threat scanning.</div>

      {/* Drop zone */}
      <div
        className={`dz${drag?' over':''}`}
        onClick={() => inputRef.current.click()}
        onDragOver={e=>{e.preventDefault();setDrag(true);}}
        onDragLeave={()=>setDrag(false)}
        onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}}
      >
        <span className="dz-ico">✉</span>
        <div className="dz-title">{file ? file.name : 'Drop .eml file here or click to browse'}</div>
        <div className="dz-hint">.EML format only · max 10 MB</div>
        <input ref={inputRef} type="file" accept=".eml" style={{display:'none'}} onChange={e=>handleFile(e.target.files[0])} />
      </div>

      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        {file && <button className="btn btn-ghost" onClick={()=>{setFile(null);setResult(null);}}>Clear</button>}
        <button className="btn btn-primary" onClick={handleScan} disabled={!file||loading}>
          {loading?'Scanning…':'Run Scan →'}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}
      {loading && <ScanAnim step={STEPS[stepIdx]} />}

      {result && (
        <div className="fade-in">
          {/* Threat hero */}
          <div className="threat-hero">
            <div className="th-level">
              <div className="th-lv-tag">Risk Level</div>
              <div className={`th-lv-word ${lvlClass(result.overallRiskLevel)}`}>{result.overallRiskLevel}</div>
            </div>
            <div className="th-body">
              <div className="th-body-title">{result.phishingResult?.label?.replace('_',' ')} · {(result.overallConfidence*100).toFixed(0)}% confidence</div>
              <div className="th-body-desc">
                <span style={{fontFamily:'var(--mono)',fontSize:11,color:'#666'}}>{result.emailMeta?.from}</span><br/>
                <span style={{fontSize:12,color:'#444'}}>{result.emailMeta?.subject}</span>
              </div>
            </div>
            <div className="th-conf">
              <div className="conf-n">{(result.overallConfidence*100).toFixed(0)}%</div>
              <div className="conf-l">Confidence</div>
            </div>
          </div>

          {/* 2-col grid */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', border:'3px solid #222', boxShadow:'4px 4px 0 #1a1a1a', marginBottom:18, background:'#222' }}>
            <div style={{ background:'#111', padding:22 }}>
              <div className="rg-head">Phishing Detection</div>
              <div className="ir"><span className="ir-k">Label</span><span className={`ir-v ${isMalicious?'bad':'ok'}`}>{result.phishingResult?.label}</span></div>
              <div className="ir"><span className="ir-k">Confidence</span><span className="ir-v">{((result.phishingResult?.confidence||0)*100).toFixed(1)}%</span></div>
              <div className="ir"><span className="ir-k">From</span><span className="ir-v warn" style={{fontSize:11,wordBreak:'break-all'}}>{result.emailMeta?.from}</span></div>
              <div className="ir"><span className="ir-k">Reply-To</span><span className="ir-v warn" style={{fontSize:11}}>{result.emailMeta?.replyTo||'—'}</span></div>
            </div>
            <div style={{ background:'#111', padding:22, borderLeft:'3px solid #222' }}>
              <div className="rg-head">AI Detection</div>
              <div className="ir"><span className="ir-k">Label</span><span className={`ir-v ${result.aiGeneratedResult?.label==='AI_GENERATED'?'bad':'ok'}`}>{result.aiGeneratedResult?.label}</span></div>
              <div className="ir"><span className="ir-k">Confidence</span><span className="ir-v">{((result.aiGeneratedResult?.confidence||0)*100).toFixed(1)}%</span></div>
              <div className="ir"><span className="ir-k">Subject</span><span className="ir-v warn" style={{fontSize:11}}>{result.emailMeta?.subject||'—'}</span></div>
              <div className="ir"><span className="ir-k">URLs found</span><span className="ir-v">{result.urlResults?.length||0}</span></div>
            </div>
          </div>

          <WhyBox items={result.phishingResult?.explanation} isSafe={!isMalicious} />
          <UrlSummary urls={result.urlResults} />

          <div className="rec">
            <div className="rec-head">Recommendation</div>
            <div className="rec-body">{result.recommendation}</div>
          </div>
        </div>
      )}
    </div>
  );
}
