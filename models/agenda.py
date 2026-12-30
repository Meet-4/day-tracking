from odoo import api, fields, models
from odoo.exceptions import ValidationError


class DayTrackingAgenda(models.Model):
    _name = "day.tracking.agenda"
    _description = "Life.Dev Agenda Event"
    _order = "start_datetime asc, id desc"

    name = fields.Char(string="Title", required=True, index=True)
    start_datetime = fields.Datetime(string="Start", required=True, index=True)
    stop_datetime = fields.Datetime(string="End", required=True)
    allday = fields.Boolean(string="All Day", default=False)
    category = fields.Selection(
        selection=[
            ("personal", "Personal"),
            ("college", "College"),
            ("hackathon", "Hackathon"),
            ("meeting", "Meeting"),
            ("deadline", "Deadline"),
            ("other", "Other"),
        ],
        string="Category",
        default="personal",
        required=True,
    )
    location = fields.Char(string="Location")
    description = fields.Text(string="Notes")
    reminder_minutes = fields.Integer(string="Reminder (Minutes Before)", default=30)
    color = fields.Integer(string="Color Index", compute="_compute_color", store=True)
    user_id = fields.Many2one(
        comodel_name="res.users",
        string="Owner",
        default=lambda self: self.env.user,
        required=True,
        index=True,
        ondelete="cascade",
    )

    _CATEGORY_COLORS = {
        "personal": 4,
        "college": 3,
        "hackathon": 9,
        "meeting": 2,
        "deadline": 1,
        "other": 0,
    }

    @api.depends("category")
    def _compute_color(self):
        for rec in self:
            rec.color = self._CATEGORY_COLORS.get(rec.category, 0)

    @api.constrains("start_datetime", "stop_datetime")
    def _check_dates(self):
        for rec in self:
            if rec.start_datetime and rec.stop_datetime and rec.stop_datetime < rec.start_datetime:
                raise ValidationError("Event end time cannot be earlier than start time.")

    @api.onchange("start_datetime")
    def _onchange_start_datetime(self):
        if self.start_datetime and (not self.stop_datetime or self.stop_datetime < self.start_datetime):
            self.stop_datetime = fields.Datetime.add(self.start_datetime, hours=1)
