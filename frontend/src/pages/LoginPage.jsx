import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username:'', password:'', role:'admin' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { await login(form.username, form.password, form.role); navigate('/'); }
    catch (err) { setError(err?.response?.data?.detail || err.message || 'Login failed.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-mark large">CS</div>
          <h1>CHEMSTOCK</h1>
          <p>K.S. Rangasamy College of Arts and Science (Autonomous)</p>
          <p className="muted">Department of Microbiology — Chemical & Reagent Inventory</p>
        </div>
        <form className="form" onSubmit={submit}>
          <label>Role
            <select value={form.role} onChange={e=>setForm({...form, role:e.target.value})}>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
          </label>
          <label>Username
            <input value={form.username} onChange={e=>setForm({...form, username:e.target.value})} required autoFocus />
          </label>
          <label>Password
            <input type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} required />
          </label>
          {error && <div className="error-banner">{error}</div>}
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <div className="login-note">Use your assigned ChemStock account.</div>
      </div>
    </div>
  );
}
