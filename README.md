# ⚡ Life.Dev (`day_tracking`)

A native **Odoo 20** student productivity application built with **Python**, **Odoo ORM**, **PostgreSQL**, **OWL 3**, and **XML views**.

Organize your entire student workflow inside Odoo — tasks, agenda, hackathons, college leave records, academics, personal expenses, and focused Pomodoro sessions — with multi-user data isolation powered by Odoo's native authentication and `ir.access` security model.

---

## Features

| Module | Description |
|---|---|
| **Dashboard** | Live OWL 3 overview with KPI cards, 7-day focus bar chart, monthly expense category breakdown, upcoming deadlines, and recent activity feed. |
| **Agenda** | Day, week, and month calendar views alongside list and form views, event categories, locations, and reminders. |
| **Todo Board** | Drag-and-drop native Kanban board, list view, priorities, due dates, search/filters, plus an interactive OWL 3 Quick Board. |
| **Hackathons & Leave** | Track hackathons, registration statuses, team details, and deadlines with automatic linked leave record creation and approval workflow. |
| **College Work** | Manage lectures, lab sessions, and assignments with calendar view, completion toggles, and category filters. |
| **Expenses** | Track personal expenses using Odoo's configured company currency (`res.currency`), with list, form, graph, and pivot views. |
| **Focus Timer** | Built-in OWL 3 Pomodoro timer (25m focus, 5m short break, 15m long break) with start/pause/resume/reset, session history, and daily/weekly/total stats. |

---

## Repository Structure

```text
day_tracking/
├── __init__.py
├── __manifest__.py
├── models/
│   ├── __init__.py
│   ├── task.py               # day.tracking.task
│   ├── agenda.py             # day.tracking.agenda
│   ├── hackathon.py          # day.tracking.hackathon
│   ├── leave.py              # day.tracking.leave
│   ├── academic_event.py     # day.tracking.academic.event
│   ├── expense.py            # day.tracking.expense
│   ├── focus_session.py      # day.tracking.focus.session
│   └── dashboard.py          # day.tracking.dashboard (live stats provider)
├── security/
│   ├── security.xml          # Life.Dev category, privilege & Manager group
│   └── ir.access.csv         # Odoo 20 unified ACL & per-user record rules
├── views/
│   ├── menu_views.xml
│   ├── dashboard_views.xml
│   ├── task_views.xml
│   ├── agenda_views.xml
│   ├── hackathon_views.xml
│   ├── academic_views.xml
│   ├── expense_views.xml
│   └── focus_views.xml
├── static/
│   ├── description/
│   │   └── icon.png
│   └── src/
│       ├── js/               # OWL 3 components (dashboard, todo_board, focus_timer)
│       ├── xml/              # OWL 3 templates
│       └── css/              # Life.Dev styling & theme tokens
├── README.md
└── START_GUIDE.md
```

---

## Tech Stack

- **Platform:** Odoo 20.0
- **Backend:** Python, Odoo ORM, PostgreSQL
- **Frontend:** OWL 3, Odoo XML Views (`kanban`, `list`, `form`, `calendar`, `graph`, `pivot`, `search`), CSS
- **Security:** Odoo native authentication (`res.users`) & unified `ir.access.csv`
- **Dependencies:** `web` (lightweight, minimal footprint)

---

## Security & Multi-User Isolation

Life.Dev uses Odoo 20's unified `security/ir.access.csv`:

- **Standard users (`base.group_user`)** can only view, create, edit, and delete their own records (`[('user_id', '=', user.id)]`).
- **Managers (`day_tracking.day_tracking_group_manager`)** have full administrative access when explicitly assigned.
- All dashboard queries execute under the current user's environment without bypassing access rules.

---

## Installation

1. Clone this repository into your Odoo addons folder (ensure the folder is named `day_tracking`):
   ```bash
   git clone https://github.com/Meet-4/day-tracking.git day_tracking
   ```
2. Add the **parent** directory containing `day_tracking` to `addons_path` in your `odoo.conf`:
   ```ini
   addons_path = /path/to/odoo/addons,/path/to/custom_addons
   ```
3. Restart Odoo and install the **Life.Dev** (`day_tracking`) app from **Apps**, or install via CLI:
   ```bash
   odoo-bin -c odoo.conf -d <your_db> -i day_tracking --stop-after-init
   ```

For Windows local setup and service management instructions, see [START_GUIDE.md](START_GUIDE.md).

---

## License

Licensed under **LGPL-3**.
