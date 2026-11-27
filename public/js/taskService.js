class TaskService {
    constructor() {

        this.tasks = [
            {
                id: 1,
                title: "Learn JavaScript",
                description: "Practice fundamentals",
                status: "Completed",
                createdAt: new Date("2024-01-01")
            },
            {
                id: 2,
                title: "Build HTML page",
                description: "Create form and table",
                status: "Pending",
                createdAt: new Date("2024-01-02")
            },
            {
                id: 3,
                title: "Learn closures",
                description: "Create a counter",
                status: "Pending",
                createdAt: new Date("2024-01-03")
            }
        ];
    }

    getAllTasks() {
        return this.tasks;
    }

    addTask(title, description, status) {

        const task = {
            id: Date.now(),
            title: title,
            description: description,
            status: status,
            createdAt: new Date()
        };

        this.tasks.unshift(task);
    }

    getTaskById(id) {

        return this.tasks.find(
            task => task.id === id
        );
    }

    updateTask(id, updatedTask) {

        const task = this.getTaskById(id);

        if (task) {

            task.title =
                updatedTask.title ?? task.title;

            task.description =
                updatedTask.description ?? task.description;

            task.status =
                updatedTask.status ?? task.status;
        }
    }

    deleteTask(id) {

        this.tasks = this.tasks.filter(
            task => task.id !== id
        );
    }

    completeTask(id) {

        const task = this.getTaskById(id);

        if (task) {
            task.status = "Completed";
        }
    }

    reopenTask(id) {

        const task = this.getTaskById(id);

        if (task) {
            task.status = "Pending";
        }
    }
}

const taskService = new TaskService();