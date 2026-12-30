'use client';

import { useState, useEffect } from 'react';

export default function FocusPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  const fetchSessions = async () => {
    const res = await fetch('/api/focus');
    if (res.ok) setSessions(await res.json());
  };

  useEffect(() => { fetchSessions(); }, []);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      logSession(25);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => { setIsActive(false); setTimeLeft(25 * 60); };

  const logSession = async (duration: number) => {
    await fetch('/api/focus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ duration })
    });
    fetchSessions();
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalFocus = sessions.reduce((sum, s) => sum + s.duration, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', alignItems: 'center' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, alignSelf: 'flex-start' }}>Focus Timer (Pomodoro)</h1>
      
      <div style={{ background: 'var(--surface)', padding: '3rem', borderRadius: '50%', width: '300px', height: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '8px solid var(--primary-color)', boxShadow: '0 0 20px rgba(79, 70, 229, 0.2)' }}>
        <div style={{ fontSize: '4rem', fontWeight: 800, fontFamily: 'monospace' }}>{formatTime(timeLeft)}</div>
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button onClick={toggleTimer} style={{ background: isActive ? '#ef4444' : 'var(--primary-color)', color: 'white', padding: '1rem 2rem', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 600, cursor: 'pointer', width: '120px' }}>
          {isActive ? 'Pause' : 'Start'}
        </button>
        <button onClick={resetTimer} style={{ background: 'transparent', color: 'var(--foreground)', border: '2px solid var(--border)', padding: '1rem 2rem', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 600, cursor: 'pointer' }}>
          Reset
        </button>
      </div>

      <div style={{ width: '100%', maxWidth: '600px', marginTop: '2rem' }}>
        <h3>Session History (Total: {totalFocus} mins)</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
          {sessions.map(s => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px' }}>
              <div>Pomodoro Session</div>
              <div style={{ fontWeight: 600 }}>{s.duration} mins</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
