import { Component, onWillStart, proxy } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";

export class DayTrackingTodoBoard extends Component {
    static template = "day_tracking.TodoBoard";

    setup() {
        this.orm = useService("orm");
        this.notification = useService("notification");
        this.columns = [
            { id: "todo", label: "To Do" },
            { id: "in_progress", label: "In Progress" },
            { id: "done", label: "Done" },
        ];
        this.state = proxy({
            loading: true,
            tasks: [],
            search: "",
            draggingId: null,
            dragOverColumn: null,
            showModal: false,
            form: { name: "", description: "", due_date: "" },
        });

        onWillStart(() => this.loadTasks());
    }

    async loadTasks() {
        this.state.loading = true;
        try {
            const tasks = await this.orm.searchRead(
                "day.tracking.task",
                [],
                ["name", "description", "status", "priority", "due_date", "sequence"],
                { order: "priority desc, sequence asc, due_date asc, id desc" }
            );
            this.state.tasks = tasks;
        } finally {
            this.state.loading = false;
        }
    }

    onSearchInput(ev) {
        this.state.search = ev.target.value;
    }

    tasksForColumn(colId) {
        const query = this.state.search.trim().toLowerCase();
        return this.state.tasks.filter((task) => {
            if (task.status !== colId) {
                return false;
            }
            if (!query) {
                return true;
            }
            return (
                (task.name || "").toLowerCase().includes(query) ||
                (task.description || "").toLowerCase().includes(query)
            );
        });
    }

    onDragStart(taskId) {
        this.state.draggingId = taskId;
    }

    onDragOver(colId) {
        this.state.dragOverColumn = colId;
    }

    onDragLeave(colId) {
        if (this.state.dragOverColumn === colId) {
            this.state.dragOverColumn = null;
        }
    }

    async onDrop(colId) {
        const taskId = this.state.draggingId;
        this.state.draggingId = null;
        this.state.dragOverColumn = null;
        const task = this.state.tasks.find((t) => t.id === taskId);
        if (task && task.status !== colId) {
            await this.moveTask(task, colId);
        }
    }

    async moveTask(task, newStatus) {
        const prev = task.status;
        task.status = newStatus;
        try {
            await this.orm.write("day.tracking.task", [task.id], { status: newStatus });
        } catch (err) {
            task.status = prev;
            this.notification.add("Could not update task status.", { type: "danger" });
            throw err;
        }
    }

    async deleteTask(taskId) {
        await this.orm.unlink("day.tracking.task", [taskId]);
        this.state.tasks = this.state.tasks.filter((t) => t.id !== taskId);
        this.notification.add("Task deleted.", { type: "info" });
    }

    openNewModal() {
        this.state.form = { name: "", description: "", due_date: "" };
        this.state.showModal = true;
    }

    closeModal() {
        this.state.showModal = false;
    }

    async createTask() {
        const name = this.state.form.name.trim();
        if (!name) {
            return;
        }
        await this.orm.create("day.tracking.task", [
            {
                name,
                description: this.state.form.description || false,
                due_date: this.state.form.due_date || false,
                status: "todo",
            },
        ]);
        this.state.showModal = false;
        this.notification.add("Task created.", { type: "success" });
        await this.loadTasks();
    }
}

registry.category("actions").add("day_tracking.todo_board", DayTrackingTodoBoard);
