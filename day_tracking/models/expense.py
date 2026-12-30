from odoo import api, fields, models
from odoo.exceptions import ValidationError


class DayTrackingExpense(models.Model):
    _name = "day.tracking.expense"
    _description = "Life.Dev Expense"
    _order = "date desc, id desc"

    name = fields.Char(string="Description", required=True, index=True)
    category = fields.Char(string="Category", required=True, index=True)
    amount = fields.Monetary(string="Amount", required=True, currency_field="currency_id")
    currency_id = fields.Many2one(
        comodel_name="res.currency",
        string="Currency",
        required=True,
        default=lambda self: self.env.company.currency_id,
    )
    date = fields.Date(string="Date", default=fields.Date.context_today, required=True, index=True)
    month_label = fields.Char(string="Month", compute="_compute_month_label", store=True)
    notes = fields.Text(string="Notes")
    user_id = fields.Many2one(
        comodel_name="res.users",
        string="Owner",
        default=lambda self: self.env.user,
        required=True,
        index=True,
        ondelete="cascade",
    )

    @api.depends("date")
    def _compute_month_label(self):
        for rec in self:
            rec.month_label = rec.date.strftime("%Y-%m") if rec.date else False

    @api.constrains("amount")
    def _check_amount(self):
        for rec in self:
            if rec.amount <= 0:
                raise ValidationError("Expense amount must be greater than zero.")
