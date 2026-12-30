from odoo import api, fields, models
from odoo.exceptions import ValidationError


class DayTrackingFocusSession(models.Model):
    _name = "day.tracking.focus.session"
    _description = "Life.Dev Focus Session"
    _order = "start_time desc, id desc"

    name = fields.Char(string="Label", compute="_compute_name", store=True, readonly=False)
    session_type = fields.Selection(
        selection=[
            ("work", "Focus Work"),
            ("short_break", "Short Break"),
            ("long_break", "Long Break"),
        ],
        string="Session Type",
        default="work",
        required=True,
    )
    duration = fields.Integer(string="Duration (Minutes)", default=25, required=True)
    date = fields.Date(string="Date", default=fields.Date.context_today, required=True, index=True)
    start_time = fields.Datetime(string="Logged At", default=fields.Datetime.now, required=True, index=True)
    notes = fields.Text(string="Notes")
    user_id = fields.Many2one(
        comodel_name="res.users",
        string="Owner",
        default=lambda self: self.env.user,
        required=True,
        index=True,
        ondelete="cascade",
    )

    _TYPE_LABELS = {
        "work": "Pomodoro Focus Session",
        "short_break": "Short Break",
        "long_break": "Long Break",
    }

    @api.depends("session_type", "duration")
    def _compute_name(self):
        for rec in self:
            if not rec.name:
                label = self._TYPE_LABELS.get(rec.session_type, "Focus Session")
                rec.name = f"{label} ({rec.duration} min)"

    @api.constrains("duration")
    def _check_duration(self):
        for rec in self:
            if rec.duration <= 0:
                raise ValidationError("Session duration must be greater than zero.")
