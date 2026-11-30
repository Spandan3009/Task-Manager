const express = require("express");
const path = require("node:path");

const taskRoutes = require("./routes/taskRoutes");
const pool = require("./db/pool");

const app = express();

app.use(express.json());
app.use("/api/tasks", taskRoutes);
app.use(express.static(path.join(__dirname, "../public")));

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({ error: "Request body must be valid JSON." });
    }

    const status = error.statusCode || error.status || 500;
    if (status >= 500) {
        console.error(error);
    }

    return res.status(status).json({
        error: status === 500 ? "An unexpected server error occurred." : error.message
    });
});

const port = process.env.PORT || 3000;
const server = app.listen(port, "127.0.0.1", () => {
    console.log(`Task Manager is listening at http://localhost:${port}`);
});

function shutDown() {
    server.close(() => {
        pool.end().then(() => {
            process.exit(0);
        }).catch(error => {
            console.error("Could not close the PostgreSQL pool cleanly:", error);
            process.exitCode = 1;
        });
    });
}

process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
