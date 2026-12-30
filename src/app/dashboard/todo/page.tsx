'use client';

import { useState, useEffect } from 'react';
import styles from './todo.module.css';

type Task = {
  id: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
};

export default function TodoPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '' });

  const fetchTasks = async () => {
    setLoading(true);
    const res = await fetch('/api/tasks');
    if (res.ok) {
      const data = await res.json();
      setTasks(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title) return;

    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newTask, status: 'TODO' }),
    });

    if (res.ok) {
      setIsModalOpen(false);
      setNewTask({ title: '', description: '' });
      fetchTasks();
    }
  };

  const handleMoveTask = async (id: string, newStatus: string) => {
    // Optimistic update
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus as any } : t));
    
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
  };

  const handleDeleteTask = async (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  };

  const columns: { id: Task['status']; label: string }[] = [
    { id: 'TODO', label: 'To Do' },
    { id: 'IN_PROGRESS', label: 'In Progress' },
    { id: 'DONE', label: 'Done' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Kanban Board</h1>
        <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>+ Add Task</button>
      </header>

      {loading ? (
        <p>Loading tasks...</p>
      ) : (
        <div className={styles.board}>
          {columns.map(col => {
            const colTasks = tasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className={styles.column}>
                <div className={styles.columnHeader}>
                  {col.label} <span className={styles.badge}>{colTasks.length}</span>
                </div>
                <div className={styles.taskList}>
                  {colTasks.map(task => (
                    <div key={task.id} className={styles.taskCard}>
                      <div className={styles.taskTitle}>{task.title}</div>
                      {task.description && <div className={styles.taskDesc}>{task.description}</div>}
                      <div className={styles.taskActions}>
                        {col.id !== 'TODO' && (
                          <button className={styles.actionBtn} onClick={() => handleMoveTask(task.id, col.id === 'DONE' ? 'IN_PROGRESS' : 'TODO')}>←</button>
                        )}
                        {col.id !== 'DONE' && (
                          <button className={styles.actionBtn} onClick={() => handleMoveTask(task.id, col.id === 'TODO' ? 'IN_PROGRESS' : 'DONE')}>→</button>
                        )}
                        <button className={styles.actionBtn} onClick={() => handleDeleteTask(task.id)} style={{ color: '#ef4444', borderColor: '#ef4444' }}>✕</button>
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <div style={{ textAlign: 'center', opacity: 0.5, fontSize: '0.85rem', padding: '1rem' }}>No tasks here</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>New Task</h2>
            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input
                className={styles.input}
                placeholder="Task Title"
                value={newTask.title}
                onChange={e => setNewTask({...newTask, title: e.target.value})}
                autoFocus
              />
              <textarea
                className={styles.input}
                placeholder="Description (optional)"
                value={newTask.description}
                onChange={e => setNewTask({...newTask, description: e.target.value})}
                rows={3}
              />
              <div className={styles.modalActions}>
                <button type="button" className={styles.actionBtn} onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.addBtn}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
