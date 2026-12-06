import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshProfile, isAdmin } = useAuth();
  const [form, setForm] = useState({ name: user?.name||'', email:user?.email||'', mobile:user?.mobile||'', username:user?.username||'' });
  const [pw, setPw] = useState({ old_password:'', new_password:'' });
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('');
  const save = async (e)=>{ e.preventDefault(); setMsg(''); setErr(''); try{ await api.patch('/auth/profile', form); await refreshProfile(); setMsg('Profile updated.'); }catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  const changePw = async (e)=>{ e.preventDefault(); setMsg(''); setErr(''); try{ await api.post('/auth/change-password', pw); setPw({old_password:'',new_password:''}); setMsg('Password changed.'); }catch(e){ setErr(e?.response?.data?.detail||e.message);} };
  return (
    <div className="page">
      <div className="page-head"><div><h2>{isAdmin?'Admin':'Staff'} Profile</h2><p className="muted">Manage your account details</p></div></div>
      {msg && <div className="ok-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
      <div className="grid-2">
        <div className="panel">
          <h3>Profile</h3>
          <div className="meta">
            <div><span className="muted">Employee Code</span><div>{user?.employee_code}</div></div>
            <div><span className="muted">Role</span><div>{user?.role}</div></div>
            <div><span className="muted">Permissions</span><div>Chemical: {user?.can_chemical?'Yes':'No'} / Reagent: {user?.can_reagent?'Yes':'No'}</div></div>
          </div>
          <form className="form" onSubmit={save}>
            <label>Name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></label>
            <label>Username<input value={form.username} onChange={e=>setForm({...form,username:e.target.value})} disabled={!isAdmin} /></label>
            <label>Email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></label>
            <label>Mobile<input value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} /></label>
            {!isAdmin && <p className="muted">Staff cannot change username.</p>}
            <button className="btn btn-primary" type="submit">Save Profile</button>
          </form>
        </div>
        <div className="panel">
          <h3>Change Password</h3>
          <form className="form" onSubmit={changePw}>
            <label>Current Password<input type="password" value={pw.old_password} onChange={e=>setPw({...pw,old_password:e.target.value})} required /></label>
            <label>New Password<input type="password" value={pw.new_password} onChange={e=>setPw({...pw,new_password:e.target.value})} required minLength={8} /></label>
            <button className="btn btn-primary" type="submit">Change Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
