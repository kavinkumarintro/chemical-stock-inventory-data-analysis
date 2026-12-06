import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function NotificationsPage() {
  const [rows,setRows]=useState([]); const [err,setErr]=useState('');
  const load=async()=>{ try{ const {data}=await api.get('/notifications'); setRows(data.results||[]);}catch(e){setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ load(); },[]);
  const read=async(id)=>{ await api.post(`/notifications/${id}/read`); load(); };
  const readAll=async()=>{ await api.post('/notifications/read-all'); load(); };
  return (
    <div className="page">
      <div className="page-head"><div><h2>Email & SMS Notifications</h2><p className="muted">In-app notification history (email/SMS delivery not configured)</p></div><button className="btn" onClick={readAll}>Mark all read</button></div>
      {err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <div className="notice">Email/SMS delivery is unavailable in this environment. Notifications are recorded in-app only.</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Event</th><th>Recipient</th><th>Status</th><th>Category</th><th>Read</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(r=>(<tr key={r.id}><td>{r.event}</td><td>{r.recipient}</td><td>{r.status}</td><td>{r.category}</td><td>{r.is_read?'Yes':'No'}</td><td>{String(r.created_at).slice(0,19).replace('T',' ')}</td><td>{!r.is_read && <button className="btn btn-sm" onClick={()=>read(r.id)}>Mark read</button>}</td></tr>))}
            {!rows.length && <tr><td colSpan="7" className="muted">No notifications.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
