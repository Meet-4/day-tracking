# Life.Dev (`day_tracking`) — Windows Start Guide

A native **Odoo 20** student productivity application running locally on Windows with PostgreSQL.

## Local Folder Location

```text
D:\FAKE PROJECT\Day tracking\
└── day_tracking\           ← Odoo 20 custom module (Life.Dev)
    ├── __init__.py
    ├── __manifest__.py
    ├── models\
    ├── security\
    ├── views\
    ├── static\
    ├── README.md
    └── START_GUIDE.md
```

---

## 1. Start or Restart Odoo 20

Odoo runs as a Windows Service named **`odoo-server-20.0`** connected to **`PostgreSQL_For_Odoo`**.

### Option A — Windows Services (GUI)
1. Press **`Win + R`**, type **`services.msc`**, and press **Enter**.
2. Confirm **`PostgreSQL_For_Odoo`** is **Running**.
3. Right-click **`odoo-server-20.0`** → click **Start** (or **Restart**).

### Option B — PowerShell (Run as Administrator)
```powershell
Restart-Service odoo-server-20.0
```

---

## 2. Open Life.Dev

1. Open [http://localhost:8069](http://localhost:8069) in your browser.
2. Sign in with your Odoo account (database: **`rd-demo`**).
3. Press **`Ctrl + Shift + R`** for a hard refresh after any server restart or update.
4. Click the app switcher (top-left) and select **Life.Dev**.

---

## 3. Upgrade the Module After Code Changes

After editing Python or XML files inside `D:\FAKE PROJECT\Day tracking\day_tracking`:

```powershell
& "D:\Odoo\python\python.exe" "D:\Odoo\server\odoo-bin" -c "D:\Odoo\server\odoo.conf" -d rd-demo -u day_tracking --stop-after-init --no-http
```

Then restart **`odoo-server-20.0`** and hard-refresh the browser (**`Ctrl + Shift + R`**).

---

## 4. Configuration Reference

File: `D:\Odoo\server\odoo.conf`

```ini
addons_path = D:\Odoo\server\odoo\addons,D:\Odoo\server\addons,D:\FAKE PROJECT\Day tracking
bin_path = D:\Odoo\thirdparty
pg_path = D:\Odoo\PostgreSQL\bin
```
