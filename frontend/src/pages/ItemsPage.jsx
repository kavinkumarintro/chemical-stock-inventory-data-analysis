import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const empty = { name:'', category:'', opening_quantity:'', opening_rate:'', unit:'g', min_stock:'', expiry_date:'' };

export default function ItemsPage({ type }) {
  const { user, isAdmin } = useAuth();
  const canEnter = isAdmin || (type==='Chemical' ? user?.can_chemical : user?.can_reagent);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ ...empty, category:type });
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const load = async () => { try { const {data} = await api.get('/items', { params:{ type, search: search||undefined }}); setItems(data.results||[]); } catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ setForm(f=>({...empty, category:type})); setEditing(null); setMsg(''); setErr(''); load(); }, [type]);
  const save = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      const payload = { ...form, item_type:type, opening_quantity: form.opening_quantity===''?0:Number(form.opening_quantity), opening_rate: form.opening_rate===''?0:Number(form.opening_rate), min_stock: form.min_stock===''?0:Number(form.min_stock) };
      if (editing) { await api.patch(`/items/${editing.id}`, payload); setMsg('Item updated.'); }
      else { await api.post('/items', payload); setMsg('Item added.'); }
      setForm({ ...empty, category:type }); setEditing(null); load();
    } catch(e){ setErr(e?.response?.data?.detail || JSON.stringify(e?.response?.data?.errors||'') || e.message); }
  };
  const edit = (it) => { setEditing(it); setForm({ name:it.name, category:it.category||type, opening_quantity:it.opening_quantity, opening_rate:it.opening_rate, unit:it.unit, min_stock:it.min_stock, expiry_date:it.expiry_date||'' }); window.scrollTo({top:0,behavior:'smooth'}); };
  const del = async (it) => { if(!window.confirm(`Archive ${it.name}? History will be retained.`)) return; try{ await api.delete(`/items/${it.id}`); setMsg('Item archived.'); load(); } catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  return (
    <div className="page">
      <div className="page-head"><div><h2>{type} {isAdmin?'Management':'List'}</h2><p className="muted">Manage {type.toLowerCase()} inventory records</p></div></div>
      {msg && <div className="ok-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
      {canEnter && (
      <div className="panel">
        <h3>{editing ? `Edit ${type}` : `Add ${type}`}</h3>
        <form className="form grid-form" onSubmit={save}>
          <label>Item Name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></label>
          <label>Category<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} /></label>
          <label>Opening Quantity<input type="number" step="0.001" min="0" value={form.opening_quantity} onChange={e=>setForm({...form,opening_quantity:e.target.value})} disabled={!!editing} /></label>
          <label>Opening Rate<input type="number" step="0.0001" min="0" value={form.opening_rate} onChange={e=>setForm({...form,opening_rate:e.target.value})} disabled={!!editing} /></label>
          <label>Unit<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>
            {['kg','g','mg','µg','L','mL','µL','Bottle','Pack','Vial','Tube','Kit'].map(u=><option key={u} value={u}>{u}</option>)}
          </select></label>
          <label>Minimum Stock<input type="number" step="0.001" min="0" value={form.min_stock} onChange={e=>setForm({...form,min_stock:e.target.value})} /></label>
          <label>Expiry Date<input type="date" value={form.expiry_date||''} onChange={e=>setForm({...form,expiry_date:e.target.value})} /></label>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">{editing?'Update':'Save'}</button>
            {editing && <button type="button" className="btn btn-muted" onClick={()=>{setEditing(null); setForm({...empty,category:type});}}>Cancel</button>}
          </div>
        </form>
        {editing && <p className="muted">Opening stock is managed through opening records/rates; editing here updates item details.</p>}
      </div>)}
      <div className="panel">
        <div className="panel-head"><h3>{type} List</h3><div className="filters"><input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} /><button className="btn" onClick={load}>Search</button></div></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Code</th><th>Name</th><th>Category</th><th>Unit</th><th>Opening</th><th>Stock</th><th>Min</th><th>Rate</th><th>Value</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map(it => (
              <tr key={it.id}>
                <td>{it.code}</td><td>{it.name}</td><td>{it.category}</td><td>{it.unit}</td>
                <td>{Number(it.opening_quantity).toFixed(3)}</td><td>{Number(it.stock_quantity).toFixed(3)}</td><td>{Number(it.min_stock).toFixed(3)}</td>
                <td>{Number(it.current_rate).toFixed(4)}</td><td>₹ {Number(it.stock_value).toFixed(2)}</td>
                <td><span className={`badge ${it.out_of_stock?'bad':it.low_stock?'warn':'ok'}`}>{it.status||it.alert}</span></td>
                <td className="actions">
                  {isAdmin && <button className="btn btn-sm" onClick={()=>edit(it)}>Edit</button>}
                  {isAdmin && <button className="btn btn-sm btn-danger" onClick={()=>del(it)}>Archive</button>}
                  {!isAdmin && <span className="muted">View only</span>}
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan="11" className="muted">No items found.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
