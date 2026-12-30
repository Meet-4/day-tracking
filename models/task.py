from odoo import api, fields, models


class DayTrackingTask(models.Model):
    _name = "day.tracking.task"
    _description = "Life.Dev Task"
    _order = "priority desc, sequence asc, due_date asc, id desc"

    name = fields.Char(string="Title", required=True, index=True)
    description = fields.Text(string="Description")
    status = fields.Selection(
        selection=[
            ("todo", "To Do"),
            ("in_progress", "In Progress"),
            ("done", "Done"),
        ],
        string="Status",
        default="todo",
        required=True,
        group_expand="_expand_statuses",
    )
    priority = fields.Selection(
        selection=[
            ("0", "Low"),
            ("1", "Normal"),
            ("2", "High"),
            ("3", "Urgent"),
        ],
        string="Priority",
        default="1",
        required=True,
    )
    due_date = fields.Date(string="Due Date", index=True)
    completed_date = fields.Datetime(string="Completed At", readonly=True)
    sequence = fields.Integer(string="Sequence", default=10)
    color = fields.Integer(string="Color Index", default=0)
    active = fields.Boolean(string="Active", default=True)
    user_id = fields.Many2one(
        comodel_name="res.users",
        string="Owner",
        default=lambda self: self.env.user,
        required=True,
        index=True,
        ondelete="cascade",
    )

    @api.model
    def _expand_statuses(self, states, domain):
        return ["todo", "in_progress", "done"]

    @api.model_create_multi
    def create(self, vals_list):
        now = fields.Datetime.now()
        for vals in vals_list:
            if vals.get("status") == "done" and not vals.get("completed_date"):
                vals["completed_date"] = now
        return super().create(vals_list)

    def write(self, vals):
        if "status" in vals:
            if vals["status"] == "done":
                vals.setdefault("completed_date", fields.Datetime.now())
            else:
                vals.setdefault("completed_date", False)
        return super().write(vals)

    def action_mark_todo(self):
        self.write({"status": "todo"})

    def action_mark_in_progress(self):
        self.write({"status": "in_progress"})

    def action_mark_done(self):
        self.write({"status": "done"})
