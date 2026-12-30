from odoo import api, fields, models
from odoo.exceptions import ValidationError


class DayTrackingLeave(models.Model):
    _name = "day.tracking.leave"
    _description = "Life.Dev Leave Record"
    _order = "start_date desc, id desc"

    name = fields.Char(string="Leave Title", required=True, index=True)
    start_date = fields.Date(string="Start Date", required=True, index=True)
    end_date = fields.Date(string="End Date", required=True)
    duration_days = fields.Integer(string="Days", compute="_compute_duration_days", store=True)
    reason = fields.Char(string="Reason")
    status = fields.Selection(
        selection=[
            ("draft", "Draft"),
            ("submitted", "Submitted"),
            ("approved", "Approved"),
            ("rejected", "Rejected"),
        ],
        string="Status",
        default="draft",
        required=True,
    )
    notes = fields.Text(string="Notes")
    hackathon_id = fields.Many2one(
        comodel_name="day.tracking.hackathon",
        string="Related Hackathon",
        index="btree_not_null",
        ondelete="set null",
    )
    user_id = fields.Many2one(
        comodel_name="res.users",
        string="Owner",
        default=lambda self: self.env.user,
        required=True,
        index=True,
        ondelete="cascade",
    )

    @api.depends("start_date", "end_date")
    def _compute_duration_days(self):
        for rec in self:
            if rec.start_date and rec.end_date and rec.end_date >= rec.start_date:
                rec.duration_days = (rec.end_date - rec.start_date).days + 1
            else:
                rec.duration_days = 0

    @api.constrains("start_date", "end_date")
    def _check_dates(self):
        for rec in self:
            if rec.start_date and rec.end_date and rec.end_date < rec.start_date:
                raise ValidationError("Leave end date cannot be earlier than start date.")

    def action_submit(self):
        self.write({"status": "submitted"})

    def action_approve(self):
        self.write({"status": "approved"})

    def action_reject(self):
        self.write({"status": "rejected"})

    def action_reset_draft(self):
        self.write({"status": "draft"})
