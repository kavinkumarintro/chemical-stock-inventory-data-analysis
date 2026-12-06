import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function ActivityPage() {
  const [rows,setRows]=useState([]); const [search,setSearch]=useState(''); const [action,setAction]=useState(''); const [from,setFrom]=useState(''); const [to,setTo]=useState('');
  const [err,setErr]=useState('');
  const load=async()=>{ try{ const {data}=await api.get('/activity',{params:{search:search||undefined, action:action||undefined, from:from||undefined, to:to||undefined}}); setRows(data.results||[]);}catch(e){setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ load(); },[]);
  return (
    <div className="page">
      <div className="page-head"><div><h2>Staff Activity</h2><p className="muted">Audit trail of system actions</p></div></div>
      {err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <div className="filters wrap">
          <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} />
          <select value={action} onChange={e=>setAction(e.target.value)}><option value="">All actions</option>{['LOGIN','LOGOUT','CREATE','UPDATE','DELETE','RATE','SECURITY'].map(a=><option key={a} value={a}>{a}</option>)}</select>
          <input type="date" value={from} onChange={e=>setFrom(e.target.value)} />
          <input type="date" value={to} onChange={e=>setTo(e.target.value)} />
          <button className="btn" onClick={load}>Filter</button>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Time</th><th>User</th><th>Role</th><th>Action</th><th>Entity</th><th>Description</th></tr></thead>
          <tbody>
            {rows.map(r=>(<tr key={r.id}><td>{String(r.created_at).slice(0,19).replace('T',' ')}</td><td>{r.name||r.username||'-'}</td><td>{r.role||'-'}</td><td>{r.action}</td><td>{r.entity}{r.entity_id?` #${r.entity_id}`:''}</td><td>{r.description}</td></tr>))}
            {!rows.length && <tr><td colSpan="6" className="muted">No activity found.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
