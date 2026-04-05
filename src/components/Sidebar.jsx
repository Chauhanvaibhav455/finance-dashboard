import { LayoutDashboard, ArrowLeftRight, Lightbulb, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();

  return (
    <nav className="sidebar">
      <div className="logo">
        <div className="logo-dot" />
        <span className="logo-text">Finova</span>
      </div>

      {navItems.map(({ id, label, icon: Icon }) => (
        <div
          key={id}
          className={`nav-item ${state.activeTab === id ? 'active' : ''}`}
          onClick={() => dispatch({ type: 'SET_TAB', payload: id })}
        >
          <Icon size={18} />
          <span className="nav-label">{label}</span>
        </div>
      ))}

      <div className="sidebar-footer">
        <div className="role-badge">
          <div className={`role-indicator role-${state.role}`} />
          <select
            value={state.role}
            onChange={e => dispatch({ type: 'SET_ROLE', payload: e.target.value })}
          >
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="dark-toggle" onClick={() => dispatch({ type: 'TOGGLE_DARK' })}>
          <span className="role-label" style={{ fontSize: 12, color: 'var(--text2)' }}>
            {state.darkMode ? 'Dark' : 'Light'}
          </span>
          <div className={`toggle-pill ${state.darkMode ? 'on' : ''}`}>
            <div className="toggle-thumb" />
          </div>
        </div>
      </div>
    </nav>
  );
}
