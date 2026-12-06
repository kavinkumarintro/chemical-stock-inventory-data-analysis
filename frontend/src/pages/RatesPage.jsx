import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function RatesPage() {
  const [rows,setRows]=useState([]); const [selected,setSelected]=useState(''); const [detail,setDetail]=useState(null);
  const [form,setForm]=useState({ initial:'', previous:'', current:'' }); const [overrideRate,setOverrideRate]=useState('');
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('');
  const load=async()=>{ try{ const {data}=await api.get('/rates'); setRows(data.results||[]);}catch(e){setErr(e?.response?.data?.detail||e.message);} };
  const loadDetail=async(id)=>{ if(!id){setDetail(null);return;} try{ const {data}=await api.get(`/rates/${id}`); setDetail(data);}catch(e){setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ load(); },[]);
  useEffect(()=>{ if(selected) loadDetail(selected); },[selected]);
  const apply=async(e)=>{ e.preventDefault(); setErr(''); setMsg(''); try{ await api.post('/rates/apply',{ item:Number(selected), ...form }); setMsg('Rates applied.'); setForm({initial:'',previous:'',current:''}); load(); loadDetail(selected);}catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  const setOverride=async(e)=>{ e.preventDefault(); setErr(''); setMsg(''); try{ await api.post('/rates/override',{ item:Number(selected), rate:Number(overrideRate) }); setMsg('Override set.'); setOverrideRate(''); load(); loadDetail(selected);}catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  const resetOverride=async()=>{ setErr(''); setMsg(''); try{ await api.delete(`/rates/override/${selected}`); setMsg('Override reset.'); load(); loadDetail(selected);}catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  return (
    <div className="page">
      <div className="page-head"><div><h2>Rate Management</h2><p className="muted">Manage initial, previous, and current rates</p></div></div>
      {msg && <div className="ok-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <h3>Select Item</h3>
        <select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose item...</option>{rows.map(r=><option key={r.item_id} value={r.item_id}>{r.code} - {r.name} ({r.item_type})</option>)}</select>
      </div>
      {detail && (
        <div className="grid-2">
          <div className="panel">
            <h3>Rate Summary</h3>
            <div className="meta">
              <div><span className="muted">Item</span><div>{detail.name}</div></div>
              <div><span className="muted">Initial Rate</span><div>{Number(detail.initial_rate).toFixed(4)}</div></div>
              <div><span className="muted">Previous Rate</span><div>{Number(detail.previous_rate).toFixed(4)}</div></div>
              <div><span className="muted">Current Rate</span><div>{Number(detail.current_rate).toFixed(4)}</div></div>
              <div><span className="muted">Weighted Rate</span><div>{Number(detail.weighted_rate).toFixed(4)}</div></div>
              <div><span className="muted">Override</span><div>{detail.has_override?'Yes':'No'}</div></div>
            </div>
            <form className="form" onSubmit={apply}>
              <h4>Apply Rates</h4>
              <label>Initial Rate<input type="number" step="0.0001" min="0" value={form.initial} onChange={e=>setForm({...form,initial:e.target.value})} /></label>
              <label>Previous (Latest Purchase) Rate<input type="number" step="0.0001" min="0" value={form.previous} onChange={e=>setForm({...form,previous:e.target.value})} /></label>
              <label>Current Rate (Override)<input type="number" step="0.0001" min="0" value={form.current} onChange={e=>setForm({...form,current:e.target.value})} /></label>
              <button className="btn btn-primary" type="submit">Apply</button>
            </form>
          </div>
          <div className="panel">
            <h3>Override Control</h3>
            <form className="form" onSubmit={setOverride}>
              <label>Set Override Rate<input type="number" step="0.0001" min="0" value={overrideRate} onChange={e=>setOverrideRate(e.target.value)} required /></label>
              <div className="form-actions">
                <button className="btn btn-primary" type="submit">Set Override</button>
                <button type="button" className="btn btn-muted" onClick={resetOverride}>Reset to Weighted</button>
              </div>
            </form>
            <h4>Recent Rate History</h4>
            <div className="table-wrap"><table><thead><tr><th>Prev</th><th>New</th><th>Type</th><th>By</th><th>Date</th></tr></thead>
              <tbody>
                {(detail.history||[]).map(h=>(<tr key={h.id}><td>{Number(h.previous_rate).toFixed(4)}</td><td>{Number(h.new_rate).toFixed(4)}</td><td>{h.change_type}</td><td>{h.changed_by||'-'}</td><td>{String(h.created_at).slice(0,19).replace('T',' ')}</td></tr>))}
                {!detail.history?.length && <tr><td colSpan="5" className="muted">No history.</td></tr>}
              </tbody>
            </table></div>
          </div>
        </div>
      )}
      <div className="panel">
        <h3>All Items Rates</h3>
        <div className="table-wrap"><table><thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Initial</th><th>Previous</th><th>Current</th><th>Stock</th><th>Value</th></tr></thead>
          <tbody>{rows.map(r=>(<tr key={r.item_id}><td>{r.code}</td><td>{r.name}</td><td>{r.item_type}</td><td>{Number(r.initial_rate).toFixed(4)}</td><td>{Number(r.previous_rate).toFixed(4)}</td><td>{Number(r.current_rate).toFixed(4)}</td><td>{Number(r.stock_quantity).toFixed(3)}</td><td>₹ {Number(r.stock_value).toFixed(2)}</td></tr>))}</tbody>
        </table></div>
      </div>
    </div>
  );
}
