import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Award, AlertCircle, PiggyBank, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useApp } from '../context/AppContext';

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name}: <span style={{ fontFamily: 'DM Mono, monospace' }}>{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function Insights() {
  const { state } = useApp();
  const txs = state.transactions;

  const data = useMemo(() => {
    const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    // Category totals
    const catMap = {};
    txs.filter(t => t.type === 'expense').forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const categories = Object.entries(catMap).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
    const topCategory = categories[0] || null;

    // Monthly breakdown
    const monthMap = {};
    txs.forEach(t => {
      const d = new Date(t.date);
      const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!monthMap[key]) monthMap[key] = { month: key, income: 0, expenses: 0 };
      if (t.type === 'income') monthMap[key].income += t.amount;
      else monthMap[key].expenses += t.amount;
    });
    const monthly = Object.values(monthMap);

    // Avg monthly expense
    const avgMonthlyExpense = monthly.length ? monthly.reduce((s, m) => s + m.expenses, 0) / monthly.length : 0;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;

    // Best month (highest savings)
    const bestMonth = monthly.reduce((best, m) => {
      const savings = m.income - m.expenses;
      return savings > (best?.savings ?? -Infinity) ? { ...m, savings } : best;
    }, null);

    return { totalIncome, totalExpenses, categories, topCategory, monthly, avgMonthlyExpense, savingsRate, bestMonth };
  }, [txs]);

  if (txs.length === 0) {
    return (
      <div className="empty-state">
        <BarChart3 size={48} />
        <h3>No data available</h3>
        <p>Add transactions to see insights</p>
      </div>
    );
  }

  const { topCategory, categories, monthly, avgMonthlyExpense, savingsRate, bestMonth } = data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header fade-in">
        <div>
          <div className="page-title">Insights</div>
          <div className="page-sub">Smart observations about your spending</div>
        </div>
      </div>

      <div className="insights-grid">
        {[
          {
            label: 'Highest Spending Category',
            icon: <AlertCircle size={18} color="var(--expense)" />,
            value: topCategory?.name ?? '—',
            sub: topCategory ? `${fmt(topCategory.amount)} total spent` : 'No expenses yet',
            color: 'var(--expense)',
          },
          {
            label: 'Savings Rate',
            icon: <PiggyBank size={18} color="var(--accent)" />,
            value: savingsRate.toFixed(1) + '%',
            sub: savingsRate >= 20 ? '🎉 Great savings habit!' : 'Aim for 20%+ savings',
            color: savingsRate >= 20 ? 'var(--accent)' : 'var(--orange)',
          },
          {
            label: 'Avg Monthly Expense',
            icon: <TrendingDown size={18} color="var(--purple)" />,
            value: fmt(Math.round(avgMonthlyExpense)),
            sub: `Over ${monthly.length} month(s) tracked`,
            color: 'var(--purple)',
          },
          {
            label: 'Best Savings Month',
            icon: <Award size={18} color="var(--yellow)" />,
            value: bestMonth?.month ?? '—',
            sub: bestMonth ? `Saved ${fmt(bestMonth.savings)}` : 'Track more months',
            color: 'var(--yellow)',
          },
        ].map(({ label, icon, value, sub, color }, i) => (
          <div key={label} className={`insight-card fade-in fade-in-${i + 1}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              {icon}
              <div className="insight-label" style={{ marginBottom: 0 }}>{label}</div>
            </div>
            <div className="insight-value" style={{ color }}>{value}</div>
            <div className="insight-sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="chart-card fade-in fade-in-3">
        <div className="chart-title">Monthly Income vs Expenses</div>
        <div className="chart-sub">Side-by-side monthly comparison</div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={monthly} margin={{ top: 5, right: 5, bottom: 5, left: 10 }} barGap={4}>
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text3)', fontFamily: 'Syne' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text3)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + (v / 1000) + 'k'} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="income" name="Income" fill="var(--income)" radius={[4, 4, 0, 0]} maxBarSize={40} />
            <Bar dataKey="expenses" name="Expenses" fill="var(--expense)" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card fade-in fade-in-4">
        <div className="chart-title">Spending by Category</div>
        <div className="chart-sub">Ranked from highest to lowest</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          {categories.map((cat, i) => {
            const max = categories[0]?.amount || 1;
            const pct = (cat.amount / max) * 100;
            const colors = ['var(--expense)', 'var(--orange)', 'var(--yellow)', 'var(--blue)', 'var(--purple)'];
            return (
              <div key={cat.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{cat.name}</span>
                  <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, color: 'var(--text2)' }}>{fmt(cat.amount)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: pct + '%', background: colors[i % colors.length] }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
