from odoo import api, fields, models


class DayTrackingAcademicEvent(models.Model):
    _name = "day.tracking.academic.event"
    _description = "Life.Dev College Work"
    _order = "date asc, id desc"

    name = fields.Char(string="Title", required=True, index=True)
    event_type = fields.Selection(
        selection=[
            ("lecture", "Lecture"),
            ("lab", "Lab Session"),
            ("assignment", "Assignment"),
        ],
        string="Category",
        default="lecture",
        required=True,
    )
    course = fields.Char(string="Course / Subject")
    date = fields.Datetime(string="Date & Time", required=True, index=True)
    end_date = fields.Datetime(string="End Time")
    is_done = fields.Boolean(string="Completed", default=False)
    notes = fields.Text(string="Notes")
    color = fields.Integer(string="Color Index", compute="_compute_color", store=True)
    user_id = fields.Many2one(
        comodel_name="res.users",
        string="Owner",
        default=lambda self: self.env.user,
        required=True,
        index=True,
        ondelete="cascade",
    )

    _TYPE_COLORS = {
        "lecture": 4,
        "lab": 3,
        "assignment": 1,
    }

    @api.depends("event_type")
    def _compute_color(self):
        for rec in self:
            rec.color = self._TYPE_COLORS.get(rec.event_type, 0)

    def action_toggle_done(self):
        for rec in self:
            rec.is_done = not rec.is_done
