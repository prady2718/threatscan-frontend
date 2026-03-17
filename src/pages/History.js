import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHistory } from '../api';

export default function History() {
  const [data, setData]       = useState(null);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const navigate = useNavigate();

  const load = p => {
    setLoading(true);
    getHistory(p, 10)
      .then(r => { setData(r.data); setPage(p); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(0); }, []);

  const lvlColor = r => r==='HIGH'?'var(--red)':r==='SAFE'?'var(--green)':r==='MEDIUM'?'#666':'#444';

  return (
    <div className="fade-in" style={{ padding:'40px 40px' }}>
      <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
      <div className="pg-eyebrow">Records</div>
      <div className="pg-title">Scan History</div>
      <div className="pg-sub">All previous scans — paginated.</div>

      {error && <div className="error-box">{error}</div>}

      <div className="tbl-wrap">
        {loading ? (
          <div className="empty-state">
            <div className="empty-icon">≡</div>
            <div className="empty-title">Loading history…</div>
          </div>
        ) : !data?.content?.length ? (
          <div className="empty-state">
            <div className="empty-icon">≡</div>
            <div className="empty-title">No scan history</div>
            <div className="empty-sub">Run a scan to see results here.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Type</th>
                <th>Target</th>
                <th>Label</th>
                <th>Risk</th>
                <th>Confidence</th>
                <th>Scanned At</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map(s => (
                <tr key={s.scanId}>
                  <td style={{ color:'#444' }}>{s.scanId}</td>
                  <td>
                    <span style={{ fontFamily:'var(--mono)', fontSize:9, fontWeight:700, padding:'2px 7px', border:'2px solid #222', color:'#555', letterSpacing:'.08em' }}>
                      {s.type}
                    </span>
                  </td>
                  <td style={{ maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', color:'#555', fontSize:11 }}>
                    {s.inputSummary || '—'}
                  </td>
                  <td><span className={`badge badge-${s.label.toLowerCase()}`}>{s.label}</span></td>
                  <td>
                    <span style={{ fontFamily:'var(--mono)', fontSize:10, fontWeight:700, color:lvlColor(s.riskLevel) }}>
                      {s.riskLevel}
                    </span>
                  </td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div className="conf-bar-track" style={{ width:60, height:3 }}>
                        <div className="conf-bar-fill" style={{ width:((s.confidence||0)*100)+'%', background:lvlColor(s.riskLevel) }}/>
                      </div>
                      <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'#444' }}>
                        {s.confidence?(s.confidence*100).toFixed(0)+'%':'—'}
                      </span>
                    </div>
                  </td>
                  <td style={{ fontSize:10, color:'#444' }}>{new Date(s.scannedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data?.totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => load(page-1)} disabled={page===0}>← Prev</button>
          {Array.from({ length: data.totalPages }, (_,i) => (
            <button key={i} className={`page-btn${i===page?' active':''}`} onClick={() => load(i)}>{i+1}</button>
          ))}
          <button className="page-btn" onClick={() => load(page+1)} disabled={page>=data.totalPages-1}>Next →</button>
        </div>
      )}

      {data && (
        <div style={{ fontFamily:'var(--mono)', fontSize:9, color:'#2a2a2a', textAlign:'right', marginTop:12, letterSpacing:'.08em' }}>
          {data.totalElements} TOTAL RECORDS
        </div>
      )}
    </div>
  );
}
