'use client';

import { useState, useEffect } from 'react';
import styles from './college.module.css';

export default function CollegePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('LECTURE');
  const [date, setDate] = useState('');

  const fetchEvents = async () => {
    const res = await fetch('/api/academic');
    if (res.ok) setEvents(await res.json());
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/academic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, type, date })
    });
    setTitle(''); setDate('');
    fetchEvents();
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>College Work</h1>
      
      <div className={styles.layout}>
        <form className={styles.formCard} onSubmit={handleSubmit}>
          <h3>Add Academic Event</h3>
          <input className={styles.input} placeholder="Class or Assignment Title" value={title} onChange={e => setTitle(e.target.value)} required />
          <select className={styles.input} value={type} onChange={e => setType(e.target.value)}>
            <option value="LECTURE">Lecture (Attendance)</option>
            <option value="LAB">Lab Session</option>
            <option value="ASSIGNMENT">Assignment Deadline</option>
          </select>
          <input className={styles.input} type="datetime-local" value={date} onChange={e => setDate(e.target.value)} required />
          <button className={styles.btn} type="submit">Save Event</button>
        </form>

        <div className={styles.list}>
          <h3>Upcoming Classes & Deadlines</h3>
          {events.map(ev => (
            <div key={ev.id} className={styles.eventCard}>
              <div>
                <span className={styles.badge} data-type={ev.type}>{ev.type}</span>
                <h4>{ev.title}</h4>
              </div>
              <p>{new Date(ev.date).toLocaleString()}</p>
            </div>
          ))}
          {events.length === 0 && <p style={{opacity: 0.5}}>No academic events.</p>}
        </div>
      </div>
    </div>
  );
}
