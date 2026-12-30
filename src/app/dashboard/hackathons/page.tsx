'use client';

import { useState, useEffect } from 'react';
import styles from './hackathons.module.css';

export default function HackathonsPage() {
  const [hackathons, setHackathons] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchHackathons = async () => {
    const res = await fetch('/api/hackathons');
    if (res.ok) setHackathons(await res.json());
  };

  useEffect(() => { fetchHackathons(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/hackathons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, startDate, endDate })
    });
    setName(''); setStartDate(''); setEndDate('');
    fetchHackathons();
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Hackathons & Leave Tracking</h1>
      
      <div className={styles.layout}>
        <form className={styles.formCard} onSubmit={handleSubmit}>
          <h3>Log New Hackathon</h3>
          <input className={styles.input} placeholder="Hackathon Name" value={name} onChange={e => setName(e.target.value)} required />
          <div className={styles.dateGroup}>
            <label>Start Date</label>
            <input className={styles.input} type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
          </div>
          <div className={styles.dateGroup}>
            <label>End Date</label>
            <input className={styles.input} type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
          </div>
          <button className={styles.btn} type="submit">Save Hackathon</button>
        </form>

        <div className={styles.list}>
          <h3>Upcoming Hackathons (Auto-added to Leave Tracker)</h3>
          {hackathons.map(h => (
            <div key={h.id} className={styles.hackathonCard}>
              <h4>{h.name}</h4>
              <p>{new Date(h.startDate).toLocaleDateString()} - {new Date(h.endDate).toLocaleDateString()}</p>
              <div className={styles.leaveStatus}>Approved Leave</div>
            </div>
          ))}
          {hackathons.length === 0 && <p style={{opacity: 0.5}}>No upcoming hackathons.</p>}
        </div>
      </div>
    </div>
  );
}
