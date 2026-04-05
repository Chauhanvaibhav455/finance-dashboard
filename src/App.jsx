import './index.css';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Insights from './components/Insights';

function AppShell() {
  const { state } = useApp();
  const pages = { dashboard: Dashboard, transactions: Transactions, insights: Insights };
  const Page = pages[state.activeTab] || Dashboard;
  return (
    <div className={`layout ${state.darkMode ? '' : 'light'}`}>
      <Sidebar />
      <main className="main"><Page /></main>
    </div>
  );
}

export default function App() {
  return <AppProvider><AppShell /></AppProvider>;
}
