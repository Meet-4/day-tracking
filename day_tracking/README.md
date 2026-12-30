# Life.Dev (`day_tracking`) — Native Odoo 20 Application

Native Odoo 20 migration of the **Life.Dev (Day Tracking)** Next.js project.

## Included Modules

1. **Dashboard** (`day_tracking.dashboard` OWL 3 client action) — Live ORM-driven KPIs, 7-day focus bar chart, monthly expense category bars, upcoming deadlines, and recent activity feed.
2. **Agenda** (`day.tracking.agenda`) — Calendar (day/week/month), list, and form views with categories, locations, and reminder settings.
3. **Todo Board** (`day.tracking.task`) — Native drag-and-drop Kanban board, list view, search/filters, plus an OWL 3 Quick Board (`day_tracking.todo_board`).
4. **Hackathons & Leave** (`day.tracking.hackathon`, `day.tracking.leave`) — Full registration tracking, team info, deadlines, auto-created linked leave records, and leave approval workflow.
5. **College Work** (`day.tracking.academic.event`) — Lectures, labs, and assignments with list, calendar, completion toggles, and filters.
6. **Expenses** (`day.tracking.expense`) — Personal expenses using Odoo's company currency (`res.currency`), list/form/graph/pivot views, and monthly breakdown.
7. **Focus Timer** (`day.tracking.focus.session` + `day_tracking.focus_timer` OWL 3 client action) — Pomodoro timer (25m focus, 5m short break, 15m long break), pause/resume/reset, session history, and daily/weekly/total stats.

## Security

Uses Odoo 20's unified `security/ir.access.csv` model:
- Standard users (`base.group_user`) have `crud` access **only to their own records** (`[('user_id', '=', user.id)]`).
- Managers (`day_tracking.day_tracking_group_manager`) have full administrative access.
- Uses Odoo native authentication (`res.users`).

## Windows Service Configuration Note

During analysis, `D:\Odoo\server\odoo.conf` was found pointing to stale paths under `C:\Program Files\Odoo 20.0.20261013\...` (which no longer exists). To make the running `odoo-server-20.0` Windows service load `day_tracking` automatically, update these lines in `D:\Odoo\server\odoo.conf`:

```ini
addons_path = D:\Odoo\server\odoo\addons,D:\Odoo\server\addons,D:\Odoo\custom_addons
bin_path = D:\Odoo\thirdparty
pg_path = D:\Odoo\PostgreSQL\bin
```

Then restart the service in an Administrator PowerShell:

```powershell
Restart-Service odoo-server-20.0
```

## Module Location & Database

- **Module path:** `D:\Odoo\custom_addons\day_tracking`
- **Installed database:** `rd-demo` (`state = installed`)
- **Original Next.js project:** Preserved untouched at `d:\FAKE PROJECT\Day tracking`
- **SQLite `dev.db` check:** Contained `0` records across all 6 tables (`User`, `Task`, `Hackathon`, `AcademicEvent`, `Expense`, `FocusSession`), so no data migration was required.
