import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function StockPage() {
  const { isAdmin } = useAuth();
  const [rows,setRows]=useState([]); const [search,setSearch]=useState(''); const [type,setType]=useState(''); const [status,setStatus]=useState('');
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('');
  const [usage,setUsage]=useState({ item:'', quantity:'', date:new Date().toISOString().slice(0,10), purpose:'' });
  const load = async ()=>{ try{ const {data}=await api.get('/stock',{params:{search:search||undefined,type:type||undefined,status:status||undefined}}); setRows(data.results||[]);}catch(e){setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ load(); }, []);
  const addUsage = async (e)=>{ e.preventDefault(); setErr(''); setMsg(''); try{ await api.post('/usage',{ item:Number(usage.item), quantity:Number(usage.quantity), date:usage.date, purpose:usage.purpose||'Not specified' }); setMsg('Usage recorded.'); setUsage({ item:'', quantity:'', date:new Date().toISOString().slice(0,10), purpose:'' }); load(); }catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  return (
    <div className="page">
      <div className="page-head"><div><h2>Stock Management</h2><p className="muted">Current stock, value and alerts</p></div></div>
      {msg && <div className="ok-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <h3>Quick Usage Entry</h3>
        <form className="form grid-form" onSubmit={addUsage}>
          <label>Item<select value={usage.item} onChange={e=>setUsage({...usage,item:e.target.value})} required><option value="">Select item</option>{rows.map(r=><option key={r.id} value={r.id}>{r.name} ({r.available_quantity} {r.unit})</option>)}</select></label>
          <label>Quantity<input type="number" step="0.001" min="0.001" value={usage.quantity} onChange={e=>setUsage({...usage,quantity:e.target.value})} required /></label>
          <label>Date<input type="date" value={usage.date} onChange={e=>setUsage({...usage,date:e.target.value})} required /></label>
          <label>Purpose<input value={usage.purpose} onChange={e=>setUsage({...usage,purpose:e.target.value})} /></label>
          <div className="form-actions"><button className="btn btn-primary" type="submit">Add Usage</button></div>
        </form>
      </div>
      <div className="panel">
        <div className="panel-head"><h3>Stock List</h3>
          <div className="filters">
            <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} />
            <select value={type} onChange={e=>setType(e.target.value)}><option value="">All Types</option><option value="Chemical">Chemical</option><option value="Reagent">Reagent</option></select>
            <select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All Status</option><option value="low">Low Stock</option><option value="out">Out of Stock</option></select>
            <button className="btn" onClick={load}>Filter</button>
          </div>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Unit</th><th>Stock</th><th>Min</th><th>Current Rate</th><th>Stock Value</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(r=>(<tr key={r.id}><td>{r.code}</td><td>{r.name}</td><td>{r.item_type}</td><td>{r.unit}</td><td>{Number(r.stock_quantity).toFixed(3)}</td><td>{Number(r.min_stock).toFixed(3)}</td><td>{Number(r.current_rate).toFixed(4)}</td><td>₹ {Number(r.stock_value).toFixed(2)}</td><td><span className={`badge ${r.out_of_stock?'bad':r.low_stock?'warn':'ok'}`}>{r.alert}</span></td></tr>))}
            {!rows.length && <tr><td colSpan="9" className="muted">No stock records.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
