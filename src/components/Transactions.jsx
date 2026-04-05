import { useMemo, useState } from 'react';
import { Search, Plus, Pencil, Trash2, ArrowUpDown, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import TransactionModal from './TransactionModal';

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

const CATEGORIES = ['all', 'Food', 'Housing', 'Transport', 'Entertainment', 'Health', 'Utilities', 'Shopping', 'Education', 'Income', 'Other'];

export default function Transactions() {
  const { state, dispatch } = useApp();
  const [modal, setModal] = useState(null); // null | 'add' | {tx}
  const isAdmin = state.role === 'admin';

  const { filters, sort } = state;

  const filtered = useMemo(() => {
    let list = [...state.transactions];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(t => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    if (filters.category !== 'all') list = list.filter(t => t.category === filters.category);
    if (filters.type !== 'all') list = list.filter(t => t.type === filters.type);
    list.sort((a, b) => {
      const aVal = sort.field === 'amount' ? a.amount : new Date(a.date);
      const bVal = sort.field === 'amount' ? b.amount : new Date(b.date);
      return sort.direction === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });
    return list;
  }, [state.transactions, filters, sort]);

  const setFilter = (key, val) => dispatch({ type: 'SET_FILTER', payload: { [key]: val } });
  const toggleSort = (field) => dispatch({
    type: 'SET_SORT',
    payload: { field, direction: sort.field === field && sort.direction === 'desc' ? 'asc' : 'desc' }
  });

  const handleDelete = (id) => {
    if (window.confirm('Delete this transaction?')) dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  };

  const exportCSV = () => {
    const header = 'Date,Description,Category,Type,Amount\n';
    const rows = filtered.map(t => `${t.date},${t.description},${t.category},${t.type},${t.amount}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'transactions.csv'; a.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header fade-in">
        <div>
          <div className="page-title">Transactions</div>
          <div className="page-sub">{filtered.length} of {state.transactions.length} records</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={exportCSV}><Download size={14} /> Export</button>
          {isAdmin && <button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={14} /> Add</button>}
        </div>
      </div>

      <div className="filters-bar fade-in fade-in-1">
        <div className="search-box">
          <Search size={14} color="var(--text3)" />
          <input
            placeholder="Search transactions..."
            value={filters.search}
            onChange={e => setFilter('search', e.target.value)}
          />
        </div>
        <select className="filter-select" value={filters.category} onChange={e => setFilter('category', e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
        </select>
        <select className="filter-select" value={filters.type} onChange={e => setFilter('type', e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }} className="fade-in fade-in-2">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Search size={32} />
            <h3>No transactions found</h3>
            <p>Try adjusting your filters or add a new transaction</p>
          </div>
        ) : (
          <table className="tx-table">
            <thead>
              <tr>
                <th onClick={() => toggleSort('date')} style={{ paddingLeft: 20 }}>
                  Date {sort.field === 'date' ? (sort.direction === 'desc' ? '↓' : '↑') : <ArrowUpDown size={10} style={{ display: 'inline' }} />}
                </th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th onClick={() => toggleSort('amount')} style={{ textAlign: 'right' }}>
                  Amount {sort.field === 'amount' ? (sort.direction === 'desc' ? '↓' : '↑') : <ArrowUpDown size={10} style={{ display: 'inline' }} />}
                </th>
                {isAdmin && <th style={{ width: 80 }} />}
              </tr>
            </thead>
            <tbody>
              {filtered.map(tx => (
                <tr key={tx.id}>
                  <td style={{ paddingLeft: 20, color: 'var(--text2)', fontFamily: 'DM Mono, monospace', fontSize: 12 }}>
                    {new Date(tx.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td style={{ fontWeight: 500 }}>{tx.description}</td>
                  <td><span className="cat-chip">{tx.category}</span></td>
                  <td><span className={`type-badge type-${tx.type}`}>{tx.type}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <span className="amount-mono" style={{ color: tx.type === 'income' ? 'var(--income)' : 'var(--expense)' }}>
                      {tx.type === 'expense' ? '−' : '+'}{fmt(tx.amount)}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(tx)}><Pencil size={12} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(tx.id)}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <TransactionModal
          tx={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
