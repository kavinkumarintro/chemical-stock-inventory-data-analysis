import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TransactionsPage({ mode }) {
  const isPurchase = mode === 'purchase';
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ item:'', quantity:'', date:new Date().toISOString().slice(0,10), rate:'', purpose:'' });
  const [search, setSearch] = useState(''); const [from,setFrom]=useState(''); const [to,setTo]=useState('');
  const [editing, setEditing] = useState(null);
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('');
  const loadItems = async ()=>{ const {data}=await api.get('/items',{params:{include_archived:false}}); setItems(data.results||[]); };
  const load = async ()=>{ try{ const {data}=await api.get(isPurchase?'/purchases':'/usage',{params:{search:search||undefined, from:from||undefined, to:to||undefined}}); setRows(data.results||[]);}catch(e){setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ setEditing(null); setForm({ item:'', quantity:'', date:new Date().toISOString().slice(0,10), rate:'', purpose:'' }); setMsg(''); setErr(''); loadItems(); load(); }, [mode]);
  const save = async (e)=>{
    e.preventDefault(); setErr(''); setMsg('');
    try{
      const payload = { item:Number(form.item), quantity:Number(form.quantity), date:form.date };
      if(isPurchase) payload.rate = form.rate===''?0:Number(form.rate); else payload.purpose = form.purpose || 'Not specified';
      if(editing) await api[ 'patch' ](`${isPurchase?'/purchases':'/usage'}/${editing.id}`, payload);
      else await api.post(isPurchase?'/purchases':'/usage', payload);
      setMsg(editing ? 'Entry updated.' : 'Entry saved.'); setEditing(null);
      setForm({ item:'', quantity:'', date:new Date().toISOString().slice(0,10), rate:'', purpose:'' }); load(); loadItems();
    }catch(e){ setErr(e?.response?.data?.detail || e.message); }
  };
  const edit = (r)=>{ setEditing(r); setForm({ item:r.item_id||r.item, quantity:r.quantity, date:r.date, rate:r.rate ?? '', purpose:r.purpose||'' }); window.scrollTo({top:0,behavior:'smooth'}); };
  const del = async (r)=>{ if(!window.confirm('Delete this entry?')) return; try{ await api.delete(`${isPurchase?'/purchases':'/usage'}/${r.id}`); setMsg('Entry deleted.'); load(); loadItems(); }catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  return (
    <div className="page">
      <div className="page-head"><div><h2>{isPurchase?'Purchase Management':'Usage Management'}</h2><p className="muted">{isPurchase?'Record and manage stock purchases':'Record and manage stock usage'}</p></div></div>
      {msg && <div className="ok-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <h3>{editing?'Edit Entry':(isPurchase?'Add Purchase':'Add Usage')}</h3>
        <form className="form grid-form" onSubmit={save}>
          <label>Item<select value={form.item} onChange={e=>setForm({...form,item:e.target.value})} required>
            <option value="">Select item</option>
            {items.map(it=><option key={it.id} value={it.id}>{it.name} ({it.item_type}) - {it.unit}</option>)}
          </select></label>
          <label>Quantity<input type="number" step="0.001" min="0.001" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} required /></label>
          <label>Date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required /></label>
          {isPurchase ? (
            <label>Rate<input type="number" step="0.0001" min="0" value={form.rate} onChange={e=>setForm({...form,rate:e.target.value})} /></label>
          ) : (
            <label>Purpose<input value={form.purpose} onChange={e=>setForm({...form,purpose:e.target.value})} placeholder="Not specified" /></label>
          )}
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">{editing?'Update':'Save'}</button>
            {editing && <button type="button" className="btn btn-muted" onClick={()=>{setEditing(null); setForm({ item:'', quantity:'', date:new Date().toISOString().slice(0,10), rate:'', purpose:'' });}}>Cancel</button>}
          </div>
        </form>
      </div>
      <div className="panel">
        <div className="panel-head"><h3>{isPurchase?'Purchase':'Usage'} History</h3>
          <div className="filters">
            <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} />
            <input type="date" value={from} onChange={e=>setFrom(e.target.value)} />
            <input type="date" value={to} onChange={e=>setTo(e.target.value)} />
            <button className="btn" onClick={load}>Filter</button>
          </div>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Code</th><th>Item</th><th>Type</th><th>Qty</th>{isPurchase?<th>Rate</th>:<th>Purpose</th>}{isPurchase&&<th>Value</th>}<th>Date</th><th>By</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id}>
                <td>{r.code}</td><td>{r.item_name}</td><td>{r.item_type}</td><td>{Number(r.quantity).toFixed(3)}</td>
                {isPurchase ? <td>{Number(r.rate).toFixed(4)}</td> : <td>{r.purpose||'-'}</td>}
                {isPurchase && <td>₹ {Number(r.value).toFixed(2)}</td>}
                <td>{r.date}</td><td>{r.entered_by_name||'-'}</td>
                <td className="actions">
                  <button className="btn btn-sm" onClick={()=>edit(r)}>Edit</button>
                  {isAdmin && <button className="btn btn-sm btn-danger" onClick={()=>del(r)}>Delete</button>}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={isPurchase?9:8} className="muted">No records found.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
