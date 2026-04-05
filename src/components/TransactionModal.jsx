import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['Food', 'Housing', 'Transport', 'Entertainment', 'Health', 'Utilities', 'Shopping', 'Education', 'Income', 'Other'];

export default function TransactionModal({ tx, onClose }) {
  const { dispatch } = useApp();
  const [form, setForm] = useState({
    description: '', amount: '', category: 'Food', type: 'expense', date: new Date().toISOString().split('T')[0],
    ...tx,
    amount: tx?.amount?.toString() || '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.description || !form.amount || !form.date) return;
    const data = { ...form, amount: Number(form.amount), id: tx?.id || Date.now() };
    dispatch({ type: tx ? 'EDIT_TRANSACTION' : 'ADD_TRANSACTION', payload: data });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div className="modal-title" style={{ margin: 0 }}>{tx ? 'Edit Transaction' : 'Add Transaction'}</div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={14} /></button>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <input className="form-input" placeholder="e.g. Grocery run" value={form.description} onChange={e => set('description', e.target.value)} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input className="form-input" type="number" placeholder="0" value={form.amount} onChange={e => set('amount', e.target.value)} min="0" />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-input" value={form.type} onChange={e => set('type', e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{tx ? 'Save Changes' : 'Add Transaction'}</button>
        </div>
      </div>
    </div>
  );
}
