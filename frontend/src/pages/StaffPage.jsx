import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function StaffPage() {
  const [rows,setRows]=useState([]); const [form,setForm]=useState({name:'',username:'',password:'',email:'',mobile:'',can_chemical:true,can_reagent:true});
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('');
  const load=async()=>{ try{ const {data}=await api.get('/users'); setRows((data.results||[]).filter(u=>u.role==='staff')); }catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  useEffect(()=>{ load(); },[]);
  const save=async(e)=>{ e.preventDefault(); setErr(''); setMsg(''); try{ await api.post('/users', form); setMsg('Staff account created.'); setForm({name:'',username:'',password:'',email:'',mobile:'',can_chemical:true,can_reagent:true}); load(); }catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  const toggle=async(u)=>{ try{ await api.post(`/users/${u.id}/toggle-active`); load(); }catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  return (
    <div className="page">
      <div className="page-head"><div><h2>Staff Management</h2><p className="muted">Create and manage staff accounts</p></div></div>
      {msg && <div className="ok-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <h3>Create Staff</h3>
        <form className="form grid-form" onSubmit={save}>
          <label>Name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></label>
          <label>Username<input value={form.username} onChange={e=>setForm({...form,username:e.target.value})} required /></label>
          <label>Temporary Password<input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={8} /></label>
          <label>Email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></label>
          <label>Mobile<input value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} /></label>
          <label className="check"><input type="checkbox" checked={form.can_chemical} onChange={e=>setForm({...form,can_chemical:e.target.checked})} /> Chemical permission</label>
          <label className="check"><input type="checkbox" checked={form.can_reagent} onChange={e=>setForm({...form,can_reagent:e.target.checked})} /> Reagent permission</label>
          <div className="form-actions"><button className="btn btn-primary" type="submit">Create Staff</button></div>
        </form>
      </div>
      <div className="panel">
        <h3>Staff Accounts</h3>
        <div className="table-wrap"><table>
          <thead><tr><th>Code</th><th>Name</th><th>Username</th><th>Email</th><th>Mobile</th><th>Chemical</th><th>Reagent</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map(u=>(<tr key={u.id}><td>{u.employee_code}</td><td>{u.name}</td><td>{u.username}</td><td>{u.email}</td><td>{u.mobile}</td><td>{u.can_chemical?'Yes':'No'}</td><td>{u.can_reagent?'Yes':'No'}</td><td><span className={`badge ${u.is_active?'ok':'bad'}`}>{u.is_active?'Active':'Inactive'}</span></td><td><button className="btn btn-sm" onClick={()=>toggle(u)}>{u.is_active?'Deactivate':'Activate'}</button></td></tr>))}
            {!rows.length && <tr><td colSpan="9" className="muted">No staff accounts.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
