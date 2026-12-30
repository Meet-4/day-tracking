'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './dashboard.module.css';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Agenda', path: '/dashboard/agenda' },
    { name: 'Todo Board', path: '/dashboard/todo' },
    { name: 'Hackathons & Leave', path: '/dashboard/hackathons' },
    { name: 'College Work', path: '/dashboard/college' },
    { name: 'Expenses', path: '/dashboard/expenses' },
    { name: 'Focus Timer', path: '/dashboard/focus' },
  ];

  return (
    <div className={styles.layoutContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span>⚡ Life.Dev</span>
        </div>
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`${styles.navLink} ${pathname === item.path ? styles.activeLink : ''}`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
        <div className={styles.userSection}>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            Log Out
          </button>
        </div>
      </aside>
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
