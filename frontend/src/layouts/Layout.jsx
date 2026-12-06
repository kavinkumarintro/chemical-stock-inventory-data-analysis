import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminNav = [
  ['Dashboard','/'],['Staff Management','/staff'],['Chemical Management','/chemicals'],['Reagent Management','/reagents'],
  ['Purchase Management','/purchases'],['Usage Management','/usage'],['Stock Management','/stock'],['Rate Management','/rates'],
  ['Reports','/reports'],['Email & SMS Notifications','/notifications'],['Staff Activity','/activity'],['Admin Profile','/profile'],
];
const staffNav = [
  ['Dashboard','/'],['Chemical List','/chemicals'],['Reagent List','/reagents'],['Purchase Stock','/purchases'],
  ['Usage Entry','/usage'],['Stock Management','/stock'],['Reports','/reports'],['Staff Profile','/profile'],
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const nav = isAdmin ? adminNav : staffNav;
  const navigate = useNavigate();
  const onLogout = async () => { if (!window.confirm('Log out of ChemStock?')) return; await logout(); navigate('/login'); };
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">CS</div>
          <div>
            <div className="brand-title">CHEMSTOCK</div>
            <div className="brand-sub">Department of Microbiology</div>
          </div>
        </div>
        <nav className="nav">
          {nav.map(([label, to]) => (
            <NavLink key={to+label} to={to} end={to==='/'} className={({isActive})=>'nav-link'+(isActive?' active':'')}>{label}</NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-pill">
            <div className="user-name">{user?.name || user?.username}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button className="btn btn-muted btn-block" onClick={onLogout}>Logout</button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <div className="topbar-title">K.S. Rangasamy College of Arts and Science (Autonomous)</div>
            <div className="topbar-sub">Chemical & Reagent Inventory Management System</div>
          </div>
          <div className="topbar-user">{user?.employee_code} • {user?.role}</div>
        </header>
        <div className="content"><Outlet /></div>
      </main>
    </div>
  );
}
