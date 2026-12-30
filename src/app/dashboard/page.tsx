import styles from './dashboard.module.css';

export default function DashboardPage() {
  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Welcome to Life.Dev</h1>
      <p style={{ opacity: 0.7, marginBottom: '2rem' }}>Here is a quick overview of your day.</p>

      <div className={styles.dashboardGrid}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Upcoming Deadlines</h2>
          <div className={styles.cardValue}>3</div>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Assignments & Milestones</p>
        </div>
        
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Focus Time Today</h2>
          <div className={styles.cardValue}>120m</div>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>2 Pomodoro Sessions</p>
        </div>
        
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Next Hackathon</h2>
          <div className={styles.cardValue}>In 14 Days</div>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>HackTheNorth 2026</p>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Monthly Expenses</h2>
          <div className={styles.cardValue}>$145.20</div>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Food & Transport</p>
        </div>
      </div>
    </div>
  );
}
