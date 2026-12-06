import React, { useEffect, useState } from 'react';
import { api, API_BASE, getSession } from '../services/api';

export default function ReportsPage() {
  const [type,setType]=useState('all'); const [from,setFrom]=useState(`${new Date().getFullYear()}-01-01`); const [to,setTo]=useState(new Date().toISOString().slice(0,10));
  const [search,setSearch]=useState(''); const [report,setReport]=useState(null); const [err,setErr]=useState('');
  const load = async ()=>{ try{ setErr(''); const {data}=await api.get('/reports/stock',{params:{type,from,to,search}}); setReport(data);}catch(e){setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ load(); }, []);
  const download = async (format)=>{
    try{
      const s=getSession();
      const url = `${API_BASE}/reports/stock/export?type=${encodeURIComponent(type)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&search=${encodeURIComponent(search)}&format=${format}`;
      const res = await fetch(url,{ headers:{ Authorization:`Bearer ${s?.access||''}` } });
      if(!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`chemstock-stock-report.${format==='excel'?'xlsx':format==='word'?'docx':format}`; document.body.appendChild(a); a.click(); a.remove();
    }catch(e){ setErr(e.message); }
  };
  return (
    <div className="page">
      <div className="page-head"><div><h2>Reports</h2><p className="muted">Stock report with export options</p></div></div>
      {err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <div className="filters wrap">
          <select value={type} onChange={e=>setType(e.target.value)}><option value="all">All</option><option value="Chemical">Chemical</option><option value="Reagent">Reagent</option></select>
          <input type="date" value={from} onChange={e=>setFrom(e.target.value)} />
          <input type="date" value={to} onChange={e=>setTo(e.target.value)} />
          <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} />
          <button className="btn" onClick={load}>Generate</button>
          <button className="btn" onClick={()=>download('csv')}>CSV</button>
          <button className="btn" onClick={()=>download('xlsx')}>Excel</button>
          <button className="btn" onClick={()=>download('docx')}>Word</button>
          <button className="btn" onClick={()=>download('pdf')}>PDF</button>
          <button className="btn" onClick={()=>window.print()}>Print</button>
        </div>
      </div>
      {report && (
        <div className="panel print-area">
          <div className="report-head">
            <h3>{report.institution}</h3>
            <div>{report.department}</div>
            <div className="muted">Stock Report ({report.filters.from} to {report.filters.to})</div>
          </div>
          <div className="table-wrap"><table>
            <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Unit</th><th>Opening</th><th>Purchased</th><th>Used</th><th>Closing</th><th>Rate</th><th>Value</th><th>Status</th></tr></thead>
            <tbody>
              {report.rows.map((r,i)=>(<tr key={i}><td>{r.code}</td><td>{r.name}</td><td>{r.item_type}</td><td>{r.unit}</td><td>{r.opening_qty}</td><td>{r.purchased_qty}</td><td>{r.used_qty}</td><td>{r.closing_qty}</td><td>{Number(r.current_rate).toFixed(4)}</td><td>₹ {Number(r.closing_value).toFixed(2)}</td><td>{r.status}</td></tr>))}
              {!report.rows.length && <tr><td colSpan="11" className="muted">No data for selected filters.</td></tr>}
            </tbody>
            {report.rows.length>0 && <tfoot><tr><th colSpan="4">TOTAL</th><th>{report.totals.opening_qty}</th><th>{report.totals.purchased_qty}</th><th>{report.totals.used_qty}</th><th>{report.totals.closing_qty}</th><th></th><th>₹ {Number(report.totals.closing_value).toFixed(2)}</th><th></th></tr></tfoot>}
          </table></div>
        </div>
      )}
    </div>
  );
}
