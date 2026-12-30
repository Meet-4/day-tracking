from odoo import api, fields, models
from odoo.exceptions import ValidationError


class DayTrackingHackathon(models.Model):
    _name = "day.tracking.hackathon"
    _description = "Life.Dev Hackathon"
    _order = "start_date asc, id desc"

    name = fields.Char(string="Hackathon Name", required=True, index=True)
    start_date = fields.Date(string="Start Date", required=True, index=True)
    end_date = fields.Date(string="End Date", required=True)
    deadline_date = fields.Date(string="Registration / Submission Deadline")
    registration_status = fields.Selection(
        selection=[
            ("interested", "Interested"),
            ("registered", "Registered"),
            ("submitted", "Submitted"),
            ("completed", "Completed"),
            ("cancelled", "Cancelled"),
        ],
        string="Registration Status",
        default="interested",
        required=True,
    )
    team_info = fields.Char(string="Team Information")
    website_url = fields.Char(string="Website URL")
    description = fields.Text(string="Description")
    auto_create_leave = fields.Boolean(string="Create Leave Record Automatically", default=True)
    leave_ids = fields.One2many(
        comodel_name="day.tracking.leave",
        inverse_name="hackathon_id",
        string="Leave Records",
    )
    leave_count = fields.Integer(string="Leave Count", compute="_compute_leave_count")
    user_id = fields.Many2one(
        comodel_name="res.users",
        string="Owner",
        default=lambda self: self.env.user,
        required=True,
        index=True,
        ondelete="cascade",
    )

    @api.depends("leave_ids")
    def _compute_leave_count(self):
        for rec in self:
            rec.leave_count = len(rec.leave_ids)

    @api.constrains("start_date", "end_date")
    def _check_dates(self):
        for rec in self:
            if rec.start_date and rec.end_date and rec.end_date < rec.start_date:
                raise ValidationError("Hackathon end date cannot be earlier than start date.")

    @api.model_create_multi
    def create(self, vals_list):
        records = super().create(vals_list)
        leave_vals = []
        for rec in records:
            if rec.auto_create_leave and not rec.leave_ids:
                leave_vals.append({
                    "name": f"Leave: {rec.name}",
                    "start_date": rec.start_date,
                    "end_date": rec.end_date,
                    "reason": f"Participating in hackathon: {rec.name}",
                    "status": "draft",
                    "hackathon_id": rec.id,
                    "user_id": rec.user_id.id,
                })
        if leave_vals:
            self.env["day.tracking.leave"].create(leave_vals)
        return records

    def action_view_leaves(self):
        self.ensure_one()
        return {
            "type": "ir.actions.act_window",
            "name": f"Leave Records - {self.name}",
            "res_model": "day.tracking.leave",
            "view_mode": "list,form",
            "domain": [("hackathon_id", "=", self.id)],
            "context": {
                "default_hackathon_id": self.id,
                "default_name": f"Leave: {self.name}",
                "default_start_date": self.start_date,
                "default_end_date": self.end_date,
                "default_reason": f"Participating in hackathon: {self.name}",
            },
        }
