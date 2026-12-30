from collections import defaultdict
from datetime import timedelta

from odoo import api, fields, models


class DayTrackingDashboard(models.AbstractModel):
    _name = "day.tracking.dashboard"
    _description = "Life.Dev Dashboard Data Provider"

    @api.model
    def get_dashboard_data(self):
        """Return live statistics, chart series, and recent activity for the current user."""
        user = self.env.user
        today = fields.Date.context_today(self)
        now = fields.Datetime.now()
        month_start = today.replace(day=1)
        week_start = today - timedelta(days=6)

        user_domain = [("user_id", "=", user.id)]

        # --- Tasks ---
        Task = self.env["day.tracking.task"]
        tasks = Task.search(user_domain)
        total_tasks = len(tasks)
        todo_tasks = sum(1 for t in tasks if t.status == "todo")
        in_progress_tasks = sum(1 for t in tasks if t.status == "in_progress")
        done_tasks = sum(1 for t in tasks if t.status == "done")
        pending_tasks = todo_tasks + in_progress_tasks

        deadline_limit = today + timedelta(days=7)
        upcoming_task_deadlines = [
            {
                "id": t.id,
                "title": t.name,
                "date": str(t.due_date),
                "kind": "Task",
                "status": t.status,
            }
            for t in tasks
            if t.status != "done" and t.due_date and today <= t.due_date <= deadline_limit
        ]

        # --- Academic Events ---
        Academic = self.env["day.tracking.academic.event"]
        upcoming_academic = Academic.search(
            user_domain + [("is_done", "=", False), ("date", ">=", now)],
            limit=5,
            order="date asc",
        )
        upcoming_deadlines = upcoming_task_deadlines + [
            {
                "id": ev.id,
                "title": ev.name,
                "date": fields.Datetime.to_string(ev.date)[:16],
                "kind": dict(ev._fields["event_type"].selection).get(ev.event_type, ev.event_type),
                "status": ev.event_type,
            }
            for ev in upcoming_academic
        ]
        upcoming_deadlines.sort(key=lambda item: item["date"])
        upcoming_deadlines = upcoming_deadlines[:6]

        # --- Focus Sessions ---
        Focus = self.env["day.tracking.focus.session"]
        focus_sessions = Focus.search(user_domain + [("session_type", "=", "work")])
        today_focus_minutes = sum(s.duration for s in focus_sessions if s.date == today)
        today_focus_count = sum(1 for s in focus_sessions if s.date == today)
        total_focus_minutes = sum(s.duration for s in focus_sessions)

        daily_focus_map = defaultdict(int)
        for s in focus_sessions:
            if s.date and week_start <= s.date <= today:
                daily_focus_map[s.date] += s.duration
        focus_chart = []
        for offset in range(6, -1, -1):
            day = today - timedelta(days=offset)
            focus_chart.append({
                "label": day.strftime("%a"),
                "date": str(day),
                "minutes": daily_focus_map.get(day, 0),
            })

        # --- Hackathons & Leaves ---
        Hackathon = self.env["day.tracking.hackathon"]
        upcoming_hackathons = Hackathon.search(
            user_domain + [("end_date", ">=", today), ("registration_status", "!=", "cancelled")],
            order="start_date asc",
            limit=5,
        )
        next_hackathon = None
        if upcoming_hackathons:
            nh = upcoming_hackathons[0]
            days_until = max((nh.start_date - today).days, 0)
            next_hackathon = {
                "id": nh.id,
                "name": nh.name,
                "start_date": str(nh.start_date),
                "end_date": str(nh.end_date),
                "days_until": days_until,
                "status": nh.registration_status,
            }

        # --- Expenses ---
        Expense = self.env["day.tracking.expense"]
        monthly_expenses_recs = Expense.search(user_domain + [("date", ">=", month_start)])
        currency = self.env.company.currency_id
        monthly_expenses_total = sum(e.amount for e in monthly_expenses_recs)

        category_totals = defaultdict(float)
        for e in monthly_expenses_recs:
            category_totals[e.category or "Other"] += e.amount
        expense_categories = [
            {"category": cat, "amount": round(amt, 2)}
            for cat, amt in sorted(category_totals.items(), key=lambda x: x[1], reverse=True)
        ][:6]

        # --- Agenda ---
        Agenda = self.env["day.tracking.agenda"]
        upcoming_agenda = Agenda.search(
            user_domain + [("stop_datetime", ">=", now)],
            order="start_datetime asc",
            limit=5,
        )
        agenda_items = [
            {
                "id": a.id,
                "name": a.name,
                "start": fields.Datetime.to_string(a.start_datetime)[:16],
                "category": a.category,
                "location": a.location or "",
            }
            for a in upcoming_agenda
        ]

        # --- Recent Activity ---
        recent_activities = []
        for t in Task.search(user_domain, limit=3, order="write_date desc"):
            recent_activities.append({
                "kind": "task",
                "title": t.name,
                "detail": f"Task · {dict(t._fields['status'].selection).get(t.status, t.status)}",
                "timestamp": fields.Datetime.to_string(t.write_date)[:16],
            })
        for e in Expense.search(user_domain, limit=3, order="create_date desc"):
            recent_activities.append({
                "kind": "expense",
                "title": f"{e.name} ({currency.symbol}{e.amount:,.2f})",
                "detail": f"Expense · {e.category}",
                "timestamp": fields.Datetime.to_string(e.create_date)[:16],
            })
        for s in Focus.search(user_domain, limit=3, order="start_time desc"):
            recent_activities.append({
                "kind": "focus",
                "title": f"{s.duration}m {dict(s._fields['session_type'].selection).get(s.session_type, '')}",
                "detail": "Focus Timer",
                "timestamp": fields.Datetime.to_string(s.start_time)[:16],
            })
        recent_activities.sort(key=lambda item: item["timestamp"], reverse=True)
        recent_activities = recent_activities[:8]

        return {
            "user_name": user.name,
            "today": str(today),
            "currency_symbol": currency.symbol or "",
            "currency_position": currency.position or "before",
            "tasks": {
                "total": total_tasks,
                "todo": todo_tasks,
                "in_progress": in_progress_tasks,
                "done": done_tasks,
                "pending": pending_tasks,
            },
            "focus": {
                "today_minutes": today_focus_minutes,
                "today_count": today_focus_count,
                "total_minutes": total_focus_minutes,
                "chart": focus_chart,
            },
            "hackathons": {
                "upcoming_count": len(upcoming_hackathons),
                "next": next_hackathon,
            },
            "expenses": {
                "monthly_total": round(monthly_expenses_total, 2),
                "monthly_count": len(monthly_expenses_recs),
                "categories": expense_categories,
            },
            "upcoming_deadlines": upcoming_deadlines,
            "upcoming_agenda": agenda_items,
            "recent_activities": recent_activities,
        }
