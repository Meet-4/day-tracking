'use client';

import { useState, useEffect } from 'react';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');

  const fetchExpenses = async () => {
    const res = await fetch('/api/expenses');
    if (res.ok) setExpenses(await res.json());
  };

  useEffect(() => { fetchExpenses(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, category })
    });
    setAmount(''); setCategory('');
    fetchExpenses();
  };

  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Expense Tracking</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        <form onSubmit={handleSubmit} style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius)', display: 'flex', flexDirection: 'column', gap: '1rem', border: '1px solid var(--border)' }}>
          <h3>Add Expense</h3>
          <input style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} placeholder="Amount ($)" type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required />
          <input style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} placeholder="Category (e.g. Food, Transport)" value={category} onChange={e => setCategory(e.target.value)} required />
          <button style={{ background: 'var(--primary-color)', color: 'white', padding: '0.75rem', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }} type="submit">Add Expense</button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ background: 'var(--primary-color)', color: 'white', padding: '1.5rem', borderRadius: 'var(--radius)', fontSize: '1.5rem', fontWeight: 700 }}>
            Total Spent: ${total.toFixed(2)}
          </div>
          <h3>Recent Transactions</h3>
          {expenses.map(exp => (
            <div key={exp.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{exp.category}</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>{new Date(exp.date).toLocaleDateString()}</div>
              </div>
              <div style={{ fontWeight: 700, color: '#ef4444' }}>-${exp.amount.toFixed(2)}</div>
            </div>
          ))}
          {expenses.length === 0 && <p style={{opacity: 0.5}}>No expenses recorded.</p>}
        </div>
      </div>
    </div>
  );
}
