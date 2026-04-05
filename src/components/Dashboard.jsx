import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useApp } from '../context/AppContext';

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

const CATEGORY_COLORS = {
  Housing: '#60a5fa', Food: '#34d399', Entertainment: '#a78bfa',
  Utilities: '#fbbf24', Health: '#f87171', Transport: '#fb923c',
  Shopping: '#e879f9', Education: '#2dd4bf', Income: '#6ee7b7'
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color, display: 'flex', gap: 8 }}>
          <span>{p.name}:</span>
          <span style={{ fontFamily: 'DM Mono, monospace' }}>{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { state } = useApp();
  const txs = state.transactions;

  const { totalBalance, totalIncome, totalExpenses, monthlyData, categoryData } = useMemo(() => {
    const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const totalBalance = totalIncome - totalExpenses;

    // Group by month
    const monthMap = {};
    txs.forEach(t => {
      const d = new Date(t.date);
      const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!monthMap[key]) monthMap[key] = { month: key, income: 0, expenses: 0, balance: 0 };
      if (t.type === 'income') monthMap[key].income += t.amount;
      else monthMap[key].expenses += t.amount;
    });
    const monthlyData = Object.values(monthMap).map(m => ({
      ...m, balance: m.income - m.expenses
    }));

    // Category breakdown (expenses only)
    const catMap = {};
    txs.filter(t => t.type === 'expense').forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const categoryData = Object.entries(catMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return { totalBalance, totalIncome, totalExpenses, monthlyData, categoryData };
  }, [txs]);

  const savingsRate = totalIncome > 0 ? ((totalBalance / totalIncome) * 100).toFixed(1) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header fade-in">
        <div>
          <div className="page-title">Overview</div>
          <div className="page-sub">Your financial snapshot at a glance</div>
        </div>
        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, color: 'var(--text2)', background: 'var(--surface)', padding: '8px 16px', borderRadius: 10, border: '1px solid var(--border)' }}>
          Savings Rate: <span style={{ color: Number(savingsRate) > 0 ? 'var(--accent)' : 'var(--expense)', fontWeight: 700 }}>{savingsRate}%</span>
        </div>
      </div>

      <div className="cards-grid">
        {[
          { label: 'Total Balance', value: totalBalance, color: 'var(--accent)', Icon: Wallet, change: savingsRate + '%', up: totalBalance >= 0 },
          { label: 'Total Income', value: totalIncome, color: 'var(--income)', Icon: TrendingUp, change: txs.filter(t => t.type === 'income').length + ' transactions', up: true },
          { label: 'Total Expenses', value: totalExpenses, color: 'var(--expense)', Icon: TrendingDown, change: txs.filter(t => t.type === 'expense').length + ' transactions', up: false },
        ].map(({ label, value, color, Icon, change, up }, i) => (
          <div key={label} className={`stat-card fade-in fade-in-${i + 1}`}>
            <div className="stat-card-glow" style={{ background: color }} />
            <div style={{ position: 'absolute', top: 20, right: 20, color, opacity: 0.2 }}>
              <Icon size={40} />
            </div>
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={{ color }}>{fmt(value)}</div>
            <div className="stat-change" style={{
              background: up ? 'rgba(110,231,183,0.1)' : 'rgba(248,113,113,0.1)',
              color: up ? 'var(--income)' : 'var(--expense)'
            }}>
              {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {change}
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid fade-in fade-in-4">
        <div className="chart-card">
          <div className="chart-title">Balance Trend</div>
          <div className="chart-sub">Monthly income vs expenses overview</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 5, left: 10 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--income)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--income)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--expense)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--expense)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text3)', fontFamily: 'Syne' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text3)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + (v/1000) + 'k'} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" name="Income" stroke="var(--income)" strokeWidth={2} fill="url(#incomeGrad)" dot={false} />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="var(--expense)" strokeWidth={2} fill="url(#expenseGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">Spending by Category</div>
          <div className="chart-sub">Expense distribution</div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {categoryData.map(entry => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#8b92a8'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 10, fontFamily: 'Syne' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, fontFamily: 'Syne' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><p>No expense data</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
