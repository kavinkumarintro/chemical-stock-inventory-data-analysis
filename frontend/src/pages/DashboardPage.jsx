import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [type, setType] = useState('all');
  const [from, setFrom] = useState(`${new Date().getFullYear()}-01-01`);
  const [to, setTo] = useState(new Date().toISOString().slice(0,10));
  const [err, setErr] = useState('');
  const load = async () => {
    try { setErr(''); const { data } = await api.get('/dashboard', { params:{ type, from, to } }); setData(data); }
    catch(e){ setErr(e?.response?.data?.detail || e.message); }
  };
  useEffect(()=>{ load(); }, []);
  if (!data) return <div className="page"><div className="page-head"><h2>Dashboard</h2></div>{err ? <div className="error-banner">{err}</div> : <p>Loading...</p>}</div>;
  const c = data.cards || {};
  const max = Math.max(1, ...(data.monthly?.purchases||[0]), ...(data.monthly?.usage||[0]));
  return (
    <div className="page">
      <div className="page-head">
        <div><h2>Dashboard</h2><p className="muted">Inventory overview and activity</p></div>
        <div className="filters">
          <select value={type} onChange={e=>setType(e.target.value)}><option value="all">All</option><option value="Chemical">Chemical</option><option value="Reagent">Reagent</option></select>
          <input type="date" value={from} onChange={e=>setFrom(e.target.value)} />
          <input type="date" value={to} onChange={e=>setTo(e.target.value)} />
          <button className="btn" onClick={load}>Apply</button>
        </div>
      </div>
      {err && <div className="error-banner">{err}</div>}
      <div className="cards">
        <div className="card"><div className="card-label">Total Items</div><div className="card-value">{c.total_items}</div></div>
        <div className="card"><div className="card-label">Opening Total</div><div className="card-value">{Number(c.opening_total||0).toFixed(3)}</div></div>
        <div className="card"><div className="card-label">Purchased Total</div><div className="card-value">{Number(c.purchased_total||0).toFixed(3)}</div></div>
        <div className="card"><div className="card-label">Closing Total</div><div className="card-value">{Number(c.closing_total||0).toFixed(3)}</div></div>
        <div className="card warn"><div className="card-label">Low Stock</div><div className="card-value">{c.low_stock_count}</div></div>
        <div className="card danger"><div className="card-label">Out of Stock</div><div className="card-value">{c.out_of_stock_count}</div></div>
        <div className="card accent"><div className="card-label">Stock Valuation</div><div className="card-value">₹ {Number(c.valuation||0).toFixed(2)}</div></div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Monthly Purchase / Usage</h3>
          <div className="chart">
            {(data.monthly?.labels||[]).map((label, i) => (
              <div key={label} className="chart-row">
                <div className="chart-label">{label}</div>
                <div className="chart-bars">
                  <div className="bar purchase" style={{width:`${(data.monthly.purchases[i]/max)*100}%`}} title={`Purchase ${data.monthly.purchases[i]}`}></div>
                  <div className="bar usage" style={{width:`${(data.monthly.usage[i]/max)*100}%`}} title={`Usage ${data.monthly.usage[i]}`}></div>
                </div>
                <div className="chart-vals"><span className="p">P {data.monthly.purchases[i]}</span> <span className="u">U {data.monthly.usage[i]}</span></div>
              </div>
            ))}
            {(!data.monthly?.labels?.length) && <p className="muted">No data in selected range.</p>}
          </div>
        </div>
        <div className="panel">
          <h3>Alerts</h3>
          <div className="table-wrap">
            <table><thead><tr><th>Item</th><th>Type</th><th>Stock</th><th>Min</th><th>Status</th></tr></thead>
              <tbody>
                {(data.alerts||[]).map(a => <tr key={a.id}><td>{a.name}</td><td>{a.item_type}</td><td>{a.stock}</td><td>{a.min_stock}</td><td><span className={`badge ${a.status==='Out of Stock'?'bad':'warn'}`}>{a.status}</span></td></tr>)}
                {!data.alerts?.length && <tr><td colSpan="5" className="muted">No alerts.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Recent Transactions</h3>
        <div className="table-wrap">
          <table><thead><tr><th>Type</th><th>Code</th><th>Item</th><th>Qty</th><th>Date</th><th>By</th></tr></thead>
            <tbody>
              {(data.recent_transactions||[]).map((t,i)=>(<tr key={i}><td>{t.kind}</td><td>{t.code}</td><td>{t.item_name}</td><td>{t.quantity}</td><td>{t.date}</td><td>{t.entered_by||'-'}</td></tr>))}
              {!data.recent_transactions?.length && <tr><td colSpan="6" className="muted">No transactions.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
