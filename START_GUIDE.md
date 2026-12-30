# Life.Dev (Day Tracking) — Start & Setup Guide

Your entire project is now cleanly stored in a single Odoo 20 folder:

```text
D:\FAKE PROJECT\Day tracking\
├── START_GUIDE.md          ← This guide
└── day_tracking\           ← The Odoo 20 custom module (Life.Dev)
    ├── __init__.py
    ├── __manifest__.py
    ├── README.md
    ├── models\
    ├── security\
    ├── views\
    └── static\
```

---

## 1. How to Start (or Restart) the Project

Odoo runs as a Windows Service named **`odoo-server-20.0`** using PostgreSQL (**`PostgreSQL_For_Odoo`**).

### Option A — Using Windows Services (Easiest)
1. Press **`Win + R`**, type **`services.msc`**, and press **Enter**.
2. Make sure **`PostgreSQL_For_Odoo`** has Status **Running**.
3. Right-click **`odoo-server-20.0`** → click **Start** (or **Restart** if it is already running).

### Option B — Using PowerShell (Run as Administrator)
1. Press **Start**, search **PowerShell**, right-click → **Run as administrator**.
2. Run:
   ```powershell
   Restart-Service odoo-server-20.0
   ```

---

## 2. How to Open Life.Dev

1. Open your browser and go to: **http://localhost:8069**
2. Log in with your Odoo account (database: **`rd-demo`**).
3. If you just restarted the server or updated files, press **`Ctrl + Shift + R`** for a hard refresh.
4. Click the app switcher icon (top-left) and select **Life.Dev**.

---

## 3. Modules Included in Life.Dev

| Module | What It Does |
|---|---|
| **Dashboard** | Live KPIs, 7-day focus bar chart, monthly expense breakdown, upcoming deadlines, recent activity |
| **Agenda** | Day / week / month calendar with categories, locations, and reminders |
| **Todo Board** | Drag-and-drop Kanban board, list view, search/filters, plus Owl 3 Quick Board |
| **Hackathons & Leave** | Hackathon tracking with automatic linked leave records and approval workflow |
| **College Work** | Lectures, labs, and assignments with calendar view and completion toggle |
| **Expenses** | Personal expenses using Odoo's company currency (`res.currency`), graph & pivot views |
| **Focus Timer** | Pomodoro timer (25m focus / 5m short break / 15m long break) with history & stats |

---

## 4. How to Apply Code Changes Later

If you edit any Python or XML file inside `D:\FAKE PROJECT\Day tracking\day_tracking`:

```powershell
& "D:\Odoo\python\python.exe" "D:\Odoo\server\odoo-bin" -c "D:\Odoo\server\odoo.conf" -d rd-demo -u day_tracking --stop-after-init --no-http
```

Then restart **`odoo-server-20.0`** and press **`Ctrl + Shift + R`** in the browser.

---

## 5. Configuration Reference

File: `D:\Odoo\server\odoo.conf`

```ini
addons_path = D:\Odoo\server\odoo\addons,D:\Odoo\server\addons,D:\FAKE PROJECT\Day tracking
bin_path = D:\Odoo\thirdparty
pg_path = D:\Odoo\PostgreSQL\bin
```

---

## 6. What Was Cleaned Up

- All old Next.js, Prisma, SQLite (`dev.db`), `.env`, `.next`, and `node_modules` files were removed from `d:\FAKE PROJECT\Day tracking` (only `.git` history remains; backup is on GitHub at `https://github.com/Meet-4/day-tracking`).
- Old empty `D:\Odoo\custom_addons` folder was removed after moving the addon to `D:\Odoo\day_tracking\day_tracking`.
- Temporary test/inspection scripts were removed.
