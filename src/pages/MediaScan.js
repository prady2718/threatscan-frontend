import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BASE    = process.env.REACT_APP_API_URL || '/api';
const STEPS   = ['UPLOADING MEDIA…','RUNNING HIVE AI MODEL…','ANALYZING FRAMES…','COMPUTING DEEPFAKE SCORE…'];
const ACCEPTED= ['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime','video/avi','video/webm'];

function ScoreRow({ label, val, color }) {
  return (
    <div style={{ marginBottom:12 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
        <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'#444', textTransform:'uppercase', letterSpacing:'.08em' }}>{label}</span>
        <span style={{ fontFamily:'var(--mono)', fontSize:13, fontWeight:700, color: val>0.5?color:'#333' }}>
          {(val*100).toFixed(1)}%
        </span>
      </div>
      <div className="conf-bar-track" style={{ height:4 }}>
        <div className="conf-bar-fill" style={{ width:(val*100)+'%', background: val>0.5?color:'#2a2a2a' }}/>
      </div>
    </div>
  );
}

export default function MediaScan() {
  const [file, setFile]       = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState('');
  const [drag, setDrag]       = useState(false);
  const inputRef  = useRef();
  const stepTimer = useRef(null);
  const navigate  = useNavigate();

  const handleFile = f => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type) && !f.name.match(/\.(jpg|jpeg|png|webp|gif|mp4|mov|avi|webm)$/i)) {
      setError('Unsupported file.'); return;
    }
    setFile(f); setResult(null); setError('');
    if (f.type.startsWith('image/')) {
      const r = new FileReader();
      r.onload = e => setPreview(e.target.result);
      r.readAsDataURL(f);
    } else setPreview(null);
  };

  const handleScan = async () => {
    if (!file) return;
    setLoading(true); setError(''); setResult(null); setStepIdx(0);
    stepTimer.current = setInterval(() => setStepIdx(i => Math.min(i+1, STEPS.length-1)), 2500);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await axios.post(`${BASE}/scan/media`, form, { headers:{'Content-Type':'multipart/form-data'} });
      setResult(res.data);
    } catch(e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      clearInterval(stepTimer.current);
      setLoading(false);
    }
  };

  const lvlClass = r => r==='HIGH'?'high-col':r==='MEDIUM'?'med-col':r==='LOW'?'low-col':'safe-col';

  return (
    <div className="fade-in" style={{ maxWidth:900, margin:'0 auto', padding:'40px 40px' }}>
      <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
      <div className="pg-eyebrow">Scan Tools</div>
      <div className="pg-title">Deepfake Detect</div>
      <div className="pg-sub">Upload an image or video — Hive AI detects deepfakes and AI-generated media with 99%+ accuracy.</div>

      {/* Drop zone */}
      <div
        className={`dz${drag?' over':''}`}
        onClick={() => inputRef.current.click()}
        onDragOver={e=>{e.preventDefault();setDrag(true);}}
        onDragLeave={()=>setDrag(false)}
        onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}}
      >
        {preview
          ? <img src={preview} alt="preview" style={{maxHeight:180,maxWidth:'100%',marginBottom:12,objectFit:'contain'}}/>
          : <span className="dz-ico">◉</span>
        }
        <div className="dz-title">{file ? file.name : 'Drop image or video here'}</div>
        <div className="dz-hint">JPG · PNG · WEBP · GIF · MP4 · MOV · AVI · WEBM · max 8 MB</div>
        <input ref={inputRef} type="file" accept="image/*,video/*" style={{display:'none'}} onChange={e=>handleFile(e.target.files[0])}/>
      </div>

      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        {file && <button className="btn btn-ghost" onClick={()=>{setFile(null);setPreview(null);setResult(null);}}>Clear</button>}
        <button className="btn btn-primary" onClick={handleScan} disabled={!file||loading}>
          {loading?'Analyzing…':'Detect Deepfake →'}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading && (
        <div className="scan-anim on">
          <div className="scan-rings">
            <div className="sr"/><div className="sr"/><div className="sr"/>
            <div className="sr-core">◉</div>
          </div>
          <div className="scan-label">{STEPS[stepIdx]}</div>
          <div className="prog-wrap"><div className="prog-bar" key={stepIdx}/></div>
        </div>
      )}

      {result && (
        <div className="fade-in">
          {/* Threat hero */}
          <div className="threat-hero">
            <div className="th-level">
              <div className="th-lv-tag">Verdict</div>
              <div className={`th-lv-word ${lvlClass(result.riskLevel)}`} style={{ fontSize: result.label?.length>8?26:44 }}>
                {result.label?.replace('_',' ')}
              </div>
            </div>
            <div className="th-body">
              <div className="th-body-title">{result.type} Analysis · {result.riskLevel} RISK</div>
              <div className="th-body-desc">{result.verdict}</div>
            </div>
            <div className="th-conf">
              <div className="conf-n" style={{ fontSize:20 }}>{result.riskLevel}</div>
              <div className="conf-l">Risk Level</div>
            </div>
          </div>

          {/* Scores + raw */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', border:'3px solid #222', boxShadow:'4px 4px 0 #1a1a1a', marginBottom:18, background:'#222' }}>
            <div style={{ background:'#111', padding:22 }}>
              <div className="rg-head">Detection Scores</div>
              <ScoreRow label="AI Generated"  val={result.aiGeneratedScore} color="var(--red)" />
              <ScoreRow label="Deepfake"       val={result.deepfakeScore}    color="var(--red)" />
              <ScoreRow label="Authentic"      val={result.authenticScore}   color="var(--green)" />
            </div>
            <div style={{ background:'#111', padding:22, borderLeft:'3px solid #222' }}>
              <div className="rg-head">Hive Raw Output</div>
              {result.rawScores && Object.entries(result.rawScores).map(([k,v]) => (
                <div className="ir" key={k}>
                  <span className="ir-k" style={{ textTransform:'capitalize' }}>{k.replace(/_/g,' ')}</span>
                  <span className={`ir-v ${v>0.5?'bad':v>0.3?'warn':'ok'}`}>{(v*100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Indicators */}
          {result.indicators?.length>0 && (
            <div style={{ border:'3px solid #222', background:'#111', padding:22, boxShadow:'4px 4px 0 #1a1a1a', marginBottom:18 }}>
              <div className="rg-head">Detection Indicators</div>
              {result.indicators.map((ind,i) => (
                <div className={`ind ${result.riskLevel==='SAFE'?'ind-ok':'ind-hi'}`} key={i}>
                  <span className="ind-mk">{result.riskLevel==='SAFE'?'✓':'!'}</span>
                  <span>{ind}</span>
                </div>
              ))}
            </div>
          )}

          <div className="rec">
            <div className="rec-head">File Info</div>
            <div className="rec-body">{result.filename} · {result.type} · Powered by Hive AI · {new Date(result.scannedAt).toLocaleString()}</div>
          </div>
        </div>
      )}
    </div>
  );
}
