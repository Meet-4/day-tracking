import { Component, onWillStart, proxy } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";

export class DayTrackingDashboard extends Component {
    static template = "day_tracking.Dashboard";

    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.state = proxy({
            loading: true,
            data: {
                user_name: "",
                today: "",
                currency_symbol: "",
                currency_position: "before",
                tasks: { total: 0, todo: 0, in_progress: 0, done: 0, pending: 0 },
                focus: { today_minutes: 0, today_count: 0, total_minutes: 0, chart: [] },
                hackathons: { upcoming_count: 0, next: null },
                expenses: { monthly_total: 0, monthly_count: 0, categories: [] },
                upcoming_deadlines: [],
                upcoming_agenda: [],
                recent_activities: [],
            },
        });

        onWillStart(() => this.loadData());
    }

    async loadData() {
        this.state.loading = true;
        try {
            const data = await this.orm.call("day.tracking.dashboard", "get_dashboard_data", []);
            this.state.data = data;
        } finally {
            this.state.loading = false;
        }
    }

    async refresh() {
        await this.loadData();
    }

    openAction(xmlId) {
        this.action.doAction(xmlId);
    }

    formatCurrency(amount) {
        const value = Number(amount || 0).toFixed(2);
        const symbol = this.state.data.currency_symbol || "";
        return this.state.data.currency_position === "after"
            ? `${value} ${symbol}`.trim()
            : `${symbol}${value}`;
    }

    focusBarPercent(minutes) {
        const chart = this.state.data.focus.chart || [];
        const maxVal = Math.max(...chart.map((d) => d.minutes), 1);
        return Math.round((minutes / maxVal) * 100);
    }

    expenseBarPercent(amount) {
        const cats = this.state.data.expenses.categories || [];
        const maxVal = Math.max(...cats.map((c) => c.amount), 1);
        return Math.round((amount / maxVal) * 100);
    }

    deadlineBadgeClass(status) {
        if (status === "lecture") {
            return "o_day_tracking_badge_lecture";
        }
        if (status === "lab") {
            return "o_day_tracking_badge_lab";
        }
        if (status === "assignment") {
            return "o_day_tracking_badge_assignment";
        }
        return "o_day_tracking_badge_leave";
    }
}

registry.category("actions").add("day_tracking.dashboard", DayTrackingDashboard);
