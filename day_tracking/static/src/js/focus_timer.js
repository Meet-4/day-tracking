import { Component, onWillStart, onWillUnmount, proxy } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";

const MODE_CONFIG = {
    work: { label: "Focus Work", minutes: 25 },
    short_break: { label: "Short Break", minutes: 5 },
    long_break: { label: "Long Break", minutes: 15 },
};

export class DayTrackingFocusTimer extends Component {
    static template = "day_tracking.FocusTimer";

    setup() {
        this.orm = useService("orm");
        this.notification = useService("notification");
        this.intervalId = null;
        this.state = proxy({
            mode: "work",
            timeLeft: MODE_CONFIG.work.minutes * 60,
            isRunning: false,
            hasStarted: false,
            sessions: [],
        });

        onWillStart(() => this.loadSessions());
        onWillUnmount(() => this.stopInterval());
    }

    async loadSessions() {
        const sessions = await this.orm.searchRead(
            "day.tracking.focus.session",
            [],
            ["name", "session_type", "duration", "date", "start_time"],
            { order: "start_time desc, id desc", limit: 30 }
        );
        this.state.sessions = sessions;
    }

    modeLabel() {
        return MODE_CONFIG[this.state.mode].label;
    }

    selectMode(mode) {
        this.stopInterval();
        this.state.mode = mode;
        this.state.timeLeft = MODE_CONFIG[mode].minutes * 60;
        this.state.isRunning = false;
        this.state.hasStarted = false;
    }

    toggleTimer() {
        if (this.state.isRunning) {
            this.stopInterval();
            this.state.isRunning = false;
            return;
        }
        this.state.isRunning = true;
        this.state.hasStarted = true;
        this.intervalId = setInterval(() => {
            if (this.state.timeLeft > 1) {
                this.state.timeLeft -= 1;
            } else {
                this.finishSession();
            }
        }, 1000);
    }

    resetTimer() {
        this.stopInterval();
        this.state.timeLeft = MODE_CONFIG[this.state.mode].minutes * 60;
        this.state.isRunning = false;
        this.state.hasStarted = false;
    }

    stopInterval() {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    async finishSession() {
        this.stopInterval();
        this.state.isRunning = false;
        this.state.hasStarted = false;
        this.state.timeLeft = 0;

        const cfg = MODE_CONFIG[this.state.mode];
        await this.orm.create("day.tracking.focus.session", [
            {
                session_type: this.state.mode,
                duration: cfg.minutes,
            },
        ]);
        this.notification.add(`${cfg.label} completed (${cfg.minutes} mins logged).`, {
            type: "success",
        });
        await this.loadSessions();
        this.state.timeLeft = cfg.minutes * 60;
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    todayStr() {
        return new Date().toISOString().slice(0, 10);
    }

    todayMinutes() {
        const today = this.todayStr();
        return this.state.sessions
            .filter((s) => s.session_type === "work" && s.date === today)
            .reduce((sum, s) => sum + s.duration, 0);
    }

    weekMinutes() {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 6);
        const cutoffStr = cutoff.toISOString().slice(0, 10);
        return this.state.sessions
            .filter((s) => s.session_type === "work" && s.date >= cutoffStr)
            .reduce((sum, s) => sum + s.duration, 0);
    }

    totalMinutes() {
        return this.state.sessions
            .filter((s) => s.session_type === "work")
            .reduce((sum, s) => sum + s.duration, 0);
    }
}

registry.category("actions").add("day_tracking.focus_timer", DayTrackingFocusTimer);
